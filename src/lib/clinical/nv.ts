import { rng } from '@/lib/skin';
import { START, log2of, type Seg } from '@/lib/cnv';
import type { SelfTest } from './types';

// Pure functions behind the nerve sheath tumor and syndrome tools.

/* ───────────── volume and diameter */
/** change in diameter (percent) that goes with a change in volume (percent) */
export const diameterChange = (vol: number) => (Math.cbrt(Math.max(0, 1 + vol / 100)) - 1) * 100;
/** diameter in cm of a ball of this many milliliters */
export const ballCm = (ml: number) => Math.cbrt((6 * Math.max(0, ml)) / Math.PI);
export const isResponse = (vol: number) => vol <= -20;
/** 50 best volume changes laid out to match the published median, range and response count of SPRINT: a teaching model, not patient data */
export const sprintModel = (i: number) => { const P: [number, number][] = [[0, -55.1], [24.5, -27.9], [34.5, -20], [49, 2.2]]; const x = Math.min(49, Math.max(0, i)); for (let j = 1; j < P.length; j++) if (x <= P[j][0]) return P[j - 1][1] + ((x - P[j - 1][0]) / (P[j][0] - P[j - 1][0])) * (P[j][1] - P[j - 1][1]); return 2.2; };

/* ───────────── NF1, 2021 criteria */
export type Sign = 'cal' | 'freckle' | 'nf' | 'optic' | 'lisch' | 'bone' | 'gene';
export interface SignInfo { id: Sign; l: string; need: string; from: number; most: number; note: string }
/** from and most: ages between which the sign usually appears (years) */
export const SIGNS: SignInfo[] = [
  { id: 'cal', l: 'Cafe-au-lait spots', need: '6 or more, over 5 mm before puberty, over 15 mm after', from: 0, most: 1, note: 'Often there in infancy, usually the first sign.' },
  { id: 'bone', l: 'Bone lesion', need: 'sphenoid wing dysplasia, bowed tibia, or false joint of a long bone', from: 0, most: 2, note: 'Shows in infancy or when the child starts to walk.' },
  { id: 'optic', l: 'Optic pathway glioma', need: 'one is enough', from: 1, most: 6, note: 'Mostly before age 6, in 15 to 20% of children with NF1.' },
  { id: 'freckle', l: 'Skin fold freckling', need: 'armpit or groin', from: 3, most: 5, note: 'Typical start at 3 to 5 years.' },
  { id: 'lisch', l: 'Lisch nodules', need: '2 or more in the iris, or 2 choroidal abnormalities', from: 5, most: 15, note: 'In half by school age, in most teenagers.' },
  { id: 'nf', l: 'Neurofibromas', need: '2 or more of any type, or 1 plexiform', from: 10, most: 20, note: 'Skin ones come in the teens. A plexiform one is often there from birth.' },
  { id: 'gene', l: 'NF1 variant', need: 'disease-causing, about half of the reads in normal tissue such as blood', from: 0, most: 0, note: 'Counts at any age, but is not enough alone.' },
];
export interface Nf1Out { n: number; need: number; met: boolean; pigmentOnly: boolean }
export const nf1 = (on: Sign[], parent: boolean): Nf1Out => { const s = Array.from(new Set(on)); const need = parent ? 1 : 2; return { n: s.length, need, met: s.length >= need, pigmentOnly: s.length > 0 && s.every((x) => x === 'cal' || x === 'freckle') }; };
export const calCut = (puberty: boolean) => (puberty ? 15 : 5);

/* ───────────── grading in NF1: histology plus molecular, 2024 consensus */
export interface Lesion { atypia: boolean; arch: boolean; cellular: boolean; mit: number; necrosis: boolean; cdk: 0 | 1 | 2; prc2: boolean; tp53: boolean; arms: number }
export type Call = 'nf' | 'nfa' | 'cnf' | 'annubp' | 'prolif' | 'mpnst';
export const CALL: Record<Call, { l: string; hue: number }> = { nf: { l: 'Neurofibroma', hue: 142 }, nfa: { l: 'Neurofibroma with atypia', hue: 168 }, cnf: { l: 'Cellular neurofibroma', hue: 190 }, annubp: { l: 'ANNUBP', hue: 42 }, prolif: { l: 'ANNUBP with increased proliferation', hue: 24 }, mpnst: { l: 'High-grade MPNST', hue: 355 } };
/** mit = mitoses in 2 mm2 (10 fields of 0.2 mm2). Over 1 in 10 mm2 counts as a feature, here 0.2 in 2 mm2. */
export function callLesion(x: Lesion): { call: Call; why: string } {
  const f = [x.atypia, x.arch, x.cellular, x.mit > 0.2 && x.mit < 3].filter(Boolean).length; const mol = x.prc2 || x.tp53 || x.arms >= 8;
  if (x.mit >= 10) return { call: 'mpnst', why: 'Ten or more mitoses in 2 mm² are enough on their own.' };
  if (x.mit >= 3 && x.necrosis) return { call: 'mpnst', why: 'Three to 9 mitoses in 2 mm² with necrosis is high grade.' };
  if (mol) return { call: 'mpnst', why: `${x.prc2 ? 'SUZ12 or EED inactivation' : x.tp53 ? 'TP53 inactivation' : 'Changes of 8 or more chromosome arms'} is a molecular feature of MPNST. It is enough even when the histology looks lower.` };
  if (x.mit >= 3) return { call: 'prolif', why: 'Three to 9 mitoses in 2 mm² without necrosis and without a molecular feature of MPNST. This used to be called low-grade MPNST.' };
  if (x.cdk === 2) return { call: 'annubp', why: 'Both copies of CDKN2A/B are out. That is ANNUBP with or without the histology.' };
  if (x.cdk === 1 && f >= 1) return { call: 'annubp', why: 'One copy of CDKN2A/B is out and at least one histologic feature is present.' };
  if (f >= 2) return { call: 'annubp', why: `${f} of the 4 histologic features: two are enough.` };
  if (x.atypia) return { call: 'nfa', why: 'Atypia alone, with normal architecture, low cellularity and no mitoses, is degenerative.' };
  if (x.cellular) return { call: 'cnf', why: 'Crowded, but the architecture is kept and mitoses are rare.' };
  return { call: 'nf', why: f || x.cdk ? 'One finding alone does not reach ANNUBP.' : 'No worrisome feature.' };
}
/** A random lesion for the drill. */
export function lesion(seed: number): Lesion {
  const R = rng(seed * 31 + 5); const t = Math.floor(R() * 6); const b = (p: number) => R() < p; const base: Lesion = { atypia: false, arch: false, cellular: false, mit: 0, necrosis: false, cdk: 0, prc2: false, tp53: false, arms: Math.floor(R() * 2) };
  if (t === 0) return base; if (t === 1) return b(0.5) ? { ...base, atypia: true } : { ...base, cellular: true };
  if (t === 2) return { ...base, atypia: true, arch: b(0.6), cellular: true, mit: b(0.5) ? 1 : 0, cdk: b(0.5) ? 1 : 0, arms: 1 + Math.floor(R() * 3) };
  if (t === 3) return { ...base, cellular: b(0.5), cdk: 2, arms: 1 + Math.floor(R() * 4) };
  if (t === 4) return { ...base, atypia: true, arch: true, cellular: true, mit: 3 + Math.floor(R() * 7), necrosis: b(0.4), cdk: 2, arms: 2 + Math.floor(R() * 5) };
  return { ...base, atypia: true, arch: true, cellular: true, mit: b(0.35) ? 1 + Math.floor(R() * 2) : 10 + Math.floor(R() * 30), necrosis: b(0.6), cdk: 2, prc2: true, tp53: b(0.35), arms: 8 + Math.floor(R() * 12) };
}

/* ───────────── spindle cell panel: published shares turned into odds */
export type Sp = 'mpnst' | 'cellular' | 'synovial' | 'melanoma';
export type Mk = 's100' | 'sox10' | 'k27me3';
/** share positive (k27me3: share that KEEPS the mark). Sources in the verified file. */
export const SHARE: Record<Mk, Record<Sp, [number, number]>> = {
  s100: { mpnst: [47, 115], cellular: [26, 26], synovial: [12, 79], melanoma: [140, 148] },
  sox10: { mpnst: [21, 115], cellular: [26, 26], synovial: [0, 79], melanoma: [7, 9] },
  k27me3: { mpnst: [39, 90], cellular: [20, 20], synovial: [113, 113], melanoma: [53, 53] },
};
/** share with half a case added on each side, so that no single stain is ever proof */
export const smooth = ([a, n]: [number, number]) => (a + 0.5) / (n + 1);
export function odds(res: Partial<Record<Mk, boolean>>): Record<Sp, number> { const ids: Sp[] = ['mpnst', 'cellular', 'synovial', 'melanoma']; const w = ids.map((d) => (Object.keys(res) as Mk[]).reduce((p, m) => { const s = smooth(SHARE[m][d]); return p * (res[m] ? s : 1 - s); }, 1)); const sum = w.reduce((a, b) => a + b, 0) || 1; return Object.fromEntries(ids.map((d, i) => [d, w[i] / sum])) as Record<Sp, number>; }

/** One mystery spindle cell tumor: what it is and how it stained. */
export function spCase(seed: number): { dx: Sp; res: Record<Mk, boolean> } { const R = rng(seed * 53 + 9); R(); const dx = (['mpnst', 'cellular', 'synovial', 'melanoma'] as Sp[])[Math.floor(R() * 4) % 4]; const g = (m: Mk) => R() < SHARE[m][dx][0] / SHARE[m][dx][1]; const s100 = g('s100'); return { dx, res: { s100, sox10: dx === 'mpnst' ? s100 && R() < 0.5 : g('sox10'), k27me3: g('k27me3') } }; }

/* ───────────── two alleles on chromosome 22 */
export interface Chr22 { nf2A: boolean; nf2B: boolean; lostB: boolean; otherA: boolean }
/** working copies of NF2 and of the second gene (SMARCB1 or LZTR1) left in the cell */
export const copies22 = (c: Chr22) => ({ nf2: (c.nf2A ? 0 : 1) + (c.nf2B || c.lostB ? 0 : 1), other: (c.otherA ? 0 : 1) + (c.lostB ? 0 : 1) });

/* ───────────── one hit or two */
export const oneHit = (t: number, median: number) => (median > 0 && t > 0 ? 1 - Math.exp((-Math.LN2 * t) / median) : 0);
export const twoHit = (t: number, median: number) => (median > 0 && t > 0 ? 1 - Math.exp(-Math.LN2 * (t / median) ** 2) : 0);
/** chance of two or more tumors in someone who has at least one, if tumors fall at random with this mean */
export const manyGiven = (mean: number) => { if (mean <= 0) return 0; const e = Math.exp(-mean); return (1 - e - mean * e) / (1 - e); };
/** random tumor count with a given mean */
export const draw = (R: () => number, mean: number) => { const L = Math.exp(-Math.min(20, Math.max(0, mean))); let n = 0, p = R(); while (p > L && n < 30) { n++; p *= R(); } return n; };

/* ───────────── the ladder: copy-number profiles */
export const LADDER_SEGS: Seg[][] = [[], [{ chr: '17', from: 29, to: 33, copies: 1 }], [{ chr: '17', from: 29, to: 33, copies: 1 }, { chr: '9', from: 19, to: 25, copies: 0 }], [{ chr: '17', from: 29, to: 33, copies: 1 }, { chr: '9', arm: 'p', copies: 1 }, { chr: '9', from: 19, to: 25, copies: 0 }, { chr: '8', arm: 'q', copies: 3 }, { chr: '11', arm: 'q', copies: 1 }],
  [{ chr: '17', arm: 'p', copies: 1 }, { chr: '17', from: 25, to: 36, copies: 0 }, { chr: '17', from: 40, to: 83, copies: 3 }, { chr: '9', arm: 'p', copies: 1 }, { chr: '9', from: 19, to: 25, copies: 0 }, { chr: '8', arm: 'q', copies: 4 }, { chr: '7', copies: 3 }, { chr: '11', arm: 'q', copies: 1 }, { chr: '1', arm: 'p', copies: 1 }, { chr: '10', copies: 1 }, { chr: '5', arm: 'p', copies: 3 }, { chr: '13', arm: 'q', copies: 1 }]];
/** chromosome arms touched by arm-sized or whole-chromosome changes */
export const armsOf = (s: Seg[]) => s.reduce((n, q) => n + (q.arm ? 1 : q.from === undefined ? 2 : (q.to ?? 0) - q.from > 40 ? 1 : 0), 0);

/* ───────────── families */
export type Syn = 'nf1' | 'nf2' | 'swn' | 'tsc' | 'vhl' | 'lfs' | 'rtps' | 'gorlin' | 'cmmrd' | 'apc' | 'dicer1' | 'carney' | 'none';
export interface SynInfo { l: string; gene: string; how: 'dom' | 'rec' | 'none'; probands: [string, number, number, string][]; kin: [string, number, number][]; clues: string[]; why: string; next: string }
export const SYN: Record<Syn, SynInfo> = {
  nf1: { l: 'Neurofibromatosis type 1', gene: 'NF1', how: 'dom', probands: [['optic pathway pilocytic astrocytoma', 3, 6, 'pilo'], ['plexiform neurofibroma', 4, 14, 'neurofibroma-plexiform'], ['MPNST', 19, 34, 'mpnst']], kin: [['skin neurofibromas', 25, 60], ['MPNST', 24, 40]], clues: ['8 cafe-au-lait spots', 'armpit freckles', 'Lisch nodules in both eyes'], why: 'Cafe-au-lait spots or freckles with neurofibroma, optic glioma or a young MPNST fit one gene: NF1.', next: 'NF1 test. If only spots and freckles are present, add SPRED1 (Legius syndrome).' },
  nf2: { l: 'NF2-related schwannomatosis', gene: 'NF2', how: 'dom', probands: [['vestibular schwannoma on both sides', 14, 28, 'schwann'], ['meningioma and a skin schwannoma', 9, 20, 'meningo']], kin: [['deafness in both ears', 20, 45], ['two meningiomas', 30, 55]], clues: ['cataract under the back lens capsule', 'ependymoma in the neck cord', 'squint and poor vision since childhood'], why: 'Schwannoma on both hearing nerves is enough for the diagnosis. Meningioma in a child is a strong hint.', next: 'NF2 in blood, then in two tumors if blood is negative: about 1 in 5 people are mosaic.' },
  swn: { l: 'SMARCB1- or LZTR1-related schwannomatosis', gene: 'SMARCB1 or LZTR1', how: 'dom', probands: [['three painful spinal and arm schwannomas', 28, 48, 'nv-ini1']], kin: [['painful schwannomas', 30, 60]], clues: ['INI1 stains in a mixed pattern', 'both hearing nerves clear on MRI', 'pain out of proportion to tumor size'], why: 'Many painful schwannomas with clear hearing nerves and a mixed INI1 stain.', next: 'SMARCB1, LZTR1 and NF2 in blood and in two tumors.' },
  tsc: { l: 'Tuberous sclerosis', gene: 'TSC1 or TSC2', how: 'dom', probands: [['subependymal giant cell astrocytoma', 6, 18, 'nv-sega']], kin: [['kidney angiomyolipomas', 25, 50], ['epilepsy since infancy', 1, 1]], clues: ['pale leaf-shaped skin patches', 'infantile spasms', 'cortical tubers on MRI'], why: 'SEGA is a major criterion. One more major, or two minor, makes the diagnosis definite.', next: 'TSC1 and TSC2, kidney and heart imaging, EEG.' },
  vhl: { l: 'Von Hippel-Lindau disease', gene: 'VHL', how: 'dom', probands: [['two cerebellar hemangioblastomas', 14, 34, 'nv-hemangio'], ['spinal cord hemangioblastoma', 16, 36, 'nv-hemangio']], kin: [['clear cell kidney cancer', 35, 50], ['pheochromocytoma', 20, 40]], clues: ['retinal vessel tumor', 'pancreatic cysts', 'high red cell count'], why: 'In one surgical series 38% of people with a CNS hemangioblastoma had VHL, and only they had more than one.', next: 'VHL in blood, eye exam, metanephrines, abdominal MRI.' },
  lfs: { l: 'Li-Fraumeni syndrome', gene: 'TP53', how: 'dom', probands: [['choroid plexus carcinoma', 1, 4, 'nv-cpc'], ['SHH medulloblastoma with strong p53', 6, 15, 'nv-shh']], kin: [['breast cancer', 28, 36], ['osteosarcoma', 12, 19], ['adrenal cortical carcinoma', 2, 8], ['soft tissue sarcoma', 20, 40]], clues: ['p53 stains nearly every tumor nucleus'], why: 'Choroid plexus carcinoma and SHH medulloblastoma with TP53 mutation are the two slides that most often uncover a germline TP53 variant.', next: 'Germline TP53 before radiation is planned.' },
  rtps: { l: 'Rhabdoid tumor predisposition', gene: 'SMARCB1', how: 'dom', probands: [['AT/RT', 0, 1, 'nv-atrt']], kin: [['schwannomas', 30, 50], ['kidney rhabdoid tumor', 0, 1]], clues: ['INI1 lost in every tumor nucleus', 'a second tumor in the kidney'], why: 'About 1 in 3 children with a rhabdoid tumor carry a germline SMARCB1 change, and up to 60% of the youngest.', next: 'SMARCB1 in tumor, then blood, for every child with AT/RT. SMARCA4 if INI1 is kept.' },
  gorlin: { l: 'Gorlin syndrome', gene: 'SUFU or PTCH1', how: 'dom', probands: [['SHH medulloblastoma, nodular', 1, 2, 'medullo']], kin: [['many basal cell carcinomas', 22, 45], ['jaw cysts', 14, 30]], clues: ['pits on the palms', 'large head', 'calcified falx in a parent'], why: 'SHH medulloblastoma under 3 years: think of SUFU and PTCH1 first.', next: 'SUFU and PTCH1. Try to avoid radiation: it seeds skin cancers.' },
  cmmrd: { l: 'Constitutional mismatch repair deficiency', gene: 'PMS2, MSH6, MSH2 or MLH1, both copies', how: 'rec', probands: [['high-grade glioma with giant cells', 5, 14, 'nv-giant']], kin: [['T-cell lymphoma', 3, 9], ['colon polyps and cancer', 9, 16]], clues: ['cafe-au-lait spots but no NF1 variant', 'parents are cousins', 'a repair protein is missing in tumor and in normal cells'], why: 'Spots like NF1 plus a malignant glioma, lymphoma or bowel cancer in childhood, with healthy parents.', next: 'Mismatch repair stains (look at the vessels too), then both copies of the four genes in blood.' },
  apc: { l: 'Familial adenomatous polyposis', gene: 'APC', how: 'dom', probands: [['WNT medulloblastoma without a CTNNB1 mutation', 7, 14, 'medullo']], kin: [['hundreds of colon polyps', 16, 40], ['colon cancer', 30, 45]], clues: ['beta-catenin in tumor nuclei', 'skin cysts and extra teeth'], why: 'WNT is on, but the usual CTNNB1 mutation is missing: APC was lost instead.', next: 'APC in blood and a plan for the bowel.' },
  dicer1: { l: 'DICER1 syndrome', gene: 'DICER1', how: 'dom', probands: [['pineoblastoma', 3, 12, 'medullo'], ['pituitary blastoma', 1, 2, '']], kin: [['goiter', 12, 30], ['ovarian Sertoli-Leydig tumor', 11, 20], ['cystic lung tumor', 0, 4]], clues: ['lung cysts on a chest film', 'kidney cyst'], why: 'Pineoblastoma or pituitary blastoma with thyroid, lung or ovarian disease in the family.', next: 'DICER1 in blood, chest imaging in a young child.' },
  carney: { l: 'Carney complex', gene: 'PRKAR1A', how: 'dom', probands: [['malignant melanotic nerve sheath tumor of a spinal root', 18, 29, 'mmnst']], kin: [['heart myxoma', 20, 45], ['Cushing syndrome from the adrenals', 14, 30]], clues: ['dark spots on the lips', 'psammoma bodies in the tumor', 'blue nevi'], why: 'A pigmented nerve root tumor with spotty skin and myxomas.', next: 'PRKAR1A in tumor and blood, and a heart ultrasound: a myxoma can block the heart.' },
  none: { l: 'No syndrome flagged', gene: 'no germline test for this finding alone', how: 'none', probands: [['one vestibular schwannoma', 58, 76, 'schwann'], ['one meningioma', 60, 78, 'meningo']], kin: [], clues: ['one tumor only', 'no skin or eye signs', 'hearing loss on one side for 4 years'], why: 'One common tumor at the usual age in a person with a quiet family: a chance double hit in one cell.', next: 'Report the tumor. No germline test on this alone.' },
};
export const SYN_IDS = Object.keys(SYN) as Syn[];
export interface Kin { who: string; sex: 'm' | 'f'; gen: 0 | 1 | 2; x: number; sick?: string; carrier?: boolean; me?: boolean }
export interface Family { id: Syn; age: number; tumor: string; tissue: string; clues: string[]; kin: Kin[]; options: Syn[]; deNovo: boolean }
const pick = <T,>(R: () => number, a: T[]) => a[Math.min(a.length - 1, Math.floor(R() * a.length))];
/** A made-up family for a seed: same seed, same family. */
export function family(seed: number): Family {
  const R = rng(seed * 101 + 17); R(); const id = SYN_IDS[Math.floor(R() * SYN_IDS.length) % SYN_IDS.length]; const s = SYN[id]; const p = pick(R, s.probands); const age = Math.max(1, p[1] + Math.floor(R() * (p[2] - p[1] + 1))); const sex = R() < 0.5 ? 'm' : 'f'; const side = R() < 0.5; const deNovo = s.how === 'dom' && R() < 0.4; const old = age > 40;
  const relative = () => { const q = pick(R, s.kin); return `${q[0]}, ${q[1] === 0 && q[2] <= 1 ? 'infant' : q[1] + Math.floor(R() * (q[2] - q[1] + 1))}`; };
  const kin: Kin[] = [{ who: 'grandfather', sex: 'm', gen: 0, x: side ? 70 : 230 }, { who: 'grandmother', sex: 'f', gen: 0, x: side ? 130 : 290 }, { who: side ? 'uncle' : 'mother', sex: side ? 'm' : 'f', gen: 1, x: side ? 50 : 140 }, { who: side ? 'father' : 'mother', sex: side ? 'm' : 'f', gen: 1, x: 0 }, { who: 'brother', sex: 'm', gen: 2, x: 110 }, { who: 'patient', sex, gen: 2, x: 180, me: true, sick: `${p[0]}, ${age}` }, { who: 'sister', sex: 'f', gen: 2, x: 250 }];
  // parents sit at 140 (father) and 220 (mother); the affected side carries a grandparent pair and an uncle or aunt
  kin[2] = { who: side ? 'uncle' : 'aunt', sex: side ? 'm' : 'f', gen: 1, x: side ? 60 : 300 }; kin[3] = { who: 'father', sex: 'm', gen: 1, x: 140 }; kin.push({ who: 'mother', sex: 'f', gen: 1, x: 220 });
  const parent = kin[side ? 3 : 7];
  if (s.how === 'dom' && !deNovo && s.kin.length) { parent.carrier = true; if (R() < 0.6 || id === 'nf1') parent.sick = relative(); const gp = kin[R() < 0.5 ? 0 : 1]; if (gp) gp.sick = relative(); if (!parent.sick || R() < 0.35) kin[2].sick = relative(); }
  if (s.how === 'rec') { kin[3].carrier = true; kin[7].carrier = true; kin[R() < 0.5 ? 4 : 6].sick = relative(); }
  for (const q of kin) if (q.sex === 'm' && !q.me && q.sick && /breast|ovarian/.test(q.sick)) q.sick = id === 'lfs' ? 'osteosarcoma, 17' : 'goiter, 24';
  const clues = [...s.clues].sort(() => R() - 0.5).slice(0, old ? 3 : Math.min(2, s.clues.length)); const others = SYN_IDS.filter((z) => z !== id); const options = [id]; while (options.length < 4) { const o = pick(R, others); if (!options.includes(o)) options.push(o); } const turn = Math.floor(R() * 4); const opt = [...options.slice(1)]; opt.splice(turn, 0, id);
  return { id, age, tumor: p[0], tissue: p[3], clues, kin, options: opt, deNovo };
}

const L = (q: Partial<Lesion>): Lesion => ({ atypia: false, arch: false, cellular: false, mit: 0, necrosis: false, cdk: 0, prc2: false, tp53: false, arms: 0, ...q });
const code = (q: Partial<Lesion>) => ['nf', 'nfa', 'cnf', 'annubp', 'prolif', 'mpnst'].indexOf(callLesion(L(q)).call);
export const TESTS: SelfTest[] = [
  ['nv: 27.9% less volume is 10.3% less diameter', diameterChange(-27.9), -10.33, 0.02], ['nv: 20% less volume is 7.2% less diameter', diameterChange(-20), -7.17, 0.02], ['nv: 487 ml ball is 9.8 cm', ballCm(487), 9.76, 0.01],
  ['nv: SPRINT model has 35 responders', Array.from({ length: 50 }, (_, i) => sprintModel(i)).filter(isResponse).length, 35, 0], ['nv: SPRINT model median', (sprintModel(24) + sprintModel(25)) / 2, -27.9, 0.2], ['nv: SPRINT model best', sprintModel(0), -55.1, 1e-9],
  ['nv: NF1 two signs, no parent', nf1(['cal', 'freckle'], false).met ? 1 : 0, 1, 0], ['nv: NF1 one sign, no parent', nf1(['cal'], false).met ? 1 : 0, 0, 0], ['nv: NF1 one sign, parent', nf1(['cal'], true).met ? 1 : 0, 1, 0],
  ['nv: atypia alone', code({ atypia: true }), 1, 0], ['nv: two features', code({ atypia: true, arch: true }), 3, 0], ['nv: CDKN2A both copies, bland', code({ cdk: 2 }), 3, 0], ['nv: CDKN2A one copy, bland', code({ cdk: 1 }), 0, 0], ['nv: 5 mitoses, no necrosis', code({ atypia: true, arch: true, mit: 5 }), 4, 0], ['nv: 5 mitoses with necrosis', code({ atypia: true, arch: true, mit: 5, necrosis: true }), 5, 0], ['nv: 10 mitoses', code({ mit: 10 }), 5, 0], ['nv: SUZ12 out, 1 mitosis', code({ atypia: true, cellular: true, mit: 1, prc2: true }), 5, 0], ['nv: 7 arms is not enough', code({ cdk: 2, arms: 7 }), 3, 0],
  ['nv: one-hit curve at its median', oneHit(26, 26), 0.5, 1e-9], ['nv: two-hit curve at twice its median', twoHit(20, 10), 1 - 1 / 16, 1e-9], ['nv: two or more given one, mean 1', manyGiven(1), 0.418, 0.001],
  ['nv: odds add to one', Object.values(odds({ s100: false, k27me3: false })).reduce((a, b) => a + b, 0), 1, 1e-9], ['nv: lost H3K27me3 alone points to MPNST', odds({ k27me3: false }).mpnst, 0.938, 0.02],
  ['nv: last rung has at least 8 arms', armsOf(LADDER_SEGS[4]) >= 8 ? 1 : 0, 1, 0], ['nv: third rung stays under 8', armsOf(LADDER_SEGS[3]) < 8 ? 1 : 0, 1, 0], ['nv: both NF2 copies out', copies22({ nf2A: true, nf2B: false, lostB: true, otherA: false }).nf2, 0, 0], ['nv: chr22 drawn after chr21', START['22'] > START['21'] ? 1 : 0, 1, 0], ['nv: one copy left at 75% tumor', log2of(1, 0.75), -0.678, 0.001],
];
