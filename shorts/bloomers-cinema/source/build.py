#!/usr/bin/env python3
"""Pygmalion in the classroom (Rosenthal & Jacobson, 1968) as a fast cinematic code-drawn cartoon.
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
 'kid': dict(skin=('#b07a52', '#87583a'), hair='pigtails', hc='#2a1a12', ribbon='#f2c230', suit=('#e0604a', '#b84434'), iris='#3a2214', tee=True, stripes=True),
 'teach': dict(skin=('#f3cfb0', '#d39f80'), hair='beehive', hc='#a0522d', suit=('#3e8f86', '#2b6a63'), iris='#3d6b5a', glasses=True, cateye=True, cardigan=True),
 'res': dict(skin=('#e9c19e', '#c08f6c'), hair='side', hc='#3a2a1e', suit=('#5f6670', '#3f454d'), tie='#c9a13a', iris='#4a5a6a'),
 't2': dict(skin=('#c98d64', '#9c623f'), hair='crew', hc='#8a8580', suit=('#7a5a3e', '#553d28'), tie='#2f5b4a', iris='#3a2516', glasses=True, stache=True),
 'k1': dict(skin=('#6e4a30', '#4e321e'), hair='curly', hc='#140e0c', suit=('#e8b83a', '#b88a1e'), iris='#2a1a10', glasses=True, tee=True),
 'k2': dict(skin=('#f6d2b5', '#d9a487'), hair='bob', hc='#e2b85c', suit=('#4f7fc0', '#355c94'), iris='#3d6b8a', tee=True),
 'k3': dict(skin=('#f3c6a2', '#cf9475'), hair='crew', hc='#b4502a', suit=('#5a9a5a', '#3e703e'), iris='#3a5a3a', tee=True, freckles=True),
 'k4': dict(skin=('#d9a77f', '#aa7553'), hair='messy', hc='#16100e', suit=('#8a5ab0', '#653d88'), iris='#2a1a10', tee=True),
 'k5': dict(skin=('#a8724e', '#7c4e30'), hair='bun', hc='#3a2214', suit=('#e08a3a', '#b0662a'), iris='#2a1a10', tee=True),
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
    if P.get('cateye'):
        for sx in (-1, 1): g += ink([(sx * 70, -30), (sx * 100, -52)], 5, col='#3a2a20')
    if P.get('freckles'):
        for fx_, fy_ in ((-70, 40), (-56, 50), (-80, 54), (70, 40), (56, 50), (80, 54)): g += f'<circle cx="{fx_}" cy="{fy_}" r="3.2" fill="#a0603a" opacity=".7"/>'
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

# ---------------- props ----------------
def pot(x, y, s, bloom=0.0, T=0.0):
    """Clay pot on a surface at (x,y) (pot bottom). bloom 0 = tiny sprout, 1 = full flower."""
    g = f'<g transform="translate({x:.1f} {y:.1f}) scale({s:.3f})">'
    sway = math.sin(T * 2.2) * 6
    h = 90 + 230 * ease(bloom)
    top = (sway, -150 - h)
    g += ink([(0, -150), (sway * 0.5, -150 - h * 0.5), top], 12, col='#3f7a3a')
    for k, (fy, sx) in enumerate(((0.35, -1), (0.6, 1), (0.8, -1))):
        if bloom < k * 0.25 - 0.1: continue
        lx, ly = sway * fy, -150 - h * fy; L = 70 * min(1, 0.4 + bloom)
        g += shape([(lx, ly), (lx + sx * L * 0.6, ly - L * 0.45), (lx + sx * L, ly - L * 0.1), (lx + sx * L * 0.5, ly + 8)], '#5aa04a', 2.6, 0.3)
    if bloom > 0.55:
        o = ease((bloom - 0.55) / 0.45)
        for k in range(8):
            a = k / 8 * 6.283 + 0.3
            px, py = top[0] + math.cos(a) * 46 * o, top[1] + math.sin(a) * 46 * o
            g += shape(ell(px, py, 34 * o + 4, 22 * o + 3, 10), '#f2a0b8' if k % 2 else '#f7b6c8', 2.4, 0.2)
        g += shape(ell(top[0], top[1], 26 * o + 6, 26 * o + 6, 12), '#f2c230', 2.6, 0.2)
    else:
        g += shape(ell(top[0], top[1] - 8, 16, 24, 10), '#7ab85a', 2.4, 0.2)
    g += shape([(-95, -150), (95, -150), (75, 0), (-75, 0)], '#c8693e', 3.4, 0.3)
    g += shape([(-110, -175), (110, -175), (110, -140), (-110, -140)], '#d97a4a', 3.2, 0.3)
    g += ink([(-60, -120), (-48, -20)], 5, col='#f0a070', op=.6)
    return g + '</g>'

def desk(x, y, s, bloom=None, T=0.0, book=True):
    """School desk, top edge centre at (x,y)."""
    g = f'<g transform="translate({x:.1f} {y:.1f}) scale({s:.3f})">'
    def poly(pts, col): return f'<polygon points="{" ".join(f"{a},{b}" for a, b in pts)}" fill="{col}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
    g += poly([(-400, 70), (400, 70), (380, 420), (-380, 420)], '#8a5a32')
    g += poly([(-380, 0), (380, 0), (420, 70), (-420, 70)], '#b98250')
    g += ink([(-300, 140), (300, 140)], 3, col='#5e3a1e', op=.5) + ink([(-380, 10), (360, 10)], 4, col='#e0b07a', op=.6)
    if book:
        g += shape([(-280, -6), (-60, -16), (-40, 40), (-290, 50)], '#fbf3e2', 2.8, 0.3) + ink([(-160, -10), (-160, 44)], 2.4, op=.6)
    g += '</g>'
    if bloom is not None: g += pot(x + 200 * s, y + 30 * s, 0.55 * s, bloom, T)
    return g

def kid_at_desk(pid, x, y, s, E=None, arm=0.0, bloom=None, T=0.0):
    return bust(pid, x, y, s, E, arm) + desk(x, y + 330 * s, s * 0.9, bloom, T)

# ---------------- sets ----------------
def classroom(T, board='ABC', late=False):
    seed(5); s = '<rect x="-2000" y="-1500" width="6000" height="2700" fill="url(#wall)"/>'
    s += '<rect x="-560" y="330" width="560" height="700" fill="#fff6dd"/>' + ''.join(f'<rect x="{-560 + k * 140}" y="330" width="12" height="700" fill="#6b4a2a"/>' for k in range(5)) + '<rect x="-560" y="680" width="560" height="12" fill="#6b4a2a"/>'
    s += '<polygon points="0,330 0,1030 1500,1700 1500,700" fill="url(#shaft)"/>'
    s += '<rect x="180" y="400" width="1100" height="480" rx="10" fill="#2f4a3c"/><rect x="180" y="400" width="1100" height="480" rx="10" fill="none" stroke="#7a5230" stroke-width="22"/>'
    s += '<rect x="180" y="870" width="1100" height="24" fill="#7a5230"/>'
    s += f'<text x="300" y="560" font-family="DejaVu Serif" font-style="italic" font-size="96" fill="#e8efe6" opacity=".85">{board}</text>'
    seed(6)
    for k in range(4):
        x0, y0 = 300 + R.uniform(0, 600), 640 + R.uniform(0, 180); s += ink([(x0, y0), (x0 + R.uniform(60, 220), y0 + R.uniform(-14, 14))], 3, col='#e8efe6', op=0.5)
    cols = ['#e0604a', '#f2c230', '#4f7fc0', '#5a9a5a', '#8a5ab0', '#e08a3a']
    for k, ch in enumerate('ABCDEF'):
        x = 200 + k * 112
        s += f'<rect x="{x}" y="270" width="96" height="96" rx="8" fill="{cols[k]}" stroke="{INK}" stroke-width="4"/><text x="{x + 48}" y="345" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="70" fill="#fbf6ea">{ch}</text>'
    # clock
    s += shape(ell(960, 300, 62, 62, 20), '#fbf6ea', 4) + ink([(960, 300), (960, 258)], 5) + ink([(960, 300), (960 + 34 * math.cos(T * 0.8), 300 + 34 * math.sin(T * 0.8))], 4, col='#c0392b')
    # flower drawings pinned to the wall
    for k, (px, py) in enumerate(((1340, 420), (1340, 700), (-700, 420))):
        s += f'<rect x="{px}" y="{py}" width="200" height="230" fill="#fbf6ea" stroke="{INK}" stroke-width="3"/>' + f'<circle cx="{px + 100}" cy="{py + 90}" r="34" fill="{cols[k]}"/>' + ink([(px + 100, py + 124), (px + 100, py + 210)], 5, col='#3f7a3a')
    s += '<rect x="-2000" y="1180" width="6000" height="2000" fill="url(#floor)"/>' + ink([(-2000, 1180), (4000, 1180)], 4)
    for yy_ in (1260, 1380, 1560, 1800):
        s += ink([(-2000, yy_), (4000, yy_)], 2, col='#6b4a2a', op=.3)
    if late: s += '<rect x="-2000" y="-1500" width="6000" height="4500" fill="#ffb060" opacity=".12"/>'
    for k in range(24):
        seed(900 + k); x = R.uniform(0, 1100); y = 380 + R.uniform(0, 800) + math.sin(T * 0.8 + k) * 20
        s += f'<circle cx="{x + T * 8 % 40:.1f}" cy="{y:.1f}" r="{R.uniform(1.5, 3.5):.1f}" fill="#fff8e0" opacity="{R.uniform(.3, .8):.2f}"/>'
    return s

def class_rows(T, hands=None, blooms=None, E=None):
    """Wide: back row of 3 kids and front row of 2, hero 'kid' front-right."""
    hands = hands or {}; E = E or {}
    s = ''
    for pid, x in (('k2', 190), ('k4', 540), ('k5', 890)):
        s += kid_at_desk(pid, x, 960, 0.36, dict(look=(0, 0.2), **E.get(pid, {})), hands.get(pid, 0), None, T)
    for pid, x in (('k1', 290), ('k3', 1180)):
        s += kid_at_desk(pid, x, 1120, 0.46, dict(look=(0.2, 0.1), **E.get(pid, {})), hands.get(pid, 0), None, T)
    s += kid_at_desk('kid', 780, 1120, 0.46, dict(look=(-0.2, 0.1), **E.get('kid', {})), hands.get('kid', 0), blooms, T)
    return s

def lounge(T):
    seed(7); s = '<rect x="-2000" y="-1500" width="6000" height="4500" fill="url(#lounge)"/>'
    s += '<rect x="700" y="260" width="520" height="640" fill="#fff6dd"/>' + ''.join(f'<rect x="{700 + k * 173}" y="260" width="10" height="640" fill="#6b4a2a"/>' for k in range(4))
    s += '<polygon points="700,260 700,900 -400,1500 -400,600" fill="url(#shaft3)"/>'
    for k in range(5):  # filing cabinet + mugs shelf
        s += f'<rect x="{-60}" y="{420 + k * 150}" width="300" height="140" fill="#8a9a8a" stroke="{INK}" stroke-width="4"/><rect x="{60}" y="{480 + k * 150}" width="60" height="16" rx="6" fill="#4a4a40"/>'
    s += '<rect x="-2000" y="1220" width="6000" height="2000" fill="url(#floor)"/>'
    return s

def school_ext(T):
    s = '<rect x="-2000" y="-1500" width="6000" height="4500" fill="url(#sky)"/>'
    s += f'<circle cx="{820 + T * 3:.1f}" cy="420" r="110" fill="#fff0b0" opacity=".95"/><circle cx="{820 + T * 3:.1f}" cy="420" r="220" fill="url(#bok)"/>'
    s += fill([(-400, 900), (100, 640), (500, 780), (900, 600), (1500, 860), (1500, 1300), (-400, 1300)], '#a8a070', 0.4)
    s += fill([(-400, 1000), (300, 840), (800, 960), (1500, 880), (1500, 1300), (-400, 1300)], '#8f9a5e', 0.4)
    # stucco school with red tile roof
    s += shape([(40, 860), (1040, 860), (1040, 1300), (40, 1300)], '#f1dcc0', 4)
    s += shape([(0, 870), (540, 730), (1080, 870)], '#c2552f', 4)
    for k in range(4):
        x = 110 + k * 240
        if k == 2: continue
        s += f'<rect x="{x}" y="950" width="150" height="150" fill="#6fa8c8" stroke="{INK}" stroke-width="5"/>' + ink([(x + 75, 950), (x + 75, 1100)], 3)
    s += f'<rect x="590" y="1030" width="140" height="270" fill="#7a4a2a" stroke="{INK}" stroke-width="5"/>'
    s += f'<rect x="330" y="880" width="420" height="70" rx="8" fill="#fbf6ea" stroke="{INK}" stroke-width="4"/><text x="540" y="932" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="46" fill="{INK}">OAK SCHOOL</text>'
    # palm tree
    s += ink([(1010, 1320), (990, 1000), (960, 700)], 26, col='#7a5a3a')
    for k in range(7):
        a = -2.9 + k * 0.45 + math.sin(T * 1.5 + k) * 0.05
        s += shape([(960, 700), (960 + math.cos(a) * 140, 700 + math.sin(a) * 140 - 30), (960 + math.cos(a) * 260, 700 + math.sin(a) * 260 + 40), (960 + math.cos(a) * 140, 700 + math.sin(a) * 140 + 10)], '#4f8a3a', 2.8, 0.3)
    s += '<rect x="-2000" y="1300" width="6000" height="2000" fill="#c9b48a"/>' + ink([(-2000, 1300), (4000, 1300)], 4)
    return s

def table_bg(col='#9a6436'):
    seed(8); s = '<rect x="-2000" y="-1500" width="6000" height="4500" fill="url(#wood)"/>'
    for k in range(22):
        x = R.uniform(-300, 1400); y = R.uniform(0, 1900); s += ink([(x, y), (x + R.uniform(120, 320), y + R.uniform(-10, 10))], 2.4, col='#3a220f', op=.35)
    return s

def booklet(T, u):
    s = table_bg()
    s += '<rect x="250" y="440" width="600" height="840" fill="#00000040" transform="rotate(-4 540 860)"/>'
    g = '<g transform="rotate(-4 540 860)">'
    g += f'<rect x="230" y="420" width="600" height="840" fill="url(#paper)" stroke="{INK}" stroke-width="5"/>'
    g += f'<rect x="230" y="420" width="600" height="150" fill="#2f5b8a"/><text x="530" y="490" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="40" fill="#fbf6ea">TEST OF</text><text x="530" y="545" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="34" fill="#fbf6ea">INFLECTED ACQUISITION</text>'
    g += f'<text x="280" y="640" font-family="DejaVu Sans Mono" font-size="34" fill="{INK}">NAME: ________</text><text x="280" y="700" font-family="DejaVu Sans Mono" font-size="34" fill="{INK}">GRADE: 1</text>'
    for r in range(6):
        for c in range(4):
            cx, cy = 330 + c * 120, 790 + r * 72
            on = (r * 4 + c) < u * 18 and c == (r * 7 + 1) % 4
            g += f'<circle cx="{cx}" cy="{cy}" r="22" fill="{"#22140f" if on else "none"}" stroke="{INK}" stroke-width="3"/>'
            g += f'<text x="{cx - 52}" y="{cy + 10}" font-family="DejaVu Sans" font-size="26" fill="{INK}">{"ABCD"[c]}</text>' if r == 0 else ''
    g += '</g>'
    px, py = 330 + 360 * ease(u), 780 + 380 * ease(u)
    s += g + f'<g transform="translate({px:.0f} {py:.0f}) rotate(35)">' + shape([(-14, 0), (14, 0), (14, -420), (-14, -420)], '#f2c230', 3) + shape([(-14, 0), (14, 0), (0, 40)], '#f1d2a6', 2.4) + shape([(-14, -420), (14, -420), (14, -470), (-14, -470)], '#e88a9a', 2.4) + '</g>'
    return s

NAMES = ['ANA R.', 'TOMMY K.', 'LUIS M.', 'JUNE P.']
def namelist(T, u, circle=0.0):
    s = table_bg()
    s += f'<rect x="200" y="330" width="680" height="1060" rx="24" fill="#8a5a32" stroke="{INK}" stroke-width="5"/>'
    s += f'<rect x="240" y="420" width="600" height="940" fill="url(#paper)" stroke="{INK}" stroke-width="4"/>'
    s += f'<rect x="420" y="300" width="240" height="90" rx="14" fill="#b7bcc2" stroke="{INK}" stroke-width="5"/>'
    s += f'<text x="540" y="510" text-anchor="middle" font-family="DejaVu Sans Mono" font-weight="bold" font-size="40" fill="{INK}">EXPECTED TO</text><text x="540" y="562" text-anchor="middle" font-family="DejaVu Sans Mono" font-weight="bold" font-size="40" fill="{INK}">"SPURT AHEAD"</text>'
    s += ink([(280, 600), (800, 600)], 3)
    s += f'<text x="290" y="655" font-family="DejaVu Sans Mono" font-size="32" fill="#7a5230">GRADE 1 — ROOM 3</text>'
    for k, nm in enumerate(NAMES):
        y = 740 + k * 100; vis = ease((u * 1.4 - k * 0.15) * 4)
        if vis <= 0: continue
        s += f'<text x="330" y="{y}" font-family="DejaVu Sans Mono" font-weight="bold" font-size="54" fill="{INK}" opacity="{vis:.2f}">{nm}</text>'
        s += ink([(700, y - 20), (730, y), (790, y - 60)], 8 * vis, col='#c0392b')
    if circle > 0:
        s += f'<ellipse cx="460" cy="637" rx="{200 * circle:.0f}" ry="{50 * circle:.0f}" fill="none" stroke="#c0392b" stroke-width="10"/>'
    return s

def hat(T, u, pull=0.0, tumble=0.0):
    s = table_bg()
    s += '<ellipse cx="540" cy="1260" rx="380" ry="70" fill="#00000040"/>'
    # slips flying up when tumbling
    seed(33)
    for k in range(9):
        a = R.uniform(-1, 1); ph = (T * 2.2 + k * 0.37) % 1
        if tumble > 0:
            x = 540 + a * 260 * ph; y = 800 - 520 * math.sin(math.pi * ph) * tumble
            s += f'<g transform="translate({x:.0f} {y:.0f}) rotate({ph * 360 * (1 if k % 2 else -1):.0f})"><rect x="-60" y="-24" width="120" height="48" fill="#fbf6ea" stroke="{INK}" stroke-width="3"/></g>'
    s += f'<ellipse cx="540" cy="1250" rx="380" ry="60" fill="#1e1a22" stroke="{INK}" stroke-width="5"/>'
    s += f'<polygon points="270,760 810,760 790,1240 290,1240" fill="#2a2530" stroke="{INK}" stroke-width="5"/>'
    s += f'<polygon points="282,1110 798,1110 796,1170 284,1170" fill="#c0392b" stroke="{INK}" stroke-width="4"/>'
    s += fill(ell(540, 760, 270, 52, 18), '#0e0c12') + ink(ell(540, 760, 270, 52, 18), 4, True)
    s += ink([(330, 820), (350, 1200)], 6, col='#ffffff', op=.15)
    if pull > 0:  # hand pulls a slip up
        hy = 760 - 420 * ease(pull)
        s += f'<g transform="translate(560 {hy:.0f}) rotate(-6)"><rect x="-110" y="-40" width="220" height="80" fill="#fbf6ea" stroke="{INK}" stroke-width="4"/><text y="16" text-anchor="middle" font-family="DejaVu Sans Mono" font-weight="bold" font-size="40" fill="{INK}">ANA R.</text></g>'
        sk = PEOPLE['res']['skin'][0]
        s += shape([(600, hy - 70), (680, hy - 120), (760, hy - 70), (740, hy + 10), (640, hy + 20)], sk, 3.4)
        s += shape([(700, hy - 100), (1300, hy - 480), (1300, hy - 300), (740, hy + 0)], 'url(#su_res)', 3.6)
    return s

def calendar(T, u, flip=False):
    s = '<rect x="-2000" y="-1500" width="6000" height="4500" fill="url(#wall)"/><rect x="-2000" y="-1500" width="6000" height="4500" fill="url(#shaft2)"/>'
    months = ['SEPT 1964', 'NOV 1964', 'JAN 1965', 'MAR 1965', 'MAY 1965'] if flip else ['1964']
    idx = min(len(months) - 1, int(u * len(months) * 1.05)) if flip else 0
    s += '<circle cx="540" cy="360" r="16" fill="#22140f"/>' + ink([(540, 360), (420, 470)], 3) + ink([(540, 360), (660, 470)], 3)
    s += f'<rect x="250" y="470" width="580" height="760" fill="url(#paper)" stroke="{INK}" stroke-width="5"/>'
    s += f'<rect x="250" y="470" width="580" height="170" fill="#c0392b"/><text x="540" y="590" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="{86 if not flip else 70}" fill="#fbf6ea">{months[idx]}</text>'
    for r in range(5):
        for c in range(7):
            s += f'<rect x="{275 + c * 77}" y="{670 + r * 105}" width="70" height="96" fill="none" stroke="{INK}" stroke-width="2" opacity=".5"/>'
            s += f'<text x="{282 + c * 77}" y="{700 + r * 105}" font-family="DejaVu Sans" font-size="24" fill="{INK}" opacity=".7">{(r * 7 + c) % 31 + 1}</text>'
    if flip:  # page tearing away
        ph = (u * len(months) * 1.05) % 1
        if idx < len(months) - 1 and ph > 0.5:
            k = (ph - 0.5) * 2
            s += f'<g transform="translate({540 + k * 500:.0f} {470 - k * 300:.0f}) rotate({k * 50:.0f})"><rect x="-290" y="0" width="580" height="760" fill="#f3ead6" stroke="{INK}" stroke-width="4" opacity="{1 - k * .6:.2f}"/></g>'
    return s

def meter(T, u):
    s = '<rect x="-2000" y="-1500" width="6000" height="4500" fill="#2f4a3c"/>'
    s += f'<rect x="160" y="420" width="760" height="980" fill="url(#paper)" stroke="{INK}" stroke-width="5"/>'
    for k in range(7): s += ink([(220, 1300 - k * 130), (880, 1300 - k * 130)], 2, op=.25)
    s += f'<polyline points="220,480 220,1300 880,1300" fill="none" stroke="{INK}" stroke-width="6"/>'
    v = 27 * ease(min(1, u * 1.5))
    h = 760 * v / 30
    s += f'<rect x="430" y="{1300 - h:.1f}" width="220" height="{h:.1f}" fill="#5aa04a" stroke="{INK}" stroke-width="5"/>'
    s += f'<text x="540" y="{1260 - h:.0f}" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="120" fill="#c0392b">+{int(round(v))}</text>'
    s += f'<text x="540" y="1370" text-anchor="middle" font-family="DejaVu Sans Mono" font-weight="bold" font-size="40" fill="{INK}">IQ POINTS · GRADE 1</text>'
    return s

def stamp(txt, x, y, k, rot=-12, col='#c0392b', size=1.0, box=True):
    if k <= 0: return ''
    sc = size * (1 + 1.6 * (1 - ease(min(1, k * 3))))
    return (f'<g transform="translate({x} {y}) rotate({rot}) scale({sc:.2f})" opacity="{min(1, k * 4):.2f}">'
            + (f'<rect x="-300" y="-80" width="600" height="160" rx="16" fill="none" stroke="{col}" stroke-width="14"/>' if box else '') +
            f'<text y="44" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="120" fill="{col}">{txt}</text></g>')

DEFS = '<defs>' + ''.join(defs_for(p) for p in PEOPLE) + '''
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe3cf"/><stop offset="1" stop-color="#93b89c"/></linearGradient>
<linearGradient id="lounge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9d4a8"/><stop offset="1" stop-color="#b89462"/></linearGradient>
<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b98652"/><stop offset="1" stop-color="#7a4e2c"/></linearGradient>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ab4d8"/><stop offset=".7" stop-color="#f6d6a0"/><stop offset="1" stop-color="#f3b878"/></linearGradient>
<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a6436"/><stop offset="1" stop-color="#5e3a1e"/></linearGradient>
<linearGradient id="paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf3e2"/><stop offset="1" stop-color="#e6d6b6"/></linearGradient>
<linearGradient id="shaft" x1="0" y1="0" x2="1" y2="0.4"><stop offset="0" stop-color="#fff2c8" stop-opacity=".5"/><stop offset="1" stop-color="#fff2c8" stop-opacity="0"/></linearGradient>
<linearGradient id="shaft3" x1="1" y1="0" x2="0" y2="0.4"><stop offset="0" stop-color="#fff2c8" stop-opacity=".5"/><stop offset="1" stop-color="#fff2c8" stop-opacity="0"/></linearGradient>
<linearGradient id="shaft2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6dc" stop-opacity=".7"/><stop offset="1" stop-color="#fff6dc" stop-opacity="0"/></linearGradient>
<radialGradient id="bok" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3c4" stop-opacity=".8"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
</defs>'''

# ---------------- captions -> one shot per chunk ----------------
CAPS = [['Imagine', 'your teacher', 'is secretly told', "you're about to get", 'a lot smarter.'],
        ['In 1964,', 'Harvard researchers', 'gave every child', 'at a California', 'school', 'a test.'],
        ['Then they told', 'the teachers', 'which kids', 'would soon BLOOM.'],
        ['But those names', 'were picked', 'completely', 'at RANDOM.'],
        ['By the end', 'of the year,', 'the bloomers', 'really had bloomed.'],
        ['First graders', 'on the list', 'jumped', '27 IQ POINTS.'],
        ['Nothing changed', 'but what', 'their teachers', 'EXPECTED.'],
        ['Who expected', 'YOU to bloom?', 'Comment below.']]
chunks = []
for i, cs in enumerate(CAPS):
    tot = sum(len(c) + 4 for c in cs); tt = ST[i]
    for k, c in enumerate(cs):
        d = dur[i] * (len(c) + 4) / tot
        chunks.append([tt, tt + d + (0.08 if k == len(cs) - 1 else 0), c, i]); tt += d
SPEC = [
 [('eyes', (540, 900, 2.5), (540, 890, 3.0), 0, 's'), ('teacher_desk', (540, 1000, 1.05), (540, 980, 1.2), 0, 's'), ('whisper', (560, 960, 1.0), (560, 940, 1.15), 1, 's'),
  ('kid_mid', (540, 1000, 1.1), (540, 980, 1.3), 0, 's'), ('teacher_close', (540, 900, 1.4), (540, 880, 1.7), 0, 's')],
 [('calendar', (540, 860, 1.0), (540, 860, 1.15), 0, 's'), ('res_enter', (540, 980, 1.05), (560, 960, 1.25), 0, 's'), ('class_wide', (540, 1000, 1.0), (540, 990, 1.1), 0, 's'),
  ('booklet', (540, 880, 1.0), (540, 860, 1.25), 1, 's'), ('school_ext', (540, 960, 1.0), (540, 940, 1.12), 0, 's'), ('kid_test', (540, 940, 1.2), (540, 920, 1.45), 0, 's')],
 [('list', (540, 860, 1.0), (540, 840, 1.2), 0, 's'), ('teachers', (560, 980, 1.0), (560, 960, 1.15), 0, 's'), ('focus_kid', (540, 1000, 1.0), (540, 990, 1.08), 0, 's'),
  ('sprout', (700, 1180, 1.6), (700, 1160, 2.0), -1, 's')],
 [('hat', (540, 940, 1.0), (540, 900, 1.2), 0, 's'), ('slip', (540, 700, 1.5), (540, 680, 1.75), 0, 's'), ('hat2', (540, 900, 1.1), (540, 880, 1.25), 0, 'shake'),
  ('kid_snap', (540, 1000, 1.0), (540, 900, 2.4), 0, 'snap')],
 [('cal_flip', (540, 860, 1.0), (540, 860, 1.15), 0, 's'), ('class_hands', (540, 1000, 1.0), (540, 990, 1.12), 1, 's'), ('kid_hand', (540, 960, 1.05), (540, 930, 1.25), 0, 's'),
  ('bloom', (700, 1170, 1.6), (700, 1120, 2.0), 0, 's')],
 [('row1', (540, 1000, 1.0), (540, 980, 1.12), 0, 's'), ('list2', (480, 720, 1.5), (470, 700, 1.65), 0, 's'), ('jump', (540, 960, 1.1), (540, 900, 1.4), 0, 'shake'),
  ('meter', (540, 960, 0.95), (540, 900, 1.25), 0, 'snap')],
 [('kid_same', (540, 940, 1.2), (540, 920, 1.35), 0, 's'), ('desks', (540, 1000, 1.0), (540, 990, 1.1), 0, 's'), ('teacher_eyes', (540, 900, 2.6), (540, 890, 3.1), 0, 's'),
  ('teacher_warm', (540, 1000, 1.0), (540, 980, 1.15), -1, 's')],
 [('you_turn', (540, 940, 1.2), (540, 920, 1.4), 0, 's'), ('flower_end', (700, 1170, 1.6), (700, 1160, 1.9), 0, 's'), ('end_wide', (540, 1000, 1.25), (540, 1000, 1.0), 0, 's')],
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

def bloom_at(t):
    """Hero's desk plant over the story."""
    return 0.0 if t < ST[4] else ease((t - ST[4]) / 2.6)

def draw(name, t, u):
    """returns (bg_svg, fg_svg, bg_blur, fg_blur) in world space"""
    bl = bloom_at(t)
    if name == 'eyes':
        return classroom(t), bust('kid', 540, 900, 1.0, dict(look=(-0.4, -0.2), glint=1, mouth='small')), 10, 0
    if name == 'teacher_desk':
        fg = bust('teach', 540, 900, 0.8, dict(look=(0.2, 0.8), mouth='closed', brow=0.2)) + desk(540, 1210, 1.1, None, t)
        fg += '<g transform="translate(470 1160) rotate(-8)"><rect x="-130" y="-40" width="260" height="90" fill="#e9c97a" stroke="#22140f" stroke-width="4"/><text y="18" text-anchor="middle" font-family="DejaVu Sans Mono" font-weight="bold" font-size="34" fill="#22140f">CONFIDENTIAL</text></g>'
        return classroom(t), fg, 8, 0
    if name == 'whisper':
        fg = bust('res', 300, 930, 0.82, dict(look=(1, 0.1), mouth='A' if math.sin(t * 14) > 0 else 'small', brow=0.2))
        fg += bust('teach', 800, 960, 0.82, dict(look=(-0.8, 0), mouth='small', brow=0.8 * eo(u * 2), shock=0.3 * eo(u * 2)))
        return lounge(t), fg, 7, 0
    if name in ('kid_mid', 'kid_test', 'kid_same'):
        E = dict(look=(0.5, -0.2), mouth='smile', brow=0.2) if name == 'kid_mid' else (dict(look=(0, 0.8), mouth='count', tt=t, brow=0.5, lid=0.2) if name == 'kid_test' else dict(look=(0, 0), mouth='smile'))
        fg = kid_at_desk('kid', 540, 860, 0.95, E, 0, bl if name == 'kid_same' else (0.0 if name == 'kid_mid' else None), t)
        if name == 'kid_test': fg += f'<g transform="translate(820 1180) rotate(-25)">' + shape([(-12, 0), (12, 0), (12, -300), (-12, -300)], '#f2c230', 3) + shape([(-12, 0), (12, 0), (0, 34)], '#f1d2a6', 2.4) + '</g>'
        return classroom(t), fg, 9, 0
    if name == 'teacher_close':
        return classroom(t), bust('teach', 540, 900, 1.0, dict(look=(-0.8, 0.1), mouth='smile', brow=0.4, glint=1)), 10, 0
    if name == 'calendar':
        return calendar(t, u), '', 0, 0
    if name == 'cal_flip':
        return calendar(t, u, True), '', 0, 0
    if name == 'res_enter':
        x = lerp(820, 600, eo(u * 1.5))
        fg = bust('res', x, 900, 0.85, dict(look=(-0.6, 0.2), mouth='smile'))
        fg += f'<g transform="translate({x - 230:.0f} 1240) rotate(-10)"><rect x="-120" y="-160" width="240" height="320" rx="14" fill="#8a5a32" stroke="#22140f" stroke-width="4"/><rect x="-100" y="-130" width="200" height="270" fill="#fbf3e2"/></g>'
        return classroom(t), fg, 7, 0
    if name in ('class_wide', 'desks', 'end_wide'):
        E = {'kid': dict(mouth='smile')} if name != 'class_wide' else {}
        fg = class_rows(t, None, bl if name != 'class_wide' else None, E)
        if name == 'class_wide':
            fg += bust('res', 1000 - 200 * ease(u), 880, 0.5, dict(look=(-1, 0.4), mouth='small'))
        if name in ('desks', 'end_wide'):
            fg += bust('teach', 70 + 30 * u, 900, 0.5, dict(look=(1, 0.3), mouth='smile'))
        return classroom(t, 'Grade 1', late=name != 'class_wide'), fg, 1.5, 0
    if name == 'booklet':
        return booklet(t, u), '', 0, 0
    if name == 'school_ext':
        return school_ext(t), '', 0, 0
    if name in ('list', 'list2'):
        return namelist(t, 1.0 if name == 'list2' else u, eo(u * 2.5) if name == 'list2' else 0), '', 0, 0
    if name == 'teachers':
        fg = bust('t2', 290, 930, 0.8, dict(look=(0.5, 0.9), mouth='small', brow=0.6)) + bust('teach', 790, 950, 0.8, dict(look=(-0.4, 0.9), brow=0.8, mouth='A' if u > 0.5 else 'closed', jaw=0.2))
        fg += '<g transform="translate(540 1420) rotate(4)"><rect x="-260" y="-150" width="520" height="300" fill="url(#paper)" stroke="#22140f" stroke-width="5"/>' + ''.join(f'<rect x="-200" y="{-100 + k * 50}" width="{300 - k * 30}" height="18" fill="#22140f" opacity=".7"/>' for k in range(5)) + '</g>'
        return lounge(t), fg, 7, 0
    if name == 'focus_kid':
        # teacher big in the foreground (sharp -> blurred), the kid sharpens in the back
        back = classroom(t) + kid_at_desk('kid', 640, 900, 0.5, dict(look=(-0.3, -0.1), mouth='smile'), 0, 0.0, t)
        front = bust('teach', 150, 1150, 1.25, dict(look=(1, 0), mouth='smile', brow=0.3))
        k2 = ease(u * 1.3)
        return back, front, 0.5 + 9 * (1 - k2), 12 * k2
    if name in ('sprout', 'bloom', 'flower_end'):
        b = {'sprout': 0.0, 'bloom': ease(u * 1.1), 'flower_end': 1.0}[name]
        fg = kid_at_desk('kid', 540, 860, 0.95, dict(look=(0.8, 0.4), mouth='smile' if b > 0.3 else 'small', brow=0.4 * b), 0, b, t)
        return classroom(t, late=b > 0), fg, 9, 0
    if name == 'hat':
        return hat(t, u, pull=eo((u - 0.2) * 1.6)), '', 0, 0
    if name == 'slip':
        return hat(t, u, pull=1.0), '', 0, 0
    if name == 'hat2':
        return hat(t, u, tumble=1.0), '', 0, 0
    if name == 'kid_snap':
        fg = kid_at_desk('kid', 540, 860, 0.95, dict(look=(0, 0), mouth='closed', brow=0.1), 0, None, t)
        return classroom(t), fg + stamp('RANDOM', 540, 1080, (u - 0.25) * 1.5, size=0.42), 9, 0
    if name == 'class_hands':
        hands = {'kid': eo(u * 2.5), 'k1': eo((u - .3) * 2.5), 'k5': eo((u - .15) * 2.5)}
        fg = class_rows(t, hands, bl, {'kid': dict(mouth='grin'), 'k1': dict(mouth='smile'), 'k5': dict(mouth='smile')})
        return classroom(t, '2 + 3 = ?', late=True), fg, 1.5, 0
    if name == 'kid_hand':
        fg = kid_at_desk('kid', 600, 880, 0.9, dict(look=(-0.4, -0.3), mouth='grin', brow=0.5), eo(u * 2), bl, t)
        return classroom(t, late=True), fg, 9, 0
    if name == 'row1':
        fg = ''.join(bust(p, x, 940, 0.55, dict(mouth='grin' if p == 'kid' else 'smile', look=(0, 0), brow=0.3)) for p, x in (('k2', 200), ('kid', 540), ('k1', 880)))
        fg += ''.join(stamp('★', x + 120, 720, (u - 0.1 - j * 0.15) * 2, 0, '#f2c230', box=False) for j, x in enumerate((200, 540, 880)))
        return classroom(t, 'Grade 1', late=True), fg, 8, 0
    if name == 'jump':
        hop = abs(math.sin(u * math.pi * 2)) * 80
        fg = bust('kid', 540, 900 - hop, 0.95, dict(mouth='grin', brow=0.8, shock=0.4, look=(0, -0.2)), arm=1.0)
        for k2 in range(5):
            a = -2.6 + k2 * 0.3; fg += ink([(540 + math.cos(a) * 320, 900 - hop + math.sin(a) * 320), (540 + math.cos(a) * 400, 900 - hop + math.sin(a) * 400)], 8, col='#f2c230')
        return classroom(t, late=True), fg, 10, 0
    if name == 'meter':
        return meter(t, u), '', 0, 0
    if name == 'teacher_eyes':
        return classroom(t, late=True), bust('teach', 540, 900, 1.0, dict(look=(0.5, 0.3), mouth='smile', glint=1, brow=0.3)), 10, 0
    if name == 'teacher_warm':
        fg = kid_at_desk('kid', 700, 900, 0.75, dict(look=(-0.8, 0), mouth='grin', brow=0.3), 0, bl, t)
        fg += bust('teach', 260, 980, 0.8, dict(look=(1, 0.3), mouth='smile', brow=0.4))
        return classroom(t, late=True), fg, 8, 0
    if name == 'you_turn':
        return classroom(t, late=True), kid_at_desk('kid', 540, 860, 0.95, dict(look=(0, 0), mouth='smile', brow=0.3, browskew=14), 0, None, t), 10, 0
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

