// art.jsx — "Should You Change Your Answer?" (June ep. 13, with Theo cameo; ted-MG motion graphics).
// Kruger, Wirtz & Miller 2005 (JPSP 88(5), "Counterfactual thinking and the first instinct fallacy"): eraser marks on the midterms of
// 1,561 University of Illinois intro-psych students; of 3,291 answer changes 51% went wrong→right, 25% right→wrong, 23% wrong→wrong.
// Of 51 students asked, 75% expected right→wrong changes to be more common (APA Monitor, Apr 2005).
// June = the viewer's stand-in. Full 1080x1920 frames; captions at y ~1480, faces and numbers kept out of y 1370-1600.
// 8 lines / 80 words; every scene has >= 2 beat-driven events.
(function () {
const { AMB: A, RED: R, INK: K, clamp: cl, lerp: lp, eo: EO, back: BK, blink: BL, osc, extra } = MG;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const T2 = (x, y, s, fill, txt, anchor = 'middle', font = "'Bebas Neue', sans-serif") => <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontSize={s} fill={fill}>{txt}</text>;
const OS = "'Oswald', sans-serif", GR = '#4fc27a', PAPER = '#f4efe4';

/* exam sheet: question 12 with options A–D; ring = {i, p}; ring2 = second ring; erase 0..1 smudges option B; mark 'tick' | 'cross' */
const Paper = ({ x, y, s = 1, rot = 0, ring, ring2, erase = 0, mark, markK = 1 }) => {
  const oy = (i) => -150 + i * 115;
  const R1 = (r, col) => r && r.p > 0 && <circle cx={-170} cy={oy(r.i)} r={50} fill="none" stroke={col} strokeWidth="10" strokeDasharray={`${314 * cl(r.p)} 400`} opacity={r.a == null ? 1 : r.a} transform={`rotate(-90 -170 ${oy(r.i)})`} />;
  return (<g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
    <rect x="-262" y="-322" width="532" height="672" rx="14" fill="#000" opacity="0.18" />
    <rect x="-270" y="-330" width="532" height="672" rx="14" fill={PAPER} stroke={K} strokeWidth="8" />
    {T2(-215, -235, 70, K, 'Q12.', 'start')}<line x1="-90" y1="-258" x2="200" y2="-258" stroke="#9aa3bf" strokeWidth="9" strokeLinecap="round" />
    {['A', 'B', 'C', 'D'].map((L, i) => <g key={L}><circle cx={-170} cy={oy(i)} r={32} fill="#fff" stroke={K} strokeWidth="6" />{T2(-170, oy(i) + 17, 48, K, L)}
      <line x1="-110" y1={oy(i)} x2={lp(150, 200, (i % 2))} y2={oy(i)} stroke="#9aa3bf" strokeWidth="9" strokeLinecap="round" /></g>)}
    {erase > 0 && <ellipse cx={-160} cy={oy(1)} rx={80} ry={46} fill="#c9c3b6" opacity={0.6 * cl(erase)} />}
    {R1(ring, K)}{R1(ring2, A)}
    {mark === 'tick' && <path d={`M60 -40 L120 30 L${lp(120, 240, cl(markK))} ${lp(30, -130, cl(markK))}`} fill="none" stroke={GR} strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" />}
    {mark === 'cross' && <g stroke={R} strokeWidth="26" strokeLinecap="round" opacity={cl(markK)}><line x1="70" y1="-120" x2="230" y2="40" /><line x1="230" y1="-120" x2="70" y2="40" /></g>}
  </g>);
};
/* pink eraser block */
const Eraser = ({ x, y, s = 1, rot = 0 }) => (<g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
  <rect x="-110" y="-55" width="220" height="110" rx="20" fill="#f28fa6" stroke={K} strokeWidth="8" /><rect x="10" y="-55" width="100" height="110" rx="14" fill="#6a7bd1" stroke={K} strokeWidth="8" /></g>);
/* pencil */
const Pencil = ({ x, y, rot = 30, s = 1 }) => (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
  <rect x="-20" y="-240" width="40" height="200" fill={A} stroke={K} strokeWidth="7" /><path d="M-20 -40 L0 20 L20 -40 Z" fill="#f2d3a8" stroke={K} strokeWidth="7" strokeLinejoin="round" />
  <rect x="-20" y="-272" width="40" height="34" fill="#f28fa6" stroke={K} strokeWidth="7" /></g>);

/* 1 — hook: exam on the desk; ring on B; the eraser rubs it out; ring on C; June watching, worried */
function JFHook({ T, t, beats }) {
  const q = b(beats, 0, 0.05), cb = b(beats, 1, 0.5), sw = b(beats, 2, 1.0), cc = b(beats, 3, 1.4);
  const ex = t > sw && t < cc + 0.2 ? 330 + 30 * osc(T, 0.18) : 330;
  return (<g><MGBg kind="room" />
    <MGChip x={540} y={170} text="EXAM · QUESTION 12" size={46} pop={(t - q) / 0.25} />
    <Paper x={470} y={720} s={1.02} rot={-3} ring={{ i: 1, p: (t - cb) / 0.35, a: t > sw ? 1 - cl((t - sw) / 0.4) : 1 }} erase={(t - sw) / 0.4} ring2={{ i: 2, p: (t - cc) / 0.35 }} />
    {t > sw && t < cc + 0.6 && <Eraser x={ex} y={600} s={0.8} rot={-20} />}
    {t > cc && <Pencil x={410} y={810} rot={35} />}
    <MGHead x={880} y={1180} r={115} who="june" look={[-0.8, -0.5]} brow={t > sw ? 'worried' : 'flat'} mouth={t > cc ? 'wave' : 'flat'} sweat={t > sw ? (T * 0.7) % 1 : null} bl={BL(T)} /></g>);
}
/* 2 — the rule: TRUST YOUR GUT sticky note; a big 1ST badge on FIRST; June nods, smug, on RIGHT? */
function JFPredict({ T, t, beats }) {
  const n = b(beats, 0, 0.1), f = b(beats, 1, 0.5), r = b(beats, 2, 1.0);
  return (<g><MGBg kind="wall" c1="#cfe0d8" c2="#a9c4b8" />
    {t > n && <g transform={`translate(300 420) rotate(-6) scale(${BK((t - n) / 0.3)})`}><rect x="-190" y="-170" width="380" height="340" fill="#ffe27a" stroke={K} strokeWidth="8" />
      {T2(0, -50, 80, K, 'TRUST')}{T2(0, 40, 80, K, 'YOUR GUT')}{T2(0, 120, 40, R, 'NEVER CHANGE IT', 'middle', OS)}</g>}
    {t > f && <g transform={`translate(790 430) scale(${BK((t - f) / 0.3)}) rotate(${6 * osc(T, 1.2)})`}><circle r="150" fill={A} stroke={K} strokeWidth="10" />{T2(0, 45, 150, K, '1ST')}</g>}
    {t > r && <MGChip x={790} y={700} text="RIGHT?" col={R} txt="#fff" size={48} pop={(t - r) / 0.25} />}
    <MGBust x={540} y={1150} r={140} who="june" look={t > f ? [0.6, -0.5] : [-0.5, -0.5]} mouth={t > r ? 'smile' : 'flat'} brow={t > r ? 'up' : 'flat'} bl={BL(T)} /></g>);
}
/* 3 — snapback: a giant eraser drops in, a green tick slams on RIGHT, ring + USUALLY RIGHT title */
function JFTwist({ T, t, beats }) {
  const e = b(beats, 0, 0.05), u = b(beats, 1, 0.5), rt = b(beats, 2, 0.9);
  return (<g><MGBg kind="navy" T={T} />
    <MGGlow x={540} y={760} r={420} col={A} a={t > rt ? 0.35 : 0.12} />
    <g transform={`translate(0 ${(1 - EO((t - e) / 0.35)) * -700})`}><Eraser x={540} y={760} s={2.4} rot={-12 + 3 * osc(T, 2)} /></g>
    {t > u && <MGChip x={540} y={1110} text="THE EVIDENCE SAYS…" size={44} outline pop={(t - u) / 0.25} />}
    {t > rt && <path d={`M330 520 L450 640 L${lp(450, 760, EO((t - rt) / 0.3))} ${lp(640, 330, EO((t - rt) / 0.3))}`} fill="none" stroke={GR} strokeWidth="44" strokeLinecap="round" strokeLinejoin="round" />}
    {t > rt && <MGTitle lines={[['USUALLY', '#fff', 120], ['RIGHT', A, 190]]} y={170} a={cl((t - rt) / 0.2)} />}
    {t > rt + 0.2 && <MGRing cx={540} cy={760} rx={340} ry={240} p={(t - rt - 0.2) / 0.5} />}</g>);
}
/* 4 — the study: KRUGER, WIRTZ & MILLER chip; a stack of exams pops; 1,561 counts up; a magnifier lands on an eraser smudge */
function JFStudy({ T, t, beats }) {
  const r = b(beats, 1, 0.5), em = b(beats, 2, 1.0), n = b(beats, 3, 1.5), ex = b(beats, 4, 1.9);
  const cnt = Math.round(1561 * EO((t - n) / 0.7));
  return (<g><MGBg kind="dark" T={T} />
    <MGChip x={540} y={150} text="KRUGER, WIRTZ & MILLER · 2005" size={38} pop={t / 0.25} />
    {t > r && <MGChip x={540} y={250} text="UNIVERSITY OF ILLINOIS" size={32} outline pop={(t - r) / 0.25} />}
    {t > em && [0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${300 + i * 14} ${830 - i * 26}) rotate(${-8 + i * 5}) scale(${0.55 * BK((t - em - i * 0.06) / 0.3)})`}><rect x="-270" y="-330" width="540" height="680" rx="14" fill={PAPER} stroke={K} strokeWidth="10" />
      {[0, 1, 2, 3].map((k) => <line key={k} x1="-200" y1={-200 + k * 120} x2="200" y2={-200 + k * 120} stroke="#9aa3bf" strokeWidth="14" strokeLinecap="round" />)}
      <ellipse cx="-60" cy="-80" rx="110" ry="50" fill="#c9c3b6" opacity="0.8" /></g>)}
    {t > n && <g>{T2(780, 720, 200, A, cnt.toLocaleString('en-US'))}{T2(780, 790, 52, '#fff', 'EXAMS', 'middle', OS)}</g>}
    {t > ex && <g transform={`translate(${lp(700, 330, EO((t - ex) / 0.5))} ${lp(1150, 760, EO((t - ex) / 0.5))})`}>
      <circle r="120" fill="#cfe6ff" fillOpacity="0.35" stroke={K} strokeWidth="14" /><line x1="85" y1="85" x2="190" y2="190" stroke={K} strokeWidth="34" strokeLinecap="round" />
      {t > ex + 0.5 && <MGChip x={0} y={-170} text="ERASER MARK" col={R} txt="#fff" size={34} pop={(t - ex - 0.5) / 0.25} />}</g>}</g>);
}
/* 5 — the result: two bars grow; WRONG→RIGHT 51% (green) on RIGHT, RIGHT→WRONG 25% (red) on JUST 25 */
function JFResult({ T, t, beats }) {
  const g = b(beats, 0, 0.1), rr = b(beats, 2, 0.9), r2 = b(beats, 3, 1.4);
  const h1 = 640 * EO((t - g) / 0.7), h2 = 314 * EO((t - r2) / 0.6);
  return (<g><MGBg kind="navy" T={T} />
    <MGChip x={540} y={150} text="3,291 ANSWER CHANGES" size={42} pop={t / 0.25} />
    <line x1="120" y1="1260" x2="960" y2="1260" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
    <rect x={150} y={1260 - h1} width={280} height={h1} rx="10" fill={GR} stroke={K} strokeWidth="8" />
    {t > g && <g>{T2(290, 1240 - h1, 150, '#fff', `${Math.round(51 * EO((t - g) / 0.7))}%`)}{T2(290, 1320, 40, '#fff', 'WRONG → RIGHT', 'middle', OS)}</g>}
    {t > rr && <MGRing cx={290} cy={1260 - h1 / 2} rx={210} ry={h1 / 2 + 130} p={(t - rr) / 0.5} rot={-4} />}
    {t > r2 && <g><rect x={650} y={1260 - h2} width={280} height={h2} rx="10" fill={R} stroke={K} strokeWidth="8" />
      {T2(790, 1240 - h2, 150, '#fff', `${Math.round(25 * EO((t - r2) / 0.6))}%`)}{T2(790, 1320, 40, '#fff', 'RIGHT → WRONG', 'middle', OS)}</g>}
    <MGHead x={880} y={400} r={80} who="june" look={[-0.8, 0.4]} brow={t > rr ? 'up' : 'flat'} mouth={t > rr ? 'o' : 'flat'} bl={BL(T)} /></g>);
}
/* 6 — the name: spotlight; 3 IN 4 STUDENTS ASKED chip; a DON'T SWITCH speech bubble; title FIRST-INSTINCT FALLACY */
function JFName({ T, t, beats }) {
  const s = b(beats, 0, 0.05), o = b(beats, 2, 0.8), fi = b(beats, 3, 1.4), fa = b(beats, 4, 1.8);
  return (<g><MGBg kind="stage" T={T} />
    <MGSpot x={540} yTop={-40} yBot={1330} wTop={160} wBot={760} a={0.42} />
    {t > fi && <MGTitle lines={[['FIRST-INSTINCT', '#fff', 120], ['FALLACY', A, 180]]} y={190} a={cl((t - fi) / 0.25)} />}
    {t > s && <MGChip x={540} y={fa < 99 && t > fi ? 560 : 300} text="3 IN 4 STUDENTS ASKED:" size={38} outline pop={(t - s) / 0.25} />}
    {t > o && <MGBubble x={760} y={880} text="DON'T|SWITCH!" k={(t - o) / 0.3} size={50} />}
    <MGPerson x={480} y={1330} s={3.1} who="june" look={t > fa ? [0, -0.6] : [0.6, -0.4]} mouth={t > fa ? 'o' : 'flat'} brow={t > fa ? 'up' : 'worried'} bl={BL(T, 0.2)} /></g>);
}
/* 7 — payoff: memory shelf: a big glowing red-cross switch card stays; two green-tick cards fade away; June winces then shrugs */
function JFPayoff({ T, t, beats }) {
  const bs = b(beats, 0, 0.05), st = b(beats, 1, 0.4), so = b(beats, 3, 1.1), al = b(beats, 4, 1.4), fade = cl((t - al) / 0.6);
  return (<g><MGBg kind="wall" c1="#4a2f5c" c2="#2a1b38" />
    <MGChip x={540} y={150} text="WHAT YOU REMEMBER" size={44} pop={(t - bs) / 0.25} />
    {[0, 1].map((i) => <g key={i} opacity={t > so ? 1 - fade * 0.85 : 1}><Paper x={250 + i * 580} y={620} s={0.42} rot={i ? 8 : -8} ring={{ i: 2, p: 1 }} mark="tick" />
      {t > so && T2(250 + i * 580, 830, 40, '#fff', 'FORGOTTEN', 'middle', OS)}</g>)}
    {t > st && <g><MGGlow x={540} y={720} r={330} col={R} a={0.45 + 0.1 * osc(T, 0.5)} /><Paper x={540} y={720} s={0.7 * BK((t - st) / 0.3)} ring={{ i: 1, p: 1 }} mark="cross" markK={(t - st) / 0.2} /></g>}
    {t > st && <MGChip x={540} y={1040} text="STUNG · REPLAYED · REMEMBERED" col={R} txt="#fff" size={34} pop={(t - st - 0.15) / 0.25} />}
    <MGHead x={540} y={1230} r={100} who="june" look={[0, -0.6]} brow={t > al ? 'up' : 'worried'} mouth={t > al ? 'smile' : 'wave'} bl={BL(T)} /></g>);
}
/* 8 — end: Theo hands back the exam: C ticked; SWITCH OR STICK? title; NEVER ERASES chip on a friend clutching a pen */
function JFEnd({ T, t, beats }) {
  const sd = b(beats, 1, 0.5), fr = b(beats, 2, 0.8), er = b(beats, 3, 1.2);
  return (<g><MGBg kind="room" />
    <MGTitle lines={[['SWITCH', '#fff', 140], ['OR STICK?', A, 170]]} y={180} a={cl(t / 0.25)} />
    <Paper x={540} y={760} s={0.62} ring={{ i: 2, p: 1 }} mark="tick" markK={(t - 0.1) / 0.35} />
    <MGPerson x={220} y={1330} s={2.5} who="theo" look={[0.8, -0.2]} mouth="smile" brow="up" bl={BL(T, 0.4)} />
    <MGPerson x={540} y={1330} s={2.5} who="june" look={[-0.6, -0.4]} mouth={t > sd ? 'grin' : 'smile'} brow="up" bl={BL(T)} />
    {t > fr && <MGPerson x={860} y={1330} s={2.5} who={extra(7)} look={[-0.4, 0.2]} mouth="flat" brow="worried" bl={BL(T, 0.6)} />}
    {t > er && <g><Pencil x={930} y={1150} rot={-20} s={0.7} /><MGChip x={860} y={830} text="NEVER ERASES" col={R} txt="#fff" size={40} pop={(t - er) / 0.25} /></g>}</g>);
}

Object.assign(window, { JFHook, JFPredict, JFTwist, JFStudy, JFResult, JFName, JFPayoff, JFEnd });
})();
