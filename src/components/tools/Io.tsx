/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Check, Shuffle, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { CnvPlot } from '@/components/micro/CnvPlot';
import { Scope } from '@/components/micro/Scope';
import { Slide } from '@/components/micro/Slide';
import { TISSUES } from '@/micro';
import { freeze } from '@/micro/recipes/io';
import { STAINS } from '@/micro/stains';
import { focal, log2of, type Seg } from '@/lib/cnv';
import { pathOf } from '@/lib/plot';
import { rng } from '@/lib/skin';
import { clamp, cn, wordTone } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import { CLASSES, LAYERS, SIGS, START, WHO_CASES, WHO_NAMES, band, build, cloud, copiesOf, deepCase, detect, fullName, gates, label, needPurity, place, reportCase, share, signature, triage, whoCase, type Band, type Bin, type Family, type Sig, type Susp, type Tri, type WhoIn, type WhoOut } from '@/lib/clinical/io';

const hsl = (h: number, s = 65, l = 50) => `hsl(${h} ${s}% ${l}%)`;
const Go = ({ id, children }: { id: string; children: ReactNode }) => <Link to={`/learn/${id}`} className="font-medium text-primary hover:underline">{children}</Link>;
function Chip({ on, onClick, children, disabled, tone }: { on: boolean; onClick: () => void; children: ReactNode; disabled?: boolean; tone?: 'right' | 'wrong' }) {
  return <button type="button" aria-pressed={on} disabled={disabled} onClick={onClick} className={cn('inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-left text-xs transition sm:text-sm', on ? 'border-primary bg-primary/15 font-semibold' : 'hover:bg-muted', tone === 'right' && 'border-emerald-500 ring-2 ring-emerald-500', tone === 'wrong' && 'border-rose-500 ring-2 ring-rose-500')}>{tone === 'right' && <Check className="h-3.5 w-3.5 shrink-0" />}{tone === 'wrong' && <X className="h-3.5 w-3.5 shrink-0" />}{children}</button>;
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
const Next = ({ onClick, children = 'Next one' }: { onClick: () => void; children?: ReactNode }) => <Button variant="outline" onClick={onClick}><Shuffle className="h-4 w-4" /> {children}</Button>;
const Rows = ({ rows }: { rows: [string, ReactNode][] }) => <dl className="space-y-1 text-sm">{rows.map(([a, b]) => <div key={a} className="flex justify-between gap-3 border-b border-dashed pb-1"><dt className="shrink-0 text-muted-foreground">{a}</dt><dd className="min-w-0 text-right font-medium">{b}</dd></div>)}</dl>;
const Note = ({ children }: { children: ReactNode }) => <p className="text-xs text-muted-foreground">{children}</p>;
/** n different items, the right one among them, in a mixed order that depends on the seed */
function mixed<T>(all: readonly T[], right: T, n: number, seed: number): T[] { const R = rng(seed * 97 + 5); const rest = all.filter((x) => x !== right); for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; } const out = rest.slice(0, n - 1); out.splice(Math.floor(R() * n), 0, right); return out; }
/** walks a list so that no two neighbors are equal and every item comes round */
const turn = <T,>(a: readonly T[], seed: number, k: number): T => a[(((seed * k + 1) % a.length) + a.length) % a.length];
const sgn = (v: number, d = 2) => `${v >= 0 ? '+' : ''}${v.toFixed(d)}`;

/* ───────────── 1a. the smear bench ───────────── */
type Way = 'fibril' | 'bare' | 'clump' | 'single' | 'whorl' | 'film' | 'crowd' | 'rope';
const WAYS: Record<Way, { l: string; why: string }> = {
  fibril: { l: 'Fibrils, soft edge', why: 'Glial processes hold the cells in a web. The film thins out like smoke.' }, bare: { l: 'Bare round nuclei, few fibrils', why: 'The cells have almost no processes, so nuclei scatter evenly and a capillary net stays behind.' },
  clump: { l: 'Sticky clumps', why: 'Cell junctions hold epithelium together. The glass between the clumps is clean.' }, single: { l: 'Single loose cells', why: 'Nothing joins blood-borne cells to each other.' }, whorl: { l: 'Sheets and whorls', why: 'Wide thin bodies wrap round each other and tear away in sheets.' },
  film: { l: 'Even flat film', why: 'Soft tissue with loose contacts: every cell slides away from the next and lies flat.' }, crowd: { l: 'Crowds of dark nuclei', why: 'So little cell body that nuclei press against each other.' }, rope: { l: 'Ropes that will not part', why: 'Collagen and basement membrane bind the cells. The smear tears instead of spreading.' },
};
interface Smear { k: string; l: string; way: Way; clue: string; mimic: string; say: string; stain: string; zoom: number }
const SMEARS: Smear[] = [
  { k: 'smear-astro', l: 'Diffuse astrocytoma', way: 'fibril', clue: 'Irregular, sausage-shaped nuclei, more of them than gliosis has, caught in fine fibrils.', mimic: 'Gliosis: fewer cells, even spacing, many long processes on each.', say: '"Lesional. Diffuse glioma."', stain: 'idh', zoom: 180 },
  { k: 'smear-gbm', l: 'Glioblastoma', way: 'fibril', clue: 'Nuclei of every size in coarse fibrils, thick vessels, necrosis.', mimic: 'Small cell glioblastoma has few fibrils and is called carcinoma.', say: '"Lesional. High-grade glioma."', stain: 'gfap', zoom: 180 },
  { k: 'smear-oligo', l: 'Oligodendroglioma', way: 'bare', clue: 'Round, smooth, even nuclei. Hardly any fibrils, no halos.', mimic: 'Pituitary tumor and neurocytoma: look for stippled chromatin and a cell body.', say: '"Lesional. Diffuse glioma, type after the stains."', stain: 'idh', zoom: 180 },
  { k: 'smear-met', l: 'Metastatic carcinoma', way: 'clump', clue: 'Cells hold on to each other, borders are sharp, nucleoli stand out.', mimic: 'Meningioma also smears in groups, with soft shared borders and nuclear holes.', say: '"Carcinoma. Please take it out whole."', stain: 'ck', zoom: 180 },
  { k: 'smear-lymphoma', l: 'Large B cell lymphoma', way: 'single', clue: 'Large nuclei with nucleoli, a thin blue rim, and blue drops between the cells.', mimic: 'Macrophages are single too, with foamy bodies and small bland nuclei.', say: '"Lymphoma likely. Enough tissue, please stop."', stain: 'cd20', zoom: 180 },
  { k: 'smear-meningioma', l: 'Meningioma', way: 'whorl', clue: 'Oval pale nuclei in wide soft bodies. Some nuclei have a hole.', mimic: 'Schwannoma: ropes, sharper spindle nuclei, no whorls.', say: '"Meningioma."', stain: 'sstr2', zoom: 380 },
  { k: 'smear-pitnet', l: 'Pituitary tumor', way: 'film', clue: 'One cell type, round nuclei, salt-and-pepper chromatin.', mimic: 'Normal gland: small groups of mixed cell types that do not spread so evenly.', say: '"Pituitary tumor."', stain: 'syn', zoom: 180 },
  { k: 'smear-medullo', l: 'Medulloblastoma', way: 'crowd', clue: 'Small dark nuclei, almost no body, many mitoses and dying cells.', mimic: 'Lymphoma: cells lie apart, with blue drops. Small cell carcinoma: an adult.', say: '"Embryonal tumor. Go on with the resection."', stain: 'syn', zoom: 180 },
  { k: 'smear-gliosis', l: 'Reactive gliosis', way: 'fibril', clue: 'Few cells, evenly spaced. Each astrocyte has a full body and many long processes.', mimic: 'Low-grade astrocytoma: more nuclei, irregular, without the big star-shaped body.', say: '"Gliosis only. This may be the edge, please go deeper."', stain: 'ki67', zoom: 180 },
  { k: 'smear-demyelination', l: 'Demyelination', way: 'single', clue: 'Many single foamy cells with crisp borders, a few reactive astrocytes, lymphocytes.', mimic: 'Low-grade glioma is the commonest wrong call. Infarct has macrophages as well.', say: '"Macrophages. Demyelination possible, please stop."', stain: 'cd68', zoom: 180 },
  { k: 'smear-abscess', l: 'Abscess', way: 'single', clue: 'Neutrophils with lobed nuclei in debris.', mimic: 'Necrotic tumor with a few neutrophils. Keep looking for tumor cells.', say: '"Pus. Please send a sterile sample for culture."', stain: 'gram', zoom: 180 },
  { k: 'io-smear-pilo', l: 'Pilocytic astrocytoma', way: 'fibril', clue: 'Very long hairs at each end of bland nuclei, bright corkscrew rods.', mimic: 'Gliosis with Rosenthal fibers round a craniopharyngioma or cyst.', say: '"Lesional. Low-grade glioma, piloid."', stain: 'gfap', zoom: 180 },
  { k: 'io-smear-schwann', l: 'Schwannoma', way: 'rope', clue: 'Thin bent nuclei locked in thick ropes, empty glass between.', mimic: 'Fibrous meningioma. It went wrong both ways in published series.', say: '"Spindle cell tumor, schwannoma likely. A frozen section will help."', stain: 'sox10', zoom: 380 },
];
const SM = Object.fromEntries(SMEARS.map((s) => [s.k, s]));
/** the two glasses drawn apart: what the crumb does. t = 0 to 1 */
function Pull({ way, t }: { way: Way; t: number }) {
  const cells = useMemo(() => { const R = rng(41); return Array.from({ length: 46 }, (_, i) => { const a = R() * 6.28, d = Math.sqrt(R()); const g = i % 5; const gx = 78 + g * 52, gy = [34, 74, 48, 82, 40][g]; const fx = way === 'clump' || way === 'rope' ? gx + Math.cos(a) * d * (way === 'rope' ? 22 : 16) : way === 'whorl' ? gx + Math.cos(i * 0.9) * (6 + (i % 3) * 6) : 40 + R() * 284; const fy = way === 'clump' || way === 'rope' ? gy + Math.sin(a) * d * (way === 'rope' ? 7 : 14) : way === 'whorl' ? gy + Math.sin(i * 0.9) * (5 + (i % 3) * 5) : way === 'crowd' ? 26 + R() * 64 : 22 + R() * 74; return { x0: 180 + Math.cos(a) * d * 17, y0: 58 + Math.sin(a) * d * 14, fx, fy, a: R() * 180 }; }); }, [way]);
  const at = cells.map((c) => ({ x: c.x0 + (c.fx - c.x0) * t, y: c.y0 + (c.fy - c.y0) * t, a: c.a })); const web = way === 'fibril' ? at.flatMap((p, i) => at.slice(i + 1).filter((q) => Math.hypot(p.x - q.x, p.y - q.y) < 40).map((q) => `M${p.x.toFixed(1)} ${p.y.toFixed(1)}L${q.x.toFixed(1)} ${q.y.toFixed(1)}`)).join('') : '';
  const body = { fibril: 0, bare: 0, clump: 8, single: 6.5, whorl: 9, film: 7.5, crowd: 0, rope: 0 }[way]; const r = way === 'crowd' ? 4.4 : 3.6;
  return (
    <svg viewBox="0 0 360 122" className="h-auto w-full" role="img" aria-label={`Drawing of a smear: ${WAYS[way].l}`}><title>{`Drawing of a smear: ${WAYS[way].l}`}</title>
      <rect x={20} y={12} width={320} height={94} rx={4} fill="hsl(var(--muted))" stroke="currentColor" strokeOpacity={0.3} /><rect x={20 + t * 316} y={6} width={Math.max(0, 320 - t * 316)} height={106} rx={4} fill={hsl(200, 60, 60)} fillOpacity={0.14} stroke={hsl(200, 50, 50)} />
      {web && <path d={web} stroke={hsl(330, 45, 60)} strokeWidth={0.9} fill="none" strokeOpacity={0.7} />}{way === 'rope' && [0, 1, 2, 3, 4].map((g) => <ellipse key={g} cx={180 + (78 + g * 52 - 180) * t} cy={58 + ([34, 74, 48, 82, 40][g] - 58) * t} rx={27} ry={10} fill={hsl(330, 55, 72)} fillOpacity={0.55} />)}
      {at.map((p, i) => <g key={i}>{body > 0 && <circle cx={p.x} cy={p.y} r={body} fill={way === 'single' ? hsl(255, 45, 72) : hsl(335, 60, 76)} fillOpacity={0.6} />}<ellipse cx={p.x} cy={p.y} rx={way === 'rope' ? 6 : way === 'fibril' ? 4.6 : r} ry={way === 'rope' ? 1.7 : way === 'fibril' ? 2.8 : r} transform={`rotate(${way === 'rope' ? (i % 5) * 6 - 12 : p.a.toFixed(0)} ${p.x.toFixed(1)} ${p.y.toFixed(1)})`} fill={hsl(255, 45, way === 'crowd' ? 34 : 45)} /></g>)}
      <text x={180} y={120} fontSize={10.5} textAnchor="middle" fill="currentColor">{t < 0.15 ? 'the crumb, pressed between two glasses' : t < 0.85 ? 'drawing the glasses apart' : WAYS[way].l}</text>
    </svg>
  );
}
function SmearTool() {
  const [mode, setMode] = useState<'see' | 'quiz'>('see'); const [k, setK] = useState('smear-astro'); const [sd, setSd] = useState(1); const [t, setT] = useState(100); const a = useQuiz<Way>(2); const b = useQuiz<string>(2); const quiz = mode === 'quiz';
  const right = turn(SMEARS, b.seed, 5); const s = quiz ? right : SM[k]; const open = !quiz || !!b.guess; const ways = mixed(Object.keys(WAYS) as Way[], right.way, 4, a.seed); const names = mixed(SMEARS.map((x) => x.k), right.k, 4, b.seed + 7); const next = () => { a.next(); b.next(); };
  return (
    <Frame id="smear-bench" title="The smear bench" sub="First how it spreads, then what it is. Every smear is generated: a model of the look, not a photograph." src={['io-cyto', 'io-sq75', 'io-sf96']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'see', l: 'Learn' }, { v: 'quiz', l: 'On call' }]} onChange={setMode} />
      {!quiz && <div className="mt-3 flex flex-wrap gap-1.5">{SMEARS.map((x) => <Chip key={x.k} on={x.k === k} onClick={() => setK(x.k)}>{x.l}</Chip>)}</div>}
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Scope key={`${s.k}-${mode}-${quiz ? b.seed : sd}`} tissue={s.k} seed={quiz ? b.seed + 30 : sd} labels={open} stains={open ? undefined : ['he']} title={open ? `Smear: ${s.l}` : 'Smear from the operating room'} /></div>
        <div className="min-w-0 space-y-3">
          {!quiz && <><Pull way={s.way} t={t / 100} /><Slider label="Draw the glasses apart" value={t} min={0} max={100} unit="%" onChange={setT} /></>}
          {quiz && <Guess q={a} ask="1. How does it spread?" options={ways.map((v) => ({ v, l: WAYS[v].l }))} right={right.way} />}
          {quiz && a.guess && <p className="text-sm" aria-live="polite">{WAYS[right.way].why}</p>}
          {quiz && a.guess && <Guess q={b} ask="2. What is it? Go to high power." options={names.map((v) => ({ v, l: SM[v].l }))} right={right.k} />}
          {open && <><Verdict tone={!quiz ? 'info' : b.guess === right.k ? 'ok' : 'warn'} title={`${s.l}: ${WAYS[s.way].l.toLowerCase()}`}>{s.clue}</Verdict>{!quiz && <p className="text-sm">{WAYS[s.way].why}</p>}<Rows rows={[['Say to the surgeon', s.say], ['Stain to confirm', STAINS[s.stain].name]]} /><p className="text-sm"><span className="font-semibold">Mix-up:</span> {s.mimic}</p>{quiz ? <Next onClick={next}>Next smear</Next> : <Next onClick={() => setSd((v) => v + 1)}>Another smear of this kind</Next>}</>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1b. the frozen call ───────────── */
type Call = 'none' | 'gliosis' | 'glioma' | 'high' | 'met' | 'lymph' | 'infl' | 'treat';
const CALLS: Record<Call, string> = {
  none: '"Normal brain. You are not in the lesion yet."', gliosis: '"Reactive gliosis only. Perhaps the edge."', glioma: '"Lesional. Diffuse glioma, type and grade later."', high: '"Lesional. High-grade glioma."', met: '"Carcinoma."', lymph: '"Lymphoma likely."', infl: '"Macrophages and lymphocytes. Tumor not seen."', treat: '"Mostly necrosis and treatment change."',
};
type Act = 'deeper' | 'formalin' | 'whole' | 'stop' | 'fresh' | 'viable';
const ACTS: Record<Act, string> = { deeper: 'Ask for a deeper sample', formalin: 'Enough: the rest unfrozen into formalin', whole: 'Resect it whole, then formalin', stop: 'Stop: fresh cells for flow, the rest in formalin', fresh: 'Stop: fresh tissue to microbiology, the rest in formalin', viable: 'Ask for cellular areas away from the necrosis' };
interface Fro { k: string; story: string; call: Call; act: Act; why: string; trap: Call; trapWhy: string }
const FROZEN: Fro[] = [
  { k: 'frozen-glioma', story: 'A 36-year-old with a seizure. Frontal lesion, bright on FLAIR, no contrast uptake.', call: 'glioma', act: 'formalin', why: 'Too many nuclei, unevenly spaced, irregular, in a fibrillary background. That survives the ice.', trap: 'high', trapWhy: 'Dark angular nuclei are the work of freezing. No mitoses, vessels or necrosis here: do not grade it up.' },
  { k: 'frozen-normal', story: 'A 52-year-old. Needle biopsy of a 2 cm deep lesion. First core.', call: 'none', act: 'deeper', why: 'Small round nuclei in rows along the fibers, evenly spaced: white matter.', trap: 'glioma', trapWhy: 'Rows of oligodendrocytes are normal. Count them against the white matter you know.' },
  { k: 'io-frozen-cortex', story: 'A 27-year-old. Temporal lesion, first piece from the surface.', call: 'none', act: 'deeper', why: 'Neurons in layers, all pointing to the surface, with calm glia between.', trap: 'glioma', trapWhy: 'Neurons that keep their order mean that no tumor has pushed them apart.' },
  { k: 'io-frozen-gbm', story: 'A 66-year-old with a ring-enhancing temporal mass.', call: 'high', act: 'formalin', why: 'Mixed nuclei, piled-up vessels, necrosis with a fence of nuclei.', trap: 'met', trapWhy: 'Carcinoma keeps nests and cell borders. Here the cells melt into fibrils.' },
  { k: 'io-frozen-gliosis', story: 'A 45-year-old. Piece from the rim of an enhancing lesion.', call: 'gliosis', act: 'deeper', why: 'Plump astrocytes at even distances, bland nuclei, swollen background with holes from ice.', trap: 'glioma', trapWhy: 'Even spacing and a full cell body speak for reaction. Ice holes are not microcysts.' },
  { k: 'io-frozen-oligo', story: 'A 48-year-old with a calcified frontal tumor.', call: 'glioma', act: 'formalin', why: 'Round nuclei and a net of thin capillaries. No halos, because nothing has seen formalin.', trap: 'lymph', trapWhy: 'The cells are even, small, without nucleoli, and do not gather round vessels.' },
  { k: 'io-frozen-met', story: 'A 61-year-old smoker. Two round lesions at the gray-white border.', call: 'met', act: 'whole', why: 'Nests of large cells with borders, set apart from the tissue round them.', trap: 'high', trapWhy: 'No fibrils run between the cells, and the nests have an outline.' },
  { k: 'io-frozen-lymphoma', story: 'A 70-year-old. Lesion beside the ventricle, bright and even contrast.', call: 'lymph', act: 'stop', why: 'Large loose cells in sleeves round the vessels and in the brain between.', trap: 'infl', trapWhy: 'Inflammation brings small mature lymphocytes. These nuclei are twice that size with nucleoli.' },
  { k: 'io-frozen-plaque', story: 'A 31-year-old. White matter lesion, open ring of contrast, little mass effect.', call: 'infl', act: 'fresh', why: 'Foamy macrophages everywhere, lymphocyte cuffs, spaced astrocytes: demyelination possible, infection to exclude.', trap: 'glioma', trapWhy: 'The commonest wrong name for this lesion. An untreated diffuse glioma has no sheets of macrophages.' },
  { k: 'io-frozen-radio', story: 'A 58-year-old, glioblastoma treated with radiotherapy 14 months ago. New contrast uptake.', call: 'treat', act: 'viable', why: 'A broad pale dead zone, glassy vessels, few living cells. One piece cannot exclude tumor elsewhere.', trap: 'high', trapWhy: 'This necrosis has no crowded fence of nuclei, and the vessels are scarred, not piled up.' },
];
function FrozenTool() {
  const a = useQuiz<Call>(1), b = useQuiz<Act>(1); const c = turn(FROZEN, a.seed, 3); const calls = useMemo(() => { const o = mixed(Object.keys(CALLS) as Call[], c.call, 4, a.seed + 3); if (!o.includes(c.trap)) o[o.findIndex((x) => x !== c.call)] = c.trap; return o; }, [c, a.seed]); const acts = mixed(Object.keys(ACTS) as Act[], c.act, 3, a.seed + 11);
  return (
    <Frame id="frozen-call" title="The frozen call" sub="A new frozen section every time. Choose the sentence for the surgeon, then what happens to the tissue." src={['io-conc', 'io-ice', 'io-smear81', 'io-tdl']}>
      <div className="rounded-xl bg-muted/60 p-3 text-sm"><span className="font-semibold">From the operating room:</span> {c.story}</div>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Scope key={`${c.k}-${a.seed}`} tissue={c.k} seed={a.seed + 12} labels={!!a.guess} title={a.guess ? TISSUES[c.k].name : 'Frozen section'} stains={['he']} /></div>
        <div className="min-w-0 space-y-3">
          <Guess q={a} ask="1. What do you say?" options={calls.map((v) => ({ v, l: CALLS[v] }))} right={c.call} />
          {a.guess && <Verdict tone={a.guess === c.call ? 'ok' : 'warn'} title={TISSUES[c.k].name}>{c.why} {a.guess !== c.call && a.guess === c.trap ? c.trapWhy : ''}</Verdict>}
          {a.guess && <Guess q={b} ask="2. And the tissue?" options={acts.map((v) => ({ v, l: ACTS[v] }))} right={c.act} />}
          {b.guess && <><p className="text-sm"><span className="font-semibold">Trap in this case:</span> {c.trapWhy}</p><Next onClick={() => { a.next(); b.next(); }}>Next frozen section</Next></>}
          {!a.guess && <Note>Ask in this order: is it brain, is it lesional, is it glial, is there anything that ice cannot fake (mitoses, vessels, necrosis, macrophages)?</Note>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1c. ice ───────────── */
const ICE: { k: string; l: string; wet: number; note: string }[] = [
  { k: 'oligo', l: 'Oligodendroglioma', wet: 0.5, note: 'Formalin makes the halo. The cryostat takes it away and bends the round nucleus: it now passes for an astrocytoma.' }, { k: 'gliosis', l: 'Gliosis', wet: 0.75, note: 'Swollen tissue holds more water and grows more ice. Holes plus dark nuclei are the classic false low-grade glioma.' },
  { k: 'white', l: 'White matter', wet: 0.5, note: 'Even normal white matter looks restless. The rows of oligodendrocytes give it away.' }, { k: 'astro2', l: 'Astrocytoma, grade 2', wet: 0.6, note: 'Darker, more angular nuclei push the eye toward a higher grade. Count mitoses, not darkness.' },
];
function IceTool() {
  const [k, setK] = useState('oligo'); const [speed, setSpeed] = useState(3); const [size, setSize] = useState(6); const x = ICE.find((i) => i.k === k) ?? ICE[0]; const ice = clamp(((10 - speed) / 10) * 0.85 + (size - 2) * 0.035, 0, 1); const step = Math.round(ice * 10) / 10; const key = `io-ice-${k}-${step}`; const make = useMemo(() => freeze(TISSUES[k].make, step, x.wet), [k, step, x.wet]); const r = 1.2 + 15 * step * step + 4 * step; const close = { x: 200, y: 150, w: 300 };
  return (
    <Frame id="ice-artifact" title="What ice does to a nucleus" sub="The same tissue twice: fixed in formalin, and frozen your way. Crystal size is a teaching model." src={['io-ice', 'io-pofro', 'io-oligo']}>
      <div className="flex flex-wrap gap-1.5">{ICE.map((i) => <Chip key={i.k} on={i.k === k} onClick={() => setK(i.k)}>{i.l}</Chip>)}</div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <figure className="min-w-0"><Slide tissue={k} seed={4} view={close} title={`${x.l}, formalin and paraffin`} /><figcaption className="mt-1 text-xs text-muted-foreground">Formalin and paraffin</figcaption></figure>
        <figure className="min-w-0"><Slide tissue={key} make={make} seed={4} view={close} title={`${x.l}, frozen section`} /><figcaption className="mt-1 text-xs text-muted-foreground">Frozen section of the same tissue</figcaption></figure>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2"><Slider label="Freezing speed (1 slow, 10 snap)" value={speed} min={1} max={10} onChange={setSpeed} /><Slider label="Size of the piece" value={size} min={2} max={12} unit=" mm" onChange={setSize} hint="3 to 5 mm at most is the advice" /></div>
      <div className="mt-3 grid gap-3 md:grid-cols-[2fr_3fr]">
        <div className="min-w-0"><svg viewBox="0 0 360 96" className="h-auto w-full" role="img" aria-label="Ice crystal beside a nucleus"><title>Ice crystal beside a nucleus</title><circle cx={90} cy={42} r={18} fill={hsl(255, 40, 50)} /><text x={90} y={84} fontSize={11} textAnchor="middle" fill="currentColor">nucleus, 9 µm</text><ellipse cx={240} cy={42} rx={clamp(r * 4.2, 2, 84)} ry={clamp(r * 2, 1.5, 38)} fill={hsl(200, 75, 72)} stroke={hsl(205, 60, 45)} /><text x={240} y={84} fontSize={11} textAnchor="middle" fill="currentColor">{`largest crystals, about ${Math.round(r * 4)} µm long`}</text></svg></div>
        <Verdict tone={step < 0.25 ? 'ok' : step < 0.55 ? 'warn' : 'stop'} title={step < 0.25 ? 'Readable' : step < 0.55 ? 'Read with care' : 'Do not grade this'}>{step < 0.25 ? 'Small crystals, nuclei still trustworthy. The halo is gone all the same.' : step < 0.55 ? 'Holes appear and nuclei darken. Use the smear for nuclear detail.' : 'Large holes, smudged angular nuclei. Call it lesional or not, and nothing more.'}</Verdict>
      </div>
      <p className="mt-2 text-sm">{x.note}</p>
    </Frame>
  );
}

/* ───────────── 1d. tissue triage ───────────── */
const BINS: { k: Bin; l: string; hue: number; d: string }[] = [{ k: 'ffpe', l: 'Formalin', hue: 200, d: 'histology, stains, DNA' }, { k: 'smear', l: 'Smear', hue: 330, d: 'answer now' }, { k: 'frozen', l: 'Deep freeze', hue: 185, d: 'RNA, trials' }, { k: 'micro', l: 'Culture', hue: 95, d: 'sterile, fresh' }, { k: 'flow', l: 'Flow', hue: 265, d: 'living cells' }, { k: 'em', l: 'EM', hue: 40, d: 'glutaraldehyde' }];
const SUSP: { v: Susp; l: string; story: string }[] = [{ v: 'glioma', l: 'Glioma', story: 'Adult, diffuse lesion without contrast uptake.' }, { v: 'lymphoma', l: 'Lymphoma', story: 'Older adult, even contrast beside the ventricle. No steroids given yet.' }, { v: 'infection', l: 'Infection', story: 'Fever, ring lesion, diffusion restricted in the center.' }, { v: 'child', l: 'Child', story: 'Four-year-old, large hemispheric tumor, kinase fusion possible.' }];
function TriageTool() {
  const [s, setS] = useState<Susp>('infection'); const [cores, setCores] = useState<Bin[]>(['smear', 'ffpe', 'ffpe']); const [hand, setHand] = useState(2); const r = triage(cores, s); const h = clamp(hand, 0, cores.length - 1); const count = (b: Bin) => cores.filter((c) => c === b).length; const resize = (n: number) => setCores((o) => Array.from({ length: n }, (_, i) => o[i] ?? 'ffpe'));
  return (
    <Frame id="tissue-triage" title="Where does each core go?" sub="A needle biopsy gives a few threads of tissue. Pick a core, then a container. There is no second chance." src={['io-smear81', 'io-eano', 'io-pofro']}>
      <Segmented label="What is suspected?" value={s} options={SUSP.map(({ v, l }) => ({ v, l }))} onChange={setS} /><p className="mt-2 text-sm">{SUSP.find((x) => x.v === s)?.story}</p>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <svg viewBox="0 0 360 200" className="h-auto w-full" role="group" aria-label="Cores and containers"><title>Cores and containers</title>
            {cores.map((c, i) => { const q = BINS.find((b) => b.k === c) ?? BINS[0]; const y = 18 + i * 17, bx = 30 + BINS.indexOf(q) * 60; return <g key={i} onClick={() => setHand(i)} className="cursor-pointer"><path d={`M${246} ${y}C300 ${y} ${bx} ${y + 30} ${bx} 124`} fill="none" stroke={hsl(q.hue)} strokeWidth={i === h ? 2.4 : 1.1} strokeDasharray={i === h ? undefined : '3 4'} /><rect x={92} y={y - 5.5} width={154} height={11} rx={5.5} fill={hsl(345, 50, 78)} stroke={i === h ? 'hsl(var(--primary))' : hsl(345, 40, 60)} strokeWidth={i === h ? 3 : 1} /><text x={86} y={y + 4} fontSize={11} textAnchor="end" fontWeight={i === h ? 700 : 400} fill="currentColor">{`Core ${i + 1}`}</text></g>; })}
            {BINS.map((b, i) => <g key={b.k} onClick={() => setCores((o) => o.map((c, j) => (j === h ? b.k : c)))} className="cursor-pointer"><path d={`M${8 + i * 60} 126h44l-4 44a4 4 0 0 1 -4 4h-28a4 4 0 0 1 -4 -4z`} fill={hsl(b.hue, 60, 55)} fillOpacity={count(b.k) ? 0.45 : 0.12} stroke={hsl(b.hue, 60, 45)} /><text x={30 + i * 60} y={156} fontSize={15} fontWeight={700} textAnchor="middle" fill="currentColor">{count(b.k)}</text><text x={30 + i * 60} y={190} fontSize={10} textAnchor="middle" fill="currentColor">{b.l}</text></g>)}
          </svg>
          <Slider label="Cores received" value={cores.length} min={1} max={6} onChange={resize} />
          <div><div className="mb-1.5 text-sm font-medium">Core in hand</div><div className="flex flex-wrap gap-1.5">{cores.map((_, i) => <Chip key={i} on={i === h} onClick={() => setHand(i)}>{`Core ${i + 1}`}</Chip>)}</div></div>
          <div><div className="mb-1.5 text-sm font-medium">{`Core ${h + 1} goes to`}</div><div className="flex flex-wrap gap-1.5">{BINS.map((b) => <Chip key={b.k} on={cores[h] === b.k} onClick={() => setCores((o) => o.map((c, j) => (j === h ? b.k : c)))}>{b.l}</Chip>)}</div><Note>{BINS.find((b) => b.k === cores[h])?.d}</Note></div>
        </div>
        <div className="min-w-0 space-y-2">
          <Verdict tone={r.ok ? 'ok' : 'stop'} title={r.ok ? 'This plan works' : 'This plan loses the diagnosis'}>{r.stops.length > 0 && <ul className="list-disc space-y-1 pl-4">{r.stops.map((w) => <li key={w}>{w}</li>)}</ul>}</Verdict>
          {r.good.length > 0 && <ul className="space-y-1 text-sm">{r.good.map((w) => <li key={w} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />{w}</li>)}</ul>}
          {r.wish.length > 0 && <div className="text-sm"><div className="font-medium">Could be better</div><ul className="list-disc space-y-1 pl-4">{r.wish.map((w) => <li key={w}>{w}</li>)}</ul></div>}
          <Note>Sequencing and arrays like about 200 ng of DNA from tissue that is over half tumor; 20 ng may do.</Note>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2a. the integrated diagnosis builder ───────────── */
const STORIES = ['gbm', 'molgbm', 'tertonly', 'astro4', 'open', 'dmg', 'phgg', 'pfnos', 'mninv'];
const PRESET: Record<string, string> = { gbm: 'Classic, age 67', molgbm: 'Bland slide, hard genes', tertonly: 'TERT alone', astro4: 'Deletion sets grade 4', open: 'Test failed', dmg: 'Pons, age 7', phgg: 'High-grade at 11', pfnos: 'Fourth ventricle', mninv: 'Invasive meningioma' };
/** which generated slide shows what the settings describe */
function picture(o: WhoIn): { k: string; l: string } {
  if (o.fam === 'mening') return o.invasion ? { k: 'mening-invasion', l: 'Meningioma growing into brain' } : o.mit >= 20 ? { k: 'mening-anaplastic', l: 'Anaplastic meningioma' } : o.mit >= 4 || o.soft >= 3 ? { k: 'mening-atypical', l: 'Atypical meningioma' } : { k: 'meningo', l: 'Meningioma' };
  if (o.fam === 'epend') { if (o.site === 'hemi') return o.ep === 'yap1' ? { k: 'ep-yap1', l: 'YAP1 ependymoma' } : { k: 'epend-zfta', l: 'Supratentorial ependymoma' }; if (o.site === 'post') return o.k27me3 === 'lost' ? { k: 'epend-pfa', l: 'Posterior fossa ependymoma' } : { k: 'ep-pfb', l: 'Posterior fossa ependymoma' }; return o.myxo ? { k: 'myxopapillary', l: 'Myxopapillary ependymoma' } : o.mycn === 'yes' ? { k: 'ep-mycn', l: 'Spinal ependymoma with MYCN' } : { k: 'cord-epend', l: 'Spinal ependymoma' }; }
  if (o.pxa) return { k: 'pxa', l: 'Sharp edge, pleomorphic and foamy cells' }; const mut = o.idh === 'r132h' || o.idh === 'other'; const hot = o.mvp || o.nec;
  if (mut && o.codel === 'yes') return hot || o.mit >= 6 ? { k: 'oligo3', l: 'Oligodendroglial, high-grade look' } : { k: 'oligo', l: 'Oligodendroglial, low-grade look' }; if (o.h3 === 'k27' && o.site !== 'hemi') return hot ? { k: 'gp-dmg-hot', l: 'Midline glioma, high-grade look' } : { k: 'dmg', l: 'Midline glioma' }; if (o.h3 === 'g34') return { k: 'g34-glioma', l: 'Small dark cells, hemisphere' };
  if (!mut && o.driver === 'rtk' && o.age < 5) return { k: 'infant-glioma', l: 'Infant hemispheric glioma' }; if (!mut && o.driver === 'myb' && !hot && o.mit < 3) return { k: 'myb-glioma', l: 'Very bland astrocytic cells' };
  return hot ? { k: o.nec ? 'gbm' : 'astro4', l: 'Diffuse glioma, grade 4 signs' } : o.mit >= 3 ? { k: 'astro3', l: 'Diffuse astrocytic glioma, mitoses' } : { k: 'astro2', l: 'Diffuse astrocytic glioma, bland' };
}
/** the questions in order: answered, open, or not needed */
function Path({ o, hide }: { o: WhoIn; hide?: boolean }) {
  const g = gates(o); const n = g.length, w = 348 / 3, rows = Math.ceil(n / 3); const at = (i: number) => { const r = Math.floor(i / 3), c = r % 2 ? 2 - (i % 3) : i % 3; return { x: 6 + c * w + w / 2, y: 26 + r * 58 }; };
  return (
    <svg viewBox={`0 0 360 ${rows * 58 - 2}`} className="h-auto w-full" role="img" aria-label="The questions in the order they are asked"><title>The questions in the order they are asked</title>
      <path d={g.map((_, i) => `${i ? 'L' : 'M'}${at(i).x} ${at(i).y}`).join('')} fill="none" stroke="currentColor" strokeOpacity={0.3} strokeWidth={2} />
      {g.map((q, i) => { const p = at(i); const hue = q.s === 'done' ? 150 : q.s === 'open' ? 38 : 215; return <g key={q.l}><rect x={p.x - w / 2 + 5} y={p.y - 21} width={w - 10} height={42} rx={9} fill="hsl(var(--card))" stroke={hsl(hue, q.s === 'skip' ? 10 : 70, 48)} strokeWidth={q.s === 'skip' ? 1 : 2} strokeDasharray={q.s === 'open' ? '4 3' : undefined} /><text x={p.x} y={p.y - 5} fontSize={10.5} textAnchor="middle" fill="currentColor" fillOpacity={0.75}>{`${i + 1}. ${q.l}`}</text><text x={p.x} y={p.y + 11} fontSize={12} fontWeight={700} textAnchor="middle" fill="currentColor">{q.s === 'done' ? q.v : q.s === 'open' ? (hide ? 'open' : 'ask for it') : q.v}</text></g>; })}
    </svg>
  );
}
function ReportCard({ r }: { r: WhoOut }) {
  return (
    <div className="space-y-2" aria-live="polite">
      <Verdict tone={r.tone} title={label(r)}><span className="font-semibold">{r.grade}</span></Verdict>
      {r.missing.length > 0 && <div className="rounded-xl border border-amber-500/50 p-3 text-sm"><div className="font-semibold">Still missing</div><ul className="list-disc space-y-0.5 pl-4">{r.missing.map((m) => <li key={m}>{m}</li>)}</ul></div>}
      <div className="text-sm"><div className="font-semibold">Rules that fired</div><ol className="list-decimal space-y-0.5 pl-5">{r.rules.map((m, i) => <li key={`${i}${m}`}>{m}</li>)}</ol></div>
      {r.notes.length > 0 && <ul className="list-disc space-y-0.5 pl-5 text-xs text-muted-foreground">{r.notes.map((m, i) => <li key={`${i}${m}`}>{m}</li>)}</ul>}
      {r.suffix && <Note>{r.suffix === 'NOS' ? 'NOS: a needed test is missing or failed.' : 'NEC: tested, and no WHO type fits.'}</Note>}
    </div>
  );
}
const Pick = <T extends string>({ l, v, o, on }: { l: string; v: T; o: [T, string][]; on: (v: T) => void }) => <div><div className="mb-1 text-xs font-medium text-muted-foreground">{l}</div><div className="flex flex-wrap gap-1">{o.map(([a, b]) => <button key={a} type="button" aria-pressed={v === a} aria-label={`${l}: ${b}`} onClick={() => on(a)} className={cn('rounded-lg border px-2 py-1 text-xs transition', v === a ? 'border-primary bg-primary/15 font-semibold' : 'hover:bg-muted')}>{b}</button>)}</div></div>;
const TRI = (y: string, n: string): [Tri, string][] => [['nt', 'not tested'], ['yes', y], ['no', n]];
function Builder() {
  const [o, setO] = useState<WhoIn>(() => whoCase(1)); const [tag, setTag] = useState('molgbm'); const set = (q: Partial<WhoIn>) => { setO((x) => ({ ...x, ...q })); setTag(''); }; const load = (id: string) => { const i = WHO_CASES.findIndex((c) => c.id === id); setO(whoCase(i < 0 ? 0 : i)); setTag(id); }; const r = build(o); const pic = picture(o); const gl = o.fam === 'glioma', mut = o.idh === 'r132h' || o.idh === 'other'; const story = WHO_CASES.find((c) => c.id === tag)?.story; const kid = o.age < 25;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5 text-xs"><span className="text-muted-foreground">Try:</span>{STORIES.map((id) => <button key={id} type="button" onClick={() => load(id)} className={cn('rounded-full border px-2.5 py-1 font-medium transition hover:border-primary hover:bg-primary/5', tag === id && 'border-primary bg-primary/10')}>{PRESET[id]}</button>)}</div>
      {story && <p className="text-sm"><span className="font-semibold">{o.age} {o.age === 1 ? 'year' : 'years'} old.</span> {story}</p>}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Segmented label="What does the slide look like?" value={o.fam} options={[{ v: 'glioma', l: 'Diffuse glioma' }, { v: 'epend', l: 'Ependymal' }, { v: 'mening', l: 'Meningioma' }]} onChange={(fam: Family) => { setO({ ...START, fam, age: o.age, site: fam === 'epend' ? 'post' : 'hemi' }); setTag(''); }} />
          <Slider label="Age" value={o.age} min={0} max={85} unit=" years" onChange={(age) => set({ age })} />
          {o.fam !== 'mening' && <Pick l="Site" v={o.site} o={gl ? [['hemi', 'hemisphere'], ['mid', 'midline (thalamus, pons, cord)'], ['post', 'cerebellum']] : [['hemi', 'cerebrum'], ['post', 'fourth ventricle'], ['mid', 'spinal cord, filum']]} on={(site) => set({ site })} />}
          <Slider label={o.fam === 'mening' ? 'Mitoses in 1.6 mm²' : 'Mitoses in 2.4 mm²'} value={o.mit} min={0} max={30} onChange={(mit) => set({ mit })} />
          <div className="flex flex-wrap gap-1.5">{o.fam !== 'mening' && <Chip on={o.mvp} onClick={() => set({ mvp: !o.mvp })}>Vessel proliferation</Chip>}<Chip on={o.nec} onClick={() => set({ nec: !o.nec })}>Necrosis</Chip>{gl && <Chip on={o.pxa} onClick={() => set({ pxa: !o.pxa })}>Sharp edge + V600E</Chip>}{o.fam === 'epend' && o.site === 'mid' && <Chip on={o.myxo} onClick={() => set({ myxo: !o.myxo })}>Mucin round vessels</Chip>}{o.fam === 'mening' && <Chip on={o.invasion} onClick={() => set({ invasion: !o.invasion })}>Brain invasion</Chip>}</div>
          {gl && !o.pxa && <div className="grid gap-2.5 rounded-xl bg-muted/40 p-3">
            <Pick l="IDH" v={o.idh} o={[['nt', 'not tested'], ['r132h', 'R132H stain +'], ['neg', 'stain negative only'], ['other', 'other mutation'], ['wt', 'sequenced, wildtype']]} on={(idh) => set({ idh })} />
            <Pick l="ATRX stain" v={o.atrx} o={[['nt', 'not tested'], ['lost', 'lost'], ['kept', 'kept']]} on={(atrx) => set({ atrx })} />
            {mut ? <><Pick l="1p/19q" v={o.codel} o={[['nt', 'not tested'], ['yes', 'both whole arms lost'], ['partial', 'partial loss'], ['no', 'kept']]} on={(codel) => set({ codel })} /><Pick l="CDKN2A/B" v={o.cdkn} o={[['nt', 'not tested'], ['both', 'both copies lost'], ['one', 'one lost'], ['none', 'kept']]} on={(cdkn) => set({ cdkn })} /></> : <Pick l="Histone H3" v={o.h3} o={[['nt', 'not tested'], ['k27', 'K27-altered'], ['g34', 'G34-mutant'], ['wt', 'wildtype']]} on={(h3) => set({ h3 })} />}
            <Pick l="PDGFRA" v={o.pdgfra} o={TRI('amplified', 'normal')} on={(pdgfra) => set({ pdgfra })} /><Pick l="EGFR" v={o.egfr} o={TRI('amplified', 'normal')} on={(egfr) => set({ egfr })} />
            {!mut && <><Pick l="TERT promoter" v={o.tert} o={TRI('mutated', 'wildtype')} on={(tert) => set({ tert })} /><Pick l="+7/-10" v={o.c710} o={TRI('present', 'absent')} on={(c710) => set({ c710 })} /><Pick l="Driver panel" v={o.driver} o={[['nt', 'not tested'], ['myb', 'MYB, MYBL1'], ['mapk', 'FGFR1, BRAF'], ['rtk', 'ALK, ROS1, NTRK, MET fusion'], ['none', 'nothing found']]} on={(driver) => set({ driver })} /><Pick l={kid ? 'Methylation profile' : 'Methylation profile (pediatric-type group)'} v={o.profile} o={[['none', 'none or no match'], ['fits', 'matches pediatric type']]} on={(profile) => set({ profile })} /></>}
          </div>}
          {o.fam === 'epend' && <div className="grid gap-2.5 rounded-xl bg-muted/40 p-3">{o.site === 'hemi' && <Pick l="Fusion" v={o.ep} o={[['nt', 'not tested'], ['zfta', 'ZFTA'], ['yap1', 'YAP1'], ['none', 'none found']]} on={(ep) => set({ ep })} />}{o.site === 'post' && <><Pick l="H3K27me3 stain" v={o.k27me3} o={[['nt', 'not tested'], ['lost', 'lost in tumor'], ['kept', 'kept']]} on={(k27me3) => set({ k27me3 })} /><Pick l="Methylation profile" v={o.profile} o={[['none', 'not done'], ['fits', 'group PFB']]} on={(profile) => set({ profile })} /></>}{o.site === 'mid' && <Pick l="MYCN" v={o.mycn} o={TRI('amplified', 'normal')} on={(mycn) => set({ mycn })} />}</div>}
          {o.fam === 'mening' && <div className="grid gap-2.5 rounded-xl bg-muted/40 p-3"><Slider label="Other soft signs (sheets, small cells, nucleoli, crowding)" value={o.soft} min={0} max={4} onChange={(soft) => set({ soft })} /><Pick l="1p and 22q" v={o.p1q22} o={TRI('both lost', 'kept')} on={(p1q22) => set({ p1q22 })} /><Pick l="TERT promoter" v={o.tert} o={TRI('mutated', 'wildtype')} on={(tert) => set({ tert })} /><Pick l="CDKN2A/B" v={o.cdkn} o={[['nt', 'not tested'], ['both', 'both copies lost'], ['one', 'one lost'], ['none', 'kept']]} on={(cdkn) => set({ cdkn })} /></div>}
        </div>
        <div className="min-w-0 space-y-3"><Path o={o} /><ReportCard r={r} /><Note>The rules in full: {gl ? <><Go id="astrocytoma">astrocytoma</Go>, <Go id="oligodendroglioma">oligodendroglioma</Go>, <Go id="glioblastoma">glioblastoma</Go>, <Go id="child-high-grade">children</Go></> : o.fam === 'epend' ? <Go id="ependymoma">ependymoma</Go> : <Go id="meningioma-grade">grading meningioma</Go>}.</Note><figure><Slide tissue={pic.k} seed={3} view={{ x: 120, y: 90, w: 480 }} title={pic.l} /><figcaption className="mt-1 text-xs text-muted-foreground">{pic.l}. Generated slide.</figcaption></figure></div>
      </div>
    </div>
  );
}
function NameIt() {
  const q = useQuiz<string>(1); const i = (q.seed * 7 + 2) % WHO_CASES.length; const o = whoCase(i), r = build(o), right = fullName(r); const names = mixed(WHO_NAMES, right, 4, q.seed); const pic = picture(o); const facts = gates(o).filter((g) => g.s === 'done');
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="min-w-0"><Slide tissue={pic.k} seed={q.seed + 5} view={{ x: 120, y: 90, w: 480 }} title="Slide of the case" /></div>
      <div className="min-w-0 space-y-3">
        <p className="text-sm"><span className="font-semibold">{o.age} {o.age === 1 ? 'year' : 'years'} old.</span> {WHO_CASES[i].story}</p>
        <div className="flex flex-wrap gap-1.5 text-xs">{facts.map((g) => <span key={g.l} className="rounded-full bg-muted px-2 py-1">{g.l}: <b>{g.v}</b></span>)}{o.pdgfra === 'yes' && <span className="rounded-full bg-muted px-2 py-1">PDGFRA: <b>amplified</b></span>}</div>
        <Guess q={q} ask="The top line of the report?" options={names.map((v) => ({ v, l: v }))} right={right} />
        {q.guess && <><Path o={o} /><ReportCard r={r} /><Next onClick={q.next}>Next case</Next></>}
      </div>
    </div>
  );
}
function WhoTool() {
  const [m, setM] = useState<'build' | 'quiz'>('build');
  return <Frame id="who-builder" title="The integrated diagnosis builder" sub="Set slide, site, age and genes. The engine names type and grade, says which rule fired and which test is missing. Rules: WHO 2021 with cIMPACT-NOW updates 8, 11 and 12." src={['io-who21', 'io-c8', 'io-c11', 'io-c12', 'io-epwho']}><Segmented label="Mode" value={m} options={[{ v: 'build', l: 'Build a case' }, { v: 'quiz', l: 'Name the case' }]} onChange={setM} /><div className="mt-3">{m === 'build' ? <Builder /> : <NameIt />}</div></Frame>;
}

/* ───────────── 2b. the report writer ───────────── */
function ReportTool() {
  const [seed, setSeed] = useState(1); const c = useMemo(() => reportCase(seed), [seed]); const [put, setPut] = useState<string[]>([]); const [say, setSay] = useState('Start with the top line.'); const [miss, setMiss] = useState(0); const [score, setScore] = useState([0, 0]); const done = put.length === LAYERS.length; const want = LAYERS[Math.min(put.length, LAYERS.length - 1)]; const pic = picture(c.o);
  const tap = (id: string) => { if (done || put.includes(id)) return; const t = c.tiles.find((x) => x.id === id); if (!t) return; if (t.layer === want.k) { const n = [...put, id]; setPut(n); setSay(`${want.l}. ${t.why}`); if (n.length === LAYERS.length) setScore(([a, b]) => [a + (miss === 0 ? 1 : 0), b + 1]); } else { setMiss((m) => m + 1); setSay(t.layer === 'bad' ? `Leave it out. ${t.why}` : `Right sentence, wrong place: this is the layer "${LAYERS.find((l) => l.k === t.layer)?.l}".`); } };
  return (
    <Frame id="report-writer" title="Write the layered report" sub="Six sentences, four layers. Tap them in the order of the report and leave the two bad ones out." src={['io-who21', 'io-c11']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-2"><Slide tissue={pic.k} seed={seed + 2} view={{ x: 120, y: 90, w: 420 }} title="Slide of the case" /><p className="text-sm"><span className="font-semibold">{c.o.age} {c.o.age === 1 ? 'year' : 'years'} old.</span> {WHO_CASES[c.i].story}</p>
          <div className="flex flex-col gap-1.5">{c.tiles.filter((t) => !put.includes(t.id)).map((t) => <button key={t.id} type="button" disabled={done} onClick={() => tap(t.id)} className="rounded-xl border px-3 py-2 text-left text-sm transition hover:border-primary hover:bg-primary/5 disabled:opacity-60">{t.text}{done && <span className="block text-xs text-muted-foreground">Left out: {t.why}</span>}</button>)}</div>
        </div>
        <div className="min-w-0 space-y-3">
          <div className="overflow-hidden rounded-xl border"><div className="flex items-baseline justify-between border-b bg-muted/60 px-3 py-2 text-sm font-semibold"><span>Neuropathology report</span><span className="text-xs font-normal text-muted-foreground" aria-live="polite">{score[0]} of {score[1]} without a slip</span></div>{LAYERS.map((l, i) => { const t = c.tiles.find((x) => x.id === put[i]); return <div key={l.k} className={cn('border-b px-3 py-2 last:border-b-0', i === put.length && 'bg-primary/10')}><div className="text-xs text-muted-foreground">{i + 1}. {l.l}</div><div className={cn('min-h-[1.5rem] text-sm', i === 0 && 'font-bold')}>{t?.text ?? (i === put.length ? 'tap the sentence that belongs here' : '')}</div></div>; })}</div>
          <p className="min-h-[2.5rem] text-sm" aria-live="polite">{say}</p>
          {done && <><Verdict tone={miss ? 'warn' : 'ok'} title={miss ? `Report complete, ${miss} ${miss === 1 ? 'slip' : 'slips'}` : 'Report complete'}>{c.r.missing.length ? `One more sentence belongs under it: still to do, ${c.r.missing.join('; ')}.` : 'Nothing is missing.'}</Verdict><Next onClick={() => { setSeed((s) => s + 1); setPut([]); setMiss(0); setSay('New case. Start with the top line.'); }}>Next report</Next></>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2c. will the test find it? ───────────── */
const HITS: { k: string; l: string; cn: number; m: number; sub: number }[] = [{ k: 'het', l: 'One of two copies (IDH, V600E)', cn: 2, m: 1, sub: 1 }, { k: 'sub', l: 'In half the tumor cells', cn: 2, m: 1, sub: 0.5 }, { k: 'loh', l: 'Other copy lost (TP53)', cn: 1, m: 1, sub: 1 }, { k: 'amp', l: 'Mutant copy amplified to 20 (EGFR)', cn: 21, m: 20, sub: 1 }];
function PurityTool() {
  const [k, setK] = useState('het'); const [pur, setPur] = useState(20); const [depth, setDepth] = useState(250); const [cut, setCut] = useState(5); const [run, setRun] = useState(1); const h = HITS.find((x) => x.k === k) ?? HITS[0]; const p = pur / 100; const vaf = share(p, h.cn, h.m, h.sub); const min = Math.max(5, Math.ceil((depth * cut) / 100)); const pr = detect(depth, vaf, min); const need = needPurity(cut / 100, h.cn, h.m, h.sub);
  const got = useMemo(() => { const R = rng(run * 7919 + depth); let n = 0; for (let i = 0; i < depth; i++) if (R() < vaf) n++; return n; }, [run, depth, vaf]); const found = got >= min; const pts = useMemo(() => Array.from({ length: 50 }, (_, i) => [i * 2 + 1, 100 * detect(depth, share((i * 2 + 1) / 100, h.cn, h.m, h.sub), min)] as [number, number]), [depth, h, min]); const cells = useMemo(() => { const R = rng(9); return Array.from({ length: 50 }, () => R()); }, []); const reads = useMemo(() => { const R = rng(run * 31 + 5); return Array.from({ length: 40 }, () => ({ x: R(), q: R() })); }, [run]);
  return (
    <Frame id="purity-limits" title="Will the test find it?" sub="Mix tumor with normal brain, choose the depth, press run. A simple chance model: real assays add their own errors." src={['io-depth', 'io-eano']}>
      <div className="flex flex-wrap gap-1.5">{HITS.map((x) => <Chip key={x.k} on={x.k === k} onClick={() => setK(x.k)}>{x.l}</Chip>)}</div>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <svg viewBox="0 0 360 182" className="h-auto w-full" role="img" aria-label={`${pur}% tumor cells, ${(vaf * 100).toFixed(1)}% mutant reads`}><title>{`${pur}% tumor cells, ${(vaf * 100).toFixed(1)}% mutant reads`}</title>
            <text x={70} y={12} fontSize={11} textAnchor="middle" fill="currentColor">cells in the tube</text>{cells.map((_, i) => { const t = (i * 37) % 50 < pur / 2; const mut = t && (h.sub === 1 || i % 2 === 0); return <g key={i}><circle cx={12 + (i % 10) * 12.6} cy={28 + Math.floor(i / 10) * 30} r={5.6} fill={t ? hsl(345, 65, 62) : hsl(210, 20, 70)} /><circle cx={12 + (i % 10) * 12.6} cy={28 + Math.floor(i / 10) * 30} r={2} fill={mut ? hsl(0, 90, 30) : 'none'} /></g>; })}
            <path d="M140 88h14m-5 -5l5 5l-5 5" stroke="currentColor" fill="none" strokeWidth={1.6} /><text x={258} y={12} fontSize={11} textAnchor="middle" fill="currentColor">40 of the reads, one position</text>
            {reads.map((r, i) => { const c = i % 2, y = 20 + Math.floor(i / 2) * 7.4, x = 166 + c * 95 + r.x * 8; const m = r.q < vaf; return <g key={i}><rect x={x} y={y} width={82} height={4.6} rx={2} fill={hsl(210, 30, 62)} fillOpacity={0.55} />{m && <rect x={x + 37} y={y - 1} width={8} height={6.6} rx={1.5} fill={hsl(0, 85, 48)} />}</g>; })}
            <text x={70} y={180} fontSize={10.5} textAnchor="middle" fill="currentColor">{`tumor ${pur}%`}</text><text x={258} y={180} fontSize={10.5} textAnchor="middle" fill="currentColor">{`red = mutant, ${(vaf * 100).toFixed(1)}% expected`}</text>
          </svg>
          <Slider label="Tumor cells in the block" value={pur} min={1} max={100} unit="%" onChange={setPur} /><Slider label="Read depth" value={depth} min={50} max={1000} step={50} unit=" reads" onChange={setDepth} /><Slider label="Lab reports a change from" value={cut} min={1} max={10} unit="% of reads" onChange={setCut} hint={`and never under 5 mutant reads: here ${min}`} />
        </div>
        <div className="min-w-0 space-y-3">
          <div className="grid grid-cols-3 gap-2"><Stat label="Mutant reads expected" value={`${(vaf * 100).toFixed(1)}%`} /><Stat label="Chance to find it" value={`${(pr * 100).toFixed(pr > 0.99 && pr < 1 ? 1 : 0)}%`} tone={pr > 0.95 ? hsl(150) : pr > 0.5 ? hsl(38) : hsl(0)} /><Stat label="Tumor needed" value={need >= 1 ? '100%' : `${Math.max(1, Math.round(need * 100))}%`} /></div>
          <Plot x={[0, 100]} y={[0, 100]} h={200} xTicks={[0, 20, 40, 60, 80, 100]} yTicks={[0, 50, 100]} xLabel="Tumor cells, %" yLabel="Chance to find it, %" title="Chance to find the change against tumor share">{(sx, sy) => <><path d={pathOf(pts, sx, sy)} fill="none" stroke={hsl(262, 70, 58)} strokeWidth={2.4} /><line x1={sx(pur)} x2={sx(pur)} y1={sy(0)} y2={sy(100)} stroke="currentColor" strokeDasharray="3 3" strokeOpacity={0.5} /><circle cx={sx(pur)} cy={sy(pr * 100)} r={5} fill={hsl(262, 70, 58)} stroke="hsl(var(--background))" strokeWidth={1.5} /></>}</Plot>
          <div className="flex flex-wrap items-center gap-2"><Button onClick={() => setRun((r) => r + 1)}>Run the test again</Button><span className="text-sm" aria-live="polite">{got} mutant reads of {depth}: <b>{found ? 'reported' : 'not reported'}</b></span></div>
          <Verdict tone={pr > 0.95 ? 'ok' : pr > 0.5 ? 'warn' : 'stop'} title={pr > 0.95 ? 'A negative result can be trusted' : pr > 0.5 ? 'A negative result is weak' : 'A negative result means nothing'}>{pr > 0.95 ? 'Write the tumor share beside it all the same.' : 'Mark a denser area and scrape the brain away, or choose a deeper test. More depth helps only if the lab lowers its cut as well.'}</Verdict>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2d. marker to drug ───────────── */
interface Drug { id: string; l: string; marker: string; from: number; date: string; y: number; who: string; proof: string; tissue: string; src: string }
const MARKERS: { k: string; l: string; hue: number }[] = [{ k: 'idh', l: 'IDH1 or IDH2, grade 2 glioma', hue: 205 }, { k: 'v600', l: 'BRAF V600E glioma', hue: 10 }, { k: 'kiaa', l: 'BRAF fusion, low-grade glioma', hue: 35 }, { k: 'k27', l: 'H3 K27M, midline glioma', hue: 285 }, { k: 'ntrk', l: 'NTRK fusion', hue: 150 }, { k: 'tsc', l: 'TSC with SEGA', hue: 95 }, { k: 'nf1', l: 'NF1, plexiform neurofibroma', hue: 320 }, { k: 'vhl', l: 'VHL, hemangioblastoma', hue: 180 }, { k: 'tmb', l: '10 or more mutations per Mb', hue: 55 }];
const DRUGS: Drug[] = [
  { id: 'evero', l: 'Everolimus', marker: 'tsc', from: 1, date: 'October 29, 2010', y: 2010.8, who: 'Subependymal giant cell astrocytoma in tuberous sclerosis, age 1 and up, if surgery cannot cure.', proof: 'TSC1 or TSC2 loss switches mTOR on. The drug blocks mTOR.', tissue: 'Plump glassy cells at the foramen of Monro. Phospho-S6 stain positive.', src: 'io-fdaped' },
  { id: 'larot', l: 'Larotrectinib', marker: 'ntrk', from: 0, date: 'November 26, 2018, full approval April 10, 2025', y: 2018.9, who: 'Any solid tumor with an NTRK fusion, adults and children of any age.', proof: 'In brain tumors 30% of 33 patients responded.', tissue: 'RNA panel. A TRK stain is only a hint, because normal brain is positive.', src: 'io-larot' },
  { id: 'pembro', l: 'Pembrolizumab', marker: 'tmb', from: 18, date: 'June 16, 2020', y: 2020.45, who: 'Advanced solid tumors with 10 or more mutations per megabase, no other good option. The label says that use in children with brain tumors of this kind is not established.', proof: 'Mutations make foreign protein pieces that T cells can see.', tissue: 'Panel plus MLH1, PMS2, MSH2, MSH6 stains.', src: 'io-pembro' },
  { id: 'belz', l: 'Belzutifan', marker: 'vhl', from: 18, date: 'August 13, 2021', y: 2021.6, who: 'Adults with von Hippel-Lindau disease and a hemangioblastoma that needs treatment, not surgery at once.', proof: '24 patients, 63% responded.', tissue: 'Foamy stromal cells, inhibin positive. Germline VHL test.', src: 'io-fdabe' },
  { id: 'dabtram', l: 'Dabrafenib + trametinib', marker: 'v600', from: 1, date: 'March 16, 2023', y: 2023.2, who: 'Low-grade glioma with V600E in children from 1 year who need drug treatment. Under a second label (June 22, 2022): most V600E solid tumors that cannot be removed or have spread, progressed, with no good option left, age 6 and up, adults too.', proof: 'Two blocks on one pathway, at BRAF and at MEK.', tissue: 'VE1 stain, then sequencing.', src: 'io-fdadt' },
  { id: 'entrec', l: 'Entrectinib', marker: 'ntrk', from: 0.1, date: 'October 20, 2023 (for children over 1 month)', y: 2023.8, who: 'Solid tumors with an NTRK fusion, older than 1 month.', proof: 'Small molecule that enters the brain and blocks TRK.', tissue: 'RNA panel.', src: 'io-fdaped' },
  { id: 'tovo', l: 'Tovorafenib', marker: 'kiaa', from: 0.5, date: 'April 23, 2024', y: 2024.3, who: 'Children from 6 months, low-grade glioma that came back or did not respond, with BRAF fusion, rearrangement or V600.', proof: '51% of 76 responded.', tissue: 'Fusion by RNA panel, or the 7q34 step on an array.', src: 'io-fdato' },
  { id: 'repo', l: 'Repotrectinib', marker: 'ntrk', from: 12, date: 'June 13, 2024', y: 2024.45, who: 'Solid tumors with an NTRK fusion, age 12 and up.', proof: 'Works on some tumors that resist the first TRK drugs.', tissue: 'RNA panel.', src: 'io-fdaped' },
  { id: 'voras', l: 'Vorasidenib', marker: 'idh', from: 12, date: 'August 6, 2024', y: 2024.6, who: 'Astrocytoma or oligodendroglioma, grade 2, after surgery, age 12 and up, with a susceptible IDH1 or IDH2 mutation.', proof: 'Progression-free 27.7 against 11.1 months in 331 patients.', tissue: 'R132H stain, sequencing if negative. Grade must be 2.', src: 'io-fdavo' },
  { id: 'mirda', l: 'Mirdametinib', marker: 'nf1', from: 2, date: 'February 11, 2025', y: 2025.1, who: 'NF1 with symptomatic plexiform neurofibroma that cannot be fully removed, age 2 and up.', proof: 'Blocks MEK below the lost NF1 brake. 41% of adults and 52% of children responded.', tissue: 'Plexiform neurofibroma without atypia.', src: 'io-fdaped' },
  { id: 'dorda', l: 'Dordaviprone', marker: 'k27', from: 1, date: 'August 6, 2025', y: 2025.6, who: 'Diffuse midline glioma with an H3 K27M mutation, progressed after earlier treatment, age 1 and up.', proof: '22% of 50 responded (11 patients), for a median of 10.3 months.', tissue: 'K27M stain positive, H3K27me3 lost.', src: 'io-fdado' },
  { id: 'selu', l: 'Selumetinib', marker: 'nf1', from: 1, date: 'September 10, 2025 (from age 1)', y: 2025.75, who: 'NF1 with symptomatic plexiform neurofibroma that cannot be removed, from age 1. Adults since November 19, 2025.', proof: 'Blocks MEK below the lost NF1 brake.', tissue: 'Plexiform neurofibroma without atypia.', src: 'io-fdase' },
];
const AGES = [0.5, 1, 3, 6, 9, 14, 17, 30, 45, 60]; const ageWord = (a: number) => (a < 1 ? `${Math.round(a * 12)} months` : `${a} ${a === 1 ? 'year' : 'years'}`);
const open = (d: Drug, mk: string, age: number) => (d.marker === mk || (d.id === 'tovo' && mk === 'v600')) && age >= d.from && !(d.id === 'tovo' && age >= 18);
function DrugTool() {
  const [mode, setMode] = useState<'see' | 'quiz'>('see'); const [mk, setMk] = useState('k27'); const [ai, setAi] = useState(4); const q = useQuiz<string>(1); const quiz = mode === 'quiz'; const c = useMemo(() => { const R = rng(q.seed * 57 + 3); const ms = MARKERS; const m = turn(ms, q.seed, 4).k; const age = AGES[Math.floor(R() * AGES.length)]; return { m, age: (m === 'kiaa' || m === 'v600') && age >= 18 ? 9 : age }; }, [q.seed]);
  const m = quiz ? c.m : mk, age = quiz ? c.age : AGES[ai]; const fit = DRUGS.filter((d) => open(d, m, age)), same = DRUGS.filter((d) => d.marker === m || (d.id === 'tovo' && m === 'v600')); const right = fit[0]?.id ?? 'no'; const opts = useMemo(() => { const others = DRUGS.filter((d) => !open(d, c.m, c.age)).map((d) => d.id); const r = DRUGS.find((d) => open(d, c.m, c.age))?.id ?? 'no'; const pool = mixed([...others, r].filter((v, i, a) => a.indexOf(v) === i), r, 4, q.seed + 2); if (!pool.includes('no')) { const j = pool.findIndex((v) => v !== r); pool[j] = 'no'; } return pool; }, [c, q.seed]); const show = !quiz || !!q.guess; const mh = MARKERS.find((x) => x.k === m) ?? MARKERS[0]; const X = (y: number) => 14 + ((y - 2010) / 16.4) * 332;
  return (
    <Frame id="marker-drug" title="From marker to drug" sub="What the finding on your report opens in the United States, by age. FDA labels through December 2026; approval is not a treatment plan." src={['io-fdaped', 'io-fdado', 'io-fdavo', 'io-fdato', 'io-fdadt', 'io-fdase', 'io-fdabe', 'io-larot', 'io-pembro', 'io-indigo', 'io-dtlab']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'see', l: 'Look up' }, { v: 'quiz', l: 'Is there a drug?' }]} onChange={setMode} />
      {!quiz && <div className="mt-3 space-y-3"><div className="flex flex-wrap gap-1.5">{MARKERS.map((x) => <Chip key={x.k} on={x.k === mk} onClick={() => setMk(x.k)}>{x.l}</Chip>)}</div><div><div className="mb-1 text-sm font-medium">Age of the patient</div><div className="flex flex-wrap gap-1.5">{AGES.map((a, i) => <Chip key={a} on={i === ai} onClick={() => setAi(i)}>{ageWord(a)}</Chip>)}</div></div></div>}
      {quiz && <div className="mt-3 space-y-3"><p className="rounded-xl bg-muted/60 p-3 text-sm"><span className="font-semibold">{ageWord(age)} old.</span> The report says: <b>{mh.l}</b>.</p><Guess q={q} ask="Which drug has an FDA label for this age?" options={opts.map((v) => ({ v, l: v === 'no' ? 'None of them at this age' : DRUGS.find((d) => d.id === v)?.l ?? v }))} right={right} /></div>}
      <div className="mt-3"><svg viewBox="0 0 360 108" className="h-auto w-full" role="img" aria-label="Approvals over the years"><title>Approvals over the years</title><line x1={10} x2={350} y1={72} y2={72} stroke="currentColor" strokeOpacity={0.5} />{[2010, 2015, 2020, 2025].map((y) => <g key={y}><line x1={X(y)} x2={X(y)} y1={69} y2={76} stroke="currentColor" /><text x={X(y)} y={89} fontSize={10.5} textAnchor="middle" fill="currentColor">{y}</text></g>)}{DRUGS.map((d, i) => { const hot = show && same.includes(d); const ok = show && fit.includes(d); const hue = MARKERS.find((x) => x.k === d.marker)?.hue ?? 0; const y = 56 - (i % 4) * 11; return <g key={d.id}><line x1={X(d.y)} x2={X(d.y)} y1={72} y2={y} stroke={hsl(hue)} strokeOpacity={hot ? 1 : 0.3} /><circle cx={X(d.y)} cy={y} r={hot ? 6 : 3.5} fill={hsl(hue)} fillOpacity={hot ? 1 : 0.4} />{ok && <path d={`M${X(d.y) - 2.6} ${y}l2 2.2l3.4 -4.2`} stroke="#ffffff" strokeWidth={1.5} fill="none" />}</g>; })}<text x={12} y={104} fontSize={10.5} fill="currentColor">{show ? 'large = this marker, check = open at this age' : 'each dot is one approval'}</text></svg></div>
      {show && <div className="mt-2 space-y-3" aria-live="polite">{fit.length === 0 && <Verdict tone="warn" title={`No label for this marker at ${ageWord(age)}`}>{same.length ? `The label starts or ends elsewhere: ${same.map((d) => `${d.l} ${d.from >= 1 ? `from ${d.from} ${d.from === 1 ? 'year' : 'years'}` : 'from early infancy'}${d.id === 'tovo' ? ', for pediatric low-grade glioma' : ''}`).join('; ')}. A trial may be open.` : 'A trial may be open.'}</Verdict>}<div className="grid gap-3 md:grid-cols-2">{same.map((d) => <div key={d.id} className={cn('rounded-xl border p-3 text-sm', !fit.includes(d) && 'opacity-60')}><div className="flex flex-wrap items-baseline justify-between gap-x-2"><span className="font-semibold" style={{ color: wordTone(hsl(mh.hue)) }}>{d.l}</span><span className="text-xs text-muted-foreground">{fit.includes(d) ? 'labeled at this age' : 'not at this age'}</span></div><div className="text-xs text-muted-foreground">{d.date}</div><p className="mt-1">{d.who}</p><p className="mt-1">{d.proof}</p><p className="mt-1"><span className="font-medium">On the report:</span> {d.tissue}</p></div>)}</div>{quiz && <Next onClick={q.next} />}</div>}
    </Frame>
  );
}

/* ───────────── 3a. the genome reader ───────────── */
const SIG = Object.fromEntries(SIGS.map((s) => [s.k, s])) as Record<Sig, (typeof SIGS)[number]>;
function CnvTool() {
  const [mode, setMode] = useState<'see' | 'quiz'>('see'); const [k, setK] = useState<Sig>('gbm'); const [sd, setSd] = useState(1); const q = useQuiz<Sig>(1); const quiz = mode === 'quiz'; const right = turn(SIGS, q.seed, 5).k; const s = SIG[quiz ? right : k]; const seed = quiz ? q.seed + 40 : sd; const g = useMemo(() => signature(s.k, seed), [s.k, seed]); const [chr, setChr] = useState('7'); const shown = !quiz || !!q.guess; const names = mixed(SIGS.map((x) => x.k), right, 4, q.seed + 1); const go = (x: Sig) => { setK(x); setChr(SIG[x].focus); };
  return (
    <Frame id="cnv-reader" title="Read the genome plot" sub="Baseline, arms, needles. Tap a chromosome to enlarge it. Every plot is simulated with its own noise and tumor share." src={['io-c9', 'io-c11', 'io-embry', 'io-etmr', 'io-j08', 'io-shat', 'io-fish']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'see', l: 'Learn' }, { v: 'quiz', l: 'Name the pattern' }]} onChange={setMode} />
      {!quiz && <div className="mt-3 flex flex-wrap gap-1.5">{SIGS.map((x) => <Chip key={x.k} on={x.k === k} onClick={() => go(x.k)}>{x.l}</Chip>)}</div>}
      <div className="mt-3 grid gap-4 md:grid-cols-[3fr_2fr]">
        <div className="min-w-0 space-y-2"><CnvPlot segs={g.segs} purity={g.purity} seed={seed} genes={shown ? s.genes : []} lines={shown} onPick={setChr} title={shown ? `Genome plot: ${s.l}` : 'Genome plot of an unknown tumor'} /><CnvPlot segs={g.segs} purity={g.purity} seed={seed} genes={shown ? s.genes : []} lines={shown} focus={chr} title={`Chromosome ${chr}, enlarged`} />
          <div className="flex flex-wrap gap-1">{['1', '6', '7', '9', '10', '11', '17', '19', '22'].map((c) => <button key={c} type="button" aria-pressed={chr === c} aria-label={`Enlarge chromosome ${c}`} onClick={() => setChr(c)} className={cn('min-w-8 rounded-lg border px-2 py-1 text-xs', chr === c ? 'border-primary bg-primary/15 font-semibold' : 'hover:bg-muted')}>{c}</button>)}</div>
        </div>
        <div className="min-w-0 space-y-3">
          {quiz && <Guess q={q} ask="Which pattern is this?" options={names.map((v) => ({ v, l: SIG[v].l }))} right={right} />}
          {shown ? <><Verdict tone={!quiz ? 'info' : q.guess === right ? 'ok' : 'warn'} title={`${s.l}: ${s.tumor}`}>{s.see}</Verdict><p className="text-sm">{s.why}</p><p className="text-sm"><span className="font-semibold">Next:</span> {s.next}</p><Note>{s.k === 'flat' ? 'Tumor share in this sample: 6%.' : `Tumor share in this sample: ${Math.round(g.purity * 100)}%. One lost copy reads ${sgn(log2of(1, g.purity))} here.`}</Note>{quiz ? <Next onClick={() => { q.next(); setChr('7'); }}>Next plot</Next> : <Next onClick={() => setSd((v) => v + 1)}>Another tumor with this pattern</Next>}</> : <Note>Gray is the zero line. Green steps are gained, red ones lost. The dashed line in each chromosome is the centromere.</Note>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3b. purity ───────────── */
const DIL: { k: Sig; l: string; rows: [string, number][] }[] = [
  { k: 'gbm', l: 'Glioblastoma', rows: [['EGFR, 30 copies', 30], ['Chromosome 7, 3 copies', 3], ['Chromosome 10, 1 copy', 1], ['CDKN2A, 0 copies', 0]] }, { k: 'oligo', l: 'Oligodendroglioma', rows: [['1p, 1 copy', 1], ['19q, 1 copy', 1]] }, { k: 'etmr', l: 'Multilayered rosettes', rows: [['C19MC, 30 copies', 30], ['Chromosome 2, 3 copies', 3]] },
];
const DILSEG: Record<string, Seg[]> = { gbm: [{ chr: '7', copies: 3 }, { chr: '10', copies: 1 }, focal('EGFR', 30), focal('CDKN2A', 0, 2)], oligo: [{ chr: '1', arm: 'p', copies: 1 }, { chr: '19', arm: 'q', copies: 1 }], etmr: [focal('C19MC', 30), { chr: '2', copies: 3 }] };
const DILGENES: Record<string, string[]> = { gbm: ['EGFR', 'CDKN2A'], oligo: [], etmr: ['C19MC'] };
function DiluteTool() {
  const [k, setK] = useState('gbm'); const [p, setP] = useState(70); const d = DIL.find((x) => x.k === k) ?? DIL[0]; const pur = p / 100; const lost = d.rows.filter(([, c]) => Math.abs(log2of(c, pur)) < 0.15);
  return (
    <Frame id="purity-slider" title="The same tumor, more and more brain" sub="Pull the tumor share down and watch what sinks into the noise. The genome does not change, only the mixture." src={['io-depth', 'io-hemi', 'io-eano']}>
      <div className="flex flex-wrap gap-1.5">{DIL.map((x) => <Chip key={x.k} on={x.k === k} onClick={() => setK(x.k)}>{x.l}</Chip>)}</div>
      <div className="mt-3 grid gap-4 md:grid-cols-[3fr_2fr]">
        <div className="min-w-0 space-y-3"><CnvPlot segs={DILSEG[k] ?? DILSEG.gbm} purity={pur} seed={3} genes={DILGENES[k]} title={`${d.l} at ${p}% tumor`} /><div className="flex h-5 overflow-hidden rounded-full border text-[11px] font-medium" aria-hidden="true"><div style={{ width: `${p}%`, background: hsl(345, 65, 62) }} /><div className="flex-1 bg-muted" /></div><Slider label="Tumor cells in the sample" value={p} min={5} max={100} step={5} unit="%" onChange={setP} /></div>
        <div className="min-w-0 space-y-3">
          <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-xs text-muted-foreground"><th className="pb-1 font-medium">Change</th><th className="pb-1 text-right font-medium">log2</th><th className="pb-1 text-right font-medium">seen?</th></tr></thead><tbody>{d.rows.map(([l, c]) => { const v = log2of(c, pur); const a = Math.abs(v); return <tr key={l} className="border-t"><td className="py-1 pr-2">{l}</td><td className="py-1 text-right tabular-nums">{sgn(v)}</td><td className="py-1 text-right font-medium" style={{ color: wordTone(a >= 0.3 ? hsl(150) : a >= 0.15 ? hsl(38) : hsl(0)) }}>{a >= 0.3 ? 'yes' : a >= 0.15 ? 'barely' : 'no'}</td></tr>; })}</tbody></table></div>
          <Verdict tone={lost.length === 0 ? 'ok' : lost.length === d.rows.length ? 'stop' : 'warn'} title={lost.length === 0 ? 'Everything can still be read' : lost.length === d.rows.length ? 'The plot looks normal, and is wrong' : 'Needles survive, steps drown'}>{lost.length === 0 ? 'Keep lowering the share.' : lost.length === d.rows.length ? 'Write "too little tumor to judge", never "no change".' : 'A plot with one needle and no steps does not prove that the arms are intact.'}</Verdict>
          <Note>The line between "barely" and "no" (0.15) suits the noise of this drawing. Each laboratory has its own.</Note>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3c. one copy or both ───────────── */
function DeepTool() {
  const q = useQuiz<'one' | 'both'>(1); const c = useMemo(() => deepCase(q.seed), [q.seed]); const segs = useMemo<Seg[]>(() => [{ chr: '13', copies: 1 }, focal('CDKN2A', c.copies, 5)], [c]); const right = c.copies === 0 ? 'both' : 'one'; const line = (n: number) => Array.from({ length: 46 }, (_, i) => [5 + i * 2, log2of(n, (5 + i * 2) / 100)] as [number, number]); const pc = Math.round(c.purity * 100);
  return (
    <Frame id="deep-or-single" title="CDKN2A: one copy or both?" sub="In this astrocytoma chromosome 13 is known to have lost one copy. Use it as your ruler. Tumor share is hidden." src={['io-hemi', 'io-eano', 'io-who21', 'io-mtap']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-2"><CnvPlot segs={segs} purity={c.purity} seed={q.seed + 60} genes={['CDKN2A', 'RB1']} title="Genome plot with CDKN2A on 9p and a known single loss of chromosome 13" /><div className="grid grid-cols-2 gap-2"><Stat label="CDKN2A" value={sgn(c.gene)} /><Stat label="Chromosome 13 (one copy lost)" value={sgn(c.known)} /></div></div>
        <div className="min-w-0 space-y-3">
          <Guess q={q} ask="How many copies of CDKN2A are lost?" options={[{ v: 'one', l: 'One: grade unchanged' }, { v: 'both', l: 'Both: grade 4' }]} right={right} />
          {q.guess ? <><Verdict tone={q.guess === right ? 'ok' : 'warn'} title={right === 'both' ? 'Both copies are lost' : 'One copy is lost'}>{right === 'both' ? `The gene lies much deeper than chromosome 13 (${sgn(c.gene)} against ${sgn(c.known)}). At ${pc}% tumor the rest of the signal comes from normal cells.` : `The gene lies as deep as chromosome 13. At ${pc}% tumor one lost copy reads ${sgn(c.known)}.`}</Verdict>
            <Plot x={[0, 100]} y={[-3, 0]} h={210} xTicks={[0, 20, 40, 60, 80, 100]} yTicks={[-3, -2, -1, 0]} xLabel="Tumor cells, %" yLabel="log2 ratio" title="Depth of a deletion against tumor share">{(sx, sy) => <><path d={pathOf(line(1).filter((v) => v[1] > -3), sx, sy)} fill="none" stroke={hsl(210, 75, 52)} strokeWidth={2.2} /><path d={pathOf(line(0).filter((v) => v[1] > -3), sx, sy)} fill="none" stroke={hsl(355, 75, 52)} strokeWidth={2.2} /><line x1={sx(0)} x2={sx(100)} y1={sy(c.gene)} y2={sy(c.gene)} stroke="currentColor" strokeDasharray="4 3" strokeOpacity={0.55} /><circle cx={sx(pc)} cy={sy(c.gene)} r={5} fill={hsl(265, 75, 58)} /><text x={sx(97)} y={sy(-0.66)} fontSize={11} textAnchor="end" fill="currentColor">one copy lost</text><text x={sx(60)} y={sy(-2.1)} fontSize={11} textAnchor="end" fill="currentColor">both lost</text></>}</Plot>
            <p className="text-sm">{copiesOf(c.gene, 1) >= 1 ? `The dashed line crosses both curves. Read alone, ${sgn(c.gene)} could mean both copies lost at ${Math.round((1 - 2 ** c.gene) * 100)}% tumor or one copy lost at ${Math.round(2 * (1 - 2 ** c.gene) * 100)}%.` : `Below -1 one lost copy is impossible, even in pure tumor. This one needs no ruler.`}</p><Next onClick={q.next}>Next tumor</Next></> : <Note>Do not use a fixed cut. Compare the two numbers. If CDKN2A is about as deep as chromosome 13, one copy is left.</Note>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3d. the methylation map ───────────── */
const CLOUDS = CLASSES.map((c, i) => ({ c, d: cloud(c, i).map((p) => `M${clamp(p.x, 4, 356).toFixed(1)} ${clamp(p.y, 4, 256).toFixed(1)}h0.01`).join('') }));
const SHORT: Record<string, string> = { gbm: 'Glioblastoma', phgg: 'pHGG, RTK', dmg: 'Midline K27', g34: 'G34', astro: 'Astrocytoma', oligo: 'Oligo', pilo: 'Pilocytic', pxa: 'PXA', epen: 'PFA', mbshh: 'MB, SHH', mb34: 'MB, 3 and 4', atrt: 'AT/RT', ctrl: 'Normal tissue' };
type Use = 'use' | 'care' | 'drop'; const useOf = (b: Band): Use => (b === 'match' || b === 'lab' ? 'use' : b === 'wary' ? 'care' : 'drop');
const USES: Record<Use, string> = { use: 'Use it, if the slide agrees', care: 'Only as a hint', drop: 'Discard the class' };
function MapTool() {
  const [mode, setMode] = useState<'see' | 'quiz'>('see'); const quiz = mode === 'quiz'; const [k, setK] = useState('astro'); const [pur, setPur] = useState(70); const [odd, setOdd] = useState(false); const [sd, setSd] = useState(1); const q = useQuiz<Use>(1); const c = useMemo(() => { const R = rng(q.seed * 101 + 9); const t = CLASSES[Math.floor(R() * (CLASSES.length - 1))]; const w = q.seed % 3; return { k: t.k, pur: w === 0 ? 0.6 + R() * 0.35 : w === 1 ? 0.07 + R() * 0.3 : 0.5 + R() * 0.4, odd: w === 2 ? 0.45 + R() * 0.5 : 0 }; }, [q.seed]);
  const p = quiz ? place(c.k, c.pur, q.seed, c.odd) : place(k, pur / 100, sd, odd ? 1 : 0); const b = band(p.score); const show = !quiz || !!q.guess; const right = useOf(b); const src = CLASSES.find((x) => x.k === (quiz ? c.k : k)) ?? CLASSES[0]; const purNow = Math.round(quiz ? c.pur * 100 : pur); const isOdd = quiz ? c.odd > 0 : odd; const normal = p.top.k === 'ctrl';
  return (
    <Frame id="methyl-map" title="Drop a sample on the map" sub="Each cloud is a class of reference tumors. Map, clouds and score are a teaching model, not a real classifier." src={['io-capper', 'io-low', 'io-c9', 'io-who21', 'io-v128']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'see', l: 'Explore' }, { v: 'quiz', l: 'Trust it or not?' }]} onChange={setMode} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <svg viewBox="0 0 360 260" className="h-auto w-full rounded-xl border" role="img" aria-label="Map of methylation classes with the sample"><title>Map of methylation classes with the sample</title>
            {CLOUDS.map(({ c: x, d }) => <g key={x.k}><path d={d} stroke={hsl(x.hue, x.k === 'ctrl' ? 8 : 65, 52)} strokeWidth={4.2} strokeLinecap="round" strokeOpacity={0.7} fill="none" /><text x={clamp(x.x, 42, 318)} y={x.k === 'phgg' ? x.y + 27 : x.y < 60 ? x.y - 20 : x.y + 26} fontSize={10.5} textAnchor="middle" fontWeight={600} fill="currentColor" stroke="hsl(var(--card))" strokeWidth={3} paintOrder="stroke">{SHORT[x.k]}</text></g>)}
            {show && p.probs.slice(0, 3).map((x) => <line key={x.c.k} x1={p.x} y1={p.y} x2={x.c.x} y2={x.c.y} stroke="currentColor" strokeDasharray="3 3" strokeOpacity={0.5} strokeWidth={1 + 2 * x.p} />)}
            <circle cx={p.x} cy={p.y} r={10} fill="none" stroke="currentColor" strokeWidth={1.6} /><path d={`M${p.x} ${p.y - 6}l1.8 4.2h4.5l-3.6 2.8l1.4 4.4l-4.1 -2.7l-4.1 2.7l1.4 -4.4l-3.6 -2.8h4.5z`} fill={hsl(48, 100, 50)} stroke="currentColor" strokeWidth={0.8} />
          </svg>
          {!quiz && <><div className="flex flex-wrap gap-1.5">{CLASSES.filter((x) => x.k !== 'ctrl').map((x) => <Chip key={x.k} on={x.k === k} onClick={() => setK(x.k)}>{SHORT[x.k]}</Chip>)}</div><Slider label="Tumor cells in the sample" value={pur} min={5} max={100} step={5} unit="%" onChange={setPur} /><Toggle label="A tumor the classifier has never met" on={odd} onChange={setOdd} /></>}
        </div>
        <div className="min-w-0 space-y-3">
          {quiz && <p className="text-sm">A new sample (star) lands on the map. The classifier returns <b>{p.top.l}</b>, score <b>{p.score.toFixed(2)}</b>.</p>}
          <div className="space-y-1.5" role="img" aria-label={`Best class ${p.top.l}, score ${p.score.toFixed(2)}`}>{p.probs.slice(0, 3).map((x) => <div key={x.c.k} className="text-xs"><div className="flex justify-between"><span>{x.c.l}</span><span className="tabular-nums">{Math.min(0.99, x.p).toFixed(2)}</span></div><div className="relative h-2.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full" style={{ width: `${clamp(x.p, 0, 1) * 100}%`, background: hsl(x.c.hue, x.c.k === 'ctrl' ? 8 : 65, 52) }} />{[50, 84, 90].map((m) => <span key={m} className="absolute top-0 h-full w-px bg-foreground/60" style={{ left: `${m}%` }} />)}</div></div>)}<Note>Lines on the bar: 0.50, 0.84 and 0.90.</Note></div>
          {quiz && <Guess q={q} ask="What do you do with this class?" options={(Object.keys(USES) as Use[]).map((v) => ({ v, l: USES[v] }))} right={right} />}
          {show && <><Verdict tone={b === 'match' ? 'ok' : b === 'drop' ? 'stop' : 'warn'} title={`${p.score.toFixed(2)}: ${{ match: 'a match', lab: 'a match in laboratories that accept 0.84', wary: 'between the lines, only a hint', drop: 'discard' }[b]}`}>{normal && b !== 'drop' ? `Even a good score for normal tissue is a warning: the sample held ${purNow}% ${src.l.toLowerCase()} and the rest was brain. Look at the scraped area.` : b === 'match' || b === 'lab' ? 'Compare with slide, age and site before you write it. If they disagree, think of a mix-up first.' : isOdd && purNow >= 50 ? 'Plenty of tumor, and still no cloud fits. A rare or new type is possible: gene panel, second opinion, newer classifier.' : purNow < 50 ? `Only ${purNow}% of the sample was tumor. Normal tissue pulls it to the middle. Choose a denser area, or use sequencing.` : 'The sample lies at the rim of its cloud. Ask whether slide and genes agree.'}</Verdict>
            {quiz ? <Next onClick={q.next}>Next sample</Next> : <Next onClick={() => setSd((v) => v + 1)}>Another sample</Next>}</>}
        </div>
      </div>
    </Frame>
  );
}

export const TOOLS_IO: Record<string, () => ReactElement> = {
  'smear-bench': () => <SmearTool />,
  'frozen-call': () => <FrozenTool />,
  'ice-artifact': () => <IceTool />,
  'tissue-triage': () => <TriageTool />,
  'who-builder': () => <WhoTool />,
  'report-writer': () => <ReportTool />,
  'purity-limits': () => <PurityTool />,
  'marker-drug': () => <DrugTool />,
  'cnv-reader': () => <CnvTool />,
  'purity-slider': () => <DiluteTool />,
  'deep-or-single': () => <DeepTool />,
  'methyl-map': () => <MapTool />,
};
