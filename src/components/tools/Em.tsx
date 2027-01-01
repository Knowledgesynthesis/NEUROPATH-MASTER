/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { BrainMap, type Lesion } from '@/components/micro/BrainMap';
import { CnvPlot } from '@/components/micro/CnvPlot';
import { Scope } from '@/components/micro/Scope';
import { Slide, type Hit } from '@/components/micro/Slide';
import { focal, type Seg } from '@/lib/cnv';
import { pathOf } from '@/lib/plot';
import { rng } from '@/lib/skin';
import { cn, hsl } from '@/lib/utils';
import { field, type Tissue } from '@/micro';
import { STAINS } from '@/micro/stains';
import type { Build, Cell, Kind } from '@/micro/tissue';
import { TUMOR } from '@/micro/recipes/core';
import { G34, SHH, WNT, germinoma, nodular, pinealTumor, rhabdoidField } from '@/micro/recipes/em';
import { Frame, Stat } from './Frame';
import {
  CUT, GCT, GCT_IHC, LIN28A, PNET, PNET_TESTS, ageCurve, deal, iniCase, ladder, oldHigh, pinealRank, pnetLeft, risk, secreting,
  type Gct, type Group, type IniRead, type RiskIn, type Rule,
} from '@/lib/clinical/em';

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
const Next = ({ onClick, children = 'Next case' }: { onClick: () => void; children?: ReactNode }) => <Button variant="outline" onClick={onClick}><Shuffle className="h-4 w-4" /> {children}</Button>;
const Rows = ({ rows }: { rows: [string, string][] }) => <dl className="space-y-1 text-sm">{rows.map(([a, b]) => <div key={a} className="flex justify-between gap-3 border-b border-dashed pb-1"><dt className="shrink-0 text-muted-foreground">{a}</dt><dd className="text-right font-medium">{b}</dd></div>)}</dl>;
const Cap = ({ children }: { children: ReactNode }) => <p className="mt-1 text-center text-xs text-muted-foreground">{children}</p>;
/** Small still pictures with a caption under each. */
function Pair({ items, cols = 2 }: { cols?: 2 | 3 | 4; items: { k: string; tissue: string; make?: Tissue['make']; seed?: number; stain: string; w?: number; x?: number; y?: number; cap: string }[] }) {
  return <div className={cn('grid gap-2', cols === 4 ? 'grid-cols-2 sm:grid-cols-4' : cols === 3 ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2')}>{items.map((i) => <figure key={i.k} className="min-w-0"><Slide tissue={i.tissue} make={i.make} seed={i.seed ?? 1} stain={i.stain} view={{ x: i.x ?? 200, y: i.y ?? 150, w: i.w ?? 180 }} title={`${i.cap}: ${STAINS[i.stain]?.name ?? i.stain}`} /><Cap>{i.cap}</Cap></figure>)}</div>;
}
const P4: { v: string; l: string }[] = [{ v: 'bcat', l: 'Beta-catenin' }, { v: 'yap1', l: 'YAP1' }, { v: 'gab1', l: 'GAB1' }, { v: 'otx2', l: 'OTX2' }];

/* ───────────── medulloblastoma ───────────── */
const G: Record<Group, { l: string; hue: number; tissue: string; site: string; les: Lesion[]; segs: Seg[]; genes: string[]; cnv: string; os: number; ihc: string[]; rows: [string, string][]; say: string }> = {
  wnt: { l: 'WNT', hue: 205, tissue: 'medullo-wnt', site: 'Midline, filling the fourth ventricle and touching the dorsal brainstem.', les: [{ x: 219, y: 190, r: 17, kind: 'tumor', hue: 205 }], segs: [{ chr: '6', copies: 1 }], genes: [], cnv: 'One copy of chromosome 6 is lost: 48 of 49 childhood-type WNT tumors, but only 6 of 21 in the older WNT subtype.', os: 100, ihc: ['in the nuclei', 'positive', 'negative', 'positive'], rows: [['Share', 'about 10%'], ['Age', 'median about 11 years'], ['Histology', 'classic in 94%'], ['Genes', 'CTNNB1, or germline APC'], ['Spread at diagnosis', 'uncommon']], say: 'The one group where nearly every child survives. Trials are testing less treatment; their results were still pending in the 2025 review.' },
  shh: { l: 'SHH', hue: 355, tissue: 'medullo-desmo', site: 'Often in a cerebellar hemisphere, off the midline. Infants: also the vermis.', les: [{ x: 262, y: 190, r: 18, kind: 'tumor', hue: 355 }], segs: [{ chr: '9', arm: 'q', copies: 1 }, { chr: '10', arm: 'q', copies: 1 }], genes: ['PTCH1'], cnv: '9q with PTCH1 is lost in 42 of 65 childhood SHH (alpha) tumors, 10q in 29 of 65.', os: 53.6, ihc: ['cell body only', 'positive', 'positive', 'negative'], rows: [['Share', 'about 30%'], ['Age', 'two peaks: infants and adults'], ['Histology', 'desmoplastic/nodular, classic, anaplastic'], ['Genes', 'PTCH1, SUFU, SMO; TP53 in 21%'], ['Spread at diagnosis', '33% in infant beta, 9% in infant gamma']], say: 'Always report TP53. Mutant TP53 puts the tumor in its own WHO type and in the very high risk group, and it points to Li-Fraumeni syndrome.' },
  g3: { l: 'Group 3', hue: 45, tissue: 'medullo-lca', site: 'Midline, filling the fourth ventricle.', les: [{ x: 221, y: 194, r: 18, kind: 'tumor', hue: 45 }], segs: [{ chr: '17', arm: 'p', copies: 1 }, { chr: '17', arm: 'q', copies: 3 }, { chr: '8', arm: 'q', copies: 3 }, focal('MYC', 30)], genes: ['MYC'], cnv: 'MYC amplification (a spike on 8q) and isochromosome 17q (short arm lost, long arm gained).', os: 73.7, ihc: ['cell body only', 'negative', 'negative', 'positive'], rows: [['Share', 'about 25%'], ['Age', 'infants and children, rare over 18 years'], ['Histology', 'classic or large cell/anaplastic'], ['Genes', 'MYC, GFI1, GFI1B'], ['Spread at diagnosis', '43 of 108 (40%)']], say: 'Carboplatin during radiation helped this group only: 5-year event-free survival 73.2% against 53.7% in ACNS0332.' },
  g4: { l: 'Group 4', hue: 140, tissue: 'em-group34', site: 'Midline, filling the fourth ventricle.', les: [{ x: 221, y: 194, r: 18, kind: 'tumor', hue: 140 }], segs: [{ chr: '17', arm: 'p', copies: 1 }, { chr: '17', arm: 'q', copies: 3 }, { chr: '8', arm: 'p', copies: 1 }, { chr: '7', arm: 'q', copies: 3 }], genes: [], cnv: 'Isochromosome 17q in 158 of 326 (48%); 8p loss and 7q gain are frequent.', os: 76.9, ihc: ['cell body only', 'negative', 'negative', 'positive'], rows: [['Share', 'about 35%, the largest group'], ['Age', 'children, medians 7 to 10 years by subtype'], ['Histology', 'mostly classic'], ['Genes', 'PRDM6, KDM6A, MYCN, CDK6'], ['Spread at diagnosis', '101 of 255 (40%)']], say: 'Loss of a whole chromosome 11 or gain of a whole chromosome 17 without spread means low risk.' },
};
const AGES = Array.from({ length: 81 }, (_, i) => i / 2);
function MedulloGroups() {
  const [g, setG] = useState<Group>('wnt'); const [st, setSt] = useState('he'); const d = G[g];
  return (
    <Frame id="medullo-groups" title="Four groups, one slide at a time" sub="Switch the group. The slide restains, and age, site, chromosomes and survival change with it. Slides and age curves are drawn models." src={['em-ellison', 'em-cavalli', 'em-hov', 'em-0332']}>
      <Segmented label="Molecular group" value={g} onChange={setG} options={(Object.keys(G) as Group[]).map((v) => ({ v, l: G[v].l }))} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <Scope tissue={d.tissue} stains={['he', 'bcat', 'yap1', 'gab1', 'otx2']} stain={st} onStain={setSt} title={`Medulloblastoma, ${d.l}`} start={{ x: 170, y: 130, w: 380 }} />
          <div className="mt-2 grid grid-cols-4 gap-1.5">{P4.map((p, i) => <button key={p.v} type="button" aria-pressed={st === p.v} onClick={() => setSt(p.v)} className={cn('min-w-0 rounded-lg border p-1 text-center transition', st === p.v ? 'border-primary bg-primary/10' : 'hover:bg-muted')}><Slide tissue={d.tissue} stain={p.v} view={{ x: 230, y: 170, w: 90 }} bar={false} title={`${d.l}, ${p.l}`} /><span className="mt-1 block text-[11px] font-medium leading-tight">{p.l}</span><span className="block text-[11px] leading-tight text-muted-foreground">{d.ihc[i]}</span></button>)}</div>
        </div>
        <div className="min-w-0 space-y-3">
          <Plot h={150} x={[0, 40]} y={[0, 1.25]} xTicks={[0, 3, 10, 18, 30, 40]} xLabel="age in years" title="When each group appears" pad={{ l: 14, r: 12, t: 16, b: 34 }}>{(sx, sy) => <g>{(Object.keys(G) as Group[]).filter((k) => k !== g).map((k) => <path key={k} d={pathOf(AGES.map((a) => [a, ageCurve(k, a)]), sx, sy)} fill="none" stroke={hsl(G[k].hue)} strokeOpacity={0.35} strokeWidth={1.5} />)}<path d={`${pathOf(AGES.map((a) => [a, ageCurve(g, a)]), sx, sy)}L${sx(40)} ${sy(0)}L${sx(0)} ${sy(0)}Z`} fill={hsl(d.hue)} fillOpacity={0.25} stroke={hsl(d.hue)} strokeWidth={2.5} /><text x={sx(40)} y={13} textAnchor="end" fontSize={11} fontWeight={700} fill="currentColor">{d.l}</text></g>}</Plot>
          <div className="grid grid-cols-2 items-center gap-2"><BrainMap view="midline" lesions={d.les} title={`Typical site of ${d.l} medulloblastoma`} /><p className="text-xs text-muted-foreground">{d.site}</p></div>
          <div><CnvPlot segs={d.segs} seed={4} genes={d.genes} title={`Copy-number plot, ${d.l}`} /><Cap>{d.cnv}</Cap></div>
        </div>
      </div>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <Rows rows={d.rows} />
        <div>
          <svg viewBox="0 0 360 104" className="h-auto w-full" role="img" aria-label="Five-year overall survival by group in high-risk children"><title>Five-year overall survival by group in high-risk children</title>{(Object.keys(G) as Group[]).map((k, i) => <g key={k} opacity={k === g ? 1 : 0.45}><text x={4} y={17 + i * 25} fontSize={11.5} fill="currentColor" fontWeight={k === g ? 700 : 400}>{G[k].l}</text><rect x={62} y={5 + i * 25} width={250} height={16} rx={4} className="fill-muted" /><rect x={62} y={5 + i * 25} width={G[k].os * 2.5} height={16} rx={4} fill={hsl(G[k].hue, 65, 48)} /><text x={318} y={17 + i * 25} fontSize={11.5} fill="currentColor">{`${G[k].os}%`}</text></g>)}</svg>
          <Cap>Alive at 5 years in ACNS0332: 261 children aged 3 to 21 whose disease was high risk at the start.</Cap>
        </div>
      </div>
      <div className="mt-3"><Verdict tone={g === 'wnt' ? 'ok' : g === 'g3' ? 'stop' : 'warn'} title={g === 'g3' || g === 'g4' ? `${d.l}: the stains only say "not WNT, not SHH"` : `${d.l}: the stains name it`}>{g === 'g3' || g === 'g4' ? 'Groups 3 and 4 look the same with these antibodies. Methylation or expression profiling splits them. Without it, report "non-WNT/non-SHH" and give MYC and MYCN. ' : ''}{d.say}</Verdict></div>
    </Frame>
  );
}

type IhcKind = 'wnt' | 'wntpatch' | 'shh' | 'island' | 'non' | 'scatter';
const IHC: Record<IhcKind, { right: 'wnt' | 'shh' | 'non'; why: string }> = {
  wnt: { right: 'wnt', why: 'Beta-catenin fills most nuclei, YAP1 is positive, GAB1 is negative. Confirm with CTNNB1 sequencing or chromosome 6.' },
  wntpatch: { right: 'wnt', why: 'Nuclear beta-catenin is patchy but sits in whole groups of cells. Widespread YAP1 without GAB1 supports WNT. Sequence CTNNB1 before you call it.' },
  shh: { right: 'shh', why: 'GAB1 in the cell body belongs to SHH alone. YAP1 goes with it. Next: TP53, because it splits the WHO type.' },
  island: { right: 'shh', why: 'You are looking at a pale island. GAB1 and YAP1 fade inside islands. Read the dark tissue between them, where both are strong.' },
  non: { right: 'non', why: 'YAP1 and GAB1 are both negative and beta-catenin stays in the cell body. Only vessels and stroma may show YAP1. Next: MYC and MYCN, then methylation for Group 3 or 4.' },
  scatter: { right: 'non', why: 'A few single nuclei with beta-catenin do not make a WNT tumor. YAP1 is negative, and a WNT tumor would be YAP1 positive.' },
};
const sheet = (k: Kind) => (b: Build) => { b.tex('neuropil', 1, 8, 0.5, 0.35); for (let i = 0; i < 9; i++) { const x = 30 + b.R() * 660, y = 30 + b.R() * 480; if (b.free(x, y, 28)) b.rosette(x, y, 'homer', k); } for (let i = 0; i < 4; i++) b.cap(b.walk(b.R() * 720, -10, 1.3, 15, 42, 0.45), 2.6); b.cells(k, 170, { gap: 0.98 }); };
const IHC_MAKE: Record<IhcKind, Tissue['make']> = { wnt: sheet(WNT), wntpatch: sheet({ ...WNT, marks: { ...WNT.marks, bcat: ['nuc', 0.42] } }), shh: sheet(SHH), island: (b) => nodular(b, 0.4), non: sheet(G34), scatter: sheet({ ...G34, marks: { ...G34.marks, bcat: ['nuc', 0.03] } }) };
function IhcFour() {
  const q = useQuiz<'wnt' | 'shh' | 'non'>(); const k = deal<IhcKind>(q.seed, ['wnt', 'shh', 'non', 'island', 'scatter', 'wntpatch']); const t = `em-ihc-${k}`; const s = 30 + q.seed; const c = IHC[k]; const f = field(t, s, IHC_MAKE[k]); const pin = k === 'island' ? f.pins[0] : undefined; const x = pin ? Math.min(530, Math.max(10, pin.x - 90)) : 220, y = pin ? Math.min(400, Math.max(5, pin.y - 50)) : 160;
  return (
    <Frame id="ihc-four" title="Name the group from four stains" sub="Read beta-catenin by place, not by color: cell body is normal, nucleus is not." src={['em-ellison', 'em-iccr']}>
      <Pair cols={4} items={P4.map((p) => ({ k: p.v, tissue: t, make: IHC_MAKE[k], seed: s, stain: p.v, x, y, cap: p.l }))} />
      <div className="mt-3 grid gap-3 sm:grid-cols-[150px_1fr]"><figure className="min-w-0"><Slide tissue={t} make={IHC_MAKE[k]} seed={s} stain="he" view={{ x: 0, y: 0, w: 720 }} marks={[{ x: x + 90, y: y + 67, r: 84, hue: 210 }]} title="H&E, low power" bar={false} /><Cap>H&amp;E; the ring is the stained field</Cap></figure>
        <div className="space-y-3"><Guess q={q} right={c.right} ask="Which group?" options={[{ v: 'wnt', l: 'WNT-activated' }, { v: 'shh', l: 'SHH-activated' }, { v: 'non', l: 'Non-WNT/non-SHH' }]} />{q.guess && <><Verdict tone={q.guess === c.right ? 'ok' : 'stop'} title={q.guess === c.right ? 'Right' : `It is ${c.right === 'wnt' ? 'WNT' : c.right === 'shh' ? 'SHH' : 'non-WNT/non-SHH'}`}>{c.why}</Verdict><Next onClick={q.next} /></>}</div></div>
    </Frame>
  );
}

function NoduleSlider() {
  const [v, setV] = useState(30); const [st, setSt] = useState('he'); const make = useMemo(() => (b: Build) => nodular(b, v / 100, v === 0 ? TUMOR.medullo : SHH), [v]); const kind = v === 0 ? 0 : v < 60 ? 1 : 2;
  const T = [['Classic', 'Reticulin stays at the vessels. Classic histology occurs in every molecular group.'], ['Desmoplastic/nodular', 'You need both: pale islands without reticulin AND reticulin-rich tumor between them. In the 235-tumor series every one of these was SHH.'], ['With extensive nodularity', 'Islands fuse into large lobes full of neuropil, and the dark tissue shrinks to strands. This is a tumor of infants. Almost all in the 763-tumor series fell into the infant SHH subtype gamma.']][kind];
  return (
    <Frame id="nodule-slider" title="From classic to extensive nodularity" sub="Grow the islands and check the reticulin. Diagnosis rests on the pattern, not on a percentage: the slider is a teaching model." src={['em-ellison', 'em-cavalli', 'em-sjyc']}>
      <Presets items={[{ l: 'Classic', v: 0 }, { l: 'Nodular', v: 30 }, { l: 'Extensive', v: 75 }]} onPick={setV} />
      <div className="grid gap-4 md:grid-cols-2">
        <Scope tissue={`em-nod-${v}`} make={make} stains={['he', 'retic', 'gab1', 'neun', 'ki67']} stain={st} onStain={setSt} title={`Medulloblastoma, islands ${v}%`} />
        <div className="space-y-3">
          <Slider label="Share of the field taken by pale islands" value={v} min={0} max={75} step={15} unit="%" onChange={setV} />
          <Verdict tone={kind === 2 ? 'ok' : 'info'} title={T[0]}>{T[1]}</Verdict>
          <Rows rows={[['Inside an island', 'round cells, neuropil, NeuN, low Ki-67'], ['Between islands', 'dark cells, reticulin, GAB1, high Ki-67'], ['Trap', 'islands without reticulin between them are not desmoplasia']]} />
          <p className="text-sm text-muted-foreground">Why it matters in a baby: in SJYC07, treated without whole-brain radiation, 5-year progression-free survival was 75.4% in one infant SHH subtype and 27.8% in the other. Ask for methylation subtyping.</p>
        </div>
      </div>
    </Frame>
  );
}

const R0: RiskIn = { group: 'g4', met: false, tp53: false, mycn: false, myc: false, residual: 0.5, lca: false, chr: false };
const LV: { r: string; lo: number; hi: number; hue: number; l: string }[] = [{ r: 'low', lo: 90, hi: 100, hue: 150, l: 'low: over 90%' }, { r: 'standard', lo: 75, hi: 90, hue: 90, l: 'standard: 75 to 90%' }, { r: 'high', lo: 50, hi: 75, hue: 35, l: 'high: 50 to 75%' }, { r: 'very high', lo: 0, hi: 50, hue: 355, l: 'very high: under 50%' }];
function RiskSorter() {
  const [q, setQ] = useState<RiskIn>(R0); const [n, setN] = useState(1); const set = (x: Partial<RiskIn>) => setQ((o) => ({ ...o, ...x })); const r = risk(q); const old = oldHigh(q); const hot = LV.find((l) => l.r === r.risk);
  const go = (group: RiskIn['group']) => set({ group, tp53: group === 'shh' && q.tp53, mycn: group === 'shh' && q.mycn, myc: group === 'g3' && q.myc, chr: group === 'g4' && q.chr });
  const roll = () => { const R = rng(n * 77 + 5); R(); const group = deal(n, ['g3', 'g4', 'shh', 'wnt', 'g4', 'shh'] as const); setN(n + 1); setQ({ group, met: R() < (group === 'wnt' ? 0.05 : 0.4), tp53: group === 'shh' && R() < 0.35, mycn: group === 'shh' && R() < 0.25, myc: group === 'g3' && R() < 0.3, residual: R() < 0.25 ? 2 : 0.5, lca: R() < 0.25, chr: group === 'g4' && R() < 0.4 }); };
  return (
    <Frame id="risk-sorter" title="Sort the risk, then see which rule fired" sub="Children aged 3 to 17. Left: what the scan and the microscope gave for decades. Right: what the 2015 consensus did once the group was known." src={['em-risk', 'em-thomp', 'em-0332', 'em-sj03']}>
      <Presets items={[{ l: 'Group 3, spread', v: { ...R0, group: 'g3', met: true } }, { l: 'SHH, TP53 mutant', v: { ...R0, group: 'shh', tp53: true, lca: true } }, { l: 'Group 4, lost chr 11', v: { ...R0, chr: true } }, { l: 'WNT, 2 cm² left', v: { ...R0, group: 'wnt', residual: 2 } }]} onPick={(v) => setQ(v as RiskIn)} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Segmented label="Group" value={q.group} onChange={go} options={[{ v: 'wnt', l: 'WNT' }, { v: 'shh', l: 'SHH' }, { v: 'g3', l: 'Group 3' }, { v: 'g4', l: 'Group 4' }]} />
          <Toggle label="Metastasis on MRI or in CSF" on={q.met} onChange={(met) => set({ met })} />
          <Slider label="Tumor left after surgery" value={q.residual} min={0} max={4} step={0.5} unit=" cm²" onChange={(residual) => set({ residual })} hint="1.5 cm² is the cut between near total and subtotal" />
          <Toggle label="Large cell or diffusely anaplastic" on={q.lca} onChange={(lca) => set({ lca })} />
          {q.group === 'shh' && <><Toggle label="TP53 mutation" on={q.tp53} onChange={(tp53) => set({ tp53 })} /><Toggle label="MYCN amplification" on={q.mycn} onChange={(mycn) => set({ mycn })} /></>}
          {q.group === 'g3' && <Toggle label="MYC amplification" on={q.myc} onChange={(myc) => set({ myc })} />}
          {q.group === 'g4' && <Toggle label="Whole chromosome 11 lost or 17 gained" on={q.chr} onChange={(chr) => set({ chr })} />}
          <Next onClick={roll}>Deal a child</Next>
        </div>
        <div className="space-y-3">
          <svg viewBox="0 0 360 190" className="h-auto w-full" role="img" aria-label={`Risk group: ${r.risk}`}><title>{`Risk group: ${r.risk}`}</title>
            {LV.map((l) => { const y = 10 + (100 - l.hi) * 1.7, h = (l.hi - l.lo) * 1.7; const on = hot?.r === l.r; return <g key={l.r} opacity={on ? 1 : hot ? 0.35 : 0.6}><rect x={34} y={y} width={on ? 210 : 150} height={Math.max(1, h - 2)} rx={4} fill={hsl(l.hue, 65, 46)} fillOpacity={on ? 0.95 : 0.5} /><text x={on ? 250 : 190} y={y + h / 2 + 4} fontSize={11} fontWeight={on ? 700 : 400} fill="currentColor">{l.r === 'very high' && on ? 'under 50%' : on ? l.l.split(': ')[1] : l.l}</text></g>; })}
            {[0, 50, 75, 90, 100].map((v) => <text key={v} x={28} y={14 + (100 - v) * 1.7} fontSize={10} textAnchor="end" fill="currentColor">{v}</text>)}<text x={34} y={188} fontSize={10} fill="currentColor">expected survival, percent</text>
          </svg>
          <Verdict tone={r.risk === 'low' ? 'ok' : r.risk === 'very high' ? 'stop' : r.risk === 'high' ? 'warn' : 'info'} title={r.risk === 'open' ? 'The consensus left this one open' : `2015 consensus: ${r.risk} risk`}>{r.why}</Verdict>
          <Verdict tone="info" title={`Older trial rule: ${old ? 'high risk' : 'average risk'}`}>{[q.met && 'metastasis', q.residual >= 1.5 && '1.5 cm² or more left', q.lca && 'anaplasia'].filter(Boolean).join(', ') || 'No metastasis, little residual, no anaplasia'}. {q.residual >= 1.5 ? 'In 787 patients, 1.5 cm² or more raised the hazard of progression 1.45 times, with no clear effect on survival. A second operation that risks harm is hard to justify for that alone.' : 'In SJMB03 5-year progression-free survival was 83.2% with average and 58.7% with high risk.'}</Verdict>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── AT/RT ───────────── */
const INI_L: { v: IniRead; l: string }[] = [{ v: 'lost', l: 'Lost in tumor' }, { v: 'kept', l: 'Kept' }, { v: 'mosaic', l: 'Mosaic' }, { v: 'failed', l: 'Stain failed: repeat' }];
const INI_W: Record<IniRead, string> = {
  lost: 'Vessels and lymphocytes are brown, every tumor nucleus is blue. That is true loss of SMARCB1. In a young child with this histology: AT/RT. Send blood for germline SMARCB1, found in 35 of 100 children with rhabdoid tumors.',
  kept: 'Tumor nuclei are as brown as the vessels. SMARCB1 is working. If rhabdoid cells are present, stain BRG1 (SMARCA4) next: fewer than 5% of AT/RT lose that one instead.',
  mosaic: 'Brown and blue nuclei mix within one tumor. This is a schwannoma pattern: 93% of tumors in familial schwannomatosis, 83% in NF2-related disease, 5% of solitary ones. It is not AT/RT.',
  failed: 'The vessels are blue too. Without a working internal control the slide says nothing about the tumor. Repeat the stain or read a better fixed area.',
};
const iniMake = (read: IniRead, rhab: number): Tissue['make'] => (b) => rhabdoidField(b, rhab, read, read === 'kept' ? TUMOR.medullo : read === 'mosaic' ? { ...TUMOR.schwann, marks: { ...TUMOR.schwann.marks } } : undefined);
function IniReadTool() {
  const q = useQuiz<IniRead>(); const c = useMemo(() => iniCase(q.seed), [q.seed]); const rhab = c.read === 'mosaic' ? 0 : c.rhab; const make = useMemo(() => iniMake(c.read, rhab), [c.read, rhab]); const key = `em-ini-${c.read}-${rhab.toFixed(2)}`; const v = field(key, c.seed, make); const ves = v.cells.filter((k) => k.k.name === 'endothelial cell' && k.x > 120 && k.x < 600 && k.y > 90 && k.y < 450)[0]; const x = ves ? Math.min(460, Math.max(0, ves.x - 130)) : 180, y = ves ? Math.min(345, Math.max(0, ves.y - 98)) : 130;
  return (
    <Frame id="ini1-read" title="Read INI1: control first, tumor second" sub="Brown nucleus = protein present. Find a vessel before you look at the tumor. Endless generated fields." src={['em-eaton', 'em-ho', 'em-mosaic']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <figure className="min-w-0"><Slide tissue={key} make={make} seed={c.seed} stain="ini1" view={{ x, y, w: 260 }} marks={q.guess && ves ? [{ x: ves.x, y: ves.y, r: 10, hue: 210, label: 'control' }] : undefined} title="INI1 stain" /><Cap>INI1 (SMARCB1)</Cap></figure>
        <figure className="min-w-0"><Slide tissue={key} make={make} seed={c.seed} stain="he" view={{ x, y, w: 260 }} title="Same field, H&E" /><Cap>Same field, H&amp;E</Cap></figure>
      </div>
      <div className="mt-3 space-y-3"><Guess q={q} right={c.read} ask="How does the stain read?" options={INI_L} />{q.guess && <><Verdict tone={q.guess === c.read ? 'ok' : 'stop'} title={q.guess === c.read ? 'Right' : `It reads: ${INI_L.find((o) => o.v === c.read)?.l.toLowerCase()}`}>{INI_W[c.read]}</Verdict><Next onClick={q.next}>Next slide</Next></>}</div>
    </Frame>
  );
}

type Ix = 'lost' | 'mosaic' | 'reduced' | 'kept';
const IX: { v: Ix; l: string; hue: number }[] = [{ v: 'lost', l: 'Lost', hue: 355 }, { v: 'mosaic', l: 'Mosaic', hue: 35 }, { v: 'reduced', l: 'Weak, not gone', hue: 265 }, { v: 'kept', l: 'Kept', hue: 150 }];
const WHO: { n: string; r: Ix; why: string }[] = [
  { n: 'AT/RT, SMARCB1 type', r: 'lost', why: 'The defining loss. All tumor nuclei, both the rhabdoid and the small blue ones.' },
  { n: 'AT/RT, SMARCA4 type', r: 'kept', why: 'INI1 stays. BRG1 is the protein that is missing. Fewer than 5% of AT/RT.' },
  { n: 'Cribriform neuroepithelial tumor', r: 'lost', why: 'Ribbons and small lumens near a ventricle, no rhabdoid cells, tyrosinase positive. Mean survival 125 months against 53 in the matching AT/RT group.' },
  { n: 'Desmoplastic myxoid tumor of the pineal region', r: 'lost', why: 'Spindle cells in collagen and mucin, ages 15 to 61, Ki-67 about 3%.' },
  { n: 'Medulloblastoma', r: 'kept', why: 'Kept in every molecular group. That is why INI1 goes on every small blue cell tumor of a young child.' },
  { n: 'ETMR', r: 'kept', why: 'INI1 kept, LIN28A strong everywhere. AT/RT can show LIN28A too (6 of 50), but only in spots.' },
  { n: 'Schwannoma in familial schwannomatosis', r: 'mosaic', why: 'Brown and blue nuclei mixed in 93% (14 of 15).' },
  { n: 'Solitary schwannoma', r: 'kept', why: 'Kept in 95% (36 of 38).' },
  { n: 'Epithelioid sarcoma', r: 'lost', why: 'Lost in most. Keratin-positive large cells in a young adult: the other body tumor to know.' },
  { n: 'Poorly differentiated chordoma', r: 'lost', why: 'Lost in most. Skull base of a child, brachyury positive.' },
  { n: 'Synovial sarcoma', r: 'reduced', why: 'Weak but not gone in about 70%. Compare each nucleus with a vessel nucleus.' },
];
function WhoLoses() {
  const [i, setI] = useState(0); const [ans, setAns] = useState<Record<string, Ix>>({}); const list = useMemo(() => { const R = rng(41); return [...WHO].map((w) => [R(), w] as const).sort((a, b) => a[0] - b[0]).map((w) => w[1]); }, []); const c = list[i]; const a = ans[c.n]; const ok = Object.entries(ans).filter(([n, v]) => WHO.find((w) => w.n === n)?.r === v).length; const done = Object.keys(ans).length;
  const demo: Record<Ix, Tissue['make']> = { lost: iniMake('lost', 0.4), kept: iniMake('kept', 0), mosaic: iniMake('mosaic', 0), reduced: (b) => rhabdoidField(b, 0, 'kept', { ...TUMOR.schwann, marks: { ...TUMOR.schwann.marks, ini1: ['nuc', 1, 0.25] } }) };
  return (
    <Frame id="who-loses-ini1" title="Who loses INI1?" sub="Predict the stain for each tumor. The board fills as you go." src={['em-crinet', 'em-dmt', 'em-mosaic', 'em-sarc', 'em-has11', 'em-lin']}>
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_220px]">
        <div className="min-w-0 space-y-3">
          <div className="text-xs text-muted-foreground" aria-live="polite">{`Tumor ${i + 1} of ${list.length}. ${ok} of ${done} right.`}</div><div className="text-lg font-semibold">{c.n}</div>
          <div className="flex flex-wrap gap-1.5">{IX.map((x) => <Chip key={x.v} on={a === x.v} disabled={!!a} tone={a ? (x.v === c.r ? 'right' : a === x.v ? 'wrong' : undefined) : undefined} onClick={() => setAns((o) => ({ ...o, [c.n]: x.v }))}>{x.l}</Chip>)}</div>
          {a && <Verdict tone={a === c.r ? 'ok' : 'stop'} title={`INI1: ${IX.find((x) => x.v === c.r)?.l.toLowerCase()}`}>{c.why}</Verdict>}
          <div className="flex flex-wrap gap-2"><Button variant="outline" disabled={!a} onClick={() => setI((o) => (o + 1) % list.length)}>Next tumor</Button>{done > 0 && <Button variant="outline" onClick={() => { setAns({}); setI(0); }}>Start over</Button>}</div>
        </div>
        <figure className="min-w-0"><Slide tissue={`em-who-${a ? c.r : 'none'}`} make={a ? demo[c.r] : iniMake('failed', 0.4)} seed={6} stain={a ? 'ini1' : 'he'} view={{ x: 210, y: 150, w: 180 }} title={a ? `INI1 pattern: ${c.r}` : 'H&E before the stain'} /><Cap>{a ? 'The pattern (model field)' : 'Answer to see the stain'}</Cap></figure>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">{IX.map((x) => <div key={x.v} className="min-w-0 rounded-xl border p-2"><div className="flex items-center gap-1.5 text-xs font-semibold"><span className="h-2.5 w-2.5 rounded-full" style={{ background: hsl(x.hue) }} />{x.l}</div><ul className="mt-1 space-y-1 text-xs text-muted-foreground">{WHO.filter((w) => ans[w.n] && w.r === x.v).map((w) => <li key={w.n}>{w.n}</li>)}{!WHO.some((w) => ans[w.n] && w.r === x.v) && <li>empty</li>}</ul></div>)}</div>
    </Frame>
  );
}

function RhabdoidHunt() {
  const [seed, setSeed] = useState(1); const [hits, setHits] = useState<Cell[]>([]); const [msg, setMsg] = useState<{ t: string; ok: boolean } | null>(null); const [miss, setMiss] = useState(0); const [show, setShow] = useState(false); const share = 0.06 + ((seed * 7) % 5) * 0.03; const key = `em-hunt-${share.toFixed(2)}`; const make = useMemo(() => (b: Build) => rhabdoidField(b, share), [share]); const s = 60 + seed; const fd = field(key, s, make);
  const all = fd.cells.filter((c) => c.k.name === 'rhabdoid cell' && c.x > 10 && c.x < 710 && c.y > 10 && c.y < 530); const far = (c: Cell, x: number, y: number) => Math.hypot(c.x - x, c.y - y); const mid = all.slice().sort((a, b) => far(a, 360, 270) - far(b, 360, 270))[0]; const x = mid ? Math.min(460, Math.max(0, mid.x - 130)) : 200, y = mid ? Math.min(345, Math.max(0, mid.y - 98)) : 150; const inV = all.filter((c) => c.x > x + 6 && c.x < x + 254 && c.y > y + 6 && c.y < y + 189); const goal = Math.min(6, inV.length); const won = hits.length >= goal;
  const tap = (h: Hit) => { if (won) return; const c = h.cell; if (!c) { setMsg({ t: 'No cell there.', ok: false }); return; } if (c.k.name === 'rhabdoid cell') { if (!hits.includes(c)) setHits((o) => [...o, c]); setMsg({ t: 'Rhabdoid: nucleus pushed aside, big nucleolus, pink round body.', ok: true }); } else { setMiss((m) => m + 1); setMsg({ t: c.k.name === 'pale vacuolated tumor cell' ? 'A vacuolated tumor cell: same open nucleus, but the body is clear, not pink.' : c.k.name === 'small primitive tumor cell' ? 'A small primitive cell. It is tumor too, but on its own it looks like medulloblastoma.' : `That is a ${c.k.name}.`, ok: false }); } };
  return (
    <Frame id="rhabdoid-hunt" title="Hunt the rhabdoid cells" sub="Tap the rhabdoid cells. In the first 52 children, 13% of tumors were all rhabdoid, 77% only in part, and 70% had fields that look like any small blue cell tumor." src={['em-rorke', 'em-eaton']}>
      <div className="grid gap-4 md:grid-cols-2">
        <Slide tissue={key} make={make} seed={s} stain={show ? 'ini1' : 'he'} view={{ x, y, w: 260 }} onPick={tap} marks={[...hits.map((c) => ({ x: c.x, y: c.y, r: 12, hue: 150 })), ...(won ? inV.filter((c) => !hits.includes(c)).map((c) => ({ x: c.x, y: c.y, r: 12, hue: 210 })) : [])]} title="Tumor of a 14-month-old child" />
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2"><Stat label="Found" value={`${hits.length} of ${goal}`} /><Stat label="Wrong taps" value={miss} /><Stat label="In this field" value={won ? inV.length : 'hidden'} /></div>
          <div aria-live="polite" className={cn('min-h-[3.5rem] rounded-xl border p-3 text-sm', msg?.ok && 'border-emerald-500/50 bg-emerald-500/10')}>{msg?.t ?? 'Look for a cell whose nucleus sits at the edge of a pink ball.'}</div>
          <Toggle label="Show INI1 on the same field" hint="Small and rhabdoid tumor cells lose it together" on={show} onChange={setShow} />
          {won && <Verdict tone="ok" title="Enough to ask for INI1, and INI1 decides">A biopsy can miss the rhabdoid part. So INI1 goes on every embryonal tumor of a young child, with or without these cells.</Verdict>}
          <Next onClick={() => { setSeed((o) => o + 1); setHits([]); setMsg(null); setShow(false); }}>New field</Next>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── ETMR, FOXR2, BCOR ───────────── */
const FAM = { embryonal: 300, glioma: 205, other: 35, none: 220 } as const;
const PIC: Record<string, [string, string]> = { etmr: ['etmr', 'lin28a'], foxr2: ['foxr2', 'olig2'], atrt: ['atrt', 'ini1'], bcor: ['bcor', 'bcor'], hgg: ['gbm', 'gfap'], hgm: ['gbm', 'ki67'], mb: ['em-group34', 'otx2'], pin: ['pineoblastoma', 'syn'] };
function PnetUnpacked() {
  const [done, setDone] = useState<string[]>(['lin']); const [sel, setSel] = useState('etmr'); const left = pnetLeft(done); const n = left.reduce((s, p) => s + p.n, 0); const s = PNET.find((p) => p.id === sel) ?? PNET[0]; const pic = PIC[s.id]; const named = (id: string) => !left.some((p) => p.id === id);
  let y0 = 14, y1 = 8; const k = 0.78; const bars = PNET.map((p) => { const a = y0, b = y1; y0 += p.n * k; y1 += Math.max(18, p.n * k) + 4; return { p, a, b, h: p.n * k, H: Math.max(18, p.n * k) }; }); const Ht = y1 + 4;
  return (
    <Frame id="pnet-unpacked" title="One name, a dozen tumors" sub="323 tumors outside the cerebellum were signed out as CNS-PNET. Order the tests and watch the pile come apart. Rebuilt from the published counts." src={['em-sturm']}>
      <div className="mb-3 flex flex-wrap gap-1.5">{PNET_TESTS.map((t) => <Chip key={t.id} on={done.includes(t.id)} onClick={() => { setDone((o) => (o.includes(t.id) ? o.filter((v) => v !== t.id) : [...o, t.id])); setSel(t.hits[0]); }}>{t.l}</Chip>)}<button type="button" className="rounded-xl px-2.5 py-1.5 text-xs text-primary hover:underline" onClick={() => setDone(done.length === PNET_TESTS.length ? [] : PNET_TESTS.map((t) => t.id))}>{done.length === PNET_TESTS.length ? 'Clear' : 'Order all'}</button></div>
      <div className="grid gap-4 md:grid-cols-2">
        <svg viewBox={`0 0 360 ${Ht.toFixed(0)}`} className="h-auto w-full" role="group" aria-label={`${n} of 323 tumors still unnamed`}>
          <title>{`${n} of 323 tumors still unnamed`}</title>
          <rect x={6} y={14} width={34} height={323 * k} rx={4} className="fill-muted" stroke="currentColor" strokeOpacity={0.3} /><text x={27} y={14 + 161 * k} fontSize={12} fontWeight={700} textAnchor="middle" fill="currentColor" transform={`rotate(-90 27 ${(14 + 161 * k).toFixed(1)})`}>CNS-PNET, 323</text>
          {bars.map(({ p, a, b, h, H }) => { const on = named(p.id); const c = on ? hsl(FAM[p.fam], 62, 52) : 'hsl(220 8% 60%)'; return <g key={p.id} role="button" tabIndex={0} aria-label={`${p.name}, ${p.n}`} className="cursor-pointer" onClick={() => setSel(p.id)} onKeyDown={(e) => { if (e.key === 'Enter') setSel(p.id); }}><path d={`M40 ${a.toFixed(1)}C100 ${a.toFixed(1)} 90 ${b.toFixed(1)} 142 ${b.toFixed(1)}V${(b + H).toFixed(1)}C90 ${(b + H).toFixed(1)} 100 ${(a + h).toFixed(1)} 40 ${(a + h).toFixed(1)}Z`} fill={c} fillOpacity={on ? 0.5 : 0.2} /><rect x={142} y={b} width={10} height={H} rx={2} fill={c} stroke={sel === p.id ? 'currentColor' : 'none'} strokeWidth={2} /><text x={158} y={b + H / 2 + 4} fontSize={11} fontWeight={sel === p.id ? 700 : 400} fill="currentColor">{on || p.id === 'nos' ? p.name : 'not named yet'}</text><text x={354} y={b + H / 2 + 4} fontSize={11} textAnchor="end" fill="currentColor">{p.n}</text></g>; })}
        </svg>
        <div className="min-w-0 space-y-3">
          <div className="grid grid-cols-2 gap-2"><Stat label="Named" value={`${323 - n} of 323`} tone="hsl(150 60% 40%)" /><Stat label="Still without a name" value={n} /></div>
          <div className="rounded-xl border p-3"><div className="font-semibold">{named(s.id) || s.id === 'nos' ? s.name : 'Unknown small blue cell tumor'}</div><p className="text-sm text-muted-foreground">{named(s.id) || s.id === 'nos' ? s.clue : 'Order a test that could name this band.'}</p></div>
          {pic && named(s.id) && <Pair items={[{ k: 'a', tissue: pic[0], stain: 'he', cap: 'H&E' }, { k: 'b', tissue: pic[0], stain: pic[1], cap: STAINS[pic[1]].name }]} />}
          <Verdict tone={n === 53 ? 'ok' : 'info'} title={n === 53 ? 'Only 53 remain' : 'The lesson'}>{n === 53 ? 'These are the ones WHO 2021 lets you call CNS embryonal tumor, NOS or NEC. In 270 of 323 the slide held a tumor with its own name, its own treatment and its own outcome.' : 'PNET was a look, not a disease. 196 of 323 (61%) were tumors already known, 77 (24%) belonged to four new types.'}</Verdict>
        </div>
      </div>
    </Frame>
  );
}

type Cx = 'amp' | 'gain' | 'flat' | 'foxr2' | 'i17';
const CX: Record<Cx, { segs: Seg[]; l: string; why: string }> = {
  amp: { segs: [focal('C19MC', 40), { chr: '2', copies: 3 }], l: 'ETMR', why: 'A narrow, high spike at 19q13.42: the microRNA cluster C19MC is amplified. It was found in 36 of 37 ETMR and in no other tumor of that series.' },
  gain: { segs: [{ chr: '19', copies: 3 }, { chr: '7', copies: 3 }, { chr: '10', copies: 1 }], l: 'Not ETMR: whole chromosome 19 gain', why: 'All of chromosome 19 sits one step up. That is one extra copy, not amplification. With 7 gained and 10 lost, think glioblastoma.' },
  flat: { segs: [{ chr: '2', copies: 3 }], l: 'C19MC silent: if the slide says ETMR, test DICER1', why: 'No spike. About 9% of ETMR lack the C19MC change. Many of those carry a germline DICER1 mutation, so the blood test matters for the family.' },
  foxr2: { segs: [{ chr: '1', arm: 'q', copies: 3 }, { chr: '16', arm: 'q', copies: 1 }], l: 'CNS neuroblastoma, FOXR2', why: 'Gain of the long arm of chromosome 1 was present in 43 of 44, loss of 16q in half.' },
  i17: { segs: [{ chr: '17', arm: 'p', copies: 1 }, { chr: '17', arm: 'q', copies: 3 }], l: 'Medulloblastoma, Group 3 or 4', why: 'Short arm of 17 down, long arm up: isochromosome 17q. Look for the cerebellar tumor.' },
};
function C19Peak() {
  const q = useQuiz<Cx>(); const k = deal<Cx>(q.seed, ['amp', 'flat', 'gain', 'foxr2', 'i17', 'amp']); const [near, setNear] = useState(false); const [pur, setPur] = useState(75); const c = CX[k];
  return (
    <Frame id="c19mc-peak" title="Find the spike on chromosome 19" sub="Each plot is a new simulated small blue cell tumor of a child. Look at the whole genome, then zoom to chromosome 19." src={['em-lin', 'em-khan', 'em-lambo', 'em-sturm']}>
      <div className="grid gap-4 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="min-w-0"><CnvPlot segs={c.segs} purity={pur / 100} seed={q.seed + 10} genes={near ? ['C19MC'] : []} focus={near ? '19' : undefined} lines={!!q.guess} title={near ? 'Chromosome 19' : 'Whole genome'} />
          <div className="mt-2 grid gap-3 sm:grid-cols-2"><Toggle label="Zoom to chromosome 19" on={near} onChange={setNear} /><Slider label="Tumor cells in the sample" value={pur} min={15} max={95} step={5} unit="%" onChange={setPur} /></div></div>
        <div className="space-y-3"><Guess q={q} right={k} ask="What does the plot say?" options={(['amp', 'gain', 'flat', 'foxr2', 'i17'] as Cx[]).map((v) => ({ v, l: CX[v].l }))} />{q.guess ? <><Verdict tone={q.guess === k ? 'ok' : 'stop'} title={c.l}>{c.why}</Verdict><Next onClick={() => { q.next(); setNear(false); }}>Next tumor</Next></> : <p className="text-sm text-muted-foreground">A spike that stays clear at 20% tumor is amplification. A single extra copy sinks into the noise.</p>}</div>
      </div>
    </Frame>
  );
}

const LN: { t: string; stain: string; w: number; x: number; y: number; r: 'diffuse' | 'focal' | 'none'; l: string; why: string }[] = [
  { t: 'etmr', stain: 'lin28a', w: 260, x: 120, y: 90, r: 'diffuse', l: 'ETMR', why: '37 of 37: strong in the cell body, strongest in the rosettes.' },
  { t: 'atrt', stain: 'lin28a', w: 260, x: 60, y: 190, r: 'focal', l: 'AT/RT', why: '6 of 50, and then only small groups of cells. INI1 settles it.' },
  { t: 'em-group34', stain: 'lin28a', w: 260, x: 200, y: 130, r: 'none', l: 'Medulloblastoma', why: '0 of 334.' },
  { t: 'gbm', stain: 'lin28a', w: 260, x: 330, y: 220, r: 'none', l: 'Glioblastoma of a child', why: '0 of 131.' },
  { t: 'foxr2', stain: 'lin28a', w: 260, x: 200, y: 130, r: 'none', l: 'CNS neuroblastoma, FOXR2', why: 'Negative. OLIG2 and synaptophysin are the pair to order. The 41 tumors then called CNS-PNET were all negative.' },
  { t: 'germinoma', stain: 'lin28a', w: 260, x: 200, y: 130, r: 'diffuse', l: 'Germinoma', why: 'Diffusely positive, as are embryonal carcinoma and yolk sac tumor. Site, age and OCT3/4 separate them from ETMR.' },
];
const LR = { diffuse: 'Diffuse', focal: 'In spots', none: 'Negative' } as const;
function LinCheck() {
  const [ans, setAns] = useState<Record<string, keyof typeof LR>>({}); const ok = LN.filter((x) => ans[x.t] === x.r).length; const n = Object.keys(ans).length;
  return (
    <Frame id="lin28a-check" title="LIN28A: diffuse, spotty or nothing?" sub="Six tumors on H&E. Call the LIN28A stain before you see it." src={['em-lin']}>
      <p className="mb-2 text-xs text-muted-foreground" aria-live="polite">{`${ok} of ${n} right`}</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{LN.map((x) => { const a = ans[x.t]; return <div key={x.t} className="min-w-0"><Slide tissue={x.t} stain={a ? x.stain : 'he'} view={{ x: x.x, y: x.y, w: x.w }} bar={false} title={`${x.l}, ${a ? 'LIN28A' : 'H&E'}`} /><div className="mt-1 text-xs font-semibold">{x.l}</div>{a ? <p className="text-xs" aria-live="polite"><span className={cn('font-semibold', a === x.r ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300')}>{a === x.r ? 'Right. ' : `No: ${LR[x.r].toLowerCase()}. `}</span>{x.why}</p> : <div className="mt-1 flex flex-wrap gap-1">{(Object.keys(LR) as (keyof typeof LR)[]).map((r) => <button key={r} type="button" aria-label={`${x.l}: ${LR[r]}`} className="rounded-lg border px-1.5 py-1 text-xs hover:bg-muted" onClick={() => setAns((o) => ({ ...o, [x.t]: r }))}>{LR[r]}</button>)}</div>}</div>; })}</div>
      {n === LN.length && <div className="mt-3 space-y-2">
        <svg viewBox="0 0 360 142" className="h-auto w-full" role="img" aria-label="Share of tumors with any LIN28A staining"><title>Share of tumors with any LIN28A staining</title>{LIN28A.map(([l, p, t], i) => <g key={l}><text x={4} y={17 + i * 23} fontSize={11} fill="currentColor">{l}</text><rect x={140} y={6 + i * 23} width={150} height={14} rx={3} className="fill-muted" /><rect x={140} y={6 + i * 23} width={Math.max(0, (p / t) * 150)} height={14} rx={3} fill={hsl(300, 60, 50)} /><text x={298} y={17 + i * 23} fontSize={11} fill="currentColor">{`${p} of ${t}`}</text></g>)}</svg>
        <Verdict tone="info" title="How to use it">Strong, diffuse LIN28A plus multilayered rosettes: order C19MC by FISH or a copy-number array. Positive without the amplicon: DICER1. Spotty: INI1 first.</Verdict><Button variant="outline" onClick={() => setAns({})}>Start over</Button></div>}
    </Frame>
  );
}

/* ───────────── pineal ───────────── */
function PinealLadder() {
  const [v, setV] = useState(0); const [st, setSt] = useState('he'); const d = ladder(v); const make = useMemo(() => (b: Build) => pinealTumor(b, v), [v]); const pos = d.nf >= 20; const name = ['', 'Pineocytoma, grade 1', 'PPTID, lower grade (2)', 'PPTID, higher grade (3)', 'Pineoblastoma, grade 4'][d.grade];
  const X = (m: number) => 62 + Math.min(12, m) * 23; const dotY = pos ? 52 : 112;
  return (
    <Frame id="pineal-ladder" title="Climb from pineocytoma to pineoblastoma" sub="Slide up: cells crowd, rosettes vanish, mitoses rise, neurofilament fades. A model built on the cuts of Jouvet (66 tumors) and published Ki-67 ranges." src={['em-jouvet', 'em-pinrev', 'em-pptid', 'em-who']}>
      <Presets items={[{ l: 'Pineocytoma', v: 0 }, { l: 'PPTID, 4 mitoses', v: 1.2 }, { l: 'PPTID, 8 mitoses', v: 2.2 }, { l: 'Pineoblastoma', v: 3 }]} onPick={setV} />
      <div className="grid gap-4 md:grid-cols-2">
        <Scope tissue={`em-pin-${v.toFixed(1)}`} make={make} stains={['he', 'nf', 'syn', 'ki67']} stain={st} onStain={setSt} title={name} />
        <div className="min-w-0 space-y-3">
          <Slider label="Aggressiveness" value={v} min={0} max={3} step={0.2} onChange={(x) => setV(Math.round(x * 10) / 10)} />
          <div className="grid grid-cols-3 gap-2"><Stat label="Mitoses per 10 fields" value={d.mit} /><Stat label="Ki-67" value={`${d.ki}%`} /><Stat label="Cells with neurofilament" value={`${d.nf}%`} /></div>
          <svg viewBox="0 0 360 168" className="h-auto w-full" role="img" aria-label={`Grading map: ${name}`}><title>{`Grading map: ${name}`}</title>
            <rect x={62} y={24} width={X(6) - 62} height={56} fill={hsl(90, 55, 50, 0.35)} /><rect x={X(6)} y={24} width={X(12) - X(6)} height={56} fill={hsl(25, 75, 52, 0.4)} /><rect x={62} y={84} width={X(12) - 62} height={56} fill={hsl(25, 75, 52, 0.4)} />
            <text x={70} y={40} fontSize={11} fontWeight={700} fill="currentColor">lower grade (2)</text><text x={X(6) + 8} y={40} fontSize={11} fontWeight={700} fill="currentColor">higher grade (3)</text><text x={70} y={100} fontSize={11} fontWeight={700} fill="currentColor">higher grade (3)</text>
            <text x={4} y={50} fontSize={10.5} fill="currentColor">NF kept</text><text x={4} y={114} fontSize={10.5} fill="currentColor">NF lost</text>{[0, 3, 6, 9, 12].map((m) => <text key={m} x={X(m)} y={153} fontSize={10} textAnchor="middle" fill="currentColor">{m === 12 ? '12+' : m}</text>)}<text x={200} y={166} fontSize={10} textAnchor="middle" fill="currentColor">mitoses in 10 high-power fields</text>
            <circle cx={X(d.mit)} cy={dotY + 12} r={8} fill={d.grade === 4 ? hsl(355, 70, 50) : d.grade === 1 ? hsl(210, 70, 50) : hsl(265, 70, 55)} stroke="hsl(var(--background))" strokeWidth={2} />
          </svg>
          <Verdict tone={d.grade === 1 ? 'ok' : d.grade === 2 ? 'info' : d.grade === 3 ? 'warn' : 'stop'} title={name}>{[
            '', 'Wide uneven rosettes, no mitoses, neurofilament everywhere. Before you sign: is this the normal gland or a cyst wall?',
            'Fewer than 6 mitoses AND neurofilament kept. In the series that used this split, 74% were alive at 5 years.',
            `${d.mit >= 6 ? 'Six mitoses or more' : 'Neurofilament is gone, even with few mitoses'}: higher grade. 39% alive at 5 years in the same series.`,
            'The map no longer applies: it is for PPTID only. Here the primitive small blue cells decide. Now find the molecular group: DICER1, DROSHA, MYC or RB1.'][d.grade]}</Verdict>
          <p className="text-xs text-muted-foreground">WHO 2021 accepts grade 2 or 3 for PPTID but says firm grading criteria are still to be defined. Write the count, the field area and the stain, not only the grade.</p>
        </div>
      </div>
    </Frame>
  );
}

const PINN: Record<string, { l: string; hue: number; test: string }> = { cyst: { l: 'Pineal cyst', hue: 205, test: 'No biopsy. MRI follow-up only if symptoms or a solid part.' }, germinoma: { l: 'Germinoma', hue: 190, test: 'AFP and hCG in blood and CSF, then biopsy with OCT3/4.' }, pineoblastoma: { l: 'Pineoblastoma', hue: 355, test: 'INI1 kept, synaptophysin, then RB1, DICER1, MYC.' }, teratoma: { l: 'Teratoma', hue: 35, test: 'Markers normal or a little raised. Look for fat on MRI.' }, atrt: { l: 'AT/RT', hue: 325, test: 'INI1 lost.' }, pptid: { l: 'PPTID', hue: 265, test: 'Count mitoses, neurofilament, KBTBD4.' }, pineocytoma: { l: 'Pineocytoma', hue: 225, test: 'Large rosettes, no mitoses.' }, ptpr: { l: 'Papillary tumor', hue: 300, test: 'Keratin positive, loss of chromosome 10.' }, metastasis: { l: 'Metastasis', hue: 20, test: 'TTF-1, CK7, GATA3 and the chest scan.' } };
function PinealOdds() {
  const [age, setAge] = useState(14); const [sex, setSex] = useState<'m' | 'f'>('m'); const [rb, setRb] = useState(false); const [cyst, setCyst] = useState(false); const L = pinealRank({ age, male: sex === 'm', rb, cystOnly: cyst }); const top = L.slice(0, 6); const max = Math.max(0.01, top[0].w); const a = top[0];
  return (
    <Frame id="pineal-region-odds" title="What grows here at this age?" sub="Move the age, switch the sex. The list is an order of thought built from the cited series, not a probability." src={['em-frap', 'em-pbseer', 'em-pinrev', 'em-cystkid', 'em-cystad', 'em-trilat', 'em-ptpr26']}>
      <Presets items={[{ l: 'Boy, 14', v: [14, 'm', false, false] as const }, { l: 'Girl, 14 months, RB1', v: [1, 'f', true, false] as const }, { l: 'Woman, 27, thin-walled cyst', v: [27, 'f', false, true] as const }, { l: 'Man, 68', v: [68, 'm', false, false] as const }]} onPick={(v) => { setAge(v[0]); setSex(v[1]); setRb(v[2]); setCyst(v[3]); }} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <BrainMap view="midline" ring="pineal" lesions={[{ x: 218, y: 132, r: cyst ? 11 : 14, kind: cyst ? 'hole' : 'tumor', hue: PINN[a.id].hue }]} title="Mass at the pineal gland, seen from the midline" /><Cap>The mass presses on the midbrain roof: eyes cannot look up. It can block the aqueduct.</Cap>
          <Slider label="Age" value={age} min={0} max={80} unit=" years" onChange={setAge} />
          <Segmented label="Sex" value={sex} onChange={setSex} options={[{ v: 'm', l: 'Male' }, { v: 'f', l: 'Female' }]} />
          <Toggle label="Known RB1 mutation or retinoblastoma" on={rb} onChange={setRb} /><Toggle label="Only a thin-walled cyst, no solid part" on={cyst} onChange={setCyst} />
        </div>
        <div className="min-w-0 space-y-3">
          <svg viewBox="0 0 360 178" className="h-auto w-full" role="img" aria-label={`First thought: ${PINN[a.id].l}`}><title>{`First thought: ${PINN[a.id].l}`}</title>{top.map((t, i) => <g key={t.id}><text x={4} y={21 + i * 29} fontSize={12} fontWeight={i === 0 ? 700 : 400} fill="currentColor">{`${i + 1}. ${PINN[t.id].l}`}</text><rect x={130} y={8 + i * 29} width={226} height={18} rx={5} className="fill-muted" /><rect x={130} y={8 + i * 29} width={Math.max(3, (t.w / max) * 226)} height={18} rx={5} fill={hsl(PINN[t.id].hue, 62, 50)} /></g>)}</svg>
          <ul className="space-y-1.5 text-sm">{top.slice(0, 4).map((t) => <li key={t.id}><span className="font-semibold">{PINN[t.id].l}.</span> {t.why} <span className="text-muted-foreground">{PINN[t.id].test}</span></li>)}</ul>
          <Verdict tone={cyst ? 'ok' : 'info'} title={cyst ? 'Leave it alone, if it looks like this' : 'Before any needle: AFP and hCG'}>{cyst ? 'Of 151 adults followed for a mean of 3.4 years, 124 cysts stayed the same, 23 shrank and 4 grew.' : <>In children, adolescents and young adults, blood and CSF markers come first. Raised markers can make the diagnosis without tissue. See <Go id="germ-cell">germ cell tumors</Go>.</>}</Verdict>
        </div>
      </div>
    </Frame>
  );
}

type Cy = 'cyst' | 'normal' | 'pineo' | 'pilo';
const CY: Record<Cy, { l: string; t: string; why: string; x: number; y: number }> = {
  cyst: { l: 'Pineal cyst wall', t: 'em-pinealcyst', x: 200, y: 150, why: 'Three layers: a fibrillary glial lining with Rosenthal fibers, squeezed pineal lobules, a thin collagen coat. A small biopsy may hold only one of them.' },
  normal: { l: 'Normal pineal gland', t: 'pineal-normal', x: 200, y: 150, why: 'Lobules with glial and vascular septa and brain sand. Synaptophysin and neurofilament are positive here too, so stains do not prove a tumor. The lobular plan does the work.' },
  pineo: { l: 'Pineocytoma', t: 'pineocytoma', x: 200, y: 150, why: 'Sheets without lobules and wide, uneven fibrillary rosettes. Few or no GFAP-positive septa.' },
  pilo: { l: 'Pilocytic astrocytoma', t: 'pilo', x: 200, y: 150, why: 'Two patterns, compact and loose with microcysts, all of it GFAP positive, with no pineal tissue. A cyst wall has Rosenthal fibers too, but only in a thin band.' },
};
function CystOrTumor() {
  const q = useQuiz<Cy>(); const k = deal<Cy>(q.seed, ['cyst', 'pineo', 'normal', 'pilo']); const c = CY[k]; const s = 1 + (q.seed % 5); const [st, setSt] = useState<'gfap' | 'syn' | 'nf'>('gfap');
  return (
    <Frame id="cyst-or-tumor" title="Cyst, gland or tumor?" sub="A tiny pineal biopsy: the most overcalled specimen of this region. Name it before you treat it." src={['em-pathout', 'em-cystkid', 'em-jouvet']}>
      <Segmented label="Second stain" value={st} onChange={setSt} options={[{ v: 'gfap', l: 'GFAP' }, { v: 'syn', l: 'Synaptophysin' }, { v: 'nf', l: 'Neurofilament' }]} />
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <figure className="min-w-0"><Slide tissue={c.t} seed={s} view={{ x: 0, y: 0, w: 720 }} title="H&E, low power" /><Cap>H&amp;E, low</Cap></figure>
        <figure className="min-w-0"><Slide tissue={c.t} seed={s} view={{ x: c.x, y: c.y, w: 200 }} title="H&E, high power" /><Cap>H&amp;E, high</Cap></figure>
        <figure className="col-span-2 min-w-0 sm:col-span-1"><Slide tissue={c.t} seed={s} stain={st} view={{ x: 60, y: 60, w: 560 }} title={STAINS[st].name} /><Cap>{STAINS[st].name}</Cap></figure>
      </div>
      <div className="mt-3 space-y-3"><Guess q={q} right={k} ask="What is it?" options={(Object.keys(CY) as Cy[]).map((v) => ({ v, l: CY[v].l }))} />{q.guess && <><Verdict tone={q.guess === k ? 'ok' : 'stop'} title={c.l}>{c.why}</Verdict><Next onClick={q.next}>Next biopsy</Next></>}</div>
    </Frame>
  );
}

/* ───────────── germ cell tumors ───────────── */
const AF = [0, 2, 5, 8, 10, 15, 25, 50, 100, 300, 1000, 3000, 10000], HC = [0, 2, 5, 10, 25, 50, 70, 100, 200, 500, 1000, 5000, 20000];
type Site = 'pineal' | 'supra' | 'both' | 'basal';
function MarkerTree() {
  const [a, setA] = useState(1); const [h, setH] = useState(6); const [rule, setRule] = useState<Rule>('siop'); const [site, setSite] = useState<Site>('pineal'); const afp = AF[a], hcg = HC[h]; const s = secreting(afp, hcg, rule); const o = secreting(afp, hcg, rule === 'siop' ? 'cog' : 'siop'); const split = s.any !== o.any;
  const lx = (v: number) => 46 + (Math.log10(Math.max(1, v)) / 4.4) * 300, ly = (v: number) => 180 - (Math.log10(Math.max(1, v)) / 4.1) * 160; const c = CUT[rule];
  const expect: [string, string][] = s.afp && s.hcg ? [['yolk-sac', 'afp'], ['choriocarcinoma', 'hcg']] : s.afp ? [['yolk-sac', 'afp'], ['yolk-sac', 'he']] : s.hcg ? [['choriocarcinoma', 'hcg'], ['choriocarcinoma', 'he']] : [['germinoma', 'oct4'], ['germinoma', 'he']];
  const title = s.any ? 'Secreting tumor: treat as non-germinomatous, no biopsy needed' : site === 'both' ? 'Two midline sites, markers below the cut: treated as germinoma by consensus' : 'Markers below the cut: biopsy';
  return (
    <Frame id="marker-tree" title="Two numbers before the needle" sub="Set the highest AFP and hCG found in blood or CSF. The map shows where Europe (SIOP) and North America (COG) draw the line." src={['em-frap', 'em-siop96', 'em-japan']}>
      <Presets items={[{ l: 'Boy, 14, both low', v: [1, 2, 'pineal'] as const }, { l: 'hCG 70', v: [1, 6, 'supra'] as const }, { l: 'AFP 3,000', v: [11, 1, 'pineal'] as const }, { l: 'Two sites, hCG 10', v: [1, 3, 'both'] as const }]} onPick={(v) => { setA(v[0]); setH(v[1]); setSite(v[2]); }} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <svg viewBox="0 0 360 212" className="h-auto w-full" role="img" aria-label={`AFP ${afp}, hCG ${hcg}`}><title>{`AFP ${afp} ng/mL, hCG ${hcg} IU/L`}</title>
            <rect x={46} y={20} width={300} height={160} fill={hsl(35, 75, 52, 0.28)} /><rect x={46} y={ly(c.afp)} width={lx(c.hcg) - 46} height={180 - ly(c.afp)} fill={hsl(190, 60, 45, 0.4)} />
            <path d={`M${lx(c.hcg)} 180V${ly(c.afp)}H46`} fill="none" stroke="currentColor" strokeWidth={2} /><path d={`M${lx(CUT[rule === 'siop' ? 'cog' : 'siop'].hcg)} 180V${ly(CUT[rule === 'siop' ? 'cog' : 'siop'].afp)}H46`} fill="none" stroke="currentColor" strokeOpacity={0.5} strokeDasharray="4 3" />
            <text x={52} y={174} fontSize={11} fontWeight={700} fill="currentColor">biopsy zone</text><text x={340} y={36} fontSize={11} fontWeight={700} textAnchor="end" fill="currentColor">secreting: no biopsy</text>
            {[1, 10, 100, 1000, 10000].map((v) => <g key={v}><text x={lx(v)} y={193} fontSize={10} textAnchor="middle" fill="currentColor">{v.toLocaleString('en-US')}</text><text x={42} y={ly(v) + 4} fontSize={10} textAnchor="end" fill="currentColor">{v === 10000 ? '10k' : v}</text></g>)}
            <text x={196} y={208} fontSize={10.5} textAnchor="middle" fill="currentColor">hCG, IU/L</text><text x={10} y={12} fontSize={10.5} fill="currentColor">AFP, ng/mL</text><circle cx={lx(hcg)} cy={ly(afp)} r={8} fill={hsl(s.any ? 20 : 200, 80, 45)} stroke="hsl(var(--background))" strokeWidth={2.5} />
          </svg>
          <Slider label={`AFP: ${afp.toLocaleString('en-US')} ng/mL`} value={a} min={0} max={AF.length - 1} onChange={setA} hint="steps on a log scale" /><Slider label={`hCG: ${hcg.toLocaleString('en-US')} IU/L`} value={h} min={0} max={HC.length - 1} onChange={setH} hint="steps on a log scale" />
          <Segmented label="Whose rule (solid line)" value={rule} onChange={setRule} options={[{ v: 'siop', l: 'SIOP: 25 and 50' }, { v: 'cog', l: 'COG: 10 and 100' }]} />
          <Segmented label="Site" value={site} onChange={setSite} options={[{ v: 'pineal', l: 'Pineal' }, { v: 'supra', l: 'Suprasellar' }, { v: 'both', l: 'Both' }, { v: 'basal', l: 'Basal ganglia' }]} />
        </div>
        <div className="min-w-0 space-y-3">
          <Verdict tone={s.any ? 'warn' : 'info'} title={title}>{s.any ? `${[s.afp && 'AFP', s.hcg && 'hCG'].filter(Boolean).join(' and ')} at or above the ${rule.toUpperCase()} cut. ${s.afp ? 'AFP points to yolk sac tumor; low amounts also come from embryonal carcinoma and immature teratoma.' : 'High hCG points to choriocarcinoma; embryonal carcinoma can make it too.'}${afp >= 1000 ? ' AFP of 1,000 or more carried a worse outcome in the SIOP trial (11 of 19 relapsed).' : ''}` : hcg >= 5 ? 'A little hCG fits germinoma with scattered syncytiotrophoblasts. That does not make it choriocarcinoma.' : site === 'both' ? 'Pineal plus suprasellar with normal markers and a fitting scan. Some teams still biopsy: a few such tumors were not germinomas.' : 'Germinoma, teratoma, a pineal tumor or something else: only tissue tells. An endoscope can reach it.'}</Verdict>
          {split && <Verdict tone="stop" title="The two systems disagree here">{`${rule === 'siop' ? 'SIOP' : 'COG'} ${s.any ? 'calls this secreting' : 'asks for a biopsy'}, the other group does the opposite. State the values, the fluid and the protocol in the report.`}</Verdict>}
          <Pair items={expect.map(([t, st], i) => ({ k: `${t}${st}${i}`, tissue: t, stain: st, w: 260, x: t === 'choriocarcinoma' ? 290 : 200, y: t === 'choriocarcinoma' ? 220 : t === 'yolk-sac' ? 100 : 130, cap: STAINS[st].name }))} />
          <Cap>{s.any ? 'What the tissue would show, if it were taken' : 'The commonest answer: germinoma'}</Cap>
          <Rows rows={[['Draw', 'blood and CSF, before surgery'], ['CSF', 'hCG tends to be higher than in blood'], ['Blood', 'AFP tends to be higher than in CSF'], ['Infants', 'AFP is high in every baby: use age norms']]} />
        </div>
      </div>
    </Frame>
  );
}

function GerminomaHide() {
  const [seed, setSeed] = useState(1); const share = [0.06, 0.14, 0.04, 0.2, 0.09][(seed - 1) % 5]; const gran = [3, 0, 5, 1, 2][(seed - 1) % 5]; const key = `em-hide-${share}-${gran}`; const make = useMemo(() => (b: Build) => { germinoma(b, share, gran); }, [share, gran]); const s = 80 + seed; const fd = field(key, s, make); const [hits, setHits] = useState<Cell[]>([]); const [miss, setMiss] = useState(0); const [oct, setOct] = useState(false); const [msg, setMsg] = useState('Large, pale, one big nucleolus, clear body.'); const V = { x: 210, y: 150, w: 300 };
  const tum = fd.cells.filter((c) => c.k.name === 'germinoma cell'); const inV = tum.filter((c) => c.x > V.x + 5 && c.x < V.x + 295 && c.y > V.y + 5 && c.y < V.y + 220); const goal = Math.min(5, inV.length); const pct = Math.round((tum.length / Math.max(1, fd.cells.length)) * 1000) / 10; const won = hits.length >= goal;
  const tap = (h: Hit) => { const c = h.cell; if (!c) return; if (c.k.name === 'germinoma cell') { if (!hits.includes(c)) setHits((o) => [...o, c]); setMsg('Germinoma cell.'); } else { setMiss((m) => m + 1); setMsg(c.k.name === 'epithelioid histiocyte' || c.k.name === 'giant cell' ? 'A histiocyte of the granuloma: slipper nucleus, pink body, small nucleolus.' : `A ${c.k.name}.`); } };
  return (
    <Frame id="germinoma-hide" title="The tumor behind the lymphocytes" sub="Find 5 germinoma cells on H&E. Then switch on OCT3/4 and see how many you passed over." src={['em-takami', 'em-pal', 'em-riku', 'em-frap']}>
      <div className="grid gap-4 md:grid-cols-2">
        <Slide tissue={key} make={make} seed={s} stain={oct ? 'oct4' : 'he'} view={V} onPick={tap} marks={hits.map((c) => ({ x: c.x, y: c.y, r: 11, hue: 150 }))} title={`Pituitary stalk biopsy, ${oct ? 'OCT3/4' : 'H&E'}`} />
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2"><Stat label="Found" value={`${hits.length} of ${goal}`} /><Stat label="Wrong taps" value={miss} /><Stat label="Tumor cells here" value={oct ? inV.length : 'hidden'} /></div>
          <p className="min-h-[2.5rem] rounded-xl border p-2.5 text-sm" aria-live="polite">{msg}</p>
          <Toggle label="Stain OCT3/4" hint="Nuclei of germinoma and embryonal carcinoma" on={oct} onChange={setOct} />
          {(won || oct) && <Verdict tone={gran ? 'warn' : 'info'} title={`Tumor cells are ${pct}% of all cells on this slide`}>{gran ? 'Granulomas on top. Without OCT3/4 this is signed out as sarcoidosis, tuberculosis or hypophysitis, and the child gets steroids. ' : 'Lymphocytes rule the field. '}In 114 germinomas the tumor share ran from under 5% to 90%. In 18 published cases with pituitary inflammation the germinoma was first missed in 60%.</Verdict>}
          <Next onClick={() => { setSeed((o) => o + 1); setHits([]); setOct(false); setMsg('Large, pale, one big nucleolus, clear body.'); }}>New biopsy</Next>
        </div>
      </div>
    </Frame>
  );
}

const GN: Record<Gct, { l: string; why: string }> = {
  germinoma: { l: 'Germinoma', why: 'OCT3/4 in the nuclei, KIT on the membranes, CD30 negative.' }, 'yolk-sac': { l: 'Yolk sac tumor', why: 'AFP and keratin positive, OCT3/4 negative. Look for Schiller-Duval bodies and pink globules.' }, choriocarcinoma: { l: 'Choriocarcinoma', why: 'hCG in the giant cells, keratin positive, OCT3/4 negative, blood lakes.' },
  'embryonal-ca': { l: 'Embryonal carcinoma', why: 'OCT3/4 like germinoma, but CD30 and keratin are positive and KIT is not the membrane stain of germinoma.' }, teratoma: { l: 'Mature teratoma', why: 'Finished tissues of three layers. OCT3/4 must be negative everywhere: one positive nest means a second tumor.' },
};
function GctPanel() {
  const q = useQuiz<Gct>(); const k = deal<Gct>(q.seed, GCT); const [used, setUsed] = useState<string[]>([]); const [st, setSt] = useState('he'); const s = 1 + (q.seed % 6); const SET = ['oct4', 'kit', 'cd30', 'ck', 'afp', 'hcg', 'sall4'] as const; const pickS = (x: string) => { setSt(x); setUsed((o) => (x === 'he' || o.includes(x) ? o : [...o, x])); };
  return (
    <Frame id="gct-panel" title="Name the germ cell tumor" sub="A new slide each time. Order as few stains as you can, then commit." src={['em-frap']}>
      <div className="grid gap-4 md:grid-cols-2">
        <Scope tissue={k} seed={s} stains={['he', ...SET]} stain={st} onStain={pickS} labels={!!q.guess} title="Midline tumor of an adolescent" start={{ x: 170, y: 130, w: 380 }} />
        <div className="min-w-0 space-y-3">
          <p className="text-sm text-muted-foreground" aria-live="polite">{`Stains ordered: ${used.length}. Two well-chosen ones are enough for most.`}</p>
          <Guess q={q} right={k} ask="Diagnosis?" options={GCT.map((v) => ({ v, l: GN[v].l }))} />
          {q.guess && <><Verdict tone={q.guess === k ? 'ok' : 'stop'} title={GN[k].l}>{GN[k].why}</Verdict>
            <div className="overflow-x-auto"><table className="w-full text-xs"><thead><tr><th className="p-1 text-left">Tumor</th>{SET.map((x) => <th key={x} className="p-1">{{ oct4: 'OCT3/4', kit: 'KIT', cd30: 'CD30', ck: 'CK', afp: 'AFP', hcg: 'hCG', sall4: 'SALL4' }[x]}</th>)}</tr></thead><tbody>{GCT.map((g) => <tr key={g} className={cn('border-t', g === k && 'bg-primary/10 font-semibold')}><td className="p-1">{GN[g].l}</td>{SET.map((x) => <td key={x} className="p-1 text-center">{GCT_IHC[g][x] === 'v' ? '±' : GCT_IHC[g][x] === '+' ? '+' : '−'}</td>)}</tr>)}</tbody></table></div>
            <Next onClick={() => { q.next(); setUsed([]); setSt('he'); }}>Next tumor</Next></>}
          {!q.guess && <p className="text-xs text-muted-foreground">Mixed tumors are common: most often germinoma with teratoma. Sample all of it and give the share of each part.</p>}
        </div>
      </div>
    </Frame>
  );
}

export const TOOLS_EM: Record<string, () => ReactElement> = {
  'medullo-groups': () => <MedulloGroups />,
  'ihc-four': () => <IhcFour />,
  'nodule-slider': () => <NoduleSlider />,
  'risk-sorter': () => <RiskSorter />,
  'ini1-read': () => <IniReadTool />,
  'who-loses-ini1': () => <WhoLoses />,
  'rhabdoid-hunt': () => <RhabdoidHunt />,
  'pnet-unpacked': () => <PnetUnpacked />,
  'c19mc-peak': () => <C19Peak />,
  'lin28a-check': () => <LinCheck />,
  'pineal-ladder': () => <PinealLadder />,
  'pineal-region-odds': () => <PinealOdds />,
  'cyst-or-tumor': () => <CystOrTumor />,
  'marker-tree': () => <MarkerTree />,
  'germinoma-hide': () => <GerminomaHide />,
  'gct-panel': () => <GctPanel />,
};
