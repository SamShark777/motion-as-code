// art.jsx — "5 Signs You Think People Judge You Harder Than They Do" (Lila ep. 15, with Mae + The Doubt; retro modern
// illustration, signs-list). Savitsky, Epley & Gilovich 2001 (JPSP, "Do others judge us as harshly as we think?"): people
// who suffered a public mishap expected observers to judge them more harshly than the observers actually did.
// No invented study numbers on screen. Full 1080×1920 frames with retro-kit.jsx; captions at y ≈ 1540; keep faces/numbers
// out of 1420–1660.
(function () {
const { P, clamp: cl, lerp: lp, sm: SM, eo: EO, back: BK, osc, hsh } = RM;
const bt = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const ink = (w) => ({ stroke: P.blk, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round' });
const BEB = "'Bebas Neue', sans-serif";

// big round sign number with a hard shadow (top-left)
function SignNo({ n, t }) {
  return (<g transform={`translate(170 280) scale(${BK(t / 0.3)})`}><circle cx="10" cy="10" r="110" fill={P.blk} />
    <circle r="110" fill={P.yel} {...ink(8)} /><text x="0" y="55" textAnchor="middle" fontFamily={BEB} fontSize="170" fill={P.blk}>{n}</text></g>);
}
// a flip chart on an easel with a little bar chart
function Flip({ x, y, s = 1, blank = 0 }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <Ln2 x1={-150} y1={300} x2={-200} y2={620} /><Ln2 x1={150} y1={300} x2={200} y2={620} /><Ln2 x1={0} y1={300} x2={0} y2={640} />
    <rect x={-240 + 12} y={-300 + 12} width={480} height={600} fill={P.blk} /><rect x={-240} y={-300} width={480} height={600} fill={P.cream} {...ink(7)} />
    <rect x={-240} y={-300} width={480} height={50} fill={P.blue} {...ink(6)} />
    {blank < 1 && [0, 1, 2, 3].map((i) => <rect key={i} x={-170 + i * 90} y={180 - (80 + i * 60)} width={60} height={80 + i * 60} fill={i === 3 ? P.red : P.yel} {...ink(5)} opacity={1 - blank} />)}
    <Ln2 x1={-190} y1={180} x2={190} y2={180} /></g>);
}
function Ln2({ x1, y1, x2, y2, w = 10 }) { return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={P.blk} strokeWidth={w} strokeLinecap="round" />; }
// a cream card with a hard shadow
function Card({ x, y, w, h, col = P.cream, rot = 0, children }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot})`}><rect x={-w / 2 + 12} y={-h / 2 + 12} width={w} height={h} fill={P.blk} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={col} {...ink(7)} />{children}</g>);
}

/* 1 — hook: Lila at the flip chart, frozen mid-pitch; replay counter ticks up */
function RFFreeze({ T, t, beats }) {
  const c2 = bt(beats, 2, 1.0), n = 1 + Math.floor(SM(c2, c2 + 1.2, t) * 46);
  return (<g><RMBg kind="blue" />
    <Flip x={300} y={760} s={0.9} />
    <RMLila x={720} y={700} s={0.5} mouth="open" brow="up" lid={0} wide look={[0, 0]} stress />
    <RMChip x={540} y={170} text="MONDAY · 10:02 AM" size={44} pop={t / 0.25} />
    {t > c2 && <RMChip x={760} y={290} text={`REPLAY #${n}`} col={P.cream} size={44} pop={(t - c2) / 0.25} rot={0.04} />}
    {t < c2 && [0, 1, 2].map((i) => <text key={i} x={880 + i * 40} y={420 - i * 30} fontFamily={BEB} fontSize="80" fill={P.cream} opacity={0.4 + 0.6 * Math.abs(osc(T, 0.5, i * 0.2))}>.</text>)}</g>);
}
/* 2 — lean: 5 SIGNS title, The Doubt grins from the corner */
function RFFive({ T, t, beats }) {
  return (<g><RMBg kind="blue" />
    <RMTitle lines={[['5 SIGNS', P.yel, 260], ['YOU DO IT TOO', P.cream, 120]]} y={520} a={EO(t / 0.3)} />
    <RMDoubt x={540} y={1050} s={0.7} T={T} mood="sly" look={[0, 0.3]} /></g>);
}
/* 3 — snapback: the audience in her head (frowning) flips to the real audience (smiling) */
function RFKinder({ T, t, beats }) {
  const c2 = bt(beats, 2, 0.9), real = t > c2 - 0.1;
  const heads = [['arthur', 250], ['otto', 540], ['mae', 830]];
  return (<g><RMBg kind="redDark" />
    <RMChip x={540} y={190} text={real ? 'THE REAL ROOM' : 'THE ROOM IN HER HEAD'} col={real ? P.yel : P.cream} size={48} pop={real ? (t - c2 + 0.1) / 0.25 : t / 0.25} />
    {heads.map(([w, x], i) => <RMHuman key={w} who={w} x={x} y={800 + (i === 1 ? -40 : 0)} s={0.42} mouth={real ? 'smile' : 'frown'} brow={real ? 'up' : 'angry'} lid={real ? 0.25 : 0.55} look={[0, 0.2]} />)}
    {real && <RMBadge x={540} y={1280} r={80} k={(t - c2) / 0.3} />}</g>);
}
/* 4 — sign 1: the stumble on a loop, Lila in the middle */
function RFSign1({ T, t, beats }) {
  return (<g><RMBg kind="redDark" />
    <RMLoopRings T={T} text="THE STUMBLE" cx={540} cy={900} />
    <RMLila x={540} y={860} s={0.38} mouth="frown" brow="sad" lid={0.4} look={[0, 0]} body={false} />
    <SignNo n="1" t={t} />
    <RMChip x={780} y={1250} text="3 MONTHS AGO" size={44} pop={(t - bt(beats, 2, 0.8)) / 0.25} rot={0.03} /></g>);
}
/* 5 — sign 2: one tiny typo, three SORRY emails stacking up */
function RFSign2({ T, t, beats }) {
  const c3 = bt(beats, 3, 1.3);
  return (<g><RMBg kind="red" />
    <SignNo n="2" t={t} />
    {[0, 1, 2].map((i) => { const at = 0.2 + i * (c3 - 0.2) / 2, k = BK((t - at) / 0.3); if (k <= 0) return null;
      return (<g key={i} transform={`translate(${540 + (i - 1) * 40} ${760 + i * 150}) rotate(${(i - 1) * 4}) scale(${k})`}>
        <Card x={0} y={0} w={680} h={230}><text x="-300" y="-40" fontFamily={BEB} fontSize="48" fill={P.blue}>RE: RE: RE: REPORT</text>
          <text x="-300" y="40" fontFamily={BEB} fontSize="72" fill={P.red}>{['SO SORRY, TYPO!', 'SORRY AGAIN!!', 'ONE LAST SORRY'][i]}</text></Card></g>); })}
    <RMChip x={540} y={480} text="TYPO: 'TEH'" col={P.cream} size={44} pop={(t - 0.1) / 0.25} /></g>);
}
/* 6 — sign 3: a file with her face gets the WRITTEN OFF stamp */
function RFSign3({ T, t, beats }) {
  const c3 = bt(beats, 3, 1.4), k = SM(c3 - 0.15, c3 + 0.1, t);
  return (<g><RMBg kind="redDark" />
    <SignNo n="3" t={t} />
    <Card x={540} y={900} w={640} h={720} rot={-3}>
      <rect x="-320" y="-360" width="200" height="60" fill={P.yel} {...ink(6)} /><text x="-220" y="-318" textAnchor="middle" fontFamily={BEB} fontSize="44" fill={P.blk}>LILA</text>
      <RMLila x={0} y={-40} s={0.42} mouth="frown" brow="sad" lid={0.3} body={false} /></Card>
    {k > 0 && <g transform={`translate(560 1080) rotate(-14) scale(${lp(1.6, 1, k)})`} opacity={k}>
      <rect x="-300" y="-80" width="600" height="160" fill="none" stroke={P.red} strokeWidth="16" />
      <text x="0" y="50" textAnchor="middle" fontFamily={BEB} fontSize="140" letterSpacing="6" fill={P.red}>WRITTEN OFF</text></g>}</g>);
}
/* 7 — sign 4: rehearsing an apology to the mirror */
function RFSign4({ T, t, beats }) {
  return (<g><RMBg kind="blue" />
    <SignNo n="4" t={t} />
    <g transform="translate(700 860)"><ellipse rx="250" ry="340" fill={P.blk} transform="translate(14 14)" /><ellipse rx="250" ry="340" fill={P.cyan} opacity="0.35" {...ink(10)} />
      <RMLila x={0} y={-40} s={0.36} mouth={osc(T, 0.3) > 0 ? 'open' : 'flat'} brow="sad" lid={0.2} look={[-1, 0]} body={false} /></g>
    <RMLila x={250} y={980} s={0.4} mouth={osc(T, 0.3) > 0 ? 'open' : 'flat'} brow="sad" lid={0.2} look={[1, 0]} />
    <RMSpeech x={560} y={440} text="SO, ABOUT MONDAY…" size={70} k={(t - 0.4) / 0.3} col={P.yel} /></g>);
}
/* 8 — sign 5: carved in stone — THE FREEZE, FOREVER */
function RFSign5({ T, t, beats }) {
  const c3 = bt(beats, 3, 1.4);
  return (<g><RMBg kind="redDark" />
    <SignNo n="5" t={t} />
    <g transform={`translate(540 ${lp(1300, 880, EO((t - 0.1) / 0.5))})`}>
      <path d="M-300 380 L-300 -220 Q-300 -400 0 -400 Q300 -400 300 -220 L300 380 Z" fill={P.blk} transform="translate(14 14)" />
      <path d="M-300 380 L-300 -220 Q-300 -400 0 -400 Q300 -400 300 -220 L300 380 Z" fill="#9a8f86" {...ink(9)} />
      {[...Array(14)].map((_, i) => <circle key={i} cx={-260 + hsh(i + 3) * 520} cy={-330 + hsh(i + 30) * 680} r={3 + hsh(i + 9) * 5} fill={P.blk} opacity="0.35" />)}
      <text x="0" y="-190" textAnchor="middle" fontFamily={BEB} fontSize="80" fill={P.blk}>HERE LIES</text>
      <text x="0" y="-80" textAnchor="middle" fontFamily={BEB} fontSize="110" fill={P.blk}>THE FREEZE</text>
      {t > c3 && <text x="0" y="120" textAnchor="middle" fontFamily={BEB} fontSize="150" fill={P.red} transform={`scale(${BK((t - c3) / 0.3)})`}>FOREVER</text>}</g></g>);
}
/* 9 — the study: a lab card — PUBLIC SLIP-UPS · 2001 */
function RFStudy({ T, t, beats }) {
  const c3 = bt(beats, 3, 1.5);
  return (<g><RMBg kind="blue" />
    <RMChip x={540} y={200} text="SLIP-UP STUDY · 2001" size={44} pop={t / 0.25} />
    <RMGrid x={170} y={420} w={740} h={760} />
    <text x="540" y="520" textAnchor="middle" fontFamily={BEB} fontSize="80" fill={P.blue}>EXPERIMENT</text>
    <RMLila x={540} y={800} s={0.34} mouth="open" brow="up" lid={0} wide body={false} />
    {t > c3 && <g transform={`translate(540 1060) rotate(-4) scale(${BK((t - c3) / 0.3)})`}><rect x="-280" y="-60" width="560" height="120" fill={P.red} {...ink(6)} />
      <text x="0" y="36" textAnchor="middle" fontFamily={BEB} fontSize="96" fill={P.cream}>SLIP-UPS</text></g>}</g>);
}
/* 10 — result: the scale — EXPECTED (heavy, dark) vs ACTUAL (light, smiley) */
function RFScale({ T, t, beats }) {
  const c3 = bt(beats, 3, 1.4), tilt = lp(0, -0.28, SM(c3 - 0.3, c3 + 0.3, t));
  return (<g><RMBg kind="red" />
    <RMChip x={540} y={220} text="HOW HARSHLY WERE THEY JUDGED?" size={40} pop={t / 0.25} />
    <RMScale tilt={tilt}
      left={(x, y) => <g><RMSpiky x={x} y={y + 120} s={0.9} /><RMChip x={x} y={y + 330} text="EXPECTED" col={P.cream} size={40} /></g>}
      right={(x, y) => <g><RMBadge x={x} y={y + 140} r={80} k={SM(c3 - 0.3, c3, t) + 0.01} /><RMChip x={x} y={y + 330} text="ACTUAL" size={40} /></g>} />
    <text x="540" y="1760" textAnchor="middle" fontFamily={BEB} fontSize="34" letterSpacing="3" fill={P.cream} opacity="0.7">SCHEMATIC · NOT REAL VALUES</text></g>);
}
/* 11 — name it: macro eye — the slip in close-up in her pupil; then pull back: the whole pitch */
function RFCloseUp({ T, t, beats }) {
  const c3 = bt(beats, 3, 1.4), wide = SM(c3 - 0.2, c3 + 0.5, t);
  if (wide < 1) return (<g><g opacity={1 - wide}><RMEyeMacro open={1}>
      <g transform="translate(540 1000) scale(0.4)"><Flip x={-200} y={0} s={0.6} blank={1} /><RMLila x={150} y={-40} s={0.4} mouth="open" brow="up" lid={0} wide body={false} /></g></RMEyeMacro>
    <RMChip x={540} y={1300} text="YOU: THE SLIP, IN CLOSE-UP" size={40} pop={1} /></g>
    {wide > 0 && <g opacity={wide}><RFWhole T={T} /></g>}</g>);
  return <RFWhole T={T} />;
}
function RFWhole({ T }) {
  return (<g><RMBg kind="blue" />
    <RMChip x={540} y={220} text="THEM: THE WHOLE PITCH" size={44} pop={1} />
    {['GOOD IDEA', 'CLEAR CHART', 'ONE PAUSE', 'GREAT ENDING'].map((s, i) => <g key={i}><rect x={180} y={380 + i * 120} width="720" height="90" fill={i === 2 ? P.redD : P.cream} {...ink(6)} />
      <text x={540} y={445 + i * 120} textAnchor="middle" fontFamily={BEB} fontSize="64" letterSpacing="3" fill={i === 2 ? P.cream : P.blk}>{s}</text></g>)}
    <RMLila x={540} y={1080} s={0.34} mouth="smile" brow="up" lid={0.2} look={[0, -0.5]} body={false} /></g>);
}
/* 12 — payoff: Mae shrugs, "WHAT FREEZE?"; The Doubt shrinks to a pea on Lila's shoulder */
function RFWhatFreeze({ T, t, beats }) {
  const c3 = bt(beats, 3, 1.5), shrink = lp(0.32, 0.08, SM(c3 - 0.2, c3 + 0.4, t));
  return (<g><RMBg kind="blue" />
    <RMMae x={330} y={760} s={0.44} mouth={t < c3 ? 'open' : 'smile'} brow="up" lid={0.35} look={[1, 0]} />
    <RMLila x={790} y={820} s={0.4} mouth={t > c3 ? 'smile' : 'flat'} brow="up" lid={0.1} look={[-1, 0]} />
    <RMDoubt x={960} y={650} s={shrink} T={T} mood={shrink < 0.2 ? 'shocked' : 'worried'} look={[-0.5, 0]} />
    <RMSpeech x={420} y={360} text="WHAT FREEZE?" size={90} k={(t - bt(beats, 1, 0.6)) / 0.3} col={P.yel} /></g>);
}
/* 13 — end: the five-sign checklist */
function RFEndSigns({ T, t, beats }) {
  const signs = ['REPLAY OLD STUMBLES', 'TRIPLE APOLOGIES', "'I'M WRITTEN OFF'", 'REHEARSED SORRYS', 'FOREVER MEMORIES'];
  return (<g><RMBg kind="blue" />
    <RMChip x={540} y={200} text="HOW MANY DID YOU CHECK?" col={P.yel} size={48} pop={t / 0.25} />
    {signs.map((s, i) => { const at = 0.4 + i * 0.3, k = SM(at, at + 0.2, t);
      return (<g key={i}><rect x="150" y={350 + i * 150} width="90" height="90" fill={P.cream} {...ink(7)} />
        {k > 0 && <path d={`M165 ${395 + i * 150} l25 28 l45 -58`} fill="none" stroke={P.red} strokeWidth="14" strokeLinecap="round" opacity={k} />}
        <text x={280} y={420 + i * 150} fontFamily={BEB} fontSize="62" letterSpacing="3" fill={P.cream}>{s}</text></g>); })}
    <RMLila x={880} y={1220} s={0.2} mouth="smile" brow="up" lid={0.3} look={[-1, -0.5]} body={false} /></g>);
}

Object.assign(window, { RFFreeze, RFFive, RFKinder, RFSign1, RFSign2, RFSign3, RFSign4, RFSign5, RFStudy, RFScale, RFCloseUp, RFWhatFreeze, RFEndSigns });
})();
