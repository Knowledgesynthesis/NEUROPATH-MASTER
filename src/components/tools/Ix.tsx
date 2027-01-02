/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { pathOf } from '@/lib/plot';
import { Crowd } from '@/components/care/Crowd';
import { BrainMap, type Lesion, type RegionMark } from '@/components/micro/BrainMap';
import { Scope } from '@/components/micro/Scope';
import { Slide, type Hit } from '@/components/micro/Slide';
import { field } from '@/micro';
import { count, type Build, type Kind } from '@/micro/tissue';
import { stain as dyeOf } from '@/micro/stains';
import { NAMES } from '@/lib/brain';
import { rng } from '@/lib/skin';
import { NEURON, REACTIVE } from '@/micro/recipes/core';
import { COWDRY, CYTOMEG, HIVGIANT, NEGRI, PMLOLIGO, SSPEOLIGO, cystMake, wallMake } from '@/micro/recipes/ix';
import { useClock } from '@/lib/useClock';
import { cn } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import { EXUDATES, LAG, STAGE_ENDS, STAGE_NAMES, TYPES, glow, growth, passed, pick, post, prionType, quicPositive, readMold, stageOf, threshold, wallOf, wells, type Codon, type Exudate, type Germ, type Growth, type Hypha, type Mold, type Sample, type TypeId } from '@/lib/clinical/ix';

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
const Next = ({ onClick, children = 'Next slide' }: { onClick: () => void; children?: ReactNode }) => <Button variant="outline" onClick={onClick}><Shuffle className="h-4 w-4" /> {children}</Button>;
const Rows = ({ rows }: { rows: [string, string][] }) => <dl className="space-y-1 text-sm">{rows.map(([a, b]) => <div key={a} className="flex justify-between gap-3 border-b border-dashed pb-1"><dt className="shrink-0 text-muted-foreground">{a}</dt><dd className="text-right font-medium">{b}</dd></div>)}</dl>;
const Pic = ({ label, children }: { label: string; children: ReactNode }) => <figure className="min-w-0">{children}<figcaption className="mt-1 text-xs text-muted-foreground">{label}</figcaption></figure>;
/** a microscope that opens on the first stain of its list */
function Lens(p: Omit<Parameters<typeof Scope>[0], 'stain' | 'onStain'> & { stains: string[] }) { const [st, setSt] = useState(p.stains[0]); return <Scope {...p} stain={p.stains.includes(st) ? st : p.stains[0]} onStain={(s) => { setSt(s); }} />; }
const MID = { x: 170, y: 120, w: 380 };

/* ───────────── 1. the abscess clock ───────────── */
const SHUE = [350, 25, 200, 225];
function StageBar({ day, germ, hide }: { day: number; germ: Germ; hide?: boolean }) {
  const X = (d: number) => 8 + ((d - 1) / 29) * 344; const e = [1, ...STAGE_ENDS[germ].map((v) => v + 0.5), 30];
  return (
    <svg viewBox="0 0 360 58" className="h-auto w-full" role="img" aria-label={hide ? 'Stages of an abscess over 30 days' : `Day ${day}: ${STAGE_NAMES[stageOf(day, germ)]}`}>
      <title>{hide ? 'Stages by day' : `Day ${day}, ${STAGE_NAMES[stageOf(day, germ)]}`}</title>
      {STAGE_NAMES.map((n, i) => <g key={n}><rect x={X(e[i])} y={18} width={X(e[i + 1]) - X(e[i])} height={18} fill={hsl(SHUE[i], 65, 50)} fillOpacity={!hide && stageOf(day, germ) === i ? 0.85 : 0.3} /><text x={(X(e[i]) + X(e[i + 1])) / 2} y={51 - (i % 2 ? 0 : 0)} fontSize={10} textAnchor="middle" fill="currentColor">{['1', '2', '3', '4'][i]}</text></g>)}
      {!hide && <g><path d={`M${X(day)} 18l-6 -10h12z`} fill="currentColor" /><line x1={X(day)} x2={X(day)} y1={16} y2={38} stroke="currentColor" strokeWidth={2} /></g>}
      {[1, 10, 20, 30].map((d) => <text key={d} x={X(d)} y={9} fontSize={9} textAnchor={d === 1 ? 'start' : d === 30 ? 'end' : 'middle'} fill="currentColor" opacity={0.6}>{`day ${d}`}</text>)}
    </svg>
  );
}
const CURVES: { k: string; l: string; hue: number; dash?: string; f: (d: number, t: boolean, g: Germ) => number }[] = [
  { k: 'n', l: 'Neutrophils', hue: 350, f: (d, t, g) => wallOf(d, t, g).pmn }, { k: 'm', l: 'Macrophages', hue: 30, dash: '5 3', f: (d, t, g) => wallOf(d, t, g).mac },
  { k: 'r', l: 'Reticulin', hue: 280, dash: '2 3', f: (d, t, g) => wallOf(d, t, g).retic }, { k: 'c', l: 'Collagen', hue: 215, f: (d, t, g) => wallOf(d, t, g).collagen / 138 },
];
const STAGE_TXT = ['Neutrophils round vessels in swollen brain. No edge, so nothing to drain.', 'The center dies. Macrophages and the first fibroblasts arrive; reticulin shows a soft net, trichrome nothing.', 'Collagen begins: a thin blue line on trichrome.', 'Five zones and a dense blue wall. Gliosis outside it.'];
type St4 = '0' | '1' | '2' | '3';
function ClockTool() {
  const [mode, setMode] = useState<'run' | 'quiz'>('run'); const c = useClock({ rate: 2, max: 29 }); const [thin, setThin] = useState(false); const [germ, setGerm] = useState<Germ>('strep'); const q = useQuiz<St4>(1);
  const right = pick(['0', '1', '2', '3'] as const, q.seed, 5); const R = rng(q.seed * 41 + 3); R(); const span = [[1, 3], [5, 9], [11, 13], [18, 30]][+right]; const hid = Math.round(span[0] + R() * (span[1] - span[0]));
  const quiz = mode === 'quiz'; const day = quiz ? hid : Math.min(30, Math.round(c.t) + 1); const g: Germ = quiz ? 'strep' : germ; const th = !quiz && thin; const s = stageOf(day, g); const w = wallOf(day, th, g); const show = !quiz || !!q.guess;
  const ring: Lesion[] = [{ x: 243, y: 96, r: day < 3 ? 13 : 15 + Math.min(6, day / 4), kind: day < 3 ? 'soft' : 'ring' }];
  return (
    <Frame id="abscess-clock" title="The abscess clock" sub="Thirty days of one abscess wall: pus on the left, brain on the right. Stage days come from the experimental papers; the amounts of each cell are a teaching model." src={['ix-britt', 'ix-enz83', 'ix-staph']}>
      <div className="mb-3"><Segmented value={mode} onChange={(v) => { setMode(v); c.setRunning(false); }} options={[{ v: 'run', l: 'Run the clock' }, { v: 'quiz', l: 'Date the wall' }]} /></div>
      {!quiz && <><Slider label="Day" value={day} min={1} max={30} onChange={(v) => { c.setRunning(false); c.setT(v - 1); }} /><div className="my-2"><PlayBar c={c} label="Play 30 days" /></div></>}
      <StageBar day={day} germ={g} hide={!show} />
      <p className="mb-3 text-xs text-muted-foreground">1 early cerebritis, 2 late cerebritis, 3 early capsule, 4 late capsule.</p>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Lens tissue={`ix-wall-${day}-${th ? 1 : 0}-${g}`} make={wallMake(day, th, g)} seed={quiz ? q.seed + 3 : 2} stains={['he', 'trichrome', 'retic', 'gfap', 'gram']} labels={show} title={show ? `Abscess wall, day ${day}` : 'Abscess wall, age hidden'} />
        <div className="min-w-0 space-y-3">
          {quiz ? <><Guess q={q} right={right} ask="Which stage? Use trichrome and reticulin." options={STAGE_NAMES.map((l, i) => ({ v: String(i) as St4, l }))} />{q.guess && <Verdict tone={q.guess === right ? 'ok' : 'warn'} title={`Day ${day}: ${STAGE_NAMES[s].toLowerCase()}.`}>{STAGE_TXT[s]} {s >= 2 ? 'Blue on trichrome: a capsule has begun.' : s === 1 ? 'Reticulin yes, blue collagen no.' : 'Nothing on reticulin or trichrome.'}</Verdict>}<Next onClick={q.next}>Next wall</Next></>
            : <><div className="mx-auto max-w-[260px]"><BrainMap lesions={ring} title={`Scan on day ${day}: ${day < 3 ? 'a soft patch without a ring' : 'a ring of leaky vessels'}`} /></div>
              <div className="grid grid-cols-2 gap-2"><Stat label="Dense collagen" value={w.collagen < 1 ? 'none' : `${Math.round(w.collagen)} µm`} /><Stat label="Ring on a scan" value={day < 3 ? 'not yet' : 'yes'} /></div>
              <Segmented label="Germ" value={germ} onChange={setGerm} options={[{ v: 'strep', l: 'Streptococcus' }, { v: 'staph', l: 'Staph aureus' }]} /><Toggle label="Side toward the ventricle" hint="Thinner wall, finished later" on={thin} onChange={setThin} /></>}
        </div>
      </div>
      {!quiz && <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="min-w-0"><Plot x={[1, 30]} y={[0, 1]} h={190} xTicks={[1, 5, 10, 15, 20, 25, 30]} xLabel="Day" yLabel="Share of its peak" title="What the wall holds by day">{(sx, sy) => <>{CURVES.map((v) => <path key={v.k} d={pathOf(Array.from({ length: 59 }, (_, i) => [1 + i / 2, v.f(1 + i / 2, thin, germ)] as [number, number]), sx, sy)} fill="none" stroke={hsl(v.hue)} strokeWidth={2.4} strokeDasharray={v.dash} />)}<line x1={sx(day)} x2={sx(day)} y1={sy(0)} y2={sy(1)} stroke="currentColor" strokeOpacity={0.6} /></>}</Plot><div className="flex flex-wrap gap-x-3 text-xs">{CURVES.map((v) => <span key={v.k} className="inline-flex items-center gap-1"><svg width="18" height="6" aria-hidden="true"><line x1="0" x2="18" y1="3" y2="3" stroke={hsl(v.hue)} strokeWidth="2.4" strokeDasharray={v.dash} /></svg>{v.l}</span>)}</div></div>
        <Verdict tone={s < 2 ? 'warn' : 'info'} title={`Day ${day}: ${STAGE_NAMES[s].toLowerCase()}.`}>{STAGE_TXT[s]}{day >= 3 && s < 2 ? ' The scan already shows a ring: leaky vessels, not a capsule.' : ''}{thin && s >= 2 ? ' On this side the wall can break into the ventricle.' : ''}</Verdict>
      </div>}
    </Frame>
  );
}

/* ───────────── 2. what fills the meninges ───────────── */
const EXU: Record<Exudate, { l: string; t: string; why: string; csf: string; next: string; proof: string }> = {
  pus: { l: 'Pus-forming bacteria', t: 'meningitis', why: 'Small dark nuclei in two to four lobes, packed in fibrin. Nothing else fills the space so densely.', csf: 'Cloudy; many neutrophils, low glucose, high protein', next: 'Gram stain, culture, PCR', proof: 'gram' },
  lymph: { l: 'Virus', t: 'ix-men-lymph', why: 'Small, round, single nuclei in loose crowds, and along vessels into the cortex. No granuloma, no dead tissue, no germ.', csf: 'Clear; lymphocytes, normal glucose', next: 'PCR panel. Syphilis adds many plasma cells', proof: 'cd3' },
  gran: { l: 'Tuberculosis', t: 'ix-men-tb', why: 'Pale histiocytes round crumbly pink centers, a giant cell with many nuclei, lymphocytes between.', csf: 'Lymphocytes, low glucose, very high protein', next: 'Acid-fast stain, culture and PCR, GMS too', proof: 'afb' },
  fungus: { l: 'Cryptococcus', t: 'ix-men-fungus', why: 'Clear circles of uneven size, each with a small pale body. Few inflammatory cells.', csf: 'Few cells, high opening pressure; capsule antigen positive', next: 'Mucicarmine and GMS, antigen test', proof: 'mucicarmine' },
  tumor: { l: 'Cancer cells', t: 'ix-men-tumor', why: 'Large joined cells with big nucleoli and plenty of cytoplasm. Not blood cells at all.', csf: 'Cytology finds large cells; low glucose possible', next: 'Keratin, then a marker of the organ', proof: 'ck' },
};
function MeningesTool() {
  const q = useQuiz<Exudate>(1); const right = pick(EXUDATES, q.seed, 2); const x = EXU[right]; const [used, setUsed] = useState<string[]>(['he']); const [st, setSt] = useState('he'); const list = ['he', 'gram', 'afb', 'mucicarmine', 'cd3', 'ck'];
  return (
    <Frame id="meninges-read" title="What fills the meninges?" sub="A new generated slide each time. Look on H&E first, zoom in, then spend as few stains as you can." src={['ix-pneu', 'ix-tbma', 'ix-fungi']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope tissue={x.t} seed={q.seed + 1} stains={list} stain={st} onStain={(s) => { setSt(s); setUsed((u) => (u.includes(s) ? u : [...u, s])); }} labels={!!q.guess} title="Subarachnoid space and cortex" />
        <div className="min-w-0 space-y-3">
          <Stat label="Stains used" value={`${used.length} of ${list.length}`} />
          <Guess q={q} right={right} ask="Which cause group?" options={EXUDATES.map((e) => ({ v: e, l: EXU[e].l }))} />
          {q.guess && <><Verdict tone={q.guess === right ? 'ok' : 'warn'} title={`${x.l}.`}>{x.why}</Verdict><Rows rows={[['Spinal fluid', x.csf], ['Next', x.next], ['Your stains', used.length === 1 ? 'H&E alone' : used.includes(x.proof) ? 'The deciding one was among them' : 'The deciding one was not used']]} /></>}
          <Next onClick={() => { q.next(); setUsed(['he']); setSt('he'); }} />
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3. abscess or glioblastoma ───────────── */
type Ring = 'abs' | 'gbm' | 'met' | 'rim'; const RINGS: Ring[] = ['abs', 'gbm', 'met', 'rim'];
const RING: Record<Ring, { l: string; t: string; make?: (b: Build) => void; view: { x: number; y: number; w: number }; why: string; dwi: string; bright: boolean; say: string }> = {
  abs: { l: 'Abscess wall', t: 'abscess-wall', view: { x: 130, y: 60, w: 480 }, why: 'Pus, macrophages, then a band of collagen that runs in one direction, neat vessels behind it. Nuclei are small and even.', dwi: 'Bright center: thick pus holds water still', bright: true, say: 'Abscess with collagen capsule. Gram, GMS and acid-fast stains, cultures.' },
  gbm: { l: 'Glioblastoma', t: 'gbm', view: { x: 60, y: 45, w: 480 }, why: 'Crowded, dark, uneven nuclei, a fence of them round dead tissue, vessels with piled-up walls.', dwi: 'Dark center: thin fluid lets water move', bright: false, say: 'High-grade glioma. IDH, TERT, EGFR, chromosomes 7 and 10.' },
  met: { l: 'Metastasis', t: 'met-lung', view: { x: 60, y: 45, w: 480 }, why: 'Large joined cells with a sharp edge to the brain. Keratin positive.', dwi: 'Usually a dark center', bright: false, say: 'Metastatic carcinoma. Keratin, TTF1 and other organ markers.' },
  rim: { l: 'Gliosis only: go deeper', t: 'gliosis', view: { x: 60, y: 45, w: 480 }, why: 'Evenly spaced star-shaped astrocytes, no mitoses, no dead tissue. This is the outside of something.', dwi: 'Here the center is bright: this is the outside of an abscess', bright: true, say: 'Reactive gliosis, not diagnostic of the lesion. Ask for the center and for cultures.' },
};
function MriRing({ bright, show }: { bright: boolean; show: boolean }) {
  return (
    <svg viewBox="0 0 360 130" className="h-auto w-full" role="img" aria-label={show ? (bright ? 'Diffusion: bright center' : 'Diffusion: dark center') : 'Scans hidden'}>
      <title>Two scans of the ring</title>
      {[90, 270].map((cx, i) => <g key={cx}><ellipse cx={cx} cy={58} rx={70} ry={52} fill="hsl(220 8% 32%)" /><line x1={cx} x2={cx} y1={8} y2={108} stroke="hsl(220 8% 20%)" strokeWidth={2} /><circle cx={cx + 30} cy={50} r={27} fill="hsl(220 8% 42%)" /><circle cx={cx + 30} cy={50} r={15} fill={i ? (bright ? 'hsl(0 0% 96%)' : 'hsl(220 8% 14%)') : 'hsl(220 8% 16%)'} stroke={i ? 'none' : 'hsl(0 0% 94%)'} strokeWidth={4} /><text x={cx} y={125} fontSize={11} textAnchor="middle" fill="currentColor">{i ? 'Diffusion' : 'With contrast'}</text></g>)}
    </svg>
  );
}
function RingTool() {
  const q = useQuiz<Ring>(1); const right = pick(RINGS, q.seed, 9); const x = RING[right]; const [dwi, setDwi] = useState(false);
  return (
    <Frame id="abscess-or-gbm" title="Ring lesion: pus or tumor?" sub="A core from the wall of a ring. Name it from the slide, then compare with the scan." src={['ix-absc', 'ix-britt']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Lens tissue={x.t} seed={q.seed + 2} stains={['he', 'trichrome', 'gfap', 'ck', 'ki67', 'cd68']} start={x.view} labels={false} title="Core from a ring lesion" />
        <div className="min-w-0 space-y-3">
          <Guess q={q} right={right} ask="What is in this core?" options={RINGS.map((v) => ({ v, l: RING[v].l }))} />
          <Toggle label="Show the scans" on={dwi} onChange={setDwi} hint="A bright center on diffusion: sensitivity 94%, specificity 95% for abscess" />
          {dwi && <MriRing bright={x.bright} show={dwi} />}
          {q.guess && <Verdict tone={q.guess === right ? 'ok' : 'warn'} title={`${x.l}.`}>{x.why}<br />{x.dwi}.<br /><b>Say:</b> {x.say}</Verdict>}
          <div className="flex flex-wrap items-center gap-3"><Next onClick={() => { q.next(); setDwi(false); }}>Next core</Next><span className="text-sm">More on <Go id="glioblastoma">glioblastoma</Go></span></div>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 4. name the inclusion ───────────── */
type Inc = 'hsv' | 'cmv' | 'rab' | 'jc' | 'mea' | 'hiv' | 'none'; const INCS: Inc[] = ['hsv', 'cmv', 'rab', 'jc', 'mea', 'hiv', 'none'];
const INC: Record<Inc, { l: string; k: Kind; name: string; where: string; host: string; why: string; stain?: string; proof: string; draw: { nr: number; nuc?: [number, string, boolean]; cyt?: [number, number, number][]; many?: boolean } }> = {
  hsv: { l: 'Herpes simplex', k: COWDRY, name: 'Cowdry A', where: 'Nucleus', host: 'Any age, temporal lobe, fever for days', why: 'One solid red-purple ball, a clear halo, chromatin pushed to the rim. Early in the disease; sparse after that. Varicella zoster looks the same.', stain: 'hsv', proof: 'HSV immunostain, CSF PCR', draw: { nr: 44, nuc: [22, 'hsl(320 50% 45%)', true] } },
  cmv: { l: 'CMV', k: CYTOMEG, name: 'Owl eye', where: 'Nucleus and grains in the cytoplasm', host: 'Advanced HIV, or a newborn; ventricle wall', why: 'The whole cell is enlarged. Big inclusion, wide halo, and small grains in the cytoplasm as well.', stain: 'cmv', proof: 'CMV immunostain', draw: { nr: 54, nuc: [30, 'hsl(300 40% 40%)', true], cyt: [[-62, 30, 4], [-50, 48, 4], [-30, 62, 4], [62, 28, 4], [48, 50, 4], [20, 66, 4]] } },
  rab: { l: 'Rabies', k: NEGRI, name: 'Negri body', where: 'Cytoplasm', host: 'Bite weeks to months ago; hippocampus, Purkinje cells', why: 'Sharp round red bodies in the cytoplasm. The nucleus is normal and keeps its nucleolus.', proof: 'Rabies antigen test at a public health laboratory', draw: { nr: 32, cyt: [[-58, 18, 11], [44, 42, 7]] } },
  jc: { l: 'JC virus (PML)', k: PMLOLIGO, name: 'Ground glass nucleus', where: 'Nucleus, all of it', host: 'Weak T cells, natalizumab; white matter', why: 'A round oligodendrocyte nucleus two to three times too large, filled evenly with glassy purple material. No halo.', stain: 'sv40', proof: 'SV40 immunostain, JC virus PCR', draw: { nr: 52, nuc: [50, 'hsl(270 40% 42%)', false] } },
  mea: { l: 'Measles (SSPE)', k: SSPEOLIGO, name: 'Glassy red inclusion', where: 'Nucleus', host: 'Child or young adult, measles in infancy, months of decline', why: 'A bright red, glassy ball in the nucleus of a small glial cell; neurons can have it too. Redder than herpes, in a far slower illness.', proof: 'Measles immunostain, antibody in CSF', draw: { nr: 42, nuc: [25, 'hsl(355 70% 55%)', true] } },
  hiv: { l: 'HIV', k: HIVGIANT, name: 'No inclusion: a giant cell', where: 'Many nuclei in one cell', host: 'Untreated HIV, white matter', why: 'Fused macrophages and microglia with a ring or clump of nuclei. HIV makes no inclusion; the cell shape is the clue.', stain: 'p24', proof: 'p24 immunostain', draw: { nr: 0, many: true } },
  none: { l: 'Healthy neuron', k: NEURON, name: 'Nucleolus', where: 'Nucleus, normal', host: 'Everyone', why: 'A small dark dot in an open nucleus without a halo and without chromatin at the rim is the nucleolus. Do not call it virus.', proof: 'Nothing to prove', draw: { nr: 40, nuc: [9, 'hsl(260 50% 35%)', false] } },
};
const incMake = (k: Kind) => (b: Build) => { b.tex('neuropil', 1, 9, 0.6, 0.5); b.cell(k, 360, 270, -1.4, 1, 0); b.block(360, 270, k.r * (k.body ?? 1) + 5); b.cells(k, 1.6, { gap: 2.4 }); b.cells(NEURON, 2.2, { gap: 2, a: () => -1.5 }); b.cells(REACTIVE, 1.5, { gap: 2 }); };
function IncDraw({ k }: { k: Inc }) {
  const d = INC[k].draw;
  return (
    <svg viewBox="0 0 360 170" className="h-auto w-full" role="img" aria-label={`Drawing: ${INC[k].name}`}>
      <title>{`${INC[k].name}, drawn`}</title>
      <ellipse cx={120} cy={85} rx={92} ry={78} fill="hsl(330 60% 75%)" fillOpacity={0.45} stroke="currentColor" strokeOpacity={0.5} />
      {d.many ? Array.from({ length: 9 }, (_, i) => <circle key={i} cx={120 + Math.cos(i * 0.7) * 62} cy={85 + Math.sin(i * 0.7) * 50} r={14} fill="hsl(255 45% 45%)" />) : <>
        <circle cx={120} cy={85} r={d.nr} fill="hsl(255 50% 80%)" stroke="hsl(255 50% 35%)" strokeWidth={d.nuc?.[2] ? 5 : 2.5} />
        {d.nuc && <>{d.nuc[2] && <circle cx={120} cy={85} r={d.nr - 4} fill="hsl(0 0% 100%)" fillOpacity={0.85} />}<circle cx={120} cy={85} r={d.nuc[0]} fill={d.nuc[1]} /></>}{!d.nuc && <circle cx={126} cy={82} r={7} fill="hsl(260 50% 35%)" />}
        {d.cyt?.map(([x, y, r]) => <circle key={`${x}${y}`} cx={120 + x} cy={85 + y} r={r} fill={k === 'rab' ? 'hsl(355 75% 50%)' : 'hsl(290 45% 40%)'} />)}</>}
      <text x={226} y={42} fontSize={14} fontWeight={700} fill="currentColor">{INC[k].name.length > 17 ? `${INC[k].name.slice(0, INC[k].name.indexOf(' ', 8))}` : INC[k].name}</text>
      {INC[k].name.length > 17 && <text x={226} y={58} fontSize={14} fontWeight={700} fill="currentColor">{INC[k].name.slice(INC[k].name.indexOf(' ', 8) + 1)}</text>}
      {['halo', 'rim'].map((t, i) => d.nuc?.[2] && <text key={t} x={226} y={88 + i * 20} fontSize={12} fill="currentColor">{i ? 'chromatin at the rim' : 'clear halo'}</text>)}
      {d.nuc?.[2] && <><line x1={222} x2={120 + d.nuc[0] + 5} y1={84} y2={85} stroke="currentColor" /><line x1={222} x2={120 + d.nr * 0.94} y1={104} y2={100} stroke="currentColor" /></>}
      {d.cyt && <text x={226} y={d.nuc ? 130 : 96} fontSize={12} fill="currentColor">{k === 'rab' ? 'red body, cytoplasm' : 'grains, cytoplasm'}</text>}
    </svg>
  );
}
function InclusionTool() {
  const [mode, setMode] = useState<'quiz' | 'atlas'>('quiz'); const [sel, setSel] = useState<Inc>('hsv'); const [hint, setHint] = useState(false); const q = useQuiz<Inc>(1); const t = pick(INCS, q.seed, 4); const quiz = mode === 'quiz'; const now = quiz ? t : sel; const x = INC[now]; const show = !quiz || !!q.guess; const seed = quiz ? q.seed : 1;
  return (
    <Frame id="inclusion-id" title="Name the inclusion" sub="One generated cell at the highest power. Ask three things: nucleus or cytoplasm, halo or none, normal or giant cell." src={['ix-pohsv', 'ix-cmv', 'ix-rabdog', 'ix-pml', 'ix-sspe', 'ix-hiv']}>
      <div className="mb-3"><Segmented value={mode} onChange={setMode} options={[{ v: 'quiz', l: 'Endless quiz' }, { v: 'atlas', l: 'Atlas' }]} /></div>
      {!quiz && <div className="mb-3 flex flex-wrap gap-1.5">{INCS.map((k) => <Chip key={k} on={sel === k} onClick={() => setSel(k)}>{INC[k].l}</Chip>)}</div>}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-2"><Slide tissue={`ix-inc-${now}`} make={incMake(x.k)} seed={seed} view={{ x: 318, y: 238.5, w: 84 }} title="One cell at highest power, H&E" />
          {show && <div className="grid grid-cols-2 gap-2"><Pic label="Its neighbors, H&E"><Slide tissue={`ix-inc-${now}`} make={incMake(x.k)} seed={seed} view={{ x: 270, y: 202.5, w: 180 }} title="Medium power" bar={false} /></Pic>{x.stain ? <Pic label={`${dyeOf(x.stain).name} immunostain`}><Slide tissue={`ix-inc-${now}`} make={incMake(x.k)} seed={seed} stain={x.stain} view={{ x: 270, y: 202.5, w: 180 }} title={`${dyeOf(x.stain).name} stain`} bar={false} /></Pic> : <div className="self-center text-xs text-muted-foreground">Proof: {x.proof}</div>}</div>}
        </div>
        <div className="min-w-0 space-y-3">
          {quiz && <><Guess q={q} right={t} ask="Which one?" options={INCS.map((k) => ({ v: k, l: INC[k].l }))} />{!q.guess && (hint ? <p className="text-sm"><b>Patient:</b> {x.host}.</p> : <Button variant="outline" onClick={() => setHint(true)}>Who is the patient?</Button>)}</>}
          {show && <><IncDraw k={now} /><Verdict tone={quiz && q.guess !== t ? 'warn' : 'info'} title={`${x.l}: ${x.name.charAt(0).toLowerCase() === 'n' && now === 'none' ? 'nucleolus' : x.name}.`}>{x.why}</Verdict><Rows rows={[['Where', x.where], ['Who', x.host], ['Proof', x.proof]]} /></>}
          {quiz && <Next onClick={() => { q.next(); setHint(false); }}>Next cell</Next>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 5. where each virus lands ───────────── */
type Vir = 'hsv' | 'rab' | 'ev' | 'wn' | 'cmv' | 'jc' | 'hiv' | 'sspe'; const VIRS: Vir[] = ['hsv', 'rab', 'ev', 'wn', 'cmv', 'jc', 'hiv', 'sspe'];
const VIR: Record<Vir, { l: string; hue: number; at: Record<string, number>; t: string; view?: { x: number; y: number; w: number }; note: string; spare: string }> = {
  hsv: { l: 'Herpes simplex', hue: 350, at: { temporal: 1, entorhinal: 1, hippocampus: 1, amygdala: 1, insula: 0.8, cingulate: 0.6 }, t: 'hsv', note: 'Limbic cortex on both sides, one worse. Dead and bleeding.', spare: 'In newborns the map fails: any region.' },
  rab: { l: 'Rabies', hue: 20, at: { hippocampus: 1, cerebellum: 0.9, medulla: 1, pons: 0.9, midbrain: 0.9 }, t: 'rabies', note: 'Hippocampus, Purkinje cells and brainstem. Little inflammation.', spare: 'In dogs antigen was densest in the brainstem.' },
  ev: { l: 'Enterovirus A71', hue: 45, at: { medulla: 1, pons: 0.9, midbrain: 0.7, cord: 1, hypothalamus: 0.8 }, t: 'ix-polio', note: 'Cord gray, brainstem, hypothalamus and dentate nucleus, mostly in small children.', spare: 'Cerebellar cortex, thalamus and basal ganglia are spared.' },
  wn: { l: 'West Nile', hue: 90, at: { cord: 1, medulla: 0.6, thalamus: 0.7, nigra: 0.7, pons: 0.5 }, t: 'ix-polio', note: 'Anterior horn, worst in the cervical and lumbar cord. Brainstem and deep gray in encephalitis.', spare: 'Same slide as polio: serology or PCR decides.' },
  cmv: { l: 'CMV', hue: 285, at: { ventricle: 1, fourth: 0.9, callosum: 0.3 }, t: 'cmv-ventricle', note: 'The ventricle wall, plus microglial nodules anywhere.', spare: 'Almost only in advanced HIV.' },
  jc: { l: 'JC virus (PML)', hue: 210, at: { white: 1, callosum: 0.6, cerebellum: 0.4 }, t: 'pml', note: 'White matter, often just under the cortex, in patches that fuse.', spare: 'Cortex itself is mostly kept.' },
  hiv: { l: 'HIV', hue: 165, at: { white: 0.7, pallidum: 0.8, putamen: 0.6, thalamus: 0.6, callosum: 0.4 }, t: 'hiv-brain', note: 'Giant cells near small vessels in white matter and deep gray.', spare: 'Cortex shows loss of fine processes, no giant cells.' },
  sspe: { l: 'Measles (SSPE)', hue: 320, at: { frontal: 0.7, parietal: 0.9, occipital: 0.9, temporal: 0.8, white: 0.7, thalamus: 0.4 }, t: 'sspe', note: 'Cortex and the white matter under it, both sides, scarred over months.', spare: 'The cerebellum is hit less.' },
};
const vmarks = (v: Vir): Record<string, RegionMark> => Object.fromEntries(Object.entries(VIR[v].at).map(([k, a]) => [k, { hue: VIR[v].hue, amount: a }]));
function MapTool() {
  const [mode, setMode] = useState<'look' | 'quiz'>('look'); const [v, setV] = useState<Vir>('hsv'); const [reg, setReg] = useState<string | null>(null); const q = useQuiz<Vir>(1); const t = pick(VIRS, q.seed, 6); const quiz = mode === 'quiz'; const now = quiz ? t : v; const show = !quiz || !!q.guess; const m = useMemo(() => vmarks(now), [now]); const hits = reg ? VIRS.filter((k) => VIR[k].at[reg]) : [];
  const tap = (id: string) => { if (!quiz) setReg(id); };
  return (
    <Frame id="virus-map" title="Where each virus lands" sub="Pick a virus to paint the brain, or tap a region to see who goes there. Depth of color = how typical, a teaching scale." src={['ix-esiri', 'ix-ev71', 'ix-wnv', 'ix-cmv', 'ix-rabdog', 'ix-hiv']}>
      <div className="mb-3"><Segmented value={mode} onChange={(x) => { setMode(x); setReg(null); }} options={[{ v: 'look', l: 'Explore' }, { v: 'quiz', l: 'Guess from the map' }]} /></div>
      {!quiz && <div className="mb-3 flex flex-wrap gap-1.5">{VIRS.map((k) => <Chip key={k} on={v === k} onClick={() => { setV(k); setReg(null); }}>{VIR[k].l}</Chip>)}</div>}
      <div className="grid grid-cols-2 gap-3"><Pic label="Cut from ear to ear"><BrainMap marks={m} onPick={quiz ? undefined : tap} ring={reg ?? undefined} title="Regions hit, coronal" /></Pic><Pic label="Split down the middle, face to the left"><BrainMap view="midline" marks={m} onPick={quiz ? undefined : tap} ring={reg ?? undefined} title="Regions hit, midline" /></Pic></div>
      {reg && !quiz && <div className="mt-3"><Verdict tone="info" title={`${NAMES[reg] ?? reg}: ${hits.length ? hits.map((k) => VIR[k].l).join(', ') : 'no favorite virus'}`}>{hits.length ? 'Tap a virus name above to compare the whole map.' : 'Any encephalitis can reach it, but none of these eight prefers it.'}</Verdict></div>}
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">{quiz && <Guess q={q} right={t} ask="Which virus makes this map?" options={VIRS.map((k) => ({ v: k, l: VIR[k].l }))} />}{show && <Verdict tone={quiz && q.guess !== t ? 'warn' : 'info'} title={VIR[now].l}>{VIR[now].note} {VIR[now].spare}</Verdict>}{quiz && <Next onClick={q.next}>Next map</Next>}</div>
        {show && <Pic label={`What the slide shows there: ${VIR[now].l}, H&E`}><Slide tissue={VIR[now].t} seed={quiz ? q.seed : 2} view={MID} title={`${VIR[now].l}, H&E`} /></Pic>}
      </div>
    </Frame>
  );
}

/* ───────────── 6. the PML bench ───────────── */
const PWANT = [{ n: 'infected oligodendrocyte', l: 'Glassy oligodendrocytes', need: 4, hue: 275 }, { n: 'bizarre astrocyte', l: 'Bizarre astrocytes', need: 2, hue: 345 }, { n: 'macrophage', l: 'Foamy macrophages', need: 3, hue: 200 }];
function PmlTool() {
  const [seed, setSeed] = useState(2); const [found, setFound] = useState<{ x: number; y: number; i: number }[]>([]); const [say, setSay] = useState('Zoom to high power, then tap a cell.'); const [st, setSt] = useState('he'); const fd = field('pml', seed);
  const got = PWANT.map((_, i) => found.filter((f) => f.i === i).length); const done = PWANT.every((p, i) => got[i] >= p.need); const sv = count(fd, dyeOf('sv40'), ['infected oligodendrocyte']), sa = count(fd, dyeOf('sv40'), ['bizarre astrocyte']);
  const tap = (h: Hit) => { const c = h.cell; if (!c) { setSay('No cell there. Aim at a nucleus.'); return; } const i = PWANT.findIndex((p) => c.k.name.includes(p.n)); if (i < 0) { setSay(`That is a ${c.k.name}. Not one of the three.`); return; } if (found.some((f) => Math.hypot(f.x - c.x, f.y - c.y) < 1)) { setSay('You have that one already.'); return; } setFound((o) => [...o, { x: c.x, y: c.y, i }]); setSay([`Glassy oligodendrocyte: about ${(2 * c.k.r * c.s).toFixed(0)} µm across against 7 to 8 for a healthy one. This cell holds the virus.`, 'Bizarre astrocyte: huge and dark, yet no tumor.', 'Foamy macrophage: it is eating myelin.'][i]); };
  return (
    <Frame id="pml-bench" title="The PML bench: find the three cells" sub="Tap 4 glassy oligodendrocytes (at the edge of the pale patch), 2 bizarre astrocytes and 3 foamy macrophages. Then prove the virus." src={['ix-pml']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope tissue="pml" seed={seed} stain={st} onStain={setSt} labels={done} onPick={tap} marks={found.map((f) => ({ x: f.x, y: f.y, r: 11, hue: PWANT[f.i].hue, label: String(f.i + 1) }))} title="White matter lesion" />
        <div className="min-w-0 space-y-3">
          {PWANT.map((p, i) => <div key={p.n}><div className="flex justify-between text-sm"><span>{i + 1}. {p.l}</span><b className="tabular-nums">{Math.min(got[i], p.need)} of {p.need}</b></div><div className="h-2.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full transition-all" style={{ width: `${Math.min(100, (got[i] / p.need) * 100)}%`, background: hsl(p.hue) }} /></div></div>)}
          <p className="rounded-xl border p-2.5 text-sm" aria-live="polite">{say}</p>
          <Next onClick={() => { setSeed((s) => s + 1); setFound([]); setSay('New patient. Zoom in and tap.'); setSt('he'); }}>Next biopsy</Next>
        </div>
      </div>
      {done && <div className="mt-4 space-y-3"><div className="grid grid-cols-2 gap-2"><Stat label="Glassy nuclei with virus (SV40)" value={`${Math.round(sv.share * 100)}%`} /><Stat label="Bizarre astrocytes with virus" value={`${Math.round(sa.share * 100)}%`} /></div><Verdict tone="ok" title="Triad complete. Now switch to SV40.">{st === 'sv40' ? 'Virus shown: definite PML by the 2013 criteria.' : 'Until the virus is shown the tissue only suggests PML.'} Shares on this slide come from the drawing, not from a study. Report: PML, triad present, SV40 positive.</Verdict></div>}
      <div className="mt-3 grid grid-cols-3 gap-2"><Pic label="LFB: myelin gone in the patch"><Slide tissue="pml" seed={seed} stain="lfb" title="Myelin stain" bar={false} /></Pic><Pic label="Neurofilament: axons kept"><Slide tissue="pml" seed={seed} stain="nf" title="Axon stain" bar={false} /></Pic><Pic label="p53: positive, a trap"><Slide tissue="pml" seed={seed} stain="p53" title="p53 stain" bar={false} /></Pic></div>
    </Frame>
  );
}

/* ───────────── 7. virus or antibody ───────────── */
type Why = 'hsv' | 'auto' | 'polio' | 'prion'; const WHYS: Why[] = ['hsv', 'auto', 'polio', 'prion'];
const WHY: Record<Why, { l: string; t: string; see: string; not: string; test: string; row: string[] }> = {
  hsv: { l: 'Herpes simplex', t: 'hsv', see: 'dead, bleeding cortex, cuffs, a few inclusions', not: 'T cells alone', test: 'HSV PCR and immunostain', row: ['yes', 'yes', 'early', 'yes', 'yes'] },
  auto: { l: 'Autoimmune', t: 'ix-autoimmune', see: 'T cells pressed on neurons, thin cuffs', not: 'necrosis, bleeding, inclusions', test: 'Antibody panel in serum and CSF, tumor search', row: ['no', 'no', 'no', 'yes', 'no'] },
  polio: { l: 'Anterior horn virus', t: 'ix-polio', see: 'motor neurons eaten by microglia, cuffs', not: 'inclusions, wide necrosis', test: 'Enterovirus PCR, West Nile antibody', row: ['no', 'no', 'no', 'yes', 'by PCR'] },
  prion: { l: 'Prion disease', t: 'cjd', see: 'round holes in the neuropil, astrocytes', not: 'lymphocytes', test: 'RT-QuIC, PrP stain', row: ['no', 'no', 'no', 'no', 'no'] },
};
function AutoTool() {
  const q = useQuiz<Why>(1); const t = pick(WHYS, q.seed, 3); const x = WHY[t]; const heads = ['Necrosis', 'Bleeding', 'Inclusion', 'T cells', 'Virus stain'];
  return (
    <Frame id="viral-or-autoimmune" title="Virus, antibody or prion?" sub="Gray matter from a patient with confusion and seizures. Use H&E, CD3, the HSV stain and GFAP." src={['ix-auto', 'ix-hsvai', 'ix-pohsv']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Lens tissue={x.t} seed={q.seed + 1} stains={['he', 'cd3', 'hsv', 'cd68', 'neun', 'gfap']} labels={!!q.guess} start={MID} title="Gray matter" />
        <div className="min-w-0 space-y-3"><Guess q={q} right={t} ask="What fits best?" options={WHYS.map((k) => ({ v: k, l: WHY[k].l }))} />{q.guess && <Verdict tone={q.guess === t ? 'ok' : 'warn'} title={`${x.l}.`}>You see {x.see}. You do not see {x.not}. Next: {x.test}.</Verdict>}<Next onClick={q.next}>Next patient</Next></div>
      </div>
      {q.guess && <div className="mt-4 overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-xs text-muted-foreground"><th className="p-1">Look for</th>{WHYS.map((k) => <th key={k} className={cn('p-1', k === t && 'text-foreground')}>{WHY[k].l}</th>)}</tr></thead><tbody>{heads.map((h, i) => <tr key={h} className="border-t"><td className="p-1 font-medium">{h}</td>{WHYS.map((k) => <td key={k} className={cn('p-1', k === t && 'bg-primary/10 font-semibold')}>{WHY[k].row[i]}</td>)}</tr>)}</tbody></table></div>}
      <div className="mt-4 rounded-xl border p-3"><h4 className="font-semibold">One can follow the other</h4><p className="mb-2 text-sm">51 people followed after herpes encephalitis: 14 developed an autoimmune encephalitis, 9 of them with NMDA receptor antibodies, usually within 2 months.</p><div className="max-w-md"><Crowd n={51} cols={17} groups={[{ count: 9, label: 'NMDA receptor antibody', hue: 285 }, { count: 5, label: 'other neuron antibody', hue: 200 }]} title="14 of 51 people with autoimmune encephalitis after herpes" /></div></div>
    </Frame>
  );
}

/* ───────────── 8. measure the mold ───────────── */
const MOLD: Record<Mold, { l: string; why: string; say: string }> = {
  asp: { l: 'Aspergillus type', why: 'Thin, even threads with regular septa and sharp branches.', say: 'Septate hyphae with acute-angle branching, as in Aspergillus, Fusarium or Scedosporium. Culture and PCR pending.' },
  muc: { l: 'Mucorales', why: 'Broad, uneven ribbons, hardly a septum, wide branches.', say: 'Broad pauciseptate hyphae as in Mucorales. Called to the team now.' },
  cand: { l: 'Candida', why: 'Small budding yeasts mixed with pinched chains.', say: 'Yeasts with pseudohyphae as in Candida.' },
  crypto: { l: 'Cryptococcus', why: 'Only round yeasts, uneven in size, each in a wide empty coat.', say: 'Encapsulated yeasts as in Cryptococcus. Mucicarmine, antigen test.' },
};
const MOLDS: Mold[] = ['asp', 'muc', 'cand', 'crypto'];
/** silver stain picture of a growth, in micrometers */
function Silver({ g, ruler, title }: { g: Growth; ruler?: boolean; title: string }) {
  const ink = 'hsl(150 12% 16%)'; const end = (h: Hypha) => h.p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`);
  return (
    <svg viewBox="0 0 180 135" className="block h-auto w-full rounded-lg border" role="img" aria-label={title}>
      <title>{title}</title><rect width={180} height={135} fill="hsl(150 35% 80%)" />
      {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={(i * 47) % 180} cy={(i * 29) % 135} r={2.4 + (i % 3)} fill="hsl(155 30% 68%)" />)}
      {g.yeast.filter((y) => y.capsule).map((y, i) => <circle key={`c${i}`} cx={y.x} cy={y.y} r={y.capsule} fill="hsl(150 40% 90%)" stroke="hsl(150 25% 62%)" strokeWidth={0.4} />)}
      {g.hyphae.map((h, i) => <g key={i}>{h.p.slice(1).map((p, j) => <line key={j} x1={h.p[j][0]} y1={h.p[j][1]} x2={p[0]} y2={p[1]} stroke={ink} strokeWidth={h.w[j] ?? 3} strokeLinecap="round" />)}{g.kind !== 'cand' && <path d={`M${end(h).join('L')}`} fill="none" stroke="hsl(150 12% 42%)" strokeWidth={Math.max(0.6, (h.w[0] ?? 3) * 0.42)} strokeLinejoin="round" />}{h.septa.map(([x, y, a, w], j) => <line key={`s${j}`} x1={x - Math.sin(a) * w * 0.55} y1={y + Math.cos(a) * w * 0.55} x2={x + Math.sin(a) * w * 0.55} y2={y - Math.cos(a) * w * 0.55} stroke={ink} strokeWidth={1} />)}</g>)}
      {g.yeast.map((y, i) => <g key={`y${i}`}><circle cx={y.x} cy={y.y} r={y.r} fill={ink} />{y.bud !== undefined && <circle cx={y.x + Math.cos(y.bud) * y.r * 1.5} cy={y.y + Math.sin(y.bud) * y.r * 1.5} r={y.r * 0.6} fill={ink} />}</g>)}
      <rect x={146} y={124} width={30} height={9} rx={1.5} fill="hsl(0 0% 100%)" /><rect x={156} y={130.4} width={10} height={1} fill={ink} /><text x={161} y={129.4} fontSize={4.8} textAnchor="middle" fill={ink}>10 µm</text>
      {ruler && <g><circle cx={12} cy={124} r={3.5} fill="hsl(0 75% 50%)" /><text x={18} y={126} fontSize={5} fill={ink}>red cell, 7 µm</text></g>}
    </svg>
  );
}
/** a thread built from three measurements */
function buildHypha(width: number, septa: number, angle: number): Growth {
  const hyphae: Hypha[] = []; const step = 6; const lay = (x: number, y: number, a: number, len: number, lvl: number) => { const p: [number, number][] = [[x, y]]; const w: number[] = []; const s: Hypha['septa'] = []; const gap = septa > 0.2 ? 100 / septa : 1e9; let next = gap / 2;
    for (let d = step; d <= len; d += step) { const wob = width > 6 ? 0.09 * Math.sin(d / 9 + x) : 0.03 * Math.sin(d / 14); const u = a + wob; x += Math.cos(u) * step; y += Math.sin(u) * step; p.push([x, y]); w.push(width > 6 ? width * (0.85 + 0.2 * Math.sin(d / 11)) : width); if (d >= next) { s.push([x, y, u, width]); next += gap; } if (!lvl && (Math.abs(d - 36) < 3 || Math.abs(d - 84) < 3 || Math.abs(d - 126) < 3)) lay(x, y, a + ((d < 60 || d > 110 ? -1 : 1) * angle * Math.PI) / 180, 46, 1); } hyphae.push({ p, w, septa: s }); };
  lay(6, 72, -0.03, 164, 0); return { kind: 'asp', hyphae, yeast: [], width, angle, septaPer100: septa };
}
function MoldTool() {
  const [mode, setMode] = useState<'quiz' | 'build'>('quiz'); const q = useQuiz<Mold>(1); const t = pick(MOLDS, q.seed, 8); const g = useMemo(() => growth(t, q.seed), [t, q.seed]); const [ruler, setRuler] = useState(false);
  const [w, setW] = useState(4); const [s, setS] = useState(6); const [a, setA] = useState(45); const b = useMemo(() => buildHypha(w, s, a), [w, s, a]); const r = readMold(w, s, a); const votes: [string, string][] = [['Width', w >= 6 ? 'Mucorales' : w <= 5 ? 'Aspergillus type' : 'overlap'], ['Septa', s < 1.5 ? 'Mucorales' : s > 3 ? 'Aspergillus type' : 'overlap'], ['Angle', a >= 70 ? 'Mucorales' : a <= 55 ? 'Aspergillus type' : 'overlap']];
  return (
    <Frame id="hyphae-angle" title="Measure the mold" sub="Silver stain, generated. Read width, septa and branch angle before you name it." src={['ix-fungi', 'ix-hypha', 'ix-pomuc']}>
      <div className="mb-3"><Segmented value={mode} onChange={setMode} options={[{ v: 'quiz', l: 'Endless slides' }, { v: 'build', l: 'Build a hypha' }]} /></div>
      {mode === 'quiz' ? <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <div className="min-w-0 space-y-2"><Silver g={g} ruler={ruler} title={q.guess ? MOLD[t].l : 'Unknown fungus, silver stain'} /><Toggle label="Measure" hint="Adds a red cell for size and the mean values" on={ruler} onChange={setRuler} />{ruler && (g.hyphae.length ? <div className="grid grid-cols-3 gap-2"><Stat label="Width" value={`${g.width.toFixed(1)} µm`} /><Stat label="Septa / 100 µm" value={g.septaPer100.toFixed(1)} /><Stat label="Angle" value={g.angle ? `${Math.round(g.angle)}°` : 'none'} /></div> : <Stat label="Yeast size" value={`${(2 * Math.min(...g.yeast.map((y) => y.r))).toFixed(0)} to ${(2 * Math.max(...g.yeast.map((y) => y.r))).toFixed(0)} µm`} />)}</div>
        <div className="min-w-0 space-y-3"><Guess q={q} right={t} ask="Which group?" options={MOLDS.map((k) => ({ v: k, l: MOLD[k].l }))} />{q.guess && <Verdict tone={q.guess === t ? 'ok' : 'warn'} title={`${MOLD[t].l}.`}>{MOLD[t].why}<br /><b>Report:</b> {MOLD[t].say}</Verdict>}<Next onClick={q.next}>Next slide</Next>
          {q.guess && <Pic label="The same group in a real setting, H&E"><Slide tissue={{ asp: 'aspergillus', muc: 'mucor', cand: 'candida', crypto: 'crypto' }[t]} seed={q.seed} view={t === 'cand' ? { x: 180, y: 180, w: 190 } : { x: 240, y: 180, w: 240 }} title={`${MOLD[t].l} in brain tissue`} /></Pic>}</div>
      </div> : <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <div className="min-w-0 space-y-2"><Silver g={b} ruler title={`Hypha ${w} micrometers wide, ${s} septa per 100 micrometers, branches at ${a} degrees`} /><Presets items={[{ l: 'Aspergillus type', v: [4, 6, 45] }, { l: 'Mucorales', v: [11, 0.5, 88] }, { l: 'A hard one', v: [5.5, 2, 62] }]} onPick={(v) => { setW(v[0]); setS(v[1]); setA(v[2]); }} /></div>
        <div className="min-w-0 space-y-3"><Slider label="Width" value={w} min={2} max={16} step={0.5} unit=" µm" onChange={setW} /><Slider label="Septa per 100 µm" value={s} min={0} max={8} step={0.5} onChange={setS} /><Slider label="Branch angle" value={a} min={25} max={100} unit="°" onChange={setA} /><Rows rows={votes.map(([x, y]) => [x, `speaks for ${y === 'overlap' ? 'neither' : y}`])} />
          <Verdict tone={r === 'unsure' ? 'warn' : 'info'} title={r === 'unsure' ? 'The signs do not agree.' : `${MOLD[r].l}.`}>{r === 'unsure' ? 'Report "hyphae, type uncertain", give both groups and ask for PCR on the tissue today.' : MOLD[r].say}</Verdict><p className="text-xs text-muted-foreground">Two of three signs must agree. The cut-offs are a teaching rule drawn from the published ranges (3 to 5 µm and 5 to 15 µm).</p></div>
      </div>}
    </Frame>
  );
}

/* ───────────── 9. ring lesion in HIV ───────────── */
type HivK = 'tox' | 'lym' | 'tb' | 'cry'; const HIVK: HivK[] = ['tox', 'lym', 'tb', 'cry'];
const HK: Record<HivK, { l: string; t: string; why: string; proof: string }> = {
  tox: { l: 'Toxoplasma', t: 'toxo', why: 'Dead tissue with nuclear dust, damaged vessels, round cysts full of dots at the edge.', proof: 'toxo' },
  lym: { l: 'Lymphoma', t: 'pcnsl', why: 'Large cells with big nuclei in rings round vessels. CD20 strong, EBV positive in HIV.', proof: 'cd20' },
  tb: { l: 'Tuberculoma', t: 'tb-granuloma', why: 'Crumbly dead center, pale histiocytes in a fence, giant cells.', proof: 'afb' },
  cry: { l: 'Cryptococcus', t: 'crypto', why: 'Soap bubbles: clear coats with a small yeast in each, hardly any reaction.', proof: 'mucicarmine' },
};
function HivTool() {
  const q = useQuiz<HivK>(1); const t = pick(HIVK, q.seed, 7); const x = HK[t]; const [pre, setPre] = useState(40); const [pos, setPos] = useState(true); const p = Math.round(post(pre / 100, 0.97, 0.98, pos) * 100); const shown = pos && p === 100 ? 'over 99' : !pos && p === 0 ? 'under 1' : String(p);
  return (
    <Frame id="ring-in-hiv" title="A ring lesion in HIV" sub="First the core, then the spinal fluid test that often spares one." src={['ix-toxcap', 'ix-ebv', 'ix-toxcdc']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Lens tissue={x.t} seed={q.seed + 1} stains={['he', 'toxo', 'cd20', 'ebv', 'afb', 'mucicarmine', 'gfap']} labels={!!q.guess} start={MID} title="Core from a deep ring lesion" />
        <div className="min-w-0 space-y-3"><Guess q={q} right={t} ask="What is it?" options={HIVK.map((k) => ({ v: k, l: HK[k].l }))} />{q.guess && <Verdict tone={q.guess === t ? 'ok' : 'warn'} title={`${x.l}.`}>{x.why} Proof here: {dyeOf(x.proof).name}.{t === 'tox' ? ' Without it, tachyzoites pass for debris.' : t === 'lym' ? ' Steroids can wipe out the cells: ask.' : ''}</Verdict>}<Next onClick={q.next}>Next core</Next><div className="mx-auto max-w-[240px]"><BrainMap lesions={[{ x: 214, y: 118, r: 11, kind: 'ring' }, { x: 148, y: 124, r: 8, kind: 'ring' }, { x: 274, y: 62, r: 7, kind: 'ring' }]} title="Typical toxoplasma sites: basal ganglia and the gray-white border, several at once" /></div><p className="text-xs text-muted-foreground">Toxoplasma: several rings in basal ganglia and at the gray-white border. Lymphoma: often one, beside the ventricle.</p></div>
      </div>
      <div className="mt-4 grid gap-4 rounded-xl border p-3 md:grid-cols-2">
        <div className="space-y-3"><h4 className="font-semibold">EBV DNA in spinal fluid</h4><Slider label="Chance of lymphoma before the test" value={pre} min={1} max={90} unit="%" onChange={setPre} /><Segmented value={pos ? 'p' : 'n'} onChange={(v) => setPos(v === 'p')} options={[{ v: 'p', l: 'Test positive' }, { v: 'n', l: 'Test negative' }]} /></div>
        <div className="min-w-0"><p className="mb-2 text-lg font-semibold" aria-live="polite">After the test: {shown}%</p><Crowd groups={[{ count: p, label: 'of 100 such people have lymphoma', hue: 285 }]} title={`${p} of 100 people with this result have lymphoma`} /><p className="mt-1 text-xs text-muted-foreground">Uses pooled sensitivity 97% and specificity 98%. A small 2016 series found the test right in only 73% of 22 people, so a mass that grows still needs tissue.</p></div>
      </div>
    </Frame>
  );
}

/* ───────────── 10. a larva lives and dies ───────────── */
type Cy = '0' | '1' | '2' | '3';
const CY = [
  { l: 'Vesicular', alive: 'Alive', scan: 'Clear cyst with a dot (the head), no ring', tissue: 'Three-layered wall, almost no reaction', sx: 'Usually silent' },
  { l: 'Colloidal', alive: 'Dying', scan: 'Ring with edema, cloudy fluid', tissue: 'Eosinophils, lymphocytes, plasma cells, giant cells', sx: 'Seizures, headache' },
  { l: 'Granular-nodular', alive: 'Dead', scan: 'Small solid nodule, less edema', tissue: 'Glassy larva in collagen, gliosis', sx: 'Seizures can go on' },
  { l: 'Calcified', alive: 'Stone', scan: 'White dot on CT', tissue: 'Calcium and scar', sx: 'Silent, or seizures for years' },
] as const;
function Larva({ t }: { t: number }) {
  const at = (v: number[]) => { const i = Math.min(2, Math.floor(t)), f = Math.min(1, t - i); return v[i] + (v[i + 1] - v[i]) * f; }; const r = at([54, 48, 28, 15]), fire = at([0.06, 1, 0.45, 0.1]), cloud = at([0.05, 0.75, 1, 1]), cal = at([0, 0, 0.1, 1]), scar = at([0, 0.35, 1, 0.8]), edema = at([0.05, 1, 0.45, 0.05]);
  const cells = useMemo(() => { const R = rng(77); R(); return Array.from({ length: 90 }, () => ({ a: R() * 6.28, q: R(), e: R() < 0.35 })); }, []);
  return (
    <svg viewBox="0 0 360 200" className="h-auto w-full" role="img" aria-label={`Larva, stage ${CY[Math.round(t)].l}`}>
      <title>{`Cysticercus: ${CY[Math.round(t)].l}`}</title>
      <rect width={360} height={200} rx={10} fill="hsl(335 45% 84%)" /><circle cx={140} cy={100} r={r + 42} fill="hsl(205 70% 75%)" fillOpacity={0.55 * edema} />
      <circle cx={140} cy={100} r={r + 9} fill="hsl(215 55% 55%)" fillOpacity={0.55 * scar} />
      {cells.slice(0, Math.round(90 * fire)).map((c, i) => { const q = r + 6 + c.q * 26; return <circle key={i} cx={140 + Math.cos(c.a) * q} cy={100 + Math.sin(c.a) * q} r={2.6} fill={c.e ? 'hsl(10 85% 52%)' : 'hsl(255 50% 35%)'} />; })}
      <circle cx={140} cy={100} r={r} fill={`hsl(50 ${Math.round(20 + 40 * cloud)}% ${Math.round(96 - 22 * cloud)}%)`} stroke="hsl(345 60% 62%)" strokeWidth={4} />{t < 1.9 && <circle cx={140} cy={100} r={Math.max(2, r - 5)} fill="none" stroke="hsl(265 50% 40%)" strokeWidth={2} strokeDasharray="1.5 4" strokeOpacity={1 - t * 0.5} />}
      {t < 2.5 && <g opacity={Math.max(0.15, 1 - t * 0.35)}><path d={`M140 ${100 - r + 4}c-9 8 -12 20 -3 28c9 8 17 -2 12 -12c-2 -6 -4 -10 -3 -16z`} fill="hsl(345 50% 70%)" stroke="hsl(345 50% 40%)" /><circle cx={138} cy={100 - r + 24} r={3} fill="hsl(265 50% 35%)" /></g>}
      {cal > 0.02 && <circle cx={140} cy={100} r={r * 0.9} fill="hsl(270 30% 45%)" fillOpacity={cal} />}
      <g fontSize={11} fill="hsl(330 40% 18%)"><circle cx={262} cy={36} r={4} fill="hsl(10 85% 52%)" /><text x={272} y={40}>Eosinophil</text><circle cx={262} cy={56} r={4} fill="hsl(255 50% 35%)" /><text x={272} y={60}>Lymphocyte</text><circle cx={262} cy={76} r={5} fill="hsl(205 70% 68%)" /><text x={272} y={80}>Edema</text><circle cx={262} cy={96} r={5} fill="hsl(215 55% 55%)" /><text x={272} y={100}>Collagen</text><text x={256} y={150} fontWeight={700} fontSize={14}>{CY[Math.round(t)].alive}</text></g>
    </svg>
  );
}
function CystTool() {
  const [mode, setMode] = useState<'run' | 'quiz'>('run'); const c = useClock({ rate: 0.35, max: 3 }); const q = useQuiz<Cy>(1); const t = pick(['0', '1', '2', '3'] as const, q.seed, 12); const quiz = mode === 'quiz'; const s = (quiz ? +t : Math.round(c.t)) as 0 | 1 | 2 | 3; const show = !quiz || !!q.guess; const d = CY[s];
  return (
    <Frame id="cyst-stages" title="A larva lives and dies" sub="Cysticercosis in four stages. The time between them varies from months to years, so the clock counts stages only." src={['ix-ncc']}>
      <div className="mb-3"><Segmented value={mode} onChange={(v) => { setMode(v); c.setRunning(false); }} options={[{ v: 'run', l: 'Watch it' }, { v: 'quiz', l: 'Stage the slide' }]} /></div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">{!quiz ? <><Larva t={c.t} /><Slider label={`Stage: ${d.l}`} value={Math.round(c.t * 20) / 20} min={0} max={3} step={0.05} onChange={(v) => { c.setRunning(false); c.setT(v); }} /><PlayBar c={c} label="Play" /></> : <><Guess q={q} right={t} ask="Which stage?" options={CY.map((x, i) => ({ v: String(i) as Cy, l: x.l }))} /><Next onClick={q.next}>Next cyst</Next></>}
          {show && <><Verdict tone={s === 1 ? 'stop' : quiz && q.guess !== t ? 'warn' : 'info'} title={`${d.l}: ${d.alive.toLowerCase()}.`}>{s === 1 ? 'The swelling is the host response to a dying larva, not growth.' : s === 0 ? 'A living larva hides from the host.' : s === 2 ? 'The larva is replaced by scar.' : 'What stays is mineral.'}</Verdict><Rows rows={[['Scan', d.scan], ['Tissue', d.tissue], ['Patient', d.sx]]} /></>}</div>
        <Lens key={s} tissue={`ix-cy-${s}`} make={cystMake(s)} seed={quiz ? q.seed : 2} stains={['he', 'trichrome', 'gfap', 'cd68']} labels={show} title={show ? `Cyst wall, ${d.l} stage` : 'Cyst wall'} />
      </div>
    </Frame>
  );
}

/* ───────────── 11. which holes ───────────── */
type Hole = 'small' | 'large' | 'swell' | 'status' | 'none'; const HOLES: Hole[] = ['small', 'large', 'swell', 'status', 'none'];
const HO: Record<Hole, { l: string; t: string; why: string; next: string }> = {
  small: { l: 'CJD, small holes', t: 'cjd', why: 'Small round holes lie between the cells, in every layer. Astrocytes are up, lymphocytes are missing.', next: 'PrP stain (synaptic dust), blot, codon 129, PRNP gene' },
  large: { l: 'CJD, large fused holes', t: 'ix-mm2c', why: 'Holes of 15 to 20 micrometers run together like grapes.', next: 'PrP stain shows coarse rims round the holes' },
  swell: { l: 'Edema or slow fixation', t: 'ix-edema', why: 'The holes hug neurons, glia and vessels, or sit in a row under the pia. The neuropil between is solid.', next: 'Nothing for prions. Check how long the brain waited before fixation' },
  status: { l: 'Status spongiosus', t: 'ix-status', why: 'Ragged cavities in scar, neurons gone. The end of many diseases.', next: 'PrP stain and a less damaged block' },
  none: { l: 'Normal cortex', t: 'cortex', why: 'No holes beyond the thin clear rims that fixation always leaves.', next: 'Nothing' },
};
function SpongeTool() {
  const q = useQuiz<Hole>(1); const t = pick(HOLES, q.seed, 10); const x = HO[t]; const sd = q.seed + 1; const [read, setRead] = useState<{ x: number; y: number; r: number; d: number; hug: boolean }[]>([]); const fd = field(x.t, sd);
  const tap = (h: Hit) => { let best: { x: number; y: number; r: number } | null = null, q0 = 1e9; for (const it of fd.items) { if (it.m !== 'vacuole') continue; const rr = it.t === 'fill' ? it.r / 1.4 : it.r; const g = Math.hypot(it.x - h.x, it.y - h.y) - rr; if (g < q0) { q0 = g; best = { x: it.x, y: it.y, r: rr }; } } if (!best || q0 > 6) return; const b = best; const hug = fd.cells.some((c) => c.k.name !== 'microglia' && Math.hypot(c.x - b.x, c.y - b.y) < Math.max(3, b.r * 0.5)); setRead((o) => [...o.slice(-4), { ...b, d: 2 * b.r, hug }]); };
  const n = read.length; const hugs = read.filter((r) => r.hug).length; const mean = n ? read.reduce((a, r) => a + r.d, 0) / n : 0;
  return (
    <Frame id="sponge-read" title="Holes: which kind?" sub="Zoom in and tap holes: the tool measures each and tells you whether it hugs a cell. Then name the change." src={['ix-budka', 'ix-cjdrev']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope key={`${x.t}${sd}`} tissue={x.t} seed={sd} stains={q.guess ? ['he', 'prp', 'gfap', 'cd3', 'neun'] : ['he']} start={MID} labels={!!q.guess} onPick={tap} marks={read.map((r) => ({ x: r.x, y: r.y, r: r.r + 2.5, hue: r.hug ? 25 : 215 }))} title="Cortex" />
        <div className="min-w-0 space-y-3">
          <div className="grid grid-cols-2 gap-2"><Stat label="Mean size" value={n ? `${mean.toFixed(0)} µm` : 'tap a hole'} /><Stat label="Hugging a cell" value={n ? `${hugs} of ${n}` : 'none yet'} /></div>
          {n > 0 && <p className="text-sm" aria-live="polite">Last hole: {read[n - 1].d.toFixed(1)} µm, {read[n - 1].hug ? 'round a cell or vessel nucleus' : 'free in the neuropil'}.</p>}
          <Guess q={q} right={t} ask="What is this?" options={HOLES.map((k) => ({ v: k, l: HO[k].l }))} />
          {q.guess && <Verdict tone={q.guess === t ? 'ok' : 'warn'} title={`${x.l}.`}>{x.why}<br /><b>Next:</b> {x.next}.</Verdict>}
          <Next onClick={() => { q.next(); setRead([]); }} />
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 12. codon and band ───────────── */
function Blot({ type }: { type: 1 | 2 }) {
  const lanes: [string, number][] = [['Type 1', 1], ['Patient', type], ['Type 2', 2]];
  return (
    <svg viewBox="0 0 360 190" className="h-auto w-full" role="img" aria-label={`Western blot: the patient lane matches type ${type}`}>
      <title>{`Blot of digested prion protein, patient type ${type}`}</title>
      <rect x={60} y={24} width={240} height={150} rx={6} fill="hsl(45 20% 92%)" stroke="currentColor" strokeOpacity={0.4} />
      {lanes.map(([l, k], i) => <g key={l}><text x={110 + i * 72} y={16} fontSize={12} textAnchor="middle" fontWeight={i === 1 ? 700 : 400} fill="currentColor">{l}</text>{[0, 1, 2].map((j) => <rect key={j} x={86 + i * 72} y={52 + j * 32 + (k === 2 ? 16 : 0)} width={48} height={[9, 11, 8][j]} rx={3} fill="hsl(220 20% 18%)" fillOpacity={[0.5, 0.9, 0.75][j]} />)}</g>)}
      <line x1={60} x2={300} y1={120} y2={120} stroke="hsl(350 80% 45%)" strokeDasharray="5 4" /><line x1={60} x2={300} y1={136} y2={136} stroke="hsl(215 80% 45%)" strokeDasharray="5 4" />
      <text x={56} y={119} fontSize={11} textAnchor="end" fill="currentColor">21 kDa</text><text x={56} y={141} fontSize={11} textAnchor="end" fill="currentColor">19 kDa</text>
      <text x={306} y={119} fontSize={11} fill="currentColor">lowest</text><text x={306} y={133} fontSize={11} fill="currentColor">band</text>
    </svg>
  );
}
const TN: Record<TypeId, string> = { MM1: 'MM1 or MV1', VV2: 'VV2', MV2K: 'MV2 with kuru plaques', MM2C: 'MM2 cortical', MM2T: 'MM2 thalamic', VV1: 'VV1' };
const TVIEW = (id: TypeId) => (id === 'MV2K' ? { x: 120, y: 200, w: 380 } : id === 'VV2' ? { x: 170, y: 255, w: 380 } : MID);
function TypeBars({ on }: { on: TypeId[] }) {
  return (
    <svg viewBox="0 0 360 196" className="h-auto w-full" role="img" aria-label="Age at onset and months of illness for six types">
      <title>Six types: age and length of illness</title>
      <text x={110} y={12} fontSize={10} fill="currentColor">Mean months of illness</text><text x={322} y={12} fontSize={10} textAnchor="middle" fill="currentColor">Mean age</text>
      {TYPES.map((t, i) => { const o = on.includes(t.id); return <g key={t.id} opacity={o ? 1 : 0.68}><text x={2} y={34 + i * 29} fontSize={11} fontWeight={o ? 700 : 400} fill="currentColor">{`${t.id === 'MM1' ? 'MM1/MV1' : t.id === 'MM2C' ? 'MM2 cort.' : t.id === 'MM2T' ? 'MM2 thal.' : t.id}`}</text><text x={64} y={34 + i * 29} fontSize={10} fill="currentColor" opacity={0.75}>{t.share.replace('under ', '<')}</text><rect x={100} y={22 + i * 29} width={(t.months / 21) * 160} height={17} rx={4} fill={hsl(285)} fillOpacity={o ? 0.9 : 0.4} /><text x={106 + (t.months / 21) * 160} y={35 + i * 29} fontSize={11} fill="currentColor">{String(t.months)}</text><text x={322} y={35 + i * 29} fontSize={12} textAnchor="middle" fill="currentColor">{String(t.age)}</text></g>; })}
    </svg>
  );
}
function CodonTool() {
  const [mode, setMode] = useState<'build' | 'quiz'>('build'); const [cod, setCod] = useState<Codon>('MM'); const [ty, setTy] = useState<'1' | '2'>('1'); const [sel, setSel] = useState<TypeId | null>(null); const q = useQuiz<TypeId>(1); const ids = TYPES.map((t) => t.id); const right = pick(ids, q.seed, 11);
  const quiz = mode === 'quiz'; const cand = quiz ? [right] : prionType(cod, +ty as 1 | 2); const id = quiz ? right : sel && cand.includes(sel) ? sel : cand[0]; const t = TYPES.find((x) => x.id === id) ?? TYPES[0]; const show = !quiz || !!q.guess; const sd = quiz ? q.seed + 1 : 2; const v = TVIEW(id);
  return (
    <Frame id="codon-types" title="Codon and band: type a sporadic CJD" sub="Two laboratory facts narrow six types to one or two. The slide settles the rest." src={['ix-parchi99', 'ix-types', 'ix-histo']}>
      <div className="mb-3"><Segmented value={mode} onChange={setMode} options={[{ v: 'build', l: 'From gene and blot' }, { v: 'quiz', l: 'From the slides' }]} /></div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          {!quiz ? <><Segmented label="Codon 129" value={cod} onChange={(c) => { setCod(c); setSel(null); }} options={(['MM', 'MV', 'VV'] as Codon[]).map((c) => ({ v: c, l: c }))} /><Segmented label="Protein on the blot" value={ty} onChange={(c) => { setTy(c); setSel(null); }} options={[{ v: '1', l: 'Type 1 (21 kDa)' }, { v: '2', l: 'Type 2 (19 kDa)' }]} /><Blot type={+ty as 1 | 2} />
            {cand.length > 1 ? <div><p className="mb-1 text-sm">Two slides are possible. Which do you see?</p><div className="flex flex-wrap gap-1.5">{cand.map((k) => <Chip key={k} on={k === id} onClick={() => setSel(k)}>{TN[k]}</Chip>)}</div></div> : <p className="text-sm">One type fits: <b>{TN[id]}</b>{cod === 'MV' && ty === '1' ? ' (MV1 looks like MM1 on the slide)' : ''}.</p>}</>
            : <><Guess q={q} right={right} ask="Which type?" options={ids.map((k) => ({ v: k, l: TN[k] }))} /><Next onClick={q.next}>Next brain</Next></>}
          {show && <TypeBars on={[id]} />}
        </div>
        <div className="min-w-0 space-y-3">
          <div className="grid grid-cols-2 gap-2"><Pic label="H&E"><Slide tissue={t.tissue} seed={sd} view={v} title={quiz && !show ? 'Unknown type, H&E' : `${TN[id]}, H&E`} /></Pic><Pic label="PrP stain"><Slide tissue={t.tissue} seed={sd} stain="prp" view={v} title={quiz && !show ? 'Unknown type, PrP stain' : `${TN[id]}, PrP stain`} bar={false} /></Pic></div>
          {show && <><Verdict tone={quiz && q.guess !== right ? 'warn' : 'info'} title={`${TN[id]}: ${t.share} of sporadic cases.`}>Mean age {t.age}, mean length {t.months} months.</Verdict><dl className="space-y-1.5 text-sm">{[['Holes', t.holes], ['PrP', t.prp], ['Where', t.where], ['Ruled out by', t.exclude]].map(([a, b]) => <div key={a}><dt className="text-xs text-muted-foreground">{a}</dt><dd className="font-medium">{b}</dd></div>)}</dl></>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 13. RT-QuIC ───────────── */
const SAMP: Record<Sample, string> = { mm1: 'Sporadic CJD, MM1', mm2c: 'Sporadic CJD, MM2 cortical', vpspr: 'VPSPr', control: 'No prion disease', single: 'One stray well' }; const SKEYS: Sample[] = ['mm1', 'mm2c', 'vpspr', 'control', 'single'];
type Rd = 'pos' | 'rep' | 'neg'; const rd = (n: number): Rd => (quicPositive(n) ? 'pos' : n === 1 ? 'rep' : 'neg');
const QUIC: [string, number, number][] = [['MM1', 40, 43], ['VV2', 33, 33], ['MV2K', 24, 26], ['MM2 cortical', 6, 9], ['MM2 thalamic', 3, 4], ['Variant CJD', 1, 4], ['Fatal familial insomnia', 0, 2], ['Other brain disease', 0, 100]];
const WH = [285, 200, 30, 140];
function QuicTool() {
  const [mode, setMode] = useState<'see' | 'quiz'>('see'); const [smp, setSmp] = useState<Sample>('mm1'); const c = useClock({ rate: 8, max: 60 }); const q = useQuiz<Rd>(1); const quiz = mode === 'quiz'; const now = quiz ? pick(SKEYS, q.seed, 14) : smp; const ws = useMemo(() => wells(now, quiz ? q.seed + 2 : 3), [now, quiz, q.seed]); const n = passed(ws, c.t), all = passed(ws, 60); const right = rd(all); const T = Math.round(c.t); const done = c.t >= 60;
  return (
    <Frame id="rtquic" title="Watch an RT-QuIC run" sub="Spinal fluid in four wells. If misfolded prion protein is there, it seeds fibers that glow. Curves are simulated around the published lag times." src={['ix-quic', 'ix-cdccjd']}>
      <div className="mb-3"><Segmented value={mode} onChange={(v) => { setMode(v); c.reset(); }} options={[{ v: 'see', l: 'Pick a sample' }, { v: 'quiz', l: 'Blind samples' }]} /></div>
      {!quiz && <div className="mb-3 flex flex-wrap gap-1.5">{SKEYS.map((k) => <Chip key={k} on={smp === k} onClick={() => { setSmp(k); c.reset(); }}>{SAMP[k]}</Chip>)}</div>}
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <div className="min-w-0 space-y-2">
          <Plot x={[0, 60]} y={[0, 280]} xTicks={[0, 10, 20, 30, 40, 50, 60]} yTicks={[0, 100, 200]} xLabel="Hours" yLabel="Glow (units)" title={`Four wells at hour ${T}`}>{(sx, sy) => <><line x1={sx(0)} x2={sx(60)} y1={sy(threshold())} y2={sy(threshold())} stroke="hsl(350 80% 50%)" strokeWidth={1.6} strokeDasharray="6 4" /><text x={sx(59)} y={sy(threshold()) - 4} fontSize={10} textAnchor="end" fill="currentColor">cutoff: negatives + 10 SD</text>{!quiz && ws.map((w, i) => <path key={`g${i}`} d={pathOf(Array.from({ length: 61 }, (_, h) => [h, glow(w, h)] as [number, number]), sx, sy)} fill="none" stroke={hsl(WH[i])} strokeWidth={1.4} strokeOpacity={0.3} />)}{ws.map((w, i) => <path key={i} d={pathOf(Array.from({ length: Math.max(2, Math.ceil(c.t) + 1) }, (_, h) => [Math.min(h, c.t), glow(w, Math.min(h, c.t))] as [number, number]), sx, sy)} fill="none" stroke={hsl(WH[i])} strokeWidth={2.2} strokeDasharray={['', '6 3', '2 3', '8 3 2 3'][i] || undefined} />)}</>}</Plot>
          <Slider label="Hour" value={T} min={0} max={60} onChange={(v) => { c.setRunning(false); c.setT(v); }} /><PlayBar c={c} label="Start the run" />
        </div>
        <div className="min-w-0 space-y-3">
          <div className="grid grid-cols-4 gap-1.5">{ws.map((w, i) => { const up = glow(w, c.t) > threshold(); return <div key={i} className="rounded-xl border p-2 text-center text-xs"><div className="mx-auto mb-1 h-7 w-7 rounded-full border-2" style={{ borderColor: hsl(WH[i]), background: `hsl(165 90% 50% / ${Math.min(1, Math.max(0.05, (glow(w, c.t) - 30) / 180)).toFixed(2)})` }} /><span>{up ? 'passed' : 'dark'}</span></div>; })}</div>
          {quiz ? <><Guess q={q} right={right} ask="Run to hour 60, then report." options={[{ v: 'pos', l: 'Positive' }, { v: 'rep', l: 'Not positive, repeat' }, { v: 'neg', l: 'Negative' }]} />{q.guess && <Verdict tone={q.guess === right ? 'ok' : 'warn'} title={`${all} of 4 wells: ${right === 'pos' ? 'positive' : right === 'rep' ? 'not positive, repeat' : 'negative'}.`}>The sample was: {SAMP[now]}.{right === 'neg' ? ' Negative lowers the odds of common types, less so of rare ones.' : ''}</Verdict>}<Next onClick={() => { q.next(); c.reset(); }}>Next sample</Next></>
            : <Verdict tone={quicPositive(n) ? 'stop' : n ? 'warn' : 'info'} title={`Hour ${T}: ${n} of 4 wells passed. ${quicPositive(n) ? 'Positive.' : done ? 'Not positive.' : 'Not positive so far.'}`}>{smp === 'single' ? 'One well can rise by chance. Two are needed.' : smp === 'control' ? 'No seed, no glow.' : `Mean lag for this type is about ${LAG[smp]} hours. ${smp === 'mm1' ? 'The common type is fast.' : 'Rarer types start later and miss more often.'}`}</Verdict>}
        </div>
      </div>
      <div className="mt-4"><h4 className="mb-2 font-semibold">How often was it positive?</h4><div className="grid gap-x-6 gap-y-2 sm:grid-cols-2">{QUIC.map(([l, a, b]) => <div key={l}><div className="flex justify-between text-sm"><span>{l}</span><b className="tabular-nums">{a} of {b}</b></div><div className="h-2.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full" style={{ width: `${(a / b) * 100}%`, background: hsl(285) }} /></div></div>)}</div><p className="mt-2 text-xs text-muted-foreground">Second generation test, 2017. The last four rows rest on few patients or are controls. A negative test never excludes prion disease.</p></div>
    </Frame>
  );
}

export const TOOLS_IX: Record<string, () => ReactElement> = {
  'abscess-clock': () => <ClockTool />,
  'meninges-read': () => <MeningesTool />,
  'abscess-or-gbm': () => <RingTool />,
  'inclusion-id': () => <InclusionTool />,
  'virus-map': () => <MapTool />,
  'pml-bench': () => <PmlTool />,
  'viral-or-autoimmune': () => <AutoTool />,
  'hyphae-angle': () => <MoldTool />,
  'ring-in-hiv': () => <HivTool />,
  'cyst-stages': () => <CystTool />,
  'sponge-read': () => <SpongeTool />,
  'codon-types': () => <CodonTool />,
  'rtquic': () => <QuicTool />,
};
