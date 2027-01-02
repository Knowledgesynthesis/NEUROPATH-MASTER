import type { SelfTest } from './types';
import { rng } from '@/lib/skin';

const cl = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ramp = (v: number, a: number, b: number) => cl((v - a) / (b - a), 0, 1);

/* ───────────── two clocks ───────────── */
/** Embryologists count from fertilization, obstetricians from the last period, two weeks earlier. */
export const gaOfDay = (day: number) => (day + 14) / 7;
export const dayOfGa = (w: number) => w * 7 - 14;
export type Step = 'tube' | 'split' | 'multiply' | 'migrate' | 'organize';
/** gestational weeks; the ends of multiply and organize are teaching windows */
export const STEPS: { id: Step; l: string; from: number; to: number; hue: number; does: string; fails: string }[] = [
  { id: 'tube', l: 'Close the tube', from: gaOfDay(18), to: gaOfDay(26), hue: 142, does: 'The flat neural plate folds and zips shut. The head end closes at about day 24, the tail end at about day 26.', fails: 'Anencephaly (head end), open spina bifida with Chiari II (tail end)' },
  { id: 'split', l: 'Split in two', from: gaOfDay(18), to: gaOfDay(28), hue: 190, does: 'The front of the tube divides into two hemispheres.', fails: 'Holoprosencephaly' },
  { id: 'multiply', l: 'Multiply', from: 6, to: 20, hue: 28, does: 'Stem cells along the ventricle divide and divide.', fails: 'Too few cells: microcephaly. One overgrown clone: hemimegalencephaly or focal dysplasia type II' },
  { id: 'migrate', l: 'Migrate', from: 12, to: 34, hue: 262, does: 'Neurons climb radial glia to the surface, deep layers first, top layers last. The peak is weeks 20 to 22.', fails: 'Heterotopia, lissencephaly, cobblestone malformation' },
  { id: 'organize', l: 'Organize and fold', from: 18, to: 40, hue: 325, does: 'Layers settle, connections form, folds appear from about week 21 to 23.', fails: 'Polymicrogyria, focal dysplasia type I, white matter injury' },
];
export const stepsAt = (w: number) => STEPS.filter((s) => w >= s.from && w <= s.to).map((s) => s.id);
export type Cause = 'folate' | 'cmv' | 'flow' | 'diabetes' | 'zika';
export type Malf = 'open' | 'holo' | 'lis' | 'pmg' | 'small' | 'wmi' | 'term' | 'late' | 'early';
/** What a hit at this week does. Weeks for CMV are the authors' inference from 11 patients. */
export function hit(w: number, c: Cause): Malf {
  const d = dayOfGa(w);
  if (c === 'folate') return d <= 26 ? 'open' : 'late';
  if (c === 'diabetes') return d >= 18 && d <= 28 ? 'holo' : d < 18 ? 'early' : 'late';
  if (w < 6) return 'early';
  if (c === 'zika') return w < 24 ? 'small' : 'late';
  if (c === 'cmv') return w < 18 ? 'lis' : w <= 24 ? 'pmg' : 'late';
  return w < 14 ? 'early' : w < 24 ? 'pmg' : w <= 34 ? 'wmi' : 'term';
}
/** how deep the folds are, 0 smooth to 1 term */
export const foldAt = (w: number) => ramp(w, 21, 39);

/* ───────────── migration ───────────── */
export interface Trip { wall: number; deep: number; cortex: number; out: number }
/** Shares of 100 neurons by where they end. leave = gets off the wall, motor = walks to the top, fence = pia holds. All 0 to 1. */
export function trip(leave: number, motor: number, fence: number): Trip {
  const a = cl(leave, 0, 1), m = cl(motor, 0, 1), f = cl(fence, 0, 1); const wall = 1 - a, up = a * m; const out = up * (1 - f) * 0.5;
  return { wall: wall * 100, deep: a * (1 - m) * 100, cortex: (up - out) * 100, out: out * 100 };
}
export type TripDx = 'normal' | 'het' | 'lis' | 'cob' | 'mix';
export function tripDx(t: Trip): TripDx { const bad = [['het', t.wall], ['lis', t.deep], ['cob', t.out]].filter(([, v]) => (v as number) >= 15) as [TripDx, number][]; return bad.length === 0 ? 'normal' : bad.length === 1 ? bad[0][0] : 'mix'; }

/* ───────────── cortex in cross section ───────────── */
export type Fold = 'normal' | 'lis' | 'pachy' | 'pmg' | 'band' | 'nodules' | 'young';
export const FOLDS: Record<Fold, { l: string; mm: [number, number]; why: string }> = {
  normal: { l: 'Normal, term', mm: [2.6, 3.8], why: 'Deep folds and a thin ribbon, 2.5 to 4 mm.' },
  lis: { l: 'Lissencephaly', mm: [10, 15], why: 'Smooth surface and a cortex 8 to 15 mm thick. Look for the pale cell-sparse line inside it.' },
  pachy: { l: 'Pachygyria', mm: [8, 10], why: 'A few broad, flat folds over a thick cortex. It is the milder end of lissencephaly.' },
  pmg: { l: 'Polymicrogyria', mm: [5, 7], why: 'Many tiny folds fused at the surface. The ribbon looks thick and its lower edge is stippled, like a zipper.' },
  band: { l: 'Band heterotopia', mm: [2.6, 3.8], why: 'A normal ribbon outside, and a second gray band in the white matter: a double cortex. Think of DCX in a girl.' },
  nodules: { l: 'Nodular heterotopia', mm: [2.6, 3.8], why: 'Gray lumps along the ventricle wall, as gray as cortex. Think of FLNA.' },
  young: { l: 'Normal, 22 weeks', mm: [1, 1.6], why: 'Smooth, but thin: folding starts at about week 21 to 23. Smooth at this age is not lissencephaly.' },
};
export const FKEYS = Object.keys(FOLDS) as Fold[];
export function foldCase(seed: number): { k: Fold; mm: number; age: string } { const R = rng(seed * 31 + 5); R(); const k = FKEYS[Math.floor(R() * FKEYS.length)]; const [a, b] = FOLDS[k].mm; return { k, mm: Math.round((a + (b - a) * R()) * 10) / 10, age: k === 'young' ? 'fetus, 22 weeks' : k === 'lis' ? 'baby, 2 months' : k === 'band' ? 'girl, 9 years' : ['baby, 8 months', 'boy, 3 years', 'girl, 6 years'][Math.floor(R() * 3)] }; }

/* ───────────── focal cortical dysplasia ───────────── */
export type FcdKey = 'Ia' | 'Ib' | 'IIa' | 'IIb' | 'IIIa' | 'IIIc' | 'IIId' | 'mMCD' | 'normal' | 'MOGHE';
export interface FcdSigns { columns: boolean; layers: boolean; dysmorphic: boolean; balloon: boolean; lesion: '' | 'hs' | 'tumor' | 'vessel' | 'early'; stray: number; olig: number }
/** ILAE 2011 as updated in 2022. columns = too many microcolumns, layers = horizontal layers disturbed, stray = heterotopic neurons per mm2 of white matter, olig = OLIG2 cells per mm2 of white matter */
export function fcdType(s: FcdSigns): string {
  if (s.dysmorphic) return s.balloon ? 'IIb' : 'IIa';
  const arch = s.columns || s.layers;
  if (arch && s.lesion) return { hs: 'IIIa', tumor: 'IIIb', vessel: 'IIIc', early: 'IIId' }[s.lesion];
  if (arch) return s.columns && s.layers ? 'Ic' : s.columns ? 'Ia' : 'Ib';
  if (s.olig > 2200 && s.stray > 30) return 'MOGHE';
  return s.stray > 30 ? 'mMCD' : 'none';
}
export const FCD: Record<FcdKey, { l: string; clue: string; why: string; signs: FcdSigns }> = {
  Ia: { l: 'FCD Ia', clue: 'Girl, 4 years. Daily seizures since infancy, one hemisphere a little small.', why: 'Vertical microcolumns everywhere, no abnormal cell. Confirm on NeuN.', signs: { columns: true, layers: false, dysmorphic: false, balloon: false, lesion: '', stray: 20, olig: 900 } },
  Ib: { l: 'FCD Ib', clue: 'Man, 24 years. Temporal seizures, MRI without a lesion.', why: 'The six horizontal layers cannot be told apart, no abnormal cell, no other lesion. Rare, and never call it without NeuN.', signs: { columns: false, layers: true, dysmorphic: false, balloon: false, lesion: '', stray: 15, olig: 900 } },
  IIa: { l: 'FCD IIa', clue: 'Boy, 7 years. Frontal seizures in sleep, MRI nearly normal.', why: 'Dysmorphic neurons and no balloon cells after all tissue has been looked at.', signs: { columns: false, layers: true, dysmorphic: true, balloon: false, lesion: '', stray: 10, olig: 900 } },
  IIb: { l: 'FCD IIb', clue: 'Girl, 11 years. MRI: bright tail from a deep sulcus to the ventricle.', why: 'Dysmorphic neurons plus balloon cells. Myelin is thin under it, which is the bright tail on MRI.', signs: { columns: false, layers: true, dysmorphic: true, balloon: true, lesion: '', stray: 20, olig: 600 } },
  IIIa: { l: 'FCD IIIa', clue: 'Woman, 31 years. Temporal lobe beside a sclerotic hippocampus.', why: 'Layers 2 and 3 have lost neurons, next to hippocampal sclerosis. The large neurons that remain still point up: hypertrophic, not dysmorphic.', signs: { columns: false, layers: true, dysmorphic: false, balloon: false, lesion: 'hs', stray: 15, olig: 900 } },
  IIIc: { l: 'FCD IIIc', clue: 'Boy, 2 years. Port-wine stain of the forehead, seizures.', why: 'Crowded vessels in the meninges (Sturge-Weber) over thin cortex with microcolumns.', signs: { columns: true, layers: false, dysmorphic: false, balloon: false, lesion: 'vessel', stray: 15, olig: 900 } },
  IIId: { l: 'FCD IIId', clue: 'Boy, 8 years. Difficult birth, scar in the occipital lobe.', why: 'Layer 4 is missing beside damage from around birth. It used to be called type Ib.', signs: { columns: false, layers: true, dysmorphic: false, balloon: false, lesion: 'early', stray: 10, olig: 900 } },
  mMCD: { l: 'mMCD', clue: 'Man, 29 years. Temporal seizures, MRI without a lesion.', why: 'Layers are normal. More than 30 neurons per square millimeter of white matter, and nothing else.', signs: { columns: false, layers: false, dysmorphic: false, balloon: false, lesion: '', stray: 60, olig: 900 } },
  normal: { l: 'No definite FCD', clue: 'Woman, 35 years. Frontal seizures, MRI without a lesion.', why: 'Six layers, no odd cells, clean white matter. Since 2022 this is a proper answer: "no definite FCD on histopathology".', signs: { columns: false, layers: false, dysmorphic: false, balloon: false, lesion: '', stray: 4, olig: 900 } },
  MOGHE: { l: 'MOGHE', clue: 'Boy, 3 years. Spasms from age 1, frontal lobe.', why: 'White matter clusters above 2,200 OLIG2 cells per square millimeter plus stray neurons.', signs: { columns: false, layers: false, dysmorphic: false, balloon: false, lesion: '', stray: 50, olig: 2900 } },
};
const FC: FcdKey[] = ['Ia', 'IIa', 'IIb', 'IIIa', 'IIIc', 'IIId', 'mMCD', 'normal', 'Ib', 'IIa', 'IIb'];
export const fcdCase = (seed: number): FcdKey => { const R = rng(seed * 17 + 9); R(); return FC[Math.floor(R() * FC.length)]; };
/** cells per square millimeter */
export const perMm2 = (n: number, wUm: number, hUm: number) => (wUm > 0 && hUm > 0 ? (n / (wUm * hUm)) * 1e6 : 0);

/* ───────────── hippocampal sclerosis ───────────── */
export const SECT = ['CA1', 'CA2', 'CA3', 'CA4', 'DG'] as const; export type Loss = [number, number, number, number, number];
/** mean loss in percent, 247 surgical hippocampi */
export const HS: Record<'1' | '2' | '3' | '0', { l: string; loss: Loss; n: number; note: string }> = {
  '1': { l: 'ILAE type 1', loss: [85, 44, 69, 72, 29], n: 186, note: 'CA1 and CA4 both severe. The usual pattern, often with an early childhood injury such as a long febrile seizure.' },
  '2': { l: 'ILAE type 2', loss: [84, 30, 34, 32, 18], n: 47, note: 'CA1 severe, the rest mild.' },
  '3': { l: 'ILAE type 3', loss: [10, 3, 35, 47, 17], n: 7, note: 'CA4 (the end folium) hit, CA1 almost full. Look hard for a second lesion in the temporal lobe.' },
  '0': { l: 'No sclerosis, gliosis only', loss: [0, 0, 0, 0, 0], n: 7, note: 'Neuron numbers are normal. Gliosis alone is not sclerosis.' },
};
/** pattern from loss; the cuts at 50 and 50 percent are a teaching rule set between the published means */
export function hsType(loss: number[]): '1' | '2' | '3' | '0' { const [a, , , d] = loss; if (a >= 50) return d >= 50 ? '1' : '2'; return d >= 35 ? '3' : '0'; }
export function hsCase(seed: number) { const R = rng(seed * 23 + 3); R(); const u = R(); const t = (u < 0.34 ? '1' : u < 0.6 ? '2' : u < 0.82 ? '3' : '0') as '1' | '2' | '3' | '0'; const loss = HS[t].loss.map((v, i) => { const q = v + (R() - 0.5) * 14; return Math.round(cl(i === 3 ? (t === '1' ? Math.max(58, q) : t === '2' ? Math.min(40, q) : t === '3' ? Math.max(42, q) : 0) : t === '0' ? 0 : q, 0, 96)); }) as Loss; return { t, loss, disp: t !== '0' && R() < 0.5 }; }

/* ───────────── seizure freedom ───────────── */
export const FREE: { id: string; l: string; n: number; of: number; hue: number; why: string }[] = [
  { id: 'leat', l: 'Low-grade tumor', n: 1027, of: 1325, hue: 142, why: 'Ganglioglioma, DNT and relatives. A lump with an edge can be taken out whole.' },
  { id: 'vasc', l: 'Vascular malformation', n: 328, of: 443, hue: 190, why: 'Mostly cavernomas: the lesion and its iron-stained rim come out together.' },
  { id: 'hs', l: 'Hippocampal sclerosis', n: 2108, of: 2948, hue: 40, why: 'One standard operation removes the whole scar.' },
  { id: 'none', l: 'No lesion found', n: 396, of: 740, hue: 300, why: 'Nothing on the slide means the source may not be in the jar.' },
  { id: 'mcd', l: 'Other malformation', n: 212, of: 405, hue: 262, why: 'Polymicrogyria, heterotopia, hemimegalencephaly: often larger than the resection.' },
  { id: 'fcd1', l: 'FCD I or mMCD', n: 213, of: 426, hue: 0, why: 'No clear edge, often a whole lobe or more.' },
];
export const pct = (n: number, of: number) => (of > 0 ? (100 * n) / of : 0);

/* ───────────── germinal matrix ───────────── */
/** Canada 2014 to 2016, head ultrasound, percent of imaged infants; findings overlap: [matrix bleed, grade 2 to 3, grade 4, white matter cysts] */
export const CNN: Record<number, [number, number, number, number, number]> = { 22: [34, 48, 10, 0, 29], 23: [59, 52, 21, 8, 218], 24: [50, 45, 19, 5, 548], 25: [42, 32, 12, 5.6, 719], 26: [35, 27, 8, 4, 844], 27: [29, 18, 4.7, 2.4, 969], 28: [23, 12, 2.9, 2.5, 1166], 29: [22, 12, 2.3, 2.2, 1286], 30: [17, 6, 1.4, 1.8, 1397], 31: [15, 5, 1.2, 1.2, 1601], 32: [12, 4.3, 1.4, 1.1, 1303] };
/** 1 at 24 weeks, 0 at 37 */
export const matrixLeft = (w: number) => 1 - ramp(w, 24, 37);
export const papile = (o: { matrix: boolean; ventricle: boolean; wide: boolean; brain: boolean }) => (o.brain ? 4 : o.ventricle ? (o.wide ? 3 : 2) : o.matrix ? 1 : 0);
export const GRADE = ['No bleed', 'Blood stays in the germinal matrix', 'Blood in the ventricle, ventricle not widened', 'Blood fills and widens the ventricle', 'Blood in the brain tissue beside the ventricle'];
/** adjusted odds of surviving without severe impairment, against no bleed */
export const AOR = [1, 1.04, 0.75, 0.44, 0.18];

/* ───────────── heteroplasmy ───────────── */
/** blood share of m.3243A>G corrected for age (Grady 2018) */
export const ageFix = (blood: number, age: number) => cl(blood / Math.pow(0.977, cl(age, 0, 100) + 12), 0, 100);
/** eggs of one mother: each draws n mitochondrial genomes */
export function eggs(mother: number, n: number, count: number, seed: number) { const R = rng(seed * 41 + n); R(); const p = cl(mother, 0, 100) / 100; const N = Math.max(1, Math.round(n)); return Array.from({ length: count }, () => { let k = 0; for (let i = 0; i < N; i++) if (R() < p) k++; return (100 * k) / N; }); }
/** standard deviation of the children's share, in points */
export const spread = (mother: number, n: number) => { const p = cl(mother, 0, 100) / 100; return 100 * Math.sqrt((p * (1 - p)) / Math.max(1, n)); };

/* ───────────── storage ───────────── */
export type Em = 'mcb' | 'curvi' | 'finger' | 'grod' | 'tubes' | 'glyc';
export type Sto = 'tay' | 'cln1' | 'cln2' | 'cln3' | 'gaucher' | 'pompe';
export const STO: Record<Sto, { l: string; em: Em; emText: string; lack: string; baby: string; site: string; why: string; cell: 'store' | 'ncl' | 'gau' | 'pompe' }> = {
  tay: { l: 'Tay-Sachs (GM2)', em: 'mcb', emText: 'Membranous cytoplasmic bodies: rings like a cut onion.', lack: 'Hexosaminidase A', baby: 'Baby, 9 months. Lost head control, startles, cherry-red spot, no large liver.', site: 'Blood enzyme. A skin or conjunctival biopsy also shows membranous bodies in nerve twigs.', why: 'Neurons everywhere are ballooned, blood lymphocytes are not vacuolated, liver and spleen are not large.', cell: 'store' },
  cln1: { l: 'CLN1 (infantile)', em: 'grod', emText: 'Granular osmiophilic deposits: dense, finely grained globes.', lack: 'PPT1', baby: 'Child, 16 months. Stops talking, loses sight, small head.', site: 'Blood enzyme or gene; deposits in skin.', why: 'Onset at 6 to 24 months and granular deposits.', cell: 'ncl' },
  cln2: { l: 'CLN2 (late infantile)', em: 'curvi', emText: 'Curvilinear bodies: short curved lines packed together.', lack: 'TPP1', baby: 'Child, 3 years. Late to talk, first seizures, now falls.', site: 'Blood enzyme or gene; curved bodies in skin.', why: 'Onset at 1 to 4 years and curved profiles. The one with an enzyme given into the ventricle.', cell: 'ncl' },
  cln3: { l: 'CLN3 (juvenile)', em: 'finger', emText: 'Fingerprint profiles: sets of fine parallel lines.', lack: 'A membrane protein, no blood enzyme test', baby: 'Child, 6 years. Losing sight quickly, school falls behind.', site: 'A blood smear: lymphocytes with clear vacuoles. Then the gene.', why: 'Sight goes first, at 4 to 7 years. Vacuolated lymphocytes single it out among the NCLs.', cell: 'ncl' },
  gaucher: { l: 'Gaucher, types 2 and 3', em: 'tubes', emText: 'Gaucher bodies: sacs packed with long twisted tubules.', lack: 'Glucocerebrosidase', baby: 'Baby, 5 months. Huge spleen, cannot look sideways, arches back.', site: 'Blood enzyme. Marrow: macrophages like crumpled silk.', why: 'The storage is in macrophages round vessels. Neurons die but are hardly swollen.', cell: 'gau' },
  pompe: { l: 'Pompe (glycogen II)', em: 'glyc', emText: 'Glycogen grains, loose and in sacs.', lack: 'Acid alpha-glucosidase', baby: 'Baby, 3 months. Floppy, big tongue, thick heart.', site: 'Dried blood spot enzyme. Lymphocytes have glycogen vacuoles.', why: 'A heart and muscle disease first. Swollen motor neurons in the anterior horn hold glycogen.', cell: 'pompe' },
};
export const STOK = Object.keys(STO) as Sto[];
export const stoCase = (seed: number): Sto => { const R = rng(seed * 13 + 7); R(); return STOK[Math.floor(R() * STOK.length)]; };

export const TESTS: SelfTest[] = [
  ['pd day 26 is 5.7 gestational weeks', gaOfDay(26), 5.714, 0.01],
  ['pd migration: 80% leave, 50% walk, fence holds: 40 in cortex', trip(0.8, 0.5, 1).cortex, 40, 0.001],
  ['pd migration shares sum to 100', Object.values(trip(0.7, 0.6, 0.2)).reduce((a, b) => a + b, 0), 100, 0.001],
  ['pd 20 OLIG2 cells in 100 by 75 um = 2,667 per mm2', perMm2(20, 100, 75), 2666.67, 0.1],
  ['pd blood 30% at age 28 corrects to 76%', ageFix(30, 28), 76.08, 0.3],
  ['pd low-grade tumor seizure-free 77.5%', pct(1027, 1325), 77.5, 0.05],
  ['pd bottleneck of 25 at 50%: SD 10 points', spread(50, 25), 10, 0.001],
  ['pd Papile: wide bloody ventricle = 3', papile({ matrix: true, ventricle: true, wide: true, brain: false }), 3, 0],
  ['pd half the matrix left at 30.5 weeks', matrixLeft(30.5), 0.5, 0.001],
  ['pd every FCD card types as its key', (Object.keys(FCD) as FcdKey[]).filter((k) => fcdType(FCD[k].signs) !== (k === 'normal' ? 'none' : k)).length, 0, 0],
  ['pd published HS means fall in their own type', (['1', '2', '3', '0'] as const).filter((k) => hsType(HS[k].loss) !== k).length, 0, 0],
];
