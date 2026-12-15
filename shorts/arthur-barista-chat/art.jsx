// art.jsx — "Why You Should Talk to Your Barista" (Arthur ep. 16, with The Doubt; retro modern illustration).
// Sandstrom & Dunn 2014 (Social Psychological and Personality Science 5(4):437-442, "Is efficiency overrated?"): coffee-shop
// customers told to have a genuine interaction with the cashier (smile, eye contact, brief chat) came away with more positive
// affect than those told to be as efficient as possible, mediated by a greater feeling of belonging. No numbers on screen
// (bars are direction only). Arthur = the viewer's stand-in. Full 1080x1920 frames; captions at y ~1540, faces and numbers
// stay out of y 1420-1660. 8 lines / ~85 words; every scene has >= 2 beat-driven events.
(function () {
const { P, clamp: cl, lerp: lp, eo: EO, back: BK, osc, hsh, pts, ink } = RM;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const BB = "'Bebas Neue', sans-serif", OS = "'Oswald', sans-serif";
const Tx = (x, y, s, fill, txt, anchor = 'middle', f = BB) => <text x={x} y={y} textAnchor={anchor} fontFamily={f} fontWeight={f === OS ? 700 : 400} fontSize={s} letterSpacing="3" fill={fill}>{txt}</text>;

/* the barista: an anonymous stranger drawn with the kit's Human (not a cast member) + a mustard apron */
const BAR = { skin: P.cream, skinD: '#D9C2A0', hair: 'curly', hairCol: P.blk, moustache: false, jacket: P.redD };
const Barista = ({ x, y, s, mouth = 'flat', brow = 'flat', look = [0, 0], lid = 0.3 }) => (<g>
  <RMHuman who={BAR} x={x} y={y} s={s} mouth={mouth} brow={brow} look={look} lid={lid} />
  <path d={pts([[x - 150 * s, y + 330 * s], [x + 150 * s, y + 330 * s], [x + 170 * s, y + 700 * s], [x - 170 * s, y + 700 * s]])} fill={P.yel} {...ink(6)} />
  <path d={`M${x - 150 * s} ${y + 330 * s} L${x - 60 * s} ${y + 250 * s} M${x + 150 * s} ${y + 330 * s} L${x + 60 * s} ${y + 250 * s}`} {...ink(6)} /></g>);
/* coffee counter across the frame at y (top edge) with an espresso machine on the right */
const Counter = ({ y = 1180, T = 0, mach = true }) => (<g>
  {mach && <g><rect x={760} y={y - 300} width={240} height={300} fill={P.blk} /><rect x={780} y={y - 280} width={200} height={70} fill={P.cream} {...ink(5)} />
    <circle cx={880} cy={y - 140} r={46} fill={P.red} {...ink(6)} />{[0, 1].map((i) => <path key={i} d={`M${860 + i * 40} ${y - 330} q${16 * osc(T, 1.2, i * 0.4)} -40 0 -80`} fill="none" stroke={P.cream} strokeWidth="10" strokeLinecap="round" opacity="0.7" />)}</g>}
  <rect x={-20} y={y} width={1120} height={70} fill={P.yel} {...ink(8)} /><rect x={-20} y={y + 70} width={1120} height={240} fill={P.blk} />
  {[...Array(12)].map((_, i) => <line key={i} x1={i * 100} y1={y + 90} x2={i * 100} y2={y + 300} stroke={P.blueD} strokeWidth="10" />)}</g>);
/* a paper cup */
const Cup = ({ x, y, s = 1, T = 0 }) => (<g transform={`translate(${x} ${y}) scale(${s})`}>
  {[-30, 30].map((dx, i) => <path key={i} d={`M${dx} -300 q${20 * osc(T, 1.1, i * 0.3)} -45 0 -90`} fill="none" stroke={P.cream} strokeWidth="11" strokeLinecap="round" opacity="0.75" />)}
  <path d={pts([[-100, -260], [100, -260], [78, 0], [-78, 0]])} fill={P.cream} {...ink(7)} /><path d={pts([[-92, -170], [92, -170], [84, -90], [-84, -90]])} fill={P.red} {...ink(6)} />
  <rect x={-115} y={-295} width={230} height={40} rx={10} fill={P.blk} /></g>);
/* bank card */
const Card = ({ x, y, s = 1, rot = 0 }) => (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><rect x={-110} y={-70} width={220} height={140} rx={14} fill={P.blue} {...ink(6)} />
  <rect x={-80} y={-35} width={50} height={36} rx={6} fill={P.yel} {...ink(4)} /><rect x={-80} y={30} width={160} height={12} fill={P.cream} /></g>);
/* phone in hand, screen glow */
const Phone = ({ x, y, s = 1, rot = 0, lit = 1 }) => (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
  {lit > 0 && <circle r={170} fill={P.cyan} opacity={0.18 * lit} />}<rect x={-70} y={-130} width={140} height={260} rx={20} fill={P.blk} /><rect x={-56} y={-112} width={112} height={214} rx={10} fill={lit > 0 ? P.cyan : P.blueD} /></g>);
/* a heart */
const Heart = ({ x, y, s = 1, col = P.pink }) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 10 C-26 -8 -14 -30 0 -16 C14 -30 26 -8 0 10z" fill={col} {...ink(2.5)} />;

/* 1 — hook: coffee shop; Arthur next in the queue, card out, eyes on his phone; NEXT chip, card pops, phone glows */
function BCHook({ T, t, beats }) {
  const cq = b(beats, 2, 0.8), cr = b(beats, 3, 1.3), ed = b(beats, 4, 1.8);
  return (<g><RMBg kind="blue" />
    <RMChip x={540} y={170} text="COFFEE · 8:12 AM" size={44} pop={t / 0.25} />
    <Barista x={780} y={620} s={0.42} look={[-0.6, 0.3]} mouth="smile" brow="up" />
    <Counter y={1000} T={T} mach={false} />
    <RMArthur x={330} y={820} s={0.62} mouth="flat" brow="flat" lid={t > ed ? 0.6 : 0.35} look={t > ed ? [0.2, 1] : [0.6, 0]} />
    {t > cq && <RMChip x={330} y={360} text="NEXT" size={52} col={P.cream} pop={(t - cq) / 0.25} rot={-0.05} />}
    {t > cr && <Card x={600} y={1290} s={0.85 * BK((t - cr) / 0.3)} rot={-12} />}
    {t > ed && <Phone x={300} y={1290} s={0.9 * BK((t - ed) / 0.3)} rot={8} />}
    {t > ed && <RMChip x={830} y={300} text="EYES DOWN" size={40} col={P.pink} pop={(t - ed - 0.15) / 0.25} rot={0.04} />}</g>);
}
/* 2 — The Doubt climbs on Arthur's shoulder: GRAB & GO, then an alarm clock rings on TIME */
function BCDoubt({ T, t, beats }) {
  const gg = b(beats, 0, 0.1), ch = b(beats, 2, 0.9), tm = b(beats, 4, 1.6);
  return (<g><RMBg kind="blue" />
    <RMArthur x={420} y={860} s={0.68} mouth="flat" brow={t > tm ? 'sad' : 'flat'} lid={0.4} look={[0.7, -0.4]} />
    <RMDoubt x={820} y={lp(1150, 700, EO((t - gg) / 0.5))} s={0.5} T={T} mood="sly" look={[-0.8, 0.2]} />
    <RMSpeech x={560} y={260} text="GRAB & GO" size={92} k={(t - gg - 0.2) / 0.3} />
    {t > ch && <RMChip x={300} y={470} text="SMALL TALK?" size={46} col={P.cream} pop={(t - ch) / 0.25} rot={-0.05} />}
    {t > tm && <RMAlarm x={820} y={420} T={T} s={0.6} ring={1} />}
    {t > tm && <RMChip x={780} y={1300} text="WASTE OF TIME" size={48} pop={(t - tm) / 0.25} rot={0.04} />}</g>);
}
/* 3 — snapback: WRONG.; a tiny 'HI!' bubble grows, sun rays burst, Arthur's head pops in smiling */
function BCTwist({ T, t, beats }) {
  const tc = b(beats, 1, 0.4), hp = b(beats, 3, 1.2), k = EO((t - hp) / 0.6);
  return (<g><RMBg kind="redDark" />
    <RMTitle lines={[['WRONG.', P.cream, 160]]} y={210} a={cl(t / 0.2)} />
    {t > hp && [...Array(16)].map((_, i) => { const a = i / 16 * Math.PI * 2 + T * 0.25; return <path key={i} d={`M${540 + Math.cos(a) * 280} ${880 + Math.sin(a) * 280} L${540 + Math.cos(a) * (280 + 240 * k)} ${880 + Math.sin(a) * (280 + 240 * k)}`} stroke={P.yel} strokeWidth="18" strokeLinecap="round" />; })}
    {t > tc && <g transform={`translate(540 800) scale(${lp(0.3, 1, EO((t - tc) / 0.5))})`}><ellipse rx={250} ry={170} fill={P.cream} {...ink(9)} /><path d={pts([[-80, 150], [-150, 260], [10, 165]])} fill={P.cream} {...ink(9)} />
      <rect x={-60} y={130} width={90} height={40} fill={P.cream} />{Tx(0, 50, 170, P.red, 'HI!')}</g>}
    {t > hp && <RMArthur x={540} y={1170} s={0.28} body={false} mouth="smile" brow="up" lid={0.1} look={[0, -0.4]} />}
    {t > hp && <RMChip x={540} y={1330} text="HAPPIER" size={64} pop={(t - hp - 0.2) / 0.25} />}</g>);
}
/* 4 — the study: two queue lanes; left card CHAT (smile, eye contact, words), right card EFFICIENT (stopwatch, card) */
function BCStudy({ T, t, beats }) {
  const cu = b(beats, 1, 0.4), cw = b(beats, 3, 1.2), ef = b(beats, 5, 2.0);
  const lane = (x, title, col, at, icons) => (t > at && <g transform={`translate(${x} 760) scale(${BK((t - at) / 0.3)})`}>
    <rect x={-230} y={-280} width={460} height={560} fill={col} {...ink(8)} />{Tx(0, -190, 90, P.blk, title)}{icons}</g>);
  return (<g><RMBg kind="blue" />
    <RMChip x={540} y={170} text="SANDSTROM & DUNN · 2014" size={36} pop={t / 0.25} />
    {t > cu && [0, 1, 2, 3].map((i) => <RMHuman key={i} who={[{ ...BAR, jacket: P.green, hair: 'bob', hairCol: P.blue, lips: true }, { ...BAR, skin: P.pink, skinD: P.pinkD, hair: 'bald', jacket: P.blk }, { ...BAR, skin: P.yel, skinD: '#D9A62A', hair: 'flat', jacket: P.red }, { ...BAR, jacket: P.blue }][i]}
      x={180 + i * 240} y={1220} s={0.17} mouth="flat" brow="flat" lid={0.3} look={[0, -0.6]} />)}
    {t > cu && <RMChip x={540} y={1380} text="COFFEE CUSTOMERS" size={34} col={P.cream} pop={(t - cu) / 0.25} />}
    {lane(285, 'CHAT', P.yel, cw, <g>
      <g transform="translate(-110 -40)"><circle r={60} fill={P.cream} {...ink(6)} /><path d="M-30 10 Q0 40 30 10" fill="none" {...ink(7)} /><circle cx={-20} cy={-14} r={7} fill={P.blk} /><circle cx={20} cy={-14} r={7} fill={P.blk} /></g>
      <g transform="translate(90 -40)"><ellipse rx={70} ry={42} fill={P.cream} {...ink(6)} /><circle r={20} fill={P.blk} /></g>
      <g transform="translate(0 150)"><ellipse rx={150} ry={70} fill={P.cream} {...ink(6)} />{Tx(0, 22, 64, P.red, 'HOW ARE YOU?')}</g></g>)}
    {lane(795, 'EFFICIENT', P.cream, ef, <g>
      <g transform="translate(-90 -20)"><circle r={80} fill={P.yel} {...ink(6)} /><path d={`M0 0 L0 -56 M0 0 L${40 * Math.sin(T * 4)} ${-40 * Math.cos(T * 4)}`} {...ink(8)} /><rect x={-16} y={-112} width={32} height={30} fill={P.blk} /></g>
      <Card x={100} y={20} s={0.6} rot={10} />
      <g transform="translate(0 170)"><rect x={-150} y={-50} width={300} height={100} fill={P.red} {...ink(6)} />{Tx(0, 22, 64, P.cream, 'NO CHAT')}</g></g>)}</g>);
}
/* 5 — the result: two mood bars (direction only): CHAT rises above EFFICIENT; then a glowing link of hearts on BELONGED */
function BCResult({ T, t, beats }) {
  const go = b(beats, 0, 0.1), bm = b(beats, 2, 0.8), bl = b(beats, 4, 1.6), k = cl((t - go) / 1.0);
  const bar = (x, v, col, lab) => (<g><rect x={x - 90} y={1300 - 620 * v} width={180} height={620 * v} fill={col} {...ink(8)} />{Tx(x, 1380, 54, P.cream, lab, 'middle', OS)}</g>);
  return (<g><RMBg kind="redDark" />
    <RMChip x={540} y={170} text="MOOD AFTER COFFEE" size={44} pop={t / 0.25} />
    {bar(330, lp(0.1, 0.5, EO(k)), P.cream, 'EFFICIENT')}
    {bar(750, lp(0.1, t > bm ? 0.8 : 0.5, EO(k)), P.yel, 'CHATTED')}
    {t > bm && <RMChip x={750} y={360} text="BETTER MOOD" size={40} col={P.cream} pop={(t - bm) / 0.25} rot={0.04} />}
    {t > bl && <g opacity={cl((t - bl) / 0.3)}><circle cx={750} cy={650} r={170 + 10 * osc(T, 0.8)} fill="none" stroke={P.cyan} strokeWidth="10" strokeDasharray="20 16" />
      {[...Array(6)].map((_, i) => { const a = i / 6 * Math.PI * 2 + T; return <Heart key={i} x={750 + Math.cos(a) * 170} y={650 + Math.sin(a) * 170} s={1.6} col={i % 2 ? P.pink : P.yel} />; })}
      <RMChip x={750} y={650} text="BELONGING" size={40} pop={(t - bl) / 0.25} /></g>}
    {Tx(540, 1880, 26, P.cream, 'ILLUSTRATIVE · DIRECTION ONLY', 'middle', OS)}</g>);
}
/* 6 — the name: WEAK TIES; threads draw from Arthur to small faces (barista, bus driver, neighbour, the dog walker) */
function BCName({ T, t, beats }) {
  const wt = b(beats, 0, 0.1), tm = b(beats, 1, 0.6), ns = b(beats, 2, 1.1), sc = b(beats, 3, 1.7);
  const P4 = [[170, 560, 'BARISTA'], [910, 560, 'BUS DRIVER'], [170, 1180, 'NEIGHBOUR'], [910, 1180, 'DOG WALKER']];
  const styles = [BAR, { ...BAR, skin: P.yel, skinD: '#D9A62A', hair: 'bald', jacket: P.blue }, { ...BAR, skin: P.pink, skinD: P.pinkD, hair: 'bob', hairCol: P.blk, lips: true, jacket: P.green }, { ...BAR, hair: 'flat', jacket: P.blk }];
  return (<g><RMBg kind="red" />
    <RMTitle lines={[['WEAK', P.cream, 130], ['TIES', P.yel, 170]]} y={160} a={cl((t - wt) / 0.25)} />
    {P4.map(([x, y], i) => { const k = EO((t - tm - i * 0.2) / 0.5); return k > 0 && <path key={'l' + i} d={`M540 880 Q${(540 + x) / 2 + 60} ${(880 + y) / 2 - 80} ${lp(540, x, k)} ${lp(880, y, k)}`} fill="none" stroke={P.cream} strokeWidth="7" strokeDasharray="18 12" />; })}
    <RMArthur x={540} y={880} s={0.3} body={false} mouth={t > sc ? 'smile' : 'flat'} brow={t > sc ? 'up' : 'flat'} lid={0.25} look={[0, 0]} />
    {P4.map(([x, y, lab], i) => (t > ns + i * 0.15 && <g key={i}><RMHuman who={styles[i]} x={x} y={y} s={0.2} body={false} mouth="smile" brow="up" lid={0.25} look={[(540 - x) / 400, 0]} />
      <RMChip x={x} y={y + 120} text={lab} size={28} col={P.cream} pop={(t - ns - i * 0.15) / 0.25} /></g>))}
    {t > sc && <RMChip x={540} y={1340} text="STILL COUNT" size={54} pop={(t - sc) / 0.25} rot={-0.03} />}</g>);
}
/* 7 — payoff: Arthur looks up from the phone: BUSY MORNING?; the barista laughs; he walks off smiling with the cup */
function BCPayoff({ T, t, beats }) {
  const lu = b(beats, 1, 0.4), bm = b(beats, 2, 0.8), la = b(beats, 3, 1.4), sm = b(beats, 4, 1.9);
  return (<g><RMBg kind="blue" />
    <Barista x={760} y={640} s={0.44} mouth={t > la ? 'open' : 'smile'} brow="up" lid={t > la ? 0.5 : 0.2} look={[-0.7, 0.2]} />
    <Counter y={1020} T={T} mach={false} />
    <RMArthur x={300} y={840} s={0.6} mouth={t > sm ? 'smile' : t > bm ? 'open' : 'flat'} brow={t > lu ? 'up' : 'flat'} lid={t > lu ? 0.15 : 0.55} look={t > lu ? [0.8, -0.2] : [0.2, 1]} />
    {t < lu + 0.3 && <g opacity={1 - cl((t - lu) / 0.3)}><Phone x={300} y={1290} s={0.9} rot={8} /></g>}
    <RMSpeech x={380} y={260} text="BUSY MORNING?" size={74} col={P.cream} k={(t - bm) / 0.3} />
    {t > la && <g>{['HA', 'HA!'].map((s, i) => <g key={i} opacity={cl((t - la - i * 0.2) / 0.2)}>{Tx(850 + i * 110, 470 - i * 60, 90, P.yel, s)}</g>)}</g>}
    {t > sm && <Cup x={560} y={1340} s={0.7 * BK((t - sm) / 0.3)} T={T} />}
    {t > sm && [0, 1, 2].map((i) => <Heart key={i} x={300 + (i - 1) * 120} y={420 - ((t - sm) * 120 + i * 40) % 200} s={2.2} col={i % 2 ? P.yel : P.pink} />)}</g>);
}
/* 8 — end: CHAT OR RUSH?; share arrow to a friend glued to the phone at the counter; chip ORDERS WITHOUT LOOKING UP */
function BCEnd({ T, t, beats }) {
  const sd = b(beats, 1, 0.5), lk = b(beats, 4, 1.8), k = EO((t - sd) / 0.5);
  return (<g><RMBg kind="redDark" />
    <RMTitle lines={[['CHAT', P.yel, 150], ['OR RUSH?', P.cream, 140]]} y={170} a={cl(t / 0.25)} />
    {t > sd && <path d={`M170 820 H${lp(170, 560, k)}`} stroke={P.cream} strokeWidth="16" strokeDasharray="36 24" strokeDashoffset={-T * 80} />}
    {t > sd && <path d="M540 780 L600 820 L540 860" fill="none" stroke={P.cream} strokeWidth="16" strokeLinecap="round" opacity={k} />}
    <Cup x={170} y={920} s={0.5} T={T} />
    {t > sd + 0.3 && <g><RMHuman who={{ ...BAR, skin: P.pink, skinD: P.pinkD, hair: 'flat', jacket: P.green }} x={820} y={820} s={0.42} mouth="flat" brow="flat" lid={0.6} look={[0, 1]} />
      <Phone x={820} y={1190} s={0.8} rot={-6} /></g>}
    {t > lk && <RMChip x={540} y={1340} text="ORDERS WITHOUT LOOKING UP" size={38} pop={(t - lk) / 0.25} rot={-0.03} />}</g>);
}

Object.assign(window, { BCHook, BCDoubt, BCTwist, BCStudy, BCResult, BCName, BCPayoff, BCEnd });
})();
