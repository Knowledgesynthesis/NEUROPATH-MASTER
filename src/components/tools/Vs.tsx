/* eslint-disable react-refresh/only-export-components */
import { useId, useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { pathOf } from '@/lib/plot';
import { BrainMap, type Lesion } from '@/components/micro/BrainMap';
import { Scope } from '@/components/micro/Scope';
import { Slide } from '@/components/micro/Slide';
import { DEEP, INNER, type P } from '@/lib/brain';
import { field } from '@/micro';
import { rng } from '@/lib/skin';
import { bleedMake, malfMake, strokeMake, vascMake, wallMake, type Malf, type Vasc, type WallSpec } from '@/micro/recipes/vs';
import { outline } from '@/micro/tissue';
import { useClock } from '@/lib/useClock';
import { cn } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import {
  ANEU, ANEU_N, BLEED_SIGNS, CAA_GRADE, CAUSE, PHASES, TERR, atLeast, boston, dayToTick, deadShare, deathLine, flowAt, flowState, genBleed, genBoston, hollowAt, phaseAt, phasesPoints, phasesRisk, sayDay, sclerotic, siBand, signsAt, swellAt, tickToDay,
  type Boston, type Cause, type PhasesIn, type Terr,
} from '@/lib/clinical/vs';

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
const PlayBar = ({ c, label = 'Play' }: { c: ReturnType<typeof useClock>; label?: string }) => (
  <div className="flex flex-wrap gap-2"><Button variant="soft" onClick={() => c.setRunning(!c.running)}>{c.running ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> {label}</>}</Button><Button variant="outline" onClick={c.reset}><RotateCcw className="h-4 w-4" /> Reset</Button></div>
);
const Next = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => <Button variant="outline" onClick={onClick}><Shuffle className="h-4 w-4" /> {children}</Button>;
const Rows = ({ rows }: { rows: [string, ReactNode][] }) => <dl className="space-y-1 text-sm">{rows.map(([a, b]) => <div key={a} className="flex justify-between gap-3 border-b border-dashed pb-1"><dt className="shrink-0 text-muted-foreground">{a}</dt><dd className="text-right font-medium">{b}</dd></div>)}</dl>;
const Pic = ({ label, children }: { label: string; children: ReactNode }) => <figure className="min-w-0">{children}<figcaption className="mt-1 text-xs text-muted-foreground">{label}</figcaption></figure>;
/** a microscope that opens on the first stain of its list */
function Lens(p: Omit<Parameters<typeof Scope>[0], 'stain' | 'onStain'> & { stains: string[] }) { const [st, setSt] = useState(p.stains[0]); return <Scope {...p} stain={p.stains.includes(st) ? st : p.stains[0]} onStain={setSt} />; }
/** a drawing laid exactly over the coronal map */
const Over = ({ map, children, live }: { map: ReactNode; children: ReactNode; live?: boolean }) => <div className="relative">{map}<svg viewBox="0 10 360 222" className={cn('absolute inset-0 h-full w-full', !live && 'pointer-events-none')} aria-hidden={!live}>{children}</svg></div>;

/* ───────────── 1. infarct clock ───────────── */
const BANDS: { l: string; from: number; to: number; hue: number }[] = [
  { l: 'Red neurons', from: 0.3, to: 14.5, hue: 345 }, { l: 'Neutrophils', from: 0.7, to: 7.5, hue: 265 }, { l: 'Macrophages', from: 4.5, to: 730, hue: 35 }, { l: 'New capillaries', from: 4.5, to: 60, hue: 10 }, { l: 'Plump astrocytes', from: 7.5, to: 90, hue: 320 }, { l: 'Cavity', from: 27, to: 730, hue: 205 },
];
const AXIS: [number, string][] = [[0.25, '6 h'], [1, '1 d'], [4, '4 d'], [14, '2 wk'], [60, '2 mo'], [365, '1 y']];
function Bands({ day, rows, onDay }: { day: number; rows: { l: string; from: number; to: number; hue: number }[]; onDay?: (d: number) => void }) {
  const X = (d: number) => 112 + (dayToTick(Math.min(730, Math.max(0.1, d))) / 100) * 240; const h = rows.length * 20 + 26;
  return (
    <svg viewBox={`0 0 360 ${h}`} className="h-auto w-full" role="img" aria-label={`What is present at ${sayDay(day)}`}>
      <title>{`What is present at ${sayDay(day)}`}</title>
      {AXIS.map(([d, l]) => <g key={l}><line x1={X(d)} x2={X(d)} y1={2} y2={h - 18} stroke="currentColor" strokeOpacity={0.15} /><text x={X(d)} y={h - 5} fontSize={10} textAnchor="middle" fill="currentColor" opacity={0.75} className={onDay && 'cursor-pointer'} onClick={() => onDay?.(d)}>{l}</text></g>)}
      {rows.map((r, i) => { const on = day >= r.from && day <= r.to; return <g key={r.l}><text x={106} y={16 + i * 20} fontSize={11} textAnchor="end" fontWeight={on ? 700 : 400} fill="currentColor" opacity={on ? 1 : 0.6}>{r.l}</text><rect x={X(r.from)} y={5 + i * 20} width={Math.max(3, X(r.to) - X(r.from))} height={14} rx={5} fill={hsl(r.hue, 70, 52)} fillOpacity={on ? 0.95 : 0.3} /></g>; })}
      <line x1={X(day)} x2={X(day)} y1={0} y2={h - 16} stroke="currentColor" strokeWidth={2.2} />
    </svg>
  );
}
const WEDGE = 'M308 92C312 112 306 134 300 146C286 150 274 150 266 144C258 134 256 116 262 104C276 96 294 92 308 92Z';
function InfarctSlice({ day }: { day: number }) {
  const sw = swellAt(day), ho = hollowAt(day); const k = Math.min(1, day / 1.5); const hue = day < 5 ? 350 : day < 16 ? 42 : 30; const s = 1 + 0.07 * sw - 0.07 * ho; const T = `translate(${282 * (1 - s)} ${120 * (1 - s)}) scale(${s})`; const u = useId();
  return (
    <Over map={<BrainMap title={`Coronal slice, infarct ${sayDay(day)} old`} />}>
      <defs><clipPath id={u}><path d={WEDGE} /></clipPath></defs>
      <g transform={T}><path d={WEDGE} fill={hsl(hue, 45, day < 5 ? 62 : 68)} fillOpacity={0.15 + 0.7 * k} stroke={hsl(hue, 50, 38)} strokeWidth={1.4} strokeDasharray={day < 1 ? '3 3' : undefined} strokeOpacity={0.3 + 0.7 * k} />
        <g clipPath={`url(#${u})`}>{day > 7 && ho < 0.95 && [0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${262 + i * 9} ${98 + (i % 2) * 8}q5 12 -2 22t4 24`} stroke={hsl(35, 50, 42)} strokeOpacity={0.55} strokeWidth={1.2} fill="none" />)}</g>
        {ho > 0.02 && <><path d={WEDGE} transform={`translate(${282 * (1 - 0.86 * ho)} ${121 * (1 - 0.86 * ho)}) scale(${0.86 * ho})`} fill={hsl(205, 60, 84)} stroke={hsl(20, 25, 45)} strokeWidth={1.2} />{ho > 0.5 && <path d="M268 112q14 8 30 -4M266 132q16 -8 34 4M284 100q-4 20 2 42" stroke={hsl(20, 30, 55)} strokeWidth={1} fill="none" />}</>}
      </g>
      <text x={282} y={170} fontSize={11} fontWeight={700} textAnchor="middle" fill="hsl(20 30% 20%)" stroke="hsl(40 40% 95%)" strokeWidth={3} paintOrder="stroke">{day < 0.5 ? 'nothing sure' : ho > 0.5 ? 'cavity' : sw > 0.5 ? 'swollen' : 'crumbling'}</text>
    </Over>
  );
}
function ClockTool() {
  const c = useClock({ rate: 5, max: 100 }); const [st, setSt] = useState<'he' | 'cd68' | 'gfap' | 'neun'>('he'); const [moved, setMoved] = useState(false); const t = moved ? c.t : 42; const day = tickToDay(t); const p = phaseAt(day);
  const q = tickToDay(Math.round(t / 4) * 4); const key = `vs-clock-${Math.round(t / 4)}`; const make = useMemo(() => strokeMake(q * 24), [q]); const to = (v: number) => { setMoved(true); c.setRunning(false); c.setT(v); };
  return (
    <Frame id="infarct-clock" title="The infarct clock" sub="Move from the first hours to two years. The slice and the slide age together. A teaching model built on two autopsy series." src={['vs-chuaqui', 'vs-mena']}>
      <Presets items={[{ l: '3 hours', v: 0.125 }, { l: 'Day 2', v: 2 }, { l: 'Day 6', v: 6 }, { l: 'Day 11', v: 11 }, { l: 'Week 3', v: 21 }, { l: '1 year', v: 365 }]} onPick={(d) => to(dayToTick(d))} label="Jump to:" />
      <div className="grid gap-4 md:grid-cols-2">
        <InfarctSlice day={day} />
        <div className="min-w-0 space-y-2"><Slide tissue={key} make={make} seed={3} stain={st} title={`Cortex, infarct ${sayDay(q)} old, dead area on the left`} /><Segmented value={st} onChange={setSt} options={[{ v: 'he', l: 'H&E' }, { v: 'cd68', l: 'CD68' }, { v: 'gfap', l: 'GFAP' }, { v: 'neun', l: 'NeuN' }]} /></div>
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-2"><span className="text-sm font-medium">Time since the vessel closed</span><span className="text-lg font-bold tabular-nums" aria-live="polite">{sayDay(day)}</span></div>
      <input type="range" min={0} max={100} step={0.5} value={t} onChange={(e) => to(Number(e.target.value))} className="w-full" aria-label="Time since the vessel closed" />
      <div className="my-2"><Bands day={day} rows={BANDS} onDay={(d) => to(dayToTick(d))} /></div>
      <PlayBar c={{ ...c, setRunning: (v) => { if (!moved) { setMoved(true); c.setT(0); } c.setRunning(v); }, reset: () => { setMoved(true); c.reset(); } }} />
      <div className="mt-3"><Verdict tone="info" title={p.l}><ul className="list-disc space-y-0.5 pl-4"><li><b>By eye:</b> {p.gross}</li><li><b>On the slide:</b> {p.micro}</li><li><b>Next:</b> {p.next}</li></ul></Verdict></div>
    </Frame>
  );
}

/* ───────────── 2. how old is it? ───────────── */
const HOURS: Record<string, number[]> = { early: [2, 3], red: [36, 60, 84], mac: [132, 156], clean: [216, 264, 312], clear: [456, 552], cavity: [2400, 6000, 12000] };
function DateTool() {
  const q = useQuiz<string>(2); const R = rng(q.seed * 23 + 5); R(); const p = PHASES[Math.floor(R() * 6)]; const hs = HOURS[p.id]; const h = hs[Math.floor(R() * hs.length)]; const make = useMemo(() => strokeMake(h), [h]); const fd = field(`vs-date-${h}`, q.seed, make); const n = (k: string) => fd.cells.filter((c) => c.k.name === k).length; const i = PHASES.findIndex((x) => x.id === q.guess), j = PHASES.indexOf(p);
  const names = useMemo(() => { const m = new Map<string, number>(); fd.cells.forEach((c) => m.set(c.k.name, (m.get(c.k.name) ?? 0) + 1)); return m; }, [fd]); const any = (re: RegExp) => [...names].filter(([k]) => re.test(k)).reduce((s, [, v]) => s + v, 0);
  return (
    <Frame id="date-the-infarct" title="How old is this infarct?" sub="A new slide each time. Dead cortex is on the left, living cortex on the right. Look for the youngest and the oldest sign." src={['vs-chuaqui', 'vs-mena']}>
      <div className="grid gap-4 md:grid-cols-2">
        <Lens key={q.seed} tissue={`vs-date-${h}`} make={make} seed={q.seed} stains={['he', 'cd68', 'gfap', 'neun']} title="Cortex, unknown age" />
        <div className="min-w-0 space-y-3">
          <Guess q={q} right={p.id} ask="Which age fits best?" options={PHASES.map((x) => ({ v: x.id, l: x.l }))} />
          {q.guess && <><Verdict tone={i === j ? 'ok' : Math.abs(i - j) === 1 ? 'warn' : 'stop'} title={i === j ? `Right: ${p.l.toLowerCase()}.` : Math.abs(i - j) === 1 ? `Close. ${p.l}. Neighboring stages overlap in real series.` : `${p.l}.`}>{p.micro} {p.next}</Verdict>
            <Rows rows={[['Red neurons in this field', any(/red neuron/i)], ['Neutrophils', any(/neutrophil/i)], ['Foamy macrophages', any(/foamy/i)], ['Plump astrocytes', n('reactive astrocyte') || any(/reactive|gemisto/i)]]} /></>}
          <Next onClick={q.next}>Next slide</Next>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3. whose territory? ───────────── */
const CROWN: P[] = [[0, 60], [4, 46], [8, 30], [20, 20], [33, 18], [47, 17], [62, 20], [75, 28], [88, 36], [100, 48], [109, 61], [115, 73], [121, 88], [122, 101], [121, 110], [117, 121], [115, 138], [123, 148], [120, 161], [118, 173], [112, 188], [104, 200], [91, 211], [74, 215], [61, 215], [47, 211], [35, 204]];
const HEMI = (s: number) => { const f = (p: P) => `${180 + s * p[0]} ${p[1]}`; return `M${CROWN.map(([x, y]) => f([Math.max(0, 60 + (x - 60) * 1.05), 112 + (y - 112) * 1.05])).join('L')}L${INNER.map(f).join('L')}Z`; };
const AREA: [Terr, P[]][] = [
  ['aca', [[0, 10], [40, 10], [36, 50], [25, 84], [25, 92], [0, 101]]], ['wsAM', [[40, 10], [60, 10], [52, 48], [38, 84], [25, 84], [36, 50]]], ['mca', [[60, 10], [140, 20], [140, 168], [98, 160], [79, 152], [79, 104], [62, 94], [44, 80], [52, 48]]], ['wsMP', [[140, 168], [140, 184], [96, 184], [76, 176], [79, 152], [98, 160]]],
  ['pca', [[140, 184], [110, 225], [30, 225], [30, 185], [46, 181], [76, 176], [96, 184]]], ['lsa', [[32, 94], [48, 92], [62, 104], [78, 106], [78, 152], [62, 153], [56, 124], [44, 118], [34, 118], [28, 110]]], ['acha', [[42, 121], [56, 124], [62, 153], [73, 160], [72, 180], [48, 180], [44, 160], [38, 140]]],
];
const poly = (p: P[], s: number) => `M${p.map(([x, y]) => `${180 + s * x} ${y}`).join('L')}Z`;
const BEADS: P[] = [[40, 79], [50, 84], [59, 92], [66, 99]]; const THAL = DEEP.find((d) => d.id === 'thalamus')!;
const TKEYS = Object.keys(TERR) as Terr[]; const NAME_AT: Partial<Record<Terr, P>> = { aca: [16, 40], mca: [100, 90], pca: [72, 206], lsa: [60, 128] };
function TerrMap({ on, all, side, onPick }: { on?: Terr; all: boolean; side: number; onPick?: (t: Terr) => void }) {
  const u = useId(); const show = (t: Terr) => all || t === on; const pr = (t: Terr) => ({ fill: hsl(TERR[t].hue, 75, 50), fillOpacity: show(t) ? (t === on ? 0.8 : 0.34) : 0, stroke: t === on ? 'hsl(20 40% 20%)' : 'hsl(20 20% 40%)', strokeWidth: t === on ? 2 : 0.6, strokeOpacity: show(t) ? 1 : 0, ...(onPick ? { onClick: () => onPick(t), className: 'cursor-pointer' } : {}) });
  return (
    <Over live={!!onPick} map={<BrainMap title={on && all ? `Artery territories, ${TERR[on].l} marked` : 'Coronal slice'} />}>
      <defs><clipPath id={u}><path d={HEMI(side)} /></clipPath></defs>
      <g clipPath={`url(#${u})`}>{AREA.map(([t, p]) => <path key={t} d={poly(p, side)} {...pr(t)} />)}<path d={THAL.d(side, 0)} {...pr('pca')} />{BEADS.map(([x, y], i) => <circle key={i} cx={180 + side * x} cy={y} r={5.5} {...pr('wsIn')} />)}</g>
      {all && (Object.entries(NAME_AT) as [Terr, P][]).map(([t, [x, y]]) => <text key={t} x={180 + side * x} y={y} fontSize={11} fontWeight={700} textAnchor="middle" pointerEvents="none" fill="hsl(20 40% 15%)" stroke="hsl(40 50% 96%)" strokeWidth={3} paintOrder="stroke">{{ aca: 'ACA', mca: 'MCA', pca: 'PCA', lsa: 'Deep' }[t as 'aca']}</text>)}
    </Over>
  );
}
function TerrTool() {
  const [mode, setMode] = useState<'map' | 'quiz'>('map'); const [on, setOn] = useState<Terr>('mca'); const q = useQuiz<Terr>(3); const R = rng(q.seed * 41 + 3); R(); const t = TKEYS[Math.floor(R() * 8)]; const side = R() < 0.5 ? 1 : -1; const bySign = R() < 0.4; const opts = useMemo(() => { const r = rng(q.seed * 7 + 2); const rest = TKEYS.filter((k) => k !== t).map((k) => [r(), k] as const).sort((a, b) => a[0] - b[0]).slice(0, 3).map((v) => v[1]); return [...rest, t].sort((a, b) => TKEYS.indexOf(a) - TKEYS.indexOf(b)); }, [q.seed, t]); const x = TERR[mode === 'map' ? on : t];
  return (
    <Frame id="territory-map" title="Which vessel was blocked?" sub="Artery areas on a slice through the middle of the brain. Borders vary from person to person; this is the usual map." src={['vs-border']}>
      <Segmented value={mode} onChange={setMode} options={[{ v: 'map', l: 'Tap the map' }, { v: 'quiz', l: 'Name the vessel' }]} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        {mode === 'map' ? <TerrMap on={on} all side={1} onPick={setOn} /> : bySign && !q.guess ? <div className="flex min-h-40 items-center rounded-xl border-2 border-dashed p-4 text-sm font-medium">At the bedside: {x.sign}</div> : <TerrMap on={t} all={!!q.guess} side={side} />}
        <div className="min-w-0 space-y-3">
          {mode === 'map' ? <div className="flex flex-wrap gap-1.5">{TKEYS.map((k) => <Chip key={k} on={on === k} onClick={() => setOn(k)}>{TERR[k].l}</Chip>)}</div> : <><Guess q={q} right={t} ask={bySign ? 'Which area is dead?' : 'The colored area died. Which one is it?'} options={opts.map((k) => ({ v: k, l: TERR[k].l }))} /><Next onClick={q.next}>Next infarct</Next></>}
          {(mode === 'map' || q.guess) && <Verdict tone={mode === 'quiz' && q.guess !== t ? 'warn' : 'info'} title={x.l}><p>{x.what}</p><p className="mt-1">{x.sign}</p>{(mode === 'map' ? on : t) === 'wsIn' && <p className="mt-1">Cortical border zone infarcts are mostly emboli, internal ones mostly low flow.</p>}{(mode === 'map' ? on : t) === 'lsa' && <p className="mt-1">A blocked branch leaves a <Go id="small-vessel">lacune</Go>; a burst one leaves a <Go id="hemorrhage">deep bleed</Go>.</p>}</Verdict>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 4. core and penumbra ───────────── */
function FlowTool() {
  const [h, setH] = useState(3); const [col, setCol] = useState(50); const [open, setOpen] = useState(false); const [at, setAt] = useState(3); const k = col / 100; const line = deathLine(h); const o = open ? Math.min(at, 24) : undefined; const dead = deadShare(h, k, o); const edgeP = [...Array(101).keys()].find((i) => flowAt(i / 100, k) >= 20) ?? 100; const reopened = open && h >= at; const risk = reopened ? 0 : Math.max(0, edgeP / 100 - dead);
  const prof: [number, number][] = Array.from({ length: 51 }, (_, i) => [i * 2, flowAt(i / 50, k)]); const hrs = Array.from({ length: 49 }, (_, i) => i / 2); const sayF = { core: 'dies within minutes to hours', penumbra: 'silent, alive, at risk', low: 'less than normal, works', normal: 'normal' }[flowState(flowAt(0.5, k))];
  return (
    <Frame id="core-penumbra" title="Core and penumbra" sub="Flow from the middle of the blocked area to its edge. The limits are published; the speed of the change is a model." src={['vs-flow']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Plot x={[0, 100]} y={[0, 55]} xTicks={[0, 25, 50, 75, 100]} yTicks={[0, 10, 20, 35, 50]} xLabel="Center to edge of the area (%)" yLabel="Flow, ml per 100 g per min" title={`Flow across the blocked area at ${h} hours`}>{(sx, sy) => <g>
          <rect x={sx(0)} width={Math.max(0, sx(dead * 100) - sx(0))} y={sy(55)} height={sy(0) - sy(55)} fill={hsl(350, 70, 50)} fillOpacity={0.28} /><rect x={sx(dead * 100)} width={Math.max(0, sx((dead + risk) * 100) - sx(dead * 100))} y={sy(55)} height={sy(0) - sy(55)} fill={hsl(45, 85, 50)} fillOpacity={0.3} />
          <line x1={sx(0)} x2={sx(100)} y1={sy(20)} y2={sy(20)} stroke={hsl(40, 80, 42)} strokeDasharray="5 4" /><line x1={sx(0)} x2={sx(100)} y1={sy(line)} y2={sy(line)} stroke={hsl(350, 75, 45)} strokeWidth={2} /><path d={pathOf(prof, sx, sy)} fill="none" stroke="currentColor" strokeWidth={2.4} />
          <text x={sx(99)} y={sy(line) + 12} fontSize={10.5} textAnchor="end" fill="currentColor">{`death line ${line.toFixed(0)}`}</text>{dead > 0.13 && <text x={sx(dead * 50)} y={sy(50)} fontSize={11} fontWeight={700} textAnchor="middle" fill="currentColor">core</text>}{risk > 0.2 && <text x={sx((dead + risk / 2) * 100)} y={sy(dead > 0.13 ? 45 : 50)} fontSize={11} fontWeight={700} textAnchor="middle" fill="currentColor">penumbra</text>}</g>}</Plot></div>
        <div className="min-w-0"><Plot x={[0, 24]} y={[0, 100]} xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 25, 50, 75, 100]} xLabel="Hours since the block" yLabel="Dead tissue (%)" title="Dead share of the area over time">{(sx, sy) => <g><path d={pathOf(hrs.map((t): [number, number] => [t, deadShare(t, k) * 100]), sx, sy)} fill="none" stroke={hsl(350, 70, 48)} strokeWidth={2.2} strokeDasharray={open ? '5 4' : undefined} />{open && <><path d={pathOf(hrs.map((t): [number, number] => [t, deadShare(t, k, o) * 100]), sx, sy)} fill="none" stroke={hsl(155, 65, 38)} strokeWidth={2.6} /><line x1={sx(at)} x2={sx(at)} y1={sy(0)} y2={sy(100)} stroke="currentColor" strokeOpacity={0.4} /></>}<circle cx={sx(h)} cy={sy(dead * 100)} r={5} fill={hsl(open ? 155 : 350, 70, 42)} /></g>}</Plot></div>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2"><Slider label="Hours since the block" value={h} min={0} max={24} step={0.5} unit=" h" onChange={setH} /><Slider label="Help from side branches" value={col} min={0} max={100} step={5} unit="%" onChange={setCol} /><Toggle label="Vessel opened" on={open} onChange={setOpen} hint="By drug or catheter" />{open && <Slider label="Opened after" value={at} min={0.5} max={24} step={0.5} unit=" h" onChange={setAt} />}</div>
      <div className="my-3 grid grid-cols-3 gap-2"><Stat label="Dead" value={`${Math.round(dead * 100)}%`} tone={hsl(350)} /><Stat label="At risk" value={`${Math.round(risk * 100)}%`} tone={hsl(45)} /><Stat label="Flow halfway out" value={flowAt(0.5, k).toFixed(0)} /></div>
      <Verdict tone={reopened ? 'ok' : risk > 0.1 ? 'warn' : 'info'} title={reopened ? `Opening at ${at} h saved ${Math.round(Math.max(0, deadShare(24, k) - deadShare(24, k, o)) * 100)}% of the area that would be dead by 24 h.` : risk > 0.1 ? 'There is tissue to save.' : 'The at-risk tissue is used up.'}>Halfway out the cortex is at {flowAt(0.5, k).toFixed(0)} ml: {sayF}. Normal gray matter gets about 50. At risk near 20, energy fails near 10 to 12. White matter reaches its risk line near 12. The red line climbs with time: flow that is survivable for one hour is not survivable for a day.</Verdict>
    </Frame>
  );
}


/* ───────────── 5. place, age, cause ───────────── */
const CK = Object.keys(CAUSE) as Cause[]; const SHORT: Record<Cause, string> = { htn: 'High blood pressure', caa: 'Amyloid vessels', avm: 'AVM', cav: 'Cavernoma', met: 'Metastasis', vein: 'Blocked vein', ane: 'Aneurysm' };
type Where = 'deep' | 'lobar' | 'cistern' | 'mid'; type Life = 'child' | 'adult' | 'old';
const LIKELY: Record<Where, Record<Life, { top: Cause; then: Cause[]; why: string }>> = {
  deep: { child: { top: 'avm', then: ['cav'], why: 'A deep bleed in a child is not high blood pressure until everything else is out. About 75% of childhood bleeds have a structural cause.' }, adult: { top: 'htn', then: ['avm', 'cav'], why: 'High blood pressure leads, but below 50 a malformation must be ruled out.' }, old: { top: 'htn', then: [], why: 'In 209 bleeds without amyloid, 57.9% were deep. Amyloid hardly touches the deep nuclei.' } },
  lobar: { child: { top: 'avm', then: ['cav', 'met'], why: 'Known causes in 4,009 children: AVM 31%, brain tumor 9.4%, clotting factor deficiency 8.6%.' }, adult: { top: 'avm', then: ['cav', 'vein', 'met'], why: 'Look for a malformation, a blocked vein and a tumor. Amyloid under 50 suggests an inherited or a childhood-surgery form.' }, old: { top: 'caa', then: ['htn', 'met'], why: 'At autopsy 36 of 62 lobar bleeds had moderate or severe amyloid. One in four bleeds without amyloid was lobar too.' } },
  cistern: { child: { top: 'avm', then: ['ane'], why: 'AVM first. Saccular aneurysms are rare in childhood.' }, adult: { top: 'ane', then: ['avm'], why: 'Blood round the base of the brain means a saccular aneurysm until an angiogram says otherwise.' }, old: { top: 'ane', then: ['caa'], why: 'At the base: aneurysm. A thin film of blood over the top of the brain: amyloid.' } },
  mid: { child: { top: 'vein', then: ['avm'], why: 'Both sides of the midline under the sinus: blocked vein. Ask about dehydration, infection and leukemia treatment.' }, adult: { top: 'vein', then: ['met'], why: 'Ask about birth control pills, pregnancy and clotting disorders.' }, old: { top: 'vein', then: ['met', 'caa'], why: 'Look for clot in the sinus. Metastases and amyloid can bleed here too.' } },
};
const SPOT: Record<Where, Lesion[]> = { deep: [{ x: 246, y: 126, r: 17, kind: 'blood', e: 0.8 }], lobar: [{ x: 268, y: 54, r: 18, kind: 'blood' }], cistern: [{ x: 180, y: 216, r: 14, kind: 'blood', e: 2.3 }, { x: 262, y: 142, r: 6, kind: 'blood', e: 1.6 }, { x: 98, y: 142, r: 6, kind: 'blood', e: 1.6 }], mid: [{ x: 222, y: 54, r: 12, kind: 'blood', e: 0.8 }, { x: 138, y: 56, r: 11, kind: 'blood', e: 0.8 }] };
function PlaceTool() {
  const [mode, setMode] = useState<'gen' | 'map'>('gen'); const q = useQuiz<Cause>(1); const x = useMemo(() => genBleed(q.seed), [q.seed]); const [w, setW] = useState<Where>('lobar'); const [a, setA] = useState<Life>('old'); const [iron, setIron] = useState(false); const l = LIKELY[w][a]; const c = CAUSE[x.cause];
  const les: Lesion[] = [...x.blots.map((b) => ({ ...b, kind: 'blood' as const })), ...(iron || q.guess ? x.old.map((b) => ({ ...b, kind: 'blood' as const, hue: 25 })) : [])];
  return (
    <Frame id="bleed-place" title="Where did it bleed, and why?" sub="Generated patients. Place, age and story point to a cause; the slide proves it." src={['vs-deep', 'vs-edin', 'vs-kidich', 'vs-aha']}>
      <Segmented value={mode} onChange={setMode} options={[{ v: 'gen', l: 'New patients' }, { v: 'map', l: 'Place and age' }]} />
      {mode === 'gen' ? <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><BrainMap lesions={les} title={`Coronal slice with a bleed: ${x.place}`} /><Toggle label="Iron-sensitive MRI" on={iron} onChange={setIron} hint={iron ? (x.old.length ? `${x.old.length} older bleeds in brown` : 'No older bleeds') : 'Shows old bleeds'} /></div>
        <div className="min-w-0 space-y-3"><p className="rounded-xl bg-muted/60 p-3 text-sm"><b>Age {x.age}.</b> {x.clue}</p><Guess q={q} right={x.cause} ask="Most likely cause?" options={CK.map((k) => ({ v: k, l: SHORT[k] }))} />
          {q.guess && <><Verdict tone={q.guess === x.cause ? 'ok' : 'warn'} title={c.l}>{c.why}</Verdict><Pic label={`Proof: ${c.proof}`}><Slide tissue={c.tissue} seed={q.seed} stain={c.stain} title={`${c.l}, proof on the slide`} /></Pic></>}
          <Next onClick={() => { q.next(); setIron(false); }}>Next patient</Next></div>
      </div> : <div className="mt-3 grid gap-4 md:grid-cols-2">
        <BrainMap lesions={SPOT[w]} title="Chosen place of the bleed" />
        <div className="min-w-0 space-y-3"><Segmented label="Place" value={w} onChange={setW} options={[{ v: 'deep', l: 'Deep' }, { v: 'lobar', l: 'Lobar' }, { v: 'mid', l: 'Near midline' }, { v: 'cistern', l: 'Base' }]} /><Segmented label="Age" value={a} onChange={setA} options={[{ v: 'child', l: 'Child' }, { v: 'adult', l: '18 to 50' }, { v: 'old', l: 'Over 50' }]} />
          <Verdict tone="info" title={`First: ${CAUSE[l.top].l.toLowerCase()}`}><p>{l.why}</p>{l.then.length > 0 && <p className="mt-1">Then: {l.then.map((k) => SHORT[k]).join(', ')}.</p>}<p className="mt-1"><b>Prove it:</b> {CAUSE[l.top].proof}</p></Verdict><p className="text-xs text-muted-foreground">Preterm babies bleed from the <Go id="newborn-brain">germinal matrix</Go>, another disease.</p></div>
      </div>}
    </Frame>
  );
}

/* ───────────── 6. iron clock ───────────── */
const IHUE: Record<string, number> = { rbc: 355, mac: 270, ery: 10, lip: 200, sid: 28, hem: 48 };
const IROWS = BLEED_SIGNS.map((s) => ({ l: s.l.replace('Lipid-laden macrophages', 'Fat-filled cells').replace('Intact red cells', 'Red cells'), from: Math.max(0.1, s.from), to: Math.min(730, s.to), hue: IHUE[s.id] }));
type Min = 'h' | 'd1' | 'd3' | 'd12'; const MINS: { v: Min; l: string; days: number[]; see: string; why: string }[] = [
  { v: 'h', l: 'May be under 12 hours', days: [0.15, 0.25], see: 'Red cells and hardly any macrophage', why: 'Macrophages were first seen at 11.5 hours. Without them nothing sets a minimum.' }, { v: 'd1', l: 'At least 16 hours', days: [1.5, 2.2], see: 'Macrophages with whole red cells inside, no iron', why: 'Erythrophages start at 16 hours. Iron needs about 3 days, but its absence proves little.' },
  { v: 'd3', l: 'At least 2 to 3 days', days: [7, 9], see: 'Brown siderophages, blue in the iron stain, no golden crystals', why: 'Siderophages were first seen at 71 hours; a review gives at least 48.' }, { v: 'd12', l: 'At least 12 days', days: [35, 60, 110], see: 'Golden hematoidin that stays yellow in the iron stain', why: 'Hematoidin was seen from day 12 to 1 year, in 33 of 67 cases.' },
];
function IronTool() {
  const [mode, setMode] = useState<'run' | 'quiz'>('run'); const c = useClock({ rate: 5, max: 100 }); const [moved, setMoved] = useState(false); const t = moved ? c.t : 68; const day = tickToDay(t); const qd = tickToDay(Math.round(t / 4) * 4); const [st, setSt] = useState<'he' | 'iron'>('he'); const to = (v: number) => { setMoved(true); c.setRunning(false); c.setT(v); };
  const q = useQuiz<Min>(1); const R = rng(q.seed * 17 + 9); R(); const m = MINS[Math.floor(R() * 4)]; const d = m.days[Math.floor(R() * m.days.length)]; const make = useMemo(() => bleedMake(mode === 'run' ? qd : d), [mode, qd, d]); const ids = signsAt(day); const min = atLeast(ids);
  return (
    <Frame id="iron-clock" title="The iron clock" sub="The edge of a bleed, clot on the left. First and last days come from 275 bleeding bruises of the cortex; the slide is a teaching model." src={['vs-iron', 'vs-time']}>
      <Segmented value={mode} onChange={setMode} options={[{ v: 'run', l: 'Watch it age' }, { v: 'quiz', l: 'Date a slide' }]} />
      {mode === 'run' ? <>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <div className="min-w-0 space-y-2"><Slide tissue={`vs-bl-${Math.round(t / 4)}`} make={make} seed={2} stain={st} title={`Edge of a bleed, ${sayDay(qd)}`} /><Segmented value={st} onChange={setSt} options={[{ v: 'he', l: 'H&E' }, { v: 'iron', l: 'Prussian blue' }]} /></div>
          <div className="min-w-0 space-y-3"><div className="flex items-baseline justify-between"><span className="text-sm font-medium">Age of the bleed</span><span className="text-lg font-bold tabular-nums" aria-live="polite">{sayDay(day)}</span></div><input type="range" min={0} max={100} step={0.5} value={t} onChange={(e) => to(Number(e.target.value))} className="w-full" aria-label="Age of the bleed" /><Bands day={day} rows={IROWS} onDay={(v) => to(dayToTick(v))} /><PlayBar c={{ ...c, setRunning: (v) => { if (!moved) { setMoved(true); c.setT(0); } c.setRunning(v); }, reset: () => { setMoved(true); c.reset(); } }} /></div>
        </div>
        <div className="mt-3"><Verdict tone="info" title={min < 0.4 ? 'These signs set no minimum age.' : `From these signs you can say: at least ${min < 1 ? `${Math.round(min * 24)} hours` : min < 3 ? '2 to 3 days' : `${Math.round(min)} days`}.`}>{ids.includes('sid') ? 'Brown grains turn blue: hemosiderin holds iron and stays for decades. ' : 'No iron yet: the blue stain stays empty. '}{ids.includes('hem') ? 'Golden hematoidin keeps its color: it holds no iron. ' : ''}Presence sets a minimum. Absence proves little.</Verdict></div>
      </> : <div className="mt-3 grid gap-4 md:grid-cols-2">
        <Lens key={q.seed} tissue={`vs-blq-${d}`} make={make} seed={q.seed} stains={['he', 'iron', 'cd68', 'gfap']} title="Edge of a bleed, age unknown" />
        <div className="min-w-0 space-y-3"><Guess q={q} right={m.v} ask="What can you safely say?" options={MINS.map((v) => ({ v: v.v, l: v.l }))} />{q.guess && <Verdict tone={q.guess === m.v ? 'ok' : 'warn'} title={m.see}>{m.why} This one was drawn at {sayDay(d)}.</Verdict>}<Next onClick={q.next}>Next bleed</Next></div>
      </div>}
    </Frame>
  );
}

/* ───────────── 7. sample the clot ───────────── */
type Bit = 'clot' | 'fibrin' | 'cortex' | 'vessel' | 'nodule'; interface Piece { id: number; k: Bit; x: number; y: number; r: number; a: number }
const BIT: Record<Bit, { look: string; is: string; fill: string; line: string }> = {
  clot: { look: 'Soft, dark red, crumbles', is: 'red cells and fibrin only', fill: 'hsl(355 65% 30%)', line: 'hsl(355 60% 20%)' }, fibrin: { look: 'Pale yellow, rubbery', is: 'fibrin only', fill: 'hsl(42 55% 72%)', line: 'hsl(38 40% 45%)' }, cortex: { look: 'Pale, soft, with a shiny skin', is: 'cortex with leptomeninges', fill: 'hsl(20 35% 78%)', line: 'hsl(15 25% 45%)' },
  vessel: { look: 'Firm, stringy, hollow', is: 'abnormal vessels', fill: 'hsl(345 30% 82%)', line: 'hsl(345 45% 42%)' }, nodule: { look: 'Firm, gray, lumpy', is: 'a nest of tumor', fill: 'hsl(250 8% 62%)', line: 'hsl(250 12% 35%)' },
};
type Hid = 'caa' | 'avm' | 'met' | 'none'; const HID: Record<Hid, { l: string; bit: Bit; tissue: string; stain: string; say: string }> = {
  caa: { l: 'Amyloid angiopathy', bit: 'cortex', tissue: 'caa-severe', stain: 'abeta', say: 'The sliver of cortex carries amyloid vessels. In the published series this was the most common hidden cause: 18 of 27.' }, avm: { l: 'Arteriovenous malformation', bit: 'vessel', tissue: 'avm', stain: 'trichrome', say: 'The stringy bits are arteries and thick veins. Malformations: 6 of 27.' }, met: { l: 'Metastasis', bit: 'nodule', tissue: 'met-melanoma', stain: 'sox10', say: 'Solid gray bits are tumor. Metastases: 2 of 27.' },
  none: { l: 'No cause in the tissue', bit: 'cortex', tissue: 'bleed-edge-early', stain: 'he', say: 'You looked at the brain that came with the clot and it is clean. Write that no cause was seen and that one is not excluded.' },
};
const genTray = (seed: number): { hid: Hid; age: number; site: string; bits: Piece[] } => { const R = rng(seed * 61 + 5); R(); const hid = (['caa', 'none', 'avm', 'caa', 'met', 'none'] as const)[seed % 6]; const ks: Bit[] = ['clot', 'clot', 'clot', 'clot', 'clot', 'clot', 'fibrin', 'fibrin', 'cortex', HID[hid].bit, hid === 'caa' ? 'cortex' : 'clot', 'clot']; const order = ks.map((k) => [R(), k] as const).sort((a, b) => a[0] - b[0]).map((v) => v[1]); return { hid, age: hid === 'caa' ? 70 + Math.floor(R() * 16) : hid === 'avm' ? 9 + Math.floor(R() * 25) : 48 + Math.floor(R() * 25), site: hid === 'none' ? 'putamen' : ['frontal lobe', 'parietal lobe', 'occipital lobe'][Math.floor(R() * 3)], bits: order.map((k, i) => ({ id: i, k, x: 50 + (i % 4) * 86 + (R() - 0.5) * 18, y: 44 + Math.floor(i / 4) * 66 + (R() - 0.5) * 14, r: k === 'clot' ? 20 + R() * 8 : 11 + R() * 5, a: R() * 3 })) }; };
function ClotTool() {
  const [seed, setSeed] = useState(1); const [got, setGot] = useState<number[]>([]); const [last, setLast] = useState<number | null>(null); const [done, setDone] = useState(false); const [sc, setSc] = useState([0, 0]); const tr = useMemo(() => genTray(seed - 1), [seed]); const h = HID[tr.hid]; const key = tr.bits.filter((b) => b.k === h.bit).map((b) => b.id); const hit = got.some((g) => key.includes(g)); const MAX = 4; const lb = last === null ? undefined : tr.bits[last];
  const tap = (i: number) => { if (done) return; setLast(i); setGot((o) => (o.includes(i) ? o.filter((v) => v !== i) : o.length < MAX ? [...o, i] : o)); };
  return (
    <Frame id="sample-the-clot" title="Sample the clot" sub={`You have ${MAX} cassettes. Tap the pieces you would embed. Each tray is new.`} src={['vs-evac']}>
      <p className="mb-2 text-sm">Tray: {tr.age} years old, bleed in the {tr.site}.</p>
      <div className="grid gap-4 md:grid-cols-2">
        <svg viewBox="0 0 360 224" className="h-auto w-full rounded-xl border" role="group" aria-label="Tray with pieces of clot and tissue" style={{ background: 'hsl(200 25% 90%)' }}>
          <title>Tray with pieces of clot and tissue</title>
          {tr.bits.map((b) => { const on = got.includes(b.id); const s = BIT[b.k]; const thin = b.k === 'vessel'; return <g key={b.id} role="button" tabIndex={0} aria-pressed={on} aria-label={`Piece ${b.id + 1}: ${s.look}`} className="cursor-pointer" onClick={() => tap(b.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(b.id); } }}>
            <rect x={b.x - 38} y={b.y - 30} width={76} height={60} rx={8} fill={on ? 'hsl(190 70% 45%)' : 'hsl(200 25% 90%)'} fillOpacity={on ? 0.25 : 0.01} stroke={on ? 'hsl(190 80% 30%)' : 'none'} strokeWidth={2} />
            <path d={outline(b.x, b.y, b.r * (thin ? 1.7 : 1.3), b.r * (thin ? 0.6 : 0.9), b.a, b.k === 'nodule' ? 0.35 : 0.22, b.id * 0.13, 11)} fill={s.fill} stroke={s.line} strokeWidth={1.4} />
            {b.k === 'vessel' && [-0.9, 0, 0.9].map((k) => <circle key={k} cx={b.x + Math.cos(b.a) * k * b.r} cy={b.y + Math.sin(b.a) * k * b.r} r={2.8} fill="hsl(355 60% 35%)" stroke={s.line} strokeWidth={1} />)}
            {b.k === 'cortex' && <path d={`M${b.x - b.r} ${b.y - 3}q${b.r} ${-b.r * 0.7} ${b.r * 2} 0`} fill="none" stroke="hsl(200 50% 96%)" strokeWidth={2} />}{b.k === 'clot' && <circle cx={b.x - 5} cy={b.y - 5} r={4} fill="hsl(355 60% 45%)" fillOpacity={0.6} />}
            {done && on && <text x={b.x} y={b.y + 27} fontSize={10.5} fontWeight={700} textAnchor="middle" fill="hsl(200 50% 15%)">{key.includes(b.id) ? 'answer' : 'no clue'}</text>}</g>; })}
        </svg>
        <div className="min-w-0 space-y-3">
          <p className="text-sm" aria-live="polite">{lb ? <><b>{BIT[lb.k].look}.</b> {done ? `On the slide: ${tr.hid === 'none' && lb.k === 'cortex' ? 'clean brain' : BIT[lb.k].is}.` : got.includes(lb.id) ? 'In the cassette.' : got.length >= MAX ? 'No cassette left. Take one out first.' : 'Back on the tray.'}</> : 'Tap a piece to feel it and put it in a cassette.'}</p>
          <div className="flex flex-wrap items-center gap-2"><Stat label="Cassettes used" value={`${got.length} of ${MAX}`} /><Stat label="Trays solved" value={`${sc[0]} of ${sc[1]}`} /></div>
          <div className="flex flex-wrap gap-2"><Button disabled={done || !got.length} onClick={() => { setDone(true); setSc(([a, n]) => [a + (hit ? 1 : 0), n + 1]); }}>Look at the slides</Button><Next onClick={() => { setSeed((s) => s + 1); setGot([]); setLast(null); setDone(false); }}>Next tray</Next></div>
          {done && (hit ? <><Verdict tone="ok" title={h.l}>{h.say}</Verdict><Pic label={`${BIT[h.bit].look}: this is what it looks like.`}><Slide tissue={h.tissue} seed={seed} stain={h.stain} title={h.l} /></Pic></> : <Verdict tone="stop" title="Red cells, and nothing else.">You would sign out "hematoma". {tr.hid === 'none' ? 'The sliver of brain stayed on the tray, so you cannot say that the vessels are clean.' : `The ${BIT[h.bit].look.toLowerCase()} piece held the cause: ${h.l.toLowerCase()}.`} Embed what is pale, firm or stringy first.</Verdict>)}
        </div>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">Real yield: 27 of 93 evacuated clots (29%) held a cause. The trays here hold one more often, for practice.</p>
    </Frame>
  );
}


/* ───────────── 8. CAA grader ───────────── */
const G5 = ['0', '1', '2', '3', '4'] as const; type G = (typeof G5)[number]; const NEAR = { x: 180, y: 135, w: 360 };
const vesselFor = (seed: number): { g: number; s: WallSpec } => { const R = rng(seed * 37 + 3); R(); const g = Math.floor(R() * 5); return { g, s: { R: 88 + R() * 30, si: 0.36 + R() * 0.12, e: 1 + R() * 0.16, caa: g } }; };
function CaaTool() {
  const [mode, setMode] = useState<'quiz' | 'row'>('quiz'); const q = useQuiz<G>(3); const v = useMemo(() => vesselFor(q.seed), [q.seed]); const make = useMemo(() => wallMake(v.s), [v]); const key = `vs-caa-${q.seed}`; const [st, setSt] = useState<'he' | 'abeta' | 'sma'>('abeta'); const g = v.g; const off = q.guess ? Math.abs(+q.guess - g) : 0;
  return (
    <Frame id="caa-grader" title="Grade one amyloid vessel" sub="A new vessel each time, in four stains. Give the Vonsattel grade." src={['vs-caa', 'vs-love']}>
      <Segmented value={mode} onChange={setMode} options={[{ v: 'quiz', l: 'Grade a vessel' }, { v: 'row', l: 'All five grades' }]} />
      {mode === 'quiz' ? <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="grid grid-cols-2 gap-2">{([['he', 'H&E'], ['abeta', 'Beta-amyloid'], ['sma', 'Smooth muscle actin'], ['polar', 'Congo red, polarized']] as const).map(([s, l]) => <Pic key={s} label={l}><Slide tissue={key} make={make} seed={q.seed} stain={s} view={NEAR} title={`Cortical artery, ${l}`} bar={s === 'he'} /></Pic>)}</div>
        <div className="min-w-0 space-y-3"><Guess q={q} right={G5[g]} ask="Which grade?" options={G5.map((x) => ({ v: x, l: `Grade ${x}` }))} />
          {q.guess ? <Verdict tone={off === 0 ? 'ok' : off === 1 ? 'warn' : 'stop'} title={`${CAA_GRADE[g].l}. ${CAA_GRADE[g].rule}`}><p>H&E: {CAA_GRADE[g].he}</p>{off > 0 && <p className="mt-1">You said grade {q.guess}: {CAA_GRADE[+q.guess].rule.toLowerCase()}</p>}{g === 4 && <p className="mt-1">A dying wall holds less amyloid than its neighbors. Read the vessels beside a leak too.</p>}</Verdict> : <ul className="list-disc space-y-1 pl-4 text-sm text-muted-foreground"><li>Brown at all? If not, grade 0.</li><li>Patches or a full ring?</li><li>Split into two rings over half of the way round?</li><li>Bright red, smudged, leaking wall on H&E?</li></ul>}
          <Next onClick={q.next}>Next vessel</Next></div>
      </div> : <div className="mt-3 space-y-3"><Segmented value={st} onChange={setSt} options={[{ v: 'he', l: 'H&E' }, { v: 'abeta', l: 'Beta-amyloid' }, { v: 'sma', l: 'Actin' }]} /><div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{CAA_GRADE.map((x, i) => <Pic key={x.l} label={`${x.l}. ${x.rule}`}><Slide tissue={`vs-caarow-${i}`} make={wallMake({ R: 105, si: 0.42, caa: i })} seed={4} stain={st} view={NEAR} title={`${x.l}, ${st}`} bar={false} /></Pic>)}</div><p className="text-sm">Then score the brain: parenchyma 0 to 3, leptomeninges 0 to 3, capillaries 0 or 1, wall damage 0 to 2, for each of four lobes.</p></div>}
    </Frame>
  );
}

/* ───────────── 9. vessel wall lab ───────────── */
interface Wall { si: number; hyal: number; gran: number; caa: number; infl: 'none' | 'lymph' | 'gran'; necro: number }
const WP: { l: string; v: Wall }[] = [{ l: 'Normal', v: { si: 25, hyal: 0, gran: 0, caa: 0, infl: 'none', necro: 0 } }, { l: 'High blood pressure', v: { si: 58, hyal: 90, gran: 0, caa: 0, infl: 'none', necro: 0 } }, { l: 'Amyloid', v: { si: 42, hyal: 0, gran: 0, caa: 3, infl: 'none', necro: 0 } }, { l: 'CADASIL', v: { si: 45, hyal: 20, gran: 100, caa: 0, infl: 'none', necro: 0 } }, { l: 'ABRA', v: { si: 45, hyal: 0, gran: 0, caa: 2, infl: 'gran', necro: 0 } }, { l: 'Necrotizing', v: { si: 45, hyal: 0, gran: 0, caa: 0, infl: 'lymph', necro: 90 } }];
const nameWall = (w: Wall): { t: string; why: string; next: string; tone: 'ok' | 'info' | 'warn' | 'stop' } => {
  const hot = w.infl !== 'none';
  if (hot && w.caa >= 1) return { t: w.infl === 'gran' ? 'A beta-related angiitis (ABRA)' : 'Amyloid vessel with inflammation', why: 'Inflammation goes through a wall that holds amyloid.', next: 'Ask about amyloid antibodies and blood thinners.', tone: 'stop' };
  if (hot && w.necro >= 40) return { t: 'Necrotizing vasculitis', why: 'Dead wall with fibrin and inflammatory cells.', next: 'Look for a systemic vasculitis and for organisms.', tone: 'stop' };
  if (hot) return { t: w.infl === 'gran' ? 'Granulomatous vasculitis' : 'Lymphocytic vasculitis', why: 'Cells fill the wall. Amyloid stain is clean.', next: 'Exclude infection and lymphoma before you write "primary".', tone: 'stop' };
  if (w.caa >= 1) return { t: `Cerebral amyloid angiopathy, grade ${w.caa}`, why: CAA_GRADE[w.caa].rule, next: 'Score four lobes and say if capillaries are involved.', tone: 'warn' };
  if (w.gran >= 40) return { t: 'CADASIL pattern', why: 'Granules take PAS and refuse Congo red; muscle is gone.', next: 'Electron microscopy for granular osmiophilic material, NOTCH3 test.', tone: 'warn' };
  if (w.necro >= 40) return { t: 'Fibrinoid necrosis', why: 'The wall is soaked with fibrin and no cells attack it: very high blood pressure is the usual reason.', next: 'Look for the same change in the kidney.', tone: 'stop' };
  if (w.hyal >= 40) return { t: 'Arteriolosclerosis', why: 'Glassy collagen has replaced muscle. Trichrome is blue, Congo red is negative.', next: 'Look for lacunes, pale white matter and iron.', tone: 'warn' };
  return w.si > 30 ? { t: 'Thick wall, nothing in it', why: 'Muscle is still there.', next: 'Check that the vessel is cut straight across.', tone: 'info' } : { t: 'Normal small artery', why: 'Thin muscular wall, clean lumen.', next: 'Keep this picture in mind for comparison.', tone: 'ok' };
};
const WST = [['he', 'H&E'], ['congo', 'Congo red'], ['pas', 'PAS'], ['trichrome', 'Trichrome'], ['sma', 'Actin'], ['cd3', 'CD3']] as const;
function WallTool() {
  const [w, setW] = useState<Wall>(WP[1].v); const [st, setSt] = useState<(typeof WST)[number][0]>('trichrome'); const set = (p: Partial<Wall>) => setW((o) => ({ ...o, ...p })); const key = `vs-wall-${w.si}-${w.hyal}-${w.gran}-${w.caa}-${w.infl}-${w.necro}`; const make = useMemo(() => wallMake({ R: 105, si: w.si / 100, hyal: w.hyal / 100, gran: w.gran / 100, caa: w.caa, infl: w.infl, amount: 0.9, necro: w.necro / 100 }, 'white'), [w]); const d = nameWall(w); const pos = (b: boolean, y: string, n = 'negative') => (b ? y : n); const muscle = w.hyal >= 60 || w.caa >= 2 || w.gran >= 60 || w.necro >= 60 ? 'lost' : w.hyal >= 25 || w.caa === 1 || w.gran >= 25 || w.necro >= 25 ? 'thinned' : 'kept';
  return (
    <Frame id="vessel-wall-lab" title="Build a sick vessel" sub="Move what fills the wall and watch the stains and the name change." src={['vs-caa', 'vs-gom', 'vs-vcing2', 'vs-abra']}>
      <Presets items={WP} onPick={setW} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><div className="grid grid-cols-2 gap-2"><Pic label="H&E"><Slide tissue={key} make={make} seed={5} stain="he" view={NEAR} title="Small artery, H&E" /></Pic><Pic label={WST.find((s) => s[0] === st)![1]}><Slide tissue={key} make={make} seed={5} stain={st} view={NEAR} title={`Small artery, ${st}`} bar={false} /></Pic></div><div className="mt-2 flex flex-wrap gap-1.5">{WST.slice(1).map(([s, l]) => <Chip key={s} on={st === s} onClick={() => setSt(s)}>{l}</Chip>)}</div></div>
        <div className="min-w-0 space-y-2"><Slider label="Wall thickness (sclerotic index)" value={w.si} min={15} max={75} step={5} unit="%" onChange={(si) => set({ si })} /><Slider label="Glassy collagen" value={w.hyal} min={0} max={100} step={10} unit="%" onChange={(hyal) => set({ hyal })} /><Slider label="Amyloid (Vonsattel grade)" value={w.caa} min={0} max={4} onChange={(caa) => set({ caa })} /><Slider label="Granules" value={w.gran} min={0} max={100} step={10} unit="%" onChange={(gran) => set({ gran })} /><Slider label="Fibrinoid necrosis" value={w.necro} min={0} max={100} step={10} unit="%" onChange={(necro) => set({ necro })} /><Segmented label="Cells in the wall" value={w.infl} onChange={(infl) => set({ infl })} options={[{ v: 'none', l: 'None' }, { v: 'lymph', l: 'Lymphocytes' }, { v: 'gran', l: 'Granulomas' }]} /></div>
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-2"><Verdict tone={d.tone} title={d.t}><p>{d.why}</p><p className="mt-1"><b>Next:</b> {d.next}</p></Verdict><Rows rows={[['Congo red', pos(w.caa > 0, 'orange, green when polarized')], ['PAS', pos(w.gran >= 25, 'coarse granules', w.hyal >= 40 ? 'even, pale pink' : 'thin outline only')], ['Trichrome', w.necro >= 40 ? 'red fibrin' : w.hyal >= 40 ? 'blue ring' : 'muscle red'], ['Actin', muscle], ['CD3', pos(w.infl !== 'none', 'T cells in the wall')]]} /></div>
    </Frame>
  );
}

/* ───────────── 10. sclerotic index ───────────── */
const ring = (seed: number) => { const R = rng(seed * 29 + 11); R(); const o = 44 + Math.round(R() * 66); const si = 0.18 + R() * 0.55; return { R: o, si, e: seed % 3 === 2 ? 1.45 : 1 }; };
function IndexTool() {
  const [seed, setSeed] = useState(1); const v = useMemo(() => ring(seed), [seed]); const [o, setO] = useState(95); const [i, setI] = useState(40); const [done, setDone] = useState(false); const [sc, setSc] = useState([0, 0]); const make = useMemo(() => wallMake({ ...v, hyal: v.si > 0.5 ? 0.95 : v.si > 0.3 ? 0.5 : 0 }, 'white'), [v]); const inner = Math.min(i, o - 1); const mine = sclerotic(inner, o); const ok = Math.abs(mine - v.si) <= 0.06; const show = (x: number) => x.toFixed(2); const B = { normal: 'Normal', mild: 'Mild', severe: 'Severe' };
  return (
    <Frame id="sclerotic-index" title="Measure the wall" sub="Fit the two rings to the vessel, then read the sclerotic index. If the vessel is cut at a slant, fit the short axis." src={['vs-si']}>
      <div className="grid gap-4 md:grid-cols-2">
        <Slide tissue={`vs-ring-${seed}`} make={make} seed={seed} stain="trichrome" view={{ x: 180, y: 135, w: 360 }} marks={[{ x: 360, y: 270, r: o, hue: 275 }, { x: 360, y: 270, r: inner, hue: 130 }]} title="Arteriole with two measuring rings" />
        <div className="min-w-0 space-y-3">
          <Slider label="Outer ring, radius" value={o} min={30} max={125} unit=" um" onChange={(x) => { if (!done) setO(x); }} accent="hsl(275 85% 45%)" /><Slider label="Inner ring, radius" value={inner} min={5} max={120} unit=" um" onChange={(x) => { if (!done) setI(x); }} accent="hsl(130 85% 32%)" />
          <div className="grid grid-cols-3 gap-2"><Stat label="Your index" value={show(mine)} /><Stat label="Reading" value={B[siBand(mine)]} /><Stat label="Right" value={`${sc[0]} of ${sc[1]}`} /></div>
          <svg viewBox="0 0 360 46" className="h-auto w-full" role="img" aria-label={`Index ${show(mine)} on the scale`}><title>{`Index ${show(mine)} on the scale`}</title>{([[0, 0.3, 155, 'normal'], [0.3, 0.5, 42, 'mild'], [0.5, 1, 350, 'severe']] as const).map(([a, z, hue, l]) => <g key={l}><rect x={6 + a * 348} y={12} width={(z - a) * 348} height={14} fill={hsl(hue, 65, 50)} fillOpacity={0.45} /><text x={6 + ((a + z) / 2) * 348} y={41} fontSize={11} textAnchor="middle" fill="currentColor">{l}</text></g>)}<path d={`M${6 + mine * 348} 26l-6 -18h12z`} fill="currentColor" /></svg>
          <div className="flex flex-wrap gap-2"><Button disabled={done} onClick={() => { setDone(true); setSc(([a, n]) => [a + (ok ? 1 : 0), n + 1]); }}>Check</Button><Next onClick={() => { setSeed((s) => s + 1); setDone(false); }}>Next vessel</Next></div>
          {done && <Verdict tone={ok ? 'ok' : 'warn'} title={`True index ${show(v.si)}: ${B[siBand(v.si)].toLowerCase()}.`}>Outer {v.R} um, inner {Math.round(v.R * (1 - v.si))} um: 1 minus {Math.round(v.R * (1 - v.si))}/{v.R}. {v.e > 1 ? 'This one is cut at a slant. Along the long axis you would overrate both diameters, so the short axis counts. ' : ''}{v.si > 0.3 && v.si < 0.45 ? 'The mean in CADASIL white matter is 0.39.' : v.si <= 0.3 ? 'Controls average 0.25 to 0.29.' : ''}</Verdict>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 11. Boston criteria ───────────── */
const LOB: P[] = [[268, 52], [84, 92], [252, 194], [106, 60], [284, 92], [76, 166], [240, 40], [120, 196]]; const DP: P[] = [[246, 128], [160, 128], [114, 124], [206, 132]];
type Cat = 'probable' | 'possible' | 'no'; const CATL: Record<Cat, string> = { probable: 'Probable CAA', possible: 'Possible CAA', no: 'Criteria not met' };
function DotMap({ b }: { b: Boston }) {
  const u = useId(); return (
    <Over map={<BrainMap title={`MRI map: ${b.lobar} lobar and ${b.deep} deep bleeds`} lesions={[...LOB.slice(0, b.lobar).map(([x, y], i) => ({ x, y, r: i === 0 && b.lobar > 2 ? 9 : 3.6, kind: 'blood' as const })), ...DP.slice(0, b.deep).map(([x, y]) => ({ x, y, r: 3.6, kind: 'blood' as const }))]} />}>
      <defs><clipPath id={u}><rect x={186} y={60} width={80} height={36} /></clipPath></defs>
      {b.siderosis && <path d="M196 27C206 18 222 14 236 16" fill="none" stroke="hsl(20 70% 22%)" strokeWidth={4.5} strokeLinecap="round" />}
      {b.pvs && <g clipPath={`url(#${u})`}>{Array.from({ length: 24 }, (_, i) => <ellipse key={i} cx={212 + (i % 8) * 6.2} cy={68 + Math.floor(i / 8) * 8 + (i % 3)} rx={1} ry={2.6} fill="hsl(205 80% 45%)" />)}</g>}
      {b.spots && Array.from({ length: 12 }, (_, i) => <circle key={i} cx={(i % 2 ? 1 : -1) * (26 + (i % 6) * 9) + 180} cy={60 + ((i * 7) % 18)} r={2.6} fill="hsl(285 60% 50%)" />)}
    </Over>
  );
}
function BostonTool() {
  const [mode, setMode] = useState<'quiz' | 'build'>('quiz'); const q = useQuiz<Cat>(1); const g = useMemo(() => genBoston(q.seed), [q.seed]); const [m, setM] = useState<Boston>({ age: 68, lobar: 1, siderosis: false, deep: 0, cerebellar: 0, pvs: true, spots: false, other: false }); const b = mode === 'quiz' ? g : m; const r = boston(b); const set = (p: Partial<Boston>) => setM((o) => ({ ...o, ...p }));
  return (
    <Frame id="boston-dots" title="Boston criteria 2.0 on a scan" sub="Dark red: bleeds. Brown line: surface siderosis. Blue dashes: perivascular spaces. Purple: spots under the cortex." src={['vs-boston']}>
      <Segmented value={mode} onChange={setMode} options={[{ v: 'quiz', l: 'Read scans' }, { v: 'build', l: 'Build a scan' }]} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <DotMap b={b} />
        <div className="min-w-0 space-y-3">
          {mode === 'quiz' ? <><Rows rows={[['Age', b.age], ['Lobar bleeds', b.lobar], ['Surface siderosis', b.siderosis ? 'yes' : 'no'], ['Deep bleeds', b.deep], ['Cerebellar bleeds', b.cerebellar], ['Over 20 perivascular spaces, one side', b.pvs ? 'yes' : 'no'], ['Over 10 spots under the cortex', b.spots ? 'yes' : 'no']]} /><Guess q={q} right={r.cat} ask="Category?" options={(Object.keys(CATL) as Cat[]).map((k) => ({ v: k, l: CATL[k] }))} /></> : <div className="space-y-2"><Slider label="Age" value={m.age} min={30} max={95} unit=" years" onChange={(age) => set({ age })} /><Slider label="Lobar bleeds" value={m.lobar} min={0} max={8} onChange={(lobar) => set({ lobar })} /><Slider label="Deep bleeds" value={m.deep} min={0} max={4} onChange={(deep) => set({ deep })} /><Slider label="Cerebellar bleeds" value={m.cerebellar} min={0} max={4} onChange={(cerebellar) => set({ cerebellar })} /><Toggle label="Surface siderosis" on={m.siderosis} onChange={(siderosis) => set({ siderosis })} /><Toggle label="Over 20 perivascular spaces on one side" on={m.pvs} onChange={(pvs) => set({ pvs })} /><Toggle label="Over 10 spots under the cortex" on={m.spots} onChange={(spots) => set({ spots })} /><Toggle label="Another cause of bleeding" on={m.other} onChange={(other) => set({ other })} hint="Head injury, tumor, malformation, vasculitis" /></div>}
          {(mode === 'build' || q.guess) && <Verdict tone={r.cat === 'probable' ? 'stop' : r.cat === 'possible' ? 'warn' : 'info'} title={CATL[r.cat]}>{r.why}{r.cat === 'probable' ? ' In the whole test sample of 341 people this label had a sensitivity of 79.8% and a specificity of 84.7%.' : ''}</Verdict>}
          {mode === 'quiz' && <Next onClick={q.next}>Next scan</Next>}
        </div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Assumes a fitting reason for the scan: a lobar bleed, spells, or memory loss.</p>
    </Frame>
  );
}


/* ───────────── 12. malformation identifier ───────────── */
const MF: Record<Malf, { l: string; wall: string; between: string; elastic: string; iron: string; why: string }> = {
  avm: { l: 'Arteriovenous malformation', wall: 'Arteries with muscle, veins thick with collagen', between: 'Scarred brain, or none', elastic: 'In the arteries', iron: 'Often', why: 'Two kinds of vessel side by side: red muscular walls with a dark lamina, and blue collagen walls without one.' },
  cavernoma: { l: 'Cavernous malformation', wall: 'Thin collagen', between: 'None', elastic: 'None', iron: 'Thick rim', why: 'Caverns share their walls. Brown iron rim and gliosis outside.' },
  dva: { l: 'Developmental venous anomaly', wall: 'Thin collagen', between: 'Normal white matter', elastic: 'None', iron: 'None', why: 'A few wide veins, far apart, in healthy white matter. They drain it, so leave them.' },
  telangiectasia: { l: 'Capillary telangiectasia', wall: 'One layer of endothelium', between: 'Normal brain', elastic: 'None', iron: 'None', why: 'Many wide capillaries without muscle or collagen coat, healthy neurons between them.' },
};
const MK = Object.keys(MF) as Malf[];
function MalfTool() {
  const [mode, setMode] = useState<'quiz' | 'side'>('quiz'); const q = useQuiz<Malf>(4); const R = rng(q.seed * 43 + 7); R(); const t = MK[Math.floor(R() * 4)]; const make = useMemo(() => malfMake(t), [t]); const [st, setSt] = useState<'he' | 'trichrome' | 'sma' | 'iron'>('trichrome'); const x = MF[t]; const [h, setH] = useState(0);
  return (
    <Frame id="malformation-id" title="Four malformations" sub="New tissue each time. Ask what the wall is made of, then what lies between." src={['vs-malf', 'vs-avmh', 'vs-cavrev', 'vs-dva', 'vs-tel']}>
      <Segmented value={mode} onChange={setMode} options={[{ v: 'quiz', l: 'Name it' }, { v: 'side', l: 'Side by side' }]} />
      {mode === 'quiz' ? <div className="mt-3 grid gap-4 md:grid-cols-2">
        <Lens key={q.seed} tissue={`vs-mf-${t}`} make={make} seed={q.seed} stains={['he', 'trichrome', 'sma', 'iron', 'gfap']} labels={!!q.guess} title="Vascular lesion" />
        <div className="min-w-0 space-y-3"><Guess q={q} right={t} ask="What is it?" options={MK.map((k) => ({ v: k, l: MF[k].l }))} />
          {!q.guess && <div><div className="flex flex-wrap gap-1.5">{['Wall', 'Elastic lamina', 'Between'].map((l, i) => <Chip key={l} on={h === i + 1} onClick={() => setH(h === i + 1 ? 0 : i + 1)}>Hint: {l}</Chip>)}</div>{h > 0 && <p className="mt-2 text-sm" aria-live="polite">{[x.wall, x.elastic, x.between][h - 1]}.</p>}</div>}
          {q.guess && <><Verdict tone={q.guess === t ? 'ok' : 'warn'} title={x.l}>{x.why}{q.guess !== t && <> You said {MF[q.guess].l.toLowerCase()}: there you expect {MF[q.guess].between.toLowerCase()} between the vessels, and elastic lamina: {MF[q.guess].elastic.toLowerCase()}.</>}</Verdict><Rows rows={[['Wall', x.wall], ['Elastic lamina', x.elastic], ['Between', x.between], ['Iron', x.iron]]} /></>}
          <Next onClick={() => { q.next(); setH(0); }}>Next lesion</Next></div>
      </div> : <div className="mt-3 space-y-3"><Segmented value={st} onChange={setSt} options={[{ v: 'he', l: 'H&E' }, { v: 'trichrome', l: 'Trichrome' }, { v: 'sma', l: 'Actin' }, { v: 'iron', l: 'Iron' }]} /><div className="grid grid-cols-2 gap-3">{MK.map((k) => <Pic key={k} label={`${MF[k].l}. Between: ${MF[k].between.toLowerCase()}.`}><Slide tissue={`vs-mf-${k}`} make={malfMake(k)} seed={2} stain={st} title={`${MF[k].l}, ${st}`} bar={false} /></Pic>)}</div></div>}
    </Frame>
  );
}

/* ───────────── 13. circle of Willis ───────────── */
const PIPES: [string, number][] = [
  ['M140 130C134 124 134 116 140 110', 9], ['M220 130C226 124 226 116 220 110', 9], ['M140 110C146 98 156 88 168 78', 6], ['M220 110C214 98 204 88 192 78', 6], ['M168 78H192', 4], ['M168 78C164 56 172 40 172 14', 5], ['M192 78C196 56 188 40 188 14', 5],
  ['M140 112C116 102 92 104 68 112M68 112C52 104 44 92 36 82M68 112C52 116 40 126 30 138', 6.5], ['M220 112C244 102 268 104 292 112M292 112C308 104 316 92 324 82M292 112C308 116 320 126 330 138', 6.5], ['M142 128C146 142 150 154 154 164', 3], ['M218 128C214 142 210 154 206 164', 3],
  ['M180 176C172 168 164 164 154 164C132 164 110 176 92 198', 5.5], ['M180 176C188 168 196 164 206 164C228 164 250 176 268 198', 5.5], ['M180 176V246', 8], ['M180 188C160 192 142 196 124 210M180 188C200 192 218 196 236 210', 3.4], ['M180 222C160 226 146 234 134 246M180 222C200 226 214 234 226 246', 3], ['M180 246C172 258 160 276 150 298M180 246C188 258 200 276 210 298', 6.5], ['M160 276C144 272 130 276 118 288M200 276C216 268 230 274 242 288', 3.2],
];
const SAC: Record<string, P> = { acoa: [180, 78], mca: [292, 112], pcoa: [216, 138], ica: [136, 118], bas: [180, 176], peri: [188, 34], aca: [152, 92], pica: [203, 275], vert: [156, 284], sca: [162, 191] };
type Site = PhasesIn['site'];
function WillisTool() {
  const [on, setOn] = useState('acoa'); const [tab, setTab] = useState<'sites' | 'risk'>('sites'); const [n, setN] = useState(0); const [p, setP] = useState<PhasesIn>({ pop: 'west', htn: true, age70: false, mm: 8, earlier: false, site: 'mca' }); const set = (x: Partial<PhasesIn>) => setP((o) => ({ ...o, ...x })); const a = ANEU.find((v) => v.id === on)!; const pts = phasesPoints(p), risk = phasesRisk(pts);
  const draws = useMemo(() => { const R = rng(77); const c: Record<string, number> = {}; for (let i = 0; i < n; i++) { let u = R() * ANEU_N; const s = ANEU.find((v) => (u -= v.n) < 0) ?? ANEU[0]; c[s.id] = (c[s.id] ?? 0) + 1; } return c; }, [n]); const size = (v: (typeof ANEU)[number]) => (n ? 5 + Math.sqrt(((draws[v.id] ?? 0) / n) * 420) : 5 + Math.sqrt((v.n / ANEU_N) * 420));
  return (
    <Frame id="willis-map" title="Where aneurysms burst" sub="The circle of Willis from below. The size of a sac shows its share of 603 ruptured aneurysms, left and right drawn as one." src={['vs-sites', 'vs-phases', 'vs-phrisk']}>
      <Segmented value={tab} onChange={setTab} options={[{ v: 'sites', l: 'Sites' }, { v: 'risk', l: 'Will this one rupture?' }]} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <svg viewBox="0 0 360 306" className="h-auto w-full" role="group" aria-label="Circle of Willis with aneurysm sites">
          <title>Circle of Willis with aneurysm sites</title>
          {PIPES.map(([d, w]) => <path key={d} d={d} fill="none" stroke={hsl(355, 45, 42)} strokeWidth={w + 2} strokeLinecap="round" />)}{PIPES.map(([d, w]) => <path key={`${d}i`} d={d} fill="none" stroke={hsl(355, 65, 64)} strokeWidth={w} strokeLinecap="round" />)}
          {ANEU.map((v) => { const [x, y] = SAC[v.id]; const s = on === v.id; const pick = () => { setOn(v.id); set({ site: v.id === 'mca' ? 'mca' : v.id === 'ica' ? 'ica' : 'other' }); }; return <g key={v.id} role="button" tabIndex={0} aria-pressed={s} aria-label={`${v.l}, ${v.n} of ${ANEU_N}`} className="cursor-pointer" onClick={pick} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } }}><circle cx={x} cy={y} r={14} fill="transparent" /><circle cx={x} cy={y} r={size(v)} fill={hsl(s ? 285 : 20, 75, 48)} fillOpacity={0.88} stroke={s ? 'currentColor' : hsl(20, 60, 25)} strokeWidth={s ? 2.4 : 1} /></g>; })}
          {([['ACA', 150, 30], ['MCA', 262, 92], ['ICA', 110, 140], ['PCA', 284, 186], ['Basilar', 254, 234], ['Vertebral', 246, 302]] as const).map(([l, x, y]) => <text key={l} x={x} y={y} fontSize={10.5} textAnchor="middle" fill="currentColor" opacity={0.75}>{l}</text>)}
        </svg>
        {tab === 'sites' ? <div className="min-w-0 space-y-3"><Verdict tone="info" title={`${a.l}: ${a.n} of ${ANEU_N} (${Math.round((a.n / ANEU_N) * 100)}%)`}>{{ acoa: 'The most common site. Blood between the frontal lobes; memory trouble afterwards.', mca: 'At the first fork in the Sylvian fissure. Often a clot in the temporal lobe.', pcoa: 'Next to the third nerve: a new drooping eyelid with a wide pupil is an alarm.', bas: 'At the tip or along the trunk. Blood in front of the brainstem.', ica: 'At the ophthalmic or choroidal branch or the end of the carotid.' }[on] ?? 'Less common. Check it all the same: a third of people with an aneurysm have more than one.'}</Verdict>
          <div className="space-y-1">{ANEU.map((v) => <button key={v.id} type="button" onClick={() => setOn(v.id)} className={cn('flex w-full items-center gap-2 rounded px-1 text-left text-xs', on === v.id && 'bg-muted font-semibold')}><span className="w-36 shrink-0">{v.l}</span><span className="h-2.5 rounded-full" style={{ width: `${(v.n / 205) * 42}%`, background: hsl(on === v.id ? 285 : 20, 70, 50) }} /><span className="tabular-nums">{n ? `${draws[v.id] ?? 0} of ${n}` : v.n}</span></button>)}</div>
          <div className="flex flex-wrap items-center gap-2"><Button variant="soft" onClick={() => setN((o) => Math.min(200, o + 10))}>Admit 10 people</Button><Button variant="outline" onClick={() => setN(0)}>Show the series</Button></div><p className="text-xs text-muted-foreground">{n ? `${n} people drawn by chance from the series. Small numbers jump about: that is why one ward's impression misleads.` : 'One center, 2010 to 2020.'}</p></div>
          : <div className="min-w-0 space-y-3"><Segmented<PhasesIn['pop']> label="Population" value={p.pop} onChange={(pop) => set({ pop })} options={[{ v: 'west', l: 'Europe, North America' }, { v: 'japan', l: 'Japan' }, { v: 'finland', l: 'Finland' }]} /><Slider label="Size" value={p.mm} min={2} max={25} unit=" mm" onChange={(mm) => set({ mm })} /><Segmented<Site> label="Site" value={p.site} onChange={(site) => set({ site })} options={[{ v: 'ica', l: 'Carotid' }, { v: 'mca', l: 'Middle cerebral' }, { v: 'other', l: 'All others' }]} /><Toggle label="High blood pressure" on={p.htn} onChange={(htn) => set({ htn })} /><Toggle label="Age 70 or more" on={p.age70} onChange={(age70) => set({ age70 })} /><Toggle label="Earlier bleed from another aneurysm" on={p.earlier} onChange={(earlier) => set({ earlier })} />
            <div className="grid grid-cols-2 gap-2"><Stat label="PHASES points" value={pts} /><Stat label="Rupture in 5 years" value={`${risk}%`} tone={hsl(risk > 5 ? 350 : risk > 2 ? 40 : 155)} /></div><Verdict tone={risk > 5 ? 'stop' : risk > 2 ? 'warn' : 'info'} title={`About ${risk < 1 ? `${Math.round(risk * 10)} in 1,000` : `${Math.round(risk)} in 100`} people like this bleed within 5 years.`}>Built on 8,382 adults with an unruptured aneurysm. Not made for children. The posterior communicating artery counts as "all others".</Verdict></div>}
      </div>
    </Frame>
  );
}

/* ───────────── 14. vasculitis pattern ───────────── */
const VF: Record<Vasc, { l: string; why: string; next: string }> = {
  gran: { l: 'Granulomatous', why: 'Giant cells and epithelioid macrophages through the whole wall, amyloid stain clean.', next: 'The most common pattern: 59% of 58 positive biopsies. Stain for organisms.' }, lymph: { l: 'Lymphocytic', why: 'Lymphocytes fill the wall. No giant cells, no necrosis.', next: '22% in adults, and the usual picture in children. Exclude lymphoma and virus.' }, necro: { l: 'Necrotizing', why: 'The wall is dead: fibrin and nuclear dust.', next: '17%. Look for a systemic vasculitis.' },
  abra: { l: 'Amyloid with granulomas (ABRA)', why: 'The glassy wall is beta-amyloid, and giant cells attack it.', next: 'Older people, bright leptomeninges. Ask about amyloid antibodies.' }, caa: { l: 'Amyloid, no inflammation', why: 'Glassy, split walls, hardly a lymphocyte.', next: 'Cerebral amyloid angiopathy. No immune treatment.' }, cuff: { l: 'Cuffing only, not vasculitis', why: 'Cells sit round the vessel. The wall is clean and the lining intact.', next: 'Cut deeper, then think of infection, demyelination, lymphoma.' },
};
const VK = Object.keys(VF) as Vasc[];
function VascTool() {
  const q = useQuiz<Vasc>(2); const R = rng(q.seed * 47 + 13); R(); const t = VK[Math.floor(R() * 6)]; const make = useMemo(() => vascMake(t), [t]); const x = VF[t]; const [s, setS] = useState('In the wall'); const ROWS: [string, Record<Vasc, string>][] = [['In the wall', { gran: 'yes', lymph: 'yes', necro: 'yes', abra: 'yes', caa: 'no', cuff: 'no' }], ['Giant cells', { gran: 'yes', lymph: 'no', necro: 'no', abra: 'yes', caa: 'no', cuff: 'no' }], ['Necrosis', { gran: 'no', lymph: 'no', necro: 'yes', abra: 'no', caa: 'no', cuff: 'no' }], ['Amyloid', { gran: 'no', lymph: 'no', necro: 'no', abra: 'yes', caa: 'yes', cuff: 'no' }]]; const row = ROWS.find((r) => r[0] === s) ?? ROWS[0];
  return (
    <Frame id="vasculitis-pattern" title="In the wall, or around it?" sub="Leptomeninges on top, cortex below. Six pictures to tell apart; two of them are not vasculitis. Use the stains." src={['vs-pcnsv', 'vs-abra', 'vs-cpacns']}>
      <div className="grid gap-4 md:grid-cols-2">
        <Lens key={q.seed} tissue={`vs-vf-${t}`} make={make} seed={q.seed} stains={['he', 'cd3', 'cd68', 'abeta', 'trichrome', 'sma']} labels={!!q.guess} title="Leptomeninges and cortex" start={{ x: 40, y: 0, w: 380 }} />
        <div className="min-w-0 space-y-3"><Guess q={q} right={t} ask="Pattern?" options={VK.map((k) => ({ v: k, l: VF[k].l }))} />{q.guess && <Verdict tone={q.guess === t ? 'ok' : 'warn'} title={x.l}><p>{x.why}</p><p className="mt-1">{x.next}</p></Verdict>}<Next onClick={q.next}>Next biopsy</Next></div>
      </div>
      <div className="mt-4"><p className="mb-1.5 text-sm font-medium">Sort the six by one question</p><div className="flex flex-wrap gap-1.5">{ROWS.map(([l]) => <Chip key={l} on={row[0] === l} onClick={() => setS(l)}>{l}?</Chip>)}</div>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">{VK.map((k) => { const y = row[1][k] === 'yes'; return <figure key={k} className={cn('min-w-0 rounded-xl border p-1.5 transition', y ? 'border-primary bg-primary/10' : 'opacity-60')}><svg viewBox="0 0 120 90" className="h-auto w-full" role="img" aria-label={`${VF[k].l}, drawing`}><title>{`${VF[k].l}, drawing`}</title><VesselIcon k={k} /></svg><figcaption className="text-xs"><b>{y ? 'Yes' : 'No'}.</b> {VF[k].l}</figcaption></figure>; })}</div></div>
    </Frame>
  );
}
/** one vessel as a plain diagram */
function VesselIcon({ k }: { k: Vasc }) {
  const R = rng(k.length * 31 + 3); const am = k === 'abra' || k === 'caa'; const dots = (n: number, a: number, z: number) => Array.from({ length: n }, (_, i) => { const t = (i / n) * 6.283 + R() * 0.3, r = a + R() * (z - a); return [60 + Math.cos(t) * r, 45 + Math.sin(t) * r] as const; }); const inWall = k === 'lymph' ? dots(44, 19, 34) : k === 'gran' || k === 'abra' ? dots(22, 20, 36) : k === 'necro' ? dots(14, 20, 36) : []; const out = k === 'cuff' ? dots(46, 35, 42) : [];
  return <g><circle cx={60} cy={45} r={32} fill={k === 'necro' ? hsl(345, 80, 58) : am ? hsl(18, 70, 62) : hsl(345, 45, 78)} stroke={hsl(345, 40, 45)} strokeWidth={1.2} />{k === 'caa' && <circle cx={60} cy={45} r={25} fill="none" stroke="hsl(20 40% 95%)" strokeWidth={2.4} strokeDasharray="120 37" />}<circle cx={60} cy={45} r={17} fill="hsl(20 30% 97%)" stroke={hsl(345, 40, 45)} strokeWidth={1} />{[...inWall, ...out].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.9} fill={hsl(262, 55, 38)} />)}{(k === 'gran' || k === 'abra') && dots(4, 25, 27).map(([x, y], i) => <g key={`g${i}`}><circle cx={x} cy={y} r={6} fill={hsl(325, 55, 72)} stroke={hsl(262, 50, 40)} strokeWidth={0.8} />{[0, 1, 2, 3].map((j) => <circle key={j} cx={x + Math.cos(j * 1.57) * 3.4} cy={y + Math.sin(j * 1.57) * 3.4} r={1.2} fill={hsl(262, 55, 35)} />)}</g>)}{k === 'necro' && dots(12, 20, 32).map(([x, y], i) => <path key={`n${i}`} d={`M${x - 3} ${y}l6 2`} stroke={hsl(350, 90, 40)} strokeWidth={1.6} />)}</g>;
}

export const TOOLS_VS: Record<string, () => ReactElement> = {
  'infarct-clock': () => <ClockTool />,
  'date-the-infarct': () => <DateTool />,
  'territory-map': () => <TerrTool />,
  'core-penumbra': () => <FlowTool />,
  'bleed-place': () => <PlaceTool />,
  'iron-clock': () => <IronTool />,
  'sample-the-clot': () => <ClotTool />,
  'caa-grader': () => <CaaTool />,
  'vessel-wall-lab': () => <WallTool />,
  'sclerotic-index': () => <IndexTool />,
  'boston-dots': () => <BostonTool />,
  'malformation-id': () => <MalfTool />,
  'willis-map': () => <WillisTool />,
  'vasculitis-pattern': () => <VascTool />,
};
