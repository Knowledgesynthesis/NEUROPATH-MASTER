/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Check, Shuffle, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Crowd } from '@/components/care/Crowd';
import { Scope } from '@/components/micro/Scope';
import { Slide, type Hit } from '@/components/micro/Slide';
import { TISSUES, field } from '@/micro';
import { count, type View } from '@/micro/tissue';
import { STAINS, stain as dyeOf } from '@/micro/stains';
import { DOTTED, dotsMake, makeMyxo, makePlexus, pfMake, ringMake, type Ring } from '@/micro/recipes/ep';
import { rng } from '@/lib/skin';
import { cn } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import { FILUM, GLASS_MM2, GROUPS, PANEL, SPINE, TUM, cohort, cutRatio, epCase, familyCase, fitsAge, k27Slide, mayWrite, perTen, pfaRisk, pick, plexCase, plexFeatures, spineList, split, stillFits, tp53Flag, type Dx, type FStain, type Filum, type GroupId, type K27, type Level, type Place, type PlexDx, type Setting, type Site, type TestId } from '@/lib/clinical/ep';

const hsl = (h: number, s = 65, l = 50) => `hsl(${h} ${s}% ${l}%)`;
const nm = (s: string) => STAINS[s]?.name ?? s;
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
const Pair = ({ a, b }: { a: ReactNode; b: ReactNode }) => <div className="mt-3 grid gap-4 md:grid-cols-2"><div className="min-w-0">{a}</div><div className="min-w-0 space-y-3">{b}</div></div>;
const MID: View = { x: 170, y: 127, w: 380 };
/** keyboard and click for a drawn button */
const press = (f: () => void) => ({ role: 'button' as const, tabIndex: 0, onClick: f, onKeyDown: (e: { key: string; preventDefault: () => void }) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } } });

/* ───────────── 1a. rings and rosettes ───────────── */
const RING: Record<Ring, { l: string; core: string; cue: string; means: string }> = {
  true: { l: 'True ependymal rosette', core: 'an open lumen', cue: 'One row of cells round a clean empty space, with a crisp inner rim.', means: 'Ependymal tumor. Specific, but missing from most of them.' },
  pseudo: { l: 'Perivascular pseudorosette', core: 'a blood vessel', cue: 'A vessel in the middle, a pink collar without nuclei, then the crowd.', means: 'Ependymoma first. Other gliomas and medulloblastoma can make it too.' },
  homer: { l: 'Homer Wright rosette', core: 'a tangle of fibrils', cue: 'A ring of dark nuclei round pink fibrils: no hole, no vessel.', means: 'Neuroblastic differentiation, as in medulloblastoma.' },
  flexner: { l: 'Flexner-Wintersteiner rosette', core: 'a small lumen with cell tips in it', cue: 'Tall cells round a tiny lumen, with tips that poke inside.', means: 'Retinoblastoma and pineoblastoma.' },
  multi: { l: 'Multilayered rosette', core: 'a slit or small lumen', cue: 'Count the rows: several layers of dark nuclei round one lumen.', means: 'Embryonal tumor with multilayered rosettes (ETMR).' },
};
const RINGS = Object.keys(RING) as Ring[];
/** what sits in the middle, drawn large */
function Core({ t }: { t: Ring }) {
  const rows = t === 'multi' ? 3 : 1; const r0 = t === 'pseudo' ? 50 : t === 'flexner' ? 26 : 34; const hue = t === 'true' || t === 'pseudo' ? 285 : 235;
  return (
    <svg viewBox="0 0 200 170" className="mx-auto h-auto w-full max-w-[220px]" role="img" aria-label={`Drawing: ${RING[t].l}`}><title>{`Drawing: ${RING[t].l}`}</title>
      {Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2; const c = Math.cos(a), s = Math.sin(a); const from = t === 'pseudo' ? 13 : t === 'homer' ? 3 : t === 'flexner' ? 10 : 17; return <line key={i} x1={100 + c * from} y1={85 + s * from} x2={100 + c * (r0 - 3)} y2={85 + s * (r0 - 3)} stroke={hsl(335, 55, 65)} strokeWidth={t === 'homer' || t === 'pseudo' ? 1.6 : 5} strokeOpacity={0.75} />; })}
      {t === 'pseudo' && <><circle cx={100} cy={85} r={12} fill={hsl(0, 65, 75)} stroke={hsl(340, 60, 42)} strokeWidth={3} /><circle cx={97} cy={83} r={4} fill={hsl(0, 75, 50)} /><circle cx={104} cy={88} r={3.5} fill={hsl(0, 75, 50)} /></>}
      {(t === 'true' || t === 'multi' || t === 'flexner') && <circle cx={100} cy={85} r={t === 'flexner' ? 9 : 17} fill="hsl(var(--card))" stroke={hsl(hue)} strokeWidth={2.5} />}
      {Array.from({ length: rows }, (_, j) => { const r = r0 + 5 + j * 14; const n = Math.round(r / (t === 'pseudo' ? 2.9 : 2.5)); return Array.from({ length: n }, (_, i) => { const a = ((i + (j % 2) / 2) / n) * 360; const k = (a * Math.PI) / 180; return <ellipse key={`${j}-${i}`} cx={100 + Math.cos(k) * r} cy={85 + Math.sin(k) * r} rx={7} ry={4.6} transform={`rotate(${a} ${100 + Math.cos(k) * r} ${85 + Math.sin(k) * r})`} fill={hsl(hue, 50, 48)} />; }); })}
    </svg>
  );
}
function VineTool() {
  const [mode, setMode] = useState<'quiz' | 'cut'>('quiz'); const q = useQuiz<Ring>(1); const right = pick(rng(q.seed * 17 + 3), RINGS); const [deg, setDeg] = useState(40);
  const half = Math.round(Math.min(78, 13 * (cutRatio(deg) - 1)));
  return (
    <Frame id="vine-or-ring" title="Vine or ring?" sub="Look at what sits in the middle. Then tilt the knife and watch a round collar become a long sleeve. Generated slides." src={['ep-poe', 'ep-rev']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'quiz', l: 'Name the ring' }, { v: 'cut', l: 'Tilt the knife' }]} onChange={setMode} />
      {mode === 'quiz' ? <Pair a={<Scope key={`r${q.seed}`} tissue={`ep-ring-${right}`} make={ringMake(right)} seed={q.seed} stains={q.guess ? ['he', 'gfap', 'ema', 'syn'] : ['he']} start={{ x: 270, y: 202.5, w: 180 }} labels={false} title="Mystery rosette" />}
        b={<><Guess q={q} ask="What is in the center of the picture?" options={RINGS.map((v) => ({ v, l: RING[v].l }))} right={right} />{q.guess ? <><Verdict tone={q.guess === right ? 'ok' : 'warn'} title={RING[right].l}>{RING[right].cue} Middle: {RING[right].core}.</Verdict><div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-3"><Core t={right} /><p className="text-sm">{RING[right].means}</p></div><Next onClick={q.next} /></> : <Note>Three questions solve it. Is there a hole, a vessel, or only fibrils? How many rows of nuclei? Do cell tips poke into the hole?</Note>}</>} />
        : <Pair a={<><Slide tissue={`ep-tilt-${half}`} make={ringMake('pseudo', half)} seed={5} view={MID} title={`Pseudorosette cut at ${deg} degrees`} /><Note>The central figure follows the slider. The vessels round it stay as they are.</Note></>}
          b={<><Slider label="Angle between knife and vessel" value={deg} min={10} max={90} step={5} unit="°" onChange={setDeg} hint="90 = straight across, 10 = almost along the vessel" />
            <svg viewBox="0 0 360 150" className="h-auto w-full" role="img" aria-label={`A knife at ${deg} degrees to the vessel`}><title>{`A knife at ${deg} degrees to the vessel`}</title>
              <g><rect x={20} y={48} width={200} height={54} rx={8} fill={hsl(335, 55, 70)} fillOpacity={0.45} /><rect x={12} y={68} width={216} height={14} rx={7} fill={hsl(0, 65, 55)} />{Array.from({ length: 11 }, (_, i) => [42, 108].map((y) => <ellipse key={`${i}${y}`} cx={30 + i * 18} cy={y} rx={6} ry={4.5} fill={hsl(285, 45, 48)} />))}</g>
              <g transform={`rotate(${-deg} 120 75)`}><line x1={36} y1={75} x2={204} y2={75} stroke="currentColor" strokeWidth={2.5} strokeDasharray="6 4" /></g>
              <text x={120} y={145} fontSize={11} textAnchor="middle" fill="currentColor">vessel with its collar; dashed = knife</text>
              <ellipse cx={298} cy={70} rx={Math.min(56, 14 * cutRatio(deg))} ry={14} fill={hsl(0, 65, 55)} fillOpacity={0.6} stroke={hsl(0, 65, 40)} /><text x={298} y={112} fontSize={11} textAnchor="middle" fill="currentColor">{`${cutRatio(deg).toFixed(1)} x as long as wide`}</text>
            </svg>
            <Verdict tone="info" title={deg >= 75 ? 'Round collar: the textbook pseudorosette' : deg >= 35 ? 'Oval collar: same structure, tilted' : 'Long sleeve: a vessel cut lengthwise'}>{deg >= 35 ? 'The nucleus-free zone stays equally wide all the way round.' : 'Do not search for circles only. Parallel rows of nuclei that stand off from a long vessel mean the same thing.'} A tube cut at this angle is {cutRatio(deg).toFixed(1)} times as long as wide.</Verdict>
            <Note>More on all rings: <Go id="rosettes">rosettes</Go>.</Note></>} />}
    </Frame>
  );
}

/* ───────────── 1b. EMA dots ───────────── */
function DotTool() {
  const [seed, setSeed] = useState(1); const n = 3 + Math.floor(rng(seed * 19 + 1)() * 6); const make = useMemo(() => dotsMake(n), [n]); const key = `ep-dots-${n}`; const [got, setGot] = useState<string[]>([]); const [bad, setBad] = useState(0); const [done, setDone] = useState(false); const [st, setSt] = useState('ema'); const [say, setSay] = useState('Tap every cell with a brown dot or ring.'); const id = (c: { x: number; y: number }) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`;
  const all = field(key, seed, make).cells.filter((c) => c.k.name === DOTTED.name);
  const tap = (h: Hit) => { const c = h.cell; if (done || !c) return; const k = id(c); if (got.includes(k)) { setSay('You have that one already.'); return; } if (c.k.name === DOTTED.name) { const more = [...got, k]; setGot(more); setSay(more.length === all.length ? 'All found.' : 'Yes: a microlumen between cells.'); if (more.length === all.length) setDone(true); } else { setBad((v) => v + 1); setSay(c.k.name === 'macrophage with iron' ? 'That is a macrophage full of iron: many coarse grains, gold-brown on H&E and blue with Prussian blue. Not EMA.' : 'No dot in that cell. Zoom in one step.'); } };
  const marks = all.filter((c) => done || got.includes(id(c))).map((c) => ({ x: c.x, y: c.y, r: 8, hue: got.includes(id(c)) ? 150 : 20 }));
  return (
    <Frame id="dot-finder" title="Find the EMA dots" sub="High power on a generated ependymoma. The dots are the microscopic lumens of the tumor, and a few brown macrophages try to fool you." src={['ep-poe', 'ep-yap']}>
      <Pair a={<Scope key={seed} tissue={key} make={make} seed={seed} stains={['ema', 'he', 'iron']} stain={st} onStain={setSt} start={{ x: 270, y: 202.5, w: 180 }} onPick={tap} marks={marks} labels={false} title="EMA on ependymoma" />}
        b={<><div className="grid grid-cols-3 gap-2"><Stat label="Found" value={`${got.length}${done ? ` of ${all.length}` : ''}`} /><Stat label="Wrong taps" value={bad} /><Stat label="Field" value={seed} /></div><p className="text-sm" aria-live="polite">{say}</p>
          <svg viewBox="0 0 360 168" className="h-auto w-full" role="img" aria-label="What a dot is: a closed microlumen under the electron microscope"><title>What a dot is: a closed microlumen under the electron microscope</title>
            <g fill={hsl(210, 35, 60)} fillOpacity={0.35} stroke={hsl(210, 35, 45)} strokeWidth={1.5}><path d="M10 10H128Q150 40 124 62Q92 58 70 78L10 70Z" /><path d="M10 76L70 84Q84 120 62 158H10Z" /><path d="M134 10H220V158H70Q92 122 82 98Q120 116 140 84Q152 50 134 10Z" /></g>
            <ellipse cx={108} cy={80} rx={33} ry={20} fill="hsl(var(--card))" stroke={hsl(25, 70, 40)} strokeWidth={4} />{Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return <line key={i} x1={108 + Math.cos(a) * 31} y1={80 + Math.sin(a) * 18} x2={108 + Math.cos(a) * 20} y2={80 + Math.sin(a) * 10} stroke={hsl(25, 70, 40)} strokeWidth={2.2} strokeLinecap="round" />; })}
            <g stroke={hsl(300, 60, 45)} strokeWidth={3}>{[0, 1, 2, 3, 4].map((i) => <line key={i} x1={127 + i * 2.5} y1={61 - i * 9} x2={137 + i * 2.5} y2={63 - i * 9} />)}</g>
            <g fontSize={11} fill="currentColor"><text x={232} y={40}>zipper junctions</text><line x1={146} y1={36} x2={228} y2={36} stroke="currentColor" /><text x={232} y={82}>lumen, microvilli</text><line x1={124} y1={78} x2={228} y2={78} stroke="currentColor" /><text x={232} y={122}>EMA on this rim</text><line x1={130} y1={95} x2={228} y2={118} stroke="currentColor" /></g>
          </svg>
          {done ? <Verdict tone="ok" title="Why it matters">A handful of dots supports ependymal origin when true rosettes are missing. All 15 YAP1 tumors in the childhood series had them. Myxopapillary ependymoma usually has none.</Verdict> : <Note>Dots are smaller than a red cell. Zoom to "Highest" if you need to. Use H&E or Prussian blue on any brown cell you doubt.</Note>}
          <div className="flex flex-wrap gap-2">{!done && <Button variant="outline" onClick={() => { setDone(true); setSay(`Shown: ${all.length} cells with dots. Orange rings mark the ones you missed.`); }}>Show the rest</Button>}<Next onClick={() => { setSeed((s) => s + 1); setGot([]); setBad(0); setDone(false); setSt('ema'); setSay('New field. Tap every cell with a brown dot or ring.'); }}>New field</Next></div></>} />
    </Frame>
  );
}

/* ───────────── 1c. showpiece: the groups ───────────── */
const SITES: { v: Site; l: string; hue: number }[] = [{ v: 'st', l: 'Above the tentorium', hue: 200 }, { v: 'pf', l: 'Posterior fossa', hue: 285 }, { v: 'sp', l: 'Spine', hue: 30 }];
const AX = (a: number) => 118 + Math.sqrt(Math.max(0, a) / 80) * 232;
function AgeChart({ age, site, on, onPick }: { age: number; site: Site; on: GroupId; onPick: (g: GroupId) => void }) {
  const fit = fitsAge(age, site).map((g) => g.id);
  return (
    <svg viewBox="0 0 360 262" className="h-auto w-full" role="group" aria-label="Nine ependymal groups by age"><title>Nine ependymal groups by age</title>
      {[0, 2, 8, 18, 30, 50, 75].map((t) => <g key={t}><line x1={AX(t)} x2={AX(t)} y1={8} y2={232} stroke="currentColor" strokeOpacity={0.14} /><text x={AX(t)} y={245} fontSize={10} textAnchor="middle" fill="currentColor">{t}</text></g>)}
      <text x={236} y={258} fontSize={10.5} textAnchor="middle" fill="currentColor">age in years (stretched at the young end)</text>
      {GROUPS.map((g, i) => { const y = 20 + i * 24; const h = SITES.find((s) => s.v === g.site)?.hue ?? 0; const ok = fit.includes(g.id); const sel = g.id === on; return (
        <g key={g.id} {...press(() => onPick(g.id))} aria-label={`${g.l}, median age ${g.med}`} aria-pressed={sel} className="cursor-pointer" opacity={ok || sel ? 1 : 0.68}>
          <rect x={2} y={y - 11} width={354} height={22} rx={5} fill={sel ? hsl(h) : 'transparent'} fillOpacity={0.16} stroke={sel ? hsl(h) : 'none'} />
          <text x={6} y={y + 3.8} fontSize={10} fontWeight={ok ? 700 : 400} fill="currentColor">{g.id === 'stse' ? 'Subep., cerebrum' : g.id === 'pfse' ? 'Subep., 4th ventr.' : g.id === 'spse' ? 'Subep., cord' : g.id === 'spep' ? 'Spinal' : g.l}</text>
          <line x1={AX(g.lo)} x2={AX(g.hi)} y1={y} y2={y} stroke={hsl(h)} strokeWidth={5} strokeLinecap="round" strokeOpacity={0.45} /><circle cx={AX(g.med)} cy={y} r={3 + Math.sqrt(g.n) / 3} fill={hsl(h)} stroke="hsl(var(--card))" strokeWidth={1} /></g>); })}
      <line x1={AX(age)} x2={AX(age)} y1={4} y2={234} stroke="currentColor" strokeWidth={2} strokeDasharray="5 3" />
    </svg>
  );
}
const TESTS_EP: { id: TestId; l: string }[] = [{ id: 'k27me3', l: 'H3K27me3' }, { id: 'l1cam', l: 'L1CAM' }, { id: 'p65', l: 'p65' }, { id: 'fusion', l: 'Fusion panel' }, { id: 'meth', l: 'Methylation profile' }];
const DXL: Record<Dx, string> = { zfta: 'ZFTA fusion-positive', yap1: 'YAP1 fusion-positive', pfa: 'Group PFA', pfb: 'Group PFB', nos: 'Ependymoma, NOS (for now)' };
function GroupsTool() {
  const [mode, setMode] = useState<'map' | 'case'>('map'); const [age, setAge] = useState(4); const [site, setSite] = useState<Site>('pf'); const [on, setOn] = useState<GroupId>('pfa'); const [q1, setQ1] = useState(false); const [q6, setQ6] = useState(false);
  const g = GROUPS.find((x) => x.id === on) ?? GROUPS[0]; const fit = fitsAge(age, site); const r = pfaRisk(q1, q6); const sp = split(r.pfs, r.os);
  const q = useQuiz<Dx>(1); const c = epCase(q.seed); const [done, setDone] = useState<TestId[]>([]); const may = mayWrite(c, done); const best = mayWrite(c, ['meth']);
  const result = (t: TestId) => (t === 'k27me3' ? (c.truth === 'pfa' ? 'lost in tumor, kept in vessels' : 'kept in tumor and vessels') : t === 'l1cam' ? (c.l1 ? 'membranes positive' : 'negative') : t === 'p65' ? (c.p65 ? 'nuclear' : 'cytoplasm only: not informative alone') : t === 'fusion' ? (c.truth === 'zfta' ? 'ZFTA::RELA' : c.truth === 'yap1' ? 'YAP1::MAMLD1' : 'no fusion') : DXL[c.truth]);
  const st = ['he', 'ema', 'gfap', ...done.filter((t) => t === 'k27me3' || t === 'l1cam' || t === 'p65')];
  const choose = (s: Site) => { setSite(s); const f = fitsAge(age, s)[0]; if (f) setOn(f.id); };
  return (
    <Frame id="ependymoma-groups" title="Nine groups, one family" sub={`Set an age and a place, and see which groups fit. Ages come from ${cohort} profiled tumors, outcome from 2,023. Slides are generated.`} src={['ep-paj', 'ep-pohl', 'ep-rev', 'ep-cim11']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'map', l: 'Explore the groups' }, { v: 'case', l: 'Work up a case' }]} onChange={setMode} />
      {mode === 'map' ? <Pair a={<><div className="mb-2 flex flex-wrap gap-1.5">{SITES.map((s) => <Chip key={s.v} on={s.v === site} onClick={() => choose(s.v)}>{s.l}</Chip>)}</div><Slider label="Age of the patient" value={age} min={0} max={75} unit=" years" onChange={setAge} /><AgeChart age={age} site={site} on={on} onPick={setOn} />
        <p className="text-sm" aria-live="polite">{fit.length ? <>Groups seen at this age and place: <b>{fit.map((f) => f.l).join(', ')}</b>.</> : 'No group of this place was seen at this age in the cohort. Doubt the diagnosis first.'}</p><Note>Bar = range, dot = median, dot size = number of tumors. Ranges for subependymoma cover all three places together.</Note></>}
        b={<><Verdict tone="info" title={g.l}>{g.event} {g.clue}</Verdict><div className="grid grid-cols-2 gap-2"><Slide tissue={g.slide} seed={3} view={MID} title={`${g.l}, H&E`} /><Slide tissue={g.slide} seed={3} stain={g.key} view={MID} title={`${g.l}, ${nm(g.key)}`} /></div><Note>Left H&E, right {nm(g.key)}. {TISSUES[g.slide]?.look}</Note>
          <Rows rows={[['Median age (range)', `${g.med} years (${g.lo} to ${g.hi})`], ['Grade', g.grade], ['Free of relapse at 5 years', g.pfs5 === undefined ? 'not listed here' : `${g.pfs5}%`], ['Alive at 10 years', g.os10 === undefined ? 'not listed here' : `${g.os10}%`]]} />
          {on === 'pfa' && <div className="space-y-2 rounded-xl border p-3"><div className="text-sm font-medium">PFA: add the chromosomes</div><div className="grid gap-2 sm:grid-cols-2"><Toggle label="1q gain" on={q1} onChange={setQ1} /><Toggle label="6q loss" on={q6} onChange={setQ6} /></div><Crowd title={`Of 100 patients with PFA, five years on: ${sp[0]} without relapse, ${sp[1]} alive after relapse, ${sp[2]} died`} groups={[{ count: sp[0], label: 'free of relapse', hue: 150 }, { count: sp[1], label: 'relapsed, alive', hue: 40 }, { count: sp[2], label: 'died', hue: 0 }]} /><Note>Five-year figures, rounded, from the 2,023-tumor cohort. The middle group is the difference between survival and relapse-free survival.</Note></div>}</>} />
        : <Pair a={<Scope key={`c${q.seed}`} tissue={c.slide} seed={q.seed + 10} stains={st} start={MID} labels={!!q.guess} title="Mystery ependymoma" />}
          b={<><p className="text-sm"><b>{c.age} {c.sex}</b>, {c.site === 'st' ? 'tumor of the cerebral hemisphere' : 'tumor of the fourth ventricle'}. Pseudorosettes and EMA dots are seen. Order tests, then write the line.</p>
            <div className="flex flex-wrap gap-1.5">{TESTS_EP.map((t) => <Chip key={t.id} on={done.includes(t.id)} disabled={!!q.guess || done.includes(t.id)} onClick={() => setDone((o) => [...o, t.id])}>{t.l}</Chip>)}</div>
            {done.length > 0 && <Rows rows={done.map((t) => [TESTS_EP.find((x) => x.id === t)?.l ?? t, result(t)] as [string, ReactNode])} />}
            <Guess q={q} ask="What may you write with these results?" options={(['zfta', 'yap1', 'pfa', 'pfb', 'nos'] as Dx[]).map((v) => ({ v, l: DXL[v] }))} right={may} />
            {q.guess && <><Verdict tone={q.guess === may ? 'ok' : 'warn'} title={`With these tests: ${DXL[may]}`}>{may === 'nos' ? (done.length === 0 ? 'No test was ordered, so only the look is known. ' : 'The results do not prove a type. ') + (c.site === 'pf' ? 'Kept H3K27me3 does not prove PFB: that takes a methylation profile. ' : 'L1CAM and p65 are screens: the fusion or a methylation profile proves the type. ') + `The tumor was in fact ${DXL[best]}.` : may === 'pfa' ? 'Loss of H3K27me3 with stained vessels, or a methylation profile, makes it PFA.' : may === 'pfb' ? 'The methylation profile is what allows this name.' : 'Fusion or methylation proves the type.'}</Verdict><Next onClick={() => { q.next(); setDone([]); }}>Next patient</Next></>}</>} />}
    </Frame>
  );
}

/* ───────────── 1d. PFA or PFB ───────────── */
const K27L: { v: K27; l: string }[] = [{ v: 'lost', l: 'Lost: group PFA' }, { v: 'kept', l: 'Kept: not PFA' }, { v: 'repeat', l: 'Failed: repeat the stain' }];
function PfTool() {
  const q = useQuiz<K27>(1); const s = k27Slide(q.seed); const make = useMemo(() => pfMake(s.keep, s.control), [s.keep, s.control]); const key = `ep-k27-${s.keep}-${s.control}`; const [keep, setKeep] = useState(100); const km = useMemo(() => pfMake(keep / 100, true), [keep]);
  const share = Math.round(count(field(key, q.seed, make), dyeOf('k27me3'), ['tumor nucleus']).share * 100); const sd = (n: number) => Math.round(count(field(`ep-keep-${keep}`, 4, km), dyeOf('k27me3'), ['tumor nucleus']).share * n);
  return (
    <Frame id="pf-a-or-b" title="One stain, two groups, one trap" sub="H3K27me3 on a fourth ventricle ependymoma. Look at the vessels first, then at the tumor. Generated slides." src={['ep-pan', 'ep-ant', 'ep-cim11']}>
      <Pair a={<Scope key={q.seed} tissue={key} make={make} seed={q.seed} stains={['k27me3', 'he']} start={MID} labels={false} title="Posterior fossa ependymoma" />}
        b={<><ol className="list-decimal space-y-0.5 pl-5 text-sm"><li>Find a capillary. Are its nuclei brown?</li><li>If yes, judge the tumor nuclei: more than 80% brown means kept.</li><li>If no, the slide says nothing.</li></ol><Guess q={q} ask="Your reading" options={K27L} right={s.right} />
          {q.guess && <><Verdict tone={q.guess === s.right ? 'ok' : 'warn'} title={K27L.find((k) => k.v === s.right)?.l ?? ''}>{s.right === 'repeat' ? 'Vessel and immune cell nuclei are blank. They should always keep the mark. Ask for a new section with fresh control tissue, or stain EZHIP.' : s.right === 'lost' ? `${share}% of tumor nuclei are brown and the vessels work. PFA lost the mark in 72 of 72 tumors. EZHIP should be strong and diffuse.` : `${share}% of tumor nuclei are brown. PFB kept the mark in 39 of 40. Still, write "posterior fossa ependymoma, NOS" unless a methylation profile supports PFB.`}</Verdict><Next onClick={q.next} /></>}</>} />
      <div className="mt-4 grid gap-4 border-t pt-4 md:grid-cols-2"><div className="min-w-0"><Slide tissue={`ep-keep-${keep}`} make={km} seed={4} stain="k27me3" view={MID} title={`${keep}% of tumor nuclei keep H3K27me3`} /></div>
        <div className="min-w-0 space-y-3"><Slider label="Tumor nuclei that keep the mark" value={keep} min={0} max={100} step={10} unit="%" onChange={setKeep} hint="Train your eye for the 80% line" /><Verdict tone={keep > 80 ? 'info' : 'warn'} title={keep > 80 ? 'Kept' : 'Counts as lost'}>{keep > 80 ? 'Above 80%: the mark counts as kept.' : keep > 20 ? 'Real tumors are seldom in between. In this zone suspect weak staining, compare with the vessels and ask for EZHIP or methylation.' : 'A few brown nuclei among the tumor are often lymphocytes, microglia or vessel cells.'} On this slide {sd(100)} of 100 tumor nuclei are brown.</Verdict></div></div>
    </Frame>
  );
}

/* ───────────── 2a. showpiece: the canal ───────────── */
const PLACES: { v: Place; l: string }[] = [{ v: 'cord', l: 'In the cord' }, { v: 'beside', l: 'Beside it, in the dura' }, { v: 'outside', l: 'Outside the dura' }];
const LEVELS: { v: Level; l: string; y: number }[] = [{ v: 'neck', l: 'Neck', y: 48 }, { v: 'chest', l: 'Chest', y: 122 }, { v: 'conus', l: 'Conus', y: 186 }, { v: 'filum', l: 'Filum, roots', y: 246 }];
const fix = (s: Setting): Setting => (s.level === 'filum' && s.place === 'cord' ? { ...s, place: 'beside' } : s);
function Canal({ s, onLevel, onPlace }: { s: Setting; onLevel?: (v: Level) => void; onPlace?: (v: Place) => void }) {
  const lv = LEVELS.find((l) => l.v === s.level) ?? LEVELS[0]; const t = hsl(285, 60, 50); const fil = s.level === 'filum'; const cx = 270, cy = 132;
  const mass = s.place === 'cord' ? [72, 9, 20] : s.place === 'beside' ? (fil ? [72, 8, 20] : [86, 6, 15]) : [101, 7, 18];
  return (
    <svg viewBox="0 0 360 300" className="h-auto w-full" role="group" aria-label="The spinal canal from behind and in cross-section"><title>The spinal canal from behind and in cross-section</title>
      <g fontSize={11} fill="currentColor"><text x={72} y={12} textAnchor="middle">from behind</text><text x={cx} y={24} textAnchor="middle">{`cut through: ${lv.l.toLowerCase()}`}</text></g>
      {/* length */}
      <path d="M46 20H98V262Q72 292 46 262Z" fill={hsl(210, 40, 60)} fillOpacity={0.16} stroke={hsl(210, 45, 48)} strokeWidth={2.5} />
      <path d="M62 20H82L83 44Q86 54 82 66V160Q84 176 80 184Q74 200 72 206Q70 200 64 184Q60 176 62 160V66Q58 54 61 44Z" fill={hsl(45, 70, 72)} stroke={hsl(40, 45, 42)} strokeWidth={1.5} />
      <line x1={72} x2={72} y1={204} y2={276} stroke={hsl(40, 45, 42)} strokeWidth={2.5} />
      {[0, 1, 2, 3].map((i) => <g key={i} stroke={hsl(40, 55, 50)} strokeWidth={1.5} fill="none"><path d={`M${66 - i} ${176 + i * 6}Q${60 - i * 2} 220 ${54 + i * 3} 268`} /><path d={`M${78 + i} ${176 + i * 6}Q${84 + i * 2} 220 ${90 - i * 3} 268`} /></g>)}
      {[38, 62, 86, 110, 134, 158].map((y) => <g key={y} stroke={hsl(40, 55, 50)} strokeWidth={1.6}><line x1={62} y1={y} x2={40} y2={y + 9} /><line x1={82} y1={y} x2={104} y2={y + 9} /></g>)}
      <ellipse cx={mass[0]} cy={lv.y} rx={mass[1]} ry={mass[2]} fill={t} fillOpacity={0.85} stroke="currentColor" strokeWidth={1} />
      {LEVELS.map((l) => { const on = l.v === s.level; return <g key={l.v} {...(onLevel ? press(() => onLevel(l.v)) : {})} aria-label={`Level: ${l.l}`} aria-pressed={onLevel ? on : undefined} className={onLevel ? 'cursor-pointer' : ''}><rect x={108} y={l.y - 13} width={66} height={26} rx={8} fill={on ? t : 'transparent'} fillOpacity={0.18} stroke={on ? t : 'currentColor'} strokeOpacity={on ? 1 : 0.3} /><text x={141} y={l.y + 3.5} fontSize={10.5} textAnchor="middle" fontWeight={on ? 700 : 400} fill="currentColor">{l.l}</text></g>; })}
      {/* cross-section */}
      <circle cx={cx} cy={cy} r={82} fill={hsl(45, 80, 75)} fillOpacity={0.35} stroke="currentColor" strokeOpacity={0.5} strokeWidth={7} {...(onPlace ? press(() => onPlace('outside')) : {})} aria-label="Outside the dura" className={onPlace ? 'cursor-pointer' : ''} />
      <circle cx={cx} cy={cy} r={60} fill="hsl(var(--card))" stroke={hsl(210, 45, 48)} strokeWidth={3} {...(onPlace ? press(() => onPlace('beside')) : {})} aria-label="Inside the dura, beside the cord" className={onPlace ? 'cursor-pointer' : ''} />
      {fil ? <g pointerEvents="none">{Array.from({ length: 16 }, (_, i) => { const a = i * 2.4, r = 14 + Math.sqrt(i) * 9.5; return <circle key={i} cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r} r={4.2} fill={hsl(45, 70, 72)} stroke={hsl(40, 45, 42)} />; })}<circle cx={cx} cy={cy} r={5} fill={hsl(40, 45, 42)} /></g>
        : <g {...(onPlace ? press(() => onPlace('cord')) : {})} aria-label="In the cord" className={onPlace ? 'cursor-pointer' : ''} transform={s.place === 'beside' ? `translate(-14 4)` : s.place === 'outside' ? 'translate(-8 2)' : undefined}><ellipse cx={cx} cy={cy} rx={37} ry={28} fill={hsl(45, 70, 82)} stroke={hsl(40, 45, 42)} strokeWidth={2} /><path d={`M${cx - 20} ${cy - 15}Q${cx - 9} ${cy - 2} ${cx} ${cy - 2}Q${cx + 9} ${cy - 2} ${cx + 20} ${cy - 15}Q${cx + 13} ${cy + 1} ${cx + 20} ${cy + 14}Q${cx + 8} ${cy + 6} ${cx} ${cy + 5}Q${cx - 8} ${cy + 6} ${cx - 20} ${cy + 14}Q${cx - 13} ${cy + 1} ${cx - 20} ${cy - 15}Z`} fill={hsl(20, 30, 62)} /></g>}
      {s.place === 'cord' ? <circle cx={cx} cy={cy} r={15} fill={t} fillOpacity={0.9} pointerEvents="none" /> : s.place === 'beside' ? <ellipse cx={fil ? cx : cx + 39} cy={fil ? cy : cy - 8} rx={fil ? 26 : 17} ry={fil ? 22 : 27} fill={t} fillOpacity={0.9} pointerEvents="none" /> : <path d={`M${cx + 54} ${cy - 46}Q${cx + 92} ${cy} ${cx + 54} ${cy + 46}Q${cx + 34} ${cy} ${cx + 54} ${cy - 46}Z`} fill={t} fillOpacity={0.9} pointerEvents="none" />}
      <g fontSize={10} fill="currentColor"><text x={cx} y={232} textAnchor="middle">gray ring: bone</text><text x={cx} y={246} textAnchor="middle">blue line: dura</text><text x={cx} y={260} textAnchor="middle">{fil ? 'dots: nerve roots, center: filum' : 'inside: cord with gray matter'}</text><text x={cx} y={274} textAnchor="middle" fontWeight={700}>purple: the tumor</text></g>
    </svg>
  );
}
const PLACE_SAY: Record<Place, string> = { cord: 'In the cord: ependymoma leads in adults, astrocytoma in children. Hemangioblastoma makes up 2 to 8%.', beside: 'Beside the cord, inside the dura: 70 to 80% of intradural tumors lie here. Meningioma and nerve sheath tumors lead.', outside: 'Outside the dura: metastasis leads in adults. In 28 children with a malignant tumor here, 12 had neuroblastoma, 7 Ewing sarcoma and 7 metastases.' };
const quizSetting = (seed: number): Setting => { const R = rng(seed * 37 + 11); const place = pick(R, ['cord', 'beside', 'cord', 'beside', 'outside'] as const); const level = pick(R, ['neck', 'chest', 'conus', 'filum'] as const); const child = place !== 'outside' && R() < 0.5; const u = R(); return fix({ place, level, child, nf2: u < 0.18, vhl: u > 0.85 && place === 'cord' && level !== 'filum' }); };
function CordTool() {
  const [mode, setMode] = useState<'map' | 'quiz'>('map'); const [s0, setS] = useState<Setting>({ place: 'cord', level: 'neck', child: false, nf2: false, vhl: false }); const q = useQuiz<string>(2); const quiz = mode === 'quiz'; const s = quiz ? quizSetting(q.seed) : fix(s0); const ids = spineList(s); const [sel, setSel] = useState('epend'); const now = SPINE[ids.includes(sel) && !quiz ? sel : ids[0]];
  const opts = (() => { const R = rng(q.seed * 13 + 1); const o = [...ids, 'met', 'astro', 'men'].filter((v, i, a) => a.indexOf(v) === i).slice(0, 4); const k = Math.floor(R() * o.length); return [...o.slice(k), ...o.slice(0, k)]; })(); const show = !quiz || !!q.guess;
  return (
    <Frame id="cord-tumor-map" title="Where in the canal, and how old?" sub="Tap the cord, the space beside it or the space outside the dura. The list reorders. It shows what to think of first, not exact odds." src={['ep-sch', 'ep-sam', 'ep-dem', 'ep-rev', 'ep-raf']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'map', l: 'Explore' }, { v: 'quiz', l: 'First thought?' }]} onChange={setMode} />
      <Pair a={<><Canal s={s} onLevel={quiz ? undefined : (level) => setS((o) => ({ ...o, level }))} onPlace={quiz ? undefined : (place) => setS((o) => ({ ...o, place, level: place === 'cord' && o.level === 'filum' ? 'conus' : o.level }))} />
        {!quiz && <div className="space-y-2"><div className="flex flex-wrap gap-1.5">{PLACES.map((p) => <Chip key={p.v} on={s.place === p.v} disabled={p.v === 'cord' && s.level === 'filum'} onClick={() => setS((o) => ({ ...o, place: p.v }))}>{p.l}</Chip>)}</div><Segmented label="Age" value={s.child ? 'c' : 'a'} options={[{ v: 'a', l: 'Adult' }, { v: 'c', l: 'Child' }]} onChange={(v) => setS((o) => ({ ...o, child: v === 'c' }))} /><div className="grid gap-2 sm:grid-cols-2"><Toggle label="Known NF2" on={s0.nf2} onChange={(nf2) => setS((o) => ({ ...o, nf2 }))} /><Toggle label="Known von Hippel-Lindau" on={s0.vhl} onChange={(vhl) => setS((o) => ({ ...o, vhl }))} /></div></div>}</>}
        b={<>{quiz && <><p className="text-sm"><b>{s.child ? 'Child' : 'Adult'}</b>{s.nf2 ? ' with NF2-related schwannomatosis' : s.vhl ? ' with von Hippel-Lindau disease' : ''}. Tumor {s.place === 'cord' ? 'in the cord' : s.place === 'beside' ? 'inside the dura' + (s.level === 'filum' ? ', at the filum' : ', beside the cord') : 'outside the dura'}, level: {LEVELS.find((l) => l.v === s.level)?.l.toLowerCase()}.</p><Guess q={q} ask="Which tumor comes to mind first?" options={opts.map((v) => ({ v, l: SPINE[v].l }))} right={ids[0]} /></>}
          {show ? <><div className="text-sm font-medium">Think of, in this order</div><ol className="space-y-1.5">{ids.map((id, i) => <li key={id}><button type="button" aria-pressed={now.id === id} disabled={quiz} onClick={() => setSel(id)} className={cn('flex w-full items-baseline gap-2 rounded-xl border px-3 py-1.5 text-left text-sm transition', now.id === id ? 'border-primary bg-primary/10' : 'hover:bg-muted')}><b className="tabular-nums">{i + 1}</b><span className="min-w-0">{SPINE[id].l}</span></button></li>)}</ol>
            <div className="grid grid-cols-2 gap-2"><Slide tissue={now.slide} seed={2} view={MID} title={`${now.l}, H&E`} /><Slide tissue={now.slide} seed={2} stain={now.stain} view={MID} title={`${now.l}, ${nm(now.stain)}`} /></div><p className="text-sm"><b>{now.l}</b> ({nm(now.stain)} on the right). {now.clue} {now.topic !== 'spinal-ependymoma' && <Go id={now.topic}>Open its topic</Go>}</p><Note>{PLACE_SAY[s.place]}{s.nf2 ? ' NF2 moves schwannoma, meningioma and ependymoma to the top.' : ''}</Note>{quiz && <Next onClick={q.next}>Next scan</Next>}</> : <Note>Read the picture from the inside out: cord, space beside it, dura, space outside.</Note>}</>} />
    </Frame>
  );
}

/* ───────────── 2b. build a myxopapillary tumor ───────────── */
function MyxoTool() {
  const [mu, setMu] = useState(8); const [pa, setPa] = useState(9); const [st, setSt] = useState('he'); const make = useMemo(() => makeMyxo(mu / 10, pa / 10), [mu, pa]); const key = `ep-myxo-${mu}-${pa}`;
  const zone = pa >= 5 && mu >= 4 ? { t: 'ok' as const, h: 'Textbook: you would call it on H&E', b: 'Glassy vessel, mucin, a crown of cells. Confirm with GFAP and report grade 2.' } : pa >= 5 ? { t: 'info' as const, h: 'Papillae without much mucin', b: 'Looks like ordinary ependymoma, or an epithelial papillary tumor. PAS or Alcian blue finds the thin mucin rim. GFAP separates it from carcinoma.' } : mu >= 4 ? { t: 'warn' as const, h: 'Mucin without papillae', b: 'Now chordoma, myxoid chondrosarcoma and mucinous carcinoma are on the list. GFAP is positive only in the ependymoma. Chordoma has brachyury.' } : { t: 'warn' as const, h: 'Spindle cells and little else', b: 'Now it copies schwannoma or a tanycytic ependymoma. S100 does not help. GFAP is diffuse and SOX10 is negative here.' };
  const BTN = ['he', 'pas', 'gfap', 's100', 'retic', 'ema', 'ck'];
  return (
    <Frame id="myxo-builder" title="Build a myxopapillary ependymoma" sub="Change the two things that make the pattern and see which look-alike moves in. A drawn model: real tumors mix all four corners." src={['ep-pom', 'ep-bock', 'ep-cim7']}>
      <Pair a={<><Scope tissue={key} make={make} seed={4} stains={BTN} stain={st} onStain={setSt} title="Your filum tumor" /></>}
        b={<><Slider label="Mucin" value={mu} min={0} max={10} onChange={setMu} /><Slider label="Papillae" value={pa} min={0} max={10} onChange={setPa} />
          <div className="flex flex-wrap gap-1.5">{([['Textbook', 8, 9], ['Chordoma copy', 9, 1], ['Schwannoma copy', 1, 1], ['Dry papillae', 1, 9]] as [string, number, number][]).map(([l, a, b]) => <Chip key={l} on={mu === a && pa === b} onClick={() => { setMu(a); setPa(b); }}>{l}</Chip>)}</div>
          <svg viewBox="0 0 220 150" className="mx-auto h-auto w-full max-w-[300px]" role="img" aria-label={`Position on the map: mucin ${mu}, papillae ${pa}`}><title>{`Position on the map: mucin ${mu}, papillae ${pa}`}</title>
            {([[30, 8, 'like ependymoma', 200], [122, 8, 'textbook', 305], [30, 66, 'like schwannoma', 150], [122, 66, 'like chordoma', 40]] as [number, number, string, number][]).map(([x, y, l, h]) => <g key={l}><rect x={x} y={y} width={90} height={56} rx={6} fill={hsl(h)} fillOpacity={0.2} stroke={hsl(h)} /><text x={x + 45} y={y + 51} fontSize={10} textAnchor="middle" fill="currentColor">{l}</text></g>)}
            <circle cx={38 + (mu / 10) * 166} cy={114 - (pa / 10) * 98} r={6} fill="currentColor" stroke="hsl(var(--card))" strokeWidth={2} /><text x={121} y={142} fontSize={10.5} textAnchor="middle" fill="currentColor">more mucin to the right</text><text x={18} y={68} fontSize={10.5} textAnchor="middle" fill="currentColor" transform="rotate(-90 18 68)">more papillae</text></svg>
          <Verdict tone={zone.t} title={zone.h}>{zone.b}</Verdict><Note>Whatever the corner, the name stays and the grade is 2. At ten years 43% of 185 patients were free of relapse.</Note></>} />
    </Frame>
  );
}

/* ───────────── 2c. the filum duel ───────────── */
const FIL: Record<Filum, { l: string; slide: string; why: string }> = { mpe: { l: 'Myxopapillary ependymoma', slide: 'myxopapillary', why: 'GFAP in every cell, mucin round glassy vessels. HOXB13 would be positive in the nuclei.' }, para: { l: 'Neuroendocrine tumor', slide: 'ep-para', why: 'Balls of cells, chromogranin and keratin. GATA3 is negative at this site.' }, schw: { l: 'Schwannoma', slide: 'schwann', why: 'Compact and loose areas, rows of nuclei, SOX10 and S100.' } };
const FST: FStain[] = ['gfap', 's100', 'chromo', 'ck', 'ema', 'sox10']; const SIGN = { '+': 'positive', '-': 'negative', p: 'partly' } as const;
function DuelTool() {
  const q = useQuiz<Filum>(1); const truth = pick(rng(q.seed * 23 + 9), FILUM); const [done, setDone] = useState<FStain[]>([]); const left = stillFits(truth, done); const open = !!q.guess;
  return (
    <Frame id="filum-duel" title="Three tumors at the filum" sub="Solve the mystery slide with as few stains as you can. The table crosses out what no longer fits." src={['ep-pom', 'ep-ram', 'ep-bock']}>
      <Pair a={<Scope key={q.seed} tissue={FIL[truth].slide} seed={q.seed + 40} stains={['he', ...(open ? FST : done)]} labels={open} start={{ x: 250, y: 187, w: 180 }} title="Mystery tumor of the filum" />}
        b={<><p className="text-sm">A small round core from a filum mass. You start at high power, where all three look more alike. Zoom out if you need to.</p><div className="flex flex-wrap gap-1.5">{FST.map((s) => <Chip key={s} on={done.includes(s)} disabled={open || done.includes(s)} onClick={() => setDone((o) => [...o, s])}>{nm(s)}</Chip>)}</div>
          <div className="overflow-x-auto"><table className="w-full text-xs sm:text-sm"><thead><tr><th className="p-1 text-left font-medium">Stain</th>{FILUM.map((f) => <th key={f} className={cn('p-1 text-left font-medium', !left.includes(f) && 'text-muted-foreground line-through')}>{f === 'mpe' ? 'Myxopap.' : f === 'para' ? 'Neuroendo.' : 'Schwann.'}</th>)}</tr></thead><tbody>{(open ? FST : done).map((s) => <tr key={s} className="border-t"><td className="p-1">{nm(s)}{done.includes(s) ? <b>{`: ${SIGN[PANEL[s][truth]]}`}</b> : ''}</td>{FILUM.map((f) => <td key={f} className={cn('p-1', f === truth && open && 'font-semibold')}>{SIGN[PANEL[s][f]]}</td>)}</tr>)}{!open && !done.length && <tr className="border-t"><td colSpan={4} className="p-1 text-muted-foreground">Order a stain to start the table.</td></tr>}</tbody></table></div>
          <Guess q={q} ask="Your diagnosis" options={FILUM.map((v) => ({ v, l: FIL[v].l }))} right={truth} />
          {open && <><Verdict tone={q.guess === truth ? 'ok' : 'warn'} title={FIL[truth].l}>{FIL[truth].why} {done.length === 0 ? 'You used no stain: prove it before you sign.' : left.length > 1 ? 'Your stains left more than one tumor open. Chromogranin or SOX10 would have helped.' : done.length === 1 ? 'One stain was enough.' : `${done.length} stains used. The right one alone could do it.`}</Verdict><Next onClick={() => { q.next(); setDone([]); }} /></>}</>} />
    </Frame>
  );
}

/* ───────────── 3a. cobblestone ───────────── */
/** the window of 250 micrometers that holds the most cells */
const busy = (key: string, seed: number, make: ReturnType<typeof makePlexus>): View => { const c = field(key, seed, make).cells; let best: View = { x: 230, y: 170, w: 250 }, top = -1; for (let x = 20; x <= 450; x += 43) for (let y = 15; y <= 330; y += 45) { const n = c.filter((k) => k.x > x && k.x < x + 250 && k.y > y && k.y < y + 187).length; if (n > top) { top = n; best = { x, y, w: 250 }; } } return best; };
function CobbleTool() {
  const [mode, setMode] = useState<'slide' | 'quiz'>('slide'); const [cr, setCr] = useState(0); const q = useQuiz<'n' | 'p'>(1); const R = rng(q.seed * 29 + 5); const nor = R() < 0.5; const lvl = nor ? Math.round(R() * 2) : 9 + Math.round(R()); const quiz = mode === 'quiz'; const c = quiz ? lvl : cr; const make = useMemo(() => makePlexus({ crowd: c / 10 }), [c]); const key = `ep-cob-${c}`; const k = c / 10; const gap = 8.6 - 1.9 * k, tall = 9.5 + 4 * k, e = 1.05 + 0.4 * k;
  const say = (n: boolean) => (n ? 'Low domed cells, round nuclei, clear gaps. This is normal plexus.' : 'One row still, but the cells are taller and packed, and the nuclei are long. This is a papilloma.');
  return (
    <Frame id="cobblestone" title="Cobblestone street or crowded tower?" sub="Slide from normal choroid plexus to papilloma and watch the same cell change. Generated tissue: the sizes belong to the model." src={['ep-saf', 'ep-asn', 'ep-pop']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'slide', l: 'Slide between them' }, { v: 'quiz', l: 'Normal or tumor?' }]} onChange={setMode} />
      <Pair a={<Scope key={quiz ? `q${q.seed}` : 'm'} tissue={key} make={make} seed={quiz ? q.seed + 3 : 6} stains={quiz && !q.guess ? ['he'] : ['he', 'ck', 'ki67', 's100']} labels={!quiz} start={busy(key, quiz ? q.seed + 3 : 6, make)} title={quiz ? 'Plexus or papilloma' : 'Choroid plexus'} />}
        b={<>{quiz ? <><Guess q={q} ask="Your call" options={[{ v: 'n', l: 'Normal plexus' }, { v: 'p', l: 'Papilloma' }]} right={nor ? 'n' : 'p'} />{q.guess ? <><Verdict tone={(q.guess === 'n') === nor ? 'ok' : 'warn'} title={nor ? 'Normal plexus' : 'Papilloma, grade 1 if under 2 mitoses in 10 fields'}>{say(nor)}</Verdict><Next onClick={q.next} /></> : <Note>Judge three things: height of the cells, space between nuclei, shape of the nuclei.</Note>}</> : <Slider label="From normal to papilloma" value={cr} min={0} max={10} onChange={setCr} />}
          {(!quiz || q.guess) && <><svg viewBox="0 0 360 140" className="h-auto w-full" role="img" aria-label="The cell row, drawn large"><title>The cell row, drawn large</title>
            <rect x={0} y={112} width={360} height={24} fill={hsl(345, 60, 75)} fillOpacity={0.6} /><line x1={0} x2={360} y1={112} y2={112} stroke={hsl(340, 55, 45)} strokeWidth={3} /><text x={8} y={128} fontSize={11} fill="currentColor">stalk: collagen and vessel</text>
            {Array.from({ length: Math.ceil(360 / (gap * 5)) }, (_, i) => { const w = gap * 5, x = i * w, h = tall * 5; const dome = 10 * (1 - k * 0.7); return <g key={i}><path d={`M${x + 1} 110V${110 - h}Q${x + w / 2} ${110 - h - dome * 2} ${x + w - 1} ${110 - h}V110Z`} fill={hsl(335, 55, 72)} fillOpacity={0.6} stroke={hsl(335, 50, 52)} /><ellipse cx={x + w / 2} cy={110 - h * (0.42 + (k > 0.5 && i % 3 === 1 ? 0.12 : 0))} rx={15.5 / Math.sqrt(e) - k} ry={15.5 * Math.sqrt(e)} fill={hsl(255, 45, 50 - 12 * k)} /></g>; })}</svg>
          <Rows rows={[['Space per nucleus in the model', `${gap.toFixed(1)} µm`], ['Cell height in the model', `${tall.toFixed(1)} µm`], ['Ki-67 in real tissue', c < 5 ? 'near zero in normal plexus' : '1.3 to 4.5% in papillomas']]} /></>}
          {!quiz && <Verdict tone="info" title={cr < 3 ? 'Normal plexus' : cr < 7 ? 'The gray zone' : 'Papilloma'}>{cr < 3 ? say(true) : cr < 7 ? 'Here the eye fails. Ask for the scan: normal plexus is no mass. Ki-67 and a second opinion help.' : say(false)}</Verdict>}</>} />
    </Frame>
  );
}

/* ───────────── 3b. showpiece: the grading bench ───────────── */
const PNAME: Record<PlexDx, string> = { cpp: 'Papilloma, grade 1', atypical: 'Atypical papilloma, grade 2', cpc: 'Carcinoma, grade 3' };
type Feat = 'dense' | 'pleo' | 'blurred' | 'necrosis';
const FEAT: { k: Feat; l: string; h: string }[] = [{ k: 'dense', l: 'Dense cells', h: 'rows pile up, nuclei touch' }, { k: 'pleo', l: 'Uneven nuclei', h: 'size and shape vary widely' }, { k: 'blurred', l: 'Blurred papillae', h: 'solid sheets where stalks should be' }, { k: 'necrosis', l: 'Necrosis', h: 'pink dead debris, in one glass' }];
const OUTCOME: Record<PlexDx, [number, number]> = { cpp: [100, 3], atypical: [96, 5], cpc: [65, 11] };
function GradeBench() {
  const [seed, setSeed] = useState(1); const c = useMemo(() => plexCase(seed), [seed]); const [gl, setGl] = useState(0); const [marks, setMarks] = useState<{ gl: number; x: number; y: number; real: boolean }[]>([]); const [feat, setFeat] = useState<Feat[]>([]); const [seen, setSeen] = useState<number[]>([0]); const [say, setSay] = useState('Tap every mitosis. Tap again to undo.'); const [call, setCall] = useState<PlexDx | null>(null); const [score, setScore] = useState([0, 0]);
  const nec = c.necrosis ? seed % 6 : -1; const makes = useMemo(() => c.per.map((m, i) => makePlexus({ crowd: 1, mitoses: m, dying: (seed + i) % 3, dense: c.dense, pleo: c.pleo, blurred: c.blurred, necrosis: i === nec })), [c, seed, nec]); const key = `ep-cp-${seed}-${gl}`; const sd = seed * 6 + gl; const fd = field(key, sd, makes[gl]); const open = call !== null;
  const tap = (h: Hit) => { const k = h.cell; if (open) return; if (!k) { setSay('No nucleus there.'); return; } const old = marks.find((m) => m.gl === gl && m.x === k.x && m.y === k.y); if (old) { setMarks((o) => o.filter((m) => m !== old)); setSay('Mark removed.'); return; } const real = k.state === 1 || k.state === 2; if (!real && k.state !== 3) { setSay('That nucleus has a smooth outline and even chromatin: not a mitosis.'); return; } setMarks((o) => [...o, { gl, x: k.x, y: k.y, real }]); setSay('Marked. The end tells whether it was a mitosis or a dying cell.'); };
  const hit = marks.filter((m) => m.real).length, wrong = marks.length - hit; const mine = marks.filter((m) => m.gl === gl); const missed = open ? fd.cells.filter((k) => (k.state === 1 || k.state === 2) && !mine.some((m) => m.x === k.x && m.y === k.y)) : []; const mm = seen.length * GLASS_MM2; const ten = perTen(marks.length, mm);
  const decide = (v: PlexDx) => { if (open) return; setCall(v); setScore(([a, n]) => [a + (v === c.truth ? 1 : 0), n + 1]); }; const next = () => { setSeed((s) => s + 1); setMarks([]); setFeat([]); setSeen([0]); setGl(0); setCall(null); setSay('New tumor. Tap every mitosis.'); };
  const nF = plexFeatures(c);
  return (
    <Pair a={<><div className="mb-2 flex flex-wrap items-center gap-1.5" role="group" aria-label="Glass">{c.per.map((_, i) => <Chip key={i} on={i === gl} onClick={() => { setGl(i); setSeen((o) => (o.includes(i) ? o : [...o, i])); }}>{`Glass ${i + 1}${open ? ` (${c.per[i]})` : seen.includes(i) ? ' ·' : ''}`}</Chip>)}</div>
      <Scope key={`${seed}-${gl}`} tissue={key} make={makes[gl]} seed={sd} stains={open ? ['he', 'ki67', 'p53', 'ini1', 'ck'] : ['he']} labels={open} start={MID} onPick={tap} marks={[...mine.map((m) => ({ x: m.x, y: m.y, r: 9, hue: open && !m.real ? 0 : 150 })), ...missed.map((k) => ({ x: k.x, y: k.y, r: 9, hue: 28, label: 'missed' }))]} title={`Choroid plexus tumor, glass ${gl + 1} of 6`} /><p className="text-sm" aria-live="polite">{say}</p></>}
      b={<><div className="grid grid-cols-3 gap-2"><Stat label="Marked" value={marks.length} /><Stat label="Area read" value={`${mm.toFixed(2)} mm²`} /><Stat label="Per 10 fields" value={ten.toFixed(1)} /></div>
        <svg viewBox="0 0 360 52" className="h-auto w-full" role="img" aria-label={`${ten.toFixed(1)} mitoses per 10 fields`}><title>{`${ten.toFixed(1)} mitoses per 10 fields`}</title><rect x={10} y={18} width={56} height={12} fill={hsl(150, 55, 45)} /><rect x={66} y={18} width={98} height={12} fill={hsl(40, 85, 50)} /><rect x={164} y={18} width={186} height={12} fill={hsl(0, 70, 52)} /><g fontSize={10.5} fill="currentColor"><text x={66} y={44} textAnchor="middle">2</text><text x={164} y={44} textAnchor="middle">more than 5</text><text x={350} y={44} textAnchor="end">12</text></g><path d={`M${10 + Math.min(12, ten) * 28.3} 17l-5 -9h10z`} fill="currentColor" /></svg>
        <div><div className="mb-1 text-sm font-medium">Which other features do you see?</div><div className="grid gap-1.5 sm:grid-cols-2">{FEAT.map((f) => { const on = feat.includes(f.k); return <button key={f.k} type="button" aria-pressed={on} disabled={open} onClick={() => setFeat((o) => (on ? o.filter((x) => x !== f.k) : [...o, f.k]))} className={cn('rounded-xl border px-3 py-1.5 text-left text-sm transition', on ? 'border-primary bg-primary/10' : 'hover:bg-muted')}><span className="font-medium">{f.l}</span><span className="block text-xs text-muted-foreground">{open ? (c[f.k] ? 'present' : 'absent') + (on === c[f.k] ? ', you were right' : ', you missed this') : f.h}</span></button>; })}</div></div>
        <div><div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm"><span className="font-medium">Your diagnosis</span><span className="text-xs text-muted-foreground" aria-live="polite">{score[0]} of {score[1]} right</span></div><div className="flex flex-wrap gap-1.5">{(Object.keys(PNAME) as PlexDx[]).map((v) => <Chip key={v} on={call === v} disabled={open} tone={open ? (v === c.truth ? 'right' : v === call ? 'wrong' : undefined) : undefined} onClick={() => decide(v)}>{PNAME[v]}</Chip>)}</div></div>
        {open ? <><Verdict tone={call === c.truth ? 'ok' : 'warn'} title={PNAME[c.truth]}>{`${c.mitoses} mitoses in ${c.mm2.toFixed(2)} mm² = ${perTen(c.mitoses, c.mm2).toFixed(1)} per 10 fields of 0.23 mm². ${nF} of 5 carcinoma features. `}{c.truth === 'cpc' ? 'Four are needed, so this is carcinoma. Next: INI1 to exclude AT/RT, and offer germline TP53 testing.' : c.truth === 'atypical' ? 'Two or more mitoses, but fewer than four features: atypical.' : 'Fewer than two mitoses and fewer than four features: papilloma.'}{` You found ${hit} of ${c.mitoses}${wrong ? ` and marked ${wrong} dying ${wrong === 1 ? 'cell' : 'cells'}` : ''}.`}</Verdict><p className="text-sm">In CPT-SIOP-2000, five-year survival of this type was <b>{OUTCOME[c.truth][0]}%</b>, and {OUTCOME[c.truth][1]} of {c.truth === 'cpp' ? 55 : c.truth === 'atypical' ? 49 : 54} had spread at diagnosis.</p><Next onClick={next}>Next tumor</Next></> : <Note>{seen.length < 6 ? `You have read ${seen.length} of 6 glasses. Six make 2.33 mm², about ten fields.` : 'All six glasses read: 2.33 mm², about ten fields.'}</Note>}</>} />
  );
}
function RuleBoard() {
  const [m, setM] = useState(3); const [f, setF] = useState<Record<Feat, boolean>>({ dense: true, pleo: false, blurred: false, necrosis: false }); const mm = 2.3; const inp = { mitoses: m, mm2: mm, ...f }; const n = plexFeatures(inp); const dx: PlexDx = n >= 4 ? 'cpc' : m >= 2 ? 'atypical' : 'cpp'; const make = useMemo(() => makePlexus({ crowd: 1, mitoses: Math.min(m, 12), dying: 2, ...f }), [m, f]); const key = `ep-rule-${m}-${FEAT.map((x) => (f[x.k] ? 1 : 0)).join('')}`;
  const list = [{ l: 'over 5 mitoses', on: m > 5 }, ...FEAT.map((x) => ({ l: x.l.toLowerCase(), on: f[x.k] }))];
  return (
    <Pair a={<><Slide tissue={key} make={make} seed={8} title="A tumor with the features you set" /><Note>For the picture all mitoses are put in one glass.</Note></>}
      b={<><Slider label="Mitoses in 10 fields (2.3 mm²)" value={m} min={0} max={15} onChange={setM} /><div className="grid gap-2 sm:grid-cols-2">{FEAT.map((x) => <Toggle key={x.k} label={x.l} on={f[x.k]} onChange={(v) => setF((o) => ({ ...o, [x.k]: v }))} />)}</div>
        <svg viewBox="0 0 360 92" className="h-auto w-full" role="img" aria-label={`${n} of 5 features of carcinoma`}><title>{`${n} of 5 features of carcinoma`}</title>{list.map((x, i) => <g key={x.l} transform={`translate(${i * 72} 0)`}><circle cx={36} cy={26} r={19} fill={x.on ? hsl(0, 70, 52) : 'transparent'} stroke={x.on ? hsl(0, 70, 45) : 'currentColor'} strokeOpacity={x.on ? 1 : 0.4} strokeWidth={2} /><text x={36} y={31} fontSize={15} fontWeight={700} textAnchor="middle" fill={x.on ? 'hsl(0 0% 100%)' : 'currentColor'}>{x.on ? '✓' : i + 1}</text>{x.l.split(' ').map((w, j, a) => (j === 0 ? <text key={w} x={36} y={60} fontSize={10} textAnchor="middle" fill="currentColor">{a.length > 2 ? `${a[0]} ${a[1]}` : a[0]}</text> : j === a.length - 1 ? <text key={w} x={36} y={73} fontSize={10} textAnchor="middle" fill="currentColor">{w}</text> : null))}</g>)}</svg>
        <div aria-live="polite"><Verdict tone={dx === 'cpc' ? 'stop' : dx === 'atypical' ? 'warn' : 'ok'} title={PNAME[dx]}>{dx === 'cpc' ? `${n} of 5 features: carcinoma.` : dx === 'atypical' ? `${m} mitoses make it at least atypical. ${n} of 5 features: ${4 - n} short of carcinoma.` : n > 0 ? `Fewer than 2 mitoses. ${n} of 5 features do not change the grade, yet describe them.` : 'Fewer than 2 mitoses and no other feature.'}</Verdict></div></>} />
  );
}
function PlexTool() {
  const [mode, setMode] = useState<'bench' | 'rule'>('bench');
  return (
    <Frame id="plexus-grader" title="The plexus grading bench" sub="Six generated glasses per tumor, about ten high-power fields in all. Count mitoses, tick the features, sign the grade." src={['ep-tho', 'ep-jei', 'ep-siop', 'ep-saf']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'bench', l: 'Grade a tumor' }, { v: 'rule', l: 'Play with the rule' }]} onChange={setMode} />
      {mode === 'bench' ? <GradeBench /> : <RuleBoard />}
    </Frame>
  );
}

/* ───────────── 3c. who gets the TP53 test ───────────── */
const SPOT: Record<string, [number, number]> = { grandfather: [140, 34], grandmother: [220, 34], aunt: [84, 116], mother: [180, 116], father: [256, 116], uncle: [326, 116] };
const RULE = { rare: 'The tumor alone is enough: choroid plexus carcinoma, adrenocortical carcinoma and embryonal anaplastic rhabdomyosarcoma at any age, with any family history.', breast: 'Breast cancer before 31 is enough on its own.', multi: 'Two core tumors in one person, the first before 46.', family: 'A core tumor before 46, plus a first or second degree relative with a core tumor before 56.', none: 'None of the four rules is met.' };
function FlagTool() {
  const q = useQuiz<'yes' | 'no'>(1); const f = familyCase(q.seed); const flag = tp53Flag(f); const right = flag.test ? 'yes' : 'no'; const open = !!q.guess; const red = hsl(0, 70, 50);
  const person = (k: string, male: boolean) => { const [x, y] = SPOT[k]; const r = f.relatives.find((v) => v.who === k); const by = open && flag.by === k; return <g key={k}>{male ? <rect x={x - 12} y={y - 12} width={24} height={24} fill={r ? hsl(255, 50, 55) : 'hsl(var(--card))'} stroke={by ? red : 'currentColor'} strokeWidth={by ? 4 : 1.8} /> : <circle cx={x} cy={y} r={12.5} fill={r ? hsl(255, 50, 55) : 'hsl(var(--card))'} stroke={by ? red : 'currentColor'} strokeWidth={by ? 4 : 1.8} />}<g fontSize={10} fill="currentColor" textAnchor="middle"><text x={x} y={y + 25}>{k}</text>{r && <text x={x} y={y + 37} fontWeight={700}>{`${r.tumor === 'sts' ? 'sarcoma' : TUM[r.tumor].replace(' cancer', '')}, ${r.age}`}</text>}</g></g>; };
  return (
    <Frame id="li-fraumeni-flag" title="Who gets a germline TP53 test?" sub="A new synthetic family each time. Square = man, circle = woman, filled = had cancer. Decide, then see which rule fired." src={['ep-ern', 'ep-fra', 'ep-cus']}>
      <Pair a={<svg viewBox="0 0 360 250" className="h-auto w-full" role="img" aria-label={`Family tree of a patient with ${TUM[f.tumor]} at ${f.age}`}><title>{`Family tree of a patient with ${TUM[f.tumor]} at ${f.age}`}</title>
          <g stroke="currentColor" strokeWidth={1.6} fill="none"><path d="M152 34H208M180 34V82M84 82H326M84 82V104M180 82V104M326 82V104M192 116H244M218 116V190" /></g>
          <rect x={243} y={74} width={26} height={16} fill="hsl(var(--card))" /><line x1={243} x2={269} y1={82} y2={82} stroke="currentColor" strokeWidth={1.6} />
          {person('grandfather', true)}{person('grandmother', false)}{person('aunt', false)}{person('mother', false)}{person('father', true)}{person('uncle', true)}
          <path d="M218 190l15 15l-15 15l-15 -15z" fill={hsl(305, 60, 50)} stroke="currentColor" strokeWidth={2} /><path d="M176 226l18 -12m-8 -1l8 1l-3 8" stroke="currentColor" strokeWidth={2} fill="none" /><text x={218} y={236} fontSize={11} fontWeight={700} textAnchor="middle" fill="currentColor">{`patient, ${f.age}`}</text>
        </svg>}
        b={<><p className="text-sm">The patient (diamond) is <b>{f.age} years</b> old and has <b>{TUM[f.tumor]}</b>. {f.relatives.length ? `Relatives: ${f.relatives.map((r) => `${r.who}, ${TUM[r.tumor]} at ${r.age}`).join('; ')}.` : 'No cancer is known in the family.'}</p>
          <Guess q={q} ask="Offer germline TP53 testing by the European criteria?" options={[{ v: 'yes', l: 'Yes' }, { v: 'no', l: 'No rule met' }]} right={right} />
          {open && <><Verdict tone={q.guess === right ? 'ok' : 'warn'} title={flag.test ? 'Offer the test' : 'No rule met today'}>{RULE[flag.rule]}{flag.by ? ` Here the ${flag.by} counts.` : ''}{f.tumor === 'cpp' && !flag.test ? ' Papilloma is not one of the three rare tumors. In southern Brazil none of 7 papillomas carried the local R337H variant, against 14 of 22 carcinomas.' : ''}{!flag.test ? ' Colon, lung and thyroid cancer are not core tumors. Ask again if the family changes.' : ''}</Verdict>
            {f.tumor === 'cpc' && <><Crowd title="Of 100 children with choroid plexus carcinoma and no other sign of the syndrome, 42 carried a TP53 variant" groups={[{ count: 42, label: 'carry a germline TP53 variant', hue: 305 }]} /><Note>French series, children with this tumor and no other sign of the syndrome. Ask before radiation is planned.</Note></>}<Next onClick={q.next}>Next family</Next></>}
          <details className="rounded-xl border p-3 text-sm"><summary className="cursor-pointer font-medium">What counts as a core tumor?</summary><p className="mt-2">Soft tissue sarcoma, osteosarcoma, brain tumors, adrenocortical carcinoma and early breast cancer. If proband and relative both have only breast cancer, this tool does not count the pair.</p><p className="mt-2">Child carriers of high-risk variants get an examination and abdominal ultrasound every six months, and MRI of the brain and of the whole body every year.</p></details></>} />
    </Frame>
  );
}

export const TOOLS_EP: Record<string, () => ReactElement> = {
  'vine-or-ring': () => <VineTool />,
  'dot-finder': () => <DotTool />,
  'ependymoma-groups': () => <GroupsTool />,
  'pf-a-or-b': () => <PfTool />,
  'cord-tumor-map': () => <CordTool />,
  'myxo-builder': () => <MyxoTool />,
  'filum-duel': () => <DuelTool />,
  'cobblestone': () => <CobbleTool />,
  'plexus-grader': () => <PlexTool />,
  'li-fraumeni-flag': () => <FlagTool />,
};
