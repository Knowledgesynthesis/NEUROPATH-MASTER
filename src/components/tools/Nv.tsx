/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Shuffle } from 'lucide-react';
import { Scope } from '@/components/micro/Scope';
import { Slide, type Hit } from '@/components/micro/Slide';
import { CnvPlot } from '@/components/micro/CnvPlot';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Toggle, Verdict } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { pathOf } from '@/lib/plot';
import { rng } from '@/lib/skin';
import { cn } from '@/lib/utils';
import { TISSUES, field } from '@/micro';
import type { Build } from '@/micro/tissue';
import type { Seg } from '@/lib/cnv';
import { antoni, crossNerve, dense, mpnst } from '@/micro/recipes/nv';
import { CALL, LADDER_SEGS, SIGNS, SYN, armsOf, ballCm, calCut, callLesion, copies22, diameterChange, draw, family, isResponse, lesion, manyGiven, nf1, odds, oneHit, spCase, sprintModel, twoHit, type Call, type Mk, type Sign, type Sp, type Syn } from '@/lib/clinical/nv';
import { Frame, Stat } from './Frame';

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
      <div className="flex flex-wrap gap-1.5">{options.map((o) => <Chip key={o.v} on={q.guess === o.v} disabled={!!q.guess} tone={q.guess ? (o.v === right ? 'right' : o.v === q.guess ? 'wrong' : undefined) : undefined} onClick={() => q.answer(o.v, right)}>{o.l}{q.guess && o.v === right ? ' (right)' : ''}</Chip>)}</div>
    </div>
  );
}
const Next = ({ onClick, children = 'Next slide' }: { onClick: () => void; children?: ReactNode }) => <Button variant="outline" onClick={onClick}><Shuffle className="h-4 w-4" /> {children}</Button>;
const Rows = ({ rows }: { rows: [string, string][] }) => <dl className="space-y-1 text-sm">{rows.map(([a, b]) => <div key={a} className="flex justify-between gap-3 border-b border-dashed pb-1"><dt className="text-muted-foreground">{a}</dt><dd className="text-right font-medium">{b}</dd></div>)}</dl>;

/* ───────────── schwannoma 1: Antoni slider */
function AntoniSlider() {
  const [a, setA] = useState(60); const [seed, setSeed] = useState(3); const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null); const [hits, setHits] = useState<number[]>([]); const key = `nv-antoni-${a}`; const make = (b: Build) => antoni(b, a / 100);
  const fd = field(key, seed, make); const V = fd.pins.filter((p) => p.label === 'Verocay body'); const clear = () => { setMsg(null); setHits([]); };
  const pick = (h: Hit) => { const i = V.findIndex((p) => Math.hypot(p.x - h.x, p.y - h.y) < p.r); if (i >= 0) { setHits((o) => (o.includes(i) ? o : [...o, i])); setMsg({ ok: true, t: 'Verocay body: two fences of nuclei facing each other, and between them a pink band of cell processes without nuclei.' }); } else if (h.pin?.label === 'Hyaline vessel') setMsg({ ok: false, t: 'That is a hyaline vessel: a thick glassy wall. A good schwannoma clue, but not a Verocay body.' }); else if (h.cell?.k.name === 'foamy macrophage') setMsg({ ok: false, t: 'A foamy macrophage: lipid eaten in the loose Antoni B tissue.' }); else setMsg({ ok: false, t: h.cell?.k.name === 'Schwann cell, loose area' ? 'Antoni B: round or short nuclei scattered in loose, watery tissue. Look in the compact part.' : 'Antoni A, but the nuclei are not lined up in two rows here. Look for a pink stripe without nuclei.' }); };
  return (
    <Frame id="antoni-slider" title="From Antoni A to Antoni B" sub="Slide the mix, then tap every Verocay body. Each glass is generated." src={['nv-rod', 'nv-pek']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope tissue={key} make={make} seed={seed} title={`Schwannoma with ${a}% Antoni A`} stains={['he', 's100', 'sox10', 'retic', 'gfap', 'nf']} onPick={pick} labels={V.length === 0 || hits.length >= V.length} marks={hits.filter((i) => V[i]).map((i) => ({ x: V[i].x, y: V[i].y, r: V[i].r, hue: 150, label: 'Verocay' }))} />
        <div className="min-w-0 space-y-3">
          <Slider label="Compact Antoni A" value={a} min={0} max={100} step={10} unit="%" onChange={(v) => { setA(v); clear(); }} />
          <Presets label="Look at:" items={[{ l: 'Pure A', v: 100 }, { l: 'Classic mix', v: 60 }, { l: 'Pure B', v: 0 }]} onPick={(v) => { setA(v); clear(); }} />
          <div className="grid grid-cols-2 gap-2"><Stat label="Verocay bodies found" value={`${hits.length} of ${V.length}`} /><Stat label="Cells on this glass" value={fd.cells.length} /></div>
          <div aria-live="polite">{msg ? <Verdict tone={msg.ok ? 'ok' : 'info'} title={msg.ok ? (hits.length >= V.length ? 'All found' : 'Found one') : 'Not that one'}>{msg.t}</Verdict> : <Verdict tone="info" title={V.length ? 'Tap the pink stripes between two rows of nuclei' : 'No Verocay body on this glass'}>{V.length ? 'Zoom to medium power if you are unsure.' : 'They live only in compact Antoni A tissue. A biopsy of pure Antoni B looks like watery nothing: S100 still stains every tumor cell.'}</Verdict>}</div>
          <p className="text-sm text-muted-foreground">{a >= 80 ? 'Nearly all compact. If Verocay bodies were missing too, this would be a cellular schwannoma.' : a <= 20 ? 'Nearly all loose: short nuclei, small cysts, foamy cells, glassy vessels. Easy to misread as a myxoid tumor or a reactive change.' : 'Both patterns side by side, with a sharp border between them: that change of pace is the low-power clue.'}</p>
          <Next onClick={() => { setSeed((s) => s + 1); clear(); }}>New glass</Next>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── schwannoma 2: the brake on chromosome 22 */
type Germ = 'none' | 'nf2' | 'smarcb1';
interface Brake { g: Germ; lost: boolean; hitA: boolean; hitB: boolean }
function MerlinBrake() {
  const [s, setS] = useState<Brake>({ g: 'nf2', lost: false, hitA: false, hitB: false }); const set = (q: Partial<Brake>) => setS((o) => ({ ...o, ...q }));
  const a = s.g === 'nf2' || s.hitA; const c = copies22({ nf2A: a, nf2B: s.hitB, lostB: s.lost, otherA: s.g === 'smarcb1' }); const segs = useMemo<Seg[]>(() => (s.lost ? [{ chr: '22', copies: 1 }] : []), [s.lost]); const off = c.nf2 === 0; const four = s.g === 'smarcb1' && off && c.other === 0;
  const G: [string, number, number][] = [['LZTR1', 74, 200], ['SMARCB1', 96, 285], ['NF2', 128, 142]];
  const chr = (x: number, copy: 'A' | 'B') => { const gone = copy === 'B' && s.lost; return <g key={copy}><rect x={x} y={36} width={30} height={130} rx={15} fill="currentColor" fillOpacity={gone ? 0.02 : 0.12} stroke="currentColor" strokeOpacity={gone ? 0.5 : 0.7} strokeDasharray={gone ? '4 4' : undefined} /><path d={`M${x} 56h30`} stroke="currentColor" strokeOpacity={gone ? 0.2 : 0.7} strokeWidth={2} />{G.map(([n, y, h]) => { const bad = n === 'NF2' ? (copy === 'A' ? a : s.hitB) : n === 'SMARCB1' ? copy === 'A' && s.g === 'smarcb1' : false; return gone ? null : <g key={n}><rect x={x + 2} y={y - 6} width={26} height={12} rx={2} fill={bad ? hsl(355, 75, 50) : hsl(h, 55, 45)} />{bad && <path d={`M${x + 6} ${y - 5}L${x + 24} ${y + 5}M${x + 24} ${y - 5}L${x + 6} ${y + 5}`} stroke="#fff" strokeWidth={2} />}</g>; })}<text x={x + 15} y={28} fontSize={11} textAnchor="middle" fill="currentColor">{gone ? 'lost' : `copy ${copy}`}</text></g>; };
  const pile = off ? Array.from({ length: 27 }, (_, i) => [i % 9, Math.floor(i / 9)]) : Array.from({ length: 5 }, (_, i) => [i * 2, 0]);
  return (
    <Frame id="merlin-brake" title="Merlin, the brake on chromosome 22" sub="Take out both copies of NF2 and watch the Schwann cells stop respecting each other." src={['nv-merlin', 'nv-swn22', 'nv-ini1']}>
      <Presets label="Story:" items={[{ l: 'Sporadic schwannoma', v: { g: 'none', lost: true, hitA: true, hitB: false } as Brake }, { l: 'NF2-related', v: { g: 'nf2', lost: true, hitA: false, hitB: false } as Brake }, { l: 'SMARCB1-related', v: { g: 'smarcb1', lost: true, hitA: true, hitB: false } as Brake }, { l: 'Start again', v: { g: 'none', lost: false, hitA: false, hitB: false } as Brake }]} onPick={setS} />
      <div className="grid gap-4 md:grid-cols-2">
        <svg viewBox="0 0 340 190" className="h-auto w-full" role="img" aria-label={`Chromosome 22: ${c.nf2} working copies of NF2`}>
          <title>{`Chromosome 22: ${c.nf2} working copies of NF2`}</title>
          {chr(62, 'A')}{chr(112, 'B')}{G.map(([n, y]) => <text key={n} x={56} y={y + 4} fontSize={10} textAnchor="end" fill="currentColor">{n}</text>)}
          <text x={245} y={28} fontSize={11} textAnchor="middle" fill="currentColor">{off ? 'no merlin: cells pile up' : 'merlin on: cells stop at contact'}</text>
          <path d="M165 120H330" stroke="currentColor" strokeOpacity={0.5} />
          {pile.map(([x, y], i) => <g key={i}><ellipse cx={175 + x * 18} cy={112 - y * 17} rx={off ? 9 : 15} ry={7.5} fill={hsl(330, 55, 72)} /><ellipse cx={175 + x * 18} cy={112 - y * 17} rx={6} ry={3.4} fill={hsl(262, 55, 42)} /></g>)}
          <rect x={165} y={142} width={165} height={12} rx={6} fill="currentColor" fillOpacity={0.12} /><rect x={165} y={142} width={c.nf2 * 82.5} height={12} rx={6} fill={c.nf2 === 2 ? hsl(150, 60, 42) : hsl(40, 85, 50)} /><text x={165} y={170} fontSize={11} fill="currentColor">{`Merlin: ${c.nf2} of 2 copies working`}</text>
        </svg>
        <div className="min-w-0 space-y-2">
          <Segmented<Germ> label="Born with a variant on copy A in" value={s.g} options={[{ v: 'none', l: 'nothing' }, { v: 'nf2', l: 'NF2' }, { v: 'smarcb1', l: 'SMARCB1' }]} onChange={(g) => set({ g, ...(g === 'nf2' ? { hitA: false } : {}) })} />
          <Toggle label="This cell loses its chromosome 22, copy B" on={s.lost} onChange={(lost) => set({ lost, ...(lost ? { hitB: false } : {}) })} />
          <Toggle label="New NF2 mutation on copy A" hint={s.g === 'nf2' ? 'already there from birth' : undefined} on={a} onChange={(v) => s.g !== 'nf2' && set({ hitA: v })} />
          <Toggle label="New NF2 mutation on copy B" hint={s.lost ? 'copy B is gone' : undefined} on={s.hitB && !s.lost} onChange={(v) => !s.lost && set({ hitB: v })} />
        </div>
      </div>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><CnvPlot segs={segs} genes={['SMARCB1', 'NF2']} focus="22" title={s.lost ? 'Chromosome 22, one copy lost' : 'Chromosome 22, two copies'} /><p className="text-xs text-muted-foreground">The copy-number plot sees the lost chromosome. It does not see a point mutation: you need sequencing for that.</p></div>
        <Verdict tone={off ? 'stop' : c.nf2 === 1 ? 'warn' : 'ok'} title={four ? 'Schwannomatosis schwannoma: both genes out' : off ? 'Two hits: a schwannoma can start' : c.nf2 === 1 ? 'One copy left: the brake still holds' : 'Healthy Schwann cell'}>
          {four ? 'The inherited SMARCB1 variant sits on copy A. Losing copy B removes the good SMARCB1 and one NF2 in a single event. A new NF2 mutation on copy A finishes it. Each tumor of the same person carries its own NF2 mutation: test two tumors to prove it. INI1 stains as a mix of positive and negative nuclei.' : off && s.g === 'nf2' ? 'Every cell was born one hit down, so each needs only one more. That is why tumors come early, on both hearing nerves, and in number.' : off ? 'Both hits happened by chance in one cell. One tumor, usually late in life, and nothing for the children to inherit.' : c.nf2 === 1 ? 'Merlin ties the cell membrane to actin and keeps contact inhibition going upstream of the Hippo pathway. Half the dose is enough.' : 'Add a hit, or load a story.'}
        </Verdict>
      </div>
    </Frame>
  );
}

/* ───────────── schwannoma 3: variants quiz */
type Var = 'schwann' | 'schwann-cellular' | 'schwann-ancient' | 'mmnst' | 'mpnst';
const VARS: { v: Var; l: string; rows: [string, string][]; why: string }[] = [
  { v: 'schwann', l: 'Classic schwannoma', rows: [['Pattern', 'Antoni A and B, Verocay bodies'], ['Vessels', 'thick and glassy'], ['S100 and SOX10', 'every tumor cell'], ['Behavior', 'benign']], why: 'Two patterns with a sharp change between them, rows of nuclei, glassy vessels.' },
  { v: 'schwann-cellular', l: 'Cellular schwannoma', rows: [['Pattern', 'nearly all Antoni A, no Verocay bodies'], ['Mitoses, 2 mm²', 'median 2.5, range 1 to 10'], ['H3K27me3', 'kept'], ['Behavior', 'can recur, does not spread']], why: 'Crowded and alarming, but the nuclei are even, vessels are glassy, foamy cells sit in clusters and lymphocytes line the capsule.' },
  { v: 'schwann-ancient', l: 'Ancient schwannoma', rows: [['Nuclei', 'huge, smudged, no mitoses'], ['Stroma', 'glassy, cystic, old blood'], ['Ki-67', 'very low'], ['Behavior', 'benign']], why: 'The big dark nuclei are smudged and lie far apart in scarred, cystic tissue. Atypia without cell division is aging.' },
  { v: 'mmnst', l: 'Malignant melanotic', rows: [['Pigment', 'melanin in most cells'], ['HMB45, Melan-A', '100% and 92%'], ['GFAP', '0 of 24'], ['Behavior', '35% recur, 44% spread']], why: 'Pigment hides the nuclei, and there are laminated calcium bodies and fat-like droplets. Do not call it a schwannoma variant: nearly half spread.' },
  { v: 'mpnst', l: 'MPNST', rows: [['Pattern', 'marble of dense and pale'], ['Mitoses, 2 mm²', 'median 25, range 1 to 90'], ['S100, SOX10', 'patchy or gone'], ['Behavior', '32% disease survival at 5 years']], why: 'Dense and pale zones, crowding round thin vessels, mitoses, map-like necrosis, and Schwann cell markers that fade.' },
];
function SchwannVariants() {
  const q = useQuiz<Var>(2); const order = useMemo(() => { const R = rng(q.seed * 19 + 3); R(); return Math.floor(R() * VARS.length) % VARS.length; }, [q.seed]); const x = VARS[order]; const seed = (q.seed % 17) + 2;
  return (
    <Frame id="schwann-variants" title="Which schwannoma, or is it one at all?" sub="Endless generated slides. Look at low power first, then zoom. One stain is free before you answer: S100." src={['nv-pek', 'nv-torres', 'nv-rod']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope key={q.seed} tissue={x.v} seed={seed} title="Mystery nerve sheath tumor" stains={q.guess ? TISSUES[x.v].stains : ['he', 's100']} labels={!!q.guess} />
        <div className="min-w-0 space-y-3">
          <Guess q={q} ask="Your diagnosis" right={x.v} options={VARS.map(({ v, l }) => ({ v, l }))} />
          {q.guess ? <><Verdict tone={q.guess === x.v ? 'ok' : 'warn'} title={`${q.guess === x.v ? 'Right' : 'No'}: ${x.l}`}>{x.why}</Verdict><Rows rows={x.rows} /><p className="text-sm text-muted-foreground">All stains are open now. Switch to {x.v === 'mpnst' || x.v === 'schwann-cellular' ? 'H3K27me3 and Ki-67' : x.v === 'mmnst' ? 'HMB45 and GFAP' : x.v === 'schwann-ancient' ? 'Ki-67 and Prussian blue' : 'SOX10 and reticulin'} to see why.</p><Next onClick={q.next} /></> : <ol className="list-decimal space-y-1 pl-5 text-sm text-muted-foreground"><li>One pattern, two, or a marble?</li><li>Is there brown pigment?</li><li>Big nuclei: smudged and alone, or crowded and dividing?</li><li>Vessels: thick and glassy, or thin with cells packed round them?</li></ol>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── neurofibroma 1: nerve cut across */
type NK = 'schwannoma' | 'neurofibroma';
function NerveCross() {
  const [mode, setMode] = useState<'see' | 'quiz'>('see'); const [kind, setKind] = useState<NK>('neurofibroma'); const [t, setT] = useState(40); const q = useQuiz<NK>(4); const [st, setSt] = useState('he');
  const m = useMemo(() => { const R = rng(q.seed * 23 + 1); R(); return { kind: (R() < 0.5 ? 'schwannoma' : 'neurofibroma') as NK, t: 25 + Math.round(R() * 6) * 10 }; }, [q.seed]); const quiz = mode === 'quiz'; const K = quiz ? m.kind : kind, T = quiz ? m.t : t; const key = `nv-x-${K}-${T}`;
  return (
    <Frame id="nerve-cross" title="Push or thread: a nerve cut across" sub="The same 90 nerve fibers in both tumors. Switch to neurofilament and see where they went. A drawn model." src={['nv-rod', 'nv-miet']}>
      <div className="mb-3"><Segmented value={mode} options={[{ v: 'see', l: 'Grow it' }, { v: 'quiz', l: 'Mystery nerve' }]} onChange={setMode} label="Mode" /></div>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope tissue={key} make={(b) => crossNerve(b, K, T / 100)} seed={quiz ? (q.seed % 9) + 1 : 1} stains={['he', 'nf', 's100', 'lfb']} stain={st} onStain={setSt} title={quiz && !q.guess ? 'Mystery nerve cut across' : `${K} in a nerve cut across`} />
        <div className="min-w-0 space-y-3">
          {!quiz ? <>
            <Segmented<NK> label="Tumor" value={kind} options={[{ v: 'schwannoma', l: 'Schwannoma' }, { v: 'neurofibroma', l: 'Neurofibroma' }]} onChange={setKind} />
            <Slider label="Growth" value={t} min={0} max={100} step={10} unit="%" onChange={setT} />
            <div className="grid grid-cols-2 gap-2"><Stat label="Fibers inside the tumor" value={t === 0 ? 'no tumor' : kind === 'schwannoma' ? '0 of 90' : '90 of 90'} /><Stat label="Fibers pushed aside" value={t === 0 ? 'none' : kind === 'schwannoma' ? '90 of 90' : '0 of 90'} /></div>
            <Verdict tone={t === 0 ? 'info' : kind === 'schwannoma' ? 'ok' : 'warn'} title={t === 0 ? 'A healthy bundle' : kind === 'schwannoma' ? 'It can often be shelled out' : 'To remove it, you remove nerve'}>{t === 0 ? 'Myelinated fibers evenly spread inside one ring of perineurium. Press the growth slider.' : kind === 'schwannoma' ? 'One double-hit Schwann cell grows into a solid ball with its own capsule. The fibers are squeezed into a crescent at the edge, so the surgeon can open the capsule and leave the nerve. Real tumors may hold a few fibers inside.' : 'The tumor grows between the fibers. The bundle swells like a wet rope and each fiber stays where it was, now with mucin, collagen, fibroblasts and mast cells around it.'}</Verdict>
          </> : <>
            <Guess q={q} ask="What grew in this nerve?" right={m.kind} options={[{ v: 'schwannoma', l: 'Schwannoma' }, { v: 'neurofibroma', l: 'Neurofibroma' }]} />
            {q.guess ? <><Verdict tone={q.guess === m.kind ? 'ok' : 'warn'} title={`${q.guess === m.kind ? 'Right' : 'No'}: ${m.kind}`}>{m.kind === 'schwannoma' ? 'Solid ball, own capsule, rows of packed nuclei, and on neurofilament the brown dots form a crescent outside it.' : 'No ball and no capsule of its own. On neurofilament the brown dots are spread through the whole tumor.'} {m.kind === 'schwannoma' ? 'S100 stains all of the ball.' : 'S100 stains only part of the cells, because fibroblasts, perineurial cells and mast cells are mixed in.'}</Verdict><Next onClick={() => { q.next(); setSt('he'); }}>Next nerve</Next></> : <p className="text-sm text-muted-foreground">Order neurofilament with one tap on the stain row. Where are the brown dots?</p>}
          </>}
          <p className="text-sm">Next: what happens when a neurofibroma turns. <Go id="mpnst">MPNST</Go></p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── neurofibroma 2: NF1 criteria over age */
const KIDS: { l: string; v: { age: number; on: Sign[]; parent: boolean; puberty: boolean } }[] = [
  { l: 'Baby, spots only', v: { age: 1, on: ['cal'], parent: false, puberty: false } }, { l: 'Same baby, mother has NF1', v: { age: 1, on: ['cal'], parent: true, puberty: false } }, { l: 'Age 5, spots and freckles', v: { age: 5, on: ['cal', 'freckle'], parent: false, puberty: false } }, { l: 'Age 4, squint', v: { age: 4, on: ['cal', 'optic'], parent: false, puberty: false } }, { l: 'Age 14, lumps', v: { age: 14, on: ['cal', 'lisch', 'nf'], parent: false, puberty: true } },
];
function Nf1Criteria() {
  const [s, setS] = useState(KIDS[2].v); const set = (q: Partial<typeof s>) => setS((o) => ({ ...o, ...q })); const r = nf1(s.on, s.parent); const flip = (id: Sign) => set({ on: s.on.includes(id) ? s.on.filter((x) => x !== id) : [...s.on, id] }); const X = (y: number) => 112 + (y / 20) * 236;
  return (
    <Frame id="nf1-criteria" title="NF1 criteria, year by year" sub="Bars show when each sign usually appears. Tap a row to mark it present. Move the age." src={['nv-nf1crit', 'nv-aap', 'nv-debella']}>
      <Presets label="Child:" items={KIDS} onPick={setS} />
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <svg viewBox="0 0 360 262" className="h-auto w-full" role="group" aria-label="Signs of NF1 by age">
          {[0, 5, 10, 15, 20].map((y) => <g key={y}><line x1={X(y)} x2={X(y)} y1={18} y2={236} stroke="currentColor" strokeOpacity={0.15} /><text x={X(y)} y={251} fontSize={10} textAnchor="middle" fill="currentColor">{`${y} y`}</text></g>)}
          {SIGNS.map((g, i) => { const on = s.on.includes(g.id); const y = 22 + i * 31; const due = s.age >= g.most, soon = s.age >= g.from; return (
            <g key={g.id} role="button" tabIndex={0} aria-pressed={on} aria-label={`${g.l}: ${on ? 'present' : 'absent'}`} className="cursor-pointer" onClick={() => flip(g.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(g.id); } }}>
              <rect x={2} y={y - 2} width={356} height={28} rx={6} fill={on ? hsl(142, 60, 45) : 'currentColor'} fillOpacity={on ? 0.2 : 0.03} />
              <rect x={6} y={y + 6} width={12} height={12} rx={3} fill={on ? hsl(142, 60, 38) : 'none'} stroke="currentColor" strokeOpacity={0.6} />{on && <path d={`M${8} ${y + 12}l3 3 5 -6`} stroke="#fff" strokeWidth={2} fill="none" />}
              <text x={22} y={y + 16} fontSize={10} fontWeight={on ? 700 : 400} fill="currentColor">{g.l.replace('Optic pathway glioma', 'Optic glioma').replace('Skin fold freckling', 'Freckling').replace('Cafe-au-lait spots', 'Cafe-au-lait')}</text>
              {g.id === 'gene' ? <line x1={X(0)} x2={X(20)} y1={y + 12} y2={y + 12} stroke={hsl(262, 55, 55)} strokeWidth={4} strokeDasharray="2 4" /> : <><rect x={X(g.from)} y={y + 7} width={Math.max(5, X(g.most) - X(g.from))} height={10} rx={5} fill={hsl(due ? 142 : soon ? 40 : 215, 60, 50)} /><line x1={X(g.most)} x2={X(20)} y1={y + 12} y2={y + 12} stroke={hsl(due ? 142 : 215, 40, 50)} strokeWidth={2} strokeDasharray="3 3" /></>}
            </g>); })}
          <line x1={X(s.age)} x2={X(s.age)} y1={12} y2={238} stroke={hsl(355, 75, 52)} strokeWidth={2} /><text x={Math.min(330, Math.max(125, X(s.age)))} y={10} fontSize={10.5} fontWeight={700} textAnchor="middle" fill="currentColor">{`age ${s.age}`}</text>
        </svg>
        <div className="min-w-0 space-y-3">
          <Slider label="Age" value={s.age} min={0} max={20} unit=" years" onChange={(age) => set({ age, puberty: age < 8 ? false : age > 14 ? true : s.puberty })} />
          <Toggle label="Puberty has started" hint={`a spot counts when it is over ${calCut(s.puberty)} mm`} on={s.puberty} onChange={(puberty) => set({ puberty })} />
          <Toggle label="A parent has NF1" hint="by the same criteria: then one sign is enough" on={s.parent} onChange={(parent) => set({ parent })} />
          <Verdict tone={r.met ? (r.pigmentOnly ? 'warn' : 'stop') : r.n ? 'warn' : 'info'} title={r.met ? `Criteria met: ${r.n} ${r.n === 1 ? 'sign' : 'signs'}, ${r.need} needed` : `Not met: ${r.n} of ${r.need}`}>
            {r.met ? r.pigmentOnly && !s.parent ? 'Spots and freckles alone also fit Legius syndrome (SPRED1), which brings no neurofibromas. One of the two should be on both sides of the body, and a gene test settles it.' : 'Name it, plan yearly eye and blood pressure checks, and teach the family the warning signs of a changing lump.' : s.on.includes('cal') && s.age < 8 ? 'A small child with 6 spots is not cleared. Without an affected parent, 46% of children with NF1 still fall short at age 1, and 97% meet the criteria by 8 years. Test the gene or look again each year.' : s.on.includes('gene') ? 'A blood variant alone does not make the diagnosis. Find one sign.' : 'Look for spots, freckles in the armpits and groin, the iris, the tibia and the spine.'}
          </Verdict>
          <ul className="space-y-1 text-xs text-muted-foreground">{SIGNS.filter((g) => s.on.includes(g.id)).map((g) => <li key={g.id}><span className="font-medium text-foreground">{g.l}:</span> {g.need}. {g.note}</li>)}</ul>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── neurofibroma 3: MEK inhibitor volumes */
const TRIALS: [string, string, number, string][] = [['Selumetinib, children (SPRINT)', '50 children', 70, 'confirmed response, 28 of 35 lasted a year or more'], ['Selumetinib, adults (KOMET)', '145 adults', 20, 'against 5% on placebo'], ['Mirdametinib, children', 'age 2 and up', 52, '95% interval 38 to 65'], ['Mirdametinib, adults', 'adults', 41, '95% interval 29 to 55']];
function MekShrink() {
  const [ml, setMl] = useState(487); const [dv, setDv] = useState(-28); const [who, setWho] = useState(25); const d0 = ballCm(ml), d1 = ballCm(ml * (1 + dv / 100)); const k = 130 / Math.max(d0, d1); const resp = isResponse(dv); const bars = useMemo(() => Array.from({ length: 50 }, (_, i) => sprintModel(i)), []);
  return (
    <Frame id="mek-shrink" title="What a 28% smaller plexiform looks like" sub="Volume is the yardstick because these tumors are not round. The 50 bars are a model fitted to the published median, range and number of responders." src={['nv-sprint', 'nv-selad', 'nv-mirda']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <svg viewBox="0 0 340 168" className="h-auto w-full" role="img" aria-label={`Ball of ${d0.toFixed(1)} centimeters before and ${d1.toFixed(1)} after`}>
            <title>{`Ball of ${d0.toFixed(1)} centimeters before and ${d1.toFixed(1)} after`}</title>
            <circle cx={85} cy={74} r={(d0 * k) / 2} fill={hsl(142, 45, 50)} fillOpacity={0.45} stroke={hsl(142, 55, 38)} strokeWidth={2} /><circle cx={255} cy={74} r={(d0 * k) / 2} fill="none" stroke="currentColor" strokeOpacity={0.5} strokeDasharray="4 4" /><circle cx={255} cy={74} r={(d1 * k) / 2} fill={hsl(resp ? 200 : 40, 65, 50)} fillOpacity={0.5} stroke={hsl(resp ? 200 : 40, 65, 38)} strokeWidth={2} />
            <text x={85} y={160} fontSize={12} textAnchor="middle" fill="currentColor">{`${ml} mL, ${d0.toFixed(1)} cm`}</text><text x={255} y={160} fontSize={12} textAnchor="middle" fill="currentColor">{`${Math.round(ml * (1 + dv / 100))} mL, ${d1.toFixed(1)} cm`}</text>
          </svg>
          <Slider label="Volume at the start" value={ml} min={5} max={3820} step={5} unit=" mL" onChange={setMl} hint="SPRINT: median 487 mL, range 5 to 3,820" /><Slider label="Change in volume" value={dv} min={-60} max={20} unit="%" onChange={setDv} />
          <div className="grid grid-cols-2 gap-2"><Stat label="Change in diameter" value={`${diameterChange(dv).toFixed(1)}%`} /><Stat label="Partial response (20% less)" value={resp ? 'yes' : 'no'} tone={hsl(resp ? 150 : 25)} /></div>
          <p className="text-sm text-muted-foreground">A fifth of the volume is only 7% of the diameter. A ruler on one slice would miss it: response is measured on volume MRI.</p>
        </div>
        <div className="min-w-0 space-y-3">
          <Plot x={[-0.5, 49.5]} y={[-60, 10]} yTicks={[-60, -40, -20, 0]} xLabel="50 children, best change" yLabel="volume, %" title="Best change in tumor volume, 50 modeled children" h={200}>
            {(sx, sy) => <>{bars.map((v, i) => <rect key={i} x={sx(i - 0.4)} y={Math.min(sy(0), sy(v))} width={Math.max(1, sx(0.8) - sx(0))} height={Math.max(1, Math.abs(sy(v) - sy(0)))} fill={hsl(isResponse(v) ? 200 : 40, 65, 50)} stroke={i === who ? 'currentColor' : 'none'} strokeWidth={1.5} className="cursor-pointer" onClick={() => { setWho(i); setDv(Math.round(v)); }} />)}<line x1={sx(-0.5)} x2={sx(49.5)} y1={sy(-20)} y2={sy(-20)} stroke={hsl(355, 75, 52)} strokeDasharray="5 4" /></>}
          </Plot>
          <Slider label="Child" value={who + 1} min={1} max={50} onChange={(v) => { setWho(v - 1); setDv(Math.round(bars[v - 1])); }} hint="load one bar into the picture" />
          <div className="text-sm font-medium">Not progressed after 3 years, of 20 children</div>
          {[['On selumetinib (84%)', 17, 200], ['Natural history (15%)', 3, 25]].map(([l, n, h]) => <div key={l as string}><svg viewBox="0 0 340 20" className="h-auto w-full" role="img" aria-label={`${l}: about ${n} of 20`}><title>{`${l}: about ${n} of 20`}</title>{Array.from({ length: 20 }, (_, i) => <g key={i} fill={i < (n as number) ? hsl(h as number, 65, 48) : 'currentColor'} fillOpacity={i < (n as number) ? 1 : 0.18}><circle cx={9 + i * 17} cy={5} r={3.6} /><rect x={4.5 + i * 17} y={9.5} width={9} height={9} rx={3} /></g>)}</svg><div className="text-xs text-muted-foreground">{l}</div></div>)}
        </div>
      </div>
      <div className="mt-3 overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-xs text-muted-foreground"><th className="pb-1 pr-2 font-medium">Drug and trial</th><th className="pb-1 pr-2 font-medium">Response</th><th className="pb-1 font-medium">Detail</th></tr></thead><tbody>{TRIALS.map(([a, b, c, e]) => <tr key={a} className="border-t"><td className="py-1 pr-2">{a}<div className="text-xs text-muted-foreground">{b}</div></td><td className="py-1 pr-2 font-semibold tabular-nums">{c}%</td><td className="py-1 text-xs text-muted-foreground">{e}</td></tr>)}</tbody></table></div>
      <div className="mt-3"><Verdict tone="info" title="The drug shrinks, it does not cure">MEK inhibitors block the signal that neurofibromin used to damp. They act on the plexiform neurofibroma. They do not protect from MPNST: two children in SPRINT developed one. A lump that grows or hurts on treatment needs imaging and tissue.</Verdict></div>
    </Frame>
  );
}

/* ───────────── MPNST 1: the ladder */
const RUNG: { l: string; tissue: string; hit: string; text: string; stains: string[]; ki: string }[] = [
  { l: 'Healthy nerve', tissue: 'nv-nerve0', hit: 'In NF1, every cell already carries one broken NF1 copy', text: 'Nerve fibers fill the bundle. The one germline hit does nothing visible.', stains: ['he', 'nf', 's100'], ki: 'under 1%' },
  { l: 'Plexiform neurofibroma', tissue: 'neurofibroma-plexiform', hit: 'Second NF1 copy lost in a Schwann cell', text: 'Swollen bundles, pale and watery. In one array study, 15 benign neurofibromas had no recurrent copy-number change at all.', stains: ['he', 'nf', 's100', 'cd34', 'k27me3', 'ki67'], ki: 'very low' },
  { l: 'ANNUBP', tissue: 'annubp', hit: 'CDKN2A/B deleted at 9p21', text: 'A nodule of dark crowded nuclei without the collagen ropes. The same study found the 9p21 deletion in 15 of 16 atypical neurofibromas.', stains: ['he', 's100', 'cd34', 'k27me3', 'ki67'], ki: 'low' },
  { l: 'ANNUBP with increased proliferation', tissue: 'nv-prolif', hit: 'More copy-number changes, still fewer than 8 arms', text: 'Three to 9 mitoses in 2 mm², no necrosis. Until 2024 this was called low-grade MPNST. H3K27me3 is usually still there.', stains: ['he', 's100', 'k27me3', 'ki67'], ki: 'rising' },
  { l: 'High-grade MPNST', tissue: 'mpnst', hit: 'SUZ12 or EED lost, so PRC2 is out; TP53 and 8 or more arms may follow', text: 'PRC2 writes H3K27me3. Without it the mark vanishes from tumor nuclei and stays in vessel nuclei.', stains: ['he', 'k27me3', 's100', 'sox10', 'ki67'], ki: 'median 40%' },
];
const nerve0 = (b: Build) => crossNerve(b, 'neurofibroma', 0);
function PlexiformToMpnst() {
  const [mode, setMode] = useState<'walk' | 'drill'>('walk'); const [i, setI] = useState(1); const r = RUNG[i]; const q = useQuiz<Call>(3); const x = useMemo(() => lesion(q.seed), [q.seed]); const res = callLesion(x); const arms = armsOf(LADDER_SEGS[i]);
  return (
    <Frame id="plexiform-to-mpnst" title="The ladder from neurofibroma to MPNST" sub="Climb one genetic step at a time and watch slide and genome change together. Copy-number plots are simulated." src={['nv-lucas', 'nv-beert', 'nv-lee', 'nv-miet']}>
      <div className="mb-3"><Segmented value={mode} options={[{ v: 'walk', l: 'Climb the ladder' }, { v: 'drill', l: 'Call it yourself' }]} onChange={setMode} label="Mode" /></div>
      {mode === 'walk' ? <>
        <svg viewBox="0 0 360 96" className="mb-2 h-auto w-full" role="group" aria-label="Five steps">
          {RUNG.map((g, j) => { const y = 74 - j * 15, x0 = 6 + j * 70; return <g key={g.l} role="button" tabIndex={0} aria-label={g.l} aria-pressed={i === j} className="cursor-pointer" onClick={() => setI(j)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setI(j); } }}><rect x={x0} y={y} width={68} height={96 - y} rx={4} fill={hsl([210, 142, 42, 24, 355][j], 65, 50)} fillOpacity={i === j ? 0.85 : 0.25} /><text x={x0 + 34} y={y - 4} fontSize={10} textAnchor="middle" fontWeight={i === j ? 700 : 400} fill="currentColor">{['nerve', 'plexiform', 'ANNUBP', '3 to 9 mit.', 'MPNST'][j]}</text></g>; })}
        </svg>
        <Slider label="Step" value={i} min={0} max={4} onChange={setI} hint={r.l} />
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <Scope key={r.tissue} tissue={r.tissue} make={i === 0 ? nerve0 : undefined} seed={2} stains={r.stains} title={r.l} />
          <div className="min-w-0 space-y-3">
            <Verdict tone={i === 4 ? 'stop' : i >= 2 ? 'warn' : 'info'} title={r.l}><strong>{r.hit}.</strong> {r.text}</Verdict>
            <CnvPlot segs={LADDER_SEGS[i]} genes={['NF1', 'CDKN2A', 'TP53']} seed={i + 4} title={`Copy-number plot of ${r.l}`} />
            <div className="grid grid-cols-2 gap-2"><Stat label="Chromosome arms changed" value={`${arms}${arms >= 8 ? ' (8 or more)' : ''}`} /><Stat label="Ki-67" value={r.ki} /></div>
            <p className="text-sm text-muted-foreground">{i < 2 ? 'Most plexiform neurofibromas never take the next step: lifetime MPNST risk in NF1 is 8 to 13 in 100.' : i === 2 ? 'Stop here and you stop the cancer: of 57 atypical neurofibromas removed completely, none came back over a median of 4.1 years.' : i === 3 ? 'Sample the whole lump. A small biopsy may miss a higher rung next door.' : 'SUZ12 sits beside NF1 on 17q, so one large germline deletion can take out a copy of both.'}</p>
          </div>
        </div>
      </> : <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <div className="text-sm font-semibold">A nerve sheath lesion in a person with NF1</div>
          <Rows rows={[['Atypia (dark, enlarged nuclei)', x.atypia ? 'yes' : 'no'], ['Collagen ropes and CD34 lattice', x.arch ? 'lost' : 'kept'], ['Hypercellular', x.cellular ? 'yes' : 'no'], ['Mitoses in 2 mm²', String(x.mit)], ['Necrosis', x.necrosis ? 'yes' : 'no'], ['CDKN2A/B', ['two copies', 'one copy lost', 'both copies lost'][x.cdk]], ['SUZ12 or EED', x.prc2 ? 'inactivated' : 'intact'], ['TP53', x.tp53 ? 'inactivated' : 'intact'], ['Chromosome arms changed', String(x.arms)]]} />
          <svg viewBox="0 0 340 40" className="h-auto w-full" role="img" aria-label={`${x.mit} mitoses on a scale with cuts at 3 and 10`}><title>{`${x.mit} mitoses on a scale with cuts at 3 and 10`}</title>{([[0, 3, 142], [3, 10, 30], [10, 20, 355]] as const).map(([a, b, h]) => <rect key={a} x={10 + a * 16} y={14} width={(b - a) * 16} height={10} fill={hsl(h, 60, 50)} fillOpacity={0.5} />)}<path d={`M${10 + Math.min(20, x.mit) * 16} 12l-5 -8h10z`} fill="currentColor" /><text x={58} y={37} fontSize={10} textAnchor="middle" fill="currentColor">3</text><text x={170} y={37} fontSize={10} textAnchor="middle" fill="currentColor">10</text><text x={330} y={37} fontSize={10} textAnchor="end" fill="currentColor">20 or more</text></svg>
        </div>
        <div className="min-w-0 space-y-3"><Guess q={q} ask="Integrated diagnosis (2024 consensus)" right={res.call} options={(Object.keys(CALL) as Call[]).map((v) => ({ v, l: CALL[v].l }))} />{q.guess ? <><Verdict tone={q.guess === res.call ? 'ok' : 'warn'} title={`${q.guess === res.call ? 'Right' : 'No'}: ${CALL[res.call].l}`}>{res.why}</Verdict><Next onClick={q.next}>Next lesion</Next></> : <p className="text-sm text-muted-foreground">Order of thinking: 10 mitoses, then necrosis, then the molecular features of MPNST, then 3 mitoses, then CDKN2A/B, then count the four features.</p>}</div>
      </div>}
    </Frame>
  );
}

/* ───────────── MPNST 2: marble spotter */
type Find = 'mit' | 'vessel' | 'nec' | 'pale';
const ASK: Record<Find, { l: string; hint: string; yes: string }> = {
  mit: { l: 'a mitosis', hint: 'A dark bar or two dark bars in a clear cell. Use high power.', yes: 'Mitosis: chromosomes in a plate or pulling apart, no nuclear membrane.' }, vessel: { l: 'tumor cells crowding round a vessel', hint: 'Look for a thin vessel with a dark collar inside a pale zone.', yes: 'Perivascular crowding: 48% of MPNST, 8% of cellular schwannomas.' },
  nec: { l: 'necrosis', hint: 'A pink area with sharp edges and no nuclei. Use low power.', yes: 'Map-like necrosis: 78% of MPNST, 15% of cellular schwannomas.' }, pale: { l: 'a pale zone of the marble', hint: 'Few cells in watery stroma between dense bundles. Use low power.', yes: 'Pale, loose zone. Dense and pale zones together make the marble.' },
};
const FINDS = Object.keys(ASK) as Find[];
function MarbleSpotter() {
  const [seed, setSeed] = useState(2); const [got, setGot] = useState<Find[]>([]); const [pts, setPts] = useState<{ x: number; y: number; r: number; hue: number; label: string }[]>([]); const [msg, setMsg] = useState(''); const [tries, setTries] = useState(0); const [n, setN] = useState(5); const [shown, setShown] = useState(false);
  const fd = field('mpnst', seed); const mit = fd.cells.filter((c) => c.state === 1 || c.state === 2); const D = useMemo(() => dense(seed), [seed]); const have = FINDS.filter((f) => f === 'nec' ? fd.pins.some((p) => p.label === 'Necrosis') : f === 'vessel' ? fd.pins.some((p) => p.label.startsWith('Crowding')) : f === 'mit' ? mit.length > 0 : true); const ask = have.find((f) => !got.includes(f)); const per2 = (mit.length / 0.3888) * 2;
  const next = () => { setSeed((s) => s + 1); setGot([]); setPts([]); setMsg(''); setShown(false); };
  const pick = (h: Hit) => { if (!ask) return; setTries((t) => t + 1); const m = mit.find((c) => Math.hypot(c.x - h.x, c.y - h.y) < 9); const ok = ask === 'mit' ? !!m : ask === 'nec' ? h.pin?.label === 'Necrosis' : ask === 'vessel' ? !!h.pin?.label.startsWith('Crowding') : !D(h.x, h.y) && !h.pin; if (ok) { setGot((o) => [...o, ask]); setPts((o) => [...o, { x: h.x, y: h.y, r: ask === 'mit' ? 10 : 30, hue: 150, label: { mit: 'mitosis', vessel: 'vessel', nec: 'necrosis', pale: 'pale' }[ask] }]); setMsg(ASK[ask].yes); } else setMsg(`Not ${ASK[ask].l}. ${h.cell?.state === 3 ? 'That cell is dying: shrunken, pink, with round dark fragments. ' : h.cell ? 'That is a resting tumor cell. ' : ''}${ASK[ask].hint}`); };
  return (
    <Frame id="marble-spotter" title="Marble spotter" sub="Find the four things that make you think MPNST, then grade it by counting mitoses. New glass each round." src={['nv-pek', 'nv-miet']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope key={seed} tissue="mpnst" seed={seed} title="Generated MPNST" stains={['he', 'ki67', 'k27me3', 's100']} labels={!ask} onPick={pick} marks={shown ? mit.map((c) => ({ x: c.x, y: c.y, r: 11, hue: 265 })) : pts} />
        <div className="min-w-0 space-y-3">
          <ol className="flex flex-wrap gap-1.5 text-xs">{have.map((f) => <li key={f} className={cn('rounded-full border px-2.5 py-1', got.includes(f) ? 'border-emerald-500 bg-emerald-500/10' : f === ask ? 'border-primary font-semibold' : 'text-muted-foreground')}>{got.includes(f) ? 'Found: ' : ''}{ASK[f].l}</li>)}</ol>
          <Verdict tone={ask ? 'info' : 'ok'} title={ask ? `Tap ${ASK[ask].l}` : `All ${have.length} found in ${tries} taps`}>{msg || (ask ? ASK[ask].hint : '')}</Verdict>
          {!ask && <><Slider label="How many mitoses are on this glass?" value={n} min={0} max={30} onChange={setN} hint="The glass is 720 by 540 µm, or 0.39 mm²" /><Button variant="soft" onClick={() => setShown(true)}>Show them all</Button>{shown && <Verdict tone={Math.abs(n - mit.length) <= 2 ? 'ok' : 'warn'} title={`${mit.length} on the glass, you said ${n}`}>{`That is ${per2.toFixed(0)} per 2 mm² (10 fields of 0.2 mm²). `}{per2 >= 10 ? 'Ten or more: high grade without needing necrosis.' : per2 >= 3 ? 'Three to 9: with the necrosis here it is high grade.' : 'Under 3: the count alone does not settle it.'} Always report the area: a modern wide-field eyepiece shows more than 0.2 mm² at a time.</Verdict>}</>}
          <Next onClick={next}>New glass</Next>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── MPNST 3: spindle panel */
const SPT: Record<Sp, { l: string; tissue: string; why: string; next: string }> = {
  mpnst: { l: 'MPNST', tissue: 'mpnst', why: 'Patchy or absent S100 and SOX10, and in about half of all cases no H3K27me3 in tumor nuclei.', next: 'If H3K27me3 is kept, prove it: NF1, CDKN2A, SUZ12, EED and TP53 by sequencing, plus the link to a nerve or neurofibroma.' },
  cellular: { l: 'Cellular schwannoma', tissue: 'schwann-cellular', why: 'Every tumor cell holds on to S100 and SOX10, and H3K27me3 is kept.', next: 'Look for the capsule and glassy vessels. Ki-67 was 20% or more in only 1 of 26.' },
  synovial: { l: 'Synovial sarcoma', tissue: 'nv-synovial', why: 'SOX10 is negative, S100 is positive in only 15%, and the nuclei are as even as a wallpaper.', next: 'Order the SS18-SSX antibody: it stained 95 of 100 synovial sarcomas and none of 300 mimics.' },
  melanoma: { l: 'Melanoma', tissue: 'nv-melanoma', why: 'S100 and SOX10 are strong in nearly every cell, which an ordinary MPNST almost never does.', next: 'HMB45, Melan-A, BRAF, and a look at the skin history.' },
};
const MKS: { m: Mk; l: string; pos: string; neg: string }[] = [{ m: 's100', l: 'S100', pos: 'stains tumor cells', neg: 'no stain' }, { m: 'sox10', l: 'SOX10', pos: 'stains tumor nuclei', neg: 'no stain' }, { m: 'k27me3', l: 'H3K27me3', pos: 'kept in tumor nuclei', neg: 'lost in tumor, kept in vessels' }];
/** the stock tissue with this case's stain results written into its tumor cells */
function spTissue(b: Build, dx: Sp, res: Record<Mk, boolean>) { if (dx === 'mpnst') mpnst(b); else TISSUES[SPT[dx].tissue].make(b); const main = { mpnst: 'MPNST cell', cellular: 'Schwann cell, packed', synovial: 'synovial sarcoma cell', melanoma: 'melanoma cell' }[dx]; const full = dx === 'cellular' || dx === 'melanoma'; let alt: (typeof b.f.cells)[number]['k'] | null = null; for (const c of b.f.cells) if (c.k.name === main) { alt ??= { ...c.k, marks: { ...c.k.marks, s100: res.s100 ? (full ? 1 : 0.25) : 0, sox10: res.sox10 ? (full ? 1 : 0.2) : 0, k27me3: res.k27me3 ? 1 : 0 } }; c.k = alt; } }
function SpindlePanel() {
  const q = useQuiz<Sp>(5); const c = useMemo(() => spCase(q.seed), [q.seed]); const [ord, setOrd] = useState<Mk[]>([]); const key = `nv-sp-${q.seed}`; const seed = (q.seed % 11) + 2; const make = (b: Build) => spTissue(b, c.dx, c.res); const p = odds(Object.fromEntries(ord.map((m) => [m, c.res[m]]))); const x = SPT[c.dx];
  return (
    <Frame id="spindle-panel" title="Four spindle cell tumors, three stains" sub="Order as few stains as you need. The bars turn published staining rates into odds, starting from equal chances." src={['nv-pek', 'nv-schaefer', 'nv-prieto', 'nv-karam', 'nv-baranov']}>
      <div className="grid gap-4 md:grid-cols-2">
        <Scope key={key} tissue={key} make={make} seed={seed} stains={['he']} title="Mystery spindle cell tumor of the thigh" labels={false} start={{ x: 170, y: 130, w: 380 }} />
        <div className="min-w-0 space-y-3">
          <div className="text-sm font-medium">Order a stain</div>
          <div className="grid grid-cols-3 gap-2">{MKS.map(({ m, l, pos, neg }) => ord.includes(m) ? <div key={m} className="min-w-0"><Slide tissue={key} make={make} seed={seed} stain={m} view={{ x: 260, y: 190, w: 200 }} title={`${l}: ${c.res[m] ? pos : neg}`} bar={false} /><div className="mt-0.5 text-xs"><strong>{l}</strong>: {c.res[m] ? pos : neg}</div></div> : <button key={m} type="button" onClick={() => setOrd((o) => [...o, m])} className="flex aspect-[4/3] items-center justify-center rounded-lg border-2 border-dashed px-1 text-center text-xs font-medium transition hover:border-primary hover:bg-primary/5">{l}</button>)}</div>
          <div className="space-y-1.5" aria-live="polite">{(Object.keys(SPT) as Sp[]).map((d) => <div key={d} className="grid grid-cols-[7.5rem_1fr_2.5rem] items-center gap-2 text-xs"><span>{SPT[d].l}</span><span className="h-2.5 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full transition-all" style={{ width: `${Math.round(p[d] * 100)}%`, background: hsl({ mpnst: 355, cellular: 190, synovial: 262, melanoma: 28 }[d], 60, 50) }} /></span><span className="text-right tabular-nums">{Math.round(p[d] * 100)}%</span></div>)}</div>
          <Guess q={q} ask="Diagnosis" right={c.dx} options={(Object.keys(SPT) as Sp[]).map((v) => ({ v, l: SPT[v].l }))} />
          {q.guess && <><Verdict tone={q.guess === c.dx ? 'ok' : 'warn'} title={`${q.guess === c.dx ? 'Right' : 'No'}: ${x.l}, with ${ord.length} ${ord.length === 1 ? 'stain' : 'stains'}`}>{x.why} {x.next}</Verdict><Next onClick={() => { q.next(); setOrd([]); }}>Next tumor</Next></>}
        </div>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">Rates used. S100: MPNST 47 of 115, cellular schwannoma 26 of 26, synovial sarcoma 12 of 79, neural crest tumors other than MPNST 140 of 148 (stands in for melanoma). SOX10: 21 of 115, 26 of 26, 0 of 79, desmoplastic melanoma 7 of 9. H3K27me3 fully lost: 51 of 90 conventional MPNST, 0 of 20, 0 of 113, 0 of 53. One series found loss in 9 of 15 synovial sarcomas: antibody and cut-off matter, so never let one stain decide.</p>
    </Frame>
  );
}

/* ───────────── syndromes 1: finder */
function SyndromeFinder() {
  const q = useQuiz<Syn>(1); const f = useMemo(() => family(q.seed), [q.seed]); const s = SYN[f.id]; const Y = [34, 100, 166]; const [open, setOpen] = useState(1); const done = !!q.guess; const clues = done ? f.clues : f.clues.slice(0, open);
  const sick = f.kin.filter((k) => k.sick); const num = (who: string) => sick.findIndex((k) => k.who === who) + 1; const gp = f.kin.filter((k) => k.gen === 0); const left = gp[0].x < 200; const aunt = f.kin[2];
  return (
    <Frame id="syndrome-finder" title="Which gene runs in this family?" sub="Generated families. Read the pedigree, open clues only if you need them, then name the gene." src={['nv-aacr', 'nv-nf1crit', 'nv-waszak', 'nv-cmmrd']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <svg viewBox="0 0 360 206" className="h-auto w-full" role="img" aria-label={`Pedigree with ${sick.length} affected`}>
            <title>{`Pedigree with ${sick.length} affected`}</title>
            <g stroke="currentColor" strokeOpacity={0.6} fill="none" strokeWidth={1.4}><path d={`M${gp[0].x} ${Y[0]}H${gp[1].x}M${(gp[0].x + gp[1].x) / 2} ${Y[0]}V68M${aunt.x} 68H${left ? 140 : 220}M${aunt.x} 68V${Y[1]}M${left ? 140 : 220} 68V${Y[1]}M140 ${Y[1]}H220M180 ${Y[1]}V134M110 134H250M110 134V${Y[2]}M180 134V${Y[2]}M250 134V${Y[2]}`} />{f.id === 'cmmrd' && <path d={`M152 ${Y[1] - 4}H208`} />}</g>
            {f.kin.map((k) => { const y = Y[k.gen]; const c = k.sick ? hsl(355, 65, 50) : 'hsl(var(--card))'; const half = done && k.carrier && !k.sick; return <g key={k.who}>{k.sex === 'm' ? <rect x={k.x - 12} y={y - 12} width={24} height={24} rx={2} fill={c} stroke="currentColor" strokeWidth={1.6} /> : <circle cx={k.x} cy={y} r={12.5} fill={c} stroke="currentColor" strokeWidth={1.6} />}{half && <circle cx={k.x} cy={y} r={4} fill={hsl(262, 60, 55)} />}{k.sick && <text x={k.x} y={y + 4.5} fontSize={12} fontWeight={700} textAnchor="middle" fill="#fff">{num(k.who)}</text>}<text x={k.x} y={y + 25} fontSize={10} textAnchor="middle" fontWeight={k.me ? 700 : 400} fill="currentColor">{k.who}</text>{k.me && <path d={`M${k.x - 30} ${y + 14}l12 -9m-7 0h7v7`} stroke="currentColor" strokeWidth={1.8} fill="none" />}</g>; })}
          </svg>
          <ol className="space-y-0.5 text-sm">{sick.map((k, i) => <li key={k.who}><strong>{i + 1}. {k.me ? 'Patient' : k.who[0].toUpperCase() + k.who.slice(1)}:</strong> {k.sick}</li>)}</ol>
          <p className="text-xs text-muted-foreground">Square male, circle female, red affected, number = list.{f.id === 'cmmrd' ? ' Double line: the parents are related.' : ''}{done && f.kin.some((k) => k.carrier && !k.sick) ? ' Violet dot: carries a variant without a tumor.' : ''}</p>
        </div>
        <div className="min-w-0 space-y-3">
          {f.tissue && TISSUES[f.tissue] && <Slide tissue={f.tissue} seed={(q.seed % 5) + 1} view={{ x: 170, y: 130, w: 380 }} title="Slide of the patient's tumor" />}
          <ul className="list-disc pl-5 text-sm">{clues.map((c) => <li key={c}>{c}</li>)}</ul>
          {!done && open < f.clues.length && <Button variant="soft" onClick={() => setOpen((o) => o + 1)}>One more clue</Button>}
          <Guess q={q} ask="What do you test?" right={f.id} options={f.options.map((v) => ({ v, l: v === 'none' ? 'No germline test on this alone' : SYN[v].gene }))} />
          {done && <><Verdict tone={q.guess === f.id ? 'ok' : 'warn'} title={`${q.guess === f.id ? 'Right' : 'No'}: ${s.l}`}>{s.why} {f.deNovo ? 'The family is clear because the variant is new in this child. A quiet family never rules a syndrome out.' : s.how === 'rec' ? 'Both parents carry one broken copy and are well: recessive.' : ''}</Verdict><Rows rows={[['Gene', s.gene], ['Next', s.next]]} /><Next onClick={() => { q.next(); setOpen(1); }}>Next family</Next></>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── syndromes 2: slide to gene */
const FLAGS: { t: string; st: string; who: string; view: number; gene: string; not: [string, string]; see: string; why: string }[] = [
  { t: 'nv-sega', st: 'he', who: 'Boy, 9, mass at the foramen of Monro', view: 380, gene: 'TSC1 and TSC2', not: ['SMARCB1', 'PTCH1'], see: 'large glassy cells with ganglion-like nuclei', why: 'SEGA is a major criterion for tuberous sclerosis. Two major, or one major with two minor, make it definite.' },
  { t: 'nv-cpc', st: 'p53', who: 'Girl, 2, tumor filling the lateral ventricle', view: 380, gene: 'Germline TP53', not: ['VHL', 'NF2'], see: 'strong p53 in nearly every epithelial nucleus', why: 'TP53 was mutated in half of choroid plexus carcinomas. Ask about Li-Fraumeni before radiation is planned.' },
  { t: 'nv-atrt', st: 'ini1', who: 'Boy, 7 months, cerebellar mass', view: 380, gene: 'SMARCB1', not: ['APC', 'TSC2'], see: 'no INI1 in tumor nuclei, brown vessel nuclei', why: 'About 1 in 3 children with a rhabdoid tumor have a germline SMARCB1 change. Siblings may be at risk.' },
  { t: 'nv-shh', st: 'p53', who: 'Girl, 11, midline cerebellar tumor, GAB1 positive', view: 180, gene: 'Germline TP53', not: ['APC', 'SMARCB1'], see: 'large nuclei with big nucleoli, p53 strong', why: 'In SHH medulloblastoma with a TP53 mutation, 56% of children carried it in the germline.' },
  { t: 'nv-hemangio', st: 'inhibin', who: 'Woman, 27, cerebellar cyst with a nodule', view: 380, gene: 'VHL', not: ['PTEN', 'NF1'], see: 'foamy inhibin-positive cells in a net of capillaries', why: '38% of people with a CNS hemangioblastoma in one surgical series had VHL. Look at the eyes, kidneys and adrenals.' },
  { t: 'nv-giant', st: 'he', who: 'Boy, 8, cafe-au-lait spots, frontal tumor, NF1 test negative', view: 380, gene: 'PMS2, MSH6, MSH2, MLH1', not: ['NF2', 'VHL'], see: 'giant cells with many nuclei in a malignant glioma', why: 'Constitutional mismatch repair deficiency copies the skin of NF1. Order the four repair proteins and check that normal cells lost one too. Checkpoint inhibitors work on these hypermutated tumors, so the answer changes treatment.' },
  { t: 'mmnst', st: 'he', who: 'Man, 24, tumor of a thoracic nerve root, freckled lips', view: 380, gene: 'PRKAR1A', not: ['BRCA2', 'SUFU'], see: 'pigment in most cells, with psammoma bodies', why: 'Between 5 and 50% of malignant melanotic nerve sheath tumors belong to Carney complex. A heart myxoma is the finding not to miss.' },
  { t: 'nv-ini1', st: 'ini1', who: 'Woman, 34, third painful schwannoma, hearing nerves clear', view: 380, gene: 'SMARCB1, LZTR1 and NF2', not: ['PTCH1', 'TP53'], see: 'brown and blue nuclei mixed in one schwannoma', why: 'Mixed INI1 staining was seen in 93% of familial schwannomatosis tumors, 83% in NF2 and 5% of single sporadic ones.' },
  { t: 'pilo', st: 'he', who: 'Girl, 4, glioma of both optic nerves', view: 380, gene: 'NF1', not: ['VHL', 'SUFU'], see: 'hair-like cells, Rosenthal fibers and microcysts', why: 'Optic pathway glioma is one NF1 criterion. Count her spots: with 6 of them the diagnosis is made.' },
  { t: 'schwann', st: 'he', who: 'Man, 68, one vestibular schwannoma, no skin or eye signs', view: 380, gene: 'None on this alone', not: ['NF2', 'SMARCB1'], see: 'an ordinary schwannoma', why: 'One vestibular schwannoma at this age is a chance event: more than 1 person in 500 gets one in a lifetime. Both sides, or a young patient, would change that.' },
];
function SlideToGene() {
  const q = useQuiz<string>(0); const order = useMemo(() => { const R = rng(41); const a = FLAGS.map((_, i) => i); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, []); const x = FLAGS[order[((q.seed % FLAGS.length) + FLAGS.length) % FLAGS.length]]; const opts = [x.gene, ...x.not]; const turn = q.seed % 3; const list = [...opts.slice(turn), ...opts.slice(0, turn)];
  return (
    <Frame id="slide-to-gene" title="The slide raises its hand" sub="Ten slides. Each asks one question: should somebody test the blood, and for what?" src={['nv-zhuk', 'nv-tab', 'nv-eaton', 'nv-conway', 'nv-cmmrd', 'nv-rrd', 'nv-ini1']}>
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Scope key={q.seed} tissue={x.t} seed={(q.seed % 4) + 1} stains={q.guess ? TISSUES[x.t]?.stains : ['he', ...(x.st === 'he' ? [] : [x.st])]} title={`Slide from: ${x.who}`} labels={!!q.guess} start={{ x: 360 - x.view / 2, y: 270 - x.view * 0.375, w: x.view }} />
        <div className="min-w-0 space-y-3">
          <p className="font-medium">{x.who}.</p>
          <Guess q={q} ask="Which germline test does this slide call for?" right={x.gene} options={list.map((v) => ({ v, l: v }))} />
          {q.guess ? <><Verdict tone={q.guess === x.gene ? 'ok' : 'warn'} title={`${q.guess === x.gene ? 'Right' : 'No'}: ${x.gene}`}>You see {x.see}. {x.why}</Verdict><p className="text-sm text-muted-foreground">Report line: “{x.gene === 'None on this alone' ? 'Sporadic schwannoma favored. No finding to suggest a syndrome.' : `This tumor type can be a sign of an inherited condition. Referral to genetics is suggested (${x.gene}).`}”</p><Next onClick={q.next} /></> : <p className="text-sm text-muted-foreground">{x.st === 'he' ? 'H&E is all you need here.' : 'One special stain is on the tray. Switch to it.'}</p>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── syndromes 3: two hits */
const HITS: { l: string; g: number; s: number; max: number; unit: string; many: number; note: string; src: string }[] = [
  { l: 'MPNST', g: 26, s: 62, max: 90, unit: ' years', many: 1, note: 'Median age 26 in 21 people with NF1 against 62 in 37 people without it.', src: 'Manchester series' },
  { l: 'Rhabdoid tumor', g: 6, s: 18, max: 60, unit: ' months', many: 0.8, note: 'Median age 6 months with a germline SMARCB1 variant against 18 months without, in 74 children.', src: 'French series' },
  { l: 'Hemangioblastoma', g: 30, s: 50, max: 90, unit: ' years', many: 1.4, note: 'Of 15 people with VHL, 53% had more than one. All 8 people with several tumors had VHL. The two ages here are for illustration only.', src: 'surgical series, 1973 to 1999' },
];
function TwoHits() {
  const [k, setK] = useState(0); const [age, setAge] = useState(30); const [seed, setSeed] = useState(1); const [mean, setMean] = useState(1); const x = HITS[k]; const a = Math.min(age, x.max); const pts = (f: (t: number, m: number) => number, m: number): [number, number][] => Array.from({ length: 61 }, (_, i) => [(i / 60) * x.max, f((i / 60) * x.max, m) * 100]); const pg = oneHit(a, x.g), ps = twoHit(a, x.s);
  const people = useMemo(() => { const R = rng(seed * 7 + 2); return Array.from({ length: 12 }, () => { let n = 0; for (let t = 0; t < 40 && n === 0; t++) n = draw(R, mean); return Math.min(9, Math.max(1, n)); }); }, [seed, mean]); const several = people.filter((n) => n > 1).length;
  return (
    <Frame id="two-hits" title="Born one hit down" sub="Why an inherited tumor comes early and comes again. Curves are the simplest one-hit and two-hit models, drawn through published median ages." src={['nv-evans', 'nv-bourd', 'nv-conway']}>
      <Presets label="Tumor:" items={HITS.map((h, i) => ({ l: h.l, v: i }))} onPick={(i) => { setK(i); setAge(Math.round(HITS[i].g * 1.1)); setMean(HITS[i].many); }} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Plot x={[0, x.max]} y={[0, 100]} xTicks={[0, 1, 2, 3, 4, 5, 6].map((i) => (i * x.max) / 6)} yTicks={[0, 25, 50, 75, 100]} xLabel={`age in${x.unit}`} yLabel="already diagnosed, %" title={`${x.l}: share diagnosed by age`}>
            {(sx, sy) => <><path d={pathOf(pts(oneHit, x.g), sx, sy)} fill="none" stroke={hsl(355, 70, 52)} strokeWidth={2.6} /><path d={pathOf(pts(twoHit, x.s), sx, sy)} fill="none" stroke={hsl(215, 65, 52)} strokeWidth={2.6} strokeDasharray="7 4" /><line x1={sx(a)} x2={sx(a)} y1={sy(0)} y2={sy(100)} stroke="currentColor" strokeOpacity={0.6} /><circle cx={sx(a)} cy={sy(pg * 100)} r={5} fill={hsl(355, 70, 52)} /><circle cx={sx(a)} cy={sy(ps * 100)} r={5} fill={hsl(215, 65, 52)} /><path d={`M${sx(x.g)} ${sy(50)}m-5 0h10m-5 -5v10M${sx(x.s)} ${sy(50)}m-5 0h10m-5 -5v10`} stroke="currentColor" strokeWidth={1.6} /></>}
          </Plot>
          <div className="flex flex-wrap gap-x-4 text-xs"><span><span className="mr-1 inline-block h-0.5 w-6 align-middle" style={{ background: hsl(355, 70, 52) }} />inherited, one hit to go</span><span><span className="mr-1 inline-block w-6 border-t-2 border-dashed align-middle" style={{ borderColor: hsl(215, 65, 52) }} />sporadic, two hits to go</span><span>+ median</span></div>
          <Slider label="Age" value={a} min={0} max={x.max} unit={x.unit} onChange={setAge} />
          <div className="grid grid-cols-2 gap-2"><Stat label="Inherited, diagnosed by then" value={`${Math.round(pg * 100)}%`} /><Stat label="Sporadic, diagnosed by then" value={`${Math.round(ps * 100)}%`} /></div>
          <p className="text-sm text-muted-foreground">{x.note} ({x.src})</p>
        </div>
        <div className="min-w-0 space-y-3">
          <div className="text-sm font-medium">Twelve carriers who got at least one tumor: how many did each get?</div>
          <svg viewBox="0 0 360 150" className="h-auto w-full" role="img" aria-label={`${several} of 12 carriers have more than one tumor`}><title>{`${several} of 12 carriers have more than one tumor`}</title>{people.map((n, i) => { const cx = 30 + (i % 6) * 60, cy = 34 + Math.floor(i / 6) * 74; return <g key={i}><circle cx={cx} cy={cy - 20} r={6} fill="currentColor" fillOpacity={0.35} /><rect x={cx - 17} y={cy - 11} width={34} height={38} rx={9} fill="currentColor" fillOpacity={0.12} />{Array.from({ length: n }, (_, j) => <circle key={j} cx={cx - 9 + (j % 3) * 9} cy={cy - 3 + Math.floor(j / 3) * 10} r={3.8} fill={hsl(355, 70, 52)} />)}</g>; })}</svg>
          <Slider label="Average number of second hits per carrier (yours to set)" value={mean} min={0.1} max={4} step={0.1} onChange={setMean} />
          <div className="grid grid-cols-2 gap-2"><Stat label="With more than one, this draw" value={`${several} of 12`} /><Stat label="Expected in the long run" value={`${Math.round(manyGiven(mean) * 100)}%`} /></div>
          <Next onClick={() => setSeed((s) => s + 1)}>Draw 12 more</Next>
          <Verdict tone="info" title="What to do with it">{a < x.g ? `At this age an inherited cause deserves a test even if the family is quiet.` : 'Ask three things of every tumor: is the patient young for it, is there more than one, and is there another sign on the skin or in the family?'} A sporadic tumor needs two rare events in the same cell. A carrier needs one, and has millions of cells waiting for it.</Verdict>
        </div>
      </div>
    </Frame>
  );
}

export const TOOLS_NV: Record<string, () => ReactElement> = {
  'antoni-slider': () => <AntoniSlider />,
  'merlin-brake': () => <MerlinBrake />,
  'schwann-variants': () => <SchwannVariants />,
  'nerve-cross': () => <NerveCross />,
  'nf1-criteria': () => <Nf1Criteria />,
  'mek-shrink': () => <MekShrink />,
  'plexiform-to-mpnst': () => <PlexiformToMpnst />,
  'marble-spotter': () => <MarbleSpotter />,
  'spindle-panel': () => <SpindlePanel />,
  'syndrome-finder': () => <SyndromeFinder />,
  'slide-to-gene': () => <SlideToGene />,
  'two-hits': () => <TwoHits />,
};
