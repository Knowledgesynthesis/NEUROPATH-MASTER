/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Check, Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { pathOf } from '@/lib/plot';
import { Crowd } from '@/components/care/Crowd';
import { BrainMap, type RegionMark } from '@/components/micro/BrainMap';
import { Scope } from '@/components/micro/Scope';
import { Slide, type Hit } from '@/components/micro/Slide';
import { field } from '@/micro';
import { rng } from '@/lib/skin';
import type { Build } from '@/micro/tissue';
import { caudate, clearing, horn, msa, nigra, plaques, syn, tangles, tauSlide, tdpSlide } from '@/micro/recipes/dg';
import { useClock } from '@/lib/useClock';
import { cn } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import {
  AB_SITES, AGE_BARS, CERAD, HD_LEFT, LARGE, LPC, LVL, POLYQ, ROMAN, ROSMAP, SYN_SITES, TAU, TAUS, TAU_SITES, TDP, aOf, adBrain, adLine, adnc, bOf, draw90, hdByAge, hdClass, hdMean, hdSd, lpc, nigraAge, nigraLeft, plaqueShare, pspOk, synCase, tauCase, tdpCase, ventralLeft,
  type Lpc, type Lvl, type SynSite, type Tau, type Tdp,
} from '@/lib/clinical/dg';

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
const Next = ({ onClick, children = 'Next brain' }: { onClick: () => void; children?: ReactNode }) => <Button variant="outline" onClick={onClick}><Shuffle className="h-4 w-4" /> {children}</Button>;
const Rows = ({ rows }: { rows: [string, string][] }) => <dl className="space-y-1 text-sm">{rows.map(([a, b]) => <div key={a} className="flex justify-between gap-3 border-b border-dashed pb-1"><dt className="shrink-0 text-muted-foreground">{a}</dt><dd className="text-right font-medium">{b}</dd></div>)}</dl>;
const Pic = ({ label, children }: { label: string; children: ReactNode }) => <figure className="min-w-0">{children}<figcaption className="mt-1 text-xs text-muted-foreground">{label}</figcaption></figure>;
/** a microscope that opens on the first stain of its list */
function Lens(p: Omit<Parameters<typeof Scope>[0], 'stain' | 'onStain'> & { stains: string[] }) { const [st, setSt] = useState(p.stains[0]); return <Scope {...p} stain={p.stains.includes(st) ? st : p.stains[0]} onStain={setSt} />; }
const MID = { x: 170, y: 120, w: 380 };
const paintMap = (sites: { map: string[]; from: number }[], stage: number, hue: number, m: Record<string, RegionMark> = {}) => { for (const s of sites) { const k = Math.min(1, Math.max(0, stage - s.from + 1)); if (k > 0) for (const id of s.map) m[id] = { hue, amount: 0.35 + 0.65 * k }; } return m; };
const LVH: Record<Lvl, number> = { not: 210, low: 150, mid: 40, high: 0 };

/* ───────────── 1. A, B, C ───────────── */
const DIG = ['0', '1', '2', '3'] as const; type Dig = (typeof DIG)[number];
/** the 2012 table, drawn: pick a cell or watch your letters land in it */
function AbcTable({ a, b, c, onPick }: { a: number; b: number; c: number; onPick?: (a: number, b: number, c: number) => void }) {
  const rows: [number, number, string][] = [[0, 0, 'C0'], [1, 1, 'C0, C1'], [1, 3, 'C2, C3'], [2, 2, 'any C'], [3, 1, 'C0, C1'], [3, 3, 'C2, C3']]; const cols: [number, string][] = [[1, 'B0, B1'], [2, 'B2'], [3, 'B3']];
  const hit = (ra: number, rc: number, cb: number) => ra === a && (ra === 0 || ra === 2 || (c >= 2) === (rc >= 2)) && Math.max(1, b) === cb;
  return (
    <svg viewBox="0 0 360 196" className="h-auto w-full" role="img" aria-label={`Table of Alzheimer change, your cell reads ${LVL[adnc(a, b, c)]}`}>
      <title>Level of Alzheimer change from A, B and C</title>
      {cols.map(([, l], i) => <text key={l} x={148 + i * 84} y={14} fontSize={11} textAnchor="middle" fill="currentColor">{l}</text>)}
      {rows.map(([ra, rc, l], i) => <g key={`${ra}${l}`}><text x={4} y={40 + i * 29} fontSize={11} fontWeight={700} fill="currentColor">{`A${ra}`}</text><text x={30} y={40 + i * 29} fontSize={11} fill="currentColor">{l}</text>
        {cols.map(([cb], j) => { const v = adnc(ra, cb, rc); const on = hit(ra, rc, cb); return <g key={cb} onClick={() => onPick?.(ra, cb, rc)} className={onPick && 'cursor-pointer'}><rect x={108 + j * 84} y={22 + i * 29} width={80} height={26} rx={5} fill={hsl(LVH[v], 70, 50)} fillOpacity={on ? 0.75 : 0.2} stroke={on ? 'currentColor' : 'none'} strokeWidth={2.4} /><text x={148 + j * 84} y={39 + i * 29} fontSize={11} textAnchor="middle" fontWeight={on ? 700 : 400} fill="currentColor">{v === 'not' ? 'None' : LVL[v]}</text></g>; })}</g>)}
    </svg>
  );
}
function AbcTool() {
  const [seed, setSeed] = useState(4); const [tab, setTab] = useState<'a' | 'b' | 'c'>('a'); const [g, setG] = useState<Record<'a' | 'b' | 'c', number>>({ a: 0, b: 0, c: 0 }); const [done, setDone] = useState(false); const [score, setScore] = useState([0, 0]);
  const x = adBrain(seed); const marks = useMemo(() => paintMap(AB_SITES, x.thal, 46), [x.thal]); const tmarks = useMemo(() => paintMap(TAU_SITES, x.braak, 20), [x.braak]);
  const lv = adnc(g.a, g.b, g.c); const right = (['a', 'b', 'c'] as const).filter((k) => g[k] === x[k]).length; const set = (k: 'a' | 'b' | 'c', v: number) => { if (!done) setG((o) => ({ ...o, [k]: v })); };
  const cN = [0, 2, 6, 14][x.c];
  return (
    <Frame id="abc-staging" title="Stage a brain: A, B, C" sub="Generated slides from one donor. Find how far amyloid and tangles have gone, rate the neuritic plaques, then check." src={['dg-abc', 'dg-thal']}>
      <p className="mb-2 text-sm">Donor {seed - 3}: {x.sex}, {x.age}.</p>
      <Segmented value={tab} onChange={setTab} options={[{ v: 'a', l: 'A: amyloid' }, { v: 'b', l: 'B: tangles' }, { v: 'c', l: 'C: neuritic' }]} />
      <div className="mt-3">
        {tab === 'a' && <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{AB_SITES.map((s, i) => <Pic key={s.id} label={s.l}><Slide tissue={`dg-ab${x.thal >= s.from ? Math.min(13, 4 + 3 * (x.thal - s.from)) : 0}`} make={plaques(x.thal >= s.from ? Math.min(13, 4 + 3 * (x.thal - s.from)) : 0, 0.4)} seed={seed * 7 + i} stain="abeta" view={{ x: 60, y: 45, w: 600 }} title={`${s.l}, beta-amyloid`} bar={false} /></Pic>)}</div>}
        {tab === 'b' && <div className="grid grid-cols-2 gap-2">{TAU_SITES.map((s, i) => { const k = x.braak >= s.from ? Math.min(1, 0.3 + 0.25 * (x.braak - s.from)) : 0; return <Pic key={s.id} label={s.l}><Slide tissue={`dg-tt${k}`} make={tangles(k)} seed={seed * 5 + i} stain="tau" view={MID} title={`${s.l}, phospho-tau`} bar={false} /></Pic>; })}</div>}
        {tab === 'c' && <Pic label="Worst field of neocortex. Count only plaques with black, swollen threads. Brown clouds do not count."><Slide tissue={`dg-nc${cN}`} make={(b: Build) => { plaques(x.thal ? 7 : 0, 0)(b); for (let i = 0, t = 0; i < cN && t < 300; t++) { const px = 40 + b.R() * 640, py = 40 + b.R() * 460; if (!b.free(px, py, 8)) continue; b.plaque(px, py, 20 + b.R() * 8, true); i++; } }} seed={seed} stain="silver" title="Neocortex, silver stain" /></Pic>}
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">{(['a', 'b', 'c'] as const).map((k) => <Segmented<Dig> key={k} label={{ a: 'A (amyloid)', b: 'B (tangles)', c: 'C (neuritic)' }[k]} value={DIG[g[k]]} options={DIG.map((d) => ({ v: d, l: d }))} onChange={(v) => set(k, +v)} />)}</div>
      <p className="mt-1 text-xs text-muted-foreground">A: 1 cortex or limbic, 2 striatum, 3 midbrain or cerebellum. B: 1 entorhinal, 2 hippocampus, 3 neocortex. C: 1 sparse, 2 moderate, 3 frequent.</p>
      <div className="my-3 flex flex-wrap items-center gap-2"><Button onClick={() => { if (!done) { setDone(true); setScore(([o, n]) => [o + right, n + 3]); } }} disabled={done}><Check className="h-4 w-4" /> Check</Button><Next onClick={() => { setSeed((s) => s + 1); setDone(false); setG({ a: 0, b: 0, c: 0 }); setTab('a'); }} /><span className="text-xs text-muted-foreground" aria-live="polite">{score[0]} of {score[1]} letters right</span></div>
      <AbcTable a={g.a} b={g.b} c={g.c} />
      {done && <div className="mt-3 space-y-3"><div className="grid gap-3 sm:grid-cols-2"><Pic label={`Amyloid: Thal phase ${x.thal}`}><BrainMap view="midline" marks={marks} title={`Amyloid phase ${x.thal}`} /></Pic><Pic label={`Tangles: Braak ${ROMAN[x.braak]}`}><BrainMap marks={tmarks} title={`Tangles, Braak ${ROMAN[x.braak]}`} /></Pic></div>
        <Verdict tone={right === 3 ? 'ok' : 'warn'} title={right === 3 ? `All three. ${LVL[x.lvl]}.` : `${right} of 3. It is A${x.a}, B${x.b}, C${x.c}; you wrote A${g.a}, B${g.b}, C${g.c} (${LVL[lv].toLowerCase()}).`}>
          <ul className="list-disc space-y-0.5 pl-4"><li>A{x.a}: amyloid {x.thal ? `got as far as the ${AB_SITES[x.thal - 1].l.toLowerCase()} (phase ${x.thal})` : 'is absent in all five blocks'}. B{x.b}: tangles reach Braak {ROMAN[x.braak]}. C{x.c}: neuritic plaques {CERAD[x.c]}.</li><li>Report: {adLine(x)}</li>
            <li>{x.lvl === 'not' ? <>Tangles without amyloid: primary age-related tauopathy if Braak IV or less. See <Go id="tauopathy">tauopathies</Go>.</> : x.lvl === 'low' ? 'Low does not explain dementia. Search for Lewy bodies, TDP-43, vessel disease.' : 'Enough to explain dementia. Still list the other findings.'}</li>{x.a === 3 && x.b <= 1 && <li>Much amyloid with few tangles is an odd pair: look for a second disease.</li>}</ul></Verdict></div>}
    </Frame>
  );
}

/* ───────────── 2. one plaque, many stains ───────────── */
type Pl = 'diffuse' | 'neuritic' | 'bare' | 'vessel';
const onePlaque = (k: Pl) => (b: Build) => { b.tex('neuropil', 1, 9, 0.6, 0.45); if (k === 'vessel') b.vessel(360, 270, 17, { wall: 9, m: 'caa', layers: 2 }); else if (k === 'bare') b.dot(360, 270, 10, 'core', { irr: 0.15 }); else b.plaque(360, 270, k === 'diffuse' ? 34 : 30, k === 'neuritic'); b.block(360, 270, k === 'bare' ? 11 : 30); plaques(0)(b); };
const PL: Record<Pl, { l: string; c: string; why: string }> = {
  diffuse: { l: 'Diffuse plaque', c: 'Counts for A, not for C', why: 'Only the amyloid antibody sees it well. No core, no black neurites, no Congo red. Many well people have thousands.' },
  neuritic: { l: 'Neuritic plaque', c: 'Counts for A and for C', why: 'A dense core (Congo red, green when polarized) with swollen neurites that are black in silver and brown with tau.' },
  bare: { l: 'Bare core', c: 'Counts for A, not for C', why: 'A dense ball without halo or neurites. Seen late in the disease, and after amyloid-removing antibodies.' },
  vessel: { l: 'Amyloid vessel', c: 'Counts for neither letter', why: 'Report it on its own line as cerebral amyloid angiopathy, with its grade.' },
};
const PKEYS: Pl[] = ['diffuse', 'neuritic', 'bare', 'vessel']; const PST = ['abeta', 'silver', 'polar', 'tau', 'he', 'congo'] as const;
function PlaqueTool() {
  const [k, setK] = useState<Pl>('neuritic'); const [quiz, setQuiz] = useState(false); const q = useQuiz<Pl>(4); const R = rng(q.seed * 13 + 1); R(); const t = PKEYS[Math.floor(R() * 4)]; const now = quiz ? t : k; const show = !quiz || !!q.guess;
  return (
    <Frame id="plaque-types" title="One deposit, six stains" sub="The same spot stained again and again. Learn which stain sees what, then name a hidden one." src={['dg-abc', 'dg-caa', 'dg-adu']}>
      <div className="mb-3 flex flex-wrap gap-1.5">{PKEYS.map((p) => <Chip key={p} on={!quiz && k === p} onClick={() => { setQuiz(false); setK(p); }}>{PL[p].l}</Chip>)}<Chip on={quiz} onClick={() => setQuiz(true)}>Quiz me</Chip></div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{PST.map((s) => <Pic key={s} label={{ abeta: 'Beta-amyloid', silver: 'Silver', polar: 'Congo red, polarized', tau: 'Phospho-tau', he: 'H&E', congo: 'Congo red' }[s]}><Slide tissue={`dg-pl-${now}`} make={onePlaque(now)} seed={quiz ? q.seed : 2} stain={s} view={{ x: 290, y: 217.5, w: 140 }} title={`Deposit, ${s}`} bar={s === 'he'} /></Pic>)}</div>
      {quiz && <div className="mt-3 space-y-2"><Guess q={q} right={t} ask="What is it?" options={PKEYS.map((p) => ({ v: p, l: PL[p].l }))} /><Next onClick={q.next}>Next deposit</Next></div>}
      {show && <div className="mt-3"><Verdict tone={quiz && q.guess !== t ? 'warn' : 'info'} title={`${PL[now].l}. ${PL[now].c}.`}>{PL[now].why}</Verdict></div>}
    </Frame>
  );
}

/* ───────────── 3. two routes ───────────── */
type Way = 'typical' | 'down' | 'part'; const clampN = (v: number, hi: number) => Math.min(hi, Math.max(0, v));
const WAYS: Record<Way, { l: string; f: (t: number) => [number, number]; note: string }> = {
  typical: { l: 'Old age', f: (t) => [clampN((t - 3) / 1.6, 5), clampN(t / 2, 6)], note: 'A few entorhinal tangles come first and may stay for decades. When amyloid has spread, tangles break out into the neocortex.' },
  down: { l: 'Down syndrome', f: (t) => [clampN(t / 1.6, 5), clampN((t - 4) / 1.2, 6)], note: 'Amyloid leads: diffuse plaques from age 11 in the youngest brain reported, tangles from about the mid 30s.' },
  part: { l: 'PART', f: (t) => [0, clampN(t / 3, 4)], note: 'Tangles stay in the limbic lobe, up to Braak IV. No amyloid.' },
};
function SpreadTool() {
  const [way, setWay] = useState<Way>('typical'); const c = useClock({ rate: 1, max: 12 }); const [th, br] = WAYS[way].f(c.t); const T = Math.floor(th + 1e-6), B = Math.floor(br + 1e-6); const a = aOf(T), b = bOf(B);
  const am = paintMap(AB_SITES, th, 46), tm = paintMap(TAU_SITES, br, 20);
  return (
    <Frame id="spread-walker" title="Two proteins, two routes" sub="Amyloid (yellow) and tangles (orange) cross the brain in opposite directions. The clock counts steps, not years: a teaching model of the published order." src={['dg-thal', 'dg-braak11', 'dg-down', 'dg-part']}>
      <Segmented value={way} onChange={(v) => { setWay(v); c.reset(); }} options={(Object.keys(WAYS) as Way[]).map((w) => ({ v: w, l: WAYS[w].l }))} />
      <div className="my-3 grid grid-cols-2 gap-3">
        <Pic label="Amyloid, side to side"><BrainMap marks={am} title={`Amyloid phase ${T}, coronal`} /></Pic><Pic label="Tangles, side to side"><BrainMap marks={tm} title={`Tangles Braak ${ROMAN[B]}, coronal`} /></Pic>
        <Pic label="Amyloid, front to back"><BrainMap view="midline" marks={am} title={`Amyloid phase ${T}, midline`} /></Pic><Pic label="Tangles, front to back"><BrainMap view="midline" marks={tm} title={`Tangles Braak ${ROMAN[B]}, midline`} /></Pic>
      </div>
      <Slider label="Step" value={Math.round(c.t * 10) / 10} min={0} max={12} step={0.1} onChange={(v) => { c.setRunning(false); c.setT(v); }} /><div className="mt-2"><PlayBar c={c} label="Play" /></div>
      <div className="my-3 grid grid-cols-3 gap-2"><Stat label="Thal phase" value={`${T} (A${a})`} tone={hsl(46)} /><Stat label="Braak stage" value={`${ROMAN[B]} (B${b})`} tone={hsl(20)} /><Stat label="With C0 / C3" value={`${adnc(a, b, 0) === 'not' ? 'None' : LVL[adnc(a, b, 0)]} / ${adnc(a, b, 3) === 'not' ? 'None' : LVL[adnc(a, b, 3)]}`} /></div>
      <Verdict tone="info" title={T ? `Amyloid has reached: ${AB_SITES[T - 1].l.toLowerCase()}. Tangles: ${B ? TAU_SITES.filter((s) => s.from <= B).slice(-1)[0].l.toLowerCase() : 'none yet'}.` : B ? `Tangles: ${TAU_SITES.filter((s) => s.from <= B).slice(-1)[0].l.toLowerCase()}. No amyloid.` : 'A clean brain.'}>{WAYS[way].note}</Verdict>
    </Frame>
  );
}

/* ───────────── 4. the aging brain ───────────── */
function AgingTool() {
  const [age, setAge] = useState(85); const [seed, setSeed] = useState(1); const [tally, setTally] = useState([0, 0]); const p = plaqueShare(age); const got = draw90(seed); const old = age >= 80; const col = age >= 90 ? 1 : 0;
  return (
    <Frame id="aging-brain" title="What sits in old brains" sub="Shares from unselected and community autopsies, well and demented people together." src={['dg-braak11', 'dg-nichols', 'dg-boyle']}>
      <Slider label="Age" value={age} min={40} max={99} unit=" years" onChange={setAge} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Crowd groups={[{ count: p, label: 'with amyloid plaques', hue: 46 }]} title={`${p} of 100 people aged ${age} have amyloid plaques`} /><p className="mt-1 text-sm"><b>{p} in 100</b> have amyloid plaques. Measured: 4 in the 40s, 75 in the 90s (2,332 brains). Between them the line is drawn, not measured.</p></div>
        <div className="min-w-0 space-y-2">{old ? AGE_BARS.map((b) => <div key={b.l}><div className="flex justify-between text-sm"><span>{b.l}</span><b className="tabular-nums">{b.v[col]} in 100</b></div><div className="h-3 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full transition-all" style={{ width: `${b.v[col]}%`, background: hsl(b.hue) }} /></div></div>) : <p className="rounded-xl border p-3 text-sm text-muted-foreground">The six community studies counted people from 80 on. Move the age to 80 or more to see tangles, microinfarcts, Lewy bodies and hippocampal sclerosis.</p>}{old && <p className="text-xs text-muted-foreground">Age {col ? '90 and over' : '80 to 89'}, mean of up to six cohorts, 4,354 brains.</p>}</div>
      </div>
      <h4 className="mt-5 font-semibold">Open one brain of age 90</h4><p className="text-sm text-muted-foreground">Each finding is drawn with its true share among 1,079 community brains. Guess how many it holds, then open the next.</p>
      <div className="my-2 flex flex-wrap gap-1.5">{ROSMAP.map((r) => { const on = got.includes(r.id); return <span key={r.id} className={cn('rounded-full border px-2.5 py-1 text-xs', on ? 'font-semibold' : 'text-muted-foreground')} style={on ? { background: hsl(r.hue, 80, 55).replace(')', ' / 0.25)'), borderColor: hsl(r.hue) } : undefined}>{on ? '● ' : '○ '}{r.l} ({r.p})</span>; })}</div>
      <div className="flex flex-wrap items-center gap-3"><Next onClick={() => { setTally(([m, n]) => [m + (got.length >= 2 ? 1 : 0), n + 1]); setSeed((s) => s + 1); }} /><span className="text-sm" aria-live="polite">This one: <b>{got.length}</b> {got.length === 1 ? 'finding' : 'findings'}. So far {tally[0]} of {tally[1]} had two or more.</span></div>
      <p className="mt-2 text-xs text-muted-foreground">In the real cohort 78 in 100 had two or more and only 9 in 100 had Alzheimer change alone. The draw treats the findings as independent, so it runs a little higher.</p>
    </Frame>
  );
}

/* ───────────── 5. which cell holds it ───────────── */
type Cellq = 'stem' | 'cortex' | 'gci' | 'none'; const CQ: Record<Cellq, { l: string; make: (b: Build) => void; dx: string; why: string }> = {
  stem: { l: 'Pigmented neuron', make: nigra(0.5, 0.45), dx: 'Brainstem Lewy bodies', why: 'Round balls with a halo on H&E, in cells full of pigment. Pigment is brown in every stain: do not count it.' },
  cortex: { l: 'Cortical neuron', make: syn('cortex', 0.9), dx: 'Cortical Lewy bodies', why: 'Round balls beside a large pale nucleus, and short threads (Lewy neurites). On H&E only a pink blur, no halo.' },
  gci: { l: 'Oligodendrocyte', make: msa(95), dx: 'Multiple system atrophy', why: 'Sickles and half-moons beside small, round, dark nuclei. On H&E you see nothing.' },
  none: { l: 'None: it is only pigment', make: nigra(0.95), dx: 'Normal nigra', why: 'Brown granules fill the cells in every stain, tau included. That is neuromelanin.' },
};
function CellTool() {
  const q = useQuiz<Cellq>(2); const R = rng(q.seed * 19 + 4); R(); const ks = Object.keys(CQ) as Cellq[]; const t = ks[Math.floor(R() * 4)]; const x = CQ[t];
  return (
    <Frame id="lewy-or-gci" title="Which cell holds the protein?" sub="A brown stain for alpha-synuclein. Name the cell and you have named the disease family." src={['dg-msa', 'dg-mckeith']}>
      <div className="grid gap-4 md:grid-cols-2"><Lens key={q.seed} tissue={`dg-cq-${t}`} make={x.make} seed={q.seed} stains={['asyn', 'he', 'tau']} start={MID} title="Unknown tissue" /><div className="min-w-0 space-y-3"><Guess q={q} right={t} ask="Where does alpha-synuclein sit?" options={ks.map((k) => ({ v: k, l: CQ[k].l }))} />{q.guess && <Verdict tone={q.guess === t ? 'ok' : 'warn'} title={`${x.l}: ${x.dx}`}>{x.why}</Verdict>}<Next onClick={q.next}>Next slide</Next></div></div>
    </Frame>
  );
}

/* ───────────── 6. Lewy stager ───────────── */
function LewyTool() {
  const [seed, setSeed] = useState(1); const [at, setAt] = useState<SynSite>('dmv'); const [m, setM] = useState<Partial<Record<SynSite, boolean>>>({}); const [g, setG] = useState<Lpc | null>(null); const [sc, setSc] = useState([0, 0]);
  const x = synCase(seed); const s = SYN_SITES.find((v) => v.id === at)!; const i = SYN_SITES.indexOf(s); const has = x.on.includes(at); const load = has ? [0.12, 0.3, 0.7, 1][(seed * 3 + i * 5) % 4] : 0; const place = at === 'bulb' ? 'bulb' : at === 'dmv' || at === 'nigra' ? 'stem' : at === 'amygdala' ? 'amygdala' : 'cortex';
  const mine = lpc(SYN_SITES.filter((v) => m[v.id]).map((v) => v.id)); const wrong = SYN_SITES.filter((v) => m[v.id] !== undefined && m[v.id] !== x.on.includes(v.id)); const marks: Record<string, RegionMark> = {}; for (const v of SYN_SITES) { const on = g ? x.on.includes(v.id) : m[v.id]; if (on) for (const id of v.map) marks[id] = { hue: 200, amount: 0.9 }; }
  return (
    <Frame id="lewy-stager" title="Type a Lewy brain" sub="Alpha-synuclein slides from eight regions of one donor. Mark each present or absent, then give the type. One sparse Lewy body counts." src={['dg-lpc']}>
      <div className="mb-2 flex flex-wrap gap-1.5" role="group" aria-label="Region">{SYN_SITES.map((v) => <Chip key={v.id} on={at === v.id} onClick={() => setAt(v.id)}>{v.l}{m[v.id] === undefined ? '' : m[v.id] ? ' +' : ' (none)'}</Chip>)}</div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Lens key={`${seed}${at}`} tissue={`dg-syn-${place}-${load}`} make={load || place !== 'stem' ? syn(place, load) : nigra(0.85)} seed={seed * 11 + i} stains={['asyn', 'he']} title={s.l} /></div>
        <div className="min-w-0 space-y-3"><div className="flex flex-wrap items-center gap-2"><span className="text-sm font-medium">{s.l}:</span><Chip on={m[at] === true} disabled={!!g} onClick={() => setM((o) => ({ ...o, [at]: true }))}>Present</Chip><Chip on={m[at] === false} disabled={!!g} onClick={() => setM((o) => ({ ...o, [at]: false }))}>Absent</Chip></div>
          <div className="grid grid-cols-2 gap-2"><BrainMap marks={marks} title="Regions marked, coronal" /><BrainMap view="midline" marks={marks} title="Regions marked, midline" /></div>
          <div><div className="mb-1.5 flex justify-between text-sm"><span className="font-medium">Type?</span><span className="text-xs text-muted-foreground" aria-live="polite">{sc[0]} of {sc[1]} right</span></div><div className="flex flex-wrap gap-1.5">{(Object.keys(LPC) as Lpc[]).map((k) => <Chip key={k} on={g === k} disabled={!!g} tone={g ? (k === x.dx ? 'right' : k === g ? 'wrong' : undefined) : undefined} onClick={() => { setG(k); setSc(([o, n]) => [o + (k === x.dx ? 1 : 0), n + 1]); }}>{LPC[k]}</Chip>)}</div></div>
          {!g && Object.keys(m).length > 0 && <p className="text-xs text-muted-foreground">Your marks so far add up to: {LPC[mine].toLowerCase()}.</p>}
          {g && <Verdict tone={g === x.dx ? 'ok' : 'warn'} title={LPC[x.dx]}><ul className="list-disc space-y-0.5 pl-4"><li>Positive: {x.on.length ? SYN_SITES.filter((v) => x.on.includes(v.id)).map((v) => v.l.toLowerCase()).join(', ') : 'none'}.</li>{wrong.length > 0 && <li>Look again at: {wrong.map((v) => v.l.toLowerCase()).join(', ')}.</li>}<li>{{ none: 'No Lewy pathology: nigral loss would then need another name.', bulb: 'Often the only finding in well people. Dementia with Lewy bodies is unlikely.', amygdala: 'Look for heavy Alzheimer change beside it. A spinal fluid seed test finds only 14 in 100 of these.', stem: 'Fits Parkinson disease, or no symptoms at all yet.', limbic: 'Cortex beside the limbic lobe is hit, frontal and parietal cortex are clean.', neo: 'Frontal or parietal cortex is hit: an adequate explanation of dementia.' }[x.dx]}</li></ul></Verdict>}
          <Next onClick={() => { setSeed((v) => v + 1); setM({}); setG(null); setAt('dmv'); }} /></div>
      </div>
    </Frame>
  );
}

/* ───────────── 7. the nigra fades ───────────── */
function NigraTool() {
  const [yr, setYr] = useState(0); const v = ventralLeft(yr), w = nigraLeft(yr); const q = Math.round(v * 20) / 20; const span = Array.from({ length: 57 }, (_, i) => -8 + i * 0.5); const band = (x: number) => hsl(25, 30, Math.round(20 + 60 * (1 - x)));
  return (
    <Frame id="nigra-fade" title="The nigra fades" sub="Pigmented neurons left, by years from the first movement sign. Curves are a model drawn through the 1991 counts." src={['dg-nigra', 'dg-kord']}>
      <Presets items={[{ l: 'Silent', v: -4 }, { l: 'First tremor', v: 0 }, { l: 'Ten years on', v: 10 }]} onPick={setYr} />
      <Slider label="Years from the first movement sign" value={yr} min={-8} max={20} onChange={setYr} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-2"><svg viewBox="0 0 360 150" className="h-auto w-full" role="img" aria-label={`Midbrain cut, ${Math.round(w * 100)} percent of pigmented neurons left`}><title>{`Midbrain, ${Math.round(w * 100)} percent of pigmented neurons left`}</title>
          <path d="M60 54C90 20 150 14 180 24C210 14 270 20 300 54C318 92 284 132 236 138C214 140 196 128 180 112C164 128 146 140 124 138C76 132 42 92 60 54Z" fill="hsl(38 40% 86%)" stroke="hsl(20 12% 45%)" /><circle cx={180} cy={46} r={5} fill="hsl(205 60% 78%)" stroke="hsl(20 12% 45%)" />
          {[1, -1].map((s) => <g key={s}><path d={`M${180 + s * 26} 100C${180 + s * 44} 98 ${180 + s * 62} 90 ${180 + s * 78} 78`} fill="none" stroke={band(0.3 * 1 + 0.7 * w)} strokeWidth={9} strokeLinecap="round" /><path d={`M${180 + s * 78} 78C${180 + s * 88} 70 ${180 + s * 94} 62 ${180 + s * 98} 54`} fill="none" stroke={band(v)} strokeWidth={9} strokeLinecap="round" /></g>)}
          <text x={180} y={12} fontSize={11} textAnchor="middle" fill="currentColor">Midbrain, cut across. Outer end = lateral ventral tier</text></svg>
          <Slide tissue={`dg-nf${q}-${yr > -5 ? 1 : 0}`} make={nigra(q, yr > -5 ? 0.25 : 0)} seed={3} title="Lateral ventral tier, H&E" /></div>
        <div className="min-w-0 space-y-3"><Plot x={[-8, 20]} y={[0, 100]} xTicks={[-5, 0, 5, 10, 15, 20]} yTicks={[0, 25, 50, 75, 100]} xLabel="Years from the first sign" yLabel="Neurons left, in 100" title="Pigmented neurons left">{(sx, sy) => <><path d={pathOf(span.map((t) => [t, 100 * nigraLeft(t)]), sx, sy)} fill="none" stroke={hsl(25, 70, 50)} strokeWidth={2.4} /><path d={pathOf(span.map((t) => [t, 100 * ventralLeft(t)]), sx, sy)} fill="none" stroke={hsl(200, 75, 50)} strokeWidth={2.4} /><path d={pathOf(span.map((t) => [t, 100 * nigraAge(20 + (t + 8))]), sx, sy)} fill="none" stroke="currentColor" strokeOpacity={0.5} strokeDasharray="4 3" /><line x1={sx(yr)} x2={sx(yr)} y1={sy(0)} y2={sy(100)} stroke="currentColor" /><text x={sx(8)} y={sy(41)} fontSize={10.5} fill="currentColor">whole lower nigra</text><text x={sx(7)} y={sy(18)} fontSize={10.5} fill="currentColor">lateral ventral tier</text><text x={sx(6)} y={sy(80)} fontSize={10.5} fill="currentColor">age alone (slope)</text></>}</Plot>
          <div className="grid grid-cols-2 gap-2"><Stat label="Whole lower nigra left" value={`${Math.round(w * 100)}%`} /><Stat label="Lateral ventral tier left" value={`${Math.round(v * 100)}%`} /></div>
          <Verdict tone={yr < 0 ? 'info' : 'warn'} title={yr <= -5 ? 'Full band, no loss yet' : yr < 0 ? 'Cells are dying, nobody knows' : yr === 0 ? 'First sign: half gone' : 'The outer corner is almost empty'}>{yr < 0 ? 'The silent phase was estimated at about 5 years. Lewy bodies found at autopsy in well people belong here.' : 'At the first sign 48 in 100 were lost overall and 68 in 100 in the lateral ventral tier. Newer counts with tyrosine hydroxylase say 50 to 90, and the nerve endings in the putamen go even faster.'}</Verdict></div>
      </div>
    </Frame>
  );
}

/* ───────────── 8. astrocyte shapes ───────────── */
type Shape = 'tufted' | 'plaque' | 'thorn' | 'ramified'; const SH: Record<Shape, { l: string; seg: [number, number]; dx: string; why: string }> = {
  tufted: { l: 'Tufted astrocyte', seg: [0.1, 0.62], dx: 'PSP', why: 'Tau fills the near half of every process, so the nucleus sits in a star.' },
  plaque: { l: 'Astrocytic plaque', seg: [0.68, 1], dx: 'CBD', why: 'Tau fills only the far ends. The middle is empty: a ring of stubs. No amyloid inside.' },
  thorn: { l: 'Thorn-shaped astrocyte', seg: [0, 0.3], dx: 'ARTAG, old age', why: 'Tau packs the cell body and the first bit of thick processes. Found under the pia, round vessels and ventricles.' },
  ramified: { l: 'Ramified astrocyte', seg: [0.1, 0.95], dx: 'Seen in Pick disease', why: 'Tau runs along whole, thick, branching processes, often more on one side.' },
};
function Astro({ seg, seed, body, one, label }: { seg: [number, number]; seed: number; body?: boolean; one?: boolean; label: string }) {
  const R = rng(seed * 7 + 1); const n = 26; const rays = Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2 + R() * 0.16; return { t, L: 88 + R() * 30, b: (R() - 0.5) * 0.5, f: R() }; }); const P = (r: (typeof rays)[0], q: number): [number, number] => [180 + Math.cos(r.t + r.b * q) * r.L * q, 130 + Math.sin(r.t + r.b * q) * r.L * q]; const path = (r: (typeof rays)[0], a: number, b: number) => Array.from({ length: 8 }, (_, i) => P(r, a + ((b - a) * i) / 7)).map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  return (
    <svg viewBox="0 0 360 260" className="h-auto w-full rounded-lg border" style={{ background: '#fbfaf8' }} role="img" aria-label={label}><title>{label}</title>
      {rays.map((r, i) => <path key={i} d={path(r, 0.08, 1)} fill="none" stroke="#c4cedd" strokeWidth={1.6} />)}
      {rays.map((r, i) => (one && Math.cos(r.t) < -0.2 && r.f < 0.8 ? null : <g key={`t${i}`}><path d={path(r, seg[0], seg[1])} fill="none" stroke="#7b4416" strokeWidth={body ? 8 : seg[0] > 0.5 ? 7 : 4.5} strokeLinecap="round" />{seg[0] > 0.5 && <path d={path({ ...r, t: r.t + 0.09, L: r.L * 0.93 }, seg[0], Math.min(1, seg[1]))} fill="none" stroke="#7b4416" strokeWidth={5} strokeLinecap="round" />}</g>))}
      {body && <circle cx={180} cy={130} r={27} fill="#7b4416" />}<ellipse cx={180} cy={130} rx={15} ry={13} fill="#9fb3d4" stroke="#5f7cab" strokeWidth={1.5} /></svg>
  );
}
function AstroTool() {
  const [pos, setPos] = useState(0); const q = useQuiz<Shape>(3); const R = rng(q.seed * 23 + 2); R(); const ks = Object.keys(SH) as Shape[]; const t = ks[Math.floor(R() * 4)]; const a = 0.1 + 0.0058 * pos, b = 0.62 + 0.0038 * pos;
  return (
    <Frame id="astro-shapes" title="Where along the arm does tau sit?" sub="Gray: the astrocyte's processes, invisible on a real slide. Brown: tau. Large drawings, tau stain." src={['dg-psp', 'dg-cbdrev', 'dg-part']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Astro seg={[a, b]} seed={2} label={pos < 50 ? 'Tau in the near processes: star' : 'Tau in the far processes: ring'} /><div className="mt-2"><Slider label="Tau sits" value={pos} min={0} max={100} unit="%" hint="0 = next to the nucleus, 100 = at the far ends" onChange={setPos} /></div><p className="mt-1 text-sm" aria-live="polite"><b>{pos <= 30 ? 'Tufted astrocyte: PSP' : pos >= 70 ? 'Astrocytic plaque: CBD' : 'Real brains hardly ever show this middle form'}</b></p></div>
        <div className="min-w-0 space-y-2"><Astro seg={SH[t].seg} seed={q.seed} body={t === 'thorn'} one={t === 'ramified'} label="Unknown astrocyte" /><Guess q={q} right={t} ask="Name this one" options={ks.map((k) => ({ v: k, l: SH[k].l }))} />{q.guess && <Verdict tone={q.guess === t ? 'ok' : 'warn'} title={`${SH[t].l}: ${SH[t].dx}`}>{SH[t].why}</Verdict>}<Next onClick={q.next}>Next cell</Next></div>
      </div>
    </Frame>
  );
}

/* ───────────── 9. name the tau disease ───────────── */
function TauTool() {
  const q = useQuiz<Tau>(2); const t = tauCase(q.seed); const x = TAU[t];
  return (
    <Frame id="tau-id" title="Name the tau disease" sub="A new slide each time. Start with phospho-tau, then ask the repeat stains and amyloid." src={['dg-psp', 'dg-cbd', 'dg-pick', 'dg-agd', 'dg-part', 'dg-bands']}>
      <div className="grid gap-4 md:grid-cols-2"><Lens key={q.seed} tissue={`dg-tau-${t}`} make={tauSlide(t)} seed={q.seed * 3 + 1} stains={['tau', 'tau3', 'tau4', 'abeta', 'he', 'silver']} title="Unknown tau disease" />
        <div className="min-w-0 space-y-3"><Guess q={q} right={t} ask="Which disease?" options={TAUS.map((k) => ({ v: k, l: TAU[k].l }))} />
          {q.guess ? <><Verdict tone={q.guess === t ? 'ok' : 'warn'} title={x.l}>{x.clue}{q.guess !== t && ` You chose ${TAU[q.guess].l}: there you would see this instead. ${TAU[q.guess].clue}`}</Verdict><Rows rows={[['Repeats', x.iso], ['Amyloid', t === 'ad' ? 'present' : 'absent'], ['Bands (kilodaltons)', x.bands.join(', ')], ['Thread fold', x.fold]]} /></> : <p className="text-sm text-muted-foreground">Ask in this order: shape in the glia, 3R against 4R, amyloid. Zoom in on one brown cell before you choose.</p>}
          <Next onClick={q.next}>Next slide</Next></div></div>
    </Frame>
  );
}

/* ───────────── 10. gel ───────────── */
const GY = (k: number) => 24 + ((72 - k) / 44) * 150;
function GelTool() {
  const q = useQuiz<Tau>(1); const t = tauCase(q.seed * 2 + 5); const same = (k: Tau) => TAU[k].iso === TAU[t].iso && TAU[k].frag === TAU[t].frag; const right = same('ad') ? 'ad' : t; const lanes: Tau[] = ['ad', 'psp', 'cbd', 'pick']; const [sel, setSel] = useState<Tau>('ad'); const bands = (k: Tau, x: number, mute = false) => [...TAU[k].bands, ...(TAU[k].frag ? (TAU[k].frag === 37 ? [37.6, 36.2] : [33]) : [])].map((b, i) => <rect key={`${k}${b}`} x={x - 17} y={GY(b) - 2.5} width={34} height={b < 50 ? 3 : 5} rx={2} fill="#16181d" opacity={mute ? 0.5 : i === 2 && k === 'ad' ? 0.55 : 0.9} />);
  const iso = TAU[sel].iso; const opts: Tau[] = ['ad', 'psp', 'cbd', 'pick'];
  return (
    <Frame id="isoform-gel" title="Read the tau gel" sub="Insoluble tau, spread by size. Tap a lane to see which tau makes it, then read the unknown." src={['dg-bands', 'dg-frag']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><svg viewBox="0 0 360 200" className="h-auto w-full" role="img" aria-label="Tau immunoblot with four known lanes and one unknown"><title>Tau immunoblot</title><rect x={42} y={16} width={312} height={170} rx={6} fill="#dfe3e8" />{[68, 64, 60, 37, 33].map((k) => <g key={k}><line x1={36} x2={42} y1={GY(k)} y2={GY(k)} stroke="currentColor" /><text x={33} y={GY(k) + 3.5 + (k === 68 ? -3 : k === 60 ? 3 : k === 37 ? -2 : k === 33 ? 3 : 0)} fontSize={10.5} textAnchor="end" fill="currentColor">{k}</text></g>)}
          {lanes.map((k, i) => <g key={k} onClick={() => setSel(k)} className="cursor-pointer"><rect x={54 + i * 58} y={18} width={46} height={166} rx={4} fill={sel === k ? '#b9cdf0' : '#e9ecf0'} />{bands(k, 77 + i * 58)}<text x={77 + i * 58} y={197} fontSize={11} textAnchor="middle" fontWeight={sel === k ? 700 : 400} fill="currentColor">{['AD', 'PSP', 'CBD', 'Pick'][i]}</text></g>)}
          <rect x={296} y={18} width={46} height={166} rx={4} fill="#fff3cf" />{bands(right, 319)}<text x={319} y={197} fontSize={11} textAnchor="middle" fontWeight={700} fill="currentColor">?</text></svg>
          <div className="mt-2 flex flex-wrap gap-1.5">{lanes.map((k) => <Chip key={k} on={sel === k} onClick={() => setSel(k)}>{TAU[k].l}</Chip>)}</div></div>
        <div className="min-w-0 space-y-3"><svg viewBox="0 0 360 92" className="h-auto w-full" role="img" aria-label={`Tau with ${iso} repeats`}><title>{`Tau forms in ${TAU[sel].l}`}</title>{[['4R tau', 4, iso !== '3R'], ['3R tau', 3, iso !== '4R']].map(([l, n, on], j) => <g key={l as string} opacity={on ? 1 : 0.22}><text x={4} y={30 + j * 40} fontSize={11.5} fontWeight={700} fill="currentColor">{l}</text><line x1={56} x2={350} y1={26 + j * 40} y2={26 + j * 40} stroke="currentColor" strokeWidth={3} />{[0, 1, 2, 3].map((i) => (n === 3 && i === 1 ? null : <g key={i}><rect x={150 + i * 38} y={15 + j * 40} width={34} height={22} rx={5} fill={hsl(i === 1 ? 0 : 200, 70, 62)} /><text x={167 + i * 38} y={30 + j * 40} fontSize={11} textAnchor="middle" fill="#101318">{`R${i + 1}`}</text></g>))}</g>)}</svg>
          <p className="text-sm"><b>{TAU[sel].l}: {iso}.</b> Main bands at {TAU[sel].bands.join(', ')} kilodaltons{TAU[sel].frag ? `, fragment${sel === 'cbd' ? ' pair near' : ' at'} ${TAU[sel].frag}` : ''}. Repeat 2 is the piece that splicing leaves in or out.</p>
          <Guess q={q} right={right} ask="Unknown lane: which disease?" options={opts.map((k) => ({ v: k, l: TAU[k].l }))} />{q.guess && <Verdict tone={q.guess === right ? 'ok' : 'warn'} title={TAU[right].l}>{right === 'ad' ? 'Three bands: both repeat types. PART gives the same lane, so only the amyloid stain separates them.' : right === 'pick' ? 'Bands at 60 and 64, none at 68: 3-repeat tau only.' : `Bands at 64 and 68: 4-repeat tau. The fragment decides: ${right === 'psp' ? 'one at 33 is PSP' : 'a pair near 37 is CBD'}.`}</Verdict>}<Next onClick={q.next}>Next sample</Next></div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Sizes carry several names. Older papers call the same three bands 55, 64 and 69.</p>
    </Frame>
  );
}

/* ───────────── 11. PSP criteria ───────────── */
const PR: { id: string; l: string; need: 'nft' | 'ta' }[] = [{ id: 'pallidum', l: 'Globus pallidus', need: 'nft' }, { id: 'subthalamic', l: 'Subthalamic nucleus', need: 'nft' }, { id: 'nigra', l: 'Substantia nigra', need: 'nft' }, { id: 'putamen', l: 'Putamen', need: 'ta' }, { id: 'frontal', l: 'Motor cortex', need: 'ta' }];
function PspTool() {
  const [on, setOn] = useState<string[]>(['subthalamic', 'nigra']); const tog = (id: string) => { if (PR.some((p) => p.id === id)) setOn((o) => (o.includes(id) ? o.filter((v) => v !== id) : [...o, id])); }; const n = PR.filter((p) => p.need === 'nft' && on.includes(p.id)).length, ta = PR.filter((p) => p.need === 'ta' && on.includes(p.id)).length; const ok = pspOk(n, on.includes('frontal'), on.includes('putamen'));
  const marks = Object.fromEntries(on.map((id) => [id, { hue: PR.find((p) => p.id === id)?.need === 'nft' ? 20 : 285, amount: 0.9 }]));
  return (
    <Frame id="psp-criteria" title="Is it PSP? Two kinds of proof" sub="Tap a region on the brain or in the list to say that tau is there, at least mild. Orange: tangles. Violet: tufted astrocytes." src={['dg-psp']}>
      <Presets items={[{ l: 'Typical', v: ['pallidum', 'subthalamic', 'nigra', 'putamen', 'frontal'] }, { l: 'Old brain, few stars', v: ['putamen'] }, { l: 'Tangles only', v: ['nigra', 'pallidum'] }, { l: 'Just enough', v: ['subthalamic', 'nigra', 'putamen'] }]} onPick={setOn} />
      <div className="grid gap-4 md:grid-cols-2"><BrainMap marks={marks} onPick={tog} title="Tap the regions with tau" /><div className="min-w-0 space-y-3">
        <div><div className="mb-1 text-sm font-medium">Tangles or pretangles: {n} of 3, two needed</div><div className="flex flex-wrap gap-1.5">{PR.filter((p) => p.need === 'nft').map((p) => <Chip key={p.id} on={on.includes(p.id)} onClick={() => tog(p.id)}>{p.l}</Chip>)}</div></div>
        <div><div className="mb-1 text-sm font-medium">Tufted astrocytes: {ta} of 2, one needed</div><div className="flex flex-wrap gap-1.5">{PR.filter((p) => p.need === 'ta').map((p) => <Chip key={p.id} on={on.includes(p.id)} onClick={() => tog(p.id)}>{p.l}</Chip>)}</div></div>
        <Verdict tone={ok ? 'ok' : 'warn'} title={ok ? 'Criteria met: progressive supranuclear palsy' : n >= 2 ? 'Tangles fit, but no tufted astrocyte' : ta ? 'Stars without enough deep tangles' : 'Not enough for PSP'}>{ok ? 'Now stage the extent and report other diseases beside it. In the test round this rule found 97 in 100 and was wrong in 9 of 100 others.' : n >= 2 ? 'Search putamen and motor cortex again. If you find rings instead of stars, think CBD.' : ta ? 'A few tufted astrocytes in an old brain are aging-related glial tau. Check the three deep nuclei.' : 'Sample the three deep nuclei, putamen and motor cortex.'}</Verdict></div></div>
    </Frame>
  );
}

/* ───────────── 12. TDP types ───────────── */
function TdpTool() {
  const q = useQuiz<Tdp>(2); const t = tdpCase(q.seed); const x = TDP[t]; const ks = Object.keys(TDP) as Tdp[]; const dust = ks.map((_, i) => rng(i * 50 + 3));
  return (
    <Frame id="tdp-types" title="Type the TDP-43 cortex" sub="Brown nuclei are healthy. Look for which layers hold clumps, and whether they are balls, dust, threads or lenses." src={['dg-tdp11', 'dg-tdprev']}>
      <div className="grid gap-4 md:grid-cols-2"><Lens key={q.seed} tissue={`dg-tdp-${t}`} make={tdpSlide(t)} seed={q.seed * 3 + 2} stains={['tdp', 'p62', 'he', 'tau']} title="Frontotemporal cortex, pia at the top" />
        <div className="min-w-0 space-y-3"><Guess q={q} right={t} ask="Which type?" options={ks.map((k) => ({ v: k, l: TDP[k].l }))} />{q.guess ? <><Verdict tone={q.guess === t ? 'ok' : 'warn'} title={x.l}>{x.look}{q.guess !== t && ` ${TDP[q.guess].l} looks like this: ${TDP[q.guess].look.toLowerCase()}`}</Verdict><Rows rows={[['Gene to ask for', x.gene], ['In life', x.clinic]]} /></> : <svg viewBox="0 0 360 132" className="h-auto w-full" role="img" aria-label="Key: where each type puts its clumps"><title>Key to the four types</title>{ks.map((k, i) => <g key={k} transform={`translate(${6 + i * 89} 0)`}><rect x={0} y={18} width={80} height={110} rx={6} className="fill-muted" stroke="currentColor" strokeOpacity={0.3} />{[36, 58, 84, 104].map((y) => <line key={y} x1={0} x2={80} y1={y} y2={y} stroke="currentColor" strokeOpacity={0.15} />)}<text x={40} y={13} fontSize={12} fontWeight={700} textAnchor="middle" fill="currentColor">{k.toUpperCase()}</text>{Array.from({ length: k === 'c' ? 6 : 16 }, (_, j) => { const u = () => dust[i](); const X = 8 + u() * 62; const Y = k === 'a' ? 39 + u() * 17 : 40 + u() * (k === 'c' ? 50 : 82); return k === 'c' ? <path key={j} d={`M${X * 0.6} ${Y}q14 ${8 - u() * 16} 26 0t18 3`} fill="none" stroke="#9a5a22" strokeWidth={2.6} strokeLinecap="round" /> : k === 'b' ? <g key={j}>{[0, 1, 2, 3].map((z) => <circle key={z} cx={X + (z % 2) * 3.4} cy={Y + Math.floor(z / 2) * 3.4} r={1.1} fill="#9a5a22" />)}</g> : k === 'd' ? <ellipse key={j} cx={X} cy={Y} rx={4.4} ry={1.4} fill="#9a5a22" transform={`rotate(${Math.round(u() * 90)} ${X} ${Y})`} /> : j % 2 ? <circle key={j} cx={X} cy={Y} r={2.7} fill="#9a5a22" /> : <path key={j} d={`M${X} ${Y}l5 2`} stroke="#9a5a22" strokeWidth={2.2} strokeLinecap="round" />; })}</g>)}</svg>}<Next onClick={q.next}>Next cortex</Next></div></div>
    </Frame>
  );
}

/* ───────────── 13. out of the nucleus ───────────── */
function LeaveTool() {
  const [k, setK] = useState(20); const f = k / 100; const key = Math.round(f * 10) / 10; const fd = field(`dg-clr${key}`, 5, clearing(key)); const nn = fd.cells.filter((c) => c.k.name.startsWith('small neuron') || c.k.name.startsWith('neuron with')); const sick = nn.filter((c) => c.k.name !== 'small neuron').length; const clump = nn.filter((c) => c.k.name.includes('compact')).length; const R = rng(8); const dots = Array.from({ length: 60 }, (_, i) => { const a = R() * 6.28, q = Math.sqrt(R()); const gone = i / 60 < f * 1.05; return { x: gone ? 262 + Math.cos(a) * q * 24 : 150 + Math.cos(a) * q * 38, y: gone ? 82 + Math.sin(a) * q * 15 : 80 + Math.sin(a) * q * 34, gone }; });
  return (
    <Frame id="nucleus-to-cytoplasm" title="Out of the nucleus" sub="Move the slider: TDP-43 leaves the nucleus and piles up outside. A teaching model." src={['dg-tdprev', 'dg-alsrev']}>
      <Slider label="TDP-43 that has left" value={k} min={0} max={100} step={5} unit="%" onChange={setK} />
      <div className="mt-3 grid gap-4 md:grid-cols-2"><div className="min-w-0 space-y-2"><svg viewBox="0 0 360 160" className="h-auto w-full rounded-lg border" style={{ background: '#fbfaf8' }} role="img" aria-label={`One neuron, ${k} percent of TDP-43 outside the nucleus`}><title>{`One neuron, ${k} percent of TDP-43 outside the nucleus`}</title><path d="M30 84C40 20 230 6 300 44C352 72 346 112 292 128C210 152 44 148 30 84Z" fill="#e6ebf3" stroke="#aab6ca" /><ellipse cx={150} cy={80} rx={46} ry={42} fill={f > 0.9 ? '#dfe7f3' : '#eadccd'} stroke="#8094b6" strokeWidth={2} />{dots.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={3.4} fill="#6b3a12" opacity={d.gone ? 0.95 : 0.8} style={{ transition: 'all .5s' }} />)}<text x={150} y={142} fontSize={11} textAnchor="middle" fill="#2b3445">nucleus</text><text x={268} y={118} fontSize={11} textAnchor="middle" fill="#2b3445">{k >= 20 ? 'clump' : 'cell body'}</text></svg>
        <div className="grid grid-cols-2 gap-2"><Stat label="In the nucleus: splicing" value={k > 70 ? 'fails' : k > 30 ? 'falters' : 'works'} /><Stat label="Neurons sick in the field" value={`${nn.length ? Math.round((100 * sick) / nn.length) : 0}%`} /></div></div>
        <div className="min-w-0 space-y-2"><Slide tissue={`dg-clr${key}`} make={clearing(key)} seed={5} stain="tdp" view={{ x: 200, y: 140, w: 300 }} title="Cortex, TDP-43" /><Verdict tone={k ? 'warn' : 'ok'} title={k === 0 ? 'Every nucleus brown: normal, and proof that the stain works' : `${sick} of ${nn.length} neurons have an empty nucleus, ${clump} also have a clump`}>{k ? 'The empty nucleus is the wider sign: some cells have lost their TDP-43 and show no clump yet. Glia and vessel cells stay brown and serve as the control.' : 'Look at neurons, glia and vessel lining: all brown.'}</Verdict></div></div>
    </Frame>
  );
}

/* ───────────── 14. motor neurons ───────────── */
function HornTool() {
  const [seed, setSeed] = useState(1); const [pk, setPk] = useState<{ x: number; y: number }[]>([]); const [g, setG] = useState<'als' | 'ok' | null>(null); const [msg, setMsg] = useState('Tap each large, many-sided neuron.'); const [sc, setSc] = useState([0, 0]); const R = rng(seed * 37 + 11); R(); const als = R() < 0.55; const left = als ? [0.15, 0.3, 0.45][Math.floor(R() * 3)] : 0.9; const key = `dg-horn-${als ? left : 'n'}`; const make = horn(left, als ? 0.6 : 0); const cells = field(key, seed, make).cells.filter((c) => c.k.name.startsWith('motor')); const near = (h: { x: number; y: number }) => cells.find((c) => Math.hypot(c.x - h.x, c.y - h.y) < 24);
  const pick = (h: Hit) => { const c = near(h); if (!c) { setMsg(h.cell ? `That is a ${h.cell.k.name}. Look for bigger cells.` : 'Nothing there.'); return; } if (pk.some((p) => p.x === c.x && p.y === c.y)) { setMsg('Already counted.'); return; } setPk((o) => [...o, { x: c.x, y: c.y }]); setMsg(`Motor neuron ${pk.length + 1}.${g ? '' : ' Keep going, then decide.'}`); }; const right = als ? 'als' : 'ok';
  return (
    <Frame id="motor-neuron-count" title="Count the anterior horn" sub="Tap the motor neurons, then decide. The number per slide is a model; the share of large cells below is measured." src={['dg-alsrev', 'dg-mn']}>
      <div className="grid gap-4 md:grid-cols-2"><div className="min-w-0"><Slide tissue={key} make={make} seed={seed} stain="he" onPick={pick} marks={(g ? cells : pk).map((p) => ({ x: p.x, y: p.y, r: 24, hue: pk.some((v) => v.x === p.x && v.y === p.y) ? 150 : 0 }))} title="Lumbar anterior horn, H&E" /><p className="mt-1 text-sm" aria-live="polite">{msg} Counted: <b>{pk.length}</b>.</p></div>
        <div className="min-w-0 space-y-3"><div className="flex flex-wrap items-center gap-2 text-sm"><span className="font-medium">This cord is</span><Chip on={g === 'ok'} disabled={!!g} tone={g ? (right === 'ok' ? 'right' : g === 'ok' ? 'wrong' : undefined) : undefined} onClick={() => { setG('ok'); setSc(([o, n]) => [o + (als ? 0 : 1), n + 1]); }}>Normal</Chip><Chip on={g === 'als'} disabled={!!g} tone={g ? (right === 'als' ? 'right' : g === 'als' ? 'wrong' : undefined) : undefined} onClick={() => { setG('als'); setSc(([o, n]) => [o + (als ? 1 : 0), n + 1]); }}>ALS</Chip><span className="text-xs text-muted-foreground">{sc[0]} of {sc[1]} right</span></div>
          {g && <><Verdict tone={g === right ? 'ok' : 'warn'} title={als ? `ALS: ${cells.length} motor neurons` : `Normal: ${cells.length} motor neurons`}>{als ? 'Few large cells, many astrocytes and microglia, red Bunina bodies in some survivors. The TDP-43 stain below shows skeins and empty nuclei.' : 'Crowded large cells full of Nissl substance, quiet background, brown nuclei with TDP-43.'}</Verdict><Slide tissue={key} make={make} seed={seed} stain="tdp" view={cells[0] ? { x: cells[0].x - 90, y: cells[0].y - 67, w: 180 } : MID} title="Same cord, TDP-43" /></>}
          <div className="space-y-1.5 text-sm">{([['Normal cord', LARGE.normal, 150], ['ALS cord', LARGE.als, 0]] as const).map(([l, v, h]) => <div key={l}><div className="flex justify-between"><span>{l}: large cells among motor neurons</span><b>{v} in 100</b></div><div className="h-3 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full" style={{ width: `${v}%`, background: hsl(h) }} /></div></div>)}</div>
          <Next onClick={() => { setSeed((s) => s + 1); setPk([]); setG(null); setMsg('Tap each large, many-sided neuron.'); }}>Next cord</Next></div></div>
    </Frame>
  );
}

/* ───────────── 15. the split ───────────── */
type Fam = 'tau' | 'tdp' | 'fus'; const FAM: Record<Fam, { l: string; n: number; hue: number; say: string }> = { tdp: { l: 'TDP-43', n: 50, hue: 340, say: 'Type it A to D on neocortex, then p62 on cerebellum for C9orf72.' }, tau: { l: 'Tau', n: 45, hue: 20, say: 'Now 3R and 4R: Pick, PSP, CBD or another.' }, fus: { l: 'FUS family', n: 5, hue: 200, say: 'Look for worm-like nuclear threads in the dentate gyrus. In four such brains the threads were TAF15.' } };
function SplitTool() {
  const [seed, setSeed] = useState(1); const [ord, setOrd] = useState<Fam[]>([]); const [sum, setSum] = useState([0, 0]); const R = rng(seed * 47 + 6); R(); const u = R() * 100; const t: Fam = u < 50 ? 'tdp' : u < 95 ? 'tau' : 'fus'; const done = ord.includes(t); const left = (Object.keys(FAM) as Fam[]).filter((k) => !ord.includes(k)); const pool = left.reduce((s, k) => s + FAM[k].n, 0); const last = ord[ord.length - 1];
  const mk = t === 'tau' ? tauSlide('pick') : t === 'tdp' ? tdpSlide('a') : undefined; const key = t === 'tau' ? 'dg-tau-pick' : t === 'tdp' ? 'dg-tdp-a' : 'fus-young';
  return (
    <Frame id="ftld-split" title="Frontal atrophy: which protein?" sub="100 brains with frontotemporal lobar degeneration, split by protein. Order stains until one turns brown." src={['dg-ftld', 'dg-taf']}>
      <div className="grid gap-4 md:grid-cols-2"><div className="min-w-0"><Crowd groups={(['tdp', 'tau', 'fus'] as Fam[]).map((k) => ({ count: FAM[k].n, label: FAM[k].l, hue: FAM[k].hue }))} title="Of 100 brains: 50 TDP-43, 45 tau, 5 FUS family" /><p className="mt-1 text-xs text-muted-foreground">Rounded shares from a review. A 2024 paper puts all cases without TDP-43 or tau nearer 10 in 100.</p></div>
        <div className="min-w-0 space-y-3"><p className="text-sm font-medium">Brain {seed}. Order a stain:</p><div className="flex flex-wrap gap-1.5">{(Object.keys(FAM) as Fam[]).map((k) => <Chip key={k} on={ord.includes(k)} disabled={done || ord.includes(k)} tone={ord.includes(k) ? (k === t ? 'right' : 'wrong') : undefined} onClick={() => { setOrd((o) => [...o, k]); if (k === t) setSum(([s, n]) => [s + ord.length + 1, n + 1]); }}>{FAM[k].l}{!ord.includes(k) && !done ? ` (${Math.round((100 * FAM[k].n) / pool)} in 100)` : ord.includes(k) ? (k === t ? ': positive' : ': blank') : ''}</Chip>)}</div>
          {last && <Slide tissue={key} make={mk} seed={seed} stain={last} view={{ x: 120, y: 40, w: 420 }} title={`${FAM[last].l} stain`} />}
          {last && <Verdict tone={done ? 'ok' : 'info'} title={done ? `${FAM[t].l} disease, found with ${ord.length} ${ord.length === 1 ? 'stain' : 'stains'}` : `${FAM[last].l}: nothing abnormal. The chances of the others rise.`}>{done ? FAM[t].say : last === 'tau' ? 'Brown would have been tangles, balls or glia.' : 'Brown nuclei are normal with TDP-43 and FUS. Only clumps and empty nuclei count.'}</Verdict>}
          <div className="flex flex-wrap items-center gap-3"><Next onClick={() => { setSeed((s) => s + 1); setOrd([]); }} /><span className="text-xs text-muted-foreground" aria-live="polite">{sum[1] ? `${(sum[0] / sum[1]).toFixed(1)} stains per brain so far` : 'Aim for the fewest stains'}</span></div></div></div>
    </Frame>
  );
}

/* ───────────── 16. Vonsattel ───────────── */
/** inner border of the caudate: bulge 1 = convex, 0 = flat, below 0 = hollow */
const bulge = (g: number) => (g <= 1 ? 1 : g <= 2 ? 1 - 0.45 * (g - 1) : g <= 3 ? 0.55 - 0.55 * (g - 2) : -0.7 * (g - 3));
function Striatum({ g, title }: { g: number; title: string }) {
  const b = bulge(g); const k = g / 4; const x0 = 118 - 2 * k, out = 196 - 24 * k * (b < 0.56 ? 1 : 0.5); const mid = x0 - 44 * b; const pw = 38 - 20 * k;
  return (
    <svg viewBox="0 0 360 230" className="h-auto w-full" role="img" aria-label={title}><title>{title}</title><rect x={2} y={2} width={356} height={226} rx={10} fill="hsl(42 42% 90%)" stroke="hsl(20 12% 60%)" />
      <path d={`M10 22C50 12 92 14 ${x0 + 12} 30Q${mid} 92 ${x0 + 18} 158C88 168 40 150 10 128Z`} fill="hsl(205 65% 82%)" stroke="hsl(20 12% 45%)" />
      <path d={`M${x0 + 12} 30Q${mid} 92 ${x0 + 18} 158C${out - 30} 176 ${out - 6} 150 ${out} 110C${out - 2} 66 ${out - 24} 34 ${x0 + 12} 30Z`} fill={`hsl(20 ${18 - 8 * k}% ${58 + 12 * k}%)`} stroke="hsl(20 12% 35%)" strokeWidth={1.5} />
      <path d={`M${x0 + 18} 158C${out - 30} 176 ${out - 6} 150 ${out} 140C236 158 250 176 226 196C190 210 150 200 ${x0 + 18} 158Z`} fill="hsl(20 16% 62%)" stroke="hsl(20 12% 35%)" />
      <path d={`M${262 - pw * 0.3} 40C${262 + pw} 56 ${264 + pw} 140 ${252 + pw * 0.5} 178C240 186 232 172 236 150C244 110 240 70 ${262 - pw * 0.3} 40Z`} fill={`hsl(20 ${16 - 6 * k}% ${58 + 10 * k}%)`} stroke="hsl(20 12% 35%)" strokeWidth={1.5} />
      <g fontSize={12} fill="#1d1a17"><text x={22} y={72}>ventricle</text><text x={(x0 + out) / 2 + 6} y={96} textAnchor="middle">caudate</text><text x={258} y={28}>putamen</text><text x={190} y={188} textAnchor="middle">accumbens</text></g></svg>
  );
}
const VG = ['Nothing to see. Only cell counts show loss.', 'Normal by eye. Under the microscope: loss and astrocytes in the tail and inner upper caudate.', 'Smaller, but the inner border still bulges into the ventricle.', 'The inner border is flat.', 'The inner border is hollow. Almost only astrocytes are left.'];
function VonTool() {
  const [g, setG] = useState(2); const [quiz, setQuiz] = useState(false); const q = useQuiz<string>(5); const R = rng(q.seed * 61 + 3); R(); const t = 1 + Math.floor(R() * 4); const now = quiz ? t : g; const i = Math.round(now); const left = Math.round((now >= 4 ? HD_LEFT[4] : HD_LEFT[Math.floor(now)] + (HD_LEFT[Math.floor(now) + 1] - HD_LEFT[Math.floor(now)]) * (now % 1)) * 20) / 20; const show = !quiz || !!q.guess;
  return (
    <Frame id="vonsattel" title="Huntington grades at the brain bench" sub="Watch the inner border of the caudate: convex, flat, hollow. Neuron loss was counted at grades 1 and 4; between them it is drawn in." src={['dg-vons', 'dg-hd523']}>
      <div className="mb-3 flex flex-wrap gap-1.5"><Chip on={!quiz} onClick={() => setQuiz(false)}>Explore</Chip><Chip on={quiz} onClick={() => setQuiz(true)}>Grade unknown brains</Chip></div>
      <div className="grid gap-4 md:grid-cols-2"><div className="min-w-0 space-y-2"><Striatum g={now} title={show ? `Striatum, grade ${i}` : 'Striatum, grade unknown'} />{!quiz && <Slider label="Vonsattel grade" value={g} min={0} max={4} step={0.5} onChange={setG} />}{quiz && <><Guess q={q} right={String(t)} ask="Grade? (1 needs the microscope)" options={['1', '2', '3', '4'].map((v) => ({ v, l: `Grade ${v}` }))} /><Next onClick={q.next} /></>}</div>
        <div className="min-w-0 space-y-3"><Slide tissue={`dg-hd${left}`} make={caudate(left, i > 0 ? 0.3 : 0)} seed={4} stain="neun" title="Caudate, NeuN" /><div className="grid grid-cols-2 gap-2"><BrainMap atrophy={Math.max(0, now / 4)} marks={{ caudate: { hue: 285, amount: 0.7 }, putamen: { hue: 285, amount: 0.4 } }} title="Whole slice" /><div className="grid gap-2"><Stat label="Caudate neurons left" value={show ? `about ${Math.round(left * 100)}%` : '?'} /><Stat label="Of 523 brains" value={show ? ['none', '1 in 100', '12 in 100', '56 in 100', '30 in 100'][i] : '?'} /></div></div>
          {show && <Verdict tone={quiz && q.guess !== String(t) ? 'warn' : 'info'} title={`Grade ${i}${g % 1 && !quiz ? ' (between two grades: take the one that fits most features)' : ''}`}>{VG[i]}</Verdict>}</div></div>
    </Frame>
  );
}

/* ───────────── 17. repeats and age ───────────── */
function CagTool() {
  const [n, setN] = useState(44); const [age, setAge] = useState(40); const c = hdClass(n); const fit = n >= 41 && n <= 56; const m = hdMean(n), s = hdSd(n); const risk = n >= 41 ? Math.round(100 * hdByAge(Math.min(n, 60), age)) : 0; const xs = Array.from({ length: 31 }, (_, i) => 41 + i * 0.5); const LOG = (v: number) => 92 + ((Math.log(v) - Math.log(10)) / (Math.log(500) - Math.log(10))) * 258;
  return (
    <Frame id="cag-age" title="Repeat length and age" sub="The published onset formula for the Huntington gene, and the disease ranges of its cousins." src={['dg-lang', 'dg-hdgr', 'dg-polyq']}>
      <Presets items={[{ l: '24: normal', v: 24 }, { l: '33: may grow', v: 33 }, { l: '38: may fall ill', v: 38 }, { l: '44: common', v: 44 }, { l: '78: a child', v: 78 }]} onPick={setN} />
      <div className="grid gap-4 md:grid-cols-2"><div className="min-w-0 space-y-3"><Slider label="CAG copies in HTT" value={n} min={15} max={90} onChange={setN} />
        <Plot x={[40, 57]} y={[10, 80]} xTicks={[41, 44, 47, 50, 53, 56]} yTicks={[10, 20, 30, 40, 50, 60, 70, 80]} xLabel="CAG copies" yLabel="Age at first signs" title="Mean onset and spread by CAG copies">{(sx, sy) => <><path d={`${pathOf(xs.map((x) => [x, hdMean(x) + hdSd(x)]), sx, sy)} ${pathOf([...xs].reverse().map((x) => [x, hdMean(x) - hdSd(x)]), sx, sy).replace('M', 'L')}Z`} fill={hsl(285)} fillOpacity={0.18} /><path d={pathOf(xs.map((x) => [x, hdMean(x)]), sx, sy)} fill="none" stroke={hsl(285)} strokeWidth={2.5} />{fit && <><line x1={sx(n)} x2={sx(n)} y1={sy(Math.max(10, m - s))} y2={sy(Math.min(80, m + s))} stroke="currentColor" strokeWidth={2} /><circle cx={sx(n)} cy={sy(m)} r={5} fill={hsl(285)} stroke="currentColor" /></>}<text x={sx(46.5)} y={sy(62)} fontSize={10.5} fill="currentColor">band: one standard deviation</text></>}</Plot></div>
        <div className="min-w-0 space-y-3"><Verdict tone={c === 'normal' ? 'ok' : c === 'full' ? 'stop' : 'warn'} title={c === 'normal' ? `${n} copies: normal` : c === 'mid' ? `${n} copies: intermediate` : c === 'reduced' ? `${n} copies: may or may not fall ill` : `${n} copies: full penetrance`}>{c === 'normal' ? '26 or fewer. Stable from parent to child.' : c === 'mid' ? 'No disease expected, but the repeat can grow into the disease range in a child, mostly through the father.' : c === 'reduced' ? '36 to 39. Some stay well to old age. The formula is unsure here, because well people are seldom tested.' : fit ? `Mean onset ${m.toFixed(0)} years, two thirds between ${(m - s).toFixed(0)} and ${(m + s).toFixed(0)}.` : n > 55 ? 'Beyond the data of the formula. More than 55 copies usually mean onset before 20: stiff, slow, seizures.' : 'Just below the range the formula was built on (41 to 56).'}</Verdict>
          {n >= 41 && <><Slider label="Age now" value={age} min={5} max={85} unit=" years" onChange={setAge} /><div className="grid grid-cols-2 gap-2"><Stat label="Signs by this age" value={fit ? `${risk} in 100` : 'no data'} tone={hsl(285)} /><Stat label="Mean onset" value={fit ? `${m.toFixed(0)} years` : 'no data'} /></div></>}
          <svg viewBox="0 0 360 188" className="h-auto w-full" role="img" aria-label={`Disease ranges by gene with a line at ${n} copies`}><title>{`Disease ranges by gene, line at ${n} copies`}</title>{[10, 20, 40, 100, 500].map((v) => <text key={v} x={LOG(v)} y={184} fontSize={10.5} textAnchor="middle" fill="currentColor">{v}</text>)}{POLYQ.map((p, i) => { const on = n >= p.lo && n <= p.hi; return <g key={p.id}><text x={2} y={22 + i * 22} fontSize={11} fontWeight={on ? 700 : 400} fill="currentColor">{p.l}</text><line x1={92} x2={350} y1={18 + i * 22} y2={18 + i * 22} stroke="currentColor" strokeOpacity={0.15} /><rect x={LOG(p.lo)} y={11 + i * 22} width={Math.max(3, LOG(p.hi) - LOG(p.lo))} height={14} rx={4} fill={hsl(285)} fillOpacity={on ? 0.85 : 0.35} /></g>; })}<line x1={LOG(n)} x2={LOG(n)} y1={4} y2={170} stroke="currentColor" strokeWidth={2} /></svg>
          <p className="text-xs text-muted-foreground">If {n} copies sat in another gene: {POLYQ.filter((p) => p.id !== 'hd' && n >= p.lo && n <= p.hi).map((p) => p.l).join(', ') || 'no disease of this list'}.</p></div></div>
    </Frame>
  );
}

/* ───────────── 18. hunt inclusions ───────────── */
type Inc = 'hd' | 'niid' | 'fus' | 'tdpd'; const INC: Record<Inc, { l: string; key: string; make?: (b: Build) => void; st: string[]; names: string[]; why: string }> = {
  hd: { l: 'Huntington disease', key: 'dg-hdinc', make: caudate(0.45, 0.16), st: ['p62', 'polyq', 'he'], names: ['neuron with a nuclear inclusion'], why: 'One small ball in neuron nuclei only, positive for long glutamine chains (1C2).' },
  niid: { l: 'NIID or FXTAS', key: 'niid', st: ['p62', 'gfap', 'he'], names: ['neuron with a nuclear inclusion', 'astrocyte with a nuclear inclusion'], why: 'Balls in neurons and in astrocytes. NOTCH2NLC and FMR1 repeats tell them apart.' },
  fus: { l: 'FTLD, FUS family', key: 'fus-young', st: ['fus', 'p62', 'tdp', 'he'], names: ['granule cell with a worm-like inclusion', 'neuron with an FUS inclusion'], why: 'Curved threads inside nuclei and round clumps beside them, in dentate granule cells.' },
  tdpd: { l: 'FTLD-TDP type D', key: 'dg-tdp-d', make: tdpSlide('d'), st: ['tdp', 'p62', 'he'], names: ['neuron with a lens-shaped nuclear inclusion'], why: 'Lenses across empty nuclei and short threads, TDP-43 positive: think VCP.' },
};
function FindTool() {
  const q = useQuiz<Inc>(3); const [hits, setHits] = useState<{ x: number; y: number }[]>([]); const [msg, setMsg] = useState('Zoom in. Tap three cells that hold an inclusion.'); const R = rng(q.seed * 71 + 9); R(); const ks = Object.keys(INC) as Inc[]; const t = ks[Math.floor(R() * 4)]; const x = INC[t]; const found = hits.length;
  const pick = (h: Hit) => { if (!h.cell) { setMsg('No cell there.'); return; } const good = x.names.includes(h.cell.k.name); if (!good) { setMsg('No inclusion in that cell. Look for a dark ball, thread or lens.'); return; } const c = h.cell; if (hits.some((p) => p.x === c.x && p.y === c.y)) { setMsg('You have that one already.'); return; } setHits((o) => [...o, { x: c.x, y: c.y }]); setMsg(c.k.name.startsWith('astrocyte') ? 'Yes, and this one is an astrocyte: a strong clue.' : found >= 2 ? 'Three found. Now name the disease.' : 'Yes.'); };
  return (
    <Frame id="inclusion-finder" title="Hunt the nuclear inclusion" sub="Tap three cells with an inclusion, try the stains, then name the disease." src={['dg-cgg', 'dg-fxtas', 'dg-fet', 'dg-tdprev']}>
      <div className="grid gap-4 md:grid-cols-2"><div className="min-w-0"><Lens key={q.seed} tissue={x.key} make={x.make} seed={q.seed} stains={x.st} labels={false} start={{ x: 200, y: 130, w: 180 }} onPick={pick} marks={hits.map((p) => ({ ...p, r: 9, hue: 150 }))} title="Unknown tissue" /><p className="mt-1 text-sm" aria-live="polite">{msg} <b>{Math.min(3, found)} of 3.</b></p></div>
        <div className="min-w-0 space-y-3"><Guess q={q} right={t} ask="Which disease?" options={ks.map((k) => ({ v: k, l: INC[k].l }))} />{q.guess && <Verdict tone={q.guess === t ? 'ok' : 'warn'} title={x.l}>{x.why}</Verdict>}<p className="text-sm text-muted-foreground">Ask: neurons only, or glia too? Ball, worm or lens? Are the other nuclei still brown with TDP-43?</p><Next onClick={() => { q.next(); setHits([]); setMsg('Zoom in. Tap three cells that hold an inclusion.'); }}>Next slide</Next></div></div>
    </Frame>
  );
}

/* ───────────── 19. ataxia map ───────────── */
type Part = 'purk' | 'dent' | 'pons' | 'olive' | 'nigra' | 'retina' | 'drg' | 'dors' | 'cst' | 'heart' | 'mcp'; const PARTS: Record<Part, string> = { purk: 'Purkinje cells', dent: 'Dentate nucleus', pons: 'Pons base', olive: 'Inferior olive', nigra: 'Nigra', retina: 'Retina', drg: 'Dorsal root ganglion', dors: 'Dorsal columns, spinocerebellar tract', cst: 'Corticospinal tract', heart: 'Heart', mcp: 'Middle cerebellar peduncle' };
type Atx = 'fa' | 'sca1' | 'sca2' | 'sca3' | 'sca6' | 'sca7' | 'msac' | 'fx'; const ATX: Record<Atx, { l: string; on: Part[]; gene: string; why: string }> = {
  fa: { l: 'Friedreich ataxia', on: ['drg', 'dors', 'cst', 'dent', 'heart'], gene: 'GAA in both FXN copies', why: 'Sensory roots, tracts, dentate and heart. Purkinje cells are kept. Mean onset 13 years.' },
  sca1: { l: 'SCA1', on: ['purk', 'dent', 'pons', 'olive'], gene: 'ATXN1, 45 to 83', why: 'Cerebellum, pons and olive shrink; the nigra is usually spared.' },
  sca2: { l: 'SCA2', on: ['purk', 'pons', 'olive', 'nigra'], gene: 'ATXN2, 33 and more', why: 'Like SCA1, but the nigra is pale and the dentate mostly spared.' },
  sca3: { l: 'SCA3', on: ['dent', 'pons', 'nigra'], gene: 'ATXN3, 52 to 87', why: 'Dentate, pons and nigra. Purkinje cells and olive are fairly well kept.' },
  sca6: { l: 'SCA6', on: ['purk'], gene: 'CACNA1A, 20 to 33', why: 'Purkinje cells, almost nothing else. Late and slow.' },
  sca7: { l: 'SCA7', on: ['purk', 'olive', 'retina'], gene: 'ATXN7, 37 and more', why: 'The retina gives it away.' },
  msac: { l: 'MSA, cerebellar', on: ['purk', 'pons', 'olive', 'mcp', 'nigra'], gene: 'none: glial alpha-synuclein', why: 'Adult, no family history. Alpha-synuclein sickles in oligodendrocytes settle it.' },
  fx: { l: 'FXTAS', on: ['mcp', 'purk'], gene: 'FMR1, 55 to 200 CGG', why: 'Spongy middle peduncle and nuclear inclusions in neurons and astrocytes.' },
};
function AtaxiaFig({ on, title }: { on: Part[]; title: string }) {
  const c = (p: Part, base = 'hsl(30 20% 78%)') => (on.includes(p) ? 'hsl(0 75% 58%)' : base); const ln = 'hsl(20 12% 40%)'; const Tx = ({ x, y, p, a = 'middle' }: { x: number; y: number; p: Part; a?: 'middle' | 'start' | 'end' }) => <text x={x} y={y} fontSize={10.5} textAnchor={a} fontWeight={on.includes(p) ? 700 : 400} fill={p === 'dent' ? 'hsl(20 20% 15%)' : 'currentColor'}>{{ purk: 'Purkinje cells', dent: 'dentate', pons: 'pons', olive: 'olive', nigra: 'nigra', retina: 'retina', drg: 'root ganglion', dors: 'dorsal columns', cst: 'corticospinal', heart: 'heart', mcp: 'middle peduncle' }[p]}</text>;
  return (
    <svg viewBox="0 0 360 300" className="h-auto w-full" role="img" aria-label={title}><title>{title}</title>
      <path d="M96 30C116 18 140 20 150 32L150 60C140 66 110 66 100 58Z" fill="hsl(40 35% 88%)" stroke={ln} /><path d="M104 44C116 38 130 40 142 48" fill="none" stroke={c('nigra', 'hsl(20 30% 28%)')} strokeWidth={6} strokeLinecap="round" /><Tx x={92} y={44} p="nigra" a="end" />
      <path d="M100 62C84 80 84 110 104 124L150 120L150 62Z" fill={c('pons', 'hsl(40 35% 88%)')} stroke={ln} /><Tx x={80} y={96} p="pons" a="end" />
      <path d="M108 126L150 122L146 176L116 176Z" fill="hsl(40 35% 88%)" stroke={ln} /><ellipse cx={120} cy={146} rx={8} ry={13} fill={c('olive')} stroke={ln} /><Tx x={102} y={150} p="olive" a="end" />
      <path d="M150 74C170 76 184 84 196 96L190 112C176 104 164 102 150 102Z" fill={c('mcp', 'hsl(40 35% 88%)')} stroke={ln} /><Tx x={196} y={62} p="mcp" />
      <path d="M192 94C214 66 272 62 300 92C318 118 304 158 262 164C222 168 192 140 192 94Z" fill="hsl(40 35% 88%)" stroke={ln} /><path d="M198 94C218 72 268 70 292 96C308 118 296 150 260 156C226 158 200 136 198 94Z" fill="none" stroke={c('purk', 'hsl(285 25% 55%)')} strokeWidth={6} strokeDasharray={on.includes('purk') ? '3 7' : '6 2'} /><Tx x={262} y={180} p="purk" />
      <path d="M222 112C232 102 252 102 260 112C254 124 232 126 222 112Z" fill={c('dent')} stroke={ln} /><Tx x={242} y={140} p="dent" />
      <circle cx={320} cy={32} r={17} fill="hsl(200 30% 92%)" stroke={ln} /><path d="M328 18C338 26 338 40 328 47" fill="none" stroke={c('retina', 'hsl(30 40% 55%)')} strokeWidth={5} /><Tx x={320} y={62} p="retina" />
      <g transform="translate(0 6)"><ellipse cx={120} cy={238} rx={62} ry={44} fill="hsl(40 35% 90%)" stroke={ln} /><path d="M120 236C104 218 92 212 86 206C96 236 90 254 84 266C104 262 112 250 120 246C128 250 136 262 156 266C150 254 144 236 154 206C148 212 136 218 120 236Z" fill="hsl(20 14% 66%)" stroke={ln} /><path d="M112 198C118 194 122 194 128 198L121 230L119 230Z" fill={c('dors', 'hsl(40 35% 90%)')} stroke={ln} />{[1, -1].map((s) => <g key={s}><path d={`M${120 + s * 52} 216C${120 + s * 60} 224 ${120 + s * 60} 236 ${120 + s * 57} 246L${120 + s * 52} 240Z`} fill={c('dors', 'hsl(40 35% 90%)')} stroke={ln} /><ellipse cx={120 + s * 45} cy={230} rx={6.5} ry={10} fill={c('cst', 'hsl(40 35% 90%)')} stroke={ln} /></g>)}<path d="M152 202C170 190 184 190 196 196" fill="none" stroke={ln} strokeWidth={3} /><ellipse cx={204} cy={199} rx={13} ry={9} fill={c('drg')} stroke={ln} /><Tx x={222} y={203} p="drg" a="start" /><Tx x={186} y={232} p="cst" a="start" /><text x={186} y={248} fontSize={10.5} fontWeight={on.includes('dors') ? 700 : 400} fill="currentColor">dorsal columns, spinocerebellar</text><text x={120} y={292} fontSize={10.5} textAnchor="middle" fill="currentColor">spinal cord</text></g>
      <path d="M318 282C300 268 302 256 311 256C315 256 318 259 318 262C318 259 321 256 325 256C334 256 336 268 318 282Z" fill={c('heart')} stroke={ln} /><Tx x={296} y={274} p="heart" a="end" /></svg>
  );
}
function AtaxiaTool() {
  const [k, setK] = useState<Atx>('fa'); const [quiz, setQuiz] = useState(false); const q = useQuiz<Atx>(2); const R = rng(q.seed * 83 + 5); R(); const ks = Object.keys(ATX) as Atx[]; const t = ks[Math.floor(R() * ks.length)]; const now = quiz ? t : k; const x = ATX[now]; const opts = useMemo(() => { const r = rng(q.seed * 7 + 2); const o = [t]; while (o.length < 4) { const v = ks[Math.floor(r() * ks.length)]; if (!o.includes(v)) o.push(v); } return o.sort(); }, [q.seed, t]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Frame id="ataxia-map" title="Every ataxia has its map" sub="Red: where neurons or tracts are lost. Choose a disease, or read an unknown map." src={['dg-sca', 'dg-fa', 'dg-fxtas', 'dg-msa']}>
      <div className="mb-3"><Toggle label="Quiz: hide the name" on={quiz} onChange={setQuiz} /></div>
      <div className="grid gap-4 md:grid-cols-2"><AtaxiaFig on={x.on} title={quiz && !q.guess ? 'Unknown ataxia' : `Lost in ${x.l}`} /><div className="min-w-0 space-y-3">{quiz ? <><Guess q={q} right={t} ask="Which disease?" options={opts.map((v) => ({ v, l: ATX[v].l }))} /><Next onClick={q.next}>Next map</Next></> : <div className="flex flex-wrap gap-1.5">{ks.map((v) => <Chip key={v} on={k === v} onClick={() => setK(v)}>{ATX[v].l}</Chip>)}</div>}
        {(!quiz || q.guess) && <Verdict tone={quiz && q.guess !== t ? 'warn' : 'info'} title={x.l}>{x.why}</Verdict>}<Rows rows={[['Lost', x.on.map((p) => PARTS[p].toLowerCase()).join(', ')], ...(!quiz || q.guess ? [['Gene and copies', x.gene] as [string, string]] : [])]} /></div></div>
    </Frame>
  );
}

export const TOOLS_DG: Record<string, () => ReactElement> = {
  'abc-staging': () => <AbcTool />,
  'plaque-types': () => <PlaqueTool />,
  'spread-walker': () => <SpreadTool />,
  'aging-brain': () => <AgingTool />,
  'lewy-or-gci': () => <CellTool />,
  'lewy-stager': () => <LewyTool />,
  'nigra-fade': () => <NigraTool />,
  'astro-shapes': () => <AstroTool />,
  'tau-id': () => <TauTool />,
  'isoform-gel': () => <GelTool />,
  'psp-criteria': () => <PspTool />,
  'tdp-types': () => <TdpTool />,
  'nucleus-to-cytoplasm': () => <LeaveTool />,
  'motor-neuron-count': () => <HornTool />,
  'ftld-split': () => <SplitTool />,
  'vonsattel': () => <VonTool />,
  'cag-age': () => <CagTool />,
  'inclusion-finder': () => <FindTool />,
  'ataxia-map': () => <AtaxiaTool />,
};
