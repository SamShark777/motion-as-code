#!/usr/bin/env python3
"""Smoke-filled room (Latane & Darley 1968), painted-anime-cel look, fast cinematic edit — all drawn in code.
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
    if closed and len(pts) > 2 and pts[0] == pts[1]:
        u = pts[::2]; return f'<polygon points="{" ".join(f"{x:.1f},{y:.1f}" for x, y in u)}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linejoin="round" opacity="{op}"/>'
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
def q(p): return [pt for x in p for pt in (x, x)]
def ell(cx, cy, rx, ry, n=16):
    return [(cx + rx * math.cos(2 * math.pi * i / n), cy + ry * math.sin(2 * math.pi * i / n)) for i in range(n)]




# ---------------- people (original cast: Columbia waiting room, 1968) ----------------
PEOPLE = {
 # "you": the participant — warm brown skin, black shaggy hair, forest-green cardigan over a cream shirt
 'hero': dict(skin=('#b97d52', '#8a5634'), hair='shaggy', hc='#1a1210', suit=('#3e6a4a', '#284a32'), tie=None, iris='#2a1a10', glasses=False, sweater=True, shirt='#f3ead6'),
 # actor 1 (calm confederate) — pale, ginger crew cut + moustache, brown tweed jacket, burgundy tie
 'act1': dict(skin=('#f6d2b6', '#d8a084'), hair='crew', hc='#b0582a', suit=('#7a5a3e', '#56402a'), tie='#7a2434', iris='#4a6a3a', glasses=False, stache=True),
 # actor 2 (calm confederate) — olive skin, black slicked hair, grey jacket, mustard tie, glasses
 'act2': dict(skin=('#d8a878', '#ac7a50'), hair='slick', hc='#16100e', suit=('#6a6e76', '#464a52'), tie='#d0a032', iris='#2a1a10', glasses=True),
 # the student run alone — light skin, blond messy hair, sky-blue sweater
 'solo': dict(skin=('#f4cfae', '#d49c7c'), hair='messy', hc='#d8b060', suit=('#5a8ac0', '#3c6494'), tie=None, iris='#3a6a9a', glasses=False, sweater=True, shirt='#f6f2ea'),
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
def walker(pid, x, y, s, ph, E=None, run=0.0):
    P = PEOPLE[pid]; a = math.sin(ph) * (0.42 + 0.3 * run); g = f'<g transform="translate({x:.1f} {y:.1f}) scale({s:.3f})">'
    tr = P['suit'][1] if pid != 'hero' else '#3a3530'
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
def ease(u): u = max(0, min(1, u)); return u * u * (3 - 2 * u)
def eo(u): u = max(0, min(1, u)); return 1 - (1 - u) ** 3


# ---------------- sets & props ----------------
VX, VY = 800, 210  # wall vent (world coords of the waiting room)
def motes(T, n=18):
    s = ''
    for k in range(n):
        seed(900 + k); x = R.uniform(-100, 1100); y = 300 + R.uniform(0, 1000) + math.sin(T * 0.8 + k) * 20
        s += f'<circle cx="{x + T * 8 % 40:.1f}" cy="{y:.1f}" r="{R.uniform(1.5, 3.5):.1f}" fill="#fff8e0" opacity="{R.uniform(.3, .8):.2f}"/>'
    return s
def vent(x=VX, y=VY, sc=1.0):
    g = f'<g transform="translate({x} {y}) scale({sc})">'
    g += '<rect x="-122" y="-62" width="250" height="134" fill="#00000030"/>'
    g += shape(q([(-125, -70), (125, -70), (125, 70), (-125, 70)]), '#d8d2c2', 4)
    g += '<rect x="-105" y="-52" width="210" height="104" fill="#2a2622"/>'
    for k in range(7):
        yy_ = -46 + k * 15
        g += f'<rect x="-105" y="{yy_}" width="210" height="8" fill="#bcb6a6"/>'
    for sx in (-1, 1): g += f'<circle cx="{sx * 110}" cy="-56" r="5" fill="#7a746a"/><circle cx="{sx * 110}" cy="56" r="5" fill="#7a746a"/>'
    return g + '</g>'
def smoke(T, dens, x=VX, y=VY, spread=1.0, haze=True):
    """puffs pouring out of the vent and drifting down/left; dens 0..1"""
    if dens <= 0: return ''
    s = ''; N = int(5 + 34 * dens)
    for k in range(N):
        seed(400 + k); ph = R.random(); sp = R.uniform(0.18, 0.32)
        age = (T * sp + ph) % 1.0
        ang = R.uniform(-0.6, 1.9)
        dist = age * (180 + 900 * dens) * spread
        px = x + math.cos(ang + 1.2) * dist * -1.0 - age * 160
        py = y + 40 + math.sin(ang * 0.6 + 0.9) * dist * 0.9 + age * 120
        r = (40 + age * (220 + 260 * dens)) * spread
        op = min(1, dens * 1.1) * (0.75 if age < 0.15 else 0.75 * (1 - (age - 0.15) / 0.85)) * (age / 0.15 if age < 0.15 else 1)
        s += f'<circle cx="{px:.1f}" cy="{py:.1f}" r="{r:.1f}" fill="url(#puff)" opacity="{op:.2f}"/>'
    nj = int(4 + 10 * dens)
    for k in range(nj):
        seed(700 + k); age = (T * 0.8 + k / nj) % 1.0; ox = R.uniform(-90, 90) * spread
        px = x + ox - age * 150 * spread; py = y + 60 * spread + age * 300 * spread; r = (24 + age * 110) * spread
        s += f'<circle cx="{px:.1f}" cy="{py:.1f}" r="{r:.1f}" fill="url(#puff)" opacity="{0.95 * (1 - age) * min(1, dens * 2.2):.2f}"/>'
    if haze: s += f'<rect x="-1500" y="-1500" width="5000" height="4500" fill="#e8e6e0" opacity="{0.42 * dens:.2f}"/>'
    return s
def room(T, door=False, fog=0.0):
    seed(5); s = '<rect x="-1500" y="-1500" width="5000" height="4500" fill="url(#wall)"/>'
    s += '<rect x="-1500" y="1040" width="5000" height="600" fill="#7a6a58"/>' + ink([(-1500, 1040), (3500, 1040)], 4)
    s += '<rect x="-1500" y="1000" width="5000" height="40" fill="#c8b89a"/>'
    # window with venetian blinds (light from the left)
    s += '<rect x="-400" y="250" width="580" height="730" fill="#ffe0a0"/>'
    for k in range(14):
        y = 270 + k * 50
        s += f'<rect x="-400" y="{y}" width="580" height="24" fill="#e8d2a2"/><rect x="-400" y="{y + 20}" width="580" height="5" fill="#a88a5a" opacity=".6"/>'
    s += ink(q([(-400, 250), (180, 250), (180, 980), (-400, 980)]), 10, True, col='#4a3a30')
    for k in range(7):
        s += f'<polygon points="180,{300 + k * 92} 180,{332 + k * 92} 1500,{720 + k * 150} 1500,{660 + k * 150}" fill="#fff2c8" opacity=".18"/>'
    if door:
        s += '<rect x="560" y="330" width="400" height="710" fill="#6a4a2e"/>' + ink(q([(560, 330), (960, 330), (960, 1040), (560, 1040)]), 5, True)
        s += '<rect x="610" y="380" width="300" height="250" fill="#dfe6dc"/>' + ink(q([(610, 380), (910, 380), (910, 630), (610, 630)]), 3, True)
        s += f'<text x="760" y="490" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="40" fill="{INK}" opacity=".75">INTERVIEWS</text>'
        s += f'<text x="760" y="550" text-anchor="middle" font-family="DejaVu Sans" font-size="30" fill="{INK}" opacity=".6">please wait</text>'
        s += '<circle cx="610" cy="780" r="16" fill="#d0a640"/>'
    else:  # framed campus map
        s += '<rect x="520" y="420" width="380" height="280" fill="#efe4c8"/>' + ink(q([(520, 420), (900, 420), (900, 700), (520, 700)]), 8, True, col='#5a3a22')
        for k in range(4): s += f'<rect x="{560 + k * 80}" y="{470 + (k % 2) * 90}" width="60" height="70" fill="#a8b89a" opacity=".8"/>'
    s += vent()
    return s + motes(T) + smoke(T, fog)
def table(y=1250):
    s = f'<rect x="-1500" y="{y}" width="5000" height="900" fill="url(#wood)"/>' + ink([(-1500, y), (3500, y)], 4)
    seed(8)
    for k in range(18): x = R.uniform(-400, 1500); s += ink([(x, y + 40 + R.uniform(0, 500)), (x + R.uniform(80, 260), y + 50 + R.uniform(0, 500))], 2, col='#3a220f', op=0.4)
    return s
def woodbg():
    s = '<rect x="-1500" y="-1500" width="5000" height="4500" fill="url(#wood)"/>'
    seed(8)
    for k in range(30): x = R.uniform(-400, 1500); y0 = R.uniform(-200, 2000); s += ink([(x, y0), (x + R.uniform(80, 260), y0 + 10)], 2, col='#3a220f', op=0.4)
    return s + '<polygon points="-1500,-200 200,-200 1500,2400 -1500,2400" fill="#ffd890" opacity=".12"/>'
def hand(pid, x, y, fromx=None, fromy=2100):
    P = PEOPLE[pid]; fx = x + 260 if fromx is None else fromx
    g = shape([(fx - 95, fromy), (fx + 95, fromy), (x + 64, y + 40), (x - 54, y + 64)], f'url(#su_{pid})', 3.6)
    if P.get('sweater'): g += ink([(x - 50, y + 60), (x + 62, y + 36)], 9, col=P.get('shirt', '#fff'), op=.9)
    else: g += ink([(x - 50, y + 60), (x + 62, y + 36)], 9, col='#f4efe6', op=.9)
    g += shape([(x - 64, y + 50), (x - 74, y - 30), (x - 44, y - 74), (x + 10, y - 84), (x + 62, y - 54), (x + 74, y + 16), (x + 50, y + 60)], P['skin'][0], 3.2)
    for k in range(3): g += ink([(x - 40 + k * 30, y - 66), (x - 36 + k * 30, y - 24)], 2, op=.7)
    return g
def pencil(x, y, rot=-35, sc=1.0):
    return (f'<g transform="translate({x:.0f} {y:.0f}) rotate({rot}) scale({sc})">' + shape([(-12, -20), (12, -20), (16, -330), (-16, -330)], '#f0c030', 2.6)
            + shape([(-12, -20), (12, -20), (0, 10)], '#e8c8a0', 2) + '<path d="M-3,2 L3,2 L0,10 Z" fill="#222"/>' + shape([(-16, -330), (16, -330), (16, -380), (-16, -380)], '#e08a9a', 2.4) + '</g>')
def sheet(cx, cy, sc, rot, prog=1.0, title=True):
    g = f'<g transform="translate({cx:.1f} {cy:.1f}) rotate({rot}) scale({sc:.3f})">'
    g += '<rect x="-382" y="-462" width="800" height="960" fill="#00000040"/>'
    g += '<rect x="-400" y="-480" width="800" height="960" fill="url(#paper)"/>' + ink(q([(-400, -480), (400, -480), (400, 480), (-400, 480)]), 4, True)
    if title:
        g += f'<text x="0" y="-380" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="44" fill="{INK}">Life at an urban university</text>'
        g += f'<text x="0" y="-322" text-anchor="middle" font-family="DejaVu Serif" font-style="italic" font-size="32" fill="#5a3a2a">preliminary questionnaire — page 2</text>'
    g += ink([(-320, -290), (320, -294)], 3, op=.7)
    seed(44); lines = 9; done = prog * lines
    for k in range(lines):
        y = -200 + k * 72
        g += f'<text x="-330" y="{y}" font-family="DejaVu Sans" font-weight="bold" font-size="30" fill="{INK}">{k + 4}.</text>'
        x0 = -270
        while x0 < 300:
            w = R.uniform(40, 130)
            if k < done - 1 or (k < done and x0 < -270 + 570 * (done - k)):
                g += ink([(x0, y - 8 + R.uniform(-3, 3)), (x0 + w * .5, y - 14), (x0 + w, y - 8 + R.uniform(-3, 3))], 3, col='#2a3a8a', op=.75)
            x0 += w + 22
    return g + '</g>'
def paper(T, prog, fog=0.0):
    s = woodbg() + sheet(540, 880, 1.0, -3, prog)
    k = prog * 9; row = int(min(8.99, k)); fr = k - row
    px = 540 - 270 + 570 * fr + math.sin(T * 30) * 6; py = 880 - 200 + row * 72 - 14
    s += pencil(px, py) + hand('hero', px + 60, py + 120, fromx=px + 300)
    return s + smoke(T, fog, 1100, -200, 1.2)
def pencils(T, fog):
    s = woodbg() + sheet(300, 900, 0.62, 4, 0.6, False) + sheet(800, 930, 0.62, -5, 0.5, False)
    for pid, x, y, ph in (('act1', 340, 1000, 0), ('act2', 830, 1020, 1.3)):
        px = x + math.sin(T * 9 + ph) * 40; py = y + math.sin(T * 3 + ph) * 8
        s += pencil(px, py, -30, 0.7) + hand(pid, px + 40, py + 90, fromx=px + 200)
    return s + smoke(T, fog, 1300, -300, 1.3)
def ventshot(T, fog):
    s = '<rect x="-1500" y="-1500" width="5000" height="4500" fill="url(#wall)"/>'
    s += '<polygon points="-1500,0 400,-400 1500,1800 -1500,2400" fill="#fff2c8" opacity=".12"/>'
    s += vent(540, 760, 2.4)
    return s + smoke(T, fog, 540, 700, 1.9, haze=False) + f'<rect x="-1500" y="-1500" width="5000" height="4500" fill="#e8e6e0" opacity="{0.2 * fog:.2f}"/>'
def campus(T):
    s = '<rect x="-1500" y="-1500" width="5000" height="4500" fill="url(#sky)"/>'
    seed(3)
    for k in range(4):
        cx, cy = R.uniform(-200, 1200), R.uniform(150, 420)
        s += fill(ell(cx + T * 10, cy, R.uniform(160, 260), 36, 14), '#fff4e4', 3, 'opacity=".8"')
    # limestone domed hall with columns and wide steps
    s += shape(ell(540, 640, 260, 230, 24)[12:] + [(800, 640), (280, 640)], '#9aa6a0', 4)
    s += shape(q([(380, 410), (700, 410), (700, 440), (380, 440)]), '#c8c0aa', 2)
    s += shape(q([(-100, 640), (1180, 640), (1180, 700), (-100, 700)]), '#e2d8bc', 4)
    s += fill([(-80, 640), (540, 520), (1160, 640)], '#d8cdb0') + ink([(-80, 640), (540, 520), (1160, 640)], 4)
    s += '<rect x="-60" y="700" width="1200" height="330" fill="#d8ccac"/>'
    for k in range(10):
        x = -20 + k * 122
        s += f'<rect x="{x}" y="700" width="50" height="330" fill="#efe6cc"/><rect x="{x + 34}" y="700" width="16" height="330" fill="#b8ab8a"/>' + ink([(x, 700), (x, 1030)], 2.4, op=.6)
    s += '<rect x="-60" y="700" width="1200" height="330" fill="#3a2a1a" opacity=".0"/>'
    for k in range(6):
        y = 1030 + k * 34; s += f'<rect x="{-200 - k * 60}" y="{y}" width="{1480 + k * 120}" height="34" fill="{"#e6dcc0" if k % 2 == 0 else "#cfc3a4"}"/>'
    s += '<rect x="-1500" y="1234" width="5000" height="1500" fill="url(#lawn)"/>' + ink([(-1500, 1234), (3500, 1234)], 3)
    return s
def door_open(T, u):
    s = room(T, door=True, fog=0.25)
    k = ease((u - 0.35) * 2.2)
    # bright hallway behind the opening door
    s += f'<rect x="560" y="330" width="{400 * k:.0f}" height="710" fill="#fff6d8"/>'
    w = 400 * (1 - k * 0.8)
    s += f'<polygon points="{960 - w:.0f},{330 - 30 * k:.0f} 960,330 960,1040 {960 - w:.0f},{1040 + 30 * k:.0f}" fill="#6a4a2e" stroke="{INK}" stroke-width="5"/>'
    kx = 960 - w + 50 * (w / 400)
    s += f'<circle cx="{kx:.0f}" cy="780" r="16" fill="#d0a640"/>'
    s += hand('solo', kx + 20, 800, fromx=kx + 380, fromy=1500)
    return s
def windowshot(T, u, fog):
    s = '<rect x="-1500" y="-1500" width="5000" height="4500" fill="url(#wall)"/>'
    s += '<rect x="140" y="300" width="800" height="1100" fill="url(#sky)"/>'
    for k in range(5): s += f'<rect x="{150 + k * 160}" y="{900 - (k % 3) * 120}" width="140" height="{600 + (k % 3) * 120}" fill="#9a7a62"/>' + ''.join(f'<rect x="{170 + k * 160 + c * 40}" y="{940 - (k % 3) * 120 + r * 70}" width="22" height="34" fill="#ffe8a8"/>' for c in range(3) for r in range(6))
    k = eo(u * 1.8); sy = 850 - 420 * k
    s += shape(q([(140, sy), (940, sy), (940, sy + 560), (140, sy + 560)]), '#e8dcc0', 4)
    s += f'<rect x="180" y="{sy + 40}" width="720" height="480" fill="#bcd8ea" opacity=".55"/>' + ink([(540, sy + 40), (540, sy + 520)], 6, col='#e8dcc0')
    s += '<rect x="140" y="1400" width="800" height="60" fill="#e8dcc0"/>' + ink(q([(100, 280), (980, 280), (980, 1460), (100, 1460)]), 14, True, col='#6a5640')
    s += hand('hero', 400, sy + 600, fromx=200)
    # smoke escaping out the open gap
    s += smoke(T, fog, 540, 1300, 1.3, haze=False)
    return s + f'<rect x="-1500" y="-1500" width="5000" height="4500" fill="#e8e6e0" opacity="{0.25 * fog:.2f}"/>'
def icon(x, y, sc, lit, pop=1.0):
    col = '#f2c230' if lit else '#56685e'
    g = f'<g transform="translate({x:.1f} {y:.1f}) scale({sc * (0.6 + 0.4 * pop):.3f})">'
    g += shape(ell(0, -70, 42, 42, 14), col, 4) + shape([(-70, 120), (-62, 10), (-30, -18), (30, -18), (62, 10), (70, 120)], col, 4)
    return g + '</g>'
def statfig(T, big, sub, n, lit, u, cols=None):
    s = '<rect x="-1500" y="-1500" width="5000" height="4500" fill="url(#wall)"/>'
    s += '<rect x="40" y="280" width="1000" height="1180" rx="10" fill="#2f4a3c"/>' + '<rect x="40" y="280" width="1000" height="1180" rx="10" fill="none" stroke="#6b4a2a" stroke-width="26"/>'
    s += f'<text x="540" y="560" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="190" fill="#f2c230">{big}</text>'
    s += f'<text x="540" y="660" text-anchor="middle" font-family="DejaVu Sans" font-size="54" fill="#e8efe6" opacity=".85">{sub}</text>'
    cols = cols or n; rows = (n + cols - 1) // cols
    sp = 840 / cols; sc = min(1.0, sp / 170)
    for i in range(n):
        r, c = divmod(i, cols)
        x = 540 - (cols - 1) * sp / 2 + c * sp; y = 950 + r * 300 - (rows - 1) * 60
        on = i < lit and u > 0.25 + i * 0.12
        s += icon(x, y, sc, on, eo((u - 0.25 - i * 0.12) * 5) if on else 1.0)
    return s
def seated(pid, x, y, s, E=None):
    chair = f'<g transform="translate({x:.1f} {y:.1f}) scale({s:.3f})">' + shape(q([(-250, 40), (250, 40), (230, 700), (-230, 700)]), '#5e4a36', 4) + '</g>'
    return chair + bust(pid, x, y, s, E)
def trio(T, fog, u, rest='write'):
    w = lambda ph: (0, 0.9) if rest == 'write' else (0.4, -0.6)
    fg = seated('act1', 210, 930, 0.42, dict(look=(0.1, 0.9), lid=0.3, mouth='closed'))
    fg += seated('act2', 870, 940, 0.42, dict(look=(-0.1, 0.9), lid=0.3, mouth='closed'))
    fg += seated('hero', 540, 900, 0.46, dict(look=(0.8 * math.sin(T * 2.5), -0.4), brow=0.6, sweat=1, mouth='small'))
    fg += table(1180) + sheet(210, 1300, 0.16, 3, 0.6, False) + sheet(870, 1310, 0.16, -4, 0.5, False) + sheet(540, 1300, 0.16, 1, 0.3, False)
    return fg + smoke(T, fog)

DEFS = '<defs>' + ''.join(defs_for(p) for p in PEOPLE) + '''
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6ccb4"/><stop offset="1" stop-color="#a8987c"/></linearGradient>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a86c8"/><stop offset=".6" stop-color="#a8c8e4"/><stop offset="1" stop-color="#f4dcb4"/></linearGradient>
<linearGradient id="lawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a9a4a"/><stop offset="1" stop-color="#3e5a2a"/></linearGradient>
<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a6436"/><stop offset="1" stop-color="#5e3a1e"/></linearGradient>
<linearGradient id="paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf3e2"/><stop offset="1" stop-color="#e6d6b6"/></linearGradient>
<radialGradient id="bok" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
<radialGradient id="puff" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f4f4f2" stop-opacity=".95"/><stop offset=".6" stop-color="#e6e6e4" stop-opacity=".55"/><stop offset="1" stop-color="#e0e0de" stop-opacity="0"/></radialGradient>
</defs>'''

# ---------------- captions -> shots ----------------
CAPS = [
 (0, ['Smoke is pouring', 'into the room,', 'and nobody', 'around you', 'moves.']),
 (1, ['Columbia, 1968.', 'Students fill out', 'a questionnaire,', 'waiting for', 'an interview.']),
 (2, ['Then white smoke', 'starts puffing', 'through a wall vent.']),
 (3, ['Alone,', 'three out of four', 'got up and', 'reported it.']),
 (4, ['But some sat', 'with two actors', 'who just shrugged', 'and kept writing.']),
 (5, ['Then only', 'ONE IN TEN', 'said a word.']),
 (6, ['The rest coughed,', 'rubbed their eyes,', 'opened a window,', 'and stayed put.']),
 (7, ['Would you', 'have been the one', 'to speak up?', 'Comment below.'])]
chunks = []
for i, cs in CAPS:
    tot = sum(len(c) + 3 for c in cs); tt = ST[i]
    for c in cs: d = dur[i] * (len(c) + 3) / tot; chunks.append((tt, tt + d + (0.08 if c == cs[-1] else 0), c)); tt += d
SPEC = [  # one shot per caption chunk: (name, cam_from, cam_to, whip_dir_out)
 ('vent_smoke', (540, 820, 1.0), (540, 780, 1.25), 0), ('room_smoky', (540, 980, 1.0), (540, 960, 1.14), 0), ('act1_calm', (540, 920, 1.25), (540, 900, 1.45), 0),
 ('hero_eyes', (540, 900, 1.3), (540, 880, 1.55), 1), ('paper_smoke', (540, 880, 1.05), (560, 860, 1.25), 0),
 ('campus', (540, 900, 1.0), (540, 860, 1.15), 0), ('room_clean', (540, 980, 1.0), (540, 960, 1.12), 0), ('paper', (540, 860, 1.15), (560, 840, 1.4), 0),
 ('hero_write', (540, 920, 1.2), (540, 900, 1.42), 0), ('door', (760, 700, 1.3), (760, 680, 1.55), -1),
 ('vent_first', (540, 800, 1.1), (540, 780, 1.4), 0), ('focus_vent', (580, 820, 1.0), (620, 760, 1.12), 0), ('hero_notice', (540, 900, 1.15), (540, 880, 1.5), 0),
 ('solo_look', (540, 900, 1.2), (540, 880, 1.45), 0), ('stat34', (540, 860, 1.0), (540, 760, 1.2), 0), ('solo_stand', (540, 960, 1.0), (560, 930, 1.12), 0), ('door_open', (700, 760, 1.2), (720, 740, 1.4), 1),
 ('trio_wide', (540, 980, 1.0), (540, 960, 1.14), 0), ('act1_close', (540, 920, 1.25), (540, 900, 1.45), 0), ('act2_shrug', (540, 920, 1.2), (540, 900, 1.4), 0), ('pencils', (560, 940, 1.05), (560, 920, 1.25), 0),
 ('hero_doubt', (540, 900, 1.25), (540, 880, 1.5), 0), ('stat110', (540, 860, 1.0), (540, 800, 1.3), 0), ('hero_sit', (540, 920, 1.1), (540, 900, 1.3), 0),
 ('cough', (540, 900, 1.25), (540, 880, 1.5), 1), ('rub', (540, 900, 1.3), (540, 880, 1.55), 0), ('window', (540, 900, 1.0), (540, 880, 1.15), 0), ('room_full', (540, 980, 1.0), (540, 960, 1.15), 0),
 ('hero_cam', (540, 900, 1.25), (540, 880, 1.5), 0), ('vent_end', (540, 800, 1.1), (540, 780, 1.35), 0), ('door_end', (760, 700, 1.25), (760, 690, 1.45), 0), ('end', (540, 900, 1.2), (540, 880, 1.45), 0)]
assert len(SPEC) == len(chunks), (len(SPEC), len(chunks))
SNAP = {'stat34', 'stat110', 'hero_notice'}
SHOTS = []
for k, (sp, ch) in enumerate(zip(SPEC, chunks)):
    s0 = 0.0 if k == 0 else ch[0]; s1 = chunks[k + 1][0] if k + 1 < len(chunks) else TOTAL
    SHOTS.append((s0, s1) + sp)
def shot_at(t):
    for i, s in enumerate(SHOTS):
        if s[0] <= t < s[1] or i == len(SHOTS) - 1: return i, s
def draw(name, t, u):
    """returns (bg_svg, fg_svg, bg_blur, fg_blur) in world space"""
    F = 0.7  # smoke level in the 'now' scenes
    if name in ('vent_smoke', 'vent_end'): return ventshot(t, 0.85), '', 0, 0
    if name == 'vent_first': return ventshot(t, 0.3 + 0.3 * u), '', 0, 0
    if name in ('room_smoky', 'room_full'):
        return room(t), trio(t, F if name == 'room_smoky' else 0.95, u), 3, 0
    if name == 'act1_calm':
        return room(t), bust('act1', 540, 900, 1.0, dict(look=(0, 1), lid=0.35, mouth='closed')) + table(1440) + smoke(t, F, 1100, 200, 1.3), 10, 0
    if name == 'hero_eyes':
        return room(t), bust('hero', 540, 900, 1.0, dict(look=(math.sin(t * 7) * 0.9, -0.2), brow=0.8, sweat=1, mouth='small', shock=0.2)) + table(1440) + smoke(t, F, 1100, 200, 1.3), 11, 0
    if name == 'paper_smoke': return paper(t, 0.4, F), '', 0, 0
    if name == 'campus': return campus(t), '', 0, 0
    if name == 'room_clean':
        fg = seated('hero', 540, 900, 0.46, dict(look=(0, 0.9), lid=0.3)) + table(1180) + sheet(540, 1300, 0.16, 1, 0.3, False)
        return room(t, door=True), fg, 3, 0
    if name == 'paper': return paper(t, 0.15 + u * 0.25), '', 0, 0
    if name == 'hero_write':
        return room(t), bust('hero', 540, 900, 1.0, dict(look=(0, 1), lid=0.35, mouth='closed', tilt=-4)) + table(1440), 10, 0
    if name in ('door', 'door_end'): return room(t, door=True, fog=0.0 if name == 'door' else 0.6), '', 0, 0
    if name == 'focus_vent':
        back = room(t, fog=0.2 + 0.2 * u)
        front = bust('hero', 360, 1180, 0.8, dict(look=(0, 1), lid=0.3)) + table(1640)
        k = ease(u * 1.4)
        return back, front, 0.5 + 10 * (1 - k), 12 * k
    if name == 'hero_notice':
        return room(t, fog=0.35), bust('hero', 540, 900, 1.0, dict(look=(0.9, -0.9), brow=1, shock=0.5 * eo(u * 3), mouth='small')) + table(1440), 10, 0
    if name == 'solo_look':
        return room(t, fog=0.5), bust('solo', 540, 900, 1.0, dict(look=(0.9, -0.8), brow=0.9, mouth='small', shock=0.3)) + table(1440), 10, 0
    if name == 'stat34': return statfig(t, '3 of 4', 'reported it, alone', 4, 3, u), '', 0, 0
    if name == 'solo_stand':
        k = eo(u * 1.6)
        fg = seated('solo', 360 + 120 * k, 920 - 200 * k, 0.46 + 0.06 * k, dict(look=(1, -0.2), brow=0.6, mouth='closed')) + table(1180) + sheet(360, 1300, 0.16, 2, 0.4, False)
        return room(t, door=True, fog=0.45), fg, 3, 0
    if name == 'door_open': return door_open(t, u), '', 0, 0
    if name == 'trio_wide': return room(t), trio(t, 0.55, u), 3, 0
    if name == 'act1_close':
        return room(t), bust('act1', 540, 900, 1.0, dict(look=(0.8, -0.7) if u < 0.5 else (0, 1), lid=0.1 if u < 0.5 else 0.35, mouth='closed')) + table(1440) + smoke(t, 0.55, 1100, 200, 1.3), 10, 0
    if name == 'act2_shrug':
        sh = math.sin(min(1, u * 1.6) * math.pi)
        return room(t), bust('act2', 540, 900 - 40 * sh, 1.0, dict(look=(-0.6, 0), brow=0.6 * sh, mouth='small', tilt=-8 * sh)) + table(1440) + smoke(t, 0.55, 1100, 200, 1.3), 10, 0
    if name == 'pencils': return pencils(t, 0.55), '', 0, 0
    if name == 'hero_doubt':
        return room(t), bust('hero', 540, 900, 1.0, dict(look=(-0.9 if (t * 2) % 1 < .5 else 0.9, 0.2), brow=0.7, sweat=1, mouth='small', blush=0.1)) + table(1440) + smoke(t, F, 1100, 200, 1.3), 10, 0
    if name == 'stat110': return statfig(t, '1 in 10', 'with 2 calm actors', 10, 1, u, cols=5), '', 0, 0
    if name == 'hero_sit':
        return room(t), bust('hero', 540, 900 + 50 * eo(u * 2), 1.0, dict(look=(0, 1), lid=0.45, brow=-0.3, mouth='closed')) + table(1440) + smoke(t, 0.8, 1100, 200, 1.3), 10, 0
    if name == 'cough':
        c = abs(math.sin(t * 9))
        return room(t), bust('hero', 540, 900 + 12 * c, 1.0, dict(lid=0.85, mouth='shock' if c > 0.4 else 'small', brow=0.5, tilt=6 * c, jaw=0.4 * c)) + table(1440) + smoke(t, 0.9, 1100, 200, 1.3), 10, 0
    if name == 'rub':
        r = math.sin(t * 10) * 18
        return room(t), bust('hero', 540, 900, 1.0, dict(lid=0.8, mouth='small', brow=0.4)) + hand('hero', 500 + r, 930, fromx=330) + table(1440) + smoke(t, 0.9, 1100, 200, 1.3), 10, 0
    if name == 'window': return windowshot(t, u, 0.9), '', 0, 0
    if name == 'hero_cam':
        return room(t), bust('hero', 540, 900, 1.0, dict(look=(0, 0), brow=0.4, mouth='closed')) + table(1440) + smoke(t, 0.75, 1100, 200, 1.3), 11, 0
    if name == 'end':
        return room(t), bust('hero', 540, 900, 1.0, dict(look=(0, 0), brow=0.6, mouth='small', tilt=4)) + table(1440) + smoke(t, 0.75, 1100, 200, 1.3), 11, 0
    raise ValueError(name)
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
