// art.jsx — "Asking for Help Makes You Look Smarter" (June ep. 10, with Nia; ted-MG motion graphics, pattern: test).
// Brooks, Gino & Schweitzer 2015 (Management Science, "Smart People Ask for (My) Advice"): people who asked for advice
// were seen as more competent than people who didn't, especially on hard tasks and when they asked the evaluator.
// No invented numbers on screen (bars are labelled SCHEMATIC). Full 1080×1920 frames with tedmg-kit.jsx; captions at
// y ≈ 1480 — faces and labels stay out of y 1370–1590.
(function () {
const { AMB: A, RED: R, INK: K, clamp: cl, lerp: lp, sm: SM, eo: EO, back: BK, blink: BL, osc, hsh, extra } = MG;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const BB = "'Bebas Neue', sans-serif", OS = "'Oswald', sans-serif";
const GOOD = '#5fbf7a', JUNE_TOP = '#5bb3b0', NIA_TOP = '#e8b33e';
const p2 = (n) => String(Math.max(0, Math.floor(n))).padStart(2, '0');

/* a desk with a laptop; the screen shows a stuck spreadsheet with a red error cell */
function Desk({ y = 1180, err = 1, T = 0, done = 0 }) {
  return (<g>
    <rect x="-40" y={y} width="1160" height="70" fill="#8a6a4a" stroke={K} strokeWidth="8" />
    <rect x="-40" y={y + 70} width="1160" height="400" fill="#5a4330" />
    <g transform={`translate(560 ${y})`}>
      <path d="M-260 0 L260 0 L300 30 L-300 30 Z" fill="#c9ccd6" stroke={K} strokeWidth="7" strokeLinejoin="round" />
      <rect x="-240" y="-330" width="480" height="320" rx="18" fill="#2a2f45" stroke={K} strokeWidth="8" />
      <rect x="-215" y="-305" width="430" height="270" rx="8" fill="#f4efe4" />
      {[...Array(5)].map((_, r) => [...Array(4)].map((_, c) => { const bad = r === 2 && c === 2;
        return <rect key={r + '-' + c} x={-200 + c * 102} y={-290 + r * 50} width="94" height="42" fill={bad ? (done > 0.5 ? GOOD : R) : '#fff'} stroke="#c9c0ae" strokeWidth="3" opacity={bad ? (done > 0.5 ? 1 : 0.6 + 0.4 * err * Math.abs(osc(T, 0.7))) : 1} />; }))}
      <text x={-200 + 2 * 102 + 47} y={-290 + 2 * 50 + 31} textAnchor="middle" fontFamily={BB} fontSize="30" fill="#fff">{done > 0.5 ? 'OK' : '#ERROR'}</text>
    </g></g>);
}
/* a raised hand (sleeve + palm) rising from the bottom; up 0..1 */
function Hand({ x, up = 1, sleeve = JUNE_TOP, skin = '#f2dccb' }) {
  const y2 = lp(1500, 760, EO(up));
  return (<g><MGArm x1={x - 60} y1={1980} x2={x} y2={y2} sleeve={sleeve} skin={skin} w={90} />
    {[-1, 0, 1].map((i) => <rect key={i} x={x - 22 + i * 26} y={y2 - 100} width="22" height="70" rx="11" fill={skin} stroke={K} strokeWidth="6" />)}</g>);
}
function Card({ x, y, w, h, col = '#232a44', edge = A, k = 1, children }) {
  return (<g transform={`translate(${x} ${y}) scale(${k})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx="30" fill={col} stroke={edge} strokeWidth="10" />{children}</g>);
}

/* 1 — hook: June stuck at the desk, the clock ticks past two hours, ASK? crossed out; Nia at the next desk */
function JADesk({ T, t, beats }) {
  const c0 = b(beats, 1, 0.6), c3 = b(beats, 2, 1.2), sec = 7186 + Math.min(t * 6, 14);
  return (<g><MGBg kind="room" />
    <MGPerson x={900} y={1170} s={2.6} who="nia" look={[0.6, 0]} brow="flat" mouth="smile" bl={BL(T, 0.4)} />
    <MGBust x={330} y={760} r={135} who="june" look={[0.8, 0.3]} brow="worried" mouth="wave" sweat={(T * 0.7) % 1} bl={BL(T)} />
    <Desk y={1150} T={T} />
    <MGChip x={540} y={140} text={`STUCK FOR ${Math.floor(sec / 3600)}:${p2((sec / 60) % 60)}:${p2(sec % 60)}`} size={42} pop={t / 0.25} />
    <g transform={`translate(760 430) scale(${BK((t - c0 - 0.15) / 0.3)})`}>
      <rect x="-120" y="-60" width="240" height="120" rx="60" fill="#fff" stroke={K} strokeWidth="7" />
      <text x="0" y="24" textAnchor="middle" fontFamily={BB} fontSize="74" fill={K}>ASK?</text>
      {t > c0 + 0.5 && <line x1="-110" y1="40" x2={lp(-110, 110, EO((t - c0 - 0.5) / 0.3))} y2={lp(40, -40, EO((t - c0 - 0.5) / 0.3))} stroke={R} strokeWidth="14" strokeLinecap="round" />}</g>
    {t > c3 && <MGRing cx={900} cy={900} rx={170} ry={300} p={(t - c3) / 0.4} />}
    {t > c3 && <MGChip x={900} y={560} text="ONE QUESTION AWAY" size={32} col={R} txt="#fff" pop={(t - c3) / 0.25} />}</g>);
}
/* 2 — lean: the hand creeps up, the thought bubble says CLUELESS, the hand drops */
function JAClueless({ T, t, beats }) {
  const c2 = b(beats, 2, 0.9), c4 = b(beats, 4, 1.7);
  const up = SM(c2 - 0.3, c2 + 0.2, t) * (1 - SM(c4, c4 + 0.4, t));
  return (<g><MGBg kind="navy" />
    <MGChip x={540} y={160} text="YOU, EVERY TIME" size={40} pop={t / 0.25} />
    <Hand x={820} up={up} />
    <MGBust x={420} y={860} r={150} who="june" look={[0, -0.6]} brow="worried" mouth="wave" sweat={(T * 0.8) % 1} bl={BL(T)} />
    <MGBubble x={420} y={600} text={"THEY'LL THINK|I'M CLUELESS"} k={(t - c4 + 0.3) / 0.3} size={50} /></g>);
}
/* 3 — snapback: Nia's view — June's raised hand earns a glowing SMART tag */
function JASmarter({ T, t, beats }) {
  const c1 = b(beats, 1, 0.6), c2 = b(beats, 4, 1.6), k = SM(c2 - 0.2, c2 + 0.3, t), gone = SM(c1 + 0.3, c1 + 0.6, t);
  return (<g><MGBg kind="wall" c1="#3f5a6a" c2="#1d2a36" />
    <MGGlow x={540} y={820} r={520} col={A} a={0.35 * k} />
    {gone < 1 && <g opacity={1 - gone}><rect x="80" y="1050" width="300" height="110" rx="24" fill="#2a2f45" stroke="#8a8fa0" strokeWidth="8" />
      <text x="230" y="1128" textAnchor="middle" fontFamily={BB} fontSize="70" fill="#fff">SILENT</text>
      {t > c1 && <g stroke={R} strokeWidth="16" strokeLinecap="round"><line x1="90" y1="1040" x2={lp(90, 370, EO((t - c1) / 0.2))} y2={lp(1040, 1170, EO((t - c1) / 0.2))} /></g>}</g>}
    <Hand x={760} up={SM(c1, c1 + 0.5, t)} />
    <MGBust x={500} y={860} r={170} who="june" look={[0.4, -0.4]} brow="up" mouth={k > 0.5 ? 'smile' : 'o'} bl={BL(T)} />
    <g transform={`translate(540 380) scale(${BK(k)})`}><rect x="-230" y="-80" width="460" height="160" rx="80" fill={A} stroke={K} strokeWidth="8" />
      <text x="0" y="40" textAnchor="middle" fontFamily={BB} fontSize="120" fill={K}>SMART ↑</text></g>
    {k > 0.5 && <MGRing cx={540} cy={380} rx={300} ry={130} p={(t - c2) / 0.4} />}</g>);
}
/* 4 — the test: pause icon, two cards — ASKS vs STAYS QUIET */
function JAPick({ T, t, beats }) {
  const c0 = b(beats, 2, 0.8), c2 = b(beats, 4, 1.6), c4 = b(beats, 6, 2.4);
  return (<g><MGBg kind="navy" />
    {t < c0 && <MGChip x={540} y={250} text="YOU, RIGHT NOW" size={44} pop={t / 0.25} />}
    <g transform={`translate(540 250) scale(${BK((t - c0) / 0.3) * (1 + 0.05 * osc(T, 0.8))})`}><rect x="-70" y="-80" width="48" height="160" rx="12" fill="#fff" /><rect x="22" y="-80" width="48" height="160" rx="12" fill="#fff" /></g>
    <Card x={280} y={820} w={420} h={620} edge={A} k={BK((t - c2 + 0.15) / 0.3)}>
      <MGHead x={0} y={-60} r={110} who="june" look={[0.3, -0.5]} brow="up" mouth="o" bl={BL(T)} />
      <rect x="90" y="-280" width="40" height="150" rx="20" fill="#f2dccb" stroke={K} strokeWidth="6" />
      <text x="0" y="230" textAnchor="middle" fontFamily={BB} fontSize="90" fill="#fff">ASKS</text></Card>
    <Card x={800} y={820} w={420} h={620} edge="#8a8fa0" k={BK((t - c4 + 0.15) / 0.3)}>
      <MGHead x={0} y={-60} r={110} who={extra(4)} look={[-0.3, 0.3]} brow="flat" mouth="flat" bl={BL(T, 0.5)} />
      <line x1="-40" y1="-10" x2="40" y2="-10" stroke={K} strokeWidth="10" strokeLinecap="round" />
      <text x="0" y="230" textAnchor="middle" fontFamily={BB} fontSize="80" fill="#fff">STAYS QUIET</text></Card>
    <text x="540" y="840" textAnchor="middle" fontFamily={BB} fontSize="80" fill={A}>OR</text>
    <MGChip x={540} y={1250} text="WHO LOOKS SMARTER?" size={44} pop={(t - 0.3) / 0.25} /></g>);
}
/* 5 — the study: a paper card, HARVARD + WHARTON · 2015 */
function JAStudy({ T, t, beats }) {
  const c2 = b(beats, 1, 0.8);
  return (<g><MGBg kind="navy" />
    <MGChip x={540} y={150} text="HARVARD + WHARTON · 2015" size={40} pop={t / 0.25} />
    <g transform={`translate(540 ${lp(1300, 720, EO((t - 0.1) / 0.5))}) rotate(-3)`}>
      <rect x="-330" y="-380" width="660" height="760" rx="18" fill="#f4efe4" stroke={K} strokeWidth="8" />
      <text x="0" y="-270" textAnchor="middle" fontFamily={BB} fontSize="74" fill={K}>SMART PEOPLE</text>
      <text x="0" y="-190" textAnchor="middle" fontFamily={BB} fontSize="74" fill={R}>ASK FOR (MY) ADVICE</text>
      {[...Array(7)].map((_, i) => <rect key={i} x="-270" y={-110 + i * 46} width={540 - hsh(i + 3) * 160} height="18" rx="9" fill="#c9c0ae" />)}
      <text x="0" y="300" textAnchor="middle" fontFamily={OS} fontWeight="700" fontSize="34" fill="#6b6457">MANAGEMENT SCIENCE</text></g>
    {t > c2 && <g transform={`translate(830 1120) rotate(-10) scale(${BK((t - c2) / 0.3)})`}><rect x="-150" y="-60" width="300" height="120" rx="14" fill="none" stroke={R} strokeWidth="10" />
      <text x="0" y="30" textAnchor="middle" fontFamily={BB} fontSize="80" fill={R}>TESTED</text></g>}</g>);
}
/* 6 — result: SEEN AS COMPETENT — asked vs didn't ask (schematic bars) */
function JACompetent({ T, t, beats }) {
  const c3 = b(beats, 2, 1.0), c4 = b(beats, 3, 1.6);
  const bar = (y, lab, v, col) => (<g><text x="150" y={y - 30} fontFamily={BB} fontSize="70" letterSpacing="3" fill="#fff">{lab}</text>
    <rect x="150" y={y} width="780" height="90" rx="45" fill="#2a2f45" stroke={K} strokeWidth="8" />
    <rect x="156" y={y + 6} width={Math.max(0, 768 * v)} height="78" rx="39" fill={col} /></g>);
  return (<g><MGBg kind="navy" />
    <MGChip x={540} y={160} text="SEEN AS COMPETENT" size={44} pop={t / 0.25} />
    {bar(420, 'ASKED FOR ADVICE', 0.8 * SM(0.2, 0.9, t), A)}
    {bar(700, "DIDN'T ASK", 0.55 * SM(0.4, 1.1, t), '#8a8fa0')}
    {t > c3 && <MGRing cx={430} cy={465} rx={330} ry={110} p={(t - c3) / 0.4} />}
    <text x="540" y="900" textAnchor="middle" fontFamily={OS} fontWeight="700" fontSize="28" fill="#fff" opacity="0.6">SCHEMATIC · NOT REAL VALUES</text>
    {t > c4 && <MGChip x={540} y={1060} text="EVEN MORE ON HARD TASKS" size={40} col={R} txt="#fff" pop={(t - c4) / 0.25} />}
    <MGBust x={540} y={1230} r={70} who="june" look={[0, -1]} brow="up" mouth={t > c3 ? "grin" : "o"} bl={BL(T)} /></g>);
}
/* 7 — hard tasks: an EASY / HARD switch flips, the boost arrow grows; then "ASKED ME" */
function JAHard({ T, t, beats }) {
  const c1 = b(beats, 1, 0.6), c4 = b(beats, 4, 2.0), k = SM(c1 - 0.2, c1 + 0.3, t);
  return (<g><MGBg kind="wall" c1="#5a3f8a" c2="#2a1b38" />
    <MGChip x={540} y={160} text="WHEN DOES IT HELP MOST?" size={40} pop={t / 0.25} />
    <g transform="translate(540 520)"><rect x="-360" y="-90" width="720" height="180" rx="90" fill="#232a44" stroke={K} strokeWidth="8" />
      <circle cx={lp(-270, 270, k)} cy="0" r="72" fill={k > 0.5 ? R : '#8a8fa0'} stroke={K} strokeWidth="7" />
      <text x="-200" y="26" textAnchor="middle" fontFamily={BB} fontSize="70" fill="#fff" opacity={1 - k * 0.7}>EASY</text>
      <text x="200" y="26" textAnchor="middle" fontFamily={BB} fontSize="70" fill={A} opacity={0.3 + k * 0.7}>HARD</text></g>
    <g transform={`translate(540 ${900 - 80 * k})`}><path d={`M0 ${-60 - 120 * k} L-90 ${40 - 120 * k} L-40 ${40 - 120 * k} L-40 120 L40 120 L40 ${40 - 120 * k} L90 ${40 - 120 * k} Z`} fill={A} stroke={K} strokeWidth="8" strokeLinejoin="round" /></g>
    {t > c4 - 0.4 && <MGBubble x={760} y={1070} text={'SHE CAME|TO ME'} k={(t - c4 + 0.4) / 0.3} size={44} />}
    <MGHead x={760} y={1190} r={105} who="nia" look={[-0.5, -0.4]} brow="up" mouth="smile" bl={BL(T, 0.3)} />
    <MGHead x={300} y={1190} r={105} who="june" look={[0.6, -0.2]} brow="up" mouth="o" bl={BL(T)} /></g>);
}
/* 8 — self-proof: someone asked YOU — a little crown, sparkles */
function JAYou({ T, t, beats }) {
  const c1 = b(beats, 1, 0.5), c3 = b(beats, 4, 1.8), k = SM(c3 - 0.2, c3 + 0.3, t);
  return (<g><MGBg kind="party" T={T} dim={0.4} />
    <MGBubble x={360} y={520} text={'CAN I ASK|YOUR ADVICE?'} k={(t - 0.3) / 0.3} size={48} />
    <MGBust x={620} y={900} r={160} who="nia" look={[-0.4, 0]} brow="up" mouth={k > 0.5 ? 'grin' : 'smile'} bl={BL(T, 0.3)} />
    <g transform={`translate(620 ${640 + osc(T, 1.6) * 6}) scale(${BK(k)})`}><path d="M-110 40 L-110 -50 L-55 0 L0 -70 L55 0 L110 -50 L110 40 Z" fill={A} stroke={K} strokeWidth="8" strokeLinejoin="round" /></g>
    {k > 0 && [0, 1, 2, 3, 4].map((i) => { const a = i * 1.26 + T * 0.6; return <text key={i} x={620 + Math.cos(a) * 300} y={860 + Math.sin(a) * 260} textAnchor="middle" fontFamily={BB} fontSize="64" fill={A} opacity={k * (0.5 + 0.5 * Math.abs(osc(T, 0.8, i * 0.2)))}>✦</text>; })}
    <MGChip x={540} y={160} text={t > c3 ? "REMEMBER THAT FEELING?" : "BEING ASKED = FLATTERED"} size={40} pop={t > c3 ? (t - c3) / 0.25 : (t - c1) / 0.25} /></g>);
}
/* 9 — payoff: June walks to Nia's desk, the error cell turns green, Nia: GOOD QUESTION */
function JAAsks({ T, t, beats }) {
  const c2 = b(beats, 2, 1.2), c3 = b(beats, 3, 1.6), walk = SM(0, c2 - 0.2, t);
  return (<g><MGBg kind="room" />
    <MGChip x={540} y={140} text={t > c2 ? 'DONE · 5 MIN' : 'ASKING…'} size={42} col={t > c2 ? GOOD : A} pop={1} />
    <MGPerson x={lp(60, 250, walk)} y={1330} s={3.4} who="june" walk={walk < 1 ? T * 9 : 0} look={[1, 0]} brow="up" mouth={t > c2 ? 'grin' : 'o'} bl={BL(T)} />
    <MGPerson x={860} y={1330} s={3.4} who="nia" look={[-1, 0]} brow="up" mouth="grin" bl={BL(T, 0.4)} />
    <Desk y={1150} T={T} err={0} done={t > c2 ? 1 : 0} />
    {t > c3 && <MGBubble x={800} y={560} text={'GOOD|QUESTION.'} k={(t - c3) / 0.3} size={58} />}</g>);
}
/* 10 — end: ASKER vs SILENT STRUGGLER — the ring lands on ASKER */
function JAEnd({ T, t, beats }) {
  const c1 = b(beats, 1, 0.5);
  return (<g><MGBg kind="wall" c1="#3f5a6a" c2="#1d2a36" />
    <MGChip x={540} y={170} text="WHICH ARE YOU?" size={44} pop={t / 0.25} />
    <Card x={290} y={720} w={420} h={560} edge={A} k={BK(cl((t - 0.2) / 0.3))}>
      <MGHead x={0} y={-60} r={105} who="june" look={[0.3, -0.4]} brow="up" mouth="grin" bl={BL(T)} />
      <rect x="85" y="-270" width="38" height="140" rx="19" fill="#f2dccb" stroke={K} strokeWidth="6" />
      <text x="0" y="200" textAnchor="middle" fontFamily={BB} fontSize="84" fill="#fff">ASKER</text></Card>
    <Card x={790} y={720} w={420} h={560} edge="#8a8fa0" k={BK(cl((t - 0.4) / 0.3))}>
      <MGHead x={0} y={-60} r={105} who="june" look={[0, 0.5]} brow="worried" mouth="wave" sweat={(T * 0.8) % 1} bl={BL(T, 0.4)} />
      <text x="0" y="170" textAnchor="middle" fontFamily={BB} fontSize="62" fill="#fff">SILENT</text>
      <text x="0" y="230" textAnchor="middle" fontFamily={BB} fontSize="62" fill="#fff">STRUGGLER</text></Card>
    {t > c1 && <MGRing cx={290} cy={720} rx={250} ry={320} p={(t - c1) / 0.4} rot={0} />}
    <MGBust x={540} y={1170} r={60} who="nia" look={[0, -1]} brow="up" mouth="smile" bl={BL(T, 0.3)} /></g>);
}

Object.assign(window, { JADesk, JAClueless, JASmarter, JAPick, JAStudy, JACompetent, JAHard, JAYou, JAAsks, JAEnd });
})();
