// art.jsx — "Four Seconds of Silence and Your Brain Screams: They Hate Me" (Dev ep. 12, with Milo; ted-MG motion graphics).
// Koudenburg, Postmes & Gordijn 2011 (JESP 47:512, "Disrupting the flow"): viewers of a 6-minute conversation with one brief 4-second
// silence felt more rejected / excluded and less self-assured than viewers of the fluent version, without noticing the silence;
// scenario readers felt more anxious and rejected. Full 1080×1920 frames with tedmg-kit.jsx; captions at y ≈ 1480 — faces and
// labels stay out of y 1370–1590.
(function () {
const { AMB: A, RED: R, INK: K, clamp: cl, lerp: lp, sm: SM, eo: EO, back: BK, blink: BL, osc, hsh, extra } = MG;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const BB = "'Bebas Neue', sans-serif", OS = "'Oswald', sans-serif";

function Table({ y = 1180 }) {
  return (<g><rect x="-20" y={y} width="1120" height="70" fill="#c98a4b" stroke={K} strokeWidth="8" /><rect x="-20" y={y + 70} width="1120" height="700" fill="#2a2230" />
    <g transform={`translate(330 ${y - 10})`}><ellipse rx="120" ry="26" fill="#f4efe4" stroke={K} strokeWidth="6" /><ellipse rx="70" ry="14" fill="#e0a05a" /></g>
    <g transform={`translate(760 ${y - 10})`}><ellipse rx="120" ry="26" fill="#f4efe4" stroke={K} strokeWidth="6" /><ellipse rx="70" ry="14" fill="#7fb06a" /></g></g>);
}
function Tumble({ x, y, T, k = 1 }) {
  if (k <= 0) return null;
  return (<g transform={`translate(${x} ${y}) rotate(${T * 400})`} opacity={cl(k * 3)}>{[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} rx={60 - i * 6} ry={40 + i * 4} fill="none" stroke="#b08a55" strokeWidth="6" transform={`rotate(${i * 30})`} />)}</g>);
}
function Card({ x, y, w, h, col = '#232a44', edge = A, k = 1, children }) {
  if (k <= 0) return null;
  return (<g transform={`translate(${x} ${y}) scale(${BK(k)})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx="30" fill={col} stroke={edge} strokeWidth="10" />{children}</g>);
}
/* talk timeline: speech segments with one gap; gap 0..1 highlights it */
function Timeline({ x = 540, y, w = 820, gap = 0, ring = 0 }) {
  const segs = [[0, 0.16], [0.18, 0.34], [0.36, 0.5], [0.58, 0.74], [0.76, 0.9], [0.92, 1]];
  return (<g transform={`translate(${x - w / 2} ${y})`}>
    <rect x="-10" y="-34" width={w + 20} height="68" rx="34" fill="#151a2c" stroke={K} strokeWidth="6" />
    {segs.map(([a, c], i) => <rect key={i} x={a * w} y="-20" width={(c - a) * w} height="40" rx="20" fill={['#e07fa8', '#6a7bd1', '#e8b33e'][i % 3]} />)}
    {gap > 0 && <rect x={0.5 * w} y="-26" width={0.08 * w} height="52" rx="10" fill={R} opacity={0.35 + 0.4 * gap} />}
    {ring > 0 && <MGRing cx={0.54 * w} cy={0} rx={90} ry={70} p={ring} rot={0} />}
  </g>);
}
function Plane({ p, x0, y0, x1, y1 }) {
  if (p <= 0 || p >= 1) return null;
  return <path transform={`translate(${lp(x0, x1, p)} ${lp(y0, y1, p) - Math.sin(p * Math.PI) * 160}) rotate(${lp(-20, 20, p)})`} d="M-50 0 L50 -30 L10 30 L0 8 Z" fill="#fff" stroke={K} strokeWidth="5" strokeLinejoin="round" />;
}

/* 1 — hook: lunch; Dev grins mid-joke; on JOKE a BA-DUM chip; on "nothing" Milo goes blank and a tumbleweed rolls across */
function DSJoke({ T, t, beats }) {
  const c2 = b(beats, 2, 0.8), c3 = b(beats, 3, 1.5), c4 = b(beats, 4, 2.0), flat = t > c3;
  return (<g><MGBg kind="party" T={T} c1="#6a4a3a" c2="#2a1b20" />
    <MGBust x={330} y={880} r={140} who="dev" look={flat ? [1, 0] : [0.4, -0.1]} brow={flat ? 'flat' : 'up'} mouth={flat ? 'flat' : 'grin'} bl={BL(T)} />
    <MGHead x={800} y={900} r={110} who="milo" look={[-1, 0]} brow="flat" mouth={flat ? 'flat' : 'smile'} bl={flat ? 0 : BL(T, 0.4)} />
    <Table y={1290} />
    {!flat && <MGBubble x={430} y={600} text="SO THE DUCK|SAYS..." size={40} k={t / 0.3} />}
    {t > c2 && !flat && <MGChip x={760} y={560} text="BA-DUM TSS" size={44} pop={(t - c2) / 0.25} />}
    {flat && <MGChip x={540} y={420} text="..." size={70} col="#fff" pop={(t - c3) / 0.25} />}
    <Tumble x={lp(-120, 1200, SM(c4 - 0.1, c4 + 1.3, t))} y={1230} T={T} k={t > c4 - 0.1 ? 1 : 0} />
    <MGChip x={540} y={140} text="LUNCH · 12:30" size={42} pop={t / 0.25} /></g>);
}
/* 2 — count: big seconds counter 1→4 on each beat; Dev's face sinks a notch per second; sweat appears */
function DSCount({ T, t, beats }) {
  const c1 = b(beats, 1, 0.5), c = [b(beats, 2, 1.0), b(beats, 3, 1.4), b(beats, 4, 1.8), b(beats, 5, 2.3)];
  const n = c.filter((x) => t >= x - 0.05).length;
  const brow = n >= 3 ? 'worried' : n >= 1 ? 'flat' : 'up', mouth = n >= 4 ? 'wave' : n >= 2 ? 'flat' : 'smile';
  return (<g><MGBg kind="navy" />
    <MGBust x={540} y={900} r={150} who="dev" look={[n % 2 ? 0.6 : -0.6, 0]} brow={brow} mouth={mouth} blush={n >= 4 ? 0.8 : 0} bl={BL(T)} />
    {n >= 4 && <path d="M690 820 q-14 26 0 40 q14 -14 0 -40 Z" fill="#9fd6ff" stroke={K} strokeWidth="4" />}
    {t < c1 + 0.2 && <MGChip x={540} y={300} text="YOU KNOW THIS ONE" size={44} col="#fff" pop={t / 0.25} />}
    {n > 0 && <g key={n} transform={`translate(540 ${420}) scale(${BK((t - c[n - 1] + 0.05) / 0.25)})`}>
      <text x="0" y="90" textAnchor="middle" fontFamily={BB} fontSize="260" fill={n >= 4 ? R : '#fff'}>{n}</text></g>}
    {[0, 1, 2, 3].map((i) => <circle key={i} cx={390 + i * 100} cy={640} r="22" fill={i < n ? (n >= 4 ? R : A) : '#2a3150'} stroke={K} strokeWidth="5" />)}</g>);
}
/* 3 — snapback: a tiny "4 SEC" chip; then an alarm wall flashes red and arrows fly at Dev's head: REJECTED */
function DSAlarm({ T, t, beats }) {
  const c1 = b(beats, 1, 0.5), c3 = b(beats, 3, 1.4), al = t > c3 - 0.1;
  return (<g><MGBg kind="wall" c1={al ? '#6a2a2a' : '#3f5a6a'} c2={al ? '#2a1014' : '#1d2a36'} />
    {al && <rect x="0" y="0" width="1080" height="1920" fill={R} opacity={0.18 * (0.5 + 0.5 * osc(T, 0.35))} />}
    <MGBust x={540} y={820} r={150} who="dev" look={[0, al ? -0.4 : 0]} brow={al ? 'worried' : 'flat'} mouth={al ? 'o' : 'flat'} bl={BL(T)} />
    {!al && <MGChip x={540} y={380} text="4 SEC" size={lp(30, 44, SM(c1, c1 + 0.3, t))} col="#fff" pop={t / 0.25} />}
    {!al && t > c1 && <text x="540" y="520" textAnchor="middle" fontFamily={OS} fontWeight="700" fontSize="34" fill="#cfd6e6" opacity={SM(c1, c1 + 0.3, t)}>(NO BIG DEAL?)</text>}
    {al && <MGArrows x={540} y={820} t={t - c3} n={7} from={720} to={240} />}
    {al && <MGChip x={540} y={330} text="THEY HATE ME" size={60} col={R} txt="#fff" pop={(t - c3 + 0.1) / 0.25} />}</g>);
}
/* 4 — study: Groningen chip; a video player with three people chatting (bubbles alternate); a timeline with the PAUSE gap ringed */
function DSStudy({ T, t, beats }) {
  const c2 = b(beats, 2, 1.2), c5 = b(beats, 5, 2.6), talk = Math.floor(T * 2.2) % 3, paused = t > c5 - 0.1;
  return (<g><MGBg kind="navy" />
    <MGChip x={540} y={140} text="GRONINGEN STUDY · 2011" size={40} pop={t / 0.25} />
    <Card x={540} y={640} w={900} h={620} col="#f4efe4" edge={K} k={(t - 0.1) / 0.3}>
      <rect x="-420" y="-280" width="840" height="490" fill="#d9c7a8" />
      {[-280, 0, 280].map((x, i) => <g key={i}><MGHead x={x} y={-40} r={95} who={extra(i + 2)} look={[i === 1 ? 0 : (i ? -0.7 : 0.7), 0]} brow="flat" mouth={!paused && talk === i ? 'o' : 'smile'} bl={BL(T, i * 0.6)} />
        {!paused && talk === i && <path d={`M${x - 30} -170 q30 -30 60 0`} stroke={K} strokeWidth="6" fill="none" />}</g>)}
      <path d="M-30 225 L-30 275 L15 250 Z" fill={K} /><rect x="40" y="240" width="340" height="18" rx="9" fill="#bfb39c" /><rect x="40" y="240" width={340 * ((T * 0.05) % 1)} height="18" rx="9" fill={R} /></Card>
    {t > c2 && <MGChip x={540} y={1010} text="6-MINUTE CONVERSATION" size={36} outline pop={(t - c2) / 0.25} />}
    <g opacity={SM(c2, c2 + 0.3, t)}><Timeline y={1180} gap={SM(c5 - 0.1, c5 + 0.3, t)} ring={(t - c5 - 0.1) / 0.4} /></g>
    {paused && <MGChip x={583} y={1290} text="4 SEC" size={36} col={R} txt="#fff" pop={(t - c5 + 0.1) / 0.25} />}</g>);
}
/* 5 — felt: a viewer watches the screen; feelings stack up: REJECTED ↑ (emphasis), LEFT OUT ↑ */
function DSFelt({ T, t, beats }) {
  const c1 = b(beats, 1, 0.6), c2 = b(beats, 2, 1.1), c3 = b(beats, 3, 1.7);
  return (<g><MGBg kind="roomNight" />
    <MGGlow x={540} y={520} r={420} col="#9fc4ff" a={0.4} />
    <g transform="translate(540 470)"><rect x="-260" y="-160" width="520" height="320" rx="20" fill="#18161d" stroke={K} strokeWidth="8" /><rect x="-235" y="-135" width="470" height="270" rx="10" fill="#d9c7a8" />
      {[-140, 0, 140].map((x, i) => <MGHead key={i} x={x} y={10} r={50} who={extra(i + 2)} brow="flat" mouth="smile" bl={0} />)}</g>
    <MGBust x={540} y={1010} r={140} who={extra(9)} look={[0, -0.8]} brow={t > c2 ? 'worried' : 'flat'} mouth={t > c3 ? 'frown' : t > c2 ? 'wave' : 'flat'} bl={BL(T)} />
    {t > c1 && <MGChip x={250} y={760} text="ANXIOUS?" size={34} col="#fff" pop={(t - c1) / 0.25} a={t > c2 ? 0.6 : 1} />}
    {t > c2 - 0.1 && <MGChip x={820} y={720} text="REJECTED ↑" size={46} col={R} txt="#fff" pop={(t - c2 + 0.1) / 0.25} />}
    {t > c3 - 0.1 && <MGChip x={820} y={830} text="LEFT OUT ↑" size={42} pop={(t - c3 + 0.1) / 0.25} />}</g>);
}
/* 6 — unaware: the viewer shrugs at a "?" bubble; the timeline's gap is ringed and labelled NOT NOTICED */
function DSUnaware({ T, t, beats }) {
  const c1 = b(beats, 1, 0.5), c2 = b(beats, 2, 0.9);
  return (<g><MGBg kind="navy" />
    <MGBust x={540} y={840} r={150} who={extra(9)} look={[osc(T, 1.4) * 0.8, -0.2]} brow="up" mouth="o" bl={BL(T)} />
    {t > c1 - 0.1 && <MGBubble x={760} y={560} text="WHAT PAUSE?" size={44} k={(t - c1 + 0.1) / 0.3} />}
    <Timeline y={300} gap={SM(c2 - 0.1, c2 + 0.2, t)} ring={(t - c2) / 0.4} />
    {t > c2 + 0.3 && <MGChip x={583} y={420} text="NOT NOTICED" size={38} col="#fff" pop={(t - c2 - 0.3) / 0.25} />}
    {t < c1 && <MGChip x={540} y={420} text="AFTER THE VIDEO" size={36} outline pop={t / 0.25} />}</g>);
}
/* 7 — payoff: Milo, red-faced, snorts (PFFT) then doubles over laughing; Dev's face flips to a relieved grin */
function DSLaugh({ T, t, beats }) {
  const c1 = b(beats, 1, 0.5), c2 = b(beats, 2, 1.0), c4 = b(beats, 4, 1.9), lol = t > c2;
  return (<g><MGBg kind="party" T={T} c1="#6a4a3a" c2="#2a1b20" />
    <MGBust x={700} y={lol ? 940 + osc(T, 0.25) * 10 : 900} r={150} who="milo" look={[-0.5, 0.3]} brow={lol ? 'up' : 'flat'} mouth={lol ? 'grin' : 'flat'} blush={SM(c1, c1 + 0.6, t)} bl={lol ? 1 : BL(T)} />
    <MGHead x={250} y={920} r={110} who="dev" look={[1, 0]} brow={lol ? 'up' : 'worried'} mouth={t > c4 ? 'grin' : lol ? 'smile' : 'flat'} bl={BL(T, 0.4)} />
    <Table y={1290} />
    {t > c1 && <MGChip x={700} y={560} text="PFFT—" size={52} col="#fff" pop={(t - c1) / 0.25} />}
    {lol && [0, 1, 2].map((i) => { const k = (t - c2 - i * 0.2) / 0.25; return k > 0 ? <MGChip key={i} x={[540, 880, 980][i]} y={[430, 460, 680][i]} text="HA" size={56 + i * 6} pop={k} /> : null; })}
    {t > c4 && <MGChip x={250} y={730} text="PHEW" size={40} col="#fff" pop={(t - c4) / 0.25} />}</g>);
}
/* 8 — end: EVER COUNTED? with four tally marks; paper plane to the friend; a chatty friend pops in with a speech bubble */
function DSEnd({ T, t, beats }) {
  const c2 = b(beats, 2, 1.0), c5 = b(beats, 5, 2.4), fly = EO((t - c2) / 0.9);
  return (<g><MGBg kind="wall" c1="#3f5a6a" c2="#1d2a36" />
    <MGChip x={540} y={170} text="EVER COUNTED?" size={50} pop={t / 0.25} />
    {[0, 1, 2, 3].map((i) => { const k = SM(0.1 + i * 0.15, 0.25 + i * 0.15, t); return k <= 0 ? null : <line key={i} x1={400 + i * 80} y1={360} x2={400 + i * 80} y2={lp(360, 560, k)} stroke="#fff" strokeWidth="22" strokeLinecap="round" />; })}
    <MGBust x={330} y={900} r={130} who="dev" look={[1, -0.2]} brow="up" mouth="grin" bl={BL(T)} />
    <Plane p={fly} x0={430} y0={1000} x1={820} y1={800} />
    {t > c5 - 0.3 && <g transform={`translate(800 900) scale(${BK((t - c5 + 0.3) / 0.3)})`}><MGHead x={0} y={0} r={110} who="milo" look={[-0.6, -0.2]} brow="up" mouth="o" bl={BL(T, 0.3)} /></g>}
    {t > c5 && <MGBubble x={760} y={760} text="SO ANYWAY—" size={40} k={(t - c5) / 0.3} />}</g>);
}

Object.assign(window, { DSJoke, DSCount, DSAlarm, DSStudy, DSFelt, DSUnaware, DSLaugh, DSEnd });
})();
