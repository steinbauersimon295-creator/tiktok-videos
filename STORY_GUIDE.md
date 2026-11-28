# Guide d'écriture des histoires

Chaque histoire est un fichier `stories/NNN.json` (numéro à 3 chiffres, le suivant du plus
grand existant). Pousser le fichier sur `main` déclenche GitHub Actions : voix off (Vivienne),
animation 3D low-poly, sous-titres jaunes mot à mot, montage. Le MP4 est envoyé dans la
release GitHub `videos` et un petit fichier `videos/NNN.json` (lien, durée, taille) est
ajouté au dépôt quand la vidéo est prête (`videos/NNN.error.txt` en cas d'échec).

Lien public de la vidéo (pour Buffer) :
`https://github.com/steinbauersimon295-creator/tiktok-videos/releases/download/videos/NNN.mp4`

Vérifier avant d'envoyer : `python3 pipeline/check_story.py stories/NNN.json` (doit afficher OK).

## Le héros : Léo — toujours lui, toujours ce nom, toujours ce look

- Jeune habitant du village : pull rouge, pantalon bleu, cheveux châtains en bloc (`"qui": "leo"`).
- **Dernier du classement du village** (« 247 — LÉO — 0 € ») : pauvre, mais honnête, courageux,
  malin, attachant. Il vit avec sa grand-mère (`mamie`). C'est le fil rouge de toutes les vidéos.
- Il est au centre de chaque histoire et apparaît dans la majorité des segments.
- Les autres personnages changent d'une histoire à l'autre (le Baron, le boulanger, une enfant, un inconnu…).

## Ce qui fait une histoire qui marche (format 1 min 30 – 2 min)

**Le modèle « Dans cette ville… / Dans ce village… »** : la 1ʳᵉ phrase pose une **règle étrange
ou un fait intrigant propre au village**, et toute l'histoire en découle. Exemples de règles
(à ne pas réutiliser telles quelles, en inventer de nouvelles à chaque fois) :
- « Dans ce village, quand quelqu'un ment, l'horloge de la mairie sonne. »
- « Dans ce village, chaque habitant a le droit de faire un seul vœu dans sa vie. »
- « Dans ce village, le plus pauvre doit servir le plus riche pendant un an. »
- « Dans ce village, les lettres arrivent toujours un jour avant d'avoir été écrites. »

**Structure obligatoire** (24 à 34 segments, 265 à 340 mots (≈ 0,34 s par mot avec Vivienne), une phrase courte par segment) :
1. *Accroche* (segments 1-3) : la règle du village + le tableau **CLASSEMENT** (`"classement": true`)
   avec le plus riche en or tout en haut et Léo tout en bas. Le spectateur doit vouloir rester.
2. *Mise en place* : la situation de Léo, ce qu'il risque ou ce qu'il désire.
3. *Élément déclencheur* : un événement qui bouleverse tout.
4. *Montée de tension* : obstacles, injustice, peur, doute. Au moins un dialogue fort en bulle.
5. *Retournement* : la règle du village se retourne de façon inattendue mais logique.
6. *Chute* : émotion forte (larmes, frisson, joie), puis une **dernière image qui intrigue** et
   pousse à commenter (une question au spectateur, ou un détail inquiétant).
7. *Fin* : dernier segment avec `"fin"` (carte « ABONNE-TOI ! »).

**Une émotion dominante par histoire** : peur (mystère, frisson, nuit, brouillard), tristesse
(perte, sacrifice, injustice, pluie) ou positivité (entraide, revanche juste, surprise heureuse).
Toujours un vrai enjeu émotionnel, pas une simple anecdote.

**Qualité du texte** : phrases orales et rythmées, au présent, 3ᵉ personne (narratrice). Des
détails concrets et visuels. Des dialogues courts et marquants. Pas de morale lourde. Chaque
segment doit faire avancer l'histoire : rien de plat ou de répétitif. Ces histoires sont des
**fictions** : ne jamais prétendre qu'elles sont vraies. Pas de violence graphique, pas de
vraies personnes, pas de marques, rien de choquant pour un public jeune.

**Mise en scène** : changer de décor ou de cadrage à chaque segment ou presque (au moins
3 décors différents par histoire, en variant jour, coucher de soleil et nuit). Utiliser
`gros_plan` pour les émotions fortes, `zoom_rapide` pour les révélations, `tremble` pour les chocs,
les bulles pour les répliques clés (6 mots max, en MAJUSCULES automatiquement).

## Format

```json
{
  "title": "Léo et l'horloge qui ne ment pas",
  "voice": "fr-FR-VivienneMultilingualNeural",
  "rate": "+8%",
  "heros": "Léo",
  "emotion": "positivité",
  "legende": "Description TikTok accrocheuse + 3 à 5 hashtags dont #fiction",
  "classement": {
    "lignes": [["1", "LE BARON", "999 M€"], ["2", "LE NOTAIRE", "14 M€"], ["3", "MADAME ROSE", "8 M€"],
               ["...", "", ""], ["247", "LÉO", "0 €"]]
  },
  "segments": [
    {"text": "Dans ce village, quand quelqu'un ment, l'horloge de la mairie sonne.",
     "decor": "place_nuit", "classement": true, "camera": "zoom",
     "persos": [{"qui": "leo", "plan": "milieu", "emotion": "neutre"}]}
  ]
}
```

`text` est lu par la voix off et affiché mot à mot. Les autres clés sont visuelles.

### Clés d'un segment

| Clé | Valeurs |
|---|---|
| `decor` | `village_jour`, `village_coucher`, `village_nuit`, `place_jour`, `place_coucher`, `place_nuit` (place de la mairie avec fontaine), `maison_jour`, `maison_nuit`, `foret_jour`, `foret_nuit`, `cimetiere_nuit` |
| `persos` | liste de 0 à 3 personnages (voir ci-dessous) |
| `camera` | `zoom` (défaut, lent), `zoom_rapide` (révélation), `recul`, `fixe`, `tremble` (choc, peur) |
| `effets` | `pluie`, `neige`, `eclair`, `brouillard`, `sombre`, `tension`, `coeurs`, `confettis`, `exclamation`, `interrogation`, `ampoule`, `zzz` |
| `classement` | `true` : affiche le tableau de l'histoire ; ou un tableau propre au segment `{"lignes": [...]}` (ex. Léo qui remonte) |
| `titre` | texte court en haut de l'écran (« LE LENDEMAIN »), facultatif |
| `fin` | lignes de la carte finale, ex. `["ABONNE-TOI !", "Qui a menti ? Dis-le en commentaire"]` |

### Clés d'un personnage

| Clé | Valeurs |
|---|---|
| `qui` | `leo` (héros), `mamie` (sa grand-mère, chemisier à fleurs), `baron` (le plus riche, haut-de-forme), `voleur`, `maire`, `policier`, `boulanger`, `papi`, `maman`, `papa`, `fille`, `garcon`, `enfant` (cheveux roux bouclés), `femme`, `homme`, `medecin`, `inconnu` (silhouette à capuche, yeux brillants), `fantome`, `chien` |
| `plan` | `proche`, `milieu` (défaut), `loin`, `gros_plan` (visage en grand, 1 seul perso) |
| `x` | position de -1.5 (gauche) à 1.5 (droite) ; automatique si absent |
| `emotion` | `neutre`, `content`, `triste` (larmes), `peur` (sueur), `colere`, `surpris`, `choque`, `malin`, `endormi` |
| `parle` | `true` : la bouche bouge |
| `bulle` | réplique affichée dans une bulle au-dessus de la tête (6 mots max) |
| `anim` | `immobile`, `marche`, `entre_gauche`, `entre_droite`, `sort_gauche`, `sort_droite`, `court`, `avance`, `recule`, `tremble`, `saute`, `bras_leves` |
| `objet` | `sac` (argent), `telephone`, `lettre`, `lampe` (torche), `fleurs`, `cadeau` |
| `couleur` | `[r, g, b]` pour changer le haut d'un personnage secondaire |
