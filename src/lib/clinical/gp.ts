// Pediatric-type diffuse gliomas: the K27 switch, two-stain readings, type finder, kinase drugs, the MAPK board, published odds.
import { rng } from '@/lib/skin';
import type { SelfTest } from './types';

const clamp = (v: number, a: number, b: number) => (Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : a);
const pickOf = <T,>(R: () => number, a: readonly T[]): T => a[Math.min(a.length - 1, Math.floor(R() * a.length))];

/* ───────────── 1a. the switch ───────────── */
export type Mode = 'normal' | 'k27m' | 'ezhip' | 'g34';
export const TAILS = 14;
/** Chromatin model: PRC2 starts at two islands and adds one mark to each side per step. K27M or EZHIP stops the spread. Returns mutant and marked per nucleosome. */
export function chromatin(mode: Mode, step: number, share = 10, seed = 1): { mut: boolean; me3: boolean; island: boolean }[] {
  const s = Math.floor(clamp(step, 0, 20)); const R = rng(seed * 31 + 7); const n = mode === 'k27m' || mode === 'g34' ? Math.max(1, Math.round((clamp(share, 1, 50) / 100) * TAILS)) : 0;
  const order = Array.from({ length: TAILS }, (_, i) => [R(), i]).filter(([, i]) => i !== 3 && i !== 10).sort((a, b) => a[0] - b[0]).map(([, i]) => i); const mut = new Set(order.slice(0, n));
  const reach = mode === 'k27m' || mode === 'ezhip' ? 0 : s - 1;
  return Array.from({ length: TAILS }, (_, i) => { const d = Math.min(Math.abs(i - 3), Math.abs(i - 10)); const m = mut.has(i); return { mut: m, island: d === 0, me3: s > 0 && d <= reach && !(m && mode === 'k27m') }; });
}
export const marked = (mode: Mode, step: number, share = 10) => chromatin(mode, step, share).filter((t) => t.me3).length / TAILS;

/* ───────────── 1b. midline registry ───────────── */
/** DIPG registry, 1,008 patients: percent alive at 0 to 5 years. */
export const DIPG: [number, number][] = [[0, 100], [1, 42.3], [2, 9.6], [3, 4.3], [4, 3.2], [5, 2.2]];
export function along(points: [number, number][], t: number) { const x = clamp(t, points[0][0], points[points.length - 1][0]); for (let i = 1; i < points.length; i++) if (x <= points[i][0]) { const [a, p] = points[i - 1], [b, q] = points[i]; return p + ((q - p) * (x - a)) / (b - a); } return points[points.length - 1][1]; }
export type Sub = 'h33' | 'h31' | 'egfr' | 'ezhip' | 'co';
export interface MidCase { age: number; site: string; mri: string; genes: string; right: Sub; why: string }
const MID: Record<Sub, { site: string[]; mri: string[]; genes: string[]; age: [number, number]; why: string }> = {
  h33: { site: ['pons', 'pons', 'thalamus', 'spinal cord'], mri: ['Blurred borders, swells the region, little enhancement.', 'Infiltrating, with a small enhancing and necrotic part.'], genes: ['H3-3A K27M, TP53 mutation, PDGFRA amplification', 'H3-3A K27M, TP53 mutation, ATRX lost'], age: [6, 12], why: 'H3.3 K27M is the common one: 63% of pontine and 60% of other midline tumors. TP53 or PDGFRA changes keep it company. Median survival 11 months.' },
  h31: { site: ['pons'], mri: ['Blurred borders, fills the pons and wraps the basilar artery.'], genes: ['H3C2 K27M, ACVR1 G328E', 'H3C2 K27M, ACVR1 R206H, PIK3CA mutation'], age: [3, 6], why: 'H3.1 K27M sits almost only in the pons of a small child. 28 of 33 such tumors also carried ACVR1. Median survival 15 months.' },
  egfr: { site: ['both thalami'], mri: ['Both thalami are swollen and bright on T2, hardly any enhancement.'], genes: ['H3 wildtype, EGFR exon 20 insertion', 'H3 wildtype, EGFR A289V, EZHIP expressed'], age: [5, 14], why: 'Both thalami plus a small EGFR mutation: the EGFR type. Most have no H3 mutation, so the K27M stain is negative while H3K27me3 is lost.' },
  ezhip: { site: ['pons', 'thalamus'], mri: ['Blurred borders, little enhancement.'], genes: ['H3 wildtype, EGFR wildtype, EZHIP strongly expressed', 'H3 wildtype, EZHIP strongly expressed, TP53 mutation'], age: [4, 12], why: 'No histone mutation, yet H3K27me3 is gone, because the EZHIP protein does the same job. About 4 in 100 diffuse midline gliomas.' },
  co: { site: ['thalamus', 'thalamus', 'cerebellum'], mri: ['A solid part with calcium on CT.', 'Partly solid, calcified, slow growth over 2 years.'], genes: ['H3-3A K27M, BRAF V600E', 'H3-3A K27M, FGFR1 mutation'], age: [8, 30], why: 'K27M with BRAF V600E or FGFR1 makes its own methylation group: more often thalamic, calcified or partly solid, and median survival above 3 years.' },
};
export function midCase(seed: number): MidCase { const R = rng(seed * 97 + 11); const right = pickOf(R, ['h33', 'h33', 'h31', 'h31', 'egfr', 'ezhip', 'co'] as const); const m = MID[right]; return { age: Math.round(m.age[0] + R() * (m.age[1] - m.age[0])), site: pickOf(R, m.site), mri: pickOf(R, m.mri), genes: pickOf(R, m.genes), right, why: m.why }; }

/* ───────────── 1c. reading the pair ───────────── */
export type PairDx = 'dmg' | 'ezhip' | 'wild' | 'fail' | 'pfa' | 'mpnst';
/** Reads the two stains. control = do normal nuclei (vessels, neurons) keep H3K27me3? */
export function readPair(k27m: boolean, me3Tumor: boolean, control: boolean): 'repeat' | 'k27m' | 'conflict' | 'lost-only' | 'kept' {
  if (!control) return 'repeat'; if (k27m && !me3Tumor) return 'k27m'; if (k27m) return 'conflict'; if (!me3Tumor) return 'lost-only'; return 'kept';
}
export function pairCase(seed: number) { const R = rng(seed * 61 + 5); const dx = pickOf(R, ['dmg', 'dmg', 'ezhip', 'wild', 'fail', 'pfa', 'mpnst'] as const); const age = Math.round({ dmg: 5 + R() * 9, ezhip: 4 + R() * 10, wild: 6 + R() * 11, fail: 5 + R() * 40, pfa: 1 + R() * 4, mpnst: 16 + R() * 40 }[dx]); return { dx, age }; }

/* ───────────── 2a. the finder ───────────── */
export type Site = 'hemi' | 'mid' | 'pf';
export interface Found { age: number; site: Site; k27m: boolean; me3: boolean; g34: boolean; idh: boolean; fusion: string; olig2: boolean; atrx: boolean; p53: boolean; amp: '' | 'EGFR' | 'PDGFRA' | 'MYCN'; mmr: boolean; v600: boolean }
export type Type = 'dmg' | 'dhg' | 'astro' | 'infant' | 'wt' | 'gbm' | 'braf' | 'open';
/** Walks the gates in the order a neuropathologist uses. Returns the type and the number of the gate that decided (1 to 6). */
export function findType(f: Found): { type: Type; gate: number } {
  const age = clamp(f.age, 0, 90);
  if (f.site !== 'hemi' && (f.k27m || !f.me3)) return { type: 'dmg', gate: 1 };
  if (f.idh) return { type: 'astro', gate: 2 }; if (f.g34 && f.site === 'hemi') return { type: 'dhg', gate: 3 };
  if (f.fusion && age < 5) return { type: 'infant', gate: 4 }; if (f.v600) return { type: 'braf', gate: 5 };
  if (f.amp && age < 25) return { type: 'wt', gate: 6 }; if (age >= 40) return { type: 'gbm', gate: 6 }; return { type: 'open', gate: 6 };
}
export const BLANK: Found = { age: 12, site: 'hemi', k27m: false, me3: true, g34: false, idh: false, fusion: '', olig2: true, atrx: true, p53: false, amp: '', mmr: true, v600: false };
export function hggCase(seed: number): Found {
  const R = rng(seed * 43 + 9); const t = pickOf(R, ['dmg', 'dmg', 'dhg', 'dhg', 'infant', 'infant', 'wt', 'wt', 'astro', 'braf'] as const); const b = { ...BLANK };
  if (t === 'dmg') { const e = R() < 0.25; return { ...b, age: Math.round(4 + R() * 12), site: 'mid', k27m: !e, me3: false, p53: R() < 0.6, atrx: R() > 0.15 }; }
  if (t === 'dhg') return { ...b, age: Math.round(12 + R() * 16), g34: true, olig2: false, atrx: R() < 0.1, p53: R() < 0.9, amp: R() < 0.3 ? 'PDGFRA' : '' };
  if (t === 'infant') return { ...b, age: Math.round(R() * 10) / 10, fusion: pickOf(R, ['ALK', 'ALK', 'ALK', 'NTRK', 'NTRK', 'ROS1', 'MET']) };
  if (t === 'wt') { const amp = pickOf(R, ['EGFR', 'PDGFRA', 'PDGFRA', 'MYCN'] as const); return { ...b, age: Math.round(5 + R() * 15), amp, mmr: !(amp === 'PDGFRA' && R() < 0.6), p53: amp !== 'EGFR', site: amp === 'MYCN' && R() < 0.3 ? 'pf' : 'hemi' }; }
  if (t === 'astro') return { ...b, age: Math.round(14 + R() * 10), idh: true, atrx: R() < 0.1, p53: true };
  return { ...b, age: Math.round(8 + R() * 14), v600: true };
}

/* ───────────── 2b. kinase fusions and drugs ───────────── */
export type Kin = 'ALK' | 'ROS1' | 'NTRK' | 'MET';
export type Drug = 'larotrectinib' | 'entrectinib' | 'repotrectinib' | 'lorlatinib' | 'crizotinib';
export const HITS: Record<Drug, Kin[]> = { larotrectinib: ['NTRK'], entrectinib: ['NTRK', 'ROS1', 'ALK'], repotrectinib: ['NTRK', 'ROS1'], lorlatinib: ['ALK', 'ROS1'], crizotinib: ['ALK', 'ROS1', 'MET'] };
/** FDA label for a brain tumor with this fusion by age in months: only the NTRK "any solid tumor" labels apply. */
export function labeled(d: Drug, k: Kin, months: number): boolean { const m = clamp(months, 0, 1200); return k === 'NTRK' && (d === 'larotrectinib' || (d === 'entrectinib' && m > 1) || (d === 'repotrectinib' && m >= 144)); }
/** Signal that is left, 0 to 1. A gatekeeper or solvent-front change shields NTRK from first-generation drugs. */
export const signalLeft = (k: Kin, d: Drug | '', resistant = false) => (!d || !HITS[d].includes(k) ? 1 : resistant && k === 'NTRK' && d !== 'repotrectinib' ? 0.85 : 0.1);

/* ───────────── 2c. small blue cell trap ───────────── */
export type Blue = 'g34' | 'foxr2' | 'etmr' | 'atrt' | 'mycn';
export const BLUE: Record<Blue, { l: string; marks: Record<string, number>; why: string }> = {
  g34: { l: 'Diffuse hemispheric glioma, H3 G34-mutant', marks: { olig2: 0, atrx: 0, p53: 1, g34: 1, ini1: 1, lin28a: 0 }, why: 'OLIG2 negative, ATRX lost, p53 strong in a teenager or young adult: test H3-3A codon 34. The antibody settles most, sequencing settles all.' },
  foxr2: { l: 'CNS neuroblastoma, FOXR2-activated', marks: { olig2: 1, atrx: 1, p53: 0, g34: 0, ini1: 1, lin28a: 0 }, why: 'OLIG2 and synaptophysin together, GFAP negative, ATRX kept: look for FOXR2.' },
  etmr: { l: 'ETMR', marks: { olig2: 0, atrx: 1, p53: 0, g34: 0, ini1: 1, lin28a: 1 }, why: 'LIN28A strong and diffuse in a child under 4: confirm the C19MC change.' },
  atrt: { l: 'Atypical teratoid/rhabdoid tumor', marks: { olig2: 0, atrx: 1, p53: 0, g34: 0, ini1: 0, lin28a: 0 }, why: 'INI1 is lost in the tumor and kept in vessels. That names it.' },
  mycn: { l: 'High-grade glioma, H3- and IDH-wildtype, MYCN type', marks: { olig2: 0, atrx: 1, p53: 1, g34: 0, ini1: 1, lin28a: 0 }, why: 'p53 strong but ATRX kept and no H3 change: look for MYCN or ID2 amplification and send methylation. Ask about Li-Fraumeni syndrome.' },
};
export function blueCase(seed: number) { const R = rng(seed * 71 + 3); const dx = pickOf(R, ['g34', 'g34', 'g34', 'foxr2', 'etmr', 'atrt', 'mycn'] as const); const blind = dx === 'g34' && R() < 2 / 9; const age = { g34: 13 + R() * 14, foxr2: 2 + R() * 8, etmr: 1 + R() * 2.5, atrt: 0.6 + R() * 2, mycn: 5 + R() * 9 }[dx]; return { dx, blind, age: age < 3 ? Math.round(age * 10) / 10 : Math.round(age) }; }

/* ───────────── 3a. the MAPK board ───────────── */
export type Lesion = 'none' | 'fgfr' | 'ntrk' | 'nf1' | 'fusion' | 'v600e' | 'myb';
export type Block = 'none' | 'dab' | 'dt' | 'tovo' | 'mek' | 'trk';
/** Teaching model of ERK output. 1 = normal cell, 5 = untreated tumor. dose 0 to 1. */
export function erk(l: Lesion, d: Block, dose: number): number {
  const q = clamp(dose, 0, 1); const h = q / (q + 0.15); const base = l === 'none' || l === 'myb' ? 1 : 5; const monomer = l === 'v600e';
  let v = base; if (d === 'dab' || d === 'dt') v = monomer ? base * (1 - 0.95 * h) : base * (1 + 2.4 * q * Math.exp(1 - q * 2.2) * 0.45);
  if (d === 'tovo') v = l === 'nf1' ? base * (1 + 0.5 * q) : monomer || l === 'fusion' ? base * (1 - 0.95 * h) : base * (1 - 0.35 * h); if (d === 'mek' || d === 'dt') v *= 1 - 0.93 * h; if (d === 'trk' && l === 'ntrk') v = base * (1 - 0.95 * h); return Math.max(0.05, v);
}

/* ───────────── 3b. bland cells round vessels ───────────── */
export type Angio = 'ag' | 'ep' | 'astro';
export function angioCase(seed: number) { const R = rng(seed * 53 + 2); const dx = pickOf(R, ['ag', 'ag', 'ep', 'ep', 'astro'] as const); return { dx, age: Math.round({ ag: 6 + R() * 16, ep: 3 + R() * 20, astro: 19 + R() * 22 }[dx]), years: Math.round(1 + R() * 9) }; }

/* ───────────── 3c. Ryall odds ───────────── */
export type Risk = 'low' | 'mid' | 'high' | 'k27m' | 'v600del';
/** percent without progression and percent alive, by year (10 and 20) */
export const RYALL: Record<Risk, { pfs: [number, number | null]; os: [number, number | null] }> = { low: { pfs: [67, 58], os: [98, 96] }, mid: { pfs: [35, 27], os: [90, 81] }, high: { pfs: [0, null], os: [41, null] }, k27m: { pfs: [0, null], os: [35, null] }, v600del: { pfs: [0, null], os: [60, null] } };
export function crowd(r: Risk, late: boolean) { const i = late && RYALL[r].os[1] !== null ? 1 : 0; const os = RYALL[r].os[i] as number, pfs = RYALL[r].pfs[i] as number; return { stable: pfs, grew: Math.max(0, os - pfs), died: 100 - os, year: i ? 20 : 10 }; }

export const TESTS: SelfTest[] = [
  ['normal chromatin is fully marked after 6 steps', marked('normal', 6), 1, 0.001],
  ['K27M: only the 2 islands of 14 keep the mark', marked('k27m', 9), 2 / 14, 0.001],
  ['EZHIP does the same without a mutation', chromatin('ezhip', 9).filter((t) => t.mut).length + marked('ezhip', 9), 2 / 14, 0.001],
  ['G34 leaves the mark alone', marked('g34', 8), 1, 0.001],
  ['registry, 18 months: halfway between 42.3 and 9.6', along(DIPG, 1.5), 25.95, 0.01],
  ['lost everywhere, control lost: repeat', readPair(false, false, false) === 'repeat' ? 1 : 0, 1, 0],
  ['midline with lost me3 and no K27M is gate 1', findType({ ...BLANK, site: 'mid', me3: false }).gate, 1, 0],
  ['PDGFRA at 30 is not enough', findType({ ...BLANK, age: 30, amp: 'PDGFRA' }).type === 'open' ? 1 : 0, 1, 0],
  ['entrectinib at 1 month is off label', labeled('entrectinib', 'NTRK', 1) ? 1 : 0, 0, 0],
  ['dabrafenib raises ERK in a fusion tumor', erk('fusion', 'dab', 0.4) > 5 ? 1 : 0, 1, 0],
  ['dabrafenib, V600E, dose 0.45: 5 x (1 - 0.95 x 0.75)', erk('v600e', 'dab', 0.45), 1.4375, 0.001],
  ['low risk at 20 years: 38 alive after growth', crowd('low', true).grew, 38, 0],
];
