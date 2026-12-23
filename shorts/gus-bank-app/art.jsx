// art.jsx — "Why You Won't Open Your Bank App" (Gus ep. 17, experiment log, with Finn).
// Sicherman, Loewenstein, Seppi & Utkus (CMU release Dec 2015; Review of Financial Studies 2016, "Financial Attention"):
// 852 million day-to-day logins and trades from 1.1 million investors over two years; logins fell 9.5% after a drop in the
// previous day's market. The ostrich effect: avoiding information that might be bad news.
// Panel 1080x608 only. 8 lines; every panel has >= 2 beat-driven events.
(function () {
const { ACC: A, RED: R, INK: K, CREAM: C, NAVY: N, GREY: G, GREEN: GR, BLUE: BL, clamp: cl, eo: EO, osc: OS, beat: B, lerp: lp, back: BK, hsh } = XL;
const blink = (T, ph = 0) => (((T + ph) % 3.4) > 3.26 ? 1 : 0);
const SAND = '#E8C27A';

/* bank app icon (a little columned building) */
const BankIcon = ({ x, y, s = 1 }) => (<g transform={`translate(${x} ${y}) scale(${s})`}>
  <rect x="-60" y="-60" width="120" height="120" rx="28" fill={GR} stroke={K} strokeWidth="6" />
  <path d="M-38 -12 L0 -38 L38 -12 Z" fill="#fff" stroke={K} strokeWidth="4" strokeLinejoin="round" />
  {[-26, -8, 10, 28].map((cx) => <rect key={cx} x={cx - 4} y="-8" width="8" height="30" fill="#fff" />)}
  <rect x="-40" y="24" width="80" height="10" fill="#fff" /></g>);
/* ostrich: body on the left, neck dives into the sand mound; dive = 0..1 */
const Ostrich = ({ x, y, dive = 1, T = 0 }) => { const hx = lp(110, 150, dive), hy = lp(-150, 70, dive);
  return (<g transform={`translate(${x} ${y})`}>
    <path d="M-40 60 L-50 150 M10 60 L20 150" stroke={K} strokeWidth="10" strokeLinecap="round" />
    <path d="M-50 150 h-22 M20 150 h22" stroke={K} strokeWidth="8" strokeLinecap="round" />
    <ellipse cx="-20" cy="10" rx="110" ry="70" fill="#3A3346" stroke={K} strokeWidth="7" />
    <path d="M-120 -10 q-40 -30 -20 -60 q20 20 30 30 q0 -40 30 -50 q0 30 10 50" fill="#F3E9CF" stroke={K} strokeWidth="6" strokeLinejoin="round" />
    <path d={`M70 -10 Q${hx - 20} ${hy - 40} ${hx} ${hy}`} fill="none" stroke="#E9A9A0" strokeWidth="22" strokeLinecap="round" />
    <path d={`M70 -10 Q${hx - 20} ${hy - 40} ${hx} ${hy}`} fill="none" stroke={K} strokeWidth="30" strokeLinecap="round" opacity="0.25" />
    {dive < 0.85 && <g transform={`translate(${hx} ${hy})`}><circle r="26" fill="#E9A9A0" stroke={K} strokeWidth="6" /><circle cx="6" cy="-6" r="6" fill={K} /><path d="M22 0 l26 6 l-26 8 z" fill={A} stroke={K} strokeWidth="4" /></g>}
  </g>); };

/* 1 — hook: Gus at night; his phone glows with the bank app; a red badge pops; he squints away from it */
function GBHook({ T, t, beats }) {
  const ap = B(beats, 1, 0.4), ho = B(beats, 2, 0.8), em = B(beats, 3, 1.2);
  return (<g><XLBg kind="room" />
    <XLChar x={330} y={450} s={0.62} who="gus" mood={t > em ? 'squint' : t > ho ? 'worried' : 'neutral'} look={t > ho ? [-14, 4] : [16, 4]} sweat={t > em} bl={blink(T)} />
    <XLRise t={t} at={0.05} dy={260}><XLPhone x={790} y={300} w={240} h={420} rot={6} lit>
      <XLText x={104} y={60} size={26} fill={K} anchor="middle">9:41 PM</XLText>
      {t > ap && <XLPop t={t} at={ap}><BankIcon x={104} y={190} s={1.1} /></XLPop>}
      {t > em && <XLPop t={t} at={em}><g><circle cx="168" cy="126" r="30" fill={R} stroke={K} strokeWidth="5" /><XLText x={168} y={138} size={34} anchor="middle">!</XLText></g></XLPop>}
      <XLText x={104} y={320} size={22} fill={K} anchor="middle">{t > ap ? 'BANK' : ''}</XLText></XLPhone></XLRise>
    {t > em && <XLPop t={t} at={em + 0.1}><XLChip x={790} y={70} text="NOT TODAY" fill={R} size={26} rot={-4} /></XLPop>}</g>);
}
/* 2 — buzz: phone wobbles on the table with BANK: NEW ACTIVITY; on FACE it flips to its back; NOPE stamp */
function GBBuzz({ T, t, beats }) {
  const bz = B(beats, 0, 0.05), fl = B(beats, 1, 0.4), fc = B(beats, 3, 1.2);
  const flipped = t > fc, wob = t > bz && !flipped ? 4 * OS(T, 0.08) : 0, sq = flipped ? Math.abs(Math.cos(Math.PI * cl((t - fc) / 0.3))) : 1;
  return (<g><XLBg kind="woodDark" />
    {!flipped && t > bz && [0, 1].map((i) => <path key={i} d={`M${330 - i * 30} ${220 + i * 40} l-30 -20 M${750 + i * 30} ${220 + i * 40} l30 -20`} stroke={A} strokeWidth="8" strokeLinecap="round" />)}
    <g transform={`translate(540 304) scale(1 ${sq || 0.05}) translate(-540 -304)`}>
      <XLPhone x={540} y={304} w={420} h={250} rot={wob} back={flipped && t > fc + 0.15} lit={!flipped}>
        {!flipped && <g><rect x="20" y="40" width="348" height="130" rx="20" fill="#fff" stroke={K} strokeWidth="5" /><BankIcon x={80} y={105} s={0.6} />
          <XLText x={130} y={95} size={24} fill={K}>BANK</XLText><XLText x={130} y={135} size={22} fill={G}>NEW ACTIVITY</XLText></g>}
      </XLPhone></g>
    {t > fl && !flipped && <XLPop t={t} at={fl}><XLChip x={540} y={70} text="BZZT · BZZT" fill={A} col={K} size={26} /></XLPop>}
    {flipped && <XLPop t={t} at={fc + 0.2}><XLStamp x={540} y={540} text="NOPE" size={46} rot={-6} /></XLPop>}
    <XLChar x={110} y={560} s={0.42} who="gus" mood={flipped ? 'relief' : 'wide'} look={[18, -4]} bl={blink(T)} /></g>);
}
/* 3 — snapback: NOT LAZY stamp over Gus; then a crowd of investors, every phone face down */
function GBSnap({ T, t, beats }) {
  const nl = B(beats, 0, 0.05), br = B(beats, 1, 0.35), mi = B(beats, 3, 1.05), dd = B(beats, 4, 1.4);
  return (<g><XLBg kind="wallDark" />
    <XLChar x={190} y={470} s={0.55} who="gus" mood={t > mi ? 'wide' : 'neutral'} look={[20, -4]} bl={blink(T)} />
    <XLPop t={t} at={nl}><XLStamp x={200} y={110} text="NOT LAZY" size={40} rot={-6} col={GR} /></XLPop>
    {t > br && t < mi && <XLPop t={t} at={br}><XLBulb x={600} y={300} /></XLPop>}
    {t > mi && [...Array(18)].map((_, i) => { const x = 430 + (i % 6) * 105, y = 170 + Math.floor(i / 6) * 140, k = (t - mi - i * 0.03) / 0.3;
      return k > 0 && <g key={i} transform={`translate(${x} ${y}) scale(${BK(k)})`}><XLAvatar x={0} y={0} r={36} /><rect x="-22" y="44" width="44" height="26" rx="6" fill="#1C2030" stroke={K} strokeWidth="4" /></g>; })}
    {t > dd && <XLPop t={t} at={dd}><XLChip x={745} y={570} text="1,100,000 OF THEM" fill={A} col={K} size={24} /></XLPop>}</g>);
}
/* 4 — study: names chip; a login button gets pressed again and again; counter runs to 1,100,000; 2 YEARS calendar */
function GBStudy({ T, t, beats }) {
  const ml = B(beats, 1, 0.4), lg = B(beats, 2, 0.8), yr = B(beats, 3, 1.15);
  const n = Math.round(1100000 * EO((t - ml) / 0.9)), press = t > lg && ((T * 3) % 1) < 0.3;
  return (<g><XLBg kind="wall" />
    <XLPop t={t} at={0.05}><XLChip x={540} y={56} text="SICHERMAN · LOEWENSTEIN · SEPPI · UTKUS" fill={A} col={K} size={22} /></XLPop>
    <XLCard x={80} y={110} w={520} h={300} />
    <XLText x={340} y={200} size={30} fill={G} anchor="middle">INVESTORS</XLText>
    {t > ml && <XLText x={340} y={300} size={78} fill={K} anchor="middle">{n.toLocaleString('en-US')}</XLText>}
    {t > lg && <XLPop t={t} at={lg}><g transform={`translate(340 480) scale(${press ? 0.92 : 1})`}><rect x="-150" y="-50" width="300" height="100" rx="50" fill={press ? '#2B9E68' : GR} stroke={K} strokeWidth="6" /><XLText x={0} y={14} size={36} anchor="middle">LOG IN</XLText></g></XLPop>}
    {t > yr && <XLPop t={t} at={yr}><g><XLCard x={680} y={150} w={300} h={300} rot={4} /><rect x="680" y="150" width="300" height="80" rx="20" fill={R} stroke={K} strokeWidth="6" transform="rotate(4 830 300)" />
      <XLText x={830} y={340} size={110} fill={K} anchor="middle">2</XLText><XLText x={830} y={410} size={36} fill={K} anchor="middle">YEARS</XLText></g></XLPop>}</g>);
}
/* 5 — result: a market line crashes red; two bars (normal day vs after a drop); -9.5% stamp on PERCENT */
function GBResult({ T, t, beats }) {
  const md = B(beats, 1, 0.4), lf = B(beats, 2, 0.8), pc = B(beats, 3, 1.15);
  const pts = [[150, 200], [260, 170], [370, 190], [480, 150], [590, 180], [700, 380]], k = EO((t - md) / 0.5);
  const seg = pts.slice(0, 5).map((p) => p.join(' ')).join(' L'), last = [lp(590, 700, k), lp(180, 380, k)];
  return (<g><XLBg kind="wallDark" />
    {t < lf && <g><XLCard x={100} y={80} w={700} h={420} /><path d={`M${seg}`} fill="none" stroke={GR} strokeWidth="12" strokeLinejoin="round" strokeLinecap="round" />
      {t > md && <path d={`M590 180 L${last[0]} ${last[1]}`} stroke={R} strokeWidth="14" strokeLinecap="round" />}
      <XLText x={140} y={140} size={28} fill={K}>THE MARKET</XLText>
      {t > md + 0.3 && <XLPop t={t} at={md + 0.3}><XLChip x={880} y={400} text="DROP" fill={R} size={34} /></XLPop>}</g>}
    {t > lf && <XLBars t={t - lf} title="LOGINS THE NEXT DAY" bars={[{ label: ['NORMAL', 'DAY'], v: 1, col: GR, at: 0 }, { label: ['AFTER', 'A DROP'], v: 0.905, col: R, at: 0.15 }]} note="SICHERMAN ET AL. · 1.1M INVESTORS" />}
    {t > pc && <XLPop t={t} at={pc}><XLStamp x={790} y={200} text="−9.5%" size={56} rot={-8} /></XLPop>}</g>);
}
/* 6 — name: an ostrich dives its head into a sand mound; OSTRICH EFFECT stamp on EFFECT; IF NEWS MIGHT HURT chip */
function GBName({ T, t, beats }) {
  const ef = B(beats, 1, 0.4), hs = B(beats, 2, 0.8), hu = B(beats, 5, 1.9);
  return (<g><XLBg kind="wall" />
    <rect x="0" y="470" width="1080" height="140" fill={SAND} stroke={K} strokeWidth="6" />
    <Ostrich x={420} y={330} dive={EO((t - hs) / 0.35)} T={T} />
    <path d="M520 470 Q600 400 680 470 Z" fill={SAND} stroke={K} strokeWidth="6" />
    {t > hs && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={600 + (hsh(i) - 0.5) * 160} cy={lp(450, 380 + hsh(i + 7) * 40, EO((t - hs) / 0.3)) + 120 * Math.pow(cl((t - hs) / 0.8), 2)} r={8} fill={SAND} stroke={K} strokeWidth="3" />)}
    <XLPop t={t} at={ef}><XLStamp x={540} y={90} text="OSTRICH EFFECT" size={48} rot={-3} /></XLPop>
    {t > hu && <XLPop t={t} at={hu}><XLChip x={860} y={250} text="IF NEWS MIGHT HURT" fill={A} col={K} size={24} rot={4} /></XLPop>}</g>);
}
/* 7 — payoff: Gus opens the app: a stopwatch stops at 0:05; next to it a dread meter labelled 5 DAYS; Gus relief */
function GBPayoff({ T, t, beats }) {
  const op = B(beats, 1, 0.35), fs = B(beats, 2, 0.7), dr = B(beats, 3, 1.05), fd = B(beats, 4, 1.4);
  const sec = t > fs ? Math.min(5, Math.floor((t - fs) / 0.08)) : 0;
  return (<g><XLBg kind="room" />
    <XLChar x={170} y={470} s={0.5} who="gus" mood={t > fd ? 'relief' : t > op ? 'wide' : 'worried'} look={[18, 0]} bl={blink(T)} />
    <XLPhone x={420} y={300} w={200} h={360} rot={-4} lit={t > op}>
      {t > op && <XLPop t={t} at={op}><g><BankIcon x={84} y={90} s={0.8} /><rect x="14" y="170" width="140" height="80" rx="14" fill="#fff" stroke={K} strokeWidth="4" /><XLText x={84} y={222} size={26} fill={K} anchor="middle">CHECKED</XLText></g></XLPop>}</XLPhone>
    {t > fs && <XLPop t={t} at={fs}><XLStopwatch x={690} y={300} r={120} text={`0:0${sec}`} /></XLPop>}
    {t > dr && <XLPop t={t} at={dr}><g><XLCard x={850} y={130} w={190} h={340} /><rect x="900" y="160" width="90" height="280" rx="14" fill={N} stroke={K} strokeWidth="5" />
      <rect x="908" y={lp(432, 170, EO((t - dr) / 0.4))} width="74" height={lp(0, 262, EO((t - dr) / 0.4))} rx="10" fill={R} /><XLText x={945} y={500} size={24} fill="#fff" anchor="middle">DREAD</XLText></g></XLPop>}
    {t > fd && <XLPop t={t} at={fd}><XLChip x={945} y={70} text="5 DAYS" fill={R} size={30} /></XLPop>}</g>);
}
/* 8 — end: Gus sends to Finn; Finn's mail icon shows 99+; Finn wide-eyed */
function GBEnd({ T, t, beats }) {
  const sd = B(beats, 2, 0.75), fr = B(beats, 3, 1.05), un = B(beats, 4, 1.4), em = B(beats, 5, 1.75);
  return (<g><XLBg kind="wall" />
    <XLChar x={190} y={420} s={0.55} who="gus" mood="smile" bl={blink(T)} />
    <XLPop t={t} at={0.05}><XLChip x={540} y={70} text="WHAT ARE YOU NOT OPENING?" fill={A} col={K} size={26} /></XLPop>
    {t > sd && <g><circle cx="430" cy="300" r="64" fill={A} stroke={K} strokeWidth="7" /><path d="M398 300 l70 -32 l-18 70 l-14 -24 z" fill="#fff" stroke={K} strokeWidth="5" strokeLinejoin="round" />
      <path d={`M510 300 H${lp(510, 650, EO((t - sd) / 0.5))}`} stroke="#fff" strokeWidth="10" strokeDasharray="22 16" strokeDashoffset={-T * 60} /></g>}
    {t > fr && <XLPop t={t} at={fr}><XLChar x={860} y={430} s={0.55} who="finn" mood={t > em ? 'wide' : 'neutral'} look={[-14, 0]} bl={blink(T, 0.5)} /></XLPop>}
    {t > un && <XLPop t={t} at={un}><g><rect x="700" y="90" width="150" height="104" rx="12" fill={C} stroke={K} strokeWidth="6" /><path d="M700 96 L775 150 L850 96" fill="none" stroke={K} strokeWidth="6" />
      <circle cx="850" cy="96" r="38" fill={R} stroke={K} strokeWidth="5" /><XLText x={850} y={108} size={30} anchor="middle">99+</XLText></g></XLPop>}
    {t > em && <XLPop t={t} at={em}><XLStamp x={640} y={180} text="UNREAD" size={30} rot={-6} /></XLPop>}</g>);
}

Object.assign(window, { GBHook, GBBuzz, GBSnap, GBStudy, GBResult, GBName, GBPayoff, GBEnd });
})();
