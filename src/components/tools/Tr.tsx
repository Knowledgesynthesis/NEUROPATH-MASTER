/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { pathOf } from '@/lib/plot';
import { Crowd } from '@/components/care/Crowd';
import { BrainMap, type RegionMark } from '@/components/micro/BrainMap';
import { Scope } from '@/components/micro/Scope';
import { Slide, type Hit } from '@/components/micro/Slide';
import { field } from '@/micro';
import { rng } from '@/lib/skin';
import { appMake, axonClockMake, clotMake, contusionMake, edemaMake, laminarMake, lossMake, sulcusMake, type AppKind, type EdemaKind, type Place, type SulcusKind } from '@/micro/recipes/tr';
import { useClock } from '@/lib/useClock';
import { cn } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import {
  CTE_POINTS, FINDS, PATHS, PATTERN, ago, bounds, cteStage, donorShare, doubling, grade, hoursAt, oddsFor, perfusion, phase, pressure, reserveOf, seen, shareOf, shown, sliderAt, zone,
  type Cells, type Clock, type Growth, type Hernia, type Insult, type Point, type Site,
} from '@/lib/clinical/tr';

const hsl = (h: number, s = 65, l = 50) => `hsl(${h} ${s}% ${l}%)`;
const Go = ({ id, children }: { id: string; children: ReactNode }) => <Link to={`/learn/${id}`} className="font-medium text-primary hover:underline">{children}</Link>;
function Chip({ on, onClick, children, disabled, tone }: { on: boolean; onClick: () => void; children: ReactNode; disabled?: boolean; tone?: 'right' | 'wrong' }) {
  return <button type="button" aria-pressed={on} disabled={disabled} onClick={onClick} className={cn('rounded-xl border px-2.5 py-1.5 text-left text-xs transition sm:text-sm', on ? 'border-primary bg-primary/15 font-semibold' : 'hover:bg-muted', tone === 'right' && 'border-emerald-500 ring-2 ring-emerald-500', tone === 'wrong' && 'border-rose-500 ring-2 ring-rose-500')}>{children}</button>;
}
function Presets<T>({ items, onPick, label = 'Try:' }: { items: { l: string; v: T }[]; onPick: (v: T) => void; label?: string }) {
  return <div className="mb-3 flex flex-wrap items-center gap-1.5 text-xs"><span className="text-muted-foreground">{label}</span>{items.map((p) => <button key={p.l} type="button" onClick={() => onPick(p.v)} className="rounded-full border px-2.5 py-1 font-medium transition hover:border-primary hover:bg-primary/5">{p.l}</button>)}</div>;
}
function useQuiz<T extends string>(first = 1) {
  const [seed, setSeed] = useState(first); const [guess, setGuess] = useState<T | null>(null); const [n, setN] = useState(0); const [ok, setOk] = useState(0);
  return { seed, guess, n, ok, answer: (g: T, right: T) => { if (guess) return; setGuess(g); setN((v) => v + 1); if (g === right) setOk((v) => v + 1); }, next: () => { setSeed((s) => s + 1); setGuess(null); } };
}
function Guess<T extends string>({ q, options, right, ask }: { q: ReturnType<typeof useQuiz<T>>; options: { v: T; l: string }[]; right: T; ask: string }) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm"><span className="font-medium">{ask}</span><span className="shrink-0 text-xs text-muted-foreground" aria-live="polite">{q.ok} of {q.n} right</span></div>
      <div className="flex flex-wrap gap-1.5">{options.map((o) => <Chip key={o.v} on={q.guess === o.v} disabled={!!q.guess} tone={q.guess ? (o.v === right ? 'right' : o.v === q.guess ? 'wrong' : undefined) : undefined} onClick={() => q.answer(o.v, right)}>{o.l}</Chip>)}</div>
    </div>
  );
}
const PlayBar = ({ c, label = 'Run' }: { c: ReturnType<typeof useClock>; label?: string }) => (
  <div className="flex flex-wrap gap-2"><Button variant="soft" onClick={() => c.setRunning(!c.running)}>{c.running ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> {label}</>}</Button><Button variant="outline" onClick={c.reset}><RotateCcw className="h-4 w-4" /> Reset</Button></div>
);
const Next = ({ onClick, children = 'Next brain' }: { onClick: () => void; children?: ReactNode }) => <Button variant="outline" onClick={onClick}><Shuffle className="h-4 w-4" /> {children}</Button>;
const Rows = ({ rows }: { rows: [string, string][] }) => <dl className="space-y-1 text-sm">{rows.map(([a, b]) => <div key={a} className="flex justify-between gap-3 border-b border-dashed pb-1"><dt className="shrink-0 text-muted-foreground">{a}</dt><dd className="text-right font-medium">{b}</dd></div>)}</dl>;
const Pic = ({ label, children }: { label: string; children: ReactNode }) => <figure className="min-w-0">{children}<figcaption className="mt-1 text-xs text-muted-foreground">{label}</figcaption></figure>;
/** a microscope that opens on the first stain of its list */
function Lens(p: Omit<Parameters<typeof Scope>[0], 'stain' | 'onStain'> & { stains: string[] }) { const [st, setSt] = useState(p.stains[0]); return <Scope {...p} stain={p.stains.includes(st) ? st : p.stains[0]} onStain={setSt} />; }
const MID = { x: 170, y: 120, w: 380 };
const pick = <T,>(R: () => number, a: readonly T[]) => a[Math.min(a.length - 1, Math.floor(R() * a.length))];
const bone = 'hsl(40 24% 72%)', wet = 'hsl(205 70% 72%)', gray = 'hsl(20 14% 66%)', white = 'hsl(40 40% 90%)', blood = 'hsl(356 72% 46%)', line = 'hsl(20 12% 38%)';

/* ───────────── 1. which space holds the blood ───────────── */
type Bleed = 'extradural' | 'subdural' | 'subarachnoid' | 'contusion' | 'axonal';
const BLEEDS: Record<Bleed, { l: string; from: string; shape: string; why: string }> = {
  extradural: { l: 'Extradural', from: 'Middle meningeal artery under a fracture', shape: 'Lens. Stops at sutures', why: 'The dura is glued to bone at the sutures, so arterial blood bulges inward instead of spreading. Temporal in most adults, spread evenly in children.' },
  subdural: { l: 'Subdural', from: 'Bridging veins', shape: 'Crescent. Crosses sutures, stops at the falx', why: 'Nothing holds dura and arachnoid together, so the blood spreads over the hemisphere. Only the falx and the tentorium stop it.' },
  subarachnoid: { l: 'Subarachnoid', from: 'Small surface vessels, or a burst aneurysm', shape: 'Fills the sulci and the cisterns', why: 'It mixes with spinal fluid and runs down into the grooves. After a fall, look for a bruise beside it. At the base without a bruise, look for an aneurysm.' },
  contusion: { l: 'Contusion', from: 'Cortical vessels, torn on the spot', shape: 'Patches at the poles and the frontal underside', why: 'The crests of gyri that lie against rough bone are bruised. The pia is whole. If the pia is torn, call it a laceration.' },
  axonal: { l: 'Axonal injury', from: 'Tiny vessels in the white matter', shape: 'Small spots in callosum and white matter', why: 'The spots only mark the place. The damage is in the axons, and only APP shows how far it goes.' },
};
const BK = Object.keys(BLEEDS) as Bleed[];
const onE = (t: number, k: number): [number, number] => [180 + 96 * k * Math.sin(t), 138 - 116 * k * Math.cos(t)];
const poly = (p: [number, number][]) => `M${p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
/** a slice seen from above, forehead up */
function Head({ k, side, size, title }: { k: Bleed; side: 1 | -1; size: number; title: string }) {
  const N = 26, arc = (a: number, z: number, f: (u: number) => number) => poly([...Array.from({ length: N + 1 }, (_, i) => onE(side * (a + ((z - a) * i) / N), 1)), ...Array.from({ length: N + 1 }, (_, i) => { const u = 1 - i / N; return onE(side * (a + (z - a) * u), 1 - f(u)); })]);
  const S = 24; const push = k === 'extradural' || k === 'subdural' ? 10 * size * -side : 0;
  return (
    <svg viewBox="0 0 360 276" className="h-auto w-full" role="img" aria-label={title}>
      <title>{title}</title>
      <ellipse cx={180} cy={138} rx={108} ry={128} fill={bone} stroke={line} strokeWidth={1} /><ellipse cx={180} cy={138} rx={96} ry={116} fill={wet} />
      <ellipse cx={180} cy={138} rx={92} ry={112} fill={white} stroke={gray} strokeWidth={9} />
      {Array.from({ length: S }, (_, i) => { const t = ((i + 0.5) / S) * 2 * Math.PI; const a = onE(t, 0.965), b = onE(t + 0.05, 0.84 - 0.05 * (i % 3)); const on = k === 'subarachnoid' && Math.sin(t) * side > -0.2; return <path key={i} d={`M${a[0].toFixed(1)} ${a[1].toFixed(1)}Q${((a[0] + b[0]) / 2 + 3).toFixed(1)} ${((a[1] + b[1]) / 2 - 3).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`} fill="none" stroke={on ? blood : line} strokeWidth={on ? 3.4 : 1.6} strokeLinecap="round" />; })}
      <path d={`M180 24V86Q${180 + push} 138 180 192V252`} fill="none" stroke={line} strokeWidth={2} />
      {[1, -1].map((s) => <path key={s} d={`M${180 + push * 0.8 + s * 6} 106C${180 + push + s * 26} 92 ${180 + push + s * 26} 76 ${180 + push * 0.4 + s * 20} 72C${180 + push * 0.4 + s * 10} 82 ${180 + push * 0.8 + s * 5} 92 ${180 + push * 0.8 + s * 6} 106ZM${180 + push * 0.8 + s * 8} 168C${180 + push + s * 30} 178 ${180 + push + s * 34} 196 ${180 + push * 0.4 + s * 26} 206C${180 + push * 0.4 + s * 16} 196 ${180 + push * 0.8 + s * 8} 184 ${180 + push * 0.8 + s * 8} 168Z`} fill={wet} stroke={line} strokeWidth={0.8} />)}
      {k === 'extradural' && <path d={arc(1.05, 2.0, (u) => 0.34 * size * Math.sin(Math.PI * u))} fill={blood} stroke={line} strokeWidth={1.4} />}
      {k === 'subdural' && <path d={arc(0.2, 2.85, (u) => 0.17 * size * Math.pow(Math.sin(Math.PI * u), 0.45))} fill={blood} stroke={line} strokeWidth={1.4} />}
      {k === 'contusion' && [[0.28, 0.9, 13], [0.55, 0.91, 10], [1.02, 0.9, 12], [1.25, 0.92, 7]].map(([t, r, q], i) => { const c = onE(side * t, r); return <ellipse key={i} cx={c[0]} cy={c[1]} rx={q * size} ry={q * size * 0.75} fill={blood} fillOpacity={0.85} />; })}
      {k === 'axonal' && [[4, 110], [-3, 165], [34, 70], [44, 150], [-38, 84], [30, 205], [-44, 190]].slice(0, Math.round(4 + 3 * size)).map(([x, y], i) => <circle key={i} cx={180 + side * x} cy={y} r={3.4} fill={blood} />)}
      {[1, -1].map((s) => { const a = onE(s * 0.95, 1), b = onE(s * 0.97, 1.11); return <line key={s} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={line} strokeWidth={2.2} strokeDasharray="2 1.6" />; })}
      <g fontSize={10.5} fill="currentColor"><text x={290} y={62}>suture</text><path d="M288 60L270 68" stroke="currentColor" strokeWidth={0.8} /><text x={180} y={8} textAnchor="middle">front</text></g>
    </svg>
  );
}
const LAYERS: { id: string; y: number; h: number; l: string; fill: string; b?: Bleed }[] = [
  { id: 'bone', y: 4, h: 26, l: 'Skull', fill: bone }, { id: 'e', y: 30, h: 16, l: 'Gap: extradural', fill: 'hsl(40 30% 84%)', b: 'extradural' }, { id: 'dura', y: 46, h: 12, l: 'Dura', fill: 'hsl(345 42% 66%)' },
  { id: 's', y: 58, h: 16, l: 'Gap: subdural', fill: 'hsl(40 30% 84%)', b: 'subdural' }, { id: 'ara', y: 74, h: 5, l: 'Arachnoid', fill: 'hsl(280 25% 60%)' }, { id: 'sas', y: 79, h: 30, l: 'Spinal fluid: subarachnoid', fill: wet, b: 'subarachnoid' },
  { id: 'cortex', y: 109, h: 34, l: 'Cortex: contusion', fill: gray, b: 'contusion' }, { id: 'wm', y: 143, h: 37, l: 'White matter: axonal injury', fill: white, b: 'axonal' },
];
function BleedTool() {
  const [k, setK] = useState<Bleed>('extradural'); const [quiz, setQuiz] = useState(false); const q = useQuiz<Bleed>(3); const R = rng(q.seed * 31 + 7); R(); const t = pick(R, BK), side = R() < 0.5 ? 1 : -1, size = 0.7 + 0.5 * R(); const now = quiz ? t : k; const show = !quiz || !!q.guess; const B = BLEEDS[now];
  return (
    <Frame id="bleed-layers" title="Which space holds the blood?" sub="Tap a layer. The blood fills it, and the slice seen from above takes the shape of that space." src={['tr-edh', 'tr-sdh', 'tr-pocon']}>
      <div className="mb-3 flex flex-wrap gap-1.5">{BK.map((b) => <Chip key={b} on={!quiz && k === b} onClick={() => { setQuiz(false); setK(b); }}>{BLEEDS[b].l}</Chip>)}<Chip on={quiz} onClick={() => setQuiz(true)}>Quiz me</Chip></div>
      <div className="grid items-center gap-4 md:grid-cols-2">
        {!quiz && <svg viewBox="0 0 360 184" className="h-auto w-full" role="group" aria-label="Layers from skull to white matter">
          <title>Layers from skull to white matter</title>
          {LAYERS.map((l) => { const on = l.b === k; return <g key={l.id} onClick={() => l.b && setK(l.b)} className={l.b && 'cursor-pointer'}><rect x={2} y={l.y} width={356} height={l.h} fill={on && l.b !== 'axonal' && l.b !== 'contusion' ? blood : l.fill} stroke={on ? 'hsl(var(--primary))' : line} strokeWidth={on ? 2.4 : 0.6} />{on && l.b === 'contusion' && <path d="M235 109H325L282 150Z" fill={blood} fillOpacity={0.85} />}{on && l.b === 'axonal' && [230, 262, 290, 318, 340].map((x, i) => <circle key={x} cx={x} cy={154 + 7 * (i % 3)} r={3.5} fill={blood} />)}<text x={10} y={l.y + l.h / 2 + 4} fontSize={l.h < 12 ? 0 : 11} fontWeight={l.b ? 700 : 400} fill={on && l.b !== 'axonal' && l.b !== 'contusion' ? 'hsl(0 0% 98%)' : 'hsl(20 30% 15%)'}>{l.l}</text></g>; })}
          <g fontSize={10} fill="hsl(20 30% 15%)"><path d="M250 30H330" stroke="hsl(0 80% 40%)" strokeWidth={3.4} /><text x={350} y={22} textAnchor="end">middle meningeal artery</text><path d="M210 109C206 92 216 74 212 50" fill="none" stroke="hsl(225 60% 45%)" strokeWidth={3.4} /><text x={222} y={97}>bridging vein, arachnoid above</text></g>
        </svg>}
        <div className={quiz ? 'mx-auto w-full max-w-sm md:col-span-2' : ''}><Head k={now} side={quiz ? side : 1} size={quiz ? size : 1} title={quiz && !show ? 'Slice from above with a bleed' : `Slice from above: ${B.l}`} /></div>
      </div>
      {quiz && <div className="mt-3 space-y-2"><Guess q={q} right={t} ask="Where is the blood?" options={BK.map((b) => ({ v: b, l: BLEEDS[b].l }))} /><Next onClick={q.next}>Next head</Next></div>}
      {show && <div className="mt-3 space-y-3"><Rows rows={[['Usual source', B.from], ['Shape', B.shape]]} /><Verdict tone={quiz && q.guess !== t ? 'warn' : 'info'} title={B.l}>{B.why}{now === 'axonal' && <> See <Go id="head-injury">the three grades</Go> below.</>}</Verdict></div>}
    </Frame>
  );
}

/* ───────────── 2. crest or depth ───────────── */
type Ci = 'contusion' | 'infarct';
const gx = [60, 180, 300];
/** the outer surface of three gyri; dip = the crest that an old contusion has hollowed out */
const surf = (dip = -1) => `M-3 128L5 62${gx.map((x, i) => `C${x - 54} 44 ${x - 48} 28 ${x - 32} 28${i === dip ? `C${x - 24} 30 ${x - 24} 62 ${x - 12} 74Q${x} 82 ${x + 12} 74C${x + 24} 62 ${x + 24} 30 ${x + 32} 28` : `L${x + 32} 28`}C${x + 48} 28 ${x + 54} 44 ${x + 55} 62L${x + 57} 128C${x + 57} 138 ${x + 63} 138 ${x + 63} 128L${x + 65} 62`).join('')}`;
/** two and a half gyri in cross-section with one lesion */
function Gyri({ k, g, old, title }: { k: Ci; g: number; old: boolean; title: string }) {
  const x = gx[g]; const dip = k === 'contusion' && old; const s = surf(dip ? g : -1); const tone = old ? 'hsl(36 55% 52%)' : k === 'contusion' ? blood : 'hsl(345 22% 55%)'; const sulcus = x + 60; const id = `gy${k}${g}${old ? 1 : 0}`;
  return (
    <svg viewBox="0 0 360 230" className="h-auto w-full" role="img" aria-label={title}>
      <title>{title}</title>
      <defs><clipPath id={id}><path d={`${s}V230H-3Z`} /></clipPath></defs>
      <path d={`${s}V230H-3Z`} fill={white} />
      <g clipPath={`url(#${id})`}>
        <path d={s} fill="none" stroke={gray} strokeWidth={44} strokeLinejoin="round" />
        {k === 'contusion' ? (old ? <path d={`M${x - 32} 28C${x - 24} 30 ${x - 24} 62 ${x - 12} 74Q${x} 82 ${x + 12} 74C${x + 24} 62 ${x + 24} 30 ${x + 32} 28`} fill="none" stroke={tone} strokeWidth={24} /> : <><path d={`M${x - 38} 20H${x + 38}L${x} 122Z`} fill={blood} fillOpacity={0.42} />{[-24, -12, 0, 12, 24].map((u, i) => <path key={u} d={`M${x + u} 32V${62 + 40 * (1 - Math.abs(u) / 26) + 4 * (i % 2)}`} stroke={blood} strokeWidth={4.5} strokeLinecap="round" />)}</>)
          : <><path d={`M${sulcus - 62} 0H${sulcus + 62}L${sulcus + 46} 150Q${sulcus} 206 ${sulcus - 46} 150Z`} fill={tone} fillOpacity={old ? 0.6 : 0.5} />{old && [[-22, 152], [14, 160], [-4, 174], [26, 146], [-34, 134], [36, 122], [-36, 96]].map(([a, b], i) => <ellipse key={i} cx={sulcus + a} cy={b} rx={6} ry={4} fill="hsl(200 30% 88%)" stroke={tone} />)}</>}
      </g>
      <path d={s} fill="none" stroke={line} strokeWidth={1.4} />
      <g fontSize={10.5} fill="currentColor"><text x={60} y={14} textAnchor="middle">crest</text><text x={120} y={14} textAnchor="middle">sulcus</text></g>
    </svg>
  );
}
function CrestTool() {
  const q = useQuiz<Ci>(2); const R = rng(q.seed * 17 + 5); R(); R(); const k: Ci = R() < 0.5 ? 'contusion' : 'infarct'; const g = k === 'infarct' ? pick(R, [0, 1]) : pick(R, [0, 1, 2]); const old = R() < 0.5; const ok = q.guess === k;
  return (
    <Frame id="contusion-or-infarct" title="Contusion or infarct? Look at the sulcus" sub="Generated cuts through cortex. One question solves it: is the cortex in the depth of the sulcus alive?" src={['tr-pocon', 'tr-histo']}>
      <div className="grid gap-4 md:grid-cols-2"><div className="space-y-3"><Gyri k={k} g={g} old={old} title={q.guess ? `${old ? 'Old' : 'Fresh'} ${k}` : 'Cortex with a lesion'} />
        <Guess q={q} right={k} ask="What is the lesion?" options={[{ v: 'contusion', l: 'Contusion' }, { v: 'infarct', l: 'Infarct' }]} /><Next onClick={q.next}>Next cut</Next></div>
        <div className="space-y-3">{q.guess ? <><Verdict tone={ok ? 'ok' : 'warn'} title={`${old ? 'Old' : 'Fresh'} ${k}.`}>{k === 'contusion' ? `Base on the crest, point in the depth, sulcus spared.${old ? ' The crest has sunk into a tan pit: iron-laden macrophages and scar.' : ' Blood stands in streaks at right angles to the surface.'} ` : `Both walls and the floor of the sulcus are gone, and the white matter below. It follows an artery, not the bone.${old ? ' Small holes are left where macrophages carried the tissue away.' : ' Pale and soft, little blood.'} `}{k === 'infarct' && <Go id="infarct">More on infarcts</Go>}</Verdict>
          {k === 'contusion' && <Pic label={`The crest under the microscope, ${old ? 'about 7 months' : 'about 3 days'} on`}><Slide tissue={old ? 'tr-contusion-old' : 'contusion'} seed={q.seed} title="Contused crest, H&E" /></Pic>}</>
          : <p className="text-sm text-muted-foreground">Trace the gray ribbon with your finger: over the crest, down one wall, across the floor, up the other. Where is it broken?</p>}</div></div>
    </Frame>
  );
}

/* ───────────── 3. read the APP stain ───────────── */
type Ap = 'trauma' | 'ischemia' | 'absent' | 'early'; const AP: Record<Ap, string> = { trauma: 'In line: traumatic', ischemia: 'Zigzag: vascular', absent: 'None: axonal injury not found', early: 'None, but too early to say' };
const apCase = (seed: number) => { const R = rng(seed * 101 + 13); R(); const u = R(); const a: Ap = u < 0.34 ? 'trauma' : u < 0.67 ? 'ischemia' : u < 0.84 ? 'absent' : 'early'; const h = a === 'early' ? pick(R, [0.15, 0.25, 0.4]) : a === 'absent' ? pick(R, [20, 36, 60]) : pick(R, [3, 9, 24, 48, 96]); const age = 15 + Math.floor(R() * 60); const how = a === 'ischemia' ? pick(R, ['swollen brain after a fall', 'on a ventilator after cardiac arrest', 'large infarct with a midline shift']) : pick(R, ['car crash', 'fall from a ladder', 'bicycle crash']); const site = pick(R, ['corpus callosum', 'internal capsule', 'upper pons', 'parasagittal white matter']); return { a, h, age, how, site, sex: R() < 0.5 ? 'woman' : 'man' }; };
const apKind = (a: Ap): AppKind => (a === 'trauma' || a === 'ischemia' ? a : 'none'); const whenTxt = (h: number) => (h < 1 ? `${Math.round(h * 60)} minutes` : `${h} hours`);
function AppTool() {
  const [tab, setTab] = useState<'learn' | 'read'>('read'); const q = useQuiz<Ap>(6); const x = apCase(q.seed); const k = apKind(x.a); const hk = Math.max(1, x.h); const key = `tr-ap-${k}-${hk}`; const make = useMemo(() => appMake(k, hk), [k, hk]); const show = !!q.guess; const pins = show ? field(key, q.seed, make).pins.map((p) => ({ x: p.x, y: p.y, r: p.r, label: p.label, hue: 220 })) : [];
  const why: Record<Ap, string> = {
    trauma: 'Beads and bulbs, single or in twos and threes, lie in the direction of the bundles. Stretch hurts axons one by one. If other tracts look the same, it is diffuse traumatic axonal injury. Now look for a zigzag line as well: 7 of 26 traumatic cases had both.',
    ischemia: 'Fine dense grains form an irregular line across the bundles, at the edge of pale tissue. All axons that enter the starved area stop at its border. Head injury can be the remote cause, through swelling, but these axons were not torn.',
    absent: `No stopped axon after ${whenTxt(x.h)}. APP had time to build up, so axonal injury was not found in this block. In 96 of 166 medicolegal brains there was none.`,
    early: `No brown after ${whenTxt(x.h)}. The earliest proof in adults is 35 minutes, and all who lived under 30 were negative. This slide excludes nothing.`,
  };
  return (
    <Frame id="app-read" title="Read the APP stain" sub="APP turns brown wherever an axon has stopped moving its cargo. Generated white matter: read the pattern and the survival time, then decide." src={['tr-hort', 'tr-hayashi', 'tr-histo', 'tr-finn']}>
      <div className="mb-3"><Segmented value={tab} onChange={setTab} options={[{ v: 'read', l: 'Read a slide' }, { v: 'learn', l: 'Side by side' }]} /></div>
      {tab === 'learn' ? <div className="grid grid-cols-1 gap-3 sm:grid-cols-3"><Pic label="Trauma: beads and bulbs in line with the fibers, in small groups"><Slide tissue="app-trauma" seed={2} stain="app" view={MID} title="Traumatic pattern, APP" /></Pic><Pic label="Lost blood flow: dense grains in a zigzag line across the fibers"><Slide tissue="app-ischemia" seed={2} stain="app" view={MID} title="Vascular pattern, APP" /></Pic><Pic label="No stopped axons: blue nuclei only"><Slide tissue="tr-app-none" seed={2} stain="app" view={MID} title="No axonal injury, APP" /></Pic>
        <div className="sm:col-span-3"><Verdict tone="info" title="Brown is not a cause">In the callosum of 44 head injuries, 24 were APP positive. Of 21 with a stated pattern, 14 were in line only, 7 had both, none was scattered only. Three of 44 controls were positive, all scattered.</Verdict></div></div>
        : <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
          <Lens key={q.seed} tissue={key} make={make} seed={q.seed} stains={['app', 'he', 'nf', 'cd68']} title={`White matter, ${x.site}`} marks={pins} labels={show} />
          <div className="space-y-3"><p className="text-sm">{x.sex === 'man' ? 'Man' : 'Woman'} of {x.age}, {x.how}. Lived {whenTxt(x.h)}. Block: {x.site}.</p><Guess q={q} right={x.a} ask="Your reading?" options={(Object.keys(AP) as Ap[]).map((v) => ({ v, l: AP[v] }))} /><Next onClick={q.next}>Next slide</Next>
            {show && <Verdict tone={q.guess === x.a ? 'ok' : 'warn'} title={AP[x.a]}>{why[x.a]}</Verdict>}</div></div>}
    </Frame>
  );
}

/* ───────────── 4. clocks ───────────── */
const CL: Record<Clock, { l: string; stains: string[]; make: (h: number) => ReturnType<typeof axonClockMake>; note: string; src: string }> = {
  axon: { l: 'Torn axons', stains: ['app', 'he', 'cd68', 'nf', 'lfb'], make: axonClockMake, note: 'APP first, then bulbs, then microglia, then an empty tract.', src: 'white matter' },
  contusion: { l: 'Contusion', stains: ['he', 'iron', 'cd68', 'gfap'], make: contusionMake, note: 'Blood, neutrophils, macrophages, iron, scar.', src: 'crest of a gyrus' },
  clot: { l: 'Subdural clot', stains: ['he', 'iron', 'trichrome', 'cd34'], make: clotMake, note: 'Adults only. Infant clots form a membrane earlier.', src: 'dura and clot' },
};
const AGES = [{ v: 'a', l: 'Under 12 hours', lo: 0, hi: 12 }, { v: 'b', l: '1 to 2 days', lo: 20, hi: 52 }, { v: 'c', l: '4 to 10 days', lo: 96, hi: 240 }, { v: 'd', l: '3 to 8 weeks', lo: 504, hi: 1344 }, { v: 'e', l: 'Over 5 months', lo: 3600, hi: 9600 }] as const; type Ag = (typeof AGES)[number]['v'];
const TK: [number, string][] = [[1, '1 h'], [6, '6 h'], [24, '1 d'], [168, '1 wk'], [730, '1 mo'], [8760, '1 y']];
function Bars({ c, now }: { c: Clock; now?: number }) {
  const sx = (h: number) => 8 + (344 * Math.min(100, sliderAt(h))) / 100; const F = FINDS[c]; const H = F.length * 30 + 24;
  return <svg viewBox={`0 0 360 ${H}`} className="h-auto w-full" role="img" aria-label="When each finding is present"><title>When each finding is present</title>
    {TK.map(([h, l]) => <g key={l} className="text-muted-foreground" fontSize={10}><line x1={sx(h)} x2={sx(h)} y1={2} y2={H - 18} stroke="currentColor" strokeOpacity={0.18} /><text x={sx(h)} y={H - 5} textAnchor="middle" fill="currentColor">{l}</text></g>)}
    {F.map((f, i) => { const on = now !== undefined && now >= f.from && now <= f.to; const x = sx(f.from), w = Math.max(6, Math.min(352, sx(f.to)) - x); return <g key={f.k}><rect x={x} y={i * 30 + 16} width={w} height={9} rx={4.5} fill={hsl(20 + i * 45, 62, 50)} fillOpacity={now === undefined || on ? 0.95 : 0.25} /><text x={Math.min(x, 250)} y={i * 30 + 12} fontSize={11} fontWeight={on ? 700 : 400} fill="currentColor" stroke="hsl(var(--card))" strokeWidth={3} paintOrder="stroke">{f.k}{on ? ' ✓' : ''}</text></g>; })}
    {now !== undefined && <line x1={sx(now)} x2={sx(now)} y1={2} y2={H - 18} stroke="currentColor" strokeWidth={1.8} />}</svg>;
}
function ClockTool() {
  const [c, setC] = useState<Clock>('axon'); const [s, setS] = useState(44); const [quiz, setQuiz] = useState(false); const q = useQuiz<Ag>(2); const R = rng(q.seed * 53 + 11); R(); R(); const t = pick(R, AGES); const hq = Math.round(Math.max(1, t.lo + R() * (t.hi - t.lo))); const h = quiz ? hq : hoursAt(s); const hm = h < 1 ? Math.round(h * 4) / 4 : Math.round(h); const key = `tr-ck-${c}-${hm}`; const make = useMemo(() => CL[c].make(hm), [c, hm]); const on = seen(c, h); const show = !quiz || !!q.guess;
  return (
    <Frame id="axon-clock" title="How old is it?" sub="Slide through time, from 15 minutes to a year. Then date a slide yourself. The slide is a model drawn from the published first and last times." src={['tr-hort', 'tr-histo', 'tr-potai', 'tr-sdhage', 'tr-pocon']}>
      <div className="mb-3 flex flex-wrap items-center gap-2"><Segmented value={c} onChange={setC} options={(Object.keys(CL) as Clock[]).map((v) => ({ v, l: CL[v].l }))} /><Chip on={quiz} onClick={() => setQuiz((v) => !v)}>{quiz ? 'Back to the clock' : 'Date a slide'}</Chip></div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Lens key={`${c}${quiz}`} tissue={key} make={make} seed={quiz ? q.seed : 3} stains={CL[c].stains} labels={show} title={`${CL[c].l}, ${CL[c].src}`} /></div>
        <div className="min-w-0 space-y-3">
          {quiz ? <><Guess q={q} right={t.v} ask="Age of this lesion?" options={AGES.map((a) => ({ v: a.v, l: a.l }))} /><Next onClick={q.next}>Next slide</Next><p className="text-xs text-muted-foreground">Change the stain before you answer: iron and CD68 carry the time.</p></>
            : <><Slider label="Time since the injury" value={s} min={0} max={100} step={2} onChange={setS} hint="Each step multiplies the time." /><p className="text-lg font-semibold" aria-live="polite">{ago(h)}</p><Presets items={[{ l: '35 min', v: 35 / 60 }, { l: '1 day', v: 24 }, { l: '5 days', v: 120 }, { l: '3 weeks', v: 504 }, { l: '8 months', v: 5800 }]} onPick={(v) => setS(Math.round(sliderAt(v) / 2) * 2)} /></>}
          {show && <><Bars c={c} now={h} />{quiz && <Verdict tone={q.guess === t.v ? 'ok' : 'warn'} title={`${t.l}: the slide was made at ${ago(h)}.`}>{on.length ? `Present: ${on.join(', ').toLowerCase()}. Absent findings count as much: they set the other end of the range.` : 'Nothing has reacted yet.'}</Verdict>}</>}
        </div></div>
      {!quiz && <div className="mt-3"><Verdict tone="info" title={on.length ? `On the slide: ${on.join(', ')}.` : 'Nothing to see yet.'}>{on.length ? FINDS[c].filter((f) => on.includes(f.k)).map((f) => <span key={f.k} className="block"><b>{f.k}.</b> {f.note}</span>) : c === 'axon' ? 'Under 35 minutes the stain is negative. Write that the time was too short.' : 'Only blood so far.'}<span className="mt-1 block text-xs">{CL[c].note}</span></Verdict></div>}
    </Frame>
  );
}

/* ───────────── 5. the head in a box: own coronal drawing ───────────── */
type MassAt = 'convexity' | 'temporal' | 'cerebellum' | 'parasagittal' | 'none';
interface Push { side: 1 | -1; mass: MassAt; /** 0 to 1 */ size: number; shift?: number; cing?: number; uncus?: number; down?: number; tonsil?: number; up?: number; squeeze?: number; hurt?: string[] }
const k01 = (v = 0) => Math.min(1, Math.max(0, v));
/** ear to ear, cut through the brainstem. Falx, tentorium and bone stay put; brain moves. s = the side of the mass */
function Box({ p, title }: { p: Push; title: string }) {
  const { side: s } = p; const sh = 20 * k01(p.shift) * -s, cg = k01(p.cing), un = k01(p.uncus), dn = 14 * k01(p.down), tn = 22 * k01(p.tonsil), up = 20 * k01(p.up), sq = k01(p.squeeze), sz = k01(p.size); const hurt = (id: string) => !!p.hurt?.includes(id);
  const mid = (y: number) => 180 + sh * k01((y - 82) / 26); const red = 'hsl(356 80% 45%)';
  const hemi = (q: 1 | -1) => { const X = (v: number) => (180 + q * v).toFixed(1); const m = [140, 128, 116, 104, 92, 80, 60, 40, 28].map((y) => `L${(mid(y) + q * 3.5).toFixed(1)} ${y}`).join(''); return `M${X(4)} 28C${X(58)} 20 ${X(122)} 54 ${X(131)} 112C${X(136)} 144 ${X(128)} 166 ${X(112)} 178C${X(86)} 172 ${X(60)} 164 ${X(36)} 154C${X(28)} 150 ${X(24)} 146 ${X(20)} 142${m}Z`; };
  const stemX = 180 + sh * 0.55; const g = (v: number) => (180 + s * v).toFixed(1);
  const dot = (id: string, x: number, y: number, l: string, tx: number, ty: number, a: 'start' | 'end' = 'start', inside = false) => <g key={id}><circle cx={x} cy={y} r={hurt(id) ? 5.5 : 3.2} fill={hurt(id) ? red : 'hsl(215 60% 45%)'} stroke="hsl(0 0% 98%)" strokeWidth={1} />{hurt(id) && <><path d={`M${x} ${y}L${inside ? tx : tx + (a === 'end' ? -1 : 1) * (id === 'iii' ? 52 : 70)} ${inside ? ty + 2 : ty - 11}`} stroke="hsl(20 30% 12%)" strokeWidth={0.9} /><text x={tx} y={ty} fontSize={10.5} fontWeight={700} textAnchor={a} fill={inside ? 'hsl(20 30% 12%)' : 'currentColor'}>{l}</text></>}</g>;
  return (
    <svg viewBox="0 0 360 286" className="h-auto w-full" role="img" aria-label={title}>
      <title>{title}</title>
      <path d="M180 8C90 8 34 58 30 126C28 166 42 198 68 218C92 234 128 240 154 244L156 280H204L206 244C232 240 268 234 292 218C318 198 332 166 330 126C326 58 270 8 180 8Z" fill={bone} stroke={line} strokeWidth={1.2} />
      <path d="M180 18C98 18 46 62 41 126C39 162 50 190 74 208C98 224 132 230 162 234L164 280H196L198 234C228 230 262 224 286 208C310 190 321 162 319 126C314 62 262 18 180 18Z" fill={wet} />
      {([1, -1] as const).map((q) => <path key={q} d={hemi(q)} fill={white} stroke={gray} strokeWidth={9 + 3 * sq} strokeLinejoin="round" />)}
      {([1, -1] as const).map((q) => [[58, 30, 52, 52], [98, 52, 84, 68], [122, 84, 104, 92], [131, 122, 106, 122], [124, 156, 104, 150], [80, 168, 76, 154]].map(([a, b, c, d], i) => <path key={`${q}${i}`} d={`M${180 + q * a} ${b}L${180 + q * c} ${d}`} stroke={wet} strokeWidth={Math.max(0.6, 4.2 * (1 - (q === s || p.mass === 'none' || p.mass === 'cerebellum' ? sq : sq * 0.6)))} strokeLinecap="round" />))}
      {([1, -1] as const).map((q) => { const on = p.mass === 'cerebellum' ? 1 + 0.5 * sz : q === s ? 1 - 0.8 * Math.max(sq, k01(p.shift)) : 1 + 0.5 * k01(p.shift) - 0.6 * (p.mass === 'none' ? sq : 0); const w = Math.max(0.16, on); const cx = mid(100) + q * (8 + 14 * w); return <ellipse key={q} cx={cx} cy={100} rx={14 * w} ry={8 * Math.min(1.1, w + 0.1)} fill="hsl(205 75% 62%)" stroke={line} strokeWidth={0.8} />; })}
      <rect x={mid(126) - 2.4 * (1 - 0.7 * sq)} y={116} width={4.8 * (1 - 0.7 * sq)} height={24} rx={2} fill="hsl(205 75% 62%)" stroke={line} strokeWidth={0.6} />
      {cg > 0 && <ellipse cx={180 - s * (2 + 9 * cg)} cy={88} rx={5 + 7 * cg} ry={5.5} fill={gray} stroke={red} strokeWidth={1.6} />}
      <g transform={`translate(0 ${dn.toFixed(1)})`}>
        <path d={`M${stemX - 21} 144C${stemX - 23} 156 ${stemX - 16} 162 ${stemX - 15} 168C${stemX - 25} 176 ${stemX - 25} 196 ${stemX - 13} 204L172 ${262 - dn}H188L${stemX + 13} 204C${stemX + 25} 196 ${stemX + 25} 176 ${stemX + 15} 168C${stemX + 16} 162 ${stemX + 23} 156 ${stemX + 21} 144C${stemX + 12} 138 ${stemX - 12} 138 ${stemX - 21} 144Z`} fill="hsl(42 42% 82%)" stroke={line} strokeWidth={1} />
        {hurt('duret') && [[-3, 158, 11], [3, 174, 14], [-5, 186, 8]].map(([a, b, l]) => <path key={b} d={`M${stemX + a} ${b}v${l}`} stroke={red} strokeWidth={4} strokeLinecap="round" />)}
      </g>
      {([1, -1] as const).map((q) => <path key={q} d={`M${180 + q * 26} ${182 - up * 0.6}C${180 + q * 50} 176 ${180 + q * 92} 184 ${180 + q * 110} 196C${180 + q * 104} 212 ${180 + q * 62} 222 ${180 + q * 30} 220C${180 + q * 22} 206 ${180 + q * 22} 194 ${180 + q * 26} ${182 - up * 0.6}Z`} fill={gray} stroke={line} strokeWidth={1} />)}
      {([1, -1] as const).map((q) => <ellipse key={q} cx={180 + q * (22 - 0.45 * tn)} cy={218 + tn} rx={9 - 0.1 * tn} ry={10 + 0.35 * tn} fill={gray} stroke={tn > 6 ? red : line} strokeWidth={tn > 6 ? 1.8 : 1} />)}
      {up > 0 && <path d={`M${180 - 15} 182C${180 - 15} ${172 - up} ${180 + 15} ${172 - up} ${180 + 15} 182Z`} fill={gray} stroke={red} strokeWidth={1.8} />}
      {([1, -1] as const).map((q) => <path key={q} d={`M${180 + q * 134} 184C${180 + q * 100} 184 ${180 + q * 62} 178 ${180 + q * 31} 164`} fill="none" stroke="hsl(345 45% 42%)" strokeWidth={3.6} strokeLinecap="round" />)}
      {un > 0 && <ellipse cx={180 + s * (36 - 13 * un)} cy={152 + 10 * un} rx={9 + 4 * un} ry={6 + 3 * un} fill={gray} stroke={red} strokeWidth={1.6} transform={`rotate(${s * 24 * un} ${180 + s * (36 - 13 * un)} ${152 + 10 * un})`} />}
      <path d="M180 16V84" stroke="hsl(345 45% 42%)" strokeWidth={3.6} strokeLinecap="round" />
      {p.mass === 'convexity' && <path d={`M${g(64)} 26C${g(128)} 44 ${g(142)} 92 ${g(139)} 132C${g(138 - 40 * sz)} ${122} ${g(128 - 46 * sz)} ${66 + 8 * sz} ${g(64)} 26Z`} fill={blood} stroke={line} />}
      {p.mass === 'temporal' && <ellipse cx={180 + s * 88} cy={142} rx={10 + 26 * sz} ry={8 + 16 * sz} fill="hsl(285 42% 52%)" stroke={line} />}
      {p.mass === 'parasagittal' && <ellipse cx={180 + s * (12 + 20 * sz)} cy={46} rx={8 + 20 * sz} ry={8 + 20 * sz} fill="hsl(285 42% 52%)" stroke={line} />}
      {p.mass === 'cerebellum' && <ellipse cx={180 + s * 54} cy={200} rx={10 + 22 * sz} ry={8 + 9 * sz} fill="hsl(285 42% 52%)" stroke={line} />}
      {hurt('notch') && <path d={`M${stemX - s * 24} ${150 + dn}l${s * 9} 6l${-s * 8} 6Z`} fill={red} stroke="hsl(0 0% 98%)" strokeWidth={0.8} />}
      {dot('aca', 180 - s * 1, 78, 'anterior cerebral artery', s > 0 ? 170 : 190, 58, s > 0 ? 'end' : 'start', true)}
      {dot('iii', 180 + s * 25, 172, 'nerve III', s > 0 ? 356 : 4, 246, s > 0 ? 'end' : 'start')}
      {dot('pca', 180 + s * 31, 158, 'posterior cerebral artery', s > 0 ? 356 : 4, 266, s > 0 ? 'end' : 'start')}
      {hurt('notch') && <><path d={`M${stemX - s * 24} ${158 + dn}L${s > 0 ? 62 : 298} 250`} stroke="currentColor" strokeWidth={0.9} /><text x={s > 0 ? 4 : 356} y={262} textAnchor={s > 0 ? 'start' : 'end'} fontSize={10.5} fontWeight={700} fill="currentColor">notch, far peduncle</text></>}
      {hurt('duret') && <text x={212} y={204} fontSize={10.5} fontWeight={700} fill="hsl(20 30% 12%)">Duret</text>}
      {hurt('medulla') && <text x={210} y={272} fontSize={10.5} fontWeight={700} fill="currentColor">medulla pressed</text>}
      {hurt('scave') && <><path d="M190 168L236 254" stroke="hsl(20 30% 12%)" strokeWidth={0.9} /><text x={356} y={266} textAnchor="end" fontSize={10.5} fontWeight={700} fill="currentColor">vermis up, veins pressed</text></>}
      <g fontSize={10} fill="currentColor" className="text-muted-foreground"><text x={4} y={12}>falx and tentorium: dark red</text></g>
    </svg>
  );
}
const ZT = { flat: ['ok', 'Flat part of the curve', 'Spinal fluid and venous blood are leaving. Pressure barely moves. The person may feel well.'], bend: ['warn', 'The bend', 'The reserve is nearly used up. A cough or a few more milliliters now count.'], steep: ['stop', 'Steep part', 'No reserve. Every milliliter raises pressure sharply, brain moves, arteries are pressed.'] } as const;
function PressureTool() {
  const [g, setG] = useState<Growth>('bleed'); const [old, setOld] = useState(false); const [map, setMap] = useState(90); const c = useClock({ rate: 6, max: 110 }); const [used, setUsed] = useState(false); const ml = Math.round(used ? c.t : 42); const put = (v: number) => { setUsed(true); c.setRunning(false); c.setT(v); }; const r = reserveOf(g, old); const icp = pressure(ml, r), cpp = perfusion(map, icp), z = zone(icp); const k = k01((icp - 12) / 45), sq = k01(ml / r); const pts = Array.from({ length: 111 }, (_, i): [number, number] => [i, pressure(i, r)]); const ghost = Array.from({ length: 111 }, (_, i): [number, number] => [i, pressure(i, reserveOf(g === 'bleed' ? 'tumor' : 'bleed', old))]);
  const hurt = [icp > 30 && 'aca', icp > 38 && 'iii', icp > 48 && 'pca', icp > 62 && 'duret'].filter((v): v is string => !!v); const [tone, tt, tb] = ZT[z];
  return (
    <Frame id="pressure-curve" title="Fill the box" sub="Add volume and watch the pressure. A teaching model: pressure rises tenfold for each 25 mL once the reserve is gone. The size of the reserve is an assumption, not a measurement." src={['tr-icp', 'tr-csf']}>
      <Presets items={[{ l: 'Fast bleed', v: ['bleed', false, 42] as const }, { l: 'Slow tumor, same size', v: ['tumor', false, 42] as const }, { l: 'Bleed in a shrunken brain', v: ['bleed', true, 64] as const }, { l: 'Last milliliters', v: ['bleed', false, 50] as const }]} onPick={([a, b, v]) => { setG(a); setOld(b); put(v); }} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3"><Box p={{ side: 1, mass: g === 'bleed' ? 'convexity' : 'parasagittal', size: ml / 90, shift: k, cing: k01((icp - 16) / 20), uncus: k01((icp - 24) / 24), down: k01((icp - 50) / 30), tonsil: k01((icp - 60) / 30), squeeze: sq, hurt }} title={`Brain with ${ml} mL added, pressure ${Math.round(icp)}`} /><Slider label="Volume added" value={ml} min={0} max={110} unit=" mL" onChange={put} /><PlayBar c={{ ...c, setRunning: (v) => { if (!used || c.t >= 110) c.setT(0); setUsed(true); c.setRunning(v); }, reset: () => { setUsed(true); c.reset(); } }} label="Let it grow" /></div>
        <div className="min-w-0 space-y-3">
          <Plot h={210} x={[0, 110]} y={[0, 100]} xTicks={[0, 20, 40, 60, 80, 100]} yTicks={[0, 22, 50, 75, 100]} xLabel="Volume added, mL" yLabel="Pressure, mm Hg" title="Pressure against volume">{(sx, sy) => <><rect x={sx(0)} y={sy(100)} width={sx(110) - sx(0)} height={sy(22) - sy(100)} fill={hsl(0)} fillOpacity={0.08} /><line x1={sx(0)} x2={sx(110)} y1={sy(22)} y2={sy(22)} stroke={hsl(0)} strokeDasharray="4 3" /><path d={pathOf(ghost, sx, sy)} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeWidth={1.6} strokeDasharray="5 4" /><path d={pathOf(pts, sx, sy)} fill="none" stroke={hsl(355)} strokeWidth={2.8} /><circle cx={sx(ml)} cy={sy(icp)} r={6} fill={hsl(355)} stroke="currentColor" strokeWidth={1.5} /><text x={sx(3)} y={sy(22) - 5} fontSize={10.5} fill="currentColor">treat above 22</text></>}</Plot>
          <p className="text-xs text-muted-foreground">Dashed: the same brain with a {g === 'bleed' ? 'slow tumor' : 'fast bleed'}.</p>
          <div className="grid grid-cols-3 gap-2"><Stat label="Pressure" value={`${Math.round(icp)}`} tone={z === 'flat' ? 'ok' : z === 'bend' ? 'warn' : 'stop'} /><Stat label="Perfusion" value={`${Math.round(cpp)}`} tone={cpp >= 60 ? 'ok' : cpp >= 40 ? 'warn' : 'stop'} /><Stat label="5 mL more" value={`+${Math.round(pressure(ml + 5, r) - icp)}`} tone="ok" /></div>
          <div className="grid gap-2 sm:grid-cols-2"><Segmented value={g} onChange={setG} options={[{ v: 'bleed', l: 'Fast bleed' }, { v: 'tumor', l: 'Slow tumor' }]} /><Toggle label="Shrunken old brain" on={old} onChange={setOld} /></div>
          <Slider label="Mean arterial pressure" value={map} min={50} max={130} step={5} unit=" mm Hg" onChange={setMap} />
        </div></div>
      <div className="mt-3"><Verdict tone={tone} title={tt}>{tb} Perfusion is {map} minus {Math.round(icp)} = {Math.round(cpp)} mm Hg.{cpp < 40 && <> Blood flow fails: expect dead neurons in <Go id="hypoxic-brain">CA1, cortex and cerebellum</Go>.</>}{icp >= 100 && ' The model stops at 100.'}</Verdict></div>
    </Frame>
  );
}

/* ───────────── 6. herniation map ───────────── */
const SITES: Record<Site, string> = { convexity: 'Clot over one hemisphere', temporal: 'Temporal tumor', parasagittal: 'Mass beside the falx', swelling: 'Both sides swollen', cerebellum: 'Mass in the cerebellum' };
const HER: Record<Hernia, { l: string; edge: string; moves: string; hit: string[]; rows: [string, string][]; sign: string }> = {
  subfalcine: { l: 'Subfalcine', edge: 'Free edge of the falx', moves: 'Cingulate gyrus', hit: ['aca'], rows: [['Pressed', 'Anterior cerebral artery'], ['Infarct', 'Medial frontal cortex'], ['Ventricles', 'Near one flat, far one can widen']], sign: 'Weak leg on the other side' },
  uncal: { l: 'Uncal', edge: 'Edge of the tentorium', moves: 'Uncus of the temporal lobe', hit: ['iii', 'pca', 'notch'], rows: [['Pressed', 'Nerve III, posterior cerebral artery, midbrain'], ['Infarct', 'Medial occipital lobe, same side'], ['Far side', 'Notch in the peduncle (Kernohan)']], sign: 'Wide pupil on the side of the mass' },
  central: { l: 'Central', edge: 'Opening of the tentorium', moves: 'Diencephalon and both temporal lobes', hit: ['duret'], rows: [['Pressed', 'Midbrain, from above'], ['Bleeds', 'Duret: front and middle of the upper brainstem'], ['Pupils', 'Small, later fixed in mid position']], sign: 'Falling alertness with both sides affected' },
  upward: { l: 'Upward', edge: 'Opening of the tentorium, from below', moves: 'Vermis of the cerebellum', hit: ['scave'], rows: [['Pressed', 'Back of the third ventricle, deep veins'], ['Artery', 'Superior cerebellar arteries'], ['Setting', 'Posterior fossa mass, ventricles drained from above']], sign: 'Upgaze lost' },
  tonsillar: { l: 'Tonsillar', edge: 'Foramen magnum', moves: 'Cerebellar tonsils', hit: ['medulla'], rows: [['Pressed', 'Medulla'], ['Gross proof', 'Soft or bleeding tonsils, crumbs in the spinal canal'], ['Not proof', 'A shallow groove on a firm tonsil']], sign: 'Breathing stops' },
};
const HK = Object.keys(HER) as Hernia[];
const pushOf = (site: Site, h: Hernia, t: number, s: 1 | -1): Push => ({ side: s, mass: site === 'swelling' ? 'none' : site, size: 0.35 + 0.6 * t, squeeze: t, shift: site === 'convexity' || site === 'temporal' || (site === 'parasagittal') ? 0.9 * t * (site === 'convexity' ? 1 : 0.5) : 0, cing: h === 'subfalcine' || site === 'convexity' ? t : 0, uncus: h === 'uncal' ? t : 0, down: h === 'central' ? t : 0, tonsil: h === 'tonsillar' ? t : 0, up: h === 'upward' ? t : 0, hurt: t > 0.55 ? HER[h].hit : [] });
const CLUE: [string, Hernia][] = [['The occipital lobe holds a bleeding infarct on its medial side, and the pupil on that side was wide.', 'uncal'], ['The cingulate gyrus bears a groove. The medial frontal cortex is soft and red.', 'subfalcine'], ['Both tonsils are soft and bleeding. Crumbs of cerebellum lie in the spinal canal.', 'tonsillar'], ['Streaks of blood stand in the midline of the midbrain and upper pons. Both hemispheres are swollen and the midline is straight.', 'central'], ['The vermis is molded into a dome through the tentorium. The superior cerebellar artery fields are pale and soft.', 'upward'], ['One peduncle has a notch. Arm and leg were weak on the side of the clot.', 'uncal'], ['A girl with a fourth ventricle tumor stopped breathing. The medulla is flat.', 'tonsillar'], ['After a ventricular drain, a boy with a cerebellar cyst lost upgaze and became drowsy.', 'upward']];
function HerniaTool() {
  const [site, setSite] = useState<Site>('convexity'); const [h, setH] = useState<Hernia>('uncal'); const [s, setS] = useState<'l' | 'r'>('r'); const c = useClock({ rate: 0.22, max: 1, start: false }); const [touched, setTouched] = useState(false); const t = touched || c.running || c.t > 0 ? c.t : 0.85; const now = PATHS[site].includes(h) ? h : PATHS[site][0]; const H = HER[now]; const q = useQuiz<Hernia>(1); const cl = CLUE[(q.seed * 5) % CLUE.length];
  return (
    <Frame id="hernia-map" title="What slides, and what it crushes" sub="Choose where the mass sits. Push. Dura and bone stay, brain moves, and the edge does the damage." src={['tr-msdt', 'tr-msd', 'tr-kern', 'tr-duret']}>
      <div className="mb-2 flex flex-wrap gap-1.5">{(Object.keys(SITES) as Site[]).map((v) => <Chip key={v} on={site === v} onClick={() => { setSite(v); setH(PATHS[v][0]); }}>{SITES[v]}</Chip>)}</div>
      <div className="mb-3 flex flex-wrap items-center gap-1.5 text-sm"><span className="text-muted-foreground">Ways out:</span>{PATHS[site].map((v) => <Chip key={v} on={now === v} onClick={() => setH(v)}>{HER[v].l}</Chip>)}</div>
      <div className="grid gap-4 md:grid-cols-2"><div className="min-w-0 space-y-3"><Box p={pushOf(site, now, t, s === 'r' ? 1 : -1)} title={`${H.l} herniation from ${SITES[site].toLowerCase()}`} /><Slider label="Push" value={Math.round(t * 100)} min={0} max={100} step={5} unit="%" onChange={(v) => { setTouched(true); c.setRunning(false); c.setT(v / 100); }} /><div className="flex flex-wrap items-center gap-2"><PlayBar c={{ ...c, setRunning: (v) => { setTouched(true); if (c.t >= 1) c.setT(0); c.setRunning(v); }, reset: () => { setTouched(true); c.reset(); } }} label="Push" /><Segmented value={s} onChange={setS} options={[{ v: 'l', l: 'Mass left' }, { v: 'r', l: 'Mass right' }]} /></div></div>
        <div className="space-y-3"><Rows rows={[['Moves', H.moves], ['Hard edge', H.edge], ...H.rows]} /><Verdict tone="info" title={`Sign: ${H.sign.toLowerCase()}.`}>{now === 'uncal' ? 'A peduncle pressed by the uncus weakens the other side. A notch in the far peduncle weakens the SAME side as the mass. Trust the pupil.' : now === 'central' ? 'Duret bleeds come second. Do not report them as the cause.' : now === 'tonsillar' ? 'Look for tissue death. A groove alone is not enough.' : now === 'upward' ? 'Rare. Think of it when a posterior fossa mass is drained from above.' : 'Often the first to form, and the partner of uncal herniation.'}</Verdict></div></div>
      <div className="mt-4 space-y-2 rounded-xl border p-3"><p className="text-sm">{cl[0]}</p><Guess q={q} right={cl[1]} ask="Which herniation?" options={HK.map((v) => ({ v, l: HER[v].l }))} />{q.guess && <Verdict tone={q.guess === cl[1] ? 'ok' : 'warn'} title={`${HER[cl[1]].l}: ${HER[cl[1]].moves.toLowerCase()} against the ${HER[cl[1]].edge.toLowerCase()}.`}>{HER[cl[1]].rows.map(([a, b]) => `${a}: ${b}.`).join(' ')}</Verdict>}<Next onClick={q.next}>Next brain</Next></div>
    </Frame>
  );
}

/* ───────────── 7. edema types ───────────── */
const ED: Record<EdemaKind, { l: string; where: string; why: string; seen: string; gate: string }> = {
  vaso: { l: 'Vasogenic', where: 'Between the fibers, white matter', gate: 'Barrier: open', why: 'The vessel leaks plasma. White matter opens easily, so fluid runs along its fibers.', seen: 'Tumor, abscess, contusion, late infarct' },
  cyto: { l: 'Cytotoxic', where: 'Inside cells, gray matter first', gate: 'Barrier: closed', why: 'Pumps without energy let sodium in, and water follows. Astrocytes swell first.', seen: 'Early infarct, cardiac arrest' },
  inter: { l: 'Interstitial', where: 'Rim of white matter round a ventricle', gate: 'Lining: stretched and torn', why: 'Spinal fluid under pressure seeps through the ependyma.', seen: 'Hydrocephalus' },
};
const EK = Object.keys(ED) as EdemaKind[];
function Cells3({ k, a }: { k: EdemaKind; a: number }) {
  const R = rng(9); const n = Math.round(46 * a); const inCell = (x: number, y: number) => ((x - 196) / 40) ** 2 + ((y - 100) / 34) ** 2 < 1; const pts: [number, number][] = [];
  for (let i = 0; i < 900 && pts.length < n; i++) { const x = 66 + R() * 228, y = 16 + R() * 168; if (k === 'cyto') { if (((x - 196) / (26 + 12 * a)) ** 2 + ((y - 100) / (22 + 10 * a)) ** 2 < 0.85) pts.push([x, y]); } else if (k === 'vaso' ? !inCell(x, y) && x < 90 + 190 * a : !inCell(x, y) && x > 282 - 120 * a) pts.push([x, y]); }
  const gap = k === 'cyto' ? 0 : 7 * a; const sw = k === 'cyto' ? a : 0;
  return (
    <svg viewBox="0 0 360 200" className="h-auto w-full" role="img" aria-label={`${ED[k].l} edema, where the water is`}>
      <title>{`${ED[k].l} edema, where the water is`}</title>
      <rect width={360} height={200} rx={8} fill="hsl(345 40% 88%)" />
      {[-3, -2, -1, 0, 1, 2, 3].map((i) => <path key={i} d={`M64 ${100 + i * (22 + gap)}C140 ${94 + i * (22 + gap)} 220 ${106 + i * (22 + gap)} 300 ${100 + i * (22 + gap)}`} fill="none" stroke="hsl(40 50% 62%)" strokeWidth={6} strokeOpacity={Math.abs(i * (22 + gap)) > 92 ? 0 : 1} />)}
      <path d="M0 0H44V200H0Z" fill="hsl(0 65% 60%)" />{[0, 1, 2, 3].map((i) => { const y = i * 50 + (k === 'vaso' ? 2 + 4 * a : 0.5); const hh = 50 - 2 * (k === 'vaso' ? 2 + 4 * a : 0.5); return <rect key={i} x={44} y={y} width={12} height={hh} rx={4} fill="hsl(280 30% 60%)" stroke={line} />; })}
      <path d="M316 0H360V200H316Z" fill={wet} />{[0, 1, 2, 3, 4, 5].map((i) => { const o = k === 'inter' ? 5 * a : 0; return <rect key={i} x={304 + o * 0.6} y={i * 33.4 + 1 + o} width={12 - o * 0.6} height={31 - 2 * o} rx={3} fill="hsl(255 30% 64%)" stroke={line} />; })}
      <g stroke="hsl(255 35% 48%)" strokeWidth={3.5 + 4 * sw} strokeLinecap="round">{[[-34, -26], [36, -24], [-36, 22], [34, 28], [0, -38]].map(([x, y]) => <path key={`${x}${y}`} d={`M196 100L${196 + x * (1.25 + 0.2 * sw)} ${100 + y * (1.25 + 0.2 * sw)}`} />)}</g>
      <ellipse cx={196} cy={100} rx={26 + 12 * sw} ry={22 + 10 * sw} fill={sw > 0.3 ? 'hsl(215 50% 90%)' : 'hsl(300 28% 78%)'} stroke={line} /><circle cx={196} cy={100} r={9} fill="hsl(255 40% 45%)" />
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} fill="hsl(210 90% 48%)" stroke="hsl(0 0% 98%)" strokeWidth={0.7} />)}
      <g fontSize={11} fontWeight={700} fill="hsl(20 30% 12%)"><text x={6} y={194}>blood</text><text x={320} y={194}>CSF</text><text x={196} y={151 + 8 * sw} textAnchor="middle">astrocyte</text><text x={100} y={14}>white matter fibers</text></g>
    </svg>
  );
}
const EDT: Record<EdemaKind, string> = { vaso: 'edema-white', cyto: 'tr-edema-cyto', inter: 'tr-edema-inter' };
function EdemaTool() {
  const [k, setK] = useState<EdemaKind>('vaso'); const [a, setA] = useState(70); const [quiz, setQuiz] = useState(false); const q = useQuiz<EdemaKind>(4); const R = rng(q.seed * 23 + 3); R(); const t = pick(R, EK); const now = quiz ? t : k; const show = !quiz || !!q.guess;
  return (
    <Frame id="edema-types" title="Where is the water?" sub="Three kinds of edema, drawn as cells and as a slide. Blue dots are extra water." src={['tr-edema', 'tr-histo']}>
      <div className="mb-3 flex flex-wrap gap-1.5">{EK.map((v) => <Chip key={v} on={!quiz && k === v} onClick={() => { setQuiz(false); setK(v); }}>{ED[v].l}</Chip>)}<Chip on={quiz} onClick={() => setQuiz(true)}>Quiz me</Chip></div>
      <div className="grid gap-4 md:grid-cols-2"><div className="space-y-3"><Slide tissue={quiz ? `tr-eq-${t}` : EDT[now]} make={quiz ? edemaMake(t) : undefined} seed={quiz ? q.seed : 1} pins={show && !quiz} title={show ? `${ED[now].l} edema, H&E` : 'Swollen tissue, H&E'} />{quiz && <><Guess q={q} right={t} ask="Which edema?" options={EK.map((v) => ({ v, l: ED[v].l }))} /><Next onClick={q.next}>Next slide</Next></>}</div>
        {show ? <div className="space-y-3"><Cells3 k={now} a={a / 100} /><Slider label="Amount of water" value={a} min={0} max={100} step={5} unit="%" onChange={setA} /><Rows rows={[['Water', ED[now].where], ['Gate', ED[now].gate], ['Seen in', ED[now].seen]]} /><Verdict tone={quiz && q.guess !== t ? 'warn' : 'info'} title={ED[now].l}>{ED[now].why}</Verdict></div> : <p className="text-sm text-muted-foreground">Ask: are the cells big, are the fibers apart, or is there a ventricle at the edge?</p>}</div>
    </Frame>
  );
}

/* ───────────── 8. who dies first ───────────── */
const WHO: { c: Cells; l: string; hue: number }[] = [{ c: 'ca1', l: 'Hippocampus (CA1)', hue: 262 }, { c: 'cortex', l: 'Cortex', hue: 340 }, { c: 'purkinje', l: 'Cerebellum (Purkinje)', hue: 200 }, { c: 'ganglia', l: 'Basal ganglia', hue: 30 }, { c: 'stem', l: 'Brainstem', hue: 150 }];
const q5 = (v: number) => Math.round(v * 20) / 20;
const Loss = ({ p, dead, day, l, seed }: { p: Place; dead: number; day: number; l: string; seed: number }) => { const ph = phase(day); const d = ph === 'early' ? 0 : q5(dead); const f = ph === 'gone' ? 'gone' : 'red'; const mk = useMemo(() => lossMake(p, d, f), [p, d, f]); return <Pic label={l}><Slide tissue={`tr-lo-${p}-${d}-${f}`} make={mk} seed={seed} view={MID} title={`${l}, H&E`} bar={false} /></Pic>; };
function DeathTool() {
  const [min, setMin] = useState(18); const [day, setDay] = useState(4); const ph = phase(day); const rows = WHO.map((w) => { const g = grade(w.c, min), full = shareOf(g); return { ...w, g, full, now: ph === 'early' ? 0 : full * shown(w.c, day) }; }); const by = (c: Cells) => rows.find((r) => r.c === c)!; const mk = (c: Cells, hue = 300): RegionMark => ({ hue, amount: Math.min(1, by(c).now * 1.5) });
  const marks = { hippocampus: mk('ca1'), frontal: mk('cortex'), parietal: mk('cortex'), temporal: mk('cortex'), insula: mk('cortex'), cingulate: mk('cortex'), entorhinal: mk('cortex'), putamen: mk('ganglia'), caudate: mk('ganglia'), pallidum: mk('ganglia'), midbrain: mk('stem') }; const mid = { frontal: mk('cortex'), parietal: mk('cortex'), occipital: mk('cortex'), cingulate: mk('cortex'), cerebellum: mk('purkinje'), midbrain: mk('stem'), pons: mk('stem'), medulla: mk('stem') };
  return (
    <Frame id="who-dies-first" title="Who dies first, and when it shows" sub="Set the minutes without circulation and the days lived after. Averages from 319 autopsies after cardiac arrest; single people vary widely. How fast the change shows is a model." src={['tr-send', 'tr-horn', 'tr-petito', 'tr-histo']}>
      <Presets items={[{ l: 'Died after 2 hours', v: [18, 0] }, { l: 'Day 1', v: [18, 1] }, { l: 'Day 7', v: [18, 7] }, { l: 'Short arrest, day 7', v: [1, 7] }, { l: '2 weeks', v: [25, 14] }]} onPick={([a, b]) => { setMin(a); setDay(b); }} />
      <div className="mb-3 grid gap-3 sm:grid-cols-2"><Slider label="Minutes until the heart beat again" value={min} min={1} max={30} unit=" min" onChange={setMin} /><Slider label="Days lived afterwards" value={day} min={0} max={14} step={0.5} unit=" days" onChange={setDay} hint={day === 0 ? 'Zero stands for a few hours.' : undefined} /></div>
      <div className="grid grid-cols-3 gap-2"><Loss p="ca1" dead={by('ca1').now} day={day} l="Hippocampus CA1" seed={3} /><Loss p="cortex" dead={by('cortex').now} day={day} l="Cortex" seed={3} /><Loss p="purkinje" dead={by('purkinje').now} day={day} l="Cerebellum" seed={3} /></div>
      <div className="mt-3 grid gap-4 md:grid-cols-2"><div className="grid grid-cols-2 gap-2"><Pic label="Cut ear to ear"><BrainMap marks={marks} title="Dead neurons by region, coronal" /></Pic><Pic label="Split down the middle"><BrainMap view="midline" marks={mid} title="Dead neurons by region, midline" /></Pic></div>
        <svg viewBox="0 0 360 176" className="h-auto w-full" role="img" aria-label="Share of neurons dead, by region"><title>Share of neurons dead, by region</title>
          {rows.map((r, i) => { const y = 14 + i * 31; const w = 340; return <g key={r.c}><text x={8} y={y} fontSize={11} fill="currentColor">{r.l}</text><text x={352} y={y} fontSize={11} textAnchor="end" fontWeight={700} fill="currentColor">{`${Math.round(r.now * 100)} of ${Math.round(r.full * 100)} in 100`}</text><rect x={8} y={y + 4} width={w} height={10} rx={5} fill="currentColor" fillOpacity={0.1} /><rect x={8} y={y + 4} width={w * r.full} height={10} rx={5} fill={hsl(r.hue)} fillOpacity={0.3} /><rect x={8} y={y + 4} width={Math.max(0.1, w * r.now)} height={10} rx={5} fill={hsl(r.hue)} /></g>; })}
          <text x={8} y={172} fontSize={10.5} fill="currentColor" className="text-muted-foreground">solid: visible today. pale: will show later</text></svg></div>
      <div className="mt-3"><Verdict tone={ph === 'early' ? 'warn' : 'info'} title={ph === 'early' ? 'Too early: the slides look normal' : ph === 'red' ? (day < 3 ? 'Cortex shows it, CA1 lags behind' : 'Red neurons in the vulnerable sites') : 'Dead neurons are cleared: count the gaps'}>{ph === 'early' ? 'Red neurons are few before about 6 hours. Write the survival time, and that early damage cannot be excluded.' : ph === 'red' ? (day < 3 ? 'CA1 neurons die over about 7 days. A mild CA1 now does not mean a good outcome.' : 'Pink, shrunken, no nucleolus. Glia and vessels stay alive, so this is selective necrosis, not an infarct.') : 'After 7 to 9 days the dead cells are gone. Rod microglia and plump astrocytes mark the place.'} Brainstem is the toughest, so breathing can outlive the cortex.</Verdict></div>
    </Frame>
  );
}

/* ───────────── 9. oxygen or sugar ───────────── */
const IN: Record<Insult, { l: string; why: string }> = { oxygen: { l: 'Arrest: low flow and oxygen', why: 'CA1 and Purkinje cells are dead, the dentate gyrus lives.' }, sugar: { l: 'Low blood sugar', why: 'The dentate gyrus is dead, and every Purkinje cell lives.' }, seizure: { l: 'Status epilepticus', why: 'CA3 is hit as well as CA1, while the dentate gyrus lives and Purkinje loss is partial.' } };
const WHAT: Record<Insult, string> = { oxygen: 'cardiac arrest, circulation back after 15 minutes', sugar: 'found unconscious, glucose could not be measured at first', seizure: 'seizures for 9 hours' };
const duel = (seed: number) => { const R = rng(seed * 37 + 19); R(); const k = pick(R, ['oxygen', 'sugar', 'seizure'] as const); const j = (v: number) => (v < 0.05 ? v : Math.min(0.95, Math.max(0.05, v + (R() - 0.5) * 0.16))); const p = PATTERN[k]; return { k, ca1: q5(j(p.ca1)), ca3: q5(j(p.ca3)), dg: q5(j(p.dentate)), pk: q5(j(p.purkinje)), age: 6 + Math.floor(R() * 70), day: 2 + Math.floor(R() * 5) }; };
function DuelTool() {
  const q = useQuiz<Insult>(3); const x = duel(q.seed); const show = !!q.guess; const cells: [string, Place, number, string][] = [['CA1', 'ca1', x.ca1, 'Hippocampus CA1'], ['CA3', 'ca1', x.ca3, 'Hippocampus CA3'], ['Dentate', 'dentate', x.dg, 'Dentate gyrus'], ['Purkinje', 'purkinje', x.pk, 'Cerebellum']];
  return (
    <Frame id="oxygen-or-sugar" title="Oxygen, sugar or seizures?" sub="Generated brains, no history given. Look for red neurons in four places and name the insult." src={['tr-auer', 'tr-rat', 'tr-status', 'tr-histo']}>
      <p className="mb-2 text-sm">Person of {x.age}. Died {x.day} days after being found in coma.</p>
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">{cells.map(([n, p, d, l], i) => <Loss key={n} p={p} dead={d} day={x.day} l={show ? `${l}: ${Math.round(d * 100)} in 100 dead` : l} seed={q.seed * 3 + i} />)}</div>
      <div className="mt-3 space-y-2"><Guess q={q} right={x.k} ask="Which insult?" options={(Object.keys(IN) as Insult[]).map((v) => ({ v, l: IN[v].l }))} /><Next onClick={q.next} /></div>
      {show ? <div className="mt-3 space-y-3"><Verdict tone={q.guess === x.k ? 'ok' : 'warn'} title={`${IN[x.k].l}. The record: ${WHAT[x.k]}.`}>{IN[x.k].why}{x.k === 'sugar' ? ' Neurons die only once the EEG is flat, at glucose below about 18 mg/dL.' : x.k === 'seizure' ? ' The seizure pattern rests on five brains and overlaps with arrest. The record must agree.' : ' Delayed CA1 death can hide this in the first days.'}</Verdict>
        <div className="overflow-x-auto"><table className="w-full min-w-[280px] text-sm"><thead><tr className="text-left text-muted-foreground"><th className="py-1 font-medium">Site</th><th className="font-medium">Arrest</th><th className="font-medium">Sugar</th><th className="font-medium">Seizures</th></tr></thead><tbody>{([['CA1', 'ca1'], ['CA3', 'ca3'], ['Dentate gyrus', 'dentate'], ['Purkinje cells', 'purkinje'], ['Upper cortex', 'cortexTop'], ['Deep cortex', 'cortexDeep']] as const).map(([l, key]) => <tr key={l} className="border-t"><td className="py-1">{l}</td>{(['oxygen', 'sugar', 'seizure'] as const).map((k) => { const v = PATTERN[k][key]; return <td key={k} className={k === x.k ? 'font-semibold' : ''}>{v < 0.06 ? 'spared' : v < 0.2 ? 'little' : v < 0.45 ? 'some' : 'heavy'}</td>; })}</tr>)}</tbody></table></div><p className="text-xs text-muted-foreground">Amounts are a teaching model of the published patterns.</p></div>
        : <p className="mt-2 text-xs text-muted-foreground">Start with the dentate gyrus and the Purkinje row. Two places settle most cases.</p>}
    </Frame>
  );
}

/* ───────────── 10. laminar necrosis ───────────── */
const LAY: [string, number, number][] = [['1', 24, 70], ['2', 70, 125], ['3', 125, 285], ['4', 285, 325], ['5', 325, 445], ['6', 445, 535]];
function LaminarTool() {
  const [s, setS] = useState(60); const [hit, setHit] = useState<{ x: number; y: number; ok: boolean } | null>(null); const k = s / 100; const key = `tr-lam-${s}`; const make = useMemo(() => laminarMake(k), [k]);
  const rows = useMemo(() => { const n = (K: string, m: ReturnType<typeof laminarMake>) => { const f = field(K, 2, m); return LAY.map(([, a, z]) => f.cells.filter((c) => /neuron/i.test(c.k.name) && c.y >= a && c.y < z).length); }; const base = n('tr-lam-0', laminarMake(0)), now = n(key, make); return LAY.map(([l], i) => ({ l, left: base[i] > 2 ? Math.min(1, now[i] / base[i]) : 1, none: base[i] <= 2 })); }, [key, make]);
  const tap = (h: Hit) => { const near = field(key, 2, make).cells.filter((c) => c.k.name === 'foamy macrophage' && Math.hypot(c.x - h.x, c.y - h.y) < 40).length; setHit({ x: h.x, y: h.y, ok: near >= 3 }); };
  const worst = rows.filter((r) => !r.none && r.left < 0.35).map((r) => r.l);
  return (
    <Frame id="laminar" title="Bands in the cortex" sub="Raise the severity and watch layers go. Then tap a dead band on the slide. Counts come from this generated slide." src={['tr-histo', 'tr-arrest']}>
      <Presets items={[{ l: 'Mild', v: 15 }, { l: 'Layer 3', v: 35 }, { l: 'Layers 3 and 5', v: 65 }, { l: 'Almost all', v: 100 }]} onPick={(v) => { setS(v); setHit(null); }} />
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]"><Lens tissue={key} make={make} seed={2} stains={['he', 'neun', 'cd68', 'gfap', 'nissl']} title="Cortex from pia to white matter" onPick={tap} marks={hit ? [{ x: hit.x, y: hit.y, r: 34, hue: hit.ok ? 150 : 0, label: hit.ok ? 'dead band' : 'alive' }] : []} />
        <div className="space-y-3"><Slider label="Severity" value={s} min={0} max={100} step={5} unit="%" onChange={(v) => { setS(v); setHit(null); }} />
          <svg viewBox="0 0 360 190" className="h-auto w-full" role="img" aria-label="Neurons left in each layer"><title>Neurons left in each layer</title>{rows.map((r, i) => <g key={r.l}><text x={4} y={20 + i * 30} fontSize={11.5} fill="currentColor">{`Layer ${r.l}`}</text><rect x={62} y={9 + i * 30} width={220} height={15} rx={4} fill="currentColor" fillOpacity={0.1} /><rect x={62} y={9 + i * 30} width={r.none ? 0.1 : Math.max(0.1, 220 * r.left)} height={15} rx={4} fill={hsl(r.left < 0.35 ? 0 : 262)} /><text x={356} y={20 + i * 30} fontSize={11} textAnchor="end" fill="currentColor">{r.none ? 'few' : `${Math.round(r.left * 100)}%`}</text></g>)}</svg>
          {hit && <Verdict tone={hit.ok ? 'ok' : 'warn'} title={hit.ok ? 'Yes: this is the dead band.' : 'Not here.'}>{hit.ok ? 'Foamy macrophages, no neurons, loose ground.' : s < 15 ? 'At this severity no band has formed. Raise it.' : 'Look for the pale stripe full of foamy cells. CD68 makes it easy.'}</Verdict>}</div></div>
      <div className="mt-3"><Verdict tone="info" title={worst.length ? `Layer${worst.length > 1 ? 's' : ''} ${worst.join(', ')} nearly empty` : 'No layer is lost yet'}>The larger pyramidal neurons of layers 3 and 5 are the most vulnerable and go first. Layers 2 and 4 last longer. By eye it is a pale or yellow line in the ribbon, deepest in the sulci. An infarct takes every layer and the white matter below it: see <Go id="infarct">infarct</Go>.</Verdict></div>
    </Frame>
  );
}

/* ───────────── 11. the depth of the sulcus ───────────── */
type Su = 'cte' | 'ad' | 'artag' | 'clean'; const SU: Record<Su, string> = { cte: 'CTE lesion', ad: 'Alzheimer tangles', artag: 'ARTAG (aging)', clean: 'No tau lesion' };
const CHECK: { l: string; yes: Su[] }[] = [{ l: 'Tau in neurons', yes: ['cte', 'ad'] }, { l: 'Crowded round a small vessel', yes: ['cte', 'artag'] }, { l: 'Strongest at the depth', yes: ['cte', 'artag'] }, { l: 'In deep layers, not only under the pia', yes: ['cte', 'ad'] }];
const suCase = (seed: number) => { const R = rng(seed * 101 + 23); R(); R(); R(); const u = R(); const a: Su = u < 0.36 ? 'cte' : u < 0.6 ? 'ad' : u < 0.88 ? 'artag' : 'clean'; const k: SulcusKind = a === 'artag' && R() < 0.5 ? 'subpial' : a; const age = a === 'ad' ? 70 + Math.floor(R() * 20) : a === 'artag' ? 64 + Math.floor(R() * 26) : 24 + Math.floor(R() * 55); return { a, k, age, job: pick(R, ['played football for 12 years', 'boxed in youth', 'no known head impacts', 'exposure not recorded', 'played rugby for 9 years']) }; };
function SulcusTool() {
  const q = useQuiz<Su>(6); const x = suCase(q.seed); const show = !!q.guess; const [on, setOn] = useState<string[]>([]); const key = `tr-su-${x.k}`; const make = useMemo(() => sulcusMake(x.k), [x.k]); const pins = show ? field(key, q.seed, make).pins.slice(1, 3).map((p) => ({ x: p.x, y: p.y, r: p.r, label: p.label, hue: 220 })) : [];
  const why: Record<Su, string> = { cte: 'Neurons, round a vessel, at the depth, in deep layers: all four. One such spot makes the diagnosis. Now count the ten places for low or high.', ad: 'Tangles and threads run evenly from depth to crest, no vessel in the middle, and the amyloid stain shows plaques. Stage it with A, B and C.', artag: x.k === 'subpial' ? 'Thorn-shaped astrocytes line up under the pia. 4-repeat tau is positive, 3-repeat negative. Neurons are clean. Not CTE, and not a step toward it.' : 'Astrocytes under the pia and even round a vessel, but not one tangle in a neuron. This is the trap: the place fits, the cell does not.', clean: 'No p-tau. One clean sulcus does not exclude CTE: if suspicion is high, take 4 to 8 more.' };
  return (
    <Frame id="sulcus-depth" title="What sits at the bottom of the sulcus?" sub="Generated p-tau slides. Zoom in and ask four things before you name it. Switch stains: 3-repeat, 4-repeat, amyloid." src={['tr-ninds', 'tr-neuronal', 'tr-artag', 'tr-iso']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]"><Lens key={q.seed} tissue={key} make={make} seed={q.seed} stains={['tau', 'tau3', 'tau4', 'abeta', 'gfap', 'he']} title="Cortex at the depth of a sulcus" marks={pins} labels={show} />
        <div className="space-y-3"><p className="text-sm">Donor of {x.age}, {x.job}.</p>
          <div className="space-y-1.5"><p className="text-sm font-medium">What do you see?</p>{CHECK.map((c) => { const yes = c.yes.includes(x.a); const mine = on.includes(c.l); return <button key={c.l} type="button" aria-pressed={mine} disabled={show} onClick={() => setOn((o) => (mine ? o.filter((v) => v !== c.l) : [...o, c.l]))} className={cn('flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-left text-sm transition', mine ? 'border-primary bg-primary/10' : 'hover:bg-muted')}><span>{mine ? '☑ ' : '☐ '}{c.l}</span>{show && <span className={cn('shrink-0 text-xs font-semibold', mine === yes ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300')}>{yes ? 'yes' : 'no'}{mine === yes ? ' ✓' : ', missed'}</span>}</button>; })}</div>
          <Guess q={q} right={x.a} ask="Diagnosis?" options={(Object.keys(SU) as Su[]).map((v) => ({ v, l: SU[v] }))} /><Next onClick={() => { q.next(); setOn([]); }}>Next sulcus</Next></div></div>
      {show && <div className="mt-3"><Verdict tone={q.guess === x.a ? 'ok' : 'warn'} title={SU[x.a]}>{why[x.a]}{x.a === 'ad' && <> See <Go id="alzheimer">Alzheimer change</Go>.</>}</Verdict></div>}
    </Frame>
  );
}

/* ───────────── 12. low or high ───────────── */
const PT: Record<Point, { l: string; map?: string }> = { bank: { l: 'Bank of the sulcus' }, crest: { l: 'Crest of the gyrus' }, superficial: { l: 'Superficial layers' }, ca1: { l: 'CA1', map: 'hippocampus' }, ca4: { l: 'CA4', map: 'hippocampus' }, entorhinal: { l: 'Entorhinal cortex', map: 'entorhinal' }, amygdala: { l: 'Amygdala', map: 'amygdala' }, thalamus: { l: 'Thalamus', map: 'thalamus' }, mammillary: { l: 'Mammillary body', map: 'hypothalamus' }, dentate: { l: 'Dentate nucleus (cerebellum)' } };
type Lv = 'none' | 'low' | 'high'; const LV: Record<Lv, string> = { none: 'No CTE', low: 'CTE, low', high: 'CTE, high' };
const donor = (seed: number) => { const R = rng(seed * 43 + 29); R(); const lesion = R() > 0.25; const n = Math.floor(R() * 10); const on = [...CTE_POINTS].map((p) => [p, R()] as const).sort((a, b) => a[1] - b[1]).slice(0, n).map(([p]) => p as string); return { lesion, on }; };
/** two gyri and the sulcus between, with the four cortical places */
function Fold({ on, lesion }: { on: string[]; lesion: boolean }) {
  const d = 'M4 70C10 34 40 24 92 24C140 24 160 40 162 74L166 168C167 184 193 184 194 168L198 74C200 40 220 24 268 24C320 24 350 34 356 70'; const t = 'hsl(25 75% 38%)';
  const spots = (p: [number, number][], r = 3) => p.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={t} />);
  return (
    <svg viewBox="0 0 360 236" className="h-auto w-full" role="img" aria-label="Where tau sits in the fold"><title>Where tau sits in the fold</title>
      <path d={`${d}V236H4Z`} fill={white} /><path d={d} fill="none" stroke={gray} strokeWidth={46} strokeLinejoin="round" opacity={0.75} /><path d={`${d}L356 -30H4Z`} fill="hsl(var(--card))" /><path d={d} fill="none" stroke={line} strokeWidth={1.6} />
      {lesion && <><circle cx={180} cy={196} r={13} fill="none" stroke={t} strokeWidth={6} strokeDasharray="4 2.5" /><circle cx={180} cy={196} r={5} fill={blood} /></>}
      {on.includes('bank') && spots([[152, 96], [153, 112], [155, 128], [156, 144], [208, 96], [207, 112], [205, 128], [204, 144]])}
      {on.includes('crest') && spots([[70, 40], [84, 38], [98, 40], [112, 39], [248, 39], [262, 38], [276, 40], [290, 41]])}
      {on.includes('superficial') && spots([[30, 42], [44, 34], [58, 31], [126, 33], [140, 40], [220, 40], [234, 33], [302, 33], [318, 37], [332, 46]], 2.2)}
      <g fontSize={11} fill="currentColor"><text x={92} y={16} textAnchor="middle">crest</text><text x={180} y={60} textAnchor="middle" fontSize={10.5}>sulcus</text></g><g fontSize={11} fontWeight={700} fill="hsl(20 30% 12%)"><text x={92} y={116} textAnchor="middle">bank</text><path d="M108 112H142" stroke="hsl(20 30% 12%)" strokeWidth={0.9} /><text x={222} y={222}>{lesion ? 'defining lesion, depth' : 'depth: clean'}</text></g>
    </svg>
  );
}
function StageTool() {
  const [quiz, setQuiz] = useState(true); const [lesion, setLesion] = useState(true); const [on, setOn] = useState<string[]>(['superficial', 'bank', 'entorhinal']); const q = useQuiz<Lv>(6); const x = donor(q.seed); const L = quiz ? x.lesion : lesion, O = quiz ? x.on : on; const r = cteStage(L, O); const show = !quiz || !!q.guess; const marks: Record<string, RegionMark> = {}; O.forEach((p) => { const m = PT[p as Point]?.map; if (m) marks[m] = { hue: 25, amount: marks[m] ? 1 : 0.7 }; });
  return (
    <Frame id="cte-stage" title="Low or high? Ten places, one point each" sub="First find the defining lesion. Only then count. Five or more points is high." src={['tr-ninds']}>
      <div className="mb-3"><Segmented<'q' | 'b'> value={quiz ? 'q' : 'b'} onChange={(v) => setQuiz(v === 'q')} options={[{ v: 'q', l: 'Grade a donor' }, { v: 'b', l: 'Build one' }]} /></div>
      <div className="grid gap-4 md:grid-cols-2"><div className="space-y-2"><Fold on={O} lesion={L} /><BrainMap marks={marks} title="Tau outside the neocortical fold" /></div>
        <div className="space-y-3">{!quiz && <Toggle label="Defining lesion present" on={lesion} onChange={setLesion} hint="Neuronal p-tau round a small vessel at a sulcal depth" />}
          {quiz && <p className="text-sm">{x.lesion ? 'A lesion round a vessel sits at one sulcal depth.' : 'No lesion at any of eight sulcal depths.'} p-tau was found in:</p>}
          <div className="flex flex-wrap gap-1.5">{CTE_POINTS.map((p) => <Chip key={p} on={O.includes(p)} disabled={quiz} onClick={() => setOn((o) => (o.includes(p) ? o.filter((v) => v !== p) : [...o, p]))}>{PT[p].l}</Chip>)}</div>
          {quiz && <><Guess q={q} right={r.stage} ask="Your line?" options={(Object.keys(LV) as Lv[]).map((v) => ({ v, l: LV[v] }))} /><Next onClick={q.next}>Next donor</Next></>}
          {show && <><svg viewBox="0 0 360 46" className="h-auto w-full" role="img" aria-label={`${r.n} of 10 points`}><title>{`${r.n} of 10 points`}</title>{Array.from({ length: 10 }, (_, i) => <rect key={i} x={4 + i * 35.4} y={4} width={32} height={20} rx={4} fill={i < r.n ? hsl(i >= 4 ? 5 : 40) : 'currentColor'} fillOpacity={i < r.n ? 1 : 0.12} />)}<path d="M143.5 0V30" stroke="currentColor" strokeWidth={2} /><text x={72} y={42} fontSize={11} textAnchor="middle" fill="currentColor">low: under 5</text><text x={250} y={42} fontSize={11} textAnchor="middle" fill="currentColor">high: 5 or more</text></svg>
            <Verdict tone={quiz && q.guess !== r.stage ? 'warn' : r.stage === 'none' ? 'info' : 'ok'} title={r.stage === 'none' ? `No CTE, whatever the ${r.n} points say` : `CTE neuropathologic change, ${r.stage} (${r.n} of 10)`}>{r.stage === 'none' ? 'Points without the defining lesion mean another tau disease: Alzheimer change, primary age-related tauopathy or ARTAG. If suspicion stays, take 4 to 8 more sulci.' : 'The cut is arbitrary and raters agreed poorly on it (kappa 0.22), so list the places too. Amyloid, TDP-43 and Lewy bodies go on their own lines.'}</Verdict></>}</div></div>
    </Frame>
  );
}

/* ───────────── 13. years of play, and who gets counted ───────────── */
type Sp = 'football' | 'hockey' | 'severe'; const SP: Record<Sp, { l: string; or: number; lo: number; hi: number; n: string }> = { football: { l: 'American football: any CTE', or: 1.3, lo: 1.19, hi: 1.41, n: '266 donors, 223 with CTE' }, hockey: { l: 'Ice hockey: any CTE', or: 1.34, lo: 1.15, hi: 1.55, n: '77 donors, 42 with CTE' }, severe: { l: 'Football: severe, if CTE', or: 1.14, lo: 1.07, hi: 1.22, n: '223 donors with CTE' } };
const fx = (v: number) => (v >= 10 ? Math.round(v).toString() : v.toFixed(1));
function YearsTool() {
  const [tab, setTab] = useState<'y' | 'b'>('y'); const [sp, setSp] = useState<Sp>('football'); const [a, setA] = useState(4); const [b, setB] = useState(12); const [p, setP] = useState(20); const [r, setR] = useState(8); const S = SP[sp]; const dy = b - a; const o = oddsFor(dy, S.or), lo = Math.min(oddsFor(dy, S.lo), oddsFor(dy, S.hi)), hi = Math.max(oddsFor(dy, S.lo), oddsFor(dy, S.hi)); const xs = Array.from({ length: 31 }, (_, i) => i / 2); const top = 60; const cut = (v: number) => Math.min(top, v);
  const seenPct = 100 * donorShare(p / 100, r); const [mn, mx] = bounds(1712, 338, 315);
  return (
    <Frame id="play-years" title="Years of play, and who gets counted" sub="Odds from donor studies, then the trap: a brain bank sees the brains that families choose to give." src={['tr-mez', 'tr-hockey', 'tr-nfl', 'tr-sydney']}>
      <div className="mb-3"><Segmented value={tab} onChange={setTab} options={[{ v: 'y', l: 'Years of play' }, { v: 'b', l: 'Who gets counted' }]} /></div>
      {tab === 'y' ? <div className="grid gap-4 md:grid-cols-2"><div className="min-w-0 space-y-2"><Plot h={220} x={[0, 15]} y={[0, top]} xTicks={[0, 3, 6, 9, 12, 15]} yTicks={[1, 10, 20, 30, 40, 50, 60]} xLabel="Extra years of play" yLabel="Odds, times" title="Odds by extra years of play">{(sx, sy) => <><path d={`${pathOf(xs.map((x): [number, number] => [x, cut(oddsFor(x, S.hi))]), sx, sy)}${pathOf([...xs].reverse().map((x): [number, number] => [x, cut(oddsFor(x, S.lo))]), sx, sy).replace('M', 'L')}Z`} fill={hsl(46)} fillOpacity={0.25} /><path d={pathOf(xs.map((x): [number, number] => [x, cut(oddsFor(x, S.or))]), sx, sy)} fill="none" stroke={hsl(30, 85, 45)} strokeWidth={2.8} />{dy >= 0 && <circle cx={sx(Math.min(15, dy))} cy={sy(cut(oddsFor(Math.min(15, dy), S.or)))} r={6} fill={hsl(30, 85, 45)} stroke="currentColor" />}</>}</Plot><p className="text-xs text-muted-foreground">Band: 95% interval. Lines are cut at 60 times.</p></div>
        <div className="space-y-3"><div className="flex flex-wrap gap-1.5">{(Object.keys(SP) as Sp[]).map((v) => <Chip key={v} on={sp === v} onClick={() => setSp(v)}>{SP[v].l}</Chip>)}</div><Slider label="Donor A played" value={a} min={0} max={20} unit=" years" onChange={setA} /><Slider label="Donor B played" value={b} min={0} max={20} unit=" years" onChange={setB} />
          <Verdict tone="info" title={dy === 0 ? 'Same years, same odds.' : `Odds for B are ${o >= 1 ? `${fx(o)} times` : `${Math.max(1, Math.round(o * 100))}% of`} those for A`}>{dy !== 0 && <>{S.or.toFixed(2)} to the power {dy}. The data allow {lo < 1 ? `${Math.round(lo * 100)}%` : fx(lo)} to {hi < 1 ? `${Math.round(hi * 100)}%` : fx(hi)}{hi >= 1 ? ' times' : ''}. </>}Odds double every {doubling(S.or).toFixed(1)} years ({S.n}). Odds multiply; they do not add. They compare donors, and they are not the risk of a living player. {sp === 'football' && 'Age at first play did not matter once years were counted.'}</Verdict></div></div>
        : <div className="space-y-4"><div className="grid gap-3 sm:grid-cols-2"><Slider label="True share with CTE" value={p} min={1} max={95} unit="%" onChange={setP} /><Slider label="A family with CTE gives the brain this many times as often" value={r} min={1} max={30} unit="x" onChange={setR} /></div>
          <div className="grid gap-4 sm:grid-cols-2"><Pic label="All players who died"><Crowd groups={[{ count: p, label: 'with CTE, of 100', hue: 20 }]} title={`${p} of 100 players have CTE`} /></Pic><Pic label="What the brain bank sees"><Crowd groups={[{ count: seenPct, label: 'with CTE, of 100 brains', hue: 20 }]} title={`${Math.round(seenPct)} of 100 donated brains have CTE`} /></Pic></div>
          <svg viewBox="0 0 360 74" className="h-auto w-full" role="img" aria-label="NFL players 2008 to 2021: possible share with CTE"><title>NFL players 2008 to 2021: possible share with CTE</title><text x={6} y={12} fontSize={11} fontWeight={700} fill="currentColor">NFL, 2008 to 2021: 1,712 deaths, 338 brains, 315 with CTE</text><rect x={6} y={22} width={348} height={16} rx={4} fill="currentColor" fillOpacity={0.1} /><rect x={6} y={22} width={348 * mn} height={16} rx={4} fill={hsl(20)} /><rect x={6 + 348 * mn} y={22} width={348 * (mx - mn)} height={16} fill={hsl(20)} fillOpacity={0.3} /><path d={`M${6 + 348 * 0.932} 18V42`} stroke="currentColor" strokeWidth={2.4} /><g fontSize={10.5} fill="currentColor"><text x={6 + 348 * mn} y={53} textAnchor="middle">at least 18%</text><text x={180} y={53} textAnchor="middle">brains never seen</text><text x={354} y={53} textAnchor="end">donors: 93%</text><text x={354} y={68} textAnchor="end">at most 99%</text></g></svg>
          <Verdict tone="warn" title={`Truth ${p} in 100, brain bank ${Math.round(seenPct)} in 100`}>{r === 1 ? 'Equal giving: the bank shows the truth.' : `Selection alone moves ${p} to ${Math.round(seenPct)}.`} Real life sits somewhere in the pale bar. Banks without this selection found 5 of 636 (Sydney) and, in people without contact sport, 0 of 165 (US military). The sliders are a model; nobody knows the true giving ratio.</Verdict></div>}
    </Frame>
  );
}

export const TOOLS_TR: Record<string, () => ReactElement> = {
  'bleed-layers': () => <BleedTool />,
  'contusion-or-infarct': () => <CrestTool />,
  'app-read': () => <AppTool />,
  'axon-clock': () => <ClockTool />,
  'pressure-curve': () => <PressureTool />,
  'hernia-map': () => <HerniaTool />,
  'edema-types': () => <EdemaTool />,
  'who-dies-first': () => <DeathTool />,
  'oxygen-or-sugar': () => <DuelTool />,
  'laminar': () => <LaminarTool />,
  'sulcus-depth': () => <SulcusTool />,
  'cte-stage': () => <StageTool />,
  'play-years': () => <YearsTool />,
};
