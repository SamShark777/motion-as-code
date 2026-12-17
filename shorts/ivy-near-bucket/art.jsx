// art.jsx — "Near Bucket or Far Bucket? Pause and Pick" (Ivy ep. 15, experiment log; Finn as the friend; pattern: test).
// Rosenbaum, Gong & Potts 2014 (Psychological Science 25(7), Penn State, nine experiments): college students walking down an
// alley had to carry one of two buckets to the end; they overwhelmingly picked the bucket nearer the start, carrying it
// farther, saying they wanted to get the task done as soon as they could ("lighten their mental load"). No percentages are
// shown (the crowd in NBResult is illustrative). Panel 1080x608 only; >= 2 beat-driven events per panel.
(function () {
const { ACC: A, RED: R, INK: K, CREAM: C, NAVY: N, GREY: G, GREEN: GR, BLUE: BL, clamp: cl, eo: EO, osc: OS, beat: B, lerp: lp } = XL;
const blink = (T, ph = 0) => (((T + ph) % 3.4) > 3.26 ? 1 : 0);

/* a beach bucket with a handle and a letter */
function Bucket({ x, y, s = 1, col = R, label }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-46 -40 Q0 -110 46 -40" fill="none" stroke={K} strokeWidth="7" />
    <path d="M-58 -40 H58 L44 60 H-44 Z" fill={col} stroke={K} strokeWidth="7" strokeLinejoin="round" />
    <ellipse cx="0" cy="-40" rx="58" ry="14" fill="#7A1E22" stroke={K} strokeWidth="6" />
    {label && <XLText x={0} y={34} size={46} fill="#fff" anchor="middle">{label}</XLText>}
  </g>);
}
/* the alley: a long path in perspective-free side view, START and END markers */
function Alley({ t }) {
  return (<g><XLBg kind="wall" />
    <rect x="0" y="470" width="1080" height="138" fill="#5B647F" stroke={K} strokeWidth="7" />
    {[...Array(9)].map((_, i) => <rect key={i} x={40 + i * 120} y="530" width="70" height="14" rx="7" fill="#8E97B8" />)}
    <XLText x={90} y={600} size={22} fill={C} anchor="middle">START</XLText>
    <g transform="translate(1000 470)"><path d="M0 0 V-170" stroke={K} strokeWidth="8" /><path d="M0 -170 L70 -145 L0 -120 Z" fill={A} stroke={K} strokeWidth="6" /></g>
    <XLText x={1000} y={600} size={22} fill={C} anchor="middle">END</XLText></g>);
}

/* 1 — hook: the alley; BUCKET chip; bucket A pops next to Ivy, then bucket B near the flag */
function NBHook({ T, t, beats }) {
  const bk = B(beats, 1, 0.5), a = B(beats, 3, 1.5), b = B(beats, 5, 2.3);
  return (<g><Alley t={t} />
    <XLChar x={150} y={360} s={0.42} who="ivy" mood={t > b ? 'squint' : 'neutral'} look={t > b ? [16, 4] : [10, -4]} bl={blink(T)} />
    <XLPop t={t} at={bk}><XLChip x={540} y={80} text="CARRY ONE BUCKET" fill={A} col={K} size={30} /></XLPop>
    <XLPop t={t} at={a}><Bucket x={300} y={430} s={0.8} label="A" /></XLPop>
    <XLPop t={t} at={b}><Bucket x={870} y={430} s={0.8} col={BL} label="B" /></XLPop>
    <XLFade t={t} at={b + 0.2}><g><path d="M300 330 H870" stroke="#fff" strokeWidth="6" strokeDasharray="16 12" /><XLText x={585} y={315} size={24} fill="#fff" anchor="middle">SAME BUCKET · SAME FINISH</XLText></g></XLFade></g>);
}
/* 2 — pick: two cards, A NEAR YOU / B NEAR THE END; question marks pulse */
function NBPick({ T, t, beats }) {
  const pk = B(beats, 0, 0.1), a = B(beats, 1, 0.8), b = B(beats, 2, 1.2);
  const Card = ({ x, col, l, sub }) => (<g><XLCard x={x} y={110} w={380} h={420} /><Bucket x={x + 190} y={300} s={1.3} col={col} label={l} />
    <XLText x={x + 190} y={480} size={30} fill={K} anchor="middle">{sub}</XLText></g>);
  return (<g><XLBg kind="wallDark" />
    <XLPop t={t} at={pk}><XLChip x={540} y={60} text="PAUSE AND PICK" size={32} /></XLPop>
    <XLPop t={t} at={a}><Card x={70} col={R} l="A" sub="RIGHT BY YOU" /></XLPop>
    <XLPop t={t} at={b}><Card x={630} col={BL} l="B" sub="NEAR THE END" /></XLPop>
    {t > b + 0.3 && <g transform={`translate(540 330) scale(${1 + 0.1 * OS(T, 0.7)})`}><circle r="58" fill={A} stroke={K} strokeWidth="7" /><XLText x={0} y={22} size={64} fill={K} anchor="middle">?</XLText></g>}</g>);
}
/* 3 — snapback: Ivy lugs bucket A the whole way; a measuring line shows the long carry; THE LONG WAY stamp */
function NBTwist({ T, t, beats }) {
  const g = B(beats, 1, 0.4), w = B(beats, 2, 0.9), lg = B(beats, 3, 1.5), k = EO((t - w) / 1.6), x = lp(240, 640, k);
  return (<g><Alley t={t} />
    <XLChar x={x} y={360} s={0.42} who="ivy" mood={t > lg ? 'worried' : 'neutral'} sweat={t > lg} look={[16, 6]} bl={blink(T, 0.3)} />
    {t > g && <Bucket x={x + 110} y={440 + (t > w ? 6 * OS(T, 0.35) : 0)} s={0.7} label="A" />}
    {t < g && <Bucket x={300} y={430} s={0.8} label="A" />}
    <Bucket x={870} y={430} s={0.8} col={BL} label="B" />
    {t > w && <g><path d={`M300 250 H${x + 110}`} stroke={A} strokeWidth="10" strokeLinecap="round" /><path d="M300 225 V275" stroke={A} strokeWidth="10" strokeLinecap="round" /></g>}
    <XLPop t={t} at={lg}><XLStamp x={560} y={130} text="THE LONG WAY" size={54} rot={-6} /></XLPop></g>);
}
/* 4 — the study: CASE FILE; two beach buckets drop in; a row of students pops */
function NBStudy({ T, t, beats }) {
  const cf = B(beats, 0, 0.05), ps = B(beats, 1, 0.5), bu = B(beats, 2, 1.2), st = B(beats, 3, 1.7);
  return (<g><XLBg kind="wallDark" /><XLCard x={60} y={40} w={960} h={530} />
    <XLText x={90} y={95} size={26} fill={R}>CASE FILE · ROSENBAUM, GONG & POTTS</XLText><XLText x={990} y={95} size={22} fill={K} anchor="end">2014</XLText>
    <XLPop t={t} at={ps}><XLChip x={300} y={160} text="PENN STATE" fill={N} size={26} /></XLPop>
    <XLPop t={t} at={cf + 0.2}><XLChip x={720} y={160} text="9 EXPERIMENTS" fill={A} col={K} size={26} /></XLPop>
    <XLRise t={t} at={bu} dy={-200}><g><Bucket x={420} y={300} s={0.75} label="A" /><Bucket x={660} y={300} s={0.75} col={BL} label="B" /></g></XLRise>
    {[...Array(6)].map((_, i) => <XLPop key={i} t={t} at={st + i * 0.07}><XLAvatar x={200 + i * 136} y={470} r={46} /></XLPop>)}
    <XLFade t={t} at={st + 0.5}><XLText x={540} y={556} size={22} fill={K} anchor="middle">COLLEGE STUDENTS · ONE ALLEY · TWO BUCKETS</XLText></XLFade></g>);
}
/* 5 — the result: a crowd streams to bucket A; B sits alone; NEAR stamp */
function NBResult({ T, t, beats }) {
  const cr = B(beats, 0, 0.05), ar = B(beats, 2, 0.9), nr = B(beats, 4, 1.7);
  return (<g><XLBg kind="wall" />
    <Bucket x={330} y={300} s={1.2} label="A" /><Bucket x={830} y={300} s={1.2} col={BL} label="B" />
    {[...Array(8)].map((_, i) => { const bx = 120 + (i % 4) * 140, by = 470 + Math.floor(i / 4) * 0; const k = EO((t - ar - i * 0.05) / 0.5);
      return (<g key={i}><XLPop t={t} at={cr + i * 0.06}><XLAvatar x={bx + (i > 3 ? 70 : 0)} y={i > 3 ? 560 : 470} r={40} /></XLPop>
        {t > ar && <path d={`M${bx + (i > 3 ? 70 : 0)} ${(i > 3 ? 560 : 470) - 46} L${lp(bx + (i > 3 ? 70 : 0), 330, k * 0.7)} ${lp((i > 3 ? 560 : 470) - 46, 390, k * 0.7)}`} stroke={A} strokeWidth="6" strokeLinecap="round" />}</g>); })}
    <XLPop t={t} at={ar + 0.3}><XLChip x={830} y={480} text="ALMOST NOBODY" fill={N} size={26} /></XLPop>
    <XLPop t={t} at={nr}><XLStamp x={330} y={110} text="NEAR ONE" size={50} rot={-6} /></XLPop>
    <XLText x={1040} y={598} size={16} fill="#C9CEDF" anchor="end">ILLUSTRATIVE</XLText></g>);
}
/* 6 — the effect: Ivy's to-do card; the tiny task ticks itself; an OPEN TASK weight lifts off her head */
function NBName({ T, t, beats }) {
  const ch = B(beats, 1, 0.3), tk = B(beats, 2, 1.0), off = B(beats, 5, 1.9), k = EO((t - off) / 0.6);
  return (<g><XLBg kind="room" />
    <XLChar x={260} y={450} s={0.55} who="ivy" mood={t > off ? 'relief' : 'worried'} look={[14, -12]} bl={blink(T)} />
    <g transform={`translate(0 ${-220 * k})`} opacity={1 - k * 0.8}><rect x="170" y="250" width="180" height="90" rx="14" fill={G} stroke={K} strokeWidth="6" />
      <XLText x={260} y={306} size={24} fill="#fff" anchor="middle">OPEN TASK</XLText></g>
    <XLPop t={t} at={0.05}><g><XLCard x={560} y={70} w={430} h={360} /><XLText x={600} y={130} size={30} fill={K}>TO DO</XLText>
      {['PICK UP BUCKET', 'WALK', 'DROP IT'].map((s, i) => <g key={i}><rect x="600" y={170 + i * 80} width="44" height="44" rx="8" fill="#fff" stroke={K} strokeWidth="5" />
        {i === 0 && t > tk && <path d={`M608 ${192 + i * 80} l12 12 l20 -26`} fill="none" stroke={GR} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />}
        <XLText x={664} y={204 + i * 80} size={26} fill={K}>{s}</XLText></g>)}</g></XLPop>
    <XLPop t={t} at={ch}><XLChip x={775} y={520} text="PRE-CRASTINATION" fill={A} col={K} size={32} /></XLPop></g>);
}
/* 7 — reason: B's path is short (LESS WORK tick); then the open-loop ring pulses red in a thought cloud */
function NBPayoff({ T, t, beats }) {
  const lw = B(beats, 1, 0.4), br = B(beats, 2, 0.9), op = B(beats, 4, 1.8);
  return (<g><XLBg kind="wallDark" />
    <XLCard x={60} y={60} w={440} h={480} /><XLText x={280} y={120} size={30} fill={K} anchor="middle">CARRY DISTANCE</XLText>
    <Bucket x={130} y={220} s={0.5} label="A" /><rect x="180" y="200" width="290" height="40" rx="10" fill={R} stroke={K} strokeWidth="5" />
    <Bucket x={130} y={360} s={0.5} col={BL} label="B" /><rect x="180" y="340" width={lp(290, 70, EO((t - lw) / 0.5))} height="40" rx="10" fill={GR} stroke={K} strokeWidth="5" />
    <XLPop t={t} at={lw}><XLChip x={280} y={470} text="B = LESS WORK" fill={GR} col={K} size={28} /></XLPop>
    <XLPop t={t} at={br}><g><ellipse cx="790" cy="300" rx="230" ry="210" fill="#fff" stroke={K} strokeWidth="7" />
      <XLText x={790} y={170} size={28} fill={K} anchor="middle">YOUR BRAIN</XLText></g></XLPop>
    {t > op && <g transform={`translate(790 320) scale(${1 + 0.08 * OS(T, 0.5)})`}><path d="M60 -50 A80 80 0 1 1 20 -76" fill="none" stroke={R} strokeWidth="22" strokeLinecap="round" />
      <XLText x={0} y={14} size={30} fill={R} anchor="middle">OPEN</XLText></g>}</g>);
}
/* 8 — end: A OR B? card; dashed line to Finn's card; DOES IT NOW stamp */
function NBEnd({ T, t, beats }) {
  const sh = B(beats, 1, 0.6), ins = B(beats, 5, 2.4);
  return (<g><XLBg kind="wall" />
    <XLCard x={60} y={100} w={380} h={380} /><XLText x={250} y={180} size={44} fill={K} anchor="middle">A OR B?</XLText>
    <Bucket x={170} y={340} s={0.75} label="A" /><Bucket x={330} y={340} s={0.75} col={BL} label="B" />
    {t > sh && <g><path d={`M470 290 H${lp(470, 650, EO((t - sh) / 0.5))}`} stroke="#fff" strokeWidth="10" strokeDasharray="26 18" strokeDashoffset={-T * 60} />
      <path d="M650 260 L690 290 L650 320" stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" /></g>}
    <XLPop t={t} at={sh + 0.3}><g><XLCard x={710} y={80} w={300} h={420} /><XLChar x={860} y={250} s={0.4} who="finn" mood="squint" look={[-10, -4]} bl={blink(T, 0.4)} />
      <rect x="710" y="400" width="300" height="100" fill={C} /><path d="M710 400 H1010 V478 a22 22 0 0 1 -22 22 H732 a22 22 0 0 1 -22 -22 Z" fill={C} stroke={K} strokeWidth="7" />
      <XLText x={860} y={460} size={26} fill={K} anchor="middle">THAT FRIEND</XLText></g></XLPop>
    <XLPop t={t} at={ins}><XLStamp x={860} y={560} text="DOES IT NOW" size={30} rot={-5} /></XLPop></g>);
}

Object.assign(window, { NBHook, NBPick, NBTwist, NBStudy, NBResult, NBName, NBPayoff, NBEnd });
})();
