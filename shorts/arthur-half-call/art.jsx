// art.jsx — "Why Half a Phone Call Is So Distracting" (Arthur ep. 14, with Otto; retro modern illustration; pattern: test).
// Emberson, Lupyan, Goldstein & Spivey 2010 (Psychological Science, "Overheard cell-phone conversations: when less speech is
// more distracting"; Cornell): people did attention tasks (e.g. tracking a moving dot) while a recorded phone conversation played.
// Hearing both sides caused no drop; hearing only one side (a "halfalogue") made them much worse, because the missing half
// can't be predicted. No numbers shown. Full 1080x1920 frames; captions at y ~1540, faces and labels stay out of y 1420-1660.
// 8 lines / 84 words; every scene has >= 2 beat-driven events.
(function () {
const { P, clamp: cl, lerp: lp, sm: SM, back: BK, osc, hsh, pts, ink } = RM;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const T2 = (x, y, s, fill, txt, anchor = 'middle') => (<g><text x={x + 8} y={y + 8} textAnchor={anchor} fontFamily="'Bebas Neue', sans-serif" fontSize={s} letterSpacing="4" fill={P.blk}>{txt}</text>
  <text x={x} y={y} textAnchor={anchor} fontFamily="'Bebas Neue', sans-serif" fontSize={s} letterSpacing="4" fill={fill}>{txt}</text></g>);

/* an old desk phone handset held at (x,y) */
const Handset = ({ x, y, s = 1, rot = 0 }) => (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
  <path d="M-30 -150 Q-70 -150 -70 -100 L-60 100 Q-60 150 -20 150 L20 150 L20 90 L-10 90 L-20 -90 L10 -90 L10 -150 Z" fill={P.blk} {...ink(6)} />
  <rect x="-90" y="-180" width="110" height="60" rx="20" fill={P.blk} /><rect x="-90" y="120" width="110" height="60" rx="20" fill={P.blk} /></g>);
/* sound waves from (x,y) to the right, k = progress, dir +1/-1 */
const Waves = ({ x, y, T, dir = 1, col = P.cream, n = 3 }) => <g>{[...Array(n)].map((_, i) => { const r = 40 + ((T * 120 + i * 40) % 120);
  return <path key={i} d={`M${x + dir * r * 0.5} ${y - r} Q${x + dir * r * 1.1} ${y} ${x + dir * r * 0.5} ${y + r}`} fill="none" stroke={col} strokeWidth="9" strokeLinecap="round" opacity={1 - ((T * 120 + i * 40) % 120) / 120} />; })}</g>;
/* a talking-head icon (simple profile disc) for the pick cards */
const Talker = ({ x, y, s = 1, col = P.pink, flip = 1 }) => (<g transform={`translate(${x} ${y}) scale(${s * flip} ${s})`}>
  <path d="M-60 80 L-60 -40 Q-60 -100 0 -100 Q60 -100 60 -40 L80 0 L60 10 L60 80 Z" fill={col} {...ink(6)} /><path d={pts([[56, -10], [96, 10], [58, 22]])} fill={P.nose} {...ink(5)} />
  <circle cx="20" cy="-40" r="14" fill={P.yel} {...ink(4)} /></g>);
/* jagged-edge mini speech bubble with words, or dashed empty bubble (ghost) */
function Bub({ x, y, w = 240, h = 110, text, ghost = false, k = 1 }) {
  if (k <= 0) return null;
  return (<g transform={`translate(${x} ${y}) scale(${BK(k)})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="18" fill={ghost ? 'none' : P.cream} stroke={P.blk} strokeWidth="7" strokeDasharray={ghost ? '22 14' : 'none'} />
    <text x="0" y="16" textAnchor="middle" fontFamily="'Oswald', sans-serif" fontWeight="700" fontSize="44" fill={ghost ? P.cream : P.blk}>{text}</text></g>);
}
/* a computer monitor with the dot-tracking task: path wobble = how far the cursor drifts */
function Monitor({ x, y, T, drift = 0, label, s = 1 }) {
  const dx = 200 * Math.sin(T * 1.3), dy = 90 * Math.sin(T * 2.1), cx = dx + drift * 90 * Math.sin(T * 5.3 + 1), cy = dy + drift * 80 * Math.cos(T * 4.1);
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-300" y="-210" width="600" height="400" rx="16" fill={P.blk} /><rect x="-276" y="-186" width="552" height="352" fill={P.blue} />
    <rect x="-40" y="190" width="80" height="70" fill={P.blk} /><rect x="-140" y="250" width="280" height="24" fill={P.blk} />
    <circle cx={dx} cy={dy} r="26" fill={P.yel} {...ink(5)} />
    <path d={`M${cx} ${cy} l0 46 l13 -12 l10 22 l9 -4 l-10 -22 l17 -2 Z`} fill={P.cream} {...ink(4)} />
    {label && <text x="0" y="-130" textAnchor="middle" fontFamily="'Oswald', sans-serif" fontWeight="700" fontSize="40" fill={P.cream}>{label}</text>}</g>);
}

/* 1 — hook: open office; Otto on the phone at the next desk (mouth flapping, bubbles), Arthur in front at his laptop; on THINK bolts in his head */
function HLOtto({ T, t, beats }) {
  const call = b(beats, 1, 0.5), bs = b(beats, 2, 1.0), th = b(beats, 4, 1.9), talk = Math.floor(T * 7) % 2;
  return (<g><RMBg kind="red" />
    <rect x="-300" y="1180" width="1680" height="900" fill={P.redD} />
    <g><RMOtto x={790} y={560} s={0.62} mouth={t > call && talk ? 'open' : 'flat'} brow="up" lid={0.2} look={[-0.4, 0]} />
      {t > call && <Handset x={680} y={520} s={0.62} rot={-10} />}</g>
    {t > bs && <g><Bub x={790} y={150} w={250} text="UH-HUH." k={(t - bs) / 0.3} /><Bub x={560} y={250} w={260} text="NO, NO…" k={(t - bs - 0.25) / 0.3} /></g>}
    {t > th - 0.3 && <Bub x={880} y={330} w={260} text="TUESDAY?" k={(t - th + 0.3) / 0.3} />}
    <RMArthur x={330} y={920} s={0.8} mouth={t > th ? 'frown' : 'flat'} brow={t > bs ? 'angry' : 'flat'} lid={t > th ? 0.1 : 0.45} wide={t > th} look={[0.8, 0]} stress={t > th} />
    <path d={pts([[560, 1200], [1000, 1200], [960, 1140], [600, 1140]])} fill={P.blk} /><rect x="620" y="880" width="320" height="250" rx="10" fill={P.blk} /><rect x="640" y="900" width="280" height="210" fill={P.cream} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x="660" y={930 + i * 40} width={i === 3 ? 120 : 230} height="14" fill={P.blue} opacity="0.6" />)}
    {t > th && [0, 1, 2].map((i) => <RMBolt key={i} x={330} y={480} len={170} ang={-Math.PI / 2 + (i - 1) * 0.8} seed={i + 3} T={T} />)}
    <RMChip x={330} y={180} text="OPEN OFFICE · 2:15 PM" size={36} pop={t / 0.25} /></g>);
}
/* 2 — pause and pick: pause bars; card A = two talkers with two bubbles; card B = one talker + an empty dashed bubble */
function HLPick({ T, t, beats }) {
  const ca = b(beats, 2, 0.9), cb = b(beats, 4, 1.8), q = b(beats, 1, 0.5);
  return (<g><RMBg kind="blue" />
    <g transform={`translate(540 190) scale(${BK(t / 0.3)})`}><rect x="-70" y="-70" width="46" height="140" fill={P.cream} {...ink(6)} /><rect x="24" y="-70" width="46" height="140" fill={P.cream} {...ink(6)} /></g>
    {t > q && T2(540, 420, 90, P.yel, 'WORSE FOR FOCUS?')}
    {t > ca && <g transform={`translate(290 870) scale(${BK((t - ca) / 0.3)})`}><rect x="-220" y="-300" width="440" height="560" fill={P.cream} {...ink(8)} />
      {T2(-180, -220, 110, P.blue, 'A', 'start')}<Talker x={-90} y={90} s={0.9} /><Talker x={90} y={90} s={0.9} col={P.yel} flip={-1} />
      <Bub x={-90} y={-80} w={150} h={80} text="…" /><Bub x={90} y={-150} w={150} h={80} text="…" />
      <text x="0" y="230" textAnchor="middle" fontFamily="'Oswald', sans-serif" fontWeight="700" fontSize="46" fill={P.blk}>BOTH SIDES</text></g>}
    {t > cb && <g transform={`translate(790 870) scale(${BK((t - cb) / 0.3)})`}><rect x="-220" y="-300" width="440" height="560" fill={P.yel} {...ink(8)} />
      {T2(-180, -220, 110, P.red, 'B', 'start')}<Talker x={-60} y={90} s={0.9} />
      <Bub x={-70} y={-80} w={150} h={80} text="…" /><Bub x={90} y={-150} w={150} h={80} text="?" ghost />
      <text x="0" y="230" textAnchor="middle" fontFamily="'Oswald', sans-serif" fontWeight="700" fontSize="46" fill={P.blk}>ONE SIDE</text></g>}
    {t > cb && T2(540, 900, 80, P.cream, 'OR')}</g>);
}
/* 3 — snapback: A shrinks away with an X; B slams to the centre with a cyan glow; Arthur's eyes go wide at the side */
function HLTwist({ T, t, beats }) {
  const tv = b(beats, 1, 0.5), bb = b(beats, 3, 1.3), u = SM(bb, bb + 0.35, t);
  return (<g><RMBg kind="redDark" />
    <g opacity={1 - 0.6 * u}><rect x="90" y="300" width="380" height="440" fill={P.cream} {...ink(8)} />{T2(130, 400, 100, P.blue, 'A', 'start')}
      <Talker x={200} y={600} s={0.7} /><Talker x={360} y={600} s={0.7} col={P.yel} flip={-1} />
      {t > tv && <path d="M110 320 L450 720 M450 320 L110 720" stroke={P.blk} strokeWidth="26" strokeLinecap="round" opacity={cl((t - tv) / 0.2)} />}</g>
    <g transform={`translate(${lp(780, 560, u)} ${lp(520, 820, u)}) scale(${lp(0.75, 1.15, u)})`}>
      {t > bb && <circle r="340" fill={P.cyan} opacity={0.25 + 0.1 * osc(T, 0.4)} />}
      <rect x="-200" y="-240" width="400" height="480" fill={P.yel} {...ink(8)} />{T2(-160, -140, 110, P.red, 'B', 'start')}
      <Talker x={-40} y={110} s={0.8} /><Bub x={80} y={-60} w={140} h={80} text="?" ghost /></g>
    {t > bb && <RMChip x={560} y={1260} text="HALF IS WORSE" size={52} col={P.cream} pop={(t - bb) / 0.25} />}
    <RMChip x={540} y={170} text="TWO VOICES = WORSE?" size={42} pop={t / 0.25} /></g>);
}
/* 4 — the study: grid-paper lab wall, a volunteer's monitor with the moving-dot task; on CALL a speaker with a phone icon starts playing */
function HLStudy({ T, t, beats }) {
  const ft = b(beats, 1, 0.5), cl2 = b(beats, 3, 1.4);
  return (<g><RMBg kind="red" /><RMGrid x={80} y={260} w={920} h={1080} step={46} />
    {t > ft && <g transform={`translate(0 ${(1 - BK((t - ft) / 0.35)) * 200})`}><Monitor x={540} y={700} T={T} drift={0} label="FOLLOW THE DOT" s={1.1} /></g>}
    {t > cl2 && <g transform={`translate(820 1160) scale(${BK((t - cl2) / 0.3)})`}><rect x="-90" y="-120" width="180" height="240" rx="20" fill={P.blk} /><circle cx="0" cy="-40" r="50" fill={P.blue} {...ink(6)} /><circle cx="0" cy="70" r="26" fill={P.blue} {...ink(5)} /></g>}
    {t > cl2 && <Waves x={920} y={1120} T={T} />}
    {t > cl2 && <g transform="translate(260 1180)"><Handset x={0} y={0} s={0.55} rot={20} /></g>}
    <RMChip x={540} y={170} text="CORNELL · 2010" size={46} pop={t / 0.25} /></g>);
}
/* 5 — result: two monitors; BOTH SIDES cursor stays on the dot + NO DROP; ONE SIDE cursor wanders off + WORSE stamp */
function HLResult({ T, t, beats }) {
  const nd = b(beats, 1, 0.5), os = b(beats, 2, 1.0), wr = b(beats, 3, 1.5);
  return (<g><RMBg kind="blue" />
    <Monitor x={540} y={480} T={T} drift={0} label="BOTH SIDES" s={0.85} />
    {t > nd && <RMChip x={860} y={320} text="NO DROP ✓" size={40} col={P.cream} pop={(t - nd) / 0.25} rot={0.05} />}
    {t > os && <g transform={`translate(0 ${(1 - BK((t - os) / 0.35)) * 300})`}><Monitor x={540} y={1060} T={T + 0.7} drift={cl((t - os) / 0.6) * 1.6} label="ONE SIDE" s={0.85} /></g>}
    {t > wr && <RMSpeech x={790} y={1150} text="WORSE" size={90} k={(t - wr) / 0.3} />}</g>);
}
/* 6 — the name: brain dome; half a speech bubble filled, the other half dashed with a "?"; the brain keeps reaching for it (cyan bolts) */
function HLName({ T, t, beats }) {
  const cp = b(beats, 1, 0.5), mh = b(beats, 2, 1.0), ls = b(beats, 4, 2.0);
  return (<g><RMBg kind="red" />
    <RMBrain cx={540} cy={1180} w={560} h={480} seed={2} />
    <g transform="translate(540 540)"><rect x="-400" y="-150" width="390" height="300" fill={P.cream} {...ink(8)} />
      <text x="-205" y="20" textAnchor="middle" fontFamily="'Oswald', sans-serif" fontWeight="700" fontSize="56" fill={P.blk}>"SO THEN…"</text>
      {t > mh && <g><rect x="10" y="-150" width="390" height="300" fill="none" stroke={P.cream} strokeWidth="9" strokeDasharray="30 18" />
        {T2(205, 70, 220, P.yel, '?')}</g>}</g>
    {t > cp && [0, 1, 2].map((i) => <RMBolt key={i} x={560 + i * 60} y={760} len={lp(120, 240, osc(T, 0.5, i) * 0.5 + 0.5)} ang={-1.2 + i * 0.25} seed={i + 9} T={T} />)}
    {t > cp && <RMChip x={300} y={260} text="PREDICT?" size={44} pop={(t - cp) / 0.25} rot={-0.05} />}
    {t > ls && <RMChip x={760} y={260} text="KEEPS LISTENING" size={44} col={P.cream} pop={(t - ls) / 0.25} rot={0.04} />}</g>);
}
/* 7 — payoff: a volume knob turns to 0 with NOT VOLUME; the title HALFALOGUE stamps in; Otto still talking small, Arthur smirks */
function HLPayoff({ T, t, beats }) {
  const vl = b(beats, 2, 0.8), hf = b(beats, 4, 1.6), ang = lp(140, -140, SM(0.1, vl, t)), talk = Math.floor(T * 7) % 2;
  return (<g><RMBg kind="blue" />
    <g transform="translate(300 420)"><circle r="150" fill={P.cream} {...ink(9)} /><g transform={`rotate(${ang})`}><rect x="-14" y="-140" width="28" height="80" fill={P.red} /></g>
      <text x="-130" y="200" fontFamily="'Oswald', sans-serif" fontWeight="700" fontSize="34" fill={P.cream}>0</text><text x="110" y="200" fontFamily="'Oswald', sans-serif" fontWeight="700" fontSize="34" fill={P.cream}>10</text></g>
    {t > vl && <RMChip x={300} y={680} text="NOT THE VOLUME" size={40} col={P.cream} pop={(t - vl) / 0.25} />}
    <RMOtto x={820} y={470} s={0.42} mouth={talk ? 'open' : 'flat'} brow="up" lid={0.2} look={[-0.3, 0]} /><Handset x={740} y={440} s={0.42} rot={-10} />
    {t > hf && <g transform={`translate(540 980) scale(${BK((t - hf) / 0.3)}) translate(-540 -980)`}><RMTitle lines={[['THE', P.cream, 110], ['HALFALOGUE', P.yel, 140]]} y={880} /></g>}
    {t > hf + 0.3 && <RMArthur x={540} y={1280} s={0.32} mouth="smile" brow="up" lid={0.3} look={[0.6, -0.4]} body={false} />}</g>);
}
/* 8 — end: A or B; then a paper plane to the coworker card with a desk phone; Otto pops in mid-call */
function HLEnd({ T, t, beats }) {
  const sh = b(beats, 1, 0.5), fr = b(beats, 4, 2.0), u = SM(sh, sh + 1.0, t), talk = Math.floor(T * 7) % 2;
  return (<g><RMBg kind="red" />
    {t < sh ? (<g>{T2(540, 760, 190, P.cream, 'A OR B?')}<RMChip x={380} y={960} text="A" size={90} col={P.cream} pop={t / 0.25} /><RMChip x={700} y={960} text="B" size={90} pop={(t - 0.15) / 0.25} /></g>)
      : (<g>{u < 1 && <path transform={`translate(${lp(140, 560, u)} ${lp(1000, 760, u) - Math.sin(u * Math.PI) * 180}) rotate(${lp(-20, 20, u)})`} d="M-70 0 L70 -42 L14 42 L0 12 Z" fill={P.cream} {...ink(6)} />}
        <rect x="560" y="420" width="420" height="640" fill={P.cream} {...ink(8)} />
        <g transform="translate(770 700)"><rect x="-140" y="-40" width="280" height="140" rx="20" fill={P.blk} /><Handset x={0} y={-70} s={0.5} rot={90} /><Waves x={150} y={0} T={T} col={P.red} n={2} /></g>
        <text x="770" y="960" textAnchor="middle" fontFamily="'Oswald', sans-serif" fontWeight="700" fontSize="50" fill={P.blk}>DESK CALLER</text>
        {t > fr && <g><RMOtto x={280} y={760} s={0.5} mouth={talk ? 'open' : 'flat'} brow="up" lid={0.2} look={[0.5, 0]} /><Handset x={390} y={730} s={0.5} rot={10} /></g>}
        {t > fr && <RMChip x={540} y={260} text="YOU KNOW ONE" size={52} pop={(t - fr) / 0.25} />}</g>)}</g>);
}

Object.assign(window, { HLOtto, HLPick, HLTwist, HLStudy, HLResult, HLName, HLPayoff, HLEnd });
})();
