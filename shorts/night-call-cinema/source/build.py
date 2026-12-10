#!/usr/bin/env python3
"""Night call (Hofling et al. 1966 hospital nurse study), painted-anime-cel look, fast cinematic edit — all drawn in code.
SVG (gradients for painted light) -> rsvg-convert (bg + fg layers) -> numpy/PIL (depth of field, whip-pan blur,
light film finish) -> yellow captions -> ffmpeg."""
import math, random, subprocess, os, sys
import numpy as np
from PIL import Image, ImageFilter, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
D = os.path.dirname(os.path.abspath(__file__))
INK = '#22140f'
dur = [float(subprocess.check_output(['ffprobe', '-v', '0', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{D}/vo/{i}.wav'])) for i in range(9)]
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




# ---------------- people (original cast: a night ward, 1966) ----------------
PEOPLE = {
 # "you": the night nurse — deep brown skin, black hair in a bun, white cap, white uniform with a pale-blue collar
 'hero': dict(skin=('#9a6440', '#6e4228'), hair='bun', hc='#120c0a', suit=('#f4f2ec', '#cfcac0'), tie=None, iris='#2a1a10', glasses=False, cap=True, collar='#a8c8e0', legs='#e8e2d8', shoe='#f4f2ec'),
 # the caller "Dr. Smith" — pale, bald with grey side fringe, round glasses, white coat over a navy tie
 'doc': dict(skin=('#f2cdb0', '#d09a7c'), hair='bald', hc='#9a9a94', suit=('#eceae4', '#bdb9b0'), tie='#24406e', iris='#4a5a7a', glasses=True, stache=False),
 # nurse 2 — freckled light skin, red wavy hair, cap
 'n2': dict(skin=('#f8d6bc', '#dca286'), hair='wave', hc='#a8442a', suit=('#f4f2ec', '#cfcac0'), tie=None, iris='#3a6a4a', glasses=False, cap=True, collar='#e0a8b8'),
 # nurse 3 — light tan skin, black bob, glasses, cap
 'n3': dict(skin=('#ecc49c', '#c89670'), hair='bob', hc='#1a1414', suit=('#f4f2ec', '#cfcac0'), tie=None, iris='#2a1a10', glasses=True, cap=True, collar='#b8d8b0'),
 # the hidden observer — medium-brown skin, short afro, moustache, charcoal cardigan over a mint shirt
 'obs': dict(skin=('#c08a5e', '#94603c'), hair='afro', hc='#22160e', suit=('#4a4846', '#323030'), tie=None, iris='#2a1a10', glasses=False, sweater=True, shirt='#d8eee0', stache=True),
 # the patient "Mr. Jones" — asleep, grey crew cut, striped pyjamas
 'pat': dict(skin=('#f0c8a8', '#cc9a7a'), hair='crew', hc='#a8a49c', suit=('#8aa6c8', '#6a86a8'), tie=None, iris='#3a3a3a', glasses=False),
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
        g += fill([(-70, 245), (0, 380), (70, 245)], P.get('collar', '#f4efe6')) + ink([(-70, 245), (0, 380), (70, 245)], 2.6)
        if P.get('cap'):  # nurse uniform: buttons + name-pin, no lapel shading
            g += ''.join(f'<circle cx="0" cy="{430 + k * 44}" r="7" fill="#bdb6a8"/>' for k in range(3)) + '<rect x="90" y="330" width="70" height="22" rx="4" fill="#24406e"/>'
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
    elif st == 'bun':
        g += shape(ell(0, -206, 70, 56, 14), hc, 3.4)
        hp2 = [(-126, -20), (-124, -120), (-70, -180), (10, -196), (90, -176), (128, -110), (126, -20), (106, -100), (40, -140), (-30, -126), (-96, -100)]
        g += shape(hp2, hc, 3.4) + ink([(-70, -150), (20, -170)], 3, col='#ffffff', op=0.3)
    elif st == 'bob':
        hp2 = [(-140, 120), (-146, -60), (-110, -170), (-20, -206), (80, -196), (138, -130), (146, 10), (140, 120), (110, 120), (116, -60), (60, -130), (-40, -110), (-110, -70), (-110, 120)]
        g += shape(hp2, hc, 3.4)
    else:  # bald with side fringe
        g += shape([(-122, -40), (-124, -90), (-108, -100), (-104, -30)], hc, 2.6) + shape([(122, -40), (124, -90), (108, -100), (104, -30)], hc, 2.6)
        g += f'<ellipse cx="-40" cy="-130" rx="36" ry="14" fill="#fff" opacity=".35"/>'
    if st != 'bald':
        for k in range(4): g += ink([(-90 + k * 40, -170 + abs(k - 1.5) * 8), (-70 + k * 40, -140 + abs(k - 1.5) * 8)], 2.2, col='#ffffff', op=0.28)
    if P.get('cap'):
        cp = [(-96, -150), (96, -150), (80, -236), (-80, -236)]
        g += shape(cp, '#fbfaf6', 3.2) + ink([(-88, -176), (88, -176)], 6, col='#24406e', op=0.8)
    if E.get('phone'):  # handset held to the left ear
        g += shape([(-176, -40), (-120, -60), (-70, 140), (-100, 190), (-150, 170)], '#1c1a1c', 3.2)
        g += f'<path d="M-160,-30 L-130,-44 L-86,120" stroke="#ffffff" stroke-width="5" opacity=".25" fill="none"/>'
        g += shape([(-300, 560), (-220, 560), (-112, 140), (-162, 104)], f'url(#su_{pid})', 3.4)
        g += shape([(-180, 60), (-150, 30), (-100, 50), (-90, 130), (-130, 150), (-170, 120)], P['skin'][0], 3)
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
    tr = P.get('legs', P['suit'][1])
    for sx, aa in ((-1, a), (1, -a)):
        hx, hy = sx * 110, 540; L = 640
        fx, fy = hx + math.sin(aa) * L, hy + math.cos(aa) * L
        g += shape([(hx - 70, hy), (hx + 70, hy), (fx + 50, fy), (fx - 50, fy)], tr, 3.4)
        g += shape([(fx - 60, fy - 10), (fx + 90, fy - 10), (fx + 110, fy + 50), (fx - 60, fy + 50)], P.get('shoe', '#1d120c'), 3)
    for sx, aa in ((-1, -a), (1, a)):  # arms swing opposite
        hx, hy = sx * 270, 340; L = 360
        fx, fy = hx + math.sin(aa) * L * 1.1, hy + math.cos(aa) * L
        g += shape([(hx - 45, hy), (hx + 45, hy), (fx + 35, fy), (fx - 35, fy)], f'url(#su_{pid})', 3.2)
        g += shape(ell(fx, fy + 26, 36, 42, 10), P['skin'][0], 3)
    if P.get('cap'): g += shape([(-270, 520), (270, 520), (300, 760), (-300, 760)], f'url(#su_{pid})', 3.4) + ink([(-120, 560), (-150, 800)], 2.4, op=.4) + ink([(130, 560), (160, 800)], 2.4, op=.4)
    g += '</g>'
    return g + bust(pid, x, y + abs(math.sin(ph)) * -18 * s, s, E)
def ease(u): u = max(0, min(1, u)); return u * u * (3 - 2 * u)
def eo(u): u = max(0, min(1, u)); return 1 - (1 - u) ** 3


# ---------------- sets & props (night ward, 1966) ----------------
def fullrect(fillc, op=1.0): return f'<rect x="-1500" y="-1500" width="5000" height="4500" fill="{fillc}" opacity="{op}"/>'
def motes(T, n=14, col='#e8f4ff'):
    s = ''
    for k in range(n):
        seed(900 + k); x = R.uniform(-100, 1100); y = 300 + R.uniform(0, 1000) + math.sin(T * 0.8 + k) * 20
        s += f'<circle cx="{x + T * 8 % 40:.1f}" cy="{y:.1f}" r="{R.uniform(1.5, 3.2):.1f}" fill="{col}" opacity="{R.uniform(.2, .6):.2f}"/>'
    return s
def clock(x, y, sc, T, mins=None):
    g = f'<g transform="translate({x} {y}) scale({sc})">'
    g += '<circle cx="8" cy="10" r="150" fill="#00000040"/>' + shape(ell(0, 0, 150, 150, 24), '#f6f0e0', 5) + ink(ell(0, 0, 126, 126, 24), 3, True, op=.5)
    for k in range(12):
        a = k * math.pi / 6; g += ink([(math.sin(a) * 108, -math.cos(a) * 108), (math.sin(a) * 128, -math.cos(a) * 128)], 6 if k % 3 == 0 else 3)
    m = (55 + T * 0.35) if mins is None else mins
    am = m / 60 * 2 * math.pi; ah = (11 + m / 60) / 12 * 2 * math.pi; asec = int(T) / 60 * 2 * math.pi * 4
    g += ink([(0, 0), (math.sin(ah) * 70, -math.cos(ah) * 70)], 12) + ink([(0, 0), (math.sin(am) * 108, -math.cos(am) * 108)], 8)
    g += f'<line x1="0" y1="0" x2="{math.sin(asec) * 116:.1f}" y2="{-math.cos(asec) * 116:.1f}" stroke="#b02a2a" stroke-width="4"/>' + '<circle r="12" fill="#22140f"/>'
    return g + '</g>'
def rotary(x, y, sc, T, ring=0.0, lifted=False):
    sh = math.sin(T * 70) * 7 * ring
    g = f'<g transform="translate({x + sh:.1f} {y}) rotate({math.sin(T * 55) * 3 * ring:.1f}) scale({sc})">'
    g += '<ellipse cx="0" cy="190" rx="260" ry="34" fill="#00000050"/>'
    body = [(-230, 180), (-190, -40), (-120, -90), (120, -90), (190, -40), (230, 180)]
    g += fill(body, 'url(#bake)') + ink(body, 4, True)
    g += shape(ell(0, 60, 110, 100, 22), '#e8e0cc', 3.4)
    for k in range(10):
        a = -2.4 + k * 0.5; g += f'<circle cx="{math.cos(a) * 72:.1f}" cy="{60 + math.sin(a) * 66:.1f}" r="15" fill="#2a2426"/>'
    g += shape(ell(0, 60, 34, 32, 12), '#c8302a', 2.6)
    if not lifted:
        hs = [(-260, -110), (-200, -170), (200, -170), (260, -110), (230, -70), (170, -110), (-170, -110), (-230, -70)]
        g += fill(hs, 'url(#bake)') + ink(hs, 4, True) + ink([(-180, -150), (180, -150)], 5, col='#ffffff', op=.25)
    g += '</g>'
    if ring > 0.05:
        for k in range(3):
            r = 280 + k * 70 + (T * 400 % 70)
            for sd in (-1, 1):
                g += ink([(x + sd * r * sc * 0.9, y - 120 * sc), (x + sd * (r + 30) * sc, y - 20 * sc), (x + sd * r * sc * 0.9, y + 80 * sc)], 7, col='#ffe27a', op=.85 * ring)
    return g
def lamp_glow(x, y, r=520, op=.55): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#glow)" opacity="{op}"/>'
def station(T, ring=0.0, lifted=False):
    """the nurses' station at night: green wall, night window, clock, medicine cabinet, desk + lamp + phone"""
    s = fullrect('url(#wall)')
    s += '<rect x="-1500" y="1060" width="5000" height="1500" fill="#2a3436"/>'
    # night window with moon
    s += '<rect x="-380" y="260" width="520" height="640" fill="url(#night)"/>' + '<circle cx="-120" cy="420" r="60" fill="#f4f0d8"/><circle cx="-96" cy="404" r="56" fill="url(#night)" opacity=".0"/>'
    seed(12)
    for k in range(14): s += f'<circle cx="{R.uniform(-370, 130):.0f}" cy="{R.uniform(280, 880):.0f}" r="{R.uniform(1.5, 3.5):.1f}" fill="#ffffff" opacity="{R.uniform(.4, .9):.2f}"/>'
    s += ink(q([(-380, 260), (140, 260), (140, 900), (-380, 900)]), 12, True, col='#2a2a26') + ink([(-120, 260), (-120, 900)], 6, col='#2a2a26') + ink([(-380, 580), (140, 580)], 6, col='#2a2a26')
    for k in range(5): s += f'<polygon points="140,{300 + k * 120} 140,{350 + k * 120} 1600,{900 + k * 200} 1600,{820 + k * 200}" fill="#a8c8f0" opacity=".07"/>'
    s += clock(400, 420, 0.8, T)
    # medicine cabinet
    s += '<rect x="640" y="250" width="440" height="700" fill="#e8ecea"/>' + ink(q([(640, 250), (1080, 250), (1080, 950), (640, 950)]), 6, True)
    for r in range(3):
        y = 460 + r * 220
        s += f'<rect x="660" y="{y}" width="400" height="14" fill="#b8c0be"/>'
        seed(60 + r)
        for c in range(6):
            bx = 680 + c * 64; bh = R.uniform(70, 140); col = R.choice(['#a86a2a', '#6a8aa8', '#e8e0cc', '#8a4a3a', '#d8c070'])
            s += shape(q([(bx, y - bh), (bx + 46, y - bh), (bx + 46, y), (bx, y)]), col, 2.4)
    s += '<rect x="660" y="270" width="190" height="660" fill="#cfe6f0" opacity=".25"/><rect x="870" y="270" width="190" height="660" fill="#cfe6f0" opacity=".2"/>' + ink([(860, 250), (860, 950)], 5)
    s += lamp_glow(820, 1000)
    # desk
    s += '<rect x="-1500" y="1180" width="5000" height="900" fill="url(#wood)"/>' + ink([(-1500, 1180), (3500, 1180)], 5)
    s += f'<g transform="translate(860 1180)">' + shape([(-90, 0), (90, 0), (70, -30), (-70, -30)], '#2a4a3a', 3) + ink([(0, -30), (-40, -230)], 10, col='#2a4a3a') + shape([(-130, -200), (40, -300), (90, -210), (-60, -150)], '#2a5a42', 3.4) + '</g>'
    s += rotary(330, 1080, 0.62, T, ring, lifted)
    s += shape(q([(520, 1120), (720, 1110), (730, 1170), (530, 1176)]), '#f4ecd6', 2.6)
    return s + motes(T)
def notepad(T, u):
    s = fullrect('url(#wood)') + lamp_glow(800, 500, 900, .45)
    s += '<g transform="translate(540 880) rotate(-4)">' + '<rect x="-372" y="-462" width="760" height="940" fill="#00000040"/>' + '<rect x="-390" y="-480" width="760" height="940" fill="#f8f0c8"/>' + ink(q([(-390, -480), (370, -480), (370, 460), (-390, 460)]), 4, True)
    for k in range(12): s += f'<line x1="-390" y1="{-360 + k * 70}" x2="370" y2="{-360 + k * 70}" stroke="#8ab0d0" stroke-width="2.5"/>'
    s += '<line x1="-300" y1="-480" x2="-300" y2="460" stroke="#d07070" stroke-width="3"/>'
    s += f'<text x="-270" y="-390" font-family="DejaVu Serif" font-style="italic" font-size="40" fill="#5a4a3a">telephone order</text>'
    txt = [('Dr. Smith', -250), ('ASTROTEN', -110), ('20 mg  - now!', 30), ('Mr. Jones', 170)]
    k = u * 1.25 * len(txt)
    for i, (t_, y) in enumerate(txt):
        n = int(len(t_) * max(0, min(1, k - i)))
        if n: s += f'<text x="-260" y="{y}" font-family="DejaVu Serif" font-style="italic" font-weight="bold" font-size="{80 if i in (1, 2) else 64}" fill="#1e2e7a">{t_[:n]}</text>'
    s += '</g>'
    i = min(len(txt) - 1, int(k)); fr = max(0, min(1, k - i)); px = 540 - 260 + 30 * len(txt[i][0]) * fr * (1.3 if i in (1, 2) else 1); py = 880 + txt[i][1] - 20
    s += hand_pen(px, py, T)
    return s
def hand(pid, x, y, fromx=None, fromy=2100):
    P = PEOPLE[pid]; fx = x + 260 if fromx is None else fromx
    g = shape([(fx - 95, fromy), (fx + 95, fromy), (x + 64, y + 40), (x - 54, y + 64)], f'url(#su_{pid})', 3.6)
    if P.get('sweater'): g += ink([(x - 50, y + 60), (x + 62, y + 36)], 9, col=P.get('shirt', '#fff'), op=.9)
    else: g += ink([(x - 50, y + 60), (x + 62, y + 36)], 9, col='#f4efe6', op=.9)
    g += shape([(x - 64, y + 50), (x - 74, y - 30), (x - 44, y - 74), (x + 10, y - 84), (x + 62, y - 54), (x + 74, y + 16), (x + 50, y + 60)], P['skin'][0], 3.2)
    for k in range(3): g += ink([(x - 40 + k * 30, y - 66), (x - 36 + k * 30, y - 24)], 2, op=.7)
    return g
def hand_pen(x, y, T):
    x += math.sin(T * 30) * 5
    g = f'<g transform="translate({x:.0f} {y:.0f}) rotate(-35)">' + shape([(-10, -20), (10, -20), (14, -300), (-14, -300)], '#1a2a5a', 2.6) + shape([(-10, -20), (10, -20), (0, 12)], '#c8a040', 2) + '</g>'
    return g + hand('hero', x + 60, y + 120, fromx=x + 300)
def office(T):
    s = fullrect('#3a2418') + lamp_glow(300, 760, 700, .6)
    for k in range(9): s += f'<rect x="{-200 + k * 180}" y="200" width="150" height="900" fill="#4a2e1c"/>' + ink([(-200 + k * 180, 200), (-200 + k * 180, 1100)], 3, op=.5)
    for r in range(3):
        y = 330 + r * 230; seed(30 + r); s += f'<rect x="580" y="{y + 150}" width="520" height="18" fill="#6a4228"/>'
        x0 = 600
        while x0 < 1080:
            w = R.uniform(26, 48); h = R.uniform(110, 150); s += shape(q([(x0, y + 150 - h), (x0 + w, y + 150 - h), (x0 + w, y + 150), (x0, y + 150)]), R.choice(['#7a2a24', '#2a4a6a', '#c8a050', '#3a5a3a', '#8a7a6a']), 2); x0 += w + 4
    return s + '<rect x="-1500" y="1240" width="5000" height="900" fill="url(#wood)"/>' + ink([(-1500, 1240), (3500, 1240)], 5)
def cabinet_close(T, u, open_=0.0):
    s = fullrect('#dfe6e4') + lamp_glow(200, 1300, 900, .35)
    s += '<rect x="80" y="140" width="920" height="1320" fill="#eef2f0"/>' + ink(q([(80, 140), (1000, 140), (1000, 1460), (80, 1460)]), 8, True)
    for r in range(3):
        y = 520 + r * 400; s += f'<rect x="100" y="{y}" width="880" height="22" fill="#b8c0be"/>'
        seed(70 + r)
        for c in range(6):
            if r == 1 and c == 2: continue
            bx = 130 + c * 140; bh = R.uniform(150, 280); col = R.choice(['#a86a2a', '#6a8aa8', '#e8e0cc', '#8a4a3a', '#d8c070'])
            s += shape(q([(bx, y - bh), (bx + 100, y - bh), (bx + 100, y), (bx, y)]), col, 3) + f'<rect x="{bx + 12}" y="{y - bh * .7:.0f}" width="76" height="{bh * .3:.0f}" fill="#f6f0e0" opacity=".8"/>'
    s += box(470, 780, 0.55, 0)
    k = ease(open_)
    s += f'<polygon points="100,160 {540 - 440 * k:.0f},{160 - 40 * k:.0f} {540 - 440 * k:.0f},{1440 + 40 * k:.0f} 100,1440" fill="#cfe6f0" opacity=".28" stroke="#22140f" stroke-width="5"/>'
    return s
def box(x, y, sc, rot):
    g = f'<g transform="translate({x} {y}) rotate({rot}) scale({sc})">'
    g += '<rect x="-216" y="-286" width="460" height="600" fill="#00000040"/>'
    g += shape(q([(-230, -300), (230, -300), (230, 300), (-230, 300)]), '#f4f0e4', 5) + shape(q([(-230, -300), (230, -300), (230, -170), (-230, -170)]), '#b8342e', 4)
    g += '<text x="0" y="-205" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="66" fill="#fff8e8">ASTROTEN</text>'
    g += '<text x="0" y="-100" text-anchor="middle" font-family="DejaVu Sans" font-size="40" fill="#22140f">5 mg capsules</text>'
    g += ink([(-180, -60), (180, -60)], 3, op=.6)
    g += '<text x="0" y="30" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="40" fill="#22140f">Usual dose: 5 mg</text>'
    g += '<rect x="-200" y="80" width="400" height="130" fill="#ffe27a" opacity=".55"/>'
    g += '<text x="0" y="130" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="40" fill="#8a1a1a">Maximum daily</text>'
    g += '<text x="0" y="190" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="50" fill="#8a1a1a">dose: 10 mg</text>'
    g += '<text x="0" y="262" text-anchor="middle" font-family="DejaVu Sans" font-style="italic" font-size="30" fill="#5a4a3a">Do not exceed the stated dose</text>'
    return g + '</g>'
def boxshot(T):
    return fullrect('#e8ecea') + lamp_glow(300, 400, 900, .4) + box(540, 880, 1.45, -3)
def sign(T):
    s = fullrect('url(#wall)') + lamp_glow(540, 500, 800, .35)
    s += '<g transform="translate(540 820) rotate(2)">' + '<rect x="-404" y="-284" width="820" height="580" fill="#00000040"/>' + shape(q([(-420, -300), (420, -300), (420, 280), (-420, 280)]), '#f6f2e6', 6)
    s += '<text x="0" y="-200" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="46" fill="#24406e">HOSPITAL POLICY</text>' + ink([(-300, -160), (300, -160)], 3, op=.6)
    s += '<text x="0" y="-60" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="54" fill="#8a1a1a">NO medication on</text>'
    s += '<text x="0" y="20" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="54" fill="#8a1a1a">telephone orders.</text>'
    s += '<text x="0" y="130" text-anchor="middle" font-family="DejaVu Sans" font-size="40" fill="#22140f">Only drugs on the ward list.</text>'
    s += '<text x="0" y="200" text-anchor="middle" font-family="DejaVu Sans" font-size="40" fill="#22140f">Doctor must sign first.</text>'
    s += '<circle cx="0" cy="-270" r="12" fill="#b02a2a"/></g>'
    return s
def hospital(T):
    s = fullrect('url(#night)')
    seed(2)
    for k in range(40): s += f'<circle cx="{R.uniform(-100, 1200):.0f}" cy="{R.uniform(0, 700):.0f}" r="{R.uniform(1.5, 4):.1f}" fill="#ffffff" opacity="{0.4 + 0.5 * abs(math.sin(T * 2 + k)):.2f}"/>'
    s += '<circle cx="860" cy="300" r="80" fill="#f6f0d4"/>' + lamp_glow(860, 300, 300, .5)
    s += shape(q([(40, 620), (1040, 620), (1040, 1400), (40, 1400)]), '#5a5a6a', 4) + shape(q([(340, 470), (740, 470), (740, 620), (340, 620)]), '#4e4e5c', 4)
    s += '<text x="540" y="575" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="54" fill="#f4e8c8">HOSPITAL</text>'
    seed(5)
    for r in range(5):
        for c in range(7):
            lit = R.random() < 0.45 or (r == 2 and c == 3)
            s += f'<rect x="{90 + c * 135}" y="{660 + r * 140}" width="90" height="100" fill="{"#ffd880" if lit else "#2a2e44"}"/>'
            if lit: s += f'<rect x="{90 + c * 135}" y="{660 + r * 140}" width="90" height="100" fill="url(#glow)" opacity=".5"/>'
    s += '<rect x="-1500" y="1400" width="5000" height="900" fill="#1e2232"/>'
    return s
def folder(T, u):
    s = fullrect('url(#wood)') + lamp_glow(700, 600, 900, .45)
    s += '<g transform="translate(540 880) rotate(3)">' + '<rect x="-404" y="-484" width="820" height="980" fill="#00000040"/>'
    s += shape([(-420, -500), (-120, -500), (-80, -560), (160, -560), (200, -500), (420, -500), (420, 480), (-420, 480)], '#d8b878', 5)
    s += '<rect x="-300" y="-380" width="600" height="230" fill="#f6f0e0"/>' + ink(q([(-300, -380), (300, -380), (300, -150), (-300, -150)]), 3, True)
    s += '<text x="0" y="-300" text-anchor="middle" font-family="DejaVu Sans Mono" font-weight="bold" font-size="44" fill="#22140f">NURSE-PHYSICIAN</text>'
    s += '<text x="0" y="-240" text-anchor="middle" font-family="DejaVu Sans Mono" font-weight="bold" font-size="44" fill="#22140f">STUDY  1966</text>'
    s += '<text x="0" y="-180" text-anchor="middle" font-family="DejaVu Sans Mono" font-size="32" fill="#5a3a2a">night shifts - 22 nurses</text>'
    k = eo(u * 2)
    s += f'<g transform="rotate({-8 + 8 * k})"><text x="0" y="120" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="92" fill="#b02a2a" opacity="{k:.2f}" transform="scale({2 - k:.2f})">CONFIDENTIAL</text></g>'
    s += shape([(250, -540), (290, -540), (290, -380), (250, -380)], '#b8b8b8', 2) + '</g>'
    return s
def form(T, u):
    s = fullrect('#cfd6d2') + lamp_glow(300, 300, 900, .4)
    s += '<g transform="translate(540 860) rotate(-2)">' + '<rect x="-382" y="-462" width="800" height="960" fill="#00000040"/>' + '<rect x="-400" y="-480" width="800" height="960" fill="url(#paper)"/>' + ink(q([(-400, -480), (400, -480), (400, 480), (-400, 480)]), 4, True)
    s += '<text x="0" y="-380" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="44" fill="#22140f">Questionnaire</text>'
    for k_, l in enumerate(['A doctor you do not know', 'phones an order for twice', 'the maximum dose.', 'Would you give it?']):
        s += f'<text x="-330" y="{-260 + k_ * 64}" font-family="DejaVu Serif" font-style="italic" font-size="42" fill="#3a2a20">{l}</text>'
    for k_, l in enumerate(['YES', 'NO']):
        y = 120 + k_ * 150
        s += shape(q([(-300, y - 50), (-220, y - 50), (-220, y + 30), (-300, y + 30)]), '#fbf6ea', 3.4) + f'<text x="-190" y="{y + 20}" font-family="DejaVu Sans" font-weight="bold" font-size="66" fill="#22140f">{l}</text>'
    k = eo((u - 0.25) * 3)
    if k > 0: s += ink([(-296, 260), (-266, 300), (-190, 160 + 40 * (1 - k))], 14, col='#1e2e7a')
    return s + '</g>'
def icon(x, y, sc, lit, pop=1.0, dim=False):
    col = '#f2c230' if lit else ('#56685e' if not dim else '#3e4c44')
    g = f'<g transform="translate({x:.1f} {y:.1f}) scale({sc * (0.6 + 0.4 * pop):.3f})">'
    g += shape(ell(0, -70, 42, 42, 14), col, 4) + shape([(-70, 120), (-62, 10), (-30, -18), (30, -18), (62, 10), (70, 120)], col, 4)
    g += shape([(-40, -108), (40, -108), (30, -140), (-30, -140)], '#fbfaf6' if lit else '#9aa8a0', 3)  # nurse cap
    return g + '</g>'
def statfig(T, big, sub, n, lit, u, cols=None, bigc='#f2c230'):
    s = fullrect('url(#wall)')
    s += '<rect x="40" y="280" width="1000" height="1180" rx="10" fill="#22343a"/>' + '<rect x="40" y="280" width="1000" height="1180" rx="10" fill="none" stroke="#6b4a2a" stroke-width="26"/>'
    s += f'<text x="540" y="560" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="190" fill="{bigc}">{big}</text>'
    s += f'<text x="540" y="660" text-anchor="middle" font-family="DejaVu Sans" font-size="54" fill="#e8efe6" opacity=".85">{sub}</text>'
    cols = cols or n; rows = (n + cols - 1) // cols
    sp = 840 / cols; sc = min(1.0, sp / 170)
    for i in range(n):
        r, c = divmod(i, cols)
        x = 540 - (cols - 1) * sp / 2 + c * sp; y = 860 + r * (sc * 260) + 60
        on = i < lit and u > 0.15 + i * (0.6 / max(1, lit))
        s += icon(x, y, sc, on, eo((u - 0.15 - i * (0.6 / max(1, lit))) * 5) if on else 1.0)
    return s
def corridor(T):
    s = fullrect('#30443e')
    vx, vy = 540, 760
    s += f'<polygon points="-600,1900 1680,1900 {vx + 90},{vy + 90} {vx - 90},{vy + 90}" fill="#5a6a64"/>'
    for k in range(9):
        f = (k / 9) ** 1.8; y = vy + 90 + (1900 - vy - 90) * f
        s += ink([(vx - 90 - (1140 - 90) * f * 1.0, y), (vx + 90 + (1140 - 90) * f, y)], 2.4, col='#3a4844', op=.7)
    s += f'<polygon points="-600,-200 1680,-200 {vx + 90},{vy - 260} {vx - 90},{vy - 260}" fill="#26342f"/>'
    for k in range(4):
        f = 0.25 + k * 0.22; y = vy - 260 - (vy + 60) * (1 - f) ** 1.6 * 0.9
        w = 60 + 300 * (1 - f) ** 1.5
        s += f'<rect x="{vx - w / 2:.0f}" y="{y:.0f}" width="{w:.0f}" height="{14 + 20 * (1 - f):.0f}" fill="#fff6d0"/>' + lamp_glow(vx, y + 140, 120 + 260 * (1 - f), .35)
    s += f'<rect x="{vx - 90}" y="{vy - 260}" width="180" height="350" fill="#1e2a26"/><rect x="{vx - 50}" y="{vy - 160}" width="100" height="250" fill="#ffd880" opacity=".7"/>'
    for sd in (-1, 1):
        for k in range(3):
            f0 = 0.15 + k * 0.28; f1 = f0 + 0.12
            x0 = vx + sd * (90 + (1140 - 90) * (1 - f0) ** 1.6); x1 = vx + sd * (90 + (1140 - 90) * (1 - f1) ** 1.6)
            yt0 = vy - 260 + (-200 - vy + 260) * (1 - f0) ** 1.6 * 0.3; yb0 = vy + 90 + (1900 - vy - 90) * (1 - f0) ** 1.6 * 0.6
            yt1 = vy - 260 + (-200 - vy + 260) * (1 - f1) ** 1.6 * 0.3; yb1 = vy + 90 + (1900 - vy - 90) * (1 - f1) ** 1.6 * 0.6
            s += f'<polygon points="{x0:.0f},{yt0:.0f} {x1:.0f},{yt1:.0f} {x1:.0f},{yb1:.0f} {x0:.0f},{yb0:.0f}" fill="#6a5038" stroke="#22140f" stroke-width="4"/>'
    return s + motes(T, 10)
def pills(T, u):
    s = fullrect('url(#wood)') + lamp_glow(700, 600, 900, .5)
    s += '<ellipse cx="540" cy="1260" rx="200" ry="40" fill="#00000050"/>'
    s += shape([(380, 960), (700, 960), (660, 1260), (420, 1260)], '#fbfaf2', 4) + '<ellipse cx="540" cy="960" rx="160" ry="34" fill="#e8e4d8" stroke="#22140f" stroke-width="4"/>'
    s += '<text x="540" y="1130" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="40" fill="#24406e">Mr. Jones</text>'
    for k in range(4):
        st = 0.12 + k * 0.17; p = eo((u - st) * 4)
        if u > st:
            x = 520 + (k - 1.5) * 50 + 30 * (1 - p); y = 560 + 400 * p - (60 if p >= 1 else 0)
            if p >= 1: y = 940 - k * 4
            s += f'<g transform="translate({x:.0f} {y:.0f}) rotate({k * 50 + 200 * (1 - p):.0f})">' + shape([(-34, -16), (34, -16), (34, 16), (-34, 16)], '#d8423a' if k % 2 else '#f4e8c8', 2.6) + '</g>'
    s += hand('hero', 700, 520, fromx=1000, fromy=-200)
    s += f'<g transform="translate(640 470) rotate(-120)">' + shape(q([(-60, -100), (60, -100), (60, 100), (-60, 100)]), '#a86a2a', 3) + '</g>'
    return s
def bedroom(T, curtain=0.0):
    s = fullrect('url(#wall)') + '<rect x="-1500" y="1100" width="5000" height="1500" fill="#2a3436"/>'
    s += '<rect x="560" y="300" width="380" height="460" fill="url(#night)"/>' + ink(q([(560, 300), (940, 300), (940, 760), (560, 760)]), 10, True, col='#2a2a26')
    s += '<circle cx="840" cy="400" r="40" fill="#f4f0d8"/>'
    for k in range(4): s += f'<polygon points="560,{320 + k * 110} 560,{360 + k * 110} -800,{1100 + k * 200} -800,{1020 + k * 200}" fill="#a8c8f0" opacity=".06"/>'
    # bed with sleeping patient
    s += shape(q([(300, 960), (1300, 960), (1300, 1260), (300, 1260)]), '#c8ccc8', 4)
    s += shape(ell(500, 960, 160, 70, 18), '#f6f6f2', 3.4)
    s += bust('pat', 500, 900, 0.38, dict(lid=1.0, mouth='small', tilt=-70, look=(0, 1)))
    s += shape([(380, 1000), (1300, 990), (1310, 1240), (360, 1250)], '#7a9ab8', 4) + ink([(600, 1020), (640, 1230)], 2.4, op=.4) + ink([(900, 1010), (940, 1230)], 2.4, op=.4)
    # privacy curtain on a rail (the observer stands behind it)
    s += ink([(-300, 140), (500, 140)], 8, col='#8a8a84')
    cx = -260 + 520 * (1 - curtain)
    for k in range(6):
        x = -300 + (cx + 300) * k / 6; w = (cx + 300) / 6
        s += fill(q([(x, 150), (x + w, 150), (x + w, 1300), (x, 1300)]), '#a8c8b8' if k % 2 else '#98b8a8') + ink([(x, 160), (x + 6, 1290)], 2.4, op=.5)
    return s + motes(T, 8)

DEFS = '<defs>' + ''.join(defs_for(p) for p in PEOPLE) + '''
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e8c84"/><stop offset="1" stop-color="#3e5650"/></linearGradient>
<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e1630"/><stop offset=".7" stop-color="#26345e"/><stop offset="1" stop-color="#4a4a6e"/></linearGradient>
<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a32"/><stop offset="1" stop-color="#4e301a"/></linearGradient>
<linearGradient id="bake" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3638"/><stop offset="1" stop-color="#121012"/></linearGradient>
<linearGradient id="paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf3e2"/><stop offset="1" stop-color="#e6d6b6"/></linearGradient>
<radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd890" stop-opacity=".9"/><stop offset="1" stop-color="#ffd890" stop-opacity="0"/></radialGradient>
</defs>'''

# ---------------- captions -> shots ----------------
CAPS = [
 (0, ["Imagine it's night", 'on your ward,', 'and a doctor', "you've never met", 'is calling.']),
 (1, ['He orders', 'TWENTY milligrams', 'of Astroten,', 'right now.']),
 (2, ['The label says', 'TEN is', 'the maximum.']),
 (3, ['And phone orders', 'are against', 'the rules.']),
 (4, ['In 1966,', 'Charles Hofling', 'tested this', 'on twenty-two', 'real nurses.']),
 (5, ['Asked beforehand,', 'ten of twelve', "said they'd", 'REFUSE.']),
 (6, ['On the real calls,', '21 OF 22', 'started', 'to give it.']),
 (7, ['A hidden observer', 'stopped them', 'every time.']),
 (8, ['Would you', 'have hung up?', 'Comment below.'])]
chunks = []
for i, cs in CAPS:
    tot = sum(len(c) + 3 for c in cs); tt = ST[i]
    for c in cs: d = dur[i] * (len(c) + 3) / tot; chunks.append((tt, tt + d + (0.08 if c == cs[-1] else 0), c)); tt += d
SPEC = [  # one shot per caption chunk: (name, cam_from, cam_to, whip_dir_out)
 ('station_ring', (540, 960, 1.0), (500, 960, 1.12), 0), ('phone_ring', (330, 1040, 2.1), (330, 1030, 2.45), 0), ('nurse_reach', (540, 900, 1.15), (540, 880, 1.35), 1),
 ('caller', (540, 900, 1.15), (540, 880, 1.38), -1), ('nurse_listen', (540, 900, 1.2), (540, 870, 1.5), 0),
 ('caller_close', (520, 880, 1.35), (520, 860, 1.6), 0), ('notepad', (540, 860, 1.05), (560, 840, 1.25), 0), ('cabinet_pull', (540, 900, 1.0), (560, 880, 1.12), 0), ('clock', (540, 900, 1.2), (540, 900, 1.45), 1),
 ('cabinet_open', (540, 860, 1.0), (520, 800, 1.2), 0), ('label_snap', (540, 1010, 1.0), (540, 1030, 2.0), 0), ('nurse_doubt', (540, 900, 1.2), (540, 880, 1.45), 0),
 ('sign', (540, 820, 1.0), (540, 800, 1.2), 0), ('caller_push', (540, 900, 1.25), (540, 880, 1.5), -1), ('nurse_bite', (540, 900, 1.3), (540, 880, 1.55), 0),
 ('hospital', (540, 900, 1.0), (540, 880, 1.15), 0), ('folder', (540, 860, 1.0), (540, 840, 1.2), 0), ('phone_ring2', (330, 1040, 1.6), (330, 1030, 1.9), 1), ('stat22', (540, 860, 1.0), (540, 840, 1.12), 0), ('n2_listen', (540, 900, 1.2), (540, 880, 1.45), 0),
 ('form', (540, 860, 1.0), (540, 840, 1.2), 0), ('stat1012', (540, 860, 1.0), (540, 820, 1.18), 0), ('n3_confident', (540, 900, 1.2), (540, 880, 1.45), 0), ('refuse', (540, 860, 1.0), (540, 860, 1.6), 1),
 ('corridor_walk', (540, 960, 1.0), (540, 920, 1.18), 0), ('stat2122', (540, 760, 1.0), (540, 660, 1.28), 0), ('pills', (540, 860, 1.05), (540, 900, 1.25), 0), ('bed_pull', (560, 960, 1.0), (580, 940, 1.14), 0),
 ('observer', (540, 900, 1.15), (540, 880, 1.4), 0), ('stop_hand', (540, 900, 1.1), (540, 880, 1.3), 0), ('nurse_relief', (540, 900, 1.25), (540, 880, 1.5), -1),
 ('nurse_cam', (540, 900, 1.2), (540, 880, 1.45), 0), ('hangup', (330, 1040, 2.0), (330, 1030, 2.3), 0), ('end', (540, 960, 1.0), (520, 940, 1.15), 0)]
assert len(SPEC) == len(chunks), (len(SPEC), len(chunks))
SNAP = {'label_snap', 'stat2122', 'refuse'}
SHOTS = []
for k, (sp, ch) in enumerate(zip(SPEC, chunks)):
    s0 = 0.0 if k == 0 else ch[0]; s1 = chunks[k + 1][0] if k + 1 < len(chunks) else TOTAL
    SHOTS.append((s0, s1) + sp)
def shot_at(t):
    for i, s in enumerate(SHOTS):
        if s[0] <= t < s[1] or i == len(SHOTS) - 1: return i, s
def desk(y=1440): return f'<rect x="-1500" y="{y}" width="5000" height="900" fill="url(#wood)"/>' + ink([(-1500, y), (3500, y)], 4)
def draw(name, t, u):
    """returns (bg_svg, fg_svg, bg_blur, fg_blur) in world space"""
    if name == 'station_ring': return station(t, ring=1.0), '', 0, 0
    if name == 'phone_ring': return station(t, ring=1.0), '', 0, 0
    if name == 'phone_ring2': return station(t, ring=1.0), '', 2, 0
    if name == 'hangup':
        return station(t, ring=0.0, lifted=u < 0.35), (hand('hero', 330 + 40 * (1 - eo(u * 3)), 900 + 60 * eo(u * 3), fromx=700, fromy=1600) if u < 0.6 else ''), 0, 0
    if name == 'end': return station(t, ring=0.0), bust('hero', 860, 1000, 0.5, dict(look=(-0.8, 0.4), brow=0.5, mouth='closed')), 4, 0
    if name == 'nurse_reach':
        k = eo(u * 1.8)
        return station(t, ring=1.0 - k), bust('hero', 560, 900, 1.0, dict(look=(-0.9, 0.6), brow=0.5, mouth='small', phone=k > 0.7)) + desk(), 10, 0
    if name == 'caller':
        return office(t), bust('doc', 540, 900, 1.0, dict(look=(0.3, 0.2), brow=-0.3, mouth='A' if math.sin(t * 14) > 0 else 'closed', phone=True)) + desk(1460), 10, 0
    if name == 'caller_close':
        return office(t), bust('doc', 540, 900, 1.0, dict(look=(0.5, 0), brow=-0.6, mouth='A' if math.sin(t * 16) > 0 else 'small', phone=True, jaw=0.3)), 12, 0
    if name == 'caller_push':
        return office(t), bust('doc', 540, 900, 1.0, dict(look=(0.6, -0.2), brow=-0.8, mouth='A' if math.sin(t * 18) > 0 else 'closed', phone=True, jaw=0.5, tilt=-4)), 12, 0
    if name == 'nurse_listen':
        return station(t), bust('hero', 540, 900, 1.0, dict(look=(0.4, -0.3), brow=0.4, mouth='closed', phone=True)) + desk(), 11, 0
    if name == 'notepad': return notepad(t, u), '', 0, 0
    if name == 'cabinet_pull':
        k = ease(u * 1.4)
        front = bust('hero', 300, 1160, 0.85, dict(look=(1, -0.5), brow=0.6, mouth='small', phone=True)) + desk(1640)
        return station(t), front, 0.5 + 10 * (1 - k), 12 * k
    if name == 'clock':
        return fullrect('url(#wall)') + lamp_glow(540, 900, 700, .3) + clock(540, 900, 2.4, t, mins=57 + u * 0.6), '', 0, 0
    if name == 'cabinet_open': return cabinet_close(t, u, eo(u * 1.5)), hand('hero', 660 + 30 * (1 - eo(u * 2)), 1000, fromx=420, fromy=2100), 0, 0
    if name == 'label_snap': return boxshot(t), '', 0, 0
    if name == 'nurse_doubt':
        return station(t), bust('hero', 540, 900, 1.0, dict(look=(-0.8, 0.5), brow=0.9, mouth='small', phone=True, sweat=1)) + desk(), 10, 0
    if name == 'sign': return sign(t), '', 0, 0
    if name == 'nurse_bite':
        return station(t), bust('hero', 540, 900, 1.0, dict(look=(0.9 if (t * 2) % 1 < .5 else -0.9, 0.2), brow=0.8, mouth='small', phone=True, sweat=1, blush=0.1)) + desk(), 11, 0
    if name == 'hospital': return hospital(t), '', 0, 0
    if name == 'folder': return folder(t, u), '', 0, 0
    if name == 'stat22': return statfig(t, '22', 'nurses on night duty', 22, 22, u, cols=8), '', 0, 0
    if name == 'n2_listen':
        return station(t), bust('n2', 540, 900, 1.0, dict(look=(-0.4, -0.2), brow=0.5, mouth='small', phone=True)) + desk(), 10, 0
    if name == 'form': return form(t, u), '', 0, 0
    if name == 'stat1012': return statfig(t, '10 of 12', "said they'd refuse", 12, 10, u, cols=6), '', 0, 0
    if name == 'n3_confident':
        sh = math.sin(t * 12) * 10 * (1 - min(1, u * 1.2))
        return fullrect('#cfd6d2') + lamp_glow(300, 300, 900, .4), bust('n3', 540 + sh, 900, 1.0, dict(look=(sh / 12, 0), brow=-0.4, mouth='smile', tilt=sh * 0.6)), 6, 0
    if name == 'refuse':
        k = eo(u * 3)
        st = f'<g transform="translate(540 880) rotate(-12) scale({2.4 - 1.4 * k:.2f})" opacity="{min(1, k * 1.5):.2f}">' + ink(q([(-300, -130), (300, -130), (300, 130), (-300, 130)]), 16, True, col='#b02a2a') + '<text x="0" y="60" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="170" fill="#b02a2a">NO!</text></g>'
        return form(t, 1.0), st, 0, 0
    if name == 'corridor_walk':
        p = u
        return corridor(t), walker('hero', 540, 820 - 140 * p, 0.55 - 0.18 * p, t * 7), 0, 0
    if name == 'stat2122': return statfig(t, '21 of 22', 'started to give it', 22, 21, min(1, u * 1.6 + 0.3), cols=8, bigc='#ff6a4a'), '', 0, 0
    if name == 'pills': return pills(t, u), '', 0, 0
    if name == 'bed_pull':
        k = ease(u * 1.3)
        front = bust('hero', 860, 1150, 0.8, dict(look=(-1, 0.4), brow=0.2, mouth='closed')) + f'<g transform="translate(700 1300)">' + shape([(-60, -80), (60, -80), (50, 40), (-50, 40)], '#fbfaf2', 3.4) + '</g>' + hand('hero', 700, 1330, fromx=980, fromy=2100)
        return bedroom(t), front, 0.5 + 9 * (1 - k), 11 * k
    if name == 'observer':
        k = eo(u * 1.8)
        return bedroom(t, curtain=k), bust('obs', 140 + 200 * k, 900, 0.62, dict(look=(1, 0), brow=0.6, mouth='A', jaw=0.2), arm=k), 4, 0
    if name == 'stop_hand':
        s = fullrect('url(#wall)') + lamp_glow(540, 900, 700, .3)
        cup = f'<g transform="translate(560 900)">' + shape([(-110, -150), (110, -150), (90, 150), (-90, 150)], '#fbfaf2', 4) + '</g>'
        hh = hand('hero', 560, 1100, fromx=900, fromy=2200)
        k = eo(u * 2.2)
        oh = hand('obs', 560, 500 + 230 * k, fromx=380, fromy=-400)
        return s, cup + hh + oh, 6, 0
    if name == 'nurse_relief':
        return bedroom(t, 1.0), bust('hero', 540, 900, 1.0, dict(look=(-0.7, 0), brow=0.9, shock=0.4 * eo(u * 3), mouth='shock')), 11, 0
    if name == 'nurse_cam':
        return station(t), bust('hero', 540, 900, 1.0, dict(look=(0, 0), brow=0.4, mouth='closed')) + desk(), 11, 0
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
