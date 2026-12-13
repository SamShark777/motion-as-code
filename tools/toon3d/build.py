"""Toon3D explainer builder (style id "toon3d", Shivam 2026-12-13 — the channel's brand style).

    python3 tools/toon3d/build.py <workdir> [--music <ogg>] [--workers 2]

<workdir>/page.html   the scene page (copy template.html, keep the engine, rewrite the SCENES/sceneAt/models part)
<workdir>/anchors.json optional {"<scene index>": [["<word in narration>", <script time>], ...]} — pins an animation
                       moment (script time) to the moment that word is spoken
<workdir>/sfx.json     optional [[<script time>, "<audio/sfx file stem>", <gain 0-1>], ...]  (never whoosh_*)
Writes <workdir>/final.mp4 (1080x1920, 30 fps, narration + SFX + ducked music, word captions in the video).

Steps: 1) Kokoro af_heart ("Heart", One More style) speaks each sentence of every SCENES[].text;
2) each scene is re-timed to its narration (output length = speech + 0.75 s, at least 62% of the scene's
   script length), with anchors as extra piecewise-linear pins; captions are timed per word from the audio;
3) headless Chrome renders every frame through window.__renderMapped(scriptTime, outputTime) in N workers;
4) numpy mix + loudnorm -14 LUFS; 5) ffmpeg H.264 CRF 18.
Needs: pip kokoro-onnx soundfile numpy playwright; npm three@0.160.0 mp4-muxer@5.2.2 @fontsource/lilita-one@5
@fontsource/poppins@5 in tools/toon3d/node_modules (CDN calls are served from there); google-chrome.
"""
import argparse, asyncio, base64, json, math, os, re, subprocess, sys
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
SR = 48000


def scenes_from(page):
    s = page.read_text()
    blk = s[s.index('const SCENES = ['):s.index('];', s.index('const SCENES = ['))]
    return [dict(t0=float(a), t1=float(b), text=c) for a, b, c in
            re.findall(r'\{t0:([\d.]+),\s*t1:([\d.]+),\s*text:"(.*?)"\}', blk)]


def tts(scenes, wd):
    import soundfile as sf
    from kokoro_onnx import Kokoro
    cache = Path.home() / ".cache" / "kokoro"; cache.mkdir(parents=True, exist_ok=True)
    for f in ["kokoro-v1.0.onnx", "voices-v1.0.bin"]:
        if not (cache / f).exists() or (cache / f).stat().st_size < 1e6:
            subprocess.run(["curl", "-sSL", "-o", str(cache / f),
                            f"https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/{f}"], check=True)
    k = Kokoro(str(cache / "kokoro-v1.0.onnx"), str(cache / "voices-v1.0.bin"))
    (wd / "vo").mkdir(exist_ok=True); out = []
    for si, sc in enumerate(scenes):
        for j, s in enumerate([x for x in re.split(r'(?<=[.?!])\s+', sc['text'].strip()) if x]):
            say = s.replace('PSI', 'P S I').replace('RPM', 'R P M').replace('...', '.')
            a, sr = k.create(say, voice='af_heart', speed=1.0, lang='en-us')
            fn = wd / "vo" / f"s{si:02d}_{j}.wav"; sf.write(fn, a, sr)
            fr = int(sr * 0.01); e = np.array([np.sqrt(np.mean(a[i:i + fr] ** 2)) for i in range(0, len(a) - fr, fr)])
            on = np.where(e > max(e.max() * 0.04, 1e-4))[0]
            out.append(dict(scene=si, text=s, file=str(fn), on=on[0] * .01, off=(on[-1] + 1) * .01))
    return out


def syl(w):
    w = re.sub(r"[^a-z]", "", w.lower()); n = len(re.findall(r"[aeiouy]+", w)) - (1 if w.endswith("e") and not w.endswith("le") and len(w) > 3 else 0)
    return max(1, n) + 0.08 * len(w)


def timing(scenes, lines, anchors):
    GAP, LEAD = 0.28, 0.3; segs, words, place, o = [], [], [], 0.0
    for si, sc in enumerate(scenes):
        Ls = sc['t1'] - sc['t0']; ls = [l for l in lines if l['scene'] == si]
        N = LEAD + sum(l['off'] - l['on'] for l in ls) + GAP * (len(ls) - 1)
        O = max(N + 0.75, 0.62 * Ls)
        if si == len(scenes) - 1: O = max(N + 1.6, min(Ls, N + 4))
        t = o + LEAD + max(0, (O - N - 0.75) * 0.35); w0 = len(words)
        for l in ls:
            place.append(dict(file=l['file'], at=t - l['on']))
            ws = l['text'].split(); wt = [syl(w) + (0.6 if re.search(r'[,.:?!]$', w) else 0) for w in ws]; tot = sum(wt); span = l['off'] - l['on']; c = t
            for w, x in zip(ws, wt):
                d = x / tot * span; words.append(dict(w=re.sub(r'[.,:!]+$', '', w).replace('...', ''), t0=round(c, 3), t1=round(c + d, 3))); c += d
            t += span + GAP
        pts = [(o, sc['t0'])]
        for sub, st in anchors.get(str(si), []):
            hit = next((w['t0'] for w in words[w0:] if sub.lower() in w['w'].lower()), None)
            if hit is not None and sc['t0'] < st < sc['t1']: pts.append((hit, st))
        pts.append((o + O, sc['t1'])); pts.sort()
        pts = [p for i, p in enumerate(pts) if i == 0 or (p[0] > pts[i - 1][0] and p[1] > pts[i - 1][1])]
        if pts[-1] != (o + O, sc['t1']): pts[-1] = (o + O, sc['t1'])
        segs.append(dict(o0=o, o1=o + O, pts=pts)); o += O
    return dict(segs=segs, words=words, place=place, total=o)


def to_script(T, to):
    for s in T['segs']:
        if to < s['o1'] or s is T['segs'][-1]:
            p = s['pts']
            for (a, x), (b, y) in zip(p, p[1:]):
                if to <= b or (b, y) == p[-1]: return x + (y - x) * min(1, max(0, (to - a) / (b - a)))


def to_out(T, ts):
    for s in T['segs']:
        p = s['pts']
        for (a, x), (b, y) in zip(p, p[1:]):
            if x <= ts <= y: return a + (b - a) * (ts - x) / (y - x)
    return None


NM = HERE / "node_modules"
MAP = {'three@0.160.0/': NM / 'three', 'mp4-muxer@5.2.2/': NM / 'mp4-muxer', '@fontsource/lilita-one@5/': NM / '@fontsource/lilita-one', '@fontsource/poppins@5/': NM / '@fontsource/poppins'}


async def _route(r):
    u = r.request.url
    for k, v in MAP.items():
        if k in u:
            p = str(v / u.split(k, 1)[1]); ct = 'application/javascript' if p.endswith(('js', 'mjs')) else 'font/woff2'
            return await r.fulfill(path=p, headers={'content-type': ct, 'access-control-allow-origin': '*'})
    await r.abort()


async def _worker(page, T, a, b, fdir):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await br.new_page(viewport={'width': 420, 'height': 900})
        await pg.route('https://cdn.jsdelivr.net/**', _route)
        await pg.add_init_script('window.__noLoop=true')
        await pg.goto('file://' + str(page)); await pg.wait_for_function('window.__ready===true', timeout=90000)
        await pg.evaluate('window.__setSize(1080,1920)'); await pg.evaluate('(w)=>{window.__cap=w}', T['words'])
        for i in range(a, b):
            fn = fdir / f'{i:05d}.jpg'
            if fn.exists(): continue
            to = i / 30
            d = await pg.evaluate(f"(()=>{{window.__renderMapped({to_script(T, to)},{to}); return document.getElementById('out').toDataURL('image/jpeg',0.93);}})()")
            fn.with_suffix('.tmp').write_bytes(base64.b64decode(d.split(',')[1])); os.rename(fn.with_suffix('.tmp'), fn)
        await br.close()


def render(page, T, wd, workers):
    fdir = wd / "frames"; fdir.mkdir(exist_ok=True); n = math.ceil(T['total'] * 30); step = math.ceil(n / workers)
    procs = [subprocess.Popen([sys.executable, __file__, "--_worker", str(page), str(wd), str(i * step), str(min(n, (i + 1) * step))]) for i in range(workers)]
    for p in procs: p.wait()
    assert len(list(fdir.glob('*.jpg'))) >= n, "missing frames"


def load(f):
    a = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(a, np.float32).copy()


def mix(T, wd, music, sfx_events):
    import soundfile as sf
    N = int((T['total'] + 0.3) * SR); voice = np.zeros(N, np.float32)
    for p in T['place']:
        a = load(p['file']); i = int(p['at'] * SR); voice[i:i + len(a)] += a[:N - i]
    voice *= 0.5 / (np.sqrt(np.mean(voice[voice != 0] ** 2)) * 3.2)
    sfx = np.zeros(N, np.float32)
    for ts, f, g in sfx_events:
        assert 'whoosh' not in f and 'swoosh' not in f, "no swoosh sounds (Shivam)"
        at = to_out(T, ts)
        if at is None: continue
        a = load(ROOT / 'audio' / 'sfx' / f'{f}.mp3'); a = a / (np.abs(a).max() + 1e-6) * g; i = int(at * SR); sfx[i:i + len(a)] += a[:N - i]
    mus = np.zeros(N, np.float32)
    if music:
        seg = load(music)[int(4 * SR):]; xf = int(2 * SR); pos = 0
        while True:
            take = min(len(seg), N - pos); s = seg[:take].copy()
            if pos > 0: r = np.linspace(0, 1, min(xf, take)); s[:len(r)] *= r; mus[pos:pos + len(r)] *= (1 - r)
            mus[pos:pos + take] += s
            if pos + take >= N: break
            pos += take - xf
        mus *= 0.06 / (np.sqrt(np.mean(mus ** 2)) + 1e-6)
        g = (np.abs(voice) > 0.01).astype(np.float64); k = int(0.25 * SR); c = np.concatenate([[0], np.cumsum(g)])
        idx = np.arange(N); env = ((c[np.clip(idx + k // 2, 0, N)] - c[np.clip(idx - k // 2, 0, N)]) / k).astype(np.float32)
        mus *= (1 - 0.45 * np.clip(env * 3, 0, 1)); fd = int(2.5 * SR); mus[-fd:] *= np.linspace(1, 0, fd)
    out = voice + sfx + mus; out /= max(1, np.abs(out).max() / 0.95)
    sf.write(wd / 'mix.wav', out, SR)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(wd / 'mix.wav'), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', str(wd / 'mixn.wav')], check=True)


def main():
    if len(sys.argv) > 1 and sys.argv[1] == '--_worker':
        page, wd, a, b = Path(sys.argv[2]), Path(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
        T = json.loads((wd / 'timing.json').read_text()); asyncio.run(_worker(page, T, a, b, wd / 'frames')); return
    ap = argparse.ArgumentParser(); ap.add_argument('workdir'); ap.add_argument('--music'); ap.add_argument('--workers', type=int, default=2)
    ap.add_argument('--stills', help='comma list of OUTPUT times to preview into stills.jpg instead of a full render')
    a = ap.parse_args(); wd = Path(a.workdir).resolve(); page = wd / 'page.html'
    scenes = scenes_from(page)
    lf = wd / 'lines.json'
    lines = json.loads(lf.read_text()) if lf.exists() and lf.stat().st_mtime > page.stat().st_mtime else tts(scenes, wd)
    lf.write_text(json.dumps(lines))
    anchors = json.loads((wd / 'anchors.json').read_text()) if (wd / 'anchors.json').exists() else {}
    T = timing(scenes, lines, anchors); (wd / 'timing.json').write_text(json.dumps(T))
    print(f"length {T['total']:.1f} s")
    if a.stills:
        import shutil; fdir = wd / 'stills'; shutil.rmtree(fdir, ignore_errors=True); fdir.mkdir()
        ts = [float(x) for x in a.stills.split(',')]
        T2 = dict(T); asyncio.run(_stills(page, T, ts, fdir)); return
    render(page, T, wd, a.workers)
    mix(T, wd, a.music, json.loads((wd / 'sfx.json').read_text()) if (wd / 'sfx.json').exists() else [])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', str(wd / 'frames' / '%05d.jpg'), '-i', str(wd / 'mixn.wav'),
                    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k',
                    '-shortest', '-movflags', '+faststart', str(wd / 'final.mp4')], check=True)
    print('wrote', wd / 'final.mp4')


async def _stills(page, T, ts, fdir):
    from playwright.async_api import async_playwright
    from PIL import Image
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await br.new_page(viewport={'width': 420, 'height': 900}); await pg.route('https://cdn.jsdelivr.net/**', _route)
        await pg.add_init_script('window.__noLoop=true'); await pg.goto('file://' + str(page)); await pg.wait_for_function('window.__ready===true', timeout=90000)
        await pg.evaluate('window.__setSize(540,960)'); await pg.evaluate('(w)=>{window.__cap=w}', T['words'])
        ims = []
        for to in ts:
            d = await pg.evaluate(f"(()=>{{window.__renderMapped({to_script(T, to)},{to}); return document.getElementById('out').toDataURL('image/jpeg',0.85);}})()")
            f = fdir / f'{to:07.2f}.jpg'; f.write_bytes(base64.b64decode(d.split(',')[1])); ims.append(Image.open(f).resize((270, 480)))
        await br.close()
    cols = min(6, len(ims)); rows = (len(ims) + cols - 1) // cols; sh = Image.new('RGB', (270 * cols, 480 * rows))
    for i, im in enumerate(ims): sh.paste(im, ((i % cols) * 270, (i // cols) * 480))
    sh.save(fdir.parent / 'stills.jpg'); print('wrote', fdir.parent / 'stills.jpg')


if __name__ == '__main__':
    main()
