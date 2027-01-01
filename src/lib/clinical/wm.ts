import { rng } from '@/lib/skin';
import type { SelfTest } from './types';

// White matter: staging, dating, odds and pattern matching. Every table names the cohort it comes from.
export type Stage = 'active' | 'mixed' | 'inactive' | 'shadow';
/** Three questions stage a plaque (Kuhlmann 2017). */
export function stageOf(q: { myelin: 'gone' | 'thin'; cells: 'all' | 'rim' | 'none' }): Stage { return q.cells === 'all' ? 'active' : q.cells === 'rim' ? 'mixed' : q.myelin === 'thin' ? 'shadow' : 'inactive'; }
export const STAGES: Stage[] = ['active', 'mixed', 'inactive', 'shadow'];
/** Share of white matter plaques by years of disease: Frischer 2015, first and last groups; [active, smoldering, inactive, shadow] over 30 years from counts. */
export const LATE = { early: 1 / 440, inactive: 221 / 440, smoldering: 102 / 440, shadow: 90 / 440 };
/** Random plaque with a seed: spread evenly over the four stages, never the same order. */
export const plaqueFor = (seed: number): Stage => STAGES[Math.floor(rng(seed * 31 + 5)() * 4) % 4];

/** What a macrophage still holds, by days since it ate (Popescu and Lucchinetti 2013). */
export function debris(day: number) { const d = Math.max(0, day); return { minor: d <= 3, major: d <= 10, pas: d > 0 }; }
export type Phase = 'early' | 'late' | 'post';
export const phaseOf = (minor: boolean, major: boolean): Phase => (minor ? 'early' : major ? 'late' : 'post');

/** Children with a first attack, by diagnosis: [children, share with MOG antibody] (Hennes 2017, 210 children). */
export const KIDS = { adem: [60, 0.57], nmosd: [12, 0.25], cis: [101, 0.25], ms: [37, 0.08] } as const;
export type Kid = keyof typeof KIDS;
/** Mix of diagnoses among antibody-positive or negative children in that cohort. */
export function kidOdds(mog: boolean): Record<Kid, number> { const w = (Object.keys(KIDS) as Kid[]).map((k) => [k, KIDS[k][0] * (mog ? KIDS[k][1] : 1 - KIDS[k][1])] as const); const t = w.reduce((a, b) => a + b[1], 0); return Object.fromEntries(w.map(([k, v]) => [k, v / t])) as Record<Kid, number>; }
/** Relapse in MOG-positive children by later titer (Waters 2020): persistent 9 of 24, turned negative 5 of 38, all 16 of 82. */
export const RELAPSE = { all: [16, 82], stays: [9, 24], clears: [5, 38] } as const;
export const share = (q: readonly [number, number]) => (q[1] > 0 ? q[0] / q[1] : 0);

/** Balo bands: is this distance from the center demyelinated? Front advances one band at a time; each new front leaves a protected ring. */
export function balo(x: number, t: number, demy = 8, keep = 6) { const unit = demy + keep; if (x > t || x < 0) return false; return x % unit < demy; }
export const baloRings = (t: number, demy = 8, keep = 6) => Math.max(0, Math.ceil(Math.max(0, t) / (demy + keep)));

/** Sodium: limits for a rise in 24 hours (US panel 2013 as tabulated in 2025; Europe 2014). */
export function sodium(start: number, rise: number, risk: boolean) {
  const very = start <= 105; const high = risk || very; const us = high ? 8 : 12; const goal: [number, number] = high ? [4, 6] : [4, 8]; const soft = high ? 8 : 10;
  return { high, limit: us, soft, goal, eu: 10, state: rise > us ? 'over' : rise > soft ? 'edge' : rise >= goal[0] ? 'ok' : 'low', end: start + rise } as { high: boolean; limit: number; soft: number; goal: [number, number]; eu: number; state: 'over' | 'edge' | 'ok' | 'low'; end: number };
}
/** Absolute numbers per 10,000 admissions with sodium under 130: 17.7% rise over 8, 0.05% osmotic demyelination. */
export const per10k = (pct: number) => Math.round(pct * 100);

// Leukodystrophies
export type Leuko = 'krabbe' | 'mld' | 'xald' | 'alexander' | 'canavan' | 'pmd' | 'vwm';
export interface LeukoDx { name: string; gene: string; cell: string; /** months of typical start */ ages: [number, number][]; head: 'big' | 'normal' | 'small'; where: 'back' | 'front' | 'around' | 'under' | 'all'; u: 'spared' | 'hit' | 'late'; slide: string; clue: string }
export const LEUKO: Record<Leuko, LeukoDx> = {
  krabbe: { name: 'Krabbe disease', gene: 'GALC', cell: 'oligodendrocyte and Schwann cell', ages: [[1, 12]], head: 'normal', where: 'around', u: 'late', slide: 'krabbe', clue: 'globoid cells: large, many nuclei, PAS positive, near vessels' },
  mld: { name: 'Metachromatic leukodystrophy', gene: 'ARSA', cell: 'oligodendrocyte and Schwann cell', ages: [[12, 30], [48, 190], [200, 400]], head: 'normal', where: 'around', u: 'spared', slide: 'mld', clue: 'macrophages with sulfatide that turns brown with acid cresyl violet' },
  xald: { name: 'X-linked adrenoleukodystrophy', gene: 'ABCD1', cell: 'myelin, adrenal cortex, axons', ages: [[36, 132]], head: 'normal', where: 'back', u: 'spared', slide: 'xald', clue: 'lymphocyte cuffs behind the edge, a scar in the center' },
  alexander: { name: 'Alexander disease', gene: 'GFAP', cell: 'astrocyte', ages: [[1, 24]], head: 'big', where: 'front', u: 'spared', slide: 'alexander', clue: 'Rosenthal fibers round vessels and under the surface' },
  canavan: { name: 'Canavan disease', gene: 'ASPA', cell: 'oligodendrocyte enzyme, swollen astrocytes', ages: [[2, 6]], head: 'big', where: 'under', u: 'hit', slide: 'canavan', clue: 'a sponge of holes at the edge of cortex and white matter' },
  pmd: { name: 'Pelizaeus-Merzbacher disease', gene: 'PLP1', cell: 'oligodendrocyte', ages: [[0, 12]], head: 'normal', where: 'all', u: 'hit', slide: '', clue: 'myelin never forms, except islands round vessels (tiger skin)' },
  vwm: { name: 'Vanishing white matter', gene: 'EIF2B1 to EIF2B5', cell: 'astrocyte', ages: [[24, 72]], head: 'normal', where: 'all', u: 'spared', slide: '', clue: 'cavities, few odd astrocytes, foamy oligodendrocytes' },
};
export const ASKED: Leuko[] = ['krabbe', 'mld', 'xald', 'alexander', 'canavan'];
export interface LeukoCase { dx: Leuko; months: number; sex: 'boy' | 'girl'; head: LeukoDx['head'] }
export function leukoCase(seed: number): LeukoCase { const R = rng(seed * 97 + 13); R(); const dx = ASKED[Math.floor(R() * ASKED.length) % ASKED.length]; const d = LEUKO[dx]; const band = d.ages[R() < 0.65 ? 0 : Math.min(d.ages.length - 1, 1)]; const months = Math.round(band[0] + R() * (band[1] - band[0])); return { dx, months, sex: dx === 'xald' || R() < 0.5 ? 'boy' : 'girl', head: d.head }; }
/** How many of the three bedside clues fit: age, head, place. */
export function leukoFit(dx: Leuko, q: { months: number; head: LeukoDx['head']; where: LeukoDx['where'] }) { const d = LEUKO[dx]; const age = d.ages.some(([a, b]) => q.months >= a && q.months <= b); return { age, head: d.head === q.head, where: d.where === q.where, n: +age + +(d.head === q.head) + +(d.where === q.where) }; }
export const ageText = (m: number) => (m < 24 ? `${m} ${m === 1 ? 'month' : 'months'}` : `${Math.floor(m / 12)} years`);

/** Enzyme line: what piles up when one step is blocked. */
export type Block = 'none' | 'ARSA' | 'GALC' | 'SAPB' | 'SAPA';
export function pathway(b: Block) { const noS = b === 'ARSA' || b === 'SAPB'; const noG = b === 'GALC' || b === 'SAPA'; return { sulfatide: noS ? 1 : 0.15, galcer: noG ? 0.6 : noS ? 0.08 : 0.15, psychosine: noG ? 1 : 0.03, ceramide: noG ? 0.25 : noS ? 0.5 : 0.7, dx: noS ? 'mld' : noG ? 'krabbe' : null } as { sulfatide: number; galcer: number; psychosine: number; ceramide: number; dx: 'mld' | 'krabbe' | null }; }

/** McDonald 2024 for a typical attack, as summarized by Samara 2025. */
export function mcd(q: { sites: number; time: boolean; csf: boolean; vein: boolean; rim: boolean }) { const n = Math.min(5, Math.max(0, q.sites)); const space = n >= 2; const met = n >= 4 || (space && (q.time || q.csf || q.vein)) || (n === 1 && (q.time || q.csf) && (q.vein || q.rim)); return { space, met, why: n >= 4 ? 'sites' : met && n === 1 ? 'one' : met ? 'two' : n === 0 ? 'none' : space ? 'proof' : 'single' } as { space: boolean; met: boolean; why: 'sites' | 'one' | 'two' | 'none' | 'proof' | 'single' }; }

/** How much of each stain is left, 0 to 1.3, by attack and step 0 (healthy) to 4 (late). Teaching model of the order of loss. */
export type Attack = 'aqp4' | 'mog' | 'ms';
export const MARKS = ['AQP4', 'GFAP', 'MOG', 'MBP', 'Axons', 'Complement'] as const;
const LOSS: Record<Attack, Record<(typeof MARKS)[number], number[]>> = {
  aqp4: { AQP4: [1, 0.5, 0.1, 0, 0], GFAP: [1, 0.9, 0.35, 0.05, 0.05], MOG: [1, 1, 0.9, 0.4, 0.1], MBP: [1, 1, 0.9, 0.4, 0.1], Axons: [1, 1, 0.95, 0.7, 0.35], Complement: [0, 0.7, 1, 0.5, 0] },
  mog: { AQP4: [1, 1, 1, 1, 1], GFAP: [1, 1, 1.15, 1.25, 1.25], MOG: [1, 0.95, 0.6, 0.15, 0.1], MBP: [1, 0.95, 0.6, 0.15, 0.1], Axons: [1, 1, 0.95, 0.9, 0.85], Complement: [0, 0.5, 0.8, 0.5, 0] },
  ms: { AQP4: [1, 1.1, 1.25, 1.25, 1.1], GFAP: [1, 1.05, 1.2, 1.3, 1.3], MOG: [1, 0.9, 0.5, 0.1, 0], MBP: [1, 0.95, 0.6, 0.1, 0], Axons: [1, 1, 0.9, 0.8, 0.65], Complement: [0, 0.1, 0.25, 0.1, 0] },
};
export function target(a: Attack, step: number) { const i = Math.min(4, Math.max(0, Math.round(step))); return Object.fromEntries(MARKS.map((m) => [m, LOSS[a][m][i]])) as Record<(typeof MARKS)[number], number>; }

/** Myelin left in the core and in the U fibers as a leukodystrophy advances, t from 0 to 1. */
export function myelinLeft(u: 'spared' | 'hit' | 'late', t: number) { const k = Math.min(1, Math.max(0, t)); const fall = (a: number, b: number) => Math.min(1, Math.max(0, 1 - (k - a) / (b - a))); return u === 'hit' ? { core: fall(0.3, 0.95), u: fall(0, 0.45) } : { core: fall(0, 0.7), u: u === 'late' ? fall(0.65, 1) : Math.max(0.75, fall(0.7, 2)) }; }

export const TESTS: SelfTest[] = [
  ['stage: cells everywhere is active', STAGES.indexOf(stageOf({ myelin: 'gone', cells: 'all' })), 0, 0],
  ['stage: no cells, thin myelin is shadow', STAGES.indexOf(stageOf({ myelin: 'thin', cells: 'none' })), 3, 0],
  ['debris: day 5 keeps major proteins only', +debris(5).minor * 10 + +debris(5).major, 1, 0],
  ['debris: day 12 is post-demyelinating', +(phaseOf(debris(12).minor, debris(12).major) === 'post'), 1, 0],
  // 34.2 of (34.2 + 3 + 25.25 + 2.96 = 65.41)
  ['ADEM share among MOG-positive children', kidOdds(true).adem, 0.5229, 0.001],
  ['MS share among MOG-negative children', kidOdds(false).ms, 34.04 / 144.59, 0.001],
  ['relapse when the antibody stays', share(RELAPSE.stays), 0.375, 0.0001],
  ['sodium: 104 is high risk, limit 8', sodium(104, 9, false).limit, 8, 0],
  ['sodium: 118 plus 11, low risk, is at the edge', +(sodium(118, 11, false).state === 'edge'), 1, 0],
  ['0.05% is 5 in 10,000', per10k(0.05), 5, 0],
  ['balo: 20 from the center, front at 30', +balo(20, 30), 1, 0],
  ['balo: three rings when the front is at 30', baloRings(30), 3, 0],
  ['Canavan fits 4 months, big head, under the cortex', leukoFit('canavan', { months: 4, head: 'big', where: 'under' }).n, 3, 0],
  ['pathway: GALC block fills psychosine', pathway('GALC').psychosine, 1, 0],
  ['late plaques: counts add to under 1', LATE.early + LATE.inactive + LATE.smoldering + LATE.shadow, 414 / 440, 0.0001],
  ['McDonald: two sites alone do not suffice', +mcd({ sites: 2, time: false, csf: false, vein: false, rim: true }).met, 0, 0],
  ['McDonald: four sites need no proof of time', +mcd({ sites: 4, time: false, csf: false, vein: false, rim: false }).met, 1, 0],
  ['McDonald: one site, bands and a rim lesion', +mcd({ sites: 1, time: false, csf: true, vein: false, rim: true }).met, 1, 0],
  ['NMOSD: AQP4 falls before myelin', +(target('aqp4', 2).AQP4 < target('aqp4', 2).MBP), 1, 0],
  ['U fibers in Canavan disease are gone first', +(myelinLeft('hit', 0.45).u < myelinLeft('hit', 0.45).core), 1, 0],
];
