// art.jsx — "They Replied 'ok.' With a Full Stop. Are They Mad?" (Ivy ep. 8, experiment log, pattern: test; Gus on the other end).
// Gunraj, Drumm-Hewitt, Dashow, Upadhyay & Klin 2016 (Computers in Human Behavior 55:1067, "Texting insincerely"): 126 Binghamton
// undergraduates rated one-word replies (Okay, Sure, Yeah, Yup); as text messages, replies ending in a period were rated less sincere
// than without; no such difference for handwritten notes. Dials/bars are shapes only (no scale, no invented numbers).
// Gus is a grey avatar inside the chat (he appears as XLChar only in the payoff). 9 lines / ~82 words; ≥ 2 beat events per panel.
(function () {
const { ACC: A, RED: R, INK: K, CREAM: C, NAVY: N, GREY: G, GREEN: GR, BLUE: BL, clamp: cl, eo: EO, back: BK, osc: OS, hsh, beat: B } = XL;
const lp2 = (a, b2, k) => a + (b2 - a) * k;
const blink = (T, ph = 0) => (((T + ph) % 3.4) > 3.26 ? 1 : 0);

/* Gus's reply bubble "ok." with a fat, highlightable full stop; hot 0..1 rings the dot */
function OkBubble({ x, y, s = 1, text = 'ok', dot = true, hot = 0 }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="0" y="0" width={text.length * 34 + 96} height="96" rx="30" fill="#fff" stroke={K} strokeWidth="6" />
    <text x="36" y="66" fontSize="52" fill={K} style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800 }}>{text}</text>
    {dot && <circle cx={36 + text.length * 34 + 14} cy="58" r="9" fill={K} />}
    {hot > 0 && <circle cx={36 + text.length * 34 + 14} cy="58" r={22 + 6 * Math.sin(hot * 6)} fill="none" stroke={R} strokeWidth="7" opacity={cl(hot * 3)} />}
  </g>);
}
/* a snowflake (cold) */
function Flake({ x, y, s = 1, rot = 0 }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} stroke="#9AD8FF" strokeWidth="8" strokeLinecap="round">
    {[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a})`}><line x1="0" y1="-40" x2="0" y2="40" /><path d="M-12 -28 L0 -16 L12 -28 M-12 28 L0 16 L12 28" fill="none" /></g>)}</g>);
}
/* sincerity meter: needle from left (cold) to right (warm); v 0..1 */
function Meter({ x, y, v, label }) {
  const a = (-90 + 180 * v) * Math.PI / 180;
  return (<g><path d={`M${x - 120} ${y} A120 120 0 0 1 ${x + 120} ${y}`} fill="none" stroke="#9AD8FF" strokeWidth="26" />
    <path d={`M${x} ${y - 120} A120 120 0 0 1 ${x + 120} ${y}`} fill="none" stroke={A} strokeWidth="26" />
    <line x1={x} y1={y} x2={x + Math.sin(a) * 100} y2={y - Math.cos(a) * 100} stroke={K} strokeWidth="10" strokeLinecap="round" /><circle cx={x} cy={y} r="14" fill={K} />
    <XLText x={x} y={y + 50} size={24} fill={C} anchor="middle">{label}</XLText></g>);
}

/* 1 — the chat: you ask, Gus answers "ok." — the dot gets ringed */
function XIOText({ T, t, beats }) {
  const ask = B(beats, 1, 0.5), rep = B(beats, 3, 1.4), stop = B(beats, 4, 1.8);
  return (<XLChat name="GUS" status={t > ask && t < rep ? 'TYPING…' : 'ONLINE'}>
    <XLPop t={t} at={ask}><XLBubble x={560} y={140} w={340} lines={['PIZZA TONIGHT?']} mine /></XLPop>
    <XLPop t={t} at={rep}><OkBubble x={190} y={260} hot={t > stop ? (t - stop) : 0} /></XLPop>
    <XLFade t={t} at={stop + 0.15}><XLChip x={560} y={330} text="FULL STOP." fill={R} size={28} rot={-4} /></XLFade>
    <XLFade t={t} at={0} out={ask}><XLText x={540} y={300} size={30} fill={G} anchor="middle">TUESDAY 6:02 PM</XLText></XLFade></XLChat>);
}
/* 2 — the test: Ivy stares; pause icon; card A = overthinking (spiral), card B = the dot is colder (dot + snowflake) */
function XIOPick({ T, t, beats }) {
  const a = B(beats, 1, 0.6), bb = B(beats, 3, 1.6);
  return (<g><XLBg kind="wallDark" />
    <XLFade t={t} at={0} out={a}><XLChar x={540} y={330} s={0.85} who="ivy" mood="worried" look={[0, 10]} bl={blink(T)} /></XLFade>
    <XLPop t={t} at={0.1}><g><rect x="500" y="22" width="26" height="70" rx="8" fill="#fff" /><rect x="554" y="22" width="26" height="70" rx="8" fill="#fff" /></g></XLPop>
    <XLPop t={t} at={a}><g><XLCard x={110} y={120} w={390} h={420} fill={N} />
      <XLText x={140} y={185} size={48} fill={G}>A</XLText><XLSpiral x={305} y={300} r={80} rot={T * 120} col={G} sw={14} />
      <XLText x={305} y={450} size={30} fill="#fff" anchor="middle">YOU'RE</XLText><XLText x={305} y={495} size={30} fill="#fff" anchor="middle">OVERTHINKING</XLText></g></XLPop>
    <XLPop t={t} at={bb}><g><XLCard x={580} y={120} w={390} h={420} fill={N} />
      <XLText x={610} y={185} size={48} fill={A}>B</XLText><circle cx="775" cy="300" r="46" fill="#fff" stroke={K} strokeWidth="6" /><Flake x={860} y={230} s={0.8} rot={T * 40} />
      <XLText x={775} y={450} size={30} fill="#fff" anchor="middle">THAT DOT IS</XLText><XLText x={775} y={495} size={30} fill="#9AD8FF" anchor="middle">COLDER</XLText></g></XLPop>
    <XLFade t={t} at={bb}><XLText x={540} y={350} size={44} fill={A} anchor="middle">OR</XLText></XLFade></g>);
}
/* 3 — snapback: card A gets a NOT THIS TIME stamp; Ivy's eyes go wide */
function XIOTwist({ T, t, beats }) {
  const st = B(beats, 2, 0.9);
  return (<g><XLBg kind="wall" />
    <XLCard x={90} y={110} w={420} h={400} fill={N} /><XLText x={120} y={180} size={48} fill={G}>A</XLText>
    <XLSpiral x={300} y={300} r={80} rot={T * 120} col={G} sw={14} /><XLText x={300} y={460} size={30} fill="#fff" anchor="middle">OVERTHINKING</XLText>
    <XLPop t={t} at={B(beats, 1, 0.4)}><XLChip x={300} y={80} text="USUALLY" fill={A} col={K} size={28} /></XLPop>
    <XLPop t={t} at={st}><XLStamp x={300} y={330} text="NOT THIS TIME" size={40} rot={-10} /></XLPop>
    <XLChar x={790} y={330} s={0.85} who="ivy" mood={t > st ? 'wide' : 'squint'} look={[-14, 0]} bl={blink(T, 0.3)} /></g>);
}
/* 4 — the study: a Binghamton case card; a grid of 126 students fills; an example exchange pops on a phone */
function XIOStudy({ T, t, beats }) {
  const n = Math.round(126 * cl((t - B(beats, 1, 0.5)) / 0.9));
  return (<g><XLBg kind="wall" />
    <XLText x={540} y={64} size={28} fill={C} anchor="middle">BINGHAMTON UNIVERSITY · 2016</XLText>
    <g>{[...Array(126)].map((_, i) => i < n ? <circle key={i} cx={90 + (i % 14) * 34} cy={130 + Math.floor(i / 14) * 40} r="13" fill={i % 9 === 0 ? A : '#9AA3BF'} stroke={K} strokeWidth="3" /> : null)}</g>
    <XLFade t={t} at={B(beats, 1, 0.5)}><XLText x={300} y={540} size={58} fill="#fff" anchor="middle">{n}</XLText><XLText x={300} y={580} size={22} fill={G} anchor="middle">STUDENTS</XLText></XLFade>
    <XLPop t={t} at={B(beats, 2, 1.2)}><XLPhone x={820} y={320} w={300} h={520} lit>
      <XLBubble x={14} y={30} w={240} lines={['GOT TICKETS.', 'WANNA COME?']} size={22} />
      <g transform="translate(40 190)"><rect width="190" height="80" rx="26" fill={BL} stroke={K} strokeWidth="5" /><XLText x={95} y={52} size={30} fill="#fff" anchor="middle">YUP</XLText></g>
      <XLText x={134} y={330} size={22} fill={K} anchor="middle">ONE-WORD REPLY</XLText></XLPhone></XLPop></g>);
}
/* 5 — result: OKAY / SURE bubbles, with and without the dot; the sincerity needle drops for the dotted ones */
function XIOSincere({ T, t, beats }) {
  const dot = B(beats, 2, 1.0), drop = cl((t - B(beats, 4, 1.9)) / 0.5);
  return (<g><XLBg kind="wallDark" />
    <XLPop t={t} at={0.05}><OkBubble x={120} y={90} s={1.1} text="Okay" dot={t > dot} hot={t > dot ? t - dot : 0} /></XLPop>
    <XLPop t={t} at={B(beats, 0, 0) + 0.4}><OkBubble x={120} y={260} s={1.1} text="Sure" dot={t > dot + 0.15} /></XLPop>
    <XLFade t={t} at={dot}><XLChip x={250} y={470} text="+ FULL STOP" fill={R} size={28} /></XLFade>
    <Meter x={760} y={330} v={0.75 - 0.6 * EO(drop)} label="HOW SINCERE?" />
    <XLFade t={t} at={B(beats, 4, 1.9) + 0.4}><XLChip x={760} y={460} text="LESS" fill="#9AD8FF" col={K} size={30} /></XLFade>
    <XLText x={760} y={570} size={20} fill={G} anchor="middle">SHAPE ONLY · NO SCALE</XLText></g>);
}
/* 6 — on paper: the same "Okay." handwritten on a sticky note; equals sign; NO DIFFERENCE stamp */
function XIOPaper({ T, t, beats }) {
  const st = B(beats, 2, 1.0);
  return (<g><XLBg kind="wood" />
    <XLPop t={t} at={0.05}><g><rect x="160" y="140" width="320" height="300" fill="#FFE98A" stroke={K} strokeWidth="6" transform="rotate(-5 320 290)" />
      <text x="320" y="320" textAnchor="middle" fontSize="80" fill={BL} transform="rotate(-5 320 290)" style={{ fontFamily: "'Caveat', 'Comic Sans MS', cursive", fontWeight: 700 }}>Okay.</text></g></XLPop>
    <XLPop t={t} at={B(beats, 1, 0.5)}><g><rect x="600" y="140" width="320" height="300" fill="#FFE98A" stroke={K} strokeWidth="6" transform="rotate(4 760 290)" />
      <text x="760" y="320" textAnchor="middle" fontSize="80" fill={BL} transform="rotate(4 760 290)" style={{ fontFamily: "'Caveat', 'Comic Sans MS', cursive", fontWeight: 700 }}>Okay</text></g></XLPop>
    <XLFade t={t} at={B(beats, 1, 0.5) + 0.2}><XLText x={540} y={320} size={90} fill="#fff" anchor="middle">=</XLText></XLFade>
    <XLPop t={t} at={st}><XLStamp x={540} y={530} text="NO DIFFERENCE" size={44} rot={-3} col={GR} /></XLPop></g>);
}
/* 7 — the truth: the dot grows into a tone knob; TONE stamp; Ivy relaxes */
function XIOTone({ T, t, beats }) {
  const g = EO((t - B(beats, 1, 0.4)) / 0.6), tone = B(beats, 3, 1.4);
  return (<g><XLBg kind="wall" />
    <XLFade t={t} at={0} out={B(beats, 1, 0.4) + 0.3}><OkBubble x={180} y={240} s={1.3} /></XLFade>
    <g transform={`translate(${lp2(331, 360, g)} ${lp2(316, 300, g)})`}><circle r={12 + 118 * g} fill={K} stroke={C} strokeWidth={g > 0.5 ? 8 : 0} />
      {g > 0.6 && <line x1="0" y1="0" x2={Math.sin((OS(T, 2) * 50 - 30) * Math.PI / 180) * 100} y2={-Math.cos((OS(T, 2) * 50 - 30) * Math.PI / 180) * 100} stroke={A} strokeWidth="14" strokeLinecap="round" />}
      {g > 0.6 && ['COLD', 'WARM'].map((s, i) => <XLText key={s} x={i ? 150 : -150} y={-110} size={24} fill={i ? A : '#9AD8FF'} anchor="middle">{s}</XLText>)}</g>
    <XLPop t={t} at={B(beats, 2, 0.9)}><XLChip x={340} y={540} text="NOT GRAMMAR" fill={N} size={28} /></XLPop>
    <XLPop t={t} at={tone}><XLStamp x={790} y={110} text="TONE" size={60} rot={6} col={A} /></XLPop>
    <XLChar x={820} y={400} s={0.7} who="ivy" mood={t > tone ? 'relief' : 'squint'} look={[-18, 0]} bl={blink(T)} /></g>);
}
/* 8 — payoff: the chat again; Gus adds "BRING GARLIC BREAD!!"; Ivy pops in relieved; SAME GUS chip */
function XIOBread({ T, t, beats }) {
  const add = B(beats, 1, 0.6), same = B(beats, 2, 1.6);
  return (<XLChat name="GUS" status={t < add ? 'TYPING…' : 'ONLINE'}>
    <XLBubble x={560} y={130} w={340} lines={['PIZZA TONIGHT?']} mine />
    <OkBubble x={190} y={230} s={0.8} />
    <XLPop t={t} at={add}><XLBubble x={190} y={330} w={470} lines={['BRING GARLIC BREAD!!']} /></XLPop>
    <XLPop t={t} at={same}><XLChip x={790} y={300} text="SAME GUS" fill={A} col={K} size={30} rot={5} /></XLPop>
    <XLPop t={t} at={B(beats, 3, 2.1)}><g><XLChar x={1000} y={430} s={0.42} who="ivy" mood="smile" look={[-12, -8]} /></g></XLPop></XLChat>);
}
/* 9 — question, then the share: A or B chips; a paper plane to the friend who full-stops every text */
function XIOShare({ T, t, beats }) {
  const share = t >= B(beats, 1, 0.6);
  return (<g><XLBg kind="wall" />
    {!share ? (<g><XLCard x={190} y={60} w={700} h={480} />
      <XLText x={540} y={230} size={64} fill={K} anchor="middle">A OR B?</XLText>
      <XLPop t={t} at={0.1}><XLChip x={420} y={380} text="A" fill={G} size={48} /></XLPop>
      <XLPop t={t} at={0.25}><XLChip x={660} y={380} text="B" fill={A} col={K} size={48} /></XLPop></g>)
    : (<g><XLPulse T={T}><circle cx="300" cy="300" r="120" fill={A} stroke={K} strokeWidth="8" /></XLPulse>
      <path d="M240 300 L370 240 L330 370 L305 318 Z" fill="#fff" stroke={K} strokeWidth="6" strokeLinejoin="round" />
      <path d="M460 300 H640" stroke="#fff" strokeWidth="10" strokeDasharray="26 18" strokeDashoffset={-T * 60} /><path d="M640 270 L680 300 L640 330" stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" />
      <XLPop t={t} at={B(beats, 3, 1.8)}><g><XLCard x={720} y={110} w={270} h={380} />
        <g transform="translate(855 220)"><circle r="62" fill="#C9CEDF" stroke={K} strokeWidth="6" /><circle cy="-14" r="24" fill={G} /><path d="M-40 42 Q0 0 40 42" fill={G} /></g>
        <XLText x={855} y={350} size={30} fill={K} anchor="middle">ok.</XLText>
        <XLText x={855} y={400} size={22} fill={K} anchor="middle">FULL-STOPS</XLText>
        <XLText x={855} y={440} size={22} fill={R} anchor="middle">EVERY TEXT</XLText></g></XLPop></g>)}</g>);
}

Object.assign(window, { XIOText, XIOPick, XIOTwist, XIOStudy, XIOSincere, XIOPaper, XIOTone, XIOBread, XIOShare });
})();
