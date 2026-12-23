// art.jsx — "Taking Photos Can Make You Remember Less" (Ivy ep. 19, experiment log, with Gus).
// Henkel 2014 (Psychological Science; APS release Dec 2013 "No Pictures, Please"): students toured the Bellarmine Museum of Art
// (Fairfield University), photographing some objects and only observing others; next day they recognised photographed objects
// less accurately and answered fewer detail questions about them ("photo-taking impairment effect"); in a second study,
// zooming in on a detail seemed to preserve memory for the object. No percentages used.
// Panel 1080x608 only. 9 lines; every panel has >= 2 beat-driven events.
(function () {
const { ACC: A, RED: R, INK: K, CREAM: C, NAVY: N, GREY: G, GREEN: GR, BLUE: BL, clamp: cl, eo: EO, osc: OS, beat: B, lerp: lp, back: BK, hsh } = XL;
const blink = (T, ph = 0) => (((T + ph) % 3.4) > 3.26 ? 1 : 0);
const COLS = [A, R, GR, '#7FB2FF', '#FF8FB1'];

/* string of holiday lights across the top */
const Lights = ({ T, y = 40 }) => (<g><path d={`M0 ${y} Q270 ${y + 70} 540 ${y + 10} T1080 ${y + 20}`} fill="none" stroke={K} strokeWidth="4" />
  {[...Array(14)].map((_, i) => <g key={i}><circle cx={30 + i * 78} cy={y + 24 + 26 * Math.sin(i * 0.8)} r="22" fill={COLS[i % 5]} opacity={0.25 + 0.25 * ((Math.floor(T * 3) + i) % 2)} />
    <circle cx={30 + i * 78} cy={y + 24 + 26 * Math.sin(i * 0.8)} r="11" fill={COLS[i % 5]} stroke={K} strokeWidth="3" /></g>)}</g>);
/* a small lit tree */
const Tree = ({ x, y, s = 1, T = 0 }) => (<g transform={`translate(${x} ${y}) scale(${s})`}>
  <path d="M0 -200 L90 -40 L50 -40 L120 80 L-120 80 L-50 -40 L-90 -40 Z" fill="#2E8B57" stroke={K} strokeWidth="7" strokeLinejoin="round" />
  <rect x="-20" y="80" width="40" height="40" fill="#6B4A32" stroke={K} strokeWidth="6" />
  <path d="M0 -236 l10 22 l24 2 l-18 16 l6 24 l-22 -12 l-22 12 l6 -24 l-18 -16 l24 -2 z" fill={A} stroke={K} strokeWidth="4" />
  {[[-30, -60], [40, -10], [-60, 40], [20, 50], [70, 60], [-10, -120]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r="11" fill={COLS[(i + Math.floor(T * 2)) % 5]} stroke={K} strokeWidth="3" />)}</g>);
/* framed painting; kind 0..3 draws a different simple picture */
const Frame = ({ x, y, w = 200, h = 150, kind = 0, rot = 0 }) => (<g transform={`translate(${x} ${y}) rotate(${rot})`}>
  <rect x={-w / 2 - 14} y={-h / 2 - 14} width={w + 28} height={h + 28} fill="#B8863B" stroke={K} strokeWidth="6" />
  <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={['#BFE3F2', '#F6D9B8', '#D6E9C6', '#F3E9CF'][kind % 4]} stroke={K} strokeWidth="4" />
  {kind % 4 === 0 && <g><circle cx={w * 0.2} cy={-h * 0.15} r={h * 0.16} fill={A} /><path d={`M${-w / 2} ${h / 2} L${-w * 0.1} ${-h * 0.05} L${w * 0.2} ${h / 2} Z`} fill="#5C7A9E" /></g>}
  {kind % 4 === 1 && <g><circle cx="0" cy={-h * 0.08} r={h * 0.22} fill="#E2B79C" stroke={K} strokeWidth="4" /><path d={`M${-w * 0.3} ${h / 2} Q0 0 ${w * 0.3} ${h / 2}`} fill={R} stroke={K} strokeWidth="4" /></g>}
  {kind % 4 === 2 && <g><path d={`M${-w * 0.35} ${h * 0.3} Q0 ${-h * 0.5} ${w * 0.35} ${h * 0.3} Z`} fill="#3F9E5F" stroke={K} strokeWidth="4" /></g>}
  {kind % 4 === 3 && <g><path d={`M${-w * 0.3} ${h * 0.05} q${w * 0.15} ${-h * 0.25} ${w * 0.3} 0 q${w * 0.15} ${-h * 0.25} ${w * 0.3} 0`} fill="none" stroke={K} strokeWidth="5" /><circle cx={w * 0.05} cy={h * 0.2} r="10" fill={R} /></g>}
</g>);
const Cam = ({ x, y, s = 1 }) => (<g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-34" y="-22" width="68" height="46" rx="10" fill={N} stroke={K} strokeWidth="5" /><rect x="-14" y="-32" width="28" height="12" rx="4" fill={N} stroke={K} strokeWidth="4" /><circle r="14" fill="#9FD0FF" stroke={K} strokeWidth="4" /></g>);
const Eye = ({ x, y, s = 1 }) => (<g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-36 0 Q0 -30 36 0 Q0 30 -36 0 Z" fill="#fff" stroke={K} strokeWidth="5" /><circle r="12" fill={K} /></g>);
const Flash = ({ x, y, k }) => (k > 0 && k < 1 ? <g opacity={1 - k}><circle cx={x} cy={y} r={60 + 400 * k} fill="#fff" opacity="0.6" />{[...Array(8)].map((_, i) => <line key={i} x1={x} y1={y} x2={x + Math.cos(i * 0.785) * (90 + 160 * k)} y2={y + Math.sin(i * 0.785) * (90 + 160 * k)} stroke="#fff" strokeWidth="8" strokeLinecap="round" />)}</g> : null);

/* 1 — hook: street lights + tree; Ivy holds her phone up; flashes on beats; thumbnails pile up */
function PHHook({ T, t, beats }) {
  const tk = B(beats, 1, 0.4), ph = B(beats, 2, 0.8), mn = B(beats, 3, 1.2);
  const n = t > ph ? Math.min(6, Math.floor((t - ph) / 0.12) + 1) : 0;
  return (<g><XLBg kind="wallDark" /><Lights T={T} /><Tree x={820} y={420} s={1.2} T={T} />
    <XLChar x={330} y={470} s={0.55} who="ivy" mood={t > mn ? 'squint' : 'smile'} look={[18, -10]} bl={blink(T)} />
    <XLPhone x={500} y={300} w={150} h={260} rot={8} lit><Tree x={59} y={150} s={0.35} T={T} /></XLPhone>
    <Flash x={500} y={260} k={(t - tk) / 0.3} /><Flash x={500} y={260} k={(t - mn) / 0.3} />
    {[...Array(n)].map((_, i) => <g key={i} transform={`translate(${70 + i * 14} ${470 - i * 12}) rotate(${(hsh(i) - 0.5) * 20})`}><rect x="-50" y="-36" width="100" height="72" rx="6" fill="#fff" stroke={K} strokeWidth="5" /><rect x="-40" y="-26" width="80" height="44" fill="#2E8B57" opacity="0.6" /></g>)}
    {t > mn && <XLPop t={t} at={mn}><XLChip x={180} y={560} text="40 IN 10 MIN" fill={R} size={24} /></XLPop>}</g>);
}
/* 2 — save: gallery grid fills; SAVING bar; on REMEMBER a cloud with a heart pops */
function PHSave({ T, t, beats }) {
  const sv = B(beats, 0, 0.05), em = B(beats, 1, 0.3), rm = B(beats, 3, 1.05);
  const n = t > sv ? Math.min(24, Math.floor((t - sv) / 0.04)) : 0;
  return (<g><XLBg kind="wall" />
    <XLCard x={80} y={50} w={560} h={510} /><XLText x={110} y={105} size={28} fill={K}>GALLERY</XLText>
    {[...Array(24)].map((_, i) => i < n && <rect key={i} x={110 + (i % 6) * 84} y={130 + Math.floor(i / 6) * 84} width="74" height="74" rx="6" fill={COLS[i % 5]} stroke={K} strokeWidth="4" opacity="0.85" />)}
    {t > em && <g><rect x="110" y="480" width="500" height="40" rx="20" fill={N} stroke={K} strokeWidth="5" /><rect x="116" y="486" width={488 * cl((t - em) / 0.8)} height="28" rx="14" fill={GR} /><XLText x={360} y={510} size={20} anchor="middle">SAVING…</XLText></g>}
    {t > rm && <XLPop t={t} at={rm}><g transform="translate(860 280)"><path d="M-130 60 a70 70 0 0 1 20 -130 a90 90 0 0 1 170 -10 a70 70 0 0 1 70 140 Z" fill={C} stroke={K} strokeWidth="7" />
      <path d="M0 50 C-60 10 -50 -40 0 -20 C50 -40 60 10 0 50 Z" fill={R} stroke={K} strokeWidth="5" /></g></XLPop>}
    {t > rm && <XLPop t={t} at={rm + 0.15}><XLChip x={860} y={470} text="SAFE FOREVER?" fill={A} col={K} size={26} /></XLPop>}</g>);
}
/* 3 — snapback: brain card vs phone card; a glowing memory orb slides from the brain into the phone; NOT YOU stamp */
function PHSnap({ T, t, beats }) {
  const tw = B(beats, 0, 0.05), ph = B(beats, 1, 0.3), mr = B(beats, 2, 0.6), ny = B(beats, 3, 1.0);
  const k = EO((t - mr) / 0.5);
  return (<g><XLBg kind="wallDark" />
    <XLPop t={t} at={tw}><g><XLCard x={90} y={110} w={340} h={380} /><path d="M260 210 c-90 -20 -120 60 -90 100 c-30 60 50 110 90 80 c40 30 120 -20 90 -80 c30 -40 0 -120 -90 -100 z" fill="#FF8FB1" stroke={K} strokeWidth="7" /><path d="M260 210 v180" stroke={K} strokeWidth="5" /><XLText x={260} y={460} size={30} fill={K} anchor="middle">YOU</XLText></g></XLPop>
    {t > ph && <XLPop t={t} at={ph}><XLPhone x={800} y={300} w={220} h={400} lit /></XLPop>}
    {t > ph && <g><XLGlow x={lp(260, 800, k)} y={lp(300, 280, k)} r={90} col={A} a={0.8} /><circle cx={lp(260, 800, k)} cy={lp(300, 280, k)} r="34" fill={A} stroke={K} strokeWidth="5" /><XLText x={lp(260, 800, k)} y={lp(300, 280, k) + 70} size={20} anchor="middle">MEMORY</XLText></g>}
    {t > ny && <XLPop t={t} at={ny}><XLStamp x={260} y={300} text="NOT YOU" size={42} rot={-8} /></XLPop>}</g>);
}
/* 4 — study: HENKEL chip; museum wall: frames pop; half get a camera, half an eye */
function PHStudy({ T, t, beats }) {
  const st = B(beats, 2, 0.8), ms = B(beats, 3, 1.2);
  return (<g><XLBg kind="wall" /><rect x="0" y="500" width="1080" height="110" fill="#3B2A24" stroke={K} strokeWidth="6" />
    <XLPop t={t} at={0.05}><XLChip x={540} y={56} text="HENKEL · 2014 · FAIRFIELD UNIVERSITY" fill={A} col={K} size={22} /></XLPop>
    {[0, 1, 2, 3].map((i) => <XLPop key={i} t={t} at={0.15 + i * 0.08}><Frame x={160 + i * 255} y={250} kind={i} /></XLPop>)}
    {t > st && [0, 1, 2, 3].map((i) => <XLPop key={i} t={t} at={st + i * 0.08}>{i % 2 ? <Eye x={160 + i * 255} y={400} s={1.1} /> : <Cam x={160 + i * 255} y={400} s={1.1} />}</XLPop>)}
    {t > ms && <XLPop t={t} at={ms}><g><XLChip x={290} y={560} text="PHOTOGRAPH" fill={N} size={22} /><XLChip x={790} y={560} text="JUST LOOK" fill={GR} col={K} size={22} /></g></XLPop>}</g>);
}
/* 5 — worse: next-day quiz card; looked-at frames get a green tick, photographed ones a red cross; WORSE stamp */
function PHWorse({ T, t, beats }) {
  const ob = B(beats, 0, 0.05), ph = B(beats, 1, 0.4), rm = B(beats, 2, 0.8), ws = B(beats, 3, 1.2);
  return (<g><XLBg kind="wallDark" />
    <XLCard x={60} y={40} w={960} h={520} /><XLText x={100} y={100} size={30} fill={K}>NEXT-DAY MEMORY TEST</XLText>
    {[0, 1, 2, 3].map((i) => <XLPop key={i} t={t} at={ob + i * 0.06}><g><Frame x={180 + i * 240} y={270} w={150} h={110} kind={i} />{i % 2 ? <Eye x={180 + i * 240} y={400} s={0.8} /> : <Cam x={180 + i * 240} y={400} s={0.8} />}</g></XLPop>)}
    {t > rm && [1, 3].map((i) => <XLPop key={i} t={t} at={rm}><path d={`M${150 + i * 240} 470 l22 24 l42 -50`} fill="none" stroke={GR} strokeWidth="14" strokeLinecap="round" /></XLPop>)}
    {t > ph && [0, 2].map((i) => <XLPop key={i} t={t} at={ph + 0.2}><g stroke={R} strokeWidth="14" strokeLinecap="round"><line x1={155 + i * 240} y1="450" x2={205 + i * 240} y2="500" /><line x1={205 + i * 240} y1="450" x2={155 + i * 240} y2="500" /></g></XLPop>)}
    {t > ws && <XLPop t={t} at={ws}><XLStamp x={720} y={100} text="PHOTOGRAPHED = WORSE" size={28} rot={-3} /></XLPop>}</g>);
}
/* 6 — name: the phone holds a little glowing brain; Ivy's head shows a dashed empty spot; name stamp on EFFECT */
function PHName({ T, t, beats }) {
  const im = B(beats, 1, 0.35), ef = B(beats, 2, 0.7), pk = B(beats, 3, 1.0);
  return (<g><XLBg kind="wall" />
    <XLChar x={250} y={470} s={0.55} who="ivy" mood={t > pk ? 'worried' : 'neutral'} look={[18, 0]} bl={blink(T)} />
    {t > im && <XLPop t={t} at={im}><circle cx="250" cy="430" r="34" fill="none" stroke="#fff" strokeWidth="6" strokeDasharray="12 10" /></XLPop>}
    <XLPhone x={760} y={330} w={220} h={380} rot={6} lit>{t > pk && <g><XLGlow x={94} y={170} r={110} col={A} a={0.7} /><path d="M94 120 c-60 -12 -80 40 -60 66 c-20 40 34 74 60 54 c26 20 80 -14 60 -54 c20 -26 0 -80 -60 -66 z" fill="#FF8FB1" stroke={K} strokeWidth="6" /></g>}</XLPhone>
    <XLPop t={t} at={ef}><XLStamp x={540} y={80} text="PHOTO-TAKING IMPAIRMENT EFFECT" size={30} rot={-3} /></XLPop>
    {t > pk && <XLPop t={t} at={pk + 0.15}><XLChip x={760} y={570} text="PHONE: HAS IT" fill={A} col={K} size={22} /></XLPop>}</g>);
}
/* 7 — zoom: a painting; a viewfinder frame shrinks onto one detail; DETAIL KEPT chip on HELPED */
function PHZoom({ T, t, beats }) {
  const zi = B(beats, 1, 0.3), dt = B(beats, 2, 0.65), hp = B(beats, 3, 1.0);
  const k = EO((t - zi) / 0.5);
  const fx = lp(540, 650, k), fy = lp(300, 250, k), fw = lp(700, 200, k), fh = lp(420, 150, k);
  return (<g><XLBg kind="wall" />
    <Frame x={540} y={300} w={640} h={420} kind={3} />
    {t > dt && <XLPop t={t} at={dt}><g><circle cx="650" cy="250" r="34" fill={R} stroke={K} strokeWidth="5" /><path d="M680 250 l30 -10 l-30 -10 z" fill={A} stroke={K} strokeWidth="4" /><circle cx="640" cy="240" r="7" fill={K} /></g></XLPop>}
    {t > zi && <g fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round">{[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy], i) => <path key={i} d={`M${fx + sx * fw / 2} ${fy + sy * fh / 2 - sy * 40} V${fy + sy * fh / 2} H${fx + sx * fw / 2 - sx * 40}`} />)}</g>}
    {t > hp && <XLPop t={t} at={hp}><XLChip x={650} y={380} text="DETAIL KEPT ✓" fill={GR} col={K} size={26} /></XLPop>}</g>);
}
/* 8 — payoff: one flash; the phone slides into a pocket; Ivy smiles wide at the lit tree; Gus beside her */
function PHPayoff({ T, t, beats }) {
  const op = B(beats, 1, 0.35), aw = B(beats, 3, 1.0), lk = B(beats, 4, 1.35);
  const down = EO((t - aw) / 0.4);
  return (<g><XLBg kind="wallDark" /><Lights T={T} /><Tree x={540} y={420} s={1.3} T={T} />
    {t > lk && <XLGlow x={540} y={260} r={260} col={A} a={0.35} />}
    <XLChar x={210} y={470} s={0.5} who="ivy" mood={t > lk ? 'relief' : 'smile'} look={[16, -10]} bl={blink(T)} />
    <XLChar x={880} y={470} s={0.5} who="gus" mood="smile" look={[-16, -10]} bl={blink(T, 0.6)} />
    {down < 1 && <XLPhone x={360} y={lp(300, 640, down)} w={130} h={230} rot={8} lit />}
    <Flash x={360} y={280} k={(t - op) / 0.3} />
    {t > op && <XLPop t={t} at={op}><XLChip x={360} y={80} text="1 PHOTO" fill={A} col={K} size={26} /></XLPop>}
    {t > lk && <XLPop t={t} at={lk}><XLStamp x={540} y={560} text="JUST LOOKING" size={32} rot={-3} col={GR} /></XLPop>}</g>);
}
/* 9 — end: Ivy sends to Gus; Gus's phone shows a 10,000 PHOTOS badge; he grins */
function PHEnd({ T, t, beats }) {
  const sd = B(beats, 2, 0.75), fr = B(beats, 3, 1.05), tk = B(beats, 4, 1.4), ph = B(beats, 5, 1.75);
  return (<g><XLBg kind="wall" />
    <XLPop t={t} at={0.05}><XLChip x={540} y={60} text="PHOTO FIRST OR LOOK FIRST?" fill={A} col={K} size={26} /></XLPop>
    <XLChar x={190} y={440} s={0.55} who="ivy" mood="smile" bl={blink(T)} />
    {t > sd && <g><circle cx="430" cy="300" r="64" fill={A} stroke={K} strokeWidth="7" /><path d="M398 300 l70 -32 l-18 70 l-14 -24 z" fill="#fff" stroke={K} strokeWidth="5" strokeLinejoin="round" />
      <path d={`M510 300 H${lp(510, 650, EO((t - sd) / 0.5))}`} stroke="#fff" strokeWidth="10" strokeDasharray="22 16" strokeDashoffset={-T * 60} /></g>}
    {t > fr && <XLPop t={t} at={fr}><XLChar x={860} y={440} s={0.55} who="gus" mood={t > ph ? 'squint' : 'smile'} look={[-14, 0]} bl={blink(T, 0.5)} /></XLPop>}
    {t > tk && <XLPop t={t} at={tk}><XLPhone x={700} y={200} w={120} h={210} rot={-10} lit>{[...Array(9)].map((_, i) => <rect key={i} x={10 + (i % 3) * 30} y={14 + Math.floor(i / 3) * 30} width="24" height="24" fill={COLS[i % 5]} />)}</XLPhone></XLPop>}
    {t > ph && <XLPop t={t} at={ph}><XLChip x={860} y={560} text="10,000 PHOTOS" fill={R} size={26} /></XLPop>}</g>);
}

Object.assign(window, { PHHook, PHSave, PHSnap, PHStudy, PHWorse, PHName, PHZoom, PHPayoff, PHEnd });
})();
