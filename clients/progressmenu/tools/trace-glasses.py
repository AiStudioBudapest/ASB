#!/usr/bin/env python3
"""Trace la VRAIE silhouette du verre de chaque boisson depuis son image détourée (assets/img/drinks/*.webp)
et écrit content/glass-shapes.json (coordonnées en cm ; la hauteur en cm vient de content/photos.json > glasses > cm,
la largeur découle donc des proportions réelles de l'image). Usage : python3 tools/trace-glasses.py
Réglages par boisson (HINTS) : haut du verre (yt), bas (yb), fenêtre horizontale (x0,x1), dernière ligne sans sous-verre/support (yc),
mode : stem (verre à pied), tumbler (droit), round (bol), mug ; liq = hauteur du niveau de liquide dans l'image (px)."""
import json, os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter1d
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
D = os.path.join(ROOT, 'assets/img/drinks')
photos = json.load(open(os.path.join(ROOT, 'content/photos.json'), encoding='utf-8'))
# yt/yb : haut et bas du verre (px, cadre 600x800) ; None = bord de l'image détourée
HINTS = {
 'Negroni':            dict(f='negroni',            mode='tumbler', yt=290, yb=690, x0=125, x1=470, yc=596, liq=332, base=.17),
 'pr09re55 Sbagliato': dict(f='sbagliato',          mode='tumbler', yt=230, yb=686, x0=125, x1=480, yc=588, liq=300, base=.15),
 'French 75':          dict(f='french-75',          mode='stem',    yt=None, yb=None, x0=150, x1=450, liq=188),
 'Revolver':           dict(f='revolver',           mode='stem',    yt=None, yb=None, x0=100, x1=500, liq=212),
 'Espresso Martini':   dict(f='espresso-martini',   mode='stem',    yt=None, yb=None, x0=60,  x1=540, liq=172),
 'Manhattan':          dict(f='manhattan',          mode='stem',    yt=183, yb=None, x0=60,  x1=478, liq=250),
 'Mrs. James Bond':    dict(f='mrs-james-bond',     mode='stem',    yt=None, yb=None, x0=60,  x1=540, liq=170),
 'Volcán Margarita':   dict(f='volcan-margarita',   mode='stem',    yt=253, yb=None, x0=50,  x1=462, liq=272),
 'Old Fashioned':      dict(f='old-fashioned',      mode='tumbler', yt=130, yb=702, x0=70,  x1=540, yc=620, liq=305, base=.15),
 'Paradise GT':        dict(f='paradise-gt',        mode='stem',    yt=243, yb=None, x0=60,  x1=470, liq=338),
 'Bobby’s GT':         dict(f='bobbys-gt',          mode='round',   yt=283, yb=718, x0=60,  x1=540, yc=640, liq=398),
 'Tom Collins':        dict(f='tom-collins',        mode='tumbler', yt=192, yb=768, x0=100, x1=400, yc=700, liq=215, base=.12),
 'Moscow Mule':        dict(f='moscow-mule',        mode='mug',     yt=342, yb=700, x0=30,  x1=372, yc=630, liq=372, handle=(395, 615, 372, 480)),
 'Raspberry Mule':     dict(f='raspberry-mule',     mode='mug',     yt=395, yb=706, x0=100, x1=422, yc=640, liq=410, handle=(440, 640, 422, 505)),
 'Royal Aperol Spritz':dict(f='royal-aperol-spritz',mode='stem',    yt=262, yb=None, x0=100, x1=420, liq=270),
 'Dolce Vita':         dict(f='dolce-vita',         mode='tumbler', yt=290, yb=740, x0=150, x1=450, yc=668, liq=308, base=.1),
 'Gimber Twist':       dict(f='gimber-twist',       mode='tumbler', yt=320, yb=726, x0=150, x1=440, yc=648, liq=335, base=.1),
 'Garibaldi':          dict(f='garibaldi',          mode='tumbler', yt=268, yb=768, x0=120, x1=400, yc=700, liq=282, base=.1),
}
def rdp(pts, eps):
    pts = np.asarray(pts, float)
    if len(pts) < 3: return pts
    a, b = pts[0], pts[-1]; ab = b - a; n = np.hypot(*ab) or 1e-9
    d = np.abs(ab[0] * (pts[:, 1] - a[1]) - ab[1] * (pts[:, 0] - a[0])) / n
    i = int(d.argmax())
    if d[i] > eps:
        l = rdp(pts[:i + 1], eps); r = rdp(pts[i:], eps)
        return np.vstack([l[:-1], r])
    return np.vstack([a, b])
out = {}
for name, h in HINTS.items():
    cm = photos['glasses'][name]['cm']
    A = np.array(Image.open(os.path.join(D, h['f'] + '.webp')).convert('RGBA'))[:, :, 3]
    A = A.copy(); A[:, :h['x0']] = 0; A[:, h['x1']:] = 0
    rows = np.where((A > 40).any(axis=1))[0]
    yt = h['yt'] if h['yt'] is not None else int(rows.min())
    yb = h['yb'] if h['yb'] is not None else int(rows.max())
    yc = h.get('yc', yb)
    ys = np.arange(yt, yb + 1)
    L = np.full(len(ys), np.nan); R = np.full(len(ys), np.nan)
    for i, y in enumerate(ys):
        if y > yc: break
        xs = np.where(A[y] > 40)[0]
        if len(xs): L[i], R[i] = xs.min(), xs.max()
    valid = ~np.isnan(L)
    # axe de symétrie : médiane des centres sur les lignes sûres
    cx = np.median(((L + R) / 2)[valid])
    hw = np.where(valid, (R - L) / 2, np.nan)
    # lignes manquantes -> interpolées
    idx = np.arange(len(ys)); good = ~np.isnan(hw)
    hw_i = np.interp(idx, idx[good], hw[good]) if good.sum() > 3 else hw
    last = int(np.where(good)[0].max())
    hw_s = gaussian_filter1d(hw_i, 6.0 if h['mode'] == 'mug' else 2.0)
    if h['mode'] == 'tumbler':   # verre droit : parois quasi rectilignes -> droite ajustée (supprime le bruit des glaçons)
        sel = np.arange(8, last + 1)
        a_, b_ = np.polyfit(sel, hw_i[sel], 1)
        hw_s[:last + 1] = a_ * np.arange(last + 1) + b_
    # prolongement sous yc (sous-verre / support) : bords droits + coin arrondi, ou arrondi du bol
    if last < len(ys) - 1:
        hc = hw_s[last]
        if h['mode'] == 'round':
            # cercle ajusté sur le bas du bol visible : hw² = R² - (y-c)²
            sel = np.arange(max(0, last - 160), last + 1); yy = ys[sel].astype(float)
            M = np.vstack([np.ones_like(yy), 2 * yy]).T
            sol = np.linalg.lstsq(M, hw_s[sel] ** 2 + yy ** 2, rcond=None)[0]
            c = sol[1]; R2 = sol[0] + c * c  # hw^2 + (y-c)^2 = R2
            for j in range(last + 1, len(ys)):
                v = R2 - (ys[j] - c) ** 2
                hw_s[j] = np.sqrt(v) if v > 0 else 0
            bottom_y = min(ys[-1], c + np.sqrt(R2))
            keep = ys <= bottom_y
            ys = ys[keep]; hw_s = hw_s[keep]
        else:
            r = 7.0
            for j in range(last + 1, len(ys)):
                dy = ys[j] - (yb - r)
                hw_s[j] = hc - (r * (1 - np.sqrt(max(0, 1 - (dy / r) ** 2))) if dy > 0 else 0)
    s = cm / (ys[-1] - ys[0])           # cm par pixel
    Wmax = 2 * float(np.nanmax(hw_s)) * s
    pts = np.column_stack([ys - ys[0], hw_s])   # (y, hw) en px
    # simplification Douglas-Peucker (garde les formes, peu de points)
    simp = rdp(pts, 1.1)
    # hw -> cm
    prof = [[round(float(y) * s, 3), round(float(w) * s, 3)] for y, w in simp]
    o = dict(h=round(cm, 2), w=round(Wmax, 3), prof=prof, mode=h['mode'])
    rimHw = float(hw_s[0]) * s
    o['rim'] = [round(rimHw, 3), round(0.052 * 2 * rimHw, 3)]
    if h.get('liq'):
        ly = (h['liq'] - ys[0]) * s
        j = int(np.clip(round(h['liq'] - ys[0]), 0, len(hw_s) - 1))
        o['liq'] = [round(float(ly), 3), round(float(hw_s[j]) * s, 3)]
    if h.get('base'): o['base'] = round(h['base'] * cm, 2)
    if h['mode'] == 'mug':
        y0, y1, xa, xb = h['handle']
        Bm = np.array(Image.open(os.path.join(D, h['f'] + '.webp')).convert('RGBA'))[:, :, 3]
        hs = []
        for y in range(y0, y1 + 1, 2):
            xs = np.where(Bm[y, xa:xb + 40] > 40)[0]
            hs.append([y, (xa + xs.max()) if len(xs) else xa])
        hs = np.array(hs, float); hs[:, 1] = gaussian_filter1d(hs[:, 1], 2)
        hp = rdp(np.column_stack([hs[:, 0], hs[:, 1]]), 1.6)
        # x en cm relatif à l'axe ; y relatif au haut du verre
        o['handle'] = [[round((float(x) - cx) * s, 3), round((float(y) - ys[0]) * s, 3)] for y, x in hp]
        o['w'] = round(2 * (max(p[0] for p in o['handle'])) , 3) if False else o['w']
        o['handleW'] = round(max(p[0] for p in o['handle']), 3)
    out[name] = o
    print(f"{name:22s} h={cm:5.1f}cm w={Wmax:5.2f}cm  pts={len(prof)}  yt={ys[0]} yb={ys[-1]}")
json.dump(out, open(os.path.join(ROOT, 'content/glass-shapes.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0, separators=(',', ':'))
print('écrit content/glass-shapes.json', os.path.getsize(os.path.join(ROOT, 'content/glass-shapes.json')), 'octets')
