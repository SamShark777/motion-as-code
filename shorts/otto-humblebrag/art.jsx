// art.jsx — "Why Humblebrags Backfire" (Otto ep. 16, with Mae; retro modern illustration).
// Sezer, Gino & Norton 2018 (JPSP 114(1):52-74, "Humblebragging: A distinct - and ineffective - self-presentation
// strategy"): across seven studies, humblebraggers were liked less and seen as less sincere than people who plainly bragged
// or plainly complained (complaint-based humblebrags were even less effective than simply complaining). No numbers on the
// bars (direction only). Full 1080x1920 frames; captions at y ~1540, faces and numbers stay out of y 1420-1660.
// 8 lines / ~79 words; every scene has >= 2 beat-driven events.
(function () {
const { P, clamp: cl, lerp: lp, eo: EO, back: BK, osc, hsh, pts, ink } = RM;
const b = (beats, i, d = 99) => (beats && beats[i] != null ? beats[i] : d);
const OS = "'Oswald', sans-serif", BB = "'Bebas Neue', sans-serif";

/* a phone with a social post: lines of text, a like count row; at (x,y) centre, w x h */
function Post({ x, y, w = 620, h = 520, lines = [], s = 1, rot = 0, likes, name = 'OTTO', del = 0 }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-w / 2 + 14} y={-h / 2 + 14} width={w} height={h} rx="30" fill={P.blk} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="30" fill={P.cream} {...ink(8)} />
    <circle cx={-w / 2 + 70} cy={-h / 2 + 70} r="36" fill={P.blue} {...ink(5)} />
    <text x={-w / 2 + 125} y={-h / 2 + 84} fontFamily={OS} fontWeight="700" fontSize="40" fill={P.blk}>{name}</text>
    {lines.map((l, i) => <text key={i} x={-w / 2 + 40} y={-h / 2 + 180 + i * 64} fontFamily={OS} fontWeight="700" fontSize="50" fill={P.blk}>{l}</text>)}
    {likes != null && <g><path d={`M${-w / 2 + 50} ${h / 2 - 60} c-14 -20 -40 -6 -20 16 l20 18 l20 -18 c20 -22 -6 -36 -20 -16z`} fill={P.red} {...ink(4)} />
      <text x={-w / 2 + 90} y={h / 2 - 44} fontFamily={OS} fontWeight="700" fontSize="40" fill={P.blk}>{likes}</text></g>}
    {del > 0 && <g opacity={cl(del)}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx="30" fill={P.redD} opacity="0.85" />
      <text x="0" y="20" textAnchor="middle" fontFamily={BB} fontSize="110" letterSpacing="6" fill={P.cream}>DELETED</text></g>}</g>);
}
/* a gold trophy; mask = 0..1 a sad-face complaint mask slides over it from above */
function Trophy({ x, y, s = 1, mask = 0, maskOff = 0 }) {
  const my = lp(-420, 0, EO(mask)) + maskOff * 520, mr = maskOff * 0.5;
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-150 -260 H150 Q150 0 0 40 Q-150 0 -150 -260 Z" fill={P.yel} {...ink(8)} />
    <path d="M-150 -220 Q-250 -220 -230 -130 Q-210 -60 -120 -50" fill="none" {...ink(12)} /><path d="M150 -220 Q250 -220 230 -130 Q210 -60 120 -50" fill="none" {...ink(12)} />
    <rect x="-30" y="40" width="60" height="90" fill={P.yel} {...ink(7)} /><rect x="-120" y="130" width="240" height="60" fill={P.blk} />
    <path d="M-60 -200 L-40 -120" stroke={P.cream} strokeWidth="14" strokeLinecap="round" opacity="0.7" />
    {mask > 0 && <g transform={`translate(0 ${my}) rotate(${mr * 57})`} opacity={1 - cl(maskOff * 1.4)}>
      <path d="M-170 -300 Q0 -360 170 -300 Q190 -120 0 -20 Q-190 -120 -170 -300 Z" fill={P.cream} {...ink(8)} />
      <path d="M-100 -220 l50 18 M100 -220 l-50 18" {...ink(9)} /><circle cx="-70" cy="-180" r="16" fill={P.blk} /><circle cx="70" cy="-180" r="16" fill={P.blk} />
      <path d="M-60 -90 Q0 -130 60 -90" fill="none" {...ink(9)} /><path d="M-170 -260 L-240 -280 M170 -260 L240 -280" {...ink(5)} /></g>}</g>);
}
/* three speech cards (BRAG / COMPLAINT / HUMBLEBRAG) */
const CARDS = [['BRAG', P.yel, '"I GOT PROMOTED!"'], ['COMPLAINT', P.pink, '"SO TIRED."'], ['HUMBLEBRAG', P.cream, '"SO TIRED FROM MY PROMOTION."']];
function Card({ x, y, i, k = 1, w = 840 }) {
  if (k <= 0) return null;
  const [lab, col, txt] = CARDS[i];
  return (<g transform={`translate(${x + (1 - EO(k)) * 900} ${y})`}>
    <rect x={-w / 2 + 10} y={-80} width={w} height={170} fill={P.blk} /><rect x={-w / 2} y={-90} width={w} height={170} fill={col} {...ink(6)} />
    <text x={-w / 2 + 30} y={-40} fontFamily={OS} fontWeight="700" fontSize="34" letterSpacing="3" fill={P.redD}>{lab}</text>
    <text x={-w / 2 + 30} y={40} fontFamily={BB} fontSize={txt.length > 22 ? 48 : 76} letterSpacing="3" fill={P.blk}>{txt}</text></g>);
}

/* 1 — hook: Otto smug, his post pops beside him, then #BLESSED and a sleepy emoji badge */
function HBHook({ T, t, beats }) {
  const po = b(beats, 1, 0.6), kn = b(beats, 3, 1.6);
  return (<g><RMBg kind="red" />
    <RMChip x={540} y={170} text="POSTED 9:02 AM" size={42} pop={t / 0.25} />
    <RMOtto x={290} y={560} s={0.7} mouth="smile" brow={t > kn ? 'up' : 'flat'} lid={0.55} look={[0.7, 0]} />
    {t > po && <Post x={720} y={1060} w={620} h={560} s={BK((t - po) / 0.3) * 0.95} rot={3} lines={['SO TIRED OF', 'BEING ASKED TO', 'GIVE KEYNOTES.', 'UGH.']} likes={t > kn ? '3' : null} />}
    {t > kn && <RMChip x={760} y={1340} text="#BLESSED" size={52} col={P.yel} pop={(t - kn) / 0.25} rot={0.05} />}</g>);
}
/* 2 — you: your own post being typed; a trophy appears, a complaint mask slides down over it */
function HBYou({ T, t, beats }) {
  const ty = b(beats, 0, 0.1), tr = b(beats, 2, 1.0), mk = b(beats, 3, 1.5);
  const W3 = ['UGH, SO BUSY', 'SINCE THE', 'PROMOTION'];
  let n = Math.max(0, Math.floor((t - ty) * 30));
  const lines3 = W3.map((w) => { const s2 = w.slice(0, Math.max(0, n)); n -= w.length + 1; return s2; });
  return (<g><RMBg kind="blue" />
    <Post x={540} y={430} w={760} h={480} name="YOU" lines={[lines3[0], lines3[1], lines3[2] + (Math.floor(T * 3) % 2 ? '|' : '')]} />
    {t > tr && <g transform={`translate(0 ${(1 - EO((t - tr) / 0.4)) * 600})`}><Trophy x={540} y={1180} s={0.95} mask={(t - mk) / 0.45} /></g>}
    {t > mk && <RMChip x={830} y={860} text="DISGUISE ON" size={40} col={P.pink} pop={(t - mk - 0.2) / 0.25} rot={0.06} />}</g>);
}
/* 3 — snapback: a 3-step podium: BRAG, COMPLAINT on top steps; HUMBLEBRAG drops to the floor with a red X; LEAST LIKED */
function HBTwist({ T, t, beats }) {
  const md = b(beats, 0, 0.1), dr = b(beats, 2, 1.0), k = EO((t - dr) / 0.4);
  return (<g><RMBg kind="redDark" />
    <RMChip x={540} y={330} text="FEELS MODEST?" size={50} col={P.cream} pop={(t - md) / 0.25} />
    <rect x={160} y={930} width={260} height={420} fill={P.yel} {...ink(8)} /><rect x={420} y={780} width={260} height={570} fill={P.yel} {...ink(8)} /><rect x={680} y={1050} width={260} height={300} fill={P.yel} {...ink(8)} />
    <text x={290} y={1180} textAnchor="middle" fontFamily={BB} fontSize="120" fill={P.blk}>2</text><text x={550} y={1040} textAnchor="middle" fontFamily={BB} fontSize="140" fill={P.blk}>1</text><text x={810} y={1240} textAnchor="middle" fontFamily={BB} fontSize="110" fill={P.blk}>3</text>
    <RMChip x={550} y={710} text="COMPLAINT" size={40} col={P.pink} pop={1} /><RMChip x={290} y={860} text="BRAG" size={40} col={P.cream} pop={1} />
    <g transform={`translate(${lp(810, 900, k)} ${lp(970, 1780, k)}) rotate(${k * 18})`}><RMChip x={0} y={0} text="HUMBLEBRAG" size={40} col={P.cream} pop={1} /></g>
    {t > dr && <RMChip x={540} y={480} text="LEAST LIKED" size={64} col={P.yel} pop={(t - dr - 0.15) / 0.25} rot={-0.05} />}
    {t > dr + 0.3 && <path d="M780 1700 L1020 1860 M1020 1700 L780 1860" stroke={P.cyan} strokeWidth="18" strokeLinecap="round" opacity={EO((t - dr - 0.3) / 0.3)} style={{ filter: 'drop-shadow(0 0 10px #8FEFFF)' }} />}</g>);
}
/* 4 — the study: grid-paper lab sheet, three speech cards slide in on beats */
function HBStudy({ T, t, beats }) {
  const c1 = b(beats, 2, 0.9), c2 = b(beats, 3, 1.5), c3 = b(beats, 4, 2.1);
  return (<g><RMBg kind="blue" /><RMGrid x={60} y={230} w={960} h={1150} />
    <RMChip x={540} y={170} text="2018 · SEZER, GINO & NORTON" size={38} pop={t / 0.25} />
    <text x={540} y={360} textAnchor="middle" fontFamily={BB} fontSize="80" letterSpacing="6" fill={P.blk}>WHO DO YOU LIKE?</text>
    <Card x={540} y={560} i={0} k={(t - c1) / 0.35} /><Card x={540} y={830} i={1} k={(t - c2) / 0.35} /><Card x={540} y={1100} i={2} k={(t - c3) / 0.35} />
    {t > c3 + 0.3 && <path d={`M100 1100 Q60 1000 110 960`} fill="none" stroke={P.red} strokeWidth="10" strokeLinecap="round" />}</g>);
}
/* 5 — the result: bars for LIKED and SINCERE (brag / complaint / humblebrag), humblebrag lowest; FAKE? stamp */
function HBResult({ T, t, beats }) {
  const g1 = b(beats, 1, 0.5), g2 = b(beats, 3, 1.4);
  const bars = (x0, k, vals) => vals.map((v, i) => { const h = 520 * v * EO(k); const col = [P.yel, P.pink, P.cream][i];
    return <g key={i}><rect x={x0 + i * 140} y={1300 - h} width={110} height={Math.max(0, h)} fill={col} {...ink(6)} />
      <text x={x0 + i * 140 + 55} y={1360} textAnchor="middle" fontFamily={OS} fontWeight="700" fontSize="30" fill={P.cream}>{['BRAG', 'MOAN', 'H-BRAG'][i]}</text></g>; });
  return (<g><RMBg kind="red" />
    <path d="M80 1300 H1000" {...ink(8)} />
    <text x={270} y={640} textAnchor="middle" fontFamily={BB} fontSize="84" letterSpacing="5" fill={P.cream}>LIKED</text>{bars(70, (t - g1) / 0.6, [0.7, 0.85, 0.45])}
    <text x={810} y={640} textAnchor="middle" fontFamily={BB} fontSize="84" letterSpacing="5" fill={P.cream}>SINCERE</text>{bars(610, (t - g2) / 0.6, [0.65, 0.95, 0.4])}
    {t > g2 + 0.4 && <RMChip x={540} y={330} text="LOWEST ON BOTH" size={54} col={P.yel} pop={(t - g2 - 0.4) / 0.25} rot={0.04} />}
    <text x={1040} y={1400} textAnchor="end" fontFamily={OS} fontWeight="700" fontSize="22" fill={P.cream} opacity="0.75">ILLUSTRATIVE · DIRECTION ONLY</text></g>);
}
/* 6 — the effect: HUMBLEBRAG title; the mask falls off the trophy; FAKE chip */
function HBName({ T, t, beats }) {
  const ti = b(beats, 1, 0.4), off = b(beats, 3, 1.4), fk = b(beats, 4, 1.9);
  return (<g><RMBg kind="blue" />
    {t > ti && <RMTitle lines={[['HUMBLE', P.cream, 190], ['BRAG', P.yel, 190]]} y={300} a={cl((t - ti) / 0.2)} />}
    <Trophy x={540} y={1190} s={0.95} mask={1} maskOff={cl((t - off) / 0.6)} />
    {t > off && <RMChip x={290} y={1020} text="THE BRAG" size={44} col={P.yel} pop={(t - off - 0.2) / 0.25} rot={-0.06} />}
    {t > fk && <RMChip x={800} y={1320} text="+ THE FAKE" size={44} col={P.pink} pop={(t - fk) / 0.25} rot={0.06} />}</g>);
}
/* 7 — payoff: the old post gets DELETED, the plain post pops; Mae claps, smiley badges pop */
function HBPayoff({ T, t, beats }) {
  const dl = b(beats, 0, 0.1), np = b(beats, 1, 0.8), cl2 = b(beats, 3, 1.9);
  return (<g><RMBg kind="red" />
    {t < np ? <Post x={540} y={560} w={760} h={460} lines={['SO TIRED OF', 'BEING ASKED TO', 'GIVE KEYNOTES.']} del={(t - dl - 0.2) / 0.3} />
      : <Post x={540} y={560} w={760} h={460} s={BK((t - np) / 0.3)} lines={['GIVING A KEYNOTE', 'ON FRIDAY.', 'PROUD!']} likes={t > cl2 ? '♥♥♥' : null} />}
    <RMOtto x={260} y={1000} s={0.5} mouth="smile" brow="up" lid={0.25} look={[0.6, -0.3]} />
    <RMMae x={810} y={990} s={0.5} mouth={t > cl2 ? 'open' : 'smile'} brow="up" lid={0.2} look={[-0.6, -0.3]} />
    {t > cl2 && [0, 1].map((sd) => <g key={sd} transform={`translate(${810 + (sd ? 70 : -70) * (1 - 0.6 * Math.abs(osc(T, 0.25)))} 1330) rotate(${sd ? -20 : 20})`}><ellipse rx="46" ry="62" fill={P.yel} {...ink(6)} /></g>)}
    {t > cl2 && [0, 1, 2].map((i) => <RMBadge key={i} x={640 + i * 150} y={830 - (i % 2) * 60} r={52} k={(t - cl2 - i * 0.12) / 0.3} />)}</g>);
}
/* 8 — end: comment box + #SO BLESSED speech bubble; Otto and Mae look at it */
function HBEnd({ T, t, beats }) {
  const cm = b(beats, 0, 0.1), sh = b(beats, 2, 1.0), bl = b(beats, 4, 1.8);
  return (<g><RMBg kind="blue" />
    <g transform={`translate(0 ${(1 - EO((t - cm) / 0.4)) * -300})`}><rect x={130} y={230} width={820} height={300} fill={P.blk} transform="translate(12 12)" /><rect x={130} y={230} width={820} height={300} fill={P.cream} {...ink(8)} />
      <text x={170} y={310} fontFamily={OS} fontWeight="700" fontSize="40" fill={P.redD}>YOUR COMMENT:</text>
      <text x={170} y={420} fontFamily={BB} fontSize="68" letterSpacing="3" fill={P.blk}>{'WORST HUMBLEBRAG?' + (Math.floor(T * 3) % 2 ? '|' : '')}</text></g>
    {t > sh && <RMChip x={540} y={680} text="SEND IT TO THEM ➜" size={46} col={P.yel} pop={(t - sh) / 0.25} rot={-0.03} />}
    <RMOtto x={290} y={980} s={0.5} mouth="flat" brow="up" lid={0.4} look={[0.6, -0.6]} />
    <RMMae x={800} y={980} s={0.5} mouth="smile" brow="flat" lid={0.3} look={[-0.6, -0.6]} />
    <RMSpeech x={560} y={1780} text="#SO BLESSED" size={84} col={P.yel} k={(t - bl) / 0.3} /></g>);
}

Object.assign(window, { HBHook, HBYou, HBTwist, HBStudy, HBResult, HBName, HBPayoff, HBEnd });
})();
