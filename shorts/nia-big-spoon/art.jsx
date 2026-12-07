// art.jsx — "A Bigger Spoon Makes You Eat More. You Won't Notice." (Nia ep. 6, with Theo; ted-MG motion graphics; pattern: test).
// Geier, Rozin & Doros 2006 (Psychological Science 17:521, "Unit bias"): a bowl of M&Ms in an apartment building lobby with the
// serving-spoon size varied; passers-by tended to take one spoonful whatever its size, so a bigger spoon meant more M&Ms taken.
// Piles and bars are shapes only (no invented counts). Full 1080x1920 frames; captions at y ~1480, so faces, numbers and labels
// stay out of y 1370-1590. 8 lines / ~78 words; every scene has >= 2 beat-driven events.
(function () {
const { AMB: A, RED: R, INK: K, CREAM: C, clamp: cl, lerp: lp, sm: SM, eo: EO, back: BK, blink: BL, osc, hsh } = MG;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const MMC = ['#e5483b', '#f6b92e', '#3f7fbf', '#4f9d78', '#8c5a3c', '#f08a4b'];

/* a heap of M&Ms: n candies in a dome of radius w around (x,y) */
function Heap({ x, y, w = 120, n = 20, seed = 1, k = 1 }) {
  if (k <= 0) return null;
  const out = [];
  for (let i = 0; i < n; i++) {
    const u = hsh(seed * 31 + i * 7.3) * 2 - 1, v = hsh(seed * 17 + i * 3.1);
    const px = x + u * w * (1 - v * 0.5), py = y - v * w * 0.55 * (1 - Math.abs(u) * 0.6);
    out.push(<g key={i}><ellipse cx={px} cy={py} rx="17" ry="13" fill={MMC[i % 6]} stroke={K} strokeWidth="4" /><ellipse cx={px - 4} cy={py - 4} rx="5" ry="3" fill="#fff" opacity="0.5" /></g>);
  }
  return <g transform={`translate(${x} ${y}) scale(${BK(k)}) translate(${-x} ${-y})`}>{out}</g>;
}
/* a glass bowl full of M&Ms */
function Bowl({ x, y, s = 1 }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <Heap x={0} y={-10} w={190} n={34} seed={3} />
    <path d="M-230 -20 Q-220 150 0 160 Q220 150 230 -20 Z" fill="#cfe7f2" fillOpacity="0.55" stroke={K} strokeWidth="8" />
    <ellipse cx="0" cy="-20" rx="230" ry="34" fill="none" stroke={K} strokeWidth="8" />
    <rect x="-90" y="158" width="180" height="26" rx="10" fill="#cfe7f2" stroke={K} strokeWidth="7" /></g>);
}
/* a serving spoon: bowl radius r, handle length; load = candies in it */
function Spoon({ x, y, r = 40, rot = -30, load = 0, seed = 5 }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={r * 0.6} y={-9} width={r * 4.2} height={18} rx="9" fill="#c9ced8" stroke={K} strokeWidth="6" />
    <ellipse cx="0" cy="0" rx={r * 1.1} ry={r * 0.8} fill="#dfe3ea" stroke={K} strokeWidth="7" />
    {load > 0 && <g transform={`rotate(${-rot})`}><Heap x={0} y={6} w={r * 0.85} n={Math.max(3, Math.round(r / 6))} seed={seed} k={load} /></g>}</g>);
}
function Card({ x, y, w, h, k = 1, edge = A, col = '#232a44', children }) {
  if (k <= 0) return null;
  return (<g transform={`translate(${x} ${y}) scale(${BK(k)})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx="30" fill={col} stroke={edge} strokeWidth="10" />{children}</g>);
}
const T2 = (x, y, s, fill, txt, anchor = 'middle') => <text x={x} y={y} textAnchor={anchor} fontFamily="'Bebas Neue', sans-serif" fontSize={s} fill={fill}>{txt}</text>;

/* 1 — hook: lobby table, Nia walks up to the bowl; on "She takes" her arm scoops; on ONE a 1 SCOOP chip */
function NSBowl({ T, t, beats }) {
  const bowl = b(beats, 1, 0.4), sc = b(beats, 3, 1.3), one = b(beats, 4, 1.8), u = SM(sc, sc + 0.5, t);
  return (<g><MGBg kind="wall" c1="#6b4f3a" c2="#3a2a22" />
    <rect x="-20" y="1120" width="1120" height="60" fill="#c98a4b" stroke={K} strokeWidth="8" /><rect x="-20" y="1180" width="1120" height="800" fill="#2a2230" />
    {t > bowl - 0.05 && <g transform={`translate(700 1000) scale(${BK((t - bowl + 0.05) / 0.3)})`}><Bowl x={0} y={0} s={1} /></g>}
    <MGBust x={300} y={720} r={130} who="nia" look={[0.8, 0.5]} brow={t > one ? 'up' : 'flat'} mouth={t > one ? 'grin' : 'smile'} bl={BL(T)} />
    {t > sc && <MGArm x1={400} y1={1020} x2={lp(520, 650, u)} y2={lp(1000, 940, u)} sleeve="#e8b33e" skin="#8d6346" w={70} />}
    {t > sc && <Spoon x={lp(600, 720, u)} y={lp(960, 900, u)} r={40} rot={-20} load={SM(sc + 0.3, sc + 0.6, t)} />}
    <MGChip x={540} y={180} text="LOBBY · 5:40 PM" size={42} pop={t / 0.25} />
    {t > one && <MGChip x={760} y={640} text="1 SCOOP" size={56} col={R} txt="#fff" pop={(t - one) / 0.25} />}</g>);
}
/* 2 — pause and pick: pause icon; a spoon grows (BIGGER SPOON); card A = same heap, card B = bigger heap */
function NSPick({ T, t, beats }) {
  const big = b(beats, 1, 0.5), ca = b(beats, 2, 1.0), cb = b(beats, 4, 1.8), g = SM(big, big + 0.5, t);
  return (<g><MGBg kind="navy" />
    <g transform={`translate(540 200) scale(${BK(t / 0.3)})`}><rect x="-60" y="-60" width="40" height="120" rx="10" fill="#fff" /><rect x="20" y="-60" width="40" height="120" rx="10" fill="#fff" /></g>
    {t > big && <g><Spoon x={420} y={430} r={lp(40, 80, g)} rot={-10} /><MGChip x={540} y={580} text="BIGGER SPOON" size={44} pop={(t - big) / 0.25} /></g>}
    <Card x={290} y={960} w={400} h={520} k={(t - ca) / 0.3}>{T2(-150, -170, 110, '#9aa3bf', 'A')}<Heap x={0} y={60} w={95} n={12} seed={9} />{T2(0, 200, 64, '#fff', 'THE SAME')}</Card>
    <Card x={790} y={960} w={400} h={520} k={(t - cb) / 0.3}>{T2(-150, -170, 110, A, 'B')}<Heap x={0} y={80} w={150} n={26} seed={11} />{T2(0, 200, 64, A, 'MORE')}</Card>
    {t > cb && T2(540, 990, 80, '#fff', 'OR')}</g>);
}
/* 3 — snapback: A gets a red X, B gets the ring; Nia pops in, eyebrows up */
function NSTwist({ T, t, beats }) {
  const r1 = b(beats, 1, 0.5), r2 = b(beats, 2, 1.0);
  return (<g><MGBg kind="navy" />
    <Card x={290} y={760} w={400} h={520}>{T2(-150, -170, 110, '#9aa3bf', 'A')}<Heap x={0} y={60} w={95} n={12} seed={9} />{T2(0, 200, 64, '#fff', 'THE SAME')}</Card>
    <Card x={790} y={760} w={400} h={520} edge={t > r2 ? R : A}>{T2(-150, -170, 110, A, 'B')}<Heap x={0} y={80} w={150} n={26} seed={11} />{T2(0, 200, 64, A, 'MORE')}</Card>
    {t > r1 && <MGChip x={290} y={430} text="FEELS RIGHT" size={40} col="#9aa3bf" pop={(t - r1) / 0.25} />}
    {t > r2 && <g><path d={`M150 620 L430 900 M430 620 L150 900`} stroke={R} strokeWidth="26" strokeLinecap="round" opacity={cl((t - r2) / 0.2)} />
      <MGRing cx={790} cy={760} rx={260} ry={320} p={SM(r2, r2 + 0.4, t)} /></g>}
    <MGHead x={540} y={1200} r={110} who="nia" look={[0.6, -0.6]} brow={t > r2 ? 'up' : 'flat'} browUp={t > r2 ? 1 : 0} mouth={t > r2 ? 'o' : 'smile'} bl={BL(T)} />
    <MGChip x={540} y={200} text="THE ANSWER" size={44} pop={t / 0.25} /></g>);
}
/* 4 — the study: an apartment lobby (mailboxes, door); the bowl on a stand; people walk past; PENN · 2006 chip */
function NSLobby({ T, t, beats }) {
  const p1 = b(beats, 1, 0.5), p2 = b(beats, 3, 1.3);
  return (<g><MGBg kind="wall" c1="#7a6a58" c2="#4a3e34" />
    <rect x="60" y="300" width="380" height="440" rx="10" fill="#b98e62" stroke={K} strokeWidth="8" />
    {[...Array(12)].map((_, i) => <g key={i}><rect x={80 + (i % 3) * 120} y={320 + Math.floor(i / 3) * 100} width="100" height="80" rx="6" fill="#d8b98a" stroke={K} strokeWidth="5" /><circle cx={160 + (i % 3) * 120} cy={360 + Math.floor(i / 3) * 100} r="6" fill={K} /></g>)}
    <rect x="700" y="260" width="300" height="620" rx="10" fill="#4a3426" stroke={K} strokeWidth="8" /><circle cx="960" cy="590" r="14" fill={A} stroke={K} strokeWidth="5" />
    <rect x="-20" y="1160" width="1120" height="800" fill="#3a2e28" />
    <rect x="470" y="930" width="160" height="240" fill="#c98a4b" stroke={K} strokeWidth="8" />
    <Bowl x={550} y={850} s={0.62} /><Spoon x={600} y={800} r={34} rot={-40} />
    {t > p1 && <MGPerson x={lp(-100, 1200, SM(p1, p1 + 2.6, t))} y={1300} s={2.2} who={MG.extra(3)} walk={T * 9} look={[0.5, 0]} />}
    {t > p2 && <MGPerson x={lp(1200, -100, SM(p2, p2 + 2.6, t))} y={1330} s={2.3} who={MG.extra(6)} walk={T * 9} look={[-0.5, 0]} />}
    <MGChip x={540} y={170} text="PENN · 2006" size={48} pop={t / 0.25} />
    {t > p2 && <MGChip x={550} y={620} text="HELP YOURSELF" size={34} col="#fff" pop={(t - p2) / 0.25} />}</g>);
}
/* 5 — result: small spoon -> small heap in a hand; big spoon -> big heap; MORE chip */
function NSScoops({ T, t, beats }) {
  const s2 = b(beats, 1, 0.6), more = b(beats, 2, 1.2);
  return (<g><MGBg kind="navy" />
    <Spoon x={200} y={480} r={55} rot={-15} load={SM(0.1, 0.4, t)} seed={21} />
    <Heap x={250} y={1040} w={100} n={11} seed={22} k={(t - 0.4) / 0.3} />
    {T2(250, 1200, 70, '#9aa3bf', 'SMALL SPOON')}
    {t > s2 && <Spoon x={620} y={500} r={120} rot={-15} load={SM(s2, s2 + 0.3, t)} seed={23} />}
    <Heap x={760} y={1080} w={220} n={40} seed={24} k={(t - more) / 0.3} />
    {t > s2 && T2(760, 1260, 70, A, 'BIG SPOON')}
    {t > more && <MGChip x={760} y={760} text="MORE" size={70} col={R} txt="#fff" pop={(t - more) / 0.25} />}
    <MGChip x={540} y={170} text="WHAT PEOPLE TOOK" size={40} col="#fff" pop={t / 0.25} /></g>);
}
/* 6 — unit bias: a big "1" while the spoon behind it grows; ONE SCOOP / ONE BAG / ONE SLICE chips pop */
function NSUnit({ T, t, beats }) {
  const b1 = b(beats, 1, 0.6), b2 = b(beats, 2, 1.1), b3 = b(beats, 3, 1.6), g = 0.6 + 0.4 * osc(T, 1.6);
  return (<g><MGBg kind="wall" c1="#3a2f5c" c2="#1d1730" />
    <Spoon x={420} y={760} r={70 * (1 + 0.5 * SM(b3, b3 + 0.8, t)) * (0.95 + 0.05 * g)} rot={-25} />
    <g transform={`translate(540 860) scale(${BK(t / 0.3)})`}>{T2(0, 160, 520, '#fff', '1')}</g>
    {t > b1 && <MGChip x={250} y={420} text="ONE SCOOP" size={44} pop={(t - b1) / 0.25} />}
    {t > b2 && <MGChip x={820} y={520} text="ONE BAG" size={44} col="#fff" pop={(t - b2) / 0.25} />}
    {t > b2 + 0.25 && <MGChip x={300} y={1200} text="ONE SLICE" size={44} col="#fff" pop={(t - b2 - 0.25) / 0.25} />}
    {t > b3 && <MGChip x={780} y={1220} text="ANY SIZE" size={50} col={R} txt="#fff" pop={(t - b3) / 0.25} />}
    <MGChip x={540} y={170} text="UNIT BIAS" size={56} pop={t / 0.25} /></g>);
}
/* 7 — payoff: Nia with her scoop; thought bubble "I CHOSE" gets struck; the spoon takes the credit; Theo raises an eyebrow */
function NSChose({ T, t, beats }) {
  const one = b(beats, 2, 1.1), sp = b(beats, 3, 1.5);
  return (<g><MGBg kind="wall" c1="#6b4f3a" c2="#3a2a22" />
    <MGBust x={360} y={800} r={140} who="nia" look={[0.7, 0.6]} brow={t > sp ? 'worried' : 'flat'} mouth={t > sp ? 'wave' : 'smile'} bl={BL(T)} />
    <Spoon x={640} y={1060} r={80} rot={-20} load={1} seed={31} />
    <MGBubble x={560} y={420} text="I CHOSE|THIS MUCH" size={42} k={t / 0.3} />
    {t > b(beats, 1, 0.5) && <path d="M380 380 L760 470" stroke={R} strokeWidth="18" strokeLinecap="round" opacity={cl((t - b(beats, 1, 0.5)) / 0.2)} />}
    {t > one && <MGChip x={300} y={1180} text="JUST ONE" size={48} pop={(t - one) / 0.25} />}
    {t > sp && <g><MGRing cx={660} cy={1060} rx={170} ry={120} p={SM(sp, sp + 0.4, t)} /><MGChip x={780} y={1240} text="THE SPOON DID IT" size={38} col={R} txt="#fff" pop={(t - sp) / 0.25} /></g>}
    {t > sp + 0.3 && <MGHead x={900} y={700} r={90} who="theo" look={[-1, 0.3]} brow="up" browUp={1} mouth="smile" bl={BL(T, 0.7)} />}</g>);
}
/* 8 — end: A or B chips, then a paper plane to the friend with the BIG spoon */
function NSEnd({ T, t, beats }) {
  const sh = b(beats, 1, 0.5), fr = b(beats, 3, 1.3), u = SM(sh, sh + 1.0, t);
  return (<g><MGBg kind="party" T={T} />
    {t < sh ? (<g>{T2(540, 760, 170, '#fff', 'A OR B?')}<MGChip x={380} y={950} text="A" size={90} col="#9aa3bf" pop={t / 0.25} /><MGChip x={700} y={950} text="B" size={90} pop={(t - 0.15) / 0.25} /></g>)
      : (<g>{u < 1 && <path transform={`translate(${lp(160, 640, u)} ${lp(900, 760, u) - Math.sin(u * Math.PI) * 160}) rotate(${lp(-20, 20, u)})`} d="M-60 0 L60 -36 L12 36 L0 10 Z" fill="#fff" stroke={K} strokeWidth="6" strokeLinejoin="round" />}
        <MGPerson x={780} y={1240} s={2.6} who="theo" look={[-0.5, 0]} mouth="grin" bl={BL(T)} />
        {t > fr && <Spoon x={900} y={930} r={90} rot={-60} load={1} seed={41} />}
        {t > fr && <MGChip x={540} y={330} text="THE BIG SPOON FRIEND" size={48} col={A} pop={(t - fr) / 0.25} />}</g>)}</g>);
}

Object.assign(window, { NSBowl, NSPick, NSTwist, NSLobby, NSScoops, NSUnit, NSChose, NSEnd });
})();
