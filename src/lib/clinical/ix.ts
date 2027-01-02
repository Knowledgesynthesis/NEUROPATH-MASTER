import { rng } from '@/lib/skin';
import type { SelfTest } from './types';

// Infection: the clock of an abscess wall, the shapes of molds, test arithmetic, and the prion tables. No React here.

const lim = (v: number, a: number, b: number) => (Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : a);
const ramp = (d: number, a: number, b: number) => lim((d - a) / (b - a), 0, 1);

/* abscess */
export type Germ = 'strep' | 'staph';
/** Last day of each stage but the final one. Strep-type: Britt 1981. Staph: Enzmann 1986. */
export const STAGE_ENDS: Record<Germ, [number, number, number]> = { strep: [3, 9, 13], staph: [5, 11, 18] };
export const STAGE_NAMES = ['Early cerebritis', 'Late cerebritis', 'Early capsule', 'Late capsule'] as const;
export const stageOf = (day: number, germ: Germ = 'strep') => { const e = STAGE_ENDS[germ]; return day <= e[0] ? 0 : day <= e[1] ? 1 : day <= e[2] ? 2 : 3; };
/** Turns a day with a slow germ into the day of the reference model at the same point of the same stage. */
export function modelDay(day: number, germ: Germ) {
  if (germ === 'strep') return day; const from = [0, ...STAGE_ENDS.staph], to = [0, ...STAGE_ENDS.strep]; const s = stageOf(day, germ);
  return s === 3 ? to[3] + (day - from[3]) : to[s] + ((day - from[s]) / (from[s + 1] - from[s])) * (to[s + 1] - to[s]);
}
export interface Wall { necrosis: number; pmn: number; mac: number; fibro: number; /** micrometers of dense collagen */ collagen: number; retic: number; vessels: number; glia: number; edema: number }
/** What the wall holds on a given day. Shares 0 to 1; timing from the histology papers, amounts are a teaching model. */
export function wallOf(day: number, thin = false, germ: Germ = 'strep'): Wall {
  const d = modelDay(lim(day, 1, 40), germ); const k = thin ? 0.42 : 1;
  return { necrosis: ramp(d, 1, 8), pmn: 1 - 0.6 * ramp(d, 8, 22), mac: ramp(d, 3, 12), fibro: ramp(d, 4, 12), collagen: k * (26 * ramp(d, 9, 13) + 112 * ramp(d, 13, 28)), retic: ramp(d, 4, 10), vessels: ramp(d, 3, 11), glia: ramp(d, 6, 20), edema: 1 - 0.65 * ramp(d, 9, 24) };
}

/* molds */
export type Mold = 'asp' | 'muc' | 'cand' | 'crypto';
export interface Hypha { p: [number, number][]; w: number[]; septa: [number, number, number, number][] }
export interface Growth { kind: Mold; hyphae: Hypha[]; yeast: { x: number; y: number; r: number; bud?: number; capsule?: number }[]; /** measured on the drawing */ width: number; angle: number; septaPer100: number }
/** Draws fungal elements in a w by h micrometer field from a seed. */
export function growth(kind: Mold, seed: number, w = 180, h = 135): Growth {
  const R = rng(seed * 31 + kind.charCodeAt(0)); const hyphae: Hypha[] = []; const yeast: Growth['yeast'] = []; const angles: number[] = [];
  const walk = (x: number, y: number, a: number, len: number, base: number, level: number) => {
    const step = 7; const p: [number, number][] = [[x, y]]; const ws: number[] = []; const septa: Hypha['septa'] = []; const turn = kind === 'muc' ? 0.34 : 0.1; let next = 12 + R() * 10, br = 22 + R() * 22;
    for (let d = step; d <= len; d += step) {
      a += (R() - 0.5) * 2 * turn; x += Math.cos(a) * step; y += Math.sin(a) * step; p.push([x, y]); const q = kind === 'muc' ? base * (0.7 + R() * 0.65) : kind === 'cand' ? base * (0.75 + 0.35 * Math.abs(Math.sin(d / 9))) : base * (0.95 + R() * 0.1); ws.push(q);
      if (d > next && kind !== 'cand') { if (kind === 'asp' || R() < 0.1) septa.push([x, y, a, q]); next = d + (kind === 'asp' ? 14 + R() * 10 : 40 + R() * 30); }
      if (kind === 'cand' && d > next) { septa.push([x, y, a, q]); next = d + 9 + R() * 5; if (R() < 0.5) yeast.push({ x: x - Math.sin(a) * (q * 0.5 + 1.8), y: y + Math.cos(a) * (q * 0.5 + 1.8), r: 1.6 + R() * 0.8 }); }
      if (d > br && level < 2) { const s = R() < 0.5 ? 1 : -1; const t = kind === 'muc' ? 74 + R() * 24 : kind === 'asp' ? 34 + R() * 15 : 28 + R() * 30; angles.push(t); walk(x, y, a + (s * t * Math.PI) / 180, len * (0.35 + R() * 0.25), base * (kind === 'muc' ? 0.75 + R() * 0.3 : 1), level + 1); br = d + 30 + R() * 30; }
    }
    hyphae.push({ p, w: ws, septa });
  };
  if (kind === 'asp') { const a0 = R() * 6.28; for (let i = 0; i < 4; i++) walk(w * (0.5 - 0.36 * Math.cos(a0)) + (R() - 0.5) * w * 0.5, h * (0.5 - 0.36 * Math.sin(a0)) + (R() - 0.5) * h * 0.6, a0 + (R() - 0.5) * 0.5, w * 0.72, 3.2 + R() * 1.6, 0); }
  else if (kind === 'muc') for (let i = 0; i < 3; i++) walk(w * (0.12 + R() * 0.5), h * (0.12 + R() * 0.76), R() * 1.2 - 0.6, w * 0.6, 8 + R() * 4.5, 0);
  else if (kind === 'cand') { for (let i = 0; i < 4; i++) walk(w * (0.25 + R() * 0.4), h * (0.25 + R() * 0.5), R() * 6.28, w * 0.34, 2.6 + R() * 0.9, 1); for (let i = 0; i < 26; i++) yeast.push({ x: w * (0.5 + (R() - 0.5) * 0.75 * Math.sqrt(R())), y: h * (0.5 + (R() - 0.5) * 0.8 * Math.sqrt(R())), r: 1.5 + R(), ...(R() < 0.4 ? { bud: R() * 6.28 } : {}) }); }
  else for (let i = 0, t = 0; i < 15 && t < 260; t++) { const r = 2 + R() * 3, c = r * (1.9 + R() * 0.7); const x = c + R() * (w - 2 * c), y = c + R() * (h - 2 * c); if (yeast.some((o) => Math.hypot(o.x - x, o.y - y) < (o.capsule ?? o.r) + c)) continue; yeast.push({ x, y, r, capsule: c, ...(R() < 0.35 ? { bud: R() * 6.28 } : {}) }); i++; }
  const all = hyphae.flatMap((v) => v.w); const long = hyphae.reduce((s, v) => s + (v.p.length - 1) * 7, 0);
  return { kind, hyphae, yeast, width: all.length ? all.reduce((s, v) => s + v, 0) / all.length : 0, angle: angles.length ? angles.reduce((s, v) => s + v, 0) / angles.length : 0, septaPer100: long ? (hyphae.reduce((s, v) => s + v.septa.length, 0) / long) * 100 : 0 };
}
/** Reads three measurements the way a report does. Overlap zones return "unsure". */
export function readMold(width: number, septaPer100: number, angle: number): 'asp' | 'muc' | 'unsure' {
  const v = (width >= 6 ? 1 : width <= 5 ? -1 : 0) + (septaPer100 < 1.5 ? 1 : septaPer100 > 3 ? -1 : 0) + (angle >= 70 ? 1 : angle <= 55 ? -1 : 0);
  return v >= 2 ? 'muc' : v <= -2 ? 'asp' : 'unsure';
}

/* tests */
/** Chance of disease after a test. */
export function post(pre: number, sens: number, spec: number, positive: boolean) { const p = lim(pre, 0.0001, 0.9999); const a = positive ? sens : 1 - sens, b = positive ? 1 - spec : spec; const t = a * p + b * (1 - p); return t > 0 ? (a * p) / t : 0; }
/** PML on natalizumab, cases per 1,000 people, US label table 1 (2023). "<1" is returned as 1 with low = true. */
export function pmlRisk(antibody: boolean, prior: boolean, month: number): { per1000: number; low: boolean } {
  if (!antibody) return { per1000: 0.1, low: false }; const i = month <= 24 ? 0 : month <= 48 ? 1 : month <= 72 ? 2 : 3; const t = prior ? [1, 6, 7, 6] : [1, 2, 4, 2]; return { per1000: t[i], low: !prior && i === 0 };
}

/* prions */
export type Codon = 'MM' | 'MV' | 'VV';
export type TypeId = 'MM1' | 'VV2' | 'MV2K' | 'MM2C' | 'MM2T' | 'VV1';
export interface PrionType { id: TypeId; share: string; age: number; months: number; quic: [number, number] | null; tissue: string; holes: string; prp: string; where: string; exclude: string }
export const TYPES: PrionType[] = [
  { id: 'MM1', share: '65%', age: 68, months: 5, quic: [40, 43], tissue: 'cjd', holes: 'Small, 2 to 5 micrometers, even', prp: 'Synaptic: a fine brown dust', where: 'Cortex (occipital most), striatum, thalamus, cerebellum', exclude: 'Any plaque, or clusters of large holes' },
  { id: 'VV2', share: '20%', age: 64, months: 6.5, quic: [33, 33], tissue: 'ix-vv2', holes: 'Small and medium, deep cortical layers', prp: 'Plaque-like clumps and rings round neurons', where: 'Cerebellum and deep gray first', exclude: 'True kuru or florid plaques' },
  { id: 'MV2K', share: '10%', age: 65, months: 17, quic: [24, 26], tissue: 'kuru-plaque', holes: 'As VV2, milder in cortex', prp: 'Kuru plaques in the granular layer', where: 'Cerebellum and deep gray', exclude: 'No kuru plaque in the cerebellum' },
  { id: 'MM2C', share: 'under 5%', age: 64, months: 16, quic: [6, 9], tissue: 'ix-mm2c', holes: 'Large, 15 to 20 micrometers, in grape-like clusters', prp: 'Coarse, along the rims of the holes', where: 'Cortex, cerebellum spared', exclude: 'Plaques, or synaptic stain in the molecular layer' },
  { id: 'MM2T', share: 'under 5%', age: 52, months: 16, quic: [3, 4], tissue: 'ix-mm2t', holes: 'None or few where the damage is worst', prp: 'Weak or negative', where: 'Thalamus and inferior olive: neurons gone, scar left', exclude: 'Sponge in the cerebellum, plaques' },
  { id: 'VV1', share: '1%', age: 44, months: 21, quic: null, tissue: 'ix-vv1', holes: 'Medium, with ballooned neurons', prp: 'Faint synaptic', where: 'Cortex and striatum, cerebellum mild', exclude: 'Large clusters, coarse stain, plaques' },
];
/** Codon 129 with the protein type gives the candidates; type 2 in MM needs the slide to split cortex from thalamus. */
export function prionType(codon: Codon, protein: 1 | 2): TypeId[] { if (protein === 1) return codon === 'VV' ? ['VV1'] : ['MM1']; return codon === 'VV' ? ['VV2'] : codon === 'MV' ? ['MV2K', 'MM2C'] : ['MM2C', 'MM2T']; }

export type Sample = 'mm1' | 'mm2c' | 'vpspr' | 'control' | 'single';
/** Mean lag in hours with the second generation test (Franceschini 2017). */
export const LAG: Record<Sample, number> = { mm1: 8.9, mm2c: 13.3, vpspr: 25, control: 999, single: 999 };
export const BASE = 30, SD = 2;
/** threshold = mean of the negatives + 10 SD */
export const threshold = (mean = BASE, sd = SD) => mean + 10 * sd;
export interface Well { lag: number; top: number; slope: number }
export function wells(sample: Sample, seed: number): Well[] { const R = rng(seed * 17 + sample.length * 5 + sample.charCodeAt(0)); return Array.from({ length: 4 }, (_, i) => { const on = sample === 'control' ? false : sample === 'single' ? i === seed % 4 : sample === 'mm1' ? true : R() < 0.85 || i < 2; const base = sample === 'single' ? 34 + R() * 14 : LAG[sample]; return { lag: on ? base * (0.82 + R() * 0.4) : 999, top: 150 + R() * 90, slope: 1.1 + R() * 0.8 }; }); }
/** Glow of one well at hour t. */
export const glow = (w: Well, t: number) => { const noise = Math.sin(t * 2.1 + w.top) * 1.2; return w.lag > 100 ? BASE + noise : BASE + noise + w.top / (1 + Math.exp(-lim((t - w.lag - 4 / w.slope) * w.slope, -40, 40))); };
export const passed = (ws: Well[], t: number) => ws.filter((w) => { for (let h = 0; h <= t; h += 0.75) if (glow(w, h) > threshold()) return true; return false; }).length;
/** At least two of four wells. */
export const quicPositive = (n: number) => n >= 2;

/* exudate */
export type Exudate = 'pus' | 'lymph' | 'gran' | 'fungus' | 'tumor';
export const EXUDATES: Exudate[] = ['pus', 'lymph', 'gran', 'fungus', 'tumor'];
/** An endless but fair order: every group once per round of five. */
export function pick<T>(list: readonly T[], seed: number, salt = 1): T { const n = list.length; const round = Math.floor((seed - 1) / n); const R = rng(round * 97 + salt * 13 + 5); const o = [...list]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o[(((seed - 1) % n) + n) % n]; }

export const TESTS: SelfTest[] = [
  ['ix stage day 3', stageOf(3), 0, 0], ['ix stage day 4', stageOf(4), 1, 0], ['ix stage day 13', stageOf(13), 2, 0], ['ix stage day 14', stageOf(14), 3, 0], ['ix staph day 14 is still early capsule', stageOf(14, 'staph'), 2, 0],
  ['ix no dense collagen in cerebritis', wallOf(8).collagen, 0, 0], ['ix staph day 5 maps to day 3', modelDay(5, 'staph'), 3, 1e-9],
  ['ix EBV PCR at 10% before: 0.097/0.115', post(0.1, 0.97, 0.98, true), 0.8435, 0.0005], ['ix negative EBV PCR at 50%', post(0.5, 0.97, 0.98, false), 0.0297, 0.0005],
  ['ix natalizumab month 60 with earlier drug', pmlRisk(true, true, 60).per1000, 7, 0], ['ix threshold 30 + 10 x 2', threshold(), 50, 0], ['ix one well is not enough', quicPositive(passed(wells('single', 3), 60)) ? 1 : 0, 0, 0], ['ix four wells of MM1', passed(wells('mm1', 2), 60), 4, 0], ['ix controls stay flat', passed(wells('control', 4), 60), 0, 0],
  ['ix aspergillus read', readMold(4, 5, 42) === 'asp' ? 1 : 0, 1, 0], ['ix mucor read', readMold(10, 0.5, 88) === 'muc' ? 1 : 0, 1, 0], ['ix pooled RT-QuIC wells 106 of 115', (100 * TYPES.reduce((s, t) => s + (t.quic?.[0] ?? 0), 0)) / TYPES.reduce((s, t) => s + (t.quic?.[1] ?? 0), 0), 92.17, 0.01],
];
