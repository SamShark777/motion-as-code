// art.jsx — "Your Phone Didn't Buzz" (Gus ep. 14, experiment log; Ivy as the reply he's waiting on).
// Drouin, Kaiser & Miller 2012 (Computers in Human Behavior 28(4)): 290 undergraduate smartphone users; 89% (258) had
// felt phantom vibrations, about once every two weeks on average. Cause unknown; one leading idea is that an expectant
// brain misreads ordinary sensations (a muscle twitch, fabric) as the buzz. Panel 1080x608 only; >= 2 beat events per panel.
(function () {
const { ACC: A, RED: R, INK: K, CREAM: C, NAVY: N, GREY: G, GREEN: GR, BLUE: BL, clamp: cl, eo: EO, osc: OS, beat: B, lerp: lp } = XL;
const blink = (T, ph = 0) => (((T + ph) % 3.4) > 3.26 ? 1 : 0);

/* a jeans pocket with a phone's top edge peeking out; buzz = 0..1 shakes it and draws zigzags */
function Pocket({ x, y, s = 1, buzz = 0, T }) {
  const j = buzz > 0 ? 6 * OS(T, 0.06) * buzz : 0;
  return (<g transform={`translate(${x + j} ${y}) scale(${s})`}>
    <rect x="-170" y="-150" width="340" height="300" rx="30" fill="#3E5C9A" stroke={K} strokeWidth="7" />
    <path d="M-170 -60 H170" stroke="#2C4475" strokeWidth="6" strokeDasharray="14 10" />
    <rect x="-70" y="-120" width="140" height="80" rx="18" fill="#1C2030" stroke={K} strokeWidth="6" />
    <path d="M-120 -40 Q0 40 120 -40 V130 H-120 Z" fill="#35528C" stroke={K} strokeWidth="6" />
    <path d="M-110 -20 Q0 52 110 -20" fill="none" stroke={A} strokeWidth="4" strokeDasharray="10 8" />
    {buzz > 0 && [-1, 1].map((d) => <g key={d} opacity={buzz}>{[0, 1].map((i) => <path key={i} d={`M${d * (110 + i * 40)} -130 l${d * 18} 16 l${-d * 18} 16 l${d * 18} 16 l${-d * 18} 16`} fill="none" stroke={A} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />)}</g>)}
  </g>);
}
/* bell icon with a count bubble */
const Bell = ({ x, y, n, col = R }) => (<g transform={`translate(${x} ${y})`}><path d="M-40 30 Q-40 -40 0 -44 Q40 -40 40 30 L52 42 H-52 Z" fill={C} stroke={K} strokeWidth="6" strokeLinejoin="round" />
  <circle cy="52" r="12" fill={C} stroke={K} strokeWidth="5" /><circle cx="38" cy="-36" r="26" fill={col} stroke={K} strokeWidth="5" />
  <XLText x={38} y={-26} size={28} fill="#fff" anchor="middle">{n}</XLText></g>);

/* 1 — hook: the sent message, SENT 2 MIN AGO; then the pocket buzzes, Gus wide, BZZT */
function PBHook({ T, t, beats }) {
  const sent = B(beats, 1, 0.5), pk = B(beats, 2, 1.0), bz = B(beats, 3, 1.4), k = cl((t - bz) / 0.15);
  return (<g><XLBg kind="room" />
    <XLChar x={260} y={430} s={0.6} who="gus" mood={t > bz ? 'wide' : 'neutral'} look={t > bz ? [16, 10] : [14, -10]} bl={blink(T)} />
    <XLPop t={t} at={0.05}><XLBubble x={500} y={40} w={440} lines={['GYM TOMORROW?']} mine size={30} /></XLPop>
    <XLPop t={t} at={sent}><XLChip x={700} y={170} text="SENT 2 MIN AGO" fill={N} size={24} /></XLPop>
    <XLRise t={t} at={pk} dy={260}><Pocket x={760} y={420} s={0.8} buzz={t > bz ? k : 0} T={T} /></XLRise>
    <XLPop t={t} at={bz + 0.05}><XLStamp x={560} y={300} text="BZZT!" size={46} rot={-8} col={A} /></XLPop></g>);
}
/* 2 — grab: the phone rises lit; bell shows 0; GLITCH? chip; Gus squints */
function PBGrab({ T, t, beats }) {
  const g = B(beats, 0, 0.1), z = B(beats, 2, 0.8), gl = B(beats, 3, 1.4);
  return (<g><XLBg kind="wall" />
    <XLChar x={230} y={440} s={0.58} who="gus" mood={t > gl ? 'squint' : 'wide'} look={[16, -6]} bl={blink(T, 0.2)} />
    <XLRise t={t} at={g} dy={420}><XLPhone x={600} y={330} w={230} h={420} lit>
      <XLText x={99} y={56} size={24} fill={N} anchor="middle">11:14 PM</XLText>
      {t > z && <g><Bell x={99} y={190} n="0" col={G} /><XLText x={99} y={320} size={26} fill={K} anchor="middle">NO NEW</XLText><XLText x={99} y={352} size={26} fill={K} anchor="middle">ALERTS</XLText></g>}
    </XLPhone></XLRise>
    <XLPop t={t} at={z}><XLChip x={600} y={575} text="0 NOTIFICATIONS" fill={A} col={K} size={26} /></XLPop>
    <XLPop t={t} at={gl}><XLChip x={890} y={150} text="GLITCH?" size={34} rot={6} /></XLPop></g>);
}
/* 3 — snapback: the phone's own vibration log reads 0; NEVER BUZZED stamp slams; Gus wide-eyed */
function PBTwist({ T, t, beats }) {
  const lg = B(beats, 0, 0.05), nv = B(beats, 2, 0.6), k = EO((t - lg) / 0.5);
  return (<g><XLBg kind="wallDark" />
    <XLChar x={230} y={440} s={0.58} who="gus" mood={t > nv ? 'wide' : 'worried'} look={[16, -8]} bl={blink(T, 0.4)} />
    <XLPop t={t} at={lg}><g><XLCard x={480} y={60} w={520} h={420} /><XLText x={740} y={130} size={32} fill={K} anchor="middle">VIBRATION LOG</XLText>
      {['23:12', '23:13', '23:14'].map((s, i) => <g key={i} opacity={cl(k * 3 - i)}><XLText x={530} y={210 + i * 70} size={30} fill={K}>{s}</XLText><XLText x={950} y={210 + i * 70} size={30} fill={G} anchor="end">—</XLText></g>)}
      <XLText x={740} y={440} size={36} fill={R} anchor="middle">TOTAL: 0</XLText></g></XLPop>
    <XLPop t={t} at={nv}><XLStamp x={740} y={290} text="NEVER BUZZED" size={52} rot={-8} /></XLPop></g>);
}
/* 4 — again: stopwatch 9:00; pocket buzzes; phone flips up dark: NOTHING; Gus sweats */
function PBAgain({ T, t, beats }) {
  const sw = B(beats, 0, 0.1), bz = B(beats, 1, 0.6), st = B(beats, 2, 1.1), no = B(beats, 3, 1.4);
  return (<g><XLBg kind="room" />
    <XLChar x={220} y={440} s={0.56} who="gus" mood={t > no ? 'worried' : 'squint'} sweat={t > no} look={[16, 6]} bl={blink(T)} />
    <XLPop t={t} at={sw}><XLStopwatch x={880} y={190} r={110} text="9:00" /></XLPop>
    {t < st ? <Pocket x={560} y={400} s={0.75} buzz={t > bz ? cl((t - bz) / 0.15) : 0} T={T} />
      : <XLPop t={t} at={st}><XLPhone x={560} y={330} w={210} h={380} lit><XLText x={89} y={190} size={34} fill={K} anchor="middle">{t > no ? 'NOTHING' : '…'}</XLText></XLPhone></XLPop>}
    <XLPop t={t} at={no}><XLChip x={850} y={480} text="STILL 0" size={34} rot={-4} /></XLPop></g>);
}
/* 5 — the study: CASE FILE; ten students, nine light up with buzz marks; 9 IN 10 stamp */
function PBStudy({ T, t, beats }) {
  const cf = B(beats, 0, 0.05), nn = B(beats, 2, 0.6), cs = B(beats, 3, 1.2), th = B(beats, 5, 2.2);
  return (<g><XLBg kind="wallDark" /><XLCard x={60} y={40} w={960} h={530} />
    <XLText x={90} y={95} size={26} fill={R}>CASE FILE · DROUIN, KAISER & MILLER</XLText><XLText x={990} y={95} size={22} fill={K} anchor="end">2012</XLText>
    {[...Array(10)].map((_, i) => { const x = 150 + (i % 5) * 195, y = 210 + Math.floor(i / 5) * 170, on = i < 9 && t > nn + i * 0.08;
      return (<g key={i}><XLPop t={t} at={cf + i * 0.04}><g><circle cx={x} cy={y} r="56" fill={on ? A : '#C9CEDF'} stroke={K} strokeWidth="5" /><circle cx={x} cy={y - 12} r="18" fill={on ? '#B8861A' : '#5C6688'} /><path d={`M${x - 34} ${y + 40} Q${x} ${y - 4} ${x + 34} ${y + 40}`} fill={on ? '#B8861A' : '#5C6688'} /></g></XLPop>
        {on && <path d={`M${x + 58} ${y - 50} l14 10 l-14 10 l14 10`} fill="none" stroke={R} strokeWidth="6" strokeLinecap="round" opacity={0.5 + 0.5 * Math.abs(OS(T, 0.3, i * 0.1))} />}</g>); })}
    <XLFade t={t} at={cs}><XLText x={540} y={540} size={26} fill={K} anchor="middle">290 COLLEGE SMARTPHONE USERS</XLText></XLFade>
    <XLPop t={t} at={th}><XLStamp x={800} y={95} text="9 IN 10" size={44} rot={-6} /></XLPop></g>);
}
/* 6 — the effect: thought cloud; a twitch squiggle on the leg; arrow; it becomes a buzzing phone; PHANTOM VIBRATION chip */
function PBName({ T, t, beats }) {
  const ch = B(beats, 1, 0.4), cl1 = B(beats, 2, 0.9), tw = B(beats, 4, 1.7), bz = B(beats, 5, 2.1);
  return (<g><XLBg kind="room" />
    <XLChar x={200} y={450} s={0.52} who="gus" mood={t > bz ? 'squint' : 'neutral'} look={[14, -14]} bl={blink(T)} />
    <circle cx="360" cy="330" r="14" fill="#fff" stroke={K} strokeWidth="5" /><circle cx="400" cy="290" r="20" fill="#fff" stroke={K} strokeWidth="5" />
    <XLPop t={t} at={cl1}><ellipse cx="710" cy="270" rx="320" ry="210" fill="#fff" stroke={K} strokeWidth="7" /></XLPop>
    {t > cl1 && <g><rect x="460" y="190" width="150" height="190" rx="24" fill="#3E5C9A" stroke={K} strokeWidth="6" />
      {t > tw && <path d="M490 290 q12 -22 24 0 t24 0 t24 0 t24 0" fill="none" stroke={A} strokeWidth="7" strokeLinecap="round" opacity={0.6 + 0.4 * OS(T, 0.12)} />}
      {t > tw && <XLText x={535} y={420} size={22} fill={K} anchor="middle">TWITCH</XLText>}
      {t > tw + 0.1 && <path d={`M630 280 H${lp(630, 760, EO((t - tw - 0.1) / 0.3))}`} stroke={K} strokeWidth="8" strokeLinecap="round" />}
      <XLPop t={t} at={bz}><g><XLPhone x={850} y={270} w={120} h={210} lit><Bell x={44} y={90} n="1" /></XLPhone>
        {[-1, 1].map((d) => <path key={d} d={`M${850 + d * 80} 200 l${d * 14} 14 l${-d * 14} 14 l${d * 14} 14 l${-d * 14} 14`} fill="none" stroke={A} strokeWidth="7" strokeLinecap="round" />)}</g></XLPop></g>}
    <XLPop t={t} at={ch}><XLChip x={710} y={540} text="PHANTOM VIBRATION" fill={A} col={K} size={30} /></XLPop></g>);
}
/* 7 — payoff: a real buzz; the phone lights with Ivy's message; Ivy pops in; PHONE: FINE stamp; Gus relieved */
function PBReal({ T, t, beats }) {
  const rb = B(beats, 1, 0.4), iv = B(beats, 2, 0.8), fn = B(beats, 4, 1.6);
  return (<g><XLBg kind="wall" />
    <XLChar x={200} y={440} s={0.55} who="gus" mood={t > fn ? 'relief' : t > iv ? 'smile' : 'wide'} look={[16, -6]} bl={blink(T)} />
    <XLPhone x={520} y={310} w={230} h={420} lit={t > rb}>
      {t > rb && <g><XLText x={99} y={56} size={24} fill={N} anchor="middle">11:26 PM</XLText>
        <rect x="14" y="100" width="170" height="120" rx="20" fill="#fff" stroke={K} strokeWidth="5" />
        <XLText x={30} y={140} size={22} fill={R}>IVY</XLText><XLText x={30} y={182} size={24} fill={K}>{t > iv ? 'GYM AT 7?' : '…'}</XLText></g>}
    </XLPhone>
    {t > rb && t < iv + 0.4 && [-1, 1].map((d) => <path key={d} d={`M${520 + d * 140} 150 l${d * 16} 16 l${-d * 16} 16 l${d * 16} 16`} fill="none" stroke={A} strokeWidth="8" strokeLinecap="round" />)}
    <XLPop t={t} at={iv}><XLChar x={880} y={450} s={0.5} who="ivy" mood="smile" look={[-14, -6]} bl={blink(T, 0.6)} /></XLPop>
    <XLPop t={t} at={fn}><XLStamp x={540} y={560} text="PHONE: FINE" size={34} rot={-4} col={GR} /></XLPop></g>);
}
/* 8 — end: FELT ONE TODAY? card with a buzzing phone; dashed line to the friend's card; EVERY MINUTE stamp */
function PBEnd({ T, t, beats }) {
  const sh = B(beats, 1, 0.6), mn = B(beats, 5, 2.2);
  return (<g><XLBg kind="wall" />
    <XLCard x={60} y={100} w={380} h={360} /><XLText x={250} y={180} size={40} fill={K} anchor="middle">FELT ONE</XLText><XLText x={250} y={230} size={40} fill={K} anchor="middle">TODAY?</XLText>
    <XLWiggle T={T} amp={6} p={0.12}><g><XLPhone x={250} y={345} w={90} h={150} lit /></g></XLWiggle>
    {t > sh && <g><path d={`M470 280 H${lp(470, 650, EO((t - sh) / 0.5))}`} stroke="#fff" strokeWidth="10" strokeDasharray="26 18" strokeDashoffset={-T * 60} />
      <path d="M650 250 L690 280 L650 310" stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" /></g>}
    <XLPop t={t} at={sh + 0.3}><g><XLCard x={710} y={90} w={300} h={400} /><XLAvatar x={860} y={210} r={66} />
      <XLText x={860} y={340} size={26} fill={K} anchor="middle">THAT FRIEND</XLText>
      <XLPhone x={860} y={420} w={70} h={110} lit rot={-10} /></g></XLPop>
    <XLPop t={t} at={mn}><XLStamp x={860} y={560} text="EVERY MINUTE" size={30} rot={-5} /></XLPop></g>);
}

Object.assign(window, { PBHook, PBGrab, PBTwist, PBAgain, PBStudy, PBName, PBReal, PBEnd });
})();
