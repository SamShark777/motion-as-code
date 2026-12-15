// art.jsx — "Cheap Gift or Pricey Gift? Pause and Pick" (Ivy ep. 11, experiment log; Finn as the friend; pattern: test).
// Flynn & Adams 2009 (JESP 45(2), online 2008, "Money can't buy love"): online survey of 232 adults about birthday gifts:
// givers, but not receivers, rated more expensive gifts as more appreciated; 33 recently engaged people: men expected pricier
// rings to be appreciated more, women reported no more appreciation for expensive rings. Charts are direction only; prices
// shown as $ / $$$ (no invented amounts). Panel 1080x608 only; 8 lines / ~85 words; >= 2 beat-driven events per panel.
(function () {
const { ACC: A, RED: R, INK: K, CREAM: C, NAVY: N, GREY: G, GREEN: GR, BLUE: BL, clamp: cl, eo: EO, osc: OS, beat: B, lerp: lp, hsh } = XL;
const blink = (T, ph = 0) => (((T + ph) % 3.4) > 3.26 ? 1 : 0);

/* a wrapped gift box centred at (x,y) (bottom), size s */
function Gift({ x, y, s = 1, col = R, rib = A }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-80" y="-120" width="160" height="120" rx="10" fill={col} stroke={K} strokeWidth="7" />
    <rect x="-92" y="-150" width="184" height="40" rx="8" fill={col} stroke={K} strokeWidth="7" /><rect x="-14" y="-150" width="28" height="150" fill={rib} stroke={K} strokeWidth="5" />
    <path d="M0 -150 C-50 -210 -90 -160 0 -152 C90 -160 50 -210 0 -150" fill={rib} stroke={K} strokeWidth="6" /></g>);
}
/* a price tag on a string */
function Tag({ x, y, text, rot = -8, col = C }) {
  const w = 40 + text.length * 30;
  return (<g transform={`rotate(${rot} ${x} ${y})`}><path d={`M${x} ${y} h${w} v70 h-${w} l-34 -35 z`} fill={col} stroke={K} strokeWidth="6" strokeLinejoin="round" />
    <circle cx={x - 12} cy={y + 35} r="8" fill={K} /><XLText x={x + w / 2 - 4} y={y + 50} size={40} fill={K} anchor="middle">{text}</XLText></g>);
}
/* a ring box: big = diamond */
function RingBox({ x, y, s = 1, big }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-90 -10 Q-90 -110 0 -110 Q90 -110 90 -10 Z" fill={N} stroke={K} strokeWidth="7" />
    <rect x="-100" y="-14" width="200" height="110" rx="14" fill={BL} stroke={K} strokeWidth="7" /><rect x="-70" y="0" width="140" height="70" rx="10" fill="#141A33" />
    <circle cx="0" cy="-10" r="34" fill="none" stroke={A} strokeWidth="11" />
    {big ? <path d="M-34 -76 L34 -76 L48 -58 L0 -20 L-48 -58 Z" fill="#CFE6FF" stroke={K} strokeWidth="5" strokeLinejoin="round" /> : <circle cx="0" cy="-48" r="10" fill="#CFE6FF" stroke={K} strokeWidth="4" />}</g>);
}
const Heart = ({ x, y, s = 1, col = R }) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 10 C-26 -8 -14 -30 0 -16 C14 -30 26 -8 0 10z" fill={col} stroke={K} strokeWidth="2.5" />;
/* little line chart on a card: rising (true) or flat */
function Chart({ x, y, w = 420, h = 300, rise, title, t, at, col }) {
  const k = EO((t - at) / 0.7), y0 = y + h - 70, y1 = rise ? y + 80 : y0 - 20;
  return (<g><XLCard x={x} y={y} w={w} h={h} /><XLText x={x + w / 2} y={y + 50} size={30} fill={K} anchor="middle">{title}</XLText>
    <path d={`M${x + 50} ${y + 70} V${y0 + 20} H${x + w - 30}`} fill="none" stroke={K} strokeWidth="6" strokeLinecap="round" />
    <XLText x={x + w - 40} y={y0 + 54} size={18} fill={G} anchor="end">PRICE →</XLText><XLText x={x + 60} y={y + 92} size={18} fill={G}>LOVED</XLText>
    {k > 0 && <path d={`M${x + 70} ${y0} L${lp(x + 70, x + w - 50, k)} ${lp(y0, y1, k)}`} stroke={col} strokeWidth="12" strokeLinecap="round" />}</g>);
}

/* 1 — hook: Ivy in a shop; two gifts pop (small and big); $ and $$$ tags swing in on 'one costs triple' */
function GPHook({ T, t, beats }) {
  const g = B(beats, 1, 0.4), tr = B(beats, 4, 1.7);
  return (<g><XLBg kind="wall" /><rect x="-10" y="470" width="1100" height="150" fill="#3B2A24" stroke={K} strokeWidth="6" />
    <XLChar x={540} y={400} s={0.66} who="ivy" mood={t > tr ? 'worried' : 'neutral'} look={[t > tr ? 14 : -14, 4]} sweat={t > tr} bl={blink(T)} />
    <XLPop t={t} at={g}><Gift x={220} y={500} s={0.8} col={GR} /></XLPop>
    <XLPop t={t} at={g + 0.2}><Gift x={860} y={500} s={1.25} col={R} /></XLPop>
    <XLPop t={t} at={tr}><Tag x={180} y={110} text="$" rot={-10 + 4 * OS(T, 1.4)} /></XLPop>
    <XLPop t={t} at={tr + 0.2}><Tag x={780} y={70} text="$$$" rot={8 + 4 * OS(T, 1.4, 0.3)} col={A} /></XLPop>
    <XLPop t={t} at={tr + 0.4}><XLChip x={540} y={60} text="×3 THE PRICE" size={28} /></XLPop></g>);
}
/* 2 — the pick: card A (small gift, $), card B (big gift, $$$); WILL THEY LOVE? chip, a dial ticks */
function GPPick({ T, t, beats }) {
  const q = B(beats, 1, 0.4), a = B(beats, 2, 0.8), bb = B(beats, 4, 1.6), pr = B(beats, 5, 2.0);
  return (<g><XLBg kind="wall" />
    <XLPop t={t} at={q}><XLChip x={540} y={60} text="LOVED MORE?" fill={A} col={K} size={32} /></XLPop>
    <XLPop t={t} at={a}><g><XLCard x={70} y={130} w={380} h={300} /><Gift x={260} y={380} s={0.95} col={GR} /><XLText x={260} y={500} size={44} fill={A} anchor="middle">A · CHEAP</XLText></g></XLPop>
    <XLPop t={t} at={bb}><g><XLCard x={630} y={130} w={380} h={300} /><Gift x={820} y={400} s={t > pr ? 1.25 : 1.15} col={R} /><XLText x={820} y={500} size={44} fill={A} anchor="middle">B · PRICEY</XLText></g></XLPop>
    {t > pr && <XLDial x={540} y={290} r={60} p={cl((t - pr) / 1.0)} />}</g>);
}
/* 3 — snapback: both gifts side by side, the $$$ tag gets crossed out, equal hearts over both; Finn shrugs, smiling */
function GPTwist({ T, t, beats }) {
  const tq = B(beats, 0, 0.1), pr = B(beats, 2, 0.6), mt = B(beats, 3, 1.0);
  return (<g><XLBg kind="wallDark" />
    <Gift x={250} y={480} s={0.9} col={GR} /><Gift x={830} y={480} s={1.2} col={R} />
    <XLPop t={t} at={tq}><XLStamp x={540} y={66} text="TRICK QUESTION" size={40} rot={-4} /></XLPop>
    {t > pr && <g><Tag x={740} y={170} text="$$$" rot={6} col={A} /><path d="M720 180 L900 250 M900 180 L720 250" stroke={R} strokeWidth="12" strokeLinecap="round" opacity={EO((t - pr) / 0.3)} /></g>}
    {t > mt && [250, 830].map((x, i) => <g key={i}>{[0, 1, 2].map((j) => <Heart key={j} x={x - 50 + j * 50} y={140 - 14 * OS(T, 0.9, j * 0.3)} s={1.6 * EO((t - mt) / 0.3)} />)}</g>)}
    <XLChar x={540} y={430} s={0.5} who="finn" mood={t > mt ? 'smile' : 'neutral'} look={[0, -6]} bl={blink(T, 0.6)} />
    <XLPop t={t} at={mt + 0.2}><XLChip x={540} y={580} text="SAME LOVE" fill={GR} col={K} size={28} /></XLPop></g>);
}
/* 4 — the study: CASE FILE; 232 dots fill in; a birthday cake pops on GIFTS */
function GPStudy({ T, t, beats }) {
  const pp = B(beats, 1, 0.4), gf = B(beats, 3, 1.4), shown = Math.floor(cl((t - pp) / 0.9) * 232);
  return (<g><XLBg kind="wallDark" /><XLCard x={60} y={40} w={960} h={530} />
    <XLText x={90} y={95} size={28} fill={R}>CASE FILE · JESP 2009</XLText><XLText x={990} y={95} size={22} fill={K} anchor="end">FLYNN & ADAMS</XLText>
    {[...Array(232)].map((_, i) => i < shown ? <circle key={i} cx={100 + (i % 20) * 27} cy={140 + Math.floor(i / 20) * 31} r="10" fill={i % 2 ? '#9AA3BF' : '#C9CEDF'} stroke={K} strokeWidth="2.5" /> : null)}
    <XLFade t={t} at={pp + 0.9}><XLText x={350} y={548} size={30} fill={K} anchor="middle">232 ADULTS</XLText></XLFade>
    <XLPop t={t} at={gf}><g transform="translate(820 360)"><rect x="-130" y="-40" width="260" height="140" rx="16" fill={C} stroke={K} strokeWidth="7" />
      <rect x="-130" y="-40" width="260" height="40" rx="12" fill={R} stroke={K} strokeWidth="6" />
      {[-70, 0, 70].map((dx, i) => <g key={i}><rect x={dx - 8} y="-100" width="16" height="60" fill={A} stroke={K} strokeWidth="4" /><path d={`M${dx} -118 q${8 * OS(T, 0.4, i * 0.2)} -14 0 -24`} fill={R} stroke={K} strokeWidth="3" /></g>)}</g></XLPop>
    <XLPop t={t} at={gf + 0.2}><XLChip x={820} y={540} text="BIRTHDAY GIFTS" fill={N} size={24} /></XLPop></g>);
}
/* 5 — the result: GIVERS line climbs with price; RECEIVERS line stays flat; NO DIFFERENCE stamp */
function GPResult({ T, t, beats }) {
  const gv = B(beats, 0, 0.1), rc = B(beats, 3, 1.4), nd = B(beats, 4, 1.8);
  return (<g><XLBg kind="wall" />
    <Chart x={60} y={60} rise title="GIVERS" t={t} at={gv + 0.3} col={R} />
    <XLFade t={t} at={rc - 0.2}><Chart x={600} y={60} title="RECEIVERS" t={t} at={rc} col={GR} /></XLFade>
    <XLPop t={t} at={nd}><XLStamp x={810} y={420} text="NO DIFFERENCE" size={34} rot={-5} col={R} /></XLPop>
    <XLFade t={t} at={gv + 0.3}><XLText x={1040} y={596} size={16} fill="#C9CEDF" anchor="end">ILLUSTRATIVE · DIRECTION ONLY</XLText></XLFade></g>);
}
/* 6 — rings: small ring vs big diamond; hearts rise equally over both; SAME stamp on MORE */
function GPRings({ T, t, beats }) {
  const er = B(beats, 0, 0.1), pr = B(beats, 2, 0.8), mo = B(beats, 3, 1.4);
  return (<g><XLBg kind="wallDark" />
    <XLPop t={t} at={er}><RingBox x={300} y={380} s={1.2} /></XLPop>
    <XLPop t={t} at={er + 0.2}><RingBox x={780} y={380} s={1.2} big /></XLPop>
    <XLPop t={t} at={pr}><Tag x={700} y={460} text="$$$" rot={4} col={A} /></XLPop>
    {t > pr && <XLGlow x={780} y={300} r={180} col="#CFE6FF" a={0.4} />}
    {t > mo && [300, 780].map((x, i) => <g key={i}>{[0, 1, 2].map((j) => { const u = ((t - mo) * 0.8 + j * 0.33) % 1; return <Heart key={j} x={x - 50 + j * 50} y={200 - u * 140} s={1.5} col={j % 2 ? A : R} />; })}</g>)}
    <XLPop t={t} at={mo}><XLStamp x={540} y={560} text="LOVED THE SAME" size={32} rot={-3} /></XLPop>
    <XLFade t={t} at={er + 0.3}><XLText x={540} y={60} size={26} fill={C} anchor="middle">33 RECENTLY ENGAGED PEOPLE</XLText></XLFade></g>);
}
/* 7 — payoff: Ivy buys the small gift; the change slides into a handwritten note; Finn reads it, relieved */
function GPPayoff({ T, t, beats }) {
  const ba = B(beats, 0, 0.1), ch = B(beats, 2, 0.8), nt = B(beats, 4, 1.6), k = EO((t - ch) / 0.5);
  return (<g><XLBg kind="room" />
    <XLChar x={460} y={420} s={0.55} who="ivy" mood={t > nt ? 'smile' : 'neutral'} look={[14, 0]} bl={blink(T)} />
    <XLPop t={t} at={ba}><Gift x={140} y={540} s={0.7} col={GR} /></XLPop>
    {t > ch && t < nt + 0.2 && [0, 1, 2].map((i) => <circle key={i} cx={lp(250, 690, k) + i * 26} cy={420 - 40 * Math.sin(Math.PI * k) - i * 10} r="18" fill={A} stroke={K} strokeWidth="4" />)}
    <XLPop t={t} at={nt}><g transform={`rotate(${-4 + OS(T, 2)} 760 300)`}><XLCard x={600} y={150} w={340} h={260} fill="#fff" />
      <path d="M630 210 q40 -12 80 0 t80 0 t80 0 M630 260 q40 -12 80 0 t80 0 t60 0 M630 310 q40 -12 80 0 t50 0" stroke={BL} strokeWidth="6" fill="none" strokeLinecap="round" />
      <Heart x={880} y={370} s={1.6} /></g></XLPop>
    <XLFade t={t} at={nt + 0.3}><XLChar x={920} y={470} s={0.4} who="finn" mood="relief" look={[-12, -6]} /></XLFade>
    <XLPop t={t} at={nt + 0.2}><XLChip x={770} y={80} text="A REAL NOTE" fill={A} col={K} size={28} rot={3} /></XLPop></g>);
}
/* 8 — end: A / B to comment; paper plane to the friend buried in shopping bags; OVERSPENDS stamp */
function GPEnd({ T, t, beats }) {
  const sh = B(beats, 1, 0.5), og = B(beats, 4, 1.8);
  return (<g><XLBg kind="wall" />
    <XLPop t={t} at={0.05}><g><XLCard x={70} y={150} w={150} h={150} fill={C} /><XLText x={145} y={250} size={80} fill={K} anchor="middle">A</XLText>
      <XLCard x={250} y={150} w={150} h={150} fill={A} /><XLText x={325} y={250} size={80} fill={K} anchor="middle">B</XLText></g></XLPop>
    <XLText x={235} y={380} size={34} fill="#fff" anchor="middle">COMMENT IT</XLText>
    {t > sh && <g><path d={`M450 300 H${lp(450, 640, EO((t - sh) / 0.5))}`} stroke="#fff" strokeWidth="10" strokeDasharray="26 18" strokeDashoffset={-T * 60} />
      <path d="M640 270 L680 300 L640 330" stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" /></g>}
    <XLPop t={t} at={sh + 0.3}><g><XLCard x={710} y={90} w={300} h={420} />
      <g transform="translate(860 200)"><circle r="62" fill="#C9CEDF" stroke={K} strokeWidth="6" /><circle cy="-14" r="24" fill={G} /><path d="M-40 42 Q0 0 40 42" fill={G} /></g>
      {[[790, 420, R], [860, 440, A], [930, 420, GR]].map(([x, y, c], i) => <g key={i} transform={`rotate(${(i - 1) * 8} ${x} ${y})`}><path d={`M${x - 40} ${y - 70} h80 l10 110 h-100 z`} fill={c} stroke={K} strokeWidth="5" strokeLinejoin="round" />
        <path d={`M${x - 18} ${y - 70} q18 -40 36 0`} fill="none" stroke={K} strokeWidth="5" /></g>)}</g></XLPop>
    <XLPop t={t} at={og}><XLStamp x={860} y={560} text="OVERSPENDS" size={30} rot={-5} /></XLPop></g>);
}

Object.assign(window, { GPHook, GPPick, GPTwist, GPStudy, GPResult, GPRings, GPPayoff, GPEnd });
})();
