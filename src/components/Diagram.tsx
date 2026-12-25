import type { ReactNode } from 'react';

// Every project is drawn with the same few parts on a 640 by 430 sheet. `s` holds the step numbers a part belongs to.
type Kids = { children?: ReactNode };
const Part = ({ s, children }: Kids & { s?: string }) => <g data-s={s}>{children}</g>;
const Dot = ({ path, wait, time }: { path: string; wait: number; time: number }) => <circle r="5" className="pulse"><animateMotion dur={`${time}s`} begin={`${-wait}s`} repeatCount="indefinite" path={path} /></circle>;
const Go = ({ d, n = 2, t = 2.6, off = 0 }: { d: string; n?: number; t?: number; off?: number }) => <><path d={d} className="thread" />{Array.from({ length: n }, (_, i) => <Dot key={i} path={d} wait={(i * t) / n + off} time={t} />)}</>;
const T = ({ x, y, k = '', children }: Kids & { x: number; y: number; k?: string }) => <text x={x} y={y} className={k}>{children}</text>;
/** A box around its centre, with one or two lines in it */
const Box = ({ x, y, w = 130, h = 54, k = 'ring solid', t, u }: { x: number; y: number; w?: number; h?: number; k?: string; t?: string; u?: string }) => <><rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={Math.min(18, h / 2)} className={k} />{t && <T x={x} y={y + (u ? -3 : 7)} k={k.includes('fill') ? 'on' : ''}>{t}</T>}{u && <T x={x} y={y + 18} k={`small${k.includes('fill') ? ' on' : ''}`}>{u}</T>}</>;
/** A sheet of paper with lines of text. The lines in `hot` are marked. */
const Sheet = ({ x, y, w = 74, h = 94, n = 5, hot = [], k = 'ring solid' }: { x: number; y: number; w?: number; h?: number; n?: number; hot?: number[]; k?: string }) => <g><rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="10" className={k} />{Array.from({ length: n }, (_, i) => <rect key={i} x={x - w / 2 + 11} y={y - h / 2 + 14 + (i * (h - 26)) / n} width={(w - 22) * (i % 3 === 2 ? 0.62 : 1)} height="6" rx="3" className={hot.includes(i) ? 'fill' : 'soft'} />)}</g>;
const Tick = ({ x, y, r = 24, no }: { x: number; y: number; r?: number; no?: boolean }) => <><circle cx={x} cy={y} r={r} className={no ? 'ring solid' : 'fill'} /><path d={no ? `M${x - 8} ${y - 8}l16 16m0-16l-16 16` : `M${x - 10} ${y}l7 8l13-15`} className={no ? 'mark' : 'mark on'} /></>;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Repeatable scatter, the same on the server and in the browser */
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return Math.round((v - Math.floor(v)) * 1000) / 1000; };

const DRAWN: Record<string, { says: string; art: () => ReactNode }> = {
  'mr-video': { says: 'Video clips are shared between two nodes, merged into one story, then used to answer a question', art: () => <>
    {range(12).map((i) => { const y = 26 + i * 32, node = i < 6 ? 118 : 312, d = `M92 ${y + 11}C170 ${y + 11} 170 ${node} 240 ${node}`; return <Part key={i} s={i === 8 ? '1 5' : '1'}>{i === 8 ? <><rect x="20" y={y} width="33" height="22" rx="7" className="fill" /><rect x="59" y={y} width="33" height="22" rx="7" className="fill" /></> : <rect x="20" y={y} width="72" height="22" rx="7" className={i % 5 === 2 ? 'fill' : 'soft'} />}<Go d={d} n={1} t={3} off={(i * 0.77) % 3} /></Part>; })}
    {[118, 312].map((y, i) => <g key={y}><Part s={i ? '1 4 5' : '1 4'}><circle cx="288" cy={y} r="48" className="ring" /><circle cx="288" cy={y} r="48" className="spin" pathLength={100} /><T x={288} y={y + 6}>{`Node ${i + 1}`}</T><T x={288} y={y + 74} k="small">valid JSON</T></Part><Part s="2"><Go d={`M336 ${y}C400 ${y} 390 215 440 215`} n={3} t={2.1} off={i * 0.35} /></Part></g>)}
    <Part s="2 3"><circle cx="484" cy="215" r="44" className="fill" /><T x={484} y={221} k="on">Reduce</T></Part>
    <Part s="3"><Go d="M528 215H574" n={1} t={1.2} /><circle cx="600" cy="215" r="25" className="ring" /><T x={600} y={222}>?</T><Go d="M600 190C600 96 484 96 484 171" n={1} t={2} /><T x={548} y={98} k="small">look again</T></Part>
  </> },

  'case-diary': { says: 'Past hearings and other cases are recalled, written into a brief, and lines without a source are dropped', art: () => <>
    <Part s="1">{range(4).map((i) => <Sheet key={i} x={62 + i * 15} y={104 - i * 9} n={4} hot={i === 3 ? [1] : []} k="ring paper" />)}<T x={84} y={184} k="small">this case</T><Go d="M150 90C210 90 200 190 252 196" t={2.2} /></Part>
    <Part s="2"><Sheet x={58} y={300} w={58} h={74} n={3} hot={[0]} /><Sheet x={126} y={300} w={58} h={74} n={3} hot={[2]} /><T x={92} y={366} k="small">same judge, same counsel</T><Go d="M160 300C214 300 206 236 252 230" t={2.2} off={0.6} /></Part>
    <Part s="1 2 5"><circle cx="304" cy="213" r="54" className="ring solid" /><circle cx="304" cy="213" r="54" className="spin" pathLength={100} /><T x={304} y={219}>Memory</T></Part>
    <Part s="3"><Go d="M358 213H418" n={1} t={1.3} /></Part>
    <Part s="3 4"><rect x="424" y="66" width="196" height="286" rx="22" className="ring solid" /><T x={522} y={104}>Brief</T></Part>
    {['H14', 'H12', 'H7'].map((h, i) => <Part key={h} s="3 4"><rect x="446" y={130 + i * 46} width="92" height="8" rx="4" className="soft" /><rect x="446" y={145 + i * 46} width="64" height="8" rx="4" className="soft" /><rect x="552" y={127 + i * 46} width="50" height="28" rx="14" className="fill" /><T x={577} y={147 + i * 46} k="small on">{h}</T></Part>)}
    <Part s="4"><rect x="446" y="286" width="92" height="8" rx="4" className="soft" /><path d="M438 290H602" className="mark" /><T x={522} y={328} k="small">no source, dropped</T></Part>
    <Part s="5"><Go d="M522 352C522 420 304 420 304 267" t={3} /><T x={408} y={420} k="small">log today</T></Part>
  </> },

  unlearning: { says: 'Text passes through a language model, a set of features is read from one layer, and a gate steps in only when risky ones fire', art: () => <>
    <Part s="1"><Sheet x={58} y={215} n={5} hot={[]} /><Go d="M95 215H146" n={1} t={1.2} />{range(5).map((i) => <rect key={i} x={152 + i * 25} y={96} width="17" height="238" rx="8" className={i === 2 ? 'fill' : 'ring solid'} />)}<T x={210} y={366}>Gemma-2-2B</T></Part>
    <Part s="1 2"><path d="M219 96L316 66M219 334L316 364" className="thread" />{range(56).map((i) => { const hot = [9, 22, 30, 43].includes(i); return <circle key={i} cx={334 + (i % 7) * 20} cy={82 + Math.floor(i / 7) * 38} r="6.5" className={hot ? 'fill blink' : 'soft'} style={hot ? { animationDelay: `${-(i % 5) * 0.4}s` } : undefined} />; })}<T x={394} y={394}>features</T></Part>
    <Part s="3"><Go d="M464 215H506" n={1} t={1.1} /><path d="M534 157L592 215L534 273L476 215Z" className="ring solid" /><T x={534} y={211} k="small">enough</T><T x={534} y={230} k="small">fired?</T></Part>
    <Part s="3 4"><Go d="M534 157V106" n={1} t={1.1} /><Tick x={534} y={80} /><T x={534} y={42} k="small">ordinary, passes</T><Go d="M534 273V324" n={1} t={1.1} off={0.5} /><Tick x={534} y={350} no /><T x={534} y={400} k="small">hazardous, held</T></Part>
  </> },

  protoflow: { says: 'Seven stages in an arc, passing work from one to the next, with a validator that repairs only what broke', art: () => {
    const name = ['Ask', 'Design', 'Schemas', 'Check', 'Repair', 'Dry run', 'Draw'], step = ['1', '2', '2', '3', '3', '4', '4'], at = range(7).map((i) => { const a = Math.PI * (1.08 - i * 0.193); return [a, Math.round(320 + Math.cos(a) * 262), Math.round(330 - Math.sin(a) * 262)]; }), arc = `M${at[0][1]} ${at[0][2]}A262 262 0 1 1 ${at[6][1]} ${at[6][2]}`;
    return <><Part><Go d={arc} n={4} t={5.6} /></Part>{at.map(([a, x, y], i) => <Part key={i} s={step[i]}><circle cx={x} cy={y} r="33" className={i === 6 ? 'fill' : 'ring paper'} /><T x={x} y={y + 7} k={i === 6 ? 'on' : ''}>{i + 1}</T><T x={Math.round(320 + Math.cos(a) * 184)} y={Math.round(338 - Math.sin(a) * 194)} k="small">{name[i]}</T></Part>)}<Part s="3"><circle cx="320" cy="322" r="82" className="spin" pathLength={100} /><T x={320} y={318}>Validator</T><T x={320} y={341} k="small">fixes only what broke</T></Part></>;
  } },

  sevasetu: { says: 'A question and documents go in, a form fills itself, and a gauge warns about the risk of rejection', art: () => <>
    <Part s="1"><path d="M30 42h150a20 20 0 0 1 20 20v44a20 20 0 0 1-20 20H88l-26 26v-26H30a20 20 0 0 1-20-20V62a20 20 0 0 1 20-20Z" className="ring solid" /><T x={105} y={80} k="small">What do I need</T><T x={105} y={101} k="small">for this?</T><Box x={308} y={84} w={152} h={50} k="fill" t="9 languages" /><Go d="M200 84H232" n={1} t={1} /></Part>
    <Part s="2">{[0, 1].map((i) => <Sheet key={i} x={62 + i * 34} y={262 + i * 14} w={92} h={122} n={5} hot={i ? [1, 3] : []} k="ring paper" />)}<rect x="40" y="0" width="112" height="5" rx="2.5" className="fill scan" style={{ '--from': '214px', '--to': '332px' } as React.CSSProperties} /><T x={96} y={372} k="small">read by OCR</T></Part>
    <Part s="2 3">{range(3).map((i) => <Go key={i} d={`M150 ${244 + i * 28}C200 ${244 + i * 28} 200 ${228 + i * 46} 246 ${228 + i * 46}`} n={1} t={1.8} off={i * 0.5} />)}</Part>
    <Part s="3"><rect x="236" y="176" width="168" height="200" rx="20" className="ring solid" />{['Name', 'Born', 'Address'].map((n, i) => <g key={n}><rect x="252" y={206 + i * 54} width="136" height="38" rx="12" className="ring" /><rect x="252" y={206 + i * 54} width="136" height="38" rx="12" className="fill grow" style={{ animationDelay: `${i * 0.5}s` }} /><T x={320} y={231 + i * 54} k="small">{n}</T></g>)}</Part>
    <Part s="4"><Go d="M404 276H446" n={1} t={1.1} /><path d="M458 300A72 72 0 0 1 602 300" className="ring thick" /><path d="M458 300A72 72 0 0 1 508 232" className="hotline thick" /><g className="needle" style={{ transformOrigin: '530px 300px' }}><path d="M530 300V246" className="mark" /></g><circle cx="530" cy="300" r="9" className="fill" /><T x={530} y={338}>Low risk</T><T x={530} y={362} k="small">safe to hand in</T></Part>
  </> },

  croporia: { says: 'A farm in the middle, joined to an assistant, a leaf scanner, a price forecast and a community', art: () => <>
    <Part s="1 2 3 4"><circle cx="320" cy="215" r="62" className="fill" /><path d="M320 246V200M320 214C300 214 292 200 292 184C312 184 320 198 320 214ZM320 202C338 202 348 190 348 172C330 172 320 186 320 202Z" className="mark on" /></Part>
    <Part s="1"><Go d="M262 194C230 180 220 130 186 110" t={2} />{range(3).map((i) => <rect key={i} x={62 + i * 34} y={62 - (i % 2) * 8} width="26" height={78 + (i % 2) * 8} rx="7" className={i === 1 ? 'fill' : 'ring solid'} />)}<T x={110} y={172}>Assistant</T><T x={110} y={194} k="small">from a farming library</T></Part>
    <Part s="2"><Go d="M378 194C410 180 420 130 454 110" t={2} off={0.5} /><path d="M476 126C476 74 520 50 576 50C576 106 544 138 492 138ZM484 132L552 74" className="ring solid" /><circle cx="528" cy="98" r="8" className="fill blink" /><circle cx="546" cy="78" r="5" className="fill blink" /><rect x="468" y="0" width="116" height="5" rx="2.5" className="fill scan" style={{ '--from': '46px', '--to': '140px' } as React.CSSProperties} /><T x={526} y={172}>Leaf check</T><T x={526} y={194} k="small">disease and treatment</T></Part>
    <Part s="3"><Go d="M264 240C226 256 222 290 194 306" t={2} off={0.9} /><path d="M38 268V352H188" className="thread" /><path d="M46 338L72 322L94 330L118 300L142 306L176 272" className="hotline" /><circle cx="176" cy="272" r="8" className="fill blink" /><T x={112} y={384}>Hold or sell</T><T x={112} y={406} k="small">next 14 days</T></Part>
    <Part s="4"><Go d="M376 240C414 256 418 290 450 306" t={2} off={1.3} />{[[490, 300], [560, 292], [526, 340]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y - 14} r="13" className={i === 2 ? 'fill' : 'ring solid'} /><path d={`M${x - 22} ${y + 22}a22 20 0 0 1 44 0`} className={i === 2 ? 'fill' : 'ring solid'} /></g>)}<T x={526} y={392}>Market and people</T></Part>
  </> },

  'deep-dehazing': { says: 'An encoder shrinks the photo, a decoder builds it back up, and skip connections carry detail across', art: () => {
    const enc = [[90, 280], [156, 214], [218, 152], [274, 98]];
    return <><Part s="2">{enc.map(([x, h], i) => <path key={x} d={`M${x} ${212 - h / 2}C${x} ${-6 + i * 20} ${640 - x} ${-6 + i * 20} ${640 - x} ${212 - h / 2}`} className="thread" />)}{enc.slice(0, 2).map(([x, h], i) => <Dot key={x} path={`M${x} ${212 - h / 2}C${x} ${-6 + i * 20} ${640 - x} ${-6 + i * 20} ${640 - x} ${212 - h / 2}`} wait={i} time={2.4} />)}<T x={320} y={150} k="small">edges go</T><T x={320} y={170} k="small">across</T></Part>
      <Part s="1"><Go d="M16 212H320" n={3} t={3} />{enc.map(([x, h]) => <rect key={x} x={x - 18} y={212 - h / 2} width="36" height={h} rx="12" className="ring paper" />)}<T x={182} y={392}>Encoder, MiT-B3</T></Part>
      <Part s="1 3"><rect x="302" y="182" width="36" height="60" rx="12" className="fill" /></Part>
      <Part s="3"><Go d="M338 212H624" n={3} t={3} />{enc.map(([x, h]) => <rect key={x} x={622 - x} y={212 - h / 2} width="36" height={h} rx="12" className="tint" />)}<T x={458} y={392}>Decoder</T></Part>
      <Part s="4"><Box x={320} y={330} w={150} h={56} k="ring paper" t="PSNR, SSIM" u="how close is it?" /></Part></>;
  } },

  'gpu-kernel-prediction': { says: 'Fourteen dials feed a forest of decision trees, which predicts the runtime', art: () => <>
    <Part s="1">{range(14).map((i) => { const x = 40 + (i % 2) * 62, y = 48 + Math.floor(i / 2) * 52, a = -2.2 + rnd(i) * 4.4; return <g key={i}><circle cx={x} cy={y} r="19" className="ring solid" /><path d={`M${x} ${y}l${(Math.sin(a) * 14).toFixed(1)} ${(-Math.cos(a) * 14).toFixed(1)}`} className="mark" /></g>; })}<T x={72} y={416} k="small">14 settings</T></Part>
    <Part s="2"><Go d="M124 204H168" n={1} t={1.1} /><Box x={208} y={204} w={78} h={64} k="fill" t="log" u="of time" /><Go d="M248 204H290" n={1} t={1.1} /></Part>
    <Part s="3">{[88, 204, 320].map((y, k) => <g key={y}><path d={`M350 ${y - 38}L318 ${y}M350 ${y - 38}L382 ${y}M318 ${y}L302 ${y + 36}M318 ${y}L334 ${y + 36}M382 ${y}L366 ${y + 36}M382 ${y}L398 ${y + 36}`} className="thread" />{[[350, -38], [318, 0], [382, 0], [302, 36], [334, 36], [366, 36], [398, 36]].map(([x, dy], i) => <circle key={i} cx={x} cy={y + dy} r="8" className={i === 0 || i === (k + 1) % 3 || i === 3 + ((k * 2 + 1) % 4) ? 'fill' : 'ring paper'} />)}<Go d={`M406 ${y}C440 ${y} 432 204 462 204`} n={1} t={1.8} off={k * 0.5} /></g>)}<T x={350} y={404} k="small">random forest</T></Part>
    <Part s="4"><path d="M470 232A74 74 0 0 1 618 232" className="ring thick" /><path d="M470 232A74 74 0 0 1 570 162" className="hotline thick" /><g className="needle" style={{ transformOrigin: '544px 232px' }}><path d="M544 232V178" className="mark" /></g><circle cx="544" cy="232" r="9" className="fill" /><T x={544} y={274}>Runtime</T><T x={544} y={298} k="small">before it runs</T></Part>
  </> },

  ableeat: { says: 'A food label or a fresh fruit is recognised, checked against your profile, and marked safe or not', art: () => <>
    <Part s="1"><Sheet x={76} y={104} w={96} h={124} n={6} hot={[2, 4]} /><rect x="22" y="0" width="108" height="5" rx="2.5" className="fill scan" style={{ '--from': '46px', '--to': '160px' } as React.CSSProperties} /><T x={76} y={194} k="small">the label</T><Go d="M126 104C186 104 186 180 232 196" t={2} /></Part>
    <Part s="2"><path d="M78 276C58 262 32 276 34 312C36 346 58 366 78 358C98 366 120 346 122 312C124 276 98 262 78 276ZM78 276C78 262 86 252 98 250" className="ring solid" /><circle cx="60" cy="304" r="6" className="soft" /><T x={78} y={396} k="small">or the fruit itself</T><Go d="M126 312C186 312 186 250 232 234" t={2} off={0.7} /></Part>
    <Part s="1 2 3"><circle cx="288" cy="215" r="56" className="ring solid" /><circle cx="288" cy="215" r="56" className="spin" pathLength={100} /><T x={288} y={221}>Check</T></Part>
    <Part s="3"><Go d="M288 104V157" n={1} t={1.2} /><Box x={288} y={70} w={168} h={68} t="You" u="allergies, diet, goals" /><Go d="M344 215C400 215 396 130 446 130" n={2} t={2} /><Go d="M344 215C400 215 396 226 446 226" n={2} t={2} off={0.5} /><Tick x={476} y={130} /><T x={548} y={137}>Oats</T><Tick x={476} y={226} no /><T x={552} y={233}>Peanut</T></Part>
    <Part s="4"><path d="M400 300h176a20 20 0 0 1 20 20v36a20 20 0 0 1-20 20H446l-24 24v-24h-22a20 20 0 0 1-20-20v-36a20 20 0 0 1 20-20Z" className="fill" /><T x={488} y={345} k="on">Can I have two?</T></Part>
  </> },

  adaptiq: { says: 'A learner profile leads into a path that climbs or loops back after each quiz, with a mentor alongside', art: () => <>
    <Part s="1"><circle cx="78" cy="214" r="50" className="ring solid" />{range(5).map((i) => <path key={i} d={`M78 214L${(78 + Math.sin(i * 1.257) * 40).toFixed(1)} ${(214 - Math.cos(i * 1.257) * 40).toFixed(1)}`} className="thread" />)}<path d={`M${range(5).map((i) => { const r = 16 + rnd(i + 4) * 22; return `${(78 + Math.sin(i * 1.257) * r).toFixed(1)} ${(214 - Math.cos(i * 1.257) * r).toFixed(1)}`; }).join('L')}Z`} className="tint" /><T x={78} y={296}>You</T><Go d="M128 214C160 214 160 300 196 300" n={1} t={1.5} /></Part>
    <Part s="2"><path d="M226 300H300C330 300 320 230 350 230H420C450 230 440 160 470 160H530" className="thread" /><Go d="M226 300H300C330 300 320 230 350 230H420C450 230 440 160 470 160H530" n={3} t={4} />{[[226, 300], [350, 230], [470, 160]].map(([x, y], i) => <g key={x}><circle cx={x} cy={y} r="30" className={i === 2 ? 'fill' : 'ring paper'} /><T x={x} y={y + 7} k={i === 2 ? 'on' : ''}>{i + 1}</T></g>)}<path d="M350 260C350 330 262 356 240 334" className="hotline dashed" /><T x={344} y={378} k="small">too hard? once more, simpler</T></Part>
    <Part s="3"><path d="M170 60h166a20 20 0 0 1 20 20v44a20 20 0 0 1-20 20H226l-24 24v-24h-32a20 20 0 0 1-20-20V80a20 20 0 0 1 20-20Z" className="ring solid" /><T x={253} y={98}>Mentor</T><T x={253} y={122} k="small">keeps the thread</T></Part>
    <Part s="4"><circle cx="566" cy="160" r="20" className="ring paper" /><path d="M566 140V96M566 118C566 96 530 100 530 76M566 118C566 96 602 100 602 76" className="thread" />{[[566, 86], [530, 66], [602, 66]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="13" className={i ? 'ring paper' : 'fill'} />)}<T x={558} y={214} k="small">career map</T></Part>
  </> },

  eventhive: { says: 'Clients, organizers and volunteers each pass a role check on the way to one event', art: () => <>
    <Part s="1 2 3 4"><path d="M320 152L375 184V246L320 278L265 246V184Z" className="fill" /><T x={320} y={221} k="on">Event</T></Part>
    <Part s="4"><circle cx="320" cy="215" r="104" className="ring dashed" /><circle cx="320" cy="215" r="104" className="spin" pathLength={100} />{[[230, 163], [410, 163], [320, 319]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="17" className="ring paper" /><path d={`M${x - 6} ${y - 1}v-4a6 6 0 0 1 12 0v4M${x - 8} ${y - 1}h16v10h-16Z`} className="mark thin" /></g>)}</Part>
    <Part s="1"><Go d="M152 112L214 153" n={1} t={1.2} /><Box x={92} y={82} w={150} h={72} t="Clients" u="offer and rate" /></Part>
    <Part s="2"><Go d="M488 112L426 153" n={1} t={1.2} off={0.4} /><Box x={546} y={82} w={164} h={72} t="Organizers" u="plan and approve" /></Part>
    <Part s="3"><Go d="M320 372V337" n={1} t={1} off={0.7} /><Box x={320} y={396} w={210} h={56} t="Volunteers" u="join and earn ranks" /></Part>
  </> },

  melodai: { says: 'A sentence becomes settings, the settings become a prompt, and the prompt becomes a sound wave', art: () => <>
    <Part s="1"><path d="M36 48h192a20 20 0 0 1 20 20v44a20 20 0 0 1-20 20H92l-24 24v-24H36a20 20 0 0 1-20-20V68a20 20 0 0 1 20-20Z" className="ring solid" /><T x={132} y={86} k="small">calm lo-fi for</T><T x={132} y={108} k="small">late night study</T><Go d="M248 90H306" n={1} t={1.2} />{['mood', 'energy', 'tempo'].map((n, i) => <g key={n}><T x={350} y={64 + i * 34} k="small">{n}</T><rect x="392" y={53 + i * 34} width="212" height="12" rx="6" className="soft" /><rect x="392" y={53 + i * 34} width={[150, 58, 96][i]} height="12" rx="6" className="fill" /></g>)}</Part>
    <Part s="2"><Go d="M498 146V190" n={1} t={1} /><Box x={498} y={222} w={212} h={64} t="A better prompt" u="soft pads, slow, 70 BPM" /></Part>
    <Part s="3"><Go d="M392 222H300" n={1} t={1.3} /><circle cx="244" cy="222" r="52" className="fill" /><T x={244} y={218} k="on">Music</T><T x={244} y={238} k="on">Gen</T><Go d="M194 236C120 250 60 262 52 304" n={2} t={1.8} /></Part>
    <Part s="3 4">{range(38).map((i) => { const h = 14 + Math.abs(Math.sin(i * 0.52) * Math.cos(i * 0.17)) * 78; return <rect key={i} x={26 + i * 15.6} y={350 - h / 2} width="8" height={h} rx="4" className="fill wave" style={{ animationDelay: `${-(i * 0.13).toFixed(2)}s` }} />; })}</Part>
    <Part s="4"><T x={320} y={424} k="small">length, effects, export</T></Part>
  </> },

  dineassist: { says: 'A question goes to an agent, which looks at the menu or searches the web, then answers', art: () => <>
    <Part s="1"><path d="M34 172h122a20 20 0 0 1 20 20v44a20 20 0 0 1-20 20H86l-24 24v-24H34a20 20 0 0 1-20-20v-44a20 20 0 0 1 20-20Z" className="ring solid" /><T x={95} y={209} k="small">Something spicy,</T><T x={95} y={231} k="small">not too costly?</T><Go d="M176 214H226" n={1} t={1.1} /></Part>
    <Part s="1 3"><path d="M288 152L350 214L288 276L226 214Z" className="fill" /><T x={288} y={220} k="on">Agent</T></Part>
    <Part s="2"><Go d="M318 182C350 150 340 104 382 104" n={2} t={1.8} /><Sheet x={432} y={104} w={92} h={122} n={6} hot={[1, 4]} /><T x={544} y={100}>Menu</T><T x={550} y={122} k="small">dishes that match</T><Go d="M478 130C548 150 546 160 546 180" n={1} t={1.6} /></Part>
    <Part s="3"><Go d="M318 246C350 278 340 326 382 326" n={2} t={1.8} off={0.6} /><circle cx="432" cy="326" r="48" className="ring solid" /><path d="M384 326H480M432 278C404 304 404 348 432 374C460 348 460 304 432 278" className="ring" /><T x={544} y={324}>Web</T><T x={550} y={346} k="small">only if needed</T><Go d="M480 306C548 290 546 270 546 250" n={1} t={1.6} off={0.8} /></Part>
    <Part s="4"><Box x={546} y={215} w={148} h={64} k="fill" t="Try this one" u="and why" /></Part>
  </> },

  'speaker-recognition': { says: 'A voice is cut into seconds, turned into a grid of features, read in order by an LSTM, and matched to a speaker', art: () => <>
    <Part s="1">{range(42).map((i) => { const h = 10 + Math.abs(Math.sin(i * 0.9) * Math.sin(i * 0.23 + 0.6)) * 84; return <rect key={i} x={24 + i * 14.2} y={72 - h / 2} width="7" height={h} rx="3.5" className={i >= 14 && i < 21 ? 'fill wave' : 'soft'} style={{ animationDelay: `${-(i * 0.11).toFixed(2)}s` }} />; })}<rect x="217" y="16" width="108" height="112" rx="16" className="ring" /><T x={271} y={152} k="small">one second</T></Part>
    <Part s="2"><Go d="M217 128C160 170 110 172 104 202" n={1} t={1.6} />{range(48).map((i) => <rect key={i} x={26 + (i % 8) * 20} y={210 + Math.floor(i / 8) * 20} width="17" height="17" rx="4" className="fill" style={{ opacity: 0.15 + rnd(i) * 0.85 }} />)}<T x={106} y={362} k="small">MFCC features</T></Part>
    <Part s="3"><Go d="M190 268H226" n={1} t={0.9} />{range(4).map((i) => <g key={i}><rect x={232 + i * 58} y={236} width="42" height="64" rx="12" className="ring paper" />{i < 3 && <path d={`M${274 + i * 58} 268h16`} className="thread" />}</g>)}<Go d="M232 268H470" n={2} t={2.2} /><path d="M253 236C253 200 427 200 427 236" className="hotline dashed" /><T x={340} y={200} k="small">remembers what came before</T><T x={340} y={336}>LSTM</T></Part>
    <Part s="4">{[0.3, 0.92, 0.2].map((v, i) => <g key={i}><circle cx="500" cy={222 + i * 46} r="13" className={i === 1 ? 'fill' : 'ring solid'} /><rect x="524" y={216 + i * 46} width="94" height="12" rx="6" className="soft" /><rect x="524" y={216 + i * 46} width={94 * v} height="12" rx="6" className="fill" /></g>)}<T x={556} y={362} k="small">that voice is yours</T></Part>
  </> },

  'first-light': { says: 'Thousands of postings pass three filters and become one message', art: () => <>
    <Part s="1">{range(90).map((i) => <circle key={i} cx={18 + rnd(i) * 116} cy={36 + rnd(i + 200) * 330} r={3 + rnd(i + 50) * 3} className={i % 9 === 4 ? 'fill' : 'soft'} />)}<T x={78} y={402}>~14,000</T></Part>
    <Part s="2">{['India', 'Technical', 'Freshers'].map((n, i) => { const x = 178 + i * 88, h = 312 - i * 88; return <g key={n}><rect x={x - 9} y={204 - h / 2} width="18" height={h} rx="9" className="ring paper" />{range(Math.round(h / 28)).map((k) => <rect key={k} x={x - 4} y={204 - h / 2 + 12 + k * 28} width="8" height="10" rx="4" className="fill" />)}<T x={x} y={204 + h / 2 + 26} k="small">{n}</T></g>; })}{[92, 148, 204, 260, 316].map((y, i) => <Go key={y} d={`M130 ${y}C240 ${y} 320 ${204 + (y - 204) * 0.3} 420 204`} n={2} t={3.4} off={i * 0.62} />)}</Part>
    <Part s="3"><Box x={446} y={204} w={84} h={58} k="ring paper" t="LLM" u="reads it" /><Go d="M488 204H510" n={1} t={0.8} /></Part>
    <Part s="4"><rect x="512" y="94" width="112" height="220" rx="22" className="ring solid" /><path d="M528 128h64a12 12 0 0 1 12 12v78a12 12 0 0 1-12 12h-46l-18 16Z" className="fill" />{range(4).map((i) => <rect key={i} x="541" y={144 + i * 18} width={i === 3 ? 28 : 50} height="6" rx="3" className="cut" />)}<T x={568} y={282} k="small">8 am</T><T x={568} y={346}>~300</T></Part>
  </> },
};

export function Diagram({ slug }: { slug: string }) {
  const { says, art } = DRAWN[slug];
  return <svg className="draw" viewBox="0 0 640 430" role="img" aria-label={says}>{art()}</svg>;
}
