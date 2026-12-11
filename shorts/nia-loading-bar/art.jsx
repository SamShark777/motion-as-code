// art.jsx — "Why You Trust the Slow Website More" (Nia ep. 7, with Theo; ted-MG motion graphics).
// Buell & Norton 2011 (Management Science 57:1564, "The labor illusion"): on simulated travel sites, showing the work done
// while people waited raised perceived value; offered instant results or a 30-second wait with identical results, 62% chose
// the wait when the site showed its work vs 42% for a blank wait. Only those numbers are shown. Nia = the viewer's stand-in.
// Full 1080x1920 frames; captions at y ~1480, faces and numbers kept out of y 1370-1600. 8 lines / ~73 words;
// every scene has >= 2 beat-driven events.
(function () {
const { AMB: A, RED: R, INK: K, clamp: cl, lerp: lp, eo: EO, back: BK, blink: BL, osc, hsh } = MG;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const T2 = (x, y, s, fill, txt, anchor = 'middle', font = "'Bebas Neue', sans-serif") => <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontSize={s} fill={fill}>{txt}</text>;
const OS = "'Oswald', sans-serif";
const GR = '#4fc27a';

/* a browser window at (x,y) w x h with a title tab; children drawn inside (0,0 = content top-left) */
function Browser({ x, y, w, h, tab, children, hot = 0 }) {
  return (<g transform={`translate(${x} ${y})`}>
    {hot > 0 && <MGGlow x={w / 2} y={h / 2} r={Math.max(w, h) * 0.7} col={A} a={0.45 * hot} />}
    <rect x="10" y="14" width={w} height={h} rx="26" fill="#000" opacity="0.28" />
    <rect width={w} height={h} rx="26" fill="#f4efe4" stroke={K} strokeWidth="9" />
    <path d={`M0 70 V26 a26 26 0 0 1 26 -26 H${w - 26} a26 26 0 0 1 26 26 V70 Z`} fill="#2c2840" stroke={K} strokeWidth="9" />
    {[0, 1, 2].map((i) => <circle key={i} cx={36 + i * 32} cy={35} r="10" fill={[R, A, GR][i]} />)}
    {T2(w / 2, 50, 40, '#fff', tab)}
    <g transform="translate(0 70)">{children}</g></g>);
}
/* flight result rows */
const Rows = ({ w, n = 3, k = 1 }) => <g>{[...Array(n)].map((_, i) => { const u = EO(k * 3 - i); return u <= 0 ? null :
  <g key={i} opacity={u} transform={`translate(0 ${(1 - u) * 30})`}><rect x="30" y={30 + i * 120} width={w - 60} height="96" rx="18" fill="#fff" stroke={K} strokeWidth="5" />
    <path d={`M70 ${78 + i * 120} l40 -14 l10 10 l-30 8 z`} fill="#2c2840" />{T2(130, 92 + i * 120, 38, '#1a1720', ['07:10 → 15:40', '09:25 → 17:55', '13:05 → 21:30'][i], 'start')}
    {T2(w - 50, 92 + i * 120, 40, R, ['£212', '£238', '£251'][i], 'end')}</g>; })}</g>;
/* spinner */
const Spinner = ({ x, y, T, r = 60 }) => <g>{[...Array(10)].map((_, i) => { const a = i / 10 * Math.PI * 2 + T * 5; return <circle key={i} cx={x + Math.cos(a) * r} cy={y + Math.sin(a) * r} r={12} fill="#2c2840" opacity={0.15 + 0.85 * (i / 10)} />; })}</g>;
/* a loading bar at (x,y), progress p */
const Bar = ({ x, y, w = 600, p = 0, col = A }) => (<g><rect x={x} y={y} width={w} height="70" rx="35" fill="#fff" stroke={K} strokeWidth="8" />
  {p > 0 && <rect x={x + 9} y={y + 9} width={Math.max(52, (w - 18) * cl(p))} height="52" rx="26" fill={col} />}</g>);
/* the "work" log a transparent site shows: lines tick in */
const WORK = ['CHECKING AIRLINE 1…', 'CHECKING AIRLINE 2…', 'COMPARING 214 FARES…', 'CHECKING AIRLINE 3…', 'SORTING BEST PRICES…'];
const WorkLog = ({ x, y, n, size = 38 }) => <g>{WORK.slice(0, Math.max(0, Math.min(WORK.length, Math.floor(n)))).map((s, i) =>
  <g key={i}><text x={x} y={y + i * size * 1.45} fontFamily={OS} fontWeight="600" fontSize={size} fill="#1a1720">{s}</text>
    <path d={`M${x - 46} ${y + i * size * 1.45 - 14} l12 12 l22 -24`} stroke={GR} strokeWidth="8" fill="none" strokeLinecap="round" /></g>)}</g>;

/* 1 — hook: Nia at her laptop (bust from behind the screen); tab A fills instantly, tab B spins */
function LIHook({ T, t, beats }) {
  const sa = b(beats, 2, 0.8), ins = b(beats, 3, 1.2), sb = b(beats, 4, 1.8);
  return (<g><MGBg kind="room" T={T} />
    <MGBust x={540} y={1020} r={150} who="nia" look={[t > sb ? 0.6 : -0.6, -0.3]} mouth={t > sb ? 'flat' : 'smile'} brow={t > sb ? 'worried' : 'flat'} bl={BL(T)} />
    <MGChip x={540} y={150} text="FLIGHTS · FRIDAY" size={40} pop={t / 0.25} />
    {t > sa && <g transform={`translate(${30 + 230} ${260 + 260}) scale(${BK((t - sa) / 0.3)}) translate(-260 -260)`}><Browser x={0} y={0} w={500} h={520} tab="SITE A">
      {t > ins && <Rows w={500} k={(t - ins) / 0.25} />}</Browser></g>}
    {t > ins && <MGChip x={280} y={240} text="0.0 S" col={GR} size={36} pop={(t - ins) / 0.25} />}
    {t > sb && <g transform={`translate(${550 + 250} ${260 + 260}) scale(${BK((t - sb) / 0.3)}) translate(-250 -260)`}><Browser x={0} y={0} w={500} h={520} tab="SITE B">
      <Spinner x={250} y={210} T={T} /></Browser></g>}</g>);
}
/* 2 — prediction: big FAST WINS? chip; site A gets a crown; a slow loading bar creeps; Nia rolls her eyes at BAR */
function LIPredict({ T, t, beats }) {
  const fw = b(beats, 0, 0.1), bar = b(beats, 3, 1.5), p = 0.05 + 0.15 * cl((t - bar) / 3);
  return (<g><MGBg kind="wall" c1="#e7c7a2" c2="#c99f7a" />
    <MGChip x={540} y={170} text="FAST WINS?" size={56} pop={(t - fw) / 0.25} />
    <MGBust x={540} y={760} r={170} who="nia" look={[0, -0.6]} mouth={t > bar ? 'frown' : 'smile'} brow={t > bar ? 'angry' : 'up'} bl={BL(T, 0.4)} />
    {t > b(beats, 1, 0.6) && <g transform={`translate(270 420) rotate(-14) scale(${BK((t - b(beats, 1, 0.6)) / 0.3)})`}><path d="M-70 30 L-80 -40 L-35 -5 L0 -60 L35 -5 L80 -40 L70 30 Z" fill={A} stroke={K} strokeWidth="7" strokeLinejoin="round" />{T2(0, 100, 46, '#fff', 'SITE A')}</g>}
    {t > bar && <g opacity={cl((t - bar) / 0.2)}><Bar x={240} y={1160} w={600} p={p} col={R} />{T2(540, 1290, 44, '#fff', `LOADING… ${Math.round(p * 100)}%`, 'middle', OS)}</g>}</g>);
}
/* 3 — snapback: navy; Site B's window fills with a ticking work log; red ring; SHOWS ITS WORK chip; Nia's 'o' */
function LITwist({ T, t, beats }) {
  const nb = b(beats, 0, 0.05), wk = b(beats, 2, 0.8);
  return (<g><MGBg kind="navy" T={T} />
    <Browser x={140} y={300} w={800} h={700} tab="SITE B" hot={cl((t - wk) / 0.4)}>
      <WorkLog x={110} y={110} n={1 + (t - nb) * 3} size={44} />
      <g transform="translate(0 -60)"><Bar x={100} y={560} w={600} p={cl(0.1 + (t - nb) * 0.25)} col={A} /></g></Browser>
    {t > wk && <MGRing cx={540} cy={640} rx={460} ry={420} p={(t - wk) / 0.5} rot={-6} />}
    {t > wk && <MGChip x={540} y={200} text="SHOWS ITS WORK" size={56} pop={(t - wk) / 0.25} />}
    <MGHead x={900} y={1190} r={110} who="nia" look={[-0.7, -0.5]} mouth={t > wk ? 'o' : 'flat'} brow={t > wk ? 'up' : 'flat'} bl={BL(T)} /></g>);
}
/* 4 — the study: HARVARD · 2011 chip; two mock sites side by side: work log vs blank bar; equal timers */
function LIStudy({ T, t, beats }) {
  const ts = b(beats, 1, 0.5), se = b(beats, 3, 1.4), bw = b(beats, 4, 2.0), clk = Math.min(30, Math.max(0, (t - ts) * 9));
  return (<g><MGBg kind="dark" T={T} />
    <MGChip x={540} y={170} text="BUELL & NORTON · 2011" size={44} pop={t / 0.25} />
    {t > ts && <g transform={`scale(${BK((t - ts) / 0.3)})`} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><Browser x={40} y={330} w={480} h={620} tab="TRAVEL SITE">
      {t > se ? <WorkLog x={70} y={90} n={(t - se) * 4} size={27} /> : null}</Browser></g>}
    {t > se && <MGChip x={280} y={1040} text="SHOWS SEARCHES" col={A} size={38} pop={(t - se) / 0.25} />}
    {t > ts && <Browser x={560} y={330} w={480} h={620} tab="TRAVEL SITE"><Bar x={60} y={240} w={360} p={clk / 30} col="#9aa3bf" /></Browser>}
    {t > bw && <MGChip x={800} y={1040} text="BLANK WAIT" col="#cfc8bb" size={38} pop={(t - bw) / 0.25} />}
    {t > ts && T2(540, 1240, 80, '#fff', `0:${String(Math.floor(clk)).padStart(2, '0')}`)}</g>);
}
/* 5 — the result: 62% big number (counts up), 'chose waiting'; INSTANT tab crossed; 42% blank-wait chip */
function LIResult({ T, t, beats }) {
  const n = b(beats, 1, 0.5), ins = b(beats, 3, 1.4), v = Math.round(62 * EO((t - n) / 0.7));
  return (<g><MGBg kind="navy" T={T} />
    <MGChip x={540} y={170} text="SAME RESULTS · 30-SECOND WAIT" size={38} pop={t / 0.25} />
    {t > n && T2(540, 780, 330, A, `${v}%`)}
    {t > n && T2(540, 880, 56, '#fff', 'CHOSE TO WAIT', 'middle', OS)}
    {t > n + 0.4 && <MGChip x={540} y={960} text="WHEN THE SITE SHOWED ITS WORK" outline size={32} pop={(t - n - 0.4) / 0.25} />}
    {t > ins && <g transform={`translate(270 1180) scale(${BK((t - ins) / 0.3)})`}><rect x="-170" y="-60" width="340" height="120" rx="20" fill="#f4efe4" stroke={K} strokeWidth="7" />{T2(0, 24, 64, '#1a1720', 'INSTANT')}<path d="M-150 -40 L150 40" stroke={R} strokeWidth="14" strokeLinecap="round" /></g>}
    {t > ins + 0.4 && <MGChip x={790} y={1180} text="BLANK WAIT: 42%" col="#cfc8bb" size={38} pop={(t - ins - 0.4) / 0.25} />}</g>);
}
/* 6 — the name: stage spotlight; THE LABOR ILLUSION title; Theo walks in holding a SHOW YOUR WORK sign; effort sweat-drops on the bar */
function LIName({ T, t, beats }) {
  const il = b(beats, 1, 0.5), va = b(beats, 2, 1.1), ef = b(beats, 3, 1.6), wk = EO((t - va) / 0.8);
  return (<g><MGBg kind="stage" T={T} />
    <MGSpot x={540} yTop={-40} yBot={1330} wTop={160} wBot={760} a={0.42} />
    <MGTitle lines={[['THE LABOR', '#fff', 150], ['ILLUSION', A, 190]]} y={190} a={cl((t - il) / 0.25)} />
    <MGPerson x={lp(1200, 760, wk)} y={1330} s={3.2} who="theo" walk={t < va + 0.8 ? T * 9 : 0} mouth="smile" brow="up" bl={BL(T, 0.3)} />
    {t > va && <g transform={`translate(${lp(1200, 760, wk) - 380} 860) rotate(${-4 + 2 * osc(T, 1.2)})`}><rect x="-210" y="-90" width="420" height="180" rx="16" fill="#f4efe4" stroke={K} strokeWidth="8" />
      {T2(0, -10, 64, '#1a1720', 'SHOW YOUR')}{T2(0, 62, 64, R, 'WORK')}<line x1="200" y1="0" x2="300" y2="60" stroke={K} strokeWidth="14" /></g>}
    {t > ef && <MGChip x={300} y={640} text="EFFORT = VALUE" size={44} pop={(t - ef) / 0.25} />}</g>);
}
/* 7 — payoff: Nia relaxed, phone shows BOOKED; SAME FLIGHTS chip; EARNED badge pops */
function LIPayoff({ T, t, beats }) {
  const wt = b(beats, 1, 0.5), sf = b(beats, 2, 1.0), ea = b(beats, 4, 2.0);
  return (<g><MGBg kind="room" T={T} />
    <MGBust x={380} y={900} r={160} who="nia" look={[0.6, 0.2]} mouth={t > ea ? 'grin' : 'smile'} brow="up" bl={BL(T, 0.2)} />
    <g transform="translate(790 760) scale(0.72) translate(-790 -760)"><MGPhone x={790} y={760} rot={6} time="9:41" day={t > wt ? 'BOOKED · SITE B' : 'SITE B'} from="✓ CONFIRMED" msg="07:10 → 15:40" k={(t - wt) / 0.4} /></g>
    {t > sf && <MGChip x={380} y={300} text="SAME FLIGHTS" size={48} pop={(t - sf) / 0.25} />}
    {t > ea && <g transform={`translate(300 540) scale(${BK((t - ea) / 0.3)}) rotate(-8)`}><circle r="110" fill={A} stroke={K} strokeWidth="8" /><circle r="84" fill="none" stroke={K} strokeWidth="4" strokeDasharray="10 8" />{T2(0, 22, 64, '#1a1720', 'EARNED')}</g>}</g>);
}
/* 8 — end: WOULD YOU WAIT?; a bar fills to 100%; share arrow to a friend head with an angry brow at the bar */
function LIEnd({ T, t, beats }) {
  const sd = b(beats, 1, 0.5), br = b(beats, 4, 2.0);
  return (<g><MGBg kind="dark" T={T} />
    <MGTitle lines={[['WOULD YOU', '#fff', 150], ['WAIT?', A, 200]]} y={230} a={cl(t / 0.25)} />
    <Bar x={190} y={700} w={700} p={cl(t / 2.6)} col={GR} />
    {T2(540, 830, 50, '#fff', `${Math.round(100 * cl(t / 2.6))}%`, 'middle', OS)}
    {t > sd && <path d={`M300 1040 H${lp(300, 620, EO((t - sd) / 0.5))}`} stroke="#fff" strokeWidth="14" strokeDasharray="34 22" strokeDashoffset={-T * 80} />}
    {t > sd + 0.3 && <MGHead x={300} y={1040} r={80} who="theo" look={[1, 0]} mouth="smile" brow="up" bl={BL(T)} />}
    {t > sd + 0.5 && <MGHead x={780} y={1040} r={95} who={{ skin: '#e8c9a8', hair: 'short', hairCol: '#4a3426', top: '#9aa3bf' }} look={[-0.6, -0.4]} mouth="frown" brow={t > br ? 'angry' : 'flat'} bl={BL(T, 0.5)} />}
    {t > br && <MGChip x={780} y={1210} text="HATES LOADING BARS" col={R} txt="#fff" size={34} pop={(t - br) / 0.25} />}</g>);
}

Object.assign(window, { LIHook, LIPredict, LITwist, LIStudy, LIResult, LIName, LIPayoff, LIEnd });
})();
