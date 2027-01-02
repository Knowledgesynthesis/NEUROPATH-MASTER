/* eslint-disable react-refresh/only-export-components */
import { useId, useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Check, Pause, Play, Shuffle, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { Crowd } from '@/components/care/Crowd';
import { Timeline, type Stop } from '@/components/care/Timeline';
import { BrainMap, type Lesion, type RegionMark } from '@/components/micro/BrainMap';
import { Scope } from '@/components/micro/Scope';
import { Slide } from '@/components/micro/Slide';
import { TISSUES } from '@/micro';
import { fcd, matrix, type Fcd } from '@/micro/recipes/pd';
import { MIDLINE } from '@/lib/brain';
import { pathOf } from '@/lib/plot';
import { rng } from '@/lib/skin';
import { useClock } from '@/lib/useClock';
import { clamp, cn, wordTone } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import { AOR, CNN, FCD, FKEYS, FOLDS, FREE, GRADE, HS, SECT, STEPS, STO, STOK, ageFix, dayOfGa, eggs, fcdCase, fcdType, foldAt, foldCase, hit, hsCase, hsType, matrixLeft, papile, pct, spread, stepsAt, stoCase, trip, tripDx, type Cause, type Em, type FcdSigns, type Fold, type Malf, type Sto, type TripDx } from '@/lib/clinical/pd';

const hsl = (h: number, s = 65, l = 50) => `hsl(${h} ${s}% ${l}%)`;
const ramp = (v: number, a: number, b: number) => clamp((v - a) / (b - a), 0, 1);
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
const Next = ({ onClick, children = 'Next case' }: { onClick: () => void; children?: ReactNode }) => <Button variant="outline" onClick={onClick}><Shuffle className="h-4 w-4" /> {children}</Button>;
const Rows = ({ rows }: { rows: [string, ReactNode][] }) => <dl className="space-y-1 text-sm">{rows.map(([a, b]) => <div key={a} className="flex justify-between gap-3 border-b border-dashed pb-1"><dt className="shrink-0 text-muted-foreground">{a}</dt><dd className="min-w-0 text-right font-medium">{b}</dd></div>)}</dl>;
const Note = ({ children }: { children: ReactNode }) => <p className="text-xs text-muted-foreground">{children}</p>;
const PlayBtn = ({ on, set, label }: { on: boolean; set: () => void; label: string }) => <Button variant="outline" onClick={set}>{on ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {on ? 'Pause' : label}</Button>;
/** n different items, the right one among them, in a mixed order that depends on the seed */
function mixed<T>(all: readonly T[], right: T, n: number, seed: number): T[] { const R = rng(seed * 97 + 5); const rest = all.filter((x) => x !== right); for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; } const out = rest.slice(0, n - 1); out.splice(Math.floor(R() * n), 0, right); return out; }
const Txt = ({ x, y, children, s = 10.5, a = 'middle', b }: { x: number; y: number; children: string; s?: number; a?: 'middle' | 'start' | 'end'; b?: boolean }) => <text x={x} y={y} fontSize={s} textAnchor={a} fontWeight={b ? 700 : 400} fill="currentColor">{children}</text>;
/* tissue colors used in the drawings, readable on light and dark */
const GRAY = 'hsl(18 22% 62%)', WHITE = 'hsl(40 45% 90%)', CSF = 'hsl(205 65% 78%)', LINE = 'hsl(20 16% 36%)', BLOOD = 'hsl(0 72% 42%)', MATR = 'hsl(268 48% 46%)';

/* ───────────── 1a. the building clock ───────────── */
const BRAIN = 'M44 150C32 124 40 88 66 62C92 38 126 26 160 26C202 24 242 36 268 60C300 84 316 118 306 150C296 162 276 162 258 158C232 168 200 184 162 192C128 198 96 196 86 182C80 174 80 166 84 158C68 164 52 162 44 150Z';
/** sulci in the order they appear */
const SULCI = ['M84 158C110 142 150 136 196 120', 'M168 28C164 58 154 84 142 116', 'M262 62C250 80 244 96 236 118', 'M196 27C194 54 184 84 172 108', 'M138 30C136 54 128 74 118 104', 'M100 172C140 166 178 156 226 138', 'M92 42C98 62 96 84 88 108', 'M232 40C226 58 214 74 206 96', 'M58 76C74 84 78 104 70 126', 'M284 84C274 102 268 124 266 146', 'M112 186C146 182 176 174 208 158', 'M116 34C116 48 110 58 108 72', 'M300 120C290 128 282 138 284 152', 'M52 104C62 110 62 122 58 138'];
const MALF: Record<Malf, { l: string; t: string; slide?: string; src: string }> = {
  open: { l: 'Neural tube defect', t: 'The tube does not close. Head end open: anencephaly. Tail end open: spina bifida with Chiari II.', src: 'Folic acid before pregnancy and in the first weeks is what helps. By the first missed period the tube is almost closed.' },
  holo: { l: 'Holoprosencephaly', t: 'The forebrain stays one: a single ventricle and hemispheres joined in front.', src: 'Insulin-treated diabetes carries a risk of about 1%. Genes: SHH, ZIC2, SIX3.' },
  lis: { l: 'Smooth brain with a thin cortex', t: 'Dividing and climbing cells are hit together: small brain, no folds, little white matter, calcium round the ventricles.', src: 'In the 11-patient study: cytomegalovirus before week 16 to 18. The gene form (LIS1, DCX) is smooth too, but thick.' },
  pmg: { l: 'Polymicrogyria', t: 'The neurons have mostly arrived, then the middle and deep layers are damaged. The surface buckles into tiny folds.', slide: 'polymicrogyria', src: 'Cytomegalovirus at about week 18 to 24, or poor blood flow in mid-pregnancy.' },
  small: { l: 'Microcephaly with calcium under the cortex', t: 'The dividing cells die. The brain stays very small and the cortex thin.', src: 'Zika calcium lies under the cortex, cytomegalovirus calcium round the ventricles.' },
  wmi: { l: 'White matter injury', t: 'Folds form. Immature oligodendrocytes beside the ventricles die or stall.', slide: 'pvl', src: 'Peak age 24 to 34 weeks.' },
  term: { l: 'Gray matter injury of the term brain', t: 'Now deep gray matter and watershed cortex are at risk.', slide: 'pd-karyo', src: 'See the newborn brain topic.' },
  late: { l: 'This step is already done', t: 'The window of this cause for its typical malformation is closed. Damage can still happen, but the brain keeps its plan.', src: 'Third-trimester cytomegalovirus: normal folds, damaged white matter.' },
  early: { l: 'No typical malformation yet', t: 'At this week a severe hit often ends the pregnancy, and a mild one may leave no trace.', src: 'The steps that would fail have hardly begun.' },
};
const CAUSES: { v: Cause; l: string }[] = [{ v: 'folate', l: 'Low folate' }, { v: 'diabetes', l: 'Maternal diabetes' }, { v: 'cmv', l: 'Cytomegalovirus' }, { v: 'zika', l: 'Zika virus' }, { v: 'flow', l: 'Loss of blood flow' }];
function TubePic({ w }: { w: number }) {
  const d = dayOfGa(w); const c = ramp(d, 16, 26); const L = 168; const th = 0.7 + c * (2 * Math.PI * 0.985 - 0.7); const r = L / th; const cx = 96, by = 176, cy = by - r; const p = (a: number) => [cx + Math.sin(a) * r, cy + Math.cos(a) * r]; const a0 = -th / 2, a1 = th / 2; const P = Array.from({ length: 41 }, (_, i) => p(a0 + ((a1 - a0) * i) / 40)); const e0 = P[0], e1 = P[40]; const s = ramp(d, 18, 28); const sep = 4 + 30 * s;
  return (
    <g>
      <path d={`M8 ${(e0[1] - 2).toFixed(1)}Q${(e0[0] - 20).toFixed(1)} ${(e0[1] - 10).toFixed(1)} ${e0[0].toFixed(1)} ${e0[1].toFixed(1)}M${e1[0].toFixed(1)} ${e1[1].toFixed(1)}Q${(e1[0] + 20).toFixed(1)} ${(e1[1] - 10).toFixed(1)} 184 ${(e1[1] - 2).toFixed(1)}`} fill="none" stroke={hsl(28, 70, 55)} strokeWidth={5} />
      <path d={`M${P.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('L')}`} fill="none" stroke={hsl(142, 50, 42)} strokeWidth={15} strokeLinecap="round" /><circle cx={cx} cy={by + 20} r={7} fill={hsl(0, 0, 55)} /><Txt x={cx} y={42} b>Neural tube, cut across</Txt><Txt x={cx} y={218}>notochord below</Txt>
      <Txt x={cx} y={56}>{d < 16 ? 'flat plate' : d < 24 ? 'folding' : d < 26 ? 'head end closed, tail end open' : 'closed at both ends'}</Txt>
      <g fill={GRAY} stroke={LINE} strokeWidth={1}><circle cx={272 - sep} cy={126} r={42} /><circle cx={272 + sep} cy={126} r={42} /></g><rect x={272 - sep} y={85} width={sep * 2} height={82 * (1 - s * 0.55)} fill={GRAY} transform={`translate(0 ${82 * s * 0.5})`} />
      <circle cx={272 - sep * 0.9} cy={124} r={17} fill={CSF} /><circle cx={272 + sep * 0.9} cy={124} r={17} fill={CSF} /><Txt x={272} y={42} b>Forebrain from the front</Txt><Txt x={272} y={56}>{s <= 0 ? 'one sac' : s < 1 ? 'splitting in two' : 'two hemispheres'}</Txt>
    </g>
  );
}
function GrowPic({ w }: { w: number }) {
  const k = 0.3 + 0.7 * ramp(w, 7, 40); const f = foldAt(w); const N = 36;
  return (
    <g>
      <g transform={`translate(${118 - 118 * k} ${118 - 112 * k}) scale(${k * 0.66})`}><path d="M214 184C236 170 268 162 288 170C300 184 294 206 274 216C252 224 226 218 214 206ZM178 190L214 188L212 240L190 244Z" fill={GRAY} stroke={LINE} strokeWidth={2} opacity={0.85} /><path d={BRAIN} fill={GRAY} stroke={LINE} strokeWidth={2.4} />{SULCI.map((d, i) => { const q = clamp((f - i * 0.055) / 0.28, 0, 1); return q > 0.02 ? <path key={d} d={d} pathLength={1} strokeDasharray={`${q.toFixed(3)} 2`} fill="none" stroke={LINE} strokeWidth={4} strokeLinecap="round" /> : null; })}</g>
      <Txt x={118} y={16} b>Brain from the side</Txt><Txt x={118} y={208}>{f <= 0 ? 'still smooth: normal at this week' : f < 0.5 ? 'first folds' : 'folds deepen and branch'}</Txt>
      <g><rect x={246} y={26} width={104} height={168} rx={6} fill={WHITE} stroke={LINE} /><rect x={246} y={188 - 20 * (1 - ramp(w, 24, 37)) - 6} width={104} height={12 + 20 * (1 - ramp(w, 24, 37))} fill={MATR} opacity={0.75} /><rect x={246} y={188} width={104} height={12} fill={CSF} />{[258, 276, 294, 312, 330, 344].map((x) => <path key={x} d={`M${x} 184V30`} stroke={hsl(150, 30, 50)} strokeWidth={1} opacity={w < 36 ? 0.7 : 0.15} />)}
        {Array.from({ length: N }, (_, i) => { const from = 12 + (i / N) * 18; const t = clamp((w - from) / 4, 0, 1); const layer = Math.floor(i / 6); const end = 84 - layer * 9.5; const x = 256 + ((i * 7) % 6) * 17 + (layer % 2) * 5; return t > 0 ? <circle key={i} cx={x} cy={172 + (end - 172) * t} r={3.6} fill={hsl(262 - layer * 42 + (layer > 4 ? 360 : 0), 65, 48)} /> : null; })}
      </g><Txt x={298} y={16} b>Wall of the brain</Txt><Txt x={298} y={214}>ventricle</Txt>
    </g>
  );
}
function BuildClock() {
  const c = useClock({ rate: 2.2, max: 36 }); const [base, setBase] = useState(17); const w = Math.round(Math.min(40, 4 + base + c.t) * 10) / 10; const [cause, setCause] = useState<Cause>('cmv'); const on = stepsAt(w); const m = MALF[hit(w, cause)]; const X = (v: number) => 92 + ((v - 4) / 36) * 260; const go = (v: number) => { c.setRunning(false); c.setT(0); setBase(v - 4); };
  return (
    <Frame id="build-clock" title="The building clock" sub="Move the week. See what is being built, then strike with one cause. Drawings are models. Windows of steps 3 to 5 are rounded for teaching." src={['pd-emb', 'pd-hpe', 'pd-mig', 'pd-fold', 'pd-cmv', 'pd-wmi']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <div className="min-w-0 space-y-3">
          <svg viewBox="0 0 360 224" className="h-auto w-full" role="img" aria-label={`The brain at ${w} gestational weeks`}><title>{`The brain at ${w} gestational weeks`}</title>{w < 7 ? <TubePic w={w} /> : <GrowPic w={w} />}</svg>
          <svg viewBox="0 0 360 126" className="h-auto w-full" role="img" aria-label="Five steps of brain building by week"><title>Five steps of brain building by week</title>
            {STEPS.map((s, i) => <g key={s.id} opacity={on.includes(s.id) ? 1 : 0.7}><Txt x={92} y={15 + i * 19} a="end" b={on.includes(s.id)} s={10}>{s.l}</Txt><rect opacity={on.includes(s.id) ? 1 : 0.5} x={X(Math.max(4, s.from))} y={5 + i * 19} width={Math.max(5, X(s.to) - X(Math.max(4, s.from)))} height={13} rx={4} fill={hsl(s.hue)} /></g>)}
            <path d={`M${X(w).toFixed(1)} 2V102`} stroke="currentColor" strokeWidth={2} />{[4, 10, 20, 30, 40].map((v) => <Txt key={v} x={X(v)} y={116}>{String(v)}</Txt>)}<Txt x={86} y={116} a="end">week</Txt>
          </svg>
          <Slider label="Gestational week" value={w} min={4} max={40} step={0.1} onChange={go} hint={w < 7 ? `Day ${Math.round(dayOfGa(w))} after fertilization` : `${Math.round(w - 2)} weeks after fertilization`} />
          <div className="flex flex-wrap gap-2"><PlayBtn on={c.running && w < 40} set={() => { if (w >= 40) { setBase(0); c.setT(0); } c.setRunning(w >= 40 || !c.running); }} label={w >= 40 ? 'From week 4' : 'Play'} /><Chip on={false} onClick={() => go(5.6)}>Tube closes</Chip><Chip on={false} onClick={() => go(21)}>Peak climb</Chip><Chip on={false} onClick={() => go(28)}>Preterm</Chip></div>
        </div>
        <div className="min-w-0 space-y-3">
          {on.length > 0 ? on.map((id) => { const s = STEPS.find((q) => q.id === id) ?? STEPS[0]; return <div key={id} className="border-l-4 pl-3 text-sm" style={{ borderColor: hsl(s.hue) }}><div className="font-semibold">{s.l}</div><div>{s.does}</div></div>; }) : <p className="text-sm">{w < 5 ? 'The plate is still flat. Closing starts in days.' : 'The brain vesicles form: three in week 4, five in week 5 after fertilization.'}</p>}
          <div><div className="mb-1.5 text-sm font-medium">What strikes at week {Math.floor(w)}?</div><div className="flex flex-wrap gap-1.5">{CAUSES.map((x) => <Chip key={x.v} on={x.v === cause} onClick={() => setCause(x.v)}>{x.l}</Chip>)}</div></div>
          <div aria-live="polite"><Verdict tone={m === MALF.late || m === MALF.early ? 'info' : 'warn'} title={m.l}>{m.t}<br />{m.src}</Verdict></div>
          {m.slide && <Slide tissue={m.slide} title={TISSUES[m.slide]?.name ?? m.l} />}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1b. migration lab ───────────── */
const TDX: Record<TripDx, { l: string; t: string; slide: string }> = {
  normal: { l: 'Normal cortex', t: 'Nearly all neurons reach the cortex. Later ones climb past earlier ones.', slide: 'pd-normal' },
  het: { l: 'Periventricular heterotopia', t: 'Neurons never let go of the wall and mature there as nodules. Gene: FLNA.', slide: 'heterotopia' },
  lis: { l: 'Lissencephaly', t: 'Neurons let go but tire on the way. They pile up as a thick deep layer. Genes of the cell motor: LIS1, DCX, tubulins.', slide: 'lissencephaly' },
  cob: { l: 'Cobblestone malformation', t: 'The pia has gaps and neurons run through into the meninges. Genes that put sugars on dystroglycan.', slide: 'pd-cobble' },
  mix: { l: 'More than one step fails', t: 'Real brains can show it. Tubulin genes give mixed pictures.', slide: 'lissencephaly' },
};
const PRE: { l: string; v: [number, number, number] }[] = [{ l: 'Healthy', v: [100, 100, 100] }, { l: 'FLNA', v: [55, 100, 100] }, { l: 'LIS1', v: [100, 35, 100] }, { l: 'DCX, girl (mix of cells)', v: [100, 70, 100] }, { l: 'Dystroglycan disease', v: [100, 100, 20] }];
function MigrationLab() {
  const [v, setV] = useState<[number, number, number]>([100, 35, 100]); const c = useClock({ rate: 0.16, max: 1, start: true }); const t = trip(v[0] / 100, v[1] / 100, v[2] / 100); const dx = tripDx(t); const N = 72; const set = (i: number, x: number) => { setV((o) => o.map((q, j) => (j === i ? x : q)) as [number, number, number]); c.setT(0); c.setRunning(true); };
  const cells = useMemo(() => { const R = rng(11); return Array.from({ length: N }, (_, i) => ({ u: ((i * 29) % N) / N + 0.5 / N, x: 30 + (i % 12) * 26 + (R() - 0.5) * 8, j: R(), born: i / N })); }, []);
  const end = (q: { u: number; j: number; born: number }) => { const a = t.wall / 100, b = a + t.deep / 100, d = b + t.out / 100; return q.u < a ? { y: 226 - q.j * 16, k: 'wall' } : q.u < b ? { y: 186 - q.j * 50, k: 'deep' } : q.u < d ? { y: 38 - q.j * 18, k: 'out' } : { y: 96 - q.born * 42 - q.j * 4, k: 'in' }; }; const HUE: Record<string, number> = { wall: 30, deep: 0, out: 190, in: 262 };
  const gaps = Math.round((1 - v[2] / 100) * 7); const done = c.t >= 1;
  return (
    <Frame id="migration-lab" title="Migration lab" sub="Three things must work: let go, climb, stop at the fence. Weaken one and watch where the neurons end." src={['pd-mcd', 'pd-mig', 'pd-class']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <svg viewBox="0 0 360 262" className="h-auto w-full" role="img" aria-label={`Neurons climb from the ventricle to the surface. ${TDX[dx].l}`}><title>{`Neurons climb from the ventricle to the surface. ${TDX[dx].l}`}</title>
            <rect x={14} y={8} width={332} height={38} fill={CSF} opacity={0.35} /><rect x={14} y={46} width={332} height={62} fill={GRAY} opacity={0.45} /><rect x={14} y={108} width={332} height={100} fill={WHITE} opacity={0.9} /><rect x={14} y={208} width={332} height={22} fill={MATR} opacity={0.35} /><rect x={14} y={230} width={332} height={16} fill={CSF} />
            {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${30 + i * 26} 228V48`} stroke={hsl(150, 35, 42)} strokeWidth={1.2} opacity={0.6} />)}
            {Array.from({ length: 12 }, (_, i) => (i * 5) % 12 >= gaps ? <path key={i} d={`M${16 + i * 27.6} 46h26`} stroke={hsl(28, 75, 42)} strokeWidth={4} /> : null)}
            {cells.map((q, i) => { const e = end(q); const p = clamp((c.t - q.born * 0.55) / 0.42, 0, 1); const y = 222 + (e.y - 222) * (e.k === 'wall' ? Math.min(1, p * 2) : p); return <ellipse key={i} cx={q.x} cy={y} rx={4.2} ry={e.k === 'wall' || p >= 1 ? 4.2 : 6.5} fill={hsl(p >= 1 ? HUE[e.k] : 262, 65, 46)} stroke="hsl(0 0% 100%)" strokeWidth={0.7} />; })}
            <g style={{ color: 'hsl(20 30% 10%)' }}><Txt x={342} y={104} a="end">cortex</Txt><Txt x={342} y={202} a="end">white matter</Txt><Txt x={342} y={242} a="end">ventricle</Txt></g><Txt x={342} y={20} a="end">meninges</Txt>
          </svg>
          <div className="flex flex-wrap gap-2"><PlayBtn on={c.running && !done} set={() => { if (done) { c.setT(0); c.setRunning(true); } else c.setRunning(!c.running); }} label={done ? 'Again' : 'Play'} /><Button variant="outline" onClick={() => { c.setRunning(false); c.setT(1); }}>Skip to the end</Button></div>
          <div className="flex h-5 overflow-hidden rounded-md" role="img" aria-label={`Wall ${Math.round(t.wall)}, deep ${Math.round(t.deep)}, cortex ${Math.round(t.cortex)}, outside ${Math.round(t.out)} of 100`}>{([['wall', t.wall], ['deep', t.deep], ['in', t.cortex], ['out', t.out]] as [string, number][]).map(([k, n]) => <div key={k} style={{ width: `${n}%`, background: hsl(HUE[k], 65, 48) }} />)}</div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">{([['wall', 'at the wall', t.wall], ['deep', 'stuck in white matter', t.deep], ['in', 'in the cortex', t.cortex], ['out', 'outside the brain', t.out]] as [string, string, number][]).map(([k, l, n]) => <span key={k} className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: hsl(HUE[k], 65, 48) }} />{Math.round(n)} {l}</span>)}</div>
        </div>
        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap gap-1.5">{PRE.map((p) => <Chip key={p.l} on={p.v.every((q, i) => q === v[i])} onClick={() => { setV(p.v); c.setT(0); c.setRunning(true); }}>{p.l}</Chip>)}</div>
          <Slider label="1. Let go of the wall" value={v[0]} min={0} max={100} step={5} unit="%" onChange={(x) => set(0, x)} /><Slider label="2. Climb to the top" value={v[1]} min={0} max={100} step={5} unit="%" onChange={(x) => set(1, x)} /><Slider label="3. Fence at the pia holds" value={v[2]} min={0} max={100} step={5} unit="%" onChange={(x) => set(2, x)} />
          <div aria-live="polite"><Verdict tone={dx === 'normal' ? 'ok' : 'warn'} title={v[1] >= 60 && v[1] < 85 && dx === 'lis' ? 'Band heterotopia (double cortex)' : TDX[dx].l}>{v[1] >= 60 && v[1] < 85 && dx === 'lis' ? 'Most neurons arrive, a minority forms a second band below. In girls with DCX each cell uses one of two X chromosomes.' : TDX[dx].t}</Verdict></div>
          <Slide tissue={TDX[dx].slide} title={TISSUES[TDX[dx].slide]?.name ?? ''} /><Note>{TISSUES[TDX[dx].slide]?.look} The percentages are a model, not patient data.</Note>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1c. read the cut cortex ───────────── */
const SLIDE_OF: Partial<Record<Fold, string>> = { normal: 'pd-normal', lis: 'lissencephaly', pachy: 'lissencephaly', pmg: 'polymicrogyria', band: 'heterotopia', nodules: 'heterotopia', young: 'pd-youngcortex' };
function CortexPic({ k, mm, seed }: { k: Fold; mm: number; seed: number }) {
  const id = `pd${useId().replace(/:/g, '')}`; const R = rng(seed * 7 + 1); const ph = R() * 3; const px = 4; const T = mm * px; const shape: [number, number] = k === 'lis' || k === 'young' ? [2, 5] : k === 'pachy' ? [3, 26] : k === 'pmg' ? [26, 5] : [7, 62];
  const y = (x: number) => { const u = ((x / 340) * shape[0] + ph) % 1; const d = Math.abs(u - 0.5) * 2; return 30 + 4 * Math.sin(x / 50 + ph) + shape[1] * (shape[1] > 20 ? Math.pow(d, 7) : shape[0] > 20 ? d * d : d * 0.5); };
  const P = Array.from({ length: 171 }, (_, i) => `${10 + i * 2} ${y(i * 2).toFixed(1)}`); const top = `M${P.join('L')}`; const area = `${top}V222H10Z`; const V = k === 'nodules';
  return (
    <svg viewBox="0 0 360 250" className="h-auto w-full" role="img" aria-label="Cut surface of cortex and white matter with a ruler"><title>Cut surface of cortex and white matter with a ruler</title>
      <defs><clipPath id={id}><path d={area} /></clipPath></defs><path d={area} fill={WHITE} /><g clipPath={`url(#${id})`}><path d={top} fill="none" stroke={GRAY} strokeWidth={T * 2} strokeLinejoin="round" />
        {k === 'pmg' && Array.from({ length: 48 }, (_, i) => <g key={i}><path d={`M${12 + i * 7.1} ${(y(i * 7.1) + 2).toFixed(1)}q${i % 2 ? 3 : -2} ${T * 0.3} ${i % 3 ? 1 : -2} ${T * 0.55}`} fill="none" stroke={LINE} strokeWidth={0.9} opacity={0.55} /><circle cx={13 + i * 7.1} cy={y(i * 7.1) + T + 1} r={3.4} fill={GRAY} /></g>)}
        {(k === 'lis' || k === 'pachy') && <path d={`M${P.map((q) => { const [a, b] = q.split(' ').map(Number); return `${a} ${(b + T * 0.34).toFixed(1)}`; }).join('L')}`} fill="none" stroke="hsl(30 35% 78%)" strokeWidth={T * 0.13} />}
        {k === 'band' && <path d="M0 150C70 138 130 160 190 148S300 138 372 152" fill="none" stroke={GRAY} strokeWidth={24} />}</g>
      <path d={top} fill="none" stroke={LINE} strokeWidth={1.6} /><path d={`M10 222V${V ? 196 : 206}C90 ${V ? 184 : 200} 250 ${V ? 190 : 202} 350 ${V ? 198 : 208}V222Z`} fill={CSF} stroke={LINE} />
      {V && [44, 88, 128, 176, 214, 262, 306].map((x, i) => <ellipse key={x} cx={x} cy={190 + (i % 2) * 3} rx={17 + R() * 6} ry={12 + R() * 4} fill={GRAY} stroke={LINE} strokeWidth={0.8} />)}
      <path d="M10 236h40M10 232v8M50 232v8" stroke="currentColor" fill="none" strokeWidth={1.6} /><Txt x={56} y={240} a="start">10 mm</Txt><Txt x={350} y={240} a="end">{`cortex ${mm} mm`}</Txt>
    </svg>
  );
}
function CortexFolds() {
  const [mode, setMode] = useState<'see' | 'quiz'>('quiz'); const [k, setK] = useState<Fold>('normal'); const q = useQuiz<Fold>(2); const c = foldCase(q.seed); const quiz = mode === 'quiz'; const show = quiz ? c.k : k; const mm = quiz ? c.mm : Math.round(((FOLDS[k].mm[0] + FOLDS[k].mm[1]) / 2) * 10) / 10; const sl = SLIDE_OF[show];
  return (
    <Frame id="cortex-folds" title="Read the cut brain" sub="Three questions: how deep are the folds, how thick is the ribbon, is there gray matter where none belongs? And how old is the brain?" src={['pd-mcd', 'pd-fold', 'pd-mig']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'quiz', l: 'Name it' }, { v: 'see', l: 'Compare' }]} onChange={setMode} />
      {!quiz && <div className="mt-3 flex flex-wrap gap-1.5">{FKEYS.map((x) => <Chip key={x} on={x === k} onClick={() => setK(x)}>{FOLDS[x].l}</Chip>)}</div>}
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><CortexPic k={show} mm={mm} seed={quiz ? q.seed : 3} />{quiz && <p className="text-sm">From a <span className="font-semibold">{c.age}</span>.</p>}</div>
        <div className="min-w-0 space-y-3">
          {quiz && <Guess q={q} ask="What is it?" options={mixed(FKEYS, c.k, 5, q.seed).map((v) => ({ v, l: FOLDS[v].l }))} right={c.k} />}
          {(!quiz || q.guess) && <><Verdict tone={!quiz ? 'info' : q.guess === c.k ? 'ok' : 'warn'} title={FOLDS[show].l}>{FOLDS[show].why}</Verdict>{sl && show !== 'band' && <><Slide tissue={sl} seed={quiz ? q.seed : 1} title={TISSUES[sl]?.name ?? ''} /><Note>{TISSUES[sl]?.look}</Note></>}</>}
          {quiz && q.guess && <Next onClick={q.next}>Next brain</Next>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1d. the back of the brain ───────────── */
type Fossa = 'normal' | 'chiari' | 'dandy';
const FOS: Record<Fossa, { l: string; t: string; list: { x: number; y: number; l: string; t: string }[] }> = {
  normal: { l: 'Normal', t: 'The tentorium separates cerebrum and cerebellum. The cerebellum ends above the foramen magnum, and the fourth ventricle is a small tent.', list: [{ x: 262, y: 186, l: 'Vermis', t: 'Full size, covers the fourth ventricle.' }, { x: 226, y: 190, l: 'Fourth ventricle', t: 'A small tent.' }, { x: 236, y: 236, l: 'Foramen magnum', t: 'Nothing but cord passes.' }] },
  chiari: { l: 'Chiari II', t: 'The posterior fossa is too small. Its contents are squeezed out through the floor. Only with open spina bifida.', list: [{ x: 234, y: 252, l: 'Vermis in the neck', t: 'The lowest cerebellum lies in the cervical canal.' }, { x: 205, y: 250, l: 'Medulla pushed down and kinked', t: 'Breathing, swallowing and a weak cry depend on it.' }, { x: 224, y: 140, l: 'Beaked tectum', t: 'The colliculi fuse to a point. Common, not constant.' }, { x: 176, y: 110, l: 'Wide ventricles', t: 'Hydrocephalus from the block at the outlet.' }, { x: 300, y: 172, l: 'Low tentorium', t: 'It sits low, and the fossa is small.' }] },
  dandy: { l: 'Dandy-Walker', t: 'The opposite. The fossa is too large and filled by a cyst that is the open fourth ventricle.', list: [{ x: 258, y: 208, l: 'Cyst', t: 'The fourth ventricle opens backward.' }, { x: 244, y: 150, l: 'Small vermis, turned up', t: 'It failed to grow from the rhombic lip.' }, { x: 302, y: 138, l: 'Raised tentorium', t: 'The torcula sits high.' }, { x: 176, y: 110, l: 'Wide ventricles', t: 'Hydrocephalus follows in about 90%.' }] },
};
const SIGN: { t: string; k: Fossa }[] = [{ t: 'Cerebellar tissue behind C3', k: 'chiari' }, { t: 'Cyst that fills a large posterior fossa', k: 'dandy' }, { t: 'Baby with a sac over the lumbar spine', k: 'chiari' }, { t: 'Vermis small and turned upward', k: 'dandy' }, { t: 'Tectum drawn out to a point', k: 'chiari' }, { t: 'Tentorium pushed high', k: 'dandy' }, { t: 'Medulla kinked in the neck', k: 'chiari' }, { t: 'Fourth ventricle a small tent, tonsils above the foramen', k: 'normal' }];
function ChiariMap() {
  const [k, setK] = useState<Fossa>('chiari'); const [s, setS] = useState(100); const [pick, setPick] = useState(0); const q = useQuiz<Fossa>(1); const a = s / 100; const C = k === 'chiari' ? a : 0, D = k === 'dandy' ? a : 0; const sign = SIGN[(q.seed * 3) % SIGN.length]; const shape = (id: string) => MIDLINE.find((m) => m.id === id)?.d ?? ''; const f = FOS[k]; const list = a < 0.3 && k !== 'normal' ? [] : f.list;
  const move: Record<string, string> = { cerebellum: `translate(${-12 * C - 2 * D} ${16 * C - 30 * D}) translate(246 190) rotate(${-34 * D + 14 * C}) scale(${1 - 0.18 * C - 0.52 * D} ${1 + 0.02 * C - 0.45 * D}) translate(-246 -190)`, medulla: `translate(0 ${20 * C})`, pons: `translate(0 ${5 * C})`, fourth: `translate(${-4 * C} ${20 * C}) translate(214 190) scale(${1 - 0.5 * C} 1) translate(-214 -190)`, ceruleus: `translate(0 ${5 * C})`, vagus: `translate(0 ${20 * C})`, cord: `translate(0 ${18 * C})` }; const wide = Math.max(C, D);
  return (
    <Frame id="chiari-map" title="Two opposite faults at the back of the brain" sub="Brain split down the middle, face to the left. Turn the fault up and tap the numbers." src={['pd-chi', 'pd-chib', 'pd-dwm', 'pd-rhom']}>
      <Segmented value={k} options={[{ v: 'normal', l: 'Normal' }, { v: 'chiari', l: 'Chiari II' }, { v: 'dandy', l: 'Dandy-Walker' }]} onChange={(v) => { setK(v); setPick(0); }} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <svg viewBox="112 74 224 214" className="h-auto w-full rounded-xl bg-muted/50" role="group" aria-label={`Midline of the brain, ${f.l}`}><title>{`Midline of the brain, ${f.l}`}</title>
            <path d={`M334 92C340 ${150 + 10 * C} ${328 + 6 * D} ${206 + 10 * D} 246 236M194 236C188 214 180 200 168 190M246 236L244 280M194 236L196 280`} fill="none" stroke="hsl(40 25% 62%)" strokeWidth={7} strokeLinecap="round" />
            {D > 0 && <path d={`M214 ${184 - 8 * D}C240 ${176 - 40 * D} ${270 + 40 * D} ${176 - 36 * D} ${282 + 36 * D} ${190 - 10 * D}C${300 + 20 * D} 214 262 232 222 226Z`} fill={CSF} stroke={LINE} strokeWidth={0.8} opacity={D} />}
            <path d="M176 150L211 142L216 170L219 206L216 268L200 268L194 240L190 212L180 196Z" fill={WHITE} stroke={LINE} strokeWidth={0.8} />
            {MIDLINE.filter((m) => !['cerebellum', 'fourth', 'ventricle', 'pituitary', 'chiasm'].includes(m.id)).map((m) => <path key={m.id} d={m.d} transform={move[m.id]} fill={m.tone === 'white' ? WHITE : m.tone === 'dark' ? 'hsl(20 16% 50%)' : GRAY} stroke={LINE} strokeWidth={0.8} />)}
            <path d={shape('ventricle')} transform={`translate(176 112) scale(${1 + 0.1 * wide} ${1 + 0.45 * wide}) translate(-176 -112)`} fill={CSF} stroke={LINE} strokeWidth={0.8} />{C > 0 && <path d={`M206 142L${214 + 16 * C} ${146 + 4 * C}L210 158Z`} fill={WHITE} stroke={LINE} strokeWidth={0.8} />}{C > 0.3 && <path d={`M214 ${240 + 12 * C}q${8 * C} ${6 * C} 0 ${13 * C}`} fill={WHITE} stroke={LINE} strokeWidth={0.8} />}
            <path d={shape('fourth')} transform={move.fourth} fill={CSF} stroke={LINE} strokeWidth={0.8} /><path d={shape('cerebellum')} transform={move.cerebellum} fill={GRAY} stroke={LINE} strokeWidth={0.9} />{C > 0.15 && <path d={`M222 ${226 + 6 * C}C236 ${228 + 4 * C} 240 ${238 + 10 * C} ${236} ${244 + 20 * C}C230 ${250 + 22 * C} 221 ${240 + 18 * C} 220 ${232 + 6 * C}Z`} fill={GRAY} stroke={LINE} strokeWidth={0.9} />}
            <path d={`M220 ${152 + 6 * C - 14 * D}C250 ${150 + 10 * C - 22 * D} 290 ${156 + 18 * C - 34 * D} 322 ${164 + 22 * C - 38 * D}`} fill="none" stroke={hsl(28, 80, 45)} strokeWidth={3} />
            <path d="M190 236H250" stroke="currentColor" strokeDasharray="4 3" strokeWidth={1} /><Txt x={332} y={272} a="end" s={7.5}>dashed: foramen magnum</Txt><Txt x={332} y={282} a="end" s={7.5}>orange: tentorium</Txt>
            {list.map((p, i) => <g key={p.l} role="button" tabIndex={0} aria-label={p.l} aria-pressed={pick === i} className="cursor-pointer" onClick={() => setPick(i)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPick(i); } }}><circle cx={p.x} cy={p.y} r={10} fill="transparent" /><circle cx={p.x} cy={p.y} r={6.4} fill={hsl(pick === i ? 142 : 210, 70, 34)} stroke="hsl(0 0% 100%)" strokeWidth={1} /><text x={p.x} y={p.y + 2.8} fontSize={8} fontWeight={700} textAnchor="middle" fill="hsl(0 0% 100%)">{i + 1}</text></g>)}
          </svg>
        </div>
        <div className="min-w-0 space-y-3">
          {k !== 'normal' && <Slider label="How severe" value={s} min={0} max={100} step={5} unit="%" onChange={setS} />}<p className="text-sm">{f.t}</p>
          <div aria-live="polite">{list[pick] ? <Verdict tone="info" title={`${pick + 1}. ${list[pick].l}`}>{list[pick].t}</Verdict> : <Note>Turn the slider up to see the signs.</Note>}</div>
          <div className="border-t pt-3"><Guess q={q} ask={`Sign: ${sign.t}`} options={[{ v: 'normal', l: 'Normal' }, { v: 'chiari', l: 'Chiari II' }, { v: 'dandy', l: 'Dandy-Walker' }]} right={sign.k} />{q.guess && <div className="mt-2 space-y-2"><p className="text-sm">{FOS[sign.k].t}</p><Next onClick={q.next}>Next sign</Next></div>}</div>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2a. type the dysplasia ───────────── */
const NEIGH: { v: FcdSigns['lesion']; l: string }[] = [{ v: '', l: 'None' }, { v: 'hs', l: 'Hippocampal sclerosis' }, { v: 'tumor', l: 'Low-grade tumor' }, { v: 'vessel', l: 'Vascular malformation' }, { v: 'early', l: 'Early brain damage' }];
const CELLS: { k: 'columns' | 'layers' | 'dysmorphic' | 'balloon'; l: string }[] = [{ k: 'columns', l: 'Too many microcolumns' }, { k: 'layers', l: 'Layers disturbed' }, { k: 'dysmorphic', l: 'Dysmorphic neurons' }, { k: 'balloon', l: 'Balloon cells' }];
const BLANK: FcdSigns = { columns: false, layers: false, dysmorphic: false, balloon: false, lesion: '', stray: 0, olig: 0 };
const typeName = (t: string) => (t === 'none' ? 'No definite FCD' : t === 'MOGHE' || t === 'mMCD' ? t : `FCD ${t}`);
function FcdTyper() {
  const [seed, setSeed] = useState(2); const [s, setS] = useState<FcdSigns>(BLANK); const [wm, setWm] = useState(false); const [done, setDone] = useState(false); const [score, setScore] = useState([0, 0]); const key = fcdCase(seed); const c = FCD[key]; const g = c.signs; const mog = key === 'MOGHE';
  const mine: FcdSigns = { ...s, stray: wm ? g.stray : 0, olig: wm ? g.olig : 0 }; const out = fcdType(mine); const right = fcdType(g); const make = useMemo(() => (mog ? TISSUES.moghe.make : fcd(key as Fcd)), [key, mog]); const flip = (k: (typeof CELLS)[number]['k']) => setS((o) => ({ ...o, [k]: !o[k] }));
  const sign = () => { if (done) return; setDone(true); setScore(([a, n]) => [a + (out === right ? 1 : 0), n + 1]); }; const next = () => { setSeed((v) => v + 1); setS(BLANK); setWm(false); setDone(false); };
  const bars: [string, number, number, number][] = [['Neurons per mm²', g.stray, 30, 100], ['OLIG2 cells per mm²', g.olig, 2200, 3600]];
  return (
    <Frame id="fcd-typer" title="Type the dysplasia" sub="A new resection every time. Mark what you see. The rule of the 2022 scheme turns your signs into a type. Cortex is squeezed to fit the glass." src={['pd-fcd', 'pd-mog']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Scope key={seed} tissue={`pd-fcd-${key}`} make={make} seed={seed + 40} stains={['he', 'neun', 'nf', 'ps6', 'olig2', 'gfap']} labels={done} title={mog ? 'Resection, white matter' : 'Resection, cortex and white matter'} /></div>
        <div className="min-w-0 space-y-3">
          <p className="text-sm"><span className="font-semibold">Request form:</span> {c.clue}</p>
          <div><div className="mb-1.5 flex justify-between gap-2 text-sm"><span className="font-medium">What is on the slide?</span><span className="text-xs text-muted-foreground" aria-live="polite">{score[0]} of {score[1]} right</span></div><div className="flex flex-wrap gap-1.5">{CELLS.map((x) => <Chip key={x.k} on={s[x.k]} disabled={done} tone={done ? (g[x.k] ? 'right' : s[x.k] ? 'wrong' : undefined) : undefined} onClick={() => flip(x.k)}>{x.l}</Chip>)}</div></div>
          <div><div className="mb-1.5 text-sm font-medium">What lies next door?</div><div className="flex flex-wrap gap-1.5">{NEIGH.map((x) => <Chip key={x.l} on={s.lesion === x.v} disabled={done} tone={done ? (g.lesion === x.v ? 'right' : s.lesion === x.v ? 'wrong' : undefined) : undefined} onClick={() => setS((o) => ({ ...o, lesion: x.v }))}>{x.l}</Chip>)}</div></div>
          {wm ? <svg viewBox="0 0 340 74" className="h-auto w-full" role="img" aria-label={`White matter: ${g.stray} neurons and ${g.olig} OLIG2 cells per square millimeter`}><title>{`White matter: ${g.stray} neurons and ${g.olig} OLIG2 cells per square millimeter`}</title>{bars.map(([l, v, cut, max], i) => { const X = (n: number) => 4 + (clamp(n, 0, max) / max) * 250; return <g key={l} transform={`translate(0 ${i * 37})`}><Txt x={4} y={11} a="start">{l}</Txt><rect x={4} y={16} width={250} height={11} rx={3} fill="currentColor" opacity={0.12} /><rect x={4} y={16} width={Math.max(2, X(v) - 4)} height={11} rx={3} fill={hsl(v > cut ? 0 : 150)} /><path d={`M${X(cut).toFixed(1)} 12v19`} stroke="currentColor" strokeWidth={2} /><Txt x={262} y={26} a="start" b>{`${v.toLocaleString('en-US')} (cut ${cut.toLocaleString('en-US')})`}</Txt></g>; })}</svg> : <Button variant="outline" disabled={done} onClick={() => setWm(true)}>Count the white matter</Button>}
          <div className="rounded-xl bg-muted/60 p-3 text-sm" aria-live="polite">Your signs add up to <span className="font-bold">{typeName(out)}</span>.</div>
          {!done ? <Button onClick={sign}>Sign out {typeName(out)}</Button> : <><Verdict tone={out === right ? 'ok' : 'warn'} title={typeName(right)}>{c.why}</Verdict><Next onClick={next}>Next resection</Next></>}
          <Note>Order matters: a dysmorphic neuron decides first, then the architecture with its neighbor, then the white matter count.</Note>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2b. type the hippocampus ───────────── */
type Sec = (typeof SECT)[number] | 'SUB';
const PATH: Record<Exclude<Sec, 'CA4'>, [number, number][]> = { SUB: [[318, 176], [288, 200], [252, 212]], CA1: [[250, 212], [196, 214], [138, 204], [88, 178], [62, 138], [62, 96], [84, 64]], CA2: [[88, 60], [110, 48], [134, 42]], CA3: [[138, 41], [172, 40], [204, 52], [220, 76]], DG: [[168, 74], [136, 84], [114, 108], [114, 138], [138, 160], [176, 168], [214, 160]] };
const along = (p: [number, number][], u: number): [number, number, number] => { const q = clamp(u, 0, 0.9999) * (p.length - 1); const i = Math.floor(q), f = q - i; const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; const h = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f); return [h(0), h(1), Math.atan2(c[1] - b[1], c[0] - b[0])]; };
const HNEUR = (() => { const R = rng(5); const out: { s: Sec; x: number; y: number; h: number; r: number; o: number }[] = []; const put = (s: Exclude<Sec, 'CA4'>, n: number, wide: number, r: number) => { for (let i = 0; i < n; i++) { const [x, y, a] = along(PATH[s], (i + 0.5) / n); const o = (R() - 0.5) * 2; out.push({ s, x: x - Math.sin(a) * o * wide, y: y + Math.cos(a) * o * wide, h: R(), r, o }); } }; put('SUB', 46, 11, 2.7); put('CA1', 190, 11, 2.7); put('CA2', 42, 6, 3); put('CA3', 62, 8, 2.9); put('DG', 260, 3.4, 1.6); for (let i = 0; i < 46; i++) { const a = R() * 6.28, q = Math.sqrt(R()); out.push({ s: 'CA4', x: 176 + Math.cos(a) * q * 42, y: 120 + Math.sin(a) * q * 28, h: R(), r: 3, o: 0 }); } return out; })();
const LAB: { s: Sec; x: number; y: number }[] = [{ s: 'SUB', x: 316, y: 220 }, { s: 'CA1', x: 34, y: 150 }, { s: 'CA2', x: 104, y: 30 }, { s: 'CA3', x: 206, y: 34 }, { s: 'CA4', x: 250, y: 118 }, { s: 'DG', x: 244, y: 164 }];
function HippoPic({ loss, disp, gfap }: { loss: number[]; disp: boolean; gfap: boolean }) {
  const L = (s: Sec) => (s === 'SUB' ? 0 : loss[SECT.indexOf(s)] ?? 0) / 100;
  return (
    <svg viewBox="0 0 360 240" className="h-auto w-full" role="img" aria-label={gfap ? 'Hippocampus, GFAP model' : 'Hippocampus, NeuN model'}><title>{gfap ? 'Hippocampus, GFAP model' : 'Hippocampus, NeuN model'}</title>
      <rect x={2} y={14} width={356} height={212} rx={14} fill="hsl(36 40% 95%)" />
      {(['SUB', 'CA1', 'CA2', 'CA3'] as const).map((s) => <path key={s} d={`M${Array.from({ length: 24 }, (_, i) => along(PATH[s], i / 23)).map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}`} fill="none" stroke={gfap ? `hsl(26 60% ${Math.round(88 - 48 * L(s))}%)` : 'hsl(210 30% 88%)'} strokeWidth={s === 'CA1' || s === 'SUB' ? 30 - 12 * L(s) : 20 - 6 * L(s)} strokeLinecap="butt" />)}
      <ellipse cx={176} cy={120} rx={50} ry={34} fill={gfap ? `hsl(26 60% ${Math.round(88 - 48 * L('CA4'))}%)` : 'hsl(210 30% 90%)'} />
      {!gfap && HNEUR.filter((n) => n.h >= L(n.s)).map((n, i) => { const k = n.s === 'DG' && disp ? 2.3 : 1; const cx = 166, cy = 120; const d = Math.hypot(n.x - cx, n.y - cy) || 1; const e = n.s === 'DG' ? (k - 1) * 3 * (n.o + 1) : 0; return <circle key={i} cx={n.x + ((n.x - cx) / d) * e} cy={n.y + ((n.y - cy) / d) * e} r={n.r} fill={n.s === 'DG' ? 'hsl(24 55% 26%)' : 'hsl(26 62% 36%)'} />; })}
      {gfap && HNEUR.filter((n) => n.s !== 'DG' && n.h < 0.12 + L(n.s) * 0.5).map((n, i) => <path key={i} d={`M${n.x - 5} ${n.y}h10M${n.x} ${n.y - 5}v10M${n.x - 3.5} ${n.y - 3.5}l7 7`} stroke="hsl(20 65% 24%)" strokeWidth={0.9} />)}
      <g style={{ color: 'hsl(20 25% 16%)' }}>{LAB.map((l) => <Txt key={l.s} x={l.x} y={l.y} b s={11}>{l.s === 'DG' ? 'dentate' : l.s === 'SUB' ? 'subiculum' : l.s}</Txt>)}</g>
    </svg>
  );
}
type HT = '1' | '2' | '3' | '0';
const HOPT: { v: HT; l: string }[] = [{ v: '1', l: 'Type 1' }, { v: '2', l: 'Type 2' }, { v: '3', l: 'Type 3' }, { v: '0', l: 'Gliosis only' }];
function HsTyper() {
  const [mode, setMode] = useState<'quiz' | 'lab'>('quiz'); const q = useQuiz<HT>(1); const c = hsCase(q.seed); const [loss, setLoss] = useState<number[]>([...HS['1'].loss]); const [gfap, setG] = useState(false); const [d, setD] = useState(false); const quiz = mode === 'quiz'; const now = quiz ? c.loss : loss; const t = quiz ? c.t : hsType(loss); const open = !quiz || !!q.guess;
  return (
    <Frame id="hs-typer" title="Type the hippocampus" sub="Each dot stands for neurons on a NeuN stain. Go sector by sector. The model thins each sector by the loss measured in 247 operated patients." src={['pd-hs247', 'pd-hsilae', 'pd-hsrev']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'quiz', l: 'Type it' }, { v: 'lab', l: 'Build it' }]} onChange={setMode} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-2"><HippoPic loss={now} disp={quiz ? c.disp : d} gfap={gfap} /><Toggle label="Show GFAP instead of NeuN" on={gfap} onChange={setG} hint="Scar shows, neurons do not. Never type from GFAP." /></div>
        <div className="min-w-0 space-y-3">
          {quiz ? <Guess q={q} ask="Which pattern?" options={HOPT} right={c.t} /> : <>
            <div className="flex flex-wrap gap-1.5">{HOPT.map((o) => <Chip key={o.v} on={t === o.v} onClick={() => setLoss([...HS[o.v].loss])}>{o.l}</Chip>)}</div>{SECT.map((s, i) => <Slider key={s} label={`Loss in ${s === 'DG' ? 'dentate gyrus' : s}`} value={loss[i]} min={0} max={95} unit="%" onChange={(v) => setLoss((o) => o.map((x, j) => (j === i ? v : x)))} />)}<Toggle label="Disperse the granule cells" on={d} onChange={setD} /></>}
          {open && <><div aria-live="polite"><Verdict tone={quiz ? (q.guess === c.t ? 'ok' : 'warn') : 'info'} title={HS[t].l}>{HS[t].note}{(quiz ? c.disp : d) ? ' The granule cell layer is dispersed (more than 10 neurons thick): mention it, it does not set the type.' : ''}</Verdict></div>
            {quiz && <svg viewBox="0 0 340 104" className="h-auto w-full" role="img" aria-label="Neuron loss by sector"><title>Neuron loss by sector</title>{SECT.map((s, i) => <g key={s} transform={`translate(0 ${i * 20})`}><Txt x={52} y={13} a="end">{s === 'DG' ? 'dentate' : s}</Txt><rect x={58} y={3} width={Math.max(2, c.loss[i] * 2.3)} height={13} rx={3} fill={hsl(c.loss[i] >= 50 ? 0 : 40)} /><Txt x={64 + c.loss[i] * 2.3} y={13} a="start">{`${c.loss[i]}% lost`}</Txt></g>)}</svg>}
            <Note>In the cohort: type 1 in 186 of 247, type 2 in 47, type 3 in 7, no sclerosis in 7. The cut at 50% used here is a teaching rule between the published means. Whether the type predicts outcome is disputed.</Note></>}
          {quiz && q.guess && <Next onClick={q.next}>Next hippocampus</Next>}
        </div>
      </div>
      {open && t !== '3' && t !== '0' && <div className="mt-4 grid items-center gap-3 border-t pt-4 md:grid-cols-2"><Slide tissue="hs-ca1" stain={gfap ? 'gfap' : 'neun'} title="Border of CA1 and subiculum" /><p className="text-sm">The sharp border of CA1 (left) and subiculum (right). If you can find this line, the specimen is well oriented.</p></div>}
    </Frame>
  );
}

/* ───────────── 2c. seizure-free ───────────── */
function SeizureFree() {
  const [id, setId] = useState('leat'); const [g, setG] = useState(50); const [seen, setSeen] = useState<Record<string, number>>({}); const f = FREE.find((x) => x.id === id) ?? FREE[0]; const p = pct(f.n, f.of); const open = id in seen; const off = Math.abs((seen[id] ?? g) - p); const n = Object.keys(seen).length;
  return (
    <Frame id="seizure-free" title="Who becomes seizure-free?" sub="Guess first. Share free of seizures two years after surgery, by what the pathologist found, in a European cohort." src={['pd-lamb', 'pd-nejm', 'pd-fcd']}>
      <div className="flex flex-wrap gap-1.5">{FREE.map((x) => <Chip key={x.id} on={x.id === id} onClick={() => { setId(x.id); setG(50); }}>{x.l}{x.id in seen ? ` ${Math.round(pct(x.n, x.of))}%` : ''}</Chip>)}</div>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Crowd title={`${Math.round(open ? p : g)} of 100 people`} groups={[{ count: open ? p : g, label: open ? 'of 100 were seizure-free at 2 years' : 'of 100: your guess', hue: open ? f.hue : 210 }]} /></div>
        <div className="min-w-0 space-y-3">
          {!open ? <><Slider label="Your guess, of 100" value={g} min={0} max={100} onChange={setG} /><Button onClick={() => setSeen((o) => ({ ...o, [id]: g }))}>Show the cohort</Button></> : <Verdict tone={off <= 8 ? 'ok' : 'info'} title={`${f.l}: ${p.toFixed(1)}%`}>{f.n.toLocaleString('en-US')} of {f.of.toLocaleString('en-US')} people. You said {seen[id]}{off <= 8 ? ', close.' : p > (seen[id] ?? 0) ? ', too low.' : ', too high.'} {f.why}</Verdict>}
          {n >= 2 && <svg viewBox={`0 0 340 ${FREE.length * 24 + 6}`} className="h-auto w-full" role="img" aria-label="Seizure-free share by diagnosis"><title>Seizure-free share by diagnosis</title>{FREE.map((x, i) => { const q = pct(x.n, x.of); const on = x.id in seen; return <g key={x.id} transform={`translate(0 ${i * 24})`}><Txt x={128} y={15} a="end">{x.l}</Txt><rect x={134} y={4} width={170} height={15} rx={3} fill="currentColor" opacity={0.1} />{on && <rect x={134} y={4} width={1.7 * q} height={15} rx={3} fill={hsl(x.hue)} />}<Txt x={309} y={15} a="start">{on ? `${Math.round(q)}%` : '?'}</Txt></g>; })}</svg>}
          <Note>Type II dysplasia was not in this list: another review gives 67.4% free of disabling seizures at 5 years. These are groups of operated people. The single person depends on how complete the resection was.</Note>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3a. the matrix and its bleeds ───────────── */
function PretermPic({ w, g, left }: { w: number; g: number; left: boolean }) {
  const f = foldAt(w), m = matrixLeft(w), k = 0.72 + 0.28 * ramp(w, 22, 40); const wide = g >= 3 ? 1 : 0; const O: string[] = []; const I: string[] = []; for (let i = 0; i <= 200; i++) { const a = (i / 200) * Math.PI * 2; const sx = Math.sin(a), cy = -Math.cos(a); const cut = Math.pow(Math.abs(cy), 30) * 0.1; const wob = f * 0.055 * Math.pow(Math.abs(Math.sin(a * 11 + Math.sin(a * 3))), 0.6); const r = 1 - wob - cut; O.push(`${(sx * 150 * r).toFixed(1)} ${(cy * 112 * r).toFixed(1)}`); I.push(`${(sx * 138 * (r - 0.01 - wob * 0.4)).toFixed(1)} ${(cy * 101 * (r - 0.01 - wob * 0.4)).toFixed(1)}`); }
  const sulci = Array.from({ length: 16 }, (_, i) => { const a = ((i + 0.5) / 16) * Math.PI * 2; const d = f * (14 + (i % 3) * 7); return Math.abs(Math.sin(a)) < 0.14 || d < 2 ? null : <path key={i} d={`M${(Math.sin(a) * 149).toFixed(1)} ${(-Math.cos(a) * 111).toFixed(1)}L${(Math.sin(a) * (149 - d)).toFixed(1)} ${(-Math.cos(a) * (111 - d)).toFixed(1)}`} stroke={LINE} strokeWidth={2.2} strokeLinecap="round" />; });
  const side = (s: 1 | -1, sick: boolean) => { const b = sick ? g : g >= 3 ? 2.5 : 0; const W2 = wide * (sick ? 1 : 0.7); const v = `M${s * 4} -6C${s * (16 + 8 * W2)} ${-16 - 8 * W2} ${s * (34 + 22 * W2)} ${-28 - 16 * W2} ${s * (50 + 26 * W2)} ${-30 - 14 * W2}C${s * (56 + 24 * W2)} ${-18 - 2 * W2} ${s * (40 + 18 * W2)} ${0 + 10 * W2} ${s * (24 + 8 * W2)} ${10 + 8 * W2}C${s * 14} ${16 + 6 * W2} ${s * 5} 10 ${s * 4} -6Z`; const mx = s * (46 + 16 * W2), my = -2 + 10 * W2; return (
    <g key={s}><ellipse cx={s * (52 + 15 * W2)} cy={8 + 9 * W2} rx={18} ry={20} fill={GRAY} stroke={LINE} strokeWidth={0.8} /><ellipse cx={s * 30} cy={46} rx={22} ry={17} fill={GRAY} stroke={LINE} strokeWidth={0.8} />
      <path d={v} fill={CSF} stroke={LINE} strokeWidth={0.8} />{m > 0.02 && <path d={`M${mx - s * 24} ${my + 15}Q${mx + s * 4} ${my + 4} ${mx + s * 12} ${my - 24}Q${mx + s * (14 + 9 * m)} ${my - 4} ${mx + s * (4 + 3 * m)} ${my + 8 + 7 * m}Q${mx - s * 10} ${my + 18 + 5 * m} ${mx - s * 24} ${my + 15}Z`} fill={MATR} opacity={0.35 + 0.65 * m} />}
      {b >= 1 && sick && <ellipse cx={mx + s * 2} cy={my + 4} rx={9} ry={8} fill={BLOOD} />}{b >= 2 && b < 3 && <path d={v} fill={BLOOD} transform={`translate(${s * 20} 2) scale(0.55) translate(${-s * 20} 2)`} />}{b >= 3 && <path d={v} fill={BLOOD} opacity={0.9} />}
      {b === 4 && sick && <g fill={BLOOD} opacity={0.88}><path d={`M${s * 64} -38L${s * 72} -64L${s * 86} -62L${s * 96} -52L${s * 102} -38L${s * 82} -26Z`} /><path d={`M${s * 72} -40L${s * 88} -67M${s * 80} -32L${s * 108} -46`} stroke={BLOOD} strokeWidth={4} strokeLinecap="round" /></g>}</g>
  ); };
  return (
    <svg viewBox="0 0 360 262" className="h-auto w-full" role="img" aria-label={`Brain at ${w} weeks, cut from ear to ear${g ? `, with a bleed` : ''}`}><title>{`Brain at ${w} weeks, cut from ear to ear${g ? `, with a bleed` : ''}`}</title>
      <g transform={`translate(180 128) scale(${k})`}><path d={`M${O.join('L')}Z`} fill={GRAY} stroke={LINE} strokeWidth={1.5} /><path d={`M${I.join('L')}Z`} fill={WHITE} />{sulci}<path d="M0 -112V-36" stroke={LINE} strokeWidth={2.4} /><path d="M-52 -37Q0 -26 52 -37" fill="none" stroke="hsl(40 30% 74%)" strokeWidth={5} /><rect x={-2.5} y={12} width={5} height={38} rx={2.5} fill={CSF} stroke={LINE} strokeWidth={0.6} />{side(1, !left)}{side(-1, left)}</g>
      <rect x={8} y={246} width={10} height={10} fill={MATR} /><Txt x={22} y={255} a="start">germinal matrix</Txt><rect x={124} y={246} width={10} height={10} fill={CSF} /><Txt x={138} y={255} a="start">ventricle</Txt><rect x={206} y={246} width={10} height={10} fill={BLOOD} /><Txt x={220} y={255} a="start">blood</Txt>
    </svg>
  );
}
const LINES: { i: 0 | 1 | 2; l: string; h: number }[] = [{ i: 0, l: 'matrix bleed', h: 268 }, { i: 1, l: 'grade 2 to 3', h: 28 }, { i: 2, l: 'grade 4', h: 0 }];
function MatrixSlice() {
  const [mode, setMode] = useState<'lab' | 'quiz'>('lab'); const [w, setW] = useState(25); const [g, setG] = useState(3); const q = useQuiz<string>(1); const R = rng(q.seed * 19 + 2); R(); const qg = 1 + Math.floor(R() * 4), qw = 23 + Math.floor(R() * 9), ql = R() < 0.5; const quiz = mode === 'quiz'; const G = quiz ? qg : g, Wk = quiz ? qw : w; const row = CNN[Wk]; const open = !quiz || !!q.guess; const blood = G === 0 ? 0 : G === 1 ? 0.35 : 0.75; const make = useMemo(() => matrix(Wk, blood), [Wk, blood]);
  return (
    <Frame id="matrix-slice" title="The matrix and its bleeds" sub="Slide the week: the purple matrix melts away and the folds appear. Then set a grade. Drawing is a model, rates are measured." src={['pd-gm', 'pd-pap', 'pd-cps', 'pd-aor']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'lab', l: 'Explore' }, { v: 'quiz', l: 'Grade it' }]} onChange={setMode} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <PretermPic w={Wk} g={G} left={quiz ? ql : false} />
          {!quiz && <><Slider label="Gestational week" value={w} min={22} max={40} onChange={setW} hint={`Matrix left: about ${Math.round(matrixLeft(w) * 100)}% of its depth at 24 weeks (model)`} /><Segmented label="Bleed" value={String(g)} options={[0, 1, 2, 3, 4].map((x) => ({ v: String(x), l: x ? `Grade ${x}` : 'None' }))} onChange={(v) => setG(Number(v))} /></>}
          {quiz && <Guess q={q} ask={`Born at ${qw} weeks. Which Papile grade on the worse side?`} options={['1', '2', '3', '4'].map((v) => ({ v, l: `Grade ${v}` }))} right={String(papile({ matrix: true, ventricle: qg > 1, wide: qg > 2, brain: qg > 3 }))} />}
        </div>
        <div className="min-w-0 space-y-3">
          {open && <div aria-live="polite"><Verdict tone={quiz ? (q.guess === String(G) ? 'ok' : 'warn') : G === 0 ? 'ok' : G < 3 ? 'info' : 'warn'} title={G ? `Grade ${G}: ${GRADE[G].toLowerCase()}` : 'No bleed'}>{G === 4 ? 'A clot in the matrix blocks the draining vein, and the white matter fills with blood: a venous infarct. ' : ''}{G ? `Adjusted odds of surviving without severe impairment, against no bleed: ${AOR[G]}.` : w > 36 ? 'The matrix is nearly gone. A bleed at term starts elsewhere, such as the choroid plexus.' : 'The matrix is normal at this week. Do not call it a tumor.'}</Verdict></div>}
          {!quiz && <><div><Plot h={196} x={[22, 32]} y={[0, 60]} xTicks={[22, 24, 26, 28, 30, 32]} yTicks={[0, 20, 40, 60]} xLabel="week of birth" yLabel="% of imaged babies" title="Bleeds by week of birth in Canada, 2014 to 2016">{(sx, sy) => <g>{LINES.map((l) => <path key={l.l} d={pathOf(Object.keys(CNN).map((k) => [Number(k), CNN[Number(k)][l.i]] as [number, number]), sx, sy)} fill="none" stroke={hsl(l.h, 65, 50)} strokeWidth={2.5} strokeDasharray={l.i === 1 ? '6 3' : l.i === 2 ? '2 3' : undefined} />)}{w <= 32 && <path d={`M${sx(w)} ${sy(0)}V${sy(60)}`} stroke="currentColor" strokeWidth={1.5} />}{row && LINES.map((l) => <circle key={l.l} cx={sx(w)} cy={sy(row[l.i])} r={4} fill={hsl(l.h, 65, 50)} />)}</g>}</Plot>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">{LINES.map((l) => <span key={l.l} className="font-medium" style={{ color: wordTone(hsl(l.h)) }}>{l.l}{row ? ` ${row[l.i]}%` : ''}</span>)}</div></div>
            <Note>{row ? `At ${w} weeks ${row[4] ? `(${row[4]} babies imaged)` : ''} findings overlap, so they do not add up. ` : 'The Canadian table ends at 32 weeks. '}Half of all bleeds are there on day 1.</Note></>}
          {open && <><Slide tissue={`pd-gm-${Wk}-${blood}`} make={make} seed={3} title={`Ventricle wall at ${Wk} weeks`} /><Note>The wall of the ventricle under the microscope at {Wk} weeks{blood ? ', with blood' : ''}.</Note></>}
          {quiz && q.guess && <Next onClick={q.next}>Next baby</Next>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3b. where the oxygen failed ───────────── */
type Hie = 'sudden' | 'long' | 'preL' | 'preS' | 'kern';
const soft = (x: number, y: number, r: number): Lesion[] => [{ x: 180 + x, y, r, kind: 'soft', hue: 0 }, { x: 180 - x, y, r, kind: 'soft', hue: 0 }];
const HIE: Record<Hie, { l: string; marks: Record<string, RegionMark>; lesions: Lesion[]; where: string; why: string; cases: string[] }> = {
  sudden: { l: 'Term, sudden and near-total', marks: { thalamus: { hue: 0 }, putamen: { hue: 0, amount: 0.9 }, midbrain: { hue: 0, amount: 0.35 } }, lesions: soft(64, 32, 11), where: 'Ventrolateral thalamus, posterior putamen, cortex round the central sulcus, brainstem nuclei', why: 'The most active gray matter starves first when flow stops for minutes.', cases: ['Born at 40 weeks after a prolapsed cord, limp, pH 6.8.', 'Born at 39 weeks. The uterus ruptured minutes before.'] },
  long: { l: 'Term, partial and prolonged', marks: {}, lesions: [...soft(42, 34, 13), ...soft(98, 178, 10)], where: 'Watershed cortex and the white matter beneath it, deep in the sulci', why: 'The body protects basal ganglia and brainstem for hours. The borders between arteries pay.', cases: ['Born at 41 weeks after many hours of poor fetal tracing.', 'Born at 40 weeks. The placenta failed slowly through a day of labor.'] },
  preL: { l: 'Preterm, partial: white matter', marks: { white: { hue: 0, amount: 0.25 } }, lesions: [...soft(52, 76, 10), ...soft(66, 92, 7)], where: 'White matter beside the ventricles, mostly as diffuse gliosis', why: 'From 24 to 34 weeks immature oligodendrocytes fill this zone, and its vessels are short of reserve.', cases: ['Born at 29 weeks, ventilated for weeks, low blood pressure at times.', 'Born at 31 weeks after an infection of the membranes.'] },
  preS: { l: 'Preterm: pontosubicular necrosis', marks: { midbrain: { hue: 0, amount: 0.8 }, entorhinal: { hue: 0, amount: 0.9 }, hippocampus: { hue: 0, amount: 0.5 }, thalamus: { hue: 0, amount: 0.3 } }, lesions: [], where: 'Base of the pons (just below this slice), subiculum, often the dentate nucleus', why: 'Small immature neurons die by karyorrhexis: the nucleus breaks into balls.', cases: ['Born at 32 weeks, a severe collapse on day 1, died on day 3. Neurons in the pons hold broken nuclei.', 'Born at 33 weeks. Black nuclear balls in small neurons of the subiculum.'] },
  kern: { l: 'Kernicterus (bilirubin)', marks: { pallidum: { hue: 52 }, subthalamic: { hue: 52 }, hippocampus: { hue: 52, amount: 0.55 }, nigra: { hue: 52, amount: 0.5 } }, lesions: [], where: 'Pallidum and subthalamic nucleus, yellow when fresh. Also CA2, subiculum, nigra, cranial nerve nuclei, Purkinje cells', why: 'Bilirubin, not oxygen. Thalamus and putamen are left out, and that separates it from a sudden lack of oxygen.', cases: ['Day 6, deep jaundice, arched back and high cry.', 'Day 5, blood group mismatch, stopped feeding, eyes look down.'] },
};
const HK = Object.keys(HIE) as Hie[];
const AGE: { l: string; t: string }[] = [{ l: '12 to 48 hours', t: 'Pink shrunken bodies, dark or broken nuclei. No reaction yet.' }, { l: '3 to 5 days', t: 'Dead neurons vanish. Macrophages, plump astrocytes and new vessels arrive.' }, { l: 'Weeks', t: 'Tissue shrinks. Gliosis, mineral on dead neurons, small cysts.' }, { l: 'Months', t: 'Marbled basal ganglia: myelin laid down in the scar (status marmoratus).' }];
function HiePattern() {
  const [mode, setMode] = useState<'see' | 'quiz'>('see'); const [k, setK] = useState<Hie>('sudden'); const [age, setAge] = useState('0'); const q = useQuiz<Hie>(2); const right = HK[(q.seed * 3 + 1) % HK.length]; const quiz = mode === 'quiz'; const now = quiz ? right : k; const h = HIE[now]; const open = !quiz || !!q.guess;
  return (
    <Frame id="hie-pattern" title="Age and tempo draw the map" sub="Same loss of oxygen, four maps, and one that only looks similar. Red marks dying tissue, yellow marks bilirubin. The maps are teaching drawings." src={['pd-hie', 'pd-asph', 'pd-kern', 'pd-pvlk']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'see', l: 'Explore' }, { v: 'quiz', l: 'Predict the map' }]} onChange={setMode} />
      {!quiz && <div className="mt-3 flex flex-wrap gap-1.5">{HK.map((x) => <Chip key={x} on={x === k} onClick={() => setK(x)}>{HIE[x].l}</Chip>)}</div>}
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><BrainMap view="coronal" marks={open ? h.marks : {}} lesions={open ? h.lesions : []} title={open ? h.l : 'Brain slice, damage not shown yet'} />{now === 'preL' || now === 'preS' ? <Note>A term brain is drawn. At 24 to 34 weeks the surface is smoother.</Note> : null}</div>
        <div className="min-w-0 space-y-3">
          {quiz && <><p className="text-sm font-medium">{h.cases[q.seed % 2]}</p><Guess q={q} ask="Which map will the brain show?" options={HK.map((v) => ({ v, l: HIE[v].l }))} right={right} /></>}
          {open && <div aria-live="polite"><Verdict tone={quiz ? (q.guess === right ? 'ok' : 'warn') : 'info'} title={h.l}><span className="font-medium">{h.where}.</span> {h.why}</Verdict></div>}
          {open && now === 'preS' && <Slide tissue="pd-karyo" view={{ x: 160, y: 20, w: 200 }} title="Karyorrhexis in the base of the pons" />}{open && now === 'preL' && <Slide tissue="pvl" title="Focus of periventricular leukomalacia" />}
          {quiz && q.guess && <Next onClick={q.next}>Next baby</Next>}
        </div>
      </div>
      <div className="mt-4 border-t pt-4"><Segmented label="How old is the damage?" value={age} options={AGE.map((a, i) => ({ v: String(i), l: a.l }))} onChange={setAge} /><p className="mt-2 text-sm" aria-live="polite">{AGE[Number(age)]?.t}</p><Note>Cooling slows this clock, so tissue can look younger than it is. Plump astrocytes or macrophages on the first day mean that the injury began before birth.</Note></div>
    </Frame>
  );
}

/* ───────────── 3c. normal or not ───────────── */
interface NB { k: string; ok: boolean; l: string; from: string; why: string; zoom?: number }
const NBS: NB[] = [
  { k: 'germinal-matrix', ok: true, l: 'Germinal matrix', from: 'Born at 25 weeks, lived one hour. Wall of the lateral ventricle.', why: 'A sheet of dividing dark cells with thin vessels is expected until about 36 weeks.' },
  { k: 'gmh', ok: false, l: 'Germinal matrix hemorrhage', from: 'Born at 26 weeks, died on day 2. Wall of the lateral ventricle.', why: 'Fresh red cells burst the matrix apart.' },
  { k: 'cerebellum-infant', ok: true, l: 'External granular layer', from: 'Term baby, died of a heart defect. Cerebellum.', why: 'An outer band of small dark cells under the pia is normal until the end of the second year. Medulloblastoma would destroy the layers.' },
  { k: 'pd-youngwhite', ok: true, l: 'White matter before myelin', from: 'Born at 30 weeks, died on day 1. Frontal white matter.', why: 'Many small nuclei and no myelin are normal at this age. It is neither a glioma nor a leukodystrophy.' },
  { k: 'pvl', ok: false, l: 'Periventricular leukomalacia', from: 'Born at 29 weeks, died after two weeks. White matter beside the ventricle.', why: 'A dead focus with foamy macrophages, swollen axons at the rim and plump astrocytes round it.' },
  { k: 'pd-youngcortex', ok: true, l: 'Immature cortex', from: 'Born at 27 weeks, lived two hours. Frontal cortex.', why: 'Crowded small dark neurons in columns are normal before term. It is not dysplasia type I.' },
  { k: 'pd-karyo', ok: false, l: 'Pontosubicular necrosis', from: 'Born at 32 weeks, died on day 3. Base of the pons.', why: 'Small neurons with pink bodies and nuclei broken into balls.', zoom: 240 },
  { k: 'lissencephaly', ok: false, l: 'Lissencephaly', from: 'Term baby with seizures. Occipital cortex.', why: 'Four layers with a pale cell-sparse zone. Crowding is normal in a baby, four layers are not.' },
];
function NewbornSlide() {
  const q = useQuiz<'yes' | 'no'>(1); const n = NBS[(q.seed * 5 + 2) % NBS.length]; const [name, setName] = useState<string | null>(null); const [sc, setSc] = useState([0, 0]); const opts = mixed(NBS.map((x) => x.l), n.l, 4, q.seed); const pick = (l: string) => { if (name) return; setName(l); setSc(([a, b]) => [a + (l === n.l ? 1 : 0), b + 1]); };
  return (
    <Frame id="newborn-slide" title="Normal for the age, or not?" sub="Half of the mistakes in newborn brains are normal tissue called disease. Every slide is generated." src={['pd-gm', 'pd-egl', 'pd-kin', 'pd-pvlk']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Scope key={q.seed} tissue={n.k} seed={q.seed + 3} start={n.zoom ? { x: 200, y: 60, w: n.zoom } : undefined} labels={!!name} title="Newborn brain" /></div>
        <div className="min-w-0 space-y-3">
          <p className="text-sm"><span className="font-semibold">From:</span> {n.from}</p>
          <Guess q={q} ask="Normal for this age?" options={[{ v: 'yes', l: 'Normal' }, { v: 'no', l: 'Abnormal' }]} right={n.ok ? 'yes' : 'no'} />
          {q.guess && <div><div className="mb-1.5 flex justify-between gap-2 text-sm"><span className="font-medium">Name what you see</span><span className="text-xs text-muted-foreground">{sc[0]} of {sc[1]} named</span></div><div className="flex flex-wrap gap-1.5">{opts.map((l) => <Chip key={l} on={name === l} disabled={!!name} tone={name ? (l === n.l ? 'right' : l === name ? 'wrong' : undefined) : undefined} onClick={() => pick(l)}>{l}</Chip>)}</div></div>}
          {name && <><Verdict tone={n.ok ? 'ok' : 'warn'} title={`${n.l}: ${n.ok ? 'normal' : 'abnormal'}`}>{n.why}</Verdict><Next onClick={() => { q.next(); setName(null); }}>Next slide</Next></>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 4a. name the storage ───────────── */
/** electron micrograph drawn from a seed: gray plate with one swollen lysosome */
function EmPic({ em, seed }: { em: Em; seed: number }) {
  const id = `pd${useId().replace(/:/g, '')}`; const R = rng(seed * 11 + 3); const ring = (x: number, y: number, r: number, key: string) => <g key={key}><circle cx={x} cy={y} r={r + 2} fill="hsl(40 6% 78%)" />{Array.from({ length: Math.max(1, Math.floor(r / 3.4)) }, (_, i) => { const q = r - i * 3.4; return <path key={i} d={Array.from({ length: 25 }, (_, j) => { const a = (j / 24) * 6.283; const t = q * (1 + 0.05 * Math.sin(a * 3 + x)); return `${j ? 'L' : 'M'}${(x + Math.cos(a) * t).toFixed(1)} ${(y + Math.sin(a) * t).toFixed(1)}`; }).join('')} fill="none" stroke="hsl(40 8% 20%)" strokeWidth={1.25} />; })}</g>;
  const inside = (): ReactNode => {
    if (em === 'mcb') return [[104, 92, 32], [176, 76, 26], [168, 142, 34], [96, 156, 22], [232, 118, 24], [226, 168, 18]].map(([x, y, r], i) => ring(x + R() * 8, y + R() * 8, r, `r${i}`));
    if (em === 'curvi') return Array.from({ length: 190 }, (_, i) => { const x = 60 + R() * 200, y = 44 + R() * 148, a = R() * 6.28, s = 5 + R() * 5, b = a + 1.6 + R(); return <path key={i} d={`M${x.toFixed(1)} ${y.toFixed(1)}q${(Math.cos(a) * s).toFixed(1)} ${(Math.sin(a) * s).toFixed(1)} ${((Math.cos(a) + Math.cos(b)) * s).toFixed(1)} ${((Math.sin(a) + Math.sin(b)) * s).toFixed(1)}`} fill="none" stroke="hsl(40 8% 18%)" strokeWidth={2} strokeLinecap="round" />; });
    if (em === 'finger') return [[110, 86, 0.3], [192, 92, -0.7], [126, 156, 1.1], [210, 160, 0.1]].map(([x, y, a], k) => <g key={k} transform={`translate(${x} ${y}) rotate(${(a * 57).toFixed(0)})`}>{Array.from({ length: 13 }, (_, i) => <path key={i} d={`M-38 ${-27 + i * 4.5}Q-12 ${-38 + i * 4.5} 6 ${-27 + i * 4.5}T40 ${-29 + i * 4.5}`} fill="none" stroke="hsl(40 8% 20%)" strokeWidth={1.4} />)}</g>);
    if (em === 'grod') return [[98, 84, 30], [160, 74, 22], [214, 104, 32], [126, 148, 34], [196, 168, 26]].map(([x, y, r], k) => <g key={k}><circle cx={x} cy={y} r={r} fill="hsl(40 7% 30%)" stroke="hsl(40 8% 12%)" strokeWidth={1.4} />{Array.from({ length: 90 }, (_, i) => { const a = R() * 6.28, q = Math.sqrt(R()) * r * 0.93; return <circle key={i} cx={x + Math.cos(a) * q} cy={y + Math.sin(a) * q} r={0.8 + R() * 0.7} fill={R() < 0.5 ? 'hsl(40 6% 50%)' : 'hsl(40 8% 14%)'} />; })}</g>);
    if (em === 'tubes') return Array.from({ length: 34 }, (_, i) => { const x = 62 + R() * 150, y = 48 + (i / 34) * 140, a = -0.35 + R() * 0.3; return <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a * 57).toFixed(0)})`}><path d="M0 0q9 -4 18 0t18 0t18 0t18 0" fill="none" stroke="hsl(40 8% 22%)" strokeWidth={4.2} /><path d="M0 0q9 -4 18 0t18 0t18 0t18 0" fill="none" stroke="hsl(40 6% 80%)" strokeWidth={2} /><path d="M9 -3l5 5M27 -3l5 5M45 -3l5 5M63 -3l5 5" stroke="hsl(40 8% 30%)" strokeWidth={0.9} /></g>; });
    return Array.from({ length: 420 }, (_, i) => { const x = 56 + R() * 210, y = 40 + R() * 158; return <g key={i} fill="hsl(40 8% 14%)"><circle cx={x} cy={y} r={1.5} /><circle cx={x + 2} cy={y + 1} r={1.2} /><circle cx={x} cy={y + 2.2} r={1.2} /></g>; });
  };
  const dots = Array.from({ length: 150 }, () => [R() * 320, R() * 236] as const);
  return (
    <svg viewBox="0 0 320 236" className="h-auto w-full rounded-xl" role="img" aria-label="Electron microscope model of the stored material"><title>Electron microscope model of the stored material</title>
      <defs><clipPath id={id}><ellipse cx={162} cy={118} rx={112} ry={84} /></clipPath></defs><rect width={320} height={236} fill="hsl(40 7% 66%)" />{dots.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.3} fill="hsl(40 8% 34%)" />)}
      {[[28, 60, 20], [290, 180, -30], [284, 42, 50]].map(([x, y, a], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}><ellipse rx={22} ry={10} fill="hsl(40 6% 50%)" stroke="hsl(40 8% 18%)" strokeWidth={1.6} /><path d="M-13 -6v11M-5 -8v12M4 -5v12M12 -6v10" stroke="hsl(40 8% 18%)" strokeWidth={1.3} /></g>)}
      <ellipse cx={162} cy={118} rx={112} ry={84} fill={em === 'glyc' || em === 'tubes' ? 'hsl(40 6% 84%)' : 'hsl(40 6% 74%)'} stroke="hsl(40 8% 14%)" strokeWidth={2} /><g clipPath={`url(#${id})`}>{inside()}</g>
      <path d="M252 222h48" stroke="hsl(0 0% 8%)" strokeWidth={3} /><text x={276} y={216} fontSize={10.5} textAnchor="middle" fill="hsl(0 0% 8%)">0.5 µm</text>
    </svg>
  );
}
const SMEAR: Record<Sto, boolean> = { tay: false, cln1: false, cln2: false, cln3: true, gaucher: false, pompe: true };
function SmearPic({ vac, seed }: { vac: boolean; seed: number }) {
  const R = rng(seed + 77); const cells: [number, number][] = []; for (let i = 0; i < 260 && cells.length < 46; i++) { const x = 12 + R() * 296, y = 12 + R() * 126; if (Math.hypot(x - 160, y - 75) > 48 && cells.every(([a, b]) => Math.hypot(a - x, b - y) > 23)) cells.push([x, y]); }
  return <svg viewBox="0 0 320 150" className="h-auto w-full rounded-xl" role="img" aria-label="Blood smear with one lymphocyte"><title>Blood smear with one lymphocyte</title><rect width={320} height={150} fill="hsl(40 40% 96%)" />{cells.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={11} fill="hsl(8 62% 74%)" /><circle cx={x} cy={y} r={4.4} fill="hsl(12 60% 86%)" /></g>)}<circle cx={160} cy={75} r={31} fill="hsl(214 55% 80%)" stroke="hsl(214 35% 60%)" /><ellipse cx={154} cy={72} rx={20} ry={19} fill="hsl(266 48% 36%)" />{vac && [[180, 62, 5.5], [184, 76, 6.5], [176, 90, 5.5], [160, 98, 5], [143, 95, 4], [170, 50, 4]].map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="hsl(40 50% 98%)" stroke="hsl(214 30% 60%)" strokeWidth={0.8} />)}</svg>;
}
const STIS: Record<(typeof STO)[Sto]['cell'], string> = { store: 'storage-neurons', ncl: 'pd-ncl', gau: 'pd-gaucher', pompe: 'pd-pompe' };
type Look = 'smear' | 'slide' | 'em';
function StorageId() {
  const q = useQuiz<Sto>(3); const k = stoCase(q.seed); const d = STO[k]; const [seen, setSeen] = useState<Look[]>([]); const [view, setView] = useState<Look>('smear'); const open = !!q.guess; const go = (l: Look) => { setView(l); setSeen((o) => (o.includes(l) ? o : [...o, l])); }; const opts = mixed(STOK, k, 5, q.seed).map((v) => ({ v, l: STO[v].l })); const T: Record<Look, string> = { smear: 'Blood smear', slide: 'Tissue', em: 'Electron microscope' }; const shown = open || seen.includes(view);
  return (
    <Frame id="storage-id" title="What is stored in this child?" sub="Order as little as you can: blood first, tissue second, electron microscope last. Pictures are generated models." src={['pd-lsd', 'pd-ncl', 'pd-ncld']}>
      <p className="mb-3 rounded-xl bg-muted/60 p-3 text-sm font-medium">{d.baby}</p>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Order a test">{(['smear', 'slide', 'em'] as Look[]).map((l) => <Chip key={l} on={view === l && shown} onClick={() => go(l)}>{T[l]}</Chip>)}</div>
          {!shown ? <div className="grid h-44 place-items-center rounded-xl border border-dashed text-sm text-muted-foreground">Pick a test to see it</div> : view === 'smear' ? <><SmearPic vac={SMEAR[k]} seed={q.seed} /><Note>{SMEAR[k] ? 'The lymphocyte holds clear vacuoles.' : 'The lymphocyte has no vacuoles.'}</Note></> : view === 'slide' ? <><Slide tissue={STIS[d.cell]} seed={q.seed} view={{ x: 120, y: 90, w: 380 }} title="Brain or cord tissue" /><Note>{d.cell === 'gau' ? 'Large pale cells crowd round vessels.' : d.cell === 'ncl' ? 'Yellow-brown granules fill the neurons.' : d.cell === 'pompe' ? 'Motor neurons of the cord with pale lakes.' : 'Round foamy neurons, nucleus pushed aside.'}</Note></> : <EmPic em={d.em} seed={q.seed} />}
        </div>
        <div className="min-w-0 space-y-3">
          <Guess q={q} ask="Diagnosis" options={opts} right={k} />
          {open && <><div aria-live="polite"><Verdict tone={q.guess === k ? 'ok' : 'warn'} title={d.l}>{d.why} {seen.length === 0 ? 'You called it from the story alone: still prove it.' : seen.length === 1 ? 'One test was enough.' : ''}</Verdict></div><Rows rows={[['Missing', d.lack], ['Electron microscope', d.emText], ['Proof without brain', d.site]]} />{view !== 'em' && <EmPic em={d.em} seed={q.seed} />}<Next onClick={() => { q.next(); setSeen([]); setView('smear'); }}>Next child</Next></>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 4b. heteroplasmy ───────────── */
const VARI = { '8993': { l: 'm.8993T>G (Leigh)', sick: 78, grey: 63, n: 8, t: 'People with symptoms had a median of 90% mutant (78 to 95), people without had 44% (37 to 63).' }, '3243': { l: 'm.3243A>G (MELAS)', sick: 0, grey: 0, n: 30, t: 'No single cut: age, tissue and other genes matter as much. Color shows the share only.' } } as const;
function Pie({ x, y, r, p, hue }: { x: number; y: number; r: number; p: number; hue: number }) { const q = clamp(p, 0, 99.99) / 100; const a = q * 2 * Math.PI; return <g><circle cx={x} cy={y} r={r} fill={hsl(210, 30, 82)} stroke="currentColor" strokeOpacity={0.4} />{q > 0.002 && <path d={`M${x} ${y}V${y - r}A${r} ${r} 0 ${q > 0.5 ? 1 : 0} 1 ${(x + Math.sin(a) * r).toFixed(2)} ${(y - Math.cos(a) * r).toFixed(2)}Z`} fill={hsl(hue, 70, 45)} />}</g>; }
function Heteroplasmy() {
  const [v, setV] = useState<keyof typeof VARI>('8993'); const [m, setM] = useState(50); const [n, setN] = useState(8); const [seed, setSeed] = useState(1); const V = VARI[v]; const kids = eggs(m, n, 24, seed); const col = (p: number) => (V.sick ? (p >= V.sick ? 0 : p > V.grey ? 40 : 150) : 262); const c = [kids.filter((p) => col(p) === 0).length, kids.filter((p) => col(p) === 40).length]; const sd = spread(m, n);
  const [b, setB] = useState(12); const [age, setAge] = useState(38); const fix = ageFix(b, age); const top = b / Math.pow(0.977, age + 12) >= 100;
  return (
    <Frame id="heteroplasmy" title="The luck of the egg" sub="Each egg gets a small random sample of the mother's mitochondrial DNA. The simulator draws 24 eggs. The sample sizes are a model." src={['pd-m8993', 'pd-bott', 'pd-grady', 'pd-melas']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <svg viewBox="0 0 360 250" className="h-auto w-full" role="img" aria-label={`Mother ${m} percent mutant, 24 eggs`}><title>{`Mother ${m} percent mutant, 24 eggs`}</title><Pie x={180} y={34} r={26} p={m} hue={col(m)} /><Txt x={214} y={38} a="start" b>{`mother ${m}%`}</Txt><path d="M180 62V76M40 84H320M40 84v8M320 84v8M180 76v8" stroke="currentColor" strokeOpacity={0.5} fill="none" /><Txt x={186} y={75} a="start" s={10}>bottleneck</Txt>{kids.map((p, i) => <g key={i}><Pie x={32 + (i % 8) * 42} y={112 + Math.floor(i / 8) * 50} r={15} p={p} hue={col(p)} /><Txt x={32 + (i % 8) * 42} y={138 + Math.floor(i / 8) * 50} s={10}>{`${Math.round(p)}%`}</Txt></g>)}</svg>
          <div className="grid grid-cols-3 gap-2"><Stat label="Lowest egg" value={`${Math.round(Math.min(...kids))}%`} /><Stat label="Highest egg" value={`${Math.round(Math.max(...kids))}%`} /><Stat label="Spread (SD)" value={`${sd.toFixed(0)} pts`} /></div>
        </div>
        <div className="min-w-0 space-y-3">
          <Segmented label="Variant" value={v} options={[{ v: '8993', l: VARI['8993'].l }, { v: '3243', l: VARI['3243'].l }]} onChange={(x) => { setV(x); setN(VARI[x].n); }} />
          <Slider label="Mother's mutant share" value={m} min={0} max={100} step={5} unit="%" onChange={setM} /><Slider label="Genomes that pass the bottleneck" value={n} min={2} max={100} onChange={setN} hint="Fewer genomes, bigger jumps. m.8993 drifts faster than m.3243." /><Next onClick={() => setSeed((s) => s + 1)}>Draw 24 new eggs</Next>
          <div aria-live="polite"><Verdict tone={V.sick && c[0] ? 'warn' : 'info'} title={V.sick ? `${c[0]} of 24 eggs at 78% or more` : 'A wide spread, no single threshold'}>{V.t}{V.sick ? ` ${c[1]} more fall in the gap between 63 and 78%.` : ''}</Verdict></div>
        </div>
      </div>
      <div className="mt-4 grid gap-4 border-t pt-4 md:grid-cols-2">
        <div className="min-w-0"><Plot h={200} x={[0, 80]} y={[0, 100]} xTicks={[0, 20, 40, 60, 80]} yTicks={[0, 25, 50, 75, 100]} xLabel="age in years" yLabel="% mutant in blood" title="Blood share of m.3243A>G falls with age">{(sx, sy) => <g>{[90, 60, 30].map((s) => <path key={s} d={pathOf(Array.from({ length: 41 }, (_, i) => [i * 2, s * Math.pow(0.977, i * 2 + 12)] as [number, number]), sx, sy)} fill="none" stroke="currentColor" strokeOpacity={0.3} strokeWidth={1.5} />)}<path d={pathOf(Array.from({ length: 41 }, (_, i) => [i * 2, fix * Math.pow(0.977, i * 2 + 12)] as [number, number]), sx, sy)} fill="none" stroke={hsl(262)} strokeWidth={2.6} /><circle cx={sx(age)} cy={sy(top ? 100 * Math.pow(0.977, age + 12) : b)} r={5} fill={hsl(0)} /></g>}</Plot></div>
        <div className="min-w-0 space-y-3"><div className="text-sm font-medium">Read a blood result for m.3243A&gt;G</div><Slider label="Blood shows" value={b} min={0} max={80} unit="%" onChange={setB} /><Slider label="Age at the test" value={age} min={1} max={80} unit=" years" onChange={setAge} /><div aria-live="polite"><Verdict tone={b === 0 ? 'info' : fix >= 50 ? 'warn' : 'info'} title={`Age-corrected: ${top ? 'above 95' : Math.round(fix)}%`}>{b === 0 ? 'Zero in an adult\'s blood does not exclude MELAS. Test urine or muscle.' : top ? 'The pair of values is beyond the formula. Recheck the sample and test another tissue.' : 'Blood loses about 2.3% of its mutant share every year. Brain and muscle do not. Brain at autopsy held 53.8 to 85.2%.'}</Verdict></div></div>
      </div>
    </Frame>
  );
}

/* ───────────── 4c. the map of energy failure ───────────── */
type En = 'leigh' | 'wern' | 'melas' | 'alpers' | 'kern';
const mk = (o: Record<string, number>, hue = 0): Record<string, RegionMark> => Object.fromEntries(Object.entries(o).map(([k, a]) => [k, { hue, amount: a }]));
const ENE: Record<En, { l: string; cor: Record<string, RegionMark>; view: 'midline' | 'side'; oth: Record<string, RegionMark>; les?: Lesion[]; story: string; t: string; sep: string }> = {
  leigh: { l: 'Leigh syndrome', cor: mk({ putamen: 1, caudate: 0.6, thalamus: 0.5, nigra: 0.9, subthalamic: 0.8, midbrain: 0.5 }), view: 'midline', oth: mk({ midbrain: 0.8, pons: 0.45, medulla: 0.6, nigra: 1, cerebellum: 0.25 }), story: 'Baby, 8 months. Lost skills after a cold, odd breathing, high lactate.', t: 'Both sides alike: putamen, midbrain, floor of the fourth ventricle, dentate.', sep: 'Mamillary bodies are usually spared. Neurons survive inside the lesion.' },
  wern: { l: 'Wernicke disease', cor: mk({ thalamus: 0.7, hypothalamus: 1, midbrain: 0.5 }), view: 'midline', oth: mk({ thalamus: 0.7, hypothalamus: 1, midbrain: 0.7 }), story: 'Child on tube feeding without vitamins for weeks. Eyes do not move, drowsy.', t: 'Mamillary bodies, medial thalamus, tectum, gray matter round the aqueduct. Children may add the putamen.', sep: 'Same tissue as Leigh, other map, and thiamine treats it.' },
  melas: { l: 'MELAS', cor: mk({ parietal: 0.8, temporal: 0.5 }), view: 'side', oth: mk({ occipital: 1, parietal: 0.85, temporal: 0.5 }), story: 'Girl, 14 years, short, hard of hearing. Headache, seizures, loses half of her visual field.', t: 'Cortex dies in layers in parietal, lateral temporal and occipital lobes.', sep: 'It crosses artery borders and never hit the medial temporal lobe in the autopsy series. Calcium in the basal ganglia is common.' },
  alpers: { l: 'Alpers disease (POLG)', cor: mk({ parietal: 0.6, thalamus: 0.35 }), view: 'side', oth: mk({ occipital: 1, parietal: 0.6, cerebellum: 0.7 }), story: 'Toddler, 18 months. Status epilepticus, raised liver enzymes.', t: 'Occipital cortex first, then other cortex. Purkinje cells vanish.', sep: 'Look at the liver, and avoid valproate.' },
  kern: { l: 'Kernicterus', cor: mk({ pallidum: 1, subthalamic: 1, hippocampus: 0.5, nigra: 0.4 }, 52), view: 'midline', oth: mk({ nigra: 0.6, medulla: 0.4, cerebellum: 0.3 }, 52), story: 'Newborn, day 6, deep jaundice, arched back.', t: 'Pallidum and subthalamic nucleus, yellow.', sep: 'Not an energy disease of the genes: bilirubin. Putamen and thalamus are left out.' },
};
const EK = Object.keys(ENE) as En[];
function LeighMap() {
  const [mode, setMode] = useState<'see' | 'quiz'>('see'); const [k, setK] = useState<En>('leigh'); const q = useQuiz<En>(1); const right = EK[(q.seed * 2 + 1) % EK.length]; const quiz = mode === 'quiz'; const now = quiz ? right : k; const e = ENE[now]; const open = !quiz || !!q.guess;
  return (
    <Frame id="leigh-map" title="Mirror images: read the map" sub="Metabolic disease hits both sides alike. Which nuclei are taken, and which are spared, names it. Color strength is a teaching scale." src={['pd-lei', 'pd-melas', 'pd-alp', 'pd-kern']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'see', l: 'Explore' }, { v: 'quiz', l: 'Name the map' }]} onChange={setMode} />
      {!quiz && <div className="mt-3 flex flex-wrap gap-1.5">{EK.map((x) => <Chip key={x} on={x === k} onClick={() => setK(x)}>{ENE[x].l}</Chip>)}</div>}
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2"><BrainMap view="coronal" marks={e.cor} title={open ? `${e.l}, coronal` : 'Coronal map'} /><BrainMap view={e.view} marks={e.oth} title={open ? `${e.l}, ${e.view}` : 'Second map'} /></div>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3"><p className="text-sm"><span className="font-semibold">Story:</span> {e.story}</p>{quiz && <Guess q={q} ask="Which disease draws this map?" options={EK.map((v) => ({ v, l: ENE[v].l }))} right={right} />}{open && <div aria-live="polite"><Verdict tone={quiz ? (q.guess === right ? 'ok' : 'warn') : 'info'} title={e.l}>{e.t} {e.sep}</Verdict></div>}{quiz && q.guess && <Next onClick={q.next}>Next map</Next>}</div>
        <div className="min-w-0">{open && (now === 'leigh' || now === 'wern') ? <><div className="grid grid-cols-2 gap-2"><figure className="min-w-0"><Slide tissue="leigh" view={{ x: 200, y: 150, w: 260 }} title="Leigh syndrome: neurons survive" /><figcaption className="mt-1 text-xs">Leigh: vacuoles, thick capillaries, living neurons</figcaption></figure><figure className="min-w-0"><Slide tissue="infarct-day3" view={{ x: 200, y: 150, w: 260 }} title="Infarct, day 3" /><figcaption className="mt-1 text-xs">Infarct, day 3: the neurons are dead</figcaption></figure></div><Note>{now === 'wern' ? 'Wernicke tissue looks like the left picture, often with small fresh bleeds.' : 'The fastest way to tell energy failure from a stroke.'}</Note></> : open && now === 'melas' ? <Note>More on muscle with ragged red fibers: <Go id="muscle-reading">reading muscle</Go>. Blood can mislead: see the egg simulator above.</Note> : null}</div>
      </div>
    </Frame>
  );
}

/* ───────────── 4d. treatable now ───────────── */
const WIN: { id: string; l: string; a: number; b: number; hue: number; t: string; ok: boolean }[] = [
  { id: 'cln1', l: 'CLN1', a: 0.5, b: 2, hue: 300, t: 'Starts at 6 to 24 months. PPT1 on a blood spot. No approved treatment that changes the course.', ok: false },
  { id: 'cln2', l: 'CLN2', a: 1, b: 4, hue: 142, t: 'Starts at 1 to 4 years: late speech, then a seizure. TPP1 on a blood spot. Cerliponase alfa into the ventricle at any age.', ok: true },
  { id: 'cln3', l: 'CLN3', a: 4, b: 7, hue: 262, t: 'Starts at 4 to 7 years with loss of sight. Vacuolated lymphocytes, then the gene. No approved treatment that changes the course.', ok: false },
  { id: 'tay', l: 'Tay-Sachs', a: 0.1, b: 1, hue: 28, t: 'Starts in the first year. Hexosaminidase A in blood. No approved treatment that changes the course.', ok: false },
  { id: 'alp', l: 'Alpers', a: 0.5, b: 3, hue: 0, t: 'Starts at 6 months to 3 years with seizures. Test POLG, avoid valproate. No approved treatment that changes the course.', ok: false },
];
const DRUG: (Stop & { more: string; brain: string })[] = [
  { id: 'cln2', when: 'Jul 2024', what: 'CLN2: cerliponase alfa, all ages', note: 'Before that only from age 3', more: 'The missing enzyme TPP1, run into the ventricle through an implanted port.', brain: 'Yes, given straight into the fluid' },
  { id: 'npc1', when: 'Sep 2024', what: 'Niemann-Pick C: arimoclomol and levacetylleucine', note: 'Approved four days apart', more: 'Both are taken by mouth. Arimoclomol is used together with miglustat.', brain: 'Yes, small molecules' },
  { id: 'tk2', when: 'Nov 2025', what: 'TK2 deficiency: doxecitine plus doxribtimine', note: 'Muscle weakness', more: 'The building blocks that the missing enzyme cannot supply to mitochondrial DNA. Mostly a muscle disease.', brain: 'Aimed at muscle' },
  { id: 'mps2', when: 'Mar 2026', what: 'Hunter disease: tividenofusp alfa', note: 'Accelerated approval', more: 'The enzyme is fused to a part that is carried across vessel walls of the brain. Heparan sulfate in spinal fluid fell by about 91% at week 24. Proof of clinical benefit is still due.', brain: 'Yes, carried across' },
  { id: 'mps3', when: 'Sep 2026', what: 'Sanfilippo A: rebisufligene etisparvovec', note: 'Gene therapy, one infusion', more: 'For children whose development is still preserved. A virus shell brings a working gene.', brain: 'Yes, gene reaches brain cells' },
  { id: 'npc2', when: 'Nov 2026', what: 'Niemann-Pick C: adrabetadex', note: 'Neurologic onset in infancy', more: 'A sugar ring given into the spinal fluid. Median survival 8.5 against 4.9 years in matched outside controls (36 treated). Not a randomized comparison.', brain: 'Yes, given into the fluid' },
  { id: 'pdh', when: 'Dec 2026', what: 'PDH deficiency: sodium dichloroacetate', note: 'Motor endpoint missed', more: 'It keeps the enzyme switched on. The randomized motor endpoint was missed (P = 0.51), so read the label before you promise an effect.', brain: 'Yes, small molecule' },
];
const PANEL: { l: string; on: boolean; t: string }[] = [
  { l: 'Pompe disease', on: true, t: 'Enzyme on the blood spot, and treatment early saves the heart.' }, { l: 'Tay-Sachs disease', on: false, t: 'No treatment that changes the course yet, so it is not on the panel. Carrier tests are offered instead.' }, { l: 'Hunter disease (MPS II)', on: true, t: 'On the panel, and since 2026 a drug reaches the brain.' }, { l: 'CLN2 disease', on: false, t: 'Treatable, yet not on the December 2025 panel. Think of it at late speech.' }, { l: 'Hurler disease (MPS I)', on: true, t: 'On the panel: early treatment protects the brain.' }, { l: 'Niemann-Pick C', on: false, t: 'Not on the panel. Think of it in long newborn jaundice and in a clumsy child.' }, { l: 'Krabbe disease, infantile', on: true, t: 'On the panel: treatment works only before the first signs.' }, { l: 'Metachromatic leukodystrophy', on: true, t: 'Added at the end of 2025.' }, { l: 'Gaucher disease', on: false, t: 'Not on the federal panel. Some states may test for it on their own.' }, { l: 'Duchenne dystrophy', on: true, t: 'Added at the end of 2025.' },
];
function TreatableNow() {
  const [age, setAge] = useState(3); const [w, setW] = useState('cln2'); const [d, setD] = useState('cln2'); const q = useQuiz<'yes' | 'no'>(1); const p = PANEL[(q.seed * 3 + 1) % PANEL.length]; const X = (v: number) => 78 + (v / 8) * 270; const s = WIN.find((x) => x.id === w) ?? WIN[1]; const g = DRUG.find((x) => x.id === d) ?? DRUG[0];
  return (
    <Frame id="treatable-now" title="Age, test, treatment" sub="When each disease shows itself, what has been approved, and what the newborn screen finds before you do." src={['pd-ncld', 'pd-cln', 'pd-fda', 'pd-mps2', 'pd-mps3', 'pd-pdc', 'pd-rusp']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <svg viewBox="0 0 360 168" className="h-auto w-full" role="group" aria-label="Age at first signs by disease"><title>Age at first signs by disease</title>{WIN.map((x, i) => { const on = age >= x.a && age <= x.b; return <g key={x.id} role="button" tabIndex={0} aria-pressed={w === x.id} aria-label={x.l} className="cursor-pointer" onClick={() => setW(x.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setW(x.id); } }}><rect x={0} y={i * 26} width={360} height={25} fill="currentColor" opacity={w === x.id ? 0.1 : 0} rx={5} /><Txt x={72} y={17 + i * 26} a="end" b={on}>{x.l}</Txt><rect x={X(x.a)} y={5 + i * 26} width={X(x.b) - X(x.a)} height={15} rx={5} fill={hsl(x.hue)} opacity={on ? 1 : 0.3} />{x.ok && <Txt x={X(x.b) + 6} y={17 + i * 26} a="start">treatable</Txt>}</g>; })}<path d={`M${X(age).toFixed(1)} 0V134`} stroke="currentColor" strokeWidth={2} />{[0, 2, 4, 6, 8].map((v) => <Txt key={v} x={X(v)} y={148}>{String(v)}</Txt>)}<Txt x={213} y={163}>age at first signs, years</Txt></svg>
          <Slider label="Child's age at first signs" value={age} min={0} max={8} step={0.25} unit=" years" onChange={setAge} />
          <div aria-live="polite"><Verdict tone={s.ok ? 'ok' : 'info'} title={s.l}>{s.t}</Verdict></div>
          <div className="border-t pt-3"><Guess q={q} ask={`${p.l}: on the US newborn panel?`} options={[{ v: 'yes', l: 'Yes' }, { v: 'no', l: 'No' }]} right={p.on ? 'yes' : 'no'} />{q.guess && <div className="mt-2 space-y-2"><p className="text-sm">{p.t}</p><Next onClick={q.next}>Next disease</Next></div>}<Note>Federal panel of December 15, 2025. States decide what they test.</Note></div>
        </div>
        <div className="min-w-0 space-y-3"><div className="text-sm font-medium">Approved in the United States, tap one</div><Timeline label="Approvals in time order" stops={DRUG} picked={d} onPick={setD} /><div aria-live="polite"><Verdict tone="info" title={g.what}>{g.more}<br /><span className="font-medium">Reaches the brain?</span> {g.brain}.</Verdict></div></div>
      </div>
    </Frame>
  );
}

export const TOOLS_PD: Record<string, () => ReactElement> = {
  'build-clock': () => <BuildClock />,
  'migration-lab': () => <MigrationLab />,
  'cortex-folds': () => <CortexFolds />,
  'chiari-map': () => <ChiariMap />,
  'fcd-typer': () => <FcdTyper />,
  'hs-typer': () => <HsTyper />,
  'seizure-free': () => <SeizureFree />,
  'matrix-slice': () => <MatrixSlice />,
  'hie-pattern': () => <HiePattern />,
  'newborn-slide': () => <NewbornSlide />,
  'storage-id': () => <StorageId />,
  'heteroplasmy': () => <Heteroplasmy />,
  'leigh-map': () => <LeighMap />,
  'treatable-now': () => <TreatableNow />,
};
