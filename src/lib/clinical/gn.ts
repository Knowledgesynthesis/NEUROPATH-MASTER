// Glioneuronal and neuronal tumors: measuring neurons on a slide, epilepsy surgery numbers, Ki-67 counting, ventricle tumors by place and age, biopsy windows, the rare types.
import { rng } from '@/lib/skin';
import type { SelfTest } from './types';

/* ── neurons: tumor, trapped or at home ── */
export interface Nrn { x: number; y: number; a: number; two: boolean }
export interface NrnStats { n: number; two: number; near: number; order: number }
/** n neurons, percent with two nuclei, median distance to the nearest neuron in micrometers, and order: 0 = pointing anywhere, 1 = all the same way. */
export function neuronStats(c: Nrn[]): NrnStats {
  const n = c.length; if (!n) return { n: 0, two: 0, near: 0, order: 0 };
  const d = c.map((p, i) => c.reduce((m, q, j) => (i === j ? m : Math.min(m, Math.hypot(p.x - q.x, p.y - q.y))), 999)).sort((a, b) => a - b); const mid = n % 2 ? d[(n - 1) / 2] : (d[n / 2 - 1] + d[n / 2]) / 2;
  return { n, two: (100 * c.filter((p) => p.two).length) / n, near: n > 1 ? mid : 0, order: Math.hypot(c.reduce((s, p) => s + Math.cos(p.a), 0), c.reduce((s, p) => s + Math.sin(p.a), 0)) / n };
}
/** How many of the three clues (crowded, disordered, two nuclei) point to tumor neurons. */
export const tumorClues = (s: NrnStats) => (s.near > 0 && s.near < 30 ? 1 : 0) + (s.order < 0.5 ? 1 : 0) + (s.two > 0 ? 1 : 0);

/* ── epilepsy surgery (Blumcke 2017): percent of 2,623 children and 6,900 adults ── */
export const CAUSES: { id: string; l: string; child: number; adult: number; hue: number; free?: [number, number] }[] = [
  { id: 'mcd', l: 'malformation of cortical development', child: 39.3, adult: 12.4, hue: 275, free: [59.9, 54.6] }, { id: 'tumor', l: 'tumor', child: 27.2, adult: 22.2, hue: 175, free: [79.9, 63.5] }, { id: 'hs', l: 'hippocampal sclerosis', child: 15, adult: 44.5, hue: 35 },
  { id: 'scar', l: 'glial scar', child: 5.8, adult: 4.5, hue: 200 }, { id: 'none', l: 'no lesion', child: 6.1, adult: 8.4, hue: 100, free: [55.2, 48.7] }, { id: 'inf', l: 'encephalitis', child: 3.3, adult: 0.9, hue: 330 }, { id: 'vas', l: 'vascular malformation', child: 3.2, adult: 7.2, hue: 355, free: [73, 63.4] },
];
/** Whole people out of 100 that always add up to 100 (largest remainder). */
export function people(p: number[], n = 100): number[] { const t = p.reduce((s, v) => s + v, 0) || 1; const q = p.map((v) => (v / t) * n); const out = q.map(Math.floor); let left = n - out.reduce((s, v) => s + v, 0); const by = q.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0]); for (let i = 0; left > 0; i++, left--) out[by[i % by.length][1]]++; return out; }

/* ── Ki-67 ── */
export const index = (pos: number, n: number) => (n > 0 ? (100 * pos) / n : 0);
/** Wilson 95% interval of a share, in percent. */
export function wilson(pos: number, n: number): [number, number] { if (n <= 0) return [0, 100]; const z = 1.96, p = pos / n, d = 1 + (z * z) / n, c = p + (z * z) / (2 * n), w = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n)); return [Math.max(0, (100 * (c - w)) / d), Math.min(100, (100 * (c + w)) / d)]; }
/** Cells to count so that the 95% margin is m points at a true index p (percent). */
export const cellsNeeded = (p: number, m: number) => (m > 0 ? Math.ceil((1.96 ** 2 * p * (100 - p)) / (m * m)) : 0);
/** Local control, percent at 5 and 10 years (Rades 2006, pooled). */
export const CONTROL: { id: string; l: string; y5: number; y10: number; hue: number }[] = [
  { id: 'ctr', l: 'Complete removal', y5: 91, y10: 77, hue: 150 }, { id: 'ctrrt', l: 'Complete plus radiotherapy', y5: 100, y10: 100, hue: 200 }, { id: 'itr', l: 'Incomplete removal', y5: 54, y10: 45, hue: 355 }, { id: 'itrrt', l: 'Incomplete plus radiotherapy', y5: 92, y10: 86, hue: 35 },
];

/* ── ventricles ── */
export type Place = 'front' | 'atrium' | 'third' | 'fourth';
export interface Vent { id: string; l: string; tissue: string; at: Partial<Record<Place, number>>; age: [number, number, number, number]; clue: string; stain: string; link: string }
/** age = first seen, peak from, peak to, rare after. Weights are a teaching order, not incidences. */
export const VENT: Vent[] = [
  { id: 'cn', l: 'Central neurocytoma', tissue: 'neurocytoma', at: { front: 1, atrium: 0.15, third: 0.2 }, age: [8, 20, 40, 75], clue: 'Hangs on the septum pellucidum near the foramen of Monro. Synaptophysin yes, OLIG2 no.', stain: 'syn', link: 'neurocytoma' },
  { id: 'sega', l: 'Subependymal giant cell astrocytoma', tissue: 'sega', at: { front: 0.9 }, age: [0, 5, 20, 45], clue: 'At the foramen of Monro in a person with tuberous sclerosis. Big glassy cells.', stain: 's100', link: 'sega' },
  { id: 'mgnt', l: 'Myxoid glioneuronal tumor', tissue: 'gn-myxoid', at: { front: 0.45 }, age: [4, 10, 32, 70], clue: 'In the septum or corpus callosum itself. Looks like a DNT; PDGFRA K385 proves it.', stain: 'olig2', link: 'rare-glioneuronal' },
  { id: 'cpp', l: 'Choroid plexus papilloma', tissue: 'choroid-normal', at: { atrium: 1, third: 0.25 }, age: [0, 0, 3, 14], clue: 'Lateral ventricle of a small child, most before age 5. Papillae like normal plexus, only more crowded.', stain: 'ck', link: 'choroid-plexus' },
  { id: 'cpp4', l: 'Choroid plexus papilloma, adult place', tissue: 'choroid-normal', at: { fourth: 0.5 }, age: [14, 25, 60, 80], clue: 'In adults the same tumor sits in the fourth ventricle.', stain: 'ck', link: 'choroid-plexus' },
  { id: 'men', l: 'Meningioma', tissue: 'meningo', at: { atrium: 0.95 }, age: [18, 35, 75, 95], clue: 'The usual mass in the atrium of an adult. Whorls, EMA and SSTR2A.', stain: 'ema', link: 'meningioma' },
  { id: 'epen', l: 'Ependymoma', tissue: 'gc-ependymoma', at: { fourth: 0.9, atrium: 0.3, third: 0.2 }, age: [0, 1, 12, 75], clue: 'Of the ependymomas inside a ventricle, 58% sit in the fourth. Nuclei keep away from vessels; EMA dots.', stain: 'ema', link: 'ependymoma' },
  { id: 'mb', l: 'Medulloblastoma', tissue: 'medullo', at: { fourth: 1 }, age: [0, 3, 10, 45], clue: 'Grows from the vermis and fills the fourth ventricle, mostly in the first decade.', stain: 'syn', link: 'medulloblastoma' },
  { id: 'rgnt', l: 'Rosette-forming glioneuronal tumor', tissue: 'rgnt', at: { fourth: 0.6, third: 0.2 }, age: [6, 16, 43, 70], clue: 'Floor of the fourth ventricle or aqueduct in a young adult. Tiny rings with a synaptophysin-positive core.', stain: 'syn', link: 'rare-glioneuronal' },
  { id: 'pa', l: 'Pilocytic astrocytoma', tissue: 'pilo', at: { third: 0.8, fourth: 0.7 }, age: [0, 3, 15, 50], clue: 'From the hypothalamus into the third ventricle, or from the cerebellum into the fourth.', stain: 'gfap', link: 'pilocytic' },
  { id: 'chord', l: 'Chordoid glioma', tissue: 'chordoid-glioma', at: { third: 0.8 }, age: [18, 35, 60, 80], clue: 'Front of the third ventricle in an adult. Cords in mucin, TTF-1 positive.', stain: 'gfap', link: 'rare-circumscribed' },
];
export const fitAge = (age: number, [a, b, c, d]: [number, number, number, number]) => (age < a || age > d ? 0 : age < b ? 0.25 + 0.75 * ((age - a) / Math.max(1, b - a)) : age <= c ? 1 : 0.15 + 0.85 * ((d - age) / Math.max(1, d - c)));
export const ventRank = (p: Place, age: number) => VENT.map((t) => ({ t, s: (t.at[p] ?? 0) * fitAge(age, t.age) })).filter((x) => x.s > 0.05).sort((a, b) => b.s - a.s);

/* ── the rare types ── */
export interface Rare { id: string; l: string; short: string; tissue: string; stain: string; site: string; look: string; gene: string; grade: string; who: string; src: string }
export const RARE: Rare[] = [
  { id: 'rgnt', l: 'Rosette-forming glioneuronal tumor', short: 'RGNT', tissue: 'rgnt', stain: 'syn', site: 'Fourth ventricle and midline', look: 'Small rosettes plus a pilocytic part', gene: 'FGFR1 plus PIK3CA', grade: '1', who: 'Young adults, mean 30 years', src: 'gn-rgnt' },
  { id: 'pgnt', l: 'Papillary glioneuronal tumor', short: 'PGNT', tissue: 'pgnt', stain: 'gfap', site: 'Hemisphere, often beside a ventricle', look: 'Glassy vessels in a GFAP coat, neurocytes between', gene: 'PRKCA fusion', grade: '1', who: 'Median 16 years', src: 'gn-hou' },
  { id: 'dlgnt', l: 'Diffuse leptomeningeal glioneuronal tumor', short: 'DLGNT', tissue: 'dlgnt', stain: 'olig2', site: 'Meninges of cord and brain', look: 'Clear round cells in the subarachnoid space', gene: '1p loss plus KIAA1549::BRAF', grade: 'not assigned', who: 'Children, median 5 years', src: 'gn-rodriguez' },
  { id: 'mgnt', l: 'Myxoid glioneuronal tumor', short: 'MGNT', tissue: 'gn-myxoid', stain: 'olig2', site: 'Septum pellucidum, corpus callosum', look: 'DNT-like: round cells and floating neurons in mucin', gene: 'PDGFRA K385', grade: '1', who: '6 to 65 years in the first 8', src: 'gn-solomon' },
  { id: 'mvnt', l: 'Multinodular and vacuolating neuronal tumor', short: 'MVNT', tissue: 'mvnt', stain: 'olig2', site: 'Deep cortex and white matter under it', look: 'Nodules full of holes', gene: 'MAP2K1', grade: '1', who: 'Adults, often found by chance', src: 'gn-mvnt' },
  { id: 'dgonc', l: 'Diffuse glioneuronal tumor with oligodendroglioma-like features and nuclear clusters', short: 'DGONC', tissue: 'gn-dgonc', stain: 'neun', site: 'Hemisphere, often temporal', look: 'Clear cells with heaps of nuclei', gene: 'Loss of one chromosome 14', grade: 'not assigned', who: 'Children, median 9 years', src: 'gn-dgonc' },
];
/** A needle core over the RGNT slide: what fraction lies in the neurocytic part (x below border), for a window starting at x0 and w wide. */
export const coreShare = (x0: number, w: number, border: number) => (w <= 0 ? 0 : Math.min(1, Math.max(0, (border - x0) / w)));
/** Shuffled copy, fixed by seed. */
export function deal<T>(list: T[], seed: number): T[] { const R = rng(seed * 13 + 5); const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** Anaplastic ganglioglioma, 54 tumors after molecular review (Reinhardt 2022). */
export const RELABEL: { l: string; n: number; hue: number; why: string }[] = [
  { l: 'Pleomorphic xanthoastrocytoma', n: 16, hue: 35, why: 'Shares V600E, CD34 and granular bodies. CDKN2A/B deletion and reticulin round single cells point to it.' }, { l: 'Glioblastoma, IDH-wildtype', n: 11, hue: 355, why: 'Trapped cortical neurons passed for tumor ganglion cells. TERT, EGFR or chromosomes 7 and 10 settle it in adults.' }, { l: 'Could not be assigned', n: 10, hue: 220, why: 'Mixed bag with no shared profile. No hidden “true” anaplastic ganglioglioma group came out.' },
  { l: 'Low-grade glial or glioneuronal tumor', n: 5, hue: 150, why: 'Pilocytic astrocytoma, DNT or DLGNT that had been graded too high.' }, { l: 'Astrocytoma, IDH-mutant', n: 4, hue: 275, why: 'One IDH stain would have prevented the label.' }, { l: 'Pediatric diffuse high-grade glioma', n: 2, hue: 320, why: 'H3-wildtype and IDH-wildtype, found by methylation.' }, { l: 'Other types', n: 6, hue: 60, why: 'Among them diffuse midline glioma, AT/RT and infant-type hemispheric glioma.' },
];

export const TESTS: SelfTest[] = [
  ['gn: nearest neuron, three in a row at 0, 10 and 40', neuronStats([0, 10, 40].map((x) => ({ x, y: 0, a: 0, two: x === 0 }))).near, 10, 1e-9],
  ['gn: two opposite neurons have no order', neuronStats([{ x: 0, y: 0, a: 0, two: false }, { x: 9, y: 0, a: Math.PI, two: false }]).order, 0, 1e-9],
  ['gn: causes in children add up to 100 people', people(CAUSES.map((c) => c.child)).reduce((s, v) => s + v, 0), 100, 0],
  ['gn: malformations in 100 children', people(CAUSES.map((c) => c.child))[0], 40, 0],
  ['gn: 4 of 200 is 2%', index(4, 200), 2, 1e-9],
  ['gn: Wilson low end, 4 of 200', wilson(4, 200)[0], 0.781, 0.01],
  ['gn: Wilson high end, 4 of 200', wilson(4, 200)[1], 5.03, 0.02],
  ['gn: cells for 2% plus or minus 1 point', cellsNeeded(2, 1), 753, 0.5],
  ['gn: neurocytoma leads near Monro at 28', ventRank('front', 28)[0].t.id === 'cn' ? 1 : 0, 1, 0],
  ['gn: papilloma leads in the atrium at 2', ventRank('atrium', 2)[0].t.id === 'cpp' ? 1 : 0, 1, 0],
  ['gn: a core half in each part', coreShare(300, 200, 400), 0.5, 1e-9],
  ['gn: relabeled cases add up to 54', RELABEL.reduce((s, r) => s + r.n, 0), 54, 0],
];
