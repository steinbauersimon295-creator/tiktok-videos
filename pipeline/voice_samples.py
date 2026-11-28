"""Génère un extrait de chaque voix candidate (samples/*.mp3)."""
import asyncio, os
import edge_tts

TEXT = ("Ce matin, Léo a oublié son devoir de maths. Le prof s'approche lentement... "
        "Léo panique, et répond : mon chien l'a mangé ! Le prof sourit. Léo... tu n'as pas de chien.")

VOICES = {
    "1-remy": ("fr-FR-RemyMultilingualNeural", "+10%"),
    "2-vivienne": ("fr-FR-VivienneMultilingualNeural", "+10%"),
    "3-andrew": ("en-US-AndrewMultilingualNeural", "+10%"),
    "4-brian": ("en-US-BrianMultilingualNeural", "+10%"),
    "5-emma": ("en-US-EmmaMultilingualNeural", "+10%"),
    "6-ava": ("en-US-AvaMultilingualNeural", "+10%"),
    "7-denise": ("fr-FR-DeniseNeural", "+12%"),
    "8-antoine-quebec": ("fr-CA-AntoineNeural", "+10%"),
}


async def main():
    os.makedirs("samples", exist_ok=True)
    for name, (voice, rate) in VOICES.items():
        try:
            await edge_tts.Communicate(TEXT, voice, rate=rate).save(f"samples/{name}.mp3")
            print("OK", name)
        except Exception as e:  # une voix indisponible ne bloque pas les autres
            print("ECHEC", name, e)

asyncio.run(main())
