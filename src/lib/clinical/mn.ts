import { rng } from '@/lib/skin';
import type { SelfTest } from './types';

/** One glass of the microscope is 720 by 540 micrometers. Four of them make the 1.6 mm2 that grading asks for. */
export const GLASS = 0.72 * 0.54;
export const AREA4 = GLASS * 4;
export const perMm2 = (n: number, mm2: number) => (mm2 > 0 ? n / mm2 : 0);
/** how many fields of a given microscope make 1.6 mm2 (field number over objective = field width in mm) */
export const fieldsFor = (fieldNumber: number, objective = 40, mm2 = 1.6) => { const d = fieldNumber / objective; return mm2 / (Math.PI * (d / 2) ** 2); };

/* ── meningioma grade ── */
export type Sub = 'plain' | 'chordoid' | 'clear' | 'rhabdoid' | 'papillary';
export interface GradeIn { mitoses: number; mm2: number; invasion: boolean; sheet: boolean; small: boolean; nucleoli: boolean; necrosis: boolean; crowded: boolean; anaplastic: boolean; sub: Sub; tested: boolean; tert: boolean; cdkn: boolean; p1: boolean; q22: boolean; nf2: boolean }
export const BLANK: GradeIn = { mitoses: 1, mm2: AREA4, invasion: false, sheet: false, small: false, nucleoli: false, necrosis: false, crowded: false, anaplastic: false, sub: 'plain', tested: true, tert: false, cdkn: false, p1: false, q22: false, nf2: false };
export const minors = (g: GradeIn) => [g.crowded, g.small, g.nucleoli, g.sheet, g.necrosis].filter(Boolean).length;
export interface GradeOut { grade: 1 | 2 | 3 | 0; why: string[] }
/** WHO 2021 (grade 0 = not given) */
export function who21(g: GradeIn): GradeOut {
  const d = perMm2(g.mitoses, g.mm2); const n = minors(g); const three: string[] = [], two: string[] = [];
  if (d >= 12.5) three.push(`${g.mitoses} mitoses = ${d.toFixed(1)} per mm², at or over 12.5`); if (g.anaplastic) three.push('frankly malignant look (like carcinoma, sarcoma or melanoma)');
  if (g.tested && g.tert) three.push('TERT promoter mutation'); if (g.tested && g.cdkn) three.push('CDKN2A/B homozygous deletion'); if (three.length) return { grade: 3, why: three };
  if (d >= 2.5) two.push(`${g.mitoses} mitoses = ${d.toFixed(1)} per mm², at or over 2.5`); if (g.invasion) two.push('brain invasion'); if (n >= 3) two.push(`${n} of the 5 minor features`); if (g.sub === 'chordoid') two.push('chordoid pattern'); if (g.sub === 'clear') two.push('clear cell pattern');
  return two.length ? { grade: 2, why: two } : { grade: 1, why: ['no grade 2 or 3 rule fired'] };
}
/** WHO 2021 as refined by cIMPACT-NOW update 8 */
export function cimpact8(g: GradeIn): GradeOut {
  const w = who21(g); if (w.grade === 3) return w; const del = g.tested && g.p1 && (g.q22 || g.nf2); const only = w.grade === 2 && g.invasion && w.why.length === 1;
  if (only) { if (!g.tested) return { grade: 0, why: ['brain invasion is the only finding and no molecular data: report "meningioma, NOS" without a grade'] }; if (g.p1) return { grade: 2, why: ['brain invasion plus 1p deletion'] }; return { grade: 1, why: ['brain invasion alone, and no high-risk molecular marker'] }; }
  if (del) return { grade: 2, why: [...(w.grade === 2 ? w.why : []), `1p deletion with ${g.q22 ? '22q loss' : 'an NF2 variant'}`] }; return w;
}
/** when a molecular test is worth asking for */
export function askTest(g: GradeIn): string[] { const d = perMm2(g.mitoses, g.mm2); const r: string[] = []; if (g.tested) return r; const w = who21(g); if (g.invasion && w.why.length === 1) r.push('brain invasion is the only reason for grade 2'); if (w.grade === 1 && (minors(g) === 2 || (d >= 1.9 && d < 2.5))) r.push('just under a line for grade 2'); if (g.sub !== 'plain') r.push(`${g.sub} pattern`); if (w.grade === 2 && !r.length) r.push('confirm grade 2, or find grade 3'); return r; }

/** a made-up patient; four glasses with known mitoses */
export interface GradeCase { seed: number; per: number[]; g: GradeIn; tag: string }
const KINDS: [string, Partial<GradeIn>, number][] = [
  ['quiet', { tested: false }, 1], ['mitoses only', { tested: false }, 6], ['three minors', { tested: false, sheet: true, small: true, nucleoli: true }, 2], ['two minors, 1p loss', { crowded: true, nucleoli: true, p1: true, q22: true }, 2], ['many mitoses', { tested: false, sheet: true, crowded: true, necrosis: true }, 22],
  ['bland, TERT', { tert: true }, 2], ['sheets and necrosis', { tested: false, sheet: true, necrosis: true, crowded: true }, 3], ['bland, 1p alone', { p1: true }, 1], ['atypical, CDKN2A/B', { sheet: true, small: true, nucleoli: true, crowded: true, cdkn: true, p1: true, q22: true }, 9], ['just short', { tested: false, crowded: true }, 3], ['bland, 1p and NF2', { p1: true, nf2: true }, 0],
];
export function gradeCase(seed: number): GradeCase {
  const R = rng(seed * 131 + 17); const [tag, over, base] = KINDS[(seed * 7 + 2) % KINDS.length]; const n = Math.max(0, base + (base > 4 ? Math.round((R() - 0.5) * 4) : 0)); const total = base === 22 ? Math.max(21, n) : base === 6 ? Math.max(5, n) : n; const per = [0, 0, 0, 0]; for (let i = 0; i < total; i++) per[Math.floor(R() * 4)]++;
  return { seed, per, tag, g: { ...BLANK, ...over, mitoses: total } };
}

/* ── outcome curves ── */
/** share still free of tumor at year t when half are free at the median */
export const freeByMedian = (t: number, median: number) => (median > 0 ? 0.5 ** (Math.max(0, t) / median) : 0);
/** a constant-risk curve drawn through one published point (share s at year t0) */
export const freeThrough = (t: number, t0: number, s: number) => (t0 > 0 ? Math.min(1, Math.max(0.0001, s)) ** (Math.max(0, t) / t0) : 1);

/* ── solitary fibrous tumor and melanocytic tumors ── */
export const sftGrade = (per10: number, necrosis: boolean): 1 | 2 | 3 => (per10 < 5 ? 1 : necrosis ? 3 : 2);
export const melGrade = (mm2: number, invades: boolean): 0 | 1 | 2 => (mm2 > 1.5 ? 2 : invades || mm2 >= 0.5 ? 1 : 0);

/* ── what a stain panel says ── */
export const LINEUP = ['mening', 'sft', 'schw', 'hb', 'rcc', 'met', 'chordoma', 'chond', 'mela'] as const;
export type Who = (typeof LINEUP)[number];
export const WHO_NAME: Record<Who, string> = { mening: 'Meningioma', sft: 'Solitary fibrous tumor', schw: 'Schwannoma', hb: 'Hemangioblastoma', rcc: 'Kidney cancer metastasis', met: 'Breast cancer metastasis', chordoma: 'Chordoma', chond: 'Chondrosarcoma', mela: 'Melanocytoma' };
export const PANEL = ['sstr2', 'stat6', 'sox10', 'inhibin', 'pax8', 'ck', 'brachy', 's100', 'hmb45'] as const;
/** teaching values: how often each tumor is called positive. Anchored where a cohort gave a number; 0.03 and 0.97 stand for never and always. */
export const SHARE: Record<Who, number[]> = {
  mening: [0.95, 0.03, 0.03, 0.03, 0.03, 0.06, 0.03, 0.33, 0.03], sft: [0.05, 0.97, 0.03, 0.03, 0.03, 0.03, 0.03, 0.05, 0.03], schw: [0.1, 0.03, 0.94, 0.03, 0.03, 0.03, 0.03, 0.97, 0.03],
  hb: [0.05, 0.03, 0.03, 0.97, 0.39, 0.03, 0.03, 0.85, 0.03], rcc: [0.05, 0.03, 0.03, 0.03, 0.95, 0.95, 0.03, 0.05, 0.03], met: [0.1, 0.03, 0.03, 0.03, 0.03, 0.97, 0.03, 0.1, 0.03],
  chordoma: [0.05, 0.03, 0.03, 0.03, 0.03, 0.97, 0.9, 0.85, 0.03], chond: [0.03, 0.03, 0.1, 0.03, 0.03, 0.03, 0.03, 0.96, 0.03], mela: [0.03, 0.03, 0.97, 0.03, 0.03, 0.03, 0.03, 0.9, 0.9],
};
/** share of belief left for each tumor after the stains seen so far, all nine equal at the start */
export function weigh(seen: [(typeof PANEL)[number], boolean][]): Record<Who, number> { const raw = LINEUP.map((w) => seen.reduce((p, [s, on]) => { const q = SHARE[w][PANEL.indexOf(s)]; return p * (on ? q : 1 - q); }, 1)); const sum = raw.reduce((a, b) => a + b, 0) || 1; return Object.fromEntries(LINEUP.map((w, i) => [w, raw[i] / sum])) as Record<Who, number>; }
/** whether this tumor shows the stain in this patient */
export const shows = (w: Who, s: (typeof PANEL)[number], seed: number) => { const q = SHARE[w][PANEL.indexOf(s)]; return q > 0.8 ? true : q < 0.2 ? false : rng(seed * 31 + PANEL.indexOf(s) * 7)() < q; };

const G = (o: Partial<GradeIn>): GradeIn => ({ ...BLANK, ...o });
export const TESTS: SelfTest[] = [
  ['mn four glasses are 1.56 mm2', AREA4, 1.5552, 1e-6],
  ['mn 4 mitoses in 1.6 mm2 is 2.5', perMm2(4, 1.6), 2.5, 1e-9],
  ['mn 20 mitoses in 1.6 mm2 is 12.5', perMm2(20, 1.6), 12.5, 1e-9],
  ['mn 7 fields of 22 mm eyepiece', fieldsFor(22), 6.735, 0.01],
  ['mn 3 mitoses stay grade 1', who21(G({ mitoses: 3 })).grade, 1, 0],
  ['mn 4 mitoses give grade 2', who21(G({ mitoses: 4 })).grade, 2, 0],
  ['mn 20 mitoses give grade 3', who21(G({ mitoses: 20 })).grade, 3, 0],
  ['mn 19 mitoses stay grade 2', who21(G({ mitoses: 19 })).grade, 2, 0],
  ['mn TERT gives grade 3', who21(G({ tert: true })).grade, 3, 0],
  ['mn invasion untested has no grade', cimpact8(G({ invasion: true, tested: false })).grade, 0, 0],
  ['mn invasion, clean molecular, grade 1', cimpact8(G({ invasion: true })).grade, 1, 0],
  ['mn 1p alone stays grade 1', cimpact8(G({ p1: true })).grade, 1, 0],
  ['mn 1p and 22q grade 2', cimpact8(G({ p1: true, q22: true })).grade, 2, 0],
  ['mn rhabdoid alone grade 1', who21(G({ sub: 'rhabdoid' })).grade, 1, 0],
  ['mn half free at median', freeByMedian(4.48, 4.48), 0.5, 1e-9],
  ['mn curve through 10 years', freeThrough(5, 10, 0.64), 0.8, 1e-9],
  ['mn sft grades', sftGrade(4, true) * 100 + sftGrade(5, false) * 10 + sftGrade(5, true), 123, 0],
  ['mn stat6 points to sft', weigh([['stat6', true]]).sft, 0.97 / (0.97 + 8 * 0.03), 1e-9],
];
