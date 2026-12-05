// art.jsx — "Your Brain Wants to Worry Right Now. Tell It: 5:30." (Rosa ep. 10, with Nia; ted-MG motion graphics, pattern: test).
// Borkovec, Wilkinson, Folensbee & Lerman 1983 (Behav Res Ther 21:247): self-labelled worriers given 4 weeks of stimulus-control
// instructions (worry only at a set time and place) reported less daily worry than no-treatment controls. No invented numbers on screen.
// Full 1080×1920 frames with tedmg-kit.jsx; captions at y ≈ 1480 — faces and labels stay out of y 1370–1590.
(function () {
const { AMB: A, RED: R, INK: K, clamp: cl, lerp: lp, sm: SM, eo: EO, back: BK, blink: BL, osc, hsh, extra } = MG;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const BB = "'Bebas Neue', sans-serif", OS = "'Oswald', sans-serif";
const ROSA_TOP = '#a46fd1', GREEN = '#4f9d78';

/* the worry: a grey scribbly storm-cloud creature with dot eyes; s = size, k = pop 0..1, calm 0..1 relaxes the brows */
function Worry({ x, y, s = 1, k = 1, T = 0, calm = 0, ph = 0 }) {
  if (k <= 0) return null;
  const wob = osc(T, 0.9, ph) * 6 * (1 - calm);
  return (<g transform={`translate(${x} ${y + wob}) scale(${BK(k) * s})`}>
    <path d="M-110 50 Q-150 0 -105 -30 Q-110 -95 -40 -90 Q-5 -135 50 -95 Q120 -105 112 -35 Q155 5 110 50 Q60 80 0 62 Q-60 80 -110 50 Z" fill="#8a8fa0" stroke={K} strokeWidth="8" strokeLinejoin="round" />
    {[0, 1, 2].map((i) => <path key={i} d={`M${-70 + i * 50} ${-40 + (i % 2) * 18} q14 -16 28 0 t28 0`} stroke="#6b7082" strokeWidth="6" fill="none" strokeLinecap="round" />)}
    <circle cx="-30" cy="0" r="13" fill={K} /><circle cx="30" cy="0" r="13" fill={K} />
    <path d={`M-52 ${-30 + calm * 10} L-12 ${-22 - calm * 6}`} stroke={K} strokeWidth="7" strokeLinecap="round" />
    <path d={`M52 ${-30 + calm * 10} L12 ${-22 - calm * 6}`} stroke={K} strokeWidth="7" strokeLinecap="round" />
    <path d={calm > 0.5 ? 'M-18 30 Q0 40 18 30' : 'M-20 36 Q-10 26 0 36 Q10 46 20 36'} stroke={K} strokeWidth="6" fill="none" strokeLinecap="round" />
  </g>);
}
/* a lidded box with a "5:30" label — the worry slot; open 0..1 lifts the lid */
function SlotBox({ x, y, k = 1, open = 0, s = 1 }) {
  if (k <= 0) return null;
  return (<g transform={`translate(${x} ${y}) scale(${BK(k) * s})`}>
    <rect x="-170" y="-90" width="340" height="190" rx="18" fill="#c98a4b" stroke={K} strokeWidth="9" />
    <rect x="-95" y="-30" width="190" height="80" rx="14" fill="#fff6dd" stroke={K} strokeWidth="6" />
    <text x="0" y="30" textAnchor="middle" fontFamily={BB} fontSize="74" fill={K}>5:30</text>
    <g transform={`rotate(${-38 * EO(open)} -180 -92)`}><rect x="-190" y="-122" width="380" height="44" rx="12" fill="#b0743c" stroke={K} strokeWidth="9" /></g>
  </g>);
}
function Card({ x, y, w, h, col = '#232a44', edge = A, k = 1, children }) {
  if (k <= 0) return null;
  return (<g transform={`translate(${x} ${y}) scale(${BK(k)})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx="30" fill={col} stroke={edge} strokeWidth="10" />{children}</g>);
}
function Desk({ y = 1180, lit = 0 }) {
  return (<g><rect x="-20" y={y} width="1120" height="80" fill="#8a5a3a" stroke={K} strokeWidth="8" />
    <g transform={`translate(780 ${y - 10})`}><path d="M-150 0 L150 0 L130 -30 L-130 -30 Z" fill="#3a3a46" stroke={K} strokeWidth="7" />
      <rect x="-125" y="-210" width="250" height="180" rx="12" fill="#3a3a46" stroke={K} strokeWidth="7" /><rect x="-108" y="-195" width="216" height="150" rx="6" fill={lit ? '#9fc4ff' : '#1c2244'} /></g></g>);
}
function Clock({ x, y, r = 110, h = 3, m = 0, k = 1, slot = 0 }) {
  if (k <= 0) return null;
  const ha = ((h % 12) + m / 60) / 12 * 360, ma = m / 60 * 360;
  const wedge = (a0, a1) => { const p = (a) => [Math.sin(a * Math.PI / 180) * r * 0.86, -Math.cos(a * Math.PI / 180) * r * 0.86]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M0 0 L${x0} ${y0} A${r * 0.86} ${r * 0.86} 0 0 1 ${x1} ${y1} Z`; };
  return (<g transform={`translate(${x} ${y}) scale(${BK(k)})`}>
    <circle r={r} fill="#fff6dd" stroke={K} strokeWidth="9" />
    {slot > 0 && <path d={wedge(165, 165 + 15 * cl(slot))} fill={A} stroke={K} strokeWidth="4" />}
    {[...Array(12)].map((_, i) => <line key={i} x1="0" y1={-r * 0.8} x2="0" y2={-r * 0.68} stroke={K} strokeWidth="6" transform={`rotate(${i * 30})`} />)}
    <line x1="0" y1="0" x2="0" y2={-r * 0.45} stroke={K} strokeWidth="10" strokeLinecap="round" transform={`rotate(${ha})`} />
    <line x1="0" y1="0" x2="0" y2={-r * 0.68} stroke={K} strokeWidth="7" strokeLinecap="round" transform={`rotate(${ma})`} />
    <circle r="9" fill={K} /></g>);
}
function Plane({ p, x0, y0, x1, y1 }) {
  if (p <= 0 || p >= 1) return null;
  return <path transform={`translate(${lp(x0, x1, p)} ${lp(y0, y1, p) - Math.sin(p * Math.PI) * 160}) rotate(${lp(-20, 20, p)})`} d="M-50 0 L50 -30 L10 30 L0 8 Z" fill="#fff" stroke={K} strokeWidth="5" strokeLinejoin="round" />;
}

/* 1 — hook: 3 PM at the desk; FRIDAY card pops and gets ringed; worry bubbles pile up; AGAIN. */
function RWDesk({ T, t, beats }) {
  const c1 = b(beats, 1, 0.5), c2 = b(beats, 2, 1.0), c3 = b(beats, 3, 1.7), c4 = b(beats, 4, 2.2);
  const B = [[230, 470, 'WHAT IF IT|GOES WRONG?'], [820, 430, 'DID I PREP|ENOUGH?'], [560, 370, 'THEY’LL|NOTICE.']];
  return (<g><MGBg kind="room" />
    <MGBust x={420} y={760} r={150} who="rosa" look={t > c3 ? [1, -0.2] : [0, 0.6]} brow="worried" mouth={t > c4 ? 'wave' : 'flat'} bl={BL(T)} />
    <Desk y={1180} lit={1} />
    <g transform={`translate(840 760) rotate(${6 + osc(T, 2.5) * 2}) scale(${BK((t - c3 + 0.1) / 0.3)})`} opacity={t > c3 - 0.1 ? 1 : 0}>
      <rect x="-120" y="-110" width="240" height="220" rx="18" fill="#fff6dd" stroke={K} strokeWidth="8" /><rect x="-120" y="-110" width="240" height="60" rx="18" fill={R} stroke={K} strokeWidth="8" />
      <text x="0" y="50" textAnchor="middle" fontFamily={BB} fontSize="74" fill={K}>FRIDAY</text></g>
    {t > c3 + 0.15 && <MGRing cx={840} cy={760} rx={170} ry={150} p={(t - c3 - 0.15) / 0.4} />}
    {B.map(([x, y, s], i) => <MGBubble key={i} x={x} y={y} text={s} size={36} k={(t - c2 - i * 0.18) / 0.3} />)}
    <MGChip x={540} y={130} text="3:00 PM · DESK" size={42} pop={t / 0.25} />
    {t > c4 - 0.1 && <MGChip x={540} y={1300} text="AGAIN." size={44} col={R} txt="#fff" pop={(t - c4 + 0.1) / 0.25} />}
    {t > c1 && t < c2 && <MGChip x={420} y={540} text="ROSA · 28" size={32} outline pop={(t - c1) / 0.25} />}</g>);
}
/* 2 — the test: YOU TOO? then pause icon; A = fight it now (Rosa wrestling the worry) vs B = book it later (the 5:30 box) */
function RWPick({ T, t, beats }) {
  const c1 = b(beats, 1, 0.5), c2 = b(beats, 2, 1.0), c4 = b(beats, 4, 2.0);
  return (<g><MGBg kind="navy" />
    {t < c1 + 0.2 && <g opacity={1 - SM(c1 - 0.1, c1 + 0.2, t)}><MGBust x={540} y={760} r={150} who="rosa" look={[0, 0]} brow="worried" mouth="o" bl={BL(T)} />
      <Worry x={820} y={520} s={0.8} k={t / 0.3} T={T} /><MGChip x={540} y={300} text="YOU TOO?" size={50} pop={t / 0.25} /></g>}
    <g transform={`translate(540 230) scale(${BK((t - c1) / 0.3) * (1 + 0.05 * osc(T, 0.8))})`}><rect x="-70" y="-80" width="48" height="160" rx="12" fill="#fff" /><rect x="22" y="-80" width="48" height="160" rx="12" fill="#fff" /></g>
    <Card x={280} y={780} w={420} h={600} edge="#8a8fa0" k={(t - c2 + 0.15) / 0.3}>
      <text x="-160" y="-210" fontFamily={BB} fontSize="90" fill="#8a8fa0">A</text>
      <Worry x={60} y={-120} s={0.7} T={T} ph={0.3} />
      <MGHead x={-40} y={60} r={95} who="rosa" look={[1, -0.3]} brow="angry" mouth="frown" bl={BL(T)} />
      <text x="0" y="235" textAnchor="middle" fontFamily={BB} fontSize="62" fill="#fff">FIGHT IT NOW</text></Card>
    <Card x={800} y={780} w={420} h={600} edge={A} k={(t - c4 + 0.15) / 0.3}>
      <text x="-160" y="-210" fontFamily={BB} fontSize="90" fill={A}>B</text>
      <SlotBox x={0} y={-90} s={0.75} />
      <MGHead x={0} y={95} r={80} who="rosa" look={[0, -0.4]} brow="up" mouth="smile" bl={BL(T, 0.4)} />
      <text x="0" y="235" textAnchor="middle" fontFamily={BB} fontSize="62" fill="#fff">BOOK IT LATER</text></Card>
    {t > c2 && <text x="540" y="800" textAnchor="middle" fontFamily={BB} fontSize="80" fill={A}>OR</text>}
    {t > c1 && <MGChip x={540} y={1250} text="PAUSE & PICK" size={46} pop={(t - c1) / 0.25} />}</g>);
}
/* 3 — snapback: Nia squints "DODGING?"; then card B slams in with a THE FIX stamp and Rosa grins */
function RWFix({ T, t, beats }) {
  const c1 = b(beats, 1, 0.5), c2 = b(beats, 2, 1.0), k = (t - c2 + 0.1) / 0.3;
  return (<g><MGBg kind="wall" c1="#3f5a6a" c2="#1d2a36" />
    <MGGlow x={540} y={760} r={560} col={A} a={0.35 * SM(c2, c2 + 0.4, t)} />
    {t < c2 + 0.1 && <g opacity={1 - SM(c2 - 0.05, c2 + 0.15, t)}>
      <MGBust x={540} y={780} r={160} who="nia" look={t > c1 ? [0.6, 0] : [0, 0]} brow={t > c1 ? 'angry' : 'flat'} mouth="flat" bl={BL(T)} />
      <MGChip x={540} y={400} text="DODGING?" size={52} col="#fff" pop={t / 0.25} />
      {t > c1 && <MGBubble x={800} y={560} text="JUST DEAL|WITH IT." size={38} k={(t - c1) / 0.3} />}</g>}
    {k > 0 && <g><Card x={540} y={720} w={640} h={560} edge={A} k={k}>
        <SlotBox x={0} y={-60} s={1} />
        <MGHead x={-200} y={150} r={80} who="rosa" look={[1, -0.3]} brow="up" mouth="grin" bl={BL(T)} />
        <MGHead x={200} y={150} r={80} who="nia" look={[-1, -0.3]} brow="up" mouth="o" bl={BL(T, 0.5)} /></Card>
      <g transform={`translate(560 1170) rotate(-8) scale(${BK((t - c2 - 0.25) / 0.25)})`} opacity={t > c2 + 0.25 ? 1 : 0}>
        <rect x="-220" y="-62" width="440" height="124" rx="16" fill="none" stroke={GREEN} strokeWidth="12" />
        <text x="0" y="34" textAnchor="middle" fontFamily={BB} fontSize="104" fill={GREEN}>THE FIX</text></g></g>}</g>);
}
/* 4 — the study: Penn State chip, a paper rises, three worried heads pop, then a clock with one highlighted slot gets ringed */
function RWStudy({ T, t, beats }) {
  const c2 = b(beats, 2, 1.2), c5 = b(beats, 5, 2.6);
  return (<g><MGBg kind="navy" />
    <MGChip x={540} y={150} text="PENN STATE STUDY · 1983" size={40} pop={t / 0.25} />
    <g transform={`translate(330 ${lp(1300, 640, EO((t - 0.05) / 0.5))}) rotate(-4)`}>
      <rect x="-230" y="-300" width="460" height="560" rx="18" fill="#f4efe4" stroke={K} strokeWidth="8" />
      <text x="0" y="-205" textAnchor="middle" fontFamily={BB} fontSize="76" fill={K}>STIMULUS</text>
      <text x="0" y="-130" textAnchor="middle" fontFamily={BB} fontSize="76" fill={R}>CONTROL</text>
      {[...Array(6)].map((_, i) => <rect key={i} x="-190" y={-80 + i * 46} width={380 - hsh(i + 9) * 120} height="18" rx="9" fill="#c9c0ae" />)}
      <text x="0" y="225" textAnchor="middle" fontFamily={OS} fontWeight="700" fontSize="26" fill="#6b6457">BEHAVIOUR RESEARCH & THERAPY</text></g>
    {[0, 1, 2].map((i) => <MGHead key={i} x={320 + i * 220} y={1180} r={70} who={extra(i + 3)} brow="worried" mouth="wave" look={[0, -0.6]} bl={BL(T, i * 0.4)} />).map((h, i) => <g key={i} transform={`translate(${320 + i * 220} 1180) scale(${BK((t - c2 - i * 0.12) / 0.3)}) translate(${-320 - i * 220} -1180)`} opacity={t > c2 + i * 0.12 ? 1 : 0}>{h}</g>)}
    {t > c2 && <MGChip x={540} y={1040} text="SELF-LABELLED WORRIERS" size={34} outline pop={(t - c2) / 0.25} />}
    <Clock x={790} y={600} r={170} h={5} m={30} k={(t - c5 + 0.3) / 0.3} slot={SM(c5, c5 + 0.4, t)} />
    {t > c5 + 0.2 && <MGRing cx={790} cy={600} rx={210} ry={210} p={(t - c5 - 0.2) / 0.4} rot={0} />}
    {t > c5 && <MGChip x={790} y={850} text="ONE SET TIME" size={40} pop={(t - c5) / 0.25} />}</g>);
}
/* 5 — the rule: noon; a worry pops up beside Rosa; she holds up a hand (NOT NOW); the worry drops into the 5:30 box and the lid shuts */
function RWWait({ T, t, beats }) {
  const c0 = b(beats, 0, 0), c2 = b(beats, 2, 1.0), c3 = b(beats, 3, 1.5);
  const into = EO((t - c3) / 0.5), lid = 1 - SM(c3 + 0.35, c3 + 0.6, t);
  return (<g><MGBg kind="room" />
    <MGChip x={540} y={130} text="12:00 PM" size={46} pop={t / 0.25} />
    <MGBust x={330} y={780} r={150} who="rosa" look={[1, -0.3]} brow={t > c2 ? 'flat' : 'worried'} mouth={t > c3 + 0.5 ? 'smile' : t > c2 ? 'flat' : 'o'} bl={BL(T)} />
    {t > c2 - 0.1 && <MGArm x1={420} y1={1300} x2={lp(470, 560, EO((t - c2 + 0.1) / 0.25))} y2={lp(1300, 820, EO((t - c2 + 0.1) / 0.25))} sleeve={ROSA_TOP} skin="#f2dccb" w={80} />}
    {t > c2 && t < c3 + 0.2 && <MGChip x={600} y={640} text="NOT NOW." size={44} col="#fff" pop={(t - c2) / 0.25} />}
    <SlotBox x={800} y={1150} k={(t - c2 - 0.1) / 0.3} open={t < c3 + 0.35 ? 1 : lid} s={0.9} />
    <Worry x={lp(800, 800, into)} y={lp(520, 1120, into)} s={lp(0.9, 0.2, into)} k={(t - c0 - 0.1) / 0.3} T={T} />
    {t > c3 + 0.6 && <MGChip x={800} y={960} text="SEE YOU AT 5:30" size={36} pop={(t - c3 - 0.6) / 0.25} />}</g>);
}
/* 6 — result: four weeks of calendar tick off; two worriers — with the slot their worry cloud shrinks, with no plan it stays */
function RWResult({ T, t, beats }) {
  const c0 = b(beats, 0, 0), c2 = b(beats, 2, 1.0), c3 = b(beats, 3, 1.7), shrink = SM(c2, c2 + 0.6, t);
  return (<g><MGBg kind="navy" />
    <g transform="translate(540 330)">{[...Array(28)].map((_, i) => { const x = -330 + (i % 7) * 110, y = -110 + Math.floor(i / 7) * 74, on = t > c0 + 0.1 + i * 0.025;
      return <g key={i}><rect x={x - 46} y={y - 30} width="92" height="60" rx="10" fill={on ? '#2f3a5e' : '#1e2440'} stroke="#3a4570" strokeWidth="4" />{on && <path d={`M${x - 18} ${y} L${x - 4} ${y + 14} L${x + 20} ${y - 14}`} stroke={A} strokeWidth="8" fill="none" strokeLinecap="round" />}</g>; })}</g>
    <MGChip x={540} y={130} text="4 WEEKS" size={46} pop={t / 0.25} />
    <Card x={290} y={960} w={440} h={520} edge={A} k={(t - c2 + 0.2) / 0.3}>
      <Worry x={0} y={-130} s={lp(0.95, 0.35, shrink)} T={T} calm={shrink} />
      <MGHead x={0} y={60} r={85} who="rosa" look={[0, -0.5]} brow={shrink > 0.6 ? 'up' : 'worried'} mouth={shrink > 0.6 ? 'smile' : 'wave'} bl={BL(T)} />
      <text x="0" y="205" textAnchor="middle" fontFamily={BB} fontSize="64" fill="#fff">WORRY SLOT</text></Card>
    <Card x={790} y={960} w={440} h={520} edge="#8a8fa0" k={(t - c3 + 0.15) / 0.3}>
      <Worry x={0} y={-130} s={0.95} T={T} ph={0.4} />
      <MGHead x={0} y={60} r={85} who={extra(5)} look={[0, -0.5]} brow="worried" mouth="wave" bl={BL(T, 0.6)} />
      <text x="0" y="205" textAnchor="middle" fontFamily={BB} fontSize="64" fill="#fff">NO PLAN</text></Card>
    {t > c2 + 0.4 && <MGChip x={290} y={1290} text="LESS WORRY ↓" size={38} pop={(t - c2 - 0.4) / 0.25} />}</g>);
}
/* 7 — payoff: 5:30, the box opens, the worry climbs out tiny; Rosa grins; Nia leans in from the door */
function RWSlot({ T, t, beats }) {
  const c1 = b(beats, 1, 0.6), c2 = b(beats, 2, 1.1), c3 = b(beats, 3, 1.6), tiny = SM(c3, c3 + 0.5, t);
  return (<g><MGBg kind="room" />
    <MGGlow x={540} y={760} r={700} col="#ffcf73" a={0.25 * SM(c1, c1 + 0.6, t)} />
    <Clock x={830} y={420} r={120} h={5} m={30} k={(t - c1 + 0.1) / 0.3} slot={1} />
    {t > c1 && <MGChip x={830} y={600} text="5:30 PM" size={42} pop={(t - c1) / 0.25} />}
    <MGPerson x={330} y={1330} s={3.0} who="rosa" look={[1, 0.2]} brow={tiny > 0.5 ? 'up' : 'flat'} mouth={tiny > 0.5 ? 'grin' : 'flat'} bl={BL(T)} />
    <SlotBox x={700} y={1180} k={1} open={SM(c2 - 0.1, c2 + 0.3, t)} s={0.85} />
    <Worry x={700} y={lp(1150, 960, EO((t - c2) / 0.4))} s={lp(0.7, 0.22, tiny)} k={(t - c2) / 0.3} T={T} calm={tiny} />
    {t > c3 + 0.2 && <MGChip x={700} y={830} text="FRIDAY (TINY)" size={34} col="#fff" pop={(t - c3 - 0.2) / 0.25} />}
    <MGHead x={lp(1180, 990, EO((t - 0.1) / 0.4))} y={840} r={70} who="nia" look={[-1, 0.2]} brow="up" mouth={tiny > 0.5 ? 'grin' : 'smile'} bl={BL(T, 0.5)} /></g>);
}
/* 8 — end: A or B; the ring lands on B; a paper plane flies to "the friend"; a worried friend pops up with ALL DAY */
function RWEnd({ T, t, beats }) {
  const c1 = b(beats, 1, 0.5), c3 = b(beats, 3, 1.4), fly = EO((t - c1 - 0.2) / 0.8);
  return (<g><MGBg kind="wall" c1="#3f5a6a" c2="#1d2a36" />
    <MGChip x={540} y={170} text="A OR B?" size={48} pop={t / 0.25} />
    <Card x={290} y={680} w={420} h={520} edge="#8a8fa0" k={(t - 0.1) / 0.3}>
      <Worry x={50} y={-110} s={0.6} T={T} /><MGHead x={-30} y={50} r={85} who="rosa" brow="angry" mouth="frown" bl={BL(T)} />
      <text x="0" y="210" textAnchor="middle" fontFamily={BB} fontSize="62" fill="#fff">A · FIGHT IT</text></Card>
    <Card x={790} y={680} w={420} h={520} edge={A} k={(t - 0.25) / 0.3}>
      <SlotBox x={0} y={-100} s={0.6} /><MGHead x={0} y={60} r={85} who="rosa" brow="up" mouth="grin" bl={BL(T, 0.4)} />
      <text x="0" y="210" textAnchor="middle" fontFamily={BB} fontSize="62" fill="#fff">B · LATER</text></Card>
    {t > c1 && <MGRing cx={790} cy={680} rx={250} ry={300} p={(t - c1) / 0.4} rot={0} />}
    <Plane p={fly} x0={790} y0={1000} x1={300} y1={1200} />
    {t > c3 - 0.2 && <g transform={`translate(270 1180) scale(${BK((t - c3 + 0.2) / 0.3)})`}><MGHead x={0} y={0} r={90} who="nia" look={[0.6, -0.4]} brow="worried" mouth="o" bl={BL(T, 0.2)} />
      <Worry x={150} y={-110} s={0.35} T={T} /><MGChip x={0} y={-150} text="ALL DAY" size={34} col={R} txt="#fff" pop={1} /></g>}</g>);
}

Object.assign(window, { RWDesk, RWPick, RWFix, RWStudy, RWWait, RWResult, RWSlot, RWEnd });
})();
