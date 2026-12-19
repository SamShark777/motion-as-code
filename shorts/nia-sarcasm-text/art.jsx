// art.jsx — "Why Your Texts Sound Rude" (Nia ep. 17, with Milo; ted-MG motion graphics).
// Kruger, Epley, Parker & Ng 2005 (JPSP 89(6), "Egocentrism over e-mail"): pairs of students (one experiment: 30 pairs) sent sarcastic or
// serious statements. Senders predicted about 78% would be read correctly; over e-mail 56% were, spoken about 75% (APA Monitor, Feb 2006).
// Milo reads a sincere compliment as sarcasm. Full 1080x1920 frames; captions at y ~1480, faces and numbers kept out of y 1370-1600.
// 8 lines / 71 words; every scene has >= 2 beat-driven events.
(function () {
const { AMB: A, RED: R, INK: K, clamp: cl, lerp: lp, eo: EO, back: BK, blink: BL, osc, extra } = MG;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const T2 = (x, y, s, fill, txt, anchor = 'middle', font = "'Bebas Neue', sans-serif") => <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontSize={s} fill={fill}>{txt}</text>;
const OS = "'Oswald', sans-serif", GR = '#4fc27a', BLU = '#3f7fc4';

/* chat bubble (white = incoming, blue = mine) */
const Bub = ({ x, y, w, text, mine, k = 1, size = 54 }) => k <= 0 ? null : (<g transform={`translate(${x} ${y}) scale(${BK(k)})`}>
  <rect x={-w / 2} y={-55} width={w} height={110} rx="40" fill={mine ? BLU : '#fff'} stroke={K} strokeWidth="7" />{T2(0, 20, size, mine ? '#fff' : K, text, 'middle', OS)}</g>);
/* voice-note bar: play button + waveform (p = how much has played) */
const Voice = ({ x, y, T, p = 0, k = 1 }) => k <= 0 ? null : (<g transform={`translate(${x} ${y}) scale(${BK(k)})`}>
  <rect x="-300" y="-70" width="600" height="140" rx="70" fill={BLU} stroke={K} strokeWidth="8" /><circle cx="-220" cy="0" r="46" fill="#fff" stroke={K} strokeWidth="6" />
  <path d="M-234 -24 L-196 0 L-234 24 Z" fill={BLU} />
  {[...Array(16)].map((_, i) => { const h = 18 + 40 * Math.abs(Math.sin(i * 1.7 + (i / 16 < p ? T * 8 : 0))); return <rect key={i} x={-150 + i * 26} y={-h / 2} width="14" height={h} rx="7" fill={i / 16 < p ? A : '#fff'} />; })}</g>);
/* a coin, flipping (spin = angle) */
const Coin = ({ x, y, r = 230, spin = 0 }) => { const c = Math.cos(spin), front = c >= 0;
  return (<g transform={`translate(${x} ${y}) scale(${Math.max(0.06, Math.abs(c))} 1)`}><circle r={r} fill={front ? A : '#d99a1e'} stroke={K} strokeWidth="12" /><circle r={r * 0.8} fill="none" stroke={K} strokeWidth="6" opacity="0.4" />
    {T2(0, 24, 80, K, front ? 'SINCERE' : 'SARCASTIC')}</g>); };

/* 1 — hook: Nia types (head top-left); the phone pops up with her message; REALLY. gets a red ring */
function STHook({ T, t, beats }) {
  const ty = b(beats, 0, 0.05), ns = b(beats, 1, 0.5), re = b(beats, 2, 1.0);
  return (<g><MGBg kind="wall" c1="#e3c9a8" c2="#b99772" />
    <MGHead x={190} y={230} r={95} who="nia" look={[0.6, 0.6]} mouth="smile" brow="up" bl={BL(T)} />
    {t > ty && t < ns + 0.3 && <MGChip x={420} y={230} text="TYPING…" size={36} outline pop={(t - ty) / 0.25} />}
    <MGPhone x={600} y={820} rot={-4} time="4:12" day="FRIDAY" from="NIA" msg={t > re ? 'Nice slides. Really.' : 'Nice slides.'} k={(t - ns) / 0.35} />
    <Bub x={560} y={1000} w={700} text={t > re ? 'NICE SLIDES. REALLY.' : 'NICE SLIDES.'} k={(t - ns - 0.2) / 0.3} size={60} />
    {t > re && <MGRing cx={760} cy={1000} rx={200} ry={90} p={(t - re) / 0.4} rot={-6} />}
    {t > re + 0.2 && <MGChip x={760} y={330} text="…REALLY?" col={R} txt="#fff" size={46} pop={(t - re - 0.2) / 0.25} />}</g>);
}
/* 2 — prediction: Nia (sincere) with an I MEAN IT! bubble; OBVIOUS chip; a tone dial pointing to NICE */
function STPredict({ T, t, beats }) {
  const tn = b(beats, 1, 0.4), ob = b(beats, 2, 0.8);
  return (<g><MGBg kind="wall" c1="#cfe0d8" c2="#a9c4b8" />
    <MGBubble x={700} y={700} text="I MEAN IT!" k={(t - 0.05) / 0.3} size={56} />
    {t > tn && <g transform={`translate(260 440) scale(${BK((t - tn) / 0.3)})`}><path d="M-170 0 A170 170 0 0 1 170 0" fill="none" stroke="#fff" strokeWidth="40" />
      <path d="M-170 0 A170 170 0 0 1 0 -170" fill="none" stroke={GR} strokeWidth="40" /><line x1="0" y1="0" x2={-120 * Math.cos(0.6 + 0.05 * osc(T, 0.6))} y2={-120 * Math.sin(0.6)} stroke={K} strokeWidth="14" strokeLinecap="round" />
      {T2(0, 70, 50, K, 'TONE: NICE', 'middle', OS)}</g>}
    {t > ob && <MGChip x={760} y={250} text="OBVIOUS, RIGHT?" size={46} pop={(t - ob) / 0.25} />}
    <MGBust x={540} y={1150} r={140} who="nia" look={[0.3, -0.4]} mouth="grin" brow="up" bl={BL(T)} /></g>);
}
/* 3 — snapback: a big coin flips SINCERE / SARCASTIC; TEXT TONE chip; COIN FLIP title on FLIP */
function STTwist({ T, t, beats }) {
  const tt = b(beats, 1, 0.4), fl = b(beats, 3, 1.2);
  return (<g><MGBg kind="navy" T={T} />
    <Coin x={540} y={760} spin={T * 7} />
    {t > tt && <MGChip x={540} y={1150} text="TONE OVER TEXT" size={46} outline pop={(t - tt) / 0.25} />}
    {t > fl && <MGTitle lines={[['A COIN', '#fff', 140], ['FLIP', A, 200]]} y={170} a={cl((t - fl) / 0.2)} />}
    {t > fl && <MGArrows x={540} y={760} t={t - fl} n={6} from={620} to={300} />}</g>);
}
/* 4 — the study: KRUGER, EPLEY, PARKER & NG; two student pairs; SARCASTIC / SERIOUS chips fly between them */
function STStudy({ T, t, beats }) {
  const pr = b(beats, 1, 0.4), sc = b(beats, 2, 0.9), se = b(beats, 3, 1.3), ln = b(beats, 4, 1.7);
  return (<g><MGBg kind="dark" T={T} />
    <MGChip x={540} y={150} text="KRUGER, EPLEY, PARKER & NG · 2005" size={34} pop={t / 0.25} />
    {t > pr && [0, 1].map((i) => <g key={i} transform={`translate(0 ${i * 430})`}>
      <MGHead x={200} y={520} r={95} who={extra(2 + i * 3)} look={[0.8, 0]} mouth="smile" bl={BL(T, i)} />
      <MGHead x={880} y={520} r={95} who={extra(5 + i * 4)} look={[-0.8, 0]} mouth={t > ln ? 'o' : 'flat'} brow={t > ln ? 'up' : 'flat'} bl={BL(T, i + 0.5)} /></g>)}
    {t > sc && <MGChip x={lp(300, 540, EO((t - sc) / 0.5))} y={520} text="SARCASTIC" col={R} txt="#fff" size={44} pop={(t - sc) / 0.25} />}
    {t > se && <MGChip x={lp(300, 540, EO((t - se) / 0.5))} y={950} text="SERIOUS" col={GR} size={44} pop={(t - se) / 0.25} />}
    {t > ln && <MGChip x={540} y={1250} text="WHICH ONE WAS IT?" size={40} outline pop={(t - ln) / 0.25} />}</g>);
}
/* bar chart helper */
const Bar = ({ x, h, col, label, val, k }) => (<g><rect x={x - 120} y={1250 - h * k} width="240" height={h * k} rx="10" fill={col} stroke={K} strokeWidth="8" />
  {k > 0.05 && T2(x, 1230 - h * k, 130, '#fff', `${Math.round(val * k)}%`)}{T2(x, 1320, 36, '#fff', label, 'middle', OS)}</g>);
/* 5 — the result: EXPECTED 78% bar, then EMAIL 56% bar; a dashed COIN FLIP line at 50% */
function STResult({ T, t, beats }) {
  const sb = b(beats, 0, 0.05), ex = b(beats, 1, 0.4), em = b(beats, 3, 1.3), n = b(beats, 4, 1.6);
  return (<g><MGBg kind="navy" T={T} />
    {t > sb && <MGHead x={190} y={260} r={80} who="nia" look={[0.6, 0.4]} mouth="smile" brow="up" bl={BL(T)} />}
    <line x1="140" y1="1250" x2="940" y2="1250" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
    {t > ex && <Bar x={280} h={780} col={A} label="SENDERS EXPECTED" val={78} k={EO((t - ex) / 0.6)} />}
    {t > em && <Bar x={800} h={560} col={R} label="READ RIGHT: EMAIL" val={56} k={EO((t - em) / 0.6)} />}
    {t > n && <g><line x1="140" y1={1250 - 500} x2="940" y2={1250 - 500} stroke="#fff" strokeWidth="6" strokeDasharray="22 16" opacity="0.8" />
      <MGChip x={540} y={800} text="50% = CHANCE" size={30} outline pop={(t - n) / 0.25} /></g>}</g>);
}
/* 6 — out loud: a mic + OUT LOUD 75% badge; the text bubble's waveform drops off on DROPS */
function STName({ T, t, beats }) {
  const ol = b(beats, 0, 0.05), sf = b(beats, 1, 0.4), dr = b(beats, 2, 0.9), fall = Math.max(0, t - dr);
  return (<g><MGBg kind="stage" T={T} />
    <MGMic x={260} y={1300} />
    {t > ol && <MGChip x={260} y={300} text="OUT LOUD" size={46} pop={(t - ol) / 0.25} />}
    {t > sf && <g>{T2(260, 560, 200, A, '75%')}</g>}
    <Bub x={760} y={620} w={420} text="NICE SLIDES." k={(t - sf) / 0.3} size={50} />
    {t > sf && [...Array(9)].map((_, i) => <rect key={i} x={590 + i * 40} y={700 + fall * fall * (500 + i * 70)} width="20" height={30 + 30 * Math.abs(Math.sin(i * 1.4 + T * 6))} rx="10" fill={A} opacity={1 - cl(fall / 1.2)} />)}
    {t > dr && <MGChip x={760} y={430} text="TEXT DROPS THE VOICE" col={R} txt="#fff" size={36} pop={(t - dr) / 0.25} />}</g>);
}
/* 7 — payoff: Nia sends a voice note; it plays; Milo grins */
function STPayoff({ T, t, beats }) {
  const sn = b(beats, 1, 0.3), vn = b(beats, 2, 0.6), gr = b(beats, 3, 1.0);
  return (<g><MGBg kind="wall" c1="#e3c9a8" c2="#b99772" />
    <MGHead x={880} y={250} r={85} who="nia" look={[-0.6, 0.4]} mouth={t > sn ? 'wave' : 'smile'} brow="up" bl={BL(T)} />
    {t > sn && <MGChip x={600} y={250} text="VOICE NOTE ▸" size={40} pop={(t - sn) / 0.25} />}
    <Voice x={540} y={560} T={T} p={cl((t - vn) / 1.2)} k={(t - vn) / 0.3} />
    {t > gr && <MGBubble x={540} y={830} text="'NICE SLIDES. REALLY!'" k={(t - gr) / 0.3} size={42} />}
    <MGBust x={540} y={1120} r={140} who="milo" look={[0, -0.6]} mouth={t > gr ? 'grin' : 'wave'} brow={t > gr ? 'up' : 'worried'} blush={t > gr ? 1 : 0} bl={BL(T, 0.3)} /></g>);
}
/* 8 — end: MISREAD ONE? title; Milo sends this along a dashed line to a friend whose 'OK.' looks angry */
function STEnd({ T, t, beats }) {
  const sd = b(beats, 1, 0.4), fr = b(beats, 2, 0.7), an = b(beats, 4, 1.3);
  return (<g><MGBg kind="dark" />
    <MGTitle lines={[['MISREAD', '#fff', 150], ['ONE?', A, 200]]} y={200} a={cl(t / 0.25)} />
    <MGHead x={220} y={900} r={95} who="milo" look={[1, 0]} mouth="smile" brow="up" bl={BL(T)} />
    {t > sd && <path d={`M340 900 H${lp(340, 620, EO((t - sd) / 0.5))}`} stroke="#fff" strokeWidth="14" strokeDasharray="34 22" strokeDashoffset={-T * 80} />}
    {t > an && <MGGlow x={850} y={1150} r={200} col={R} a={0.5} />}
    {t > fr && <g><MGHead x={850} y={900} r={105} who={extra(9)} look={[-0.4, 0.5]} mouth="smile" bl={BL(T, 0.5)} /><Bub x={850} y={1150} w={220} text="OK." k={(t - fr) / 0.3} size={60} /></g>}
    {t > an && <g><MGChip x={850} y={680} text="SOUNDS ANGRY" col={R} txt="#fff" size={40} pop={(t - an) / 0.25} /></g>}</g>);
}

Object.assign(window, { STHook, STPredict, STTwist, STStudy, STResult, STName, STPayoff, STEnd });
})();
