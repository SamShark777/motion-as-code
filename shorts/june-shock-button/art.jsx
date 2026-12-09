// art.jsx — "They'd Rather Shock Themselves Than Sit With Their Thoughts" (June ep. 11, with Milo; ted-MG motion graphics).
// Wilson et al. 2014 (Science 345:75, "Just think"): across 11 studies people mostly did not enjoy 6-15 min alone just thinking;
// in the shock study, people who had said they would pay to avoid a mild shock sat alone for 15 min with a shock button:
// 67% of men (12 of 18) and 25% of women (6 of 24) shocked themselves at least once. Only those numbers are shown.
// Full 1080x1920 frames; captions at y ~1480 (1500 on the result line), faces and numbers kept out of y 1370-1600.
// 9 lines / 84 words; every scene has >= 2 beat-driven events.
(function () {
const { AMB: A, RED: R, INK: K, clamp: cl, lerp: lp, sm: SM, back: BK, blink: BL, osc, hsh } = MG;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const T2 = (x, y, s, fill, txt, anchor = 'middle') => <text x={x} y={y} textAnchor={anchor} fontFamily="'Bebas Neue', sans-serif" fontSize={s} fill={fill}>{txt}</text>;
const mmss = (sec) => { const s = Math.max(0, Math.round(sec)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

/* the shock box: grey box with a big red button; press 0..1 */
function ShockBox({ x, y, s = 1, press = 0, glow = 0 }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    {glow > 0 && <MGGlow x={0} y={-70} r={200} col={R} a={0.5 * glow} />}
    <rect x="-150" y="-60" width="300" height="160" rx="22" fill="#5a6080" stroke={K} strokeWidth="9" />
    <ellipse cx="0" cy="-60" rx="80" ry="22" fill="#3a2a30" stroke={K} strokeWidth="8" />
    <path d={`M-70 ${-60 - 50 * (1 - press)} L-70 -60 A70 22 0 0 0 70 -60 L70 ${-60 - 50 * (1 - press)} Z`} fill="#b8322a" stroke={K} strokeWidth="8" />
    <ellipse cx="0" cy={-60 - 50 * (1 - press)} rx="70" ry="22" fill={R} stroke={K} strokeWidth="8" />
    <path d="M-110 40 h60 M50 40 h60" stroke="#3a4160" strokeWidth="10" strokeLinecap="round" /></g>);
}
/* a lightning bolt */
const Bolt = ({ x, y, s = 1, rot = 0, a = 1 }) => (a <= 0 ? null : <path transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} d="M20 -90 L-40 10 L0 10 L-20 90 L50 -20 L8 -20 Z" fill={A} stroke={K} strokeWidth="7" strokeLinejoin="round" opacity={a} />);
/* a phone in a hand-free pose: screen on/off */
function PhoneSmall({ x, y, rot = 0, dead = 0, T }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x="-70" y="-130" width="140" height="260" rx="22" fill="#18161d" stroke={K} strokeWidth="8" />
    <rect x="-58" y="-112" width="116" height="224" rx="12" fill={dead ? '#0b0a10' : '#3a4a8a'} />
    {dead > 0 && dead < 1.2 && <g opacity={cl(1.2 - dead)}><rect x="-36" y="-20" width="62" height="34" rx="6" fill="none" stroke={R} strokeWidth="6" /><rect x="-30" y="-14" width="10" height="22" fill={R} /><rect x="28" y="-10" width="6" height="14" fill={R} /></g>}</g>);
}
/* waiting-room chairs row */
const Chairs = ({ y = 1180 }) => <g>{[0, 1, 2, 3, 4].map((i) => <g key={i}><rect x={20 + i * 220} y={y - 220} width="180" height="150" rx="18" fill="#3f7fbf" stroke={K} strokeWidth="8" /><rect x={10 + i * 220} y={y - 80} width="200" height="50" rx="12" fill="#336aa3" stroke={K} strokeWidth="8" /><rect x={40 + i * 220} y={y - 30} width="14" height="60" fill={K} /><rect x={166 + i * 220} y={y - 30} width="14" height="60" fill={K} /></g>)}</g>;
const WaitBg = () => (<g><MGBg kind="wall" c1="#d9c9a8" c2="#b9a585" /><rect x="-300" y="1180" width="1680" height="900" fill="#8c7a63" />
  <rect x="720" y="230" width="220" height="220" rx="110" fill="#f4efe4" stroke={K} strokeWidth="8" /></g>);

/* 1 — hook: waiting room; June's phone dies (battery flash, screen black); clock counts 15:00; on THOUGHTS bubbles pile in */
function WJWait({ T, t, beats }) {
  const die = b(beats, 0, 0) + 0.15, mn = b(beats, 1, 0.8), th = b(beats, 4, 2.2);
  return (<g><WaitBg />
    <line x1="830" y1="340" x2={830 + 70 * Math.sin(T * 0.3)} y2={340 - 70 * Math.cos(T * 0.3)} stroke={K} strokeWidth="8" strokeLinecap="round" /><line x1="830" y1="340" x2="830" y2="290" stroke={K} strokeWidth="10" strokeLinecap="round" />
    <Chairs y={1300} />
    <MGBust x={420} y={760} r={150} who="june" look={t > th ? [0.6, -0.6] : [0, 0.7]} brow={t > mn ? 'worried' : 'flat'} mouth={t > die + 0.4 ? 'flat' : 'smile'} bl={BL(T)} />
    <MGArm x1={560} y1={1280} x2={620} y2={1080} sleeve="#5bb3b0" skin="#f2dccb" w={76} />
    <PhoneSmall x={640} y={960} rot={8} dead={t > die ? t - die + 0.01 : 0} T={T} />
    {t > mn && <MGChip x={760} y={560} text={mmss(900 - (t - mn) * 3)} size={58} col="#fff" pop={(t - mn) / 0.25} />}
    {t > th && <g><MGBubble x={250} y={500} text="DID I LOCK|THE DOOR?" size={34} k={(t - th) / 0.3} /><MGBubble x={700} y={760} text="THAT EMAIL…" size={34} k={(t - th - 0.2) / 0.3} />
      <MGBubble x={800} y={1200} text="WHY DID I|SAY THAT?" size={34} k={(t - th - 0.4) / 0.3} /></g>}
    <MGChip x={540} y={170} text="WAITING ROOM · 10:05 AM" size={38} pop={t / 0.25} /></g>);
}
/* 2 — predict: June shrugs, EASY chip; on PAIN a little shock box pops with a red X; she shakes her head */
function WJEasy({ T, t, beats }) {
  const np = b(beats, 1, 0.5), pn = b(beats, 2, 1.0), shake = t > pn ? Math.sin(t * 18) * 14 * Math.exp(-(t - pn) * 3) : 0;
  return (<g><MGBg kind="wall" c1="#5a8c8a" c2="#2c4a4f" />
    <g transform={`translate(${shake} 0)`}><MGBust x={540} y={760} r={170} who="june" look={[0, 0]} brow="up" browUp={0.6} mouth={t > pn ? 'grin' : 'smile'} bl={BL(T)} /></g>
    <MGChip x={300} y={420} text="EASY" size={70} col={A} pop={t / 0.25} />
    {t > np && <MGChip x={780} y={420} text="OBVIOUSLY" size={46} col="#fff" pop={(t - np) / 0.25} />}
    {t > pn && <g transform={`translate(830 1160) scale(${BK((t - pn) / 0.3) * 0.7})`}><ShockBox x={0} y={0} /><path d="M-130 -150 L130 110 M130 -150 L-130 110" stroke={R} strokeWidth="24" strokeLinecap="round" /></g>}
    {t > pn && <MGChip x={300} y={1200} text="NO PAIN, THANKS" size={40} col="#fff" pop={(t - pn - 0.15) / 0.25} />}</g>);
}
/* 3 — snapback: dark; a hand slams the button; bolts burst; PLENTY DID chip; head-grid silhouettes behind light up */
function WJShock({ T, t, beats }) {
  const dd = b(beats, 1, 0.5), sh = b(beats, 3, 1.3), pr = SM(sh - 0.2, sh, t), fl = t > sh ? Math.exp(-(t - sh) * 3) : 0;
  return (<g><MGBg kind="dark" />
    {fl > 0 && <rect x="-300" y="-300" width="1680" height="2520" fill="#fff4c8" opacity={0.35 * fl} />}
    {[0, 1, 2, 3, 4, 5].map((i) => { const on = t > dd + i * 0.12; return <MGHead key={i} x={150 + i * 156} y={420} r={58} who={MG.extra(i + 3)} look={[0, 0.6]} brow={on ? 'up' : 'flat'} mouth={on ? 'o' : 'flat'} bl={BL(T, i)} />; })}
    {t > dd && <MGChip x={540} y={260} text="PLENTY DID" size={56} col={R} txt="#fff" pop={(t - dd) / 0.25} />}
    <ShockBox x={540} y={1060} s={1.4} press={pr} glow={fl} />
    <MGArm x1={1100} y1={lp(500, 600, pr)} x2={lp(700, 560, pr)} y2={lp(760, 880, pr)} sleeve="#5bb3b0" skin="#f2dccb" w={90} />
    {t > sh && [0, 1, 2, 3].map((i) => <Bolt key={i} x={540 + Math.cos(i * 1.6 + 0.4) * 300 * SM(sh, sh + 0.3, t)} y={980 + Math.sin(i * 1.6 + 0.4) * 200 * SM(sh, sh + 0.3, t)} s={0.9} rot={i * 40} a={cl(2.5 - (t - sh))} />)}
    {t > sh && <MGChip x={540} y={1260} text="ZAP" size={64} col={A} pop={(t - sh) / 0.2} />}</g>);
}
/* 4 — the study: a bare room, one chair, a person, the box on a table; 15:00 timer; on BUTTON the ring */
function WJLab({ T, t, beats }) {
  const mn = b(beats, 1, 0.5), al = b(beats, 2, 0.9), bt = b(beats, 4, 1.7);
  return (<g><MGBg kind="wall" c1="#e6e2d6" c2="#c9c3b2" /><rect x="-300" y="1200" width="1680" height="900" fill="#9a9488" />
    <rect x="160" y="1000" width="120" height="200" fill="#6b4d33" stroke={K} strokeWidth="8" /><rect x="140" y="980" width="200" height="30" rx="8" fill="#8a6a4a" stroke={K} strokeWidth="8" />
    {t > al && <MGPerson x={240} y={1220} s={2.4} who={MG.extra(5)} look={[0.7, 0.3]} mouth="flat" bl={BL(T)} />}
    <rect x="580" y="1010" width="320" height="190" fill="#8a6a4a" stroke={K} strokeWidth="8" />
    <ShockBox x={740} y={950} s={0.8} />
    {t > mn && <MGChip x={700} y={560} text={mmss(900 - (t - mn) * 4)} size={80} col="#fff" pop={(t - mn) / 0.25} />}
    {t > al && <MGChip x={700} y={700} text="ALONE · NO PHONE" size={38} pop={(t - al) / 0.25} />}
    {t > bt && <MGRing cx={740} cy={900} rx={190} ry={140} p={SM(bt, bt + 0.4, t)} />}
    <MGChip x={540} y={170} text="WILSON ET AL. · 2014" size={42} pop={t / 0.25} /></g>);
}
/* 5 — they'd pay: a bolt with a price tag; coins drop into a jar; WOULD PAY TO AVOID stamp */
function WJPay({ T, t, beats }) {
  const sd = b(beats, 1, 0.5), py = b(beats, 2, 1.0), av = b(beats, 3, 1.4);
  return (<g><MGBg kind="navy" />
    <Bolt x={540} y={620} s={2.6} rot={osc(T, 0.4) * 3} />
    {t > sd && <MGBubble x={540} y={430} text="PLEASE, NOT|AGAIN" size={40} k={(t - sd) / 0.3} />}
    <g transform="translate(540 1060)"><path d="M-130 -120 L130 -120 L110 140 L-110 140 Z" fill="#cfe7f2" fillOpacity="0.5" stroke={K} strokeWidth="8" />
      {[0, 1, 2, 3, 4].map((i) => { const k = cl((t - py - i * 0.15) / 0.3); return k > 0 ? <circle key={i} cx={-60 + i * 30} cy={lp(-300, 110 - i * 14, k)} r="34" fill={A} stroke={K} strokeWidth="6" /> : null; })}</g>
    {t > av && <MGChip x={540} y={1260} text="WOULD PAY TO AVOID IT" size={44} col={R} txt="#fff" pop={(t - av) / 0.25} />}
    <MGChip x={540} y={170} text="BEFORE THE 15 MINUTES" size={40} pop={t / 0.25} /></g>);
}
/* 6 — result: MEN 18 small heads, 12 light up with bolts; WOMEN 24 heads, 6 light up; numbers high in the frame */
function Heads({ x0, y0, cols, n, lit, on, T, seed }) {
  return <g>{[...Array(n)].map((_, i) => { const x = x0 + (i % cols) * 88, y = y0 + Math.floor(i / cols) * 100, isOn = i < lit && on > i;
    return (<g key={i}>{isOn && <circle cx={x} cy={y} r="44" fill={A} opacity="0.85" />}<MGHead x={x} y={y} r={36} who={MG.extra(i + seed)} look={[0, 0.3]} brow={isOn ? 'up' : 'flat'} mouth={isOn ? 'o' : 'flat'} bl={BL(T, i * 0.3)} /></g>); })}</g>;
}
function WJResult({ T, t, beats }) {
  const m = b(beats, 1, 0.6), w0 = b(beats, 2, 1.1), w = b(beats, 3, 1.5);
  const order = (lit, n) => lit; // first `lit` heads in reading order
  return (<g><MGBg kind="navy" />
    <MGChip x={290} y={240} text="MEN" size={48} col="#fff" pop={t / 0.25} />
    <Heads x0={70} y0={380} cols={6} n={18} lit={12} on={12 * SM(m, m + 0.7, t)} T={T} seed={1} />
    {t > m && T2(290, 790, 120, A, '12 OF 18')}
    {t > w0 && <MGChip x={800} y={240} text="WOMEN" size={48} col="#fff" pop={(t - w0) / 0.25} />}
    {t > w0 && <Heads x0={580} y0={380} cols={5} n={24} lit={6} on={6 * SM(w, w + 0.5, t)} T={T} seed={20} />}
    {t > w && T2(800, 1100, 120, A, '6 OF 24')}
    {t > w0 && <rect x="535" y="330" width="6" height="760" fill="#3a4160" />}
    {t > m && <MGChip x={290} y={900} text="PRESSED IT" size={36} col={R} txt="#fff" pop={(t - m - 0.4) / 0.25} />}
    <MGChip x={540} y={130} text="SHOCKED THEMSELVES" size={40} pop={t / 0.25} /></g>);
}
/* 7 — name: June close-up; thought bubbles orbit her head faster; JUST THINKING chip, then UNPLEASANT stamp */
function WJName({ T, t, beats }) {
  const nt = b(beats, 1, 0.6), un = b(beats, 3, 1.5), sp = 0.6 + 1.6 * SM(nt, un, t);
  const words = ['?', 'EMAIL', 'DOOR', '3 PM', 'WHY', 'RENT'];
  return (<g><MGBg kind="wall" c1="#4a2f5c" c2="#21162e" />
    <MGBust x={540} y={780} r={170} who="june" look={[osc(T, 0.7) * 0.8, -0.3]} brow={t > un ? 'worried' : 'flat'} mouth={t > un ? 'wave' : 'flat'} sweat={t > un ? T : null} bl={BL(T)} />
    {words.map((w, i) => { const a = i / words.length * Math.PI * 2 + T * sp, show = t > nt + i * 0.08;
      return show ? <g key={i}><MGChip x={540 + Math.cos(a) * 330} y={760 + Math.sin(a) * 240} text={w} size={34} col="#fff" pop={(t - nt - i * 0.08) / 0.25} /></g> : null; })}
    <MGChip x={540} y={170} text="JUST THINKING" size={50} pop={t / 0.25} />
    {t > un && <MGChip x={540} y={1250} text="UNPLEASANT" size={66} col={R} txt="#fff" pop={(t - un) / 0.25} />}</g>);
}
/* 8 — payoff: a coffee queue, everyone on their phone; June in line reaches for hers; VERY HUMAN chip; a little heart */
function WJHuman({ T, t, beats }) {
  const gr = b(beats, 1, 0.5), q = b(beats, 3, 1.3), hu = b(beats, 5, 2.4), u = SM(gr, gr + 0.5, t);
  return (<g><MGBg kind="wall" c1="#c98a4b" c2="#7a4f2e" /><rect x="-300" y="1240" width="1680" height="900" fill="#4a3426" />
    <rect x="60" y="260" width="960" height="140" rx="16" fill="#2a2230" stroke={K} strokeWidth="8" />{T2(540, 360, 90, A, 'COFFEE')}
    {[0, 1, 2].map((i) => { const on = t > q + i * 0.15, x = 760 - i * 150;
      return <g key={i}><MGPerson x={x} y={1240} s={2.0} who={MG.extra(i + 6)} look={[0, on ? 0.9 : 0]} mouth="flat" bl={BL(T, i)} />
        {on && <rect x={x + 18} y={1240 - 170} width="30" height="46" rx="6" fill="#3a4a8a" stroke={K} strokeWidth="5" />}</g>; })}
    <MGPerson x={230} y={1250} s={2.3} who="june" look={[0, lp(0, 0.9, u)]} brow={t > hu ? 'up' : 'flat'} mouth={t > hu ? 'smile' : 'flat'} bl={BL(T, 0.5)} />
    {t > gr && <rect x={262} y={lp(1180, 1080, u)} width="34" height="52" rx="6" fill="#3a4a8a" stroke={K} strokeWidth="5" />}
    {t > q && <MGChip x={600} y={620} text="EVERY QUEUE" size={46} col="#fff" pop={(t - q) / 0.25} />}
    {t > hu && <MGChip x={540} y={760} text="VERY HUMAN" size={64} col={A} pop={(t - hu) / 0.25} />}</g>);
}
/* 9 — end: WOULD YOU PRESS IT? with the box; then a paper plane to Milo, leg jiggling on a waiting-room chair */
function WJEnd({ T, t, beats }) {
  const sh = b(beats, 2, 1.0), fr = b(beats, 5, 2.2), u = SM(sh, sh + 1.0, t), jig = Math.sin(T * 30) * 8;
  return (<g><MGBg kind="party" T={T} />
    {t < sh ? (<g>{T2(540, 520, 130, '#fff', 'WOULD YOU')}{T2(540, 660, 130, A, 'PRESS IT?')}<ShockBox x={540} y={1050} s={1.2} press={t > b(beats, 1, 0.5) ? 0.4 + 0.4 * osc(T, 0.5) : 0} /></g>)
      : (<g>{u < 1 && <path transform={`translate(${lp(160, 600, u)} ${lp(900, 760, u) - Math.sin(u * Math.PI) * 160}) rotate(${lp(-20, 20, u)})`} d="M-60 0 L60 -36 L12 36 L0 10 Z" fill="#fff" stroke={K} strokeWidth="6" strokeLinejoin="round" />}
        <rect x="500" y="1060" width="300" height="60" rx="14" fill="#3f7fbf" stroke={K} strokeWidth="8" /><rect x="520" y="1120" width="14" height="120" fill={K} /><rect x="766" y="1120" width="14" height="120" fill={K} />
        <g transform={`translate(0 ${t > fr ? jig * 0.3 : 0})`}><MGPerson x={650} y={1240} s={2.5} who="milo" look={[-0.5, 0]} mouth={t > fr ? 'grin' : 'smile'} brow={t > fr ? 'up' : 'flat'} bl={BL(T)} /></g>
        {t > fr && <MGChip x={540} y={330} text="CAN'T SIT STILL" size={56} col={A} pop={(t - fr) / 0.25} />}</g>)}</g>);
}

Object.assign(window, { WJWait, WJEasy, WJShock, WJLab, WJPay, WJResult, WJName, WJHuman, WJEnd });
})();
