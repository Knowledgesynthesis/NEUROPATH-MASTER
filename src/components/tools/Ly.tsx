/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Check, Pause, Play, RotateCcw, Shuffle, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { Crowd } from '@/components/care/Crowd';
import { BrainMap } from '@/components/micro/BrainMap';
import { Scope } from '@/components/micro/Scope';
import { Slide, type Hit } from '@/components/micro/Slide';
import { field } from '@/micro';
import { H, W, count, type Cell, type Kind } from '@/micro/tissue';
import { STAINS, stain as dyeOf } from '@/micro/stains';
import { LANGER, MET, makeCuff, makeFront, makeLch, makeMet, makeRdd, makeSteroid, makeXantho, type CuffOpts, type Front, type Origin } from '@/micro/recipes/ly';
import { pathOf } from '@/lib/plot';
import { rng } from '@/lib/skin';
import { useClock } from '@/lib/useClock';
import { cn, wordTone } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import { CITED, FAIL, GENES, HPF, MARKERS, ORG_NAME, ORIGINS, RATE, ZONES, bestNext, clumpWidth, emboli, geneLeft, hans, her2Mix, her2Score, histioCase, lygGrade, originCase, perHpf, posterior, prior, readCuff, steroidLeft, stopDepth, vesselWidth, type CuffDx, type Hx, type Mk, type Org, type Results } from '@/lib/clinical/ly';

const hsl = (h: number, s = 65, l = 50) => `hsl(${h} ${s}% ${l}%)`;
const Go = ({ id, children }: { id: string; children: ReactNode }) => <Link to={`/learn/${id}`} className="font-medium text-primary hover:underline">{children}</Link>;
function Chip({ on, onClick, children, disabled, tone }: { on: boolean; onClick: () => void; children: ReactNode; disabled?: boolean; tone?: 'right' | 'wrong' }) {
  return <button type="button" aria-pressed={on} disabled={disabled} onClick={onClick} className={cn('inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-left text-xs transition sm:text-sm', on ? 'border-primary bg-primary/15 font-semibold' : 'hover:bg-muted', tone === 'right' && 'border-emerald-500 ring-2 ring-emerald-500', tone === 'wrong' && 'border-rose-500 ring-2 ring-rose-500')}>{tone === 'right' && <Check className="h-3.5 w-3.5" />}{tone === 'wrong' && <X className="h-3.5 w-3.5" />}{children}</button>;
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
const Next = ({ onClick, children = 'Next slide' }: { onClick: () => void; children?: ReactNode }) => <Button variant="outline" onClick={onClick}><Shuffle className="h-4 w-4" /> {children}</Button>;
const Rows = ({ rows }: { rows: [string, ReactNode][] }) => <dl className="space-y-1 text-sm">{rows.map(([a, b]) => <div key={a} className="flex justify-between gap-3 border-b border-dashed pb-1"><dt className="shrink-0 text-muted-foreground">{a}</dt><dd className="min-w-0 text-right font-medium">{b}</dd></div>)}</dl>;
const Note = ({ children }: { children: ReactNode }) => <p className="text-xs text-muted-foreground">{children}</p>;

const PlayBar = ({ c, label = 'Run' }: { c: ReturnType<typeof useClock>; label?: string }) => (
  <div className="flex flex-wrap gap-2"><Button variant="soft" onClick={() => c.setRunning(!c.running)}>{c.running ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> {label}</>}</Button><Button variant="outline" onClick={c.reset}><RotateCcw className="h-4 w-4" /> Reset</Button></div>
);
const MM2 = (W * H) / 1e6; const MID = { x: 170, y: 127, w: 380 }; const HIGH = { x: 270, y: 202, w: 180 };
const pct = (v: number) => `${Math.round(v * 100)}%`;
/** a horizontal bar with its number */
const Bar = ({ l, v, hue, note, max = 100 }: { l: string; v: number; hue: number; note?: string; max?: number }) => <div className="text-sm"><div className="flex justify-between gap-2"><span className="min-w-0">{l}</span><span className="shrink-0 font-semibold tabular-nums">{note ?? `${v < 10 && v > 0 ? v.toFixed(1) : Math.round(v)}%`}</span></div><div className="mt-0.5 h-2.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full transition-all" style={{ width: `${Math.min(100, (Math.max(0, v) / max) * 100)}%`, background: hsl(hue) }} /></div></div>;

/* ───────────── 1a. build a cuff ───────────── */
interface CuffSet { large: number; spill: number; rings: number; ebv: boolean; macro: number }
const CUFFS: { l: string; v: CuffSet; say: string }[] = [
  { l: 'Viral encephalitis', v: { large: 0, spill: 0, rings: 1, ebv: false, macro: 0 }, say: 'Small T cells, a few small B cells, and a wall that stays whole.' },
  { l: 'Large B-cell lymphoma', v: { large: 90, spill: 40, rings: 6, ebv: false, macro: 2 }, say: 'Large B cells inside the wall, reticulin like a cut onion, and cells on the move.' },
  { l: 'Lymphomatoid granulomatosis', v: { large: 12, spill: 2, rings: 2, ebv: true, macro: 2 }, say: 'Most cells are T cells. The few large ones are the tumor, and they carry EBV.' },
  { l: 'After transplant', v: { large: 85, spill: 30, rings: 5, ebv: true, macro: 4 }, say: 'Looks like the ordinary lymphoma until you order EBER.' },
];
const cuffOpts = (c: CuffSet): CuffOpts => ({ large: c.large / 100, spill: c.spill / 100, rings: c.rings, macro: c.macro, ebv: c.ebv ? 1 : 0, width: 46, cuffs: 5, bcells: c.large > 50 ? 0.03 : 0.15, dead: c.ebv ? 0.9 : 0 });
const cuffKey = (c: CuffSet) => `ly-cuff-${c.large}-${c.spill}-${c.rings}-${Number(c.ebv)}-${c.macro}`;
const CUFF_DX: { v: CuffDx; l: string }[] = [{ v: 'inflammation', l: 'Inflammation' }, { v: 'lymphoma', l: 'Large B-cell lymphoma' }, { v: 'lyg', l: 'Lymphomatoid granulomatosis' }];
function mysteryCuff(seed: number): CuffSet { const R = rng(seed * 43 + 9); for (let i = 0; i < 4; i++) R(); const k = Math.floor(R() * 3); const r = (a: number, b: number) => Math.round(a + R() * (b - a)); return k === 0 ? { large: r(0, 2), spill: 0, rings: r(0, 2), ebv: false, macro: r(0, 3) } : k === 1 ? { large: r(60, 95), spill: r(20, 60), rings: r(3, 7), ebv: R() < 0.25, macro: r(0, 5) } : { large: r(8, 22), spill: r(0, 3), rings: r(1, 2), ebv: true, macro: r(0, 4) }; }
/** the wall in cross section: rings and cell sizes, drawn large */
function CuffSketch({ c }: { c: CuffSet }) {
  const R = rng(c.large * 7 + c.rings * 3 + 5); const cells: { x: number; y: number; r: number; big: boolean }[] = []; for (let i = 0; i < 400 && cells.length < 70; i++) { const big = R() * 100 < c.large; const r = big ? 8 : 4.6, a = R() * 6.283, q = 30 + R() * 48; const x = 90 + Math.cos(a) * q, y = 90 + Math.sin(a) * q; if (cells.every((k) => Math.hypot(k.x - x, k.y - y) > k.r + r + 0.6)) cells.push({ x, y, r, big }); }
  return (
    <svg viewBox="0 0 350 180" className="h-auto w-full" role="img" aria-label="Sketch of one vessel with its cuff"><title>Sketch of one vessel with its cuff</title>
      <circle cx={90} cy={90} r={24} fill={hsl(0, 60, 78)} stroke={hsl(0, 60, 45)} strokeWidth={3} />
      {Array.from({ length: c.rings }, (_, i) => <circle key={i} cx={90} cy={90} r={29 + ((i + 0.5) * 52) / Math.max(1, c.rings)} fill="none" stroke="currentColor" strokeWidth={1.4} className="text-foreground" opacity={0.75} />)}
      {cells.map((k, i) => <circle key={i} cx={k.x} cy={k.y} r={k.r} fill={k.big ? hsl(265, 45, c.ebv ? 42 : 62) : hsl(215, 70, 45)} stroke={k.big && c.ebv ? hsl(45, 90, 50) : 'none'} strokeWidth={2} />)}
      <g fontSize={11.5} fill="currentColor"><circle cx={196} cy={30} r={8} fill={hsl(265, 45, c.ebv ? 42 : 62)} stroke={c.ebv ? hsl(45, 90, 50) : 'none'} strokeWidth={2} /><text x={211} y={34}>{`large B cell${c.ebv ? ', EBV' : ''}`}</text><circle cx={196} cy={56} r={4.6} fill={hsl(215, 70, 45)} /><text x={211} y={60}>small T or B cell</text><path d="M186 82h20" stroke="currentColor" strokeWidth={1.6} /><text x={211} y={86}>{`reticulin: ${c.rings} ${c.rings === 1 ? 'ring' : 'rings'}`}</text><circle cx={196} cy={108} r={7} fill={hsl(0, 60, 78)} stroke={hsl(0, 60, 45)} strokeWidth={2} /><text x={211} y={112}>lumen and wall</text></g>
    </svg>
  );
}
function CuffTool() {
  const [mode, setMode] = useState<'build' | 'quiz'>('build'); const [set, setSet] = useState<CuffSet>(CUFFS[1].v); const [seed, setSeed] = useState(2); const q = useQuiz<CuffDx>(1); const quiz = mode === 'quiz'; const mys = useMemo(() => mysteryCuff(q.seed), [q.seed]); const c = quiz ? mys : set; const sd = quiz ? q.seed + 40 : seed; const key = cuffKey(c); const make = useMemo(() => makeCuff(cuffOpts(c)), [c]); const fd = field(key, sd, make); const open = !quiz || !!q.guess; const read = readCuff(c);
  const lymph = ['large B cell', 'large EBV-positive B cell', 'small T cell', 'small B cell']; const eb = count(fd, dyeOf('ebv')).p; const per = perHpf(eb, MM2); const up = (v: Partial<CuffSet>) => setSet((o) => ({ ...o, ...v })); const right: CuffDx = read.dx === 'lyg' || read.dx === 'lymphoma' ? read.dx : 'inflammation';
  return (
    <Frame id="cuff-builder" title="Who sits in the cuff?" sub="Mix a cuff cell by cell and watch every stain follow. The slides are generated: teaching models, not photographs." src={['ly-path', 'ly-po', 'ly-lyg']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'build', l: 'Build a cuff' }, { v: 'quiz', l: 'Read a mystery cuff' }]} onChange={setMode} />
      {!quiz && <div className="mt-3 flex flex-wrap gap-1.5">{CUFFS.map((p) => <Chip key={p.l} on={cuffKey(p.v) === cuffKey(set)} onClick={() => setSet(p.v)}>{p.l}</Chip>)}</div>}
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Scope key={quiz ? `q${q.seed}` : `b${seed}`} tissue={key} make={make} seed={sd} labels={open} title={open ? read.title : 'Mystery cuff'} stains={['he', 'cd20', 'cd3', 'ki67', 'retic', 'ebv', 'cd68', 'gfap']} start={MID} /></div>
        <div className="min-w-0 space-y-3">
          {quiz ? <Guess q={q} ask="What is in the wall?" options={CUFF_DX} right={right} /> : <>
            <CuffSketch c={set} />
            <Slider label="Large B cells in the cuff" value={set.large} min={0} max={100} unit="%" onChange={(v) => up({ large: v })} />
            <Slider label="Cells that left the cuff" value={set.spill} min={0} max={60} unit="%" onChange={(v) => up({ spill: v })} />
            <Slider label="Reticulin rings" value={set.rings} min={0} max={7} onChange={(v) => up({ rings: v })} />
            <Toggle label="Large cells carry EBV" on={set.ebv} onChange={(v) => up({ ebv: v })} />
          </>}
          {open ? <>
            <Verdict tone={quiz ? (q.guess === right ? 'ok' : 'warn') : read.dx === 'inflammation' ? 'ok' : read.dx === 'unsure' ? 'warn' : 'stop'} title={read.title}><ul className="list-disc space-y-0.5 pl-4">{read.why.map((w) => <li key={w}>{w}</li>)}</ul></Verdict>
            <div className="grid grid-cols-3 gap-2">{(['cd20', 'cd3', 'ki67'] as const).map((s) => <Stat key={s} label={STAINS[s].name} value={pct(count(fd, dyeOf(s), lymph).share)} />)}</div><Note>Share of all lymphoid cells counted on this very slide.</Note>
            {eb > 0 && <p className="text-sm"><span className="font-semibold">EBER:</span> {eb} nuclei on this glass, about {Math.round(per)} per high-power field of {HPF.toFixed(2)} mm².{read.dx === 'lyg' ? ` In lymphomatoid granulomatosis that is grade ${lygGrade(per)} (1: under 5, 2: 5 to 20 and up to 50, 3: over 50).` : ''}</p>}
          </> : <Note>Judge cell size on H&E at high power. Then CD20 against CD3, then reticulin. EBER last.</Note>}
          {quiz ? q.guess && <Next onClick={q.next}>Next cuff</Next> : <Next onClick={() => setSeed((s) => s + 1)}>Another vessel field</Next>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1b. steroids ───────────── */
const core = (seed: number, i: number) => { const R = rng(seed * 61 + i * 17 + 3); for (let k = 0; k < 4; k++) R(); return { x: R() * (W - 170), y: R() * (H - 127.5), w: 170 }; };
const NEED = 25;
function SteroidTool() {
  const c = useClock({ rate: 1.6, max: 14 }); const day = Math.round(c.t); const [seed, setSeed] = useState(1); const [cores, setCores] = useState<number[]>([]); const key = `ly-melt-${day}`; const make = useMemo(() => makeSteroid(steroidLeft(day)), [day]); const fd = field(key, seed, make);
  const inView = (i: number) => { const v = core(seed * 50, i); return { v, n: fd.cells.filter((k) => k.k.name === 'large B cell' && k.state !== 3 && k.x > v.x && k.x < v.x + v.w && k.y > v.y && k.y < v.y + v.w * (H / W)).length }; };
  const seen = cores.map(inView); const good = seen.some((s) => s.n >= NEED); const go = (d: number) => { c.setRunning(false); c.setT(d); setCores([]); };
  const line = (f: (d: number) => number) => Array.from({ length: 29 }, (_, i): [number, number] => [i / 2, f(i / 2)]);
  return (
    <Frame id="steroid-melt" title="The tumor that melts" sub="Give dexamethasone, let the days run, then send a needle. The speed of melting here is a model; the biopsy numbers below are from patients." src={['ly-austria', 'ly-essen', 'ly-path']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Scope key={seed} tissue={key} make={make} seed={seed} labels={false} title={`Lymphoma after ${day} ${day === 1 ? 'day' : 'days'} of steroid`} stains={['he', 'cd20', 'cd68', 'cd3', 'gfap', 'retic']} marks={seen.map((s, i) => ({ x: s.v.x + 85, y: s.v.y + 64, r: 64, hue: s.n >= NEED ? 150 : 0, label: `core ${i + 1}` }))} /></div>
        <div className="min-w-0 space-y-3">
          <Slider label="Days of steroid" value={day} min={0} max={14} unit=" days" onChange={go} /><PlayBar c={c} label="Let days run" />
          <Plot h={170} x={[0, 14]} y={[0, 100]} xTicks={[0, 3, 7, 10, 14]} yTicks={[0, 50, 100]} xLabel="days of steroid" yLabel="% of its peak" title="Model: tumor cells fall, macrophages rise">{(sx, sy) => <><path d={pathOf(line((d) => steroidLeft(d) * 100), sx, sy)} fill="none" stroke={hsl(265)} strokeWidth={2.5} /><path d={pathOf(line((d) => (100 * (5 + (1 - steroidLeft(d)) * 24)) / 29), sx, sy)} fill="none" stroke={hsl(30, 85)} strokeWidth={2.5} strokeDasharray="6 3" /><line x1={sx(day)} x2={sx(day)} y1={sy(0)} y2={sy(100)} stroke="currentColor" strokeWidth={1.5} /><g fontSize={11} fill="currentColor"><text x={sx(4.6)} y={sy(38)}>tumor cells</text><text x={sx(9)} y={sy(72)}>macrophages</text></g></>}</Plot>
          <div className="flex flex-wrap gap-2"><Button onClick={() => setCores((o) => (o.length < 6 ? [...o, o.length] : o))} disabled={cores.length >= 6}>Take a core</Button>{cores.length > 0 && <Button variant="outline" onClick={() => { setCores([]); setSeed((s) => s + 1); }}>New patient</Button>}</div>
          {cores.length > 0 ? <Verdict tone={good ? 'ok' : 'warn'} title={good ? 'Enough large B cells in at least one core' : 'No core can prove lymphoma'}>Large B cells per core: {seen.map((s) => s.n).join(', ')}. {good ? 'CD20, Ki-67 and cell size agree.' : 'You see macrophages, T cells and gliosis. Write "not diagnostic", name the steroid, and ask for MYD88.'}</Verdict> : <Note>Rule of this game: a core needs {NEED} large cells for a safe diagnosis.</Note>}
        </div>
      </div>
      <div className="mt-4 grid gap-4 border-t pt-4 sm:grid-cols-2">
        {(['steroid', 'none'] as const).map((k) => { const v = Math.round((FAIL[k][0] / FAIL[k][1]) * 100); return <Crowd key={k} title={k === 'steroid' ? 'Of 100 biopsies after steroids' : 'Of 100 biopsies without steroids'} groups={[{ count: v, label: `without a diagnosis ${k === 'steroid' ? 'after steroids' : 'with no steroids'} (${FAIL[k][0]} of ${FAIL[k][1]})`, hue: k === 'steroid' ? 0 : 210 }]} />; })}
      </div>
      <p className="mt-2 text-sm">Eight studies pooled: 90 of 100 biopsies still work after steroids. Failure is about three times as common, so hold the drug when the patient can wait, and never cancel the biopsy because a dose was given.</p>
    </Frame>
  );
}

/* ───────────── 1c. mystery slides ───────────── */
type Ldx = 'lym' | 'ster' | 'enc' | 'ms' | 'gbm' | 'small';
const LDX: { v: Ldx; l: string; k: string; clue: string }[] = [
  { v: 'lym', l: 'CNS lymphoma', k: 'pcnsl', clue: 'Large CD20-positive cells in rings round vessels, Ki-67 near 90%.' }, { v: 'ster', l: 'Lymphoma after steroids', k: 'pcnsl-steroid', clue: 'Macrophages and T cells, hardly a large cell, and split reticulin left behind.' },
  { v: 'enc', l: 'Encephalitis', k: 'encephalitis-cuff', clue: 'Thin cuffs of small T cells, microglial nodules, neurons in place.' }, { v: 'ms', l: 'Demyelinating plaque', k: 'ms-active', clue: 'Myelin gone with a sharp edge, axons kept, macrophages full of myelin.' },
  { v: 'gbm', l: 'Glioblastoma', k: 'gbm', clue: 'Fibrillary, GFAP and OLIG2 positive nuclei, palisades, glomerulus-like vessels.' }, { v: 'small', l: 'Small cell carcinoma', k: 'met-small-cell', clue: 'Molded nuclei with crush, keratin and synaptophysin positive.' },
];
/** what each stain shows in each of the six: + many cells, s scattered guests, - none */
const BOARD: Record<string, Record<Ldx, '+' | 's' | '-'>> = {
  cd20: { lym: '+', ster: 's', enc: 's', ms: 's', gbm: '-', small: '-' }, cd3: { lym: 's', ster: '+', enc: '+', ms: 's', gbm: 's', small: '-' }, cd68: { lym: 's', ster: '+', enc: '+', ms: '+', gbm: 's', small: 's' }, ki67: { lym: '+', ster: '-', enc: '-', ms: '-', gbm: 's', small: '+' },
  gfap: { lym: 's', ster: 's', enc: 's', ms: 's', gbm: '+', small: 's' }, ck: { lym: '-', ster: '-', enc: '-', ms: '-', gbm: '-', small: '+' }, lfb: { lym: 's', ster: 's', enc: '+', ms: '-', gbm: 's', small: 's' }, retic: { lym: '+', ster: '+', enc: '-', ms: '-', gbm: 's', small: 's' },
};
const SIGN = { '+': 'many', s: 'some', '-': 'none' } as const;
function PanelTool() {
  const [mode, setMode] = useState<'slide' | 'hans'>('slide'); const q = useQuiz<Ldx>(1); const R = rng(q.seed * 29 + 1); R(); R(); const right = LDX[Math.floor(R() * 6) % 6]; const [got, setGot] = useState<string[]>([]); const [h, setH] = useState([false, true, true]); const type = hans(h[0], h[1], h[2]);
  return (
    <Frame id="lymphoma-panel" title="Six slides that fool people" sub="Spend as few stains as you can. The board shows what each ordered stain does in all six." src={['ly-path', 'ly-po', 'ly-mol']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'slide', l: 'Mystery slides' }, { v: 'hans', l: 'Cell of origin' }]} onChange={setMode} />
      {mode === 'slide' ? <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Scope key={q.seed} tissue={right.k} seed={q.seed + 60} labels={!!q.guess} title="Mystery biopsy" stains={['he', ...(q.guess ? Object.keys(BOARD) : got)]} /></div>
        <div className="min-w-0 space-y-3">
          <div><div className="mb-1 text-sm font-medium">Order a stain ({got.length} used)</div><div className="flex flex-wrap gap-1.5">{Object.keys(BOARD).map((s) => <Chip key={s} on={got.includes(s)} disabled={got.includes(s) || !!q.guess} onClick={() => setGot((o) => [...o, s])}>{STAINS[s].name}</Chip>)}</div></div>
          {got.length > 0 && <div className="overflow-x-auto"><table className="w-full text-xs"><thead><tr><th className="py-1 text-left font-medium">If it were</th>{got.map((s) => <th key={s} className="px-1 py-1 text-center font-medium">{STAINS[s].name}</th>)}</tr></thead><tbody>{LDX.map((d) => <tr key={d.v} className="border-t"><td className="py-1 pr-1">{d.l}</td>{got.map((s) => { const v = BOARD[s][d.v]; return <td key={s} className="px-1 py-1 text-center"><span className={cn('inline-block min-w-[2.6rem] rounded px-1', v === '+' ? 'bg-primary/25 font-semibold' : v === 's' ? 'bg-muted' : 'text-muted-foreground')}>{SIGN[v]}</span></td>; })}</tr>)}</tbody></table></div>}
          <Guess q={q} ask="Your diagnosis" options={LDX.map((d) => ({ v: d.v, l: d.l }))} right={right.v} />
          {q.guess && <><Verdict tone={q.guess === right.v ? 'ok' : 'warn'} title={right.l}>{right.clue} {got.length === 0 ? 'You used no stain: prove it before you sign.' : got.length <= 2 ? 'Good economy.' : 'Two or three stains usually do it here.'}</Verdict>{right.v === 'ster' && <Note>CD20 and Ki-67 look almost like inflammation. Split reticulin and the drug chart are the clues; MYD88 is the proof.</Note>}{right.v === 'ms' && <Note>More on this slide: <Go id="ms-plaque">the plaque</Go>.</Note>}<Next onClick={() => { q.next(); setGot([]); }} /></>}
        </div>
      </div> : <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="space-y-2">{['CD10', 'BCL6', 'MUM1'].map((m, i) => <Toggle key={m} label={`${m} in 30% of cells or more`} on={h[i]} onChange={(v) => setH((o) => o.map((x, j) => (j === i ? v : x)))} />)}<Verdict tone="info" title={type === 1 ? 'Germinal center type' : 'Activated B-cell type'}>{type === 1 ? 'Unusual in the brain. CD10 is positive in under 10% of primary CNS lymphomas: search the body for a source.' : 'The usual answer in the brain, and the type tied to MYD88 and CD79B mutations.'}</Verdict></div>
        <div className="min-w-0"><svg viewBox="0 0 340 210" className="h-auto w-full" role="img" aria-label="Hans rule as a path"><title>Hans rule as a path</title>
          {([[60, 24, 'CD10', 0], [60, 94, 'BCL6', 1], [60, 164, 'MUM1', 2]] as const).map(([x, y, l, i]) => { const live = i === 0 || (!h[0] && (i === 1 || h[1])); return <g key={l} opacity={live ? 1 : 0.3}><rect x={x - 40} y={y - 16} width={80} height={32} rx={8} fill={live ? hsl(225, 60, 50) : 'hsl(var(--muted))'} /><text x={x} y={y + 5} fontSize={13} fontWeight={700} textAnchor="middle" fill={live ? 'hsl(0 0% 100%)' : 'currentColor'}>{l}</text></g>; })}
          {([['M100 24H200', h[0]], ['M60 40V78', !h[0]], ['M100 94H200', !h[0] && !h[1]], ['M60 110V148', !h[0] && h[1]], ['M100 158L200 104', !h[0] && h[1] && h[2]], ['M100 170C160 178 246 190 246 40', !h[0] && h[1] && !h[2]]] as [string, boolean][]).map(([d, on]) => <path key={d} d={d} fill="none" stroke={on ? hsl(225, 70, 55) : 'currentColor'} strokeOpacity={on ? 1 : 0.25} strokeWidth={on ? 4 : 1.5} />)}
          <g fontSize={10.5} fill="currentColor"><text x={108} y={18}>positive</text><text x={66} y={64}>negative</text><text x={108} y={88}>negative</text><text x={66} y={134}>positive</text><text x={156} y={146}>positive</text><text x={110} y={190}>negative</text></g>
          {([[24, 'Germinal center', type === 1], [94, 'Activated', type === 2]] as [number, string, boolean][]).map(([y, l, on]) => <g key={l}><rect x={202} y={y - 16} width={126} height={32} rx={8} fill={on ? hsl(28, 80, 42) : 'hsl(var(--muted))'} stroke="currentColor" strokeOpacity={0.3} /><text x={265} y={y + 4.5} fontSize={12} fontWeight={700} textAnchor="middle" fill={on ? 'hsl(0 0% 100%)' : 'currentColor'}>{l}</text></g>)}
        </svg><Note>In CNS large B-cell lymphoma: MUM1 positive in 90 to 100%, BCL6 in 60 to 80%, CD10 in under 10%.</Note></div>
      </div>}
    </Frame>
  );
}

/* ───────────── 2a. the quartet ───────────── */
const QUAD: { id: Hx; l: string; k: string; shape: string }[] = [
  { id: 'lch', l: 'Langerhans', k: 'lch', shape: 'grooved nucleus, pink oval body' }, { id: 'ecd', l: 'Erdheim-Chester', k: 'ecd', shape: 'foam, Touton cells, scar' }, { id: 'rdd', l: 'Rosai-Dorfman', k: 'rdd', shape: 'giant pale cell with guests inside' }, { id: 'jxg', l: 'Xanthogranuloma', k: 'ly-jxg', shape: 'plain and foamy cells, Touton cells, no scar' },
];
const FACTS4: { s: string; l: string; cells: Record<Hx, string>; say: string }[] = [
  { s: 'he', l: 'Shape', cells: { lch: 'groove', ecd: 'foam and scar', rdd: 'guests inside', jxg: 'foam', alk: 'any shape' }, say: 'Fold, foam or guests: the first guess comes from H&E at high power.' },
  { s: 's100', l: 'S100', cells: { lch: '+', ecd: 'weak, 20 to 30%', rdd: '+', jxg: '-', alk: 'half of cases' }, say: 'Two light up fully, Langerhans and Rosai-Dorfman. S100 cannot split them.' },
  { s: 'cd1a', l: 'CD1a', cells: { lch: '+', ecd: '-', rdd: '-', jxg: '-', alk: '-' }, say: 'One disease only.' }, { s: 'cd207', l: 'Langerin', cells: { lch: '+', ecd: '-', rdd: '-', jxg: '-', alk: '-' }, say: 'The Birbeck granule protein: again one disease only.' },
  { s: 'cd163', l: 'CD163', cells: { lch: 'guests only', ecd: '+', rdd: 'often +', jxg: '+', alk: '+' }, say: 'In Langerhans disease only the macrophage guests are brown.' },
  { s: 'braf', l: 'BRAF V600E', cells: { lch: '55%', ecd: '50%', rdd: 'none of 21', jxg: '5 of 10 in the brain', alk: '-' }, say: 'The slides show mutated cases. The stain can miss: sequence too.' },
];
const HXL: Record<Hx, string> = { lch: 'Langerhans cell histiocytosis', ecd: 'Erdheim-Chester disease', rdd: 'Rosai-Dorfman disease', jxg: 'Juvenile xanthogranuloma', alk: 'ALK-positive histiocytosis' };
const HXWHY: Record<Hx, string> = { lch: 'CD1a and langerin in the grooved cells. Nothing else does that.', ecd: 'Foam and scar that are CD163 positive and CD1a negative, in an adult, with both leg bones involved. Without the scan you could only write "xanthogranuloma family".', rdd: 'Huge S100-positive cells without CD1a, whole lymphocytes inside, plasma cells all around. It sits on the dura and copies meningioma.', jxg: 'The same cells as Erdheim-Chester disease, but in a child, with little scar, clean leg bones and no ALK.', alk: 'A small child, a CD163-positive lesion that fits no type, and a positive ALK stain. An ALK inhibitor is the payoff.' };
function QuartetTool() {
  const [mode, setMode] = useState<'see' | 'quiz'>('see'); const [f, setF] = useState(0); const [seed, setSeed] = useState(1); const q = useQuiz<Hx>(1); const [got, setGot] = useState<string[]>([]); const cs = useMemo(() => histioCase(q.seed), [q.seed]); const fact = FACTS4[f] ?? FACTS4[0]; const R = rng(q.seed * 13 + 2); R(); const braf = cs.dx !== 'rdd' && cs.dx !== 'alk' && R() < 0.53;
  const make = useMemo(() => (cs.dx === 'lch' ? makeLch(braf, 0.5 + (q.seed % 4) * 0.35) : cs.dx === 'rdd' ? makeRdd(95, 0.45) : cs.dx === 'ecd' ? makeXantho(0.85, 6 + (q.seed % 4), 1, braf) : cs.dx === 'jxg' ? makeXantho(0.45, 9, 0.15, braf) : makeXantho(0.25, 2, 0.1, false)), [cs, q.seed, braf]);
  const ask = (k: string) => setGot((o) => (o.includes(k) ? o : [...o, k]));
  return (
    <Frame id="histio-quartet" title="The quartet" sub="One factor at a time across four diseases, then whole cases. Generated slides: models of the look." src={['ly-lchrev', 'ly-ecd', 'ly-rdd', 'ly-jxg', 'ly-alk']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'see', l: 'Compare' }, { v: 'quiz', l: 'Solve a case' }]} onChange={setMode} />
      {mode === 'see' ? <>
        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Factor">{FACTS4.map((x, i) => <Chip key={x.s} on={i === f} onClick={() => setF(i)}>{x.l}</Chip>)}</div>
        <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">{QUAD.map((d) => <figure key={d.id} className="min-w-0"><Slide tissue={d.k} seed={seed} stain={fact.s} view={HIGH} title={`${d.l}, ${STAINS[fact.s].name}`} /><figcaption className="mt-1 text-xs"><span className="block font-semibold">{d.l}</span><span className="text-muted-foreground">{fact.s === 'he' ? d.shape : fact.cells[d.id]}</span></figcaption></figure>)}</div>
        <p className="mt-2 text-sm" aria-live="polite">{fact.say}</p>
        <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[20rem] text-xs"><thead><tr><th className="py-1 text-left">Factor</th>{QUAD.map((d) => <th key={d.id} className="px-1 py-1 text-left">{d.l}</th>)}<th className="px-1 py-1 text-left">ALK type</th></tr></thead><tbody>{FACTS4.map((x, i) => <tr key={x.s} className={cn('border-t', i === f && 'bg-primary/10 font-semibold')}><td className="py-1 pr-1">{x.l}</td>{[...QUAD.map((d) => d.id), 'alk' as Hx].map((d) => <td key={d} className="px-1 py-1">{x.cells[d]}</td>)}</tr>)}</tbody></table></div>
        <div className="mt-3"><Next onClick={() => setSeed((s) => s + 1)}>Four new slides</Next></div>
      </> : <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Scope key={q.seed} tissue={`ly-hx-${q.seed}`} make={make} seed={q.seed + 5} labels={!!q.guess} title="Mystery histiocytic lesion" stains={['he', 's100', 'cd1a', 'cd207', 'cd163', 'braf']} start={MID} /></div>
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-muted/60 p-3 text-sm">A {cs.age} {cs.sex} with this finding: {cs.site}.</div>
          <div className="flex flex-wrap gap-1.5"><Chip on={got.includes('bone')} onClick={() => ask('bone')}>Scan the bones</Chip><Chip on={got.includes('alk')} onClick={() => ask('alk')}>Stain for ALK</Chip></div>
          {got.length > 0 && <Rows rows={[...(got.includes('bone') ? [['Bone scan', cs.bones] as [string, string]] : []), ...(got.includes('alk') ? [['ALK', cs.dx === 'alk' ? 'positive in the histiocytes' : 'negative'] as [string, string]] : [])]} />}
          <Guess q={q} ask="Which disease?" options={(['lch', 'ecd', 'rdd', 'jxg', 'alk'] as Hx[]).map((v) => ({ v, l: HXL[v] }))} right={cs.dx} />
          {q.guess && <><Verdict tone={q.guess === cs.dx ? 'ok' : 'warn'} title={HXL[cs.dx]}>{HXWHY[cs.dx]}</Verdict>{cs.dx !== 'alk' && <p className="text-sm">{braf ? 'This lesion carries BRAF V600E.' : cs.dx === 'rdd' ? 'BRAF is normal, as usual here. Test KRAS and MAP2K1.' : 'BRAF V600E is absent: go on to MAP2K1, RAS, ARAF and fusions.'}</p>}<Next onClick={() => { q.next(); setGot([]); }}>Next case</Next></>}
        </div>
      </div>}
    </Frame>
  );
}

/* ───────────── 2b. hunt ───────────── */
const AGED: { v: 'fresh' | 'storm' | 'old'; l: string; eos: number; many: number }[] = [{ v: 'fresh', l: 'Fresh lesion', eos: 1, many: 1 }, { v: 'storm', l: 'Eosinophil storm', eos: 3.2, many: 0.5 }, { v: 'old', l: 'Old or treated', eos: 0.1, many: 0.09 }];
const WHAT = (n: string) => (n === 'eosinophil' ? 'An eosinophil: two small lobes in a bright red body.' : n === 'giant cell' ? 'A giant cell: many nuclei. It decides nothing.' : n === 'foamy macrophage' ? 'A foamy macrophage: round nucleus without a fold, CD1a negative.' : n.includes('lymph') ? 'A lymphocyte: small, dark and round.' : 'Not a Langerhans cell: no groove.');
function GrooveHunt() {
  const [kind, setKind] = useState<'fresh' | 'storm' | 'old'>('fresh'); const [seed, setSeed] = useState(1); const [hits, setHits] = useState<Cell[]>([]); const [miss, setMiss] = useState<Cell[]>([]); const [say, setSay] = useState('Tap ten nuclei with a fold. High power helps.'); const [show, setShow] = useState(false); const k = AGED.find((x) => x.v === kind) ?? AGED[0]; const make = useMemo(() => makeLch(true, k.eos, k.many), [k]); const key = `ly-hunt-${kind}`; const fd = field(key, seed, make); const all = fd.cells.filter((c) => c.k.name === LANGER.name && c.x > 0 && c.x < W && c.y > 0 && c.y < H).length; const done = hits.length >= 10;
  const wipe = () => { setHits([]); setMiss([]); setShow(false); }; const tap = (h: Hit) => { const c = h.cell; if (done) return; if (!c) { setSay('No nucleus there.'); return; } if ([...hits, ...miss].some((m) => m.x === c.x && m.y === c.y)) { setSay('You have that one.'); return; } if (c.k.name === LANGER.name) { setHits((o) => [...o, c]); setSay('Yes: pale, folded, pink oval body.'); } else { setMiss((o) => [...o, c]); setSay(WHAT(c.k.name)); } };
  const acc = hits.length + miss.length ? hits.length / (hits.length + miss.length) : 0;
  return (
    <Frame id="groove-hunt" title="Find the fold" sub="Ten Langerhans cells on H&E alone. Then let CD1a check you." src={['ly-lchrev']}>
      <div className="flex flex-wrap gap-1.5">{AGED.map((a) => <Chip key={a.v} on={a.v === kind} onClick={() => { setKind(a.v); wipe(); setSay('Tap ten nuclei with a fold.'); }}>{a.l}</Chip>)}</div>
      <div className="mt-3 grid gap-4 md:grid-cols-[3fr_2fr]">
        <div className="min-w-0"><Scope key={`${kind}-${seed}`} tissue={key} make={make} seed={seed} labels={false} onPick={tap} stains={show || done ? ['he', 'cd1a', 'cd207', 's100', 'cd163'] : ['he']} start={HIGH} title={`Langerhans cell histiocytosis, ${k.l.toLowerCase()}`} marks={[...hits.map((c) => ({ x: c.x, y: c.y, r: 9, hue: 150 })), ...miss.map((c) => ({ x: c.x, y: c.y, r: 7, hue: 0 }))]} /></div>
        <div className="min-w-0 space-y-3">
          <p className="min-h-[2.5rem] text-sm" aria-live="polite">{say}</p>
          <div className="grid grid-cols-3 gap-2"><Stat label="Found" value={`${hits.length}/10`} /><Stat label="Wrong taps" value={miss.length} /><Stat label="On this glass" value={show || done ? all : '?'} /></div>
          <svg viewBox="0 0 340 100" className="h-auto w-full" role="img" aria-label="The fold compared with three guests"><title>The fold compared with three guests</title>
            <g transform="translate(46 40)"><ellipse rx={34} ry={28} fill={hsl(345, 70, 85)} /><path d="M-19 0C-17 -17 17 -17 19 0C17 15 -17 15 -19 0Z" fill={hsl(255, 40, 78)} stroke={hsl(255, 40, 35)} strokeWidth={1.5} /><path d="M-16 -2C-6 5 6 -7 16 1" fill="none" stroke={hsl(255, 45, 25)} strokeWidth={2} /></g>
            <g transform="translate(132 40)"><circle r={18} fill={hsl(0, 80, 65)} /><circle cx={-5} cy={-4} r={6} fill={hsl(255, 50, 30)} /><circle cx={6} cy={3} r={6} fill={hsl(255, 50, 30)} /></g><g transform="translate(212 40)"><circle r={13} fill={hsl(255, 50, 30)} /></g><g transform="translate(294 40)"><circle r={30} fill={hsl(40, 30, 92)} stroke={hsl(20, 20, 50)} /><circle cx={10} cy={-4} r={10} fill={hsl(255, 40, 55)} /></g>
            <g fontSize={11} textAnchor="middle" fill="currentColor"><text x={46} y={90}>Langerhans</text><text x={132} y={90}>eosinophil</text><text x={212} y={90}>lymphocyte</text><text x={294} y={90}>macrophage</text></g></svg>
          {done && <Verdict tone={acc > 0.8 ? 'ok' : 'warn'} title={`Ten found, ${pct(acc)} of taps right`}>Switch to CD1a and langerin to see every cell you passed.</Verdict>}
          {kind === 'old' && <Verdict tone="info" title="Few left">{'In an old or treated lesion foam, lymphocytes and scar take over. Search several levels with CD1a, and say "consistent with regressed Langerhans histiocytosis" when only the setting speaks.'}</Verdict>}
          <div className="flex flex-wrap gap-2">{!done && <Button variant="soft" onClick={() => setShow((o) => !o)}>{show ? 'Hide the stains' : 'Show CD1a'}</Button>}<Next onClick={() => { setSeed((s) => s + 1); wipe(); setSay('New lesion. Tap ten nuclei with a fold.'); }}>New lesion</Next></div>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2c. the relay ───────────── */
type Dz = keyof typeof GENES;
const DZ: { v: Dz; l: string; n: string }[] = [{ v: 'lch', l: 'Langerhans', n: 'BRAF: 315 children. MAP2K1: 28 to 33% of those without it, shown here as 30%.' }, { v: 'ecd', l: 'Erdheim-Chester', n: 'Shares from the 2020 consensus paper.' }, { v: 'rdd', l: 'Rosai-Dorfman', n: '21 patients: KRAS 4, MAP2K1 3, BRAF 0.' }, { v: 'alk', l: 'ALK-positive', n: '39 patients: KIF5B in 27.' }];
const HUES: Record<string, number> = { top: 275, ras: 200, raf: 28, mek: 150, side: 320, none: 220 };
const RX: Record<string, string> = { braf: 'Vemurafenib blocks the mutant BRAF: approved for Erdheim-Chester disease in 2017, 12 of 22 patients responded.', map2k1: 'MAP2K1 is MEK1. Cobimetinib blocks MEK: approved for adults with histiocytic neoplasms in 2022.', ras: 'RAS sits above MEK, so a MEK blocker still cuts the relay.', araf: 'ARAF also feeds MEK: a MEK blocker is the logical cut.', pik: 'A side road next to the relay. No approved drug for it here.', kif: 'The fusion holds ALK switched on. All 11 patients given an ALK inhibitor improved.', other: 'Other partners behave alike: find them by RNA sequencing.', none: 'Widen the search to RNA fusions, or retest if the sample was poor or decalcified in acid.' };
function MapkTool() {
  const [dz, setDz] = useState<Dz>('lch'); const [neg, setNeg] = useState<string[]>([]); const [foc, setFoc] = useState('braf'); const list = GENES[dz]; const left = geneLeft(list, neg); const g = left.find((x) => x.id === foc) ?? left[0]; const now = (lv: string) => left.filter((x) => x.level === lv).reduce((a, x) => a + x.pct, 0); const node = [{ k: 'top', l: 'ALK', y: 26 }, { k: 'ras', l: 'RAS', y: 76 }, { k: 'raf', l: 'RAF', y: 126 }, { k: 'mek', l: 'MEK', y: 176 }, { k: 'erk', l: 'ERK', y: 226 }]; const order = ['top', 'ras', 'raf', 'mek', 'erk']; const at = order.indexOf(g.level); const drug = [{ y: 26, l: 'ALK inhibitor' }, { y: 126, l: 'vemurafenib' }, { y: 176, l: 'cobimetinib' }]; const swap = (v: Dz) => { setDz(v); setNeg([]); setFoc(GENES[v][0].id); };
  let acc = 0;
  return (
    <Frame id="mapk-in-histio" title="One relay, many broken switches" sub="Pick a disease, test a gene, and see what the odds become when it is normal." src={['ly-heri', 'ly-lchrev', 'ly-ecd', 'ly-rddg', 'ly-alk', 'ly-nd', 'ly-vem', 'ly-cobi']}>
      <div className="flex flex-wrap gap-1.5">{DZ.map((d) => <Chip key={d.v} on={d.v === dz} onClick={() => swap(d.v)}>{d.l}</Chip>)}</div>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><svg viewBox="0 0 340 262" className="h-auto w-full" role="img" aria-label={`Growth relay with the shares for ${DZ.find((d) => d.v === dz)?.l ?? ''}`}><title>{`Growth relay with the shares for ${DZ.find((d) => d.v === dz)?.l ?? ''}`}</title>
          {node.map((n, i) => { const lit = at >= 0 && i >= at; const v = now(n.k); return <g key={n.k}>{i < 4 && <path d={`M130 ${n.y + 15}V${n.y + 31}M125 ${n.y + 27}l5 6l5 -6`} fill="none" stroke={lit ? hsl(0, 75, 52) : 'currentColor'} strokeWidth={lit ? 3.5 : 1.5} strokeOpacity={lit ? 1 : 0.4} />}<rect x={96} y={n.y - 15} width={68} height={30} rx={9} fill={lit ? hsl(0, 70, 48) : 'hsl(var(--muted))'} stroke="currentColor" strokeOpacity={0.35} /><text x={130} y={n.y + 5} fontSize={13} fontWeight={700} textAnchor="middle" fill={lit ? 'hsl(0 0% 100%)' : 'currentColor'}>{n.l}</text>{v > 0.05 && <text x={88} y={n.y + 4.5} fontSize={12} fontWeight={700} textAnchor="end" fill="currentColor">{`${Math.round(v)}%`}</text>}</g>; })}
          {drug.map((d) => <g key={d.l}><path d={`M172 ${d.y}H196M172 ${d.y - 8}V${d.y + 8}`} stroke="currentColor" strokeWidth={2.5} /><text x={201} y={d.y + 4} fontSize={11.5} fill="currentColor">{d.l}</text></g>)}
          <text x={130} y={256} fontSize={11} textAnchor="middle" fill="currentColor">the cell lives on and calls in guests</text></svg>
          <svg viewBox="0 0 340 34" className="h-auto w-full" role="img" aria-label="Share of patients by gene"><title>Share of patients by gene</title>{left.map((x) => { const X = acc * 3.4; acc += x.pct; return <rect key={x.id} x={X} y={4} width={Math.max(0, x.pct * 3.4 - 1)} height={24} rx={3} fill={hsl(HUES[x.level], x.level === 'none' ? 10 : 65, 52)} stroke={x.id === g.id ? 'currentColor' : 'none'} strokeWidth={2} />; })}</svg>
          <Note>{DZ.find((d) => d.v === dz)?.n}</Note></div>
        <div className="min-w-0 space-y-3">
          {left.map((x) => <div key={x.id} className={cn('rounded-xl border p-2', x.id === g.id && 'border-primary')}><button type="button" className="w-full text-left" aria-pressed={x.id === g.id} onClick={() => setFoc(x.id)}><Bar l={x.l} v={x.pct} hue={HUES[x.level]} note={neg.includes(x.id) ? 'negative' : undefined} /></button>{x.id !== 'none' && dz !== 'alk' && <button type="button" className="mt-1 text-xs font-medium text-primary hover:underline" onClick={() => setNeg((o) => (o.includes(x.id) ? o.filter((v) => v !== x.id) : [...o, x.id]))}>{neg.includes(x.id) ? 'Undo' : 'Test came back negative'}</button>}</div>)}
          <Verdict tone="info" title={g.l}>{RX[g.id]}</Verdict>
          {neg.length > 0 && <p className="text-sm" aria-live="polite">{neg.length} normal: the shares are now those among the patients who are left.</p>}
        </div>
      </div>
      <div className="mt-4 border-t pt-4"><div className="text-sm font-semibold">Langerhans: what BRAF V600E does to the course</div><div className="mt-2 grid gap-x-6 gap-y-2 sm:grid-cols-2"><Bar l="BRAF mutant, among children with liver, spleen or marrow disease" v={87.8} hue={0} note="43 of 49" /><Bar l="BRAF mutant, among children with one organ system" v={43.9} hue={210} note="86 of 196" /><Bar l="Lasting damage with the mutation" v={27.9} hue={0} /><Bar l="Lasting damage without it" v={12.6} hue={210} /><Bar l="Neurodegeneration when at risk, with the mutation" v={33.1} hue={0} /><Bar l="Neurodegeneration when at risk, without it" v={2.9} hue={210} /></div></div>
    </Frame>
  );
}

/* ───────────── 3a. origin ───────────── */
const OHUE: Record<Org, number> = { lung: 205, small: 255, breast: 330, melanoma: 30, colon: 95, kidney: 175, prostate: 0 };
const MKL: Record<Mk, string> = { ck: 'Keratin', ttf1: 'TTF-1', ck7: 'CK7', ck20: 'CK20', gata3: 'GATA3', cdx2: 'CDX2', pax8: 'PAX8', nkx31: 'NKX3.1', sox10: 'SOX10', hmb45: 'HMB45', syn: 'Synaptophysin' };
const OWHY: Record<Org, string> = { lung: 'Glands with open lumens. TTF-1 finds 81%, napsin A 83%.', small: 'Dark molded nuclei and crush. TTF-1 in 83%, INSM1 in 83%.', breast: 'Tight nests in scar. GATA3 near 100% if ER positive, 67 to 79% if not.', melanoma: 'Loose cells, one red nucleolus each. S100 and SOX10, then HMB45.', colon: 'Tall pencil nuclei round dirty debris. CDX2 about 90%, CK20 at least 90%.', kidney: 'Clear cells boxed by thin vessels. PAX8 in 89% of metastases.', prostate: 'Even round nuclei with big nucleoli. NKX3.1 in 68 of 69 metastases.' };
const TOTAL = 12, SEQ = 6;
function OriginTool() {
  const q = useQuiz<Org>(1); const cs = useMemo(() => originCase(q.seed), [q.seed]); const [res, setRes] = useState<Results>({}); const [tip, setTip] = useState(false); const [table, setTable] = useState(false); const p0 = useMemo(() => prior(cs.sex), [cs]); const p = posterior(p0, res); const used = Object.keys(res).length; const rest = TOTAL - used; const nextBest = bestNext(p, res); const last = MARKERS.filter((m) => res[m] !== undefined);
  const make = useMemo(() => { const mk: Kind['marks'] = {}; const own = MET[cs.org as Origin].marks ?? {}; for (const m of MARKERS) { const typical = own[m]; mk[m] = cs.truth[m] ? (typical ? typical : 0.75) : 0; } return makeMet(cs.org as Origin, { marks: mk, top: 0.8 }); }, [cs]);
  const order = ORIGINS.map((o, i) => ({ o, v: p[i] * 100 })).sort((a, b) => b.v - a.v); const top = order[0]; const run = (m: Mk) => { if (!q.guess) { setRes((o) => ({ ...o, [m]: cs.truth[m] })); setTip(false); } };
  const liar = (Object.keys(res) as Mk[]).filter((m) => { const r = RATE[m][ORIGINS.indexOf(cs.org)]; return res[m] ? r < 20 : r > 70; });
  return (
    <Frame id="origin-finder" title="Where did it come from?" sub="A new metastasis each time. Every stain costs a section and moves the odds. All origins start equal here; in life lung leads by far." src={['ly-ihc', 'ly-sclc', 'ly-pax', 'ly-nkx', 'ly-hmb', 'ly-nsclc', 'ly-cup']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Scope key={q.seed} tissue={`ly-org-${q.seed}`} make={make} seed={q.seed + 9} labels={!!q.guess} title="Mystery metastasis" stains={['he', ...(q.guess ? MARKERS : last)]} start={{ x: 170, y: 60, w: 380 }} />
          <svg viewBox="0 0 340 58" className="h-auto w-full" role="img" aria-label={`${rest} of ${TOTAL} sections left`}><title>{`${rest} of ${TOTAL} sections left`}</title>{Array.from({ length: TOTAL }, (_, i) => <rect key={i} x={4 + i * 28} y={6} width={24} height={30} rx={3} fill={i < used ? 'none' : i >= TOTAL - SEQ ? hsl(150, 50, 45) : hsl(330, 55, 70)} stroke="currentColor" strokeOpacity={0.5} strokeDasharray={i < used ? '3 3' : undefined} />)}<g fontSize={10.5} fill="currentColor"><text x={4} y={52}>for stains</text><text x={336} y={52} textAnchor="end">kept for sequencing</text></g></svg>
        </div>
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-muted/60 p-3 text-sm">{cs.age}-year-old {cs.sex}, no known cancer. One brain mass at the gray-white border.</div>
          <div><div className="mb-1 text-sm font-medium">Order a stain</div><div className="flex flex-wrap gap-1.5">{MARKERS.map((m) => <Chip key={m} on={res[m] !== undefined} disabled={res[m] !== undefined || !!q.guess} onClick={() => run(m)}>{MKL[m]}{res[m] !== undefined && <b>{res[m] ? ' +' : ' -'}</b>}</Chip>)}</div></div>
          <div className="space-y-1.5" aria-live="polite">{order.map((x) => <Bar key={x.o} l={ORG_NAME[x.o]} v={x.v} hue={OHUE[x.o]} />)}</div>
          {!q.guess && <div className="flex flex-wrap items-center gap-2"><Button variant="soft" onClick={() => setTip(true)}>Which stain helps most?</Button>{tip && nextBest && <span className="text-sm">{MKL[nextBest.m]}: it removes the most doubt now ({nextBest.g.toFixed(1)} bits).</span>}</div>}
          <Guess q={q} ask="Call the origin" options={ORIGINS.map((o) => ({ v: o, l: ORG_NAME[o] }))} right={cs.org} />
          {q.guess && <><Verdict tone={q.guess === cs.org ? 'ok' : 'warn'} title={ORG_NAME[cs.org]}>{OWHY[cs.org]} {liar.length > 0 ? `This tumor lied on ${liar.map((m) => MKL[m]).join(' and ')}: no marker is perfect.` : ''} {rest < SEQ ? `Only ${rest} sections are left: too few here for sequencing.` : `${rest} sections are left, enough for sequencing.`} {top.v < 80 ? 'The odds never passed 80%, so write "favors", not "consistent with".' : ''}</Verdict><Next onClick={() => { q.next(); setRes({}); setTip(false); }}>Next patient</Next></>}
        </div>
      </div>
      <div className="mt-4 border-t pt-3"><Button variant="outline" onClick={() => setTable((o) => !o)}>{table ? 'Hide the numbers' : 'Show the numbers behind the odds'}</Button>
        {table && <div className="mt-2 overflow-x-auto"><table className="w-full min-w-[34rem] text-xs"><thead><tr><th className="py-1 text-left">% positive</th>{ORIGINS.map((o) => <th key={o} className="px-1 py-1 text-left">{ORG_NAME[o].replace(' carcinoma', '')}</th>)}</tr></thead><tbody>{MARKERS.map((m) => <tr key={m} className="border-t"><td className="py-1">{MKL[m]}</td>{ORIGINS.map((o, i) => { const v = RATE[m][i]; const c = CITED[m]?.includes(o); return <td key={o} className={cn('px-1 py-1 tabular-nums', c && 'font-bold underline')} style={{ background: `hsl(${OHUE[o]} 70% 50% / ${(v / 250).toFixed(2)})` }}>{v}</td>; })}</tr>)}</tbody></table><Note>Bold and underlined: from a cited series or close to it. The other numbers are round values set for this model.</Note></div>}</div>
    </Frame>
  );
}

/* ───────────── 3b. the edge ───────────── */
const FRONTS: { v: Front; l: string; say: string }[] = [{ v: 'sharp', l: 'Metastasis, clean line', say: 'Seen in 51% of 57 metastases at autopsy.' }, { v: 'vessel', l: 'Metastasis along vessels', say: 'Co-option: 18%, and 4 of 8 melanomas. Sleeves several cells thick, brain untouched between them.' }, { v: 'single', l: 'Metastasis, loose cells', say: '32%. Single keratin-positive cells beyond the line, a median of 56 and at most 450 micrometers deep.' }, { v: 'glioma', l: 'Glioma', say: 'No line at all. GFAP and OLIG2 positive nuclei thin out slowly and lie among neurons and axons of the brain.' }];
const edgeAt = (y: number, seed: number) => 300 + 18 * Math.sin(y / 70 + seed) + 9 * Math.sin(y / 31 + seed);
function profile(f: Front, o: Origin, seed: number): [number, number][] { const fd = field(`ly-edge-${f}-${o}`, seed, makeFront(f, o)); const nm = f === 'glioma' ? 'glioblastoma cell' : MET[o].name; const bins = new Array<number>(13).fill(0); for (const c of fd.cells) if (c.k.name === nm) { const i = Math.floor((c.x - edgeAt(c.y, seed) + 120) / 40); if (i >= 0 && i < 13) bins[i] += 1; } const base = Math.max(1, (bins[0] + bins[1] + bins[2]) / 3); return bins.map((n, i): [number, number] => [i * 40 - 100, Math.min(125, (n / base) * 100)]); }
function EdgeTool() {
  const q = useQuiz<Front>(1); const R = rng(q.seed * 37 + 4); R(); R(); R(); const f = FRONTS[Math.floor(R() * 4) % 4]; const o = (['breast', 'lung', 'small'] as Origin[])[Math.floor(R() * 3) % 3]; const sd = q.seed + 3; const make = useMemo(() => makeFront(f.v, o), [f, o]); const prof = profile(f.v, o, sd); const X = (um: number) => 14 + ((Math.log10(um) - 1) / 4) * 312;
  return (
    <Frame id="edge-or-glioma" title="Read the edge" sub="Tumor on the left, brain on the right. How do they meet?" src={['ly-berg']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Scope key={q.seed} tissue={`ly-edge-${f.v}-${o}`} make={make} seed={sd} labels={!!q.guess} title="Edge of a brain tumor" stains={['he', 'ck', 'gfap', 'nf', 'olig2']} /></div>
        <div className="min-w-0 space-y-3">
          <Guess q={q} ask="What is it?" options={FRONTS.map((x) => ({ v: x.v, l: x.l }))} right={f.v} />
          {q.guess ? <><Verdict tone={q.guess === f.v ? 'ok' : 'warn'} title={f.l}>{f.say}</Verdict>
            <Plot h={180} x={[-120, 400]} y={[0, 125]} xTicks={[-100, 0, 100, 200, 300, 400]} yTicks={[0, 50, 100]} xLabel="micrometers from the line" yLabel="tumor cells, %" title="Tumor cells across the edge, counted on this slide">{(sx, sy) => <><rect x={sx(0)} y={sy(125)} width={sx(400) - sx(0)} height={sy(0) - sy(125)} fill={hsl(200)} fillOpacity={0.1} /><path d={pathOf(prof, sx, sy)} fill="none" stroke={hsl(355)} strokeWidth={2.5} /><line x1={sx(0)} x2={sx(0)} y1={sy(0)} y2={sy(125)} stroke="currentColor" strokeDasharray="4 3" /><g fontSize={11} fill="currentColor"><text x={sx(-60)} y={sy(8)} textAnchor="middle">tumor</text><text x={sx(330)} y={sy(112)} textAnchor="middle">brain</text></g></>}</Plot>
            <Next onClick={q.next}>Next edge</Next></> : <Note>Keratin is free here. Ask yourself: do cells leave singly, in sleeves, or not at all? Do tumor nuclei lie between neurons far from the mass?</Note>}
        </div>
      </div>
      <div className="mt-4 border-t pt-4"><div className="text-sm font-semibold">How far do they go? A ruler from 10 micrometers to 10 centimeters</div>
        <svg viewBox="0 0 340 118" className="mt-1 h-auto w-full max-w-2xl" role="img" aria-label="Depth of invasion on a log ruler"><title>Depth of invasion on a log ruler</title><path d="M14 62H326" stroke="currentColor" strokeWidth={2} />{[10, 100, 1000, 10000, 100000].map((v, i) => <g key={v}><path d={`M${X(v)} 57V67`} stroke="currentColor" strokeWidth={2} /><text x={X(v)} y={81} fontSize={10.5} textAnchor={i === 0 ? 'start' : i === 4 ? 'end' : 'middle'} fill="currentColor">{['10 µm', '0.1 mm', '1 mm', '1 cm', '10 cm'][i]}</text></g>)}
          <rect x={X(10)} y={44} width={X(450) - X(10)} height={10} rx={5} fill={hsl(355)} fillOpacity={0.75} /><path d={`M${X(56)} 30V54`} stroke="currentColor" strokeWidth={2} /><text x={X(56)} y={26} fontSize={10.5} textAnchor="middle" fill="currentColor">median 56 µm</text><text x={X(450)} y={40} fontSize={10.5} textAnchor="middle" fill="currentColor">most 450 µm</text><rect x={X(1000)} y={44} width={X(60000) - X(1000)} height={10} rx={5} fill={hsl(225)} fillOpacity={0.75} /><text x={X(8000)} y={34} fontSize={10.5} textAnchor="middle" fill="currentColor">glioma: centimeters</text><path d={`M${X(10)} 96H${X(720)}`} stroke="currentColor" strokeDasharray="3 3" /><text x={X(720)} y={112} fontSize={10.5} textAnchor="end" fill="currentColor">one glass here: 720 µm wide</text></svg>
        <Note>The glioma bar is a reminder of scale, not a measurement from this study.</Note></div>
    </Frame>
  );
}

/* ───────────── 3c. where emboli stop ───────────── */
function GrayWhiteTool() {
  const [cells, setCells] = useState(8); const c = useClock({ rate: 45, max: 100 }); const stop = stopDepth(cells); const d = Math.min(c.t, stop); const [gut, setGut] = useState(false); const [n, setN] = useState(30); const [seed, setSeed] = useState(1); const list = useMemo(() => emboli(n, seed, gut), [n, seed, gut]); const big = list.filter((e) => e.map === 'big'); const low = list.length - big.length; const junc = big.filter((e) => e.junction).length, zone = big.filter((e) => e.zone).length; const Y = (v: number) => 20 + v * 2; const S = 1.5; const r = (clumpWidth(cells) / 2) * S; const wall = (s: number) => Array.from({ length: 51 }, (_, i) => `${i ? 'L' : 'M'}${(110 + s * (vesselWidth(i * 2) / 2) * S).toFixed(1)} ${Y(i * 2)}`).join('');
  const where = stop < 46 ? 'in the cortex' : stop <= 56 ? 'at the gray-white border' : stop < 100 ? 'deep in the white matter' : 'nowhere here: it reaches the capillary bed';
  return (
    <Frame id="gray-white" title="Why the gray-white border?" sub="Send a clump of tumor cells down a cortical artery, then seed a whole brain. The vessel is a sketch; the shares on the map come from two series." src={['ly-hwang', 'ly-del']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><svg viewBox="0 0 340 236" className="h-auto w-full" role="img" aria-label={`A clump of ${cells} cells stops ${where}`}><title>{`A clump of ${cells} cells stops ${where}`}</title>
          <rect x={0} y={20} width={340} height={100} fill="hsl(20 14% 62%)" fillOpacity={0.45} /><rect x={0} y={120} width={340} height={100} fill="hsl(40 40% 80%)" fillOpacity={0.35} /><path d="M0 120H340" stroke="currentColor" strokeDasharray="5 4" strokeOpacity={0.6} />
          <path d={`${wall(-1)}L${110 + (vesselWidth(100) / 2) * S} 220${Array.from({ length: 51 }, (_, i) => `L${(110 + (vesselWidth(100 - i * 2) / 2) * S).toFixed(1)} ${Y(100 - i * 2)}`).join('')}Z`} fill={hsl(0, 70, 72)} /><path d={wall(-1)} fill="none" stroke={hsl(0, 60, 40)} strokeWidth={3} /><path d={wall(1)} fill="none" stroke={hsl(0, 60, 40)} strokeWidth={3} />
          <g transform={`translate(110 ${Y(d)})`}>{Array.from({ length: Math.min(cells, 24) }, (_, i) => { const a = i * 2.4, q = cells === 1 ? 0 : Math.max(0, r - 8) * Math.sqrt((i + 0.5) / Math.min(cells, 24)); return <circle key={i} cx={Math.cos(a) * q} cy={Math.sin(a) * q} r={cells === 1 ? 9 : 8} fill={hsl(265, 50, 55)} stroke={hsl(265, 50, 30)} />; })}</g>
          <g fontSize={12} fill="currentColor"><text x={196} y={44} fontWeight={700}>gray matter</text><text x={196} y={60} fontSize={10.5}>many branches</text><text x={196} y={112} fontSize={10.5}>border: sudden step</text><text x={196} y={144} fontWeight={700}>white matter</text><text x={196} y={160} fontSize={10.5}>few thin branches</text><text x={8} y={44} fontSize={10.5}>blood</text><path d="M20 50V74M15 68l5 7l5 -7" fill="none" stroke="currentColor" strokeWidth={2} /></g></svg></div>
        <div className="min-w-0 space-y-3">
          <Slider label="Cells in the clump" value={cells} min={1} max={60} onChange={(v) => { setCells(v); c.reset(); }} /><PlayBar c={c} label="Send it" />
          <Verdict tone="info" title={c.t >= stop ? `Stuck ${where}` : 'On its way'}>{c.t >= stop ? 'An embolus stops where the vessel is suddenly narrower than the clump. Middle sizes cover most clumps, and the largest sudden step is at the border.' : 'The artery keeps its width through the cortex, then narrows within a short stretch.'}</Verdict>
        </div>
      </div>
      <div className="mt-4 border-t pt-4"><div className="mb-2 flex flex-wrap gap-1.5"><Chip on={!gut} onClick={() => setGut(false)}>Lung, breast, melanoma and others</Chip><Chip on={gut} onClick={() => setGut(true)}>Primary in pelvis or gut</Chip></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="min-w-0"><div className="relative"><BrainMap title={`${big.length} lesions in the hemispheres`} /><svg viewBox="0 10 360 222" className="absolute inset-0 h-full w-full" aria-hidden="true">{ZONES.flatMap((z) => [-1, 1].map((s) => <circle key={`${z.l}${s}`} cx={180 + s * z.x} cy={z.y} r={z.r} fill={hsl(45, 95, 50)} fillOpacity={0.22} stroke={hsl(40, 95, 40)} strokeDasharray="4 3" />))}{big.map((e, i) => <circle key={i} cx={e.x} cy={e.y} r={4.6} fill={e.junction ? hsl(355, 80, 48) : hsl(265, 60, 50)} stroke="hsl(0 0% 100%)" strokeWidth={1.2} />)}</svg></div></div>
          <div className="min-w-0"><div className="relative"><BrainMap view="midline" title={`${low} lesions in the cerebellum`} /><svg viewBox="0 10 360 262" className="absolute inset-0 h-full w-full" aria-hidden="true">{list.filter((e) => e.map === 'small').map((e, i) => <circle key={i} cx={e.x} cy={e.y} r={4.6} fill={hsl(355, 80, 48)} stroke="hsl(0 0% 100%)" strokeWidth={1.2} />)}</svg></div></div>
        </div>
        <p className="mt-1 flex flex-wrap gap-x-4 text-xs"><span><b style={{ color: wordTone(hsl(355)) }}>Red</b> at the gray-white border or in the cerebellum</span><span><b style={{ color: wordTone(hsl(265)) }}>Violet</b> elsewhere</span><span><b style={{ color: wordTone(hsl(42, 90, 45)) }}>Yellow zones</b> where two arteries meet</span></p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2"><div className="space-y-2"><Slider label="Lesions to seed" value={n} min={5} max={60} step={5} onChange={setN} /><Next onClick={() => setSeed((s) => s + 1)}>Seed again</Next></div>
          <div className="space-y-2"><Bar l="At the gray-white border (published 64%)" v={big.length ? (junc / big.length) * 100 : 0} hue={355} /><Bar l="In a border zone (published 37% of lesions, 29% of area)" v={big.length ? (zone / big.length) * 100 : 0} hue={42} /><Bar l={`In the cerebellum (published ${gut ? 50 : 10}% of single lesions)`} v={list.length ? (low / list.length) * 100 : 0} hue={355} /></div></div>
        <Note>With few lesions chance rules: seed 5, then 60, and watch the bars settle.</Note></div>
    </Frame>
  );
}

/* ───────────── 3d. markers that open a drug ───────────── */
const POOL: { k: string; say: string; fit: string[] }[] = [
  { k: 'EGFR', fit: ['lung'], say: 'Osimertinib works in the brain, by guideline.' }, { k: 'ALK', fit: ['lung'], say: 'Alectinib or brigatinib, by guideline.' }, { k: 'ROS1, RET, MET', fit: ['lung'], say: 'Each has its own inhibitors: run them in one sequencing panel.' }, { k: 'KRAS or NRAS', fit: ['lung', 'colon'], say: 'Lung: KRAS G12C has its own blockers. Colon: a mutation predicts that EGFR antibodies fail.' },
  { k: 'PD-L1', fit: ['lung'], say: 'Pembrolizumab with chemotherapy is an option, but do not delay local treatment.' }, { k: 'ER and PR', fit: ['breast'], say: 'Changed between breast and brain in 17% (ER) and 23% (PR).' }, { k: 'HER2', fit: ['breast', 'colon', 'lung'], say: 'Breast: tucatinib combination. Any solid tumor at 3+: trastuzumab deruxtecan after other options.' }, { k: 'BRAF V600', fit: ['melanoma', 'colon', 'lung'], say: 'Melanoma: dabrafenib plus trametinib, by guideline for the brain.' },
  { k: 'Mismatch repair', fit: ['colon'], say: 'A deficient tumor may answer to immunotherapy. Reasonable in any carcinoma of unknown origin.' }, { k: 'MGMT methylation', fit: [], say: 'That is a glioblastoma test.' }, { k: '1p/19q', fit: [], say: 'That defines oligodendroglioma.' },
];
const PRIMS = [{ v: 'lung', l: 'Lung adenocarcinoma', k: 'met-lung' }, { v: 'breast', l: 'Breast', k: 'met-breast' }, { v: 'melanoma', l: 'Melanoma', k: 'met-melanoma' }, { v: 'colon', l: 'Colorectal', k: 'met-colon' }];
function PlanPart() {
  const [pr, setPr] = useState('lung'); const [sel, setSel] = useState<string[]>([]); const [chk, setChk] = useState(false); const need = POOL.filter((x) => x.fit.includes(pr)); const miss = need.filter((x) => !sel.includes(x.k)); const extra = POOL.filter((x) => sel.includes(x.k) && !x.fit.includes(pr)); const P0 = PRIMS.find((x) => x.v === pr) ?? PRIMS[0]; const perfect = !miss.length && !extra.length;
  return (
    <div className="grid gap-4 md:grid-cols-[2fr_3fr]">
      <div className="min-w-0"><div className="mb-2 flex flex-wrap gap-1.5">{PRIMS.map((x) => <Chip key={x.v} on={x.v === pr} onClick={() => { setPr(x.v); setSel([]); setChk(false); }}>{x.l}</Chip>)}</div><Slide tissue={P0.k} seed={2} view={{ x: 190, y: 60, w: 300 }} title={`${P0.l} in the brain`} /></div>
      <div className="min-w-0 space-y-3"><div className="text-sm font-medium">Tap every test you would run on this brain sample</div><div className="flex flex-wrap gap-1.5">{POOL.map((x) => <Chip key={x.k} on={sel.includes(x.k)} disabled={chk} tone={chk ? (x.fit.includes(pr) ? 'right' : sel.includes(x.k) ? 'wrong' : undefined) : undefined} onClick={() => setSel((o) => (o.includes(x.k) ? o.filter((v) => v !== x.k) : [...o, x.k]))}>{x.k}</Chip>)}</div>
        <div className="flex flex-wrap gap-2">{chk ? <Button variant="outline" onClick={() => { setSel([]); setChk(false); }}>Try again</Button> : <Button onClick={() => setChk(true)} disabled={!sel.length}>Check my plan</Button>}</div>
        {chk && <><Verdict tone={perfect ? 'ok' : 'warn'} title={perfect ? 'Complete, nothing wasted' : `${miss.length} missing, ${extra.length} not useful here`}>{miss.length > 0 && <>Missing: {miss.map((x) => x.k).join('; ')}. </>}{extra.length > 0 && <>Not for this tumor: {extra.map((x) => x.k).join('; ')}.</>}</Verdict><ul className="space-y-1 text-sm">{[...need, ...extra].map((x) => <li key={x.k}><span className="font-semibold">{x.k}:</span> {x.say}</li>)}</ul></>}</div>
    </div>
  );
}
function Her2Part() {
  const q = useQuiz<string>(1); const m = useMemo(() => her2Mix(q.seed), [q.seed]); const s = her2Score(m); const R = rng(q.seed * 5 + 77); const cells: { x: number; y: number; k: 0 | 1 | 2 | 3; a: number }[] = []; for (let r = 0; r < 10; r++) for (let c = 0; c < 12; c++) { const u = R() * 100; cells.push({ x: 18 + c * 29 + (r % 2 ? 14 : 0) + (R() - 0.5) * 4, y: 16 + r * 25 + (R() - 0.5) * 4, a: R() * 360, k: u < m.dark ? 3 : u < m.dark + m.weak ? 2 : u < m.dark + m.weak + m.faint ? 1 : 0 }); }
  const SAY = { 3: 'Complete, dark membranes in more than 10% of cells. Positive: no further test needed.', 2: 'Complete membranes in more than 10%, but not dark enough, or dark in 10% or less. Equivocal: in situ hybridization decides.', 1: 'Faint, incomplete membranes in more than 10%.', 0: m.faint > 0 ? 'Faint staining in 10% or less: score 0, and say "0 with membrane staining".' : 'No staining at all.' }[s];
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="min-w-0"><svg viewBox="0 0 360 256" className="h-auto w-full rounded-lg border" role="img" aria-label="Generated HER2 stain"><title>Generated HER2 stain</title><rect width={360} height={256} fill="hsl(40 30% 95%)" />{cells.map((c, i) => <g key={i} transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) rotate(${c.a.toFixed(0)})`}><path d="M12 0L6.5 10.5L-6 11L-12.5 0.5L-6.5 -10.5L6 -11Z" fill={c.k === 3 ? 'hsl(28 50% 80%)' : 'hsl(35 30% 90%)'} stroke={c.k === 3 ? 'hsl(25 75% 20%)' : c.k === 2 ? 'hsl(28 50% 50%)' : c.k === 1 ? 'hsl(30 45% 64%)' : 'hsl(220 15% 82%)'} strokeWidth={c.k === 3 ? 3.6 : c.k === 2 ? 2 : c.k === 1 ? 1.5 : 0.7} strokeDasharray={c.k === 1 ? '9 12' : undefined} strokeLinejoin="round" /><ellipse rx={5.4} ry={4.6} fill="hsl(220 45% 62%)" /></g>)}</svg><Note>A drawn model of a membrane stain, 120 cells.</Note></div>
      <div className="min-w-0 space-y-3"><Guess q={q} ask="HER2 score?" options={['0', '1+', '2+', '3+'].map((l, i) => ({ v: String(i), l }))} right={String(s)} />
        {q.guess ? <><Verdict tone={q.guess === String(s) ? 'ok' : 'warn'} title={`Score ${s ? `${s}+` : '0'}`}>{SAY}</Verdict><div className="space-y-1.5"><Bar l="Complete and dark" v={m.dark} hue={20} /><Bar l="Complete, weak to moderate" v={m.weak} hue={32} /><Bar l="Faint and incomplete" v={m.faint} hue={45} /></div><Next onClick={q.next}>Next field</Next></> : <Note>Two questions decide: is the ring closed, and is it dark? Then ask whether more than 10% of cells show it.</Note>}</div>
    </div>
  );
}
const SHIFT = { ER: { ch: 17, lost: 11, gain: 6, hue: 330 }, PR: { ch: 23, lost: 0, gain: 0, hue: 275 }, HER2: { ch: 12, lost: 3, gain: 9, hue: 28 } } as const;
function ShiftPart() {
  const [r, setR] = useState<keyof typeof SHIFT>('HER2'); const s = SHIFT[r]; const split = s.gain + s.lost > 0;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="min-w-0 space-y-3"><div className="flex flex-wrap gap-1.5">{(Object.keys(SHIFT) as (keyof typeof SHIFT)[]).map((k) => <Chip key={k} on={k === r} onClick={() => setR(k)}>{k}</Chip>)}</div><Crowd title={`Of 100 patients with breast cancer in the brain, ${r} against the primary`} groups={split ? [{ count: s.gain, label: 'gained in the brain', hue: 150 }, { count: s.lost, label: 'lost in the brain', hue: 0 }] : [{ count: s.ch, label: 'changed', hue: s.hue }]} /></div>
      <div className="min-w-0 space-y-3"><Verdict tone="warn" title={`${r} changed in ${s.ch} of 100`}>{r === 'HER2' ? 'Nine gain it: each of them would miss a HER2 drug if you copied the old report. Three lose it.' : r === 'ER' ? 'More patients lose ER than gain it: endocrine treatment may no longer fit.' : 'PR shifts most often, and matters least for the drug choice.'}</Verdict><div className="space-y-2"><Bar l="Any receptor changed" v={42.6} hue={355} /><Bar l="A drug target in the brain that the primary lacked (86 matched sets, many cancers)" v={53} hue={225} note="46 of 86" /></div><Note>Receptors: about 1,370 patients in 15 studies. Separate brain lesions in one patient were alike, so one of them can speak for the others.</Note></div>
    </div>
  );
}
function MarkersTool() {
  const [m, setM] = useState<'plan' | 'her2' | 'shift'>('plan');
  return <Frame id="met-markers" title="Test the metastasis" sub="Which test for which tumor, how to score HER2, and how often the brain sample differs from its parent." src={['ly-asco', 'ly-her2', 'ly-disc', 'ly-bras', 'ly-tdxd']}><Segmented label="Part" value={m} options={[{ v: 'plan', l: 'Plan' }, { v: 'her2', l: 'Score HER2' }, { v: 'shift', l: 'Has it changed?' }]} onChange={setM} /><div className="mt-3">{m === 'plan' ? <PlanPart /> : m === 'her2' ? <Her2Part /> : <ShiftPart />}</div></Frame>;
}

export const TOOLS_LY: Record<string, () => ReactElement> = {
  'cuff-builder': () => <CuffTool />,
  'steroid-melt': () => <SteroidTool />,
  'lymphoma-panel': () => <PanelTool />,
  'histio-quartet': () => <QuartetTool />,
  'groove-hunt': () => <GrooveHunt />,
  'mapk-in-histio': () => <MapkTool />,
  'origin-finder': () => <OriginTool />,
  'edge-or-glioma': () => <EdgeTool />,
  'gray-white': () => <GrayWhiteTool />,
  'met-markers': () => <MarkersTool />,
};
