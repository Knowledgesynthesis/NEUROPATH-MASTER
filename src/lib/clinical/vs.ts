import { rng } from '@/lib/skin';
import type { SelfTest } from './types';

// Vascular disease of the brain: dating, flow, scoring and generated bleeds.

/* ───────────── infarct by day ───────────── */
export interface Phase { id: string; l: string; from: number; to: number; gross: string; micro: string; next: string }
/** Periods of the 31-infarct autopsy series; before day 1 and after day 27 from the 137-infarct series */
export const PHASES: Phase[] = [
  { id: 'early', l: 'First hours', from: 0, to: 0.5, gross: 'Nothing certain to see or feel.', micro: 'Swelling and pallor at most. The first neurons start to shrink and redden.', next: 'Ask for the clock time. The slide can still be normal.' },
  { id: 'red', l: 'Days 1 to 4', from: 0.5, to: 4.5, gross: 'Swollen, soft, dusky. The line between gray and white blurs.', micro: 'Red neurons, dying oligodendrocytes, neutrophils.', next: 'Look for neutrophils: they say that all tissue died, not neurons alone.' },
  { id: 'mac', l: 'Days 5 to 7', from: 4.5, to: 7.5, gross: 'Soft, yellow-gray, sharper border.', micro: 'Macrophages arrive, new capillaries sprout, neutrophils leave.', next: 'Stain CD68 if you think of tumor.' },
  { id: 'clean', l: 'Days 8 to 14', from: 7.5, to: 14.5, gross: 'Falls apart like curd, pulls away from the living border.', micro: 'Sheets of macrophages, neuron ghosts, gemistocytes. No neutrophils.', next: 'This is the age that is biopsied as "tumor": enhancing, cellular, with mitoses in vessels and glia.' },
  { id: 'clear', l: 'Days 15 to 27', from: 14.5, to: 27.5, gross: 'Turns to liquid.', micro: 'No red neurons and no myelin left in the center. Macrophages and astrocytes.', next: 'The belt of astrocytes now makes fibers.' },
  { id: 'cavity', l: 'After 4 weeks', from: 27.5, to: 36500, gross: 'A cavity crossed by strands. The ventricle beside it widens.', micro: 'Empty space, a few macrophages for years, a wall of glial fibers, stone neurons.', next: 'From here on months and years look alike. Do not date closer than "old".' },
];
export const phaseAt = (day: number) => PHASES.find((p) => day < p.to) ?? PHASES[PHASES.length - 1];
/** slider 0 to 100 to days: hours first, years last */
export const tickToDay = (t: number) => { const k = Math.min(100, Math.max(0, t)) / 100; return 0.1 * Math.pow(7300, k); };
export const dayToTick = (d: number) => (100 * Math.log(Math.max(0.1, d) / 0.1)) / Math.log(7300);
export const sayDay = (d: number) => (d < 1.5 ? `${Math.round(d * 24)} hours` : d < 14 ? `${Math.round(d)} days` : d < 60 ? `${Math.round(d / 7)} weeks` : d < 700 ? `${Math.round(d / 30.4)} months` : `${Math.round(d / 365)} year${Math.round(d / 365) === 1 ? '' : 's'}`);
/** how swollen (0 to 1) and how hollow (0 to 1) the slice is */
export const swellAt = (d: number) => (d < 3 ? Math.min(1, d / 3) : Math.max(0, 1 - (d - 4) / 12 > 1 ? 1 : 1 - Math.max(0, d - 4) / 12));
export const hollowAt = (d: number) => Math.min(1, Math.max(0, (d - 21) / 70));

/* ───────────── blood flow ───────────── */
export type Flow = 'normal' | 'low' | 'penumbra' | 'core';
/** cortical flow in ml per 100 g per minute; baseline 50 in gray matter */
export const flowState = (cbf: number): Flow => (cbf < 11 ? 'core' : cbf < 20 ? 'penumbra' : cbf < 40 ? 'low' : 'normal');
/** teaching model: the flow below which tissue dies rises with time, from 10 at the start to 20 after a day */
export const deathLine = (hours: number) => 10 + 10 * (1 - Math.exp(-Math.max(0, hours) / 6));
/** flow at a distance (0 center to 1 edge) from the blocked branch with collateral help 0 to 1 */
export const flowAt = (x: number, collateral: number) => { const c = Math.min(1, Math.max(0, collateral)); const low = 4 + 14 * c; return Math.min(50, low + (50 - low) * Math.pow(Math.min(1, Math.max(0, x)), 1.9 - 0.9 * c)); };
/** share of the territory dead at a given time */
export function deadShare(hours: number, collateral: number, openedAt?: number) { const t = openedAt !== undefined ? Math.min(hours, openedAt) : hours; if (t <= 0) return 0; const line = deathLine(t); let n = 0; for (let i = 0; i < 200; i++) if (flowAt((i + 0.5) / 200, collateral) < line) n++; return n / 200; }

/* ───────────── territories ───────────── */
export type Terr = 'mca' | 'aca' | 'pca' | 'lsa' | 'acha' | 'wsAM' | 'wsMP' | 'wsIn';
export const TERR: Record<Terr, { l: string; hue: number; what: string; sign: string }> = {
  mca: { l: 'Middle cerebral, cortical branches', hue: 12, what: 'Outer side of the hemisphere with the insula.', sign: 'Face and arm weaker than leg; aphasia on the left, neglect on the right.' },
  aca: { l: 'Anterior cerebral', hue: 210, what: 'Inner side of the hemisphere with the cingulate gyrus and most of the corpus callosum.', sign: 'Leg weaker than arm.' },
  pca: { l: 'Posterior cerebral', hue: 130, what: 'Hippocampus, lower temporal lobe, occipital lobe (behind this slice), and thalamus through its deep branches.', sign: 'Loss of the opposite half of vision; memory loss.' },
  lsa: { l: 'Lenticulostriate (deep middle cerebral)', hue: 40, what: 'Putamen, outer pallidum, body of the caudate, upper internal capsule. End arteries.', sign: 'Pure motor weakness of face, arm and leg. Also the classic site of a deep bleed.' },
  acha: { l: 'Anterior choroidal', hue: 290, what: 'Inner pallidum, amygdala and the back limb of the capsule.', sign: 'Weakness, numbness and a half-field loss together.' },
  wsAM: { l: 'Border between anterior and middle', hue: 330, what: 'A strip of cortex and white matter high on the frontal lobe.', sign: 'Weak shoulders and hips, hands and face spared ("man in a barrel") when both sides are hit.' },
  wsMP: { l: 'Border between middle and posterior', hue: 180, what: 'A strip low on the temporal lobe, and behind this slice the parieto-occipital cortex.', sign: 'Trouble with reading, seeing whole scenes and reaching.' },
  wsIn: { l: 'Internal border zone', hue: 265, what: 'Beads in the white matter beside the ventricle, between surface and deep branches.', sign: 'Points to low flow behind a tight carotid artery.' },
};

/* ───────────── iron clock ───────────── */
export interface Sign { id: string; l: string; from: number; to: number; seen?: string; iron: boolean }
/** first and last day seen in 275 human cortical contusions (bleeding bruises of the cortex) */
export const BLEED_SIGNS: Sign[] = [
  { id: 'rbc', l: 'Intact red cells', from: 0, to: 90, iron: false, seen: 'months in a large clot; end not fixed' },
  { id: 'mac', l: 'Macrophages', from: 0.48, to: 21170, seen: '194 of 210', iron: false },
  { id: 'ery', l: 'Erythrophages', from: 0.67, to: 150, seen: '126 of 160', iron: false },
  { id: 'lip', l: 'Lipid-laden macrophages', from: 1, to: 10950, seen: '100 of 131', iron: false },
  { id: 'sid', l: 'Siderophages', from: 2.96, to: 16060, seen: '141 of 154', iron: true },
  { id: 'hem', l: 'Hematoidin', from: 12, to: 365, seen: '33 of 67', iron: false },
];
export const signsAt = (day: number) => BLEED_SIGNS.filter((s) => day >= s.from && day <= s.to).map((s) => s.id);
/** the youngest age that fits what you see: the latest "first day" among the signs present */
export const atLeast = (ids: string[]) => Math.max(0, ...BLEED_SIGNS.filter((s) => ids.includes(s.id)).map((s) => s.from));

/* ───────────── generated bleeds ───────────── */
export type Cause = 'htn' | 'caa' | 'avm' | 'cav' | 'met' | 'vein' | 'ane';
export const CAUSE: Record<Cause, { l: string; why: string; proof: string; tissue: string; stain: string }> = {
  htn: { l: 'Arteriolosclerosis (high blood pressure)', why: 'Deep gray matter, fed by thin branches straight off a high-pressure artery. Among 209 bleeds without amyloid, 58% were deep.', proof: 'Hyaline arterioles in the clot wall and far from it, with no amyloid.', tissue: 'arteriolosclerosis', stain: 'he' },
  caa: { l: 'Cerebral amyloid angiopathy', why: 'Lobar, touching the cortex, at an older age. At autopsy 36 of 62 lobar bleeds had moderate or severe amyloid.', proof: 'Congo red or beta-amyloid on any scrap of cortex or leptomeninges with the clot.', tissue: 'caa-severe', stain: 'abeta' },
  avm: { l: 'Arteriovenous malformation', why: 'A lobar bleed in a child or young adult with normal blood pressure. Three in four childhood bleeds have a structural cause, and this is the most common one.', proof: 'Arteries with an elastic lamina beside thick-walled veins without one.', tissue: 'avm', stain: 'trichrome' },
  cav: { l: 'Cavernous malformation', why: 'A small bleed with an old iron ring, often with more such rings elsewhere.', proof: 'Back to back collagen walls and hemosiderin of several ages.', tissue: 'cavernoma', stain: 'trichrome' },
  met: { l: 'Bleeding metastasis', why: 'Several bleeds at the border of gray and white matter with much swelling, and a known cancer.', proof: 'Tumor cells at the edge of the clot. Embed all solid bits.', tissue: 'met-melanoma', stain: 'sox10' },
  vein: { l: 'Venous infarct', why: 'A bleed in white matter that crosses artery territories, near a sinus, in a setting that favors clotting.', proof: 'Clot in veins, congested small vessels, red cells soaking dead tissue.', tissue: 'vs-infarct-red', stain: 'he' },
  ane: { l: 'Ruptured saccular aneurysm', why: 'Blood in the basal cisterns with a thunderclap headache.', proof: 'Look with the eye and with water before fixing: a sac at a fork of the circle of Willis.', tissue: 'vs-berry', stain: 'trichrome' },
};
export interface Blot { x: number; y: number; r: number; e: number }
export interface Bleed { cause: Cause; age: number; clue: string; blots: Blot[]; old: Blot[]; place: string }
const LOBAR: [number, number][] = [[268, 52], [92, 52], [284, 84], [76, 84], [250, 196], [110, 196], [282, 166], [78, 166]];
const DEEPS: [number, number, string][] = [[246, 126, 'Putamen'], [114, 126, 'Putamen'], [200, 128, 'Thalamus'], [160, 128, 'Thalamus']];
export function genBleed(seed: number): Bleed {
  const R = rng(seed * 31 + 7); const order: Cause[] = ['htn', 'caa', 'avm', 'met', 'htn', 'vein', 'cav', 'caa', 'ane', 'avm']; const cause = order[((seed % order.length) + order.length) % order.length]; const lob = LOBAR[Math.floor(R() * LOBAR.length)]; const j = () => (R() - 0.5) * 6;
  const pick = (a: number, z: number) => Math.round(a + R() * (z - a));
  if (cause === 'htn') { const d = DEEPS[Math.floor(R() * DEEPS.length)]; return { cause, age: pick(48, 76), clue: 'Large heart at examination, years of untreated high blood pressure.', blots: [{ x: d[0] + j() / 2, y: d[1] + j() / 2, r: pick(13, 19), e: 0.8 }], old: [], place: d[2] }; }
  if (cause === 'caa') { const o = LOBAR.filter((v) => v !== lob); const a = o[Math.floor(R() * o.length)], c = o[Math.floor(R() * o.length)]; return { cause, age: pick(70, 88), clue: 'Slow memory loss. Normal blood pressure.', blots: [{ x: lob[0] + j(), y: lob[1] + j(), r: pick(15, 21), e: 1.2 }], old: [{ x: a[0] + j(), y: a[1] + j(), r: 3, e: 1 }, { x: c[0] + 9, y: c[1] + 6, r: 3, e: 1 }], place: 'Lobar' }; }
  if (cause === 'avm') return { cause, age: pick(6, 24), clue: 'Healthy before. Headache, then a seizure.', blots: [{ x: lob[0] + j(), y: lob[1] + j(), r: pick(13, 18), e: 1.1 }], old: [], place: 'Lobar' };
  if (cause === 'cav') return { cause, age: pick(8, 45), clue: 'Seizures. A parent has the same kind of spots on MRI.', blots: [{ x: lob[0] + j(), y: lob[1] + j(), r: pick(6, 9), e: 1 }], old: [{ x: 196, y: 138, r: 5, e: 1 }, { x: 360 - lob[0], y: lob[1] + 12, r: 5, e: 1 }, { x: 180, y: 182, r: 4, e: 1 }], place: 'Several sites of different age' };
  if (cause === 'met') return { cause, age: pick(45, 70), clue: 'Mole removed 4 years ago.', blots: [{ x: 262 + j(), y: 62 + j(), r: pick(8, 11), e: 1 }, { x: 96 + j(), y: 80 + j(), r: pick(6, 9), e: 1 }, { x: 250 + j(), y: 194 + j(), r: pick(5, 8), e: 1 }], old: [], place: 'Border of gray and white matter, three sites' };
  if (cause === 'vein') return { cause, age: pick(5, 34), clue: R() < 0.5 ? 'Leukemia, on asparaginase. Headache for a week.' : 'Ten days of vomiting and dehydration. Headache for a week.', blots: [{ x: 222 + j(), y: 54 + j(), r: pick(10, 14), e: 0.8 }, { x: 138 + j(), y: 56 + j(), r: pick(9, 13), e: 0.8 }], old: [], place: 'Both sides of the midline, under the superior sagittal sinus' };
  return { cause, age: pick(38, 66), clue: 'Worst headache of their life, then collapse.', blots: [{ x: 180, y: 216, r: 15, e: 2.3 }, { x: 262, y: 142, r: 6, e: 1.6 }, { x: 98, y: 142, r: 6, e: 1.6 }], old: [], place: 'Basal cisterns and Sylvian fissures' };
}

/* ───────────── small vessels ───────────── */
export const sclerotic = (inner: number, outer: number) => (outer > 0 ? 1 - Math.min(outer, Math.max(0, inner)) / outer : 0);
export const siBand = (si: number): 'normal' | 'mild' | 'severe' => (si >= 0.5 ? 'severe' : si > 0.3 ? 'mild' : 'normal');
export const CAA_GRADE = [
  { l: 'Grade 0', rule: 'No amyloid in the wall.', he: 'Normal wall.' },
  { l: 'Grade 1', rule: 'Patches of amyloid. The wall looks normal on H&E.', he: 'Normal. Muscle actin is already falling.' },
  { l: 'Grade 2', rule: 'Amyloid all the way round.', he: 'Even, glassy, thick wall with few muscle nuclei.' },
  { l: 'Grade 3', rule: 'The wall is split over more than half of its ring: vessel within vessel.', he: 'Two rings with a gap ("double barrel").' },
  { l: 'Grade 4', rule: 'Thick, disrupted wall with fibrinoid necrosis.', he: 'Smudgy bright pink wall, leak, sometimes a microaneurysm.' },
];
export interface Boston { age: number; lobar: number; siderosis: boolean; deep: number; cerebellar: number; pvs: boolean; spots: boolean; other: boolean }
/** Boston criteria 2.0, clinical MRI route. Assumes a fitting presentation. */
export function boston(i: Boston): { cat: 'probable' | 'possible' | 'no'; why: string } {
  const bleeds = i.lobar + (i.siderosis ? 1 : 0), white = i.pvs || i.spots;
  if (i.age < 50) return { cat: 'no', why: 'The criteria start at age 50. Below that age think of an inherited or a childhood surgery related form.' };
  if (i.other) return { cat: 'no', why: 'Another cause of bleeding is present.' };
  if (i.deep > 0) return { cat: 'no', why: 'A deep bleed means that the strictly lobar rule is broken. Mixed patterns point to arteriolosclerosis, alone or together with amyloid.' };
  if (bleeds >= 2) return { cat: 'probable', why: `${bleeds} strictly lobar bleeding lesions${i.siderosis ? ' (siderosis counts as one)' : ''}.` };
  if (bleeds === 1 && white) return { cat: 'probable', why: 'One lobar bleeding lesion plus one white matter feature. This route is new in version 2.0.' };
  if (bleeds === 1 || white) return { cat: 'possible', why: bleeds ? 'One lobar bleeding lesion and no white matter feature.' : 'A white matter feature without any bleed.' };
  return { cat: 'no', why: i.cerebellar ? 'Cerebellar bleeds count as neither lobar nor deep.' : 'No lobar bleed and no white matter feature.' };
}
export const genBoston = (seed: number): Boston => { const R = rng(seed * 53 + 11); const k = seed % 6; return { age: k === 5 ? 34 + Math.floor(R() * 14) : 56 + Math.floor(R() * 30), lobar: [3, 1, 1, 4, 0, 5][k], siderosis: k === 0 && R() < 0.5, deep: k === 3 ? 1 + Math.floor(R() * 2) : 0, cerebellar: R() < 0.3 ? 1 : 0, pvs: k === 1 || (k === 4 && R() < 0.5), spots: k === 4, other: false }; };
/** predicted chance that vessel disease contributed to cognitive impairment, by number of the three features */
export const VCING = [16, 43, 73, 95];
/** Edinburgh: chance of moderate or severe amyloid angiopathy in a lobar bleed */
export const edinburgh = (sah: boolean, fingers: boolean, apoe4: boolean) => (sah && (fingers || apoe4) ? 'high' : sah || apoe4 ? 'medium' : 'low');

/* ───────────── aneurysms ───────────── */
/** 603 people with a ruptured aneurysm, one center */
export const ANEU: { id: string; l: string; n: number; x: number; y: number; side?: boolean }[] = [
  { id: 'acoa', l: 'Anterior communicating', n: 205, x: 180, y: 78 }, { id: 'mca', l: 'Middle cerebral fork', n: 124, x: 292, y: 112 }, { id: 'pcoa', l: 'Posterior communicating', n: 75, x: 219, y: 138 }, { id: 'ica', l: 'Other internal carotid', n: 69, x: 134, y: 120 },
  { id: 'bas', l: 'Basilar', n: 57, x: 180, y: 178 }, { id: 'peri', l: 'Pericallosal', n: 20, x: 188, y: 32 }, { id: 'aca', l: 'Anterior cerebral, first part', n: 17, x: 152, y: 94 }, { id: 'pica', l: 'Posterior inferior cerebellar', n: 17, x: 214, y: 268 }, { id: 'vert', l: 'Vertebral', n: 14, x: 152, y: 272 }, { id: 'sca', l: 'Superior cerebellar or AICA', n: 5, x: 212, y: 196 },
];
export const ANEU_N = ANEU.reduce((s, a) => s + a.n, 0);
export interface PhasesIn { pop: 'west' | 'japan' | 'finland'; htn: boolean; age70: boolean; mm: number; earlier: boolean; site: 'ica' | 'mca' | 'other' }
export const phasesPoints = (i: PhasesIn) => ({ west: 0, japan: 3, finland: 5 })[i.pop] + (i.htn ? 1 : 0) + (i.age70 ? 1 : 0) + (i.mm >= 20 ? 10 : i.mm >= 10 ? 6 : i.mm >= 7 ? 3 : 0) + (i.earlier ? 1 : 0) + { ica: 0, mca: 2, other: 4 }[i.site];
const RISK = [0.4, 0.4, 0.4, 0.7, 0.9, 1.3, 1.7, 2.4, 3.2, 4.3, 5.3, 7.2, 17.8];
export const phasesRisk = (points: number) => RISK[Math.min(12, Math.max(0, Math.round(points)))];

export const TESTS: SelfTest[] = [
  ['sclerotic index 20 in 50', sclerotic(20, 50), 0.6, 1e-9],
  ['sclerotic index guard', sclerotic(5, 0), 0, 0],
  ['index 0.5 is severe', siBand(0.5) === 'severe' ? 1 : 0, 1, 0],
  ['day 6 is the macrophage phase', phaseAt(6).id === 'mac' ? 1 : 0, 1, 0],
  ['day 10 has no neutrophils phase', phaseAt(10).id === 'clean' ? 1 : 0, 1, 0],
  ['slider round trip', tickToDay(dayToTick(30)), 30, 1e-6],
  ['iron means 3 days or more', atLeast(['rbc', 'sid']), 2.96, 1e-9],
  ['hematoidin means 12 days or more', atLeast(['hem', 'sid']), 12, 0],
  ['no iron on day 2', signsAt(2).includes('sid') ? 1 : 0, 0, 0],
  ['hematoidin on day 30', signsAt(30).includes('hem') ? 1 : 0, 1, 0],
  ['603 ruptured aneurysms', ANEU_N, 603, 0],
  ['PHASES: Finn, 72, hypertension, 8 mm, MCA', phasesPoints({ pop: 'finland', htn: true, age70: true, mm: 8, earlier: false, site: 'mca' }), 12, 0],
  ['PHASES lowest risk', phasesRisk(0), 0.4, 0],
  ['Boston: one bleed plus PVS is probable', boston({ age: 70, lobar: 1, siderosis: false, deep: 0, cerebellar: 0, pvs: true, spots: false, other: false }).cat === 'probable' ? 1 : 0, 1, 0],
  ['Boston: a deep bleed breaks it', boston({ age: 70, lobar: 5, siderosis: true, deep: 1, cerebellar: 0, pvs: true, spots: true, other: false }).cat === 'no' ? 1 : 0, 1, 0],
  ['flow 15 is penumbra', flowState(15) === 'penumbra' ? 1 : 0, 1, 0],
  ['opening early saves tissue', deadShare(24, 0.5, 1) < deadShare(24, 0.5) ? 1 : 0, 1, 0],
];
