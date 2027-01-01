// Embryonal, pineal and germ cell tumors: group reading, risk rules, grading rules, marker cut-offs, generated cases. No React.
import { rng } from '@/lib/skin';
import type { SelfTest } from './types';

/** Seeds 1, 2, 3 are close: stir them before use. */
const stir = (seed: number) => { const R = rng(seed * 101 + 17); R(); R(); return R; };
/** Goes through all options in a shuffled order before repeating, so a quiz never gives one answer five times. */
export function deal<T>(seed: number, a: readonly T[]): T { const n = a.length; const round = Math.floor((seed - 1) / n); const R = stir(round + 7 * n); const o = [...a]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o[(((seed - 1) % n) + n) % n]; }

/* ── medulloblastoma ── */
export type Group = 'wnt' | 'shh' | 'g3' | 'g4';
export type Panel = { bcat: boolean; yap1: boolean; gab1: boolean };
/** Ellison 2011: nuclear beta-catenin only WNT, GAB1 only SHH, YAP1 both. */
export function readPanel(p: Panel): 'wnt' | 'shh' | 'non' | 'odd' { if (p.bcat && p.gab1) return 'odd'; if (p.gab1) return p.yap1 ? 'shh' : 'odd'; if (p.bcat) return p.yap1 ? 'wnt' : 'odd'; return p.yap1 ? 'odd' : 'non'; }
/** Age curves are drawn, not fitted: peaks placed at the ages the sources give. Returns a relative height at an age in years. */
export function ageCurve(g: Group, age: number): number { const b = (m: number, s: number) => Math.exp(-((age - m) ** 2) / (2 * s * s)); const v = g === 'wnt' ? b(11, 4.5) + 0.22 * b(25, 8) : g === 'shh' ? b(1.5, 1.8) + 0.25 * b(9, 4) + 0.62 * b(26, 9) : g === 'g3' ? b(3.5, 3) + 0.25 * b(9, 4) : b(8.5, 3.6) + 0.16 * b(22, 8); return Math.min(1.2, Math.max(0, v)); }
export interface RiskIn { group: 'wnt' | 'shh' | 'g3' | 'g4'; met: boolean; tp53: boolean; mycn: boolean; myc: boolean; residual: number; lca: boolean; chr: boolean }
export type Risk = 'low' | 'standard' | 'high' | 'very high' | 'open';
/** Heidelberg 2015 consensus, ages 3 to 17 (Ramaswamy 2016). "open" = the consensus left it without a firm place. */
export function risk(q: RiskIn): { risk: Risk; why: string } {
  if (q.group === 'wnt') return q.met ? { risk: 'open', why: 'Metastatic WNT is rare; the consensus did not place it.' } : { risk: 'low', why: 'WNT-activated, not metastatic: over 90% survive.' };
  if (q.group === 'shh') { if (q.tp53) return { risk: 'very high', why: 'SHH with a TP53 mutation: under 50% survive, whatever the stage.' }; if (q.met) return { risk: 'high', why: 'Metastatic SHH.' }; if (q.mycn) return { risk: 'high', why: 'MYCN amplification in an SHH tumor.' }; }
  if (q.group === 'g3') { if (q.met) return { risk: 'very high', why: 'Group 3 with metastasis: under 50% survive.' }; if (q.myc) return { risk: 'open', why: 'Group 3 with MYC amplification but no metastasis: the consensus could not settle it. Most teams treat it as high risk.' }; }
  if (q.group === 'g4') { if (q.met) return { risk: 'high', why: 'Metastatic Group 4.' }; if (q.chr) return { risk: 'low', why: 'Group 4, not metastatic, with whole chromosome 11 loss or whole chromosome 17 gain.' }; }
  if (q.lca) return { risk: 'open', why: 'Large cell or anaplastic histology counts as high risk in older trials such as ACNS0332. The 2015 consensus did not give it its own place.' };
  if (q.residual >= 1.5) return { risk: 'open', why: 'Residual tumor of 1.5 cm² or more counts as high risk in older trials. Once the group is known its effect is small.' };
  return { risk: 'standard', why: 'No high-risk marker, no spread: 75 to 90% survive.' };
}
/** What the older trial rule says: metastasis, residual of 1.5 cm2 or more, or diffuse anaplasia. */
export const oldHigh = (q: RiskIn) => q.met || q.residual >= 1.5 || q.lca;

/* ── INI1 reading ── */
export type IniRead = 'lost' | 'kept' | 'mosaic' | 'failed';
export interface IniCase { read: IniRead; rhab: number; seed: number }
export function iniCase(seed: number): IniCase { const R = stir(seed + 400); const read = deal<IniRead>(seed, ['lost', 'kept', 'mosaic', 'failed', 'lost']); return { read, rhab: read === 'kept' ? 0 : 0.15 + R() * 0.6, seed: 20 + Math.floor(R() * 900) }; }

/* ── pineal grading ── */
/** Jouvet 2000: mitoses in 10 high-power fields, neurofilament stain. */
export function jouvet(mit: number, nf: boolean, blast: boolean, rosettes: boolean): 1 | 2 | 3 | 4 { if (blast) return 4; if (rosettes && mit === 0 && nf) return 1; return mit < 6 && nf ? 2 : 3; }
/** Teaching scale for the slider, 0 pineocytoma to 3 pineoblastoma. */
export function ladder(v: number) { const x = Math.min(3, Math.max(0, v)); const mit = x < 0.4 ? 0 : x < 2.4 ? Math.round((x - 0.3) * 4.2) : Math.round(9 + (x - 2.4) * 30); const ki = x < 0.4 ? 1.5 : x < 1.4 ? 6 + (x - 0.4) * 4 : x < 2.4 ? 10 + (x - 1.4) * 10 : 20 + (x - 2.4) * 50; const nf = Math.max(0, 90 - 38 * x); const blast = x >= 2.4; return { mit, ki: Math.round(ki * 10) / 10, nf: Math.round(nf), grade: jouvet(mit, nf >= 20, blast, x < 0.4) }; }

/* ── what grows at the pineal gland: an ordered judgment from age, sex and markers, not a probability ── */
export interface PinIn { age: number; male: boolean; rb: boolean; cystOnly: boolean }
export function pinealRank(q: PinIn): { id: string; w: number; why: string }[] {
  const near = (m: number, s: number) => Math.exp(-((q.age - m) ** 2) / (2 * s * s));
  const L = [
    { id: 'cyst', w: q.cystOnly ? 9 : 0.4, why: q.cystOnly ? 'Thin smooth wall, no solid part. Found in 2.0% of scans at 25 years or younger and 1.0% of adults.' : 'A solid part speaks against a simple cyst.' },
    { id: 'germinoma', w: 6 * near(15, 5.5) * (q.male ? 1 : 0.09), why: q.male ? 'Peak 10 to 19 years. Pineal germinoma is 13 to 15 times as common in males.' : 'Right age counts, but pineal germinoma is rare in females.' },
    { id: 'pineoblastoma', w: 4.5 * near(1.5, 3) + 1.3 * near(11, 9) + (q.rb ? 8 * near(2, 4) : 0), why: q.rb ? 'A child with an RB1 change: trilateral retinoblastoma is a pineoblastoma with the same gene.' : 'Incidence is highest from birth to 4 years, equal in both sexes.' },
    { id: 'teratoma', w: 2 * near(8, 7) * (q.male ? 1 : 0.35), why: 'Mature or immature, mostly boys. Fat and calcium on the scan.' },
    { id: 'atrt', w: 1.6 * near(1.3, 1.6), why: 'Under 3 years every small blue cell tumor gets an INI1 stain.' },
    { id: 'pptid', w: 2.6 * near(38, 17), why: 'Adults mostly. The commonest pineal parenchymal tumor in newer series (40 to 45%).' },
    { id: 'pineocytoma', w: 2.2 * near(48, 16), why: 'Adults. Rare in children: recheck for a normal gland or a cyst wall.' },
    { id: 'ptpr', w: 1.2 * near(32, 16), why: 'Young adults mostly, but 24 of 86 in a 2026 series were children.' },
    { id: 'metastasis', w: 2.4 / (1 + Math.exp(-(q.age - 58) / 6)), why: 'Rises with age. A keratin-positive pineal tumor in an older adult is metastasis until shown otherwise.' },
  ];
  return L.sort((a, b) => b.w - a.w);
}

/* ── germ cell markers ── */
export type Rule = 'siop' | 'cog';
export const CUT: Record<Rule, { afp: number; hcg: number }> = { siop: { afp: 25, hcg: 50 }, cog: { afp: 10, hcg: 100 } };
/** The higher of blood and CSF counts. */
export const secreting = (afp: number, hcg: number, r: Rule) => ({ afp: afp >= CUT[r].afp, hcg: hcg >= CUT[r].hcg, any: afp >= CUT[r].afp || hcg >= CUT[r].hcg });
export type Gct = 'germinoma' | 'yolk-sac' | 'choriocarcinoma' | 'embryonal-ca' | 'teratoma';
export const GCT: Gct[] = ['germinoma', 'yolk-sac', 'choriocarcinoma', 'embryonal-ca', 'teratoma'];
/** Typical stains (Frappaz 2022, table 1): + positive, - negative, v variable. */
export const GCT_IHC: Record<Gct, Record<'sall4' | 'oct4' | 'kit' | 'cd30' | 'ck' | 'afp' | 'hcg', '+' | '-' | 'v'>> = {
  germinoma: { sall4: '+', oct4: '+', kit: '+', cd30: '-', ck: 'v', afp: '-', hcg: 'v' },
  'yolk-sac': { sall4: '+', oct4: '-', kit: 'v', cd30: '-', ck: '+', afp: '+', hcg: '-' },
  choriocarcinoma: { sall4: 'v', oct4: '-', kit: '-', cd30: '-', ck: '+', afp: '-', hcg: '+' },
  'embryonal-ca': { sall4: '+', oct4: '+', kit: 'v', cd30: '+', ck: '+', afp: 'v', hcg: 'v' },
  teratoma: { sall4: 'v', oct4: '-', kit: '-', cd30: '-', ck: '+', afp: '-', hcg: '-' },
};
/** LIN28A positive cells, counted in Korshunov 2012: [name, positive, tested]. */
export const LIN28A: [string, number, number][] = [['ETMR', 37, 37], ['AT/RT', 6, 50], ['CNS "PNET"', 0, 41], ['Pediatric glioblastoma', 0, 131], ['Anaplastic ependymoma', 0, 223], ['Medulloblastoma', 0, 334]];
/** 323 tumors once called CNS-PNET, after methylation profiling (Sturm 2016). */
export const PNET: { id: string; name: string; n: number; fam: 'embryonal' | 'glioma' | 'other' | 'none'; clue: string }[] = [
  { id: 'hgg', name: 'Glioma, MYCN or RTK type', n: 56, fam: 'glioma', clue: 'MYCN type 28, RTK type 28. Small cells can hide a glioblastoma: GFAP, OLIG2, copy-number plot, methylation.' },
  { id: 'hgm', name: 'Glioma, IDH or H3 mutant', n: 44, fam: 'glioma', clue: 'IDH 17, H3 G34 17, H3 K27 10. Three antibodies to the mutant proteins find most of them.' },
  { id: 'foxr2', name: 'CNS neuroblastoma, FOXR2', n: 44, fam: 'embryonal', clue: 'OLIG2 and synaptophysin both positive, 1q gain in 43 of 44.' },
  { id: 'etmr', name: 'ETMR', n: 36, fam: 'embryonal', clue: 'LIN28A positive in 17 of 17 tested, C19MC amplicon in 33 of 36.' },
  { id: 'epn', name: 'Ependymoma', n: 15, fam: 'glioma', clue: 'Supratentorial. L1CAM or p65, then the ZFTA fusion.' },
  { id: 'atrt', name: 'AT/RT', n: 14, fam: 'embryonal', clue: 'INI1 lost; SMARCB1 changed in 14 of 14.' },
  { id: 'cic', name: 'CIC-rearranged sarcoma', n: 12, fam: 'other', clue: 'CIC::NUTM1 fusion, NUTM1 stain positive.' },
  { id: 'mn1', name: 'Astroblastoma, MN1-altered', n: 11, fam: 'glioma', clue: 'Mostly girls. MN1::BEND2 fusion, pale hyaline vessels.' },
  { id: 'mb', name: 'Medulloblastoma', n: 11, fam: 'embryonal', clue: 'Matched medulloblastoma without a known cerebellar lesion: look for one.' },
  { id: 'bcor', name: 'Tumor with BCOR ITD', n: 10, fam: 'embryonal', clue: 'BCOR stain positive, tandem duplication in the last exon.' },
  { id: 'pin', name: 'Pineal tumor', n: 8, fam: 'embryonal', clue: 'The site was the clue.' },
  { id: 'rest', name: 'Ewing, plexus, PXA, meningioma', n: 9, fam: 'other', clue: 'Ewing sarcoma 5, choroid plexus carcinoma 2, PXA 1, meningioma 1.' },
  { id: 'nos', name: 'Not placed, or normal tissue', n: 53, fam: 'none', clue: '50 matched no group, 3 were normal brain. Today: CNS embryonal tumor, NOS or NEC, and only after all tests.' },
];
export const pnetSum = () => PNET.reduce((s, p) => s + p.n, 0);

export const TESTS: SelfTest[] = [
  ['em: PNET groups add up to 323', pnetSum(), 323, 0],
  ['em: known entities 61%', ((323 - 77 - 50) / 323) * 100 - 0, 60.7, 0.1],
  ['em: GAB1 and YAP1 read as SHH', readPanel({ bcat: false, yap1: true, gab1: true }) === 'shh' ? 1 : 0, 1, 0],
  ['em: YAP1 alone is not a group', readPanel({ bcat: false, yap1: true, gab1: false }) === 'odd' ? 1 : 0, 1, 0],
  ['em: metastatic group 3 very high', risk({ group: 'g3', met: true, tp53: false, mycn: false, myc: false, residual: 0, lca: false, chr: false }).risk === 'very high' ? 1 : 0, 1, 0],
  ['em: group 4 with chr 11 loss low', risk({ group: 'g4', met: false, tp53: false, mycn: false, myc: false, residual: 0, lca: false, chr: true }).risk === 'low' ? 1 : 0, 1, 0],
  ['em: 5 mitoses, NF kept = 2', jouvet(5, true, false, false), 2, 0],
  ['em: 6 mitoses = 3', jouvet(6, true, false, false), 3, 0],
  ['em: 2 mitoses, NF lost = 3', jouvet(2, false, false, false), 3, 0],
  ['em: AFP 15 secretes by COG only', (secreting(15, 0, 'cog').any ? 1 : 0) - (secreting(15, 0, 'siop').any ? 1 : 0), 1, 0],
  ['em: hCG 70 secretes by SIOP only', (secreting(0, 70, 'siop').any ? 1 : 0) - (secreting(0, 70, 'cog').any ? 1 : 0), 1, 0],
  ['em: LIN28A in AT/RT 12%', (LIN28A[1][1] / LIN28A[1][2]) * 100, 12, 0],
  ['em: group 4 metastatic 40%', ((30 + 35 + 36) / (75 + 86 + 94)) * 100, 39.6, 0.1],
  ['em: boy of 15, solid: germinoma first', pinealRank({ age: 15, male: true, rb: false, cystOnly: false })[0].id === 'germinoma' ? 1 : 0, 1, 0],
];

/** Which test names which group in the old CNS-PNET pile. */
export const PNET_TESTS: { id: string; l: string; hits: string[] }[] = [
  { id: 'scan', l: 'Look at the scan again', hits: ['mb', 'pin'] }, { id: 'ini1', l: 'INI1', hits: ['atrt'] }, { id: 'lin', l: 'LIN28A, then C19MC', hits: ['etmr'] }, { id: 'mut', l: 'IDH1, H3 G34R, H3 K27M', hits: ['hgm'] },
  { id: 'ol', l: 'OLIG2 with synaptophysin, then FOXR2', hits: ['foxr2'] }, { id: 'bcor', l: 'BCOR', hits: ['bcor'] }, { id: 'fus', l: 'RNA fusions: CIC, MN1, ZFTA', hits: ['cic', 'mn1', 'epn'] }, { id: 'meth', l: 'Methylation profile', hits: ['hgg', 'rest'] },
];
export const pnetLeft = (done: string[]) => PNET.filter((p) => !PNET_TESTS.some((t) => done.includes(t.id) && t.hits.includes(p.id)));
