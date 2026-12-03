"""Vérifie une ou plusieurs histoires avant de les pousser.

Usage : python pipeline/check_story.py stories/010.json [stories/011.json ...] [--frames DOSSIER]

Contrôle le format (clés et valeurs autorisées, voir STORY_GUIDE.md), puis rend une
image par segment sans voix off, pour détecter toute erreur de rendu. Code de sortie 1
en cas de problème.
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import render  # noqa: E402
import village  # noqa: E402

EFFETS = {"pluie", "neige", "eclair", "brouillard", "sombre", "tension", "coeurs", "confettis", "exclamation",
          "interrogation", "ampoule", "zzz", "etoile"}
CAMERAS = {"zoom", "zoom_rapide", "recul", "fixe", "tremble"}
PLANS = {"proche", "milieu", "loin", "gros_plan"}
ANIMS = {"immobile", "marche", "entre_gauche", "entre_droite", "sort_gauche", "sort_droite", "court", "avance",
         "recule", "tremble", "saute", "bras_leves"}
OBJETS = {"sac", "telephone", "lettre", "lampe", "fleurs", "cadeau"}
QUI = set(village.LOOKS) | {"chien"}
MUSIQUES = {"mystere", "triste", "joyeuse", "aucune"}


def latin_ok(c, emoji_ok=False):
    """Texte affiché dans la vidéo : lettres latines courantes et ponctuation simple seulement."""
    o = ord(c)
    if o < 0x250 or c in "’‘“”«»…–—€œŒ":
        return True
    return emoji_ok  # la légende TikTok peut contenir des emojis


def check(path):
    errs = []
    st = json.load(open(path, encoding="utf-8"))
    segs = st.get("segments") or []
    fmt = st.get("format", "long") or "long"
    court = fmt == "court"
    if fmt not in ("long", "court"):
        errs.append(f"format inconnu {fmt!r} (\"long\" ou \"court\")")
    if court and not 7 <= len(segs) <= 12:
        errs.append(f"{len(segs)} segments (format court : 7 à 12)")
    if not court and not 22 <= len(segs) <= 40:
        errs.append(f"{len(segs)} segments (attendu 24 à 36)")
    if st.get("musique") is not None and st["musique"] not in MUSIQUES:
        errs.append(f"musique inconnue {st['musique']!r} (mystere, triste, joyeuse ou aucune)")
    te = st.get("titre_ecran")
    if te is not None:
        n = len(str(te).split())
        if not 3 <= n <= 8:
            errs.append(f"titre_ecran : {n} mots (attendu 3 à 8)")
        if segs and any(p.get("bulle") for p in segs[0].get("persos", [])):
            errs.append("segment 1 : pas de bulle quand il y a un titre_ecran (ils se chevaucheraient)")
    for champ in ("legende", "titre_ecran", "title"):
        bad = sorted({c for c in str(st.get(champ) or "") if not latin_ok(c, champ == "legende")})
        if bad:
            errs.append(f"{champ} : caractères non affichables {''.join(bad)!r}")
    if not st.get("legende"):
        errs.append("légende TikTok manquante")
    if st.get("heros", "Léo") != "Léo":
        errs.append("le héros doit être Léo")
    words = 0
    for i, s in enumerate(segs):
        tag = f"segment {i + 1}"
        if not s.get("text", "").strip():
            errs.append(f"{tag} : texte vide")
        words += len(s.get("text", "").split())
        if s.get("decor") not in village.DECORS:
            errs.append(f"{tag} : décor inconnu {s.get('decor')!r}")
        if s.get("camera", "zoom") not in CAMERAS:
            errs.append(f"{tag} : caméra inconnue {s.get('camera')!r}")
        for e in s.get("effets", []):
            if e not in EFFETS:
                errs.append(f"{tag} : effet inconnu {e!r}")
        persos = s.get("persos", [])
        if len(persos) > 3:
            errs.append(f"{tag} : plus de 3 personnages")
        for p in persos:
            if p.get("bulle") and len(str(p["bulle"]).split()) > 6:
                errs.append(f"{tag} : bulle trop longue (6 mots max)")
            if p.get("qui", "leo") not in QUI:
                errs.append(f"{tag} : personnage inconnu {p.get('qui')!r}")
            if p.get("plan", "milieu") not in PLANS:
                errs.append(f"{tag} : plan inconnu {p.get('plan')!r}")
            if p.get("emotion", "neutre") not in village.EMOTIONS:
                errs.append(f"{tag} : émotion inconnue {p.get('emotion')!r}")
            if p.get("anim", "immobile") not in ANIMS:
                errs.append(f"{tag} : animation inconnue {p.get('anim')!r}")
            if p.get("objet") and p["objet"] not in OBJETS:
                errs.append(f"{tag} : objet inconnu {p.get('objet')!r}")
    if not any(p.get("qui", "leo") == "leo" for s in segs for p in s.get("persos", [])):
        errs.append("Léo n'apparaît dans aucun segment")
    if segs and segs[-1].get("fin") is None:
        errs.append("le dernier segment doit avoir \"fin\" (carte abonne-toi)")
    if court and not 55 <= words <= 80:
        errs.append(f"{words} mots au total (format court : 55 à 80, pour rester sous 30 s)")
    if not court and not 265 <= words <= 340:
        errs.append(f"{words} mots au total (attendu 265 à 340, soit ~1 min 30 à 1 min 57)")
    for i, s in enumerate(segs):
        txt = s.get("text", "") + " ".join(str(p.get("bulle", "")) for p in s.get("persos", [])) \
            + " ".join(s["fin"] if isinstance(s.get("fin"), list) else []) + str(s.get("titre", ""))
        bad = sorted({c for c in txt if not latin_ok(c)})
        if bad:
            errs.append(f"segment {i + 1} : caractères non affichables {''.join(bad)!r}")
    if not court and not any(s.get("classement") for s in segs[:4]):
        errs.append("le tableau CLASSEMENT doit apparaître dans les 4 premiers segments")
    if not segs or not segs[0].get("text", "").lower().startswith(("dans ce village", "dans cette ville")):
        errs.append("la 1re phrase doit commencer par « Dans ce village » ou « Dans cette ville »")
    decors = {s.get("decor") for s in segs}
    if len(decors) < (2 if court else 3):
        errs.append(f"seulement {len(decors)} décor(s) différents (au moins {2 if court else 3})")
    for i, s in enumerate(segs):
        if len(s.get("text", "").split()) > 26:
            errs.append(f"segment {i + 1} : phrase trop longue (max 26 mots)")
        if s.get("bulle") is not None:
            errs.append(f"segment {i + 1} : 'bulle' se met sur un personnage, pas sur le segment")
    return st, errs


def preview(st, out_prefix):
    scenes, words, t = [], [], 0.0
    for s in st["segments"]:
        d = 2.5
        sc = {k: v for k, v in s.items() if k != "text"}
        sc.update(start=t, end=t + d)
        scenes.append(sc)
        toks = s["text"].split()
        for k, w in enumerate(toks):
            words.append(dict(text=w, start=t + k * d / len(toks), end=t + (k + 1) * d / len(toks)))
        t += d
    meta = dict(classement=st.get("classement"), hero_key="leo", hero_names=["leo", "léo"],
                titre_ecran=st.get("titre_ecran"))
    plan = out_prefix + "_plan.json"
    json.dump(dict(scenes=scenes, words=words, meta=meta), open(plan, "w", encoding="utf-8"), ensure_ascii=False)
    # 1,5 s par segment (titre à l'écran visible sur le 1er), + 2,6 s sur le 1er segment après le titre
    render.render(plan, out_prefix, [0.6] + [i * 2.5 + 1.5 for i in range(len(scenes))] + [2.95])


if __name__ == "__main__":
    args = sys.argv[1:]
    outdir = "/tmp/story_check"
    if "--frames" in args:
        k = args.index("--frames")
        outdir = args[k + 1]
        del args[k:k + 2]
    os.makedirs(outdir, exist_ok=True)
    bad = False
    for path in args:
        try:
            st, errs = check(path)
            if not errs:
                preview(st, os.path.join(outdir, os.path.basename(path).replace(".json", "")))
        except Exception as e:  # JSON invalide ou erreur de rendu
            errs = [f"{type(e).__name__}: {e}"]
        print(("OK   " if not errs else "ERREUR ") + path)
        for e in errs:
            print("   -", e)
        bad |= bool(errs)
    sys.exit(1 if bad else 0)
