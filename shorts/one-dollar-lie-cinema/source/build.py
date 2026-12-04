#!/usr/bin/env python3
"""One-dollar lie (Festinger & Carlsmith 1959), painted-anime-cel look, fast cinematic edit — all drawn in code.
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




# ---------------- people (original cast: Stanford lab, 1959) ----------------
PEOPLE = {
 # "you": the one-dollar participant — olive-tan skin, dark wavy hair, crimson cardigan over a white shirt
 'hero': dict(skin=('#e3b48a', '#b5835c'), hair='wave', hc='#3a2418', suit=('#a8323a', '#74202a'), tie=None, iris='#3a2414', glasses=False, sweater=True, shirt='#f4efe6'),
 # the twenty-dollar participant — pale, blond slicked hair, navy blazer, gold tie, horn-rim glasses
 'twenty': dict(skin=('#f8d6bf', '#dba58a'), hair='slick', hc='#d6b45a', suit=('#2c3a5e', '#1b2642'), tie='#d0a43a', iris='#3a5a7a', glasses=True),
 # the experimenter — dark brown skin, greying crew cut, white lab coat, navy tie, glasses
 'exp': dict(skin=('#8e5a3a', '#643c24'), hair='crew', hc='#4e4a46', suit=('#f2f0ea', '#c8c6c0'), tie='#2a3656', iris='#24140c', glasses=True),
 # the waiting student (the experimenter's helper) — auburn bob, mustard sweater
 'girl': dict(skin=('#e6b394', '#bf8466'), hair='bob', hc='#8a3a1e', suit=('#d8a032', '#a8741c'), tie=None, iris='#4a6a3a', glasses=False, sweater=True, shirt='#f6ecd6'),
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
def motes(T, n=20):
    s = ''
    for k in range(n):
        seed(900 + k); x = R.uniform(-100, 1100); y = 300 + R.uniform(0, 1000) + math.sin(T * 0.8 + k) * 20
        s += f'<circle cx="{x + T * 8 % 40:.1f}" cy="{y:.1f}" r="{R.uniform(1.5, 3.5):.1f}" fill="#fff8e0" opacity="{R.uniform(.3, .8):.2f}"/>'
    return s
def lab(T, door=False):
    seed(5); s = '<rect x="-1500" y="-1500" width="5000" height="4500" fill="url(#wall)"/>'
    s += '<rect x="-1500" y="1040" width="5000" height="600" fill="#6d7d6c"/>' + ink([(-1500, 1040), (3500, 1040)], 4)
    # window with venetian blinds (light from the left)
    s += '<rect x="-400" y="250" width="580" height="730" fill="#ffe3a6"/>'
    for k in range(14):
        y = 270 + k * 50
        s += f'<rect x="-400" y="{y}" width="580" height="24" fill="#ead6aa"/><rect x="-400" y="{y + 20}" width="580" height="5" fill="#a88a5a" opacity=".6"/>'
    s += ink(q([(-400, 250), (180, 250), (180, 980), (-400, 980)]), 10, True, col='#4a3a30')
    for k in range(7):  # striped blind light across the wall
        s += f'<polygon points="180,{300 + k * 92} 180,{332 + k * 92} 1500,{720 + k * 150} 1500,{660 + k * 150}" fill="#fff2c8" opacity=".2"/>'
    if door:  # frosted-glass office door
        s += '<rect x="560" y="300" width="420" height="740" fill="#7a5232"/>' + ink(q([(560, 300), (980, 300), (980, 1040), (560, 1040)]), 5, True)
        s += '<rect x="610" y="350" width="320" height="300" fill="#dfe6dc"/>' + ink(q([(610, 350), (930, 350), (930, 650), (610, 650)]), 3, True)
        s += f'<text x="770" y="520" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="40" fill="{INK}" opacity=".75">PSYCHOLOGY</text>'
        s += f'<text x="770" y="570" text-anchor="middle" font-family="DejaVu Serif" font-size="30" fill="{INK}" opacity=".6">Room 12</text>'
        s += '<circle cx="610" cy="760" r="16" fill="#d0a640"/>'
    else:  # cork board with notes
        s += '<rect x="560" y="330" width="440" height="320" fill="#b8865a"/>' + ink(q([(560, 330), (1000, 330), (1000, 650), (560, 650)]), 5, True, col='#5a3a22')
        seed(14)
        for k in range(5):
            x, y = 590 + k * 80, 360 + (k % 2) * 120; c = R.choice(['#f6ecc8', '#e8f0f6', '#f6dcd0'])
            s += f'<rect x="{x}" y="{y}" width="110" height="140" fill="{c}" transform="rotate({R.uniform(-8, 8):.0f} {x + 55} {y + 70})"/><circle cx="{x + 55}" cy="{y + 10}" r="7" fill="#c0302a"/>'
    return s + motes(T)
def desk(y=1250):
    s = f'<rect x="-1500" y="{y}" width="5000" height="900" fill="url(#wood)"/>' + ink([(-1500, y), (3500, y)], 4)
    seed(8)
    for k in range(18): x = R.uniform(-400, 1500); s += ink([(x, y + 40 + R.uniform(0, 500)), (x + R.uniform(80, 260), y + 50 + R.uniform(0, 500))], 2, col='#3a220f', op=0.4)
    return s
def woodbg():
    s = '<rect x="-1500" y="-1500" width="5000" height="4500" fill="url(#wood)"/>'
    seed(8)
    for k in range(30): x = R.uniform(-400, 1500); y0 = R.uniform(-200, 2000); s += ink([(x, y0), (x + R.uniform(80, 260), y0 + 10)], 2, col='#3a220f', op=0.4)
    return s + '<polygon points="-1500,-200 200,-200 1500,2400 -1500,2400" fill="#ffd890" opacity=".12"/>'
def pegboard(T, cx, cy, sc, turn=0.0):
    """48 square pegs (6x8); `turn` 0..1 = how many pegs have been given their quarter turn."""
    g = f'<g transform="translate({cx:.1f} {cy:.1f}) scale({sc:.3f})">'
    g += '<rect x="-430" y="-290" width="880" height="620" fill="#00000035"/>'
    g += shape(q([(-440, -310), (440, -310), (440, 310), (-440, 310)]), '#c4904e', 4)
    g += ink([(-420, -290), (420, -290)], 4, col='#fff0c8', op=.5)
    for r in range(6):
        for c in range(8):
            x = -350 + c * 100; y = -250 + r * 100; idx = r * 8 + c
            a = 90 * ease(turn * 48 - idx)
            g += f'<circle cx="{x + 8}" cy="{y + 10}" r="38" fill="#00000030"/>'
            g += f'<g transform="translate({x} {y}) rotate({a:.1f})"><rect x="-30" y="-30" width="60" height="60" fill="#f0d4a0" stroke="{INK}" stroke-width="5"/><rect x="-7" y="-30" width="14" height="24" fill="#a8323a"/></g>'
    return g + '</g>'
def hand(pid, x, y, fromx=None, fromy=2100):
    P = PEOPLE[pid]; fx = x + 260 if fromx is None else fromx
    g = shape([(fx - 95, fromy), (fx + 95, fromy), (x + 64, y + 40), (x - 54, y + 64)], f'url(#su_{pid})', 3.6)
    if P.get('sweater'): g += ink([(x - 50, y + 60), (x + 62, y + 36)], 9, col=P.get('shirt', '#fff'), op=.9)
    g += shape([(x - 64, y + 50), (x - 74, y - 30), (x - 44, y - 74), (x + 10, y - 84), (x + 62, y - 54), (x + 74, y + 16), (x + 50, y + 60)], P['skin'][0], 3.2)
    for k in range(3): g += ink([(x - 40 + k * 30, y - 66), (x - 36 + k * 30, y - 24)], 2, op=.7)
    return g
def spools(T, u):
    s = woodbg()
    s += '<rect x="168" y="548" width="760" height="560" rx="20" fill="#00000040"/>'
    s += shape(q([(150, 530), (930, 530), (930, 1090), (150, 1090)]), '#5e6e7e', 4) + '<rect x="180" y="560" width="720" height="500" fill="#46525e"/>'
    n = 12 - int(min(1, u * 1.3) * 3)
    for k in range(12):
        x = 270 + (k % 4) * 180; y = 660 + (k // 4) * 160
        if k < n:
            s += f'<circle cx="{x + 8}" cy="{y + 10}" r="66" fill="#00000040"/>' + shape(ell(x, y, 66, 66, 16), '#e8c890', 3)
            s += f'<circle cx="{x}" cy="{y}" r="46" fill="{["#a8323a", "#2c5a7e", "#3d6a3d", "#d0a43a"][k % 4]}"/>' + ''.join(ink(ell(x, y, 46 - j * 9, 46 - j * 9, 14), 1.6, True, col='#ffffff', op=.25) for j in range(3))
            s += f'<circle cx="{x}" cy="{y}" r="13" fill="#3a2a1a"/>'
    # hand lifting the next spool
    lift = eo(u * 1.4); hx, hy = 810 - lift * 40, 980 - lift * 260
    s += f'<circle cx="{hx - 10}" cy="{hy + 20}" r="66" fill="#00000040"/>' + shape(ell(hx - 10, hy, 66, 66, 16), '#e8c890', 3) + f'<circle cx="{hx - 10}" cy="{hy}" r="46" fill="#a8323a"/>'
    s += hand('hero', hx + 30, hy + 40, fromx=hx + 200)
    return s
def bill(amt, x, y, sc=1.0, rot=0):
    g = f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot:.1f}) scale({sc:.3f})">'
    g += '<rect x="-318" y="-122" width="660" height="280" fill="#00000040"/>'
    g += shape(q([(-330, -140), (330, -140), (330, 140), (-330, 140)]), '#d6e2c0', 3.6)
    g += '<rect x="-300" y="-112" width="600" height="224" fill="none" stroke="#4e7050" stroke-width="7"/>'
    g += shape(ell(0, 0, 96, 104, 18), '#bccca4', 3) + f'<text x="0" y="40" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="120" fill="#2e5a3a">$</text>'
    for sx, sy in ((-1, -1), (1, -1), (-1, 1), (1, 1)):
        g += f'<text x="{sx * 225}" y="{sy * 60 + 26}" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="76" fill="#2e5a3a">{amt}</text>'
    g += '<rect x="-330" y="-140" width="660" height="80" fill="#fff" opacity=".18"/>'
    return g + '</g>'
def cashdesk(T, amt, u, slide=True, hero_hand=False):
    s = woodbg()
    k = eo(u * 2.2) if slide else 1
    s += bill(amt, 540 + (1 - k) * 900, 860, 1.25, -8 + (1 - k) * 20)
    # the experimenter's fingers pushing it across
    ex = 540 + (1 - k) * 900 + 330
    s += hand('exp', ex + 60, 840, fromx=ex + 700, fromy=900) if slide else ''
    if hero_hand: s += hand('hero', 330, 1180 - eo(u * 2) * 120, fromx=220)
    return s
def campus(T):
    s = '<rect x="-1500" y="-1500" width="5000" height="4500" fill="url(#sky)"/>'
    seed(3)
    for k in range(4):
        cx, cy = R.uniform(-200, 1200), R.uniform(150, 420)
        s += fill(ell(cx + T * 10, cy, R.uniform(160, 260), 36, 14), '#fff4e4', 3, 'opacity=".8"')
    # sandstone arcade with a red tile roof
    s += fill([(-400, 600), (1400, 600), (1400, 1150), (-400, 1150)], '#d8b88a', 1)
    s += fill([(-440, 610), (1440, 610), (1360, 500), (-360, 500)], '#b8502e', 1) + ink([(-440, 610), (1440, 610)], 4)
    for k in range(18): s += ink([(-360 + k * 100, 505), (-420 + k * 100, 605)], 2.4, col='#7a3018', op=.7)
    for k in range(9):
        x = -330 + k * 190
        s += f'<path d="M{x},1150 L{x},860 Q{x + 75},740 {x + 150},860 L{x + 150},1150 Z" fill="#5a4030"/>' + ink([(x, 1150), (x, 860), (x + 75, 744), (x + 150, 860), (x + 150, 1150)], 3)
        s += f'<path d="M{x},1150 L{x},860 Q{x + 75},740 {x + 150},860 L{x + 50},1150 Z" fill="#ffd890" opacity=".18"/>'
    # palms
    for px, sc in ((-160, 1.0), (1160, 1.15)):
        s += ink([(px, 1250), (px + 20 * sc, 900), (px + 60 * sc, 520)], 30 * sc, col='#6a4a2a')
        for a in range(7):
            an = -math.pi / 2 + (a - 3) * 0.45; L = 220 * sc
            tip = (px + 60 * sc + math.cos(an) * L * 1.3, 520 + math.sin(an) * L * 0.5 + 120)
            s += fill([(px + 60 * sc, 520), ((px + 60 * sc + tip[0]) / 2, (520 + tip[1]) / 2 - 60), tip, ((px + 60 * sc + tip[0]) / 2, (520 + tip[1]) / 2 - 20)], '#3e6a2e', 2) + ink([(px + 60 * sc, 520), ((px + 60 * sc + tip[0]) / 2, (520 + tip[1]) / 2 - 40), tip], 2.6)
    s += '<rect x="-1500" y="1150" width="5000" height="1500" fill="url(#lawn)"/>' + ink([(-1500, 1150), (3500, 1150)], 3)
    s += '<polygon points="-1500,1290 2500,1260 2500,1420 -1500,1460" fill="#e2cc9e"/>' + ink([(-1500, 1290), (2500, 1260)], 3, op=.6) + ink([(-1500, 1460), (2500, 1420)], 3, op=.6)
    return s
def clock(T, rate=1.0, cx=540, cy=860, r=300):
    s = lab(T) + f'<rect x="-1500" y="-1500" width="5000" height="4500" fill="#000" opacity=".15"/>'
    s += f'<circle cx="{cx + 20}" cy="{cy + 26}" r="{r + 30}" fill="#00000030"/>'
    s += shape(ell(cx, cy, r + 30, r + 30, 28), '#3a3a3a', 4) + shape(ell(cx, cy, r, r, 28), '#fbf3e2', 3)
    for k in range(60):
        an = k * math.pi / 30; l = 46 if k % 5 == 0 else 18; w = 9 if k % 5 == 0 else 3
        s += f'<line x1="{cx + math.sin(an) * (r - 20):.1f}" y1="{cy - math.cos(an) * (r - 20):.1f}" x2="{cx + math.sin(an) * (r - 20 - l):.1f}" y2="{cy - math.cos(an) * (r - 20 - l):.1f}" stroke="{INK}" stroke-width="{w}"/>'
    m = 40 * T * rate  # minutes fly by
    mn = 2 * math.pi * m / 60; hr = 2 * math.pi * (2 + m / 60) / 12; sc = 2 * math.pi * (T * 30 % 60) / 60
    for an, L, w, c in ((hr, r * .5, 22, INK), (mn, r * .78, 14, INK), (sc, r * .86, 5, '#c0302a')):
        s += f'<line x1="{cx}" y1="{cy}" x2="{cx + math.sin(an) * L:.1f}" y2="{cy - math.cos(an) * L:.1f}" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>'
    s += f'<circle cx="{cx}" cy="{cy}" r="16" fill="{INK}"/><ellipse cx="{cx - r * .35}" cy="{cy - r * .45}" rx="{r * .4}" ry="{r * .14}" fill="#fff" opacity=".35" transform="rotate(-30 {cx - r * .35} {cy - r * .45})"/>'
    return s
def scale_paper(T, val=None, prog=0.0):
    s = woodbg()
    s += '<g transform="rotate(-3 540 880)">'
    s += '<rect x="138" y="378" width="800" height="960" fill="#00000040"/>'
    s += '<rect x="120" y="360" width="800" height="960" fill="url(#paper)"/>' + ink(q([(120, 360), (920, 360), (920, 1320), (120, 1320)]), 4, True)
    s += f'<text x="520" y="480" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="46" fill="{INK}">1. Were the tasks</text>'
    s += f'<text x="520" y="540" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="46" fill="{INK}">interesting and enjoyable?</text>'
    s += ink([(200, 590), (840, 586)], 3, op=.7)
    y0 = 800; s += ink([(200, y0), (840, y0)], 5)
    for v in range(-5, 6):
        x = 520 + v * 60
        s += ink([(x, y0 - 22), (x, y0 + 22)], 4 if v % 5 == 0 else 2.6)
        s += f'<text x="{x}" y="{y0 + 70}" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="28" fill="{INK}">{v:+d}</text>'.replace('+0', '0')
    s += f'<text x="200" y="{y0 + 140}" font-family="DejaVu Serif" font-style="italic" font-size="32" fill="#5a3a2a">dull, boring</text>'
    s += f'<text x="840" y="{y0 + 140}" text-anchor="end" font-family="DejaVu Serif" font-style="italic" font-size="32" fill="#5a3a2a">enjoyable</text>'
    seed(44)
    for k in range(4):
        y = 1050 + k * 60; x0 = 200
        while x0 < 800:
            w = R.uniform(40, 130); s += ink([(x0, y + R.uniform(-3, 3)), (x0 + w * .5, y - 6), (x0 + w, y + R.uniform(-3, 3))], 3, col='#3a2a5a', op=.35); x0 += w + 22
    if val is not None and prog > 0:
        x = 520 + val * 60; n = 24; pts = [(x + 48 * math.cos(2 * math.pi * i / n - 1.4), y0 + 40 * math.sin(2 * math.pi * i / n - 1.4)) for i in range(int(n * min(1, prog)) + 1)]
        if len(pts) > 1: s += ink(pts, 6, col='#2a3a8a')
        s += ink([(x, y0 - 40), (x, y0 + 40)], 5, col='#2a3a8a', op=min(1, prog * 2))
    s += '</g>'
    if val is not None:  # pencil
        x = 520 + val * 60 + 48 * math.cos(2 * math.pi * min(1, prog) - 1.4); y = y0 + 40 * math.sin(2 * math.pi * min(1, prog) - 1.4)
        s += f'<g transform="translate({x:.0f} {y:.0f}) rotate(-35)">' + shape([(-12, -20), (12, -20), (16, -330), (-16, -330)], '#f0c030', 2.6) + shape([(-12, -20), (12, -20), (0, 10)], '#e8c8a0', 2) + '<path d="M-3,2 L3,2 L0,10 Z" fill="#222"/>' + shape([(-16, -330), (16, -330), (16, -380), (-16, -380)], '#e08a9a', 2.4) + '</g>'
    return s
def statboard(T, txt, mark, label, sub, accent, u):
    s = '<rect x="-1500" y="-1500" width="5000" height="4500" fill="url(#wall)"/>'
    s += '<rect x="40" y="300" width="1000" height="1140" rx="10" fill="#2f4a3c"/>' + '<rect x="40" y="300" width="1000" height="1140" rx="10" fill="none" stroke="#6b4a2a" stroke-width="26"/>'
    s += f'<text x="540" y="470" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="64" fill="#e8efe6" opacity=".9">{label}</text>'
    s += f'<text x="540" y="760" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="200" fill="{accent}">{txt}</text>'
    s += f'<text x="540" y="860" text-anchor="middle" font-family="DejaVu Sans" font-size="50" fill="#e8efe6" opacity=".8">{sub}</text>'
    y0 = 1100; s += ink([(140, y0), (940, y0)], 6, col='#e8efe6', op=.85)
    for v in range(-5, 6):
        x = 540 + v * 80; s += ink([(x, y0 - 24), (x, y0 + 24)], 4, col='#e8efe6', op=.7)
    s += f'<text x="140" y="{y0 + 90}" font-family="DejaVu Sans" font-size="40" fill="#e8efe6" opacity=".75">boring</text><text x="940" y="{y0 + 90}" text-anchor="end" font-family="DejaVu Sans" font-size="40" fill="#e8efe6" opacity=".75">fun</text>'
    mx = 540 + mark * 80 * eo(u * 2)
    s += f'<circle cx="{mx:.1f}" cy="{y0}" r="34" fill="{accent}" stroke="{INK}" stroke-width="5"/>'
    return s
def seated(pid, x, y, s, E=None):
    """bust behind a waiting-room chair back"""
    chair = f'<g transform="translate({x:.1f} {y:.1f}) scale({s:.3f})">' + shape(q([(-260, 60), (260, 60), (240, 700), (-240, 700)]), '#6a4228', 4) + '</g>'
    return chair + bust(pid, x, y, s, E)

DEFS = '<defs>' + ''.join(defs_for(p) for p in PEOPLE) + '''
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c4d0c0"/><stop offset="1" stop-color="#8c9c8a"/></linearGradient>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a8ad0"/><stop offset=".6" stop-color="#a8cce8"/><stop offset="1" stop-color="#f6e2b8"/></linearGradient>
<linearGradient id="lawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a9a4a"/><stop offset="1" stop-color="#3e5a2a"/></linearGradient>
<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a6436"/><stop offset="1" stop-color="#5e3a1e"/></linearGradient>
<linearGradient id="paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf3e2"/><stop offset="1" stop-color="#e6d6b6"/></linearGradient>
<radialGradient id="bok" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
</defs>'''

# ---------------- captions -> shots ----------------
CAPS = [
 (0, ["You've spent", 'an hour', 'turning pegs,', "and now you're paid", 'to call it fun.']),
 (1, ['Stanford, 1959.', 'Leon Festinger', 'gives students', 'the dullest task', 'he can invent.']),
 (2, ['Then he pays them', 'to tell the', 'next student', 'it was enjoyable.']),
 (3, ['Some get', 'twenty dollars.', 'Some get', 'just one.']),
 (4, ['Asked later,', 'the $20 group', 'still called it', 'BORING.']),
 (5, ['The $1 group', 'rated it', 'ENJOYABLE.']),
 (6, ['A dollar', "wasn't reason", 'enough to lie,', 'so they believed', 'the lie instead.']),
 (7, ['Would you', 'have bought', 'your own lie?', 'Comment below.'])]
chunks = []
for i, cs in CAPS:
    tot = sum(len(c) + 3 for c in cs); tt = ST[i]
    for c in cs: d = dur[i] * (len(c) + 3) / tot; chunks.append((tt, tt + d + (0.08 if c == cs[-1] else 0), c)); tt += d
SPEC = [  # one shot per caption chunk: (name, cam_from, cam_to, whip_dir_out)
 ('pegs_ins', (540, 900, 1.25), (560, 880, 1.6), 0), ('clock', (540, 860, 1.2), (540, 860, 1.5), 1), ('hero_bored', (540, 900, 1.3), (540, 880, 1.55), 0),
 ('cash_ins', (540, 900, 1.0), (540, 880, 1.15), 0), ('hero_fun', (540, 900, 1.35), (540, 880, 1.7), 0),
 ('campus', (500, 900, 1.0), (540, 870, 1.15), 0), ('exp', (540, 920, 1.05), (540, 900, 1.25), 0), ('lab_wide', (540, 1000, 1.0), (540, 990, 1.12), 0),
 ('spools', (540, 860, 1.0), (560, 840, 1.2), 0), ('focus', (540, 1000, 1.0), (540, 980, 1.1), 0),
 ('exp_ask', (540, 920, 1.1), (540, 900, 1.3), -1), ('door_girl', (580, 900, 1.0), (560, 900, 1.12), 0), ('girl_close', (540, 920, 1.3), (540, 900, 1.55), 0), ('hero_lie', (540, 920, 1.2), (540, 900, 1.45), 0),
 ('bill20', (540, 860, 1.0), (540, 860, 1.6), 0), ('twenty_close', (540, 920, 1.2), (540, 900, 1.4), 0), ('bill1', (540, 860, 1.0), (540, 860, 1.3), 0), ('hero_one', (540, 980, 1.05), (540, 960, 1.25), 1),
 ('scale_paper', (520, 840, 1.0), (520, 820, 1.12), 0), ('twenty_rate', (540, 920, 1.25), (540, 900, 1.45), 0), ('scale_mark20', (520, 800, 1.2), (520, 800, 1.6), 0), ('stat20', (540, 860, 1.0), (540, 720, 1.25), 0),
 ('hero_rate', (540, 920, 1.25), (540, 900, 1.5), 0), ('scale_mark1', (560, 800, 1.3), (580, 800, 1.7), 0), ('stat1', (540, 860, 1.0), (540, 720, 1.3), 0),
 ('bill1b', (540, 860, 1.25), (540, 860, 1.5), 0), ('split', (540, 980, 1.0), (540, 960, 1.1), 0), ('hero_sweat', (540, 920, 1.3), (540, 900, 1.55), 0), ('eyes', (540, 900, 2.3), (540, 895, 2.8), 0),
 ('hero_happy', (540, 920, 1.15), (540, 900, 1.35), -1),
 ('pegs_glow', (540, 900, 1.1), (540, 880, 1.35), 0), ('hero_cam', (540, 920, 1.3), (540, 900, 1.6), 0), ('lab_end', (540, 1000, 1.05), (540, 980, 1.15), 0), ('end', (540, 920, 1.2), (540, 900, 1.45), 0)]
assert len(SPEC) == len(chunks), (len(SPEC), len(chunks))
SNAP = {'bill20', 'stat20', 'stat1', 'scale_mark1', 'eyes'}
SHOTS = []
for k, (sp, ch) in enumerate(zip(SPEC, chunks)):
    s0 = 0.0 if k == 0 else ch[0]; s1 = chunks[k + 1][0] if k + 1 < len(chunks) else TOTAL
    SHOTS.append((s0, s1) + sp)
def shot_at(t):
    for i, s in enumerate(SHOTS):
        if s[0] <= t < s[1] or i == len(SHOTS) - 1: return i, s
def talk(t): return 'A' if (t * 5) % 1 < .55 else 'small'
def draw(name, t, u):
    """returns (bg_svg, fg_svg, bg_blur, fg_blur) in world space"""
    if name in ('pegs_ins', 'pegs_glow'):
        turn = 0.45 + u * 0.06 if name == 'pegs_ins' else 0.99
        bg = woodbg() + pegboard(t, 540, 860, 1.1, turn)
        if name == 'pegs_ins':
            idx = int(turn * 48); x = 540 + (-350 + (idx % 8) * 100) * 1.1; y = 860 + (-250 + (idx // 8) * 100) * 1.1
            bg += hand('hero', x + 30, y + 40, fromx=x + 260)
        else:
            bg += f'<circle cx="540" cy="860" r="{560 + 40 * math.sin(t * 3):.0f}" fill="url(#bok)" opacity=".55"/>'
        return bg, '', 0, 0
    if name == 'clock': return clock(t, 3), '', 0, 0
    if name == 'hero_bored':
        return lab(t), bust('hero', 540, 900, 1.0, dict(lid=0.55, look=(0, 0.8), brow=-0.3, mouth='closed', tilt=-6)) + desk(1440), 10, 0
    if name == 'cash_ins': return cashdesk(t, '1', u, hero_hand=False), '', 0, 0
    if name == 'hero_fun':
        return lab(t), bust('hero', 540, 900, 1.0, dict(mouth='smile', brow=0.7, sweat=1, look=(0.6, 0), blush=0.15)) + desk(1440), 10, 0
    if name == 'campus':
        fg = walker('hero', 180 + u * 90, 1080, 0.17, t * 8, dict(look=(1, 0))) + walker('twenty', 920 - u * 80, 1110, 0.18, t * 8 + 1, dict(look=(-1, 0)))
        return campus(t), fg, 0, 0
    if name == 'exp':
        clip = shape(q([(400, 1150), (680, 1130), (700, 1420), (420, 1440)]), '#a8784a', 3.4) + shape(q([(430, 1180), (660, 1164), (676, 1400), (446, 1414)]), '#fbf3e2', 2.6) + '<rect x="500" y="1140" width="110" height="34" fill="#8a8a8a"/>'
        return lab(t), bust('exp', 540, 860, 0.95, dict(mouth=talk(t), jaw=0.2, brow=0.1, look=(-0.3, 0.2))) + clip, 9, 0
    if name in ('lab_wide', 'lab_end'):
        fg = '<rect x="-1500" y="0" width="1" height="1"/>'
        if name == 'lab_wide': fg += bust('twenty', 790, 930, 0.46, dict(lid=0.5, look=(-0.3, 0.8)))
        else: fg += seated('girl', 860, 960, 0.4, dict(look=(-1, 0), mouth='smile')) if False else ''
        fg += bust('hero', 300 if name == 'lab_wide' else 540, 920, 0.48 if name == 'lab_wide' else 0.55, dict(lid=0.5, look=(0.2, 0.8), mouth='smile' if name == 'lab_end' else 'closed'))
        fg += desk(1180)
        if name == 'lab_wide': fg += pegboard(t, 300, 1310, 0.32, 0.3 + u * 0.05) + pegboard(t, 790, 1320, 0.32, 0.6)
        else: fg += pegboard(t, 540, 1320, 0.4, 0.99) + f'<circle cx="540" cy="1320" r="300" fill="url(#bok)" opacity=".5"/>'
        return lab(t), fg, 3, 0
    if name == 'spools': return spools(t, u), '', 0, 0
    if name == 'focus':
        back = lab(t) + bust('hero', 560, 860, 0.7, dict(lid=0.45, look=(0, 0.9), mouth='closed', tilt=8)) + desk(1260)
        front = pegboard(t, 540, 1520, 1.15, 0.7)
        k = ease(u * 1.4)
        return back, front, 0.5 + 10 * (1 - k), 12 * k
    if name == 'exp_ask':
        return lab(t, door=True), bust('exp', 540, 860, 0.95, dict(mouth=talk(t), jaw=0.3, brow=0.5, look=(-0.6, 0)), arm=eo(u * 2.5) * 0.8), 9, 0
    if name == 'door_girl':
        return lab(t, door=True), seated('girl', 380, 900, 0.5, dict(look=(0.8, 0), mouth='small')) + '<rect x="-1500" y="1300" width="5000" height="800" fill="#5a6a58"/>' + ink([(-1500, 1300), (3500, 1300)], 4), 2, 0
    if name == 'girl_close':
        return lab(t, door=True), bust('girl', 540, 900, 1.0, dict(look=(0.5, -0.3), mouth='smile', brow=0.4)), 11, 0
    if name == 'hero_lie':
        return lab(t, door=True), bust('hero', 540, 900, 1.0, dict(mouth=talk(t), jaw=0.3, brow=0.6, sweat=1, look=(-0.6, 0), blush=0.2)), 11, 0
    if name == 'bill20': return cashdesk(t, '20', u), '', 0, 0
    if name == 'twenty_close':
        return lab(t), bust('twenty', 540, 900, 1.0, dict(mouth='smile', brow=0.3, look=(0.3, 0.6))) + desk(1440), 10, 0
    if name == 'bill1': return cashdesk(t, '1', u), '', 0, 0
    if name == 'hero_one':
        return lab(t), bust('hero', 540, 900, 0.85, dict(mouth='small', brow=-0.4, look=(0, 1), lid=0.2)) + desk(1300) + bill('1', 540, 1420, 0.5, 4), 8, 0
    if name == 'scale_paper': return scale_paper(t), '', 0, 0
    if name == 'twenty_rate':
        return lab(t), bust('twenty', 540, 900, 1.0, dict(mouth='closed', lid=0.5, brow=-0.2, look=(0, 1))) + desk(1440), 10, 0
    if name == 'scale_mark20': return scale_paper(t, -0.05, eo(u * 1.6)), '', 0, 0
    if name == 'stat20': return statboard(t, '−0.05', -0.05, '$20 GROUP', 'basically boring', '#ff7a5a', u), '', 0, 0
    if name == 'hero_rate':
        return lab(t), bust('hero', 540, 900, 1.0, dict(mouth='smile', blush=0.2, look=(0.2, 0.8), brow=0.2)) + desk(1440), 10, 0
    if name == 'scale_mark1': return scale_paper(t, 1.35, eo(u * 1.6)), '', 0, 0
    if name == 'stat1': return statboard(t, '+1.35', 1.35, '$1 GROUP', 'enjoyable!', '#f2c230', u), '', 0, 0
    if name == 'bill1b': return woodbg() + bill('1', 540, 860, 1.3, -8 + u * 10) + f'<circle cx="540" cy="860" r="500" fill="url(#bok)" opacity=".35"/>', '', 0, 0
    if name == 'split':
        fg = bust('twenty', 290, 920, 0.6, dict(mouth='smile', look=(0.5, 0), brow=0.2)) + bust('hero', 790, 920, 0.6, dict(mouth='small', look=(-0.5, 0), brow=0.6, sweat=1))
        fg += desk(1300) + bill('20', 290, 1420, 0.38, -6) + bill('1', 790, 1420, 0.38, 5)
        return lab(t), fg, 8, 0
    if name == 'hero_sweat':
        return lab(t), bust('hero', 540, 900, 1.0, dict(mouth='small', brow=0.9, sweat=1, look=(-0.8 + math.sin(t * 6) * 0.3, 0.2), shock=0.3)), 11, 0
    if name == 'eyes':
        return lab(t), bust('hero', 540, 900, 1.0, dict(look=(0, 0), lid=0.15 * eo(u * 2), brow=0.2)), 12, 0
    if name == 'hero_happy':
        return lab(t), f'<circle cx="540" cy="880" r="520" fill="url(#bok)" opacity=".6"/>' + bust('hero', 540, 900, 1.0, dict(mouth='smile', blush=0.25, look=(0.3, -0.3), brow=0.4)) + desk(1440), 10, 0
    if name == 'hero_cam':
        return lab(t), bust('hero', 540, 900, 1.0, dict(mouth='small', look=(0, 0), brow=0.3)) + desk(1440), 11, 0
    if name == 'end':
        return lab(t), bust('hero', 540, 900, 1.0, dict(mouth='smile', look=(0, 0), brow=0.5, tilt=4)) + desk(1440), 11, 0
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
