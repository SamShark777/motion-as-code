// art.jsx — "Friday Night Work Email: Do You Have to Reply?" (Finn ep. 17, experiment log, with Ivy + Gus; pattern: test).
// Giurge & Bohns 2021 (OBHDP 167, 114-128): eight pre-registered studies, N = 4,004. Receivers of non-urgent work emails (especially
// outside work hours) overestimate how quickly senders expect a reply — the "email urgency bias"; linked to more stress / lower
// well-being; a note about response expectations reduced it (LBS abstract; Cornell Chronicle, Sept 2021). No other numbers shown.
// Panel 1080x608 only. 8 lines; every panel has >= 2 beat-driven events.
(function () {
const { ACC: A, RED: R, INK: K, CREAM: C, NAVY: N, GREY: G, GREEN: GR, BLUE: BL, clamp: cl, eo: EO, osc: OS, beat: B, lerp: lp, back: BK } = XL;
const blink = (T, ph = 0) => (((T + ph) % 3.4) > 3.26 ? 1 : 0);

/* open laptop seen from the front-side; children drawn on the screen (0,0 = screen top-left, 300x190) */
const Laptop = ({ x, y, s = 1, children }) => (<g transform={`translate(${x} ${y}) scale(${s})`}>
  <rect x="-170" y="-230" width="340" height="230" rx="16" fill="#1C2030" stroke={K} strokeWidth="7" />
  <rect x="-150" y="-212" width="300" height="190" rx="8" fill="#CFE6FF" /><g transform="translate(-150 -212)">{children}</g>
  <path d="M-200 0 H200 L230 34 H-230 Z" fill="#3A4466" stroke={K} strokeWidth="7" strokeLinejoin="round" /></g>);
/* envelope icon */
const Env = ({ x, y, s = 1, col = C }) => (<g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-60" y="-40" width="120" height="80" rx="8" fill={col} stroke={K} strokeWidth="6" />
  <path d="M-60 -40 L0 8 L60 -40" fill="none" stroke={K} strokeWidth="6" strokeLinejoin="round" /></g>);
const Moon = ({ x, y, r = 50 }) => <path d={`M${x} ${y - r} A${r} ${r} 0 0 0 ${x} ${y + r} A${r * 0.55} ${r} 0 0 1 ${x} ${y - r} Z`} fill={A} stroke={K} strokeWidth="6" strokeLinejoin="round" />;
const Sun = ({ x, y, r = 46, T = 0 }) => (<g transform={`translate(${x} ${y}) rotate(${(T * 30) % 360})`}>{[...Array(8)].map((_, i) => <rect key={i} transform={`rotate(${i * 45})`} x={r + 8} y="-7" width="28" height="14" rx="7" fill={A} stroke={K} strokeWidth="4" />)}
  <circle r={r} fill={A} stroke={K} strokeWidth="6" /></g>);

/* 1 — hook: Finn on the couch at night; FRI 9:04 PM chip; email pops on the laptop; typing dots on TYPING; Finn's eyes go wide */
function FEHook({ T, t, beats }) {
  const fr = B(beats, 0, 0.05), em = B(beats, 1, 0.4), ty = B(beats, 3, 1.2);
  return (<g><XLBg kind="room" />
    <rect x="70" y="60" width="210" height="160" rx="10" fill="#0C1128" stroke={K} strokeWidth="7" /><Moon x={150} y={140} r={40} />
    <XLPop t={t} at={fr}><XLChip x={880} y={70} text="FRI · 9:04 PM" fill={N} size={28} /></XLPop>
    <XLChar x={300} y={450} s={0.6} who="finn" mood={t > ty ? 'wide' : t > em ? 'worried' : 'sleepy'} look={[18, 8]} sweat={t > ty} bl={blink(T)} />
    <Laptop x={700} y={520} s={1.1}>
      {t > em && <XLPop t={t} at={em}><g><rect x="14" y="14" width="272" height="66" rx="10" fill="#fff" stroke={K} strokeWidth="4" /><Env x={50} y={47} s={0.35} />
        <XLText x={84} y={42} size={18} fill={K}>IVY · WORK</XLText><XLText x={84} y={68} size={16} fill={G}>RE: THE DECK</XLText></g></XLPop>}
      {t > ty && <g>{[0, 1, 2].map((i) => <circle key={i} cx={120 + i * 30} cy={135} r={10} fill={K} opacity={0.3 + 0.7 * ((Math.floor(T * 4) + i) % 3 === 0)} />)}</g>}
    </Laptop></g>);
}
/* 2 — pause and pick: card A (moon, TONIGHT) pops on A; card B (sun, MONDAY) pops on B */
function FEPick({ T, t, beats }) {
  const pp = B(beats, 0, 0.05), a = B(beats, 1, 0.4), b2 = B(beats, 3, 1.2);
  return (<g><XLBg kind="wallDark" />
    <XLPop t={t} at={pp}><XLChip x={540} y={60} text="PAUSE AND PICK" fill={A} col={K} size={30} /></XLPop>
    <XLPop t={t} at={a}><g><XLCard x={90} y={110} w={400} h={470} /><circle cx="150" cy="170" r="40" fill={K} /><XLText x={150} y={186} size={46} fill="#fff" anchor="middle">A</XLText>
      <Moon x={290} y={320} r={90} /><XLText x={290} y={510} size={44} fill={K} anchor="middle">TONIGHT</XLText></g></XLPop>
    <XLPop t={t} at={b2}><g><XLCard x={590} y={110} w={400} h={470} /><circle cx="650" cy="170" r="40" fill={K} /><XLText x={650} y={186} size={46} fill="#fff" anchor="middle">B</XLText>
      <Sun x={790} y={320} r={70} T={T} /><XLText x={790} y={510} size={44} fill={K} anchor="middle">MONDAY</XLText></g></XLPop></g>);
}
/* 3 — snapback: two dials: YOU THINK (needle slams to ASAP), SENDER WANTS (needle low); WAY LESS stamp */
function FESnap({ T, t, beats }) {
  const yf = B(beats, 0, 0.05), se = B(beats, 1, 0.4), ls = B(beats, 2, 0.8);
  return (<g><XLBg kind="wall" />
    <XLCard x={70} y={60} w={440} h={500} /><XLText x={290} y={130} size={34} fill={K} anchor="middle">YOU THINK</XLText>
    <XLDial x={290} y={340} r={140} p={0.95 * EO((t - yf) / 0.4)} text="ASAP" />
    <XLPop t={t} at={se}><g><XLCard x={570} y={60} w={440} h={500} /><XLText x={790} y={130} size={34} fill={K} anchor="middle">SENDER WANTS</XLText>
      <XLDial x={790} y={340} r={140} p={0.25 * EO((t - se) / 0.4)} text="LATER" /></g></XLPop>
    <XLPop t={t} at={ls}><XLStamp x={790} y={510} text="WAY LESS" size={40} rot={-6} col={GR} /></XLPop></g>);
}
/* 4 — study: GIURGE & BOHNS · 2021 chip; eight study files deal in; 4,004 PEOPLE counter */
function FEStudy({ T, t, beats }) {
  const rs = B(beats, 0, 0.05) + 0.3, st = B(beats, 1, 0.5), nm = B(beats, 2, 0.9);
  const cnt = Math.round(4004 * EO((t - nm) / 0.6));
  return (<g><XLBg kind="wood" />
    <XLPop t={t} at={0.05}><XLChip x={300} y={70} text="GIURGE & BOHNS · 2021" fill={A} col={K} size={28} /></XLPop>
    <XLPop t={t} at={rs}><XLChip x={300} y={150} text="LBS · CORNELL" fill={N} size={24} /></XLPop>
    {[...Array(8)].map((_, i) => { const u = t - st - i * 0.06; return u < 0 ? null : <g key={i} transform={`translate(${110 + (i % 4) * 110} ${lp(700, 330 + Math.floor(i / 4) * 140, EO(u / 0.35))}) rotate(${(i % 2 ? 5 : -5)})`}>
      <rect x="-45" y="-60" width="90" height="120" rx="8" fill={C} stroke={K} strokeWidth="5" /><rect x="-45" y="-60" width="90" height="26" rx="6" fill={R} stroke={K} strokeWidth="5" />
      <XLText x={0} y={-40} size={16} fill="#fff" anchor="middle">{`STUDY ${i + 1}`}</XLText>{[0, 1, 2].map((k) => <rect key={k} x="-30" y={-10 + k * 22} width="60" height="8" fill={G} />)}</g>; })}
    {t > nm && <g><XLCard x={600} y={210} w={400} h={190} r={18} /><XLText x={800} y={310} size={84} fill={K} anchor="middle">{cnt.toLocaleString('en-US')}</XLText>
      <XLText x={800} y={370} size={26} fill={K} anchor="middle">PEOPLE</XLText></g>}</g>);
}
/* 5 — result: RECEIVERS card with a lightning bolt (ASAP!) vs SENDERS card with a snail (NO RUSH); arrow + DID stamp */
function FEResult({ T, t, beats }) {
  const rc = B(beats, 0, 0.05), sw = B(beats, 1, 0.4), fs = B(beats, 2, 0.8), dd = B(beats, 3, 1.1);
  return (<g><XLBg kind="wallDark" />
    <XLPop t={t} at={rc}><g><XLCard x={90} y={80} w={400} h={450} /><XLText x={290} y={150} size={34} fill={K} anchor="middle">RECEIVERS GUESS</XLText>
      {t > fs && <path d="M300 200 L230 340 L290 340 L260 470 L360 300 L300 300 L340 200 Z" fill={A} stroke={K} strokeWidth="7" strokeLinejoin="round" />}</g></XLPop>
    <XLPop t={t} at={sw}><g><XLCard x={590} y={80} w={400} h={450} /><XLText x={790} y={150} size={34} fill={K} anchor="middle">SENDERS MEANT</XLText>
      <g transform={`translate(${770 + 10 * OS(T, 2)} 380)`}><ellipse cx="0" cy="40" rx="110" ry="30" fill={GR} stroke={K} strokeWidth="6" /><circle cx="10" cy="-10" r="70" fill="#D9A15A" stroke={K} strokeWidth="6" />
        <path d="M10 -10 m-40 0 a40 40 0 1 1 40 40 a25 25 0 1 1 -20 -30" fill="none" stroke={K} strokeWidth="6" /><path d="M95 30 L120 -30 M110 30 L145 -20" stroke={K} strokeWidth="6" strokeLinecap="round" /></g></g></XLPop>
    {t > dd && <XLPop t={t} at={dd}><XLStamp x={540} y={560} text="NO RUSH" size={36} rot={-3} col={GR} /></XLPop>}</g>);
}
/* 6 — name: EMAIL URGENCY BIAS stamp over the inbox; weekend battery drains on STRESS; Finn worried */
function FEName({ T, t, beats }) {
  const ub = B(beats, 1, 0.4), bs = B(beats, 2, 0.8), st = B(beats, 4, 1.5);
  return (<g><XLBg kind="wall" />
    <XLChar x={210} y={450} s={0.55} who="finn" mood={t > st ? 'worried' : 'squint'} look={[10, -6]} sweat={t > st} bl={blink(T)} />
    <XLCard x={400} y={70} w={620} h={300} />
    {[0, 1, 2].map((i) => <g key={i}><Env x={470} y={130 + i * 85} s={0.4} /><rect x="520" y={118 + i * 85} width={lp(380, 220, i / 2)} height="22" rx="6" fill={G} /></g>)}
    <XLPop t={t} at={bs}><XLStamp x={710} y={230} text="EMAIL URGENCY BIAS" size={36} rot={-5} /></XLPop>
    {t > ub && <g><XLBattery x={600} y={420} w={220} h={140} level={lp(0.9, 0.15, EO((t - st) / 0.6))} col={t > st ? R : GR} /><XLText x={880} y={510} size={26} fill="#fff" anchor="start">WEEKEND</XLText></g>}</g>);
}
/* 7 — payoff: chat with Ivy on Monday: Finn's file → PERFECT, THANKS! → green ON TIME stamp */
function FEPayoff({ T, t, beats }) {
  const yr = B(beats, 1, 0.4), iv = B(beats, 2, 0.8), th = B(beats, 3, 1.1);
  return (<g><XLChat name="IVY" status={t > iv ? 'ONLINE' : 'MON 9:00 AM'} input={null}>
    <XLBubble x={180} y={130} w={430} lines={['RE: THE DECK (FRI)']} size={24} />
    {t > yr && <XLPop t={t} at={yr}><XLBubble x={520} y={225} w={380} lines={['HERE IT IS!']} mine size={28} /></XLPop>}
    {t > iv && <XLPop t={t} at={iv}><XLBubble x={180} y={320} w={460} lines={[t > th ? 'PERFECT, THANKS!' : '…']} size={28} /></XLPop>}
    {t > th && <XLPop t={t} at={th + 0.2}><XLStamp x={780} y={420} text="ON TIME" size={36} rot={6} col={GR} /></XLPop>}</XLChat></g>);
}
/* 8 — end: Finn relaxed; send plane flies to Gus in bed with a glowing laptop; ANSWERS EMAILS IN BED chip */
function FEEnd({ T, t, beats }) {
  const sd = B(beats, 1, 0.4), fr = B(beats, 2, 0.8), bd = B(beats, 4, 1.5);
  return (<g><XLBg kind="wall" />
    <XLChar x={190} y={420} s={0.55} who="finn" mood="relief" bl={blink(T)} />
    {t > sd && <g><circle cx="430" cy="300" r="64" fill={A} stroke={K} strokeWidth="7" /><path d="M398 300 l70 -32 l-18 70 l-14 -24 z" fill="#fff" stroke={K} strokeWidth="5" strokeLinejoin="round" />
      <path d={`M510 300 H${lp(510, 620, EO((t - sd) / 0.5))}`} stroke="#fff" strokeWidth="10" strokeDasharray="22 16" strokeDashoffset={-T * 60} /></g>}
    {t > fr && <XLPop t={t} at={fr}><g><rect x="640" y="400" width="380" height="120" rx="20" fill={BL} stroke={K} strokeWidth="7" /><rect x="660" y="360" width="120" height="60" rx="20" fill="#fff" stroke={K} strokeWidth="6" />
      <XLChar x={760} y={400} s={0.42} who="gus" mood={t > bd ? 'wide' : 'sleepy'} look={[14, 10]} bl={blink(T, 0.5)} />
      <XLGlow x={900} y={380} r={110} a={0.6} /><Laptop x={900} y={450} s={0.45} /></g></XLPop>}
    {t > bd && <XLPop t={t} at={bd}><XLChip x={820} y={80} text="ANSWERS EMAILS IN BED" fill={R} size={24} /></XLPop>}</g>);
}

Object.assign(window, { FEHook, FEPick, FESnap, FEStudy, FEResult, FEName, FEPayoff, FEEnd });
})();
