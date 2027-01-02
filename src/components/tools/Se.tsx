/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Check, Pause, Play, RotateCcw, Shuffle, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { Crowd } from '@/components/care/Crowd';
import { Scope } from '@/components/micro/Scope';
import { Slide } from '@/components/micro/Slide';
import { TISSUES, field } from '@/micro';
import type { View } from '@/micro/tissue';
import { STAINS } from '@/micro/stains';
import { LINES, makeAcini, makeGranules, makePit } from '@/micro/recipes/se';
import { pathOf } from '@/lib/plot';
import { rng } from '@/lib/skin';
import { useClock } from '@/lib/useClock';
import { clamp, cn } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import { BRANCH, CAUSES, EXPECT, GH_DATA, LINEUP, NEED, PAN_FREE, TRIAL, alive, childCourse, cranioVolume, flagCase, granulation, mriDates, pct, proliferative, spherePct, stalk, tier, type Branch, type Flag, type Line, type Tier } from '@/lib/clinical/se';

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
const Rows = ({ rows }: { rows: [string, ReactNode][] }) => <dl className="space-y-1 text-sm">{rows.map(([a, b]) => <div key={a} className="flex justify-between gap-3 border-b border-dashed pb-1"><dt className="shrink-0 text-muted-foreground">{a}</dt><dd className="min-w-0 text-right font-medium">{b}</dd></div>)}</dl>;
const Note = ({ children }: { children: ReactNode }) => <p className="text-xs text-muted-foreground">{children}</p>;
/** props that make an SVG group work like a button */
const press = (label: string, on: boolean, act: () => void) => ({ role: 'button', tabIndex: 0, 'aria-label': label, 'aria-pressed': on, onClick: act, onKeyDown: (e: { key: string; preventDefault: () => void }) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } }, className: 'cursor-pointer' });
const MID: View = { x: 170, y: 127, w: 380 }; const HIGH: View = { x: 270, y: 200, w: 180 }; const LOW: View = { x: 0, y: 0, w: 720 };

/* ───────────── 1a. the net ───────────── */
type Net = 'normal' | 'hyper' | 'tumor';
const NET: Record<Net, { l: string; why: string; line: string }> = {
  normal: { l: 'Normal gland', why: 'Small nests, each in a closed ring, pink, purple and pale cells side by side.', line: 'Adenohypophysis without tumor.' },
  hyper: { l: 'Hyperplasia', why: 'The nests are large and hold mostly one cell type, but the rings are still closed.', line: 'Hyperplasia. Look for GHRH or CRH from a tumor elsewhere, or a failing target gland.' },
  tumor: { l: 'Tumor', why: 'One cell type, and only scraps of the net remain. Reticulin follows vessels alone.', line: 'Pituitary neuroendocrine tumor (adenoma). Next: PIT1, TPIT and SF1.' },
};
function NetTool() {
  const [mode, setMode] = useState<'see' | 'quiz'>('see'); const [g, setG] = useState(0); const q = useQuiz<Net>(2); const quiz = mode === 'quiz';
  const R = rng(q.seed * 41 + 7); const truth: Net = (['normal', 'hyper', 'tumor'] as Net[])[Math.floor(R() * 3)]; const wob = R();
  const size = quiz ? (truth === 'normal' ? 46 + wob * 10 : truth === 'hyper' ? 96 + wob * 26 : 88) : 50 + 62 * Math.min(1, g / 50); const mono = quiz ? (truth === 'normal' ? 0 : 0.85) : 0.85 * Math.min(1, g / 50); const broken = quiz ? (truth === 'tumor' ? 0.8 + wob * 0.18 : 0) : Math.max(0, (g - 50) / 50);
  const make = useMemo(() => makeAcini(size, mono, broken), [size, mono, broken]); const now: Net = g < 20 ? 'normal' : g <= 60 ? 'hyper' : 'tumor'; const key = quiz ? `se-net-q${q.seed}` : `se-net-${g}`; const [st, setSt] = useState('retic'); const t = quiz ? truth : now; const open = !quiz || !!q.guess;
  const ring = Array.from({ length: 24 }, (_, i) => i); const rr = 20 + 26 * ((size - 46) / 76);
  return (
    <Frame id="reticulin-break" title="Break the net" sub="Push the slider from a normal gland to a tumor and watch the black rings. Then read fresh slides. Generated teaching model." src={['se-who22']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'see', l: 'Watch it happen' }, { v: 'quiz', l: 'Read the net' }]} onChange={(v) => { setMode(v); setSt(v === 'quiz' ? 'he' : 'retic'); }} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Scope tissue={key} make={make} seed={quiz ? q.seed + 3 : 4} stains={['he', 'retic']} stain={st} onStain={setSt} labels={open} title={open ? NET[t].l : 'Unknown sellar tissue'} /></div>
        <div className="min-w-0 space-y-3">
          {!quiz && <><Slider label="Growth of one cell type" value={g} min={0} max={100} step={10} onChange={setG} hint="0 to 50: nests swell. 50 to 100: rings break." /><div className="flex flex-wrap gap-1.5">{([['Normal', 0], ['Hyperplasia', 50], ['Tumor', 100]] as [string, number][]).map(([l, v]) => <Chip key={l} on={g === v} onClick={() => setG(v)}>{l}</Chip>)}</div></>}
          {quiz && <Guess q={q} ask="What is this tissue?" options={(Object.keys(NET) as Net[]).map((v) => ({ v, l: NET[v].l }))} right={truth} />}
          {open && <>
            <svg viewBox="0 0 320 112" className="h-auto w-full max-w-sm" role="img" aria-label="One nest and its reticulin ring"><title>One nest and its reticulin ring</title>
              {ring.map((i) => { const a = (i / 24) * Math.PI * 2, b = ((i + 1.1) / 24) * Math.PI * 2; if (((i * 7) % 24) / 24 < broken) return null; return <path key={i} d={`M${(60 + Math.cos(a) * rr).toFixed(1)} ${(54 + Math.sin(a) * rr).toFixed(1)}L${(60 + Math.cos(b) * rr).toFixed(1)} ${(54 + Math.sin(b) * rr).toFixed(1)}`} stroke="currentColor" strokeWidth={3} strokeLinecap="round" />; })}
              {ring.slice(0, 19).map((i) => { const r = (rr - 8) * Math.sqrt((i + 0.5) / 19), a = i * 2.4; const one = ((i * 5) % 19) / 19 < mono; return <circle key={i} cx={60 + Math.cos(a) * r} cy={54 + Math.sin(a) * r} r={4} fill={one ? hsl(350, 70, 58) : hsl([350, 265, 30][i % 3], 60, 62)} />; })}
              <g fontSize={11} fill="currentColor"><text x={128} y={30}>{`Nest: about ${Math.round(size)} µm wide`}</text><text x={128} y={54}>{`Ring still whole: ${Math.round((1 - broken) * 100)}%`}</text><text x={128} y={78}>{mono < 0.3 ? 'Cells: mixed' : 'Cells: mostly one kind'}</text></g>
            </svg>
            <Verdict tone={quiz ? (q.guess === truth ? 'ok' : 'stop') : t === 'tumor' ? 'stop' : t === 'hyper' ? 'warn' : 'info'} title={NET[t].l}>{NET[t].why}</Verdict><p className="text-sm"><span className="font-semibold">Report line:</span> {NET[t].line}</p></>}
          {quiz && !q.guess && <Note>H&amp;E first: is it one cell type? Then switch to reticulin.</Note>}
          {quiz && q.guess && <Next onClick={() => { q.next(); setSt('he'); }} />}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1b. the lineage tree ───────────── */
const TY: Record<Line, { l: string; k: string; hue: number; he: string; why: string; line: string }> = {
  dgsom: { l: 'GH, densely granulated', k: 'se-gh-dense', hue: 350, he: 'pink granular cells', why: 'PIT1, strong GH, no prolactin, and keratin as a soft band.', line: 'Densely granulated somatotroph tumor. More likely to answer to a somatostatin analog.' },
  sgsom: { l: 'GH, sparsely granulated', k: 'pitnet-gh-sparse', hue: 330, he: 'pale cells, dented nuclei', why: 'PIT1 with weak GH and a keratin ball by the nucleus.', line: 'Sparsely granulated somatotroph tumor. Larger, in younger patients, harder to control.' },
  mammo: { l: 'GH and prolactin', k: 'se-mammo', hue: 10, he: 'pink granular cells', why: 'One cell type with strong GH and some prolactin.', line: 'Mammosomatotroph tumor. Follow both hormones.' },
  lacto: { l: 'Lactotroph', k: 'se-lacto', hue: 30, he: 'pale even sheets', why: 'PIT1 and prolactin as a dot by the nucleus, without GH.', line: 'Sparsely granulated lactotroph tumor.' },
  thyro: { l: 'Thyrotroph', k: 'se-thyro', hue: 55, he: 'spindle cells in scar', why: 'PIT1 and GATA3 together, no GH, no prolactin.', line: 'Thyrotroph tumor. Confirm with TSH.' },
  immature: { l: 'Immature PIT1', k: 'se-immature', hue: 300, he: 'large nuclei, big nucleoli', why: 'PIT1 everywhere, hormones only in scattered cells.', line: 'Immature PIT1-lineage tumor. Large and invasive at the start: flag it.' },
  cortico: { l: 'Corticotroph, dense', k: 'se-cortico', hue: 265, he: 'purple granular cells', why: 'TPIT, strong ACTH, strong keratin.', line: 'Densely granulated corticotroph tumor.' },
  'cortico-sparse': { l: 'Corticotroph, sparse', k: 'se-cortico-sparse', hue: 245, he: 'pale cells', why: 'TPIT with little ACTH. Hormone stains alone would miss it.', line: 'Sparsely granulated corticotroph tumor. If silent: higher risk of return.' },
  crooke: { l: 'Crooke cell', k: 'crooke', hue: 225, he: 'glassy pink rings', why: 'TPIT with thick keratin rings in more than half of the cells.', line: 'Crooke cell tumor. About 56% of published cases came back: flag it.' },
  gonado: { l: 'Gonadotroph', k: 'pitnet', hue: 150, he: 'long cells on vessels', why: 'SF1 and GATA3, patchy FSH.', line: 'Gonadotroph tumor. The most common nonfunctioning type.' },
  null: { l: 'Null cell', k: 'se-null', hue: 210, he: 'plain sheets', why: 'No hormone, and PIT1, TPIT and SF1 are all negative.', line: 'Null cell tumor. Rule out paraganglioma and metastasis of another neuroendocrine tumor.' },
};
const ROOTS: { b: Branch; l: string; hue: number }[] = [{ b: 'pit1', l: 'PIT1', hue: 345 }, { b: 'tpit', l: 'TPIT', hue: 250 }, { b: 'sf1', l: 'SF1', hue: 150 }, { b: 'none', l: 'none', hue: 210 }];
const DYES = ['pit1', 'tpit', 'sf1', 'gata3', 'gh', 'prl', 'acth', 'fsh', 'cam52'];
const leafY = (i: number) => 24 + i * 28 + (i >= 6 ? 8 : 0) + (i >= 9 ? 8 : 0) + (i >= 10 ? 8 : 0);
function TreeTool() {
  const [mode, setMode] = useState<'see' | 'quiz'>('quiz'); const [pick, setPick] = useState<Line>('lacto'); const q = useQuiz<Line>(5); const quiz = mode === 'quiz'; const [dyes, setDyes] = useState<string[]>([]); const [st, setSt] = useState('he'); const [help, setHelp] = useState(true); const [used, setUsed] = useState(0);
  const truth = quiz ? LINEUP[Math.floor(rng(q.seed * 71 + 11)() * LINEUP.length)] : pick; const t = TY[truth]; const done = !quiz || !!q.guess; const list = quiz ? dyes : NEED[truth]; const live = alive(truth, list);
  const order = (d: string) => { if (!dyes.includes(d)) { setDyes([...dyes, d]); setUsed(used + 1); } setSt(d); }; const by = (b: Branch) => LINEUP.map((l, i) => ({ l, i })).filter((x) => BRANCH[x.l] === b);
  const choose = (l: Line) => { if (!quiz) { setPick(l); setSt('he'); } else q.answer(l, truth); }; const lit = (l: Line) => (quiz && !done ? !help || live.includes(l) : l === truth);
  return (
    <Frame id="lineage-tree" title="Place the tumor on the tree" sub="Order stains, watch branches fall away, then tap a name on the tree. Every slide is generated: a model of the look." src={['se-who22', 'se-carc', 'se-nf']}>
      <div className="grid gap-2 sm:grid-cols-2"><Segmented label="Mode" value={mode} options={[{ v: 'quiz', l: 'Work it out' }, { v: 'see', l: 'Browse the tree' }]} onChange={(v) => { setMode(v); setSt('he'); }} />{quiz && <div className="self-end"><Toggle label="Fade what no longer fits" on={help} onChange={setHelp} /></div>}</div>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Scope key={`${truth}-${q.seed}-${mode}`} tissue={t.k} seed={quiz ? q.seed + 2 : 3} start={MID} stains={['he', ...list]} stain={st} onStain={setSt} labels={done} title={done ? t.l : 'Unknown pituitary tumor'} />
          {quiz && !done && <div className="mt-2"><div className="mb-1 text-sm font-medium">Order a stain ({dyes.length} used)</div><div className="flex flex-wrap gap-1.5">{DYES.map((d) => <Chip key={d} on={dyes.includes(d)} onClick={() => order(d)}>{STAINS[d].name}</Chip>)}</div></div>}
          {!done && list.length > 0 && <div className="mt-3"><Rows rows={list.map((d) => [STAINS[d].name, EXPECT[truth][d] === '-' ? 'negative' : EXPECT[truth][d] === '+' ? 'every nucleus' : EXPECT[truth][d]])} /></div>}
        </div>
        <div className="min-w-0 space-y-3">
          <svg viewBox="0 0 360 352" className="h-auto w-full" role="group" aria-label="Lineage tree of pituitary tumors"><title>Lineage tree of pituitary tumors</title>
            <text x={30} y={180} fontSize={11} textAnchor="middle" fill="currentColor">tumor</text>
            {ROOTS.map((r) => { const ks = by(r.b); const y = (leafY(ks[0].i) + leafY(ks[ks.length - 1].i)) / 2; const on = ks.some((k) => lit(k.l)); return <g key={r.b} opacity={on ? 1 : 0.22}><path d={`M50 176C76 176 66 ${y} 88 ${y}`} fill="none" stroke={hsl(r.hue)} strokeWidth={4} /><rect x={86} y={y - 12} width={48} height={24} rx={8} fill={hsl(r.hue, 60, 38)} /><text x={110} y={y + 4} fontSize={11.5} fontWeight={700} textAnchor="middle" fill="hsl(0 0% 100%)">{r.l}</text>
              {ks.map((k) => <path key={k.l} d={`M134 ${y}C158 ${y} 150 ${leafY(k.i)} 172 ${leafY(k.i)}`} fill="none" stroke={hsl(r.hue)} strokeWidth={2} strokeOpacity={lit(k.l) ? 0.9 : 0.25} />)}</g>; })}
            {LINEUP.map((l, i) => { const on = lit(l); const good = quiz && done && l === truth; const bad = quiz && done && l === q.guess && l !== truth; return <g key={l} {...press(`Choose ${TY[l].l}`, done && l === truth, () => choose(l))} opacity={on || bad ? 1 : 0.3}><rect x={172} y={leafY(i) - 12} width={184} height={24} rx={8} className="fill-muted" stroke={good ? hsl(150) : bad ? hsl(0) : hsl(TY[l].hue)} strokeWidth={good || bad ? 3.5 : 1.4} /><text x={184} y={leafY(i) + 4} fontSize={11.5} fill="currentColor">{TY[l].l}</text>{(good || bad) && <text x={346} y={leafY(i) + 4} fontSize={11} fontWeight={700} textAnchor="end" fill="currentColor">{good ? 'right' : 'no'}</text>}</g>; })}
          </svg>
          {quiz && <div className="flex justify-between text-xs text-muted-foreground" aria-live="polite"><span>{q.ok} of {q.n} right</span><span>{done ? '' : `${live.length} ${live.length === 1 ? 'type fits' : 'types fit'} so far`}</span></div>}
          {done && <><Verdict tone={!quiz ? 'info' : q.guess === truth ? 'ok' : 'stop'} title={t.l}>{`H&E: ${t.he}. ${t.why}`}</Verdict><p className="text-sm"><span className="font-semibold">Report line:</span> {t.line}</p>
            {quiz && <Note>{`You used ${dyes.length} ${dyes.length === 1 ? 'stain' : 'stains'}. The shortest safe route: ${NEED[truth].map((d) => STAINS[d].name).join(', ')}.`}</Note>}
            {quiz ? <Next onClick={() => { q.next(); setDyes([]); setSt('he'); }}>Next tumor</Next> : <Rows rows={DYES.filter((d) => EXPECT[truth][d] !== '-').map((d) => [STAINS[d].name, EXPECT[truth][d] === '+' ? 'every nucleus' : EXPECT[truth][d]])} />}</>}
          {quiz && !done && dyes.length === 0 && <Note>Start with the three nuclear factors. Hormones first is how 80 of 113 tumors ended up &quot;null&quot; in one series, 71 of them wrongly.</Note>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1c. dots or a band ───────────── */
function GranuleTool() {
  const [mode, setMode] = useState<'see' | 'quiz'>('see'); const [p, setP] = useState(90); const [seed, setSeed] = useState(1); const [guess, setGuess] = useState(50); const [open, setOpen] = useState(false); const [st, setSt] = useState('cam52'); const quiz = mode === 'quiz';
  const truth = quiz ? 5 + Math.round(rng(seed * 37 + 3)() * 90) : p; const make = useMemo(() => makeGranules(truth / 100), [truth]); const key = `se-gran-${truth}`; const sd = quiz ? seed + 11 : 2; const real = useMemo(() => { const c = field(key, sd, make).cells.filter((x) => x.k.name.includes('somatotroph')); return c.length ? Math.round((100 * c.filter((x) => x.k.name.startsWith('sparsely')).length) / c.length) : 0; }, [key, sd, make]);
  const show = !quiz || open; const type = granulation(real); const off = Math.abs(guess - real); const bars: [string, readonly number[], readonly number[]][] = [['IGF-1 normal after surgery', GH_DATA.sparse.surgery, GH_DATA.dense.surgery], ['IGF-1 normal on a somatostatin analog', GH_DATA.sparse.drug, GH_DATA.dense.drug], ['Macroadenoma', GH_DATA.sparse.macro, GH_DATA.dense.macro]];
  return (
    <Frame id="granule-read" title="Dots or a band: what keratin predicts" sub="A tumor that makes growth hormone, stained for keratin (CAM5.2). Estimate how many cells carry a fibrous body. Generated slides." src={['se-gh', 'se-who22']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'see', l: 'Set the share' }, { v: 'quiz', l: 'Estimate it' }]} onChange={(v) => { setMode(v); setOpen(false); }} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Scope tissue={key} make={make} seed={sd} start={HIGH} stains={['cam52', 'he', 'gh']} stain={st} onStain={setSt} labels={false} title="Growth hormone tumor" />
          <svg viewBox="0 0 360 110" className="mt-3 h-auto w-full" role="img" aria-label="A sparsely and a densely granulated cell side by side"><title>A sparsely and a densely granulated cell side by side</title>
            <circle cx={70} cy={54} r={44} fill={hsl(330, 45, 88)} /><path d="M52 34C72 22 88 40 78 50C72 57 78 64 74 72C66 86 38 76 40 54C41 44 45 38 52 34Z" fill={hsl(260, 38, 46)} /><circle cx={90} cy={60} r={12} fill={hsl(25, 65, 36)} />
            <circle cx={220} cy={54} r={44} fill={hsl(350, 62, 78)} /><circle cx={220} cy={54} r={27} fill="none" stroke={hsl(25, 50, 48)} strokeWidth={8} strokeOpacity={0.75} /><circle cx={220} cy={54} r={21} fill={hsl(260, 38, 46)} />
            <g fontSize={11} fill="currentColor"><text x={118} y={30}>ball of</text><text x={118} y={43}>keratin</text><text x={268} y={30}>band round</text><text x={268} y={43}>the nucleus</text><text x={118} y={84} fontWeight={700}>sparse</text><text x={268} y={84} fontWeight={700}>dense</text></g>
          </svg></div>
        <div className="min-w-0 space-y-3">
          {!quiz ? <Slider label="Cells with a fibrous body" value={p} min={0} max={100} step={5} unit="%" onChange={setP} /> : <><Slider label="Your estimate" value={guess} min={0} max={100} unit="%" onChange={(v) => !open && setGuess(v)} /><div className="flex flex-wrap gap-2">{!open ? <Button onClick={() => setOpen(true)}>Count them</Button> : <Next onClick={() => { setSeed(seed + 1); setOpen(false); setSt('cam52'); }} />}</div></>}
          {show && <><Verdict tone={quiz ? (off <= 10 ? 'ok' : off <= 20 ? 'warn' : 'stop') : type === 'sparse' ? 'warn' : 'info'} title={type === 'sparse' ? 'Sparsely granulated' : 'Densely granulated or mixed'}>{`${real}% of the cells on this slide hold a ball.${quiz ? ` You said ${guess}%, ${off} points off.` : ''} The line is drawn at more than 70%.`}</Verdict>
            <div className="space-y-2" aria-live="polite">{bars.map(([l, s, d]) => <div key={l}><div className="text-sm font-medium">{l}</div>{([['sparse', s, 330], ['dense', d, 200]] as [string, readonly number[], number][]).map(([n, v, h]) => <div key={n} className={cn('flex items-center gap-2 text-xs', (type === 'sparse') === (n === 'sparse') ? 'font-semibold' : 'opacity-60')}><span className="w-12 shrink-0">{n}</span><span className="h-3.5 flex-1 overflow-hidden rounded bg-muted"><span className="block h-full rounded" style={{ width: `${pct(v)}%`, background: hsl(h) }} /></span><span className="w-20 shrink-0 text-right tabular-nums">{`${v[0]} of ${v[1]}`}</span></div>)}</div>)}</div>
            <Note>One surgeon&apos;s cohort of 101 patients with acromegaly. Mean age {GH_DATA.sparse.age} against {GH_DATA.dense.age} years, mean volume 2.4 against 0.7 mL for sparse against dense. Tumors that did not answer to the analog did answer once a GH receptor blocker was used.</Note></>}
          {quiz && !open && <Note>Count ten cells in three places, then move the slider.</Note>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1d. which tumor to watch ───────────── */
const TIER: Record<Tier, { l: string; say: string }> = { '1a': { l: 'not invasive, not proliferative', say: 'The quiet corner. Ordinary follow-up.' }, '1b': { l: 'not invasive, proliferative', say: 'Divides, but stays in place. Closer follow-up.' }, '2a': { l: 'invasive, not proliferative', say: 'Hard to remove completely. Look for what is left on the next scan.' }, '2b': { l: 'invasive and proliferative', say: 'The risky corner: about 25 times more likely than 1a to keep disease and 12 times more likely to progress over 8 years.' }, '3': { l: 'metastatic', say: 'Spread in the CSF or to other organs. The name is now metastatic PitNET.' } };
function Sella({ size, invasion, spread }: { size: number; invasion: boolean; spread: boolean }) {
  const r = clamp(9 + size * 1.1, 12, 54); const top = 122 - r * 1.5;
  return (
    <svg viewBox="0 0 360 190" className="h-auto w-full" role="img" aria-label={`Front view of a ${size} mm tumor${invasion ? ' that invades the cavernous sinus' : ''}`}><title>{`Front view of a ${size} mm tumor${invasion ? ' that invades the cavernous sinus' : ''}`}</title>
      <path d="M10 186V150C60 148 88 146 112 140C130 156 230 156 248 140C272 146 300 148 350 150V186Z" className="fill-muted" stroke="currentColor" strokeOpacity={0.5} />
      <rect x={66} y={74} width={50} height={70} rx={14} fill={hsl(220, 55, 60)} fillOpacity={0.35} /><rect x={244} y={74} width={50} height={70} rx={14} fill={hsl(220, 55, 60)} fillOpacity={0.35} />
      <path d="M130 52C150 40 210 40 230 52L226 60C206 50 154 50 134 60Z" fill={hsl(45, 70, 62)} /><rect x={176} y={56} width={8} height={56} fill={hsl(20, 50, 55)} />
      <ellipse cx={180} cy={122} rx={58} ry={24} fill={hsl(20, 55, 68)} /><path d={`M${180 - r} 126C${176 - r} ${112 - r * 0.4} ${168 - r * 0.5} ${top} 180 ${top}C${192 + r * 0.5} ${top} ${184 + r} ${112 - r * 0.4} ${180 + r} 126C${180 + r} 148 ${180 - r} 148 ${180 - r} 126Z`} fill={hsl(345, 60, 50)} fillOpacity={0.85} />
      {invasion && <path d="M196 104C228 84 270 78 288 96C298 116 280 138 246 138C222 138 198 132 196 104Z" fill={hsl(345, 60, 50)} fillOpacity={0.85} />}
      {[[92, 92], [92, 126], [268, 92], [268, 126]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={8} fill={hsl(0, 75, 52)} stroke="currentColor" />)}{spread && [[30, 40], [330, 30], [40, 120]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={8} fill={hsl(345, 60, 50)} stroke="currentColor" />)}
      <g fontSize={11} fill="currentColor"><text x={236} y={46}>optic chiasm</text><text x={8} y={88} >carotid</text><text x={8} y={101}>artery</text><text x={180} y={178} textAnchor="middle">sphenoid sinus</text>{spread && <text x={46} y={24}>deposits</text>}</g>
    </svg>
  );
}
function FlagTool() {
  const [mode, setMode] = useState<'case' | 'build'>('case'); const q = useQuiz<Tier>(3); const [b, setB] = useState<Flag & { size: number }>({ invasion: true, ki67: 6, mitoses: 3, p53: false, spread: false, size: 28 }); const [fast, setFast] = useState(false); const [fail, setFail] = useState(false);
  const made = useMemo(() => flagCase(q.seed), [q.seed]); const f = mode === 'case' ? made : b; const t = tier(f); const open = mode === 'build' || !!q.guess; const make = useMemo(() => makePit(LINES.LACTO, 'sheet', { ki: f.ki67 / 100, mitoses: f.mitoses }), [f.ki67, f.mitoses]); const key = `se-flag-${f.ki67}-${f.mitoses}`; const agg = f.spread || fail || (f.invasion && fast);
  const marks: [string, string, boolean][] = [['Ki-67', `${f.ki67}% (cut: 3%)`, f.ki67 >= 3], ['Mitoses', `${f.mitoses} per 10 fields (cut: more than 2)`, f.mitoses > 2], ['p53', f.p53 ? 'positive' : 'negative', f.p53]];
  return (
    <Frame id="aggressive-flag" title="Which tumor needs watching?" sub="Cross invasion with proliferation, as the five-tier system does. WHO 2022 gives no grade by Ki-67, so always name the system. Generated cases." src={['se-tier', 'se-prolif', 'se-ese', 'se-pan', 'se-who22']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'case', l: 'Grade a case' }, { v: 'build', l: 'Build one' }]} onChange={setMode} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3"><Sella size={f.size} invasion={f.invasion} spread={f.spread} /><Scope key={`${mode}-${q.seed}`} tissue={key} make={make} seed={q.seed} start={MID} stains={['ki67', 'he']} labels={false} title={`Hot spot of a ${f.size} mm pituitary tumor`} /></div>
        <div className="min-w-0 space-y-3">
          {mode === 'build' && <><Slider label="Size" value={b.size} min={5} max={50} unit=" mm" onChange={(v) => setB({ ...b, size: v })} /><Slider label="Ki-67" value={b.ki67} min={0} max={20} unit="%" onChange={(v) => setB({ ...b, ki67: v })} /><Slider label="Mitoses per 10 high-power fields" value={b.mitoses} min={0} max={12} onChange={(v) => setB({ ...b, mitoses: v })} /><div className="grid gap-2 sm:grid-cols-2"><Toggle label="Cavernous sinus invaded" on={b.invasion} onChange={(v) => setB({ ...b, invasion: v })} /><Toggle label="p53 positive" on={b.p53} onChange={(v) => setB({ ...b, p53: v })} /><Toggle label="Metastasis" on={b.spread} onChange={(v) => setB({ ...b, spread: v })} /></div></>}
          {mode === 'case' && <><Rows rows={marks.map(([l, v]) => [l, v])} /><Guess q={q} ask="Five-tier grade?" options={(['1a', '1b', '2a', '2b'] as Tier[]).map((v) => ({ v, l: v }))} right={t} /></>}
          {open && <>
            <svg viewBox="0 0 320 128" className="h-auto w-full max-w-md" role="img" aria-label={`Five-tier grid, grade ${t}`}><title>{`Five-tier grid, grade ${t}`}</title>
              {(['1a', '1b', '2a', '2b'] as Tier[]).map((v, i) => { const x = 88 + (i % 2) * 76, y = 24 + Math.floor(i / 2) * 46; return <g key={v}><rect x={x} y={y} width={70} height={40} rx={8} fill={hsl([150, 45, 30, 0][i], 60, 45)} fillOpacity={v === t ? 0.9 : 0.22} stroke="currentColor" strokeWidth={v === t ? 3 : 0.5} /><text x={x + 35} y={y + 26} fontSize={16} fontWeight={700} textAnchor="middle" fill={v === t ? 'hsl(0 0% 100%)' : 'currentColor'}>{v}</text></g>; })}
              <rect x={246} y={24} width={64} height={86} rx={8} fill={hsl(320, 60, 42)} fillOpacity={t === '3' ? 0.9 : 0.22} stroke="currentColor" strokeWidth={t === '3' ? 3 : 0.5} /><text x={278} y={72} fontSize={16} fontWeight={700} textAnchor="middle" fill={t === '3' ? 'hsl(0 0% 100%)' : 'currentColor'}>3</text>
              <g fontSize={11} fill="currentColor"><text x={123} y={16} textAnchor="middle">quiet</text><text x={199} y={16} textAnchor="middle">proliferative</text><text x={278} y={16} textAnchor="middle">spread</text><text x={80} y={48} textAnchor="end">inside</text><text x={80} y={94} textAnchor="end">invasive</text></g>
            </svg>
            <Verdict tone={mode === 'case' ? (q.guess === t ? 'ok' : 'stop') : t === '2b' || t === '3' ? 'stop' : t === '1a' ? 'ok' : 'warn'} title={`Grade ${t}: ${TIER[t].l}`}>{`${marks.filter((m) => m[2]).length} of 3 proliferation marks are met (${proliferative(f) ? 'enough' : 'two are needed'}). ${TIER[t].say}`}</Verdict></>}
          {mode === 'case' && q.guess && <Next onClick={q.next}>Next case</Next>}
          {mode === 'build' && <div className="space-y-2 rounded-xl border p-3"><div className="text-sm font-medium">Is it &quot;aggressive&quot; by the 2025 European guideline?</div><Toggle label="Grew unusually fast, within 6 months" on={fast} onChange={setFast} /><Toggle label="Grows despite the best standard treatment" on={fail} onChange={setFail} /><Verdict tone={agg ? 'stop' : 'info'} title={f.spread ? 'Metastatic: beyond aggressive' : agg ? 'Aggressive' : 'Not by definition'}>{agg ? 'Team discussion. Temozolomide is the first drug: 37% responded in the pooled data.' : 'The word needs invasion with fast growth, or growth despite treatment. The slide alone cannot give it. 1% or less of tumors qualify.'}</Verdict></div>}
          {open && <div><div className="text-sm font-medium">PANOMEN-3 (2024): disease-free by grade, 289 patients</div><div className="mt-1 flex h-20 items-end gap-2" role="img" aria-label="Disease-free share by PANOMEN-3 grade: 88.9, 89.1, 59.3 and 15.4 percent">{PAN_FREE.map((v, i) => <div key={v} className="flex-1 text-center text-xs"><div className="tabular-nums">{v}%</div><div className="mx-auto w-full rounded-t" style={{ height: `${v * 0.44}px`, background: hsl([150, 90, 40, 0][i]) }} /></div>)}</div><div className="flex gap-2 text-center text-xs text-muted-foreground">{PAN_FREE.map((v, i) => <span key={v} className="flex-1">{`grade ${i}`}</span>)}</div><Note>It adds scan, hormones and residual tumor to the slide, so you cannot compute it from the block alone.</Note></div>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2a. two craniopharyngiomas ───────────── */
type Cr = 'acp' | 'pcp' | 'epidermoid' | 'rcc' | 'edge';
interface CrCase { t: Cr; k: string; scan: string; lo: number; hi: number }
const CR: Record<Cr, { l: string; proof: string; ab: string; why: string; line: string }> = {
  acp: { l: 'Adamantinomatous', proof: 'Beta-catenin', ab: 'bcat', why: 'A fence of nuclei, loose star cells and wet keratin. Beta-catenin moves into the nucleus in the whorls only.', line: 'Adamantinomatous craniopharyngioma, WHO grade 1.' },
  pcp: { l: 'Papillary', proof: 'BRAF V600E', ab: 'braf', why: 'Calm squamous sheets on fibrous cores. V600E stains the tumor, beta-catenin stays at the membrane.', line: 'Papillary craniopharyngioma, WHO grade 1, BRAF V600E present.' },
  epidermoid: { l: 'Epidermoid cyst', proof: 'H&E is enough', ab: 'he', why: 'Dry flakes and a granular layer. Both antibodies are negative or at the membrane.', line: 'Epidermoid cyst.' },
  rcc: { l: 'Rathke cyst, squamous change', proof: 'BRAF V600E (negative)', ab: 'braf', why: 'Ciliated cells run on both sides of the thick patch and there are no fibrous cores. V600E must be negative.', line: 'Rathke cleft cyst with squamous metaplasia, no BRAF V600E.' },
  edge: { l: 'Adamantinomatous, at the brain edge', proof: 'Beta-catenin', ab: 'bcat', why: 'Most of the field is gliosis with Rosenthal fibers. The islands with a fence of nuclei are the tumor.', line: 'Adamantinomatous craniopharyngioma with piloid gliosis of the adjacent brain.' },
};
const CRC: CrCase[] = [
  { t: 'acp', k: 'acp', scan: 'suprasellar cyst with calcium in the wall', lo: 5, hi: 15 }, { t: 'pcp', k: 'pcp', scan: 'solid mass in the third ventricle, no calcium', lo: 40, hi: 55 }, { t: 'acp', k: 'acp', scan: 'several cysts, bright wall, gritty calcium', lo: 45, hi: 60 },
  { t: 'rcc', k: 'se-rathke-squam', scan: 'smooth cyst between the lobes, no solid part', lo: 25, hi: 60 }, { t: 'edge', k: 'se-acp-edge', scan: 'calcified cyst pressing into the hypothalamus', lo: 5, hi: 15 }, { t: 'epidermoid', k: 'epidermoid', scan: 'pearly mass beside the sella, no enhancement', lo: 25, hi: 50 }, { t: 'pcp', k: 'pcp', scan: 'single cyst with a solid nodule', lo: 40, hi: 55 },
];
const TABLE: [string, string, string][] = [['Gene', 'CTNNB1, 51 of 53', 'BRAF V600E, 36 of 39'], ['Age', '5 to 15 and 45 to 60', 'adults, mean 40 to 55'], ['Basal cells', 'a fence', 'a plain layer'], ['Inside', 'loose star cells', 'solid squamous sheets'], ['Keratin', 'wet, with ghosts', 'no wet keratin'], ['Calcium', 'about 90%', 'no'], ['Fluid', 'dark motor oil', 'clear or yellow'], ['Target for a drug', 'in trials', 'BRAF and MEK blockers']];
function CranioTool() {
  const [mode, setMode] = useState<'see' | 'quiz'>('see'); const [st, setSt] = useState('he'); const [age, setAge] = useState(9); const q = useQuiz<Cr>(1); const [pr, setPr] = useState<string | null>(null); const [s2, setS2] = useState('he');
  const c = CRC[Math.floor(rng(q.seed * 59 + 5)() * CRC.length)]; const a = Math.round(c.lo + rng(q.seed * 19 + 2)() * (c.hi - c.lo)); const r = CR[c.t]; const x = (v: number) => 24 + v * 4; const proofs = ['bcat', 'braf', 'he'] as const; const inA = (age >= 5 && age <= 15) || (age >= 45 && age <= 60); const inP = age >= 40 && age <= 55;
  return (
    <Frame id="two-cranios" title="Two craniopharyngiomas" sub="One name, two tumors. Switch the antibody on both slides at once, then prove a type yourself. Generated slides." src={['se-bras', 'se-mul', 'se-coy', 'se-rcc']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'see', l: 'Side by side' }, { v: 'quiz', l: 'Name it and prove it' }]} onChange={setMode} />
      {mode === 'see' ? <div className="mt-3 space-y-4">
        <Segmented label="Stain on both" value={st} options={[{ v: 'he', l: 'H&E' }, { v: 'bcat', l: 'Beta-catenin' }, { v: 'braf', l: 'BRAF V600E' }, { v: 'ck', l: 'Keratin' }]} onChange={setSt} />
        <div className="grid gap-4 md:grid-cols-2">{([['acp', 'Adamantinomatous', { x: 20, y: 20, w: 380 }], ['pcp', 'Papillary', { x: 250, y: 90, w: 380 }]] as [string, string, View][]).map(([k, l, v]) => <div key={k} className="min-w-0"><div className="mb-1 text-sm font-semibold">{l}</div><Slide tissue={k} seed={1} stain={st} view={v} title={`${l}, ${STAINS[st].name}`} /></div>)}</div>
        <p className="text-sm" aria-live="polite">{st === 'he' ? 'Left: a fence of nuclei, star cells, pink balls of wet keratin. Right: plain squamous sheets round fibrous cores.' : st === 'bcat' ? 'Left: most cells brown at the rim, but the whorls have brown nuclei. That is a positive result. Right: rims only.' : st === 'braf' ? 'Left: nothing. Right: the whole tumor. This one stain can open a drug treatment.' : 'Both stain. Keratin proves epithelium, never the type.'}</p>
        <div className="overflow-x-auto"><table className="w-full min-w-[280px] text-left text-xs sm:text-sm"><thead><tr className="border-b"><th className="py-1 pr-2 font-medium"> </th><th className="py-1 pr-2">Adamantinomatous</th><th className="py-1">Papillary</th></tr></thead><tbody>{TABLE.map(([k, u, v]) => <tr key={k} className="border-b border-dashed"><th className="py-1 pr-2 font-normal text-muted-foreground">{k}</th><td className="py-1 pr-2">{u}</td><td className="py-1">{v}</td></tr>)}</tbody></table></div>
        <div className="grid gap-4 md:grid-cols-2"><svg viewBox="0 0 360 118" className="h-auto w-full" role="img" aria-label={`Age bands of the two types, patient aged ${age}`}><title>{`Age bands of the two types, patient aged ${age}`}</title>
          {[5, 45].map((v) => <rect key={v} x={x(v)} y={24} width={v === 5 ? 40 : 60} height={22} rx={6} fill={hsl(28, 80, 52)} />)}<rect x={x(40)} y={60} width={60} height={22} rx={6} fill={hsl(200, 65, 48)} /><path d={`M${x(0)} 92H${x(80)}`} stroke="currentColor" />
          <g fontSize={11} fill="currentColor"><text x={x(0)} y={16}>adamantinomatous: two peaks</text><text x={x(56)} y={75}>papillary: mean age</text>{[0, 20, 40, 60, 80].map((v) => <text key={v} x={x(v)} y={106} textAnchor="middle">{v}</text>)}<text x={x(80)} y={117} textAnchor="end" fontSize={10}>years</text></g><path d={`M${x(age)} 20V92`} stroke="currentColor" strokeWidth={2.5} /><circle cx={x(age)} cy={92} r={5} fill="currentColor" />
        </svg><div className="min-w-0 space-y-2"><Slider label="Age of the patient" value={age} min={0} max={80} unit=" years" onChange={setAge} /><p className="text-sm" aria-live="polite">{age < 18 ? 'Under 18: think adamantinomatous. A papillary type needs proof by V600E.' : inA && inP ? 'Both fit here. Only the slide and the antibody decide.' : inP ? 'Fits the papillary type.' : inA ? 'Inside a peak of the adamantinomatous type.' : 'Between the peaks. Either type can still occur.'}</p></div></div>
      </div> : <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><p className="mb-2 text-sm"><span className="font-semibold">{`Age ${a}.`}</span> {`MRI and CT: ${c.scan}.`}</p><Scope key={q.seed} tissue={c.k} seed={q.seed + 4} stains={pr ? ['he', 'bcat', 'braf'] : ['he']} stain={s2} onStain={setS2} labels={!!pr} title="Unknown suprasellar tissue" /></div>
        <div className="min-w-0 space-y-3"><Guess q={q} ask="1. What is it?" options={(Object.keys(CR) as Cr[]).map((v) => ({ v, l: CR[v].l }))} right={c.t} />
          {q.guess && <><Verdict tone={q.guess === c.t ? 'ok' : 'stop'} title={r.l}>{r.why}</Verdict><div><div className="mb-1.5 text-sm font-medium">2. Which stain carries the proof?</div><div className="flex flex-wrap gap-1.5">{proofs.map((v) => <Chip key={v} on={pr === v} disabled={!!pr} tone={pr ? (v === r.ab ? 'right' : pr === v ? 'wrong' : undefined) : undefined} onClick={() => { setPr(v); setS2(r.ab); }}>{v === 'he' ? 'None: H&E is enough' : STAINS[v].name}</Chip>)}</div></div></>}
          {pr && <><p className="text-sm"><span className="font-semibold">Proof:</span> {r.proof}, now on the glass. <span className="font-semibold">Report line:</span> {r.line}</p>{c.t === 'acp' && <Note>Wet keratin alone already names this type. The stain helps when none is in the sample.</Note>}<Next onClick={() => { q.next(); setPr(null); setS2('he'); }}>Next patient</Next></>}
          {!q.guess && <Note>Look for three things: a fence of nuclei, ghosts with holes, flat empty flakes.</Note>}</div>
      </div>}
    </Frame>
  );
}

/* ───────────── 2b. the keratin ladder ───────────── */
interface Rung { k: string; l: string; f: string[]; view: View; hue: number; why: string }
const FEAT = ['cilia', 'goblet cells', 'squamous layers', 'fibrous cores', 'granular layer', 'dry flakes', 'palisade', 'wet keratin', 'calcium'];
const RUNGS: Rung[] = [
  { k: 'rathke', l: 'Rathke cyst', f: ['cilia', 'goblet cells'], view: { x: 60, y: 210, w: 180 }, hue: 265, why: 'One row of tall cells with a brush. Mucus in the cyst.' },
  { k: 'se-rathke-squam', l: 'Rathke cyst, squamous change', f: ['cilia', 'goblet cells', 'squamous layers'], view: { x: 150, y: 150, w: 260 }, hue: 290, why: 'The row turns into a thick squamous patch. Cilia remain on both sides. Test V600E.' },
  { k: 'pcp', l: 'Papillary cranio', f: ['goblet cells', 'squamous layers', 'fibrous cores'], view: { x: 270, y: 60, w: 260 }, hue: 200, why: 'Solid squamous sheets on cores. A rare goblet cell is allowed.' },
  { k: 'epidermoid', l: 'Epidermoid cyst', f: ['squamous layers', 'granular layer', 'dry flakes'], view: { x: 200, y: 290, w: 260 }, hue: 20, why: 'Skin-like: cells fill with dark grains, then turn into thin empty flakes.' },
  { k: 'acp', l: 'Adamantinomatous cranio', f: ['squamous layers', 'palisade', 'wet keratin', 'calcium'], view: { x: 90, y: 70, w: 260 }, hue: 35, why: 'Tooth-germ-like: a fence, star cells, and balls of ghosts that calcify. No granular layer.' },
];
function Strip({ k, x, y }: { k: string; x: number; y: number }) {
  const n = Array.from({ length: 9 }, (_, i) => i); const nuc = hsl(262, 42, 46), pink = hsl(345, 62, 80);
  return <g transform={`translate(${x} ${y})`}><rect x={0} y={34} width={100} height={7} fill={hsl(345, 55, 68)} />
    {(k === 'rathke' || k === 'se-rathke-squam') && n.map((i) => { const sq = k !== 'rathke' && i > 2 && i < 7; return <g key={i}><rect x={i * 11 + 1} y={sq ? 26 : 17} width={9.5} height={sq ? 8 : 17} fill={i === 2 || i === 8 ? hsl(230, 45, 86) : pink} /><ellipse cx={i * 11 + 5.7} cy={29} rx={3} ry={3.6} fill={nuc} />{!sq && i !== 2 && i !== 8 && <path d={`M${i * 11 + 2.5} 16V10M${i * 11 + 5.7} 16V10M${i * 11 + 9} 16V10`} stroke={hsl(330, 45, 55)} strokeWidth={1} />}{sq && [8, 17].map((v) => <g key={v}><ellipse cx={i * 11 + 5.7} cy={v + 4} rx={6} ry={5} fill={pink} /><circle cx={i * 11 + 5.7} cy={v + 4} r={2.1} fill={nuc} /></g>)}</g>; })}
    {k === 'pcp' && <><path d="M36 41C36 18 40 12 50 12C60 12 64 18 64 41Z" fill={hsl(345, 55, 68)} /><circle cx={50} cy={24} r={4} fill={hsl(0, 70, 55)} />{n.map((i) => <g key={i}>{[0, 1].map((j) => { const a = Math.PI * (1 + i / 8); const r = 20 + j * 11; return <g key={j}><circle cx={50 + Math.cos(a) * r * 1.25} cy={33 + Math.sin(a) * r * 0.98} r={5.6} fill={pink} /><circle cx={50 + Math.cos(a) * r * 1.25} cy={33 + Math.sin(a) * r * 0.98} r={2.2} fill={nuc} /></g>; })}</g>)}</>}
    {k === 'epidermoid' && <><rect x={0} y={18} width={100} height={16} fill={pink} />{n.map((i) => <ellipse key={i} cx={i * 11 + 5.7} cy={30} rx={2.6} ry={3.4} fill={nuc} />)}{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 2.5) + 1} cy={20 + (i % 3)} r={0.9} fill={hsl(262, 50, 35)} />)}{[13, 8, 3, -2].map((v) => <path key={v} d={`M0 ${v}C30 ${v - 3} 60 ${v + 3} 100 ${v - 1}`} stroke={hsl(350, 75, 74)} strokeWidth={2} fill="none" />)}</>}
    {k === 'acp' && <><rect x={0} y={-2} width={100} height={36} fill={hsl(300, 40, 92)} />{Array.from({ length: 15 }, (_, i) => <ellipse key={i} cx={i * 6.8 + 3} cy={28} rx={2.3} ry={5.2} fill={nuc} />)}{[[12, 12], [26, 6], [30, 18], [88, 8], [92, 18], [76, 16]].map(([u, v]) => <g key={`${u}-${v}`}><path d={`M${u - 7} ${v}H${u + 7}M${u} ${v - 5}V${v + 5}`} stroke={hsl(330, 40, 62)} /><circle cx={u} cy={v} r={2.2} fill={nuc} /></g>)}<circle cx={54} cy={10} r={11} fill={hsl(5, 82, 72)} />{[[50, 6], [58, 8], [53, 14], [60, 15], [47, 12]].map(([u, v]) => <circle key={`${u}-${v}`} cx={u} cy={v} r={2.2} fill="none" stroke={hsl(5, 50, 50)} />)}</>}
  </g>;
}
function LadderTool() {
  const [mode, setMode] = useState<'see' | 'quiz'>('see'); const [i, setI] = useState(0); const q = useQuiz<string>(2); const [clues, setClues] = useState(1); const quiz = mode === 'quiz'; const R = rng(q.seed * 47 + 13); const t = RUNGS[Math.floor(R() * 5)]; const r = quiz ? t : RUNGS[i]; const done = !quiz || !!q.guess; const order = [...t.f].sort((a, b) => ((a.length * 7 + q.seed * 3) % 5) - ((b.length * 7 + q.seed * 3) % 5)); const seen = quiz && !done ? order.slice(0, clues) : r.f;
  return (
    <Frame id="keratin-ladder" title="The keratin ladder" sub="Five linings of the sella, from one row of cells to ghost keratin. Climb it, then name a wall from as few clues as you can." src={['se-cap', 'se-coy', 'se-mul', 'se-rcc']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'see', l: 'Climb' }, { v: 'quiz', l: 'Mystery wall' }]} onChange={(v) => { setMode(v); setClues(1); }} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0">{!quiz ? <svg viewBox="0 0 360 342" className="h-auto w-full" role="group" aria-label="Five linings drawn from simple at the bottom to complex at the top"><title>Five linings drawn from simple at the bottom to complex at the top</title>
          {RUNGS.map((x, n) => { const y = 276 - n * 66; const on = n === i; return <g key={x.k} {...press(x.l, on, () => setI(n))}><rect x={8 + n * 12} y={y - 4} width={296} height={58} rx={10} className="fill-muted" stroke={on ? hsl(x.hue) : 'currentColor'} strokeOpacity={on ? 1 : 0.25} strokeWidth={on ? 3.5 : 1} /><g><Strip k={x.k} x={18 + n * 12} y={y + 9} /></g><text x={128 + n * 12} y={y + 21} fontSize={12} fontWeight={600} fill="currentColor">{x.l}</text><text x={128 + n * 12} y={y + 38} fontSize={10.5} fill="currentColor" className="text-muted-foreground">{['one row', 'row plus a patch', 'solid sheets', 'grains, then flakes', 'fence and ghosts'][n]}</text></g>; })}
        </svg> : <Slide tissue={r.k} seed={q.seed + 1} stain="he" view={done ? LOW : r.view} title={done ? r.l : 'Mystery wall, high power'} />}</div>
        <div className="min-w-0 space-y-3">
          {quiz && <><Guess q={q} ask="Whose wall is this?" options={RUNGS.map((x) => ({ v: x.k, l: x.l }))} right={t.k} />{!done && <Button variant="outline" disabled={clues >= order.length} onClick={() => setClues((v) => Math.min(order.length, v + 1))}>Give me one more feature</Button>}</>}
          <div className="grid grid-cols-3 gap-1.5 text-xs" aria-live="polite">{FEAT.map((f) => { const on = seen.includes(f); return <div key={f} className={cn('rounded-lg border px-2 py-1.5', on ? 'border-primary bg-primary/15 font-semibold' : 'opacity-50')}>{on ? '✓ ' : quiz && !done ? '? ' : '· '}{f}</div>; })}</div>
          {done && <Verdict tone={!quiz ? 'info' : q.guess === t.k ? 'ok' : 'stop'} title={r.l}>{r.why}</Verdict>}
          {!quiz && <Slide tissue={r.k} seed={1} stain="he" view={r.view} title={`${r.l}, H&E`} />}
          {quiz && done && <><Note>{`You needed ${clues} of ${order.length} features.`}</Note><Next onClick={() => { q.next(); setClues(1); }}>Next wall</Next></>}
          {!quiz && <Note>Wet or dry? A ball of plump ghosts with holes is wet. Thin stacked flakes with nothing inside are dry.</Note>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2c. shrinking a papillary tumor ───────────── */
function ResponseTool() {
  const [gene, setGene] = useState<'braf' | 'ctnnb1'>('braf'); const [loss, setLoss] = useState(91); const [start, setStart] = useState(12); const ck = useClock({ rate: 0.8, max: 8 }); const cyc = ck.t; const hit = gene === 'braf'; const vol = (c: number) => (hit ? cranioVolume(start, 1 - loss / 100, c) : start); const now = vol(cyc); const left = clamp((100 * now) / start, 0, 100); const width = 10 * Math.cbrt((6 * now) / Math.PI); const r = 8 + 2.05 * width * 0.62; const pts = Array.from({ length: 65 }, (_, i) => [i / 8, (100 * vol(i / 8)) / start] as [number, number]);
  return (
    <Frame id="cranio-response" title="Two pills against a brain tumor" sub="Vemurafenib plus cobimetinib in untreated papillary craniopharyngioma: 16 adults, 28-day cycles. The curve is a model through the published volume loss." src={['se-nejm', 'se-fda', 'se-bras']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <svg viewBox="0 0 360 200" className="h-auto w-full" role="img" aria-label={`Tumor above the sella, ${Math.round(width)} mm wide`}><title>{`Tumor above the sella, ${Math.round(width)} mm wide`}</title>
            <path d="M10 196V168C90 166 130 164 150 158C158 178 202 178 210 158C230 164 280 166 350 168V196Z" className="fill-muted" stroke="currentColor" strokeOpacity={0.5} /><ellipse cx={180} cy={162} rx={24} ry={10} fill={hsl(20, 55, 66)} />
            <path d={`M60 ${(128 - r * 0.35).toFixed(1)}C110 ${(132 - r * 0.9).toFixed(1)} 250 ${(132 - r * 0.9).toFixed(1)} 300 ${(128 - r * 0.35).toFixed(1)}`} fill="none" stroke={hsl(45, 75, 55)} strokeWidth={8} strokeLinecap="round" strokeOpacity={0.45} /><circle cx={180} cy={150 - r * 0.95} r={r} fill={hsl(hit ? 200 : 28, 60, 48)} fillOpacity={0.9} /><circle cx={180} cy={150 - r * 0.95} r={r * 0.55} fill={hsl(45, 70, 70)} fillOpacity={0.5} />
            <g fontSize={11} fill="currentColor"><text x={10} y={20}>{`cycle ${cyc.toFixed(1)}, day ${Math.round(cyc * 28)}`}</text><text x={350} y={20} textAnchor="end">{`${Math.round(width)} mm wide`}</text><text x={180} y={192} textAnchor="middle">sella</text><text x={302} y={122}>chiasm</text></g></svg>
          <div className="flex flex-wrap gap-2"><Button onClick={() => { if (cyc >= 8) ck.setT(0); ck.setRunning(!ck.running); }}>{ck.running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {ck.running ? 'Pause' : 'Give the pills'}</Button><Button variant="outline" onClick={ck.reset}><RotateCcw className="h-4 w-4" /> Start over</Button></div>
          <Slider label="Cycle" value={Math.round(cyc * 10) / 10} min={0} max={8} step={0.1} onChange={(v) => { ck.setRunning(false); ck.setT(v); }} />
          <Segmented label="Mutation in the tumor" value={gene} options={[{ v: 'braf', l: 'BRAF V600E' }, { v: 'ctnnb1', l: 'CTNNB1' }]} onChange={setGene} />
          <Slider label="Volume at the start" value={start} min={2} max={40} unit=" mL" onChange={setStart} /><Slider label="Best volume loss of this patient" value={loss} min={TRIAL.lo} max={TRIAL.hi} unit="%" onChange={setLoss} hint="The trial ran from 68 to 99%, median 91%." />
        </div>
        <div className="min-w-0 space-y-3">
          <Plot h={210} x={[0, 8]} y={[0, 110]} xTicks={[0, 2, 4, 6, 8]} yTicks={[0, 25, 50, 75, 100]} xLabel="Cycles of 28 days" yLabel="% of starting volume" title="Tumor volume over cycles">{(sx, sy) => <><path d={pathOf(pts, sx, sy)} fill="none" stroke={hsl(hit ? 200 : 28)} strokeWidth={3} /><line x1={sx(0)} x2={sx(8)} y1={sy(50)} y2={sy(50)} stroke="currentColor" strokeDasharray="4 4" strokeOpacity={0.5} /><circle cx={sx(cyc)} cy={sy(left)} r={6} fill={hsl(hit ? 200 : 28)} stroke="currentColor" /></>}</Plot>
          <div className="grid grid-cols-2 gap-2" aria-live="off"><Stat label="Volume now" value={`${now.toFixed(1)} mL`} /><Stat label="Volume gone" value={`${Math.round(100 - left)}%`} tone={hsl(200)} /><Stat label="Width gone" value={`${Math.round(spherePct(100 - left))}%`} tone={hsl(40)} /><Stat label="Free of progression at 24 months" value="58%" /></div>
          {hit ? <Verdict tone="ok" title={`${TRIAL.responded} of ${TRIAL.n} responded`}>{`Width falls far less than volume: ${Math.round(spherePct(loss))}% against ${loss}% here. Measure volume, or you will underrate the answer.`}</Verdict> : <Verdict tone="stop" title="No target for these pills">The adamantinomatous type has no V600E, so the trial did not include it. MEK and RAF blockers are being tested in children.</Verdict>}
          <Crowd n={16} cols={8} title="Sixteen adults in the trial" groups={[{ count: 15, label: 'responded', hue: 200 }, { count: 1, label: 'did not', hue: 20 }]} />
          <Note>{`Without progression: ${TRIAL.pfs12}% at 12 months, ${TRIAL.pfs24}% at 24. Grade 3 side effects in ${TRIAL.g3}, grade 4 in ${TRIAL.g4}; ${TRIAL.stopped} stopped for them. Of 7 patients without further treatment, 6 had no progression at a median of 23 months. The United States approval for V600E solid tumors is for another pair, dabrafenib plus trametinib, from age 6, when nothing else is left.`}</Note>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3a. the map of the sella ───────────── */
type Spot = 'front' | 'cleft' | 'back' | 'stalk' | 'above' | 'bone'; type Age = 'infant' | 'child' | 'adult' | 'older';
const SPOT: Record<Spot, { l: string; hue: number; x: number; y: number; rx: number; ry: number; note: string }> = {
  front: { l: 'Front lobe', hue: 20, x: 150, y: 186, rx: 27, ry: 19, note: 'Starts with hormone excess, or with loss of hormones and sight.' }, cleft: { l: 'Cleft between the lobes', hue: 265, x: 180, y: 188, rx: 7, ry: 16, note: 'Cysts. Often found by chance.' }, back: { l: 'Back lobe', hue: 200, x: 206, y: 186, rx: 18, ry: 17, note: 'Much urine and thirst point here or to the stalk.' },
  stalk: { l: 'Stalk', hue: 340, x: 190, y: 146, rx: 8, ry: 18, note: 'Much urine and thirst first, then loss of front lobe hormones.' }, above: { l: 'Above the sella', hue: 45, x: 164, y: 104, rx: 42, ry: 20, note: 'Sight first: the chiasm runs through it.' }, bone: { l: 'Bone and dura', hue: 120, x: 264, y: 206, rx: 22, ry: 26, note: 'Eye movement nerves and headache.' },
};
const AGES: { v: Age; l: string }[] = [{ v: 'infant', l: 'Under 2' }, { v: 'child', l: '2 to 17' }, { v: 'adult', l: '18 to 59' }, { v: 'older', l: '60 and over' }];
interface Les { l: string; k: string; clue: string; to: string }
const LES: Record<string, Les> = {
  blast: { l: 'Pituitary blastoma', k: 'se-blastoma', clue: 'Cushing disease in a baby. Embryo glands plus ACTH cells. DICER1.', to: 'sella-others' }, hyper: { l: 'Hyperplasia', k: 'pituitary-hyperplasia', clue: 'Evenly large gland. Reticulin rings whole.', to: 'pitnet' }, cort: { l: 'Corticotroph tumor', k: 'se-cortico', clue: 'The leading pituitary tumor before puberty. TPIT, ACTH.', to: 'pitnet' }, lact: { l: 'Lactotroph tumor', k: 'se-lacto', clue: 'The leading type after puberty. PIT1, prolactin dot.', to: 'pitnet' }, gona: { l: 'Gonadotroph tumor', k: 'pitnet', clue: 'Large and silent. SF1, GATA3.', to: 'pitnet' }, apo: { l: 'Apoplexy', k: 'apoplexy', clue: 'Sudden headache. Ghost cells, broken reticulin.', to: 'pitnet' },
  hypo: { l: 'Lymphocytic hypophysitis', k: 'hypophysitis', clue: 'More often women, sometimes around a pregnancy. T and B cells, lost nests.', to: 'sella-others' }, igg: { l: 'IgG4 hypophysitis', k: 'se-igg4', clue: 'More than 10 IgG4 cells per high-power field.', to: 'sella-others' }, gran: { l: 'Granulomatous hypophysitis', k: 'se-granuloma', clue: 'Exclude germinoma, sarcoidosis and infection first.', to: 'sella-others' },
  rath: { l: 'Rathke cleft cyst', k: 'rathke', clue: 'One row of ciliated cells, mucus.', to: 'sella-others' }, xan: { l: 'Xanthogranuloma', k: 'se-xantho', clue: 'Cholesterol, iron, giant cells: the scar of a burst cyst.', to: 'sella-others' },
  pcyt: { l: 'Pituicytoma', k: 'pituicytoma', clue: 'Short spindle bundles. TTF-1, patchy GFAP.', to: 'sella-others' }, gct: { l: 'Granular cell tumor', k: 'granular-cell', clue: 'PAS-positive grains plus TTF-1.', to: 'sella-others' }, sco: { l: 'Spindle cell oncocytoma', k: 'se-oncocytoma', clue: 'Swollen pink cells. TTF-1 and EMA.', to: 'sella-others' }, met: { l: 'Metastasis', k: 'se-met', clue: 'Breast, lung, kidney. Keratin.', to: 'metastasis' },
  lch: { l: 'Langerhans cell histiocytosis', k: 'se-lch', clue: 'Grooved pale nuclei, eosinophils. CD1a, CD207.', to: 'histiocytosis' }, germ: { l: 'Germinoma', k: 'germinoma', clue: 'Large clear cells among lymphocytes. OCT4.', to: 'germ-cell' }, acp: { l: 'Adamantinomatous craniopharyngioma', k: 'acp', clue: 'Cyst, calcium, wet keratin.', to: 'craniopharyngioma' }, pcp: { l: 'Papillary craniopharyngioma', k: 'pcp', clue: 'Plain squamous sheets. BRAF V600E.', to: 'craniopharyngioma' },
  pmx: { l: 'Pilomyxoid astrocytoma', k: 'pilomyxoid', clue: 'Cells round vessels in mucin, in the very young.', to: 'pilocytic' }, pilo: { l: 'Pilocytic astrocytoma', k: 'pilo', clue: 'Of the optic pathway, often with NF1. GFAP.', to: 'pilocytic' }, men: { l: 'Meningioma', k: 'mn-syncytial', clue: 'From the dura beside the sella. SSTR2A.', to: 'meningioma' }, chg: { l: 'Chordoid glioma', k: 'chordoid-glioma', clue: 'Front of the third ventricle. GFAP and TTF-1.', to: 'rare-circumscribed' }, chord: { l: 'Chordoma', k: 'chordoma', clue: 'From the clivus. Brachyury.', to: 'dura-others' }, chos: { l: 'Chondrosarcoma', k: 'chondrosarcoma', clue: 'Off the midline. Cartilage, no brachyury.', to: 'dura-others' },
};
const LIVES: Record<Spot, Record<Age, string[]>> = {
  front: { infant: ['blast', 'hyper'], child: ['lact', 'cort', 'hyper'], adult: ['lact', 'gona', 'hypo', 'apo'], older: ['gona', 'apo', 'met'] }, cleft: { infant: ['rath'], child: ['rath', 'xan'], adult: ['rath', 'xan'], older: ['rath', 'xan'] },
  back: { infant: ['lch'], child: ['lch', 'germ'], adult: ['pcyt', 'gct', 'sco'], older: ['met', 'sco', 'gct'] }, stalk: { infant: ['lch'], child: ['lch', 'germ', 'acp'], adult: ['hypo', 'igg', 'gran', 'lch'], older: ['met', 'igg'] },
  above: { infant: ['pmx', 'pilo'], child: ['acp', 'pilo', 'germ'], adult: ['acp', 'pcp', 'men', 'chg'], older: ['acp', 'men', 'pcp'] }, bone: { infant: ['lch'], child: ['lch', 'chord'], adult: ['chord', 'chos', 'men'], older: ['met', 'chord', 'men'] },
};
function Midline({ spot, onPick, ask }: { spot: Spot; onPick?: (s: Spot) => void; ask?: boolean }) {
  return (
    <svg viewBox="0 0 360 272" className="h-auto w-full" role="group" aria-label="Midline cut through the sella, face to the left"><title>Midline cut through the sella, face to the left</title>
      <path d="M4 100C50 108 104 102 138 110C156 114 170 114 184 113H206C224 112 238 104 252 100C284 92 322 100 356 112V8H4Z" fill={hsl(345, 40, 76)} fillOpacity={0.6} /><path d="M196 36C214 34 232 52 236 78C226 92 206 102 196 112C190 102 176 96 170 78C174 54 182 38 196 36Z" fill={hsl(215, 70, 66)} fillOpacity={0.55} />
      <path d="M4 150H112C118 150 120 156 121 168C122 196 138 212 176 212C214 212 226 200 227 176C228 160 234 152 246 156C284 176 302 214 312 268H4Z" className="fill-muted" stroke="currentColor" strokeOpacity={0.6} strokeWidth={2} /><path d="M20 182H104C110 214 136 232 180 234C160 252 90 258 20 250Z" className="fill-card" stroke="currentColor" strokeOpacity={0.4} />
      <ellipse cx={144} cy={122} rx={17} ry={8} fill={hsl(48, 80, 58)} transform="rotate(-18 144 122)" /><path d="M184 110C186 130 187 150 184 172H198C196 150 198 130 204 108Z" fill={hsl(18, 55, 62)} />
      <path d="M124 176C130 164 160 166 176 168V208C146 208 124 200 124 176Z" fill={hsl(20, 62, 64)} /><path d="M184 168C204 164 222 166 224 178C224 198 208 208 184 208Z" fill={hsl(38, 45, 80)} /><path d="M121 164H182M200 164H228" stroke={hsl(345, 40, 45)} strokeWidth={3} />
      {(Object.keys(SPOT) as Spot[]).map((k) => { const s = SPOT[k]; const on = k === spot; const inner = <><ellipse cx={s.x} cy={s.y} rx={s.rx} ry={s.ry} fill={on ? hsl(s.hue, 80, 48) : 'transparent'} fillOpacity={on ? 0.72 : 0} stroke={hsl(s.hue, 75, 42)} strokeWidth={on ? 3 : 1.6} strokeDasharray={on ? undefined : '4 3'} /></>; return onPick ? <g key={k} {...press(s.l, on, () => onPick(k))}>{inner}</g> : <g key={k} opacity={on || !ask ? 1 : 0.25}>{inner}</g>; })}
      <g fontSize={11} fill="currentColor"><text x={8} y={146}>face</text><text x={100} y={130} textAnchor="end">optic chiasm</text><path d="M103 126L128 124" stroke="currentColor" /><text x={262} y={74}>third ventricle</text><path d="M259 70L232 66" stroke="currentColor" /><text x={258} y={136}>stalk</text><path d="M255 133L200 138" stroke="currentColor" /><text x={28} y={222}>sphenoid sinus</text><text x={300} y={188}>clivus</text><text x={112} y={34}>brain</text></g>
    </svg>
  );
}
function MapTool() {
  const [mode, setMode] = useState<'see' | 'quiz'>('see'); const [sp, setSp] = useState<Spot>('stalk'); const [age, setAge] = useState<Age>('child'); const [pick, setPick] = useState(0); const q = useQuiz<string>(4); const quiz = mode === 'quiz';
  const R = rng(q.seed * 67 + 21); const spots = Object.keys(SPOT) as Spot[]; const qs = spots[Math.floor(R() * 6)]; const qa = AGES[Math.floor(R() * 4)].v; const pool = LIVES[qs][qa]; const truth = pool[Math.floor(R() * pool.length)]; const spot = quiz ? qs : sp; const ag = quiz ? qa : age; const ids = LIVES[spot][ag]; const cur = quiz ? truth : ids[Math.min(pick, ids.length - 1)]; const L = LES[cur];
  const opts = useMemo(() => { const Z = rng(q.seed * 29 + 1); const rest = Object.keys(LES).filter((x) => x !== truth && !pool.includes(x)).sort((a, b) => (((a.charCodeAt(0) * 31 + a.charCodeAt(1) * 17 + q.seed * 13) % 23) - ((b.charCodeAt(0) * 31 + b.charCodeAt(1) * 17 + q.seed * 13) % 23))); const two = pool.filter((x) => x !== truth).slice(0, 1); const out = [...two, ...rest.slice(0, 3 - two.length)]; out.splice(Math.floor(Z() * 4), 0, truth); return out.map((v) => ({ v, l: LES[v].l })); }, [q.seed, truth, pool]);
  return (
    <Frame id="sella-map" title="Who lives where in the sella" sub="Tap a place, choose an age, and the list shrinks to a few names. Slides are generated." src={['se-stalk', 'se-kids', 'se-met', 'se-ttf', 'se-post', 'se-mul', 'se-blast']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'see', l: 'Explore' }, { v: 'quiz', l: 'Name the lesion' }]} onChange={setMode} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3"><Midline spot={spot} onPick={quiz ? undefined : (s) => { setSp(s); setPick(0); }} ask={quiz} />
          {!quiz ? <><div className="flex flex-wrap gap-1.5">{spots.map((s) => <Chip key={s} on={s === sp} onClick={() => { setSp(s); setPick(0); }}>{SPOT[s].l}</Chip>)}</div><Segmented label="Age" value={age} options={AGES} onChange={(v) => { setAge(v); setPick(0); }} /><p className="text-sm">{SPOT[sp].note}</p></> : <p className="text-sm"><span className="font-semibold">{`${AGES.find((a) => a.v === qa)?.l}${qa === 'infant' || qa === 'child' || qa === 'adult' ? ' years' : ''}.`}</span> {`Lesion in the ${SPOT[qs].l.toLowerCase()}. ${SPOT[qs].note}`}</p>}</div>
        <div className="min-w-0 space-y-3">
          {!quiz && <div className="grid grid-cols-2 gap-2">{ids.map((id, i) => <button key={id} type="button" aria-pressed={id === cur} onClick={() => setPick(i)} className={cn('min-w-0 rounded-xl border p-1.5 text-left text-xs transition', id === cur ? 'border-primary bg-primary/15 font-semibold' : 'hover:bg-muted')}><Slide tissue={LES[id].k} seed={1} view={MID} bar={false} title={LES[id].l} /><span className="mt-1 block">{LES[id].l}</span></button>)}</div>}
          {quiz && <><Scope key={q.seed} tissue={L.k} seed={q.seed + 1} labels={!!q.guess} title="Unknown sellar lesion" stains={q.guess ? undefined : ['he']} start={MID} /><Guess q={q} ask="Your diagnosis" options={opts} right={truth} /></>}
          {(!quiz || q.guess) && <Verdict tone={!quiz ? 'info' : q.guess === truth ? 'ok' : 'stop'} title={L.l}>{L.clue}</Verdict>}
          {!quiz && <Scope key={cur} tissue={L.k} seed={1} start={MID} title={L.l} />}
          {(!quiz || q.guess) && <p className="text-sm">More: <Go id={L.to}>{L.to === 'sella-others' ? 'this page' : TISSUES[L.k]?.name ?? L.l}</Go></p>}
          {quiz && q.guess && <Next onClick={q.next}>Next patient</Next>}
          {!quiz && <Note>The lists name the usual suspects, in no fixed order of frequency. Rare exceptions exist at every age.</Note>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3b. three tumors, one stain ───────────── */
const TRIO: { k: string; l: string; r: Record<string, string>; why: string; line: string }[] = [
  { k: 'pituicytoma', l: 'Pituicytoma', r: { ttf1: '+', s100: '+', gfap: 'patchy', ema: '-', pas: '-', cd68: '-', syn: '-', ck: '-' }, why: 'Plain spindle cells in short bundles. GFAP patchy, no EMA, no grains.', line: 'Pituicytoma (pituicyte tumor). Low grade, can recur.' },
  { k: 'granular-cell', l: 'Granular cell tumor', r: { ttf1: '+', s100: '+', gfap: '-', ema: '-', pas: 'grains', cd68: 'grains', syn: '-', ck: '-' }, why: 'The grains are lysosomes: PAS and CD68. TTF-1 proves these are not macrophages.', line: 'Granular cell tumor of the sellar region (pituicyte tumor).' },
  { k: 'se-oncocytoma', l: 'Spindle cell oncocytoma', r: { ttf1: '+', s100: '+', gfap: '-', ema: '+', pas: '-', cd68: '-', syn: '-', ck: '-' }, why: 'Swollen pink cells full of mitochondria. EMA positive.', line: 'Spindle cell oncocytoma (oncocytic pituicyte tumor). Recurrence is common: 8 of 21 in one study.' },
  { k: 'nb-posterior', l: 'Normal back lobe', r: { ttf1: '+', s100: '+', gfap: 'patchy', ema: '-', pas: '-', cd68: '-', syn: 'axons', ck: '-' }, why: 'Fibers, axon swellings (Herring bodies) and few nuclei. Synaptophysin marks the axons.', line: 'Posterior pituitary without tumor.' },
  { k: 'se-met', l: 'Lung cancer metastasis', r: { ttf1: '+', s100: '-', gfap: '-', ema: '+', pas: '-', cd68: '-', syn: '-', ck: '+' }, why: 'Glands and big nuclei. TTF-1 is shared, keratin is not.', line: 'Metastatic adenocarcinoma, lung origin favored.' },
  { k: 'pitnet', l: 'Pituitary tumor', r: { ttf1: '-', s100: '-', gfap: '-', ema: '-', pas: '-', cd68: '-', syn: '+', ck: 'patchy' }, why: 'No TTF-1, strong synaptophysin, some keratin. Next: lineage factors.', line: 'Pituitary neuroendocrine tumor, see lineage.' },
];
const PAN = ['ttf1', 's100', 'gfap', 'ema', 'pas', 'cd68', 'syn', 'ck'];
function TrioTool() {
  const [mode, setMode] = useState<'see' | 'quiz'>('see'); const [st, setSt] = useState('he'); const q = useQuiz<string>(3); const [dyes, setDyes] = useState<string[]>([]); const [s2, setS2] = useState('he'); const t = TRIO[Math.floor(rng(q.seed * 83 + 31)() * 6)]; const fit = TRIO.filter((x) => dyes.every((d) => x.r[d] === t.r[d])); const word = (v: string) => (v === '+' ? 'positive' : v === '-' ? 'negative' : v);
  return (
    <Frame id="ttf1-trio" title="Three tumors, one stain" sub="Pituicytoma, granular cell tumor and spindle cell oncocytoma all light up with TTF-1. Find the stain that splits them. Generated slides." src={['se-post', 'se-ttf', 'se-sco', 'se-meth']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'see', l: 'The trio' }, { v: 'quiz', l: 'Six unknowns' }]} onChange={setMode} />
      {mode === 'see' ? <div className="mt-3 space-y-3">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Stain on all three">{['he', ...PAN].map((d) => <Chip key={d} on={d === st} onClick={() => setSt(d)}>{STAINS[d].name}</Chip>)}</div>
        <div className="grid gap-3 sm:grid-cols-3">{TRIO.slice(0, 3).map((x) => <div key={x.k} className="min-w-0"><Slide tissue={x.k} seed={1} stain={st} view={HIGH} title={`${x.l}, ${STAINS[st].name}`} /><div className="mt-1 text-sm font-semibold">{x.l}</div><div className="text-xs text-muted-foreground" aria-live="polite">{st === 'he' ? x.why : `${STAINS[st].name}: ${word(x.r[st])}`}</div></div>)}</div>
        <div className="overflow-x-auto"><svg viewBox="0 0 360 214" className="h-auto w-full max-w-xl" role="img" aria-label="Staining grid of six sellar tissues"><title>Staining grid of six sellar tissues</title>
          {PAN.map((d, i) => <text key={d} x={144 + i * 28} y={18} fontSize={10} textAnchor="middle" fontWeight={d === st ? 700 : 400} fill="currentColor">{['TTF1', 'S100', 'GFAP', 'EMA', 'PAS', 'CD68', 'SYN', 'CK'][i]}</text>)}
          {TRIO.map((x, j) => <g key={x.k}><text x={4} y={43 + j * 30} fontSize={10.5} fill="currentColor">{['Pituicytoma', 'Granular cell', 'Oncocytoma', 'Normal back lobe', 'Lung metastasis', 'Pituitary tumor'][j]}</text>{PAN.map((d, i) => { const v = x.r[d]; const k = v === '-' ? 0 : v === '+' ? 1 : 0.5; return <g key={d}><rect x={132 + i * 28} y={28 + j * 30} width={24} height={24} rx={5} fill={k ? hsl(28, 65, 42) : 'transparent'} fillOpacity={k} stroke="currentColor" strokeOpacity={d === st ? 1 : 0.25} strokeWidth={d === st ? 2 : 1} /><text x={144 + i * 28} y={44 + j * 30} fontSize={11} textAnchor="middle" fill="currentColor">{k === 1 ? '+' : k ? '±' : '-'}</text></g>; })}</g>)}</svg></div>
        <Note>In 266 published cases: pituicytoma 51%, granular cell tumor 26%, oncocytoma 18%, the rest ependymal. About 16% recurred. ± means patchy, in grains or only in axons.</Note>
      </div> : <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Scope key={q.seed} tissue={t.k} seed={q.seed + 1} start={HIGH} stains={['he', ...dyes]} stain={s2} onStain={setS2} labels={!!q.guess} title="Unknown from the back of the sella" /></div>
        <div className="min-w-0 space-y-3">
          {!q.guess && <div><div className="mb-1 text-sm font-medium">Order a stain ({dyes.length} used)</div><div className="flex flex-wrap gap-1.5">{PAN.map((d) => <Chip key={d} on={dyes.includes(d)} onClick={() => { if (!dyes.includes(d)) setDyes([...dyes, d]); setS2(d); }}>{STAINS[d].name}</Chip>)}</div></div>}
          {dyes.length > 0 && <Rows rows={dyes.map((d) => [STAINS[d].name, word(t.r[d])])} />}
          <Guess q={q} ask="What is it?" options={TRIO.map((x) => ({ v: x.k, l: x.l }))} right={t.k} />
          {!q.guess && dyes.length > 0 && <p className="text-sm" aria-live="polite">{`${fit.length} of 6 still ${fit.length === 1 ? 'fits' : 'fit'} your stains.`}</p>}
          {q.guess && <><Verdict tone={q.guess === t.k ? 'ok' : 'stop'} title={t.l}>{t.why}</Verdict><p className="text-sm"><span className="font-semibold">Report line:</span> {t.line}</p><Next onClick={() => { q.next(); setDyes([]); setS2('he'); }}>Next unknown</Next></>}
        </div>
      </div>}
    </Frame>
  );
}

/* ───────────── 3c. a child with a thick stalk ───────────── */
function Stalk({ pit, chi }: { pit: number; chi: number }) {
  const u = 9; const a = (chi * u) / 2, b = (pit * u) / 2;
  return <svg viewBox="0 0 360 214" className="h-auto w-full" role="img" aria-label={`Stalk ${chi} mm at the chiasm and ${pit} mm at the gland`}><title>{`Stalk ${chi} mm at the chiasm and ${pit} mm at the gland`}</title>
    <path d="M30 24C90 52 130 52 160 50H200C230 52 270 52 330 24V6H30Z" fill={hsl(345, 40, 76)} fillOpacity={0.6} /><path d="M80 190C80 160 120 148 180 148C240 148 280 160 280 190C280 206 80 206 80 190Z" fill={hsl(20, 62, 64)} />
    <path d={`M${180 - a} 50C${180 - a} 92 ${180 - b} 110 ${180 - b} 152H${180 + b}C${180 + b} 110 ${180 + a} 92 ${180 + a} 50Z`} fill={hsl(pit >= 3 || chi >= 4 ? 340 : 20, 60, 52)} />
    <g stroke="currentColor"><path d={`M${180 - a} 62H${180 + a}M${180 - b} 142H${180 + b}`} strokeWidth={2} /><path d="M166.5 176H193.5" strokeWidth={2} /></g>
    <g fontSize={11} fill="currentColor"><text x={236} y={66}>{`${chi.toFixed(1)} mm (limit 4)`}</text><text x={236} y={140}>{`${pit.toFixed(1)} mm (limit 3)`}</text><text x={60} y={40}>floor of the brain</text><text x={180} y={194} textAnchor="middle" fill="hsl(20 30% 10%)">3 mm to scale</text></g></svg>;
}
const STEP: Record<ReturnType<typeof stalk>, { tone: 'ok' | 'warn' | 'stop' | 'info'; l: string; say: string }> = {
  normal: { tone: 'ok', l: 'Within the limits', say: 'No tumor work-up for the number alone.' }, border: { tone: 'info', l: 'Borderline with symptoms', say: 'Treat as unclear: markers in blood and a repeat scan.' }, watch: { tone: 'warn', l: 'Abnormal: search and watch', say: 'AFP and hCG in blood, a check of skin, bones, ears and hormones, MRI again in 3 months.' }, biopsy: { tone: 'stop', l: 'Discuss a biopsy', say: 'Size, growth or loss of vision. Plan it with the team that will treat the answer. Ask for OCT4, CD1a and keratin.' },
};
const KNOW = { germinoma: { l: 'Germinoma', k: 'germinoma', s: 'oct4', say: 'OCT4 lights up the large cells. Inflammation around them can hide them.' }, lch: { l: 'Langerhans cell histiocytosis', k: 'se-lch', s: 'cd1a', say: 'CD1a and CD207. The skin could have given the answer with less risk.' }, stable: { l: 'Never grew, no cause found', k: 'hypophysitis', s: 'he', say: 'Scans stay the same over 3 years. A biopsy would have risked hormones for little.' } };
function StalkTool() {
  const [mode, setMode] = useState<'rule' | 'child'>('rule'); const [p, setP] = useState(4.1); const [c, setC] = useState(3.5); const [di, setDi] = useState(true); const [gr, setGr] = useState(false); const [vi, setVi] = useState(false); const [seed, setSeed] = useState(1); const [visit, setVisit] = useState(0); const [end, setEnd] = useState(false); const [score, setScore] = useState<[number, number]>([0, 0]);
  const k = useMemo(() => childCourse(seed), [seed]); const dates = mriDates(36); const m = dates[Math.min(visit, dates.length - 1)]; const grown = k.at(m) - k.start >= 0.8; const adv = mode === 'rule' ? stalk(p, c, { di, grows: gr, vision: vi }) : stalk(k.at(m), 3.2, { di: true, grows: grown, vision: false }); const A = STEP[adv]; const done = end || visit >= dates.length - 1; const right = end ? adv === 'biopsy' : k.cause === 'stable'; const X = KNOW[k.cause]; const fresh = () => { setSeed(seed + 1); setVisit(0); setEnd(false); };
  const act = (b: boolean) => { if (done) return; if (b) { setEnd(true); setScore([score[0] + (adv === 'biopsy' ? 1 : 0), score[1] + 1]); return; } const v = visit + 1; setVisit(v); if (v >= dates.length - 1) setScore([score[0] + (k.cause === 'stable' ? 1 : 0), score[1] + 1]); };
  return (
    <Frame id="stalk-child" title="The child who drinks all night" sub="Diabetes insipidus and a thick stalk. Learn the limits, then follow generated children and choose when to cut." src={['se-stalk', 'se-ttf']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'rule', l: 'The limits' }, { v: 'child', l: 'Follow a child' }]} onChange={setMode} />
      {mode === 'rule' ? <div className="mt-3 grid gap-4 md:grid-cols-2"><div className="min-w-0 space-y-3"><Stalk pit={p} chi={c} /><Slider label="Width at the gland" value={p} min={1} max={10} step={0.1} unit=" mm" onChange={setP} /><Slider label="Width at the chiasm" value={c} min={1} max={10} step={0.1} unit=" mm" onChange={setC} /><div className="grid gap-2 sm:grid-cols-2"><Toggle label="Diabetes insipidus" on={di} onChange={setDi} /><Toggle label="Grew since the last MRI" on={gr} onChange={setGr} /><Toggle label="Vision is failing" on={vi} onChange={setVi} /></div></div>
        <div className="min-w-0 space-y-3"><Verdict tone={A.tone} title={A.l}>{A.say}</Verdict><Crowd n={100} title="Causes in 100 children with a thick stalk, diabetes insipidus or both" groups={CAUSES.map(([label, v, hue]) => ({ label, count: label === 'Other' ? 7 : v, hue }))} /><Note>Under age 19. Published shares, rounded to whole children: histiocytosis 16.1%, germ cell tumor 13.1%, craniopharyngioma 12.3%.</Note>
          <div><div className="mb-1 text-sm font-medium">MRI dates while nothing changes</div><svg viewBox="0 0 360 58" className="h-auto w-full" role="img" aria-label="MRI at 0, 3, 6, 12, 18, 24, 30 and 36 months, then yearly"><title>MRI at 0, 3, 6, 12, 18, 24, 30 and 36 months, then yearly</title><path d="M14 22H346" stroke="currentColor" strokeOpacity={0.5} />{mriDates(60).map((d) => <g key={d}><circle cx={14 + d * 5.4} cy={22} r={6} fill={hsl(d <= 6 ? 0 : d <= 36 ? 40 : 200)} stroke="currentColor" />{![3].includes(d) && <text x={14 + d * 5.4} y={44} fontSize={10.5} textAnchor="middle" fill="currentColor">{d}</text>}</g>)}<text x={346} y={56} fontSize={10} textAnchor="end" fill="currentColor">months</text></svg></div></div></div>
        : <div className="mt-3 grid gap-4 md:grid-cols-2"><div className="min-w-0 space-y-3"><p className="text-sm"><span className="font-semibold">{`${k.girl ? 'Girl' : 'Boy'}, ${k.age} years.`}</span> {`Diabetes insipidus. ${k.clue} AFP and hCG are normal.`}</p>
          <Plot h={200} x={[0, 36]} y={[0, 12]} xTicks={[0, 3, 6, 12, 18, 24, 30, 36]} yTicks={[0, 3, 6.5, 9, 12]} xLabel="Months after the first MRI" yLabel="Stalk at the gland, mm" title="Width of the stalk over time">{(sx, sy) => <><rect x={sx(0)} width={sx(36) - sx(0)} y={sy(12)} height={sy(6.5) - sy(12)} fill={hsl(0)} fillOpacity={0.14} /><line x1={sx(0)} x2={sx(36)} y1={sy(3)} y2={sy(3)} stroke="currentColor" strokeDasharray="4 4" strokeOpacity={0.6} /><path d={pathOf(dates.slice(0, visit + 1).map((d) => [d, k.at(d)]), sx, sy)} fill="none" stroke={hsl(340)} strokeWidth={2.5} />{dates.slice(0, visit + 1).map((d) => <circle key={d} cx={sx(d)} cy={sy(k.at(d))} r={5} fill={hsl(340)} stroke="currentColor" />)}</>}</Plot><Stalk pit={k.at(m)} chi={3.2} /></div>
          <div className="min-w-0 space-y-3"><div className="flex items-baseline justify-between text-sm"><span className="font-medium">{`Month ${m}: ${k.at(m).toFixed(1)} mm`}</span><span className="text-xs text-muted-foreground" aria-live="polite">{`${score[0]} of ${score[1]} well timed`}</span></div>
            {!done && <div className="flex flex-wrap gap-2"><Button onClick={() => act(false)}>{`Scan again at month ${dates[visit + 1]}`}</Button><Button variant="outline" onClick={() => act(true)}>Biopsy now</Button></div>}
            {done && <><Verdict tone={right ? 'ok' : 'warn'} title={`${X.l}${end ? `, biopsy at month ${m}` : ''}`}>{`${end ? (adv === 'biopsy' ? 'The stalk had grown or passed 6.5 mm: the right moment.' : 'Too early: small and not growing. Small biopsies of a thin stalk often give no answer and can cost hormones.') : k.cause === 'stable' ? 'You waited well.' : 'You waited too long: growth called for tissue earlier.'} ${X.say}`}</Verdict>{k.cause !== 'stable' && <Slide tissue={X.k} seed={seed} stain={X.s} view={MID} title={`${X.l}, ${STAINS[X.s].name}`} />}<Next onClick={fresh}>Next child</Next></>}
            {!done && <Verdict tone={A.tone} title="What the consensus says now">{A.say}</Verdict>}<Note>Growth rates are made up for teaching. The limits and scan dates follow the consensus.</Note></div></div>}
    </Frame>
  );
}

export const TOOLS_SE: Record<string, () => ReactElement> = {
  'lineage-tree': () => <TreeTool />,
  'reticulin-break': () => <NetTool />,
  'granule-read': () => <GranuleTool />,
  'aggressive-flag': () => <FlagTool />,
  'two-cranios': () => <CranioTool />,
  'keratin-ladder': () => <LadderTool />,
  'cranio-response': () => <ResponseTool />,
  'sella-map': () => <MapTool />,
  'ttf1-trio': () => <TrioTool />,
  'stalk-child': () => <StalkTool />,
};
