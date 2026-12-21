// art.jsx — "The Happiest Part of a Vacation Is Before You Go" (Lila ep. 17, with Otto; retro modern illustration).
// Nawijn, Marchand, Veenhoven & Vingerhoets 2010 (Applied Research in Quality of Life 5(1), 35-47): 1,530 Dutch adults, 974 took a trip.
// Pre-trip happiness higher for vacationers than non-vacationers (anticipation); post-trip generally no difference; only a "very relaxed"
// trip helped, gone by ~8 weeks (PMC2837207; ScienceDaily Feb 2010). Lila = the viewer's stand-in; Otto = the stay-at-home comparison.
// Full 1080x1920 frames; captions at y ~1540, faces and numbers stay out of y 1420-1660. 9 lines; every scene has >= 2 beat events.
(function () {
const { P, clamp: cl, lerp: lp, eo: EO, back: BK, osc, hsh, pts, ink } = RM;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const BB = "'Bebas Neue', sans-serif";
const Tx = (x, y, s, fill, txt, anchor = 'middle') => <text x={x} y={y} textAnchor={anchor} fontFamily={BB} fontSize={s} letterSpacing="3" fill={fill}>{txt}</text>;
const Shadow = ({ x, y, w, h }) => <rect x={x + 12} y={y + 12} width={w} height={h} fill={P.blk} />;

/* sun with rays */
const Sun = ({ x, y, r = 90, T = 0 }) => (<g transform={`translate(${x} ${y}) rotate(${(T * 20) % 360})`}>
  {[...Array(10)].map((_, i) => <path key={i} transform={`rotate(${i * 36})`} d={`M${r + 18} -14 L${r + 70} 0 L${r + 18} 14 Z`} fill={P.yel} {...ink(5)} />)}
  <circle r={r} fill={P.yel} {...ink(7)} /></g>);
/* palm tree */
const Palm = ({ x, y, s = 1, T = 0 }) => (<g transform={`translate(${x} ${y}) scale(${s})`}>
  <path d="M-20 0 Q-10 -200 40 -380 L70 -375 Q20 -200 20 0 Z" fill={P.redD} {...ink(6)} />
  {[0, 1, 2, 3, 4].map((i) => <path key={i} transform={`translate(55 -380) rotate(${-150 + i * 60 + 4 * osc(T, 2, i * 0.2)})`} d="M0 0 Q90 -60 200 -10 Q100 -10 0 0 Z" fill={P.green} {...ink(6)} />)}</g>);
/* suitcase */
const Suitcase = ({ x, y, s = 1, open = 0, rot = 0 }) => (<g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
  <path d="M-60 -150 L-60 -190 L60 -190 L60 -150" fill="none" {...ink(16)} />
  <rect x={-190} y={-150} width={380} height={280} rx={24} fill={P.red} {...ink(8)} />
  {[-90, 90].map((dx) => <rect key={dx} x={dx - 14} y={-150} width={28} height={280} fill={P.yel} {...ink(5)} />)}
  {open > 0 && <path d={`M-190 -150 L190 -150 L${190 - 20 * open} ${-150 - 220 * open} L${-190 + 20 * open} ${-150 - 220 * open} Z`} fill={P.redD} {...ink(8)} />}</g>);
/* plane ticket */
const Ticket = ({ x, y, s = 1, rot = 0 }) => (<g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
  <Shadow x={-260} y={-110} w={520} h={220} /><rect x={-260} y={-110} width={520} height={220} fill={P.cream} {...ink(7)} />
  <rect x={-260} y={-110} width={150} height={220} fill={P.blue} {...ink(7)} />
  <path d="M-205 0 L-150 -20 L-130 -60 L-120 -55 L-130 -20 L-100 -10 L-160 15 Z" fill={P.cream} />
  {Tx(70, -20, 70, P.blk, 'BEACH')}{Tx(70, 60, 44, P.red, 'BOARDING PASS')}</g>);

/* 1 — hook: ticket slaps down, sun + palm rise, countdown chip 42 DAYS; Lila beaming */
function LTHook({ T, t, beats }) {
  const tk = b(beats, 1, 0.4), sx = b(beats, 2, 0.8), wk = b(beats, 3, 1.1);
  return (<g><RMBg kind="blue" />
    {t > sx && <g transform={`translate(0 ${(1 - EO((t - sx) / 0.4)) * 400})`}><Sun x={860} y={260} T={T} /><Palm x={150} y={720} s={0.9} T={T} /></g>}
    {t > tk && <g transform={`translate(0 ${(1 - EO((t - tk) / 0.3)) * -900})`}><Ticket x={540} y={420} s={0.95} rot={-4} /></g>}
    {t > wk && <RMChip x={540} y={670} text="42 DAYS TO GO" size={56} pop={(t - wk) / 0.25} />}
    <RMLila x={540} y={1090} s={0.6} mouth={t > tk ? 'open' : 'smile'} brow="up" lid={0.1} wide={t > wk} look={[0, -0.8]} /></g>);
}
/* 2 — prediction: a postcard of the beach slides in; THE TRIP = HAPPY? arrow + heart badge */
function LTPredict({ T, t, beats }) {
  const tr = b(beats, 1, 0.4), hp = b(beats, 3, 1.1);
  return (<g><RMBg kind="red" />
    <g transform={`translate(${lp(1400, 540, EO(t / 0.4))} 640) rotate(3)`}>
      <Shadow x={-400} y={-300} w={800} h={600} /><rect x={-400} y={-300} width={800} height={600} fill={P.blue} {...ink(8)} />
      <rect x={-400} y={60} width={800} height={240} fill={P.yel} {...ink(6)} />
      <path d="M-400 60 Q-200 20 0 60 T400 60" fill="none" stroke={P.cream} strokeWidth="10" />
      <Sun x={240} y={-150} r={70} T={T} /><Palm x={-260} y={200} s={0.6} T={T} />
      {t > tr && Tx(0, -170, 120, P.cream, 'THE TRIP')}</g>
    {t > tr && <RMChip x={540} y={160} text="WHERE THE JOY IS?" size={50} pop={(t - tr) / 0.25} />}
    {t > hp && <g><RMBadge x={800} y={1080} r={110} k={(t - hp) / 0.3} /><RMChip x={800} y={1260} text="HAPPY PART" col={P.cream} size={44} pop={(t - hp - 0.1) / 0.25} rot={0.05} /></g>}
    {t > hp && <RMLila x={290} y={1130} s={0.35} body={false} mouth="smile" brow="up" lid={0.3} look={[0.8, -0.5]} />}</g>);
}
/* 3 — snapback: the closed suitcase; a glowing BEFORE meter beside a flat AFTER one; ring on BEFORE */
function LTTwist({ T, t, beats }) {
  const jy = b(beats, 0, 0.05), bf = b(beats, 1, 0.45), pk = b(beats, 2, 0.95);
  const hB = 560 * EO((t - bf) / 0.5), hA = 220;
  return (<g><RMBg kind="dark" />
    <RMChip x={540} y={140} text="JOY" size={56} pop={(t - jy) / 0.25} />
    {[[300, hB, 'BEFORE', P.yel], [780, hA, 'AFTER', P.cream]].map(([x, h, l, c]) => <g key={l}>
      <rect x={x - 110 + 12} y={1160 - h + 12} width={220} height={h} fill="#000" opacity="0.5" /><rect x={x - 110} y={1160 - h} width={220} height={h} fill={c} {...ink(7)} />
      {Tx(x, 1240, 80, P.cream, l)}</g>)}
    {t > bf && <ellipse cx={300} cy={1160 - hB / 2} rx={190} ry={hB / 2 + 90} fill="none" stroke={P.cyan} strokeWidth="12" strokeDasharray={`${1600 * EO((t - bf - 0.2) / 0.5)} 2000`} />}
    {t > pk && <g transform={`translate(780 ${lp(-200, 760, EO((t - pk) / 0.35))})`}><Suitcase x={0} y={0} s={0.55} rot={-6} /></g>}
    {t > pk && <RMChip x={780} y={560} text="NOT EVEN PACKED" col={P.yel} size={36} pop={(t - pk - 0.2) / 0.25} />}</g>);
}
/* 4 — study: NAWIJN ET AL. chip; dots of people fill the map while 1,530 counts up; tulip pops on ADULTS */
function LTStudy({ T, t, beats }) {
  const rs = b(beats, 1, 0.4), nm = b(beats, 2, 0.8), ad = b(beats, 3, 1.2);
  const n = Math.round(1530 * EO((t - nm) / 0.7)), dots = Math.round(60 * EO((t - rs) / 1.0));
  return (<g><RMBg kind="redDark" />
    <RMChip x={540} y={140} text="NAWIJN ET AL. · 2010" size={46} pop={t / 0.25} />
    {t > rs && <RMChip x={540} y={250} text="THE NETHERLANDS" col={P.cream} size={36} pop={(t - rs) / 0.25} />}
    {[...Array(dots)].map((_, i) => { const x = 170 + (i % 10) * 82, y = 420 + Math.floor(i / 10) * 82; return <g key={i}><circle cx={x} cy={y - 18} r={16} fill={i % 3 ? P.cream : P.yel} {...ink(4)} /><path d={`M${x - 24} ${y + 26} Q${x} ${y - 10} ${x + 24} ${y + 26} Z`} fill={i % 3 ? P.blue : P.red} {...ink(4)} /></g>; })}
    {t > nm && Tx(540, 1130, 220, P.yel, n.toLocaleString('en-US'))}
    {t > ad && <g transform={`translate(900 1100) scale(${BK((t - ad) / 0.3)})`}><path d="M0 0 L0 180" {...ink(10)} /><path d="M-60 -60 L-30 30 L30 30 L60 -60 L30 -20 L0 -70 L-30 -20 Z" fill={P.red} {...ink(6)} /></g>}
    {t > ad && <RMChip x={540} y={1270} text="974 TOOK A TRIP" col={P.cream} size={40} pop={(t - ad - 0.1) / 0.25} />}</g>);
}
/* 5 — result before the trip: Lila (suitcase, glowing) vs Otto at his desk; her bar rises higher on HAPPIER; HOME chip on Otto */
function LTResult({ T, t, beats }) {
  const hb = b(beats, 1, 0.4), hm = b(beats, 4, 1.6);
  const hL = 420 * EO((t - hb) / 0.5), hO = 300 * EO((t - hb) / 0.5);
  return (<g><RMBg kind="red" />
    <RMChip x={540} y={120} text="BEFORE THE TRIP" size={48} pop={t / 0.25} />
    <rect x={200} y={700 - hL} width={160} height={hL} fill={P.yel} {...ink(7)} /><rect x={720} y={700 - hO} width={160} height={hO} fill={P.cream} {...ink(7)} />
    <RMLila x={280} y={1010} s={0.42} mouth="smile" brow="up" lid={0.1} look={[0.4, -0.6]} />
    <Suitcase x={150} y={1260} s={0.4} />
    <RMOtto x={800} y={1010} s={0.42} mouth="flat" brow="flat" lid={0.6} look={[-0.4, 0.5]} />
    <rect x={600} y={1220} width={420} height={40} fill={P.yel} {...ink(6)} />
    {t > hm && <RMChip x={800} y={780} text="STAYED HOME" col={P.cream} size={40} pop={(t - hm) / 0.25} rot={0.04} />}
    {t > hb && <RMChip x={280} y={780} text="HAPPIER" size={44} pop={(t - hb - 0.2) / 0.25} rot={-0.04} />}</g>);
}
/* 6 — after the trip: bars drop level; NO HAPPIER stamp; sand pours out of the open suitcase; Lila deflates */
function LTAfter({ T, t, beats }) {
  const af = b(beats, 0, 0.05), nh = b(beats, 2, 0.8), al = b(beats, 3, 1.1);
  const hL = lp(420, 300, EO((t - nh) / 0.5));
  return (<g><RMBg kind="blue" />
    <RMChip x={540} y={120} text="AFTER THE TRIP" size={48} pop={(t - af) / 0.25} />
    <rect x={200} y={700 - hL} width={160} height={hL} fill={P.yel} {...ink(7)} /><rect x={720} y={400} width={160} height={300} fill={P.cream} {...ink(7)} />
    <line x1={140} y1={400} x2={940} y2={400} stroke={P.cream} strokeWidth="6" strokeDasharray="20 14" opacity={t > nh ? 1 : 0} />
    <Suitcase x={300} y={1150} s={0.55} open={EO((t - af) / 0.4)} />
    {t > af && [...Array(14)].map((_, i) => <circle key={i} cx={300 + (hsh(i) - 0.5) * 160} cy={((T * 300 + i * 70) % 300) + 1000} r={9} fill={P.yel} />)}
    <RMLila x={780} y={1020} s={0.4} mouth={t > al ? 'frown' : 'flat'} brow={t > al ? 'sad' : 'flat'} lid={0.6} look={[-0.6, 0.2]} />
    {t > al && <g transform={`translate(540 560) rotate(-10) scale(${BK((t - al) / 0.25)})`}><rect x={-300} y={-80} width={600} height={160} fill="none" stroke={P.yel} strokeWidth="16" />{Tx(0, 50, 130, P.yel, 'NO HAPPIER')}</g>}</g>);
}
/* 7 — name: THE JOY OF ANTICIPATION title; a calendar crossing off days one by one; flowers sprout from each X */
function LTName({ T, t, beats }) {
  const an = b(beats, 1, 0.45), xs = Math.floor(cl((t - 0.1) / 1.2) * 12);
  return (<g><RMBg kind="red" />
    <RMTitle lines={[['THE JOY OF', P.cream, 130], ['ANTICIPATION', P.yel, 150]]} y={170} a={cl((t - an) / 0.2)} />
    <g transform="translate(540 800)"><Shadow x={-380} y={-300} w={760} h={600} /><rect x={-380} y={-300} width={760} height={600} fill={P.cream} {...ink(8)} />
      {[...Array(15)].map((_, i) => { const x = -300 + (i % 5) * 150, y = -200 + Math.floor(i / 5) * 190; return <g key={i}>
        {Tx(x, y + 30, 70, P.blk, String(28 + i))}
        {i < xs && <g><path d={`M${x - 50} ${y - 30} L${x + 50} ${y + 60} M${x + 50} ${y - 30} L${x - 50} ${y + 60}`} stroke={P.red} strokeWidth="12" strokeLinecap="round" /></g>}
        {i === 14 && <g>{t > an && <Sun x={x} y={y + 15} r={50} T={T} />}</g>}</g>; })}</g>
    {t > an && [0, 1, 2, 3].map((i) => <RMFlower key={i} x={200 + i * 230} y={1240} s={0.8 * BK((t - an - i * 0.1) / 0.3)} stem={70} />)}</g>);
}
/* 8 — payoff: Lila at her desk, countdown board flips 42 → 41; HAPPY PART badge; she hums (music notes) */
function LTPayoff({ T, t, beats }) {
  const cd = b(beats, 0, 0.05), wt = b(beats, 1, 0.45), hp = b(beats, 3, 1.25);
  const flip = cl((t - wt) / 0.3);
  return (<g><RMBg kind="blue" />
    <g transform="translate(540 430)"><Shadow x={-300} y={-200} w={600} h={400} /><rect x={-300} y={-200} width={600} height={400} fill={P.blk} {...ink(8)} />
      {Tx(0, -110, 60, P.cream, 'BEACH IN')}
      <g transform={`scale(1 ${Math.abs(1 - 2 * flip) || 0.02})`}>{Tx(0, 120, 230, P.yel, flip < 0.5 ? '42' : '41')}</g></g>
    {t > cd && Tx(540, 750, 54, P.cream, 'DAYS')}
    <RMLila x={540} y={1080} s={0.55} mouth={t > hp ? 'open' : 'smile'} brow="up" lid={0.1} look={[0, -0.8]} />
    {t > wt && [0, 1, 2].map((i) => <text key={i} x={820 + i * 60} y={900 - ((T * 80 + i * 40) % 160)} fontSize="70" fill={P.cream} fontFamily={BB}>♪</text>)}
    {t > hp && <g><RMBadge x={210} y={850} r={100} k={(t - hp) / 0.3} /><RMChip x={210} y={1010} text="HAPPY PART" size={40} pop={(t - hp - 0.1) / 0.25} rot={-0.05} /></g>}</g>);
}
/* 9 — end: TRIP OR COUNTDOWN? title; Lila + Otto; dashed send line to a friend holding a marked calendar; RIGHT NOW chip */
function LTEnd({ T, t, beats }) {
  const sd = b(beats, 1, 0.4), fr = b(beats, 2, 0.8), nw = b(beats, 4, 1.6);
  return (<g><RMBg kind="dark" />
    <RMTitle lines={[['TRIP OR', P.cream, 150], ['COUNTDOWN?', P.yel, 150]]} y={170} a={cl(t / 0.25)} />
    <RMLila x={230} y={950} s={0.42} mouth="smile" brow="up" lid={0.2} look={[0.8, 0]} />
    <RMOtto x={540} y={960} s={0.42} mouth="flat" brow="flat" lid={0.5} look={[0.8, 0]} />
    {t > sd && <path d={`M640 760 H${lp(640, 760, EO((t - sd) / 0.5))}`} stroke={P.cream} strokeWidth="12" strokeDasharray="30 20" strokeDashoffset={-T * 80} />}
    {t > fr && <g><RMHuman who={{ skin: P.yel, skinD: '#D9A62A', hair: 'flat', hairCol: P.blk, moustache: false, jacket: P.green }} x={880} y={960} s={0.38} mouth="smile" brow="up" lid={0.2} look={[-0.6, 0]} />
      <g transform={`translate(880 1260) rotate(6) scale(${BK((t - fr) / 0.3)})`}><rect x={-90} y={-70} width={180} height={140} fill={P.cream} {...ink(6)} />{[0, 1, 2].map((i) => <path key={i} d={`M${-60 + i * 50} -30 l30 40 M${-30 + i * 50} -30 l-30 40`} stroke={P.red} strokeWidth="7" />)}</g></g>}
    {t > nw && <RMChip x={860} y={760} text="RIGHT NOW" col={P.yel} size={44} pop={(t - nw) / 0.25} />}</g>);
}

Object.assign(window, { LTHook, LTPredict, LTTwist, LTStudy, LTResult, LTAfter, LTName, LTPayoff, LTEnd });
})();
