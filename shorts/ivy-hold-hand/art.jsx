// art.jsx — "Scared of the Needle? Hold Someone's Hand" (Ivy ep. 6, experiment log; with Gus).
// Coan, Schaefer & Davidson 2006 (Psychological Science, "Lending a hand"): married women under threat of a mild electric
// shock in an fMRI scanner held their husband's hand, a stranger's hand, or no hand. The husband's hand calmed threat-related
// brain activity the most, a stranger's hand less; the effect was larger in happier marriages. No invented numbers on screen.
// Each scene draws ONLY the 1080×608 panel with xplog-kit.jsx; the engine draws the HUD + caption.
(function () {
const { ACC: A, RED: R, INK: K, CREAM: C, NAVY: N, GREY: G, GREEN: GR, BLUE: BL, clamp: cl, eo: EO, back: BK, osc: OS, hsh, beat: B } = XL;
const blink = (T, ph = 0) => (((T + ph) % 3.4) > 3.26 ? 1 : 0);
const SKIN_IVY = '#F4D3BC', SKIN_GUS = '#B9825A', SKIN_X = '#E2B48E';

/* a cartoon hand reaching from a sleeve; dir 1 = pointing right, -1 = left; open 0..1 spreads the fingers */
function Hand({ x, y, dir = 1, skin = SKIN_IVY, sleeve = '#E4572E', s = 1, open = 0.5 }) {
  return (<g transform={`translate(${x} ${y}) scale(${dir * s} ${s})`}>
    <rect x="-260" y="-46" width="200" height="92" rx="20" fill={sleeve} stroke={K} strokeWidth="7" />
    <rect x="-80" y="-56" width="120" height="112" rx="44" fill={skin} stroke={K} strokeWidth="7" />
    {[-36, -12, 12, 36].map((fy, i) => <rect key={i} x="20" y={fy - 11 + (fy * open * 0.25)} width={64 - Math.abs(i - 1.5) * 8} height="22" rx="11" fill={skin} stroke={K} strokeWidth="6" />)}
    <rect x="-40" y="-82" width="22" height="58" rx="11" fill={skin} stroke={K} strokeWidth="6" transform="rotate(-30 -30 -56)" /></g>);
}
/* two hands clasped in the middle */
function Clasp({ x, y, s = 1, k = 1, left = SKIN_IVY, right = SKIN_GUS, ls = '#E4572E', rs = '#5B8DEF' }) {
  const d = (1 - EO(k)) * 220;
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <Hand x={-70 - d} y={0} dir={1} skin={left} sleeve={ls} open={0.2} />
    <Hand x={70 + d} y={6} dir={-1} skin={right} sleeve={rs} open={0.2} /></g>);
}
/* a syringe */
function Syringe({ x, y, s = 1, rot = 0 }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x="-150" y="-34" width="230" height="68" rx="12" fill="#E8F1FF" stroke={K} strokeWidth="7" />
    {[0, 1, 2, 3].map((i) => <line key={i} x1={-110 + i * 45} y1="-34" x2={-110 + i * 45} y2="-6" stroke={K} strokeWidth="5" />)}
    <rect x="-120" y="-24" width="120" height="48" fill="#9AD8FF" opacity="0.7" />
    <rect x="-210" y="-12" width="60" height="24" fill={G} stroke={K} strokeWidth="6" /><rect x="-232" y="-40" width="22" height="80" rx="6" fill={G} stroke={K} strokeWidth="6" />
    <path d="M80 -14 L110 -14 L110 14 L80 14 Z" fill={G} stroke={K} strokeWidth="6" /><line x1="110" y1="0" x2="230" y2="0" stroke={K} strokeWidth="6" strokeLinecap="round" /></g>);
}
/* a brain blob with a threat "alarm" zone; heat 0..1 */
function Brain({ x, y, s = 1, heat = 1, T = 0 }) {
  const hot = heat * (0.7 + 0.3 * Math.abs(OS(T, 0.4)));
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-170 40 C-200 -60 -120 -150 -20 -140 C40 -190 160 -150 170 -60 C220 -10 190 90 110 100 C60 150 -60 150 -110 110 C-170 110 -190 80 -170 40 Z" fill="#F3B8C4" stroke={K} strokeWidth="8" />
    {[[-80, -60, -20, -20], [20, -90, 60, -30], [-120, 40, -40, 60], [60, 30, 120, 10]].map(([a, b2, c, d], i) => <path key={i} d={`M${a} ${b2} Q${(a + c) / 2 + 20} ${(b2 + d) / 2 - 30} ${c} ${d}`} fill="none" stroke={K} strokeWidth="6" strokeLinecap="round" />)}
    <circle cx="30" cy="30" r={40 + 30 * hot} fill={R} opacity={0.15 + 0.55 * heat} />
    <circle cx="30" cy="30" r="34" fill={heat > 0.4 ? R : '#7FD1A8'} stroke={K} strokeWidth="6" /></g>);
}

/* 1 — hook: waiting room — Ivy in a plastic chair, the clinic door, a NEXT sign */
function XHWait({ T, t, beats }) {
  const b1 = B(beats, 1, 0.5);
  return (<g><XLBg kind="wall" />
    <rect x="690" y="70" width="250" height="440" rx="10" fill="#E9E1CC" stroke={K} strokeWidth="8" /><circle cx="900" cy="300" r="14" fill={A} stroke={K} strokeWidth="5" />
    <XLChip x={815} y={130} text="CLINIC" fill={N} size={28} />
    <rect x="-10" y="510" width="1100" height="110" fill="#2A3358" stroke={K} strokeWidth="6" />
    {[160, 420].map((x, i) => <g key={i}><rect x={x - 100} y={420} width="200" height="40" rx="10" fill={i ? '#7FB3E8' : A} stroke={K} strokeWidth="6" /><rect x={x - 80} y={460} width="16" height="70" fill={K} /><rect x={x + 64} y={460} width="16" height="70" fill={K} /></g>)}
    <XLChar x={420} y={300} s={0.62} who="ivy" mood="worried" look={[12, 0]} bl={blink(T)} sweat />
    <XLPop t={t} at={b1}><g transform="translate(560 150) rotate(-12)"><Syringe x={0} y={0} s={0.7} /></g></XLPop>
    <XLPop t={t} at={B(beats, 2, 1.0)}><XLChip x={560} y={250} text="IN 10 MIN" size={26} /></XLPop></g>);
}
/* 2 — lean: the poster on the wall, read for the sixth time; a tally */
function XHPoster({ T, t, beats }) {
  const n = Math.max(0, Math.min(6, Math.floor(t * 4) + 1));
  return (<g><XLBg kind="wall" />
    <XLCard x={340} y={40} w={400} h={500} r={10} fill="#fff" />
    <XLText x={540} y={110} size={36} fill={R} anchor="middle">WASH YOUR</XLText><XLText x={540} y={155} size={36} fill={R} anchor="middle">HANDS!</XLText>
    <g transform="translate(540 300)"><circle r="90" fill="#9AD8FF" stroke={K} strokeWidth="6" />{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={-50 + i * 25} cy={-20 + hsh(i) * 40} r="14" fill="#fff" stroke={K} strokeWidth="4" />)}</g>
    {[...Array(3)].map((_, i) => <rect key={i} x="390" y={430 + i * 30} width={300 - hsh(i + 4) * 100} height="12" rx="6" fill={G} />)}
    <XLChar x={150} y={420} s={0.55} who="ivy" mood="squint" look={[16, -8]} bl={blink(T)} />
    <g transform="translate(900 200)">{[...Array(n)].map((_, i) => i < 5 ? <line key={i} x1={-60 + i * 26} y1="-50" x2={-60 + i * 26} y2="50" stroke={A} strokeWidth="12" strokeLinecap="round" /> : null)}
      {n >= 5 && <line x1="-80" y1="40" x2="60" y2="-40" stroke={A} strokeWidth="12" strokeLinecap="round" />}
      {n >= 6 && <line x1="90" y1="-50" x2="90" y2="50" stroke={A} strokeWidth="12" strokeLinecap="round" />}</g>
    <XLPop t={t} at={B(beats, 2, 1.0)}><XLStamp x={900} y={380} text="READ 6X" size={34} rot={-8} col={A} /></XLPop></g>);
}
/* 3 — snapback: a spotlight on one empty hand held out */
function XHHand({ T, t, beats }) {
  const b3 = B(beats, 3, 1.4), k = cl((t - b3 + 0.2) / 0.4);
  return (<g><XLBg kind="wallDark" />
    <XLGlow x={540} y={320} r={360} col={A} a={0.2 + 0.4 * k} />
    <g opacity={1 - k * 0.7}><XLSpiral x={250} y={300} r={110} rot={T * 120} col={G} sw={12} /></g>
    <g transform={`translate(540 330) scale(${1 + 0.15 * k})`}><Hand x={-30} y={0} dir={1} skin={SKIN_GUS} sleeve="#5B8DEF" open={0.9} s={1.2} /></g>
    {k > 0 && <XLPop t={t} at={b3}><XLStamp x={820} y={130} text="NOT IN YOUR HEAD" size={30} rot={6} col={A} /></XLPop>}</g>);
}
/* 4 — minute 3: what if it hurts — a giant needle looms */
function XHHurts({ T, t, beats }) {
  const b2 = B(beats, 2, 0.9), z = 0.8 + 0.4 * EO((t - 0.1) / 1.2);
  return (<g><XLBg kind="wall" />
    <g transform={`translate(640 260) scale(${z}) rotate(-20)`}><Syringe x={0} y={0} s={1.3} /></g>
    <XLChar x={190} y={360} s={0.6} who="ivy" mood="wide" look={[14, -8]} bl={0} sweat />
    <XLPop t={t} at={b2}><XLChip x={760} y={500} text="WHAT IF IT HURTS?" fill={R} size={30} /></XLPop></g>);
}
/* 5 — minute 7: what if you faint — the room tilts, stars */
function XHFaint({ T, t, beats }) {
  const rot = OS(T, 1.6) * 5;
  return (<g><XLBg kind="wallDark" />
    <g transform={`rotate(${rot} 540 304)`}><XLChar x={540} y={300} s={0.7} who="ivy" mood="sleepy" look={[0, 0]} bl={0} /></g>
    {[0, 1, 2, 3, 4].map((i) => { const a = T * 2.2 + i * 1.26; return <text key={i} x={540 + Math.cos(a) * 170} y={160 + Math.sin(a) * 50} textAnchor="middle" fontSize="44" fill={A} style={{ fontFamily: XL.FONT, fontWeight: 800 }}>★</text>; })}
    <XLPop t={t} at={B(beats, 2, 0.9)}><XLChip x={850} y={480} text="WHAT IF I FAINT?" fill={R} size={28} /></XLPop></g>);
}
/* 6 — minute 9: the door opens, a nurse's clipboard: IVY? */
function XHName({ T, t, beats }) {
  const b3 = B(beats, 3, 1.3), k = cl((t - b3 + 0.3) / 0.4);
  return (<g><XLBg kind="wall" />
    <rect x="560" y="60" width="300" height="470" fill="#FFF6D8" stroke={K} strokeWidth="8" />
    <rect x="560" y="60" width={300 - 220 * k} height="470" fill="#E9E1CC" stroke={K} strokeWidth="8" />
    {k > 0.3 && <g opacity={k}><XLCard x={660} y={170} w={200} h={250} r={10} /><XLText x={760} y={250} size={34} fill={K} anchor="middle">NEXT:</XLText><XLText x={760} y={310} size={46} fill={R} anchor="middle">IVY</XLText></g>}
    <XLChar x={230} y={320} s={0.64} who="ivy" mood={k > 0.5 ? 'wide' : 'worried'} look={[16, 0]} bl={blink(T)} sweat={k > 0.5} />
    <XLPop t={t} at={b3}><XLStamp x={400} y={90} text="!!" size={60} rot={-6} /></XLPop></g>);
}
/* 7 — the study: a brain scanner with a warning light; SHOCK? */
function XHStudy({ T, t, beats }) {
  const b4 = B(beats, 4, 1.8);
  return (<g><XLBg kind="wallDark" />
    <XLChip x={540} y={70} text="BRAIN SCAN · 2006" fill={A} col={K} size={28} />
    <circle cx="420" cy="330" r="200" fill="#D9DEEC" stroke={K} strokeWidth="9" /><circle cx="420" cy="330" r="110" fill="#10131F" stroke={K} strokeWidth="8" />
    <rect x="300" y="420" width="560" height="60" rx="14" fill="#B8C0D8" stroke={K} strokeWidth="7" />
    <XLAvatar x={420} y={330} r={70} />
    <g transform="translate(820 240)"><circle r="70" fill={t > b4 ? R : '#5C1A1A'} stroke={K} strokeWidth="7" opacity={t > b4 ? 0.7 + 0.3 * Math.abs(OS(T, 0.3)) : 1} />
      <path d="M-14 -40 L14 -40 L6 10 L-6 10 Z M-10 22 h20 v20 h-20 Z" fill="#fff" /></g>
    <XLPop t={t} at={b4}><XLChip x={820} y={370} text="SMALL SHOCK?" fill={R} size={28} /></XLPop>
    <XLText x={540} y={590} size={22} fill={G} anchor="middle">MARRIED WOMEN · fMRI</XLText></g>);
}
/* 8 — three hands: HUSBAND · STRANGER · NONE */
function XHGroups({ T, t, beats }) {
  const card = (x, lab, at, child) => (<XLPop t={t} at={at} key={lab}><g><XLCard x={x - 150} y={90} w={300} h={420} r={20} />{child}
    <XLText x={x} y={470} size={32} fill={K} anchor="middle">{lab}</XLText></g></XLPop>);
  return (<g><XLBg kind="wall" />
    {card(200, 'HUSBAND', 0.1, <Clasp x={200} y={280} s={0.48} right={SKIN_X} rs="#3B2A24" />)}
    {card(540, 'STRANGER', B(beats, 2, 0.9) - 0.2, <Clasp x={540} y={280} s={0.48} right="#C99B74" rs={G} />)}
    {card(880, 'NO HAND', B(beats, 3, 1.4) - 0.1, <g><Hand x={850} y={280} dir={1} skin={SKIN_IVY} sleeve="#E4572E" s={0.48} open={0.6} /></g>)}</g>);
}
/* 9 — result: the brain's alarm cools from red to green with the husband's hand */
function XHCalm({ T, t, beats }) {
  const b3 = B(beats, 3, 1.4), heat = 1 - cl((t - b3 + 0.4) / 0.8);
  return (<g><XLBg kind="wallDark" />
    <Brain x={360} y={300} s={1.2} heat={heat} T={T} />
    <Clasp x={800} y={330} s={0.7} right={SKIN_X} rs="#3B2A24" />
    <XLChip x={360} y={540} text={heat > 0.5 ? 'THREAT ALARM' : 'CALMER'} fill={heat > 0.5 ? R : '#1F9E63'} size={28} />
    <XLText x={800} y={560} size={20} fill={G} anchor="middle">SCHEMATIC</XLText></g>);
}
/* 10 — a stranger's hand: the alarm cools only a little */
function XHStranger({ T, t, beats }) {
  return (<g><XLBg kind="wall" />
    <Brain x={360} y={300} s={1.2} heat={0.62} T={T} />
    <Clasp x={800} y={330} s={0.7} right="#C99B74" rs={G} />
    <XLDial x={800} y={120} r={80} p={0.35 * EO((t - 0.2) / 0.8)} text="A BIT" />
    <XLText x={800} y={560} size={20} fill={G} anchor="middle">SCHEMATIC</XLText></g>);
}
/* 11 — happier marriage, bigger calm: two hearts, two dials */
function XHBond({ T, t, beats }) {
  const b1 = B(beats, 1, 0.6);
  const heart = (x, s, col) => <path d="M0 -30 C-40 -80 -110 -40 0 50 C110 -40 40 -80 0 -30 Z" fill={col} stroke={K} strokeWidth="7" transform={`translate(${x} 250) scale(${s})`} />;
  return (<g><XLBg kind="wallDark" />
    {heart(320, 1.2, '#C9CEDF')}{heart(760, 1.2 + 0.4 * EO((t - b1) / 0.5), R)}
    <XLText x={320} y={440} size={30} anchor="middle" fill={G}>OKAY MARRIAGE</XLText><XLText x={760} y={440} size={30} anchor="middle" fill={A}>HAPPY MARRIAGE</XLText>
    <XLPop t={t} at={b1}><XLChip x={760} y={530} text="MORE CALM" fill="#1F9E63" size={28} /></XLPop>
    <XLText x={540} y={590} size={20} fill={G} anchor="middle">SCHEMATIC</XLText></g>);
}
/* 12 — the truth: two chairs side by side, glow */
function XHAlone({ T, t, beats }) {
  const b2 = B(beats, 2, 0.8), k = cl((t - b2 + 0.2) / 0.5);
  return (<g><XLBg kind="room" />
    <XLGlow x={600} y={330} r={330} col={A} a={0.35 * k} />
    <XLChar x={500} y={330} s={0.6} who="ivy" mood={k > 0.5 ? 'relief' : 'worried'} look={[10, 0]} bl={blink(T)} />
    <g opacity={k}><XLChar x={780} y={340} s={0.6} who="gus" mood="smile" look={[-10, 0]} bl={blink(T, 0.6)} /></g></g>);
}
/* 13 — payoff: Ivy grabs Gus's hand; jab done, a plaster; clock 10:00 */
function XHGrab({ T, t, beats }) {
  const b0 = B(beats, 1, 0.5), b3 = B(beats, 3, 1.5);
  return (<g><XLBg kind="wall" />
    <XLChar x={210} y={330} s={0.62} who="ivy" mood={t > b3 ? 'relief' : 'squint'} look={[14, 0]} bl={blink(T)} />
    <XLChar x={870} y={330} s={0.62} who="gus" mood="smile" look={[-14, 0]} bl={blink(T, 0.6)} />
    <Clasp x={540} y={420} s={0.62} k={cl((t - b0 + 0.3) / 0.4)} left={SKIN_IVY} right={SKIN_GUS} />
    <XLPop t={t} at={b3 - 0.4}><g transform="translate(540 160) rotate(-20)"><rect x="-90" y="-30" width="180" height="60" rx="30" fill="#F0C9A0" stroke={K} strokeWidth="6" /><rect x="-30" y="-30" width="60" height="60" fill="#E7B48A" /></g></XLPop>
    <XLPop t={t} at={b3}><XLStamp x={540} y={290} text="DONE" size={48} rot={-6} col="#1F9E63" /></XLPop></g>);
}
/* 14 — your turn: an empty open hand, a question mark */
function XHAsk({ T, t, beats }) {
  return (<g><XLBg kind="wallDark" />
    <XLGlow x={540} y={300} r={300} col={A} a={0.3} />
    <Hand x={470} y={330} dir={1} skin={SKIN_X} sleeve={G} open={0.9} s={1.1} />
    <XLPop t={t} at={B(beats, 1, 0.5)}><XLText x={800} y={260} size={160} fill={A} anchor="middle">?</XLText></XLPop></g>);
}
/* 15 — share: the paper plane to THAT FRIEND (cards from the example's layout) */
function XHShare({ T, t, beats }) {
  return (<g><XLBg kind="wall" />
    <g transform={`translate(260 300) scale(${BK(t / 0.35)})`}><circle r="120" fill={A} stroke={K} strokeWidth="8" />
      <path d="M-56 6 L60 -48 L20 64 L4 20 Z" fill="#fff" stroke={K} strokeWidth="6" strokeLinejoin="round" /></g>
    <path d={`M420 300 L${420 + 220 * EO((t - 0.2) / 0.5)} 300`} stroke="#fff" strokeWidth="9" strokeDasharray="22 16" />
    <XLPop t={t} at={0.6}><g><XLCard x={700} y={140} w={260} h={330} r={18} /><Clasp x={830} y={270} s={0.34} />
      <XLText x={830} y={430} size={28} fill={K} anchor="middle">THAT FRIEND</XLText></g></XLPop></g>);
}

Object.assign(window, { XHWait, XHPoster, XHHand, XHHurts, XHFaint, XHName, XHStudy, XHGroups, XHCalm, XHStranger, XHBond, XHAlone, XHGrab, XHAsk, XHShare });
})();
