// art.jsx — "Just Worked Out? Don't Trust Your Answer to This." (Dev ep. 13, with June; ted-MG motion graphics; pattern: test).
// Van Boven & Loewenstein 2003 (PSPB 29:1159, "Social projection of transient drive states", Study 2): 47 people at a campus
// exercise facility, asked before or right after >= 20 min of cardio about three hikers lost with no food and no water. Those
// asked after exercising were more likely to say thirst would bother the hikers (and themselves) more. No percentages shown
// (bars are shapes only). Full 1080x1920 frames; captions at y ~1480, so faces, numbers and labels stay out of y 1370-1590.
// 8 lines / 83 words; every scene has >= 2 beat-driven events.
(function () {
const { AMB: A, RED: R, INK: K, clamp: cl, lerp: lp, sm: SM, back: BK, blink: BL, osc } = MG;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const BLUE = '#7fd0f2';
const T2 = (x, y, s, fill, txt, anchor = 'middle') => <text x={x} y={y} textAnchor={anchor} fontFamily="'Bebas Neue', sans-serif" fontSize={s} fill={fill}>{txt}</text>;

/* a sports bottle; lvl 0..1 water level, tilt in degrees */
function Bottle({ x, y, s = 1, lvl = 0, tilt = 0 }) {
  const h = 300, w = 130, top = -h / 2 + 40, wl = top + (h - 40) * (1 - cl(lvl));
  return (<g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
    <rect x={-w / 2} y={top} width={w} height={h - 40} rx="26" fill="#e9eef5" fillOpacity="0.85" stroke={K} strokeWidth="8" />
    {lvl > 0.01 && <rect x={-w / 2 + 6} y={wl} width={w - 12} height={h / 2 - 6 - wl} rx="18" fill={BLUE} />}
    <rect x={-w / 2} y={top + 70} width={w} height="40" fill={A} stroke={K} strokeWidth="6" />
    <rect x={-36} y={top - 44} width="72" height="48" rx="10" fill="#3f7fbf" stroke={K} strokeWidth="7" />
    <rect x={-10} y={top - 74} width="20" height="34" rx="6" fill="#3f7fbf" stroke={K} strokeWidth="6" /></g>);
}
/* a water drop */
const Drop = ({ x, y, s = 1, k = 1 }) => (k <= 0 ? null : <path transform={`translate(${x} ${y}) scale(${s * BK(k)})`} d="M0 -60 C20 -30 40 -5 40 18 A40 40 0 0 1 -40 18 C-40 -5 -20 -30 0 -60 Z" fill={BLUE} stroke={K} strokeWidth="7" />);
/* a bread loaf (hunger) */
const Bread = ({ x, y, s = 1, k = 1 }) => (k <= 0 ? null : <g transform={`translate(${x} ${y}) scale(${s * BK(k)})`}>
  <path d="M-90 40 L-90 -10 C-90 -60 -50 -70 0 -70 C50 -70 90 -60 90 -10 L90 40 Z" fill="#d9a45a" stroke={K} strokeWidth="7" strokeLinejoin="round" />
  {[-40, 0, 40].map((dx) => <path key={dx} d={`M${dx - 12} -40 L${dx + 12} -20`} stroke="#9b6a2e" strokeWidth="7" strokeLinecap="round" />)}</g>);
/* tiny lost hiker with backpack, feet at (x,y) */
function Hiker({ x, y, s = 1, i = 0, T = 0 }) {
  return (<g><rect x={x - 40 * s} y={y - 120 * s} width={30 * s} height={50 * s} rx={8 * s} fill="#8c6b4f" stroke={K} strokeWidth={4} />
    <MGPerson x={x} y={y + osc(T, 1.8, i * 0.4) * 3} s={s} who={MG.extra(i + 2)} brow="worried" mouth="wave" look={[0.3, 0.2]} /></g>);
}
function Card({ x, y, w, h, k = 1, edge = A, col = '#232a44', children }) {
  if (k <= 0) return null;
  return (<g transform={`translate(${x} ${y}) scale(${BK(k)})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx="30" fill={col} stroke={edge} strokeWidth="10" />{children}</g>);
}
/* desert ridge + sun, for the hikers */
const Ridge = ({ T }) => (<g><rect x="-300" y="-300" width="1680" height="2520" fill="#e8a65a" />
  <circle cx={820} cy={300} r={120 + 6 * osc(T, 2)} fill="#ffe08a" stroke={K} strokeWidth="6" />
  <path d="M-100 900 L200 620 L420 820 L700 560 L1180 900 Z" fill="#b4643a" stroke={K} strokeWidth="8" strokeLinejoin="round" />
  <rect x="-300" y="900" width="1680" height="1300" fill="#c97a42" /></g>);

/* 1 — hook: Dev, gym wall, sweating; on "worked out" towel/heart-rate chip; on "Your bottle's" he tips the bottle; on EMPTY a red chip + shake */
function DBGym({ T, t, beats }) {
  const w = b(beats, 1, 0.5), tip = b(beats, 2, 1.0), em = b(beats, 3, 1.6), u = SM(tip, tip + 0.5, t), sh = t > em ? Math.sin(t * 40) * 6 * Math.exp(-(t - em) * 4) : 0;
  return (<g><MGBg kind="wall" c1="#3d4a6b" c2="#1d2338" />
    {[0, 1, 2].map((i) => <rect key={i} x={760 + i * 70} y={260} width="40" height="380" rx="10" fill="#2a3350" stroke="#151a2c" strokeWidth="6" />)}
    <MGBust x={420} y={760} r={150} who="dev" look={t > tip ? [0.9, -0.7] : [0.2, 0.2]} brow={t > em ? 'worried' : 'flat'} mouth={t > em ? 'o' : 'wave'} sweat={T * 1.3} bl={BL(T)} />
    {t > w && <MGChip x={420} y={470} text="CARDIO · 20 MIN" size={42} pop={(t - w) / 0.25} />}
    {t > tip - 0.2 && <MGArm x1={600} y1={1300} x2={lp(700, 640, u)} y2={lp(1080, 760, u)} sleeve="#3f7fbf" skin="#c99b74" w={80} />}
    <g transform={`translate(${sh} 0)`}><Bottle x={lp(760, 680, u)} y={lp(980, 600, u)} s={1} tilt={lp(0, 150, u)} lvl={0} /></g>
    {t > tip + 0.3 && t < em + 0.6 && <Drop x={600} y={lp(760, 840, SM(tip + 0.3, tip + 0.8, t))} s={0.35} />}
    {t > em && <MGChip x={760} y={1180} text="EMPTY" size={70} col={R} txt="#fff" pop={(t - em) / 0.25} />}
    <MGChip x={540} y={170} text="GYM · 6:40 PM" size={42} pop={t / 0.25} /></g>);
}
/* 2 — pause and pick: pause icon; hikers on a ridge (lost); NO FOOD / NO WATER chips; then cards A hunger (bread) / B thirst (drop) */
function DBPick({ T, t, beats }) {
  const hk = b(beats, 1, 0.4), nf = b(beats, 2, 0.8), nw = b(beats, 3, 1.2), ca = b(beats, 4, 1.7), cb = b(beats, 5, 2.2);
  const cards = t > ca - 0.05;
  return (<g>{!cards ? (<g><Ridge T={T} />
      {t > hk && [0, 1, 2].map((i) => <Hiker key={i} x={330 + i * 200} y={1180 + (i % 2) * 30} s={1.8} i={i} T={T} />)}
      {t > hk && <MGChip x={540} y={420} text="LOST" size={60} col={R} txt="#fff" pop={(t - hk) / 0.25} />}
      {t > nf && <MGChip x={300} y={560} text="NO FOOD" size={46} col="#fff" pop={(t - nf) / 0.25} />}
      {t > nw && <MGChip x={780} y={560} text="NO WATER" size={46} col="#fff" pop={(t - nw) / 0.25} />}</g>)
    : (<g><MGBg kind="navy" />
      <Card x={290} y={900} w={400} h={560} k={(t - ca) / 0.3}>{T2(-150, -190, 110, '#9aa3bf', 'A')}<Bread x={0} y={20} s={1.4} />{T2(0, 220, 72, '#fff', 'HUNGER')}</Card>
      <Card x={790} y={900} w={400} h={560} k={(t - cb) / 0.3}>{T2(-150, -190, 110, A, 'B')}<Drop x={0} y={10} s={1.7} />{T2(0, 220, 72, A, 'THIRST')}</Card>
      {t > cb && T2(540, 930, 80, '#fff', 'OR')}
      <MGChip x={540} y={420} text="WHICH IS WORSE?" size={48} pop={(t - ca) / 0.25} /></g>)}
    <g transform={`translate(540 200) scale(${BK(t / 0.3)})`}><rect x="-60" y="-60" width="40" height="120" rx="10" fill="#fff" stroke={K} strokeWidth="5" /><rect x="20" y="-60" width="40" height="120" rx="10" fill="#fff" stroke={K} strokeWidth="5" /></g></g>);
}
/* 3 — snapback: Dev close-up; on "depends" a red ring lands on his sweaty body, an arrow points from body to the B card; on BODY the hikers card dims */
function DBTwist({ T, t, beats }) {
  const dp = b(beats, 1, 0.5), bd = b(beats, 3, 1.3), nt = b(beats, 4, 1.8);
  return (<g><MGBg kind="wall" c1="#4a2f5c" c2="#21162e" />
    <MGBust x={540} y={640} r={170} who="dev" look={[0, 0.1]} brow={t > bd ? 'up' : 'flat'} browUp={t > bd ? 1 : 0} mouth={t > bd ? 'o' : 'flat'} sweat={T * 1.3} bl={BL(T)} />
    {t > dp && <MGRing cx={540} cy={1060} rx={300} ry={190} p={SM(dp, dp + 0.4, t)} />}
    {t > bd && <MGChip x={540} y={1250} text="YOUR BODY" size={64} col={R} txt="#fff" pop={(t - bd) / 0.25} />}
    {t > nt && <g opacity={cl((t - nt) / 0.2)}><Card x={880} y={320} w={260} h={200} col="#2a2f44" edge="#5a6080">{[0, 1, 2].map((i) => <Hiker key={i} x={-70 + i * 70} y={70} s={0.7} i={i} T={T} />)}</Card>
      <path d="M760 220 L1000 420 M1000 220 L760 420" stroke={R} strokeWidth="18" strokeLinecap="round" /></g>}
    <MGChip x={540} y={170} text="THE CATCH" size={46} pop={t / 0.25} /></g>);
}
/* 4 — the study: campus gym building; June with a clipboard at the door; people walk in (BEFORE) and out sweating (AFTER); 47 counter */
function DBStudy({ T, t, beats }) {
  const pp = b(beats, 1, 0.4), gym = b(beats, 3, 1.3), ba = b(beats, 4, 1.8), n = Math.round(47 * SM(pp, pp + 0.9, t));
  return (<g><MGBg kind="street" />
    <rect x="240" y="560" width="600" height="590" fill="#3a4166" stroke={K} strokeWidth="8" />
    <rect x="200" y="520" width="680" height="70" rx="10" fill="#2a3050" stroke={K} strokeWidth="8" />
    {T2(540, 573, 60, A, 'CAMPUS GYM')}
    <rect x="460" y="860" width="160" height="290" fill="#ffd98a" stroke={K} strokeWidth="8" />
    {[300, 700].map((x) => <rect key={x} x={x} y="660" width="90" height="120" fill={t > gym ? '#ffd98a' : '#262c52'} stroke={K} strokeWidth="6" />)}
    <MGPerson x={360} y={1300} s={2.2} who="june" look={[0.6, 0]} mouth="smile" bl={BL(T, 0.4)} />
    <rect x="410" y="1060" width="70" height="90" rx="6" fill="#f2ece2" stroke={K} strokeWidth="6" />
    {t > ba && <MGPerson x={lp(1180, 700, SM(ba, ba + 1.2, t))} y={1290} s={2.1} who={MG.extra(4)} walk={T * 9} look={[-0.5, 0]} mouth="smile" />}
    {t > ba + 0.4 && <MGPerson x={lp(560, 900, SM(ba + 0.4, ba + 1.6, t))} y={1310} s={2.2} who={MG.extra(7)} walk={T * 9} look={[0.5, 0]} mouth="o" brow="worried" sweat={T} />}
    {t > ba && <MGChip x={760} y={1050} text="BEFORE · AFTER" size={40} col="#fff" pop={(t - ba) / 0.25} />}
    {t > pp && <MGChip x={540} y={330} text={`${Math.max(1, n)} PEOPLE`} size={56} pop={(t - pp) / 0.25} />}
    <MGChip x={540} y={170} text="VAN BOVEN & LOEWENSTEIN · 2003" size={34} pop={t / 0.25} /></g>);
}
/* 5 — result: two columns BEFORE / AFTER, stacks of thirst drops; AFTER grows taller (shapes, no numbers); hikers + "ME TOO" chip */
function DBResult({ T, t, beats }) {
  const ex = b(beats, 1, 0.5), th = b(beats, 3, 1.3), hk = b(beats, 4, 1.8), me = b(beats, 5, 2.3);
  const hb = 260, ha = lp(260, 560, SM(th, th + 0.7, t));
  return (<g><MGBg kind="navy" />
    <rect x="80" y="1200" width="920" height="8" fill="#5a6080" />
    <rect x="200" y={1200 - hb} width="240" height={hb} rx="16" fill="#3a4160" stroke="#9aa3bf" strokeWidth="6" />
    {T2(320, 1280, 64, '#9aa3bf', 'BEFORE')}
    {t > ex && <g><rect x="640" y={1200 - ha} width="240" height={ha} rx="16" fill={BLUE} stroke={K} strokeWidth="8" />{T2(760, 1280, 64, A, 'AFTER')}</g>}
    <Drop x={320} y={1200 - hb - 80} s={0.9} />
    {t > ex && <Drop x={760} y={1200 - ha - 80} s={1.1} k={(t - ex) / 0.3} />}
    {t > th && <MGChip x={760} y={330} text="MORE SAID THIRST" size={50} col={R} txt="#fff" pop={(t - th) / 0.25} />}
    {t > hk && <MGChip x={320} y={560} text="FOR THE HIKERS" size={40} col="#fff" pop={(t - hk) / 0.25} />}
    {t > me && <MGChip x={320} y={680} text="AND THEMSELVES" size={40} pop={(t - me) / 0.25} />}
    <MGChip x={540} y={170} text="WHO SAID THIRST?" size={44} pop={t / 0.25} /></g>);
}
/* 6 — name it: Dev on the left glowing red-hot, a beam projects his sweat/thirst onto three calm faces that turn sweaty too */
function DBGap({ T, t, beats }) {
  const gp = b(beats, 2, 0.9), nw = b(beats, 3, 1.3), ev = b(beats, 5, 2.3), pr = SM(nw, nw + 0.5, t);
  return (<g><MGBg kind="wall" c1="#3a2f5c" c2="#1d1730" />
    <MGGlow x={260} y={760} r={340} col={R} a={0.4 + 0.15 * osc(T, 1.2)} />
    <MGHead x={260} y={760} r={140} who="dev" look={[1, 0]} brow="worried" mouth="o" sweat={T * 1.3} bl={BL(T)} />
    {t > gp && <g>{T2(260, 560, 70, R, 'HOT')}{T2(820, 560, 70, BLUE, 'COLD')}</g>}
    {t > nw && <path d={`M400 760 L${lp(400, 980, pr)} ${lp(760, 640, pr)} L${lp(400, 980, pr)} ${lp(760, 1100, pr)} Z`} fill={R} opacity="0.18" />}
    {[0, 1, 2].map((i) => { const y = 700 + i * 180, hot = t > ev + i * 0.15;
      return <MGHead key={i} x={860} y={y} r={70} who={MG.extra(i + 1)} look={[-0.8, 0]} brow={hot ? 'worried' : 'flat'} mouth={hot ? 'wave' : 'smile'} sweat={hot ? T * 1.3 + i : null} bl={BL(T, i)} />; })}
    {t > gp && <MGChip x={540} y={170} text="HOT-COLD EMPATHY GAP" size={46} pop={(t - gp) / 0.25} />}
    {t > ev && <MGChip x={540} y={1260} text="EVERYONE FEELS IT TOO?" size={40} col="#fff" pop={(t - ev) / 0.25} />}</g>);
}
/* 7 — payoff: the empty bottle centre stage under a spotlight; it gets a speech bubble "B!"; Dev peeks in, grins */
function DBAnswer({ T, t, beats }) {
  const ba = b(beats, 1, 0.6), fy = b(beats, 2, 1.2);
  return (<g><MGBg kind="stage" />
    <MGSpot x={540} yTop={-40} yBot={1300} wTop={160} wBot={620} a={0.6} />
    <Bottle x={540} y={1100} s={1.4} tilt={osc(T, 1.4) * 3} lvl={0} />
    {t > ba && <MGBubble x={640} y={820} text="THIRST. B." size={52} k={(t - ba) / 0.3} />}
    {t > fy && <MGChip x={540} y={1260} text="ANSWERED FOR YOU" size={44} col={R} txt="#fff" pop={(t - fy) / 0.25} />}
    {t > fy + 0.2 && <MGHead x={lp(1200, 900, SM(fy + 0.2, fy + 0.6, t))} y={760} r={100} who="dev" look={[-1, 0.4]} brow="up" browUp={1} mouth="grin" bl={BL(T)} />}
    <MGChip x={540} y={170} text="THE EMPTY BOTTLE" size={44} pop={t / 0.25} /></g>);
}
/* 8 — end: A or B chips, then a paper plane to June pushing a full shopping cart, stomach-growl lines */
function DBEnd({ T, t, beats }) {
  const sh = b(beats, 1, 0.5), fr = b(beats, 3, 1.3), u = SM(sh, sh + 1.0, t);
  return (<g><MGBg kind="party" T={T} />
    {t < sh ? (<g>{T2(540, 760, 170, '#fff', 'A OR B?')}<MGChip x={380} y={950} text="A" size={90} col="#9aa3bf" pop={t / 0.25} /><MGChip x={700} y={950} text="B" size={90} pop={(t - 0.15) / 0.25} /></g>)
      : (<g>{u < 1 && <path transform={`translate(${lp(160, 600, u)} ${lp(900, 760, u) - Math.sin(u * Math.PI) * 160}) rotate(${lp(-20, 20, u)})`} d="M-60 0 L60 -36 L12 36 L0 10 Z" fill="#fff" stroke={K} strokeWidth="6" strokeLinejoin="round" />}
        <MGPerson x={460} y={1250} s={2.6} who="june" look={[0.5, 0]} mouth={t > fr ? 'o' : 'smile'} brow={t > fr ? 'worried' : 'flat'} bl={BL(T)} />
        <g transform="translate(700 1080)"><path d="M-110 -100 L110 -100 L90 60 L-90 60 Z" fill="#c9ced8" stroke={K} strokeWidth="8" strokeLinejoin="round" />
          {t > fr && [0, 1, 2, 3, 4].map((i) => <rect key={i} x={-90 + i * 38} y={-170 - (i % 2) * 30} width="34" height={80 + (i % 2) * 30} rx="6" fill={['#e5483b', '#f6b92e', '#4f9d78', '#3f7fbf', '#f08a4b'][i]} stroke={K} strokeWidth="5" transform={`scale(1 ${BK((t - fr - i * 0.06) / 0.3)})`} />)}
          <circle cx="-60" cy="90" r="22" fill={K} /><circle cx="60" cy="90" r="22" fill={K} /></g>
        {t > fr && <MGChip x={540} y={330} text="SHOPS HUNGRY" size={56} col={A} pop={(t - fr) / 0.25} />}</g>)}</g>);
}

Object.assign(window, { DBGym, DBPick, DBTwist, DBStudy, DBResult, DBGap, DBAnswer, DBEnd });
})();
