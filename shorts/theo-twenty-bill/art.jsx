// art.jsx — "Spend $20 on You or Someone Else? Pause and Pick" (Theo ep. 17, with Milo; ted-MG motion graphics; pattern: test).
// Dunn, Aknin & Norton 2008 (Science 319(5870), "Spending money on others promotes happiness"): 46 participants got $5 or $20 to spend
// by 5:00 PM on themselves or on others; prosocial spenders reported more happiness that evening; amount made no significant difference.
// A new set of 109 students: 69 predicted personal spending would make them happier, 40 prosocial.
// Theo = the viewer's stand-in. Full 1080x1920 frames; captions at y ~1480, faces and numbers kept out of y 1370-1600.
// 8 lines / 80 words; every scene has >= 2 beat-driven events.
(function () {
const { AMB: A, RED: R, INK: K, clamp: cl, lerp: lp, eo: EO, back: BK, blink: BL, osc, extra } = MG;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const T2 = (x, y, s, fill, txt, anchor = 'middle', font = "'Bebas Neue', sans-serif") => <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontSize={s} fill={fill}>{txt}</text>;
const OS = "'Oswald', sans-serif", GR = '#4fc27a', MONEY = '#8fd19e';

/* a banknote */
const Bill = ({ x, y, s = 1, rot = 0, v = '20' }) => (<g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
  <rect x="-170" y="-80" width="340" height="160" rx="12" fill={MONEY} stroke={K} strokeWidth="8" /><rect x="-140" y="-56" width="280" height="112" rx="8" fill="none" stroke="#3f8a55" strokeWidth="5" />
  <circle r="44" fill="#d6f0dc" stroke="#3f8a55" strokeWidth="5" />{T2(0, 22, 64, '#2d6a40', `$${v}`)}</g>);
/* envelope */
const Env = ({ x, y, s = 1, v }) => (<g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-150" y="-100" width="300" height="200" rx="10" fill="#f4efe4" stroke={K} strokeWidth="8" />
  <path d="M-150 -100 L0 10 L150 -100" fill="none" stroke={K} strokeWidth="8" strokeLinejoin="round" />{v && T2(0, 80, 64, '#2d6a40', `$${v}`)}</g>);
/* gift box */
const Gift = ({ x, y, s = 1, col = R }) => (<g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-90" y="-60" width="180" height="140" fill={col} stroke={K} strokeWidth="8" />
  <rect x="-105" y="-95" width="210" height="45" fill={col} stroke={K} strokeWidth="8" /><rect x="-15" y="-95" width="30" height="175" fill={A} stroke={K} strokeWidth="6" />
  <path d="M0 -95 q-60 -60 -70 -10 q30 20 70 10 q60 -60 70 -10 q-30 20 -70 10" fill={A} stroke={K} strokeWidth="6" /></g>);
/* choice card A/B */
const Card = ({ x, y, letter, label, k = 1, hi = 0, children }) => k <= 0 ? null : (<g transform={`translate(${x} ${y}) scale(${BK(k) * (1 + 0.06 * hi)})`}>
  <rect x="-220" y="-300" width="440" height="600" rx="30" fill={hi ? A : '#f4efe4'} stroke={K} strokeWidth="10" />
  <circle cx="0" cy="-200" r="70" fill={K} />{T2(0, -170, 110, '#fff', letter)}{T2(0, 250, 46, K, label, 'middle', OS)}{children}</g>);
/* sandwich */
const Sandwich = ({ x, y, s = 1 }) => (<g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-140 0 L0 -110 L140 0 Z" fill="#e8c27a" stroke={K} strokeWidth="8" strokeLinejoin="round" />
  <path d="M-150 0 Q0 30 150 0" fill="none" stroke={GR} strokeWidth="18" /><path d="M-140 14 L140 14 L120 40 H-120 Z" fill="#e8c27a" stroke={K} strokeWidth="8" strokeLinejoin="round" /></g>);

/* 1 — hook: Theo in the living room; a $20 bill pops out of his cardigan pocket on 20 DOLLARS; FOUND chip */
function TBHook({ T, t, beats }) {
  const tf = b(beats, 0, 0.05), bl = b(beats, 1, 0.4), cd = b(beats, 2, 0.9), k = EO((t - bl) / 0.5);
  return (<g><MGBg kind="room" />
    <MGPerson x={540} y={1330} s={3.2} who="theo" look={t > bl ? [0.5, -0.6] : [0, 0.3]} mouth={t > cd ? 'o' : 'flat'} brow={t > bl ? 'up' : 'flat'} bl={BL(T)} />
    {t > bl && <Bill x={lp(600, 720, k)} y={lp(1000, 520, k) + 10 * osc(T, 1.2)} s={1.1 * BK((t - bl) / 0.35)} rot={-12 + 6 * osc(T, 1.6)} />}
    {t > tf && <MGChip x={540} y={170} text="TUESDAY · 11:20 AM" size={40} outline pop={(t - tf) / 0.25} />}
    {t > cd && <MGChip x={780} y={330} text="FOUND: $20" size={48} pop={(t - cd) / 0.25} />}
    {t > cd && <MGArrows x={720} y={520} t={t - cd} n={6} from={420} to={230} />}</g>);
}
/* 2 — pause and pick: title; card A (a gift for you) pops on A; card B (two smiling heads) pops on SOMEONE ELSE */
function TBPick({ T, t, beats }) {
  const pp = b(beats, 0, 0.05), a = b(beats, 1, 0.5), bb = b(beats, 2, 0.9), se = b(beats, 3, 1.2);
  return (<g><MGBg kind="navy" T={T} />
    {t > pp && <MGTitle lines={[['PAUSE AND', '#fff', 120], ['PICK', A, 180]]} y={170} a={cl((t - pp) / 0.2)} />}
    <Card x={290} y={850} letter="A" label="ON YOU" k={(t - a) / 0.3} hi={0}><Gift x={0} y={20} s={1.1} /></Card>
    <Card x={790} y={850} letter="B" label="SOMEONE ELSE" k={(t - bb) / 0.3} hi={0}>
      {t > se && <g><MGHead x={-70} y={30} r={70} who={extra(3)} look={[0.4, 0]} mouth="grin" brow="up" bl={BL(T)} /><MGHead x={80} y={50} r={62} who="milo" look={[-0.4, 0]} mouth="smile" bl={BL(T, 0.4)} /></g>}</Card>
    {t > se && <Bill x={540} y={1260} s={0.6} rot={8 * osc(T, 0.9)} />}</g>);
}
/* 3 — snapback: MOST PICK A chip over card A; card B lights up; HAPPIER title + ring on HAPPIER */
function TBTwist({ T, t, beats }) {
  const mp = b(beats, 0, 0.05), bb = b(beats, 1, 0.5), hp = b(beats, 3, 1.1);
  return (<g><MGBg kind="navy" T={T} />
    <Card x={290} y={900} letter="A" label="ON YOU" k={1} hi={0}><Gift x={0} y={20} s={1.1} /></Card>
    <Card x={790} y={900} letter="B" label="SOMEONE ELSE" k={1} hi={t > bb ? 1 : 0}>
      <MGHead x={-70} y={30} r={70} who={extra(3)} look={[0.4, 0]} mouth="grin" brow="up" bl={BL(T)} /><MGHead x={80} y={50} r={62} who="milo" look={[-0.4, 0]} mouth="smile" bl={BL(T, 0.4)} /></Card>
    {t > mp && <MGChip x={290} y={520} text="MOST PICK A" size={44} outline pop={(t - mp) / 0.25} />}
    {t > hp && <MGTitle lines={[['B MAKES YOU', '#fff', 110], ['HAPPIER', A, 190]]} y={170} a={cl((t - hp) / 0.2)} />}
    {t > hp && <MGRing cx={790} cy={900} rx={280} ry={360} p={(t - hp) / 0.5} rot={-4} />}</g>);
}
/* 4 — the study: DUNN, AKNIN & NORTON chip; 46 counts up; $5 and $20 envelopes; SPEND BY 5 PM clock */
function TBStudy({ T, t, beats }) {
  const pp = b(beats, 1, 0.4), e5 = b(beats, 2, 0.8), e20 = b(beats, 3, 1.1), sp = b(beats, 4, 1.5), n = Math.round(46 * EO((t - pp) / 0.5));
  return (<g><MGBg kind="dark" T={T} />
    <MGChip x={540} y={150} text="DUNN, AKNIN & NORTON · 2008" size={38} pop={t / 0.25} />
    {t > pp && <g>{T2(540, 470, 220, A, `${n}`)}{T2(540, 540, 50, '#fff', 'PEOPLE', 'middle', OS)}</g>}
    {t > e5 && <Env x={290} y={800} s={BK((t - e5) / 0.3)} v="5" />}
    {t > e20 && <Env x={790} y={800} s={BK((t - e20) / 0.3)} v="20" />}
    {t > sp && <g transform={`translate(540 1130) scale(${BK((t - sp) / 0.3)})`}><circle r="110" fill="#f4efe4" stroke={K} strokeWidth="10" />
      <line x1="0" y1="0" x2="0" y2="-70" stroke={K} strokeWidth="10" strokeLinecap="round" /><line x1="0" y1="0" x2={60 * Math.sin(2.6 + T * 0.5)} y2={-60 * Math.cos(2.6 + T * 0.5)} stroke={R} strokeWidth="8" strokeLinecap="round" />
      <MGChip x={0} y={170} text="SPEND BY 5 PM" col={R} txt="#fff" size={36} /></g>}</g>);
}
/* 5 — the result: two spenders; a shopping bag for SELF, a coffee handed over for OTHERS; happiness bars rise on HAPPIER */
function TBResult({ T, t, beats }) {
  const o = b(beats, 2, 0.8), ed = b(beats, 3, 1.1), hp = b(beats, 4, 1.5);
  return (<g><MGBg kind="wall" c1="#cfe0d8" c2="#a9c4b8" />
    <MGChip x={290} y={170} text="ON THEMSELVES" size={40} outline pop={t / 0.25} />
    {t > o && <MGChip x={790} y={170} text="ON OTHERS" size={40} pop={(t - o) / 0.25} />}
    <MGPerson x={290} y={1200} s={2.4} who={extra(6)} look={[0, 0.2]} mouth={t > hp ? 'flat' : 'smile'} bl={BL(T)} />
    <rect x="330" y="980" width="110" height="130" rx="10" fill={R} stroke={K} strokeWidth="7" />
    {t > o && <g><MGPerson x={720} y={1200} s={2.4} who={extra(8)} look={[0.6, 0]} mouth={t > hp ? 'grin' : 'smile'} brow={t > hp ? 'up' : 'flat'} bl={BL(T, 0.3)} />
      <MGPerson x={930} y={1200} s={2.2} who={extra(11)} look={[-0.6, 0]} mouth="grin" bl={BL(T, 0.6)} /><MGCup x={830} y={1010} s={0.4} /></g>}
    {t > ed && [[290, 0.35], [790, 0.75]].map(([x, v], i) => { const h = 360 * v * EO((t - (i ? hp : ed)) / 0.6); return (<g key={i}>
      <rect x={x - 50} y={700 - h} width="100" height={h} rx="8" fill={i ? GR : '#9aa3bf'} stroke={K} strokeWidth="7" /></g>); })}
    {t > ed && T2(540, 760, 40, K, 'HAPPINESS THAT EVENING', 'middle', OS)}
    {t > hp && <MGChip x={790} y={290} text="HAPPIER BY EVENING" col={GR} size={36} pop={(t - hp) / 0.25} />}</g>);
}
/* 6 — the prediction: 69 OF 109 counts up; head grid lights about 6 in 10; bubbles 'ME, OBVIOUSLY' on THEMSELVES */
function TBPredict({ T, t, beats }) {
  const y69 = b(beats, 0, 0.05), st = b(beats, 1, 0.4), th = b(beats, 2, 1.0), n = Math.round(69 * EO((t - y69) / 0.6));
  return (<g><MGBg kind="navy" T={T} />
    {T2(540, 260, 180, A, `${n} OF 109`)}{T2(540, 330, 44, '#fff', 'STUDENTS PREDICTED', 'middle', OS)}
    {t > st && <MGHeadGrid T={T} on={12.7 * EO((t - st) / 0.8)} y0={520} dy={200} />}
    {t > th && <MGChip x={540} y={1300} text="'SPEND IT ON ME'" col={R} txt="#fff" size={44} pop={(t - th) / 0.25} />}</g>);
}
/* 7 — payoff: Theo buys Milo lunch: a sandwich lands; Milo grins; $20 WELL SPENT */
function TBPayoff({ T, t, beats }) {
  const bm = b(beats, 1, 0.3), lu = b(beats, 2, 0.7);
  return (<g><MGBg kind="room" />
    <MGPerson x={300} y={1330} s={2.9} who="theo" look={[0.8, -0.2]} mouth={t > lu ? 'grin' : 'smile'} brow="up" bl={BL(T)} />
    <MGPerson x={790} y={1330} s={2.9} who="milo" look={[-0.8, -0.2]} mouth={t > lu ? 'grin' : 'o'} brow="up" blush={t > lu ? 1 : 0} bl={BL(T, 0.4)} />
    {t > bm && <Bill x={540} y={lp(560, 420, EO((t - bm) / 0.4))} s={0.6} rot={-10} />}
    {t > lu && <Sandwich x={540} y={640} s={1.3 * BK((t - lu) / 0.35)} />}
    {t > lu + 0.2 && <MGChip x={540} y={200} text="$20 WELL SPENT" col={GR} size={50} pop={(t - lu - 0.2) / 0.25} />}</g>);
}
/* 8 — end: A OR B? title; Theo's head; dashed send line to a friend grabbing a receipt; GRABS THE BILL chip */
function TBEnd({ T, t, beats }) {
  const sd = b(beats, 1, 0.4), fr = b(beats, 2, 0.7), bl = b(beats, 4, 1.4);
  return (<g><MGBg kind="dark" />
    <MGTitle lines={[['A OR', '#fff', 150], ['B?', A, 220]]} y={200} a={cl(t / 0.25)} />
    <MGHead x={220} y={900} r={95} who="theo" look={[1, 0]} mouth="smile" brow="up" bl={BL(T)} />
    {t > sd && <path d={`M340 900 H${lp(340, 620, EO((t - sd) / 0.5))}`} stroke="#fff" strokeWidth="14" strokeDasharray="34 22" strokeDashoffset={-T * 80} />}
    {t > fr && <MGHead x={850} y={900} r={105} who={extra(4)} look={[-0.4, 0.3]} mouth="grin" brow="up" bl={BL(T, 0.5)} />}
    {t > bl && <g><g transform={`translate(${850 + 20 * osc(T, 0.5)} 1170) rotate(-8) scale(${BK((t - bl) / 0.3)})`}><rect x="-90" y="-110" width="180" height="220" fill="#fff" stroke={K} strokeWidth="7" />
      {[0, 1, 2, 3].map((i) => <line key={i} x1="-60" y1={-70 + i * 40} x2="60" y2={-70 + i * 40} stroke="#9aa3bf" strokeWidth="8" />)}</g>
      <MGChip x={850} y={680} text="GRABS THE BILL" col={GR} size={40} pop={(t - bl) / 0.25} /></g>}</g>);
}

Object.assign(window, { TBHook, TBPick, TBTwist, TBStudy, TBResult, TBPredict, TBPayoff, TBEnd });
})();
