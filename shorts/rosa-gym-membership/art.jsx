// art.jsx — "Your Gym Membership Costs $17 a Visit" (Rosa ep. 12, with Dev; ted-MG motion graphics). Pause-and-pick test.
// DellaVigna & Malmendier 2006, "Paying Not to Go to the Gym", AER 96(3): 7,752 members of three US health clubs; monthly
// members (fee over $70) attended 4.3 times a month = over $17 a visit, vs $10 a visit on a 10-visit pass; 80% of monthly
// members would have been better off paying per visit; ~2.3 months between last visit and cancelling; ~$600 forgone.
// Full 1080x1920 frames; captions at y ~1480, faces and numbers kept out of y 1370-1600. 9 lines; every scene has >= 2 beat events.
(function () {
const { AMB: A, RED: R, INK: K, clamp: cl, lerp: lp, eo: EO, back: BK, blink: BL, osc, extra } = MG;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const TX = (x, y, s, fill, txt, anchor = 'middle', font = "'Bebas Neue', sans-serif") => <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontSize={s} fill={fill}>{txt}</text>;
const OS = "'Oswald', sans-serif", GR = '#4fc27a', PAPER = '#f4efe4', ROSA = '#a46fd1';

/* gym wall: teal-grey wall, rubber floor, mirror strip, a dumbbell rack */
const Gym = ({ T }) => (<g>
  <rect x="-40" y="-40" width="1160" height="1300" fill="#3c5560" />
  {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-40 + i * 200} y="-40" width="8" height="1300" fill="#344a54" />)}
  <rect x="60" y="180" width="960" height="420" rx="8" fill="#9fc6d4" opacity="0.35" stroke="#2c3e46" strokeWidth="8" />
  <path d="M120 560 L360 220 M420 560 L620 280" stroke="#fff" strokeWidth="18" opacity="0.18" />
  <rect x="-40" y="1180" width="1160" height="800" fill="#24262e" />
  {[...Array(8)].map((_, i) => <rect key={i} x={i * 150 - 20} y="1180" width="4" height="800" fill="#1b1d24" />)}
  <rect x="70" y="900" width="420" height="24" rx="10" fill="#1d1f27" stroke={K} strokeWidth="6" />
  {[0, 1, 2, 3].map((i) => <g key={i}><rect x={100 + i * 100} y={860} width="16" height="40" rx="6" fill="#545a6c" stroke={K} strokeWidth="5" /><rect x={140 + i * 100} y={860} width="16" height="40" rx="6" fill="#545a6c" stroke={K} strokeWidth="5" /><rect x={112 + i * 100} y={874} width="32" height="10" fill="#8a90a2" /></g>)}
</g>);
/* paper contract with signature line; sig = 0..1 drawn */
const Contract = ({ x, y, s = 1, sig = 0, rot = -4, price = '$70 / MONTH' }) => (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
  <rect x="-200" y="-260" width="400" height="520" rx="16" fill={PAPER} stroke={K} strokeWidth="8" />
  {TX(0, -190, 56, K, 'MEMBERSHIP')}
  {[0, 1, 2, 3].map((i) => <rect key={i} x="-150" y={-140 + i * 44} width={i === 3 ? 180 : 300} height="14" rx="7" fill="#cfc6b4" />)}
  <rect x="-160" y="40" width="320" height="90" rx="12" fill={A} stroke={K} strokeWidth="6" />{TX(0, 105, 64, K, price)}
  <line x1="-150" y1="210" x2="150" y2="210" stroke={K} strokeWidth="4" />
  {sig > 0 && <path d="M-140 200 q30 -50 50 -5 t40 -10 t40 5 t50 -15" fill="none" stroke="#2a3d8f" strokeWidth="7" strokeLinecap="round" strokeDasharray={`${330 * cl(sig)} 400`} />}
</g>);
/* gym card */
const Card = ({ x, y, s = 1, rot = 0, a = 1, dust = 0 }) => (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={a}>
  <rect x="-170" y="-105" width="340" height="210" rx="22" fill={ROSA} stroke={K} strokeWidth="8" />
  <rect x="-170" y="-60" width="340" height="40" fill={K} opacity="0.6" />
  {TX(-140, 70, 54, '#fff', 'GYM · ROSA', 'start')}
  {dust > 0 && [...Array(14)].map((_, i) => <circle key={i} cx={-150 + MG.hsh(i + 3) * 300} cy={-90 + MG.hsh(i + 40) * 180} r={4 + MG.hsh(i + 9) * 6} fill="#cbbfa8" opacity={0.8 * dust} />)}
</g>);

/* 1 — hook: Rosa signs at the gym desk, Dev the coach beams; contract pops, pen signs, $70 / MONTH stamp lands on the emphasis */
function RGHook({ T, t, beats }) {
  const c = b(beats, 0, 0.05), ct = b(beats, 1, 0.45), sg = b(beats, 2, 0.85), mo = b(beats, 4, 1.65);
  return (<g><Gym T={T} />
    <MGChip x={540} y={130} text="JAN 2 · 7:05 AM" size={44} pop={(t - c) / 0.25} />
    <MGPerson x={800} y={1180} s={3.4} who="dev" look={[-0.7, 0]} mouth={t > mo ? 'grin' : 'smile'} brow="up" bl={BL(T, 0.4)} />
    {t > ct && <MGBubble x={820} y={330} text="BEST DEAL!" size={46} k={(t - ct) / 0.3} />}
    {t > ct && <Contract x={420} y={760} s={BK((t - ct) / 0.3)} sig={(t - sg) / 0.7} />}
    {t > mo && <g transform={`translate(420 860) rotate(-14) scale(${lp(2.2, 1, EO((t - mo) / 0.25))})`} opacity={cl((t - mo) / 0.1)}><rect x="-230" y="-70" width="460" height="140" rx="16" fill="none" stroke={R} strokeWidth="14" />{TX(0, 45, 120, R, 'SIGNED')}</g>}
    <MGBust x={330} y={1230} r={150} who="rosa" look={t > sg ? [0.4, 0.8] : [0.6, -0.4]} brow="up" mouth={t > mo ? 'grin' : 'smile'} bl={BL(T)} /></g>);
}
/* 2 — pick: pause sign, card A MONTHLY $70, card B PER VISIT $10; Rosa looks from one to the other */
function RGPick({ T, t, beats }) {
  const p = b(beats, 0, 0.05), sa = b(beats, 1, 0.45), sb = b(beats, 2, 0.85);
  const Opt = ({ x, k, l, word, price, col }) => (<g transform={`translate(${x} 600) scale(${BK(k)}) rotate(${l === 'A' ? -4 : 4})`}>
    <rect x="-210" y="-260" width="420" height="520" rx="30" fill={PAPER} stroke={K} strokeWidth="10" />
    <circle cx="0" cy="-170" r="62" fill={col} stroke={K} strokeWidth="8" />{TX(0, -138, 100, '#fff', l)}
    {TX(0, 40, 150, K, price)}{TX(0, 200, 70, K, word)}</g>);
  return (<g><MGBg kind="navy" T={T} />
    <g transform={`translate(540 170) scale(${BK((t - p) / 0.3)})`}><circle r="80" fill={A} stroke={K} strokeWidth="8" /><rect x="-32" y="-38" width="22" height="76" fill={K} /><rect x="10" y="-38" width="22" height="76" fill={K} /></g>
    {t > sa && <Opt x={290} k={(t - sa) / 0.3} l="A" word="MONTHLY" price="$70" col={R} />}
    {t > sb && <Opt x={790} k={(t - sb) / 0.3} l="B" word="PER VISIT" price="$10" col="#3f7fbf" />}
    <MGBust x={540} y={1180} r={140} who="rosa" look={t > sb ? [0.7, -0.5] : t > sa ? [-0.7, -0.5] : [0, -0.6]} brow={t > sa ? 'up' : 'flat'} mouth={t > sb ? 'wave' : 'smile'} bl={BL(T)} /></g>);
}
/* 3 — snapback: MONTHLY card with "CHEAPER ✓" gets a red X; title USUALLY ISN'T; ring on the price */
function RGSnap({ T, t, beats }) {
  const f = b(beats, 0, 0.05), ch = b(beats, 1, 0.45), us = b(beats, 2, 0.85), is = b(beats, 3, 1.25);
  return (<g><MGBg kind="wall" T={T} c1="#4a2f5c" c2="#2a1b38" />
    <g transform={`translate(540 760) scale(${BK((t - f) / 0.3)}) rotate(-3)`}>
      <rect x="-300" y="-330" width="600" height="660" rx="34" fill={PAPER} stroke={K} strokeWidth="12" />
      {TX(0, -200, 110, K, 'MONTHLY')}{TX(0, 40, 230, K, '$70')}
      {t > ch && <g transform={`scale(${BK((t - ch) / 0.25)})`}><rect x="-210" y="110" width="420" height="120" rx="60" fill={GR} stroke={K} strokeWidth="8" />{TX(0, 195, 80, '#fff', 'CHEAPER ✓')}</g>}
      {t > is && <g stroke={R} strokeWidth="34" strokeLinecap="round" opacity={cl((t - is) / 0.1)}><line x1={-230} y1={100} x2={lp(-230, 230, EO((t - is) / 0.25))} y2={lp(100, 250, EO((t - is) / 0.25))} /><line x1={230} y1={100} x2={lp(230, -230, EO((t - is - 0.12) / 0.25))} y2={lp(100, 250, EO((t - is - 0.12) / 0.25))} /></g>}
    </g>
    {t > us && <MGTitle lines={[['IT USUALLY', '#fff', 110], ["ISN'T", A, 190]]} y={130} a={cl((t - us) / 0.2)} />}
    {t > is && <MGRing cx={540} cy={760} rx={330} ry={260} p={(t - is) / 0.5} />}
    <MGHead x={880} y={1250} r={110} who="rosa" look={[-0.8, -0.6]} brow={t > is ? 'worried' : 'up'} mouth={t > is ? 'o' : 'smile'} bl={BL(T)} /></g>);
}
/* 4 — study: researcher chip; three gym buildings pop; member counter runs to 7,752 */
function RGStudy({ T, t, beats }) {
  const y = b(beats, 0, 0.05), ec = b(beats, 1, 0.45), mb = b(beats, 2, 0.85);
  const n = Math.round(7752 * EO((t - ec) / 1.0));
  return (<g><MGBg kind="dark" T={T} />
    <MGChip x={540} y={140} text="DELLAVIGNA & MALMENDIER · 2006" size={36} pop={(t - y) / 0.25} />
    {t > y + 0.2 && <MGChip x={540} y={230} text="3 US HEALTH CLUBS" size={30} outline pop={(t - y - 0.2) / 0.25} />}
    {[0, 1, 2].map((i) => { const k = BK((t - ec - i * 0.12) / 0.3); return t > ec + i * 0.12 && (<g key={i} transform={`translate(${220 + i * 320} 640) scale(${k})`}>
      <rect x="-130" y="-150" width="260" height="300" fill={['#3f7fbf', R, '#4f9d78'][i]} stroke={K} strokeWidth="8" />
      <rect x="-150" y="-190" width="300" height="60" rx="10" fill={A} stroke={K} strokeWidth="7" />{TX(0, -148, 44, K, 'GYM')}
      {[0, 1].map((r) => [0, 1].map((c) => <rect key={r + '' + c} x={-95 + c * 110} y={-100 + r * 100} width="80" height="70" fill="#ffd98a" stroke={K} strokeWidth="5" opacity={0.6 + 0.4 * ((Math.floor(T * 2) + r + c + i) % 2)} />))}
      <rect x="-35" y="80" width="70" height="70" fill="#2a2633" stroke={K} strokeWidth="5" /></g>); })}
    {t > ec && <MGBigNum x={540} y={1180} text={n.toLocaleString('en-US')} col={A} size={230} label="MEMBERS TRACKED" />}
    {t > mb && [0, 1, 2, 3, 4, 5].map((i) => <MGHead key={i} x={120 + i * 168} y={1760} r={70 * BK((t - mb - i * 0.05) / 0.3)} who={extra(i + 2)} look={[0, -0.8]} brow="flat" mouth="smile" bl={BL(T, i * 0.3)} />)}</g>);
}
/* 5 — result: a month calendar, 4 visits ticked one by one; $70 ÷ 4 → $17 / VISIT big */
function RGResult({ T, t, beats }) {
  const cal = b(beats, 0, 0.05), ft = b(beats, 1, 0.45), mo = b(beats, 2, 0.85), dl = b(beats, 3, 1.25);
  const ticks = t > ft ? Math.min(4, Math.floor((t - ft) / 0.18) + 1) : 0, days = [3, 9, 16, 24];
  return (<g><MGBg kind="navy" T={T} />
    <g transform={`translate(540 520) scale(${BK((t - cal) / 0.3)})`} opacity={t > dl ? 0.35 : 1}>
      <rect x="-420" y="-330" width="840" height="680" rx="26" fill={PAPER} stroke={K} strokeWidth="10" />
      <rect x="-420" y="-330" width="840" height="110" rx="26" fill={R} stroke={K} strokeWidth="10" />{TX(0, -250, 80, '#fff', 'JANUARY')}
      {[...Array(31)].map((_, i) => { const cx = -360 + (i % 7) * 120, cy = -160 + Math.floor(i / 7) * 110, on = days.indexOf(i) > -1 && days.indexOf(i) < ticks;
        return <g key={i}><rect x={cx - 48} y={cy - 40} width="96" height="88" rx="10" fill={on ? GR : '#e6ddca'} stroke={K} strokeWidth="4" />{TX(cx, cy + 22, 44, K, String(i + 1))}{on && <path d={`M${cx - 26} ${cy} l18 20 l34 -40`} stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" />}</g>; })}
    </g>
    {t > mo && <MGChip x={540} y={130} text={`VISITS: ${ticks} (AVG 4.3)`} size={44} pop={(t - mo) / 0.25} />}
    {t > dl && <g transform={`translate(540 640) scale(${BK((t - dl) / 0.3)})`}>{TX(0, -150, 90, '#fff', '$70 ÷ 4.3 =')}{TX(0, 120, 300, A, '$17')}{TX(0, 230, 90, '#fff', 'PER VISIT')}</g>}
    {t > dl && <MGRing cx={540} cy={680} rx={300} ry={220} p={(t - dl - 0.3) / 0.5} />}
    <MGHead x={880} y={1250} r={100} who="rosa" look={[-0.7, -0.7]} brow={t > dl ? 'worried' : 'flat'} mouth={t > dl ? 'o' : 'flat'} bl={BL(T)} /></g>);
}
/* 6 — eighty: 16 of 20 heads light up with 80%; then a $10 ticket pops: PER VISIT WINS; coins drop */
function RGEighty({ T, t, beats }) {
  const p = b(beats, 0, 0.05), sv = b(beats, 1, 0.45), vs = b(beats, 3, 1.25);
  return (<g><MGBg kind="navy" T={T} />
    {TX(540, 300, 230, A, `${Math.round(80 * EO((t - p) / 0.6))}%`)}{TX(540, 370, 44, '#fff', 'BETTER OFF PAYING PER VISIT', 'middle', OS)}
    <g opacity={t > vs ? 0.4 : 1}><MGHeadGrid T={T} on={16 * EO((t - sv) / 0.8)} x0={180} y0={520} dy={200} rows={4} /></g>
    {t > vs && <g transform={`translate(540 860) scale(${BK((t - vs) / 0.3)}) rotate(-6)`}>
      <rect x="-280" y="-150" width="560" height="300" rx="24" fill="#3f7fbf" stroke={K} strokeWidth="10" />
      <circle cx="-280" cy="0" r="40" fill="#151a2c" /><circle cx="280" cy="0" r="40" fill="#151a2c" />
      {TX(0, -20, 80, '#fff', 'PER VISIT')}{TX(0, 110, 160, A, '$10')}</g>}
    {t > vs && [0, 1, 2, 3, 4].map((i) => { const k = (t - vs - i * 0.08) / 0.6; return k > 0 && <g key={i} transform={`translate(${300 + i * 120} ${lp(1040, 1250, EO(k))})`}><ellipse rx="44" ry="44" fill={A} stroke={K} strokeWidth="6" />{TX(0, 20, 56, K, '$')}</g>; })}</g>);
}
/* 7 — name: spotlight on Rosa; thought bubble FUTURE ME: 12 VISITS / MONTH, then a REAL: 4 chip; title on the emphasis */
function RGName({ T, t, beats }) {
  const su = b(beats, 0, 0.05), fp = b(beats, 1, 0.45), wb = b(beats, 2, 0.85), ov = b(beats, 3, 1.25), sc = b(beats, 4, 1.65);
  return (<g><MGBg kind="stage" T={T} />
    <MGSpot x={540} yTop={-40} yBot={1330} wTop={160} wBot={760} a={0.42} />
    {t > fp && t < sc && <MGBubble x={700} y={640} text="FUTURE ME:|12 VISITS A MONTH" size={46} k={(t - fp) / 0.3} />}
    {t > wb && t < sc && <MGChip x={300} y={760} text="REAL: 4" col={R} txt="#fff" size={48} pop={(t - wb) / 0.25} />}
    {t > ov && <MGTitle lines={[['OVERESTIMATING', '#fff', 110], ['SELF-CONTROL', A, 160]]} y={200} a={cl((t - ov) / 0.25)} />}
    <MGPerson x={540} y={1330} s={3.1} who="rosa" look={t > wb ? [-0.6, -0.4] : [0.6, -0.6]} mouth={t > sc ? 'wave' : t > wb ? 'o' : 'grin'} brow={t > wb ? 'worried' : 'up'} bl={BL(T, 0.2)} /></g>);
}
/* 8 — payoff: Rosa on the sofa at night; a ghostly gym-ready "future Rosa" glows beside her with a $70 tag, then fades; the card gathers dust */
function RGPayoff({ T, t, beats }) {
  const g = b(beats, 1, 0.45), tg = b(beats, 2, 0.85), fd = b(beats, 3, 1.25), fu = b(beats, 4, 1.65);
  const ghost = t > g ? cl((t - g) / 0.3) * (t > fd ? 1 - 0.7 * cl((t - fd) / 0.5) : 1) : 0;
  return (<g><MGBg kind="roomNight" T={T} />
    {ghost > 0 && <g opacity={0.55 * ghost}><MGGlow x={760} y={820} r={360} col="#9fd8ff" a={0.5} /><MGPerson x={760} y={1180} s={3} who="rosa" look={[-0.5, -0.3]} mouth="grin" brow="up" bl={0} />
      <g transform="translate(760 590)"><rect x="-160" y="-36" width="320" height="72" rx="36" fill="#fff" stroke={K} strokeWidth="5" />{TX(0, 22, 54, K, 'FUTURE ROSA')}</g></g>}
    {t > tg && <g transform={`translate(${lp(760, 300, EO((t - fd) / 0.5))} 330) scale(${BK((t - tg) / 0.3)}) rotate(8)`}><path d="M-170 -70 L130 -70 L190 0 L130 70 L-170 70 Z" fill={A} stroke={K} strokeWidth="8" /><circle cx="130" cy="0" r="14" fill="#1d2540" />{TX(-30, 36, 100, K, '$70')}</g>}
    {t > fu && <MGChip x={760} y={1250} text="PAID FOR: FUTURE YOU" col={R} txt="#fff" size={40} pop={(t - fu) / 0.25} />}
    <Card x={300} y={980} s={0.9} rot={-8} dust={cl((t - fd) / 0.6)} />
    <MGBust x={300} y={1200} r={120} who="rosa" look={t > g ? [0.8, -0.3] : [0, 0.4]} brow={t > fd ? 'worried' : 'flat'} mouth={t > fu ? 'wave' : 'flat'} sweat={t > fu ? (T * 0.7) % 1 : null} bl={BL(T)} /></g>);
}
/* 9 — end: MONTHLY OR PER VISIT? title; Rosa and Dev on the street; a send arrow flies; dusty gym card pops with UNUSED */
function RGEnd({ T, t, beats }) {
  const sd = b(beats, 2, 0.85), fr = b(beats, 3, 1.25), un = b(beats, 4, 1.65), cd = b(beats, 5, 2.05);
  return (<g><MGBg kind="street" T={T} />
    <MGTitle lines={[['MONTHLY', '#fff', 140], ['OR PER VISIT?', A, 150]]} y={170} a={cl(t / 0.25)} />
    {t > sd && <g transform={`translate(${lp(540, 900, EO((t - sd) / 0.6))} ${lp(560, 420, EO((t - sd) / 0.6))}) rotate(-20) scale(${BK((t - sd) / 0.3)})`}><path d="M-80 0 L80 -60 L30 70 L10 15 Z" fill="#fff" stroke={K} strokeWidth="8" strokeLinejoin="round" /></g>}
    <MGPerson x={360} y={1330} s={2.7} who="rosa" look={[0.7, -0.3]} mouth={t > cd ? 'grin' : 'smile'} brow={t > un ? 'worried' : 'up'} bl={BL(T, 0.2)} />
    <MGPerson x={720} y={1330} s={2.7} who="dev" look={[-0.7, -0.3]} mouth={t > fr ? 'grin' : 'smile'} brow="up" bl={BL(T, 0.6)} />
    {t > un && <Card x={540} y={560} s={BK((t - un) / 0.3)} rot={-6} dust={1} />}
    {t > cd && <MGChip x={540} y={690} text="UNUSED" col={R} txt="#fff" size={46} pop={(t - cd) / 0.25} />}</g>);
}

Object.assign(window, { RGHook, RGPick, RGSnap, RGStudy, RGResult, RGEighty, RGName, RGPayoff, RGEnd });
})();
