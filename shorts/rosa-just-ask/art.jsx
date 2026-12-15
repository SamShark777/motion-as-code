// art.jsx — "How Many Would Say Yes? Pause and Guess" (Rosa ep. 11, with Milo; ted-MG motion graphics; pattern: test).
// Flynn & Lake 2008 (JPSP 95(1):128-143, "If you need help, just ask"): people asking strangers for small favours
// overestimated by about 50% how many people they'd have to ask (first three studies: underestimated compliance by as much
// as 50%); Study 6: help seekers neglect the social cost of saying "no". Bars show only that 1.5 : 1 ratio. Rosa = the viewer's
// stand-in. Full 1080x1920 frames; captions at y ~1480, faces and numbers kept out of y 1370-1600. 8 lines / ~81 words;
// every scene has >= 2 beat-driven events.
(function () {
const { AMB: A, RED: R, INK: K, clamp: cl, lerp: lp, eo: EO, back: BK, blink: BL, osc, hsh, extra } = MG;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const T2 = (x, y, s, fill, txt, anchor = 'middle', font = "'Bebas Neue', sans-serif") => <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontSize={s} fill={fill}>{txt}</text>;
const OS = "'Oswald', sans-serif", GR = '#4fc27a', PAPER = '#f4efe4';

/* a leaning pile of n paper sheets, bottom centre (x,y) */
const Pile = ({ x, y, n, T = 0 }) => <g>{[...Array(Math.max(0, Math.floor(n)))].map((_, i) => <rect key={i} x={x - 120 + (hsh(i) - 0.5) * 30} y={y - 22 - i * 20} width="240" height="22" rx="4" fill={i % 3 ? PAPER : '#e6dcc8'} stroke={K} strokeWidth="5" transform={`rotate(${(hsh(i + 3) - 0.5) * 8 + osc(T, 3, i * 0.1) * 0.6} ${x} ${y - i * 20})`} />)}</g>;
/* desk */
const Desk = ({ y = 1180 }) => (<g><rect x="-20" y={y} width="1120" height="40" fill="#8c6b4f" stroke={K} strokeWidth="8" /><rect x="-20" y={y + 40} width="1120" height="900" fill="#5e4636" /></g>);
/* a green tick in a circle */
const Tick = ({ x, y, r = 50, k = 1 }) => (k <= 0 ? null : <g transform={`translate(${x} ${y}) scale(${BK(k)})`}><circle r={r} fill={GR} stroke={K} strokeWidth="7" /><path d={`M${-r * 0.45} 0 L${-r * 0.1} ${r * 0.35} L${r * 0.5} ${-r * 0.35}`} stroke="#fff" strokeWidth={r * 0.22} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>);
/* a big heavy "NO" weight */
const NoWeight = ({ x, y, s = 1 }) => (<g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-150 0 L-110 -200 L110 -200 L150 0 Z" fill="#3a4160" stroke={K} strokeWidth="9" strokeLinejoin="round" />
  <path d="M-50 -200 Q-50 -270 0 -270 Q50 -270 50 -200" fill="none" stroke={K} strokeWidth="18" />{T2(0, -50, 150, '#fff', 'NO')}</g>);

/* 1 — hook: Rosa at her desk, paper piles grow; Milo appears at the next desk; 'I'll manage' bubble on ASK */
function JAHook({ T, t, beats }) {
  const dr = b(beats, 0, 0.1), mr = b(beats, 2, 0.9), ask = b(beats, 4, 1.7);
  return (<g><MGBg kind="room" T={T} />
    <MGChip x={540} y={150} text="TUESDAY · 4:40 PM" size={40} pop={t / 0.25} />
    {t > mr && <g><MGPerson x={880} y={1180} s={3.0} who="milo" mouth="smile" brow="flat" look={[-0.4, 0]} bl={BL(T, 0.5)} />
      <MGChip x={880} y={560} text="MILO · RIGHT THERE" size={32} pop={(t - mr) / 0.25} /></g>}
    <MGBust x={380} y={830} r={150} who="rosa" look={t > mr ? [0.7, 0] : [0, 0.4]} mouth={t > ask ? 'wave' : 'flat'} brow="worried" sweat={t > dr + 0.6 ? (T % 1.2) : null} bl={BL(T)} />
    <Desk y={1190} />
    <Pile x={170} y={1190} n={lp(3, 11, EO((t - dr) / 1.2))} T={T} /><Pile x={560} y={1190} n={lp(2, 8, EO((t - dr - 0.3) / 1.2))} T={T} />
    {t > ask && <MGBubble x={360} y={520} text="I'LL MANAGE…" k={(t - ask) / 0.3} size={46} />}</g>);
}
/* 2 — the test: PAUSE AND GUESS; a row of strangers with ? marks fills in; five green ticks pop on FIVE */
function JAGuess({ T, t, beats }) {
  const hm = b(beats, 1, 0.5), fv = b(beats, 3, 1.4);
  return (<g><MGBg kind="navy" T={T} />
    <MGTitle lines={[['PAUSE AND', '#fff', 120], ['GUESS', A, 180]]} y={200} a={cl(t / 0.25)} />
    {[...Array(15)].map((_, i) => { const k = EO((t - hm - i * 0.05) / 0.3); if (k <= 0) return null; const x = 160 + (i % 5) * 190, y = 700 + Math.floor(i / 5) * 200;
      return (<g key={i} opacity={k}><MGHead x={x} y={y} r={62} who={extra(i + 3)} look={[0, 0.2]} mouth="flat" bl={BL(T, i * 0.3)} />
        {t < fv && T2(x + 60, y - 50, 60, A, '?')}</g>); })}
    {t > fv && [0, 1, 2, 3, 4].map((i) => <Tick key={i} x={160 + i * 190} y={1250} r={55} k={(t - fv - i * 0.12) / 0.3} />)}
    {t > fv && <MGChip x={540} y={1340} text="5 YESES" col={GR} size={40} pop={(t - fv) / 0.25} />}</g>);
}
/* 3 — snapback: TOO HIGH; a guess gauge needle swings down; Rosa's 'o' */
function JATwist({ T, t, beats }) {
  const yg = b(beats, 1, 0.4), th = b(beats, 2, 0.8), k = EO((t - th) / 0.6), ang = lp(-20, -150, k);
  return (<g><MGBg kind="dark" T={T} />
    <MGChip x={540} y={190} text="YOUR GUESS" size={48} pop={(t - yg) / 0.25} />
    <g transform="translate(540 820)"><path d="M-330 0 A330 330 0 0 1 330 0" fill="none" stroke="#3a4160" strokeWidth="60" />
      <path d="M-330 0 A330 330 0 0 1 -165 -286" fill="none" stroke={GR} strokeWidth="60" /><path d="M165 -286 A330 330 0 0 1 330 0" fill="none" stroke={R} strokeWidth="60" />
      <line x1="0" y1="0" x2={300 * Math.cos(ang * Math.PI / 180)} y2={300 * Math.sin(ang * Math.PI / 180)} stroke="#fff" strokeWidth="18" strokeLinecap="round" /><circle r="34" fill="#fff" stroke={K} strokeWidth="8" />
      {T2(-260, 80, 50, GR, 'FEWER', 'middle', OS)}{T2(260, 80, 50, R, 'MORE', 'middle', OS)}</g>
    {t > th && <MGTitle lines={[['TOO HIGH', A, 180]]} y={430} a={cl((t - th) / 0.2)} />}
    <MGHead x={540} y={1180} r={110} who="rosa" look={[0, -0.6]} mouth={t > th ? 'o' : 'flat'} brow={t > th ? 'up' : 'worried'} bl={BL(T)} /></g>);
}
/* 4 — the study: FLYNN & LAKE · 2008; a clipboard asker faces a line of strangers; HOW MANY? bubble on NEED */
function JAStudy({ T, t, beats }) {
  const pa = b(beats, 1, 0.4), sf = b(beats, 2, 0.9), nd = b(beats, 4, 1.9);
  return (<g><MGBg kind="street" T={T} />
    <MGChip x={540} y={160} text="FLYNN & LAKE · 2008" size={44} pop={t / 0.25} />
    {t > pa && <g><MGPerson x={210} y={1260} s={3.2} who={extra(21)} mouth="smile" brow="up" look={[0.6, 0]} bl={BL(T)} />
      <g transform={`translate(330 960) rotate(${-8 + 3 * osc(T, 1.5)})`}><rect x="-60" y="-80" width="120" height="160" rx="10" fill={PAPER} stroke={K} strokeWidth="7" /><rect x="-30" y="-95" width="60" height="26" rx="6" fill="#9aa3bf" stroke={K} strokeWidth="5" />
        {[0, 1, 2].map((i) => <line key={i} x1="-36" y1={-30 + i * 36} x2="36" y2={-30 + i * 36} stroke={K} strokeWidth="6" />)}</g></g>}
    {t > sf && [0, 1, 2, 3].map((i) => { const k = EO((t - sf - i * 0.12) / 0.4); return k > 0 && <MGPerson key={i} x={lp(1200, 520 + i * 150, k)} y={1250 + (i % 2) * 20} s={2.4} who={extra(i + 8)} walk={k < 1 ? T * 9 : 0} look={[-0.6, 0]} bl={BL(T, i * 0.4)} />; })}
    {t > nd && <MGBubble x={210} y={620} text="HOW MANY|WILL I NEED?" k={(t - nd) / 0.3} size={46} />}
    {t > sf && <MGChip x={760} y={1340} text="STRANGERS · SMALL FAVOURS" size={30} outline pop={(t - sf) / 0.25} />}</g>);
}
/* 5 — the result: PREDICTED bar 1.5x the ACTUAL bar; 50% counts up */
function JAResult({ T, t, beats }) {
  const ov = b(beats, 0, 0.1), fy = b(beats, 2, 0.9), v = Math.round(50 * EO((t - fy) / 0.6));
  const bar = (x, h, col, lab, k) => (<g><rect x={x - 130} y={1250 - h * k} width="260" height={h * k} rx="14" fill={col} stroke={K} strokeWidth="8" />{T2(x, 1320, 48, '#fff', lab, 'middle', OS)}</g>);
  return (<g><MGBg kind="navy" T={T} />
    <MGChip x={540} y={160} text="PEOPLE THEY'D HAVE TO ASK" size={38} pop={t / 0.25} />
    {bar(320, 600, R, 'PREDICTED', EO((t - ov) / 0.6))}
    {bar(760, 400, GR, 'ACTUAL', EO((t - ov - 0.3) / 0.6))}
    {t > fy && <g>{T2(540, 480, 220, A, `+${v}%`)}<path d="M320 600 Q540 440 760 800" fill="none" stroke="#fff" strokeWidth="8" strokeDasharray="20 14" /></g>}
    {t > fy + 0.4 && <MGChip x={540} y={560} text="OVERESTIMATED" col={A} size={40} pop={(t - fy - 0.4) / 0.25} />}</g>);
}
/* 6 — the name: spotlight; a stranger tries to lift a huge NO weight and sweats; AWKWARD chip */
function JAName({ T, t, beats }) {
  const fg = b(beats, 0, 0.1), sn = b(beats, 2, 0.8), aw = b(beats, 3, 1.3), lift = t > aw ? 10 * Math.abs(osc(T, 0.3)) : 0;
  return (<g><MGBg kind="stage" T={T} />
    <MGSpot x={540} yTop={-40} yBot={1300} wTop={160} wBot={760} a={0.42} />
    <MGTitle lines={[['SAYING NO', '#fff', 150], ['IS HARD TOO', A, 120]]} y={190} a={cl((t - fg) / 0.25)} />
    <MGBust x={540} y={760} r={130} who={extra(14)} look={[0, 0.6]} mouth={t > aw ? 'wave' : 'flat'} brow={t > aw ? 'worried' : 'flat'} sweat={t > aw ? (T % 1.2) : null} bl={BL(T)} />
    {t > sn && <g transform={`translate(0 ${lp(-900, 0, EO((t - sn) / 0.35)) - lift})`}><NoWeight x={540} y={1300} s={1.1} /></g>}
    {t > aw && <MGChip x={820} y={560} text="AWKWARD" col={R} txt="#fff" size={44} pop={(t - aw) / 0.25} />}</g>);
}
/* 7 — payoff: Rosa asks; Milo says YES! before she finishes; half the pile moves to his desk */
function JAPayoff({ T, t, beats }) {
  const am = b(beats, 1, 0.4), ys = b(beats, 2, 0.9), sn = b(beats, 4, 1.8), mv = EO((t - ys) / 0.8);
  return (<g><MGBg kind="room" T={T} />
    <MGBust x={290} y={860} r={130} who="rosa" look={[0.8, 0]} mouth={t > ys ? 'grin' : 'flat'} brow={t > ys ? 'up' : 'worried'} bl={BL(T)} />
    <MGBust x={800} y={860} r={130} who="milo" look={[-0.8, 0]} mouth={t > ys ? 'grin' : 'smile'} brow="up" bl={BL(T, 0.4)} />
    <Desk y={1200} />
    <Pile x={lp(290, 220, mv)} y={1200} n={lp(10, 5, mv)} T={T} />{t > ys && <Pile x={820} y={1200} n={lp(0, 5, mv)} T={T} />}
    {t > am && <MGBubble x={300} y={560} text="COULD YOU—" k={(t - am) / 0.3} size={50} />}
    {t > ys && <MGBubble x={800} y={520} text="YES!" k={(t - ys) / 0.25} size={80} />}
    {t > sn && <MGChip x={540} y={200} text="DIDN'T EVEN FINISH" size={44} pop={(t - sn) / 0.25} />}</g>);
}
/* 8 — end: WHAT DID YOU GUESS?; share arrow to a friend behind a mountain of paper; NEVER ASKS FOR HELP */
function JAEnd({ T, t, beats }) {
  const sd = b(beats, 2, 0.9), hp = b(beats, 5, 2.2);
  return (<g><MGBg kind="dark" T={T} />
    <MGTitle lines={[['WHAT DID', '#fff', 130], ['YOU GUESS?', A, 150]]} y={220} a={cl(t / 0.25)} />
    {t > sd && <path d={`M240 900 H${lp(240, 560, EO((t - sd) / 0.5))}`} stroke="#fff" strokeWidth="14" strokeDasharray="34 22" strokeDashoffset={-T * 80} />}
    {t > sd - 0.2 && <MGHead x={200} y={900} r={80} who="rosa" look={[1, 0]} mouth="smile" brow="up" bl={BL(T)} />}
    {t > sd + 0.3 && <g><MGHead x={800} y={760} r={90} who={extra(17)} look={[-0.4, 0.3]} mouth="wave" brow="worried" bl={BL(T, 0.5)} />
      <Pile x={800} y={1230} n={16} T={T} /></g>}
    {t > hp && <MGChip x={540} y={1330} text="NEVER ASKS FOR HELP" col={R} txt="#fff" size={40} pop={(t - hp) / 0.25} />}</g>);
}

Object.assign(window, { JAHook, JAGuess, JATwist, JAStudy, JAResult, JAName, JAPayoff, JAEnd });
})();
