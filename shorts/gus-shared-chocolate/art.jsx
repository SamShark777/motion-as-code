// art.jsx — "Same Chocolate. Why Does It Taste Better With a Friend?" (Gus ep. 8, experiment log; Finn beside him).
// Boothby, Clark & Bargh 2014 (Psychological Science 25:2209, "Shared experiences are amplified"): participants tasted
// chocolate while a confederate either tasted the same chocolate at the same time or did something else; no talking.
// Shared tasting: chocolate liked more and rated more flavourful (identical pieces). Study 2: bitter chocolate tasted worse
// when shared. Bars/meters are shapes only (no scale, no invented numbers). Gus = the viewer's stand-in.
// 9 lines / 76 words; every panel has >= 2 beat-driven events.
(function () {
const { ACC: A, RED: R, INK: K, CREAM: C, NAVY: N, GREY: G, GREEN: GR, BLUE: BL, clamp: cl, eo: EO, osc: OS, beat: B } = XL;
const blink = (T, ph = 0) => (((T + ph) % 3.4) > 3.26 ? 1 : 0);
const CH = '#6B3B24', CHD = '#4A2717', CHL = '#8A5234';

/* a chocolate bar: cols x rows squares, `bitten` squares missing from the top-right, optional wrapper */
function Bar({ x, y, s = 1, cols = 4, rows = 3, bitten = 0, dark, wrap = true }) {
  const q = 70, sq = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const idx = r * cols + (cols - 1 - c);
    if (r === 0 && cols - 1 - c < bitten) continue;
    sq.push(<g key={r + '-' + c}><rect x={c * q} y={r * q} width={q - 6} height={q - 6} rx="8" fill={dark ? CHD : CH} stroke={K} strokeWidth="5" />
      <rect x={c * q + 8} y={r * q + 8} width={q - 22} height={q - 22} rx="5" fill={dark ? '#3A1E12' : CHL} /></g>);
  }
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>{sq}
    {wrap && <g><rect x={-10} y={rows * q - 30} width={cols * q + 14} height={110} rx="10" fill={dark ? '#2B3A67' : R} stroke={K} strokeWidth="6" />
      <text x={cols * q / 2} y={rows * q + 46} textAnchor="middle" fontSize="34" fill="#fff" style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800 }}>{dark ? 'BITTER' : 'CHOCO'}</text></g>}</g>);
}
/* one square of chocolate */
function Sq({ x, y, s = 1, dark }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-32" y="-32" width="64" height="64" rx="8" fill={dark ? CHD : CH} stroke={K} strokeWidth="5" />
    <rect x="-24" y="-24" width="48" height="48" rx="5" fill={dark ? '#3A1E12' : CHL} /></g>);
}
/* taste meter: v 0..1 */
function Meter({ x, y, v, label }) {
  const a = (-90 + 180 * cl(v)) * Math.PI / 180;
  return (<g><path d={`M${x - 120} ${y} A120 120 0 0 1 ${x + 120} ${y}`} fill="none" stroke="#5C6688" strokeWidth="26" />
    <path d={`M${x} ${y - 120} A120 120 0 0 1 ${x + 120} ${y}`} fill="none" stroke={A} strokeWidth="26" />
    <line x1={x} y1={y} x2={x + Math.sin(a) * 100} y2={y - Math.cos(a) * 100} stroke="#fff" strokeWidth="10" strokeLinecap="round" /><circle cx={x} cy={y} r="14" fill="#fff" />
    <XLText x={x} y={y + 50} size={24} fill={C} anchor="middle">{label}</XLText></g>);
}
/* sparkles around a point (flavour) */
function Sparks({ x, y, T, n = 6, r = 110, col = A }) {
  return (<g>{[...Array(n)].map((_, i) => { const a = i / n * Math.PI * 2 + T * 0.8, rr = r + 12 * OS(T, 0.7, i * 0.3);
    return <path key={i} transform={`translate(${x + Math.cos(a) * rr} ${y + Math.sin(a) * rr}) scale(${0.8 + 0.3 * OS(T, 0.5, i * 0.2)})`} d="M0 -18 L5 -5 L18 0 L5 5 L0 18 L-5 5 L-18 0 L-5 -5 Z" fill={col} stroke={K} strokeWidth="3" />; })}</g>);
}

/* 1 — alone: a bar on the table, a square snaps off, Gus chews; FINE chip, meter sits in the middle */
function XCHAlone({ T, t, beats }) {
  const snap = B(beats, 1, 0.5), eat = B(beats, 3, 1.3), fine = B(beats, 4, 1.8);
  return (<g><XLBg kind="wood" />
    <Bar x={110} y={150} s={0.95} bitten={t > snap ? 1 : 0} />
    {t > snap && t < eat && <Sq x={390 + 120 * cl((t - snap) / 0.4)} y={170 - 60 * cl((t - snap) / 0.4)} />}
    <XLChar x={760} y={330} s={0.85} who="gus" mood={t > fine ? 'squint' : t > eat ? 'neutral' : 'neutral'} look={t < eat ? [-14, 6] : [0, 0]} bl={blink(T)} />
    <XLPop t={t} at={eat}><XLChip x={950} y={150} text="CHEW" fill={N} size={24} rot={8} /></XLPop>
    <XLPop t={t} at={fine}><XLStamp x={760} y={560} text="IT'S FINE" size={40} rot={-4} col={C} /></XLPop>
    <XLFade t={t} at={0} out={snap}><XLText x={290} y={80} size={30} fill={C} anchor="middle">YOU · ALONE · 8:41 PM</XLText></XLFade></g>);
}
/* 2 — beside you: Finn slides in, takes a square too; NO TALKING chip; SAME TASTE? = card */
function XCHBeside({ T, t, beats }) {
  const fin = B(beats, 1, 0.5), shh = B(beats, 3, 1.3), same = B(beats, 4, 1.8);
  return (<g><XLBg kind="wall" /><rect x="0" y="470" width="1080" height="138" fill="#3B2A24" stroke={K} strokeWidth="6" />
    <XLChar x={300} y={300} s={0.78} who="gus" mood="neutral" look={t > fin ? [14, 0] : [0, 6]} bl={blink(T)} />
    <XLRise t={t} at={fin} dy={420}><XLChar x={780} y={300} s={0.78} who="finn" mood="neutral" look={[-14, 0]} bl={blink(T, 1.1)} /></XLRise>
    <Sq x={430} y={520} /><XLPop t={t} at={fin + 0.3}><Sq x={650} y={520} /></XLPop>
    <XLPop t={t} at={shh}><XLChip x={540} y={80} text="NO TALKING" fill={N} size={30} /></XLPop>
    <XLPop t={t} at={same}><g><XLCard x={430} y={150} w={220} h={130} /><XLText x={540} y={238} size={70} fill={K} anchor="middle">= ?</XLText></g></XLPop></g>);
}
/* 3 — snapback: the meter needle jumps past the middle, sparkles, BETTER stamp, Gus wide-eyed */
function XCHTwist({ T, t, beats }) {
  const st = B(beats, 2, 0.8), up = EO((t - st) / 0.5);
  return (<g><XLBg kind="wallDark" />
    <XLPop t={t} at={B(beats, 0, 0) + 0.05}><XLStamp x={300} y={110} text="NOPE" size={52} rot={-8} /></XLPop>
    <Meter x={300} y={420} v={0.5 + 0.42 * up} label="HOW GOOD?" />
    {t > st && <Sparks x={300} y={360} T={T} r={150} />}
    <XLChar x={780} y={330} s={0.85} who="gus" mood={t > st ? 'wide' : 'squint'} look={[-16, 0]} bl={blink(T, 0.4)} />
    <XLPop t={t} at={st}><XLStamp x={780} y={95} text="BETTER" size={58} rot={6} col={A} /></XLPop></g>);
}
/* 4 — the study: YALE 2014 case card; a participant tastes; the stranger beside them tastes the SAME (both get squares) */
function XCHStudy({ T, t, beats }) {
  const p = B(beats, 1, 0.5), s = B(beats, 2, 1.3), same = B(beats, 3, 2.0);
  return (<g><XLBg kind="wall" />
    <XLPop t={t} at={0.05}><XLChip x={540} y={62} text="YALE · 2014" fill={A} col={K} size={32} /></XLPop>
    <XLCard x={150} y={130} w={780} h={400} />
    <XLFade t={t} at={p}><g><XLAvatar x={370} y={300} r={90} /><XLText x={370} y={470} size={26} fill={K} anchor="middle">PARTICIPANT</XLText><Sq x={370} y={190} s={0.8} /></g></XLFade>
    <XLFade t={t} at={s}><g><XLAvatar x={710} y={300} r={90} /><XLText x={710} y={470} size={26} fill={K} anchor="middle">STRANGER</XLText>
      {t > same ? <Sq x={710} y={190} s={0.8} /> : <rect x="672" y="158" width="76" height="60" rx="6" fill="#C9CEDF" stroke={K} strokeWidth="5" />}</g></XLFade>
    <XLPop t={t} at={same}><XLChip x={540} y={300} text="SAME" fill={R} size={36} rot={-6} /></XLPop></g>);
}
/* 5 — result: zipped mouths, then bars ALONE vs SHARED (shape only); SHARED grows taller on MORE */
function XCHMore({ T, t, beats }) {
  const sh = B(beats, 0, 0), more = B(beats, 2, 1.2);
  return (<g><XLBg kind="wallDark" />
    <XLFade t={t} at={sh} out={B(beats, 1, 0.6)}><g>{[380, 700].map((x, i) => <g key={x}><XLAvatar x={x} y={300} r={110} /><path d={`M${x - 50} ${340} H${x + 50}`} stroke={K} strokeWidth="10" strokeDasharray="10 8" /></g>)}
      <XLChip x={540} y={110} text="SHHH" fill={N} size={34} /></g></XLFade>
    {t > B(beats, 1, 0.6) && <XLBars t={t - B(beats, 1, 0.6)} title="LIKED THE CHOCOLATE" bars={[{ label: ['ALONE'], v: 0.5, col: G, at: 0 }, { label: ['SHARED'], v: t > more ? 0.82 : 0.5, col: A, at: 0.15 }]} note="SHAPE ONLY · NO SCALE" />}
    <XLPop t={t} at={more + 0.2}><XLStamp x={820} y={150} text="MORE" size={48} rot={8} col={GR} /></XLPop></g>);
}
/* 6 — bitter: a dark bar; Gus and Finn both squint; the meter drops; WORSE stamp */
function XCHBitter({ T, t, beats }) {
  const sh = B(beats, 1, 0.7), w = B(beats, 2, 1.4), dn = EO((t - w) / 0.5);
  return (<g><XLBg kind="wall" />
    <XLPop t={t} at={0.05}><Bar x={70} y={120} s={0.75} dark cols={3} /></XLPop>
    <XLFade t={t} at={sh}><g><XLChar x={500} y={330} s={0.55} who="gus" mood={t > w ? 'squint' : 'worried'} look={[10, 0]} bl={blink(T)} />
      <XLChar x={680} y={330} s={0.55} who="finn" mood={t > w ? 'squint' : 'worried'} look={[-10, 0]} bl={blink(T, 0.8)} /></g></XLFade>
    <Meter x={900} y={420} v={0.5 - 0.42 * dn} label="HOW GOOD?" />
    <XLPop t={t} at={w}><XLStamp x={590} y={560} text="WORSE" size={44} rot={-5} /></XLPop>
    <XLPop t={t} at={sh}><XLChip x={590} y={80} text="SHARED" fill={A} col={K} size={28} /></XLPop></g>);
}
/* 7 — the truth: a volume knob turns up; GOOD -> BETTER and BAD -> WORSE chips pop */
function XCHVolume({ T, t, beats }) {
  const v = B(beats, 3, 1.6), turn = EO((t - v) / 0.6), ang = -120 + 200 * turn;
  return (<g><XLBg kind="wallDark" />
    <g transform="translate(300 320)"><circle r="170" fill={N} stroke={K} strokeWidth="10" />
      {[...Array(11)].map((_, i) => { const a = (-120 + i * 24) * Math.PI / 180; return <line key={i} x1={Math.sin(a) * 140} y1={-Math.cos(a) * 140} x2={Math.sin(a) * 160} y2={-Math.cos(a) * 160} stroke={i / 10 <= turn ? A : '#5C6688'} strokeWidth="10" strokeLinecap="round" />; })}
      <circle r="110" fill={C} stroke={K} strokeWidth="8" /><line x1="0" y1="0" x2={Math.sin(ang * Math.PI / 180) * 90} y2={-Math.cos(ang * Math.PI / 180) * 90} stroke={K} strokeWidth="16" strokeLinecap="round" /></g>
    <XLPop t={t} at={B(beats, 1, 0.6)}><XLChip x={780} y={170} text="NOT SWEETER" fill={G} size={30} rot={-4} /></XLPop>
    <XLPop t={t} at={v + 0.2}><XLChip x={780} y={320} text="GOOD → BETTER" fill={A} col={K} size={28} /></XLPop>
    <XLPop t={t} at={v + 0.45}><XLChip x={780} y={440} text="BAD → WORSE" fill={R} size={28} /></XLPop>
    {t > v && <g>{[0, 1, 2].map((i) => <path key={i} d={`M${505 + i * 26} ${250 - i * 20} Q${540 + i * 30} 320 ${505 + i * 26} ${390 + i * 20}`} fill="none" stroke={A} strokeWidth="8" opacity={0.4 + 0.6 * cl((t - v - i * 0.15) / 0.3)} />)}</g>}</g>);
}
/* 8 — payoff: Gus and Finn share the bar, both smile; COMPANY stamp; WHO'S YOURS? chip */
function XCHCompany({ T, t, beats }) {
  const c = B(beats, 2, 1.3), q = B(beats, 3, 2.0);
  return (<g><XLBg kind="room" />
    <XLChar x={330} y={330} s={0.8} who="gus" mood={t > c ? 'relief' : 'smile'} look={[14, 0]} bl={blink(T)} />
    <XLChar x={760} y={330} s={0.8} who="finn" mood="smile" look={[-14, 0]} bl={blink(T, 1.3)} />
    <XLPop t={t} at={B(beats, 1, 0.6)}><Bar x={472} y={470} s={0.5} bitten={2} wrap={false} /></XLPop>
    {t > c && <Sparks x={545} y={470} T={T} r={130} n={5} />}
    <XLPop t={t} at={c}><XLStamp x={540} y={80} text="COMPANY" size={50} rot={-4} col={A} /></XLPop>
    <XLPop t={t} at={q}><XLChip x={900} y={560} text="WHO'S YOURS?" fill={R} size={26} rot={4} /></XLPop></g>);
}
/* 9 — share: paper plane flies to a friend card "MAKES SNACKS TASTE BETTER" */
function XCHShare({ T, t, beats }) {
  const fr = B(beats, 2, 1.0), plane = EO((t - B(beats, 0, 0)) / 0.8);
  return (<g><XLBg kind="wall" />
    <XLPulse T={T}><circle cx="260" cy="300" r="120" fill={A} stroke={K} strokeWidth="8" /></XLPulse>
    <g transform={`translate(${-20 + 120 * plane} ${-20 * plane})`}><path d="M200 300 L330 240 L290 370 L265 318 Z" fill="#fff" stroke={K} strokeWidth="6" strokeLinejoin="round" /></g>
    <path d="M430 300 H610" stroke="#fff" strokeWidth="10" strokeDasharray="26 18" strokeDashoffset={-T * 60} /><path d="M610 270 L650 300 L610 330" stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" />
    <XLPop t={t} at={fr}><g><XLCard x={690} y={90} w={300} h={420} />
      <g transform="translate(840 210)"><circle r="62" fill="#C9CEDF" stroke={K} strokeWidth="6" /><circle cy="-14" r="24" fill={G} /><path d="M-40 42 Q0 0 40 42" fill={G} /></g>
      <Sq x={900} y={170} s={0.6} />
      <XLText x={840} y={340} size={24} fill={K} anchor="middle">MAKES SNACKS</XLText>
      <XLText x={840} y={390} size={32} fill={R} anchor="middle">TASTE</XLText><XLText x={840} y={430} size={32} fill={R} anchor="middle">BETTER</XLText></g></XLPop>
    <XLPop t={t} at={B(beats, 3, 1.6)}><XLChip x={840} y={560} text="SEND IT" fill={A} col={K} size={28} /></XLPop></g>);
}

Object.assign(window, { XCHAlone, XCHBeside, XCHTwist, XCHStudy, XCHMore, XCHBitter, XCHVolume, XCHCompany, XCHShare });
})();
