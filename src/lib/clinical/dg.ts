// Neurodegeneration: scoring rules, staging and small models. Every cut is listed with its source in verified-dg.md.
import { rng } from '@/lib/skin';
import type { SelfTest } from './types';

/* ── Alzheimer: the ABC table (NIA-AA 2012) ── */
export type Lvl = 'not' | 'low' | 'mid' | 'high';
export const LVL: Record<Lvl, string> = { not: 'No Alzheimer change', low: 'Low', mid: 'Intermediate', high: 'High' };
export const aOf = (thal: number) => (thal <= 0 ? 0 : thal <= 2 ? 1 : thal === 3 ? 2 : 3);
export const bOf = (braak: number) => (braak <= 0 ? 0 : braak <= 2 ? 1 : braak <= 4 ? 2 : 3);
export function adnc(a: number, b: number, c: number): Lvl {
  if (a <= 0) return 'not'; if (b <= 1) return 'low'; if (a === 1) return c >= 2 ? 'mid' : 'low'; if (a === 2) return 'mid'; return b === 3 && c >= 2 ? 'high' : 'mid';
}
export const CERAD = ['none', 'sparse', 'moderate', 'frequent'];
export const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI'];
/** amyloid field regions, in the order they fill (Thal 2002) */
export const AB_SITES: { id: string; l: string; from: number; map: string[] }[] = [
  { id: 'ctx', l: 'Neocortex', from: 1, map: ['frontal', 'parietal', 'temporal', 'occipital', 'insula'] }, { id: 'hip', l: 'Hippocampus and entorhinal', from: 2, map: ['hippocampus', 'entorhinal', 'cingulate', 'amygdala'] },
  { id: 'str', l: 'Striatum', from: 3, map: ['caudate', 'putamen', 'thalamus', 'hypothalamus'] }, { id: 'mid', l: 'Midbrain', from: 4, map: ['midbrain', 'nigra', 'medulla'] }, { id: 'cbl', l: 'Cerebellum', from: 5, map: ['cerebellum', 'pons'] },
];
/** tangle regions, by Braak pair */
export const TAU_SITES: { id: string; l: string; from: number; map: string[] }[] = [
  { id: 'ent', l: 'Transentorhinal', from: 1, map: ['entorhinal'] }, { id: 'lim', l: 'Hippocampus, fusiform', from: 3, map: ['hippocampus', 'amygdala', 'insula'] }, { id: 'assoc', l: 'Association neocortex', from: 5, map: ['temporal', 'frontal', 'parietal', 'cingulate'] }, { id: 'vis', l: 'Primary visual cortex', from: 6, map: ['occipital'] },
];
export interface Brain { thal: number; braak: number; c: number; a: number; b: number; lvl: Lvl; age: number; sex: string }
/** a made-up brain with a believable mix of the three scores; some are deliberately out of step */
export function adBrain(seed: number): Brain {
  const R = rng(seed * 31 + 5); const t = R(); const k = R(); const thal = k < 0.12 ? 0 : Math.min(5, 1 + Math.floor(t * 5)); const odd = R() < 0.25;
  const braak = k < 0.12 ? 1 + Math.floor(R() * 4) : odd ? 1 + Math.floor(R() * 6) : Math.min(6, Math.max(1, Math.round(thal * 1.15 + R() * 1.6 - 0.6))); const c = thal === 0 ? 0 : Math.min(3, Math.max(0, Math.round((thal + braak) / 3.4 + R() * 1.2 - 0.8)));
  const a = aOf(thal), b = bOf(braak); return { thal, braak, c, a, b, lvl: adnc(a, b, c), age: 66 + Math.floor(R() * 29), sex: R() < 0.5 ? 'woman' : 'man' };
}
export const adLine = (x: Brain) => `Alzheimer disease neuropathologic change: A${x.a}, B${x.b}, C${x.c} (${LVL[x.lvl].toLowerCase()}).`;
/** shares measured at autopsy */
export const AGE_BARS: { l: string; hue: number; v: [number, number] }[] = [{ l: 'Tangles, Braak III or more', hue: 28, v: [70, 78] }, { l: 'Microinfarcts', hue: 0, v: [40, 47] }, { l: 'Lewy bodies', hue: 200, v: [19, 20] }, { l: 'Hippocampal sclerosis', hue: 285, v: [7, 13] }];
/** plaques: 4 of 100 in the 40s, 75 of 100 in the 90s (Braak 2011); the line between is drawn, not measured */
export const plaqueShare = (age: number) => (age < 40 ? 0 : Math.round(Math.min(75, Math.max(4, 4 + ((age - 45) / 50) * 71))));
export const ROSMAP: { id: string; l: string; p: number; hue: number }[] = [{ id: 'ad', l: 'Alzheimer change', p: 65.3, hue: 46 }, { id: 'mac', l: 'Infarct seen by eye', p: 36, hue: 0 }, { id: 'caa', l: 'Amyloid angiopathy', p: 35.8, hue: 330 }, { id: 'tdp', l: 'TDP-43', p: 34.9, hue: 340 }, { id: 'ath', l: 'Atherosclerosis', p: 33.2, hue: 20 }, { id: 'art', l: 'Arteriolosclerosis', p: 31.3, hue: 15 }, { id: 'mic', l: 'Microinfarct', p: 30, hue: 350 }, { id: 'lew', l: 'Neocortical Lewy bodies', p: 13.3, hue: 200 }, { id: 'hs', l: 'Hippocampal sclerosis', p: 10.4, hue: 285 }];
export const draw90 = (seed: number) => { const R = rng(seed * 53 + 9); return ROSMAP.filter((x) => R() * 100 < x.p).map((x) => x.id); };

/* ── TDP-43 in the old: LATE-NC (2023) ── */
export const lateStage = (amy: boolean, hip: boolean, mfg: boolean, threadsOnly = false) => (!amy && !hip && !mfg ? '0' : threadsOnly && !mfg && !(amy && hip) ? '1c' : mfg && amy && hip ? '3' : amy && hip ? '2' : amy ? '1a' : hip ? '1b' : 'unusual');

/* ── Lewy pathology consensus 2021: presence only ── */
export type SynSite = 'bulb' | 'dmv' | 'nigra' | 'amygdala' | 'mtl' | 'cing' | 'front' | 'par';
export const SYN_SITES: { id: SynSite; l: string; map: string[] }[] = [{ id: 'bulb', l: 'Olfactory bulb', map: [] }, { id: 'dmv', l: 'Vagal nucleus', map: ['medulla', 'vagus'] }, { id: 'nigra', l: 'Nigra', map: ['nigra', 'midbrain'] }, { id: 'amygdala', l: 'Amygdala', map: ['amygdala'] }, { id: 'mtl', l: 'Medial temporal cortex', map: ['entorhinal'] }, { id: 'cing', l: 'Cingulate', map: ['cingulate'] }, { id: 'front', l: 'Frontal cortex', map: ['frontal'] }, { id: 'par', l: 'Parietal cortex', map: ['parietal'] }];
export type Lpc = 'none' | 'bulb' | 'amygdala' | 'stem' | 'limbic' | 'neo';
export const LPC: Record<Lpc, string> = { none: 'No Lewy pathology', bulb: 'Olfactory only', amygdala: 'Amygdala predominant', stem: 'Brainstem', limbic: 'Limbic', neo: 'Neocortical' };
export function lpc(on: SynSite[]): Lpc { const h = (x: SynSite) => on.includes(x); return h('front') || h('par') ? 'neo' : h('mtl') || h('cing') ? 'limbic' : h('dmv') || h('nigra') ? 'stem' : h('amygdala') ? 'amygdala' : h('bulb') ? 'bulb' : 'none'; }
export function synCase(seed: number): { on: SynSite[]; dx: Lpc } {
  const R = rng(seed * 17 + 2); const t: Lpc[] = ['neo', 'stem', 'limbic', 'amygdala', 'bulb', 'neo', 'limbic', 'stem', 'none']; const want = t[Math.floor(R() * t.length)]; const on: SynSite[] = []; const add = (x: SynSite, p = 1) => { if (R() < p && !on.includes(x)) on.push(x); };
  if (want !== 'none') add('bulb', want === 'bulb' ? 1 : 0.85); if (want === 'amygdala') add('amygdala'); if (want === 'stem' || want === 'limbic' || want === 'neo') { add('dmv', 0.9); add('nigra', want === 'stem' ? 1 : 0.9); add('amygdala', want === 'stem' ? 0.3 : 0.96); }
  if (want === 'limbic') { add('mtl', 0.9); add('cing', on.includes('mtl') ? 0.6 : 1); } if (want === 'neo') { add('mtl', 0.95); add('cing', 0.95); add('front', 0.85); add('par', on.includes('front') ? 0.5 : 1); } return { on, dx: lpc(on) };
}
/** share of pigmented neurons left, years from the first movement sign. Anchors: 48% lost overall and 68% in the lateral ventral tier at onset, 45% of the rest lost over the next ten years, lateral ventral average 91% lost (Fearnley and Lees 1991); about 5 silent years. */
export const nigraLeft = (yr: number) => (yr <= -5 ? 1 : yr <= 0 ? Math.pow(0.52, (yr + 5) / 5) : 0.52 * Math.pow(0.55, yr / 10));
export const ventralLeft = (yr: number) => (yr <= -5 ? 1 : yr <= 0 ? Math.pow(0.32, (yr + 5) / 5) : 0.32 * Math.pow(0.28125, yr / 10));
/** age alone: 4.7% of the pigmented neurons per decade, from age 20 */
export const nigraAge = (age: number) => Math.max(0, 1 - 0.047 * Math.max(0, (age - 20) / 10));

/* ── tau ── */
export type Tau = 'ad' | 'psp' | 'cbd' | 'pick' | 'agd' | 'part';
export const TAU: Record<Tau, { l: string; iso: '3R+4R' | '4R' | '3R'; bands: number[]; frag?: number; fold: string; clue: string }> = {
  ad: { l: 'Alzheimer disease', iso: '3R+4R', bands: [60, 64, 68], fold: 'Alzheimer fold', clue: 'Flame-shaped tangles and threads with cored amyloid plaques.' },
  part: { l: 'PART', iso: '3R+4R', bands: [60, 64, 68], fold: 'the same Alzheimer fold', clue: 'Flame-shaped tangles and threads, and no amyloid.' },
  psp: { l: 'PSP', iso: '4R', bands: [64, 68], frag: 33, fold: 'three-layer PSP fold', clue: 'Stars of tau that start at the nucleus (tufted astrocytes) and round tangles.' },
  cbd: { l: 'CBD', iso: '4R', bands: [64, 68], frag: 37, fold: 'four-layer CBD fold', clue: 'Rings of short stubs with an empty middle (astrocytic plaques) and a mat of threads.' },
  agd: { l: 'Argyrophilic grain disease', iso: '4R', bands: [64, 68], fold: 'four-layer fold, like CBD', clue: 'Thousands of short spindles and commas between the cells.' },
  pick: { l: 'Pick disease', iso: '3R', bands: [60, 64], fold: 'Pick fold', clue: 'Round, smooth balls in neurons and granule cells, 3-repeat only.' },
};
export const TAUS: Tau[] = ['ad', 'psp', 'cbd', 'pick', 'agd', 'part'];
export const tauCase = (seed: number): Tau => { const R = rng(seed * 41 + 7); R(); return TAUS[Math.floor(R() * 6)]; };
export const pspOk = (nft: number, astroCx: boolean, astroPut: boolean) => nft >= 2 && (astroCx || astroPut);

/* ── TDP-43 ── */
export type Tdp = 'a' | 'b' | 'c' | 'd';
export const TDP: Record<Tdp, { l: string; look: string; gene: string; clinic: string }> = {
  a: { l: 'Type A', look: 'Layer 2: compact inclusions and many short threads, some lens-shaped nuclear inclusions.', gene: 'GRN; also C9orf72, TBK1', clinic: 'Behavioral variant or nonfluent aphasia' },
  b: { l: 'Type B', look: 'All layers: granular inclusions in cell bodies, few threads.', gene: 'C9orf72, TBK1', clinic: 'Behavioral variant, often with ALS' },
  c: { l: 'Type C', look: 'Long, thick, winding threads, hardly any inclusions in cell bodies.', gene: 'Usually none', clinic: 'Semantic variant aphasia' },
  d: { l: 'Type D', look: 'Many lens-shaped inclusions inside nuclei and short threads.', gene: 'VCP', clinic: 'Inclusion body myopathy with Paget disease of bone and dementia' },
};
export const tdpCase = (seed: number): Tdp => { const R = rng(seed * 29 + 3); R(); return (['a', 'b', 'c', 'd'] as const)[Math.floor(R() * 4)]; };
/** ALS: share of spinal motor neurons that are large: 69 of 100 in normal cord, 19 of 100 in ALS */
export const LARGE = { normal: 69, als: 19 };

/* ── repeats ── */
export const hdMean = (cag: number) => 21.54 + Math.exp(9.556 - 0.146 * cag);
export const hdSd = (cag: number) => Math.sqrt(35.55 + Math.exp(17.72 - 0.3269 * cag));
export const hdClass = (n: number) => (n <= 26 ? 'normal' : n <= 35 ? 'mid' : n <= 39 ? 'reduced' : 'full') as 'normal' | 'mid' | 'reduced' | 'full';
/** chance (0 to 1) that a carrier already has movement signs at an age: logistic curve with that mean and SD */
export const hdByAge = (cag: number, age: number) => 1 / (1 + Math.exp((-Math.PI / Math.sqrt(3)) * ((age - hdMean(cag)) / hdSd(cag))));
/** caudate neurons left by grade: 50% lost at 1 and 95% at 4 were counted; 2 and 3 lie between */
export const HD_LEFT = [1, 0.5, 0.35, 0.2, 0.05];
export const POLYQ: { id: string; l: string; gene: string; lo: number; hi: number }[] = [{ id: 'hd', l: 'Huntington', gene: 'HTT', lo: 36, hi: 121 }, { id: 'sca1', l: 'SCA1', gene: 'ATXN1', lo: 45, hi: 83 }, { id: 'sca2', l: 'SCA2', gene: 'ATXN2', lo: 33, hi: 500 }, { id: 'sca3', l: 'SCA3', gene: 'ATXN3', lo: 52, hi: 87 }, { id: 'sca6', l: 'SCA6', gene: 'CACNA1A', lo: 20, hi: 33 }, { id: 'sca7', l: 'SCA7', gene: 'ATXN7', lo: 37, hi: 460 }, { id: 'drpla', l: 'DRPLA', gene: 'ATN1', lo: 48, hi: 93 }];
export const notch = (n: number) => (n <= 40 ? 'normal' : n <= 60 ? 'mid' : 'path') as 'normal' | 'mid' | 'path';

const L = (x: Lvl) => ['not', 'low', 'mid', 'high'].indexOf(x);
export const TESTS: SelfTest[] = [
  ['ABC: A3 B3 C3 is high', L(adnc(3, 3, 3)), 3, 0], ['ABC: A3 B3 C1 is intermediate', L(adnc(3, 3, 1)), 2, 0], ['ABC: A1 B3 C1 is low (the aducanumab brain)', L(adnc(1, 3, 1)), 1, 0], ['ABC: A1 B2 C2 is intermediate', L(adnc(1, 2, 2)), 2, 0], ['ABC: A0 B2 C0 is not Alzheimer', L(adnc(0, 2, 0)), 0, 0], ['ABC: A3 B1 C3 is low', L(adnc(3, 1, 3)), 1, 0], ['Thal 3 gives A2', aOf(3), 2, 0], ['Braak V gives B3', bOf(5), 3, 0],
  ['HD onset at 42 repeats: 21.54 + e^3.424', hdMean(42), 52.23, 0.05], ['HD SD at 42 repeats', hdSd(42), 9.47, 0.02], ['HD onset at 56 repeats', hdMean(56), 25.51, 0.02], ['HD risk at the mean age is half', hdByAge(44, hdMean(44)), 0.5, 1e-9],
  ['nigra at onset: 52% left', nigraLeft(0), 0.52, 1e-9], ['nigra ten years on', nigraLeft(10), 0.286, 1e-6], ['lateral ventral tier ten years on: 9% left', ventralLeft(10), 0.09, 1e-4], ['Lewy: frontal alone is neocortical', lpc(['front']) === 'neo' ? 1 : 0, 1, 0], ['Lewy: nigra and amygdala is brainstem', lpc(['nigra', 'amygdala']) === 'stem' ? 1 : 0, 1, 0], ['PSP needs two tangle regions and an astrocyte', +pspOk(2, false, true) + +pspOk(1, true, true), 1, 0], ['LATE: amygdala and hippocampus is stage 2', lateStage(true, true, false) === '2' ? 1 : 0, 1, 0], ['Plaques in the 90s', plaqueShare(95), 75, 0],
];
