import { rng } from '@/lib/skin';
import type { SelfTest } from './types';

/* ───────────── which pituitary cell line ───────────── */
export type Line = 'dgsom' | 'sgsom' | 'mammo' | 'lacto' | 'thyro' | 'immature' | 'cortico' | 'cortico-sparse' | 'crooke' | 'gonado' | 'null';
export type Branch = 'pit1' | 'tpit' | 'sf1' | 'none';
export const BRANCH: Record<Line, Branch> = { dgsom: 'pit1', sgsom: 'pit1', mammo: 'pit1', lacto: 'pit1', thyro: 'pit1', immature: 'pit1', cortico: 'tpit', 'cortico-sparse': 'tpit', crooke: 'tpit', gonado: 'sf1', null: 'none' };
/** Fewest stains that settle a type when read in the best order (lineage factor first). */
export const NEED: Record<Line, string[]> = { dgsom: ['pit1', 'gh', 'prl', 'cam52'], sgsom: ['pit1', 'cam52', 'gh'], mammo: ['pit1', 'gh', 'prl'], lacto: ['pit1', 'prl', 'gh'], thyro: ['pit1', 'gata3', 'gh', 'prl'], immature: ['pit1', 'gh', 'prl'], cortico: ['tpit', 'acth', 'cam52'], 'cortico-sparse': ['tpit', 'acth'], crooke: ['tpit', 'cam52'], gonado: ['sf1'], null: ['pit1', 'tpit', 'sf1'] };
/** Lineage from the three factors. Two at once: plurihormonal. */
export function lineage(p: { pit1: boolean; tpit: boolean; sf1: boolean }): Branch | 'several' { const n = Number(p.pit1) + Number(p.tpit) + Number(p.sf1); return n > 1 ? 'several' : p.pit1 ? 'pit1' : p.tpit ? 'tpit' : p.sf1 ? 'sf1' : 'none'; }

/** What each stain shows in each type, in the words the tool uses */
const LOOK = ['pit1', 'tpit', 'sf1', 'gata3', 'gh', 'prl', 'acth', 'fsh', 'cam52'] as const;
const row = (...v: string[]) => Object.fromEntries(LOOK.map((k, i) => [k, v[i]])) as Record<string, string>;
export const EXPECT: Record<Line, Record<string, string>> = {
  dgsom: row('+', '-', '-', '-', 'strong', '-', '-', '-', 'soft band'), sgsom: row('+', '-', '-', '-', 'weak', '-', '-', '-', 'ball by the nucleus'), mammo: row('+', '-', '-', '-', 'strong', 'about half the cells', '-', '-', 'soft band'),
  lacto: row('+', '-', '-', '-', '-', 'dot by the nucleus', '-', '-', 'faint or none'), thyro: row('+', '-', '-', '+', '-', '-', '-', '-', 'faint or none'), immature: row('+', '-', '-', 'part of the cells', 'a few cells', 'a few cells', '-', '-', 'dots in some cells'),
  cortico: row('-', '+', '-', '-', '-', '-', 'strong', '-', 'strong, whole cell'), 'cortico-sparse': row('-', '+', '-', '-', '-', '-', 'weak', '-', 'strong, whole cell'), crooke: row('-', '+', '-', '-', '-', '-', 'pushed to the rim', '-', 'thick ring'),
  gonado: row('-', '-', '+', '+', '-', '-', '-', 'patchy', 'faint or none'), null: row('-', '-', '-', '-', '-', '-', '-', '-', 'faint or none'),
};
export const LINEUP = Object.keys(BRANCH) as Line[];
/** types that still fit after the given stains were read in a tumor of type t */
export const alive = (t: Line, stains: string[]) => LINEUP.filter((l) => stains.every((s) => !(s in EXPECT[t]) || EXPECT[l][s] === EXPECT[t][s]));

/* ───────────── granulation ───────────── */
/** share of cells with a fibrous body, in percent: above 70 = sparsely granulated */
export const granulation = (pct: number): 'sparse' | 'dense or mixed' => (pct > 70 ? 'sparse' : 'dense or mixed');
/** PMC4331291: [normal IGF-1, patients] */
export const GH_DATA = { sparse: { surgery: [4, 28], drug: [4, 14], invasion: [12, 23], age: 40.4, volume: 2392, macro: [23, 23] }, dense: { surgery: [44, 67], drug: [11, 16], invasion: [21, 59], age: 50, volume: 665, macro: [39, 60] } } as const;
export const pct = (v: readonly number[]) => (v[1] > 0 ? (100 * v[0]) / v[1] : 0);

/* ───────────── behavior flags ───────────── */
export interface Flag { invasion: boolean; ki67: number; mitoses: number; p53: boolean; spread: boolean }
/** proliferative = at least two of three: Ki-67 3% or more, more than 2 mitoses per 10 high-power fields, p53 positive */
export const proliferative = (f: Flag) => Number(f.ki67 >= 3) + Number(f.mitoses > 2) + Number(f.p53) >= 2;
export type Tier = '1a' | '1b' | '2a' | '2b' | '3';
export const tier = (f: Flag): Tier => (f.spread ? '3' : ((f.invasion ? '2' : '1') + (proliferative(f) ? 'b' : 'a')) as Tier);
/** PANOMEN-3: points divided by the number of factors that were assessed */
export const panomen = (points: (number | null)[]) => { const v = points.filter((x): x is number => x !== null); const s = v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; return { score: s, points: v.reduce((a, b) => a + b, 0), n: v.length, grade: s <= 0 ? 0 : s < 0.3 ? 1 : s <= 0.6 ? 2 : 3 }; };
/** disease-free share by PANOMEN-3 grade, one cohort of 289 */
export const PAN_FREE = [88.9, 89.1, 59.3, 15.4];
export const kiCount = (pos: number, all: number) => (all > 0 ? (100 * pos) / all : 0);
/** a made-up operated tumor */
export function flagCase(seed: number): Flag & { size: number } { const R = rng(seed * 53 + 9); const hot = R() < 0.5; const ki67 = hot ? 3 + Math.round(R() * 9) : 1 + Math.round(R()); return { invasion: R() < 0.5, ki67, mitoses: hot ? Math.round(R() * 6) : Math.round(R() * 2), p53: R() < (hot ? 0.5 : 0.08), spread: false, size: 9 + Math.round(R() * 36) }; }

/* ───────────── craniopharyngioma on BRAF plus MEK blockers ───────────── */
/** Teaching curve. floor = volume left (fraction) at 4 cycles; the fall is exponential and reaches 97% of its way by cycle 4. */
export const cranioVolume = (start: number, floor: number, cycle: number) => { const k = -Math.log(0.03) / 4; return start * (floor + (1 - floor) * Math.exp(-k * Math.max(0, cycle))); };
export const spherePct = (lossPct: number) => 100 * (1 - Math.cbrt(Math.max(0, 1 - lossPct / 100)));
export const TRIAL = { n: 16, responded: 15, median: 91, lo: 68, hi: 99, pfs12: 87, pfs24: 58, g3: 12, g4: 2, stopped: 3 } as const;

/* ───────────── stalk in a child ───────────── */
export type StalkStep = 'normal' | 'border' | 'watch' | 'biopsy';
/** UK consensus: 3 mm at the pituitary end or 4 mm at the chiasm is abnormal; 2 to 3 or 3 to 4 is borderline; biopsy is discussed from 6.5 mm or when it grows */
export function stalk(pit: number, chiasm: number, o: { di: boolean; grows: boolean; vision: boolean }): StalkStep { const big = Math.max(pit, chiasm); if (big >= 6.5 || (o.grows && (pit >= 3 || chiasm >= 4)) || (o.vision && (pit >= 3 || chiasm >= 4))) return 'biopsy'; if (pit >= 3 || chiasm >= 4) return 'watch'; if ((pit >= 2 || chiasm >= 3) && (o.di || o.vision)) return 'border'; return 'normal'; }
/** MRI dates in months after the first scan, for a stable stalk: 3-monthly to 6, 6-monthly to 36, then yearly */
export const mriDates = (until: number) => { const d = [0, 3, 6]; for (let m = 12; m <= 36; m += 6) d.push(m); for (let m = 48; m <= 120; m += 12) d.push(m); return d.filter((m) => m <= until); };
/** causes in 100 children with a thick stalk, diabetes insipidus or both */
export const CAUSES: [string, number, number][] = [['Langerhans cell histiocytosis', 16.1, 28], ['Germ cell tumor', 13.1, 285], ['Craniopharyngioma', 12.3, 200], ['Other tumor', 4, 340], ['Born that way or inherited', 19.1, 150], ['No cause found', 29.1, 50], ['Other', 6.3, 230]];

/** a made-up child with a thick stalk: size at the gland (mm) by month, and what it turns out to be */
export interface Child { age: number; girl: boolean; start: number; rate: number; cause: 'germinoma' | 'lch' | 'stable'; clue: string; at: (month: number) => number }
export function childCourse(seed: number): Child {
  const R = rng(seed * 61 + 17); const q = R(); const cause = q < 0.36 ? 'germinoma' : q < 0.64 ? 'lch' : 'stable'; const start = Math.round((3.1 + R() * 1.4) * 10) / 10; const rate = cause === 'stable' ? 0 : cause === 'germinoma' ? 0.35 + R() * 0.25 : 0.2 + R() * 0.25;
  const age = cause === 'germinoma' ? 10 + Math.floor(R() * 7) : 2 + Math.floor(R() * 12); const clue = cause === 'lch' ? 'A scaly rash on the scalp keeps coming back.' : cause === 'germinoma' ? 'Growth has slowed.' : 'Nothing else is found.';
  return { age, girl: R() < 0.5, start, rate, cause, clue, at: (m) => Math.round(Math.min(11, start + rate * Math.max(0, m)) * 10) / 10 };
}

const F0: Flag = { invasion: true, ki67: 4, mitoses: 3, p53: false, spread: false };
export const TESTS: SelfTest[] = [
  ['se proliferative needs two of three', Number(proliferative(F0)), 1, 0],
  ['se Ki-67 alone is not enough', Number(proliferative({ ...F0, mitoses: 2 })), 0, 0],
  ['se tier 2b', Number(tier(F0) === '2b'), 1, 0],
  ['se spread is tier 3', Number(tier({ ...F0, spread: true }) === '3'), 1, 0],
  ['se PANOMEN 3 points over 8 factors', panomen([1, 1, 0, 1, 0, 0, 0, 0, null]).score, 0.375, 1e-9],
  ['se PANOMEN 0.375 is grade 2', panomen([1, 1, 0, 1, 0, 0, 0, 0, null]).grade, 2, 0],
  ['se dense remission after surgery', pct(GH_DATA.dense.surgery), 65.67, 0.01],
  ['se curve: 91% loss after 4 cycles leaves about 11.7%', cranioVolume(100, 0.09, 4), 11.73, 0.01],
  ['se 91% less volume is 55% less width', spherePct(91), 55.19, 0.01],
  ['se stalk 3.2 mm stable: watch', Number(stalk(3.2, 3, { di: true, grows: false, vision: false }) === 'watch'), 1, 0],
  ['se stalk 7 mm: biopsy talk', Number(stalk(7, 4, { di: true, grows: false, vision: false }) === 'biopsy'), 1, 0],
  ['se MRI count in 36 months', mriDates(36).length, 8, 0],
  ['se PIT1 and CAM5.2 single out the sparse GH type', alive('sgsom', ['pit1', 'cam52']).length, 1, 0],
  ['se hormones alone do not find a null cell tumor', Number(alive('null', ['gh', 'prl', 'acth']).includes('gonado')), 1, 0],
  ['se every type is settled by its short list', LINEUP.filter((l) => alive(l, NEED[l]).length !== 1).length, 0, 0],
  ['se causes add to 100', CAUSES.reduce((a, c) => a + c[1], 0), 100, 0.05],
];
