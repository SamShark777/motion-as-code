// art.jsx — "Scrolling Old Photos at Midnight Isn't Wasting Time" (Theo ep. 16, with Milo; ted-MG motion graphics, pattern: test).
// Wildschut, Sedikides, Arndt & Routledge 2006 (JPSP, "Nostalgia: Content, triggers, functions"): nostalgic memories mostly feature
// the self with close others; nostalgia raised social bonding and positive self-regard; low mood and loneliness trigger it.
// No numbers on screen. Full 1080×1920 frames with tedmg-kit.jsx; captions at y ≈ 1480 — faces and labels stay out of y 1370–1590.
(function () {
const { AMB: A, RED: R, INK: K, clamp: cl, lerp: lp, sm: SM, eo: EO, back: BK, blink: BL, osc, hsh, extra } = MG;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const BB = "'Bebas Neue', sans-serif", OS = "'Oswald', sans-serif";
const THEO_TOP = '#4f9d78', SKIN_T = '#e9d2b8', MSG = '#3f7fbf';

/* an old photo: cream frame, a sunny little scene with 2–3 smiling faces; k = pop 0..1 */
function Polaroid({ x, y, rot = 0, k = 1, seed = 1, s = 1 }) {
  if (k <= 0) return null;
  const n = 2 + (seed % 2), sky = ['#f6c27a', '#9fd0e8', '#f3a58f', '#b9d98a'][seed % 4];
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${BK(k) * s})`}>
    <rect x="-110" y="-120" width="220" height="250" rx="8" fill="#f8f1e2" stroke={K} strokeWidth="7" />
    <rect x="-92" y="-102" width="184" height="170" fill={sky} />
    <circle cx="60" cy="-70" r="18" fill="#fff3c4" opacity="0.9" />
    <rect x="-92" y="30" width="184" height="38" fill="#7fb06a" />
    {[...Array(n)].map((_, i) => <MGHead key={i} x={-92 + (i + 1) * 184 / (n + 1)} y={10} r={30} who={extra(seed * 3 + i)} mouth="grin" brow="up" bl={0} />)}
  </g>);
}
/* a phone held low, its screen a scrolling grid of photo tiles */
function ScrollPhone({ x, y, T, rot = -8, speed = 60 }) {
  const off = (T * speed) % 120;
  return (<g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x="-115" y="-195" width="230" height="390" rx="34" fill="#18161d" stroke={K} strokeWidth="8" />
    <clipPath id="tnScr"><rect x="-98" y="-172" width="196" height="344" rx="20" /></clipPath>
    <g clipPath="url(#tnScr)"><rect x="-98" y="-172" width="196" height="344" fill="#1c2244" />
      {[...Array(12)].map((_, i) => <rect key={i} x={-92 + (i % 2) * 96} y={-172 - off + Math.floor(i / 2) * 120} width="88" height="112" rx="8" fill={['#f6c27a', '#9fd0e8', '#f3a58f', '#b9d98a', '#d9b3f0'][(i + 2) % 5]} />)}</g>
  </g>);
}
function Card({ x, y, w, h, col = '#232a44', edge = A, k = 1, children }) {
  if (k <= 0) return null;
  return (<g transform={`translate(${x} ${y}) scale(${BK(k)})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx="30" fill={col} stroke={edge} strokeWidth="10" />{children}</g>);
}
function Cloud({ x, y, k = 1, T = 0, rain = true }) {
  if (k <= 0) return null;
  return (<g transform={`translate(${x} ${lp(y - 120, y, EO(k))})`} opacity={cl(k * 2)}>
    {rain && [...Array(5)].map((_, i) => { const yy = ((T * 260 + i * 37) % 110); return <line key={i} x1={-80 + i * 40} y1={40 + yy} x2={-90 + i * 40} y2={70 + yy} stroke="#8fd0f2" strokeWidth="7" strokeLinecap="round" />; })}
    <path d="M-120 40 Q-150 -10 -100 -30 Q-90 -90 -20 -80 Q20 -120 70 -80 Q140 -80 130 -20 Q170 20 120 40 Z" fill="#8a8fa0" stroke={K} strokeWidth="7" strokeLinejoin="round" />
  </g>);
}
function Heart({ x, y, k = 1, s = 1 }) {
  if (k <= 0) return null;
  return <path transform={`translate(${x} ${y}) scale(${BK(k) * s})`} d="M0 30 C-60 -10 -50 -60 -18 -60 C-6 -60 0 -50 0 -42 C0 -50 6 -60 18 -60 C50 -60 60 -10 0 30 Z" fill={R} stroke={K} strokeWidth="6" strokeLinejoin="round" />;
}

/* 1 — hook: midnight, Theo lit by his phone; Milo peeks in; old photos float up out of the screen */
function TNMidnight({ T, t, beats }) {
  const c1 = b(beats, 1, 0.6), c2 = b(beats, 2, 1.2), c3 = b(beats, 3, 1.9);
  const peek = EO((t - c1) / 0.4);
  return (<g><MGBg kind="roomNight" />
    <MGHead x={lp(-90, 95, peek)} y={640} r={78} who="milo" look={[1, 0.3]} brow="up" mouth="o" bl={BL(T, 0.7)} />
    <MGGlow x={600} y={1080} r={420} col="#9fc4ff" a={0.45 + 0.05 * osc(T, 1.3)} />
    <MGBust x={620} y={760} r={160} who="theo" look={[0, 0.8]} brow="up" mouth="smile" bl={BL(T)} />
    <ScrollPhone x={600} y={1160} T={T} speed={t < c2 ? 90 : 20} />
    {[[290, 470, -10], [560, 390, 4], [840, 480, 12]].map(([x, y, r], i) => { const k = EO((t - c2 - i * 0.12) / 0.45);
      return k > 0 ? <g key={i}><Polaroid x={lp(600, x, k)} y={lp(1100, y, k) + osc(T, 2.2, i * 0.3) * 8} rot={r * k} k={k} seed={i + 1} s={0.8} /></g> : null; })}
    <MGChip x={540} y={140} text="12:00 AM" size={46} pop={t / 0.25} />
    {t > c3 && <MGChip x={540} y={232} text="AGAIN." size={36} col={R} txt="#fff" pop={(t - c3) / 0.25} />}</g>);
}
/* 2 — the test: pause icon, A = lonelier (rain cloud) vs B = it helps (photo + heart) */
function TNPick({ T, t, beats }) {
  const c1 = b(beats, 1, 0.5), c2 = b(beats, 2, 1.0), c4 = b(beats, 4, 2.0);
  return (<g><MGBg kind="navy" />
    <g transform={`translate(540 230) scale(${BK((t - c1) / 0.3) * (1 + 0.05 * osc(T, 0.8))})`}><rect x="-70" y="-80" width="48" height="160" rx="12" fill="#fff" /><rect x="22" y="-80" width="48" height="160" rx="12" fill="#fff" /></g>
    <Card x={280} y={780} w={420} h={600} edge="#8a8fa0" k={(t - c2 + 0.15) / 0.3}>
      <text x="-160" y="-210" fontFamily={BB} fontSize="90" fill="#8a8fa0">A</text>
      <Cloud x={0} y={-170} k={1} T={T} />
      <MGHead x={0} y={20} r={100} who="theo" look={[0, 0.5]} brow="worried" mouth="frown" bl={BL(T)} />
      <text x="0" y="230" textAnchor="middle" fontFamily={BB} fontSize="84" fill="#fff">LONELIER</text></Card>
    <Card x={800} y={780} w={420} h={600} edge={A} k={(t - c4 + 0.15) / 0.3}>
      <text x="-160" y="-210" fontFamily={BB} fontSize="90" fill={A}>B</text>
      <Polaroid x={-60} y={-150} rot={-8} k={1} seed={2} s={0.55} />
      <Heart x={90} y={-150} k={1} s={0.9} />
      <MGHead x={0} y={20} r={100} who="theo" look={[0, -0.3]} brow="up" mouth="smile" bl={BL(T, 0.4)} />
      <text x="0" y="230" textAnchor="middle" fontFamily={BB} fontSize="84" fill="#fff">IT HELPS</text></Card>
    {t > c2 && <text x="540" y="800" textAnchor="middle" fontFamily={BB} fontSize="80" fill={A}>OR</text>}
    <MGChip x={540} y={1250} text="PAUSE & PICK" size={46} pop={(t - c1) / 0.25} />
    {t < c2 + 0.2 && <g opacity={1 - SM(c2 - 0.1, c2 + 0.2, t)}><MGBust x={540} y={700} r={150} who="milo" look={[0, 0.6]} brow="worried" mouth="wave" bl={BL(T, 0.3)} />
      <MGGlow x={540} y={1000} r={260} col="#9fc4ff" a={0.4} /><ScrollPhone x={540} y={1060} T={T} rot={4} /></g>}
    {t < c2 && <MGChip x={540} y={300} text="YOU TOO?" size={50} pop={t / 0.25} />}</g>);
}
/* 3 — snapback: card A gets crossed out; lines shoot from Theo to the people in his photos */
function TNConnects({ T, t, beats }) {
  const c2 = b(beats, 2, 0.9), c4 = b(beats, 4, 1.8), x = SM(c2, c2 + 0.3, t), k = SM(c4 - 0.15, c4 + 0.35, t);
  const P = [[170, 600], [910, 600], [130, 980], [950, 980], [540, 1250]];
  return (<g><MGBg kind="wall" c1="#3f5a6a" c2="#1d2a36" />
    <MGGlow x={540} y={860} r={560} col={A} a={0.35 * k} />
    {P.map(([px, py], i) => { const kk = SM(c4 - 0.1 + i * 0.07, c4 + 0.3 + i * 0.07, t); return kk > 0 ? <line key={'l' + i} x1={540} y1={860} x2={lp(540, px, kk)} y2={lp(860, py, kk)} stroke={A} strokeWidth="12" strokeLinecap="round" strokeDasharray="4 26" /> : null; })}
    {P.map(([px, py], i) => { const kk = (t - c4 - 0.15 - i * 0.07) / 0.3; return kk > 0 ? <g key={'h' + i} transform={`translate(${px} ${py}) scale(${BK(kk)}) translate(${-px} ${-py})`}><circle cx={px} cy={py} r="92" fill="#f8f1e2" stroke={K} strokeWidth="7" /><MGHead x={px} y={py} r={70} who={extra(i + 4)} mouth="grin" brow="up" bl={BL(T, i * 0.4)} /></g> : null; })}
    <MGBust x={540} y={860} r={165} who="theo" look={[0, -0.3]} brow="up" mouth={k > 0.5 ? 'grin' : 'o'} bl={BL(T)} />
    <g transform={`translate(540 ${lp(330, 250, x)}) scale(${BK(t / 0.3) * lp(1, 0.6, x)})`} opacity={1 - 0.3 * x}>
      <rect x="-280" y="-90" width="560" height="180" rx="30" fill="#232a44" stroke="#8a8fa0" strokeWidth="10" />
      <text x="0" y="36" textAnchor="middle" fontFamily={BB} fontSize="96" fill="#fff">A · LONELIER</text>
      {x > 0 && <g stroke={R} strokeWidth="18" strokeLinecap="round"><line x1="-240" y1="-70" x2={lp(-240, 240, x)} y2={lp(-70, 70, x)} /><line x1="240" y1="-70" x2={lp(240, -240, x)} y2={lp(-70, 70, x)} /></g>}</g></g>);
}
/* 4 — the study: a paper card, highlight on "content", then a memory card full of people gets ringed */
function TNStudy({ T, t, beats }) {
  const c1 = b(beats, 1, 0.6), c3 = b(beats, 3, 1.6), hl = SM(c1, c1 + 0.5, t);
  return (<g><MGBg kind="navy" />
    <MGChip x={540} y={150} text="SOUTHAMPTON STUDY · 2006" size={40} pop={t / 0.25} />
    <g transform={`translate(520 ${lp(1300, 700, EO((t - 0.05) / 0.5))}) rotate(-3)`}>
      <rect x="-330" y="-360" width="660" height="720" rx="18" fill="#f4efe4" stroke={K} strokeWidth="8" />
      <text x="0" y="-250" textAnchor="middle" fontFamily={BB} fontSize="96" fill={K}>NOSTALGIA:</text>
      <rect x="-290" y="-200" width={580 * hl} height="70" fill={A} opacity="0.7" />
      <text x="0" y="-145" textAnchor="middle" fontFamily={BB} fontSize="48" fill={R}>CONTENT, TRIGGERS, FUNCTIONS</text>
      {[...Array(7)].map((_, i) => <rect key={i} x="-270" y={-80 + i * 44} width={540 - hsh(i + 3) * 160} height="18" rx="9" fill="#c9c0ae" />)}
      <text x="0" y="300" textAnchor="middle" fontFamily={OS} fontWeight="700" fontSize="30" fill="#6b6457">J. PERSONALITY & SOCIAL PSYCHOLOGY</text></g>
    {t > c3 - 0.2 && <g transform={`translate(790 1170) rotate(6) scale(${BK((t - c3 + 0.2) / 0.3)})`}>
      <rect x="-230" y="-120" width="460" height="240" rx="24" fill="#fff6dd" stroke={K} strokeWidth="8" />
      {[0, 1, 2].map((i) => <MGHead key={i} x={-130 + i * 130} y={-10} r={56} who={i === 1 ? 'theo' : extra(i + 7)} mouth="grin" brow="up" bl={0} />)}
      <Heart x={0} y={88} k={(t - c3) / 0.3} s={0.5} /></g>}
    {t > c3 + 0.2 && <MGRing cx={790} cy={1170} rx={290} ry={170} p={(t - c3 - 0.2) / 0.4} />}</g>);
}
/* 5 — effect: the people in Theo's memory drift closer; SELF-REGARD ↑ pops and he grins */
function TNCloser({ T, t, beats }) {
  const c1 = b(beats, 1, 0.5), c2 = b(beats, 2, 1.1), c3 = b(beats, 3, 1.8);
  const d = lp(440, 260, SM(c2 - 0.2, c2 + 0.5, t)), up = SM(c3 - 0.1, c3 + 0.3, t);
  const ang = [-160, -20, 160, 20].map((a) => a * Math.PI / 180);
  return (<g><MGBg kind="wall" c1="#6a4a3a" c2="#2a1b20" />
    <MGGlow x={540} y={880} r={lp(300, 620, SM(c1 - 0.1, c1 + 0.6, t))} col="#ffcf73" a={0.4} />
    {ang.map((a, i) => <g key={i}><MGHead x={540 + Math.cos(a) * d * 1.05} y={880 + Math.sin(a) * d * 0.9 + osc(T, 2, i * 0.25) * 6} r={78} who={extra(i + 1)} mouth="smile" brow="up" look={[-Math.cos(a), 0]} bl={BL(T, i * 0.5)} /></g>)}
    <MGBust x={540} y={880} r={150} who="theo" look={[0, -0.2]} brow="up" mouth={up > 0.5 ? 'grin' : 'smile'} blush={up} bl={BL(T)} />
    {t > c2 - 0.1 && <MGChip x={540} y={300} text="CLOSER TO OTHERS" size={42} col="#fff" pop={(t - c2 + 0.1) / 0.25} />}
    {t > c3 - 0.1 && <MGChip x={540} y={410} text="FEEL BETTER ABOUT YOURSELF ↑" size={40} pop={(t - c3 + 0.1) / 0.25} />}</g>);
}
/* 6 — trigger: Milo alone at night, a rain cloud drops in, then his old photos fly in as backup */
function TNLonely({ T, t, beats }) {
  const c1 = b(beats, 1, 0.5), c2 = b(beats, 2, 1.0), c4 = b(beats, 4, 1.9), back = SM(c4 - 0.1, c4 + 0.6, t);
  const P = [[200, 560, -12, -300, 300], [880, 560, 10, 1380, 300], [180, 1150, 8, -300, 1300], [900, 1150, -9, 1380, 1300]];
  return (<g><MGBg kind="roomNight" dim={0.35 * (1 - back)} />
    {t > c2 && <MGGlow x={540} y={880} r={500 * SM(c2, c2 + 0.4, t)} col={A} a={0.3 + 0.1 * osc(T, 0.6)} />}
    <MGBust x={540} y={900} r={150} who="milo" look={t > c2 ? [0, -0.6] : [0, 0.7]} brow={t > c4 ? 'up' : 'worried'} mouth={t > c4 ? 'smile' : t > c2 ? 'o' : 'wave'} bl={BL(T)} />
    <Cloud x={540} y={560} k={SM(c1 - 0.2, c1 + 0.3, t) * (1 - back)} T={T} />
    {t > c1 - 0.1 && t < c4 && <MGChip x={540} y={170} text="LONELY" size={44} col="#8a8fa0" txt="#fff" pop={(t - c1 + 0.1) / 0.25} />}
    {P.map(([x, y, r, fx, fy], i) => { const k = EO((t - c4 - i * 0.1) / 0.45); return k > 0 ? <Polaroid key={i} x={lp(fx, x, k)} y={lp(fy, y, k) + osc(T, 2.4, i * 0.2) * 7} rot={r} k={1} seed={i + 5} s={0.85} /> : null; })}
    {t > c4 && <MGChip x={540} y={170} text="BACKUP ARRIVING" size={44} pop={(t - c4) / 0.25} />}</g>);
}
/* 7 — payoff: Theo pins the photos up, then texts an old student; the reply lands; Milo grins in the doorway */
function TNTexts({ T, t, beats }) {
  const c2 = b(beats, 2, 1.0), c5 = b(beats, 5, 2.4);
  return (<g><MGBg kind="roomNight" />
    <MGGlow x={540} y={700} r={700} col="#ffcf73" a={0.25 * SM(c2, c2 + 1, t)} />
    <path d="M40 250 Q540 340 1040 250" stroke={K} strokeWidth="5" fill="none" opacity={SM(0, 0.3, t)} />
    {[0, 1, 2, 3, 4].map((i) => { const k = (t - c2 - i * 0.15) / 0.3; const x = 140 + i * 200; return k > 0 ? <Polaroid key={i} x={x} y={300 + Math.sin(i / 4 * Math.PI) * 50} rot={(i % 2 ? 6 : -6) + osc(T, 3, i * 0.2) * 2} k={k} seed={i + 2} s={0.62} /> : null; })}
    <MGPerson x={360} y={1330} s={3.1} who="theo" look={[1, 0]} brow="up" mouth={t > c5 + 0.6 ? 'grin' : 'smile'} bl={BL(T)} />
    <g transform="translate(470 1010) rotate(-6)"><rect x="-55" y="-95" width="110" height="190" rx="18" fill="#18161d" stroke={K} strokeWidth="7" /><rect x="-44" y="-80" width="88" height="160" rx="10" fill={t > c5 ? '#9fc4ff' : '#1c2244'} /></g>
    {t > c5 - 0.1 && <g transform={`translate(760 620) scale(${BK((t - c5 + 0.1) / 0.3)})`}><rect x="-250" y="-60" width="500" height="120" rx="40" fill={MSG} stroke={K} strokeWidth="6" />
      <text x="0" y="18" textAnchor="middle" fontFamily={OS} fontWeight="700" fontSize="44" fill="#fff">REMEMBER ROOM 12?</text></g>}
    {t > c5 + 0.5 && <g transform={`translate(740 780) scale(${BK((t - c5 - 0.5) / 0.3)})`}><rect x="-210" y="-60" width="420" height="120" rx="40" fill="#f4efe4" stroke={K} strokeWidth="6" />
      <text x="0" y="18" textAnchor="middle" fontFamily={OS} fontWeight="700" fontSize="46" fill="#1a1720">MR. THEO!!</text></g>}
    <MGHead x={lp(1180, 960, EO((t - c2) / 0.4))} y={1000} r={72} who="milo" look={[-1, 0]} brow="up" mouth={t > c5 + 0.6 ? 'grin' : 'smile'} bl={BL(T, 0.5)} /></g>);
}
/* 8 — end: A or B; the ring lands on B; a paper plane flies off to "the friend" */
function TNEnd({ T, t, beats }) {
  const c1 = b(beats, 1, 0.5), c3 = b(beats, 3, 1.4), fly = EO((t - c1 - 0.2) / 0.8);
  return (<g><MGBg kind="wall" c1="#3f5a6a" c2="#1d2a36" />
    <MGChip x={540} y={170} text="A OR B?" size={48} pop={t / 0.25} />
    <Card x={290} y={700} w={420} h={540} edge="#8a8fa0" k={(t - 0.1) / 0.3}>
      <Cloud x={0} y={-140} k={1} T={T} />
      <MGHead x={0} y={40} r={95} who="theo" look={[0, 0.5]} brow="worried" mouth="frown" bl={BL(T)} />
      <text x="0" y="220" textAnchor="middle" fontFamily={BB} fontSize="64" fill="#fff">A · LONELIER</text></Card>
    <Card x={790} y={700} w={420} h={540} edge={A} k={(t - 0.25) / 0.3}>
      <Polaroid x={0} y={-140} rot={-6} k={1} seed={3} s={0.5} />
      <MGHead x={0} y={40} r={95} who="theo" look={[0, -0.3]} brow="up" mouth="grin" bl={BL(T, 0.4)} />
      <text x="0" y="220" textAnchor="middle" fontFamily={BB} fontSize="64" fill="#fff">B · IT HELPS</text></Card>
    {t > c1 && <MGRing cx={790} cy={700} rx={250} ry={310} p={(t - c1) / 0.4} rot={0} />}
    {fly > 0 && fly < 1 && <path transform={`translate(${lp(790, 300, fly)} ${lp(1000, 1180, fly) - Math.sin(fly * Math.PI) * 160}) rotate(${lp(-20, 20, fly)})`} d="M-50 0 L50 -30 L10 30 L0 8 Z" fill="#fff" stroke={K} strokeWidth="5" strokeLinejoin="round" />}
    {t > c3 - 0.2 && <g transform={`translate(260 1200) scale(${BK((t - c3 + 0.2) / 0.3)})`}><MGHead x={0} y={0} r={90} who="milo" look={[0.6, -0.4]} brow="up" mouth="o" bl={BL(T, 0.2)} />
      <MGChip x={0} y={-150} text="12:00 AM" size={34} pop={1} /></g>}</g>);
}

Object.assign(window, { TNMidnight, TNPick, TNConnects, TNStudy, TNCloser, TNLonely, TNTexts, TNEnd });
})();
