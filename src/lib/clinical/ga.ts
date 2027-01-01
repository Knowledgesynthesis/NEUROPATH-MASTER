import { rng } from '@/lib/skin';
import type { Seg } from '@/lib/cnv';
import type { SelfTest } from './types';

// Rules, counts and generators for the adult-type diffuse gliomas.
/** One glass is 0.72 by 0.54 mm. */
export const GLASS = 0.72 * 0.54; export const FIELDS = 6; export const AREA = GLASS * FIELDS;
const pick = <T,>(R: () => number, a: readonly T[]): T => a[Math.min(a.length - 1, Math.floor(R() * a.length))];
/** Spread n things over k fields, unevenly, always the same for a seed. */
export function spread(n: number, seed: number, k = FIELDS) { const R = rng(seed * 13 + 5); const w = Array.from({ length: k }, () => 0.3 + R()); const sum = w.reduce((a, b) => a + b, 0); const out = w.map(() => 0); for (let i = 0; i < n; i++) { let t = R() * sum, j = 0; while (j < k - 1 && t > w[j]) { t -= w[j]; j++; } out[j]++; } return out; }

/* grading */
export interface AstroIn { mit: number; mvp: boolean; nec: boolean; cdkn: 0 | 1 | 2; pdgfra: boolean; g3: boolean }
/** Mitoses are counted in 2.4 square millimeters. who = WHO 2021 with the common habit of 2 mitoses; next = the 2026 proposal. */
export function gradeAstro(o: AstroIn) {
  const four = [o.mvp && 'microvascular proliferation', o.nec && 'necrosis', o.cdkn === 0 && 'both copies of CDKN2A/B lost'].filter((x): x is string => !!x);
  const who = four.length ? 4 : o.mit >= 2 ? 3 : 2; const next = four.length || o.pdgfra ? 4 : o.mit >= 3 || o.g3 ? 3 : 2;
  return { who, next, four, slide: o.mvp || o.nec ? 4 : o.mit >= 2 ? 3 : 2 };
}
export const gradeOligo = (o: { mit: number; mvp: boolean; nec: boolean }) => { const why = [o.mvp && 'microvascular proliferation', o.nec && 'necrosis', o.mit >= 6 && `${o.mit} mitoses, over the practical cut of 6`].filter((x): x is string => !!x); return { grade: why.length ? 3 : 2, why }; };
export interface AstroCase extends AstroIn { age: number; atyp: number; cells: number; dead: number }
export function astroCase(seed: number): AstroCase { const R = rng(seed * 31 + 7); const t = pick(R, ['two', 'two', 'three', 'three', 'four', 'four', 'quiet', 'pdgfra'] as const); const o: AstroCase = { mit: 0, mvp: false, nec: false, cdkn: R() < 0.12 ? 1 : 2, pdgfra: false, g3: false, age: 20 + Math.floor(R() * 36), atyp: R(), cells: 26 + R() * 10, dead: 1 + Math.floor(R() * 4) };
  if (t === 'two') o.mit = Math.floor(R() * 2); if (t === 'quiet') { o.mit = Math.floor(R() * 2); o.cdkn = 0; } if (t === 'three') { o.mit = 4 + Math.floor(R() * 5); o.cells += 6; } if (t === 'pdgfra') { o.mit = 3 + Math.floor(R() * 4); o.pdgfra = true; o.cells += 6; }
  if (t === 'four') { o.mit = 5 + Math.floor(R() * 6); o.cells += 12; const v = R(); o.mvp = v < 0.7; o.nec = v > 0.4; if (R() < 0.3) o.cdkn = 0; } return o; }
export interface OligoCase { mit: number; mvp: boolean; nec: boolean; atyp: number; cells: number; dead: number; age: number }
export function oligoCase(seed: number): OligoCase { const R = rng(seed * 17 + 3); const t = pick(R, ['two', 'two', 'mit', 'mvp', 'nec'] as const); return { mit: t === 'two' ? Math.floor(R() * 4) : t === 'mit' ? 7 + Math.floor(R() * 6) : 3 + Math.floor(R() * 6), mvp: t === 'mvp' || (t === 'nec' && R() < 0.5), nec: t === 'nec', atyp: t === 'two' ? 0.1 : 0.7, cells: 74 + R() * 10, dead: Math.floor(R() * 4), age: 30 + Math.floor(R() * 32) }; }

/* glioblastoma: five findings */
export interface GbmIn { age: number; idh: boolean; h3: boolean; pxa: boolean; mvp: boolean; nec: boolean; tert: boolean; egfr: boolean; c710: boolean }
export type GbmCode = 'gbm' | 'hold' | 'other';
/** who = WHO 2021 wording; now = with the 2025 cautions of cIMPACT-NOW update 11. */
export function gbmRule(o: GbmIn): { who: GbmCode; now: GbmCode; title: string; why: string[]; n: number } {
  const hist = o.mvp || o.nec; const n = [o.mvp, o.nec, o.tert, o.egfr, o.c710].filter(Boolean).length; const r = (who: GbmCode, now: GbmCode, title: string, ...why: string[]) => ({ who, now, title, why, n });
  if (o.idh) return r('other', 'other', 'Not a glioblastoma: IDH is mutant', 'IDH mutation comes first. Without 1p/19q codeletion it is an astrocytoma, with it an oligodendroglioma.', hist ? 'With vessels or necrosis an IDH-mutant astrocytoma is grade 4, and still not a glioblastoma.' : 'The five findings are not used here.');
  if (o.h3) return r('other', 'other', 'Not a glioblastoma: histone H3 is mutant', 'K27 in the midline: diffuse midline glioma. G34 in a hemisphere: diffuse hemispheric glioma. Both grade 4, both their own type.');
  if (o.pxa) return r('other', 'other', 'Stop: this may be a xanthoastrocytoma', 'A sharp edge with BRAF V600E points to pleomorphic xanthoastrocytoma, which can carry TERT mutation and +7/-10 as well. An epithelioid glioblastoma also has V600E, so compare histology and methylation profile.');
  if (o.age < 18) return r('other', 'other', 'A child: use the pediatric types', 'Glioblastoma, IDH-wildtype, is a diagnosis of adults. Work through H3, mismatch repair, BRAF and methylation profiling.', n ? 'The findings you switched on occur in pediatric-type high-grade glioma too.' : 'With none of the findings on, think of the low-grade MAPK-driven tumors.');
  if (!n) return r('hold', 'hold', 'None of the five: no glioblastoma', 'An IDH- and H3-wildtype diffuse glioma with complete tests and no finding is described and marked NEC. Ask whether it is another entity, or gliosis.');
  if (!hist && o.tert && n === 1) return r('gbm', 'hold', 'TERT alone in a bland tumor: hold', 'WHO 2021 counts it. The 2025 update advises caution: xanthoastrocytoma, subependymoma and a less aggressive class carry TERT mutations. Describe and add NEC.');
  if (!hist && !o.tert && o.age < 40) return r('gbm', 'hold', `${o.egfr && o.c710 ? 'EGFR and +7/-10' : o.egfr ? 'EGFR' : '+7/-10'} at age ${o.age}: not enough`, 'Under 40 these copy-number changes should not stand alone. Pediatric-type high-grade glioma can carry them. Test TERT and get a methylation profile.');
  if (o.age < 40) return r('gbm', 'gbm', 'Glioblastoma by the rules, but under 40: look again', 'The criteria are met. At this age pediatric-type high-grade glioma looks the same, so a methylation profile and mismatch repair stains are worth it.');
  return r('gbm', 'gbm', 'Glioblastoma, IDH-wildtype, grade 4', n === 1 ? 'One finding is enough.' : `${n} findings, one would be enough.`, hist ? 'The slide itself shows grade 4.' : 'The slide is low-grade, the molecular finding sets grade 4. Say so in the report.');
}
export function gbmCase(seed: number): GbmIn { const R = rng(seed * 23 + 9); const b = { age: 45 + Math.floor(R() * 35), idh: false, h3: false, pxa: false, mvp: false, nec: false, tert: false, egfr: false, c710: false }; const t = pick(R, ['classic', 'mol', 'mol1', 'tert', 'young', 'idh', 'h3', 'pxa', 'none'] as const);
  if (t === 'classic') return { ...b, mvp: true, nec: R() < 0.7, tert: R() < 0.8, egfr: R() < 0.4, c710: R() < 0.6 }; if (t === 'mol') return { ...b, tert: true, c710: true, egfr: R() < 0.5 }; if (t === 'mol1') return { ...b, egfr: true }; if (t === 'tert') return { ...b, tert: true };
  if (t === 'young') return { ...b, age: 19 + Math.floor(R() * 19), egfr: R() < 0.6, c710: true }; if (t === 'idh') return { ...b, age: 28 + Math.floor(R() * 25), idh: true, mvp: true, nec: R() < 0.5 }; if (t === 'h3') return { ...b, age: 18 + Math.floor(R() * 20), h3: true, nec: true, mvp: R() < 0.5 }; if (t === 'pxa') return { ...b, age: 18 + Math.floor(R() * 25), pxa: true, tert: true, nec: R() < 0.5 }; return b; }

/* R132H negative: what next */
export interface IdhIn { age: number; classic: boolean; midline: boolean; below: boolean; prior: boolean; atrxLost: boolean }
export type NextTest = 'stop' | 'seq' | 'h3';
export function nextTest(p: IdhIn): { go: NextTest; why: string } {
  if (p.midline) return { go: 'h3', why: 'A midline diffuse glioma needs the H3 K27M answer at any age. If it is negative, sequence IDH.' };
  const no = [p.age <= 55 && `age ${p.age} is not over 55`, !p.classic && 'the slide is not a typical glioblastoma', p.prior && 'there was an earlier lower-grade glioma', p.atrxLost && 'ATRX is lost, which usually travels with an IDH mutation', p.below && 'below the tentorium most IDH mutations are not R132H'].filter((x): x is string => !!x);
  return no.length ? { go: 'seq', why: `Sequence IDH1 and IDH2, because ${no.join(', and ')}.` } : { go: 'stop', why: 'Over 55, typical glioblastoma, not midline, no earlier glioma, ATRX kept: the negative stain counts as IDH-wildtype.' };
}
export function idhCase(seed: number): IdhIn { const R = rng(seed * 41 + 1); const stop = R() < 0.35; return stop ? { age: 57 + Math.floor(R() * 25), classic: true, midline: false, below: false, prior: false, atrxLost: false } : { age: 22 + Math.floor(R() * 52), classic: R() < 0.5, midline: R() < 0.2, below: R() < 0.15, prior: R() < 0.25, atrxLost: R() < 0.35 }; }

/* spacing of cells */
export function spacing(p: { x: number; y: number }[], w = 720, h = 540) { const d: number[] = []; for (const a of p) { if (a.x < 40 || a.y < 40 || a.x > w - 40 || a.y > h - 40) continue; let m = 1e9; for (const b of p) if (b !== a) m = Math.min(m, Math.hypot(a.x - b.x, a.y - b.y)); if (m < 1e8) d.push(m); } const mean = d.length ? d.reduce((a, b) => a + b, 0) / d.length : 0; const sd = d.length ? Math.sqrt(d.reduce((a, b) => a + (b - mean) ** 2, 0) / d.length) : 0; return { d, mean, cv: mean ? sd / mean : 0 }; }

/* 1p/19q */
export type Loss = 'codel' | 'partial' | 'intact';
export interface Nuc { x: number; y: number; r: number; test: number; ctrl: number; dots: { x: number; y: number; red: boolean }[] }
/** A field of 24 nuclei: red test probe, green control probe. Sectioning cuts some dots away, and some cells are normal. */
export function fish(loss: Loss, seed: number, purity = 0.8): Nuc[] { const R = rng(seed * 19 + 11); return Array.from({ length: 24 }, (_, i) => { const x = 32 + (i % 6) * 59 + R() * 14 - 7, y = 30 + Math.floor(i / 6) * 50 + R() * 10 - 5, r = 18 + R() * 4; const tumor = loss !== 'intact' && R() < purity; const big = R() < 0.1 ? 2 : 1; const full = [(tumor ? 1 : 2) * big, 2 * big]; const cut = full.map((n) => { let k = 0; for (let j = 0; j < n; j++) if (R() > 0.08) k++; return k; }); const dots: Nuc['dots'] = []; for (const [q, n] of cut.entries()) for (let j = 0; j < n; j++) { const a = R() * 6.28, d = Math.sqrt(R()) * r * 0.62; dots.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, red: q === 0 }); } return { x, y, r, test: cut[0], ctrl: cut[1], dots }; }); }
export const ratio = (n: Nuc[]) => { const c = n.reduce((a, b) => a + b.ctrl, 0); return c ? n.reduce((a, b) => a + b.test, 0) / c : 0; };
export const lossSegs = (l: Loss): Seg[] => l === 'codel' ? [{ chr: '1', arm: 'p', copies: 1 }, { chr: '19', arm: 'q', copies: 1 }] : l === 'partial' ? [{ chr: '1', from: 0, to: 34, copies: 1 }, { chr: '19', from: 44, to: 59, copies: 1 }, { chr: '7', copies: 3 }, { chr: '10', copies: 1 }, { chr: '7', from: 53, to: 57, copies: 24 }] : [{ chr: '9', arm: 'p', copies: 1 }, { chr: '7', arm: 'q', copies: 3 }];
export const lossCase = (seed: number): Loss => pick(rng(seed * 29 + 13), ['codel', 'codel', 'partial', 'partial', 'intact'] as const);

/* genomes to read */
export type Gen = 'gbm' | 'oligo' | 'astro2' | 'astro4' | 'pxa';
export function genome(k: Gen, seed: number): { segs: Seg[]; purity: number } { const R = rng(seed * 37 + 2); const purity = 0.6 + R() * 0.3; const foc = (chr: string, at: number, copies: number): Seg => ({ chr, from: at - 1.6, to: at + 1.6, copies }); const s: Seg[] = [];
  if (k === 'gbm') { s.push({ chr: '7', copies: 3 }, { chr: '10', copies: 1 }); if (R() < 0.7) s.push(foc('7', 55, 20 + Math.round(R() * 40))); if (R() < 0.6) s.push(foc('9', 22, 0)); if (R() < 0.4) s.push({ chr: '20', copies: 3 }, { chr: '19', copies: 3 }); if (R() < 0.3) s.push({ chr: '13', copies: 1 }); }
  if (k === 'oligo') { s.push({ chr: '1', arm: 'p', copies: 1 }, { chr: '19', arm: 'q', copies: 1 }); if (R() < 0.35) s.push({ chr: '4', copies: 1 }); }
  if (k === 'astro2') { if (R() < 0.7) s.push({ chr: '7', arm: 'q', copies: 3 }); if (R() < 0.5) s.push({ chr: '8', arm: 'q', copies: 3 }); if (R() < 0.5 || !s.length) s.push({ chr: '11', arm: 'p', copies: 1 }); }
  if (k === 'astro4') { s.push(foc('9', 22, 0), { chr: '19', arm: 'q', copies: 1 }, { chr: '13', copies: 1 }); if (R() < 0.6) s.push(foc('4', 54, 18 + Math.round(R() * 20))); if (R() < 0.5) s.push({ chr: '10', arm: 'q', copies: 1 }, { chr: '14', copies: 1 }); if (R() < 0.5) s.push(foc('12', 58, 16)); }
  if (k === 'pxa') s.push(foc('9', 22, 0), ...(R() < 0.5 ? [{ chr: '7', copies: 3 } as Seg] : []), ...(R() < 0.4 ? [{ chr: '22', copies: 1 } as Seg] : []));
  return { segs: s, purity }; }
export const genCase = (seed: number): Gen => pick(rng(seed * 43 + 17), ['gbm', 'oligo', 'astro2', 'astro4', 'pxa'] as const);

/* palisade: oxygen as percent of normal at a distance from the vessel, stage 0 to 1 */
export const oxygen = (d: number, s: number) => { const block = Math.min(1, Math.max(0, (s - 0.08) / 0.1)); return Math.max(1, 100 * (1 - 0.97 * block * Math.exp(-((d / 95) ** 2)))); };
/* after radiotherapy: contrast area in percent of the first scan, t in months */
export type Course = 'pseudo' | 'tumor' | 'necrosis';
export interface CourseIn { k: Course; a: number; b: number; mgmt: boolean }
export function courseCase(seed: number): CourseIn { const R = rng(seed * 47 + 19); const k = pick(R, ['pseudo', 'tumor', 'necrosis'] as const); return { k, a: R(), b: R(), mgmt: R() < (k === 'pseudo' ? 0.65 : 0.3) }; }
export function lesion(t: number, c: CourseIn) { const g = (m: number, w: number) => Math.exp(-(((t - m) / w) ** 2)); const on = (t0: number, w: number) => 1 / (1 + Math.exp(-(t - t0) / w));
  const v = c.k === 'pseudo' ? 100 + (55 + 50 * c.a) * (g(2.2 + 0.6 * c.b, 1.5) - g(0, 1.5) * 0.1) - 45 * on(7, 1.4) : c.k === 'tumor' ? 100 - 25 * on(2, 0.8) * (1 - on(5 + 7 * c.b, 1)) + 30 * (Math.exp(Math.max(0, t - (2 + 8 * c.b)) * (0.13 + 0.08 * c.a)) - 1) : 100 - 45 * on(3.5, 1) + (70 + 60 * c.a) * on(11 + 7 * c.b, 1) - (30 + 20 * c.b) * on(19 + 6 * c.b, 2);
  return Math.min(400, Math.max(5, v)); }

const S0: GbmIn = { age: 60, idh: false, h3: false, pxa: false, mvp: false, nec: false, tert: false, egfr: false, c710: false }; const A0: AstroIn = { mit: 0, mvp: false, nec: false, cdkn: 2, pdgfra: false, g3: false }; const P0: IdhIn = { age: 60, classic: true, midline: false, below: false, prior: false, atrxLost: false };
const G = { gbm: 1, hold: 2, other: 3 }, N = { stop: 0, seq: 1, h3: 2 };
export const TESTS: SelfTest[] = [
  ['ga: one glass in square mm', GLASS, 0.3888, 1e-9], ['ga: six glasses', AREA, 2.3328, 1e-9], ['ga: spread keeps the sum', spread(11, 4).reduce((a, b) => a + b, 0), 11, 0],
  ['ga: quiet slide, CDKN2A/B gone', gradeAstro({ ...A0, cdkn: 0 }).who, 4, 0], ['ga: one copy of CDKN2A/B is not grade 4', gradeAstro({ ...A0, cdkn: 1 }).who, 2, 0], ['ga: 2 mitoses, 2021 habit', gradeAstro({ ...A0, mit: 2 }).who, 3, 0], ['ga: 2 mitoses, 2026 proposal', gradeAstro({ ...A0, mit: 2 }).next, 2, 0], ['ga: 3 mitoses, 2026 proposal', gradeAstro({ ...A0, mit: 3 }).next, 3, 0], ['ga: PDGFRA, 2026 proposal', gradeAstro({ ...A0, pdgfra: true }).next, 4, 0], ['ga: PDGFRA, 2021', gradeAstro({ ...A0, pdgfra: true }).who, 2, 0],
  ['ga: oligo with necrosis is 3', gradeOligo({ mit: 1, mvp: false, nec: true }).grade, 3, 0], ['ga: oligo 5 mitoses is 2', gradeOligo({ mit: 5, mvp: false, nec: false }).grade, 2, 0], ['ga: oligo 6 mitoses is 3', gradeOligo({ mit: 6, mvp: false, nec: false }).grade, 3, 0],
  ['ga: EGFR at 60', G[gbmRule({ ...S0, egfr: true }).now], 1, 0], ['ga: EGFR at 30', G[gbmRule({ ...S0, age: 30, egfr: true }).now], 2, 0], ['ga: TERT alone, bland', G[gbmRule({ ...S0, tert: true }).now], 2, 0], ['ga: TERT alone with necrosis', G[gbmRule({ ...S0, tert: true, nec: true }).now], 1, 0], ['ga: IDH mutant with necrosis', G[gbmRule({ ...S0, idh: true, nec: true }).now], 3, 0],
  ['ga: stain enough over 55', N[nextTest(P0).go], 0, 0], ['ga: 55 is not over 55', N[nextTest({ ...P0, age: 55 }).go], 1, 0], ['ga: midline first', N[nextTest({ ...P0, midline: true }).go], 2, 0],
  ['ga: even grid has no spread', spacing(Array.from({ length: 100 }, (_, i) => ({ x: (i % 10) * 50 + 60, y: Math.floor(i / 10) * 50 + 20 }))).cv, 0, 1e-9], ['ga: oxygen before the clot', oxygen(0, 0), 100, 1e-9], ['ga: oxygen at the clot', oxygen(0, 1), 3, 1e-9], ['ga: probe ratio, intact', ratio([{ x: 0, y: 0, r: 1, test: 2, ctrl: 2, dots: [] }, { x: 0, y: 0, r: 1, test: 1, ctrl: 2, dots: [] }]), 0.75, 1e-9],
];
