#!/usr/bin/env python3
"""~12 s sample: Asch conformity (1951), painted-anime-cel look, fast cinematic edit — all drawn in code.
SVG (gradients for painted light) -> rsvg-convert (bg + fg layers) -> numpy/PIL (depth of field, whip-pan blur,
light film finish) -> yellow captions -> ffmpeg."""
import math, random, subprocess, os, sys
import numpy as np
from PIL import Image, ImageFilter, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
D = os.path.dirname(os.path.abspath(__file__))
INK = '#22140f'
dur = [float(subprocess.check_output(['ffprobe', '-v', '0', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{D}/vo/{i}.wav'])) for i in range(5)]
ST = []; t = 0.2
for d in dur: ST.append(round(t, 3)); t += d + 0.08
TOTAL = round(t + 0.4, 2); NF = int(TOTAL * FPS)

R = random.Random()
def seed(s): R.seed(s)
def cr(pts, closed=False, n=8):
    P = [pts[-1]] + pts + [pts[0], pts[1]] if closed else [pts[0]] + pts + [pts[-1]]
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for k in range(n):
            u = k / n
            out.append(tuple(0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u * u + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * u ** 3) for j in (0, 1)))
    if not closed: out.append(P[-2])
    return out
def dd(pts, close=True): return 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in pts) + (' Z' if close else '')
def jit(pts, a): return [(x + R.uniform(-a, a), y + R.uniform(-a, a)) for x, y in pts]
def fill(pts, col, j=0.6, extra=''):
    return f'<path d="{dd(cr(jit(pts, j), True))}" fill="{col}" {extra}/>'
def ink(pts, w=3.2, closed=False, col=INK, op=1.0):
    p = cr(jit(pts, 0.5), closed, 6)
    if closed: p = p + p[:3]
    n = len(p); L, Rr = [], []
    for i, (x, y) in enumerate(p):
        a = p[max(0, i - 1)]; b = p[min(n - 1, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dy) or 1
        nx, ny = -dy / l, dx / l; u = i / max(1, n - 1)
        pr = 0.8 + 0.2 * math.sin(u * 7) if closed else math.sin(math.pi * u) ** 0.5
        ww = w * (0.3 + 0.9 * pr) / 2
        L.append((x + nx * ww, y + ny * ww)); Rr.append((x - nx * ww, y - ny * ww))
    return f'<path d="{dd(L + Rr[::-1])}" fill="{col}" opacity="{op}"/>'
def shape(pts, col, w=3.2, j=0.6): return fill(pts, col, j) + ink(pts, w, True)
def ell(cx, cy, rx, ry, n=16):
    return [(cx + rx * math.cos(2 * math.pi * i / n), cy + ry * math.sin(2 * math.pi * i / n)) for i in range(n)]

# ---------------- people (original cast) ----------------
PEOPLE = {
 'hero': dict(skin=('#f6c9a7', '#d9967a'), hair='messy', hc='#2b1d17', suit=('#d6a443', '#a8772a'), tie=None, iris='#5a3a22', glasses=False, sweater=True),
 'c1': dict(skin=('#f1c19b', '#c98a6a'), hair='slick', hc='#6b4a2e', suit=('#4c5e7a', '#2f3c52'), tie='#a33a32', iris='#3d5b75', glasses=True),
 'c2': dict(skin=('#c98d64', '#9c623f'), hair='crew', hc='#1d1512', suit=('#6b5a4a', '#46392d'), tie='#2f5b4a', iris='#3a2516', glasses=False, stache=True),
 'c3': dict(skin=('#f7d4b8', '#d9a487'), hair='bald', hc='#a89a8a', suit=('#3d4a3d', '#283228'), tie='#c08a3a', iris='#4a4a3a', glasses=True),
 'c4': dict(skin=('#e8b48f', '#b9805e'), hair='wave', hc='#9a5a2a', suit=('#7a4a4a', '#553030'), tie='#2d3e6b', iris='#3a5a3a', glasses=False),
 'c5': dict(skin=('#a8724e', '#7c4e30'), hair='crew', hc='#140e0c', suit=('#545a66', '#383d46'), tie='#b8452e', iris='#2a1a10', glasses=False),
 'c6': dict(skin=('#f3c6a2', '#cf9475'), hair='slick', hc='#d8b46a', suit=('#2f3e5e', '#1f2a40'), tie='#7a2a3a', iris='#4a6a8a', glasses=False),
}
def defs_for(pid):
    P = PEOPLE[pid]; s1, s2 = P['skin']; j1, j2 = P['suit']
    return (f'<linearGradient id="sk_{pid}" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stop-color="{s1}"/><stop offset="0.55" stop-color="{s1}"/><stop offset="1" stop-color="{s2}"/></linearGradient>'
            f'<linearGradient id="su_{pid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{j1}"/><stop offset="1" stop-color="{j2}"/></linearGradient>')
def bust(pid, x, y, s, E=None, arm=0.0):
    """Painted bust, head centre at (x,y). Light comes from the window on the left."""
    P = PEOPLE[pid]; E = E or {}; seed(hash(pid) % 1000)
    g = f'<g transform="translate({x:.1f} {y:.1f}) scale({s:.3f})">'
    su = f'url(#su_{pid})'; sk = f'url(#sk_{pid})'
    # torso
    tor = [(-330, 560), (-300, 330), (-150, 245), (150, 245), (300, 330), (330, 560)]
    g += fill(tor, su) + ink(tor, 3.6)
    if P.get('sweater'):
        g += fill([(-150, 245), (0, 400), (150, 245), (120, 560), (-120, 560)], '#f1e3c4') + ink([(-150, 245), (0, 400), (150, 245)], 3)
        g += fill([(-150, 245), (-40, 330), (-60, 560), (-140, 560)], su) + fill([(150, 245), (40, 330), (60, 560), (140, 560)], su)
        g += ''.join(f'<circle cx="{-70 + k * 0}" cy="{380 + k * 50}" r="7" fill="#7a5420"/>' for k in range(3))
    else:
        g += fill([(-70, 245), (0, 380), (70, 245)], '#f4efe6') + ink([(-70, 245), (0, 380), (70, 245)], 2.6)
        if P.get('tie'): g += shape([(-18, 262), (18, 262), (28, 380), (0, 420), (-28, 380)], P['tie'], 2.6)
        g += shape([(-150, 245), (-70, 245), (-20, 420), (-120, 330)], su, 3) + shape([(150, 245), (70, 245), (20, 420), (120, 330)], su, 3)
    # folds + rim light on the lit (left) shoulder
    g += ink([(-230, 420), (-200, 520)], 2.4, col=INK, op=0.5) + ink([(210, 400), (230, 520)], 2.4, op=0.5)
    g += ink([(-310, 520), (-298, 340), (-160, 255)], 6, col='#fff3d6', op=0.55)
    # neck + cast shadow
    g += fill([(-58, 120), (58, 120), (62, 262), (-62, 262)], P['skin'][1]) + fill([(-58, 150), (58, 150), (40, 200), (-40, 190)], '#00000030')
    # ears
    for sx in (-1, 1):
        g += shape(ell(sx * 120, 18, 22, 36, 12), P['skin'][0] if sx < 0 else P['skin'][1], 3)
    # head
    jaw = E.get('jaw', 0)
    hp = [(-118, -60), (-114, 40), (-84, 118 + jaw * 10), (-34, 160 + jaw * 25), (34, 160 + jaw * 25), (84, 118 + jaw * 10), (114, 40), (118, -60), (100, -140), (0, -178), (-100, -140)]
    g += fill(hp, sk, 0.4)
    g += fill([(30, -176), (100, -140), (118, -60), (114, 40), (84, 118 + jaw * 10), (34, 160 + jaw * 25), (8, 150), (40, 60), (20, -20), (44, -110)], P['skin'][1], 0.3, 'opacity="0.55"')
    g += ink(hp, 3.4, True)
    g += f'<ellipse cx="-62" cy="58" rx="30" ry="16" fill="#ff6f6f" opacity="{0.22 + E.get("blush", 0)}"/><ellipse cx="62" cy="58" rx="30" ry="16" fill="#ff6f6f" opacity="{0.18 + E.get("blush", 0)}"/>'
    g += ink([(-100, -70), (-108, 20), (-86, 100)], 7, col='#fff4df', op=0.5)  # rim light
    # eyes
    lx, ly = E.get('look', (0, 0)); shock = E.get('shock', 0); lid = E.get('lid', 0.0)
    for sx in (-1, 1):
        ex, ey = sx * 48, -2
        rx, ry = 30 + shock * 6, 15 + shock * 12
        g += fill(ell(ex, ey, rx, ry, 18), '#fbf7f2', 0.3)
        ir = 14 - shock * 5
        g += f'<circle cx="{ex + lx * 10}" cy="{ey + ly * 6 + 2}" r="{ir}" fill="{P["iris"]}"/><circle cx="{ex + lx * 10}" cy="{ey + ly * 6 + 2}" r="{ir * 0.5}" fill="#120a08"/>'
        g += f'<circle cx="{ex + lx * 10 - 5}" cy="{ey + ly * 6 - 4}" r="4.5" fill="#fff"/>'
        if lid > 0: g += fill([(ex - rx - 4, ey - ry - 6), (ex + rx + 4, ey - ry - 6), (ex + rx + 4, ey - ry + 2 * ry * lid), (ex - rx - 4, ey - ry + 2 * ry * lid)], P['skin'][0], 0.2)
        g += ink([(ex - rx - 2, ey - ry + 2 * ry * lid + 3), (ex - 4, ey - ry + 2 * ry * lid - 3), (ex + rx + 4, ey - ry + 2 * ry * lid + 4)], 5.2)
        g += ink([(ex - rx + 6, ey + ry + 2), (ex + rx - 6, ey + ry + 2)], 1.8, op=0.7)
        if P.get('glasses'): g += ink(ell(ex, ey, 44, 34, 18), 3.2, True, col='#3a2a20')
    if P.get('glasses'): g += ink([(-6, -6), (6, -6)], 3, col='#3a2a20')
    # brows
    b = E.get('brow', 0)
    for sx in (-1, 1):
        g += ink([(sx * 20, -44 - b * 10 + (sx * 0)), (sx * 48, -52 - b * 14), (sx * 76, -44 - b * 6 - (8 if b < 0 else 0) * 0)], 7, col=P['hc'] if P['hair'] != 'bald' else '#8a7a6a')
    # nose
    g += ink([(4, 4), (-6, 58), (10, 64)], 2.8) + fill([(4, 10), (16, 56), (8, 62)], '#00000018', 0.2)
    if P.get('stache'): g += shape([(-40, 82), (0, 74), (40, 82), (30, 94), (0, 88), (-30, 94)], P['hc'], 2)
    # mouth
    m = E.get('mouth', 'closed'); my = 104 + jaw * 14
    if m == 'A':
        mo = ell(0, my + 6, 24, 18 + jaw * 14, 16); g += fill(mo, '#5a1e1a') + fill([(-18, my - 6), (18, my - 6), (14, my + 2), (-14, my + 2)], '#f4efe6', 0.2) + fill(ell(0, my + 16 + jaw * 8, 12, 6, 10), '#d8606e', 0.2) + ink(mo, 3, True)
    elif m == 'shock':
        mo = ell(0, my + 14, 18, 26, 16); g += fill(mo, '#5a1e1a') + ink(mo, 3, True)
    elif m == 'smile':
        g += ink([(-34, my), (0, my + 12), (34, my - 2)], 4) + ink([(28, my - 6), (36, my + 2)], 2.4)
    elif m == 'small':
        g += ink([(-16, my + 6), (-4, my + 2), (8, my + 6), (18, my + 3)], 3.4)
    else:
        g += ink([(-26, my + 4), (0, my + 6), (26, my + 3)], 3.6)
    if E.get('sweat'):
        for sx, sy in ((118, -70), (-126, -20)):
            dp = [(sx, sy), (sx + 10, sy + 26), (sx, sy + 34), (sx - 10, sy + 26)]
            g += fill(dp, '#cfe9f6') + ink(dp, 2, True)
    # hair
    hc = P['hc']; st = P['hair']
    if st == 'messy':
        hp2 = [(-128, -40), (-130, -120), (-90, -186), (-20, -210), (50, -206), (110, -170), (134, -100), (126, -30), (96, -100), (60, -120), (30, -96), (-10, -128), (-50, -96), (-90, -110)]
        g += shape(hp2, hc, 3.4) + ink([(-60, -170), (-20, -130)], 2.4, col='#7a5a40', op=0.8) + ink([(10, -190), (50, -140)], 2.4, col='#7a5a40', op=0.8)
    elif st == 'slick':
        hp2 = [(-124, -40), (-120, -140), (-40, -196), (60, -194), (124, -130), (122, -50), (100, -120), (-40, -140), (-100, -110)]
        g += shape(hp2, hc, 3.4) + ink([(-80, -150), (60, -175)], 3, col='#ffffff', op=0.35)
    elif st == 'crew':
        hp2 = [(-122, -60), (-118, -140), (-40, -188), (50, -188), (120, -140), (122, -60), (100, -130), (0, -150), (-100, -130)]
        g += shape(hp2, hc, 3.2)
    elif st == 'wave':
        hp2 = [(-126, -30), (-132, -130), (-70, -196), (30, -204), (110, -170), (132, -80), (124, -20), (110, -110), (70, -140), (20, -120), (-30, -150), (-90, -120)]
        g += shape(hp2, hc, 3.4) + ink([(-60, -150), (-20, -170), (20, -150)], 2.4, col='#d89a5a', op=0.8)
    else:  # bald with side fringe
        g += shape([(-122, -40), (-124, -90), (-108, -100), (-104, -30)], hc, 2.6) + shape([(122, -40), (124, -90), (108, -100), (104, -30)], hc, 2.6)
        g += f'<ellipse cx="-40" cy="-130" rx="36" ry="14" fill="#fff" opacity=".35"/>'
    if st != 'bald':
        for k in range(4): g += ink([(-90 + k * 40, -170 + abs(k - 1.5) * 8), (-70 + k * 40, -140 + abs(k - 1.5) * 8)], 2.2, col='#ffffff', op=0.28)
    if arm > 0:  # raised hand (shame vote)
        ax, ay = -250, 260 - arm * 380
        g += shape([(-300, 400), (-200, 360), (ax + 40, ay + 40), (ax - 40, ay + 30)], f'url(#su_{pid})', 3.4)
        hand = [(ax - 46, ay + 20), (ax - 50, ay - 60), (ax - 30, ay - 110), (ax - 6, ay - 116), (ax + 16, ay - 108), (ax + 34, ay - 92), (ax + 46, ay - 40), (ax + 44, ay + 24)]
        g += shape(hand, P['skin'][0], 3.2)
        for k in range(3): g += ink([(ax - 26 + k * 22, ay - 100 + k * 6), (ax - 24 + k * 22, ay - 70)], 2, op=0.8)
    return g + '</g>'

# ---------------- sets ----------------
def room(T, crowd=False):
    seed(5); s = ''
    s += '<rect x="-1500" y="-1500" width="5000" height="4500" fill="url(#wall)"/>'
    # window (light source, left)
    s += '<rect x="-430" y="200" width="520" height="900" fill="#fff6dd"/>' + ''.join(f'<rect x="{-430 + k * 173}" y="200" width="12" height="900" fill="#6b4a2a"/>' for k in range(4)) + '<rect x="-430" y="640" width="520" height="12" fill="#6b4a2a"/>'
    s += '<polygon points="90,200 90,1100 1400,1700 1400,700" fill="url(#shaft)"/>'
    # chalkboard
    s += '<rect x="250" y="330" width="980" height="520" rx="10" fill="#2f4a3c"/><rect x="250" y="330" width="980" height="520" rx="10" fill="none" stroke="#6b4a2a" stroke-width="22"/>'
    seed(6)
    for k in range(7):
        x0, y0 = 320 + R.uniform(0, 760), 400 + R.uniform(0, 380); s += ink([(x0, y0), (x0 + R.uniform(60, 200), y0 + R.uniform(-20, 20))], 3, col='#e8efe6', op=0.55)
    s += '<rect x="-1500" y="1050" width="5000" height="260" fill="#7a4e2c"/><rect x="-1500" y="1050" width="5000" height="16" fill="#9a6a3c"/>'
    # dust motes in the shaft
    for k in range(26):
        seed(900 + k); x = 200 + R.uniform(0, 900); y = 400 + R.uniform(0, 900) + math.sin(T * 0.8 + k) * 20
        s += f'<circle cx="{x + T * 8 % 40:.1f}" cy="{y:.1f}" r="{R.uniform(1.5, 3.5):.1f}" fill="#fff8e0" opacity="{R.uniform(.3, .8):.2f}"/>'
    return s
def table(y=1250):
    s = f'<rect x="-1500" y="{y}" width="5000" height="900" fill="url(#wood)"/>' + ink([(-1500, y), (3500, y)], 4)
    seed(8)
    for k in range(18): x = R.uniform(-400, 1500); s += ink([(x, y + 40 + R.uniform(0, 500)), (x + R.uniform(80, 260), y + 50 + R.uniform(0, 500))], 2, col='#3a220f', op=0.4)
    return s
def cards(T, hl=0.0):
    s = ''
    for bx, kind in ((80, 'std'), (560, 'cmp')):
        s += f'<rect x="{bx + 18}" y="{518}" width="440" height="620" fill="#00000033"/>'
        s += f'<rect x="{bx}" y="500" width="440" height="620" fill="url(#paper)"/>' + f'<rect x="{bx}" y="500" width="440" height="620" fill="none" stroke="{INK}" stroke-width="4"/>'
        if kind == 'std':
            s += f'<rect x="{bx + 205}" y="640" width="30" height="330" fill="{INK}"/>'
        else:
            for k, (lbl, h) in enumerate((('A', 230), ('B', 400), ('C', 330))):
                xx = bx + 80 + k * 140
                s += f'<rect x="{xx - 13}" y="{970 - h}" width="26" height="{h}" fill="{INK}"/>'
                s += f'<text x="{xx}" y="1080" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="64" fill="{INK}">{lbl}</text>'
            if hl > 0:
                xx = bx + 360; s += f'<ellipse cx="{xx}" cy="805" rx="{70 * hl}" ry="{300 * hl}" fill="none" stroke="#f2c230" stroke-width="12" opacity="{min(1, hl)}"/>'
    # easel legs
    s += ink([(300, 1120), (240, 1500)], 14, col='#6b4a2a') + ink([(780, 1120), (840, 1500)], 14, col='#6b4a2a')
    return s

DEFS = '<defs>' + ''.join(defs_for(p) for p in PEOPLE) + '''
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8c99a"/><stop offset="1" stop-color="#b8834f"/></linearGradient>
<linearGradient id="shaft" x1="0" y1="0" x2="1" y2="0.4"><stop offset="0" stop-color="#fff2c8" stop-opacity=".55"/><stop offset="1" stop-color="#fff2c8" stop-opacity="0"/></linearGradient>
<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a6436"/><stop offset="1" stop-color="#5e3a1e"/></linearGradient>
<linearGradient id="paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf3e2"/><stop offset="1" stop-color="#e6d6b6"/></linearGradient>
<radialGradient id="bok" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
</defs>'''

# ---------------- shot list ----------------
def ease(u): u = max(0, min(1, u)); return u * u * (3 - 2 * u)
def eo(u): u = max(0, min(1, u)); return 1 - (1 - u) ** 3
A0, A1, A2, A3, A4 = ST
SHOTS = [  # (start, end, name, cam_from(fx,fy,s), cam_to, whip_dir_into_next)
    (0.0, A1, 'eyes', (540, 900, 2.6), (540, 880, 3.1), 1),
    (A1, A1 + 1.25, 'wide', (480, 980, 1.05), (600, 990, 1.12), 0),
    (A1 + 1.25, A2, 'hero_mid', (540, 1000, 1.15), (540, 960, 1.35), 1),
    (A2, A2 + 1.1, 'cards', (540, 830, 1.0), (560, 820, 1.18), 0),
    (A2 + 1.1, A2 + 1.6, 'hero_easy', (540, 920, 1.7), (540, 910, 1.85), 0),
    (A2 + 1.6, A3, 'card_c', (870, 820, 1.55), (880, 810, 2.0), -1),
    (A3, A3 + 0.48, 'c1', (540, 940, 1.5), (540, 930, 1.65), -1),
    (A3 + 0.48, A3 + 0.96, 'c2', (540, 940, 1.5), (540, 930, 1.65), -1),
    (A3 + 0.96, A3 + 1.44, 'c4', (540, 940, 1.5), (540, 930, 1.65), 1),
    (A3 + 1.44, A4, 'hero_shock', (540, 920, 1.6), (540, 900, 2.3), 0),
    (A4, A4 + 1.3, 'focus', (540, 980, 1.0), (540, 960, 1.12), 0),
    (A4 + 1.3, TOTAL, 'shame', (540, 980, 1.5), (540, 1000, 1.15), 0),
]
def shot_at(t):
    for i, s in enumerate(SHOTS):
        if s[0] <= t < s[1] or i == len(SHOTS) - 1: return i, s
def draw(name, t, u):
    """returns (bg_svg, fg_svg, bg_blur, fg_blur) in world space"""
    if name == 'eyes':
        return room(t), bust('hero', 540, 900, 1.0, dict(look=(-0.3, 0), lid=0.15)), 10, 0
    if name == 'wide':
        fg = ''.join(bust(p, 60 + k * 160, 950 + (k % 2) * 8, 0.46, dict(look=((-0.6 if k > 4 else 0.4), 0))) for k, p in enumerate(['c1', 'c2', 'c3', 'c4', 'c5', 'hero', 'c6']))
        return room(t), fg + table(1150), 2, 0
    if name == 'hero_mid':
        return room(t), bust('hero', 540, 860, 0.95, dict(mouth='smile', look=(0.3, 0.1))) + table(1430), 9, 0
    if name == 'cards':
        return room(t), cards(t), 6, 0
    if name == 'hero_easy':
        return room(t), bust('hero', 540, 900, 1.05, dict(mouth='smile', brow=0.3, look=(0.6, -0.1))), 10, 0
    if name == 'card_c':
        return room(t), cards(t, eo(u * 2.2)), 7, 0
    if name in ('c1', 'c2', 'c4'):
        k = eo(u * 3)
        return room(t), bust(name, 540, 920, 1.05, dict(mouth='A' if u > 0.15 else 'closed', jaw=0.5 * k, look=(0.7, 0))), 12, 0
    if name == 'hero_shock':
        return room(t), bust('hero', 540, 900, 1.05, dict(mouth='shock', shock=1, brow=1, sweat=1, jaw=0.4, look=(-0.5 + math.sin(t * 9) * 0.4, 0))), 10, 0
    if name == 'focus':
        # foreground confederates (big, blurred) turn to stare; hero sharp in the back -> then focus pulls to him
        back = room(t) + bust('hero', 540, 900, 0.55, dict(mouth='small', look=(0, 0.4), sweat=1, lid=0.3)) + table(1180)
        front = bust('c3', 90, 1180, 1.25, dict(look=(1, 0))) + bust('c5', 1010, 1220, 1.3, dict(look=(-1, 0)))
        return back, front, 0.5 + 10 * (1 - ease(u * 1.4)), 14 * ease(u * 1.4)
    if name == 'shame':
        return room(t), bust('hero', 540, 860, 0.9, dict(mouth='small', lid=0.45, look=(0, 0.8), blush=0.25), arm=eo((u - 0.1) * 2)) + table(1440), 9, 0
def cam_at(i, t):
    s = SHOTS[i]; u = (t - s[0]) / max(0.01, s[1] - s[0])
    k = ease(u) if s[2] not in ('hero_shock',) else eo(u * 1.6)
    a, b = s[3], s[4]
    return [a[j] + (b[j] - a[j]) * k for j in range(3)], u
def raster(svg):
    p = subprocess.run(['rsvg-convert', '-w', str(W), '-h', str(H)], input=svg.encode(), capture_output=True, check=True).stdout
    from io import BytesIO
    return Image.open(BytesIO(p)).convert('RGBA')
def layer(content, cam):
    fx, fy, sc = cam
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}">{DEFS}<g transform="matrix({sc:.4f} 0 0 {sc:.4f} {540 - fx * sc:.2f} {960 - fy * sc:.2f})">{content}</g></svg>'

rng = np.random.default_rng(3)
yy, xx = np.mgrid[0:H, 0:W]; VIG = (1 - 0.22 * (((xx - W / 2) / (W / 1.25)) ** 2 + ((yy - H / 2) / (H / 1.25)) ** 2))[..., None].astype(np.float32)
def compose(t):
    i, s = shot_at(t); cam, u = cam_at(i, t)
    bg, fg, bb, fb = draw(s[2], t, u)
    B = raster(layer(bg, cam)); F = raster(layer(fg, cam))
    if bb > 0.3: B = B.filter(ImageFilter.GaussianBlur(bb))
    if fb > 0.3: F = F.filter(ImageFilter.GaussianBlur(fb))
    img = Image.alpha_composite(B, F).convert('RGB')
    a = np.array(img, dtype=np.float32)
    # whip pan: last 0.13 s of a shot and first 0.13 s of the next slide + streak
    wp = 0.13
    for j, (s0, s1) in enumerate([(SHOTS[i][0], SHOTS[i][1])]):
        dirn = SHOTS[i][5]; prevdir = SHOTS[i - 1][5] if i > 0 else 0
        k = 0; dx = 0
        if dirn and s1 - t < wp: k = 1 - (s1 - t) / wp; dx = -dirn
        elif prevdir and t - s0 < wp: k = 1 - (t - s0) / wp; dx = prevdir
        if k > 0:
            sh = int(dx * k * 260); a = np.roll(a, sh, axis=1)
            n = int(2 + k * 10); a = sum(np.roll(a, int(dx * m * 9 * k), axis=1) for m in range(n)) / n
    # light finish: bloom, warm, grain, vignette
    bl = np.array(Image.fromarray(a.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(22)), dtype=np.float32)
    a = a + 0.12 * np.maximum(bl - 170, 0)
    a = a * np.array([1.02, 1.0, 0.96], dtype=np.float32) * VIG
    a = a + np.random.default_rng(int(t * 997)).normal(0, 3.5, (H, W, 1)).astype(np.float32)
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))

FONT = ImageFont.truetype(f'{D}/fredoka.ttf', 96)
CAPS = [(0, ['1951.']), (1, ['A student', 'sits down for', 'a simple test.']), (2, ['Which line', 'matches?', 'Easy. C.']),
        (3, ['But one by one,', 'everyone', 'says… A.']), (4, ['And 3 out of 4', 'people…', 'said A too.'])]
chunks = []
for i, cs in CAPS:
    tot = sum(len(c) + 3 for c in cs); tt = ST[i]
    for c in cs: d = dur[i] * (len(c) + 3) / tot; chunks.append((tt, tt + d + (0.08 if c == cs[-1] else 0), c)); tt += d
def caption(img, t):
    cur = [c for c in chunks if c[0] <= t < c[1]]
    if not cur: return img
    s, e, txt = cur[0]; col = (255, 226, 26) if (t - s) >= 3 / FPS else (150, 133, 40)
    d = ImageDraw.Draw(img); bw = d.textlength(txt, font=FONT)
    d.text(((W - bw) / 2, 1585), txt, font=FONT, fill=col, stroke_width=9, stroke_fill=(34, 20, 15))
    return img

if __name__ == '__main__':
    os.makedirs(f'{D}/frames', exist_ok=True)
    if len(sys.argv) > 1 and sys.argv[1] == '--stills':
        ts = [(s[0] + s[1]) / 2 for s in SHOTS]
        ims = [caption(compose(t), t).resize((270, 480)) for t in ts]
        sheet = Image.new('RGB', (270 * 6, 480 * 2))
        for k, im in enumerate(ims): sheet.paste(im, ((k % 6) * 270, (k // 6) * 480))
        sheet.save(f'{D}/stills.jpg', quality=88); print('stills', len(ims), TOTAL)
    else:
        for n in range(NF):
            t = n / FPS; caption(compose(t), t).save(f'{D}/frames/{n:04d}.png')
            if n % 60 == 0: print(n, '/', NF, flush=True)
        print('done', TOTAL, ST)
