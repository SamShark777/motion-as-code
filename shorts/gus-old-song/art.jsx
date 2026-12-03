// art.jsx — "Why Old Songs Hit Different" (Gus ep. 6, experiment log; Finn cameo in the passenger seat).
// Reminiscence bump: Rubin, Wetzler & Nebes 1986 ("Autobiographical memory across the lifespan", in Rubin (Ed.),
// Autobiographical Memory, Cambridge UP): older adults' memories to cue words, plotted by age at the time, show the recent
// years plus a bump at roughly ages 10–30. The curve on screen is a shape only (no numbers, no scale).
// 8 lines / 85 words (retention reset); every scene has ≥ 2 beat-driven events.
// Each scene draws ONLY the 1080×608 panel with xplog-kit.jsx; the engine draws the HUD + caption.
(function () {
const { ACC: A, RED: R, INK: K, CREAM: C, NAVY: N, GREY: G, GREEN: GR, BLUE: BL, clamp: cl, eo: EO, back: BK, osc: OS, hsh, beat: B } = XL;
const blink = (T, ph = 0) => (((T + ph) % 3.4) > 3.26 ? 1 : 0);

/* a music note */
function Note({ x, y, s = 1, col = A }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}><ellipse cx="0" cy="0" rx="20" ry="15" fill={col} stroke={K} strokeWidth="5" transform="rotate(-20)" />
    <path d="M17 -4 V-70 L48 -58" fill="none" stroke={K} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /></g>);
}
/* notes drifting up from (x, y) after `at` */
function Notes({ x, y, t, at, n = 4 }) {
  if (t < at) return null;
  return (<g>{[...Array(n)].map((_, i) => { const u = ((t - at) * 0.6 + i / n) % 1; return <g key={i} opacity={1 - u}><Note x={x + i * 50 + OS(t + i, 1.2) * 18} y={y - u * 220} s={0.7 + 0.3 * hsh(i)} col={i % 2 ? A : C} /></g>; })}</g>);
}
/* the age timeline: 0…70 on a cream card */
const TX = (age) => 150 + (age / 70) * 780;
function Timeline({ y = 330 }) {
  return (<g><XLCard x={90} y={y - 150} w={900} h={260} />
    <line x1={TX(0)} y1={y} x2={TX(70)} y2={y} stroke={K} strokeWidth="8" strokeLinecap="round" />
    {[0, 10, 20, 30, 40, 50, 60, 70].map((a) => <g key={a}><line x1={TX(a)} y1={y - 14} x2={TX(a)} y2={y + 14} stroke={K} strokeWidth="6" />
      <XLText x={TX(a)} y={y + 58} size={26} fill={K} anchor="middle">{a}</XLText></g>)}
    <XLText x={TX(0)} y={y - 100} size={22} fill={G}>AGE</XLText></g>);
}

/* 1 — Gus driving, an old song comes on */
function XOSCar({ T, t, beats }) {
  const on = B(beats, 2, 1.0), k = t >= on;
  return (<g><rect width="1080" height="608" fill="#141A33" />
    <path d="M0 330 L1080 330 L1080 608 L0 608 Z" fill="#1F284C" />
    <path d="M440 330 L640 330 L900 608 L180 608 Z" fill="#2B3459" />
    {[0, 1, 2].map((i) => { const u = (T * 0.8 + i / 3) % 1; return <rect key={i} x={536 - u * 20} y={340 + u * 260} width={8 + u * 40} height={18 + u * 40} fill={A} opacity="0.7" />; })}
    {[[120, 70], [260, 40], [860, 60], [980, 110], [700, 30]].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="4" fill={C} opacity={0.5 + 0.5 * Math.abs(OS(T, 1.4, i * 0.3))} />)}
    <XLChar x={360} y={330} s={0.95} who="gus" mood={k ? (Math.floor(T * 3) % 2 ? 'wide' : 'smile') : 'neutral'} look={[18, 0]} bl={k ? 0 : blink(T)} />
    <rect x="-10" y="470" width="1100" height="150" fill="#2A1F1C" stroke={K} strokeWidth="8" />
    <circle cx="360" cy="560" r="120" fill="none" stroke={K} strokeWidth="26" /><circle cx="360" cy="560" r="120" fill="none" stroke="#3B2A24" strokeWidth="14" />
    <rect x="660" y="490" width="300" height="96" rx="14" fill={N} stroke={K} strokeWidth="7" />
    <XLText x={810} y={530} size={22} fill={G} anchor="middle">NOW PLAYING</XLText>
    <XLFade t={t} at={B(beats, 1, 0.6)}><XLText x={810} y={570} size={30} fill={A} anchor="middle">{'♪'} TRACK FROM AGE 16</XLText></XLFade>
    <Notes x={500} y={300} t={t} at={on} />
    <XLPop t={t} at={B(beats, 4, 2.2)}><XLChip x={820} y={400} text="EVERY WORD" fill={A} col={K} size={34} rot={-4} /></XLPop></g>);
}
/* 2 — the guess: memories spread evenly along the timeline */
function XOSGuess({ T, t, beats }) {
  const b0 = B(beats, 1, 0.5);
  return (<g><XLBg kind="wallDark" /><Timeline />
    {[...Array(8)].map((_, i) => { const at = b0 + i * 0.12; return t < at ? null : <g key={i}><XLPop t={t} at={at}><circle cx={TX(4 + i * 9)} cy={270} r="20" fill={BL} stroke={K} strokeWidth="5" /></XLPop></g>; })}
    <XLPop t={t} at={B(beats, 2, 1.2)}><XLChip x={540} y={150} text="EVENLY?" fill={N} size={40} /></XLPop>
    <XLPop t={t} at={B(beats, 3, 1.8)}><XLStamp x={900} y={150} text="?" size={60} rot={8} col={A} /></XLPop>
    <XLChar x={100} y={530} s={0.5} who="gus" mood={t > B(beats, 2, 1.2) ? 'squint' : 'neutral'} look={[16, -10]} bl={blink(T, 0.6)} /></g>);
}
/* 3 — snapback: the dots slide together into one stretch (and a few stay recent) */
function XOSBunch({ T, t, beats }) {
  const k = EO((t - B(beats, 1, 0.5)) / 0.6);
  const target = [11, 14, 17, 19, 22, 25, 60, 65];
  return (<g><XLBg kind="wallDark" /><Timeline />
    {[...Array(8)].map((_, i) => { const a = (4 + i * 9) * (1 - k) + target[i] * k; return <circle key={i} cx={TX(a)} cy={270 - (i % 2) * 36 * k} r="20" fill={i < 6 && k > 0.5 ? A : BL} stroke={K} strokeWidth="5" />; })}
    <XLPop t={t} at={B(beats, 0, 0)}><XLStamp x={540} y={130} text="NOPE" size={56} rot={-6} /></XLPop>
    <XLFade t={t} at={B(beats, 2, 1.2)}><ellipse cx={TX(18)} cy={252} rx="150" ry="76" fill="none" stroke={R} strokeWidth="9" strokeDasharray="22 12" /></XLFade>
    <XLChar x={100} y={530} s={0.5} who="gus" mood={k > 0.3 ? 'wide' : 'squint'} look={[16, -12]} /></g>);
}
/* 4 — the 1986 study: cue words flip onto the card */
function XOSStudy({ T, t, beats }) {
  const words = ['CAR', 'RAIN', 'DOG', 'BIRTHDAY'];
  return (<g><XLBg kind="wall" /><XLCard x={120} y={40} w={840} h={530} />
    <XLText x={160} y={100} size={24} fill={G}>1986 · RUBIN, WETZLER &amp; NEBES</XLText>
    <XLText x={160} y={160} size={38} fill={K}>CUE WORD → A MEMORY</XLText>
    {words.map((w, i) => <g key={w}><XLPop t={t} at={B(beats, Math.min(4, i + 1), 0.4 + i * 0.4)}>
      <g transform={`rotate(${(i % 2 ? 4 : -4)} ${270 + i * 180} ${330})`}><rect x={190 + i * 180} y={250} width="160" height="140" rx="14" fill="#fff" stroke={K} strokeWidth="6" />
        <XLText x={270 + i * 180} y={330} size={w.length > 5 ? 24 : 34} fill={K} anchor="middle">{w}</XLText></g></XLPop></g>)}
    <XLPop t={t} at={B(beats, 1, 0.5)}><XLChip x={330} y={480} text="OLDER ADULTS" fill={N} size={28} /></XLPop>
    <XLFade t={t} at={B(beats, 2, 1.0)}><XLText x={900} y={490} size={28} fill={R} anchor="end">HOW OLD WERE YOU?</XLText></XLFade></g>);
}
/* 5 — the curve: bars by decade grow, 10–30 light up (shape only, no numbers) */
function XOSCurve({ T, t, beats }) {
  const h = [0.18, 0.78, 0.88, 0.36, 0.3, 0.32, 0.62], lit = t >= B(beats, 1, 0.5);
  return (<g><XLBg kind="wallDark" /><XLCard x={90} y={30} w={900} h={548} />
    <XLText x={130} y={86} size={28} fill={K}>MEMORIES BY AGE</XLText><XLText x={950} y={86} size={18} fill={G} anchor="end">SHAPE ONLY · NO SCALE</XLText>
    <path d="M150 120 V470 H950" fill="none" stroke={K} strokeWidth="7" strokeLinecap="round" />
    {h.map((v, i) => { const x = 175 + i * 110, hh = 320 * v * EO((t - i * 0.08) / 0.6), on = lit && (i === 1 || i === 2);
      return (<g key={i}>{hh > 1 && <rect x={x} y={466 - hh} width="84" height={hh} fill={on ? A : (i === 6 ? BL : '#C9CEDF')} stroke={K} strokeWidth="6" />}
        <XLText x={x + 42} y={510} size={22} fill={K} anchor="middle">{`${i * 10}s`}</XLText></g>); })}
    <XLPop t={t} at={B(beats, 2, 1.1)}><XLChip x={395} y={130} text="AGE 10–30" fill={R} size={30} /></XLPop>
    <XLFade t={t} at={B(beats, 3, 1.6)}><XLText x={917} y={548} size={20} fill={BL} anchor="middle">RECENT</XLText></XLFade></g>);
}
/* 6 — the name + a few firsts */
function XOSFirsts({ T, t, beats }) {
  const F = ['FIRST CONCERT', 'FIRST JOB', 'FIRST HEARTBREAK'];
  return (<g><XLBg kind="wall" />
    <XLPop t={t} at={B(beats, 1, 0.5)}><XLStamp x={540} y={110} text="REMINISCENCE BUMP" size={44} rot={-3} col={A} /></XLPop>
    {F.map((f, i) => <g key={f}><XLPop t={t} at={B(beats, 2, 1.2) + i * 0.25}><XLCard x={60 + i * 330} y={250} w={300} h={130} rot={i % 2 ? 3 : -3} />
      <XLText x={210 + i * 330} y={328} size={f.length > 12 ? 24 : 28} fill={K} anchor="middle">{f}</XLText></XLPop></g>)}
    <XLChar x={540} y={520} s={0.6} who="gus" mood={t > B(beats, 4, 2.4) ? 'relief' : 'smile'} look={[0, -14]} />
    <XLFade t={t} at={B(beats, 4, 2.4)}><XLChip x={850} y={500} text="BECOMING YOU" fill={N} size={26} /></XLFade></g>);
}
/* 7 — payoff: the song is a bookmark; Finn sings along */
function XOSBookmark({ T, t, beats }) {
  const drop = EO((t - B(beats, 2, 1.2)) / 0.45);
  return (<g><XLBg kind="wallDark" />
    <path d="M290 150 Q420 110 540 160 Q660 110 790 150 L790 500 Q660 460 540 510 Q420 460 290 500 Z" fill={C} stroke={K} strokeWidth="8" strokeLinejoin="round" />
    <line x1="540" y1="160" x2="540" y2="510" stroke={K} strokeWidth="6" />
    {[0, 1, 2, 3, 4].map((i) => <g key={i}><line x1="320" y1={210 + i * 56} x2="510" y2={210 + i * 56} stroke="#C9BFA3" strokeWidth="8" strokeLinecap="round" /><line x1="570" y1={210 + i * 56} x2="760" y2={210 + i * 56} stroke="#C9BFA3" strokeWidth="8" strokeLinecap="round" /></g>)}
    <XLText x={415} y={140} size={24} fill={G} anchor="middle">AGE 15</XLText><XLText x={665} y={140} size={24} fill={G} anchor="middle">AGE 16</XLText>
    {drop > 0 && <g transform={`translate(0 ${(1 - drop) * -300})`}><path d="M520 120 H560 V420 L540 396 L520 420 Z" fill={R} stroke={K} strokeWidth="6" strokeLinejoin="round" />
      <Note x={526} y={330} s={0.6} col={A} /></g>}
    <XLChar x={130} y={470} s={0.6} who="gus" mood={drop > 0.5 ? 'relief' : 'smile'} look={[16, -8]} />
    <XLFade t={t} at={B(beats, 1, 0.6)}><XLChar x={950} y={470} s={0.6} who="finn" mood={Math.floor(T * 3) % 2 ? 'wide' : 'smile'} look={[-16, -8]} /></XLFade>
    <Notes x={880} y={300} t={t} at={B(beats, 1, 0.6)} n={3} /></g>);
}
/* 8 — comment question, then the share */
function XOSShare({ T, t, beats }) {
  const share = t >= B(beats, 2, 1.4);
  return (<g><XLBg kind="wall" />
    {!share ? (<g><XLCard x={190} y={60} w={700} h={480} />
      <XLText x={540} y={190} size={48} fill={K} anchor="middle">WHICH SONG</XLText>
      <XLText x={540} y={260} size={48} fill={K} anchor="middle">TAKES YOU BACK?</XLText>
      <XLPop t={t} at={B(beats, 1, 0.6)}><Note x={480} y={420} s={1.3} /></XLPop>
      <XLPop t={t} at={B(beats, 1, 0.6) + 0.2}><XLText x={540} y={480} size={26} fill={G} anchor="start">COMMENT IT</XLText></XLPop></g>)
    : (<g><XLPulse T={T}><circle cx="300" cy="300" r="120" fill={A} stroke={K} strokeWidth="8" /></XLPulse>
      <path d="M240 300 L370 240 L330 370 L305 318 Z" fill="#fff" stroke={K} strokeWidth="6" strokeLinejoin="round" />
      <path d="M460 300 H640" stroke="#fff" strokeWidth="10" strokeDasharray="26 18" strokeDashoffset={-T * 60} /><path d="M640 270 L680 300 L640 330" stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" />
      <XLPop t={t} at={B(beats, 3, 2.0)}><g><XLCard x={720} y={120} w={260} h={360} />
        <g transform="translate(850 240)"><circle r="62" fill="#C9CEDF" stroke={K} strokeWidth="6" /><circle cy="-14" r="24" fill={G} /><path d="M-40 42 Q0 0 40 42" fill={G} /></g>
        <XLText x={850} y={380} size={26} fill={K} anchor="middle">KNOWS EVERY</XLText>
        <XLText x={850} y={420} size={28} fill={R} anchor="middle">WORD</XLText></g></XLPop></g>)}</g>);
}

Object.assign(window, { XOSCar, XOSGuess, XOSBunch, XOSStudy, XOSCurve, XOSFirsts, XOSBookmark, XOSShare });
})();
