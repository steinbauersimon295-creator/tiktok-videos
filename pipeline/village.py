"""Moteur « village » : décors 3D low-poly (projection perspective simple),
personnages en blocs avec émotions, objets, animations, effets, tableau de
classement et cartes de texte. Utilisé par render.py pour les segments qui ont
une clé "decor" (voir STORY_GUIDE.md pour le format des histoires).
"""
import math, os, random, unicodedata
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 1080, 1920
HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, "Poppins-Bold.ttf")
_fonts = {}


def font(size):
    size = max(8, int(size))
    if size not in _fonts:
        _fonts[size] = ImageFont.truetype(FONT, size)
    return _fonts[size]


def shade(c, f):
    return tuple(max(0, min(255, int(v * f))) for v in c[:3])


def mix(a, b, t):
    t = max(0.0, min(1.0, t))
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def ease(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def norm(s):
    s = unicodedata.normalize("NFD", str(s)).encode("ascii", "ignore").decode()
    return s.strip().lower()


# =====================================================================
# Caméra 3D et construction des décors
# =====================================================================
class Cam:
    def __init__(self, f=1400.0, hy=560.0, h=2.2, x=0.0):
        self.f, self.hy, self.h, self.x = f, hy, h, x

    def p(self, X, Y, Z):
        Z = max(Z, 0.25)
        return (W / 2 + self.f * (X - self.x) / Z, self.hy - self.f * (Y - self.h) / Z)


class Builder:
    """Dessine un décor en 3D (peintre : du plus loin au plus proche), en 2x."""
    SS = 2

    def __init__(self, cam, night, fog_day=(200, 225, 245), fog_night=(30, 40, 85), fog_start=12, fog_end=80,
                 fog_max=0.6):
        self.cam, self.night = cam, night
        self.img = Image.new("RGB", (W * self.SS, H * self.SS))
        self.d = ImageDraw.Draw(self.img)
        self.fog = fog_night if night else fog_day
        self.mode = "nuit" if night else "jour"
        self.lit = night
        self.fog_start, self.fog_end, self.fog_max = fog_start, fog_end, fog_max
        self.glows = []  # (x, y, rayon, couleur) en coordonnées 1x
        self.items = []  # (profondeur, fonction)

    # couleur éclairée selon jour/nuit + brouillard de profondeur
    def c(self, col, Z=0.0, emissive=False):
        if emissive:
            return tuple(col[:3])
        if self.night:
            col = (int(col[0] * 0.36), int(col[1] * 0.42), int(col[2] * 0.70))
        elif self.mode == "coucher":
            col = (int(col[0] * 1.0), int(col[1] * 0.78), int(col[2] * 0.64))
        k = (Z - self.fog_start) / max(1e-3, self.fog_end - self.fog_start)
        return mix(col, self.fog, max(0.0, min(1.0, k)) * self.fog_max)

    def P(self, X, Y, Z):
        x, y = self.cam.p(X, Y, Z)
        return (x * self.SS, y * self.SS)

    def poly(self, pts3, col, Z=None, emissive=False):
        if Z is None:
            Z = sum(p[2] for p in pts3) / len(pts3)
        self.d.polygon([self.P(*p) for p in pts3], fill=self.c(col, Z, emissive))

    def add(self, depth, fn):
        self.items.append((depth, fn))

    def flush(self):
        for _, fn in sorted(self.items, key=lambda it: -it[0]):
            fn()
        self.items = []

    def box(self, x0, x1, y0, y1, z0, z1, col, top=None, front=None):
        cam = self.cam
        zc = (z0 + z1) / 2
        if y1 < cam.h:  # dessus visible
            self.poly([(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)], top or shade(col, 1.15), zc)
        if x0 > cam.x:  # face gauche visible
            self.poly([(x0, y0, z0), (x0, y1, z0), (x0, y1, z1), (x0, y0, z1)], shade(col, 0.78), zc)
        if x1 < cam.x:  # face droite visible
            self.poly([(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)], shade(col, 0.78), zc)
        self.poly([(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0)], front or col, z0)

    def rect_on_front(self, x0, x1, y0, y1, z, col, emissive=False):
        self.poly([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], col, z, emissive)

    def rect_on_side(self, x, y0, y1, z0, z1, col, emissive=False):
        self.poly([(x, y0, z0), (x, y1, z0), (x, y1, z1), (x, y0, z1)], col, (z0 + z1) / 2, emissive)

    def glow(self, X, Y, Z, radius_m, col):
        x, y = self.cam.p(X, Y, Z)
        r = radius_m * self.cam.f / max(Z, 0.5)
        self.glows.append((x, y, r, col))

    def finish(self, sky_fn=None, blur=1.2, vignette=0.55):
        img = self.img.resize((W, H), Image.LANCZOS)
        if blur:
            img = img.filter(ImageFilter.GaussianBlur(blur))
        if self.glows:
            layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            gd = ImageDraw.Draw(layer)
            for x, y, r, col in self.glows:
                gd.ellipse([x - r, y - r, x + r, y + r], fill=col + (110,))
            layer = layer.filter(ImageFilter.GaussianBlur(28))
            img = Image.alpha_composite(img.convert("RGBA"), layer).convert("RGB")
        if vignette:
            img = apply_vignette(img, vignette)
        return img


_vig = {}


def vignette_mask(strength):
    if strength not in _vig:
        small = Image.new("L", (108, 192), 0)
        px = small.load()
        for y in range(192):
            for x in range(108):
                dx, dy = (x - 54) / 54, (y - 96) / 96
                r = math.sqrt(dx * dx * 0.9 + dy * dy * 0.75)
                px[x, y] = int(255 * strength * max(0.0, min(1.0, (r - 0.55) / 0.6)) ** 1.6)
        _vig[strength] = small.resize((W, H), Image.BILINEAR)
    return _vig[strength]


def apply_vignette(img, strength, col=(0, 0, 0)):
    return Image.composite(Image.new("RGB", (W, H), col), img, vignette_mask(round(strength, 2)))


def set_sunset(b):
    b.mode, b.lit, b.fog = "coucher", True, (235, 150, 120)


def sky(b, night, hy_px):
    d = b.d
    top, bot = ((12, 16, 48), (45, 62, 125)) if night else ((80, 150, 225), (200, 228, 250))
    if b.mode == "coucher":
        top, bot = (60, 55, 125), (255, 160, 95)
        for y in range(0, int(hy_px * b.SS) + 300):
            d.line([(0, y), (W * b.SS, y)], fill=mix(top, bot, min(1.0, y / (hy_px * b.SS)) ** 1.4))
        sx, sy = 300, hy_px - 70
        d.ellipse([(sx - 90) * 2, (sy - 90) * 2, (sx + 90) * 2, (sy + 90) * 2], fill=(255, 220, 140))
        b.glows.append((sx, sy, 260, (255, 170, 90)))
        for cx, cy, w in [(700, 180, 260), (180, 300, 200), (820, 380, 180)]:
            d.rectangle([cx * 2, cy * 2, (cx + w) * 2, (cy + 28) * 2], fill=(250, 150, 150))
            d.rectangle([(cx + 40) * 2, (cy - 22) * 2, (cx + w - 60) * 2, cy * 2], fill=(245, 165, 160))
        return
    for y in range(0, int(hy_px * b.SS) + 300):
        d.line([(0, y), (W * b.SS, y)], fill=mix(top, bot, y / (hy_px * b.SS)))
    rnd = random.Random(7)
    if night:
        for _ in range(140):
            x, y = rnd.uniform(0, W), rnd.uniform(0, hy_px * 0.85)
            r = rnd.choice([1.5, 2, 2.5, 3])
            d.ellipse([(x - r) * 2, (y - r) * 2, (x + r) * 2, (y + r) * 2], fill=(230, 235, 255))
        mx, my = 830, 170
        d.ellipse([(mx - 55) * 2, (my - 55) * 2, (mx + 55) * 2, (my + 55) * 2], fill=(245, 242, 220))
        d.ellipse([(mx - 25) * 2, (my - 30) * 2, (mx - 8) * 2, (my - 13) * 2], fill=(225, 222, 200))
        d.ellipse([(mx + 10) * 2, (my + 5) * 2, (mx + 30) * 2, (my + 25) * 2], fill=(225, 222, 200))
        b.glows.append((mx, my, 120, (180, 190, 255)))
    else:
        for cx, cy, s in [(180, 160, 1.0), (760, 110, 1.3), (520, 260, 0.8)]:
            for ox, oy, w, h in [(0, 20, 220, 60), (40, -10, 120, 60), (110, 5, 110, 55)]:
                x0, y0 = cx + ox * s, cy + oy * s
                d.rectangle([x0 * 2, y0 * 2, (x0 + w * s) * 2, (y0 + h * s) * 2], fill=(250, 252, 255))


# ---------------------------------------------------------------- éléments
def house(b, side, z0, depth, width, height, wall, roof, door=(120, 70, 45)):
    """Maison au bord de la rue (side=-1 gauche, +1 droite), pignon face caméra."""
    hx = getattr(b, "house_x", 6.8)
    if side < 0:
        x1 = -hx - b.rnd.uniform(0, 0.6)
        x0 = x1 - width
    else:
        x0 = hx + b.rnd.uniform(0, 0.6)
        x1 = x0 + width
    z1 = z0 + depth
    xm = (x0 + x1) / 2
    ridge = height + width * 0.42
    lit = b.rnd.random() < 0.75

    def draw():
        b.box(x0, x1, 0, height, z0, z1, wall)
        # fenêtres sur la façade avant et sur le côté qui donne sur la rue
        wc = (255, 205, 115) if (b.lit and lit) else (150, 195, 235)
        em = b.lit and lit
        for wx in (x0 + width * 0.18, x1 - width * 0.18 - 1.0):
            b.rect_on_front(wx - 0.08, wx + 1.08, height * 0.42 - 0.08, height * 0.42 + 1.18, z0 - 0.01, (240, 240, 235))
            b.rect_on_front(wx, wx + 1.0, height * 0.42, height * 0.42 + 1.1, z0 - 0.02, wc, em)
            b.rect_on_front(wx - 0.45, wx - 0.05, height * 0.42, height * 0.42 + 1.1, z0 - 0.02, (70, 120, 160))
        sx = x1 if side < 0 else x0
        for k in range(int(depth // 3.2)):
            zz = z0 + 1.0 + k * 3.2
            b.rect_on_side(sx + (0.01 if side < 0 else -0.01), height * 0.4, height * 0.4 + 1.2, zz, zz + 1.4, wc, em)
            if em:
                b.glow(sx, height * 0.4 + 0.6, zz + 0.7, 1.6, (255, 190, 90))
        # porte
        dx = xm - 0.6
        b.rect_on_front(dx, dx + 1.2, 0, 2.2, z0 - 0.02, door)
        # toit (faîtage dans l'axe de la rue)
        ov = 0.35
        if side > 0:  # pente gauche visible
            b.poly([(x0 - ov, height - 0.2, z0 - ov), (xm, ridge, z0 - ov), (xm, ridge, z1 + ov),
                    (x0 - ov, height - 0.2, z1 + ov)], shade(roof, 0.95), z0 + depth / 2)
        else:
            b.poly([(x1 + ov, height - 0.2, z0 - ov), (xm, ridge, z0 - ov), (xm, ridge, z1 + ov),
                    (x1 + ov, height - 0.2, z1 + ov)], shade(roof, 0.95), z0 + depth / 2)
        b.poly([(x0 - ov, height - 0.2, z0 - ov), (x1 + ov, height - 0.2, z0 - ov), (xm, ridge + 0.1, z0 - ov)],
               shade(roof, 1.1), z0)
        b.poly([(x0 + 0.1, height, z0 - 0.01), (x1 - 0.1, height, z0 - 0.01), (xm, ridge - 0.25, z0 - 0.01)],
               shade(wall, 0.92), z0)
        # cheminée
        cx = xm + (0.9 if side < 0 else -0.9) * 0
        b.box(cx + 0.6, cx + 1.3, ridge - 1.0, ridge + 0.9, z0 + depth * 0.6, z0 + depth * 0.6 + 0.7, (150, 70, 55))
        # jardin : haie + petite clôture blanche
        fx = x1 + 0.4 if side < 0 else x0 - 0.4
        b.box(min(fx, fx - 0.25 * side), max(fx, fx - 0.25 * side) + 0.25, 0, 0.75, z0, z1, (60, 130, 60))

    b.add(z0, draw)


def lamp(b, X, Z):
    def draw():
        b.box(X - 0.08, X + 0.08, 0, 3.6, Z, Z + 0.16, (35, 38, 45))
        hx = X - 0.5 if X > 0 else X + 0.1
        b.box(min(X, hx), max(X, hx) + 0.4, 3.55, 3.7, Z - 0.1, Z + 0.26, (35, 38, 45))
        b.box(hx + 0.05, hx + 0.35, 3.3, 3.55, Z - 0.05, Z + 0.2, (255, 230, 160) if b.lit else (200, 200, 190),
              top=(255, 235, 170) if b.lit else None)
        if b.lit:
            b.glow(hx + 0.2, 3.4, Z, 0.9, (255, 220, 140))
            b.glow(hx + 0.2, 0.0, Z, 1.0, (255, 200, 110))
    b.add(Z, draw)


def tree(b, X, Z, h=None, pine=False, col=(60, 140, 60)):
    h = h or b.rnd.uniform(3.2, 5.0)

    def draw():
        b.box(X - 0.2, X + 0.2, 0, h * 0.55, Z, Z + 0.4, (110, 75, 45))
        if pine:
            for i, (w, y) in enumerate([(1.8, 0.45), (1.35, 0.65), (0.85, 0.85)]):
                b.box(X - w, X + w, h * y - 0.2, h * y + 0.9, Z - w + 0.2, Z + w + 0.2, shade(col, 1 - i * 0.05))
        else:
            r = h * 0.32
            b.box(X - r, X + r, h * 0.45, h * 0.45 + 2 * r, Z - r + 0.2, Z + r + 0.2, col)
            b.box(X - r * 0.6, X + r * 0.6, h * 0.45 + 2 * r - 0.1, h * 0.45 + 2.7 * r, Z - r * 0.4, Z + r * 0.6,
                  shade(col, 1.08))
    b.add(Z, draw)


def ground_quad(b, x0, x1, z0, z1, col):
    b.poly([(x0, 0, z0), (x1, 0, z0), (x1, 0, z1), (x0, 0, z1)], col, (z0 + z1) / 2)


def ground_strip(b, x0, x1, z0, z1, col, step=4.0):
    z = z0
    while z < z1:
        ground_quad(b, x0, x1, z, min(z1, z + step), col)
        z += step


# ---------------------------------------------------------------- décors
def build_village(night, sunset=False):
    cam = Cam(f=900, hy=700, h=2.6)
    cam.plans = {"proche": 2.7, "milieu": 3.7, "loin": 6.5}
    b = Builder(cam, night, fog_start=10, fog_end=60, fog_max=0.55)
    if sunset:
        set_sunset(b)
    b.rnd = random.Random(3)
    b.house_x = 5.6
    sky(b, night, cam.hy)
    # arbres lointains à l'horizon
    for i in range(16):
        X = -34 + i * 4.6 + b.rnd.uniform(-1, 1)
        tree(b, X, 50 + b.rnd.uniform(0, 6), h=b.rnd.uniform(5, 7))
    b.flush()
    # sol
    far, RW, SW = 48, 3.2, 5.2
    ground_strip(b, -60, -SW, 1, far, (75, 140, 70))
    ground_strip(b, SW, 60, 1, far, (75, 140, 70))
    ground_strip(b, -SW, -RW, 1, far, (190, 180, 165))     # trottoirs
    ground_strip(b, RW, SW, 1, far, (190, 180, 165))
    ground_strip(b, -RW, RW, 1, far, (70, 72, 80))         # route
    ground_strip(b, -10, 10, 33, far, (175, 168, 155))     # place devant la mairie
    for z in range(5, 33, 4):                               # pointillés
        ground_quad(b, -0.1, 0.1, z, z + 1.3, (235, 235, 225))
    for z in range(1, 33):                                  # joints du trottoir
        for s in (-1, 1):
            b.poly([(s * RW, 0, z), (s * SW, 0, z), (s * SW, 0, z + 0.04), (s * RW, 0, z + 0.04)],
                   (160, 152, 140), z)
    for s in (-1, 1):                                       # bordures
        b.poly([(s * RW, 0, 1), (s * RW, 0.15, 1), (s * RW, 0.15, 33), (s * RW, 0, 33)], (205, 200, 190), 20)

    # mairie au bout de la rue
    def mairie():
        z0 = 38
        b.box(-9, 9, 0, 7.5, z0, z0 + 6, (232, 228, 215))
        b.box(-10, 10, 7.3, 8.0, z0 - 0.3, z0 + 6.3, (120, 125, 140))
        b.box(-2.2, 2.2, 7.5, 11.5, z0 + 0.5, z0 + 3.5, (232, 228, 215))           # fronton / horloge
        b.poly([(-2.6, 11.4, z0 + 0.4), (2.6, 11.4, z0 + 0.4), (0, 13.0, z0 + 0.4)], (120, 125, 140), z0)
        cx, cy = b.P(0, 9.6, z0 + 0.45)
        r = 1.0 * cam.f / (z0 + 0.45) * b.SS
        b.d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=b.c((245, 245, 240), z0), outline=b.c((60, 60, 60), z0), width=4)
        b.d.line([cx, cy, cx, cy - r * 0.7], fill=b.c((40, 40, 40), z0), width=5)
        b.d.line([cx, cy, cx + r * 0.5, cy], fill=b.c((40, 40, 40), z0), width=5)
        lit = (255, 210, 120)
        for row, y in enumerate((1.2, 4.3)):
            for k in range(-3, 4):
                if row == 0 and k == 0:
                    continue
                x = k * 2.4
                b.rect_on_front(x - 0.9, x - 0.5, y, y + 2.0, z0 - 0.02, (70, 130, 80))
                b.rect_on_front(x + 0.5, x + 0.9, y, y + 2.0, z0 - 0.02, (70, 130, 80))
                b.rect_on_front(x - 0.5, x + 0.5, y, y + 2.0, z0 - 0.02, lit if b.lit else (150, 195, 235), b.lit)
                if b.lit:
                    b.glow(x, y + 1.0, z0, 1.2, (255, 190, 90))
        b.rect_on_front(-0.9, 0.9, 0, 2.8, z0 - 0.03, (110, 65, 40))
        for s in (-1, 1):  # drapeaux
            fx = s * 6.0
            b.box(fx - 0.05, fx + 0.05, 7.8, 10.6, z0 - 0.5, z0 - 0.4, (60, 60, 60))
            for i, colr in enumerate([(40, 70, 170), (245, 245, 245), (210, 40, 50)]):
                x0 = fx + 0.05 + i * 0.45
                b.rect_on_front(x0, x0 + 0.45, 9.5, 10.5, z0 - 0.52, colr)
        for s in (-1, 1):
            b.box(s * 2.5 - 0.6, s * 2.5 + 0.6, 0, 0.5, z0 - 2.5, z0 - 1.3, (150, 150, 150))
    b.add(38, mairie)

    walls = [(240, 235, 220), (235, 225, 200), (245, 240, 230), (225, 215, 195)]
    roofs = [(225, 100, 55), (210, 90, 50), (230, 115, 60)]
    for s in (-1, 1):
        z = 2.0 if s < 0 else 4.0
        while z < 30:
            w, d = b.rnd.uniform(5.5, 7.0), b.rnd.uniform(5.0, 6.5)
            house(b, s, z, d, w, b.rnd.uniform(3.6, 4.4), b.rnd.choice(walls), b.rnd.choice(roofs))
            tree(b, s * b.rnd.uniform(14, 16), z + 3)
            z += d + b.rnd.uniform(2.5, 3.5)
        for zl in range(5, 34, 6):
            lamp(b, s * 3.8, zl + (0 if s < 0 else 3))
    b.flush()
    return b.finish(), cam


def build_room(night):
    cam = Cam(f=1150, hy=900, h=1.6)
    cam.plans = {"proche": 3.6, "milieu": 5.2, "loin": 7.2}
    b = Builder(cam, night, fog_start=100)
    b.night = False  # on gère l'éclairage nous-mêmes
    b.rnd = random.Random(5)
    dim = 0.55 if night else 1.0
    tone = (lambda c: tuple(int(v * dim * (1.0 if i == 0 else 0.92 if i == 1 else 0.85 if night else 1)) for i, v in
                            enumerate(c)))
    X0, X1, Y1, Z0, Z1 = -4.6, 4.6, 3.1, 0.6, 9.0
    wall, floor_c, ceil = tone((225, 205, 175)), tone((165, 115, 75)), tone((235, 225, 210))
    b.poly([(X0, 0, Z0), (X1, 0, Z0), (X1, 0, Z1), (X0, 0, Z1)], floor_c)
    for i in range(1, 12):
        x = X0 + i * (X1 - X0) / 12
        b.poly([(x - 0.02, 0, Z0), (x + 0.02, 0, Z0), (x + 0.02, 0, Z1), (x - 0.02, 0, Z1)], shade(floor_c, 0.85))
    b.poly([(X0, Y1, Z0), (X1, Y1, Z0), (X1, Y1, Z1), (X0, Y1, Z1)], ceil)
    b.poly([(X0, 0, Z0), (X0, Y1, Z0), (X0, Y1, Z1), (X0, 0, Z1)], shade(wall, 0.85))
    b.poly([(X1, 0, Z0), (X1, Y1, Z0), (X1, Y1, Z1), (X1, 0, Z1)], shade(wall, 0.85))
    b.poly([(X0, 0, Z1), (X1, 0, Z1), (X1, Y1, Z1), (X0, Y1, Z1)], wall)
    # plinthes
    b.poly([(X0, 0, Z1 - 0.01), (X1, 0, Z1 - 0.01), (X1, 0.15, Z1 - 0.01), (X0, 0.15, Z1 - 0.01)], tone((240, 235, 225)))
    # fenêtre (ciel)
    wx0, wx1, wy0, wy1 = -1.3, 1.3, 1.0, 2.5
    b.rect_on_front(wx0 - 0.1, wx1 + 0.1, wy0 - 0.1, wy1 + 0.1, Z1 - 0.02, tone((245, 245, 240)))
    skyc = (25, 35, 80) if night else (140, 200, 245)
    b.rect_on_front(wx0, wx1, wy0, wy1, Z1 - 0.03, skyc)
    if night:
        mx, my = b.P(0.7, 2.15, Z1 - 0.04)
        b.d.ellipse([mx - 26, my - 26, mx + 26, my + 26], fill=(240, 240, 215))
        for _ in range(10):
            sx, sy = b.P(b.rnd.uniform(wx0, wx1), b.rnd.uniform(wy0 + 0.1, wy1), Z1 - 0.04)
            b.d.ellipse([sx - 3, sy - 3, sx + 3, sy + 3], fill=(230, 230, 255))
    b.rect_on_front(-0.03, 0.03, wy0, wy1, Z1 - 0.04, tone((245, 245, 240)))
    b.rect_on_front(wx0, wx1, (wy0 + wy1) / 2 - 0.03, (wy0 + wy1) / 2 + 0.03, Z1 - 0.04, tone((245, 245, 240)))
    for s in (-1, 1):  # rideaux
        cx = s * 1.55
        b.rect_on_front(cx - 0.35, cx + 0.35, 0.8, 2.75, Z1 - 0.05, tone((180, 60, 60)))
    # cadre au mur de droite
    b.poly([(X1 - 0.01, 1.4, 4.0), (X1 - 0.01, 2.3, 4.0), (X1 - 0.01, 2.3, 5.4), (X1 - 0.01, 1.4, 5.4)], tone((120, 80, 50)))
    b.poly([(X1 - 0.02, 1.5, 4.1), (X1 - 0.02, 2.2, 4.1), (X1 - 0.02, 2.2, 5.3), (X1 - 0.02, 1.5, 5.3)], tone((120, 170, 200)))
    # tapis
    b.poly([(-1.6, 0.01, 3.0), (1.6, 0.01, 3.0), (1.6, 0.01, 6.0), (-1.6, 0.01, 6.0)], tone((70, 100, 150)))
    b.poly([(-1.3, 0.02, 3.3), (1.3, 0.02, 3.3), (1.3, 0.02, 5.7), (-1.3, 0.02, 5.7)], tone((90, 125, 175)))

    def bed():
        b.box(-4.5, -2.2, 0, 0.55, 5.2, 8.9, tone((120, 80, 50)))
        b.box(-4.5, -2.25, 0.55, 0.8, 5.25, 8.85, tone((80, 110, 190)))
        b.box(-4.3, -2.5, 0.8, 1.0, 7.9, 8.7, tone((245, 245, 240)))
        b.box(-4.5, -2.2, 0, 1.5, 8.85, 8.98, tone((120, 80, 50)))
    b.add(5.2, bed)

    def table():
        b.box(2.0, 3.8, 0.75, 0.85, 4.2, 5.6, tone((150, 100, 60)))
        for lx, lz in [(2.05, 4.25), (3.65, 4.25), (2.05, 5.45), (3.65, 5.45)]:
            b.box(lx, lx + 0.1, 0, 0.75, lz, lz + 0.1, tone((120, 80, 50)))
        b.box(3.0, 3.15, 0.85, 1.25, 5.0, 5.15, tone((60, 60, 60)))
        b.box(2.8, 3.35, 1.25, 1.6, 4.9, 5.25, (255, 225, 150) if night else tone((240, 220, 170)))
        if night:
            b.glow(3.05, 1.45, 5.0, 1.5, (255, 200, 110))
            b.glow(3.05, 0.9, 5.0, 2.6, (255, 180, 90))
    b.add(4.2, table)
    b.flush()
    return b.finish(blur=0.9, vignette=0.6 if night else 0.45), cam


def build_forest(night=True):
    cam = Cam(f=1000, hy=700, h=2.5)
    cam.plans = {"proche": 3.2, "milieu": 4.6, "loin": 7.5}
    b = Builder(cam, night, fog_start=6, fog_end=45, fog_max=0.8 if night else 0.55, fog_night=(35, 45, 75),
                fog_day=(190, 215, 200))
    b.rnd = random.Random(11)
    sky(b, night, cam.hy)
    ground_quad(b, -400, 400, 60, 400, (55, 95, 55))
    ground_strip(b, -80, 80, 1, 60, (55, 95, 55))
    # chemin qui serpente
    for i in range(30):
        z = 1 + i * 2
        off = math.sin(z * 0.12) * 1.5
        ground_quad(b, off - 1.4, off + 1.4, z, z + 2.05, (125, 100, 70))
    for i in range(90):
        X = b.rnd.choice([-1, 1]) * b.rnd.uniform(3.2, 22)
        Z = b.rnd.uniform(4, 58)
        tree(b, X, Z, h=b.rnd.uniform(5, 8), pine=True, col=(40, 95, 55))
    b.flush()
    return b.finish(blur=1.4, vignette=0.7), cam


def build_cemetery(night=True):
    cam = Cam(f=1000, hy=680, h=2.5)
    cam.plans = {"proche": 3.2, "milieu": 4.6, "loin": 7.5}
    b = Builder(cam, night, fog_start=5, fog_end=40, fog_max=0.75, fog_night=(40, 48, 80))
    b.rnd = random.Random(21)
    sky(b, night, cam.hy)

    def church():
        z0 = 42
        b.box(-5, 5, 0, 7, z0, z0 + 10, (160, 160, 165))
        b.poly([(-5.4, 7, z0 - 0.2), (5.4, 7, z0 - 0.2), (0, 10, z0 - 0.2)], (90, 90, 100), z0)
        b.box(-1.6, 1.6, 7, 15, z0 - 0.5, z0 + 2.5, (150, 150, 155))
        b.poly([(-1.9, 15, z0 - 0.6), (1.9, 15, z0 - 0.6), (0, 19, z0 - 0.6)], (90, 90, 100), z0)
        b.box(-0.08, 0.08, 19, 20.6, z0 - 0.6, z0 - 0.5, (60, 60, 60))
        b.box(-0.5, 0.5, 19.9, 20.1, z0 - 0.6, z0 - 0.5, (60, 60, 60))
        b.rect_on_front(-0.7, 0.7, 10, 12, z0 - 0.52, (255, 200, 110), True)
        b.glow(0, 11, z0, 1.6, (255, 190, 100))
        b.rect_on_front(-1.0, 1.0, 0, 3, z0 - 0.02, (70, 45, 30))
    b.add(42, church)
    ground_quad(b, -400, 400, 60, 400, (60, 85, 60))
    ground_strip(b, -60, 60, 1, 60, (60, 85, 60))
    ground_strip(b, -1.3, 1.3, 1, 42, (120, 115, 105))
    for row in range(9):
        z = 5 + row * 3.8
        for s in (-1, 1):
            for k in range(4):
                X = s * (3 + k * 2.8) + b.rnd.uniform(-0.3, 0.3)
                h = b.rnd.uniform(1.0, 1.5)
                tilt = b.rnd.uniform(-0.1, 0.1)

                def grave(X=X, z=z, h=h, cross=b.rnd.random() < 0.3):
                    if cross:
                        b.box(X - 0.1, X + 0.1, 0, h + 0.4, z, z + 0.2, (170, 170, 175))
                        b.box(X - 0.45, X + 0.45, h - 0.05, h + 0.15, z, z + 0.2, (170, 170, 175))
                    else:
                        b.box(X - 0.5, X + 0.5, 0, h, z, z + 0.3, (150, 150, 158))
                        cx, cy = b.P(X, h, z)
                        r = 0.5 * cam.f / z * b.SS
                        b.d.pieslice([cx - r, cy - r, cx + r, cy + r], 180, 360, fill=b.c((150, 150, 158), z))
                    b.box(X - 0.6, X + 0.6, 0, 0.15, z - 1.6, z, (90, 100, 85))
                b.add(z, grave)
    for X, Z in [(-8, 12), (9, 20), (-12, 28)]:  # arbres morts
        def dead(X=X, Z=Z):
            b.box(X - 0.2, X + 0.2, 0, 4.5, Z, Z + 0.4, (70, 60, 55))
            b.box(X - 1.5, X, 3.0, 3.25, Z, Z + 0.3, (70, 60, 55))
            b.box(X, X + 1.2, 3.8, 4.05, Z, Z + 0.3, (70, 60, 55))
        b.add(Z, dead)
    for s in (-1, 1):  # grille
        for z in range(2, 40, 1):
            X = s * 14
            b.add(z, lambda X=X, z=z: b.box(X - 0.05, X + 0.05, 0, 1.6, z, z + 0.1, (40, 40, 45)))
    b.flush()
    return b.finish(blur=1.3, vignette=0.75), cam


def build_place(night, sunset=False):
    """Place du village : la mairie en grand, fontaine, bancs, arbres, lampadaires."""
    cam = Cam(f=900, hy=760, h=2.3)
    cam.plans = {"proche": 2.7, "milieu": 3.7, "loin": 6.0}
    b = Builder(cam, night, fog_start=14, fog_end=60, fog_max=0.4)
    if sunset:
        set_sunset(b)
    b.rnd = random.Random(8)
    b.house_x = 9.5
    sky(b, night, cam.hy)
    for i in range(12):
        tree(b, -30 + i * 5.5, 26 + b.rnd.uniform(0, 3), h=b.rnd.uniform(5, 7))
    b.flush()
    ground_strip(b, -40, 40, 1, 30, (185, 178, 165), step=2.0)
    for z in range(1, 22):  # pavés
        b.poly([(-40, 0, z), (40, 0, z), (40, 0, z + 0.03), (-40, 0, z + 0.03)], (165, 158, 146), z)
    for x in range(-14, 15, 2):
        b.poly([(x - 0.02, 0, 1), (x + 0.02, 0, 1), (x + 0.02, 0, 21), (x - 0.02, 0, 21)], (170, 163, 150), 10)

    def mairie():
        z0 = 20
        b.box(-10, 10, 0, 8, z0, z0 + 6, (232, 228, 215))
        b.box(-11, 11, 7.8, 8.6, z0 - 0.3, z0 + 6.3, (120, 125, 140))
        b.box(-2.4, 2.4, 8, 12, z0 + 0.3, z0 + 3, (232, 228, 215))
        b.poly([(-2.9, 11.9, z0 + 0.2), (2.9, 11.9, z0 + 0.2), (0, 13.6, z0 + 0.2)], (120, 125, 140), z0)
        cx, cy = b.P(0, 10.0, z0 + 0.25)
        r = 1.1 * cam.f / (z0 + 0.25) * b.SS
        b.d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=b.c((245, 245, 240), z0), outline=b.c((60, 60, 60), z0), width=5)
        b.d.line([cx, cy, cx, cy - r * 0.7], fill=b.c((40, 40, 40), z0), width=6)
        b.d.line([cx, cy, cx + r * 0.5, cy], fill=b.c((40, 40, 40), z0), width=6)
        b.rect_on_front(-6, 6, 6.6, 7.4, z0 - 0.03, (200, 190, 160))
        for row, y in enumerate((1.3, 4.5)):
            for k in range(-3, 4):
                if row == 0 and k == 0:
                    continue
                x = k * 2.6
                b.rect_on_front(x - 1.0, x - 0.55, y, y + 2.1, z0 - 0.02, (70, 130, 80))
                b.rect_on_front(x + 0.55, x + 1.0, y, y + 2.1, z0 - 0.02, (70, 130, 80))
                b.rect_on_front(x - 0.55, x + 0.55, y, y + 2.1, z0 - 0.02, (255, 210, 120) if b.lit else (150, 195, 235), b.lit)
                if b.lit:
                    b.glow(x, y + 1.0, z0, 1.1, (255, 190, 90))
        b.rect_on_front(-1.0, 1.0, 0, 3.0, z0 - 0.03, (110, 65, 40))
        for st in range(3):
            b.box(-3 + st * 0.3, 3 - st * 0.3, 0, 0.18 * (st + 1), z0 - 1.2 + st * 0.4, z0, (200, 195, 185))
        for sgn in (-1, 1):
            fx = sgn * 3.4
            b.box(fx - 0.05, fx + 0.05, 8.4, 11.2, z0 - 0.5, z0 - 0.4, (60, 60, 60))
            for i, colr in enumerate([(40, 70, 170), (245, 245, 245), (210, 40, 50)]):
                x0 = fx + 0.05 + i * 0.45
                b.rect_on_front(x0, x0 + 0.45, 10.1, 11.1, z0 - 0.52, colr)
    b.add(20, mairie)
    for sgn in (-1, 1):  # maisons sur les côtés de la place
        house(b, sgn, 4, 9, 6.5, 4.6, (238, 230, 212), (220, 100, 55))
        house(b, sgn, 14, 5, 6, 4.2, (230, 222, 205), (210, 92, 50))

    def fountain():
        b.box(-1.8, 1.8, 0, 0.7, 9, 12, (175, 175, 180))
        b.poly([(-1.6, 0.71, 9.2), (1.6, 0.71, 9.2), (1.6, 0.71, 11.8), (-1.6, 0.71, 11.8)],
               (110, 170, 220) if not b.night else (60, 90, 140), 10)
        b.box(-0.25, 0.25, 0.7, 2.0, 10.3, 10.8, (175, 175, 180))
        b.box(-0.8, 0.8, 2.0, 2.3, 9.9, 11.2, (175, 175, 180))
        b.box(-0.12, 0.12, 2.3, 2.8, 10.45, 10.65, (175, 175, 180))
    b.add(9, fountain)
    for sgn in (-1, 1):
        def bench(sgn=sgn):
            x = sgn * 4.2
            b.box(x - 1.0, x + 1.0, 0.45, 0.55, 7.0, 7.5, (140, 95, 55))
            b.box(x - 1.0, x + 1.0, 0.55, 1.0, 7.45, 7.55, (140, 95, 55))
            for lx in (x - 0.9, x + 0.8):
                b.box(lx, lx + 0.1, 0, 0.45, 7.05, 7.45, (50, 50, 55))
        b.add(7, bench)
        tree(b, sgn * 6.5, 6, h=4.5)
        tree(b, sgn * 6.5, 13, h=4.8)
        lamp(b, sgn * 3.2, 5)
        lamp(b, sgn * 3.2, 14)
    b.flush()
    return b.finish(), cam


DECORS = {
    "village_nuit": lambda: build_village(True),
    "village_jour": lambda: build_village(False),
    "village_coucher": lambda: build_village(False, sunset=True),
    "place_jour": lambda: build_place(False),
    "place_nuit": lambda: build_place(True),
    "place_coucher": lambda: build_place(False, sunset=True),
    "foret_jour": lambda: build_forest(False),
    "maison_nuit": lambda: build_room(True),
    "maison_jour": lambda: build_room(False),
    "foret_nuit": lambda: build_forest(True),
    "cimetiere_nuit": lambda: build_cemetery(True),
}
NIGHT = {"village_nuit", "maison_nuit", "foret_nuit", "cimetiere_nuit", "place_nuit"}
SUNSET = {"village_coucher", "place_coucher"}
INDOOR = {"maison_nuit", "maison_jour"}
_decor_cache = {}


def get_decor(name):
    if name not in DECORS:
        name = "village_nuit"
    if name not in _decor_cache:
        _decor_cache[name] = DECORS[name]()
    return _decor_cache[name]


# =====================================================================
# Personnages
# =====================================================================
def cube(d, x, y, w, h, depth, col, top=True, side=True):
    dx, dy = depth, -depth * 0.6
    if top:
        d.polygon([(x, y), (x + dx, y + dy), (x + w + dx, y + dy), (x + w, y)], fill=shade(col, 1.2))
    if side:
        d.polygon([(x + w, y), (x + w + dx, y + dy), (x + w + dx, y + h + dy), (x + w, y + h)], fill=shade(col, 0.7))
    d.rectangle([x, y, x + w, y + h], fill=col)


HERO = "leo"
LOOKS = {
    "leo": dict(skin=(245, 205, 160), shirt=(240, 90, 70), pants=(50, 70, 150), hair=(170, 90, 40), hair_style="court"),
    "voleur": dict(skin=(240, 200, 160), shirt=(245, 245, 245), stripes=(30, 30, 30), pants=(40, 40, 45),
                   hair=(25, 25, 25), hair_style="court"),
    "maire": dict(skin=(235, 195, 155), shirt=(45, 55, 85), tie=(200, 40, 50), pants=(40, 45, 70), hair=(150, 150, 150),
                  hair_style="chauve", glasses=True),
    "policier": dict(skin=(230, 190, 150), shirt=(45, 75, 160), pants=(30, 40, 90), hair=(50, 35, 25),
                     hair_style="casquette", hat=(30, 40, 90)),
    "mamie": dict(skin=(240, 205, 175), shirt=(215, 45, 55), motif="fleurs", pants=(130, 50, 150),
                  hair=(225, 225, 225), hair_style="chignon", curls=True),
    "enfant": dict(skin=(245, 215, 180), shirt=(240, 150, 40), stripes_v=(250, 250, 250), pants=(60, 80, 160),
                   hair=(215, 105, 40), hair_style="boucles"),
    "boulanger": dict(skin=(235, 195, 155), shirt=(250, 250, 250), pants=(70, 70, 80), hair=(250, 250, 250),
                      hair_style="toque"),
    "baron": dict(skin=(235, 200, 165), shirt=(30, 30, 35), tie=(200, 160, 40), pants=(25, 25, 30),
                  hair=(30, 30, 35), hair_style="haut_de_forme", hat=(25, 25, 30)),
    "papi": dict(skin=(235, 200, 165), shirt=(150, 115, 80), pants=(80, 70, 60), hair=(215, 215, 215),
                 hair_style="chauve"),
    "maman": dict(skin=(240, 200, 165), shirt=(230, 120, 150), pants=(60, 70, 120), hair=(120, 65, 35),
                  hair_style="long"),
    "papa": dict(skin=(230, 190, 150), shirt=(70, 110, 170), pants=(50, 50, 60), hair=(80, 55, 35), hair_style="court"),
    "fille": dict(skin=(245, 210, 175), shirt=(250, 170, 200), pants=(110, 80, 160), hair=(235, 190, 90),
                  hair_style="long"),
    "garcon": dict(skin=(200, 150, 110), shirt=(80, 170, 90), pants=(60, 60, 70), hair=(30, 25, 20), hair_style="court"),
    "femme": dict(skin=(190, 140, 100), shirt=(90, 160, 200), pants=(50, 50, 60), hair=(30, 25, 20), hair_style="long"),
    "homme": dict(skin=(225, 185, 145), shirt=(120, 120, 130), pants=(60, 50, 45), hair=(60, 40, 30),
                  hair_style="court"),
    "medecin": dict(skin=(230, 190, 150), shirt=(245, 245, 250), pants=(90, 160, 170), hair=(50, 40, 30),
                    hair_style="court", glasses=True),
    "inconnu": dict(skin=(55, 55, 65), shirt=(35, 35, 45), pants=(25, 25, 30), hair=(35, 35, 45), hair_style="capuche",
                    eyes="glow"),
    "fantome": dict(skin=(235, 240, 255), shirt=(235, 240, 255), pants=(235, 240, 255), hair=(220, 228, 250),
                    hair_style="chauve", ghost=True, eyes="vide"),
}

EMOTIONS = {
    "neutre": dict(eyes="normal", mouth="flat", brows="flat"),
    "content": dict(eyes="happy", mouth="smile", brows="up"),
    "triste": dict(eyes="normal", mouth="frown", brows="sad", tears=True),
    "peur": dict(eyes="wide", mouth="wavy", brows="up", sweat=True, shiver=True),
    "colere": dict(eyes="normal", mouth="flat", brows="angry", red=True),
    "surpris": dict(eyes="wide", mouth="open", brows="high"),
    "malin": dict(eyes="normal", mouth="grin", brows="angry"),
    "endormi": dict(eyes="squint", mouth="flat", brows="flat"),
    "choque": dict(eyes="wide", mouth="open", brows="high", sweat=True),
}


def character(d, cx, base, s, look, emo, t, walk=0.0, arms=0.0, tint=None, prop=None, glow_out=None):
    """Personnage en blocs. Retourne (x, y) du haut de la tête."""
    T = tint or (lambda c: c)
    R = lambda v: int(v * s)
    skin, shirt, pants, hair = (T(look[k]) for k in ("skin", "shirt", "pants", "hair"))
    ghost = look.get("ghost")
    bob = math.sin(t * 6) * 4 * s + (math.sin(t * 3) * 14 * s if ghost else 0)
    lift = math.sin(t * 11) * R(22) * walk
    # jambes
    if not ghost:
        cube(d, cx - R(70), base - R(220) - max(0, lift), R(68), R(220), R(22), pants)
        cube(d, cx + R(2), base - R(220) - max(0, -lift), R(68), R(220), R(22), pants)
    else:
        d.polygon([(cx - R(110), base - R(230) + bob), (cx + R(110), base - R(230) + bob), (cx, base - R(60) + bob)],
                  fill=shirt)
    ty = base - R(220) - R(250) + bob
    cube(d, cx - R(110), ty, R(220), R(250), R(30), shirt)
    if look.get("motif") == "fleurs":
        rr = random.Random(int(look["shirt"][0]))
        for k in range(14):
            fx = cx - R(95) + rr.random() * R(190)
            fy = ty + R(15) + rr.random() * R(220)
            fc = T(rr.choice([(255, 220, 120), (255, 240, 220), (255, 170, 150)]))
            for a in range(5):
                px = fx + math.cos(a * 1.257) * R(11)
                py = fy + math.sin(a * 1.257) * R(11)
                d.ellipse([px - R(8), py - R(8), px + R(8), py + R(8)], fill=fc)
            d.ellipse([fx - R(6), fy - R(6), fx + R(6), fy + R(6)], fill=T((240, 140, 40)))
    if look.get("stripes_v"):
        for k in (-1, 1):
            d.rectangle([cx + k * R(45) - R(10), ty, cx + k * R(45) + R(10), ty + R(250)], fill=T(look["stripes_v"]))
    if look.get("stripes"):
        for k in range(1, 6):
            y = ty + k * R(42)
            d.rectangle([cx - R(110), y, cx + R(110), y + R(16)], fill=T(look["stripes"]))
    if look.get("tie"):
        d.polygon([(cx - R(16), ty), (cx + R(16), ty), (cx + R(10), ty + R(150)), (cx, ty + R(175)),
                   (cx - R(10), ty + R(150))], fill=T(look["tie"]))
        d.polygon([(cx - R(55), ty), (cx - R(16), ty), (cx, ty + R(40))], fill=T((240, 240, 240)))
        d.polygon([(cx + R(55), ty), (cx + R(16), ty), (cx, ty + R(40))], fill=T((240, 240, 240)))
    swing = math.sin(t * 11) * R(18) * walk
    a = arms
    cube(d, cx - R(180), ty + R(10) - a * R(120) + swing, R(68), R(230), R(22), shirt, side=False)
    d.rectangle([cx - R(180), ty + R(190) - a * R(120) + swing, cx - R(112), ty + R(240) - a * R(120) + swing], fill=skin)
    rh_y = ty + R(10) - a * R(120) - swing
    cube(d, cx + R(112), rh_y, R(68), R(230), R(22), shirt)
    d.rectangle([cx + R(112), rh_y + R(180), cx + R(180), rh_y + R(230)], fill=skin)
    hand = (cx + R(146), rh_y + R(215))
    # tête
    hs = R(210)
    hx, hy = cx - hs // 2, ty - hs - R(12)
    cube(d, hx, hy, hs, hs, R(34), skin)
    style = look.get("hair_style", "court")
    if style == "capuche":
        cube(d, hx - R(22), hy - R(36), hs + R(44), R(56), R(40), hair)
        d.rectangle([hx - R(22), hy, hx + R(10), hy + hs + R(10)], fill=hair)
        d.rectangle([hx + hs - R(10), hy, hx + hs + R(22), hy + hs + R(10)], fill=hair)
    elif style == "long":
        d.rectangle([hx - R(14), hy + R(10), hx + R(28), hy + hs + R(60)], fill=shade(hair, 0.9))
        d.rectangle([hx + hs - R(28), hy + R(10), hx + hs + R(14), hy + hs + R(60)], fill=shade(hair, 0.9))
        cube(d, hx - R(14), hy - R(40), hs + R(28), R(72), R(34), hair)
        d.rectangle([hx + R(20), hy + R(30), hx + R(90), hy + R(55)], fill=hair)
    elif style == "chauve":
        d.rectangle([hx - R(6), hy + R(55), hx + R(16), hy + R(120)], fill=hair)
        d.rectangle([hx + hs - R(16), hy + R(55), hx + hs + R(6), hy + R(120)], fill=hair)
    elif style == "chignon":
        cube(d, hx - R(8), hy - R(36), hs + R(16), R(66), R(34), hair)
        cube(d, cx - R(40), hy - R(100), R(80), R(66), R(24), hair)
    elif style == "boucles":
        rr = random.Random(4)
        for k in range(26):
            a = rr.uniform(math.pi * 0.95, math.pi * 2.05)
            rad = hs * rr.uniform(0.55, 0.68)
            px, py = cx + math.cos(a) * rad, hy + hs * 0.42 + math.sin(a) * rad * 0.95
            rc = R(rr.uniform(26, 38))
            d.ellipse([px - rc, py - rc, px + rc, py + rc], fill=shade(hair, rr.uniform(0.85, 1.1)))
        for k in range(6):
            px = hx - R(10) + (k % 2) * (hs + R(20))
            py = hy + R(40) + (k // 2) * R(38)
            d.ellipse([px - R(24), py - R(24), px + R(24), py + R(24)], fill=hair)
    elif style == "toque":
        cube(d, hx - R(8), hy - R(30), hs + R(16), R(50), R(34), hair)
        cube(d, hx + R(10), hy - R(150), hs - R(20), R(125), R(30), (250, 250, 250))
    elif style == "haut_de_forme":
        cube(d, hx - R(8), hy - R(30), hs + R(16), R(50), R(34), hair)
        cube(d, hx - R(40), hy - R(48), hs + R(80), R(26), R(36), T(look.get("hat", (25, 25, 30))))
        cube(d, hx + R(20), hy - R(200), hs - R(40), R(155), R(30), T(look.get("hat", (25, 25, 30))))
        d.rectangle([hx + R(20), hy - R(75), hx + hs - R(20), hy - R(55)], fill=T((200, 160, 40)))
    elif style == "casquette":
        cube(d, hx - R(10), hy - R(46), hs + R(20), R(76), R(34), T(look.get("hat", (30, 40, 90))))
        d.rectangle([hx - R(10), hy + R(22), hx + hs + R(40), hy + R(40)], fill=shade(T(look.get("hat", (30, 40, 90))), 0.8))
        d.rectangle([cx - R(14), hy - R(20), cx + R(14), hy + R(8)], fill=T((230, 190, 60)))
    else:  # court
        cube(d, hx - R(8), hy - R(40), hs + R(16), R(70), R(34), hair)
        d.rectangle([hx - R(8), hy + R(30), hx + R(22), hy + R(110)], fill=hair)
    if look.get("curls"):
        for k in range(7):
            px = hx + k * hs / 6
            d.ellipse([px - R(24), hy - R(30), px + R(24), hy + R(18)], fill=shade(hair, 0.95 + 0.05 * (k % 2)))
    # visage
    ey = hy + R(85)
    eyes = look.get("eyes") or emo.get("eyes", "normal")
    for side_i, ex in enumerate((hx + R(60), hx + hs - R(60))):
        if eyes == "glow":
            d.rectangle([ex - R(26), ey - R(8), ex + R(26), ey + R(8)], fill=(255, 240, 160))
            if glow_out is not None:
                glow_out.append((ex, ey, R(40), (255, 230, 120)))
        elif eyes == "vide":
            d.ellipse([ex - R(22), ey - R(28), ex + R(22), ey + R(28)], fill=(40, 45, 70))
        elif eyes == "wide":
            d.ellipse([ex - R(32), ey - R(32), ex + R(32), ey + R(32)], fill="white", outline=(30, 30, 30), width=max(1, R(5)))
            d.ellipse([ex - R(9), ey - R(9), ex + R(9), ey + R(9)], fill=(20, 20, 20))
        elif eyes == "happy":
            d.arc([ex - R(25), ey - R(15), ex + R(25), ey + R(25)], 200, 340, fill=(20, 20, 20), width=max(1, R(8)))
        elif eyes == "squint":
            d.line([ex - R(25), ey, ex + R(25), ey], fill=(20, 20, 20), width=max(1, R(9)))
        else:
            d.ellipse([ex - R(18), ey - R(22), ex + R(18), ey + R(22)], fill="white")
            d.ellipse([ex - R(10), ey - R(10), ex + R(10), ey + R(12)], fill=(20, 20, 20))
        if look.get("glasses"):
            d.rectangle([ex - R(38), ey - R(32), ex + R(38), ey + R(32)], outline=(30, 30, 30), width=max(1, R(7)))
        # sourcils
        brows = emo.get("brows", "flat")
        inner = 1 if side_i == 0 else -1  # direction vers le centre du visage
        bw = R(26)
        if eyes not in ("glow",) and not look.get("ghost"):
            if brows == "sad":
                p1, p2 = (ex - inner * bw, ey - R(42)), (ex + inner * bw, ey - R(60))
            elif brows == "angry":
                p1, p2 = (ex - inner * bw, ey - R(60)), (ex + inner * bw, ey - R(40))
            elif brows == "high":
                p1, p2 = (ex - bw, ey - R(68)), (ex + bw, ey - R(68))
            elif brows == "up":
                p1, p2 = (ex - bw, ey - R(54)), (ex + bw, ey - R(54))
            else:
                p1, p2 = (ex - bw, ey - R(46)), (ex + bw, ey - R(46))
            d.line([p1, p2], fill=shade(hair, 0.7) if style != "chauve" else (60, 50, 40), width=max(1, R(10)))
    if look.get("glasses"):
        d.line([hx + R(98), ey, hx + hs - R(98), ey], fill=(30, 30, 30), width=max(1, R(7)))
    if not look.get("ghost") and eyes != "glow":
        ck = (235, 110, 110) if emo.get("red") else (240, 150, 150)
        d.ellipse([hx + R(25), hy + R(125), hx + R(60), hy + R(145)], fill=T(ck))
        d.ellipse([hx + hs - R(60), hy + R(125), hx + hs - R(25), hy + R(145)], fill=T(ck))
    mx, my = cx, hy + R(160)
    mouth = emo.get("mouth", "flat")
    if emo.get("talk"):
        mouth = "talk"
    dark = (90, 20, 20) if not look.get("ghost") else (40, 45, 70)
    if eyes == "glow":
        pass
    elif mouth == "open":
        d.ellipse([mx - R(22), my - R(18), mx + R(22), my + R(26)], fill=dark)
    elif mouth == "smile":
        d.arc([mx - R(45), my - R(40), mx + R(45), my + R(20)], 20, 160, fill=(40, 20, 20), width=max(1, R(8)))
    elif mouth == "frown":
        d.arc([mx - R(38), my - R(2), mx + R(38), my + R(40)], 200, 340, fill=(40, 20, 20), width=max(1, R(8)))
    elif mouth == "grin":
        d.chord([mx - R(55), my - R(40), mx + R(55), my + R(30)], 0, 180, fill=(250, 250, 250), outline=(40, 20, 20),
                width=max(1, R(6)))
        d.line([mx - R(50), my - R(5), mx + R(50), my - R(5)], fill=(40, 20, 20), width=max(1, R(4)))
    elif mouth == "wavy":
        pts = [(mx - R(40) + i * R(10), my + (R(6) if i % 2 else -R(6))) for i in range(9)]
        d.line(pts, fill=(40, 20, 20), width=max(1, R(6)))
    elif mouth == "talk":
        o = abs(math.sin(t * 18))
        d.ellipse([mx - R(22), my - R(6) - o * R(14), mx + R(22), my + R(8) + o * R(16)], fill=dark)
    else:
        d.line([mx - R(28), my, mx + R(28), my], fill=(40, 20, 20), width=max(1, R(7)))
    if emo.get("sweat"):
        for i, (sx, off) in enumerate([(hx + hs + R(20), 0.0), (hx - R(40), 0.5)]):
            p = (t * 1.2 + off) % 1.0
            sy = hy + R(20) + p * R(160)
            r = R(16)
            d.ellipse([sx - r, sy, sx + r, sy + 2 * r], fill=(120, 190, 255))
            d.polygon([(sx - r + 2, sy + r // 2), (sx, sy - r), (sx + r - 2, sy + r // 2)], fill=(120, 190, 255))
    if emo.get("tears"):
        for k, ex in enumerate((hx + R(60), hx + hs - R(60))):
            d.rectangle([ex - R(7), ey + R(22), ex + R(7), ey + R(95)], fill=(110, 180, 250))
            p = (t * 0.9 + k * 0.45) % 1.0
            ty2 = ey + R(30) + p * R(170)
            d.ellipse([ex - R(12), ty2, ex + R(12), ty2 + R(26)], fill=(120, 190, 255))
    if prop:
        draw_prop(d, prop, hand, s, t, T, glow_out)
    return (cx, hy - R(40))


def draw_prop(d, prop, hand, s, t, T, glow_out):
    R = lambda v: int(v * s)
    x, y = hand
    if prop == "sac":
        d.ellipse([x - R(80), y - R(40), x + R(80), y + R(130)], fill=T((195, 145, 70)), outline=T((140, 95, 40)),
                  width=max(1, R(6)))
        d.rectangle([x - R(25), y - R(55), x + R(25), y - R(30)], fill=T((150, 105, 50)))
        f = font(R(80))
        d.text((x - R(22), y - R(5)), "€", font=f, fill=T((120, 80, 30)))
    elif prop == "telephone":
        d.rectangle([x - R(30), y - R(70), x + R(30), y + R(40)], fill=(25, 25, 30))
        d.rectangle([x - R(24), y - R(62), x + R(24), y + R(30)], fill=(120, 190, 255))
        if glow_out is not None:
            glow_out.append((x, y - R(15), R(90), (140, 200, 255)))
    elif prop == "lettre":
        d.rectangle([x - R(60), y - R(40), x + R(60), y + R(40)], fill=T((248, 245, 235)), outline=T((180, 170, 150)),
                    width=max(1, R(4)))
        d.line([x - R(60), y - R(40), x, y + R(5), x + R(60), y - R(40)], fill=T((180, 170, 150)), width=max(1, R(4)))
        d.ellipse([x - R(14), y - R(5), x + R(14), y + R(23)], fill=T((200, 40, 50)))
    elif prop == "lampe":
        d.rectangle([x - R(18), y - R(20), x + R(18), y + R(60)], fill=(80, 80, 90))
        d.rectangle([x - R(26), y - R(40), x + R(26), y - R(15)], fill=(60, 60, 70))
        if glow_out is not None:
            glow_out.append(("cone", x, y - R(40), s))
    elif prop == "fleurs":
        d.polygon([(x - R(40), y - R(40)), (x + R(40), y - R(40)), (x + R(8), y + R(80)), (x - R(8), y + R(80))],
                  fill=T((90, 160, 90)))
        for k, c in enumerate([(240, 80, 100), (250, 210, 60), (240, 130, 200), (250, 250, 250)]):
            fx, fy = x - R(35) + k * R(24), y - R(60) - (k % 2) * R(20)
            d.ellipse([fx - R(18), fy - R(18), fx + R(18), fy + R(18)], fill=T(c))
    elif prop == "cadeau":
        d.rectangle([x - R(60), y - R(50), x + R(60), y + R(60)], fill=T((220, 60, 80)))
        d.rectangle([x - R(10), y - R(50), x + R(10), y + R(60)], fill=T((250, 210, 60)))
        d.rectangle([x - R(60), y - R(5), x + R(60), y + R(15)], fill=T((250, 210, 60)))


def dog(d, cx, base, s, emo, t, tint=None, col=(200, 150, 90)):
    T = tint or (lambda c: c)
    R = lambda v: int(v * s)
    col = T(col)
    walk = 0
    bob = math.sin(t * 7) * 3 * s
    by = base - R(110) - R(130) + bob
    for lx in (cx - R(130), cx - R(70), cx + R(60), cx + R(120)):
        cube(d, lx, base - R(115), R(40), R(115), R(14), shade(col, 0.9))
    cube(d, cx - R(160), by, R(320), R(130), R(30), col)
    hx, hy = cx + R(100), by - R(90)
    cube(d, hx, hy, R(150), R(140), R(26), col)
    d.rectangle([hx + R(110), hy + R(60), hx + R(175), hy + R(120)], fill=shade(col, 1.1))
    d.rectangle([hx + R(150), hy + R(65), hx + R(178), hy + R(90)], fill=(30, 25, 25))
    sad = emo.get("mouth") == "frown"
    if sad:
        d.rectangle([hx - R(10), hy + R(10), hx + R(30), hy + R(110)], fill=shade(col, 0.6))
    else:
        d.polygon([(hx + R(5), hy + R(5)), (hx + R(45), hy - R(55)), (hx + R(60), hy + R(5))], fill=shade(col, 0.6))
    e = emo.get("eyes", "normal")
    ex, ey = hx + R(85), hy + R(50)
    if e == "happy":
        d.arc([ex - R(18), ey - R(10), ex + R(18), ey + R(18)], 200, 340, fill=(20, 20, 20), width=max(1, R(7)))
    elif e == "wide":
        d.ellipse([ex - R(22), ey - R(22), ex + R(22), ey + R(22)], fill="white", outline=(20, 20, 20), width=max(1, R(4)))
        d.ellipse([ex - R(7), ey - R(7), ex + R(7), ey + R(7)], fill=(20, 20, 20))
    else:
        d.ellipse([ex - R(12), ey - R(14), ex + R(12), ey + R(14)], fill=(20, 20, 20))
    if emo.get("mouth") in ("smile", "talk", "open"):
        d.rectangle([hx + R(125), hy + R(118), hx + R(150), hy + R(150)], fill=(235, 100, 120))
    wag = math.sin(t * (18 if not sad else 3)) * R(30)
    d.line([(cx - R(160), by + R(20)), (cx - R(230), by - R(50) + wag)], fill=col, width=max(1, R(22)))
    if emo.get("tears"):
        d.rectangle([ex - R(5), ey + R(14), ex + R(5), ey + R(60)], fill=(110, 180, 250))
    return (hx + R(75), hy - R(40))


# =====================================================================
# Composition d'une image
# =====================================================================
PLANS = {"proche": 4.3, "milieu": 6.5, "loin": 11.0}
PLANS_INDOOR = {"proche": 3.6, "milieu": 5.2, "loin": 7.2}
HEIGHT_UNITS = 732.0


def char_tint(night, indoor, sunset=False):
    if sunset:
        return lambda c: (int(c[0] * 1.0), int(c[1] * 0.85), int(c[2] * 0.74))
    if indoor and night:
        return lambda c: (int(c[0] * 0.78), int(c[1] * 0.7), int(c[2] * 0.62))
    if night:
        return lambda c: (int(c[0] * 0.62), int(c[1] * 0.66), int(c[2] * 0.86))
    return None


def zoom_at(img, z, px, py):
    if abs(z - 1.0) < 1e-3:
        return img
    cw, ch = W / z, H / z
    x0 = max(0, min(W - cw, px - cw / 2))
    y0 = max(0, min(H - ch, py - ch / 2))
    return img.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((W, H), Image.BILINEAR)


def place(spec, i, n, cam, indoor, p, lt):
    """Position écran (cx, base, s, walk) d'un personnage selon plan/x/anim."""
    plans = getattr(cam, "plans", PLANS_INDOOR if indoor else PLANS)
    x = spec.get("x")
    if x is None:
        x = 0.0 if n == 1 else -1.9 + 3.8 * i / (n - 1)
    plan = spec.get("plan", "milieu")
    lim = {"proche": 1.1, "milieu": 1.6, "loin": 2.6, "gros_plan": 1.2}.get(plan, 1.6)
    x = max(-lim, min(lim, float(x)))
    anim = spec.get("anim", "immobile")
    walk = 0.0
    Z = plans.get(plan, plans["milieu"])
    if anim in ("entre_gauche", "entre_droite"):
        q = ease(p / 0.6)
        x = x + (1 - q) * (-3.6 if anim == "entre_gauche" else 3.6)
        walk = 1.0 if q < 1 else 0.0
    elif anim in ("sort_gauche", "sort_droite"):
        q = ease(p)
        x = x + q * (-5.5 if anim == "sort_gauche" else 5.5)
        walk = 1.0
    elif anim == "court":
        x = -2.6 + 5.2 * p
        walk = 1.6
    elif anim == "avance":
        Z = Z + 4.0 * (1 - ease(p))
        walk = 1.0 if p < 0.98 else 0.0
    elif anim == "recule":
        Z = Z + 5.0 * ease(p)
        walk = 1.0
    elif anim == "marche":
        walk = 1.0
    if plan == "gros_plan":
        cx = W / 2 + x * 220
        return cx, 2060, 1.55, walk, 3.0
    cx, base = cam.p(x, 0, Z)
    s = (1.75 * cam.f / Z) / HEIGHT_UNITS
    return cx, base, s, walk, Z


BOARD_ROW = 96


def board_height(board):
    return 40 + 110 + len(board.get("lignes", [])) * BOARD_ROW + 30


def draw_board(img, board, hero_names, t):
    """Tableau « CLASSEMENT » : 1re place en or, ligne du héros qui pulse."""
    rows = board.get("lignes", [])
    if not rows:
        return img
    title = (board.get("titre") or "CLASSEMENT").upper()
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    top, x0, x1 = 40, 55, W - 55
    h = 110 + len(rows) * BOARD_ROW + 30
    d.rounded_rectangle([x0 + 8, top + 12, x1 + 8, top + h + 12], radius=24, fill=(0, 0, 20, 90))
    d.rounded_rectangle([x0, top, x1, top + h], radius=24, fill=(22, 38, 105, 238), outline=(110, 175, 255, 255),
                        width=9)
    f = font(62)
    bb = d.textbbox((0, 0), title, font=f)
    d.text(((W - (bb[2] - bb[0])) // 2 - bb[0], top + 22), title, font=f, fill=(245, 248, 255))
    d.line([x0 + 30, top + 108, x1 - 30, top + 108], fill=(90, 140, 220, 255), width=4)
    y = top + 122
    f = font(54)
    for k, r in enumerate(rows):
        r = list(r) + ["", "", ""]
        rank, name, val = str(r[0]), str(r[1]).upper(), str(r[2])
        gold = rank.strip() == "1"
        is_hero = norm(name) in hero_names
        if gold:
            d.rectangle([x0 + 22, y - 8, x1 - 22, y + BOARD_ROW - 22], fill=(95, 85, 25, 235))
        elif is_hero:
            a = int(70 + 60 * (0.5 + 0.5 * math.sin(t * 5)))
            base = mix((30, 50, 125), (90, 110, 190), a / 130)
            d.rectangle([x0 + 22, y - 8, x1 - 22, y + BOARD_ROW - 22], fill=base + (240,),
                        outline=(255, 255, 255, 255), width=3)
        elif k % 2 == 0:
            d.rectangle([x0 + 22, y - 8, x1 - 22, y + BOARD_ROW - 22], fill=(30, 50, 125, 200))
        col = (255, 215, 40) if gold else (255, 255, 255)
        d.text((95, y), rank, font=f, fill=col)
        d.text((250, y), name, font=f, fill=col)
        if val:
            bb = d.textbbox((0, 0), val, font=f)
            d.text((x1 - 45 - bb[2], y), val, font=f, fill=(95, 235, 120))
        y += BOARD_ROW
    return Image.alpha_composite(img.convert("RGBA"), layer).convert("RGB")


def draw_bubble(d, hx, hy, text, lt):
    """Bulle de dialogue blanche au-dessus de la tête (texte en majuscules)."""
    if lt < 0.05:
        return
    f = font(66)
    lines = wrap(d, text.upper(), f, 760)
    lw = max(d.textbbox((0, 0), ln, font=f)[2] for ln in lines)
    bw, bh = lw + 90, len(lines) * 84 + 56
    bx = max(30, min(W - 30 - bw, hx - bw / 2))
    by = max(40, hy - 70 - bh)
    tail_x = max(bx + 60, min(bx + bw - 60, hx))
    d.rounded_rectangle([bx + 6, by + 8, bx + bw + 6, by + bh + 8], radius=46, fill=(0, 0, 0))
    d.rounded_rectangle([bx, by, bx + bw, by + bh], radius=46, fill=(250, 250, 250), outline=(215, 215, 220), width=4)
    d.polygon([(tail_x - 34, by + bh - 4), (tail_x + 34, by + bh - 4), (tail_x, by + bh + 50)], fill=(250, 250, 250))
    for i, ln in enumerate(lines):
        bb = d.textbbox((0, 0), ln, font=f)
        d.text((bx + (bw - bb[2]) / 2, by + 26 + i * 84), ln, font=f, fill=(75, 75, 82))


def draw_title(img, text, y):
    d = ImageDraw.Draw(img)
    f = font(78)
    lines = wrap(d, text.upper(), f, W - 140)
    for i, line in enumerate(lines):
        bb = d.textbbox((0, 0), line, font=f, stroke_width=8)
        d.text(((W - (bb[2] - bb[0])) // 2 - bb[0], y + i * 95), line, font=f, fill=(255, 255, 255), stroke_width=8,
               stroke_fill=(0, 0, 0))
    return img


TITRE_ECRAN_DUREE = 2.8  # secondes


def draw_titre_ecran(img, text, t):
    """Gros titre (mot-clé de la vidéo) en haut de l'image pendant les premières secondes.
    Reste hors des zones masquées par l'interface TikTok : 12 % en haut, 15 % à droite (et à gauche
    par symétrie), bien au-dessus des 20 % du bas."""
    top, side = int(H * 0.12) + 10, int(W * 0.15)
    maxw = W - 2 * side
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    size = 92
    while True:
        f = font(size)
        lines = wrap(d, text.upper(), f, maxw - 50)
        if (len(lines) <= 3 and max(d.textbbox((0, 0), ln, font=f, stroke_width=7)[2] for ln in lines) <= maxw - 50) \
                or size <= 56:
            break
        size -= 6
    lh = int(size * 1.18)
    bh = len(lines) * lh + 46
    # apparition (petit rebond) puis fondu de sortie
    pop = min(1.0, t / 0.18)
    alpha = max(0.0, min(1.0, (TITRE_ECRAN_DUREE - t) / 0.3))
    sc = 0.85 + 0.15 * ease(pop)
    bw = maxw
    x0, y0 = (W - bw) / 2, top
    d.rounded_rectangle([x0 + 7, y0 + 9, x0 + bw + 7, y0 + bh + 9], radius=34, fill=(0, 0, 0, 120))
    d.rounded_rectangle([x0, y0, x0 + bw, y0 + bh], radius=34, fill=(240, 60, 90, 235), outline=(255, 255, 255, 255),
                        width=6)
    for i, ln in enumerate(lines):
        bb = d.textbbox((0, 0), ln, font=f, stroke_width=7)
        col = (255, 225, 40) if i == 0 else (255, 255, 255)
        d.text(((W - (bb[2] - bb[0])) // 2 - bb[0], y0 + 20 + i * lh), ln, font=f, fill=col, stroke_width=7,
               stroke_fill=(0, 0, 0))
    if sc < 0.999:
        layer = layer.resize((int(W * sc), int(H * sc)), Image.BILINEAR)
        big = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        cx, cy = W / 2, y0 + bh / 2
        big.paste(layer, (int(cx - cx * sc), int(cy - cy * sc)))
        layer = big
    if alpha < 0.999:
        layer.putalpha(layer.getchannel("A").point(lambda a: int(a * alpha)))
    return Image.alpha_composite(img.convert("RGBA"), layer).convert("RGB")


def wrap(d, text, f, maxw):
    words, lines, cur = text.split(), [], ""
    for w in words:
        test = (cur + " " + w).strip()
        if d.textbbox((0, 0), test, font=f)[2] > maxw and cur:
            lines.append(cur)
            cur = w
        else:
            cur = test
    if cur:
        lines.append(cur)
    return lines


def draw_end_card(img, lines, t):
    img = Image.blend(img, Image.new("RGB", (W, H), (0, 0, 0)), 0.35)
    d = ImageDraw.Draw(img)
    lines = lines or ["ABONNE-TOI !", "La suite demain..."]
    sc = 1 + 0.06 * math.sin(t * 6)
    f = font(int(96 * sc))
    d.rounded_rectangle([60, 300, W - 60, 300 + 200 + 110 * max(0, len(lines) - 1)], radius=50, fill=(240, 60, 90))
    bb = d.textbbox((0, 0), lines[0], font=f, stroke_width=10)
    d.text(((W - (bb[2] - bb[0])) // 2 - bb[0], 360), lines[0], font=f, fill=(255, 225, 40), stroke_width=10,
           stroke_fill=(0, 0, 0))
    f2 = font(62)
    for i, line in enumerate(lines[1:]):
        bb = d.textbbox((0, 0), line, font=f2, stroke_width=6)
        d.text(((W - (bb[2] - bb[0])) // 2 - bb[0], 500 + i * 110), line, font=f2, fill="white", stroke_width=6,
               stroke_fill=(0, 0, 0))
    return img


# ---------------------------------------------------------------- effets
def particles(seed, n):
    r = random.Random(seed)
    return [(r.random(), r.random(), r.random()) for _ in range(n)]


_rain = particles(1, 160)
_snow = particles(2, 120)
_spec = particles(3, 40)
_conf = particles(4, 90)
_heart = particles(5, 14)
_fog = {}


def fog_layer():
    if "f" not in _fog:
        small = Image.new("RGBA", (108, 192), (0, 0, 0, 0))
        d = ImageDraw.Draw(small)
        r = random.Random(9)
        for _ in range(26):
            x, y = r.uniform(-20, 128), r.uniform(100, 200)
            w, h = r.uniform(30, 70), r.uniform(8, 18)
            d.ellipse([x - w, y - h, x + w, y + h], fill=(200, 210, 235, 70))
        _fog["f"] = small.resize((W * 2, H), Image.BILINEAR).filter(ImageFilter.GaussianBlur(30))
    return _fog["f"]


def heart(d, x, y, r, col):
    d.ellipse([x - r, y - r, x, y], fill=col)
    d.ellipse([x, y - r, x + r, y], fill=col)
    d.polygon([(x - r, y - r // 2), (x + r, y - r // 2), (x, y + r)], fill=col)


def screen_effects(img, effets, t, lt, dur, night):
    if "brouillard" in effets:
        fl = fog_layer()
        off = int((t * 30) % W)
        img = Image.alpha_composite(img.convert("RGBA"), fl.crop((off, 0, off + W, H))).convert("RGB")
    d = ImageDraw.Draw(img)
    if "pluie" in effets:
        for x, y, z in _rain:
            px = (x * (W + 300) - 150 + t * 160) % (W + 300) - 150
            py = (y * H + t * (1600 + 900 * z)) % (H + 200) - 100
            L = 40 + 50 * z
            d.line([(px, py), (px - L * 0.25, py + L)], fill=(170, 190, 230), width=2 + int(z * 2))
        img = Image.blend(img, Image.new("RGB", (W, H), (20, 30, 60)), 0.12)
        d = ImageDraw.Draw(img)
    if "neige" in effets:
        for x, y, z in _snow:
            px = (x * W + math.sin(t * 1.5 + z * 6) * 30) % W
            py = (y * H + t * (90 + 120 * z)) % H
            r = 3 + z * 6
            d.ellipse([px - r, py - r, px + r, py + r], fill=(245, 248, 255))
    if night and "pluie" not in effets and "neige" not in effets:
        for x, y, z in _spec:  # petites particules lumineuses comme sur la capture
            px = (x * W + math.sin(t * 0.7 + z * 9) * 20) % W
            py = (y * H - t * (20 + 30 * z)) % H
            a = 0.5 + 0.5 * math.sin(t * 3 + z * 10)
            r = 2 + 2 * z
            d.ellipse([px - r, py - r, px + r, py + r], fill=mix((120, 130, 170), (255, 255, 255), a))
    if "confettis" in effets:
        cols = [(250, 80, 90), (250, 210, 60), (80, 200, 120), (90, 160, 250), (220, 120, 240)]
        for i, (x, y, z) in enumerate(_conf):
            px = (x * W + math.sin(t * 2 + z * 7) * 40) % W
            py = (y * H * 0.3 - 100 + lt * (300 + 300 * z)) % (H + 100) - 50
            s = 10 + 8 * z
            ang = t * 5 + z * 10
            dx, dy = math.cos(ang) * s, math.sin(ang) * s * 0.5
            d.polygon([(px - dx, py - dy), (px + dy, py - dx), (px + dx, py + dy), (px - dy, py + dx)], fill=cols[i % 5])
    if "coeurs" in effets:
        for x, y, z in _heart:
            p = (lt * (0.25 + 0.2 * z) + y) % 1.0
            px = 140 + x * (W - 280) + math.sin(lt * 2 + z * 8) * 30
            py = H * 0.75 - p * H * 0.6
            heart(d, int(px), int(py), int(26 + 20 * z), (240, 70, 110))
    if "eclair" in effets:
        ph = (lt + 0.3) % 2.6
        if ph < 0.22:
            k = 0.75 if ph < 0.07 or 0.12 < ph < 0.17 else 0.25
            img = Image.blend(img, Image.new("RGB", (W, H), (235, 240, 255)), k)
            d = ImageDraw.Draw(img)
            x = 300 + int(((lt // 2.6) * 397) % 500)
            pts = [(x, 0)]
            r = random.Random(int(lt // 2.6))
            for k2 in range(7):
                x += r.randint(-70, 70)
                pts.append((x, (k2 + 1) * 70))
            d.line(pts, fill=(255, 255, 255), width=10)
    if "sombre" in effets:
        img = apply_vignette(Image.blend(img, Image.new("RGB", (W, H), (0, 0, 10)), 0.3), 0.95)
    if "tension" in effets:
        a = 0.35 + 0.3 * (0.5 + 0.5 * math.sin(t * 7))
        img = apply_vignette(img, round(a, 1), (120, 0, 0))
    return img


def star(d, x, y, r, col, outline=None, width=0):
    pts = [(x + math.cos(-math.pi / 2 + k * math.pi / 5) * (r if k % 2 == 0 else r * 0.45),
            y + math.sin(-math.pi / 2 + k * math.pi / 5) * (r if k % 2 == 0 else r * 0.45)) for k in range(10)]
    d.polygon(pts, fill=col, outline=outline, width=width)


def head_effects(d, effets, heads, lt, t):
    if "etoile" in effets:  # étoile qui brille au-dessus du 1er personnage (ou au centre du ciel)
        hx, hy, s = heads[0] if heads else (W / 2, H * 0.45, 1.0)
        sy = max(H * 0.17, hy - 340 * max(0.6, s))
        if t < TITRE_ECRAN_DUREE:  # à côté de la tête tant que le titre occupe le haut de l'image
            hx, sy = hx - 280, hy - 60
        k = max(0.6, min(1.3, s)) * min(1.0, lt / 0.25)
        pulse = 1.0 + 0.08 * math.sin(t * 5)
        for a in range(8):
            ang = a * math.pi / 4 + t * 0.4
            d.line([(hx + math.cos(ang) * 105 * k, sy + math.sin(ang) * 105 * k),
                    (hx + math.cos(ang) * 145 * k * pulse, sy + math.sin(ang) * 145 * k * pulse)],
                   fill=(255, 240, 170), width=7)
        star(d, hx, sy, 90 * k * pulse, (255, 220, 60), outline=(255, 255, 235), width=6)
    if not heads:
        return
    hx, hy, s = heads[0]
    pop = min(1.0, lt / 0.2)
    if "exclamation" in effets or "interrogation" in effets:
        ch = "!" if "exclamation" in effets else "?"
        f = font(int(170 * pop * max(0.6, s)))
        d.text((hx + 80 * s, hy - 230 * s), ch, font=f, fill=(255, 60, 60) if ch == "!" else (255, 225, 60),
               stroke_width=10, stroke_fill=(0, 0, 0))
    if "ampoule" in effets:
        bx, by = hx + 160 * s, hy - 120 * s
        g = 0.5 + 0.5 * math.sin(t * 10)
        r = (70 + 10 * g) * max(0.6, s) * pop
        d.ellipse([bx - r, by - r, bx + r, by + r], fill=(255, 240, 120))
        d.rectangle([bx - r * 0.4, by + r * 0.85, bx + r * 0.4, by + r * 1.5], fill=(150, 150, 150))
    if "zzz" in effets:
        f = font(int(70 * max(0.6, s)))
        for k in range(3):
            p = (lt * 0.6 + k / 3) % 1.0
            d.text((hx + (90 + 60 * p) * s, hy - (40 + 260 * p) * s), "z", font=f, fill=(240, 240, 255),
                   stroke_width=5, stroke_fill=(30, 30, 60))


def frame(seg, lt, dur, t, meta):
    decor = seg.get("decor", "village_nuit")
    bg, cam = get_decor(decor)
    night, indoor = decor in NIGHT, decor in INDOOR
    img = bg.copy()
    d = ImageDraw.Draw(img)
    p = lt / max(dur, 1e-3)
    persos = seg.get("persos", [])
    hero_key = meta.get("hero_key", HERO)
    tint = char_tint(night, indoor, decor in SUNSET)
    placed = []
    for i, spec in enumerate(persos):
        cx, base, s, walk, Z = place(spec, i, len(persos), cam, indoor, p, lt)
        placed.append((Z, i, spec, cx, base, s, walk))
    heads, glows, cones, bubbles = [], [], [], []
    for Z, i, spec, cx, base, s, walk in sorted(placed, key=lambda q: -q[0]):
        qui = spec.get("qui", hero_key)
        emo = dict(EMOTIONS.get(spec.get("emotion", "neutre"), EMOTIONS["neutre"]))
        if spec.get("parle"):
            emo["talk"] = True
        anim = spec.get("anim", "immobile")
        lt_i = t + i * 0.37
        if anim == "tremble" or emo.get("shiver"):
            cx += math.sin(t * 45 + i) * (10 if anim == "tremble" else 4) * max(0.5, s)
        if anim == "saute":
            base -= abs(math.sin(lt * 5)) * 120 * s
        arms = 1.0 if anim in ("saute", "bras_leves") else 0.0
        target_list = glows
        if qui == "chien":
            head = dog(d, cx, base, s * 0.9, emo, lt_i, tint, col=tuple(spec.get("couleur", (200, 150, 90))))
        else:
            look = dict(LOOKS.get(qui, LOOKS["homme"]))
            if spec.get("couleur"):
                look["shirt"] = tuple(spec["couleur"])
            if look.get("ghost"):
                layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
                ld = ImageDraw.Draw(layer)
                head = character(ld, cx, base - 60 * s, s, look, emo, lt_i, walk=0, arms=0.6, prop=spec.get("objet"))
                alpha = layer.getchannel("A").point(lambda a: int(a * (0.55 + 0.1 * math.sin(t * 4))))
                layer.putalpha(alpha)
                img = Image.alpha_composite(img.convert("RGBA"), layer).convert("RGB")
                d = ImageDraw.Draw(img)
                glows.append((cx, base - 400 * s, 260 * s, (180, 200, 255)))
            else:
                head = character(d, cx, base, s, look, emo, lt_i, walk=walk, arms=arms, tint=tint,
                                 prop=spec.get("objet"), glow_out=target_list)
        heads.append((head[0], head[1], s, i, spec.get("qui", hero_key) == hero_key))
        if spec.get("bulle"):
            bubbles.append((head[0], head[1], spec))
    # le héros d'abord (cadrage et effets au-dessus de sa tête), sinon le premier de la liste
    heads = [h[:3] for h in sorted(heads, key=lambda h: (not h[4], h[3]))]
    # lumières (lampe torche, téléphone, yeux, fantôme)
    real = [g for g in glows if g[0] != "cone"]
    for g in glows:
        if g[0] == "cone":
            cones.append(g)
    if real or cones:
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        for x, y, r, col in real:
            ld.ellipse([x - r, y - r, x + r, y + r], fill=col + (120,))
        for _, x, y, s in cones:
            L = 900 * s
            ld.polygon([(x, y), (x + L * 0.9, y - L * 0.45), (x + L * 1.1, y + L * 0.35)], fill=(255, 240, 180, 90))
        layer = layer.filter(ImageFilter.GaussianBlur(18))
        img = Image.alpha_composite(img.convert("RGBA"), layer).convert("RGB")
        d = ImageDraw.Draw(img)
    effets = seg.get("effets", [])
    head_effects(d, effets, heads, lt, t)
    # caméra
    cammode = seg.get("camera", "zoom")
    fx, fy = (heads[0][0], heads[0][1] + 250 * heads[0][2]) if heads else (W / 2, H * 0.45)
    if cammode == "fixe":
        z = 1.0
    elif cammode == "zoom_rapide":
        z = 1.0 + 0.28 * ease(p / 0.35)
    elif cammode == "recul":
        z = 1.2 - 0.2 * ease(p)
    else:
        z = 1.0 + 0.08 * ease(p)
    if cammode == "tremble":
        fx += math.sin(t * 40) * 25
        fy += math.cos(t * 33) * 18
        z = max(z, 1.06)
    img = zoom_at(img, z, fx, fy)
    if bubbles:  # bulles dessinées après le zoom pour rester entières à l'écran
        cw, ch = W / z, H / z
        x0 = max(0, min(W - cw, fx - cw / 2)) if z > 1.001 else 0
        y0 = max(0, min(H - ch, fy - ch / 2)) if z > 1.001 else 0
        dz = ImageDraw.Draw(img)
        for hx, hy, spec in bubbles:
            draw_bubble(dz, (hx - x0) * z, (hy - y0) * z, spec["bulle"], lt)
    img = screen_effects(img, effets, t, lt, dur, night)
    # interface
    title_y = 140
    board = seg.get("classement")
    ecran = meta.get("titre_ecran")
    if ecran and t < TITRE_ECRAN_DUREE:
        # titre de référencement des premières secondes : il remplace le tableau et le titre du segment
        return draw_titre_ecran(img, ecran, t)
    if board:
        if board is True:
            board = meta.get("classement") or {}
        img = draw_board(img, board, meta.get("hero_names", {"leo", "léo"}), t)
        title_y = 40 + board_height(board) + 40
    if seg.get("titre"):
        img = draw_title(img, seg["titre"], title_y)
    if seg.get("fin") is not None:
        img = draw_end_card(img, seg["fin"] if isinstance(seg["fin"], list) else None, t)
    return img
