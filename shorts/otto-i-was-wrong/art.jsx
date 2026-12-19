// art.jsx — "Admitting a Mistake Doesn't Look Weak" (Otto ep. 18, with The Critic + Mae; retro modern illustration).
// Bruk, Scholl & Bless 2018 (JPSP 115(2), "Beautiful mess effect: Self-other differences in evaluation of showing vulnerability"):
// a series of studies (University of Mannheim) in which people rated their own displays of vulnerability (admitting a mistake,
// asking for help, confessing feelings) more negatively than observers rated them, and others' displays more positively. No numbers shown.
// Otto = the viewer's stand-in. Full 1080x1920 frames; captions at y ~1540, faces and numbers stay out of y 1420-1660.
// 8 lines / 79 words; every scene has >= 2 beat-driven events.
(function () {
const { P, clamp: cl, lerp: lp, eo: EO, back: BK, osc, hsh, pts, ink } = RM;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const BB = "'Bebas Neue', sans-serif";
const Tx = (x, y, s, fill, txt, anchor = 'middle') => <text x={x} y={y} textAnchor={anchor} fontFamily={BB} fontSize={s} letterSpacing="3" fill={fill}>{txt}</text>;

/* meeting-room screen with a bar chart; bad = index of the wrong bar (circled red when k > 0) */
const Screen = ({ x = 540, y = 330, k = 0, fix = 0 }) => (<g>
  <rect x={x - 330 + 12} y={y - 170 + 12} width={660} height={360} fill={P.blk} /><RMGrid x={x - 330} y={y - 170} w={660} h={360} />
  {[0.45, 0.6, 0.9, 0.7].map((v, i) => { const h = 260 * (i === 2 ? lp(v, 0.35, cl(fix)) : v); return <rect key={i} x={x - 260 + i * 140} y={y + 160 - h} width={90} height={h} fill={i === 2 ? P.red : P.blue} {...ink(5)} />; })}
  {k > 0 && <ellipse cx={x + 65} cy={y} rx={110} ry={150} fill="none" stroke={P.yel} strokeWidth="12" strokeDasharray={`${820 * cl(k)} 900`} />}
</g>);
/* table edge for meeting scenes */
const Table = ({ y = 1240 }) => (<g><rect x={-20} y={y} width={1120} height={50} fill={P.yel} {...ink(8)} /><rect x={-20} y={y + 50} width={1120} height={420} fill={P.blk} /></g>);
/* a small faceless colleague bust (back of the room) */
const Colleague = ({ x, y, s = 1, col = P.blue, hair = P.blk }) => (<g transform={`translate(${x} ${y}) scale(${s})`}>
  <path d={pts([[-150, 330], [-130, 170], [-60, 130], [60, 130], [130, 170], [150, 330]])} fill={col} {...ink(6)} />
  <ellipse cx={0} cy={20} rx={95} ry={115} fill={P.cream} {...ink(6)} /><path d="M-95 0 C-100 -110 100 -110 95 0 C60 -50 -60 -50 -95 0 Z" fill={hair} {...ink(5)} />
  {[-1, 1].map((sd) => <circle key={sd} cx={sd * 35} cy={25} r={9} fill={P.blk} />)}</g>);

/* 1 — hook: meeting; the chart; a yellow ring lands on the wrong bar on WRONG; Otto sweats; clock chip */
function OWHook({ T, t, beats }) {
  const w = b(beats, 1, 0.4), m = b(beats, 2, 0.9), sy = b(beats, 3, 1.3);
  return (<g><RMBg kind="red" />
    <RMChip x={540} y={110} text="10:00 · TEAM MEETING" size={42} pop={t / 0.25} />
    <Screen k={(t - w) / 0.4} />
    {t > w && <RMChip x={760} y={560} text="WRONG NUMBERS" col={P.cream} size={36} pop={(t - w - 0.1) / 0.25} rot={0.05} />}
    <RMOtto x={540} y={960} s={0.85} mouth={t > sy ? 'frown' : 'flat'} brow={t > m ? 'sad' : 'angry'} lid={0.3} look={t > m ? [0, 0.7] : [0.3, -0.8]} stress={t > m} />
    <Table y={1290} />
    {t > sy && [0, 1, 2].map((i) => <circle key={i} cx={720 + i * 26} cy={720 - ((T * 120 + i * 40) % 120)} r={10} fill={P.cyan} opacity={0.8} />)}</g>);
}
/* 2 — the fear: The Critic looms behind Otto; its hand points; YOU'LL LOOK WEAK speech on WEAK */
function OWPredict({ T, t, beats }) {
  const fr = b(beats, 1, 0.3), ad = b(beats, 2, 0.7), wk = b(beats, 4, 1.5);
  return (<g><RMBg kind="dark" />
    <RMBulb x={540} y={260} T={T} />
    {t > fr && <g transform={`translate(0 ${(1 - EO((t - fr) / 0.4)) * 300})`}><RMCritic x={760} y={760} s={0.62} mouth={t > wk ? 'grin' : 'flat'} lid={0.5} look={[-0.8, 0.3]} blink={0} /></g>}
    {t > ad && <RMHand x={480} y={140} s={0.7} rot={-0.35} press={cl((t - ad) / 0.3)} />}
    <RMOtto x={330} y={1000} s={0.72} mouth="frown" brow="sad" lid={0.5} look={[0.6, -0.4]} tear={t > wk ? t : null} stress />
    {t > wk && <RMSpeech x={560} y={520} text="YOU'LL LOOK WEAK" size={68} k={(t - wk) / 0.3} />}</g>);
}
/* 3 — snapback: the room — three colleagues; smiley badges pop on OTHER; THE OTHER WAY title */
function OWTwist({ T, t, beats }) {
  const r = b(beats, 0, 0.05), ow = b(beats, 2, 0.8), wy = b(beats, 3, 1.1);
  return (<g><RMBg kind="blue" />
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(0 ${(1 - EO((t - r - i * 0.1) / 0.35)) * 500})`}><Colleague x={220 + i * 320} y={880 + (i % 2) * 40} s={1.05} col={[P.red, P.yel, P.green][i]} hair={[P.blk, P.blue, P.redD][i]} /></g>)}
    {t > ow && [0, 1, 2].map((i) => <RMBadge key={i} x={220 + i * 320} y={700 + (i % 2) * 40 + 8 * osc(T, 0.8, i * 0.3)} r={64} k={(t - ow - i * 0.1) / 0.3} />)}
    {t > wy && <RMTitle lines={[['THE OTHER', P.cream, 150], ['WAY', P.yel, 210]]} y={170} a={cl((t - wy) / 0.2)} />}
    <Table y={1260} /></g>);
}
/* 4 — the study: BRUK, SCHOLL & BLESS chip; MANNHEIM; three vulnerability cards deal in; VULNERABILITY label */
function OWStudy({ T, t, beats }) {
  const mh = b(beats, 1, 0.4), st = b(beats, 2, 0.9), sh = b(beats, 3, 1.3), vu = b(beats, 4, 1.7);
  const cards = ['ADMIT A MISTAKE', 'ASK FOR HELP', 'SHOW YOUR FEELINGS'];
  return (<g><RMBg kind="redDark" />
    <RMChip x={540} y={140} text="BRUK, SCHOLL & BLESS · 2018" size={40} pop={t / 0.25} />
    {t > mh && <RMChip x={540} y={250} text="UNIVERSITY OF MANNHEIM" col={P.cream} size={34} pop={(t - mh) / 0.25} />}
    {t > st && cards.map((c, i) => { const k = EO((t - st - i * 0.15) / 0.4); return k <= 0 ? null : (<g key={i} transform={`translate(${lp(1300, 540, k)} ${520 + i * 230}) rotate(${(i - 1) * 4})`}>
      <rect x={-330 + 10} y={-85 + 10} width={660} height={170} fill={P.blk} /><rect x={-330} y={-85} width={660} height={170} fill={P.cream} {...ink(7)} />
      {Tx(0, 20, 54, P.blk, c)}</g>); })}
    {t > sh && <RMBulb x={900} y={420} T={T} />}
    {t > vu && <RMTitle lines={[['VULNERABILITY', P.yel, 108]]} y={1240} a={cl((t - vu) / 0.2)} />}</g>);
}
/* 5 — the result: the scale; a black spiky weight drops on MY ADMISSION (HARSHLY); a flower lands on THEIRS (KINDLY) */
function OWResult({ T, t, beats }) {
  const me = b(beats, 1, 0.4), hs = b(beats, 2, 0.8), th = b(beats, 3, 1.2), kd = b(beats, 4, 1.6);
  const tilt = lp(0, -0.12, EO((t - hs) / 0.4)) + lp(0, 0.04, EO((t - kd) / 0.4));
  return (<g><RMBg kind="red" />
    <RMTitle lines={[['HOW WE JUDGE', P.cream, 110]]} y={170} a={cl(t / 0.25)} />
    <g transform="translate(0 -180)"><RMScale tilt={tilt} left={(x, y) => (<g>{t > me && <RMChip x={x} y={y + 110} text="MINE" col={P.cream} size={40} pop={(t - me) / 0.25} />}
        {t > hs && <g transform={`translate(0 ${(1 - EO((t - hs) / 0.3)) * -500})`}><RMSpiky x={x} y={y - 60} s={0.9} /></g>}</g>)}
      right={(x, y) => (<g>{t > th && <RMChip x={x} y={y + 110} text="THEIRS" col={P.yel} size={40} pop={(t - th) / 0.25} />}
        {t > kd && <RMFlower x={x} y={y - 10} s={1.1 * BK((t - kd) / 0.35)} stem={60} />}</g>)} /></g>
    {t > hs && <RMChip x={260} y={1300} text="HARSH" col={P.cream} size={44} pop={(t - hs - 0.2) / 0.25} rot={-0.05} />}
    {t > kd && <RMChip x={820} y={1300} text="KIND" col={P.yel} size={44} pop={(t - kd - 0.2) / 0.25} rot={0.05} />}</g>);
}
/* 6 — the name: a messy black scribble blooms into flowers; BEAUTIFUL MESS EFFECT title; Otto peeks, surprised */
function OWName({ T, t, beats }) {
  const bm = b(beats, 1, 0.3), ef = b(beats, 2, 0.8);
  const scrib = [...Array(26)].map((_, i) => [540 + Math.cos(i * 2.3) * (120 + hsh(i) * 160), 860 + Math.sin(i * 1.7) * (100 + hsh(i + 9) * 130)]);
  return (<g><RMBg kind="blue" />
    <path d={pts(scrib, false)} fill="none" stroke={P.blk} strokeWidth="14" strokeLinejoin="round" opacity={t > bm ? 1 - 0.6 * cl((t - bm) / 0.5) : 1} />
    {t > bm && [0, 1, 2, 3, 4].map((i) => <RMFlower key={i} x={340 + i * 100} y={780 + (i % 2) * 140} s={0.9 * BK((t - bm - i * 0.08) / 0.35)} />)}
    <RMTitle lines={[['BEAUTIFUL', P.cream, 140], ['MESS', P.yel, 220]]} y={160} a={cl((t - bm) / 0.2)} />
    {t > ef && <RMChip x={540} y={600} text="EFFECT" col={P.cream} size={50} pop={(t - ef) / 0.25} />}
    <RMOtto x={540} y={1180} s={0.36} body={false} mouth={t > ef ? 'open' : 'flat'} brow="up" lid={0} wide look={[0, -1]} /></g>);
}
/* 7 — payoff: meeting again; I WAS WRONG speech; Mae nods with a smiley; The Critic shrinks and dozes on QUIET */
function OWPayoff({ T, t, beats }) {
  const sa = b(beats, 1, 0.3), mn = b(beats, 2, 0.6), cr = b(beats, 3, 1.0), q = b(beats, 4, 1.3), sh = 1 - 0.55 * EO((t - q) / 0.5);
  return (<g><RMBg kind="red" />
    <Screen y={300} fix={(t - sa) / 0.6} />
    {t > sa && <RMSpeech x={330} y={600} text="I WAS WRONG" size={76} col={P.yel} k={(t - sa) / 0.3} />}
    <RMOtto x={300} y={980} s={0.5} mouth={t > sa ? 'open' : 'flat'} brow="up" lid={0.2} look={[0.8, 0]} />
    <RMMae x={790} y={980 + (t > mn ? 10 * Math.max(0, osc(T, 0.5)) : 0)} s={0.5} mouth={t > mn ? 'smile' : 'flat'} brow="up" lid={0.3} look={[-0.8, 0]} />
    {t > mn && <RMBadge x={930} y={700} r={60} k={(t - mn) / 0.3} />}
    {t > cr && <g transform={`translate(560 1130) scale(${sh})`}><RMCritic x={0} y={0} s={0.45} body={false} mouth={t > q ? 'flat' : 'o'} sad={t > q} lid={t > q ? 1 : 0.5} blink={t > q ? 1 : 0} /></g>}
    {t > q + 0.2 && Tx(640, 1040, 60, P.cream, 'ZZZ')}
    <Table y={1290} /></g>);
}
/* 8 — end: ADMIT IT OR HIDE IT? title; Otto + Mae; dashed send line to a friend frozen behind a wall; I WAS WRONG chip */
function OWEnd({ T, t, beats }) {
  const sd = b(beats, 2, 0.6), fr = b(beats, 3, 0.9), wr = b(beats, 5, 1.6);
  return (<g><RMBg kind="dark" />
    <RMTitle lines={[['ADMIT IT', P.cream, 140], ['OR HIDE IT?', P.yel, 150]]} y={170} a={cl(t / 0.25)} />
    <RMOtto x={250} y={900} s={0.5} mouth="smile" brow="up" lid={0.2} look={[0.8, 0]} />
    {t > sd && <path d={`M440 880 H${lp(440, 640, EO((t - sd) / 0.5))}`} stroke={P.cream} strokeWidth="14" strokeDasharray="34 22" strokeDashoffset={-T * 80} />}
    {t > fr && <g><RMHuman who={{ skin: P.pink, skinD: P.pinkD, hair: 'flat', hairCol: P.redD, moustache: false, jacket: P.green }} x={830} y={900} s={0.5} mouth="flat" brow="angry" lid={0.5} look={[-0.6, 0]} />
      <rect x={640} y={560} width={30} height={560} fill={P.cream} {...ink(6)} /></g>}
    {t > wr && <RMChip x={800} y={1290} text="CAN'T SAY 'I WAS WRONG'" col={P.yel} size={36} pop={(t - wr) / 0.25} />}</g>);
}

Object.assign(window, { OWHook, OWPredict, OWTwist, OWStudy, OWResult, OWName, OWPayoff, OWEnd });
})();
