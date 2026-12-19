// art.jsx — "Lost Wallets With Cash Come Back More" (Gus ep. 15, experiment log, with Ivy; pattern: test).
// Cohn, Maréchal, Tannenbaum & Zünd 2019 (Science 365(6448), "Civic honesty around the globe"): 17,303 'lost' wallets turned in at
// institutions in 355 cities across 40 countries. Reported/returned: no money 40%, $13.45 51%, $94.15 72%. 279 economists and experts
// surveyed mostly predicted the opposite. Moral concerns (not wanting to see oneself as a thief) outweighed the money. Panel 1080x608 only.
// 8 lines / 78 words; every panel has >= 2 beat-driven events.
(function () {
const { ACC: A, RED: R, INK: K, CREAM: C, NAVY: N, GREY: G, GREEN: GR, BLUE: BL, clamp: cl, eo: EO, osc: OS, beat: B, lerp: lp, back: BK } = XL;
const blink = (T, ph = 0) => (((T + ph) % 3.4) > 3.26 ? 1 : 0);
const MONEY = '#8FD19E';

/* brown wallet, optional cash sticking out (cash 0..3 notes) */
const Wallet = ({ x, y, s = 1, cash = 1, rot = 0 }) => (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
  {[...Array(Math.max(0, Math.round(cash)))].map((_, i) => <g key={i} transform={`rotate(${-8 + i * 7}) translate(${-10 + i * 12} ${-70 - i * 8})`}><rect x="-80" y="-30" width="160" height="70" rx="6" fill={MONEY} stroke={K} strokeWidth="5" />
    <circle r="18" fill="#D6F0DC" stroke="#3F8A55" strokeWidth="4" /></g>)}
  <rect x="-110" y="-70" width="220" height="150" rx="20" fill="#8A5A3B" stroke={K} strokeWidth="7" /><path d="M-110 -10 H110" stroke="#6E4224" strokeWidth="6" />
  <rect x="40" y="-30" width="80" height="50" rx="12" fill="#6E4224" stroke={K} strokeWidth="6" /><circle cx="90" cy="-5" r="8" fill={A} /></g>);
/* curved return arrow */
const Back = ({ x, y, p = 1, col = GR }) => (<g><path d={`M${x + 150} ${y} A150 110 0 1 0 ${x - 150} ${y}`} fill="none" stroke={col} strokeWidth="16" strokeLinecap="round" strokeDasharray={`${560 * cl(p)} 700`} />
  {p > 0.9 && <path d={`M${x - 180} ${y - 20} L${x - 150} ${y + 25} L${x - 115} ${y - 15}`} fill="none" stroke={col} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />}</g>);

/* 1 — hook: Gus pats an empty pocket (dashed wallet outline); bills drift away on CASH; MISSING stamp */
function LWHook({ T, t, beats }) {
  const g = B(beats, 1, 0.4), c = B(beats, 2, 0.9);
  return (<g><XLBg kind="room" />
    <XLChar x={260} y={440} s={0.6} who="gus" mood={t > g ? 'wide' : 'worried'} look={[18, 12]} sweat={t > g} bl={blink(T)} />
    <g transform="translate(720 330)"><rect x="-170" y="-150" width="340" height="300" rx="30" fill="#3E5C9A" stroke={K} strokeWidth="7" />
      <path d="M-120 -60 Q0 20 120 -60 V130 H-120 Z" fill="#35528C" stroke={K} strokeWidth="6" />
      {t > g && <rect x="-90" y="-20" width="180" height="120" rx="16" fill="none" stroke={A} strokeWidth="6" strokeDasharray="16 12" />}
      {t > g && <XLText x={0} y={60} size={60} fill={A} anchor="middle">?</XLText>}</g>
    {t > c && [0, 1, 2].map((i) => { const u = t - c - i * 0.12; return u < 0 ? null : <g key={i} transform={`translate(${560 + i * 120 + u * 60} ${200 - u * 120 - i * 20}) rotate(${OS(T, 0.8, i * 0.3) * 20})`} opacity={1 - cl(u / 1.6)}>
      <rect x="-60" y="-26" width="120" height="52" rx="6" fill={MONEY} stroke={K} strokeWidth="5" /></g>; })}
    <XLPop t={t} at={c + 0.2}><XLStamp x={720} y={540} text="MISSING" size={38} rot={-5} /></XLPop></g>);
}
/* 2 — pause and pick: card A (wallet + cash → GONE) pops on A; card B (wallet + cash → return arrow) pops on B */
function LWPick({ T, t, beats }) {
  const pp = B(beats, 0, 0.05), a = B(beats, 1, 0.4), ag = B(beats, 2, 0.7), bb = B(beats, 3, 1.1), bk = B(beats, 4, 1.4);
  return (<g><XLBg kind="wallDark" />
    <XLPop t={t} at={pp}><XLChip x={540} y={60} text="PAUSE AND PICK" fill={A} col={K} size={30} /></XLPop>
    <XLPop t={t} at={a}><g><XLCard x={90} y={110} w={400} h={470} /><circle cx="150" cy="170" r="40" fill={K} /><XLText x={150} y={186} size={46} fill="#fff" anchor="middle">A</XLText>
      <Wallet x={290} y={360} s={0.9} cash={2} />{t > ag && <XLStamp x={290} y={520} text="GONE" size={40} rot={-6} />}</g></XLPop>
    <XLPop t={t} at={bb}><g><XLCard x={590} y={110} w={400} h={470} /><circle cx="650" cy="170" r="40" fill={K} /><XLText x={650} y={186} size={46} fill="#fff" anchor="middle">B</XLText>
      <Wallet x={790} y={380} s={0.8} cash={2} />{t > bk && <Back x={790} y={330} p={(t - bk) / 0.5} />}</g></XLPop></g>);
}
/* 3 — snapback: EXPERTS PICKED A (grey avatars on card A); card B glows; the wallet flies back along the arrow on BACK */
function LWTwist({ T, t, beats }) {
  const ex = B(beats, 0, 0.05), ib = B(beats, 1, 0.5), bk = B(beats, 3, 1.2);
  return (<g><XLBg kind="wall" />
    <XLCard x={90} y={110} w={400} h={470} fill="#D9D3C2" /><XLText x={290} y={180} size={44} fill={K} anchor="middle">A</XLText>
    {t > ex && <g>{[0, 1, 2].map((i) => <XLPop key={i} t={t} at={ex + i * 0.1}><XLAvatar x={190 + i * 100} y={330} r={42} /></XLPop>)}
      <XLText x={290} y={480} size={30} fill={K} anchor="middle">EXPERTS' PICK</XLText></g>}
    {t > ib && <XLGlow x={790} y={345} r={330} col={A} a={0.55} />}
    <XLCard x={590} y={110} w={400} h={470} fill={t > ib ? '#FFF1C2' : C} /><XLText x={790} y={180} size={44} fill={K} anchor="middle">B</XLText>
    {t > bk && <Wallet x={lp(1000, 790, EO((t - bk) / 0.4))} y={lp(100, 380, EO((t - bk) / 0.4))} s={0.8} cash={2} rot={lp(-30, 0, EO((t - bk) / 0.4))} />}
    {t > bk && <XLPop t={t} at={bk + 0.3}><XLStamp x={790} y={540} text="IT COMES BACK" size={30} rot={-4} col={GR} /></XLPop>}</g>);
}
/* 4 — the study: COHN ET AL. · 2019; wallets rain onto a counter; 17,303 counts up; 40 COUNTRIES chip */
function LWStudy({ T, t, beats }) {
  const r = B(beats, 1, 0.3), n = B(beats, 2, 0.8), co = B(beats, 4, 1.6), cnt = Math.round(17303 * EO((t - n) / 0.7));
  return (<g><XLBg kind="wood" />
    <XLPop t={t} at={0.05}><XLChip x={300} y={70} text="COHN ET AL. · 2019" fill={A} col={K} size={30} /></XLPop>
    {[...Array(7)].map((_, i) => { const u = t - r - i * 0.07; return u < 0 ? null : <Wallet key={i} x={140 + i * 135} y={lp(-100, 470 - (i % 2) * 40, EO(u / 0.4))} s={0.5} cash={i % 3} rot={(i % 2 ? 8 : -8)} />; })}
    {t > n && <g><XLCard x={560} y={130} w={440} h={170} r={18} /><XLText x={780} y={225} size={70} fill={K} anchor="middle">{cnt.toLocaleString('en-US')}</XLText>
      <XLText x={780} y={280} size={24} fill={K} anchor="middle">'LOST' WALLETS</XLText></g>}
    <XLPop t={t} at={co}><XLChip x={300} y={160} text="355 CITIES · 40 COUNTRIES" fill={N} size={24} /></XLPop></g>);
}
/* 5 — the result: WALLETS RETURNED bars: EMPTY 40%, $13 51%, $94 72% (the $94 bar lands on DOLLARS) */
function LWResult({ T, t, beats }) {
  const em = B(beats, 0, 0.05), m = B(beats, 3, 1.1), dl = B(beats, 4, 1.4);
  const bars = [{ label: ['EMPTY'], v: 0.40, col: G, at: em }, { label: ['$13'], v: 0.51, col: A, at: m - 0.3 }, { label: ['$94'], v: 0.72, col: GR, at: dl }];
  return (<g><XLBg kind="wallDark" />
    <XLBars t={t} title="WALLETS REPORTED / RETURNED" note="COHN ET AL., SCIENCE 2019" bars={bars} />
    {bars.map((bb, i) => t > bb.at + 0.5 && <XLText key={i} x={300 + i * (560 / 3) + 85} y={466 - 320 * bb.v - 16} size={36} fill={K} anchor="middle">{Math.round(bb.v * 100)}%</XLText>)}</g>);
}
/* 6 — the reason: a stack of cash grows in a wallet; a mirror shows the finder with a thief's mask on STEALING; NOPE stamp */
function LWName({ T, t, beats }) {
  const mc = B(beats, 0, 0.05), kp = B(beats, 1, 0.4), st = B(beats, 3, 1.1);
  return (<g><XLBg kind="wall" />
    <Wallet x={280} y={400} s={1.1} cash={t > kp ? 3 : t > mc ? 2 : 1} />
    <XLPop t={t} at={kp}><g><rect x="600" y="70" width="320" height="440" rx="160" fill="#CFE6FF" stroke={K} strokeWidth="10" />
      <XLAvatar x={760} y={290} r={110} />{t > st && <g><rect x="670" y="240" width="180" height="56" rx="20" fill={K} /><circle cx="720" cy="268" r="14" fill="#CFE6FF" /><circle cx="800" cy="268" r="14" fill="#CFE6FF" /></g>}</g></XLPop>
    {t > st && <XLPop t={t} at={st + 0.15}><XLStamp x={760} y={560} text="NOT ME" size={40} rot={-6} /></XLPop>}</g>);
}
/* 7 — payoff: chat with IVY: 'SOMEONE HANDED IT IN!'; Gus's 'NO WAY' bubble; FOUND stamp */
function LWPayoff({ T, t, beats }) {
  const iv = B(beats, 1, 0.3), so = B(beats, 2, 0.7), hi = B(beats, 3, 1.0);
  return (<g><XLChat name="IVY" status={t > iv ? 'ONLINE' : ''} input={null}>
    {t > iv && <XLPop t={t} at={iv}><XLBubble x={180} y={130} w={560} lines={[t > so ? 'SOMEONE HANDED IT IN!' : 'GUS!!']} size={28} /></XLPop>}
    {t > hi && <XLPop t={t} at={hi}><XLBubble x={180} y={225} w={380} lines={['CASH STILL INSIDE.']} size={28} /></XLPop>}
    {t > hi + 0.3 && <XLPop t={t} at={hi + 0.3}><XLBubble x={640} y={320} w={250} lines={['NO WAY']} mine size={28} /></XLPop>}
    {t > hi + 0.5 && <XLPop t={t} at={hi + 0.5}><XLStamp x={800} y={430} text="FOUND" size={40} rot={8} col={GR} /></XLPop>}</XLChat></g>);
}
/* 8 — end: Gus with his wallet; the send plane flies to Ivy, bracing for the worst; chip */
function LWEnd({ T, t, beats }) {
  const sd = B(beats, 1, 0.4), fr = B(beats, 2, 0.7), wo = B(beats, 4, 1.4);
  return (<g><XLBg kind="wall" />
    <XLChar x={190} y={420} s={0.55} who="gus" mood="relief" bl={blink(T)} /><Wallet x={330} y={500} s={0.45} cash={2} rot={-10} />
    {t > sd && <g><circle cx="460" cy="300" r="70" fill={A} stroke={K} strokeWidth="7" /><path d="M425 300 l75 -35 l-20 75 l-15 -25 z" fill="#fff" stroke={K} strokeWidth="5" strokeLinejoin="round" />
      <path d={`M550 300 H${lp(550, 700, EO((t - sd) / 0.5))}`} stroke="#fff" strokeWidth="10" strokeDasharray="22 16" strokeDashoffset={-T * 60} /></g>}
    {t > fr && <XLPop t={t} at={fr}><XLChar x={880} y={420} s={0.55} who="ivy" mood={t > wo ? 'wide' : 'worried'} look={[-14, 4]} sweat={t > wo} bl={blink(T, 0.5)} /></XLPop>}
    {t > wo && <XLPop t={t} at={wo}><XLChip x={850} y={80} text="EXPECTS THE WORST" fill={R} size={24} /></XLPop>}</g>);
}

Object.assign(window, { LWHook, LWPick, LWTwist, LWStudy, LWResult, LWName, LWPayoff, LWEnd });
})();
