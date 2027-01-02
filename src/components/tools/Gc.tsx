/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Eraser, Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { pathOf } from '@/lib/plot';
import { Crowd } from '@/components/care/Crowd';
import { BrainMap, type Lesion } from '@/components/micro/BrainMap';
import { CnvPlot } from '@/components/micro/CnvPlot';
import { Scope } from '@/components/micro/Scope';
import { Slide, type Hit } from '@/components/micro/Slide';
import { focal, type Seg } from '@/lib/cnv';
import { field } from '@/micro';
import { gcGbmMake, piloMake, pxaMake, epMake, reticMake, type Retic } from '@/micro/recipes/gc';
import { rng } from '@/lib/skin';
import { useClock } from '@/lib/useClock';
import { cn } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import { GLASS, RESP, alarm, ball, density, fiveInTen, gainStep, grewAt, leans, pxaGrade, scary, seen, tscCase, ugly, volume, watch, type Resp, type Tsc } from '@/lib/clinical/gc';

const hsl = (h: number, s = 65, l = 50) => `hsl(${h} ${s}% ${l}%)`;
const Go = ({ id, children }: { id: string; children: ReactNode }) => <Link to={`/learn/${id}`} className="font-medium text-primary hover:underline">{children}</Link>;
function Chip({ on, onClick, children, disabled, tone }: { on: boolean; onClick: () => void; children: ReactNode; disabled?: boolean; tone?: 'right' | 'wrong' }) {
  return <button type="button" aria-pressed={on} disabled={disabled} onClick={onClick} className={cn('rounded-xl border px-2.5 py-1.5 text-left text-xs transition sm:text-sm', on ? 'border-primary bg-primary/15 font-semibold' : 'hover:bg-muted', tone === 'right' && 'border-emerald-500 ring-2 ring-emerald-500', tone === 'wrong' && 'border-rose-500 ring-2 ring-rose-500')}>{children}</button>;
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

/* ───────────── 1a. two patterns, one slider ───────────── */
type Hunt = 'fiber' | 'egb' | 'cyst';
const HUNT: Record<Hunt, { l: string; say: string }> = {
  fiber: { l: 'Rosenthal fiber', say: 'A bright corkscrew rod in the compact part: packed GFAP filaments with alphaB-crystallin.' },
  egb: { l: 'Granular body', say: 'A cluster of bright round droplets in the loose part. It means slow growth.' },
  cyst: { l: 'Microcyst', say: 'A clear hole in the loose part. Many of them make the sponge look.' },
};
function Biphasic() {
  const [c, setC] = useState(50); const [seed, setSeed] = useState(2); const [want, setWant] = useState<Hunt>('fiber'); const [hit, setHit] = useState<{ x: number; y: number; ok: boolean; say: string } | null>(null); const [found, setFound] = useState<Hunt[]>([]);
  const key = `gc-bi-${c}`; const make = useMemo(() => piloMake({ compact: c / 100 }), [c]); const reset = () => setHit(null);
  const tap = (h: Hit) => {
    const near = field(key, seed, make).items.find((i) => (want === 'fiber' ? i.m === 'rosenthal' : want === 'egb' ? i.m === 'egb' : i.m === 'clear' && i.o === 1 && i.r > 5) && Math.hypot(i.x - h.x, i.y - h.y) < (want === 'egb' ? 10 : want === 'fiber' ? 13 : i.r));
    if (near) { setHit({ x: near.x, y: near.y, ok: true, say: HUNT[want].say }); setFound((f) => (f.includes(want) ? f : [...f, want])); } else setHit({ x: h.x, y: h.y, ok: false, say: h.cell ? `That is a ${h.cell.k.name}. ${h.cell.k.text ?? ''}` : 'Only background here. Zoom in and try again.' });
  };
  const v = c >= 90 ? { t: 'warn' as const, h: 'Only the compact pattern', p: <>A small biopsy like this can be reactive gliosis: Rosenthal fibers also fill the brain around a <Go id="craniopharyngioma">craniopharyngioma</Go> or an old scar. Crowding, a mass on MRI and a BRAF fusion speak for tumor.</> } : c <= 10 ? { t: 'warn' as const, h: 'Only the loose pattern', p: <>Round nuclei and microcysts can pass for an <Go id="oligodendroglioma">oligodendroglioma</Go>. Ask for IDH and 1p/19q before you believe it in a child. Rosenthal fibers are absent here because their home, the compact part, is absent.</> } : { t: 'ok' as const, h: 'Both patterns in one field: biphasic', p: <>This is what pilocytic astrocytoma should show. Yet only 72% of tumors in a series of 87 children had both patterns, so a missing half does not exclude it.</> };
  return (
    <Frame id="biphasic-slider" title="Two patterns, one slider" sub="Slide from sponge to cable and hunt the three hallmarks. Generated slides, new tissue on demand." src={['gc-collins', 'gc-ros', 'gc-kang']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope tissue={key} make={make} seed={seed} stains={['he', 'gfap', 'olig2', 'ki67', 'braf', 'atrx']} onPick={tap} marks={hit ? [{ x: hit.x, y: hit.y, r: 15, hue: hit.ok ? 150 : 355, label: hit.ok ? HUNT[want].l : undefined }] : undefined} title={`Pilocytic astrocytoma, ${c}% compact`} />
        <div className="min-w-0 space-y-3">
          <Slider label="Compact part" value={c} min={0} max={100} step={10} unit="%" onChange={(x) => { setC(x); reset(); }} hint="left: loose and cystic, right: dense and fibrillary" />
          <div><div className="mb-1 text-sm font-medium">Hunt: tap it on the slide</div><div className="flex flex-wrap gap-1.5">{(Object.keys(HUNT) as Hunt[]).map((k) => <Chip key={k} on={want === k} onClick={() => { setWant(k); reset(); }}>{HUNT[k].l}{found.includes(k) ? ' (found)' : ''}</Chip>)}</div></div>
          <p className="min-h-[3rem] text-sm" aria-live="polite">{hit ? <><b>{hit.ok ? 'Found. ' : 'Not yet. '}</b>{hit.say}</> : (want === 'fiber' && c === 0) || (want !== 'fiber' && c === 100) ? 'This pattern has none of them. Move the slider first.' : `Look for the ${HUNT[want].l.toLowerCase()} in the ${want === 'fiber' ? 'compact' : 'loose'} part.`}</p>
          <Verdict tone={v.t} title={v.h}>{v.p}</Verdict>
          <Next onClick={() => { setSeed((s) => s + 1); reset(); }}>New tissue</Next>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1b. the fusion ───────────── */
const JOINT: Record<string, { k: number; b: number; l: string }> = { a: { k: 16, b: 9, l: '16 to 9' }, b: { k: 15, b: 9, l: '15 to 9' }, c: { k: 16, b: 11, l: '16 to 11' } };
const STAGE = ['Before', 'Copied', 'Read', 'Protein'];
const PROFILE: Record<string, { l: string; segs: Seg[]; genes: string[]; why: string }> = {
  fusion: { l: 'KIAA1549::BRAF', segs: [{ chr: '7', from: 136.5, to: 141, copies: 3 }], genes: ['BRAF'], why: 'One narrow step up at the end of 7q that stops inside BRAF, all else flat: the tandem duplication. Drawn wider than the true 2 million bases so that you can see it.' },
  flat: { l: 'BRAF V600E or other point mutation', segs: [], genes: ['BRAF'], why: 'A flat plot. One wrong letter does not change the copy number, so sequencing or the V600E stain must find it.' },
  gbm: { l: 'Glioblastoma type: whole 7 up, 10 down', segs: [{ chr: '7', copies: 3 }, { chr: '10', copies: 1 }, focal('EGFR', 24)], genes: ['EGFR', 'PTEN'], why: 'Both arms of 7 are up, 10 is down and EGFR shoots out of the picture. Not a pilocytic astrocytoma.' },
  pxa: { l: 'CDKN2A/B deletion', segs: [focal('CDKN2A', 0)], genes: ['CDKN2A'], why: 'A deep hole on 9p with a flat rest. Together with V600E it suggests PXA; with ATRX loss, high-grade astrocytoma with piloid features.' },
};
function Gene({ x, w, y, parts }: { x: number; w: number; y: number; parts: { f: number; c: string; t: string }[] }) {
  let at = x; return <g>{parts.map((p) => { const ww = p.f * w; const s = at; at += ww; return <g key={p.t}><rect x={s} y={y} width={ww - 1} height={20} rx={3} fill={p.c} /><text x={s + ww / 2} y={y + 14} fontSize={10} textAnchor="middle" fill="hsl(0 0% 100%)" fontWeight={700}>{p.t}</text></g>; })}</g>;
}
function BrafFusion() {
  const [st, setSt] = useState(0); const [j, setJ] = useState('a'); const [pur, setPur] = useState(70); const J = JOINT[j]; const q = useQuiz<string>(1); const ids = Object.keys(PROFILE); const right = ids[Math.floor(rng(q.seed * 13 + 1)() * ids.length)]; const P = PROFILE[right];
  const K5 = hsl(212, 60, 42), BK = hsl(18, 75, 42), OFF = 'hsl(220 8% 45%)'; const kN = `K 1-${J.k}`, bK = `B ${J.b}-18`;
  const unit = (x: number, y: number) => <g><Gene x={x} y={y} w={54} parts={[{ f: 1, c: K5, t: kN }]} /><path d={`M${x + 54} ${y + 10}H${x + 74}`} stroke="currentColor" strokeWidth={2} strokeDasharray="3 2" /><Gene x={x + 74} y={y} w={54} parts={[{ f: 1, c: BK, t: bK }]} /></g>;
  const say = ['Two genes lie on 7q34 about 2 million bases apart. Both are read from right to left. The front of KIAA1549 (blue) and the kinase half of BRAF (orange) face each other.', 'The stretch between them is copied in tandem. Now an orange kinase half sits directly to the left of a blue front half.', `The cell reads right to left across the joint: KIAA1549 up to exon ${J.k}, then BRAF from exon ${J.b}. The start of BRAF, which holds the brake, is skipped.`, 'The protein has a kinase without a brake. It signals through MEK and ERK without waiting for RAS. The V600E antibody does not see it, because codon 600 is normal.'][st];
  const sees: [string, boolean, string][] = [['BRAF V600E stain', false, 'sees only the mutant codon 600'], ['FISH for a BRAF duplication or fusion', true, 'split or doubled signal; the partner exon stays unknown'], ['RNA sequencing', true, 'names partner and exons'], ['Copy-number plot', seen(pur / 100), seen(pur / 100) ? 'a small step at 7q34' : 'too few tumor cells: the step drowns in the noise'], ['DNA panel without introns', false, 'the break lies in an intron and is easily missed']];
  return (
    <Frame id="braf-fusion" title="How BRAF loses its brake" sub="Walk through the tandem duplication, then read copy-number plots." src={['gc-j08', 'gc-j13', 'gc-collins']}>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Step">{STAGE.map((s, i) => <Chip key={s} on={st === i} onClick={() => setSt(i)}>{i + 1}. {s}</Chip>)}</div>
      <svg viewBox="0 0 360 150" className="mt-3 h-auto w-full" role="img" aria-label={`Step ${st + 1}: ${say}`}>
        <title>{`Tandem duplication at 7q34, step ${st + 1}`}</title>
        {st < 3 ? <>
          <text x={8} y={18} fontSize={11} fontWeight={600} fill="currentColor">{st === 0 ? 'Normal chromosome 7q34' : 'After the duplication'}</text><path d="M6 56H354" stroke="currentColor" strokeOpacity={0.4} strokeWidth={3} />
          {st === 0 ? <><Gene x={62} y={46} w={38} parts={[{ f: 1, c: OFF, t: 'K end' }]} />{unit(101, 46)}<Gene x={230} y={46} w={54} parts={[{ f: 1, c: OFF, t: 'brake' }]} /><text x={118} y={84} fontSize={11} textAnchor="middle" fill="currentColor">KIAA1549</text><text x={230} y={84} fontSize={11} textAnchor="middle" fill="currentColor">BRAF</text><path d="M101 94V100H229V94" stroke="currentColor" fill="none" /><text x={165} y={114} fontSize={10.5} textAnchor="middle" fill="currentColor">this part will be copied, about 2 Mb</text></>
            : <><Gene x={8} y={46} w={36} parts={[{ f: 1, c: OFF, t: 'K end' }]} />{unit(45, 46)}{unit(174, 46)}<Gene x={303} y={46} w={44} parts={[{ f: 1, c: OFF, t: 'brake' }]} /><rect x={116} y={42} width={114} height={28} rx={6} fill="none" stroke="hsl(var(--primary))" strokeWidth={2.4} /><text x={173} y={36} fontSize={11} textAnchor="middle" fontWeight={700} fill="hsl(var(--primary))">new joint</text>
              {st === 2 && <><path d="M228 84H122" stroke="hsl(var(--primary))" strokeWidth={2.4} /><path d="M122 84l9 -5v10z" fill="hsl(var(--primary))" /><text x={173} y={100} fontSize={10.5} textAnchor="middle" fill="currentColor">reading direction</text><Gene x={108} y={112} w={130} parts={[{ f: 0.5, c: K5, t: kN }, { f: 0.5, c: BK, t: bK }]} /><text x={246} y={126} fontSize={10.5} fill="currentColor">fusion RNA</text></>}</>}
        </> : <>
          <text x={8} y={18} fontSize={11} fontWeight={600} fill="currentColor">Normal BRAF</text><Gene x={8} y={26} w={140} parts={[{ f: 0.45, c: OFF, t: 'brake' }, { f: 0.55, c: hsl(18, 30, 45), t: 'kinase' }]} /><text x={8} y={64} fontSize={10.5} fill="currentColor">waits for RAS</text>
          <text x={8} y={92} fontSize={11} fontWeight={600} fill="currentColor">Fusion</text><Gene x={8} y={100} w={140} parts={[{ f: 0.45, c: K5, t: 'KIAA1549' }, { f: 0.55, c: BK, t: 'kinase ON' }]} /><text x={8} y={138} fontSize={10.5} fill="currentColor">no brake</text>
          {['MEK', 'ERK', 'growth'].map((t, i) => <g key={t}><path d={`M${152 + i * 70} 110h14`} stroke="currentColor" strokeWidth={2} /><path d={`M${166 + i * 70} 105l8 5l-8 5z`} fill="currentColor" /><rect x={176 + i * 70} y={98} width={44} height={24} rx={12} fill={hsl(18, 70, 42)} /><text x={198 + i * 70} y={114} fontSize={10.5} fontWeight={700} textAnchor="middle" fill="hsl(0 0% 100%)">{t}</text></g>)}
        </>}
      </svg>
      <p className="min-h-[3.5rem] text-sm" aria-live="polite">{say}</p>
      <div className="mt-2 grid gap-3 md:grid-cols-2"><Segmented label="Which exons join (KIAA1549 to BRAF)" value={j} options={Object.entries(JOINT).map(([v, x]) => ({ v, l: x.l }))} onChange={setJ} /><Slider label="Tumor cells in the sample" value={pur} min={10} max={100} step={5} unit="%" onChange={setPur} hint={`height of the step: ${gainStep(pur / 100).toFixed(2)} on the log2 scale`} /></div>
      <p className="mt-2 text-xs text-muted-foreground">{j === 'a' ? 'The most common joint.' : j === 'b' ? 'Second in frequency.' : 'Third in frequency.'} At least nine joints are known.</p>
      <ul className="mt-2 space-y-1 text-sm">{sees.map(([t, ok, w]) => <li key={t} className="flex gap-2"><span className={cn('mt-0.5 h-5 shrink-0 rounded px-1.5 text-xs font-bold leading-5', ok ? 'bg-emerald-500/20' : 'bg-rose-500/20')}>{ok ? 'sees it' : 'misses'}</span><span><b>{t}:</b> {w}</span></li>)}</ul>
      <div className="mt-4 border-t pt-4">
        <CnvPlot segs={P.segs} purity={0.85} seed={q.seed} genes={q.guess ? P.genes : []} title={`Copy-number plot number ${q.seed}`} />
        <Guess q={q} right={right} ask="What does this plot show?" options={ids.map((v) => ({ v, l: PROFILE[v].l }))} />
        {q.guess && <div className="mt-3 space-y-2"><Verdict tone={q.guess === right ? 'ok' : 'warn'} title={P.l}>{P.why}</Verdict><Next onClick={q.next}>Next plot</Next></div>}
      </div>
    </Frame>
  );
}

/* ───────────── 1c. looks bad, is it? ───────────── */
function BenignButScary() {
  const q = useQuiz<'ok' | 'bad'>(1); const b = useMemo(() => scary(q.seed), [q.seed]); const [st, setSt] = useState('he'); const right = alarm(b) ? 'bad' : 'ok';
  const make = useMemo(() => piloMake({ compact: 0.55, tufts: b.glomeruloid ? 4 : 0, infarct: b.infarct, atypia: b.atypia ? 1 : 0, palisade: b.palisade, mitoses: b.mitoses, atrxLost: b.atrx, hot: b.mitoses >= 4, fibers: alarm(b) ? 0.35 : 1, egbs: alarm(b) ? 0.2 : 1 }), [b]);
  const rows: [string, boolean, string][] = []; if (b.glomeruloid) rows.push(['Glomeruloid vessels', true, 'common along cyst walls']); if (b.infarct) rows.push(['Infarct-like necrosis', true, 'bland, no fence of nuclei']); if (b.atypia) rows.push(['Large smudged nuclei', true, 'aging of a slow tumor']); if (b.meninges) rows.push(['Growth in the leptomeninges', true, 'not an ominous finding by itself']); if (b.palisade) rows.push(['Palisading necrosis', false, 'not part of a pilocytic astrocytoma']); rows.push([`${b.mitoses} mitoses in this glass`, b.mitoses < 4, b.mitoses < 4 ? 'rare mitoses are accepted' : 'brisk']); if (b.atrx) rows.push(['ATRX lost in the tumor, kept in vessels', false, 'a pilocytic astrocytoma keeps it']);
  return (
    <Frame id="benign-but-scary" title="Scary, but still grade 1?" sub="Endless piloid tumors. Look, switch stains, then decide whether grade 1 can stand." src={['gc-collins', 'gc-rod', 'gc-cim']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope tissue={`gc-scary-${q.seed}`} make={make} seed={q.seed} stains={['he', 'ki67', 'atrx', 'gfap']} stain={st} onStain={setSt} labels={!!q.guess} title={`Piloid tumor number ${q.seed}`} />
        <div className="min-w-0 space-y-3">
          <p className="rounded-xl bg-muted/60 p-3 text-sm"><b>Age {b.age}.</b> Enhancing cerebellar mass{b.age < 20 ? ' with a cyst' : ''}. IDH and H3 K27M: no mutation.{b.meninges ? ' The surgeon sees tumor in the leptomeninges.' : ''}</p>
          <Guess q={q} right={right} ask="Your call" options={[{ v: 'ok', l: 'Pilocytic astrocytoma, grade 1' }, { v: 'bad', l: 'Stop: work it up further' }]} />
          {q.guess && <><Verdict tone={right === 'ok' ? 'ok' : 'stop'} title={right === 'ok' ? 'Grade 1 stands' : 'Grade 1 cannot stand yet'}>{right === 'ok' ? 'Everything here is allowed in a pilocytic astrocytoma. Describe it, and say that it does not change the grade.' : <>Order p16 or MTAP, CDKN2A/B copy number and DNA methylation. The question is <Go id="rare-circumscribed">high-grade astrocytoma with piloid features</Go>.</>}</Verdict>
            <ul className="space-y-1 text-sm">{rows.map(([t, ok, w]) => <li key={t} className="flex gap-2"><span className={cn('mt-0.5 h-5 shrink-0 rounded px-1.5 text-xs font-bold leading-5', ok ? 'bg-emerald-500/20' : 'bg-rose-500/20')}>{ok ? 'allowed' : 'alarm'}</span><span><b>{t}:</b> {w}</span></li>)}</ul><Next onClick={() => { q.next(); setSt('he'); }} /></>}
        </div>
      </div>
      <Model>Teaching rule: palisading necrosis, 4 or more mitoses in a small area (the Mayo mark for anaplasia is 4 in 10 high-power fields, with crowding and atypia) or ATRX loss rings the bell. The mix of cases is made up.</Model>
    </Frame>
  );
}

/* ───────────── 2a. ugly, not deadly ───────────── */
const ORDER: [string, string][] = [['retic', 'Reticulin'], ['pas', 'PAS for granular bodies'], ['ki67', 'Ki-67'], ['braf', 'BRAF V600E'], ['mtap', 'MTAP'], ['p53', 'p53']];
function UglyNotDeadly() {
  const q = useQuiz<'pxa' | 'gbm'>(1); const u = useMemo(() => ugly(q.seed), [q.seed]); const [got, setGot] = useState<string[]>([]); const [st, setSt] = useState('he'); const right = u.pxa ? 'pxa' : 'gbm'; const L = leans(u);
  const make = useMemo(() => (u.pxa ? pxaMake({ mitoses: u.mitoses, retic: u.retic, egbs: u.egbs, braf: u.braf, mtap: u.mtap }) : gcGbmMake({ retic: u.retic, braf: u.braf, mtap: u.mtap, p53: u.p53 })), [u]); const score = got.reduce((a, k) => a + (L[k].lean === 'pxa' ? 1 : L[k].lean === 'gbm' ? -1 : 0), 0);
  return (
    <Frame id="ugly-not-deadly" title="Ugly, but deadly?" sub="Bizarre giant cells every time. Order as few stains as you need: pleomorphic xanthoastrocytoma or giant cell glioblastoma?" src={['gc-pox', 'gc-ida', 'gc-viz', 'gc-dias']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope tissue={`gc-ugly-${q.seed}`} make={make} seed={q.seed} stains={['he', ...got]} stain={st} onStain={setSt} labels={!!q.guess} title={`Pleomorphic tumor number ${q.seed}`} />
        <div className="min-w-0 space-y-3">
          <p className="rounded-xl bg-muted/60 p-3 text-sm"><b>Age {u.age}.</b> Seizure. {['Temporal', 'Parietal', 'Frontal', 'Temporal'][q.seed % 4]} lobe, near the surface, enhancing. IDH: no mutation.</p>
          <div><div className="mb-1 text-sm font-medium">Order a stain ({got.length} used)</div><div className="flex flex-wrap gap-1.5">{ORDER.map(([k, l]) => <Chip key={k} on={got.includes(k)} onClick={() => { if (!got.includes(k)) setGot([...got, k]); setSt(k); }}>{l}</Chip>)}</div></div>
          {got.length > 0 && <div aria-live="polite">
            <svg viewBox="0 0 300 40" className="h-auto w-full" role="img" aria-label="Where the evidence leans"><title>{`Evidence leans ${score > 0 ? 'to PXA' : score < 0 ? 'to glioblastoma' : 'nowhere'}`}</title><rect x={10} y={22} width={280} height={8} rx={4} className="fill-muted" /><path d="M150 18V34" stroke="currentColor" strokeOpacity={0.5} /><circle cx={150 - Math.max(-5, Math.min(5, score)) * 26} cy={26} r={8} fill="hsl(var(--primary))" /><text x={10} y={14} fontSize={11} fill="currentColor">PXA</text><text x={290} y={14} fontSize={11} textAnchor="end" fill="currentColor">glioblastoma</text></svg>
            <ul className="mt-1 space-y-1 text-xs">{got.map((k) => <li key={k}><b>{ORDER.find((o) => o[0] === k)?.[1]}:</b> {L[k].text}</li>)}</ul></div>}
          <Guess q={q} right={right} ask="Sign it out" options={[{ v: 'pxa', l: 'PXA' }, { v: 'gbm', l: 'Giant cell glioblastoma' }]} />
          {q.guess && <><Verdict tone={q.guess === right ? 'ok' : 'stop'} title={u.pxa ? 'Pleomorphic xanthoastrocytoma' : 'Giant cell glioblastoma, IDH-wildtype'}>{u.pxa ? 'Foamy tumor cells, granular bodies, lymphocyte cuffs, hardly a mitosis. Confirm V600E or another MAPK change and the CDKN2A/B deletion on both copies.' : 'Palisading necrosis, many odd mitoses, nuclei in clusters, no granular bodies. Ask for TERT, EGFR, 7/10 and TP53.'}{got.length <= 2 && q.guess === right ? ' Well done with so few stains.' : ''}</Verdict><Next onClick={() => { q.next(); setGot([]); setSt('he'); }} /></>}
        </div>
      </div>
      <Model>Results are drawn from published shares where they exist: V600E in 75% of ordinary PXA and 1 of 9 giant cell glioblastomas, MTAP loss in 71% of PXA. The reticulin and MTAP shares for glioblastoma are assumptions.</Model>
    </Frame>
  );
}

/* ───────────── 2b. count by area ───────────── */
function PxaGrader() {
  const [n, setN] = useState(1); const [g, setG] = useState(0); const [tap, setTap] = useState<Record<number, { x: number; y: number }[]>>({}); const [been, setBeen] = useState<number[]>([0]); const [msg, setMsg] = useState('Zoom in, then tap every mitosis.'); const [show, setShow] = useState(false); const [d, setD] = useState(0.55);
  const plan = useMemo(() => { const R = rng(n * 41 + 3); const t = [2, 9, 4, 6, 1, 12][(n - 1) % 6] + Math.floor(R() * 2); const a = [0, 0, 0, 0, 0]; for (let i = 0; i < t; i++) a[Math.floor(R() * 5)]++; return a; }, [n]);
  const key = `gc-count-${n}-${g}`; const m = plan[g]; const make = useMemo(() => pxaMake({ mitoses: m, apop: 3, egbs: 0.7 }), [m]); const mine = tap[g] ?? []; const total = Object.values(tap).reduce((a, v) => a + v.length, 0); const area = been.length * GLASS; const dens = density(total, area); const real = density(plan.reduce((a, b) => a + b, 0), 5 * GLASS);
  const onPick = (h: Hit) => { const c = h.cell; if (!c) { setMsg('No cell there.'); return; } if (c.state === 1 || c.state === 2) { if (mine.some((p) => Math.hypot(p.x - c.x, p.y - c.y) < 1)) { setMsg('Already counted.'); return; } setTap({ ...tap, [g]: [...mine, { x: c.x, y: c.y }] }); setMsg('Yes: a mitosis. Dark, hairy plate, no nuclear membrane, clear cytoplasm.'); } else setMsg(c.state === 3 ? 'No: a dying cell. Smooth dark balls in a shrunken red body.' : `No: a ${c.k.name} with an intact nucleus. Dark is not dividing.`); };
  const reveal = show ? field(key, 7 + n * 5 + g, make).cells.filter((c) => c.state === 1 || c.state === 2).map((c) => ({ x: c.x, y: c.y, r: 11, hue: 45 })) : mine.map((p) => ({ ...p, r: 11, hue: 150 })); const restart = (k: number) => { setN(k); setG(0); setTap({}); setBeen([0]); setShow(false); setMsg('Zoom in, then tap every mitosis.'); };
  return (
    <Frame id="pxa-grader" title="Count by area, not by field" sub="Five glasses of one PXA, each 0.39 square millimeters. Count mitoses and grade: 2.5 per mm2 is the line." src={['gc-zh', 'gc-ebr', 'gc-ida']}>
      <div className="mb-2 flex flex-wrap items-center gap-1.5"><span className="text-sm text-muted-foreground">Glass</span>{plan.map((_, i) => <Chip key={i} on={g === i} onClick={() => { setG(i); if (!been.includes(i)) setBeen([...been, i]); setMsg('New glass. Zoom in and tap every mitosis.'); }}>{i + 1}{tap[i]?.length ? ` (${tap[i].length})` : ''}</Chip>)}</div>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope tissue={key} make={make} seed={7 + n * 5 + g} stains={['he']} labels={false} onPick={onPick} marks={reveal} title={`PXA number ${n}, glass ${g + 1}`} start={{ x: 170, y: 120, w: 380 }} />
        <div className="min-w-0 space-y-3">
          <p className="min-h-[2.5rem] text-sm" aria-live="polite">{msg}</p>
          <div className="grid grid-cols-3 gap-2"><Stat label="Mitoses" value={total} /><Stat label="Area seen" value={`${area.toFixed(2)}`} /><Stat label="Per mm2" value={dens.toFixed(1)} tone={dens >= 2.5 ? hsl(355) : hsl(150)} /></div>
          <Verdict tone={area < 1.9 ? 'info' : pxaGrade(dens) === 3 ? 'stop' : 'ok'} title={area < 1.9 ? 'Look at all five glasses first' : `Your count gives grade ${pxaGrade(dens)}`}>{area < 1.9 ? 'Under 2 square millimeters one stray mitosis can flip the grade.' : `${total} in ${area.toFixed(2)} mm2.`}{show ? ` True density: ${real.toFixed(1)} per mm2, grade ${pxaGrade(real)}.` : ''}</Verdict>
          <div className="flex flex-wrap gap-2"><Button variant="soft" onClick={() => setShow(!show)}>{show ? 'Hide answers' : 'Show all mitoses'}</Button><Button variant="outline" disabled={!total} onClick={() => setTap({})}><Eraser className="h-4 w-4" /> Clear</Button><Next onClick={() => restart(n + 1)}>Next tumor</Next></div>
        </div>
      </div>
      <div className="mt-4 border-t pt-4">
        <Slider label="Field diameter of your 40x lens" value={d} min={0.44} max={0.7} step={0.01} unit=" mm" onChange={setD} />
        <p className="mt-1 text-sm">Ten of your fields cover <b>{(5 / fiveInTen(d)).toFixed(2)} mm2</b>. Here "5 in 10 fields" means <b>{fiveInTen(d).toFixed(2)} per mm2</b>, and the line of 2.5 is reached at <b>{((2.5 * 5) / fiveInTen(d)).toFixed(1)} mitoses in 10 fields</b>.</p>
        <Plot x={[0.44, 0.7]} y={[0, 4]} xTicks={[0.45, 0.5, 0.55, 0.6, 0.65, 0.7]} yTicks={[0, 1, 2, 2.5, 3, 4]} xLabel="field diameter, mm" yLabel="5 in 10 fields, per mm2" h={190} title="What five mitoses in ten fields means at each field size">{(sx, sy) => <><line x1={sx(0.44)} x2={sx(0.7)} y1={sy(2.5)} y2={sy(2.5)} stroke={hsl(355)} strokeDasharray="5 3" strokeWidth={1.6} /><path d={pathOf(Array.from({ length: 27 }, (_, i) => [0.44 + i * 0.01, fiveInTen(0.44 + i * 0.01)] as [number, number]), sx, sy)} fill="none" stroke={hsl(46, 80, 42)} strokeWidth={2.6} /><circle cx={sx(d)} cy={sy(fiveInTen(d))} r={5} fill={hsl(46, 80, 42)} /><text x={sx(0.695)} y={sy(2.5) - 5} fontSize={10.5} textAnchor="end" fill="currentColor">grade 3 from here</text></>}</Plot>
      </div>
    </Frame>
  );
}

/* ───────────── 2c. reticulin ───────────── */
const RET: Record<Retic, { l: string; say: string; fits: string }> = {
  cells: { l: 'Around single cells', say: 'Nearly every cell sits in its own black frame.', fits: 'Fits PXA. Giant cell glioblastoma may copy it, and so do tumors that are not glial, such as solitary fibrous tumor. Look for granular bodies and GFAP.' },
  nests: { l: 'Around nests', say: 'Black lines draw rounded groups. Inside a group there is none.', fits: 'Fits tumors with lobules or acini, and the normal anterior pituitary. Broken nests in the pituitary mean tumor.' },
  vessels: { l: 'Only along vessels', say: 'Black only where a vessel runs. The cells stand naked.', fits: 'Fits most gliomas: diffuse glioma, pilocytic astrocytoma, the usual glioblastoma. Also normal brain.' },
};
function ReticulinTrainer() {
  const q = useQuiz<Retic>(1); const ids = Object.keys(RET) as Retic[]; const right = ids[Math.floor(rng(q.seed * 29 + 4)() * 3)]; const make = useMemo(() => reticMake(right), [right]); const [st, setSt] = useState('retic');
  return (
    <Frame id="reticulin-trainer" title="Read the reticulin" sub="The silver stain draws collagen fibers black. Ask one thing: what do the lines surround?" src={['gc-pox']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope tissue={`gc-ret-${right}`} make={make} seed={q.seed} stains={['retic', 'he']} stain={st} onStain={setSt} labels={false} start={{ x: 170, y: 120, w: 380 }} title={`Reticulin pattern number ${q.seed}`} />
        <div className="min-w-0 space-y-3">
          <Guess q={q} right={right} ask="What do the black lines surround?" options={ids.map((v) => ({ v, l: RET[v].l }))} />
          {q.guess ? <><Verdict tone={q.guess === right ? 'ok' : 'warn'} title={RET[right].l}>{RET[right].say} {RET[right].fits}</Verdict><Next onClick={() => { q.next(); setSt('retic'); }} /></> : <p className="text-sm text-muted-foreground">Switch to H&E: the lines vanish. That is why the stain earns its place.</p>}
          <div><div className="mb-1 text-sm font-medium">The three patterns</div><div className="grid grid-cols-3 gap-2">{ids.map((k) => <figure key={k}><Slide tissue={`gc-ret-${k}`} make={reticMake(k)} seed={99} stain="retic" view={{ x: 200, y: 150, w: 240 }} bar={false} title={RET[k].l} /><figcaption className="mt-1 text-xs">{RET[k].l}</figcaption></figure>)}</div></div>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3a. the brake ───────────── */
const PRE: { l: string; v: { resp: Resp; growth: number; start: number; stop: number } }[] = [{ l: 'Usual shrinkage', v: { resp: 'typical', growth: 15, start: 6, stop: 48 } }, { l: 'Strong responder', v: { resp: 'strong', growth: 15, start: 6, stop: 48 } }, { l: 'Stops at month 24', v: { resp: 'typical', growth: 15, start: 6, stop: 24 } }, { l: 'Never treated', v: { resp: 'typical', growth: 15, start: 48, stop: 48 } }];
function MtorBrake() {
  const [gene, setGene] = useState<'ok' | 'lost'>('lost'); const [resp, setResp] = useState<Resp>('typical'); const [growth, setGrowth] = useState(15); const [start, setStart] = useState(6); const [stop, setStop] = useState(48); const clock = useClock({ rate: 5, max: 48 }); const t = clock.t; const end = Math.max(start, stop);
  const o = { v0: 1.58, growth, resp, start, stop: end }; const v = volume(t, o); const on = t > start && t <= end && end > start; const dm = ball(v); const lost = gene === 'lost'; const active = lost && !on; const big = Math.min(1, Math.max(0, (dm - 1.2) / 1)); const pc = Math.round((v / volume(start, o) - 1) * 100); const r = dm * 15;
  const node = (x: number, y: number, w: number, l: string, s: string, c: string, off: boolean) => <g key={l}><rect x={x} y={y} width={w} height={32} rx={9} fill={off ? 'hsl(220 8% 45%)' : c} opacity={off ? 0.6 : 1} /><text x={x + w / 2} y={y + 14} fontSize={11.5} fontWeight={700} textAnchor="middle" fill="hsl(0 0% 100%)">{l}</text><text x={x + w / 2} y={y + 26} fontSize={9.5} textAnchor="middle" fill="hsl(0 0% 100%)">{s}</text></g>;
  const line = Array.from({ length: 97 }, (_, i) => [i / 2, volume(i / 2, o)] as [number, number]); const free = Array.from({ length: 49 }, (_, i) => [i, volume(i, { ...o, start: 99, stop: 99 })] as [number, number]); const top = Math.max(3, ...free.map((p) => p[1])) * 1.05;
  return (
    <Frame id="mtor-brake" title="The brake, the tumor, the drug" sub="Break TSC1 or TSC2, run four years, and give everolimus when you like." src={['gc-fel', 'gc-ex1', 'gc-ex2', 'gc-kim']}>
      <div className="mb-3 flex flex-wrap items-center gap-1.5 text-xs"><span className="text-muted-foreground">Try:</span>{PRE.map((p) => <button key={p.l} type="button" onClick={() => { setResp(p.v.resp); setGrowth(p.v.growth); setStart(p.v.start); setStop(p.v.stop); clock.reset(); setGene('lost'); }} className="rounded-full border px-2.5 py-1 font-medium transition hover:border-primary hover:bg-primary/5">{p.l}</button>)}</div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <svg viewBox="0 0 340 196" className="h-auto w-full" role="img" aria-label={`mTORC1 is ${active ? 'on' : 'off'}`}>
            <title>{`TSC and mTOR pathway, mTORC1 ${active ? 'running without a brake' : 'held back'}`}</title>
            {node(14, 10, 130, 'TSC1 + TSC2', lost ? 'broken' : 'working brake', hsl(150, 55, 32), lost)}{node(14, 78, 130, 'RHEB', lost ? 'stuck on' : 'switched off', hsl(28, 75, 40), !lost)}{node(14, 146, 130, 'mTORC1', active ? 'on' : 'held', hsl(355, 62, 45), !active)}{node(204, 146, 122, 'Growth', active ? 'giant cells' : 'normal size', hsl(355, 62, 45), !active)}{node(204, 78, 122, 'Everolimus', on ? 'given now' : 'not given', hsl(212, 62, 42), !on)}
            <path d="M79 44V66" stroke="currentColor" strokeWidth={3} strokeOpacity={lost ? 0.2 : 1} /><path d="M68 69H90" stroke="currentColor" strokeWidth={4} strokeOpacity={lost ? 0.2 : 1} /><text x={96} y={62} fontSize={10} fill="currentColor">{lost ? 'no brake' : 'brakes'}</text>
            <path d="M79 112V134" stroke="currentColor" strokeWidth={3} strokeOpacity={lost ? 1 : 0.2} /><path d="M72 133h14l-7 10z" fill="currentColor" fillOpacity={lost ? 1 : 0.2} /><path d="M146 162H190" stroke="currentColor" strokeWidth={3} strokeOpacity={active ? 1 : 0.2} /><path d="M189 155v14l10 -7z" fill="currentColor" fillOpacity={active ? 1 : 0.2} /><path d="M204 104L156 140" stroke="currentColor" strokeWidth={3} strokeOpacity={on ? 1 : 0.2} /><path d="M149 133L161 147" stroke="currentColor" strokeWidth={4} strokeOpacity={on ? 1 : 0.2} />
          </svg>
          <Segmented label="TSC1 and TSC2 in this cell" value={gene} options={[{ v: 'ok', l: 'One good copy left' }, { v: 'lost', l: 'Both copies lost' }]} onChange={setGene} />
          <svg viewBox="0 0 340 150" className="mt-3 h-auto w-full" role="img" aria-label="Ventricles and tumor from the front">
            <title>{`Tumor ${lost ? dm.toFixed(1) : '0'} cm wide at the foramen of Monro`}</title>
            <rect x={4} y={4} width={332} height={142} rx={40} fill="hsl(30 22% 70%)" />
            {[-1, 1].map((s) => { const w = lost && s > 0 ? big * 16 : 0; return <path key={s} d={`M${170 + s * 5} 54C${170 + s * 20} ${46 - w / 2} ${170 + s * 50} ${44 - w} ${170 + s * (78 + w)} ${26 - w / 2}C${170 + s * (86 + w)} ${44 + w / 2} ${170 + s * 54} ${74 + w} ${170 + s * 9} 72Z`} fill="hsl(205 55% 82%)" stroke="hsl(20 12% 38%)" />; })}
            <path d="M165 72H175V122H165Z" fill="hsl(205 55% 82%)" stroke="hsl(20 12% 38%)" />
            {lost && <circle cx={170 + 8 + r * 0.55} cy={70} r={r} fill={hsl(330, 55, 55)} stroke={hsl(330, 60, 30)} />}<text x={24} y={134} fontSize={11} fontWeight={600} fill="hsl(20 20% 15%)">{lost ? `SEGA ${dm.toFixed(1)} cm` : 'no tumor'}</text><text x={316} y={134} fontSize={11} textAnchor="end" fill="hsl(20 20% 15%)">{lost && big > 0.55 ? 'ventricle widens' : 'fluid passes'}</text>
          </svg>
        </div>
        <div className="min-w-0 space-y-3">
          {lost ? <>
            <Plot x={[0, 48]} y={[0, top]} xTicks={[0, 12, 24, 36, 48]} yTicks={[0, 1, 2, 3, 4, 5]} xLabel="months" yLabel="volume, cubic cm" h={220} title="Tumor volume over four years">{(sx, sy) => <>{end > start && <rect x={sx(start)} y={sy(top)} width={sx(end) - sx(start)} height={sy(0) - sy(top)} fill={hsl(212, 70, 50)} opacity={0.12} />}<path d={pathOf(free, sx, sy)} fill="none" stroke="currentColor" strokeOpacity={0.45} strokeDasharray="4 3" strokeWidth={1.6} /><path d={pathOf(line, sx, sy)} fill="none" stroke={hsl(330, 65, 48)} strokeWidth={2.6} /><circle cx={sx(t)} cy={sy(v)} r={5} fill={hsl(330, 65, 48)} />{end > start && <text x={sx(start) + 4} y={sy(top) + 12} fontSize={10.5} fill="currentColor">drug</text>}<text x={sx(47)} y={sy(free[48][1]) - 6} fontSize={10.5} textAnchor="end" fill="currentColor">untreated</text></>}</Plot>
            <div className="flex flex-wrap gap-2"><Button variant="soft" onClick={() => { if (t >= 48) clock.setT(0); clock.setRunning(!clock.running); }}>{clock.running ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> Run</>}</Button><Button variant="outline" onClick={clock.reset}><RotateCcw className="h-4 w-4" /> Reset</Button></div>
            <Slider label="Month" value={Math.round(t)} min={0} max={48} onChange={(x) => { clock.setRunning(false); clock.setT(x); }} />
            <div className="grid grid-cols-3 gap-2"><Stat label="Volume, cm3" value={v.toFixed(2)} /><Stat label="Width, cm" value={dm.toFixed(1)} /><Stat label="Since drug start" value={t > start && end > start ? `${pc > 0 ? '+' : ''}${pc}%` : 'none'} /></div>
            <div className="grid grid-cols-2 gap-3"><Slider label="Start" value={start} min={0} max={48} step={3} onChange={(x) => { setStart(x); if (stop < x) setStop(x); }} /><Slider label="Stop" value={end} min={0} max={48} step={3} onChange={(x) => setStop(Math.max(x, start))} /></div>
            <Slider label="Growth without the drug" value={growth} min={0} max={30} step={5} unit="% a year" onChange={setGrowth} />
            <Segmented label="How this patient responds" value={resp} options={[{ v: 'typical', l: 'Median' }, { v: 'strong', l: 'Strong' }, { v: 'none', l: 'Holds' }]} onChange={setResp} /><p className="text-xs text-muted-foreground">{RESP[resp].label}: {RESP[resp].note}.</p>
          </> : <Verdict tone="ok" title="One good copy is enough">Everyone with TSC is born with one faulty copy in every cell. The brake still holds. Only a cell that loses the second copy grows into a SEGA. Switch to "Both copies lost".</Verdict>}
          {lost && <Verdict tone={on ? 'ok' : t > end && end > start ? 'warn' : 'info'} title={on ? 'The drug does the work of the lost brake' : t > end && end > start ? 'Drug stopped: the brake is off again' : 'No brake: slow growth'}>{on ? 'mTORC1 is held, cells shrink. Most of the change comes in the first year.' : t > end && end > start ? 'The cells were never killed, so the tumor comes back toward its old course.' : 'The tumor itself is grade 1. Its danger is the narrow door it sits in.'}</Verdict>}
        </div>
      </div>
      <div className="mt-4 grid gap-4 border-t pt-4 sm:grid-cols-2"><div><p className="mb-1 text-sm font-medium">Everolimus: 35 of 100 lose at least half the volume</p><Crowd groups={[{ count: 35, label: 'halved', hue: 212 }]} title="35 of 100 on everolimus" /></div><div><p className="mb-1 text-sm font-medium">Placebo: 0 of 100</p><Crowd groups={[{ count: 0, label: 'halved', hue: 212 }]} title="0 of 100 on placebo" /></div></div>
      <Model>EXIST-1, blinded phase: 27 of 78 against 0 of 39. With longer use 57.7% of 111 got there. The start volume of 1.58 cubic cm is the median of the trial. Growth and regrowth rates are model settings, not trial results.</Model>
    </Frame>
  );
}

/* ───────────── 3b. the brain in TSC ───────────── */
const SPOT = { tuber: { l: 'Cortical tuber', at: [290, 72], tis: 'tuber', say: 'Malformed cortex without layers: dysmorphic neurons, balloon cells, gliosis. It can cause seizures and does not grow.', ttf: 'TTF-1 is negative.' }, nodule: { l: 'Subependymal nodule', at: [144, 97], tis: 'gc-sen', say: 'A small calcified lump on the ventricle wall with the same giant cells. About 85% of patients have them.', ttf: 'The microscope cannot tell it from a SEGA. Size and growth can.' }, sega: { l: 'SEGA', at: [195, 110], tis: 'sega', say: 'The same giant cells in a growing mass at the foramen of Monro. Grade 1, dangerous by position.', ttf: 'TTF-1 is positive in nearly all.' } } as const;
function TscBrain() {
  const [k, setK] = useState<keyof typeof SPOT>('sega'); const S = SPOT[k]; const q = useQuiz<Tsc>(1); const c = useMemo(() => tscCase(q.seed), [q.seed]); const ids = Object.keys(SPOT) as (keyof typeof SPOT)[];
  const les: Lesion[] = ids.map((i) => ({ x: SPOT[i].at[0], y: SPOT[i].at[1], r: i === 'sega' ? 11 : i === 'tuber' ? 13 : 4.5, kind: i === 'tuber' ? 'soft' as const : 'tumor' as const, hue: i === 'sega' ? 330 : i === 'tuber' ? 265 : 46, label: i === k ? SPOT[i].l : undefined }));
  const gen: Lesion[] = [...c.tubers.map(([x, y]) => ({ x, y, r: 11, kind: 'soft' as const, hue: 265 })), ...c.nodules.map(([x, y]) => ({ x, y, r: 4, kind: 'tumor' as const, hue: 46 })), ...(c.sega ? [{ x: 195, y: 110, r: 11, kind: 'tumor' as const, hue: 330 }] : [])];
  const pick = (id: string) => setK(id === 'ventricle' || id === 'thalamus' ? 'sega' : id === 'caudate' || id === 'callosum' || id === 'white' ? 'nodule' : 'tuber');
  const rows: [string, string][] = [[`${c.find.tubers} ${c.find.tubers === 1 ? 'tuber' : 'tubers'}`, c.find.tubers >= 2 ? 'major' : c.find.tubers === 1 ? 'one alone does not count: "multiple" is needed' : 'none'], [`${c.find.nodules} ${c.find.nodules === 1 ? 'nodule' : 'nodules'}`, c.find.nodules >= 2 ? 'major' : c.find.nodules === 1 ? 'needs two or more' : 'none'], [c.sega ? 'SEGA' : 'no SEGA', c.sega ? 'major, one is enough' : 'none'], [c.body.name, c.body.kind === 'none' ? 'does not count' : c.body.kind]];
  return (
    <Frame id="tsc-brain" title="Three lesions, one gene" sub="Tap a lesion to see its tissue. Then read new brains and call the syndrome." src={['gc-fel', 'gc-hew', 'gc-tsc']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><BrainMap lesions={les} onPick={pick} title="Brain in tuberous sclerosis with tuber, nodule and SEGA" /><div className="mt-2 flex flex-wrap gap-1.5">{ids.map((i) => <Chip key={i} on={k === i} onClick={() => setK(i)}>{SPOT[i].l}</Chip>)}</div><div className="mt-3"><Verdict tone="info" title={S.l}>{S.say} {S.ttf}</Verdict></div></div>
        <Scope key={k} tissue={S.tis} seed={3} title={S.l} />
      </div>
      <div className="mt-4 grid gap-4 border-t pt-4 md:grid-cols-2">
        <div className="min-w-0"><BrainMap lesions={gen} title={`Scan of patient ${q.seed}: ${c.find.tubers} tubers, ${c.find.nodules} nodules, ${c.sega ? 'a SEGA' : 'no SEGA'}`} /><p className="text-xs text-muted-foreground"><span style={{ color: hsl(265, 50, 50) }}>■</span> tuber <span className="ml-2" style={{ color: hsl(46, 70, 45) }}>■</span> nodule <span className="ml-2" style={{ color: hsl(330, 55, 50) }}>■</span> SEGA</p></div>
        <div className="min-w-0 space-y-3"><p className="rounded-xl bg-muted/60 p-3 text-sm"><b>Patient {q.seed}, age {c.age}.</b> Outside the brain: {c.body.name}. Gene test not done.</p>
          <Guess q={q} right={c.call} ask="Tuberous sclerosis?" options={[{ v: 'definite', l: 'Definite' }, { v: 'possible', l: 'Possible' }, { v: 'no', l: 'Criteria not met' }]} />
          {q.guess && <><Verdict tone={c.call === 'definite' ? 'stop' : c.call === 'possible' ? 'warn' : 'ok'} title={`${c.major} major, ${c.minor} minor: ${c.call === 'no' ? 'criteria not met' : c.call}`}><ul className="list-disc pl-4">{rows.map(([a, b]) => <li key={a}><b>{a}:</b> {b}</li>)}</ul></Verdict><p className="text-sm">Definite needs two major, or one major and two minor. A pathogenic TSC1 or TSC2 variant is enough alone.</p><Next onClick={q.next}>Next patient</Next></>}</div>
      </div>
    </Frame>
  );
}

/* ───────────── 3c. when to scan, when to treat ───────────── */
const WP: { l: string; v: [number, number, boolean, boolean, boolean] }[] = [{ l: 'Small and growing', v: [6, 7, true, true, false] }, { l: 'Big and still', v: [17, 14, true, false, false] }, { l: 'Drowsy child', v: [12, 24, true, true, true] }, { l: 'Adult, 5 mm', v: [34, 5, false, false, false] }];
function SegaWatch() {
  const [age, setAge] = useState(6); const [size, setSize] = useState(7); const [groove, setGroove] = useState(true); const [growing, setGrowing] = useState(true); const [acute, setAcute] = useState(false); const w = watch({ age, size, groove, growing, acute }); const X = (a: number) => 20 + (a / 60) * 320; const gr = grewAt(age); const tone = { operate: 'stop', treat: 'warn', closer: 'warn', routine: 'ok', adult: 'info' } as const;
  const bars: [number, number, number][] = [[18, 25, 26.8], [25, 40, 19.5], [40, 60, 10.7]];
  return (
    <Frame id="sega-watch" title="Nodule or tumor, wait or act?" sub="Set the scan and the age. The rule and the next step follow." src={['gc-tsc', 'gc-tos']}>
      <div className="mb-3 flex flex-wrap items-center gap-1.5 text-xs"><span className="text-muted-foreground">Try:</span>{WP.map((p) => <button key={p.l} type="button" onClick={() => { const [a, s, g, r, c] = p.v; setAge(a); setSize(s); setGroove(g); setGrowing(r); setAcute(c); }} className="rounded-full border px-2.5 py-1 font-medium transition hover:border-primary hover:bg-primary/5">{p.l}</button>)}</div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <svg viewBox="0 0 340 150" className="h-auto w-full" role="img" aria-label={`Lesion of ${size} mm`}>
            <title>{`Ventricle wall with a ${size} mm lesion ${groove ? 'at the caudothalamic groove' : 'away from the groove'}`}</title>
            <path d="M0 0H340V34C300 50 262 40 226 62C206 76 190 92 176 92C160 92 148 70 120 58C80 40 40 46 0 36Z" fill="hsl(205 55% 82%)" /><path d="M0 36C40 46 80 40 120 58C148 70 160 92 176 92V150H0Z" fill="hsl(25 22% 64%)" /><path d="M340 34C300 50 262 40 226 62C206 76 190 92 176 92V150H340Z" fill="hsl(25 16% 72%)" /><path d="M0 36C40 46 80 40 120 58C148 70 160 92 176 92C190 92 206 76 226 62C262 40 300 50 340 34" fill="none" stroke="hsl(20 14% 35%)" strokeWidth={1.4} />
            {(() => { const r = size * 1.5; const cx = groove ? 176 : 66, cy = (groove ? 92 : 42) - r * 0.45; return <><circle cx={cx} cy={cy} r={r + (growing ? 5 : 0)} fill="none" stroke={hsl(330)} strokeDasharray="3 3" opacity={growing ? 1 : 0} /><circle cx={cx} cy={cy} r={r} fill={w.sega ? hsl(330, 55, 55) : hsl(46, 65, 55)} stroke="hsl(20 14% 30%)" /><path d="M14 128H44M14 124V132M44 124V132" stroke="hsl(20 20% 12%)" strokeWidth={1.4} /><text x={29} y={143} fontSize={10.5} textAnchor="middle" fill="hsl(20 20% 12%)">10 mm</text></>; })()}
            <text x={70} y={100} fontSize={11} fill="hsl(20 20% 12%)">caudate</text><text x={250} y={100} fontSize={11} fill="hsl(20 20% 12%)">thalamus</text><text x={8} y={16} fontSize={11} fill="hsl(210 40% 22%)">lateral ventricle</text>
          </svg>
          <Slider label="Largest size" value={size} min={2} max={30} unit=" mm" onChange={setSize} /><Slider label="Age" value={age} min={0} max={60} unit=" years" onChange={setAge} />
          <Toggle label="At the caudothalamic groove" hint="next to the foramen of Monro" on={groove} onChange={setGroove} /><Toggle label="Grew since the last scan" on={growing} onChange={setGrowing} /><Toggle label="Acute pressure signs" hint="vomiting, drowsiness, wide ventricles" on={acute} onChange={setAcute} />
        </div>
        <div className="min-w-0 space-y-3">
          <Verdict tone={w.sega ? 'warn' : 'ok'} title={w.sega ? 'Counts as SEGA' : 'Counts as subependymal nodule'}>Because: {w.why}.</Verdict>
          <Verdict tone={tone[w.act]} title={w.title}>{w.text}</Verdict>
          <svg viewBox="0 0 360 168" className="h-auto w-full" role="img" aria-label="Scan plan over life"><title>{`Scan plan at age ${age}`}</title>
            <rect x={X(0)} y={18} width={X(25) - X(0)} height={24} rx={5} fill={hsl(212, 60, 42)} /><text x={(X(0) + X(25)) / 2} y={34} fontSize={11} textAnchor="middle" fill="hsl(0 0% 100%)" fontWeight={600}>MRI every 1 to 3 years</text><rect x={X(25)} y={18} width={X(60) - X(25)} height={24} rx={5} fill={w.sega ? hsl(330, 50, 45) : 'hsl(220 8% 45%)'} /><text x={(X(25) + X(60)) / 2} y={34} fontSize={11} textAnchor="middle" fill="hsl(0 0% 100%)" fontWeight={600}>{w.sega ? 'SEGA known: go on' : 'no routine scans'}</text>
            <text x={20} y={62} fontSize={10.5} fill="currentColor">Adults whose SEGA grew since the last scan</text>{bars.map(([a, b, p]) => <g key={a}><rect x={X(a) + 1} y={138 - p * 2.3} width={X(b) - X(a) - 2} height={p * 2.3} fill={hsl(330, 55, 50)} opacity={gr === p ? 1 : 0.4} /><text x={(X(a) + X(b)) / 2} y={138 - p * 2.3 - 3} fontSize={10} textAnchor="middle" fill="currentColor">{`${p}%`}</text></g>)}
            <path d={`M${X(0)} 138H${X(60)}`} stroke="currentColor" strokeOpacity={0.5} />{[0, 10, 20, 30, 40, 50, 60].map((a) => <text key={a} x={X(a)} y={152} fontSize={10} textAnchor="middle" fill="currentColor">{a}</text>)}<text x={X(30)} y={165} fontSize={10} textAnchor="middle" fill="currentColor">age in years</text><path d={`M${X(age)} 12V138`} stroke="hsl(var(--primary))" strokeWidth={2} /><circle cx={X(age)} cy={12} r={5} fill="hsl(var(--primary))" />
          </svg>
        </div>
      </div>
      <Model>Drug doses and the choice between surgery and medicine belong to the TSC team. The growth shares come from 186 adults in the TOSCA registry.</Model>
    </Frame>
  );
}

/* ───────────── 4a. line-up ───────────── */
interface Rare { l: string; tis: string; ages: [number, number]; site: string[]; stains: string[]; clue: string; proof: string; girl?: boolean }
const RARE: Record<string, Rare> = {
  chord: { l: 'Chordoid glioma', tis: 'chordoid-glioma', ages: [34, 67], site: ['front of the third ventricle', 'suprasellar mass reaching into the third ventricle'], stains: ['he', 'gfap', 'ttf1', 'brachy'], clue: 'Cords of pink cells in mucin with plasma cells. GFAP and TTF-1 positive.', proof: 'PRKCA D463H.' },
  ab: { l: 'Astroblastoma', tis: 'astroblastoma', ages: [5, 30], site: ['frontal lobe, lobed and partly cystic', 'parietal lobe, sharply bordered'], stains: ['he', 'gfap', 'olig2', 'l1cam'], clue: 'Short broad feet on thick glassy vessels. OLIG2 positive, GFAP weak.', proof: 'MN1 rearrangement, most often with BEND2.', girl: true },
  hgap: { l: 'High-grade astrocytoma with piloid features', tis: 'hgap', ages: [32, 70], site: ['cerebellum, patchy enhancement', 'posterior fossa'], stains: ['he', 'gfap', 'atrx', 'ki67'], clue: 'Piloid cells with dark uneven nuclei, mitoses and glomeruloid vessels. ATRX lost here.', proof: 'DNA methylation profile, with CDKN2A/B and MAPK testing.' },
  pmx: { l: 'Pilomyxoid astrocytoma', tis: 'pilomyxoid', ages: [0, 2], site: ['hypothalamus and optic chiasm'], stains: ['he', 'gfap', 'olig2', 'ki67'], clue: 'One even cell type in mucin, aimed at vessels. No Rosenthal fibers.', proof: 'Histology, site and age; a MAPK change supports it.' },
  sega: { l: 'SEGA', tis: 'sega', ages: [4, 24], site: ['lateral ventricle at the foramen of Monro'], stains: ['he', 'gfap', 'ttf1', 'neun'], clue: 'Large glassy pink cells with off-center nuclei, calcium. TTF-1 positive.', proof: 'TSC criteria or a TSC1 or TSC2 variant.' },
  pxa: { l: 'PXA, grade 3', tis: 'pxa3', ages: [12, 34], site: ['temporal lobe, on the surface', 'parietal lobe, reaching the meninges'], stains: ['he', 'retic', 'braf', 'mtap'], clue: 'Epithelioid and giant cells, a few foamy ones, mitoses. V600E positive, MTAP lost.', proof: 'BRAF V600E with homozygous CDKN2A/B deletion.' },
};
function RareLineup() {
  const q = useQuiz<string>(1); const ids = Object.keys(RARE); const c = useMemo(() => { const R = rng(q.seed * 37 + 11); const id = ids[Math.floor(R() * ids.length)], d = RARE[id]; return { id, d, age: d.ages[0] + Math.floor(R() * (d.ages[1] - d.ages[0] + 1)), site: d.site[Math.floor(R() * d.site.length)], who: d.girl ? (R() < 0.9 ? 'female' : 'male') : R() < 0.5 ? 'female' : 'male' }; }, [q.seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [st, setSt] = useState('he'); const g = q.guess ? RARE[q.guess] : null;
  return (
    <Frame id="rare-lineup" title="Name the rare one" sub="A new slide each time, with age and site. Three stains are on the house." src={['gc-wang', 'gc-hir', 'gc-cim', 'gc-collins', 'gc-hew']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope tissue={c.d.tis} seed={q.seed} stains={c.d.stains} stain={c.d.stains.includes(st) ? st : 'he'} onStain={setSt} labels={!!q.guess} title={`Rare glioma number ${q.seed}`} />
        <div className="min-w-0 space-y-3">
          <p className="rounded-xl bg-muted/60 p-3 text-sm"><b>{c.age === 0 ? 'Age 7 months' : `Age ${c.age}`}, {c.who}.</b> Site: {c.site}.</p>
          <Guess q={q} right={c.id} ask="What is it?" options={ids.map((v) => ({ v, l: RARE[v].l }))} />
          {q.guess && <><Verdict tone={q.guess === c.id ? 'ok' : 'warn'} title={c.d.l}>{c.d.clue} <b>Proof:</b> {c.d.proof}</Verdict>{g && q.guess !== c.id && <div className="flex gap-3 text-sm"><div className="w-28 shrink-0"><Slide tissue={g.tis} seed={5} view={{ x: 200, y: 150, w: 240 }} bar={false} title={g.l} /></div><p><b>You chose {g.l}.</b> It would show: {g.clue}</p></div>}<Next onClick={() => { q.next(); setSt('he'); }} /></>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 4b. what grows where ───────────── */
interface Place { l: string; x: number; y: number; r: number; who: { n: string; id: string; t: string }[] }
const PLACE: Record<string, Place> = {
  lamina: { l: 'Front wall (lamina terminalis)', x: 110, y: 146, r: 13, who: [{ n: 'Chordoid glioma', id: 'rare-circumscribed', t: 'adult, more often a woman; cords in mucin; GFAP and TTF-1; PRKCA D463H' }] },
  monro: { l: 'Foramen of Monro', x: 130, y: 112, r: 13, who: [{ n: 'SEGA', id: 'sega', t: 'child with TSC; giant pink cells; TTF-1' }, { n: 'Central neurocytoma', id: 'neurocytoma', t: 'young adult; small even cells; synaptophysin' }] },
  chiasm: { l: 'Chiasm and hypothalamus', x: 104, y: 180, r: 13, who: [{ n: 'Pilomyxoid astrocytoma', id: 'pilocytic', t: 'infant; one pattern in mucin' }, { n: 'Pilocytic astrocytoma', id: 'pilocytic', t: 'child, often with NF1; two patterns' }] },
  stalk: { l: 'Stalk and pituitary', x: 142, y: 208, r: 15, who: [{ n: 'Pituicytoma and relatives', id: 'sella-others', t: 'adult; spindle or granular cells; TTF-1' }, { n: 'Craniopharyngioma', id: 'craniopharyngioma', t: 'child or adult; epithelium, wet keratin or papillae; Rosenthal fibers around it' }, { n: 'Pituitary tumor', id: 'pitnet', t: 'adult; nests broken on reticulin' }] },
  pineal: { l: 'Pineal region', x: 252, y: 118, r: 13, who: [{ n: 'Pineal tumors', id: 'pineal', t: 'pineocytoma to pineoblastoma' }, { n: 'Germ cell tumors', id: 'germ-cell', t: 'mostly boys and young men; OCT3/4 in germinoma' }] },
  fourth: { l: 'Fourth ventricle and cerebellum', x: 290, y: 190, r: 16, who: [{ n: 'Medulloblastoma', id: 'medulloblastoma', t: 'child; small dark cells' }, { n: 'Pilocytic astrocytoma', id: 'pilocytic', t: 'child; cyst with a nodule; KIAA1549::BRAF' }, { n: 'High-grade astrocytoma with piloid features', id: 'rare-circumscribed', t: 'adult; ATRX, CDKN2A/B, methylation' }, { n: 'Ependymoma', id: 'ependymoma', t: 'grows out of the ventricle floor' }] },
};
const ASK: { t: string; p: string }[] = [{ t: 'Woman, 48: cords of pink cells in mucin, GFAP and TTF-1 positive', p: 'lamina' }, { t: 'Boy, 9, with facial angiofibromas: large glassy pink cells, TTF-1 positive', p: 'monro' }, { t: 'Infant, 7 months: even bipolar cells in mucin, pointing at vessels', p: 'chiasm' }, { t: 'Man, 55: bland spindle cells, TTF-1 positive, in the territory of normal pituicytes', p: 'stalk' }, { t: 'Boy, 14: large clear cells and lymphocytes, OCT3/4 positive, cannot look up', p: 'pineal' }, { t: 'Girl, 6: cyst with a nodule, Rosenthal fibers, KIAA1549::BRAF', p: 'fourth' }, { t: 'Woman, 27: small round even cells with strong synaptophysin inside the lateral ventricle', p: 'monro' }, { t: 'Man, 51: piloid cells with mitoses, ATRX lost, CDKN2A/B deleted', p: 'fourth' }];
function ThirdVentricleMap() {
  const [p, setP] = useState<string>('lamina'); const [quiz, setQuiz] = useState(false); const q = useQuiz<string>(1); const a = ASK[(q.seed * 5 + 2) % ASK.length]; const tap = (id: string) => { if (quiz) q.answer(id, a.p); else setP(id); }; const shown = quiz ? (q.guess ? a.p : null) : p; const S = shown ? PLACE[shown] : null; const ids = Object.keys(PLACE); const edge = 'hsl(20 12% 38%)';
  return (
    <Frame id="third-ventricle-map" title="What grows where around the third ventricle" sub="The brain split down the middle, face to the left. Tap a place, or let the tool test you." src={['gc-bong', 'gc-pit', 'gc-hew', 'gc-collins']}>
      <Segmented value={quiz ? 'q' : 'e'} options={[{ v: 'e', l: 'Explore' }, { v: 'q', l: 'Test me' }]} onChange={(v) => setQuiz(v === 'q')} />
      <div className="mt-3 grid gap-4 md:grid-cols-[3fr_2fr]">
        <svg viewBox="0 0 360 260" className="h-auto w-full" role="img" aria-label="Midline of the brain around the third ventricle">
          <title>Midline of the brain around the third ventricle</title>
          <rect x={2} y={2} width={356} height={256} rx={16} fill="hsl(40 30% 90%)" />
          <path d="M72 112C62 60 120 28 190 32C250 36 290 66 292 100C280 108 268 104 262 96C248 70 222 56 184 56C130 56 100 80 98 110C90 122 78 122 72 112Z" fill="hsl(40 40% 97%)" stroke={edge} />
          <path d="M106 108C112 82 140 66 184 66C220 66 246 82 254 102C226 92 196 90 168 96C146 100 128 106 120 116Z" fill="hsl(205 55% 82%)" stroke={edge} /><path d="M122 116C140 100 200 90 246 106" fill="none" stroke="hsl(40 40% 97%)" strokeWidth={6} /><path d="M122 116C140 100 200 90 246 106" fill="none" stroke={edge} strokeWidth={0.8} />
          <path d="M126 116C160 102 206 104 236 122L240 130C226 138 208 146 194 158C176 168 154 176 145 194L137 194C134 184 128 178 114 176C108 160 110 130 126 116Z" fill="hsl(205 60% 76%)" stroke={edge} /><ellipse cx={180} cy={134} rx={13} ry={8} fill="hsl(20 14% 66%)" stroke={edge} />
          <path d="M94 176C100 168 112 170 116 178C112 186 98 186 94 176Z" fill="hsl(40 40% 97%)" stroke={edge} /><path d="M137 194H145L146 210H137Z" fill="hsl(20 14% 66%)" stroke={edge} /><path d="M122 216C124 206 160 206 162 216C164 232 120 232 122 216Z" fill="hsl(20 20% 58%)" stroke={edge} />
          <path d="M194 158C208 146 226 138 240 130C252 140 262 160 266 178C250 206 240 236 240 256H196C186 232 180 190 194 158Z" fill="hsl(38 30% 84%)" stroke={edge} /><path d="M239 126C252 138 262 158 268 176C278 182 292 186 300 192C288 200 276 214 268 230C262 212 262 196 262 180C256 162 246 146 236 134Z" fill="hsl(205 60% 76%)" stroke={edge} /><path d="M268 176C270 150 300 140 326 152C352 168 350 214 320 232C300 242 276 240 268 230C276 214 288 200 300 192C292 186 278 182 268 176Z" fill="hsl(20 14% 70%)" stroke={edge} />
          <ellipse cx={252} cy={116} rx={9} ry={6} fill="hsl(20 20% 52%)" stroke={edge} /><text x={176} y={150} fontSize={10.5} textAnchor="middle" fill="hsl(210 40% 20%)">third ventricle</text><text x={186} y={48} fontSize={10.5} textAnchor="middle" fill="hsl(20 20% 18%)">corpus callosum</text><text x={218} y={222} fontSize={10.5} textAnchor="middle" fill="hsl(20 20% 18%)">brainstem</text>
          {ids.map((id) => { const o = PLACE[id]; const on = shown === id; const bad = quiz && q.guess === id && q.guess !== a.p; return <g key={id} role="button" tabIndex={0} aria-label={o.l} className="cursor-pointer" onClick={() => tap(id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(id); } }}><circle cx={o.x} cy={o.y} r={o.r} fill={on ? hsl(265, 60, 55) : bad ? hsl(355) : hsl(265, 60, 55)} fillOpacity={on || bad ? 0.75 : 0.28} stroke={hsl(265, 60, 35)} strokeWidth={on ? 2.6 : 1.4} strokeDasharray={on ? undefined : '3 2'} /></g>; })}
        </svg>
        <div className="min-w-0 space-y-3">
          {quiz && <><p className="rounded-xl bg-muted/60 p-3 text-sm"><b>{a.t}.</b> Where does it sit?</p><p className="text-xs text-muted-foreground" aria-live="polite">{q.ok} of {q.n} right. Tap the map or a name.</p></>}
          <div className="flex flex-wrap gap-1.5">{ids.map((id) => <Chip key={id} on={quiz ? q.guess === id : p === id} disabled={quiz && !!q.guess} tone={quiz && q.guess ? (id === a.p ? 'right' : id === q.guess ? 'wrong' : undefined) : undefined} onClick={() => tap(id)}>{PLACE[id].l}</Chip>)}</div>
          {S && <div className="rounded-xl border p-3" aria-live="polite"><div className="font-semibold">{S.l}</div><ul className="mt-1 space-y-1 text-sm">{S.who.map((w) => <li key={w.n}><Go id={w.id}>{w.n}</Go>: {w.t}</li>)}</ul></div>}
          {quiz && q.guess && <Next onClick={q.next}>Next tumor</Next>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 4c. feet or fibrils ───────────── */
const PLAN: { k: string; l: string; ab: string; ep: string }[] = [
  { k: 'ema', l: 'EMA', ab: 'membranes in most cells', ep: 'dots and small rings' }, { k: 'gfap', l: 'GFAP', ab: 'weak, few cells', ep: 'strong in the fibrillary halo' }, { k: 'olig2', l: 'OLIG2', ab: 'usually positive', ep: 'usually negative' }, { k: 'l1cam', l: 'L1CAM', ab: 'negative', ep: 'positive in about two thirds above the tentorium' }, { k: 's100', l: 'S100', ab: 'positive', ep: 'positive: no help' }, { k: 'fish', l: 'MN1 break-apart FISH', ab: 'split signals', ep: 'joined signals' },
];
function Fish({ split, seed }: { split: boolean; seed: number }) {
  const R = rng(seed * 7 + 1); const cells = Array.from({ length: 12 }, (_, i) => ({ x: 30 + (i % 6) * 60 + R() * 8, y: 36 + Math.floor(i / 6) * 62 + R() * 8, a: R() * 3, s: split && R() < 0.85 }));
  return <svg viewBox="0 0 360 138" className="h-auto w-full rounded-lg" role="img" aria-label={split ? 'FISH with split signals' : 'FISH with joined signals'}><title>{split ? 'MN1 break-apart FISH, split' : 'MN1 break-apart FISH, intact'}</title><rect width={360} height={138} fill="hsl(230 40% 8%)" />{cells.map((c, i) => <g key={i} transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) rotate(${(c.a * 57).toFixed(0)})`}><ellipse rx={24} ry={20} fill="hsl(225 70% 32%)" /><circle cx={-9} cy={-5} r={3.4} fill="hsl(0 90% 60%)" /><circle cx={-5} cy={-4} r={3.4} fill="hsl(120 80% 50%)" />{c.s ? <><circle cx={9} cy={-9} r={3.4} fill="hsl(0 90% 60%)" /><circle cx={4} cy={11} r={3.4} fill="hsl(120 80% 50%)" /></> : <><circle cx={8} cy={7} r={3.4} fill="hsl(0 90% 60%)" /><circle cx={12} cy={8} r={3.4} fill="hsl(120 80% 50%)" /></>}</g>)}</svg>;
}
function Mn1Planner() {
  const q = useQuiz<'ab' | 'ep'>(1); const c = useMemo(() => { const R = rng(q.seed * 19 + 2); R(); const ab = R() < 0.5; return { ab, l1: R() < 2 / 3, age: 4 + Math.floor(R() * 18), girl: R() < (ab ? 0.9 : 0.5) }; }, [q.seed]); const [got, setGot] = useState<string[]>([]); const [st, setSt] = useState('he'); const right = c.ab ? 'ab' : 'ep'; const make = useMemo(() => (c.ab ? undefined : epMake(c.l1)), [c]); const order = (k: string) => { if (!got.includes(k)) setGot([...got, k]); if (k !== 'fish') setSt(k); };
  return (
    <Frame id="mn1-vs-ependymoma" title="Stout feet or fine fibrils?" sub="Cells circle vessels in both. Plan the shortest way to astroblastoma or ependymoma." src={['gc-hir', 'gc-fud']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope tissue={c.ab ? 'astroblastoma' : `gc-ep-${c.l1 ? 'z' : 'o'}`} make={make} seed={q.seed} stains={['he', ...got.filter((k) => k !== 'fish')]} stain={st} onStain={setSt} labels={!!q.guess} start={{ x: 170, y: 120, w: 380 }} title={`Perivascular tumor number ${q.seed}`}>{got.includes('fish') && <Fish split={c.ab} seed={q.seed} />}</Scope>
        <div className="min-w-0 space-y-3">
          <p className="rounded-xl bg-muted/60 p-3 text-sm"><b>{c.girl ? 'Girl' : 'Boy'}, {c.age}.</b> Sharply bordered cerebral mass, partly cystic.</p>
          <div><div className="mb-1 text-sm font-medium">Order ({got.length} used)</div><div className="flex flex-wrap gap-1.5">{PLAN.map((p) => <Chip key={p.k} on={got.includes(p.k)} onClick={() => order(p.k)}>{p.l}</Chip>)}</div></div>
          {got.length > 0 && <div className="overflow-x-auto"><table className="w-full text-xs"><thead><tr className="text-left text-muted-foreground"><th className="py-1 pr-2 font-medium">Test</th><th className="py-1 pr-2 font-medium">Astroblastoma</th><th className="py-1 font-medium">Ependymoma</th></tr></thead><tbody>{PLAN.filter((p) => got.includes(p.k)).map((p) => <tr key={p.k} className="border-t"><td className="py-1 pr-2 font-semibold">{p.l}</td><td className="py-1 pr-2">{p.ab}</td><td className="py-1">{p.ep}</td></tr>)}</tbody></table></div>}
          <Guess q={q} right={right} ask="Your diagnosis" options={[{ v: 'ab', l: 'Astroblastoma' }, { v: 'ep', l: 'Ependymoma' }]} />
          {q.guess && <><Verdict tone={q.guess === right ? 'ok' : 'warn'} title={c.ab ? 'Astroblastoma' : 'Supratentorial ependymoma'}>{c.ab ? `Broad feet, clear gaps between them, thick glassy walls.${got.includes('fish') ? ' The split signal proves the MN1 break.' : ' Order MN1 testing: the name needs it.'} No WHO grade is fixed.` : `A halo of fine fibrils, thin vessel walls, round speckled nuclei.${c.l1 ? ' L1CAM is positive, which points to a ZFTA fusion.' : ' L1CAM is negative here, as in about one third: look for YAP1 or another fusion.'}`}</Verdict><Next onClick={() => { q.next(); setGot([]); setSt('he'); }} /></>}
        </div>
      </div>
      <Model>Antibody shares come from a series of 8 astroblastomas and its review of ependymoma. Age and sex are made up in the published range.</Model>
    </Frame>
  );
}

export const TOOLS_GC: Record<string, () => ReactElement> = {
  'biphasic-slider': () => <Biphasic />,
  'braf-fusion': () => <BrafFusion />,
  'benign-but-scary': () => <BenignButScary />,
  'ugly-not-deadly': () => <UglyNotDeadly />,
  'pxa-grader': () => <PxaGrader />,
  'reticulin-trainer': () => <ReticulinTrainer />,
  'mtor-brake': () => <MtorBrake />,
  'tsc-brain': () => <TscBrain />,
  'sega-watch': () => <SegaWatch />,
  'rare-lineup': () => <RareLineup />,
  'third-ventricle-map': () => <ThirdVentricleMap />,
  'mn1-vs-ependymoma': () => <Mn1Planner />,
};
