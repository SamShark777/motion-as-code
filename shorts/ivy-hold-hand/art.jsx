// art.jsx — "Scared of the Needle? Hold Someone's Hand" (Ivy ep. 6, experiment log; with Gus).
// Coan, Schaefer & Davidson 2006 (Psychological Science, "Lending a hand"): married women under threat of a mild electric
// shock in an fMRI scanner held their husband's hand, a stranger's hand, or no hand. The husband's hand calmed threat-related
// brain activity the most, a stranger's hand less; the effect was larger in happier marriages. No invented numbers on screen.
// 2026-12-01: cut to 9 lines / 85 words (retention reset), every scene has ≥ 2 beat-driven events.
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

/* 1 — hook: waiting room. beat1 syringe pops, beat2 "IN 10 MIN" chip, beat3 Ivy's face goes wide + sweat, slow push-in */
function XHWait({ T, t, beats }) {
  const b1 = B(beats, 1, 0.5), b2 = B(beats, 2, 1.0), b3 = B(beats, 3, 1.6), z = 1 + 0.06 * cl(t / 3);
  return (<g><XLBg kind="wall" /><g transform={`translate(540 304) scale(${z}) translate(-540 -304)`}>
    <rect x="690" y="70" width="250" height="440" rx="10" fill="#E9E1CC" stroke={K} strokeWidth="8" /><circle cx="900" cy="300" r="14" fill={A} stroke={K} strokeWidth="5" />
    <XLChip x={815} y={130} text="CLINIC" fill={N} size={28} />
    <rect x="-10" y="510" width="1100" height="110" fill="#2A3358" stroke={K} strokeWidth="6" />
    {[160, 420].map((x, i) => <g key={i}><rect x={x - 100} y={420} width="200" height="40" rx="10" fill={i ? '#7FB3E8' : A} stroke={K} strokeWidth="6" /><rect x={x - 80} y={460} width="16" height="70" fill={K} /><rect x={x + 64} y={460} width="16" height="70" fill={K} /></g>)}
    <XLChar x={420} y={300} s={0.62} who="ivy" mood={t >= b3 ? 'wide' : 'worried'} look={[12, 0]} bl={t >= b3 ? 0 : blink(T)} sweat={t >= b3} />
    <XLPop t={t} at={b1}><g transform="translate(560 150) rotate(-12)"><Syringe x={0} y={0} s={0.7} /></g></XLPop>
    <XLPop t={t} at={b2}><XLChip x={560} y={250} text="IN 10 MIN" size={26} /></XLPop></g></g>);
}
/* 2 — lean: beat1 the needle looms + red "WHAT IF IT HURTS?", beat2 a spiral starts, beat3 cut-in: CALM. CALM. CALM. note, Ivy squints */
function XHWhatIf({ T, t, beats }) {
  const b1 = B(beats, 1, 0.5), b2 = B(beats, 2, 1.0), b3 = B(beats, 3, 1.4);
  const z = 0.8 + 0.35 * EO((t - b1 + 0.2) / 0.8);
  return (<g><XLBg kind="wall" />
    <g transform={`translate(660 250) scale(${z}) rotate(-20)`}><Syringe x={0} y={0} s={1.2} /></g>
    <XLChar x={190} y={360} s={0.6} who="ivy" mood={t >= b3 ? 'squint' : 'wide'} look={[14, -8]} bl={0} sweat />
    <XLPop t={t} at={b1}><XLChip x={760} y={500} text="WHAT IF IT HURTS?" fill={R} size={30} /></XLPop>
    {t >= b2 && <g opacity={cl((t - b2) / 0.3)}><XLSpiral x={190} y={110} r={70} rot={T * 160} col={A} sw={10} /></g>}
    <XLPop t={t} at={b3}><g transform="rotate(-5 520 170)"><XLCard x={380} y={70} w={300} h={200} r={14} fill="#fff" />
      {['CALM.', 'CALM.', 'CALM.'].map((w, i) => <XLText key={i} x={530} y={130 + i * 52} size={36} fill={K} anchor="middle">{w}</XLText>)}</g></XLPop></g>);
}
/* 3 — snapback: beat1 the CALM-DOWN thought gets a red X, beat2 spotlight + an open hand zooms in, stamp */
function XHHand({ T, t, beats }) {
  const b1 = B(beats, 1, 0.6), b2 = B(beats, 2, 1.2), k = cl((t - b2 + 0.1) / 0.4);
  return (<g><XLBg kind="wallDark" />
    <XLGlow x={540} y={320} r={360} col={A} a={0.1 + 0.45 * k} />
    <g opacity={1 - k * 0.85}><XLSpiral x={250} y={300} r={110} rot={T * 120} col={G} sw={12} />
      <g transform="translate(250 300)"><ellipse rx="190" ry="90" fill="#fff" stroke={K} strokeWidth="7" opacity="0.9" /><XLText x={0} y={14} size={40} fill={K} anchor="middle">CALM DOWN</XLText>
        <XLPop t={t} at={b1}><g><line x1="-150" y1="-70" x2="150" y2="70" stroke={R} strokeWidth="18" strokeLinecap="round" /><line x1="150" y1="-70" x2="-150" y2="70" stroke={R} strokeWidth="18" strokeLinecap="round" /></g></XLPop></g></g>
    {t >= b2 - 0.1 && <g transform={`translate(560 330) scale(${0.3 + 0.9 * BK(k)})`}><Hand x={-30} y={0} dir={1} skin={SKIN_GUS} sleeve="#5B8DEF" open={0.9} s={1.2} /></g>}
    <XLPop t={t} at={b2 + 0.25}><XLStamp x={830} y={120} text="NOT IN YOUR HEAD" size={30} rot={6} col={A} /></XLPop></g>);
}
/* 4 — the study: beat1 scanner slides in, beat2 the subject pops in, beat3 the warning light flashes + SHOCK? chip */
function XHStudy({ T, t, beats }) {
  const b1 = B(beats, 1, 0.5), b2 = B(beats, 2, 1.0), b3 = B(beats, 3, 1.5);
  const dx = (1 - EO((t - b1 + 0.2) / 0.5)) * -700;
  return (<g><XLBg kind="wallDark" />
    <XLChip x={540} y={60} text="BRAIN SCAN · 2006" fill={A} col={K} size={28} />
    <g transform={`translate(${dx} 0)`}><circle cx="420" cy="330" r="200" fill="#D9DEEC" stroke={K} strokeWidth="9" /><circle cx="420" cy="330" r="110" fill="#10131F" stroke={K} strokeWidth="8" />
      <rect x="300" y="420" width="560" height="60" rx="14" fill="#B8C0D8" stroke={K} strokeWidth="7" />
      <XLPop t={t} at={b2}><XLAvatar x={420} y={330} r={70} /></XLPop></g>
    <g transform="translate(820 240)"><circle r="70" fill={t > b3 ? R : '#5C1A1A'} stroke={K} strokeWidth="7" opacity={t > b3 ? 0.7 + 0.3 * Math.abs(OS(T, 0.3)) : 1} />
      <path d="M-14 -40 L14 -40 L6 10 L-6 10 Z M-10 22 h20 v20 h-20 Z" fill="#fff" /></g>
    <XLPop t={t} at={b3}><XLChip x={820} y={370} text="SMALL SHOCK?" fill={R} size={28} /></XLPop>
    <XLText x={540} y={590} size={22} fill={G} anchor="middle">MARRIED WOMEN · fMRI</XLText></g>);
}
/* 5 — three hands: HUSBAND · STRANGER · NONE pop on beats 1, 2, 3 */
function XHGroups({ T, t, beats }) {
  const card = (x, lab, at, child) => (<XLPop t={t} at={at} key={lab}><g><XLCard x={x - 150} y={90} w={300} h={420} r={20} />{child}
    <XLText x={x} y={470} size={32} fill={K} anchor="middle">{lab}</XLText></g></XLPop>);
  return (<g><XLBg kind="wall" />
    {card(200, 'HUSBAND', B(beats, 1, 0.4) - 0.1, <Clasp x={200} y={280} s={0.48} right={SKIN_X} rs="#3B2A24" />)}
    {card(540, 'STRANGER', B(beats, 2, 0.9) - 0.1, <Clasp x={540} y={280} s={0.48} right="#C99B74" rs={G} />)}
    {card(880, 'NO HAND', B(beats, 3, 1.4) - 0.1, <g><Hand x={850} y={280} dir={1} skin={SKIN_IVY} sleeve="#E4572E" s={0.48} open={0.6} /></g>)}</g>);
}
/* 6 — result: beat2 the alarm cools to green with the husband's hand; beat3 cut to the stranger's hand, alarm only half-cools, dial "A BIT" */
function XHCalm({ T, t, beats }) {
  const b2 = B(beats, 2, 0.9), b3 = B(beats, 3, 1.5), str = t >= b3;
  const heat = str ? 0.62 : 1 - cl((t - b2 + 0.3) / 0.6);
  return (<g><XLBg kind={str ? 'wall' : 'wallDark'} />
    <Brain x={360} y={300} s={1.2} heat={heat} T={T} />
    {str ? <Clasp x={800} y={330} s={0.7} right="#C99B74" rs={G} /> : <Clasp x={800} y={330} s={0.7} right={SKIN_X} rs="#3B2A24" />}
    <XLChip x={800} y={530} text={str ? 'STRANGER' : 'HUSBAND'} fill={N} size={26} />
    <XLChip x={360} y={540} text={heat > 0.7 ? 'THREAT ALARM' : str ? 'A LITTLE CALMER' : 'CALMER'} fill={heat > 0.7 ? R : '#1F9E63'} size={28} />
    {str && <XLPop t={t} at={b3 + 0.1}><XLDial x={800} y={120} r={80} p={0.35 * EO((t - b3) / 0.6)} text="A BIT" /></XLPop>}
    <XLText x={540} y={595} size={20} fill={G} anchor="middle">SCHEMATIC</XLText></g>);
}
/* 7 — the truth: beat1 Gus slides in with a glow + SOCIAL chip, beat2 Ivy relaxes */
function XHAlone({ T, t, beats }) {
  const b1 = B(beats, 1, 0.4), b2 = B(beats, 2, 0.9), k = cl((t - b1 + 0.1) / 0.4);
  return (<g><XLBg kind="room" />
    <XLGlow x={600} y={330} r={330} col={A} a={0.35 * k} />
    <XLChar x={500} y={330} s={0.6} who="ivy" mood={t >= b2 ? 'relief' : 'worried'} look={[10, 0]} bl={blink(T)} />
    <g opacity={k} transform={`translate(${(1 - EO(k)) * 200} 0)`}><XLChar x={780} y={340} s={0.6} who="gus" mood="smile" look={[-10, 0]} bl={blink(T, 0.6)} /></g>
    <XLPop t={t} at={b1}><XLChip x={640} y={80} text="CALM IS SOCIAL" fill={A} col={K} size={30} /></XLPop></g>);
}
/* 8 — payoff: beat1 the hands clasp, beat2 plaster + DONE, beat3 Ivy relieved; clock 10:00 */
function XHGrab({ T, t, beats }) {
  const b1 = B(beats, 1, 0.4), b2 = B(beats, 2, 1.0), b3 = B(beats, 3, 1.5);
  return (<g><XLBg kind="wall" />
    <XLChar x={210} y={330} s={0.62} who="ivy" mood={t >= b3 ? 'relief' : 'squint'} look={[14, 0]} bl={blink(T)} />
    <XLChar x={870} y={330} s={0.62} who="gus" mood="smile" look={[-14, 0]} bl={blink(T, 0.6)} />
    <Clasp x={540} y={420} s={0.62} k={cl((t - b1 + 0.3) / 0.4)} left={SKIN_IVY} right={SKIN_GUS} />
    <XLPop t={t} at={b2}><g transform="translate(540 160) rotate(-20)"><rect x="-90" y="-30" width="180" height="60" rx="30" fill="#F0C9A0" stroke={K} strokeWidth="6" /><rect x="-30" y="-30" width="60" height="60" fill="#E7B48A" /></g></XLPop>
    <XLPop t={t} at={b2 + 0.25}><XLStamp x={540} y={290} text="DONE" size={48} rot={-6} col="#1F9E63" /></XLPop></g>);
}
/* 9 — ask + share: open hand and "?" (beats 0–1), then beat2 cut to the paper plane flying to THAT FRIEND (beat3 card) */
function XHShare({ T, t, beats }) {
  const b1 = B(beats, 1, 0.5), b2 = B(beats, 2, 1.2), b3 = B(beats, 3, 1.6);
  if (t < b2) return (<g><XLBg kind="wallDark" />
    <XLGlow x={540} y={300} r={300} col={A} a={0.3} />
    <Hand x={470} y={330} dir={1} skin={SKIN_X} sleeve={G} open={0.9} s={1.1} />
    <XLPop t={t} at={b1}><XLText x={800} y={260} size={160} fill={A} anchor="middle">?</XLText></XLPop></g>);
  const u = t - b2;
  return (<g><XLBg kind="wall" />
    <g transform={`translate(260 300) scale(${BK(u / 0.35)})`}><circle r="120" fill={A} stroke={K} strokeWidth="8" />
      <path d="M-56 6 L60 -48 L20 64 L4 20 Z" fill="#fff" stroke={K} strokeWidth="6" strokeLinejoin="round" /></g>
    <path d={`M420 300 L${420 + 220 * EO((u - 0.1) / 0.5)} 300`} stroke="#fff" strokeWidth="9" strokeDasharray="22 16" />
    <XLPop t={t} at={b3}><g><XLCard x={700} y={140} w={260} h={330} r={18} /><Clasp x={830} y={270} s={0.34} />
      <XLText x={830} y={430} size={28} fill={K} anchor="middle">THAT FRIEND</XLText></g></XLPop></g>);
}

Object.assign(window, { XHWait, XHWhatIf, XHHand, XHStudy, XHGroups, XHCalm, XHAlone, XHGrab, XHShare });
})();
