"""Convertit les rendus bruts (PNG) en WebP pour le site : détourage, réduction, vignettes, partage.
python3 scripts/pack-renders.py <dossier_png> <public/renders>

Boissons : deux rendus identiques sur deux gris (B = 0,2 et W = 0,7 en lumière linéaire, zone où
la compression des tons de three.js reste linéaire). Transmission T = (W - B) / 0,5,
alpha = 1 - T, couleur = (B - T x 0,2) / alpha : le verre garde sa vraie transparence."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
BG = (243, 223, 227)  # --panel-2 du site, fond des vignettes
G1, G2 = (124 / 255 + 0.055) / 1.055, (218 / 255 + 0.055) / 1.055
G1, G2 = G1 ** 2.4, G2 ** 2.4  # gris #7c7c7c et #dadada en linéaire (~0,2 et ~0,7)


def to_lin(a):
    a = a / 255.0
    return np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)


def to_srgb(a):
    a = np.clip(a, 0, 1)
    return np.where(a <= 0.0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - 0.055) * 255.0


def matte(black, white):
    b = to_lin(np.asarray(Image.open(black).convert('RGB'), dtype=np.float64))
    w = to_lin(np.asarray(Image.open(white).convert('RGB'), dtype=np.float64))
    t = np.clip((w - b).mean(axis=2) / (G2 - G1), 0, 1)
    alpha = 1.0 - t
    rgb = (b - t[..., None] * G1) / np.maximum(alpha, 1e-4)[..., None]
    rgba = np.dstack([to_srgb(rgb), alpha * 255.0]).round().astype(np.uint8)
    return Image.fromarray(rgba, 'RGBA')


def thumb(im, name):
    # Vignette carrée sur fond rose, cadrée sur le haut du verre.
    a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > 20)
    box = (xs.min(), ys.min(), xs.max(), ys.max()) if len(xs) else (0, 0, 600, 720)
    side = min(600, int((box[3] - box[1]) * 0.8))
    cx = (box[0] + box[2]) // 2
    top = max(0, box[1] - 20)
    left = max(0, min(600 - side, cx - side // 2))
    crop = im.crop((left, top, left + side, top + side))
    tile = Image.new('RGBA', crop.size, BG + (255,))
    tile.alpha_composite(crop)
    tile.convert('RGB').resize((300, 300), Image.LANCZOS).save(out / f'{name}-thumb.webp', quality=86, method=6)


for png in sorted(src.glob('*.png')):
    name = png.stem
    if name.endswith('@dadada'):
        continue
    if name.endswith('@7c7c7c'):
        name = name[:-7]
        im = matte(png, png.with_name(f'{name}@dadada.png')).resize((600, 720), Image.LANCZOS)
        im.save(out / f'{name}.webp', quality=88, method=6)
        thumb(im, name)
    elif name == 'og':
        Image.open(png).convert('RGB').save(out / 'og.jpg', quality=86, optimize=True)
    elif name.startswith('hero'):
        w = 1600 if name == 'hero' else 780
        im = Image.open(png).convert('RGB')
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        im.save(out / f'{name}.webp', quality=84, method=6)
    else:
        continue
    print('ok', name)
