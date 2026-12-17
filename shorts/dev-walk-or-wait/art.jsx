// art.jsx — "Got 15 Minutes to Kill? Don't Sit Still" (Dev ep. 14, with Nia cameo; ted-MG motion graphics).
// Hsee, Yang & Wang 2010 (Psychological Science 21(7), "Idleness aversion and the need for justifiable busyness"): 98 students
// could drop a questionnaire off nearby and wait 15 minutes, or walk it to a far location (~15 min round trip). Same snack at
// both: 68% stayed idle; a different snack at the far place: most chose to walk. Busy students reported feeling happier.
// Dev = the viewer's stand-in. Full 1080x1920 frames; captions at y ~1480, faces and numbers kept out of y 1370-1600.
// 8 lines / 84 words; every scene has >= 2 beat-driven events.
(function () {
const { AMB: A, RED: R, INK: K, clamp: cl, lerp: lp, eo: EO, back: BK, blink: BL, osc, extra } = MG;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const T2 = (x, y, s, fill, txt, anchor = 'middle', font = "'Bebas Neue', sans-serif") => <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontSize={s} fill={fill}>{txt}</text>;
const OS = "'Oswald', sans-serif", GR = '#4fc27a', BLU = '#3f7fc4';

/* airport seat row */
const Seats = ({ x, y, s = 1, glow = 0 }) => (<g transform={`translate(${x} ${y}) scale(${s})`}>
  {glow > 0 && <MGGlow x={0} y={-40} r={260} col={A} a={0.5 * glow} />}
  {[-1, 0, 1].map((i) => <g key={i}><rect x={i * 130 - 58} y="-120" width="116" height="110" rx="18" fill={BLU} stroke={K} strokeWidth="8" />
    <rect x={i * 130 - 62} y="-20" width="124" height="44" rx="12" fill="#5a95d6" stroke={K} strokeWidth="8" /></g>)}
  <path d="M-180 24 V90 M180 24 V90" stroke={K} strokeWidth="10" /></g>);
/* cafe sign on a pole */
const Cafe = ({ x, y, s = 1 }) => (<g transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 0 V320" stroke={K} strokeWidth="12" />
  <rect x="-130" y="-90" width="260" height="110" rx="20" fill={R} stroke={K} strokeWidth="9" />{T2(0, -12, 76, '#fff', 'CAFE')}
  <g transform="translate(0 -170)"><path d="M-34 -30 H34 L28 34 H-28 Z" fill="#fff" stroke={K} strokeWidth="7" /><path d="M34 -14 q30 0 30 18 q0 18 -30 18" fill="none" stroke={K} strokeWidth="7" />
    {[-14, 6].map((dx) => <path key={dx} d={`M${dx} -44 q-10 -14 0 -28`} stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" />)}</g></g>);
/* coffee cup */
const Coffee = ({ x, y, s = 1 }) => (<g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-60 -70 H60 L48 80 H-48 Z" fill="#fff" stroke={K} strokeWidth="8" strokeLinejoin="round" />
  <rect x="-68" y="-96" width="136" height="30" rx="10" fill="#6e4224" stroke={K} strokeWidth="8" /><rect x="-56" y="-10" width="112" height="44" fill={A} stroke={K} strokeWidth="6" /></g>);
/* candy bar */
const Candy = ({ x, y, s = 1, col = '#7a3e1d' }) => (<g transform={`translate(${x} ${y}) scale(${s}) rotate(-8)`}><rect x="-110" y="-40" width="220" height="80" rx="12" fill={col} stroke={K} strokeWidth="8" />
  <rect x="-60" y="-40" width="120" height="80" fill={A} stroke={K} strokeWidth="6" />{T2(0, 14, 40, K, 'SNACK', 'middle', OS)}</g>);
/* questionnaire sheet */
const Form = ({ x, y, s = 1, rot = 0 }) => (<g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}><rect x="-70" y="-90" width="140" height="180" rx="10" fill="#f4efe4" stroke={K} strokeWidth="7" />
  {[0, 1, 2, 3].map((i) => <line key={i} x1="-44" y1={-50 + i * 34} x2="44" y2={-50 + i * 34} stroke="#9aa3bf" strokeWidth="7" strokeLinecap="round" />)}</g>);
/* gate window with a parked plane */
const Gate = ({ T }) => (<g><MGBg kind="wall" c1="#d9e4ef" c2="#b7c7da" />
  <rect x="60" y="260" width="960" height="560" rx="30" fill="#8fb8e8" stroke={K} strokeWidth="10" />
  <g transform={`translate(${540 + 6 * osc(T, 4)} 640)`}><path d="M-380 0 Q-380 -60 -300 -60 H300 Q380 -60 400 0 Q380 40 300 40 H-300 Q-380 40 -380 0 Z" fill="#f7f5f0" stroke={K} strokeWidth="8" />
    <path d="M-60 0 L-200 150 H-120 L60 0 Z" fill="#d8dde6" stroke={K} strokeWidth="8" /><path d="M260 -60 L330 -190 H380 L360 -60 Z" fill={R} stroke={K} strokeWidth="8" />
    {[...Array(8)].map((_, i) => <circle key={i} cx={-240 + i * 62} cy="-18" r="13" fill="#5a95d6" stroke={K} strokeWidth="4" />)}</g>
  <rect x="0" y="1180" width="1080" height="740" fill="#c9b79c" /><line x1="0" y1="1180" x2="1080" y2="1180" stroke={K} strokeWidth="8" /></g>);

/* 1 — hook: the gate; a 15:00 chip; seats pop on SIT; the far cafe sign and a dotted path on CAFE; Dev in the middle */
function IAHook({ T, t, beats }) {
  const fm = b(beats, 1, 0.3), st = b(beats, 3, 1.2), wk = b(beats, 4, 1.5), cf = b(beats, 6, 1.9);
  return (<g><Gate T={T} />
    {t > fm && <MGChip x={540} y={170} text="BOARDING IN 15:00" size={50} pop={(t - fm) / 0.25} />}
    {t > st && <Seats x={230} y={1180} s={BK((t - st) / 0.35) * 0.9} glow={0} />}
    {t > cf && <Cafe x={900} y={880} s={0.9 * BK((t - cf) / 0.35)} />}
    {t > wk && <path d={`M600 1290 Q760 1260 ${lp(600, 900, EO((t - wk) / 0.6))} 1210`} fill="none" stroke={A} strokeWidth="12" strokeDasharray="26 20" strokeLinecap="round" />}
    <MGPerson x={540} y={1340} s={3} who="dev" look={t > cf ? [0.8, -0.2] : t > st ? [-0.8, 0.2] : [0, 0]} mouth="flat" brow={t > cf ? 'up' : 'flat'} bl={BL(T)} /></g>);
}
/* 2 — prediction: Dev bust, smug; the seats glow COMFY; a walking shoe gets crossed out on NOTHING */
function IAPredict({ T, t, beats }) {
  const sw = b(beats, 0, 0.1), wy = b(beats, 1, 0.6), no = b(beats, 2, 1.0);
  return (<g><MGBg kind="wall" c1="#cfe0d8" c2="#a9c4b8" />
    <Seats x={300} y={600} s={1.1} glow={EO((t - sw) / 0.4)} />
    {t > sw && <MGChip x={300} y={320} text="COMFY" size={50} pop={(t - sw) / 0.25} />}
    {t > wy && <g transform={`translate(800 520) scale(${BK((t - wy) / 0.3)})`}><path d="M-110 20 Q-110 -60 -40 -60 L-10 -20 L90 0 Q130 10 130 50 V70 H-110 Z" fill="#f7f5f0" stroke={K} strokeWidth="9" strokeLinejoin="round" />
      <rect x="-114" y="60" width="248" height="28" rx="10" fill={R} stroke={K} strokeWidth="8" />
      {t > no && <line x1="-150" y1="-110" x2={lp(-150, 160, EO((t - no) / 0.3))} y2={lp(-110, 130, EO((t - no) / 0.3))} stroke={R} strokeWidth="22" strokeLinecap="round" />}</g>}
    {t > no && <MGChip x={800} y={760} text="POINTLESS" col={R} txt="#fff" size={44} pop={(t - no) / 0.25} />}
    <MGBust x={540} y={1180} r={140} who="dev" look={[-0.6, -0.2]} mouth={t > no ? 'smile' : 'flat'} brow="flat" bl={BL(T)} /></g>);
}
/* 3 — snapback: two figures — one slumped by the seats, one walking with a grin; HAPPIER title; ring on the walker */
function IATwist({ T, t, beats }) {
  const wl = b(beats, 1, 0.3), hp = b(beats, 3, 1.0);
  return (<g><MGBg kind="navy" T={T} />
    <Seats x={300} y={1180} s={0.8} />
    <MGPerson x={300} y={1300} s={2.6} who={extra(4)} look={[0, 0.5]} mouth={t > hp ? 'frown' : 'flat'} brow="flat" bl={BL(T, 0.3)} />
    {t > wl && <MGPerson x={lp(700, 820, EO((t - wl) / 1.4))} y={1300} s={2.6} who="dev" walk={T * 9} look={[0.6, 0]} mouth={t > hp ? 'grin' : 'smile'} brow="up" bl={BL(T)} />}
    {t > hp && <MGTitle lines={[['HAPPIER', A, 190]]} y={300} a={cl((t - hp) / 0.2)} />}
    {t > hp && <MGRing cx={790} cy={1040} rx={190} ry={330} p={(t - hp) / 0.5} rot={-6} />}
    {t > wl && T2(300, 760, 50, '#9aa3bf', 'SAT', 'middle', OS)}{t > wl && T2(790, 640, 50, '#fff', 'WALKED', 'middle', OS)}</g>);
}
/* 4 — the study: HSEE, YANG & WANG; 98 counter; 15:00; WAIT seat vs a form travelling FAR on FORM */
function IAStudy({ T, t, beats }) {
  const st = b(beats, 1, 0.4), mn = b(beats, 2, 0.9), wt = b(beats, 3, 1.4), wk = b(beats, 4, 1.7), fm = b(beats, 5, 2.0), n = Math.round(98 * EO((t - st) / 0.6));
  return (<g><MGBg kind="dark" T={T} />
    <MGChip x={540} y={150} text="HSEE, YANG & WANG · 2010" size={40} pop={t / 0.25} />
    {t > st && <g>{T2(330, 470, 220, A, `${n}`)}{T2(330, 540, 50, '#fff', 'STUDENTS', 'middle', OS)}</g>}
    {t > mn && <g transform={`translate(780 400) scale(${BK((t - mn) / 0.3)})`}><circle r="120" fill="#f4efe4" stroke={K} strokeWidth="10" /><line x1="0" y1="0" x2={70 * Math.sin(T * 2)} y2={-70 * Math.cos(T * 2)} stroke={K} strokeWidth="10" strokeLinecap="round" />
      {T2(0, 190, 60, '#fff', '15 MIN')}</g>}
    {t > wt && <g><Seats x={250} y={1080} s={0.7 * BK((t - wt) / 0.3)} />{T2(250, 1200, 54, '#fff', 'WAIT NEARBY', 'middle', OS)}</g>}
    {t > wk && <path d={`M450 1000 H${lp(450, 940, EO((t - wk) / 0.6))}`} stroke={A} strokeWidth="12" strokeDasharray="26 20" strokeLinecap="round" />}
    {t > fm && <Form x={lp(500, 900, EO((t - fm) / 0.8))} y={900} s={0.9} rot={8 * osc(T, 0.5)} />}
    {t > fm && T2(840, 1200, 54, A, 'WALK IT FAR', 'middle', OS)}</g>);
}
/* 5 — the result: same snack at both ends; 68% big number by the seats on SAT; walker head smiles on BETTER */
function IAResult({ T, t, beats }) {
  const sn = b(beats, 0, 0.1), pc = b(beats, 2, 0.8), sa = b(beats, 3, 1.2), wf = b(beats, 4, 1.5);
  return (<g><MGBg kind="navy" T={T} />
    {t > sn && <g><Candy x={280} y={260} s={1.5 * BK((t - sn) / 0.3)} /><Candy x={800} y={260} s={1.5 * BK((t - sn - 0.15) / 0.3)} />
      {T2(540, 400, 50, '#fff', 'SAME SNACK BOTH WAYS', 'middle', OS)}</g>}
    {t > pc && <g>{T2(330, 780, 240, A, '68%')}{T2(330, 860, 50, '#fff', 'STAYED IDLE', 'middle', OS)}</g>}
    {t > sa && <Seats x={330} y={1200} s={1.1 * BK((t - sa) / 0.3)} />}
    {t > wf && <g><MGHead x={810} y={760} r={120} who="dev" look={[-0.3, 0]} mouth="grin" brow="up" bl={BL(T)} />
      <MGChip x={810} y={980} text="WALKERS: HAPPIER" col={GR} size={40} pop={(t - wf) / 0.25} /></g>}</g>);
}
/* 6 — the name: spotlight on a restless Dev; IDLENESS AVERSION title; DOING NOTHING = UGH then NEED A REASON chips */
function IAName({ T, t, beats }) {
  const av = b(beats, 1, 0.4), dn = b(beats, 3, 1.2), rs = b(beats, 5, 1.9);
  return (<g><MGBg kind="stage" T={T} />
    <MGSpot x={540} yTop={-40} yBot={1330} wTop={160} wBot={760} a={0.42} />
    {t > av && <MGTitle lines={[['IDLENESS', '#fff', 140], ['AVERSION', A, 170]]} y={200} a={cl((t - av) / 0.25)} />}
    <MGPerson x={540 + (t > dn ? 6 * osc(T, 0.18) : 0)} y={1330} s={3.1} who="dev" look={[0.4, -0.4]} mouth={t > dn ? 'wave' : 'flat'} brow={t > dn ? 'worried' : 'flat'} bl={BL(T, 0.2)} />
    {t > dn && <MGChip x={290} y={640} text="DOING NOTHING = UGH" size={36} pop={(t - dn) / 0.25} />}
    {t > rs && <MGChip x={790} y={790} text="NEED A REASON" col={R} txt="#fff" size={40} pop={(t - rs) / 0.25} />}</g>);
}
/* 7 — payoff: Dev walks toward the cafe; a coffee pops on COFFEE; Nia waves from the counter on WALKS */
function IAPayoff({ T, t, beats }) {
  const g = b(beats, 1, 0.4), cf = b(beats, 2, 0.9), wk = b(beats, 3, 1.4), x = lp(220, 470, EO((t - wk) / 1.2));
  return (<g><Gate T={T} />
    <Cafe x={880} y={880} s={0.9} />
    {t > g && <MGChip x={540} y={170} text="REASON: BETTER COFFEE" size={46} pop={(t - g) / 0.25} />}
    {t > cf && <Coffee x={200} y={480} s={BK((t - cf) / 0.3)} />}
    <MGPerson x={x} y={1340} s={3} who="dev" walk={t > wk ? T * 9 : 0} look={[0.8, -0.2]} mouth={t > wk ? 'grin' : 'smile'} brow="up" bl={BL(T)} />
    {t > wk && <MGPerson x={740} y={1340} s={2.6} who="nia" look={[-0.8, 0]} mouth="smile" brow="up" bl={BL(T, 0.5)} />}
    {t > wk + 0.3 && <MGBubble x={740} y={880} text="DEV!" k={EO((t - wk - 0.3) / 0.3)} size={44} />}</g>);
}
/* 8 — end: SIT OR WALK? title; Dev's head, dashed share line to a friend glued to a seat; JUST SITS chip */
function IAEnd({ T, t, beats }) {
  const sd = b(beats, 1, 0.4), js = b(beats, 3, 1.2);
  return (<g><MGBg kind="dark" T={T} />
    <MGTitle lines={[['SIT OR', '#fff', 150], ['WALK?', A, 200]]} y={220} a={cl(t / 0.25)} />
    <MGHead x={220} y={900} r={90} who="dev" look={[1, 0]} mouth="smile" brow="up" bl={BL(T)} />
    {t > sd && <path d={`M330 900 H${lp(330, 620, EO((t - sd) / 0.5))}`} stroke="#fff" strokeWidth="14" strokeDasharray="34 22" strokeDashoffset={-T * 80} />}
    {t > sd + 0.3 && <g><Seats x={830} y={1200} s={0.8} /><MGHead x={830} y={1000} r={100} who={extra(12)} look={[-0.6, 0.3]} mouth="flat" bl={BL(T, 0.5)} /></g>}
    {t > js && <MGChip x={830} y={1290} text="JUST SITS" col={R} txt="#fff" size={44} pop={(t - js) / 0.25} />}</g>);
}

Object.assign(window, { IAHook, IAPredict, IATwist, IAStudy, IAResult, IAName, IAPayoff, IAEnd });
})();
