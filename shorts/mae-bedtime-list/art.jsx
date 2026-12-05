// art.jsx — "Brain Won't Shut Up at Bedtime? Give It a List." (Mae ep. 16, with The Doubt; retro modern illustration).
// Scullin, Krueger, Ballard, Pruett & Bliwise 2018 (J Exp Psychol Gen 147:139): 57 adults aged 18–30, 5 minutes of bedtime writing in a
// sleep lab; to-do list group fell asleep in ~15.8 min vs ~25.1 min for the completed-activities group (polysomnography); the more
// specific the to-do list, the faster sleep onset. Full 1080×1920 frames with retro-kit.jsx; captions at y ≈ 1540 — faces and numbers
// stay out of y 1420–1660.
(function () {
const { P, clamp: cl, lerp: lp, sm: SM, eo: EO, back: BK, osc, hsh } = RM;
const bt = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const ink = (w) => ({ stroke: P.blk, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round' });
const BEB = "'Bebas Neue', sans-serif", OSW = "'Oswald', sans-serif";
const pop = (t, at, d = 0.3) => BK((t - at) / d);

// a cream card with a hard shadow
function Card({ x, y, w, h, col = P.cream, rot = 0, k = 1, children }) {
  if (k <= 0) return null;
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${BK(k)})`}><rect x={-w / 2 + 12} y={-h / 2 + 12} width={w} height={h} fill={P.blk} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={col} {...ink(7)} />{children}</g>);
}
// a notepad with ruled lines and n written items (k each 0..1 writes the line in)
function Pad({ x, y, s = 1, rot = -4, items = [], ks = [], title = 'TO-DO', check = false }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-200 + 12} y={-260 + 12} width={400} height={520} fill={P.blk} /><rect x={-200} y={-260} width={400} height={520} fill={P.cream} {...ink(7)} />
    <rect x={-200} y={-260} width={400} height={70} fill={P.red} {...ink(6)} />
    <text x="0" y="-205" textAnchor="middle" fontFamily={BEB} fontSize="58" fill={P.cream}>{title}</text>
    {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={-170} y1={-120 + i * 80} x2={170} y2={-120 + i * 80} stroke={P.blue} strokeOpacity="0.35" strokeWidth="3" />)}
    {items.map((s2, i) => { const k = cl(ks[i] == null ? 1 : ks[i]); if (k <= 0) return null;
      return (<g key={i}><clipPath id={`pd${i}${s2.length}${x}`}><rect x={-180} y={-180 + i * 80} width={360 * k} height={80} /></clipPath>
        <g clipPath={`url(#pd${i}${s2.length}${x})`}>{check ? <path d={`M-170 ${-140 + i * 80} l14 16 l26 -30`} fill="none" stroke={P.green || '#2f7d4f'} strokeWidth="8" strokeLinecap="round" />
          : <rect x={-170} y={-152 + i * 80} width={26} height={26} fill="none" {...ink(4)} />}
          <text x={-128} y={-128 + i * 80} fontFamily={OSW} fontWeight="700" fontSize="38" fill={P.blk}>{s2}</text></g></g>); })}
  </g>);
}
// a scroll The Doubt reads from; open 0..1 unrolls it; lines of text
function Scroll({ x, y, open = 1, lines = [], s = 1 }) {
  const h = 60 + 380 * EO(open);
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-170 + 10} y={-20 + 10} width={340} height={h} fill={P.blk} /><rect x={-170} y={-20} width={340} height={h} fill={P.cream} {...ink(6)} />
    <rect x={-190} y={-40} width={380} height={44} rx="20" fill={P.yel} {...ink(6)} /><rect x={-190} y={h - 40} width={380} height={44} rx="20" fill={P.yel} {...ink(6)} />
    {lines.map((l, i) => (60 + i * 70 < h - 40) && <text key={i} x="0" y={60 + i * 70} textAnchor="middle" fontFamily={BEB} fontSize="54" fill={P.blk}>{l}</text>)}
  </g>);
}
// the bed seen from above-side: pillow (grid paper) + indigo blanket
function Bed({ y = 980 }) {
  return (<g><rect x={-40} y={y + 160} width={1160} height={420} fill={P.blk} />
    <RMGrid x={120} y={y - 150} w={420} h={280} />
    <path d={`M-40 ${y + 40} L1120 ${y - 40} L1120 ${y + 260} L-40 ${y + 300} Z`} fill={P.blue} {...ink(8)} />
    {[0, 1, 2].map((i) => <path key={i} d={`M${120 + i * 300} ${y + 120 - i * 18} q60 30 120 0`} fill="none" stroke={P.cream} strokeOpacity="0.5" strokeWidth="5" />)}</g>);
}
function Zs({ x, y, T, k = 1 }) {
  if (k <= 0) return null;
  return <g opacity={cl(k)}>{[0, 1, 2].map((i) => { const ph = ((T * 0.6 + i / 3) % 1); return <text key={i} x={x + ph * 120} y={y - ph * 220} fontFamily={BEB} fontSize={60 + i * 22} fill={P.cream} opacity={1 - ph}>Z</text>; })}</g>;
}
function Plane({ p, x0, y0, x1, y1 }) {
  if (p <= 0 || p >= 1) return null;
  return <path transform={`translate(${lp(x0, x1, p)} ${lp(y0, y1, p) - Math.sin(p * Math.PI) * 160}) rotate(${lp(-20, 20, p)})`} d="M-60 0 L60 -36 L12 36 L0 10 Z" fill={P.cream} {...ink(6)} />;
}

/* 1 — hook: lights out, Mae on her pillow; the bulb clicks off; on TOMORROW her eyes snap open and The Doubt rises with a scroll */
function MBBed({ T, t, beats }) {
  const c1 = bt(beats, 1, 0.5), c3 = bt(beats, 3, 1.5), up = EO((t - c3 + 0.1) / 0.45);
  return (<g><RMBg kind="dark" />
    <RMBulb x={860} y={260} T={T} on={t < c1 - 0.1} />
    <Bed y={1100} />
    <RMMae x={360} y={1010} s={0.58} rot={-1.35} body={false} mouth={t > c3 ? 'frown' : 'flat'} brow={t > c3 ? 'up' : 'flat'} lid={t > c3 ? 0 : 0.85} wide={t > c3} look={[0.4, -0.3]} />
    {up > 0 && <g transform={`translate(0 ${lp(400, 0, up)})`}><RMDoubt x={820} y={820} s={0.55} T={T} mood="sly" look={[-0.6, 0.2]} />
      <Scroll x={820} y={500} open={SM(c3 + 0.2, c3 + 0.7, t)} s={0.7} lines={['TOMORROW:', '...']} /></g>}
    <RMChip x={540} y={170} text="11:00 PM" size={46} pop={t / 0.25} />
    {t > c1 && t < c3 && <RMChip x={760} y={300} text="LIGHTS OUT" col={P.cream} size={38} pop={(t - c1) / 0.25} rot={0.04} />}</g>);
}
/* 2 — lean: You know this. The Doubt reads; each item pops off the scroll and stacks on Mae's head */
function MBItems({ T, t, beats }) {
  const c1 = bt(beats, 1, 0.6), c2 = bt(beats, 2, 1.1), c3 = bt(beats, 3, 1.6);
  const items = [['EMAIL SAM', c1, 300, 360, -0.05], ['BUY MILK', c2, 770, 470, 0.05], ['THAT FORM', c3, 520, 230, -0.03]];
  return (<g><RMBg kind="redDark" />
    <RMMae x={540} y={880} s={0.55} mouth={t > c3 ? 'shout' : 'flat'} brow={t > c3 ? 'angry' : 'up'} lid={0.1} wide={t > c2} look={[0, -0.6]} stress={t > c3} />
    <RMDoubt x={900} y={1160} s={0.38} T={T} mood={t > c3 ? 'sly' : 'worried'} look={[-0.8, -0.4]} />
    {t < c1 && <RMChip x={540} y={250} text="YOU KNOW THIS ONE" col={P.cream} size={46} pop={t / 0.25} />}
    {items.map(([s, at, x, y, r], i) => t > at - 0.1 && <RMChip key={i} x={x} y={y} text={s} col={i === 2 ? P.yel : P.cream} size={i === 2 ? 60 : 50} pop={(t - at + 0.1) / 0.25} rot={r} />)}
    {t > c3 + 0.1 && <RMBolt x={540} y={560} len={140} ang={-1.57} seed={3} T={T} />}</g>);
}
/* 3 — snapback: a brain labelled EMPTY IT gets crossed out; a TO-DO pad slams in */
function MBFlip({ T, t, beats }) {
  const c1 = bt(beats, 1, 0.4), c3 = bt(beats, 3, 1.3), x = SM(c1, c1 + 0.35, t);
  return (<g><RMBg kind="blue" />
    {t < c3 + 0.2 && <g opacity={1 - SM(c3, c3 + 0.2, t)}>
      <RMMae x={540} y={900} s={0.55} mouth="flat" brow={x > 0.5 ? 'up' : 'sad'} lid={0.5} look={[0, -0.4]} />
      {[0, 1, 2, 3, 4].map((i) => { const a = T * 1.6 + i * 1.26; return <circle key={i} cx={540 + Math.cos(a) * 300} cy={700 + Math.sin(a) * 70} r="22" fill={P.cream} {...ink(5)} />; })}
      <RMChip x={540} y={380} text="EMPTY YOUR HEAD" col={P.cream} size={54} pop={t / 0.25} />
      {x > 0 && <g stroke={P.red} strokeWidth="22" strokeLinecap="round"><line x1={250} y1={320} x2={lp(250, 830, x)} y2={lp(320, 440, x)} /><line x1={830} y1={320} x2={lp(830, 250, x)} y2={lp(320, 440, x)} /></g>}</g>}
    {t > c3 - 0.1 && <g transform={`translate(540 860) scale(${BK((t - c3 + 0.1) / 0.3)}) translate(-540 -860)`}>
      <Pad x={540} y={860} s={1.25} items={['EMAIL SAM', 'BUY MILK', 'THAT FORM']} /></g>}
    {t > c3 + 0.25 && <RMChip x={540} y={300} text="WRITE IT DOWN" size={56} pop={(t - c3 - 0.25) / 0.25} />}</g>);
}
/* 4 — the study: Baylor sleep lab; 57 counts up as beds fill in a grid; a brain-wave line draws across the monitor on LAB */
function MBLab({ T, t, beats }) {
  const c2 = bt(beats, 2, 1.0), c5 = bt(beats, 5, 2.4), n = Math.round(57 * SM(c2, c2 + 0.9, t)), wave = SM(c5 - 0.1, c5 + 0.7, t);
  return (<g><RMBg kind="blue" />
    <RMChip x={540} y={160} text="SLEEP LAB · 2018" size={48} pop={t / 0.25} />
    <Card x={540} y={560} w={820} h={420} col={P.blk} k={(t - 0.1) / 0.3}>
      <rect x="-380" y="-180" width="760" height="360" fill="#1d2a52" />
      {[...Array(8)].map((_, i) => <line key={i} x1={-380 + i * 95} y1="-180" x2={-380 + i * 95} y2="180" stroke={P.blue} strokeWidth="2" />)}
      <path d={[...Array(80)].map((_, i) => `${i ? 'L' : 'M'}${-370 + i * 9.4} ${Math.sin(i * 0.9 + T * 4) * (60 - i * 0.6) * (0.4 + 0.6 * hsh(i))}`).join(' ')} fill="none" stroke="#8FEFFF" strokeWidth="6" strokeDasharray={`${1000 * wave} 2000`} />
      {wave > 0 && <text x="350" y="-130" textAnchor="end" fontFamily={BEB} fontSize="46" fill="#8FEFFF">EEG</text>}</Card>
    {[...Array(12)].map((_, i) => { const k = (n / 57) * 12 - i; if (k <= 0) return null; const x = 190 + (i % 4) * 233, y = 880 + Math.floor(i / 4) * 105;
      return <g key={i} transform={`translate(${x} ${y}) scale(${BK(cl(k))})`}><rect x="-90" y="-30" width="180" height="70" fill={P.cream} {...ink(5)} /><rect x="-30" y="-30" width="120" height="70" fill={P.red} {...ink(5)} /><circle cx="-55" cy="0" r="20" fill={P.yel} {...ink(4)} /></g>; })}
    {t > c2 && <g><text x="540" y="1350" textAnchor="middle" fontFamily={BEB} fontSize="110" fill={P.cream}>{n}</text>
      <text x="540" y="1200" textAnchor="middle" fontFamily={OSW} fontWeight="700" fontSize="34" letterSpacing="4" fill={P.yel}>YOUNG ADULTS · AGES 18–30</text></g>}</g>);
}
/* 5 — the split: 5-MIN timer; left pad DONE (ticks), right pad TO-DO (boxes) writes in on the emphasis */
function MBSplit({ T, t, beats }) {
  const c1 = bt(beats, 1, 0.5), c3 = bt(beats, 3, 1.4);
  return (<g><RMBg kind="red" />
    <RMChip x={540} y={170} text="5 MIN BEFORE BED" size={46} pop={t / 0.25} />
    <g transform={`translate(290 760) scale(${BK(t / 0.3)}) translate(-290 -760)`}><Pad x={290} y={760} s={0.95} rot={-5} title="DONE" check items={['GYM', 'EMAILS', 'LAUNDRY']} ks={[0, 1, 2].map((i) => (t - c1 - i * 0.2) / 0.3)} /></g>
    {t > c3 - 0.2 && <g transform={`translate(790 760) scale(${BK((t - c3 + 0.2) / 0.3)}) translate(-790 -760)`}><Pad x={790} y={760} s={0.95} rot={5} title="TO-DO" items={['CALL MUM', 'PAY RENT', 'FORM']} ks={[0, 1, 2].map((i) => (t - c3 - i * 0.18) / 0.3)} /></g>}
    <g transform="translate(540 1180)"><circle r="90" fill={P.cream} {...ink(7)} /><path d={`M0 0 L0 -70 A70 70 0 ${SM(0, 3.5, t) > 0.5 ? 1 : 0} 1 ${Math.sin(SM(0, 3.5, t) * Math.PI * 2) * 70} ${-Math.cos(SM(0, 3.5, t) * Math.PI * 2) * 70} Z`} fill={P.yel} {...ink(4)} /></g></g>);
}
/* 6 — result: two sleep tracks; a moon slides along each — the TO-DO moon lands at ~16 min, the DONE moon at ~25; FASTER stamp */
function MBResult({ T, t, beats }) {
  const c1 = bt(beats, 1, 0.6), c3 = bt(beats, 3, 1.5), go = SM(c1 - 0.2, c1 + 1.0, t);
  const track = (y, label, mins, col, k) => { const x0 = 140, x1 = 140 + 760 * (mins / 30); return (<g key={label}>
    <text x={x0} y={y - 70} fontFamily={OSW} fontWeight="700" fontSize="40" letterSpacing="3" fill={P.cream}>{label}</text>
    <rect x={x0} y={y - 26} width={800} height={52} fill={P.blk} /><rect x={x0} y={y - 26} width={(x1 - x0) * k} height={52} fill={col} {...ink(5)} />
    <g transform={`translate(${x0 + (x1 - x0) * k} ${y})`}><circle r="46" fill={P.yel} {...ink(6)} /><circle cx="18" cy="-12" r="38" fill={col === P.yel ? P.blue : P.redD} /></g>
    {k > 0.98 && <text x={x1} y={y + 110} textAnchor="middle" fontFamily={BEB} fontSize="64" fill={P.cream}>~{mins === 15.8 ? 16 : 25} MIN</text>}</g>); };
  return (<g><RMBg kind="redDark" />
    <RMChip x={540} y={170} text="TIME TO FALL ASLEEP" size={46} pop={t / 0.25} />
    {track(520, 'WROTE WHAT THEY’D DONE', 25.1, P.pink, go)}
    {track(860, 'WROTE A TO-DO LIST', 15.8, P.yel, cl(go * 25.1 / 15.8))}
    {t > c3 - 0.1 && <g transform={`translate(560 1210) rotate(-8) scale(${BK((t - c3 + 0.1) / 0.25)})`}><rect x="-380" y="-80" width="760" height="160" fill="none" stroke={P.yel} strokeWidth="14" />
      <text x="0" y="42" textAnchor="middle" fontFamily={BEB} fontSize="112" fill={P.yel}>~9 MIN FASTER</text></g>}</g>);
}
/* 7 — specific beats vague: a pad reading STUFF gets struck through, specific lines write in; on SLEEP Mae's eyes close and Zs drift */
function MBSpecific({ T, t, beats }) {
  const c1 = bt(beats, 1, 0.5), c2 = bt(beats, 2, 0.9), sleep = SM(c2, c2 + 0.4, t);
  return (<g><RMBg kind="blue" />
    <g transform="translate(300 700) rotate(-4)"><rect x={-200 + 12} y={-260 + 12} width={400} height={520} fill={P.blk} /><rect x={-200} y={-260} width={400} height={520} fill={P.cream} {...ink(7)} />
      <text x="0" y="-80" textAnchor="middle" fontFamily={BEB} fontSize="110" fill={P.blk}>STUFF</text>
      {t > 0.1 && <line x1="-150" y1="-110" x2={lp(-150, 150, SM(0.1, 0.4, t))} y2="-110" stroke={P.red} strokeWidth="14" strokeLinecap="round" />}
      {[['EMAIL SAM 9AM', c1 - 0.1], ['MILK + EGGS', c1 + 0.1], ['FORM: PAGE 2', c1 + 0.3]].map(([s, at], i) => <g key={i} opacity={cl((t - at) / 0.2)}><text x="-165" y={30 + i * 70} fontFamily={OSW} fontWeight="700" fontSize="36" fill={P.blue}>{s}</text></g>)}</g>
    <RMMae x={790} y={780} s={0.38} mouth={sleep > 0.5 ? 'smile' : 'flat'} brow="flat" lid={lp(0.3, 1, sleep)} look={[-0.5, 0.3]} />
    <Zs x={900} y={560} T={T} k={sleep} />
    {t > c2 && <RMChip x={790} y={1230} text="SLEEP ↓ FASTER" size={44} pop={(t - c2) / 0.25} />}</g>);
}
/* 8 — payoff: the pad on the nightstand; The Doubt unrolls a blank scroll, looks shocked, then shrugs and lies down too */
function MBPayoff({ T, t, beats }) {
  const c2 = bt(beats, 2, 0.9), c4 = bt(beats, 4, 1.9), rest = SM(c4 + 0.2, c4 + 0.8, t);
  return (<g><RMBg kind="dark" />
    <Bed y={1100} />
    <RMMae x={360} y={1010} s={0.58} rot={-1.35} body={false} mouth="smile" brow="flat" lid={1} look={[0, 0]} />
    <Zs x={460} y={700} T={T} />
    <g transform={`translate(${lp(860, 960, rest)} ${lp(820, 930, rest)}) rotate(${lp(0, 70, rest)}) scale(${lp(0.45, 0.35, rest)})`}>
      <RMDoubt x={0} y={0} s={1} T={T} mood={t > c4 && rest < 0.5 ? 'shocked' : t > c2 ? 'worried' : 'sly'} look={[-0.4, -0.5]} blink={rest > 0.6 ? 1 : 0} /></g>
    {t > c2 - 0.1 && rest < 0.9 && <Scroll x={780} y={380} open={SM(c2, c2 + 0.5, t)} s={0.65} lines={[]} />}
    {t > c4 && <RMChip x={760} y={250} text="(NOTHING)" col={P.cream} size={44} pop={(t - c4) / 0.25} rot={0.05} />}
    <g transform={`translate(860 1250) scale(${BK(t / 0.3)})`}><Pad x={0} y={0} s={0.45} rot={8} items={['EMAIL SAM', 'BUY MILK', 'FORM']} /></g></g>);
}
/* 9 — end: Same? a pad flies off as a paper plane to the friend; an alarm clock at MIDNIGHT rattles */
function MBEnd({ T, t, beats }) {
  const c1 = bt(beats, 1, 0.4), c4 = bt(beats, 4, 1.9), fly = EO((t - c1) / 0.9);
  return (<g><RMBg kind="red" />
    <RMChip x={540} y={170} text="SAME?" size={60} pop={t / 0.25} />
    <RMMae x={300} y={720} s={0.4} mouth="smile" brow="up" lid={0.2} look={[1, 0]} />
    <Plane p={fly} x0={420} y0={900} x1={860} y1={700} />
    {t > c1 + 0.8 && <RMSpeech x={760} y={520} text="WROTE IT DOWN" size={60} k={(t - c1 - 0.8) / 0.3} col={P.yel} />}
    {t > c4 - 0.2 && <g transform={`translate(800 1080) scale(${BK((t - c4 + 0.2) / 0.3)})`}><RMAlarm x={0} y={0} T={T} ring={1} s={0.75} /></g>}
    {t > c4 && <RMChip x={800} y={1320} text="12:00 AM" size={42} pop={(t - c4) / 0.25} />}</g>);
}

Object.assign(window, { MBBed, MBItems, MBFlip, MBLab, MBSplit, MBResult, MBSpecific, MBPayoff, MBEnd });
})();
