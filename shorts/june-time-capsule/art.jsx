// art.jsx — "Why You Should Save a Boring Day" (June ep. 12, with Theo; ted-MG motion graphics).
// Zhang, Kim, Brooks, Gino & Norton 2014 (Psychological Science, "A 'present' for the future"): 135 college students made time
// capsules at the start of summer (a recent conversation, the last social event they attended, three songs, part of a paper),
// predicted how curious they'd be, and opened them three months later: they had significantly underestimated their curiosity
// and interest. Bars are direction only. June = the viewer's stand-in. Full 1080x1920 frames; captions at y ~1480, faces and
// numbers kept out of y 1370-1600. 8 lines / ~85 words; every scene has >= 2 beat-driven events.
(function () {
const { AMB: A, RED: R, INK: K, clamp: cl, lerp: lp, eo: EO, back: BK, blink: BL, osc, hsh, extra } = MG;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const T2 = (x, y, s, fill, txt, anchor = 'middle', font = "'Bebas Neue', sans-serif") => <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontSize={s} fill={fill}>{txt}</text>;
const OS = "'Oswald', sans-serif", GR = '#4fc27a', PAPER = '#f4efe4', TEAL = '#5bb3b0';

/* icons: sandwich, chat bubble, music note, ticket */
const Sandwich = ({ x, y, s = 1 }) => (<g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-90 20 L0 -70 L90 20 Z" fill="#f0c75a" stroke={K} strokeWidth="7" strokeLinejoin="round" />
  <path d="M-80 18 Q-40 34 0 18 Q40 34 80 18" fill="none" stroke={GR} strokeWidth="12" strokeLinecap="round" /><path d="M-90 30 L90 30 L80 50 L-80 50 Z" fill="#e8b33e" stroke={K} strokeWidth="6" strokeLinejoin="round" /></g>);
const Chat = ({ x, y, s = 1 }) => (<g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-90" y="-60" width="180" height="110" rx="30" fill="#fff" stroke={K} strokeWidth="7" />
  <path d="M-40 48 L-60 85 L-10 50" fill="#fff" stroke={K} strokeWidth="7" strokeLinejoin="round" />{[-40, 0, 40].map((dx) => <circle key={dx} cx={dx} cy="-5" r="11" fill={K} />)}</g>);
const Note = ({ x, y, s = 1, col = A }) => (<g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-10 40 V-70 L60 -85 V25" fill="none" stroke={K} strokeWidth="10" />
  <ellipse cx="-30" cy="42" rx="28" ry="22" fill={col} stroke={K} strokeWidth="6" /><ellipse cx="40" cy="27" rx="28" ry="22" fill={col} stroke={K} strokeWidth="6" /></g>);
const Ticket = ({ x, y, s = 1 }) => (<g transform={`translate(${x} ${y}) scale(${s}) rotate(-10)`}><path d="M-100 -50 H100 V-15 a15 15 0 0 0 0 30 V50 H-100 V15 a15 15 0 0 0 0 -30 Z" fill={R} stroke={K} strokeWidth="7" />
  {T2(0, 16, 46, '#fff', 'EVENT')}</g>);
/* a tin time capsule, centre (x,y); lid opens with o 0..1 */
const Capsule = ({ x, y, s = 1, o = 0, glow = 0, children }) => (<g transform={`translate(${x} ${y}) scale(${s})`}>
  {glow > 0 && <MGGlow x={0} y={-120} r={380} col={A} a={0.55 * glow} />}
  {children}
  <rect x="-170" y="-120" width="340" height="260" rx="26" fill="#6a7bd1" stroke={K} strokeWidth="9" /><rect x="-170" y="-40" width="340" height="30" fill="#4f5fb0" />
  {T2(0, 90, 54, '#fff', 'TIME CAPSULE', 'middle', OS)}
  <g transform={`translate(-185 -120) rotate(${-40 * o})`}><rect x="0" y="-40" width="370" height="50" rx="16" fill="#8b98e0" stroke={K} strokeWidth="9" /></g></g>);
/* curiosity bar */
const Bar = ({ x, h, k, col, lab }) => (<g><rect x={x - 130} y={1220 - h * k} width="260" height={h * k} rx="14" fill={col} stroke={K} strokeWidth="8" />{T2(x, 1300, 48, '#fff', lab, 'middle', OS)}</g>);

/* 1 — hook: June at home at night shrugs; lunch, chat and a looping song pop around her one by one */
function TCHook({ T, t, beats }) {
  const sv = b(beats, 1, 0.4), lu = b(beats, 2, 0.9), ch = b(beats, 3, 1.3), sg = b(beats, 4, 1.7), rp = b(beats, 5, 2.1);
  return (<g><MGBg kind="roomNight" T={T} />
    <MGChip x={540} y={150} text="TUESDAY · 9:40 PM" size={40} pop={t / 0.25} />
    <MGBust x={540} y={880} r={150} who="june" look={[0, -0.3]} mouth="flat" brow={t > sv ? 'up' : 'flat'} bl={BL(T)} />
    {t > sv && <MGChip x={540} y={600} text="SAVE IT? NAH." size={40} outline pop={(t - sv) / 0.25} />}
    {t > lu && <Sandwich x={210} y={440} s={1.5 * BK((t - lu) / 0.3)} />}
    {t > ch && <Chat x={870} y={420} s={1.4 * BK((t - ch) / 0.3)} />}
    {t > sg && <g transform={`rotate(${t > rp ? 12 * osc(T, 0.6) : 0} 880 800)`}><Note x={880} y={800} s={1.4 * BK((t - sg) / 0.3)} /></g>}
    {t > rp && <MGChip x={880} y={970} text="ON REPEAT" size={34} pop={(t - rp) / 0.25} />}</g>);
}
/* 2 — prediction: the three icons drop into a bin; WHO CARES? chip; June shrugs */
function TCPredict({ T, t, beats }) {
  const ns = b(beats, 0, 0.1), cr = b(beats, 2, 0.9), dr = (i) => EO((t - ns - i * 0.2) / 0.5);
  return (<g><MGBg kind="wall" c1="#cfe0d8" c2="#a9c4b8" />
    <path d="M360 1000 L720 1000 L680 1340 L400 1340 Z" fill="#9aa3bf" stroke={K} strokeWidth="9" strokeLinejoin="round" /><rect x="340" y="975" width="400" height="40" rx="12" fill="#7b84a3" stroke={K} strokeWidth="8" />
    <g opacity={1 - cl((t - ns - 0.5) / 0.3)}><Sandwich x={lp(250, 500, dr(0))} y={lp(400, 1000, dr(0))} /></g>
    <g opacity={1 - cl((t - ns - 0.7) / 0.3)}><Chat x={lp(830, 560, dr(1))} y={lp(380, 1000, dr(1))} /></g>
    <g opacity={1 - cl((t - ns - 0.9) / 0.3)}><Note x={lp(540, 540, dr(2))} y={lp(300, 1000, dr(2))} /></g>
    <MGHead x={860} y={700} r={110} who="june" look={[-0.6, 0.4]} mouth="flat" brow={t > cr ? 'up' : 'flat'} bl={BL(T)} />
    {t > cr && <MGChip x={540} y={200} text="WHO CARES?" size={60} pop={(t - cr) / 0.25} />}</g>);
}
/* 3 — snapback: a capsule glows; future June (with a 3 MONTHS chip) leans in, eyes wide; CURIOUS title */
function TCTwist({ T, t, beats }) {
  const fy = b(beats, 1, 0.3), cu = b(beats, 4, 1.4), g = EO((t - cu) / 0.5);
  return (<g><MGBg kind="navy" T={T} />
    <Capsule x={540} y={1120} s={1.1} o={0.5 * g} glow={g} />
    {t > fy && <MGHead x={540} y={600} r={150} who="june" look={[0, 0.8]} mouth={t > cu ? 'o' : 'flat'} brow={t > cu ? 'up' : 'flat'} bl={BL(T)} />}
    {t > fy && <MGChip x={540} y={380} text="FUTURE YOU" size={44} pop={(t - fy) / 0.25} />}
    {t > cu && <MGTitle lines={[['CURIOUS', A, 170]]} y={200} a={cl((t - cu) / 0.2)} />}
    {t > cu && [...Array(6)].map((_, i) => { const a = -Math.PI / 2 + (i - 2.5) * 0.35; return <line key={i} x1={540 + Math.cos(a) * 260} y1={980 + Math.sin(a) * 260} x2={540 + Math.cos(a) * (260 + 120 * g)} y2={980 + Math.sin(a) * (260 + 120 * g)} stroke={A} strokeWidth="14" strokeLinecap="round" />; })}</g>);
}
/* 4 — the study: HARVARD · 2014; 135 students counter; a chat, an event ticket and three notes drop into the capsule */
function TCStudy({ T, t, beats }) {
  const st = b(beats, 1, 0.4), ch = b(beats, 4, 1.6), ev = b(beats, 5, 2.0), sg = b(beats, 6, 2.4), n = Math.round(135 * EO((t - st) / 0.6));
  const drop = (at) => EO((t - at) / 0.5);
  return (<g><MGBg kind="dark" T={T} />
    <MGChip x={540} y={150} text="ZHANG, GINO, NORTON ET AL. · 2014" size={34} pop={t / 0.25} />
    {t > st && <g>{T2(540, 420, 200, A, `${n}`)}{T2(540, 490, 50, '#fff', 'STUDENTS', 'middle', OS)}</g>}
    <Capsule x={540} y={1120} s={1} o={t > ch - 0.3 ? 1 : 0}>
      {t > ch && <Chat x={-100} y={lp(-600, -120, drop(ch))} s={0.6} />}
      {t > ev && <Ticket x={60} y={lp(-600, -110, drop(ev))} s={0.6} />}
      {t > sg && [0, 1, 2].map((i) => <Note key={i} x={-120 + i * 110} y={lp(-650, -150, drop(sg + i * 0.1))} s={0.55} col={[A, R, GR][i]} />)}
    </Capsule>
    {t > sg && <MGChip x={540} y={1330} text="SEALED · SUMMER" size={36} outline pop={(t - sg) / 0.25} />}</g>);
}
/* 5 — the result: 3 MONTHS LATER; PREDICTED curiosity bar short, ACTUAL tall; red ring on ACTUAL */
function TCResult({ T, t, beats }) {
  const tm = b(beats, 0, 0.1), fm = b(beats, 2, 0.8), pr = b(beats, 4, 1.7);
  return (<g><MGBg kind="navy" T={T} />
    <MGChip x={540} y={160} text="3 MONTHS LATER" size={48} pop={(t - tm) / 0.25} />
    {T2(540, 300, 54, '#fff', 'CURIOSITY TO OPEN IT', 'middle', OS)}
    <Bar x={320} h={300} k={EO((t - tm - 0.2) / 0.5)} col="#9aa3bf" lab="PREDICTED" />
    <Bar x={760} h={680} k={EO((t - fm) / 0.6)} col={A} lab="ACTUAL" />
    {t > pr && <MGRing cx={760} cy={880} rx={210} ry={400} p={(t - pr) / 0.5} rot={-4} />}
    {T2(540, 1880, 26, '#9aa3bf', 'ILLUSTRATIVE · DIRECTION ONLY', 'middle', OS)}</g>);
}
/* 6 — the name: spotlight; Theo walks in with an old yellowed envelope; ORDINARY title; FEELS BORING NOW chip */
function TCName({ T, t, beats }) {
  const ud = b(beats, 0, 0.1), bf = b(beats, 1, 0.7), od = b(beats, 2, 1.3), wk = EO((t - ud) / 0.8);
  return (<g><MGBg kind="stage" T={T} />
    <MGSpot x={540} yTop={-40} yBot={1330} wTop={160} wBot={760} a={0.42} />
    {t > od && <MGTitle lines={[['ORDINARY', A, 170], ['NOW', '#fff', 120]]} y={190} a={cl((t - od) / 0.25)} />}
    <MGPerson x={lp(1200, 700, wk)} y={1330} s={3.2} who="theo" walk={wk < 1 ? T * 9 : 0} mouth="smile" brow="up" bl={BL(T, 0.3)} />
    {t > bf && <g transform={`translate(${lp(1200, 700, wk) - 300} 900) rotate(${-6 + 2 * osc(T, 1.4)}) scale(${BK((t - bf) / 0.3)})`}>
      <rect x="-170" y="-110" width="340" height="220" rx="10" fill="#e8d9a8" stroke={K} strokeWidth="8" /><path d="M-170 -110 L0 20 L170 -110" fill="none" stroke={K} strokeWidth="8" />
      {T2(0, 85, 40, '#6e4224', '1987 · A TUESDAY', 'middle', OS)}</g>}
    {t > od && <MGChip x={300} y={640} text="LATER: FASCINATING" col={GR} size={36} pop={(t - od - 0.2) / 0.25} />}</g>);
}
/* 7 — payoff: June writes three lines in a notebook; LUNCH / A CHAT / THE SONG appear one by one */
function TCPayoff({ T, t, beats }) {
  const wr = b(beats, 0, 0.1), L = [b(beats, 3, 1.4), b(beats, 4, 1.8), b(beats, 5, 2.2)];
  return (<g><MGBg kind="roomNight" T={T} />
    <MGBust x={300} y={760} r={130} who="june" look={[0.7, 0.6]} mouth={t > L[2] ? 'smile' : 'flat'} brow="up" bl={BL(T)} />
    <g transform="translate(700 940) rotate(-4)"><rect x="-260" y="-330" width="520" height="660" rx="16" fill={PAPER} stroke={K} strokeWidth="9" />
      {[...Array(8)].map((_, i) => <line key={i} x1="-220" y1={-230 + i * 70} x2="220" y2={-230 + i * 70} stroke="#cfc8bb" strokeWidth="4" />)}
      {['LUNCH: RAMEN', 'A CHAT: MUM, 20 MIN', 'THE SONG: ON REPEAT'].map((s, i) => t > L[i] && <g key={i} opacity={cl((t - L[i]) / 0.2)}>{T2(-210, -170 + i * 140, 38, '#2c2840', s, 'start', OS)}</g>)}
      {T2(0, -260, 40, R, 'DEC 15', 'middle', OS)}</g>
    {t > wr && <g transform={`translate(${960 + 20 * osc(T, 0.4)} ${1180 + 10 * osc(T, 0.2)}) rotate(30)`}><rect x="-14" y="-120" width="28" height="200" rx="8" fill={A} stroke={K} strokeWidth="6" /><path d="M-14 80 L0 120 L14 80 Z" fill="#2c2840" /></g>}
    {t > L[2] && <MGChip x={700} y={220} text="SAVED" col={GR} size={50} pop={(t - L[2]) / 0.25} />}</g>);
}
/* 8 — end: TODAY'S SONG?; notes float; share arrow to a friend with a crossed-out camera; NEVER TAKES PHOTOS */
function TCEnd({ T, t, beats }) {
  const sd = b(beats, 2, 0.8), ph = b(beats, 5, 2.0);
  return (<g><MGBg kind="dark" T={T} />
    <MGTitle lines={[["WHAT'S TODAY'S", '#fff', 110], ['SONG?', A, 200]]} y={220} a={cl(t / 0.25)} />
    {[0, 1, 2].map((i) => <Note key={i} x={200 + i * 340} y={620 + 30 * osc(T, 1.6, i * 0.3)} s={0.7} col={[A, R, GR][i]} />)}
    {t > sd && <path d={`M240 960 H${lp(240, 560, EO((t - sd) / 0.5))}`} stroke="#fff" strokeWidth="14" strokeDasharray="34 22" strokeDashoffset={-T * 80} />}
    {t > sd - 0.2 && <MGHead x={200} y={960} r={80} who="june" look={[1, 0]} mouth="smile" brow="up" bl={BL(T)} />}
    {t > sd + 0.3 && <g><MGHead x={800} y={900} r={95} who={extra(12)} look={[-0.6, 0]} mouth="flat" bl={BL(T, 0.5)} />
      <g transform="translate(800 1180)"><rect x="-90" y="-60" width="180" height="120" rx="18" fill="#3a4160" stroke={K} strokeWidth="7" /><circle r="38" fill="#9aa3bf" stroke={K} strokeWidth="7" />
        {t > ph && <line x1="-110" y1="-80" x2={lp(-110, 110, EO((t - ph) / 0.3))} y2={lp(-80, 80, EO((t - ph) / 0.3))} stroke={R} strokeWidth="16" strokeLinecap="round" />}</g></g>}
    {t > ph && <MGChip x={540} y={1330} text="NEVER TAKES PHOTOS" col={R} txt="#fff" size={40} pop={(t - ph) / 0.25} />}</g>);
}

Object.assign(window, { TCHook, TCPredict, TCTwist, TCStudy, TCResult, TCName, TCPayoff, TCEnd });
})();
