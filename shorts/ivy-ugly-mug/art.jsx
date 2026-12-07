// art.jsx — "Why Your Ugly Mug Is Suddenly Your Favourite" (Ivy ep. 9, experiment log; Finn as the critic).
// Beggan 1992 (JPSP 62:229, "On the social nature of nonsocial perception: The mere ownership effect"): under the guise of a
// consumer preference task, participants given an object to keep (e.g. an insulator) rated it more favourably than non-owners.
// Ratings are drawn as stars/shapes only (no invented numbers). Ivy = the viewer's stand-in. 8 lines / 73 words; >= 2 beat events per panel.
(function () {
const { ACC: A, RED: R, INK: K, CREAM: C, NAVY: N, GREY: G, GREEN: GR, BLUE: BL, clamp: cl, eo: EO, osc: OS, beat: B, lerp: lp } = XL;
const blink = (T, ph = 0) => (((T + ph) % 3.4) > 3.26 ? 1 : 0);

/* the ugly mug: lumpy olive body, a wonky handle, a cross-eyed frog print; heart = sticker 0..1 */
function Mug({ x, y, s = 1, rot = 0, heart = 0, shine = 0 }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M70 -50 q90 -10 80 60 q-8 60 -82 50" fill="none" stroke={K} strokeWidth="30" /><path d="M70 -50 q90 -10 80 60 q-8 60 -82 50" fill="none" stroke="#8C8A3E" strokeWidth="16" />
    <path d="M-100 -110 Q-110 20 -92 100 Q0 128 92 100 Q114 20 96 -110 Q0 -88 -100 -110 Z" fill="#8C8A3E" stroke={K} strokeWidth="8" />
    <ellipse cx="-2" cy="-106" rx="98" ry="20" fill="#5E5C24" stroke={K} strokeWidth="7" />
    <g transform="translate(-6 10)"><ellipse rx="48" ry="36" fill="#D45FA0" stroke={K} strokeWidth="5" /><circle cx="-24" cy="-30" r="16" fill="#fff" stroke={K} strokeWidth="4" /><circle cx="22" cy="-32" r="16" fill="#fff" stroke={K} strokeWidth="4" />
      <circle cx="-18" cy="-28" r="6" fill={K} /><circle cx="16" cy="-30" r="6" fill={K} /><path d="M-22 10 q22 18 44 0" fill="none" stroke={K} strokeWidth="5" /></g>
    {heart > 0 && <g transform={`translate(64 -60) scale(${EO(heart)})`}><path d="M0 18 C-40 -10 -24 -44 0 -24 C24 -44 40 -10 0 18 Z" fill={R} stroke={K} strokeWidth="5" /></g>}
    {shine > 0 && [0, 1, 2].map((i) => <path key={i} transform={`translate(${-80 + i * 90} ${-150 - (i % 2) * 30}) scale(${0.6 + 0.4 * shine})`} d="M0 -18 L5 -5 L18 0 L5 5 L0 18 L-5 5 L-18 0 L-5 -5 Z" fill={A} stroke={K} strokeWidth="3" />)}</g>);
}
function Stars({ x, y, n, max = 5, s = 1 }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>{[...Array(max)].map((_, i) => <path key={i} transform={`translate(${(i - (max - 1) / 2) * 64} 0)`} d="M0 -26 L8 -8 L27 -8 L12 4 L17 24 L0 12 L-17 24 L-12 4 L-27 -8 L-8 -8 Z" fill={i < n ? A : '#3A4266'} stroke={K} strokeWidth="4" />)}</g>);
}

/* 1 — the free mug pops out of a gift bag; FREE tag; Ivy squints; UGLY stamp */
function XMOMug({ T, t, beats }) {
  const pop = B(beats, 1, 0.4), hon = B(beats, 2, 1.0), ug = B(beats, 4, 1.8);
  return (<g><XLBg kind="wood" />
    <path d="M140 600 L170 380 L410 380 L440 600 Z" fill={R} stroke={K} strokeWidth="8" /><path d="M230 380 q60 -80 120 0" fill="none" stroke={K} strokeWidth="10" />
    {t > pop && <g transform={`translate(0 ${-150 * EO((t - pop) / 0.4)})`}><Mug x={290} y={440} s={0.85} rot={4 * OS(T, 1.3)} /></g>}
    <XLPop t={t} at={pop + 0.2}><XLChip x={480} y={110} text="FREE!" fill={GR} col={K} size={32} rot={8} /></XLPop>
    <XLChar x={800} y={330} s={0.8} who="ivy" mood={t > hon ? 'squint' : 'smile'} look={[-16, 0]} bl={blink(T)} />
    <XLPop t={t} at={ug}><XLStamp x={800} y={95} text="UGLY" size={46} rot={-6} /></XLPop>
    <XLFade t={t} at={0} out={pop}><XLText x={540} y={80} size={30} fill={C} anchor="middle">OFFICE RAFFLE · 4:55 PM</XLText></XLFade></g>);
}
/* 2 — a week later: the mug on the desk; Finn pops in with "THAT MUG IS UGLY"; AGREE? card with a thumbs-up outline */
function XMOFinn({ T, t, beats }) {
  const fn = B(beats, 1, 0.6), ag = B(beats, 3, 1.4);
  return (<g><XLBg kind="wall" /><rect x="0" y="470" width="1080" height="138" fill="#3B2A24" stroke={K} strokeWidth="6" />
    <Mug x={540} y={380} s={0.6} />
    <XLChar x={210} y={330} s={0.7} who="ivy" mood={t > ag ? 'worried' : 'neutral'} look={[14, 4]} bl={blink(T)} />
    <XLRise t={t} at={fn} dy={420}><XLChar x={880} y={330} s={0.7} who="finn" mood="squint" look={[-14, 4]} bl={blink(T, 0.9)} /></XLRise>
    <XLPop t={t} at={fn + 0.25}><XLBubble x={600} y={40} w={420} lines={['THAT MUG', 'IS UGLY.']} size={34} /></XLPop>
    <XLPop t={t} at={ag}><XLChip x={330} y={80} text="AGREE?" fill={A} col={K} size={36} /></XLPop></g>);
}
/* 3 — snapback: Ivy clutches the mug, a heart sticker lands; YOUR MUG stamp; Finn's bubble gets a NOPE */
function XMOTwist({ T, t, beats }) {
  const def = B(beats, 1, 0.4), yr = B(beats, 2, 1.0);
  return (<g><XLBg kind="wallDark" />
    <XLPop t={t} at={0.05}><XLStamp x={220} y={90} text="NOPE" size={52} rot={-8} /></XLPop>
    <XLChar x={420} y={330} s={0.85} who="ivy" mood={t > def ? 'squint' : 'wide'} look={[18, 0]} bl={blink(T, 0.3)} />
    <Mug x={lp(760, 620, EO((t - def) / 0.3))} y={420} s={0.62} rot={-8} heart={cl((t - yr) / 0.3)} />
    <XLPop t={t} at={def}><XLChip x={820} y={250} text="IT HAS CHARM" fill={N} size={28} rot={5} /></XLPop>
    <XLPop t={t} at={yr}><XLStamp x={820} y={110} text="YOUR MUG" size={50} rot={6} col={A} /></XLPop></g>);
}
/* 4 — the study: PRODUCT SURVEY · 1992 clipboard; three little items; one gets a KEEP IT tag */
function XMOSurvey({ T, t, beats }) {
  const it = B(beats, 2, 0.9), kp = B(beats, 4, 1.8);
  return (<g><XLBg kind="wall" />
    <XLCard x={90} y={70} w={360} h={480} /><rect x="210" y="50" width="120" height="44" rx="10" fill={G} stroke={K} strokeWidth="6" />
    <XLText x={270} y={150} size={30} fill={K} anchor="middle">PRODUCT</XLText><XLText x={270} y={190} size={30} fill={K} anchor="middle">SURVEY</XLText>
    {[0, 1, 2, 3].map((i) => <g key={i}><rect x="130" y={230 + i * 70} width="34" height="34" rx="6" fill="#fff" stroke={K} strokeWidth="4" />
      {t > 0.3 + i * 0.35 && <path d={`M136 ${248 + i * 70} l10 10 l18 -22`} fill="none" stroke={GR} strokeWidth="7" strokeLinecap="round" />}
      <rect x="180" y={240 + i * 70} width={200 - i * 20} height="14" rx="7" fill="#C9BFA4" /></g>)}
    <XLChip x={270} y={590 - 40} text="1992" fill={A} col={K} size={28} />
    <XLPop t={t} at={it}><g><g transform="translate(610 360)"><rect x="-50" y="-70" width="100" height="140" rx="20" fill="#5BB3E6" stroke={K} strokeWidth="6" /><rect x="-50" y="-20" width="100" height="40" fill="#3D7FBF" /></g>
      <g transform="translate(780 380)"><rect x="-14" y="-90" width="28" height="170" rx="12" fill={R} stroke={K} strokeWidth="6" /><path d="M-14 80 L0 110 L14 80 Z" fill={C} stroke={K} strokeWidth="5" /></g>
      <g transform="translate(930 370)"><circle r="46" fill="none" stroke={G} strokeWidth="12" /><rect x="-30" y="30" width="60" height="80" rx="14" fill={A} stroke={K} strokeWidth="6" /></g></g></XLPop>
    <XLPop t={t} at={kp}><g><path d="M560 230 L660 230 L680 260 L660 290 L560 290 Z" fill={GR} stroke={K} strokeWidth="6" /><XLText x={612} y={272} size={28} fill={K} anchor="middle">KEEP IT</XLText></g></XLPop></g>);
}
/* 5 — result: the same item twice, NOT YOURS vs YOURS; stars fill higher on YOURS; HIGHER stamp */
function XMORating({ T, t, beats }) {
  const r2 = B(beats, 1, 0.5), hi = B(beats, 2, 1.0), n2 = 2 + Math.round(2 * cl((t - r2) / 0.6));
  const item = (x) => (<g transform={`translate(${x} 250)`}><rect x="-50" y="-70" width="100" height="140" rx="20" fill="#5BB3E6" stroke={K} strokeWidth="6" /><rect x="-50" y="-20" width="100" height="40" fill="#3D7FBF" /></g>);
  return (<g><XLBg kind="wallDark" />
    <XLCard x={80} y={70} w={420} h={470} fill={N} /><XLCard x={580} y={70} w={420} h={470} fill={N} />
    {item(290)}{item(790)}
    <XLText x={290} y={130} size={28} fill={G} anchor="middle">NOT YOURS</XLText><XLText x={790} y={130} size={28} fill={A} anchor="middle">YOURS</XLText>
    <Stars x={290} y={420} n={2} s={0.9} /><Stars x={790} y={420} n={t > r2 ? n2 : 2} s={0.9} />
    <XLText x={540} y={590} size={20} fill={G} anchor="middle">SAME ITEM · STARS ARE SHAPES, NOT DATA</XLText>
    <XLPop t={t} at={hi}><XLStamp x={790} y={500} text="HIGHER" size={42} rot={-4} col={GR} /></XLPop></g>);
}
/* 6 — the effect: a giant MINE label slaps on the mug; sparkles; MERE OWNERSHIP chip */
function XMOMine({ T, t, beats }) {
  const nm = B(beats, 0, 0), mine = B(beats, 2, 1.1);
  return (<g><XLBg kind="wall" />
    {t > mine && <XLGlow x={360} y={330} r={260} col={A} a={0.45} />}
    <Mug x={360} y={350} s={0.95} shine={t > mine ? 0.5 + 0.5 * OS(T, 0.6) : 0} heart={1} />
    <XLPop t={t} at={nm + 0.1}><XLChip x={780} y={150} text="MERE OWNERSHIP" fill={N} size={32} /></XLPop>
    <XLPop t={t} at={mine}><g><rect x="620" y="260" width="320" height="150" rx="18" fill={A} stroke={K} strokeWidth="8" transform="rotate(-6 780 335)" />
      <XLText x={780} y={365} size={96} fill={K} anchor="middle">MINE</XLText></g></XLPop>
    <XLPop t={t} at={B(beats, 3, 1.5)}><XLChip x={780} y={520} text="= BETTER" fill={GR} col={K} size={32} /></XLPop></g>);
}
/* 7 — payoff: DAY 1 mug and DAY 30 mug side by side, identical; equals; YOURS heart; Ivy sips happily; GOT ONE? */
function XMOSame({ T, t, beats }) {
  const eq = B(beats, 1, 0.5), yr = B(beats, 2, 1.2), q = B(beats, 3, 1.9);
  return (<g><XLBg kind="room" />
    <Mug x={430} y={360} s={0.55} /><XLText x={430} y={520} size={26} fill={C} anchor="middle">DAY 1</XLText>
    <XLPop t={t} at={0.2}><g><Mug x={720} y={360} s={0.55} heart={cl((t - yr) / 0.3)} /><XLText x={720} y={520} size={26} fill={A} anchor="middle">DAY 30</XLText></g></XLPop>
    <XLPop t={t} at={eq}><XLText x={575} y={380} size={80} fill="#fff" anchor="middle">=</XLText></XLPop>
    <XLPop t={t} at={yr}><XLChip x={575} y={90} text="NO PRETTIER" fill={G} size={28} /></XLPop>
    <XLChar x={960} y={470} s={0.45} who="ivy" mood="relief" look={[-12, 0]} />
    <XLPop t={t} at={q}><XLChip x={180} y={560} text="GOT ONE?" fill={R} size={30} rot={-4} /></XLPop></g>);
}
/* 8 — share: paper plane to the friend card with the ugliest mug */
function XMOShare({ T, t, beats }) {
  const fr = B(beats, 2, 1.0), plane = EO(t / 0.8);
  return (<g><XLBg kind="wall" />
    <XLPulse T={T}><circle cx="260" cy="300" r="120" fill={A} stroke={K} strokeWidth="8" /></XLPulse>
    <g transform={`translate(${-20 + 120 * plane} ${-20 * plane})`}><path d="M200 300 L330 240 L290 370 L265 318 Z" fill="#fff" stroke={K} strokeWidth="6" strokeLinejoin="round" /></g>
    <path d="M430 300 H610" stroke="#fff" strokeWidth="10" strokeDasharray="26 18" strokeDashoffset={-T * 60} /><path d="M610 270 L650 300 L610 330" stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" />
    <XLPop t={t} at={fr}><g><XLCard x={690} y={70} w={300} h={460} />
      <g transform="translate(840 180)"><circle r="62" fill="#C9CEDF" stroke={K} strokeWidth="6" /><circle cy="-14" r="24" fill={G} /><path d="M-40 42 Q0 0 40 42" fill={G} /></g>
      <Mug x={840} y={340} s={0.35} heart={1} />
      <XLText x={840} y={460} size={24} fill={K} anchor="middle">UGLIEST MUG</XLText><XLText x={840} y={500} size={24} fill={R} anchor="middle">STILL IN USE</XLText></g></XLPop>
    <XLPop t={t} at={B(beats, 3, 1.6)}><XLChip x={840} y={570} text="SEND IT" fill={A} col={K} size={26} /></XLPop></g>);
}

Object.assign(window, { XMOMug, XMOFinn, XMOTwist, XMOSurvey, XMORating, XMOMine, XMOSame, XMOShare });
})();
