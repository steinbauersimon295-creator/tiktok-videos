"""Fabrique une vidéo TikTok à partir d'une histoire (stories/XXX.json).

Étapes : voix off gratuite (edge-tts) segment par segment, sous-titres calés
sur chaque mot prononcé, animation (render.py), puis assemblage avec ffmpeg.
"""
import asyncio, json, os, subprocess, sys, tempfile

import edge_tts

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import render  # noqa: E402

PAUSE = 0.35  # silence entre deux segments (s)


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


def duration(path):
    out = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                   "-of", "csv=p=0", path])
    return float(out)


def main(story_path, out_mp4):
    story = json.load(open(story_path, encoding="utf-8"))
    voice = story.get("voice", "fr-FR-HenriNeural")
    rate = story.get("rate", "+8%")
    tmp = tempfile.mkdtemp()
    scenes, words, wavs = [], [], []
    t = 0.0
    for i, seg in enumerate(story["segments"]):
        mp3 = os.path.join(tmp, f"seg{i}.mp3")
        seg_words = asyncio.run(tts(seg["text"], voice, rate, mp3))
        wav = os.path.join(tmp, f"seg{i}.wav")
        # audio du segment + court silence, au même format pour la concaténation
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", mp3, "-af", f"apad=pad_dur={PAUSE}",
                        "-ar", "44100", "-ac", "1", wav], check=True)
        d = duration(wav)
        for w in seg_words:
            words.append(dict(text=w["text"].upper(), start=round(t + w["start"], 3),
                              end=round(t + w["end"], 3)))
        scenes.append(dict(scene=seg["scene"], start=round(t, 3), end=round(t + d, 3)))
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

    plan = os.path.join(tmp, "plan.json")
    json.dump(dict(scenes=scenes, words=words), open(plan, "w"), ensure_ascii=False)
    silent = os.path.join(tmp, "silent.mp4")
    render.render(plan, silent)

    part = out_mp4 + ".part.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", silent, "-i", voice_wav,
                    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k",
                    "-shortest", "-movflags", "+faststart", part], check=True)
    os.replace(part, out_mp4)
    print(f"OK {out_mp4} ({t:.1f}s)")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
