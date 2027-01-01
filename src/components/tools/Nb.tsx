/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Scope } from '@/components/micro/Scope';
import { FULL, Slide, keep, type Hit } from '@/components/micro/Slide';
import { TISSUES, field } from '@/micro';
import { curve, outline, type Cell, type Kind, type View } from '@/micro/tissue';
import { STAINS } from '@/micro/stains';
import { ASTRO, EPEND, GRANULE, MICROGLIA, NEURON, OLIGO, PURKINJE } from '@/micro/recipes/core';
import { ENDO } from '@/micro/tissue';
import { CAPC, CHOR, afterInjury, youngCerebellum } from '@/micro/recipes/nb';
import { MIDLINE } from '@/lib/brain';
import { rng } from '@/lib/skin';
import { useClock } from '@/lib/useClock';
import { clamp, cn } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import { LEVELS, PHASES, RED, THINGS, TRACTS, WEEK, ageWord, bag, blue, brainWeight, eglRows, hoursAt, inRed, matrixLeft, phaseAt, pickFrom, sliderAt, spanWord, type Level } from '@/lib/clinical/nb';

const hsl = (h: number, s = 65, l = 50) => `hsl(${h} ${s}% ${l}%)`;
const Go = ({ id, children }: { id: string; children: ReactNode }) => <Link to={`/learn/${id}`} className="font-medium text-primary hover:underline">{children}</Link>;
function Chip({ on, onClick, children, disabled, tone }: { on: boolean; onClick: () => void; children: ReactNode; disabled?: boolean; tone?: 'right' | 'wrong' }) {
  return <button type="button" aria-pressed={on} disabled={disabled} onClick={onClick} className={cn('rounded-xl border px-2.5 py-1.5 text-left text-xs transition sm:text-sm', on ? 'border-primary bg-primary/15 font-semibold' : 'hover:bg-muted', tone === 'right' && 'border-emerald-500 ring-2 ring-emerald-500', tone === 'wrong' && 'border-rose-500 ring-2 ring-rose-500')}>{children}</button>;
}
function useQuiz<T extends string>(first = 1) {
  const [seed, setSeed] = useState(first); const [guess, setGuess] = useState<T | null>(null); const [n, setN] = useState(0); const [ok, setOk] = useState(0);
  return { seed, guess, n, ok, answer: (g: T, right: T) => { if (guess !== null) return; setGuess(g); setN((v) => v + 1); if (g === right) setOk((v) => v + 1); }, next: () => { setSeed((s) => s + 1); setGuess(null); } };
}
function Guess<T extends string>({ q, options, right, ask }: { q: ReturnType<typeof useQuiz<T>>; options: { v: T; l: string }[]; right: T; ask: string }) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm"><span className="font-medium">{ask}</span><span className="shrink-0 text-xs text-muted-foreground" aria-live="polite">{q.ok} of {q.n} right</span></div>
      <div className="flex flex-wrap gap-1.5">{options.map((o) => <Chip key={o.v} on={q.guess === o.v} disabled={q.guess !== null} tone={q.guess !== null ? (o.v === right ? 'right' : o.v === q.guess ? 'wrong' : undefined) : undefined} onClick={() => q.answer(o.v, right)}>{o.l}</Chip>)}</div>
    </div>
  );
}
const Next = ({ onClick, children = 'Next slide' }: { onClick: () => void; children?: ReactNode }) => <Button variant="outline" onClick={onClick}><Shuffle className="h-4 w-4" /> {children}</Button>;
const around = (x: number, y: number, w: number): View => keep({ x: x - w / 2, y: y - (w * 0.75) / 2, w });
/** four choices: the right one and three others, in a stable shuffled order */
const fourOf = (ids: string[], right: string, seed: number, near: string[] = []) => { const out = [right]; for (const n of near) if (out.length < 3 && !out.includes(n)) out.push(n); for (let i = 0; out.length < Math.min(4, ids.length) && i < 60; i++) { const c = pickFrom(ids, seed, i + 1); if (!out.includes(c)) out.push(c); } const R = rng(seed * 13 + 5); return out.map((v) => [R(), v] as const).sort((a, b) => a[0] - b[0]).map((v) => v[1]); };

/* ───────────── 1a. cell spotter ───────────── */
interface Target { id: string; name: string; names: string[]; how: string }
const T_NEURON: Target = { id: 'neuron', name: 'a neuron', names: ['neuron', 'small neuron'], how: 'Large pale nucleus with one big nucleolus, in a purple pointed body.' };
const T_ASTRO: Target = { id: 'astro', name: 'an astrocyte', names: ['astrocyte', 'Bergmann glia'], how: 'Oval, pale nucleus with a smooth rim, no nucleolus to speak of, no body.' };
const T_OLIGO: Target = { id: 'oligo', name: 'an oligodendrocyte', names: ['oligodendrocyte'], how: 'Small, round, dark nucleus in a clear ring.' };
const T_MICRO: Target = { id: 'micro', name: 'a microglial cell', names: ['microglia'], how: 'Thin, dark, bent nucleus. No body.' };
const T_ENDO: Target = { id: 'endo', name: 'an endothelial cell', names: ['endothelial cell'], how: 'Thin nucleus that lies on the wall of a vessel, not free in the felt.' };
const ROUNDS: { tissue: string; t: Target }[] = [
  { tissue: 'nb-junction', t: T_OLIGO }, { tissue: 'nb-junction', t: T_ASTRO }, { tissue: 'nb-junction', t: T_MICRO }, { tissue: 'nb-junction', t: T_NEURON }, { tissue: 'nb-junction', t: T_ENDO },
  { tissue: 'cerebellum', t: { id: 'purk', name: 'a Purkinje cell', names: ['Purkinje cell'], how: 'Large flask between the pale and the crowded layer.' } }, { tissue: 'cerebellum', t: { id: 'gran', name: 'a granule cell', names: ['granule cell'], how: 'Small, round, dark, crowded, with pink gaps between the groups.' } },
  { tissue: 'ependyma-normal', t: { id: 'epen', name: 'an ependymal cell', names: ['ependymal cell'], how: 'One row on the ventricle wall, with cilia.' } }, { tissue: 'choroid-normal', t: { id: 'chor', name: 'a choroid plexus cell', names: ['choroid plexus cell'], how: 'Cobblestone cell with a border, on a stalk with vessels.' } },
  { tissue: 'cord-horn', t: { id: 'motor', name: 'a motor neuron', names: ['motor neuron'], how: 'Huge, many-cornered, spotted body.' } }, { tissue: 'cord-horn', t: T_ASTRO }, { tissue: 'hippocampus', t: T_MICRO },
];
function CellSpotter() {
  const [seed, setSeed] = useState(0); const [hit, setHit] = useState<Cell | 'none' | null>(null); const [show, setShow] = useState(false); const [n, setN] = useState(0); const [ok, setOk] = useState(0); const [missed, setMissed] = useState<Record<string, number>>({});
  const r = ROUNDS[bag(ROUNDS.length, seed + 12)]; const fs = 1 + (seed % 9); const fd = field(r.tissue, fs);
  const goal = useMemo(() => { const c = fd.cells.filter((k) => r.t.names.includes(k.k.name) && k.x > 70 && k.x < 650 && k.y > 60 && k.y < 480); return c.length ? pickFrom(c, seed + 3) : undefined; }, [fd, r, seed]);
  const start = useMemo(() => (goal ? around(goal.x + ((seed * 37) % 60) - 30, goal.y + ((seed * 23) % 40) - 20, 180) : FULL), [goal, seed]);
  const right = hit !== null && hit !== 'none' && r.t.names.includes(hit.k.name);
  const pick = (h: Hit) => { if (show || right) return; setHit(h.cell ?? 'none'); if (!h.cell) return; setN((v) => v + 1); if (r.t.names.includes(h.cell.k.name)) setOk((v) => v + 1); else { const k = r.t.id; setMissed((m) => ({ ...m, [k]: (m[k] ?? 0) + 1 })); } };
  const next = () => { setSeed((s) => s + 1); setHit(null); setShow(false); };
  const marks = [...(hit && hit !== 'none' ? [{ x: hit.x, y: hit.y, r: hit.k.r * 1.6 + 2, hue: right ? 150 : 350, label: right ? 'yes' : hit.k.name }] : []), ...(show && goal ? [{ x: goal.x, y: goal.y, r: goal.k.r * 1.8 + 3, hue: 150, label: 'here' }] : [])];
  const weak = Object.entries(missed).sort((a, b) => b[1] - a[1])[0];
  return (
    <Frame id="cell-spotter" title="Find the cell" sub="Every field is new. Read the order, then tap one cell. Drag to move, or use the arrows. Generated teaching slides." src={['nb-halo', 'nb-astro', 'nb-micro']}>
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2"><p className="text-base font-semibold" aria-live="polite">Tap {r.t.name}.</p><span className="text-xs text-muted-foreground">{ok} of {n} taps right{weak ? ` · hardest for you: ${ROUNDS.find((x) => x.t.id === weak[0])?.t.name ?? ''}` : ''}</span></div>
      <Scope key={seed} tissue={r.tissue} seed={fs} onPick={pick} marks={marks} start={start} stains={show || right ? undefined : ['he']} labels={show || right} title={right || show ? TISSUES[r.tissue].name : 'Unlabeled field'} />
      <div className="my-3 flex flex-wrap gap-2"><Button variant="soft" disabled={show || right} onClick={() => setShow(true)}><Eye className="h-4 w-4" /> Show me one</Button><Next onClick={next}>Next cell</Next></div>
      {hit === null && !show ? <Verdict tone="info" title="Look at the nucleus first">Size, shape, how dark, a nucleolus or not, a ring or not. Then look at what lies round it.</Verdict>
        : right ? <Verdict tone="ok" title={`Right: ${hit.k.name}`}>{r.t.how} The stains are unlocked now: switch to one and see which cells light up.</Verdict>
          : show ? <Verdict tone="info" title={`Here is ${r.t.name}`}>{r.t.how} The stains are unlocked: use them to check yourself.</Verdict>
            : hit === 'none' ? <Verdict tone="warn" title="That is background">Neuropil, fibers or an empty space. Tap the middle of a nucleus.</Verdict>
              : hit && <Verdict tone="stop" title={`No, that is a ${hit.k.name}`.replace('a e', 'an e').replace('a o', 'an o').replace('a a', 'an a')}>{hit.k.text ?? ''} You are looking for this: {r.t.how}</Verdict>}
    </Frame>
  );
}

/* ───────────── 1b. cells by stains ───────────── */
const ROWS: { k: Kind; label: string; tissue: string; at: string }[] = [
  { k: NEURON, label: 'Pyramidal neuron', tissue: 'nb-junction', at: 'neuron' }, { k: PURKINJE, label: 'Purkinje cell', tissue: 'cerebellum', at: 'Purkinje cell' }, { k: GRANULE, label: 'Granule cell', tissue: 'cerebellum', at: 'granule cell' }, { k: ASTRO, label: 'Resting astrocyte', tissue: 'nb-junction', at: 'astrocyte' }, { k: OLIGO, label: 'Oligodendrocyte', tissue: 'nb-junction', at: 'oligodendrocyte' },
  { k: MICROGLIA, label: 'Microglia', tissue: 'nb-junction', at: 'microglia' }, { k: EPEND, label: 'Ependymal cell', tissue: 'ependyma-normal', at: 'ependymal cell' }, { k: CHOR, label: 'Choroid plexus', tissue: 'choroid-normal', at: 'choroid plexus cell' }, { k: CAPC, label: 'Arachnoid cap cell', tissue: 'nb-meninges', at: 'arachnoid cap cell' }, { k: ENDO, label: 'Endothelium', tissue: 'nb-junction', at: 'endothelial cell' },
];
const COLS = ['neun', 'nf', 'gfap', 'olig2', 's100', 'cd68', 'ck', 'ema', 'cd34'];
type Lit = 'yes' | 'some' | 'no';
const shareOf = (k: Kind, s: string) => { const m = k.marks?.[s]; return Array.isArray(m) ? m[1] : m ?? STAINS[s].base ?? 0; };
const litOf = (k: Kind, s: string): Lit => { const v = shareOf(k, s); return v >= 0.75 ? 'yes' : v >= 0.12 ? 'some' : 'no'; };
const NOTE: Record<string, string> = { 'Purkinje cell:neun': 'The famous exception: a neuron without NeuN. Use the granule cells as the control.', 'Resting astrocyte:gfap': 'Many healthy cortical astrocytes show none. Fibers under the pia and in white matter do.', 'Ependymal cell:ck': 'Negative. Keratin separates choroid plexus (positive) from ependyma.', 'Choroid plexus:ck': 'Positive, like any epithelium. In a CSF or biopsy sample do not call it carcinoma.', 'Arachnoid cap cell:ema': 'Positive, and so is the meningioma that grows from it.', 'Ependymal cell:ema': 'Small dots at the cell surface, not a full outline.', 'Endothelium:cd34': 'The reliable vessel marker. Endothelium is also your control for lost nuclear stains.', 'Microglia:cd68': 'Resting cells show a few grains. Active ones fill up.', 'Oligodendrocyte:olig2': 'Nuclear. It also marks most diffuse gliomas, so a positive stain does not mean tumor.' };
function StainGrid() {
  const [r, setR] = useState(1); const [c, setC] = useState(0); const [seen, setSeen] = useState<Record<string, Lit>>({}); const row = ROWS[r], st = COLS[c]; const key = `${row.label}:${st}`; const truth = litOf(row.k, st); const g = seen[key];
  const fd = field(row.tissue, 2); const cell = useMemo(() => { const all = fd.cells.filter((x) => x.k.name === row.at && x.x > 60 && x.x < 660 && x.y > 50 && x.y < 490); return all[Math.floor(all.length / 2)] ?? fd.cells[0]; }, [fd, row]); const w = row.k === PURKINJE ? 150 : 96; const view = around(cell.x, cell.y, w); const ring = [{ x: cell.x, y: cell.y, r: cell.k.r * (cell.k.name === 'Purkinje cell' ? 2.4 : 2) + 2, hue: 215 }];
  const done = Object.keys(seen).length, good = Object.entries(seen).filter(([k, v]) => { const [l, s] = k.split(':'); const x = ROWS.find((q) => q.label === l); return !!x && litOf(x.k, s) === v; }).length;
  return (
    <Frame id="cell-stain-grid" title="Which cell lights up?" sub="Pick a square. Say what you expect, then see the slide. Fill the whole chart." src={['nb-neun', 'nb-neun2', 'nb-astro', 'nb-micro']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <svg viewBox="0 0 360 292" className="h-auto w-full" role="group" aria-label="Chart of cells against stains">
            <title>Cells against stains</title>
            {COLS.map((s, j) => <text key={s} x={139 + j * 25} y={50} fontSize={10.5} fill="currentColor" fontWeight={j === c ? 700 : 400} transform={`rotate(-52 ${139 + j * 25} 50)`}>{STAINS[s].name.replace('Neurofilament', 'Neurofil.').replace('Cytokeratin', 'Keratin')}</text>)}
            {ROWS.map((x, i) => <g key={x.label}><text x={122} y={74 + i * 23} fontSize={10.5} textAnchor="end" fill="currentColor" fontWeight={i === r ? 700 : 400}>{x.label}</text>
              {COLS.map((s, j) => { const k = `${x.label}:${s}`; const v = seen[k]; const t = litOf(x.k, s); const on = i === r && j === c; return <g key={s} role="button" tabIndex={0} aria-label={`${x.label}, ${STAINS[s].name}${v ? `: ${t}` : ''}`} className="cursor-pointer" onClick={() => { setR(i); setC(j); }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setR(i); setC(j); } }}>
                <rect x={128 + j * 25} y={59 + i * 23} width={22} height={20} rx={4} className="fill-muted" stroke={on ? 'hsl(var(--primary))' : 'currentColor'} strokeOpacity={on ? 1 : 0.2} strokeWidth={on ? 2.4 : 1} />
                {v && (t === 'yes' ? <circle cx={139 + j * 25} cy={69 + i * 23} r={6.5} fill="#8a4f1d" /> : t === 'some' ? <path d={`M${139 + j * 25} ${62.5 + i * 23}a6.5 6.5 0 0 1 0 13Z`} fill="#8a4f1d" stroke="#8a4f1d" /> : <path d={`M${135 + j * 25} ${69 + i * 23}h8`} stroke="currentColor" strokeWidth={1.6} />)}
                {v && v !== t && <circle cx={147 + j * 25} cy={62 + i * 23} r={2.6} fill={hsl(350)} />}</g>; })}</g>)}
          </svg>
          <p className="text-xs text-muted-foreground">Full circle: most cells. Half: some cells. Line: none. A red dot marks a wrong guess. {good} of {done} right, {ROWS.length * COLS.length} squares in all.</p>
        </div>
        <div className="min-w-0 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <div className="min-w-0"><Slide tissue={row.tissue} seed={2} view={view} marks={ring} title={`${row.label}, H&E`} /><p className="mt-1 text-center text-xs text-muted-foreground">H&E</p></div>
            <div className="min-w-0">{g ? <Slide tissue={row.tissue} seed={2} stain={st} view={view} marks={ring} title={`${row.label}, ${STAINS[st].name}`} /> : <div className="flex aspect-[4/3] items-center justify-center rounded-lg border border-dashed text-2xl font-bold text-muted-foreground" aria-label="Hidden until you guess">?</div>}<p className="mt-1 text-center text-xs text-muted-foreground">{STAINS[st].name}</p></div>
          </div>
          <p className="text-sm font-medium">{row.label} on {STAINS[st].name}: what do you expect?</p>
          <div className="flex flex-wrap gap-1.5">{([['yes', 'Most stain'], ['some', 'Some stain'], ['no', 'None stain']] as [Lit, string][]).map(([v, l]) => <Chip key={v} on={g === v} disabled={!!g} tone={g ? (v === truth ? 'right' : v === g ? 'wrong' : undefined) : undefined} onClick={() => setSeen((o) => ({ ...o, [key]: v }))}>{l}</Chip>)}</div>
          {g && <Verdict tone={g === truth ? 'ok' : 'stop'} title={g === truth ? 'Right' : `No: ${truth === 'yes' ? 'most stain' : truth === 'some' ? 'some stain' : 'none stain'}`}>{NOTE[key] ?? `${STAINS[st].name} shows ${STAINS[st].shows}. ${truth === 'no' ? 'This cell does not carry it, so use its neighbors as the control.' : ''}`}</Verdict>}
          <div className="flex flex-wrap gap-2"><Next onClick={() => { const all = ROWS.flatMap((_, i) => COLS.map((__, j) => [i, j] as const)).filter(([i, j]) => !seen[`${ROWS[i].label}:${COLS[j]}`]); const p = all.length ? pickFrom(all, done * 7 + r + c) : ([0, 0] as const); setR(p[0]); setC(p[1]); }}>Random square</Next><Button variant="outline" disabled={!done} onClick={() => setSeen({})}><RotateCcw className="h-4 w-4" /> Clear</Button></div>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1c. ruler ───────────── */
function Thing1({ id, cx, cy, u }: { id: string; cx: number; cy: number; u: number }) {
  const t = THINGS.find((x) => x.id === id) ?? THINGS[0]; const um = t.hi ?? t.um; const r = (um / 2) * u; const nuc = (q: number, dark: boolean) => <><path d={outline(cx, cy, q, q * 0.94, 0.3, 0.07, 0.4)} fill={dark ? '#4a3480' : '#cfc2e2'} stroke="#3b2a6b" strokeWidth={1.2} /></>;
  if (id === 'red') return <><circle cx={cx} cy={cy} r={r} fill="#d8403c" /><circle cx={cx} cy={cy} r={r * 0.42} fill="#ee8a80" /></>;
  if (id === 'lymph') return nuc(r, true);
  if (id === 'oligo') return <><circle cx={cx} cy={cy} r={r * 1.55} fill="#fdf7fa" stroke="#e3b3c8" /><g>{nuc(r, true)}</g></>;
  if (id === 'astro') return <>{[0.4, 1.7, 2.9, 4.1, 5.4].map((a) => <path key={a} d={`M${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r}q${Math.cos(a + 0.6) * r} ${Math.sin(a + 0.6) * r} ${Math.cos(a) * r * 2.4} ${Math.sin(a) * r * 2.4}`} stroke="#d58aab" strokeWidth={1.3} fill="none" />)}{nuc(r, false)}</>;
  if (id === 'gvd') return <><circle cx={cx} cy={cy} r={r} fill="#fefafc" stroke="#a882bd" strokeWidth={1.5} /><circle cx={cx} cy={cy} r={(1.5 / 2) * u} fill="#7b5fa8" /></>;
  if (id === 'corp') return <><circle cx={cx} cy={cy} r={r} fill="#a9a3cf" /><circle cx={cx} cy={cy} r={r * 0.6} fill="none" stroke="#8d86bb" strokeWidth={1.5} /></>;
  if (id === 'rosen') return <path d={`M${cx - r * 2.5} ${cy + 8}C${cx - r} ${cy - 14} ${cx + r} ${cy + 20} ${cx + r * 2.5} ${cy - 6}`} stroke="#e5283f" strokeWidth={Math.max(2, r * 2)} strokeLinecap="round" fill="none" />;
  if (id === 'inter') return <><path d={`M${cx - r - 30} ${cy}H${cx + r + 30}`} stroke="#8a5570" strokeWidth={2} /><rect x={cx - r} y={cy - 7} width={Math.max(2, 2 * r)} height={14} rx={6} fill="#3f8fc9" /><path d={`M${cx - r} ${cy}H${cx + r}`} stroke="#e9d5df" strokeWidth={3} /></>;
  const nr = (id === 'betz' ? 8.5 : 5.2) * u; const h = id === 'betz' ? r : r * 1.15; const w = id === 'betz' ? r * 0.42 : r * 0.9;
  return <><path d={`M${cx - h} ${cy}Q${cx - h * 0.7} ${cy - w} ${cx - h * 0.2} ${cy - w * 0.7}Q${cx + h * 0.4} ${cy - w * 0.25} ${cx + h} ${cy - 1.5}V${cy + 1.5}Q${cx + h * 0.4} ${cy + w * 0.25} ${cx - h * 0.2} ${cy + w * 0.7}Q${cx - h * 0.7} ${cy + w} ${cx - h} ${cy}Z`} fill="#a882bd" /><circle cx={cx - h * 0.4} cy={cy} r={Math.min(nr, w * 0.75)} fill="#e4dbf0" stroke="#6a4f95" /><circle cx={cx - h * 0.4} cy={cy} r={Math.min(nr, w * 0.75) * 0.3} fill="#7a2470" /></>;
}
function ScaleRuler() {
  const [id, setId] = useState('betz'); const [mine, setMine] = useState(5); const [open, setOpen] = useState(false); const [wide, setWide] = useState(140); const t = THINGS.find((x) => x.id === id) ?? THINGS[0]; const um = t.hi ?? t.um; const u = 340 / wide; const n = inRed(um); const shown = Math.min(40, Math.ceil(n)); const fits = um * u <= 345;
  const choose = (v: string) => { const q = THINGS.find((x) => x.id === v) ?? THINGS[0]; setId(v); setOpen(false); setWide(Math.round(clamp((q.hi ?? q.um) * (v === 'rosen' ? 3.4 : v === 'oligo' || v === 'astro' ? 4 : 1.35), 24, 260))); };
  const near = Math.abs(mine - n) <= Math.max(1, n * 0.25);
  return (
    <Frame id="scale-ruler" title="The red cell is your ruler" sub="Every vessel holds one. Guess how many red cells, side by side, span the thing. Then lay them." src={['nb-betz', 'nb-gvd', 'nb-amyl', 'nb-rosen', 'nb-oligo']}>
      <div className="mb-3 flex flex-wrap gap-1.5">{THINGS.slice(1).map((x) => <Chip key={x.id} on={x.id === id} onClick={() => choose(x.id)}>{x.name}</Chip>)}</div>
      <svg viewBox="0 0 360 190" className="h-auto w-full rounded-lg border" role="img" aria-label={`${t.name} drawn to scale`}>
        <title>{`${t.name}, ${wide} micrometers across the picture`}</title>
        <defs><clipPath id="nb-ruler"><rect x={0} y={0} width={360} height={190} /></clipPath></defs><rect x={0} y={0} width={360} height={190} fill="#f6dde7" />
        <g clipPath="url(#nb-ruler)"><Thing1 id={id} cx={180} cy={78} u={u} />
          {open && Array.from({ length: shown }, (_, i) => <circle key={i} cx={180 - (um * u) / 2 + (i + 0.5) * RED * u} cy={142} r={(RED / 2) * u * 0.96} fill="#d8403c" opacity={i + 1 > n ? 0.35 : 0.95} />)}
          {!open && <circle cx={180} cy={142} r={(RED / 2) * u} fill="#d8403c" />}</g>
        <g><rect x={10} y={172} width={Math.min(340, 10 * u)} height={4} fill="#1f1830" /><text x={12 + Math.min(300, 10 * u)} y={179} fontSize={11} fill="#1f1830">10 um</text><text x={350} y={179} fontSize={11} textAnchor="end" fill="#1f1830">{`${wide} um across`}</text></g>
      </svg>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <div className="space-y-2"><Slider label="Your guess" value={mine} min={1} max={30} unit=" red cells" onChange={(v) => { setMine(v); setOpen(false); }} /><Slider label="Zoom: width of the picture" value={wide} min={24} max={260} step={2} unit=" um" onChange={setWide} hint={fits ? undefined : 'Zoom out to see all of it.'} /><Button onClick={() => setOpen(true)} disabled={open}>Lay the red cells</Button></div>
        {open ? <Verdict tone={near ? 'ok' : 'warn'} title={`${n < 10 ? n.toFixed(1) : Math.round(n)} red cells${t.hi ? ' at its largest' : ''}: ${near ? 'good eye' : mine < n ? 'longer than you thought' : 'smaller than you thought'}`}>{t.name}: {t.hi ? `${t.um} to ${t.hi}` : `about ${t.um}`} um. {t.note} {t.cited ? 'Measured size from the source.' : 'The size this site draws, not a published mean.'}</Verdict> : <Verdict tone="info" title="A red cell is about 7 um wide">It keeps that size on every slide, at any zoom. Compare before you call a nucleus "large".</Verdict>}
      </div>
    </Frame>
  );
}

/* ───────────── a slide quiz used by three tools ───────────── */
interface Item { id: string; tissue: string; label: string; clue: string; near?: string[]; more?: ReactNode; start?: View }
function SlideQuiz({ items, ask, first, foot }: { items: Item[]; ask: string; first: number; foot?: string }) {
  const q = useQuiz<string>(first); const it = items[bag(items.length, q.seed)]; const fs = 1 + (q.seed % 11); const opts = useMemo(() => fourOf(items.map((x) => x.id), it.id, q.seed, it.near), [items, it, q.seed]); const t = TISSUES[it.tissue]; const open = q.guess !== null; const by = (id: string) => items.find((x) => x.id === id);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="min-w-0"><Scope key={q.seed} tissue={it.tissue} seed={fs} labels={open} start={it.start} title={open ? t.name : 'Unknown slide'} /></div>
      <div className="min-w-0 space-y-3">
        <Guess q={q} ask={ask} right={it.id} options={opts.map((o) => ({ v: o, l: by(o)?.label ?? o }))} />
        {open ? <Verdict tone={q.guess === it.id ? 'ok' : 'stop'} title={q.guess === it.id ? `Right: ${it.label}` : `It is: ${it.label}`}><p>{it.clue}</p>{it.more && <p className="mt-1">{it.more}</p>}{q.guess !== it.id && q.guess && by(q.guess) && <p className="mt-1">You chose "{by(q.guess)?.label}". What that looks like: {TISSUES[by(q.guess)?.tissue ?? it.tissue].look}</p>}</Verdict>
          : <Verdict tone="info" title="Before you answer">{foot ?? 'Start at low power. Switch the stain if the slide has more than one.'}</Verdict>}
        {open && q.guess && q.guess !== it.id && by(q.guess) && <div className="grid grid-cols-2 gap-2"><div className="min-w-0"><Slide tissue={it.tissue} seed={fs} title={it.label} /><p className="mt-1 text-center text-xs">{it.label}</p></div><div className="min-w-0"><Slide tissue={by(q.guess)?.tissue ?? it.tissue} seed={2} title={by(q.guess)?.label ?? ''} /><p className="mt-1 text-center text-xs">{by(q.guess)?.label}</p></div></div>}
        <Next onClick={q.next} />
      </div>
    </div>
  );
}

/* ───────────── 2a. where am I ───────────── */
const PLACES: Item[] = [
  { id: 'motor', tissue: 'nb-motor', label: 'Motor cortex', clue: 'Giant Betz cells in deep layer 5, and a layer 4 so thin that you hardly see it.', near: ['visual', 'cortex'] },
  { id: 'visual', tissue: 'nb-visual', label: 'Visual cortex', clue: 'A thick, crowded layer 4 split by a pale stripe, the line of Gennari. Luxol fast blue turns it blue.', near: ['ento', 'motor'] },
  { id: 'cortex', tissue: 'cortex', label: 'Ordinary six-layer cortex', clue: 'No giant cells, no stripe, no islands. Say "cerebral cortex" and do not guess the lobe.', near: ['ento', 'motor'] },
  { id: 'ento', tissue: 'entorhinal', label: 'Entorhinal cortex', clue: 'Islands of large neurons in layer 2, a bumpy surface, and a cell-free stripe (lamina dissecans).', near: ['visual', 'cortex'] },
  { id: 'dent', tissue: 'hippocampus', label: 'Dentate gyrus and CA4', clue: 'A dense curved band of small round neurons with large scattered neurons inside the curve.', near: ['cereb', 'ca1'] },
  { id: 'ca1', tissue: 'nb-ca1', label: 'Hippocampus, CA1', clue: 'One broad, loose band of pyramids. No layers above or below, only fibers.', near: ['ca2', 'cortex'] },
  { id: 'ca2', tissue: 'nb-ca2', label: 'Hippocampus, CA2', clue: 'A narrow, tightly packed band of large neurons.', near: ['ca1', 'dent'] },
  { id: 'put', tissue: 'nb-striatum', label: 'Putamen', clue: 'Round bundles of axons among medium neurons: pencil fibers. Luxol fast blue shows them at once.', near: ['olive', 'nigra'] },
  { id: 'nigra', tissue: 'nigra', label: 'Substantia nigra', clue: 'Clusters of large pigmented neurons, no ventricle wall in view.', near: ['lc', 'put'] },
  { id: 'lc', tissue: 'nb-ceruleus', label: 'Locus ceruleus', clue: 'A compact pigmented group close to an ependymal surface, the floor of the fourth ventricle.', near: ['nigra', 'vent'] },
  { id: 'cereb', tissue: 'cerebellum', label: 'Cerebellum, adult', clue: 'Three layers: molecular, one row of Purkinje cells, granular.', near: ['cerebbaby', 'dent'] },
  { id: 'cerebbaby', tissue: 'cerebellum-infant', label: 'Cerebellum, newborn', clue: 'Four layers: the external granular layer lies under the pia.', near: ['cereb', 'germ'], more: <>It is gone by the end of the second year.</> },
  { id: 'olive', tissue: 'nb-olive', label: 'Inferior olive', clue: 'A folded ribbon of round neurons with yellow-brown pigment, white matter on both sides.', near: ['put', 'cord'] },
  { id: 'cord', tissue: 'cord-horn', label: 'Spinal cord, front horn', clue: 'Huge spotted motor neurons beside white matter with axons cut across.', near: ['olive', 'motor'] },
  { id: 'vent', tissue: 'ependyma-normal', label: 'Ventricle wall', clue: 'One row of ciliated cells and a pale fibrillary zone under it.', near: ['plex', 'germ'] },
  { id: 'plex', tissue: 'choroid-normal', label: 'Choroid plexus', clue: 'Fronds with a stalk of vessels and one layer of cobblestone cells, keratin positive.', near: ['vent', 'pitf'] },
  { id: 'germ', tissue: 'nb-germinal', label: 'Germinal matrix, preterm', clue: 'Crowded small dark cells under the ventricle wall with thin vessels. Normal before about 36 weeks.', near: ['cerebbaby', 'vent'] },
  { id: 'pitf', tissue: 'pituitary-normal', label: 'Pituitary, front lobe', clue: 'Nests of mixed pink, purple and pale cells in a reticulin net.', near: ['pitb', 'pin'] },
  { id: 'pitb', tissue: 'nb-posterior', label: 'Pituitary, back lobe', clue: 'Fibers, sparse glial nuclei, smooth pink Herring bodies. TTF-1 marks the pituicytes.', near: ['pitf', 'pin'] },
  { id: 'pin', tissue: 'nb-pineal', label: 'Pineal gland', clue: 'Lobules of round cells between bands of glia, with concentric calcium.', near: ['pitf', 'pitb'] },
  { id: 'men', tissue: 'nb-meninges', label: 'Dura and arachnoid', clue: 'Dense collagen, then nests of cap cells and a space with vessels.', near: ['vent', 'plex'] },
];
const WhereAmI = () => <Frame id="where-am-i" title="Where am I?" sub="A new slide each time, 21 places. Name the region; the clue is explained after your answer. Generated teaching slides." src={['nb-betz', 'nb-genna', 'nb-ento', 'nb-egl', 'nb-pit']}><SlideQuiz items={PLACES} ask="Which region is this?" first={3} foot="Three questions: Is there a surface? Are there layers, and which one stands out? Is there something no other region has?" /></Frame>;

/* ───────────── 2b. myelin clock ───────────── */
const PATHS: Record<string, string> = { mlf: 'M206 160C210 176 214 190 212 212L210 262', ml: 'M186 166C184 184 196 204 202 232L204 262', icp: 'M212 222C226 214 234 206 246 204', scp: 'M200 152C214 166 226 178 244 188', corona: 'M178 104L170 74M186 104L192 70M194 106L214 78M170 106L148 78', plic: 'M186 106C188 122 186 138 184 150', cst: 'M182 152C182 162 180 168 178 174', alic: 'M166 108C160 120 156 130 152 138', optic: 'M206 136C232 150 262 150 290 136', splen: 'M206 92C228 98 242 110 245 126', genu: 'M134 90C118 98 112 114 120 132', lobar: 'M92 66C100 60 110 54 120 50M228 52C242 58 252 66 262 76M80 124C78 112 80 100 84 92M276 92C284 102 290 112 292 120', rim: 'M70 78C90 50 124 36 156 34M172 34C214 34 248 46 276 72' };
const AGES = [{ l: '26 weeks', v: 26 }, { l: 'Term', v: 40 }, { l: '3 months', v: 40 + 3 * WEEK }, { l: '8 months', v: 40 + 8 * WEEK }, { l: '2 years', v: 40 + 24 * WEEK }];
const MAXW = Math.round(40 + 25 * WEEK);
function MyelinClock() {
  const [t0, setT0] = useState(20); const c = useClock({ rate: 9, max: MAXW - 20 - t0 }); const go = (v: number) => { c.reset(); setT0(clamp(v - 20, 0, MAXW - 20)); }; const [pick, setPick] = useState('plic'); const [quiz, setQuiz] = useState(false); const q = useQuiz<'due' | 'not'>(2); const wkQ = pickFrom([25, 29, 33, 36, 40, 46, 55, 62, 72, 100], q.seed, 3); const trQ = pickFrom(TRACTS, q.seed, 9);
  const wk = quiz ? wkQ : 20 + t0 + c.t; const tr = quiz ? trQ : TRACTS.find((t) => t.id === pick) ?? TRACTS[0]; const due = wk >= tr.from; const hide = quiz && q.guess === null; const rows = Math.round(eglRows(wk)); const egl = useMemo(() => youngCerebellum(rows), [rows]);
  return (
    <Frame id="myelin-clock" title="The myelin clock" sub="Move the age. Blue is myelin, as Luxol fast blue would show it. First threads at the cited age; the deepening after that is a teaching ramp." src={['nb-mypre', 'nb-myfet', 'nb-mypost', 'nb-mymri', 'nb-egl', 'nb-matrix', 'nb-weight2']}>
      <div className="mb-3"><Segmented value={quiz ? 'q' : 'e'} options={[{ v: 'e', l: 'Explore' }, { v: 'q', l: 'Due or not due?' }]} onChange={(v) => { setQuiz(v === 'q'); c.setRunning(false); }} /></div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <svg viewBox="30 12 300 262" className="h-auto w-full" role="img" aria-label={`Brain split in the middle at ${ageWord(wk)}`}>
            <title>{`Myelin at ${ageWord(wk)}`}</title>
            {MIDLINE.map((s) => <path key={s.id} d={s.d} fill={s.tone === 'csf' ? 'hsl(205 50% 84%)' : s.tone === 'white' ? 'hsl(300 12% 88%)' : s.tone === 'dark' ? 'hsl(290 10% 70%)' : 'hsl(300 12% 80%)'} stroke="hsl(290 10% 55%)" strokeWidth={0.8} />)}
            {TRACTS.map((t) => { const a = blue(t, wk); const on = t.id === tr.id; return <g key={t.id} className={quiz ? undefined : 'cursor-pointer'} onClick={() => { if (!quiz) setPick(t.id); }}>{on && <path d={PATHS[t.id]} fill="none" stroke="hsl(38 95% 50%)" strokeWidth={11} strokeLinecap="round" opacity={0.85} />}<path d={PATHS[t.id]} fill="none" stroke={on && hide ? 'hsl(300 12% 94%)' : a > 0 ? `hsl(210 ${Math.round(55 + 25 * a)}% ${Math.round(82 - 40 * a)}%)` : 'hsl(300 12% 94%)'} strokeWidth={6} strokeLinecap="round" /></g>; })}
          </svg>
          <p className="text-xs text-muted-foreground">Front is left. Tracts that lie beside the midline are projected onto it. Orange ring: the tract you chose.</p>
        </div>
        <div className="min-w-0 space-y-3">
          {quiz ? <><p className="text-base font-semibold">{ageWord(wk)}. {tr.name}.</p><Guess q={q} ask="Should there be myelin?" right={due ? 'due' : 'not'} options={[{ v: 'due', l: 'Yes, pale would be late' }, { v: 'not', l: 'No, pale is normal' }]} />{q.guess !== null && <Verdict tone={(q.guess === 'due') === due ? 'ok' : 'stop'} title={due ? 'It should be there' : 'Not due yet'}>{tr.name}: first seen at {ageWord(tr.from)} ({tr.how === 'tissue' ? 'in tissue' : 'on MRI, tissue comes a little earlier'}). {due ? 'If it is pale, check the inferior cerebellar peduncle, then think of delay, loss or a leukodystrophy.' : 'Calling this "loss of myelin" would be an error.'}</Verdict>}<Next onClick={q.next}>Next brain</Next></>
            : <>
              <Slider label="Age" value={Math.round(wk)} min={20} max={MAXW} onChange={go} unit={wk < 40.5 ? ' weeks' : ' weeks after conception'} hint={ageWord(wk)} />
              <div className="flex flex-wrap gap-1.5">{AGES.map((a) => <Chip key={a.l} on={Math.abs(a.v - wk) < 0.7} onClick={() => go(a.v)}>{a.l}</Chip>)}<Button variant="soft" onClick={() => { if (!c.running && wk >= MAXW - 0.5) { setT0(0); c.setT(0); } c.setRunning(!c.running); }}>{c.running ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> Grow</>}</Button></div>
              <ul className="grid gap-x-3 gap-y-1 text-xs sm:grid-cols-2">{TRACTS.map((t) => <li key={t.id}><button type="button" aria-pressed={pick === t.id} onClick={() => setPick(t.id)} className={cn('flex w-full items-center gap-2 rounded px-1 py-0.5 text-left hover:bg-muted', pick === t.id && 'bg-primary/15 font-semibold')}><span className="h-2.5 w-6 shrink-0 rounded border" style={{ background: `color-mix(in srgb, hsl(214 80% 42%) ${Math.round(blue(t, wk) * 100)}%, transparent)` }} /><span>{t.name}</span></button></li>)}</ul>
              <Verdict tone={due ? 'info' : 'warn'} title={`${tr.name}: ${due ? 'myelin is there' : 'still pale, and that is normal'}`}>First seen at {ageWord(tr.from)}, {tr.how === 'tissue' ? 'in tissue sections' : 'on MRI'}. Grade every tract against the inferior cerebellar peduncle.</Verdict></>}
        </div>
      </div>
      {!quiz && <div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="min-w-0"><Slide tissue={`nb-egl-${rows}`} make={egl} seed={4} view={{ x: 180, y: 0, w: 360 }} title={`Cerebellar cortex at ${ageWord(wk)}`} /><p className="mt-1 text-xs text-muted-foreground">Cerebellum at this age: {rows > 0 ? `the external granular layer is ${rows >= 8 ? 'at its thickest' : 'thinning'}` : 'three layers, the external granular layer is gone'}. Row numbers are schematic.</p></div><div className="grid grid-cols-2 gap-2 self-start"><Stat label="Germinal matrix" value={matrixLeft(wk) >= 0.97 ? 'full' : matrixLeft(wk) <= 0.05 ? 'gone' : 'shrinking'} /><Stat label="Mean brain weight" value={wk < 40 ? 'not yet' : `${Math.round(brainWeight((wk - 40) / (12 * WEEK)) / 10) * 10} g`} /></div></div>}
    </Frame>
  );
}

/* ───────────── 2c. hippocampus ───────────── */
type Sec = 'sub' | 'ca1' | 'ca2' | 'ca3' | 'ca4' | 'dg';
const SEC: { id: Sec; name: string; p: [number, number][]; w: number; n: number; r: number; hue: number; tissue?: string; text: string; lab: [number, number] }[] = [
  { id: 'sub', name: 'Subiculum', p: [[338, 222], [300, 232], [262, 234], [226, 232]], w: 17, n: 90, r: 2.3, hue: 30, text: 'Widest band, on the way to the entorhinal cortex. In a newborn it is a weak point (pontosubicular necrosis).', lab: [300, 262] },
  { id: 'ca1', name: 'CA1', p: [[226, 232], [170, 230], [112, 212], [72, 172], [66, 126], [82, 96]], w: 15, n: 170, r: 2.5, hue: 350, tissue: 'nb-ca1', text: 'Sommer sector: broad and loose. The first to go when blood flow stops, and lost in epilepsy types 1 and 2.', lab: [32, 206] },
  { id: 'ca2', name: 'CA2', p: [[82, 96], [98, 78], [120, 66]], w: 6, n: 46, r: 3, hue: 150, tissue: 'nb-ca2', text: 'Narrow and packed with large neurons. The sector that survives.', lab: [64, 62] },
  { id: 'ca3', name: 'CA3', p: [[120, 66], [156, 56], [192, 66], [212, 92]], w: 9, n: 60, r: 2.9, hue: 200, text: 'Large neurons, curving toward the dentate gyrus.', lab: [168, 34] },
  { id: 'ca4', name: 'CA4 (hilus)', p: [[212, 92], [214, 116], [204, 138]], w: 17, n: 34, r: 3.1, hue: 265, tissue: 'hippocampus', text: 'Scattered large neurons inside the curve of the dentate. Lost in epilepsy types 1 and 3.', lab: [298, 92] },
  { id: 'dg', name: 'Dentate gyrus', p: [[168, 98], [158, 130], [172, 162], [206, 176], [240, 162], [254, 128]], w: 5, n: 190, r: 1.7, hue: 45, tissue: 'hippocampus', text: 'A tight band of small granule cells. Mostly spared; in epilepsy the band may scatter.', lab: [300, 150] },
];
interface Insult { id: string; name: string; loss: Partial<Record<Sec, number>>; why: string; gv?: Sec[] }
const INSULT: Insult[] = [
  { id: 'none', name: 'Healthy', loss: {}, why: 'All sectors full. Epilepsy specimens with normal counts are called "no sclerosis", gliosis only.' },
  { id: 'hypoxia', name: 'Cardiac arrest', loss: { ca1: 0.85, sub: 0.1, ca3: 0.1, ca4: 0.2 }, why: 'CA1 is among the most sensitive neurons of the mature brain, with the Purkinje cells. Both sides, no long history of seizures.' },
  { id: 'hs1', name: 'Epilepsy, type 1', loss: { ca1: 0.85, ca2: 0.2, ca3: 0.3, ca4: 0.55 }, why: 'CA1 and CA4 both empty. It goes with an injury before age 5, early seizures, and a better chance of seizure control after surgery.' },
  { id: 'hs2', name: 'Epilepsy, type 2', loss: { ca1: 0.85, ca2: 0.15, ca3: 0.15, ca4: 0.15 }, why: 'Mostly CA1. Without the history it looks like oxygen loss.' },
  { id: 'hs3', name: 'Epilepsy, type 3', loss: { ca1: 0.12, ca2: 0.15, ca3: 0.2, ca4: 0.6 }, why: 'Mostly CA4, with CA1 kept. Studied less; some reports give a poorer outcome after surgery.' },
  { id: 'age', name: 'Old age', loss: { ca1: 0.06 }, gv: ['ca1', 'ca2', 'sub'], why: 'Neurons are kept. Granulovacuoles (blue dots) gather in CA1, CA2 and subiculum, also in healthy people.' },
];
const along = (p: [number, number][], t: number): [number, number, number] => { const k = clamp(t, 0, 0.9999) * (p.length - 1); const i = Math.floor(k), f = k - i; const a = p[i], b = p[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])]; };
const DOTS = SEC.map((s, k) => { const R = rng(k * 17 + 3); return Array.from({ length: s.n }, (_, i) => { const [x, y, a] = along(s.p, (i + R()) / s.n); const o = (R() - 0.5) * 2 * s.w; return { x: x - Math.sin(a) * o, y: y + Math.cos(a) * o, u: R(), a }; }); });
function Hippo({ ins, pick, onPick, names = true }: { ins: Insult; pick?: Sec; onPick?: (s: Sec) => void; names?: boolean }) {
  return (
    <svg viewBox="0 20 360 252" className="h-auto w-full" role="group" aria-label="Hippocampus cut across">
      <title>{names ? `Hippocampus, ${ins.name}` : 'Hippocampus, unknown pattern'}</title>
      <path d="M20 268C4 200 18 92 70 52C120 18 214 22 262 62C300 96 312 150 300 186C330 190 352 200 356 214V268Z" className="fill-muted" stroke="currentColor" strokeOpacity={0.25} />
      {SEC.map((s, k) => { const l = ins.loss[s.id] ?? 0; const d = curve(s.p); const on = pick === s.id; return (
        <g key={s.id} role={onPick ? 'button' : undefined} tabIndex={onPick ? 0 : undefined} aria-label={s.name} className={onPick ? 'cursor-pointer' : undefined} onClick={() => onPick?.(s.id)} onKeyDown={(e) => { if (onPick && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onPick(s.id); } }}>
          <path d={d} fill="none" stroke={on ? 'hsl(var(--primary))' : hsl(s.hue, 55, 62)} strokeOpacity={on ? 0.45 : 0.22} strokeWidth={s.w * 2 + 9} />
          {DOTS[k].map((q, i) => (q.u < l ? <path key={i} d={`M${(q.x - 1.4).toFixed(1)} ${(q.y - 1.4).toFixed(1)}l2.8 2.8`} stroke={hsl(350, 70, 55)} strokeWidth={0.8} opacity={0.55} /> : <ellipse key={i} cx={+q.x.toFixed(1)} cy={+q.y.toFixed(1)} rx={s.r * 1.25} ry={s.r} transform={`rotate(${Math.round((q.a * 180) / Math.PI + 90)} ${q.x.toFixed(1)} ${q.y.toFixed(1)})`} fill={hsl(262, 45, 55)} />))}
          {ins.gv?.includes(s.id) && DOTS[k].filter((_, i) => i % 4 === 0).map((q, i) => <circle key={`g${i}`} cx={+q.x.toFixed(1)} cy={+q.y.toFixed(1)} r={1.3} fill={hsl(200, 95, 72)} />)}
          <text x={s.lab[0]} y={s.lab[1]} fontSize={12} fontWeight={on ? 700 : 500} textAnchor="middle" fill="currentColor">{s.name}</text>
        </g>); })}
    </svg>
  );
}
function HippocampusMap() {
  const [id, setId] = useState('hs1'); const [sec, setSec] = useState<Sec>('ca1'); const [mode, setMode] = useState<'e' | 'q'>('e'); const q = useQuiz<string>(4); const pool = INSULT.filter((i) => i.id !== 'age' && i.id !== 'hypoxia'); const unk = pool[bag(pool.length, q.seed)]; const ins = mode === 'q' ? unk : INSULT.find((i) => i.id === id) ?? INSULT[0]; const s = SEC.find((x) => x.id === sec) ?? SEC[0]; const l = ins.loss[sec] ?? 0;
  return (
    <Frame id="hippocampus-map" title="The hippocampus and what kills it" sub="Tap a sector. Each dot stands for a group of neurons; a red stroke is a loss. Losses are drawn inside the published limits for each pattern." src={['nb-hs', 'nb-hs2', 'nb-hypox', 'nb-gvd']}>
      <div className="mb-3"><Segmented value={mode} options={[{ v: 'e', l: 'Explore' }, { v: 'q', l: 'Name the pattern' }]} onChange={setMode} /></div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Hippo ins={ins} pick={mode === 'e' ? sec : undefined} onPick={mode === 'e' ? setSec : undefined} names={mode === 'e' || q.guess !== null} /></div>
        <div className="min-w-0 space-y-3">
          {mode === 'e' ? <>
            <div className="flex flex-wrap gap-1.5">{INSULT.map((i) => <Chip key={i.id} on={i.id === id} onClick={() => setId(i.id)}>{i.name}</Chip>)}</div>
            <Verdict tone="info" title={ins.name}>{ins.why}</Verdict>
            <div className="grid gap-3 sm:grid-cols-2"><div><p className="font-semibold">{s.name}</p><p className="text-sm">{s.text}</p><p className="mt-1 text-sm text-muted-foreground">{l > 0.35 ? 'Here: heavy loss.' : l > 0 ? 'Here: little or no loss, within what the pattern allows.' : 'Here: kept.'}</p></div>{s.tissue && <div className="min-w-0"><Slide tissue={s.tissue} seed={2} title={`${s.name}, healthy, H&E`} /><p className="mt-1 text-center text-xs text-muted-foreground">healthy, H&E</p></div>}</div>
          </> : <>
            <Guess q={q} ask="A specimen from epilepsy surgery. Which pattern?" right={unk.id} options={pool.map((i) => ({ v: i.id, l: i.id === 'none' ? 'No sclerosis' : i.name }))} />
            {q.guess !== null && <Verdict tone={q.guess === unk.id ? 'ok' : 'stop'} title={unk.id === 'none' ? 'No sclerosis' : unk.name}>{unk.why}</Verdict>}
            {q.guess === null && <Verdict tone="info" title="Compare two sectors">Look at CA1 and CA4. Use CA2 as the inner standard: it is nearly always kept.</Verdict>}
            <Next onClick={q.next}>Next specimen</Next></>}
        </div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">More on surgery specimens: <Go id="epilepsy-tissue">epilepsy tissue</Go>.</p>
    </Frame>
  );
}

/* ───────────── 2d. cord levels ───────────── */
const TRACT: { id: string; name: string; hue: number; text: string }[] = [
  { id: 'dc', name: 'Back columns', hue: 205, text: 'Fine touch and position. At cervical level they split into two bundles: legs near the midline, arms outside.' },
  { id: 'cst', name: 'Lateral corticospinal', hue: 350, text: 'Voluntary movement. It gets thinner on the way down as fibers leave.' },
  { id: 'stt', name: 'Spinothalamic', hue: 130, text: 'Pain and temperature, crossed.' },
];
function Cord({ v, tracts, names }: { v: Level; tracts: boolean; names: boolean }) {
  const cx = 180, cy = 104; const h = v.horn, top = v.ry * 0.74, bot = v.ry * 0.6; const P = (s: number, x: number, y: number) => `${(cx + s * x).toFixed(1)} ${(cy + y).toFixed(1)}`; const bh = Math.max(3.5, h * 0.3);
  const half = (s: number) => `M${P(s, 0, -4)}L${P(s, 8, -5)}C${P(s, 11, -14)} ${P(s, 12 + h * 0.3, -top * 0.5)} ${P(s, 14 + h * 0.3, -top)}L${P(s, 14 + h * 0.3 + bh * 1.4, -top * 0.96)}C${P(s, 16 + h * 0.5 + bh, -top * 0.45)} ${P(s, 14 + h * 0.5 + bh, -8)} ${P(s, 13 + h * 0.7, -3)}${v.side ? `L${P(s, 26 + h * 0.5, 1)}L${P(s, 13 + h * 0.7, 6)}` : ''}C${P(s, 10 + h * 1.3, 9)} ${P(s, 11 + h * 1.4, bot * 0.75)} ${P(s, 9 + h * 0.8, bot)}C${P(s, 6 + h * 0.3, bot + 3)} ${P(s, 6, bot * 0.6)} ${P(s, 7, 8)}L${P(s, 0, 5)}Z`;
  return (
    <svg viewBox="70 30 220 148" className="h-auto w-full" role="img" aria-label={names ? `Cord at ${v.name}` : 'Cord at an unknown level'}>
      <title>{names ? `Spinal cord, ${v.name}` : 'Spinal cord, unknown level'}</title>
      <ellipse cx={cx} cy={cy} rx={v.rx} ry={v.ry} fill="#7fb4dc" stroke="#2d5f8a" strokeWidth={1.2} />
      <path d={`M${cx} ${cy + v.ry}V${cy + 12}`} stroke="hsl(var(--card))" strokeWidth={4} /><path d={`M${cx} ${cy - v.ry}V${cy - 8}`} stroke="#2d5f8a" strokeWidth={0.9} />
      {tracts && [1, -1].map((s) => <g key={s} opacity={0.75}><path d={`M${P(s, 2, -v.ry * 0.9)}L${P(s, 10 + h * 0.2, -v.ry * 0.85)}L${P(s, 7, -12)}L${P(s, 2, -12)}Z`} fill={hsl(205, 80, 45)} /><ellipse cx={cx + s * (v.rx * 0.67)} cy={cy - v.ry * 0.12} rx={v.rx * 0.13} ry={v.ry * 0.2} fill={hsl(350, 70, 55)} /><ellipse cx={cx + s * (v.rx * 0.68)} cy={cy + v.ry * 0.42} rx={v.rx * 0.11} ry={v.ry * 0.14} fill={hsl(130, 50, 42)} /></g>)}
      {[1, -1].map((s) => <path key={`h${s}`} d={half(s)} fill="#f0d3df" stroke="#a8728c" strokeWidth={1} />)}
      {[1, -1].map((s) => Array.from({ length: v.horn > 15 ? 7 : 3 }, (_, i) => <circle key={`${s}${i}`} cx={cx + s * (9 + h * (0.35 + 0.6 * ((i * 47 + s + 1) % 10) / 10))} cy={cy + bot * (0.45 + 0.4 * (((i * 71 + 3) % 10) / 10))} r={1.9} fill="#6c4a94" />))}
      {v.clarke && [1, -1].map((s) => <circle key={`k${s}`} cx={cx + s * 10.5} cy={cy - 9} r={3.6} fill="#8d5fb8" />)}
      <circle cx={cx} cy={cy} r={2.2} fill="#fdfbfc" stroke="#a8728c" />
      <text x={76} y={42} fontSize={10} fill="currentColor">back</text><text x={76} y={174} fontSize={10} fill="currentColor">front</text>
    </svg>
  );
}
function CordLevels() {
  const [i, setI] = useState(1); const [tr, setTr] = useState(false); const [mode, setMode] = useState<'e' | 'q'>('e'); const q = useQuiz<string>(5); const lv = mode === 'q' ? LEVELS[bag(4, q.seed)] : LEVELS[i]; const k = 0.94 + ((q.seed * 7) % 10) / 80; const v = mode === 'q' ? { ...lv, rx: lv.rx * k, ry: lv.ry * (2 - k) } : lv; const open = mode === 'e' || q.guess !== null;
  return (
    <Frame id="cord-levels" title="Which level of the cord?" sub="Read the outline, the front horn, the side horn and the coat of white matter. Shapes are schematic, all four to one scale." src={['nb-cord']}>
      <div className="mb-3"><Segmented value={mode} options={[{ v: 'e', l: 'Explore' }, { v: 'q', l: 'Name the level' }]} onChange={setMode} /></div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Cord v={v} tracts={tr} names={open} /><p className="text-xs text-muted-foreground">Blue: white matter on Luxol fast blue. Dark dots: motor neurons.{open && v.clarke ? ' Purple disc: Clarke nucleus.' : ''}</p></div>
        <div className="min-w-0 space-y-3">
          {mode === 'e' ? <><div className="flex flex-wrap gap-1.5">{LEVELS.map((l, j) => <Chip key={l.id} on={i === j} onClick={() => setI(j)}>{l.name}</Chip>)}</div><Verdict tone="info" title={lv.name}>{lv.note}</Verdict></>
            : <><Guess q={q} ask="Which level is this?" right={lv.id} options={LEVELS.map((l) => ({ v: l.id, l: l.name.split(' ')[0] }))} />{q.guess !== null && <Verdict tone={q.guess === lv.id ? 'ok' : 'stop'} title={lv.name}>{lv.note}</Verdict>}<Next onClick={q.next}>Next level</Next></>}
          <Toggle label="Show three tracts" on={tr} onChange={setTr} />
          {tr && <ul className="space-y-1 text-sm">{TRACT.map((t) => <li key={t.id} className="flex gap-2"><span className="mt-1 h-3 w-3 shrink-0 rounded" style={{ background: hsl(t.hue, 65, 48) }} /><span><span className="font-semibold">{t.name}.</span> {t.text}</span></li>)}</ul>}
          <p className="text-sm text-muted-foreground">The cord ends at L1 to L2 in adults and near the top of L3 in a young child, so a low needle is safer than a high one.</p>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2"><div className="min-w-0"><Slide tissue="cord-horn" seed={2} title="Anterior horn, H&E" /><p className="mt-1 text-center text-xs text-muted-foreground">Front horn, H&E</p></div><div className="min-w-0"><Slide tissue="cord-horn" seed={2} stain="lfb" title="Anterior horn, Luxol fast blue" /><p className="mt-1 text-center text-xs text-muted-foreground">The same, Luxol fast blue</p></div></div>
    </Frame>
  );
}

/* ───────────── 3a. the clock of injury ───────────── */
const CAST: { name: string[]; label: string; hue: number }[] = [
  { name: ['red neuron'], label: 'Red neurons', hue: 350 }, { name: ['neutrophil'], label: 'Neutrophils', hue: 275 }, { name: ['foamy macrophage'], label: 'Macrophages', hue: 38 }, { name: ['reactive astrocyte'], label: 'Plump astrocytes', hue: 320 }, { name: ['rod cell'], label: 'Active microglia', hue: 220 }, { name: ['neuron'], label: 'Living neurons', hue: 262 },
];
const STEPS_ = 24;
function ReactionClock() {
  const [t0, setT0] = useState(Math.round(sliderAt(40))); const c = useClock({ rate: 7, max: 100 - t0 }); const now = Math.min(100, t0 + c.t); const go = (v: number) => { c.reset(); setT0(clamp(v, 0, 100)); }; const [pan, setPan] = useState(true); const [guessing, setGuessing] = useState(false); const q = useQuiz<string>(2); const [stain, setStain] = useState('he');
  const sQ = pickFrom([sliderAt(2), sliderAt(40), sliderAt(140), sliderAt(250), sliderAt(500), sliderAt(8000)], q.seed, 5); const raw = guessing ? sQ : now; const st = Math.round((raw / 100) * STEPS_); const s = (st / STEPS_) * 100; const h = hoursAt(s); const isPan = guessing ? true : pan;
  const make = useMemo(() => (b: Parameters<typeof afterInjury>[0]) => afterInjury(b, h, isPan), [h, isPan]); const key = `nb-inj-${isPan ? 'p' : 's'}-${st}`; const seed = guessing ? 1 + (q.seed % 7) : 3; const fd = field(key, seed, make); const ph = phaseAt(h); const open = !guessing || q.guess !== null; const counts = CAST.map((k) => fd.cells.filter((x) => k.name.includes(x.k.name)).length); const mx = Math.max(60, ...counts);
  return (
    <Frame id="reaction-clock" title="The clock of injury" sub="One piece of cortex from the first hour to two years. Phases follow autopsy series; the picture between them is a teaching model." src={['nb-chuaqui', 'nb-mena', 'nb-hypox', 'nb-necro']}>
      <div className="mb-3"><Segmented value={guessing ? 'q' : 'e'} options={[{ v: 'e', l: 'Run the clock' }, { v: 'q', l: 'How old is it?' }]} onChange={(v) => { setGuessing(v === 'q'); c.setRunning(false); setStain('he'); }} /></div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Scope key={guessing ? `q${q.seed}` : 'run'} tissue={key} make={make} seed={seed} stains={['he', 'gfap', 'cd68', 'neun']} stain={stain} onStain={setStain} labels={false} title={open ? `Cortex ${spanWord(h)} after the event` : 'Infarct of unknown age'} /></div>
        <div className="min-w-0 space-y-3">
          {guessing ? <><Guess q={q} ask="How old is this infarct?" right={ph.id} options={PHASES.map((p) => ({ v: p.id, l: ({ none: 'Under 6 hours', red: '6 hours to 4 days', mac: '5 to 7 days', clean: '8 to 14 days', melt: '15 to 27 days', cave: 'Over a month' } as Record<string, string>)[p.id] }))} />{q.guess !== null && <Verdict tone={q.guess === ph.id ? 'ok' : 'stop'} title={`${spanWord(h)}: ${ph.name}`}>{ph.see} {ph.why}</Verdict>}<Next onClick={q.next}>Next infarct</Next></>
            : <>
              <Slider label="Time since the event" value={Math.round(now)} min={0} max={100} onChange={go} unit=" of 100" hint={`${spanWord(h)}. The scale is stretched: early hours get more room.`} />
              <div className="flex flex-wrap gap-1.5">{[['3 hours', 3], ['1 day', 24], ['3 days', 72], ['10 days', 240], ['2 months', 1460], ['2 years', 17520]].map(([l, v]) => <Chip key={l} on={Math.abs(sliderAt(v as number) - now) < 1.5} onClick={() => go(sliderAt(v as number))}>{l}</Chip>)}</div>
              <div className="flex flex-wrap gap-2"><Button variant="soft" onClick={() => { if (!c.running && now >= 99.5) { setT0(0); c.setT(0); } c.setRunning(!c.running); }}>{c.running ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> Run</>}</Button><Button variant="outline" onClick={() => go(0)}><RotateCcw className="h-4 w-4" /> Hour 1</Button></div>
              <Segmented value={pan ? 'p' : 's'} options={[{ v: 'p', l: 'Artery blocked: all cells die' }, { v: 's', l: 'Cardiac arrest: neurons die' }]} onChange={(v) => setPan(v === 'p')} />
              {pan ? <Verdict tone="info" title={`${spanWord(h)}: ${ph.name}`}>{ph.see} <span className="opacity-80">{ph.why}</span></Verdict> : <Verdict tone="info" title={`${spanWord(h)}: ${h < 6 ? 'too early to see' : h < 7 * 24 ? 'red neurons in an intact background' : h < 21 * 24 ? 'dead neurons are eaten, astrocytes grow' : 'fewer neurons, lasting gliosis'}`}>Only neurons die. Blood leukocytes hardly come, and no cavity forms. Microglia clear the dead within 7 to 9 days; gliosis stays.</Verdict>}</>}
        </div>
      </div>
      {open && <svg viewBox="0 0 360 106" className="mt-3 h-auto w-full" role="img" aria-label="Cells in this field"><title>Cells in this field, counted</title>{CAST.map((k, i) => { const y = 12 + i * 16; return <g key={k.label}><text x={104} y={y + 4} fontSize={10.5} textAnchor="end" fill="currentColor">{k.label}</text><rect x={110} y={y - 5} width={210} height={10} rx={3} className="fill-muted" /><rect x={110} y={y - 5} width={(210 * counts[i]) / mx} height={10} rx={3} fill={hsl(k.hue, 60, 55)} /><text x={326} y={y + 4} fontSize={10.5} fill="currentColor">{counts[i]}</text></g>; })}</svg>}
      <p className="mt-1 text-xs text-muted-foreground">The two series disagree: one saw no neutrophils after day 7, the other saw acute inflammation up to day 37. Report a range. More in <Go id="infarct">infarct</Go>.</p>
    </Frame>
  );
}

/* ───────────── 3b. real or artifact ───────────── */
const REAL: { tissue: string; real: boolean; name: string; why: string }[] = [
  { tissue: 'red-neuron', real: true, name: 'Red neurons', why: 'Pink bodies, no nucleolus, pale bubbly neuropil round them. These cells died while the blood still flowed.' },
  { tissue: 'dark-neuron', real: false, name: 'Dark neurons', why: 'Purple, not pink, with corkscrew dendrites and a healthy background. Somebody touched the brain before it was fixed.' },
  { tissue: 'nb-autolysis', real: false, name: 'Autolysis of the granular layer', why: 'One layer has faded as a whole, no cell reacts, Purkinje cells still stand. The body lay too long before the brain was fixed.' },
  { tissue: 'nb-vacuole', real: false, name: 'Vacuoles from processing', why: 'Holes of every size, spread at random, without debris or macrophages.' },
  { tissue: 'nb-debris', real: true, name: 'Macrophages full of myelin', why: 'The clear round things have a nucleus, a border and grains inside. They are cells that eat, and CD68 proves it.' },
  { tissue: 'spheroids', real: true, name: 'Axonal spheroids', why: 'Smooth pink swellings on fibers, positive for beta-APP and neurofilament.' },
  { tissue: 'chromatolysis', real: true, name: 'Chromatolysis', why: 'Swollen body, pale center, nucleus at the edge. A living answer to an injured axon.' },
  { tissue: 'white', real: false, name: 'Halos round oligodendrocytes', why: 'The cells are normal. The clear rings come from fixation and are missing in a frozen section.' },
  { tissue: 'nb-ferruginated', real: true, name: 'Ferruginated neurons', why: 'Crusted dead neurons in a field of gliosis: an old injury.' },
  { tissue: 'microglial-nodule', real: true, name: 'Microglial nodule', why: 'A cluster of rod nuclei round a dying neuron. Artifacts do not attract cells.' },
  { tissue: 'nb-bergmann', real: true, name: 'Bergmann gliosis', why: 'Purkinje cells are missing and astrocytes fill their row. That takes time in a living brain.' },
];
function RealOrArtifact() {
  const q = useQuiz<'real' | 'art'>(14); const it = REAL[bag(REAL.length, q.seed)]; const right = it.real ? 'real' : 'art'; const open = q.guess !== null;
  return (
    <Frame id="real-or-artifact" title="Real change or artifact?" sub="Did it happen in the living brain, or on the way to the slide? New field each time." src={['nb-dark', 'nb-hypox', 'nb-artif', 'nb-halo']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Scope key={q.seed} tissue={it.tissue} seed={1 + (q.seed % 8)} labels={open} start={{ x: 170, y: 130, w: 380 }} title={open ? it.name : 'Unknown change'} /></div>
        <div className="min-w-0 space-y-3">
          <Guess q={q} ask="What is the change you see?" right={right} options={[{ v: 'real', l: 'Real: it happened in life' }, { v: 'art', l: 'Artifact: it was made later' }]} />
          {open ? <Verdict tone={q.guess === right ? 'ok' : 'stop'} title={`${it.name}: ${it.real ? 'real' : 'artifact'}`}>{it.why}</Verdict> : <Verdict tone="info" title="Three tests"><ul className="list-disc pl-4"><li>Color: dead neurons are pink, squeezed ones purple.</li><li>Company: do microglia, macrophages or astrocytes react?</li><li>Pattern: real injury picks a cell type or a territory, artifact does not.</li></ul></Verdict>}
          <Next onClick={q.next} />
          {open && <div className="grid grid-cols-2 gap-2"><div className="min-w-0"><Slide tissue="red-neuron" seed={2} view={{ x: 220, y: 160, w: 180 }} title="Red neurons, real" /><p className="mt-1 text-center text-xs">Real: red, pale halo</p></div><div className="min-w-0"><Slide tissue="dark-neuron" seed={2} view={{ x: 220, y: 160, w: 180 }} title="Dark neurons, artifact" /><p className="mt-1 text-center text-xs">Artifact: purple, corkscrew</p></div></div>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3c. what caused it ───────────── */
const CAUSE: Item[] = [
  { id: 'nh3', tissue: 'alz2', label: 'High ammonia', clue: 'Large clear nuclei in pairs: Alzheimer type II astrocytes.', near: ['virus', 'arrest'], more: <>Ask about the liver, and in a newborn about the urea cycle. See <Go id="toxic-metabolic">toxic and metabolic</Go>.</>, start: { x: 180, y: 130, w: 380 } },
  { id: 'cut', tissue: 'chromatolysis', label: 'A cut nerve or root', clue: 'Swollen motor neurons with a pale center and the nucleus at the edge: chromatolysis.', near: ['virus', 'arrest'], more: 'Look at the root and the nerve of that level.' },
  { id: 'virus', tissue: 'microglial-nodule', label: 'A virus or antibody attack', clue: 'Microglial nodules with neuronophagia, and lymphocytes round a vessel.', near: ['arrest', 'nh3'], more: <>Next: virus stains and PCR. See <Go id="virus-brain">viruses</Go>.</> },
  { id: 'stretch', tissue: 'spheroids', label: 'Axons torn or blocked', clue: 'Pink swellings along the fibers: cargo has piled up. Beta-APP makes them brown.', near: ['demy', 'cut'], more: <>Torn by stretch, or blocked at the edge of an infarct. The pattern decides: <Go id="head-injury">head injury</Go>.</> },
  { id: 'slow', tissue: 'nb-rosenthal', label: 'A slow lesion next door', clue: 'Dense hair-like gliosis with Rosenthal fibers, few nuclei, no mitoses.', near: ['demy', 'stretch'], more: 'Find the neighbor: syrinx, craniopharyngioma, hemangioblastoma. Then exclude pilocytic astrocytoma.' },
  { id: 'purk', tissue: 'nb-bergmann', label: 'Loss of Purkinje cells, weeks ago', clue: 'A band of astrocyte nuclei where the Purkinje row should be: Bergmann gliosis.', near: ['arrest', 'nh3'], more: 'Ask first about a past cardiac arrest: Purkinje cells are among the most sensitive neurons.' },
  { id: 'inf10', tissue: 'nb-infarct-10d', label: 'A blocked artery, 10 days ago', clue: 'Foamy macrophages, neuron ghosts, new vessels, plump astrocytes, no neutrophils.', near: ['demy', 'arrest'], more: 'The axons are gone too. That separates it from demyelination.' },
  { id: 'arrest', tissue: 'red-neuron', label: 'Blood flow stopped a day ago', clue: 'Red neurons in number. At least about 6 hours have passed.', near: ['virus', 'inf10'], start: { x: 180, y: 130, w: 380 }, more: 'Check CA1 and the Purkinje cells next.' },
  { id: 'demy', tissue: 'nb-debris', label: 'Myelin is being destroyed', clue: 'Macrophages stuffed with myelin debris, reactive astrocytes, lymphocytes round vessels.', near: ['inf10', 'slow'], more: <>Ask for neurofilament: if the axons are kept, it is demyelination. See <Go id="ms-plaque">MS plaque</Go>.</> },
  { id: 'oldinf', tissue: 'nb-infarct-old', label: 'An infarct more than a year ago', clue: 'A cavity with thin strands and a wall of glial fibers.', near: ['inf10', 'slow'] },
  { id: 'old', tissue: 'nb-amylacea', label: 'Nothing but age', clue: 'Corpora amylacea under the pia, in an otherwise quiet cortex.', near: ['virus', 'slow'], more: 'No treatment, no further stains.' },
];
const ReactionMatch = () => <Frame id="reaction-match" title="What caused this?" sub="Each slide shows one reaction. Name the cause, then read what to do next." src={['nb-alz2', 'nb-chroma', 'nb-nodule', 'nb-rosen', 'nb-chuaqui']}><SlideQuiz items={CAUSE} ask="What did this?" first={7} foot="Name the reacting cell first: neuron, astrocyte, microglia, macrophage or axon. Then ask what makes that cell react." /></Frame>;

export const TOOLS_NB: Record<string, () => ReactElement> = {
  'cell-spotter': () => <CellSpotter />,
  'cell-stain-grid': () => <StainGrid />,
  'scale-ruler': () => <ScaleRuler />,
  'where-am-i': () => <WhereAmI />,
  'hippocampus-map': () => <HippocampusMap />,
  'myelin-clock': () => <MyelinClock />,
  'cord-levels': () => <CordLevels />,
  'reaction-clock': () => <ReactionClock />,
  'real-or-artifact': () => <RealOrArtifact />,
  'reaction-match': () => <ReactionMatch />,
};
