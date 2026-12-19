// art.jsx — "Why 'Got a Minute Tomorrow?' Ruins Your Night" (Finn ep. 16, experiment log; Gus cameo as 'that friend').
// de Berker et al. 2016 (Nature Communications 7, "Computations of uncertainty mediate acute stress responses in humans", UCL): 45 volunteers
// turned over rocks that might hide snakes; a snake meant a mildly painful shock. Stress (pupil size, sweat) peaked at a 50% chance of
// a shock and was lowest at 0% and 100%. The bars below show only that shape (no invented numbers). Panel 1080x608 only.
// 8 lines / 77 words; every panel has >= 2 beat-driven events.
(function () {
const { ACC: A, RED: R, INK: K, CREAM: C, NAVY: N, GREY: G, GREEN: GR, BLUE: BL, clamp: cl, eo: EO, osc: OS, beat: B, lerp: lp, back: BK } = XL;
const blink = (T, ph = 0) => (((T + ph) % 3.4) > 3.26 ? 1 : 0);

/* a case-file card with a red tab */
const File = ({ x, y, w = 220, h = 150, title, rot = 0, hot }) => (<g transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`}>
  <XLCard x={x} y={y} w={w} h={h} r={14} fill={hot ? '#FFE1DF' : C} /><rect x={x + 14} y={y - 22} width={90} height={30} rx="8" fill={R} stroke={K} strokeWidth="5" />
  {title.map((s, i) => <XLText key={i} x={x + w / 2} y={y + 62 + i * 34} size={26} fill={K} anchor="middle">{s}</XLText>)}</g>);
/* a grey rock (snakes may hide under it); lift 0..1 tips it */
const Rock = ({ x, y, lift = 0, snake = 0, T = 0 }) => (<g>
  {snake > 0 && <g transform={`translate(${x} ${y + 10 - 60 * EO(snake)})`}><path d={`M-40 20 Q-20 ${-30 + 6 * OS(T, 0.4)} 0 0 T40 -20`} fill="none" stroke={GR} strokeWidth="22" strokeLinecap="round" />
    <circle cx="44" cy="-24" r="20" fill={GR} stroke={K} strokeWidth="5" /><circle cx="50" cy="-30" r="5" fill={K} /><path d="M62 -20 l18 4 l-6 6" stroke={R} strokeWidth="4" fill="none" /></g>}
  <g transform={`rotate(${-25 * EO(lift)} ${x + 70} ${y + 30})`}><path d={`M${x - 90} ${y + 40} Q${x - 80} ${y - 50} ${x} ${y - 55} Q${x + 80} ${y - 50} ${x + 90} ${y + 40} Z`} fill="#8E97B8" stroke={K} strokeWidth="7" />
    <path d={`M${x - 40} ${y - 20} q20 -10 40 0`} stroke="#6E779A" strokeWidth="6" fill="none" /></g></g>);
/* lightning bolt (the shock) */
const Zap = ({ x, y, s = 1 }) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M10 -60 L-30 10 H0 L-15 60 L35 -15 H5 Z" fill={A} stroke={K} strokeWidth="6" strokeLinejoin="round" />;

/* 1 — hook: Finn on the sofa; phone lights; BOSS bubble pops; TOMORROW? lands; Finn goes wide */
function GMHook({ T, t, beats }) {
  const bs = B(beats, 0, 0.05), gm = B(beats, 1, 0.5), tm = B(beats, 2, 1.0);
  return (<g><XLBg kind="room" />
    <XLChar x={230} y={440} s={0.6} who="finn" mood={t > tm ? 'wide' : 'neutral'} look={[18, -4]} bl={blink(T)} sweat={t > tm} />
    <XLRise t={t} at={bs} dy={300}><XLPhone x={640} y={310} w={330} h={520} rot={-4} lit>
      <XLText x={149} y={60} size={26} fill={N} anchor="middle">9:47 PM</XLText>
      {t > bs + 0.15 && <g><rect x="20" y="100" width="258" height="64" rx="16" fill={N} /><XLText x={40} y={143} size={30} fill="#fff">BOSS</XLText></g>}
      {t > gm && <g><rect x="20" y="186" width="258" height="150" rx="22" fill="#fff" stroke={K} strokeWidth="5" />
        <XLText x={40} y={236} size={28} fill={K}>GOT A</XLText><XLText x={40} y={274} size={28} fill={K}>MINUTE</XLText>
        {t > tm && <XLText x={40} y={312} size={28} fill={R}>TOMORROW?</XLText>}</g>}
    </XLPhone></XLRise>
    <XLPop t={t} at={tm + 0.15}><XLStamp x={900} y={120} text="?!" size={60} rot={10} /></XLPop></g>);
}
/* 2 — the spiral: a white spiral spins; four case files pop (count 4); FIRED gets stamped red */
function GMSpiral({ T, t, beats }) {
  const h1 = B(beats, 0, 0.05), f = B(beats, 1, 0.5), o = B(beats, 2, 1.0), fi = B(beats, 3, 1.4);
  const files = [[['THE TYPO'], 60, 70, -6], [['BUDGET', 'CUTS'], 300, 50, 4], [['THEY KNOW', 'ABOUT LUNCH'], 60, 330, 5], [['FIRED'], 790, 300, -4]];
  return (<g><XLBg kind="wallDark" />
    <g opacity="0.25"><XLSpiral x={540} y={304} r={260} rot={T * 120} /></g>
    <XLPop t={t} at={h1}><XLChip x={850} y={90} text="HOUR 1" fill={A} col={K} size={30} /></XLPop>
    {files.map(([title, x, y, rot], i) => <XLPop key={i} t={t} at={f + i * 0.12}><File x={x} y={y} title={title} rot={rot} hot={i === 3 && t > fi} /></XLPop>)}
    <XLChar x={560} y={420} s={0.5} who="finn" mood="worried" look={[t > fi ? 26 : -10, 4]} sweat bl={blink(T, 0.3)} />
    {t > fi && <XLPop t={t} at={fi}><XLStamp x={880} y={520} text="FIRED!" size={40} rot={-8} /></XLPop>}
    {t > o && t < fi && <XLText x={900} y={250} size={34} fill={R} anchor="middle">ONE SAYS…</XLText>}</g>);
}
/* 3 — snapback: two cards: BAD NEWS (calm dial) vs NOT KNOWING (shaking, dial full); LESS stamp */
function GMTwist({ T, t, beats }) {
  const kn = B(beats, 0, 0.05), bn = B(beats, 1, 0.4), ls = B(beats, 3, 1.1), th = B(beats, 4, 1.4), sh = t > th ? 4 * OS(T, 0.07) : 0;
  return (<g><XLBg kind="wall" />
    <XLPop t={t} at={bn}><g><XLCard x={90} y={60} w={400} h={480} /><XLText x={290} y={140} size={40} fill={K} anchor="middle">BAD NEWS</XLText>
      <XLDial x={290} y={330} r={130} p={0.4 * EO((t - bn) / 0.6)} text="CALM" /></g></XLPop>
    <XLPop t={t} at={kn}><g transform={`translate(${sh} 0)`}><XLCard x={590} y={60} w={400} h={480} fill="#FFE1DF" /><XLText x={790} y={140} size={40} fill={K} anchor="middle">NOT KNOWING</XLText>
      <XLDial x={790} y={330} r={130} p={t > th ? 1 : 0.7 * EO((t - kn) / 0.6)} text="?" /></g></XLPop>
    {t > ls && <XLPop t={t} at={ls}><XLStamp x={290} y={500} text="LESS STRESS" size={36} rot={-6} col={GR} /></XLPop>}</g>);
}
/* 4 — the study: UCL · 2016 chip; 45 VOLUNTEERS; a row of rocks rises; a snake peeks out on SNAKES */
function GMStudy({ T, t, beats }) {
  const v = B(beats, 1, 0.4), g = B(beats, 2, 0.8), r = B(beats, 3, 1.2), sn = B(beats, 4, 1.6);
  return (<g><XLBg kind="wood" />
    <XLPop t={t} at={0.05}><XLChip x={300} y={70} text="UCL · 2016" fill={A} col={K} size={32} /></XLPop>
    <XLPop t={t} at={v}><XLChip x={760} y={70} text="45 VOLUNTEERS" fill={N} size={30} /></XLPop>
    <XLPop t={t} at={g}><g><XLCard x={140} y={140} w={800} h={110} r={18} /><XLText x={540} y={212} size={36} fill={K} anchor="middle">TURN A ROCK. SNAKE = SHOCK.</XLText></g></XLPop>
    {[0, 1, 2, 3].map((i) => <XLRise key={i} t={t} at={r + i * 0.08} dy={300}><Rock x={200 + i * 230} y={450} lift={i === 2 ? (t - sn) / 0.3 : 0} snake={i === 2 ? (t - sn) / 0.4 : 0} T={T} /></XLRise>)}
    {t > sn + 0.3 && <Zap x={660} y={330} s={0.9} />}</g>);
}
/* 5 — the result: two bars: 50/50 shock chance (tall, red) vs SURE SHOCK (short); MORE stamp */
function GMResult({ T, t, beats }) {
  const ff = B(beats, 0, 0.05), mo = B(beats, 3, 1.1), su = B(beats, 4, 1.4);
  return (<g><XLBg kind="wallDark" />
    <XLBars t={t} title="STRESS (PUPILS + SWEAT)" note="DE BERKER ET AL. 2016 · PEAK AT 50/50" bars={[
      { label: ['50/50', 'SHOCK'], v: 0.95, col: R, at: ff }, { label: ['SURE', 'SHOCK'], v: 0.3, col: G, at: su }]} />
    {t > mo && <XLPop t={t} at={mo}><XLStamp x={560} y={220} text="MORE" size={48} rot={-8} /></XLPop>}
    {t > su + 0.4 && <XLPop t={t} at={su + 0.4}><Zap x={860} y={300} s={0.7} /></XLPop>}</g>);
}
/* 6 — the name: Finn between a pulsing ? card and a calm BAD NEWS card; his eyes go to the ? on KNOWING */
function GMName({ T, t, beats }) {
  const kn = B(beats, 0, 0.05), mt = B(beats, 1, 0.4), bn = B(beats, 3, 1.1);
  return (<g><XLBg kind="wall" />
    <XLPop t={t} at={kn}><XLPulse T={T} amp={0.08} p={0.5}><g><XLCard x={70} y={110} w={300} h={300} fill="#FFE1DF" /><XLText x={220} y={320} size={200} fill={R} anchor="middle">?</XLText></g></XLPulse></XLPop>
    <XLPop t={t} at={bn}><g><XLCard x={710} y={130} w={300} h={260} /><XLText x={860} y={250} size={40} fill={K} anchor="middle">BAD</XLText><XLText x={860} y={300} size={40} fill={K} anchor="middle">NEWS</XLText></g></XLPop>
    <XLChar x={540} y={400} s={0.62} who="finn" mood={t > bn ? 'squint' : 'worried'} look={t > mt ? [16, -4] : [-18, -6]} bl={blink(T)} />
    {t > mt && <XLPop t={t} at={mt}><XLText x={540} y={70} size={34} fill={A} anchor="middle">YOUR BRAIN PREFERS…</XLText></XLPop>}</g>);
}
/* 7 — payoff: the chat with BOSS; Finn's GOOD OR BAD? bubble; GOOD! NEW PROJECT. reply; RELIEF stamp */
function GMPayoff({ T, t, beats }) {
  const q = B(beats, 0, 0.05), gb = B(beats, 1, 0.3), gd = B(beats, 2, 0.8), pj = B(beats, 3, 1.1);
  return (<g><XLChat name="BOSS" status={t > gd ? 'ONLINE' : 'TYPING…'} input={t < gb ? 'GOOD OR BAD?' : null}>
    <XLBubble x={180} y={130} w={470} lines={['GOT A MINUTE TOMORROW?']} size={26} />
    {t > gb && <XLPop t={t} at={gb}><XLBubble x={560} y={220} w={330} lines={['GOOD OR BAD?']} mine size={28} /></XLPop>}
    {t > gd && <XLPop t={t} at={gd}><XLBubble x={180} y={318} w={420} lines={[t > pj ? 'GOOD! NEW PROJECT.' : 'GOOD!']} size={28} /></XLPop>}
    {t > pj + 0.3 && <XLPop t={t} at={pj + 0.3}><XLStamp x={790} y={410} text="RELIEF" size={40} rot={-8} col={GR} /></XLPop>}</XLChat></g>);
}
/* 8 — end: Finn relieved sends this; the plane flies along a dashed line to Gus, frowning at his phone; chip */
function GMEnd({ T, t, beats }) {
  const sd = B(beats, 1, 0.4), fr = B(beats, 2, 0.7), tx = B(beats, 4, 1.4);
  return (<g><XLBg kind="wall" />
    <XLChar x={190} y={420} s={0.55} who="finn" mood="relief" bl={blink(T)} />
    {t > sd && <g><circle cx="430" cy="300" r="70" fill={A} stroke={K} strokeWidth="7" /><path d="M395 300 l75 -35 l-20 75 l-15 -25 z" fill="#fff" stroke={K} strokeWidth="5" strokeLinejoin="round" />
      <path d={`M520 300 H${lp(520, 690, EO((t - sd) / 0.5))}`} stroke="#fff" strokeWidth="10" strokeDasharray="22 16" strokeDashoffset={-T * 60} /></g>}
    {t > fr && <XLPop t={t} at={fr}><XLChar x={880} y={420} s={0.55} who="gus" mood="squint" look={[0, 14]} bl={blink(T, 0.5)} /></XLPop>}
    {t > tx && <XLPop t={t} at={tx}><XLChip x={850} y={80} text="READS INTO EVERY TEXT" fill={R} size={24} /></XLPop>}</g>);
}

Object.assign(window, { GMHook, GMSpiral, GMTwist, GMStudy, GMResult, GMName, GMPayoff, GMEnd });
})();
