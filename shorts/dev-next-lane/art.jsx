// art.jsx — "The Other Lane Isn't Really Faster" (Dev ep. 15, with Nia; ted-MG motion graphics). Pause-and-pick test.
// Redelmeier & Tibshirani 1999 (Nature 401, 35): computer models of congested traffic + a video recorded from a moving car shown
// to driving students; ~70% said the next lane was faster when it was actually slightly slower (U of T Magazine, Dec 1999).
// Why: fast cars spread out, slow cars bunch, so you pass cars quickly but are overtaken for longer; passed cars "turn invisible".
// "The gains may be an illusion but the risks are always real." (Redelmeier, ScienceDaily 1999).
// Full 1080x1920 frames; captions at y ~1480, faces and numbers kept out of y 1370-1600. 9 lines; every scene has >= 2 beat events.
(function () {
const { AMB: A, RED: R, INK: K, clamp: cl, lerp: lp, eo: EO, back: BK, blink: BL, osc, extra } = MG;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const TX = (x, y, s, fill, txt, anchor = 'middle', font = "'Bebas Neue', sans-serif") => <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontSize={s} fill={fill}>{txt}</text>;
const OS = "'Oswald', sans-serif", GR = '#4fc27a', DEV = '#3f7fbf', NIA = '#e8b33e';
const LX = [273, 540, 807];

/* top-down road, 3 lanes, from y0 to y1; dashes scroll by `off` */
const Road = ({ y0 = -40, y1 = 1960, off = 0 }) => (<g>
  <rect x="-40" y={y0} width="1160" height={y1 - y0} fill="#5d8f4e" />
  <rect x="140" y={y0} width="800" height={y1 - y0} fill="#3a3d48" />
  <rect x="140" y={y0} width="14" height={y1 - y0} fill="#e9e2d4" /><rect x="926" y={y0} width="14" height={y1 - y0} fill="#e9e2d4" />
  {[407, 673].map((x) => [...Array(12)].map((_, i) => { const y = y0 + ((i * 150 + off) % 1800) - 150; return y < y1 - 70 && y > y0 - 80 ? <rect key={x + '' + i} x={x - 6} y={y} width="12" height="70" fill="#e9e2d4" /> : null; }))}
</g>);
/* top-down car pointing up */
const Car = ({ x, y, col = '#d9534f', s = 1, brake = 0, rot = 0, a = 1, ghost = false }) => (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={a}>
  {!ghost && <rect x="-58" y="-100" width="124" height="216" rx="34" fill="#000" opacity="0.25" />}
  <rect x="-62" y="-108" width="124" height="216" rx="34" fill={ghost ? 'none' : col} stroke={ghost ? '#fff' : K} strokeWidth="7" strokeDasharray={ghost ? '16 12' : 'none'} />
  {!ghost && <g><path d="M-46 -48 Q0 -70 46 -48 L40 -14 L-40 -14 Z" fill="#a9d3f0" stroke={K} strokeWidth="5" />
    <rect x="-42" y="-8" width="84" height="70" rx="12" fill="#000" opacity="0.15" />
    <path d="M-40 72 L40 72 L44 92 L-44 92 Z" fill="#a9d3f0" stroke={K} strokeWidth="5" />
    {brake > 0 && [-40, 40].map((dx) => <g key={dx}><circle cx={dx} cy={104} r={34} fill={R} opacity={0.35 * brake} /><rect x={dx - 16} y="98" width="32" height="12" rx="4" fill={R} stroke={K} strokeWidth="3" /></g>)}</g>}
</g>);
const Speedo = ({ x, y, v = 0.3, label, col = '#fff', s = 1 }) => { const a = (-210 + 240 * cl(v)) * Math.PI / 180; return (<g transform={`translate(${x} ${y}) scale(${s})`}>
  <circle r="120" fill="#1c2034" stroke={K} strokeWidth="10" /><path d="M-95 55 A110 110 0 1 1 95 55" fill="none" stroke="#3b4566" strokeWidth="18" strokeLinecap="round" />
  <line x1="0" y1="0" x2={Math.cos(a) * 90} y2={Math.sin(a) * 90} stroke={A} strokeWidth="12" strokeLinecap="round" /><circle r="16" fill={A} stroke={K} strokeWidth="5" />
  {TX(0, 100, 40, col, label, 'middle', OS)}</g>); };

/* 1 — hook: jammed middle lane (brake lights), next lane streaming up; Dev worried in the corner */
function DLHook({ T, t, beats }) {
  const c = b(beats, 0, 0.05), br = b(beats, 1, 0.45), nl = b(beats, 2, 0.9), fl = b(beats, 3, 1.3);
  const sp = t > fl ? 1400 : t > nl ? 700 : 120, flow = ((t - nl) > 0 ? (t - nl) : 0) * sp;
  return (<g><Road off={t * 20} />
    {[0, 1, 2, 3, 4].map((i) => <Car key={i} x={540} y={130 + i * 260} col={i === 3 ? DEV : extra(i).top} brake={t > br ? 0.6 + 0.4 * osc(T, 1.5) : 0} />)}
    {[0, 1, 2, 3].map((i) => { const y = 1500 - ((i * 420 + flow) % 1700); return <Car key={i} x={807} y={y} col={extra(i + 5).top} />; })}
    {t > fl && [0, 1, 2, 3, 4].map((i) => <rect key={i} x={760 + i * 22} y={200 + i * 180 - ((T * 900) % 300)} width="8" height="160" rx="4" fill="#fff" opacity="0.6" />)}
    <MGChip x={540} y={140} text="5:42 PM · HIGHWAY" size={44} pop={(t - c) / 0.25} />
    {t > nl && <MGChip x={807} y={250} text="NEXT LANE" col={R} txt="#fff" size={38} pop={(t - nl) / 0.25} />}
    {t > br && <MGChip x={273} y={760} text="0 MPH" size={46} outline pop={(t - br) / 0.25} />}
    <MGHead x={830} y={1760} r={130} who="dev" look={t > nl ? [0.8, -0.4] : [-0.2, -0.6]} brow={t > fl ? 'worried' : 'flat'} mouth={t > fl ? 'o' : 'flat'} sweat={t > fl ? (T * 0.7) % 1 : null} bl={BL(T)} /></g>);
}
/* 2 — pick: pause sign, A SWITCH card (curved arrow), B STAY card (straight arrow); Dev thinking */
function DLPick({ T, t, beats }) {
  const p = b(beats, 0, 0.05), sa = b(beats, 1, 0.5), sb = b(beats, 2, 0.9);
  const Card = ({ x, k, l, word, arrow }) => (<g transform={`translate(${x} 560) scale(${BK(k)}) rotate(${l === 'A' ? -4 : 4})`}>
    <rect x="-210" y="-250" width="420" height="500" rx="30" fill="#f4efe4" stroke={K} strokeWidth="10" />
    <circle cx="0" cy="-160" r="62" fill={l === 'A' ? R : DEV} stroke={K} strokeWidth="8" />{TX(0, -130, 100, '#fff', l)}
    <path d={arrow} fill="none" stroke={K} strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
    {TX(0, 215, 84, K, word)}</g>);
  return (<g><MGBg kind="navy" T={T} />
    <g transform={`translate(540 170) scale(${BK((t - p) / 0.3)})`}><circle r="80" fill={A} stroke={K} strokeWidth="8" /><rect x="-32" y="-38" width="22" height="76" fill={K} /><rect x="10" y="-38" width="22" height="76" fill={K} /></g>
    {t > sa && <Card x={290} k={(t - sa) / 0.3} l="A" word="SWITCH" arrow="M30 120 L30 40 Q30 -20 -60 -40 M-60 -40 L-30 -75 M-60 -40 L-25 -5" />}
    {t > sb && <Card x={790} k={(t - sb) / 0.3} l="B" word="STAY" arrow="M0 120 L0 -50 M0 -50 L-40 -10 M0 -50 L40 -10" />}
    <MGBust x={540} y={1170} r={140} who="dev" look={t > sb ? [0.7, -0.5] : t > sa ? [-0.7, -0.5] : [0, -0.6]} brow={t > sa ? 'up' : 'flat'} mouth={t > sb ? 'wave' : 'flat'} bl={BL(T)} /></g>);
}
/* 3 — snapback: Dev's car swerves over… the lane stops dead; ONLY LOOKS FASTER title + ring around two equal speedos */
function DLSnap({ T, t, beats }) {
  const sw = b(beats, 0, 0.05), bt = b(beats, 1, 0.45), lk = b(beats, 2, 0.85);
  const k = EO((t - sw) / 0.45);
  return (<g><Road off={0} />
    {[0, 1, 2].map((i) => <Car key={i} x={807} y={260 + i * 300} col={extra(i + 2).top} brake={t > bt ? 1 : 0} />)}
    <Car x={lp(540, 700, k)} y={lp(1080, 1010, k)} rot={lp(0, 22, k) - (t > bt ? 18 * EO((t - bt) / 0.3) : 0)} col={DEV} brake={t > bt ? 1 : 0} />
    {t > bt && <g transform={`translate(840 1010) scale(${BK((t - bt) / 0.25)})`}><circle r="70" fill={R} stroke={K} strokeWidth="8" />{TX(0, 38, 110, '#fff', '!')}</g>}
    {t > lk && <g><rect x="0" y="0" width="1080" height="1920" fill="#0d1020" opacity={0.78 * cl((t - lk) / 0.25)} />
      <MGTitle lines={[['IT ONLY', '#fff', 120], ['LOOKS FASTER', A, 150]]} y={200} a={cl((t - lk) / 0.2)} />
      <Speedo x={330} y={760} v={0.32} label="YOUR LANE" s={BK((t - lk) / 0.3)} /><Speedo x={750} y={760} v={0.30} label="NEXT LANE" s={BK((t - lk - 0.1) / 0.3)} />
      <MGRing cx={540} cy={760} rx={420} ry={210} p={(t - lk - 0.25) / 0.5} rot={-4} /></g>}</g>);
}
/* 4 — study: REDELMEIER & TIBSHIRANI chip; a TV pops with traffic footage (REC dot); students watch */
function DLStudy({ T, t, beats }) {
  const y = b(beats, 0, 0.05), st = b(beats, 1, 0.45), tv = b(beats, 2, 0.85), car = b(beats, 3, 1.25);
  return (<g><MGBg kind="dark" T={T} />
    <MGChip x={540} y={140} text="REDELMEIER & TIBSHIRANI · 1999" size={36} pop={(t - y) / 0.25} />
    {t > y + 0.2 && <MGChip x={540} y={230} text="UNIVERSITY OF TORONTO" size={30} outline pop={(t - y - 0.2) / 0.25} />}
    {t > tv && <g transform={`translate(540 700) scale(${BK((t - tv) / 0.3)})`}>
      <rect x="-400" y="-280" width="800" height="520" rx="30" fill="#18161d" stroke={K} strokeWidth="12" />
      <svg x="-370" y="-250" width="740" height="460" viewBox="140 0 800 500"><Road y0={0} y1={500} off={T * 600} />
        <Car x={540} y={380} col={DEV} s={0.8} /><Car x={807} y={200 - ((T * 120) % 300)} col={extra(3).top} s={0.8} /><Car x={273} y={((T * 260) % 700) - 100} col={extra(6).top} s={0.8} /></svg>
      {(T * 2) % 1 < 0.6 && <circle cx="320" cy="-210" r="18" fill={R} />}{TX(260, -198, 40, '#fff', 'REC', 'end', OS)}
      <rect x="-60" y="240" width="120" height="60" fill="#18161d" stroke={K} strokeWidth="8" /></g>}
    {t > car && <g transform={`translate(860 1010) scale(${BK((t - car) / 0.3)})`}><rect x="-90" y="-60" width="180" height="120" rx="20" fill={A} stroke={K} strokeWidth="8" /><circle r="38" fill="#1c2034" stroke={K} strokeWidth="8" /><rect x="-40" y="-84" width="60" height="30" rx="6" fill={A} stroke={K} strokeWidth="6" /></g>}
    {t > st && [0, 1, 2, 3].map((i) => <MGHead key={i} x={180 + i * 180} y={1210 + (i % 2) * 30} r={78 * BK((t - st - i * 0.06) / 0.3)} who={extra(i + 1)} look={[0, -0.8]} brow="flat" mouth={t > car ? 'o' : 'flat'} bl={BL(T, i * 0.3)} />)}</g>);
}
/* 5 — result: 70% counts up, 14 of 20 heads light; then a red SLOWER stamp over the NEXT LANE speedo */
function DLResult({ T, t, beats }) {
  const p = b(beats, 0, 0.05), cn = b(beats, 1, 0.45), sl = b(beats, 3, 1.25);
  const on = 14 * EO((t - cn) / 0.8), lit = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
  return (<g><MGBg kind="navy" T={T} />
    <g>{TX(540, 300, 230, A, `${Math.round(70 * EO((t - p) / 0.6))}%`)}{TX(540, 370, 46, '#fff', 'SAID “NEXT LANE IS FASTER”', 'middle', OS)}</g>
    <g transform="translate(0 0)" opacity={t > sl ? 0.35 : 1}><MGHeadGrid T={T} on={on} x0={180} y0={520} dy={200} rows={4} litOrder={lit} /></g>
    {t > sl && <g transform={`translate(540 860) scale(${BK((t - sl) / 0.3)})`}><Speedo x={0} y={0} v={0.26} label="NEXT LANE" s={1.3} />
      <g transform="rotate(-12)"><rect x="-260" y="150" width="520" height="130" rx="14" fill="none" stroke={R} strokeWidth="14" />{TX(0, 250, 120, R, 'SLOWER')}</g></g>}</g>);
}
/* 6 — why: you pass cars (they slide back and turn into ghost outlines), cars passing you crawl by and stay; ring + eye */
function DLWhy({ T, t, beats }) {
  const ps = b(beats, 0, 0.05), vn = b(beats, 1, 0.45), pa = b(beats, 2, 0.85), vw = b(beats, 3, 1.25);
  const slide = EO((t - ps) / 0.6) * 700, fade = cl((t - vn) / 0.35), up = EO((t - pa) / 1.0) * 260;
  return (<g><Road off={t * 400} />
    <Car x={540} y={900} col={DEV} />
    {[0, 1].map((i) => <g key={i}><Car x={273} y={500 + i * 260 + slide} col={extra(i + 7).top} a={1 - fade} /><Car x={273} y={500 + i * 260 + slide} ghost a={t > vn ? 0.8 * (1 - cl((t - vn - 0.5) / 0.6)) : 0} /></g>)}
    {t > vn && <MGChip x={273} y={330} text="GONE" size={40} outline pop={(t - vn) / 0.25} />}
    {[0, 1].map((i) => <Car key={i} x={807} y={1060 + i * 260 - up} col={extra(i + 3).top} />)}
    {t > vw && <g><MGRing cx={807} cy={1060 + 130 - up} rx={150} ry={330} p={(t - vw) / 0.5} rot={0} />
      <g transform={`translate(807 ${640 - up}) scale(${BK((t - vw) / 0.3)})`}><path d="M-110 0 Q0 -80 110 0 Q0 80 -110 0 Z" fill="#fff" stroke={K} strokeWidth="8" /><circle r="34" fill={K} /><circle cx="10" cy="-10" r="10" fill="#fff" /></g>
      <MGChip x={807} y={520 - up} text="STILL IN VIEW" col={R} txt="#fff" size={36} pop={(t - vw - 0.15) / 0.25} /></g>}
    <MGHead x={540} y={1760} r={110} who="dev" look={t > pa ? [0.8, -0.5] : [-0.8, -0.3]} brow={t > vw ? 'angry' : 'flat'} mouth={t > vw ? 'frown' : 'smile'} bl={BL(T)} /></g>);
}
/* 7 — name: spotlight on Dev; NEXT-LANE ILLUSION title; GAINS ≈ 0 grey chip, RISK: REAL red with a warning sign */
function DLName({ T, t, beats }) {
  const il = b(beats, 1, 0.45), g = b(beats, 2, 0.85), rk = b(beats, 4, 1.65);
  return (<g><MGBg kind="stage" T={T} />
    <MGSpot x={540} yTop={-40} yBot={1330} wTop={160} wBot={760} a={0.42} />
    <MGTitle lines={[['THE NEXT-LANE', '#fff', 110], ['ILLUSION', A, 180]]} y={170} a={cl((t - il) / 0.25)} />
    {t > g && <MGChip x={290} y={620} text="GAINS: MAYBE 0" col="#9aa3bf" size={40} pop={(t - g) / 0.25} />}
    {t > rk && <g><MGChip x={790} y={620} text="RISK: REAL" col={R} txt="#fff" size={44} pop={(t - rk) / 0.25} />
      <g transform={`translate(790 820) scale(${BK((t - rk - 0.1) / 0.3)}) rotate(${4 * osc(T, 1.5)})`}><path d="M0 -110 L115 90 L-115 90 Z" fill={A} stroke={K} strokeWidth="12" strokeLinejoin="round" />{TX(0, 70, 140, K, '!')}</g></g>}
    <MGPerson x={430} y={1330} s={3.1} who="dev" look={t > rk ? [0.7, -0.4] : [-0.5, -0.4]} mouth={t > rk ? 'o' : 'flat'} brow={t > rk ? 'worried' : 'flat'} bl={BL(T, 0.2)} /></g>);
}
/* 8 — payoff: Dev's blue car zig-zags twice, Nia's yellow car stays put; both reach EXIT 12 side by side; SAME TIME chip */
function DLPayoff({ T, t, beats }) {
  const s1 = b(beats, 0, 0.05), s2 = b(beats, 1, 0.4), ns = b(beats, 2, 0.75), ex = b(beats, 3, 1.15), tg = b(beats, 4, 1.5);
  const k1 = EO((t - s1) / 0.35), k2 = EO((t - s2) / 0.35);
  const devX = t > s2 ? lp(807, 540, k2) : lp(540, 807, k1), devR = t > s2 ? -25 * Math.sin(Math.PI * cl(k2)) : 25 * Math.sin(Math.PI * cl(k1));
  const fwd = EO((t - ex) / 0.5) * 480;
  return (<g><Road off={t * 300} />
    {t > ex && <g transform={`translate(540 ${lp(-200, 230, EO((t - ex) / 0.4))})`}><rect x="-200" y="-80" width="400" height="160" rx="18" fill="#2f8a57" stroke="#fff" strokeWidth="8" />{TX(0, 30, 110, '#fff', 'EXIT 12')}</g>}
    <Car x={devX} y={1080 - fwd} rot={devR} col={DEV} />
    <Car x={273} y={1080 - fwd} col={NIA} />
    {t > s1 && t < ex && <MGChip x={devX} y={880} text={t > s2 ? 'SWITCH #2' : 'SWITCH #1'} col={R} txt="#fff" size={34} pop={(t - (t > s2 ? s2 : s1)) / 0.25} />}
    {t > ns && t < ex && <MGChip x={273} y={1290} text="NIA: STAYS" size={34} pop={(t - ns) / 0.25} />}
    {t > tg && <MGChip x={540} y={820} text="SAME TIME" size={56} pop={(t - tg) / 0.25} />}
    <MGHead x={250} y={1760} r={100} who="dev" look={[0.8, -0.4]} brow={t > tg ? 'worried' : 'up'} mouth={t > tg ? 'wave' : 'grin'} bl={BL(T)} />
    <MGHead x={830} y={1760} r={100} who="nia" look={[-0.8, -0.4]} brow="flat" mouth={t > tg ? 'smile' : 'flat'} bl={BL(T, 0.5)} /></g>);
}
/* 9 — end: SWITCH OR STAY? title; Dev and Nia on the street; a send arrow flies; LANE-HOPPER chip lands on Dev */
function DLEnd({ T, t, beats }) {
  const sd = b(beats, 1, 0.45), fr = b(beats, 2, 0.85), lh = b(beats, 3, 1.25), mn = b(beats, 4, 1.65);
  return (<g><MGBg kind="street" T={T} />
    <MGTitle lines={[['SWITCH', '#fff', 140], ['OR STAY?', A, 170]]} y={170} a={cl(t / 0.25)} />
    {t > sd && <g transform={`translate(${lp(540, 900, EO((t - sd) / 0.6))} ${lp(560, 420, EO((t - sd) / 0.6))}) rotate(-20) scale(${BK((t - sd) / 0.3)})`}><path d="M-80 0 L80 -60 L30 70 L10 15 Z" fill="#fff" stroke={K} strokeWidth="8" strokeLinejoin="round" /></g>}
    <MGPerson x={360} y={1330} s={2.7} who="dev" look={[0.7, -0.3]} mouth={t > mn ? 'grin' : 'smile'} brow={t > lh ? 'worried' : 'up'} bl={BL(T, 0.2)} />
    <MGPerson x={720} y={1330} s={2.7} who="nia" look={[-0.7, -0.3]} mouth={t > fr ? 'smile' : 'flat'} brow="flat" bl={BL(T, 0.6)} />
    {t > lh && <MGChip x={360} y={760} text="LANE-HOPPER" col={R} txt="#fff" size={42} pop={(t - lh) / 0.25} />}
    {t > mn && <g transform={`translate(780 760) scale(${BK((t - mn) / 0.3)})`}><circle r="70" fill="#f4efe4" stroke={K} strokeWidth="8" /><line x1="0" y1="0" x2="0" y2="-48" stroke={K} strokeWidth="8" strokeLinecap="round" transform={`rotate(${(T * 360) % 360})`} /><circle r="8" fill={K} /></g>}</g>);
}

Object.assign(window, { DLHook, DLPick, DLSnap, DLStudy, DLResult, DLWhy, DLName, DLPayoff, DLEnd });
})();
