// Drawings for the public website: one scene per page, plus small shapes that sit in section corners.
// Plain SVG that takes its colours from the brand tokens, so light and dark mode both work. Animated in style.css.
const Svg = ({ k, children }) => <div className={'scene sc-' + k} aria-hidden="true"><span className="glow" /><svg viewBox="0 0 560 420" fill="none">{children}</svg></div>;
const Card = ({ x, y, w, h, r = 18, c = 'k' }) => <rect className={c} x={x} y={y} width={w} height={h} rx={r} />;
const Lines = ({ x, y, w, n = 3, g = 16, c = 'b' }) => <>{Array.from({ length: n }, (_, i) => <rect key={i} className={c} x={x} y={y + i * g} width={i === n - 1 ? w * 0.62 : i % 2 ? w * 0.85 : w} height="6" rx="3" />)}</>;
const Face = ({ x, y, s = 1, c = 't' }) => <g transform={`translate(${x} ${y}) scale(${s})`}><circle className={c} r="20" /><circle className="ln" cy="-5" r="6.5" /><path className="ln" d="M-11 12c1-9 21-9 22 0" /></g>;
const Tick = ({ x, y, c = 'o' }) => <g transform={`translate(${x} ${y})`}><circle className={c} r="13" /><path className="wh" d="M-5.5 .5l3.8 4 7-8" /></g>;
const Wire = ({ d, i = 0 }) => <><path className="wire" d={d} /><circle className="o dotp" r="4.5"><animateMotion dur="3s" begin={-i * 0.8 + 's'} repeatCount="indefinite" path={d} /></circle></>;

const SCENES = {
  'ai-automation': <>
    <Wire d="M168 128C230 128 214 210 262 210" i={0} /><Wire d="M168 292C230 292 214 222 262 222" i={1} />
    <Wire d="M322 204C372 204 352 92 398 92" i={2} /><Wire d="M322 212H398" i={3} /><Wire d="M322 220C372 220 352 330 398 330" i={4} />
    <g className="fa1"><Card x={30} y={84} w={138} h={88} /><Face x={62} y={118} s={0.8} /><Lines x={88} y={106} w={62} n={2} /><rect className="t" x="48" y="146" width="84" height="12" rx="6" /></g>
    <g className="fa2"><Card x={30} y={248} w={138} h={88} /><path className="lp" d="M54 276h34v26H54zM54 278l17 13 17-13" /><Lines x={100} y={276} w={50} n={3} g={13} /></g>
    <g className="fa3"><circle className="halo2" cx="292" cy="212" r="62" /><rect className="p" x="252" y="172" width="80" height="80" rx="24" /><rect className="wh" x="272" y="198" width="40" height="30" rx="9" /><path className="wh" d="M292 198v-9M284 211v5M300 211v5M266 208v10M318 208v10" /><circle className="wf" cx="292" cy="186" r="3" /></g>
    <g className="fa2"><Card x={398} y={56} w={134} h={72} /><rect className="u" x="414" y="74" width="36" height="36" rx="11" /><path className="lo" d="M424 92l6 6 11-12" /><Lines x={462} y={80} w={54} n={2} /></g>
    <g className="fa1"><Card x={398} y={176} w={134} h={72} /><rect className="t" x="414" y="194" width="36" height="36" rx="11" /><path className="lp" d="M423 206c0-4 18-4 18 0v13c0 4-18 4-18 0zM423 212c0 4 18 4 18 0" /><Lines x={462} y={200} w={54} n={2} /></g>
    <g className="fa2"><Card x={398} y={294} w={134} h={72} /><rect className="u" x="414" y="312" width="36" height="36" rx="11" /><path className="lo" d="M423 322h18v17h-18zM423 328h18M428 318v5M436 318v5" /><Lines x={462} y={318} w={54} n={2} /></g></>,
  'digital-marketing': <>
    <g className="fa1"><Card x={56} y={70} w={330} h={258} r={22} /><circle className="b" cx="82" cy="94" r="4" /><circle className="b" cx="96" cy="94" r="4" /><circle className="b" cx="110" cy="94" r="4" />
      <path className="grid" d="M82 150h278M82 194h278M82 238h278M82 282h278" />
      {[40, 58, 50, 84, 104, 136].map((h, i) => <rect key={i} className={'bar ' + (i > 3 ? 'o' : 't')} style={{ '--i': i }} x={94 + i * 45} y={296 - h} width="26" height={h} rx="7" />)}
      <path className="draw lp3" d="M92 256C130 250 146 214 184 222S250 180 284 168S336 128 362 120" /><circle className="p" cx="362" cy="120" r="8" /></g>
    <g className="fa2"><Card x={354} y={218} w={168} h={128} r={20} /><rect className="g1" x="370" y="234" width="136" height="58" rx="12" /><path className="wh" d="M428 252l18 11-18 11z" /><Lines x={370} y={306} w={90} n={2} g={14} /><rect className="o" x="472" y="308" width="34" height="18" rx="9" /></g>
    <g className="fa3" transform="translate(440 116)"><circle className="ring" r="54" /><circle className="ring" r="35" /><circle className="o" r="14" /><path className="lo3" d="M10-10L54-54M54-54v-18M54-54h18" /></g>
    <path className="lp" d="M96 372h190M96 372l-10-7M96 372l-10 7" opacity=".35" /></>,
  content: <>
    <g className="fa2" transform="rotate(-9 150 220)"><Card x={62} y={96} w={190} h={246} /><rect className="g2" x="80" y="114" width="154" height="84" rx="12" /><Lines x={80} y={216} w={150} n={5} g={19} /></g>
    <g className="fa1" transform="rotate(8 410 220)"><Card x={318} y={92} w={186} h={240} /><Lines x={338} y={116} w={140} n={3} g={18} /><rect className="t" x="338" y="180" width="146" height="64" rx="12" /><path className="lp" d="M356 228l24-24 18 16 14-12 30 24" /><Lines x={338} y={262} w={140} n={3} g={18} /></g>
    <g className="fa3"><Card x={184} y={62} w={196} h={276} r={20} /><rect className="g1" x="202" y="80" width="160" height="92" rx="14" /><path className="wh" d="M226 146c18-34 34-34 50-14s34 10 58-26" /><rect className="tx" x="202" y="192" width="132" height="11" rx="5" /><rect className="tx" x="202" y="212" width="92" height="11" rx="5" /><Lines x={202} y={242} w={156} n={4} g={18} /></g>
    <g className="pen"><path className="o" d="M430 306l-74 74-26 8 8-26 74-74z" /><path className="wh" d="M400 300l18 18" /></g>
    <path className="draw lo3" d="M196 384c28-18 40 14 66-2s34 10 58 6" /></>,
  'web-development': <>
    <g className="fa1"><Card x={44} y={58} w={400} h={286} r={22} /><path className="ln" d="M44 94h400" /><circle className="o" cx="68" cy="76" r="5" /><circle className="t2" cx="84" cy="76" r="5" /><circle className="b" cx="100" cy="76" r="5" /><rect className="b" x="150" y="69" width="188" height="14" rx="7" />
      <rect className="tx" x="70" y="126" width="156" height="14" rx="7" /><rect className="tx" x="70" y="150" width="112" height="14" rx="7" /><Lines x={70} y={182} w={140} n={2} /><rect className="p" x="70" y="220" width="78" height="28" rx="14" /><rect className="g1" x="262" y="118" width="156" height="130" rx="18" /><path className="wh" d="M282 226l40-44 30 30 20-18 34 32" /><circle className="wf" cx="388" cy="146" r="9" />
      {[70, 190, 310].map((x, i) => <g key={i}><rect className={i === 1 ? 'u' : 't'} x={x} y="272" width="108" height="50" rx="12" /><rect className="b" x={x + 14} y="288" width="60" height="6" rx="3" /><rect className="b" x={x + 14} y="302" width="40" height="6" rx="3" /></g>)}</g>
    <g className="fa2"><rect className="k" x="410" y="168" width="112" height="208" rx="24" /><rect className="g2" x="424" y="194" width="84" height="66" rx="12" /><Lines x={424} y={276} w={82} n={3} g={15} /><rect className="o" x="424" y="330" width="84" height="22" rx="11" /><path className="ln" d="M452 181h28" /></g>
    <g className="fa3"><rect className="n" x="22" y="318" width="124" height="66" rx="18" /><path className="lv" d="M56 338l-15 13 15 13M112 338l15 13-15 13M92 334l-14 34" /></g>
    <path className="o curs" d="M236 236l34 13-14 6-6 15z" /></>,
  'ai-lead-qualifier': <>
    {[[62, 'o', 128, 0.92], [168, 'v', 88, 0.6], [274, 't2', 48, 0.28]].map(([y, c, w, s], i) => <g key={i} className={'fa' + (i + 1)}>
      <Card x={44} y={y} w={312} h={88} r={22} /><Face x={86} y={y + 44} s={1.1} /><Lines x={122} y={y + 26} w={84} n={2} g={15} /><rect className="b" x="122" y={y + 60} width="140" height="8" rx="4" /><rect className={c + ' grow'} x="122" y={y + 60} width={w} height="8" rx="4" />
      <circle className="ln" cx="316" cy={y + 44} r="22" /><circle className={'arc s-' + c} cx="316" cy={y + 44} r="22" pathLength="1" strokeDasharray={`${s} 1`} transform={`rotate(-90 316 ${y + 44})`} /></g>)}
    <Wire d="M356 106C420 106 404 206 446 206" i={0} /><path className="wire" d="M356 212H446M356 318C420 318 404 218 446 218" />
    <g className="fa2"><circle className="halo2" cx="482" cy="212" r="56" /><circle className="p" cx="482" cy="212" r="38" /><circle className="wh" cx="482" cy="203" r="10" /><path className="wh" d="M463 231c2-15 36-15 38 0" /><Tick x={512} y={182} /></g></>,
  'ai-appointment-booking': <>
    <g className="fa1"><Card x={166} y={56} w={310} h={286} r={26} /><path className="ln" d="M166 118h310" /><path className="lp3" d="M232 42v32M410 42v32" /><rect className="tx" x="192" y="84" width="96" height="11" rx="5" />
      {[0, 1, 2, 3].flatMap(r => [0, 1, 2, 3, 4].map(c => { const hot = r === 1 && c === 3, off = (r * 5 + c) % 4 === 0; return <rect key={r + '-' + c} className={hot ? 'o' : off ? 'b' : 't'} x={190 + c * 54} y={136 + r * 50} width="44" height="38" rx="11" />; }))}
      <path className="wh" d="M365 204l6 7 12-14" /></g>
    <g className="fa2"><path className="p" d="M50 214a20 20 0 0 1 20-20h108a20 20 0 0 1 20 20v44a20 20 0 0 1-20 20H92l-24 20v-20a18 18 0 0 1-18-20z" /><rect className="wf" x="72" y="216" width="96" height="7" rx="3.5" /><rect className="wf" x="72" y="232" width="62" height="7" rx="3.5" /><circle className="wf" cx="76" cy="256" r="3.5" /><circle className="wf" cx="88" cy="256" r="3.5" /><circle className="wf" cx="100" cy="256" r="3.5" /></g>
    <g className="fa3"><Card x={404} y={290} w={122} h={76} r={20} /><path className="lo3" d="M426 342h28M430 342v-14a10 10 0 0 1 20 0v14M437 348h6" /><Lines x={466} y={318} w={42} n={2} g={14} /></g></>,
  'ai-hr-automation': <>
    <g className="fa2" transform="rotate(-8 130 210)"><Card x={46} y={102} w={158} h={214} /><Face x={86} y={146} /><Lines x={116} y={134} w={64} n={2} /><Lines x={66} y={190} w={116} n={5} g={20} /></g>
    <g className="fa1"><Card x={168} y={56} w={202} h={286} r={22} /><Face x={214} y={108} s={1.35} c="g1" /><rect className="tx" x="254" y="92" width="88" height="10" rx="5" /><rect className="b" x="254" y="112" width="60" height="7" rx="3" />
      {[0, 1, 2, 3].map(i => <g key={i}><rect className="b" x="194" y={164 + i * 38} width="150" height="9" rx="4.5" /><rect className={(i === 1 ? 'o' : 'p') + ' grow'} x="194" y={164 + i * 38} width={[132, 116, 88, 124][i]} height="9" rx="4.5" /></g>)}
      <g className="scan"><rect className="scanb" x="158" y="60" width="222" height="44" /><path className="lo" d="M158 104h222" /></g></g>
    {[92, 186, 280].map((y, i) => <g key={y} className={'fa' + (i + 1)}><Card x={400} y={y - 30} w={128} h={64} /><Face x={432} y={y + 2} s={0.8} /><Lines x={458} y={y - 10} w={34} n={2} g={13} />{i < 2 ? <Tick x={508} y={y + 2} c={i ? 'p' : 'o'} /> : <circle className="ln" cx="508" cy={y + 2} r="12" />}</g>)}</>,
  'social-media-automation': <>
    <g className="fa1"><rect className="k" x="188" y="28" width="196" height="362" rx="36" /><path className="ln" d="M262 48h48" /><Face x={222} y={86} s={0.75} /><Lines x={246} y={78} w={74} n={2} g={13} /><rect className="g1" x="206" y="114" width="160" height="140" rx="20" /><circle className="wh" cx="286" cy="184" r="28" /><path className="wf" d="M279 171l20 13-20 13z" />
      <path className="lo3" d="M222 281c-14-9-9-19-3-17 3 1 4 4 4 4s1-3 4-4c6-2 11 8-3 17zM250 266h18v13h-9l-6 6v-6h-3z" /><Lines x={208} y={302} w={150} n={3} g={16} /><rect className="t" x="208" y="352" width="156" height="18" rx="9" /></g>
    <g className="fa2"><Card x={42} y={112} w={118} h={84} r={24} /><path className="o" d="M101 174c-34-21-23-46-9-42 6 2 9 9 9 9s3-7 9-9c14-4 25 21-9 42z" /></g>
    <g className="fa3"><Card x={30} y={246} w={132} h={92} r={22} />{[0, 1, 2].map(i => <g key={i}><rect className={i === 1 ? 'p' : 't'} x={46 + i * 36} y="264" width="28" height="28" rx="9" /><rect className="b" x={46 + i * 36} y="304" width="28" height="6" rx="3" /></g>)}</g>
    <g className="fa3"><path className="p" d="M412 94a20 20 0 0 1 20-20h76a20 20 0 0 1 20 20v32a20 20 0 0 1-20 20h-14v18l-20-18h-42a20 20 0 0 1-20-20z" /><rect className="wf" x="434" y="98" width="72" height="7" rx="3.5" /><rect className="wf" x="434" y="115" width="46" height="7" rx="3.5" /></g>
    <g className="fa2"><Card x={412} y={232} w={120} h={112} r={22} /><path className="grid" d="M430 316h84" /><path className="draw lp3" d="M432 306l22-20 18 10 36-38" /><circle className="o" cx="508" cy="258" r="6" /></g></>,
  about: <>
    <circle className="ring spin" cx="280" cy="210" r="186" strokeDasharray="3 11" />
    {[[208, 142, 'p'], [352, 142, 'o'], [208, 278, 'v'], [352, 278, 't2']].map(([x, y, c], i) => <circle key={i} className={'venn ' + c + ' fa' + (i % 3 + 1)} cx={x} cy={y} r="104" />)}
    <g transform="translate(148 92)"><path className="wh" d="M0 0h30v22H0zM15 0v-8M9 9v4M21 9v4" /></g><g transform="translate(386 86)"><path className="wh" d="M0 28V14M12 28V6M24 28V-4" /></g><g transform="translate(148 312)"><path className="wh" d="M0 0h20l8 8v24H0zM7 14h14M7 22h9" /></g><g transform="translate(384 314)"><path className="wh" d="M0 0h36v26H0zM0 8h36" /></g>
    <g className="fa1"><path className="k" d="M280 158l46 22v52l-46 24-46-24v-52z" /><path className="lp" d="M234 180l46 24 46-24M280 204v52" /><path className="lo3" d="M280 134l46 22-46 22-46-22z" /></g></>,
  contact: <>
    <path className="wire" d="M40 330C130 380 190 250 268 268S330 380 430 300" /><circle className="ring" cx="40" cy="330" r="8" />
    <g className="fa1"><Card x={122} y={96} w={246} h={164} r={22} /><path className="lp3" d="M136 116l109 82 109-82" /><path className="ln" d="M136 244l78-70M354 244l-78-70" /></g>
    <g className="fa3"><path className="p" d="M392 194l136-62-52 132-28-46z" /><path className="wh" d="M448 218l80-86" /><path className="o" d="M448 218l-6 42 20-24z" /></g>
    <g className="fa2"><rect className="k" x="58" y="42" width="104" height="60" rx="30" /><circle className="o" cx="88" cy="72" r="6" /><circle className="v" cx="110" cy="72" r="6" /><circle className="p" cx="132" cy="72" r="6" /></g><Tick x={368} y={100} /></>,
  lost: <>
    <g className="fa1"><path className="k" d="M150 210l130 62v110L150 320zM410 210l-130 62v110l130-62z" /><path className="t" d="M280 148l130 62-130 62-130-62z" /><path className="lp" d="M150 210l130 62 130-62M280 272v110" /><path className="k" d="M150 210l-54-40 130-60 54 38zM410 210l54-40-130-60-54 38z" /></g>
    <g className="fa3"><path className="lo3" d="M262 60c0-26 42-26 42 0 0 18-22 18-22 36" /><circle className="o" cx="282" cy="116" r="4" /></g><path className="draw lp3" d="M60 340c30-30 40 20 66-6" /></>,
};
export const hasScene = k => k in SCENES;
export const Scene = ({ k }) => SCENES[k] ? <Svg k={k}>{SCENES[k]}</Svg> : null;

// Small pen shapes for the edges of a section. Hidden on small screens, never over text.
const SH = {
  ring: <><circle cx="40" cy="40" r="30" /><circle cx="40" cy="40" r="18" strokeDasharray="3 6" /></>,
  plus: <path d="M40 16v48M16 40h48" />,
  wave: <path d="M4 40c10-18 20-18 30 0s20 18 30 0 10-10 14-12" />,
  box: <path d="M40 10l28 14v30L40 70 12 54V24zM12 24l28 15 28-15M40 39v31" />,
  dots: <path d="M12 12h.1M32 12h.1M52 12h.1M72 12h.1M12 32h.1M32 32h.1M52 32h.1M72 32h.1M12 52h.1M32 52h.1M52 52h.1M72 52h.1" strokeWidth="4" />,
  star: <path d="M40 10c3 20 10 27 30 30-20 3-27 10-30 30-3-20-10-27-30-30 20-3 27-10 30-30z" />,
  arrow: <path d="M10 62c8-34 30-44 56-36M66 26l-14-10M66 26L54 40" />,
};
export const Deco = ({ l, r }) => <span className="deco" aria-hidden="true">{[[l, 'dl'], [r, 'dr']].map(([k, c]) => k ? <svg key={c} className={c} viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{SH[k]}</svg> : null)}</span>;

// Icons for the footer and contact page.
const ic = d => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>;
export const MARK = {
  mail: ic(<><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M4 7l8 6 8-6" /></>),
  phone: ic(<path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.500v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.700a2 2 0 0 1 2-2.200z" />),
  pin: ic(<><path d="M12 21s7-6.2 7-11.500a7 7 0 0 0-14 0C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>),
  clock: ic(<><circle cx="12" cy="12" r="8.5" /><path d="M12 7.500V12l3 2" /></>),
  up: ic(<path d="M12 19V5M6 11l6-6 6 6" />),
  linkedin: ic(<><path d="M5 9.500V19M5 5.500v.1M10 19V9.500M10 13.500c0-5 8-5 8 0V19" /></>),
  facebook: ic(<path d="M15.5 4H14a3.5 3.5 0 0 0-3.5 3.500V21M7.5 12H15" />),
  instagram: ic(<><rect x="4" y="4" width="16" height="16" rx="4.5" /><circle cx="12" cy="12" r="3.6" /><path d="M16.5 7.500v.1" /></>),
};
