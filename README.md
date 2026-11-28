# tiktok-videos

Fabrique automatique de vidéos TikTok : histoires de Léo dans un village en 3D low-poly,
voix off FR (Vivienne, edge-tts), sous-titres jaunes mot par mot.

- `stories/NNN.json` : une histoire (segments : texte de la voix off + mise en scène). Format : voir `STORY_GUIDE.md`.
- `pipeline/` : voix (edge-tts), animation (`village.py` pour le style village, `render.py`) et montage.
- `videos/NNN.mp4` : vidéos finales, fabriquées par GitHub Actions à chaque nouvelle histoire.
- Lien public d'une vidéo : `https://raw.githubusercontent.com/steinbauersimon295-creator/tiktok-videos/main/videos/NNN.mp4`
