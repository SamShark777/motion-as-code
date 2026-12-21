// art.jsx — "Why You Hear Your Name Across a Loud Room" (Ivy ep. 18, experiment log, with Gus).
// Moray 1959 (QJEP 11(1)): participants shadowed a message in one ear; when their own name was played in the ignored ear, 4 of 12
// (33%) noticed. Wood & Cowan 1995 (JEP:LMC 21, 255-260) replicated: ~35% (Röer & Cowan 2021, PMC8908911; Conway, Cowan & Bunting 2001).
// Panel 1080x608 only. 8 lines; every panel has >= 2 beat-driven events.
(function () {
const { ACC: A, RED: R, INK: K, CREAM: C, NAVY: N, GREY: G, GREEN: GR, BLUE: BL, clamp: cl, eo: EO, osc: OS, beat: B, lerp: lp, back: BK, hsh } = XL;
const blink = (T, ph = 0) => (((T + ph) % 3.4) > 3.26 ? 1 : 0);

/* grey noise bubble with scribble */
const Noise = ({ x, y, w = 150, a = 1, T = 0, i = 0 }) => (<g opacity={a} transform={`translate(${x} ${y + 6 * OS(T, 0.9, i * 0.17)})`}>
  <rect x={-w / 2} y="-34" width={w} height="68" rx="34" fill={G} stroke={K} strokeWidth="5" />
  <path d={`M${-w / 2 + 22} 0 q12 -16 24 0 t24 0 t24 0 t24 0${w > 160 ? ' t24 0' : ''}`} fill="none" stroke={K} strokeWidth="5" /></g>);
/* sound waves (arcs) going right from (x,y) */
const Waves = ({ x, y, n = 3, col = A, T = 0, dir = 1 }) => (<g>{[...Array(n)].map((_, i) => { const r = 30 + ((T * 90 + i * 40) % 120);
  return <path key={i} d={`M${x + dir * r * 0.5} ${y - r} A${r} ${r} 0 0 ${dir > 0 ? 1 : 0} ${x + dir * r * 0.5} ${y + r}`} fill="none" stroke={col} strokeWidth="8" strokeLinecap="round" opacity={1 - ((T * 90 + i * 40) % 120) / 120} />; })}</g>);
/* party string lights */
const Lights = ({ T }) => (<g><path d="M0 40 Q270 110 540 50 T1080 60" fill="none" stroke={K} strokeWidth="4" />
  {[...Array(12)].map((_, i) => <circle key={i} cx={40 + i * 90} cy={62 + 30 * Math.sin(i * 0.9)} r="12" fill={[A, R, GR, '#7FB2FF'][i % 4]} stroke={K} strokeWidth="3" opacity={0.6 + 0.4 * ((Math.floor(T * 3) + i) % 2)} />)}</g>);

/* 1 — hook: party; grey noise bubbles fill the room; Ivy close up; on EVERYTHING the bubbles fade to grey/mute, one cream bubble stays */
function CPHook({ T, t, beats }) {
  const tu = B(beats, 1, 0.4), ev = B(beats, 2, 0.8), ov = B(beats, 3, 1.2);
  const mute = t > ev ? 0.25 : 1;
  const spots = [[150, 160], [420, 120], [880, 150], [960, 280], [130, 330], [700, 240]];
  return (<g><XLBg kind="room" /><Lights T={T} />
    {spots.map(([x, y], i) => <XLPop key={i} t={t} at={0.05 + i * 0.07}><Noise x={x} y={y} a={mute} T={T} i={i} w={140 + (i % 2) * 40} /></XLPop>)}
    <XLChar x={330} y={470} s={0.6} who="ivy" mood={t > tu ? 'squint' : 'neutral'} look={[18, -4]} bl={blink(T)} />
    {t > ov && <XLPop t={t} at={ov}><XLBubble x={560} y={360} w={420} lines={['…SO ANYWAY…']} size={30} /></XLPop>}
    {t > ev && <XLPop t={t} at={ev}><g><circle cx="900" cy="470" r="56" fill={R} stroke={K} strokeWidth="6" /><path d="M870 450 h20 l22 -20 v80 l-22 -20 h-20 z" fill="#fff" /><path d="M930 450 l20 40 M950 450 l-20 40" stroke="#fff" strokeWidth="7" strokeLinecap="round" /></g></XLPop>}</g>);
}
/* 2 — name: far corner, a tiny figure's yellow bubble …IVY… cuts through the grey; waves travel to Ivy; she spins wide-eyed */
function CPName({ T, t, beats }) {
  const ac = B(beats, 0, 0.05), sy = B(beats, 2, 0.8), nm = B(beats, 3, 1.1);
  return (<g><XLBg kind="room" /><Lights T={T} />
    {[[300, 170], [520, 120], [430, 290], [160, 280]].map(([x, y], i) => <Noise key={i} x={x} y={y} a={0.3} T={T} i={i} />)}
    <XLPop t={t} at={ac}><XLAvatar x={900} y={330} r={46} /></XLPop>
    {t > sy && <XLPop t={t} at={sy}><g><rect x="720" y="160" width="300" height="80" rx="40" fill={A} stroke={K} strokeWidth="6" /><XLText x={870} y={212} size={34} fill={K} anchor="middle">{t > nm ? '…IVY…' : '…'}</XLText></g></XLPop>}
    {t > nm && <Waves x={760} y={330} n={3} T={T} dir={-1} />}
    <XLChar x={250} y={470} s={0.58} who="ivy" mood={t > nm ? 'wide' : 'neutral'} look={t > nm ? [22, -6] : [-10, 0]} bl={blink(T)} />
    {t > nm && <XLPop t={t} at={nm + 0.1}><XLStamp x={430} y={130} text="HEARD IT" size={36} rot={-6} col={GR} /></XLPop>}</g>);
}
/* 3 — snapback: a giant ear with radar sweeps; LISTENING stamp; a filter grid lets only the yellow NAME chip through */
function CPListen({ T, t, beats }) {
  const ins = B(beats, 1, 0.4), br = B(beats, 2, 0.75), ls = B(beats, 3, 1.05);
  return (<g><XLBg kind="wallDark" />
    <g transform="translate(250 310)"><path d="M-70 -150 C60 -200 150 -110 120 0 C100 70 40 80 40 140 C40 200 -40 210 -70 150 C-130 80 -170 -110 -70 -150 Z" fill="#F2C9A0" stroke={K} strokeWidth="8" />
      <path d="M-40 -90 C40 -120 80 -60 60 0 C40 40 0 40 0 80" fill="none" stroke={K} strokeWidth="7" strokeLinecap="round" /></g>
    {t > br && <Waves x={400} y={310} n={4} col={GR} T={T} />}
    <rect x="620" y="110" width="22" height="400" fill={C} stroke={K} strokeWidth="5" />
    {[0, 1, 2, 3].map((i) => { const y = 150 + i * 100, through = i === 2 && t > ins; const x = through ? lp(980, 460, EO((t - ins) / 0.5)) : 840 + 20 * OS(T, 1.1, i * 0.3);
      return <g key={i}>{through ? <XLChip x={x} y={y} text="YOUR NAME" fill={A} col={K} size={26} /> : <Noise x={x} y={y} w={190} a={0.5} T={T} i={i} />}</g>; })}
    <XLPop t={t} at={ls}><XLStamp x={300} y={560} text="LISTENING" size={40} rot={-4} col={GR} /></XLPop></g>);
}
/* 4 — study: MORAY · 1959; headphones; left ear: REPEAT THIS words streaming; right ear: IGNORE; a red EAR ring on EAR */
function CPStudy({ T, t, beats }) {
  const pr = B(beats, 1, 0.4), wd = B(beats, 2, 0.8), er = B(beats, 3, 1.1);
  return (<g><XLBg kind="wall" />
    <XLPop t={t} at={0.05}><XLChip x={540} y={60} text="MORAY · 1959" fill={A} col={K} size={30} /></XLPop>
    <g transform="translate(540 360)"><path d="M-190 0 C-190 -240 190 -240 190 0" fill="none" stroke={K} strokeWidth="26" strokeLinecap="round" />
      <path d="M-190 0 C-190 -240 190 -240 190 0" fill="none" stroke={N} strokeWidth="14" strokeLinecap="round" />
      {[-1, 1].map((sd) => <rect key={sd} x={sd * 190 - 55} y={-50} width="110" height="160" rx="40" fill={sd < 0 ? A : G} stroke={K} strokeWidth="8" />)}
      <circle cx="0" cy="40" r="110" fill="#F2C9A0" stroke={K} strokeWidth="7" /><circle cx="-38" cy="30" r="10" fill={K} /><circle cx="38" cy="30" r="10" fill={K} />
      <ellipse cx="0" cy={80} rx={t > pr ? 26 + 10 * Math.abs(OS(T, 0.25)) : 18} ry={t > pr ? 18 + 8 * Math.abs(OS(T, 0.25)) : 6} fill={K} /></g>
    {t > wd && ['APPLE', 'RIVER', 'CHAIR'].map((w, i) => { const u = ((t - wd) * 1.2 + i * 0.33) % 1; return <XLText key={w} x={lp(40, 200, u)} y={250 + i * 70} size={34} fill="#fff" anchor="start">{w}</XLText>; })}
    <XLPop t={t} at={pr}><XLChip x={170} y={540} text="REPEAT THIS EAR" fill={A} col={K} size={24} /></XLPop>
    <XLPop t={t} at={pr + 0.15}><XLChip x={910} y={540} text="IGNORE THIS ONE" fill={G} col={K} size={24} /></XLPop>
    {t > er && <ellipse cx={350} cy={400} rx={110} ry={130} fill="none" stroke={R} strokeWidth="10" strokeDasharray={`${760 * EO((t - er) / 0.4)} 900`} />}</g>);
}
/* 5 — result: their NAME chip slides into the grey ear; 12 avatars; 4 light up yellow on THIRD; 4 OF 12 card */
function CPThird({ T, t, beats }) {
  const nm = B(beats, 1, 0.4), th = B(beats, 3, 1.1), nt = B(beats, 4, 1.4);
  const lit = [1, 5, 8, 10];
  return (<g><XLBg kind="wallDark" />
    <XLCard x={60} y={60} w={960} h={490} />
    {t > nm && <XLPop t={t} at={nm}><XLChip x={540} y={120} text="+ THEIR OWN NAME, IN THE IGNORED EAR" fill={A} col={K} size={24} /></XLPop>}
    {[...Array(12)].map((_, i) => { const x = 170 + (i % 6) * 150, y = 260 + Math.floor(i / 6) * 150, on = lit.indexOf(i) >= 0 && t > th + lit.indexOf(i) * 0.08;
      return <g key={i}>{on && <circle cx={x} cy={y} r="64" fill={A} opacity="0.9" />}<XLAvatar x={x} y={y} r={46} />{on && <path d={`M${x + 30} ${y - 60} l12 -22 M${x + 50} ${y - 40} l22 -12`} stroke={K} strokeWidth="6" strokeLinecap="round" />}</g>; })}
    {t > nt && <XLPop t={t} at={nt}><XLStamp x={540} y={520} text="4 OF 12 NOTICED" size={34} rot={-3} col={R} /></XLPop>}</g>);
}
/* 6 — effect: two glasses clink with a spark; COCKTAIL PARTY EFFECT stamp lands on EFFECT; 1995 replication chip */
function CPEffect({ T, t, beats }) {
  const cp = B(beats, 1, 0.3), ef = B(beats, 2, 0.7);
  const k = EO(t / 0.35);
  const Glass = ({ x, rot }) => (<g transform={`translate(${x} 330) rotate(${rot})`}><path d="M-70 -130 L70 -130 L0 0 Z" fill="#CFE6FF" stroke={K} strokeWidth="7" strokeLinejoin="round" />
    <path d="M-48 -100 L48 -100 L0 -12 Z" fill={R} opacity="0.8" /><line x1="0" y1="0" x2="0" y2="120" stroke={K} strokeWidth="8" /><line x1="-50" y1="120" x2="50" y2="120" stroke={K} strokeWidth="8" strokeLinecap="round" /></g>);
  return (<g><XLBg kind="room" /><Lights T={T} />
    <Glass x={lp(200, 440, k)} rot={lp(-10, 14, k)} /><Glass x={lp(880, 640, k)} rot={lp(10, -14, k)} />
    {t > cp && <XLPop t={t} at={cp}><g>{[...Array(6)].map((_, i) => <line key={i} x1={540} y1={220} x2={540 + Math.cos(i * 1.05) * 80} y2={220 + Math.sin(i * 1.05) * 80} stroke={A} strokeWidth="8" strokeLinecap="round" />)}</g></XLPop>}
    <XLPop t={t} at={ef}><XLStamp x={540} y={520} text="COCKTAIL PARTY EFFECT" size={40} rot={-3} col={R} /></XLPop>
    {t > ef + 0.3 && <XLPop t={t} at={ef + 0.3}><XLChip x={880} y={140} text="1995 REPEAT: ~35%" fill={N} size={24} /></XLPop>}</g>);
}
/* 7 — payoff: Ivy talking to Finn-less air… says GUS; across the room Gus spins round, wide; waves arrive */
function CPPayoff({ T, t, beats }) {
  const gs = B(beats, 1, 0.35), ar = B(beats, 3, 1.0), tn = B(beats, 4, 1.35);
  return (<g><XLBg kind="room" /><Lights T={T} />
    {[[540, 170], [560, 330]].map(([x, y], i) => <Noise key={i} x={x} y={y} a={0.35} T={T} i={i} />)}
    <XLChar x={190} y={470} s={0.55} who="ivy" mood="smile" look={[16, -2]} bl={blink(T)} />
    {t > gs && <XLPop t={t} at={gs}><XLBubble x={300} y={150} w={330} lines={['…AND GUS SAID…']} size={26} /></XLPop>}
    {t > ar && <Waves x={640} y={240} n={3} T={T} />}
    <g transform={`translate(${t > tn ? 0 : 0} 0)`}><XLChar x={880} y={470} s={0.55} who="gus" mood={t > tn ? 'wide' : 'neutral'} look={t > tn ? [-22, -4] : [20, 0]} bl={blink(T, 0.6)} /></g>
    {t > tn && <XLPop t={t} at={tn}><XLChip x={880} y={110} text="WHO SAID GUS?" fill={A} col={K} size={26} /></XLPop>}</g>);
}
/* 8 — end: Ivy; send plane flies to Gus with huge glowing ears; HEARS EVERYTHING chip */
function CPEnd({ T, t, beats }) {
  const sd = B(beats, 2, 0.6), fr = B(beats, 3, 0.9), ev = B(beats, 5, 1.6);
  return (<g><XLBg kind="wall" />
    <XLChar x={190} y={420} s={0.55} who="ivy" mood="smile" bl={blink(T)} />
    {t > sd && <g><circle cx="430" cy="300" r="64" fill={A} stroke={K} strokeWidth="7" /><path d="M398 300 l70 -32 l-18 70 l-14 -24 z" fill="#fff" stroke={K} strokeWidth="5" strokeLinejoin="round" />
      <path d={`M510 300 H${lp(510, 650, EO((t - sd) / 0.5))}`} stroke="#fff" strokeWidth="10" strokeDasharray="22 16" strokeDashoffset={-T * 60} /></g>}
    {t > fr && <XLPop t={t} at={fr}><g>{t > ev && <XLGlow x={860} y={400} r={200} col={A} a={0.5} />}
      {[-1, 1].map((sd2) => <ellipse key={sd2} cx={860 + sd2 * 105} cy={400} rx={t > ev ? 50 : 30} ry={t > ev ? 80 : 45} fill="#C98B5E" stroke={K} strokeWidth="6" />)}
      <XLChar x={860} y={420} s={0.55} who="gus" mood={t > ev ? 'squint' : 'neutral'} look={[-14, 0]} bl={blink(T, 0.5)} /></g></XLPop>}
    {t > ev && <XLPop t={t} at={ev}><XLChip x={820} y={70} text="HEARS EVERYTHING" fill={R} size={26} /></XLPop>}</g>);
}

Object.assign(window, { CPHook, CPName, CPListen, CPStudy, CPThird, CPEffect, CPPayoff, CPEnd });
})();
