import type { SelfTest } from './types';

/* ── ages ── */
/** how well an age fits a tumor. With quartiles: inside the middle half is usual. Without: within 30% of the median plus 4 years is usual. Double the distance is possible. */
export type Fit = 'usual' | 'possible' | 'unusual';
export interface AgeBand { med: number; iqr?: [number, number]; /** children and adults both get it, so one median misleads */ two?: boolean }
export const bandOf = (b: AgeBand): [number, number] => b.iqr ?? [Math.max(0, b.med - (b.med * 0.3 + 4)), Math.min(95, b.med + (b.med * 0.3 + 4))];
export function ageFit(age: number, b: AgeBand): Fit {
  const [lo, hi] = bandOf(b); if (age >= lo && age <= hi) return 'usual';
  const gap = age < lo ? lo - age : age - hi; const arm = age < lo ? Math.max(3, b.med - lo) : Math.max(3, hi - b.med);
  return gap <= arm || b.two ? 'possible' : 'unusual';
}
/** share of US primary CNS tumors in 2014 to 2018 by childhood age group, worked out from the counts in the CBTRUS table */
export const CHILD: { lo: number; hi: number; n: number; pilo: number; glioma: number; embryonal: number; ependymal: number; pituitary: number }[] = [
  { lo: 0, hi: 4, n: 6106, pilo: 1227, glioma: 3282, embryonal: 1065, ependymal: 456, pituitary: 0 }, { lo: 5, hi: 9, n: 5628, pilo: 1109, glioma: 3019, embryonal: 731, ependymal: 242, pituitary: 308 },
  { lo: 10, hi: 14, n: 6074, pilo: 914, glioma: 2822, embryonal: 400, ependymal: 243, pituitary: 740 }, { lo: 15, hi: 19, n: 7689, pilo: 627, glioma: 2351, embryonal: 201, ependymal: 235, pituitary: 2543 },
];
export const childGroup = (age: number) => CHILD.find((c) => age >= c.lo && age <= c.hi);
export const pct = (a: number, b: number) => (b > 0 ? (100 * a) / b : 0);

/* ── people out of 100 ── */
/** whole numbers that add up to 100 (largest remainders get the extra ones) */
export function perHundred(counts: number[], total = counts.reduce((a, b) => a + b, 0)): number[] {
  if (total <= 0) return counts.map(() => 0); const raw = counts.map((c) => (100 * c) / total); const out = raw.map(Math.floor); let left = Math.round(raw.reduce((a, b) => a + b, 0)) - out.reduce((a, b) => a + b, 0);
  for (const i of raw.map((v, j) => [v - Math.floor(v), j]).sort((a, b) => b[0] - a[0]).map((v) => v[1])) { if (left <= 0) break; out[i]++; left--; } return out;
}

/* ── naming a ring ── */
export type CoreId = 'felt' | 'lumen' | 'cilia' | 'vessel' | 'slit' | 'dead';
export type CellId = 'blue' | 'round' | 'epend';
export interface RingName { name: string; tumor: string; sure: 0 | 1 | 2 | 3; why: string }
export function nameRing(core: CoreId, cell: CellId, rows: number, size: number): RingName {
  if (core === 'dead') return { name: 'Pseudopalisade, drawn as a ring', tumor: 'Glioblastoma and other high-grade gliomas', sure: cell === 'blue' ? 2 : 1, why: 'The middle is dead. The cells are leaving it, so this is no rosette.' };
  if (core === 'vessel') return cell === 'epend' ? { name: 'Perivascular pseudorosette', tumor: 'Ependymoma', sure: 2, why: 'A vessel is a borrowed middle, so "pseudo". Found in most ependymomas, whatever the grade.' }
    : cell === 'round' ? { name: 'Perivascular pseudorosette', tumor: 'Central neurocytoma, pineal tumors, ependymoma', sure: 1, why: 'Several tumors put pink processes round a vessel. Synaptophysin and EMA split them.' }
      : { name: 'Perivascular pseudorosette', tumor: 'Medulloblastoma, glioblastoma, ependymoma', sure: 1, why: 'With dark crowded cells this ring proves little. Stain before you name it.' };
  if (core === 'felt') {
    if (cell === 'blue') return size > 17 ? { name: 'Large neuropil island, not a classic rosette', tumor: 'Medulloblastoma with neuronal maturation, other neuroblastic tumors', sure: 1, why: 'The middle is still nerve cell felt, but far wider than a Homer Wright core.' } : { name: 'Homer Wright rosette', tumor: 'Medulloblastoma and other neuroblastic tumors', sure: 2, why: 'A small felt core without a hole, ringed by primitive cells.' };
    if (cell === 'round') return size > 15 ? { name: 'Neurocytic or pineocytomatous rosette', tumor: 'Central neurocytoma in the ventricle, pineocytoma in the pineal gland', sure: 2, why: 'A wide, uneven felt core with bland round cells. The place decides which of the two names it gets.' } : { name: 'Small neurocytic rosette', tumor: 'Tumors with neurocytes', sure: 1, why: 'The same felt core, small. Bland cells rule out a Homer Wright rosette of an embryonal tumor.' };
    return { name: 'Felt core with ependymal cells', tumor: 'No classic pattern', sure: 0, why: 'Look for a vessel a little deeper in the block: a pseudorosette cut beside its vessel looks like this.' };
  }
  if (rows >= 3) return cell === 'blue' ? { name: 'Multilayered rosette', tumor: 'Embryonal tumor with multilayered rosettes', sure: 3, why: 'Several rows of primitive cells round a real lumen. Prove it with LIN28A and C19MC.' } : { name: 'Lumen with many rows of bland cells', tumor: 'No classic pattern', sure: 0, why: 'A slanting cut through a tubule can fake extra rows. Look at the next level.' };
  if (core === 'slit') return cell === 'epend' ? { name: 'Ependymal canal', tumor: 'Ependymoma', sure: 3, why: 'A true ependymal rosette stretched into a tube.' } : { name: 'Slit-like lumen with few rows', tumor: 'Embryonal tumors, medulloepithelioma pattern', sure: 1, why: 'Count the rows again: three or more in primitive cells would point to ETMR.' };
  if (core === 'cilia') return cell === 'epend' ? { name: 'True ependymal rosette', tumor: 'Ependymoma', sure: 3, why: 'A clean lumen lined like a ventricle. Typical, but only a minority of ependymomas make it.' } : { name: 'Ciliated lumen with the wrong cells', tumor: 'No classic pattern', sure: 0, why: 'Cilia belong to ependymal cells. Ask whether normal ependyma was caught in the tumor.' };
  return cell === 'blue' ? { name: 'Flexner-Wintersteiner rosette', tumor: 'Retinoblastoma, pineoblastoma', sure: 3, why: 'A tiny real lumen with cell tufts inside: an early attempt at a photoreceptor.' } : cell === 'epend' ? { name: 'Small true ependymal rosette', tumor: 'Ependymoma', sure: 2, why: 'A real lumen in ependymal cells. Flexner-Wintersteiner needs primitive cells.' } : { name: 'Small lumen with bland round cells', tumor: 'No classic pattern', sure: 0, why: 'Think of a gland or a cut vessel first. Keratin and CD34 tell.' };
}

/* ── nuclei against distance ── */
/** nuclei per 1,000 square micrometers in steps of `bin` from a middle line at y0, both sides together */
export function bandProfile(ys: number[], y0: number, width: number, bin = 6, reach = 96): number[] {
  const n = Math.max(1, Math.round(reach / bin)); const out = Array.from({ length: n }, () => 0); for (const y of ys) { const i = Math.floor(Math.abs(y - y0) / bin); if (i < n) out[i]++; }
  return out.map((c) => (width > 0 && bin > 0 ? (c * 1000) / (2 * bin * width) : 0));
}
/** distance of the highest peak */
export const peakAt = (p: number[], bin = 6) => { let k = 0; p.forEach((v, i) => { if (v > p[k]) k = i; }); return (k + 0.5) * bin; };

/* ── edge ── */
/** share of all tumor cells that lie more than `far` micrometers beyond the edge */
export function beyond(cells: { x: number; y: number; tumor: boolean }[], edge: (y: number) => number, far = 50) { const t = cells.filter((c) => c.tumor); return { n: t.length, out: t.filter((c) => c.x - edge(c.y) > far).length, share: t.length ? t.filter((c) => c.x - edge(c.y) > far).length / t.length : 0 }; }
export const edgeWord = (share: number) => (share < 0.01 ? 'push' : share < 0.1 ? 'mixed' : 'infiltrate') as 'push' | 'mixed' | 'infiltrate';
/** shuffled copy that depends only on the seed */
export function shuffle<T>(a: readonly T[], R: () => number): T[] { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; }

const fitN = (f: Fit) => ({ usual: 2, possible: 1, unusual: 0 })[f];
export const TESTS: SelfTest[] = [
  ['pt: glioblastoma at 66 is usual', fitN(ageFit(66, { med: 66, iqr: [57, 73] })), 2, 0],
  ['pt: glioblastoma at 20 is unusual (37 years below the quartile, arm 9)', fitN(ageFit(20, { med: 66, iqr: [57, 73] })), 0, 0],
  ['pt: glioblastoma at 50 is possible (7 below, arm 9)', fitN(ageFit(50, { med: 66, iqr: [57, 73] })), 1, 0],
  ['pt: two-peak tumor in a child stays possible', fitN(ageFit(3, { med: 45, two: true })), 1, 0],
  ['pt: pilocytic band starts at 11 - 7.3', bandOf({ med: 11 })[0], 3.7, 0.001],
  ['pt: embryonal share at 0 to 4 years, percent', pct(CHILD[0].embryonal, CHILD[0].n), 17.4, 0.05],
  ['pt: pituitary share at 15 to 19 years, percent', pct(CHILD[3].pituitary, CHILD[3].n), 33.1, 0.05],
  ['pt: Bruner in 100 people adds to 100', perHundred([44, 96, 50, 24, 286]).reduce((a, b) => a + b, 0), 100, 0],
  ['pt: Bruner serious in 100', perHundred([44, 96, 50, 24, 286])[0], 9, 0],
  ['pt: Capper new diagnosis in 100', perHundred([838, 129, 10, 127])[1], 12, 0],
  ['pt: slit, five rows, blue cells is sure', nameRing('slit', 'blue', 5, 7).sure, 3, 0],
  ['pt: profile counts both sides', bandProfile([270, 268, 300], 270, 100, 10, 50)[0], 1, 0.001],
  ['pt: peak at 35', peakAt([0, 0, 0, 9, 2], 10), 35, 0],
  ['pt: one of four cells beyond the edge', beyond([{ x: 0, y: 0, tumor: true }, { x: 10, y: 0, tumor: true }, { x: 200, y: 0, tumor: true }, { x: 20, y: 0, tumor: true }, { x: 900, y: 0, tumor: false }], () => 100).share, 0.25, 0],
];
