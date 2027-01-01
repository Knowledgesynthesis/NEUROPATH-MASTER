// Circumscribed gliomas: counting mitoses by area, SEGA volume over time, TSC criteria, SEGA definition and watch plan, fusion detection, generated cases.
import { rng } from '@/lib/skin';
import type { SelfTest } from './types';

/* ── mitoses by area ── */
/** One generated glass is 720 by 540 micrometers. */
export const GLASS = 0.72 * 0.54;
export const fieldArea = (diameter: number) => Math.PI * (diameter / 2) ** 2;
export const density = (mitoses: number, area: number) => (area > 0 ? mitoses / area : 0);
export const pxaGrade = (perMm2: number): 2 | 3 => (perMm2 >= 2.5 ? 3 : 2);
/** What "5 in 10 fields" means for a field diameter, in mitoses per square millimeter. */
export const fiveInTen = (diameter: number) => density(5, 10 * fieldArea(diameter));

/* ── SEGA volume: shrinkage f toward a floor, time constant tau in months; growth in percent per year without the drug ── */
export type Resp = 'typical' | 'strong' | 'none';
export const RESP: Record<Resp, { floor: number; tau: number; label: string; note: string }> = {
  typical: { floor: 0.663, tau: 6.68, label: 'Middle of the Seoul group', note: 'median shrinkage 28.1% in year 1 and 33.7% in the end' },
  strong: { floor: 0.35, tau: 3.63, label: 'Responder in EXIST-1', note: 'half the volume gone at 5.3 months, the median time to response' },
  none: { floor: 1, tau: 6, label: 'Growth stops, no shrinkage', note: 'the drug holds the tumor still' },
};
export interface VolIn { v0: number; growth: number; resp: Resp; start: number; stop: number }
/** Volume at month t. Drug from start to stop; afterwards the tumor drifts back to the untreated curve (teaching model). */
export function volume(t: number, o: VolIn): number {
  const free = (m: number) => o.v0 * (1 + o.growth / 100) ** (m / 12); if (t <= o.start || o.stop <= o.start) return free(t);
  const r = RESP[o.resp]; const at = (m: number) => free(o.start) * (r.floor + (1 - r.floor) * Math.exp(-(m - o.start) / r.tau)); if (t <= o.stop) return at(t);
  const k = 1 - Math.exp(-(t - o.stop) / 9); return at(o.stop) + (free(o.start) * (1 + o.growth / 100) ** ((t - o.stop) / 12) - at(o.stop)) * k;
}
/** Diameter in centimeters of a ball with this volume in cubic centimeters. */
export const ball = (v: number) => Math.cbrt((6 * Math.max(0, v)) / Math.PI);

/* ── tuberous sclerosis ── */
export type Tsc = 'definite' | 'possible' | 'no';
export const tscCall = (major: number, minor: number, gene = false): Tsc => (gene || major >= 2 || (major === 1 && minor >= 2) ? 'definite' : major === 1 || minor >= 2 ? 'possible' : 'no');
export interface BrainFind { tubers: number; nodules: number; sega: boolean; lines: boolean }
/** Major features that the brain alone gives. */
export const brainMajors = (b: BrainFind) => (b.tubers >= 2 || (b.tubers > 0 && b.lines) ? 1 : 0) + (b.nodules >= 2 ? 1 : 0) + (b.sega ? 1 : 0);
export interface BodyFind { id: string; name: string; kind: 'major' | 'minor' | 'none' }
export const BODY: BodyFind[] = [
  { id: 'heart', name: 'cardiac rhabdomyoma', kind: 'major' }, { id: 'macules', name: '4 pale macules over 5 mm', kind: 'major' }, { id: 'face', name: '6 facial angiofibromas', kind: 'major' }, { id: 'pits', name: '4 dental enamel pits', kind: 'minor' }, { id: 'one', name: 'one pale macule', kind: 'none' }, { id: 'cysts', name: 'multiple renal cysts', kind: 'minor' }, { id: 'nil', name: 'skin, heart, eye and kidney normal', kind: 'none' },
];
export interface TscCase { tubers: [number, number][]; nodules: [number, number][]; sega: boolean; body: BodyFind; find: BrainFind; major: number; minor: number; call: Tsc; age: number }
const CORTEX: [number, number][] = [[226, 24], [290, 72], [70, 72], [134, 24], [301, 156], [59, 156], [258, 30], [102, 30]];
const WALL: [number, number][] = [[207, 103], [153, 103], [214, 96], [146, 96], [198, 108]];
export function tscCase(seed: number): TscCase {
  const R = rng(seed * 31 + 7); const plan = seed % 4; const nT = plan === 3 ? 0 : [3, 1, 0][Math.floor(R() * 3)], nN = plan === 3 ? 1 : [0, 1, 3][Math.floor(R() * 3)]; const sega = plan !== 3 && R() < 0.45; const pick = (a: [number, number][], n: number) => [...a].map((v) => [R(), v] as const).sort((x, y) => x[0] - y[0]).slice(0, n).map((v) => v[1]);
  const tubers = pick(CORTEX, nT), nodules = pick(WALL, nN); const body = BODY[Math.floor(R() * BODY.length)]; const find = { tubers: nT, nodules: nN, sega, lines: false }; const major = brainMajors(find) + (body.kind === 'major' ? 1 : 0), minor = body.kind === 'minor' ? 1 : 0;
  return { tubers, nodules, sega, body, find, major, minor, call: tscCall(major, minor), age: 2 + Math.floor(R() * 15) };
}
export interface WatchIn { age: number; size: number; groove: boolean; growing: boolean; acute: boolean }
export interface Watch { sega: boolean; why: string; act: 'operate' | 'treat' | 'closer' | 'routine' | 'adult'; title: string; text: string }
/** The 2012 imaging definition and the 2021 surveillance rules. */
export function watch(o: WatchIn): Watch {
  const big = o.groove && o.size > 10; const sega = big || o.growing; const why = big ? 'over 1 cm at the caudothalamic groove' : o.growing ? 'it grew on serial scans, so its size does not matter' : o.groove ? '1 cm or less and stable' : 'away from the groove and stable';
  if (o.acute) return { sega, why, act: 'operate', title: 'Operate, with or without a shunt', text: 'Acute pressure cannot wait for a drug that works over months.' };
  if (o.growing) return { sega, why, act: 'treat', title: 'Growing without symptoms: surgery or an mTOR inhibitor', text: 'Both are accepted. Depth, earlier surgery, other TSC lesions and the wish of the family decide. Scan more often.' };
  if (sega) return { sega, why, act: 'closer', title: 'A SEGA that holds still: scan more often', text: 'Explain the warning signs of pressure. A known SEGA stays on the scan list after 25.' };
  if (o.age < 25) return { sega, why, act: 'routine', title: 'A nodule: next MRI in 1 to 3 years', text: 'This is the routine for everyone with TSC under 25 without symptoms.' };
  return { sega, why, act: 'adult', title: 'A nodule after 25: routine scans can end', text: 'New SEGA after 18 is rare: 14 adults (2.4%) during the TOSCA study. New symptoms still need a scan.' };
}
/** Share of adults with a SEGA whose tumor had grown since the last scan (TOSCA). */
export const grewAt = (age: number): number | null => (age < 18 ? null : age <= 25 ? 26.8 : age <= 40 ? 19.5 : 10.7);

/* ── pilocytic ── */
/** Log2 step of a gain by one copy at a given tumor purity, and whether a plot with noise sd shows it over a gene-sized window. */
export const gainStep = (purity: number) => Math.log2((3 * purity + 2 * (1 - purity)) / 2);
export const seen = (purity: number) => gainStep(purity) >= 0.2;
export type Bfx = { glomeruloid: boolean; infarct: boolean; atypia: boolean; meninges: boolean; palisade: boolean; mitoses: number; atrx: boolean; age: number };
export const alarm = (b: Bfx) => b.palisade || b.mitoses >= 4 || b.atrx;
export function scary(seed: number): Bfx {
  const R = rng(seed * 17 + 5); const bad = seed % 5 === 1 || seed % 5 === 3; const k = Math.floor(R() * 3); const f = (p: number) => R() < p; const b: Bfx = { glomeruloid: f(0.7), infarct: !bad && f(0.45), atypia: f(0.5), meninges: f(0.3), palisade: bad && k === 0, mitoses: bad && k !== 2 ? 5 + Math.floor(R() * 6) : Math.floor(R() * 2), atrx: bad && k !== 1, age: bad ? 24 + Math.floor(R() * 34) : 3 + Math.floor(R() * 14) };
  if (!b.glomeruloid && !b.infarct && !b.atypia) b.glomeruloid = true; return b;
}

/* ── PXA against giant cell glioblastoma ── */
export interface Ugly { pxa: boolean; braf: boolean; mtap: boolean; retic: number; egbs: number; p53: boolean; mitoses: number; age: number; seed: number }
/** Test results follow published shares: V600E 75% of PXA and 1 in 9 giant cell glioblastomas; MTAP lost in 71% of PXA. */
export function ugly(seed: number): Ugly {
  const R = rng(seed * 23 + 9); const pxa = R() < 0.5; const braf = R() < (pxa ? 0.75 : 1 / 9), lost = R() < (pxa ? 0.71 : 0.25);
  return { pxa, braf, mtap: !lost, retic: pxa ? 0.75 + R() * 0.25 : R() < 0.35 ? 0.7 : 0.05, egbs: pxa ? 0.6 + R() * 0.6 : 0, p53: pxa ? false : R() < 0.85, mitoses: pxa ? Math.floor(R() * 2) : 8, age: pxa ? 9 + Math.floor(R() * 24) : 34 + Math.floor(R() * 30), seed };
}
export type Lean = 'pxa' | 'gbm' | 'none';
export const leans = (u: Ugly): Record<string, { lean: Lean; text: string }> => ({
  retic: u.retic > 0.5 ? { lean: u.pxa ? 'pxa' : 'none', text: 'Lines around single cells. Typical of PXA, but giant cell glioblastoma can do it too.' } : { lean: 'gbm', text: 'Only vessels are black. PXA would usually show more.' },
  pas: u.egbs > 0 ? { lean: 'pxa', text: 'Granular bodies stand out. They mark a slow tumor and speak against glioblastoma.' } : { lean: 'gbm', text: 'No granular bodies in this glass.' },
  braf: u.braf ? { lean: u.pxa ? 'pxa' : 'none', text: 'V600E present: about three in four PXAs, but also 1 of 9 giant cell glioblastomas.' } : { lean: 'none', text: 'No V600E. About one PXA in four lacks it, so this settles little.' },
  mtap: u.mtap ? { lean: 'none', text: 'MTAP kept. About three in ten PXAs keep it although CDKN2A is gone. Ask for p16 too.' } : { lean: u.pxa ? 'pxa' : 'none', text: 'MTAP lost in the tumor, kept in vessels: CDKN2A/B is almost surely deleted. Common in PXA, possible in glioblastoma.' },
  p53: u.p53 ? { lean: 'gbm', text: 'Strong p53 in nearly all nuclei: TP53 is mutated in most giant cell glioblastomas.' } : { lean: u.pxa ? 'pxa' : 'none', text: 'Only scattered weak nuclei. No hint of a TP53 mutation.' },
  ki67: u.pxa ? { lean: 'pxa', text: 'Few brown nuclei.' } : { lean: 'gbm', text: 'Many brown nuclei. A fast tumor.' },
});

export const TESTS: SelfTest[] = [
  ['gc: glass area', GLASS, 0.3888, 1e-9], ['gc: 10 fields of 0.505 mm are 2 mm2', 10 * fieldArea(0.5046), 2, 0.01], ['gc: 6 in 10 fields of 0.6 mm', density(6, 10 * fieldArea(0.6)), 2.122, 0.002], ['gc: that is grade 2', pxaGrade(density(6, 10 * fieldArea(0.6))), 2, 0], ['gc: 2.5 is grade 3', pxaGrade(2.5), 3, 0],
  ['gc: typical volume at 12 months', volume(12, { v0: 1, growth: 0, resp: 'typical', start: 0, stop: 99 }), 0.719, 0.002], ['gc: responder at 5.32 months', volume(5.32, { v0: 1.58, growth: 0, resp: 'strong', start: 0, stop: 99 }) / 1.58, 0.5, 0.003], ['gc: untreated 10% a year, 24 months', volume(24, { v0: 2, growth: 10, resp: 'typical', start: 99, stop: 100 }), 2.42, 1e-6], ['gc: ball of 1.58 cubic cm', ball(1.58), 1.445, 0.002],
  ['gc: two majors', tscCall(2, 0) === 'definite' ? 1 : 0, 1, 0], ['gc: one major, one minor', tscCall(1, 1) === 'possible' ? 1 : 0, 1, 0], ['gc: brain majors', brainMajors({ tubers: 3, nodules: 2, sega: true, lines: false }), 3, 0], ['gc: one gain at 100%', gainStep(1), Math.log2(1.5), 1e-9],
  ['gc: 7 mm that grows is a SEGA', watch({ age: 6, size: 7, groove: true, growing: true, acute: false }).sega ? 1 : 0, 1, 0],
];
