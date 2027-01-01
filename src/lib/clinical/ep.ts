import { rng } from '@/lib/skin';
import type { SelfTest } from './types';

/** one glass is 720 by 540 micrometers */
export const GLASS_MM2 = 0.72 * 0.54;
/** ten fields of 0.23 square millimeters */
export const TEN_FIELDS = 2.3;
export const pick = <T,>(R: () => number, a: readonly T[]): T => a[Math.min(a.length - 1, Math.floor(R() * a.length))];

/* ── the groups ── */
export type Site = 'st' | 'pf' | 'sp';
export type GroupId = 'zfta' | 'yap1' | 'stse' | 'pfa' | 'pfb' | 'pfse' | 'spep' | 'mpe' | 'spse';
export interface Group { id: GroupId; l: string; site: Site; n: number; med: number; lo: number; hi: number; pfs5?: number; os10?: number; slide: string; key: string; event: string; grade: string; clue: string }
/** numbers of tumors and ages: 500-tumor cohort. Outcome: 2,023-tumor cohort. Subependymoma ranges are for all three sites together. */
export const GROUPS: Group[] = [
  { id: 'zfta', l: 'ZFTA-fused', site: 'st', n: 88, med: 8, lo: 0, hi: 69, pfs5: 48, os10: 62, slide: 'epend-zfta', key: 'l1cam', event: 'ZFTA fused, mostly to RELA. Chromosome 11 is often shattered.', grade: 'no fixed WHO grade', clue: 'Clear cells, branching capillaries, calcium. L1CAM on the membrane, p65 in the nucleus.' },
  { id: 'yap1', l: 'YAP1-fused', site: 'st', n: 13, med: 1.4, lo: 0, hi: 51, slide: 'ep-yap1', key: 'ema', event: 'YAP1 fused, usually to MAMLD1. Quiet genome.', grade: 'no fixed WHO grade', clue: 'EMA dots in all, pink granular bodies in about half. L1CAM and p65 stay negative.' },
  { id: 'stse', l: 'Subependymoma, cerebrum', site: 'st', n: 21, med: 40, lo: 22, hi: 76, slide: 'subependymoma', key: 'gfap', event: 'Few copy changes.', grade: 'WHO grade 1', clue: 'Huddles of nuclei in a fibrillary field, in a lateral ventricle.' },
  { id: 'pfa', l: 'Group PFA', site: 'pf', n: 240, med: 3, lo: 0, hi: 51, pfs5: 42, os10: 56, slide: 'epend-pfa', key: 'k27me3', event: 'EZHIP is switched on and blocks the enzyme that writes H3K27me3. Quiet genome.', grade: 'no fixed WHO grade', clue: 'H3K27me3 gone from tumor nuclei, kept in vessels.' },
  { id: 'pfb', l: 'Group PFB', site: 'pf', n: 51, med: 30, lo: 10, hi: 65, pfs5: 77, os10: 86, slide: 'ep-pfb', key: 'k27me3', event: 'Whole chromosomes gained and lost, often 6 and 22q.', grade: 'no fixed WHO grade', clue: 'H3K27me3 kept. Only a methylation profile proves this group.' },
  { id: 'pfse', l: 'Subependymoma, fourth ventricle', site: 'pf', n: 33, med: 59, lo: 22, hi: 76, pfs5: 82, slide: 'subependymoma', key: 'gfap', event: 'Chromosome 6 loss is frequent. Chromosome 6 loss or a TERT promoter mutation shortens the time to relapse.', grade: 'WHO grade 1', clue: 'Middle-aged or older adult, floor of the fourth ventricle.' },
  { id: 'spep', l: 'Spinal ependymoma', site: 'sp', n: 21, med: 41, lo: 11, hi: 59, pfs5: 84, slide: 'cord-epend', key: 'ema', event: 'NF2 and chromosome 22q lost (19 of 21).', grade: 'WHO grade 2, rarely 3', clue: 'Calm, sharply edged, inside the cord.' },
  { id: 'mpe', l: 'Myxopapillary', site: 'sp', n: 26, med: 32, lo: 9, hi: 66, pfs5: 68, slide: 'myxopapillary', key: 'gfap', event: 'No driver gene known. HOXB13 is on.', grade: 'WHO grade 2 since 2021', clue: 'Mucin round glassy vessels, at the filum.' },
  { id: 'spse', l: 'Subependymoma, cord', site: 'sp', n: 7, med: 49, lo: 22, hi: 76, slide: 'subependymoma', key: 'gfap', event: 'Partial loss of chromosome 6.', grade: 'WHO grade 1', clue: 'Off-center in the neck or chest cord.' },
];
export const cohort = GROUPS.reduce((s, g) => s + g.n, 0);
/** groups whose observed age range holds this age, at this site */
export const fitsAge = (age: number, site?: Site) => GROUPS.filter((g) => age >= g.lo && age <= g.hi && (!site || g.site === site));

/* PFA by chromosome arm: 5-year figures, percent */
export const PFA_RISK = { none: { pfs: 49, os: 74 }, q1: { pfs: 28, os: 47 }, q6: { pfs: 26, os: 61 }, both: { pfs: 10, os: 33 } } as const;
export const pfaRisk = (gain1q: boolean, loss6q: boolean) => PFA_RISK[gain1q && loss6q ? 'both' : gain1q ? 'q1' : loss6q ? 'q6' : 'none'];
/** of 100 patients: free of relapse, relapsed but alive, died */
export const split = (pfs: number, os: number): [number, number, number] => { const o = Math.min(100, Math.max(0, os)), p = Math.min(o, Math.max(0, pfs)); return [p, o - p, 100 - o]; };

/* ── work-up of an unknown ependymoma ── */
export type TestId = 'k27me3' | 'l1cam' | 'p65' | 'fusion' | 'meth';
export type Dx = 'zfta' | 'yap1' | 'pfa' | 'pfb' | 'nos';
export interface EpCase { truth: 'zfta' | 'yap1' | 'pfa' | 'pfb'; site: Site; age: string; sex: string; slide: string; l1: boolean; p65: boolean }
export function epCase(seed: number): EpCase {
  const R = rng(seed * 31 + 7); const truth = pick(R, ['zfta', 'pfa', 'pfb', 'yap1', 'zfta', 'pfa', 'pfb'] as const); const g = (a: number, b: number) => Math.round(a + R() * (b - a));
  const yr = truth === 'zfta' ? g(4, 16) : truth === 'pfa' ? g(1, 7) : truth === 'pfb' ? g(14, 48) : 0; const mo = truth === 'yap1' ? g(6, 23) : 0;
  return { truth, site: truth === 'zfta' || truth === 'yap1' ? 'st' : 'pf', age: mo ? `${mo}-month-old` : `${yr}-year-old`, sex: R() < (truth === 'yap1' ? 0.13 : 0.55) ? (yr > 17 ? 'man' : 'boy') : yr > 17 ? 'woman' : 'girl', slide: truth === 'zfta' ? (R() < 0.5 ? 'epend-zfta' : 'epend-clear') : truth === 'yap1' ? 'ep-yap1' : truth === 'pfa' ? 'epend-pfa' : 'ep-pfb', l1: truth === 'zfta', p65: truth === 'zfta' && R() < 0.63 };
}
/** the most you may write with the tests in hand */
export function mayWrite(c: EpCase, done: readonly TestId[]): Dx {
  const has = (t: TestId) => done.includes(t);
  if (has('meth')) return c.truth; if (c.site === 'pf') return has('k27me3') && c.truth === 'pfa' ? 'pfa' : 'nos';
  return has('fusion') ? c.truth : 'nos';
}

/* ── H3K27me3 ── */
export type K27 = 'lost' | 'kept' | 'repeat';
/** a tumor counts as positive when more than 80% of its nuclei stain; a blank control voids the slide */
export const k27Read = (percent: number, control: boolean): K27 => (!control ? 'repeat' : percent > 80 ? 'kept' : 'lost');
export interface K27Slide { keep: number; control: boolean; right: K27 }
export function k27Slide(seed: number): K27Slide { const R = rng(seed * 53 + 3); const u = R(); const control = u > 0.22; const keep = !control ? 0 : u < 0.6 ? pick(R, [0, 0.01, 0.03, 0.12]) : pick(R, [0.93, 0.97, 1]); return { keep, control, right: k27Read(keep * 100, control) }; }

/* ── a tube cut at an angle ── */
/** length over width of a cut tube; 90 degrees = straight across */
export const cutRatio = (deg: number) => 1 / Math.sin((Math.min(90, Math.max(8, deg)) * Math.PI) / 180);

/* ── tumors of the spinal canal ── */
export type Place = 'cord' | 'beside' | 'outside';
export type Level = 'neck' | 'chest' | 'conus' | 'filum';
export interface SpineTumor { id: string; l: string; slide: string; stain: string; clue: string; topic: string }
export const SPINE: Record<string, SpineTumor> = {
  epend: { id: 'epend', l: 'Spinal ependymoma', slide: 'cord-epend', stain: 'ema', clue: 'Central in the cord, sharp edge. Pseudorosettes, EMA dots, OLIG2 negative.', topic: 'spinal-ependymoma' },
  mycn: { id: 'mycn', l: 'MYCN-amplified ependymoma', slide: 'ep-mycn', stain: 'ki67', clue: 'Large, often outside the cord and already spread. Test MYCN when the tumor looks high grade.', topic: 'spinal-ependymoma' },
  astro: { id: 'astro', l: 'Pilocytic astrocytoma', slide: 'pilo', stain: 'gfap', clue: 'Rosenthal fibers and microcysts, off-center in the cord.', topic: 'pilocytic' },
  dmg: { id: 'dmg', l: 'Diffuse midline glioma', slide: 'astro3', stain: 'gfap', clue: 'Creeps between axons. Order H3 K27M for every high-grade cord glioma.', topic: 'midline-glioma' },
  hb: { id: 'hb', l: 'Hemangioblastoma', slide: 'hemangioblastoma', stain: 'inhibin', clue: 'Foamy cells in a vessel net, inhibin positive. Ask about von Hippel-Lindau disease.', topic: 'dura-others' },
  sub: { id: 'sub', l: 'Subependymoma', slide: 'subependymoma', stain: 'gfap', clue: 'Huddled nuclei in a fibrillary field, off-center.', topic: 'spinal-ependymoma' },
  schw: { id: 'schw', l: 'Schwannoma', slide: 'schwann', stain: 's100', clue: 'On a nerve root, can pass through the foramen like a dumbbell. SOX10 and S100.', topic: 'schwannoma' },
  men: { id: 'men', l: 'Meningioma', slide: 'mening-psammoma', stain: 'sstr2', clue: 'On the dura, often full of psammoma bodies. In a child think of clear cell type.', topic: 'meningioma' },
  mpe: { id: 'mpe', l: 'Myxopapillary ependymoma', slide: 'myxopapillary', stain: 'gfap', clue: 'Sausage at the filum with mucin and papillae. Image the whole neuraxis.', topic: 'spinal-ependymoma' },
  para: { id: 'para', l: 'Cauda equina neuroendocrine tumor', slide: 'ep-para', stain: 'chromo', clue: 'Cell balls. Chromogranin and keratin positive, GATA3 negative.', topic: 'spinal-ependymoma' },
  drop: { id: 'drop', l: 'Seeding from a brain tumor', slide: 'medullo', stain: 'syn', clue: 'Coating or nodules on roots. Look at the posterior fossa.', topic: 'medulloblastoma' },
  blast: { id: 'blast', l: 'Neuroblastoma or Ewing sarcoma growing in', slide: 'ep-blast', stain: 'syn', clue: 'Small dark round cells. Fibrils, Homer Wright rosettes and synaptophysin speak for neuroblastoma; CD99 and an EWSR1 fusion for Ewing sarcoma.', topic: 'spinal-ependymoma' },
  met: { id: 'met', l: 'Metastasis', slide: 'mn-dural-met', stain: 'ck', clue: 'The usual tumor outside the dura, with the vertebra involved.', topic: 'metastasis' },
};
export interface Setting { place: Place; level: Level; child: boolean; nf2: boolean; vhl: boolean }
/** likely tumors, first = think of it first. Order follows the cohorts named in the sources; it is not a probability. */
export function spineList(s: Setting): string[] {
  let a: string[];
  if (s.place === 'outside') a = s.child ? ['blast', 'met', 'schw'] : ['met', 'schw', 'men'];
  else if (s.place === 'cord') a = s.child ? ['astro', 'epend', 'dmg', 'hb'] : ['epend', 'astro', 'hb', 'dmg', 'sub'];
  else if (s.level === 'filum') a = s.child ? ['mpe', 'schw', 'drop'] : ['mpe', 'schw', 'para', 'men'];
  else a = s.child ? ['drop', 'schw', 'men', 'mycn'] : ['men', 'schw', 'mycn'];
  const first = (id: string) => { a = [id, ...a.filter((x) => x !== id)]; };
  if (s.vhl && s.place === 'cord') first('hb');
  if (s.nf2) { if (s.place === 'cord') first('epend'); else if (s.place === 'beside') { first('men'); first('schw'); } else first('schw'); }
  return a;
}

/* ── the filum duel ── */
export type Filum = 'mpe' | 'para' | 'schw';
export const FILUM: Filum[] = ['mpe', 'para', 'schw'];
export type FStain = 'gfap' | 's100' | 'chromo' | 'ck' | 'ema' | 'sox10';
/** + positive, - negative, p partly */
export const PANEL: Record<FStain, Record<Filum, '+' | '-' | 'p'>> = { gfap: { mpe: '+', para: '-', schw: 'p' }, s100: { mpe: '+', para: 'p', schw: '+' }, chromo: { mpe: '-', para: '+', schw: '-' }, ck: { mpe: 'p', para: '+', schw: '-' }, ema: { mpe: '-', para: '-', schw: '-' }, sox10: { mpe: '-', para: 'p', schw: '+' } };
/** tumors that still fit the results seen */
export const stillFits = (truth: Filum, done: readonly FStain[]): Filum[] => FILUM.filter((f) => done.every((s) => PANEL[s][f] === PANEL[s][truth]));

/* ── choroid plexus ── */
export interface PlexIn { mitoses: number; mm2: number; dense: boolean; pleo: boolean; blurred: boolean; necrosis: boolean }
export type PlexDx = 'cpp' | 'atypical' | 'cpc';
export const perTen = (n: number, mm2: number) => (mm2 > 0 ? (n / mm2) * TEN_FIELDS : 0);
export const plexFeatures = (p: PlexIn) => [perTen(p.mitoses, p.mm2) > 5, p.dense, p.pleo, p.blurred, p.necrosis].filter(Boolean).length;
/** 4 of 5 features make carcinoma; else 2 or more mitoses in ten fields make atypical */
export const plexGrade = (p: PlexIn): PlexDx => (plexFeatures(p) >= 4 ? 'cpc' : Math.round(perTen(p.mitoses, p.mm2)) >= 2 ? 'atypical' : 'cpp');
export interface PlexCase extends PlexIn { per: number[]; truth: PlexDx }
/** a tumor spread over six glasses (2.33 square millimeters) */
export function plexCase(seed: number): PlexCase {
  const R = rng(seed * 71 + 13); const u = R(); const kind: PlexDx = u < 0.3 ? 'cpp' : u < 0.65 ? 'atypical' : 'cpc'; const total = kind === 'cpp' ? Math.floor(R() * 2) : kind === 'atypical' ? 2 + Math.floor(R() * 4) : 7 + Math.floor(R() * 8);
  const per = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < total; i++) per[Math.floor(R() * 6)]++;
  const all = { dense: true, pleo: true, blurred: true, necrosis: true }; const f = kind === 'cpc' ? { ...all } : { dense: kind === 'atypical' && R() < 0.5, pleo: kind === 'atypical' && R() < 0.3, blurred: false, necrosis: kind === 'atypical' && R() < 0.2 };
  if (kind === 'cpc' && R() < 0.5) { if (R() < 0.5) f.necrosis = false; else f.pleo = false; }
  const c: PlexIn = { mitoses: total, mm2: 6 * GLASS_MM2, ...f }; return { ...c, per, truth: plexGrade(c) };
}

/* ── who gets germline TP53 testing ── */
export type Tum = 'cpc' | 'cpp' | 'acc' | 'rmsan' | 'breast' | 'osteo' | 'sts' | 'cns' | 'colon' | 'lung' | 'thyroid';
export const TUM: Record<Tum, string> = { cpc: 'choroid plexus carcinoma', cpp: 'choroid plexus papilloma', acc: 'adrenocortical carcinoma', rmsan: 'rhabdomyosarcoma, embryonal anaplastic', breast: 'breast cancer', osteo: 'osteosarcoma', sts: 'soft tissue sarcoma', cns: 'glioma', colon: 'colon cancer', lung: 'lung cancer', thyroid: 'thyroid cancer' };
const CORE: Tum[] = ['cpc', 'cpp', 'acc', 'rmsan', 'breast', 'osteo', 'sts', 'cns'];
export interface Relative { who: string; tumor: Tum; age: number }
export interface Family { tumor: Tum; age: number; second?: { tumor: Tum; age: number }; relatives: Relative[] }
export interface Flag { test: boolean; rule: 'rare' | 'breast' | 'multi' | 'family' | 'none'; by?: string }
export function tp53Flag(f: Family): Flag {
  if (f.tumor === 'cpc' || f.tumor === 'acc' || f.tumor === 'rmsan') return { test: true, rule: 'rare' };
  if (f.tumor === 'breast' && f.age < 31) return { test: true, rule: 'breast' };
  const core = CORE.includes(f.tumor);
  if (f.second && core && CORE.includes(f.second.tumor) && !(f.tumor === 'breast' && f.second.tumor === 'breast') && Math.min(f.age, f.second.age) < 46) return { test: true, rule: 'multi' };
  const r = core && f.age < 46 ? f.relatives.find((x) => CORE.includes(x.tumor) && x.age < 56 && !(f.tumor === 'breast' && x.tumor === 'breast')) : undefined;
  return r ? { test: true, rule: 'family', by: r.who } : { test: false, rule: 'none' };
}
const KIN = ['mother', 'father', 'aunt', 'uncle', 'grandmother', 'grandfather'];
export function familyCase(seed: number): Family {
  const R = rng(seed * 41 + 5); const g = (a: number, b: number) => Math.round(a + R() * (b - a)); const t = pick(R, ['cpc', 'cpp', 'cpc', 'osteo', 'acc', 'breast', 'sts', 'cpp', 'cns', 'rmsan'] as const);
  const age = t === 'cpc' ? g(1, 6) : t === 'cpp' ? g(1, 9) : t === 'acc' ? g(1, 12) : t === 'rmsan' ? g(2, 9) : t === 'osteo' ? g(11, 17) : t === 'breast' ? pick(R, [27, 29, 34, 38, 52]) : t === 'sts' ? g(8, 44) : g(5, 40);
  const n = t === 'cpc' ? Math.floor(R() * 2) : Math.floor(R() * 3); const names = [...KIN]; const relatives: Relative[] = [];
  for (let i = 0; i < n; i++) { const k = names.splice(Math.floor(R() * names.length), 1)[0]; const old = k.startsWith('grand'); const tumor = k === 'father' || k === 'uncle' || k === 'grandfather' ? pick(R, ['lung', 'osteo', 'colon', 'sts'] as const) : pick(R, ['breast', 'colon', 'thyroid', 'sts'] as const); relatives.push({ who: k, tumor, age: tumor === 'osteo' ? g(14, 26) : tumor === 'lung' || tumor === 'colon' ? g(58, 74) : old ? g(49, 72) : g(28, 52) }); }
  return { tumor: t, age, relatives };
}

const six = 6 * GLASS_MM2; const plain = { dense: false, pleo: false, blurred: false, necrosis: false };
export const TESTS: SelfTest[] = [
  ['the nine groups add up to 500 tumors', cohort, 500, 0],
  ['PFA with 1q gain and 6q loss: 33 of 100 alive at 5 years', pfaRisk(true, true).os, 33, 0],
  ['split 28 and 47: 19 relapsed but alive', split(28, 47)[1], 19, 0],
  ['six glasses make 2.33 square millimeters', six, 2.3328, 0.0001],
  ['2 mitoses in six glasses: atypical', plexGrade({ mitoses: 2, mm2: six, ...plain }) === 'atypical' ? 1 : 0, 1, 0],
  ['1 mitosis in six glasses: papilloma', plexGrade({ mitoses: 1, mm2: six, ...plain }) === 'cpp' ? 1 : 0, 1, 0],
  ['9 mitoses, dense, pleomorphic, blurred: 4 of 5, carcinoma', plexGrade({ mitoses: 9, mm2: six, dense: true, pleo: true, blurred: true, necrosis: false }) === 'cpc' ? 1 : 0, 1, 0],
  ['9 mitoses alone are not carcinoma', plexGrade({ mitoses: 9, mm2: six, ...plain }) === 'atypical' ? 1 : 0, 1, 0],
  ['a tube cut at 30 degrees looks twice as long as wide', cutRatio(30), 2, 0.0001],
  ['80 percent positive nuclei still count as lost', k27Read(80, true) === 'lost' ? 1 : 0, 1, 0],
  ['CPC at 2 years, no family history: test', tp53Flag({ tumor: 'cpc', age: 2, relatives: [] }).test ? 1 : 0, 1, 0],
  ['papilloma at 2 years, no family history: no rule met', tp53Flag({ tumor: 'cpp', age: 2, relatives: [] }).test ? 1 : 0, 0, 0],
  ['osteosarcoma at 14 and mother with breast cancer at 38: test', tp53Flag({ tumor: 'osteo', age: 14, relatives: [{ who: 'mother', tumor: 'breast', age: 38 }] }).test ? 1 : 0, 1, 0],
  ['chromogranin alone leaves one tumor if positive', stillFits('para', ['chromo']).length, 1, 0],
  ['S100 alone cannot split myxopapillary from schwannoma', stillFits('mpe', ['s100']).length, 2, 0],
];
