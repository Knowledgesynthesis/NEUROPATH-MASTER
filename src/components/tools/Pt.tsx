/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Check, Shuffle, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Segmented, Slider, Verdict } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { Crowd } from '@/components/care/Crowd';
import { BrainMap, type Lesion, type RegionMark } from '@/components/micro/BrainMap';
import { Scope } from '@/components/micro/Scope';
import { Slide, type Hit } from '@/components/micro/Slide';
import { field } from '@/micro';
import { STAINS } from '@/micro/stains';
import { W, type Kind } from '@/micro/tissue';
import { MID, EPTUM, RINGS, edgeAt, makeBand, makeEdgeF, makeHunt, makeRings, type Band, type Hunt, type RosetteId } from '@/micro/recipes/pt';
import { NEUROCYTE } from '@/micro/recipes/ga';
import { TUMOR } from '@/micro/recipes/core';
import { pathOf } from '@/lib/plot';
import { rng } from '@/lib/skin';
import { cn, wordTone } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import { ageFit, bandOf, bandProfile, beyond, childGroup, edgeWord, nameRing, pct, peakAt, perHundred, shuffle, type AgeBand, type CellId, type CoreId, type Fit } from '@/lib/clinical/pt';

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
const nm = (s: string) => STAINS[s]?.name ?? s;
/** items in an endless mixed order without repeats inside one round */
const pick = <T,>(all: readonly T[], seed: number, salt: number): T => { const n = all.length; const round = Math.floor(seed / n); return shuffle(all, rng(round * 131 + salt))[((seed % n) + n) % n]; };

/* ───────────── 1a. name the pattern ───────────── */
type PatId = 'infil' | 'solid' | 'near' | 'clear' | 'blue' | 'spindle' | 'epi' | 'giant' | 'inflam' | 'necro';
const PATS: { id: PatId; l: string; see: string; ask: string }[] = [
  { id: 'infil', l: 'Infiltrating', see: 'Abnormal nuclei between living neurons and axons.', ask: 'IDH, ATRX, then H3 in the midline or a child. Axons on neurofilament prove the seepage.' },
  { id: 'solid', l: 'Solid, sharp edge', see: 'Cells pushed together; the brain stops where they start.', ask: 'Is it glial, meningeal or carcinoma? GFAP, SSTR2A and keratin split the three.' },
  { id: 'near', l: 'Nearly normal', see: 'The layout of the brain is kept. Something is subtly off.', ask: 'Was the target hit? Then count, compare spacing, and stain for what H&E hides.' },
  { id: 'clear', l: 'Clear cell', see: 'Round nuclei in empty-looking bodies.', ask: 'Where is it: brain, ventricle, dura? IDH, synaptophysin, EMA, SSTR2A, PAX8.' },
  { id: 'blue', l: 'Small blue cell', see: 'Dark, crowded nuclei with hardly any cell body.', ask: 'How old? INI1 in every child. Synaptophysin, LIN28A, CD20, keratin.' },
  { id: 'spindle', l: 'Spindle cell', see: 'Long nuclei in bundles.', ask: 'SOX10, SSTR2A, STAT6, GFAP.' },
  { id: 'epi', l: 'Epithelioid or papillary', see: 'Cells with plump bodies and borders, in nests or round vessels.', ask: 'Keratin and an organ marker first. SOX10 for melanoma, INI1, BRAF V600E.' },
  { id: 'giant', l: 'Giant, pleomorphic', see: 'Huge, many-shaped or multiple nuclei.', ask: 'Count mitoses before you panic. BRAF V600E, reticulin, TTF-1, p53.' },
  { id: 'inflam', l: 'Inflammatory', see: 'Lymphocytes, plasma cells or foamy macrophages lead the picture.', ask: 'Is a tumor hiding? CD68, Luxol fast blue, neurofilament, CD20, OCT3/4, SSTR2A.' },
  { id: 'necro', l: 'Necrotic', see: 'Dead tissue leads the picture.', ask: 'What stands at the border: fenced tumor nuclei, scarred vessels, macrophages or pus?' },
];
interface Spec { k: string; p: PatId; also?: PatId; dx: string; to: string; age: string; site: string; good: [string, string]; fine?: string[]; why: string }
const SPECS: Spec[] = [
  { k: 'astro3', p: 'infil', dx: 'Astrocytoma, IDH-mutant', to: 'astrocytoma', age: '36 years', site: 'frontal lobe', good: ['idh', 'atrx'], fine: ['p53', 'olig2'], why: 'IDH1 R132H proves a diffuse glioma, and lost ATRX makes it an astrocytoma.' },
  { k: 'pt-edge-infiltrate', p: 'infil', dx: 'Infiltrating glioma, no IDH1 R132H: sequence it', to: 'glioblastoma', age: '61 years', site: 'temporal lobe', good: ['idh', 'nf'], fine: ['olig2', 'atrx'], why: 'Neurofilament shows axons running through the tumor. A negative IDH1 stain asks for sequencing and for TERT, EGFR and chromosomes 7 and 10.' },
  { k: 'pt-edge-push', p: 'solid', also: 'epi', dx: 'Metastasis of lung adenocarcinoma', to: 'metastasis', age: '64 years', site: 'gray-white junction', good: ['ck', 'ttf1'], fine: ['ema'], why: 'Keratin proves carcinoma, TTF-1 points to the lung.' },
  { k: 'ros-pseudo', p: 'solid', dx: 'Ependymoma', to: 'ependymoma', age: '5 years', site: 'fourth ventricle', good: ['ema', 'gfap'], fine: ['olig2'], why: 'GFAP fills the pink zones round vessels; EMA draws dots and tiny rings.' },
  { k: 'meningo', p: 'solid', dx: 'Meningioma', to: 'meningioma', age: '58 years', site: 'dura, convexity', good: ['sstr2', 'ema'], fine: ['pr'], why: 'SSTR2A with EMA leaves very few meningiomas unproven.' },
  { k: 'astro-edge', p: 'near', also: 'infil', dx: 'Edge of an IDH-mutant astrocytoma', to: 'astrocytoma', age: '33 years', site: 'insula', good: ['idh', 'atrx'], fine: ['p53', 'olig2'], why: 'A single IDH-positive cell between neurons is enough. H&E alone may say "gliosis".' },
  { k: 'gliosis', p: 'near', dx: 'Reactive gliosis', to: 'cell-reactions', age: '47 years', site: 'beside an old lesion', good: ['gfap', 'idh'], fine: ['ki67', 'p53'], why: 'GFAP shows even spacing and long processes; IDH1 is negative. Then ask whether the needle missed the target.' },
  { k: 'alzheimer', p: 'near', dx: 'Alzheimer change', to: 'alzheimer', age: '79 years', site: 'temporal cortex', good: ['abeta', 'tau'], fine: ['silver', 'congo', 'p62'], why: 'The layout is normal. Plaques and tangles need amyloid and tau stains.' },
  { k: 'oligo', p: 'clear', dx: 'Oligodendroglioma', to: 'oligodendroglioma', age: '45 years', site: 'frontal lobe', good: ['idh', 'atrx'], fine: ['olig2', 'p53'], why: 'IDH mutant with ATRX kept: now test 1p and 19q, which decide the name.' },
  { k: 'ga-neurocytoma', p: 'clear', dx: 'Central neurocytoma', to: 'neurocytoma', age: '28 years', site: 'lateral ventricle', good: ['syn', 'neun'], fine: ['olig2', 'idh'], why: 'Synaptophysin in the cells and NeuN in many nuclei: nerve cells, not glia.' },
  { k: 'clear-cell-epend', p: 'clear', dx: 'Clear cell ependymoma', to: 'ependymoma', age: '8 years', site: 'frontal lobe, cystic', good: ['ema', 'l1cam'], fine: ['olig2', 'gfap', 'idh'], why: 'EMA dots and L1CAM in a child with "fried eggs". The pushing edge and a pseudorosette were on the H&E.' },
  { k: 'clear-cell-mening', p: 'clear', dx: 'Clear cell meningioma', to: 'meningioma', age: '11 years', site: 'lumbar dura', good: ['sstr2', 'ema'], fine: ['pas', 'pax8', 'ck'], why: 'SSTR2A marks the membranes. Lost SMARCE1 completes the proof.' },
  { k: 'rcc-met', p: 'clear', dx: 'Metastasis of clear cell kidney cancer', to: 'metastasis', age: '66 years', site: 'cerebellum', good: ['pax8', 'ck'], fine: ['cd10', 'ema', 'inhibin'], why: 'Nests in a net of vessels. PAX8 and keratin answer; hemangioblastoma lacks keratin.' },
  { k: 'hemangioblastoma', p: 'clear', dx: 'Hemangioblastoma', to: 'dura-others', age: '38 years', site: 'cerebellum, cyst with nodule', good: ['inhibin', 'ck'], fine: ['pax8', 'cd34'], why: 'Inhibin positive, keratin negative. Ask about von Hippel-Lindau disease.' },
  { k: 'germinoma', p: 'clear', also: 'inflam', dx: 'Germinoma', to: 'germ-cell', age: '14 years', site: 'pineal region', good: ['oct4', 'kit'], fine: ['cd3', 'sall4'], why: 'Two populations: big clear cells and lymphocytes. OCT3/4 lights the nuclei of the big ones.' },
  { k: 'medullo', p: 'blue', dx: 'Medulloblastoma', to: 'medulloblastoma', age: '7 years', site: 'cerebellum', good: ['syn', 'ini1'], fine: ['bcat', 'yap1', 'gab1', 'p53'], why: 'Synaptophysin positive, INI1 kept. Then beta-catenin, YAP1, GAB1 and p53 for the group.' },
  { k: 'atrt', p: 'blue', also: 'epi', dx: 'Atypical teratoid/rhabdoid tumor', to: 'atrt', age: '14 months', site: 'posterior fossa', good: ['ini1', 'ema'], fine: ['syn', 'sma', 'gfap'], why: 'Lost INI1 makes the diagnosis; vessels keep it. EMA belongs to its mixed stain pattern.' },
  { k: 'ros-multi', p: 'blue', dx: 'Embryonal tumor with multilayered rosettes', to: 'rare-embryonal', age: '2 years', site: 'parietal lobe', good: ['lin28a', 'ini1'], fine: ['syn'], why: 'LIN28A diffuse, INI1 kept. Confirm with C19MC.' },
  { k: 'pineoblastoma', p: 'blue', dx: 'Pineoblastoma', to: 'pineal', age: '4 years', site: 'pineal region', good: ['syn', 'ini1'], fine: ['ki67'], why: 'A synaptophysin-positive embryonal tumor with INI1 kept, in the pineal gland. Ask about RB1 and DICER1.' },
  { k: 'gbm-small', p: 'blue', also: 'infil', dx: 'Small cell glioblastoma', to: 'glioblastoma', age: '68 years', site: 'temporal lobe', good: ['olig2', 'idh'], fine: ['gfap', 'ki67', 'syn', 'ck'], why: 'OLIG2 proves glia in an adult small blue cell tumor. Look for EGFR amplification.' },
  { k: 'schwann', p: 'spindle', dx: 'Schwannoma', to: 'schwannoma', age: '52 years', site: 'cerebellopontine angle', good: ['sox10', 's100'], fine: ['sstr2'], why: 'SOX10 in every nucleus. S100 alone could be a fibrous meningioma.' },
  { k: 'mening-fibrous', p: 'spindle', dx: 'Fibrous meningioma', to: 'meningioma', age: '60 years', site: 'cerebellopontine angle', good: ['sstr2', 'sox10'], fine: ['ema', 'stat6'], why: 'SSTR2A positive, SOX10 negative. S100 in a third of cells is the trap.' },
  { k: 'sft', p: 'spindle', dx: 'Solitary fibrous tumor', to: 'dura-others', age: '49 years', site: 'dura', good: ['stat6', 'cd34'], fine: ['sstr2'], why: 'STAT6 in the nucleus is the proof.' },
  { k: 'nv-melanoma', p: 'spindle', also: 'epi', dx: 'Spindle cell melanoma', to: 'metastasis', age: '55 years', site: 'two lesions, one bled', good: ['sox10', 'hmb45'], fine: ['melana', 's100'], why: 'SOX10 plus a melanocytic marker. S100 is no help inside the brain, because glia stain too.' },
  { k: 'mn-dural-met', p: 'epi', dx: 'Breast cancer in the dura', to: 'metastasis', age: '57 years', site: 'dura', good: ['ck', 'gata3'], fine: ['sstr2', 'ema'], why: 'Keratin, then GATA3 for breast.' },
  { k: 'gbm-epithelioid', p: 'epi', dx: 'Epithelioid glioblastoma', to: 'glioblastoma', age: '29 years', site: 'frontal lobe', good: ['braf', 'gfap'], fine: ['ck', 'ini1', 'hmb45', 'sox10'], why: 'GFAP keeps it glial, BRAF V600E is common and opens a treatment. Keratin can fool you here.' },
  { k: 'ptpr', p: 'epi', dx: 'Papillary tumor of the pineal region', to: 'pineal', age: '34 years', site: 'pineal region', good: ['ck', 'syn'], fine: ['ttf1', 'ema', 'gfap'], why: 'Strong keratin with little synaptophysin. Exclude a metastasis and a choroid plexus tumor.' },
  { k: 'pxa', p: 'giant', dx: 'Pleomorphic xanthoastrocytoma', to: 'pxa', age: '19 years', site: 'temporal lobe, on the surface', good: ['braf', 'retic'], fine: ['cd34', 'gfap', 'ki67'], why: 'Ugly cells, few mitoses. BRAF V600E and a reticulin net round single cells.' },
  { k: 'sega', p: 'giant', dx: 'Subependymal giant cell astrocytoma', to: 'sega', age: '13 years', site: 'foramen of Monro', good: ['ttf1', 'gfap'], fine: ['syn', 's100'], why: 'TTF-1 in the nuclei of a giant cell tumor at the foramen of Monro: think tuberous sclerosis.' },
  { k: 'gbm-giant', p: 'giant', dx: 'Giant cell glioblastoma', to: 'glioblastoma', age: '48 years', site: 'parietal lobe', good: ['p53', 'gfap'], fine: ['olig2', 'idh', 'mlh1', 'ki67', 'retic'], why: 'Mitoses, necrosis and p53 set it apart from the friendlier giant cell tumors.' },
  { k: 'demyelination-mimic', p: 'inflam', dx: 'Tumefactive demyelination', to: 'dangerous-mimics', age: '37 years', site: 'white matter, open ring', good: ['lfb', 'nf'], fine: ['cd68', 'mbp', 'cd3'], why: 'Myelin gone, axons kept, foamy macrophages full of myelin. Not a tumor.' },
  { k: 'mn-lympho', p: 'inflam', dx: 'Lymphoplasmacyte-rich meningioma', to: 'meningioma', age: '44 years', site: 'dura', good: ['sstr2', 'cd138'], fine: ['ema', 'igg4', 'cd3'], why: 'SSTR2A finds the pale nests that the plasma cells hide.' },
  { k: 'em-germgran', p: 'inflam', dx: 'Germinoma hidden by granulomas', to: 'germ-cell', age: '12 years', site: 'suprasellar', good: ['oct4', 'cd68'], fine: ['kit', 'cd3', 'gms', 'afb', 'sall4'], why: 'Before you write "granulomatous inflammation" in a child near the midline, stain for OCT3/4.' },
  { k: 'gbm', p: 'necro', also: 'infil', dx: 'Glioblastoma pattern', to: 'glioblastoma', age: '66 years', site: 'corpus callosum', good: ['idh', 'olig2'], fine: ['gfap', 'ki67', 'atrx', 'p53'], why: 'Fenced necrosis and tufted vessels. IDH decides between glioblastoma and grade 4 astrocytoma.' },
  { k: 'radio-necrosis', p: 'necro', dx: 'Radiation necrosis', to: 'treated-glioma', age: '59 years', site: 'treated field, 14 months later', good: ['olig2', 'ki67'], fine: ['cd68', 'trichrome', 'gfap', 'idh'], why: 'No fence of nuclei, glassy vessel walls, calcium. OLIG2 and Ki-67 search for living tumor.' },
  { k: 'infarct-mimic', p: 'necro', also: 'inflam', dx: 'Organizing infarct', to: 'infarct', age: '71 years', site: 'middle cerebral artery territory', good: ['cd68', 'nf'], fine: ['lfb', 'gfap', 'idh', 'neun'], why: 'Macrophages everywhere and the axons are gone too. That is dead tissue, not demyelination and not glioma.' },
];
const POOL = ['idh', 'atrx', 'gfap', 'syn', 'ema', 'ck', 'sstr2', 'sox10', 'stat6', 'ini1', 'oct4', 'pax8', 'cd20', 'braf', 'lfb', 'nf', 'tau', 'gms', 'inhibin', 'ttf1', 'retic', 'congo'];
function PatternSorter() {
  const q = useQuiz<PatId>(0); const s = pick(SPECS, q.seed, 11); const right = PATS.find((p) => p.id === s.p) ?? PATS[0]; const [st, setSt] = useState<string[]>([]); const [pts, setPts] = useState(0); const [asked, setAsked] = useState(0); const done = st.length === 2;
  const six = useMemo(() => { const R = rng(q.seed * 17 + 3); return shuffle([...s.good, ...shuffle(POOL.filter((x) => !s.good.includes(x) && !s.fine?.includes(x)), R).slice(0, 4)], R); }, [q.seed, s]);
  const add = (x: string) => { if (done || st.includes(x)) return; const now = [...st, x]; setSt(now); if (now.length === 2) { setAsked((v) => v + 2); setPts((v) => v + now.filter((y) => s.good.includes(y)).length); } };
  const g = q.guess ? PATS.find((p) => p.id === q.guess) : undefined; const hit = q.guess === s.p || q.guess === s.also;
  return (
    <Frame id="pattern-sorter" title="What is the pattern? What is the next stain?" sub="Endless slides from the whole site. Name the pattern at low power, then choose two stains. Every slide is generated: a model of the look, not a photograph." src={['pt-blue', 'pt-mini', 'pt-clear', 'pt-met']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Scope key={q.seed} tissue={s.k} seed={q.seed + 3} stains={done ? ['he', ...s.good, ...(s.fine ?? []).slice(0, 2)] : ['he']} labels={done} title={done ? s.dx : 'Mystery slide'} /></div>
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-muted/60 px-3 py-2 text-sm"><span className="font-semibold">Request form:</span> {s.age}, {s.site}</div>
          <div>
            <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm"><span className="font-medium">1. Which pattern leads?</span><span className="shrink-0 text-xs text-muted-foreground" aria-live="polite">{q.ok} of {q.n} patterns, {pts} of {asked} stains</span></div>
            <div className="flex flex-wrap gap-1.5">{PATS.map((p) => <Chip key={p.id} on={q.guess === p.id} disabled={!!q.guess} tone={q.guess ? (p.id === s.p || (p.id === s.also && q.guess === p.id) ? 'right' : p.id === q.guess ? 'wrong' : undefined) : undefined} onClick={() => q.answer(p.id, p.id === s.also ? p.id : s.p)}>{p.l}</Chip>)}</div>
          </div>
          {q.guess && <Verdict tone={hit ? 'ok' : 'warn'} title={hit ? `${g?.l ?? ''}: yes` : `${right.l}, not ${(g?.l ?? '').toLowerCase()}`}>{right.see}{!hit && g ? ` "${g.l}" would mean: ${g.see.charAt(0).toLowerCase()}${g.see.slice(1)}` : ''}</Verdict>}
          {q.guess && <div><div className="mb-1.5 text-sm font-medium">2. Two stains that answer most ({st.length} of 2)</div><div className="flex flex-wrap gap-1.5">{six.map((x) => <Chip key={x} on={st.includes(x)} disabled={done || st.includes(x)} tone={done ? (s.good.includes(x) ? 'right' : st.includes(x) ? 'wrong' : undefined) : undefined} onClick={() => add(x)}>{nm(x)}</Chip>)}</div></div>}
          {done && <><Verdict tone={st.every((x) => s.good.includes(x)) ? 'ok' : 'info'} title={s.dx}>{s.why}</Verdict><p className="text-sm"><span className="font-semibold">For this pattern in general:</span> {right.ask} <Go id={s.to}>Open the topic</Go></p><Next onClick={() => { q.next(); setSt([]); }} /></>}
          {!q.guess && <Note>Stay at low power for the first look. The stains appear under the slide once you have chosen.</Note>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 1b. age and place ───────────── */
type Spot = 'hemi' | 'vent' | 'sella' | 'pineal' | 'pons' | 'cereb' | 'cord' | 'dura';
const SPOTS: { id: Spot; l: string; marks: string[]; lesion: Lesion }[] = [
  { id: 'hemi', l: 'Hemisphere', marks: ['frontal', 'parietal', 'occipital', 'cingulate'], lesion: { x: 214, y: 52, r: 15, kind: 'tumor' } }, { id: 'vent', l: 'Lateral ventricle', marks: ['ventricle'], lesion: { x: 166, y: 110, r: 9, kind: 'tumor' } },
  { id: 'sella', l: 'Sella and chiasm', marks: ['pituitary', 'chiasm', 'hypothalamus'], lesion: { x: 124, y: 172, r: 11, kind: 'tumor' } }, { id: 'pineal', l: 'Pineal region', marks: ['pineal'], lesion: { x: 224, y: 140, r: 9, kind: 'tumor' } },
  { id: 'pons', l: 'Brainstem', marks: ['pons', 'midbrain', 'medulla'], lesion: { x: 184, y: 188, r: 13, kind: 'tumor' } }, { id: 'cereb', l: 'Cerebellum and fourth ventricle', marks: ['cerebellum', 'fourth'], lesion: { x: 262, y: 196, r: 14, kind: 'tumor' } },
  { id: 'cord', l: 'Spinal canal', marks: ['cord'], lesion: { x: 190, y: 254, r: 7, kind: 'tumor' } }, { id: 'dura', l: 'Dura and nerve roots of the skull', marks: [], lesion: { x: 120, y: 30, r: 13, kind: 'tumor' } },
];
interface Tu extends AgeBand { t: string; to: string; at: Spot[]; note?: string }
const TUMORS: Tu[] = [
  { t: 'Glioblastoma, IDH-wildtype', to: 'glioblastoma', at: ['hemi'], med: 66, iqr: [57, 73] }, { t: 'Astrocytoma, IDH-mutant', to: 'astrocytoma', at: ['hemi'], med: 38, iqr: [30, 51] }, { t: 'Oligodendroglioma', to: 'oligodendroglioma', at: ['hemi'], med: 45, iqr: [35, 56] },
  { t: 'Ependymoma, ZFTA fusion', to: 'ependymoma', at: ['hemi'], med: 12, iqr: [4, 26] }, { t: 'ETMR', to: 'rare-embryonal', at: ['hemi', 'pons', 'cereb'], med: 2, iqr: [1, 3] }, { t: 'Neuronal and glioneuronal tumors', to: 'ganglioglioma', at: ['hemi', 'vent'], med: 26, note: 'Ganglioglioma and DNT in the cortex, neurocytoma in the ventricle.' }, { t: 'Angiocentric glioma', to: 'child-low-grade', at: ['hemi'], med: 10, iqr: [5, 17] },
  { t: 'Lymphoma', to: 'cns-lymphoma', at: ['hemi', 'vent'], med: 67 }, { t: 'Choroid plexus tumors', to: 'choroid-plexus', at: ['vent', 'cereb'], med: 20, two: true, note: 'Infants in the lateral ventricle, adults in the fourth.' }, { t: 'Meningioma', to: 'meningioma', at: ['dura', 'vent', 'cord', 'sella'], med: 67 },
  { t: 'Pituitary tumors', to: 'pitnet', at: ['sella'], med: 51, note: 'Already the largest group at 15 to 19 years.' }, { t: 'Craniopharyngioma', to: 'craniopharyngioma', at: ['sella'], med: 45, two: true, note: 'One peak in children, one in adults.' }, { t: 'Germ cell tumors', to: 'germ-cell', at: ['pineal', 'sella'], med: 15 }, { t: 'Pilomyxoid astrocytoma', to: 'pilocytic', at: ['sella'], med: 5, iqr: [2, 15] },
  { t: 'Pilocytic astrocytoma', to: 'pilocytic', at: ['cereb', 'sella', 'pons', 'cord'], med: 11 }, { t: 'Pineal parenchymal tumors', to: 'pineal', at: ['pineal'], med: 34, two: true, note: 'Pineoblastoma in small children, the others in adults.' }, { t: 'Papillary tumor of the pineal region', to: 'pineal', at: ['pineal'], med: 34, iqr: [28, 51] }, { t: 'Diffuse midline glioma, H3 K27M', to: 'midline-glioma', at: ['pons', 'cord'], med: 16, iqr: [8, 32] },
  { t: 'Medulloblastoma, group 3 or 4', to: 'medulloblastoma', at: ['cereb'], med: 8, iqr: [4, 12] }, { t: 'Medulloblastoma, WNT', to: 'medulloblastoma', at: ['cereb'], med: 11, iqr: [8, 15] }, { t: 'Medulloblastoma, SHH, TP53 normal', to: 'medulloblastoma', at: ['cereb'], med: 20, iqr: [5, 31] }, { t: 'Ependymal tumors, all', to: 'ependymoma', at: ['cereb', 'cord'], med: 45, two: true, note: 'Fourth ventricle in small children, spine in adults.' },
  { t: 'Nerve sheath tumors', to: 'schwannoma', at: ['dura', 'cord'], med: 58 }, { t: 'Mesenchymal tumors, such as solitary fibrous tumor', to: 'dura-others', at: ['dura'], med: 51 },
];
const FITS: Record<Fit, { l: string; h: number }> = { usual: { l: 'usual age', h: 150 }, possible: { l: 'possible', h: 40 }, unusual: { l: 'unusual', h: 0 } };
const rank = (f: Fit) => (f === 'usual' ? 0 : f === 'possible' ? 1 : 2);
const AGES = [0, 20, 40, 60, 80];
function AgeSite() {
  const [mode, setMode] = useState<'see' | 'quiz'>('see'); const [spot, setSpot] = useState<Spot>('cereb'); const [age, setAge] = useState(8); const q = useQuiz<string>(1);
  const quiz = useMemo(() => { const R = rng(q.seed * 71 + 9); for (let i = 0; i < 60; i++) { const sp = SPOTS[Math.floor(R() * SPOTS.length)]; const own = TUMORS.filter((t) => t.at.includes(sp.id) && !t.two); if (!own.length) continue; const t = own[Math.floor(R() * own.length)]; const [lo, hi] = bandOf(t); const a = Math.round(lo + (hi - lo) * (0.2 + 0.6 * R())); const wrong = TUMORS.filter((u) => u !== t && !u.two && (!u.at.includes(sp.id) || ageFit(a, u) === 'unusual')); if (wrong.length < 3) continue; const rest = shuffle(wrong.filter((u) => u.at.includes(sp.id)), R).slice(0, 2); const fill = shuffle(wrong.filter((u) => !rest.includes(u)), R).slice(0, 3 - rest.length); return { sp: sp.id, a, t, opts: shuffle([t, ...rest, ...fill], R) }; } return { sp: 'cereb' as Spot, a: 8, t: TUMORS[18], opts: [TUMORS[18], TUMORS[0], TUMORS[9]] }; }, [q.seed]);
  const open = mode === 'see' || !!q.guess; const at = mode === 'see' ? spot : quiz.sp; const yr = mode === 'see' ? age : quiz.a; const S = SPOTS.find((x) => x.id === at) ?? SPOTS[0];
  const list = TUMORS.filter((t) => t.at.includes(at)).map((t) => ({ t, f: ageFit(yr, t) })).sort((a, b) => rank(a.f) - rank(b.f) || Math.abs(a.t.med - yr) - Math.abs(b.t.med - yr));
  const marks: Record<string, RegionMark> = Object.fromEntries(S.marks.map((m) => [m, { hue: 330, amount: 0.35 }])); const X = (v: number) => 12 + v * 3.6; const g = childGroup(yr); const pickAt = (id: string) => { const f = SPOTS.find((x) => x.marks.includes(id)); if (f && mode === 'see') setSpot(f.id); };
  const pc = g ? ([['Pilocytic', g.pilo, 200], ['Other glioma', g.glioma - g.pilo, 230], ['Embryonal', g.embryonal, 300], ['Ependymal', g.ependymal, 160], ['Pituitary', g.pituitary, 35]] as [string, number, number][]) : [];
  return (
    <Frame id="age-site-map" title="Age and place first" sub="Before the slide: which tumors live here, at this age? The green strip is the middle half of patients, or a band round the median when only the median is published." src={['pt-cb25', 'pt-cb22', 'pt-kid', 'pt-met']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'see', l: 'Explore' }, { v: 'quiz', l: 'Guess' }]} onChange={setMode} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <BrainMap view="midline" marks={marks} lesions={[{ ...S.lesion, hue: 330 }]} onPick={mode === 'see' ? pickAt : undefined} title={`Brain cut in the middle, tumor at: ${S.l}`} />
          {mode === 'see' ? <><div className="flex flex-wrap gap-1.5" role="group" aria-label="Place">{SPOTS.map((x) => <Chip key={x.id} on={x.id === spot} onClick={() => setSpot(x.id)}>{x.l}</Chip>)}</div><Slider label="Age" value={age} min={0} max={90} unit=" years" onChange={setAge} /><div className="flex flex-wrap gap-1.5">{([['Toddler, hemisphere', 2, 'hemi'], ['Child, cerebellum', 8, 'cereb'], ['Teenager, pineal', 15, 'pineal'], ['Older adult, dura', 67, 'dura']] as [string, number, Spot][]).map(([l, a, sp]) => <Chip key={l} on={age === a && spot === sp} onClick={() => { setAge(a); setSpot(sp); }}>{l}</Chip>)}</div></>
            : <Guess q={q} ask={`${quiz.a === 0 ? 'Under 1 year' : `${quiz.a} years`}, ${S.l.toLowerCase()}. Best fit?`} options={quiz.opts.map((o) => ({ v: o.t, l: o.t }))} right={quiz.t.t} />}
        </div>
        <div className="min-w-0 space-y-3">
          {open ? <>
            <div aria-live="polite" className="text-sm font-medium">{S.l}, {yr === 0 ? 'under 1 year' : `${yr} years`}: {list.filter((x) => x.f === 'usual').length || 'no'} usual, {list.filter((x) => x.f === 'possible').length} possible</div>
            <svg viewBox={`0 0 360 ${list.length * 34 + 30}`} className="h-auto w-full" role="img" aria-label={`Age bands of tumors at this place: ${S.l}`}><title>{`Age bands of tumors at this place: ${S.l}`}</title>
              {AGES.map((v) => <g key={v}><line x1={X(v)} x2={X(v)} y1={4} y2={list.length * 34 + 8} stroke="currentColor" opacity={0.15} /><text x={X(v)} y={list.length * 34 + 22} fontSize={10} textAnchor="middle" fill="currentColor" className="text-muted-foreground">{v}</text></g>)}
              {list.map(({ t, f }, i) => { const [lo, hi] = bandOf(t); const y = i * 34; return <g key={t.t} opacity={f === 'unusual' ? 0.5 : 1}><text x={12} y={y + 14} fontSize={11.5} fontWeight={f === 'usual' ? 700 : 400} fill="currentColor">{t.t}</text><text x={352} y={y + 14} fontSize={10} textAnchor="end" fill={wordTone(hsl(FITS[f].h))}>{FITS[f].l}</text><rect x={X(lo)} y={y + 19} width={Math.max(4, X(Math.min(hi, 92)) - X(lo))} height={8} rx={4} fill={hsl(150, 50, 45)} opacity={t.iqr ? 0.9 : 0.45} /><circle cx={X(t.med)} cy={y + 23} r={4.5} fill="hsl(var(--background))" stroke="currentColor" strokeWidth={1.8} />{t.two && <text x={X(Math.min(hi, 78)) + 6} y={y + 27} fontSize={10} fill="currentColor">two peaks</text>}</g>; })}
              <line x1={X(yr)} x2={X(yr)} y1={2} y2={list.length * 34 + 8} stroke={hsl(330)} strokeWidth={2} /><text x={350} y={list.length * 34 + 22} fontSize={10} textAnchor="end" fill="currentColor" className="text-muted-foreground">years</text>
            </svg>
            {list.filter((x) => x.f !== 'unusual').slice(0, 3).map(({ t }) => <p key={t.t} className="text-sm"><Go id={t.to}>{t.t}</Go>: median {t.med} years{t.iqr ? `, middle half ${t.iqr[0]} to ${t.iqr[1]}` : ''}. {t.note}</p>)}
            {yr >= 30 && at !== 'pons' && <Note>From middle age on, rule out a <Go id="metastasis">metastasis</Go> at any place. It is the most common tumor of the brain.</Note>}
            {mode === 'quiz' && q.guess && <Next onClick={q.next}>Next patient</Next>}
          </> : <Note>One of these tumors is at home at this place and this age. The others are in the wrong place or decades off.</Note>}
        </div>
      </div>
      {g && open && <div className="mt-4"><div className="mb-1 text-sm font-medium">All tumors at {g.lo} to {g.hi} years ({g.n.toLocaleString('en-US')} in the United States, 2014 to 2018)</div>
        <div className="flex h-7 w-full overflow-hidden rounded-lg border">{pc.filter((p) => p[1] > 0).map(([l, n, h]) => <div key={l} style={{ width: `${pct(n, g.n)}%`, background: hsl(h, 55, 52) }} title={`${l} ${pct(n, g.n).toFixed(0)}%`} />)}</div>
        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs">{pc.filter((p) => p[1] > 0).map(([l, n, h]) => <span key={l} className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: hsl(h, 55, 52) }} />{l} {pct(n, g.n).toFixed(0)}%</span>)}<span className="text-muted-foreground">rest: everything else</span></div></div>}
    </Frame>
  );
}

/* ───────────── 1c. the edge ───────────── */
type EdgeId = 'push' | 'mixed' | 'infiltrate';
const EDGES: Record<EdgeId, { l: string; who: string; say: string }> = {
  push: { l: 'Pushing', who: 'Metastasis, ependymoma, meningioma, schwannoma, hemangioblastoma', say: 'The tumor ends. Outside it lie only reactive astrocytes and squeezed brain.' },
  mixed: { l: 'Mostly solid, frayed', who: 'Pilocytic astrocytoma, PXA, ganglioglioma, small cell carcinoma or melanoma along vessels', say: 'You can draw the border, but a few cells have crossed it. Do not call that a diffuse glioma.' },
  infiltrate: { l: 'Infiltrating', who: 'Astrocytoma, oligodendroglioma, glioblastoma, diffuse midline glioma; lymphoma too', say: 'No line can be drawn. Neurons and axons live on inside the tumor.' },
};
const EDGE_F: Record<EdgeId, number[]> = { push: [0, 0.01], mixed: [0.1, 0.13], infiltrate: [0.6, 0.75, 0.9] };
const edgeCells = (key: string, seed: number, f: number) => beyond(field(key, seed, makeEdgeF(f)).cells.map((c) => ({ x: c.x, y: c.y, tumor: c.k.name === 'tumor cell' })), edgeAt(seed, f), 30);
function EdgeReader() {
  const [mode, setMode] = useState<'see' | 'quiz'>('see'); const [v, setV] = useState(70); const q = useQuiz<EdgeId>(2); const [line, setLine] = useState(true);
  const right = pick(['push', 'mixed', 'infiltrate', 'infiltrate', 'push'] as EdgeId[], q.seed, 5); const f = mode === 'see' ? v / 100 : EDGE_F[right][q.seed % EDGE_F[right].length]; const seed = mode === 'see' ? 2 : q.seed + 10; const key = `pt-edge-${f}`; const open = mode === 'see' || !!q.guess;
  const r = edgeCells(key, seed, f); const w = EDGES[edgeWord(r.share)]; const e = edgeAt(seed, f);
  return (
    <Frame id="edge-reader" title="Where does the tumor end?" sub="Turn a pushing border into an infiltrating one. The counts come from the cells on the slide, a generated model." src={['pt-sat', 'pt-met']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'see', l: 'Slide the edge' }, { v: 'quiz', l: 'Read the edge' }]} onChange={setMode} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Scope key={mode === 'see' ? 'see' : q.seed} tissue={key} make={makeEdgeF(f)} seed={seed} stains={['he', 'nf', 'olig2', 'gfap']} labels={open} title="Tumor edge" marks={open && line ? [80, 190, 300, 410, 500].map((y) => ({ x: e(y), y, r: 7, hue: 330 })) : undefined} /></div>
        <div className="min-w-0 space-y-3">
          {mode === 'see' ? <><Slider label="Infiltration" value={v} min={0} max={100} unit="%" onChange={setV} /><div className="flex flex-wrap gap-1.5">{([['Metastasis-like', 0], ['Frayed', 12], ['Diffuse glioma', 70], ['Far edge', 100]] as [string, number][]).map(([l, n]) => <Chip key={l} on={v === n} onClick={() => setV(n)}>{l}</Chip>)}<Chip on={line} onClick={() => setLine((o) => !o)}>Edge marks</Chip></div></> : <Guess q={q} ask="How does this tumor meet the brain?" options={(['push', 'mixed', 'infiltrate'] as EdgeId[]).map((k) => ({ v: k, l: EDGES[k].l }))} right={right} />}
          {open && <>
            <div className="grid grid-cols-2 gap-2"><Stat label="Tumor cells on the slide" value={r.n} /><Stat label="More than 30 µm beyond the edge" value={`${r.out} (${Math.round(r.share * 100)}%)`} tone={hsl(edgeWord(r.share) === 'push' ? 150 : edgeWord(r.share) === 'mixed' ? 40 : 0)} /></div>
            <Verdict tone={mode === 'quiz' ? (q.guess === right ? 'ok' : 'warn') : 'info'} title={(mode === 'quiz' ? EDGES[right] : w).l}>{(mode === 'quiz' ? EDGES[right] : w).say}</Verdict>
            <p className="text-sm"><span className="font-semibold">Think of:</span> {(mode === 'quiz' ? EDGES[right] : w).who}.</p>
            <p className="text-sm"><span className="font-semibold">Proof:</span> switch to neurofilament. Axons inside the tumor mean that it grew through living brain. Three landmarks show it on H&E: cells hugging neurons, cells along vessels, cells piled under the pia.</p>
          </>}
          {mode === 'quiz' && (q.guess ? <Next onClick={q.next}>Next edge</Next> : <Note>Neurofilament is free. Look for axons and neurons on the tumor side.</Note>)}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2a. name the rosette ───────────── */
type MidId = 'felt' | 'lumen' | 'vessel' | 'dead';
type RqId = RosetteId | 'dead';
const MIDS: { v: MidId; l: string }[] = [{ v: 'felt', l: 'Pink felt' }, { v: 'lumen', l: 'A real hole' }, { v: 'vessel', l: 'A vessel' }, { v: 'dead', l: 'Dead tissue' }];
const RQ: Record<RqId, { l: string; mid: MidId; who: string; to: string; spec: string; stain: string[]; tip: string }> = {
  homer: { l: 'Homer Wright', mid: 'felt', who: 'Medulloblastoma, child, cerebellum', to: 'medulloblastoma', spec: 'In about a third of medulloblastomas. Absence excludes nothing.', stain: ['syn', 'ini1'], tip: 'Small even core, dark primitive cells, mitoses.' },
  flexner: { l: 'Flexner-Wintersteiner', mid: 'lumen', who: 'Retinoblastoma or pineoblastoma, small child', to: 'pineal', spec: 'Highly typical of photoreceptor-like tumors.', stain: ['syn', 'ini1'], tip: 'Tiny hole with cell tufts inside, one row of dark cells.' },
  true: { l: 'True ependymal', mid: 'lumen', who: 'Ependymoma, well differentiated', to: 'ependymoma', spec: 'Typical, but only a minority of ependymomas show it.', stain: ['ema', 'gfap'], tip: 'Wide clean hole, one row of bland cells.' },
  pseudo: { l: 'Perivascular pseudorosette', mid: 'vessel', who: 'Ependymoma, any grade', to: 'ependymoma', spec: 'In most ependymomas, yet neurocytoma, medulloblastoma and glioblastoma can show it.', stain: ['gfap', 'ema'], tip: 'Vessel, then a pink zone without nuclei.' },
  neurocytic: { l: 'Neurocytic', mid: 'felt', who: 'Central neurocytoma, young adult, lateral ventricle', to: 'neurocytoma', spec: 'The place makes the name: in the pineal gland the same ring is pineocytomatous.', stain: ['syn', 'neun'], tip: 'Wide uneven island, round bland nuclei with halos.' },
  pineal: { l: 'Pineocytomatous', mid: 'felt', who: 'Pineocytoma, adult, pineal gland', to: 'pineal', spec: 'Compare with normal pineal gland: lobules are normal, large rosettes are tumor.', stain: ['syn', 'nf'], tip: 'Wide felt core, small even cells, no mitoses.' },
  multi: { l: 'Multilayered', mid: 'lumen', who: 'ETMR, under 3 years, hemisphere', to: 'rare-embryonal', spec: 'The strongest of all rosettes. Confirm with C19MC or DICER1.', stain: ['lin28a', 'ini1'], tip: 'Several rows of dark cells round a slit.' },
  dead: { l: 'Pseudopalisade, no rosette', mid: 'dead', who: 'Glioblastoma, older adult', to: 'glioblastoma', spec: 'Marks a high-grade glioma. The cells leave the middle.', stain: ['olig2', 'gfap'], tip: 'Smudged pink center with crumbs of nuclei, fenced by tumor cells.' },
};
const RQ_IDS = Object.keys(RQ) as RqId[];
const PLACE: Partial<Record<RqId, string>> = { neurocytic: '27 years, lateral ventricle', pineal: '41 years, pineal gland' };
function RosetteQuiz() {
  const q = useQuiz<MidId>(1); const id = pick(RQ_IDS, q.seed, 23); const r = RQ[id]; const [nameG, setName] = useState<RqId | null>(null); const [who, setWho] = useState<RqId | null>(null); const [pts, setPts] = useState(0); const [asked, setAsked] = useState(0);
  const make = useMemo(() => { const R = rng(q.seed * 41 + 7); const k = 0.9 + R() * 0.2; if (id === 'dead') return makeRings({ core: 'dead', rows: 2, size: 32 * k, cell: TUMOR.gbm }, 5, 80); const s = RINGS[id]; return makeRings({ ...s.o, size: s.o.size * k, rows: id === 'multi' ? 4 + Math.floor(R() * 2) : s.o.rows }, s.n, s.per, s.felt, s.say); }, [id, q.seed]);
  const opts = useMemo(() => { const R = rng(q.seed * 29 + 1); const kin: RqId[] = RQ_IDS.filter((x) => x !== id && RQ[x].mid === r.mid); const rest = RQ_IDS.filter((x) => x !== id && !kin.includes(x)); return shuffle([id, ...[...shuffle(kin, R), ...shuffle(rest, R)].slice(0, 3)], R); }, [id, q.seed, r.mid]);
  const whoOpts = useMemo(() => shuffle(opts, rng(q.seed * 13 + 5)), [opts, q.seed]);
  const score = (ok: boolean) => { setAsked((v) => v + 1); if (ok) setPts((v) => v + 1); };
  const next = () => { q.next(); setName(null); setWho(null); };
  return (
    <Frame id="rosette-quiz" title="Name that rosette" sub="Endless generated rings. First the middle, then the name, then the tumor. A teaching model of each pattern." src={['pt-ros', 'pt-retino', 'pt-khan']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Scope key={q.seed} tissue={`rq-${id}-${q.seed}`} make={make} seed={q.seed + 5} stains={who ? ['he', ...r.stain] : ['he']} labels={!!nameG} title="Mystery rosette" start={{ x: 160, y: 120, w: 400 }} /></div>
        <div className="min-w-0 space-y-3">
          {PLACE[id] && <div className="rounded-xl bg-muted/60 px-3 py-2 text-sm"><span className="font-semibold">Request form:</span> {PLACE[id]}</div>}
          <div>
            <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm"><span className="font-medium">1. What fills the middle?</span><span className="shrink-0 text-xs text-muted-foreground" aria-live="polite">{q.ok + pts} of {q.n + asked} right</span></div>
            <div className="flex flex-wrap gap-1.5">{MIDS.map((m) => <Chip key={m.v} on={q.guess === m.v} disabled={!!q.guess} tone={q.guess ? (m.v === r.mid ? 'right' : m.v === q.guess ? 'wrong' : undefined) : undefined} onClick={() => q.answer(m.v, r.mid)}>{m.l}</Chip>)}</div>
          </div>
          {q.guess && <div><div className="mb-1.5 text-sm font-medium">2. Its name?</div><div className="flex flex-wrap gap-1.5">{opts.map((o) => <Chip key={o} on={nameG === o} disabled={!!nameG} tone={nameG ? (o === id ? 'right' : o === nameG ? 'wrong' : undefined) : undefined} onClick={() => { if (nameG) return; setName(o); score(o === id); }}>{RQ[o].l}</Chip>)}</div></div>}
          {nameG && <Verdict tone={nameG === id ? 'ok' : 'warn'} title={r.l}>{r.tip}{nameG !== id ? ` You chose ${RQ[nameG].l}: ${RQ[nameG].tip.charAt(0).toLowerCase()}${RQ[nameG].tip.slice(1)}` : ''}</Verdict>}
          {nameG && <div><div className="mb-1.5 text-sm font-medium">3. The tumor it fits best?</div><div className="flex flex-wrap gap-1.5">{whoOpts.map((o) => <Chip key={o} on={who === o} disabled={!!who} tone={who ? (RQ[o].who === r.who ? 'right' : o === who ? 'wrong' : undefined) : undefined} onClick={() => { if (who) return; setWho(o); score(RQ[o].who === r.who); }}>{RQ[o].who}</Chip>)}</div></div>}
          {who && <><p className="text-sm"><span className="font-semibold">How sure?</span> {r.spec} <Go id={r.to}>Open the topic</Go></p><Note>Two helpful stains are now under the slide.</Note><Next onClick={next}>Next rosette</Next></>}
          {!q.guess && <Note>Zoom into one ring. Ignore the cells for a moment and look only at the center.</Note>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 2b. build a rosette ───────────── */
const CORES: { v: CoreId; l: string }[] = [{ v: 'felt', l: 'Felt' }, { v: 'lumen', l: 'Small hole, tufts' }, { v: 'cilia', l: 'Clean hole, cilia' }, { v: 'slit', l: 'Slit' }, { v: 'vessel', l: 'Vessel' }, { v: 'dead', l: 'Necrosis' }];
const CELLK: Record<CellId, { l: string; k: Kind }> = { blue: { l: 'Primitive, dark', k: TUMOR.medullo }, round: { l: 'Round, bland', k: NEUROCYTE }, epend: { l: 'Ependymal', k: EPTUM } };
interface Rb { core: CoreId; cell: CellId; rows: number; size: number }
const RB: { l: string; b: Rb; want: string }[] = [
  { l: 'Homer Wright', b: { core: 'felt', cell: 'blue', rows: 2, size: 9 }, want: 'Homer Wright rosette' }, { l: 'Flexner-Wintersteiner', b: { core: 'lumen', cell: 'blue', rows: 1, size: 7 }, want: 'Flexner-Wintersteiner rosette' }, { l: 'True ependymal', b: { core: 'cilia', cell: 'epend', rows: 1, size: 15 }, want: 'True ependymal rosette' },
  { l: 'Pseudorosette', b: { core: 'vessel', cell: 'epend', rows: 1, size: 26 }, want: 'Perivascular pseudorosette' }, { l: 'Neurocytic', b: { core: 'felt', cell: 'round', rows: 1, size: 24 }, want: 'Neurocytic or pineocytomatous rosette' }, { l: 'Multilayered', b: { core: 'slit', cell: 'blue', rows: 5, size: 7 }, want: 'Multilayered rosette' },
];
const SURE = ['No classic pattern', 'Weak clue', 'Good clue', 'Strong clue'];
function RosetteBuilder() {
  const [mode, setMode] = useState<'play' | 'order'>('play'); const [b, setB] = useState<Rb>(RB[0].b); const [job, setJob] = useState(1); const [done, setDone] = useState(false); const [n, setN] = useState(0); const [ok, setOk] = useState(0);
  const set = (p: Partial<Rb>) => { setB((o) => ({ ...o, ...p })); setDone(false); }; const r = nameRing(b.core, b.cell, b.rows, b.size); const goal = pick(RB, job, 7); const hit = r.name === goal.want; const key = `rb-${b.core}-${b.cell}-${b.rows}-${b.size}`; const make = useMemo(() => makeRings({ core: b.core, rows: b.rows, size: b.size, cell: CELLK[b.cell].k }, 4, 60), [b]);
  const show = mode === 'play' || done;
  return (
    <Frame id="rosette-builder" title="Build a rosette" sub="Choose the middle, the cells and the rows. The tool names what you made and says how much it proves. Drawn from rules, as a teaching model." src={['pt-ros', 'pt-lin', 'pt-brat']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'play', l: 'Free build' }, { v: 'order', l: 'Build to order' }]} onChange={(v) => { setMode(v); setDone(false); }} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Slide tissue={key} make={make} seed={4} view={{ x: 210, y: 157, w: 300 }} title={show ? r.name : 'Your rosette'} /></div>
        <div className="min-w-0 space-y-3">
          {mode === 'order' && <div className="rounded-xl border-2 border-dashed p-3 text-sm"><div className="flex justify-between gap-2"><span className="font-semibold">Order: {goal.want}</span><span className="shrink-0 text-xs text-muted-foreground" aria-live="polite">{ok} of {n} right</span></div></div>}
          <div><div className="mb-1 text-sm font-medium">Middle</div><div className="flex flex-wrap gap-1.5">{CORES.map((c) => <Chip key={c.v} on={b.core === c.v} onClick={() => set({ core: c.v })}>{c.l}</Chip>)}</div></div>
          <div><div className="mb-1 text-sm font-medium">Cells</div><div className="flex flex-wrap gap-1.5">{(Object.keys(CELLK) as CellId[]).map((c) => <Chip key={c} on={b.cell === c} onClick={() => set({ cell: c })}>{CELLK[c].l}</Chip>)}</div></div>
          <Slider label="Rows of nuclei" value={b.rows} min={1} max={6} onChange={(v) => set({ rows: v })} />
          <Slider label="Radius of the middle" value={b.size} min={6} max={30} unit=" µm" onChange={(v) => set({ size: v })} />
          {mode === 'play' ? <div className="flex flex-wrap gap-1.5" role="group" aria-label="Presets">{RB.map((p) => <Chip key={p.l} on={p.b === b} onClick={() => { setB(p.b); setDone(false); }}>{p.l}</Chip>)}</div>
            : !done ? <Button onClick={() => { setDone(true); setN((v) => v + 1); if (hit) setOk((v) => v + 1); }}>Hand it in</Button> : <Next onClick={() => { setJob((v) => v + 1); setDone(false); }}>Next order</Next>}
        </div>
      </div>
      {show && <div className="mt-3 space-y-2"><Verdict tone={mode === 'order' ? (hit ? 'ok' : 'warn') : r.sure >= 2 ? 'ok' : r.sure === 1 ? 'info' : 'warn'} title={mode === 'order' && !hit ? `You built: ${r.name}` : r.name}>{r.why}{mode === 'order' && !hit ? ` A "${goal.want}" needs: ${(CORES.find((c) => c.v === goal.b.core)?.l ?? '').toLowerCase()} in the middle, ${CELLK[goal.b.cell].l.toLowerCase()} cells, ${goal.b.rows === 1 ? 'one row' : `${goal.b.rows} rows`}.` : ''}</Verdict>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm"><span><span className="font-semibold">Think of:</span> {r.tumor}</span><span className="inline-flex items-center gap-1.5" aria-label={SURE[r.sure]}>{[1, 2, 3].map((i) => <span key={i} className={cn('h-2.5 w-6 rounded-full', i <= r.sure ? 'bg-primary' : 'bg-muted')} />)}<span className="text-xs text-muted-foreground">{SURE[r.sure]}</span></span></div></div>}
    </Frame>
  );
}

/* ───────────── 2c. four rows side by side ───────────── */
const BANDS: { id: Band; l: string; h: number; mid: string; who: string; to: string; say: string }[] = [
  { id: 'verocay', l: 'Verocay body', h: 265, mid: 'Living cell processes', who: 'Schwannoma; sometimes other spindle cell tumors', to: 'schwannoma', say: 'A narrow empty band, then two rows of parallel nuclei facing each other.' },
  { id: 'pseudo', l: 'Pseudopalisade', h: 0, mid: 'Necrosis', who: 'Glioblastoma, IDH-mutant astrocytoma grade 4', to: 'glioblastoma', say: 'A wider empty band that is dead, then a dense crowd of dark nuclei in no neat order.' },
  { id: 'nest', l: 'Germ cell nest', h: 150, mid: 'The tumor itself', who: 'Germinoma', to: 'germ-cell', say: 'The middle is full. The peak further out is lymphocytes along the walls.' },
  { id: 'rim', l: 'Peripheral palisade', h: 35, mid: 'Loose epithelium', who: 'Adamantinomatous craniopharyngioma', to: 'craniopharyngioma', say: 'One strict row of tall nuclei at the outer edge of the island. Inside, loose star-shaped cells.' },
];
const profileOf = (id: Band) => bandProfile(field(`pt-band-${id}`, 3, makeBand(id)).cells.map((c) => c.y), MID, W);
function PalisadeCompare() {
  const [mode, setMode] = useState<'see' | 'quiz'>('see'); const [on, setOn] = useState<Band>('verocay'); const q = useQuiz<Band>(1); const prof = useMemo(() => Object.fromEntries(BANDS.map((b) => [b.id, profileOf(b.id)])) as Record<Band, number[]>, []);
  const right = pick(BANDS, q.seed, 3).id; const open = mode === 'see' || !!q.guess; const cur = mode === 'see' ? on : right; const B = BANDS.find((b) => b.id === cur) ?? BANDS[0]; const top = Math.ceil(Math.max(...(Object.values(prof) as number[][]).flat(), 1) / 5) * 5;
  return (
    <Frame id="palisade-compare" title="Rows of nuclei: what lies in the middle?" sub="Count nuclei outward from the center line. Each pattern draws its own curve. Counts come from the generated slides." src={['pt-pal', 'pt-brat']}>
      <Segmented label="Mode" value={mode} options={[{ v: 'see', l: 'Compare' }, { v: 'quiz', l: 'Read the curve' }]} onChange={setMode} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          {mode === 'see' ? <div className="grid grid-cols-2 gap-2">{BANDS.map((b) => <button key={b.id} type="button" aria-pressed={on === b.id} onClick={() => setOn(b.id)} className={cn('min-w-0 overflow-hidden rounded-xl border-2 text-left', on === b.id ? 'border-primary' : 'border-transparent')}><Slide tissue={`pt-band-${b.id}`} make={makeBand(b.id)} seed={3} view={{ x: 230, y: 173, w: 260 }} title={b.l} bar={false} /><span className="flex items-center gap-1.5 px-1 py-1 text-xs font-medium"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: hsl(b.h) }} />{b.l}</span></button>)}</div>
            : open ? <Slide tissue={`pt-band-${right}`} make={makeBand(right)} seed={3} view={{ x: 180, y: 135, w: 360 }} title={B.l} /> : <Guess q={q} ask="Whose curve is this?" options={BANDS.map((b) => ({ v: b.id, l: b.l }))} right={right} />}
        </div>
        <div className="min-w-0 space-y-3">
          <Plot w={360} h={220} x={[0, 96]} y={[0, top]} xTicks={[0, 24, 48, 72, 96]} yTicks={[0, top / 2, top]} xLabel="distance from the middle, µm" yLabel="nuclei per 1,000 µm²" title={`Density of nuclei against distance, ${open ? B.l : 'mystery pattern'}`}>{(sx, sy) => <>
            {(mode === 'see' ? BANDS.filter((b) => b.id !== on) : []).map((b) => <path key={b.id} d={pathOf(prof[b.id].map((v, i) => [(i + 0.5) * 6, v]), sx, sy)} fill="none" stroke={hsl(b.h)} strokeWidth={1.5} opacity={0.3} />)}
            <path d={pathOf(prof[cur].map((v, i) => [(i + 0.5) * 6, v]), sx, sy)} fill="none" stroke={hsl(open ? B.h : 210)} strokeWidth={3} />
          </>}</Plot>
          {open && <><div className="grid grid-cols-2 gap-2"><Stat label="Nuclei in the middle 12 µm" value={`${prof[cur][0].toFixed(1)}`} /><Stat label="Peak at" value={`${Math.round(peakAt(prof[cur]))} µm`} /></div>
            <Verdict tone={mode === 'quiz' ? (q.guess === right ? 'ok' : 'warn') : 'info'} title={B.l}>{B.say}</Verdict><Rows rows={[['In the middle', B.mid], ['Tumor', <Go key="t" id={B.to}>{B.who}</Go>]]} /></>}
          {mode === 'quiz' && open && <Next onClick={q.next}>Next curve</Next>}
          {!open && <Note>Ask two things of the curve: is the middle empty, and how far out does the crowd stand?</Note>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3a. two slides, one tumor ───────────── */
interface Duel { ask: string; a: string; b: string; an: string; bn: string; form: string; st: string; clue: string; no: [string, string]; why: string; to: string }
/** a is always the right answer */
const DUELS: Duel[] = [
  { ask: 'Which one is the tumor?', a: 'astro3', b: 'demyelination-mimic', an: 'Astrocytoma, IDH-mutant', bn: 'Tumefactive demyelination', form: '37 years, white matter lesion with an open ring', st: 'cd68', clue: 'The other slide is full of foamy macrophages', no: ['Only the tumor has large odd astrocytes', 'Only the tumor is cellular'], why: 'Both are cellular and both may hold odd astrocytes and mitoses. Sheets of macrophages with sharp borders belong to demyelination.', to: 'ms-plaque' },
  { ask: 'Which one is the tumor?', a: 'gbm', b: 'infarct-mimic', an: 'Glioblastoma', bn: 'Organizing infarct', form: '68 years, enhancing lesion with a dead center', st: 'cd68', clue: 'Nuclei fence the necrosis and vessel walls are layered', no: ['Only the tumor has new vessels', 'Only the tumor has necrosis'], why: 'Both have necrosis and new vessels. In the infarct the vessels are many and thin, and macrophages lead the picture.', to: 'infarct' },
  { ask: 'Which one is the tumor?', a: 'astro2', b: 'gliosis', an: 'Astrocytoma, IDH-mutant, grade 2', bn: 'Reactive gliosis', form: '41 years, bright area on FLAIR, no enhancement', st: 'idh', clue: 'Dark angular nuclei lie in uneven clumps', no: ['GFAP would mark only the tumor', 'The tumor has longer processes'], why: 'Reactive astrocytes are evenly spaced and have the longer processes. GFAP marks both; IDH1 R132H marks only the tumor.', to: 'cell-reactions' },
  { ask: 'Which one holds living tumor?', a: 'gbm', b: 'radio-necrosis', an: 'Glioblastoma', bn: 'Radiation necrosis', form: '59 years, new enhancement 14 months after radiation', st: 'olig2', clue: 'A fence of crowded nuclei round the necrosis', no: ['Necrosis is present at all', 'Calcium in the dead tissue'], why: 'Radiation leaves bland sheets of necrosis, glassy walls and calcium. A palisade and layered vessels need living tumor cells.', to: 'treated-glioma' },
  { ask: 'Which one is the oligodendroglioma?', a: 'oligo', b: 'clear-cell-epend', an: 'Oligodendroglioma', bn: 'Clear cell ependymoma', form: 'Frontal lobe, clear cells, fine branching vessels', st: 'idh', clue: 'The other has vessels in pink zones without nuclei', no: ['Only one has clear halos', 'Only one has branching vessels'], why: 'Halos and fine vessels are shared. Pseudorosettes and a pushing edge belong to the ependymoma, the IDH mutation to the oligodendroglioma.', to: 'ependymoma' },
  { ask: 'Which one is the oligodendroglioma?', a: 'oligo', b: 'neurocytoma', an: 'Oligodendroglioma', bn: 'Central neurocytoma', form: 'Round clear cells, adult of 32', st: 'syn', clue: 'The other has islands of fine felt without nuclei', no: ['Only one has round even nuclei', 'Only one grows slowly'], why: 'The islands are neuropil made by the neurocytoma, and synaptophysin floods them. Ask for the place as well: brain substance or ventricle.', to: 'neurocytoma' },
  { ask: 'Which one is the meningioma?', a: 'clear-cell-mening', b: 'rcc-met', an: 'Clear cell meningioma', bn: 'Metastasis of clear cell kidney cancer', form: '48 years, clear cell tumor attached to the dura', st: 'sstr2', clue: 'Blocks of glassy collagen between the cells', no: ['Clear cells full of glycogen', 'The attachment to the dura'], why: 'Both hold glycogen and both can sit on the dura. Kidney cancer forms nests in a net of fine vessels and is PAX8 positive, SSTR2A mostly negative.', to: 'meningioma' },
  { ask: 'Which one is the lymphoma?', a: 'pcnsl', b: 'encephalitis-cuff', an: 'Primary CNS lymphoma', bn: 'Encephalitis', form: '66 years, confusion, cells round vessels', st: 'cd20', clue: 'The cells round the vessels are large, with open nuclei', no: ['Cells sit round vessels', 'CD3-positive cells are present'], why: 'Inflammation and lymphoma both gather round vessels, and both contain T cells. Size and CD20 decide.', to: 'cns-lymphoma' },
  { ask: 'Which one is the treated lymphoma?', a: 'pcnsl-steroid', b: 'demyelination-mimic', an: 'Lymphoma after steroids', bn: 'Tumefactive demyelination', form: '63 years, steroids for 9 days before the biopsy', st: 'lfb', clue: 'No sharp edge to normal white matter', no: ['Macrophages are present', 'Small T cells round vessels'], why: 'Macrophages and T cells fill both. Demyelination ends at a sharp line. Steroid-treated lymphoma is blurred, with debris and a few ghosts. Here the history matters more than any cell.', to: 'cns-lymphoma' },
  { ask: 'Which one is the tumor?', a: 'medullo', b: 'cerebellum', an: 'Medulloblastoma', bn: 'Normal cerebellar cortex', form: 'Frozen section, 9 years, cerebellum', st: 'ki67', clue: 'No layers, and mitoses among the dark nuclei', no: ['Small dark nuclei', 'Hardly any cell body'], why: 'Normal granule cells are small, dark and packed too. Their layer lies beside Purkinje cells and has no mitoses.', to: 'medulloblastoma' },
  { ask: 'Which one is the tumor?', a: 'ganglioglioma', b: 'tuber', an: 'Ganglioglioma', bn: 'Cortical tuber (dysplasia)', form: '11 years, seizures, temporal lobe', st: 'braf', clue: 'Clustered odd neurons within a glial tumor', no: ['Large odd neurons are present', 'Seizures since early childhood'], why: 'Big odd neurons and seizures fit both. A tumor has a glial part, granular bodies and lymphocytes; dysplasia has disturbed layers and balloon cells. BRAF V600E speaks for the tumor; CD34 can mark both.', to: 'ganglioglioma' },
  { ask: 'Which one is the carcinoma?', a: 'pt-edge-push', b: 'gbm-epithelioid', an: 'Metastasis of lung adenocarcinoma', bn: 'Epithelioid glioblastoma', form: '58 years, single enhancing mass', st: 'ttf1', clue: 'Cells stick together and end at a line', no: ['Large nucleoli', 'Plump cell bodies'], why: 'Both have plump cells with nucleoli. TTF-1 marks this carcinoma. Keratin can fool you, because some epithelioid glioblastomas stain for it. Their cells lie apart and carry GFAP, often BRAF V600E.', to: 'metastasis' },
];
const ZOOMS: { v: string; l: string; w: number }[] = [{ v: 'low', l: 'Low', w: 720 }, { v: 'mid', l: 'Middle', w: 360 }, { v: 'high', l: 'High', w: 180 }];
function MimicDuel() {
  const q = useQuiz<'L' | 'R'>(0); const d = pick(DUELS, q.seed, 31); const aLeft = rng(q.seed * 19 + 3)() < 0.5; const [zm, setZm] = useState('low'); const [dye, setDye] = useState(false); const [helped, setHelped] = useState(false); const [clue, setClue] = useState<string | null>(null); const [pts, setPts] = useState(0);
  const right = aLeft ? 'L' : 'R'; const w = ZOOMS.find((z) => z.v === zm)?.w ?? 360; const seen = !!q.guess; const clues = useMemo(() => shuffle([d.clue, ...d.no], rng(q.seed * 7 + 2)), [d, q.seed]);
  const go = (s: 'L' | 'R') => { if (q.guess) return; setHelped(dye || helped); q.answer(s, right); if (s === right) setPts((v) => v + (dye || helped ? 1 : 2)); };
  const side = (s: 'L' | 'R') => { const isA = (s === 'L') === aLeft; const k = isA ? d.a : d.b; return <div key={s} className={cn('min-w-0 rounded-xl border-2 p-1', seen ? (isA ? 'border-emerald-500' : 'border-muted') : 'border-transparent')}>
    <Slide tissue={k} seed={q.seed + 2} stain={dye ? d.st : 'he'} view={{ x: (W - w) / 2, y: ((W - w) * 0.75) / 2, w }} title={seen ? (isA ? d.an : d.bn) : `Slide ${s === 'L' ? 'A' : 'B'}`} pins={seen && !dye && w > 300} />
    <div className="mt-1">{seen ? <div className="px-1 text-sm font-semibold">{s === 'L' ? 'A' : 'B'}: {isA ? d.an : d.bn}</div> : <Button variant="outline" className="w-full" onClick={() => go(s)}>{s === 'L' ? 'Slide A' : 'Slide B'}</Button>}</div></div>; };
  return (
    <Frame id="mimic-duel" title="Mimic duel" sub="Two generated slides with the same request form. Choose, then say what told you. Two points on H&E alone, one point after a stain." src={['pt-mini', 'pt-tume', 'pt-clear', 'pt-npa1']}>
      <div className="flex flex-wrap items-baseline justify-between gap-2"><span className="font-semibold">{d.ask}</span><span className="text-xs text-muted-foreground" aria-live="polite">{q.ok} of {q.n} duels, {pts} points</span></div>
      <p className="text-sm text-muted-foreground">{d.form}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">{side('L')}{side('R')}</div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">{ZOOMS.map((z) => <Chip key={z.v} on={zm === z.v} onClick={() => setZm(z.v)}>{z.l}</Chip>)}<Chip on={dye} onClick={() => { setDye((o) => !o); if (!q.guess) setHelped(true); }}>{seen || helped ? nm(d.st) : 'Spend a stain'}</Chip></div>
      {seen && <div className="mt-3 space-y-3">
        <Verdict tone={q.guess === right ? 'ok' : 'warn'} title={q.guess === right ? `Right: ${d.an}` : `No: ${d.an} is slide ${right === 'L' ? 'A' : 'B'}`}>The other slide shows: {d.bn}.</Verdict>
        <div><div className="mb-1.5 text-sm font-medium">Which feature splits this pair?</div><div className="flex flex-wrap gap-1.5">{clues.map((c) => <Chip key={c} on={clue === c} disabled={!!clue} tone={clue ? (c === d.clue ? 'right' : c === clue ? 'wrong' : undefined) : undefined} onClick={() => setClue(c)}>{c}</Chip>)}</div></div>
        {clue && <><p className="text-sm">{d.why} <Go id={d.to}>Open the topic</Go></p><Next onClick={() => { q.next(); setClue(null); setDye(false); setHelped(false); }}>Next duel</Next></>}
      </div>}
    </Frame>
  );
}

/* ───────────── 3b. find the macrophages ───────────── */
const HUNTS: Record<Hunt, { l: string; n: [number, number]; why: string; rows: [string, string][] }> = {
  demyel: { l: 'Demyelination', n: [55, 80], why: 'Myelin is gone, blue crumbs sit in the macrophages and the axons run on.', rows: [['Myelin (LFB)', 'lost, crumbs in macrophages'], ['Axons (neurofilament)', 'kept'], ['IDH1 R132H', 'negative']] },
  infarct: { l: 'Organizing infarct', n: [55, 80], why: 'Axons died together with the myelin. Dying neurons and plump new capillaries lie between the macrophages.', rows: [['Myelin (LFB)', 'lost'], ['Axons (neurofilament)', 'lost'], ['IDH1 R132H', 'negative']] },
  glioma: { l: 'Glioma after all', n: [7, 12], why: 'A handful of macrophages between tumor cells does not save the brain from a glioma. IDH1 R132H marks the crowd.', rows: [['Axons (neurofilament)', 'run between the tumor cells'], ['IDH1 R132H', 'positive in the crowd'], ['Macrophages', 'few']] },
};
const HUNT_ALL: Hunt[] = ['demyel', 'infarct', 'glioma', 'demyel'];
function MacrophageHunt() {
  const q = useQuiz<Hunt>(0); const kind = pick(HUNT_ALL, q.seed, 9); const H0 = HUNTS[kind]; const n = H0.n[0] + Math.floor(rng(q.seed * 5 + 1)() * (H0.n[1] - H0.n[0])); const key = `hunt-${kind}-${n}`; const make = useMemo(() => makeHunt(kind, n), [kind, n]);
  const [got, setGot] = useState<{ x: number; y: number; r: number; hue: number }[]>([]); const [miss, setMiss] = useState(0); const [say, setSay] = useState(''); const full = got.length >= 5;
  const tap = (h: Hit) => { if (full || q.guess) return; const c = h.cell; if (!c) { setSay('Nothing under your finger. Aim at the nucleus or the body.'); return; } if (c.k.name === 'foamy macrophage') { if (got.some((g) => Math.hypot(g.x - c.x, g.y - c.y) < 2)) { setSay('You already have this one.'); return; } setGot((g) => [...g, { x: c.x, y: c.y, r: 12, hue: 150 }]); setSay('Yes: small bland nucleus, foamy body, sharp border.'); } else { setMiss((m) => m + 1); setSay(`Not this one (${c.k.name}). ${c.k.text ?? ''}`); } };
  const reset = () => { q.next(); setGot([]); setMiss(0); setSay(''); };
  return (
    <Frame id="macrophage-hunt" title="Macrophage hunt in a “glioma”" sub="The request says glioma. Tap five foamy macrophages, then decide what the lesion is. Generated slides; the counts are real." src={['pt-mini', 'pt-tume', 'pt-inf']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Scope key={q.seed} tissue={key} make={make} seed={q.seed + 4} stains={q.guess || full ? ['he', 'nf', 'lfb', 'cd68', 'idh'] : ['he']} labels={false} onPick={tap} marks={got} title="Slide sent as glioma" start={{ x: 200, y: 150, w: 320 }} /></div>
        <div className="min-w-0 space-y-3">
          <div className="grid grid-cols-2 gap-2"><Stat label="Macrophages found" value={`${got.length} of 5`} tone={hsl(150)} /><Stat label="Wrong taps" value={miss} /></div>
          <p className="min-h-10 text-sm" aria-live="polite">{say || 'Zoom in and tap. Round clear tumor cells are the trap: they have no foam and no sharp border.'}</p>
          {!full && !q.guess && <Button variant="outline" onClick={() => { const f = field(key, q.seed + 4, make).cells.filter((c) => c.k.name === 'foamy macrophage').sort((a, b) => Math.hypot(a.x - 360, a.y - 270) - Math.hypot(b.x - 360, b.y - 270)); setGot(f.slice(0, 5).map((c) => ({ x: c.x, y: c.y, r: 12, hue: 150 }))); setSay('Five are ringed. Compare them with their neighbors.'); }}>Show me five</Button>}
          {full && <Guess q={q} ask="Use the stains. What is it?" options={(['demyel', 'infarct', 'glioma'] as Hunt[]).map((h) => ({ v: h, l: HUNTS[h].l }))} right={kind} />}
          {q.guess && <><Verdict tone={q.guess === kind ? 'ok' : 'warn'} title={H0.l}>{H0.why}</Verdict><Rows rows={[...H0.rows, ['Macrophages on this slide', n]]} /><Next onClick={reset}>Next slide</Next></>}
          {full && !q.guess && <Note>Four stains are open. Neurofilament splits two of the three answers, IDH1 the third.</Note>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3c. slide, scan and age do not fit ───────────── */
type ActId = 'sign' | 'sample' | 'stain' | 'history' | 'gene';
const ACTS: Record<ActId, string> = { sign: 'Sign it out as it is', sample: 'Ask where the needle was, and get more tissue', stain: 'Test the rival diagnosis with stains', history: 'Ask about earlier treatment first', gene: 'Send it for sequencing or methylation' };
interface Dis { k: string; spot: Spot; age: number; scan: string; called: string; to: string; /** does age with place, scan, and slide fit the name that was given */ fit: [boolean, boolean, boolean]; act: ActId; why: string; truth: string }
const DIS: Dis[] = [
  { k: 'gliosis', spot: 'hemi', age: 66, scan: 'Ring-enhancing mass, 4 cm, dead center', called: 'Gliosis, no tumor seen', to: 'cell-reactions', fit: [true, false, true], act: 'sample', why: 'The slide is read correctly, but gliosis does not make a 4 cm ring. The needle sat beside the target.', truth: 'The second sample showed glioblastoma.' },
  { k: 'clear-cell-epend', spot: 'hemi', age: 9, scan: 'Cyst with an enhancing nodule, sharp edge', called: 'Oligodendroglioma', to: 'ependymoma', fit: [false, false, false], act: 'stain', why: 'Nine years, a sharp edge and a pink zone round a vessel all speak against the name. EMA, L1CAM and IDH test the rival.', truth: 'Clear cell ependymoma with a ZFTA fusion.' },
  { k: 'astro4', spot: 'hemi', age: 34, scan: 'Large mass, patchy enhancement', called: 'Glioblastoma, IDH-wildtype, by a negative IDH1 R132H stain', to: 'astrocytoma', fit: [false, true, true], act: 'gene', why: 'Under 55 years a negative R132H stain is not enough: other IDH1 and IDH2 mutations need sequencing.', truth: 'IDH1 R132C: astrocytoma, IDH-mutant, grade 4.' },
  { k: 'pcnsl-steroid', spot: 'vent', age: 67, scan: 'Bright mass that halved in ten days', called: 'Demyelination', to: 'cns-lymphoma', fit: [false, false, true], act: 'history', why: 'A mass that melts in an older adult should make you ask about steroids before anything else.', truth: 'Dexamethasone for nine days. Lymphoma was proven when the mass grew back.' },
  { k: 'demyelination-mimic', spot: 'hemi', age: 31, scan: 'Open ring, little mass effect', called: 'High-grade astrocytoma', to: 'ms-plaque', fit: [true, false, false], act: 'stain', why: 'An open ring and macrophages do not fit a high-grade glioma. LFB, neurofilament and CD68 answer it today.', truth: 'Tumefactive demyelination.' },
  { k: 'medullo', spot: 'cereb', age: 7, scan: 'Solid mass in the fourth ventricle, restricted diffusion', called: 'Medulloblastoma, INI1 kept', to: 'medulloblastoma', fit: [true, true, true], act: 'sign', why: 'Age, place, scan and slide agree, and AT/RT has been excluded. Sign, then finish the molecular group.', truth: 'Medulloblastoma, group 4.' },
  { k: 'radio-necrosis', spot: 'hemi', age: 45, scan: 'New enhancement in the old bed of a tumor', called: 'Infarct', to: 'treated-glioma', fit: [true, false, false], act: 'history', why: 'Glassy vessel walls and calcium are not the picture of a fresh infarct. Ask whether the area was radiated.', truth: 'Radiation 14 months earlier: radiation necrosis, no living tumor in this sample.' },
  { k: 'meningo', spot: 'dura', age: 63, scan: 'Mass on the dura with a tail, even enhancement', called: 'Meningioma, grade 1', to: 'meningioma', fit: [true, true, true], act: 'sign', why: 'Everything agrees. More tests would cost time and change nothing for a typical grade 1 tumor.', truth: 'Meningioma, CNS WHO grade 1.' },
  { k: 'em-germgran', spot: 'sella', age: 12, scan: 'Thick pituitary stalk, diabetes insipidus', called: 'Granulomatous hypophysitis', to: 'germ-cell', fit: [false, false, true], act: 'stain', why: 'In a child with a thick stalk and loss of water balance, granulomas can hide a germinoma. OCT3/4 finds the few large cells.', truth: 'Germinoma.' },
  { k: 'oligo', spot: 'hemi', age: 46, scan: 'Frontal mass with calcium, no enhancement', called: 'Oligodendroglioma, IDH-mutant, 1p/19q-codeleted, grade 2', to: 'oligodendroglioma', fit: [true, true, true], act: 'sign', why: 'The gene result is already in the name, and age, place and scan agree.', truth: 'Oligodendroglioma, grade 2.' },
  { k: 'dmg', spot: 'pons', age: 8, scan: 'Diffuse swelling of the pons', called: 'Diffuse astrocytoma, grade 2, no gene test done', to: 'midline-glioma', fit: [false, false, true], act: 'gene', why: 'A diffuse pontine glioma in a child may look calm on the slide and still be grade 4. H3 K27 testing decides.', truth: 'Diffuse midline glioma, H3 K27-altered, grade 4.' },
];
const SIDES = ['age and place', 'scan', 'slide'];
function Discordance() {
  const q = useQuiz<'fit' | 'clash'>(1); const d = pick(DIS, q.seed, 47); const fits = d.fit.every(Boolean); const right = fits ? 'fit' : 'clash'; const [act, setAct] = useState<ActId | null>(null); const [pts, setPts] = useState(0); const S = SPOTS.find((s) => s.id === d.spot) ?? SPOTS[0];
  const C0: [number, number] = [170, 104]; const ends: [number, number, string][] = [[62, 38, 'Age and place'], [278, 38, 'Scan'], [170, 190, 'Slide']];
  return (
    <Frame id="discordance-check" title="Does everything fit?" sub="A diagnosis is ready to sign. Compare it with the age, the scan and the slide before you do. Synthetic patients." src={['pt-who21', 'pt-mini', 'pt-cb25', 'pt-germ', 'pt-ster']}>
      <div className="rounded-xl border-2 border-dashed p-3"><div className="text-xs text-muted-foreground">Draft report</div><div className="font-semibold">{d.called}</div><div className="mt-1 text-sm">{d.age} years, {S.l.toLowerCase()}. MRI: {d.scan.charAt(0).toLowerCase()}{d.scan.slice(1)}.</div></div>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><Scope key={q.seed} tissue={d.k} seed={q.seed + 1} stains={['he']} labels={!!act} title="Slide of this patient" /></div>
        <div className="min-w-0 space-y-3">
          <Guess q={q} ask="Ready to sign?" options={[{ v: 'fit', l: 'All of it fits' }, { v: 'clash', l: 'Something clashes' }]} right={right} />
          {q.guess ? <>
            <svg viewBox="0 0 340 220" className="h-auto w-full" role="img" aria-label="Which parts agree with the draft diagnosis"><title>Which parts agree with the draft diagnosis</title>
              {ends.map(([x, y, l], i) => { const good = d.fit[i]; const c = hsl(good ? 150 : 0, 65, 45); return <g key={l}><line x1={C0[0]} y1={C0[1]} x2={x} y2={y} stroke={c} strokeWidth={good ? 5 : 3} strokeDasharray={good ? undefined : '5 6'} /><rect x={x - 58} y={y - 19} width={116} height={38} rx={10} fill="hsl(var(--card))" stroke={c} strokeWidth={2} /><text x={x} y={y - 3} fontSize={12} fontWeight={600} textAnchor="middle" fill="currentColor">{l}</text><text x={x} y={y + 12} fontSize={11} textAnchor="middle" fill="currentColor">{good ? 'agrees' : 'clashes'}</text></g>; })}
              <circle cx={C0[0]} cy={C0[1]} r={30} fill="hsl(var(--muted))" stroke="currentColor" strokeWidth={1.5} /><text x={C0[0]} y={C0[1] + 4} fontSize={12} fontWeight={600} textAnchor="middle" fill="currentColor">Draft</text>
            </svg>
            <p className="text-sm" aria-live="polite">{fits ? 'All three sides support the draft.' : `Against the draft: ${SIDES.filter((_, i) => !d.fit[i]).join(', ')}.`}</p>
            <div><div className="mb-1.5 flex justify-between gap-2 text-sm"><span className="font-medium">What do you do first?</span><span className="shrink-0 text-xs text-muted-foreground">{pts} good moves</span></div><div className="flex flex-wrap gap-1.5">{(Object.keys(ACTS) as ActId[]).map((a) => <Chip key={a} on={act === a} disabled={!!act} tone={act ? (a === d.act ? 'right' : a === act ? 'wrong' : undefined) : undefined} onClick={() => { if (act) return; setAct(a); if (a === d.act) setPts((v) => v + 1); }}>{ACTS[a]}</Chip>)}</div></div>
            {act && <><Verdict tone={act === d.act ? 'ok' : 'warn'} title={ACTS[d.act]}>{d.why}</Verdict><p className="text-sm"><span className="font-semibold">How it ended:</span> {d.truth} <Go id={d.to}>Open the topic</Go></p><Next onClick={() => { q.next(); setAct(null); }}>Next report</Next></>}
          </> : <BrainMap view="midline" marks={Object.fromEntries(S.marks.map((m) => [m, { hue: 330, amount: 0.25 }]))} lesions={[{ ...S.lesion, hue: 330 }]} title={`Place of the lesion: ${S.l}`} />}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── 3d. how often a second look changes the name ───────────── */
type StId = 'bruner' | 'capper' | 'jaun' | 'pick';
const STUDIES: Record<StId, { l: string; who: string; total: number; parts: [string, number, number][]; ask: string; key: number; say: string }> = {
  bruner: { l: 'Expert eye, 1995', who: '500 brain and cord biopsies sent to a referral service', total: 500, parts: [['serious disagreement', 44, 0], ['substantial: type or grade changed', 96, 30], ['minor change', 50, 50], ['first diagnosis made by the expert', 24, 210]], ask: 'In how many of 100 referred biopsies did the expert disagree or make the first diagnosis?', key: 43, say: 'Serious meant that treatment had to change at once. Gene tests were not part of it.' },
  capper: { l: 'Methylation, 2018', who: '1,104 brain tumors tested beside the microscope', total: 1104, parts: [['new diagnosis', 129, 0], ['mismatch left open', 10, 30], ['no match to any class', 127, 210]], ask: 'In how many of 100 tumors did methylation lead to a new diagnosis?', key: 12, say: 'In 92 of the 129 the grade changed too: 53 up and 39 down. At five other centers the rate ran from 6 to 25%.' },
  jaun: { l: 'Adults, one center', who: '325 adult tumors at a London center', total: 325, parts: [['diagnosis changed', 45, 0], ['diagnosis refined', 86, 30], ['confirmed', 44, 150], ['usable but no help', 4, 270], ['score too low', 146, 210]], ask: 'In how many of 100 adult tumors was the diagnosis changed?', key: 14, say: 'Counted only among the 179 with a usable score, 25% were changed and 48% refined. The denominator matters.' },
  pick: { l: 'Under 20 years, UK', who: '306 arrays in patients under 20', total: 306, parts: [['subtype added', 99, 30], ['diagnosis amended', 5, 0], ['other help', 3, 50]], ask: 'In how many of 100 young patients did the array add something useful?', key: 35, say: 'Mostly it named a subtype. Care changed in 11 patients, about 4%.' },
};
function SecondLook() {
  const [id, setId] = useState<StId>('bruner'); const [g, setG] = useState(20); const [open, setOpen] = useState<StId[]>([]); const [n, setN] = useState(60); const s = STUDIES[id]; const seen = open.includes(id);
  const rest = s.total - s.parts.reduce((a, p) => a + p[1], 0); const per = perHundred([...s.parts.map((p) => p[1]), rest]); const top = s.parts.find((p) => p[2] === 0) ?? s.parts[0];
  return (
    <Frame id="second-look" title="How often does a second look change the diagnosis?" sub="Four studies as 100 people each. Guess first." src={['pt-bruner', 'pt-capper', 'pt-jaun', 'pt-pick']}>
      <Segmented label="Study" value={id} options={(Object.keys(STUDIES) as StId[]).map((v) => ({ v, l: STUDIES[v].l }))} onChange={setId} />
      <p className="mt-3 text-sm"><span className="font-semibold">Who:</span> {s.who}.</p>
      {!seen ? <div className="mt-3 space-y-3"><div className="text-sm font-medium">{s.ask}</div><Slider label="Your guess" value={g} min={0} max={100} unit=" of 100" onChange={setG} /><Button onClick={() => setOpen((o) => [...o, id])}>Show the answer</Button></div>
        : <div className="mt-3 grid gap-4 md:grid-cols-2">
          <div className="min-w-0"><Crowd title={`${s.l}: 100 cases by what the second look did`} groups={s.parts.map(([label, , hue], i) => ({ label, hue, count: per[i] }))} /><Note>Gray: {id === 'capper' ? 'the profile agreed with the slide' : id === 'bruner' ? 'no disagreement' : id === 'pick' ? 'nothing added' : 'none'}{per[per.length - 1] > 0 ? `, ${per[per.length - 1]} of 100` : ''}.</Note></div>
          <div className="min-w-0 space-y-3">
            <Verdict tone={Math.abs(g - s.key) <= 6 ? 'ok' : 'info'} title={`About ${s.key} of 100. You said ${g}.`}>{s.say}</Verdict>
            <Slider label="Your lab sends this many cases like these" value={n} min={10} max={500} step={10} unit=" cases" onChange={setN} />
            <div className="grid grid-cols-2 gap-2"><Stat label={`Expected: ${top[0]}`} value={`${((n * top[1]) / s.total).toFixed((n * top[1]) / s.total < 10 ? 1 : 0)}`} tone={hsl(0)} /><Stat label="All colored groups together" value={`${Math.round((n * (s.total - rest)) / s.total)}`} /></div>
            <Note>These were hard or selected cases. Everyday biopsies change less often. <Go id="molecular-tests">How the array works</Go></Note>
          </div>
        </div>}
    </Frame>
  );
}

export const TOOLS_PT: Record<string, () => ReactElement> = {
  'pattern-sorter': () => <PatternSorter />,
  'age-site-map': () => <AgeSite />,
  'edge-reader': () => <EdgeReader />,
  'rosette-quiz': () => <RosetteQuiz />,
  'rosette-builder': () => <RosetteBuilder />,
  'palisade-compare': () => <PalisadeCompare />,
  'mimic-duel': () => <MimicDuel />,
  'macrophage-hunt': () => <MacrophageHunt />,
  'discordance-check': () => <Discordance />,
  'second-look': () => <SecondLook />,
};
