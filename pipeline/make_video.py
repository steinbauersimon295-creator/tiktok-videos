"""Fabrique une vidéo TikTok à partir d'une histoire (stories/XXX.json).

Étapes : voix off gratuite (edge-tts) segment par segment, sous-titres calés
sur chaque mot prononcé, animation (render.py), puis assemblage avec ffmpeg.
"""
import asyncio, json, os, subprocess, sys, tempfile

import edge_tts

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import render  # noqa: E402
try:
    import music  # noqa: E402  (numpy)
except Exception as e:  # noqa: BLE001
    print(f"musique indisponible ({e})", flush=True)
    music = None

PAUSE = 0.35  # silence entre deux segments (s)
PAUSE_COURT = 0.22  # format court : rythme plus vif


async def tts(text, voice, rate, out_mp3):
    com = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    words = []
    with open(out_mp3, "wb") as f:
        async for chunk in com.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start = chunk["offset"] / 1e7
                words.append(dict(text=chunk["text"], start=start, end=start + chunk["duration"] / 1e7))
    return words


def tts_retry(text, voice, rate, out_mp3, tries=6):
    """Le service de voix renvoie parfois « No audio received » : on réessaie avec une pause croissante,
    puis sans les repères de mots (sous-titres alors répartis automatiquement)."""
    import time
    last = None
    for k in range(tries):
        try:
            words = asyncio.run(tts(text, voice, rate, out_mp3))
            if os.path.getsize(out_mp3) > 0:
                return words
        except Exception as e:  # noqa: BLE001
            last = e
            print(f"voix : tentative {k + 1} échouée ({e}), nouvel essai...", flush=True)
        time.sleep(3 * (k + 1))
    raise RuntimeError(f"voix off impossible pour : {text!r}") from last


def duration(path):
    out = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                   "-of", "csv=p=0", path])
    return float(out)


def main(story_path, out_mp4):
    story = json.load(open(story_path, encoding="utf-8"))
    voice = story.get("voice", "fr-FR-VivienneMultilingualNeural")
    rate = story.get("rate", "+8%")
    village_style = any("decor" in s for s in story["segments"])
    court = story.get("format") == "court"
    pause = PAUSE_COURT if court else PAUSE
    tmp = tempfile.mkdtemp()
    scenes, words, wavs = [], [], []
    t = 0.0
    for i, seg in enumerate(story["segments"]):
        mp3 = os.path.join(tmp, f"seg{i}.mp3")
        seg_words = tts_retry(seg["text"], voice, rate, mp3)
        wav = os.path.join(tmp, f"seg{i}.wav")
        # audio du segment + court silence, au même format pour la concaténation
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", mp3, "-af", f"apad=pad_dur={pause}",
                        "-ar", "44100", "-ac", "1", wav], check=True)
        d = duration(wav)
        if not seg_words:  # voix sans repères de mots : on répartit les mots sur la durée
            toks = seg["text"].replace("...", " ").split()
            span = max(0.1, d - pause)
            seg_words = [dict(text=w.strip(".,!?;:«»\"…"), start=k * span / len(toks),
                              end=(k + 1) * span / len(toks)) for k, w in enumerate(toks)]
        for w in seg_words:
            txt = w["text"] if village_style else w["text"].upper()
            if txt:
                words.append(dict(text=txt, start=round(t + w["start"], 3), end=round(t + w["end"], 3)))
        sc = {k: v for k, v in seg.items() if k != "text"}
        sc.update(start=round(t, 3), end=round(t + d, 3))
        scenes.append(sc)
        wavs.append(wav)
        t += d
    # chaque mot reste affiché jusqu'au suivant (dans le même segment)
    for a, b in zip(words, words[1:]):
        if 0 < b["start"] - a["end"] < 0.4:
            a["end"] = b["start"]

    lst = os.path.join(tmp, "list.txt")
    with open(lst, "w") as f:
        f.writelines(f"file '{w}'\n" for w in wavs)
    voice_wav = os.path.join(tmp, "voice.wav")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst,
                    "-c", "copy", voice_wav], check=True)

    # musique de fond générée (voir music.py) ; en cas de problème, la vidéo garde la voix seule
    audio_wav = voice_wav
    mood = music.mood_for(story) if music else "aucune"
    if mood != "aucune" and os.environ.get("SANS_MUSIQUE") != "1":
        try:
            mixed = os.path.join(tmp, "mix.wav")
            ecart = music.mix_with_voice(voice_wav, mood, mixed)
            audio_wav = mixed
            print(f"musique : {mood} ({ecart:.1f} dB sous la voix)", flush=True)
        except Exception as e:  # noqa: BLE001
            print(f"musique désactivée ({type(e).__name__}: {e})", flush=True)

    plan = os.path.join(tmp, "plan.json")
    hero = story.get("heros", "Léo")
    meta = dict(classement=story.get("classement"), hero_key=story.get("heros_look", "leo"),
                hero_names=sorted({hero.lower(), render.village.norm(hero)}),
                titre_ecran=story.get("titre_ecran"))
    json.dump(dict(scenes=scenes, words=words, meta=meta), open(plan, "w", encoding="utf-8"), ensure_ascii=False)
    silent = os.path.join(tmp, "silent.mp4")
    render.render(plan, silent)

    part = out_mp4 + ".part.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", silent, "-i", audio_wav,
                    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k",
                    "-shortest", "-movflags", "+faststart", part], check=True)
    os.replace(part, out_mp4)
    print(f"OK {out_mp4} ({t:.1f}s)")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
