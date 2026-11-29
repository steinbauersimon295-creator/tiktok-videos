"""Musique de fond générée par le code (aucun fichier téléchargé, aucun droit d'auteur).

Trois ambiances, en boucle : « mystere », « triste », « joyeuse ». Synthèse simple avec numpy :
nappe douce (accords tenus), petit arpège, basse ronde. Le mixage avec la voix off se fait ici :
musique ~20 dB sous la voix, baissée automatiquement pendant la parole, fondu au début et à la fin.

Usage seul (test) : python pipeline/music.py mystere 30 /tmp/musique.wav
"""
import sys, wave

import numpy as np

SR = 44100

# accords en demi-tons MIDI (fondamentale grave + notes de l'accord)
NOTE = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}
MOODS = {
    # bpm, accords (fondamentale, type), forme de l'arpège, brillance
    "mystere": dict(bpm=66, chords=[("A", "m"), ("F", "maj7"), ("D", "m"), ("E", "sus4")],
                    arp=[0, 2, 1, 3, 2, 1, 0, 2], bright=0.25, beats_per_chord=8),
    "triste": dict(bpm=64, chords=[("A", "m"), ("F", "maj"), ("C", "maj"), ("G", "maj")],
                   arp=[0, 1, 2, 3, 2, 1, 0, 1], bright=0.35, beats_per_chord=8),
    "joyeuse": dict(bpm=96, chords=[("C", "maj"), ("G", "maj"), ("A", "m"), ("F", "maj")],
                    arp=[0, 1, 2, 3, 1, 2, 3, 2], bright=0.55, beats_per_chord=8),
}
SHAPES = {"m": [0, 3, 7, 12], "maj": [0, 4, 7, 12], "maj7": [0, 4, 7, 11], "sus4": [0, 5, 7, 12]}

EMOTION_TO_MOOD = [
    ("peur", "mystere"), ("myst", "mystere"), ("frisson", "mystere"), ("tension", "mystere"),
    ("inquiet", "mystere"), ("trist", "triste"), ("touch", "triste"), ("émo", "triste"), ("emo", "triste"),
    ("positi", "joyeuse"), ("joie", "joyeuse"), ("joy", "joyeuse"), ("drôle", "joyeuse"), ("drole", "joyeuse"),
    ("absurde", "joyeuse"), ("humour", "joyeuse"),
]


def mood_for(story):
    """Champ "musique" de l'histoire, sinon déduit de "emotion", sinon « mystere »."""
    m = str(story.get("musique") or "").strip().lower()
    if m in MOODS or m == "aucune":
        return m
    emo = str(story.get("emotion") or "").lower()
    for key, mood in EMOTION_TO_MOOD:
        if key in emo:
            return mood
    return "mystere"


def freq(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def _onepole(x, a):
    """Passe-bas un pôle y[n] = (1-a) x[n] + a y[n-1], approché par sa réponse impulsionnelle tronquée."""
    taps = max(8, int(np.ceil(np.log(1e-6) / np.log(a))))
    h = (1 - a) * a ** np.arange(taps)
    return np.convolve(x, h)[:len(x)]


def tone(f, n, kind="pad", bright=0.3):
    t = np.arange(n) / SR
    if kind == "pad":  # nappe : sinus + légère octave, léger chorus
        w = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 1.003 * t) \
            + 0.2 * bright * np.sin(2 * np.pi * 2 * f * t)
        att = min(n, int(0.9 * SR))
        env = np.ones(n)
        env[:att] = np.linspace(0, 1, att)
        rel = min(n, int(0.9 * SR))
        env[-rel:] *= np.linspace(1, 0, rel)
        return w * env
    if kind == "pluck":  # note d'arpège : attaque rapide, décroissance douce (piano/boîte à musique)
        w = np.sin(2 * np.pi * f * t) + bright * 0.5 * np.sin(2 * np.pi * 2 * f * t) \
            + bright * 0.2 * np.sin(2 * np.pi * 3 * f * t)
        env = np.exp(-t * 3.2) * np.minimum(1, t / 0.008)
        return w * env
    # basse
    w = np.sin(2 * np.pi * f * t) + 0.15 * np.sin(2 * np.pi * 2 * f * t)
    env = np.minimum(1, t / 0.05) * np.exp(-t * 0.6)
    return w * env


def loop(mood):
    """Une boucle complète (toutes les mesures de la progression), mono float."""
    cfg = MOODS[mood]
    beat = 60.0 / cfg["bpm"]
    chord_len = int(cfg["beats_per_chord"] * beat * SR)
    n = chord_len * len(cfg["chords"])
    pad, arp, bass = np.zeros(n + SR * 3), np.zeros(n + SR * 3), np.zeros(n + SR * 3)
    step = int(beat / 2 * SR) if mood == "joyeuse" else int(beat * SR)
    for k, (root, shape) in enumerate(cfg["chords"]):
        r = 57 + NOTE[root]  # autour du la 3
        if r > 62:
            r -= 12
        notes = [r + s for s in SHAPES[shape]]
        st = k * chord_len
        for m in notes[:3]:
            pad[st:st + chord_len + SR] += tone(freq(m), chord_len + SR, "pad", cfg["bright"]) * 0.22
        bass[st:st + chord_len] += tone(freq(r - 12), chord_len, "bass") * 0.35
        nsteps = chord_len // step
        for j in range(nsteps):
            m = notes[cfg["arp"][j % len(cfg["arp"])]] + 12
            ln = int(1.6 * SR)
            p0 = st + j * step
            arp[p0:p0 + ln] += tone(freq(m), ln, "pluck", cfg["bright"]) * 0.16
    mix = pad + arp + bass
    # la queue (au-delà de n) est repliée au début pour une boucle sans coupure
    tail = mix[n:]
    mix = mix[:n].copy()
    mix[:len(tail)] += tail
    cutoff = {"mystere": 1600, "triste": 2200, "joyeuse": 3600}[mood]
    mix = _onepole(_onepole(mix, np.exp(-2 * np.pi * cutoff / SR)), np.exp(-2 * np.pi * cutoff / SR))
    return mix / (np.max(np.abs(mix)) + 1e-9)


def make_music(mood, n_samples):
    """Musique de n_samples échantillons (mono, crête 1.0), fondu entrée 1,5 s, sortie 2,5 s."""
    lp = loop(mood)
    reps = int(np.ceil(n_samples / len(lp)))
    out = np.tile(lp, reps)[:n_samples].astype(np.float64)
    fi, fo = min(n_samples, int(1.5 * SR)), min(n_samples, int(2.5 * SR))
    out[:fi] *= np.linspace(0, 1, fi)
    out[n_samples - fo:] *= np.linspace(1, 0, fo)
    return out


def read_wav(path):
    with wave.open(path, "rb") as w:
        assert w.getsampwidth() == 2, "WAV 16 bits attendu"
        sr, ch, n = w.getframerate(), w.getnchannels(), w.getnframes()
        x = np.frombuffer(w.readframes(n), dtype="<i2").astype(np.float64) / 32768.0
    if ch > 1:
        x = x.reshape(-1, ch).mean(axis=1)
    return x, sr


def write_wav(path, x, sr=SR):
    y = np.clip(x, -1, 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((y * 32767).astype("<i2").tobytes())


def rms(x):
    return float(np.sqrt(np.mean(x ** 2))) if len(x) else 0.0


def mix_with_voice(voice_wav, mood, out_wav, below_db=20.0, duck_db=6.0):
    """Ajoute la musique sous la voix. below_db : écart moyen voix/musique ; duck_db : baisse
    supplémentaire pendant la parole."""
    voice, sr = read_wav(voice_wav)
    assert sr == SR, f"voix à {sr} Hz, {SR} attendu"
    music = make_music(mood, len(voice))
    # niveau de la voix pendant la parole
    win = int(0.05 * SR)
    nwin = len(voice) // win
    env = np.sqrt(np.mean(voice[:nwin * win].reshape(nwin, win) ** 2, axis=1)) if nwin else np.zeros(1)
    speech = env > (np.max(env) * 0.08 if len(env) else 0)
    v_rms = float(np.sqrt(np.mean(env[speech] ** 2))) if speech.any() else 0.1
    target = v_rms * 10 ** (-(below_db - duck_db / 2) / 20)  # niveau hors parole
    music *= target / (rms(music[music != 0]) + 1e-9)
    # baisse automatique pendant la parole, lissée (attaque 80 ms, relâche 400 ms)
    g = np.where(speech, 10 ** (-duck_db / 20), 1.0)
    sm = np.empty_like(g)
    cur = 1.0
    for i, v in enumerate(g):
        k = 0.45 if v < cur else 0.12
        cur += (v - cur) * k
        sm[i] = cur
    gain = np.repeat(sm, win)
    gain = np.concatenate([gain, np.full(len(voice) - len(gain), gain[-1] if len(gain) else 1.0)])
    out = voice + music * gain
    peak = np.max(np.abs(out))
    if peak > 0.98:
        out *= 0.98 / peak
    write_wav(out_wav, out)
    return 20 * np.log10(v_rms / (rms(music * gain) + 1e-9))


if __name__ == "__main__":
    mood, dur, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
    m = make_music(mood, int(dur * SR))
    write_wav(out, m * 0.5)
    print(f"OK {out} ({mood}, {dur:.0f} s)")
