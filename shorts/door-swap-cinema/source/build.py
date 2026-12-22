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
dur = [float(subprocess.check_output(['ffprobe', '-v', '0', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{D}/vo/{i}.wav'])) for i in range(8)]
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

# ---------------- people (original cast: Simons & Levin 1998 door study) ----------------
PEOPLE = {
 'you': dict(skin=('#a8724e', '#7c4e30'), hair='bun', hc='#1a110d', suit=('#5e8a5a', '#3f6440'), tie=None, iris='#2a1a10', glasses=False, sweater=True, knit='#f0d9a8', pants='#3a3550'),
 'A': dict(skin=('#f1c19b', '#c98a6a'), hair='crew', hc='#3b2418', suit=('#b8443a', '#8a2c26'), tie=None, iris='#4a3020', glasses=False, beard=True, plaid=True, pants='#34485e'),
 'B': dict(skin=('#f7d4b8', '#d9a487'), hair='wave', hc='#e0b860', suit=('#2f4a7a', '#1f3258'), tie=None, iris='#4a6a8a', glasses=True, zip=True, pants='#c8b48a'),
 'c1': dict(skin=('#e8b48f', '#b9805e'), hair='curly', hc='#2a1a12', suit=('#7a6a4a', '#55482f'), tie=None, iris='#3a2516', glasses=False, pants='#2e2e2e'),
 'c2': dict(skin=('#c98d64', '#9c623f'), hair='slick', hc='#140e0c', suit=('#5a5a66', '#3a3a46'), tie=None, iris='#2a1a10', glasses=False, pants='#2e2e2e'),
 'c3': dict(skin=('#f3c6a2', '#cf9475'), hair='curly', hc='#b0502a', suit=('#c88a2e', '#9a6420'), tie=None, iris='#3a5a3a', glasses=True, pants='#3a3a4a'),
}
def defs_for(pid):
    P = PEOPLE[pid]; s1, s2 = P['skin']; j1, j2 = P['suit']
    return (f'<linearGradient id="sk_{pid}" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stop-color="{s1}"/><stop offset="0.55" stop-color="{s1}"/><stop offset="1" stop-color="{s2}"/></linearGradient>'
            f'<linearGradient id="su_{pid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{j1}"/><stop offset="1" stop-color="{j2}"/></linearGradient>')

def campus_map(x, y, w, h, rot=0, hand=None):
    """Folded campus map; hand = skin colour of the holder's thumb (or None)."""
    seed(41)
    s = f'<g transform="translate({x} {y}) rotate({rot})">'
    s += f'<rect x="{-w/2+10}" y="{-h/2+12}" width="{w}" height="{h}" fill="#00000030"/>'
    s += f'<rect x="{-w/2}" y="{-h/2}" width="{w}" height="{h}" fill="url(#paper)"/>'
    for k in (1, 2): s += f'<line x1="{-w/2 + k*w/3}" y1="{-h/2}" x2="{-w/2 + k*w/3}" y2="{h/2}" stroke="#c9b48e" stroke-width="{max(2, w/120)}"/>'
    s += f'<rect x="{-w/2}" y="{-h/2}" width="{w}" height="{h}" fill="none" stroke="{INK}" stroke-width="{max(2.5, w/90)}"/>'
    for k in range(7):
        bx, by = -w/2 + w*R.uniform(.08, .78), -h/2 + h*R.uniform(.1, .75)
        s += f'<rect x="{bx:.0f}" y="{by:.0f}" width="{w*R.uniform(.08,.16):.0f}" height="{h*R.uniform(.08,.16):.0f}" fill="#b9a07a" stroke="{INK}" stroke-width="{max(1.5,w/200):.1f}"/>'
    s += ink([(-w*.42, h*.35), (-w*.1, h*.1), (w*.05, -h*.05), (w*.3, -h*.3)], max(3, w/60), col='#c0392b', op=0.9)
    s += ink([(w*.26, -h*.36), (w*.36, -h*.24)], max(3, w/70), col='#c0392b') + ink([(w*.36, -h*.36), (w*.26, -h*.24)], max(3, w/70), col='#c0392b')
    s += ink([(-w*.48, -h*.1), (w*.48, -h*.02)], max(2, w/110), col='#7a9a6a', op=0.7)
    if hand:
        th = [(-w/2 - 10, h*.05), (-w/2 + w*.12, h*.02), (-w/2 + w*.16, h*.14), (-w/2 + w*.04, h*.24), (-w/2 - 14, h*.22)]
        s += shape(th, hand, max(2.5, w/100))
    return s + '</g>'

def bust(pid, x, y, s, E=None, arm=0.0):
    """Painted bust, head centre at (x,y). Light comes from the sun on the left."""
    P = PEOPLE[pid]; E = E or {}; seed(sum(map(ord, pid)) * 7)
    g = f'<g transform="translate({x:.1f} {y:.1f}) scale({s:.3f})">'
    su = f'url(#su_{pid})'; sk = f'url(#sk_{pid})'
    tor = [(-330, 560), (-300, 330), (-150, 245), (150, 245), (300, 330), (330, 560)]
    g += fill(tor, su) + ink(tor, 3.6)
    if P.get('plaid'):
        for k in range(5): g += f'<line x1="{-290 + k*6}" y1="{340 + k*48}" x2="{290 + k*6}" y2="{340 + k*48}" stroke="#2a1410" stroke-width="9" opacity=".35"/>'
        for k in range(7): g += f'<line x1="{-210 + k*70}" y1="{300}" x2="{-225 + k*75}" y2="{556}" stroke="#f0d0a0" stroke-width="7" opacity=".3"/>'
    if P.get('sweater'):
        g += fill([(-150, 245), (0, 400), (150, 245), (120, 560), (-120, 560)], P.get('knit', '#f1e3c4')) + ink([(-150, 245), (0, 400), (150, 245)], 3)
        g += fill([(-150, 245), (-40, 330), (-60, 560), (-140, 560)], su) + fill([(150, 245), (40, 330), (60, 560), (140, 560)], su)
        g += ''.join(f'<circle cx="-70" cy="{380 + k * 50}" r="7" fill="#3a2a10"/>' for k in range(3))
    elif P.get('zip'):
        g += fill([(-90, 245), (0, 300), (90, 245), (70, 220), (-70, 220)], '#24385e') + ink([(-90, 245), (0, 300), (90, 245)], 3)
        g += ink([(0, 300), (0, 560)], 4, col='#c8c8d0') + fill(ell(0, 310, 8, 12, 8), '#d8d8e0')
        g += ink([(-200, 360), (-120, 380)], 3, col='#ffffff', op=0.3)
    else:
        g += fill([(-70, 245), (0, 380), (70, 245)], '#f4efe6') + ink([(-70, 245), (0, 380), (70, 245)], 2.6)
        g += shape([(-150, 245), (-70, 245), (-20, 420), (-120, 330)], su, 3) + shape([(150, 245), (70, 245), (20, 420), (120, 330)], su, 3)
    g += ink([(-230, 420), (-200, 520)], 2.4, op=0.5) + ink([(210, 400), (230, 520)], 2.4, op=0.5)
    g += ink([(-310, 520), (-298, 340), (-160, 255)], 6, col='#fff3d6', op=0.55)
    g += fill([(-58, 120), (58, 120), (62, 262), (-62, 262)], P['skin'][1]) + fill([(-58, 150), (58, 150), (40, 200), (-40, 190)], '#00000030')
    if P['hair'] == 'bun':  # bun sits behind the head
        g += shape(ell(0, -205, 62, 52, 14), P['hc'], 3.2)
    for sx in (-1, 1):
        g += shape(ell(sx * 120, 18, 22, 36, 12), P['skin'][0] if sx < 0 else P['skin'][1], 3)
    jaw = E.get('jaw', 0)
    hp = [(-118, -60), (-114, 40), (-84, 118 + jaw * 10), (-34, 160 + jaw * 25), (34, 160 + jaw * 25), (84, 118 + jaw * 10), (114, 40), (118, -60), (100, -140), (0, -178), (-100, -140)]
    g += fill(hp, sk, 0.4)
    g += fill([(30, -176), (100, -140), (118, -60), (114, 40), (84, 118 + jaw * 10), (34, 160 + jaw * 25), (8, 150), (40, 60), (20, -20), (44, -110)], P['skin'][1], 0.3, 'opacity="0.55"')
    g += ink(hp, 3.4, True)
    g += f'<ellipse cx="-62" cy="58" rx="30" ry="16" fill="#ff6f6f" opacity="{0.22 + E.get("blush", 0)}"/><ellipse cx="62" cy="58" rx="30" ry="16" fill="#ff6f6f" opacity="{0.18 + E.get("blush", 0)}"/>'
    g += ink([(-100, -70), (-108, 20), (-86, 100)], 7, col='#fff4df', op=0.5)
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
    b = E.get('brow', 0)
    for sx in (-1, 1):
        g += ink([(sx * 20, -44 - b * 10), (sx * 48, -52 - b * 14), (sx * 76, -44 - b * 6)], 7, col=P['hc'] if P['hair'] != 'bald' else '#8a7a6a')
    g += ink([(4, 4), (-6, 58), (10, 64)], 2.8) + fill([(4, 10), (16, 56), (8, 62)], '#00000018', 0.2)
    if P.get('beard'):
        bd = [(-116, 10), (-100, 110 + jaw * 10), (-50, 168 + jaw * 25), (50, 168 + jaw * 25), (100, 110 + jaw * 10), (116, 10), (96, 60), (60, 132 + jaw * 14), (-60, 132 + jaw * 14), (-96, 60)]
        g += shape(bd, P['hc'], 2.8, 0.4) + shape([(-46, 84), (0, 76), (46, 84), (36, 96), (0, 90), (-36, 96)], P['hc'], 2)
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
    hc = P['hc']; st = P['hair']
    if st == 'bun':
        hp2 = [(-124, -30), (-122, -130), (-60, -190), (40, -194), (112, -150), (126, -40), (110, -110), (40, -150), (-30, -150), (-100, -110)]
        g += shape(hp2, hc, 3.4) + ink([(-70, -160), (20, -178)], 3, col='#ffffff', op=0.3)
    elif st == 'curly':
        for k in range(11):
            a = math.pi * (1.0 + k / 10.0); cx, cy = 122 * math.cos(a), -40 + 150 * math.sin(a)
            g += shape(ell(cx, cy, 46, 42, 10), hc, 2.6, 0.8)
        g += shape(ell(0, -150, 100, 50, 14), hc, 2.6)
    elif st == 'slick':
        hp2 = [(-124, -40), (-120, -140), (-40, -196), (60, -194), (124, -130), (122, -50), (100, -120), (-40, -140), (-100, -110)]
        g += shape(hp2, hc, 3.4) + ink([(-80, -150), (60, -175)], 3, col='#ffffff', op=0.35)
    elif st == 'crew':
        hp2 = [(-122, -60), (-118, -140), (-40, -188), (50, -188), (120, -140), (122, -60), (100, -130), (0, -150), (-100, -130)]
        g += shape(hp2, hc, 3.2)
    elif st == 'wave':
        hp2 = [(-126, -30), (-132, -130), (-70, -196), (30, -204), (110, -170), (132, -80), (124, -20), (110, -110), (70, -140), (20, -120), (-30, -150), (-90, -120)]
        g += shape(hp2, hc, 3.4) + ink([(-60, -150), (-20, -170), (20, -150)], 2.4, col='#fff0b0', op=0.8)
    if st not in ('curly',):
        for k in range(4): g += ink([(-90 + k * 40, -170 + abs(k - 1.5) * 8), (-70 + k * 40, -140 + abs(k - 1.5) * 8)], 2.2, col='#ffffff', op=0.28)
    if E.get('map'):  # holding the campus map in front of the chest
        g += campus_map(150, 430, 260, 200, -8, P['skin'][0])
    if E.get('point') is not None:  # arm stretched out to point the way (+1 right, -1 left)
        d = E['point']; sx0 = d * 220; ex_, ey_ = d * 560, 250 - 60 * E.get('lift', 0)
        g += shape([(sx0 - d * 60, 300), (sx0 + d * 40, 420), (ex_ - d * 10, ey_ + 70), (ex_ - d * 20, ey_ - 10)], su, 3.4)
        hand = [(ex_ - d * 30, ey_ - 20), (ex_ + d * 40, ey_ - 26), (ex_ + d * 130, ey_ - 30), (ex_ + d * 134, ey_ - 10), (ex_ + d * 50, ey_ + 4), (ex_ + d * 44, ey_ + 50), (ex_ - d * 30, ey_ + 60)]
        g += shape(hand, P['skin'][0], 3.2)
    if arm > 0:  # wave
        ax, ay = 250, 260 - arm * 380
        g += shape([(300, 400), (200, 360), (ax - 40, ay + 40), (ax + 40, ay + 30)], su, 3.4)
        hand = [(ax + 46, ay + 20), (ax + 50, ay - 60), (ax + 30, ay - 110), (ax + 6, ay - 116), (ax - 16, ay - 108), (ax - 34, ay - 92), (ax - 46, ay - 40), (ax - 44, ay + 24)]
        g += shape(hand, P['skin'][0], 3.2)
    return g + '</g>'

def figure(pid, x, y, s, E=None, arm=0.0):
    """Full figure: legs + bust. Head centre (x,y); feet at y + 1380*s."""
    P = PEOPLE[pid]; seed(3)
    g = f'<g transform="translate({x:.1f} {y:.1f}) scale({s:.3f})">'
    g += f'<ellipse cx="0" cy="1385" rx="260" ry="40" fill="#00000035"/>'
    for sx in (-1, 1):
        leg = [(sx * 20, 540), (sx * 200, 540), (sx * 170, 1330), (sx * 50, 1330)]
        g += shape(leg, P['pants'], 3.4)
        g += shape([(sx * 40, 1320), (sx * 190, 1320), (sx * 215 + sx * 30, 1370), (sx * 215 + sx * 30, 1392), (sx * 40, 1392)], '#2a1c14', 3)
    g += '</g>'
    return g + bust(pid, x, y, s, E, arm)

def door(x, y, w, h, rot=0, back=False):
    """A wooden door, centre (x,y)."""
    seed(77)
    c1, c2 = ('#b07a48', '#7a4e2a') if not back else ('#c99a68', '#9a6a3e')
    s = f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot})">'
    s += f'<rect x="{-w/2 + 24}" y="{-h/2 + 30}" width="{w}" height="{h}" fill="#00000040"/>'
    s += f'<rect x="{-w/2}" y="{-h/2}" width="{w}" height="{h}" fill="url(#doorw)"/>'
    for k in range(int(w / 40)):
        xx = -w/2 + R.uniform(0, w); s += ink([(xx, -h/2 + R.uniform(0, h*.4)), (xx + R.uniform(-12, 12), -h/2 + R.uniform(h*.5, h))], 2.2, col='#4a2a12', op=0.35)
    pw, ph = w * 0.36, h * 0.34
    for px in (-w * 0.22, w * 0.22):
        for py in (-h * 0.22, h * 0.22):
            s += f'<rect x="{px - pw/2:.0f}" y="{py - ph/2:.0f}" width="{pw:.0f}" height="{ph:.0f}" fill="{c2}" opacity=".55"/>'
            s += f'<rect x="{px - pw/2:.0f}" y="{py - ph/2:.0f}" width="{pw:.0f}" height="{ph:.0f}" fill="none" stroke="{INK}" stroke-width="{max(3, w/160):.1f}"/>'
            s += ink([(px - pw/2 + 6, py - ph/2 + 6), (px + pw/2 - 6, py - ph/2 + 6)], max(3, w/150), col='#f8d8a8', op=0.5)
    s += f'<rect x="{-w/2}" y="{-h/2}" width="{w}" height="{h}" fill="none" stroke="{INK}" stroke-width="{max(4, w/110):.1f}"/>'
    if not back:
        s += f'<circle cx="{w*0.42:.0f}" cy="{h*0.02:.0f}" r="{w*0.025:.0f}" fill="#e8c24a" stroke="{INK}" stroke-width="3"/>'
    return s + '</g>'

def hand_grip(x, y, s, skin, flip=1):
    """four knuckles curling over an edge."""
    g = f'<g transform="translate({x} {y}) scale({s * flip} {s})">'
    for k in range(4):
        f = [(-20, k * 58 - 10), (60, k * 58 - 20), (78, k * 58 + 10), (60, k * 58 + 42), (-20, k * 58 + 44)]
        g += shape(f, skin, 3.2)
    return g + '</g>'

# ---------------- sets ----------------
def campus(T):
    seed(5); s = ''
    s += '<rect x="-1800" y="-1500" width="5000" height="2700" fill="url(#sky)"/>'
    s += '<circle cx="-120" cy="260" r="700" fill="url(#bok)" opacity=".9"/>'
    for k in range(4):
        cx = (-300 + k * 520 + T * 14) % 2200 - 500; cy = 120 + (k % 2) * 140
        s += fill(ell(cx, cy, 170, 46, 12), '#ffffff', 4, 'opacity=".75"') + fill(ell(cx + 80, cy - 30, 110, 44, 12), '#ffffff', 4, 'opacity=".75"')
    # brick hall with clock tower
    s += f'<rect x="80" y="480" width="1120" height="700" fill="url(#brick)" stroke="{INK}" stroke-width="5"/>'
    s += '<polygon points="40,490 640,300 1240,490" fill="#5e3a2a"/>' + ink([(40, 490), (640, 300), (1240, 490)], 4)
    s += f'<rect x="520" y="40" width="240" height="420" fill="url(#brick)" stroke="{INK}" stroke-width="5"/>'
    s += '<polygon points="500,50 640,-150 780,50" fill="#3e5a4a"/>' + ink([(500, 50), (640, -150), (780, 50)], 4)
    s += f'<circle cx="640" cy="190" r="80" fill="#f8ecd0" stroke="{INK}" stroke-width="6"/>'
    a = T * 0.6
    s += ink([(640, 190), (640 + 55 * math.sin(a), 190 - 55 * math.cos(a))], 6) + ink([(640, 190), (640 + 38 * math.sin(a / 12 + 2), 190 - 38 * math.cos(a / 12 + 2))], 7)
    for r in range(2):
        for c in range(7):
            wx, wy = 130 + c * 150, 600 + r * 260
            s += f'<path d="M{wx},{wy + 170} L{wx},{wy + 40} Q{wx + 45},{wy - 20} {wx + 90},{wy + 40} L{wx + 90},{wy + 170} Z" fill="#f4e2b8" stroke="#3a2418" stroke-width="5"/>'
            s += f'<line x1="{wx + 45}" y1="{wy + 10}" x2="{wx + 45}" y2="{wy + 170}" stroke="#3a2418" stroke-width="4"/>'
    for k in range(9):  # mortar lines
        s += f'<line x1="80" y1="{520 + k * 75}" x2="1200" y2="{520 + k * 75}" stroke="#7a3a28" stroke-width="3" opacity=".45"/>'
    # lawn + sidewalk
    s += '<rect x="-1800" y="1150" width="5000" height="2500" fill="url(#lawn)"/>' + ink([(-1800, 1150), (3200, 1150)], 3, op=0.6)
    s += '<polygon points="360,1150 720,1150 1900,3200 -820,3200" fill="#d8cfc0"/>' + ink([(360, 1150), (-820, 3200)], 4) + ink([(720, 1150), (1900, 3200)], 4)
    for k in range(7):
        yy = 1150 + (k + 1) ** 1.7 * 40; xl = 360 - (yy - 1150) * 0.576; xr = 720 + (yy - 1150) * 0.576
        s += ink([(xl, yy), (xr, yy)], 2.4, col='#8a8070', op=0.6)
    # trees framing the hall
    for tx, ty, sc in ((-60, 760, 1.0), (1180, 720, 1.1)):
        seed(int(tx) + 900)
        s += shape([(tx - 30, ty + 160), (tx + 30, ty + 160), (tx + 40, ty + 480), (tx - 40, ty + 480)], '#5a3a22', 3.4)
        for k in range(7):
            a = k / 7 * 2 * math.pi; cx, cy = tx + math.cos(a) * 170 * sc, ty + math.sin(a) * 120 * sc - 60
            s += shape(ell(cx, cy, 150 * sc, 120 * sc, 12), ['#5f8a3a', '#4e7a30', '#6e9a44'][k % 3], 3, 3)
        s += fill(ell(tx - 80, ty - 120, 90, 50, 10), '#a8c870', 2, 'opacity=".55"')
    # leaves drifting
    for k in range(14):
        seed(300 + k); x = R.uniform(-200, 1300) + math.sin(T * 1.3 + k) * 30; y = (R.uniform(0, 1500) + T * 60) % 1600
        s += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="9" ry="5" fill="#e0a040" opacity=".8" transform="rotate({(T * 90 + k * 40) % 360:.0f} {x:.1f} {y:.1f})"/>'
    return s

def stopwatch(T, u):
    s = '<circle cx="540" cy="860" r="430" fill="url(#bok)" opacity=".7"/>'
    s += shape([(500, 360), (580, 360), (580, 430), (500, 430)], '#c8c8c8', 4)
    s += f'<circle cx="540" cy="880" r="360" fill="#e8e4dc" stroke="{INK}" stroke-width="14"/><circle cx="540" cy="880" r="320" fill="#fffaf0" stroke="{INK}" stroke-width="5"/>'
    for k in range(60):
        a = k / 60 * 2 * math.pi; r0 = 290 if k % 5 else 260
        s += f'<line x1="{540 + r0 * math.sin(a):.1f}" y1="{880 - r0 * math.cos(a):.1f}" x2="{540 + 312 * math.sin(a):.1f}" y2="{880 - 312 * math.cos(a):.1f}" stroke="{INK}" stroke-width="{6 if k % 5 == 0 else 3}"/>'
    a = 2 * math.pi * min(1, u) / 60 * 6
    s += f'<path d="M540,880 L540,580 A300,300 0 0,1 {540 + 300 * math.sin(a):.1f},{880 - 300 * math.cos(a):.1f} Z" fill="#f2c230" opacity=".55"/>'
    s += ink([(540, 900), (540 + 300 * math.sin(a), 880 - 300 * math.cos(a))], 9, col='#c0392b') + f'<circle cx="540" cy="880" r="20" fill="{INK}"/>'
    s += f'<text x="540" y="1080" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="110" fill="{INK}">1 s</text>'
    return s

def head_icon(x, y, r, P, lit):
    s = fill(ell(x, y + r * 1.7, r * 1.25, r * 0.9, 14), P['suit'][0]) + ink(ell(x, y + r * 1.7, r * 1.25, r * 0.9, 14), 3, True)
    s += fill(ell(x, y, r, r * 1.08, 14), P['skin'][0]) + ink(ell(x, y, r, r * 1.08, 14), 3, True)
    s += fill([(x - r, y - r * 0.2), (x - r * 0.9, y - r * 0.8), (x, y - r * 1.15), (x + r * 0.9, y - r * 0.8), (x + r, y - r * 0.2), (x + r * 0.5, y - r * 0.6), (x - r * 0.5, y - r * 0.6)], P['hc'])
    s += f'<circle cx="{x - r*0.35}" cy="{y}" r="{r*0.1}" fill="{INK}"/><circle cx="{x + r*0.35}" cy="{y}" r="{r*0.1}" fill="{INK}"/>'
    if lit:
        s += f'<circle cx="{x}" cy="{y + r*0.5}" r="{r * 1.75}" fill="none" stroke="#f2c230" stroke-width="10"/>'
        s += ink([(x + r * 0.9, y - r * 1.1), (x + r * 1.2, y - r * 0.75), (x + r * 1.8, y - r * 1.6)], 9, col='#3a9a4a')
    else:
        s += f'<circle cx="{x}" cy="{y + r*0.5}" r="{r * 1.75}" fill="#1a1a2a" opacity=".42"/>'
    return s

def count_board(T, u):
    s = '<rect x="-1500" y="-1500" width="5000" height="5000" fill="#2c3a52"/>'
    s += '<circle cx="540" cy="900" r="800" fill="url(#bok)" opacity=".35"/>'
    pal = list(PEOPLE.values())
    lit = {0, 2, 5, 6, 9, 11, 13}  # 7 of 15
    for k in range(15):
        r_, c_ = divmod(k, 5); x = 160 + c_ * 190; y = 620 + r_ * 270
        pop = eo((u * 2.2) - k * 0.04)
        s += f'<g transform="translate({x} {y}) scale({0.2 + 0.8 * pop:.3f}) translate({-x} {-y})">' + head_icon(x, y, 52, pal[k % len(pal)], k in lit) + '</g>'
    s += f'<text x="540" y="440" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="150" fill="#f2c230" stroke="{INK}" stroke-width="6">7 / 15</text>'
    return s

DEFS = '<defs>' + ''.join(defs_for(p) for p in PEOPLE) + '''
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb4e0"/><stop offset=".7" stop-color="#cfe2ea"/><stop offset="1" stop-color="#f6d9b0"/></linearGradient>
<linearGradient id="brick" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stop-color="#c8664a"/><stop offset="1" stop-color="#8e3e2a"/></linearGradient>
<linearGradient id="lawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ab052"/><stop offset="1" stop-color="#4e7a2e"/></linearGradient>
<linearGradient id="doorw" x1="0" y1="0" x2="1" y2="0.2"><stop offset="0" stop-color="#c48a52"/><stop offset="1" stop-color="#8a5a30"/></linearGradient>
<linearGradient id="paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf3e2"/><stop offset="1" stop-color="#e6d6b6"/></linearGradient>
<radialGradient id="bok" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
</defs>'''

def ease(u): u = max(0, min(1, u)); return u * u * (3 - 2 * u)
def eo(u): u = max(0, min(1, u)); return 1 - (1 - u) ** 3

# ---------------- captions -> chunks ----------------
CAPS = [(0, ['Imagine giving', 'a stranger', 'directions…', 'and mid-sentence,', 'he becomes', 'someone else.']),
        (1, ['Cornell, 1998.', 'A man', 'with a', 'campus map', 'asks you the way.']),
        (2, ['As you point,', 'two men', 'carry a door', 'between you.']),
        (3, ['For one second,', "you can't", 'see him.']),
        (4, ['Behind it,', 'he swaps', 'with a', 'different man:', 'new clothes,', 'new height,', 'new voice.']),
        (5, ['The new man', 'holds', 'the same map', 'and keeps talking.']),
        (6, ['Only 7', 'of 15 people', 'noticed', 'the switch.']),
        (7, ['Would you have?', 'Comment below.'])]
chunks = []
for i, cs in CAPS:
    tot = sum(len(c) + 3 for c in cs); tt = ST[i]
    for c in cs: d = dur[i] * (len(c) + 3) / tot; chunks.append((tt, tt + d + (0.08 if c == cs[-1] else 0), c)); tt += d

# ---------------- shot list: one (or more) shots per caption chunk; None = hold previous shot ----------------
# entry: (name, cam_from(fx,fy,s), cam_to, whip_dir_into_next)
PLAN = [
 [('eyes_you', (540, 880, 2.7), (540, 870, 3.1), 0)],
 [('A_cu', (540, 960, 1.35), (540, 940, 1.55), 0)],
 [('point_ins', (540, 960, 1.0), (580, 930, 1.18), 0)],
 [('wide_talk', (540, 1060, 1.0), (560, 1050, 1.1), 1)],
 [('door_blur', (540, 960, 1.0), (540, 960, 1.06), 0)],
 [('B_snap', (540, 950, 1.05), (540, 900, 1.75), 0)],
 [('campus_est', (640, 760, 0.95), (640, 780, 1.08), -1)],
 [('A_mid', (540, 1060, 1.0), (540, 1040, 1.12), 0)],
 [('map_ins', (540, 960, 1.0), (540, 950, 1.12), 0)],
 [('map_ins2', (620, 900, 1.6), (650, 880, 1.9), 0)],
 [('A_ask', (540, 930, 1.5), (540, 910, 1.75), 0), ('you_listen', (540, 930, 1.4), (540, 910, 1.6), -1)],
 [('you_point', (640, 1000, 0.95), (660, 980, 1.08), 1)],
 [('door_far', (560, 1060, 0.95), (560, 1050, 1.02), 0)],
 [('door_hands', (540, 960, 1.0), (540, 940, 1.2), 0)],
 [('wide_door', (560, 1060, 1.0), (560, 1050, 1.12), 0)],
 [('stopwatch', (540, 880, 1.0), (540, 880, 1.18), 0)],
 [('you_door', (540, 920, 1.45), (540, 900, 1.7), 0)],
 [('door_full', (540, 960, 1.0), (540, 960, 1.15), 1)],
 [('behind', (560, 1060, 1.0), (560, 1040, 1.1), 0)],
 [('swap', (540, 920, 1.25), (540, 920, 1.4), 0)],
 [('B_reveal', (540, 960, 1.15), (540, 930, 1.35), 0)],
 [None],
 [('compare', (540, 980, 1.0), (540, 960, 1.1), 0)],
 [('height', (540, 1100, 0.95), (540, 1080, 1.05), 0)],
 [('B_voice', (540, 930, 1.55), (540, 910, 1.85), 0)],
 [('you_react', (540, 930, 1.4), (540, 910, 1.6), 0)],
 [('map_hold', (540, 960, 1.0), (560, 940, 1.2), 0)],
 [None],
 [('wide_talk2', (560, 1060, 1.0), (560, 1040, 1.14), 1)],
 [('count', (540, 820, 1.05), (420, 560, 1.85), 0)],
 [('count_wide', (540, 830, 1.15), (540, 830, 1.02), 0)],
 [('noticer', (540, 930, 1.45), (540, 910, 1.75), 0)],
 [('AB_split', (540, 960, 1.0), (540, 940, 1.18), 0)],
 [('you_eyes2', (540, 880, 2.5), (540, 870, 2.9), 0)],
 [('wide_end', (560, 1040, 1.12), (560, 1060, 1.0), 0)],
]
assert len(PLAN) == len(chunks), (len(PLAN), len(chunks))
SHOTS = []
for k, (ent, ch) in enumerate(zip(PLAN, chunks)):
    s0 = 0.0 if k == 0 else ch[0]; s1 = chunks[k + 1][0] if k + 1 < len(chunks) else TOTAL
    if ent == [None]:
        a = SHOTS[-1]; SHOTS[-1] = (a[0], s1) + a[2:]; continue
    n = len(ent)
    for j, e in enumerate(ent):
        SHOTS.append((s0 + (s1 - s0) * j / n, s0 + (s1 - s0) * (j + 1) / n) + e)
SNAP = {'B_snap', 'count'}
def shot_at(t):
    for i, s in enumerate(SHOTS):
        if s[0] <= t < s[1] or i == len(SHOTS) - 1: return i, s

def draw(name, t, u):
    """returns (bg_svg, fg_svg, bg_blur, fg_blur) in world space"""
    bob = math.sin(t * 6) * 6
    if name == 'eyes_you':
        return campus(t), bust('you', 540, 900, 1.0, dict(look=(0.5, 0), mouth='small')), 12, 0
    if name == 'A_cu':
        return campus(t), bust('A', 540, 920 + bob, 1.0, dict(mouth='smile', look=(-0.4, 0), map=1)), 11, 0
    if name == 'point_ins':
        P = PEOPLE['you']; k = eo(u * 2)
        fg = shape([(-200, 1700), (60, 1560), (560 - 40 * (1 - k), 1060), (500 - 40 * (1 - k), 980), (-200, 1350)], 'url(#su_you)', 4)
        hx, hy = 560 - 40 * (1 - k), 1000
        fg += shape([(hx - 70, hy - 20), (hx + 40, hy - 70), (hx + 300, hy - 170), (hx + 316, hy - 140), (hx + 90, hy - 20), (hx + 110, hy + 60), (hx - 20, hy + 90)], P['skin'][0], 4)
        fg += campus_map(800, 1300, 420, 320, 10, PEOPLE['A']['skin'][0])
        return campus(t), fg, 7, 0
    if name in ('wide_talk', 'wide_talk2', 'wide_end'):
        other = 'A' if name == 'wide_talk' else 'B'
        fg = figure('you', 300, 920, 0.45, dict(look=(0.8, 0), mouth='A' if (t * 4) % 2 < 1 and name == 'wide_talk' else 'smile', point=1 if name == 'wide_talk' else None))
        fg += figure(other, 790, 900 + bob * 0.5, 0.47, dict(look=(-0.8, 0), mouth='A' if name != 'wide_talk' and (t * 4) % 2 < 1 else 'smile', map=1), arm=(eo(u * 2) if name == 'wide_end' else 0))
        return campus(t), fg, 2.5, 0
    if name == 'door_blur':
        x = 1500 - 1900 * u
        return campus(t) + figure('A', 700, 920, 0.5, dict(look=(-0.8, 0), map=1)), door(x, 960, 1300, 1900, -3), 6, 0
    if name == 'B_snap':
        return campus(t), bust('B', 540, 920, 1.0, dict(mouth='smile', look=(-0.4, 0), map=1)), 11, 0
    if name == 'campus_est':
        fg = figure('you', 420 + 30 * u, 1180, 0.17, dict(look=(1, 0))) + figure('A', 700, 1170, 0.18, dict(look=(-1, 0), map=1))
        return campus(t), fg, 0.5, 0
    if name == 'A_mid':
        return campus(t), figure('A', 540, 640 + bob, 0.72, dict(look=(0.3, -0.3), mouth='closed', brow=0.3, map=1)), 8, 0
    if name in ('map_ins', 'map_ins2'):
        return campus(t), campus_map(540, 960, 900, 680, -4 + 2 * math.sin(t * 2), PEOPLE['A']['skin'][0]), 12, 0
    if name == 'map_hold':
        sl = shape([(-300, 1500), (60, 1220), (140, 1360), (-200, 1700)], 'url(#su_B)', 4)
        return campus(t), sl + campus_map(560, 960 + bob, 900, 680, 5, PEOPLE['B']['skin'][0]), 12, 0
    if name == 'A_ask':
        k = eo(u * 3)
        return campus(t), bust('A', 540, 920, 1.0, dict(mouth='A', jaw=0.4 * k, look=(-0.2, 0), brow=0.4, map=1)), 11, 0
    if name == 'you_listen':
        return campus(t), bust('you', 540, 920, 1.0, dict(mouth='small', brow=0.3, look=(0.6, 0))), 11, 0
    if name == 'you_point':
        return campus(t), bust('you', 460, 900, 0.9, dict(mouth='A', jaw=0.2, look=(0.8, -0.2), point=1, lift=eo(u * 2))), 9, 0
    if name in ('door_far', 'wide_door'):
        k = ease(u)
        dx = (1500 - 500 * k) if name == 'door_far' else (1000 - 420 * k)
        mid = figure('you', 260, 920, 0.45, dict(look=(0.8, 0), point=1)) + figure('A', 800, 900, 0.47, dict(look=(-0.8, 0), mouth='A', map=1))
        carriers = bust('c1', dx - 250, 650, 0.34, dict(look=(-1, 0), brow=0.2)) + bust('c2', dx + 250, 655, 0.34, dict(look=(-1, 0)))
        d = door(dx, 1010, 760, 620, -3)
        hands = hand_grip(dx - 360, 930, 0.8, PEOPLE['c1']['skin'][0], -1) + hand_grip(dx + 360, 910, 0.8, PEOPLE['c2']['skin'][0])
        return campus(t), mid + carriers + d + hands, 2.5, 0
    if name == 'door_hands':
        x = 900 - 300 * u
        fg = door(x - 300, 960, 1100, 1500, -3) + hand_grip(x + 190, 820, 2.2, PEOPLE['c2']['skin'][0])
        return campus(t), fg, 10, 0
    if name == 'stopwatch':
        return campus(t), stopwatch(t, u), 16, 0
    if name == 'you_door':
        back = campus(t) + bust('you', 480, 920, 1.0, dict(mouth='small', look=(1, 0), brow=0.2))
        return back, door(1200 - 200 * u, 960, 700, 2000, -2), 11, 10
    if name == 'door_full':
        return campus(t), door(540 - 120 * u, 960, 1500, 2300, -2) + hand_grip(-120, 900, 2, PEOPLE['c1']['skin'][0], -1), 10, 0
    if name == 'behind':
        k = ease(u * 1.2)
        fg = bust('c1', 310, 560, 0.34, dict(look=(1, 0))) + bust('c2', 810, 570, 0.34, dict(look=(-1, 0), mouth='small'))
        fg += door(560, 830, 760, 600, 3, back=True)
        fg += figure('A', 420 - 300 * k, 1060 + 80 * k, 0.45, dict(look=(-1, 0.5), mouth='small', sweat=1, map=1))
        fg += figure('B', 1000 - 330 * k, 1060 - 120 * k, 0.48, dict(look=(-0.8, 0), mouth='small', map=1))
        return campus(t), fg, 2.5, 0
    if name == 'swap':
        k = ease(u)
        fg = bust('A', 540 - 760 * k, 930, 0.95, dict(look=(-1, 0), sweat=1, mouth='small')) + bust('B', 1300 - 760 * k, 930, 0.95, dict(look=(-0.4, 0), mouth='smile'))
        return campus(t), fg, 11, 0
    if name == 'B_reveal':
        back = campus(t) + bust('B', 580, 920, 0.95, dict(mouth='smile', look=(-0.5, 0), map=1))
        front = door(-150 - 200 * u, 960, 900, 2200, -2)
        return back, front, 0.5 + 10 * (1 - ease(u * 1.5)), 14 * ease(u * 1.5)
    if name == 'compare':
        k = eo(u * 2)
        fg = bust('A', 290, 820, 0.72, dict(look=(0.5, 0), mouth='smile')) + bust('B', 790, 820, 0.72, dict(look=(-0.5, 0), mouth='smile'))
        fg += f'<rect x="537" y="-200" width="6" height="2400" fill="{INK}"/>'
        fg += f'<ellipse cx="790" cy="1130" rx="{260 * k}" ry="{170 * k}" fill="none" stroke="#f2c230" stroke-width="12"/>'
        return campus(t), fg, 9, 0
    if name == 'height':
        k = eo(u * 2.2)
        fg = figure('A', 330, 760, 0.55, dict(look=(0.5, 0))) + figure('B', 760, 712, 0.585, dict(look=(-0.5, 0)))
        fg += f'<line x1="150" y1="663" x2="{150 + 360 * k:.0f}" y2="663" stroke="#f2c230" stroke-width="8" stroke-dasharray="26 14"/>'
        fg += f'<line x1="560" y1="608" x2="{560 + 380 * k:.0f}" y2="608" stroke="#f2c230" stroke-width="8" stroke-dasharray="26 14"/>'
        fg += ink([(980, 680), (980, 600)], 6, col='#f2c230') + ink([(960, 625), (980, 598), (1000, 625)], 6, col='#f2c230')
        return campus(t), fg, 5, 0
    if name == 'B_voice':
        k = (t * 5) % 1
        fg = bust('B', 540, 920, 1.0, dict(mouth='A', jaw=0.35 + 0.2 * math.sin(t * 20), look=(-0.3, 0), map=1))
        for j in range(3):
            r = 180 + (j + k) * 70
            fg += f'<path d="M{540 + r},{1030 - r * 0.5} A{r},{r} 0 0,1 {540 + r},{1030 + r * 0.5}" fill="none" stroke="#f2c230" stroke-width="9" opacity="{1 - (j + k) / 3:.2f}"/>'
        return campus(t), fg, 11, 0
    if name == 'you_react':
        return campus(t), bust('you', 540, 920 + abs(math.sin(t * 7)) * 14, 1.0, dict(mouth='smile', look=(0.6, 0.1))), 11, 0
    if name in ('count', 'count_wide'):
        uu = u if name == 'count' else 1
        return count_board(t, uu), '', 0, 0
    if name == 'noticer':
        k = eo(u * 3)
        return campus(t), bust('c3', 540, 920, 1.0, dict(mouth='shock', shock=k, brow=k, look=(0.4, 0), jaw=0.3 * k)), 11, 0
    if name == 'AB_split':
        fg = bust('A', 290, 860, 0.72, dict(look=(0.4, 0))) + bust('B', 790, 860, 0.72, dict(look=(-0.4, 0)))
        fg += f'<text x="290" y="540" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="120" fill="#f2c230" stroke="{INK}" stroke-width="5">1</text>'
        fg += f'<text x="790" y="540" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="120" fill="#f2c230" stroke="{INK}" stroke-width="5">2</text>'
        fg += f'<rect x="537" y="-200" width="6" height="2400" fill="{INK}"/>'
        return campus(t), fg, 9, 0
    if name == 'you_eyes2':
        return campus(t), bust('you', 540, 900, 1.0, dict(look=(-0.7 + 1.4 * ease(u), 0), lid=0.35, brow=-0.4, mouth='small')), 12, 0
    raise ValueError(name)
def cam_at(i, t):
    s = SHOTS[i]; u = (t - s[0]) / max(0.01, s[1] - s[0])
    k = ease(u) if s[2] not in SNAP else eo(u * 1.6)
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
def caption(img, t):
    cur = [c for c in chunks if c[0] <= t < c[1]]
    if not cur: return img
    s, e, txt = cur[0]; col = (255, 226, 26) if (t - s) >= 3 / FPS else (150, 133, 40)
    d = ImageDraw.Draw(img); f = FONT; bw = d.textlength(txt, font=f)
    if bw > 1000: f = ImageFont.truetype(f'{D}/fredoka.ttf', int(96 * 1000 / bw)); bw = d.textlength(txt, font=f)
    d.text(((W - bw) / 2, 1585), txt, font=f, fill=col, stroke_width=9, stroke_fill=(34, 20, 15))
    return img

if __name__ == '__main__':
    os.makedirs(f'{D}/frames', exist_ok=True)
    if len(sys.argv) > 1 and sys.argv[1] == '--stills':
        ts = [(s[0] + s[1]) / 2 for s in SHOTS]
        print('shots', len(SHOTS), 'max len', max(s[1] - s[0] for s in SHOTS), [(s[2], round(s[1] - s[0], 2)) for s in SHOTS if s[1] - s[0] > 1.4])
        ims = [caption(compose(t), t).resize((270, 480)) for t in ts]
        for p in range(0, len(ims), 12):
            sheet = Image.new('RGB', (270 * 6, 480 * 2))
            for k, im in enumerate(ims[p:p + 12]): sheet.paste(im, ((k % 6) * 270, (k // 6) * 480))
            sheet.save(f'{D}/stills{p // 12}.jpg', quality=88)
        print('stills', len(ims), TOTAL)
    elif len(sys.argv) > 2 and sys.argv[1] == '--range':
        a, b = int(sys.argv[2]), int(sys.argv[3])
        for n in range(a, min(b, NF)):
            t = n / FPS; caption(compose(t), t).save(f'{D}/frames/{n:04d}.png')
    else:
        for n in range(NF):
            t = n / FPS; caption(compose(t), t).save(f'{D}/frames/{n:04d}.png')
            if n % 60 == 0: print(n, '/', NF, flush=True)
        print('done', TOTAL, ST)
