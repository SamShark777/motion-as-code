// art.jsx — "Why Normal Faces Look 'Meh' After Scrolling" (Finn ep. 4, experiment log; Ivy cameo).
// Contrast effect: Kenrick & Gutierres 1980 (JPSP, "Contrast effects and judgments of physical attractiveness: When beauty
// becomes a social problem"): young men who had just watched Charlie's Angels rated a photo of an average-looking woman as
// less attractive than men who had watched a different show. Bars on screen are a shape only (no numbers, no scale).
// We do NOT claim the partner version (Kenrick, Gutierres & Goldberg 1989) — it failed to replicate (Balzarini et al. 2017).
// The people on the phone are grey avatars (cast rule); the show is a TV label only, no likenesses.
// 9 lines / 85 words (retention reset); every scene has ≥ 2 beat-driven events.
(function () {
const { ACC: A, RED: R, INK: K, CREAM: C, NAVY: N, GREY: G, GREEN: GR, BLUE: BL, clamp: cl, eo: EO, back: BK, osc: OS, hsh, beat: B } = XL;
const blink = (T, ph = 0) => (((T + ph) % 3.4) > 3.26 ? 1 : 0);

/* a sparkle */
function Spark({ x, y, s = 1, col = A }) {
  return <path d={`M${x} ${y - 22 * s} L${x + 6 * s} ${y - 6 * s} L${x + 22 * s} ${y} L${x + 6 * s} ${y + 6 * s} L${x} ${y + 22 * s} L${x - 6 * s} ${y + 6 * s} L${x - 22 * s} ${y} L${x - 6 * s} ${y - 6 * s} Z`} fill={col} stroke={K} strokeWidth="3" />;
}
/* a profile card: grey avatar; glam = gold frame + sparkles */
function Profile({ x, y, w = 200, h = 250, glam, label, T = 0 }) {
  return (<g><rect x={x} y={y} width={w} height={h} rx="18" fill={glam ? A : '#fff'} stroke={K} strokeWidth="6" />
    <rect x={x + 14} y={y + 14} width={w - 28} height={h - 80} rx="12" fill={glam ? '#FFE9A8' : '#DDE2F0'} stroke={K} strokeWidth="4" />
    <XLAvatar x={x + w / 2} y={y + 14 + (h - 80) / 2} r={Math.min(w, h) * 0.24} />
    {glam && <g><Spark x={x + 30} y={y + 30} s={0.8 + 0.2 * OS(T, 0.8)} col="#fff" /><Spark x={x + w - 30} y={y + 60} s={0.6 + 0.2 * OS(T, 0.9, 0.3)} col="#fff" /></g>}
    {label && <XLText x={x + w / 2} y={y + h - 24} size={24} fill={K} anchor="middle">{label}</XLText>}</g>);
}
/* a retro TV set with a label on screen */
function TV({ x, y, label, glam, T = 0 }) {
  return (<g><rect x={x} y={y} width="340" height="240" rx="26" fill="#6B4A3A" stroke={K} strokeWidth="7" />
    <rect x={x + 22} y={y + 22} width="230" height="196" rx="20" fill={glam ? '#3A2D6E' : '#2B3A67'} stroke={K} strokeWidth="6" />
    {glam && [0, 1, 2].map((i) => <Spark key={i} x={x + 60 + i * 70} y={y + 80 + (i % 2) * 30} s={0.7 + 0.25 * Math.abs(OS(T, 0.7, i * 0.3))} />)}
    <XLText x={x + 170} y={y + 300} size={30} fill={C} anchor="middle">{label}</XLText>
    <circle cx={x + 296} cy={y + 70} r="18" fill="#C9CEDF" stroke={K} strokeWidth="5" /><circle cx={x + 296} cy={y + 130} r="18" fill="#C9CEDF" stroke={K} strokeWidth="5" />
    <path d={`M${x + 100} ${y} L${x + 60} ${y - 60} M${x + 180} ${y} L${x + 230} ${y - 60}`} stroke={K} strokeWidth="6" strokeLinecap="round" /></g>);
}

/* 1 — Finn in bed, scrolling glam cards; then a normal one stops the scroll */
function XCSScroll({ T, t, beats }) {
  const stop = B(beats, 4, 2.4), stopped = t >= stop, off = stopped ? 0 : (t * 380) % 300;
  return (<g><XLBg kind="room" />
    <XLChar x={250} y={400} s={0.95} who="finn" mood={stopped ? 'squint' : 'worried'} look={[22, 6]} bl={blink(T)} />
    <XLPhone x={700} y={304} w={300} h={540} lit>
      <g>{stopped ? <Profile x={24} y={130} w={220} h={260} label="NEW" />
        : [0, 1, 2].map((i) => <Profile key={i} x={24} y={-160 + i * 300 - off + 300} w={220} h={260} glam T={T + i} />)}</g></XLPhone>
    <XLPop t={t} at={B(beats, 1, 0.5)}><XLChip x={960} y={80} text="★★★★★" fill={A} col={K} size={26} /></XLPop>
    <XLPop t={t} at={B(beats, 2, 1.1)}><XLChip x={410} y={70} text="20 MIN" fill={N} size={30} /></XLPop>
    <XLPop t={t} at={stop}><XLChip x={960} y={540} text="NORMAL" fill={GR} col={K} size={28} /></XLPop></g>);
}
/* 2 — "meh" */
function XCSMeh({ T, t, beats }) {
  const meh = B(beats, 1, 0.6);
  return (<g><XLBg kind="wallDark" />
    <Profile x={440} y={60} w={300} h={380} label="HI! I LIKE HIKING" />
    <XLChar x={180} y={420} s={0.85} who="finn" mood={t >= meh ? 'squint' : 'neutral'} look={[24, -8]} bl={blink(T, 0.4)} />
    <XLPop t={t} at={meh}><g><ellipse cx="270" cy="110" rx="150" ry="70" fill="#fff" stroke={K} strokeWidth="6" /><circle cx="220" cy="200" r="16" fill="#fff" stroke={K} strokeWidth="5" />
      <XLText x={270} y={128} size={52} fill={K} anchor="middle">MEH.</XLText></g></XLPop>
    <XLPop t={t} at={B(beats, 2, 1.2)}><XLChip x={890} y={500} text="THEIR FAULT?" fill={R} size={32} rot={-4} /></XLPop>
    <XLFade t={t} at={B(beats, 3, 1.8)}><XLText x={890} y={200} size={90} fill={A} anchor="middle">?</XLText></XLFade></g>);
}
/* 3 — snapback: the glam stack tips the scale against the normal card */
function XCSCompare({ T, t, beats }) {
  const k = EO((t - B(beats, 1, 0.4)) / 0.5), tilt = -10 * k;
  return (<g><XLBg kind="wallDark" />
    <path d="M540 560 L500 600 H580 Z" fill="#C9CEDF" stroke={K} strokeWidth="6" /><rect x="530" y="250" width="20" height="320" fill="#C9CEDF" stroke={K} strokeWidth="5" />
    <g transform={`rotate(${tilt} 540 250)`}>
      <rect x="180" y="240" width="720" height="20" rx="10" fill="#C9CEDF" stroke={K} strokeWidth="6" />
      <g transform={`rotate(${tilt} 260 250)`}>{[0, 1, 2].map((i) => <Profile key={i} x={180 + i * 16} y={80 - i * 12} w={140} h={160} glam T={T + i} />)}</g>
      <g transform={`rotate(${tilt} 820 250)`}><Profile x={750} y={80} w={140} h={160} /></g></g>
    <XLPop t={t} at={B(beats, 2, 0.9)}><XLStamp x={300} y={520} text="COMPARING" size={46} rot={-5} /></XLPop>
    <XLChar x={880} y={520} s={0.5} who="finn" mood={k > 0.3 ? 'wide' : 'squint'} look={[-14, -12]} /></g>);
}
/* 4 — the 1980 study: two TVs */
function XCSStudy({ T, t, beats }) {
  return (<g><XLBg kind="wall" />
    <XLText x={540} y={70} size={28} fill={C} anchor="middle">1980 · KENRICK &amp; GUTIERRES</XLText>
    <XLPop t={t} at={B(beats, 2, 0.8)}><TV x={110} y={160} label="CHARLIE'S ANGELS" glam T={T} /></XLPop>
    <XLPop t={t} at={B(beats, 4, 1.8)}><TV x={630} y={160} label="ANOTHER SHOW" T={T} /></XLPop>
    <XLFade t={t} at={B(beats, 1, 0.4)}><XLText x={540} y={130} size={24} fill={A} anchor="middle">YOUNG MEN · TWO GROUPS</XLText></XLFade>
    <XLFade t={t} at={B(beats, 3, 1.4)}><XLText x={540} y={330} size={60} fill={C} anchor="middle">OR</XLText></XLFade></g>);
}
/* 5 — the same photo goes to both groups */
function XCSPhoto({ T, t, beats }) {
  const sw = EO((t - B(beats, 1, 0.5)) / 0.5);
  return (<g><XLBg kind="wallDark" />
    <g transform={`translate(0 ${(1 - sw) * 40})`} opacity={0.4 + 0.6 * sw}><Profile x={390} y={60} w={300} h={380} label="RATE HER" /></g>
    <XLPop t={t} at={B(beats, 2, 1.0)}><XLChip x={220} y={480} text="GROUP A" fill={A} col={K} size={30} /></XLPop>
    <XLPop t={t} at={B(beats, 2, 1.0) + 0.2}><XLChip x={860} y={480} text="GROUP B" fill={BL} size={30} /></XLPop>
    <XLFade t={t} at={B(beats, 3, 1.6)}><path d="M330 420 L250 450 M750 420 L830 450" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
      <XLText x={540} y={560} size={30} fill={C} anchor="middle">SAME PHOTO</XLText></XLFade></g>);
}
/* 6 — result: lower rating after the Angels (shape only) */
function XCSLess({ T, t, beats }) {
  return (<g><XLBg kind="wallDark" />
    <XLBars t={t} title="HOW ATTRACTIVE?" note="SHAPE ONLY · NO SCALE" bars={[
      { label: ['OTHER', 'SHOW'], v: 0.75, col: BL, at: 0 },
      { label: ['AFTER', 'ANGELS'], v: 0.5, col: A, at: B(beats, 1, 0.5) }]} />
    <XLPop t={t} at={B(beats, 2, 1.0)}><g><path d="M760 140 V260" stroke={R} strokeWidth="14" strokeLinecap="round" /><path d="M725 225 L760 270 L795 225" stroke={R} strokeWidth="14" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g></XLPop>
    <XLPop t={t} at={B(beats, 2, 1.0) + 0.2}><XLChip x={850} y={320} text="LESS" fill={R} size={34} /></XLPop></g>);
}
/* 7 — the name: grading on a curve */
function XCSCurve({ T, t, beats }) {
  const g = (i, at) => <XLPop t={t} at={at}><XLText x={170 + i * 190 + 60} y={420} size={54} fill={GR} anchor="middle">A+</XLText></XLPop>;
  return (<g><XLBg kind="wall" />
    <XLPop t={t} at={B(beats, 1, 0.4)}><XLStamp x={540} y={90} text="CONTRAST EFFECT" size={44} rot={-3} col={A} /></XLPop>
    {[0, 1, 2].map((i) => <g key={i}><Profile x={170 + i * 190} y={170} w={130} h={170} glam T={T + i} />{g(i, B(beats, 2, 1.0) + i * 0.15)}</g>)}
    <Profile x={760} y={170} w={150} h={190} />
    <XLPop t={t} at={B(beats, 3, 1.6)}><XLText x={835} y={440} size={70} fill={R} anchor="middle">C?</XLText></XLPop>
    <XLFade t={t} at={B(beats, 3, 1.6)}><path d="M770 470 Q835 520 900 470" stroke={R} strokeWidth="8" fill="none" strokeLinecap="round" /></XLFade></g>);
}
/* 8 — payoff: phone face down, the normal profile looks... normal. Ivy leans in */
function XCSFlip({ T, t, beats }) {
  const down = t >= B(beats, 3, 1.6);
  return (<g><XLBg kind="room" />
    <XLChar x={420} y={400} s={0.85} who="finn" mood={down ? 'relief' : 'squint'} look={[20, 0]} bl={blink(T)} />
    {down ? <XLPhone x={680} y={480} w={300} h={160} back rot={0} /> : <XLPhone x={720} y={300} w={220} h={380} lit><Profile x={20} y={60} w={148} h={220} /></XLPhone>}
    <XLPop t={t} at={B(beats, 1, 0.6)}><g><XLChar x={990} y={300} s={0.6} who="ivy" mood="smile" look={[-16, 0]} />
      <rect x="800" y="40" width="250" height="80" rx="24" fill="#fff" stroke={K} strokeWidth="6" /><XLText x={925} y={92} size={28} fill={K} anchor="middle">SEEMS NICE!</XLText></g></XLPop>
    <XLPop t={t} at={B(beats, 3, 1.6)}><XLStamp x={680} y={330} text="THE SCROLL" size={40} rot={-6} /></XLPop></g>);
}
/* 9 — question, then the share */
function XCSShare({ T, t, beats }) {
  const share = t >= B(beats, 2, 1.4);
  return (<g><XLBg kind="wall" />
    {!share ? (<g><XLCard x={190} y={60} w={700} h={480} />
      <XLText x={540} y={200} size={50} fill={K} anchor="middle">HAS THIS</XLText>
      <XLText x={540} y={270} size={50} fill={K} anchor="middle">FOOLED YOU?</XLText>
      <XLPop t={t} at={B(beats, 1, 0.6)}><XLChip x={420} y={400} text="YES" fill={GR} col={K} size={44} /></XLPop>
      <XLPop t={t} at={B(beats, 1, 0.6) + 0.2}><XLChip x={660} y={400} text="NO" fill={R} size={44} /></XLPop></g>)
    : (<g><XLPulse T={T}><circle cx="300" cy="300" r="120" fill={A} stroke={K} strokeWidth="8" /></XLPulse>
      <path d="M240 300 L370 240 L330 370 L305 318 Z" fill="#fff" stroke={K} strokeWidth="6" strokeLinejoin="round" />
      <path d="M460 300 H640" stroke="#fff" strokeWidth="10" strokeDasharray="26 18" strokeDashoffset={-T * 60} /><path d="M640 270 L680 300 L640 330" stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" />
      <XLPop t={t} at={B(beats, 3, 2.0)}><g><XLCard x={720} y={120} w={260} h={360} />
        <g transform="translate(850 240)"><circle r="62" fill="#C9CEDF" stroke={K} strokeWidth="6" /><circle cy="-14" r="24" fill={G} /><path d="M-40 42 Q0 0 40 42" fill={G} /></g>
        <XLText x={850} y={380} size={26} fill={K} anchor="middle">SWIPES LEFT</XLText>
        <XLText x={850} y={420} size={26} fill={R} anchor="middle">ON EVERYONE</XLText></g></XLPop></g>)}</g>);
}

Object.assign(window, { XCSScroll, XCSMeh, XCSCompare, XCSStudy, XCSPhoto, XCSLess, XCSCurve, XCSFlip, XCSShare });
})();
