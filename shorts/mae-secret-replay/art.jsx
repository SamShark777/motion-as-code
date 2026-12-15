// art.jsx — "Why Secrets Hurt Most When You're Alone" (Mae ep. 18, with The Doubt + Otto cameo; retro modern illustration).
// Slepian, Chun & Mason 2017 (JPSP 113(1):1-33, "The experience of secrecy"): ten studies, more than 13,000 secrets; people's
// minds wandered to their secrets far more often than they had to conceal them (about twice as often, BPS Research Digest), and
// mind-wandering to secrets, not concealment, predicted lower well-being. The 2:1 bars show that ratio; nothing else is a number.
// Mae = the viewer's stand-in. Full 1080x1920 frames; captions at y ~1540, faces and numbers stay out of y 1420-1660.
// 8 lines / ~84 words; every scene has >= 2 beat-driven events.
(function () {
const { P, clamp: cl, lerp: lp, eo: EO, back: BK, osc, hsh, pts, ink } = RM;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const BB = "'Bebas Neue', sans-serif", OS = "'Oswald', sans-serif";
const Tx = (x, y, s, fill, txt, anchor = 'middle', f = BB) => <text x={x} y={y} textAnchor={anchor} fontFamily={f} fontWeight={f === OS ? 700 : 400} fontSize={s} letterSpacing="3" fill={fill}>{txt}</text>;

/* laptop seen from the front at (x,y) bottom centre; screen children drawn at 0,0 = screen centre */
const Laptop = ({ x, y, s = 1, children }) => (<g transform={`translate(${x} ${y}) scale(${s})`}>
  <rect x={-260} y={-330} width={520} height={330} rx={16} fill={P.blk} /><rect x={-235} y={-305} width={470} height={280} fill={P.cream} />
  <rect x={-310} y={0} width={620} height={36} rx={8} fill={P.blk} /><g transform="translate(0 -165)">{children}</g></g>);
/* envelope */
const Env = ({ x, y, s = 1, rot = 0, col = P.cream }) => (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
  <rect x={-110} y={-70} width={220} height={140} fill={col} {...ink(6)} /><path d="M-110 -70 L0 20 L110 -70" fill="none" {...ink(6)} /></g>);
/* padlock */
const Lock = ({ x, y, s = 1, open = 0 }) => (<g transform={`translate(${x} ${y}) scale(${s})`}>
  <path d={`M-50 -20 V-70 A50 50 0 0 1 50 -70 V${-20 - 60 * open}`} fill="none" stroke={P.blk} strokeWidth="20" />
  <rect x={-80} y={-30} width={160} height={130} rx={14} fill={P.yel} {...ink(7)} /><circle cx={0} cy={25} r={16} fill={P.blk} /><rect x={-6} y={25} width={12} height={40} fill={P.blk} /></g>);
/* a small spinning ring of repeated words (the replay), centred on (cx, cy) */
const WordRing = ({ cx, cy, r, T, text, col = P.blk, dir = 1 }) => <g transform={`translate(${cx} ${cy}) rotate(${dir * T * 50})`}>{[...Array(6)].map((_, j) => <text key={j} transform={`rotate(${j * 60}) translate(0 ${-r})`} textAnchor="middle" fontFamily={BB} fontSize="40" letterSpacing="3" fill={col}>{text}</text>)}</g>;
/* desk */
const Desk = ({ y = 1180 }) => (<g><rect x={-20} y={y} width={1120} height={60} fill={P.yel} {...ink(8)} /><rect x={-20} y={y + 60} width={1120} height={300} fill={P.blk} /></g>);
/* bed with a grid pillow (night scenes) */
const Bed = ({ y = 1050 }) => (<g><rect x={80} y={y - 160} width={420} height={200} fill={P.cream} {...ink(7)} /><RMGrid x={95} y={y - 145} w={390} h={170} />
  <rect x={-20} y={y + 20} width={1120} height={320} fill={P.blueD} {...ink(8)} />{[...Array(8)].map((_, i) => <path key={i} d={`M${-20 + i * 150} ${y + 60} q75 30 150 0`} fill="none" stroke={P.blue} strokeWidth="10" />)}</g>);

/* 1 — hook: Mae at her laptop; APPLICATION SENT; the envelope flies off; Otto strolls past behind; SECRET stamp on KNOWS */
function SRHook({ T, t, beats }) {
  const nj = b(beats, 1, 0.4), nw = b(beats, 2, 0.9), kn = b(beats, 3, 1.4), fly = EO((t - nj) / 0.7);
  return (<g><RMBg kind="red" />
    <RMChip x={540} y={170} text="OFFICE · 4:55 PM" size={42} pop={t / 0.25} />
    {t > nw && <g opacity={cl((t - nw) / 0.3)}><RMOtto x={lp(1240, 860, EO((t - nw) / 0.8))} y={560} s={0.36} mouth="flat" brow="angry" lid={0.4} look={[-0.6, 0]} /></g>}
    <RMMae x={330} y={760} s={0.6} mouth="flat" brow={t > kn ? 'sad' : 'flat'} lid={0.3} look={t > nw ? [0.9, -0.2] : [0.3, 0.8]} />
    <Desk y={1170} />
    <Laptop x={720} y={1170} s={0.62}>{Tx(0, -20, 64, P.blk, 'NEW JOB')}{Tx(0, 60, 54, P.green, t > nj ? 'APPLIED ✓' : 'APPLY')}</Laptop>
    {t > nj && <Env x={lp(720, 980, fly)} y={lp(980, 300, fly)} s={0.6} rot={20 * fly} />}
    {t > kn && <g transform={`translate(320 1330) rotate(-8) scale(${BK((t - kn) / 0.3)})`}><rect x={-200} y={-60} width={400} height={120} fill="none" stroke={P.red} strokeWidth="12" />{Tx(0, 34, 100, P.red, 'SECRET')}</g>}</g>);
}
/* 2 — the predicted hard part: a meeting; Otto asks around the table; Mae sweats on MEETINGS */
function SRMeeting({ T, t, beats }) {
  const hp = b(beats, 1, 0.4), hi = b(beats, 2, 0.9), mt = b(beats, 3, 1.4);
  return (<g><RMBg kind="redDark" />
    <RMChip x={540} y={170} text="TEAM MEETING · 10:00" size={42} pop={t / 0.25} />
    <RMOtto x={790} y={700} s={0.48} mouth={t > mt ? 'open' : 'flat'} brow="angry" lid={0.3} look={[-0.8, 0]} />
    <RMMae x={290} y={760} s={0.52} mouth="flat" brow={t > mt ? 'sad' : 'flat'} lid={t > hi ? 0.1 : 0.3} wide={t > mt} look={[0.6, -0.3]} />
    <Desk y={1130} />
    {t > hp && [0, 1, 2].map((i) => <g key={i} transform={`translate(${280 + i * 260} 1220) scale(${BK((t - hp - i * 0.1) / 0.3)})`}><rect x={-80} y={-30} width={160} height={60} fill={P.cream} {...ink(5)} /></g>)}
    {t > hi && <RMChip x={290} y={330} text="ACT NORMAL" size={44} col={P.cream} pop={(t - hi) / 0.25} rot={-0.05} />}
    <RMSpeech x={720} y={330} text="ANY NEWS?" size={84} col={P.cream} k={(t - mt) / 0.3} />
    {t > mt && [0, 1].map((i) => <path key={i} d={`M${190 + i * 210} ${460 + ((t - mt) * 200 + i * 60) % 120} q14 22 0 30 q-14 -8 0 -30z`} fill={P.cyan} {...ink(3)} />)}</g>);
}
/* 3 — snapback: lights go out; Mae alone at night; the bulb swings; The Doubt pops up beside her on ALONE */
function SRTwist({ T, t, beats }) {
  const np = b(beats, 0, 0.05), hw = b(beats, 2, 0.8), al = b(beats, 3, 1.2);
  return (<g><RMBg kind="dark" />
    <g transform={`rotate(${6 * osc(T, 2.2)} 540 0)`}><RMBulb x={540} y={330} T={T} on={t > hw} /></g>
    <RMTitle lines={[['NOPE.', P.cream, 150]]} y={170} a={cl((t - np) / 0.2) * (1 - cl((t - hw) / 0.3))} />
    <RMMae x={540} y={820} s={0.58} mouth="frown" brow="sad" lid={0.5} look={[0, -0.6]} />
    {t > al && <RMDoubt x={860} y={lp(1300, 820, EO((t - al) / 0.4))} s={0.42} T={T} mood="sly" look={[-0.8, 0]} />}
    {t > al && <RMChip x={540} y={1330} text="ALONE" size={70} col={P.cream} pop={(t - al) / 0.25} rot={-0.03} />}</g>);
}
/* 4 — the study: Columbia chip; a counter runs to 13,000 while locked envelopes pile up */
function SRStudy({ T, t, beats }) {
  const cr = b(beats, 1, 0.4), sc = b(beats, 3, 1.2), n = Math.round(13000 * EO((t - sc) / 0.8));
  return (<g><RMBg kind="blue" />
    <RMChip x={540} y={170} text="SLEPIAN, CHUN & MASON · 2017" size={34} pop={t / 0.25} />
    {t > cr && <RMChip x={540} y={290} text="COLUMBIA · 10 STUDIES" size={38} col={P.cream} pop={(t - cr) / 0.25} rot={0.03} />}
    {t > cr && [...Array(14)].map((_, i) => { const k = EO((t - cr - i * 0.08) / 0.4); return k > 0 && <Env key={i} x={200 + (i % 7) * 115} y={lp(1500, 1260 - Math.floor(i / 7) * 120, k)} s={0.5} rot={(hsh(i) - 0.5) * 30} col={i % 3 ? P.cream : P.pink} />; })}
    {t > sc && <g>{Tx(540, 820, 260, P.yel, n.toLocaleString('en-US'))}{Tx(540, 920, 70, P.cream, 'SECRETS', 'middle', OS)}</g>}
    {t > sc && <Lock x={540} y={1080} s={0.6 * BK((t - sc - 0.3) / 0.3)} />}</g>);
}
/* 5 — the result: two tally bars; HAD TO HIDE IT, then MIND DRIFTED TO IT grows to twice the height; x2 chip */
function SRResult({ T, t, beats }) {
  const md = b(beats, 0, 0.1), tw = b(beats, 2, 0.9), hd = b(beats, 3, 1.4);
  const bar = (x, v, col, lab1, lab2) => (<g><rect x={x - 110} y={1300 - v} width={220} height={v} fill={col} {...ink(8)} />
    {[...Array(Math.floor(v / 60))].map((_, i) => <path key={i} d={`M${x - 70} ${1280 - i * 60} h140`} stroke={P.blk} strokeWidth="6" opacity="0.5" />)}
    {Tx(x, 1360, 40, P.cream, lab1, 'middle', OS)}{Tx(x, 1405, 40, P.cream, lab2, 'middle', OS)}</g>);
  return (<g><RMBg kind="redDark" />
    <RMChip x={540} y={170} text="HOW OFTEN?" size={50} pop={t / 0.25} />
    {t > md && bar(760, lp(40, 700, EO((t - tw) / 0.7)) * (t > tw ? 1 : 0.06), P.yel, 'MIND DRIFTED', 'TO IT')}
    {t > md && bar(320, lp(20, 350, EO((t - hd) / 0.6)) * (t > hd ? 1 : 0.06), P.cream, 'HAD TO', 'HIDE IT')}
    {t > tw + 0.5 && <g transform={`translate(760 480) scale(${BK((t - tw - 0.5) / 0.3)}) rotate(-8)`}><circle r={90} fill={P.blue} {...ink(7)} />{Tx(0, 36, 110, P.yel, '×2')}</g>}</g>);
}
/* 6 — the name: a scale: HIDING light, DRIFTING heavy; the drifting pan sinks on DOWN; Mae's head droops */
function SRName({ T, t, beats }) {
  const dr = b(beats, 0, 0.1), hd = b(beats, 1, 0.6), dn = b(beats, 3, 1.4), tilt = lp(0, 0.24, EO((t - dn) / 0.6));
  return (<g><RMBg kind="red" />
    <RMTitle lines={[['WHAT', P.cream, 110], ['HURTS', P.yel, 160]]} y={150} a={cl(t / 0.25)} />
    <RMScale tilt={tilt} left={(x, y) => (t > hd ? <g>{Tx(x, y - 150, 64, P.cream, 'HIDING')}<Lock x={x} y={y - 40} s={0.4} /></g> : null)}
      right={(x, y) => (t > dr ? <g><circle cx={x} cy={y - 120} r={120} fill={P.yel} {...ink(7)} /><WordRing cx={x} cy={y - 120} r={95} T={T} text="WHAT IF" /><WordRing cx={x} cy={y - 120} r={50} T={T} text="?" col={P.red} dir={-1} />{Tx(x, y - 270, 64, P.yel, 'DRIFTING')}</g> : null)} />
    {t > dn && <g transform={`translate(260 560) rotate(${lp(0, 14, EO((t - dn) / 0.5))})`}><RMMae x={0} y={0} s={0.22} body={false} mouth="frown" brow="sad" lid={0.6} look={[0, 0.6]} /></g>}
    {t > dn && <RMChip x={800} y={560} text="LOWER WELL-BEING" size={36} col={P.cream} pop={(t - dn) / 0.25} rot={0.04} />}</g>);
}
/* 7 — payoff: the meeting chip gets crossed out; 2:00 AM alarm clock; Mae in bed, replay rings spin around her head */
function SRPayoff({ T, t, beats }) {
  const mt = b(beats, 1, 0.4), dr = b(beats, 2, 0.9), am = b(beats, 4, 1.8);
  return (<g><RMBg kind="dark" />
    {t > am && <RMLoopRings T={T} text="THE JOB · THE JOB ·" cx={330} cy={760} />}
    <Bed y={1060} />
    <g transform="translate(290 900) rotate(-80)"><RMMae x={0} y={0} s={0.34} body={false} mouth="flat" brow="sad" lid={t > am ? 0 : 0.5} wide={t > am} look={[0, -1]} /></g>
    {t > mt && <g><RMChip x={760} y={330} text="MEETINGS" size={50} col={P.cream} pop={(t - mt) / 0.25} />
      {t > dr && <path d={`M600 330 L${lp(600, 920, EO((t - dr) / 0.3))} 330`} stroke={P.red} strokeWidth="14" strokeLinecap="round" />}</g>}
    {t > am && <g><RMAlarm x={800} y={760} T={T} s={0.7} ring={1} />{Tx(800, 1000, 90, P.yel, '2:00 AM')}</g>}</g>);
}
/* 8 — end: KEEPING ONE?; a padlock clicks shut; share arrow to a friend with a finger to the lips; HIDING A SECRET chip */
function SREnd({ T, t, beats }) {
  const sd = b(beats, 1, 0.5), sc = b(beats, 4, 1.8), k = EO((t - sd) / 0.5);
  return (<g><RMBg kind="blue" />
    <RMTitle lines={[['KEEPING', P.cream, 140], ['ONE?', P.yel, 170]]} y={170} a={cl(t / 0.25)} />
    <Lock x={200} y={830} s={0.9} open={1 - EO(t / 0.4)} />
    {t > sd && <path d={`M330 830 H${lp(330, 600, k)}`} stroke={P.cream} strokeWidth="16" strokeDasharray="36 24" strokeDashoffset={-T * 80} />}
    {t > sd && <path d="M580 790 L640 830 L580 870" fill="none" stroke={P.cream} strokeWidth="16" strokeLinecap="round" opacity={k} />}
    {t > sd + 0.3 && <g><RMHuman who={{ skin: P.yel, skinD: '#D9A62A', hair: 'flat', hairCol: P.blk, moustache: false, jacket: P.red }} x={840} y={780} s={0.42} mouth="flat" brow="up" lid={0.3} look={[-0.6, 0]} />
      <rect x={828} y={780} width={24} height={110} rx={12} fill={P.yel} {...ink(5)} /></g>}
    {t > sc && <RMChip x={540} y={1330} text="HIDING A SECRET" size={50} pop={(t - sc) / 0.25} rot={-0.03} />}</g>);
}

Object.assign(window, { SRHook, SRMeeting, SRTwist, SRStudy, SRResult, SRName, SRPayoff, SREnd });
})();
