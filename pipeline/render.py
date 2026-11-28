import json, math, subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import village  # noqa: E402  moteur des histoires « village » (segments avec "decor")

W, H, FPS = 1080, 1920, 30
FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "Poppins-Bold.ttf")

def shade(c, f):
    return tuple(max(0, min(255, int(v * f))) for v in c)

def cube(d, x, y, w, h, depth, col, top=True, side=True):
    """Front face at (x,y,w,h); top & right side faces in pseudo-3D."""
    dx, dy = depth, -depth * 0.6
    if top:
        d.polygon([(x, y), (x + dx, y + dy), (x + w + dx, y + dy), (x + w, y)], fill=shade(col, 1.2))
    if side:
        d.polygon([(x + w, y), (x + w + dx, y + dy), (x + w + dx, y + h + dy), (x + w, y + h)], fill=shade(col, 0.7))
    d.rectangle([x, y, x + w, y + h], fill=col)

# ---------- backgrounds ----------
def classroom(img):
    d = ImageDraw.Draw(img)
    # wall gradient
    for i in range(H):
        t = i / H
        d.line([(0, i), (W, i)], fill=(int(120 + 40 * t), int(170 + 20 * t), int(220 - 30 * t)))
    # floor
    d.rectangle([0, 1350, W, H], fill=(160, 110, 70))
    for i in range(0, W, 120):
        d.line([(i, 1350), (i - 200, H)], fill=(140, 95, 60), width=6)
    # blackboard
    d.rectangle([90, 230, 990, 760], fill=(110, 70, 40))
    d.rectangle([115, 255, 965, 735], fill=(40, 80, 60))
    f = ImageFont.truetype(FONT, 70)
    d.text((170, 330), "2 + 2 = ?", font=f, fill=(235, 235, 235))
    d.text((170, 460), "Devoir pour", font=ImageFont.truetype(FONT, 56), fill=(220, 220, 200))
    d.text((170, 540), "AUJOURD'HUI !", font=ImageFont.truetype(FONT, 56), fill=(255, 220, 120))
    # window
    d.rectangle([60, 860, 300, 1180], fill=(230, 230, 230))
    d.rectangle([75, 875, 285, 1165], fill=(150, 210, 255))
    d.line([(180, 875), (180, 1165)], fill=(230, 230, 230), width=10)
    d.line([(75, 1020), (285, 1020)], fill=(230, 230, 230), width=10)
    return img

def desk(d, x, y):
    cube(d, x, y, 520, 60, 50, (190, 130, 80))
    d.rectangle([x + 20, y + 60, x + 50, y + 330], fill=(120, 80, 50))
    d.rectangle([x + 470, y + 60, x + 500, y + 330], fill=(120, 80, 50))

# ---------- characters ----------
def character(d, cx, base, s, skin, shirt, pants, hair, eyes="normal", mouth="flat", sweat=0.0, arms=0.0, t=0.0, glasses=False):
    """cx: center x, base: feet y, s: scale."""
    def R(v): return int(v * s)
    bob = math.sin(t * 6) * 4 * s
    # legs
    cube(d, cx - R(70), base - R(220), R(68), R(220), R(22), pants)
    cube(d, cx + R(2), base - R(220), R(68), R(220), R(22), pants)
    # torso
    ty = base - R(220) - R(250) + bob
    cube(d, cx - R(110), ty, R(220), R(250), R(30), shirt)
    # arms (rotation-ish via vertical offset)
    a = arms
    cube(d, cx - R(180), ty + R(10) - a * R(120), R(68), R(230), R(22), shirt, side=False)
    d.rectangle([cx - R(180), ty + R(190) - a * R(120), cx - R(112), ty + R(240) - a * R(120)], fill=skin)
    cube(d, cx + R(112), ty + R(10) - a * R(120), R(68), R(230), R(22), shirt)
    d.rectangle([cx + R(112), ty + R(190) - a * R(120), cx + R(180), ty + R(240) - a * R(120)], fill=skin)
    # head
    hs = R(210)
    hx, hy = cx - hs // 2, ty - hs - R(12)
    cube(d, hx, hy, hs, hs, R(34), skin)
    # hair block
    cube(d, hx - R(8), hy - R(40), hs + R(16), R(70), R(34), hair)
    d.rectangle([hx - R(8), hy + R(30), hx + R(22), hy + R(110)], fill=hair)
    # eyes
    ey = hy + R(85)
    for ex in (hx + R(60), hx + hs - R(60)):
        if eyes == "wide":
            d.ellipse([ex - R(32), ey - R(32), ex + R(32), ey + R(32)], fill="white", outline=(30, 30, 30), width=R(5))
            d.ellipse([ex - R(9), ey - R(9), ex + R(9), ey + R(9)], fill=(20, 20, 20))
        elif eyes == "happy":
            d.arc([ex - R(25), ey - R(15), ex + R(25), ey + R(25)], 200, 340, fill=(20, 20, 20), width=R(8))
        elif eyes == "squint":
            d.line([ex - R(25), ey, ex + R(25), ey], fill=(20, 20, 20), width=R(9))
        else:
            d.ellipse([ex - R(18), ey - R(22), ex + R(18), ey + R(22)], fill="white")
            d.ellipse([ex - R(10), ey - R(10), ex + R(10), ey + R(12)], fill=(20, 20, 20))
        if glasses:
            d.rectangle([ex - R(38), ey - R(32), ex + R(38), ey + R(32)], outline=(30, 30, 30), width=R(7))
    if glasses:
        d.line([hx + R(98), ey, hx + hs - R(98), ey], fill=(30, 30, 30), width=R(7))
    # cheeks
    d.ellipse([hx + R(25), hy + R(125), hx + R(60), hy + R(145)], fill=(240, 150, 150))
    d.ellipse([hx + hs - R(60), hy + R(125), hx + hs - R(25), hy + R(145)], fill=(240, 150, 150))
    # mouth
    mx, my = cx, hy + R(160)
    if mouth == "open":
        d.ellipse([mx - R(22), my - R(18), mx + R(22), my + R(26)], fill=(90, 20, 20))
    elif mouth == "smile":
        d.arc([mx - R(45), my - R(40), mx + R(45), my + R(20)], 20, 160, fill=(40, 20, 20), width=R(8))
    elif mouth == "wavy":
        pts = [(mx - R(40) + i * R(10), my + (R(6) if i % 2 else -R(6))) for i in range(9)]
        d.line(pts, fill=(40, 20, 20), width=R(6))
    elif mouth == "talk":
        o = abs(math.sin(t * 18))
        d.ellipse([mx - R(22), my - R(6) - o * R(14), mx + R(22), my + R(8) + o * R(16)], fill=(90, 20, 20))
    else:
        d.line([mx - R(28), my, mx + R(28), my], fill=(40, 20, 20), width=R(7))
    # sweat drops
    if sweat > 0:
        for i, (sx, off) in enumerate([(hx + hs + R(20), 0.0), (hx - R(40), 0.5)]):
            p = (t * 1.2 + off) % 1.0
            sy = hy + R(20) + p * R(160)
            r = R(16)
            d.ellipse([sx - r, sy, sx + r, sy + 2 * r], fill=(120, 190, 255))
            d.polygon([(sx - r + 2, sy + r // 2), (sx, sy - r), (sx + r - 2, sy + r // 2)], fill=(120, 190, 255))

LEO = dict(skin=(245, 205, 160), shirt=(240, 90, 70), pants=(50, 70, 150), hair=(170, 90, 40))
PROF = dict(skin=(230, 190, 150), shirt=(90, 140, 90), pants=(60, 60, 60), hair=(110, 110, 110), glasses=True)

def ease(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)

# ---------- scenes: (img, local_t, dur, global_t) ----------
BG = None
def get_bg():
    global BG
    if BG is None:
        BG = classroom(Image.new("RGB", (W, H)))
    return BG

def zoomed(img, z, fx=0.5, fy=0.5):
    if z == 1.0: return img
    cw, ch = W / z, H / z
    x0 = (W - cw) * fx; y0 = (H - ch) * fy
    return img.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((W, H), Image.BILINEAR)

def scene_intro(lt, dur, gt):
    img = get_bg().copy(); d = ImageDraw.Draw(img)
    character(d, 540, 1600, 1.0, **LEO, eyes="normal", mouth="flat", t=gt)
    desk(d, 280, 1330)
    return zoomed(img, 1.0 + 0.08 * ease(lt / dur), 0.5, 0.6)

def scene_prof_arrives(lt, dur, gt):
    img = get_bg().copy(); d = ImageDraw.Draw(img)
    p = ease(lt / dur)
    character(d, 380, 1600, 0.85, **LEO, eyes="wide", mouth="wavy", sweat=1, t=gt)
    desk(d, 140, 1380)
    px = int(1350 - 520 * p)
    character(d, px, 1760, 1.25, **PROF, eyes="squint", mouth="flat", t=gt * 0.5)
    return img

def scene_prof_talk(lt, dur, gt):
    img = get_bg().copy(); d = ImageDraw.Draw(img)
    character(d, 540, 1800, 1.5, **PROF, eyes="squint", mouth="talk", t=gt)
    return zoomed(img, 1.05 + 0.1 * ease(lt / dur), 0.5, 0.35)

def scene_leo_panic(lt, dur, gt):
    img = get_bg().copy(); d = ImageDraw.Draw(img)
    shake = int(math.sin(gt * 40) * 8)
    character(d, 540 + shake, 1900, 1.6, **LEO, eyes="wide", mouth="talk", sweat=1, arms=ease(lt / 0.4), t=gt)
    return zoomed(img, 1.12, 0.5, 0.3)

def scene_prof_smile(lt, dur, gt):
    img = get_bg().copy(); d = ImageDraw.Draw(img)
    character(d, 540, 1800, 1.5, **PROF, eyes="happy", mouth="smile" if lt < dur * 0.35 else "talk", t=gt)
    return zoomed(img, 1.1 + 0.12 * ease(lt / dur), 0.5, 0.3)

def scene_silence(lt, dur, gt):
    img = get_bg().copy(); d = ImageDraw.Draw(img)
    character(d, 300, 1650, 0.95, **LEO, eyes="wide", mouth="flat", sweat=1, t=0)
    character(d, 800, 1720, 1.1, **PROF, eyes="squint", mouth="flat", t=0)
    # dim + cricket text
    ov = Image.new("RGB", (W, H), (0, 0, 0))
    img = Image.blend(img, ov, 0.25)
    d = ImageDraw.Draw(img)
    f = ImageFont.truetype(FONT, 60)
    if int(gt * 3) % 2 == 0:
        d.text((90, 230), "*cri cri*", font=f, fill=(255, 255, 255))
    return img

def scene_leo_idea(lt, dur, gt):
    img = get_bg().copy(); d = ImageDraw.Draw(img)
    p = lt / dur
    if p < 0.35:
        character(d, 540, 1900, 1.6, **LEO, eyes="squint", mouth="wavy", t=gt)
    else:
        character(d, 540, 1900, 1.6, **LEO, eyes="wide", mouth="talk", arms=1.0, t=gt)
        # lightbulb
        bx, by = 820, 520
        g = 0.5 + 0.5 * math.sin(gt * 10)
        d.ellipse([bx - 70 - 10 * g, by - 70 - 10 * g, bx + 70 + 10 * g, by + 70 + 10 * g], fill=(255, 240, 120))
        d.rectangle([bx - 30, by + 60, bx + 30, by + 110], fill=(150, 150, 150))
    return zoomed(img, 1.1, 0.5, 0.3)

def scene_outro(lt, dur, gt):
    img = get_bg().copy(); d = ImageDraw.Draw(img)
    character(d, 540, 1650, 1.1, **LEO, eyes="happy", mouth="smile", arms=1.0, t=gt)
    ov = Image.new("RGB", (W, H), (0, 0, 0)); img = Image.blend(img, ov, 0.3)
    d = ImageDraw.Draw(img)
    f = ImageFont.truetype(FONT, 96)
    sc = 1 + 0.06 * math.sin(gt * 6)
    txt = "ABONNE-TOI !"
    f = ImageFont.truetype(FONT, int(96 * sc))
    bb = d.textbbox((0, 0), txt, font=f)
    d.rounded_rectangle([60, 180, W - 60, 820], radius=50, fill=(240, 60, 90))
    d.text(((W - bb[2]) // 2, 260), txt, font=f, fill=(255, 225, 40), stroke_width=10, stroke_fill=(0, 0, 0))
    f2 = ImageFont.truetype(FONT, 64)
    for i, line in enumerate(["Partie 2 demain", "Léo n'a pas fini..."]):
        bb = d.textbbox((0, 0), line, font=f2)
        d.text(((W - bb[2]) // 2, 520 + i * 110), line, font=f2, fill="white", stroke_width=6, stroke_fill=(0, 0, 0))
    return img

SCENES = dict(intro=scene_intro, prof_arrives=scene_prof_arrives, prof_talk=scene_prof_talk,
              leo_panic=scene_leo_panic, prof_smile=scene_prof_smile, silence=scene_silence,
              leo_idea=scene_leo_idea, outro=scene_outro)

# ---------- captions ----------
CAP_FONT = ImageFont.truetype(FONT, 110)
def caption(img, word, age, y_center=1180):
    if not word: return img
    d = ImageDraw.Draw(img)
    s = 1.0 + 0.25 * max(0, 1 - age / 0.12)  # pop-in
    f = ImageFont.truetype(FONT, int(110 * s)) if s > 1.001 else CAP_FONT
    bb = d.textbbox((0, 0), word, font=f, stroke_width=12)
    x = (W - (bb[2] - bb[0])) // 2 - bb[0]
    y = y_center - (bb[3] - bb[1]) // 2
    d.text((x, y), word, font=f, fill=(255, 225, 40), stroke_width=12, stroke_fill=(0, 0, 0))
    return img

def render(plan_path, out_path, only_frames=None):
    plan = json.load(open(plan_path, encoding="utf-8"))
    segs, words = plan["scenes"], plan["words"]
    meta = plan.get("meta", {})
    total = segs[-1]["end"]
    nframes = int(round(total * FPS))
    if only_frames:
        for t in only_frames:
            img = frame(segs, words, t, meta)
            img.save(f"{out_path}_{t:.2f}.jpg", quality=90)
        return
    tmp = out_path.replace(".mp4", ".tmp.mp4")
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                          "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast",
                          "-crf", "20", "-pix_fmt", "yuv420p", tmp], stdin=subprocess.PIPE)
    for i in range(nframes):
        p.stdin.write(frame(segs, words, i / FPS, meta).tobytes())
    p.stdin.close()
    if p.wait() == 0:
        os.replace(tmp, out_path)

def frame(segs, words, t, meta=None):
    meta = meta or {}
    seg = next((s for s in segs if s["start"] <= t < s["end"]), segs[-1])
    lt, dur = t - seg["start"], seg["end"] - seg["start"]
    if "decor" in seg:
        img = village.frame(seg, lt, dur, t, meta)
        y_cap = 1310
    else:
        img = SCENES[seg["scene"]](lt, dur, t)
        y_cap = 1180
    w = next((w for w in words if w["start"] <= t < w["end"]), None)
    if w and seg.get("fin") is None:
        img = caption(img, w["text"], t - w["start"], y_cap)
    return img

if __name__ == "__main__":
    if len(sys.argv) > 3:
        render(sys.argv[1], sys.argv[2], [float(x) for x in sys.argv[3].split(",")])
    else:
        render(sys.argv[1], sys.argv[2])
