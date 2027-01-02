/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Check, Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { Crowd } from '@/components/care/Crowd';
import { NerveField, NerveScope, TeasedFiber } from '@/components/micro/NerveField';
import { Scope } from '@/components/micro/Scope';
import { pathOf } from '@/lib/plot';
import { useClock } from '@/lib/useClock';
import { cn } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import {
  CONTROL, G_BEST, IENF, LEVELS, ROUND, TL, causeCase, count, gBand, gRatio, hitChance, ienf, lesions, linear, nerve, onion, rankNerve, reading, relSpeed, sizes, skinCase, skinSection, speed, tray, vascCall,
  type Cause, type Dx, type Emg, type Flag, type Pace, type Recipe, type Sex, type Shape, type Spread, type Tease,
} from '@/lib/clinical/pn';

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
const Next = ({ onClick, children = 'Next nerve' }: { onClick: () => void; children?: ReactNode }) => <Button variant="outline" onClick={onClick}><Shuffle className="h-4 w-4" /> {children}</Button>;

/* ───────────── 1. the nerve bench ───────────── */
type Build = Required<Pick<Recipe, 'loss' | 'active' | 'sprout' | 'thin' | 'bulb' | 'tom' | 'edema' | 'bias'>> & { spread: Spread };
const PLAIN: Build = { loss: 0, active: 0, sprout: 0, thin: 0, bulb: 0, tom: 0, edema: 0, bias: 0, spread: 'even' };
function SizeBars({ now, was }: { now: number[]; was: number[] }) {
  const top = Math.max(10, ...now, ...was) * 1.08;
  return <Plot h={170} x={[0.5, 15.5]} y={[0, top]} xTicks={[2, 4, 6, 8, 10, 12, 14]} yTicks={[0, Math.round(top / 20) * 10, Math.round(top / 10) * 10]} xLabel="fiber width, µm" yLabel="fibers" title="Fibers by size, this nerve against the healthy one">
    {(sx, sy) => <g>{was.map((v, i) => <rect key={`w${i}`} x={sx(i + 0.58)} width={sx(1.42) - sx(0.58)} y={sy(v)} height={Math.max(0, sy(0) - sy(v))} fill="none" stroke="currentColor" strokeOpacity={0.45} strokeDasharray="3 2" />)}{now.map((v, i) => <rect key={`n${i}`} x={sx(i + 0.66)} width={sx(1.34) - sx(0.66)} y={sy(v)} height={Math.max(0, sy(0) - sy(v))} fill={hsl(i + 1 < 7 ? 200 : 28, 70)} />)}<line x1={sx(6.5)} x2={sx(6.5)} y1={sy(top)} y2={sy(0)} stroke="currentColor" strokeOpacity={0.5} strokeDasharray="4 3" /><text x={sx(6.5) - 4} y={sy(top) + 11} fontSize={10} textAnchor="end" fill="currentColor">small</text><text x={sx(6.5) + 4} y={sy(top) + 11} fontSize={10} fill="currentColor">large, 7 µm and up</text></g>}
  </Plot>;
}
function BenchTool() {
  const [mode, setMode] = useState<'build' | 'guess'>('build'); const [b, setB] = useState<Build>({ ...PLAIN, loss: 0.45, active: 0.3, sprout: 0.5, bias: 1 }); const [child, setChild] = useState(false); const [three, setThree] = useState(false);
  const set = (k: keyof Omit<Build, 'spread'>) => (v: number) => setB((o) => ({ ...o, [k]: v / 100 })); const pct = (v: number) => Math.round(v * 100);
  const where = { fascicles: (three ? 3 : 1) as 1 | 3, ...(child ? { baby: true, density: 22000 } : {}) }; const recipe: Recipe = { ...b, ...where, layers: 5 }; const n = nerve(recipe, 2); const c = count(n); const say = reading(n); const was = sizes(nerve(where, 2));
  const [seed, setSeed] = useState(1); const [est, setEst] = useState(50); const [done, setDone] = useState(false); const [sc, setSc] = useState([0, 0]); const hid: Recipe = useMemo(() => ({ loss: [0.25, 0.7, 0.1, 0.5, 0.85, 0.35, 0.6, 0][seed % 8], bias: [0, 1, 0, -1, 0][seed % 5], spread: (['even', 'sector'] as const)[seed % 2] }), [seed]); const hc = count(nerve(hid, seed)); const off = Math.abs(est - hc.lostPct);
  return (
    <Frame id="nerve-bench" title="The nerve bench" sub="Build a nerve and watch its count, its sizes and its report change. Then estimate the loss by eye." src={['pn-sima', 'pn-brand', 'pn-tohgi', 'pn-cut']}>
      <Segmented value={mode} onChange={setMode} options={[{ v: 'build', l: 'Build a nerve' }, { v: 'guess', l: 'Estimate the loss' }]} />
      {mode === 'build' ? <div className="mt-3">
        <Presets items={[{ l: 'Healthy', v: PLAIN }, { l: 'Cut two weeks ago', v: { ...PLAIN, loss: 0.9, active: 0.9 } }, { l: 'Old axon loss, regrowing', v: { ...PLAIN, loss: 0.55, sprout: 0.9, bias: 1 } }, { l: 'Stripped myelin', v: { ...PLAIN, loss: 0.1, thin: 0.7, edema: 0.5 } }, { l: 'Onion bulbs', v: { ...PLAIN, loss: 0.5, thin: 0.5, bulb: 0.9 } }, { l: 'Sausages', v: { ...PLAIN, loss: 0.1, tom: 0.4, thin: 0.2 } }]} onPick={setB} />
        <div className="grid gap-4 md:grid-cols-2">
          <div className="min-w-0"><NerveScope recipe={recipe} seed={2} title="Nerve built from your settings" stains={['toluidine', 'he', 'nf', 'mbp', 'trichrome']} /></div>
          <div className="min-w-0 space-y-2.5">
            <Slider label="Fibers lost" value={pct(b.loss)} min={0} max={95} step={5} unit="%" onChange={set('loss')} /><Slider label="Of the lost: breaking down now" value={pct(b.active)} min={0} max={100} step={10} unit="%" onChange={set('active')} /><Slider label="Of the lost: growing back" value={pct(b.sprout)} min={0} max={100} step={10} unit="%" onChange={set('sprout')} />
            <Slider label="Large axons with thin myelin" value={pct(b.thin)} min={0} max={100} step={10} unit="%" onChange={set('thin')} /><Slider label="Onion bulbs" value={pct(b.bulb)} min={0} max={100} step={10} unit="%" onChange={set('bulb')} /><Slider label="Swollen folds (tomacula)" value={pct(b.tom)} min={0} max={60} step={10} unit="%" onChange={set('tom')} /><Slider label="Edema" value={pct(b.edema)} min={0} max={100} step={10} unit="%" onChange={set('edema')} />
            <div className="grid gap-2 sm:grid-cols-2"><Segmented label="Which size goes first" value={b.bias > 0 ? 'l' : b.bias < 0 ? 's' : 'n'} onChange={(v) => setB((o) => ({ ...o, bias: v === 'l' ? 1 : v === 's' ? -1 : 0 }))} options={[{ v: 's', l: 'Small' }, { v: 'n', l: 'Any' }, { v: 'l', l: 'Large' }]} /><Segmented<Spread> label="Where" value={b.spread} onChange={(v) => { setB((o) => ({ ...o, spread: v })); if (v === 'fascicle') setThree(true); }} options={[{ v: 'even', l: 'Even' }, { v: 'sector', l: 'Wedge' }, { v: 'fascicle', l: 'Fascicle' }]} /></div>
            <div className="grid gap-2 sm:grid-cols-2"><Toggle label="Newborn nerve" hint="one size, very dense" on={child} onChange={setChild} /><Toggle label="Three fascicles" on={three} onChange={(v) => { setThree(v); if (!v) setB((o) => (o.spread === 'fascicle' ? { ...o, spread: 'even' } : o)); }} /></div>
          </div>
        </div>
        <div className="my-3 grid grid-cols-2 gap-2 sm:grid-cols-4"><Stat label="Fibers per mm²" value={c.density.toLocaleString('en-US')} tone={child || (c.density >= CONTROL[0] && c.density <= CONTROL[1]) ? undefined : hsl(0)} /><Stat label="Large fibers" value={c.large} /><Stat label="Small fibers" value={c.small} /><Stat label="Mean g-ratio" value={c.meanG > 0 ? c.meanG.toFixed(2) : 'none left'} /></div>
        <div className="grid gap-3 md:grid-cols-2"><SizeBars now={sizes(n)} was={was} /><Verdict tone={say.tone} title={say.title}><ul className="list-disc space-y-0.5 pl-4">{say.lines.map((l) => <li key={l}>{l}</li>)}<li>{child ? 'A newborn holds about 26,300 small fibers per mm² and no large ones yet. Adult limits do not apply.' : `Adult controls ranged from ${CONTROL[0].toLocaleString('en-US')} to ${CONTROL[1].toLocaleString('en-US')} per mm². Dashed bars: the same nerve when healthy.`}</li></ul></Verdict></div>
      </div> : <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><NerveField recipe={hid} seed={seed} title="Nerve with an unknown number of fibers" /></div>
        <div className="min-w-0 space-y-3"><p className="text-sm">How much of the normal number is gone? Compare the empty space with the healthy strip below.</p><div className="grid grid-cols-2 gap-2"><NerveField recipe={{}} seed={seed} view={{ x: 90, y: 70, w: 150 }} title="Healthy nerve, close" bar={false} /><NerveField recipe={hid} seed={seed} view={{ x: 90, y: 70, w: 150 }} title="Unknown nerve, close" bar={false} /></div><div className="grid grid-cols-2 gap-2 text-center text-xs text-muted-foreground"><span>healthy</span><span>this nerve</span></div>
          <Slider label="Your estimate of the loss" value={est} min={0} max={100} step={5} unit="%" onChange={(v) => { if (!done) setEst(v); }} /><div className="flex flex-wrap items-center gap-2"><Button disabled={done} onClick={() => { setDone(true); setSc(([a, z]) => [a + (off <= 10 ? 1 : 0), z + 1]); }}><Check className="h-4 w-4" /> Check</Button><Next onClick={() => { setSeed((s) => s + 1); setDone(false); }} /><span className="text-xs text-muted-foreground" aria-live="polite">{sc[0]} of {sc[1]} within 10 points</span></div>
          {done && <Verdict tone={off <= 10 ? 'ok' : 'warn'} title={`${Math.round(hc.lostPct)}% are gone, ${hc.density.toLocaleString('en-US')} per mm². You said ${est}%.`}>{hc.lostPct > 40 && est < hc.lostPct - 10 ? 'Half-empty nerves look fuller than they are, since the eye counts large dark rings.' : hid.spread === 'sector' && hc.lostPct > 8 ? 'The loss sits on one side. Average the full and the empty half.' : 'Count the rings in one small square, then compare with the same square of a healthy nerve.'} {hid.bias === 1 && hc.lostPct > 8 ? 'The large fibers went first here.' : hid.bias === -1 ? 'The small fibers went first here.' : ''}</Verdict>}</div>
      </div>}
      <p className="mt-2 text-xs text-muted-foreground">Generated nerve. The healthy model is set to 7,000 fibers per mm².</p>
    </Frame>
  );
}

/* ───────────── 2. teased fibers ───────────── */
const TEASE: Record<Tease, { l: string; why: string }> = {
  normal: { l: 'Normal', why: 'Dark sheath of even width, internodes of equal length, one short gap at each node.' }, segmental: { l: 'Bare internode', why: 'One internode has no myelin while its neighbors are intact: segmental demyelination, caught fresh.' }, repaired: { l: 'Repaired after myelin loss', why: 'Several short, thin internodes fill the place of one old internode. The fibers around it are normal.' },
  wallerian: { l: 'Wallerian breakdown', why: 'The whole fiber is a row of myelin balls, the ovoids. The axon is dead along its length.' }, regrown: { l: 'Regrown axon', why: 'Every internode is short and thin, and all are alike: this whole stretch was rebuilt along a new axon.' }, tomacula: { l: 'Tomacula', why: 'Sausage-like swellings of folded myelin on an otherwise normal fiber. Think of a PMP22 deletion.' }, loops: { l: 'Long nodes', why: 'The sheath is fine, but the gaps at the nodes are too long: the loops beside the node let go. Seen in nodopathy and early AMAN.' },
};
const TEASES = Object.keys(TEASE) as Tease[];
const TRAYS: { l: string; mix: Partial<Record<Tease, number>>; why: string }[] = [
  { l: 'Healthy nerve', mix: { normal: 1 }, why: 'Nearly every fiber is normal. In controls 82 to 91% were.' }, { l: 'Active axon loss', mix: { wallerian: 0.5, regrown: 0.17, normal: 0.33 }, why: 'Rows of ovoids rule the tray: axons are dying now.' },
  { l: 'Demyelinating', mix: { segmental: 0.25, repaired: 0.42, normal: 0.33 }, why: 'Bare and rebuilt internodes between normal ones. In controls a bare internode is seen in about 1%.' }, { l: 'Healed axon loss', mix: { regrown: 0.67, normal: 0.33 }, why: 'Short, even internodes along whole fibers: a wave of axon loss that grew back.' },
];
function TeasedTool() {
  const [tab, setTab] = useState<'one' | 'tray'>('one'); const q = useQuiz<Tease>(1); const kind = TEASES[(q.seed * 5 + 2) % 7]; const [from, setFrom] = useState(0); const SPAN = 360;
  const [show, setShow] = useState<Tease>('normal'); const t = useQuiz<string>(1); const tr = TRAYS[(t.seed * 3) % 4]; const list = useMemo(() => tray(tr.mix, 12, t.seed), [tr, t.seed]);
  return (
    <Frame id="teased-fiber" title="Walk along a teased fiber" sub="One fiber, pulled free and blackened with osmium. Slide along it, then say what happened to it." src={['pn-rep', 'pn-sima', 'pn-hnpp', 'pn-node']}>
      <Segmented value={tab} onChange={setTab} options={[{ v: 'one', l: 'One fiber' }, { v: 'tray', l: 'A tray of 12' }]} />
      {tab === 'one' ? <div className="mt-3 space-y-3">
        <TeasedFiber kind={kind} seed={q.seed} from={from} span={SPAN} h={70} title="Teased fiber, close view" />
        <div className="relative"><TeasedFiber kind={kind} seed={q.seed} span={TL} h={22} title="The whole fiber" onPick={(x) => setFrom(Math.round(Math.min(TL - SPAN, Math.max(0, x - SPAN / 2))))} /><div className="pointer-events-none absolute inset-y-0 rounded border-2 border-primary" style={{ left: `${(from / TL) * 100}%`, width: `${(SPAN / TL) * 100}%` }} /></div>
        <Slider label="Move along the fiber" value={Math.round((from / (TL - SPAN)) * 100)} min={0} max={100} unit="%" onChange={(v) => setFrom(Math.round((v / 100) * (TL - SPAN)))} />
        <Guess q={q} ask="What does this fiber show?" right={kind} options={TEASES.map((v) => ({ v, l: TEASE[v].l }))} />
        {q.guess && <div className="space-y-2"><Verdict tone={q.guess === kind ? 'ok' : 'warn'} title={TEASE[kind].l}>{TEASE[kind].why}{q.guess !== kind && <div className="mt-2 space-y-1"><div className="text-xs">You said: {TEASE[q.guess].l}. It would look like this:</div><TeasedFiber kind={q.guess} seed={q.seed + 3} span={720} h={32} title={`Example: ${TEASE[q.guess].l}`} /></div>}</Verdict><Next onClick={() => { q.next(); setFrom(0); }}>Next fiber</Next></div>}
        <details className="rounded-xl border p-3 text-sm"><summary className="cursor-pointer font-medium">Compare the seven pictures</summary><div className="mt-2 space-y-2"><div className="flex flex-wrap gap-1.5">{TEASES.map((v) => <Chip key={v} on={show === v} onClick={() => setShow(v)}>{TEASE[v].l}</Chip>)}</div><TeasedFiber kind={show} seed={4} span={600} h={44} title={TEASE[show].l} /><p>{TEASE[show].why}</p></div></details>
      </div> : <div className="mt-3 space-y-3">
        <div className="grid gap-1 sm:grid-cols-2">{list.map((k, i) => <div key={i} className="min-w-0"><TeasedFiber kind={k} seed={t.seed * 20 + i} span={900} h={24} title={t.guess ? `Fiber ${i + 1}: ${TEASE[k].l}` : `Fiber ${i + 1}`} />{t.guess && <div className="text-xs text-muted-foreground">{i + 1}. {TEASE[k].l}</div>}</div>)}</div>
        <Guess q={t} ask="What does the tray say about the nerve?" right={tr.l} options={TRAYS.map((v) => ({ v: v.l, l: v.l }))} />
        {t.guess && <div className="space-y-2"><Verdict tone={t.guess === tr.l ? 'ok' : 'warn'} title={`${tr.l}. ${Math.round((list.filter((k) => k !== 'normal').length / 12) * 100)}% of these 12 fibers are abnormal.`}>{tr.why} A report counts many more fibers and gives the share of each kind.</Verdict><Next onClick={t.next}>Next tray</Next></div>}
      </div>}
    </Frame>
  );
}

/* ───────────── 3. g-ratio ───────────── */
function FiberEnd({ a, f, cal }: { a: number; f: number; cal?: [number, number] }) {
  const k = 12; const cx = 180, cy = 120; const R = (f / 2) * k, r = (a / 2) * k; const laps = Math.max(0, Math.min(14, Math.round((R - r) / 3.2)));
  return (
    <svg viewBox="0 0 360 240" className="h-auto w-full rounded-lg border bg-white" role="img" aria-label={`Cross-section of a fiber ${f.toFixed(1)} micrometers wide`}>
      <title>{`One fiber cut across`}</title><rect width={360} height={240} fill="#eef1f8" /><circle cx={cx} cy={cy} r={R + 5} fill="#cfd8ea" /><ellipse cx={cx + (R + 6) * 0.72} cy={cy - (R + 6) * 0.72} rx={17} ry={6.5} transform={`rotate(45 ${cx + (R + 6) * 0.72} ${cy - (R + 6) * 0.72})`} fill="#8b9cc6" stroke="#5468a6" />
      <circle cx={cx} cy={cy} r={R} fill="#1d2a62" />{Array.from({ length: laps }, (_, i) => <circle key={i} cx={cx} cy={cy} r={r + ((R - r) * (i + 0.5)) / laps} fill="none" stroke="#7f8fc4" strokeWidth={0.7} />)}<circle cx={cx} cy={cy} r={r} fill="#e9eef8" />{Array.from({ length: 26 }, (_, i) => { const t = i * 2.4, d = Math.sqrt((i + 0.5) / 26) * r * 0.86; return <circle key={i} cx={cx + Math.cos(t) * d} cy={cy + Math.sin(t) * d} r={1.1} fill="#97a5cd" />; })}
      {cal && ([[cal[0], '#0e7490', 0, 'inner'], [cal[1], '#c2410c', 1, 'outer']] as const).map(([w, c, i, l]) => <g key={l} stroke={c} strokeWidth={2}><line x1={cx - (w / 2) * k} x2={cx - (w / 2) * k} y1={i ? 14 : 30} y2={i ? 226 : 210} strokeDasharray={i ? undefined : '5 3'} /><line x1={cx + (w / 2) * k} x2={cx + (w / 2) * k} y1={i ? 14 : 30} y2={i ? 226 : 210} strokeDasharray={i ? undefined : '5 3'} /><text x={cx + (w / 2) * k + 4} y={i ? 24 : 208} fontSize={11} stroke="none" fill={c} fontWeight={700}>{l}</text></g>)}
      <rect x={14} y={222} width={2 * k} height={3} fill="#111827" /><text x={14 + k} y={217} fontSize={11} textAnchor="middle" fill="#111827">2 µm</text>
    </svg>
  );
}
const BAND = { thick: 'Thick myelin, or a shrunken axon', normal: 'Normal myelin for this axon', thin: 'Thin myelin for this axon', bare: 'Nearly bare axon' };
function GTool() {
  const [mode, setMode] = useState<'play' | 'measure'>('play'); const [axon, setAxon] = useState(6); const [my, setMy] = useState(2); const fiber = axon + 2 * my; const g = gRatio(axon, fiber); const v = speed(fiber, g);
  const q = useQuiz<'thick' | 'normal' | 'thin' | 'bare'>(1); const F = 7 + ((q.seed * 37) % 60) / 10; const G = [0.62, 0.82, 0.44, 0.94, 0.66, 0.86, 0.57, 0.78][q.seed % 8]; const A = F * G; const [ci, setCi] = useState(3); const [co, setCo] = useState(14); const mine = gRatio(ci, co); const bandOf = gBand(G); const good = Math.abs(mine - G) <= 0.05;
  const curve = useMemo(() => Array.from({ length: 97 }, (_, i): [number, number] => [0.02 + i * 0.01, relSpeed(0.02 + i * 0.01) * 100]), []);
  return (
    <Frame id="g-ratio" title="Measure the g-ratio" sub="Axon width divided by fiber width. Change one wrap of myelin and see what it does to speed." src={['pn-g', 'pn-arb', 'pn-rep', 'pn-cmtp']}>
      <Segmented value={mode} onChange={setMode} options={[{ v: 'play', l: 'Explore' }, { v: 'measure', l: 'Measure a fiber' }]} />
      {mode === 'play' ? <div className="mt-3">
        <Presets items={[{ l: 'Healthy large fiber', v: [6.6, 2.2] }, { l: 'Repaired after stripping', v: [6.6, 0.8] }, { l: 'Bare', v: [6.6, 0.1] }, { l: 'Small fiber', v: [2, 0.6] }, { l: 'Shrunken axon', v: [3, 2.4] }]} onPick={([a, m]) => { setAxon(a); setMy(m); }} />
        <div className="grid gap-4 md:grid-cols-2"><div className="min-w-0 space-y-3"><FiberEnd a={axon} f={fiber} /><Slider label="Axon width" value={axon} min={1} max={10} step={0.2} unit=" µm" onChange={setAxon} /><Slider label="Myelin thickness" value={my} min={0.1} max={3} step={0.1} unit=" µm" onChange={setMy} /></div>
          <div className="min-w-0 space-y-3"><Plot h={220} x={[0, 1]} y={[0, 110]} xTicks={[0, 0.2, 0.4, 0.6, 0.8, 1]} yTicks={[0, 50, 100]} xLabel="g-ratio" yLabel="% of best speed" title="Speed against g-ratio for a fiber of fixed width">{(sx, sy) => <g><rect x={sx(0.5)} width={sx(0.7) - sx(0.5)} y={sy(110)} height={sy(0) - sy(110)} fill={hsl(150)} fillOpacity={0.14} /><path d={pathOf(curve, sx, sy)} fill="none" stroke={hsl(200)} strokeWidth={2.5} /><text x={sx(0.6)} y={sy(84)} fontSize={10} textAnchor="middle" fill="currentColor">best 0.61</text><line x1={sx(g)} x2={sx(g)} y1={sy(0)} y2={sy(relSpeed(g) * 100)} stroke={hsl(28)} strokeDasharray="4 3" /><circle cx={sx(g)} cy={sy(relSpeed(g) * 100)} r={6} fill={hsl(28)} stroke="currentColor" /></g>}</Plot>
            <div className="grid grid-cols-3 gap-2"><Stat label="Fiber width" value={`${fiber.toFixed(1)} µm`} /><Stat label="g-ratio" value={g.toFixed(2)} /><Stat label="Speed" value={`${Math.round(v)} m/s`} /></div>
            <Verdict tone={gBand(g) === 'normal' ? 'ok' : gBand(g) === 'thick' ? 'info' : 'warn'} title={BAND[gBand(g)]}>{gBand(g) === 'normal' ? `The best value is ${G_BEST.toFixed(2)}. Here the fiber gains speed mainly by getting wider.` : gBand(g) === 'thick' ? 'Much myelin round a small axon. Ask whether the axon has shrunk, or whether you cut through a fold.' : gBand(g) === 'thin' ? 'Typical after stripping and repair. The ring never gets back to full thickness.' : 'With no insulation the current leaks out. In life such a stretch often blocks, whatever the curve says.'}</Verdict></div></div>
      </div> : <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><FiberEnd a={A} f={F} cal={[ci, co]} /></div>
        <div className="min-w-0 space-y-3"><p className="text-sm">Put the dashed lines on the edge of the axon and the solid lines on the outer edge of the myelin.</p><Slider label="Inner lines" value={ci} min={1} max={16} step={0.2} unit=" µm" onChange={(x) => { if (!q.guess) setCi(x); }} accent={hsl(190)} /><Slider label="Outer lines" value={co} min={1} max={18} step={0.2} unit=" µm" onChange={(x) => { if (!q.guess) setCo(x); }} accent={hsl(20)} /><Stat label="Your g-ratio" value={ci > co ? 'inner is wider' : mine.toFixed(2)} />
          <Guess q={q} ask="What does it mean?" right={bandOf} options={(['thick', 'normal', 'thin', 'bare'] as const).map((x) => ({ v: x, l: BAND[x] }))} />
          {q.guess && <div className="space-y-2"><Verdict tone={q.guess === bandOf && good ? 'ok' : 'warn'} title={`True value ${G.toFixed(2)}: axon ${A.toFixed(1)}, fiber ${F.toFixed(1)} µm.`}>{good ? 'Your lines were close enough.' : 'Your lines were off by more than 0.05. Measure the outer edge of the dark ring, not the Schwann cell round it.'} Bands used here: under 0.5 thick, 0.5 to 0.7 normal, to 0.9 thin, above that bare.</Verdict><Next onClick={() => { q.next(); setCi(3); setCo(14); }}>Next fiber</Next></div>}</div>
      </div>}
      <p className="mt-2 text-xs text-muted-foreground">Teaching model. Speed per micrometer was measured in cats; human nerves are slower. The bands are a working rule of this page. In 24 nerves with CMT1A the mean g-ratio was 0.47, so a low mean does not exclude a myelin disease.</p>
    </Frame>
  );
}

/* ───────────── 4. skin nerve fibers ───────────── */
const ETOP = 30, EJ = 92;
const edge = (x: number, s: number) => EJ + 7 * Math.sin(x / 19 + s) + 4 * Math.sin(x / 8.3 + s * 2);
function SkinTool() {
  const [seed, setSeed] = useState(1); const [tap, setTap] = useState<number[]>([]); const [done, setDone] = useState(false); const [sc, setSc] = useState([0, 0]); const [call, setCall] = useState<'low' | 'ok' | null>(null);
  const p = skinCase(seed); const sec = useMemo(() => skinSection(p.density, seed), [p.density, seed]); const real = linear(sec.n, sec.mm), mine = linear(tap.length, sec.mm); const low = real < p.norm.low; const wrong = tap.filter((i) => sec.threads[i].n === 0).length, missed = sec.threads.filter((t, i) => t.n === 1 && !tap.includes(i)).length;
  const [sex, setSex] = useState<Sex>('f'); const check = (v: 'low' | 'ok') => { if (done) return; setCall(v); setDone(true); setSc(([a, z]) => [a + ((v === 'low') === low && wrong === 0 && missed === 0 ? 1 : 0), z + 1]); };
  const path = `M0 ${edge(0, seed).toFixed(1)}L${Array.from({ length: 73 }, (_, i) => `${i * 5} ${edge(i * 5, seed).toFixed(1)}`).join('L')}`;
  return (
    <Frame id="skin-nerve" title="Count the fibers in the skin" sub="A thick section stained for PGP 9.5. Tap every nerve fiber that crosses from dermis into epidermis, once." src={['pn-skin', 'pn-norm']}>
      <p className="mb-2 text-sm">Patient {seed}: {p.sex === 'f' ? 'woman' : 'man'}, {p.age}, burning feet. Punch from 10 cm above the outer ankle. Section length {sec.mm} mm.</p>
      <svg viewBox="0 0 360 200" className="h-auto w-full select-none rounded-lg border bg-white" role="img" aria-label="Skin section with nerve fibers">
        <title>Skin section, PGP 9.5</title><rect width={360} height={200} fill="#f7f4f1" /><path d={`${path}L360 ${ETOP}L0 ${ETOP}Z`} fill="#dfe5f1" /><rect width={360} height={ETOP} fill="#fbf7ee" />{Array.from({ length: 5 }, (_, i) => <path key={i} d={`M0 ${8 + i * 5}Q90 ${4 + i * 5} 180 ${8 + i * 5}T360 ${7 + i * 5}`} fill="none" stroke="#e5d9bf" strokeWidth={1.4} />)}
        {Array.from({ length: 150 }, (_, i) => { const x = (i * 47.3 + seed * 13) % 360, y = ETOP + 7 + ((i * 29.7) % (edge(x, seed) - ETOP - 10)); return <ellipse key={i} cx={x} cy={y} rx={3} ry={2.3} fill="#a9b7d4" opacity={0.75} />; })}{Array.from({ length: 55 }, (_, i) => { const x = (i * 61.7 + seed * 7) % 360, y = edge(x, seed) + 12 + ((i * 17.9) % 78); return <ellipse key={`d${i}`} cx={x} cy={y} rx={3.4} ry={1.2} fill="#a9b7d4" opacity={0.6} transform={`rotate(${(i * 37) % 70} ${x.toFixed(1)} ${y.toFixed(1)})`} />; })}
        <path d={path} fill="none" stroke="#b9a7c9" strokeWidth={2} /><path d="M0 176Q60 168 120 177T240 175T360 178" fill="none" stroke="#7b4416" strokeWidth={4} opacity={0.75} /><path d="M0 181Q70 174 150 183T360 183" fill="none" stroke="#7b4416" strokeWidth={2.5} opacity={0.6} />
        {sec.threads.map((t, i) => { const j = edge(t.x, seed), top = ETOP + 8 + t.h * 24, w = (t.h - 0.5) * 14; const on = tap.includes(i); const d = t.kind === 'fragment' ? `M${t.x} ${ETOP + 16 + t.h * 16}q${w / 2} 6 1 ${12 + t.h * 6}` : t.kind === 'dermal' ? `M${t.x - 8} 168Q${t.x - 9} ${j + 46} ${t.x - 2} ${j + 32}Q${t.x + 5} ${j + 20} ${t.x + 13 + w} ${j + 25}` : `M${t.x - 3} 174Q${t.x + w} ${j + 42} ${t.x} ${j + 6}T${t.x + w * 0.5} ${top}${t.kind === 'branch' ? `M${t.x} ${j - 10}q7 -7 ${8 + t.h * 2} ${-(j - 14 - top) * 0.75}` : ''}`;
          const ty = t.kind === 'fragment' ? ETOP + 28 : t.kind === 'dermal' ? j + 30 : j; const bad = done && ((on && t.n === 0) || (!on && t.n === 1)); const act = () => { if (!done) setTap((o) => (o.includes(i) ? o.filter((v) => v !== i) : [...o, i])); };
          return <g key={i} role="button" tabIndex={0} aria-pressed={on} aria-label={`Nerve fiber at ${Math.round(t.x)}`} className="cursor-pointer" onClick={act} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } }}><path d={d} fill="none" stroke="#6b3410" strokeWidth={on ? 2.6 : 1.7} strokeLinecap="round" /><rect x={t.x - 8} y={ty - 24} width={16} height={56} fill="transparent" />{(on || bad) && <circle cx={t.x} cy={ty} r={6} fill={bad ? hsl(0, 80, 48) : hsl(200, 80, 40)} fillOpacity={0.9} />}{(on || bad) && <text x={t.x} y={ty + 3.5} fontSize={10} fontWeight={700} textAnchor="middle" fill="#ffffff">{bad ? (on ? '×' : '!') : '✓'}</text>}</g>; })}
        <text x={5} y={ETOP + 12} fontSize={10} fill="#334155" fontWeight={600}>epidermis</text><text x={5} y={150} fontSize={10} fill="#334155" fontWeight={600}>dermis</text><rect x={280} y={178} width={76} height={18} rx={3} fill="#f7f4f1" /><rect x={288} y={191} width={60} height={2.5} fill="#111827" /><text x={318} y={188} fontSize={10} textAnchor="middle" fill="#111827">0.2 mm</text>
      </svg>
      <div className="my-3 grid grid-cols-3 gap-2"><Stat label="Your count" value={tap.length} /><Stat label="Per mm" value={mine.toFixed(1)} /><Stat label={`5th percentile, ${p.sex === 'f' ? 'woman' : 'man'} of ${p.age}`} value={p.norm.low.toFixed(1)} /></div>
      <div className="flex flex-wrap items-center gap-2"><span className="text-sm font-medium">Your report:</span><Chip on={call === 'low'} disabled={done} onClick={() => check('low')} tone={done && low ? 'right' : done && call === 'low' ? 'wrong' : undefined}>Reduced</Chip><Chip on={call === 'ok'} disabled={done} onClick={() => check('ok')} tone={done && !low ? 'right' : done && call === 'ok' ? 'wrong' : undefined}>Normal for age and sex</Chip><Next onClick={() => { setSeed((s) => s + 1); setTap([]); setDone(false); setCall(null); }}>Next patient</Next><span className="text-xs text-muted-foreground" aria-live="polite">{sc[0]} of {sc[1]} perfect</span></div>
      {done && <div className="mt-3"><Verdict tone={(call === 'low') === low && !wrong && !missed ? 'ok' : 'warn'} title={`${sec.n} fibers cross: ${real.toFixed(1)} per mm, ${low ? 'below' : 'not below'} ${p.norm.low.toFixed(1)}.`}><ul className="list-disc space-y-0.5 pl-4">{missed > 0 && <li>You left out {missed} crossing {missed === 1 ? 'fiber' : 'fibers'} (marked !).</li>}{wrong > 0 && <li>You counted {wrong} that never cross the junction (marked ×): loose pieces in the epidermis or fibers that stay in the dermis.</li>}<li>{sec.threads.filter((t) => t.kind === 'branch').length} fibers split above the junction. Each still counts once.</li><li>{low ? 'Fits small fiber neuropathy. The count does not name the cause: look for diabetes, drugs, amyloid, immune disease.' : 'Small fiber loss is not shown at this site. Conduction studies cover the large fibers.'}</li><li>A real report counts at least three sections.</li></ul></Verdict></div>}
      <div className="mt-4"><Segmented<Sex> label="The norm by age" value={sex} onChange={setSex} options={[{ v: 'f', l: 'Women' }, { v: 'm', l: 'Men' }]} />
        <Plot h={200} x={[20, 90]} y={[0, 15]} xTicks={[20, 30, 40, 50, 60, 70, 80, 90]} yTicks={[0, 5, 10, 15]} xLabel="age, years" yLabel="fibers per mm" title="Median and 5th percentile of skin nerve fibers by age">{(sx, sy) => { const r = (k: 'low' | 'mid') => pathOf(IENF.flatMap(([a]): [number, number][] => { const v = ienf(a, sex)[k]; return [[a, v], [a + 10, v]]; }), sx, sy); return <g><path d={r('mid')} fill="none" stroke={hsl(200)} strokeWidth={2.2} strokeDasharray="5 3" /><path d={r('low')} fill="none" stroke={hsl(0)} strokeWidth={2.6} /><text x={sx(89)} y={sy(ienf(85, sex).mid) - 5} fontSize={10} textAnchor="end" fill="currentColor">median</text><text x={sx(89)} y={sy(ienf(75, sex).low) - 5} fontSize={10} textAnchor="end" fill="currentColor">5th percentile</text>{p.sex === sex && done && <g><circle cx={sx(p.age)} cy={sy(Math.min(14.8, real))} r={6} fill={hsl(28)} stroke="currentColor" /><text x={sx(p.age)} y={sy(Math.min(14.8, real)) - 9} fontSize={10} textAnchor="middle" fill="currentColor">patient</text></g>}</g>; }}</Plot></div>
      <p className="mt-1 text-xs text-muted-foreground">Generated section. Norms from 550 healthy people in 8 laboratories, aged 20 and over. There is no value here for children.</p>
    </Frame>
  );
}

/* ───────────── 5. name the cause ───────────── */
const WHY: Record<Cause, { l: string; look: string; next: string; stains: string[]; to?: string }> = {
  normal: { l: 'Healthy adult nerve', look: 'Two sizes of fiber, thick dark rings, no balls, no clusters, thin-walled vessels.', next: 'Say "within normal limits" and name what was not tested: small fibers need skin.', stains: ['toluidine', 'he', 'congo'] },
  baby: { l: 'Healthy newborn nerve', look: 'Very many fibers, all small, all with a ring. Large fibers come later.', next: 'Use an age-matched range. Two sizes appear by 2 years.', stains: ['toluidine', 'he', 'mbp'] },
  axon: { l: 'Acute axonal neuropathy', look: 'Dark balls of myelin everywhere, no thin rings, no clusters yet, vessels quiet.', next: 'Axons are dying now. Cut more levels for vasculitis, then search for the cause in the clinic.', stains: ['toluidine', 'he', 'nf', 'congo'] },
  regen: { l: 'Chronic axonal neuropathy, regrowing', look: 'Few fibers, and groups of small rings packed in one outline.', next: 'The pattern has no signature. Say "chronic axonal with regeneration" and list what you excluded.', stains: ['toluidine', 'he', 'nf', 'congo'] },
  cmt1a: { l: 'CMT1A', look: 'Stacks of thin rings round most axons, the same across the fascicle.', next: 'Test the PMP22 copy number.', stains: ['toluidine', 'he', 'mbp'] },
  cidp: { l: 'CIDP', look: 'Large axons in thin rings or none, small onion bulbs, cells by vessels, edema, and fascicles that differ.', next: 'Say "supports CIDP". Diagnosis needs the clinic and conduction studies. Ask for node antibodies if IVIg fails.', stains: ['toluidine', 'he', 'mbp', 'congo'] },
  hnpp: { l: 'Pressure palsies (HNPP)', look: 'Thick dark sausages with squeezed axons among normal fibers.', next: 'Test for a PMP22 deletion, found in 80%.', stains: ['toluidine', 'he', 'mbp'] },
  vasc: { l: 'Vasculitis', look: 'One fascicle dying, the next spared, and an artery outside with a dead, inflamed wall.', next: 'Call the clinician today. Definite vasculitis opens treatment with steroids and often a second drug.', stains: ['toluidine', 'he', 'trichrome', 'congo'], to: 'pn-vasculitis' },
  amyloid: { l: 'Amyloid neuropathy', look: 'Smooth lumps between the fibers and round vessels; few small fibers left.', next: 'Confirm under polarizers, then type: transthyretin or light chain.', stains: ['toluidine', 'he', 'congo', 'polar'], to: 'pn-amyloid' },
  leprosy: { l: 'Leprosy', look: 'Foamy cells and lymphocytes fill a nerve with almost no fibers. Red rods on Fite.', next: 'Report at once and start the public health steps. Examine skin and thick nerves.', stains: ['toluidine', 'he', 'fite'], to: 'pn-leprosy' },
  gan: { l: 'Giant axonal neuropathy', look: 'Huge pale axons under a thin rim.', next: 'Look at the hair, then sequence the GAN gene.', stains: ['toluidine', 'he', 'nf', 'mbp'] },
  mld: { l: 'Metachromatic leukodystrophy', look: 'Rings too thin for their axons, and brown granules beside them on acid cresyl violet.', next: 'Measure arylsulfatase A and sulfatide at once. Treatment works before symptoms or just after.', stains: ['toluidine', 'he', 'acres'] },
  diab: { l: 'Diabetic neuropathy', look: 'Fewer fibers, some clusters, and small vessels with thick, layered walls.', next: 'The pattern fits but is not proof. Exclude amyloid and vasculitis in a diabetic with fast or uneven loss.', stains: ['toluidine', 'he', 'congo', 'trichrome'] },
};
const HINT: Record<Cause, string> = {
  normal: 'Woman, 35. Nerve taken during another operation.', baby: 'Infant, 2 weeks old, floppy.', axon: 'Man, 44. Weak for 10 days.', regen: 'Woman, 70. Numb feet for years.', cmt1a: 'Girl, 12. High arches, ankles give way.', cidp: 'Man, 52. Weak arms and legs for five months.', hnpp: 'Man, 22. Hand goes dead after leaning on the elbow.', vasc: 'Woman, 63. Painful foot drop, then a weak hand.',
  amyloid: 'Man, 58. Burning feet, faints on standing.', leprosy: 'Man, 31. Thick nerve at the elbow, numb patch on the hand.', gan: 'Boy, 5. Clumsy, tightly curled hair.', mld: 'Girl, 20 months. Lost the ability to walk, reflexes absent.', diab: 'Man, 61. High blood sugar for 15 years.',
};
const PARA = [['pn-long', 'Normal, lengthwise'], ['pn-vasculitis', 'Vasculitis'], ['pn-healed', 'Healed vasculitis'], ['pn-amyloid', 'Amyloid'], ['pn-leprosy', 'Leprosy'], ['pn-sarcoid', 'Sarcoid']] as const;
function NameTool() {
  const [tab, setTab] = useState<'id' | 'para'>('id'); const [hint, setHint] = useState(false); const q = useQuiz<Cause>(0); const c = useMemo(() => causeCase(q.seed), [q.seed]); const w = WHY[c.id]; const [pa, setPa] = useState<(typeof PARA)[number][0]>('pn-vasculitis');
  return (
    <Frame id="neuropathy-id" title="Name the cause" sub="A new nerve each time. Zoom, change the stain, then commit. Labels open after your answer." src={['pn-brand', 'pn-pns', 'pn-cidp', 'pn-hnpp', 'pn-dys']}>
      <Segmented value={tab} onChange={setTab} options={[{ v: 'id', l: 'Unknown nerves' }, { v: 'para', l: 'Paraffin slides' }]} />
      {tab === 'id' ? <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><NerveScope key={q.seed} recipe={c.recipe} seed={q.seed + 2} title={q.guess ? w.l : 'Unknown nerve'} stains={['toluidine', 'he', 'congo', 'fite', 'acres', 'nf']} labels={!!q.guess} /></div>
        <div className="min-w-0 space-y-3"><div className="text-sm"><b>Nerve {q.seed + 1}.</b> {hint || q.guess ? HINT[c.id] : <button type="button" className="font-medium text-primary hover:underline" onClick={() => setHint(true)}>Show the clinical note</button>}</div>
          <ol className="list-decimal space-y-0.5 pl-5 text-sm text-muted-foreground"><li>How many fibers, and which size?</li><li>Rings: thick, thin, stacked, folded?</li><li>Balls or clusters?</li><li>Do the fascicles differ?</li><li>Vessels and the space between fibers.</li></ol>
          <Guess q={q} ask="Your diagnosis" right={c.id} options={c.options.map((v) => ({ v, l: WHY[v].l }))} />
          {q.guess && <div className="space-y-2"><Verdict tone={q.guess === c.id ? 'ok' : 'warn'} title={w.l}><p>{w.look}</p>{q.guess !== c.id && <p className="mt-1">{WHY[q.guess].l} would show: {WHY[q.guess].look.charAt(0).toLowerCase() + WHY[q.guess].look.slice(1)}</p>}<p className="mt-1"><b>Next:</b> {w.next}</p></Verdict><p className="text-xs text-muted-foreground">Press "Show labels" under the picture to see each clue.{c.id === 'mld' && <> More in <Go id="leukodystrophy">leukodystrophies</Go>.</>}</p>{w.to && <button type="button" className="text-sm font-medium text-primary hover:underline" onClick={() => { setPa(w.to as typeof pa); setTab('para'); }}>See it in paraffin</button>}<Next onClick={() => { q.next(); setHint(false); }} /></div>}</div>
      </div> : <div className="mt-3 space-y-3"><div className="flex flex-wrap gap-1.5">{PARA.map(([k, l]) => <Chip key={k} on={pa === k} onClick={() => setPa(k)}>{l}</Chip>)}</div><div className="mx-auto max-w-2xl"><Scope key={pa} tissue={pa} seed={1} title={PARA.find((p) => p[0] === pa)?.[1] ?? 'Nerve'} /></div><p className="text-sm">{pa === 'pn-sarcoid' ? 'Sarcoid: in 11 patients every nerve had epineurial granulomas and 7 had necrotizing vasculitis. Rule out bacilli and fungi first.' : pa === 'pn-leprosy' ? 'Switch to Ziehl-Neelsen. Many nerves with leprosy show no bacilli at all, so a negative stain does not clear it.' : pa === 'pn-amyloid' ? 'Switch to Congo red, then to crossed polarizers. Only green under polarizers counts.' : pa === 'pn-vasculitis' ? 'Cells plus a dead wall: definite. Cover the red segment with your finger and it is only inflammation.' : pa === 'pn-healed' ? 'The lumen is scar with new channels. Iron on Perls proves old bleeding.' : 'The wavy course is slack for stretching. Nuclei lie along the fibers.'}</p></div>}
    </Frame>
  );
}

/* ───────────── 6. the vessel hunt ───────────── */
const HUNT = [0, 1, 2, 3] as const;
const huntRecipe = (s: (typeof HUNT)[number]): Recipe => ({ fascicles: 3, loss: 0.45, spread: 'fascicle', active: 0.5, sprout: 0.15, art: s });
const SEEN = ['Vessels look healthy', 'Cells round an intact vessel', 'Dead, inflamed wall', 'Scarred artery, iron, a few cells'];
function HuntTool() {
  const [seed, setSeed] = useState(1); const [cut, setCut] = useState<number[]>([]); const [at, setAt] = useState<number | null>(null); const [done, setDone] = useState<string | null>(null); const [sc, setSc] = useState([0, 0]); const L = useMemo(() => lesions(seed), [seed]); const [wide, setWide] = useState(2);
  const calls = cut.map((i) => { const s = L.levels[i]; return vascCall({ wall: s >= 2, damage: s >= 2, around: s > 0, predictors: 1 }); }); const best = calls.includes('definite') ? 'definite' : calls.includes('probable') ? 'probable' : 'not shown'; const s = at === null ? 0 : L.levels[at];
  const open = (i: number) => { setAt(i); if (!done && !cut.includes(i)) setCut((o) => [...o, i]); }; const answer = (v: string) => { if (done || !cut.length) return; setDone(v); setSc(([a, z]) => [a + (v === best ? 1 : 0), z + 1]); }; const has = L.levels.some((v) => v >= 2);
  const chance = useMemo(() => Array.from({ length: LEVELS }, (_, i): [number, number] => { const n = i + 1; return [n, hitChance(Array.from({ length: n }, (_, j) => Math.floor(((j + 0.5) * LEVELS) / n)), wide) * 100]; }), [wide]); const now = hitChance(cut, wide) * 100;
  return (
    <Frame id="vasculitis-hunt" title="Hunt the vessel" sub="A 48 mm nerve in 16 levels. The damage is short. Cut levels, look at the artery outside the fascicles, and decide when you have seen enough." src={['pn-pns', 'pn-blaes', 'pn-hui', 'pn-col', 'pn-benn']}>
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2 text-sm"><span><b>Patient {seed}.</b> Painful foot drop, then a weak hand.</span><span className="text-xs text-muted-foreground" aria-live="polite">{cut.length} levels cut. {sc[0]} of {sc[1]} calls right.</span></div>
      <svg viewBox="0 0 360 74" className="h-auto w-full" role="group" aria-label="The nerve, seen from the side">
        <title>Sixteen cutting levels along the nerve</title><path d="M4 30Q90 22 180 30T356 29V52Q270 58 180 51T4 53Z" fill={hsl(42, 55, 78)} stroke={hsl(35, 40, 50)} /><path d="M4 62Q90 58 180 63T356 61" fill="none" stroke={hsl(0, 55, 62)} strokeWidth={5} />
        {done && L.levels.map((v, i) => v > 0 && <rect key={`l${i}`} x={5 + i * 22} y={57} width={20} height={9} rx={4} fill={v === 1 ? hsl(260, 50, 60) : v === 2 ? hsl(350, 80, 42) : hsl(30, 50, 40)} />)}
        {L.levels.map((v, i) => <g key={i} role="button" tabIndex={0} aria-label={`Cut level ${i + 1}`} className="cursor-pointer" onClick={() => open(i)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } }}><rect x={4 + i * 22} y={2} width={22} height={70} fill="transparent" /><rect x={6 + i * 22} y={3} width={18} height={16} rx={4} fill={at === i ? hsl(200, 80, 42) : cut.includes(i) ? hsl(200, 60, 72) : hsl(210, 20, 86)} /><text x={15 + i * 22} y={15} fontSize={10.5} fontWeight={700} textAnchor="middle" fill={at === i ? '#ffffff' : '#1e293b'}>{i + 1}</text><line x1={15 + i * 22} x2={15 + i * 22} y1={20} y2={68} stroke={cut.includes(i) ? hsl(200, 80, 35) : hsl(210, 15, 55)} strokeWidth={cut.includes(i) ? 2 : 0.8} strokeDasharray={cut.includes(i) ? undefined : '3 3'} />{cut.includes(i) && <text x={15 + i * 22} y={45} fontSize={11} textAnchor="middle" fontWeight={700} fill="#1e293b">{['', '+', '!', '#'][v]}</text>}</g>)}
      </svg>
      <p className="mb-3 text-xs text-muted-foreground">Tap a number to cut there. Marks on cut levels: + cells, ! dead wall, # scar.</p>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">{at === null ? <div className="flex aspect-[4/3] items-center justify-center rounded-lg border-2 border-dashed p-4 text-center text-sm text-muted-foreground">Nothing cut yet. Start anywhere.</div> : <NerveScope recipe={huntRecipe(s)} seed={seed + 3} title={`Level ${at + 1}`} stains={['he', 'trichrome', 'toluidine', 'congo']} />}</div>
        <div className="min-w-0 space-y-3">{at !== null && <p className="text-sm"><b>Level {at + 1}:</b> {SEEN[s]}. One fascicle has lost far more fibers than the next.</p>}
          <div><div className="mb-1.5 text-sm font-medium">Your report after {cut.length} {cut.length === 1 ? 'level' : 'levels'}</div><div className="flex flex-wrap gap-1.5">{(['definite', 'probable', 'not shown'] as const).map((v) => <Chip key={v} on={done === v} disabled={!!done || !cut.length} tone={done ? (v === best ? 'right' : v === done ? 'wrong' : undefined) : undefined} onClick={() => answer(v)}>{v === 'not shown' ? 'Vasculitis not shown' : `${v.charAt(0).toUpperCase()}${v.slice(1)} vasculitis`}</Chip>)}</div></div>
          {done && <Verdict tone={done === best ? (best === 'definite' ? 'ok' : 'info') : 'warn'} title={best === 'definite' ? 'Definite: cells in the wall plus damage to it.' : best === 'probable' ? 'Probable on these levels: cells round a vessel, with uneven and active axon loss as helper signs.' : 'Not shown on these levels.'}>{best !== 'definite' && has ? `The lesion sits at level ${L.levels.findIndex((v) => v === 2) + 1}. You missed it with ${cut.length} ${cut.length === 1 ? 'cut' : 'cuts'}. Write "not shown on ${cut.length} levels, more levels to follow", never "no vasculitis".` : 'Call the clinician the same day. Steroids come first, with a second drug in fast disease.'}</Verdict>}
          <div className="flex flex-wrap gap-2"><Button variant="soft" disabled={!!done} onClick={() => { const add = [1, 4, 7, 10, 13].filter((i) => !cut.includes(i)); setCut((o) => [...o, ...add]); setAt((o) => o ?? 1); }}>Cut 5 spread levels</Button><Next onClick={() => { setSeed((v) => v + 1); setCut([]); setAt(null); setDone(null); }}>Next patient</Next></div></div>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Segmented label="How long is the lesion?" value={`${wide}`} onChange={(v) => setWide(+v)} options={[{ v: '1', l: '3 mm' }, { v: '2', l: '6 mm' }, { v: '3', l: '9 mm' }, { v: '5', l: '15 mm' }]} /><Plot h={190} x={[0, 16]} y={[0, 105]} xTicks={[0, 4, 8, 12, 16]} yTicks={[0, 50, 100]} xLabel="evenly spread levels" yLabel="% chance to hit it" title="Chance to meet one lesion">{(sx, sy) => <g><path d={pathOf([[0, 0], ...chance], sx, sy)} fill="none" stroke={hsl(28)} strokeWidth={2.5} />{chance.map(([a, v]) => <circle key={a} cx={sx(a)} cy={sy(v)} r={2.6} fill={hsl(28)} />)}{cut.length > 0 && <g><circle cx={sx(cut.length)} cy={sy(now)} r={6} fill={hsl(200)} stroke="currentColor" /><text x={sx(cut.length) + (cut.length > 11 ? -9 : 9)} y={sy(now) + (now > 85 ? 14 : 4)} fontSize={10} textAnchor={cut.length > 11 ? 'end' : 'start'} fill="currentColor">your cuts</text></g>}</g>}</Plot><p className="text-xs text-muted-foreground">Plain geometry for one lesion placed by chance. Lesion lengths are a teaching model.</p></div>
        <div className="min-w-0"><div className="mb-1 text-sm font-medium">Does muscle help? 22 definite cases, one wound</div><Crowd n={22} cols={11} title="22 people with definite vasculitis: where it was seen" groups={[{ count: 11, label: 'in nerve only', hue: 200 }, { count: 9, label: 'in both', hue: 150 }, { count: 2, label: 'in muscle only', hue: 20 }]} /><p className="mt-1 text-sm">Superficial peroneal nerve with peroneus brevis, 70 biopsies. The split is worked out from nerve 20, muscle 11, total 22. With sural nerve and thigh muscle only 1 of 24 gained.</p></div>
      </div>
    </Frame>
  );
}

/* ───────────── 7. onion maker ───────────── */
function OnionPic({ o }: { o: ReturnType<typeof onion> }) {
  const k = 7.2, cx = 110, cy = 112, r = (o.axon / 2) * k, R = (o.fiber / 2) * k; const gap = 6.2;
  return (
    <svg viewBox="0 0 360 224" className="h-auto w-full rounded-lg border bg-white" role="img" aria-label={`One axon after ${o.rounds} rounds, ${o.layers} layers round it`}>
      <title>One fiber, cut across and from the side</title><rect width={360} height={224} fill="#eef1f8" />
      {Array.from({ length: o.layers }, (_, i) => { const q = R + 7 + i * gap; return <g key={i}><circle cx={cx} cy={cy} r={q} fill="none" stroke="#8294c2" strokeWidth={2.6} strokeDasharray={`${q * 2.5} ${q * 0.5}`} transform={`rotate(${i * 67} ${cx} ${cy})`} />{i % 3 === 0 && <ellipse cx={cx + q} cy={cy} rx={2.6} ry={8} fill="#5468a6" transform={`rotate(${i * 67 + 40} ${cx} ${cy})`} />}</g>; })}
      <circle cx={cx} cy={cy} r={R + 2.5} fill="#cfd8ea" />{o.g < 0.99 && <circle cx={cx} cy={cy} r={R} fill="#1d2a62" />}<circle cx={cx} cy={cy} r={r} fill="#dfe6f4" stroke="#97a5cd" />{Array.from({ length: 16 }, (_, i) => { const t = i * 2.4, d = Math.sqrt((i + 0.5) / 16) * r * 0.82; return <circle key={i} cx={cx + Math.cos(t) * d} cy={cy + Math.sin(t) * d} r={1} fill="#8b9cc6" />; })}
      {(o.phase === 'strip' || o.phase === 'bare') && [20, 150, 265].map((a) => { const t = (a * Math.PI) / 180, q = R + 11; return <g key={a}><circle cx={cx + Math.cos(t) * q} cy={cy + Math.sin(t) * q} r={9} fill="#f3e9c9" stroke="#a1874a" /><circle cx={cx + Math.cos(t) * q + 2} cy={cy + Math.sin(t) * q - 2} r={3} fill="#5468a6" /><circle cx={cx + Math.cos(t) * q - 3} cy={cy + Math.sin(t) * q + 3} r={2} fill="#1d2a62" /></g>; })}
      <g>{[0, 1, 2].map((i) => { const mid = i === 1; const y0 = 30 + i * 56; const was = mid || o.rounds > 2; const n = was && o.rounds ? 3 : 1; const H = 50 / n; const bare = mid && o.phase !== 'whole' && o.phase !== 'rest' && o.phase !== 'wrap'; const w = bare ? 7 : mid && o.phase === 'wrap' ? 9 : o.rounds && was ? 10 : 15; return Array.from({ length: n }, (_, j) => <rect key={`${i}${j}`} x={296 - w} y={y0 + j * H} width={2 * w} height={H - 3} rx={4} fill={bare ? '#dcc59a' : '#2e2117'} />); })}<line x1={296} x2={296} y1={24} y2={202} stroke="#c9ac7c" strokeWidth={8} /></g>
      <text x={cx} y={216} fontSize={11} textAnchor="middle" fill="#1e293b">cut across</text><text x={296} y={216} fontSize={11} textAnchor="middle" fill="#1e293b">teased fiber</text>
    </svg>
  );
}
const PHASE = { whole: 'Healthy. One Schwann cell, one thick sheath.', strip: 'Stripping. Macrophages peel the myelin off.', bare: 'Bare axon. The signal blocks here, yet the axon is alive.', wrap: 'Repair. New Schwann cells wrap the axon, and the spare ones stay as an outer coat.', rest: 'Rest. The new sheath stays thin and its internodes short.' };
function OnionTool() {
  const MAX = 84; const c = useClock({ rate: 4, max: MAX }); const [calm, setCalm] = useState<number | null>(null); const o = onion(c.t, calm); const line = useMemo(() => Array.from({ length: MAX / ROUND + 1 }, (_, i): [number, number] => [i * ROUND, onion(i * ROUND, calm).left]), [calm]);
  return (
    <Frame id="onion-maker" title="Grow an onion bulb" sub="Press run. Each round strips the myelin and builds it again. Stop the disease whenever you like and see what stays." src={['pn-dem', 'pn-rep', 'pn-cmtp']}>
      <Presets label="Jump to:" items={[{ l: 'Healthy', v: 0 }, { l: 'First stripping', v: 2 }, { l: 'After 1 round', v: ROUND }, { l: 'After 5 rounds', v: 5 * ROUND }, { l: 'After 12 rounds', v: 12 * ROUND }]} onPick={(v) => { c.setRunning(false); setCalm(null); c.setT(v); }} />
      <div className="grid gap-4 md:grid-cols-2"><div className="min-w-0"><OnionPic o={o} /></div>
        <div className="min-w-0 space-y-3"><Slider label="Time" value={Math.round(c.t)} min={0} max={MAX} unit=" months" onChange={(v) => { c.setRunning(false); c.setT(v); }} />
          <div className="flex flex-wrap gap-2"><Button variant="soft" onClick={() => c.setRunning(!c.running)}>{c.running ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> Run</>}</Button><Button variant="outline" onClick={() => { c.reset(); setCalm(null); }}><RotateCcw className="h-4 w-4" /> Reset</Button></div>
          <Toggle label="Treatment works from now" hint={calm === null ? 'the running round is finished, then no new one starts' : `started at month ${Math.round(calm)}`} on={calm !== null} onChange={(v) => setCalm(v ? c.t : null)} />
          <p className="rounded-xl bg-muted/60 p-2.5 text-sm" aria-live="polite">{PHASE[o.phase]}</p>
          <div className="grid grid-cols-2 gap-2"><Stat label="Rounds done" value={o.rounds} /><Stat label="Coats round the axon" value={o.layers} /><Stat label="g-ratio" value={o.g > 0.98 ? 'bare' : o.g.toFixed(2)} /><Stat label="Speed here" value={o.ms > 0 ? `${Math.round(o.ms)} m/s` : 'blocked'} tone={o.ms > 0 ? undefined : hsl(0)} /></div></div></div>
      <div className="mt-3 grid gap-3 md:grid-cols-2"><Plot h={180} x={[0, MAX]} y={[0, 105]} xTicks={[0, 12, 24, 36, 48, 60, 72, 84]} yTicks={[0, 50, 100]} xLabel="months" yLabel="% of axons left" title="Axons left in the nerve">{(sx, sy) => <g><path d={pathOf(line, sx, sy)} fill="none" stroke={hsl(28)} strokeWidth={2.5} />{calm !== null && <line x1={sx(calm)} x2={sx(calm)} y1={sy(0)} y2={sy(105)} stroke={hsl(150)} strokeDasharray="4 3" strokeWidth={2} />}<circle cx={sx(c.t)} cy={sy(o.left)} r={6} fill={hsl(200)} stroke="currentColor" /></g>}</Plot>
        <Verdict tone="info" title={calm === null ? 'Weakness follows the axons, not the rings.' : 'Stopped. The coats stay as a scar, the axons stop dying.'}>{calm === null ? `${Math.round(o.left)}% of axons are left. Slow speed comes early and changes little; the loss of axons adds up round after round.` : `${Math.round(o.left)}% of axons are left. An onion bulb on a slide therefore says what happened, not what is happening. For activity look for bare axons, macrophages and ovoids.`}</Verdict></div>
      <p className="mt-2 text-xs text-muted-foreground">Teaching clock. A round of 6 months and steady loss are made up for the picture; the end point (47% of axons after 12 rounds) is set to the mean density in 24 biopsies of CMT1A. Speeds use the cat rule from the g-ratio tool.</p>
    </Frame>
  );
}

/* ───────────── 8. planner ───────────── */
const PLAN: Record<Dx, { l: string; first: string; slide: string; rx: string; to?: string }> = {
  gbs: { l: 'Guillain-Barré syndrome', first: 'Spinal fluid, conduction studies, breathing tests today. No biopsy.', slide: 'AIDP: macrophages strip myelin. AMAN: long nodes, myelin kept.', rx: 'IVIg or plasma exchange. Rethink if it worsens beyond 8 weeks.' },
  cidp: { l: 'CIDP', first: 'Conduction studies. Biopsy only if unclear or if treatment fails.', slide: 'Thin and bare large axons, small onion bulbs, fascicles differ.', rx: 'IVIg, steroids or plasma exchange; efgartigimod for adults since June 2024.' },
  node: { l: 'Autoimmune nodopathy', first: 'Antibodies to neurofascin, contactin 1, Caspr1.', slide: 'Loops let go at the node on electron microscopy. No macrophages.', rx: 'IVIg often fails; rituximab in small series.' },
  vasc: { l: 'Vasculitis', first: 'Biopsy a weak or numb nerve soon, many levels. Blood and urine for systemic disease.', slide: 'Dead wall with cells in an epineurial artery, uneven fiber loss.', rx: 'Steroids, with cyclophosphamide, azathioprine or methotrexate if fast.' },
  attr: { l: 'Amyloid, transthyretin or light chain', first: 'TTR gene, monoclonal protein, Congo red on any tissue.', slide: 'Orange and then green lumps, small fibers lost first.', rx: 'Transthyretin: patisiran, vutrisiran or eplontersen. Light chain: treat the clone.' },
  leprosy: { l: 'Leprosy', first: 'Feel the nerves, test the skin for numb patches, biopsy skin or a thick sensory nerve.', slide: 'Granulomas or foam cells in the fascicle; Fite may be negative.', rx: 'Multidrug treatment. Early, since lost function did not return in one series of 52.' },
  cmt: { l: 'Inherited neuropathy (CMT)', first: 'PMP22 copy number if arm speed is under 35 m/s, then a gene panel. No biopsy.', slide: 'Onion bulbs, the same in every fascicle, or plain axon loss.', rx: 'Support, splints, family advice. Keep treatable look-alikes in mind if it suddenly worsens.' },
  mag: { l: 'Anti-MAG neuropathy', first: 'Serum immunofixation for IgM and anti-MAG titer.', slide: 'Myelin layers 20 to 30 nm apart with IgM.', rx: 'Rituximab helps some: 4 of 13 against 0 of 13 in one trial, a second trial missed its main goal.' },
  poems: { l: 'POEMS syndrome', first: 'Lambda light chain, VEGF, bone imaging.', slide: 'Axon loss, many small epineurial vessels, little inflammation.', rx: 'Treat the plasma cell clone, not the nerve.' },
  diab: { l: 'Diabetic neuropathy', first: 'Glucose, HbA1c. Biopsy only if fast, uneven or mostly motor.', slide: 'Fewer fibers, clusters, thick vessel walls.', rx: 'Glucose control and pain care. Look for a second cause if the course does not fit.' },
};
interface Who { pace: Pace; shape: Shape; emg: Emg; flags: Flag[]; child: boolean }
const FLAGS: { v: Flag; l: string }[] = [{ v: 'pain', l: 'Severe pain' }, { v: 'auton', l: 'Faints, gut or bladder trouble' }, { v: 'family', l: 'Family with same feet' }, { v: 'tremor', l: 'Coarse tremor' }, { v: 'igm', l: 'IgM protein' }, { v: 'lambda', l: 'Lambda light chain' }, { v: 'patch', l: 'Numb skin patch, thick nerve' }, { v: 'sugar', l: 'Diabetes' }];
function TreatTool() {
  const [w, setW] = useState<Who>({ pace: 'months', shape: 'multi', emg: 'axonal', flags: ['pain'], child: false }); const [sel, setSel] = useState<Dx | null>(null); const rank = rankNerve(w); const top = rank.slice(0, 4); const cur = sel && top.some((t) => t.id === sel) ? sel : top[0].id; const d = PLAN[cur]; const hi = Math.max(1, top[0].score);
  const up = (p: Partial<Who>) => { setW((o) => ({ ...o, ...p })); setSel(null); };
  return (
    <Frame id="treatable-nerve" title="Treatable first" sub="Describe the patient. The page ranks the causes, gives the test that settles each and says whether tissue is worth it." src={['pn-ind', 'pn-cidp', 'pn-gbs', 'pn-pns', 'pn-node', 'pn-mag', 'pn-disp', 'pn-ttrrx', 'pn-epl', 'pn-efg']}>
      <Presets items={[{ l: 'Foot drop, then hand', v: { pace: 'months', shape: 'multi', emg: 'axonal', flags: ['pain'], child: false } as Who }, { l: 'Child with high arches', v: { pace: 'years', shape: 'length', emg: 'myelin', flags: ['family'], child: true } as Who }, { l: 'Failed IVIg, faints', v: { pace: 'months', shape: 'length', emg: 'axonal', flags: ['auton', 'pain'], child: false } as Who }, { l: 'Young, tremor', v: { pace: 'months', shape: 'proximal', emg: 'myelin', flags: ['tremor'], child: false } as Who }, { l: 'Legs fail in days', v: { pace: 'days', shape: 'proximal', emg: 'myelin', flags: [], child: true } as Who }]} onPick={up} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3"><Segmented<Pace> label="It got worse over" value={w.pace} onChange={(pace) => up({ pace })} options={[{ v: 'days', l: 'Days to 4 weeks' }, { v: 'months', l: 'Months' }, { v: 'years', l: 'Years' }]} /><Segmented<Shape> label="Where" value={w.shape} onChange={(shape) => up({ shape })} options={[{ v: 'length', l: 'Feet first, even' }, { v: 'multi', l: 'Nerve by nerve' }, { v: 'proximal', l: 'Near and far' }]} /><Segmented<Emg> label="Conduction studies" value={w.emg} onChange={(emg) => up({ emg })} options={[{ v: 'axonal', l: 'Low signals' }, { v: 'myelin', l: 'Slow signals' }]} />
          <div><div className="mb-1 text-sm font-medium">Also</div><div className="flex flex-wrap gap-1.5">{FLAGS.map((f) => <Chip key={f.v} on={w.flags.includes(f.v)} onClick={() => up({ flags: w.flags.includes(f.v) ? w.flags.filter((x) => x !== f.v) : [...w.flags, f.v] })}>{f.l}</Chip>)}</div></div><Toggle label="Child" on={w.child} onChange={(child) => up({ child })} /></div>
        <div className="min-w-0 space-y-3"><div className="space-y-1.5">{top.map((t) => <button key={t.id} type="button" aria-pressed={cur === t.id} onClick={() => setSel(t.id)} className={cn('block w-full rounded-xl border p-2 text-left text-sm transition', cur === t.id ? 'border-primary bg-primary/10' : 'hover:bg-muted')}><span className="flex justify-between gap-2"><span className="font-semibold">{PLAN[t.id].l}</span><span className="shrink-0 text-xs text-muted-foreground">fit {Math.max(0, t.score)}</span></span><span className="mt-1 block h-1.5 rounded-full bg-muted"><span className="block h-1.5 rounded-full" style={{ width: `${Math.max(0, Math.min(100, (t.score / hi) * 100))}%`, background: hsl(28) }} /></span></button>)}</div>
          <Verdict tone={['gbs', 'vasc'].includes(cur) ? 'stop' : 'info'} title={d.l}><dl className="space-y-1"><div><dt className="inline font-semibold">First: </dt><dd className="inline">{d.first}</dd></div><div><dt className="inline font-semibold">On the slide: </dt><dd className="inline">{d.slide}</dd></div><div><dt className="inline font-semibold">It opens: </dt><dd className="inline">{d.rx}</dd></div></dl></Verdict></div></div>
      <p className="mt-2 text-xs text-muted-foreground">The fit is a simple point score of this page, not a validated tool. It orders your thinking and does not diagnose.</p>
    </Frame>
  );
}

export const TOOLS_PN: Record<string, () => ReactElement> = {
  'nerve-bench': () => <BenchTool />,
  'teased-fiber': () => <TeasedTool />,
  'g-ratio': () => <GTool />,
  'skin-nerve': () => <SkinTool />,
  'neuropathy-id': () => <NameTool />,
  'vasculitis-hunt': () => <HuntTool />,
  'onion-maker': () => <OnionTool />,
  'treatable-nerve': () => <TreatTool />,
};
