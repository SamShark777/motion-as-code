// art.jsx — "Ads Make Shows More Fun? Pause and Pick" (Ivy ep. 10, experiment log; Gus cameo; pattern: test).
// Nelson, Meyvis & Galak 2009 (Journal of Consumer Research 36:160, "Enhancing the television-viewing experience through
// commercial interruptions"): people watched shows (e.g. the sitcom Taxi) with or without commercial breaks; they disliked
// the ads but enjoyed the show more when it was interrupted, because we adapt to pleasant experiences and a break disrupts
// that adaptation. No numbers shown (the sources give none), so the fun meter shows direction only. Panel 1080x608 only;
// 8 lines / ~76 words; >= 2 beat-driven events per panel.
(function () {
const { ACC: A, RED: R, INK: K, CREAM: C, NAVY: N, GREY: G, GREEN: GR, clamp: cl, eo: EO, osc: OS, beat: B, lerp: lp, hsh } = XL;
const blink = (T, ph = 0) => (((T + ph) % 3.4) > 3.26 ? 1 : 0);

/* a TV at (x,y) top-left, w x h; mode: 'show' (sitcom: two avatars on a sofa + a taxi sign), 'ad' (AD card), 'off' */
function TV({ x, y, w = 520, h = 340, mode = 'show', T = 0, label }) {
  const sx = x + 24, sy = y + 24, sw = w - 48, sh = h - 48;
  return (<g><rect x={x + 10} y={y + 12} width={w} height={h} rx="26" fill="#000" opacity="0.3" />
    <rect x={x} y={y} width={w} height={h} rx="26" fill={N} stroke={K} strokeWidth="8" />
    <rect x={sx} y={sy} width={sw} height={sh} rx="14" fill={mode === 'ad' ? A : mode === 'off' ? '#0C1128' : '#CFE6FF'} stroke={K} strokeWidth="5" />
    {mode === 'show' && <g><rect x={sx + 30} y={sy + sh - 110} width={sw - 60} height="70" rx="16" fill={R} stroke={K} strokeWidth="5" />
      <XLAvatar x={sx + sw * 0.36} y={sy + sh - 125 + 4 * OS(T, 0.7)} r={32} /><XLAvatar x={sx + sw * 0.64} y={sy + sh - 125 + 4 * OS(T, 0.8, 0.4)} r={32} />
      <rect x={sx + sw / 2 - 60} y={sy + 20} width="120" height="44" rx="8" fill={A} stroke={K} strokeWidth="5" /><XLText x={sx + sw / 2} y={sy + 52} size={24} fill={K} anchor="middle">TAXI</XLText></g>}
    {mode === 'ad' && <g><XLText x={sx + sw / 2} y={sy + sh / 2 + 24} size={74} fill={K} anchor="middle">AD</XLText><XLText x={sx + sw / 2} y={sy + sh / 2 + 70} size={24} fill={K} anchor="middle">BUY NOW!!</XLText></g>}
    <rect x={x + w / 2 - 70} y={y + h} width="140" height="30" fill={K} />
    {label && <XLText x={x + w / 2} y={y + h + 74} size={30} fill="#fff" anchor="middle">{label}</XLText>}</g>);
}
/* a fun meter: vertical bar that drains over time, level 0..1 */
function Meter({ x, y, h = 360, level, col = GR, label = 'FUN' }) {
  const lh = h * cl(level);
  return (<g><rect x={x} y={y} width="70" height={h} rx="16" fill={C} stroke={K} strokeWidth="6" />
    <rect x={x + 8} y={y + h - lh + 4} width="54" height={Math.max(0, lh - 8)} rx="10" fill={col} />
    <XLText x={x + 35} y={y + h + 44} size={26} fill="#fff" anchor="middle">{label}</XLText></g>);
}

/* 1 — hook: Ivy on the sofa with popcorn, TV shows the sitcom; at AD the screen snaps to the ad; Ivy squints, GROAN chip */
function ABHook({ T, t, beats }) {
  const ad = B(beats, 2, 0.9), gr = B(beats, 4, 1.9);
  return (<g><XLBg kind="room" />
    <TV x={60} y={70} w={520} h={340} mode={t > ad ? 'ad' : 'show'} T={T} />
    <rect x={600} y={410} width={440} height={170} rx="30" fill={R} stroke={K} strokeWidth="7" />
    <XLChar x={820} y={400} s={0.62} who="ivy" mood={t > gr ? 'squint' : t > ad ? 'wide' : 'smile'} look={[-16, -4]} bl={blink(T)} />
    <g transform="translate(980 470)"><path d="M-40 -20 L40 -20 L30 60 L-30 60 Z" fill="#fff" stroke={K} strokeWidth="6" />{[...Array(5)].map((_, i) => <circle key={i} cx={-28 + i * 14} cy={-26 - (i % 2) * 10} r="13" fill={C} stroke={K} strokeWidth="4" />)}</g>
    <XLPop t={t} at={ad}><XLStamp x={320} y={60} text="AD BREAK" size={40} rot={-5} /></XLPop>
    <XLPop t={t} at={gr}><XLChip x={820} y={90} text="UGHHH" fill={G} col={K} size={32} rot={4} /></XLPop></g>);
}
/* 2 — the pick: A = TV with NO ADS, B = TV with AD BREAKS; a question chip; a timer ring ticks */
function ABPick({ T, t, beats }) {
  const qa = B(beats, 1, 0.5), a = B(beats, 2, 1.0), bb = B(beats, 4, 1.9);
  return (<g><XLBg kind="wall" />
    <XLPop t={t} at={qa}><XLChip x={540} y={60} text="MORE FUN?" fill={A} col={K} size={34} /></XLPop>
    <XLPop t={t} at={a}><g><TV x={70} y={130} w={400} h={270} mode="show" T={T} /><XLText x={270} y={480} size={44} fill={A} anchor="middle">A · NO ADS</XLText></g></XLPop>
    <XLPop t={t} at={bb}><g><TV x={610} y={130} w={400} h={270} mode={Math.floor(T * 1.5) % 2 ? 'ad' : 'show'} T={T} /><XLText x={810} y={480} size={44} fill={A} anchor="middle">B · WITH ADS</XLText></g></XLPop>
    {t > bb && <XLDial x={540} y={540} r={50} p={cl((t - bb) / 1.2)} />}</g>);
}
/* 3 — snapback: A gets a red X, B glows and gets the ring; Ivy wide-eyed peeks in */
function ABTwist({ T, t, beats }) {
  const ob = B(beats, 1, 0.5), b = B(beats, 2, 1.0), k = EO((t - b) / 0.5);
  return (<g><XLBg kind="wallDark" />
    <g opacity={t > b ? 0.5 : 1}><TV x={60} y={140} w={380} h={260} mode="show" T={T} /><XLText x={250} y={470} size={40} fill="#fff" anchor="middle">A</XLText></g>
    <XLPop t={t} at={ob}><XLChip x={250} y={90} text="OBVIOUSLY?" fill={G} col={K} size={28} rot={-4} /></XLPop>
    {t > b && <path d="M100 170 L400 380 M400 170 L100 380" stroke={R} strokeWidth="14" strokeLinecap="round" opacity={k} />}
    {t > b && <XLGlow x={720} y={270} r={280} col={A} a={0.55 * k} />}
    <TV x={530} y={140} w={380} h={260} mode={Math.floor(T * 1.5) % 2 ? 'ad' : 'show'} T={T} /><XLText x={720} y={470} size={40} fill={t > b ? A : '#fff'} anchor="middle">B</XLText>
    {t > b && <ellipse cx="720" cy="300" rx="240" ry="220" fill="none" stroke={R} strokeWidth="10" strokeDasharray={`${1500 * k} 2000`} transform="rotate(-6 720 300)" />}
    <XLPop t={t} at={b}><XLStamp x={720} y={90} text="IT'S B" size={48} rot={5} /></XLPop>
    <XLChar x={990} y={460} s={0.45} who="ivy" mood={t > b ? 'wide' : 'squint'} look={[-14, -2]} bl={blink(T, 0.2)} /></g>);
}
/* 4 — the study: CASE FILE 2009 with two film strips; the second strip gets AD blocks cut in */
function ABStudy({ T, t, beats }) {
  const sc = B(beats, 1, 0.4), wo = B(beats, 2, 0.9), br = B(beats, 3, 1.5);
  const strip = (y, ads, k) => (<g>{[...Array(8)].map((_, i) => { const isAd = ads && (i === 2 || i === 5);
    return <g key={i} opacity={i < k ? 1 : 0.15}><rect x={110 + i * 105} y={y} width="95" height="80" rx="8" fill={isAd ? A : '#CFE6FF'} stroke={K} strokeWidth="5" />
      {isAd ? <XLText x={157 + i * 105} y={y + 52} size={28} fill={K} anchor="middle">AD</XLText> : <XLAvatar x={157 + i * 105} y={y + 46} r={18} />}</g>; })}</g>);
  return (<g><XLBg kind="wallDark" /><XLCard x={60} y={40} w={960} h={530} />
    <XLText x={90} y={95} size={28} fill={R}>CASE FILE · 2009</XLText><XLText x={990} y={95} size={22} fill={K} anchor="end">NELSON, MEYVIS & GALAK</XLText>
    <XLPop t={t} at={sc}><XLChip x={540} y={160} text="SITCOM: TAXI" fill={N} size={26} /></XLPop>
    <XLText x={100} y={235} size={24} fill={K}>NO BREAKS</XLText>{strip(250, false, (t - wo) / 0.08)}
    <XLText x={100} y={415} size={24} fill={K}>WITH BREAKS</XLText>{strip(430, t > br, (t - wo) / 0.08)}
    <XLPop t={t} at={br}><XLChip x={850} y={400} text="+ ADS" fill={A} col={K} size={26} rot={4} /></XLPop></g>);
}
/* 5 — the result: thumbs-down on the AD card, then two fun meters; WITH-ADS meter ends higher (direction only) */
function ABResult({ T, t, beats }) {
  const ht = B(beats, 0, 0.1), lk = B(beats, 2, 1.0), mo = B(beats, 3, 1.5), k = cl((t - lk) / 1.2);
  return (<g><XLBg kind="wall" />
    <XLPop t={t} at={ht}><g><XLCard x={60} y={110} w={300} h={260} fill={A} /><XLText x={210} y={250} size={70} fill={K} anchor="middle">AD</XLText></g></XLPop>
    <XLPop t={t} at={ht + 0.4}><XLStamp x={210} y={430} text="HATED" size={44} rot={-6} /></XLPop>
    {t > lk && <g><Meter x={520} y={110} level={lp(0.9, 0.45, k)} col={G} label="NO ADS" /><Meter x={760} y={110} level={lp(0.9, 0.72, k)} col={GR} label="WITH ADS" /></g>}
    <XLPop t={t} at={mo}><XLChip x={795} y={80} text="ENJOYED MORE" fill={GR} col={K} size={26} rot={3} /></XLPop>
    <XLFade t={t} at={mo + 0.3}><XLText x={1040} y={590} size={16} fill="#C9CEDF" anchor="end">ILLUSTRATIVE · DIRECTION ONLY</XLText></XLFade></g>);
}
/* 6 — the effect: a fun line on a graph slides down minute by minute; a BREAK gap, then it jumps back up; RESET stamp */
function ABName({ T, t, beats }) {
  const gu = B(beats, 0, 0.1), br = B(beats, 3, 1.6), rs = B(beats, 4, 2.0), k = cl((t - gu) / 1.4), k2 = cl((t - rs) / 0.8);
  const x0 = 140, x1 = 560, x2 = 640, x3 = 960;
  const p1 = `M${x0} 160 L${lp(x0, x1, k)} ${lp(160, 400, k)}`, p2 = `M${x2} 160 L${lp(x2, x3, k2)} ${lp(160, 320, k2)}`;
  return (<g><XLBg kind="wallDark" /><XLCard x={60} y={40} w={960} h={530} />
    <path d="M120 120 V500 H990" fill="none" stroke={K} strokeWidth="7" /><XLText x={130} y={100} size={24} fill={K}>FUN</XLText><XLText x={980} y={540} size={22} fill={K} anchor="end">MINUTES →</XLText>
    <path d={p1} stroke={R} strokeWidth="12" fill="none" strokeLinecap="round" />
    <XLPop t={t} at={gu + 0.6}><XLChip x={380} y={180} text="GETTING USED TO IT" fill={G} col={K} size={22} rot={-3} /></XLPop>
    {t > br && <g><rect x={x1 + 10} y={130} width={x2 - x1 - 20} height={370} fill={A} opacity="0.5" /><XLText x={(x1 + x2) / 2} y={470} size={24} fill={K} anchor="middle">AD</XLText></g>}
    {t > rs && <path d={p2} stroke={GR} strokeWidth="12" fill="none" strokeLinecap="round" />}
    <XLPop t={t} at={rs}><XLStamp x={800} y={120} text="RESET" size={44} rot={5} col={GR} /></XLPop></g>);
}
/* 7 — payoff: back on the sofa; the ad ends, the show returns, Ivy laughs; Gus pops in with snacks; EP 4 chip */
function ABPayoff({ T, t, beats }) {
  const sh = B(beats, 1, 0.5), gs = B(beats, 3, 1.5), hp = B(beats, 4, 2.0);
  return (<g><XLBg kind="room" />
    <TV x={60} y={70} w={520} h={340} mode={t > sh ? 'show' : 'ad'} T={T} />
    <rect x={600} y={410} width={440} height={170} rx="30" fill={R} stroke={K} strokeWidth="7" />
    <XLChar x={760} y={400} s={0.56} who="ivy" mood={t > hp ? 'relief' : 'smile'} look={[-16, -4]} bl={blink(T)} />
    <XLPop t={t} at={gs}><XLChar x={950} y={420} s={0.5} who="gus" mood="smile" look={[-16, -4]} bl={blink(T, 0.7)} /></XLPop>
    <XLPop t={t} at={sh}><XLChip x={320} y={60} text="EPISODE 4 ▶" fill={GR} col={K} size={28} /></XLPop>
    <XLPop t={t} at={hp}><XLChip x={850} y={110} text="HELPED ✓" fill={A} col={K} size={32} rot={4} /></XLPop></g>);
}
/* 8 — end: A or B? cards; paper plane to the friend card with a remote and SKIP SKIP SKIP stamp */
function ABEnd({ T, t, beats }) {
  const sh = B(beats, 1, 0.5), ev = B(beats, 4, 1.9);
  return (<g><XLBg kind="wall" />
    <XLPop t={t} at={0.05}><g><XLCard x={70} y={150} w={150} h={150} fill={C} /><XLText x={145} y={250} size={80} fill={K} anchor="middle">A</XLText>
      <XLCard x={250} y={150} w={150} h={150} fill={A} /><XLText x={325} y={250} size={80} fill={K} anchor="middle">B</XLText></g></XLPop>
    <XLText x={235} y={380} size={34} fill="#fff" anchor="middle">COMMENT IT</XLText>
    {t > sh && <g><path d={`M450 300 H${lp(450, 640, EO((t - sh) / 0.5))}`} stroke="#fff" strokeWidth="10" strokeDasharray="26 18" strokeDashoffset={-T * 60} />
      <path d="M640 270 L680 300 L640 330" stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" /></g>}
    <XLPop t={t} at={sh + 0.3}><g><XLCard x={710} y={90} w={300} h={420} />
      <g transform="translate(860 220)"><circle r="66" fill="#C9CEDF" stroke={K} strokeWidth="6" /><circle cy="-14" r="25" fill={G} /><path d="M-42 44 Q0 0 42 44" fill={G} /></g>
      <g transform={`translate(860 360) rotate(${t > ev ? 10 * OS(T, 0.25) : 0})`}><rect x="-26" y="-50" width="52" height="100" rx="14" fill={K} /><circle cy="-22" r="10" fill={R} /><circle cy="10" r="7" fill={G} /></g></g></XLPop>
    <XLPop t={t} at={ev}><XLStamp x={860} y={470} text="SKIP SKIP SKIP" size={30} rot={-5} /></XLPop></g>);
}

Object.assign(window, { ABHook, ABPick, ABTwist, ABStudy, ABResult, ABName, ABPayoff, ABEnd });
})();
