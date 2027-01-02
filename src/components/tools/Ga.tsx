/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict, type Tone } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { Trend } from '@/components/care/Trend';
import { Crowd } from '@/components/care/Crowd';
import { Scope } from '@/components/micro/Scope';
import { Slide, type Hit } from '@/components/micro/Slide';
import { CnvPlot } from '@/components/micro/CnvPlot';
import { field, type Tissue } from '@/micro';
import type { Cell } from '@/micro/tissue';
import { astroGlass, edgeGlass, gliosisGlass, mixGlass, oligoGlass, palisadeAt } from '@/micro/recipes/ga';
import { pathOf } from '@/lib/plot';
import { focal, type Seg } from '@/lib/cnv';
import { rng } from '@/lib/skin';
import { useClock } from '@/lib/useClock';
import { cn } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import {
  AREA, FIELDS, GLASS, astroCase, courseCase, fish, gbmCase, gbmRule, genCase, genome, gradeAstro, gradeOligo, idhCase, lesion, lossCase, lossSegs, nextTest, oligoCase, oxygen, ratio, spacing, spread,
  type AstroIn, type Course, type GbmCode, type GbmIn, type Gen, type IdhIn, type Loss, type NextTest, type Nuc,
} from '@/lib/clinical/ga';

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
const Next = ({ onClick, children = 'Next slide' }: { onClick: () => void; children?: ReactNode }) => <Button variant="outline" onClick={onClick}><Shuffle className="h-4 w-4" /> {children}</Button>;
const Rows = ({ rows }: { rows: [string, string][] }) => <dl className="space-y-1 text-sm">{rows.map(([a, b]) => <div key={a} className="flex justify-between gap-3 border-b border-dashed pb-1"><dt className="shrink-0 text-muted-foreground">{a}</dt><dd className="text-right font-medium">{b}</dd></div>)}</dl>;
const Small = ({ children }: { children: ReactNode }) => <p className="text-xs text-muted-foreground">{children}</p>;

/* ───────────── mitosis counting over six glasses, shared by both graders ───────────── */
interface Look { mit: number; dead: number; cells: number; mvp: boolean; nec: boolean; atyp: number }
function useFields(id: string, look: Look, seed: number, make: (o: Look) => Tissue['make']) {
  const [at, setAt] = useState(0); const [got, setGot] = useState<Record<string, { i: number; x: number; y: number }>>({}); const [note, setNote] = useState('Zoom in and tap every mitosis you see.');
  const key = `${id}-${seed}-${look.mit}-${look.dead}-${Math.round(look.cells)}-${+look.mvp}${+look.nec}-${Math.round(look.atyp * 9)}`;
  const per = useMemo(() => ({ mit: spread(look.mit, seed), dead: spread(look.dead, seed + 50), home: seed % FIELDS }), [look.mit, look.dead, seed]);
  const o: Look = { ...look, mit: per.mit[at], dead: per.dead[at], mvp: look.mvp && (at === per.home || at === (per.home + 3) % FIELDS), nec: look.nec && at === (per.home + 1) % FIELDS }; const tissue = `${key}-${at}`; const mine = Object.entries(got).filter(([k]) => k.startsWith(key + '|'));
  const tap = (h: Hit) => { const c: Cell | undefined = h.cell; if (!c) { setNote('No nucleus there. Aim at the dark figure.'); return; } const k = `${key}|${at}|${c.x.toFixed(1)}|${c.y.toFixed(1)}`;
    if (got[k]) { setGot((g) => { const n = { ...g }; delete n[k]; return n; }); setNote('Taken off the list.'); } else if (c.state === 1 || c.state === 2) { setGot((g) => ({ ...g, [k]: { i: at, x: c.x, y: c.y } })); setNote(c.state === 1 ? 'Mitosis: a dark plate with fuzzy edges and no membrane.' : 'Mitosis: two plates moving apart.'); } else setNote(c.state === 3 ? 'That is a dying cell: smooth dark balls in a shrunken red body. Not counted.' : `That is a ${c.k.name} at rest: its nuclear outline is whole.`); };
  return { at, setAt, per, tissue, make: make(o), tap, note, count: mine.length, marks: mine.filter(([, v]) => v.i === at).map(([, v]) => ({ x: v.x, y: v.y, r: 11, hue: 150 })) };
}
function Glasses({ f, seed, title, stains, labels }: { f: ReturnType<typeof useFields>; seed: number; title: string; stains: string[]; labels: boolean }) {
  return (
    <Scope tissue={f.tissue} make={f.make} seed={seed * 10 + f.at} stains={stains} title={`${title}, field ${f.at + 1} of ${FIELDS}`} onPick={f.tap} marks={f.marks} labels={labels}>
      <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Field">{Array.from({ length: FIELDS }, (_, i) => <button key={i} type="button" aria-pressed={i === f.at} onClick={() => f.setAt(i)} className={cn('h-8 min-w-9 rounded-lg border px-2 text-xs font-medium', i === f.at ? 'border-primary bg-primary/15' : 'hover:bg-muted')}>{`F${i + 1}`}</button>)}<span className="ml-auto text-sm font-semibold tabular-nums">Counted: {f.count}</span></div>
      <p className="min-h-[2.5rem] text-sm" aria-live="polite">{f.note}</p>
    </Scope>
  );
}

/* ───────────── 1a. astrocytoma grader ───────────── */
const CDK: { v: '2' | '1' | '0'; l: string }[] = [{ v: '2', l: '2 copies' }, { v: '1', l: '1 copy' }, { v: '0', l: 'None' }];
function AstroGrader() {
  const [mode, setMode] = useState<'case' | 'build'>('case'); const q = useQuiz<'2' | '3' | '4'>(2); const [asked, setAsked] = useState(false);
  const [b, setB] = useState<AstroIn>({ mit: 2, mvp: false, nec: false, cdkn: 2, pdgfra: false, g3: false }); const cs = useMemo(() => astroCase(q.seed), [q.seed]); const quiz = mode === 'case';
  const o: AstroIn = quiz ? cs : b; const look: Look = quiz ? { ...cs } : { mit: b.mit, dead: 2, cells: 28 + Math.min(14, b.mit * 1.5) + (b.mvp || b.nec ? 6 : 0), mvp: b.mvp, nec: b.nec, atyp: Math.min(1, b.mit / 8) };
  const f = useFields('ga-ag', look, quiz ? q.seed : 7, astroGlass); const g = gradeAstro(o); const right = String(g.next) as '2' | '3' | '4'; const done = !quiz || !!q.guess;
  const why: string[] = [...(g.four.length ? [`Grade 4 by ${g.four.join(' and ')}. One is enough.`] : []), ...(o.pdgfra ? ['PDGFRA amplification: grade 4 in the 2026 proposal, not a WHO 2021 criterion.'] : []), ...(!g.four.length && o.g3 ? ['A grade 3 molecular change (for example CDK4 amplification or a PIK3 mutation) counts in the 2026 proposal.'] : []), `${o.mit} ${o.mit === 1 ? 'mitosis' : 'mitoses'} in 2.3 mm²: ${o.mit >= 3 ? 'at or above 3, the 2026 cut for grade 3' : o.mit === 2 ? 'grade 3 by the older habit (2 in a resection), grade 2 by the 2026 cut of 3' : 'within grade 2'}.`, ...(o.cdkn === 1 ? ['One CDKN2A/B copy is left: not a criterion.'] : []), ...(o.cdkn === 0 && g.slide < 4 ? ['The slide alone would have said grade ' + g.slide + '. This is why the test is always ordered.'] : [])];
  return (
    <Frame id="astro-grader" title="Grade this astrocytoma" sub="Generated IDH-mutant tumors. Count mitoses over six fields, look for necrosis and vessels, ask for CDKN2A/B, then grade." src={['ga-c12', 'ga-c5', 'ga-who21']}>
      <Segmented value={mode} options={[{ v: 'case', l: 'Unknown case' }, { v: 'build', l: 'Build a tumor' }]} onChange={(v) => setMode(v)} />
      <div className="mt-3 grid gap-4 md:grid-cols-[3fr_2fr]">
        <Glasses f={f} seed={quiz ? q.seed : 7} title="Astrocytoma, IDH-mutant" stains={['he', 'ki67', 'atrx']} labels={done} />
        <div className="min-w-0 space-y-3">
          {quiz ? <>
            <Rows rows={[['Patient', `${cs.age} years`], ['IDH1 R132H, ATRX', 'mutant, lost'], ['Area read', `${FIELDS} fields, ${AREA.toFixed(1)} mm²`], ['CDKN2A/B', asked || q.guess ? (cs.cdkn === 0 ? 'both copies lost' : cs.cdkn === 1 ? '1 copy' : '2 copies') : 'not asked for'], ['PDGFRA', asked || q.guess ? (cs.pdgfra ? 'amplified' : 'not amplified') : 'not asked for']]} />
            {!asked && !q.guess && <Button variant="soft" onClick={() => setAsked(true)}>Ask for the copy-number result</Button>}
            <Guess q={q} ask="Grade by the 2026 proposal" right={right} options={[{ v: '2', l: 'Grade 2' }, { v: '3', l: 'Grade 3' }, { v: '4', l: 'Grade 4' }]} />
          </> : <>
            <Slider label="Mitoses in six fields (2.3 mm²)" value={b.mit} min={0} max={14} onChange={(mit) => setB({ ...b, mit })} />
            <Toggle label="Microvascular proliferation" on={b.mvp} onChange={(mvp) => setB({ ...b, mvp })} /><Toggle label="Necrosis" on={b.nec} onChange={(nec) => setB({ ...b, nec })} />
            <Segmented label="CDKN2A/B copies left" value={String(b.cdkn) as '0' | '1' | '2'} options={CDK} onChange={(v) => setB({ ...b, cdkn: +v as 0 | 1 | 2 })} />
            <Toggle label="PDGFRA amplified" on={b.pdgfra} onChange={(pdgfra) => setB({ ...b, pdgfra })} /><Toggle label="Grade 3 molecular change" hint="CDK4, CDK6, CCND2, MYCN, RB1, PIK3, EGFR" on={b.g3} onChange={(g3) => setB({ ...b, g3 })} />
          </>}
        </div>
      </div>
      {done && <div className="mt-3 space-y-2">
        <svg viewBox="0 0 360 74" className="h-auto w-full max-w-xl" role="img" aria-label={`WHO 2021 grade ${g.who}, 2026 proposal grade ${g.next}`}><title>{`WHO 2021 grade ${g.who}, 2026 proposal grade ${g.next}`}</title>{([['WHO 2021', g.who, 8], ['2026 proposal', g.next, 42]] as [string, number, number][]).map(([l, n, y]) => <g key={l}><text x={4} y={y + 16} fontSize={11} fill="currentColor">{l}</text>{[2, 3, 4].map((k) => <g key={k}><rect x={88 + (k - 2) * 90} y={y} width={84} height={24} rx={6} fill={k === n ? hsl(k === 2 ? 150 : k === 3 ? 38 : 355, 62, 42) : 'currentColor'} fillOpacity={k === n ? 1 : 0.08} /><text x={130 + (k - 2) * 90} y={y + 16} textAnchor="middle" fontSize={11.5} fontWeight={k === n ? 700 : 400} fill={k === n ? 'hsl(0 0% 100%)' : 'currentColor'}>{`grade ${k}`}</text></g>)}</g>)}</svg>
        <Verdict tone={g.next === 4 ? 'stop' : g.next === 3 ? 'warn' : 'ok'} title={`Astrocytoma, IDH-mutant, grade ${g.next}${g.who !== g.next ? ` (WHO 2021 reading: ${g.who})` : ''}`}><ul className="list-disc space-y-0.5 pl-4">{why.map((w) => <li key={w}>{w}</li>)}{quiz && <li>You marked {f.count} of {o.mit}. Mitoses by field: {f.per.mit.join(', ')}.</li>}<li>Median survival in the cohorts behind the proposal: {g.next === 4 ? '4.1 to 5.9' : g.next === 3 ? '7.0 to 12.5' : '11.4 to 11.8'} years.</li></ul></Verdict>
        {quiz && <Next onClick={() => { q.next(); setAsked(false); f.setAt(0); }}>Next tumor</Next>}
      </div>}
      <Small>One glass is {GLASS.toFixed(2)} mm²; six make 2.3, close to the 2.4 mm² of 10 fields of 0.24.</Small>
    </Frame>
  );
}

/* ───────────── 1b. hunt the single cells ───────────── */
const FAR = { near: 90, mid: 44, far: 15 } as const;
function IdhHunt() {
  const [seed, setSeed] = useState(3); const [far, setFar] = useState<keyof typeof FAR>('mid'); const [pick, setPick] = useState<Cell[]>([]); const [shown, setShown] = useState(false); const [best, setBest] = useState<string[]>([]);
  const make = useMemo(() => edgeGlass(FAR[far]), [far]); const key = `ga-edge-${far}`; const fd = field(key, seed, make); const total = fd.cells.filter((c) => c.k.name === 'tumor astrocyte').length; const isT = (c: Cell) => c.k.name === 'tumor astrocyte'; const hit = pick.filter(isT).length; const reset = (s: number, d = far) => { setSeed(s); setFar(d); setPick([]); setShown(false); };
  return (
    <Frame id="idh-hunt" title="Hunt the single cells" sub="The edge of an astrocytoma looks almost like normal cortex. Mark 8 nuclei you suspect on H&E, then stain for IDH1 R132H." src={['ga-capper', 'ga-camelo', 'ga-scherer']}>
      <Segmented label="Distance from the main mass" value={far} options={[{ v: 'near', l: 'Close' }, { v: 'mid', l: 'At the rim' }, { v: 'far', l: 'Far out' }]} onChange={(d) => reset(seed, d)} />
      <div className="mt-3 grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope key={`${key}-${seed}`} tissue={key} make={make} seed={seed} stains={shown ? ['idh', 'he', 'gfap', 'neun'] : ['he']} start={{ x: 170, y: 120, w: 380 }} title="Infiltrating edge" labels={false} marks={pick.map((c, i) => ({ x: c.x, y: c.y, r: 11, hue: shown ? (isT(c) ? 150 : 0) : 215, label: shown ? (isT(c) ? 'tumor' : 'no') : `${i + 1}` }))} onPick={(h) => { const c = h.cell; if (shown || !c) return; setPick((p) => (p.includes(c) ? p.filter((x) => x !== c) : p.length < 8 ? [...p, c] : p)); }} />
        <div className="min-w-0 space-y-3">
          <div className="grid grid-cols-2 gap-2"><Stat label="Marked" value={`${pick.length} / 8`} /><Stat label="Right" value={shown ? `${hit} / ${pick.length}` : 'stain first'} tone={shown ? hsl(150) : undefined} /></div>
          {!shown ? <><p className="text-sm">Look for nuclei that are darker, longer and more angular than an oligodendrocyte (small, round, in a halo) or a resting astrocyte (oval, pale). Look beside neurons.</p><Button disabled={!pick.length} onClick={() => { setShown(true); setBest((v) => [`${far === 'near' ? 'close' : far === 'mid' ? 'rim' : 'far'} ${hit}/${pick.length}`, ...v].slice(0, 5)); }}>Stain with IDH1 R132H</Button></> : <>
            <Verdict tone={hit >= pick.length * 0.75 ? 'ok' : 'warn'} title={`${hit} of your ${pick.length} are tumor. The glass holds ${total}.`}>Brown cytoplasm and fine processes mark the mutant enzyme. {pick.length - hit > 0 ? `The others were: ${[...new Set(pick.filter((c) => !isT(c)).map((c) => c.k.name))].join(', ')}.` : 'No false alarms.'} Reactive astrocytes stay clear: 0 of 20 reactive samples stained in the first series.</Verdict>
            <p className="text-sm">{far === 'far' ? `Only ${total} tumor cells among ${fd.cells.length} nuclei. On H&E this is easily called normal, and that is why no margin of a diffuse glioma is free.` : 'Now try the far edge, where the same cells are much rarer.'}</p><Next onClick={() => reset(seed + 1)}>New edge</Next></>}
          {best.length > 0 && <Small>Your rounds: {best.join(' · ')}</Small>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1c. gliosis or glioma ───────────── */
type GG = 'gliosis' | 'glioma';
function GliosisOrGlioma() {
  const q = useQuiz<GG>(1); const [ruler, setRuler] = useState(false); const c = useMemo(() => { const R = rng(q.seed * 53 + 4); const kind: GG = R() < 0.5 ? 'gliosis' : 'glioma'; return { kind, per: 4 + R() * 1.8, cells: 15 + R() * 13, noIdh: kind === 'glioma' && R() < 0.25 }; }, [q.seed]);
  const make = useMemo(() => (c.kind === 'gliosis' ? gliosisGlass(c.per) : astroGlass({ mit: 0, cells: c.cells, mvp: false, nec: false, atyp: 0.3, noIdh: c.noIdh })), [c]); const key = `ga-gg-${q.seed}`; const fd = field(key, q.seed, make); const sp = useMemo(() => spacing(fd.cells.filter((x) => x.k.name.includes('astrocyte'))), [fd]); const bin = Array.from({ length: 12 }, (_, i) => sp.d.filter((d) => d >= i * 6 && (i === 11 || d < (i + 1) * 6)).length); const top = Math.max(1, ...bin); const open = !!q.guess;
  return (
    <Frame id="gliosis-or-glioma" title="Gliosis or glioma?" sub="A new small biopsy every time. Call it on H&E and GFAP. The other stains open after your answer." src={['ga-camelo', 'ga-capper', 'ga-reuss', 'ga-dewitt']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope key={key} tissue={key} make={make} seed={q.seed} stains={open ? ['he', 'gfap', 'idh', 'atrx', 'p53', 'ki67'] : ['he', 'gfap']} title="Small biopsy" labels={false} start={{ x: 170, y: 120, w: 380 }} />
        <div className="min-w-0 space-y-3">
          <Guess q={q} ask="What is it?" right={c.kind} options={[{ v: 'gliosis', l: 'Reactive gliosis' }, { v: 'glioma', l: 'Diffuse astrocytoma' }]} />
          {!ruler ? <Button variant="soft" onClick={() => setRuler(true)}>Measure the spacing</Button> : <div>
            <svg viewBox="0 0 360 132" className="h-auto w-full" role="img" aria-label="Distance from each astrocytic nucleus to its nearest neighbor"><title>Distance from each astrocytic nucleus to its nearest neighbor</title>{bin.map((n, i) => <rect key={i} x={30 + i * 26} y={100 - (n / top) * 80} width={22} height={(n / top) * 80} rx={2} fill={hsl(340, 60, 52)} />)}<path d="M28 100H346" stroke="currentColor" strokeOpacity={0.5} />{[0, 24, 48, 72].map((v) => <text key={v} x={30 + (v / 6) * 26} y={113} fontSize={10} textAnchor="middle" fill="currentColor">{v}</text>)}<text x={188} y={127} fontSize={10.5} textAnchor="middle" fill="currentColor">micrometers to the nearest astrocytic nucleus</text><text x={30} y={13} fontSize={10.5} fill="currentColor">{`average ${sp.mean.toFixed(0)}, spread ${Math.round(sp.cv * 100)}% of the average`}</text></svg>
            <Small>Gliosis: wide gaps, no cells touching. Glioma: many short distances, clusters and gaps.</Small></div>}
          {open && <><Verdict tone={q.guess === c.kind ? 'ok' : 'stop'} title={c.kind === 'gliosis' ? 'Reactive gliosis' : c.noIdh ? 'Astrocytoma, R132H stain negative' : 'Diffuse astrocytoma, IDH-mutant'}>{c.kind === 'gliosis' ? 'Astrocytes are big and pink, with long even processes, and keep their distance. Nuclei are oval and pale. ATRX kept, IDH negative, few p53.' : c.noIdh ? 'Crowded, angular nuclei with lost ATRX, yet R132H is silent. The mutation is another one: sequence IDH1 and IDH2. Check the vessel nuclei first, they must be ATRX positive.' : 'Nuclei are darker, angular and touch each other. The mutant enzyme stains the tumor cells only, and ATRX is lost in them but kept in vessels.'}</Verdict><Next onClick={() => { q.next(); setRuler(false); }} /></>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1d. the stain is negative ───────────── */
const PATHS: { v: NextTest; l: string }[] = [{ v: 'stop', l: 'Stop: IDH-wildtype' }, { v: 'seq', l: 'Sequence IDH1 and IDH2' }, { v: 'h3', l: 'H3 K27M first' }];
function IdhNegative() {
  const q = useQuiz<NextTest>(1); const [own, setOwn] = useState<IdhIn | null>(null); const p = own ?? idhCase(q.seed); const r = nextTest(p); const open = !!own || !!q.guess; const set = (x: Partial<IdhIn>) => setOwn({ ...p, ...x }); const X = { stop: 62, seq: 180, h3: 298 } as const;
  const gates: [string, boolean][] = [['over 55', p.age > 55], ['typical GBM', p.classic], ['no old glioma', !p.prior], ['ATRX kept', !p.atrxLost], ['not cerebellar', !p.below]];
  return (
    <Frame id="idh-negative-path" title="R132H is negative. Now what?" sub="The antibody sees one mutation. Decide who can stop there." src={['ga-c11', 'ga-dewitt', 'ga-c12', 'ga-idhtypes']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <svg viewBox="0 0 360 236" className="h-auto w-full" role="img" aria-label="Path after a negative stain"><title>Path after a negative stain</title>
            <rect x={110} y={6} width={140} height={28} rx={8} fill={hsl(215, 30, 45)} /><text x={180} y={24} textAnchor="middle" fontSize={12} fontWeight={700} fill="hsl(0 0% 100%)">R132H negative</text>
            <path d="M180 34V52" stroke="currentColor" strokeWidth={2} /><rect x={116} y={52} width={128} height={26} rx={8} fill="currentColor" fillOpacity={p.midline ? 0.22 : 0.08} /><text x={180} y={69} textAnchor="middle" fontSize={11.5} fill="currentColor">{p.midline ? 'midline: yes' : 'midline: no'}</text>
            {gates.map(([l, ok], i) => <g key={l} opacity={p.midline ? 0.35 : 1}><circle cx={32 + i * 67} cy={110} r={11} fill={ok ? hsl(150, 55, 38) : hsl(355, 65, 48)} /><text x={32 + i * 67} y={114.5} textAnchor="middle" fontSize={13} fontWeight={700} fill="hsl(0 0% 100%)">{ok ? '✓' : '×'}</text><text x={32 + i * 67} y={136} textAnchor="middle" fontSize={9.6} fill="currentColor">{l}</text></g>)}
            {PATHS.map((o) => { const on = open && r.go === o.v; return <g key={o.v}><path d={o.v === 'h3' ? 'M244 65H334Q346 65 346 77V176' : `M166 142Q166 160 ${X[o.v]} 176`} fill="none" stroke={on ? hsl(340, 65, 50) : 'currentColor'} strokeOpacity={on ? 1 : 0.2} strokeWidth={on ? 3 : 1.5} /><rect x={X[o.v] - 54} y={176} width={108} height={46} rx={8} fill={on ? hsl(340, 60, 42) : 'currentColor'} fillOpacity={on ? 1 : 0.07} /><text x={X[o.v]} y={195} textAnchor="middle" fontSize={11} fontWeight={700} fill={on ? 'hsl(0 0% 100%)' : 'currentColor'}>{o.v === 'stop' ? 'Stop' : o.v === 'seq' ? 'Sequence' : 'H3 K27M'}</text><text x={X[o.v]} y={210} textAnchor="middle" fontSize={10} fill={on ? 'hsl(0 0% 100%)' : 'currentColor'}>{o.v === 'stop' ? 'IDH-wildtype' : o.v === 'seq' ? 'IDH1 and IDH2' : 'then IDH'}</text></g>; })}
          </svg>
          {!own && <Guess q={q} ask={`Patient, ${p.age} years. Next step?`} right={r.go} options={PATHS} />}
          {open && <div className="mt-2 space-y-2"><Verdict tone={r.go === 'stop' ? 'ok' : 'warn'} title={PATHS.find((x) => x.v === r.go)?.l ?? ''}>{r.why}</Verdict><Next onClick={() => { setOwn(null); q.next(); }}>Random patient</Next></div>}
        </div>
        <div className="min-w-0 space-y-2">
          <Slider label="Age" value={p.age} min={16} max={85} unit=" years" onChange={(age) => set({ age })} />
          <Toggle label="Slide is a typical glioblastoma" on={p.classic} onChange={(classic) => set({ classic })} /><Toggle label="Midline (thalamus, brainstem, cord)" on={p.midline} onChange={(midline) => set({ midline })} /><Toggle label="Cerebellum or posterior fossa" on={p.below} onChange={(below) => set({ below })} /><Toggle label="Earlier lower-grade glioma" on={p.prior} onChange={(prior) => set({ prior })} /><Toggle label="ATRX lost in the tumor" on={p.atrxLost} onChange={(atrxLost) => set({ atrxLost })} />
          <Crowd n={100} title={p.below ? '100 IDH-mutant astrocytomas below the tentorium' : '100 diffuse gliomas with an IDH mutation'} groups={p.below ? [{ count: 20, label: 'R132H: the stain sees it', hue: 25 }, { count: 80, label: 'another change: stain negative', hue: 340 }] : [{ count: 96, label: 'IDH1 (mostly R132H)', hue: 25 }, { count: 4, label: 'IDH2: always stain negative', hue: 340 }]} />
        </div>
      </div>
      <Small>In one US laboratory 5.4% of sequenced cases had a change other than R132H. After a negative stain it was about 10 times likelier under 55 than above.</Small>
    </Frame>
  );
}

/* ───────────── 2a. 1p/19q ───────────── */
const RED = hsl(355, 80, 48), GREEN = hsl(140, 65, 34);
function Swap() {
  const c = useClock({ rate: 0.55, max: 4 }); const t = c.t; const open = Math.min(1, t), move = Math.min(1, Math.max(0, (t - 1) / 1.6)), gone = Math.min(1, Math.max(0, (t - 2.8) / 1.1)); const ease = move * move * (3 - 2 * move); const lift = Math.sin(ease * Math.PI) * 16; const K = 0.6, Y = 104; const gap = open * (1 - ease) * 6;
  const arm = (x: number, up: boolean, len: number, h: number, o = 1, dy = 0) => <rect x={x - 9} y={(up ? Y - len * K : Y) + dy} width={18} height={len * K} rx={7} fill={hsl(h, 65, up ? 62 : 42)} opacity={o} />;
  const A = 138, B = 250; const lost = 1 - gone * 0.92, drop = gone * 26; const say = t < 0.05 ? 'Two copies of chromosome 1 and two of 19. One of each will take part.' : t < 1 ? 'Both break at or beside the centromere.' : t < 2.6 ? 'The short arms change places: 19p joins 1q, and 1p joins 19q.' : t < 3.6 ? 'The 1p;19q product is lost when the cell divides.' : 'Left: one 1p, two 1q, two 19p, one 19q. That is the codeletion.';
  return (
    <div className="min-w-0 space-y-2">
      <svg viewBox="0 0 360 206" className="h-auto w-full" role="img" aria-label="The swap between chromosomes 1 and 19"><title>The swap between chromosomes 1 and 19</title>
        {arm(56, true, 123, 215)}{arm(56, false, 126, 215)}{arm(320, true, 26, 28)}{arm(320, false, 33, 28)}
        {arm(A, false, 126, 215)}{arm(B, false, 33, 28, lost, drop)}
        {arm(A + (B - A) * ease, true, 123, 215, lost, -gap - lift + drop)}{arm(B - (B - A) * ease, true, 26, 28, 1, -gap + lift * 0.2)}
        {[56, A, B, 320].map((x, i) => <circle key={x} cx={x} cy={Y + (i === 2 ? drop : 0)} r={4} fill="currentColor" opacity={i === 2 ? lost : 1} />)}
        <g fontSize={11} fill="currentColor" textAnchor="middle"><text x={56} y={198}>normal 1</text><text x={A} y={198}>{ease > 0.9 ? '1q;19p stays' : 'chromosome 1'}</text><text x={B} y={152 + drop} opacity={Math.max(0.35, lost)}>{ease > 0.9 ? (gone > 0.6 ? 'lost' : '1p;19q') : 'chromosome 19'}</text><text x={326} y={140}>normal 19</text><text x={22} y={70}>1p</text><text x={22} y={144}>1q</text></g>
        {gone > 0.6 && <path d={`M${B - 20} ${Y + drop - 40}L${B + 20} ${Y + drop + 10}M${B + 20} ${Y + drop - 40}L${B - 20} ${Y + drop + 10}`} stroke={hsl(355, 75, 50)} strokeWidth={3} />}
      </svg>
      <p className="min-h-[2.5rem] text-sm" aria-live="polite">{say}</p>
      <Slider label="Step through" value={+t.toFixed(1)} min={0} max={4} step={0.1} onChange={(v) => { c.setRunning(false); c.setT(v); }} />
      <div className="flex flex-wrap gap-2"><Button variant="soft" onClick={() => { if (t >= 4) c.setT(0); c.setRunning(!c.running); }}>{c.running ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> Play</>}</Button><Button variant="outline" onClick={c.reset}><RotateCcw className="h-4 w-4" /> Reset</Button></div>
    </div>
  );
}
const LOSS: { v: Loss; l: string }[] = [{ v: 'codel', l: 'Whole-arm codeletion' }, { v: 'partial', l: 'Partial losses only' }, { v: 'intact', l: 'No codeletion' }];
function OneNineteen() {
  const q = useQuiz<Loss>(1); const k = lossCase(q.seed); const [probe, setProbe] = useState<'1' | '19'>('1'); const [arr, setArr] = useState(false); const [sel, setSel] = useState<Record<string, number[]>>({}); const open = !!q.guess; const show = arr || open;
  const nuc = useMemo<Record<'1' | '19', Nuc[]>>(() => ({ '1': fish(k, q.seed * 2), '19': fish(k, q.seed * 2 + 1) }), [k, q.seed]); const list = nuc[probe]; const mine = sel[probe] ?? []; const cells = mine.map((i) => list[i]); const red = cells.reduce((a, b) => a + b.test, 0), gr = cells.reduce((a, b) => a + b.ctrl, 0); const segs = useMemo<Seg[]>(() => lossSegs(k), [k]);
  return (
    <Frame id="one-nineteen" title="1p/19q: how it is lost, how it is read" sub="Left: the event in the cell. Right: an unknown tumor, first by FISH dots, then by array." src={['ga-t119', 'ga-oligo', 'ga-c3']}>
      <div className="grid gap-5 md:grid-cols-2">
        <Swap />
        <div className="min-w-0 space-y-3">
          <Segmented label="Probe pair" value={probe} options={[{ v: '1', l: '1p36 red, 1q green' }, { v: '19', l: '19q13 red, 19p green' }]} onChange={setProbe} />
          <svg viewBox="0 0 360 212" className="h-auto w-full rounded-lg" role="group" aria-label="FISH nuclei, tap to count"><title>FISH nuclei, tap to count</title><rect x={0} y={0} width={360} height={212} rx={8} fill={hsl(225, 35, 12)} />
            {list.map((n, i) => <g key={i} role="button" tabIndex={0} aria-pressed={mine.includes(i)} aria-label={`nucleus ${i + 1}: ${n.test} red, ${n.ctrl} green`} className="cursor-pointer" onClick={() => setSel((s) => ({ ...s, [probe]: mine.includes(i) ? mine.filter((x) => x !== i) : [...mine, i] }))} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel((s) => ({ ...s, [probe]: mine.includes(i) ? mine.filter((x) => x !== i) : [...mine, i] })); } }}><circle cx={n.x} cy={n.y} r={n.r} fill={hsl(222, 75, 42)} fillOpacity={0.75} stroke={mine.includes(i) ? 'hsl(50 95% 60%)' : 'none'} strokeWidth={2.5} />{n.dots.map((d, j) => <circle key={j} cx={d.x} cy={d.y} r={2.7} fill={d.red ? 'hsl(355 95% 62%)' : 'hsl(130 85% 58%)'} />)}</g>)}
          </svg>
          <div className="grid grid-cols-3 gap-2"><Stat label="Red counted" value={red} tone={RED} /><Stat label="Green counted" value={gr} tone={GREEN} /><Stat label="Red to green" value={gr ? (red / gr).toFixed(2) : 'tap nuclei'} /></div>
          <div className="flex flex-wrap gap-2"><Button variant="soft" onClick={() => setSel((s) => ({ ...s, [probe]: list.map((_, i) => i) }))}>Count all 24</Button>{!show && <Button variant="outline" onClick={() => setArr(true)}>Order the array</Button>}</div>
          <Guess q={q} ask="Your call" right={k} options={LOSS} />
        </div>
      </div>
      {show && <div className="mt-3"><CnvPlot segs={segs} purity={0.8} seed={q.seed} genes={k === 'partial' ? ['EGFR', 'PTEN'] : []} title="Copy-number array of the same tumor" /><Small>Look at chromosomes 1 and 19: does the loss reach the dashed centromere line?</Small></div>}
      {open && <div className="mt-2 space-y-2"><Verdict tone={q.guess === k ? 'ok' : 'stop'} title={k === 'codel' ? 'Whole 1p and whole 19q are lost' : k === 'partial' ? 'FISH looks deleted, the array shows only pieces' : 'Both arms are there'}>{`Red to green over all nuclei: ${ratio(nuc['1']).toFixed(2)} on chromosome 1, ${ratio(nuc['19']).toFixed(2)} on 19. `}{k === 'codel' ? 'The loss runs from centromere to tip on both. With an IDH mutation this is an oligodendroglioma.' : k === 'partial' ? 'The FISH probes sit at the tips and cannot tell a small loss from a large one. Extra 7, missing 10 and the EGFR peak say glioblastoma. Check IDH: it will be wildtype.' : 'A ratio near 1, a little lower or higher because sections cut dots away. An IDH-mutant tumor like this is an astrocytoma.'} {!arr && k === 'partial' && 'FISH alone could not have answered this. Order the array first.'}</Verdict><Next onClick={() => { q.next(); setArr(false); setSel({}); }}>Next tumor</Next></div>}
      <Small>FISH cut-offs are set by each laboratory. Dots and arrays here are simulated.</Small>
    </Frame>
  );
}

/* ───────────── 2b. oligodendroglioma grader ───────────── */
function OligoGrader() {
  const q = useQuiz<'2' | '3' | '4'>(1); const cs = useMemo(() => oligoCase(q.seed), [q.seed]); const f = useFields('ga-og', cs, q.seed, oligoGlass); const g = gradeOligo(cs); const open = !!q.guess; const X = (m: number) => 20 + Math.min(14, m) * 23;
  return (
    <Frame id="oligo-grader" title="Grade this oligodendroglioma" sub="Both markers are proven. Six fields to read: mitoses, vessels, necrosis." src={['ga-c12', 'ga-who21', 'ga-pola']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Glasses f={f} seed={q.seed} title="Oligodendroglioma" stains={['he', 'ki67', 'gfap']} labels={open} />
        <div className="min-w-0 space-y-3">
          <Rows rows={[['Patient', `${cs.age} years`], ['IDH1 R132H', 'mutant'], ['1p/19q', 'whole arms lost'], ['CDKN2A/B', '2 copies'], ['Area', `${AREA.toFixed(1)} mm²`]]} />
          <Guess q={q} ask="Grade?" right={String(g.grade) as '2' | '3'} options={[{ v: '2', l: 'Grade 2' }, { v: '3', l: 'Grade 3' }, { v: '4', l: 'Grade 4' }]} />
          <svg viewBox="0 0 360 66" className="h-auto w-full" role="img" aria-label="Mitoses against the practical cut of 6"><title>Mitoses against the practical cut of 6</title><rect x={20} y={22} width={126} height={14} rx={4} fill={hsl(150, 55, 42)} fillOpacity={0.75} /><rect x={148} y={22} width={194} height={14} rx={4} fill={hsl(20, 75, 48)} fillOpacity={0.75} /><text x={84} y={54} fontSize={10.5} textAnchor="middle" fill="currentColor">under 6: grade 2</text><text x={246} y={54} fontSize={10.5} textAnchor="middle" fill="currentColor">6 or more: grade 3</text><path d={`M${X(f.count)} 18l-6 -9h12z`} fill="currentColor" /><text x={Math.min(290, X(f.count) + 10)} y={13} fontSize={11} fill="currentColor">{`you: ${f.count}`}</text>{open && <path d={`M${X(cs.mit)} 40l-6 9h12z`} fill={hsl(340, 70, 50)} />}</svg>
          {open && <><Verdict tone={q.guess === String(g.grade) ? 'ok' : 'stop'} title={`Grade ${g.grade}: ${g.why.length ? g.why.join(', ') : `${cs.mit} mitoses, no proliferating vessels, no necrosis`}`}>{q.guess === '4' ? 'There is no grade 4 for this tumor, whatever the slide shows. ' : ''}{`You marked ${f.count} of ${cs.mit}. By field: ${f.per.mit.join(', ')}. `}{g.grade === 3 ? 'Median survival in the grade 3 cohorts was 9.8 to 14.2 years.' : 'Median survival in the grade 2 cohorts was 15.6 years or not yet reached.'}</Verdict><Next onClick={() => { q.next(); f.setAt(0); }}>Next tumor</Next></>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── line-ups with a stain budget ───────────── */
interface Suspect { v: string; tissue: string; l: string; why: string; next: ReactNode }
function LineUp({ id, title, sub, src, set, stains, table, seed0 = 1 }: { id: string; title: string; sub: string; src: string[]; set: Suspect[]; stains: [string, string][]; table: [string, string[]][]; seed0?: number }) {
  const q = useQuiz<string>(seed0); const [got, setGot] = useState<string[]>([]); const [now, setNow] = useState('he'); const s = set[Math.min(set.length - 1, Math.floor(rng(q.seed * 61 + seed0 * 7)() * set.length))]; const open = !!q.guess;
  return (
    <Frame id={id} title={title} sub={sub} src={src}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope key={q.seed} tissue={s.tissue} seed={q.seed + 1} stains={['he', ...(open ? stains.map((x) => x[0]) : got)]} stain={now} onStain={setNow} title="Unknown tumor" labels={open} start={{ x: 170, y: 120, w: 380 }} />
        <div className="min-w-0 space-y-3">
          <div><p className="mb-1 text-sm font-medium">Order a stain ({got.length} of {stains.length} used)</p><div className="flex flex-wrap gap-1.5">{stains.map(([k, l]) => <Chip key={k} on={got.includes(k)} onClick={() => { if (!got.includes(k)) setGot([...got, k]); setNow(k); }}>{l}</Chip>)}</div></div>
          <Guess q={q} ask="Name it" right={s.v} options={set.map((x) => ({ v: x.v, l: x.l }))} />
          {open && <><Verdict tone={q.guess === s.v ? 'ok' : 'stop'} title={`${s.l}${q.guess === s.v ? `, solved with ${got.length} ${got.length === 1 ? 'stain' : 'stains'}` : ''}`}>{s.why} {s.next}</Verdict><Next onClick={() => { q.next(); setGot([]); setNow('he'); }} /></>}
        </div>
      </div>
      {open && <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[30rem] text-left text-xs"><thead><tr className="border-b"><th className="py-1 pr-2 font-medium">Tumor</th>{stains.map(([k, l]) => <th key={k} className="px-2 py-1 font-medium">{l}</th>)}</tr></thead><tbody>{table.map(([n, r]) => <tr key={n} className={cn('border-b border-dashed', n === s.l && 'bg-primary/10 font-semibold')}><td className="py-1 pr-2">{n}</td>{r.map((x, i) => <td key={i} className="px-2 py-1">{x}</td>)}</tr>)}</tbody></table></div>}
    </Frame>
  );
}
const EGGS: Suspect[] = [
  { v: 'oligo', tissue: 'oligo', l: 'Oligodendroglioma', why: 'OLIG2 in every nucleus and IDH1 R132H in the cytoplasm. Chicken-wire vessels and calcium fit, and prove nothing.', next: 'Next: whole-arm 1p/19q.' },
  { v: 'neuro', tissue: 'ga-neurocytoma', l: 'Central neurocytoma', why: 'The cells and the cell-free islands are synaptophysin positive, OLIG2 is negative. It sits in a lateral ventricle near the foramen of Monro.', next: <Go id="neurocytoma">Neurocytoma</Go> },
  { v: 'dnt', tissue: 'ga-dnt', l: 'DNT', why: 'Columns of small cells along axon bundles and neurons floating in mucin. OLIG2 positive, IDH negative. A cortical tumor of children and young adults with long epilepsy.', next: <Go id="dnt">DNT</Go> },
  { v: 'epen', tissue: 'ga-clear-ependymoma', l: 'Clear cell ependymoma', why: 'Dots of EMA beside the nuclei, hardly any OLIG2, and cell-free cuffs round some vessels. The border to brain is sharp.', next: <Go id="ependymoma">Ependymoma</Go> },
  { v: 'small', tissue: 'gbm-small', l: 'Small cell glioblastoma', why: 'Small, even, OVAL nuclei, far more crowded, with many mitoses and a high Ki-67. IDH negative. Of 71 such tumors none was codeleted and 69% had EGFR amplification.', next: <Go id="glioblastoma">Glioblastoma</Go> },
];
const FriedEggs = () => <LineUp id="fried-egg-lineup" title="Five fried eggs, one oligodendroglioma" sub="Haloes do not make the diagnosis. Solve each with as few stains as you can." src={['ga-oligo', 'ga-small']} set={EGGS} seed0={2} stains={[['olig2', 'OLIG2'], ['syn', 'Synaptophysin'], ['idh', 'IDH1 R132H'], ['ema', 'EMA'], ['ki67', 'Ki-67']]} table={[['Oligodendroglioma', ['nearly all', 'background', 'positive', 'negative', 'low']], ['Central neurocytoma', ['negative', 'cells', 'negative', 'negative', 'low']], ['DNT', ['positive', 'background', 'negative', 'negative', 'very low']], ['Clear cell ependymoma', ['sparse', 'negative', 'negative', 'dots', 'variable']], ['Small cell glioblastoma', ['positive', 'background', 'negative', 'negative', 'high']]]} />;
const SUBS: Suspect[] = [
  { v: 'giant', tissue: 'gbm-giant', l: 'Giant cell', why: 'Huge cells with many uneven nuclei, strong p53, some reticulin. In one series 5 of 11 were IDH1 R132H positive and are now called astrocytoma: always test IDH.', next: 'In the young also stain mismatch repair proteins.' },
  { v: 'sarc', tissue: 'gliosarcoma', l: 'Gliosarcoma', why: 'Two tissues from one clone. Reticulin wraps each spindle cell and stays out of the glial islands, GFAP does the opposite.', next: 'EGFR amplification is uncommon here (about 8%).' },
  { v: 'epi', tissue: 'gbm-epithelioid', l: 'Epithelioid', why: 'Round cells, sharp borders, large nucleoli. BRAF V600E in more than half. Weigh melanoma, carcinoma, AT/RT (INI1 lost) and xanthoastrocytoma.', next: <Go id="pxa">Xanthoastrocytoma</Go> },
  { v: 'small', tissue: 'gbm-small', l: 'Small cell pattern', why: 'Small, even, oval, bland nuclei with many mitoses. OLIG2 positive, high Ki-67. A pattern with EGFR amplification in 69%, not an official subtype.', next: 'Exclude oligodendroglioma by IDH and 1p/19q.' },
  { v: 'classic', tissue: 'gbm', l: 'Classic', why: 'Uneven angular nuclei, palisading necrosis and tufts of vessels.', next: 'Any one of these two is enough in an IDH- and H3-wildtype tumor of an adult.' },
];
const GbmSubtypes = () => <LineUp id="gbm-subtypes" title="Which glioblastoma is this?" sub="Generated slides of five faces. Order only the stains you need." src={['ga-gsarc', 'ga-giant', 'ga-epi', 'ga-epi2', 'ga-small']} set={SUBS} seed0={1} stains={[['retic', 'Reticulin'], ['gfap', 'GFAP'], ['braf', 'BRAF V600E'], ['p53', 'p53'], ['ki67', 'Ki-67']]} table={[['Giant cell', ['patchy net', 'positive', 'negative', 'strong', 'high']], ['Gliosarcoma', ['sarcoma part', 'glial part', 'negative', 'both parts', 'high']], ['Epithelioid', ['vessels only', 'focal', 'over half positive', 'variable', 'high']], ['Small cell pattern', ['vessels only', 'weak, patchy', 'negative', 'low', 'very high']], ['Classic', ['vessels only', 'patchy', 'negative', 'variable', 'high']]]} />;

/* ───────────── 3a. how a palisade is made ───────────── */
const STEPS = 20; const TOLD: [number, string, string][] = [[0, 'Fed tissue', 'The vessel is open. Tumor cells lie evenly round it.'], [2, 'The vessel clots', 'PTEN loss and low oxygen raise tissue factor, and the small vessel plugs. Over half of 234 palisades had a damaged or clotted vessel in the center.'], [4, 'Cells leave', 'Oxygen falls. Cells switch on HIF-1 and crawl outward. They divide 5 to 50% less than their neighbors.'], [8, 'The fence forms', 'The moving front piles up. The center, left behind, begins to die. Dying cells are 6 to 20 times as common in the fence.'], [12, 'New vessels', 'The starved front sends out VEGF and IL-8. Vessels pile up in tufts further out.'], [17, 'Palisading necrosis', 'Dead center, dark fence, tufts at the edge: the slide everybody knows. The next clot starts the next ring.']];
function PalisadeMaker() {
  const c = useClock({ rate: 1.5, max: STEPS }); const n = Math.round(c.t); const s = n / STEPS; const make = useMemo(() => palisadeAt(s), [s]); const say = [...TOLD].reverse().find((x) => n >= x[0]) ?? TOLD[0]; const [stain, setStain] = useState('he'); const pts = Array.from({ length: 51 }, (_, i) => [i * 5, oxygen(i * 5, s)] as [number, number]); const half = s > 0.3 ? 6 + 44 * Math.min(1, (s - 0.3) / 0.7) : 0;
  return (
    <Frame id="palisade-maker" title="Make a palisade" sub="A teaching model of one vessel in a glioblastoma. Run the clock, or drag it." src={['ga-palis', 'ga-rong']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope tissue={`ga-pal-${n}`} make={make} seed={5} stains={['he', 'ki67', 'cd34']} stain={stain} onStain={setStain} title={`Glioblastoma, step ${n} of ${STEPS}`} />
        <div className="min-w-0 space-y-3">
          <Slider label="Step" value={n} min={0} max={STEPS} onChange={(v) => { c.setRunning(false); c.setT(v); }} />
          <div className="flex flex-wrap gap-2"><Button variant="soft" onClick={() => { if (c.t >= STEPS) c.setT(0); c.setRunning(!c.running); }}>{c.running ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> Run</>}</Button><Button variant="outline" onClick={c.reset}><RotateCcw className="h-4 w-4" /> Reset</Button></div>
          <Verdict tone={n < 2 ? 'ok' : n < 12 ? 'warn' : 'stop'} title={say[1]}>{say[2]}</Verdict>
          <Plot h={170} x={[0, 250]} y={[0, 110]} xTicks={[0, 50, 100, 150, 200, 250]} yTicks={[0, 50, 100]} xLabel="micrometers from the vessel" yLabel="oxygen, % of normal" title={`Oxygen at step ${n}`}>{(sx, sy) => <>{half > 0 && <rect x={sx(0)} y={sy(110)} width={sx(half) - sx(0)} height={sy(0) - sy(110)} fill={hsl(350, 55, 55)} fillOpacity={0.25} />}{s > 0.3 && <rect x={sx(half)} y={sy(110)} width={sx(half + 28) - sx(half)} height={sy(0) - sy(110)} fill={hsl(262, 50, 50)} fillOpacity={0.3} />}<path d={pathOf(pts, sx, sy)} fill="none" stroke={hsl(200, 80, 45)} strokeWidth={2.6} />{s > 0.45 && <text x={sx(half + 34)} y={sy(98)} fontSize={10} fill="currentColor">pink: dead, violet: fence</text>}</>}</Plot>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3b. any one of five ───────────── */
const LAMPS: { k: 'mvp' | 'nec' | 'tert' | 'egfr' | 'c710'; l: string; s: string }[] = [{ k: 'mvp', l: 'MVP', s: 'slide' }, { k: 'nec', l: 'Necrosis', s: 'slide' }, { k: 'tert', l: 'TERT', s: 'promoter' }, { k: 'egfr', l: 'EGFR', s: 'amplified' }, { k: 'c710', l: '+7/-10', s: 'whole' }];
const PLAIN: GbmIn = { age: 62, idh: false, h3: false, pxa: false, mvp: false, nec: false, tert: false, egfr: false, c710: false };
const CODE: { v: GbmCode; l: string }[] = [{ v: 'gbm', l: 'Glioblastoma, grade 4' }, { v: 'hold', l: 'Hold: NEC or profile' }, { v: 'other', l: 'Another tumor' }];
function GbmRule() {
  const q = useQuiz<GbmCode>(3); const [own, setOwn] = useState<GbmIn | null>({ ...PLAIN, egfr: true }); const p = own ?? gbmCase(q.seed); const r = gbmRule(p); const open = !!own || !!q.guess; const set = (x: Partial<GbmIn>) => setOwn({ ...p, ...x });
  return (
    <Frame id="gbm-rule" title="Any one of five" sub="Tap the lamps. Each finding, its doors and its traps." src={['ga-who21', 'ga-c11', 'ga-stichel', 'ga-c3']}>
      <Presets label="Patient:" items={[{ l: 'Bland, EGFR, 62', v: { ...PLAIN, egfr: true } }, { l: 'Bland, TERT only', v: { ...PLAIN, age: 55, tert: true } }, { l: '+7/-10 at 27', v: { ...PLAIN, age: 27, c710: true } }, { l: 'Necrosis, IDH mutant', v: { ...PLAIN, age: 36, nec: true, mvp: true, idh: true } }, { l: 'Child, palisades', v: { ...PLAIN, age: 11, nec: true, mvp: true } }]} onPick={(v) => setOwn(v)} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <svg viewBox="0 0 360 190" className="h-auto w-full" role="group" aria-label="Five findings"><title>Five findings</title>
            {LAMPS.map((l, i) => { const on = p[l.k]; const x = 38 + i * 71; return <g key={l.k} role="switch" aria-checked={on} aria-label={`${l.l} ${l.s}`} tabIndex={0} className="cursor-pointer" onClick={() => set({ [l.k]: !on })} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set({ [l.k]: !on }); } }}><path d={`M${x} 64V${110}Q${x} 128 180 134`} fill="none" stroke={on ? hsl(355, 75, 50) : 'currentColor'} strokeOpacity={on ? 1 : 0.18} strokeWidth={on ? 3 : 1.5} /><circle cx={x} cy={38} r={25} fill={on ? hsl(355, 75, 50) : 'currentColor'} fillOpacity={on ? 1 : 0.08} stroke="currentColor" strokeOpacity={0.35} /><text x={x} y={42} textAnchor="middle" fontSize={i === 1 ? 10 : 11.5} fontWeight={700} fill={on ? 'hsl(0 0% 100%)' : 'currentColor'}>{l.l}</text><text x={x} y={80} textAnchor="middle" fontSize={10} fill="currentColor" stroke="hsl(var(--card))" strokeWidth={4} paintOrder="stroke">{on ? 'present' : l.s}</text></g>; })}
            <rect x={60} y={134} width={240} height={48} rx={10} fill={!open ? 'currentColor' : r.now === 'gbm' ? hsl(355, 65, 42) : r.now === 'hold' ? hsl(35, 80, 36) : hsl(215, 45, 42)} fillOpacity={open ? 1 : 0.1} /><text x={180} y={155} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={open ? 'hsl(0 0% 100%)' : 'currentColor'}>{open ? CODE.find((x) => x.v === r.now)?.l : 'Your call?'}</text><text x={180} y={171} textAnchor="middle" fontSize={10.5} fill={open ? 'hsl(0 0% 100%)' : 'currentColor'}>{open ? (r.who !== r.now ? 'WHO 2021 alone: glioblastoma' : 'WHO 2021 and the 2025 update agree') : `${r.n} of 5 findings`}</text>
          </svg>
          {!own && <Guess q={q} ask={`Age ${p.age}, IDH ${p.idh ? 'mutant' : 'wildtype'}, H3 ${p.h3 ? 'mutant' : 'wildtype'}${p.pxa ? ', sharp edge, BRAF V600E' : ''}`} right={r.now} options={CODE} />}
          {open && <div className="mt-2"><Verdict tone={r.now === 'gbm' ? 'stop' : r.now === 'hold' ? 'warn' : 'info'} title={r.title}><ul className="list-disc space-y-0.5 pl-4">{r.why.map((w) => <li key={w}>{w}</li>)}</ul></Verdict></div>}
          <div className="mt-2"><Next onClick={() => { setOwn(null); q.next(); }}>Quiz me: new patient</Next></div>
        </div>
        <div className="min-w-0 space-y-2">
          <Slider label="Age" value={p.age} min={3} max={85} unit=" years" onChange={(age) => set({ age })} hint={p.age < 18 ? 'child: pediatric types' : p.age < 40 ? 'under 40: EGFR and +7/-10 do not stand alone' : 'adult'} />
          <Toggle label="IDH1 or IDH2 mutant" on={p.idh} onChange={(idh) => set({ idh })} /><Toggle label="Histone H3 mutant (K27 or G34)" on={p.h3} onChange={(h3) => set({ h3 })} /><Toggle label="Sharp edge and BRAF V600E" on={p.pxa} onChange={(pxa) => set({ pxa })} />
          <Small>NEC: fully tested, fits no entity. NOS: a needed test is missing.</Small>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3c. read the genome ───────────── */
const GENS: { v: Gen; l: string }[] = [{ v: 'gbm', l: 'Glioblastoma' }, { v: 'oligo', l: 'Oligodendroglioma' }, { v: 'astro2', l: 'Astrocytoma, grade 2 or 3' }, { v: 'astro4', l: 'Astrocytoma, grade 4' }, { v: 'pxa', l: 'Xanthoastrocytoma' }];
const GWHY: Record<Gen, string> = { gbm: 'Chromosome 7 up, chromosome 10 down. A narrow tall peak at EGFR, if present, is amplification. CDKN2A is often a deep notch.', oligo: 'The whole of 1p and the whole of 19q sit one step down, each up to the centromere. Little else.', astro2: 'A few arm-level steps (often 7q or 8q up) and no deep notch at CDKN2A. IDH, ATRX and p53 tell the rest.', astro4: 'A deep notch at CDKN2A: both copies gone. With an IDH mutation that is grade 4. A PDGFRA peak on chromosome 4 is the 2026 addition. 19q loss WITHOUT 1p loss fits astrocytoma.', pxa: 'A quiet genome with one deep notch at CDKN2A. With BRAF V600E think of pleomorphic xanthoastrocytoma. Chromosome 7 gain alone is not +7/-10.' };
function GbmGenome() {
  const [mode, setMode] = useState<'build' | 'quiz'>('build'); const q = useQuiz<Gen>(1); const [on, setOn] = useState({ c7: true, c10: true, egfr: true, cdkn: true, pdgfra: false }); const [pur, setPur] = useState(75); const [focus, setFocus] = useState<string | undefined>(undefined); const k = genCase(q.seed);
  const made = useMemo<Seg[]>(() => [...(on.c7 ? [{ chr: '7', copies: 3 }] : []), ...(on.c10 ? [{ chr: '10', copies: 1 }] : []), ...(on.egfr ? [focal('EGFR', 35)] : []), ...(on.cdkn ? [focal('CDKN2A', 0)] : []), ...(on.pdgfra ? [focal('PDGFRA', 20)] : [])], [on]); const g = useMemo(() => genome(k, q.seed), [k, q.seed]); const quiz = mode === 'quiz'; const open = !quiz || !!q.guess;
  const counts = [on.egfr && 'EGFR amplification', on.c7 && on.c10 && '+7/-10'].filter(Boolean) as string[];
  return (
    <Frame id="gbm-genome" title="Read the genome" sub="Each dot is a stretch of DNA. Build a glioblastoma, then read unknown gliomas. Tap a chromosome to enlarge it." src={['ga-stichel', 'ga-c3', 'ga-c12', 'ga-t119']}>
      <Segmented value={mode} options={[{ v: 'build', l: 'Build' }, { v: 'quiz', l: 'Unknown glioma' }]} onChange={(v) => { setMode(v); setFocus(undefined); }} />
      <div className="mt-3"><CnvPlot segs={quiz ? g.segs : made} purity={quiz ? g.purity : pur / 100} seed={quiz ? q.seed : 4} genes={open ? ['EGFR', 'CDKN2A', 'PTEN', 'PDGFRA'] : ['CDKN2A']} focus={focus} onPick={(c) => setFocus((f) => (f ? undefined : c))} lines={open} title="Copy-number profile" />{focus && <Button variant="outline" onClick={() => setFocus(undefined)}>Whole genome</Button>}</div>
      {quiz ? <div className="mt-3 space-y-2"><Guess q={q} ask="Which tumor fits?" right={k} options={GENS} />{open && <><Verdict tone={q.guess === k ? 'ok' : 'stop'} title={GENS.find((x) => x.v === k)?.l ?? ''}>{GWHY[k]}</Verdict><Next onClick={() => { q.next(); setFocus(undefined); }}>Next genome</Next></>}</div> : <div className="mt-3 grid gap-3 md:grid-cols-2">
        <div className="flex flex-wrap content-start gap-1.5">{([['c7', 'Extra chromosome 7'], ['c10', 'Missing chromosome 10'], ['egfr', 'EGFR amplified'], ['cdkn', 'CDKN2A/B gone'], ['pdgfra', 'PDGFRA amplified']] as const).map(([x, l]) => <Chip key={x} on={on[x]} onClick={() => setOn((o) => ({ ...o, [x]: !o[x] }))}>{l}</Chip>)}<div className="w-full"><Slider label="Tumor share of the sample" value={pur} min={10} max={95} step={5} unit="%" onChange={setPur} hint={pur < 30 ? 'Steps of one copy drown in normal DNA. Only the peak survives.' : 'Steps are clear.'} /></div></div>
        <Verdict tone={counts.length ? 'stop' : 'info'} title={counts.length ? `Counts for glioblastoma: ${counts.join(' and ')}` : 'Nothing here defines glioblastoma'}>{on.c7 && !on.egfr ? 'Three copies of EGFR come free with an extra chromosome 7. That is not amplification. ' : ''}{on.c7 !== on.c10 ? 'Only the pair counts: 7 up AND 10 down. ' : ''}{on.cdkn ? 'CDKN2A/B loss grades an IDH-mutant astrocytoma. In an IDH-wildtype tumor it defines nothing. ' : ''}{on.pdgfra ? 'PDGFRA is not one of the five findings. ' : ''}{counts.length ? 'Valid for an adult over 40 with an IDH- and H3-wildtype diffuse glioma.' : ''}</Verdict></div>}
      <Small>Simulated profiles with realistic noise.</Small>
    </Frame>
  );
}

/* ───────────── 4a. which necrosis ───────────── */
type Nec = 'radio' | 'tumor' | 'both';
const NWHY: Record<Nec, [string, string]> = { radio: ['Radiation necrosis', 'Bland, map-like dead tissue without a fence. Vessel walls are glassy or soaked with fibrin, some are clotted, some wide and thin. Foamy macrophages, calcium, and scattered large smudged cells without mitoses.'], tumor: ['Tumor necrosis', 'A winding dead zone with crowded nuclei lined up round it, mitoses, and vessels with piled-up plump cells. Ki-67 lights up the viable part.'], both: ['Both in one glass', 'One part is bland necrosis and scar, the other is crowded dividing tumor. This is the commonest finding at a second operation. Report both, with shares.'] };
function NecrosisDuel() {
  const q = useQuiz<Nec>(1); const c = useMemo(() => { const R = rng(q.seed * 71 + 8); const u = R(); return { k: (u < 0.37 ? 'radio' : u < 0.7 ? 'tumor' : 'both') as Nec, share: 0.25 + R() * 0.35 }; }, [q.seed]); const make = useMemo(() => (c.k === 'both' ? mixGlass(c.share) : undefined), [c]); const open = !!q.guess;
  return (
    <Frame id="necrosis-duel" title="Which necrosis?" sub="Second operation after radiotherapy and temozolomide. A new slide every time." src={['ga-capcase', 'ga-pathout', 'ga-agree', 'ga-reop']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope key={q.seed} tissue={c.k === 'both' ? `ga-nd-${q.seed}` : c.k === 'radio' ? 'radio-necrosis' : 'gbm'} make={make} seed={q.seed + 2} stains={open ? ['he', 'ki67', 'cd68', 'trichrome', 'gfap'] : ['he']} title="Second operation" labels={open} />
        <div className="min-w-0 space-y-3">
          <Guess q={q} ask="What does the glass show?" right={c.k} options={[{ v: 'radio', l: 'Treatment effect only' }, { v: 'tumor', l: 'Active tumor' }, { v: 'both', l: 'Both' }]} />
          {!open && <ul className="list-disc space-y-1 pl-4 text-sm text-muted-foreground"><li>Is there a fence of nuclei round the dead zone?</li><li>Are vessel walls plump with cells, or glassy and dead?</li><li>Any mitoses? Zoom in.</li></ul>}
          {open && <><Verdict tone={q.guess === c.k ? 'ok' : 'stop'} title={NWHY[c.k][0]}>{NWHY[c.k][1]}</Verdict><Small>If you were unsure: 48 pathologists reading 13 such cases reached a kappa of 0.228. In 146 reoperations some treatment effect was present in 55%, and alone in about 5%.</Small><Next onClick={q.next} /></>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 4b. share of active tumor ───────────── */
function MixedReport() {
  const [seed, setSeed] = useState(4); const [est, setEst] = useState(50); const [done, setDone] = useState(false); const [log, setLog] = useState<number[]>([]); const [stain, setStain] = useState('he'); const share = useMemo(() => Math.round((0.05 + rng(seed * 83 + 6)() * 0.85) * 20) * 5, [seed]); const make = useMemo(() => mixGlass(share / 100), [share]); const key = `ga-mx-${seed}`; const fd = field(key, seed, make); const mit = fd.cells.filter((c) => c.state === 1 || c.state === 2).length; const off = Math.abs(est - share); const per = (mit / GLASS).toFixed(1);
  return (
    <Frame id="mixed-report" title="How much is active?" sub="Estimate the share of viable, crowded tumor in the glass. Then see the truth and the sentence for the report." src={['ga-agree', 'ga-capcase', 'ga-himes']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope key={seed} tissue={key} make={make} seed={seed} stains={done ? ['he', 'ki67', 'cd68', 'gfap', 'trichrome'] : ['he', 'ki67']} stain={stain} onStain={setStain} title="Mixed specimen" labels={done} />
        <div className="min-w-0 space-y-3">
          <Slider label="Active tumor, your estimate" value={est} min={0} max={100} step={5} unit="%" onChange={(v) => { if (!done) setEst(v); }} />
          <svg viewBox="0 0 360 58" className="h-auto w-full" role="img" aria-label={`Your estimate ${est}%${done ? `, truth ${share}%` : ''}`}><title>{`Your estimate ${est}%${done ? `, truth ${share}%` : ''}`}</title><rect x={10} y={20} width={340} height={14} rx={5} fill={hsl(45, 55, 55)} fillOpacity={0.55} /><rect x={10} y={20} width={done ? 3.4 * share : 0} height={14} rx={5} fill={hsl(340, 60, 45)} /><path d={`M${10 + 3.4 * est} 18l-6 -9h12z`} fill="currentColor" /><text x={14} y={50} fontSize={10.5} fill="currentColor">{done ? 'red: tumor' : 'tumor'}</text><text x={346} y={50} fontSize={10.5} textAnchor="end" fill="currentColor">treatment effect</text></svg>
          {!done ? <Button onClick={() => { setDone(true); setLog((l) => [off, ...l].slice(0, 6)); }}>Check</Button> : <>
            <Verdict tone={off <= 10 ? 'ok' : off <= 20 ? 'warn' : 'stop'} title={`True share ${share}%. You were ${off} points off.`}>Large pale areas fool the eye: macrophages and scar look cellular at low power. Ki-67 and CD68 side by side sort them.</Verdict>
            <div className="rounded-xl border bg-muted/40 p-3 text-sm"><p className="font-semibold">For the report</p><p>{`Recurrent or residual glioblastoma, IDH-wildtype, with treatment effect. Viable tumor makes up about ${share}% of the specimen, with ${mit} mitoses in ${GLASS.toFixed(2)} mm² (${per} per mm²). The rest shows bland necrosis, thick glassy and fibrin-soaked vessels, macrophages and gliosis. There is no validated threshold of tumor share for progression: correlate with imaging.`}</p></div>
            <Next onClick={() => { setSeed((s) => s + 1); setDone(false); setStain('he'); }}>Next specimen</Next></>}
          {log.length > 0 && <Small>Points off, latest first: {log.join(', ')}</Small>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 4c. the clock after treatment ───────────── */
const COURSE: { v: Course; l: string }[] = [{ v: 'pseudo', l: 'Pseudoprogression' }, { v: 'tumor', l: 'Regrown tumor' }, { v: 'necrosis', l: 'Late radiation necrosis' }];
const CWHY: Record<Course, string> = { pseudo: 'The ring grew within the first months, then shrank without a new drug. In the Italian cohort 32 of 50 early enlargements were this, 21 of 23 when MGMT was methylated.', tumor: 'It kept growing, faster each time. Within 12 weeks RANO 2.0 wants a second scan or tissue. After that one clear increase is enough.', necrosis: 'Quiet for many months, then a new ring that levels off. Late injury starts after 3 to 6 months and can come years later. Bevacizumab shrinks it.' };
function AfterClock() {
  const q = useQuiz<Course>(1); const [m, setM] = useState(1); const [full, setFull] = useState(24); const c = useMemo(() => courseCase(q.seed), [q.seed]); const open = !!q.guess; const scans = [0, 1, 2, 3, 4, 6, 8, 10, 12, 15, 18, 21, 24]; const till = open ? full : m; const pts = scans.filter((t) => t <= till).map((t) => [t, +lesion(t, c).toFixed(0)] as [number, number]); const idx = scans.indexOf(m); const last = pts[pts.length - 1][1]; const tone: Tone = q.guess === c.k ? 'ok' : 'stop';
  return (
    <Frame id="after-treatment-clock" title="The clock after radiotherapy" sub="Scan by scan: the contrast area of one patient. Name the cause as early as you dare." src={['ga-rano', 'ga-pspd', 'ga-pathout', 'ga-necro', 'ga-levin']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <div className="min-w-0">
          <Trend series={[{ name: 'contrast area', pts, hue: 340, dots: true }]} x={[0, 24]} y={[0, 400]} xTicks={[0, 3, 6, 9, 12, 15, 18, 21, 24]} yTicks={[0, 100, 200, 300, 400]} xLabel="months after radiotherapy" yLabel="contrast area, % of the first scan" title="Contrast area over time" band={{ lo: 75, hi: 125, label: 'stable: 25% down to 25% up' }} marks={[{ t: 3, label: '12 weeks', hue: 45 }]} now={till} />
          <div className="mt-2 grid grid-cols-3 gap-2"><Stat label="Month" value={till} /><Stat label="Area now" value={`${last}%`} /><Stat label="MGMT" value={c.mgmt ? 'methylated' : 'unmeth.'} /></div>
          {open && <Slider label="Look back or ahead" value={full} min={1} max={24} unit=" months" onChange={setFull} />}
        </div>
        <div className="min-w-0 space-y-3">
          {!open && <Button variant="soft" disabled={idx >= scans.length - 1} onClick={() => setM(scans[Math.min(scans.length - 1, idx + 1)])}>Wait and scan again{idx < scans.length - 1 ? ` (month ${scans[idx + 1]})` : ''}</Button>}
          <Guess q={q} ask={`Month ${m}: what is it?`} right={c.k} options={COURSE} />
          {open && <><Verdict tone={tone} title={`${COURSE.find((x) => x.v === c.k)?.l}. You called it at month ${m}.`}>{CWHY[c.k]}</Verdict>
            <div><Slide tissue={c.k === 'tumor' ? 'gbm' : 'radio-necrosis'} seed={q.seed + 3} title={c.k === 'tumor' ? 'Tissue: active tumor' : 'Tissue: treatment effect'} /><Small>{c.k === 'tumor' ? 'Tissue at this point: crowded tumor, tufts, palisades.' : c.k === 'pseudo' ? 'If operated on, it would mostly show necrosis, macrophages and scarred vessels.' : 'Tissue: bland necrosis with dead and glassy vessel walls.'}</Small></div>
            <Next onClick={() => { q.next(); setM(1); setFull(24); }}>Next patient</Next></>}
        </div>
      </div>
      <Small>Curves are a teaching model. Timing and shares follow the cited cohorts.</Small>
    </Frame>
  );
}

export const TOOLS_GA: Record<string, () => ReactElement> = {
  'astro-grader': () => <AstroGrader />,
  'idh-hunt': () => <IdhHunt />,
  'gliosis-or-glioma': () => <GliosisOrGlioma />,
  'idh-negative-path': () => <IdhNegative />,
  'one-nineteen': () => <OneNineteen />,
  'oligo-grader': () => <OligoGrader />,
  'fried-egg-lineup': () => <FriedEggs />,
  'palisade-maker': () => <PalisadeMaker />,
  'gbm-rule': () => <GbmRule />,
  'gbm-subtypes': () => <GbmSubtypes />,
  'gbm-genome': () => <GbmGenome />,
  'necrosis-duel': () => <NecrosisDuel />,
  'mixed-report': () => <MixedReport />,
  'after-treatment-clock': () => <AfterClock />,
};
