import { rng } from '@/lib/skin';
import type { SelfTest } from './types';

/* ── brain weight ── */
export type Sex = 'm' | 'f';
/** CAP reference table: adults, [from age, median, 10th percentile, 90th percentile] in grams */
export const ADULT: Record<Sex, [number, number, number, number][]> = {
  f: [[18, 1300, 1160, 1430], [31, 1288, 1164, 1430], [41, 1280, 1120, 1420], [51, 1260, 1143, 1413], [61, 1250, 1140, 1390], [71, 1218, 1050, 1360]],
  m: [[18, 1440, 1274, 1613], [31, 1444, 1260, 1602], [41, 1430, 1250, 1600], [51, 1410, 1266, 1580], [61, 1395, 1240, 1550], [71, 1340, 1150, 1520]],
};
/** Dekaban and Sadowsky 1978, mean weight in grams by age in years */
export const CHILD: Record<Sex, [number, number][]> = {
  m: [[0, 380], [1, 970], [2, 1120], [3, 1270], [11, 1440], [20, 1450]],
  f: [[0, 360], [1, 940], [2, 1040], [3, 1090], [11, 1260], [20, 1310]],
};
export interface Norm { mid: number; lo: number; hi: number; source: 'table' | 'borrowed' }
/** Expected weight. Adults: median with the 10th and 90th percentile. Under 18: mean by straight line between table ages, with the spread borrowed from young adults. */
export function norm(age: number, sex: Sex): Norm {
  const a = Math.max(0, Number.isFinite(age) ? age : 0);
  if (a >= 18) { const r = [...ADULT[sex]].reverse().find((x) => a >= x[0]) ?? ADULT[sex][0]; return { mid: r[1], lo: r[2], hi: r[3], source: 'table' }; }
  const t = CHILD[sex]; let i = 1; while (i < t.length - 1 && a > t[i][0]) i++; const [x0, y0] = t[i - 1], [x1, y1] = t[i]; const mid = y0 + ((a - x0) / (x1 - x0)) * (y1 - y0); const [, m, lo, hi] = ADULT[sex][0];
  return { mid, lo: (mid * lo) / m, hi: (mid * hi) / m, source: 'borrowed' };
}
export type Call = 'light' | 'usual' | 'heavy';
export const callWeight = (w: number, n: Norm): Call => (w < n.lo ? 'light' : w > n.hi ? 'heavy' : 'usual');
/** a brain for the quiz: clearly light, usual or heavy for age and sex */
export function weightCase(seed: number) {
  const R = rng(seed * 31 + 7); R(); const sex: Sex = R() < 0.5 ? 'm' : 'f'; const g = R(); const age = g < 0.3 ? Math.round(R() * 20) / 12 : g < 0.5 ? 2 + Math.floor(R() * 14) : 18 + Math.floor(R() * 74); const n = norm(age, sex); const k = R();
  const f = k < 0.3 ? 0.68 + R() * 0.14 : k < 0.7 ? 0.93 + R() * 0.13 : 1.18 + R() * 0.12; const w = Math.round((n.mid * f) / 10) * 10; return { age, sex, w, n, call: callWeight(w, n) };
}
export const ageText = (a: number) => (a < 0.04 ? 'newborn' : a < 2 ? `${Math.round(a * 12)} month${Math.round(a * 12) === 1 ? '' : 's'}` : `${Math.round(a)} years`);

/* ── blocks to take ── */
export type Blk = 'frontal' | 'temporal' | 'parietal' | 'occipital' | 'cingulate' | 'hippocampus' | 'amygdala' | 'basal' | 'thalamus' | 'callosum' | 'white' | 'midbrain' | 'pons' | 'medulla' | 'cerebellum' | 'cord';
/** which block a region of the brain map belongs to */
export const BLOCK_OF: Record<string, Blk> = { frontal: 'frontal', temporal: 'temporal', parietal: 'parietal', occipital: 'occipital', cingulate: 'cingulate', hippocampus: 'hippocampus', entorhinal: 'hippocampus', amygdala: 'amygdala', caudate: 'basal', putamen: 'basal', pallidum: 'basal', thalamus: 'thalamus', subthalamic: 'thalamus', callosum: 'callosum', white: 'white', midbrain: 'midbrain', nigra: 'midbrain', pons: 'pons', ceruleus: 'pons', medulla: 'medulla', vagus: 'medulla', cerebellum: 'cerebellum', cord: 'cord' };
export function compareBlocks(got: Blk[], need: Blk[], maybe: Blk[] = []) { const g = new Set(got); return { hit: need.filter((x) => g.has(x)), miss: need.filter((x) => !g.has(x)), bonus: maybe.filter((x) => g.has(x)), extra: [...g].filter((x) => !need.includes(x) && !maybe.includes(x)) }; }

/* ── counting ── */
/** Wilson 95% interval for p positives among n cells, as shares */
export function wilson(p: number, n: number): [number, number] { if (n <= 0) return [0, 1]; const z = 1.96, q = p / n, d = 1 + (z * z) / n; const c = (q + (z * z) / (2 * n)) / d, h = (z * Math.sqrt((q * (1 - q)) / n + (z * z) / (4 * n * n))) / d; return [Math.max(0, c - h), Math.min(1, c + h)]; }
/** a generated field for the counting game: share outside and inside the hot spot, and where it lies */
export function kiCase(seed: number) { const R = rng(seed * 17 + 5); R(); return { cool: 0.03 + R() * 0.1, hot: 0.22 + R() * 0.24, hx: 170 + R() * 380, hy: 150 + R() * 240 }; }
/** reading a slide for a "loss" marker from the share of positive tumor nuclei and of positive control nuclei */
export function readLoss(tumor: number, control: number): 'lost' | 'kept' | 'cannot read' { return control < 0.5 ? 'cannot read' : tumor < 0.1 ? 'lost' : 'kept'; }
/** chance that a marker result is right, from sensitivity, specificity and how common the mutation is */
export const ppv = (sens: number, spec: number, prev: number) => { const a = sens * prev, b = (1 - spec) * (1 - prev); return a + b > 0 ? a / (a + b) : 0; };

/* ── sizes in nanometers ── */
export interface Thing { id: string; l: string; lo: number; hi: number; say: string; src: string }
export const THINGS: Thing[] = [
  { id: 'cilium', l: 'Cilium, across', lo: 200, hi: 400, say: 'About as thin as light can show. Its 9+2 core needs the electron microscope.', src: 'bn-size' },
  { id: 'mito', l: 'Mitochondrion, across', lo: 100, hi: 500, say: 'Near the limit of light.', src: 'bn-size' },
  { id: 'gom', l: 'CADASIL deposit', lo: 200, hi: 800, say: 'Sits in a dent of a vessel muscle cell. PAS shows only a blur.', src: 'bn-gom' },
  { id: 'hsv', l: 'Herpes simplex virus', lo: 184, hi: 206, say: 'Capsid of 125 nm plus envelope.', src: 'bn-hsv' },
  { id: 'dcv', l: 'Dense core vesicle', lo: 60, hi: 120, say: 'The mark of a cell that makes peptides or amines.', src: 'bn-size' },
  { id: 'phf', l: 'Twist of a tau filament, one crossover', lo: 65, hi: 80, say: 'The pair looks pinched at every crossover.', src: 'bn-phf' },
  { id: 'jc', l: 'JC virus (a polyomavirus)', lo: 40, hi: 55, say: 'Naked balls that fill the nucleus of an oligodendrocyte.', src: 'bn-virus' },
  { id: 'syn', l: 'Synaptic vesicle', lo: 40, hi: 60, say: 'Clear and round, in a crowd next to the synapse.', src: 'bn-size' },
  { id: 'mt', l: 'Microtubule', lo: 20, hi: 25, say: 'A hollow tube: in cross-section a ring.', src: 'bn-size' },
  { id: 'ribo', l: 'Ribosome', lo: 15, hi: 25, say: 'Rows of them make the blue Nissl substance.', src: 'bn-size' },
  { id: 'myelin', l: 'One turn of CNS myelin', lo: 15.6, hi: 15.7, say: 'Measured on unfixed mouse nerve. Fixing for the microscope changes it.', src: 'bn-myelin' },
  { id: 'if', l: 'Intermediate filament (GFAP)', lo: 8, hi: 12, say: 'In bundles: glia. In a whorl beside the nucleus: rhabdoid.', src: 'bn-size' },
  { id: 'mem', l: 'Cell membrane, thickness', lo: 7, hi: 8, say: 'Two dark lines with a light one between.', src: 'bn-size' },
  { id: 'gap', l: 'Cleft in a gap junction', lo: 2, hi: 2, say: 'The narrowest gap between two cells.', src: 'bn-size' },
];
/** how many times off a guess is, 1 = inside the range */
export const foldOff = (g: number, lo: number, hi: number) => (g <= 0 ? 999 : g < lo ? lo / g : g > hi ? g / hi : 1);
/** a round scale bar not longer than a third of the width */
export function niceBar(width: number) { const t = Math.max(1e-6, width / 3); const e = Math.pow(10, Math.floor(Math.log10(t))); return t >= 5 * e ? 5 * e : t >= 2 * e ? 2 * e : e; }
export const nm = (v: number) => (v >= 1000 ? `${+(v / 1000).toPrecision(2)} um` : `${+v.toPrecision(v < 10 ? 2 : 3)} nm`);

export const TESTS: SelfTest[] = [
  ['brain weight, man of 65', norm(65, 'm').mid, 1395, 0.01],
  ['brain weight, newborn girl', norm(0, 'f').mid, 360, 0.01],
  ['brain weight, boy of 7 (between 1,270 at 3 and 1,440 at 11)', norm(7, 'm').mid, 1355, 0.01],
  ['borrowed upper limit, newborn boy (380 x 1613 / 1440)', norm(0, 'm').hi, 425.65, 0.1],
  ['Wilson interval 10 of 100, low', wilson(10, 100)[0], 0.0552, 0.0005],
  ['Wilson interval 10 of 100, high', wilson(10, 100)[1], 0.1744, 0.0005],
  ['p53 positive, TP53 mutated in 66 of 157', ppv(52 / 66, 88 / 91, 66 / 157), 52 / 55, 0.001],
  ['weight case 1: call agrees with its range', weightCase(1).call === callWeight(weightCase(1).w, weightCase(1).n) ? 1 : 0, 1, 0],
  ['blocks missed', compareBlocks(['frontal', 'cord'], ['frontal', 'pons', 'medulla']).miss.length, 2, 0],
  ['guess 10 nm for a 40 to 55 nm virus', foldOff(10, 40, 55), 4, 0.001],
  ['scale bar for a 1,000 nm field', niceBar(1000), 200, 0.001],
];
