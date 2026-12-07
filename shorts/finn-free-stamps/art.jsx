// art.jsx — "Why a Card With 2 Free Stamps Gets You Hooked" (Finn ep. 5, experiment log; Ivy cameo).
// Nunes & Dreze 2006 (Journal of Consumer Research 32:504, "The endowed progress effect"): 300 car-wash customers got either a
// blank 8-stamp loyalty card or a 10-stamp card with 2 stamps already on it; over nine months 19% vs 34% completed.
// Only those two numbers are shown; bars are drawn to them. Finn = the viewer's stand-in. 8 lines; >= 2 beat events per panel.
(function () {
const { ACC: A, RED: R, INK: K, CREAM: C, NAVY: N, GREY: G, GREEN: GR, BLUE: BL, clamp: cl, eo: EO, osc: OS, beat: B, lerp: lp } = XL;
const blink = (T, ph = 0) => (((T + ph) % 3.4) > 3.26 ? 1 : 0);
const BROWN = '#7A4A2E';

/* a loyalty card: slots, stamped = how many filled (fractional: the last one is popping in) */
function LCard({ x, y, s = 1, slots = 10, stamped = 0, title = 'COFFEE CLUB', rot = 0, hot = 0 }) {
  const cols = 5, rows = Math.ceil(slots / cols);
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x="-230" y={-70 - rows * 45} width="460" height={130 + rows * 90} rx="22" fill={C} stroke={hot ? R : K} strokeWidth={hot ? 10 : 7} />
    <XLText x={0} y={-30 - rows * 45} size={28} fill={BROWN} anchor="middle">{title}</XLText>
    {[...Array(slots)].map((_, i) => { const cx = -176 + (i % cols) * 88, cy = -rows * 45 + 40 + Math.floor(i / cols) * 90, k = cl(stamped - i);
      return (<g key={i}><circle cx={cx} cy={cy} r="32" fill="none" stroke="#B9A98A" strokeWidth="5" strokeDasharray="8 6" />
        {k > 0 && <g transform={`translate(${cx} ${cy}) scale(${0.6 + 0.4 * EO(k)}) rotate(-12)`} opacity={k}><circle r="32" fill={R} stroke={K} strokeWidth="5" />
          <path d="M-14 -4 q14 -16 28 0 q-4 16 -14 18 q-10 -2 -14 -18z" fill={C} /></g>}</g>); })}</g>);
}
function Cup({ x, y, s = 1 }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-60 -80 L60 -80 L48 70 L-48 70 Z" fill="#fff" stroke={K} strokeWidth="7" />
    <rect x="-66" y="-100" width="132" height="26" rx="8" fill={BROWN} stroke={K} strokeWidth="6" /><rect x="-56" y="-20" width="112" height="44" fill={BROWN} /></g>);
}

/* 1 — the counter: a cup, a card slides across; two stamps thump on; Finn goes wide-eyed on ALREADY */
function XEPCard({ T, t, beats }) {
  const slide = B(beats, 1, 0.6), st1 = B(beats, 3, 1.1), al = B(beats, 4, 1.6), k = EO((t - slide) / 0.5);
  return (<g><XLBg kind="wood" />
    <Cup x={120} y={430} s={0.9} />
    {t > slide - 0.05 && <LCard x={lp(-260, 430, k)} y={330} s={0.85} stamped={cl((t - st1) / 0.25) + cl((t - st1 - 0.35) / 0.25)} rot={-4} />}
    <XLChar x={890} y={330} s={0.72} who="finn" mood={t > al ? 'wide' : 'neutral'} look={[-16, 4]} bl={blink(T)} />
    <XLPop t={t} at={al}><XLChip x={430} y={80} text="2 FREE!" fill={R} size={36} rot={-5} /></XLPop>
    <XLFade t={t} at={0} out={slide}><XLText x={430} y={90} size={30} fill={C} anchor="middle">MONDAY · 8:12 AM</XLText></XLFade></g>);
}
/* 2 — the math: blank 8 card vs 10 card with 2; both get an "8 TO GO" chip; equals sign; Finn squints */
function XEPMath({ T, t, beats }) {
  const c2 = B(beats, 1, 0.5), eq = B(beats, 3, 1.4);
  return (<g><XLBg kind="wallDark" />
    <XLPop t={t} at={0.05}><LCard x={290} y={300} s={0.82} slots={10} stamped={2} /></XLPop>
    <XLPop t={t} at={c2}><LCard x={790} y={300} s={0.82} slots={8} stamped={0} title="BLANK CARD" /></XLPop>
    <XLPop t={t} at={0.35}><XLChip x={290} y={520} text="8 TO GO" fill={A} col={K} size={30} /></XLPop>
    <XLPop t={t} at={c2 + 0.35}><XLChip x={790} y={520} text="8 TO GO" fill={A} col={K} size={30} /></XLPop>
    <XLPop t={t} at={eq}><g><circle cx="540" cy="300" r="56" fill={C} stroke={K} strokeWidth="7" /><XLText x={540} y={326} size={70} fill={K} anchor="middle">=</XLText></g></XLPop>
    <XLFade t={t} at={eq + 0.3}><XLText x={540} y={70} size={34} fill="#fff" anchor="middle">SAME EFFORT</XLText></XLFade></g>);
}
/* 3 — snapback: the head-start card glows, a red ring, DOUBLES stamp; Finn wide */
function XEPTwist({ T, t, beats }) {
  const d = B(beats, 2, 0.9);
  return (<g><XLBg kind="wall" />
    <XLPop t={t} at={0.05}><XLStamp x={250} y={90} text="WRONG" size={48} rot={-8} /></XLPop>
    {t > d && <XLGlow x={380} y={330} r={260} col={A} a={0.45} />}
    <LCard x={380} y={340} s={0.85} stamped={2} hot={t > d ? 1 : 0} />
    <XLChar x={860} y={360} s={0.72} who="finn" mood={t > d ? 'wide' : 'squint'} look={[-16, 0]} bl={blink(T, 0.4)} />
    <XLPop t={t} at={d}><XLStamp x={820} y={110} text="ALMOST 2×" size={50} rot={6} col={A} /></XLPop></g>);
}
/* 4 — the study: a car wash with bubbles; a stack of cards counts to 300; CARDS chip */
function XEPWash({ T, t, beats }) {
  const car = EO((t - B(beats, 1, 0.4)) / 0.7), n = Math.round(300 * cl((t - B(beats, 2, 1.0)) / 0.8)), cd = B(beats, 3, 1.6);
  return (<g><XLBg kind="wallDark" />
    <rect x="80" y="110" width="520" height="440" rx="16" fill={N} stroke={K} strokeWidth="8" /><XLText x={340} y={170} size={40} fill={A} anchor="middle">CAR WASH</XLText>
    {[...Array(10)].map((_, i) => <rect key={i} x={110 + i * 48} y={190} width="26" height={90 + 30 * OS(T, 0.5, i * 0.15)} rx="10" fill={i % 2 ? '#5BB3E6' : '#3D7FBF'} />)}
    <g transform={`translate(${lp(-260, 340, car)} 450)`}><rect x="-150" y="-60" width="300" height="80" rx="24" fill={R} stroke={K} strokeWidth="7" />
      <path d="M-90 -60 L-50 -120 L60 -120 L100 -60 Z" fill="#9AD8FF" stroke={K} strokeWidth="7" /><circle cx="-90" cy="25" r="30" fill={K} /><circle cx="90" cy="25" r="30" fill={K} /></g>
    {[...Array(8)].map((_, i) => <circle key={i} cx={140 + (i * 67) % 420} cy={330 + 30 * OS(T, 0.9, i * 0.2)} r={14 + (i % 3) * 6} fill="#fff" opacity="0.7" stroke={K} strokeWidth="3" />)}
    <XLFade t={t} at={B(beats, 2, 1.0)}><g>{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={700 + i * 8} y={180 - i * 14} width="240" height="150" rx="16" fill={C} stroke={K} strokeWidth="6" />)}
      <XLText x={850} y={440} size={96} fill="#fff" anchor="middle">{n}</XLText><XLText x={850} y={490} size={26} fill={G} anchor="middle">CUSTOMERS</XLText></g></XLFade>
    <XLPop t={t} at={cd}><XLChip x={850} y={560} text="LOYALTY CARDS" fill={A} col={K} size={28} /></XLPop>
    <XLFade t={t} at={0} out={B(beats, 1, 0.4)}><XLChip x={540} y={60} text="2006" fill={A} col={K} size={32} /></XLFade></g>);
}
/* 5 — results: two bars drawn to 19% and 34%; numbers pop on their beats */
function XEPBars({ T, t, beats }) {
  const a = B(beats, 1, 0.5), f = B(beats, 3, 1.2), b2 = B(beats, 4, 1.6);
  return (<g><XLBg kind="wallDark" />
    <XLBars t={t} title="FINISHED THE CARD" bars={[{ label: ['BLANK 8'], v: t > a ? 0.19 * 2.4 : 0, col: G, at: a }, { label: ['10 WITH 2 FREE'], v: t > b2 ? 0.34 * 2.4 : 0, col: A, at: b2 }]} note="NUNES & DRÈZE 2006 · 9 MONTHS" />
    <XLPop t={t} at={a + 0.3}><XLText x={385} y={300} size={64} fill={K} anchor="middle">19%</XLText></XLPop>
    <XLPop t={t} at={b2 + 0.3}><XLText x={665} y={180} size={64} fill={K} anchor="middle">34%</XLText></XLPop>
    <XLPop t={t} at={f}><XLChip x={880} y={180} text="2 FREE" fill={R} size={28} rot={6} /></XLPop></g>);
}
/* 6 — head start: a race track; one runner starts two lanes ahead; HEAD START chip; the name stamp */
function XEPHead({ T, t, beats }) {
  const go = B(beats, 1, 0.6), nm = B(beats, 2, 1.2), run = cl((t - go) / 1.6);
  return (<g><XLBg kind="wall" /><rect x="0" y="380" width="1080" height="228" fill="#B5553A" stroke={K} strokeWidth="6" />
    {[440, 520].map((y) => <line key={y} x1="0" y1={y} x2="1080" y2={y} stroke="#fff" strokeWidth="6" strokeDasharray="40 24" />)}
    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => <rect key={i} x={110 + i * 90} y={588} width="10" height="20" fill="#fff" />)}
    <rect x="980" y="380" width="16" height="228" fill="#fff" /><XLText x={1000} y={360} size={28} fill={A} anchor="end">FINISH</XLText>
    {[[480, 0], [560, 2]].map(([y, head], i) => <g key={i} transform={`translate(${130 + head * 90 + run * (i ? 520 : 430)} ${y})`}>
      <circle r="30" fill={i ? A : G} stroke={K} strokeWidth="6" /><path d={`M-14 ${-6 + 6 * OS(T, 0.25)} l-22 0 M14 ${-6 - 6 * OS(T, 0.25)} l22 0`} stroke={K} strokeWidth="6" /></g>)}
    <XLPop t={t} at={0.1}><XLChip x={330} y={630 - 330} text="HEAD START" fill={A} col={K} size={32} /></XLPop>
    <XLPop t={t} at={nm}><XLStamp x={540} y={130} text="ENDOWED PROGRESS" size={48} rot={-3} col={A} /></XLPop></g>);
}
/* 7 — payoff: Finn holds his card (2 of 10, then more); thought chip ALREADY STARTED; Ivy waves her own card */
function XEPFinn({ T, t, beats }) {
  const al = B(beats, 4, 1.6);
  return (<g><XLBg kind="room" />
    <XLChar x={300} y={330} s={0.8} who="finn" mood={t > al ? 'smile' : 'neutral'} look={[14, 6]} bl={blink(T)} />
    <LCard x={700} y={300} s={0.7} stamped={2} rot={4} />
    <XLPop t={t} at={B(beats, 2, 0.5)}><XLChip x={700} y={470} text="2 / 10" fill={N} size={34} /></XLPop>
    <XLPop t={t} at={al}><XLChip x={420} y={70} text="ALREADY STARTED" fill={A} col={K} size={34} rot={-3} /></XLPop>
    <XLPop t={t} at={al + 0.4}><XLChar x={980} y={470} s={0.4} who="ivy" mood="smile" look={[-12, -6]} /></XLPop></g>);
}
/* 8 — share: a wallet bursting with loyalty cards; paper plane to the friend card */
function XEPShare({ T, t, beats }) {
  const sh = B(beats, 1, 0.5), fr = B(beats, 3, 1.4);
  return (<g><XLBg kind="wall" />
    {[0, 1, 2, 3, 4, 5].map((i) => <g key={i} transform={`translate(260 ${330 - i * 12}) rotate(${(i - 2.5) * 9 + 2 * OS(T, 1.2, i * 0.2)})`}><rect x="-110" y="-150" width="220" height="140" rx="14" fill={[C, A, '#9AD8FF', R, GR, C][i]} stroke={K} strokeWidth="6" /></g>)}
    <rect x="110" y="300" width="300" height="200" rx="26" fill={BROWN} stroke={K} strokeWidth="8" /><XLText x={260} y={420} size={30} fill={C} anchor="middle">WALLET</XLText>
    {t > sh && <g><path d="M450 300 H630" stroke="#fff" strokeWidth="10" strokeDasharray="26 18" strokeDashoffset={-T * 60} /><path d="M630 270 L670 300 L630 330" stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" /></g>}
    <XLPop t={t} at={fr}><g><XLCard x={700} y={90} w={300} h={420} />
      <g transform="translate(850 210)"><circle r="62" fill="#C9CEDF" stroke={K} strokeWidth="6" /><circle cy="-14" r="24" fill={G} /><path d="M-40 42 Q0 0 40 42" fill={G} /></g>
      <XLText x={850} y={350} size={26} fill={K} anchor="middle">TEN LOYALTY</XLText><XLText x={850} y={400} size={34} fill={R} anchor="middle">CARDS</XLText></g></XLPop>
    <XLPop t={t} at={0.05}><XLChip x={260} y={560} text="GOT ONE?" fill={A} col={K} size={28} /></XLPop></g>);
}

Object.assign(window, { XEPCard, XEPMath, XEPTwist, XEPWash, XEPBars, XEPHead, XEPFinn, XEPShare });
})();
