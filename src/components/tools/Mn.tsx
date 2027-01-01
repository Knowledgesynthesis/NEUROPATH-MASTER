/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Check, Shuffle, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { Crowd } from '@/components/care/Crowd';
import { Scope } from '@/components/micro/Scope';
import { Slide, type Hit } from '@/components/micro/Slide';
import { TISSUES, field } from '@/micro';
import { count, type View } from '@/micro/tissue';
import { STAINS, stain as dyeOf } from '@/micro/stains';
import { makeAntlerMening, makeEdge, makeGrade, makeSft, type Edge } from '@/micro/recipes/mn';
import { pathOf } from '@/lib/plot';
import { rng } from '@/lib/skin';
import { clamp, cn, wordTone } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import { AREA4, BLANK, LINEUP, PANEL, WHO_NAME, askTest, cimpact8, fieldsFor, freeByMedian, freeThrough, gradeCase, minors, perMm2, sftGrade, weigh, who21, type GradeIn, type GradeOut, type Sub, type Who } from '@/lib/clinical/mn';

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
/** n different items, the right one among them, in a mixed order that depends on the seed */
function mixed<T>(all: readonly T[], right: T, n: number, seed: number): T[] { const R = rng(seed * 97 + 5); const rest = all.filter((x) => x !== right); for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; } const out = rest.slice(0, n - 1); out.splice(Math.floor(R() * n), 0, right); return out; }
const Note = ({ children }: { children: ReactNode }) => <p className="text-xs text-muted-foreground">{children}</p>;

/* ───────────── 1a. twelve faces ───────────── */
interface Pat { k: string; l: string; gene: string; floor: string; clue: string; trap: string; zoom: number; stain: string }
const PATS: Pat[] = [
  { k: 'mn-syncytial', l: 'Meningothelial', gene: 'AKT1, TRAF7, SMO at the skull base', floor: 'none', clue: 'Lobules in one shared pink sheet, holes in the nuclei.', trap: 'A tiny biopsy can pass for carcinoma. Look for holes in nuclei.', zoom: 380, stain: 'sstr2' },
  { k: 'mening-fibrous', l: 'Fibrous', gene: 'NF2 with 22q loss', floor: 'none', clue: 'Spindle cells in bundles with ropes of collagen and hardly a whorl.', trap: 'S100 is positive in about a third. Use SOX10 to exclude schwannoma.', zoom: 720, stain: 'sox10' },
  { k: 'meningo', l: 'Transitional', gene: 'NF2 with 22q loss', floor: 'none', clue: 'Whorls side by side, a few with a calcium ball in the center.', trap: 'None: this is the textbook picture.', zoom: 720, stain: 'ema' },
  { k: 'mening-psammoma', l: 'Psammomatous', gene: 'NF2 with 22q loss', floor: 'none', clue: 'Calcium balls with rings crowd out the cells.', trap: 'Hard to cut: ask for gentle decalcification and keep a soft block for molecular tests.', zoom: 720, stain: 'sstr2' },
  { k: 'mening-secretory', l: 'Secretory', gene: 'TRAF7 plus KLF4', floor: 'none', clue: 'Bright pink globules in small lumens.', trap: 'Keratin is positive round the globules. That is not carcinoma.', zoom: 380, stain: 'pas' },
  { k: 'mening-microcystic', l: 'Microcystic', gene: 'usually not NF2', floor: 'none', clue: 'Thin stretched processes round empty spaces, like a cobweb.', trap: 'Can pass for a low-grade glioma. GFAP is negative.', zoom: 380, stain: 'gfap' },
  { k: 'mn-angiomatous', l: 'Angiomatous', gene: 'no single gene', floor: 'none', clue: 'Glassy vessels fill more than half of the area.', trap: 'Can pass for hemangioblastoma. Inhibin is negative.', zoom: 720, stain: 'inhibin' },
  { k: 'mn-lympho', l: 'Lymphoplasmacyte-rich', gene: 'none typical', floor: 'none', clue: 'Pale nests nearly lost in lymphocytes and plasma cells.', trap: 'Called "inflammation" when nobody stains for SSTR2A.', zoom: 720, stain: 'sstr2' },
  { k: 'mening-chordoid', l: 'Chordoid', gene: 'none constant', floor: 'grade 2', clue: 'Cords of pink cells in blue mucin.', trap: 'Chordoma looks alike, but its nuclei hold brachyury.', zoom: 380, stain: 'brachy' },
  { k: 'mening-clear', l: 'Clear cell', gene: 'SMARCE1', floor: 'grade 2', clue: 'Round clear cells without whorls, and solid blocks of collagen.', trap: 'Kidney cancer looks alike, but it is PAX8 and keratin positive.', zoom: 380, stain: 'pas' },
  { k: 'mening-papillary', l: 'Papillary', gene: 'BAP1, PBRM1', floor: 'none since 2021', clue: 'Cells hang on vessels and fall apart in between.', trap: 'No automatic grade 3 any more. Search for other high-grade features.', zoom: 720, stain: 'ema' },
  { k: 'mening-rhabdoid', l: 'Rhabdoid', gene: 'BAP1', floor: 'none since 2021', clue: 'Nucleus at the edge, big nucleolus, pink ball in the cell body.', trap: 'INI1 is kept, which argues against AT/RT.', zoom: 380, stain: 'ini1' },
];
const PAT = Object.fromEntries(PATS.map((p) => [p.k, p]));
function PatternsTool() {
  const [mode, setMode] = useState<'see' | 'quiz'>('see'); const [k, setK] = useState('meningo'); const [seed, setSeed] = useState(1); const q = useQuiz<string>(3);
  const right = PATS[(q.seed * 5 + 3) % PATS.length]; const opts = mixed(PATS.map((p) => p.k), right.k, 4, q.seed).map((v) => ({ v, l: PAT[v].l })); const p = mode === 'see' ? PAT[k] : right; const sd = mode === 'see' ? seed : q.seed + 20;
  const view: View = p.zoom < 720 ? { x: 170, y: 127, w: p.zoom } : { x: 0, y: 0, w: 720 };
  return (
    <Frame id="mening-patterns" title="Twelve faces of one tumor" sub="Learn the patterns, then name fresh ones. Every slide is generated: a model of the look, not a photograph." src={['mn-who21', 'mn-clark', 'mn-po']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'see', l: 'Learn' }, { v: 'quiz', l: 'Name it' }]} onChange={setMode} />
      {mode === 'see' && <div className="mt-3 flex flex-wrap gap-1.5">{PATS.map((x) => <Chip key={x.k} on={x.k === k} onClick={() => setK(x.k)}>{x.l}</Chip>)}</div>}
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Scope key={`${p.k}-${mode}-${sd}`} tissue={p.k} seed={sd} start={view} labels={mode === 'see' || !!q.guess} title={mode === 'see' ? p.l : 'Mystery meningioma'} stains={mode === 'quiz' && !q.guess ? ['he', 'pas', 'sstr2'] : undefined} /></div>
        <div className="min-w-0 space-y-3">
          {mode === 'quiz' && <Guess q={q} ask="Which pattern?" options={opts} right={right.k} />}
          {(mode === 'see' || q.guess) ? <>
            <Verdict tone={mode === 'see' ? 'info' : q.guess === right.k ? 'ok' : 'warn'} title={p.l}>{p.clue}</Verdict>
            <Rows rows={[['Usual gene', p.gene], ['Sets a minimum grade?', p.floor], ['Stain to try next', STAINS[p.stain].name]]} />
            <p className="text-sm"><span className="font-semibold">Trap:</span> {p.trap}</p>
            {p.floor === 'grade 2' && <Note>The other way into a grade is the count and the molecules: see <Go id="meningioma-grade">grading</Go>.</Note>}
          </> : <Note>Start at low power for the architecture, then go to high power for the cell. PAS and SSTR2A are free.</Note>}
          {mode === 'see' ? <Next onClick={() => setSeed((s) => s + 1)}>Another tumor of this type</Next> : q.guess && <Next onClick={q.next} />}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1b. the gene follows the place ───────────── */
interface Site { id: string; l: string; x: number; y: number; r: number; nf2: boolean; genes: string; slide: string; why: string; view: 'base' | 'side' }
const SITES: Site[] = [
  { id: 'olf', l: 'Olfactory groove', x: 130, y: 62, r: 12, nf2: false, genes: 'SMO, AKT1, TRAF7', slide: 'mn-syncytial', why: 'Front and midline. SMO-mutant tumors clustered here.', view: 'base' },
  { id: 'sell', l: 'Around the sella', x: 130, y: 122, r: 12, nf2: false, genes: 'TRAF7, KLF4, AKT1', slide: 'mening-secretory', why: 'Middle of the base: most tumors here keep NF2.', view: 'base' },
  { id: 'wing', l: 'Outer sphenoid wing', x: 42, y: 108, r: 12, nf2: true, genes: 'NF2 with 22 loss', slide: 'meningo', why: 'Away from the midline the base behaves like the convexity.', view: 'base' },
  { id: 'cpa', l: 'Cerebellopontine angle', x: 66, y: 180, r: 12, nf2: true, genes: 'NF2 with 22 loss', slide: 'mening-fibrous', why: 'Posterior skull base: NF2 territory.', view: 'base' },
  { id: 'cer', l: 'Over the cerebellum', x: 188, y: 212, r: 12, nf2: true, genes: 'NF2 with 22 loss', slide: 'mening-fibrous', why: 'Nearly all posterior and cerebellar tumors had NF2 or chromosome 22 loss.', view: 'base' },
  { id: 'cvx', l: 'Convexity', x: 322, y: 48, r: 13, nf2: true, genes: 'NF2 with 22 loss', slide: 'meningo', why: 'Hemispheric tumors are mostly NF2 tumors, and more of them are higher grade.', view: 'side' },
  { id: 'spi', l: 'Spine', x: 346, y: 218, r: 11, nf2: true, genes: 'NF2 with 22 loss; SMARCE1 if clear cell', slide: 'mening-psammoma', why: 'Spinal tumors are NF2 tumors and often full of psammoma bodies. In a child think of clear cell.', view: 'side' },
];
function PlaceTool() {
  const [id, setId] = useState('sell'); const s = SITES.find((x) => x.id === id) ?? SITES[0]; const q = useQuiz<'nf2' | 'mid'>(4); const t = SITES[(q.seed * 3 + 1) % SITES.length]; const [mode, setMode] = useState<'see' | 'quiz'>('see'); const quiz = mode === 'quiz'; const shown = quiz ? t : s; const open = !quiz || !!q.guess; const hue = (x: Site) => (x.nf2 ? 200 : 30);
  return (
    <Frame id="gene-by-place" title="The gene follows the place" sub="Skull base from above, and the head from the side. Tap a tumor." src={['mn-clark', 'mn-who21']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'see', l: 'Explore' }, { v: 'quiz', l: 'Guess the driver' }]} onChange={setMode} />
      <div className="mt-3 grid gap-4 md:grid-cols-[3fr_2fr]">
        <div className="min-w-0">
          <svg viewBox="0 0 430 270" className="h-auto w-full" role="group" aria-label="Meningioma sites and their usual genes">
            <title>Meningioma sites and their usual genes</title>
            <g stroke="currentColor" fill="none" className="text-muted-foreground">
              <path d="M130 14C196 14 236 66 238 130C240 206 190 254 130 254C70 254 20 206 22 130C24 66 64 14 130 14Z" className="fill-muted" strokeWidth={4} />
              <path d="M28 104C62 84 96 96 116 108M232 104C198 84 164 96 144 108" strokeWidth={3} /><path d="M44 196C72 168 96 152 118 144M216 196C188 168 164 152 142 144" strokeWidth={3} />
              <ellipse cx={130} cy={114} rx={13} ry={8} strokeWidth={2} /><ellipse cx={130} cy={196} rx={18} ry={22} strokeWidth={2} /><path d="M122 34V72M138 34V72" strokeWidth={1.5} strokeDasharray="3 3" />
              <path d="M268 150C254 84 292 34 340 36C392 38 420 84 408 128C402 152 384 160 372 164L366 262M268 150C280 166 312 166 332 168L328 262" strokeWidth={3} className="fill-muted" />
            </g>
            <g fontSize={11} fill="currentColor" className="text-muted-foreground"><text x={130} y={9} textAnchor="middle">front</text><text x={130} y={268} textAnchor="middle">back</text><text x={130} y={234} textAnchor="middle" fontSize={10}>foramen magnum</text><text x={338} y={24} textAnchor="middle">side view</text></g>
            {SITES.map((x) => { const on = x.id === shown.id; const dim = quiz && !on; return <g key={x.id} role="button" tabIndex={quiz ? -1 : 0} aria-label={x.l} aria-pressed={on} onClick={() => !quiz && setId(x.id)} onKeyDown={(e) => { if (!quiz && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setId(x.id); } }} className={quiz ? '' : 'cursor-pointer'} opacity={dim ? 0.25 : 1}><circle cx={x.x} cy={x.y} r={x.r + 5} fill="transparent" /><circle cx={x.x} cy={x.y} r={x.r} fill={open || dim ? hsl(hue(x)) : hsl(0, 0, 55)} stroke="currentColor" strokeWidth={on ? 3 : 1} />{(open || dim) && <text x={x.x} y={x.y + 3.8} fontSize={10} fontWeight={700} textAnchor="middle" fill="hsl(0 0% 100%)">{x.nf2 ? 'N' : 'T'}</text>}</g>; })}
          </svg>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs"><span><b style={{ color: wordTone(hsl(200)) }}>N</b> NF2 and chromosome 22 loss</span><span><b style={{ color: wordTone(hsl(30)) }}>T</b> TRAF7, KLF4, AKT1, SMO</span></div>
        </div>
        <div className="min-w-0 space-y-3">
          {quiz ? <Guess q={q} ask={`Tumor at this site: ${t.l}. Which group?`} options={[{ v: 'nf2', l: 'NF2 and 22 loss' }, { v: 'mid', l: 'TRAF7, KLF4, AKT1 or SMO' }]} right={t.nf2 ? 'nf2' : 'mid'} /> : <div className="flex flex-wrap gap-1.5">{SITES.map((x) => <Chip key={x.id} on={x.id === id} onClick={() => setId(x.id)}>{x.l}</Chip>)}</div>}
          {open && <><Verdict tone={quiz ? (q.guess === (t.nf2 ? 'nf2' : 'mid') ? 'ok' : 'warn') : 'info'} title={`${shown.l}: ${shown.genes}`}>{shown.why}</Verdict><Slide tissue={shown.slide} seed={2} view={{ x: 120, y: 90, w: 420 }} title={`A pattern often seen with this site: ${TISSUES[shown.slide]?.name ?? ''}`} /><Note>{TISSUES[shown.slide]?.name}: a fitting pattern, not a rule.</Note></>}
          {quiz && q.guess && <Next onClick={q.next}>Next site</Next>}
        </div>
      </div>
      <div className="mt-4"><div className="mb-1 text-sm font-medium">How often in 300 meningiomas</div>
        <svg viewBox="0 0 360 112" className="h-auto w-full max-w-xl" role="img" aria-label="Share of 300 meningiomas with each gene"><title>Share of 300 meningiomas with each gene</title>
          {([['NF2', 108, 200], ['TRAF7', 72, 30], ['AKT1 E17K', 38, 30], ['KLF4 K409Q', 31, 30], ['SMO', 11, 30]] as [string, number, number][]).map(([l, n, h], i) => <g key={l} transform={`translate(0 ${i * 22})`}><text x={84} y={15} fontSize={11} textAnchor="end" fill="currentColor">{l}</text><rect x={90} y={4} width={(n / 300) * 480} height={14} rx={3} fill={hsl(h)} /><text x={96 + (n / 300) * 480} y={15} fontSize={11} fill="currentColor">{`${n} (${Math.round((n / 300) * 100)}%)`}</text></g>)}
        </svg><Note>Genes overlap: KLF4 almost always came with TRAF7. Children are different: in 37 patients none of the TRAF7, KLF4, AKT1 or SMO hotspots was found.</Note></div>
    </Frame>
  );
}

/* ───────────── 1c. one stain on four tumors ───────────── */
const FOUR: { k: string; l: string; id: string }[] = [{ k: 'mening-fibrous', l: 'Fibrous meningioma', id: 'm' }, { k: 'schwann', l: 'Schwannoma', id: 's' }, { k: 'sft', l: 'Solitary fibrous tumor', id: 'f' }, { k: 'mn-dural-met', l: 'Carcinoma metastasis', id: 'c' }];
const DUEL: { s: string; say: string }[] = [
  { s: 'he', say: 'Bundles, gaping vessels, nests: each picture hints, and each can lie.' }, { s: 'sstr2', say: 'Only the meningioma glows at its membranes: 95.2% sensitive, 92% specific.' }, { s: 'ema', say: 'Meningioma is patchy, carcinoma is strong. EMA alone cannot split those two.' },
  { s: 'sox10', say: 'Only the schwannoma: 94.3% sensitive and 100% specific against meningioma.' }, { s: 's100', say: 'Schwannoma everywhere, but a third of meningioma cells too. Weak as a tie-breaker.' }, { s: 'stat6', say: 'Only solitary fibrous tumor, in every nucleus.' }, { s: 'ck', say: 'Carcinoma in every cell. In a meningioma only the secretory type joins in.' },
];
function OrNotTool() {
  const [st, setSt] = useState('he'); const q = useQuiz<string>(2); const right = FOUR[(q.seed * 7 + 1) % 4]; const [seen, setSeen] = useState<string[]>([]); const d = DUEL.find((x) => x.s === st) ?? DUEL[0];
  const shares = FOUR.map((f) => count(field(f.k, 1), dyeOf(st)).share); const ihc = dyeOf(st).group === 'ihc';
  return (
    <Frame id="mening-or-not" title="Meningioma, or one of its doubles?" sub="First see one stain on four tumors at once. Then solve the mystery slide with as few stains as you can." src={['mn-sstr', 'mn-po']}>
      <div className="mb-2 flex flex-wrap gap-1.5" role="group" aria-label="Stain">{DUEL.map((x) => <Chip key={x.s} on={x.s === st} onClick={() => setSt(x.s)}>{STAINS[x.s].name}</Chip>)}</div>
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">{FOUR.map((f, i) => <figure key={f.k} className="min-w-0"><Slide tissue={f.k} stain={st} view={{ x: 200, y: 120, w: 250 }} title={`${f.l}, ${STAINS[st].name}`} /><figcaption className="mt-1 text-xs"><span className="font-semibold">{f.l}</span>{ihc && <span className="text-muted-foreground"> {Math.round(shares[i] * 100)}% of cells</span>}</figcaption></figure>)}</div>
      <p className="mt-2 text-sm" aria-live="polite">{d.say}</p>
      <div className="mt-4 grid gap-4 border-t pt-4 md:grid-cols-2">
        <div className="min-w-0"><Scope key={q.seed} tissue={right.k} seed={q.seed + 30} stains={['he', ...(q.guess ? ['sstr2', 'ema', 'sox10', 's100', 'stat6', 'ck'] : seen)]} labels={!!q.guess} title="Mystery dural tumor" start={{ x: 170, y: 127, w: 380 }} /></div>
        <div className="min-w-0 space-y-3">
          <div><div className="mb-1 text-sm font-medium">Order a stain ({seen.length} used)</div><div className="flex flex-wrap gap-1.5">{['sstr2', 'ema', 'sox10', 's100', 'stat6', 'ck'].map((s) => <Chip key={s} on={seen.includes(s)} disabled={!!q.guess || seen.includes(s)} onClick={() => setSeen((o) => [...o, s])}>{STAINS[s].name}</Chip>)}</div><Note>An ordered stain appears under the mystery slide.</Note></div>
          <Guess q={q} ask="Your diagnosis" options={FOUR.map((f) => ({ v: f.id, l: f.l }))} right={right.id} />
          {q.guess && <><Verdict tone={q.guess === right.id ? 'ok' : 'warn'} title={right.l}>{right.id === 'm' ? 'SSTR2A proves it. Look for the lone whorl with "Show labels".' : right.id === 's' ? 'SOX10 proves it. Rows of nuclei and loose areas were the clue.' : right.id === 'f' ? 'STAT6 proves it. No whorls, and vessels that gape.' : 'Keratin in every cell, then GATA3 for breast. Crisp cell borders were the clue.'} {seen.length > 2 ? 'Two stains are usually enough here.' : seen.length === 0 ? 'You called it on H&E. Prove it before you sign.' : 'Good economy of stains.'}</Verdict><Next onClick={() => { q.next(); setSeen([]); }} /></>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2a. the grading bench ───────────── */
const MINOR: { k: 'crowded' | 'small' | 'nucleoli' | 'sheet' | 'necrosis'; l: string; h: string }[] = [{ k: 'crowded', l: 'More cells', h: 'nuclei nearly touch' }, { k: 'small', l: 'Small cells', h: 'dark patches, almost no cell body' }, { k: 'nucleoli', l: 'Large nucleoli', h: 'seen without the highest lens' }, { k: 'sheet', l: 'Sheeting', h: 'whorls and bundles are gone' }, { k: 'necrosis', l: 'Spontaneous necrosis', h: 'dead pink island' }];
const GLASSES = ['A', 'B', 'C', 'D'];
const gradeWord = (g: GradeOut) => (g.grade === 0 ? 'No grade yet' : `Grade ${g.grade}`);
const gradeTone = (g: number) => (g === 3 ? 'stop' : g === 2 ? 'warn' : g === 1 ? 'ok' : 'info') as 'stop' | 'warn' | 'ok' | 'info';
/** the ruler of mitotic density with both cuts */
function Ruler({ d, label }: { d: number; label: string }) {
  const X = (v: number) => 16 + Math.min(v, 16) * 20.5;
  return (
    <svg viewBox="0 0 360 74" className="h-auto w-full" role="img" aria-label={`${label}: ${d.toFixed(1)} mitoses per square millimeter`}><title>{`${label}: ${d.toFixed(1)} mitoses per square millimeter`}</title>
      <rect x={X(0)} y={30} width={X(2.5) - X(0)} height={14} fill={hsl(150, 55, 45)} /><rect x={X(2.5)} y={30} width={X(12.5) - X(2.5)} height={14} fill={hsl(40, 85, 50)} /><rect x={X(12.5)} y={30} width={X(16) - X(12.5)} height={14} fill={hsl(0, 70, 52)} />
      <g fontSize={10.5} fill="currentColor"><text x={X(2.5)} y={58} textAnchor="middle">2.5</text><text x={X(12.5)} y={58} textAnchor="middle">12.5</text><text x={X(7.5)} y={58} textAnchor="middle">grade 2</text><text x={X(0)} y={70}>grade 1</text><text x={350} y={70} textAnchor="end">grade 3</text></g>
      <path d={`M${X(d)} 28l-6 -9h12z`} fill="currentColor" /><text x={clamp(X(d), 40, 318)} y={14} fontSize={11.5} fontWeight={700} textAnchor="middle" fill="currentColor">{`${d.toFixed(1)}${d > 16 ? ' (off scale)' : ''} per mm²`}</text>
    </svg>
  );
}
function Both({ g }: { g: GradeIn }) {
  const a = who21(g), b = cimpact8(g); const t = askTest(g);
  return (
    <div className="space-y-2" aria-live="polite">
      <div className="grid gap-2 sm:grid-cols-2">{([['WHO 2021', a], ['With cIMPACT-NOW 8 (2025)', b]] as [string, GradeOut][]).map(([l, x]) => <Verdict key={l} tone={gradeTone(x.grade)} title={`${l}: ${gradeWord(x)}`}><ul className="list-disc space-y-0.5 pl-4">{x.why.map((w) => <li key={w}>{w}</li>)}</ul></Verdict>)}</div>
      {a.grade !== b.grade && <p className="text-sm">The two systems disagree here. Name the system in your report.</p>}
      {t.length > 0 && <p className="text-sm"><span className="font-semibold">Ask for 1p, 22q, NF2, TERT and CDKN2A/B:</span> {t.join('; ')}.</p>}
    </div>
  );
}
function BenchCase() {
  const [seed, setSeed] = useState(1); const c = useMemo(() => gradeCase(seed), [seed]); const [gl, setGl] = useState(0); const [marks, setMarks] = useState<{ gl: number; x: number; y: number; real: boolean }[]>([]); const [feat, setFeat] = useState<string[]>([]); const [say, setSay] = useState('Tap every mitosis. Go to medium power first.'); const [pick, setPick] = useState<number | null>(null); const [score, setScore] = useState([0, 0]);
  const f = c.g; const makes = useMemo(() => GLASSES.map((_, i) => makeGrade({ sheet: f.sheet, small: f.small, nucleoli: f.nucleoli, crowded: f.crowded, necrosis: f.necrosis && i === c.seed % 4, mitoses: c.per[i], decoys: 1 + ((c.seed + i) % 3) })), [c, f]);
  const key = `mn-grade-${c.seed}-${gl}`; const sd = c.seed * 4 + gl; const fd = field(key, sd, makes[gl]); const open = pick !== null; const mine = marks.filter((m) => m.gl === gl);
  const tap = (h: Hit) => { if (open) return; const k = h.cell; if (!k) { setSay('No cell there.'); return; } const old = marks.find((m) => m.gl === gl && m.x === k.x && m.y === k.y); if (old) { setMarks((o) => o.filter((m) => m !== old)); setSay('Mark removed.'); return; } const real = k.k.name === 'mitosis', pyk = k.k.name.startsWith('shrunken'); if (!real && !pyk) { setSay('That nucleus still has its membrane and pale chromatin: not a mitosis.'); return; } setMarks((o) => [...o, { gl, x: k.x, y: k.y, real }]); setSay('Marked. You will see at the end whether it was a mitosis.'); };
  const truth = cimpact8(f); const d = perMm2(marks.length, AREA4); const missed = open ? fd.cells.filter((k) => k.k.name === 'mitosis' && !mine.some((m) => m.x === k.x && m.y === k.y)) : []; const hit = marks.filter((m) => m.real).length, wrong = marks.length - hit;
  const call = (v: number) => { if (open) return; setPick(v); setScore(([a, n]) => [a + (v === truth.grade ? 1 : 0), n + 1]); }; const next = () => { setSeed((s) => s + 1); setMarks([]); setFeat([]); setPick(null); setGl(0); setSay('New tumor. Tap every mitosis.'); };
  const same = MINOR.every((m) => feat.includes(m.k) === f[m.k]);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-center gap-1.5 text-sm"><span>Hot spot, glass</span>{GLASSES.map((g, i) => <Chip key={g} on={gl === i} onClick={() => setGl(i)}>{`${g} (${marks.filter((m) => m.gl === i).length})`}</Chip>)}</div>
        <Scope key={key} tissue={key} make={makes[gl]} seed={sd} labels={open} onPick={tap} stains={['he', 'ki67']} title={`Glass ${GLASSES[gl]} of the hot spot`} marks={[...mine.map((m) => ({ x: m.x, y: m.y, r: 11, hue: open ? (m.real ? 150 : 0) : 210, label: open ? (m.real ? 'yes' : 'pyknotic') : undefined })), ...missed.map((k) => ({ x: k.x, y: k.y, r: 11, hue: 35, label: 'missed' }))]} />
        <p className="min-h-[2.5rem] text-sm" aria-live="polite">{say}</p>
      </div>
      <div className="min-w-0 space-y-3">
        <Ruler d={d} label="Your count" /><Note>{marks.length} marked on four glasses of 0.39 mm² = 1.56 mm², the area grading asks for.</Note>
        <div><div className="mb-1 text-sm font-medium">Which minor features do you see? ({feat.length} of 5)</div><div className="flex flex-wrap gap-1.5">{MINOR.map((m) => <Chip key={m.k} on={feat.includes(m.k)} disabled={open} tone={open ? (feat.includes(m.k) === f[m.k] ? (f[m.k] ? 'right' : undefined) : 'wrong') : undefined} onClick={() => setFeat((o) => (o.includes(m.k) ? o.filter((v) => v !== m.k) : [...o, m.k]))}>{m.l}</Chip>)}</div></div>
        <div className="rounded-xl bg-muted/60 p-3 text-sm"><span className="font-semibold">From the lab and the edge block:</span> brain present, not invaded. {f.tested ? <>TERT promoter {f.tert ? <b>mutated</b> : 'wild type'}; CDKN2A/B {f.cdkn ? <b>both copies lost</b> : 'intact'}; 1p {f.p1 ? <b>lost</b> : 'intact'}; 22q {f.q22 ? <b>lost</b> : 'intact'}; NF2 {f.nf2 ? <b>variant found</b> : 'no variant'}.</> : 'Molecular tests not done.'}</div>
        <div><div className="mb-1 flex justify-between text-sm"><span className="font-medium">Your grade (cIMPACT-NOW 8)</span><span className="text-xs text-muted-foreground" aria-live="polite">{score[0]} of {score[1]} right</span></div><div className="flex gap-1.5">{[1, 2, 3].map((v) => <Chip key={v} on={pick === v} disabled={open} tone={open ? (v === truth.grade ? 'right' : v === pick ? 'wrong' : undefined) : undefined} onClick={() => call(v)}>{`Grade ${v}`}</Chip>)}</div></div>
        {open && <><p className="text-sm">You found {hit} of {f.mitoses} mitoses{wrong ? ` and marked ${wrong} pyknotic ${wrong === 1 ? 'nucleus' : 'nuclei'}` : ''}. True density: {perMm2(f.mitoses, AREA4).toFixed(1)} per mm². {same ? 'Minor features: all right.' : 'Minor features: red chips differ from the slide.'}</p><Both g={f} /><Next onClick={next}>Next tumor</Next></>}
      </div>
    </div>
  );
}
const SUBS: { v: Sub; l: string }[] = [{ v: 'plain', l: 'Other' }, { v: 'chordoid', l: 'Chordoid' }, { v: 'clear', l: 'Clear cell' }, { v: 'rhabdoid', l: 'Rhabdoid' }, { v: 'papillary', l: 'Papillary' }];
const BUILD: { l: string; v: GradeIn }[] = [
  { l: 'Invasion only, untested', v: { ...BLANK, invasion: true, tested: false } }, { l: 'Bland, 1p and 22q lost', v: { ...BLANK, p1: true, q22: true } }, { l: 'Bland, TERT mutated', v: { ...BLANK, mitoses: 2, tert: true } }, { l: 'Rhabdoid, nothing else', v: { ...BLANK, sub: 'rhabdoid', nucleoli: true, tested: false } }, { l: '5 mitoses', v: { ...BLANK, mitoses: 5, tested: false } },
];
function BenchBuild() {
  const [g, setG] = useState<GradeIn>(BUILD[0].v); const set = (q: Partial<GradeIn>) => setG((o) => ({ ...o, ...q })); const per = Math.round(g.mitoses / 4); const key = `mn-build-${per}-${[g.sheet, g.small, g.nucleoli, g.necrosis, g.crowded].map(Number).join('')}`; const make = useMemo(() => makeGrade({ sheet: g.sheet, small: g.small, nucleoli: g.nucleoli, necrosis: g.necrosis, crowded: g.crowded, mitoses: per }), [g.sheet, g.small, g.nucleoli, g.necrosis, g.crowded, per]);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5 text-xs"><span className="text-muted-foreground">Try:</span>{BUILD.map((p) => <button key={p.l} type="button" onClick={() => setG(p.v)} className="rounded-full border px-2.5 py-1 font-medium transition hover:border-primary hover:bg-primary/5">{p.l}</button>)}</div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">{g.sub === 'plain' ? <Slide tissue={key} make={make} seed={5} title="The tumor you built, one of four glasses" /> : <Slide tissue={{ chordoid: 'mening-chordoid', clear: 'mening-clear', rhabdoid: 'mening-rhabdoid', papillary: 'mening-papillary' }[g.sub]} seed={3} title={`Meningioma, ${g.sub} pattern`} />}<Ruler d={perMm2(g.mitoses, g.mm2)} label="Density" /><Slider label="Mitoses in 1.56 mm²" value={g.mitoses} min={0} max={30} onChange={(mitoses) => set({ mitoses })} /><Segmented label="Subtype" value={g.sub} options={SUBS} onChange={(sub) => set({ sub })} /></div>
        <div className="min-w-0 space-y-2"><div className="text-sm font-medium">Minor features: {minors(g)} of 5</div><div className="flex flex-wrap gap-1.5">{MINOR.map((m) => <Chip key={m.k} on={g[m.k]} onClick={() => set({ [m.k]: !g[m.k] })}>{m.l}</Chip>)}</div><div className="grid gap-2 sm:grid-cols-2"><Toggle label="Brain invasion" on={g.invasion} onChange={(invasion) => set({ invasion })} /><Toggle label="Frank anaplasia" on={g.anaplastic} onChange={(anaplastic) => set({ anaplastic })} /></div><Toggle label="Molecular tests done" on={g.tested} onChange={(tested) => set({ tested })} />
          {g.tested && <div className="flex flex-wrap gap-1.5">{([['tert', 'TERT promoter mutated'], ['cdkn', 'CDKN2A/B both lost'], ['p1', '1p lost'], ['q22', '22q lost'], ['nf2', 'NF2 variant']] as ['tert' | 'cdkn' | 'p1' | 'q22' | 'nf2', string][]).map(([k, l]) => <Chip key={k} on={g[k]} onClick={() => set({ [k]: !g[k] })}>{l}</Chip>)}</div>}</div>
      </div>
      <Both g={g} />
    </div>
  );
}
function GraderTool() {
  const [m, setM] = useState<'case' | 'build' | 'field'>('case'); const [fn, setFn] = useState(22); const n = fieldsFor(fn); const r = (fn / 40) * 75;
  return (
    <Frame id="mening-grader" title="The grading bench" sub="Count, tick, read the lab sheet, call the grade. Tumors are generated: a teaching model of the published rules, for sporadic tumors in adults." src={['mn-crit', 'mn-cim8', 'mn-who21']}>
      <Segmented label="Mode" value={m} options={[{ v: 'case', l: 'Grade a tumor' }, { v: 'build', l: 'Build one' }, { v: 'field', l: 'My microscope' }]} onChange={setM} />
      <div className="mt-3">{m === 'case' ? <BenchCase /> : m === 'build' ? <BenchBuild /> : (
        <div className="grid gap-4 md:grid-cols-2"><div className="min-w-0"><svg viewBox="0 0 360 190" className="h-auto w-full" role="img" aria-label="Field area of the old and of your microscope"><title>Field area of the old and of your microscope</title><circle cx={95} cy={86} r={0.4514 * 75} fill={hsl(40, 80, 55)} fillOpacity={0.5} stroke="currentColor" /><circle cx={260} cy={86} r={r} fill={hsl(200, 70, 55)} fillOpacity={0.5} stroke="currentColor" /><g fontSize={11} textAnchor="middle" fill="currentColor"><text x={95} y={170}>rule book: 0.16 mm²</text><text x={95} y={184}>10 fields</text><text x={260} y={170}>{`yours: ${(1.6 / n).toFixed(2)} mm²`}</text><text x={260} y={184}>{`${Math.round(n)} fields`}</text></g></svg></div>
          <div className="min-w-0 space-y-3"><Slider label="Field number on your eyepiece" value={fn} min={18} max={26} step={0.5} unit=" mm" onChange={setFn} hint="With a 40 times objective. The number is printed on the eyepiece." /><Verdict tone={Math.round(n) < 10 ? 'warn' : 'ok'} title={`${n.toFixed(1)} of your fields make 1.6 mm²`}>{`Ten of your fields cover ${(16 / n).toFixed(1)} mm². Four mitoses in them would be ${(4 / (16 / n)).toFixed(1)} per mm²${4 / (16 / n) < 2.49 ? ', which is under 2.5: still grade 1 by count.' : '.'}`}</Verdict><Rows rows={[['Grade 2 from', '4 in 1.6 mm² (2.5 per mm²)'], ['Grade 3 from', '20 in 1.6 mm² (12.5 per mm²)']]} /></div></div>
      )}</div>
    </Frame>
  );
}

/* ───────────── 2b. the edge ───────────── */
const EDGES: { v: Edge; l: string; why: string; line: string }[] = [
  { v: 'invade', l: 'Brain invasion', why: 'Ragged tongues and islands lie straight in neuropil. No pia between, and GFAP paints the trapped brain.', line: 'Brain present, invaded. If this is the only finding, hold the grade for 1p, 22q, NF2, TERT and CDKN2A/B.' },
  { v: 'robin', l: 'Virchow-Robin spread', why: 'Tumor follows a vessel down, but the pia wraps it all the way. More common in children.', line: 'Brain present, perivascular extension only, not invaded.' },
  { v: 'push', l: 'Pushing border', why: 'A smooth front with the pia unbroken.', line: 'Brain present, not invaded.' },
  { v: 'nobrain', l: 'No brain on the slide', why: 'The pink band is dura: dense collagen, GFAP negative. Nothing can be said about the brain.', line: 'No brain in the material: invasion cannot be assessed.' },
];
function EdgeTool() {
  const q = useQuiz<Edge>(2); const R = Math.floor(rng(q.seed * 53 + 9)() * 4); const e = EDGES[R]; const make = useMemo(() => makeEdge(e.v), [e]); const key = `mn-edge-${e.v}`; const [st, setSt] = useState('he');
  return (
    <Frame id="brain-invasion" title="Read the brain edge" sub="Every slide is freshly generated. Follow the pia, then switch to GFAP. Call it." src={['mn-cim8']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <div className="min-w-0"><Scope key={q.seed} tissue={key} make={make} seed={q.seed + 6} stains={['he', 'gfap', 'sstr2', 'ema']} stain={st} onStain={setSt} labels={!!q.guess} title="Edge block of a meningioma" /></div>
        <div className="min-w-0 space-y-3">
          <ol className="list-decimal space-y-1 pl-5 text-sm"><li>Is there brain at all?</li><li>Is there a pink line (pia) between tumor and brain, and is it whole?</li><li>Does tumor in the brain surround a vessel?</li><li>GFAP: is brain caught between tumor tongues?</li></ol>
          <Guess q={q} ask="Your call" options={EDGES.map((x) => ({ v: x.v, l: x.l }))} right={e.v} />
          {q.guess && <><Verdict tone={q.guess === e.v ? 'ok' : 'stop'} title={e.l}>{e.why}</Verdict><p className="text-sm"><span className="font-semibold">Report line:</span> {e.line}</p><Next onClick={() => { q.next(); setSt('he'); }} /></>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2c. what is left behind, and what comes back ───────────── */
const SIMP: { n: string; rec: number; say: string }[] = [
  { n: 'I', rec: 8.9, say: 'Tumor, its patch of dura and the diseased bone are out.' }, { n: 'II', rec: 15.8, say: 'Tumor is out. The dura it sat on was burned but left.' }, { n: 'III', rec: 29.2, say: 'Tumor is out. Infiltrated dura or tumor outside it stays.' }, { n: 'IV', rec: 46.7, say: 'Part of the tumor stays.' }, { n: 'V', rec: 46.7, say: 'Only a biopsy or a decompression.' },
];
type Cur = { l: string; hue: number; f: (t: number) => number; at: [number, number]; note: string };
const SETS: { v: string; l: string; src: string; cur: Cur[] }[] = [
  { v: 'p1', l: '1p', src: '1,964 patients. Dots are the published medians.', cur: [{ l: 'Grade 1, 1p whole', hue: 150, f: (t) => freeByMedian(t, 34.54), at: [34.54, 0.5], note: 'median 34.5 years' }, { l: 'Grade 1, 1p lost', hue: 40, f: (t) => freeByMedian(t, 5.83), at: [5.83, 0.5], note: 'median 5.8 years' }, { l: 'Grade 2', hue: 20, f: (t) => freeByMedian(t, 4.48), at: [4.48, 0.5], note: 'median 4.5 years' }, { l: 'Grade 3, 1p lost and 1q gained', hue: 0, f: (t) => freeByMedian(t, 2.27), at: [2.27, 0.5], note: 'median 2.3 years' }] },
  { v: 'simp', l: 'Simpson I or II', src: '901 patients, 716 of them grade 1. Dots: 10-year recurrence 8.5% and 18.8%.', cur: [{ l: 'Simpson I', hue: 150, f: (t) => freeThrough(t, 10, 0.915), at: [10, 0.915], note: '91.5% at 10 years' }, { l: 'Simpson II', hue: 40, f: (t) => freeThrough(t, 10, 0.812), at: [10, 0.812], note: '81.2% at 10 years' }] },
  { v: 'rt', l: 'Radiation, grade 2', src: 'ROAM/EORTC-1308: 157 adults, complete resection. Dots: disease-free at 5 years.', cur: [{ l: 'Radiotherapy', hue: 200, f: (t) => freeThrough(t, 5, 0.799), at: [5, 0.799], note: '79.9% at 5 years' }, { l: 'Observation', hue: 20, f: (t) => freeThrough(t, 5, 0.643), at: [5, 0.643], note: '64.3% at 5 years' }] },
  { v: 'risk', l: 'Risk groups', src: 'RTOG 0539, 165 patients. Dots: 10-year progression-free survival.', cur: [{ l: 'Low: grade 1, watched', hue: 150, f: (t) => freeThrough(t, 10, 0.852), at: [10, 0.852], note: '85.2% at 10 years' }, { l: 'Intermediate, 54 Gy', hue: 40, f: (t) => freeThrough(t, 10, 0.722), at: [10, 0.722], note: '72.2% at 10 years' }, { l: 'High, 60 Gy', hue: 0, f: (t) => freeThrough(t, 10, 0.425), at: [10, 0.425], note: '42.5% at 10 years' }] },
];
function RecurTool() {
  const [s, setS] = useState(1); const [set, setSet] = useState('p1'); const [yr, setYr] = useState(10); const [pick, setPick] = useState(1); const d = SETS.find((x) => x.v === set) ?? SETS[0]; const i = Math.min(pick, d.cur.length - 1); const c = d.cur[i]; const back = (1 - c.f(yr)) * 100; const pts = (f: (t: number) => number) => Array.from({ length: 41 }, (_, k) => [k / 2, f(k / 2) * 100] as [number, number]);
  return (
    <Frame id="simpson-recur" title="What stays behind, and what comes back" sub="Top: the surgeon's part. Bottom: the tumor's part. Curves are drawn at constant risk through published points, so read the dots as data and the lines as a model." src={['mn-simp', 'mn-landry', 'mn-roam', 'mn-rtog']}>
      <div className="grid gap-4 md:grid-cols-2">
        <svg viewBox="0 0 360 190" className="h-auto w-full" role="img" aria-label={`Simpson grade ${SIMP[s].n}`}><title>{`Simpson grade ${SIMP[s].n}`}</title>
          <rect x={10} y={18} width={340} height={30} rx={5} fill={hsl(45, 35, 72)} /><rect x={10} y={50} width={340} height={9} rx={3} fill={hsl(345, 45, 62)} /><path d="M10 110C60 84 110 118 150 128C185 138 220 130 255 112C290 94 325 92 350 104V186H10Z" fill={hsl(335, 45, 78)} />
          {s === 0 && <rect x={120} y={16} width={120} height={46} className="fill-card" />}{s === 0 && <path d="M120 54H240" stroke={hsl(200, 60, 45)} strokeWidth={4} strokeDasharray="7 5" />}
          {s >= 2 && <><path d="M130 48C150 32 205 32 228 48Z" fill={hsl(178, 55, 40)} /><path d="M112 59H248" stroke={hsl(178, 55, 40)} strokeWidth={7} /></>}{s === 1 && <path d="M118 56H242" stroke={hsl(25, 30, 22)} strokeWidth={8} strokeDasharray="5 3" />}
          {s === 3 && <path d="M150 59C148 92 190 110 216 90C232 78 226 66 226 59Z" fill={hsl(178, 55, 40)} />}{s === 4 && <path d="M118 59C104 104 146 134 184 130C232 126 258 94 244 59Z" fill={hsl(178, 55, 40)} />}{s < 4 && <path d="M118 59C104 104 146 134 184 130C232 126 258 94 244 59" fill="none" stroke="currentColor" strokeDasharray="4 4" strokeOpacity={0.6} />}
          <g fontSize={11} fill={hsl(0, 0, 15)}><text x={18} y={37}>bone</text><text x={18} y={176}>brain</text></g><text x={18} y={76} fontSize={11} fill="currentColor">dura</text><text x={342} y={76} fontSize={11} textAnchor="end" fill="currentColor">{s === 0 ? 'dura patched' : s === 1 ? 'dura burned' : 'tumor left'}</text>
        </svg>
        <div className="min-w-0 space-y-3"><Segmented label="Simpson grade of the resection" value={String(s)} options={SIMP.map((x, k) => ({ v: String(k), l: x.n }))} onChange={(v) => setS(Number(v))} /><p className="text-sm" aria-live="polite">{SIMP[s].say}</p><div className="grid grid-cols-2 gap-2"><Stat label="Came back, 1957 series" value={`${SIMP[s].rec}%`} tone={hsl(20)} /><Stat label="Same, modern 10 years" value={s === 0 ? '8.5%' : s === 1 ? '18.8%' : 'not given'} tone={hsl(200)} /></div><Note>1957: 288 patients, grades IV and V counted together. A Simpson grade describes the operation. Write the two kinds of grade apart.</Note></div>
      </div>
      <div className="mt-4 grid gap-4 border-t pt-4 md:grid-cols-2">
        <div className="min-w-0 space-y-2"><Segmented label="Data" value={set} options={SETS.map((x) => ({ v: x.v, l: x.l }))} onChange={(v) => { setSet(v); setPick(0); }} />
          <Plot h={230} x={[0, 20]} y={[0, 100]} xTicks={[0, 5, 10, 15, 20]} yTicks={[0, 25, 50, 75, 100]} xLabel="Years after surgery" yLabel="% free of the tumor" title={`Free of tumor over time: ${d.l}`}>{(sx, sy) => <>{d.cur.map((k, j) => <path key={k.l} d={pathOf(pts(k.f), sx, sy)} fill="none" stroke={hsl(k.hue)} strokeWidth={j === i ? 3.5 : 1.8} strokeOpacity={j === i ? 1 : 0.6} />)}{d.cur.filter((k) => k.at[0] <= 20).map((k) => <circle key={k.l} cx={sx(k.at[0])} cy={sy(k.at[1] * 100)} r={4.5} fill={hsl(k.hue)} stroke="currentColor" />)}<line x1={sx(yr)} x2={sx(yr)} y1={sy(0)} y2={sy(100)} stroke="currentColor" strokeDasharray="4 3" /></>}</Plot><Note>{d.src}{set === 'simp' ? '' : ' Progression-free and disease-free figures count deaths too.'}</Note></div>
        <div className="min-w-0 space-y-3"><div className="flex flex-wrap gap-1.5">{d.cur.map((k, j) => <Chip key={k.l} on={j === i} onClick={() => setPick(j)}><span className="h-2.5 w-2.5 rounded-full" style={{ background: hsl(k.hue) }} />{k.l}</Chip>)}</div><Slider label="Years after surgery" value={yr} min={1} max={20} unit=" years" onChange={setYr} /><Crowd n={100} title={`${Math.round(back)} of 100 no longer free of the tumor at ${yr} years`} groups={[{ count: back, label: `of 100 no longer free of the tumor after ${yr} ${yr === 1 ? 'year' : 'years'}`, hue: c.hue }]} /><Note>{c.l}: {c.note}.{yr > c.at[0] * 1.5 ? ' You are beyond the published point: the curve is a guess here.' : ''}</Note></div>
      </div>
    </Frame>
  );
}

/* ───────────── 3a. the line-up ───────────── */
const SUSPECT: Record<Who, { k: string; site: string; why: string }> = {
  mening: { k: 'mening-fibrous', site: 'dura of the convexity', why: 'SSTR2A on the membranes. A lone whorl was the clue on H&E.' }, sft: { k: 'sft', site: 'tentorium', why: 'STAT6 in every nucleus. Count mitoses and look for necrosis next.' }, schw: { k: 'schwann', site: 'cerebellopontine angle', why: 'SOX10 and diffuse S100, with Verocay bodies.' },
  hb: { k: 'hemangioblastoma', site: 'cerebellum, touching the pia', why: 'Inhibin strong, keratin absent. PAX8 can be weakly positive: do not be fooled. Ask about VHL.' }, rcc: { k: 'rcc-met', site: 'cerebellum', why: 'PAX8 plus keratin, inhibin negative. Cells sit in nests with crisp borders.' }, met: { k: 'mn-dural-met', site: 'dura of the vault', why: 'Keratin in every cell with no PAX8 or brachyury. GATA3 then points to breast.' },
  chordoma: { k: 'chordoma', site: 'clivus, midline', why: 'Brachyury in the nucleus plus keratin.' }, chond: { k: 'chondrosarcoma', site: 'petroclival junction, off the midline', why: 'S100 alone, no keratin, no brachyury. Cartilage on H&E does the rest.' }, mela: { k: 'melanocytoma', site: 'foramen magnum', why: 'HMB45 with SOX10. Exclude a metastasis of skin or eye melanoma.' },
};
type PanelStain = (typeof PANEL)[number];
const GUESTS = ['endothelial cell', 'smooth muscle cell', 'fibroblast', 'lymphocyte', 'melanophage', 'foamy macrophage'];
function LineupTool() {
  const q = useQuiz<Who>(1); const who = LINEUP[Math.floor(rng(q.seed * 71 + 3)() * LINEUP.length)]; const s = SUSPECT[who]; const sd = q.seed + 50; const [seen, setSeen] = useState<PanelStain[]>([]); const [st, setSt] = useState('he'); const fd = field(s.k, sd);
  const own = [...new Set(fd.cells.map((c) => c.k.name))].filter((n) => !GUESTS.includes(n)); const res = seen.map((p) => [p, count(fd, dyeOf(p), own).share] as [PanelStain, number]); const w = weigh(res.map(([p, v]) => [p, v > 0.2])); const order = [...LINEUP].sort((a, b) => w[b] - w[a]); const sure = w[order[0]];
  const add = (p: PanelStain) => { setSeen((o) => (o.includes(p) ? o : [...o, p])); setSt(p); };
  return (
    <Frame id="dural-lineup" title="The dural line-up" sub="Nine suspects, one generated slide. Order stains, watch the bars move, accuse one. The bars weigh published staining rates and start equal: a teaching model, not a real-life probability." src={['mn-sstr', 'mn-hbpax', 'mn-idhc', 'mn-frit']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><p className="mb-2 text-sm"><span className="font-semibold">Site:</span> {s.site}</p><Scope key={q.seed} tissue={s.k} seed={sd} stains={['he', ...seen]} stain={st} onStain={setSt} labels={!!q.guess} title="Mystery tumor of the coverings" start={{ x: 170, y: 127, w: 380 }} /></div>
        <div className="min-w-0 space-y-3">
          <div><div className="mb-1 text-sm font-medium">Order a stain</div><div className="flex flex-wrap gap-1.5">{PANEL.map((p) => <Chip key={p} on={seen.includes(p)} disabled={!!q.guess && !seen.includes(p)} onClick={() => add(p)}>{STAINS[p].name}</Chip>)}</div></div>
          {res.length > 0 && <ul className="flex flex-wrap gap-1.5 text-xs" aria-label="Results">{res.map(([p, v]) => <li key={p} className="rounded-lg bg-muted px-2 py-1"><b>{STAINS[p].name}</b> {v > 0.6 ? 'positive' : v > 0.2 ? 'positive in part' : 'negative'}</li>)}</ul>}
          <svg viewBox="0 0 360 190" className="h-auto w-full" role="img" aria-label={`Best fit so far: ${seen.length ? WHO_NAME[order[0]] : 'all equal'}`}><title>{`Best fit so far: ${seen.length ? WHO_NAME[order[0]] : 'all equal'}`}</title>{LINEUP.map((x, i) => <g key={x} transform={`translate(0 ${i * 21})`}><text x={166} y={14} fontSize={11} textAnchor="end" fill="currentColor">{WHO_NAME[x]}</text><rect x={172} y={4} width={150} height={13} rx={3} className="fill-muted" /><rect x={172} y={4} width={Math.max(1, 150 * w[x])} height={13} rx={3} fill={hsl(40, 85, 50)} /><text x={328} y={14} fontSize={10.5} fill="currentColor">{`${Math.round(w[x] * 100)}%`}</text></g>)}</svg>
          <Guess q={q} ask="Accuse" options={LINEUP.map((v) => ({ v, l: WHO_NAME[v] }))} right={who} />
          {q.guess ? <><Verdict tone={q.guess === who ? 'ok' : 'warn'} title={`${WHO_NAME[who]}, ${seen.length} ${seen.length === 1 ? 'stain' : 'stains'} used`}>{s.why}</Verdict><Next onClick={() => { q.next(); setSeen([]); setSt('he'); }} /></> : seen.length > 0 && <Note>{sure > 0.85 ? 'One suspect is far ahead. Does the H&E agree?' : 'Still open. Choose a stain on which the leaders differ.'}</Note>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3b. antler vessels ───────────── */
function StaghornTool() {
  const [wide, setWide] = useState(11); const [glue, setGlue] = useState(50); const [crowd, setCrowd] = useState(92); const make = useMemo(() => makeSft(wide, glue / 100, crowd), [wide, glue, crowd]); const key = `mn-stag-${wide}-${glue}-${crowd}`;
  const q = useQuiz<'sft' | 'mening'>(2); const right = rng(q.seed * 19 + 1)() < 0.5 ? 'sft' : 'mening'; const mk = useMemo(() => (right === 'sft' ? makeSft(10, 0.4) : makeAntlerMening(10)), [right]);
  return (
    <Frame id="staghorn" title="Antler vessels: a clue, not a proof" sub="Shape a solitary fibrous tumor, then meet the meningioma that wears the same vessels." src={['mn-sftpo', 'mn-frit', 'mn-sstr']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Scope tissue={key} make={make} seed={4} stains={['he', 'stat6', 'cd34', 'retic']} title="Solitary fibrous tumor you shaped" /></div>
        <div className="min-w-0 space-y-3"><Slider label="How wide the vessels gape" value={wide} min={3} max={15} onChange={setWide} unit=" µm" /><Slider label="Ropy collagen" value={glue} min={0} max={100} step={10} onChange={setGlue} unit="%" /><Slider label="Crowding" value={crowd} min={40} max={130} step={10} onChange={setCrowd} />
          <Verdict tone="info" title={glue >= 60 && crowd <= 80 ? 'The old "solitary fibrous tumor" end' : glue <= 30 && crowd >= 100 ? 'The old "hemangiopericytoma" end' : 'In between'}>{glue >= 60 && crowd <= 80 ? 'Few cells and much collagen.' : glue <= 30 && crowd >= 100 ? 'Crowded cells, little collagen, gaping vessels.' : 'Most tumors mix both looks.'} One fusion, NAB2::STAT6, makes the whole range, so there is one name. Looks do not set the grade: mitoses and necrosis do.</Verdict></div>
      </div>
      <div className="mt-4 grid gap-4 border-t pt-4 md:grid-cols-2">
        <div className="min-w-0"><Scope key={q.seed} tissue={`mn-antler-${right}`} make={mk} seed={q.seed + 9} stains={q.guess ? ['he', 'stat6', 'sstr2'] : ['he']} labels={!!q.guess} title="Dural tumor with branching vessels" /></div>
        <div className="min-w-0 space-y-3"><Guess q={q} ask="H&E only: which tumor?" options={[{ v: 'sft', l: 'Solitary fibrous tumor' }, { v: 'mening', l: 'Meningioma' }]} right={right} />{q.guess ? <><Verdict tone={q.guess === right ? 'ok' : 'warn'} title={right === 'sft' ? 'Solitary fibrous tumor' : 'Meningioma with branching vessels'}>{right === 'sft' ? 'No whorls and no shared pink sheet. Switch to STAT6: every nucleus turns brown.' : 'Whorls and a shared pink sheet between the vessels. STAT6 stays blue, SSTR2A lights up.'}</Verdict><Next onClick={q.next} /></> : <Note>Ignore the vessels. Look between them: whorls and a shared cell body, or single cells without a pattern?</Note>}</div>
      </div>
    </Frame>
  );
}

/* ───────────── 3c. foam or metastasis ───────────── */
const FOAM: { s: string; hb: string; rcc: string; say: string }[] = [
  { s: 'he', hb: 'bubbly bodies, blurred borders, a vessel near every cell', rcc: 'clear bodies, crisp borders, vessels round whole nests', say: 'Both are clear cells in a net of thin vessels. Compare how the net runs.' }, { s: 'inhibin', hb: '23 of 23 positive', rcc: 'negative', say: 'The best single stain of this pair.' }, { s: 'pax8', hb: '9 of 23 positive, 8 of them weak', rcc: 'positive', say: 'The trap: some hemangioblastoma nuclei are tan too.' },
  { s: 'ck', hb: 'negative', rcc: 'positive', say: 'Keratin never belongs in stromal cells.' }, { s: 'ema', hb: 'mostly negative (0% to 36%)', rcc: 'positive', say: 'Helpful, but not clean enough alone.' }, { s: 'cd34', hb: 'vessels only', rcc: 'vessels only', say: 'Only the net stains. It cannot separate them, but it shows the two net shapes well.' },
];
function FoamTool() {
  const [st, setSt] = useState('he'); const f = FOAM.find((x) => x.s === st) ?? FOAM[0]; const q = useQuiz<'hb' | 'rcc' | 'cc'>(3); const right = (['hb', 'rcc', 'cc'] as const)[Math.floor(rng(q.seed * 41 + 2)() * 3)]; const k = { hb: 'hemangioblastoma', rcc: 'rcc-met', cc: 'mening-clear' }[right]; const [pan, setPan] = useState<string[]>([]); const ok = pan.length >= 2; const ready = ok || !!q.guess;
  const PAN: [string, string][] = [['inhibin', 'Inhibin'], ['pax8', 'PAX8'], ['ck', 'Cytokeratin'], ['sstr2', 'SSTR2A'], ['ema', 'EMA'], ['cd34', 'CD34']];
  const pair = new Set(pan); const good = (pair.has('inhibin') && (pair.has('ck') || pair.has('pax8') || pair.has('sstr2'))) || (pair.has('ck') && pair.has('sstr2')); const how = right === 'hb' ? 'Inhibin in every stromal cell. Recommend VHL testing: about 30% have the syndrome.' : right === 'rcc' ? 'Strong PAX8 with keratin, and no inhibin. In VHL disease both tumors can occur, so look at the kidneys.' : 'Neither: a clear cell meningioma. SSTR2A is positive, and the collagen lies in blocks.';
  return (
    <Frame id="foam-or-met" title="Hemangioblastoma or kidney cancer?" sub="Two clear cell tumors of the cerebellum that even share a syndrome. Change the stain on both at once, then pick a panel for a mystery tumor." src={['mn-hbpax', 'mn-hb']}>
      <div className="mb-2 flex flex-wrap gap-1.5" role="group" aria-label="Stain">{FOAM.map((x) => <Chip key={x.s} on={x.s === st} onClick={() => setSt(x.s)}>{STAINS[x.s].name}</Chip>)}</div>
      <div className="grid grid-cols-2 gap-2">{([['hemangioblastoma', 'Hemangioblastoma', f.hb], ['rcc-met', 'Kidney cancer', f.rcc]] as const).map(([t, l, x]) => <figure key={t} className="min-w-0"><Slide tissue={t} stain={st} seed={2} view={{ x: 200, y: 140, w: 240 }} title={`${l}, ${STAINS[st].name}`} /><figcaption className="mt-1 text-xs"><b>{l}:</b> {x}</figcaption></figure>)}</div>
      <p className="mt-2 text-sm" aria-live="polite">{f.say}</p>
      <div className="mt-4 grid gap-4 border-t pt-4 md:grid-cols-2">
        <div className="min-w-0"><Scope key={q.seed} tissue={k} seed={q.seed + 12} stains={q.guess ? ['he', ...PAN.map((p) => p[0])] : ok ? ['he', ...pan] : ['he']} labels={!!q.guess} title="Cerebellar clear cell tumor" start={{ x: 170, y: 127, w: 380 }} /></div>
        <div className="min-w-0 space-y-3"><div><div className="mb-1 text-sm font-medium">A 38-year-old, cerebellum. You have tissue for two stains.</div><div className="flex flex-wrap gap-1.5">{PAN.map(([p, l]) => <Chip key={p} on={pan.includes(p)} disabled={!!q.guess || (pan.length >= 2 && !pan.includes(p))} onClick={() => setPan((o) => (o.includes(p) ? o : [...o, p]))}>{l}</Chip>)}</div></div>
          {ready ? <Guess q={q} ask="Diagnosis" options={[{ v: 'hb', l: 'Hemangioblastoma' }, { v: 'rcc', l: 'Kidney cancer metastasis' }, { v: 'cc', l: 'Clear cell meningioma' }]} right={right} /> : <Note>Pick two stains to unlock them on the slide.</Note>}
          {q.guess && <><Verdict tone={q.guess === right ? 'ok' : 'warn'} title={{ hb: 'Hemangioblastoma', rcc: 'Clear cell kidney cancer', cc: 'Clear cell meningioma' }[right]}>{how} {good ? 'Your pair can separate all three.' : 'Your pair leaves a gap. Inhibin with keratin, or keratin with SSTR2A, separates all three.'}</Verdict><Next onClick={() => { q.next(); setPan([]); }} /></>}</div>
      </div>
    </Frame>
  );
}

/* ───────────── 3d. grading solitary fibrous tumor ───────────── */
function SftTool() {
  const [n, setN] = useState(6); const [nec, setNec] = useState(true); const [area, setArea] = useState(22); const g = sftGrade(n, nec); const mm = area / 10; const hue = { 1: 150, 2: 40, 3: 0 }[g]; const X = (v: number) => 74 + v * 17.5; const norm = (n / mm) * 2.2;
  const look = useMemo(() => { const base = makeSft(10, 0.3, 105); return (b: Parameters<typeof base>[0]) => { if (nec) { b.patch(560, 300, 66, 42, 'necrosis', { irr: 0.45, z: 1 }); for (let i = -3; i <= 3; i++) b.block(560 + i * 16, 300, 38 - Math.abs(i) * 5); b.pin(560, 300, 'Necrosis', 'It counts only once mitoses reach 5 in 10 fields.', 58); } base(b); }; }, [nec]);
  return (
    <Frame id="sft-grader" title="Grade a solitary fibrous tumor" sub="Two questions in a fixed order: mitoses first, necrosis second." src={['mn-sftwho', 'mn-macag', 'mn-frit']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-2"><Slide tissue={`mn-sftg-${nec}`} make={look} seed={3} pins={nec} title={`Solitary fibrous tumor ${nec ? 'with' : 'without'} necrosis`} />
          <svg viewBox="0 0 360 150" className="h-auto w-full" role="img" aria-label={`Grade map: grade ${g}`}><title>{`Grade map: grade ${g}`}</title>
            <rect x={X(0)} y={16} width={X(5) - X(0)} height={96} fill={hsl(150, 55, 45)} fillOpacity={0.75} /><rect x={X(5)} y={16} width={X(15.6) - X(5)} height={48} fill={hsl(0, 70, 52)} fillOpacity={0.8} /><rect x={X(5)} y={64} width={X(15.6) - X(5)} height={48} fill={hsl(40, 85, 50)} fillOpacity={0.8} />
            <g fontSize={12} fontWeight={700} textAnchor="middle" fill={hsl(0, 0, 8)}><text x={X(2.5)} y={68}>grade 1</text><text x={X(10.3)} y={34}>grade 3</text><text x={X(10.3)} y={102}>grade 2</text></g>
            <g fontSize={10.5} fill="currentColor"><text x={68} y={43} textAnchor="end">necrosis</text><text x={68} y={91} textAnchor="end">none</text>{[0, 5, 10, 15].map((v) => <text key={v} x={X(v)} y={126} textAnchor="middle">{v}</text>)}<text x={X(7.5)} y={143} textAnchor="middle">mitoses in 10 high-power fields</text></g>
            <circle cx={X(Math.min(n, 15))} cy={nec ? 50 : 78} r={7} fill={hsl(hue, 80, 92)} stroke={hsl(0, 0, 8)} strokeWidth={2.5} />
          </svg></div>
        <div className="min-w-0 space-y-3"><Slider label="Mitoses in 10 high-power fields" value={n} min={0} max={15} onChange={setN} /><Toggle label="Necrosis on the slide" on={nec} onChange={setNec} /><Slider label="Area of your 10 fields" value={mm} min={1.6} max={3} step={0.1} unit=" mm²" onChange={(v) => setArea(Math.round(v * 10))} />
          <Verdict tone={g === 3 ? 'stop' : g === 2 ? 'warn' : 'ok'} title={`CNS WHO grade ${g}`}>{g === 1 ? `Fewer than 5 mitoses${nec ? '. Necrosis does not lift the grade alone, but report it' : ''}.` : g === 2 ? '5 or more mitoses and no necrosis.' : '5 or more mitoses plus necrosis.'}</Verdict>
          <p className="text-sm">{`That is ${(n / mm).toFixed(1)} per mm². In the 2.2 mm² of the cohort behind this scheme it would be ${norm.toFixed(1)} mitoses. `}{(norm >= 5) !== (n >= 5) && <b>Your field size moves this tumor across the line: count 2.2 mm² and state the area.</b>}</p>
          <Rows rows={[['Came back, 132 patients', '52 (39.4%)'], ['Median time to recurrence', '36 months'], ['Spread outside the skull', '16 of 71 (22.5%)'], ['With necrosis, recurrence-free', '51.1% at 5 years, 0% at 10']]} /><Note>Whatever the grade, follow-up is lifelong.</Note></div>
      </div>
    </Frame>
  );
}

export const TOOLS_MN: Record<string, () => ReactElement> = {
  'mening-patterns': () => <PatternsTool />,
  'gene-by-place': () => <PlaceTool />,
  'mening-or-not': () => <OrNotTool />,
  'mening-grader': () => <GraderTool />,
  'brain-invasion': () => <EdgeTool />,
  'simpson-recur': () => <RecurTool />,
  'dural-lineup': () => <LineupTool />,
  'staghorn': () => <StaghornTool />,
  'foam-or-met': () => <FoamTool />,
  'sft-grader': () => <SftTool />,
};
