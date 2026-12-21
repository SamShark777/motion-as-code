// art.jsx — "Why Scheduled Fun Feels Like Work" (Arthur ep. 17, with Mae; retro modern illustration).
// Tonietto & Malkoc 2016 (Journal of Marketing Research 53(6), "The calendar mindset"): 13 studies; scheduling a leisure activity at a
// specific time made people anticipate less enjoyment and enjoy it less (frozen-yogurt plans rated more like a commitment / chore);
// rough planning ("sometime Saturday", no exact time) removed the effect (Ohio State news, Dec 2016; WashU Source, Mar 2016). No numbers shown.
// Arthur = the viewer's stand-in. Full 1080x1920 frames; captions at y ~1540, faces and numbers stay out of y 1420-1660.
// 9 lines; every scene has >= 2 beat-driven events.
(function () {
const { P, clamp: cl, lerp: lp, eo: EO, back: BK, osc, hsh, pts, ink } = RM;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const BB = "'Bebas Neue', sans-serif";
const Tx = (x, y, s, fill, txt, anchor = 'middle') => <text x={x} y={y} textAnchor={anchor} fontFamily={BB} fontSize={s} letterSpacing="3" fill={fill}>{txt}</text>;

/* calendar page: SATURDAY header, hour rows; block = {from,to,label,k,col,fuzzy} */
const Cal = ({ x = 540, y = 560, s = 1, rot = 0, blocks = [], title = 'SATURDAY', hours = true }) => (<g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
  <rect x={-330 + 14} y={-300 + 14} width={660} height={640} fill={P.blk} />
  <rect x={-330} y={-300} width={660} height={640} fill={P.cream} {...ink(8)} />
  <rect x={-330} y={-300} width={660} height={110} fill={P.blue} {...ink(8)} />{Tx(0, -218, 78, P.cream, title)}
  {[0, 1, 2, 3, 4].map((i) => <g key={i}><line x1={-330} y1={-190 + i * 106} x2={330} y2={-190 + i * 106} stroke={P.blk} strokeWidth="4" opacity="0.5" />
    {hours && Tx(-280, -130 + i * 106, 44, P.blk, ['12', '1', '2', '3', '4'][i])}</g>)}
  {blocks.map((bk, i) => bk.k > 0 && <g key={i} transform={`translate(${bk.dx || 40} ${-190 + bk.from * 106}) scale(${BK(bk.k)})`}>
    <rect x={-200} y={4} width={440} height={(bk.to - bk.from) * 106 - 8} rx={bk.fuzzy ? 40 : 6} fill={bk.col || P.red} stroke={P.blk} strokeWidth={bk.fuzzy ? 0 : 7} strokeDasharray={bk.fuzzy ? '0' : 'none'} opacity={bk.a == null ? 1 : bk.a} />
    {bk.fuzzy && <rect x={-200} y={4} width={440} height={(bk.to - bk.from) * 106 - 8} rx={40} fill="none" stroke={P.blk} strokeWidth="6" strokeDasharray="20 16" />}
    {Tx(20, ((bk.to - bk.from) * 106) / 2 + 28, 80, bk.txt || P.cream, bk.label)}</g>)}
</g>);
/* ice-cream cone (the leisure treat) */
const Cone = ({ x, y, s = 1, droop = 0 }) => (<g transform={`translate(${x} ${y}) scale(${s})`}>
  <path d={pts([[-80, 0], [80, 0], [0, 230]])} fill={P.yel} {...ink(7)} />{[0, 1, 2].map((i) => <line key={i} x1={-60 + i * 40} y1={10} x2={-10 + i * 30} y2={150} stroke={P.blk} strokeWidth="4" />)}
  <path d={`M-95 0 C-110 ${-90 + droop * 40} -40 ${-150 + droop * 60} 0 ${-140 + droop * 70} C40 ${-150 + droop * 60} 110 ${-90 + droop * 40} 95 0 Z`} fill={P.pink} {...ink(7)} />
  <circle cx={0} cy={-150 + droop * 80} r={22} fill={P.red} {...ink(5)} /></g>);
/* briefcase */
const Case = ({ x, y, s = 1 }) => (<g transform={`translate(${x} ${y}) scale(${s})`}>
  <path d="M-50 -95 L-50 -130 L50 -130 L50 -95" fill="none" {...ink(14)} /><rect x={-150} y={-100} width={300} height={200} rx={14} fill={P.blk} {...ink(6)} />
  <rect x={-150} y={-20} width={300} height={16} fill={P.yel} /><rect x={-24} y={-34} width={48} height={44} fill={P.yel} {...ink(5)} /></g>);

/* 1 — hook: Arthur's calendar; the red FUN block stamps 2–4 on FUN; an alarm clock pops; Arthur proud */
function ABHook({ T, t, beats }) {
  const sa = b(beats, 1, 0.4), fn = b(beats, 2, 0.8), tw = b(beats, 3, 1.1);
  return (<g><RMBg kind="red" />
    <RMChip x={540} y={110} text="ARTHUR'S WEEKEND" size={42} pop={t / 0.25} />
    <Cal x={540} y={560} s={0.9} rot={-2} blocks={[{ from: 2, to: 4, label: 'FUN', k: (t - fn) / 0.3 }]} />
    {t > tw && <RMChip x={830} y={890} text="2:00 – 4:00" col={P.cream} size={40} pop={(t - tw) / 0.25} rot={0.06} />}
    {t > sa && <g transform={`scale(1)`}><RMAlarm x={170} y={330} T={T} ring={t > tw ? 1 : 0} s={0.55 * BK((t - sa) / 0.3)} /></g>}
    <RMArthur x={540} y={1090} s={0.6} mouth={t > fn ? 'smile' : 'flat'} brow={t > fn ? 'up' : 'flat'} lid={0.3} look={[0, -0.8]} /></g>);
}
/* 2 — you too: a phone week fills block by block (DINNER, GYM, CALL MOM…); a GUARANTEED badge lands */
function ABPredict({ T, t, beats }) {
  const yo = b(beats, 0, 0.05), pf = b(beats, 2, 0.7), gu = b(beats, 3, 1.1);
  const items = [['GYM 6:15', P.blue], ['BRUNCH 11:00', P.yel], ['MOVIE 7:30', P.red], ['CALL MOM 8:30', P.green], ['WALK 4:00', P.pink]];
  return (<g><RMBg kind="blue" />
    <g transform={`translate(540 760) scale(${BK((t - yo) / 0.3)})`}>
      <rect x={-300 + 14} y={-560 + 14} width={600} height={1060} rx={60} fill={P.blk} /><rect x={-300} y={-560} width={600} height={1060} rx={60} fill={P.blk} {...ink(8)} />
      <rect x={-260} y={-500} width={520} height={940} rx={30} fill={P.cream} />
      {Tx(0, -420, 70, P.blk, 'MY WEEK')}
      {items.map(([l, c], i) => { const k = (t - yo - 0.15 - i * 0.18) / 0.25; return k > 0 && <g key={i} transform={`translate(0 ${-300 + i * 160}) scale(${BK(k)})`}><rect x={-220} y={-60} width={440} height={120} rx={10} fill={c} {...ink(6)} />{Tx(0, 22, 60, c === P.yel || c === P.pink ? P.blk : P.cream, l)}</g>; })}</g>
    {t > pf && <RMChip x={540} y={140} text="PLANNED = FUN?" size={48} pop={(t - pf) / 0.25} />}
    {t > gu && <g><RMBadge x={860} y={330} r={110} k={(t - gu) / 0.3} /><RMChip x={860} y={500} text="GUARANTEED" col={P.cream} size={40} pop={(t - gu - 0.1) / 0.25} rot={0.06} /></g>}</g>);
}
/* 3 — snapback: the alarm RINGS; the FUN block gets a red CHORE stamp; Arthur's face drops */
function ABTwist({ T, t, beats }) {
  const al = b(beats, 1, 0.4), tf = b(beats, 2, 0.8), ch = b(beats, 3, 1.1);
  return (<g><RMBg kind="dark" />
    <RMAlarm x={540} y={260} T={T} ring={t > al ? 1 : 0} s={0.7} />
    {t > al && [0, 1, 2, 3].map((i) => <RMBolt key={i} x={540 + (i < 2 ? -220 : 220)} y={220 + (i % 2) * 100} len={110} ang={i < 2 ? Math.PI : 0} seed={i + 3} T={T} />)}
    <Cal x={540} y={820} s={0.75} rot={3} blocks={[{ from: 2, to: 4, label: 'FUN', k: 1, col: t > tf ? P.blue : P.red }]} hours={false} />
    {t > ch && <g transform={`translate(560 880) rotate(-14) scale(${BK((t - ch) / 0.25)})`}><rect x={-260} y={-80} width={520} height={160} fill="none" stroke={P.yel} strokeWidth="16" />{Tx(0, 50, 150, P.yel, 'CHORE')}</g>}
    {t > tf && <RMArthur x={850} y={1230} s={0.32} body={false} mouth={t > ch ? 'frown' : 'flat'} brow="sad" lid={0.6} look={[-0.6, -0.6]} />}</g>);
}
/* 4 — study: TONIETTO & MALKOC chip; 13 study cards deal into a grid as the counter climbs */
function ABStudy({ T, t, beats }) {
  const r = b(beats, 0, 0.05) + 0.3, st = b(beats, 1, 0.5), sc = b(beats, 2, 0.9), ft = b(beats, 3, 1.3);
  const n = Math.round(13 * EO((t - st) / 0.7));
  return (<g><RMBg kind="redDark" />
    <RMChip x={540} y={140} text="TONIETTO & MALKOC · 2016" size={42} pop={t / 0.25} />
    {t > r && <RMChip x={540} y={250} text="JOURNAL OF MARKETING RESEARCH" col={P.cream} size={32} pop={(t - r) / 0.25} />}
    {[...Array(13)].map((_, i) => i < n && <g key={i} transform={`translate(${190 + (i % 5) * 175} ${470 + Math.floor(i / 5) * 230}) rotate(${(hsh(i) - 0.5) * 12})`}>
      <rect x={-70 + 8} y={-90 + 8} width={140} height={180} fill={P.blk} /><rect x={-70} y={-90} width={140} height={180} fill={P.cream} {...ink(6)} />
      {[0, 1, 2].map((k) => <line key={k} x1={-45} y1={-40 + k * 40} x2={45} y2={-40 + k * 40} stroke={P.blk} strokeWidth="6" />)}</g>)}
    {t > st && Tx(860, 1080, 200, P.yel, String(n))}
    {t > sc && <g transform={`translate(330 1180) scale(${BK((t - sc) / 0.3)})`}><Cone x={0} y={-60} s={0.6} /></g>}
    {t > ft && <RMChip x={600} y={1240} text="FREE TIME" col={P.cream} size={44} pop={(t - ft) / 0.25} />}</g>);
}
/* 5 — result: an ice cream on a timer; a briefcase drops on WORK, the scoop droops; ENJOYMENT bar shrinks */
function ABResult({ T, t, beats }) {
  const st = b(beats, 0, 0.05), wk = b(beats, 2, 0.8), pe = b(beats, 3, 1.2), en = b(beats, 4, 1.6);
  const shrink = EO((t - en) / 0.5);
  return (<g><RMBg kind="red" />
    <RMChip x={540} y={130} text="FROZEN YOGURT · 3:00 SHARP" size={40} pop={(t - st) / 0.25} />
    <Cone x={400} y={700} s={1.3} droop={EO((t - wk) / 0.4)} />
    {t > wk && <g transform={`translate(0 ${(1 - EO((t - wk) / 0.3)) * -700})`}><Case x={400} y={420} s={0.9} /></g>}
    {t > wk && <RMChip x={400} y={1080} text="= A COMMITMENT" col={P.cream} size={40} pop={(t - wk - 0.15) / 0.25} rot={-0.04} />}
    {t > pe && <g><rect x={780 - 70 + 10} y={360 + 10} width={140} height={720} fill={P.blk} /><rect x={780 - 70} y={360} width={140} height={720} fill={P.cream} {...ink(7)} />
      <rect x={780 - 56} y={1066 - lp(680, 260, shrink)} width={112} height={lp(680, 260, shrink)} fill={P.yel} {...ink(5)} />
      {Tx(780, 330, 50, P.cream, 'ENJOYMENT')}{t > en && Tx(780, 1160, 70, P.yel, 'LESS')}</g>}</g>);
}
/* 6 — name: CALENDAR MINDSET title; a giant calendar grid closes over Arthur like bars; his eye peeks out */
function ABName({ T, t, beats }) {
  const cm = b(beats, 1, 0.4), md = b(beats, 2, 0.8);
  const close = EO((t - cm) / 0.5);
  return (<g><RMBg kind="blue" />
    <RMTitle lines={[['THE CALENDAR', P.cream, 140], ['MINDSET', P.yel, 210]]} y={170} a={cl((t - cm) / 0.2)} />
    <RMArthur x={540} y={960} s={0.55} mouth={t > md ? 'frown' : 'flat'} brow={t > md ? 'sad' : 'flat'} lid={0.4} look={[0, -0.6]} />
    {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={140 + i * 160} y={lp(-900, 560, close)} width={22} height={820} fill={P.blk} />)}
    {[0, 1, 2, 3].map((i) => <rect key={'h' + i} x={lp(-1000, 120, close)} y={600 + i * 220} width={840} height={20} fill={P.blk} />)}
    {t > md && <g transform={`translate(860 600) scale(${BK((t - md) / 0.3)})`}><rect x={-120} y={-80} width={240} height={160} fill={P.cream} {...ink(7)} />{Tx(0, 25, 70, P.red, '9 TO 5')}</g>}</g>);
}
/* 7 — fix: Mae: SATURDAY. SOMETIME. — the hard block melts into a soft dashed blob on ROUGHLY; flowers on WORKS */
function ABFix({ T, t, beats }) {
  const pl = b(beats, 1, 0.4), rg = b(beats, 2, 0.8), sa = b(beats, 3, 1.1), wk = b(beats, 4, 1.5);
  const soft = EO((t - rg) / 0.4);
  return (<g><RMBg kind="red" />
    <Cal x={540} y={470} s={0.72} blocks={[soft > 0 ? { from: 1, to: 5, label: 'FUN-ISH', k: 1, fuzzy: true, col: P.yel, txt: P.blk, a: soft } : { from: 2, to: 4, label: 'FUN', k: 1 }]} hours={soft < 1} />
    {t > rg && <RMChip x={540} y={80} text="ROUGHLY" size={52} pop={(t - rg) / 0.25} />}
    <RMMae x={330} y={1010} s={0.55} mouth={t > pl ? 'open' : 'smile'} brow="up" lid={0.3} look={[0.8, -0.2]} />
    {t > sa && <RMSpeech x={720} y={860} text="SATURDAY. SOMETIME." size={56} col={P.yel} k={(t - sa) / 0.3} />}
    {t > wk && [0, 1, 2].map((i) => <RMFlower key={i} x={700 + i * 130} y={1240 - (i % 2) * 60} s={0.7 * BK((t - wk - i * 0.08) / 0.3)} stem={50} />)}</g>);
}
/* 8 — payoff: a pencil eraser rubs out "2–4"; SATURDAY: FUN remains; flowers bloom; Arthur grins */
function ABPayoff({ T, t, beats }) {
  const dl = b(beats, 0, 0.05), tw = b(beats, 1, 0.4), nj = b(beats, 2, 0.8), fn = b(beats, 3, 1.2);
  const er = cl((t - tw) / 0.5);
  return (<g><RMBg kind="blue" />
    <g transform="translate(540 520) rotate(-2)">
      <rect x={-380 + 14} y={-220 + 14} width={760} height={440} fill={P.blk} /><rect x={-380} y={-220} width={760} height={440} fill={P.cream} {...ink(8)} />
      {Tx(0, -60, 120, P.blk, 'SATURDAY:')}{Tx(0, 120, t > fn ? 200 : 150, t > fn ? P.red : P.blk, 'FUN')}
      <g opacity={1 - er}>{Tx(250, 110, 70, P.blk, '2–4')}</g>
      {t > dl && t < tw + 0.8 && <g transform={`translate(${270 + 40 * osc(T, 0.15)} 290) rotate(20)`}><rect x={-40} y={-150} width={80} height={260} fill={P.yel} {...ink(6)} /><rect x={-40} y={-200} width={80} height={60} fill={P.pink} {...ink(6)} /></g>}
      {er > 0.5 && <g opacity={er}>{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={210 + hsh(i) * 90} cy={70 + hsh(i + 5) * 60} r={6} fill={P.pinkD} />)}</g>}</g>
    {t > fn && [0, 1, 2, 3, 4].map((i) => <RMFlower key={i} x={150 + i * 195} y={900 + (i % 2) * 50} s={0.7 * BK((t - fn - i * 0.06) / 0.3)} stem={60} />)}
    <RMArthur x={540} y={1140} s={0.42} body={false} mouth={t > nj ? 'smile' : 'flat'} brow="up" lid={t > fn ? 0.1 : 0.3} look={[0, -0.8]} /></g>);
}
/* 9 — end: BOOKED OR LOOSE? title; Arthur + Mae; dashed send line to a friend in a nightcap holding a calendar; SCHEDULES NAPS chip */
function ABEnd({ T, t, beats }) {
  const sd = b(beats, 1, 0.4), fr = b(beats, 2, 0.8), np = b(beats, 4, 1.6);
  return (<g><RMBg kind="dark" />
    <RMTitle lines={[['BOOKED', P.cream, 150], ['OR LOOSE?', P.yel, 160]]} y={170} a={cl(t / 0.25)} />
    <RMArthur x={230} y={950} s={0.42} mouth="smile" brow="up" lid={0.2} look={[0.8, 0]} />
    <RMMae x={540} y={960} s={0.42} mouth="smile" brow="flat" lid={0.3} look={[0.8, 0]} />
    {t > sd && <path d={`M640 760 H${lp(640, 760, EO((t - sd) / 0.5))}`} stroke={P.cream} strokeWidth="12" strokeDasharray="30 20" strokeDashoffset={-T * 80} />}
    {t > fr && <g><RMHuman who={{ skin: P.pink, skinD: P.pinkD, hair: 'flat', hairCol: P.redD, moustache: false, jacket: P.red }} x={880} y={960} s={0.38} mouth="flat" brow="flat" lid={0.7} look={[-0.6, 0]} />
      <path d={pts([[780, 845], [990, 845], [1000, 700]])} fill={P.blue} {...ink(6)} /><circle cx={1000} cy={700} r={20} fill={P.cream} {...ink(5)} /></g>}
    {t > np && <g><RMChip x={860} y={1300} text="SCHEDULES NAPS" col={P.yel} size={40} pop={(t - np) / 0.25} />
      {Tx(960, 640 - ((T * 60) % 60), 60, P.cream, 'Z')}{Tx(1010, 580 - ((T * 60) % 60), 44, P.cream, 'z')}</g>}</g>);
}

Object.assign(window, { ABHook, ABPredict, ABTwist, ABStudy, ABResult, ABName, ABFix, ABPayoff, ABEnd });
})();
