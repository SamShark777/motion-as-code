#!/usr/bin/env python3
"""The invisible gorilla (Simons & Chabris, 1999) as a fast cinematic code-drawn cartoon.
Built from tools/cinematic/asch_example.py: SVG (painted light) -> rsvg-convert (bg + fg layers) ->
numpy/PIL (depth of field, whip-pan blur, film finish) -> yellow Fredoka captions -> ffmpeg."""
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

# ---------------- people (original cast) ----------------
PEOPLE = {
 'you': dict(skin=('#9c6a48', '#74472c'), hair='curly', hc='#1e1410', suit=('#4f8a6e', '#33604b'), iris='#2a1a10', glasses=False, tee=True, hood=True, pants='#3a4a66'),
 'w1': dict(skin=('#f6d2b5', '#d9a487'), hair='bob', hc='#e2b85c', suit=('#f6f3ec', '#cfc8ba'), iris='#3d6b8a', tee=True, pants='#3b4a6b'),
 'w2': dict(skin=('#c98d64', '#9c623f'), hair='crew', hc='#1d1512', suit=('#f6f3ec', '#cfc8ba'), iris='#3a2516', glasses=True, tee=True, pants='#55483c'),
 'w3': dict(skin=('#f3c6a2', '#cf9475'), hair='wave', hc='#b4502a', suit=('#f6f3ec', '#cfc8ba'), iris='#3a5a3a', tee=True, pants='#2f3b52'),
 'b1': dict(skin=('#7c5236', '#583620'), hair='curly', hc='#120c0a', suit=('#2c2c33', '#17171b'), iris='#1e120a', tee=True, pants='#6b6f78'),
 'b2': dict(skin=('#eab995', '#bf8866'), hair='slick', hc='#5a3a22', suit=('#2c2c33', '#17171b'), iris='#4a6a8a', tee=True, pants='#7a6a55', stache=True),
 'b3': dict(skin=('#d9a77f', '#aa7553'), hair='bob', hc='#16100e', suit=('#2c2c33', '#17171b'), iris='#2a1a10', glasses=True, tee=True, pants='#4a5a4a'),
 'v1': dict(skin=('#f1c19b', '#c98a6a'), hair='messy', hc='#6b4a2e', suit=('#c0563a', '#8e3a26'), iris='#3d5b75', tee=True),
 'v2': dict(skin=('#a8724e', '#7c4e30'), hair='bun', hc='#140e0c', suit=('#d6a443', '#a8772a'), iris='#2a1a10', tee=True, glasses=True),
 'v3': dict(skin=('#f7d4b8', '#d9a487'), hair='bald', hc='#a89a8a', suit=('#5a6e9a', '#3d4c70'), iris='#4a4a3a', tee=True),
 'v4': dict(skin=('#e8b48f', '#b9805e'), hair='bob', hc='#7a3a1e', suit=('#7a5aa0', '#553d75'), iris='#3a5a3a', tee=True),
 'v5': dict(skin=('#c98d64', '#9c623f'), hair='wave', hc='#2b1d17', suit=('#3e8a8a', '#2a6060'), iris='#2a1a10', tee=True, glasses=True),
}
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
    tor = [(-330, 560), (-300, 330), (-150, 245), (150, 245), (300, 330), (330, 560)]
    if P.get('hood'):
        g += shape([(-200, 250), (-190, 150), (-120, 110), (120, 110), (190, 150), (200, 250)], P['suit'][1], 3)
    g += fill(tor, su) + ink(tor, 3.6)
    if P.get('tee'):
        g += fill([(-80, 245), (0, 300), (80, 245)], P['skin'][1]) + ink([(-86, 245), (0, 304), (86, 245)], 4)
        if P.get('hood'):
            g += ink([(-40, 300), (-46, 420)], 3, col='#f1e3c4') + ink([(40, 300), (46, 420)], 3, col='#f1e3c4')
            g += shape([(-120, 470), (120, 470), (140, 560), (-140, 560)], P['suit'][1], 2.6)
    g += ink([(-230, 420), (-200, 520)], 2.4, op=0.5) + ink([(210, 400), (230, 520)], 2.4, op=0.5)
    g += ink([(-310, 520), (-298, 340), (-160, 255)], 6, col='#fff3d6', op=0.45)
    g += fill([(-58, 120), (58, 120), (62, 262), (-62, 262)], P['skin'][1]) + fill([(-58, 150), (58, 150), (40, 200), (-40, 190)], '#00000030')
    for sx in (-1, 1):
        g += shape(ell(sx * 120, 18, 22, 36, 12), P['skin'][0] if sx < 0 else P['skin'][1], 3)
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
    b = E.get('brow', 0); bs = E.get('browskew', 0)
    for sx in (-1, 1):
        g += ink([(sx * 20, -44 - b * 10 - (bs if sx > 0 else 0)), (sx * 48, -52 - b * 14 - (bs if sx > 0 else 0) * 1.4), (sx * 76, -44 - b * 6)], 7, col=hc if st != 'bald' else '#8a7a6a')
    g += ink([(4, 4), (-6, 58), (10, 64)], 2.8) + fill([(4, 10), (16, 56), (8, 62)], '#00000018', 0.2)
    if P.get('stache'): g += shape([(-40, 82), (0, 74), (40, 82), (30, 94), (0, 88), (-30, 94)], hc, 2)
    m = E.get('mouth', 'closed'); my = 104 + jaw * 14
    if m == 'A':
        mo = ell(0, my + 6, 24, 18 + jaw * 14, 16); g += fill(mo, '#5a1e1a') + fill([(-18, my - 6), (18, my - 6), (14, my + 2), (-14, my + 2)], '#f4efe6', 0.2) + fill(ell(0, my + 16 + jaw * 8, 12, 6, 10), '#d8606e', 0.2) + ink(mo, 3, True)
    elif m == 'shock':
        mo = ell(0, my + 14, 18, 26, 16); g += fill(mo, '#5a1e1a') + ink(mo, 3, True)
    elif m == 'smile':
        g += ink([(-34, my), (0, my + 12), (34, my - 2)], 4) + ink([(28, my - 6), (36, my + 2)], 2.4)
    elif m == 'grin':
        mo = [(-40, my - 4), (40, my - 4), (24, my + 22), (-24, my + 22)]; g += fill(mo, '#5a1e1a') + fill([(-36, my - 4), (36, my - 4), (32, my + 4), (-32, my + 4)], '#f4efe6', 0.2) + ink(mo, 3, True)
    elif m == 'small':
        g += ink([(-16, my + 6), (-4, my + 2), (8, my + 6), (18, my + 3)], 3.4)
    elif m == 'count':
        mo = ell(0, my + 6, 14, 10 + 6 * abs(math.sin(E.get('tt', 0) * 14)), 12); g += fill(mo, '#5a1e1a') + ink(mo, 2.6, True)
    else:
        g += ink([(-26, my + 4), (0, my + 6), (26, my + 3)], 3.6)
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
    elif st == 'bob':
        g += shape([(-130, -10), (-126, -130), (-40, -198), (60, -196), (128, -130), (130, -10), (104, -100), (40, -122), (-20, -110), (-90, -96)], hc, 3.2)
    elif st == 'bun':
        g += shape([(-124, -50), (-118, -140), (-40, -190), (50, -190), (120, -140), (124, -50), (96, -126), (0, -146), (-96, -126)], hc, 3.2)
    else:
        g += shape([(-122, -40), (-124, -90), (-108, -100), (-104, -30)], hc, 2.6) + shape([(122, -40), (124, -90), (108, -100), (104, -30)], hc, 2.6)
        g += '<ellipse cx="-40" cy="-130" rx="36" ry="14" fill="#fff" opacity=".35"/>'
    if st not in ('bald', 'curly'):
        for k in range(4): g += ink([(-90 + k * 40, -170 + abs(k - 1.5) * 8), (-70 + k * 40, -140 + abs(k - 1.5) * 8)], 2.2, col='#ffffff', op=0.28)
    return g + '</g>'

def ballsvg(x, y, r, rot=0):
    g = f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot:.1f})">'
    g += f'<circle r="{r}" fill="#e0732c"/><circle cx="{-r*.3}" cy="{-r*.3}" r="{r*.55}" fill="#f4a060" opacity=".5"/>'
    g += f'<path d="M{-r},0 L{r},0 M0,{-r} L0,{r} M{-r*.7},{-r*.7} Q0,0 {-r*.7},{r*.7} M{r*.7},{-r*.7} Q0,0 {r*.7},{r*.7}" stroke="{INK}" stroke-width="{max(2, r*.07):.1f}" fill="none"/>'
    g += f'<circle r="{r}" fill="none" stroke="{INK}" stroke-width="{max(2.5, r*.09):.1f}"/></g>'
    return g

def person(pid, x, yf, s, pose='ready', d=1, E=None, t=0.0, walk=0.0):
    """Full figure, feet at (x,yf). Local: head centre 0,0; hips 560; feet 1150."""
    P = PEOPLE[pid]; seed(sum(map(ord, pid)))
    g = f'<g transform="translate({x:.1f} {yf - 1150 * s:.1f}) scale({s:.3f})">'
    pc = P.get('pants', '#3a4058'); sw = math.sin(walk) * 60
    for sx in (-1, 1):
        fx = sx * 130 + (sw if sx > 0 else -sw)
        g += limb((sx * 110, 540), (fx, 1100), 88, 70, pc, 3.4)
        g += shape(ell(fx + 30 * sx, 1120, 95, 40, 14), '#f2f0ea', 3.2) + ink([(fx - 50 + 30 * sx, 1132), (fx + 100 + 30 * sx, 1132)], 4, col='#c0392b', op=.8)
    g += bust(pid, 0, 0, 1.0, E)
    sh = P['suit'][0]; skin = P['skin'][0]
    poses = {'ready': ((-200, 640), (200, 640)), 'hold': ((-90, 420), (90, 420)),
             'pass': ((d * 330 - 60, 330), (d * 430, 330)), 'catch': ((d * 280, 140), (d * 380, 210)),
             'bounce': ((-220, 660), (d * 300, 700)), 'clap': ((-60, 300), (60, 300))}
    hands = poses[pose]
    for sx, hnd in zip((-1, 1), hands):
        shp = (sx * 270, 320); elb = ((shp[0] + hnd[0]) / 2 + sx * 40, (shp[1] + hnd[1]) / 2 + 40)
        g += limb(shp, elb, 62, 52, sh, 3.2) + limb(elb, hnd, 46, 40, skin, 3.0)
        g += shape(ell(hnd[0], hnd[1], 46, 46, 12), skin, 3)
    return g + '</g>', [(x + h[0] * s, yf - 1150 * s + h[1] * s) for h in hands]

def gorilla(x, yf, s, pose='walk', t=0.0, d=-1, face=False):
    """Person in a gorilla suit, feet at (x,yf). Local feet at 0, head ~ -1110."""
    seed(77)
    fur, fur2, skin, chest = '#2e2925', '#1b1714', '#5e544c', '#463e38'
    g = f'<g transform="translate({x:.1f} {yf:.1f}) scale({s * (1 if d < 0 else -1):.3f} {s:.3f})">'
    ph = t * 7.0
    sw = math.sin(ph) * (70 if pose == 'walk' else 0)
    bob = abs(math.sin(ph)) * (18 if pose == 'walk' else 0)
    g += f'<g transform="translate(0 {-bob:.1f})">'
    for sx in (-1, 1):
        fx = sx * 150 + (sw if sx > 0 else -sw)
        g += limb((sx * 120, -460), (fx, -40), 110, 90, fur, 3.6)
        g += shape(ell(fx + 20, -20, 120, 45, 14), fur2, 3.4)
    tor = [(-250, -440), (-310, -760), (-230, -980), (230, -980), (310, -760), (250, -440), (120, -380), (-120, -380)]
    g += shape(tor, fur, 4)
    g += fill(ell(0, -730, 165, 150, 18), chest, 1) + ink([(-110, -760), (0, -720), (110, -760)], 3, op=.6)
    for k in range(40):
        a, rr = R.uniform(0, 6.28), R.uniform(0, 1)
        px, py = math.cos(a) * 260 * rr, -690 + math.sin(a) * 260 * rr
        g += ink([(px, py), (px + R.uniform(-14, 14), py + 30)], 2.4, col='#6a5f56', op=.55)
    if pose == 'walk':
        hands = [(-360 - sw * 0.6, -330), (360 + sw * 0.6, -330)]
    elif pose == 'thump':
        k = math.sin(t * 16)
        hands = [(-80, -760 - 40 * max(0, k)), (80, -760 - 40 * max(0, -k))]
    elif pose == 'wave':
        hands = [(-360, -330), (380 + 40 * math.sin(t * 10), -1260)]
    else:
        hands = [(-360, -330), (360, -330)]
    for sx, h in zip((-1, 1), hands):
        shp = (sx * 250, -900); elb = ((shp[0] + h[0]) / 2 + sx * 90, (shp[1] + h[1]) / 2 + 60)
        g += limb(shp, elb, 95, 80, fur, 3.6) + limb(elb, h, 80, 70, fur, 3.4)
        g += shape(ell(h[0], h[1], 75, 66, 14), fur2, 3.4) + ink([(h[0] - 40, h[1] + 20), (h[0] + 40, h[1] + 20)], 2.5, col='#6a5f56', op=.7)
    hy = -1110
    g += shape([(-160, hy + 70), (-170, hy - 40), (-110, hy - 150), (0, hy - 190), (110, hy - 150), (170, hy - 40), (160, hy + 70), (90, hy + 140), (-90, hy + 140)], fur, 4)
    g += fill(ell(0, hy + 20, 115, 105, 18), skin, 0.6) + ink(ell(0, hy + 20, 115, 105, 18), 3, True)
    g += shape([(-120, hy - 30), (-60, hy - 60), (0, hy - 40), (60, hy - 60), (120, hy - 30), (110, hy), (0, hy - 12), (-110, hy)], fur2, 3)
    for sx in (-1, 1):
        g += fill(ell(sx * 46, hy + 12, 22, 16, 12), '#f3eee4', 0.2) + f'<circle cx="{sx * 46 + (4 if face else -6)}" cy="{hy + 14}" r="10" fill="#1a0e08"/><circle cx="{sx * 46 + (0 if face else -10)}" cy="{hy + 10}" r="3.5" fill="#fff"/>'
    g += shape(ell(0, hy + 85, 82, 54, 16), '#7a6d62', 3)
    g += f'<ellipse cx="-22" cy="{hy + 70}" rx="12" ry="8" fill="#1a0e08"/><ellipse cx="22" cy="{hy + 70}" rx="12" ry="8" fill="#1a0e08"/>'
    if pose == 'thump' or face:
        mo = ell(0, hy + 112, 40, 16 + (10 if pose == 'thump' else 0), 14); g += fill(mo, '#3a1410') + fill([(-30, hy + 102), (30, hy + 102), (26, hy + 108), (-26, hy + 108)], '#f4efe6', 0.2) + ink(mo, 2.6, True)
    else:
        g += ink([(-36, hy + 112), (0, hy + 118), (36, hy + 110)], 3.4)
    g += ink([(-140, hy - 60), (-150, hy + 30)], 6, col='#8a7d72', op=.5)
    return g + '</g></g>'

# ---------------- world: the hallway game ----------------
TEAM = {'w1': (180, 1470, .37), 'b1': (360, 1350, .32), 'w2': (560, 1360, .32), 'b2': (760, 1470, .37), 'w3': (930, 1360, .32), 'b3': (640, 1500, .38)}
def hall(T, dark=0.0):
    seed(5); s = ''
    s += '<rect x="-2000" y="-1500" width="6000" height="2700" fill="url(#wall)"/>'
    s += '<rect x="-620" y="300" width="460" height="760" fill="#fff6dd"/>' + ''.join(f'<rect x="{-620 + k * 153}" y="300" width="10" height="760" fill="#6b4a2a"/>' for k in range(4)) + '<rect x="-620" y="680" width="460" height="10" fill="#6b4a2a"/>'
    s += '<polygon points="-160,300 -160,1060 1500,1700 1500,700" fill="url(#shaft)"/>'
    for ex in (240, 820):  # elevator doors
        s += f'<rect x="{ex - 170}" y="420" width="340" height="740" fill="#5b4a3a"/><rect x="{ex - 150}" y="440" width="300" height="720" fill="url(#steel)"/>'
        s += ink([(ex, 440), (ex, 1160)], 4) + ink([(ex - 150, 440), (ex + 150, 440), (ex + 150, 1160)], 3, op=.6)
        s += f'<rect x="{ex - 40}" y="360" width="80" height="34" rx="6" fill="#2a1d14"/><text x="{ex}" y="388" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="26" fill="#ffb347">{3 if ex < 500 else 1}</text>'
    s += '<rect x="440" y="560" width="200" height="140" fill="#f3ead6"/><rect x="440" y="560" width="200" height="140" fill="none" stroke="#6b4a2a" stroke-width="8"/>'
    s += ''.join(ink([(465, 590 + k * 26), (610 - (k % 2) * 40, 590 + k * 26)], 3, op=.5) for k in range(4))
    s += '<rect x="-2000" y="1160" width="6000" height="2000" fill="url(#floor)"/>' + ink([(-2000, 1160), (4000, 1160)], 4)
    for k in range(-8, 16):
        s += ink([(540 + k * 120, 1160), (540 + k * 420, 2600)], 2, col='#6b4a2a', op=.35)
    for yy in (1240, 1360, 1520, 1740, 2040):
        s += ink([(-2000, yy), (4000, yy)], 2, col='#6b4a2a', op=.3)
    for k in range(22):
        seed(900 + k); x = -100 + R.uniform(0, 1300); y = 400 + R.uniform(0, 800) + math.sin(T * 0.8 + k) * 20
        s += f'<circle cx="{x + T * 8 % 40:.1f}" cy="{y:.1f}" r="{R.uniform(1.5, 3.5):.1f}" fill="#fff8e0" opacity="{R.uniform(.3, .8):.2f}"/>'
    return s

def gor_x(T):
    """Global gorilla path in the hallway (None = not in the room)."""
    a, b, c = ST[3], ST[4] + 0.2, ST[4] + 2.7
    if T < a or T > ST[5] + 0.3: return None
    if T < b: return lerp(1350, 560, (T - a) / (b - a)), 'walk'
    if T < c: return 560, 'thump' if T > ST[4] + 1.0 else 'face'
    return lerp(560, -400, (T - c) / (ST[5] + 0.3 - c)), 'walk'

def game(T, gor=None, only=None):
    """Players passing two balls. Returns (svg, balls). gor: (x, pose)."""
    poses = {p: 'ready' for p in TEAM}; dirs = {p: 1 for p in TEAM}
    balls = []
    for team, order, per, rel in (('w', ['w1', 'w2', 'w3'], 0.95, 0.0), ('b', ['b1', 'b3', 'b2'], 1.1, 0.4)):
        ph = T / per + rel; k = int(ph) % 3; u = ph - int(ph)
        a, b = order[k], order[(k + 1) % 3]
        A, B = TEAM[a], TEAM[b]
        pa = (A[0], A[1] - 820 * A[2]); pb = (B[0], B[1] - 820 * B[2])
        if team == 'w':
            x = lerp(pa[0], pb[0], u); y = lerp(pa[1], pb[1], u) - math.sin(math.pi * u) * 160
        else:  # bounce pass
            fy = max(A[1], B[1]) - 40
            if u < 0.5: x = lerp(pa[0], (pa[0] + pb[0]) / 2, u * 2); y = lerp(pa[1], fy, (u * 2) ** 2)
            else: x = lerp((pa[0] + pb[0]) / 2, pb[0], (u - .5) * 2); y = lerp(fy, pb[1], 1 - (1 - (u - .5) * 2) ** 2)
        balls.append((x, y, team, u * 720))
        dirs[a] = 1 if B[0] > A[0] else -1; dirs[b] = 1 if A[0] > B[0] else -1
        if u < 0.25: poses[a] = 'pass' if team == 'w' else 'bounce'
        poses[b] = 'catch' if u > 0.6 else poses[b]
    s = ''
    order = sorted(TEAM, key=lambda p: TEAM[p][1])
    drawn_g = False
    for p in order:
        gy = gor[2] if gor and len(gor) > 2 else 1420
        if gor and not drawn_g and TEAM[p][1] > gy:
            s += gorilla(gor[0], gy, 0.39 * gy / 1420, gor[1], T, face=(gor[1] in ('face', 'wave'))); drawn_g = True
        if only and p not in only: continue
        x, yf, sc = TEAM[p]
        bob = abs(math.sin(T * 6 + x)) * 8
        svg, _ = person(p, x, yf - bob, sc, poses[p], dirs[p], dict(look=(0.6 * dirs[p], 0), mouth='small' if poses[p] != 'catch' else 'A'), T)
        s += svg
    if gor and not drawn_g:
        gy = gor[2] if len(gor) > 2 else 1420
        s += gorilla(gor[0], gy, 0.39 * gy / 1420, gor[1], T, face=(gor[1] in ('face', 'wave')))
    for x, y, team, rot in balls:
        s += ballsvg(x, y, 30, rot)
    return s, balls

def darken(op, cx=None, cy=None, r=260):
    if cx is None: return f'<rect x="-3000" y="-3000" width="8000" height="8000" fill="#0a0812" opacity="{op:.2f}"/>'
    return (f'<mask id="spot"><rect x="-3000" y="-3000" width="8000" height="8000" fill="white"/><circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r}" fill="url(#holeg)"/></mask>'
            f'<rect x="-3000" y="-3000" width="8000" height="8000" fill="#0a0812" opacity="{op:.2f}" mask="url(#spot)"/>')

# ---------------- world: your den ----------------
def den(T, glow=1.0):
    seed(11); s = '<rect x="-2000" y="-1500" width="6000" height="4500" fill="url(#denwall)"/>'
    s += '<rect x="-200" y="300" width="380" height="900" fill="#3a2a22"/>'
    for k in range(5):
        y = 360 + k * 170; s += f'<rect x="-190" y="{y + 140}" width="360" height="14" fill="#5a3e2c"/>'
        for j in range(7):
            seed(40 + k * 7 + j); bw = R.uniform(24, 44); col = R.choice(['#a0453a', '#3e6b8a', '#c9a24a', '#4f7a5a', '#7a5aa0'])
            s += f'<rect x="{-180 + j * 48}" y="{y + 140 - R.uniform(90, 130):.0f}" width="{bw:.0f}" height="200" fill="{col}" opacity=".85"/>'
    s += '<rect x="-200" y="300" width="380" height="900" fill="#000" opacity=".25"/>'
    s += '<ellipse cx="920" cy="520" rx="380" ry="380" fill="url(#lamp)"/>' + ink([(920, 560), (920, 1100)], 10, col='#2a1d14') + shape([(840, 470), (1000, 470), (1040, 580), (800, 580)], '#e9b85a', 3)
    s += f'<rect x="-2000" y="-1500" width="6000" height="4500" fill="url(#tvglow)" opacity="{0.55 * glow:.2f}"/>'
    return s
def backhead(pid, x, y, s):
    P = PEOPLE[pid]; seed(3)
    g = f'<g transform="translate({x} {y}) scale({s})">'
    g += shape([(-360, 600), (-320, 300), (-160, 220), (160, 220), (320, 300), (360, 600)], P['suit'][1], 4)
    g += shape([(-180, 250), (-150, 130), (150, 130), (180, 250)], P['suit'][0], 3)
    g += shape(ell(0, 0, 130, 160, 18), P['hc'], 3.6)
    for k in range(12):
        a = math.pi * (0.9 + k * 0.11); g += shape(ell(128 * math.cos(a), -20 + 150 * math.sin(a) * 0.9, 44, 42, 12), P['hc'], 2.4)
    g += ink([(-120, -80), (-60, -150)], 6, col='#7fb8ff', op=.45)
    return g + '</g>'
def tv(T, x, y, sc, content):
    """CRT TV centred at (x,y); content is hall-world svg mapped into the screen."""
    g = f'<g transform="translate({x} {y}) scale({sc})">'
    g += shape([(-420, -330), (420, -330), (440, 330), (-440, 330)], '#3b3430', 5)
    g += '<clipPath id="tvc"><rect x="-370" y="-280" width="740" height="520" rx="40"/></clipPath>'
    g += f'<g clip-path="url(#tvc)"><g transform="translate(-370 -280) scale({740 / 1080:.4f}) translate(0 -620)">{content}</g>'
    g += '<rect x="-370" y="-280" width="740" height="520" rx="40" fill="url(#crt)"/></g>'
    g += '<rect x="-370" y="-280" width="740" height="520" rx="40" fill="none" stroke="#151110" stroke-width="10"/>'
    g += '<circle cx="380" cy="290" r="10" fill="#e04a3a"/>' + shape([(-260, 330), (260, 330), (300, 420), (-300, 420)], '#2a2421', 3)
    return g + '</g>'

# ---------------- inserts ----------------
def clicker(T, count, press=0.0):
    s = '<rect x="-2000" y="-1500" width="6000" height="4500" fill="url(#denwall)"/><rect x="-2000" y="-1500" width="6000" height="4500" fill="url(#tvglow)" opacity=".6"/>'
    s += shape([(150, 1500), (180, 1100), (320, 980), (760, 980), (900, 1120), (930, 1500)], PEOPLE['you']['skin'][0], 4)
    s += shape([(330, 980), (300, 900), (360, 860), (420, 900), (420, 990)], PEOPLE['you']['skin'][0], 3)
    s += f'<rect x="300" y="560" width="480" height="480" rx="120" fill="url(#steel)" stroke="{INK}" stroke-width="7"/>'
    s += f'<rect x="490" y="{470 + press * 30}" width="100" height="110" rx="14" fill="#9aa3ab" stroke="{INK}" stroke-width="6"/>'
    s += f'<rect x="360" y="700" width="360" height="150" rx="12" fill="#1a1512" stroke="{INK}" stroke-width="6"/>'
    s += f'<text x="540" y="815" text-anchor="middle" font-family="DejaVu Sans Mono" font-weight="bold" font-size="120" fill="#f4efe6">{count:04d}</text>'
    return s
def stopwatch(T, u):
    s = '<rect x="-2000" y="-1500" width="6000" height="4500" fill="#e9c58f"/><rect x="-2000" y="-1500" width="6000" height="4500" fill="url(#shaft2)"/>'
    s += f'<rect x="500" y="420" width="80" height="80" fill="#b7bcc2" stroke="{INK}" stroke-width="6"/>'
    s += shape(ell(540, 900, 380, 380, 40), '#b7bcc2', 6) + shape(ell(540, 900, 330, 330, 40), '#fbf6ea', 4)
    for k in range(60):
        a = k / 60 * 6.283; l = 40 if k % 5 == 0 else 18
        s += ink([(540 + math.sin(a) * 320, 900 - math.cos(a) * 320), (540 + math.sin(a) * (320 - l), 900 - math.cos(a) * (320 - l))], 5 if k % 5 == 0 else 2.4)
    sec = 7.6 + 1.4 * u
    a = sec / 60 * 6.283
    s += f'<path d="M540,900 L540,580 A320,320 0 0 1 {540 + math.sin(a) * 320:.1f},{900 - math.cos(a) * 320:.1f} Z" fill="#f2c230" opacity=".45"/>'
    s += ink([(540, 900), (540 + math.sin(a) * 300, 900 - math.cos(a) * 300)], 9, col='#c0392b') + '<circle cx="540" cy="900" r="20" fill="#22140f"/>'
    s += f'<text x="540" y="1120" text-anchor="middle" font-family="DejaVu Sans Mono" font-weight="bold" font-size="76" fill="{INK}">0:0{int(min(9, sec))}</text>'
    return s
def viewfinder(T):
    s = ''
    for (x, y, dx, dy) in ((120, 420, 1, 1), (960, 420, -1, 1), (120, 1400, 1, -1), (960, 1400, -1, -1)):
        s += f'<path d="M{x},{y + dy * 90} L{x},{y} L{x + dx * 90},{y}" stroke="#fff" stroke-width="10" fill="none"/>'
    if int(T * 2) % 2 == 0: s += '<circle cx="180" cy="500" r="22" fill="#ff3b30"/>'
    s += '<text x="220" y="516" font-family="DejaVu Sans Mono" font-weight="bold" font-size="48" fill="#fff">REC</text>'
    s += '<text x="940" y="1370" text-anchor="end" font-family="DejaVu Sans Mono" font-weight="bold" font-size="54" fill="#fff">1999</text>'
    s += '<text x="140" y="1370" font-family="DejaVu Sans Mono" font-size="40" fill="#fff">SP ▶</text>'
    return s

DEFS = '<defs>' + ''.join(defs_for(p) for p in PEOPLE) + '''
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3c79c"/><stop offset="1" stop-color="#b88a58"/></linearGradient>
<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b98652"/><stop offset="1" stop-color="#7a4e2c"/></linearGradient>
<linearGradient id="steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9ced3"/><stop offset=".5" stop-color="#eef1f3"/><stop offset="1" stop-color="#9aa1a8"/></linearGradient>
<linearGradient id="shaft" x1="0" y1="0" x2="1" y2="0.4"><stop offset="0" stop-color="#fff2c8" stop-opacity=".5"/><stop offset="1" stop-color="#fff2c8" stop-opacity="0"/></linearGradient>
<linearGradient id="shaft2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6dc" stop-opacity=".7"/><stop offset="1" stop-color="#fff6dc" stop-opacity="0"/></linearGradient>
<linearGradient id="denwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3f5e"/><stop offset="1" stop-color="#1e2236"/></linearGradient>
<radialGradient id="tvglow" cx=".5" cy=".42" r=".55"><stop offset="0" stop-color="#8fd0ff" stop-opacity=".55"/><stop offset="1" stop-color="#8fd0ff" stop-opacity="0"/></radialGradient>
<radialGradient id="lamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd38a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd38a" stop-opacity="0"/></radialGradient>
<radialGradient id="crt" cx=".5" cy=".5" r=".7"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>
<radialGradient id="holeg" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient>
</defs>'''

# ---------------- captions -> one shot per chunk ----------------
CAPS = [['Imagine', 'a gorilla', 'walks past you…', 'and you never', 'even see it.'],
        ['1999.', 'Psychologists', 'at Harvard', 'film students', 'passing basketballs.'],
        ['One job:', 'count the passes', 'by the team', 'in WHITE.'],
        ['Then someone', 'in a gorilla suit', 'walks into', 'the middle', 'of the game.'],
        ['It stops,', 'faces the camera,', 'pounds its chest.', 'Nine', 'whole seconds.'],
        ['HALF', 'the viewers', 'never noticed.'],
        ["Focus doesn't", 'just choose', 'what you see.', 'It chooses', 'what you MISS.'],
        ['Would YOU', 'have spotted it?', 'Comment below.']]
chunks = []
for i, cs in enumerate(CAPS):
    tot = sum(len(c) + 4 for c in cs); tt = ST[i]
    for k, c in enumerate(cs):
        d = dur[i] * (len(c) + 4) / tot
        chunks.append([tt, tt + d + (0.08 if k == len(cs) - 1 else 0), c, i]); tt += d
# shot spec per chunk: (name, cam_from, cam_to, whip_into_next, ease)
SPEC = [
 [('eyes', (540, 900, 2.5), (540, 890, 3.0), 0, 's'), ('g_walk', (560, 1080, 1.05), (600, 1080, 1.15), 1, 's'), ('g_pass', (540, 980, 1.0), (540, 980, 1.08), 0, 's'),
  ('you_count', (540, 980, 1.25), (540, 960, 1.45), 0, 's'), ('clicker', (540, 800, 1.3), (540, 780, 1.6), -1, 's')],
 [('camcorder', (540, 960, 1.0), (540, 960, 1.1), 0, 's'), ('wide', (540, 1050, 1.0), (560, 1040, 1.1), 0, 's'), ('w2_mid', (560, 1170, 2.3), (560, 1150, 2.6), 1, 's'),
  ('ball', (0, 0, 2.6), (0, 0, 2.9), 0, 'ball'), ('b2_mid', (760, 1230, 2.0), (760, 1210, 2.3), -1, 's')],
 [('you_mid', (540, 960, 1.15), (540, 930, 1.35), 0, 's'), ('ots', (540, 1000, 1.0), (540, 940, 1.15), 0, 's'), ('w1_mid', (180, 1220, 2.0), (190, 1200, 2.3), 0, 's'),
  ('clicker2', (540, 800, 1.5), (540, 780, 1.75), 1, 's')],
 [('g_foot', (1100, 1250, 1.6), (1050, 1230, 1.8), 0, 's'), ('g_focus', (760, 1150, 1.35), (750, 1100, 1.45), 0, 's'), ('g_wide', (540, 1050, 1.0), (540, 1040, 1.08), 0, 's'),
  ('you_follow', (540, 930, 1.6), (540, 910, 1.85), 0, 's'), ('ball2', (0, 0, 2.4), (0, 0, 2.7), 1, 'ball')],
 [('g_stop', (560, 1100, 1.5), (560, 1080, 1.7), 0, 's'), ('g_face', (560, 1100, 1.4), (560, 1000, 3.4), 0, 'snap'), ('g_thump', (560, 1120, 1.9), (560, 1110, 2.1), 0, 'shake'),
  ('watch', (540, 900, 1.0), (540, 900, 1.2), 0, 's'), ('g_exit', (480, 1050, 1.0), (440, 1040, 1.08), -1, 's')],
 [('half', (540, 980, 1.0), (540, 980, 1.08), 0, 's'), ('you_smile', (540, 940, 1.3), (540, 920, 1.5), 0, 's'), ('you_shock', (540, 920, 1.5), (540, 900, 2.1), 1, 'snap')],
 [('focus_tv', (540, 1000, 1.0), (540, 980, 1.1), 0, 's'), ('spot', (540, 1050, 1.0), (540, 1040, 1.12), 0, 's'), ('spot_close', (0, 0, 1.8), (0, 0, 2.0), 0, 'ball'),
  ('dark_g', (560, 1100, 1.6), (560, 1060, 2.0), 0, 's'), ('eye_close', (540, 900, 3.2), (540, 900, 3.8), -1, 's')],
 [('you_turn', (540, 940, 1.2), (540, 920, 1.4), 0, 's'), ('g_wave', (560, 1100, 1.5), (560, 1080, 1.7), 0, 's'), ('end_wide', (540, 1060, 1.25), (540, 1040, 1.0), 0, 's')],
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

def pass_count(t): return 11 + int(max(0, t - ST[2]) / 0.95)
BALLCAM = [None]
def draw(name, t, u):
    """returns (bg_svg, fg_svg, bg_blur, fg_blur) in world space"""
    g = gor_x(t)
    if name == 'eyes':
        return den(t), bust('you', 540, 900, 1.0, dict(look=(0.7 * math.sin(t * 5), -0.1), glint=1, mouth='count', tt=t)), 10, 0
    if name == 'g_walk':
        gs, _ = game(t, (lerp(1200, 700, u), 'walk'))
        return hall(t), gs, 1.5, 0
    if name == 'g_pass':  # gorilla walks past, very close to the camera
        gs, _ = game(t)
        return hall(t) + gs, gorilla(lerp(1500, -300, u), 2500, 1.25, 'walk', t), 4, 1.5
    if name in ('you_count', 'you_mid'):
        return den(t), bust('you', 540, 920, 1.0, dict(look=(0.4 * math.sin(t * 6), 0), mouth='count', tt=t, brow=0.2)), 9, 0
    if name in ('clicker', 'clicker2'):
        c = pass_count(t) if name == 'clicker2' else 14
        return clicker(t, c + (1 if u > 0.5 else 0), 1.0 if 0.45 < u < 0.6 else 0.0), '', 0, 0
    if name == 'camcorder':
        gs, _ = game(t)
        return hall(t) + gs, viewfinder(t), 0, 0
    if name in ('wide', 'g_wide', 'g_exit', 'end_wide'):
        gg = g if name in ('g_wide', 'g_exit') else ((430, 'wave', 1540) if name == 'end_wide' else None)
        if name == 'g_exit' and gg is None: gg = (lerp(560, -400, u), 'walk')
        gs, _ = game(t, gg)
        return hall(t), gs, 1.5, 0
    if name in ('w2_mid', 'b2_mid', 'w1_mid'):
        gs, _ = game(t)
        return hall(t), gs, 7, 0
    if name in ('ball', 'ball2', 'spot_close'):
        gs, balls = game(t, g)
        bx, by = balls[0][0], balls[0][1]
        BALLCAM[0] = (bx, by)
        extra = darken(0.8, bx, by, 220) if name == 'spot_close' else ''
        return hall(t), gs + extra, 9 if name != 'spot_close' else 3, 0
    if name == 'ots':
        gs, _ = game(t)
        return den(t, 1.3) + tv(t, 540, 800, 1.05, hall(t) + gs), backhead('you', 540, 1500, 1.15), 1.5, 3
    if name == 'g_foot':
        gs, _ = game(t, (lerp(1450, 1150, u), 'walk'))
        return hall(t), gs, 4, 0
    if name == 'g_focus':
        gx = lerp(1010, 900, u)
        back = hall(t) + gorilla(gx, 1420, 0.39, 'walk', t)
        fr, _ = game(t, None, only=['b2', 'b3', 'w1'])
        return back, fr, 0.5 + 9 * (1 - ease(u * 1.3)), 12 * ease(u * 1.3)
    if name == 'you_follow':
        return den(t), bust('you', 540, 920, 1.0, dict(look=(math.sin(t * 7), -0.2), mouth='count', tt=t, brow=0.4, lid=0.1)), 10, 0
    if name in ('g_stop', 'g_face', 'g_thump', 'dark_g', 'g_wave'):
        pose = {'g_stop': 'face', 'g_face': 'face', 'g_thump': 'thump', 'dark_g': 'stand', 'g_wave': 'wave'}[name]
        gs, _ = game(t, None, only=['w2', 'b1', 'w3'])
        fg = gorilla(560, 1420, 0.39, pose, t, face=(name != 'dark_g'))
        if name == 'dark_g': fg += darken(0.72)
        return hall(t) + gs, fg, 6 if name != 'g_face' else 9, 0
    if name == 'watch':
        return stopwatch(t, u), '', 0, 0
    if name == 'half':
        fg = ''
        for k2, p in enumerate(['v1', 'v2', 'v3', 'v4', 'v5', 'you']):
            x = 190 + (k2 % 3) * 350; y = 720 if k2 < 3 else 1230; missed = k2 in (0, 2, 4)
            fg += bust(p, x, y, 0.55, dict(mouth='smile' if missed else 'shock', shock=0 if missed else 1, look=(0, 0), brow=0 if missed else 1))
            pop = eo((u - 0.1 - k2 * 0.07) * 4)
            if pop > 0:
                col = '#2f6fb0' if missed else '#d0402e'; sym = '?' if missed else '!'
                fg += f'<g transform="translate({x + 110} {y - 150}) scale({pop:.2f})"><circle r="56" fill="#fbf6ea" stroke="{INK}" stroke-width="6"/><text y="30" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="84" fill="{col}">{sym}</text></g>'
        return den(t, 0.8), fg, 8, 0
    if name == 'you_smile':
        return den(t), bust('you', 540, 920, 1.0, dict(mouth='grin', brow=0.4, look=(0, 0))) + '<g transform="translate(790 560) rotate(12)"><rect x="-150" y="-70" width="300" height="140" rx="20" fill="#fbf6ea" stroke="#22140f" stroke-width="6"/><text y="28" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="76" fill="#22140f">15!</text></g>', 9, 0
    if name == 'you_shock':
        return den(t), bust('you', 540, 920, 1.0, dict(mouth='shock', shock=1, brow=1, jaw=0.4, sweat=1, look=(0, 0))), 10, 0
    if name == 'focus_tv':
        gs, _ = game(t, (560, 'face'))
        back = den(t, 1.3) + tv(t, 540, 760, 1.05, hall(t) + gs)
        front = bust('you', 270, 1330, 1.1, dict(look=(1, -0.6), mouth='small'))
        k2 = ease(u * 1.3)
        return back, front, 0.5 + 9 * (1 - k2), 13 * k2
    if name == 'spot':
        gs, balls = game(t, (560, 'stand'))
        return hall(t), gs + darken(0.82, balls[0][0], balls[0][1], 200), 1.5, 0
    if name == 'eye_close':
        return den(t), bust('you', 540, 900, 1.0, dict(look=(0.3, 0), glint=1, lid=0.2, mouth='count', tt=t)), 10, 0
    if name == 'you_turn':
        return den(t), bust('you', 540, 920, 1.0, dict(look=(0, 0), brow=0.3, browskew=14, mouth='smile')), 10, 0
    raise ValueError(name)

def cam_at(i, t):
    s = SHOTS[i]; u = (t - s[0]) / max(0.01, s[1] - s[0]); e = s[6]
    k = eo(u * 3.2) if e == 'snap' else ease(u)
    a, b = s[3], s[4]
    c = [a[j] + (b[j] - a[j]) * k for j in range(3)]
    if s[2] == 'b2_mid' and u > 0.5:  # hard cut to a second angle inside the long chunk
        c = [lerp(640, 620, ease((u - .5) * 2)), 1260, lerp(2.5, 2.8, ease((u - .5) * 2))]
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
    if s[6] == 'ball':  # camera tracks the white team's ball
        bx, by = BALLCAM[0]; cam = [bx, by + 60, cam[2]]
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
    d = ImageDraw.Draw(img); bw = d.textlength(txt, font=FONT)
    d.text(((W - bw) / 2, 1585), txt, font=FONT, fill=col, stroke_width=9, stroke_fill=(34, 20, 15))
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
