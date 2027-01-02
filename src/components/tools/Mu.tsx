/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Check, Pause, Play, RotateCcw, Shuffle, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { MSTAINS, MuscleField, MuscleScope, shape, type MStain } from '@/components/micro/MuscleField';
import { pathOf } from '@/lib/plot';
import { rng } from '@/lib/skin';
import { useClock } from '@/lib/useClock';
import { cn } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import { EXONS, LIMITS, NORMS, RANGE, RX, atrophyFactor, buildRecipe, dmdAt, forearm, frame, grow, hypertrophyFactor, mean, mito, phase, predictive, readBuild, regroup, rescues, sample, sd, span, variability, type Build, type Change, type Fiber, type Recipe, type RxKey, type Sex } from '@/lib/clinical/mu';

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
const Next = ({ onClick, children = 'Next biopsy' }: { onClick: () => void; children?: ReactNode }) => <Button variant="outline" onClick={onClick}><Shuffle className="h-4 w-4" /> {children}</Button>;
const Rows = ({ rows }: { rows: [string, ReactNode][] }) => <dl className="space-y-1 text-sm">{rows.map(([a, b]) => <div key={a} className="flex justify-between gap-3 border-b border-dashed pb-1"><dt className="shrink-0 text-muted-foreground">{a}</dt><dd className="min-w-0 text-right font-medium">{b}</dd></div>)}</dl>;
const Note = ({ children }: { children: ReactNode }) => <p className="text-xs text-muted-foreground">{children}</p>;
/** a fixed shuffle: walks through all items before it repeats one */
const turn = <T,>(all: readonly T[], seed: number): T => { const k = Math.floor(seed / all.length); const R = rng(k * 71 + 3); const a = [...all]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a[seed % all.length]; };
const rx = (k: RxKey): Recipe => RX[k];

/* ───────────── what each muscle is ───────────── */
interface Info { k: RxKey; l: string; g: 'base' | 'nerve' | 'gene' | 'build' | 'inflamed' | 'store'; say: string; best: MStain[] }
const INFO: Info[] = [
  { k: 'normal', l: 'Normal adult', g: 'base', say: 'Polygons of one size, nuclei at the edge, types mixed like a checkerboard.', best: ['he', 'atpase', 'nadh'] },
  { k: 'newborn', l: 'Newborn', g: 'base', say: 'Round fibers only 12 µm wide. Look at the scale bar before you say atrophy.', best: ['he', 'atpase'] },
  { k: 'ice', l: 'Freezing artifact', g: 'base', say: 'Clear holes in nearly every fiber and empty with every stain: ice crystals.', best: ['he', 'pas', 'oro'] },
  { k: 'tendon', l: 'Tendon edge', g: 'base', say: 'Inner nuclei, splitting and collagen are normal where fibers meet the tendon.', best: ['he', 'trichrome'] },
  { k: 'early', l: 'Recent nerve loss', g: 'nerve', say: 'Small angular fibers of both types, dark on NADH, and targets in type 1 fibers.', best: ['he', 'nadh', 'atpase'] },
  { k: 'grouped', l: 'Reinnervated', g: 'nerve', say: 'H&E looks nearly normal. ATPase shows large fields of one type, for both types.', best: ['atpase', 'he', 'nadh'] },
  { k: 'late', l: 'Long nerve loss', g: 'nerve', say: 'Whole groups shrink together: the neurons that had adopted fibers are dying too.', best: ['he', 'atpase', 'nadh'] },
  { k: 'sma', l: 'SMA, infant', g: 'nerve', say: 'Fields of tiny round fibers beside groups of large type 1 fibers.', best: ['he', 'atpase'] },
  { k: 'dmd', l: 'Duchenne, 7 years', g: 'gene', say: 'Dead, blue and opaque fibers, scar, fat, and no dystrophin.', best: ['dystrophin', 'he', 'spectrin', 'utrophin'] },
  { k: 'bmd', l: 'Becker', g: 'gene', say: 'Same story, slower. Dystrophin is a pale broken line.', best: ['dystrophin', 'he', 'spectrin'] },
  { k: 'carrier', l: 'Carrier', g: 'gene', say: 'A mosaic: each fiber uses one X chromosome, and some use the faulty one.', best: ['dystrophin', 'spectrin', 'he'] },
  { k: 'fshd', l: 'FSHD', g: 'gene', say: 'Lobulated fibers on NADH and some inflammation. MHC class I stays patchy.', best: ['nadh', 'he', 'mhc1'] },
  { k: 'dm1', l: 'Myotonic dystrophy 1', g: 'gene', say: 'Inner nuclei everywhere, ring fibers, clumps of nuclei, small type 1 fibers.', best: ['he', 'atpase', 'nadh'] },
  { k: 'cores', l: 'Central cores', g: 'build', say: 'One sharp zone without enzyme in nearly every type 1 fiber. H&E may look normal.', best: ['nadh', 'he', 'cox'] },
  { k: 'minis', l: 'Many small cores', g: 'build', say: 'Several small pale patches in each fiber.', best: ['nadh', 'he', 'cox'] },
  { k: 'rods', l: 'Nemaline rods', g: 'build', say: 'Clusters of dark red grains on trichrome. H&E shows almost nothing.', best: ['trichrome', 'he', 'atpase'] },
  { k: 'mtm', l: 'Myotubular, infant', g: 'build', say: 'Small round fibers with one nucleus in the center.', best: ['he', 'nadh'] },
  { k: 'dnm2', l: 'Centronuclear, DNM2', g: 'build', say: 'Central nuclei, and spokes round them on NADH.', best: ['nadh', 'he'] },
  { k: 'cftd', l: 'Type disproportion', g: 'build', say: 'Type 1 fibers are half the size of type 2, and nothing else is wrong. Search for rods and cores.', best: ['atpase', 'he', 'trichrome'] },
  { k: 'dm', l: 'Dermatomyositis', g: 'inflamed', say: 'Small fibers along the bundle edge, full of MxA.', best: ['mxa', 'he', 'c5b9', 'mhc1'] },
  { k: 'asys', l: 'Antisynthetase', g: 'inflamed', say: 'Dead fibers at the bundle edge and a shredded perimysium.', best: ['mhc2', 'alkphos', 'he', 'c5b9'] },
  { k: 'imnm', l: 'Necrotizing', g: 'inflamed', say: 'Dead and blue fibers at random, hardly a lymphocyte.', best: ['he', 'c5b9', 'p62', 'mhc1'] },
  { k: 'ibm', l: 'Inclusion body myositis', g: 'inflamed', say: 'Lymphocytes round living fibers, rimmed vacuoles, small and large fibers.', best: ['he', 'mhc1', 'trichrome', 'p62', 'cox-sdh'] },
  { k: 'steroid', l: 'Steroid effect', g: 'store', say: 'Only the type 2 fibers are small. Nothing is dying.', best: ['atpase', 'he'] },
  { k: 'critical', l: 'Critical illness', g: 'store', say: 'Pale fibers on ATPase at every pH: the thick filaments are gone.', best: ['atpase', 'atpase43', 'he'] },
  { k: 'mito', l: 'Mitochondrial', g: 'store', say: 'Ragged red fibers, and blue fibers on COX-SDH.', best: ['cox-sdh', 'trichrome', 'sdh', 'cox'] },
  { k: 'mcardle', l: 'McArdle', g: 'store', say: 'Blebs of glycogen under the membrane and no phosphorylase.', best: ['phos', 'pas', 'he'] },
  { k: 'pompe', l: 'Pompe, child', g: 'store', say: 'Holes full of glycogen with red acid phosphatase.', best: ['pas', 'acidphos', 'he'] },
  { k: 'lipid', l: 'Lipid storage', g: 'store', say: 'Fat droplets pack the type 1 fibers.', best: ['oro', 'he', 'nadh'] },
];
const INF = Object.fromEntries(INFO.map((x) => [x.k, x])) as Record<RxKey, Info>;
const GROUPS: { v: Info['g']; l: string }[] = [{ v: 'base', l: 'Normal and artifact' }, { v: 'nerve', l: 'Nerve' }, { v: 'gene', l: 'Dystrophy' }, { v: 'build', l: 'Congenital' }, { v: 'inflamed', l: 'Inflamed' }, { v: 'store', l: 'Toxic and stored' }];
const SG: Record<'tissue' | 'enzyme' | 'antibody' | 'glow', string> = { tissue: 'Tissue stains', enzyme: 'Enzymes', antibody: 'Antibodies', glow: 'Membrane proteins' };

/* ───────────── 1a. the fiber lab ───────────── */
interface Find { k: RxKey; s: MStain; ask: string; ok: (f: Fiber) => boolean; why: string }
const FINDS: Find[] = [
  { k: 'mito', s: 'trichrome', ask: 'Tap a ragged red fiber', ok: (f) => !!f.st.rag, why: 'Red clumps under the membrane are heaped mitochondria.' },
  { k: 'mito', s: 'cox-sdh', ask: 'Tap a fiber without COX', ok: (f) => !!f.st.cox0, why: 'No brown, so the blue of SDH shows through.' },
  { k: 'imnm', s: 'he', ask: 'Tap a dead fiber', ok: (f) => !!f.st.nec, why: 'Pale, or already full of macrophages. Its own nuclei are gone.' },
  { k: 'imnm', s: 'he', ask: 'Tap a regenerating fiber', ok: (f) => !!f.st.regen, why: 'Blue from RNA, with large pale nuclei.' },
  { k: 'early', s: 'nadh', ask: 'Tap a target fiber', ok: (f) => f.st.core === 'target', why: 'Pale center, dark ring, normal rim: three zones.' },
  { k: 'early', s: 'he', ask: 'Tap a small angular fiber', ok: (f) => !!f.st.ang, why: 'Its neighbors press the sides in after it lost its nerve.' },
  { k: 'ibm', s: 'he', ask: 'Tap a fiber with a rimmed vacuole', ok: (f) => f.st.vac === 'rim', why: 'A clear hole with a granular purple rim.' },
  { k: 'ibm', s: 'he', ask: 'Tap a living fiber invaded by lymphocytes', ok: (f) => !!f.st.inv, why: 'The cell body is still pink, but lymphocytes sit inside.' },
  { k: 'dmd', s: 'he', ask: 'Tap an opaque fiber', ok: (f) => !!f.st.opaque, why: 'Round, dark and glassy: an overcontracted fiber.' },
  { k: 'dmd', s: 'dystrophin', ask: 'Tap a revertant fiber', ok: (f) => f.st.dys === 2, why: 'One fiber glows in a dark field. It does not make this Becker.' },
  { k: 'dm1', s: 'he', ask: 'Tap a ring fiber', ok: (f) => !!f.st.ring, why: 'Its outer myofibrils run round it like a tire.' },
  { k: 'fshd', s: 'nadh', ask: 'Tap a lobulated fiber', ok: (f) => !!f.st.lob, why: 'The stain gathers in clumps under the surface.' },
  { k: 'normal', s: 'atpase', ask: 'Tap a type 1 fiber at pH 9.4', ok: (f) => f.type === '1', why: 'At pH 9.4 type 1 stays light.' },
  { k: 'normal', s: 'atpase46', ask: 'Tap a type 2X fiber at pH 4.6', ok: (f) => f.type === '2X', why: 'At pH 4.6 type 2X is the one in between: neither dark nor light.' },
  { k: 'rods', s: 'trichrome', ask: 'Tap a fiber with rods', ok: (f) => !!f.st.rods, why: 'Dark red grains in clusters.' },
  { k: 'cores', s: 'nadh', ask: 'Tap a fiber with a core', ok: (f) => f.st.core === 'core', why: 'A sharp empty center, two zones only.' },
];
function FindIt() {
  const [n, setN] = useState(0); const [hit, setHit] = useState<Fiber | null>(null); const [score, setScore] = useState([0, 0]); const t = turn(FINDS, n); const rec = rx(t.k); const seed = n + 11; const done = !!hit; const good = hit ? t.ok(hit) : false;
  const all = useMemo(() => grow(rec, seed).fibers.filter((f) => !f.cut && t.ok(f)).map((f) => f.id), [rec, seed, t]);
  return (
    <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
      <div className="min-w-0"><MuscleField rec={rec} seed={seed} stain={t.s} title={`Find it: ${t.ask}`} onPick={(f) => { if (done) return; setHit(f); setScore(([a, b]) => [a + (t.ok(f) ? 1 : 0), b + 1]); }} marks={done ? all.slice(0, 14) : []} /></div>
      <div className="min-w-0 space-y-3">
        <div className="flex items-baseline justify-between gap-2"><span className="text-base font-semibold">{t.ask}</span><span className="shrink-0 text-xs text-muted-foreground">{score[0]} of {score[1]} right</span></div>
        <Note>Stain: {MSTAINS[t.s].name}.</Note>
        {hit ? <Verdict tone={good ? 'ok' : 'warn'} title={good ? 'Found' : 'Not that one'}>{t.why} {good ? 'All others in the field are ringed too.' : `You tapped this: ${hit.st.fat ? 'a fat cell' : `a type ${hit.type} fiber of ${Math.round(hit.d)} µm`}. The right ones are ringed now.`}</Verdict> : <Note>Tap the slide. There is at least one.</Note>}
        <Next onClick={() => { setN((v) => v + 1); setHit(null); }}>{done ? 'Next task' : 'Skip'}</Next>
      </div>
    </div>
  );
}
const BUILDS: { l: string; b: Build }[] = [
  { l: 'Healthy man', b: { size: 60, cv: 13, angular: 0, group: 1, nec: 0, scar: 0 } }, { l: 'Child of 3', b: { size: 23, cv: 14, angular: 0, group: 1, nec: 0, scar: 0 } },
  { l: 'Nerve loss', b: { size: 62, cv: 15, angular: 7, group: 4, nec: 0, scar: 0 } }, { l: 'Dystrophy', b: { size: 44, cv: 34, angular: 0, group: 1, nec: 5, scar: 70 } },
];
const SIDE = { nerve: ['info', 'Points to the nerve'], muscle: ['warn', 'Points to the muscle'], both: ['stop', 'Mixed picture'], none: ['ok', 'No pattern of disease'] } as const;
function BuildIt() {
  const [b, setB] = useState<Build>(BUILDS[2].b); const [s, setS] = useState<MStain>('atpase'); const rec = useMemo(() => buildRecipe(b), [b]); const set = (p: Partial<Build>) => setB((v) => ({ ...v, ...p })); const r = readBuild(b); const d = useMemo(() => grow(rec, 5).fibers.filter((f) => !f.cut && !f.st.fat).map((f) => f.d), [rec]);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="min-w-0 space-y-3"><MuscleField rec={rec} seed={5} stain={s} title="The muscle you built" /><div className="flex flex-wrap gap-1.5">{(['he', 'atpase', 'nadh', 'trichrome'] as MStain[]).map((v) => <Chip key={v} on={v === s} onClick={() => setS(v)}>{MSTAINS[v].name}</Chip>)}</div>
        <div className="grid grid-cols-2 gap-2"><Stat label="Mean width" value={`${mean(d).toFixed(0)} µm`} /><Stat label="Variability" value={variability(d).toFixed(0)} tone={variability(d) > 250 ? 'warn' : 'ok'} /></div></div>
      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap gap-1.5">{BUILDS.map((p) => <Chip key={p.l} on={JSON.stringify(p.b) === JSON.stringify(b)} onClick={() => setB(p.b)}>{p.l}</Chip>)}</div>
        <Slider label="Fiber width" value={b.size} min={12} max={80} unit=" µm" onChange={(v) => set({ size: v })} />
        <Slider label="Spread of sizes" value={b.cv} min={8} max={45} unit="%" onChange={(v) => set({ cv: v })} />
        <Slider label="Small angular fibers" value={b.angular} min={0} max={20} unit="%" onChange={(v) => set({ angular: v })} />
        <Slider label="Patch size of one type" value={b.group} min={1} max={6} unit=" fibers" hint="1 is the normal checkerboard" onChange={(v) => set({ group: v })} />
        <Slider label="Dead fibers" value={b.nec} min={0} max={15} unit="%" onChange={(v) => set({ nec: v })} />
        <Slider label="Scar between fibers" value={b.scar} min={0} max={100} unit="%" onChange={(v) => set({ scar: v })} />
        <Verdict tone={SIDE[r.side][0]} title={SIDE[r.side][1]}>{r.why.length ? `Because of ${r.why.join(', ')}.` : b.size < 40 ? 'Even and polygonal. Whether the size is normal depends on the age.' : 'Even, polygonal, mixed types, no death, no scar.'}</Verdict>
      </div>
    </div>
  );
}
function FiberLab() {
  const [mode, setMode] = useState<'see' | 'find' | 'build'>('see'); const [g, setG] = useState<Info['g']>('base'); const [k, setK] = useState<RxKey>('normal'); const [s, setS] = useState<MStain>('he'); const [seed, setSeed] = useState(1); const [all, setAll] = useState(false); const i = INF[k]; const quick: MStain[] = [...new Set<MStain>([...i.best, 'he', 'atpase', 'nadh', 'trichrome'])].slice(0, 7);
  const pick = (v: RxKey) => { setK(v); setS(INF[v].best[0]); };
  return (
    <Frame id="fiber-lab" title="The fiber lab" sub="One muscle, 30 stains. Tap a fiber and follow it from stain to stain. Every slide is generated: a model of the look, not a photograph." src={['mu-joyce', 'mu-nix', 'mu-advice']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'see', l: 'Explore' }, { v: 'find', l: 'Find it' }, { v: 'build', l: 'Build' }]} onChange={setMode} />
      <div className="mt-3">
        {mode === 'find' && <FindIt />}{mode === 'build' && <BuildIt />}
        {mode === 'see' && <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">{GROUPS.map((x) => <Chip key={x.v} on={g === x.v} onClick={() => { setG(x.v); const f = INFO.find((y) => y.g === x.v); if (f) pick(f.k); }}>{x.l}</Chip>)}</div>
          <div className="flex flex-wrap gap-1.5 rounded-xl bg-muted/50 p-2">{INFO.filter((x) => x.g === g).map((x) => <Chip key={x.k} on={x.k === k} onClick={() => pick(x.k)}>{x.l}</Chip>)}</div>
          <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
            <div className="min-w-0"><MuscleScope key={`${k}-${seed}`} rec={rx(k)} seed={seed} stain={s} onStain={setS} stains={quick.includes(s) ? quick : [...quick, s]} title={i.l} /></div>
            <div className="min-w-0 space-y-3">
              <Verdict tone="info" title={i.l}>{i.say}</Verdict>
              <p className="text-sm"><span className="font-medium">Best stains here:</span> {i.best.map((v) => MSTAINS[v].name).join(', ')}.</p>
              <Toggle label="Show all stains" on={all} onChange={setAll} hint="The whole bench, by kind" />
              {all && (Object.keys(SG) as (keyof typeof SG)[]).map((v) => <div key={v}><div className="mb-1 text-xs font-medium text-muted-foreground">{SG[v]}</div><div className="flex flex-wrap gap-1">{(Object.keys(MSTAINS) as MStain[]).filter((x) => MSTAINS[x].g === v).map((x) => <button key={x} type="button" aria-pressed={x === s} onClick={() => setS(x)} className={cn('rounded-full border px-2 py-0.5 text-xs', x === s ? 'border-primary bg-primary/15 font-semibold' : 'hover:bg-muted')}>{MSTAINS[x].name}</button>)}</div></div>)}
              <Next onClick={() => setSeed((v) => v + 1)}>Another patient</Next>
            </div>
          </div>
        </div>}
      </div>
    </Frame>
  );
}

/* ───────────── 1b. nerve or muscle ───────────── */
type Side = 'nerve' | 'muscle' | 'type2' | 'fine';
const SIDES: { k: RxKey; a: Side; clue: string; mark: (f: Fiber) => boolean; s: MStain }[] = [
  { k: 'early', a: 'nerve', clue: 'Angular fibers, dark on NADH whatever their type, and targets. No dead fibers.', mark: (f) => !!f.st.ang, s: 'nadh' },
  { k: 'grouped', a: 'nerve', clue: 'H&E looked fine. The type map did not: fields of pale and fields of dark fibers.', mark: () => false, s: 'atpase' },
  { k: 'late', a: 'nerve', clue: 'Whole groups are small together, in fields of one type. A second loss after adoption.', mark: (f) => f.d < 24, s: 'atpase' },
  { k: 'sma', a: 'nerve', clue: 'A child. Fields of tiny fibers beside groups of large pale ones: spinal muscular atrophy.', mark: (f) => f.type === '1' && f.d > 30, s: 'atpase' },
  { k: 'bmd', a: 'muscle', clue: 'Mixed sizes at random, splitting, inner nuclei, scar, and a few dead or blue fibers.', mark: (f) => !!(f.st.nec || f.st.regen || f.st.split), s: 'he' },
  { k: 'dmd', a: 'muscle', clue: 'Death, blue regeneration, opaque fibers, scar and fat.', mark: (f) => !!(f.st.nec || f.st.regen || f.st.opaque), s: 'he' },
  { k: 'imnm', a: 'muscle', clue: 'Single fibers die at random and blue ones replace them. Types stay mixed.', mark: (f) => !!(f.st.nec || f.st.regen), s: 'he' },
  { k: 'dm1', a: 'muscle', clue: 'Rows of inner nuclei and ring fibers. Clumps of nuclei also occur in old nerve disease, so the rest must fit.', mark: (f) => !!f.st.ring, s: 'he' },
  { k: 'steroid', a: 'type2', clue: 'Every small fiber is dark at pH 9.4. Checkerboard kept, nothing dies.', mark: (f) => f.type !== '1' && f.d < 34, s: 'atpase' },
  { k: 'normal', a: 'fine', clue: 'Even polygons, mixed types, nuclei at the edge. Saying normal is a diagnosis too.', mark: () => false, s: 'atpase' },
  { k: 'ice', a: 'fine', clue: 'Holes in all fibers, empty with every stain: ice. The muscle itself is normal.', mark: (f) => !!f.st.ice, s: 'he' },
];
function NerveOrMuscle() {
  const q = useQuiz<Side>(2); const c = turn(SIDES, q.seed); const rec = rx(c.k); const seed = q.seed + 30; const marks = useMemo(() => (q.guess ? grow(rec, seed).fibers.filter((f) => !f.cut && c.mark(f)).slice(0, 12).map((f) => f.id) : []), [q.guess, rec, seed, c]); const [s, setS] = useState<MStain>('he');
  return (
    <Frame id="nerve-or-muscle" title="Nerve or muscle?" sub="Endless biopsies. Start on H&E, then look at the type map before you decide." src={['mu-nix', 'mu-joyce', 'mu-histo']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <div className="min-w-0"><MuscleScope key={q.seed} rec={rec} seed={seed} stain={s} onStain={setS} stains={['he', 'atpase', 'nadh', 'trichrome']} title="Mystery biopsy" marks={marks} tell={!!q.guess} /></div>
        <div className="min-w-0 space-y-3">
          <Guess q={q} ask="Where is the fault?" right={c.a} options={[{ v: 'nerve', l: 'Nerve' }, { v: 'muscle', l: 'Muscle' }, { v: 'type2', l: 'Type 2 atrophy' }, { v: 'fine', l: 'No disease' }]} />
          {q.guess ? <><Verdict tone={q.guess === c.a ? 'ok' : 'warn'} title={INF[c.k].l}>{c.clue}</Verdict>{s !== c.s && <Button variant="outline" onClick={() => setS(c.s)}>Show it on {MSTAINS[c.s].name}</Button>}<Next onClick={() => { q.next(); setS('he'); }} /></> : <ol className="list-decimal space-y-1 pl-5 text-sm text-muted-foreground"><li>Are the small fibers angular, round, or in groups?</li><li>Is anything dead or blue?</li><li>ATPase: checkerboard or fields?</li><li>Is there scar between the fibers?</li></ol>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1c. regrouping ───────────── */
const OWN = (i: number) => hsl((i * 137.5 + 20) % 360, 60, i % 2 ? 62 : 48);
function Regrouping() {
  const clock = useClock({ rate: 5, max: 48 }); const [lost, setLost] = useState(6); const [sprout, setSprout] = useState(true); const [view, setView] = useState<'type' | 'owner'>('type'); const [seed, setSeed] = useState(2); const [unit, setUnit] = useState<number | null>(null); const t = Math.floor(clock.t);
  const m = useMemo(() => regroup(seed, lost, t, sprout), [seed, lost, t, sprout]); const line = useMemo(() => Array.from({ length: 9 }, (_, i) => [i * 6, regroup(seed, lost, i * 6, sprout).index * 100] as [number, number]), [seed, lost, sprout]); const top = Math.max(20, ...line.map((v) => v[1])); const dead = m.units.filter((u) => u.dead >= 0).length; const free = m.fibers.filter((f) => f.free).length; const small = m.fibers.filter((f) => f.size < 0.45).length; const yTop = Math.ceil(top / 10) * 10;
  return (
    <Frame id="regrouping" title="How a checkerboard turns into fields" sub="Twelve nerve cells share this patch of muscle. Press play: some die, their neighbors sprout. A model: the speed is invented, the order of events is not." src={['mu-histo', 'mu-nix']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <div className="min-w-0 space-y-2">
          <svg viewBox="0 0 360 330" className="h-auto w-full rounded-lg border" role="group" aria-label="Motor nerve cells above and their muscle fibers below">
            <title>{`Month ${t}: ${dead} of 12 nerve cells lost`}</title>
            {m.units.map((u, i) => { const x = 20 + i * 29; const gone = u.dead >= 0; return (
              <g key={i} role="button" tabIndex={0} aria-label={`Nerve cell ${i + 1}, type ${u.type}, ${gone ? 'dead' : `${u.n} fibers`}`} onClick={() => setUnit((v) => (v === i ? null : i))} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setUnit((v) => (v === i ? null : i)); } }} className="cursor-pointer text-foreground">
                <rect x={x - 14} y={2} width={28} height={52} fill="transparent" />
                <path d={`M${x} ${26}V50`} stroke={gone ? 'currentColor' : OWN(i)} strokeWidth={gone ? 1 : 1.5 + Math.min(4, u.n / 9)} strokeDasharray={gone ? '2 3' : undefined} opacity={gone ? 0.4 : 1} />
                <path d={`M${x - 9} 20L${x - 3} 8L${x + 5} 9L${x + 10} 19L${x + 3} 28L${x - 5} 28Z`} fill={gone ? 'none' : OWN(i)} stroke="currentColor" strokeWidth={unit === i ? 2.4 : 0.8} strokeDasharray={gone ? '2 2' : undefined} />
                {gone ? <path d={`M${x - 6} 12L${x + 6} 24M${x + 6} 12L${x - 6} 24`} stroke={hsl(0, 75, 50)} strokeWidth={2} /> : <text x={x} y={22} fontSize={10} fontWeight={700} textAnchor="middle" fill="#ffffff" stroke="hsl(0 0% 12%)" strokeWidth={2.5} paintOrder="stroke">{u.type}</text>}
              </g>); })}
            <g transform="translate(0 58)"><rect width={360} height={270} fill="#fbf8f1" />
              {m.fibers.map((f, i) => { const hot = unit === null || f.now === unit; const fill = view === 'type' ? (f.free ? '#d8b7a0' : f.type === '1' ? '#ead9bf' : '#5f3d28') : f.free ? '#e5e7eb' : OWN(f.now); return f.poly.length > 2 ? <path key={i} d={shape(f, 0.2, f.size < 0.45)} fill={fill} opacity={hot ? 1 : 0.25} stroke={unit !== null && hot && !f.free ? hsl(210, 90, 45) : f.now !== f.own && !f.free ? hsl(160, 70, 38) : 'none'} strokeWidth={unit !== null && hot ? 2 : 1.4} /> : null; })}
            </g>
          </svg>
          <div className="flex flex-wrap items-center gap-2"><Button onClick={() => { if (clock.t >= 48) clock.setT(0); clock.setRunning(!clock.running); }}>{clock.running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {clock.running ? 'Pause' : 'Play'}</Button><Button variant="outline" onClick={clock.reset}><RotateCcw className="h-4 w-4" /> Start over</Button><Next onClick={() => { setSeed((v) => v + 1); setUnit(null); }}>New muscle</Next></div>
          <Note>Green outline: a fiber with a new owner. Tap a nerve cell to see all its fibers.</Note>
        </div>
        <div className="min-w-0 space-y-3">
          <Slider label="Month" value={t} min={0} max={48} onChange={(v) => { clock.setRunning(false); clock.setT(v); }} />
          <Slider label="Nerve cells that will die" value={lost} min={0} max={10} unit=" of 12" onChange={setLost} />
          <Toggle label="Neighbors can sprout" on={sprout} onChange={setSprout} hint="Turn it off to see bare atrophy" />
          <Segmented label="Color fibers by" value={view} options={[{ v: 'type', l: 'Type (ATPase 9.4)' }, { v: 'owner', l: 'Nerve cell' }]} onChange={setView} />
          <div className="grid grid-cols-3 gap-2"><Stat label="Lost cells" value={dead} /><Stat label="Orphans" value={free} tone={free ? 'warn' : 'ok'} /><Stat label="Grouping" value={`${Math.round(m.index * 100)}%`} /></div>
          <Plot h={150} x={[0, 48]} y={[0, yTop]} xTicks={[0, 12, 24, 36, 48]} yTicks={[0, yTop / 2, yTop]} xLabel="months" yLabel="enclosed, %" title="Share of fibers surrounded by their own type">{(sx, sy) => <><path d={pathOf(line, sx, sy)} fill="none" stroke={hsl(325)} strokeWidth={2.5} /><line x1={sx(t)} x2={sx(t)} y1={sy(0)} y2={sy(yTop)} stroke="currentColor" strokeDasharray="3 3" /></>}</Plot>
          <Verdict tone={dead === 0 ? 'ok' : free > 20 ? 'stop' : 'info'} title={dead === 0 ? 'Checkerboard' : free > 20 ? (small > 20 ? 'Group atrophy' : 'Fresh loss') : 'Adopted and grouped'}>{dead === 0 ? 'Each nerve cell scatters its fibers over a wide field, so neighbors seldom share one.' : free > 20 ? (sprout ? 'The living cells have reached their limit or have not arrived yet. Orphans shrink, often side by side.' : 'Without sprouting every orphan shrinks.') : 'The adopted fibers took the type of the new owner. Strength may still be normal: the biopsy knows more than the grip does.'}</Verdict>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1d. fiber size ───────────── */
const CH: { v: Change; l: string; say: string }[] = [
  { v: 'none', l: 'Normal', say: 'One hump, both types on top of each other.' }, { v: 'type2', l: 'Type 2 atrophy', say: 'Two humps: the dark type 2 bars slid to the left. Steroids, disuse, age.' }, { v: 'type1', l: 'Type 1 small', say: 'The light type 1 bars slid to the left: type disproportion or myotonic dystrophy type 1.' },
  { v: 'angular', l: 'Nerve loss', say: 'A second small hump of tiny fibers of both types, and a normal main hump.' }, { v: 'myopathic', l: 'Myopathic', say: 'The hump is flat and wide: small and giant fibers of both types.' },
];
function FiberSize() {
  const [mode, setMode] = useState<'see' | 'quiz'>('see'); const [age, setAge] = useState(14); const [sex, setSex] = useState<Sex>('m'); const [ch, setCh] = useState<Change>('none'); const [adult, setAdult] = useState(true); const q = useQuiz<Change>(5); const quiz = mode === 'quiz'; const R = rng(q.seed * 19 + 1); const qa = 2 + Math.floor(R() * 13), qs: Sex = R() < 0.5 ? 'm' : 'f'; const qc = turn(CH, q.seed).v;
  const A = quiz ? qa : age, X = quiz ? qs : sex, H = quiz ? qc : ch; const N = NORMS[A] ?? NORMS[0]; const data = useMemo(() => sample(A, X, H, quiz ? q.seed + 9 : 4), [A, X, H, quiz, q.seed]); const d = data.map((v) => v.d); const [mid, lo, hi] = N[X]; const grown = A >= 12; const bins = Array.from({ length: 24 }, (_, i) => { const a = i * 5; const c = data.filter((v) => v.d >= a && v.d < a + 5); return { a, one: c.filter((v) => v.t === '1').length, two: c.filter((v) => v.t === '2').length }; }); const top = Math.ceil(Math.max(10, ...bins.map((b) => b.one + b.two)) / 20) * 20; const af = atrophyFactor(d, X), hf = hypertrophyFactor(d, X), vc = variability(d); const sexes = { m: 'male', f: 'female' }; const m1 = mean(data.filter((v) => v.t === '1').map((v) => v.d)), m2 = mean(data.filter((v) => v.t === '2').map((v) => v.d));
  return (
    <Frame id="fiber-size" title="How big should a fiber be?" sub="300 generated fibers against the norms from 349 normal biopsies (4 weeks to 25 years)." src={['mu-lawlor', 'mu-histo']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'see', l: 'Explore' }, { v: 'quiz', l: 'Mystery histogram' }]} onChange={setMode} />
      <div className="mt-3 grid gap-4 md:grid-cols-[3fr_2fr]">
        <div className="min-w-0 space-y-2">
          <Plot h={250} x={[0, 120]} y={[0, top]} xTicks={[0, 20, 40, 60, 80, 100, 120]} yTicks={[0, top / 2, top]} xLabel="lesser diameter, µm" yLabel="fibers" title={`Fiber sizes, ${N.age}, ${sexes[X]}`}>{(sx, sy) => <>
            <rect x={sx(lo)} y={sy(top)} width={sx(hi) - sx(lo)} height={sy(0) - sy(top)} fill={hsl(150, 60, 45)} opacity={0.16} />
            {bins.map((b) => <g key={b.a}><rect x={sx(b.a) + 0.8} width={sx(5) - sx(0) - 1.6} y={sy(b.two)} height={sy(0) - sy(b.two)} fill="#6b4630" /><rect x={sx(b.a) + 0.8} width={sx(5) - sx(0) - 1.6} y={sy(b.one + b.two)} height={sy(b.two) - sy(b.one + b.two)} fill="#dcc39c" stroke="#6b4630" strokeWidth={0.6} /></g>)}
            <line x1={sx(mid)} x2={sx(mid)} y1={sy(0)} y2={sy(top)} stroke={hsl(150, 60, 35)} strokeWidth={1.6} />
            {adult && RANGE[X].map((v) => <line key={v} x1={sx(v)} x2={sx(v)} y1={sy(0)} y2={sy(top)} stroke={hsl(350, 70, 50)} strokeDasharray="4 3" strokeWidth={1.4} />)}
            {adult && <text x={sx(RANGE[X][0]) - 3} y={sy(top) + 10} textAnchor="end" fontSize={10} fill={hsl(350, 70, 50)}>adult limits</text>}
          </>}</Plot>
          <Note>Light bars type 1, dark bars type 2. Green band: 5th to 95th centile for this age. Green line: mean.</Note>
          {!quiz && <><Slider label={`Age: ${N.age}`} value={age} min={0} max={NORMS.length - 1} onChange={setAge} hint="One step per age group" /><div className="grid gap-2 sm:grid-cols-2"><Segmented label="Sex" value={sex} options={[{ v: 'm', l: 'Male' }, { v: 'f', l: 'Female' }]} onChange={setSex} /><div className="self-end"><Toggle label="Adult limits" on={adult} onChange={setAdult} /></div></div></>}
        </div>
        <div className="min-w-0 space-y-3">
          {quiz ? <><Rows rows={[['Patient', `${N.age}, ${sexes[X]}`]]} /><Guess q={q} ask="What happened to this muscle?" right={qc} options={CH.map((c) => ({ v: c.v, l: c.l }))} /></> : <div className="flex flex-wrap gap-1.5">{CH.map((c) => <Chip key={c.v} on={c.v === ch} onClick={() => setCh(c.v)}>{c.l}</Chip>)}</div>}
          {(!quiz || q.guess) && <Verdict tone={quiz && q.guess !== qc ? 'warn' : quiz ? 'ok' : 'info'} title={CH.find((c) => c.v === H)?.l ?? ''}>{CH.find((c) => c.v === H)?.say}</Verdict>}
          <div className="grid grid-cols-2 gap-2"><Stat label="Mean type 1" value={`${m1.toFixed(0)} µm`} /><Stat label="Mean type 2" value={`${m2.toFixed(0)} µm`} /><Stat label="Variability (under 250)" value={vc.toFixed(0)} tone={vc > 250 ? 'warn' : 'ok'} /><Stat label="Standard deviation" value={`${sd(d).toFixed(1)} µm`} /><Stat label="Atrophy factor" value={af.toFixed(0)} tone={grown && af > LIMITS[X]['1'][0] ? 'warn' : undefined} /><Stat label="Hypertrophy factor" value={hf.toFixed(0)} tone={grown && hf > LIMITS[X]['1'][1] ? 'warn' : undefined} /></div>
          {!grown ? <Verdict tone="stop" title="Do not use the factors here">They are built on adult limits of {RANGE[X][0]} and {RANGE[X][1]} µm. At this age a healthy muscle scores {atrophyFactor(sample(A, X, 'none', 4).map((v) => v.d), X).toFixed(0)}. Compare with the green band.</Verdict> : <Note>Upper limits in the vastus (type 1, {sexes[X]}): atrophy {LIMITS[X]['1'][0]}, hypertrophy {LIMITS[X]['1'][1]}. The 2025 norms spread wider than the 1969 limits, so a healthy sample can cross a line.</Note>}
          {quiz && q.guess && <Next onClick={q.next}>Next histogram</Next>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2a. the chain ───────────── */
type Link2 = 'dystrophin' | 'sarcoglycan' | 'adg' | 'merosin' | 'collagen6' | 'dysferlin' | 'spectrin';
type Lev = 'full' | 'less' | 'none' | 'up' | 'mixed' | 'zero';
const LEVEL: Record<Lev, [string, number]> = { full: ['normal', 1], less: ['reduced', 0.45], none: ['absent', 0.03], up: ['raised', 0.9], mixed: ['mosaic', 0.55], zero: ['absent, as it should be', 0.03] };
interface Dz { k: RxKey; l: string; lost: Link2 | null; gene: string; say: string; panel: Record<Link2 | 'utrophin', Lev> }
const ok7 = { dystrophin: 'full', sarcoglycan: 'full', adg: 'full', merosin: 'full', collagen6: 'full', dysferlin: 'full', spectrin: 'full', utrophin: 'zero' } as const;
const CHAIN: Dz[] = [
  { k: 'normal', l: 'Nothing missing', lost: null, gene: 'none', say: 'The pull of actin passes through dystrophin to the basement membrane, and the membrane is spared.', panel: ok7 },
  { k: 'dmd', l: 'Duchenne', lost: 'dystrophin', gene: 'DMD, out of frame', say: 'Without the anchor the partners lose their hold: sarcoglycans and alpha-dystroglycan dim too. Utrophin steps in.', panel: { ...ok7, dystrophin: 'none', sarcoglycan: 'less', adg: 'less', utrophin: 'up' } },
  { k: 'bmd', l: 'Becker', lost: 'dystrophin', gene: 'DMD, in frame', say: 'A shorter anchor: the line is pale and broken. One antibody may see nothing if its target was deleted.', panel: { ...ok7, dystrophin: 'less', sarcoglycan: 'less', utrophin: 'up' } },
  { k: 'carrier', l: 'Carrier', lost: 'dystrophin', gene: 'DMD, one copy', say: 'Positive and negative fibers side by side. Utrophin shows the reverse mosaic.', panel: { ...ok7, dystrophin: 'mixed', sarcoglycan: 'mixed', utrophin: 'mixed' } },
  { k: 'sgca', l: 'LGMD R3 to R6', lost: 'sarcoglycan', gene: 'SGCA, SGCB, SGCG, SGCD', say: 'Lose one sarcoglycan and all four fade. Dystrophin may dim a little, so always stain both.', panel: { ...ok7, sarcoglycan: 'none', dystrophin: 'less' } },
  { k: 'fkrp', l: 'LGMD R9', lost: 'adg', gene: 'FKRP', say: 'The protein is there but its sugar chains are not, and the antibody sees only the sugar. This one has had a treatment since November 2026.', panel: { ...ok7, adg: 'less' } },
  { k: 'lama2', l: 'Merosin-deficient', lost: 'merosin', gene: 'LAMA2', say: 'A weak baby with heavy scar. The basement membrane has lost its main hook.', panel: { ...ok7, merosin: 'none' } },
  { k: 'col6', l: 'Collagen VI disease', lost: 'collagen6', gene: 'COL6A1, A2, A3', say: 'The mesh outside is missing round the fibers while the septa still glow. The mildest end can stain normal.', panel: { ...ok7, collagen6: 'less' } },
  { k: 'dysf', l: 'LGMD R2', lost: 'dysferlin', gene: 'DYSF', say: 'The anchor holds, but holes are not mended. Inflammation is common, and so is the wrong label polymyositis.', panel: { ...ok7, dysferlin: 'none' } },
];
const LNAME: Record<Link2 | 'utrophin', string> = { dystrophin: 'Dystrophin', sarcoglycan: 'Sarcoglycans', adg: 'Alpha-dystroglycan', merosin: 'Merosin', collagen6: 'Collagen VI', dysferlin: 'Dysferlin', spectrin: 'Spectrin', utrophin: 'Utrophin' };
const LJOB: Record<Link2, string> = { dystrophin: 'Long springy rod: ties actin to the membrane.', sarcoglycan: 'Four partners that brace the complex from the side.', adg: 'Outside the cell. Its sugar chains hold merosin.', merosin: 'Laminin alpha 2, the main hook of the basement membrane.', collagen6: 'Mesh between basement membrane and the tissue outside.', dysferlin: 'Mends holes in the membrane.', spectrin: 'A net under the membrane. The control stain: present in all these diseases.' };
interface PartCtx { lost: Link2 | null; weak: boolean; sel: Link2; onPick: (p: Link2) => void }
function P({ id, children, x, y, a = 'middle', c }: { id: Link2; children: ReactNode; x: number; y: number; a?: 'start' | 'middle' | 'end'; c: PartCtx }) {
  const gone = c.lost === id; return <g role="button" tabIndex={0} aria-label={`${LNAME[id]}${gone ? ', lost' : ''}`} onClick={() => c.onPick(id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.onPick(id); } }} className="cursor-pointer"><g opacity={gone ? (c.weak ? 0.45 : 0.13) : 1}>{children}</g><text x={x} y={y} fontSize={10.5} textAnchor={a} fontWeight={c.sel === id ? 700 : 500} fill={gone ? hsl(350, 75, 50) : 'currentColor'}>{`${LNAME[id]}${gone ? (c.weak ? ' (weak)' : ' (lost)') : ''}`}</text></g>;
}
function ChainDrawing({ lost, weak, onPick, sel }: { lost: Link2 | null; weak: boolean; onPick: (p: Link2) => void; sel: Link2 }) {
  const c = { lost, weak, sel, onPick };
  const snap = lost === 'dystrophin' || lost === 'merosin' || lost === 'adg' || lost === 'sarcoglycan';
  return (
    <svg viewBox="0 0 360 300" className="h-auto w-full text-foreground" role="group" aria-label="The protein chain from actin to the matrix">
      <title>The protein chain from actin to the matrix</title>
      <rect x={0} y={0} width={360} height={118} rx={8} fill={hsl(150, 40, 50)} opacity={0.09} /><rect x={0} y={148} width={360} height={152} rx={8} fill={hsl(340, 60, 60)} opacity={0.1} />
      <text x={6} y={13} fontSize={10} fill="currentColor" opacity={0.7}>outside</text><text x={6} y={294} fontSize={10} fill="currentColor" opacity={0.7}>inside the fiber</text>
      <P c={c} id="collagen6" x={352} y={14} a="end">{Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${i * 36 - 20} 38L${i * 36 + 16} 20M${i * 36 - 20} 20L${i * 36 + 16} 38`} stroke={hsl(160, 55, 42)} strokeWidth={2.2} fill="none" strokeLinecap="round" />)}<rect width={360} height={40} fill="transparent" /></P>
      <P c={c} id="merosin" x={352} y={62} a="end"><path d="M40 62H232" stroke={hsl(200, 65, 48)} strokeWidth={6} strokeLinecap="round" /><path d="M128 62V84M112 54V70M144 54V70" stroke={hsl(200, 65, 48)} strokeWidth={6} strokeLinecap="round" /></P>
      <P c={c} id="adg" x={166} y={101} a="start"><ellipse cx={128} cy={103} rx={24} ry={13} fill={hsl(40, 80, 52)} />{[108, 118, 128, 138, 148].map((x) => <path key={x} d={`M${x} 92l-3 -7m3 7l3 -8`} stroke={hsl(28, 85, 45)} strokeWidth={2} strokeLinecap="round" />)}</P>
      {Array.from({ length: 45 }, (_, i) => <g key={i} opacity={snap && i > 12 && i < 19 ? 0.15 : 1}><circle cx={4 + i * 8} cy={122} r={3.4} fill={hsl(262, 35, 62)} /><path d={`M${4 + i * 8} 125V141`} stroke={hsl(262, 30, 70)} strokeWidth={1.6} /><circle cx={4 + i * 8} cy={144} r={3.4} fill={hsl(262, 35, 62)} /></g>)}
      <rect x={118} y={114} width={20} height={42} rx={8} fill={hsl(20, 75, 50)} /><text x={128} y={169} fontSize={10} textAnchor="middle" fill="currentColor">beta-dystroglycan</text>
      <P c={c} id="sarcoglycan" x={188} y={187} a="start">{[0, 1, 2, 3].map((i) => <rect key={i} x={186 + i * 13} y={108} width={10} height={56} rx={5} fill={hsl(325, 60, 46 + i * 6)} />)}<path d="M212 166V178" stroke="currentColor" opacity={0.5} /></P>
      <P c={c} id="dysferlin" x={352} y={187} a="end"><path d="M318 112V150M318 150C302 158 336 162 320 172" stroke={hsl(95, 55, 42)} strokeWidth={8} fill="none" strokeLinecap="round" /></P>
      <P c={c} id="dystrophin" x={92} y={222} a="start"><path d="M128 176C118 192 92 178 84 196S62 206 56 228S44 240 40 252" fill="none" stroke={hsl(130, 60, 40)} strokeWidth={11} strokeLinecap="round" /><path d="M128 176C118 192 92 178 84 196S62 206 56 228S44 240 40 252" fill="none" stroke="#ffffff" strokeWidth={2} strokeDasharray="2 7" opacity={0.7} /></P>
      <P c={c} id="spectrin" x={352} y={222} a="end">{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${216 + i * 28} 204q7 -7 14 0t14 0`} fill="none" stroke={hsl(185, 60, 42)} strokeWidth={4} strokeLinecap="round" />)}</P>
      {Array.from({ length: 21 }, (_, i) => <circle key={i} cx={14 + i * 17} cy={264 + (i % 2) * 7} r={6.5} fill={hsl(5, 60, 60)} opacity={0.85} />)}<text x={352} y={254} fontSize={10} textAnchor="end" fill="currentColor">actin</text>
      {snap && <g><path d="M104 132l10 -8l8 14l10 -12l9 10" transform="translate(-4 0)" fill="none" stroke={hsl(350, 80, 50)} strokeWidth={3} /><text x={6} y={162} fontSize={10} fontWeight={600} fill={hsl(350, 75, 50)}>tear: CK leaks</text></g>}
      {lost === 'dysferlin' && <text x={306} y={166} fontSize={10} textAnchor="end" fontWeight={600} fill={hsl(350, 75, 50)}>hole stays open</text>}
    </svg>
  );
}
const PAN: (Link2 | 'utrophin')[] = ['dystrophin', 'utrophin', 'sarcoglycan', 'adg', 'merosin', 'collagen6', 'dysferlin', 'spectrin'];
function MembraneChain() {
  const [mode, setMode] = useState<'see' | 'quiz'>('see'); const [k, setK] = useState<RxKey>('dmd'); const [sel, setSel] = useState<Link2>('dystrophin'); const [s, setS] = useState<MStain>('dystrophin'); const q = useQuiz<RxKey>(1); const quiz = mode === 'quiz'; const t = turn(CHAIN, q.seed); const d = quiz ? t : CHAIN.find((c) => c.k === k) ?? CHAIN[0]; const open = !quiz || !!q.guess; const weak = d.k === 'bmd' || d.k === 'fkrp' || d.k === 'col6' || d.k === 'carrier';
  const pick = (p: Link2) => { setSel(p); setS(p); if (!quiz) { const c = CHAIN.find((x) => x.lost === p); if (c && CHAIN.find((x) => x.k === k)?.lost !== p) setK(c.k); } };
  return (
    <Frame id="membrane-chain" title="The chain that holds the fiber" sub="Tap a protein to remove it. The same loss then shows on the slide and names the disease." src={['mu-barresi', 'mu-lgmd', 'mu-bbp']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'see', l: 'Break the chain' }, { v: 'quiz', l: 'Name the disease' }]} onChange={(v) => { setMode(v); setS('he'); if (v === 'see') setS('dystrophin'); }} />
      {!quiz && <div className="mt-3 flex flex-wrap gap-1.5">{CHAIN.map((c) => <Chip key={c.k} on={c.k === k} onClick={() => { setK(c.k); if (c.lost) { setSel(c.lost); setS(c.lost); } }}>{c.l}</Chip>)}</div>}
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          {open ? <><ChainDrawing lost={d.lost} weak={weak} onPick={pick} sel={sel} /><p className="rounded-lg bg-muted/60 px-2.5 py-1.5 text-sm" aria-live="polite"><span className="font-semibold">{LNAME[sel]}:</span> {LJOB[sel]}</p></> : <Verdict tone="info" title="A new biopsy">Switch through the membrane stains. Check spectrin first: without it no loss counts. Then decide which link is missing.</Verdict>}
          {quiz && <Guess q={q} ask="Which disease?" right={t.k} options={CHAIN.map((c) => ({ v: c.k, l: c.l }))} />}
          {open && <Verdict tone={quiz ? (q.guess === t.k ? 'ok' : 'warn') : 'info'} title={`${d.l}${d.gene === 'none' ? '' : ` (${d.gene})`}`}>{d.say}</Verdict>}
          {quiz && q.guess && <Next onClick={() => { q.next(); setS('he'); }} />}
        </div>
        <div className="min-w-0 space-y-3">
          <MuscleScope key={`${d.k}-${quiz ? q.seed : 0}`} rec={rx(d.k)} seed={quiz ? q.seed + 60 : 6} stain={s} onStain={setS} stains={['he', ...PAN]} title={open ? d.l : 'Mystery muscle'} tell={false} />
          {open && <div className="space-y-1">{PAN.map((p) => { const [w, v] = LEVEL[d.panel[p]]; const off = d.panel[p] !== 'full' && d.panel[p] !== 'zero'; return <div key={p} className="grid grid-cols-[7.5rem_1fr_auto] items-center gap-2 text-xs"><span className={cn(off && 'font-semibold')}>{LNAME[p]}</span><span className="h-2.5 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full" style={{ width: `${v * 100}%`, background: off ? hsl(350, 70, 52) : hsl(145, 55, 42) }} /></span><span className="text-right">{w}</span></div>; })}</div>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2b. the frame puzzle ───────────── */
const DRUG: Record<number, string> = { 45: 'casimersen', 51: 'eteplirsen', 53: 'golodirsen and viltolarsen' };
const DELS: [number, number, string][] = [[45, 50, 'Deletion 45 to 50'], [45, 55, 'Deletion 45 to 55'], [52, 52, 'Exon 52 alone'], [48, 50, 'Deletion 48 to 50'], [3, 9, 'Deletion 3 to 9']];
/** the right edge of an exon, by how many bases of a codon are left open */
const edge = (x: number, y: number, h: number, ph: number, down: boolean) => { const a = down ? y : y + h, b = down ? y + h : y; return ph === 0 ? `L${x} ${a}L${x} ${b}` : ph === 1 ? `L${x} ${a}L${x + 9} ${y + h / 2}L${x} ${b}` : `L${x} ${a}C${x + 13} ${a} ${x + 13} ${b} ${x} ${b}`; };
function Piece({ n, x, w, y, h, tone }: { n: number; x: number; w: number; y: number; h: number; tone: string }) {
  const l = phase(n), r = phase(n + 1); return <g><path d={`M${x} ${y}${edge(x + w, y, h, r, true)}${edge(x, y, h, l, false)}Z`} fill={tone} stroke="currentColor" strokeWidth={1} /><text x={x + w / 2 + 3} y={y + h / 2 + 4} fontSize={12} fontWeight={700} textAnchor="middle" fill="#ffffff">{n}</text></g>;
}
function FrameRule() {
  const [mode, setMode] = useState<'see' | 'quiz'>('see'); const [a0, setA] = useState(45); const [b0, setB] = useState(50); const [skip, setSkip] = useState<number[]>([]); const q = useQuiz<'dmd' | 'bmd'>(1); const quiz = mode === 'quiz'; const QR = rng(q.seed * 53 + 2); const qa = QR() < 0.7 ? 43 + Math.floor(QR() * 12) : 3 + Math.floor(QR() * 30), qb = Math.min(77, qa + Math.floor(QR() * 8));
  const a = quiz ? qa : a0, b = quiz ? qb : b0; const gone = span(a, b); const sk = quiz && !q.guess ? [] : skip.filter((e) => e === a - 1 || e === b + 1); const f = frame([...gone, ...sk]); const base = frame(gone); const fix = rescues(a, b); const right = base.inFrame ? 'bmd' : 'dmd'; const open = !quiz || !!q.guess;
  const left = span(1, 79).filter((e) => e < a && !sk.includes(e)).slice(-3), rest = span(1, 79).filter((e) => e > b && !sk.includes(e)).slice(0, 3); const ok = f.inFrame; const part = ok ? (11058 - f.lost) / 11058 : EXONS.slice(0, a - 1).reduce((s, v) => s + v, 0) / 11058; const W = 46, L0 = 20 + (3 - left.length) * W, mid = 20 + 3 * W + (ok ? 0 : 30); const reset = () => setSkip([]);
  return (
    <Frame id="frame-rule" title="The exon puzzle" sub="Each exon edge shows how many bases of a three-letter word are left open: flat 0, point 1, round 2. If the edges on both sides of the gap fit, the text stays readable." src={['mu-bladen', 'mu-frame', 'mu-grdmd', 'mu-ajmc']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'see', l: 'Cut and mend' }, { v: 'quiz', l: 'Predict' }]} onChange={(v) => { setMode(v); reset(); }} />
      {!quiz && <div className="mt-3 flex flex-wrap gap-1.5">{DELS.map(([x, y, l]) => <Chip key={l} on={x === a && y === b} onClick={() => { setA(x); setB(y); reset(); }}>{l}</Chip>)}</div>}
      <div className="mt-3 grid gap-4 md:grid-cols-[3fr_2fr]">
        <div className="min-w-0 space-y-2">
          <svg viewBox="0 0 360 210" className="h-auto w-full text-foreground" role="img" aria-label={`Exons ${a} to ${b} deleted, ${open ? (ok ? 'edges fit' : 'edges do not fit') : 'edges hidden'}`}>
            <title>{`Exons ${a} to ${b} deleted`}</title>
            <text x={10} y={12} fontSize={10} fill="currentColor">The gene, 79 exons, width by length</text>
            {EXONS.map((len, i) => { const x = 10 + (EXONS.slice(0, i).reduce((s, v) => s + v, 0) / 11058) * 340; const n = i + 1; const g = gone.includes(n), s = sk.includes(n); return <rect key={n} x={x} y={g || s ? 23 : 19} width={Math.max(1, (len / 11058) * 340 - 0.8)} height={g || s ? 14 : 22} fill={g ? 'none' : s ? hsl(40, 90, 50) : hsl(262, 45, n % 2 ? 50 : 62)} stroke={g ? hsl(350, 75, 52) : 'none'} strokeWidth={1} />; })}
            <text x={10} y={66} fontSize={10} fill="currentColor">{open ? 'What the message looks like at the gap' : 'The edges at the gap: will they fit?'}</text>
            {left.map((n, i) => <Piece key={n} n={n} x={L0 + i * W} w={W} y={76} h={38} tone={hsl(262, 45, 52)} />)}
            {rest.map((n, i) => <Piece key={n} n={n} x={mid + i * W} w={W} y={76} h={38} tone={ok ? hsl(262, 45, 52) : hsl(350, 55, 52)} />)}
            {open && !ok && <text x={mid - 11} y={100} fontSize={16} textAnchor="middle" fill={hsl(350, 75, 50)} fontWeight={700}>?</text>}
            <text x={20 + 3 * W + (ok ? 0 : 14)} y={130} fontSize={10} textAnchor="middle" fill="currentColor">{`${f.lost} bases missing${open ? `: ${Math.floor(f.lost / 3)} x 3${f.shift ? ` + ${f.shift}` : ''}` : ''}`}</text>
            {open && <><text x={10} y={156} fontSize={10} fill="currentColor">Protein made</text><rect x={10} y={162} width={340} height={14} rx={7} fill="none" stroke="currentColor" opacity={0.35} /><rect x={10} y={162} width={340 * part} height={14} rx={7} fill={ok ? hsl(145, 55, 42) : hsl(350, 65, 52)} />{!ok && <path d={`M${10 + 340 * part} 157V181`} stroke={hsl(350, 75, 50)} strokeWidth={2.5} />}<text x={10} y={194} fontSize={10} fill="currentColor">{ok ? `${Math.round(part * 100)}% of full length, both ends present` : `The reading breaks off soon after ${Math.round(part * 100)}%, and the stump is destroyed`}</text></>}
          </svg>
          {!quiz && <div className="grid gap-3 sm:grid-cols-2"><Slider label="First exon lost" value={a} min={2} max={77} onChange={(v) => { setA(v); if (v > b0) setB(v); reset(); }} /><Slider label="Last exon lost" value={b} min={a} max={78} onChange={(v) => { setB(v); reset(); }} /></div>}
        </div>
        <div className="min-w-0 space-y-3">
          {quiz && <Guess q={q} ask={`A boy has lost exon${a === b ? ` ${a}` : `s ${a} to ${b}`}. What do you predict?`} right={right} options={[{ v: 'dmd', l: 'Duchenne' }, { v: 'bmd', l: 'Becker' }]} />}
          {open && <><Verdict tone={ok ? 'ok' : 'stop'} title={ok ? (sk.length ? 'Mended: in frame' : 'In frame: Becker is likely') : 'Out of frame: Duchenne is likely'}>{ok ? `${f.lost} can be divided by 3, so the words after the gap stay the same.` : `${f.lost} divided by 3 leaves ${f.shift}. Every word after the gap is wrong, and a stop sign soon follows.`}</Verdict>
            <div><div className="mb-1 text-sm font-medium">Hide a neighbor exon</div><div className="flex flex-wrap gap-1.5">{[a - 1, b + 1].filter((e) => e > 1 && e < 79).map((e) => <Chip key={e} on={sk.includes(e)} onClick={() => setSkip(sk.includes(e) ? sk.filter((x) => x !== e) : [...sk, e])}>Skip {e} ({EXONS[e - 1]} bases)</Chip>)}</div></div>
            <p className="text-sm">{base.inFrame ? 'Nothing to mend: the frame is intact.' : fix.length ? `Skipping ${fix.join(' or ')} restores the frame.${fix.some((e) => DRUG[e]) ? ` Licensed for it: ${fix.filter((e) => DRUG[e]).map((e) => `${DRUG[e]} (exon ${e})`).join('; ')}, under accelerated approval.` : ' No drug is licensed for it.'}` : 'No single neighbor mends it.'}</p>
            <Note>About 7 to 9 in 100 patients do not follow the rule. Confirm with the dystrophin stain and the course.</Note></>}
          {quiz && q.guess && <Next onClick={() => { q.next(); reset(); }}>Next boy</Next>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2c. three builds ───────────── */
const BUILT: { k: RxKey; gene: string; em: string; child: string }[] = [
  { k: 'cores', gene: 'RYR1, mostly dominant', em: 'Myofibrils without mitochondria in the core', child: 'Late walking, hip weakness. Treat as at risk of malignant hyperthermia until the variant is settled.' },
  { k: 'minis', gene: 'RYR1 recessive, SELENON', em: 'Short zones of disordered myofibrils', child: 'Stiff spine and early breathing trouble suggest SELENON.' },
  { k: 'rods', gene: 'NEB in over half, then ACTA1', em: 'Dark rods that grow out of the Z-disc', child: 'Face, neck and breathing muscles are weak. Skip the trichrome and you miss it.' },
  { k: 'mtm', gene: 'MTM1, X-linked', em: 'Nucleus and mitochondria in the center, no myofibrils there', child: 'A floppy newborn boy on a ventilator. Test the mother too, and exclude congenital myotonic dystrophy.' },
  { k: 'dnm2', gene: 'DNM2, dominant', em: 'Strands of membrane fanning out from the nucleus', child: 'Milder and later, often drooping lids.' },
  { k: 'cftd', gene: 'ACTA1, TPM3, RYR1 and others', em: 'No specific change', child: 'A pattern, not an end point. Some later biopsies show rods.' },
  { k: 'normal', gene: 'none found on tissue', em: 'Regular myofibrils', child: 'Normal muscle in a floppy baby sends you to the brain, the nerve, the junction and the genes.' },
];
const TRIO: MStain[] = ['he', 'nadh', 'trichrome', 'atpase'];
function CongenitalTrio() {
  const [mode, setMode] = useState<'see' | 'quiz'>('see'); const [k, setK] = useState<RxKey>('cores'); const q = useQuiz<RxKey>(2); const quiz = mode === 'quiz'; const t = turn(BUILT, q.seed); const d = quiz ? t : BUILT.find((x) => x.k === k) ?? BUILT[0]; const open = !quiz || !!q.guess; const [big, setBig] = useState<MStain>('nadh'); const seed = quiz ? q.seed + 80 : 8; const rec = d.k === 'normal' ? rx('toddler') : rx(d.k);
  return (
    <Frame id="congenital-trio" title="Cores, rods, central nuclei" sub="Each fault hides on some stains and shouts on one. Compare four stains of the same spot." src={['mu-cong', 'mu-nix', 'mu-riazi']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'see', l: 'Learn' }, { v: 'quiz', l: 'Floppy baby quiz' }]} onChange={setMode} />
      {!quiz && <div className="mt-3 flex flex-wrap gap-1.5">{BUILT.map((x) => <Chip key={x.k} on={x.k === k} onClick={() => { setK(x.k); setBig(INF[x.k].best[0]); }}>{x.k === 'normal' ? 'Normal toddler' : INF[x.k].l}</Chip>)}</div>}
      <div className="mt-3 grid gap-4 md:grid-cols-[3fr_2fr]">
        <div className="min-w-0 space-y-2">
          <MuscleField rec={rec} seed={seed} stain={big} title={`${open ? INF[d.k].l : 'Mystery'}, ${MSTAINS[big].name}`} />
          <div className="grid grid-cols-4 gap-1.5">{TRIO.map((s) => <button key={s} type="button" aria-pressed={s === big} onClick={() => setBig(s)} className={cn('min-w-0 rounded-lg border p-0.5 text-center text-[11px]', s === big && 'ring-2 ring-primary')}><MuscleField rec={rec} seed={seed} stain={s} view={{ x: (rec.span ?? 600) * 0.2, y: (rec.span ?? 600) * 0.12, w: (rec.span ?? 600) * 0.45 }} title={MSTAINS[s].name} /><span className="block truncate">{MSTAINS[s].name.replace('Gomori ', '')}</span></button>)}</div>
        </div>
        <div className="min-w-0 space-y-3">
          {quiz && <Guess q={q} ask="What is wrong with the build?" right={t.k} options={BUILT.map((x) => ({ v: x.k, l: x.k === 'normal' ? 'Normal for age' : INF[x.k].l }))} />}
          {open ? <><Verdict tone={quiz ? (q.guess === t.k ? 'ok' : 'warn') : 'info'} title={d.k === 'normal' ? 'Normal for a toddler' : INF[d.k].l}>{d.k === 'normal' ? 'Small, even, mixed, with an intact network.' : INF[d.k].say}</Verdict><Rows rows={[['First genes', d.gene], ['Electron microscope', d.em]]} /><p className="text-sm">{d.child}</p></> : <Note>H&E often looks harmless. NADH shows zones, trichrome shows rods, ATPase shows which type is small.</Note>}
          {quiz && q.guess && <Next onClick={() => { q.next(); setBig('he'); }} />}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2d. Duchenne by years ───────────── */
function DmdYears() {
  const [age, setAge] = useState(5); const [ster, setSter] = useState(true); const at = dmdAt(age, ster, true); const [walks, setWalks] = useState(true); const now = dmdAt(age, ster, walks); const s = now.fiber; const rec = useMemo<Recipe>(() => { const sz = Math.max(12, s * 1.05); return { ...RX.dmd, span: Math.round(Math.max(220, Math.min(560, sz * 11))), size: [sz, sz, sz * 0.95], fibrosis: Math.round(now.scar * 100) / 100, fat: Math.round(now.fat * 100) / 100, nec: age < 14 ? 0.05 : 0.02, regen: age < 10 ? 0.09 : 0.03, gap: 1 + sz / 22 }; }, [s, now.scar, now.fat, age]);
  const X = (v: number) => 30 + (v / 25) * 310; const bar = (y: number, a: number, b: number, c: string, l: string, on: boolean) => <g key={l}><rect x={X(a)} y={y} width={Math.max(2, X(b) - X(a))} height={13} rx={4} fill={c} opacity={on ? 0.9 : 0.28} /><text x={X(a) + 4} y={y + 10} fontSize={10} fill={on ? '#ffffff' : 'currentColor'} fontWeight={600}>{l}</text></g>; const last = ster ? 16 : 13; const first = ster ? 12 : 10;
  return (
    <Frame id="dmd-years" title="Duchenne, year by year" sub="Move the age. Slide and timeline follow. The bands come from cohorts; the scar and fat between them are a model." src={['mu-wudmd', 'mu-cinrg', 'mu-szabo', 'mu-elev', 'mu-givi', 'mu-vamo', 'mu-grdmd']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><MuscleScope rec={rec} seed={7} stains={['he', 'trichrome', 'dystrophin', 'spectrin']} title={`Duchenne muscle at ${age} years`} tell={false} /></div>
        <div className="min-w-0 space-y-3">
          <Slider label="Age" value={age} min={1} max={25} unit=" years" onChange={setAge} />
          <div className="grid gap-2 sm:grid-cols-2"><Toggle label="On steroids" on={ster} onChange={setSter} /><Toggle label="Still walks" on={walks} onChange={setWalks} /></div>
          <svg viewBox="0 0 360 176" className="h-auto w-full text-foreground" role="img" aria-label="Timeline of Duchenne muscular dystrophy">
            <title>Timeline of Duchenne muscular dystrophy</title>
            {[0, 5, 10, 15, 20, 25].map((v) => <g key={v}><path d={`M${X(v)} 6V152`} stroke="currentColor" opacity={0.15} /><text x={X(v)} y={166} fontSize={10} textAnchor="middle" fill="currentColor">{v}</text></g>)}
            {bar(10, 2, 25, hsl(28, 70, 45), 'scar between fibers', age >= 2)}{bar(29, first, last, hsl(350, 65, 48), 'walking ends', age >= first)}{bar(48, 2, 25, hsl(262, 50, 50), 'vamorolone, from 2', age >= 2)}{bar(67, 4, last, hsl(200, 65, 42), 'gene transfer, walkers', now.open.includes('gene'))}{bar(86, 6, 25, hsl(160, 60, 34), 'givinostat, from 6', age >= 6)}
            <text x={X(0) + 2} y={118} fontSize={10} fill="currentColor">heart muscle disease, % of patients</text>{([[15, 23, 70], [20, 68, 93]] as const).map(([y, lo, hi]) => <g key={y}><rect x={X(y) - 27} y={124} width={54} height={9} rx={4} fill={hsl(5, 60, 50)} opacity={0.2} /><rect x={X(y) - 27 + lo * 0.54} y={124} width={(hi - lo) * 0.54} height={9} rx={4} fill={hsl(5, 70, 48)} /><text x={X(y)} y={146} fontSize={10} textAnchor="middle" fill="currentColor">{`${lo} to ${hi}%`}</text></g>)}
            <path d={`M${X(age)} 2V152`} stroke="currentColor" strokeWidth={2} />
          </svg>
          <Verdict tone={at.walk === 'walks' ? 'info' : at.walk === 'window' ? 'warn' : 'stop'} title={at.walk === 'walks' ? (age < 2 ? 'Before the signs' : 'The walking years') : at.walk === 'window' ? 'The years in which walking ends' : 'Arms, lungs and heart lead now'}>{at.walk === 'walks' ? (age < 2 ? 'The muscle is already ill at birth: CK is high from the start. In healthy newborns it peaks at 13 to 24 hours and is low from day 4, so a high screen is repeated after 72 hours.' : 'Fibers die and come back. Collagen between them is already raised at 2 years.') : at.walk === 'window' ? (ster ? 'With steroids the median age at loss of walking was 12 to 16 years across studies.' : 'The median was about 10 years in mixed groups, and by definition it happens before 13.') : 'Few fibers are left between scar and fat. A biopsy no longer helps.'}</Verdict>
          <p className="text-sm"><span className="font-medium">Open by age and label:</span> {now.open.length ? now.open.map((o) => ({ vamo: 'vamorolone', gene: 'delandistrogene (boxed liver warning, not with deletions in exon 8 or 9)', givi: 'givinostat' })[o as 'vamo']).join('; ') : 'none of the three yet'}. Exon skippers go by the mutation: try the <span className="font-medium">exon puzzle</span>.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3a. which myositis ───────────── */
type My = 'dm' | 'asys' | 'imnm' | 'ibm' | 'dysf';
const MSTN: MStain[] = ['mhc1', 'mhc2', 'c5b9', 'mxa', 'p62', 'alkphos', 'cox-sdh', 'dysferlin'];
interface MyInfo { l: string; rows: Partial<Record<MStain, string>>; he: string; key: MStain; next: string }
const MY: Record<My, MyInfo> = {
  dm: { l: 'Dermatomyositis', he: 'small fibers at the bundle edge', key: 'mxa', next: 'TIF1-gamma, Mi-2, NXP-2, MDA5 and SAE antibodies', rows: { mhc1: 'strongest at the edge', mhc2: 'mostly negative', c5b9: 'on capillaries', mxa: 'edge fibers', p62: 'little', alkphos: 'septum dark in Mi-2', 'cox-sdh': 'some pale edge fibers', dysferlin: 'kept' } },
  asys: { l: 'Antisynthetase syndrome', he: 'dead fibers at the bundle edge, torn perimysium', key: 'mhc2', next: 'Jo-1 and the other synthetase antibodies, and a lung scan', rows: { mhc1: 'strongest at the edge', mhc2: 'edge fibers', c5b9: 'membranes at the edge', mxa: 'negative', p62: 'little', alkphos: 'dark septum', 'cox-sdh': 'fits age', dysferlin: 'kept' } },
  imnm: { l: 'Necrotizing myopathy', he: 'scattered dead and blue fibers, few lymphocytes', key: 'p62', next: 'anti-HMGCR and anti-SRP', rows: { mhc1: 'weak, patchy', mhc2: 'negative', c5b9: 'scattered membranes', mxa: 'negative', p62: 'fine dust', alkphos: 'blue fibers only', 'cox-sdh': 'fits age', dysferlin: 'kept' } },
  ibm: { l: 'Inclusion body myositis', he: 'lymphocytes round living fibers, vacuoles', key: 'mhc2', next: 'strength of finger flexors and quadriceps, anti-cN1A', rows: { mhc1: 'nearly all fibers', mhc2: 'nearly all fibers', c5b9: 'little', mxa: 'negative', p62: 'coarse lumps', alkphos: 'little', 'cox-sdh': 'blue fibers beyond age', dysferlin: 'kept' } },
  dysf: { l: 'Dystrophy with inflammation', he: 'scar, mixed sizes, some lymphocytes', key: 'dysferlin', next: 'the DYSF gene', rows: { mhc1: 'scattered fibers', mhc2: 'negative', c5b9: 'scattered membranes', mxa: 'negative', p62: 'little', alkphos: 'blue fibers only', 'cox-sdh': 'fits age', dysferlin: 'absent' } },
};
const PEOPLE: { a: My; k: RxKey; who: string }[] = [
  { a: 'dm', k: 'dm', who: 'Woman, 52. Weak shoulders, purple eyelids. CK 900 U/L.' }, { a: 'dm', k: 'jdm', who: 'Boy, 7. No longer climbs stairs. Scaly knuckles. CK 260 U/L.' }, { a: 'asys', k: 'asys', who: 'Man, 44. Dry cough, sore finger joints, weak thighs. CK 5,200 U/L.' }, { a: 'imnm', k: 'imnm', who: 'Woman, 63. Statin stopped 4 months ago, still getting weaker. CK 9,800 U/L.' },
  { a: 'imnm', k: 'imnm', who: 'Girl, 11. Weak hips for a year, thought to be a limb-girdle dystrophy. CK 12,000 U/L.' }, { a: 'ibm', k: 'ibm', who: 'Man, 69. Cannot open jars, falls on stairs. CK 480 U/L.' }, { a: 'dysf', k: 'dysf', who: 'Woman, 23. Cannot stand on tiptoe. Steroids did nothing. CK 10,500 U/L.' }, { a: 'dm', k: 'dm', who: 'Man, 67. Weakness first, no rash yet. CK 1,400 U/L.' },
];
function PreTest() {
  const [p, setP] = useState(40); const pos = predictive(0.71, 0.98, p / 100).ppv, neg = 1 - predictive(0.71, 0.98, p / 100).npv; const at = predictive(0.47, 0.98, p / 100); const row = (l: string, a: number, b: number) => <div key={l}><div className="flex justify-between text-sm"><span>{l}</span><span className="tabular-nums">{Math.round(a * 100)} in 100</span></div><div className="h-2.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full" style={{ width: `${a * 100}%`, background: hsl(b) }} /></div></div>;
  return <div className="space-y-2 rounded-xl border p-3"><div className="text-sm font-semibold">What MxA does to your suspicion</div><Slider label="Chance of dermatomyositis before the stain" value={p} min={5} max={95} step={5} unit="%" onChange={setP} /><div className="space-y-2">{row('MxA positive', pos, 5)}{row('MxA negative', neg, 210)}{row('No edge atrophy on H&E', 1 - at.npv, 262)}</div><Note>From 34 patients with dermatomyositis and 120 with other myositis: MxA 71% sensitive, 98% specific; edge atrophy 47% and 98%. A negative stain lowers the chance but does not end the matter.</Note></div>;
}
function MyositisId() {
  const q = useQuiz<My>(1); const t = turn(PEOPLE, q.seed); const [seen, setSeen] = useState<MStain[]>(['he']); const [s, setS] = useState<MStain>('he'); const rec = rx(t.k); const d = MY[t.a]; const open = !!q.guess; const order = (v: MStain) => { setSeen((o) => (o.includes(v) ? o : [...o, v])); setS(v); }; const rest = MSTN.filter((v) => !seen.includes(v)); const spent = seen.length - 1;
  return (
    <Frame id="myositis-id" title="Which myositis?" sub="Read the H&E, order as few stains as you can, then name it. Each patient is generated." src={['mu-path23', 'mu-uruha', 'mu-tanboon', 'mu-ibm24', 'mu-imnm', 'mu-barresi']}>
      <p className="mb-3 rounded-xl bg-muted/60 px-3 py-2 text-sm font-medium">{t.who}</p>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <div className="min-w-0"><MuscleScope key={q.seed} rec={rec} seed={q.seed + 100} stain={s} onStain={setS} stains={seen} title={open ? d.l : 'Mystery myositis'} tell={open} /></div>
        <div className="min-w-0 space-y-3">
          {!open && <div><div className="mb-1.5 flex justify-between text-sm"><span className="font-medium">Order a stain</span><span className="text-xs text-muted-foreground">{spent} ordered</span></div><div className="flex flex-wrap gap-1.5">{rest.map((v) => <Chip key={v} on={false} onClick={() => order(v)}>{MSTAINS[v].name}</Chip>)}{!rest.length && <Note>All are on the table.</Note>}</div></div>}
          <Guess q={q} ask="Your class?" right={t.a} options={(Object.keys(MY) as My[]).map((v) => ({ v, l: MY[v].l }))} />
          {open && q.guess && <><Verdict tone={q.guess === t.a ? 'ok' : 'warn'} title={`${d.l}${q.guess === t.a ? `, with ${spent} stain${spent === 1 ? '' : 's'}` : ''}`}>H&E: {d.he}. {MSTAINS[d.key].name}: {d.rows[d.key]}. Next: {d.next}.{q.guess !== t.a && ` ${MY[q.guess].l} would show ${MSTAINS[MY[q.guess].key].name}: ${MY[q.guess].rows[MY[q.guess].key]}.`}</Verdict><div className="flex flex-wrap gap-2">{!seen.includes(d.key) && <Button variant="outline" onClick={() => order(d.key)}>Show {MSTAINS[d.key].name}</Button>}<Next onClick={() => { q.next(); setSeen(['he']); setS('he'); }}>Next patient</Next></div></>}
        </div>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-[3fr_2fr]">
        {open ? <div className="min-w-0 overflow-x-auto"><table className="w-full min-w-[30rem] text-left text-xs"><thead><tr className="border-b"><th className="py-1 pr-2">Stain</th>{(Object.keys(MY) as My[]).map((v) => <th key={v} className={cn('px-1.5 py-1', v === t.a && 'bg-primary/15')}>{MY[v].l}</th>)}</tr></thead><tbody>{MSTN.map((r) => <tr key={r} className="border-b border-dashed"><th className="py-1 pr-2 font-medium">{MSTAINS[r].name}</th>{(Object.keys(MY) as My[]).map((v) => <td key={v} className={cn('px-1.5 py-1 align-top', v === t.a && 'bg-primary/10', MY[v].key === r && 'font-semibold')}>{MY[v].rows[r]}</td>)}</tr>)}</tbody></table></div> : <Note>The full table of patterns opens after your answer. Ask where the damage sits: the edge, at random, or round living fibers.</Note>}
        <PreTest />
      </div>
      <p className="mt-3 text-sm">Membrane loss belongs to <Go id="dystrophy">the dystrophies</Go>. Rheum Master covers antibodies, lungs and treatment.</p>
    </Frame>
  );
}

/* ───────────── 3b. what is in the hole ───────────── */
type Hole = 'rimmed' | 'mcardle' | 'pompe' | 'lipid' | 'ice';
const HOLES: { k: Hole; l: string; who: string; say: string; key: MStain; r: Partial<Record<MStain, string>> }[] = [
  { k: 'rimmed', l: 'Rimmed vacuole', who: 'Man, 34. Foot drop on both sides.', key: 'trichrome', say: 'Red grains line the hole. Seen in inclusion body myositis, but also in several inherited myopathies. At 34, without lymphocytes, go to the genes.', r: { trichrome: 'red rim', pas: 'empty', oro: 'empty', acidphos: 'some red', phos: 'kept' } },
  { k: 'mcardle', l: 'McArdle disease', who: 'Girl, 15. Cramps in the first minutes of sport.', key: 'phos', say: 'Glycogen sits in blebs under the membrane, and the phosphorylase stain is blank. That blank is specific. Gene: PYGM.', r: { trichrome: 'pale blebs', pas: 'magenta blebs at the edge', oro: 'empty', acidphos: 'quiet', phos: 'absent' } },
  { k: 'pompe', l: 'Pompe disease', who: 'Boy, 2. Floppy, big heart.', key: 'acidphos', say: 'The holes hold glycogen and light up for acid phosphatase, so they are lysosomes. Enzyme: acid alpha-glucosidase, from a blood spot.', r: { trichrome: 'holes', pas: 'magenta in the holes', oro: 'empty', acidphos: 'bright red', phos: 'kept' } },
  { k: 'lipid', l: 'Lipid storage', who: 'Woman, 27. Weak within weeks, vomiting.', key: 'oro', say: 'Countless small drops, mostly in type 1 fibers, red on oil red O. Look for ETFDH disease: it often answers to riboflavin.', r: { trichrome: 'tiny holes', pas: 'empty', oro: 'packed red drops', acidphos: 'quiet', phos: 'kept' } },
  { k: 'ice', l: 'Ice crystals', who: 'Man, 50. Muscle ache. The freezer was late.', key: 'pas', say: 'Holes in nearly all fibers that stay empty with every stain. Thaw and refreeze the block, and do not invent a disease.', r: { trichrome: 'empty', pas: 'empty', oro: 'empty', acidphos: 'quiet', phos: 'kept' } },
];
const HST: MStain[] = ['trichrome', 'pas', 'oro', 'acidphos', 'phos'];
function VacuoleId() {
  const [mode, setMode] = useState<'quiz' | 'count'>('quiz'); const q = useQuiz<Hole>(3); const t = turn(HOLES, q.seed); const [seen, setSeen] = useState<MStain[]>(['he']); const [s, setS] = useState<MStain>('he'); const open = !!q.guess; const order = (v: MStain) => { setSeen((o) => (o.includes(v) ? o : [...o, v])); setS(v); }; const [age, setAge] = useState(44); const [rag, setRag] = useState(1); const [cox, setCox] = useState(3); const m = mito(age, rag, Math.max(rag, cox)); const mrec = useMemo<Recipe>(() => ({ size: [44, 46, 42], ...(rag ? { rag: rag / 100 } : {}), ...(cox ? { cox0: cox / 100 } : {}) }), [rag, cox]);
  return (
    <Frame id="vacuole-id" title="What is in the hole?" sub="An empty space on H&E is a question. Spend as few stains as you can. Second mode: how many ragged red fibers does the age allow?" src={['mu-mcard', 'mu-pompe', 'mu-lipid', 'mu-advice', 'mu-mitot', 'mu-nix']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'quiz', l: 'Name the hole' }, { v: 'count', l: 'Mitochondria by age' }]} onChange={setMode} />
      {mode === 'quiz' ? <div className="mt-3 grid gap-4 md:grid-cols-[3fr_2fr]">
        <div className="min-w-0"><MuscleScope key={q.seed} rec={rx(t.k)} seed={q.seed + 40} stain={s} onStain={setS} stains={seen} title={open ? t.l : 'Mystery vacuoles'} tell={open} /></div>
        <div className="min-w-0 space-y-3">
          <p className="rounded-xl bg-muted/60 px-3 py-2 text-sm font-medium">{t.who}</p>
          {!open && <div><div className="mb-1.5 flex justify-between text-sm"><span className="font-medium">Order a stain</span><span className="text-xs text-muted-foreground">{seen.length - 1} ordered</span></div><div className="flex flex-wrap gap-1.5">{HST.filter((v) => !seen.includes(v)).map((v) => <Chip key={v} on={false} onClick={() => order(v)}>{MSTAINS[v].name}</Chip>)}</div></div>}
          <Guess q={q} ask="What fills the space?" right={t.k} options={HOLES.map((h) => ({ v: h.k, l: h.l }))} />
          {open && <><Verdict tone={q.guess === t.k ? 'ok' : 'warn'} title={t.l}>{t.say}</Verdict><Rows rows={HST.map((v) => [MSTAINS[v].name, t.r[v]])} /><div className="flex flex-wrap gap-2">{!seen.includes(t.key) && <Button variant="outline" onClick={() => order(t.key)}>Show {MSTAINS[t.key].name}</Button>}<Next onClick={() => { q.next(); setSeen(['he']); setS('he'); }} /></div></>}
        </div>
      </div> : <div className="mt-3 grid gap-4 md:grid-cols-[3fr_2fr]">
        <div className="min-w-0"><MuscleScope rec={mrec} seed={14} stains={['cox-sdh', 'trichrome', 'sdh', 'cox']} title="Muscle with your counts" /></div>
        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap gap-1.5">{([['Healthy, 75', 75, 0, 3], ['Doubtful, 35', 35, 1, 1], ['Girl, 12', 12, 1, 1], ['Clear case, 41', 41, 5, 9]] as const).map(([l, a, r, c]) => <Chip key={l} on={age === a && rag === r && cox === c} onClick={() => { setAge(a); setRag(r); setCox(c); }}>{l}</Chip>)}</div>
          <Slider label="Age" value={age} min={1} max={90} unit=" years" onChange={setAge} /><Slider label="Ragged red fibers" value={rag} min={0} max={10} step={0.5} unit="%" onChange={setRag} /><Slider label="COX-negative fibers" value={cox} min={0} max={20} step={0.5} unit="%" onChange={setCox} hint="Ragged red fibers usually lack COX and count here too" />
          <Verdict tone={m.level === 'major' ? 'stop' : m.level === 'minor' ? 'warn' : 'ok'} title={m.level === 'none' ? 'Within what the age allows' : `${m.level === 'major' ? 'Major' : 'Minor'} criterion met`}>Because {m.why}.{age < 16 ? ' In a child, normal counts do not exclude the disease: over 90% of defects sit in nuclear genes, and heaping was absent in 35%.' : ''}</Verdict>
          <Note>The picture shows at least one such fiber as soon as a count is above zero.</Note>
        </div>
      </div>}
    </Frame>
  );
}

/* ───────────── 3c. the forearm test ───────────── */
type Arm = 'healthy' | 'mcardle' | 'weak';
const curve = (w: Arm, t: number) => { if (w !== 'weak') return forearm(w, t); const h = forearm('healthy', t); return { lactate: 1 + (h.lactate - 1) * 0.07, ammonia: 40 + (h.ammonia - 40) * 0.07 }; };
const ARMS: Record<Arm, { l: string; say: string; h: number }> = { healthy: { l: 'Healthy', say: 'Lactate climbs several times over its start, ammonia a little. Glycogen is being burned.', h: 150 }, mcardle: { l: 'McArdle', say: 'Lactate stays flat or dips while ammonia soars. The hand worked, but glycogen stayed locked. Go to PYGM. Debrancher disease (type III) can look the same.', h: 350 }, weak: { l: 'Weak squeeze', say: 'Neither rises. The hand did not work hard enough, so the test says nothing. Repeat it.', h: 40 } };
const TIMES = [0, 1, 2, 3, 5, 10];
function ForearmPlot({ sets, t, dots }: { sets: Arm[]; t: number; dots?: { min: number; lactate: number; ammonia: number }[] }) {
  const pts = Array.from({ length: 61 }, (_, i) => i / 6).filter((v) => v <= t + 1e-6);
  return <div className="grid gap-2 sm:grid-cols-2">{([['lactate', 'lactate, mmol/L', 7, [0, 2, 4, 6]], ['ammonia', 'ammonia, µmol/L', 260, [0, 100, 200]]] as const).map(([k, l, top, tk]) => <div key={k} className="min-w-0"><Plot w={300} h={210} x={[0, 10]} y={[0, top]} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[...tk]} xLabel="minutes after the squeeze starts" yLabel={l} title={`${l} over 10 minutes`}>{(sx, sy) => <><rect x={sx(0)} width={sx(1) - sx(0)} y={sy(top)} height={sy(0) - sy(top)} fill={hsl(40, 80, 50)} opacity={0.18} />{sets.map((w) => <path key={w} d={pathOf(pts.map((v) => [v, curve(w, v)[k]] as [number, number]), sx, sy)} fill="none" stroke={hsl(ARMS[w].h, 65, 45)} strokeWidth={2.6} strokeDasharray={w === 'mcardle' ? '7 3' : undefined} />)}{dots?.map((p) => <circle key={p.min} cx={sx(p.min)} cy={sy(Math.min(top, p[k]))} r={4.5} fill={hsl(262, 60, 52)} />)}</>}</Plot></div>)}</div>;
}
function RhabdoOrStore() {
  const [mode, setMode] = useState<'see' | 'quiz'>('see'); const clock = useClock({ rate: 1.6, max: 10 }); const q = useQuiz<Arm>(2); const who = turn(Object.keys(ARMS) as Arm[], q.seed); const dots = useMemo(() => { const R = rng(q.seed * 37 + 4); const k = 0.9 + R() * 0.2; return TIMES.map((min) => { const c = curve(who, min); return { min, lactate: Math.round(Math.max(0.3, (1 + (c.lactate - 1) * k) * (0.95 + R() * 0.1)) * 10) / 10, ammonia: Math.round((40 + (c.ammonia - 40) * k) * (0.94 + R() * 0.12)) }; }); }, [q.seed, who]); const top = (k: 'lactate' | 'ammonia') => Math.max(...dots.map((d) => d[k])); const ratio = (top('lactate') * 1000) / Math.max(1, top('ammonia')); const t = clock.t; const h = forearm('healthy', t), c = forearm('mcardle', t);
  return (
    <Frame id="rhabdo-or-store" title="Locked glycogen: the forearm test" sub="One minute of hard squeezing, then blood from the same arm. Curves pass through the published peaks; between them they are a model." src={['mu-fore', 'mu-fore15', 'mu-mcard']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'see', l: 'Run the test' }, { v: 'quiz', l: 'Read a result' }]} onChange={setMode} />
      <div className="mt-3 grid gap-4 md:grid-cols-[3fr_2fr]">
        <div className="min-w-0 space-y-3">
          {mode === 'see' ? <><ForearmPlot sets={['healthy', 'mcardle']} t={t} /><div className="flex flex-wrap items-center gap-2"><Button onClick={() => { if (clock.t >= 10) clock.setT(0); clock.setRunning(!clock.running); }}>{clock.running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {clock.running ? 'Pause' : 'Squeeze'}</Button><Button variant="outline" onClick={clock.reset}><RotateCcw className="h-4 w-4" /> Reset</Button><span className="text-xs text-muted-foreground">Solid: healthy. Dashed: McArdle. Yellow: the squeeze.</span></div><Slider label="Minute" value={Math.round(t * 10) / 10} min={0} max={10} step={0.1} onChange={(v) => { clock.setRunning(false); clock.setT(v); }} /></> : <><ForearmPlot sets={q.guess ? [who] : []} t={10} dots={dots} /><div className="overflow-x-auto"><table className="w-full min-w-[18rem] text-right text-xs tabular-nums"><thead><tr className="border-b"><th className="py-1 text-left">Minute</th>{dots.map((d) => <th key={d.min}>{d.min}</th>)}</tr></thead><tbody><tr className="border-b border-dashed"><th className="py-1 text-left font-medium">Lactate</th>{dots.map((d) => <td key={d.min}>{d.lactate.toFixed(1)}</td>)}</tr><tr><th className="py-1 text-left font-medium">Ammonia</th>{dots.map((d) => <td key={d.min}>{d.ammonia}</td>)}</tr></tbody></table></div></>}
        </div>
        <div className="min-w-0 space-y-3">
          {mode === 'see' ? <><div className="grid grid-cols-2 gap-2"><Stat label="Healthy lactate" value={h.lactate.toFixed(1)} tone="ok" /><Stat label="McArdle lactate" value={c.lactate.toFixed(1)} tone="warn" /><Stat label="Healthy ammonia" value={h.ammonia.toFixed(0)} /><Stat label="McArdle ammonia" value={c.ammonia.toFixed(0)} tone="warn" /></div>
            <Verdict tone="info" title={t < 1 ? 'Squeezing' : t < 4 ? 'The peak' : 'Recovery'}>{t < 1 ? 'The first minute runs on glycogen. In McArdle the key is missing, and this is when the cramps come.' : t < 4 ? 'Healthy lactate is up by 4.4 mmol/L, in McArdle down by 0.4. Peak lactate over peak ammonia: 42 against 5, without overlap.' : 'Go on gently for about 10 minutes and the pulse of a McArdle patient falls again: the second wind. Blood now brings other fuel.'}</Verdict>
            <div className="grid grid-cols-2 gap-2">{(['normal', 'mcardle'] as RxKey[]).map((k) => <figure key={k} className="min-w-0"><MuscleField rec={rx(k)} seed={2} stain="phos" title={`Phosphorylase, ${INF[k].l}`} /><figcaption className="mt-0.5 text-xs text-muted-foreground">Phosphorylase: {k === 'normal' ? 'healthy' : 'McArdle'}</figcaption></figure>)}</div></> : <>
            <Guess q={q} ask="What does the arm tell you?" right={who} options={(Object.keys(ARMS) as Arm[]).map((v) => ({ v, l: ARMS[v].l }))} />
            {q.guess ? <><Verdict tone={q.guess === who ? 'ok' : 'warn'} title={ARMS[who].l}>{ARMS[who].say}</Verdict><Rows rows={[['Lactate rise', `${(top('lactate') - dots[0].lactate).toFixed(1)} mmol/L`], ['Ammonia rise', `${top('ammonia') - dots[0].ammonia} µmol/L`], ['Peak lactate over ammonia', ratio.toFixed(0)]]} />{who === 'weak' && <Note>The ratio means nothing when nothing rose.</Note>}<Next onClick={q.next}>Next arm</Next></> : <Note>First ammonia: did the hand work? Then lactate: did glycogen burn?</Note>}</>}
        </div>
      </div>
    </Frame>
  );
}

export const TOOLS_MU: Record<string, () => ReactElement> = {
  'fiber-lab': () => <FiberLab />,
  'nerve-or-muscle': () => <NerveOrMuscle />,
  'regrouping': () => <Regrouping />,
  'fiber-size': () => <FiberSize />,
  'membrane-chain': () => <MembraneChain />,
  'frame-rule': () => <FrameRule />,
  'congenital-trio': () => <CongenitalTrio />,
  'dmd-years': () => <DmdYears />,
  'myositis-id': () => <MyositisId />,
  'vacuole-id': () => <VacuoleId />,
  'rhabdo-or-store': () => <RhabdoOrStore />,
};
