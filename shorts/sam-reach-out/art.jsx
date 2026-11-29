// art.jsx — "That 'Random' Text Means More Than You Think" (Ted type 2, Sam ep. 8 with Grace). 972×1728 card;
// captions sit in the top third, so subjects stay in the lower 60%. Pure functions of T and t. People via <T2Bust>.
// Reaching out: Liu, Rim, Min & Min (JPSP, online 2022 / print 2023, "The surprise of reaching out"): across preregistered
// experiments, initiators underestimated how much recipients appreciated being reached out to, more so when it was a
// surprise. No numbers on screen (the meters are labelled SCHEMATIC).
(function () {
const INK = '#141821', CREAM = '#E9E4D8', YEL = '#FFD23F', RED = '#B3202A', TEAL = '#2B6E7A', NAVY = '#1F3B73', PURP = '#6A3FA0', ORG = '#E07A2E', GRN = '#4E9A6A', TAU = Math.PI * 2;
const osc = (T, p, ph = 0) => Math.sin((T / p + ph) * TAU);
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const tw = (t, s, d) => Easing.easeOutCubic(cl((t - s) / d));
const pop = (t, s, d = 0.35) => Easing.easeOutBack(cl((t - s) / d));
const BOLD = 'Montserrat, sans-serif';
const bt = (beats, i, fb) => (beats && beats[i] != null ? beats[i] : fb);

function Chip({ x, y, text, k = 1, fill = YEL, col = INK, size = 34, w, rot = 0 }) {
  if (k <= 0) return null;
  const W = w || text.length * size * 0.72 + 60;
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}><rect x={-W / 2} y="-34" width={W} height="68" rx="34" fill={fill} />
    <text y={size * 0.36} textAnchor="middle" fontFamily={BOLD} fontWeight="900" fontSize={size} fill={col}>{text}</text></g>);
}
/* a phone held upright; children draw on the screen (0,0 = screen top-left, 300×520) */
function Phone({ x, y, s = 1, rot = 0, children, glow = 0 }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {glow > 0 && <circle cx="0" cy="0" r="360" fill={YEL} opacity={0.25 * glow} />}
    <rect x="-170" y="-300" width="340" height="600" rx="44" fill={INK} />
    <rect x="-150" y="-270" width="300" height="520" rx="20" fill="#F7F4EC" />
    <rect x="-40" y="-288" width="80" height="10" rx="5" fill="#3a3f4e" />
    <g transform="translate(-150 -270)">{children}</g></g>);
}
/* chat header + bubbles inside a phone screen */
function ChatHead({ name = 'OMAR', sub = 'LAST CHAT: 2 YEARS AGO' }) {
  return (<g><rect width="300" height="90" rx="20" fill={NAVY} /><rect y="60" width="300" height="30" fill={NAVY} />
    <circle cx="44" cy="45" r="26" fill={ORG} /><text x="84" y="44" fontFamily={BOLD} fontWeight="900" fontSize="26" fill="#fff">{name}</text>
    <text x="84" y="72" fontFamily={BOLD} fontWeight="700" fontSize="13" fill="#fff" opacity="0.7">{sub}</text></g>);
}
function Bubble({ x, y, w, text, mine = true, size = 24, k = 1 }) {
  if (k <= 0) return null;
  return (<g transform={`translate(${x} ${y}) scale(${k})`}><rect x={mine ? -w : 0} y="-30" width={w} height="60" rx="26" fill={mine ? TEAL : '#fff'} stroke={mine ? 'none' : '#d5cfc2'} strokeWidth="3" />
    <text x={mine ? -w / 2 : w / 2} y={size * 0.36} textAnchor="middle" fontFamily={BOLD} fontWeight="800" fontSize={size} fill={mine ? '#fff' : INK}>{text}</text></g>);
}
/* a schematic meter */
function Meter({ x, y, v, label, col }) {
  return (<g transform={`translate(${x} ${y})`}><rect x="-60" y="-300" width="120" height="300" rx="30" fill="#fff" opacity="0.25" />
    <rect x="-60" y={-300 * v} width="120" height={300 * v} rx="30" fill={col} />
    <text y="60" textAnchor="middle" fontFamily={BOLD} fontWeight="900" fontSize="30" fill="#fff">{label}</text></g>);
}
/* a pointing thumb hovering over a button */
function Thumb({ x, y, press = 0 }) {
  return (<g transform={`translate(${x} ${y + press * 18})`}><rect x="-38" y="0" width="76" height="200" rx="38" fill="#F1C3A0" /><ellipse cx="0" cy="18" rx="26" ry="20" fill="#F7DCC6" /></g>);
}

/* 1 — hook: Sam, phone up, thumb hovering over SEND on "hey! long time" to Jess */
function SRHover({ T, t, beats }) {
  const c3 = bt(beats, 3, 1.4), hov = osc(T, 0.9) * 10;
  return (<g>
    <circle cx="486" cy="1180" r="430" fill={TEAL} />
    <T2Bust who="sam" x={290} y={1360} s={0.62} T={T} mood="nervous" disc={false} look={10} />
    <Phone x={690} y={1080} s={0.82} rot={6}>
      <ChatHead />
      <Bubble x={280} y={180} w={230} text="HEY! LONG TIME" k={pop(t, 0.1)} />
      <rect x="20" y="450" width="200" height="50" rx="25" fill="#fff" stroke="#d5cfc2" strokeWidth="3" /><circle cx="262" cy="475" r="28" fill={TEAL} />
      <path d="M250 475 h24 m-10 -10 l10 10 l-10 10" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
    </Phone>
    <Chip x={690} y={700} text="SEND?" k={pop(t, bt(beats, 1, 0.5))} size={40} />
    <Chip x={690} y={790} text="TOO RANDOM…" k={pop(t, c3)} fill={RED} col="#fff" size={28} />
  </g>);
}
/* 2 — lean: typed "hey", then the delete key eats it, letter by letter */
function SRDelete({ T, t, beats }) {
  const c2 = bt(beats, 2, 0.9), typed = 'HEY :)', n = t < c2 ? Math.min(typed.length, Math.floor(t * 8)) : Math.max(0, typed.length - Math.floor((t - c2) * 10));
  return (<g>
    <circle cx="486" cy="1180" r="430" fill={NAVY} />
    <Phone x={486} y={1150} s={0.95}>
      <ChatHead />
      <rect x="20" y="430" width="260" height="60" rx="30" fill="#fff" stroke="#d5cfc2" strokeWidth="3" />
      <text x="44" y="470" fontFamily={BOLD} fontWeight="800" fontSize="28" fill={INK}>{typed.slice(0, n)}{Math.floor(T * 2) % 2 ? '|' : ''}</text>
      {t > c2 && <g transform={`translate(150 330) scale(${pop(t, c2)})`}><rect x="-110" y="-40" width="220" height="80" rx="16" fill={RED} />
        <text y="12" textAnchor="middle" fontFamily={BOLD} fontWeight="900" fontSize="32" fill="#fff">⌫ DELETE</text></g>}
    </Phone>
  </g>);
}
/* 3 — snapback: the friend's side — a phone lights up, a huge happy reaction */
function SRLoved({ T, t, beats }) {
  const c2 = bt(beats, 2, 0.9);
  return (<g>
    <circle cx="486" cy="1180" r="430" fill="#7A1A22" />
    <T2Bust who="omar" x={486} y={1380} s={0.6} T={T} mood={t > c2 ? 'happy' : 'shocked'} disc={false} ph={0.4} />
    <Phone x={760} y={960} s={0.5} rot={10} glow={cl(t / 0.3)}>
      <ChatHead name="SAM" sub="JUST NOW" />
      <Bubble x={20} y={180} w={230} text="HEY! LONG TIME" mine={false} />
    </Phone>
    {t > c2 && [0, 1, 2, 3, 4].map((i) => { const a = i * 1.25 + 0.4; return <path key={i} d="M0 -26 C-26 -52 -52 -26 0 16 C52 -26 26 -52 0 -26 Z" fill={YEL}
      transform={`translate(${486 + Math.cos(a) * 330} ${1120 + Math.sin(a) * 260 - tw(t, c2, 1.2) * 60}) scale(${pop(t, c2 + i * 0.06)})`} />; })}
    <Chip x={240} y={760} text="OMAR" fill="#fff" k={pop(t, 0.1)} size={30} />
  </g>);
}
/* 4 — the study: sender's guess vs recipient's real appreciation */
function SRStudy({ T, t, beats }) {
  const c3 = bt(beats, 3, 1.6), g = tw(t, c3 - 0.2, 0.7);
  return (<g>
    <circle cx="486" cy="1180" r="430" fill="#1F5560" />
    <Chip x={486} y={690} text="REACHING-OUT STUDY · 2022" k={pop(t, 0.05)} size={28} />
    <Meter x={300} y={1420} v={lerp(0.1, 0.45, g)} label="SENDER'S GUESS" col="#C9CED6" />
    <Meter x={672} y={1420} v={lerp(0.1, 0.85, g)} label="HOW IT FELT" col={YEL} />
    {t > c3 && <path d="M380 1060 Q486 960 590 900" fill="none" stroke="#fff" strokeWidth="8" strokeDasharray="14 12" opacity={g} />}
    <text x="486" y="1560" textAnchor="middle" fontFamily={BOLD} fontWeight="900" fontSize="22" fill="#fff" opacity="0.7">SCHEMATIC · NOT REAL VALUES</text>
  </g>);
}
/* 5 — surprise: a gift-like envelope pops out of nowhere; the gap between two bars widens */
function SRGap({ T, t, beats }) {
  const c0 = bt(beats, 1, 0.5), g = tw(t, c0, 0.9);
  return (<g>
    <circle cx="486" cy="1180" r="430" fill={NAVY} />
    <g transform={`translate(486 ${960 + osc(T, 1.3) * 8}) scale(${pop(t, c0 - 0.1)})`}>
      <rect x="-170" y="-110" width="340" height="220" rx="16" fill="#fff" /><path d="M-170 -110 L0 20 L170 -110" fill="none" stroke={INK} strokeWidth="10" strokeLinejoin="round" />
      <text x="150" y="-90" fontFamily={BOLD} fontWeight="900" fontSize="110" fill={RED}>!</text></g>
    <g transform="translate(486 1360)">
      <rect x="-300" y="-30" width="260" height="60" rx="30" fill="#C9CED6" transform={`translate(${-60 * g} 0)`} />
      <rect x="40" y="-30" width="260" height="60" rx="30" fill={YEL} transform={`translate(${60 * g} 0)`} />
      <path d={`M${-40 - 60 * g} 70 L${40 + 60 * g} 70`} stroke={RED} strokeWidth="10" strokeLinecap="round" />
      <text y="140" textAnchor="middle" fontFamily={BOLD} fontWeight="900" fontSize="34" fill={RED} opacity={g}>THE GAP</text></g>
  </g>);
}
/* 6 — the turn: Grace, calm; Sam presses SEND — whoosh-free: the bubble just pops into the chat */
function SRGrace({ T, t, beats }) {
  const c3 = bt(beats, 3, 1.5);
  return (<g>
    <circle cx="486" cy="1180" r="430" fill={PURP} />
    <T2Bust who="grace" x={280} y={1360} s={0.56} T={T} mood="happy" disc={false} look={8} />
    <T2Bust who="sam" x={700} y={1420} s={0.5} T={T} mood={t > c3 ? 'happy' : 'nervous'} disc={false} look={-6} ph={0.5} />
    <Phone x={700} y={930} s={0.62} rot={-4}>
      <ChatHead />
      {t > c3 && <Bubble x={280} y={180} w={230} text="HEY! LONG TIME" k={pop(t, c3)} />}
      {t > c3 + 0.6 && <text x="280" y="236" textAnchor="end" fontFamily={BOLD} fontWeight="800" fontSize="18" fill={TEAL}>SENT ✓</text>}
    </Phone>
    <Chip x={300} y={720} text="RANDOM = GIFT" k={pop(t, bt(beats, 2, 0.9))} size={30} />
  </g>);
}
/* 7 — self-proof: a thought bubble with an empty silhouette — "them" */
function SRThem({ T, t, beats }) {
  const c4 = bt(beats, 4, 1.8);
  return (<g>
    <circle cx="486" cy="1180" r="430" fill="#A85A1F" />
    {[0, 1].map((i) => <circle key={i} cx={420 - i * 60} cy={1420 - i * 70} r={22 - i * 6} fill="#fff" opacity={pop(t, 0.1 + i * 0.1)} />)}
    <g transform={`translate(486 1080) scale(${pop(t, 0.3)})`}>
      <ellipse rx="300" ry="230" fill="#fff" />
      <circle cy="-50" r="80" fill="#C9C0AE" /><path d="M-140 150 Q-140 40 0 40 Q140 40 140 150 Z" fill="#C9C0AE" />
      <text x="0" y="-40" textAnchor="middle" fontFamily={BOLD} fontWeight="900" fontSize="90" fill="#fff">?</text></g>
    {t > c4 && <Chip x={486} y={760} text="YEAH, THEM." k={pop(t, c4)} size={36} />}
  </g>);
}
/* 8 — outro: Sam's phone buzzes back — "OMG HI!!" — Grace smug */
function SROutro({ T, t, beats }) {
  return (<g>
    <circle cx="486" cy="1180" r="430" fill={TEAL} />
    <Phone x={486} y={960} s={0.66} glow={tw(t, 0.2, 0.4)}>
      <ChatHead />
      <Bubble x={280} y={170} w={230} text="HEY! LONG TIME" />
      <Bubble x={20} y={250} w={200} text="NO WAY!! HI!!" mine={false} k={pop(t, 0.3)} />
      <Bubble x={20} y={330} w={260} text="I WAS JUST THINKING" mine={false} size={20} k={pop(t, 0.7)} />
      <Bubble x={20} y={400} w={200} text="OF YOU!!" mine={false} size={22} k={pop(t, 0.9)} />
    </Phone>
    <T2Bust who="sam" x={250} y={1500} s={0.36} T={T} mood="happy" disc={false} look={6} />
    <T2Bust who="grace" x={722} y={1500} s={0.36} T={T} mood="smug" disc={false} look={-6} ph={0.4} />
  </g>);
}

Object.assign(window, { SRHover, SRDelete, SRLoved, SRStudy, SRGap, SRGrace, SRThem, SROutro });
})();
