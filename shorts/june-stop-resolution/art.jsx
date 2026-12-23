// art.jsx — "Your 'Stop' Resolution Is the Weak One" (June ep. 14, with Theo; ted-MG motion graphics). Pause-and-pick test.
// Oscarsson, Carlbring, Andersson & Rozental 2020 (PLOS ONE 15(12): e0234097, PMC7725288): 1,066 participants; at one-year
// follow-up 55% considered themselves successful; approach-oriented goals more successful than avoidance-oriented goals
// (58.9% vs 47.1%), shown rounded as 59% / 47%.
// Full 1080x1920 frames; captions at y ~1480, faces and numbers kept out of y 1370-1600. 9 lines; every scene has >= 2 beat events.
(function () {
const { AMB: A, RED: R, INK: K, clamp: cl, lerp: lp, eo: EO, back: BK, blink: BL, osc, extra } = MG;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const TX = (x, y, s, fill, txt, anchor = 'middle', font = "'Bebas Neue', sans-serif") => <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontSize={s} fill={fill}>{txt}</text>;
const OS = "'Oswald', sans-serif", GR = '#4fc27a', PAPER = '#f4efe4', TEAL = '#5bb3b0';

/* octagon stop sign */
const Stop = ({ x, y, s = 1, rot = 0, sag = 0 }) => { const p = [...Array(8)].map((_, i) => { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; return `${(Math.cos(a) * 150).toFixed(1)} ${(Math.sin(a) * 150).toFixed(1)}`; }).join(' L');
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s} ${s * (1 - 0.45 * sag)})`}><path d={`M${p} Z`} fill={R} stroke={K} strokeWidth="10" /><path d={`M${p} Z`} fill="none" stroke="#fff" strokeWidth="8" transform="scale(0.86)" />{TX(0, 34, 110, '#fff', 'STOP')}</g>); };
/* open book */
const Book = ({ x, y, s = 1, rot = 0, page = 0 }) => (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
  <path d="M0 -90 Q-90 -120 -180 -90 L-180 90 Q-90 60 0 90 Z" fill={PAPER} stroke={K} strokeWidth="8" strokeLinejoin="round" />
  <path d="M0 -90 Q90 -120 180 -90 L180 90 Q90 60 0 90 Z" fill={PAPER} stroke={K} strokeWidth="8" strokeLinejoin="round" />
  {[0, 1, 2, 3].map((i) => <g key={i}><line x1="-150" y1={-50 + i * 34} x2="-30" y2={-50 + i * 34} stroke="#bdb3a0" strokeWidth="8" /><line x1="30" y1={-50 + i * 34} x2="150" y2={-50 + i * 34} stroke="#bdb3a0" strokeWidth="8" /></g>)}
  {page > 0 && <path d={`M0 -90 Q${90 - 180 * page} -120 ${180 - 360 * page} -90 L${180 - 360 * page} 90 Q${90 - 180 * page} 60 0 90 Z`} fill="#fffaf0" stroke={K} strokeWidth="6" />}
</g>);
/* phone with an X or a glow */
const Phone = ({ x, y, s = 1, rot = 0, on = true, x2 = false }) => (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
  {on && <MGGlow x={0} y={0} r={190} col="#9fd0ff" a={0.4} />}
  <rect x="-70" y="-130" width="140" height="260" rx="22" fill="#1c2034" stroke={K} strokeWidth="8" />
  <rect x="-56" y="-110" width="112" height="210" rx="10" fill={on ? '#8fc4ff' : '#0c1128'} />
  {on && [0, 1, 2].map((i) => <rect key={i} x="-44" y={-96 + i * 66} width="88" height="52" rx="8" fill="#fff" opacity="0.8" />)}
  {x2 && <g stroke={R} strokeWidth="22" strokeLinecap="round"><line x1="-90" y1="-90" x2="90" y2="90" /><line x1="90" y1="-90" x2="-90" y2="90" /></g>}
</g>);

/* 1 — hook: New Year's Eve, June at her desk; the notebook page fills in; on STOP a big red STOP sign stamps the page */
function JRHook({ T, t, beats }) {
  const c = b(beats, 0, 0.05), rs = b(beats, 1, 0.45), st = b(beats, 2, 0.85), nt = b(beats, 3, 1.25);
  return (<g><MGBg kind="roomNight" T={T} />
    <MGChip x={540} y={140} text="DEC 31 · 11:48 PM" size={44} pop={(t - c) / 0.25} />
    <g transform={`translate(640 700) rotate(4) scale(${0.85 * BK((t - c) / 0.3)})`}>
      <rect x="-260" y="-300" width="520" height="600" rx="16" fill={PAPER} stroke={K} strokeWidth="10" />
      {[...Array(7)].map((_, i) => <circle key={i} cx="-260" cy={-250 + i * 80} r="14" fill="#1d2540" stroke={K} strokeWidth="5" />)}
      {TX(0, -200, 70, K, '2027 RESOLUTION')}
      {t > rs && TX(0, -60, 64, '#2a3d8f', '1.', 'middle', "'Caveat', 'Comic Sans MS', cursive")}
      {t > st && <g transform={`translate(0 90) scale(${lp(1.8, 1, EO((t - st) / 0.25))})`} opacity={cl((t - st) / 0.1)}><Stop x={-130} y={0} s={0.55} />{TX(110, 30, 90, K, 'SCROLLING')}</g>}
      {t > nt && TX(0, 230, 70, '#2a3d8f', 'AT NIGHT!!', 'middle', OS)}</g>
    {t > nt && <Phone x={240} y={700} s={0.8} rot={-12} />}
    {t > nt && <MGRing cx={240} cy={700} rx={130} ry={170} p={(t - nt) / 0.5} />}
    <MGBust x={330} y={1180} r={150} who="june" look={[0.7, -0.5]} brow={t > st ? 'angry' : 'up'} mouth={t > st ? 'grin' : 'smile'} bl={BL(T)} /></g>);
}
/* 2 — pick: pause sign; card A (crossed phone) STOP SCROLLING; card B (book) READ IN BED; June looks between */
function JRPick({ T, t, beats }) {
  const p = b(beats, 0, 0.05), sa = b(beats, 1, 0.45), sb = b(beats, 2, 0.85), rb = b(beats, 3, 1.25);
  const Opt = ({ x, k, l, word, col, children }) => (<g transform={`translate(${x} 620) scale(${BK(k)}) rotate(${l === 'A' ? -4 : 4})`}>
    <rect x="-220" y="-280" width="440" height="560" rx="30" fill={PAPER} stroke={K} strokeWidth="10" />
    <circle cx="0" cy="-190" r="62" fill={col} stroke={K} strokeWidth="8" />{TX(0, -158, 100, '#fff', l)}
    {children}{TX(0, 230, 64, K, word)}</g>);
  return (<g><MGBg kind="navy" T={T} />
    <g transform={`translate(540 170) scale(${BK((t - p) / 0.3)})`}><circle r="80" fill={A} stroke={K} strokeWidth="8" /><rect x="-32" y="-38" width="22" height="76" fill={K} /><rect x="10" y="-38" width="22" height="76" fill={K} /></g>
    {t > sa && <Opt x={290} k={(t - sa) / 0.3} l="A" word="STOP SCROLLING" col={R}><Phone x={0} y={20} s={0.65} on={false} x2 /></Opt>}
    {t > sb && <Opt x={790} k={(t - sb) / 0.3} l="B" word="READ IN BED" col={GR}><Book x={0} y={20} s={0.9} page={t > rb ? cl((t - rb) / 0.4) : 0} /></Opt>}
    <MGBust x={540} y={1200} r={140} who="june" look={t > sb ? [0.7, -0.5] : t > sa ? [-0.7, -0.5] : [0, -0.6]} brow={t > sa ? 'up' : 'flat'} mouth={t > rb ? 'wave' : 'smile'} bl={BL(T)} /></g>);
}
/* 3 — snapback: a huge STOP sign flexes (STRONGER chip)… on WEAKER it sags and droops; title THE WEAKER ONE */
function JRSnap({ T, t, beats }) {
  const ss = b(beats, 0, 0.05), sg = b(beats, 1, 0.45), wk = b(beats, 3, 1.25);
  const sag = EO((t - wk) / 0.5);
  return (<g><MGBg kind="wall" T={T} c1="#4a2f5c" c2="#2a1b38" />
    <Stop x={540} y={lp(760, 860, sag)} s={BK((t - ss) / 0.3) * (1.9 + (t > sg && t < wk ? 0.06 * osc(T, 0.4) : 0))} rot={lp(0, 18, sag)} sag={sag} />
    {t > sg && t < wk && <MGChip x={540} y={1080} text="SOUNDS STRONGER" col={GR} txt="#fff" size={44} pop={(t - sg) / 0.25} />}
    {t > wk && <MGTitle lines={[['ACTUALLY', '#fff', 110], ['THE WEAKER ONE', A, 140]]} y={140} a={cl((t - wk) / 0.2)} />}
    {t > wk && [0, 1, 2].map((i) => <circle key={i} cx={420 + i * 120} cy={lp(1000, 1160, EO((t - wk - i * 0.1) / 0.5))} r="16" fill="#9fd8ff" stroke={K} strokeWidth="4" />)}
    <MGHead x={880} y={1250} r={100} who="june" look={[-0.8, -0.6]} brow={t > wk ? 'worried' : 'up'} mouth={t > wk ? 'o' : 'smile'} bl={BL(T)} /></g>);
}
/* 4 — study: names chip; people counter to 1,066; twelve month pages flip by on RESOLUTIONS */
function JRStudy({ T, t, beats }) {
  const y = b(beats, 0, 0.05), th = b(beats, 1, 0.45), pt = b(beats, 2, 0.85), rs = b(beats, 3, 1.25);
  const n = Math.round(1066 * EO((t - th) / 0.8)), MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const m = t > rs ? Math.min(11, Math.floor((t - rs) / 0.07)) : 0;
  return (<g><MGBg kind="dark" T={T} />
    <MGChip x={540} y={140} text="OSCARSSON ET AL. · 2020" size={40} pop={(t - y) / 0.25} />
    {t > y + 0.2 && <MGChip x={540} y={230} text="STOCKHOLM UNIVERSITY · PLOS ONE" size={30} outline pop={(t - y - 0.2) / 0.25} />}
    {t > th && <MGBigNum x={540} y={560} text={n.toLocaleString('en-US')} col={A} size={220} label="PEOPLE" />}
    {t > pt && [0, 1, 2, 3, 4, 5].map((i) => <MGHead key={i} x={120 + i * 168} y={700} r={66 * BK((t - pt - i * 0.05) / 0.3)} who={extra(i + 4)} look={[0, 0.6]} brow="up" mouth="smile" bl={BL(T, i * 0.3)} />)}
    {t > rs && <g transform={`translate(540 1050) scale(${BK((t - rs) / 0.3)})`}>
      <rect x="-170" y="-170" width="340" height="320" rx="20" fill={PAPER} stroke={K} strokeWidth="9" />
      <rect x="-170" y="-170" width="340" height="90" rx="20" fill={R} stroke={K} strokeWidth="9" />{TX(0, -105, 66, '#fff', MON[m])}
      {TX(0, 90, 150, K, String(m + 1))}{TX(0, 140, 34, K, 'MONTHS TRACKED', 'middle', OS)}</g>}</g>);
}
/* 5 — result: two bars grow; START 59% (green) vs STOP 47% (red); numbers count; ring on the gap */
function JRResult({ T, t, beats }) {
  const yr = b(beats, 0, 0.05), sg = b(beats, 1, 0.45), fn = b(beats, 2, 0.85), sp = b(beats, 3, 1.25), fs = b(beats, 4, 1.65);
  const k1 = EO((t - sg) / 0.6), k2 = EO((t - sp) / 0.6);
  return (<g><MGBg kind="navy" T={T} />
    <MGChip x={540} y={140} text="SUCCESSFUL AFTER 1 YEAR" size={42} pop={(t - yr) / 0.25} />
    <line x1="140" y1="1180" x2="940" y2="1180" stroke="#fff" strokeWidth="8" />
    {t > sg && <rect x="200" y={1180 - 760 * 0.59 * k1} width="300" height={760 * 0.59 * k1} fill={GR} stroke={K} strokeWidth="8" />}
    {t > sg && TX(350, 1260, 70, '#fff', 'START', 'middle', OS)}
    {t > fn && TX(350, 1180 - 760 * 0.59 * k1 - 30, 150, GR, `${Math.round(59 * EO((t - fn) / 0.4))}%`)}
    {t > sp && <rect x="580" y={1180 - 760 * 0.47 * k2} width="300" height={760 * 0.47 * k2} fill={R} stroke={K} strokeWidth="8" />}
    {t > sp && TX(730, 1260, 70, '#fff', 'STOP', 'middle', OS)}
    {t > fs && TX(730, 1180 - 760 * 0.47 * k2 - 30, 150, R, `${Math.round(47 * EO((t - fs) / 0.4))}%`)}
    {t > fs && <MGRing cx={540} cy={620} rx={420} ry={260} p={(t - fs - 0.2) / 0.5} />}</g>);
}
/* 6 — why: left STOP panel: phone vanishes leaving a dashed empty hole + "?"; right START panel: a book drops in and fills it */
function JRWhy({ T, t, beats }) {
  const sl = b(beats, 0, 0.05), gp = b(beats, 1, 0.45), sg = b(beats, 2, 0.85), dd = b(beats, 3, 1.25);
  return (<g><MGBg kind="wall" T={T} c1="#3d4a6b" c2="#1f2740" />
    <rect x="60" y="300" width="450" height="760" rx="30" fill="rgba(13,16,32,.55)" stroke={R} strokeWidth="8" />{TX(285, 390, 80, R, 'STOP')}
    <rect x="570" y="300" width="450" height="760" rx="30" fill="rgba(13,16,32,.55)" stroke={GR} strokeWidth="8" />{TX(795, 390, 80, GR, 'START')}
    {t < gp && <Phone x={285} y={700} s={0.9} on={t > sl} />}
    {t > gp && <g><rect x="200" y="540" width="170" height="300" rx="26" fill="none" stroke="#fff" strokeWidth="8" strokeDasharray="22 16" opacity="0.8" />
      <g transform={`translate(285 700) scale(${BK((t - gp) / 0.3)})`}>{TX(0, 60, 180, '#fff', '?')}</g>
      <MGChip x={285} y={960} text="NOW WHAT?" col={R} txt="#fff" size={36} pop={(t - gp - 0.15) / 0.25} /></g>}
    {t > sg && <Book x={795} y={lp(380, 700, EO((t - sg) / 0.4))} s={0.95} page={t > dd ? cl((t - dd) / 0.4) : 0} />}
    {t > dd && <MGChip x={795} y={960} text="SOMETHING TO DO" col={GR} txt="#fff" size={36} pop={(t - dd) / 0.25} />}
    <MGHead x={540} y={1240} r={100} who="june" look={t > sg ? [0.8, -0.6] : [-0.8, -0.6]} brow={t > dd ? 'up' : 'worried'} mouth={t > dd ? 'smile' : 'flat'} bl={BL(T)} /></g>);
}
/* 7 — name: stage; APPROACH (green arrow into a target) vs AVOIDANCE (red arrow away from a phone); title on AVOIDANCE */
function JRName({ T, t, beats }) {
  const ap = b(beats, 0, 0.05), vs = b(beats, 1, 0.45), av = b(beats, 2, 0.85), gl = b(beats, 3, 1.25);
  return (<g><MGBg kind="stage" T={T} />
    <MGSpot x={540} yTop={-40} yBot={1330} wTop={160} wBot={760} a={0.42} />
    <g transform={`translate(280 520) scale(${BK((t - ap) / 0.3)})`}>{[110, 76, 42].map((r, i) => <circle key={r} r={r} fill={i % 2 ? '#fff' : GR} stroke={K} strokeWidth="7" />)}
      <path d={`M${lp(-260, -40, EO((t - ap) / 0.5))} 0 h-140`} stroke={GR} strokeWidth="22" strokeLinecap="round" /><path d={`M${lp(-260, -40, EO((t - ap) / 0.5))} 0 l-40 -30 M${lp(-260, -40, EO((t - ap) / 0.5))} 0 l-40 30`} stroke={GR} strokeWidth="22" strokeLinecap="round" />
      {TX(0, 190, 70, GR, 'APPROACH')}</g>
    {t > vs && <g transform={`translate(540 520) scale(${BK((t - vs) / 0.3)})`}>{TX(0, 30, 90, '#fff', 'VS')}</g>}
    {t > av && <g transform={`translate(800 520) scale(${BK((t - av) / 0.3)})`}><Phone x={-40} y={0} s={0.55} />
      <path d={`M40 0 h${lp(40, 200, EO((t - av) / 0.5))}`} stroke={R} strokeWidth="22" strokeLinecap="round" /><path d={`M${lp(80, 240, EO((t - av) / 0.5))} 0 l-40 -30 M${lp(80, 240, EO((t - av) / 0.5))} 0 l-40 30`} stroke={R} strokeWidth="22" strokeLinecap="round" />
      {TX(0, 190, 70, R, 'AVOIDANCE')}</g>}
    {t > gl && <MGTitle lines={[['TWO KINDS OF', '#fff', 100], ['GOALS', A, 170]]} y={130} a={cl((t - gl) / 0.25)} />}
    <MGPerson x={540} y={1330} s={2.8} who="june" look={t > av ? [0.7, -0.5] : [-0.7, -0.5]} mouth={t > gl ? 'smile' : 'o'} brow="up" bl={BL(T, 0.2)} /></g>);
}
/* 8 — payoff: notebook: STOP SCROLLING crossed out, READ 10 PAGES IN BED written; then June in bed reading, phone dark; page counter */
function JRPayoff({ T, t, beats }) {
  const rw = b(beats, 0, 0.05), tp = b(beats, 1, 0.45), bd = b(beats, 2, 0.85);
  const pages = t > bd ? Math.min(10, Math.floor((t - bd) / 0.1) + 1) : 0;
  return (<g><MGBg kind="roomNight" T={T} />
    {t < bd && <g transform={`translate(540 760) rotate(-3) scale(${BK((t - rw) / 0.3)})`}>
      <rect x="-300" y="-300" width="600" height="600" rx="16" fill={PAPER} stroke={K} strokeWidth="10" />
      {TX(0, -170, 70, K, 'STOP SCROLLING')}<line x1="-250" y1="-190" x2={lp(-250, 250, EO((t - rw) / 0.4))} y2="-190" stroke={R} strokeWidth="16" strokeLinecap="round" />
      {t > tp && TX(0, 20, 90, '#2a3d8f', 'READ 10 PAGES', 'middle', OS)}{t > tp + 0.2 && TX(0, 140, 90, '#2a3d8f', 'IN BED ✓', 'middle', OS)}</g>}
    {t > bd && <g>
      <rect x="80" y="900" width="920" height="260" rx="40" fill="#5b3f6a" stroke={K} strokeWidth="8" />
      <rect x="120" y="820" width="260" height="120" rx="40" fill="#e9e2d4" stroke={K} strokeWidth="8" />
      <MGHead x={330} y={760} r={120} who="june" look={[0.8, 0.4]} brow="flat" mouth="smile" bl={BL(T)} />
      <Book x={600} y={820} s={1.1} rot={-6} page={((T * 1.5) % 1)} />
      <rect x="860" y="760" width="120" height="120" rx="10" fill="#3a2a3e" stroke={K} strokeWidth="6" /><Phone x={920} y={720} s={0.3} rot={90} on={false} />
      <MGChip x={600} y={560} text={`PAGES: ${pages} / 10`} size={48} pop={(t - bd) / 0.25} /></g>}</g>);
}
/* 9 — end: A OR B? title; June and Theo; send arrow; a small STOP sign pops with "SAYS STOP" */
function JREnd({ T, t, beats }) {
  const sd = b(beats, 1, 0.45), fr = b(beats, 2, 0.85), wr = b(beats, 3, 1.25), ss = b(beats, 4, 1.65);
  return (<g><MGBg kind="street" T={T} />
    <MGTitle lines={[['A OR B?', A, 190]]} y={200} a={cl(t / 0.25)} />
    {t > sd && <g transform={`translate(${lp(540, 900, EO((t - sd) / 0.6))} ${lp(560, 420, EO((t - sd) / 0.6))}) rotate(-20) scale(${BK((t - sd) / 0.3)})`}><path d="M-80 0 L80 -60 L30 70 L10 15 Z" fill="#fff" stroke={K} strokeWidth="8" strokeLinejoin="round" /></g>}
    <MGPerson x={360} y={1330} s={2.7} who="june" look={[0.7, -0.3]} mouth={t > ss ? 'grin' : 'smile'} brow="up" bl={BL(T, 0.2)} />
    <MGPerson x={720} y={1330} s={2.7} who="theo" look={[-0.7, -0.3]} mouth={t > fr ? 'smile' : 'flat'} brow={t > wr ? 'up' : 'flat'} bl={BL(T, 0.6)} />
    {t > wr && <MGBubble x={720} y={640} text="'START' ONE|INSTEAD" size={44} k={(t - wr) / 0.3} />}
    {t > ss && <Stop x={300} y={540} s={0.6 * BK((t - ss) / 0.3)} rot={-8} />}</g>);
}

Object.assign(window, { JRHook, JRPick, JRSnap, JRStudy, JRResult, JRWhy, JRName, JRPayoff, JREnd });
})();
