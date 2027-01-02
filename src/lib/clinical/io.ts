import { log2of, focal, type Seg } from '@/lib/cnv';
import { rng } from '@/lib/skin';
import type { SelfTest } from './types';
import { gbmRule, gradeAstro, gradeOligo } from './ga';
import { BLANK, askTest, cimpact8, who21 } from './mn';

// The integrated diagnosis engine, and the numbers behind sequencing, copy-number plots and methylation scores.

/* ───────── integrated diagnosis ───────── */
export type Family = 'glioma' | 'epend' | 'mening';
export type Site = 'hemi' | 'mid' | 'post';
export type Tri = 'yes' | 'no' | 'nt';
export interface WhoIn {
  fam: Family; age: number; site: Site; mit: number; mvp: boolean; nec: boolean; pxa: boolean;
  idh: 'r132h' | 'other' | 'neg' | 'wt' | 'nt'; atrx: 'lost' | 'kept' | 'nt'; codel: 'yes' | 'no' | 'partial' | 'nt'; h3: 'k27' | 'g34' | 'wt' | 'nt'; cdkn: 'both' | 'one' | 'none' | 'nt';
  tert: Tri; egfr: Tri; c710: Tri; pdgfra: Tri; driver: 'myb' | 'mapk' | 'rtk' | 'none' | 'nt'; profile: 'fits' | 'none';
  ep: 'zfta' | 'yap1' | 'none' | 'nt'; k27me3: 'lost' | 'kept' | 'nt'; mycn: Tri; myxo: boolean; soft: number; invasion: boolean; p1q22: Tri;
}
export const START: WhoIn = { fam: 'glioma', age: 42, site: 'hemi', mit: 1, mvp: false, nec: false, pxa: false, idh: 'nt', atrx: 'nt', codel: 'nt', h3: 'nt', cdkn: 'nt', tert: 'nt', egfr: 'nt', c710: 'nt', pdgfra: 'nt', driver: 'nt', profile: 'none', ep: 'nt', k27me3: 'nt', mycn: 'nt', myxo: false, soft: 0, invasion: false, p1q22: 'nt' };
export interface WhoOut { name: string; grade: string; suffix: '' | 'NOS' | 'NEC'; rules: string[]; missing: string[]; notes: string[]; tone: 'ok' | 'warn' | 'stop' | 'info' }

export function build(o: WhoIn): WhoOut {
  const rules: string[] = [], missing: string[] = [], notes: string[] = []; const yes = (t: Tri) => t === 'yes';
  const out = (name: string, grade: string, suffix: WhoOut['suffix'] = '', tone: WhoOut['tone'] = suffix ? 'warn' : 'ok'): WhoOut => ({ name, grade, suffix, rules, missing, notes, tone });
  const hist = o.mvp || o.nec;

  if (o.fam === 'mening') {
    const tested = o.tert !== 'nt' && o.cdkn !== 'nt' && o.p1q22 !== 'nt'; const g = { ...BLANK, mitoses: o.mit, mm2: 1.6, invasion: o.invasion, sheet: o.soft > 0, small: o.soft > 1, nucleoli: o.soft > 2, crowded: o.soft > 3, necrosis: o.nec, tested, tert: yes(o.tert), cdkn: o.cdkn === 'both', p1: yes(o.p1q22), q22: yes(o.p1q22) };
    const a = who21(g), b = cimpact8(g); rules.push(...(b.why.length ? b.why : a.why)); if (!rules.length) rules.push('No criterion for a higher grade is met.'); for (const t of askTest(g)) missing.push(`Molecular tests, because ${t}`);
    if (o.age < 18) notes.push('The grading advice was written for sporadic tumors in adults. In a child, test, and think of NF2-related schwannomatosis.'); if (a.grade !== b.grade && b.grade) notes.push(`WHO 2021 alone would say grade ${a.grade}. cIMPACT-NOW update 8 changes it.`);
    if (b.grade === 0) { missing.length = 0; missing.push('1p and 22q copy number, TERT promoter, CDKN2A/B'); return out('Meningioma with brain invasion', 'no grade until the tests are back', 'NOS'); }
    return out('Meningioma', `CNS WHO grade ${b.grade}`);
  }

  if (o.fam === 'epend') {
    const hi = o.mvp || o.mit >= 10; const grade = `CNS WHO grade ${hi ? 3 : 2} by histology`, typed = `no fixed WHO grade; the slide looks ${hi ? 'high-grade' : 'low-grade'}`; rules.push('Site comes first: ependymomas are named by place, then by molecular change.'); notes.push('The molecular type says more about the course than histologic grade 2 or 3.');
    if (o.site === 'hemi') {
      if (o.ep === 'zfta') { rules.push('ZFTA fusion defines this supratentorial type. L1CAM and nuclear p65 stains are the usual stand-ins.'); return out('Supratentorial ependymoma, ZFTA fusion-positive', typed); }
      if (o.ep === 'yap1') { rules.push('YAP1 fusion defines the second supratentorial type, mostly in small children.'); return out('Supratentorial ependymoma, YAP1 fusion-positive', typed); }
      if (o.ep === 'nt') { missing.push('ZFTA and YAP1 fusion test (RNA panel or FISH)'); return out('Supratentorial ependymoma', grade, 'NOS'); }
      rules.push('Tested, and neither fusion is there.'); notes.push('Look again: a supratentorial "ependymoma" without either fusion is often something else, such as an astroblastoma, a neurocytoma or a glioma.'); return out('Supratentorial ependymoma', grade, 'NEC');
    }
    if (o.site === 'post') {
      if (o.ep === 'zfta') { rules.push('A ZFTA fusion below the tentorium fits no WHO type. Update 11 asks for a description plus NEC.'); return out('Posterior fossa ependymoma with ZFTA fusion', 'describe', 'NEC'); }
      if (o.k27me3 === 'lost') { rules.push('H3K27me3 is lost in the tumor nuclei and kept in the vessels: group PFA.'); notes.push('Ask for 1q gain and 6q loss: both mark a worse course.'); return out('Posterior fossa group A (PFA) ependymoma', typed); }
      if (o.profile === 'fits') { rules.push('A methylation profile proves group PFB. A kept H3K27me3 stain alone does not.'); if (o.k27me3 === 'nt') missing.push('H3K27me3 stain, to check that it agrees'); return out('Posterior fossa group B (PFB) ependymoma', typed); }
      if (o.k27me3 === 'kept') rules.push('H3K27me3 is kept: not PFA by the stain, and not proof of PFB (cIMPACT-NOW update 11).'); missing.push(o.k27me3 === 'kept' ? 'DNA methylation profile' : 'H3K27me3 stain'); return out('Posterior fossa ependymoma', grade, 'NOS');
    }
    if (o.myxo) { rules.push('Papillae with mucin round vessels at the filum: myxopapillary ependymoma is grade 2 since 2021, no longer 1.'); return out('Myxopapillary ependymoma', 'CNS WHO grade 2'); }
    if (yes(o.mycn)) { rules.push('MYCN amplification defines an aggressive spinal type.'); return out('Spinal ependymoma, MYCN-amplified', 'aggressive whatever the histologic grade', '', 'stop'); }
    if (o.mycn === 'nt') missing.push('MYCN amplification, above all if mitoses are brisk'); rules.push('Ependymoma of the cord without MYCN amplification.'); notes.push('Spinal ependymoma is a flag for NF2-related schwannomatosis.'); return out('Spinal ependymoma', grade, o.mycn === 'nt' ? 'NOS' : '');
  }

  if (o.pxa) { rules.push('A sharp edge, pleomorphic or foamy cells and BRAF V600E: leave the diffuse glioma tree.'); missing.push('Compare with pleomorphic xanthoastrocytoma and ganglioglioma; a methylation profile helps'); notes.push('Xanthoastrocytoma can carry TERT mutation and +7/-10 as well. The glioblastoma rule must not be used on it.'); return out('Not a diffuse glioma until proven', 'grade after the type is settled', '', 'stop'); }

  const idhPos = o.idh === 'r132h' || o.idh === 'other';
  if (idhPos) {
    rules.push(o.idh === 'r132h' ? 'IDH1 R132H stain positive: an IDH-mutant diffuse glioma.' : 'Sequencing found another IDH1 or IDH2 mutation: IDH-mutant all the same.');
    if (o.h3 === 'k27' || o.h3 === 'g34') notes.push('IDH and histone H3 mutations hardly ever meet. Repeat both tests.');
    if (o.codel === 'yes') {
      rules.push('Both whole arms, 1p and 19q, are lost: oligodendroglioma.'); if (o.atrx === 'lost') notes.push('ATRX loss and codeletion nearly exclude each other (2 of 167 in one series). Check the control nuclei and the codeletion method.');
      const g = gradeOligo({ mit: o.mit, mvp: o.mvp, nec: o.nec }); if (g.why.length) rules.push(`Grade 3: ${g.why.join(', ')}.`); else rules.push('No vessel proliferation, no necrosis, fewer than 6 mitoses per 2.4 mm²: grade 2.');
      if (o.cdkn === 'both' && g.grade === 2) { notes.push('Both copies of CDKN2A/B lost do not fit a comfortable grade 2: look for grade 3 areas and say so.'); } return out('Oligodendroglioma, IDH-mutant and 1p/19q-codeleted', `CNS WHO grade ${g.grade}`);
    }
    if (o.codel === 'nt' && o.atrx !== 'lost') { missing.push('1p/19q, both whole arms'); if (o.atrx === 'nt') missing.push('ATRX stain (loss would settle astrocytoma)'); rules.push('ATRX is not lost, so astrocytoma and oligodendroglioma are both open.'); return out('Diffuse glioma, IDH-mutant', 'grade after the type', 'NOS'); }
    rules.push(o.atrx === 'lost' ? 'ATRX lost: astrocytoma. 1p/19q need not be tested.' : o.codel === 'partial' ? 'Only part of 1p or 19q is lost. That is not a codeletion: astrocytoma.' : '1p/19q not codeleted: astrocytoma.');
    const g = gradeAstro({ mit: o.mit, mvp: o.mvp, nec: o.nec, cdkn: o.cdkn === 'both' ? 0 : o.cdkn === 'one' ? 1 : 2, pdgfra: yes(o.pdgfra), g3: yes(o.egfr) || yes(o.mycn) });
    if (g.four.length) rules.push(`Grade 4: ${g.four.join(', ')}.`); else if (g.next === 4) rules.push('PDGFRA amplification: grade 4 in the 2026 proposal (update 12).'); else rules.push(g.next === 3 ? (o.mit >= 3 ? `${o.mit} mitoses per 2.4 mm²: grade 3 (3 or more, update 12).` : 'EGFR or MYCN alteration: grade 3 in the 2026 proposal (update 12), even with few mitoses.') : 'Fewer than 3 mitoses per 2.4 mm², no vessel proliferation, no necrosis: grade 2.');
    if (o.cdkn === 'nt' && g.next < 4) { missing.push('CDKN2A/B: loss of both copies would make this grade 4'); } if (o.cdkn === 'one') notes.push('One lost copy of CDKN2A/B does not change the grade.'); if (g.who !== g.next) notes.push(`WHO 2021 with the usual habit would give grade ${g.who}.`);
    if (o.age < 25 && g.next >= 3) notes.push('High grade under about 25: stain for mismatch repair proteins.'); if (o.site === 'mid' && o.h3 === 'nt') notes.push('Midline: H3 K27 is asked for at every age.');
    return out('Astrocytoma, IDH-mutant', `CNS WHO grade ${g.next}`);
  }

  if (o.h3 === 'k27') { rules.push('H3 K27-altered.'); if (o.site === 'hemi') { rules.push('But not in the midline. The type needs a diffuse glioma of a midline structure.'); return out('Diffuse glioma with H3 K27 alteration', 'describe; no WHO type fits', 'NEC'); } rules.push('Midline plus diffuse growth plus K27 alteration: grade 4, however bland the slide.'); return out('Diffuse midline glioma, H3 K27-altered', 'CNS WHO grade 4', '', 'stop'); }
  if (o.h3 === 'g34') { rules.push('H3 G34-mutant.'); if (o.site !== 'hemi') { missing.push('Repeat the H3 result: this type belongs to the hemispheres'); return out('Diffuse glioma with H3 G34 mutation', 'describe; site does not fit', 'NEC'); } rules.push('Hemispheric, in a teenager or young adult as a rule. It loses ATRX and often OLIG2. Grade 4.'); return out('Diffuse hemispheric glioma, H3 G34-mutant', 'CNS WHO grade 4', '', 'stop'); }

  if (o.idh === 'nt') { missing.push('IDH1 R132H stain'); rules.push('IDH is the first gate. Without it no diffuse glioma can be named.'); } let wt = o.idh === 'wt';
  if (o.idh === 'neg') { if (o.age > 55 && hist && o.site === 'hemi') { wt = true; rules.push('Over 55, typical glioblastoma on the slide, R132H negative: IDH counts as wildtype without sequencing.'); notes.push('The shortcut is not valid if the patient had a lower-grade glioma before.'); } else { missing.push('IDH1 and IDH2 sequencing'); rules.push('A negative R132H stain misses the other mutations. It does not prove wildtype here.'); } }
  if (o.h3 === 'nt') { if (o.site === 'mid') missing.push('H3 K27M stain and H3K27me3'); else if (o.site === 'post') missing.push('H3 K27M stain'); else if (o.age <= 55 && o.atrx !== 'kept') missing.push('H3 G34 (stain or sequencing), or at least ATRX and OLIG2'); else if (o.age <= 55) notes.push('ATRX is kept, which argues against H3 G34. Sequencing would prove it.'); }
  if (!rules.length) rules.push(missing.length ? 'IDH is wildtype. Histone H3 is the next gate at this age and site, and it is open.' : 'IDH sequenced and wildtype.');
  if (o.idh === 'nt' || !wt || missing.length) { if (o.driver === 'rtk' && o.age < 5) notes.push('A kinase fusion in an infant hemisphere is already a strong lead.'); return out('Diffuse glioma', hist ? 'high-grade on the slide' : 'grade waits', 'NOS'); }
  rules.push('H3 is not altered, or need not be tested at this age and site.');

  const fast = hist || o.mit >= 3; const young = o.age < 25;
  if (o.age < 5 && o.site === 'hemi' && o.driver === 'rtk') { rules.push('A fusion of ALK, ROS1, NTRK or MET in the hemisphere of an infant defines the type.'); notes.push('This fusion can open a targeted drug.'); return out('Infant-type hemispheric glioma', 'no WHO grade assigned; high-grade by behavior'); }
  const copy = yes(o.tert) || yes(o.egfr) || yes(o.c710);
  if (o.driver === 'rtk' && o.age >= 5) notes.push('A kinase fusion names no type at this age, but it can open a drug.');
  if (!fast && o.driver === 'myb' && (young || !copy)) { if (!young) notes.push('In adults this tumor was first described as the isomorphic diffuse glioma.'); rules.push('MYB or MYBL1 altered, bland: a pediatric-type low-grade glioma.'); return out('Diffuse astrocytoma, MYB- or MYBL1-altered', 'CNS WHO grade 1'); }
  if (!fast && o.driver === 'mapk' && (young || !copy)) { if (!young) notes.push('Past childhood, first exclude ganglioglioma, xanthoastrocytoma and a poorly sampled pilocytic astrocytoma.'); rules.push('An FGFR1 or BRAF change in a bland diffuse glioma.'); return out('Diffuse low-grade glioma, MAPK pathway-altered', 'no WHO grade assigned'); }
  if (fast && o.profile === 'fits' && o.age < 40) { rules.push('The methylation profile matches a pediatric-type group (RTK1, RTK2 or MYCN).'); if (young) notes.push('Mismatch repair stains belong to every child with this diagnosis.'); return out('Diffuse pediatric-type high-grade glioma, H3-wildtype and IDH-wildtype', 'CNS WHO grade 4', '', 'stop'); }
  if (young && fast && o.age >= 18 && (yes(o.pdgfra) || yes(o.egfr) || yes(o.mycn))) { rules.push('High-grade, no IDH and no H3 mutation, and PDGFRA, EGFR or MYCN under 25: these stand in for the profile, and the name carries NOS (update 11).'); missing.push('DNA methylation profile'); notes.push(gbmRule({ age: o.age, idh: false, h3: false, pxa: false, mvp: o.mvp, nec: o.nec, tert: yes(o.tert), egfr: yes(o.egfr), c710: yes(o.c710) }).n ? 'The glioblastoma rule would fire as well. Between 18 and 24 only the profile separates the two.' : 'Stain for mismatch repair proteins.'); return out('Diffuse pediatric-type high-grade glioma, H3-wildtype and IDH-wildtype', 'CNS WHO grade 4', 'NOS', 'stop'); }
  if (o.age < 18 || (young && !gbmRule({ age: o.age, idh: false, h3: false, pxa: false, mvp: o.mvp, nec: o.nec, tert: yes(o.tert), egfr: yes(o.egfr), c710: yes(o.c710) }).n)) {
    if (fast) { rules.push('High-grade on the slide, no IDH and no H3 mutation, in a young patient.'); missing.push('DNA methylation profile'); notes.push('Stain for mismatch repair proteins: inherited deficiency hides here.'); if (yes(o.pdgfra) || yes(o.egfr) || yes(o.mycn)) { rules.push('PDGFRA, EGFR or MYCN stands in for the profile under 25. The name then carries NOS (update 11).'); return out('Diffuse pediatric-type high-grade glioma, H3-wildtype and IDH-wildtype', 'CNS WHO grade 4', 'NOS', 'stop'); } return out('High-grade glioma of a young patient, H3-wildtype and IDH-wildtype', 'high-grade', 'NOS'); }
    if (o.driver === 'nt') { missing.push('Panel with RNA fusions: BRAF, FGFR1, MYB, MYBL1'); return out('Low-grade diffuse glioma of a young patient', 'grade waits', 'NOS'); } rules.push('The panel found no driver.'); missing.push('Is it sampled well? Is it tumor at all? A methylation profile may help'); return out('Low-grade diffuse glioma of a young patient', 'describe', 'NEC');
  }
  const r = gbmRule({ age: o.age, idh: false, h3: false, pxa: false, mvp: o.mvp, nec: o.nec, tert: yes(o.tert), egfr: yes(o.egfr), c710: yes(o.c710) }); const found = [o.mvp && 'vessel proliferation', o.nec && 'necrosis', yes(o.tert) && 'TERT promoter', yes(o.egfr) && 'EGFR amplification', yes(o.c710) && '+7/-10'].filter(Boolean);
  if (r.now === 'gbm') { rules.push(`Found: ${found.join(', ')}. One is enough${o.age < 40 ? ' by the letter' : ''}.`); notes.push(hist ? 'Grade 4 shows on the slide.' : 'The slide is low-grade. The molecular finding sets grade 4, so write the two lines apart.'); if (o.age < 40) notes.push('Under 40, a methylation profile is worth it: pediatric-type high-grade glioma looks the same.'); notes.push('Test MGMT promoter methylation in every one of these.'); return out('Glioblastoma, IDH-wildtype', 'CNS WHO grade 4', '', 'stop'); }
  const open = [o.tert === 'nt' && 'TERT promoter', o.egfr === 'nt' && 'EGFR amplification', o.c710 === 'nt' && '+7/-10'].filter((x): x is string => !!x); if (found.length) rules.push(r.title + '. cIMPACT-NOW update 11 asks for more.'); else rules.push('No vessel proliferation, no necrosis and no molecular finding so far.');
  if (open.length) { missing.push(open.join(', ')); return out('Diffuse astrocytic glioma, IDH-wildtype and H3-wildtype', 'grade waits', 'NOS'); }
  if (o.profile !== 'fits') missing.push('DNA methylation profile'); notes.push('All tests are done and no type fits. Name what you see, and ask whether it is glioma at all.'); return out('Diffuse astrocytic glioma, IDH-wildtype and H3-wildtype', 'describe', 'NEC');
}
export const label = (r: WhoOut) => `${r.name}${r.suffix ? `, ${r.suffix}` : ''}`;
/** worked examples that double as quiz cases */
export const WHO_CASES: { id: string; story: string; p: Partial<WhoIn> }[] = [
  { id: 'gbm', story: 'Left temporal ring-enhancing mass. Necrosis and piled-up vessels.', p: { age: 67, mit: 12, mvp: true, nec: true, idh: 'neg' } },
  { id: 'molgbm', story: 'Insular tumor without contrast uptake. Bland astrocytic cells, 1 mitosis.', p: { age: 58, mit: 1, idh: 'wt', atrx: 'kept', h3: 'wt', egfr: 'yes', c710: 'yes', tert: 'yes' } },
  { id: 'tertonly', story: 'Parietal tumor, bland, no mitoses. Every test is back; only TERT is mutated.', p: { age: 61, mit: 0, idh: 'wt', atrx: 'kept', h3: 'wt', tert: 'yes', egfr: 'no', c710: 'no' } },
  { id: 'astro4', story: 'Frontal tumor. 2 mitoses, no necrosis, no vessel proliferation.', p: { age: 34, mit: 2, idh: 'r132h', atrx: 'lost', cdkn: 'both' } },
  { id: 'astro3', story: 'Frontal tumor. 5 mitoses in 2.4 mm², no necrosis.', p: { age: 38, mit: 5, idh: 'r132h', atrx: 'lost', cdkn: 'none' } },
  { id: 'oligo', story: 'Calcified frontal tumor with round nuclei.', p: { age: 45, mit: 2, idh: 'r132h', atrx: 'kept', codel: 'yes' } },
  { id: 'open', story: 'Frontal tumor, round and oval nuclei. The codeletion test failed.', p: { age: 40, mit: 1, idh: 'r132h', atrx: 'kept', codel: 'nt' } },
  { id: 'cereb', story: 'Cerebellar hemisphere, diffuse astrocytic cells, 1 mitosis. Only the R132H stain was done.', p: { age: 36, site: 'post', mit: 1, idh: 'neg', h3: 'wt', atrx: 'lost' } },
  { id: 'dmg', story: 'Pons, expanded. Bland cells, no mitoses in a tiny biopsy.', p: { age: 7, site: 'mid', mit: 0, idh: 'wt', h3: 'k27' } },
  { id: 'g34', story: 'Parietal mass. Small dark cells, OLIG2 negative.', p: { age: 17, mit: 14, nec: true, idh: 'wt', atrx: 'lost', h3: 'g34' } },
  { id: 'phgg', story: 'Frontal mass, necrosis. Sequencing: PDGFRA amplified, H3 and IDH wildtype. No methylation test in reach.', p: { age: 11, mit: 15, nec: true, idh: 'wt', atrx: 'kept', h3: 'wt', pdgfra: 'yes' } },
  { id: 'infant', story: 'Huge hemispheric mass. RNA panel: ALK fusion.', p: { age: 1, mit: 9, idh: 'wt', atrx: 'kept', h3: 'wt', driver: 'rtk' } },
  { id: 'myb', story: 'Long-standing seizures, small temporal lesion, very bland cells. MYB fusion.', p: { age: 9, mit: 0, idh: 'wt', atrx: 'kept', h3: 'wt', driver: 'myb' } },
  { id: 'pfa', story: 'Fourth ventricle mass with perivascular pseudorosettes.', p: { fam: 'epend', age: 3, site: 'post', mit: 6, k27me3: 'lost' } },
  { id: 'pfnos', story: 'Fourth ventricle mass with pseudorosettes. H3K27me3 is kept, no methylation test.', p: { fam: 'epend', age: 29, site: 'post', mit: 2, k27me3: 'kept' } },
  { id: 'zfta', story: 'Parietal mass with branching vessels and clear cells. L1CAM positive, fusion found.', p: { fam: 'epend', age: 8, site: 'hemi', mit: 12, ep: 'zfta' } },
  { id: 'mpe', story: 'Sausage-shaped mass of the filum. Papillae with mucin round vessels.', p: { fam: 'epend', age: 31, site: 'mid', mit: 1, myxo: true } },
  { id: 'mninv', story: 'Convexity meningioma, 1 mitosis, tongue-like growth into the brain. No molecular tests yet.', p: { fam: 'mening', age: 56, mit: 1, invasion: true } },
  { id: 'mntert', story: 'Recurrent convexity meningioma, 2 mitoses in 1.6 mm². TERT promoter mutated.', p: { fam: 'mening', age: 64, mit: 2, tert: 'yes', cdkn: 'none', p1q22: 'no' } },
];
export const whoCase = (i: number): WhoIn => ({ ...START, ...WHO_CASES[((i % WHO_CASES.length) + WHO_CASES.length) % WHO_CASES.length].p });
/** every name the engine can give in the quiz, for wrong answers that are real answers elsewhere */
export const WHO_NAMES = [...new Set(WHO_CASES.map((_, i) => { const r = build(whoCase(i)); return `${label(r)}${/grade \d/.test(r.grade) ? ` (${/grade \d/.exec(r.grade)![0]})` : ''}`; }))];
export const fullName = (r: WhoOut) => `${label(r)}${/grade \d/.test(r.grade) ? ` (${/grade \d/.exec(r.grade)![0]})` : ''}`;

/* ───────── the gates, in the order they are asked ───────── */
export type GateState = 'done' | 'open' | 'skip';
export interface Gate { l: string; v: string; s: GateState }
export function gates(o: WhoIn): Gate[] {
  const g = (l: string, v: string, s: GateState): Gate => ({ l, v, s }); const tri = (l: string, t: Tri, y = 'yes', n = 'no') => g(l, t === 'nt' ? '?' : t === 'yes' ? y : n, t === 'nt' ? 'open' : 'done');
  if (o.fam === 'mening') return [g('Mitoses', `${o.mit}`, 'done'), g('Invasion', o.invasion ? 'yes' : 'no', 'done'), g('Soft signs', `${Math.min(5, o.soft + (o.nec ? 1 : 0))} of 5`, 'done'), tri('1p + 22q', o.p1q22, 'lost', 'kept'), tri('TERT', o.tert, 'mutated', 'wild'), g('CDKN2A', o.cdkn === 'nt' ? '?' : o.cdkn === 'both' ? 'both lost' : o.cdkn === 'one' ? 'one lost' : 'kept', o.cdkn === 'nt' ? 'open' : 'done')];
  if (o.fam === 'epend') { const s = g('Site', o.site === 'hemi' ? 'cerebrum' : o.site === 'post' ? '4th ventricle' : 'cord', 'done'); if (o.site === 'hemi') return [s, g('Fusion', o.ep === 'nt' ? '?' : o.ep === 'none' ? 'none' : o.ep.toUpperCase(), o.ep === 'nt' ? 'open' : 'done')]; if (o.site === 'post') return [s, g('H3K27me3', o.k27me3 === 'nt' ? '?' : o.k27me3, o.k27me3 === 'nt' ? 'open' : 'done'), g('Profile', o.profile === 'fits' ? 'PFB' : o.k27me3 === 'lost' ? 'no need' : '?', o.profile === 'fits' ? 'done' : o.k27me3 === 'lost' ? 'skip' : 'open')]; return [s, g('Mucin', o.myxo ? 'yes' : 'no', 'done'), o.myxo ? g('MYCN', 'no need', 'skip') : tri('MYCN', o.mycn, 'amplified', 'normal')]; }
  if (o.pxa) return [g('Edge', 'sharp, V600E', 'done'), g('Type', '?', 'open')];
  const mut = o.idh === 'r132h' || o.idh === 'other'; const short = o.idh === 'neg' && o.age > 55 && (o.mvp || o.nec) && o.site === 'hemi'; const idh = g('IDH', o.idh === 'nt' ? '?' : mut ? 'mutant' : o.idh === 'wt' || short ? 'wildtype' : 'sequence', o.idh === 'nt' || (o.idh === 'neg' && !short) ? 'open' : 'done');
  if (mut) { const lost = o.atrx === 'lost', co = g('1p/19q', o.codel === 'nt' ? (lost ? 'no need' : '?') : o.codel === 'yes' ? 'codeleted' : o.codel === 'partial' ? 'partial' : 'kept', o.codel === 'nt' ? (lost ? 'skip' : 'open') : 'done'); return [idh, g('ATRX', o.atrx === 'nt' ? '?' : o.atrx, o.atrx === 'nt' ? (o.codel === 'nt' ? 'open' : 'skip') : 'done'), co, g('Slide', o.mvp || o.nec ? 'grade 4 signs' : `${o.mit} ${o.mit === 1 ? 'mitosis' : 'mitoses'}`, 'done'), g('CDKN2A', o.cdkn === 'nt' ? (o.codel === 'yes' ? 'optional' : '?') : o.cdkn === 'both' ? 'both lost' : o.cdkn === 'one' ? 'one lost' : 'kept', o.cdkn === 'nt' ? (o.codel === 'yes' ? 'skip' : 'open') : 'done')]; }
  const h3 = g('H3', o.h3 === 'nt' ? (o.age > 55 && o.site === 'hemi' ? 'no need' : '?') : o.h3 === 'wt' ? 'wildtype' : o.h3 === 'k27' ? 'K27' : 'G34', o.h3 === 'nt' ? (o.age > 55 && o.site === 'hemi' ? 'skip' : 'open') : 'done'); if (o.h3 === 'k27' || o.h3 === 'g34') return [idh, h3];
  const slide = g('Slide', o.mvp || o.nec ? 'grade 4 signs' : `${o.mit} ${o.mit === 1 ? 'mitosis' : 'mitoses'}`, 'done'); if (o.age < 25) return [idh, h3, slide, g('Driver', o.driver === 'nt' ? '?' : { myb: 'MYB', mapk: 'MAPK', rtk: 'kinase fusion', none: 'none' }[o.driver], o.driver === 'nt' ? 'open' : 'done'), o.profile === 'fits' ? g('Profile', 'matches', 'done') : ['myb', 'mapk', 'rtk'].includes(o.driver) ? g('Profile', 'no need', 'skip') : g('Profile', '?', 'open')];
  const hist = o.mvp || o.nec; const q = (l: string, t: Tri, y: string) => (t === 'nt' && hist ? g(l, 'no need', 'skip') : tri(l, t, y)); return [idh, h3, slide, q('TERT', o.tert, 'mutated'), q('EGFR', o.egfr, 'amplified'), q('+7/-10', o.c710, 'yes')];
}

/* ───────── the layered report ───────── */
export type Layer = 'dx' | 'histo' | 'grade' | 'mol' | 'bad';
export interface Tile { id: string; layer: Layer; text: string; why: string }
export const LAYERS: { k: Exclude<Layer, 'bad'>; l: string }[] = [{ k: 'dx', l: 'Integrated diagnosis' }, { k: 'histo', l: 'Histology' }, { k: 'grade', l: 'CNS WHO grade' }, { k: 'mol', l: 'Molecular findings' }];
export function histoLine(o: WhoIn): string {
  const sig = [o.mvp && 'microvascular proliferation', o.nec && 'necrosis', o.invasion && 'brain invasion'].filter(Boolean).join(' and ');
  if (o.fam === 'mening') return `Meningioma, ${o.mit} ${o.mit === 1 ? 'mitosis' : 'mitoses'} in 1.6 mm²${sig ? `, ${sig}` : ''}`;
  if (o.fam === 'epend') return o.myxo ? 'Ependymal tumor with papillae and mucin round vessels' : `Ependymal tumor with perivascular pseudorosettes, ${o.mit} mitoses`;
  return `${o.codel === 'yes' ? 'Diffuse oligodendroglial glioma' : o.idh === 'r132h' && o.atrx === 'kept' ? 'Diffuse glioma with round and oval nuclei' : 'Diffuse astrocytic glioma'}, ${o.mit} ${o.mit === 1 ? 'mitosis' : 'mitoses'} in 2.4 mm²${sig ? `, ${sig}` : ', no vessel proliferation, no necrosis'}`;
}
export function molLine(o: WhoIn): string {
  const a: string[] = []; if (o.fam === 'glioma') { if (o.idh !== 'nt') a.push({ r132h: 'IDH1 R132H positive', other: 'IDH mutated (sequencing)', neg: 'IDH1 R132H stain negative', wt: 'IDH1 and IDH2 wildtype' }[o.idh]); if (o.atrx !== 'nt') a.push(`ATRX ${o.atrx}`); if (o.codel !== 'nt') a.push(o.codel === 'yes' ? '1p/19q codeleted' : '1p/19q not codeleted'); else if (o.idh === 'r132h' && o.atrx === 'kept') a.push('1p/19q: test failed'); if (o.h3 !== 'nt') a.push(o.h3 === 'wt' ? 'H3 wildtype' : o.h3 === 'k27' ? 'H3 K27M mutated' : 'H3 G34R mutated'); if (o.driver === 'myb') a.push('MYB fusion'); if (o.driver === 'rtk') a.push('ALK fusion'); }
  if (o.fam === 'epend') { if (o.ep === 'zfta') a.push('ZFTA fusion'); if (o.k27me3 !== 'nt') a.push(`H3K27me3 ${o.k27me3} in tumor nuclei`); if (o.myxo) a.push('no molecular test needed for the name'); } if (o.p1q22 !== 'nt') a.push(o.p1q22 === 'yes' ? '1p and 22q lost' : '1p and 22q kept');
  if (o.cdkn !== 'nt') a.push(o.cdkn === 'both' ? 'CDKN2A/B: both copies lost' : o.cdkn === 'one' ? 'CDKN2A/B: one copy lost' : 'CDKN2A/B kept'); for (const [k, l] of [['tert', 'TERT promoter'], ['egfr', 'EGFR amplification'], ['c710', '+7/-10'], ['pdgfra', 'PDGFRA amplification']] as ['tert' | 'egfr' | 'c710' | 'pdgfra', string][]) if (o[k] !== 'nt') a.push(`${l}: ${o[k] === 'yes' ? 'found' : 'not found'}`);
  return a.length ? a.join('; ') : 'No molecular test done';
}
const WRONG: Record<Family, [string, string][]> = {
  glioma: [['Anaplastic astrocytoma, WHO grade III', 'An old name. Since 2021 grades are written within the type, in Arabic numerals, and "anaplastic" is gone.'], ['Glioblastoma, IDH-mutant', 'This name was dropped. With an IDH mutation it is an astrocytoma, grade 4 at most.'], ['Ki-67 18%, therefore grade 3', 'Ki-67 is not a grading criterion in diffuse gliomas. It may stand in the histology line as a number.'], ['Suggestive of glioma, clinical correlation advised', 'It commits to nothing. Say what you know, and what test is missing.']],
  epend: [['Anaplastic ependymoma, WHO grade III', 'The word "anaplastic" was dropped. Name site and molecular type.'], ['Ependymoma, RELA fusion-positive', 'The name is now ZFTA fusion-positive, because ZFTA is the constant partner.'], ['Ki-67 18%, therefore grade 3', 'No Ki-67 cut sets the grade of an ependymoma.']],
  mening: [['Meningioma, WHO grade II, because Ki-67 is 8%', 'Ki-67 is no grading criterion, and grades are written in Arabic numerals.'], ['Malignant meningioma', 'Give the type and the grade with the finding that set it.'], ['Atypical meningioma, because the patient is male', 'Sex is no criterion.']],
};
export function reportCase(seed: number): { i: number; o: WhoIn; r: WhoOut; tiles: Tile[] } {
  const R = rng(seed * 79 + 23); const i = (seed * 7 + 4) % WHO_CASES.length; const o = whoCase(i), r = build(o); const bad = WRONG[o.fam]; const a = Math.floor(R() * bad.length), b = (a + 1 + Math.floor(R() * (bad.length - 1))) % bad.length;
  const tiles: Tile[] = [{ id: 'dx', layer: 'dx', text: label(r), why: 'On top: one line that joins slide and molecules.' }, { id: 'histo', layer: 'histo', text: histoLine(o), why: 'What the slide shows, free of molecular words.' }, { id: 'grade', layer: 'grade', text: r.grade, why: 'Its own line, so the reader sees whether slide or gene set it.' }, { id: 'mol', layer: 'mol', text: molLine(o), why: 'Every test with its result, the negative and the failed ones too.' }, ...[a, b].map((k, n) => ({ id: `bad${n}`, layer: 'bad' as const, text: bad[k][0], why: bad[k][1] }))];
  for (let k = tiles.length - 1; k > 0; k--) { const j = Math.floor(R() * (k + 1)); [tiles[k], tiles[j]] = [tiles[j], tiles[k]]; } return { i, o, r, tiles };
}

/* ───────── will the test see it? ───────── */
/** expected share of mutant reads: m mutant copies among cn tumor copies, present in part of the tumor cells (sub) */
export const share = (purity: number, cn = 2, m = 1, sub = 1) => { const t = purity * cn + 2 * (1 - purity); return t > 0 ? Math.min(1, (purity * sub * m) / t) : 0; };
/** chance of at least min mutant reads among depth reads */
export function detect(depth: number, vaf: number, min = 5) { if (vaf <= 0) return 0; if (vaf >= 1) return depth >= min ? 1 : 0; let p = Math.exp(depth * Math.log(1 - vaf)), miss = 0; if (p === 0) return 1; for (let k = 0; k < min && k <= depth; k++) { miss += p; p = (p * (depth - k) * vaf) / ((k + 1) * (1 - vaf)); } return Math.min(1, Math.max(0, 1 - miss)); }
/** tumor share needed for a change to reach a cut */
export const needPurity = (lod: number, cn = 2, m = 1, sub = 1) => { const d = sub * m - lod * (cn - 2); return d > 0 ? Math.min(1, (2 * lod) / d) : 1; };

/* ───────── copy number ───────── */
/** copies per tumor cell that a log2 value means at a given tumor share */
export const copiesOf = (l: number, purity: number) => (purity > 0 ? Math.max(0, (2 * 2 ** l - 2 * (1 - purity)) / purity) : 2);
export type Sig = 'gbm' | 'oligo' | 'partial' | 'astro4' | 'rhabdoid' | 'group4' | 'wnt' | 'etmr' | 'pilo' | 'zfta' | 'mening' | 'flat';
export interface SigInfo { k: Sig; l: string; tumor: string; genes: string[]; focus: string; see: string; why: string; next: string }
export const SIGS: SigInfo[] = [
  { k: 'gbm', l: '+7/-10 with EGFR peak', tumor: 'Glioblastoma, IDH-wildtype', genes: ['EGFR', 'CDKN2A'], focus: '7', see: 'All of chromosome 7 is up, all of 10 is down, and a needle stands over EGFR.', why: 'Whole 7 gained with whole 10 lost, or EGFR amplified, can define glioblastoma in an IDH- and H3-wildtype diffuse glioma of an adult. Under 40, neither should stand alone.', next: 'Check IDH and H3, then MGMT.' },
  { k: 'oligo', l: '1p/19q whole-arm loss', tumor: 'Oligodendroglioma', genes: [], focus: '1', see: 'The left arm of 1 and the right arm of 19 are down, each from the centromere to the tip.', why: 'Both whole arms go together in one unbalanced translocation. With an IDH mutation this is oligodendroglioma.', next: 'Prove the IDH mutation.' },
  { k: 'partial', l: 'Partial 1p loss: the trap', tumor: 'Not an oligodendroglioma', genes: [], focus: '1', see: 'Only the tip of 1p is down. The rest of the arm sits at zero, and 19q is only partly lost.', why: 'A FISH probe at 1p36 falls inside the lost piece and reads "deleted". In 223 astrocytic gliomas 3.6% would have been read as codeleted by FISH.', next: 'Look at 7, 10, 9p and ATRX: this is an astrocytic tumor.' },
  { k: 'astro4', l: 'CDKN2A/B deep loss', tumor: 'Astrocytoma, IDH-mutant, grade 4', genes: ['CDKN2A'], focus: '9', see: 'A needle points down at 9p21, far below the level of a single lost copy.', why: 'Both copies gone sets grade 4 in IDH-mutant astrocytoma. The same loss is usual in xanthoastrocytoma and piloid high-grade tumors, so the type comes first.', next: 'Compare its depth with an arm you know has lost one copy.' },
  { k: 'rhabdoid', l: '22 loss, little else', tumor: 'Atypical teratoid/rhabdoid tumor', genes: ['SMARCB1'], focus: '22', see: 'A quiet genome. Only 22 is down, and lowest at SMARCB1.', why: 'In a small child with an embryonal tumor, loss at 22q11 takes out SMARCB1. The INI1 stain shows the result.', next: 'INI1 stain, then a germline test.' },
  { k: 'group4', l: 'Isochromosome 17q', tumor: 'Medulloblastoma, non-WNT/non-SHH', genes: ['TP53'], focus: '17', see: 'The short arm of 17 is down and the long arm is up, with the step at the centromere.', why: 'Two long arms joined back to back. It was present in 48% of 326 Group 4 medulloblastomas.', next: 'Beta-catenin, GAB1 and YAP1 stains, or a profile.' },
  { k: 'wnt', l: 'Monosomy 6', tumor: 'Medulloblastoma, WNT-activated', genes: [], focus: '6', see: 'One whole chromosome 6 is missing. Everything else is flat.', why: 'Seen in 48 of 49 WNT alpha tumors, the childhood form, and in only 6 of 21 of the older WNT beta group.', next: 'Nuclear beta-catenin and CTNNB1 sequencing.' },
  { k: 'etmr', l: 'C19MC amplification', tumor: 'Embryonal tumor with multilayered rosettes', genes: ['C19MC'], focus: '19', see: 'One tall needle at the far end of 19q.', why: 'The microRNA cluster at 19q13.42 is amplified in 91% of 159 tumors of this type.', next: 'LIN28A stain. If C19MC is normal, think DICER1.' },
  { k: 'pilo', l: 'Small step at 7q34', tumor: 'Pilocytic astrocytoma', genes: ['BRAF'], focus: '7', see: 'Everything is flat except a tiny step up beside BRAF: one extra copy, about 2 Mb.', why: 'The tandem duplication that makes the KIAA1549::BRAF fusion. It is a step, not a needle.', next: 'Confirm the fusion with RNA sequencing.' },
  { k: 'zfta', l: 'Shattered chromosome 11', tumor: 'Supratentorial ependymoma, ZFTA fusion', genes: [], focus: '11', see: 'Chromosome 11 jumps up and down many times between a few levels. The rest is calm.', why: 'Chromothripsis: one chromosome breaks into pieces and is glued back at random. At 11q13 it creates the ZFTA fusion.', next: 'RNA fusion panel, L1CAM and p65 stains.' },
  { k: 'mening', l: '1p and 22q loss', tumor: 'Meningioma, at least grade 2', genes: ['NF2'], focus: '22', see: 'The short arm of 1 and chromosome 22 are down. 19q is kept.', why: 'Chromosome 22 takes out NF2. Loss of 1p with it makes the tumor at least grade 2 under cIMPACT-NOW update 8.', next: 'TERT promoter and CDKN2A/B.' },
  { k: 'flat', l: 'Flat plot', tumor: 'No call possible yet', genes: [], focus: '7', see: 'Nothing leaves the zero line.', why: 'Either the genome is quiet, or there is too little tumor in the tube. The plot cannot tell which.', next: 'Ask how much tumor was in the block before you write "no change".' },
];
export function signature(k: Sig, seed: number): { segs: Seg[]; purity: number } {
  const R = rng(seed * 53 + 7); const purity = k === 'flat' ? 0.06 : 0.55 + R() * 0.35; const s: Seg[] = []; const half = (g: string, c: number, h: number) => s.push(focal(g, c, h));
  if (k === 'gbm') { s.push({ chr: '7', copies: 3 }, { chr: '10', copies: 1 }); half('EGFR', 18 + Math.round(R() * 30), 1.6); if (R() < 0.6) half('CDKN2A', 0, 2); if (R() < 0.35) s.push({ chr: '20', copies: 3 }, { chr: '19', copies: 3 }); if (R() < 0.3) s.push({ chr: '13', copies: 1 }); }
  if (k === 'oligo') { s.push({ chr: '1', arm: 'p', copies: 1 }, { chr: '19', arm: 'q', copies: 1 }); if (R() < 0.35) s.push({ chr: '4', copies: 1 }); }
  if (k === 'partial') { s.push({ chr: '1', from: 0, to: 24 + R() * 20, copies: 1 }, { chr: '19', from: 42, to: 59, copies: 1 }, { chr: '8', arm: 'q', copies: 3 }, { chr: '9', arm: 'p', copies: 1 }); if (R() < 0.5) s.push({ chr: '10', arm: 'q', copies: 1 }); }
  if (k === 'astro4') { s.push({ chr: '9', arm: 'p', copies: 1 }); half('CDKN2A', 0, 2.5); s.push({ chr: '19', from: 32, to: 59, copies: 1 }); if (R() < 0.6) s.push({ chr: '13', copies: 1 }); if (R() < 0.5) s.push({ chr: '7', arm: 'q', copies: 3 }); if (R() < 0.4) s.push({ chr: '11', arm: 'p', copies: 1 }); }
  if (k === 'rhabdoid') { s.push({ chr: '22', copies: 1 }); half('SMARCB1', 0, 1.8); }
  if (k === 'group4') { s.push({ chr: '17', arm: 'p', copies: 1 }, { chr: '17', arm: 'q', copies: 3 }); if (R() < 0.6) s.push({ chr: '7', copies: 3 }); if (R() < 0.5) s.push({ chr: '8', copies: 1 }); if (R() < 0.4) s.push({ chr: '11', copies: 1 }); }
  if (k === 'wnt') s.push({ chr: '6', copies: 1 });
  if (k === 'etmr') { half('C19MC', 22 + Math.round(R() * 20), 1.1); if (R() < 0.7) s.push({ chr: '2', copies: 3 }); }
  if (k === 'pilo') s.push({ chr: '7', from: 138.8, to: 141.2, copies: 3 });
  if (k === 'zfta') { let p = 46 + R() * 6; let up = 0; while (p < 104) { const w = 3.5 + R() * 5; if (up % 2) s.push({ chr: '11', from: p, to: Math.min(110, p + w), copies: R() < 0.72 ? 1 : 4 }); p += w; up++; } if (R() < 0.5) s.push({ chr: '9', copies: 1 }); }
  if (k === 'mening') { s.push({ chr: '1', arm: 'p', copies: 1 }, { chr: '22', copies: 1 }); if (R() < 0.4) s.push({ chr: '14', copies: 1 }); if (R() < 0.3) s.push({ chr: '6', arm: 'q', copies: 1 }); }
  return { segs: s, purity };
}
/** one CDKN2A plot: how many copies are left, in how pure a sample */
export interface Deep { copies: 0 | 1; purity: number; known: number; gene: number }
export const deepCase = (seed: number): Deep => { const R = rng(seed * 61 + 11); const copies = R() < 0.5 ? 0 : 1; const purity = Math.round((0.3 + R() * 0.6) * 20) / 20; return { copies, purity, known: log2of(1, purity), gene: log2of(copies, purity) }; };

/* ───────── methylation ───────── */
export type Band = 'match' | 'lab' | 'wary' | 'drop';
export const band = (s: number): Band => (s >= 0.9 ? 'match' : s >= 0.84 ? 'lab' : s >= 0.5 ? 'wary' : 'drop');
export interface MClass { k: string; l: string; x: number; y: number; hue: number }
export const CLASSES: MClass[] = [
  { k: 'gbm', l: 'Glioblastoma', x: 84, y: 66, hue: 2 }, { k: 'phgg', l: 'Pediatric high-grade, RTK', x: 136, y: 44, hue: 28 }, { k: 'dmg', l: 'Midline K27', x: 190, y: 38, hue: 50 }, { k: 'g34', l: 'G34', x: 240, y: 50, hue: 75 },
  { k: 'astro', l: 'Astrocytoma IDH', x: 50, y: 136, hue: 205 }, { k: 'oligo', l: 'Oligodendroglioma', x: 72, y: 184, hue: 182 }, { k: 'pilo', l: 'Pilocytic', x: 132, y: 212, hue: 150 }, { k: 'pxa', l: 'PXA', x: 306, y: 34, hue: 330 },
  { k: 'epen', l: 'Ependymoma PFA', x: 210, y: 216, hue: 120 }, { k: 'mbshh', l: 'Medulloblastoma SHH', x: 302, y: 90, hue: 265 }, { k: 'mb34', l: 'Medulloblastoma 3 and 4', x: 312, y: 142, hue: 285 }, { k: 'atrt', l: 'AT/RT', x: 262, y: 190, hue: 232 }, { k: 'ctrl', l: 'Normal tissue', x: 190, y: 132, hue: 220 },
];
export interface Placed { x: number; y: number; top: MClass; score: number; second: MClass; probs: { c: MClass; p: number }[] }
/** A teaching model: few tumor cells pull the sample toward normal tissue; the score is the share of the nearest class, lower if the sample sits between clouds. */
export function place(k: string, purity: number, seed: number, odd = 0): Placed {
  const c = CLASSES.find((q) => q.k === k) ?? CLASSES[0], n = CLASSES[CLASSES.length - 1]; const R = rng(seed * 71 + 3); const a = R() * 6.28, far = odd * 42; const w = Math.pow(Math.min(1, Math.max(0, purity)), 0.3);
  const x = Math.min(346, Math.max(14, n.x + (c.x - n.x) * w + Math.cos(a) * (3 + far))), y = Math.min(246, Math.max(14, n.y + (c.y - n.y) * w + Math.sin(a) * (3 + far) * 0.8));
  const raw = CLASSES.map((q) => ({ c: q, d: Math.hypot(q.x - x, (q.y - y) * 1.1) })); const e = raw.map((q) => Math.exp(-((q.d / 13) ** 2) / 2)); const none = 0.045; const sum = e.reduce((s, v) => s + v, none); const probs = raw.map((q, i) => ({ c: q.c, p: e[i] / sum })).sort((p, q) => q.p - p.p);
  return { x, y, top: probs[0].c, second: probs[1].c, score: Math.min(0.99, probs[0].p), probs };
}
/** cloud dots for a class */
export const cloud = (c: MClass, i: number) => { const R = rng(i * 89 + 17); return Array.from({ length: 30 }, () => { const t = R() * 6.28, r = Math.sqrt(-2 * Math.log(Math.max(1e-6, R()))) * 6.5; return { x: c.x + Math.cos(t) * r, y: c.y + Math.sin(t) * r }; }); };

/* ───────── where does each core go ───────── */
export type Bin = 'smear' | 'ffpe' | 'frozen' | 'micro' | 'flow' | 'em';
export type Susp = 'glioma' | 'lymphoma' | 'infection' | 'child';
export interface Triage { ok: boolean; stops: string[]; good: string[]; wish: string[] }
export function triage(cores: Bin[], s: Susp): Triage {
  const n = (b: Bin) => cores.filter((c) => c === b).length; const stops: string[] = [], good: string[] = [], wish: string[] = [];
  if (!n('ffpe')) stops.push('Nothing in formalin. Without a paraffin block there is no proper histology, no stains and nothing to keep.'); else good.push(`${n('ffpe')} ${n('ffpe') === 1 ? 'core' : 'cores'} in formalin for histology, stains and DNA.`);
  if (n('smear')) good.push('A smear answers "is this the lesion?" and costs a crumb.'); else wish.push('No smear or frozen: nobody tells the surgeon whether the needle hit the target.');
  if (n('smear') > 1 && cores.length <= 3) stops.push('Too much tissue spent on the quick answer.');
  if (s === 'infection') { if (n('micro')) good.push('Fresh sterile tissue for culture, sent before formalin.'); else stops.push('Infection is likely and nothing went for culture. Formalin cannot be undone.'); }
  if (s === 'lymphoma') { if (n('flow')) good.push('Fresh cells for flow cytometry.'); else wish.push('A little fresh tissue for flow cytometry would help. Paraffin stains can still make the diagnosis.'); }
  if (s === 'glioma' || s === 'child') { if (n('frozen')) good.push('A frozen piece keeps RNA and DNA in the best state.'); else if (cores.length > 2) wish.push('With this many cores, freeze one for RNA fusions.'); }
  if (s !== 'infection' && n('micro') > 1) stops.push('Two cores for culture with no sign of infection.'); if (n('em')) wish.push('Electron microscopy rarely decides here. Keep a crumb in glutaraldehyde only if there is tissue to spare.'); if (n('flow') && (s === 'glioma')) wish.push('Flow cytometry does not help a glioma.');
  return { ok: !stops.length, stops, good, wish };
}

const B = (o: Partial<WhoIn>) => build({ ...START, ...o });
const gNum = (o: Partial<WhoIn>) => +(/grade (\d)/.exec(B(o).grade)?.[1] ?? 0);
export const TESTS: SelfTest[] = [
  ['io half tumor, heterozygous: 25% of reads', share(0.5), 0.25, 1e-9],
  ['io 20 EGFR copies, all mutant, 30% tumor', share(0.3, 20, 20), 6 / 7.4, 1e-9],
  ['io 250 reads at 5%: miss 0.457%', 1 - detect(250, 0.05), 0.00457, 0.00003],
  ['io zero share is never found', detect(500, 0), 0, 0],
  ['io 10% cut, half the cells mutant: 40% tumor needed', needPurity(0.1, 2, 1, 0.5), 0.4, 1e-9],
  ['io both copies lost at 30% tumor equals one lost at 60%', log2of(0, 0.3) - log2of(1, 0.6), 0, 1e-9],
  ['io log2 back to copies', copiesOf(Math.log2(0.75), 0.5), 1, 1e-9],
  ['io score 0.9 is a match', +(band(0.9) === 'match'), 1, 0], ['io score 0.89 is not', +(band(0.89) === 'lab'), 1, 0], ['io score 0.49 is dropped', +(band(0.49) === 'drop'), 1, 0],
  ['io pure sample scores high', +(place('gbm', 0.9, 1).score >= 0.9), 1, 0], ['io 10% tumor falls below the cut', +(place('gbm', 0.1, 1).score < 0.9 || place('gbm', 0.1, 1).top.k === 'ctrl'), 1, 0],
  ['io astrocytoma, both CDKN2A copies lost: 4', gNum({ idh: 'r132h', atrx: 'lost', cdkn: 'both' }), 4, 0], ['io astrocytoma, one copy lost: 2', gNum({ idh: 'r132h', atrx: 'lost', cdkn: 'one' }), 2, 0], ['io astrocytoma, 3 mitoses: 3', gNum({ idh: 'r132h', atrx: 'lost', cdkn: 'none', mit: 3 }), 3, 0],
  ['io PDGFRA in IDH-mutant astrocytoma: 4', gNum({ idh: 'r132h', atrx: 'lost', cdkn: 'none', pdgfra: 'yes' }), 4, 0], ['io oligodendroglioma, 6 mitoses: 3', gNum({ idh: 'r132h', codel: 'yes', mit: 6 }), 3, 0],
  ['io bland TERT only is held', +(B({ age: 61, idh: 'wt', h3: 'wt', tert: 'yes', egfr: 'no', c710: 'no' }).suffix === 'NEC'), 1, 0], ['io +7/-10 alone at 38 is held', +(B({ age: 38, idh: 'wt', h3: 'wt', tert: 'no', egfr: 'no', c710: 'yes' }).suffix === 'NEC'), 1, 0], ['io +7/-10 alone at 41 is glioblastoma', gNum({ age: 41, idh: 'wt', h3: 'wt', c710: 'yes' }), 4, 0],
  ['io R132H negative at 50 waits for sequencing', +(B({ age: 50, idh: 'neg', h3: 'wt', nec: true }).suffix === 'NOS'), 1, 0], ['io R132H negative at 67, classic', gNum({ age: 67, idh: 'neg', nec: true }), 4, 0], ['io PFA by stain', +(B({ fam: 'epend', site: 'post', k27me3: 'lost' }).suffix === ''), 1, 0], ['io invasive meningioma, untested', +(B({ fam: 'mening', invasion: true }).suffix === 'NOS'), 1, 0],
  ['io midline at any age needs H3', +(B({ age: 70, site: 'mid', idh: 'wt', nec: true }).suffix === 'NOS'), 1, 0], ['io MYB in a 30-year-old, bland: grade 1', gNum({ age: 30, idh: 'wt', h3: 'wt', driver: 'myb', tert: 'no', egfr: 'no', c710: 'no' }), 1, 0], ['io EGFR in IDH-mutant astrocytoma: 3', gNum({ idh: 'r132h', atrx: 'lost', cdkn: 'none', egfr: 'yes' }), 3, 0], ['io age 22, necrosis, EGFR: waits for a profile', +(B({ age: 22, idh: 'wt', h3: 'wt', nec: true, egfr: 'yes' }).suffix === 'NOS'), 1, 0], ['io kept H3K27me3 is not PFB', +(B({ fam: 'epend', site: 'post', k27me3: 'kept' }).suffix === 'NOS'), 1, 0], ['io necrosis at 55: 4', gNum({ age: 55, idh: 'wt', h3: 'wt', nec: true }), 4, 0], ['io triage: infection without culture fails', +triage(['ffpe', 'smear'], 'infection').ok, 0, 0],
];
