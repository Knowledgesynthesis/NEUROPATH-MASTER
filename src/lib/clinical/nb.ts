// Normal brain: sizes, ages, tracts and the order of injury. Pure functions, no React.
import type { SelfTest } from './types';

/* ───── sizes ───── */
/** One red cell, in micrometers, as every slide on this site draws it. */
export const RED = 7;
export interface Thing { id: string; name: string; um: number; hi?: number; note: string; cited?: boolean }
/** Widths in micrometers. cited = measured in a source on the page; the rest is how this site draws them. */
export const THINGS: Thing[] = [
  { id: 'red', name: 'Red cell', um: 7, note: 'The ruler in every vessel.' },
  { id: 'lymph', name: 'Lymphocyte nucleus', um: 6, note: 'About a red cell.' },
  { id: 'oligo', name: 'Oligodendrocyte nucleus', um: 6, note: 'About a red cell, in a clear ring.' },
  { id: 'astro', name: 'Astrocyte nucleus', um: 8.5, note: 'A little larger, oval, pale.' },
  { id: 'gvd', name: 'Granulovacuole', um: 3, hi: 5, note: 'A bubble with a grain of 0.5 to 1.5 um.', cited: true },
  { id: 'neuron', name: 'Pyramidal neuron body', um: 18, note: 'Two to three red cells wide.' },
  { id: 'corp', name: 'Corpus amylaceum', um: 10, hi: 30, note: 'Up to 30 um.', cited: true },
  { id: 'rosen', name: 'Rosenthal fiber (width)', um: 10, hi: 40, note: 'And up to 100 um long.', cited: true },
  { id: 'betz', name: 'Betz cell (length)', um: 60, hi: 110, note: 'The giant of the motor cortex.', cited: true },
  { id: 'inter', name: 'Internode of brain myelin', um: 20, hi: 200, note: 'One process of one oligodendrocyte.', cited: true },
];
/** how many red cells laid side by side span a length */
export const inRed = (um: number) => Math.max(0, um) / RED;

/* ───── myelin: first seen, in weeks of gestation (term = 40); after birth as 40 + months x 4.345 ───── */
export const WEEK = 4.345;
export const fromMonths = (m: number) => 40 + m * WEEK;
export interface Tract { id: string; name: string; from: number; how: 'tissue' | 'MRI' }
export const TRACTS: Tract[] = [
  { id: 'mlf', name: 'Medial longitudinal fasciculus', from: 20, how: 'tissue' },
  { id: 'ml', name: 'Medial lemniscus', from: 23, how: 'tissue' },
  { id: 'icp', name: 'Inferior cerebellar peduncle', from: 24, how: 'tissue' },
  { id: 'scp', name: 'Superior cerebellar peduncle', from: 26, how: 'tissue' },
  { id: 'corona', name: 'Corona radiata, center', from: 27.5, how: 'tissue' },
  { id: 'plic', name: 'Internal capsule, back limb', from: 32, how: 'tissue' },
  { id: 'cst', name: 'Corticospinal tract in the midbrain', from: 34, how: 'tissue' },
  { id: 'alic', name: 'Internal capsule, front limb', from: 38, how: 'tissue' },
  { id: 'optic', name: 'Optic radiation', from: 38, how: 'tissue' },
  { id: 'splen', name: 'Corpus callosum, splenium', from: fromMonths(3), how: 'MRI' },
  { id: 'genu', name: 'Corpus callosum, genu', from: fromMonths(6), how: 'MRI' },
  { id: 'lobar', name: 'Lobar white matter', from: fromMonths(8), how: 'MRI' },
  { id: 'rim', name: 'Rim under the cortex', from: fromMonths(24), how: 'MRI' },
];
/** 0 to 1: how blue. A teaching ramp: first threads at the cited age, deep blue about 26 weeks later. */
export const blue = (t: Tract, wk: number) => (wk < t.from ? 0 : Math.min(1, 0.3 + (0.7 * (wk - t.from)) / 26));
export const ageWord = (wk: number) => { if (wk < 40) return `${Math.round(wk)} weeks of gestation`; const m = (wk - 40) / WEEK; return m < 0.5 ? 'term, newborn' : `${Math.round(m)} ${Math.round(m) === 1 ? 'month' : 'months'} old`; };
/** brain weight by age in years, mean of both sexes, from the published table */
const KG: [number, number][] = [[0, 370], [1, 955], [3, 1180], [11, 1350], [20, 1380], [83, 1240]];
export const brainWeight = (y: number) => { const a = Math.min(83, Math.max(0, y)); for (let i = 1; i < KG.length; i++) if (a <= KG[i][0]) { const [x0, v0] = KG[i - 1], [x1, v1] = KG[i]; return v0 + ((v1 - v0) * (a - x0)) / (x1 - x0); } return 1240; };
/** rows of the external granular layer on the drawing: peak 20 to 32 weeks, constant to birth, gone by 24 months */
export const eglRows = (wk: number) => (wk < 11 ? 0 : wk < 20 ? ((wk - 11) / 9) * 8 : wk <= 40 ? 8 : Math.max(0, 8 * (1 - (wk - 40) / (24 * WEEK))));
/** share of the germinal matrix left: full at 24 weeks, almost gone by 36 to 37 */
export const matrixLeft = (wk: number) => Math.min(1, Math.max(0, 1 - (wk - 24) / 13));

/* ───── injury clock ───── */
/** slider 0 to 100 to hours: 1 hour to 2 years, even steps on a log scale */
export const hoursAt = (s: number) => Math.exp((Math.min(100, Math.max(0, s)) / 100) * Math.log(17520));
export const sliderAt = (h: number) => (100 * Math.log(Math.min(17520, Math.max(1, h)))) / Math.log(17520);
export const spanWord = (h: number) => (h < 36 ? `${Math.round(h)} ${Math.round(h) === 1 ? 'hour' : 'hours'}` : h < 24 * 21 ? `${Math.round(h / 24)} days` : h < 24 * 90 ? `${Math.round(h / 168)} weeks` : h < 24 * 700 ? `${Math.round(h / 730)} months` : `${Math.round(h / 8760)} years`);
export interface Phase { id: string; from: number; to: number; name: string; see: string; why: string }
/** infarct phases in hours, after the 31-infarct series; the later ones after the 137-infarct series */
export const PHASES: Phase[] = [
  { id: 'none', from: 0, to: 6, name: 'Too early to see', see: 'Pale, swollen neuropil at most. Neurons look alive.', why: 'Swelling starts in 15 to 30 minutes, but red neurons are rarely seen in number before 6 hours.' },
  { id: 'red', from: 6, to: 96, name: 'Red neurons, then neutrophils', see: 'Shrunken pink neurons, dying oligodendrocytes, bubbles in the neuropil, neutrophils leaving vessels.', why: 'Days 1 to 4 in the series of 31 infarcts.' },
  { id: 'mac', from: 96, to: 168, name: 'Macrophages arrive', see: 'The first foamy cells, plump vessel nuclei, neutrophils fading.', why: 'Days 5 to 7.' },
  { id: 'clean', from: 168, to: 336, name: 'Cleaning up', see: 'Sheets of foamy macrophages, neuron ghosts, gemistocytes at the edge, no neutrophils.', why: 'Days 8 to 14.' },
  { id: 'melt', from: 336, to: 648, name: 'The center melts', see: 'No red neurons and no myelin in the center, many macrophages, strong gliosis.', why: 'Days 15 to 27.' },
  { id: 'cave', from: 648, to: 1e9, name: 'Cavity', see: 'A hole crossed by thin vessels, a wall of glial fibers, a few macrophages, crusted dead neurons.', why: 'Resorption was seen from day 26 on, up to 23 years.' },
];
export const phaseAt = (h: number) => PHASES.find((p) => h < p.to) ?? PHASES[PHASES.length - 1];

/* ───── a little generator for the games ───── */
export const pickFrom = <T,>(list: T[], seed: number, salt = 0): T => { let h = Math.imul(seed * 2654435761 + salt * 40503 + 12345, 0x2c1b3c6d); h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; return list[(h >>> 0) % list.length]; };
/** never the same item twice in a row: a shuffled bag per round */
export const bag = (n: number, seed: number) => { const round = Math.floor(seed / n); const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = pickFrom(Array.from({ length: i + 1 }, (_, k) => k), round * 31 + i, 7); [a[i], a[j]] = [a[j], a[i]]; } return a[seed % n]; };

/* ───── cord levels: how the drawing is built ───── */
export interface Level { id: string; name: string; rx: number; ry: number; horn: number; gray: number; side: boolean; clarke: boolean; note: string }
/** rx, ry outline; horn = width of the front horn; gray = gray share of the cut, a teaching value */
export const LEVELS: Level[] = [
  { id: 'c', name: 'Cervical (C6)', rx: 88, ry: 60, horn: 22, gray: 0.2, side: false, clarke: false, note: 'Wide oval. Broad front horns for the arms and the most white matter: every tract passes here.' },
  { id: 't', name: 'Thoracic (T8)', rx: 62, ry: 55, horn: 9, gray: 0.12, side: true, clarke: true, note: 'Round, with slender horns. The side horn (T1 to L2) and Clarke nucleus give it away.' },
  { id: 'l', name: 'Lumbar (L4)', rx: 66, ry: 60, horn: 25, gray: 0.35, side: false, clarke: false, note: 'Round, with big plump horns for the legs and a thinner coat of white matter.' },
  { id: 's', name: 'Sacral (S2)', rx: 46, ry: 42, horn: 20, gray: 0.55, side: false, clarke: false, note: 'Small and mostly gray. Few tracts are left.' },
];
export const hasSideHorn = (seg: number) => seg >= 9 && seg <= 22; // C1 = 1 ... C8 = 8, T1 = 9 ... T12 = 20, L1 = 21, L2 = 22

export const TESTS: SelfTest[] = [
  ['nb: Betz cell of 105 um in red cells', inRed(105), 15, 0.001],
  ['nb: 6 months after term in weeks', fromMonths(6), 66.07, 0.01],
  ['nb: lemniscus pale at 22 weeks', blue(TRACTS[1], 22), 0, 0],
  ['nb: lemniscus at 36 weeks', blue(TRACTS[1], 36), 0.65, 0.001],
  ['nb: external granular layer at 12 months', eglRows(fromMonths(12)), 4, 0.001],
  ['nb: external granular layer gone at 24 months', eglRows(fromMonths(24)), 0, 0.001],
  ['nb: germinal matrix half way at 30.5 weeks', matrixLeft(30.5), 0.5, 0.001],
  ['nb: slider and hours undo each other', hoursAt(sliderAt(240)), 240, 0.001],
  ['nb: day 10 is the cleaning phase', PHASES.indexOf(phaseAt(240)), 3, 0],
  ['nb: hour 3 is too early', PHASES.indexOf(phaseAt(3)), 0, 0],
  ['nb: brain weight at 2 years', brainWeight(2), 1067.5, 0.01],
  ['nb: side horn at T1, L2, not L3', +hasSideHorn(9) + +hasSideHorn(22) + +hasSideHorn(23), 2, 0],
  ['nb: a bag of 6 shows every item once', new Set(Array.from({ length: 6 }, (_, i) => bag(6, 12 + i))).size, 6, 0],
];
