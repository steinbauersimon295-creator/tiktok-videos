# Guide d'écriture des histoires

Chaque histoire est un fichier `stories/NNN.json` (numéro à 3 chiffres, le suivant
du plus grand existant). Pousser le fichier sur `main` déclenche GitHub Actions,
qui fabrique `videos/NNN.mp4` (voix off Vivienne, sous-titres jaunes mot à mot,
décors 3D low-poly, personnages en blocs) et l'enregistre dans le dépôt.

Lien public de la vidéo (utilisable par Buffer) :
`https://raw.githubusercontent.com/steinbauersimon295-creator/tiktok-videos/main/videos/NNN.mp4`

## Le personnage principal : Léo (toujours lui, toujours ce nom)

- Jeune habitant du village, pull rouge, pantalon bleu, cheveux châtains en bloc.
- Dernier du classement du village (« 247 — LÉO — 0 € »), mais gentil, courageux et malin.
- Il est au centre de **chaque** histoire. Les autres personnages changent d'une histoire à l'autre.
- Narration à la 3ᵉ personne, au présent, par une voix féminine (Vivienne).

## Recette d'une bonne histoire

- **Accroche dès la 1ʳᵉ phrase**, souvent sur le modèle « Dans ce village, … » avec une règle
  ou un fait intrigant (« Dans ce village, chaque habitant est classé selon sa fortune. »).
- **Une émotion dominante** par histoire : peur, tristesse ou joie/positivité (varier d'une histoire à l'autre).
- **Un retournement** avant la fin, et une **chute** qui donne envie de commenter ou de voir la suite.
- 8 à 12 segments, 25 à 45 secondes au total. Une phrase courte par segment (5 à 20 mots).
- Dernier segment : appel à s'abonner (`"fin"`).
- Français simple et oral. Pas de violence graphique, rien de choquant, pas de vraies personnes,
  pas de marques. Ces histoires sont **des fictions** : ne jamais prétendre qu'elles sont vraies.

## Format

```json
{
  "title": "Léo et le sac d'or",
  "voice": "fr-FR-VivienneMultilingualNeural",
  "rate": "+8%",
  "heros": "Léo",
  "emotion": "peur",
  "legende": "Description TikTok avec 3 à 5 hashtags, dont #fiction",
  "classement": {
    "titre": "LES PLUS RICHES DU VILLAGE",
    "lignes": [["1", "DIDIER", "3 M€"], ["2", "MARC", "1 M€"], ["...", "", ""], ["247", "LÉO", "0 €"]]
  },
  "segments": [
    {
      "text": "Dans ce village, chaque habitant est classé selon sa fortune.",
      "decor": "village_nuit",
      "classement": true,
      "titre": "",
      "camera": "zoom",
      "effets": [],
      "persos": [{"qui": "leo", "plan": "milieu", "x": 0, "emotion": "neutre", "anim": "immobile"}]
    }
  ]
}
```

`text` est lu par la voix off et affiché mot à mot. Toutes les autres clés sont visuelles.

### Clés d'un segment

| Clé | Valeurs |
|---|---|
| `decor` | `village_nuit`, `village_jour`, `maison_nuit`, `maison_jour`, `foret_nuit`, `cimetiere_nuit` |
| `persos` | liste (0 à 3) de personnages, voir ci-dessous |
| `camera` | `zoom` (défaut, lent), `zoom_rapide` (moment fort), `recul`, `fixe`, `tremble` (choc, peur) |
| `effets` | `pluie`, `neige`, `eclair`, `brouillard`, `sombre`, `tension`, `coeurs`, `confettis`, `exclamation`, `interrogation`, `ampoule`, `zzz` |
| `classement` | `true` pour afficher le tableau de l'histoire en haut (ou un tableau propre au segment) |
| `titre` | texte court en haut de l'écran (« 3 ANS PLUS TARD »), facultatif |
| `fin` | liste de lignes pour la carte finale, ex. `["ABONNE-TOI !", "La suite demain..."]` |

### Clés d'un personnage

| Clé | Valeurs |
|---|---|
| `qui` | `leo`, `voleur`, `maire`, `policier`, `mamie`, `papi`, `maman`, `papa`, `fille`, `garcon`, `femme`, `homme`, `medecin`, `inconnu` (silhouette inquiétante, yeux brillants), `fantome`, `chien` |
| `plan` | `proche`, `milieu` (défaut), `loin`, `gros_plan` (visage en grand, 1 seul perso) |
| `x` | position latérale de -1.5 (gauche) à 1.5 (droite), automatique si absent |
| `emotion` | `neutre`, `content`, `triste` (larmes), `peur` (sueur, tremble), `colere`, `surpris`, `choque`, `malin` (sourire en coin), `endormi` |
| `parle` | `true` : la bouche bouge (dialogue) |
| `anim` | `immobile`, `marche`, `entre_gauche`, `entre_droite`, `sort_gauche`, `sort_droite`, `court`, `avance`, `recule`, `tremble`, `saute`, `bras_leves` |
| `objet` | `sac` (argent), `telephone`, `lettre`, `lampe` (lampe torche), `fleurs`, `cadeau` |
| `couleur` | `[r, g, b]` pour changer la couleur du haut d'un personnage secondaire |

Conseils de mise en scène : changer de décor ou de plan toutes les 1 à 2 phrases, utiliser
`gros_plan` pour les émotions fortes, `tremble` + `sombre`/`tension` pour la peur,
`pluie` + `triste` pour la tristesse, `coeurs`/`confettis` + `content` pour la joie.
