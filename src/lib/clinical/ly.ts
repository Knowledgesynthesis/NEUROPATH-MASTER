import type { SelfTest } from './types';
import { rng } from '@/lib/skin';
import { RIBBON, INNER, type P } from '@/lib/brain';

/* ───────────── lymphoma ───────────── */
/** one high-power field taken as 0.24 square millimeters (field of 0.55 mm) */
export const HPF = 0.2376;
export const perHpf = (n: number, mm2: number) => (mm2 > 0 ? (n * HPF) / mm2 : 0);
/** lymphomatoid granulomatosis by EBER-positive cells per high-power field (Melani 2020) */
export const lygGrade = (per: number): 1 | 2 | 3 => (per < 5 ? 1 : per <= 50 ? 2 : 3);
export type CuffDx = 'inflammation' | 'lymphoma' | 'lyg' | 'treated' | 'unsure';
export interface CuffIn { /** percent of cuff cells that are large B cells */ large: number; /** 0 to 100 */ spill: number; /** reticulin rings */ rings: number; ebv: boolean; macro: number }
export function readCuff(c: CuffIn): { dx: CuffDx; title: string; why: string[] } {
  const why = [c.large >= 50 ? 'Large CD20-positive cells outnumber small ones.' : c.large > 4 ? 'A minority of large B cells among small T cells.' : 'Hardly any large cell: small CD3-positive cells make the cuff.', c.rings >= 3 ? 'Reticulin is split into several rings: cells sit inside the wall.' : 'Reticulin is hardly split: cells sit outside the wall.'];
  if (c.spill > 15) why.push('Large cells have left the cuff and run through the brain.'); if (c.macro > 12) why.push('Foamy macrophages crowd the brain.'); if (c.ebv && c.large > 0) why.push('EBER lights the large nuclei.');
  if (c.large >= 50) return { dx: 'lymphoma', title: c.ebv ? 'EBV-positive large B-cell lymphoma' : 'Large B-cell lymphoma', why };
  if (c.ebv && c.large > 4) return { dx: 'lyg', title: 'Lymphomatoid granulomatosis pattern', why };
  if (c.large > 4 && c.macro > 12) return { dx: 'treated', title: 'Partly treated lymphoma?', why };
  if (c.large > 4) return { dx: 'unsure', title: 'Suspicious: prove a clone', why };
  return c.macro > 12 ? { dx: 'treated', title: 'Not diagnostic: plaque, infarct or treated lymphoma', why } : { dx: 'inflammation', title: 'Inflammation', why };
}
/** share of tumor cells still there after days of steroid: half gone every 2.5 days. A teaching model, not a measured curve. */
export const steroidLeft = (day: number) => Math.pow(0.5, Math.max(0, day) / 2.5);
/** pooled 8 studies, 788 patients: biopsies without a diagnosis */
export const FAIL = { steroid: [48, 465], none: [11, 323] } as const;
export const oddsRatio = (a: number, n: number, b: number, m: number) => { const d = (n - a) * b; return d ? (a * (m - b)) / d : 0; };
/** Hans rule, each marker positive at 30% or more. 1 = germinal center type, 2 = activated type */
export const hans = (cd10: boolean, bcl6: boolean, mum1: boolean): 1 | 2 => (cd10 ? 1 : !bcl6 ? 2 : mum1 ? 2 : 1);

/* ───────────── histiocytes ───────────── */
export type Hx = 'lch' | 'ecd' | 'jxg' | 'rdd' | 'alk';
export interface HxCase { dx: Hx; age: string; sex: string; site: string; bones: string; child: boolean }
const pick = <T,>(R: () => number, a: readonly T[]) => a[Math.min(a.length - 1, Math.floor(R() * a.length))];
export function histioCase(seed: number): HxCase {
  const R = rng(seed * 131 + 7); for (let i = 0; i < 4; i++) R(); const dx = (['lch', 'ecd', 'rdd', 'jxg', 'alk', 'lch', 'rdd', 'ecd'] as Hx[])[(seed * 3 + Math.floor(R() * 2)) % 8]; const male = R() < 0.5; const n = R();
  if (dx === 'lch') { const a = 2 + Math.floor(n * 13); return { dx, age: `${a}-year-old`, sex: male ? 'boy' : 'girl', site: pick(R, ['thick pituitary stalk and a skull defect', 'skull lesion that presses on the dura', 'choroid plexus mass and an ear that drains']), bones: 'one punched-out hole in the skull', child: true }; }
  if (dx === 'ecd') { const a = 48 + Math.floor(n * 24); return { dx, age: `${a}-year-old`, sex: male ? 'man' : 'woman', site: pick(R, ['pontine nodules and thick dura', 'masses behind both eyes', 'cerebellar nodules with unsteady gait']), bones: 'both thigh and shin bones take up tracer near the knee', child: false }; }
  if (dx === 'rdd') { const a = 20 + Math.floor(n * 35); return { dx, age: `${a}-year-old`, sex: male ? 'man' : 'woman', site: pick(R, ['dural mass read as meningioma', 'spinal dural mass', 'two dural plaques over the convexity']), bones: 'no lesion', child: false }; }
  if (dx === 'jxg') { const a = 2 + Math.floor(n * 9); return { dx, age: `${a}-year-old`, sex: male ? 'boy' : 'girl', site: pick(R, ['mass on a nerve root', 'single mass in the temporal lobe', 'mass in Meckel cave']), bones: 'no lesion', child: true }; }
  const a = 1 + Math.floor(n * 5); return { dx, age: `${a}-year-old`, sex: male ? 'boy' : 'girl', site: pick(R, ['several small brain masses', 'cerebellar mass', 'mass beside the brainstem']), bones: 'no lesion', child: true };
}
/** percent of patients with each driver, as published; "none" is the rest */
export interface Gene { id: string; l: string; pct: number; level: 'top' | 'ras' | 'raf' | 'mek' | 'side' | 'none' }
export const GENES: Record<'lch' | 'ecd' | 'rdd' | 'alk', Gene[]> = {
  lch: [{ id: 'braf', l: 'BRAF V600E', pct: 55, level: 'raf' }, { id: 'map2k1', l: 'MAP2K1', pct: 13.5, level: 'mek' }, { id: 'none', l: 'Rarer change or none found', pct: 31.5, level: 'none' }],
  ecd: [{ id: 'braf', l: 'BRAF V600E', pct: 50, level: 'raf' }, { id: 'map2k1', l: 'MAP2K1', pct: 18, level: 'mek' }, { id: 'ras', l: 'KRAS or NRAS', pct: 8, level: 'ras' }, { id: 'araf', l: 'ARAF', pct: 4, level: 'raf' }, { id: 'pik', l: 'PI3K path', pct: 3, level: 'side' }, { id: 'none', l: 'Rarer change or none found', pct: 17, level: 'none' }],
  rdd: [{ id: 'ras', l: 'KRAS', pct: 19, level: 'ras' }, { id: 'map2k1', l: 'MAP2K1', pct: 14.3, level: 'mek' }, { id: 'none', l: 'Rarer change or none found', pct: 66.7, level: 'none' }],
  alk: [{ id: 'kif', l: 'KIF5B::ALK', pct: 69, level: 'top' }, { id: 'other', l: 'ALK with another partner', pct: 31, level: 'top' }],
};
/** what is left when some tests came back negative, in percent */
export function geneLeft(list: Gene[], negative: readonly string[]): { id: string; l: string; pct: number; level: Gene['level'] }[] {
  const t = list.filter((g) => !negative.includes(g.id)).reduce((a, g) => a + g.pct, 0);
  return list.map((g) => ({ ...g, pct: negative.includes(g.id) || t <= 0 ? 0 : (g.pct / t) * 100 }));
}

/* ───────────── origin of a metastasis ───────────── */
export const ORIGINS = ['lung', 'small', 'breast', 'melanoma', 'colon', 'kidney', 'prostate'] as const;
export type Org = (typeof ORIGINS)[number];
export const ORG_NAME: Record<Org, string> = { lung: 'Lung adenocarcinoma', small: 'Small cell lung carcinoma', breast: 'Breast carcinoma', melanoma: 'Melanoma', colon: 'Colorectal carcinoma', kidney: 'Clear cell kidney carcinoma', prostate: 'Prostate carcinoma' };
export const MARKERS = ['ck', 'ttf1', 'ck7', 'ck20', 'gata3', 'cdx2', 'pax8', 'nkx31', 'sox10', 'hmb45', 'syn'] as const;
export type Mk = (typeof MARKERS)[number];
/** chance that the stain is positive, in percent. Order of origins as in ORIGINS. */
export const RATE: Record<Mk, [number, number, number, number, number, number, number]> = {
  ck: [99, 90, 99, 3, 99, 95, 98], ttf1: [81, 83, 2, 1, 2, 1, 1], ck7: [95, 20, 92, 1, 12, 10, 5], ck20: [6, 1, 3, 1, 90, 2, 3], gata3: [4, 1, 85, 2, 1, 2, 1], cdx2: [3, 1, 1, 1, 90, 1, 2], pax8: [2, 2, 1, 1, 1, 89, 1], nkx31: [1, 1, 3, 1, 1, 1, 98], sox10: [1, 1, 25, 97, 1, 1, 1], hmb45: [1, 1, 1, 90, 1, 1, 1], syn: [8, 80, 3, 1, 3, 1, 3],
};
/** the cells of RATE that come from a cited series */
export const CITED: Partial<Record<Mk, Org[]>> = { ttf1: ['lung', 'small'], ck7: ['breast'], ck20: ['colon'], gata3: ['breast'], cdx2: ['colon'], pax8: ['kidney'], nkx31: ['prostate'], sox10: ['lung'], hmb45: ['lung', 'melanoma'] };
export type Sex = 'woman' | 'man';
export const prior = (sex: Sex): number[] => { const w = ORIGINS.map((o): number => (sex === 'woman' ? (o === 'prostate' ? 0 : 1) : o === 'breast' ? 0.03 : 1)); const t = w.reduce((a, b) => a + b, 0); return w.map((v) => v / t); };
export type Results = Partial<Record<Mk, boolean>>;
export function posterior(p0: readonly number[], res: Results): number[] {
  const w = p0.map((p, i) => MARKERS.reduce((a, m) => (res[m] === undefined ? a : a * (res[m] ? RATE[m][i] : 100 - RATE[m][i]) / 100), p)); const t = w.reduce((a, b) => a + b, 0);
  return t > 0 ? w.map((v) => v / t) : [...p0];
}
const bits = (p: readonly number[]) => p.reduce((a, v) => (v > 0 ? a - v * Math.log2(v) : a), 0);
/** expected drop of doubt, in bits, if this stain were done next */
export function gain(p: readonly number[], m: Mk): number { const q = p.reduce((a, v, i) => a + (v * RATE[m][i]) / 100, 0); const P = posterior(p, { [m]: true }), N = posterior(p, { [m]: false }); return Math.max(0, bits(p) - q * bits(P) - (1 - q) * bits(N)); }
export const bestNext = (p: readonly number[], done: Results): { m: Mk; g: number } | null => MARKERS.filter((m) => done[m] === undefined).map((m) => ({ m, g: gain(p, m) })).sort((a, b) => b.g - a.g)[0] ?? null;
export interface OrgCase { org: Org; sex: Sex; age: number; truth: Record<Mk, boolean> }
export function originCase(seed: number): OrgCase {
  const R = rng(seed * 257 + 11); for (let i = 0; i < 5; i++) R(); let org = ORIGINS[(seed * 3 + Math.floor(R() * 7)) % 7]; let sex: Sex = R() < 0.5 ? 'woman' : 'man'; if (org === 'prostate') sex = 'man'; if (org === 'breast') sex = 'woman'; const i = ORIGINS.indexOf(org);
  if (i < 0) org = 'lung'; const truth = Object.fromEntries(MARKERS.map((m) => [m, R() * 100 < RATE[m][Math.max(0, i)]])) as Record<Mk, boolean>; return { org, sex, age: 41 + Math.floor(R() * 40), truth };
}

/* ───────────── HER2 ───────────── */
export type Her2 = 0 | 1 | 2 | 3;
export interface Her2Mix { /** percent of cells: complete and dark */ dark: number; /** complete, weak to moderate */ weak: number; /** faint and incomplete */ faint: number }
/** ASCO and CAP 2023. Cut: more than 10% of tumor cells. */
export function her2Score(m: Her2Mix): Her2 { if (m.dark > 10) return 3; if (m.dark + m.weak > 10) return 2; if (m.dark + m.weak + m.faint > 10) return 1; return 0; }
export function her2Mix(seed: number): Her2Mix {
  const R = rng(seed * 71 + 3); for (let i = 0; i < 4; i++) R(); const k = (seed * 5 + Math.floor(R() * 3)) % 7; const r = (a: number, b: number) => Math.round(a + R() * (b - a));
  return [{ dark: r(55, 95), weak: r(2, 5), faint: 0 }, { dark: r(18, 30), weak: r(20, 30), faint: r(10, 20) }, { dark: r(0, 4), weak: r(35, 70), faint: r(10, 20) }, { dark: 5, weak: r(14, 25), faint: r(20, 35) }, { dark: 0, weak: r(0, 3), faint: r(30, 70) }, { dark: 0, weak: 0, faint: r(3, 7) }, { dark: 0, weak: 0, faint: 0 }][k];
}

/* ───────────── where emboli stop ───────────── */
export interface Embolus { map: 'big' | 'small'; x: number; y: number; junction: boolean; zone: boolean }
const FLAT: P[] = RIBBON.flatMap((r, i) => (i ? r.p.slice(1) : r.p)); const AREA: P[] = [...FLAT, ...INNER];
const inside = (x: number, y: number) => { let c = false; for (let i = 0, j = AREA.length - 1; i < AREA.length; j = i++) { const [a, b] = AREA[i], [u, v] = AREA[j]; if (b > y !== v > y && x < ((u - a) * (y - b)) / (v - b) + a) c = !c; } return c; };
/** schematic border zones on the half slice: front with middle artery above, middle with back artery below */
export const ZONES: { x: number; y: number; r: number; l: string }[] = [{ x: 64, y: 35, r: 24, l: 'anterior and middle' }, { x: 98, y: 194, r: 22, l: 'middle and posterior' }];
const inZone = (x: number, y: number) => ZONES.some((z) => Math.hypot(z.x - x, z.y - y) < z.r);
/** n emboli. gut: the primary is in the pelvis or gut. Shares from Hwang 1996 and Delattre 1988. */
export function emboli(n: number, seed: number, gut: boolean): Embolus[] {
  const R = rng(seed * 19 + 2); for (let i = 0; i < 4; i++) R(); const out: Embolus[] = [];
  for (let i = 0; i < n; i++) {
    if (R() < (gut ? 0.5 : 0.1)) { const t = R() * 6.283, q = Math.sqrt(R()); out.push({ map: 'small', x: 257 + Math.cos(t) * q * 27, y: 190 + Math.sin(t) * q * 17, junction: false, zone: false }); continue; }
    const zone = R() < 0.37, junction = R() < 0.64, s = R() < 0.5 ? -1 : 1; let best: P = [60, 60];
    for (let k = 0; k < 80; k++) { const j = Math.floor(R() * (FLAT.length - 1)), f = R(); const a = FLAT[j], b = FLAT[j + 1]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L; const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f; const d = junction ? 7 : R() < 0.5 ? 0 : 15; const g = inside(x + nx * 7, y + ny * 7) ? 1 : -1; const u = x + nx * d * g, v = y + ny * d * g; if (d && !inside(u, v)) continue; best = [u, v]; if (inZone(u, v) === zone && u > 8) break; }
    out.push({ map: 'big', x: 180 + s * best[0], y: best[1], junction, zone: inZone(best[0], best[1]) });
  }
  return out;
}
/** Drawn vessel: width in micrometers at a depth of 0 to 100. The sudden step at 50 is the gray-white border. A sketch, not a measurement. */
export const vesselWidth = (d: number) => (d < 46 ? 44 - d * 0.2 : d < 54 ? 34.8 - (d - 46) * 2.1 : 18 - (d - 54) * 0.24);
/** a ball of n cells, each 12 micrometers wide and packed loosely */
export const clumpWidth = (n: number) => 12 * Math.cbrt(Math.max(1, n));
export const stopDepth = (n: number) => { const w = clumpWidth(n); for (let d = 0; d <= 100; d += 0.5) if (vesselWidth(d) < w) return d; return 100; };

const P7 = posterior(new Array<number>(7).fill(1 / 7), { ttf1: true });
export const TESTS: SelfTest[] = [
  ['odds ratio of a failed biopsy, steroids against none', oddsRatio(48, 465, 11, 323), 3.265, 0.01],
  ['lymphomatoid granulomatosis, 4 cells', lygGrade(4), 1, 0], ['lymphomatoid granulomatosis, 15 cells', lygGrade(15), 2, 0], ['lymphomatoid granulomatosis, 60 cells', lygGrade(60), 3, 0],
  ['Hans: CD10 negative, BCL6 and MUM1 positive', hans(false, true, true), 2, 0], ['Hans: only BCL6 positive', hans(false, true, false), 1, 0],
  ['TTF-1 positive, equal start: lung adenocarcinoma', P7[0], 81 / 171, 0.0001], ['odds add up to 1', P7.reduce((a, b) => a + b, 0), 1, 1e-9],
  ['Langerhans: MAP2K1 when BRAF is normal', geneLeft(GENES.lch, ['braf'])[1].pct, 30, 0.01],
  ['gene shares add up', GENES.ecd.reduce((a, g) => a + g.pct, 0), 100, 0.01], ['gene shares add up, Rosai-Dorfman', GENES.rdd.reduce((a, g) => a + g.pct, 0), 100, 0.01],
  ['HER2: 12% dark and complete', her2Score({ dark: 12, weak: 0, faint: 0 }), 3, 0], ['HER2: 8% dark, 6% weak', her2Score({ dark: 8, weak: 6, faint: 0 }), 2, 0], ['HER2: 10% faint', her2Score({ dark: 0, weak: 0, faint: 10 }), 0, 0],
  ['half of the tumor cells left at day 2.5', steroidLeft(2.5), 0.5, 1e-9], ['a clump of 8 cells is 24 wide', clumpWidth(8), 24, 1e-9], ['a clump of 8 stops at the border', stopDepth(8) > 46 && stopDepth(8) < 54 ? 1 : 0, 1, 0],
];
