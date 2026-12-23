// art.jsx — "How to Get a Song Out of Your Head" (Finn ep. 18, experiment log, with Ivy).
// Beaman, Powell & Rapley 2015 (QJEP; University of Reading release 22 Apr 2015): 98 volunteers heard two catchy pop songs,
// tried not to think of them for three minutes and pressed a key whenever they did; chewing gum reduced how much they
// "heard" the song by one third (finger tapping less effective); explanation: chewing interferes with inner speech.
// Panel 1080x608 only. 8 lines; every panel has >= 2 beat-driven events.
(function () {
const { ACC: A, RED: R, INK: K, CREAM: C, NAVY: N, GREY: G, GREEN: GR, BLUE: BL, clamp: cl, eo: EO, osc: OS, beat: B, lerp: lp, back: BK, hsh } = XL;
const blink = (T, ph = 0) => (((T + ph) % 3.4) > 3.26 ? 1 : 0);
const PINK = '#FF8FB1';

/* music note */
const Note = ({ x, y, s = 1, col = A, rot = 0 }) => (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
  <path d="M10 -40 V18" stroke={K} strokeWidth="9" strokeLinecap="round" /><path d="M10 -40 Q34 -34 36 -14" fill="none" stroke={K} strokeWidth="8" strokeLinecap="round" />
  <ellipse cx="-2" cy="20" rx="17" ry="13" fill={col} stroke={K} strokeWidth="6" transform="rotate(-20 -2 20)" /></g>);
/* notes orbiting a point */
const Orbit = ({ x, y, r = 150, n = 5, T = 0, k = 1, col = A, sp = 0.35 }) => (<g>{[...Array(n)].map((_, i) => { const a = T * sp * Math.PI * 2 + (i / n) * Math.PI * 2;
  return <Note key={i} x={x + Math.cos(a) * r * k} y={y + Math.sin(a) * r * 0.45 * k} s={0.9 * k} col={i % 2 ? col : PINK} rot={10 * Math.sin(a)} />; })}</g>);
/* gum stick / pack */
const Gum = ({ x, y, s = 1, rot = 0 }) => (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
  <rect x="-110" y="-60" width="220" height="120" rx="16" fill={PINK} stroke={K} strokeWidth="7" />
  <rect x="-110" y="-20" width="220" height="40" fill="#fff" stroke={K} strokeWidth="5" /><XLText x={0} y={14} size={30} fill={K} anchor="middle">GUM</XLText></g>);

/* 1 — hook: Finn at breakfast; notes start orbiting his head; a loop arrow; on BREAKFAST the cereal bowl + 8:02 AM chip pop */
function EWHook({ T, t, beats }) {
  const lp1 = B(beats, 1, 0.4), hd = B(beats, 2, 0.8), bf = B(beats, 3, 1.2);
  return (<g><XLBg kind="wall" /><rect x="-10" y="500" width="1100" height="120" fill="#4A352B" stroke={K} strokeWidth="6" />
    <XLChar x={540} y={450} s={0.6} who="finn" mood={t > hd ? 'squint' : 'neutral'} look={[0, -6]} bl={blink(T)} />
    {t > 0.05 && <Orbit x={540} y={250} r={230} n={5} T={T} k={EO((t - 0.05) / 0.4)} />}
    {t > lp1 && <XLPop t={t} at={lp1}><g><path d="M800 140 a60 60 0 1 1 -40 -50" fill="none" stroke={A} strokeWidth="12" strokeLinecap="round" /><path d="M760 70 l4 30 l-30 -6" fill="none" stroke={A} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" /></g></XLPop>}
    {t > hd && <XLPop t={t} at={hd}><XLChip x={250} y={80} text="ON REPEAT" fill={R} size={26} rot={-4} /></XLPop>}
    {t > bf && <XLPop t={t} at={bf}><g><path d="M120 430 h200 q-10 90 -100 90 q-90 0 -100 -90 z" fill={C} stroke={K} strokeWidth="7" />{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={150 + i * 35} cy={425 - (i % 2) * 10} r="14" fill={A} stroke={K} strokeWidth="4" />)}</g></XLPop>}
    {t > bf && <XLPop t={t} at={bf + 0.1}><XLChip x={880} y={470} text="8:02 AM" fill={A} col={K} size={28} /></XLPop>}</g>);
}
/* 2 — louder: a DON'T THINK OF IT sign; Finn presses his ears; a volume bar climbs; on LOUDER a speaker blasts notes */
function EWLouder({ T, t, beats }) {
  const tr = B(beats, 0, 0.05), nt = B(beats, 1, 0.35), ld = B(beats, 3, 1.1);
  const vol = t > ld ? 1 : t > nt ? 0.45 : 0.25;
  return (<g><XLBg kind="wallDark" />
    <XLPop t={t} at={tr}><g><XLCard x={60} y={60} w={330} h={150} rot={-4} /><XLText x={225} y={125} size={30} fill={K} anchor="middle">DON'T THINK</XLText><XLText x={225} y={170} size={30} fill={K} anchor="middle">OF THE SONG</XLText></g></XLPop>
    <XLChar x={300} y={470} s={0.55} who="finn" mood={t > ld ? 'wide' : 'worried'} look={[14, -4]} sweat={t > nt} bl={blink(T)} />
    {t > nt && [-1, 1].map((sd) => <circle key={sd} cx={300 + sd * 62} cy={460} r="26" fill="#F0B27A" stroke={K} strokeWidth="5" />)}
    <g transform="translate(600 120)"><rect width="60" height="380" rx="14" fill={N} stroke={K} strokeWidth="6" />
      <rect x="8" y={372 - 364 * vol} width="44" height={364 * vol} rx="10" fill={vol > 0.9 ? R : A} /></g>
    {t > ld && <XLPop t={t} at={ld}><g><rect x="760" y="150" width="200" height="300" rx="24" fill="#2A3050" stroke={K} strokeWidth="7" /><circle cx="860" cy="250" r="46" fill={K} stroke={G} strokeWidth="8" /><circle cx="860" cy="370" r="60" fill={K} stroke={G} strokeWidth="8" /></g></XLPop>}
    {t > ld && [0, 1, 2, 3].map((i) => { const u = ((t - ld) * 1.4 + i * 0.25) % 1; return <Note key={i} x={lp(860, 1060, u)} y={lp(300, 80 + i * 140, u)} s={lp(0.6, 1.3, u)} col={i % 2 ? A : PINK} />; })}
    {t > ld && <XLPop t={t} at={ld + 0.1}><XLStamp x={860} y={560} text="LOUDER" size={36} rot={-5} /></XLPop>}</g>);
}
/* 3 — snapback: FIGHTING IT crossed out; on JAW a gum pack pops + a jaw chomps; TRY THIS stamp */
function EWSnap({ T, t, beats }) {
  const fi = B(beats, 0, 0.05), ww = B(beats, 1, 0.4), jw = B(beats, 2, 0.75);
  const chomp = t > jw ? Math.abs(OS(T, 0.35)) : 0;
  return (<g><XLBg kind="wall" />
    <XLPop t={t} at={fi}><g><XLCard x={80} y={180} w={400} h={200} /><XLText x={280} y={300} size={44} fill={K} anchor="middle">FIGHTING IT</XLText>
      {t > ww && <line x1="110" y1={lp(300, 300, 1)} x2={lp(110, 450, EO((t - ww) / 0.3))} y2="300" stroke={R} strokeWidth="16" strokeLinecap="round" />}</g></XLPop>
    {t > jw && <XLPop t={t} at={jw}><g>
      <g transform="translate(780 230)"><path d="M-150 -40 Q0 -120 150 -40 L150 0 L-150 0 Z" fill="#F0B27A" stroke={K} strokeWidth="7" />
        <g transform={`translate(0 ${20 + 40 * chomp})`}><path d="M-150 0 L150 0 L150 30 Q0 110 -150 30 Z" fill="#F0B27A" stroke={K} strokeWidth="7" /></g>
        {[-90, -30, 30, 90].map((dx) => <rect key={dx} x={dx - 22} y="-12" width="44" height="22" rx="6" fill="#fff" stroke={K} strokeWidth="4" />)}</g>
      <Gum x={780} y={460} s={0.9} rot={-6} /></g></XLPop>}
    {t > jw && <XLPop t={t} at={jw + 0.2}><XLStamp x={300} y={500} text="TRY THIS" size={40} rot={-5} col={GR} /></XLPop>}</g>);
}
/* 4 — study: names chip; 98 avatars fill a grid; headphones; two song cards pop on SONGS */
function EWStudy({ T, t, beats }) {
  const pp = B(beats, 1, 0.4), hd = B(beats, 2, 0.8), sg = B(beats, 3, 1.15);
  const shown = t > pp ? Math.min(98, Math.floor((t - pp) / 0.006)) : 0;
  return (<g><XLBg kind="wallDark" />
    <XLPop t={t} at={0.05}><XLChip x={540} y={56} text="BEAMAN ET AL. · UNIVERSITY OF READING · 2015" fill={A} col={K} size={20} /></XLPop>
    {[...Array(98)].map((_, i) => i < shown && <circle key={i} cx={70 + (i % 14) * 42} cy={140 + Math.floor(i / 14) * 42} r="16" fill={GR} stroke={K} strokeWidth="3" />)}
    {t > pp && <XLText x={340} y={470} size={60} anchor="middle">{shown} PEOPLE</XLText>}
    {t > hd && <XLPop t={t} at={hd}><g transform="translate(340 560)"><path d="M-80 0 a80 80 0 0 1 160 0" fill="none" stroke={C} strokeWidth="12" /><rect x="-100" y="-10" width="40" height="60" rx="14" fill={A} stroke={K} strokeWidth="5" /><rect x="60" y="-10" width="40" height="60" rx="14" fill={A} stroke={K} strokeWidth="5" /></g></XLPop>}
    {t > sg && [0, 1].map((i) => <XLPop key={i} t={t} at={sg + i * 0.12}><g><XLCard x={720 + i * 40} y={140 + i * 190} w={300} h={150} rot={i ? 4 : -4} /><Note x={790 + i * 40} y={225 + i * 190} s={1.1} col={i ? PINK : A} /><XLText x={910 + i * 40} y={210 + i * 190} size={26} fill={K} anchor="middle">CATCHY</XLText><XLText x={910 + i * 40} y={248 + i * 190} size={26} fill={K} anchor="middle">{`SONG ${i + 1}`}</XLText></g></XLPop>)}</g>);
}
/* 5 — result: bars NO GUM vs GUM; −1/3 stamp on THIRD; gum pack pops */
function EWResult({ T, t, beats }) {
  const ch = B(beats, 0, 0.05), hs = B(beats, 1, 0.4), th = B(beats, 3, 1.1);
  return (<g><XLBg kind="wallDark" />
    <XLBars t={t - hs} title="HOW MUCH THEY 'HEARD' THE SONG" bars={[{ label: ['NO', 'GUM'], v: 0.9, col: G, at: 0 }, { label: ['CHEWING', 'GUM'], v: 0.6, col: PINK, at: 0.2 }]} note="UNIVERSITY OF READING · 2015" />
    <XLPop t={t} at={ch}><Gum x={900} y={130} s={0.6} rot={10} /></XLPop>
    {t > th && <XLPop t={t} at={th}><XLStamp x={820} y={330} text="−⅓" size={70} rot={-8} col={GR} /></XLPop>}</g>);
}
/* 6 — name: Finn's head in profile with a tiny singer (mic) inside; jaw chews; on VOICE the singer's notes get scribbled out */
function EWName({ T, t, beats }) {
  const cj = B(beats, 0, 0.05), iv = B(beats, 1, 0.35), vo = B(beats, 2, 0.7), sn = B(beats, 3, 1.0);
  const chew = t > cj ? Math.abs(OS(T, 0.35)) : 0;
  return (<g><XLBg kind="wall" />
    <g transform="translate(400 300)">
      <path d="M-200 -40 Q-200 -230 0 -230 Q190 -230 200 -60 Q215 0 240 40 Q250 60 220 70 L210 110 Q200 150 150 150 L60 150 L60 260 L-160 260 L-160 120 Q-210 60 -200 -40 Z" fill="#F0B27A" stroke={K} strokeWidth="8" strokeLinejoin="round" />
      <g transform={`translate(0 ${16 * chew})`}><path d="M100 140 Q160 160 210 120" fill="none" stroke={K} strokeWidth="7" strokeLinecap="round" /></g>
      <path d="M-180 -110 Q-190 -250 0 -250 Q170 -250 190 -110 Z" fill={A} stroke={K} strokeWidth="7" /><circle cx="0" cy="-262" r="22" fill="#fff" stroke={K} strokeWidth="6" />
      <circle cx="0" cy="-30" r="110" fill="#E7C6A0" stroke={K} strokeWidth="5" strokeDasharray="14 10" />
      {t > iv && <XLPop t={t} at={iv}><g transform="translate(0 -20)"><circle cx="0" cy="-40" r="26" fill={C} stroke={K} strokeWidth="5" /><path d="M-30 50 Q-30 -10 0 -10 Q30 -10 30 50 Z" fill={R} stroke={K} strokeWidth="5" /><rect x="22" y="-40" width="12" height="40" rx="5" fill={K} /><circle cx="28" cy="-44" r="12" fill={G} stroke={K} strokeWidth="4" /></g></XLPop>}
    </g>
    {t > iv && [0, 1, 2].map((i) => <Note key={i} x={560 + i * 90} y={200 - i * 40 + 10 * OS(T, 0.6, i * 0.3)} s={1} col={i % 2 ? PINK : A} />)}
    {t > vo && <g stroke={R} strokeWidth="14" strokeLinecap="round"><path d={`M530 120 L${lp(530, 800, EO((t - vo) / 0.3))} ${lp(120, 250, EO((t - vo) / 0.3))}`} /><path d={`M800 120 L${lp(800, 530, EO((t - vo - 0.1) / 0.3))} ${lp(120, 250, EO((t - vo - 0.1) / 0.3))}`} /></g>}
    {t > vo && <XLPop t={t} at={vo}><XLStamp x={760} y={420} text="INNER VOICE: JAMMED" size={30} rot={-4} /></XLPop>}
    {t > sn && <XLPop t={t} at={sn}><XLChip x={300} y={60} text="THE SINGER IN YOUR HEAD" fill={A} col={K} size={22} /></XLPop>}</g>);
}
/* 7 — payoff: Finn chews, relieved; the orbiting notes leave him and swirl over to humming Ivy; on SHE'S she goes wide */
function EWPayoff({ T, t, beats }) {
  const gm = B(beats, 0, 0.05), iv = B(beats, 1, 0.35), hm = B(beats, 2, 0.7), sh = B(beats, 3, 1.05);
  const mv = EO((t - hm) / 0.6), cx = lp(270, 810, mv);
  return (<g><XLBg kind="wall" /><rect x="-10" y="500" width="1100" height="120" fill="#4A352B" stroke={K} strokeWidth="6" />
    <XLChar x={270} y={470} s={0.5} who="finn" mood={t > hm ? 'relief' : 'squint'} look={[14, 0]} bl={blink(T)} />
    <XLPop t={t} at={gm}><Gum x={110} y={420} s={0.5} rot={-10} /></XLPop>
    {t > iv && <XLPop t={t} at={iv}><XLChar x={810} y={470} s={0.5} who="ivy" mood={t > sh ? 'wide' : 'smile'} look={[-14, -4]} bl={blink(T, 0.6)} /></XLPop>}
    <Orbit x={cx} y={260} r={170} n={4} T={T} k={1} />
    {t > hm && t < sh && <XLPop t={t} at={hm}><XLBubble x={600} y={60} w={300} lines={['HMM HM HMMM…']} size={26} /></XLPop>}
    {t > sh && <XLPop t={t} at={sh}><XLStamp x={810} y={90} text="NOW STUCK" size={34} rot={-5} /></XLPop>}</g>);
}
/* 8 — end: send plane flies from Finn to Ivy, who is wrapped in a ring of notes; HUMS ALL DAY chip */
function EWEnd({ T, t, beats }) {
  const sd = B(beats, 2, 0.75), fr = B(beats, 3, 1.05), hu = B(beats, 4, 1.4), al = B(beats, 5, 1.75);
  return (<g><XLBg kind="wall" />
    <XLPop t={t} at={0.05}><XLChip x={540} y={60} text="WHAT'S STUCK IN YOUR HEAD?" fill={A} col={K} size={26} /></XLPop>
    <XLChar x={190} y={440} s={0.55} who="finn" mood="smile" bl={blink(T)} />
    {t > sd && <g><circle cx="430" cy="300" r="64" fill={A} stroke={K} strokeWidth="7" /><path d="M398 300 l70 -32 l-18 70 l-14 -24 z" fill="#fff" stroke={K} strokeWidth="5" strokeLinejoin="round" />
      <path d={`M510 300 H${lp(510, 650, EO((t - sd) / 0.5))}`} stroke="#fff" strokeWidth="10" strokeDasharray="22 16" strokeDashoffset={-T * 60} /></g>}
    {t > fr && <XLPop t={t} at={fr}><XLChar x={860} y={440} s={0.55} who="ivy" mood={t > al ? 'squint' : 'smile'} look={[-14, 0]} bl={blink(T, 0.5)} /></XLPop>}
    {t > hu && <Orbit x={860} y={250} r={200} n={6} T={T} k={EO((t - hu) / 0.4)} />}
    {t > al && <XLPop t={t} at={al}><XLChip x={860} y={560} text="HUMS ALL DAY" fill={R} size={26} /></XLPop>}</g>);
}

Object.assign(window, { EWHook, EWLouder, EWSnap, EWStudy, EWResult, EWName, EWPayoff, EWEnd });
})();
