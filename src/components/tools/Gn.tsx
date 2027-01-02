/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronDown, ChevronUp, Shuffle, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Crowd } from '@/components/care/Crowd';
import { BrainMap } from '@/components/micro/BrainMap';
import { CnvPlot } from '@/components/micro/CnvPlot';
import { Scope } from '@/components/micro/Scope';
import { Slide, type Hit } from '@/components/micro/Slide';
import type { Seg } from '@/lib/cnv';
import { field } from '@/micro';
import { count, type Cell } from '@/micro/tissue';
import { STAINS, stain as dyeOf } from '@/micro/stains';
import { NEURON } from '@/micro/recipes/core';
import { GANG, GANG2, RAMI, FLOAT, cd34Make, cnMake, dntFlatMake, dntMake, gangMake, rgntMake, type GangWhat } from '@/micro/recipes/gn';
import { rng } from '@/lib/skin';
import { clamp, cn } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import { CAUSES, CONTROL, RARE, RELABEL, cellsNeeded, coreShare, deal, index, neuronStats, people, tumorClues, ventRank, wilson, type Nrn, type Place, type Rare } from '@/lib/clinical/gn';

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
const Model = ({ children }: { children: ReactNode }) => <p className="mt-3 text-xs text-muted-foreground">{children}</p>;
const Tip = ({ children }: { children: ReactNode }) => <p className="text-sm text-muted-foreground">{children}</p>;
/** one item of a list, fixed by seed, never the same twice running */
const pick = <T,>(list: T[], seed: number): T => { const r = Math.floor((seed - 1) / list.length); const d = deal(list, r + 3); return d[(seed - 1) % list.length]; };

/* ───────────── 1a. tumor neuron or trapped neuron ───────────── */
const WHAT: Record<GangWhat, { l: string; say: ReactNode }> = {
  tumor: { l: 'Ganglioglioma', say: <>The neurons crowd together, point every way and lie in a glial tumor of their own. CD34 would show bushes and BRAF V600E is the first gene to ask for.</> },
  trapped: { l: 'Infiltrating glioma with trapped neurons', say: <>The neurons kept their spacing and their direction: they were here first. The dark nuclei pressed against them are the tumor. Ask for IDH first, and in an older adult for TERT, EGFR and chromosomes 7 and 10. See <Go id="glioblastoma">glioblastoma</Go>.</> },
  normal: { l: 'Normal cortex', say: <>Even spacing, one direction, one nucleus each, and few small glia between. Nothing here is tumor.</> },
};
const isNeuron = (c: Cell) => c.k === GANG || c.k === GANG2 || c.k === NEURON;
const asN = (c: Cell): Nrn => ({ x: c.x, y: c.y, a: c.a, two: c.k === GANG2 });
function Compass({ list, title }: { list: Nrn[]; title: string }) {
  return (
    <svg viewBox="0 0 120 120" className="h-auto w-full max-w-[150px]" role="img" aria-label={title}><title>{title}</title>
      <circle cx={60} cy={62} r={46} fill="none" stroke="currentColor" opacity={0.3} /><text x={60} y={11} textAnchor="middle" fontSize={11} fill="currentColor">pia</text>
      {list.slice(0, 80).map((p, i) => { const x = 60 + 42 * Math.cos(p.a), y = 62 + 42 * Math.sin(p.a); return <g key={i} stroke={hsl(p.two ? 330 : 205, 75, 50)} strokeWidth={list.length > 20 ? 1.2 : 2.2} strokeLinecap="round"><line x1={60} y1={62} x2={x} y2={y} /><circle cx={x} cy={y} r={2.4} fill={hsl(p.two ? 330 : 205, 75, 50)} /></g>; })}
    </svg>
  );
}
function GanglionCheck() {
  const q = useQuiz<GangWhat>(1); const what = pick<GangWhat>(['tumor', 'trapped', 'normal', 'tumor', 'trapped'], q.seed); const two = [0, 0.12, 0.3][q.seed % 3]; const key = `gn-check-${what}-${two}`; const make = useMemo(() => gangMake(what, { two }), [what, two]);
  const all = field(key, q.seed, make).cells.filter(isNeuron); const [got, setGot] = useState<number[]>([]); const [say, setSay] = useState('Tap neurons: the large cells with a pale nucleus and one dot inside.');
  const near = (c: Cell) => all.reduce((m, o) => (o === c ? m : Math.min(m, Math.hypot(o.x - c.x, o.y - c.y))), 999); const shown = q.guess ? all.map((_, i) => i) : got.filter((i) => i < all.length); const list = shown.map((i) => asN(all[i]));
  const tap = (h: Hit) => { if (q.guess) return; const i = h.cell ? all.indexOf(h.cell) : -1; if (i < 0) { setSay(h.cell ? `That is a ${h.cell.k.name === 'glial tumor cell' ? 'small glial cell' : h.cell.k.name === 'tumor astrocyte' ? 'small dark glial cell' : h.cell.k.name}, not a neuron.` : 'No cell there. Zoom in and tap a large pale cell.'); return; } const c = all[i]; setGot((g) => (g.includes(i) || g.length >= 12 ? g : [...g, i])); setSay(`${c.k === GANG2 ? 'Two nuclei in this one. ' : 'One nucleus. '}Nearest neighbor ${Math.round(near(c))} µm away.`); };
  const dist = shown.map((i) => near(all[i])).sort((a, b) => a - b); const med = dist.length ? dist[Math.floor(dist.length / 2)] : 0; const o = neuronStats(list); const enough = list.length >= 5; const full = neuronStats(all.map(asN)); const clues = tumorClues(full);
  const next = () => { q.next(); setGot([]); setSay('New tissue. Tap neurons to measure them.'); };
  return (
    <Frame id="ganglion-check" title="Were these neurons here first?" sub="Every slide is new. Tap at least five neurons: the tool measures spacing, direction and nuclei. Then decide." src={['gn-po', 'gn-bw', 'gn-rei']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope tissue={key} make={make} seed={q.seed} stains={['he', 'neun', 'syn', 'cd34', 'idh', 'ki67']} labels={false} onPick={tap} marks={got.filter((i) => i < all.length).map((i, n) => ({ x: all[i].x, y: all[i].y, r: 15, hue: 205, label: `${n + 1}` }))} title="Cortex biopsy" />
        <div className="min-w-0 space-y-3">
          <p className="min-h-[2.5rem] text-sm" aria-live="polite">{say}</p>
          <div className="flex items-center gap-3"><Compass list={list} title={`Direction of ${list.length} neurons`} />
            <div className="min-w-0 flex-1 space-y-2"><Stat label="Typical distance" value={list.length ? `${Math.round(med)} µm` : 'tap first'} /><Stat label="Pointing the same way" value={enough ? (o.order > 0.5 ? 'yes' : 'no') : `${list.length} of 5`} /><Stat label="With two nuclei" value={list.length ? `${list.filter((p) => p.two).length} of ${list.length}` : 'none yet'} /></div>
          </div>
          <Guess q={q} right={what} ask="Your reading" options={(Object.keys(WHAT) as GangWhat[]).map((v) => ({ v, l: WHAT[v].l }))} />
          {q.guess ? <><Verdict tone={q.guess === what ? 'ok' : 'warn'} title={WHAT[what].l}>{WHAT[what].say} <span className="mt-1 block">All {full.n} neurons measured: {Math.round(full.near)} µm apart, order {full.order.toFixed(2)} on a scale of 0 to 1, {Math.round(full.two)}% with two nuclei. {clues} of 3 clues point to tumor neurons.{what === 'tumor' && full.two === 0 ? ' No cell here has two nuclei, as in more than half of real cases.' : ''}</span></Verdict><Next onClick={next} /></> : <Tip>Stains help, yet try H&E first: in the frozen section room it is all you have.</Tip>}
        </div>
      </div>
      <Model>Generated tissue. The cut-offs in the clue count (30 µm, order 0.5) belong to this model and are not published limits.</Model>
    </Frame>
  );
}

/* ───────────── 1b. CD34 halo ───────────── */
type Pat = 'solitary' | 'cluster' | 'diffuse' | 'none';
const PAT: Record<Pat, { l: string; t: 'ok' | 'info' | 'warn'; h: string; p: string }> = {
  none: { l: 'Vessels only', t: 'info', h: 'Normal result, and the control works', p: 'Brown vessel lining proves the stain ran. No bushy cells: this fits normal cortex or a DNT. It does not exclude ganglioglioma, since about one in five lacks the stain.' },
  solitary: { l: 'Single', t: 'ok', h: 'Lone ramified cells', p: 'A few bushes among normal neurons. H&E would pass this field as normal cortex, which is why the stain earns its place at the margin.' },
  cluster: { l: 'Clusters', t: 'ok', h: 'Clusters of ramified cells', p: 'Small satellites beside the main tumor. Together with dysplastic neurons they make ganglioglioma very likely.' },
  diffuse: { l: 'Haze', t: 'warn', h: 'Diffuse haze', p: 'The cortex is full of them. Say so in the report and compare with PXA, which also carries CD34, if the astrocytes look pleomorphic.' },
};
function Cd34Halo() {
  const [pat, setPat] = useState<Pat>('cluster'); const [load, setLoad] = useState(60); const [cut, setCut] = useState(9); const [st, setSt] = useState('cd34'); const key = `gn-halo-${pat}-${pat === 'none' ? 0 : load}`; const make = useMemo(() => cd34Make(pat, load / 100), [pat, load]);
  const n = field(key, 3, make).cells.filter((c) => c.k === RAMI).length; const reach = pat === 'none' ? 0 : 0.6 + (load / 100) * (pat === 'diffuse' ? 5 : pat === 'cluster' ? 3 : 1.8);
  const dots = useMemo(() => { const R = rng(41); const tot = pat === 'none' ? 0 : Math.round(20 + load * 0.9); return Array.from({ length: tot }, () => ({ d: 5 - Math.log(1 - R() * 0.98) * reach, y: R() })); }, [pat, load, reach]); const halo = dots.filter((p) => p.d < 24); const left = halo.filter((p) => p.d > cut).length; const X = (mm: number) => 16 + mm * 13.6; const Y = (mm: number) => 44 + 14 * Math.sin(mm / 3.2);
  return (
    <Frame id="cd34-halo" title="The halo you cannot see on H&E" sub="Bushy CD34-positive cells in the cortex next to a ganglioglioma. Choose the pattern, then move the surgeon's cut." src={['gn-agree', 'gn-sle', 'gn-pek']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope tissue={key} make={make} seed={3} stains={['cd34', 'he', 'neun']} stain={st} onStain={setSt} labels={false} title={`Cortex beside the tumor, ${PAT[pat].l.toLowerCase()}`} />
        <div className="min-w-0 space-y-3">
          <Segmented label="Pattern" value={pat} options={(Object.keys(PAT) as Pat[]).map((v) => ({ v, l: PAT[v].l }))} onChange={setPat} />
          {pat !== 'none' && <Slider label="Amount" value={load} min={10} max={100} step={10} unit="%" onChange={setLoad} />}
          <Stat label="Bushy cells in this field" value={`${n}`} tone={hsl(25)} />
          <Verdict tone={PAT[pat].t} title={PAT[pat].h}>{PAT[pat].p}</Verdict>
          <Tip>{st === 'he' ? 'On H&E the same field looks close to normal. Switch back to CD34.' : 'Now switch to H&E and try to find the same cells.'}</Tip>
        </div>
      </div>
      <div className="mt-4 border-t pt-4">
        <svg viewBox="0 0 360 142" className="h-auto w-full" role="img" aria-label="Strip of cortex from the tumor outward with the cut"><title>Strip of cortex from the tumor outward with the cut</title>
          <path d={`M${X(0)} ${Y(0)}${Array.from({ length: 24 }, (_, i) => `L${X(i + 1)} ${Y(i + 1)}`).join('')}L${X(24)} ${Y(24) + 52}${Array.from({ length: 24 }, (_, i) => `L${X(23 - i)} ${Y(23 - i) + 52}`).join('')}Z`} fill="hsl(20 30% 78%)" stroke="hsl(20 14% 50%)" />
          <ellipse cx={X(2.4)} cy={Y(2.4) + 28} rx={36} ry={28} fill={hsl(330, 50, 55)} /><text x={X(2.4)} y={Y(2.4) + 32} textAnchor="middle" fontSize={11} fontWeight={700} fill="#ffffff">tumor</text>
          {halo.map((p, i) => <circle key={i} cx={X(p.d)} cy={Y(p.d) + 5 + p.y * 42} r={2.3} fill={p.d > cut ? hsl(0, 75, 42) : hsl(25, 70, 30)} stroke={p.d > cut ? '#ffffff' : 'none'} strokeWidth={0.7} />)}
          <line x1={X(cut)} x2={X(cut)} y1={22} y2={118} stroke="hsl(var(--primary))" strokeWidth={2.5} strokeDasharray="5 3" /><text x={X(cut)} y={16} textAnchor={cut > 20 ? 'end' : 'middle'} fontSize={11} fontWeight={600} fill="currentColor">cut</text>
          {[0, 5, 10, 15, 20].map((v) => <text key={v} x={X(v)} y={136} textAnchor="middle" fontSize={10} fill="currentColor">{`${v}`}</text>)}<text x={352} y={136} textAnchor="end" fontSize={10} fill="currentColor">mm</text>
        </svg>
        <div className="mt-2 grid gap-3 sm:grid-cols-2"><Slider label="Where the surgeon cuts" value={cut} min={5} max={22} step={1} unit=" mm" onChange={setCut} /><Verdict tone={left ? 'warn' : 'ok'} title={left ? `${left} bushy cells stay behind` : halo.length ? 'No bushy cells beyond the cut' : 'No halo to remove'}>{left ? 'The MRI may still read "complete removal". Report: CD34-positive cells reach the cortical margin.' : 'Report the margin as free of CD34-positive cells in the sections examined.'}</Verdict></div>
      </div>
      <Model>The strip is a teaching model: no series fixes how many millimeters the halo reaches, and whether these cells are tumor spread or malformation is still open.</Model>
    </Frame>
  );
}

/* ───────────── 1c. epilepsy surgery ───────────── */
const ALLAGE: Record<string, number> = { hs: 61.4, scar: 46.9, inf: 50 };
function EpilepsyTumors() {
  const [who, setWho] = useState<'child' | 'adult'>('child'); const [sel, setSel] = useState('tumor'); const q = useQuiz<string>(1); const [val, setVal] = useState(20); const ask = pick(CAUSES.flatMap((c) => [{ c, g: 'child' as const }, { c, g: 'adult' as const }]), q.seed); const truth = ask.c[ask.g]; const near = Math.abs(val - truth) <= 6;
  const n = people(CAUSES.map((c) => c[who])); const c = CAUSES.find((x) => x.id === sel) ?? CAUSES[1]; const X = (v: number) => 150 + v * 4.1;
  return (
    <Frame id="epilepsy-tumors" title="100 people after epilepsy surgery" sub="What the pathologist found in 9,523 patients from 36 European centers: 2,623 children and 6,900 adults." src={['gn-epi']}>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Segmented value={who} options={[{ v: 'child', l: 'Children' }, { v: 'adult', l: 'Adults' }]} onChange={setWho} />
          <Crowd groups={CAUSES.map((x, i) => ({ count: n[i], label: x.l, hue: x.hue }))} title={`Findings in 100 ${who === 'child' ? 'children' : 'adults'} after epilepsy surgery`} />
        </div>
        <div className="min-w-0 space-y-3">
          <svg viewBox="0 0 360 214" className="h-auto w-full" role="img" aria-label="Share of each cause, children against adults"><title>Share of each cause, children against adults</title>
            {CAUSES.map((x, i) => { const y = 12 + i * 29; return <g key={x.id} onClick={() => setSel(x.id)} className="cursor-pointer" opacity={sel === x.id ? 1 : 0.6}><rect x={0} y={y - 4} width={360} height={27} fill={sel === x.id ? 'hsl(var(--muted))' : 'transparent'} rx={6} /><text x={144} y={y + 13} textAnchor="end" fontSize={10.5} fontWeight={sel === x.id ? 700 : 500} fill="currentColor">{x.l.replace('malformation of cortical development', 'cortical malformation')}</text><rect x={150} y={y} width={x.child * 4.1} height={8} rx={2} fill={hsl(x.hue)} /><rect x={150} y={y + 10} width={x.adult * 4.1} height={8} rx={2} fill={hsl(x.hue)} opacity={0.45} /><text x={X(x.child) + 3} y={y + 8} fontSize={9.5} fill="currentColor">{`${x.child}`}</text><text x={X(x.adult) + 3} y={y + 18.5} fontSize={9.5} fill="currentColor">{`${x.adult}`}</text></g>; })}
          </svg>
          <p className="text-xs text-muted-foreground">Upper bar: children. Lower, paler bar: adults. Percent.</p>
          <div className="flex flex-wrap gap-1.5">{CAUSES.map((x) => <Chip key={x.id} on={sel === x.id} onClick={() => setSel(x.id)}>{x.l}</Chip>)}</div>
          <Verdict tone="info" title={`Seizure-free one year after surgery: ${c.l}`}>{c.free ? <>{c.free[0]}% of children and {c.free[1]}% of adults.</> : <>{ALLAGE[c.id]}% of all ages; the paper gives no split by age.</>} {c.id === 'tumor' && 'Tumors gave the best result of all causes. Ganglioglioma (986 cases) and DNT (565) led this group; 82.5% and 68.1% of them sat in the temporal lobe.'}{c.id === 'hs' && 'The leading cause in adults, and only 15% in children.'}{c.id === 'mcd' && 'The leading cause in children. See the page on epilepsy tissue.'}</Verdict>
        </div>
      </div>
      <div className="mt-4 space-y-3 border-t pt-4">
        <div className="flex items-baseline justify-between gap-2 text-sm"><span className="font-medium">Estimate: of 100 {ask.g === 'child' ? 'children' : 'adults'}, how many had this finding: {ask.c.l}?</span><span className="shrink-0 text-xs text-muted-foreground" aria-live="polite">{q.ok} of {q.n} close</span></div>
        <Slider label="Your estimate" value={val} min={0} max={60} step={1} onChange={(v) => { if (!q.guess) setVal(v); }} />
        {q.guess ? <><Verdict tone={near ? 'ok' : 'warn'} title={`${truth}%. You said ${val}%.`}>{near ? 'Close enough to plan a differential with.' : val > truth ? 'Too high.' : 'Too low.'} The other age group: {ask.g === 'child' ? ask.c.adult : ask.c.child}%.</Verdict><Next onClick={() => { q.next(); setVal(20); }}>Next estimate</Next></> : <Button onClick={() => q.answer(near ? 'close' : 'off', 'close')}>Check</Button>}
      </div>
    </Frame>
  );
}

/* ───────────── 1d. the lost diagnosis ───────────── */
function AnaplasticFate() {
  const [sel, setSel] = useState(0); const r = RELABEL[sel]; let at = 0;
  return (
    <Frame id="anaplastic-fate" title="Where 54 anaplastic gangliogliomas went" sub="One retired name, tested again with DNA methylation and sequencing. Tap a block." src={['gn-rei']}>
      <svg viewBox="0 0 360 74" className="h-auto w-full" role="img" aria-label="54 tumors sorted into their new names"><title>54 tumors sorted into their new names</title>
        {RELABEL.map((x, i) => { const s = at; at += x.n; const w = (x.n / 54) * 352; return <g key={x.l} className="cursor-pointer" onClick={() => setSel(i)}><rect x={4 + (s / 54) * 352} y={i === sel ? 8 : 16} width={w - 2} height={i === sel ? 52 : 36} rx={5} fill={hsl(x.hue, 60, 30)} /><text x={4 + (s / 54) * 352 + w / 2 - 1} y={39} textAnchor="middle" fontSize={13} fontWeight={700} fill="#ffffff">{`${x.n}`}</text></g>; })}
      </svg>
      <div className="mt-2 flex flex-wrap gap-1.5">{RELABEL.map((x, i) => <Chip key={x.l} on={i === sel} onClick={() => setSel(i)}><span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: hsl(x.hue, 60, 30) }} />{x.l}</Chip>)}</div>
      <div className="mt-3"><Verdict tone="info" title={`${r.n} of 54 (${Math.round((100 * r.n) / 54)}%): ${r.l}`}>{r.why}</Verdict></div>
    </Frame>
  );
}

/* ───────────── 2a. build the element ───────────── */
function FloatingNeurons() {
  const [col, setCol] = useState(100); const [muc, setMuc] = useState(60); const [neu, setNeu] = useState(70); const [nod, setNod] = useState(false); const [flat, setFlat] = useState(false); const [seed, setSeed] = useState(1); const [found, setFound] = useState<string[]>([]); const [hit, setHit] = useState<{ x: number; y: number; ok: boolean; say: string } | null>(null);
  const key = flat ? `gn-flat-${muc}-${neu}` : `gn-el-${col}-${muc}-${neu}-${nod ? 1 : 0}`; const make = useMemo(() => (flat ? dntFlatMake({ mucin: muc / 100, neurons: neu / 100 }) : dntMake({ columns: col / 100, mucin: muc / 100, neurons: neu / 100, nodule: nod })), [flat, col, muc, neu, nod]); const total = field(key, seed, make).cells.filter((c) => c.k === FLOAT).length;
  const reset = () => { setFound([]); setHit(null); }; const ch = (f: (v: number) => void) => (v: number) => { f(v); reset(); };
  const tap = (h: Hit) => { if (!h.cell) { const inMuc = field(key, seed, make).items.some((i) => i.m === 'mucin' && Math.hypot(i.x - h.x, i.y - h.y) < i.r); setHit({ x: h.x, y: h.y, ok: false, say: inMuc ? 'Mucin. This pool is empty: try the next one.' : 'Axons and background. Look inside the pale pools.' }); return; } const ok = h.cell.k === FLOAT; setHit({ x: h.cell.x, y: h.cell.y, ok, say: ok ? 'Found. One nucleus, tidy Nissl, and free space all round. A dysplastic cell would be larger, lopsided and crowded.' : `That is a ${h.cell.k.name}. ${h.cell.k.text ?? ''}` }); if (ok) { const id = `${Math.round(h.cell.x)}-${Math.round(h.cell.y)}`; setFound((f) => (f.includes(id) ? f : [...f, id])); } };
  const c = col >= 50, m = muc >= 30, f = neu >= 30 && total > 0; const v = flat ? { t: 'warn' as const, h: 'Same tumor, wrong plane', p: 'Cut parallel to the surface, every column is a dot with a ring. Ask for a new section at right angles to the pia before you drop the diagnosis.' } : c && m && f ? { t: 'ok' as const, h: nod ? 'Specific element plus nodule: complex form' : 'The specific glioneuronal element is complete', p: nod ? 'The nodule alone could pass for oligodendroglioma or pilocytic astrocytoma. The columns beside it make it a DNT.' : 'Columns, mucin and floating neurons: simple form of DNT. No stain is needed to say it, and IDH and CD34 back it up.' } : { t: 'info' as const, h: `Not enough yet: ${[!c && 'columns', !m && 'mucin', !f && 'floating neurons'].filter(Boolean).join(', ')} missing`, p: !c ? 'Scattered round cells in cortex can be a dozen things, from edema to oligodendroglioma. On review, 53 of 96 tumors sent in as DNT lost the name, mostly for want of this pattern.' : 'The pattern is only hinted at. Look at more levels and test IDH and FGFR1.' };
  return (
    <Frame id="floating-neurons" title="Build the element, then find the floating neuron" sub="Three sliders make or break the diagnosis. Then hunt on the slide you built." src={['gn-fol', 'gn-riv']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope tissue={key} make={make} seed={seed} stains={['he', 'olig2', 'neun', 's100', 'gfap', 'pas', 'nf']} labels={false} onPick={tap} marks={hit ? [{ x: hit.x, y: hit.y, r: 15, hue: hit.ok ? 150 : 355 }] : undefined} title="Cortex you built" />
        <div className="min-w-0 space-y-3">
          {!flat && <Slider label="Columns on axon bundles" value={col} min={0} max={100} step={25} unit="%" onChange={ch(setCol)} />}
          <Slider label="Mucin between them" value={muc} min={0} max={100} step={10} unit="%" onChange={ch(setMuc)} />
          <Slider label="Neurons afloat" value={neu} min={0} max={100} step={10} unit="%" onChange={ch(setNeu)} />
          {!flat && <Toggle label="Add a glial nodule" on={nod} onChange={(x) => { setNod(x); reset(); }} />}
          <Toggle label="Cut parallel to the surface" on={flat} onChange={(x) => { setFlat(x); reset(); }} hint="a common mistake when the tissue is laid in the cassette" />
          <p className="min-h-[2.5rem] text-sm" aria-live="polite"><b>{Math.min(found.length, total)} of {total} found. </b>{hit ? hit.say : total ? 'Tap a neuron that lies alone in a mucin pool.' : 'This slide has none. Raise mucin and neurons.'}</p>
          <Verdict tone={v.t} title={v.h}>{v.p}</Verdict>
          <Next onClick={() => { setSeed((s) => s + 1); reset(); }}>New tissue</Next>
        </div>
      </div>
      <Model>Generated tissue. Cortical columns are drawn straighter than in life.</Model>
    </Frame>
  );
}

/* ───────────── 2b. DNT or oligodendroglioma ───────────── */
type Dx = 'dnt' | 'oligo' | 'gg';
const DXS: Record<Dx, { l: string; keys: string[]; segs: Seg[]; genes: string; why: string; link: string }> = {
  dnt: { l: 'DNT', keys: ['dnt', 'gn-dnt-complex'], segs: [], genes: 'IDH1/2 wild type. FGFR1 kinase domain duplication.', why: 'Columns at right angles to the surface and healthy neurons afloat in mucin. The round cells carry OLIG2, as oligodendroglioma does, so OLIG2 cannot help you here.', link: 'dnt' },
  oligo: { l: 'Oligodendroglioma', keys: ['oligo'], segs: [{ chr: '1', arm: 'p', copies: 1 }, { chr: '19', arm: 'q', copies: 1 }], genes: 'IDH1 R132H. TERT promoter mutation.', why: 'Sheets of clear cells between chicken-wire vessels, with no columns and no mucin pools. IDH mutation plus loss of both arms defines it.', link: 'oligodendroglioma' },
  gg: { l: 'Ganglioglioma', keys: ['ganglioglioma'], segs: [], genes: 'IDH1/2 wild type. BRAF V600E.', why: 'Large misshapen neurons in clusters within spindled glia, granular bodies and lymphocytes. CD34 shows bushes.', link: 'ganglioglioma' },
};
const ORDERS: { k: string; l: string; cost: number }[] = [{ k: 'idh', l: 'IDH1 R132H stain', cost: 1 }, { k: 'olig2', l: 'OLIG2 stain', cost: 1 }, { k: 'cd34', l: 'CD34 stain', cost: 1 }, { k: 'neun', l: 'NeuN stain', cost: 1 }, { k: 'genes', l: 'Gene panel', cost: 4 }, { k: 'cnv', l: 'Copy-number plot', cost: 4 }];
function DntOrOligo() {
  const q = useQuiz<Dx>(1); const d = pick<Dx>(['dnt', 'oligo', 'gg', 'dnt', 'oligo'], q.seed); const D = DXS[d]; const R = rng(q.seed * 17 + 2); const key = D.keys[Math.floor(R() * D.keys.length)]; const age = d === 'oligo' ? 30 + Math.floor(R() * 25) : d === 'dnt' ? 8 + Math.floor(R() * 22) : 7 + Math.floor(R() * 28); const site = ['temporal', 'frontal', 'parietal'][Math.floor(R() * 3)]; const yrs = d === 'oligo' ? 'for 7 months' : `since age ${Math.max(3, age - 3 - Math.floor(R() * 6))}`;
  const [got, setGot] = useState<string[]>([]); const [st, setSt] = useState('he'); const spent = ORDERS.filter((o) => got.includes(o.k)).reduce((s, o) => s + o.cost, 0); const stains = ['he', ...ORDERS.filter((o) => STAINS[o.k] && got.includes(o.k)).map((o) => o.k)];
  const order = (k: string) => { if (!got.includes(k)) setGot((g) => [...g, k]); if (STAINS[k]) setSt(k); };
  return (
    <Frame id="dnt-or-oligo" title="Round cells with halos: which one?" sub="New case every time. Order what you need, pay for what you order, then sign out." src={['gn-fol', 'gn-riv', 'gn-eano', 'gn-agree']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope tissue={key} seed={q.seed} stains={stains} stain={stains.includes(st) ? st : 'he'} onStain={setSt} labels={!!q.guess} title="Cortical tumor" />
        <div className="min-w-0 space-y-3">
          <p className="text-sm"><b>{age} years old.</b> Lesion in {site} cortex, seizures {yrs}. Little swelling on MRI.</p>
          <div><div className="mb-1 flex justify-between text-sm"><span className="font-medium">Order</span><span className="text-xs text-muted-foreground" aria-live="polite">{spent} points spent</span></div><div className="flex flex-wrap gap-1.5">{ORDERS.map((o) => <Chip key={o.k} on={got.includes(o.k)} onClick={() => order(o.k)}>{o.l} ({o.cost})</Chip>)}</div></div>
          {got.includes('genes') && <p className="rounded-xl bg-muted/60 p-2 text-sm"><b>Panel: </b>{D.genes}</p>}
          <Guess q={q} right={d} ask="Diagnosis" options={(Object.keys(DXS) as Dx[]).map((v) => ({ v, l: DXS[v].l }))} />
          {q.guess && <><Verdict tone={q.guess === d ? 'ok' : 'stop'} title={`${D.l}${q.guess === d ? `, for ${spent} points` : ''}`}>{D.why} {q.guess === d ? (spent === 0 ? 'Named on pattern alone. In practice add IDH: it costs one point and protects the patient.' : spent <= 2 ? 'Lean and safe.' : spent >= 8 ? 'Right, but one IDH stain would have carried most of the weight.' : '') : q.guess === 'oligo' ? 'Calling this oligodendroglioma could bring radiation that is not needed.' : d === 'oligo' ? 'Missing this leaves a glioma without treatment.' : ''} <Go id={D.link}>Read more</Go></Verdict><Next onClick={() => { q.next(); setGot([]); setSt('he'); }}>Next case</Next></>}
        </div>
      </div>
      {got.includes('cnv') && <div className="mt-3"><CnvPlot segs={D.segs} seed={q.seed + 4} title="Copy-number profile of this case" /><p className="text-xs text-muted-foreground">{D.segs.length ? 'One copy of 1p and one of 19q are gone, each as a whole arm.' : 'Flat. That excludes 1p/19q codeletion and leaves DNT and ganglioglioma open.'}</p></div>}
      <Model>Ages and histories are made up in the usual range. The points are a game, not prices.</Model>
    </Frame>
  );
}

/* ───────────── 3a. ventricle map ───────────── */
const SPOT: Record<Place, { l: string; x: number; y: number; tx: number; ty: number; a: 'start' | 'middle' | 'end' }> = {
  front: { l: 'Foramen of Monro', x: 138, y: 118, tx: 112, ty: 64, a: 'middle' }, atrium: { l: 'Atrium', x: 212, y: 113, tx: 250, ty: 64, a: 'middle' }, third: { l: 'Third ventricle', x: 166, y: 142, tx: 74, ty: 206, a: 'middle' }, fourth: { l: 'Fourth ventricle', x: 224, y: 190, tx: 292, ty: 246, a: 'middle' },
};
const PLACES = Object.keys(SPOT) as Place[];
function VentricleTumors() {
  const [mode, setMode] = useState<'e' | 'q'>('e'); const [pl, setPl] = useState<Place>('front'); const [age, setAge] = useState(27); const [sel, setSel] = useState('cn'); const [he, setHe] = useState(true); const q = useQuiz<string>(1);
  const R = rng(q.seed * 23 + 9); const qp = PLACES[Math.floor(R() * 4)]; const qa = [2, 6, 11, 17, 24, 31, 40, 52, 66][Math.floor(R() * 9)]; const qr = ventRank(qp, qa); const sum = qr.reduce((s, x) => s + x.s, 0); let roll = R() * sum; const right = (qr.find((x) => (roll -= x.s) <= 0) ?? qr[0])?.t; const opts = qr.slice(0, 4).map((x) => x.t); const cand = right && !opts.includes(right) ? [...opts.slice(0, 3), right] : opts;
  const quiz = mode === 'q'; const p = quiz ? qp : pl, a = quiz ? qa : age; const rank = ventRank(p, a); const top = rank.slice(0, 4); const s = top.find((x) => x.t.id === sel) ?? top[0]; const max = top[0]?.s ?? 1;
  return (
    <Frame id="ventricle-tumors" title="Tell me the place and the age" sub="Inside the ventricles, two facts narrow the list to three or four tumors before you touch the microscope." src={['gn-imb', 'gn-kre', 'gn-rgnt', 'gn-solomon', 'gn-eano']}>
      <Segmented value={mode} options={[{ v: 'e', l: 'Explore' }, { v: 'q', l: 'Mystery slide' }]} onChange={setMode} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <div className="relative"><BrainMap view="midline" marks={{ ventricle: { hue: 205, amount: 0.25 }, fourth: { hue: 205, amount: 0.25 } }} title="Brain split down the middle, face to the left" />
            <svg viewBox="0 10 360 262" className="absolute inset-0 h-full w-full" role="group" aria-label="Places in the ventricles">{PLACES.map((k) => { const o = SPOT[k], on = k === p; return <g key={k} role="button" tabIndex={quiz ? -1 : 0} aria-label={o.l} aria-pressed={on} className={quiz ? undefined : 'cursor-pointer'} onClick={() => { if (!quiz) setPl(k); }} onKeyDown={(e) => { if (!quiz && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setPl(k); } }}>
              <circle cx={o.x} cy={o.y} r={18} fill="transparent" /><circle cx={o.x} cy={o.y} r={on ? 10 : 6} fill={on ? hsl(330, 70, 50) : hsl(205, 70, 42)} stroke="#ffffff" strokeWidth={1.8} />{(on || !quiz) && <text x={o.tx} y={o.ty} textAnchor={o.a} fontSize={11.5} fontWeight={700} fill="hsl(var(--foreground))" stroke="hsl(var(--background))" strokeWidth={3.5} paintOrder="stroke">{o.l}</text>}{(on || !quiz) && <line x1={o.x} y1={o.y} x2={o.tx} y2={o.ty + (o.ty > o.y ? -12 : 4)} stroke="hsl(var(--foreground))" strokeWidth={0.8} opacity={0.6} />}</g>; })}</svg></div>
          {quiz ? <p className="text-sm"><b>{qa} years old.</b> Mass in the {SPOT[qp].l.toLowerCase()} region.</p> : <><div className="flex flex-wrap gap-1.5">{PLACES.map((k) => <Chip key={k} on={k === pl} onClick={() => setPl(k)}>{SPOT[k].l}</Chip>)}</div><Slider label="Age" value={age} min={0} max={85} step={1} unit=" years" onChange={setAge} /></>}
        </div>
        {quiz ? (right ? <div className="min-w-0 space-y-3"><Slide tissue={right.tissue} seed={q.seed} title="Mystery slide from the ventricle" />
          <Guess q={q} right={right.id} ask="What is it?" options={deal(cand, q.seed).map((t) => ({ v: t.id, l: t.l.replace(', adult place', '') }))} />
          {q.guess && <><Verdict tone={q.guess === right.id ? 'ok' : 'warn'} title={right.l}>{right.clue} <Go id={right.link}>Open the page</Go></Verdict><Next onClick={q.next}>Next patient</Next></>}</div> : <Next onClick={q.next}>Next patient</Next>) : (
          <div className="min-w-0 space-y-3">
            {top.length === 0 && <Tip>Nothing common here at this age. Move the slider.</Tip>}
            <ul className="space-y-1">{top.map((x) => <li key={x.t.id}><button type="button" aria-pressed={s?.t.id === x.t.id} onClick={() => setSel(x.t.id)} className={cn('w-full rounded-xl border px-3 py-2 text-left text-sm', s?.t.id === x.t.id ? 'border-primary bg-primary/10 font-semibold' : 'hover:bg-muted')}>{x.t.l}<span className="mt-1 block h-1.5 rounded bg-muted"><span className="block h-full rounded" style={{ width: `${Math.round(clamp(x.s / max, 0.05, 1) * 100)}%`, background: hsl(205) }} /></span></button></li>)}</ul>
            {s && <><Slide tissue={s.t.tissue} seed={2} stain={he ? 'he' : s.t.stain} title={`${s.t.l}, ${dyeOf(he ? 'he' : s.t.stain).name}`} /><div className="flex flex-wrap gap-1.5"><Chip on={he} onClick={() => setHe(true)}>H&E</Chip><Chip on={!he} onClick={() => setHe(false)}>{dyeOf(s.t.stain).name}</Chip></div><p className="text-sm" aria-live="polite">{s.t.clue} <Go id={s.t.link}>Open the page</Go></p></>}
          </div>)}
      </div>
      <Model>The bars give a teaching order, not measured frequencies. {p === 'front' && 'Choroid plexus papilloma is shown with a slide of normal plexus, which it copies.'}</Model>
    </Frame>
  );
}

/* ───────────── 3b. synaptophysin patterns ───────────── */
type Sy = 'pools' | 'cores' | 'cells' | 'back' | 'none';
const SY: Record<Sy, { l: string; t: { k: string; n: string; why: string }[] }> = {
  pools: { l: 'Pools between the cells', t: [{ k: 'neurocytoma', n: 'Central neurocytoma', why: 'The brown pools have no nuclei: they are made of the tumor’s own processes.' }, { k: 'gn-neurocytoma-hot', n: 'Central neurocytoma with more dividing cells', why: 'Same pools, fewer of them. The pattern of the stain does not change with Ki-67.' }] },
  cores: { l: 'Cores of small rings', t: [{ k: 'rgnt', n: 'Rosette-forming glioneuronal tumor', why: 'Dots in the middle of tiny rings and sleeves round vessels. The piloid half on the right stays blue.' }] },
  cells: { l: 'Tumor cells, a part spared', t: [{ k: 'pgnt', n: 'Papillary glioneuronal tumor', why: 'Cells between the papillae are brown; the glial coat of each vessel is blue. GFAP gives the reverse picture.' }, { k: 'dlgnt', n: 'Diffuse leptomeningeal glioneuronal tumor', why: 'Patchy brown cells fill the meninges over a pale cord.' }] },
  back: { l: 'Only the background felt', t: [{ k: 'gn-trapped', n: 'Astrocytoma in cortex', why: 'The brown belongs to normal cortex. Every tumor nucleus sits in a blue, unstained body. Calling this "synaptophysin positive" is the classic error.' }, { k: 'oligo', n: 'Oligodendroglioma', why: 'The halos stay clear and the felt between them is residual cortex. OLIG2 and IDH give the answer.' }] },
  none: { l: 'No color at all', t: [{ k: 'pilo', n: 'Pilocytic astrocytoma', why: 'A glial tumor that pushed the cortex aside. Before you believe a blank slide, find a positive control: a rim of normal cortex.' }] },
};
function SynDot() {
  const q = useQuiz<Sy>(1); const r = pick<Sy>(['pools', 'back', 'cores', 'cells', 'none', 'back'], q.seed); const S = SY[r]; const t = S.t[Math.floor(q.seed / 2) % S.t.length]; const [st, setSt] = useState('syn');
  return (
    <Frame id="syn-dot" title="Synaptophysin: who owns the brown?" sub="Positive means nothing until you say where. Read the stain first; H&E opens after your answer." src={['gn-li', 'gn-rg22', 'gn-pgf', 'gn-rodriguez']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope tissue={t.k} seed={q.seed} stains={q.guess ? ['syn', 'he', 'olig2', 'gfap'] : ['syn']} stain={q.guess ? st : 'syn'} onStain={setSt} labels={!!q.guess} title="Synaptophysin test slide" />
        <div className="min-w-0 space-y-3">
          <Guess q={q} right={r} ask="Where is the color?" options={(Object.keys(SY) as Sy[]).map((v) => ({ v, l: SY[v].l }))} />
          {q.guess ? <><Verdict tone={q.guess === r ? 'ok' : 'warn'} title={`${S.l}: ${t.n}`}>{t.why}</Verdict><Next onClick={() => { q.next(); setSt('syn'); }} /></> : <Tip>Zoom in and ask of each brown spot: nucleus, cell body, process, or the felt of normal brain?</Tip>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3c. Ki-67 ───────────── */
function NeurocytomaIndex() {
  const q = useQuiz<string>(1); const ki = [1, 3, 0.5, 5, 2, 7, 4][(q.seed - 1) % 7]; const key = `gn-kix-${ki}`; const make = useMemo(() => cnMake({ ki: ki / 100, islands: 0.5, mitosis: ki > 3 ? 0.002 : 0 }), [ki]); const c = count(field(key, q.seed, make), dyeOf('ki67'), ['neurocyte']); const real = index(c.p, c.n); const [val, setVal] = useState(3); const near = Math.abs(val - real) <= 1;
  const [n, setN] = useState(200); const pos = useMemo(() => { const R = rng(q.seed * 101 + n); let k = 0; for (let i = 0; i < n; i++) if (R() * 100 < ki) k++; return k; }, [q.seed, n, ki]); const est = index(pos, n); const [lo, hi] = wilson(pos, n); const labs = useMemo(() => Array.from({ length: 6 }, (_, j) => { const R = rng(q.seed * 53 + j * 7 + 1); let k = 0; for (let i = 0; i < n; i++) if (R() * 100 < ki) k++; return index(k, n); }), [q.seed, ki, n]);
  const X = (v: number) => 20 + clamp(v, 0, 12) * 27; const over = labs.filter((v) => v > 2).length; const [full, setFull] = useState(true); const [rt, setRt] = useState(false); const o = CONTROL.find((x) => x.id === `${full ? 'ctr' : 'itr'}${rt ? 'rt' : ''}`) ?? CONTROL[0];
  return (
    <Frame id="neurocytoma-index" title="How much is a Ki-67 of 2% worth?" sub="Estimate by eye, then count, then see what six laboratories would say. At the end: what does decide the outcome." src={['gn-kre', 'gn-imb', 'gn-li', 'gn-rad']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope tissue={key} make={make} seed={q.seed} stains={['ki67', 'he', 'syn']} labels={false} title="Central neurocytoma" />
        <div className="min-w-0 space-y-3">
          <div className="flex items-baseline justify-between gap-2 text-sm"><span className="font-medium">1. Your eye</span><span className="text-xs text-muted-foreground" aria-live="polite">{q.ok} of {q.n} within 1 point</span></div>
          <Slider label="Brown nuclei, percent" value={val} min={0} max={12} step={0.5} unit="%" onChange={(v) => { if (!q.guess) setVal(v); }} />
          {q.guess ? <Verdict tone={near ? 'ok' : 'warn'} title={`${c.p} of ${c.n} nuclei: ${real.toFixed(1)}%`}>{near ? 'Good eye.' : `You said ${val}%. Eyes drift because brown nuclei stand out and blue ones do not.`}</Verdict> : <Button onClick={() => q.answer(near ? 'in' : 'out', 'in')}>Count them all</Button>}
          <div className="text-sm font-medium">2. Your count</div><Slider label="Cells counted" value={n} min={100} max={2000} step={100} onChange={setN} />
          <p className="text-sm" aria-live="polite"><b>{pos} of {n}: {est.toFixed(1)}%.</b> The true index may lie from {lo.toFixed(1)} to {hi.toFixed(1)}% (95% interval).</p>
          <Next onClick={() => { q.next(); setVal(3); }}>New tumor</Next>
        </div>
      </div>
      <svg viewBox="0 0 360 150" className="mt-3 h-auto w-full" role="img" aria-label="Your count and six laboratories against the published cuts"><title>Your count and six laboratories against the published cuts</title>
        {[2, 3, 4].map((v) => <g key={v}><line x1={X(v)} x2={X(v)} y1={22} y2={122} stroke={hsl(355)} strokeDasharray="4 3" /><text x={X(v)} y={15} textAnchor="middle" fontSize={10.5} fill="currentColor">{`${v}%`}</text></g>)}<text x={X(4) + 18} y={15} fontSize={10} fill="currentColor">cuts used in papers</text>
        <line x1={X(lo)} x2={X(hi)} y1={42} y2={42} stroke={hsl(205)} strokeWidth={7} opacity={0.45} strokeLinecap="round" /><circle cx={X(est)} cy={42} r={5.5} fill={hsl(205, 75, 45)} /><text x={356} y={33} textAnchor="end" fontSize={10.5} fill="currentColor">your count</text>
        {labs.map((v, i) => <g key={i}><circle cx={X(v)} cy={66 + i * 9} r={4} fill={v > 2 ? hsl(35, 85, 48) : hsl(150, 55, 40)} /></g>)}<text x={356} y={121} textAnchor="end" fontSize={10.5} fill="currentColor">six labs</text>
        <line x1={X(0)} x2={X(12)} y1={126} y2={126} stroke="currentColor" opacity={0.5} />{[0, 2, 4, 6, 8, 10, 12].map((v) => <text key={v} x={X(v)} y={141} textAnchor="middle" fontSize={10} fill="currentColor">{`${v}`}</text>)}
      </svg>
      <p className="text-sm"><b>3. Six labs, {n} cells each:</b> {over} would call this tumor above 2%, {6 - over} would not. Near 2% it takes about {cellsNeeded(2, 1)} cells for a margin of 1 point and {cellsNeeded(2, 0.5)} for half a point. In a 2025 ring test with real slides, labs disagreed on 4 of 7 tumors.</p>
      <div className="mt-4 space-y-3 border-t pt-4">
        <div className="text-sm font-medium">4. What moves the outcome</div>
        <div className="flex flex-wrap gap-4"><Toggle label="Removed completely" on={full} onChange={setFull} /><Toggle label="Radiotherapy added" on={rt} onChange={setRt} /></div>
        <div className="grid gap-3 sm:grid-cols-2"><Crowd cols={20} groups={[{ count: o.y5, label: `of 100 with local control at 5 years`, hue: o.hue }]} title={`${o.l}: local control at 5 years`} /><Crowd cols={20} groups={[{ count: o.y10, label: `of 100 with local control at 10 years`, hue: o.hue }]} title={`${o.l}: local control at 10 years`} /></div>
        <Verdict tone={o.y10 >= 75 ? 'ok' : 'warn'} title={`${o.l}: ${o.y5}% at 5 years, ${o.y10}% at 10`}>{!full && !rt ? 'This is the group that regrows. The pathologist’s job is to say clearly that it is a neurocytoma, so that the remnant can be treated.' : full && !rt ? 'Most teams watch. Radiotherapy after complete removal raised control, at the price of late effects.' : 'Pooled typical cases from many small reports, treated over decades. Groups were not assigned at random.'}</Verdict>
      </div>
    </Frame>
  );
}

/* ───────────── 4a. three reels ───────────── */
const WHERE: Record<string, { view: 'midline' | 'side' | 'coronal'; x: number; y: number; r: number }> = { rgnt: { view: 'midline', x: 224, y: 190, r: 13 }, pgnt: { view: 'coronal', x: 222, y: 96, r: 15 }, dlgnt: { view: 'midline', x: 190, y: 250, r: 11 }, mgnt: { view: 'midline', x: 140, y: 112, r: 11 }, mvnt: { view: 'coronal', x: 268, y: 168, r: 12 }, dgonc: { view: 'side', x: 150, y: 164, r: 17 } };
type Reel = 'site' | 'look' | 'gene';
const REELS: { k: Reel; l: string }[] = [{ k: 'site', l: 'Site' }, { k: 'look', l: 'Look' }, { k: 'gene', l: 'Gene' }];
function GeneSiteLook() {
  const [seed, setSeed] = useState(1); const t = pick<Rare>(RARE, seed); const given = (['name', 'look', 'site', 'gene'] as const)[(seed - 1) % 4]; const start = (s: number): Record<Reel, number> => { const R = rng(s * 7 + 1); return { site: Math.floor(R() * 6), look: Math.floor(R() * 6), gene: Math.floor(R() * 6) }; }; const [at, setAt] = useState(start(1)); const [done, setDone] = useState(false); const [sc, setSc] = useState([0, 0]);
  const idx = (k: Reel) => (given === k ? RARE.indexOf(t) : at[k]); const open = REELS.filter((r) => r.k !== given); const right = (k: Reel) => RARE[idx(k)].id === t.id; const ok = open.filter((r) => right(r.k)).length; const turn = (k: Reel, d: number) => { if (!done) setAt((o) => ({ ...o, [k]: (o[k] + d + 6) % 6 })); };
  const face = (k: Reel) => { const r = RARE[idx(k)]; const w = WHERE[r.id]; return k === 'site' ? <><BrainMap view={w.view} lesions={[{ x: w.x, y: w.y, r: w.r, kind: 'tumor' }]} title={`Site: ${r.site}`} /><p className="text-sm font-medium">{r.site}</p></> : k === 'look' ? <><Slide tissue={r.tissue} seed={2} view={{ x: 150, y: 90, w: 420 }} title="Look of the tumor" bar={false} /><p className="text-sm font-medium">{r.look}</p></> : <div className="flex min-h-[7rem] items-center justify-center rounded-lg bg-muted/60 p-3 text-center text-base font-bold">{r.gene}</div>; };
  const next = () => { setSeed((s) => s + 1); setAt(start(seed + 1)); setDone(false); };
  return (
    <Frame id="gene-site-look" title="Three reels: site, look, gene" sub="Each rare tumor is one triplet. You get one clue and set the other reels to match." src={['gn-luc', 'gn-hou', 'gn-deng', 'gn-solomon', 'gn-mvnt', 'gn-dgonc']}>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2"><p className="text-sm">{given === 'name' ? <>Build the triplet of: <b>{t.l}</b></> : <>Your clue is the <b>{given}</b>. Set the other two reels.</>}</p><span className="text-xs text-muted-foreground" aria-live="polite">{sc[0]} of {sc[1]} reels right</span></div>
      <div className="grid gap-3 sm:grid-cols-3">{REELS.map(({ k, l }) => { const fixed = given === k; const good = right(k); return (
        <div key={k} className={cn('min-w-0 space-y-2 rounded-xl border p-2', fixed && 'border-primary bg-primary/5', done && !fixed && (good ? 'border-emerald-500 ring-2 ring-emerald-500' : 'border-rose-500 ring-2 ring-rose-500'))}>
          <div className="flex items-center justify-between text-sm font-semibold"><span>{l}{fixed ? ' (clue)' : done ? (good ? ': right' : ': wrong') : ''}</span>{!fixed && <span className="flex gap-1"><button type="button" disabled={done} aria-label={`${l}: previous`} onClick={() => turn(k, -1)} className="rounded-lg border p-1.5 hover:bg-muted disabled:opacity-40"><ChevronUp className="h-4 w-4" /></button><button type="button" disabled={done} aria-label={`${l}: next`} onClick={() => turn(k, 1)} className="rounded-lg border p-1.5 hover:bg-muted disabled:opacity-40"><ChevronDown className="h-4 w-4" /></button></span>}</div>
          {face(k)}{done && !fixed && !good && <p className="text-xs text-muted-foreground">You set {RARE[idx(k)].short}. Here it is: {t[k]}.</p>}
        </div>); })}</div>
      <div className="mt-3 space-y-3">{done ? <><Verdict tone={ok === open.length ? 'ok' : 'warn'} title={`${t.l} (${t.short})`}>{t.site}. {t.look}. {t.gene}. Who: {t.who}. CNS WHO grade: {t.grade}.</Verdict><Next onClick={next}>Next tumor</Next></> : <Button onClick={() => { setDone(true); setSc(([a, b]) => [a + ok, b + open.length]); }}>Lock the reels</Button>}</div>
    </Frame>
  );
}

/* ───────────── 4b. RGNT has two parts ───────────── */
type Two = 'rose' | 'pseudo' | 'pilo';
function RgntTwoParts() {
  const [share, setShare] = useState(55); const [x0, setX0] = useState(480); const [st, setSt] = useState('he'); const [seed, setSeed] = useState(1); const [hunt, setHunt] = useState<Two[]>([]); const [say, setSay] = useState('Tap the low-power slide: find a small ring, a vessel with a sleeve, and the piloid part.'); const key = `gn-two-${share}`; const make = useMemo(() => rgntMake(share / 100), [share]); const border = (720 * share) / 100; const s = coreShare(x0, 180, border);
  const tap = (h: Hit) => { const near = field(key, seed, make).pins.filter((p) => Math.hypot(p.x - h.x, p.y - h.y) < p.r + 8).sort((a, b) => a.r - b.r)[0]; const ring = h.cell?.k.name === 'neurocyte of a rosette'; const k: Two | null = near?.label.startsWith('Perivascular') ? 'pseudo' : near?.label === 'Neurocytic rosette' ? 'rose' : h.x > border + 26 ? 'pilo' : null; if (!k) { setSay(ring ? 'A neurocyte. Go for the ring it belongs to, and hit its center.' : 'Loose neurocytic field. Look for a pink dot with a ring of nuclei.'); if (ring && h.cell) { const c = h.cell; const items = field(key, seed, make).cells.filter((q) => q !== c && Math.hypot(q.x - c.x, q.y - c.y) < 24).length; if (items >= 5) { setHunt((o) => (o.includes('rose') ? o : [...o, 'rose'])); setSay('Found: small round nuclei in a ring around a pink core. No lumen.'); } } return; } setHunt((o) => (o.includes(k) ? o : [...o, k])); setSay(k === 'pseudo' ? 'Found: a vessel in the middle, then a sleeve of processes, then nuclei.' : k === 'rose' ? 'Found: a neurocytic rosette. The core stains for synaptophysin.' : 'Found: the piloid part, with Rosenthal fibers and granular bodies.'); };
  const v = s < 0.12 ? { t: 'stop' as const, h: 'This core reads: pilocytic astrocytoma', p: 'A perfect picture and a wrong name. In a young adult with a midline tumor, cut deeper, stain synaptophysin, and test FGFR1 with PIK3CA.' } : s > 0.88 ? { t: 'warn' as const, h: 'This core reads: neurocytic tumor', p: 'Rosettes without the glial half. Central neurocytoma lives in the lateral ventricle, so the site argues for RGNT. The gene pair settles it.' } : { t: 'ok' as const, h: 'Both parts in one core: RGNT', p: 'Rings on one side, piloid cells on the other. Add FGFR1 and PIK3CA or PIK3R1 and sign out grade 1.' };
  return (
    <Frame id="rgnt-two-parts" title="One needle, two halves" sub="Move the needle over a rosette-forming glioneuronal tumor and read only what the core shows." src={['gn-luc', 'gn-rg22', 'gn-rgnt']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <div className="relative"><Slide tissue={key} make={make} seed={seed} stain={st} onPick={tap} title={`Whole tumor at low power, ${dyeOf(st).name}`} /><svg viewBox="0 0 720 540" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true"><rect x={x0} y={2} width={180} height={536} fill="none" stroke="#0b57d0" strokeWidth={6} rx={10} /><path d={`M0 0H${x0}V540H0ZM${x0 + 180} 0H720V540H${x0 + 180}Z`} fill="#ffffff" opacity={0.28} /></svg></div>
          <Slider label="Needle position" value={x0} min={0} max={540} step={20} unit=" µm" onChange={setX0} />
          <Slider label="Neurocytic share of the tumor" value={share} min={20} max={80} step={5} unit="%" onChange={(x) => { setShare(x); setHunt([]); }} />
          <div className="flex flex-wrap gap-1.5">{['he', 'syn', 'gfap', 'olig2'].map((k) => <Chip key={k} on={k === st} onClick={() => setSt(k)}>{STAINS[k].name}</Chip>)}</div>
        </div>
        <div className="min-w-0 space-y-3">
          <Slide tissue={key} make={make} seed={seed} stain={st} view={{ x: x0, y: 200, w: 180 }} title={`What the needle sees, ${dyeOf(st).name}`} />
          <p className="text-xs text-muted-foreground">The core at high power. {Math.round(s * 100)}% of its width lies in the neurocytic part.</p>
          <Verdict tone={v.t} title={v.h}>{v.p}</Verdict>
          <p className="text-sm" aria-live="polite"><b>{hunt.length} of 3 found. </b>{say}</p>
          <Next onClick={() => { setSeed((q) => q + 1); setHunt([]); }}>New tumor</Next>
        </div>
      </div>
      <Model>Generated slide. Real borders are less tidy, and the glial part is often the larger one.</Model>
    </Frame>
  );
}

/* ───────────── 4c. clusters and bubbles ───────────── */
type Cl = 'dgonc' | 'mvnt' | 'oligo' | 'dlgnt';
const CL: Record<Cl, { l: string; k: string; segs: Seg[]; who: string; why: string; plot: string; link: string }> = {
  dgonc: { l: 'DGONC', k: 'gn-dgonc', segs: [{ chr: '14', copies: 1 }], who: 'A 9-year-old with a temporal lobe mass', why: 'Clear cells, and here and there a tight heap of nuclei. NeuN, synaptophysin and OLIG2 all positive, GFAP negative: no other tumor of this look does that.', plot: 'One copy of chromosome 14 is gone. It was lost in 97% of 31 tumors.', link: 'rare-glioneuronal' },
  mvnt: { l: 'MVNT', k: 'mvnt', segs: [], who: 'A 46-year-old with a small bubbly area on MRI, unchanged for years', why: 'Nodules full of holes under near-normal cortex. OLIG2 is positive and NeuN is not. MAP2K1 is the usual gene.', plot: 'Flat. The change is a small mutation that this plot cannot show.', link: 'rare-glioneuronal' },
  oligo: { l: 'Oligodendroglioma', k: 'oligo', segs: [{ chr: '1', arm: 'p', copies: 1 }, { chr: '19', arm: 'q', copies: 1 }], who: 'A 41-year-old with a frontal lobe mass', why: 'Clear cells in an even sheet with branching vessels. No heaps, and the cells are negative for NeuN. IDH1 R132H is positive.', plot: 'Whole arms 1p and 19q are down together.', link: 'oligodendroglioma' },
  dlgnt: { l: 'DLGNT', k: 'dlgnt', segs: [{ chr: '1', arm: 'p', copies: 1 }, { chr: '7', from: 136.5, to: 141, copies: 3 }], who: 'A 5-year-old with hydrocephalus and bright meninges', why: 'The clear cells lie in the subarachnoid space, over the cord and not in it.', plot: '1p is down, 19q is kept, and a narrow step up at 7q34 marks KIAA1549::BRAF.', link: 'rare-glioneuronal' },
};
function NuclearClusters() {
  const q = useQuiz<Cl>(1); const r = pick<Cl>(['dgonc', 'mvnt', 'oligo', 'dgonc', 'dlgnt'], q.seed); const C = CL[r]; const [who, setWho] = useState(false); const [st, setSt] = useState('he'); const [say, setSay] = useState('Tap any cell to ask what it is.');
  return (
    <Frame id="nuclear-clusters" title="Heaps, holes or halos" sub="Four tumors with pale round cells. Find the heap of nuclei or the hole, then name the tumor." src={['gn-dgonc', 'gn-mvnt', 'gn-rodriguez', 'gn-eano']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope tissue={C.k} seed={q.seed} stains={['he', 'neun', 'olig2', 'syn', 'gfap', 'idh']} stain={st} onStain={setSt} labels={!!q.guess} onPick={(h) => setSay(h.cell ? `${h.cell.k.name === 'nucleus in a cluster' ? 'A heap of nuclei. ' : h.cell.k.name === 'vacuolated neuronal cell' ? 'A cell with a hole in it. ' : ''}${q.guess || !h.cell.k.text ? h.cell.k.name : 'Compare its neighbors, then switch the stain to NeuN.'}` : h.pin && q.guess ? h.pin.text : 'Background between the cells.')} title="Unknown tumor with round cells" />
        <div className="min-w-0 space-y-3">
          {who ? <p className="text-sm"><b>Story:</b> {C.who}.</p> : <Button variant="outline" onClick={() => setWho(true)}>Show the patient (a hint)</Button>}
          <p className="min-h-[2.5rem] text-sm" aria-live="polite">{say}</p>
          <Guess q={q} right={r} ask="Name it" options={(Object.keys(CL) as Cl[]).map((v) => ({ v, l: CL[v].l }))} />
          {q.guess ? <><Verdict tone={q.guess === r ? 'ok' : 'warn'} title={`${C.l}. ${C.who}.`}>{C.why} <Go id={C.link}>Read more</Go></Verdict><Next onClick={() => { q.next(); setWho(false); setSt('he'); setSay('Tap any cell to ask what it is.'); }} /></> : <Tip>NeuN is the quickest stain here. Medium power shows the heaps best.</Tip>}
        </div>
      </div>
      {q.guess && <div className="mt-3"><CnvPlot segs={C.segs} seed={q.seed + 2} title={`Copy-number profile, ${C.l}`} /><p className="text-sm">{C.plot}</p></div>}
    </Frame>
  );
}

export const TOOLS_GN: Record<string, () => ReactElement> = {
  'ganglion-check': () => <GanglionCheck />,
  'cd34-halo': () => <Cd34Halo />,
  'epilepsy-tumors': () => <EpilepsyTumors />,
  'anaplastic-fate': () => <AnaplasticFate />,
  'floating-neurons': () => <FloatingNeurons />,
  'dnt-or-oligo': () => <DntOrOligo />,
  'ventricle-tumors': () => <VentricleTumors />,
  'syn-dot': () => <SynDot />,
  'neurocytoma-index': () => <NeurocytomaIndex />,
  'gene-site-look': () => <GeneSiteLook />,
  'rgnt-two-parts': () => <RgntTwoParts />,
  'nuclear-clusters': () => <NuclearClusters />,
};
