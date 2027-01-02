/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { Crowd } from '@/components/care/Crowd';
import { Scope } from '@/components/micro/Scope';
import { Slide } from '@/components/micro/Slide';
import { BrainMap, type Lesion, type RegionMark } from '@/components/micro/BrainMap';
import { field } from '@/micro';
import { count } from '@/micro/tissue';
import { stain as stainOf } from '@/micro/stains';
import { baloMake, clockMake, sleeveMake } from '@/micro/recipes/wm';
import { useClock } from '@/lib/useClock';
import { rng } from '@/lib/skin';
import { cn } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import {
  ASKED, KIDS, LEUKO, MARKS, RELAPSE, STAGES, ageText, balo, baloRings, debris, kidOdds, leukoCase, mcd, myelinLeft, pathway, phaseOf, plaqueFor, share, sodium, target,
  type Attack, type Block, type Kid, type Leuko, type Phase, type Stage,
} from '@/lib/clinical/wm';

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
const Model = ({ children }: { children: ReactNode }) => <p className="mt-2 text-xs text-muted-foreground">{children}</p>;
/** Bars for stain strength: length plus words, never color alone. */
function Bars({ rows, title }: { rows: { l: string; v: number; hue: number; word: string }[]; title: string }) {
  const h = rows.length * 24 + 6;
  return <svg viewBox={`0 0 340 ${h}`} className="h-auto w-full" role="img" aria-label={title}><title>{title}</title>{rows.map((r, i) => <g key={r.l} transform={`translate(0 ${i * 24 + 4})`}><text x={0} y={13} fontSize={11.5} fill="currentColor">{r.l}</text><rect x={82} y={2} width={160} height={15} rx={4} className="fill-muted" stroke="currentColor" strokeOpacity={0.2} /><rect x={82} y={2} width={Math.max(0, Math.min(1.3, r.v)) * 123} height={15} rx={4} fill={hsl(r.hue, 60, 48)} /><text x={250} y={13} fontSize={11.5} fontWeight={600} fill="currentColor">{r.word}</text></g>)}</svg>;
}

/* ───────────── 1a. stage the plaque ───────────── */
const STAGE: Record<Stage, { l: string; rule: string; mean: string }> = {
  active: { l: 'Active', rule: 'CD68 cells fill the lesion from border to center, and many hold blue myelin granules.', mean: 'Write "active, demyelinating". This is the tissue behind an attack.' },
  mixed: { l: 'Mixed (rim only)', rule: 'CD68 cells sit only at the border. The center is a quiet scar.', mean: 'Write "mixed active and inactive". If it grows slowly with iron in the rim, it is the smoldering lesion of progressive disease.' },
  inactive: { l: 'Inactive', rule: 'Almost no CD68 cells, no blue, fewer axons, dense glial fibers.', mean: 'Write "inactive". Half of all plaques look like this after 30 years.' },
  shadow: { l: 'Remyelinated', rule: 'Evenly pale blue with a sharp edge, oligodendrocytes back, few CD68 cells.', mean: 'Write "remyelinated (shadow) plaque". The sheaths are thin but they work.' },
};
function StagerTool() {
  const q = useQuiz<Stage>(3); const right = plaqueFor(q.seed); const [st, setSt] = useState('he'); const key = `ms-${right}`; const [seen, setSeen] = useState<string[]>(['he']);
  const n = count(field(key, q.seed), stainOf('cd68'), ['macrophage with myelin debris', 'macrophage without myelin debris', 'activated microglia', 'iron-laden microglia']).n;
  return (
    <Frame id="plaque-stager" title="Stage the plaque" sub="Every slide is new. Switch stains, decide where the macrophages are, then name the stage." src={['wm-kuhl', 'wm-pop', 'wm-fris']}>
      <div className="grid gap-4 md:grid-cols-2">
        <Scope tissue={key} seed={q.seed} stains={['he', 'lfb', 'cd68', 'nf', 'gfap']} stain={st} onStain={(s) => { setSt(s); setSeen((o) => (o.includes(s) ? o : [...o, s])); }} labels={!!q.guess} title="Generated multiple sclerosis plaque" />
        <div className="min-w-0 space-y-3">
          <ol className="space-y-1 text-sm">{[['lfb', 'Luxol fast blue: is myelin gone, or thin and even?'], ['cd68', 'CD68: everywhere, at the rim, or nowhere?'], ['nf', 'Neurofilament: are axons kept?']].map(([k, t], i) => <li key={k} className="flex gap-2"><span aria-hidden="true">{seen.includes(k) ? '✓' : `${i + 1}.`}</span><span className={seen.includes(k) ? 'text-muted-foreground' : ''}>{t}</span></li>)}</ol>
          <Guess q={q} right={right} ask="Which stage?" options={STAGES.map((v) => ({ v, l: STAGE[v].l }))} />
          {q.guess && <Verdict tone={q.guess === right ? 'ok' : 'warn'} title={q.guess === right ? `Right: ${STAGE[right].l.toLowerCase()}` : `It is ${STAGE[right].l.toLowerCase()}`}>{STAGE[right].rule} This slide holds {n} macrophages and microglia of the active kind. {STAGE[right].mean}{q.guess !== right && ` Your choice, ${STAGE[q.guess].l.toLowerCase()}, would show: ${STAGE[q.guess].rule}`}</Verdict>}
          <Next onClick={() => { q.next(); setSt('he'); setSeen(['he']); }} />
        </div>
      </div>
      {q.guess && <div className="mt-4"><div className="mb-1 text-sm font-medium">The four stages on the same stain</div><div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{STAGES.map((s) => <figure key={s}><Slide tissue={`ms-${s}`} seed={7} stain={st === 'he' ? 'lfb' : st} title={`${STAGE[s].l} plaque, ${stainOf(st === 'he' ? 'lfb' : st).name}`} bar={false} /><figcaption className={cn('mt-0.5 text-center text-xs', s === right && 'font-semibold')}>{STAGE[s].l}</figcaption></figure>)}</div></div>}
      <Model>Slides are drawn by a model built on the 2017 rules.</Model>
    </Frame>
  );
}

/* ───────────── 1b. the plaque clock ───────────── */
const PHASE: Record<Phase, { l: string; t: string }> = { early: { l: 'Early demyelinating', t: 'Small proteins (CNP, MOG, MAG) are still inside. The cell ate within about 3 days.' }, late: { l: 'Late demyelinating', t: 'Small proteins are digested, MBP and PLP are left. The cell ate up to about 10 days ago.' }, post: { l: 'Post-demyelinating', t: 'No myelin protein is left, only PAS-positive lipid. The eating is over, but the foamy cell stays on.' } };
function MacDrawing({ day }: { day: number }) {
  const d = debris(day); const R = rng(5); const P = Array.from({ length: 42 }, () => { const a = R() * 6.28, r = 40 + R() * 34; return [150 + Math.cos(a) * r, 92 + Math.sin(a) * r * 0.88] as const; }); const fade = (lo: number, hi: number) => Math.max(0, Math.min(1, 1 - (day - lo) / (hi - lo)));
  const minor = d.minor ? Math.round(12 * fade(0, 4)) : 0, major = d.major ? Math.round(15 * fade(1, 12)) : 0, pas = Math.round(15 * Math.min(1, day / 9));
  return (
    <svg viewBox="0 0 360 186" className="h-auto w-full" role="img" aria-label={`Macrophage on day ${day}: ${minor ? 'small myelin proteins, ' : ''}${major ? 'large myelin proteins, ' : ''}lipid`}>
      <title>{`Macrophage on day ${day}`}</title>
      <ellipse cx={150} cy={92} rx={88} ry={78} fill="hsl(40 40% 92%)" stroke="hsl(260 20% 55%)" strokeWidth={2} /><ellipse cx={166} cy={84} rx={19} ry={16} fill="hsl(262 42% 48%)" />
      {P.slice(0, minor).map(([x, y], i) => <rect key={`a${i}`} x={x - 4} y={y - 4} width={8} height={8} rx={1.5} fill="hsl(285 65% 42%)" />)}
      {P.slice(12, 12 + major).map(([x, y], i) => <circle key={`b${i}`} cx={x} cy={y} r={5.2} fill="hsl(210 65% 45%)" />)}
      {P.slice(27, 27 + pas).map(([x, y], i) => <circle key={`c${i}`} cx={x} cy={y} r={4.6} fill="hsl(325 75% 82%)" stroke="hsl(325 75% 42%)" strokeWidth={1.4} />)}
      <g fontSize={11} fill="currentColor"><rect x={250} y={42} width={9} height={9} fill="hsl(285 65% 42%)" /><text x={264} y={51}>CNP, MOG, MAG</text><circle cx={254.5} cy={73} r={5} fill="hsl(210 65% 45%)" /><text x={264} y={77}>MBP, PLP (blue</text><text x={264} y={90}>on Luxol)</text><circle cx={254.5} cy={109} r={4.5} fill="hsl(325 75% 82%)" stroke="hsl(325 75% 42%)" strokeWidth={1.4} /><text x={264} y={113}>PAS lipid</text></g>
    </svg>
  );
}
function ClockTool() {
  const c = useClock({ rate: 2, max: 30 }); const day = Math.round(c.t); const d = debris(day); const ph = phaseOf(d.minor, d.major); const q = useQuiz<Phase>(2); const r = rng(q.seed * 41 + 1); r(); const right = (['early', 'late', 'post'] as Phase[])[Math.floor(r() * 3) % 3]; const fresh = ph !== 'post';
  const sx = (v: number) => 14 + (v / 30) * 332;
  return (
    <Frame id="plaque-clock" title="The plaque clock" sub="A macrophage digests myelin in a fixed order. What is left tells you when it ate." src={['wm-pop', 'wm-kuhl']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <MacDrawing day={day} />
          <Slider label="Days since the macrophage ate" value={day} min={0} max={30} unit=" days" onChange={(v) => { c.setRunning(false); c.setT(v); }} />
          <div className="flex flex-wrap gap-2"><Button variant="soft" onClick={() => { if (c.t >= 30) c.setT(0); c.setRunning(!c.running); }}>{c.running ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> Run</>}</Button><Button variant="outline" onClick={c.reset}><RotateCcw className="h-4 w-4" /> Reset</Button></div>
          <svg viewBox="0 0 360 74" className="h-auto w-full" role="img" aria-label="Which product is present on which day"><title>Which product is present on which day</title>{([['CNP, MOG, MAG', 0, 3, 285], ['MBP, PLP', 0, 10, 210], ['PAS lipid, longer than 30 days', 0, 30, 325]] as const).map(([l, a, b, h], i) => <g key={l}><rect x={sx(a)} y={4 + i * 19} width={sx(b) - sx(a)} height={14} rx={3} fill={hsl(h, 60, 50)} fillOpacity={0.35} stroke={hsl(h, 60, 45)} /><text x={i < 2 ? sx(b) + 5 : sx(a) + 6} y={15 + i * 19} fontSize={10.5} fill="currentColor">{l}</text></g>)}<path d={`M${sx(day).toFixed(1)} 0V62`} stroke="currentColor" strokeWidth={2} /><text x={Math.min(330, Math.max(24, sx(day)))} y={73} fontSize={10.5} textAnchor="middle" fill="currentColor">{`day ${day}`}</text></svg>
        </div>
        <div className="min-w-0 space-y-3">
          <div className="grid grid-cols-2 gap-2"><figure><Slide tissue={`wm-clock-${fresh}`} make={clockMake(fresh)} seed={4} stain="lfb" view={{ x: 200, y: 200, w: 180 }} title={`Luxol fast blue, day ${day}`} bar={false} /><figcaption className="text-center text-xs">Luxol fast blue</figcaption></figure><figure><Slide tissue={`wm-clock-${fresh}`} make={clockMake(fresh)} seed={4} stain="pas" view={{ x: 200, y: 200, w: 180 }} title={`PAS, day ${day}`} bar={false} /><figcaption className="text-center text-xs">PAS</figcaption></figure></div>
          <Verdict tone={ph === 'early' ? 'stop' : ph === 'late' ? 'warn' : 'info'} title={`Day ${day}: ${PHASE[ph].l.toLowerCase()}`}>{PHASE[ph].t}</Verdict>
          <div className="rounded-xl border p-3"><div className="mb-2 text-sm"><b>Mystery biopsy.</b> In the macrophages: MOG <b>{right === 'early' ? 'positive' : 'negative'}</b>, MBP <b>{right === 'post' ? 'negative' : 'positive'}</b>, PAS <b>positive</b>.</div><Guess q={q} right={right} ask="What do you report?" options={(['early', 'late', 'post'] as Phase[]).map((v) => ({ v, l: PHASE[v].l }))} />{q.guess && <p className="mt-2 text-sm" aria-live="polite">{PHASE[right].t}</p>}<div className="mt-2"><Next onClick={q.next}>Next biopsy</Next></div></div>
        </div>
      </div>
      <Model>Protein times (1 to 3 days, up to 10 days) come from a review. It gives no end date for the PAS lipid.</Model>
    </Frame>
  );
}

/* ───────────── 1c. demyelination or infarct ───────────── */
const TRY: { v: string; l: string; tells: boolean; why: string }[] = [
  { v: 'lfb', l: 'Luxol fast blue', tells: false, why: 'Myelin is gone in both lesions.' }, { v: 'nf', l: 'Neurofilament', tells: true, why: 'Axons cross a plaque and are gone from an infarct. This is the stain that decides.' },
  { v: 'cd68', l: 'CD68', tells: false, why: 'Macrophages fill both.' }, { v: 'gfap', l: 'GFAP', tells: false, why: 'Reactive astrocytes come to both.' },
];
function InfarctTool() {
  const q = useQuiz<'plaque' | 'infarct'>(2); const r = rng(q.seed * 53 + 2); r(); const right = r() < 0.5 ? 'plaque' : 'infarct'; const key = right === 'plaque' ? 'wm-bare' : 'wm-infarct'; const [open, setOpen] = useState<string[]>([]); const spent = open.length;
  return (
    <Frame id="demyelination-or-infarct" title="Plaque or infarct: you get two stains" sub="H&E shows a pale area full of macrophages. Spend two stains, then decide." src={['wm-kuhl', 'wm-pop']}>
      <div className="grid gap-4 md:grid-cols-2">
        <Scope tissue={key} seed={q.seed} stains={['he']} labels={false} title="Pale white matter lesion with macrophages" />
        <div className="min-w-0 space-y-3">
          <div><div className="mb-1 text-sm font-medium">Order stains ({Math.max(0, 2 - spent)} left)</div><div className="flex flex-wrap gap-1.5">{TRY.map((s) => <Chip key={s.v} on={open.includes(s.v)} disabled={!!q.guess || (spent >= 2 && !open.includes(s.v))} onClick={() => setOpen((o) => (o.includes(s.v) ? o : [...o, s.v]))}>{s.l}</Chip>)}</div></div>
          {open.length > 0 && <div className="grid grid-cols-2 gap-2">{open.map((s) => <figure key={s}><Slide tissue={key} seed={q.seed} stain={s} title={`${stainOf(s).name} of the lesion`} bar={false} /><figcaption className="text-center text-xs">{stainOf(s).name}</figcaption></figure>)}</div>}
          <Guess q={q} right={right} ask="What is it?" options={[{ v: 'plaque', l: 'Demyelination' }, { v: 'infarct', l: 'Infarct' }]} />
          {q.guess && <Verdict tone={q.guess === right ? 'ok' : 'warn'} title={right === 'plaque' ? 'Demyelination: myelin lost, axons kept' : 'Infarct: myelin and axons both lost'}>{open.includes('nf') ? 'You ordered the stain that decides.' : 'You decided without an axon stain. That was a guess: order neurofilament or silver next time.'} {open.filter((s) => s !== 'nf').map((s) => TRY.find((t) => t.v === s)?.why).join(' ')} {right === 'infarct' && 'Swollen axon ends line the edge where transport stopped.'}</Verdict>}
          <Next onClick={() => { q.next(); setOpen([]); }}>Next case</Next>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1d. the map of sites ───────────── */
type Site = 'peri' | 'cortex' | 'infra' | 'cord' | 'optic';
const SITE: Record<Site, { l: string; t: string }> = { peri: { l: 'Periventricular', t: 'Ovals at a right angle to the ventricle, each round a vein (Dawson fingers).' }, cortex: { l: 'Cortex or just under it', t: 'Touches or sits in the cortex. U fibers are involved, unlike in small vessel disease.' }, infra: { l: 'Brainstem or cerebellum', t: 'Pons surface, peduncles, floor of the fourth ventricle.' }, cord: { l: 'Spinal cord', t: 'Short, at the edge, mostly neck level. A long central lesion suggests NMOSD.' }, optic: { l: 'Optic nerve', t: 'The fifth site, new in the 2024 criteria.' } };
const MAPSITES = Object.keys(SITE) as Site[];
function MapTool() {
  const [on, setOn] = useState<Site[]>(['peri', 'cord']); const [last, setLast] = useState<Site>('cord'); const [p, setP] = useState({ time: false, csf: true, vein: false, rim: false }); const [kid, setKid] = useState(false); const x = mcd({ sites: on.length, ...p }); const has = (s: Site) => on.includes(s);
  const cor: Lesion[] = [...(has('peri') ? [{ x: 221, y: 87, r: 6.5, e: 1.9, kind: 'plaque' as const }, { x: 138, y: 88, r: 6, e: 2, kind: 'plaque' as const }, { x: 224, y: 106, r: 4.5, kind: 'plaque' as const }] : []), ...(has('cortex') ? [{ x: 251, y: 62, r: 6.5, kind: 'plaque' as const }, { x: 88, y: 92, r: 5.5, kind: 'plaque' as const }] : [])];
  const mid: Lesion[] = [...(has('peri') ? [{ x: 152, y: 86, r: 4.5, e: 1.6, kind: 'plaque' as const }, { x: 196, y: 90, r: 4.5, e: 1.6, kind: 'plaque' as const }] : []), ...(has('infra') ? [{ x: 194, y: 198, r: 6, kind: 'plaque' as const }, { x: 246, y: 176, r: 6, kind: 'plaque' as const }] : []), ...(has('cord') ? [{ x: 204, y: 257, r: 5, kind: 'plaque' as const }] : []), ...(has('optic') ? [{ x: 128, y: 158, r: 6, e: 1.5, kind: 'plaque' as const }] : [])];
  return (
    <Frame id="ms-map" title="Where plaques sit, and when it counts as MS" sub="Place lesions, add proof, and see whether the 2024 McDonald rule is met for a typical attack." src={['wm-mcd', 'wm-sam', 'wm-nmo']}>
      <Presets items={[{ l: 'Two sites only', v: [['peri', 'cortex'], { time: false, csf: false, vein: false, rim: false }] as const }, { l: 'Four sites', v: [['peri', 'cortex', 'infra', 'cord'], { time: false, csf: false, vein: false, rim: false }] as const }, { l: 'One site, bands, rim', v: [['infra'], { time: false, csf: true, vein: false, rim: true }] as const }]} onPick={(v) => { setOn([...v[0]]); setP({ ...v[1] }); setLast(v[0][0]); }} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-2"><BrainMap view="coronal" lesions={cor} title="Coronal slice with plaques" /><BrainMap view="midline" lesions={mid} title="Midline view with plaques" /></div>
        <div className="min-w-0 space-y-3">
          <div><div className="mb-1 text-sm font-medium">Sites with lesions: {on.length} of 5</div><div className="flex flex-wrap gap-1.5">{MAPSITES.map((s) => <Chip key={s} on={has(s)} onClick={() => { setLast(s); setOn((o) => (o.includes(s) ? o.filter((k) => k !== s) : [...o, s])); }}>{SITE[s].l}</Chip>)}</div><p className="mt-1.5 text-xs text-muted-foreground" aria-live="polite">{SITE[last].l}: {SITE[last].t}</p></div>
          <Toggle label="New lesion over time, or old and new together" on={p.time} onChange={(time) => setP({ ...p, time })} />
          <Toggle label="Oligoclonal bands or high kappa chains" on={p.csf} onChange={(csf) => setP({ ...p, csf })} />
          <Toggle label="Central vein sign" hint="6 lesions with a vein, or most of them if fewer than 10" on={p.vein} onChange={(vein) => setP({ ...p, vein })} />
          <Toggle label="A paramagnetic rim lesion" on={p.rim} onChange={(rim) => setP({ ...p, rim })} />
          <Toggle label="Patient is under 12 years" on={kid} onChange={setKid} />
          <Verdict tone={kid ? 'warn' : x.met ? 'ok' : 'info'} title={kid ? 'Under 12: MOG antibody first' : x.met ? 'The rule is met, if nothing explains it better' : 'Not met yet'}>{kid ? 'Do not apply the criteria to a first ADEM. ' : ''}{{ sites: 'Four or five sites need no proof of time.', two: 'Two or more sites plus one proof: time, spinal fluid or central veins.', one: 'One site needs two proofs: time or spinal fluid, and central veins or a rim lesion.', none: 'No lesion is placed.', proof: 'Spread in space is shown. Add proof of time, spinal fluid or central veins.', single: 'Only one site. You need time or spinal fluid, plus central veins or a rim lesion.' }[x.why]}</Verdict>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2a. the target board ───────────── */
const ATT: Record<Attack, { l: string; dx: string; slide: string; hue: number; steps: string[] }> = {
  aqp4: { l: 'Anti-AQP4', dx: 'NMOSD', slide: 'nmosd', hue: 350, steps: ['Healthy: astrocyte feet wrap the vessel and carry AQP4.', 'Antibody binds AQP4 on the feet and complement switches on.', 'The feet die. AQP4 and GFAP fall while myelin still looks normal.', 'Oligodendrocytes die next, then myelin.', 'Late: no astrocytes, little myelin, many axons lost, sometimes a cavity.'] },
  mog: { l: 'Anti-MOG', dx: 'MOGAD', slide: 'adem', hue: 205, steps: ['Healthy: MOG sits on the outermost layer of the sheath.', 'Antibody binds the outside of the sheath.', 'CD4 T cells and granulocytes arrive, complement is fixed on the lesion.', 'The sheath is lost as a whole. MOG does not vanish before the other proteins.', 'Late: bare axons, astrocytes alive and reactive.'] },
  ms: { l: 'Neither (MS)', dx: 'MS', slide: 'ms-active', hue: 46, steps: ['Healthy.', 'T and B cells cross a small vein.', 'Microglia and macrophages strip the sheath.', 'A sharp plaque forms. AQP4 on astrocytes goes up, not down.', 'Late: a glial scar, or thin new sheaths.'] },
};
const MHUE: Record<string, number> = { AQP4: 190, GFAP: 30, MOG: 285, MBP: 210, Axons: 140, Complement: 350 };
const comp = (v: number) => (v > 0.6 ? 'heavy' : v > 0.2 ? 'some' : v > 0.02 ? 'trace' : 'none');
const word = (v: number) => (v > 1.08 ? 'raised' : v > 0.85 ? 'normal' : v > 0.3 ? 'reduced' : v > 0.02 ? 'lost' : 'none');
function CellScene({ a, step }: { a: Attack; step: number }) {
  const m = target(a, step); const ab = a !== 'ms' && step > 0 && step < 4; const wraps = 6; const left = Math.round(wraps * m.MBP);
  return (
    <svg viewBox="0 0 360 206" className="h-auto w-full" role="img" aria-label={`${ATT[a].dx}, step ${step} of 4: ${ATT[a].steps[step]}`}>
      <title>{`${ATT[a].dx}, step ${step}`}</title>
      <circle cx={62} cy={100} r={34} fill="hsl(355 60% 82%)" stroke="hsl(355 50% 50%)" strokeWidth={3} />{[[52, 92], [70, 104], [58, 112], [72, 88]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={7} ry={5} fill="hsl(4 75% 52%)" />)}
      {Array.from({ length: 10 }, (_, i) => { const t = (i / 10) * Math.PI * 2 + 0.3; const ok = i / 10 < Math.min(1, m.GFAP); const w = Math.min(1, m.AQP4); const x = 62 + Math.cos(t) * 43, y = 100 + Math.sin(t) * 43; return <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${Math.round((t * 180) / Math.PI + 90)})`}><ellipse cx={0} cy={0} rx={11.5} ry={5} fill={ok ? 'hsl(30 75% 62%)' : 'none'} stroke="hsl(30 55% 40%)" strokeWidth={1} strokeDasharray={ok ? undefined : '2 2'} />{i / 10 < w && [-6, 0, 6].map((u) => <rect key={u} x={u - 1.4} y={3} width={2.8} height={5} fill="hsl(190 85% 36%)" />)}</g>; })}
      {m.GFAP > 0.3 && <g stroke="hsl(30 65% 50%)" strokeWidth={m.GFAP > 1.08 ? 4 : 2.5} fill="none"><path d="M104 84C124 70 136 58 148 50M104 112C126 122 138 134 150 146" /><path d="M148 50C160 40 172 42 176 32M148 50C164 52 170 60 180 58" /></g>}<circle cx={148} cy={50} r={10} fill={m.GFAP > 0.3 ? 'hsl(30 75% 62%)' : 'none'} stroke="hsl(30 55% 40%)" strokeDasharray={m.GFAP > 0.3 ? undefined : '3 2'} />
      {Array.from({ length: left }, (_, i) => <rect key={i} x={196 - i * 1.5} y={97 - i * 4.4} width={142 + i * 3} height={36 + i * 8.8} rx={16} fill="none" stroke={i === left - 1 && m.MOG > 0.3 ? 'hsl(285 65% 50%)' : 'hsl(210 65% 52%)'} strokeWidth={i === left - 1 ? 3 : 2.4} />)}
      {m.Axons > 0.5 ? <path d="M184 115H352" stroke="hsl(140 45% 42%)" strokeWidth={20} strokeLinecap="round" /> : <path d="M184 115H240M296 115H352" stroke="hsl(140 45% 42%)" strokeWidth={20} strokeLinecap="round" />}
      {ab && a === 'aqp4' && [0, 1, 2, 3, 4].map((i) => { const t = i * 1.25 + 0.9; return <g key={i} transform={`translate(${(62 + Math.cos(t) * 55).toFixed(1)} ${(100 + Math.sin(t) * 55).toFixed(1)}) rotate(${Math.round((t * 180) / Math.PI + 90)})`}><path d="M0 4V-3M0 -3L-5 -9M0 -3L5 -9" stroke="hsl(350 80% 48%)" strokeWidth={2.4} transform="rotate(180)" fill="none" /></g>; })}
      {ab && a === 'mog' && [214, 250, 286, 320].map((x, i) => { const y = 97 - Math.max(0, left - 1) * 4.4 - 10; return <path key={i} d={`M${x} ${y - 7}V${y}M${x} ${y}L${x - 5} ${y + 7}M${x} ${y}L${x + 5} ${y + 7}`} stroke="hsl(350 80% 48%)" strokeWidth={2.4} fill="none" />; })}
      {m.Complement > 0.3 && <g fill="hsl(350 80% 45%)">{(a === 'aqp4' ? [[18, 72], [30, 146], [88, 150], [102, 56]] : [[228, 66], [270, 64], [306, 66], [262, 172]]).map(([x, y], i) => <path key={i} d={`M${x} ${y - 6}L${x + 5.5} ${y + 4}H${x - 5.5}Z`} />)}</g>}
      <g fontSize={11} fill="currentColor"><text x={62} y={178} textAnchor="middle">vessel with</text><text x={62} y={191} textAnchor="middle">astrocyte feet</text><text x={268} y={191} textAnchor="middle">myelin sheath and axon</text>{ab && <text x={12} y={14}>Y = antibody</text>}{m.Complement > 0.3 && <text x={100} y={14}>triangle = complement</text>}</g>
    </svg>
  );
}
function TargetTool() {
  const [a, setA] = useState<Attack>('aqp4'); const [step, setStep] = useState(2); const m = target(a, step); const q = useQuiz<Attack>(1);
  const r = rng(q.seed * 61 + 4); r(); const right = (['aqp4', 'mog', 'ms'] as Attack[])[Math.floor(r() * 3) % 3]; const mys = target(right, r() < 0.5 ? 2 : 3);
  const why: Record<Attack, string> = { aqp4: 'AQP4 and GFAP are lost, and more is lost of them than of myelin: the astrocyte was hit first. Send AQP4 antibody.', mog: 'Myelin is lost with astrocytes and AQP4 kept, and complement is present. Send MOG antibody: the serum, not a loss of MOG on the slide, proves it.', ms: 'Myelin is lost, AQP4 is raised on living astrocytes and complement is scant.' };
  return (
    <Frame id="target-board" title="The target board" sub="Choose the antibody and move through the attack. Watch which stain falls first." src={['wm-nmo', 'wm-misu', 'wm-mog']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3"><Segmented label="What is attacked?" value={a} options={(Object.keys(ATT) as Attack[]).map((v) => ({ v, l: ATT[v].l }))} onChange={setA} /><CellScene a={a} step={step} /><Slider label="Step of the attack" value={step} min={0} max={4} onChange={setStep} /><p className="min-h-[3rem] text-sm" aria-live="polite"><b>{ATT[a].dx}.</b> {ATT[a].steps[step]}</p></div>
        <div className="min-w-0 space-y-3">
          <div className="text-sm font-medium">Stains on the lesion at this step</div><Bars title={`Stain strength in ${ATT[a].dx} at step ${step}`} rows={MARKS.map((k) => ({ l: k, v: m[k], hue: MHUE[k], word: k === 'Complement' ? comp(m[k]) : word(m[k]) }))} />
          <div className="grid grid-cols-2 gap-2"><figure><Slide tissue={ATT[a].slide} seed={2} stain="gfap" title={`GFAP in ${ATT[a].dx}`} bar={false} /><figcaption className="text-center text-xs">GFAP, active lesion</figcaption></figure><figure><Slide tissue={ATT[a].slide} seed={2} stain="lfb" title={`Luxol fast blue in ${ATT[a].dx}`} bar={false} /><figcaption className="text-center text-xs">Luxol fast blue</figcaption></figure></div>
        </div>
      </div>
      <div className="mt-4 rounded-xl border p-3"><div className="mb-2 text-sm"><b>Mystery lesion.</b> Read the stain report, then name the attack.</div><div className="grid gap-3 md:grid-cols-2"><Bars title="Stain report of the mystery lesion" rows={MARKS.map((k) => ({ l: k, v: mys[k], hue: MHUE[k], word: k === 'Complement' ? comp(mys[k]) : word(mys[k]) }))} /><div className="space-y-2"><Guess q={q} right={right} ask="Which disease?" options={(Object.keys(ATT) as Attack[]).map((v) => ({ v, l: ATT[v].dx }))} />{q.guess && <p className="text-sm" aria-live="polite">{why[right]}</p>}<Next onClick={q.next}>Next lesion</Next></div></div></div>
      <Model>The bars show the order of loss reported in tissue studies, not measured amounts. The MOGAD slide shows its perivenous part.</Model>
    </Frame>
  );
}

/* ───────────── 2b. sleeves or sheets ───────────── */
type Sl = 'perivenous' | 'confluent' | 'both';
const SL: Record<Sl, { l: string; t: string; next: string }> = {
  perivenous: { l: 'Perivenous sleeves', t: 'Each loss is a narrow collar with a vein in the middle, and myelin between the collars is normal. This favors ADEM.', next: 'Send MOG and AQP4 antibodies.' },
  confluent: { l: 'One confluent sheet', t: 'Loss spreads far beyond any one vein, with a common edge. This favors MS.', next: 'Stage it by its macrophages.' },
  both: { l: 'Both together', t: 'Sleeves and a sheet lie in the same tissue. This is the pattern seen most in MOGAD.', next: 'Send MOG antibody, above all in a child.' },
};
function SleeveTool() {
  const q = useQuiz<Sl>(2); const r = rng(q.seed * 71 + 3); r(); const right = (['perivenous', 'confluent', 'both'] as Sl[])[Math.floor(r() * 3) % 3]; const [st, setSt] = useState('he'); const [grp, setGrp] = useState<'adem' | 'coma'>('coma'); const A = grp === 'adem' ? [10, 9] : [8, 1];
  return (
    <Frame id="perivenous-vs-confluent" title="Sleeves or sheets?" sub="The shape of the loss sorts ADEM, MS and MOGAD. Start on H&E, then check with a myelin stain." src={['wm-young', 'wm-mog']}>
      <div className="grid gap-4 md:grid-cols-2">
        <Scope tissue={`wm-sleeve-${right}`} make={sleeveMake(right)} seed={q.seed} stains={['he', 'lfb', 'cd68', 'nf', 'cd3']} stain={st} onStain={setSt} labels={!!q.guess} title="Generated demyelinating lesion" />
        <div className="min-w-0 space-y-3">
          <Guess q={q} right={right} ask="Which pattern?" options={(Object.keys(SL) as Sl[]).map((v) => ({ v, l: SL[v].l }))} />
          {q.guess && <Verdict tone={q.guess === right ? 'ok' : 'warn'} title={SL[right].l}>{SL[right].t} {SL[right].next}</Verdict>}
          <Next onClick={() => { q.next(); setSt('he'); }} />
          <div className="rounded-xl border p-3"><Segmented label="What the pattern meant in 104 people" value={grp} options={[{ v: 'coma', l: 'Drowsy or comatose' }, { v: 'adem', l: 'Fit ADEM rules' }]} onChange={setGrp} />
            <div className="mt-2 space-y-2"><Crowd n={13} cols={13} title={`Perivenous loss: ${A[0]} of 13`} groups={[{ count: A[0], label: 'of 13 with perivenous loss', hue: 20 }]} /><Crowd n={91} cols={23} title={`Confluent loss: ${grp === 'adem' ? 8 : 1} of 91`} groups={[{ count: grp === 'adem' ? 8 : 1, label: 'of 91 with confluent loss', hue: 210 }]} /></div></div>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2c. Balo rings ───────────── */
function BaloTool() {
  const c = useClock({ rate: 9, max: 62 }); const [demy, setDemy] = useState(8); const [keep, setKeep] = useState(6); const t = c.t > 0 ? c.t : 50; const rings = baloRings(t, demy, keep); const unit = demy + keep; const k = 92 / 62; const shown = Math.max(1, Math.min(4, rings));
  const bands = Array.from({ length: Math.ceil(t / unit) + 1 }, (_, i) => i * unit).filter((s) => s < t); const probe = 30;
  return (
    <Frame id="balo-rings" title="Grow a Balo lesion" sub="A wave of demyelination runs out. Tissue just ahead of it is warned, protects itself and survives as a ring." src={['wm-balo']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <svg viewBox="0 0 360 200" className="h-auto w-full" role="img" aria-label={`Model lesion with ${rings} demyelinated rings`}>
            <title>{`Model lesion with ${rings} demyelinated rings`}</title>
            <rect x={1} y={1} width={358} height={198} rx={10} fill="hsl(207 56% 52%)" />
            {[...bands].reverse().map((s) => <g key={s}><circle cx={130} cy={100} r={Math.min(97, Math.min(t, s + demy) * k + 3)} fill="hsl(40 30% 92%)" />{s > 0 && <circle cx={130} cy={100} r={s * k + 3} fill="hsl(207 56% 52%)" />}</g>)}
            <circle cx={130} cy={100} r={Math.min(97, t * k + 3)} fill="none" stroke="hsl(20 90% 50%)" strokeWidth={2.5} strokeDasharray="5 3" /><circle cx={130} cy={100} r={3.5} fill="hsl(355 75% 48%)" />
            <g fontSize={11.5} fill="hsl(0 0% 100%)"><rect x={238} y={18} width={114} height={92} rx={8} fill="hsl(215 50% 20%)" /><rect x={246} y={27} width={12} height={10} fill="hsl(40 30% 92%)" /><text x={264} y={36}>myelin lost</text><rect x={246} y={46} width={12} height={10} fill="hsl(207 56% 52%)" stroke="hsl(0 0% 100%)" /><text x={264} y={55}>myelin kept</text><path d="M246 70H258" stroke="hsl(20 90% 60%)" strokeWidth={2.5} strokeDasharray="5 3" /><text x={264} y={74}>front</text><circle cx={252} cy={89} r={3.5} fill="hsl(355 75% 58%)" /><text x={264} y={93}>vein</text></g>
          </svg>
          <div className="flex flex-wrap gap-2"><Button variant="soft" onClick={() => { if (c.t >= 62) c.setT(0); c.setRunning(!c.running); }}>{c.running ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> Grow</>}</Button><Button variant="outline" onClick={c.reset}><RotateCcw className="h-4 w-4" /> Reset</Button></div>
          <Slider label="Width lost at each step" value={demy} min={4} max={14} onChange={setDemy} /><Slider label="Width protected ahead of the front" value={keep} min={2} max={12} onChange={setKeep} />
        </div>
        <div className="min-w-0 space-y-3">
          <figure><Slide tissue={`wm-balo-${shown}`} make={baloMake(shown)} seed={3} stain="lfb" title={`Luxol fast blue with ${shown} demyelinated ${shown === 1 ? 'band' : 'bands'}`} /><figcaption className="mt-0.5 text-xs text-muted-foreground">The same lesion on Luxol fast blue, up to 4 bands.</figcaption></figure>
          <div className="grid grid-cols-2 gap-2"><Stat label="Rings in your lesion" value={rings} /><Stat label="Median in 40 patients" value="3 (2 to 10)" /></div>
          <Verdict tone="info" title={rings < 2 ? 'One ring: not yet Balo by the MRI rule' : `${rings} rings: fits the MRI rule`}>The series asked for two or more rings. Tissue at a fixed point halfway out is {balo(probe, t, demy, keep) ? 'demyelinated' : 'still myelinated'} now. Narrow the protected band and the rings merge toward an ordinary plaque.</Verdict>
        </div>
      </div>
      <Model>A teaching model of the preconditioning idea: hypoxia-type protective proteins are found at the rim. Widths are in model units.</Model>
    </Frame>
  );
}

/* ───────────── 2d. the child with a first attack ───────────── */
const KID: Record<Kid, { l: string; hue: number }> = { adem: { l: 'ADEM', hue: 20 }, cis: { l: 'single typical attack', hue: 210 }, ms: { l: 'MS', hue: 46 }, nmosd: { l: 'NMOSD', hue: 350 } };
const KORD: Kid[] = ['adem', 'cis', 'ms', 'nmosd'];
function ChildTool() {
  const [age, setAge] = useState(6); const [mog, setMog] = useState<'pos' | 'neg'>('pos'); const [later, setLater] = useState<'all' | 'stays' | 'clears'>('all'); const [g, setG] = useState(30); const [shown, setShown] = useState(false);
  const o = kidOdds(mog === 'pos'); const raw = KORD.map((k) => Math.round(o[k] * 100)); raw[1] += 100 - raw.reduce((a, b) => a + b, 0); const rel = RELAPSE[later];
  return (
    <Frame id="child-demyelination" title="A child's first attack" sub="What the MOG antibody does to the odds, from two cohorts of children." src={['wm-henn', 'wm-wat', 'wm-sam']}>
      <div className="mb-4 rounded-xl border p-3"><div className="text-sm font-medium">Guess first: of 100 children with ADEM, how many carry MOG antibody?</div><Slider label="Your guess" value={g} min={0} max={100} onChange={(v) => { setG(v); setShown(false); }} /><div className="mt-2 flex flex-wrap items-center gap-3"><Button variant="soft" onClick={() => setShown(true)}>Show the answer</Button>{shown && <span className="text-sm" aria-live="polite"><b>57.</b> You were {Math.abs(g - 57)} off. In MS it was 8, in NMOSD and in a single typical attack 25 each.</span>}</div></div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Slider label="Age" value={age} min={1} max={17} unit=" years" onChange={setAge} /><Segmented label="MOG antibody" value={mog} options={[{ v: 'pos', l: 'Positive' }, { v: 'neg', l: 'Negative' }]} onChange={setMog} />
          <Crowd n={100} title={`Diagnoses among 100 children with ${mog === 'pos' ? 'a positive' : 'a negative'} antibody`} groups={KORD.map((k, i) => ({ count: raw[i], label: KID[k].l, hue: KID[k].hue }))} />
          <p className="text-xs text-muted-foreground">Computed from {KORD.reduce((a, k) => a + KIDS[k][0], 0)} children at their first attack. The paper links a high titer with younger age but its abstract gives no odds by age, so the age slider changes the advice, not the figure.</p>
        </div>
        <div className="min-w-0 space-y-3">
          <Verdict tone={age < 12 ? 'warn' : 'info'} title={age < 12 ? 'Under 12: test MOG antibody in every first attack' : '12 and older: test when something does not fit MS'}>{age < 12 ? 'The 2024 McDonald revision asks for the test and does not apply the MS criteria to a first ADEM.' : 'Ask for it with a swollen or long optic nerve, a long cord lesion, encephalopathy or blurred large lesions.'}</Verdict>
          {mog === 'pos' ? <div className="space-y-2"><Segmented label="The antibody later on" value={later} options={[{ v: 'all', l: 'Not known' }, { v: 'stays', l: 'Stays' }, { v: 'clears', l: 'Vanishes' }]} onChange={setLater} /><Crowd n={rel[1]} cols={Math.min(21, rel[1])} title={`${rel[0]} of ${rel[1]} relapsed`} groups={[{ count: rel[0], label: `of ${rel[1]} relapsed (${Math.round(share(rel) * 100)}%)`, hue: 350 }]} /><p className="text-sm">{later === 'stays' ? 'A lasting antibody marks the group to watch most closely.' : later === 'clears' ? 'Lower, but not zero.' : 'In 57% the antibody vanished, after about a year at the median.'}</p></div>
            : <Verdict tone="info" title="A negative test moves the odds toward MS">MS rises from {Math.round(kidOdds(true).ms * 100)}% to {Math.round(kidOdds(false).ms * 100)}% of the group. Send AQP4 antibody too. Next: <Go id="ms-plaque">the MS plaque</Go>.</Verdict>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3a. name the leukodystrophy ───────────── */
const WHERE: Record<Leuko, { view: 'coronal' | 'side'; lesions: Lesion[]; marks?: Record<string, RegionMark>; t: string }> = {
  krabbe: { view: 'coronal', lesions: [{ x: 222, y: 84, r: 13, e: 1.5, kind: 'soft' }, { x: 138, y: 84, r: 13, e: 1.5, kind: 'soft' }], marks: { thalamus: { hue: 265, amount: 0.35 } }, t: 'Around the ventricles, with the thalami and long tracts. U fibers clear.' },
  mld: { view: 'coronal', lesions: [{ x: 226, y: 82, r: 17, e: 1.6, kind: 'soft' }, { x: 134, y: 82, r: 17, e: 1.6, kind: 'soft' }], t: 'Around the ventricles on both sides, butterfly shaped. U fibers clear. Gray nuclei normal.' },
  xald: { view: 'side', lesions: [{ x: 268, y: 112, r: 31, e: 1.1, kind: 'soft' }], t: 'Both parieto-occipital lobes, crossing the splenium, with an enhancing front edge.' },
  alexander: { view: 'side', lesions: [{ x: 92, y: 98, r: 34, e: 1.1, kind: 'soft' }], t: 'Both frontal lobes first.' },
  canavan: { view: 'coronal', lesions: [[258, 50], [284, 78], [284, 158], [262, 190], [222, 44]].flatMap(([x, y]) => [{ x, y, r: 9, kind: 'soft' as const }, { x: 360 - x, y, r: 9, kind: 'soft' as const }]), t: 'Diffuse, and worst just under the cortex.' },
  pmd: { view: 'coronal', lesions: [], t: '' }, vwm: { view: 'coronal', lesions: [], t: '' },
};
function LeukoTool() {
  const q = useQuiz<Leuko>(3); const cs = useMemo(() => leukoCase(q.seed), [q.seed]); const [open, setOpen] = useState(false); const d = LEUKO[cs.dx], w = WHERE[cs.dx]; const g = q.guess ? LEUKO[q.guess] : null;
  return (
    <Frame id="leuko-finder" title="Name the leukodystrophy" sub="A new child each time: age, head, map. Commit early, or open the slide first." src={['wm-krab', 'wm-po', 'wm-aldnp', 'wm-alex', 'wm-canav', 'wm-mldml']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <div className="grid grid-cols-3 gap-2"><Stat label="Age at start" value={ageText(cs.months)} /><Stat label="Sex" value={cs.sex} /><Stat label="Head" value={cs.head === 'big' ? 'large' : 'normal'} /></div>
          <BrainMap view={w.view} lesions={w.lesions} marks={w.marks} title="Map of the white matter change" /><p className="text-sm">{w.t}</p>
        </div>
        <div className="min-w-0 space-y-3">
          {open || q.guess ? <Scope key={q.seed} tissue={d.slide} seed={q.seed} labels={!!q.guess} title="White matter of this child" /> : <Button onClick={() => setOpen(true)}>Open the slide</Button>}
          <Guess q={q} right={cs.dx} ask="Which disease?" options={ASKED.map((v) => ({ v, l: LEUKO[v].name.replace('Metachromatic leukodystrophy', 'Metachromatic').replace('X-linked adrenoleukodystrophy', 'X-linked ALD').replace(' disease', '') }))} />
          {q.guess && <Verdict tone={q.guess === cs.dx ? 'ok' : 'warn'} title={`${d.name}, ${d.gene}`}>{`The slide clue: ${d.clue}. U fibers: ${d.u === 'hit' ? 'hit early' : d.u === 'late' ? 'spared until late' : 'mostly spared'}.`}{g && q.guess !== cs.dx && ` ${g.name} would show ${g.clue}.`}{!open && q.guess === cs.dx && ' You named it from the map alone.'}</Verdict>}
          <Next onClick={() => { q.next(); setOpen(false); }}>Next child</Next>
        </div>
      </div>
      <Model>Ages are drawn from the published start of each form. Other forms and adults exist.</Model>
    </Frame>
  );
}

/* ───────────── 3b. U fibers ───────────── */
const UD: { v: Leuko; l: string }[] = [{ v: 'mld', l: 'Metachromatic' }, { v: 'krabbe', l: 'Krabbe' }, { v: 'canavan', l: 'Canavan' }, { v: 'vwm', l: 'Vanishing white matter' }];
const blue = (k: number) => `color-mix(in srgb, hsl(207 62% 44%) ${Math.round(Math.max(0, Math.min(1, k)) * 100)}%, hsl(290 24% 91%))`;
function Gyrus({ core, u, title }: { core: number; u: number; title: string }) {
  const outer = 'M0 190V120C30 120 34 96 40 70C48 22 88 12 110 12C140 12 166 24 172 66C176 96 176 128 184 132C192 128 192 96 196 66C202 24 228 12 256 12C284 12 320 24 326 72C330 98 334 120 360 120V190Z';
  return <svg viewBox="0 0 360 190" className="h-auto w-full" role="img" aria-label={title}><title>{title}</title><path d={outer} fill="hsl(290 20% 80%)" stroke="hsl(290 15% 55%)" /><path d="M0 190V143C48 143 56 116 62 84C68 42 92 34 110 34C132 34 146 44 151 78C156 118 160 156 184 156C208 156 212 118 217 78C222 44 238 34 256 34C276 34 298 42 304 86C309 118 318 143 360 143V190Z" fill={blue(u)} /><path d="M0 190V157C60 155 70 122 75 90C80 56 98 48 110 48C126 48 134 56 138 84C142 130 150 172 184 172C218 172 226 130 230 84C234 56 244 48 256 48C270 48 286 56 291 92C296 126 306 155 360 157V190Z" fill={blue(core)} /><g fontSize={11.5} fontWeight={600} fill="hsl(260 40% 18%)"><text x={110} y={28} textAnchor="middle">cortex</text></g><g fontSize={11.5} fontWeight={600} stroke="hsl(0 0% 100%)" strokeWidth={3} paintOrder="stroke" fill="hsl(260 40% 18%)"><text x={184} y={186} textAnchor="middle">deep white matter</text><text x={184} y={166} textAnchor="middle" fontSize={10.5}>U fibers</text></g></svg>;
}
function UfiberTool() {
  const [dx, setDx] = useState<Leuko>('mld'); const [t, setT] = useState(50); const m = myelinLeft(LEUKO[dx].u, t / 100); const q = useQuiz<'u' | 'n'>(4); const r = rng(q.seed * 83 + 9); r(); const right = r() < 0.55 ? 'n' : 'u'; const lv = right === 'u' ? { core: 0.35 + r() * 0.35, u: 0.02 + r() * 0.1 } : { core: 0.03 + r() * 0.15, u: 0.85 + r() * 0.15 };
  return (
    <Frame id="ufiber" title="U fibers: spared or hit?" sub="Two gyri on a whole-slide myelin stain. Let the disease advance and watch the thin band under the cortex." src={['wm-leuk', 'wm-krab', 'wm-canav']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3"><Segmented value={dx} options={UD} onChange={setDx} label="Disease" /><Gyrus core={m.core} u={m.u} title={`Myelin stain: deep white matter ${Math.round(m.core * 100)}%, U fibers ${Math.round(m.u * 100)}%`} /><Slider label="Disease course" value={t} min={0} max={100} unit="%" onChange={setT} />
          <div className="grid grid-cols-2 gap-2"><Stat label="Deep myelin left" value={`${Math.round(m.core * 100)}%`} /><Stat label="U fiber myelin left" value={`${Math.round(m.u * 100)}%`} /></div>
          <p className="text-sm" aria-live="polite">{LEUKO[dx].u === 'hit' ? 'The sponge starts at the junction of cortex and white matter, so the U fibers go first.' : LEUKO[dx].u === 'late' ? 'U fibers hold out for long and fall at the end. In an infant who dies late, little may be left.' : 'The blue line under the cortex stays when the depths are already pale.'}</p></div>
        <div className="min-w-0 space-y-3 rounded-xl border p-3"><div className="text-sm font-medium">Read this one</div><Gyrus core={lv.core} u={lv.u} title="Unknown case, myelin stain" /><Guess q={q} right={right} ask="What are the U fibers?" options={[{ v: 'n', l: 'Spared' }, { v: 'u', l: 'Hit' }]} />{q.guess && <Verdict tone={q.guess === right ? 'ok' : 'warn'} title={right === 'u' ? 'Hit: think Canavan disease first' : 'Spared: the rule for most leukodystrophies'}>{right === 'u' ? 'In a baby with a large head ask for urine N-acetylaspartate. Cortical MS plaques and PML also take U fibers, but not evenly on both sides.' : 'Metachromatic, Krabbe, X-linked ALD and vanishing white matter remain. The clue cell decides.'}</Verdict>}<Next onClick={q.next}>Next case</Next></div>
      </div>
      <Model>The speed of loss is a model; which band goes first is from the cited reviews.</Model>
    </Frame>
  );
}

/* ───────────── 3c. the enzyme line ───────────── */
const BL: { v: Block; l: string; t: string }[] = [
  { v: 'none', l: 'No block', t: 'Both lipids flow through. Myelin is renewed without waste.' }, { v: 'ARSA', l: 'Arylsulfatase A', t: 'Sulfatide cannot lose its sulfate. It fills macrophages, glia, neurons and Schwann cells: metachromatic leukodystrophy.' },
  { v: 'SAPB', l: 'Saposin B (PSAP)', t: 'The enzyme works in the test tube but lacks its helper. Sulfatide builds up with a NORMAL arylsulfatase A result. Look for sulfatide in urine.' }, { v: 'GALC', l: 'Galactocerebrosidase', t: 'Galactosylceramide stays and its toxic cousin psychosine climbs. Psychosine kills myelin-forming cells: Krabbe disease.' },
  { v: 'SAPA', l: 'Saposin A (PSAP)', t: 'A rare copy of Krabbe disease: psychosine is high while the GALC test can be normal.' },
];
function Tank({ x, y, l, v, hue }: { x: number; y: number; l: [string, string?]; v: number; hue: number }) { const h = Math.max(2, v * 46); return <g><rect x={x} y={y} width={74} height={50} rx={6} className="fill-muted" stroke="currentColor" strokeOpacity={0.4} /><rect x={x + 2} y={y + 48 - h} width={70} height={h} rx={4} fill={hsl(hue, 65, 55)} fillOpacity={0.75} /><text x={x + 37} y={y + 64} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="currentColor">{l[0]}</text>{l[1] && <text x={x + 37} y={y + 76} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="currentColor">{l[1]}</text>}</g>; }
function PathTool() {
  const [b, setB] = useState<Block>('GALC'); const p = pathway(b); const q = useQuiz<Block>(3); const r = rng(q.seed * 89 + 7); r(); const right = (['ARSA', 'SAPB', 'GALC', 'SAPA'] as Block[])[Math.floor(r() * 4) % 4]; const z = pathway(right); const cut = (x: number, y: number, on: boolean) => on && <path d={`M${x - 7} ${y - 7}L${x + 7} ${y + 7}M${x + 7} ${y - 7}L${x - 7} ${y + 7}`} stroke="hsl(350 80% 50%)" strokeWidth={4} strokeLinecap="round" />;
  const s1 = b === 'ARSA' || b === 'SAPB', s2 = b === 'GALC' || b === 'SAPA';
  return (
    <Frame id="enzyme-pathway" title="Block the line" sub="Myelin lipids are taken apart in steps. Each step needs an enzyme and a helper, a saposin." src={['wm-mldml', 'wm-krab', 'wm-kofl', 'wm-leuk']}>
      <div className="mb-2 text-sm font-medium">Which part is missing?</div><div className="mb-3 flex flex-wrap gap-1.5">{BL.map((k) => <Chip key={k.v} on={b === k.v} onClick={() => setB(k.v)}>{k.l}</Chip>)}</div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <svg viewBox="0 0 360 226" className="h-auto w-full" role="img" aria-label={`Pathway with ${b === 'none' ? 'no block' : `${b} missing`}`}>
            <title>{`Pathway with ${b === 'none' ? 'no block' : `${b} missing`}`}</title>
            <g stroke="currentColor" strokeWidth={2} fill="none"><path d="M84 47H132M126 42L133 47L126 52" opacity={s1 ? 0.3 : 1} /><path d="M218 47H268M262 42L269 47L262 52" opacity={s2 ? 0.3 : 1} /><path d="M176 102V136M171 130L176 137L181 130" opacity={s2 ? 1 : 0.3} /></g>
            <Tank x={6} y={22} l={['Sulfatide']} v={p.sulfatide} hue={28} /><Tank x={139} y={22} l={['Galactosyl-', 'ceramide']} v={p.galcer} hue={210} /><Tank x={274} y={22} l={['Ceramide']} v={p.ceramide} hue={150} /><Tank x={139} y={140} l={['Psychosine']} v={p.psychosine} hue={350} />
            <g fontSize={10.5} fill="currentColor" textAnchor="middle"><text x={109} y={14}>ARSA + SapB</text><text x={243} y={14}>GALC + SapA</text><text x={270} y={160}>{p.psychosine > 0.5 ? 'kills myelin-' : 'GALC also clears'}</text><text x={270} y={173}>{p.psychosine > 0.5 ? 'forming cells' : 'the trace made'}</text></g>{cut(108, 47, s1)}{cut(243, 47, s2)}
          </svg>
          <Verdict tone={b === 'none' ? 'ok' : 'stop'} title={p.dx ? `Result: ${LEUKO[p.dx].name}${b === 'SAPB' || b === 'SAPA' ? ', PSAP type' : ''}` : 'Healthy'}>{BL.find((k) => k.v === b)?.t}</Verdict>
        </div>
        <div className="min-w-0 space-y-3">{p.dx ? <Scope key={p.dx} tissue={p.dx} seed={4} stains={['he', 'pas', 'lfb', 'cd68']} labels title={LEUKO[p.dx].name} /> : <figure><Slide tissue="white" seed={4} stain="lfb" title="Normal white matter, Luxol fast blue" /><figcaption className="text-xs text-muted-foreground">Normal white matter, Luxol fast blue.</figcaption></figure>}</div>
      </div>
      <div className="mt-4 space-y-2 rounded-xl border p-3"><div className="text-sm"><b>Lab slip.</b> Urine sulfatide <b>{z.sulfatide > 0.5 ? 'high' : 'normal'}</b>, blood psychosine <b>{z.psychosine > 0.5 ? 'high' : 'normal'}</b>, arylsulfatase A <b>{right === 'ARSA' ? 'very low' : 'normal'}</b>, GALC <b>{right === 'GALC' ? 'very low' : 'normal'}</b>.</div><Guess q={q} right={right} ask="What is missing?" options={BL.slice(1).map((k) => ({ v: k.v, l: k.l }))} />{q.guess && <p className="text-sm" aria-live="polite">{BL.find((k) => k.v === right)?.t}</p>}<Next onClick={q.next}>Next slip</Next></div>
      <Model>Fill levels show direction, not measured amounts.</Model>
    </Frame>
  );
}

/* ───────────── 4a. pick the place ───────────── */
type Cause = 'osmotic' | 'wern' | 'liver' | 'mbd' | 'mtx' | 'b12';
const CAUSE: Record<Cause, { l: string; view: 'midline' | 'coronal' | 'cord'; marks?: Record<string, RegionMark>; lesions?: Lesion[]; place: string; slide: string; stain: string; see: string; ask: string }> = {
  osmotic: { l: 'Fast sodium rise', view: 'midline', marks: { pons: { hue: 265, amount: 0.9 } }, place: 'Center of the basis pontis, with the rim kept.', slide: 'osmotic', stain: 'lfb', see: 'Myelin gone, neurons and axons kept, macrophages, no lymphocytes.', ask: 'Lowest sodium, and its rise in 24 and 48 hours. Sample cerebellum and geniculate bodies too.' },
  wern: { l: 'Thiamine lack', view: 'midline', marks: { hypothalamus: { hue: 355, amount: 0.95 }, thalamus: { hue: 355, amount: 0.45 }, midbrain: { hue: 355, amount: 0.35 } }, lesions: [{ x: 161, y: 158, r: 5, kind: 'blood' }], place: 'Mammillary bodies, walls of the third ventricle, medial thalamus, around the aqueduct.', slide: 'wernicke', stain: 'he', see: 'Small bleeds, plump vessels, living neurons.', ask: 'Vomiting, surgery, cancer, alcohol, infusions without vitamins.' },
  liver: { l: 'Liver failure', view: 'coronal', marks: { pallidum: { hue: 46, amount: 1 }, putamen: { hue: 46, amount: 0.5 }, thalamus: { hue: 46, amount: 0.35 } }, place: 'Gray matter: pallidum most, then putamen, thalamus, dentate, deep cortex.', slide: 'wm-alz2', stain: 'he', see: 'Large pale bare astrocyte nuclei in pairs. Nothing is destroyed.', ask: 'Ammonia, liver tests, shunts, copper.' },
  mbd: { l: 'Marchiafava-Bignami disease', view: 'coronal', marks: { callosum: { hue: 300, amount: 1 } }, place: 'Corpus callosum only, its central layers, edges kept.', slide: 'wm-bare', stain: 'lfb', see: 'Myelin loss, macrophages, sometimes necrosis and a cavity.', ask: 'Alcohol, malnutrition. Thiamine within 14 days went with better outcome.' },
  mtx: { l: 'Methotrexate and radiation', view: 'coronal', lesions: [{ x: 232, y: 78, r: 15, e: 1.5, kind: 'soft' }, { x: 128, y: 78, r: 15, e: 1.5, kind: 'soft' }, { x: 268, y: 70, r: 7, kind: 'hole' }, { x: 92, y: 72, r: 6, kind: 'hole' }], place: 'Deep hemispheric white matter on both sides, patchy, with small cavities.', slide: 'wm-infarct', stain: 'nf', see: 'Holes or necrosis, swollen axon ends, macrophages, gliosis.', ask: 'Leukemia treatment, drug into the spinal fluid, radiation fields.' },
  b12: { l: 'B12 or copper lack', view: 'cord', place: 'Posterior and lateral columns of the cord, both sides alike.', slide: 'b12-cord', stain: 'he', see: 'Split, swollen sheaths like a sponge, macrophages in some holes.', ask: 'B12, copper, zinc, nitrous oxide, stomach surgery.' },
};
const CAUSES = Object.keys(CAUSE) as Cause[];
type CordZone = 'post' | 'latL' | 'latR' | 'ant' | 'gray';
/** The cord cut across, back on top. */
function Cord({ on, title, labels = true, extra }: { on: Partial<Record<CordZone, number>>; title: string; labels?: boolean; extra?: ReactNode }) {
  const c = (z: CordZone, base: string, hue = 265) => { const v = on[z] ?? 0; return v > 0 ? `color-mix(in srgb, hsl(${hue} 62% 52%) ${Math.round(25 + 65 * Math.min(1, v))}%, ${base})` : base; }; const W = 'hsl(40 42% 90%)';
  return (
    <svg viewBox="0 0 360 226" className="h-auto w-full" role="img" aria-label={title}><title>{title}</title>
      <path d="M180 22C262 18 312 62 310 116C308 172 252 206 186 204L180 186L174 204C108 206 52 172 50 116C48 62 98 18 180 22Z" fill={c('ant', W)} stroke="hsl(20 12% 38%)" strokeWidth={1.5} />
      <path d="M180 26C206 24 224 28 232 32C222 54 210 78 194 98H166C150 78 138 54 128 32C136 28 154 24 180 26Z" fill={c('post', W)} stroke="hsl(20 12% 55%)" strokeWidth={0.8} /><path d="M180 26V96" stroke="hsl(20 12% 55%)" strokeWidth={1} />
      <path d="M118 48C92 58 66 82 64 112C80 122 104 118 118 106C126 92 128 66 118 48Z" fill={c('latL', W)} stroke="hsl(20 12% 55%)" strokeWidth={0.8} /><path d="M242 48C268 58 294 82 296 112C280 122 256 118 242 106C234 92 232 66 242 48Z" fill={c('latR', W)} stroke="hsl(20 12% 55%)" strokeWidth={0.8} />
      <path d="M122 30C134 52 148 82 156 100H204C212 82 226 52 238 30L243 34C236 62 228 88 222 110C236 126 244 148 236 162C226 174 206 166 200 146C196 132 190 126 180 126C170 126 164 132 160 146C154 166 134 174 124 162C116 148 124 126 138 110C132 88 124 62 117 34Z" fill={c('gray', 'hsl(20 14% 68%)')} stroke="hsl(20 12% 38%)" strokeWidth={1} /><circle cx={180} cy={112} r={3.5} fill="hsl(205 60% 80%)" stroke="hsl(20 12% 38%)" />{extra}
      {labels && <g fontSize={11} fontWeight={600} fill="hsl(var(--foreground))" stroke="hsl(var(--background))" strokeWidth={3} paintOrder="stroke" textAnchor="middle"><text x={180} y={14}>back</text><text x={180} y={221}>front</text><text x={180} y={60}>posterior</text><text x={86} y={92}>lateral</text><text x={276} y={92}>lateral</text></g>}
    </svg>
  );
}
function PlaceMap({ id }: { id: Cause }) { const k = CAUSE[id]; return k.view === 'cord' ? <Cord on={{ post: 1, latL: 0.8, latR: 0.8 }} title="Cord with damage in the posterior and lateral columns" labels={false} /> : <BrainMap view={k.view} marks={k.marks} lesions={k.lesions} title={`Brain map, ${k.view} view`} />; }
function PlaceTool() {
  const q = useQuiz<Cause>(2); const r = rng(q.seed * 101 + 17); r(); const right = CAUSES[Math.floor(r() * CAUSES.length) % CAUSES.length]; const [mode, setMode] = useState<'quiz' | 'atlas'>('quiz'); const [pick, setPick] = useState<Cause>('osmotic'); const id = mode === 'quiz' ? right : pick; const k = CAUSE[id]; const show = mode === 'atlas' || !!q.guess; const g = q.guess ? CAUSE[q.guess] : null;
  return (
    <Frame id="pick-the-place" title="Pick the place, name the cause" sub="Metabolic damage is symmetric and loyal to its places." src={['wm-cpm', 'wm-wern', 'wm-hep', 'wm-mbd', 'wm-mtx', 'wm-b12po']}>
      <Segmented value={mode} options={[{ v: 'quiz', l: 'Quiz' }, { v: 'atlas', l: 'Atlas' }]} onChange={setMode} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-2"><PlaceMap id={id} />{show && <p className="text-sm" aria-live="polite"><b>Place.</b> {k.place}</p>}</div>
        <div className="min-w-0 space-y-3">
          {mode === 'quiz' ? <><Guess q={q} right={right} ask="Most likely cause?" options={CAUSES.map((v) => ({ v, l: CAUSE[v].l }))} />{q.guess && <Verdict tone={q.guess === right ? 'ok' : 'warn'} title={k.l}>{k.see} <b>Ask for:</b> {k.ask}{g && q.guess !== right && ` Your choice goes to another place: ${g.place}`}</Verdict>}<Next onClick={q.next}>Next map</Next></> : <><div className="flex flex-wrap gap-1.5">{CAUSES.map((v) => <Chip key={v} on={pick === v} onClick={() => setPick(v)}>{CAUSE[v].l}</Chip>)}</div><Verdict tone="info" title={k.l}>{k.see} <b>Ask for:</b> {k.ask}</Verdict></>}
          {show && <figure><Slide tissue={k.slide} seed={5} stain={k.stain} title={`${k.l}, ${stainOf(k.stain).name}`} /><figcaption className="text-xs text-muted-foreground">{stainOf(k.stain).name}.{id === 'mbd' || id === 'mtx' ? ' Stand-in slide: the same kind of damage in hemispheric white matter.' : ''}</figcaption></figure>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 4b. sodium speed ───────────── */
function SodiumTool() {
  const [na, setNa] = useState(108); const [rise, setRise] = useState(12); const [risk, setRisk] = useState(true); const x = sodium(na, rise, risk); const very = na < 120; const [st, setSt] = useState<'lfb' | 'nf' | 'neun'>('lfb');
  const word2 = { over: ['stop', `Over the limit by ${rise - x.limit} mmol/L`], edge: ['warn', 'Between the European limit of 10 and the US upper end of 12'], ok: ['ok', 'Inside the limit'], low: ['info', 'Slower than the goal: safe for myelin'] } as const; const [tone, head] = word2[x.state]; const top = Math.max(na + 24, 130);
  return (
    <Frame id="sodium-speed" title="Sodium speed" sub="Set the starting sodium and the rise over 24 hours. Limits are the published ones; the risk figures are from cohorts." src={['wm-na', 'wm-tand', 'wm-graff', 'wm-cpm']}>
      <Presets items={[{ l: 'Sodium 106, alcohol use', v: [106, 15, true] as const }, { l: 'Sodium 118, no risk factor', v: [118, 9, false] as const }, { l: 'Slow but very low', v: [102, 8, true] as const }]} onPick={(v) => { setNa(v[0]); setRise(v[1]); setRisk(v[2]); }} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Plot x={[0, 24]} y={[na - 2, top]} xTicks={[0, 6, 12, 18, 24]} yTicks={[100, 105, 110, 115, 120, 125, 130, 135, 140, 145, 150]} xLabel="hours" yLabel="sodium, mmol/L" title={`Sodium from ${na} to ${na + rise} in 24 hours`}>
            {(sx, sy) => <g><path d={`M${sx(0)} ${sy(na)}L${sx(24)} ${sy(na + x.goal[0])}V${sy(na + x.goal[1])}Z`} fill="hsl(150 60% 45%)" fillOpacity={0.3} /><path d={`M${sx(0)} ${sy(na)}L${sx(24)} ${sy(na + x.limit)}`} stroke="hsl(350 75% 50%)" strokeWidth={2} strokeDasharray="6 4" fill="none" /><text x={sx(23.5)} y={sy(na + x.limit) - 7} fontSize={10.5} textAnchor="end" fill="currentColor">{`limit +${x.limit}`}</text><text x={sx(23.5)} y={sy(na + (x.goal[0] + x.goal[1]) / 2) + 4} fontSize={10.5} textAnchor="end" fill="currentColor">{`goal +${x.goal[0]} to ${x.goal[1]}`}</text><path d={`M${sx(0)} ${sy(na)}L${sx(24)} ${sy(na + rise)}`} stroke="hsl(210 80% 50%)" strokeWidth={3.5} fill="none" /><circle cx={sx(24)} cy={sy(na + rise)} r={4.5} fill="hsl(210 80% 50%)" /></g>}
          </Plot>
          <Slider label="Starting sodium" value={na} min={98} max={129} unit=" mmol/L" onChange={setNa} /><Slider label="Rise in 24 hours" value={rise} min={0} max={22} unit=" mmol/L" onChange={setRise} /><Toggle label="Low potassium, malnutrition, alcohol use disorder or severe liver disease" on={risk} onChange={setRisk} />
        </div>
        <div className="min-w-0 space-y-3">
          <Verdict tone={tone} title={head}>{x.high ? `High risk${na <= 105 && !risk ? ' because the sodium is 105 or lower' : ''}: goal 4 to 6, limit 8 (US panel).` : 'Low risk: goal 4 to 8, limit 10 to 12 (US panel), 10 (Europe).'} {na < 115 ? 'Cases are published with rises of 10 or less when the start was under 115, so being inside the limit lowers the risk but does not remove it.' : ''}</Verdict>
          <div><div className="mb-1 text-sm font-medium">Absolute risk, all rates of rise together</div>{very ? <Crowd n={1000} cols={50} title="5 of 1,000" groups={[{ count: 5, label: 'of 1,000 admitted with sodium under 120 (0.5% of 1,490 patients)', hue: 350 }]} /> : <div className="grid grid-cols-2 gap-2"><Stat label="Sodium under 130, osmotic demyelination" value="1 in 2,000" /><Stat label="Same group, rise over 8 in a day" value="1 in 6" /></div>}</div>
          <div className="space-y-1"><Segmented label="If it happens: the pons" value={st} options={[{ v: 'lfb', l: 'Myelin' }, { v: 'nf', l: 'Axons' }, { v: 'neun', l: 'Neurons' }]} onChange={setSt} /><Slide tissue="osmotic" seed={3} stain={st} title={`Osmotic demyelination of the pons, ${stainOf(st).name}`} /><p className="text-sm" aria-live="polite">{{ lfb: 'Myelin is gone in a sharp area.', nf: 'Axons still cross it.', neun: 'Pontine neurons survive inside it.' }[st]}</p></div>
        </div>
      </div>
      <Model>For reading a chart at autopsy. Treatment steps are in Therapy Master.</Model>
    </Frame>
  );
}

/* ───────────── 4c. cord columns ───────────── */
type CordDx = 'b12' | 'nmosd' | 'ms' | 'amn' | 'infarct';
const CORD: Record<CordDx, { l: string; on: Partial<Record<CordZone, number>>; t: string; stain: string; signs: string; blob?: [number, number, number, number] }> = {
  b12: { l: 'B12 or copper lack', on: { post: 1, latL: 0.75, latR: 0.75 }, t: 'Posterior columns, then lateral columns, both sides alike. Gray matter is normal.', stain: 'Round holes in swollen sheaths, macrophages, little inflammation.', signs: 'Lost vibration and position sense, then stiffness.' },
  nmosd: { l: 'NMOSD', on: { gray: 1 }, blob: [180, 108, 74, 58], t: 'Central, over more than half the section, gray and white matter together, for many segments.', stain: 'Astrocytes gone (GFAP, AQP4), eosinophils, thick vessels.', signs: 'Heavy weakness of both legs, pain, bladder.' },
  ms: { l: 'MS', on: {}, blob: [88, 76, 36, 27], t: 'A wedge or oval at the edge, on one side, over one or two segments.', stain: 'A sharp plaque: macrophages with myelin, axons kept.', signs: 'Numb hand or one weak leg.' },
  amn: { l: 'X-ALD, adult cord form', on: { post: 0.65, latL: 0.9, latR: 0.9 }, t: 'Long tracts on both sides, worst at their far ends: lateral tracts low, posterior columns high.', stain: 'Axons lost first, myelin second. Few holes and no cuffs.', signs: 'Slow stiffness of the legs in an adult man; adrenal failure.' },
  infarct: { l: 'Anterior spinal infarct', on: { ant: 0.8, gray: 0.9 }, t: 'The front two thirds, both sides. The posterior columns are kept.', stain: 'Dead neurons and lost axons, then macrophages.', signs: 'Sudden weakness with pain and temperature lost, vibration kept.' },
};
const CORDS = Object.keys(CORD) as CordDx[];
function CordTool() {
  const q = useQuiz<CordDx>(1); const r = rng(q.seed * 107 + 5); r(); const right = CORDS[Math.floor(r() * CORDS.length) % CORDS.length]; const [st, setSt] = useState(false); const [stage, setStage] = useState(40); const k = CORD[right]; const g = q.guess ? CORD[q.guess] : null; const flip = r() < 0.5;
  const draw = (id: CordDx, labels: boolean, turn = false) => { const c = CORD[id]; return <Cord on={c.on} labels={labels} title="Cord cut across with the damaged area shaded" extra={c.blob && <ellipse cx={turn ? 360 - c.blob[0] : c.blob[0]} cy={c.blob[1]} rx={c.blob[2]} ry={c.blob[3]} fill="hsl(265 62% 50%)" fillOpacity={0.55} stroke="hsl(265 60% 35%)" strokeWidth={1.5} />} />; };
  const p = Math.min(1, stage / 45), l = Math.max(0, Math.min(1, (stage - 25) / 50)), ax = Math.max(0, Math.round(100 - Math.max(0, stage - 35) * 1.1));
  return (
    <Frame id="cord-column" title="Read the cord by its columns" sub="Which columns are hit, on one side or both, names the disease before the stain does." src={['wm-b12', 'wm-b12po', 'wm-nmo', 'wm-aldnp', 'wm-sam']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">{draw(right, true, flip)}<p className="text-sm"><b>At the bedside.</b> {k.signs}</p><Guess q={q} right={right} ask="Which disease?" options={CORDS.map((v) => ({ v, l: CORD[v].l }))} />{!st && !q.guess && <Button variant="soft" onClick={() => setSt(true)}>Give me the stain</Button>}{(st || q.guess) && <p className="text-sm"><b>Stain.</b> {k.stain}</p>}{q.guess && <Verdict tone={q.guess === right ? 'ok' : 'warn'} title={k.l}>{k.t}{g && q.guess !== right && ` Compare ${g.l}: ${g.t}`}</Verdict>}<Next onClick={() => { q.next(); setSt(false); }}>Next cord</Next></div>
        <div className="min-w-0 space-y-3 rounded-xl border p-3"><div className="text-sm font-medium">B12 cord disease over time</div><Cord on={{ post: p, latL: l, latR: l }} title={`B12 cord disease, course ${stage}%`} labels={false} /><Slider label="Course without treatment" value={stage} min={0} max={100} unit="%" onChange={setStage} /><div className="grid grid-cols-2 gap-2"><Stat label="Lateral columns" value={l > 0.5 ? 'hit' : l > 0 ? 'starting' : 'normal'} /><Stat label="Axons left" value={`${ax}%`} /></div><p className="text-sm" aria-live="polite">{stage < 35 ? 'Sheaths swell and split. Axons are still there, so B12 can bring function back.' : stage < 70 ? 'Lateral columns join in and axons begin to go. Recovery is partial.' : 'Shrunken gray columns with dense gliosis. What is lost stays lost.'}</p>{stage >= 70 ? null : <Slide tissue="b12-cord" seed={2} stain="lfb" view={{ x: 100, y: 90, w: 380 }} title="B12 deficiency, posterior column, Luxol fast blue" />}</div>
      </div>
      <Model>The course and the axon figure are a model of the order reported in tissue: sheaths first, axons later, then scar.</Model>
    </Frame>
  );
}

export const TOOLS_WM: Record<string, () => ReactElement> = {
  'plaque-stager': () => <StagerTool />,
  'plaque-clock': () => <ClockTool />,
  'demyelination-or-infarct': () => <InfarctTool />,
  'ms-map': () => <MapTool />,
  'target-board': () => <TargetTool />,
  'perivenous-vs-confluent': () => <SleeveTool />,
  'balo-rings': () => <BaloTool />,
  'child-demyelination': () => <ChildTool />,
  'leuko-finder': () => <LeukoTool />,
  'ufiber': () => <UfiberTool />,
  'enzyme-pathway': () => <PathTool />,
  'pick-the-place': () => <PlaceTool />,
  'sodium-speed': () => <SodiumTool />,
  'cord-column': () => <CordTool />,
};
