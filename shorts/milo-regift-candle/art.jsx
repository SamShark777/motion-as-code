// art.jsx — "Regifting Hurts Way Less Than You Think" (Milo ep. 20, with Nia; ted-MG motion graphics).
// Adams, Flynn & Norton 2012 (Psychological Science; APS release "The Gifts We Keep On Giving"): five studies; people
// thinking about regifting basically equated it with throwing the gift away and expected givers to be offended; givers were
// less offended by regifting than regifters expected. No percentages used (the release gives none).
// Full 1080x1920 frames; captions at y ~1480, faces and numbers kept out of y 1370-1600. 9 lines; every scene has >= 2 beat events.
(function () {
const { AMB: A, RED: R, INK: K, clamp: cl, lerp: lp, eo: EO, back: BK, blink: BL, osc, extra } = MG;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const TX = (x, y, s, fill, txt, anchor = 'middle', font = "'Bebas Neue', sans-serif") => <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontSize={s} fill={fill}>{txt}</text>;
const OS = "'Oswald', sans-serif", GR = '#4fc27a', PAPER = '#f4efe4', BOX = '#d9534f', RIB = '#f6d36b';

/* pillar candle; lit 0..1 shows a flame + glow */
const Candle = ({ x, y, s = 1, lit = 0, T = 0 }) => (<g transform={`translate(${x} ${y}) scale(${s})`}>
  {lit > 0 && <MGGlow x={0} y={-150} r={220} col="#ffd27a" a={0.55 * lit} />}
  <rect x="-70" y="-120" width="140" height="200" rx="14" fill="#7fae8f" stroke={K} strokeWidth="8" />
  <rect x="-70" y="-30" width="140" height="44" fill="#f4efe4" stroke={K} strokeWidth="6" />{TX(0, 2, 34, K, 'WET PINE')}
  <line x1="0" y1="-120" x2="0" y2="-148" stroke={K} strokeWidth="6" />
  {lit > 0 && <path d={`M0 ${-150 - 60 * lit} Q${26 + 6 * osc(T, 0.3)} -170 0 -146 Q${-26 + 6 * osc(T, 0.37)} -170 0 ${-150 - 60 * lit} Z`} fill="#ffb03a" stroke={K} strokeWidth="5" />}
</g>);
/* wrapped gift box; k = pop */
const Gift = ({ x, y, s = 1, col = BOX, rot = 0, lid = 0 }) => (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
  <rect x="-110" y="-80" width="220" height="170" rx="10" fill={col} stroke={K} strokeWidth="8" />
  <rect x="-18" y="-80" width="36" height="170" fill={RIB} stroke={K} strokeWidth="6" />
  <g transform={`translate(0 ${-lid * 60}) rotate(${-lid * 14})`}><rect x="-124" y="-118" width="248" height="46" rx="8" fill={col} stroke={K} strokeWidth="8" />
    <rect x="-18" y="-118" width="36" height="46" fill={RIB} stroke={K} strokeWidth="6" />
    <path d="M0 -118 C-60 -190 -100 -130 0 -118 C100 -130 60 -190 0 -118 Z" fill={RIB} stroke={K} strokeWidth="7" /></g>
</g>);
/* offence gauge: v 0..1 */
const Gauge = ({ x, y, v = 0, s = 1, label = 'HOW OFFENDED' }) => { const a = (-200 + 220 * cl(v)) * Math.PI / 180; return (<g transform={`translate(${x} ${y}) scale(${s})`}>
  <path d="M-200 30 A200 200 0 0 1 200 30" fill="none" stroke="#3b4566" strokeWidth="60" />
  <path d="M-200 30 A200 200 0 0 1 -60 -160" fill="none" stroke={GR} strokeWidth="48" />
  <path d="M-60 -160 A200 200 0 0 1 100 -150" fill="none" stroke={A} strokeWidth="48" />
  <path d="M100 -150 A200 200 0 0 1 200 30" fill="none" stroke={R} strokeWidth="48" />
  <line x1="0" y1="30" x2={Math.cos(a) * 170} y2={30 + Math.sin(a) * 170} stroke="#fff" strokeWidth="16" strokeLinecap="round" /><circle cx="0" cy="30" r="24" fill="#fff" stroke={K} strokeWidth="6" />
  {TX(0, 110, 52, '#fff', label, 'middle', OS)}</g>); };

/* 1 — hook: Milo in his room holds the candle; NEVER USED ring; on REGIFT a fresh gift box wraps up beside him */
function MRHook({ T, t, beats }) {
  const c = b(beats, 0, 0.05), cd = b(beats, 1, 0.45), nu = b(beats, 2, 0.85), rg = b(beats, 3, 1.25);
  return (<g><MGBg kind="room" T={T} />
    <MGChip x={540} y={140} text="DEC 26 · 10:12 AM" size={44} pop={(t - c) / 0.25} />
    {t > cd && t < rg && <Candle x={760} y={880} s={BK((t - cd) / 0.3) * 1.3} />}
    {t > nu && t < rg && <MGRing cx={760} cy={830} rx={160} ry={230} p={(t - nu) / 0.5} />}
    {t > nu && t < rg && <MGChip x={760} y={540} text="NEVER USED" col={R} txt="#fff" size={40} pop={(t - nu) / 0.25} />}
    {t > rg && <Gift x={760} y={900} s={BK((t - rg) / 0.3) * 1.3} rot={-4} />}
    {t > rg && <MGChip x={760} y={600} text="TO: ???" size={44} pop={(t - rg - 0.15) / 0.25} />}
    <MGBust x={320} y={1140} r={150} who="milo" look={t > cd ? [0.8, -0.2] : [0, 0]} brow={t > rg ? 'angry' : 'flat'} mouth={t > rg ? 'grin' : t > nu ? 'wave' : 'flat'} bl={BL(T)} /></g>);
}
/* 2 — worry: Milo close-up sweating; thought bubble; on FINDS the giver (Aunt) pops with a red ring and a magnifier */
function MRWorry({ T, t, beats }) {
  const yw = b(beats, 0, 0.05), wi = b(beats, 1, 0.45), gv = b(beats, 2, 0.85), fd = b(beats, 3, 1.25);
  const aunt = extra(5);
  return (<g><MGBg kind="wall" T={T} c1="#3d4a6b" c2="#1f2740" />
    <MGBust x={420} y={1020} r={230} who="milo" look={t > gv ? [0.8, -0.6] : [0, -0.3]} brow="worried" mouth={t > fd ? 'o' : 'wave'} sweat={(T * 0.8) % 1} blush={t > fd ? 1 : 0} bl={BL(T)} />
    {t > wi && <MGBubble x={330} y={720} text="WHAT IF|THEY FIND OUT?" size={52} k={(t - wi) / 0.3} />}
    {t > gv && <g transform={`translate(830 330) scale(${BK((t - gv) / 0.3)})`}><circle r="150" fill="#f6e0c8" opacity="0.3" />
      <MGHead x={0} y={0} r={110} who={aunt} look={[-0.6, 0.2]} brow={t > fd ? 'angry' : 'flat'} mouth={t > fd ? 'frown' : 'smile'} bl={BL(T, 0.4)} /></g>}
    {t > gv && <MGChip x={830} y={510} text="AUNT JO · THE GIVER" size={36} pop={(t - gv - 0.1) / 0.25} />}
    {t > fd && <g transform={`translate(${lp(1100, 640, EO((t - fd) / 0.4))} 260) rotate(-25)`}><circle r="70" fill="#cfe7ff" opacity="0.6" stroke={K} strokeWidth="12" /><line x1="50" y1="50" x2="140" y2="140" stroke={K} strokeWidth="24" strokeLinecap="round" /></g>}
    {t > fd && <MGRing cx={830} cy={330} rx={170} ry={170} p={(t - fd) / 0.5} />}</g>);
}
/* 3 — snapback: offence gauge pinned in the red… on LESS the needle swings down to green; WAY LESS title */
function MRSnap({ T, t, beats }) {
  const tw = b(beats, 0, 0.05), md = b(beats, 1, 0.45), ls = b(beats, 2, 0.85), th = b(beats, 3, 1.25);
  const v = t > ls ? lp(0.92, 0.18, EO((t - ls) / 0.5)) : 0.92 + 0.03 * osc(T, 0.2);
  return (<g><MGBg kind="navy" T={T} />
    <Gauge x={540} y={760} v={v} s={BK((t - tw) / 0.3) * 1.5} label={t > ls ? 'ACTUAL' : 'YOUR GUESS'} />
    {t > md && t < ls && <MGChip x={540} y={1040} text="YOUR GUESS: FURIOUS" col={R} txt="#fff" size={40} pop={(t - md) / 0.25} />}
    {t > ls && <MGTitle lines={[["THEY'D MIND", '#fff', 110], ['WAY LESS', A, 180]]} y={150} a={cl((t - ls) / 0.2)} />}
    {t > th && <MGRing cx={420} cy={660} rx={140} ry={120} p={(t - th) / 0.5} />}
    <MGHead x={880} y={1250} r={100} who="milo" look={[-0.8, -0.6]} brow={t > ls ? 'up' : 'worried'} mouth={t > ls ? 'o' : 'wave'} bl={BL(T)} /></g>);
}
/* 4 — study: names chip; five study folders fan out one per beat; a gift icon stamps REGIFTING */
function MRStudy({ T, t, beats }) {
  const y = b(beats, 0, 0.05), fv = b(beats, 1, 0.45), ts = b(beats, 2, 0.85), rg = b(beats, 3, 1.25);
  return (<g><MGBg kind="dark" T={T} />
    <MGChip x={540} y={140} text="ADAMS, FLYNN & NORTON · 2012" size={38} pop={(t - y) / 0.25} />
    {t > y + 0.2 && <MGChip x={540} y={230} text="PSYCHOLOGICAL SCIENCE" size={30} outline pop={(t - y - 0.2) / 0.25} />}
    {[0, 1, 2, 3, 4].map((i) => { const k = (t - fv - i * 0.08) / 0.3; return k > 0 && (<g key={i} transform={`translate(${200 + i * 170} ${640 + (i % 2) * 40}) rotate(${-8 + i * 4}) scale(${BK(k)})`}>
      <path d="M-80 -110 L-20 -110 L0 -90 L80 -90 L80 110 L-80 110 Z" fill="#e8c27a" stroke={K} strokeWidth="7" strokeLinejoin="round" />
      {TX(0, 10, 44, K, 'STUDY')}{TX(0, 80, 80, R, String(i + 1))}</g>); })}
    {t > ts && <Gift x={540} y={1060} s={BK((t - ts) / 0.3)} />}
    {t > rg && <g transform={`translate(540 1060) rotate(-10) scale(${lp(2, 1, EO((t - rg) / 0.25))})`} opacity={cl((t - rg) / 0.1)}><rect x="-280" y="-70" width="560" height="140" rx="16" fill="rgba(13,10,20,.6)" stroke={A} strokeWidth="12" />{TX(0, 45, 120, A, 'REGIFTING')}</g>}</g>);
}
/* 5 — result: the regifter's mental math: gift → friend  =  gift → bin; on AWAY the gift drops into the bin */
function MRResult({ T, t, beats }) {
  const rg = b(beats, 0, 0.05), hl = b(beats, 1, 0.45), th = b(beats, 2, 0.85), aw = b(beats, 3, 1.25);
  const drop = EO((t - aw) / 0.45);
  return (<g><MGBg kind="navy" T={T} />
    <MGChip x={540} y={140} text="WHAT REGIFTERS THOUGHT" size={42} pop={(t - rg) / 0.25} />
    <g transform="translate(0 0)"><Gift x={290} y={460} s={0.8} col="#3f7fbf" />{TX(290, 640, 54, '#fff', 'REGIFT', 'middle', OS)}</g>
    {t > hl && <g transform={`translate(540 470) scale(${BK((t - hl) / 0.3)})`}>{TX(0, 50, 220, A, '=')}</g>}
    {t > th && <g transform={`translate(790 0) scale(1)`}>
      <path d="M-100 420 L100 420 L80 640 L-80 640 Z" fill="#6b7280" stroke={K} strokeWidth="8" strokeLinejoin="round" />
      <rect x="-120" y="390" width="240" height="40" rx="10" fill="#8a919e" stroke={K} strokeWidth="8" />
      {[-40, 0, 40].map((dx) => <line key={dx} x1={dx} y1="450" x2={dx * 0.8} y2="620" stroke={K} strokeWidth="6" />)}
      {TX(0, 720, 54, '#fff', 'BIN', 'middle', OS)}
      {t < aw + 0.45 && <Gift x={0} y={lp(260, 430, drop)} s={0.6} rot={lp(0, 30, drop)} />}</g>}
    {t > aw && <MGChip x={790} y={340} text="SAME HURT?" col={R} txt="#fff" size={42} pop={(t - aw) / 0.25} />}
    <MGPerson x={540} y={1300} s={2.4} who="milo" look={t > aw ? [0.7, -0.3] : [-0.7, -0.3]} mouth={t > aw ? 'o' : 'flat'} brow="worried" bl={BL(T, 0.3)} /></g>);
}
/* 6 — givers: bars EXPECTED (tall red) vs ACTUAL (short green); a row of givers relax on OFFENDED */
function MRGivers({ T, t, beats }) {
  const gv = b(beats, 0, 0.05), fl = b(beats, 1, 0.45), of = b(beats, 2, 0.85), ex = b(beats, 3, 1.25);
  const h1 = 560 * EO((t - gv) / 0.5), h2 = 560 * lp(1, 0.38, EO((t - of) / 0.5)) * EO((t - fl) / 0.4);
  return (<g><MGBg kind="navy" T={T} />
    {TX(540, 200, 60, '#fff', 'HOW OFFENDED WERE GIVERS?', 'middle', OS)}
    <line x1="160" y1="1000" x2="920" y2="1000" stroke="#fff" strokeWidth="8" />
    {h1 > 1 && <rect x="230" y={1000 - h1} width="260" height={h1} fill={R} stroke={K} strokeWidth="8" />}
    {h2 > 1 && <rect x="590" y={1000 - h2} width="260" height={h2} fill={t > of ? GR : '#8a919e'} stroke={K} strokeWidth="8" />}
    {TX(360, 1080, 50, '#fff', 'THEY GUESSED', 'middle', OS)}{TX(720, 1080, 50, '#fff', 'GIVERS FELT', 'middle', OS)}
    {t > of && <g transform={`translate(720 ${1000 - h2 - 90}) scale(${BK((t - of) / 0.3)})`}><circle r="64" fill="#fff" stroke={K} strokeWidth="7" /><circle cx="-22" cy="-12" r="9" fill={K} /><circle cx="22" cy="-12" r="9" fill={K} /><path d="M-30 18 Q0 46 30 18" fill="none" stroke={K} strokeWidth="8" strokeLinecap="round" /></g>}
    {t > ex && <MGChip x={540} y={1220} text="FAR LESS THAN EXPECTED" size={42} pop={(t - ex) / 0.25} />}</g>);
}
/* 7 — name: spotlight on Milo; a red no-gift taboo sign; on TABOO the title lands; then the sign shrinks into a thought bubble */
function MRName({ T, t, beats }) {
  const sg = b(beats, 1, 0.45), tb = b(beats, 2, 0.85), mh = b(beats, 3, 1.25);
  const shrink = EO((t - mh) / 0.5);
  return (<g><MGBg kind="stage" T={T} />
    <MGSpot x={540} yTop={-40} yBot={1330} wTop={160} wBot={760} a={0.42} />
    {t > tb && <MGTitle lines={[['THE REGIFTING', '#fff', 110], ['TABOO', A, 190]]} y={170} a={cl((t - tb) / 0.25)} />}
    {t > mh && <g><circle cx="610" cy="830" r="14" fill="#fff" stroke={K} strokeWidth="4" /><circle cx="650" cy="760" r="22" fill="#fff" stroke={K} strokeWidth="4" /></g>}
    {t > sg && <g transform={`translate(${lp(540, 760, shrink)} ${lp(680, 620, shrink)}) scale(${BK((t - sg) / 0.3) * lp(1, 0.55, shrink)})`}>
      {t > mh && <circle r="230" fill="#fff" stroke={K} strokeWidth="8" />}
      <Gift x={0} y={20} s={0.9} /><circle r="200" fill="none" stroke={R} strokeWidth="30" /><line x1="-140" y1="140" x2="140" y2="-140" stroke={R} strokeWidth="30" /></g>}
    {t > mh && <MGChip x={760} y={900} text="IN YOUR HEAD" size={40} pop={(t - mh - 0.2) / 0.25} />}
    <MGPerson x={400} y={1330} s={3.1} who="milo" look={t > mh ? [0.7, -0.6] : [0, -0.4]} mouth={t > mh ? 'smile' : 'wave'} brow={t > mh ? 'up' : 'worried'} bl={BL(T, 0.2)} /></g>);
}
/* 8 — payoff: party; Milo hands Nia the gift; she opens it; on LIGHTS the candle flames up and the room glows */
function MRPayoff({ T, t, beats }) {
  const ps = b(beats, 0, 0.05), nn = b(beats, 2, 0.85), op = b(beats, 3, 1.25), lt = b(beats, 4, 1.65);
  const hand = EO((t - ps) / 0.6);
  return (<g><MGBg kind="party" T={T} />
    <MGPerson x={280} y={1330} s={3} who="milo" look={[0.8, -0.2]} mouth={t > lt ? 'grin' : 'smile'} brow={t > lt ? 'up' : 'worried'} bl={BL(T, 0.1)} />
    <MGPerson x={800} y={1330} s={3} who="nia" look={[-0.6, 0.4]} mouth={t > lt ? 'grin' : t > op ? 'o' : 'smile'} brow={t > op ? 'up' : 'flat'} bl={BL(T, 0.6)} />
    {t < op && <Gift x={lp(400, 640, hand)} y={950} s={0.7} />}
    {t > op && <g><Gift x={640} y={1050} s={0.6} lid={1} /><Candle x={640} y={lp(1020, 900, EO((t - op) / 0.35))} s={0.8} lit={cl((t - lt) / 0.25)} T={T} /></g>}
    {t > nn && t < op && <MGChip x={640} y={760} text="FOR NIA" size={40} pop={(t - nn) / 0.25} />}
    {t > lt && <MGChip x={640} y={560} text="SHE LIT IT" col={R} txt="#fff" size={48} pop={(t - lt - 0.1) / 0.25} />}</g>);
}
/* 9 — end: WOULD YOU? title; Milo and Nia on the street; send arrow flies; an overstuffed gift drawer pops */
function MREnd({ T, t, beats }) {
  const sd = b(beats, 1, 0.45), fr = b(beats, 2, 0.85), dw = b(beats, 3, 1.25), gf = b(beats, 5, 2.05);
  return (<g><MGBg kind="street" T={T} />
    <MGTitle lines={[['WOULD YOU', '#fff', 140], ['REGIFT?', A, 170]]} y={170} a={cl(t / 0.25)} />
    {t > sd && <g transform={`translate(${lp(540, 900, EO((t - sd) / 0.6))} ${lp(560, 420, EO((t - sd) / 0.6))}) rotate(-20) scale(${BK((t - sd) / 0.3)})`}><path d="M-80 0 L80 -60 L30 70 L10 15 Z" fill="#fff" stroke={K} strokeWidth="8" strokeLinejoin="round" /></g>}
    <MGPerson x={360} y={1330} s={2.7} who="milo" look={[0.7, -0.3]} mouth={t > gf ? 'grin' : 'smile'} brow="up" bl={BL(T, 0.2)} />
    <MGPerson x={720} y={1330} s={2.7} who="nia" look={[-0.7, -0.3]} mouth={t > fr ? 'grin' : 'smile'} brow="flat" bl={BL(T, 0.6)} />
    {t > dw && <g transform={`translate(540 620) scale(${BK((t - dw) / 0.3)})`}>
      <rect x="-230" y="-40" width="460" height="150" rx="10" fill="#8a5a3a" stroke={K} strokeWidth="8" /><rect x="-40" y="40" width="80" height="18" rx="9" fill={A} stroke={K} strokeWidth="5" />
      {[[-150, -70, BOX], [-40, -90, '#3f7fbf'], [70, -75, '#4f9d78'], [170, -60, '#a46fd1']].map(([x, y, col], i) => <Gift key={i} x={x} y={y} s={0.42} col={col} rot={(i - 1.5) * 8} />)}</g>}
    {t > gf && <MGChip x={540} y={700} text="UNUSED GIFTS: 4" col={R} txt="#fff" size={40} pop={(t - gf) / 0.25} />}</g>);
}

Object.assign(window, { MRHook, MRWorry, MRSnap, MRStudy, MRResult, MRGivers, MRName, MRPayoff, MREnd });
})();
