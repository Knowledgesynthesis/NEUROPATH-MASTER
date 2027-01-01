/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { pathOf } from '@/lib/plot';
import { Crowd } from '@/components/care/Crowd';
import { BrainMap, type Lesion as Spot } from '@/components/micro/BrainMap';
import { Scope } from '@/components/micro/Scope';
import { Slide, type Hit } from '@/components/micro/Slide';
import type { Build } from '@/micro/tissue';
import { ANGIO, DMGC, EPN, G34E, angiocentric, dmgMake, embryonalMake, gpEpMake, stained } from '@/micro/recipes/gp';
import { mpnst } from '@/micro/recipes/nv';
import { useClock } from '@/lib/useClock';
import { rng } from '@/lib/skin';
import { cn } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import { BLANK, BLUE, DIPG, HITS, TAILS, along, angioCase, blueCase, chromatin, crowd, erk, findType, hggCase, labeled, marked, midCase, pairCase, readPair, signalLeft, type Angio, type Block, type Blue, type Drug, type Found, type Kin, type Lesion, type Mode, type PairDx, type Risk, type Site, type Sub, type Type } from '@/lib/clinical/gp';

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
const Row = ({ tag, ok, children }: { tag: string; ok: boolean; children: ReactNode }) => <li className="flex gap-2"><span className={cn('mt-0.5 h-5 shrink-0 rounded px-1.5 text-xs font-bold leading-5', ok ? 'bg-emerald-500/20' : 'bg-rose-500/20')}>{tag}</span><span className="min-w-0">{children}</span></li>;

/* ───────────── 1a. the K27 switch ───────────── */
type Pred = 'no-kept' | 'yes-lost' | 'no-lost' | 'yes-kept';
const PRED: { v: Pred; l: string }[] = [{ v: 'no-kept', l: 'K27M off, H3K27me3 kept' }, { v: 'yes-lost', l: 'K27M on, H3K27me3 lost' }, { v: 'no-lost', l: 'K27M off, H3K27me3 lost' }, { v: 'yes-kept', l: 'K27M on, H3K27me3 kept' }];
const SWITCH: Record<Mode, { l: string; right: Pred; say: string; fits: ReactNode }> = {
  normal: { l: 'Normal histone', right: 'no-kept', say: 'PRC2 lands on an island, writes me3 on lysine 27, and the mark itself calls it to the next histone. The gaps fill up.', fits: <>Every normal nucleus is brown with the H3K27me3 stain. So is a diffuse glioma with intact K27, and so is H3- and IDH-wildtype <Go id="child-high-grade">high-grade glioma of childhood</Go>.</> },
  k27m: { l: 'H3 K27M', right: 'yes-lost', say: 'Some tails carry methionine (M) in place of lysine. M sticks in the active pocket of EZH2. PRC2 is caught, and the mark stops spreading, also on the normal tails.', fits: <>Brown for the mutant protein, blue for the lost mark: the classic pair. In a diffuse midline tumor it makes the diagnosis and grade 4.</> },
  ezhip: { l: 'EZHIP protein', right: 'no-lost', say: 'No histone is mutated. The EZHIP protein carries a stretch that looks like K27M and blocks the same pocket.', fits: <>The K27M stain is negative, yet the mark is gone. Stain or sequence for EZHIP and EGFR. The same mechanism runs posterior fossa group A <Go id="ependymoma">ependymoma</Go>.</> },
  g34: { l: 'H3 G34R', right: 'no-kept', say: 'The change sits seven places further along the tail. It disturbs the mark on lysine 36 of that tail. PRC2 and K27 go on as usual.', fits: <>K27M negative and H3K27me3 kept do not mean "no histone mutation". In a hemispheric tumor of a teenager ask for G34.</> },
};
function K27Switch() {
  const [mode, setMode] = useState<Mode>('k27m'); const [share, setShare] = useState(10); const [pred, setPred] = useState<Pred | null>(null); const clock = useClock({ rate: 1.6, max: 7, start: false }); const t = clock.t; const S = SWITCH[mode];
  const row = chromatin(mode, t, share); const k27 = mode === 'k27m', block = k27 || mode === 'ezhip'; const done = t >= 6.99; const pc = Math.round(marked(mode, t, share) * 100);
  const make = useMemo(() => stained(dmgMake({}), [DMGC.name], { k27m: k27 ? 1 : 0, k27me3: block ? 0 : 1 }), [k27, block]); const key = `gp-sw-${k27 ? 1 : 0}${block ? 1 : 0}`; const pick = (m: Mode) => { setMode(m); setPred(null); clock.setT(0); clock.setRunning(false); };
  const X = (i: number) => 20 + i * 24.6; const stuck = row.findIndex((r) => r.mut); const walker = t < 1 ? 3 : mode === 'k27m' ? Math.max(0, stuck) : mode === 'ezhip' ? 3 : Math.min(TAILS - 1, 3 + Math.floor(t) - 1); const mutN = row.filter((r) => r.mut).length;
  return (
    <Frame id="k27-switch" title="The K27 switch" sub="Change one amino acid, watch the mark stop spreading, then predict what the two stains will show." src={['gp-lewis', 'gp-jain', 'gp-haru', 'gp-venneti']}>
      <Segmented label="What is in the cell?" value={mode} options={(Object.keys(SWITCH) as Mode[]).map((v) => ({ v, l: SWITCH[v].l }))} onChange={pick} />
      <svg viewBox="0 0 360 150" className="mt-3 h-auto w-full" role="img" aria-label={`${S.l}: ${pc} percent of histones marked`}>
        <title>{`Chromatin with ${S.l}, ${pc} percent marked`}</title>
        <path d="M4 112C40 96 60 128 96 112S160 96 196 112S260 128 296 112S340 98 356 110" fill="none" stroke="currentColor" strokeOpacity={0.35} strokeWidth={3} />
        {row.map((r, i) => <g key={i}>
          <path d={`M${X(i)} 104C${X(i) - 5} 92 ${X(i) + 5} 82 ${X(i)} 72`} fill="none" stroke={r.mut ? hsl(mode === 'g34' ? 275 : 350) : hsl(215, 25, 55)} strokeWidth={3} strokeLinecap="round" />
          <circle cx={X(i)} cy={112} r={10} fill={r.island ? hsl(215, 45, 45) : hsl(215, 25, 58)} stroke="hsl(var(--background))" strokeWidth={1.5} />
          {r.mut && <text x={X(i)} y={116} fontSize={11} fontWeight={700} textAnchor="middle" fill="hsl(0 0% 100%)">{mode === 'g34' ? 'R' : 'M'}</text>}
          {r.me3 ? <g fill={hsl(30, 85, 42)}><circle cx={X(i) - 4.6} cy={66} r={3.6} /><circle cx={X(i) + 4.6} cy={66} r={3.6} /><circle cx={X(i)} cy={59} r={3.6} /></g> : <circle cx={X(i)} cy={66} r={3.2} fill="none" stroke="currentColor" strokeOpacity={0.45} />}
        </g>)}
        <g transform={`translate(${Math.min(318, Math.max(42, X(walker)))},0)`}><path d="M-36 22C-36 8 -18 6 0 6S36 8 36 22S20 40 8 40L0 52L-8 40C-20 40 -36 36 -36 22Z" fill={block && t >= 1 ? hsl(350, 55, 45) : hsl(160, 50, 32)} /><text y={21} fontSize={11} fontWeight={700} textAnchor="middle" fill="hsl(0 0% 100%)">PRC2</text><text y={33} fontSize={10} textAnchor="middle" fill="hsl(0 0% 100%)">{block && t >= 1 ? (k27 ? 'stuck on M' : 'plugged') : t >= 1 ? 'writing' : 'EZH2'}</text></g>
        <text x={8} y={144} fontSize={10.5} fill="currentColor">dark beads: islands</text><text x={352} y={144} fontSize={10.5} textAnchor="end" fill="currentColor">{`three dots = me3, ${pc}% marked`}</text>
      </svg>
      <div className="mt-1 flex flex-wrap items-center gap-2"><Button variant="soft" onClick={() => { if (done) clock.setT(0); clock.setRunning(!clock.running); }}>{clock.running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {clock.running ? 'Pause' : done ? 'Play again' : 'Refill the marks'}</Button><Button variant="ghost" onClick={clock.reset}><RotateCcw className="h-4 w-4" /> Reset</Button><span className="text-xs text-muted-foreground">After each cell division the marks must be written again.</span></div>
      {k27 && <div className="mt-3"><Slider label="Mutant tails among all H3" value={share} min={5} max={30} step={5} unit="%" onChange={setShare} hint={`${mutN} of ${TAILS} beads here. Measured in pontine gliomas: 4 to 18%.`} /></div>}
      <p className="mt-2 min-h-[3.5rem] text-sm" aria-live="polite">{S.say}{k27 ? ' A few mutant histones are enough: the rest of the chromatin loses the mark with them.' : ''}</p>
      <div className="mt-2 border-t pt-3">
        <div className="mb-1.5 text-sm font-medium">What will the two stains show in the tumor?</div>
        <div className="flex flex-wrap gap-1.5">{PRED.map((p) => <Chip key={p.v} on={pred === p.v} disabled={!!pred} tone={pred ? (p.v === S.right ? 'right' : p.v === pred ? 'wrong' : undefined) : undefined} onClick={() => setPred(p.v)}>{p.l}</Chip>)}</div>
        {pred ? <div className="mt-3 space-y-3" aria-live="polite"><div className="grid grid-cols-3 gap-2">{([['he', 'H&E'], ['k27m', 'H3 K27M'], ['k27me3', 'H3K27me3']] as const).map(([s, l]) => <figure key={s}><Slide tissue={key} make={make} seed={4} stain={s} view={{ x: 400, y: 50, w: 230 }} bar={false} title={`${l}, ${S.l}`} /><figcaption className="mt-1 text-xs">{l}</figcaption></figure>)}</div>
          <Verdict tone={pred === S.right ? 'ok' : 'warn'} title={PRED.find((p) => p.v === S.right)?.l ?? ''}>{S.fits} Vessel and neuron nuclei keep the mark in every version: that is your built-in control.</Verdict></div> : <p className="mt-2 text-sm text-muted-foreground">Choose first. The slides appear after your answer.</p>}
      </div>
      <Model>A teaching model of 14 nucleosomes. In the real genome some mark also stays at the islands of tumor cells, too little for the stain to show.</Model>
    </Frame>
  );
}

/* ───────────── 1b. midline map ───────────── */
type Place = 'pons' | 'thalamus' | 'both' | 'cord' | 'cerebellum';
const PLACE: Record<Place, { l: string; spot: Spot[]; view: 'midline' | 'coronal'; who: string; mix: [string, number, number][]; out: string; surg: string }> = {
  pons: { l: 'Pons', view: 'midline', spot: [{ x: 199, y: 190, r: 19, kind: 'tumor' }], who: 'Child, median age 6.5 years', mix: [['H3.3 K27M', 63, 345], ['H3.1 K27M', 21, 30], ['no K27M: EZHIP or none', 16, 215]], out: 'Median survival 10.8 months, 5.2% alive at 2 years.', surg: 'Cannot be removed. A needle biopsy is possible: in 50 children no death, 1 lasting deficit, enough tissue in 92%.' },
  thalamus: { l: 'One thalamus', view: 'coronal', spot: [{ x: 199, y: 129, r: 19, kind: 'tumor' }], who: 'Child of about 10, teenager or adult', mix: [['H3.3 K27M', 60, 345], ['other', 40, 215]], out: 'Median 13.5 months for all non-pontine midline tumors, 21.4% alive at 2 years.', surg: 'Biopsy or partial removal. Calcium or a solid part: ask for BRAF V600E and FGFR1, whose tumors run longer.' },
  both: { l: 'Both thalami', view: 'coronal', spot: [{ x: 160, y: 129, r: 18, kind: 'tumor' }, { x: 200, y: 129, r: 18, kind: 'tumor' }], who: 'Mostly a child', mix: [['EGFR mutation', 67, 265], ['EGFR not mutated', 33, 215]], out: 'Poor, in the range of the other types.', surg: 'Biopsy. H3K27me3 is lost in all; the K27M stain is positive in only about a quarter. Sequence EGFR.' },
  cord: { l: 'Spinal cord', view: 'midline', spot: [{ x: 207, y: 258, r: 11, kind: 'tumor' }], who: 'Child or adult', mix: [['H3.3 K27M is the usual change', 100, 345]], out: 'In 52 adults, 7 of the 10 early distant spreads began in the cord.', surg: 'Biopsy or partial removal. Image the whole neuraxis.' },
  cerebellum: { l: 'Cerebellum', view: 'midline', spot: [{ x: 252, y: 190, r: 18, kind: 'tumor' }], who: 'Rare, any age', mix: [['H3.3 K27M is the usual change', 100, 345]], out: 'Few cases. First exclude an ependymoma or a circumscribed tumor with K27M.', surg: 'Show diffuse growth (trapped axons on neurofilament) before you sign.' },
};
const SUBS: { v: Sub; l: string }[] = [{ v: 'h33', l: 'H3.3 K27M' }, { v: 'h31', l: 'H3.1 or H3.2 K27M' }, { v: 'egfr', l: 'EGFR-mutant' }, { v: 'ezhip', l: 'H3-wildtype, EZHIP' }, { v: 'co', l: 'K27M plus BRAF or FGFR1' }];
function MidlineMap() {
  const [p, setP] = useState<Place>('pons'); const [yr, setYr] = useState(1); const q = useQuiz<Sub>(1); const c = useMemo(() => midCase(q.seed), [q.seed]); const P = PLACE[p]; let at = 0; const alive = along(DIPG, yr);
  return (
    <Frame id="midline-map" title="Where it grows, and which type" sub="Tap a place. Then read generated patients and name the molecular type." src={['gp-mackay', 'gp-sievers', 'gp-hoffman', 'gp-auffret', 'gp-gupta', 'gp-adspread']}>
      <div className="flex flex-wrap gap-1.5">{(Object.keys(PLACE) as Place[]).map((k) => <Chip key={k} on={p === k} onClick={() => setP(k)}>{PLACE[k].l}</Chip>)}</div>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <BrainMap view={P.view} lesions={P.spot} onPick={(id) => { if (id === 'pons' || id === 'midbrain' || id === 'medulla') setP('pons'); else if (id === 'thalamus') setP('thalamus'); else if (id === 'cord' || id === 'cerebellum') setP(id); }} title={`Diffuse midline glioma: ${P.l}`} />
        <div className="min-w-0 space-y-3" aria-live="polite">
          <p className="text-sm"><b>{P.l}.</b> {P.who}.</p>
          <div><svg viewBox="0 0 300 26" className="h-auto w-full" role="img" aria-label={P.mix.map((m) => `${m[0]} ${m[1]} percent`).join(', ')}><title>{`Molecular mix, ${P.l}`}</title>{P.mix.map(([l, v, h]) => { const x = at; at += v * 3; return <rect key={l} x={x} y={2} width={Math.max(0, v * 3 - 1.5)} height={22} rx={4} fill={hsl(h, 60, 48)} />; })}</svg>
            <ul className="mt-1 space-y-0.5 text-xs">{P.mix.map(([l, v, h]) => <li key={l} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: hsl(h, 60, 48) }} />{l}{v < 100 ? `: ${v}%` : ''}</li>)}</ul></div>
          <p className="text-sm">{P.out}</p><p className="text-sm">{P.surg}</p>
        </div>
      </div>
      <div className="mt-4 grid gap-4 border-t pt-4 md:grid-cols-2">
        <div><Slider label="Years after the diagnosis of a pontine glioma" value={yr} min={0} max={5} step={0.5} onChange={setYr} hint="1,008 children and young adults in the international registry" /><div className="mt-2"><Crowd groups={[{ count: alive, label: 'alive', hue: 150 }]} title={`${Math.round(alive)} of 100 alive at ${yr} years`} /></div></div>
        <Plot x={[0, 5]} y={[0, 100]} xTicks={[0, 1, 2, 3, 4, 5]} yTicks={[0, 25, 50, 75, 100]} xLabel="years" yLabel="% alive" h={200} title="Survival with pontine glioma">{(sx, sy) => <><path d={pathOf(DIPG, sx, sy)} fill="none" stroke={hsl(340)} strokeWidth={2.4} />{DIPG.map(([a, b]) => <circle key={a} cx={sx(a)} cy={sy(b)} r={3} fill={hsl(340)} />)}<circle cx={sx(yr)} cy={sy(alive)} r={6} fill="none" stroke="currentColor" strokeWidth={2} /></>}</Plot>
      </div>
      <div className="mt-4 space-y-3 border-t pt-4">
        <p className="rounded-xl bg-muted/60 p-3 text-sm"><b>Patient {q.seed}, age {c.age}.</b> Tumor in the {c.site}. {c.mri} Biopsy: diffuse astrocytic glioma, H3K27me3 lost. Sequencing: <b>{c.genes}</b>.</p>
        <Guess q={q} right={c.right} ask="Which type?" options={SUBS} />
        {q.guess && <><Verdict tone={q.guess === c.right ? 'ok' : 'warn'} title={SUBS.find((s) => s.v === c.right)?.l ?? ''}>{c.why}</Verdict><Next onClick={q.next}>Next patient</Next></>}
      </div>
      <Model>H3-3A (old name H3F3A) makes H3.3. H3C2 and H3C3 (old names HIST1H3B and HIST1H3C) make H3.1. The points between registry years are joined by straight lines. The mix of patients is made up.</Model>
    </Frame>
  );
}

/* ───────────── 1c. reading the pair ───────────── */
const PAIR: { v: PairDx; l: string; why: ReactNode }[] = [
  { v: 'dmg', l: 'Diffuse midline glioma, K27M', why: 'Mutant protein on, mark off, normal nuclei keep the mark, growth between fibers and neurons. Integrated diagnosis: diffuse midline glioma, H3 K27-altered, grade 4. Add TP53, ACVR1, PDGFRA, BRAF and FGFR1.' },
  { v: 'ezhip', l: 'Diffuse midline glioma without K27M', why: 'The mark is gone in the tumor only, K27M is negative, and the cells infiltrate and carry OLIG2. Test EZHIP and EGFR. It is still H3 K27-altered and grade 4. The dordaviprone label asks for the K27M mutation, so it does not cover this child.' },
  { v: 'wild', l: 'Not H3 K27-altered', why: 'K27M negative and the mark kept. Look for another type: BRAF, FGFR1, MYB, IDH, or a pediatric high-grade glioma by methylation.' },
  { v: 'fail', l: 'Failed stain: repeat', why: 'Even the vessels and neurons are blue with H3K27me3. They must be brown. Nothing can be read from this slide, also not "lost".' },
  { v: 'pfa', l: 'Group A ependymoma', why: 'Round even cells with a nucleus-free halo round each vessel, a fourth-ventricle mass in a small child, K27M negative, mark lost. EZHIP does this too. OLIG2 is nearly absent, EMA gives dots. Even a K27M in this picture (about 4%) stays ependymoma.' },
  { v: 'mpnst', l: 'Malignant nerve sheath tumor', why: 'Spindle cells in bundles, outside the brain substance. Here the mark is lost because PRC2 itself is broken (SUZ12 or EED). A lost mark alone never means glioma.' },
];
const pairMake = (d: PairDx): ((b: Build) => void) => (d === 'pfa' ? gpEpMake(92, { k27me3: 0 }) : d === 'mpnst' ? (b) => mpnst(b) : d === 'ezhip' ? stained(dmgMake({}), [DMGC.name], { k27m: 0, k27me3: 0 }) : d === 'wild' ? stained(dmgMake({ load: 0.8 }), [DMGC.name], { k27m: 0, k27me3: 1 }) : d === 'fail' ? stained(dmgMake({}), [DMGC.name], { k27m: 0, k27me3: 0 }, { k27me3: 0 }) : dmgMake({ load: 1.1 }));
const PSITE: Record<PairDx, string[]> = { dmg: ['pons', 'thalamus'], ezhip: ['thalamus', 'pons'], wild: ['thalamus', 'midbrain'], fail: ['pons', 'thalamus'], pfa: ['fourth ventricle'], mpnst: ['cervical nerve root beside the cord'] };
function K27Pairs() {
  const q = useQuiz<PairDx>(1); const c = useMemo(() => pairCase(q.seed), [q.seed]); const [st, setSt] = useState('he'); const make = useMemo(() => pairMake(c.dx), [c.dx]); const A = PAIR.find((p) => p.v === c.dx); const [m, setM] = useState(false); const [k, setK] = useState(false); const [v, setV] = useState(true); const r = readPair(m, k, v);
  return (
    <Frame id="k27-pairs" title="Read the pair" sub="Endless biopsies, two stains each. Check the control first, then the pair, then the growth pattern." src={['gp-bechet', 'gp-pajtler', 'gp-vcs', 'gp-rgnt', 'gp-fda']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope tissue={`gp-pair-${c.dx}`} make={make} seed={q.seed} stains={['he', 'k27m', 'k27me3', 'olig2', 'ema']} stain={st} onStain={setSt} labels={!!q.guess} title={`Biopsy number ${q.seed}`} />
        <div className="min-w-0 space-y-3">
          <p className="rounded-xl bg-muted/60 p-3 text-sm"><b>Age {c.age}.</b> Mass in the {PSITE[c.dx][q.seed % PSITE[c.dx].length]}.</p>
          <Guess q={q} right={c.dx} ask="Your reading" options={PAIR.map(({ v: a, l }) => ({ v: a, l }))} />
          {q.guess && <><Verdict tone={q.guess === c.dx ? 'ok' : 'stop'} title={A?.l ?? ''}>{A?.why}</Verdict><Next onClick={() => { q.next(); setSt('he'); }} /></>}
        </div>
      </div>
      <div className="mt-4 border-t pt-4">
        <div className="mb-2 text-sm font-medium">The reading rule: flip the results</div>
        <div className="grid gap-2 sm:grid-cols-3"><Toggle label="K27M positive in tumor" on={m} onChange={setM} /><Toggle label="H3K27me3 kept in tumor" on={k} onChange={setK} /><Toggle label="H3K27me3 kept in vessels" on={v} onChange={setV} /></div>
        <div className="mt-2"><Verdict tone={r === 'k27m' ? 'ok' : r === 'kept' ? 'info' : 'warn'} title={{ repeat: 'Repeat the stain', k27m: 'H3 K27M confirmed', conflict: 'The two stains disagree', 'lost-only': 'Lost mark, no mutation', kept: 'K27 is intact' }[r]}>{{ repeat: 'The built-in control failed. Do not report.', k27m: 'Diffuse glioma in the midline: grade 4. Sharp border, piloid cells, neurocytic rosettes or ependymal halos: think again before you write grade 4.', conflict: 'A true K27M nearly always loses the mark. Repeat both stains and sequence H3-3A, H3C2 and H3C3.', 'lost-only': 'In a diffuse midline glioma: EZHIP or EGFR type. In an ependymoma: group A. In a spindle tumor of a nerve: MPNST. The pattern on H&E decides which.', kept: 'Not H3 K27-altered. In a hemispheric tumor of a teenager still test G34.' }[r]}</Verdict></div>
      </div>
    </Frame>
  );
}
/* ───────────── 2a. the finder ───────────── */
const TYPES: Record<Type, { l: string; short: string; tissue: string; why: string; next: string }> = {
  dmg: { l: 'Diffuse midline glioma, H3 K27-altered', short: 'DMG', tissue: 'dmg', why: 'Midline, infiltrating, and the K27 mark is gone. Nothing else can outrank that.', next: 'H3-3A, H3C2, H3C3, EGFR, TP53, ACVR1, PDGFRA, BRAF, FGFR1. Grade 4 whatever the histology.' },
  dhg: { l: 'Diffuse hemispheric glioma, H3 G34-mutant', short: 'G34', tissue: 'g34-glioma', why: 'Hemispheric, and codon 34 of H3-3A is changed. OLIG2 is usually negative, ATRX lost, p53 strong.', next: 'Confirm by sequencing, test MGMT and PDGFRA. Grade 4.' },
  astro: { l: 'Astrocytoma, IDH-mutant', short: 'IDH', tissue: 'astro3', why: 'IDH is mutated: an adult-type tumor, also in a teenager.', next: 'CDKN2A/B for the grade. If ATRX is kept, mismatch repair stains.' },
  infant: { l: 'Infant-type hemispheric glioma', short: 'Infant', tissue: 'infant-glioma', why: 'Small child, hemisphere, and a kinase fusion drives it. No grade is fixed by WHO.', next: 'Name both partners by RNA sequencing. The kinase chooses the drug.' },
  wt: { l: 'Diffuse pediatric-type high-grade glioma, H3-wildtype and IDH-wildtype', short: 'WT', tissue: 'gp-mmr', why: 'H3 and IDH are normal, the patient is under 25, and PDGFRA, EGFR or MYCN is changed.', next: 'DNA methylation is required. Without it, add NOS. Mismatch repair stains in every one.' },
  braf: { l: 'BRAF V600E glioma: not yet this family', short: 'BRAF', tissue: 'pxa', why: 'V600E in a young hemispheric glioma points to pleomorphic xanthoastrocytoma or epithelioid glioblastoma first.', next: 'CDKN2A/B, reticulin, and methylation.' },
  gbm: { l: 'Glioblastoma, IDH-wildtype', short: 'GBM', tissue: 'gbm', why: 'Age 40 or more, H3 and IDH normal: the adult disease is far more likely.', next: 'EGFR, TERT promoter, 7 and 10.' },
  open: { l: 'No type yet', short: '?', tissue: 'gp-mapk', why: 'Nothing in the panel decides. Between 25 and 40, PDGFRA, EGFR or MYCN alone must not be used to name the pediatric type.', next: 'DNA methylation and a fusion panel.' },
};
const GATES = ['Midline and K27 mark lost?', 'IDH mutant?', 'Hemispheric and G34 mutant?', 'Under 5 with a kinase fusion?', 'BRAF V600E?', 'Under 25 with PDGFRA, EGFR, MYCN?'];
const HPRE: { l: string; f: Found }[] = [{ l: 'Pons, age 6', f: { ...BLANK, age: 6, site: 'mid', k27m: true, me3: false, p53: true } }, { l: 'Parietal, 17', f: { ...BLANK, age: 17, g34: true, olig2: false, atrx: false, p53: true } }, { l: 'Newborn', f: { ...BLANK, age: 0.2, fusion: 'ALK' } }, { l: 'Giant cells, 9', f: { ...BLANK, age: 9, amp: 'PDGFRA', mmr: false, p53: true } }];
const SITE: { v: Site; l: string }[] = [{ v: 'hemi', l: 'Hemisphere' }, { v: 'mid', l: 'Midline' }, { v: 'pf', l: 'Cerebellum' }];
function HggFinder() {
  const [f, setF] = useState<Found>(HPRE[1].f); const q = useQuiz<Type>(1); const [quiz, setQuiz] = useState(false); const F = quiz ? hggCase(q.seed) : f; const r = findType(F); const T = TYPES[r.type]; const open = !quiz || !!q.guess; const set = (x: Partial<Found>) => { setQuiz(false); setF({ ...F, ...x }); };
  const fact: [string, string, boolean][] = [['H3 K27M', F.k27m ? 'positive' : 'negative', F.k27m], ['H3K27me3', F.me3 ? 'kept' : 'lost', !F.me3], ['H3 G34R', F.g34 ? 'positive' : 'negative', F.g34], ['IDH1 R132H', F.idh ? 'positive' : 'negative', F.idh], ['OLIG2', F.olig2 ? 'positive' : 'negative', !F.olig2], ['ATRX', F.atrx ? 'kept' : 'lost', !F.atrx], ['p53', F.p53 ? 'strong' : 'weak', F.p53], ['Fusion', F.fusion || 'none', !!F.fusion], ['Gene gain', F.amp || 'none', !!F.amp], ['BRAF V600E', F.v600 ? 'positive' : 'negative', F.v600], ['Repair proteins', F.mmr ? 'kept' : 'lost', !F.mmr]];
  return (
    <Frame id="child-hgg-finder" title="Which high-grade glioma?" sub="Six gates in a fixed order. Set the findings and see which gate opens, or sign out generated patients." src={['gp-who', 'gp-c11', 'gp-mackay', 'gp-gianno', 'gp-ihg26']}>
      <div className="flex flex-wrap gap-1.5">{HPRE.map((p) => <Chip key={p.l} on={!quiz && f === p.f} onClick={() => { setQuiz(false); setF(p.f); }}>{p.l}</Chip>)}<Button variant="soft" onClick={() => { if (quiz || q.guess) q.next(); setQuiz(true); }}><Shuffle className="h-4 w-4" /> Test me</Button></div>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          {quiz ? <p className="rounded-xl bg-muted/60 p-3 text-sm"><b>Patient {q.seed}, age {F.age < 1 ? `${Math.round(F.age * 12)} months` : F.age}.</b> High-grade diffuse glioma, {F.site === 'hemi' ? 'cerebral hemisphere' : F.site === 'mid' ? 'midline' : 'cerebellum'}.</p> : <><Slider label="Age" value={F.age < 1 ? 0 : Math.round(F.age)} min={0} max={60} unit=" years" onChange={(v) => set({ age: v })} /><Segmented label="Site" value={F.site} options={SITE} onChange={(v) => set({ site: v })} /></>}
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">{fact.map(([l, v, hot]) => { const body = <><span className="block text-xs text-muted-foreground">{l}</span><span className={cn('block text-sm', hot && 'font-bold')}>{v}</span></>; const k = `rounded-xl border px-2.5 py-1.5 text-left ${hot ? 'border-primary bg-primary/10' : ''}`; if (quiz) return <div key={l} className={k}>{body}</div>;
            const go = () => set(l === 'H3 K27M' ? { k27m: !F.k27m, me3: F.k27m ? F.me3 : false } : l === 'H3K27me3' ? { me3: !F.me3 } : l === 'H3 G34R' ? { g34: !F.g34 } : l === 'IDH1 R132H' ? { idh: !F.idh } : l === 'OLIG2' ? { olig2: !F.olig2 } : l === 'ATRX' ? { atrx: !F.atrx } : l === 'p53' ? { p53: !F.p53 } : l === 'Fusion' ? { fusion: F.fusion ? '' : 'ALK' } : l === 'Gene gain' ? { amp: ({ '': 'EGFR', EGFR: 'PDGFRA', PDGFRA: 'MYCN', MYCN: '' } as const)[F.amp] } : l === 'BRAF V600E' ? { v600: !F.v600 } : { mmr: !F.mmr }); return <button key={l} type="button" onClick={go} className={cn(k, 'hover:bg-muted')}>{body}</button>; })}</div>
          {!quiz && <p className="text-xs text-muted-foreground">Tap a result to change it.</p>}
          {quiz && <Guess q={q} right={r.type} ask="Your diagnosis" options={(['dmg', 'dhg', 'infant', 'wt', 'astro', 'braf'] as Type[]).map((v) => ({ v, l: { dmg: 'Diffuse midline, K27-altered', dhg: 'Hemispheric, G34-mutant', infant: 'Infant-type hemispheric', wt: 'Pediatric-type, H3 and IDH wildtype', astro: 'Astrocytoma, IDH-mutant', braf: 'BRAF V600E: think PXA', gbm: '', open: '' }[v] }))} />}
        </div>
        <div className="min-w-0 space-y-3">
          <svg viewBox="0 0 330 222" className="h-auto w-full" role="img" aria-label={open ? `Gate ${r.gate} decides: ${T.l}` : 'Six gates, answer hidden'}>
            <title>{open ? `Gate ${r.gate}: ${T.l}` : 'Six gates'}</title><path d="M20 6V216" stroke="currentColor" strokeOpacity={0.3} strokeWidth={3} />
            {open && <path d={`M20 6V${18 + (r.gate - 1) * 36}`} stroke="hsl(var(--primary))" strokeWidth={4} />}
            {GATES.map((g, i) => { const on = open && r.gate === i + 1, past = open && r.gate > i + 1; return <g key={g} transform={`translate(0,${i * 36})`}><rect x={40} y={4} width={284} height={28} rx={9} fill={on ? 'hsl(var(--primary))' : 'hsl(var(--muted))'} stroke="currentColor" strokeOpacity={on ? 0 : 0.2} /><text x={50} y={22} fontSize={12} fontWeight={on ? 700 : 400} fill={on ? 'hsl(var(--primary-foreground))' : 'currentColor'}>{g}</text><text x={314} y={22} fontSize={11} textAnchor="end" fill={on ? 'hsl(var(--primary-foreground))' : 'currentColor'}>{on ? (['gbm', 'open'].includes(r.type) ? 'no' : 'yes') : past ? 'no' : ''}</text><circle cx={20} cy={18} r={9} fill={on ? 'hsl(var(--primary))' : 'hsl(var(--background))'} stroke="currentColor" strokeOpacity={0.5} /><text x={20} y={22} fontSize={10.5} textAnchor="middle" fill={on ? 'hsl(var(--primary-foreground))' : 'currentColor'}>{i + 1}</text></g>; })}
          </svg>
          {open && <div aria-live="polite" className="space-y-2"><Verdict tone={quiz ? (q.guess === r.type ? 'ok' : 'warn') : r.type === 'open' ? 'warn' : 'info'} title={T.l}>{T.why} <b>Next:</b> {T.next}{!F.mmr && r.type !== 'infant' ? ' Repair proteins are lost: ask about café-au-lait spots and family cancers, offer germline testing. Such tumors resist temozolomide and may answer to immune checkpoint drugs.' : ''}</Verdict>
            <div className="w-2/3"><Slide tissue={T.tissue} seed={3} view={{ x: 120, y: 90, w: 380 }} title={T.l} /></div>{quiz && <Next onClick={q.next}>Next patient</Next>}</div>}
        </div>
      </div>
      <Model>The order is a teaching rule, built from the WHO definitions and cIMPACT-NOW update 11. A rare tumor can carry two of these changes.</Model>
    </Frame>
  );
}

/* ───────────── 2b. the fusion and its drug ───────────── */
const KIN: { v: Kin; n: number; h: number; p: string }[] = [{ v: 'ALK', n: 67, h: 20, p: 'PPP1CB, EML4, CLIP2' }, { v: 'NTRK', n: 32, h: 265, p: 'ETV6, TPM3' }, { v: 'ROS1', n: 29, h: 160, p: 'GOPC, others' }, { v: 'MET', n: 13, h: 340, p: 'several' }];
const DRUGS = Object.keys(HITS) as Drug[];
function FusionDrug() {
  const [k, setK] = useState<Kin>('NTRK'); const [d, setD] = useState<Drug | ''>(''); const [res, setRes] = useState(false); const [age, setAge] = useState(5); const clock = useClock({ rate: 1, start: true }); const K = KIN.find((x) => x.v === k) ?? KIN[0]; const s = signalLeft(k, d, res); const hit = d !== '' && HITS[d].includes(k); const on = d !== '' && labeled(d, k, age); let at = 0; const C = hsl(K.h, 60, 45);
  const say = !d ? 'The partner gene brings two kinases together all the time. They switch each other on without any growth factor, and the signal runs through RAS and MEK without a stop.' : !hit ? `${d} does not fit the ${k} pocket. The signal runs on.` : s > 0.5 ? `The pocket has changed shape after earlier treatment. ${d} no longer fits well. Repotrectinib was built for this: half of 48 adults with solid tumors who had already had a TRK drug responded.` : `${d} sits in the ATP pocket of ${k} and the signal stops.`;
  return (
    <Frame id="fusion-drug" title="The fusion picks the drug" sub="Infant-type hemispheric glioma. Choose the kinase, then the drug, and check the label for the child's age." src={['gp-ihg26', 'gp-clarke', 'gp-laro', 'gp-ofda', 'gp-entr', 'gp-efda', 'gp-rfda', 'gp-lorla']}>
      <svg viewBox="0 0 340 44" className="h-auto w-full" role="img" aria-label="Kinase fusions in 142 infants: ALK 67, NTRK 32, ROS1 29, MET 13, ABL2 1"><title>Kinase fusions in 142 infant-type gliomas</title>{[...KIN.map((x) => ({ l: x.v as string, n: x.n, h: x.h })), { l: '', n: 1, h: 210 }].map((x) => { const w = (x.n / 142) * 340, x0 = at; at += w; return <g key={x.l || 'abl'} onClick={() => { const hitK = KIN.find((y) => y.v === x.l); if (hitK) setK(hitK.v); }} className="cursor-pointer"><rect x={x0} y={2} width={Math.max(1, w - 2)} height={24} rx={4} fill={hsl(x.h, 60, x.l === k ? 42 : 56)} stroke={x.l === k ? 'currentColor' : 'none'} strokeWidth={2} /><text x={x0 + w / 2 - 1} y={18} fontSize={11} fontWeight={700} textAnchor="middle" fill="hsl(0 0% 100%)">{x.l}</text><text x={x0 + w / 2 - 1} y={39} fontSize={10} textAnchor="middle" fill="currentColor">{x.l ? x.n : ''}</text></g>; })}</svg>
      <p className="text-xs text-muted-foreground">142 tumors with a known fusion, out of 164. One carried ABL2.</p>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <svg viewBox="0 0 320 210" className="h-auto w-full" role="img" aria-label={say}>
            <title>{`${k} fusion, ${d || 'no drug'}, signal ${Math.round(s * 100)} percent`}</title>
            <rect x={0} y={0} width={320} height={210} rx={12} className="fill-muted" fillOpacity={0.5} />
            <text x={10} y={18} fontSize={11} fill="currentColor">inside the cell</text>
            {[0, 1].map((i) => <g key={i} transform={`translate(${i * 66},0)`}><path d={`M${92 + i * 8} 34C${i ? 84 : 108} 48 ${i ? 108 : 84} 60 96 74`} stroke={hsl(212, 55, 50)} strokeWidth={9} strokeLinecap="round" fill="none" /><rect x={72} y={74} width={48} height={44} rx={12} fill={C} /><text x={96} y={92} fontSize={11.5} fontWeight={700} textAnchor="middle" fill="hsl(0 0% 100%)">{k}</text><path d="M84 118v-12h24v12z" fill="hsl(var(--background))" />{d && <g transform={`translate(0,${hit ? (s > 0.5 ? 9 : 0) : 26})`}><path d="M86 118v-10h20v10z" fill={hsl(48, 90, 45)} stroke="currentColor" strokeWidth={0.8} /></g>}</g>)}
            <text x={216} y={50} fontSize={10.5} fill="currentColor">partner:</text><text x={216} y={64} fontSize={10.5} fill="currentColor">{K.p}</text>
            {['RAS', 'MEK', 'ERK'].map((t, i) => <g key={t}><rect x={70 + i * 72} y={160} width={50} height={26} rx={13} fill={hsl(18, s > 0.5 ? 70 : 15, s > 0.5 ? 42 : 50)} /><text x={95 + i * 72} y={177} fontSize={11.5} fontWeight={700} textAnchor="middle" fill="hsl(0 0% 100%)">{t}</text>{i < 2 && <path d={`M${122 + i * 72} 173h16`} stroke="currentColor" strokeWidth={2} />}</g>)}
            <path d="M128 122C128 142 100 140 95 158" stroke="currentColor" strokeOpacity={0.4} fill="none" strokeWidth={2} />
            {Array.from({ length: Math.max(1, Math.round(s * 7)) }, (_, i) => { const u = (clock.t * 0.5 + i / 7) % 1; const x = u < 0.35 ? 128 - (u / 0.35) * 33 : 95 + ((u - 0.35) / 0.65) * 190, y = u < 0.35 ? 122 + (u / 0.35) * 51 : 196; return <circle key={i} cx={x} cy={y} r={3.6} fill={hsl(18, 85, 50)} />; })}
            <text x={310} y={150} fontSize={11} fontWeight={700} textAnchor="end" fill="currentColor">{`signal ${Math.round(s * 100)}%`}</text>
          </svg>
          <Button variant="ghost" onClick={() => clock.setRunning(!clock.running)}>{clock.running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {clock.running ? 'Pause' : 'Play'}</Button>
        </div>
        <div className="min-w-0 space-y-3">
          <Segmented label="Kinase" value={k} options={KIN.map((x) => ({ v: x.v, l: x.v }))} onChange={setK} />
          <div><div className="mb-1 text-sm font-medium">Drug</div><div className="flex flex-wrap gap-1.5">{DRUGS.map((x) => <Chip key={x} on={d === x} onClick={() => setD(d === x ? '' : x)}>{x}</Chip>)}</div></div>
          <Slider label="Age of the child" value={age} min={0} max={180} onChange={setAge} unit=" months" hint={`${(age / 12).toFixed(1)} years`} />
          <Toggle label="Pocket changed after earlier TRK drug" on={res} onChange={setRes} />
          <div aria-live="polite"><Verdict tone={!d ? 'info' : !hit ? 'stop' : s > 0.5 ? 'warn' : 'ok'} title={!d ? 'No drug: always on' : hit ? (s > 0.5 ? 'Resistant' : 'The drug fits') : 'Wrong kinase'}>{say}</Verdict>
            {d && hit && <p className="mt-2 text-sm">{on ? <><b>On label in the US</b> at this age: NTRK fusion in any solid tumor{d === 'repotrectinib' ? ', from 12 years' : d === 'entrectinib' ? ', older than 1 month' : ', adults and children'}.</> : <><b>Off label</b> for this brain tumor{k === 'NTRK' ? ' at this age' : ''}: {k === 'NTRK' ? 'wait for the age limit or choose another TRK drug.' : `no drug is approved for a glioma with a ${k} fusion. What exists are trials, mouse work and single children.`}</>}</p>}</div>
        </div>
      </div>
      <Model>Drawn model; signal numbers are illustrative. Measured: larotrectinib shrank 30% of 33 brain tumors with a TRK fusion below the response line or to nothing; entrectinib brought a response in 58% of 26 children and young adults with fusion-positive tumors, brain and body together.</Model>
    </Frame>
  );
}

/* ───────────── 2c. the G34 trap ───────────── */
const BSTAIN: [string, string][] = [['syn', 'Synaptophysin'], ['gfap', 'GFAP'], ['olig2', 'OLIG2'], ['atrx', 'ATRX'], ['p53', 'p53'], ['ini1', 'INI1'], ['lin28a', 'LIN28A'], ['g34', 'H3 G34R']];
function G34Trap() {
  const q = useQuiz<Blue>(1); const c = useMemo(() => blueCase(q.seed), [q.seed]); const B = BLUE[c.dx]; const [got, setGot] = useState<string[]>([]); const [st, setSt] = useState('he');
  const make = useMemo(() => embryonalMake({ ...Object.fromEntries(Object.entries(B.marks).map(([a, v]) => [a, a === 'p53' ? (v ? (['nuc', 0.95] as ['nuc', number]) : 0.04) : a === 'lin28a' ? (v ? (['cyto', 1] as ['cyto', number]) : 0) : v])), ...(c.blind ? { g34: 0 } : {}) }), [B, c.blind]);
  const read = (k: string) => { if (k === 'syn') return ['positive', 'true for all five: it never decides'] as const; if (k === 'gfap') return ['a few cells', 'does not decide'] as const; const on = B.marks[k] === 1; if (k === 'g34') return c.blind ? (['negative', 'the antibody can miss a true mutation'] as const) : ([on ? 'positive' : 'negative', on ? 'names the tumor; confirm by sequencing' : 'speaks against G34, not proof'] as const); if (k === 'ini1' || k === 'atrx') return [on ? 'kept' : 'lost in tumor, kept in vessels', on ? (k === 'ini1' ? 'not an AT/RT' : 'G34 unlikely') : k === 'ini1' ? 'AT/RT' : 'G34 or IDH: test both'] as const; if (k === 'olig2') return [on ? 'positive' : 'negative', on ? 'against G34' : 'fits G34, ETMR, AT/RT'] as const; return [on ? (k === 'p53' ? 'strong in nearly all' : 'strong') : 'weak or none', on ? (k === 'p53' ? 'TP53 mutation: G34 or MYCN glioma' : 'ETMR') : 'no help'] as const; };
  return (
    <Frame id="g34-trap" title="The glioma dressed as an embryonal tumor" sub="The H&E is the same every time: small blue cells in a hemisphere. Order as few stains as you can." src={['gp-g34', 'gp-g34ad', 'gp-gianno', 'gp-c11', 'gp-rev22']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope tissue={`gp-blue-${c.dx}-${c.blind ? 1 : 0}`} make={make} seed={q.seed} stains={['he', ...got]} stain={st} onStain={setSt} labels={false} title={`Small blue cell tumor number ${q.seed}`} start={{ x: 170, y: 120, w: 380 }} />
        <div className="min-w-0 space-y-3">
          <p className="rounded-xl bg-muted/60 p-3 text-sm"><b>Age {c.age}.</b> {['Parietal', 'Temporal', 'Frontal', 'Parietal'][q.seed % 4]} lobe mass. Little edema.</p>
          <div><div className="mb-1 text-sm font-medium">Order a stain ({got.length} used)</div><div className="flex flex-wrap gap-1.5">{BSTAIN.map(([k, l]) => <Chip key={k} on={got.includes(k)} onClick={() => { if (!got.includes(k)) setGot([...got, k]); setSt(k); }}>{l}</Chip>)}</div></div>
          {got.length > 0 && <ul className="space-y-1 text-sm" aria-live="polite">{got.map((k) => { const [a, b] = read(k); return <li key={k}><b>{BSTAIN.find((x) => x[0] === k)?.[1]}:</b> {a}. <span className="text-muted-foreground">{b}</span></li>; })}</ul>}
          <Guess q={q} right={c.dx} ask="Sign it out" options={(Object.keys(BLUE) as Blue[]).map((v) => ({ v, l: BLUE[v].l }))} />
          {q.guess && <><Verdict tone={q.guess === c.dx ? 'ok' : 'stop'} title={B.l}>{B.why}{c.blind ? ' Here the G34R antibody stayed negative: in one series 2 of 9 mutated tumors were missed. ATRX, p53 and OLIG2 gave it away, and sequencing proved it.' : ''} {got.length <= 4 ? `${got.length} stains used: lean.` : `${got.length} stains used. Three would do: OLIG2, ATRX, INI1.`}</Verdict><Next onClick={() => { q.next(); setGot([]); setSt('he'); }} /></>}
        </div>
      </div>
      <p className="mt-3 text-sm">Learn the others: <Go id="rare-embryonal">FOXR2 and ETMR</Go>, <Go id="atrt">AT/RT</Go>.</p>
      <Model>Every slide uses the cell type &quot;{G34E.name}&quot;; only the stains differ. The mix of cases is made up.</Model>
    </Frame>
  );
}
/* ───────────── 3a. the MAPK board ───────────── */
const LES: Record<Lesion, { l: string; tumor: ReactNode; say: string }> = {
  none: { l: 'Healthy cell', tumor: 'No tumor.', say: 'A growth factor opens the gate for a moment, neurofibromin closes RAS again.' },
  fgfr: { l: 'FGFR1, 2 or 3', tumor: <>FGFR1: <Go id="dnt">DNT</Go>, rosette-forming tumor, diffuse low-grade glioma. FGFR2 and FGFR3 fusions: PLNTY.</>, say: 'The receptor calls without a growth factor.' },
  ntrk: { l: 'NTRK fusion', tumor: <>Infant-type glioma, some pilocytic astrocytomas, rare PLNTY.</>, say: 'Two kinases are tied together by a partner gene.' },
  nf1: { l: 'NF1 lost', tumor: <>Optic pathway <Go id="pilocytic">pilocytic astrocytoma</Go> of neurofibromatosis type 1.</>, say: 'The brake on RAS is gone.' },
  fusion: { l: 'KIAA1549::BRAF', tumor: <>Most <Go id="pilocytic">pilocytic astrocytomas</Go>; 35% of all low-grade gliomas of children.</>, say: 'BRAF has lost its own brake and works in pairs.' },
  v600e: { l: 'BRAF V600E', tumor: <><Go id="ganglioglioma">Ganglioglioma</Go>, <Go id="pxa">PXA</Go>, diffuse low-grade glioma, PLNTY of older patients; 17% of all low-grade gliomas of children.</>, say: 'One wrong letter: BRAF is locked on, alone, without a partner.' },
  myb: { l: 'MYB or MYBL1', tumor: 'Angiocentric glioma and diffuse astrocytoma, MYB- or MYBL1-altered.', say: 'Off the board: MYB sits in the nucleus and reads genes directly. No drug on this page reaches it.' },
};
const BLK: { v: Block; l: string }[] = [{ v: 'none', l: 'No drug' }, { v: 'dab', l: 'Dabrafenib alone' }, { v: 'dt', l: 'Dabrafenib + trametinib' }, { v: 'tovo', l: 'Tovorafenib' }, { v: 'mek', l: 'Selumetinib' }, { v: 'trk', l: 'Larotrectinib' }];
function verdict(l: Lesion, d: Block): { tone: 'ok' | 'warn' | 'stop' | 'info'; h: string; p: string } {
  if (l === 'none') return { tone: 'info', h: 'Healthy cell', p: 'The output stays near 1. Choose a lesion.' };
  if (l === 'myb') return { tone: 'info', h: 'No target here', p: 'Surgery is the treatment. After near-total or total removal none of the St. Jude patients had an event in 5 years.' };
  if (d === 'none') return { tone: 'warn', h: 'ERK is high without a pause', p: LES[l].say };
  if (d === 'dab') return l === 'v600e' ? { tone: 'ok', h: 'Works, but not alone', p: 'The V600E monomer is blocked. Cells escape through RAF pairs, so a MEK blocker is added.' } : { tone: 'stop', h: 'Paradox: the tumor is pushed', p: 'This drug blocks one half of a RAF pair and switches on the other half. Sorafenib taught the lesson: 9 of 11 children with low-grade astrocytoma progressed, median 2.8 months, and the trial was stopped.' };
  if (d === 'dt') return l === 'v600e' ? { tone: 'ok', h: 'First choice for V600E', p: 'First-line trial in children: response 47% against 11% with chemotherapy, progression-free 20.1 against 7.4 months. FDA 2023, from 1 year of age.' } : { tone: 'warn', h: 'Wrong tumor for dabrafenib', p: 'The MEK half does the work and the BRAF half only adds the paradox. The label is for V600E.' };
  if (d === 'tovo') return l === 'fusion' || l === 'v600e' ? { tone: 'ok', h: 'Reaches pairs and single BRAF', p: 'A type II RAF blocker. Response in 51% of 76 children. FDA 2024, from 6 months, for a relapsed or refractory tumor with a BRAF fusion, rearrangement or V600 mutation.' } : l === 'nf1' ? { tone: 'stop', h: 'Not in NF1', p: 'The FDA label warns that it may promote the growth of NF1 tumors. Prove the BRAF change before the first dose.' } : { tone: 'warn', h: 'No BRAF change, no label', p: 'The signal enters above BRAF. Aim at the receptor or at MEK.' };
  if (d === 'mek') return { tone: l === 'nf1' || l === 'fusion' ? 'ok' : 'info', h: 'Blocks one floor below', p: l === 'nf1' ? 'Phase 2: 10 of 25 children with NF1 low-grade glioma responded. No FDA approval for glioma; its NF1 approval is for plexiform neurofibroma.' : l === 'fusion' ? 'Phase 2: 9 of 25 children with a BRAF-changed pilocytic tumor responded. No FDA approval for glioma.' : 'It works below the lesion. No approval for this glioma.' };
  return l === 'ntrk' ? { tone: 'ok', h: 'Stops it at the source', p: 'Response in 30% of 33 brain tumors with a TRK fusion, and shrinkage in 23 of 28 with measurable disease. Approved at any age.' } : { tone: 'stop', h: 'No lock for this key', p: 'Larotrectinib fits TRK only.' };
}
function MapkBoard() {
  const [l, setL] = useState<Lesion>('fusion'); const [d, setD] = useState<Block>('dab'); const [dose, setDose] = useState(40); const clock = useClock({ rate: 1, start: true }); const v = erk(l, d, d === 'none' ? 0 : dose / 100); const V = verdict(l, d); const hot = (x: boolean) => (x ? hsl(355, 65, 46) : hsl(215, 22, 48));
  const blocked = { raf: d === 'dab' || d === 'dt' || d === 'tovo', mek: d === 'dt' || d === 'mek', rtk: d === 'trk' }; const beats = Math.max(1, Math.min(10, Math.round(v * 1.3))); const pts = Array.from({ length: 41 }, (_, i) => i / 40);
  const Box = ({ x, y, w, t, on, cut }: { x: number; y: number; w: number; t: string; on: boolean; cut?: boolean }) => <g><rect x={x} y={y} width={w} height={26} rx={8} fill={hot(on)} /><text x={x + w / 2} y={y + 17} fontSize={11.5} fontWeight={700} textAnchor="middle" fill="hsl(0 0% 100%)">{t}</text>{cut && <g transform={`translate(${x + w + 2},${y + 13})`}><circle r={9} fill={hsl(48, 90, 50)} stroke="currentColor" strokeWidth={1} /><path d="M-4.5 0h9" stroke="hsl(20 30% 15%)" strokeWidth={2.6} /></g>}</g>;
  return (
    <Frame id="mapk-board" title="One road, many breaks" sub="Put the lesion on the road, choose a drug, turn up the dose, and watch ERK. Find the pair that makes a tumor grow faster." src={['gp-ryall', 'gp-sora', 'gp-dt', 'gp-tovo', 'gp-tlab', 'gp-selu', 'gp-laro', 'gp-plnty21']}>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Lesion">{(Object.keys(LES) as Lesion[]).map((k) => <Chip key={k} on={l === k} onClick={() => setL(k)}>{LES[k].l}</Chip>)}</div>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <svg viewBox="0 0 340 262" className="h-auto w-full" role="img" aria-label={`${LES[l].l} with ${BLK.find((b) => b.v === d)?.l}: ERK ${v.toFixed(1)} times normal`}>
            <title>{`${LES[l].l}: ERK output ${v.toFixed(1)} times normal`}</title>
            <rect x={0} y={34} width={340} height={9} fill={hsl(42, 55, 60)} /><text x={6} y={18} fontSize={10.5} fill="currentColor">outside</text><text x={6} y={58} fontSize={10.5} fill="currentColor">cell</text>
            <Box x={72} y={26} w={64} t="FGFR" on={l === 'fgfr'} /><Box x={158} y={26} w={64} t="TRK" on={l === 'ntrk'} cut={blocked.rtk} />
            <path d="M104 54L150 78M190 54L160 78M152 106V122M152 150V166M152 194V210" stroke="currentColor" strokeWidth={2.2} strokeOpacity={0.6} fill="none" />
            <Box x={120} y={80} w={64} t="RAS" on={l === 'nf1' || l === 'fgfr' || l === 'ntrk'} />
            <g><path d="M232 93H196M196 85v16" stroke="currentColor" strokeWidth={2.4} strokeDasharray={l === 'nf1' ? '3 4' : undefined} strokeOpacity={l === 'nf1' ? 0.35 : 0.8} /><rect x={234} y={80} width={72} height={26} rx={8} fill={l === 'nf1' ? 'none' : hsl(160, 45, 34)} stroke="currentColor" strokeDasharray={l === 'nf1' ? '4 3' : undefined} strokeOpacity={0.6} /><text x={270} y={97} fontSize={11} fontWeight={700} textAnchor="middle" fill={l === 'nf1' ? 'currentColor' : 'hsl(0 0% 100%)'}>{l === 'nf1' ? 'NF1 lost' : 'NF1 brake'}</text></g>
            {l === 'v600e' ? <Box x={120} y={124} w={64} t="V600E" on cut={blocked.raf} /> : <><Box x={92} y={124} w={56} t={l === 'fusion' ? 'fusion' : 'BRAF'} on={l === 'fusion' || l === 'fgfr' || l === 'ntrk' || l === 'nf1'} /><Box x={156} y={124} w={56} t={l === 'fusion' ? 'fusion' : 'CRAF'} on={l === 'fusion' || l === 'fgfr' || l === 'ntrk' || l === 'nf1'} cut={blocked.raf} /></>}
            <text x={82} y={141} fontSize={10.5} textAnchor="end" fill="currentColor">{l === 'v600e' ? 'single' : 'pair'}</text>
            <Box x={120} y={168} w={64} t="MEK" on={v > 1.6} cut={blocked.mek} /><Box x={120} y={212} w={64} t="ERK" on={v > 1.6} />
            {l === 'myb' && <><ellipse cx={270} cy={214} rx={50} ry={30} fill={hsl(270, 45, 45)} /><text x={270} y={212} fontSize={11.5} fontWeight={700} textAnchor="middle" fill="hsl(0 0% 100%)">MYB::QKI</text><text x={270} y={226} fontSize={10} textAnchor="middle" fill="hsl(0 0% 100%)">in the nucleus</text></>}
            {Array.from({ length: beats }, (_, i) => { const u = (clock.t * (0.25 + v * 0.07) + i / beats) % 1; return <circle key={i} cx={140 + 24 * Math.sin(u * 7 + i)} cy={196 + u * 58} r={3.2} fill={hsl(18, 90, 55)} stroke="currentColor" strokeWidth={0.4} />; })}
            <text x={152} y={256} fontSize={11} fontWeight={700} textAnchor="middle" fill="currentColor">{`output ${v.toFixed(1)} x normal`}</text>
          </svg>
          <Button variant="ghost" onClick={() => clock.setRunning(!clock.running)}>{clock.running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {clock.running ? 'Pause' : 'Play'}</Button>
        </div>
        <div className="min-w-0 space-y-3">
          <div><div className="mb-1 text-sm font-medium">Drug</div><div className="flex flex-wrap gap-1.5">{BLK.map((b) => <Chip key={b.v} on={d === b.v} onClick={() => setD(b.v)}>{b.l}</Chip>)}</div></div>
          <Slider label="Drug level" value={dose} min={0} max={100} step={5} unit="%" onChange={setDose} />
          <Plot x={[0, 1]} y={[0, 9]} xTicks={[0, 0.5, 1]} yTicks={[1, 3, 5, 7, 9]} xLabel="drug level" yLabel="ERK, x normal" h={170} title={`ERK against dose for ${LES[l].l}`}>{(sx, sy) => <><line x1={sx(0)} x2={sx(1)} y1={sy(1)} y2={sy(1)} stroke={hsl(150)} strokeDasharray="4 3" /><path d={pathOf(pts.map((p) => [p, erk(l, d, d === 'none' ? 0 : p)] as [number, number]), sx, sy)} fill="none" stroke={hsl(355)} strokeWidth={2.4} /><circle cx={sx(dose / 100)} cy={sy(v)} r={5} fill={hsl(355)} /></>}</Plot>
          <div aria-live="polite"><Verdict tone={V.tone} title={V.h}>{V.p}</Verdict></div>
          <p className="text-sm"><b>Tumors here:</b> {LES[l].tumor}</p>
        </div>
      </div>
      <Model>The ERK numbers come from a small teaching model, not from patients. The trial figures are real. Doses are not shown on purpose.</Model>
    </Frame>
  );
}

/* ───────────── 3b. angio spotter ───────────── */
const AG: Record<Angio, { l: string; tissue: string; rows: [string, string][]; end: ReactNode }> = {
  ag: { l: 'Angiocentric glioma', tissue: 'gp-ag', rows: [['Round the vessel', 'slim nuclei touch the wall, along it or as spokes'], ['NeuN', 'neurons sit between the tumor cells: it infiltrates'], ['EMA', 'dots, as in ependymoma'], ['OLIG2', 'negative in tumor cells'], ['Proof', 'MYB::QKI by FISH or RNA sequencing']], end: 'Grade 1. Removal usually ends the epilepsy.' },
  ep: { l: 'Ependymoma', tissue: 'gp-ep', rows: [['Round the vessel', 'a pink halo free of nuclei, then the cells'], ['NeuN', 'no neurons inside: it pushes'], ['EMA', 'dots and small rings'], ['OLIG2', 'nearly absent'], ['Proof', 'in the hemisphere: ZFTA or YAP1 fusion, L1CAM']], end: <>Go on to <Go id="ependymoma">ependymoma</Go>: another disease, another treatment.</> },
  astro: { l: 'Astrocytoma, IDH-mutant', tissue: 'astro2', rows: [['Round the vessel', 'nothing special: cells are scattered'], ['NeuN', 'trapped neurons'], ['EMA', 'negative'], ['OLIG2', 'positive in most cells'], ['Proof', 'IDH1 R132H positive, ATRX lost']], end: <>An adult-type tumor: see <Go id="astrocytoma">astrocytoma</Go>.</> },
};
function AngioSpotter() {
  const q = useQuiz<Angio>(1); const c = useMemo(() => angioCase(q.seed), [q.seed]); const A = AG[c.dx]; const [st, setSt] = useState('he'); const [tip, setTip] = useState(''); const make = useMemo(() => (c.dx === 'ag' ? angiocentric({ spokes: 0.3 + (q.seed % 4) * 0.2 }) : c.dx === 'ep' ? gpEpMake() : undefined), [c.dx, q.seed]);
  const tap = (h: Hit) => setTip(h.cell ? (h.cell.k.name === ANGIO.name || h.cell.k.name === EPN.name || h.cell.k.name.startsWith('tumor') ? 'Tumor cell. How far is it from the nearest vessel wall, and which way does it point?' : `That is a ${h.cell.k.name}. ${h.cell.k.text ?? ''}`) : 'Only background here.');
  return (
    <Frame id="angio-spotter" title="Cells round the vessel: which tumor?" sub="Endless cortex from people with seizures. Ask how the cells sit on the vessel." src={['gp-ni', 'gp-beijing', 'gp-band', 'gp-ag25']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope tissue={c.dx === 'astro' ? 'astro2' : `${A.tissue}-${c.dx === 'ag' ? q.seed % 4 : 0}`} make={make} seed={q.seed} stains={['he', 'neun', 'ema', 'olig2', 'gfap', 'idh']} stain={st} onStain={setSt} labels={!!q.guess} onPick={tap} title={`Resection number ${q.seed}`} />
        <div className="min-w-0 space-y-3">
          <p className="rounded-xl bg-muted/60 p-3 text-sm"><b>Age {c.age}.</b> Seizures for {c.years} {c.years === 1 ? 'year' : 'years'}. {['Frontal', 'Temporal', 'Parietal'][q.seed % 3]} lesion, no enhancement.</p>
          <p className="min-h-[2.5rem] text-sm" aria-live="polite">{tip || 'Tap a cell to ask what it is.'}</p>
          <Guess q={q} right={c.dx} ask="Your diagnosis" options={(Object.keys(AG) as Angio[]).map((v) => ({ v, l: AG[v].l }))} />
          {q.guess && <><Verdict tone={q.guess === c.dx ? 'ok' : 'warn'} title={A.l}>{A.end}</Verdict><ul className="space-y-1 text-sm">{A.rows.map(([a, b]) => <li key={a}><b>{a}:</b> {b}</li>)}</ul><Next onClick={() => { q.next(); setSt('he'); setTip(''); }} /></>}
        </div>
      </div>
      <div className="mt-4 border-t pt-4"><div className="mb-2 text-sm font-medium">One vessel each, high power</div><div className="grid grid-cols-3 gap-2">{([['angiocentric', 'Touches the wall', 0], ['gp-pfa', 'Keeps a halo', 1], ['astro2', 'Takes no notice', 2]] as [string, string, number][]).map(([t, l, i]) => <figure key={t}><Slide tissue={t} seed={1} view={[{ x: 290, y: 90, w: 180 }, { x: 260, y: 20, w: 180 }, { x: 240, y: 180, w: 180 }][i]} bar={false} title={l} /><figcaption className="mt-1 text-xs">{l}</figcaption></figure>)}</div></div>
    </Frame>
  );
}

/* ───────────── 3c. the odds ───────────── */
const RISK: { v: Risk; l: string; what: string }[] = [
  { v: 'low', l: 'Fusion, or NF1', what: 'KIAA1549::BRAF, FGFR, MYB or MYBL1 and other fusions, and germline NF1' },
  { v: 'mid', l: 'V600E or FGFR1 mutation', what: 'BRAF V600E without CDKN2A loss, FGFR1 point mutation, IDH1 R132H, MET mutation' },
  { v: 'v600del', l: 'V600E plus CDKN2A loss', what: 'two hits: BRAF V600E and CDKN2A deletion' },
  { v: 'k27m', l: 'H3.3 K27M, low-grade look', what: 'a tumor that looks low grade and carries K27M' },
];
function LowGradeOdds() {
  const [r, setR] = useState<Risk>('low'); const [late, setLate] = useState(false); const [g, setG] = useState(50); const [show, setShow] = useState(false); const c = crowd(r, late); const R = RISK.find((x) => x.v === r) ?? RISK[0]; const off = Math.abs(g - c.stable); const only10 = r === 'k27m' || r === 'v600del';
  const [both, setBoth] = useState(false);
  return (
    <Frame id="low-grade-odds" title="What the alteration says about the next 20 years" sub="More than 1,000 children with low-grade glioma. Guess first, then see 100 of them." src={['gp-ryall', 'gp-lass', 'gp-mybsj']}>
      <div className="flex flex-wrap gap-1.5">{RISK.map((x) => <Chip key={x.v} on={r === x.v} onClick={() => { setR(x.v); setShow(false); }}>{x.l}</Chip>)}</div>
      <p className="mt-2 text-sm">{R.what}.</p>
      <div className="mt-2"><Segmented label="After" value={late && !only10 ? '20' : '10'} options={only10 ? [{ v: '10', l: '10 years' }] : [{ v: '10', l: '10 years' }, { v: '20', l: '20 years' }]} onChange={(v) => { setLate(v === '20'); setShow(false); }} /></div>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="space-y-3"><Slider label="Your guess: alive and never progressed, of 100" value={g} min={0} max={100} step={5} onChange={(v) => { setG(v); setShow(false); }} /><Button onClick={() => setShow(true)} disabled={show}>Show the 100</Button>
          {show && <div aria-live="polite"><Verdict tone={off <= 10 ? 'ok' : 'info'} title={`${c.stable} of 100${off <= 10 ? ': close' : `, you said ${g}`}`}>{r === 'low' ? 'Many tumors grow once and then rest. Almost nobody dies of one, so the treatment must not harm more than the tumor.' : r === 'mid' ? 'They keep growing after 10 years, and late deaths occur. Follow longer.' : r === 'v600del' ? 'Every tumor in this group progressed by 10 years. Ask for p16, MTAP or CDKN2A whenever V600E is found. Is it a PXA?' : 'A bland look gives no safety. If it is diffuse and in the midline it is a diffuse midline glioma, grade 4.'}</Verdict>{only10 && <p className="mt-1 text-xs text-muted-foreground">No 20-year figure was given for this group.</p>}</div>}</div>
        <div>{show ? <Crowd groups={[{ count: c.stable, label: 'no progression', hue: 150 }, { count: c.grew, label: 'progressed, alive', hue: 42 }, { count: c.died, label: 'died', hue: 355 }]} title={`${R.l}, ${c.year} years: ${c.stable} without progression, ${c.grew} alive after progression, ${c.died} died`} /> : <p className="rounded-xl bg-muted/60 p-4 text-sm text-muted-foreground">One hundred children. How many sit still?</p>}</div>
      </div>
      <div className="mt-4 border-t pt-4"><Toggle label="Compare the MYB family" on={both} onChange={setBoth} />
        {both && <><div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4"><Stat label="MYB, 5 years without progression" value="90%" tone={hsl(150)} /><Stat label="MYBL1, 5 years" value="67%" tone={hsl(42)} /><Stat label="After near-total removal" value="100%" tone={hsl(150)} /><Stat label="After less or biopsy" value="57%" tone={hsl(42)} /></div><p className="mt-2 text-sm">First two: Toronto-led cohort, 10 and 6 patients, all alive. Last two: 33 patients of St. Jude, 5 years without an event. Small groups, so the edges are soft.</p></>}</div>
      <Model>The group &quot;low risk&quot; holds many pilocytic astrocytomas, so it is not a figure for diffuse gliomas alone. Progression-free counts treat every death as a progression.</Model>
    </Frame>
  );
}

export const TOOLS_GP: Record<string, () => ReactElement> = {
  'k27-switch': () => <K27Switch />,
  'midline-map': () => <MidlineMap />,
  'k27-pairs': () => <K27Pairs />,
  'child-hgg-finder': () => <HggFinder />,
  'fusion-drug': () => <FusionDrug />,
  'g34-trap': () => <G34Trap />,
  'mapk-board': () => <MapkBoard />,
  'angio-spotter': () => <AngioSpotter />,
  'low-grade-odds': () => <LowGradeOdds />,
};
