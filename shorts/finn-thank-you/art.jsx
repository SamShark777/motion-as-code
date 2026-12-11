// art.jsx — "Delete the Thank-You Text? Don't." (Finn ep. 6, experiment log; Ivy as the friend).
// Kumar & Epley 2018 (Psychological Science 29:1423, "Undervaluing gratitude"): people who wrote gratitude letters
// underestimated how positive the recipients would feel and overestimated how awkward they would feel. No numbers are
// shown (the sources give none), so the guess-vs-real sliders show direction only. Finn = the viewer's stand-in.
// 8 lines / ~72 words; panel 1080x608 only; >= 2 beat-driven events per panel.
(function () {
const { ACC: A, RED: R, INK: K, CREAM: C, NAVY: N, GREY: G, GREEN: GR, clamp: cl, eo: EO, osc: OS, beat: B, lerp: lp, hsh } = XL;
const blink = (T, ph = 0) => (((T + ph) % 3.4) > 3.26 ? 1 : 0);
const typed = (s, t, at, d = 0.06) => s.slice(0, Math.max(0, Math.min(s.length, Math.floor((t - at) / d))));
const MSG = 'thank you for getting me through';

/* little hearts floating up from (x,y), k = seconds since start */
function Hearts({ x, y, k, n = 6 }) {
  if (k <= 0) return null;
  return <g>{[...Array(n)].map((_, i) => { const u = (k * 0.8 + hsh(i * 5.3)) % 1, hx = x + (hsh(i * 2.1) - 0.5) * 220 + OS(k, 0.9, i * 0.3) * 14, hy = y - u * 230;
    return <path key={i} transform={`translate(${hx} ${hy}) scale(${0.8 + hsh(i) * 0.6})`} d="M0 10 C-26 -8 -14 -30 0 -16 C14 -30 26 -8 0 10z" fill={i % 2 ? R : A} stroke={K} strokeWidth="4" opacity={cl(4 * (1 - u))} />; })}</g>;
}
/* a horizontal guess-vs-real slider: GUESS pin and REAL pin (direction only, no numbers) */
function Slider({ y, label, guess, real, k, col }) {
  const x0 = 330, x1 = 960, gx = lp(x0, x1, guess), rx = lp(x0, x1, lp(guess, real, EO(k)));
  return (<g><XLText x={300} y={y + 12} size={34} fill={K} anchor="end">{label}</XLText>
    <rect x={x0} y={y - 8} width={x1 - x0} height="22" rx="11" fill="#D8CBAE" stroke={K} strokeWidth="5" />
    <g transform={`translate(${gx} ${y + 3})`}><circle r="22" fill={G} stroke={K} strokeWidth="5" /><XLText x={0} y={-34} size={20} fill={K} anchor="middle">GUESS</XLText></g>
    {k > 0 && <g transform={`translate(${rx} ${y + 3})`}><circle r="26" fill={col} stroke={K} strokeWidth="6" /><XLText x={0} y={60} size={22} fill={K} anchor="middle">REAL</XLText></g>}</g>);
}

/* 1 — the draft: Ivy's chat; you type the thank-you; heart chip on THANK; DRAFT 1 tag */
function FTDraft({ T, t, beats }) {
  const ty = B(beats, 1, 0.5), dr = B(beats, 2, 1.1), fr = B(beats, 3, 1.6);
  return (<XLChat name="IVY" status="ONLINE" input={t > ty ? typed(MSG, t, ty, 0.05) + (Math.floor(T * 2) % 2 ? '|' : '') : null}>
    <XLBubble x={180} y={140} w={420} lines={['HOW WAS YOUR WEEK?']} size={30} />
    <XLPop t={t} at={ty + 0.2}><XLChip x={770} y={250} text="THANK YOU" fill={A} col={K} size={30} rot={5} /></XLPop>
    <XLPop t={t} at={dr}><XLChip x={330} y={330} text="DRAFT 1" fill={N} size={26} rot={-4} /></XLPop>
    <XLFade t={t} at={fr}><g><XLChip x={770} y={360} text="GOT ME THROUGH" fill={GR} col={K} size={24} rot={-3} /></g></XLFade></XLChat>);
}
/* 2 — the delete: the draft shrinks letter by letter; Finn sweats; TOO CHEESY chip, TOO WEIRD? stamp */
function FTDelete({ T, t, beats }) {
  const del = B(beats, 1, 0.5), ch = B(beats, 2, 1.0), wd = B(beats, 3, 1.5);
  const left = t < del ? MSG.length : Math.max(0, MSG.length - Math.floor((t - del) / 0.03));
  return (<g><XLBg kind="wall" />
    <XLCard x={60} y={160} w={560} h={110} r={55} fill="#fff" />
    <XLText x={100} y={228} size={26} fill={K}>{MSG.slice(0, left).toUpperCase() || ' '}</XLText>
    {t > del && left > 0 && <XLChip x={500} y={150} text="DELETE" fill={R} size={24} rot={-5} />}
    <XLPop t={t} at={ch}><XLChip x={250} y={380} text="TOO CHEESY" fill={A} col={K} size={34} rot={-6} /></XLPop>
    <XLPop t={t} at={wd}><XLStamp x={360} y={490} text="TOO WEIRD?" size={46} rot={4} /></XLPop>
    <XLChar x={860} y={390} s={0.72} who="finn" mood={t > wd ? 'wide' : t > ch ? 'worried' : 'squint'} look={[-16, 2]} sweat={t > ch} bl={blink(T)} /></g>);
}
/* 3 — snapback: WRONG stamp; Ivy lights up in a glow, MADE THEIR DAY chip, sun rays turn */
function FTTwist({ T, t, beats }) {
  const md = B(beats, 2, 1.0), k = EO((t - md) / 0.5);
  return (<g><XLBg kind="wallDark" />
    <XLPop t={t} at={0.05}><XLStamp x={250} y={100} text="WRONG" size={60} rot={-7} /></XLPop>
    {t > md && <g>{[...Array(12)].map((_, i) => { const a = i / 12 * Math.PI * 2 + T * 0.4; return <line key={i} x1={700 + Math.cos(a) * 190} y1={330 + Math.sin(a) * 190} x2={700 + Math.cos(a) * (190 + 90 * k)} y2={330 + Math.sin(a) * (190 + 90 * k)} stroke={A} strokeWidth="12" strokeLinecap="round" />; })}</g>}
    {t > md && <XLGlow x={700} y={330} r={300} col={A} a={0.55 * k} />}
    <XLChar x={700} y={400} s={0.72} who="ivy" mood={t > md ? 'relief' : 'neutral'} look={[-10, -4]} bl={blink(T, 0.4)} />
    <XLPop t={t} at={md + 0.2}><XLChip x={260} y={330} text="MADE THEIR DAY" fill={A} col={K} size={34} rot={-3} /></XLPop>
    {t > md && <Hearts x={700} y={240} k={t - md} />}</g>);
}
/* 4 — the study: CASE FILE 2018; letters slide into a stack; a guess bubble "THEY'LL CRINGE?" */
function FTStudy({ T, t, beats }) {
  const pw = B(beats, 1, 0.4), lt = B(beats, 2, 0.9), gs = B(beats, 3, 1.5);
  const n = Math.max(0, Math.min(5, Math.floor((t - pw) / 0.25) + 1));
  return (<g><XLBg kind="wallDark" />
    <XLCard x={60} y={60} w={560} h={490} />
    <XLText x={90} y={115} size={28} fill={R}>CASE FILE · 2018</XLText>
    <XLText x={90} y={155} size={22} fill={K}>KUMAR & EPLEY</XLText>
    {[...Array(n)].map((_, i) => (<g key={i} transform={`translate(${130 + i * 70} ${230 + i * 34}) rotate(${(hsh(i) - 0.5) * 14})`}>
      <rect width="260" height="170" rx="10" fill="#fff" stroke={K} strokeWidth="6" /><path d="M0 0 L130 92 L260 0" fill="none" stroke={K} strokeWidth="6" />
      {i === n - 1 && t > lt && <path transform="translate(130 120)" d="M0 10 C-20 -6 -10 -24 0 -12 C10 -24 20 -6 0 10z" fill={R} stroke={K} strokeWidth="4" />}</g>))}
    <XLPop t={t} at={lt}><XLChip x={840} y={130} text="GRATITUDE LETTERS" fill={A} col={K} size={28} /></XLPop>
    <XLPop t={t} at={gs}><XLBubble x={680} y={250} w={340} lines={['"THEY\'LL CRINGE."', '"IT\'S NOTHING."']} size={28} /></XLPop>
    <XLFade t={t} at={gs + 0.5}><XLChip x={850} y={500} text="WRITER'S GUESS" fill={N} size={24} /></XLFade></g>);
}
/* 5 — the result: two sliders; REAL slides past GUESS on HAPPY, below GUESS on AWKWARD (direction only) */
function FTResult({ T, t, beats }) {
  const hp = B(beats, 1, 0.5), aw = B(beats, 3, 1.4), gs = B(beats, 5, 2.2);
  return (<g><XLBg kind="wall" /><XLCard x={60} y={60} w={960} h={490} />
    <XLText x={540} y={125} size={30} fill={K} anchor="middle">WRITER'S GUESS vs READER'S REAL</XLText>
    <Slider y={250} label="HAPPY" guess={0.45} real={0.85} k={cl((t - hp) / 0.6)} col={GR} />
    <Slider y={420} label="AWKWARD" guess={0.65} real={0.25} k={cl((t - aw) / 0.6)} col={A} />
    <XLPop t={t} at={hp + 0.5}><XLChip x={930} y={190} text="MORE ↑" fill={GR} col={K} size={24} /></XLPop>
    <XLPop t={t} at={aw + 0.5}><XLChip x={330} y={360} text="LESS ↓" fill={A} col={K} size={24} /></XLPop>
    <XLFade t={t} at={gs}><XLText x={980} y={535} size={18} fill="#7A705A" anchor="end">DIRECTION ONLY · KUMAR & EPLEY 2018</XLText></XLFade></g>);
}
/* 6 — the name: UNDERVALUING GRATITUDE stamp; a CRINGE cloud leaves Ivy's side and shrinks over Finn */
function FTName({ T, t, beats }) {
  const gr = B(beats, 2, 0.9), cr = B(beats, 3, 1.5), mv = EO((t - cr) / 0.7);
  const cx = lp(780, 280, mv), cs = lp(1, 0.75, mv);
  return (<g><XLBg kind="wall" />
    <XLPop t={t} at={gr}><XLStamp x={540} y={90} text="UNDERVALUING GRATITUDE" size={36} rot={-2} col={A} /></XLPop>
    <XLChar x={280} y={420} s={0.6} who="finn" mood={t > cr + 0.6 ? 'squint' : 'neutral'} look={[14, -4]} sweat={t > cr + 0.6} bl={blink(T)} />
    <XLChar x={790} y={420} s={0.6} who="ivy" mood={t > cr + 0.4 ? 'smile' : 'neutral'} look={[-14, -4]} bl={blink(T, 0.5)} />
    {t > cr && <g transform={`translate(${cx} 215) scale(${cs})`}><path d="M-120 20 a50 50 0 0 1 40 -70 a60 60 0 0 1 100 -10 a50 50 0 0 1 90 40 a40 40 0 0 1 -20 70 h-180 a40 40 0 0 1 -30 -30z" fill={C} stroke={K} strokeWidth="7" />
      <XLText x={0} y={30} size={34} fill={R} anchor="middle">CRINGE</XLText></g>}
    <XLPop t={t} at={cr + 0.8}><XLChip x={280} y={560} text="ALL YOURS" fill={R} size={26} /></XLPop></g>);
}
/* 7 — the send: the bubble flies in, typing dots, Ivy's reply, a camera flash + SAVED chip */
function FTSend({ T, t, beats }) {
  const sd = B(beats, 0, 0.1), iv = B(beats, 1, 0.6), sc = B(beats, 2, 1.1), fl = t - sc;
  return (<XLChat name="IVY" status="ONLINE">
    <XLRise t={t} at={sd} dy={200}><XLBubble x={400} y={130} w={490} lines={['THANK YOU FOR GETTING', 'ME THROUGH.']} mine size={30} /></XLRise>
    {t > iv && t < sc && <g>{[0, 1, 2].map((i) => <circle key={i} cx={215 + i * 28} cy={330} r="9" fill={G} opacity={0.4 + 0.6 * (Math.floor(T * 6 + i) % 3 === 0 ? 1 : 0)} />)}</g>}
    <XLPop t={t} at={sc}><XLBubble x={180} y={300} w={470} lines={["I'M SCREENSHOTTING THIS"]} size={28} /></XLPop>
    {fl > 0 && fl < 0.35 && <rect x="140" y="30" width="800" height="548" rx="24" fill="#fff" opacity={1 - fl / 0.35} />}
    <XLPop t={t} at={sc + 0.4}><XLChip x={780} y={420} text="SAVED ✓" fill={GR} col={K} size={28} rot={4} /></XLPop>
    {t > sc && <Hearts x={420} y={420} k={t - sc} n={5} />}</XLChat>);
}
/* 8 — share: Ivy waves with YOUR IVY? chip; paper plane to the friend card with a NEVER THANKED stamp */
function FTShare({ T, t, beats }) {
  const sh = B(beats, 1, 0.6), fr = B(beats, 4, 1.9);
  return (<g><XLBg kind="wall" />
    <XLPop t={t} at={0.05}><XLChar x={240} y={380} s={0.62} who="ivy" mood="smile" look={[10, -4]} bl={blink(T, 0.6)} /></XLPop>
    <XLPop t={t} at={0.3}><XLChip x={240} y={110} text="YOUR IVY?" fill={A} col={K} size={32} rot={-4} /></XLPop>
    {t > sh && <g><path d={`M450 300 H${lp(450, 640, EO((t - sh) / 0.5))}`} stroke="#fff" strokeWidth="10" strokeDasharray="26 18" strokeDashoffset={-T * 60} />
      <path d="M640 270 L680 300 L640 330" stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" /></g>}
    <XLPop t={t} at={sh + 0.3}><g><XLCard x={710} y={90} w={300} h={420} />
      <g transform="translate(860 230)"><circle r="70" fill="#C9CEDF" stroke={K} strokeWidth="6" /><circle cy="-16" r="26" fill={G} /><path d="M-44 46 Q0 0 44 46" fill={G} /></g>
      <XLText x={860} y={380} size={28} fill={K} anchor="middle">THAT FRIEND</XLText></g></XLPop>
    <XLPop t={t} at={fr}><XLStamp x={860} y={460} text="NEVER THANKED" size={34} rot={-6} /></XLPop></g>);
}

Object.assign(window, { FTDraft, FTDelete, FTTwist, FTStudy, FTResult, FTName, FTSend, FTShare });
})();
