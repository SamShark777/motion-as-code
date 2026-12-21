// art.jsx — "Why It Stings When a Stranger Looks Right Through You" (Mae ep. 20, with The Doubt; retro modern illustration).
// Wesselmann, Cardoso, Slater & Williams 2012 (Psychological Science 23(2), 166-168, "To be looked at as though air"): on a campus
// path a research assistant passed strangers with eye contact, eye contact + smile, or a look toward them that never met their eyes;
// another researcher then asked how disconnected they felt (1-5). Eye contact (with or without a smile) → less disconnected than
// being looked through (Florida Tech Psychology Science Minute #307; BPS Research Digest 2016). No numbers shown.
// Mae = the viewer's stand-in. Full 1080x1920 frames; captions at y ~1540, faces and numbers stay out of y 1420-1660.
// 9 lines; every scene has >= 2 beat-driven events.
(function () {
const { P, clamp: cl, lerp: lp, eo: EO, back: BK, osc, hsh, pts, ink } = RM;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const BB = "'Bebas Neue', sans-serif";
const Tx = (x, y, s, fill, txt, anchor = 'middle') => <text x={x} y={y} textAnchor={anchor} fontFamily={BB} fontSize={s} letterSpacing="3" fill={fill}>{txt}</text>;
const STR = { skin: P.pink, skinD: P.pinkD, hair: 'flat', hairCol: P.blk, moustache: false, jacket: P.redD };
const STR2 = { skin: P.cream, skinD: '#D9C2A0', hair: 'curly', hairCol: P.redD, moustache: false, jacket: P.blue };

/* campus path receding to the top, with lamp posts */
const Path = () => (<g><RMBg kind="blue" />
  <path d={pts([[380, 300], [700, 300], [1080, 1920], [0, 1920]])} fill={P.cream} {...ink(8)} />
  {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={540} y1={360 + i * 260} x2={540} y2={460 + i * 300} stroke={P.yel} strokeWidth={10 + i * 4} strokeLinecap="round" />)}
  {[[150, 700], [930, 700]].map(([x, y]) => <g key={x}><rect x={x - 10} y={y - 420} width={20} height={420} fill={P.blk} /><circle cx={x} cy={y - 430} r={40} fill={P.yel} {...ink(6)} /></g>)}</g>);
/* sight line (dashed) from a to b with an arrow head */
const Sight = ({ x1, y1, x2, y2, p = 1, col = P.yel }) => { const x = lp(x1, x2, cl(p)), y = lp(y1, y2, cl(p)), a = Math.atan2(y2 - y1, x2 - x1);
  return p <= 0 ? null : (<g><line x1={x1} y1={y1} x2={x} y2={y} stroke={col} strokeWidth="12" strokeDasharray="30 20" strokeLinecap="round" />
    <path transform={`translate(${x} ${y}) rotate(${a * 180 / Math.PI})`} d="M0 0 L-40 -24 L-40 24 Z" fill={col} {...ink(4)} /></g>); };
/* simple eye icon */
const Eye = ({ x, y, s = 1, shut = 0, smile = false }) => (<g transform={`translate(${x} ${y}) scale(${s})`}>
  <path d="M-120 0 Q0 -100 120 0 Q0 100 -120 0 Z" fill={P.cream} {...ink(8)} /><circle r={44} fill={P.blk} /><circle cx={14} cy={-14} r={12} fill={P.cream} />
  {smile && <path d="M-80 120 Q0 180 80 120" fill="none" {...ink(10)} />}</g>);

/* 1 — hook: the path; Mae near, stranger walking up; his sight line passes straight through her on THROUGH; she fades a little */
function MLHook({ T, t, beats }) {
  const st = b(beats, 1, 0.4), lk = b(beats, 2, 0.8), th = b(beats, 3, 1.1);
  const fade = t > th ? 1 - 0.45 * EO((t - th) / 0.4) : 1;
  return (<g><Path />
    <RMChip x={540} y={140} text="8:40 AM · CAMPUS" size={42} pop={t / 0.25} />
    {t > st && <g transform={`translate(0 ${(1 - EO((t - st) / 0.4)) * 200})`}><RMHuman who={STR} x={790} y={640} s={0.4} mouth="flat" brow="flat" lid={0.6} look={[-0.9, 0]} /></g>}
    <g opacity={fade}><RMMae x={330} y={1060} s={0.55} mouth={t > th ? 'frown' : 'flat'} brow={t > th ? 'sad' : 'flat'} lid={0.3} look={t > st ? [0.8, -0.4] : [0, 0]} /></g>
    {t > lk && <Sight x1={720} y1={620} x2={60} y2={1000} p={(t - lk) / 0.45} />}
    {t > th && <RMChip x={330} y={690} text="?" col={P.cream} size={60} pop={(t - th) / 0.25} />}</g>);
}
/* 2 — prediction: Mae shrugs (NO BIG DEAL speech); a feather floats down on STRANGER; The Doubt peeks in on RIGHT? */
function MLPredict({ T, t, beats }) {
  const sh = b(beats, 0, 0.05), sg = b(beats, 2, 0.7), rt = b(beats, 4, 1.4);
  const fy = lp(-100, 900, EO((t - sg) / 1.2));
  return (<g><RMBg kind="red" />
    <RMMae x={540} y={1030} s={0.6} mouth="smile" brow="up" lid={0.4} look={[0.4, -0.5]} />
    {t > sh && <RMSpeech x={540} y={380} text="NO BIG DEAL" size={80} col={P.yel} k={(t - sh) / 0.3} />}
    {t > sg && <g transform={`translate(${800 + 60 * osc(T, 1.4)} ${fy}) rotate(${30 * osc(T, 1.4)})`}><path d="M0 -110 Q60 -20 0 110 Q-60 -20 0 -110 Z" fill={P.cream} {...ink(6)} /><line x1={0} y1={-110} x2={0} y2={150} {...ink(6)} /></g>}
    {t > sg && <RMChip x={800} y={180} text="JUST A STRANGER" col={P.cream} size={40} pop={(t - sg) / 0.25} rot={0.05} />}
    {t > rt && <g transform={`translate(${lp(1300, 900, EO((t - rt) / 0.4))} 1100)`}><RMDoubt x={0} y={0} s={0.42} T={T} mood="sly" look={[-0.8, -0.2]} /></g>}
    {t > rt + 0.15 && <RMChip x={880} y={820} text="WAS IT ME?" size={40} pop={(t - rt - 0.15) / 0.25} rot={-0.05} />}</g>);
}
/* 3 — snapback: dark; Mae's heart badge with a thin crack drawn on LEAVES; tiny cyan bolts; The Doubt grins */
function MLTwist({ T, t, beats }) {
  const ev = b(beats, 1, 0.4), lv = b(beats, 2, 0.8);
  const cr = EO((t - lv) / 0.4);
  return (<g><RMBg kind="dark" />
    <g transform={`translate(540 700) scale(${BK(t / 0.3)})`}>
      <path d="M0 260 C-320 60 -330 -220 -150 -250 C-60 -265 0 -190 0 -130 C0 -190 60 -265 150 -250 C330 -220 320 60 0 260 Z" fill={P.red} {...ink(10)} />
      {cr > 0 && <path d={`M-30 -150 L20 -60 L-40 20 L30 110`} fill="none" stroke={P.blk} strokeWidth="14" strokeDasharray={`${420 * cr} 500`} strokeLinejoin="round" />}</g>
    {t > ev && [0, 1, 2].map((i) => <RMBolt key={i} x={260 + i * 280} y={330} len={120} ang={Math.PI / 2} seed={i + 5} T={T} />)}
    {t > lv && <RMTitle lines={[['IT LEAVES', P.cream, 130], ['A MARK', P.yel, 180]]} y={150} a={cl((t - lv) / 0.2)} />}
    <RMDoubt x={850} y={1180} s={0.4} T={T} mood={t > lv ? 'shocked' : 'sly'} look={[-0.6, -0.6]} /></g>);
}
/* 4 — study: WESSELMANN ET AL. chip; the path from above; a walker strides up; three strangers pop along the path on STRANGERS */
function MLStudy({ T, t, beats }) {
  const rw = b(beats, 1, 0.4), cp = b(beats, 2, 0.8), sg = b(beats, 3, 1.2);
  const wy = lp(1250, 700, EO((t - rw) / 1.4));
  return (<g><Path />
    <RMChip x={540} y={120} text="WESSELMANN ET AL. · 2012" size={42} pop={t / 0.25} />
    {t > cp && <RMChip x={540} y={220} text="A UNIVERSITY CAMPUS" col={P.cream} size={34} pop={(t - cp) / 0.25} />}
    {t > rw && <g transform={`translate(540 ${wy})`}><circle cx={0} cy={-70} r={50} fill={P.pink} {...ink(6)} /><path d="M-70 120 L-55 -10 L55 -10 L70 120 Z" fill={P.green} {...ink(6)} />
      <RMChip x={0} y={-160} text="RESEARCHER" col={P.yel} size={30} /></g>}
    {t > sg && [[230, 820], [860, 980], [260, 1180]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) scale(${BK((t - sg - i * 0.1) / 0.3)})`}>
      <circle cx={0} cy={-60} r={42} fill={[P.cream, P.yel, P.pink][i]} {...ink(6)} /><path d="M-60 100 L-45 -10 L45 -10 L60 100 Z" fill={[P.blue, P.red, P.blk][i]} {...ink(6)} /></g>)}</g>);
}
/* 5 — conditions: three cards deal in: EYE CONTACT, EYE + SMILE, and a dashed AIR card where the eye looks past */
function MLConds({ T, t, beats }) {
  const c1 = b(beats, 0, 0.05), c2 = b(beats, 1, 0.4), c3 = b(beats, 2, 0.75), air = b(beats, 3, 1.05);
  const Card = ({ y, k, label, children, dashed }) => k <= 0 ? null : (<g transform={`translate(${lp(1300, 540, EO(k))} ${y}) rotate(${(y % 3) - 1})`}>
    <rect x={-380 + 12} y={-150 + 12} width={760} height={300} fill={P.blk} /><rect x={-380} y={-150} width={760} height={300} fill={P.cream} stroke={P.blk} strokeWidth="8" strokeDasharray={dashed ? '30 18' : 'none'} />
    {children}{Tx(140, 30, 80, P.blk, label)}</g>);
  return (<g><RMBg kind="redDark" />
    <Card y={360} k={(t - c1) / 0.35} label="EYE CONTACT"><Eye x={-230} y={0} s={0.9} /></Card>
    <Card y={720} k={(t - c2) / 0.35} label="+ A SMILE"><Eye x={-230} y={-30} s={0.8} smile /></Card>
    <Card y={1080} k={(t - c3) / 0.35} label={t > air ? 'LIKE AIR' : '…'} dashed><g opacity={t > air ? 0.35 : 1}><Eye x={-230} y={0} s={0.9} /></g>
      {t > air && <Sight x1={-330} y1={-60} x2={-80} y2={-120} p={(t - air) / 0.3} col={P.red} />}</Card></g>);
}
/* 6 — result: three walkers tied to a glowing group by threads; the AIR walker's thread snaps on DISCONNECTED */
function MLResult({ T, t, beats }) {
  const lt = b(beats, 1, 0.4), fm = b(beats, 2, 0.8), dc = b(beats, 3, 1.1);
  const snap = EO((t - dc) / 0.3);
  return (<g><RMBg kind="blue" />
    <g transform="translate(540 420)"><circle r={130} fill={P.yel} {...ink(8)} />{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={Math.cos(i * 1.26) * 70} cy={Math.sin(i * 1.26) * 70} r={26} fill={P.cream} {...ink(5)} />)}{Tx(0, 210, 60, P.cream, 'OTHER PEOPLE')}</g>
    {[[220, 1100, false], [540, 1160, false], [860, 1100, true]].map(([x, y, cut], i) => <g key={i}>
      {!cut || snap < 0.5 ? <path d={`M${x} ${y - 130} Q${(x + 540) / 2} ${800 + (cut ? 60 * snap : 0)} 540 560`} fill="none" stroke={P.cream} strokeWidth="8" /> :
        <g><path d={`M540 560 Q${700} 700 ${720 - 40 * snap} ${780 + 80 * snap}`} fill="none" stroke={P.cream} strokeWidth="8" /><path d={`M${x} ${y - 130} Q${x - 20} ${960} ${x - 80 * snap} ${1000 - 40 * snap}`} fill="none" stroke={P.cream} strokeWidth="8" /></g>}
      <circle cx={x} cy={y - 70} r={50} fill={cut ? P.pink : P.cream} {...ink(6)} /><path d={`M${x - 70} ${y + 110} L${x - 55} ${y - 10} L${x + 55} ${y - 10} L${x + 70} ${y + 110} Z`} fill={cut ? P.red : P.green} {...ink(6)} /></g>)}
    {t > lt && <RMChip x={860} y={1280} text="LOOKED THROUGH" col={P.cream} size={36} pop={(t - lt) / 0.25} />}
    {t > fm && <RMChip x={380} y={1290} text="EYE CONTACT" col={P.yel} size={36} pop={(t - fm) / 0.25} rot={0.03} />}
    {t > dc && <RMChip x={540} y={160} text="MORE DISCONNECTED" size={50} pop={(t - dc) / 0.25} />}</g>);
}
/* 7 — name: giant retro eye opens; Mae reflected in the pupil; I SEE YOU title lands on SEE */
function MLName({ T, t, beats }) {
  const qs = b(beats, 1, 0.4), se = b(beats, 2, 0.8);
  return (<g><RMEyeMacro open={EO(t / 0.6)}><RMMae x={540} y={1010} s={0.24} body={false} mouth={t > se ? 'smile' : 'flat'} brow="up" lid={0.2} look={[0, 0]} /></RMEyeMacro>
    {t > qs && <RMChip x={540} y={1340} text="A GLANCE SAYS…" col={P.cream} size={46} pop={(t - qs) / 0.25} />}
    {t > se && <RMTitle lines={[['I SEE', P.cream, 190], ['YOU', P.yel, 230]]} y={160} a={cl((t - se) / 0.2)} />}</g>);
}
/* 8 — payoff: the path again; Mae looks up; two sight lines meet; the stranger nods (head dips) on NODS; a smiley badge */
function MLPayoff({ T, t, beats }) {
  const lu = b(beats, 1, 0.35), nx = b(beats, 2, 0.7), nd = b(beats, 4, 1.4);
  const nod = t > nd ? 12 * Math.max(0, Math.sin((t - nd) * 9)) * (1 - cl((t - nd) / 0.9)) : 0;
  return (<g><Path />
    <g transform={`translate(0 ${(1 - EO((t - nx) / 0.4)) * 200})`}><RMHuman who={STR2} x={780} y={640 + nod} s={0.4} mouth={t > nd ? 'smile' : 'flat'} brow={t > nd ? 'up' : 'flat'} lid={0.3} look={[-0.8, 0.2]} /></g>
    <RMMae x={330} y={1060} s={0.55} mouth={t > nd ? 'smile' : 'flat'} brow="up" lid={0.2} look={t > lu ? [0.8, -0.6] : [0, 0.6]} />
    {t > nx && <g><Sight x1={420} y1={960} x2={700} y2={660} p={(t - nx) / 0.4} col={P.yel} /><Sight x1={760} y1={630} x2={470} y2={940} p={(t - nx - 0.15) / 0.4} col={P.cyan} /></g>}
    {t > nd && <RMBadge x={850} y={330} r={90} k={(t - nd) / 0.3} />}</g>);
}
/* 9 — end: LOOK OR SCROLL? title; Mae waves; dashed send line to a friend face-down in a glowing phone; NEVER LOOKS UP chip */
function MLEnd({ T, t, beats }) {
  const sd = b(beats, 1, 0.4), fr = b(beats, 2, 0.8), up = b(beats, 4, 1.5);
  return (<g><RMBg kind="dark" />
    <RMTitle lines={[['LOOK OR', P.cream, 150], ['SCROLL?', P.yel, 170]]} y={170} a={cl(t / 0.25)} />
    <RMMae x={280} y={960} s={0.45} mouth="smile" brow="up" lid={0.2} look={[0.8, 0]} />
    <RMDoubt x={110} y={1240} s={0.22} T={T} mood="sly" look={[0.6, -0.3]} />
    {t > sd && <path d={`M500 760 H${lp(500, 640, EO((t - sd) / 0.5))}`} stroke={P.cream} strokeWidth="12" strokeDasharray="30 20" strokeDashoffset={-T * 80} />}
    {t > fr && <g transform={`translate(0 ${(1 - EO((t - fr) / 0.35)) * 300})`}><RMHuman who={{ skin: P.yel, skinD: '#D9A62A', hair: 'flat', hairCol: P.blk, moustache: false, jacket: P.green }} x={850} y={980} s={0.4} mouth="flat" brow="flat" lid={0.7} look={[0, 1]} />
      <rect x={790} y={1120} width={120} height={180} rx={18} fill={P.blk} {...ink(6)} /><rect x={804} y={1134} width={92} height={150} rx={10} fill={P.cyan} opacity={0.7 + 0.3 * osc(T, 0.4)} /></g>}
    {t > up && <RMChip x={850} y={720} text="NEVER LOOKS UP" col={P.yel} size={40} pop={(t - up) / 0.25} />}</g>);
}

Object.assign(window, { MLHook, MLPredict, MLTwist, MLStudy, MLConds, MLResult, MLName, MLPayoff, MLEnd });
})();
