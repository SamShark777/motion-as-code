// art.jsx — "Your Reply to Good News Matters More Than You Think" (Gus ep. 9, experiment log; Ivy cameo).
// Gable, Reis, Impett & Asher 2004 (JPSP 87:228, "What do you do when things go right?"): four ways to answer someone's good
// news (active-constructive = enthusiastic support, passive-constructive = quiet understated support, active-destructive =
// quashing it, passive-destructive = ignoring it). In 59 dating couples, active-constructive responses were positively
// correlated with commitment, satisfaction, intimacy and trust. No other numbers shown. Gus = the viewer's stand-in; the friend
// stays a grey avatar. 8 lines / 83 words; panel 1080x608 only; >= 2 beat-driven events per panel.
(function () {
const { ACC: A, RED: R, INK: K, CREAM: C, NAVY: N, GREY: G, GREEN: GR, BLUE: BL, clamp: cl, eo: EO, osc: OS, beat: B, lerp: lp, hsh } = XL;
const blink = (T, ph = 0) => (((T + ph) % 3.4) > 3.26 ? 1 : 0);
const typed = (s, t, at, d = 0.06) => s.slice(0, Math.max(0, Math.min(s.length, Math.floor((t - at) / d))));

/* confetti burst around (x,y), k = seconds since start */
function Confetti({ x, y, k, n = 18, r = 220 }) {
  if (k <= 0) return null;
  return <g>{[...Array(n)].map((_, i) => { const a = hsh(i * 3.1) * Math.PI * 2, d = r * EO(k / 0.6) * (0.5 + hsh(i * 7.7) * 0.5);
    return <rect key={i} x={x + Math.cos(a) * d} y={y + Math.sin(a) * d + 60 * k * k} width="16" height="9" rx="3" fill={[A, R, GR, '#9AD8FF', C][i % 5]} stroke={K} strokeWidth="2"
      transform={`rotate(${hsh(i) * 180 + k * 200} ${x + Math.cos(a) * d} ${y + Math.sin(a) * d + 60 * k * k})`} opacity={cl(2 - k)} />; })}</g>;
}
/* a reply card: label on top, sample text, crossed = grey + red X */
function Reply({ x, y, w = 230, h = 250, head, lines, k = 1, crossed = 0, hot = 0 }) {
  return (<g opacity={crossed ? 1 - 0.45 * cl(crossed) : 1}>
    {hot > 0 && <XLGlow x={x + w / 2} y={y + h / 2} r={220} col={A} a={0.55 * cl(hot)} />}
    <XLCard x={x} y={y} w={w} h={h} fill={hot ? '#FFF4CF' : C} sw={hot ? 9 : 7} />
    <rect x={x} y={y} width={w} height="54" rx="20" fill={hot ? A : N} stroke={K} strokeWidth="6" />
    <XLText x={x + w / 2} y={y + 38} size={22} fill={hot ? K : '#fff'} anchor="middle">{head}</XLText>
    {lines.map((s, i) => <XLText key={i} x={x + w / 2} y={y + 110 + i * 40} size={26} fill={K} anchor="middle">{s}</XLText>)}
    {crossed > 0 && <path d={`M${x + 30} ${y + 70} L${x + w - 30} ${y + h - 20} M${x + w - 30} ${y + 70} L${x + 30} ${y + h - 20}`} stroke={R} strokeWidth="12" strokeLinecap="round" opacity={cl(crossed * 3)} />}</g>);
}

/* 1 — the chat: friend's bubble pops with confetti; you type "congrats." into the box */
function XGNews({ T, t, beats }) {
  const msg = B(beats, 1, 0.5), job = B(beats, 2, 0.9), ty = B(beats, 3, 1.4);
  return (<XLChat name="SAM" status={t > msg ? 'ONLINE' : ''} input={t > ty ? typed('congrats.', t, ty, 0.08) : null}>
    <XLPop t={t} at={msg}><XLBubble x={180} y={150} w={520} lines={['I GOT THE JOB!!!']} size={40} /></XLPop>
    {t > job && <Confetti x={440} y={190} k={t - job} />}
    <XLPop t={t} at={job}><XLChip x={790} y={190} text="NEW JOB" fill={GR} col={K} size={26} rot={6} /></XLPop>
    <XLFade t={t} at={ty + 0.6}><XLChip x={760} y={420} text="FLAT?" fill={G} col={K} size={26} rot={-4} /></XLFade></XLChat>);
}
/* 2 — the prediction: GOOD NEWS card (sun, EASY tick), BAD NEWS card (storm) gets the REAL TEST stamp; Gus nods, smug */
function XGEasy({ T, t, beats }) {
  const ok = B(beats, 1, 0.5), bad = B(beats, 3, 1.3), ts = B(beats, 5, 2.0);
  return (<g><XLBg kind="wall" />
    <XLPop t={t} at={0.05}><g><XLCard x={70} y={110} w={320} h={360} /><circle cx="230" cy="250" r="62" fill={A} stroke={K} strokeWidth="7" />
      {[...Array(8)].map((_, i) => { const a = i / 8 * Math.PI * 2 + T * 0.6; return <line key={i} x1={230 + Math.cos(a) * 80} y1={250 + Math.sin(a) * 80} x2={230 + Math.cos(a) * 104} y2={250 + Math.sin(a) * 104} stroke={K} strokeWidth="8" strokeLinecap="round" />; })}
      <XLText x={230} y={420} size={34} fill={K} anchor="middle">GOOD NEWS</XLText></g></XLPop>
    <XLPop t={t} at={ok}><XLChip x={230} y={110} text="EASY ✓" fill={GR} col={K} size={28} /></XLPop>
    <XLPop t={t} at={bad}><g><XLCard x={690} y={110} w={320} h={360} fill="#C9CEDF" />
      <path d="M770 260 a50 50 0 0 1 60 -60 a60 60 0 0 1 110 30 a40 40 0 0 1 -10 80 h-150 a40 40 0 0 1 -10 -50z" fill={G} stroke={K} strokeWidth="7" />
      <path d={`M850 320 l-24 50 h28 l-18 44`} fill="none" stroke={A} strokeWidth="9" strokeLinejoin="round" opacity={0.6 + 0.4 * OS(T, 0.3)} />
      <XLText x={850} y={450} size={34} fill={K} anchor="middle">BAD NEWS</XLText></g></XLPop>
    <XLPop t={t} at={ts}><XLStamp x={850} y={90} text="REAL TEST" size={38} rot={6} /></XLPop>
    <XLChar x={540} y={360} s={0.7} who="gus" mood={t > ts ? 'smile' : 'neutral'} look={[t > bad ? 14 : -14, 0]} bl={blink(T)} /></g>);
}
/* 3 — snapback: NOT QUITE stamp; the GOOD NEWS card swings to centre, glows, gets the ring; Gus wide-eyed */
function XGTwist({ T, t, beats }) {
  const hw = B(beats, 1, 0.5), gd = B(beats, 2, 1.0), k = EO((t - hw) / 0.5);
  return (<g><XLBg kind="wallDark" />
    <XLPop t={t} at={0.05}><XLStamp x={250} y={95} text="NOT QUITE" size={48} rot={-6} /></XLPop>
    {t > gd && <XLGlow x={lp(230, 520, k)} y={330} r={260} col={A} a={0.5} />}
    <g transform={`translate(${lp(0, 290, k)} 40)`}><XLCard x={70} y={110} w={320} h={360} fill={t > gd ? '#FFF4CF' : C} sw={t > gd ? 10 : 7} />
      <circle cx="230" cy="250" r="62" fill={A} stroke={K} strokeWidth="7" /><XLText x={230} y={420} size={34} fill={K} anchor="middle">GOOD NEWS</XLText></g>
    {t > gd && <ellipse cx="520" cy="330" rx="210" ry="230" fill="none" stroke={R} strokeWidth="10" strokeDasharray={`${1400 * EO((t - gd) / 0.5)} 2000`} transform="rotate(-8 520 330)" />}
    <XLPop t={t} at={gd + 0.25}><XLChip x={830} y={110} text="COUNTS TOO" fill={A} col={K} size={30} rot={5} /></XLPop>
    <XLChar x={900} y={400} s={0.6} who="gus" mood={t > gd ? 'wide' : 'squint'} look={[-16, 0]} bl={blink(T, 0.3)} /></g>);
}
/* 4 — the study: a case file; pairs of avatars fill a grid while a counter runs to 59 COUPLES; good-news speech bubbles */
function XGStudy({ T, t, beats }) {
  const cp = B(beats, 1, 0.4), cu = B(beats, 2, 0.9), gn = B(beats, 5, 2.2), n = Math.round(59 * cl((t - cp) / 1.2));
  return (<g><XLBg kind="wallDark" />
    <XLCard x={60} y={60} w={600} h={490} />
    <XLText x={90} y={115} size={28} fill={R}>CASE FILE · 2004</XLText>
    {[...Array(24)].map((_, i) => { const on = n > i * 2.5; const cx = 120 + (i % 6) * 90, cy = 180 + Math.floor(i / 6) * 90;
      return on ? <g key={i}><XLAvatar x={cx - 16} y={cy} r={20} /><XLAvatar x={cx + 16} y={cy} r={20} /></g> : <circle key={i} cx={cx} cy={cy} r="8" fill="#D8CBAE" />; })}
    <XLFade t={t} at={cp}><g><XLText x={860} y={250} size={130} fill="#fff" anchor="middle">{Math.max(1, n)}</XLText></g></XLFade>
    <XLPop t={t} at={cu}><XLChip x={860} y={320} text="COUPLES" fill={A} col={K} size={34} /></XLPop>
    <XLPop t={t} at={gn}><XLBubble x={700} y={400} w={320} lines={['GUESS WHAT!']} size={32} /></XLPop>
    <XLFade t={t} at={0} out={cp + 0.4}><XLChip x={860} y={110} text="GABLE ET AL." fill={N} size={26} /></XLFade></g>);
}
/* 5 — the four replies: QUIET / IGNORE / POKE HOLES get crossed; EXCITED glows; TRUST + SATISFACTION chips */
function XGFour({ T, t, beats }) {
  const ex = B(beats, 0, 0), x1 = B(beats, 1, 0.6), tr = B(beats, 3, 1.5), sa = B(beats, 4, 2.0);
  const cards = [['QUIET', ['"NICE."']], ['IGNORE', ['"ANYWAY,', 'MY DAY…"']], ['POKE HOLES', ['"ISN\'T IT', 'STRESSFUL?"']], ['EXCITED', ['"NO WAY!', 'TELL ME!"']]];
  return (<g><XLBg kind="wall" />
    {cards.map(([h, ls], i) => <XLPop key={i} t={t} at={ex + i * 0.08}><Reply x={40 + i * 255} y={150} head={h} lines={ls} crossed={i < 3 && t > x1 + i * 0.15 ? (t - x1 - i * 0.15) / 0.3 : 0} hot={i === 3 && t > x1 ? 1 : 0} /></XLPop>)}
    {t > x1 && <Confetti x={930} y={200} k={t - x1} n={14} r={160} />}
    <XLPop t={t} at={tr}><XLChip x={700} y={490} text="TRUST ↑" fill={GR} col={K} size={30} /></XLPop>
    <XLPop t={t} at={sa}><XLChip x={940} y={540} text="SATISFIED ↑" fill={A} col={K} size={28} /></XLPop>
    <XLFade t={t} at={0.1}><XLText x={540} y={95} size={30} fill="#fff" anchor="middle">4 WAYS TO ANSWER GOOD NEWS</XLText></XLFade></g>);
}
/* 6 — the name: stamp ACTIVE-CONSTRUCTIVE; the friend's trophy; Gus jumps in with confetti; THEIR WIN / YOUR EXCITEMENT chips */
function XGName({ T, t, beats }) {
  const rs = B(beats, 2, 0.9), tw = B(beats, 3, 1.4), ye = B(beats, 4, 1.9), hop = t > ye ? Math.abs(Math.sin((t - ye) * 7)) * 30 * Math.exp(-(t - ye) * 1.5) : 0;
  return (<g><XLBg kind="wall" />
    <XLPop t={t} at={0.05}><XLStamp x={540} y={90} text="ACTIVE-CONSTRUCTIVE" size={40} rot={-2} col={A} /></XLPop>
    <XLAvatar x={260} y={330} r={110} />
    <g transform={`translate(420 ${430 - 20 * OS(T, 1.2)})`}><path d="M-60 -70 h120 v40 a60 60 0 0 1 -120 0z" fill={A} stroke={K} strokeWidth="7" /><rect x="-14" y="-2" width="28" height="40" fill={A} stroke={K} strokeWidth="6" /><rect x="-46" y="36" width="92" height="24" rx="6" fill={N} stroke={K} strokeWidth="6" /></g>
    <XLPop t={t} at={tw}><XLChip x={300} y={205} text="THEIR WIN" fill={GR} col={K} size={30} /></XLPop>
    <XLPop t={t} at={rs}><g transform={`translate(0 ${-hop})`}><XLChar x={800} y={370} s={0.68} who="gus" mood={t > ye ? 'relief' : 'smile'} look={[-14, 0]} bl={blink(T)} /></g></XLPop>
    {t > ye && <Confetti x={800} y={250} k={t - ye} />}
    <XLPop t={t} at={ye}><XLChip x={790} y={205} text="YOUR EXCITEMENT" fill={A} col={K} size={28} rot={3} /></XLPop></g>);
}
/* 7 — the rewrite: "congrats." is deleted letter by letter, a new excited bubble flies in, Sam replies MONDAY!! with typing dots first */
function XGRewrite({ T, t, beats }) {
  const del = B(beats, 0, 0), nw = B(beats, 3, 1.4), q = B(beats, 4, 1.9), rp = B(beats, 5, 2.4) + 0.4;
  const inp = t < nw ? 'congrats.'.slice(0, Math.max(0, 9 - Math.floor((t - del) / 0.09))) : '';
  return (<XLChat name="SAM" status="ONLINE" input={inp}>
    <XLBubble x={180} y={130} w={430} lines={['I GOT THE JOB!!!']} size={32} />
    <XLPop t={t} at={nw}><XLBubble x={450} y={225} w={440} lines={t > q ? ['NO WAY!!', 'WHEN DO YOU START?'] : ['NO WAY!!']} mine size={32} /></XLPop>
    {t > q + 0.2 && t < rp && <g>{[0, 1, 2].map((i) => <circle key={i} cx={215 + i * 28} cy={410} r="9" fill={G} opacity={0.4 + 0.6 * (Math.floor(T * 6 + i) % 3 === 0 ? 1 : 0)} />)}</g>}
    <XLPop t={t} at={rp}><XLBubble x={180} y={370} w={420} lines={['MONDAY!!! CALL ME']} size={30} /></XLPop>
    {t > rp && <Confetti x={720} y={420} k={t - rp} n={12} r={130} />}
    <XLFade t={t} at={0.05} out={nw}><XLChip x={760} y={430} text="DELETE" fill={R} size={26} rot={-4} /></XLFade></XLChat>);
}
/* 8 — share: Ivy pops up cheering as the hype person; paper plane to the friend card that says "NICE." */
function XGShare({ T, t, beats }) {
  const hp = B(beats, 1, 0.5), sh = B(beats, 2, 1.0), fr = B(beats, 5, 2.2);
  return (<g><XLBg kind="wall" />
    <XLPop t={t} at={0.05}><XLChar x={240} y={380} s={0.62} who="ivy" mood={t > hp ? 'relief' : 'smile'} look={[10, -4]} bl={blink(T, 0.6)} /></XLPop>
    <XLPop t={t} at={hp}><XLChip x={240} y={110} text="HYPE PERSON" fill={A} col={K} size={30} rot={-4} /></XLPop>
    {t > hp && <Confetti x={240} y={200} k={t - hp} n={12} r={150} />}
    {t > sh && <g><path d={`M450 300 H${lp(450, 640, EO((t - sh) / 0.5))}`} stroke="#fff" strokeWidth="10" strokeDasharray="26 18" strokeDashoffset={-T * 60} />
      <path d="M640 270 L680 300 L640 330" stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" /></g>}
    <XLPop t={t} at={sh + 0.3}><g><XLCard x={710} y={90} w={300} h={420} />
      <g transform="translate(860 210)"><circle r="62" fill="#C9CEDF" stroke={K} strokeWidth="6" /><circle cy="-14" r="24" fill={G} /><path d="M-40 42 Q0 0 40 42" fill={G} /></g>
      <XLText x={860} y={350} size={28} fill={K} anchor="middle">ALWAYS SAYS</XLText></g></XLPop>
    <XLPop t={t} at={fr}><XLText x={860} y={420} size={52} fill={R} anchor="middle">"NICE."</XLText></XLPop></g>);
}

Object.assign(window, { XGNews, XGEasy, XGTwist, XGStudy, XGFour, XGName, XGRewrite, XGShare });
})();
