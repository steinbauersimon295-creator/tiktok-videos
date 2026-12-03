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
  "format": "long",
  "musique": "joyeuse",
  "titre_ecran": "Dans ce village, l'horloge entend les mensonges",
  "legende": "Légende TikTok (voir « Référencement ») + 5 ou 6 hashtags, #fiction en dernier",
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
| `effets` | `pluie`, `neige`, `eclair`, `brouillard`, `sombre`, `tension`, `coeurs`, `confettis`, `exclamation`, `interrogation`, `ampoule`, `zzz`, `etoile` (grande étoile au-dessus du 1er personnage) |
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

### Clés générales de l'histoire (en plus de `title`, `voice`, `rate`, `heros`, `emotion`, `legende`, `classement`)

| Clé | Valeurs |
|---|---|
| `format` | `"long"` (défaut, 1 min 30 à 2 min) ou `"court"` (moins de 30 s, voir « Format court ») |
| `musique` | `"mystere"`, `"triste"`, `"joyeuse"` (ou `"aucune"`). Si absent : déduit de `emotion` (peur/mystère → mystere, triste/touchant → triste, positif/drôle → joyeuse), sinon `mystere` |
| `titre_ecran` | 3 à 8 mots, ex. « Dans cette ville, rire coûte cher ». Affiché en gros en haut de l'image pendant les 2,8 premières secondes (le tableau CLASSEMENT et le `titre` du segment apparaissent juste après). Pas de bulle dans le 1er segment. |

## Musique de fond

Toutes les vidéos (longues et courtes) ont une petite musique douce en boucle derrière la voix off.
Elle est **générée par le code** (`pipeline/music.py` : nappe, arpège, basse, synthèse numpy) :
rien n'est téléchargé, donc aucun problème de droits et 100 % gratuit. Niveau : environ 20 dB
sous la voix, baissée automatiquement pendant la parole, fondu au début et à la fin, durée calée
sur la vidéo. Test seul : `python3 pipeline/music.py mystere 30 /tmp/musique.wav`.
En cas d'erreur de la musique, la vidéo est fabriquée avec la voix seule (message dans le log) ;
`SANS_MUSIQUE=1` la désactive complètement.

## Référencement (prioritaire)

TikTok classe surtout selon la **rétention** (vidéo regardée jusqu'au bout, revue), les
**commentaires** et **partages**, puis selon les **mots-clés** qu'il comprend dans la voix off, le
texte à l'écran, la légende et les hashtags.

- **Mot-clé principal** : la règle elle-même (« Dans cette ville, … ») + le genre (« histoire
  triste », « histoire qui fait peur », « histoire drôle », « histoire touchante », « histoire
  mystère »). Il apparaît dans la **1re phrase** de la voix off, dans le `titre_ecran` (visible dès
  la 1re seconde) et au **début de la légende**.
- **Légende** (`legende`) : 120 à 220 caractères hors hashtags. (1) la règle, avec les mots qu'on
  taperait dans la recherche TikTok ; (2) une promesse de suspense sans révéler la fin (« regarde
  jusqu'à la fin ») ; (3) une question simple qui pousse à commenter ; (4) 1 ou 2 emojis maximum.
  Naturel, sans bourrage de mots-clés.
- **Hashtags** : 5 ou 6, en français, sans accents, en fin de légende, dans cet ordre : 1 large
  (`#histoire` ou `#storytime`), 1 de genre (`#histoiretriste`, `#histoirequifaitpeur`,
  `#histoiredrole`, `#histoiretouchante`, `#histoiremystere`, `#histoirecourte`…), 1 de format
  (`#danscetteville` ou `#danscevillage`, selon la 1re phrase), 1 ou 2 de sujet propres à l'histoire
  (`#grandmere`, `#ecole`, `#argent`, `#amitie`, `#justice`…), et toujours **`#fiction` en dernier**.
  Interdits : `#fyp`, `#pourtoi`, `#foryou`, `#viral`, `#roblox`, hashtags sans rapport ou en double.
  Varier les hashtags de sujet d'une vidéo à l'autre.
- **Rétention** : la règle absurde tombe dans les 2 premières secondes, sans introduction ; chaque
  segment relance la curiosité ; la chute arrive tout à la fin. Pour les courtes, la dernière phrase
  se relie si possible à la première pour que la vidéo tourne en boucle.
- **Commentaires** : la dernière image ou réplique laisse une petite question ouverte ou un choix.
- **Texte affiché** : uniquement des caractères latins courants (pas de ♥ ni de symboles) ;
  `check_story.py` le vérifie. Les emojis ne vont que dans la légende.

## Accroche : les 3 premières secondes (rétention)

Les premières stats montrent des spectateurs qui partent au bout d'environ 6 s. Donc :
- **1er segment** : 14 mots maximum, la règle + le genre, rien d'autre. Caméra `zoom_rapide` ou
  `tremble`, Léo avec une émotion forte (`surpris`, `peur`, `choque`, `triste`, `malin`), jamais
  `neutre` au premier plan, un effet si possible (`tension`, `brouillard`, `exclamation`…).
- **2e segment** : une conséquence concrète et visuelle de la règle (un autre personnage), pas
  d'explication.
- **Avant 10 s** (longues) : une question ouverte ou une menace pour Léo (« Et ce matin… »,
  « Mais une nuit… »). Le spectateur doit vouloir la réponse.
- Changer d'image toutes les 2 à 4 s ; aucune phrase « de remplissage ».

## Statistiques

Chaque jour, la tâche automatique relève dans Buffer les vues, la portée, les j'aime,
commentaires, partages et le temps de visionnage moyen de chaque vidéo publiée, et les enregistre
dans `stats/AAAA-MM-JJ.json` (une ligne par vidéo, reliée à son histoire `story`). Quand il y a
assez de vues (au moins 50 au total), les genres, formats et règles qui retiennent le mieux sont
privilégiés pour les histoires suivantes.

## Format court (`"format": "court"`, moins de 30 secondes)

Modèle : les mini-histoires virales « Dans cette ville… ».

- **1re phrase = la règle absurde**, posée immédiatement : « Dans cette ville, [règle absurde et
  visuelle]. » (esprit, à NE PAS réutiliser : toucher le sol coûte 10 euros ; plus tu es petit, plus
  tu es riche ; si tu passes un an sans amoureux tu deviens une statue ; quand une chanson passe tout
  le monde doit danser).
- **2 ou 3 conséquences** concrètes et drôles de la règle, en phrases très courtes et rythmées (les
  voisins, la grand-mère, le maire…).
- **Léo présente son problème à la 1re personne** (« Moi, c'est Léo… ») et tente une astuce inattendue.
- **Un retournement** : il découvre le secret derrière la règle (souvent quelqu'un de puissant qui en
  profite) ou son astuce se retourne contre lui.
- **Une chute** ironique ou émouvante en une phrase, qui donne envie de commenter et, si possible,
  relance la boucle vers la 1re phrase.

Contraintes vérifiées par `check_story.py` : 7 à 12 segments, 55 à 80 mots, au moins 2 décors,
1re phrase « Dans cette ville / Dans ce village », dernier segment avec `"fin"`. Le tableau
CLASSEMENT est facultatif. Voix `fr-FR-VivienneMultilingualNeural`, `rate` de `"+12%"` à `"+15%"`,
pauses plus courtes entre segments : la vidéo finale doit durer **strictement moins de 30 s**
(viser 60 à 72 mots). Mêmes règles que les longues pour Léo, les bulles, les caractères et la
sécurité. Ajouter `musique` et `titre_ecran`. Une histoire courte n'est jamais le résumé d'une longue.
