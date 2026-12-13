// art.jsx — "$40: A Treat or Skip a Chore? Pause and Pick" (Gus ep. 11, experiment log; Finn cameo; pattern: test).
// Whillans, Dunn, Smeets, Bekkers & Norton 2017 (PNAS 114:8523, "Buying time promotes happiness"): 60 working adults in
// Vancouver got $40 on two consecutive weekends, one spent on a material purchase, one on a time-saving purchase; after the
// time-saving purchase they reported more positive affect and less time pressure. Of 98 working adults asked how they'd spend
// a $40 windfall, only 2% mentioned buying time. Meters show direction only. Panel 1080x608 only; 8 lines / ~85 words;
// >= 2 beat-driven events per panel.
(function () {
const { ACC: A, RED: R, INK: K, CREAM: C, NAVY: N, GREY: G, GREEN: GR, clamp: cl, eo: EO, osc: OS, beat: B, lerp: lp } = XL;
const blink = (T, ph = 0) => (((T + ph) % 3.4) > 3.26 ? 1 : 0);

/* a $40 bill */
function Bill({ x, y, s = 1, rot = 0 }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x="-110" y="-55" width="220" height="110" rx="12" fill={GR} stroke={K} strokeWidth="6" />
    <rect x="-94" y="-40" width="188" height="80" rx="8" fill="none" stroke={K} strokeWidth="3" />
    <circle r="30" fill="#B9F2D3" stroke={K} strokeWidth="4" /><XLText x={0} y={12} size={34} fill={K} anchor="middle">$</XLText>
    <XLText x={-70} y={-14} size={22} fill={K} anchor="middle">40</XLText><XLText x={70} y={34} size={22} fill={K} anchor="middle">40</XLText></g>);
}
/* a stack of n plates in a sink basin at (x,y) */
function Sink({ x, y, n = 6, T = 0 }) {
  const plates = [];
  for (let i = 0; i < n; i++) plates.push(<g key={i} transform={`translate(${x + ((i * 37) % 70) - 35} ${y - 20 - i * 26}) rotate(${(i % 3 - 1) * 6 + 2 * OS(T, 1.3, i * 0.2)})`}>
    <ellipse rx="92" ry="20" fill={i % 2 ? C : '#DDE6F7'} stroke={K} strokeWidth="5" /><ellipse rx="52" ry="9" fill="none" stroke={G} strokeWidth="3" /></g>);
  return (<g><rect x={x - 170} y={y - 10} width="340" height="110" rx="14" fill="#8E97B8" stroke={K} strokeWidth="7" />
    <rect x={x - 150} y={y + 4} width="300" height="40" rx="10" fill="#5D6688" />
    <path d={`M${x + 120} ${y - 10} v-150 h-60 v26`} fill="none" stroke="#C9CEDF" strokeWidth="18" strokeLinecap="round" />
    <path d={`M${x + 120} ${y - 10} v-150 h-60 v26`} fill="none" stroke={K} strokeWidth="5" strokeLinecap="round" opacity="0.5" />{plates}</g>);
}
/* a gift box (the treat) */
function Gift({ x, y, s = 1 }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-80" y="-50" width="160" height="120" rx="10" fill={R} stroke={K} strokeWidth="7" />
    <rect x="-92" y="-80" width="184" height="40" rx="8" fill={R} stroke={K} strokeWidth="7" /><rect x="-14" y="-80" width="28" height="150" fill={A} stroke={K} strokeWidth="5" />
    <path d="M0 -80 C-50 -140 -90 -90 0 -82 C90 -90 50 -140 0 -80" fill={A} stroke={K} strokeWidth="6" /></g>);
}
/* a sponge with a NO sign over it (skip the chore) */
function SkipSponge({ x, y, s = 1 }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-80" y="-45" width="160" height="90" rx="18" fill={A} stroke={K} strokeWidth="7" />
    <rect x="-80" y="-45" width="160" height="30" rx="12" fill={GR} stroke={K} strokeWidth="7" />
    {[[-40, 10], [0, 22], [40, 6], [-14, -2]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r="7" fill="#E0A91F" />)}
    <circle r="110" fill="none" stroke={R} strokeWidth="14" /><path d="M-78 78 L78 -78" stroke={R} strokeWidth="14" strokeLinecap="round" /></g>);
}
/* a mood meter, level 0..1 */
function Meter({ x, y, h = 330, level, col = GR, label }) {
  const lh = h * cl(level);
  return (<g><rect x={x} y={y} width="80" height={h} rx="16" fill={C} stroke={K} strokeWidth="6" />
    <rect x={x + 9} y={y + h - lh + 5} width="62" height={Math.max(0, lh - 10)} rx="10" fill={col} />
    <XLText x={x + 40} y={y + h + 44} size={26} fill="#fff" anchor="middle">{label}</XLText></g>);
}

/* 1 — hook: the $40 bill pops, then the dish stack grows plate by plate; Gus beside it goes from smile to worried */
function GTHook({ T, t, beats }) {
  const bill = B(beats, 1, 0.5), sk = B(beats, 2, 1.1), full = B(beats, 3, 1.6);
  const n = t < sk ? 0 : Math.min(9, 1 + Math.floor((t - sk) / 0.12));
  return (<g><XLBg kind="wall" /><rect x="-10" y="470" width="1100" height="150" fill="#3B2A24" stroke={K} strokeWidth="6" />
    <Sink x={330} y={460} n={n} T={T} />
    <XLChar x={790} y={420} s={0.6} who="gus" mood={t > full ? 'worried' : t > bill ? 'smile' : 'neutral'} look={[-14, 2]} sweat={t > full} bl={blink(T)} />
    <XLPop t={t} at={bill}><Bill x={850} y={100} s={0.9} rot={-6} /></XLPop>
    <XLPop t={t} at={full}><XLChip x={330} y={70} text="SINK: FULL" fill={R} size={30} rot={-4} /></XLPop></g>);
}
/* 2 — the pick: A = gift box, B = sponge with a NO sign; question chip, a dial ticks */
function GTPick({ T, t, beats }) {
  const q = B(beats, 1, 0.5), a = B(beats, 2, 1.0), b = B(beats, 3, 1.6), sk = B(beats, 4, 2.1);
  return (<g><XLBg kind="wall" />
    <XLPop t={t} at={q}><XLChip x={540} y={62} text="HAPPIER?" fill={A} col={K} size={34} /></XLPop>
    <XLPop t={t} at={a}><g><XLCard x={70} y={130} w={380} h={300} /><Gift x={260} y={300} s={1.1} /><XLText x={260} y={500} size={44} fill={A} anchor="middle">A · A TREAT</XLText></g></XLPop>
    <XLPop t={t} at={b}><g><XLCard x={630} y={130} w={380} h={300} /><SkipSponge x={820} y={285} s={t > sk ? 1.05 : 0.95} /><XLText x={820} y={500} size={44} fill={A} anchor="middle">B · SKIP A CHORE</XLText></g></XLPop>
    {t > sk && <XLDial x={540} y={290} r={60} p={cl((t - sk) / 1.0)} />}</g>);
}
/* 3 — snapback: A greys out with a red X, B glows inside a red ring, IT'S B stamp; Gus wide-eyed */
function GTTwist({ T, t, beats }) {
  const no = B(beats, 1, 0.6), b = B(beats, 2, 1.0), k = EO((t - b) / 0.5);
  return (<g><XLBg kind="wallDark" />
    <g opacity={t > no ? 0.45 : 1}><XLCard x={60} y={150} w={340} h={260} /><Gift x={230} y={300} /></g>
    {t > no && <path d="M100 180 L360 390 M360 180 L100 390" stroke={R} strokeWidth="14" strokeLinecap="round" opacity={EO((t - no) / 0.3)} />}
    {t > b && <XLGlow x={680} y={280} r={260} col={A} a={0.55 * k} />}
    <XLCard x={510} y={150} w={340} h={260} /><SkipSponge x={680} y={285} s={0.95} />
    {t > b && <ellipse cx="680" cy="280" rx="220" ry="190" fill="none" stroke={R} strokeWidth="10" strokeDasharray={`${1400 * k} 2000`} transform="rotate(-6 680 280)" />}
    <XLPop t={t} at={no}><XLChip x={230} y={100} text="NOPE" fill={G} col={K} size={30} rot={-4} /></XLPop>
    <XLPop t={t} at={b}><XLStamp x={680} y={90} text="IT'S B" size={48} rot={5} /></XLPop>
    <XLChar x={985} y={470} s={0.45} who="gus" mood={t > b ? 'wide' : 'squint'} look={[-14, -2]} bl={blink(T, 0.2)} /></g>);
}
/* 4 — the study: CASE FILE 2017; 60 avatars fill in, then two $40 bills labelled WEEKEND 1 / WEEKEND 2 */
function GTStudy({ T, t, beats }) {
  const ppl = B(beats, 1, 0.4), dol = B(beats, 2, 1.0), wk = B(beats, 3, 1.6);
  const shown = Math.floor(cl((t - ppl) / 0.8) * 60);
  return (<g><XLBg kind="wallDark" /><XLCard x={60} y={40} w={960} h={530} />
    <XLText x={90} y={95} size={28} fill={R}>CASE FILE · 2017</XLText><XLText x={990} y={95} size={22} fill={K} anchor="end">WHILLANS, DUNN ET AL.</XLText>
    {[...Array(60)].map((_, i) => i < shown ? <XLAvatar key={i} x={110 + (i % 10) * 44} y={160 + Math.floor(i / 10) * 62} r={16} /> : null)}
    <XLFade t={t} at={ppl + 0.8}><XLText x={310} y={548} size={28} fill={K} anchor="middle">60 WORKING ADULTS</XLText></XLFade>
    <XLPop t={t} at={dol}><Bill x={760} y={220} s={0.95} rot={-4} /></XLPop>
    <XLPop t={t} at={wk}><g><Bill x={790} y={400} s={0.95} rot={5} /><XLChip x={760} y={150} text="WEEKEND 1" fill={N} size={22} /><XLChip x={790} y={500} text="WEEKEND 2" fill={N} size={22} /></g></XLPop></g>);
}
/* 5 — the result: two mood meters fill (STUFF vs TIME, TIME higher), then a stopwatch with LESS RUSHED */
function GTResult({ T, t, beats }) {
  const go = B(beats, 0, 0.1), hp = B(beats, 2, 1.1), rs = B(beats, 3, 1.6), k = cl((t - go) / 1.2);
  return (<g><XLBg kind="wall" />
    <Gift x={170} y={140} s={0.5} /><Meter x={130} y={210} h={300} level={lp(0.1, 0.55, k)} col={G} label="STUFF" />
    <SkipSponge x={420} y={140} s={0.42} /><Meter x={380} y={210} h={300} level={lp(0.1, t > hp ? 0.78 : 0.6, k)} col={GR} label="TIME" />
    <XLPop t={t} at={hp}><XLChip x={420} y={70} text="HAPPIER" fill={GR} col={K} size={28} rot={3} /></XLPop>
    <XLPop t={t} at={rs}><g><XLStopwatch x={800} y={300} r={150} text="CALM" /><XLChip x={800} y={530} text="LESS RUSHED" fill={A} col={K} size={28} rot={-3} /></g></XLPop>
    <XLFade t={t} at={go + 0.4}><XLText x={1040} y={596} size={16} fill="#C9CEDF" anchor="end">ILLUSTRATIVE · DIRECTION ONLY</XLText></XLFade></g>);
}
/* 6 — the effect: BUYING TIME stamp, then 100 dots; only 2 light up yellow, 2% chip */
function GTName({ T, t, beats }) {
  const bt = B(beats, 1, 0.5), dots = B(beats, 2, 1.0), two = B(beats, 3, 1.5);
  return (<g><XLBg kind="wallDark" /><XLCard x={60} y={40} w={960} h={530} />
    <XLPop t={t} at={bt}><XLStamp x={540} y={120} text="BUYING TIME" size={56} rot={-3} col={R} /></XLPop>
    {t > dots && [...Array(100)].map((_, i) => { const on = t > two && (i === 23 || i === 76);
      return <circle key={i} cx={200 + (i % 20) * 34} cy={240 + Math.floor(i / 20) * 50} r={on ? 15 : 12} fill={on ? A : '#C9CEDF'} stroke={K} strokeWidth="4" opacity={cl((t - dots - i * 0.004) / 0.2)} />; })}
    <XLPop t={t} at={two}><XLChip x={890} y={520} text="ONLY 2%" fill={A} col={K} size={34} rot={4} /></XLPop>
    <XLFade t={t} at={two + 0.3}><XLText x={200} y={530} size={22} fill={K}>ASKED HOW THEY'D SPEND $40</XLText></XLFade></g>);
}
/* 7 — payoff: the sink is empty and sparkling, Gus relieved; phone lights with Finn's text; GOING stamp */
function GTPayoff({ T, t, beats }) {
  const tx = B(beats, 2, 1.0), q = B(beats, 3, 1.5), go = B(beats, 4, 2.0);
  return (<g><XLBg kind="wall" /><rect x="-10" y="470" width="1100" height="150" fill="#3B2A24" stroke={K} strokeWidth="6" />
    <Sink x={230} y={460} n={0} T={T} />
    {[0, 1, 2].map((i) => <path key={i} d="M0 -22 L6 -6 L22 0 L6 6 L0 22 L-6 6 L-22 0 L-6 -6 Z" fill={A} transform={`translate(${150 + i * 80} ${380 - (i % 2) * 40}) scale(${0.7 + 0.3 * OS(T, 0.8, i * 0.3)})`} />)}
    <XLChip x={230} y={110} text="DONE FOR YOU ✓" fill={GR} col={K} size={26} rot={-3} />
    <XLChar x={600} y={420} s={0.56} who="gus" mood={t > go ? 'relief' : t > tx ? 'wide' : 'smile'} look={[18, -4]} bl={blink(T)} />
    <XLPop t={t} at={tx}><XLPhone x={900} y={290} w={240} h={420} rot={4} lit>
      <XLAvatar x={46} y={50} r={22} /><XLText x={80} y={60} size={24} fill={K}>FINN</XLText>
      {t > q && <g><rect x="16" y="110" width="176" height="80" rx="18" fill="#fff" stroke={K} strokeWidth="4" /><XLText x={104} y={160} size={24} fill={K} anchor="middle">QUIZ NIGHT?</XLText></g>}
      {t > go && <g><rect x="40" y="220" width="152" height="70" rx="18" fill={A} stroke={K} strokeWidth="4" /><XLText x={116} y={265} size={26} fill={K} anchor="middle">IN!!</XLText></g>}</XLPhone></XLPop>
    <XLPop t={t} at={go}><XLStamp x={600} y={90} text="GOING" size={50} rot={-5} col={GR} /></XLPop></g>);
}
/* 8 — end: A / B cards to comment; paper plane to the friend card with rubber gloves; DOES EVERY CHORE stamp */
function GTEnd({ T, t, beats }) {
  const sh = B(beats, 1, 0.5), ch = B(beats, 4, 1.9);
  return (<g><XLBg kind="wall" />
    <XLPop t={t} at={0.05}><g><XLCard x={70} y={150} w={150} h={150} fill={C} /><XLText x={145} y={250} size={80} fill={K} anchor="middle">A</XLText>
      <XLCard x={250} y={150} w={150} h={150} fill={A} /><XLText x={325} y={250} size={80} fill={K} anchor="middle">B</XLText></g></XLPop>
    <XLText x={235} y={380} size={34} fill="#fff" anchor="middle">COMMENT IT</XLText>
    {t > sh && <g><path d={`M450 300 H${lp(450, 640, EO((t - sh) / 0.5))}`} stroke="#fff" strokeWidth="10" strokeDasharray="26 18" strokeDashoffset={-T * 60} />
      <path d="M640 270 L680 300 L640 330" stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" /></g>}
    <XLPop t={t} at={sh + 0.3}><g><XLCard x={710} y={90} w={300} h={420} />
      <g transform="translate(860 220)"><circle r="66" fill="#C9CEDF" stroke={K} strokeWidth="6" /><circle cy="-14" r="25" fill={G} /><path d="M-42 44 Q0 0 42 44" fill={G} /></g>
      <g transform={`translate(860 370) rotate(${t > ch ? 12 * OS(T, 0.3) : 0})`}><path d="M-40 40 V-20 Q-40 -50 -20 -50 V-70 M-20 -50 H20 V-70 M20 -50 Q40 -50 40 -20 V40 Z" fill={A} stroke={K} strokeWidth="6" strokeLinejoin="round" /></g></g></XLPop>
    <XLPop t={t} at={ch}><XLStamp x={860} y={480} text="DOES EVERY CHORE" size={26} rot={-5} /></XLPop></g>);
}

Object.assign(window, { GTHook, GTPick, GTTwist, GTStudy, GTResult, GTName, GTPayoff, GTEnd });
})();
