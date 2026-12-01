#!/usr/bin/env python3
"""Good Samaritan (Darley & Batson 1973), painted-anime-cel look, fast cinematic edit — all drawn in code.
SVG (gradients for painted light) -> rsvg-convert (bg + fg layers) -> numpy/PIL (depth of field, whip-pan blur,
light film finish) -> yellow captions -> ffmpeg."""
import math, random, subprocess, os, sys
import numpy as np
from PIL import Image, ImageFilter, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
D = os.path.dirname(os.path.abspath(__file__))
INK = '#22140f'
dur = [float(subprocess.check_output(['ffprobe', '-v', '0', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{D}/vo/{i}.wav'])) for i in range(8)]
ST = []; t = 0.2
for d in dur: ST.append(round(t, 3)); t += d + 0.12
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


# ---------------- people (original cast: Princeton seminary, 1970) ----------------
PEOPLE = {
 # hurried student: deep-brown skin, afro, round glasses, navy blazer + maroon tie
 'hero': dict(skin=('#9a6440', '#6e4228'), hair='afro', hc='#16100d', suit=('#2e3d63', '#1d2845'), tie='#8a2a30', iris='#2a170c', glasses=True),
 # unhurried student: pale, ginger shaggy hair, green sweater over cream shirt
 'calm': dict(skin=('#f7d2b6', '#dca184'), hair='shaggy', hc='#b8602a', suit=('#4f7a4a', '#335433'), tie=None, iris='#3d6a5a', glasses=False, sweater=True, shirt='#efe3c8'),
 # experimenter: tan skin, bald with fringe, moustache, tweed jacket, glasses
 'prof': dict(skin=('#dba57d', '#b0764f'), hair='bald', hc='#6a5a4a', suit=('#8a6a44', '#5e4628'), tie='#2d4a3a', iris='#3a2a1a', glasses=True, stache=True),
 # the stranger (actor): weathered, grey shaggy hair, stubble, worn brown coat
 'man': dict(skin=('#e2b08e', '#b17a58'), hair='shaggy', hc='#8d8780', suit=('#6a4a30', '#46301e'), tie=None, iris='#4a4030', glasses=False, stubble=True, sweater=True, shirt='#9a9284'),
 # two more seminary students
 'st2': dict(skin=('#f0c49e', '#c88d68'), hair='bob', hc='#2a1a12', suit=('#6b4a6a', '#4a2f4a'), tie='#d8b04a', iris='#3a2a20', glasses=False),
 'st3': dict(skin=('#c4875e', '#94593a'), hair='crew', hc='#1d1512', suit=('#5a6a5a', '#3c4a3c'), tie='#a8452e', iris='#2a1a10', glasses=True),
}
def defs_for(pid):
    P = PEOPLE[pid]; s1, s2 = P['skin']; j1, j2 = P['suit']
    return (f'<linearGradient id="sk_{pid}" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stop-color="{s1}"/><stop offset="0.55" stop-color="{s1}"/><stop offset="1" stop-color="{s2}"/></linearGradient>'
            f'<linearGradient id="su_{pid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{j1}"/><stop offset="1" stop-color="{j2}"/></linearGradient>')
def bust(pid, x, y, s, E=None, arm=0.0, rot=0):
    """Painted bust, head centre at (x,y). Light comes from the window on the left."""
    P = PEOPLE[pid]; E = E or {}; seed(hash(pid) % 1000)
    g = f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot}) scale({s:.3f})">'
    su = f'url(#su_{pid})'; sk = f'url(#sk_{pid})'
    # torso
    tor = [(-330, 560), (-300, 330), (-150, 245), (150, 245), (300, 330), (330, 560)]
    g += fill(tor, su) + ink(tor, 3.6)
    if P.get('sweater'):
        g += fill([(-150, 245), (0, 400), (150, 245), (120, 560), (-120, 560)], P.get('shirt', '#f1e3c4')) + ink([(-150, 245), (0, 400), (150, 245)], 3)
        g += fill([(-150, 245), (-40, 330), (-60, 560), (-140, 560)], su) + fill([(150, 245), (40, 330), (60, 560), (140, 560)], su)
        g += ''.join(f'<circle cx="{-70 + k * 0}" cy="{380 + k * 50}" r="7" fill="#7a5420"/>' for k in range(3))
    else:
        g += fill([(-70, 245), (0, 380), (70, 245)], '#f4efe6') + ink([(-70, 245), (0, 380), (70, 245)], 2.6)
        if P.get('tie'): g += shape([(-18, 262), (18, 262), (28, 380), (0, 420), (-28, 380)], P['tie'], 2.6)
        g += shape([(-150, 245), (-70, 245), (-20, 420), (-120, 330)], su, 3) + shape([(150, 245), (70, 245), (20, 420), (120, 330)], su, 3)
    # folds + rim light on the lit (left) shoulder
    g += ink([(-230, 420), (-200, 520)], 2.4, col=INK, op=0.5) + ink([(210, 400), (230, 520)], 2.4, op=0.5)
    g += ink([(-310, 520), (-298, 340), (-160, 255)], 6, col='#fff3d6', op=0.55)
    tilt = E.get('tilt', 0); g += f'<g transform="rotate({tilt} 0 230)">'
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
    if P.get('stubble'):
        seed(77)
        for k in range(46): sx_, sy_ = R.uniform(-80, 80), R.uniform(70, 150); g += f'<circle cx="{sx_:.0f}" cy="{sy_ + abs(sx_) * -0.25:.0f}" r="2.2" fill="{P["hc"]}" opacity=".5"/>'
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
    elif st == 'afro':
        hp2 = [(-150, -10), (-176, -100), (-150, -200), (-70, -250), (30, -256), (120, -220), (172, -130), (160, -20), (124, -70), (96, -120), (0, -136), (-96, -120), (-126, -70)]
        g += shape(hp2, hc, 3.4)
        seed(31)
        for k in range(30): ax_, ay_ = R.uniform(-140, 140), R.uniform(-230, -120); g += f'<circle cx="{ax_:.0f}" cy="{ay_:.0f}" r="{R.uniform(6, 12):.0f}" fill="#ffffff" opacity=".07"/>'
    elif st == 'shaggy':
        hp2 = [(-132, 60), (-140, -80), (-110, -170), (-30, -206), (60, -200), (130, -150), (144, -40), (136, 70), (112, -40), (90, -110), (40, -96), (0, -130), (-40, -100), (-96, -120), (-112, -20)]
        g += shape(hp2, hc, 3.4) + ink([(-110, -120), (-124, 20)], 2.4, col='#ffffff', op=0.3) + ink([(110, -110), (124, 30)], 2.4, col='#ffffff', op=0.3)
    elif st == 'bob':
        hp2 = [(-140, 120), (-146, -60), (-110, -170), (-20, -206), (80, -196), (138, -130), (146, 10), (140, 120), (110, 120), (116, -60), (60, -130), (-40, -110), (-110, -70), (-110, 120)]
        g += shape(hp2, hc, 3.4)
    else:  # bald with side fringe
        g += shape([(-122, -40), (-124, -90), (-108, -100), (-104, -30)], hc, 2.6) + shape([(122, -40), (124, -90), (108, -100), (104, -30)], hc, 2.6)
        g += f'<ellipse cx="-40" cy="-130" rx="36" ry="14" fill="#fff" opacity=".35"/>'
    if st != 'bald':
        for k in range(4): g += ink([(-90 + k * 40, -170 + abs(k - 1.5) * 8), (-70 + k * 40, -140 + abs(k - 1.5) * 8)], 2.2, col='#ffffff', op=0.28)
    g += '</g>'
    if arm > 0:  # raised hand (shame vote)
        ax, ay = -250, 260 - arm * 380
        g += shape([(-300, 400), (-200, 360), (ax + 40, ay + 40), (ax - 40, ay + 30)], f'url(#su_{pid})', 3.4)
        hand = [(ax - 46, ay + 20), (ax - 50, ay - 60), (ax - 30, ay - 110), (ax - 6, ay - 116), (ax + 16, ay - 108), (ax + 34, ay - 92), (ax + 46, ay - 40), (ax + 44, ay + 24)]
        g += shape(hand, P['skin'][0], 3.2)
        for k in range(3): g += ink([(ax - 26 + k * 22, ay - 100 + k * 6), (ax - 24 + k * 22, ay - 70)], 2, op=0.8)
    return g + '</g>'

# ---------------- sets ----------------
def study(T, board=False):
    seed(5); s = '<rect x="-1500" y="-1500" width="5000" height="4500" fill="url(#wall)"/>'
    # tall gothic window, light from the left
    s += '<path d="M-420,1100 L-420,420 Q-170,120 80,420 L80,1100 Z" fill="#ffe7b8"/>'
    s += ''.join(f'<rect x="{-420 + k * 125}" y="300" width="12" height="800" fill="#4a3a30"/>' for k in range(1, 4)) + '<rect x="-420" y="700" width="500" height="12" fill="#4a3a30"/>'
    s += ink([(-420, 1100), (-420, 420), (-170, 160), (80, 420), (80, 1100)], 10, col='#4a3a30')
    s += '<polygon points="80,300 80,1100 1500,1800 1500,600" fill="url(#shaft)"/>'
    if not board:  # bookshelf
        s += '<rect x="300" y="250" width="900" height="830" fill="#5a3a22"/>'
        seed(12)
        for row in range(3):
            y0 = 280 + row * 270; x = 320
            while x < 1180:
                w = R.uniform(28, 60); h = R.uniform(170, 235); c = R.choice(['#8a2a30', '#2e4a63', '#c09a4a', '#3d5a3d', '#6b4a6a', '#a8603a', '#e0d2b0'])
                s += f'<rect x="{x:.0f}" y="{y0 + 240 - h:.0f}" width="{w:.0f}" height="{h:.0f}" fill="{c}"/>' + f'<rect x="{x + 6:.0f}" y="{y0 + 270 - h:.0f}" width="{w * .5:.0f}" height="8" fill="#f0e0b0" opacity=".6"/>'
                x += w + 4
            s += f'<rect x="300" y="{y0 + 240}" width="900" height="22" fill="#3a2414"/>'
    for k in range(22):
        seed(900 + k); x = 150 + R.uniform(0, 900); y = 400 + R.uniform(0, 900) + math.sin(T * 0.8 + k) * 20
        s += f'<circle cx="{x + T * 8 % 40:.1f}" cy="{y:.1f}" r="{R.uniform(1.5, 3.5):.1f}" fill="#fff8e0" opacity="{R.uniform(.3, .8):.2f}"/>'
    return s
def desk(y=1250):
    s = f'<rect x="-1500" y="{y}" width="5000" height="900" fill="url(#wood)"/>' + ink([(-1500, y), (3500, y)], 4)
    seed(8)
    for k in range(18): x = R.uniform(-400, 1500); s += ink([(x, y + 40 + R.uniform(0, 500)), (x + R.uniform(80, 260), y + 50 + R.uniform(0, 500))], 2, col='#3a220f', op=0.4)
    return s
def campus(T):
    s = '<rect x="-1500" y="-1500" width="5000" height="4500" fill="url(#sky)"/>'
    s += '<circle cx="880" cy="560" r="120" fill="#fff1c0" opacity=".9"/><circle cx="880" cy="560" r="260" fill="url(#bok)" opacity=".7"/>'
    seed(3)
    for k in range(4):  # painted clouds
        cx, cy = R.uniform(-200, 1200), R.uniform(150, 420)
        s += fill(ell(cx + T * 6, cy, R.uniform(160, 260), 36, 14), '#ffd2a8', 3, 'opacity=".75"')
    # gothic seminary hall
    s += fill([(-300, 1150), (-300, 620), (40, 620), (40, 470), (90, 380), (140, 470), (140, 620), (700, 620), (700, 1150)], '#8a7a74', 1) + ink([(-300, 620), (40, 620), (40, 470), (90, 380), (140, 470), (140, 620), (700, 620)], 4)
    s += fill([(700, 1150), (700, 640), (1300, 700), (1300, 1150)], '#6a5a58', 1)
    for k in range(6):
        x = -240 + k * 150
        s += f'<path d="M{x},{960} L{x},{760} Q{x + 40},{700} {x + 80},{760} L{x + 80},{960} Z" fill="#ffcf7a"/>' + ink([(x, 960), (x, 760), (x + 40, 704), (x + 80, 760), (x + 80, 960)], 3)
    s += '<path d="M60,600 L60,520 Q90,480 120,520 L120,600 Z" fill="#ffcf7a"/>'
    # trees
    for tx, ty, r in ((-380, 900, 240), (1180, 880, 260), (1360, 960, 200)):
        s += f'<rect x="{tx - 16}" y="{ty}" width="32" height="260" fill="#3a2a1a"/>' + shape(ell(tx, ty - 40, r, r * 0.85, 14), '#3e5a2e', 3.4, 4)
        s += fill(ell(tx - r * .3, ty - r * .5, r * .5, r * .35, 12), '#6a8a3a', 3, 'opacity=".6"')
    # lawn + path
    s += '<rect x="-1500" y="1150" width="5000" height="1500" fill="url(#lawn)"/>' + ink([(-1500, 1150), (3500, 1150)], 3)
    s += '<polygon points="-1500,1290 2500,1260 2500,1420 -1500,1460" fill="#d8bf94"/>' + ink([(-1500, 1290), (2500, 1260)], 3, op=.6) + ink([(-1500, 1460), (2500, 1420)], 3, op=.6)
    for k in range(18):  # falling leaves
        seed(400 + k); x = R.uniform(-300, 1400) + T * 40 * R.uniform(.5, 1); y = (R.uniform(0, 1400) + T * 90) % 1500 + 200
        s += fill(ell(x % 1700 - 300, y, 9, 5, 8), R.choice(['#c8642a', '#e0a040', '#9a3a20']))
    return s
def doorway(T):
    s = '<rect x="-1500" y="-1500" width="5000" height="4500" fill="url(#brick)"/>'
    seed(21)
    for row in range(-10, 30):
        y = row * 56; off = 60 if row % 2 else 0
        s += f'<rect x="-1500" y="{y}" width="5000" height="5" fill="#5e2a1c" opacity=".55"/>'
        for k in range(-12, 26): s += f'<rect x="{k * 120 + off}" y="{y}" width="5" height="56" fill="#5e2a1c" opacity=".45"/>'
    # stone arch + recessed door
    s += '<path d="M330,1200 L330,560 Q640,240 950,560 L950,1200 Z" fill="#b8ab98"/>' + ink([(330, 1200)] + [((1-v)**2*330 + 2*v*(1-v)*640 + v*v*950, (1-v)**2*560 + 2*v*(1-v)*240 + v*v*560) for v in [k / 8 for k in range(9)]] + [(950, 1200)], 5)
    s += '<path d="M390,1200 L390,590 Q640,330 890,590 L890,1200 Z" fill="#3a2214"/>'
    for k in range(5): s += f'<rect x="{410 + k * 96}" y="560" width="8" height="640" fill="#24140a"/>'
    s += '<circle cx="840" cy="900" r="12" fill="#c8a040"/>'
    s += '<rect x="250" y="1190" width="780" height="40" fill="#9a8e80"/><rect x="200" y="1225" width="880" height="45" fill="#8a7e70"/>' + ink([(250, 1190), (1030, 1190)], 3) + ink([(200, 1225), (1080, 1225)], 3)
    s += '<rect x="-1500" y="1270" width="5000" height="1500" fill="url(#pave)"/>' + ink([(-1500, 1270), (3500, 1270)], 3)
    # warm late light from the left, long shadow
    s += '<polygon points="-1500,-200 300,-200 1400,2400 -1500,2400" fill="#ffc870" opacity=".16"/>'
    s += '<polygon points="950,600 1400,700 1400,1270 950,1270" fill="#000" opacity=".18"/>'
    for k in range(10):
        seed(600 + k); x = R.uniform(-200, 1300) + T * 70 * R.uniform(.6, 1.2); y = 1300 + R.uniform(0, 400)
        s += fill(ell(x % 1600 - 260, y, 10, 5, 8), R.choice(['#c8642a', '#e0a040', '#9a3a20']))
    return s
def slumped(x, y, s, E=None):
    E = dict(dict(lid=1.0, look=(0.3, 0.8), tilt=16, brow=-0.4, mouth='small'), **(E or {}))
    g = bust('man', x, y, s, E, rot=-5)
    k = f'<g transform="translate({x:.1f} {y:.1f}) rotate(-5) scale({s:.3f})">'
    tr = '#4a4038'
    for sx in (-1, 1):  # knees up, boots on the step
        k += shape([(sx * 40, 640), (sx * 120, 380), (sx * 250, 370), (sx * 300, 460), (sx * 240, 820), (sx * 120, 830)], tr, 3.4)
        k += shape([(sx * 110, 820), (sx * 250, 810), (sx * 290, 880), (sx * 90, 890)], '#2a1a12', 3)
    k += ink([(-180, 420), (-200, 600)], 2.4, op=.5) + ink([(180, 420), (200, 600)], 2.4, op=.5)
    # limp hand between the knees
    k += shape([(-50, 600), (40, 590), (60, 680), (-10, 720), (-60, 680)], PEOPLE['man']['skin'][1], 3)
    return g + k + '</g>'
def walker(pid, x, y, s, ph, E=None, run=0.0):
    P = PEOPLE[pid]; a = math.sin(ph) * (0.42 + 0.3 * run); g = f'<g transform="translate({x:.1f} {y:.1f}) scale({s:.3f})">'
    tr = P['suit'][1] if pid != 'calm' else '#5a4a3a'
    for sx, aa in ((-1, a), (1, -a)):
        hx, hy = sx * 110, 540; L = 640
        fx, fy = hx + math.sin(aa) * L, hy + math.cos(aa) * L
        g += shape([(hx - 70, hy), (hx + 70, hy), (fx + 50, fy), (fx - 50, fy)], tr, 3.4)
        g += shape([(fx - 60, fy - 10), (fx + 90, fy - 10), (fx + 110, fy + 50), (fx - 60, fy + 50)], '#1d120c', 3)
    for sx, aa in ((-1, -a), (1, a)):  # arms swing opposite
        hx, hy = sx * 270, 340; L = 360
        fx, fy = hx + math.sin(aa) * L * 1.1, hy + math.cos(aa) * L
        g += shape([(hx - 45, hy), (hx + 45, hy), (fx + 35, fy), (fx - 35, fy)], f'url(#su_{pid})', 3.2)
        g += shape(ell(fx, fy + 26, 36, 42, 10), P['skin'][0], 3)
    g += '</g>'
    return g + bust(pid, x, y + abs(math.sin(ph)) * -18 * s, s, E)
def clock(T, rate=1.0, cx=540, cy=860, r=300):
    s = '<rect x="-1500" y="-1500" width="5000" height="4500" fill="url(#wall)"/>'
    s += f'<circle cx="{cx + 20}" cy="{cy + 26}" r="{r + 30}" fill="#00000030"/>'
    s += shape(ell(cx, cy, r + 30, r + 30, 28), '#5a3a22', 4) + shape(ell(cx, cy, r, r, 28), '#fbf3e2', 3)
    for k in range(60):
        an = k * math.pi / 30; l = 46 if k % 5 == 0 else 18; w = 9 if k % 5 == 0 else 3
        s += f'<line x1="{cx + math.sin(an) * (r - 20):.1f}" y1="{cy - math.cos(an) * (r - 20):.1f}" x2="{cx + math.sin(an) * (r - 20 - l):.1f}" y2="{cy - math.cos(an) * (r - 20 - l):.1f}" stroke="{INK}" stroke-width="{w}"/>'
    mn = 2 * math.pi * (55 + T * rate * 0.5) / 60; hr = 2 * math.pi * (2 + (55 + T * rate * 0.5) / 60) / 12; sc = 2 * math.pi * math.floor(T * 4) / 60 * rate
    for an, L, w, c in ((hr, r * .5, 22, INK), (mn, r * .78, 14, INK), (sc, r * .86, 5, '#c0302a')):
        s += f'<line x1="{cx}" y1="{cy}" x2="{cx + math.sin(an) * L:.1f}" y2="{cy - math.cos(an) * L:.1f}" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>'
    s += f'<circle cx="{cx}" cy="{cy}" r="16" fill="{INK}"/><ellipse cx="{cx - r * .35}" cy="{cy - r * .45}" rx="{r * .4}" ry="{r * .14}" fill="#fff" opacity=".35" transform="rotate(-30 {cx - r * .35} {cy - r * .45})"/>'
    return s
def paper(T, title, sub, crumple=0.0, rot=-4):
    s = '<rect x="-1500" y="-1500" width="5000" height="4500" fill="url(#wood)"/>'
    seed(8)
    for k in range(30): x = R.uniform(-400, 1500); y0 = R.uniform(-200, 2000); s += ink([(x, y0), (x + R.uniform(80, 260), y0 + 10)], 2, col='#3a220f', op=0.4)
    c = crumple
    s += f'<g transform="translate(540 880) rotate({rot + c * 14}) scale({1 - .35 * c} {1 - .2 * c}) translate(-540 -880)">'
    s += '<rect x="168" y="358" width="760" height="1000" fill="#00000040"/>'
    s += '<rect x="150" y="340" width="760" height="1000" fill="url(#paper)"/>' + ink([(150, 340), (910, 340), (910, 1340), (150, 1340)], 4, True)
    s += f'<text x="530" y="520" text-anchor="middle" font-family="DejaVu Serif" font-style="italic" font-weight="bold" font-size="62" fill="{INK}">{title}</text>'
    s += f'<text x="530" y="600" text-anchor="middle" font-family="DejaVu Serif" font-style="italic" font-size="40" fill="#5a3a2a">{sub}</text>'
    s += ink([(220, 640), (840, 636)], 3, op=.8)
    seed(44)
    for k in range(9):
        y = 710 + k * 66; x0 = 220
        while x0 < 820:
            w = R.uniform(40, 130); s += ink([(x0, y + R.uniform(-3, 3)), (x0 + w * .5, y - 6), (x0 + w, y + R.uniform(-3, 3))], 3, col='#3a2a5a', op=.65); x0 += w + 22
    if c > 0:
        for k in range(9):
            seed(70 + k); x, y = R.uniform(170, 890), R.uniform(360, 1320)
            s += ink([(x, y), (x + R.uniform(-160, 160), y + R.uniform(-160, 160))], 3, col='#8a7050', op=min(1, c * 1.5))
    s += '</g>'
    sk = PEOPLE['hero']['skin']
    for hx, sx in ((160, -1), (900, 1)):  # thumbs holding the page
        s += shape([(hx - 70 * sx, 1500), (hx - 60 * sx, 1150), (hx + 30 * sx, 1120), (hx + 60 * sx, 1180), (hx + 40 * sx, 1500)], f'url(#su_hero)', 3.4)
        s += shape(ell(hx + 10 * sx, 1120, 48, 66, 12), sk[0], 3)
    return s
def statboard(T, pct, lit, label, accent):
    s = '<rect x="-1500" y="-1500" width="5000" height="4500" fill="url(#wall)"/>'
    s += '<rect x="40" y="300" width="1000" height="1180" rx="10" fill="#2f4a3c"/>' + '<rect x="40" y="300" width="1000" height="1180" rx="10" fill="none" stroke="#6b4a2a" stroke-width="26"/>'
    s += f'<text x="540" y="740" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="300" fill="{accent}" opacity=".95">{pct}%</text>'
    s += f'<text x="540" y="860" text-anchor="middle" font-family="DejaVu Sans" font-size="56" fill="#e8efe6" opacity=".85">{label}</text>'
    for k in range(10):
        x = 160 + (k % 5) * 190; y = 1010 + (k // 5) * 220
        f = max(0, min(1, lit - k))
        body = [(x - 60, y + 150), (x - 50, y + 80), (x, y + 60), (x + 50, y + 80), (x + 60, y + 150)]
        if f > 0:
            s += fill(ell(x, y, 40, 40, 12), accent, 1, f'opacity="{f:.2f}"') + fill(body, accent, 1, f'opacity="{f:.2f}"')
        s += ink(ell(x, y, 40, 40, 12), 4, True, col='#e8efe6', op=.8) + ink(body, 4, False, col='#e8efe6', op=.8)
    return s
def legs_ins(T, p):
    s = '<rect x="-1500" y="-1500" width="5000" height="4500" fill="url(#pave)"/>'
    seed(9)
    for k in range(40): x, y = R.uniform(-300, 1400), R.uniform(300, 1700); s += ink(ell(x, y, R.uniform(30, 70), R.uniform(14, 26), 8), 2, True, col='#5a4a3a', op=.35)
    s += '<rect x="-1500" y="-1500" width="5000" height="1700" fill="url(#brick)"/>' + '<rect x="-1500" y="140" width="5000" height="60" fill="#8a7e70"/>' + ink([(-1500, 200), (3500, 200)], 3)
    # the stranger's legs, lying across the path
    for dy in (0, 150):
        s += shape([(-400, 940 + dy), (700, 960 + dy), (720, 1080 + dy), (-400, 1080 + dy)], '#4a4038', 3.6)
        s += shape([(700, 930 + dy), (860, 940 + dy), (900, 1060 + dy), (760, 1100 + dy), (700, 1090 + dy)], '#2a1a12', 3.2)
        s += ink([(100, 980 + dy), (300, 990 + dy)], 2.4, op=.5)
    # the hurrying student's leg + loafer stepping over
    x = -300 + p * 1500; y = 1230 - math.sin(math.pi * min(1, p)) * 560
    s += f'<ellipse cx="{x}" cy="{1260}" rx="{150 - math.sin(math.pi * min(1, p)) * 60}" ry="30" fill="#000" opacity=".25"/>'
    s += shape([(x - 90, -400), (x + 80, -400), (x + 70, y - 60), (x - 70, y - 60)], 'url(#su_hero)', 3.6)
    s += shape([(x - 80, y - 70), (x + 160, y - 50), (x + 190, y + 20), (x - 80, y + 30)], '#120a06', 3.2) + ink([(x - 40, y - 50), (x + 120, y - 34)], 3, col='#ffffff', op=.3)
    return s

DEFS = '<defs>' + ''.join(defs_for(p) for p in PEOPLE) + '''
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9cfb0"/><stop offset="1" stop-color="#8a9474"/></linearGradient>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a8ac0"/><stop offset=".55" stop-color="#f0a878"/><stop offset="1" stop-color="#ffd59a"/></linearGradient>
<linearGradient id="lawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a9a4a"/><stop offset="1" stop-color="#3e5a2a"/></linearGradient>
<linearGradient id="brick" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c0694a"/><stop offset="1" stop-color="#7a3a26"/></linearGradient>
<linearGradient id="pave" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b0a290"/><stop offset="1" stop-color="#7a6c5a"/></linearGradient>
<linearGradient id="shaft" x1="0" y1="0" x2="1" y2="0.4"><stop offset="0" stop-color="#fff2c8" stop-opacity=".5"/><stop offset="1" stop-color="#fff2c8" stop-opacity="0"/></linearGradient>
<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a6436"/><stop offset="1" stop-color="#5e3a1e"/></linearGradient>
<linearGradient id="paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf3e2"/><stop offset="1" stop-color="#e6d6b6"/></linearGradient>
<radialGradient id="bok" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
</defs>'''

# ---------------- captions -> shots ----------------
def ease(u): u = max(0, min(1, u)); return u * u * (3 - 2 * u)
def eo(u): u = max(0, min(1, u)); return 1 - (1 - u) ** 3
CAPS = [
 (0, ["You're late,", 'and a stranger', 'is slumped', 'in a doorway,', 'groaning.']),
 (1, ['Princeton, 1970.', 'Seminary students', 'walk across campus', 'to give', 'a talk.']),
 (2, ['Half of them', 'will preach on', 'the Good', 'Samaritan.']),
 (3, ['Some are told:', '"You\'re late.', 'Hurry."']),
 (4, ['With time', 'to spare…', '63%', 'stopped to help.']),
 (5, ['In a hurry?', 'Just 10%.']),
 (6, ['Some literally', 'stepped over him', 'on their way', 'to talk about', 'helping strangers.']),
 (7, ['Would you', 'have stopped?', 'Comment below.'])]
chunks = []
for i, cs in CAPS:
    tot = sum(len(c) + 3 for c in cs); tt = ST[i]
    for c in cs: d = dur[i] * (len(c) + 3) / tot; chunks.append((tt, tt + d + (0.08 if c == cs[-1] else 0), c)); tt += d
SPEC = [  # one shot per caption chunk: (name, cam_from, cam_to, whip_dir_out)
 ('clock', (540, 860, 1.35), (540, 860, 1.7), 1), ('door_wide', (560, 960, 1.0), (600, 960, 1.1), 0), ('slump_close', (640, 980, 1.55), (640, 960, 1.8), 0),
 ('pov', (540, 920, 1.1), (540, 900, 1.3), 0), ('slump_cough', (640, 960, 1.7), (650, 940, 2.0), 0),
 ('campus', (500, 900, 1.0), (520, 860, 1.15), 0), ('students', (540, 980, 1.0), (540, 960, 1.12), 0), ('walk', (380, 1030, 1.2), (720, 1030, 1.25), 1),
 ('notes', (530, 820, 1.05), (530, 780, 1.2), 0), ('hero_talk', (540, 960, 1.1), (540, 930, 1.3), 0),
 ('split', (540, 980, 1.0), (520, 960, 1.1), 0), ('hero_close', (540, 920, 1.4), (540, 900, 1.6), 0), ('gs_paper', (530, 800, 1.0), (530, 760, 1.1), 0), ('gs_snap', (530, 560, 1.15), (530, 540, 2.1), 0),
 ('prof', (540, 960, 1.1), (540, 930, 1.3), 0), ('clock_snap', (540, 860, 1.1), (540, 800, 2.2), 0), ('hero_panic', (540, 920, 1.3), (540, 900, 1.7), 1),
 ('calm_walk', (520, 1000, 1.05), (560, 980, 1.18), 0), ('kneel', (600, 980, 1.05), (620, 960, 1.2), 0), ('stat63', (540, 900, 1.0), (540, 880, 1.1), 0), ('help', (600, 900, 1.35), (600, 880, 1.6), 0),
 ('rush', (400, 1030, 1.2), (800, 1030, 1.3), -1), ('stat10', (540, 900, 1.0), (540, 600, 1.4), 0),
 ('legs', (440, 1000, 1.0), (460, 990, 1.1), 0), ('stepover', (520, 1000, 1.0), (500, 980, 1.3), 0), ('focus', (540, 980, 1.0), (540, 960, 1.1), 0),
 ('crumple', (530, 840, 1.1), (530, 840, 1.35), 1), ('slump_alone', (640, 960, 1.0), (640, 940, 1.15), 0),
 ('hero_close2', (540, 920, 1.3), (540, 900, 1.5), 0), ('eyes', (540, 900, 2.5), (540, 890, 2.9), 0), ('door_end', (580, 960, 1.15), (590, 980, 1.0), 0)]
assert len(SPEC) == len(chunks), (len(SPEC), len(chunks))
SNAP = {'gs_snap', 'clock_snap', 'stat10', 'stepover'}
SHOTS = []
for k, (sp, ch) in enumerate(zip(SPEC, chunks)):
    s0 = 0.0 if k == 0 else ch[0]; s1 = chunks[k + 1][0] if k + 1 < len(chunks) else TOTAL
    SHOTS.append((s0, s1) + sp)
def shot_at(t):
    for i, s in enumerate(SHOTS):
        if s[0] <= t < s[1] or i == len(SHOTS) - 1: return i, s
def draw(name, t, u):
    """returns (bg_svg, fg_svg, bg_blur, fg_blur) in world space"""
    if name in ('clock', 'clock_snap'): return clock(t, 3 if name == 'clock' else 8), '', 0, 0
    if name == 'door_wide':
        return doorway(t), walker('hero', 140 + u * 120, 860, 0.3, t * 9) + slumped(640, 930, 0.5), 0, 0
    if name in ('slump_close', 'slump_cough'):
        E = dict(mouth='A', jaw=0.3 + 0.2 * math.sin(t * 14), lid=1.0, brow=0.6) if name == 'slump_cough' else {}
        fg = slumped(640, 930, 0.5, E)
        if name == 'slump_cough':
            for k in range(3):
                a = (u * 2 + k / 3) % 1; fg += ink([(700 + a * 90, 990 + k * 18 - a * 40), (760 + a * 120, 980 + k * 18 - a * 50)], 4, col='#fff8e0', op=1 - a)
        return doorway(t), fg, 2, 0
    if name == 'pov':
        return campus(t), bust('hero', 540, 880, 1.0, dict(look=(0.8, 0.6), brow=0.3, mouth='small')), 10, 0
    if name == 'campus':
        return campus(t), walker('st2', 160 + u * 60, 1080, 0.17, t * 8) + walker('st3', 900 - u * 60, 1110, 0.18, t * 8 + 1), 0, 0
    if name == 'students':
        fg = ''.join(bust(p, 230 + k * 310, 930 + (k % 2) * 10, 0.56, dict(look=(0, 0.6), lid=0.3)) for k, p in enumerate(['st2', 'hero', 'st3']))
        return study(t), fg + desk(1220) + '<rect x="380" y="1260" width="300" height="200" fill="url(#paper)" transform="rotate(-6 530 1360)"/>', 4, 0
    if name in ('walk', 'rush'):
        run = 1.0 if name == 'rush' else 0.0; x = 260 + ease(u) * 560
        E = dict(mouth='small', brow=0.5, sweat=1, look=(1, 0)) if run else dict(look=(1, 0))
        return campus(t), walker('hero', x, 1000 - run * 10, 0.3, t * (9 + 9 * run), E, run), 7 if run else 2, 0
    if name == 'notes': return paper(t, 'My talk', 'three minutes, Room 11'), '', 0, 0
    if name == 'hero_talk':
        return study(t), bust('hero', 540, 880, 0.95, dict(mouth='A' if (t * 5) % 1 < .6 else 'small', jaw=0.3, look=(-0.3, -0.2), brow=0.3)) + desk(1430), 9, 0
    if name == 'split':
        fg = f'<circle cx="300" cy="900" r="360" fill="url(#bok)"/>' + bust('calm', 300, 900, 0.62, dict(mouth='smile', look=(0.4, 0))) + bust('st2', 800, 920, 0.62, dict(look=(-0.4, 0.2)))
        return study(t), fg + desk(1300), 8, 0
    if name == 'hero_close':
        return study(t), bust('hero', 540, 900, 1.05, dict(mouth='A', jaw=0.25, brow=0.4, look=(0.2, -0.3))), 11, 0
    if name in ('gs_paper', 'gs_snap'): return paper(t, 'The Good Samaritan', 'Luke 10 : 30–37'), '', 0, 0
    if name == 'prof':
        return study(t), bust('prof', 540, 860, 0.95, dict(mouth='A', jaw=0.4, brow=-0.6, look=(0, 0)), arm=eo(u * 2.5) * 0.9) + desk(1430), 9, 0
    if name == 'hero_panic':
        return study(t), bust('hero', 540, 900, 1.05, dict(mouth='shock', shock=1, brow=1, sweat=1, jaw=0.4, look=(-0.5 + math.sin(t * 9) * 0.4, 0))), 11, 0
    if name == 'calm_walk':
        return campus(t), walker('calm', 340 + u * 160, 990, 0.32, t * 5, dict(mouth='smile', look=(1, 0))), 2, 0
    if name == 'kneel':
        return doorway(t), slumped(500, 930, 0.5) + bust('calm', 900, 1000, 0.55, dict(look=(-1, 0.6), brow=0.7, mouth='small'), rot=-8), 3, 0
    if name == 'stat63': c = ease(u * 1.8); return statboard(t, int(round(63 * c)), 6.3 * c, 'stopped to help', '#f2c230'), '', 0, 0
    if name == 'stat10': c = ease(u * 2); return statboard(t, int(round(10 * c)), 1.0 * c, 'in a hurry', '#ff7a5a'), '', 0, 0
    if name == 'help':
        E = dict(lid=0.45, look=(1, 0.2), tilt=8, brow=0.6)
        hand = '<g>' + shape([(1300, 1000), (1000, 990), (800, 1030), (820, 1130), (1300, 1150)], 'url(#su_calm)', 3.4) + shape(ell(760, 1065, 70, 52, 12), PEOPLE['calm']['skin'][0], 3) + '</g>'
        dx = (1 - eo(u * 2)) * 260
        return doorway(t), slumped(600, 930, 0.5, E) + f'<g transform="translate({dx:.0f} 0)">{hand}</g>', 3, 0
    if name == 'legs': return legs_ins(t, 0.05 + u * 0.22), '', 0, 0
    if name == 'stepover': return legs_ins(t, 0.27 + eo(u * 1.2) * 0.5), '', 0, 0
    if name == 'focus':
        back = doorway(t) + walker('hero', 760 + u * 150, 800, 0.26, t * 16, dict(look=(1, 0), sweat=1), 1.0)
        front = slumped(250, 1150, 0.85)
        k = ease(u * 1.4)
        return back, front, 0.5 + 10 * k, 14 * (1 - k)
    if name == 'crumple': return paper(t, 'The Good Samaritan', 'Luke 10 : 30–37', crumple=eo(u * 1.5), rot=4), '', 0, 0
    if name == 'slump_alone': return doorway(t), slumped(640, 930, 0.5), 0, 0
    if name == 'hero_close2':
        return campus(t), bust('hero', 540, 900, 1.0, dict(look=(0, 0), lid=0.25, mouth='small', brow=0.2)), 12, 0
    if name == 'eyes':
        return campus(t), bust('hero', 540, 900, 1.0, dict(look=(0.0, 0.0), lid=0.2, brow=0.3)), 12, 0
    if name == 'door_end':
        return doorway(t), slumped(700, 930, 0.5) + walker('hero', 260, 860, 0.3, 0.0, dict(look=(1, 0.5), brow=0.6)), 0, 0
def cam_at(i, t):
    s = SHOTS[i]; u = (t - s[0]) / max(0.01, s[1] - s[0])
    k = eo(u * 2.5) if s[2] in SNAP else ease(u)
    a, b = s[3], s[4]
    return [a[j] + (b[j] - a[j]) * k for j in range(3)], u
def raster(svg):
    p = subprocess.run(['rsvg-convert', '-w', str(W), '-h', str(H)], input=svg.encode(), capture_output=True, check=True).stdout
    from io import BytesIO
    return Image.open(BytesIO(p)).convert('RGBA')
def layer(content, cam):
    fx, fy, sc = cam
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}">{DEFS}<g transform="matrix({sc:.4f} 0 0 {sc:.4f} {540 - fx * sc:.2f} {960 - fy * sc:.2f})">{content}</g></svg>'

yy, xx = np.mgrid[0:H, 0:W]; VIG = (1 - 0.22 * (((xx - W / 2) / (W / 1.25)) ** 2 + ((yy - H / 2) / (H / 1.25)) ** 2))[..., None].astype(np.float32)
def compose(t):
    i, s = shot_at(t); cam, u = cam_at(i, t)
    bg, fg, bb, fb = draw(s[2], t, u)
    B = raster(layer(bg, cam))
    if bb > 0.3: B = B.filter(ImageFilter.GaussianBlur(bb))
    if fg:
        F = raster(layer(fg, cam))
        if fb > 0.3: F = F.filter(ImageFilter.GaussianBlur(fb))
        B = Image.alpha_composite(B, F)
    a = np.array(B.convert('RGB'), dtype=np.float32)
    wp = 0.13; s0, s1 = s[0], s[1]
    dirn = s[5]; prevdir = SHOTS[i - 1][5] if i > 0 else 0
    k = 0; dx = 0
    if dirn and s1 - t < wp: k = 1 - (s1 - t) / wp; dx = -dirn
    elif prevdir and t - s0 < wp: k = 1 - (t - s0) / wp; dx = prevdir
    if k > 0:
        sh = int(dx * k * 260); a = np.roll(a, sh, axis=1)
        n = int(2 + k * 10); a = sum(np.roll(a, int(dx * m * 9 * k), axis=1) for m in range(n)) / n
    bl = np.array(Image.fromarray(a.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(22)), dtype=np.float32)
    a = a + 0.12 * np.maximum(bl - 170, 0)
    a = a * np.array([1.02, 1.0, 0.96], dtype=np.float32) * VIG
    a = a + np.random.default_rng(int(t * 997)).normal(0, 3.5, (H, W, 1)).astype(np.float32)
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))

FONT = ImageFont.truetype(f'{D}/fredoka.ttf', 96)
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
        if len(sys.argv) > 2: ts = [float(x) for x in sys.argv[2].split(',')]
        ims = [caption(compose(t), t).resize((270, 480)) for t in ts]
        cols = 8; rows = (len(ims) + cols - 1) // cols
        sheet = Image.new('RGB', (270 * cols, 480 * rows))
        for k, im in enumerate(ims): sheet.paste(im, ((k % cols) * 270, (k // cols) * 480))
        sheet.save(f'{D}/stills.jpg', quality=88); print('stills', len(ims), TOTAL)
    else:
        a0, a1 = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (0, NF)
        for n in range(a0, min(a1, NF)):
            t = n / FPS; caption(compose(t), t).save(f'{D}/frames/{n:04d}.png')
            if n % 60 == 0: print(n, '/', NF, flush=True)
        print('done', TOTAL, ST)
