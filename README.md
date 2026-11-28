# tiktok-videos

Fabrique automatique de vidéos TikTok (histoires en personnages blocs, voix off FR, sous-titres mot par mot).

- `stories/XXX.json` : une histoire (scènes + texte de la voix off)
- `pipeline/` : génération de la voix (edge-tts), animation et montage
- `videos/XXX.mp4` : vidéos finales, fabriquées par GitHub Actions à chaque nouvelle histoire
