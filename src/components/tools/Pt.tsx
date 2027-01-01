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
import { TISSUES, field } from '@/micro';
import { STAINS } from '@/micro/stains';
import { W, type Kind, type View } from '@/micro/tissue';
import { MID, PINCELL, RETINO, EPTUM, RINGS, edgeAt, makeBand, makeEdgeF, makeHunt, makeRings, type Band, type Hunt, type RosetteId } from '@/micro/recipes/pt';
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

//NEXT
export const TOOLS_PT: Record<string, () => ReactElement> = {
  'pattern-sorter': () => <PatternSorter />,
  'age-site-map': () => <AgeSite />,
  'edge-reader': () => <EdgeReader />,
//KEYS
};
