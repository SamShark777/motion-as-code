// art.jsx — "That Small Kindness Isn't 'Nothing'" (Lila ep. 16, with Arthur + The Doubt; retro modern illustration).
// Kumar & Epley 2023 (JEP: General 152(1), online 2022, "A little good goes an unexpectedly long way"): in Chicago's Maggie
// Daley Park, people gave a hot chocolate to a stranger and predicted the stranger's mood (scale -5 to +5): givers guessed
// ~2.7, recipients reported ~3.5. Givers focus on the object, recipients on the warmth of the act. Full 1080x1920 frames;
// captions at y ~1540 (1600 on the result line), faces and numbers stay out of y 1420-1660. 8 lines / ~74 words;
// every scene has >= 2 beat-driven events.
(function () {
const { P, clamp: cl, lerp: lp, eo: EO, back: BK, osc, hsh, pts, ink } = RM;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const T2 = (x, y, s, fill, txt, anchor = 'middle') => (<g><text x={x + 8} y={y + 8} textAnchor={anchor} fontFamily="'Bebas Neue', sans-serif" fontSize={s} letterSpacing="4" fill={P.blk}>{txt}</text>
  <text x={x} y={y} textAnchor={anchor} fontFamily="'Bebas Neue', sans-serif" fontSize={s} letterSpacing="4" fill={fill}>{txt}</text></g>);

/* a paper cup of hot chocolate at (x,y) (bottom centre), steam wisps drift with T */
const Cup = ({ x, y, s = 1, T = 0, steam = 1 }) => (<g transform={`translate(${x} ${y}) scale(${s})`}>
  {steam > 0 && [-40, 0, 40].map((dx, i) => <path key={i} d={`M${dx} -330 q${24 * osc(T, 1.1, i * 0.3)} -50 0 -100 q${-24 * osc(T, 1.1, i * 0.3)} -50 0 -100`} fill="none" stroke={P.cream} strokeWidth="12" strokeLinecap="round" opacity={0.75 * steam} />)}
  <path d={pts([[-110, -280], [110, -280], [85, 0], [-85, 0]])} fill={P.cream} {...ink(7)} />
  <path d={pts([[-100, -190], [100, -190], [92, -100], [-92, -100]])} fill={P.redD} {...ink(6)} />
  <rect x={-125} y={-320} width={250} height={44} rx={10} fill={P.blk} /><rect x={-95} y={-345} width={190} height={30} rx={8} fill={P.blk} /></g>);
/* anonymous strangers (not cast): plain faces drawn with the kit's Human */
const STR = [{ skin: P.cream, skinD: '#D9C2A0', hair: 'bob', hairCol: P.blk, jacket: P.blue, moustache: false },
  { skin: P.yel, skinD: '#D9A62A', hair: 'bald', hairCol: P.blk, jacket: P.green, moustache: false },
  { skin: P.pink, skinD: P.pinkD, hair: 'curly', hairCol: P.blk, jacket: P.blk, moustache: false }];
/* falling snowflakes over the whole frame */
const Snow = ({ T, n = 28 }) => <g>{[...Array(n)].map((_, i) => { const y = ((hsh(i) * 1920 + T * (60 + hsh(i + 9) * 60)) % 2000) - 40, x = hsh(i + 3) * 1080 + 20 * Math.sin(T + i);
  return <circle key={i} cx={x} cy={y} r={5 + hsh(i + 5) * 7} fill={P.cream} opacity="0.85" />; })}</g>;
/* little hearts rising from (x,y), k = seconds since start */
const Hearts = ({ x, y, k, n = 6 }) => (k <= 0 ? null : <g>{[...Array(n)].map((_, i) => { const u = (k * 0.7 + hsh(i * 5.3)) % 1, hx = x + (hsh(i * 2.1) - 0.5) * 320, hy = y - u * 360;
  return <path key={i} transform={`translate(${hx} ${hy}) scale(${1.4 + hsh(i) * 0.8})`} d="M0 10 C-26 -8 -14 -30 0 -16 C14 -30 26 -8 0 10z" fill={i % 2 ? P.pink : P.yel} {...ink(4)} opacity={cl(4 * (1 - u))} />; })}</g>);
/* a -5..+5 mood scale (horizontal), a marker at value v drawn when k > 0 */
const Ruler = ({ y, v, k, col, label }) => {
  const X = (n) => 140 + (n + 5) * 80;
  return (<g><rect x={120} y={y - 18} width={840} height={36} fill={P.cream} {...ink(6)} />
    {[...Array(11)].map((_, i) => <g key={i}><path d={`M${X(i - 5)} ${y - 18} v-26`} {...ink(5)} /><text x={X(i - 5)} y={y - 56} textAnchor="middle" fontFamily="'Oswald', sans-serif" fontWeight="700" fontSize="30" fill={P.cream}>{i - 5}</text></g>)}
    {k > 0 && <g transform={`translate(${X(lp(0, v, EO(k)))} ${y + 70})`}><path d={pts([[0, -50], [-34, 10], [34, 10]])} fill={col} {...ink(6)} />
      <rect x={-90} y={14} width={180} height={88} fill={col} {...ink(6)} /><text x="0" y="78" textAnchor="middle" fontFamily="'Bebas Neue', sans-serif" fontSize="76" fill={P.blk}>{(lp(0, v, EO(k))).toFixed(1)}</text>
      <text x="0" y="150" textAnchor="middle" fontFamily="'Oswald', sans-serif" fontWeight="700" fontSize="38" fill={P.cream}>{label}</text></g>}</g>);
};

/* 1 — hook: snowy morning; Lila with two cups; Arthur shivering at the right; SPARE chip on the second cup */
function KCHook({ T, t, beats }) {
  const sp = b(beats, 2, 0.8), hc = b(beats, 3, 1.2), ar = b(beats, 4, 1.8), fr = b(beats, 5, 2.3);
  const shiver = t > ar ? 6 * Math.sin(T * 40) : 0;
  return (<g><RMBg kind="blue" /><Snow T={T} />
    <RMChip x={540} y={170} text="7:50 AM · −3°C" size={42} pop={t / 0.25} />
    <RMLila x={330} y={760} s={0.62} mouth="flat" brow="flat" lid={0.3} look={[0.8, 0.2]} />
    <Cup x={240} y={1300} s={0.8} T={T} />{t > sp && <Cup x={470} y={1320} s={0.9 * BK((t - sp) / 0.3)} T={T} />}
    {t > hc && <RMChip x={470} y={960} text="SPARE" size={40} col={P.cream} pop={(t - hc) / 0.25} rot={0.06} />}
    {t > ar && <g transform={`translate(${shiver} 0)`}><RMArthur x={830} y={760} s={0.5} mouth="frown" brow="sad" lid={0.4} look={[-0.6, 0]} stress /></g>}
    {t > fr && <RMChip x={830} y={430} text="FROZEN" size={40} col={P.cyan} pop={(t - fr) / 0.25} rot={-0.05} />}</g>);
}
/* 2 — the Doubt climbs on Lila's shoulder: IT'S NOTHING speech, then WEIRD; Lila's hand pulls the cup back */
function KCDoubt({ T, t, beats }) {
  const nt = b(beats, 0, 0.1), mb = b(beats, 2, 1.0), wd = b(beats, 3, 1.5), back = EO((t - mb) / 0.6);
  return (<g><RMBg kind="blue" />
    <RMLila x={420} y={820} s={0.72} mouth={t > wd ? 'frown' : 'flat'} brow={t > wd ? 'sad' : 'flat'} lid={0.35} look={[0.6, -0.4]} />
    <Cup x={lp(760, 640, back)} y={1380} s={0.85} T={T} />
    <RMDoubt x={860} y={lp(1100, 640, EO((t - nt) / 0.5))} s={0.55} T={T} mood={t > wd ? 'worried' : 'sly'} look={[-0.8, 0.2]} />
    <RMSpeech x={680} y={260} text="IT'S NOTHING" size={78} k={(t - nt - 0.2) / 0.3} />
    {t > wd && <RMChip x={300} y={460} text="WEIRD?" size={64} pop={(t - wd) / 0.25} rot={-0.06} />}</g>);
}
/* 3 — snapback: WRONG title; the cup grows huge and glows; Arthur's face pops in the steam */
function KCTwist({ T, t, beats }) {
  const bg = b(beats, 2, 0.9), k = EO((t - bg) / 0.6);
  return (<g><RMBg kind="redDark" />
    <RMTitle lines={[['WRONG.', P.cream, 150]]} y={200} a={cl(t / 0.2)} />
    {t > bg && [...Array(14)].map((_, i) => { const a = i / 14 * Math.PI * 2 + T * 0.3; return <path key={i} d={`M${540 + Math.cos(a) * 260} ${980 + Math.sin(a) * 260} L${540 + Math.cos(a) * (260 + 260 * k)} ${980 + Math.sin(a) * (260 + 260 * k)}`} stroke={P.yel} strokeWidth="18" strokeLinecap="round" />; })}
    <Cup x={540} y={1340} s={lp(0.8, 1.5, k)} T={T} />
    {t > bg + 0.3 && <RMArthur x={540} y={560} s={0.36} mouth="smile" brow="up" lid={0.1} body={false} look={[0, 0.3]} />}
    {t > bg && <RMChip x={540} y={1350} text="BIGGER THAN YOU THINK" size={44} pop={(t - bg - 0.2) / 0.25} />}</g>);
}
/* 4 — the study: Chicago park map card; hot-chocolate kiosk; cups hop from givers to strangers; MOOD? cards */
function KCStudy({ T, t, beats }) {
  const gv = b(beats, 1, 0.5), hc = b(beats, 2, 1.0), md = b(beats, 4, 2.0);
  return (<g><RMBg kind="blue" /><Snow T={T} n={16} />
    <RMChip x={540} y={170} text="MAGGIE DALEY PARK · CHICAGO" size={34} pop={t / 0.25} />
    <rect x={120} y={300} width={360} height={300} fill={P.red} {...ink(7)} /><path d={pts([[90, 300], [300, 220], [510, 300]])} fill={P.yel} {...ink(7)} />
    <text x={300} y={470} textAnchor="middle" fontFamily="'Bebas Neue', sans-serif" fontSize="70" fill={P.cream}>HOT CHOC</text>
    {[0, 1, 2].map((i) => { const k = EO((t - gv - i * 0.25) / 0.6), y0 = 720 + i * 220;
      return (<g key={i}>
        <RMHuman who={['lila', 'mae', 'arthur'][i]} x={220} y={y0} s={0.2} body={false} mouth="smile" brow="up" lid={0.2} look={[1, 0]} />
        <RMHuman who={STR[i]} x={860} y={y0} s={0.2} body={false} mouth={t > md ? 'smile' : 'flat'} brow="up" lid={0.3} look={[-1, 0]} />
        {t > hc && <Cup x={lp(330, 740, k)} y={y0 + 70 - 60 * Math.sin(Math.PI * k)} s={0.38} T={T} steam={0.6} />}
        {t > md && <RMChip x={860} y={y0 + 105} text="MOOD?" size={30} col={P.cream} pop={(t - md - i * 0.1) / 0.25} />}</g>); })}
    {t > gv && <RMChip x={220} y={640} text="GIVERS" size={34} pop={(t - gv) / 0.25} />}
    {t > gv + 0.3 && <RMChip x={860} y={640} text="STRANGERS" size={34} col={P.cream} pop={(t - gv - 0.3) / 0.25} />}</g>);
}
/* 5 — the result: -5..+5 scale; GUESS marker slides to 2.7, then REAL to 3.5 with a glow */
function KCResult({ T, t, beats }) {
  const g = b(beats, 1, 0.6), r = b(beats, 3, 1.8);
  return (<g><RMBg kind="redDark" />
    <RMChip x={540} y={170} text="MOOD SCALE  −5 … +5" size={42} pop={t / 0.25} />
    <Ruler y={460} v={2.7} k={cl((t - g) / 0.6)} col={P.cream} label="GIVERS GUESSED" />
    {t > r && <circle cx={140 + 8.5 * 80} cy={1000} r={240 * EO((t - r) / 0.5)} fill={P.yel} opacity="0.18" />}
    <Ruler y={900} v={3.5} k={cl((t - r) / 0.6)} col={P.yel} label="STRANGERS FELT" />
    {t > r + 0.6 && <RMChip x={540} y={1300} text="MORE THAN GUESSED" size={46} col={P.cream} pop={(t - r - 0.6) / 0.25} />}</g>);
}
/* 6 — the name: scale; giver's pan holds just a cup, recipient's pan holds a big heart; tips to WARMTH */
function KCName({ T, t, beats }) {
  const ud = b(beats, 1, 0.5), dr = b(beats, 3, 1.3), wm = b(beats, 5, 2.2), tilt = lp(0, 0.22, EO((t - wm) / 0.6));
  return (<g><RMBg kind="red" />
    <RMTitle lines={[['WE UNDERVALUE', P.cream, 100], ['KINDNESS', P.yel, 150]]} y={170} a={cl((t - ud) / 0.3)} />
    <RMScale tilt={-tilt} left={(x, y) => (t > dr ? <g><Cup x={x} y={y + 200} s={0.45} T={T} /><text x={x} y={y + 290} textAnchor="middle" fontFamily="'Oswald', sans-serif" fontWeight="700" fontSize="40" fill={P.cream}>THE DRINK</text></g> : null)}
      right={(x, y) => (t > wm ? <g><path transform={`translate(${x} ${y + 140}) scale(${4 * BK((t - wm) / 0.3)})`} d="M0 10 C-26 -8 -14 -30 0 -16 C14 -30 26 -8 0 10z" fill={P.red} {...ink(2)} /><text x={x} y={y + 290} textAnchor="middle" fontFamily="'Oswald', sans-serif" fontWeight="700" fontSize="40" fill={P.cream}>THE WARMTH</text></g> : null)} />
    {t > dr && <RMChip x={250} y={620} text="YOU" size={40} pop={(t - dr) / 0.25} />}
    {t > wm && <RMChip x={830} y={620} text="THEM" size={40} col={P.cream} pop={(t - wm) / 0.25} />}</g>);
}
/* 7 — payoff: Lila hands the cup over; Arthur's ice crust cracks off, he smiles; the Doubt shrinks and dozes */
function KCPayoff({ T, t, beats }) {
  const hd = b(beats, 0, 0.1), th = b(beats, 2, 1.0), qt = b(beats, 4, 2.0), k = EO((t - hd) / 0.7), dz = EO((t - qt) / 0.6);
  return (<g><RMBg kind="blue" />
    <RMLila x={300} y={820} s={0.6} mouth="smile" brow="up" lid={0.25} look={[0.8, 0]} />
    <RMArthur x={800} y={820} s={0.6} mouth={t > th ? 'smile' : 'frown'} brow={t > th ? 'up' : 'sad'} lid={t > th ? 0.15 : 0.4} look={[-0.7, 0.3]} />
    <Cup x={lp(380, 600, k)} y={1300} s={0.6} T={T} />
    {t < th + 0.5 && <g opacity={1 - cl((t - th) / 0.5)}>{[...Array(9)].map((_, i) => { const dx = (hsh(i) - 0.5) * 300, fall = t > th ? (t - th) * 900 * (0.6 + hsh(i + 4)) : 0;
      return <path key={i} d={pts([[800 + dx, 560 + fall], [840 + dx, 600 + fall], [800 + dx, 640 + fall], [770 + dx, 600 + fall]])} fill={P.cyan} {...ink(4)} />; })}</g>}
    {t > th && <Hearts x={800} y={520} k={t - th} n={5} />}
    <RMDoubt x={160} y={lp(480, 520, dz)} s={lp(0.32, 0.18, dz)} T={T} mood="sly" blink={t > qt ? 0.95 : 0} />
    {t > qt && <text x={210} y={380} fontFamily="'Bebas Neue', sans-serif" fontSize="70" fill={P.cream} opacity={cl((t - qt) / 0.3)}>Z z z</text>}
    {t > qt && <RMChip x={330} y={230} text="QUIET" size={48} col={P.cream} pop={(t - qt) / 0.25} rot={-0.05} />}</g>);
}
/* 8 — end: two cups clink; WHO'D GET YOURS?; a stamped tag IT'S NOTHING crossed out */
function KCEnd({ T, t, beats }) {
  const sd = b(beats, 1, 0.6), nt = b(beats, 4, 2.0), k = EO((t - sd) / 0.5);
  return (<g><RMBg kind="redDark" /><Snow T={T} n={14} />
    <RMTitle lines={[["WHO'D GET", P.cream, 120], ['YOURS?', P.yel, 150]]} y={200} a={cl(t / 0.25)} />
    <g transform={`rotate(${-12 * k} 400 1200)`}><Cup x={lp(300, 440, k)} y={1250} s={0.9} T={T} /></g>
    <g transform={`rotate(${12 * k} 680 1200)`}><Cup x={lp(780, 640, k)} y={1250} s={0.9} T={T} /></g>
    {t > sd + 0.5 && <RMBolt x={540} y={760} len={120} ang={-1.57} seed={3} T={T} />}
    {t > nt && <g><RMChip x={540} y={600} text="'IT'S NOTHING'" size={54} col={P.cream} pop={(t - nt) / 0.25} />
      <path d={`M300 ${600} L${lp(300, 780, EO((t - nt - 0.25) / 0.3))} 600`} stroke={P.red} strokeWidth="16" strokeLinecap="round" /></g>}</g>);
}

Object.assign(window, { KCHook, KCDoubt, KCTwist, KCStudy, KCResult, KCName, KCPayoff, KCEnd });
})();
