#!/usr/bin/env python3
"""Love on a shaky bridge (Dutton & Aron, 1974) as a fast cinematic code-drawn cartoon.
Built from tools/cinematic/asch_example.py: SVG -> rsvg-convert (bg + fg layers) -> numpy/PIL (DOF, whip pans, film finish) -> Fredoka captions -> ffmpeg."""
import math, random, subprocess, os, sys
import numpy as np
from PIL import Image, ImageFilter, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
D = os.path.dirname(os.path.abspath(__file__))
INK = '#22140f'
NCLIP = 8
dur = [float(subprocess.check_output(['ffprobe', '-v', '0', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{D}/vo/{i}.wav'])) for i in range(NCLIP)]
ST = []; t = 0.2
for d in dur: ST.append(round(t, 3)); t += d + 0.08
TOTAL = round(t + 0.5, 2); NF = int(TOTAL * FPS)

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
def limb(p0, p1, w0, w1, col, lw=3.0):
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]; l = math.hypot(dx, dy) or 1; nx, ny = -dy / l, dx / l
    pts = [(p0[0] + nx * w0, p0[1] + ny * w0), (p1[0] + nx * w1, p1[1] + ny * w1), (p1[0] - nx * w1, p1[1] - ny * w1), (p0[0] - nx * w0, p0[1] - ny * w0)]
    return shape(pts, col, lw, 0.3)
def lerp(a, b, k): return a + (b - a) * k
def defs_for(pid):
    P = PEOPLE[pid]; s1, s2 = P['skin']; j1, j2 = P['suit']
    return (f'<linearGradient id="sk_{pid}" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stop-color="{s1}"/><stop offset="0.55" stop-color="{s1}"/><stop offset="1" stop-color="{s2}"/></linearGradient>'
            f'<linearGradient id="su_{pid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{j1}"/><stop offset="1" stop-color="{j2}"/></linearGradient>')
def bust(pid, x, y, s, E=None, arm=0.0):
    """Painted bust, head centre at (x,y)."""
    P = PEOPLE[pid]; E = E or {}; seed(sum(map(ord, pid)) * 7)
    g = f'<g transform="translate({x:.1f} {y:.1f}) scale({s:.3f})">'
    su = f'url(#su_{pid})'; sk = f'url(#sk_{pid})'
    hc = P['hc']; st = P['hair']
    if st == 'bob':  # hair behind the head
        g += shape([(-150, 140), (-170, -60), (-130, -180), (0, -215), (130, -180), (170, -60), (150, 140), (90, 150), (-90, 150)], hc, 3.2)
    if st == 'bun': g += shape(ell(0, -215, 70, 55, 14), hc, 3.2)
    if st == 'pigtails':
        for sx in (-1, 1):
            g += shape([(sx * 120, -110), (sx * 200, -150), (sx * 250, -60), (sx * 230, 60), (sx * 180, 90), (sx * 150, -20)], hc, 3.2)
            g += shape([(sx * 112, -130), (sx * 150, -170), (sx * 170, -110), (sx * 150, -80)], P.get('ribbon', '#d33'), 2.6)
    if st == 'beehive':
        g += shape([(-135, -60), (-150, -200), (-90, -320), (0, -350), (90, -320), (150, -200), (135, -60)], hc, 3.4)
        g += ink([(-80, -280), (-20, -320)], 3, col='#ffffff', op=0.3)
        for k in range(3): g += ink([(-110 + k * 20, -120 - k * 60), (-40 + k * 30, -240 - k * 30), (60 - k * 10, -230 - k * 30)], 2.6, col='#6a3018', op=0.55)
    tor = [(-330, 560), (-300, 330), (-150, 245), (150, 245), (300, 330), (330, 560)]
    if P.get('hood'):
        g += shape([(-200, 250), (-190, 150), (-120, 110), (120, 110), (190, 150), (200, 250)], P['suit'][1], 3)
    g += fill(tor, su) + ink(tor, 3.6)
    if P.get('tee'):
        g += fill([(-80, 245), (0, 300), (80, 245)], P['skin'][1]) + ink([(-86, 245), (0, 304), (86, 245)], 4)
        if P.get('hood'):
            g += ink([(-40, 300), (-46, 420)], 3, col='#f1e3c4') + ink([(40, 300), (46, 420)], 3, col='#f1e3c4')
            g += shape([(-120, 470), (120, 470), (140, 560), (-140, 560)], P['suit'][1], 2.6)
    if P.get('stripes'):
        for yy_ in (350, 430, 510):
            w0 = 300 + (yy_ - 330) / 230 * 30 - 6; w1 = 300 + (yy_ + 32 - 330) / 230 * 30 - 6
            g += f'<polygon points="{-w0},{yy_} {w0},{yy_} {w1},{yy_ + 32} {-w1},{yy_ + 32}" fill="#fbf3e2" opacity="0.9"/>'
    if not P.get('tee'):
        if P.get('cardigan'):
            g += fill([(-120, 245), (0, 380), (120, 245)], '#f6efe2') + ink([(-120, 245), (0, 380), (120, 245)], 3)
            g += shape([(-150, 245), (-30, 400), (-40, 560), (-150, 560)], su, 3) + shape([(150, 245), (30, 400), (40, 560), (150, 560)], su, 3)
            g += ''.join(f'<circle cx="-48" cy="{430 + k * 50}" r="8" fill="#e9dcc0" stroke="#22140f" stroke-width="2"/>' for k in range(3))
            g += shape(ell(0, 285, 44, 14, 10), '#f3eee6', 2)  # pearl-ish collar pin
        else:
            g += fill([(-70, 245), (0, 380), (70, 245)], '#f4efe6') + ink([(-70, 245), (0, 380), (70, 245)], 2.6)
            if P.get('tie'): g += shape([(-18, 262), (18, 262), (28, 380), (0, 420), (-28, 380)], P['tie'], 2.6)
            g += shape([(-150, 245), (-70, 245), (-20, 420), (-120, 330)], su, 3) + shape([(150, 245), (70, 245), (20, 420), (120, 330)], su, 3)
    if st == 'long':
        g += shape([(-150, 330), (-176, 120), (-176, -60), (-132, -186), (0, -222), (132, -186), (176, -60), (176, 120), (150, 330), (96, 300), (80, 160), (-80, 160), (-96, 300)], hc, 3.2)
        g += ink([(-150, 0), (-156, 200), (-130, 300)], 2.4, col='#ffffff', op=0.25)
    g += ink([(-230, 420), (-200, 520)], 2.4, op=0.5) + ink([(210, 400), (230, 520)], 2.4, op=0.5)
    g += ink([(-310, 520), (-298, 340), (-160, 255)], 6, col='#fff3d6', op=0.45)
    g += fill([(-58, 120), (58, 120), (62, 262), (-62, 262)], P['skin'][1]) + fill([(-58, 150), (58, 150), (40, 200), (-40, 190)], '#00000030')
    for sx in (-1, 1):
        g += shape(ell(sx * 120, 18, 22, 36, 12), P['skin'][0] if sx < 0 else P['skin'][1], 3)
    if P.get('hoops'):
        for sx in (-1, 1): g += ink(ell(sx * 122, 74, 16, 20, 12), 4, True, col='#e0b030')
    jaw = E.get('jaw', 0)
    hp = [(-118, -60), (-114, 40), (-84, 118 + jaw * 10), (-34, 160 + jaw * 25), (34, 160 + jaw * 25), (84, 118 + jaw * 10), (114, 40), (118, -60), (100, -140), (0, -178), (-100, -140)]
    g += fill(hp, sk, 0.4)
    g += fill([(30, -176), (100, -140), (118, -60), (114, 40), (84, 118 + jaw * 10), (34, 160 + jaw * 25), (8, 150), (40, 60), (20, -20), (44, -110)], P['skin'][1], 0.3, 'opacity="0.55"')
    g += ink(hp, 3.4, True)
    g += f'<ellipse cx="-62" cy="58" rx="30" ry="16" fill="#ff6f6f" opacity="{0.2 + E.get("blush", 0)}"/><ellipse cx="62" cy="58" rx="30" ry="16" fill="#ff6f6f" opacity="{0.16 + E.get("blush", 0)}"/>'
    g += ink([(-100, -70), (-108, 20), (-86, 100)], 7, col='#fff4df', op=0.45)
    lx, ly = E.get('look', (0, 0)); shock = E.get('shock', 0); lid = E.get('lid', 0.0)
    for sx in (-1, 1):
        ex, ey = sx * 48, -2
        rx, ry = 30 + shock * 6, 15 + shock * 12
        g += fill(ell(ex, ey, rx, ry, 18), '#fbf7f2', 0.3)
        ir = 14 - shock * 5
        g += f'<circle cx="{ex + lx * 10}" cy="{ey + ly * 6 + 2}" r="{ir}" fill="{P["iris"]}"/><circle cx="{ex + lx * 10}" cy="{ey + ly * 6 + 2}" r="{ir * 0.5}" fill="#120a08"/>'
        g += f'<circle cx="{ex + lx * 10 - 5}" cy="{ey + ly * 6 - 4}" r="4.5" fill="#fff"/>'
        if E.get('glint'): g += f'<circle cx="{ex + lx * 10 + 6}" cy="{ey + ly * 6 + 6}" r="3" fill="#bfe6ff"/>'
        if lid > 0: g += fill([(ex - rx - 4, ey - ry - 6), (ex + rx + 4, ey - ry - 6), (ex + rx + 4, ey - ry + 2 * ry * lid), (ex - rx - 4, ey - ry + 2 * ry * lid)], P['skin'][0], 0.2)
        g += ink([(ex - rx - 2, ey - ry + 2 * ry * lid + 3), (ex - 4, ey - ry + 2 * ry * lid - 3), (ex + rx + 4, ey - ry + 2 * ry * lid + 4)], 5.2)
        g += ink([(ex - rx + 6, ey + ry + 2), (ex + rx - 6, ey + ry + 2)], 1.8, op=0.7)
        if P.get('glasses'): g += ink(ell(ex, ey, 44, 34, 18), 3.2, True, col='#3a2a20')
    if P.get('glasses'): g += ink([(-6, -6), (6, -6)], 3, col='#3a2a20')
    if P.get('cateye'):
        for sx in (-1, 1): g += ink([(sx * 70, -30), (sx * 100, -52)], 5, col='#3a2a20')
    if P.get('freckles'):
        for fx_, fy_ in ((-70, 40), (-56, 50), (-80, 54), (70, 40), (56, 50), (80, 54)): g += f'<circle cx="{fx_}" cy="{fy_}" r="3.2" fill="#a0603a" opacity=".7"/>'
    b = E.get('brow', 0); bs = E.get('browskew', 0)
    for sx in (-1, 1):
        g += ink([(sx * 20, -44 - b * 10 - (bs if sx > 0 else 0)), (sx * 48, -52 - b * 14 - (bs if sx > 0 else 0) * 1.4), (sx * 76, -44 - b * 6)], 7, col=hc if st != 'bald' else '#8a7a6a')
    g += ink([(4, 4), (-6, 58), (10, 64)], 2.8) + fill([(4, 10), (16, 56), (8, 62)], '#00000018', 0.2)
    if P.get('stache'): g += shape([(-40, 82), (0, 74), (40, 82), (30, 94), (0, 88), (-30, 94)], hc, 2)
    m = E.get('mouth', 'closed'); my = 104 + jaw * 14; LC = P.get('lips', INK)
    if m == 'A':
        mo = ell(0, my + 6, 24, 18 + jaw * 14, 16); g += fill(mo, '#5a1e1a') + fill([(-18, my - 6), (18, my - 6), (14, my + 2), (-14, my + 2)], '#f4efe6', 0.2) + fill(ell(0, my + 16 + jaw * 8, 12, 6, 10), '#d8606e', 0.2) + ink(mo, 3, True)
    elif m == 'shock':
        mo = ell(0, my + 14, 18, 26, 16); g += fill(mo, '#5a1e1a') + ink(mo, 3, True)
    elif m == 'smile':
        g += ink([(-34, my), (0, my + 12), (34, my - 2)], 5 if LC != INK else 4, col=LC) + ink([(28, my - 6), (36, my + 2)], 2.4)
    elif m == 'grin':
        mo = [(-40, my - 4), (40, my - 4), (24, my + 22), (-24, my + 22)]; g += fill(mo, '#5a1e1a') + fill([(-36, my - 4), (36, my - 4), (32, my + 4), (-32, my + 4)], '#f4efe6', 0.2) + ink(mo, 3, True)
    elif m == 'small':
        g += ink([(-16, my + 6), (-4, my + 2), (8, my + 6), (18, my + 3)], 4.4 if LC != INK else 3.4, col=LC)
    elif m == 'count':
        mo = ell(0, my + 6, 14, 10 + 6 * abs(math.sin(E.get('tt', 0) * 14)), 12); g += fill(mo, '#5a1e1a') + ink(mo, 2.6, True)
    else:
        g += ink([(-26, my + 4), (0, my + 6), (26, my + 3)], 4.6 if LC != INK else 3.6, col=LC)
    if E.get('sweat'):
        for sx, sy in ((118, -70), (-126, -20)):
            dp = [(sx, sy), (sx + 10, sy + 26), (sx, sy + 34), (sx - 10, sy + 26)]
            g += fill(dp, '#cfe9f6') + ink(dp, 2, True)
    if st == 'messy':
        hp2 = [(-128, -40), (-130, -120), (-90, -186), (-20, -210), (50, -206), (110, -170), (134, -100), (126, -30), (96, -100), (60, -120), (30, -96), (-10, -128), (-50, -96), (-90, -110)]
        g += shape(hp2, hc, 3.4)
    elif st == 'slick':
        g += shape([(-124, -40), (-120, -140), (-40, -196), (60, -194), (124, -130), (122, -50), (100, -120), (-40, -140), (-100, -110)], hc, 3.4) + ink([(-80, -150), (60, -175)], 3, col='#ffffff', op=0.35)
    elif st == 'crew':
        g += shape([(-122, -60), (-118, -140), (-40, -188), (50, -188), (120, -140), (122, -60), (100, -130), (0, -150), (-100, -130)], hc, 3.2)
    elif st == 'wave':
        g += shape([(-126, -30), (-132, -130), (-70, -196), (30, -204), (110, -170), (132, -80), (124, -20), (110, -110), (70, -140), (20, -120), (-30, -150), (-90, -120)], hc, 3.4)
    elif st == 'curly':
        g += fill(ell(0, -120, 130, 80, 16), hc)
        for k in range(11):
            a = math.pi * (0.95 + k * 0.11); cx, cy = 128 * math.cos(a), -95 + 100 * math.sin(a)
            g += shape(ell(cx, cy, 42, 40, 12), hc, 2.6)
    elif st == 'long':
        g += shape([(-134, 20), (-130, -130), (-50, -200), (60, -200), (132, -130), (134, 20), (110, -90), (40, -128), (-30, -100), (-100, -60)], hc, 3.2)
    elif st == 'bob':
        g += shape([(-130, -10), (-126, -130), (-40, -198), (60, -196), (128, -130), (130, -10), (104, -100), (40, -122), (-20, -110), (-90, -96)], hc, 3.2)
    elif st == 'bun':
        g += shape([(-124, -50), (-118, -140), (-40, -190), (50, -190), (120, -140), (124, -50), (96, -126), (0, -146), (-96, -126)], hc, 3.2)
    elif st == 'pigtails':
        g += shape([(-126, -40), (-122, -140), (-40, -196), (50, -196), (122, -140), (126, -40), (90, -110), (40, -96), (0, -120), (-50, -96), (-100, -110)], hc, 3.2)
    elif st == 'beehive':
        g += shape([(-126, -20), (-124, -130), (-40, -196), (60, -194), (128, -120), (128, -20), (104, -96), (20, -130), (-60, -110), (-104, -96)], hc, 3.2)
    elif st == 'side':
        g += shape([(-124, -50), (-122, -150), (-60, -196), (60, -196), (124, -140), (124, -50), (104, -120), (-40, -150), (-70, -120), (-104, -120)], hc, 3.2) + ink([(-70, -190), (-66, -150)], 3, op=.7)
    else:
        g += shape([(-122, -40), (-124, -90), (-108, -100), (-104, -30)], hc, 2.6) + shape([(122, -40), (124, -90), (108, -100), (104, -30)], hc, 2.6)
        g += '<ellipse cx="-40" cy="-130" rx="36" ry="14" fill="#fff" opacity=".35"/>'
    if st not in ('bald', 'curly'):
        for k in range(4): g += ink([(-90 + k * 40, -170 + abs(k - 1.5) * 8), (-70 + k * 40, -140 + abs(k - 1.5) * 8)], 2.2, col='#ffffff', op=0.28)
    if arm > 0:  # raised hand
        ax, ay = -250, 260 - arm * 380
        g += shape([(-300, 400), (-200, 360), (ax + 40, ay + 40), (ax - 40, ay + 30)], su, 3.4)
        hand = [(ax - 46, ay + 20), (ax - 50, ay - 60), (ax - 30, ay - 110), (ax - 6, ay - 116), (ax + 16, ay - 108), (ax + 34, ay - 92), (ax + 46, ay - 40), (ax + 44, ay + 24)]
        g += shape(hand, P['skin'][0], 3.2)
        for k in range(3): g += ink([(ax - 26 + k * 22, ay - 100 + k * 6), (ax - 24 + k * 22, ay - 70)], 2, op=0.8)
    return g + '</g>'


# ---------------- people (original cast) ----------------
PEOPLE = {
 'hero': dict(skin=('#e3b590', '#b98460'), hair='wave', hc='#3a2216', suit=('#5a7fb0', '#3e5f8c'), iris='#4a3020', stache=True),
 'her': dict(skin=('#c58c62', '#99643f'), hair='long', hc='#1e120e', suit=('#d98c3a', '#b0662a'), iris='#3a2214', cardigan=True, hoops=True, lips='#a8323a'),
 'calm': dict(skin=('#7a5038', '#563624'), hair='crew', hc='#151010', suit=('#8a6a3a', '#634a26'), iris='#2a1a10', glasses=True),
 'm2': dict(skin=('#f4d0b0', '#d4a283'), hair='slick', hc='#d9b45a', suit=('#4f7a4a', '#365a33'), tie='#c9a13a', iris='#4a6a8a', freckles=True),
}

# ---------------- sets ----------------
def tree(x, y, h, col='#2f5a3a', dark='#1f3f28'):
    w = h * 0.34
    s = ''
    for k in range(3):
        yy_ = y - h * (0.25 + k * 0.28); ww = w * (1 - k * 0.25)
        s += fill([(x - ww, yy_ + h * 0.3), (x, yy_ - h * 0.18), (x + ww, yy_ + h * 0.3)], col, 1.5)
        s += fill([(x, yy_ - h * 0.18), (x + ww, yy_ + h * 0.3), (x + ww * 0.2, yy_ + h * 0.3)], dark, 1, 'opacity="0.6"')
    s += f'<rect x="{x - 6}" y="{y - h * 0.04}" width="12" height="{h * 0.08}" fill="#4a3020"/>'
    return s
def sky(top='sky'):
    return f'<rect x="-2000" y="-2000" width="5200" height="6000" fill="url(#{top})"/>'
def birds(T):
    s = ''
    for k in range(3):
        x = 200 + k * 140 + T * 30 % 300; y = 300 + k * 40 + math.sin(T * 3 + k) * 8
        s += ink([(x - 18, y), (x - 6, y - 8), (x, y), (x + 6, y - 8), (x + 18, y)], 3, col='#3a3a4a', op=0.7)
    return s
def mist(y, op=0.35):
    return f'<rect x="-2000" y="{y - 80}" width="5200" height="160" fill="#f6efe2" opacity="{op}" filter="url(#soft)"/>'

def canyon_wide(T, dusk=False, figs=True):
    """The suspension bridge strung between two cliffs, river far below."""
    seed(11); s = sky('dusk' if dusk else 'sky') + birds(T)
    # far ridges
    s += fill([(-600, 700), (-100, 560), (300, 640), (540, 600), (800, 650), (1200, 540), (1700, 700), (1700, 1900), (-600, 1900)], '#7d9aa0')
    s += mist(700, 0.4)
    # canyon depths
    s += fill([(200, 720), (540, 720), (880, 720), (800, 1300), (760, 1920), (320, 1920), (280, 1300)], 'url(#gorge)', 0)
    s += fill([(330, 1500), (750, 1500), (720, 1920), (360, 1920)], '#4f8fb0')
    for k in range(9):
        x0 = 360 + R.uniform(0, 300); y0 = 1520 + R.uniform(0, 380)
        s += ink([(x0, y0), (x0 + R.uniform(30, 80), y0 + R.uniform(-6, 6))], 3, col='#ffffff', op=0.8)
    # near cliffs
    L = [(-700, 600), (120, 640), (220, 820), (300, 1100), (340, 1400), (380, 1920), (-700, 1920)]
    s += shape(L, '#3f5a3a', 4) + shape([(1080 - x, y) for x, y in L], '#355033', 4)
    for k in range(6):
        y0 = 800 + k * 180
        s += ink([(200 + k * 20 - 120, y0), (260 + k * 20, y0 + 60)], 3, col='#26381f', op=0.6) + ink([(880 - k * 20 + 120, y0), (820 - k * 20, y0 + 60)], 3, col='#26381f', op=0.6)
    for k in range(9):
        s += tree(-640 + k * 90, 640 + (k % 2) * 10, 220 + (k % 3) * 40)
        s += tree(1720 - k * 90, 640 + (k % 2) * 10, 220 + (k % 3) * 40, '#2a5034')
    # bridge
    bob = math.sin(T * 2.2) * 10
    def yd(x): return 660 + (170 + bob) * (1 - ((x - 540) / 430) ** 2)
    xs = [110 + i * 20 for i in range(44)]
    s += ink([(x, yd(x) - 90) for x in xs], 5, col='#3a2414') + ink([(x, yd(x) - 80) for x in xs], 3, col='#3a2414')
    for x in xs[::2]: s += ink([(x, yd(x) - 88), (x, yd(x))], 2, col='#3a2414', op=0.8)
    s += ink([(x, yd(x)) for x in xs], 14, col='#6b4a2a') + ink([(x, yd(x) + 6) for x in xs], 4, col='#2a1a10')
    for px in (110, 970):
        s += shape([(px - 14, 660), (px + 14, 660), (px + 18, 520), (px - 18, 520)], '#6b4a2a', 3)
    if figs:
        for fx_, col, hcol in ((500, '#4e6fa0', '#3a2216'), (575, '#d98c3a', '#1e120e')):
            fy_ = yd(fx_)
            s += shape([(fx_ - 9, fy_ - 4), (fx_ + 9, fy_ - 4), (fx_ + 7, fy_ - 40), (fx_ - 7, fy_ - 40)], col, 1.6)
            s += shape(ell(fx_, fy_ - 50, 8, 9, 10), '#d9a07a', 1.6) + fill(ell(fx_, fy_ - 56, 8, 5, 8), hcol)
    return s

def bridge_cu(T):
    """Background behind a person standing on the swaying bridge (camera on the deck)."""
    seed(12); s = sky() + birds(T)
    s += fill([(-600, 900), (0, 760), (400, 860), (700, 800), (1100, 760), (1700, 900), (1700, 1900), (-600, 1900)], '#7d9aa0')
    s += mist(900, 0.45)
    for k in range(8):
        s += tree(-520 + k * 70, 1060, 300 + (k % 3) * 60, '#3a6a44') + tree(1600 - k * 70, 1060, 300 + (k % 3) * 60, '#36623f')
    # the deck receding to a far tower, ropes converge
    s += fill([(-500, 1920), (1580, 1920), (600, 1010), (480, 1010)], '#7a5430')
    for k in range(14):
        v = (k / 14) ** 1.8; y = 1010 + v * 910; hw = 60 + v * 980
        s += ink([(540 - hw, y), (540 + hw, y)], 2 + v * 5, col='#3a2414', op=0.8)
    for sx in (-1, 1):
        s += ink([(540 + sx * 70, 960), (540 + sx * 900, 1150)], 6, col='#3a2414') + ink([(540 + sx * 70, 990), (540 + sx * 900, 1260)], 4, col='#3a2414')
        for k in range(6):
            v = k / 6; x = 540 + sx * (80 + v * 800); y0 = 962 + v * 188; s += ink([(x, y0), (x, 1010 + v * 520)], 2.4, col='#3a2414', op=0.7)
    s += shape([(500, 1010), (580, 1010), (575, 900), (505, 900)], '#6b4a2a', 2)
    return s

def creek_cu(T):
    seed(13); s = sky('sunny')
    for k in range(9):
        s += tree(-560 + k * 90, 1080, 420 + (k % 3) * 80, '#4a8a4a', '#2f5f30')
    for k in range(9):
        s += tree(1640 - k * 90, 1080, 420 + (k % 3) * 80, '#4a8a4a', '#2f5f30')
    s += f'<rect x="-2000" y="1080" width="5200" height="900" fill="#6fae6a"/>'
    s += fill([(-2000, 1250), (3200, 1250), (3200, 1400), (-2000, 1400)], '#6fb3cf')
    for k in range(8): s += ink([(-300 + k * 220, 1300 + (k % 2) * 40), (-220 + k * 220, 1300 + (k % 2) * 40)], 3, col='#fff', op=0.8)
    # sturdy rail behind the person
    s += shape([(-2000, 1160), (3200, 1160), (3200, 1190), (-2000, 1190)], '#8a5a32', 3)
    for k in range(7): s += shape([(-300 + k * 280, 1150), (-270 + k * 280, 1150), (-270 + k * 280, 1420), (-300 + k * 280, 1420)], '#7a4e2c', 3)
    return s

def creek_wide(T):
    seed(14); s = sky('sunny')
    s += fill([(-600, 760), (200, 700), (600, 740), (1100, 690), (1700, 760), (1700, 1900), (-600, 1900)], '#8fb39a')
    for k in range(16): s += tree(-500 + k * 140, 900 + (k % 2) * 20, 360 + (k % 4) * 50, '#3f7a44', '#2a5a2e')
    s += f'<rect x="-2000" y="900" width="5200" height="1100" fill="#7fb874"/>'
    s += fill([(-2000, 1140), (3200, 1120), (3200, 1330), (-2000, 1360)], '#6fb3cf')
    seed(15)
    for k in range(10):
        x = R.uniform(-200, 1300); y = R.uniform(1160, 1320); s += ink([(x, y), (x + 60, y)], 3, col='#fff', op=0.8)
    for x, y, r in ((120, 1330, 40), (300, 1180, 28), (820, 1300, 46), (980, 1170, 30)):
        s += shape(ell(x, y, r * 1.4, r, 12), '#9a9a90', 3)
    for fx_, col, hcol in ((470, '#8a6a3a', '#151010'), (590, '#d98c3a', '#1e120e')):
        fy_ = 1080
        s += shape([(fx_ - 16, fy_ - 4), (fx_ + 16, fy_ - 4), (fx_ + 12, fy_ - 70), (fx_ - 12, fy_ - 70)], col, 2)
        s += shape(ell(fx_, fy_ - 88, 14, 16, 10), '#c08a62', 2) + fill(ell(fx_, fy_ - 98, 14, 8, 8), hcol)
    # low solid bridge just above the water
    s += shape([(-300, 1080), (1380, 1080), (1380, 1120), (-300, 1120)], '#8a5a32', 4)
    s += shape([(-300, 990), (1380, 990), (1380, 1006), (-300, 1006)], '#7a4e2c', 3)
    for k in range(9): s += shape([(-260 + k * 200, 990), (-244 + k * 200, 990), (-244 + k * 200, 1180), (-260 + k * 200, 1180)], '#6b4428', 2.4)
    return s

def drop_pov(T, u):
    """Looking straight down between the planks: the river 70 m below."""
    seed(16); s = '<rect x="-2000" y="-2000" width="5200" height="6000" fill="#2f4a3a"/>'
    s += fill([(200, -400), (880, -400), (820, 2400), (260, 2400)], '#4f8fb0')
    for k in range(30):
        x0 = 260 + R.uniform(0, 520); y0 = R.uniform(-200, 2200)
        s += ink([(x0, y0), (x0 + R.uniform(20, 70), y0 + R.uniform(-6, 6))], 3, col='#ffffff', op=0.85)
    for k in range(14):
        s += shape(ell(R.choice([150, 230, 850, 930]) + R.uniform(-60, 60), R.uniform(-300, 2200), 70, 50, 10), '#5a6a5a', 3)
    for k in range(16): s += tree(R.choice([R.uniform(-300, 180), R.uniform(900, 1380)]), R.uniform(-200, 2300), 140, '#2a5034')
    return s
def planks(T):
    s = ''; sway = math.sin(T * 2.2) * 14
    for k in range(-2, 12):
        y = k * 190 + sway
        s += shape([(-200, y), (1280, y), (1280, y + 96), (-200, y + 96)], '#8a5a32', 4)
        s += ink([(-100, y + 50), (300, y + 56)], 2, col='#5a3a1e', op=0.6) + ink([(600, y + 70), (1100, y + 66)], 2, col='#5a3a1e', op=0.6)
    # shoes at the edge of frame
    for sx, col in ((380, '#3a2a20'), (700, '#3a2a20')):
        s += shape([(sx - 70, 1900), (sx - 80, 1660), (sx - 30, 1560), (sx + 30, 1560), (sx + 80, 1660), (sx + 70, 1900)], col, 4)
        s += ink([(sx - 40, 1620), (sx + 40, 1620)], 3, col='#d9c9a0', op=0.8)
    return s

def den(T):
    """Evening desk with the study phone."""
    s = '<rect x="-2000" y="-2000" width="5200" height="6000" fill="url(#den)"/>'
    s += '<rect x="620" y="300" width="420" height="560" fill="url(#dusk)"/>' + '<rect x="620" y="300" width="420" height="560" fill="none" stroke="#5a3a1e" stroke-width="18"/><rect x="822" y="300" width="14" height="560" fill="#5a3a1e"/>'
    s += '<polygon points="620,300 620,860 -200,1500 -200,700" fill="url(#shaft3)"/>'
    s += f'<rect x="-2000" y="1120" width="5200" height="900" fill="url(#wood)"/>' + ink([(-2000, 1120), (3200, 1120)], 4)
    return s
def phone(x, y, s, ring=0.0, T=0.0, col='#d9a441'):
    sh = math.sin(T * 60) * 8 * ring
    g = f'<g transform="translate({x + sh:.1f} {y}) scale({s})">'
    g += f'<ellipse cx="0" cy="150" rx="260" ry="30" fill="#00000033"/>'
    g += shape([(-220, 140), (220, 140), (170, -60), (-170, -60)], col, 4)
    g += shape(ell(0, 50, 105, 80, 20), '#f3ead6', 3)
    for k in range(10):
        a = -2.4 + k * 0.42; g += shape(ell(math.cos(a) * 70, 50 + math.sin(a) * 52, 14, 11, 10), '#8a7a5a', 1.6)
    g += shape(ell(0, 50, 26, 20, 12), col, 2)
    lift = ring * (18 + 14 * math.sin(T * 50))
    g += f'<g transform="translate(0 {-lift:.1f}) rotate({ring * 4 * math.sin(T * 47):.1f})">'
    g += shape([(-250, -70), (-200, -120), (200, -120), (250, -70), (200, -60), (130, -96), (-130, -96), (-200, -60)], col, 4)
    g += shape(ell(-215, -78, 50, 34, 12), col, 3) + shape(ell(215, -78, 50, 34, 12), col, 3) + '</g>'
    if ring > 0:
        for k in range(3):
            r = 300 + k * 50
            for sx in (-1, 1):
                g += ink([(sx * r * math.cos(a), -40 + r * 0.6 * math.sin(a)) for a in (-0.5, -0.2, 0.1)], 9 - k * 2, col='#f2c230', op=0.9 * ring)
    return g + '</g>'
def slip(x, y, rot, s=1.0):
    g = f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">'
    g += '<rect x="-216" y="-112" width="440" height="240" fill="#00000030"/>'
    g += '<rect x="-220" y="-120" width="440" height="240" fill="url(#paper)" stroke="#22140f" stroke-width="5"/>'
    for k in range(4): g += f'<line x1="-200" x2="200" y1="{-60 + k * 50}" y2="{-60 + k * 50}" stroke="#9ab8d8" stroke-width="3"/>'
    g += f'<text x="0" y="-60" text-anchor="middle" font-family="DejaVu Serif" font-style="italic" font-size="40" fill="#22140f">Questions? Call me</text>'
    g += f'<text x="0" y="40" text-anchor="middle" font-family="DejaVu Sans Mono" font-weight="bold" font-size="70" fill="#a8323a">555-0174</text>'
    return g + '</g>'
def hand(x, y, rot, pid, s=1.0, sleeve=True):
    P = PEOPLE[pid]
    g = f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">'
    if sleeve: g += shape([(-90, 120), (90, 120), (110, 520), (-110, 520)], f'url(#su_{pid})', 4)
    g += shape([(-80, 130), (-90, 40), (-60, -40), (-10, -70), (60, -60), (90, 0), (80, 130)], P['skin'][0], 3.6)
    g += shape([(-90, 40), (-150, 0), (-170, -30), (-140, -40), (-70, -10)], P['skin'][0], 3.2)
    for k in range(3): g += ink([(-30 + k * 30, -50 + abs(k - 1) * 6), (-26 + k * 30, -10)], 2.4, op=0.7)
    return g + '</g>'
def clipboard(x, y, rot, s=1.0, written=0.0, T=0.0, title=True):
    g = f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">'
    g += '<rect x="-290" y="-390" width="600" height="800" rx="24" fill="#00000033"/>'
    g += shape([(-300, -400), (300, -400), (300, 400), (-300, 400)], '#9a6a3a', 4)
    g += '<rect x="-260" y="-340" width="520" height="710" fill="url(#paper)" stroke="#22140f" stroke-width="3"/>'
    g += shape([(-90, -430), (90, -430), (90, -350), (-90, -350)], '#b8b8b0', 3)
    if title:
        g += '<text x="0" y="-270" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="36" fill="#22140f">SCENIC ATTRACTIONS</text>'
        g += '<text x="0" y="-228" text-anchor="middle" font-family="DejaVu Sans" font-size="28" fill="#22140f">questionnaire · page 2</text>'
    n = 9; done = written * n
    for k in range(n):
        y0 = -160 + k * 58; g += f'<line x1="-220" x2="220" y1="{y0}" y2="{y0}" stroke="#9ab8d8" stroke-width="3"/>'
        f_ = max(0, min(1, done - k))
        if f_ > 0:
            seed(500 + k); pts = [(-210 + i * 20, y0 - 10 + R.uniform(-6, 6)) for i in range(int(2 + f_ * 20))]
            g += ink(pts, 3.4, col='#1a2a5a')
    if 0 < written < 1:
        k = int(done); f_ = done - k; px = -210 + f_ * 420; py = -160 + k * 58 - 14
        g += f'<g transform="translate({px:.0f} {py:.0f}) rotate(35)">' + shape([(-12, 0), (12, 0), (12, -260), (-12, -260)], '#f2c230', 3) + shape([(-12, 0), (12, 0), (0, 34)], '#f1d2a6', 2.4) + '</g>'
    return g + '</g>'
def picture_card(T, u):
    s = table_bg()
    g = f'<g transform="translate(540 900) rotate({-4 + u * 3:.1f})">'
    g += '<rect x="-366" y="-466" width="740" height="940" fill="#00000040"/>'
    g += '<rect x="-370" y="-470" width="740" height="940" fill="#efe4cc" stroke="#22140f" stroke-width="6"/>'
    g += '<rect x="-320" y="-420" width="640" height="760" fill="#cbb994"/>'
    # a moody sepia picture: a woman by a window, hand to her face
    g += '<rect x="80" y="-360" width="200" height="300" fill="#efe2c0" stroke="#5a4530" stroke-width="8"/>'
    g += fill([(-160, 340), (-180, 40), (-120, -80), (20, -80), (80, 40), (60, 340)], '#6a5238')
    g += fill(ell(-50, -170, 70, 86, 16), '#a88a64') + fill([(-130, -180), (-110, -270), (-20, -280), (30, -220), (20, -120), (-10, -200), (-120, -120)], '#3a2a1e')
    g += fill([(0, -140), (60, -60), (40, -10), (-10, -90)], '#a88a64')
    g += '<text x="0" y="420" text-anchor="middle" font-family="DejaVu Serif" font-style="italic" font-size="44" fill="#22140f">“Write a story about her.”</text>'
    return s + g + '</g>'
def table_bg(col='#9a6436'):
    s = f'<rect x="-2000" y="-2000" width="5200" height="6000" fill="url(#wood)"/>'
    seed(8)
    for k in range(22):
        x = R.uniform(-400, 1500); y = R.uniform(-200, 2100); s += ink([(x, y), (x + R.uniform(80, 260), y + R.uniform(-10, 10))], 2, col='#3a220f', op=0.4)
    return s
def sign(T):
    s = creek_cu(T).replace('#6fb3cf', '#6fae6a')
    s += shape([(250, 1500), (280, 1500), (280, 900), (250, 900)], '#5a3a1e', 3) + shape([(800, 1500), (830, 1500), (830, 900), (800, 900)], '#5a3a1e', 3)
    s += shape([(120, 620), (960, 600), (980, 1000), (100, 1020)], '#8a5a32', 5)
    s += shape([(150, 650), (930, 632), (948, 970), (132, 988)], '#a8743e', 3)
    s += '<g transform="rotate(-1.3 540 800)"><text x="540" y="770" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="104" fill="#3a2414">CAPILANO</text>'
    s += '<text x="540" y="860" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="58" fill="#3a2414">SUSPENSION BRIDGE</text>'
    s += '<text x="540" y="930" text-anchor="middle" font-family="DejaVu Serif" font-size="40" fill="#3a2414">North Vancouver · B.C.</text></g>'
    return s
def stamp(txt, x, y, k, rot=-12, col='#c0392b', size=1.0, box=True):
    if k <= 0: return ''
    sc = size * (1 + 1.6 * (1 - ease(min(1, k * 3))))
    return (f'<g transform="translate({x} {y}) rotate({rot}) scale({sc:.2f})" opacity="{min(1, k * 4):.2f}">'
            + (f'<rect x="-300" y="-80" width="600" height="160" rx="16" fill="none" stroke="{col}" stroke-width="14"/>' if box else '') +
            f'<text y="44" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="120" fill="{col}">{txt}</text></g>')
def mini_phone(x, y, on, T):
    col = '#f2c230' if on else '#b8ad98'
    g = f'<g transform="translate({x} {y})">'
    g += shape([(-48, 34), (48, 34), (36, -8), (-36, -8)], col, 2.6) + shape(ell(0, 10, 20, 14, 10), '#f3ead6', 1.6)
    g += shape([(-52, -14), (-40, -28), (40, -28), (52, -14), (30, -12), (-30, -12)], col, 2.6)
    if on:
        for sx in (-1, 1): g += ink([(sx * 62, -30), (sx * 72, -10), (sx * 62, 10)], 3.4, col='#e05a2a')
    return g + '</g>'
def tally(T, u, n, tot, label, cols):
    s = den(T)
    s += '<rect x="96" y="356" width="900" height="1150" fill="#00000035"/>'
    s += '<rect x="80" y="340" width="920" height="1150" fill="url(#paper)" stroke="#22140f" stroke-width="5"/>'
    s += f'<text x="540" y="450" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="58" fill="#22140f">{label}</text>'
    s += ink([(160, 480), (920, 480)], 4)
    lit = int(min(n, u * 1.6 * n + 0.001))
    rows = (tot + cols - 1) // cols
    for k in range(tot):
        cx = 540 + (k % cols - (cols - 1) / 2) * 140; cy = 600 + (k // cols) * 120
        s += mini_phone(cx, cy, k < lit, T)
    s += f'<text x="540" y="{600 + rows * 120 + 160}" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="190" fill="{"#c0392b" if n > 5 else "#22140f"}">{lit} / {tot}</text>'
    s += f'<text x="540" y="{600 + rows * 120 + 230}" text-anchor="middle" font-family="DejaVu Sans Mono" font-weight="bold" font-size="40" fill="#22140f">MEN WHO CALLED HER</text>'
    return s
def heart(x, y, s, col='#e0483e', op=1.0):
    pts = [(0, 60), (-70, 0), (-80, -50), (-50, -80), (-15, -70), (0, -40), (15, -70), (50, -80), (80, -50), (70, 0)]
    return f'<g transform="translate({x:.1f} {y:.1f}) scale({s:.3f})" opacity="{op:.2f}">' + shape(pts, col, 4) + ink([(-50, -50), (-30, -64)], 6, col='#ffffff', op=0.6) + '</g>'

DEFS = '<defs>' + ''.join(defs_for(p) for p in PEOPLE) + '''
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fa6d0"/><stop offset=".55" stop-color="#cfe0dc"/><stop offset="1" stop-color="#f3d9a6"/></linearGradient>
<linearGradient id="sunny" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8cc4e6"/><stop offset="1" stop-color="#e6f2d8"/></linearGradient>
<linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a4a8a"/><stop offset=".5" stop-color="#e88a5a"/><stop offset="1" stop-color="#f6d08a"/></linearGradient>
<linearGradient id="gorge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d9aa0"/><stop offset=".25" stop-color="#5d7f86"/><stop offset="1" stop-color="#1f3328"/></linearGradient>
<linearGradient id="den" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2b98a"/><stop offset="1" stop-color="#a8723e"/></linearGradient>
<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a6436"/><stop offset="1" stop-color="#5e3a1e"/></linearGradient>
<linearGradient id="paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf3e2"/><stop offset="1" stop-color="#e6d6b6"/></linearGradient>
<linearGradient id="shaft3" x1="1" y1="0" x2="0" y2="0.4"><stop offset="0" stop-color="#ffe2b8" stop-opacity=".5"/><stop offset="1" stop-color="#ffe2b8" stop-opacity="0"/></linearGradient>
<filter id="soft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="30"/></filter>
</defs>'''

# ---------------- captions -> one shot per chunk ----------------
CAPS = [["You're on", 'a swaying bridge,', '70 metres up,', 'and a stranger', 'hands you', 'her NUMBER.'],
        ['In 1974,', 'Dutton and Aron', 'had a woman', 'stop men', 'on the Capilano', 'bridge.'],
        ['She asked for', 'a quick story,', 'then gave them', 'her number.'],
        ['Then she did', 'the same', 'on a LOW,', 'solid bridge.'],
        ['On the safe bridge,', '2 of 16', 'men called her.'],
        ['On the shaky one?', '9 of 18.', 'HALF.'],
        ['Their pounding hearts', 'felt like', 'a CRUSH.'],
        ['Would you', 'have called her?', 'Comment below.']]
chunks = []
for i, cs in enumerate(CAPS):
    tot = sum(len(c) + 4 for c in cs); tt = ST[i]
    for k, c in enumerate(cs):
        d = dur[i] * (len(c) + 4) / tot
        chunks.append([tt, tt + d + (0.08 if k == len(cs) - 1 else 0), c, i]); tt += d
SPEC = [
 [('hero_eyes', (540, 900, 2.4), (540, 890, 2.9), 0, 's'), ('bridge_wide', (540, 900, 1.0), (540, 820, 1.18), 0, 's'), ('drop', (540, 960, 1.0), (540, 960, 1.25), 1, 's'),
  ('her_cu', (540, 960, 1.15), (540, 930, 1.35), 0, 's'), ('slip_give', (540, 960, 1.0), (540, 940, 1.2), 0, 's'), ('hero_blush', (540, 940, 1.2), (540, 900, 1.6), 0, 's')],
 [('sign', (540, 860, 1.0), (540, 820, 1.2), 0, 's'), ('her_mid', (540, 1000, 1.0), (540, 980, 1.15), 0, 's'), ('clip', (540, 900, 1.0), (540, 880, 1.2), -1, 's'),
  ('focus_stop', (540, 1000, 1.0), (540, 990, 1.08), 0, 's'), ('m2_cu', (540, 940, 1.15), (540, 920, 1.35), 0, 's'), ('bridge_wide2', (540, 900, 1.25), (540, 860, 1.05), 1, 's')],
 [('picture', (540, 900, 1.0), (540, 880, 1.2), 0, 's'), ('writing', (540, 900, 1.05), (520, 860, 1.3), 0, 's'), ('her_smile', (540, 940, 1.2), (540, 920, 1.45), 0, 's'),
  ('slip_give2', (540, 960, 1.15), (540, 940, 1.35), 1, 's')],
 [('creek_wide', (540, 1000, 1.0), (540, 1020, 1.15), 0, 's'), ('calm_cu', (540, 940, 1.15), (540, 920, 1.35), 0, 's'), ('creek_low', (540, 1100, 1.5), (540, 1100, 1.75), 0, 's'),
  ('her_low', (540, 960, 1.1), (540, 940, 1.3), 0, 's')],
 [('phone_quiet', (540, 1000, 1.0), (540, 980, 1.2), 0, 's'), ('tally_low', (540, 920, 1.0), (540, 900, 1.12), 0, 's'), ('calm_shrug', (540, 940, 1.2), (540, 930, 1.35), 1, 's')],
 [('phone_ring', (540, 1000, 1.0), (540, 960, 1.3), 0, 'shake'), ('tally_high', (540, 920, 1.0), (540, 900, 1.12), 0, 's'), ('half', (540, 1150, 0.95), (540, 1170, 1.5), 0, 'snap')],
 [('heart', (540, 960, 1.0), (540, 960, 1.25), 0, 'shake'), ('hero_dreamy', (540, 930, 1.2), (540, 910, 1.4), 0, 's'), ('dusk_wide', (540, 900, 1.0), (540, 860, 1.12), 0, 's')],
 [('slip_end', (540, 960, 1.0), (540, 940, 1.3), 0, 's'), ('hero_phone', (540, 940, 1.15), (540, 920, 1.3), 0, 's'), ('end_wide', (540, 900, 1.2), (540, 860, 1.0), 0, 's')],
]
SHOTS = []
k = 0
for i, cs in enumerate(CAPS):
    assert len(SPEC[i]) == len(cs), (i, len(SPEC[i]), len(cs))
    for j, sp in enumerate(SPEC[i]):
        s0 = 0.0 if k == 0 else chunks[k][0]
        s1 = chunks[k + 1][0] if k + 1 < len(chunks) else TOTAL
        SHOTS.append((s0, s1) + sp); k += 1

def ease(u): u = max(0, min(1, u)); return u * u * (3 - 2 * u)
def eo(u): u = max(0, min(1, u)); return 1 - (1 - u) ** 3
def shot_at(t):
    for i, s in enumerate(SHOTS):
        if s[0] <= t < s[1] or i == len(SHOTS) - 1: return i, s
def sw(T, a=2.2): return f'<g transform="rotate({a * math.sin(T * 2.2):.2f} 540 1100)">'

def draw(name, t, u):
    """returns (bg_svg, fg_svg, bg_blur, fg_blur) in world space"""
    if name == 'hero_eyes':
        return sw(t) + bridge_cu(t) + '</g>', sw(t, 1.2) + bust('hero', 540, 900, 1.0, dict(look=(-0.3, 0.7), shock=0.5, brow=0.6, sweat=1, mouth='small')) + '</g>', 10, 0
    if name in ('bridge_wide', 'bridge_wide2'):
        return canyon_wide(t), '', 0, 0
    if name == 'drop':
        return drop_pov(t, u), planks(t), 2, 0
    if name == 'her_cu':
        return sw(t) + bridge_cu(t) + '</g>', sw(t, 1.2) + bust('her', 540, 900, 1.0, dict(mouth='smile', look=(0.2, 0), brow=0.2)) + '</g>', 10, 0
    if name in ('slip_give', 'slip_give2'):
        k2 = eo(u * 1.6)
        fg = hand(lerp(1200, 760, k2), 1280, -60, 'her', 1.0) + slip(lerp(1060, 600, k2), lerp(1100, 1000, k2), lerp(14, -6, k2), 1.15)
        fg += hand(lerp(-200, 260, eo((u - 0.25) * 2)), 1300, 50, 'hero', 1.0)
        return sw(t) + bridge_cu(t) + '</g>', fg, 12, 0
    if name == 'hero_blush':
        return sw(t) + bridge_cu(t) + '</g>', sw(t, 1.2) + bust('hero', 540, 900, 1.0, dict(mouth='grin', blush=0.35 * eo(u * 2), brow=0.5, look=(0.5, 0.2), sweat=1)) + '</g>', 10, 0
    if name == 'sign':
        return sign(t), stamp('1974', 540, 1240, (u - 0.15) * 1.6, -6, '#f2c230', 0.8), 0, 0
    if name == 'her_mid':
        fg = sw(t, 1) + bust('her', 540, 900, 0.85, dict(mouth='smile', look=(-0.5, 0.1), brow=0.3)) + clipboard(760, 1360, 8, 0.6) + '</g>'
        return sw(t) + bridge_cu(t) + '</g>', fg, 8, 0
    if name == 'clip':
        return table_bg(), clipboard(540, 900, -3 + u * 2, 1.15, 0, t), 0, 0
    if name == 'focus_stop':
        back = sw(t) + bridge_cu(t) + bust('m2', 650, 930, 0.55, dict(look=(-0.6, 0), mouth='A' if u > 0.4 else 'small', brow=0.7, shock=0.3)) + '</g>'
        front = bust('her', 140, 1150, 1.3, dict(look=(1, 0), mouth='smile')) + clipboard(420, 1600, 12, 0.7)
        k2 = ease(u * 1.3)
        return back, front, 0.5 + 9 * (1 - k2), 12 * k2
    if name == 'm2_cu':
        return sw(t) + bridge_cu(t) + '</g>', sw(t, 1.2) + bust('m2', 540, 900, 1.0, dict(mouth='A' if math.sin(t * 13) > 0 else 'small', jaw=0.2, look=(-0.6, 0.2), brow=0.6, sweat=1)) + '</g>', 10, 0
    if name == 'picture':
        return picture_card(t, u), '', 0, 0
    if name == 'writing':
        return table_bg(), clipboard(540, 900, 4, 1.15, 0.15 + 0.8 * u, t, title=False), 0, 0
    if name == 'her_smile':
        fg = sw(t, 1.2) + bust('her', 540, 900, 1.0, dict(mouth='smile', look=(0.6, 0.3), brow=0.4, blush=0.1)) + slip(300, 1380, -12, 0.75) + '</g>'
        return sw(t) + bridge_cu(t) + '</g>', fg, 10, 0
    if name == 'creek_wide':
        return creek_wide(t), '', 0, 0
    if name == 'calm_cu':
        return creek_cu(t), bust('calm', 540, 900, 1.0, dict(mouth='smile', look=(-0.4, 0.1), brow=0.1)), 10, 0
    if name == 'creek_low':
        return creek_wide(t), '', 0, 0
    if name == 'her_low':
        fg = bust('her', 540, 900, 0.95, dict(mouth='smile', look=(0.4, 0.2))) + slip(330, 1380, -8, 0.72)
        return creek_cu(t), fg, 10, 0
    if name == 'phone_quiet':
        return den(t), phone(540, 1150, 1.1, 0, t, '#7fa6b8') + '<text x="540" y="1500" text-anchor="middle" font-family="DejaVu Sans Mono" font-weight="bold" font-size="44" fill="#fbf3e2">. . .</text>', 0, 0
    if name == 'tally_low':
        return tally(t, u, 2, 16, 'SOLID LOW BRIDGE', 4), '', 0, 0
    if name == 'calm_shrug':
        return creek_cu(t), bust('calm', 540, 900, 1.0, dict(mouth='closed', look=(0.5, -0.3), brow=-0.2, lid=0.3)), 10, 0
    if name == 'phone_ring':
        return den(t), phone(540, 1150, 1.1, 1.0, t), 0, 0
    if name in ('tally_high', 'half'):
        s = tally(t, 1.0 if name == 'half' else u, 9, 18, 'SWAYING BRIDGE', 6)
        return s, stamp('HALF!', 540, 1400, (u - 0.12) * 1.5, -10, '#c0392b', 0.85) if name == 'half' else '', 0, 0
    if name == 'heart':
        b = 1 + 0.16 * max(0, math.sin(t * 9)) ** 4
        fg = heart(540, 980, 3.2 * b)
        for k2 in range(6):
            a = -math.pi / 2 + (k2 - 2.5) * 0.45
            r0 = 330 * b; fg += ink([(540 + math.cos(a) * r0, 980 + math.sin(a) * r0), (540 + math.cos(a) * (r0 + 80), 980 + math.sin(a) * (r0 + 80))], 9, col='#f2c230')
        bg = sw(t) + bridge_cu(t) + '</g>' + bust('hero', 540, 300, 2.2, dict(mouth='small'))
        return bg, fg, 12, 0
    if name == 'hero_dreamy':
        fg = sw(t, 1.2) + bust('hero', 540, 900, 1.0, dict(mouth='smile', blush=0.4, look=(0.8, -0.3), brow=0.6, lid=0.25)) + '</g>'
        for k2 in range(4):
            v = (u * 0.8 + k2 * 0.25) % 1
            fg += heart(260 + k2 * 180 + math.sin(t * 3 + k2) * 20, 760 - v * 420, 0.5 + 0.2 * (k2 % 2), op=min(1, (1 - v) * 2))
        return sw(t) + bridge_cu(t) + '</g>', fg, 10, 0
    if name in ('dusk_wide', 'end_wide'):
        return canyon_wide(t, dusk=True), '', 0, 0
    if name == 'slip_end':
        return den(t), phone(760, 1180, 0.7, 0, t) + slip(400, 1300, -10, 1.0), 0, 0
    if name == 'hero_phone':
        fg = bust('hero', 540, 900, 1.0, dict(mouth='small', look=(0.6, 0.1), brow=0.7, blush=0.25, sweat=1))
        fg += '<g transform="translate(735 900) rotate(-84) scale(0.62)">' + shape([(-250, -70), (-200, -120), (200, -120), (250, -70), (200, -60), (130, -96), (-130, -96), (-200, -60)], '#d9a441', 4) + '</g>'
        fg += hand(770, 1070, -15, 'hero', 0.75)
        return den(t), fg, 9, 0
    raise ValueError(name)
def cam_at(i, t):
    s = SHOTS[i]; u = (t - s[0]) / max(0.01, s[1] - s[0]); e = s[6]
    k = eo(u * 3.2) if e == 'snap' else ease(u)
    a, b = s[3], s[4]
    c = [a[j] + (b[j] - a[j]) * k for j in range(3)]
    if e == 'shake': c[0] += math.sin(t * 40) * 6; c[1] += math.cos(t * 33) * 8
    return c, u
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
    B = raster(layer(bg, cam)); F = raster(layer(fg, cam))
    if bb > 0.3: B = B.filter(ImageFilter.GaussianBlur(bb))
    if fb > 0.3: F = F.filter(ImageFilter.GaussianBlur(fb))
    img = Image.alpha_composite(B, F).convert('RGB')
    a = np.array(img, dtype=np.float32)
    wp = 0.13; s0, s1 = SHOTS[i][0], SHOTS[i][1]
    dirn = SHOTS[i][5]; prevdir = SHOTS[i - 1][5] if i > 0 else 0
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
    s, e, txt, _ = cur[-1]; col = (255, 226, 26) if (t - s) >= 3 / FPS else (150, 133, 40)
    d = ImageDraw.Draw(img); f = FONT; bw = d.textlength(txt, font=f)
    if bw > 980: f = ImageFont.truetype(f'{D}/fredoka.ttf', int(96 * 980 / bw)); bw = d.textlength(txt, font=f)
    d.text(((W - bw) / 2, 1585 + (96 - f.size) * 0.6), txt, font=f, fill=col, stroke_width=9, stroke_fill=(34, 20, 15))
    return img

if __name__ == '__main__':
    os.makedirs(f'{D}/frames', exist_ok=True)
    print('TOTAL', TOTAL, 'shots', len(SHOTS), 'max shot', round(max(s[1] - s[0] for s in SHOTS), 2))
    if len(sys.argv) > 1 and sys.argv[1] == '--stills':
        ts = [(s[0] + s[1]) / 2 for s in SHOTS]
        ims = [caption(compose(t), t).resize((360, 640)) for t in ts]
        per = 12
        for p in range(0, len(ims), per):
            sheet = Image.new('RGB', (360 * 6, 640 * 2), 'white')
            for k, im in enumerate(ims[p:p + per]): sheet.paste(im, ((k % 6) * 360, (k // 6) * 640))
            sheet.save(f'{D}/stills{p // per}.jpg', quality=85)
        print('stills', len(ims))
    else:
        a, b = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (0, NF)
        for n in range(a, min(b, NF)):
            t = n / FPS; caption(compose(t), t).save(f'{D}/frames/{n:04d}.png')
            if n % 60 == 0: print(n, '/', NF, flush=True)
        print('done', TOTAL, ST)

