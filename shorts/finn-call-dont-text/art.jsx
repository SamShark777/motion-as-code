// art.jsx — "Calling Is Less Awkward Than You Think" (Finn ep. 12, experiment log; Gus as the old friend).
// Kumar & Epley 2021 (JEP: General, online 2020, "It's surprisingly nice to hear you"): ~200 people predicted how reconnecting
// with an old friend by email vs phone would feel, then were randomly assigned to do it; about two in three (67%) preferred
// email, expecting a call to be more awkward; callers formed a significantly stronger bond and did not feel more awkward.
// Bars are direction only. Panel 1080x608 only; 9 lines / ~81 words; >= 2 beat-driven events per panel.
(function () {
const { ACC: A, RED: R, INK: K, CREAM: C, NAVY: N, GREY: G, GREEN: GR, BLUE: BL, clamp: cl, eo: EO, osc: OS, beat: B, lerp: lp } = XL;
const blink = (T, ph = 0) => (((T + ph) % 3.4) > 3.26 ? 1 : 0);

/* round call button */
const CallBtn = ({ x, y, r = 70, col = GR }) => (<g><circle cx={x} cy={y} r={r} fill={col} stroke={K} strokeWidth="7" />
  <path transform={`translate(${x} ${y}) scale(${r / 70 * 4}) translate(-12 -12)`} d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" fill="#fff" stroke={K} strokeWidth="0.9" strokeLinejoin="round" /></g>);
/* envelope icon */
const Env = ({ x, y, s = 1, col = C }) => (<g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-70" y="-46" width="140" height="92" rx="8" fill={col} stroke={K} strokeWidth="6" />
  <path d="M-70 -46 L0 10 L70 -46" fill="none" stroke={K} strokeWidth="6" strokeLinejoin="round" /></g>);
/* sound waves to the right of (x,y) */
const Waves = ({ x, y, T, k = 1, dir = 1 }) => <g opacity={k}>{[0, 1, 2].map((i) => <path key={i} d={`M${x + dir * (30 + i * 34)} ${y - 40 - i * 18} q${dir * 30} ${40 + i * 18} 0 ${80 + i * 36}`} fill="none" stroke={A} strokeWidth="9" strokeLinecap="round" opacity={0.4 + 0.6 * ((OS(T, 0.8, -i * 0.25) + 1) / 2)} />)}</g>;
/* a pair of bars on a card (direction only) */
function Pair({ x, title, a, bb, t, at, col2 = GR }) {
  const k = EO((t - at) / 0.6);
  return (<g><XLCard x={x} y={50} w={440} h={500} /><XLText x={x + 220} y={110} size={36} fill={K} anchor="middle">{title}</XLText>
    <path d={`M${x + 50} 140 V440 H${x + 400}`} fill="none" stroke={K} strokeWidth="6" strokeLinecap="round" />
    {k > 0 && <g><rect x={x + 90} y={440 - 280 * a * k} width="110" height={280 * a * k} fill={G} stroke={K} strokeWidth="6" />
      <rect x={x + 250} y={440 - 280 * bb * k} width="110" height={280 * bb * k} fill={col2} stroke={K} strokeWidth="6" /></g>}
    <Env x={x + 145} y={495} s={0.42} /><CallBtn x={x + 305} y={495} r={30} /></g>);
}

/* 1 — hook: the chat with Gus, last seen a year ago; a draft types itself, then gets deleted; DRAFT #4 stamp */
function CTHook({ T, t, beats }) {
  const yr = B(beats, 2, 0.8), tx = B(beats, 4, 1.6), ft = B(beats, 5, 2.0);
  const draft = 'HEY MAN, LONG TIME…', n = t > ft ? Math.max(0, draft.length - Math.floor((t - ft) * 30)) : Math.max(0, Math.min(draft.length, Math.floor((t - tx) * 26)));
  return (<g><XLChat name="GUS" status={t > yr ? 'LAST CHAT: 1 YEAR AGO' : ''} input={t > tx ? draft.slice(0, n) + (OS(T, 0.5) > 0 ? '|' : '') : null}>
    <XLFade t={t} at={0.1}><XLBubble x={190} y={150} w={360} lines={['HAPPY NEW YEAR!!']} size={28} /></XLFade>
    <XLFade t={t} at={0.2}><XLBubble x={570} y={250} w={300} lines={['U TOO MAN']} mine size={28} /></XLFade>
    <XLPop t={t} at={yr}><XLChip x={540} y={400} text="365 DAYS OF SILENCE" fill={N} size={24} /></XLPop></XLChat>
    <XLPop t={t} at={ft}><XLStamp x={300} y={330} text="DRAFT #4" size={40} rot={-6} /></XLPop></g>);
}
/* 2 — prediction: Finn stares at the call button; the CRINGE battery fills red on AWKWARD; he sweats */
function CTPredict({ T, t, beats }) {
  const cl1 = B(beats, 0, 0.1), aw = B(beats, 3, 1.1), lv = lp(0.15, 0.95, EO((t - aw) / 0.6));
  return (<g><XLBg kind="room" />
    <XLChar x={420} y={420} s={0.62} who="finn" mood={t > aw ? 'worried' : 'neutral'} look={[14, 6]} sweat={t > aw} bl={blink(T)} />
    <XLPop t={t} at={cl1}><CallBtn x={720} y={420} r={66 + (t > aw ? 4 * OS(T, 0.2) : 0)} /></XLPop>
    <XLPop t={t} at={cl1 + 0.3}><g><XLBattery x={680} y={80} w={300} h={130} level={t > aw ? lv : 0.15} col={t > aw ? R : GR} /><XLText x={830} y={250} size={28} fill={C} anchor="middle">CRINGE LEVEL</XLText></g></XLPop>
    <XLPop t={t} at={aw}><XLChip x={420} y={70} text="AWKWARD!" size={34} rot={-4} /></XLPop></g>);
}
/* 3 — snapback: WRONG stamp slams; the cringe battery drains; Finn wide-eyed */
function CTTwist({ T, t, beats }) {
  const tg = B(beats, 0, 0.05), wr = B(beats, 1, 0.5), k = EO((t - wr) / 0.6);
  return (<g><XLBg kind="wallDark" />
    <XLChar x={250} y={420} s={0.6} who="finn" mood={t > wr ? 'wide' : 'worried'} look={[14, -8]} bl={blink(T, 0.3)} />
    <XLPop t={t} at={tg}><XLCard x={540} y={60} w={440} h={110} fill={C} /></XLPop>
    {t > tg && <XLText x={760} y={132} size={36} fill={K} anchor="middle">"CALLS = CRINGE"</XLText>}
    <XLBattery x={600} y={250} w={320} h={140} level={lp(0.95, 0.2, k)} col={t > wr + 0.3 ? GR : R} />
    <XLPop t={t} at={wr}><XLStamp x={760} y={115} text="WRONG" size={72} rot={-8} /></XLPop>
    <XLPop t={t} at={wr + 0.3}><XLChip x={760} y={480} text="YOUR GUESS IS OFF" fill={A} col={K} size={28} /></XLPop></g>);
}
/* 4 — the study: CASE FILE; 200 dots fill; then the dots split to EMAIL or PHONE */
function CTStudy({ T, t, beats }) {
  const pp = B(beats, 1, 0.4), of = B(beats, 3, 1.4), em = B(beats, 4, 1.8), ph = B(beats, 5, 2.1), shown = Math.floor(cl((t - pp) / 0.8) * 200);
  return (<g><XLBg kind="wallDark" /><XLCard x={60} y={40} w={960} h={530} />
    <XLText x={90} y={95} size={28} fill={R}>CASE FILE · KUMAR & EPLEY</XLText><XLText x={990} y={95} size={22} fill={K} anchor="end">JEP: GENERAL</XLText>
    {[...Array(200)].map((_, i) => { if (i >= shown) return null; const cx = 110 + (i % 20) * 26, cy = 140 + Math.floor(i / 20) * 34, side = t > ph ? (i % 2 ? 1 : -1) : 0;
      return <circle key={i} cx={cx + (t > em ? side * 10 : 0)} cy={cy} r="10" fill={t > ph ? (i % 2 ? GR : G) : '#C9CEDF'} stroke={K} strokeWidth="2.5" />; })}
    <XLFade t={t} at={pp + 0.8}><XLText x={350} y={530} size={28} fill={K} anchor="middle">200 PEOPLE · ONE OLD FRIEND EACH</XLText></XLFade>
    <XLPop t={t} at={of}><XLChip x={820} y={180} text="OLD FRIEND" fill={N} size={26} /></XLPop>
    <XLPop t={t} at={em}><Env x={740} y={360} s={0.9} /></XLPop>
    <XLPop t={t} at={ph}><CallBtn x={910} y={360} r={60} /></XLPop></g>);
}
/* 5 — the guess: three avatars; two raise envelopes, one a phone; 2 IN 3 chip */
function CTGuess({ T, t, beats }) {
  const tt = B(beats, 0, 0.1), em = B(beats, 2, 0.9);
  return (<g><XLBg kind="wall" />
    {[0, 1, 2].map((i) => <g key={i}><XLPop t={t} at={tt + i * 0.15}><XLAvatar x={230 + i * 310} y={380} r={90} /></XLPop>
      <XLPop t={t} at={em + i * 0.12}>{i < 2 ? <Env x={230 + i * 310} y={190} s={0.9} /> : <CallBtn x={230 + i * 310} y={190} r={58} />}</XLPop></g>)}
    {t > em && <path d="M110 520 H690" stroke={A} strokeWidth="12" strokeLinecap="round" opacity={EO((t - em) / 0.4)} />}
    <XLPop t={t} at={em + 0.3}><XLChip x={400} y={570} text="2 IN 3 PICKED EMAIL" fill={A} col={K} size={28} /></XLPop>
    <XLPop t={t} at={em + 0.5}><XLChip x={850} y={570} text="TOO AWKWARD" fill={R} size={24} rot={3} /></XLPop></g>);
}
/* 6 — the result: BOND (phone taller) then AWKWARD (equal) */
function CTResult({ T, t, beats }) {
  const bd = B(beats, 2, 0.8), aw = B(beats, 3, 1.3);
  return (<g><XLBg kind="wallDark" />
    <Pair x={60} title="BOND" a={0.45} bb={0.85} t={t} at={bd} />
    <XLFade t={t} at={aw - 0.1}><Pair x={580} title="AWKWARD" a={0.4} bb={0.4} t={t} at={aw} /></XLFade>
    <XLPop t={t} at={aw + 0.4}><XLStamp x={800} y={300} text="NO MORE" size={36} rot={-5} col={R} /></XLPop>
    <XLFade t={t} at={bd}><XLText x={1040} y={596} size={16} fill="#C9CEDF" anchor="end">ILLUSTRATIVE · DIRECTION ONLY</XLText></XLFade></g>);
}
/* 7 — the effect: Finn's thought cloud holds a giant spiky phone; it pops into a small friendly one with sound waves on VOICE */
function CTName({ T, t, beats }) {
  const ov = B(beats, 0, 0.1), vo = B(beats, 2, 0.9), k = EO((t - vo) / 0.5);
  return (<g><XLBg kind="room" />
    <XLChar x={230} y={440} s={0.55} who="finn" mood={t > vo ? 'relief' : 'worried'} look={[14, -14]} bl={blink(T)} />
    <circle cx="420" cy="330" r="14" fill="#fff" stroke={K} strokeWidth="5" /><circle cx="460" cy="290" r="20" fill="#fff" stroke={K} strokeWidth="5" />
    <XLPop t={t} at={ov}><ellipse cx="740" cy="260" rx="280" ry="200" fill="#fff" stroke={K} strokeWidth="7" /></XLPop>
    {t > ov && <g transform={`translate(740 260) scale(${lp(1.3, 0.75, k)})`}>
      {t < vo && [...Array(10)].map((_, i) => { const a = i / 10 * Math.PI * 2; return <path key={i} d={`M${Math.cos(a) * 110} ${Math.sin(a) * 110} L${Math.cos(a + 0.3) * 150} ${Math.sin(a + 0.3) * 150} L${Math.cos(a + 0.6) * 110} ${Math.sin(a + 0.6) * 110}`} fill={R} stroke={K} strokeWidth="4" />; })}
      <CallBtn x={0} y={0} r={100} col={t > vo ? GR : R} /></g>}
    {t > vo && <Waves x={820} y={260} T={T} k={k} />}
    <XLPop t={t} at={vo}><XLChip x={740} y={540} text="JUST A VOICE" fill={A} col={K} size={28} /></XLPop></g>);
}
/* 8 — payoff: the call connects; Gus pops up on the right grinning; DUDE! FINALLY! bubble; Finn relieved */
function CTPayoff({ T, t, beats }) {
  const hc = B(beats, 1, 0.4), gp = B(beats, 2, 0.9), fn = B(beats, 4, 1.7);
  return (<g><XLBg kind="wall" />
    <XLChar x={220} y={440} s={0.58} who="finn" mood={t > fn ? 'relief' : 'worried'} look={[14, -4]} bl={blink(T)} />
    <XLPhone x={540} y={300} w={210} h={380} lit={t > hc}>
      {t > hc && <g><XLText x={89} y={60} size={22} fill={N} anchor="middle">{t > gp ? 'CONNECTED' : 'CALLING…'}</XLText>
        <XLText x={89} y={110} size={30} fill={K} anchor="middle">GUS</XLText>
        <XLText x={89} y={300} size={34} fill={GR} anchor="middle">{t > gp ? `0:0${Math.min(9, Math.floor(t - gp))}` : ''}</XLText></g>}</XLPhone>
    {t > hc && t < gp && <Waves x={640} y={250} T={T} />}
    <XLPop t={t} at={gp}><XLChar x={870} y={440} s={0.55} who="gus" mood="smile" look={[-14, -4]} bl={blink(T, 0.5)} /></XLPop>
    <XLPop t={t} at={fn}><XLBubble x={680} y={30} w={360} lines={['DUDE!', 'FINALLY!']} size={34} /></XLPop></g>);
}
/* 9 — end: WHO'D YOU CALL?; paper plane to the friend buried in chat bubbles; ONLY TEXTS stamp */
function CTEnd({ T, t, beats }) {
  const sh = B(beats, 1, 0.6), tx = B(beats, 4, 1.8);
  return (<g><XLBg kind="wall" />
    <XLCard x={60} y={110} w={360} h={330} /><XLText x={240} y={200} size={40} fill={K} anchor="middle">WHO'D YOU</XLText><XLText x={240} y={250} size={40} fill={K} anchor="middle">CALL?</XLText>
    <CallBtn x={240} y={350} r={52} />
    {t > sh && <g><path d={`M450 300 H${lp(450, 640, EO((t - sh) / 0.5))}`} stroke="#fff" strokeWidth="10" strokeDasharray="26 18" strokeDashoffset={-T * 60} />
      <path d="M640 270 L680 300 L640 330" stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" /></g>}
    <XLPop t={t} at={sh + 0.3}><g><XLCard x={710} y={90} w={300} h={420} />
      <g transform="translate(860 200)"><circle r="62" fill="#C9CEDF" stroke={K} strokeWidth="6" /><circle cy="-14" r="24" fill={G} /><path d="M-40 42 Q0 0 40 42" fill={G} /></g>
      {[0, 1, 2].map((i) => <rect key={i} x={i % 2 ? 790 : 740} y={300 + i * 60} width="200" height="44" rx="22" fill={i % 2 ? BL : '#fff'} stroke={K} strokeWidth="5" />)}</g></XLPop>
    <XLPop t={t} at={tx}><XLStamp x={860} y={560} text="ONLY TEXTS" size={30} rot={-5} /></XLPop></g>);
}

Object.assign(window, { CTHook, CTPredict, CTTwist, CTStudy, CTGuess, CTResult, CTName, CTPayoff, CTEnd });
})();
