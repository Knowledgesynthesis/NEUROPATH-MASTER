import type { CaseFile, CaseStep, Domain, Fact, Flashcard, Question, Source, Topic } from '../types';

// The bench: smear and frozen section, molecular tests with the layered report, copy number and methylation.
const S = (id: string, label: string, year: number, url: string, note?: string): Source => ({ id: `io-${id}`, label, year, url, ...(note ? { note } : {}) });
const F = (title: string, body: string, src: string[], extra: Pick<Fact, 'varies' | 'updated'> = {}): Fact => ({ title, body, src: src.map((s) => `io-${s}`), ...extra });
const Q = (topic: string, n: number, stem: string, choices: string[], answer: number, why: string, src: string[]): Question => ({ id: `${topic}-${n}`, topic, stem, choices, answer, why, src: src.map((s) => `io-${s}`) });
const C = (topic: string, cards: [string, string][]): Flashcard[] => cards.map(([front, back], i) => ({ id: `fc-${topic}-${i + 1}`, topic, front, back }));
type D = [string, string, ('high' | 'low')?];
/** A case step. The first letter of a choice marks it: "+" correct, "-" not. */
const step = (prompt: string, rows: D[], choices: [string, string][]): CaseStep => ({
  prompt, ...(rows.length ? { data: rows.map(([label, value, flag]) => ({ label, value, ...(flag ? { flag } : {}) })) } : {}),
  choices: choices.map(([t, feedback]) => ({ text: t.slice(1), feedback, ...(t[0] === '+' ? { correct: true } : {}) })),
});
const K = (topic: string, n: number, title: string, setting: string, steps: CaseStep[], takeaway: string, src: string[]): CaseFile => ({ id: `case-${topic}-${n}`, topic, title, setting, steps, takeaway, src: src.map((s) => `io-${s}`) });

const ABS = 'abstract only', EX = 'read as extracts of the open article';
const sources: Source[] = [
  S('conc', 'Intraoperative consultation against final diagnosis in 454 central nervous system cases, one center, 2006 to 2015', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6435984', EX),
  S('sf96', 'Smear against frozen section in 96 central nervous system lesions', 2010, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2983079', EX),
  S('sq75', 'Squash, touch and frozen section compared in 75 central nervous system specimens', 2015, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4687204', EX),
  S('cyto', 'Intraoperative cytology of central nervous system lesions: review with 90 cases', 2011, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3214458', EX),
  S('ice', 'Freezing artifact and the overgrading of glioma on frozen section', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6897032', EX),
  S('pofro', 'PathologyOutlines. Frozen sections: methods', 2024, 'https://pathologyoutlines.com/topic/methodsfrozen.html', 'online pathology reference'),
  S('novis', 'Novis DA, Zarbo RJ. Interinstitutional comparison of frozen section turnaround time: 32,868 frozen sections in 700 hospitals. Arch Pathol Lab Med 1997', 1997, 'https://pubmed.ncbi.nlm.nih.gov/9199619/', ABS),
  S('smear81', 'Intraoperative smears for neurosurgeons: 81 smears and what to do when scan and smear disagree', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8500248', EX),
  S('tdl', 'Tumefactive demyelination and its misdiagnosis as tumor: review', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9706321', EX),
  S('ster', 'Corticosteroids before biopsy of primary central nervous system lymphoma: cohort and pooled literature', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8243818', EX),
  S('oligo', 'Wesseling P, van den Bent M, Perry A. Oligodendroglioma: pathology, molecular mechanisms and markers. Acta Neuropathol 2015', 2015, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4436696'),
  S('who21', 'Louis DN and others. The 2021 WHO classification of tumors of the central nervous system: a summary. Neuro Oncol 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8328013'),
  S('whot3', 'The 2021 WHO summary, table 3: CNS WHO grades of selected types', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8328013/table/T3'),
  S('pedt', 'Pediatric-type diffuse gliomas: table of types and grades. Int J Mol Sci 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10931698/table/ijms-25-03040-t001', 'open review'),
  S('pedhg', 'Pediatric-type diffuse high-grade gliomas in the 2021 WHO classification: review', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9763979', 'open review'),
  S('c11', 'Wesseling P and others. cIMPACT-NOW update 11: diagnostic criteria for IDH- and H3-wildtype diffuse high-grade gliomas and for posterior fossa ependymal tumors. Brain Pathol 2025', 2025, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12695693'),
  S('c12', 'Brat DJ and others. cIMPACT-NOW update 12: refining risk stratification and grading for IDH-mutant gliomas. Neuro Oncol 2026', 2026, 'https://doi.org/10.1093/neuonc/noag108'),
  S('c8', 'Sahm F and others. cIMPACT-NOW update 8: molecular risk parameters and recommendations for WHO grading of meningiomas. Neuro Oncol 2025', 2025, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11812049'),
  S('c9', 'cIMPACT-NOW update 9: DNA methylation profiling in the diagnosis of brain tumors. Neuro Oncol 2025', 2025, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11788596', EX),
  S('c3', 'Brat DJ and others. cIMPACT-NOW update 3: IDH-wildtype astrocytic glioma with molecular features of glioblastoma. Acta Neuropathol 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6204285'),
  S('dewitt', 'DeWitt JC and others. Cost-effectiveness of IDH testing in diffuse gliomas. Neuro Oncol 2017', 2017, 'https://doi.org/10.1093/neuonc/nox120', ABS),
  S('epen', 'Ependymoma: molecular groups, H3K27me3 and outcome, review with the Fukuoka data', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8507860', EX),
  S('epwho', 'Ependymal tumors in the 2021 WHO classification: why molecular types carry no fixed grade', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8018155', EX),
  S('cap', 'Brat DJ and others. Molecular biomarker testing for the diagnosis of diffuse gliomas: guideline from the College of American Pathologists. Arch Pathol Lab Med 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9311267'),
  S('fish', 'Ball MK and others. Frequency of false-positive FISH 1p/19q codeletion in adult diffuse astrocytic gliomas. Neurooncol Adv 2020', 2020, 'https://mayoclinic.elsevierpure.com/en/publications/frequency-of-false-positive-fish-1p19q-codeletion-in-adult-diffus', ABS),
  S('eano', 'Capper D and others. EANO guideline on rational molecular testing of gliomas, glioneuronal and neuronal tumors in adults for targeted therapy selection. Neuro Oncol 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10547522'),
  S('mgmt', 'McAleenan A and others. Prognostic value of tests for O6-methylguanine-DNA methyltransferase (MGMT) promoter methylation in glioblastoma treated with temozolomide. Cochrane Database Syst Rev 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8078495'),
  S('hegi', 'Hegi ME and others. MGMT gene silencing and benefit from temozolomide in glioblastoma. N Engl J Med 2005', 2005, 'https://doi.org/10.1056/NEJMoa043331', ABS),
  S('depth', 'Sequencing depth, tumor share and the chance of missing a variant in a clinical panel', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6941185', EX),
  S('csf', 'Miller AM and others. Tracking tumour evolution in glioma through liquid biopsies of cerebrospinal fluid. Nature 2019', 2019, 'https://pubmed.ncbi.nlm.nih.gov/30675060/', ABS),
  S('germ', 'Zhang J and others. Germline mutations in predisposition genes in pediatric cancer. N Engl J Med 2015', 2015, 'https://doi.org/10.1056/NEJMoa1508054', ABS),
  S('cmmrd', 'Constitutional mismatch repair deficiency: 201 patients. Lancet Oncol 2024', 2024, 'https://doi.org/10.1016/S1470-2045(24)00026-3', ABS),
  S('pdq', 'National Cancer Institute. Childhood astrocytoma and other glioma treatment (PDQ), health professional version', 2026, 'https://www.cancer.gov/types/brain/hp/child-astrocytoma-treament-pdq'),
  S('mtap', 'MTAP stain as a stand-in for CDKN2A homozygous deletion in 159 IDH-mutant gliomas', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10799299', EX),
  S('fdado', 'FDA grants accelerated approval to dordaviprone for diffuse midline glioma, August 6, 2025', 2025, 'https://www.fda.gov/drugs/resources-information-approved-drugs/fda-grants-accelerated-approval-dordaviprone-diffuse-midline-glioma'),
  S('fdaped', 'FDA Oncology Center of Excellence. Pediatric oncology drug approvals', 2026, 'https://www.fda.gov/about-fda/oncology-center-excellence/pediatric-oncology-drug-approvals'),
  S('fdavo', 'FDA approves vorasidenib for grade 2 astrocytoma or oligodendroglioma with a susceptible IDH1 or IDH2 mutation, August 6, 2024', 2024, 'https://www.fda.gov/drugs/resources-information-approved-drugs/fda-approves-vorasidenib-grade-2-astrocytoma-or-oligodendroglioma-susceptible-idh1-or-idh2-mutation'),
  S('fdato', 'FDA grants accelerated approval to tovorafenib for relapsed or refractory BRAF-altered pediatric low-grade glioma, April 23, 2024', 2024, 'https://www.fda.gov/drugs/resources-information-approved-drugs/fda-grants-accelerated-approval-tovorafenib-patients-relapsed-or-refractory-braf-altered-pediatric'),
  S('fdadt', 'FDA approves dabrafenib with trametinib for pediatric low-grade glioma with a BRAF V600E mutation, March 16, 2023', 2023, 'https://www.fda.gov/drugs/resources-information-approved-drugs/fda-approves-dabrafenib-trametinib-pediatric-patients-low-grade-glioma-braf-v600e-mutation'),
  S('fdase', 'FDA approves selumetinib for children from 1 year of age with neurofibromatosis type 1 and plexiform neurofibroma, September 10, 2025', 2025, 'https://www.fda.gov/drugs/resources-information-approved-drugs/fda-approves-selumetinib-pediatric-patients-1-year-age-and-older-neurofibromatosis-type-1'),
  S('fdabe', 'FDA approves belzutifan for cancers associated with von Hippel-Lindau disease, August 13, 2021', 2021, 'https://www.fda.gov/drugs/resources-information-approved-drugs/fda-approves-belzutifan-cancers-associated-von-hippel-lindau-disease'),
  S('larot', 'FDA gives larotrectinib full approval for NTRK fusion-positive solid tumors, April 10, 2025', 2025, 'https://www.onclive.com/view/fda-approves-larotrectinib-for-ntrk-positive-solid-tumors', 'news report of the approval'),
  S('pembro', 'FDA approves pembrolizumab for adults and children with TMB-H solid tumors, June 16, 2020', 2020, 'https://www.fda.gov/drugs/drug-approvals-and-databases/fda-approves-pembrolizumab-adults-and-children-tmb-h-solid-tumors'),
  S('indigo', 'Mellinghoff IK and others. Vorasidenib in IDH1- or IDH2-mutant low-grade glioma (INDIGO). N Engl J Med 2023', 2023, 'https://doi.org/10.1056/NEJMoa2304194', ABS),
  S('dtlab', 'Tafinlar (dabrafenib) prescribing information, 2023', 2023, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2023/202806s025lbl.pdf'),
  S('capper', 'Capper D and others. DNA methylation-based classification of central nervous system tumours. Nature 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6093218'),
  S('v128', 'The Heidelberg brain tumor methylation classifier, version 12.8: 7,495 reference profiles, 184 subclasses', 2025, 'https://pmc.ncbi.nlm.nih.gov/articles/pmid/40492071', EX),
  S('low', 'Methylation classifier scores in 1,481 tumors, and what becomes of the low ones', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10792852', EX),
  S('hemi', 'Hemizygous and homozygous CDKN2A/B deletion read from methylation arrays', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10479907', EX),
  S('shat', 'Chromothripsis, double minutes and other complex rearrangements: review', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6338707', 'review'),
  S('j08', 'Jones DTW and others. Tandem duplication producing a novel oncogenic BRAF fusion gene defines the majority of pilocytic astrocytomas. Cancer Res 2008', 2008, 'https://doi.org/10.1158/0008-5472.CAN-08-2097', ABS),
  S('embry', 'Medulloblastoma molecular subgroups: cohort counts of monosomy 6 and isochromosome 17q', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6163053', 'review that lists the cohort counts'),
  S('etmr', 'Embryonal tumors with multilayered rosettes: 159 molecularly confirmed children. Lancet Child Adolesc Health 2021', 2021, 'https://doi.org/10.1016/S2352-4642(21)00245-5', ABS),
  S('cdc', 'Centers for Disease Control and Prevention. Infection control for CJD', 2026, 'https://www.cdc.gov/creutzfeldt-jakob/hcp/infection-control/'),
];

/* ───────── smear and frozen section ───────── */
const T1: Topic = {
  id: 'smear-frozen', name: 'Smear and frozen section', short: 'Smear, frozen', pillar: 'bench', hue: 28, icon: 'Timer',
  oneLiner: 'A crumb between two glasses tells the surgeon within minutes whether the needle hit the lesion and what to do next.',
  bigIdeas: [
    'The question is not "what is the diagnosis?" but "what should the surgeon do in the next ten minutes?"',
    'How tissue spreads is a finding: fibers and a soft edge mean glia, clumps mean carcinoma, single cells mean lymphoma or inflammation.',
    'A smear keeps nuclei and processes sharp. A frozen section keeps architecture and damages both.',
    'Ice draws holes, darkens nuclei and bends them. That makes gliosis look like glioma and grade 2 look like grade 3.',
    'Every core you freeze or smear is a core that the stains and the sequencer never see.',
    'Scan, age and slide must agree. If they do not, ask for a second sample before you commit.',
  ],
  tools: ['smear-bench', 'frozen-call', 'ice-artifact', 'tissue-triage'],
  facts: [
    F('The words', `- **Intraoperative consultation**: the pathologist looks at fresh tissue while the patient is still on the table.
- **Smear** (squash): a crumb of tissue crushed gently between two slides and drawn apart.
- **Touch imprint**: a cut surface pressed on glass.
- **Frozen section**: tissue frozen hard, cut at a few micrometers in a cold box (**cryostat**) and stained at once.
- **Lesional tissue**: tissue from the process that the scan shows, not the brain beside it.
- **Deferred**: an honest "wait for the paraffin sections".`, ['smear81', 'pofro']),
    F('What the surgeon wants to know', `- Did I hit it? "Lesional" or "not yet" decides if another core is taken.
- Tumor or not? Inflammation, demyelination and infarct end the resection.
- Could it be infection? Then fresh tissue must go to microbiology **before** anything enters formalin.
- Glioma, lymphoma or metastasis? Lymphoma is a biopsy disease: stop. A metastasis is taken out whole.
- High-grade or low-grade look? Only if it changes the operation.`, ['smear81']),
    F('How a good smear is made', `- Pick crumbs of about 1 mm from every area that looks different: gray, yellow, firm, red.
- Lay a second slide on top, press lightly, draw the two apart in one move. Heavy pressure crushes lymphoid and small blue cells into streaks.
- Wet-fix at once. A smear that dries first swells and loses its chromatin.
- Stain with H&E, as the paraffin section will be.
- Firm tissue that will not spread is a clue, not a failure: 5 of 13 schwannomas and 4 of 22 meningiomas were too tough to smear in one series.`, ['smear81', 'sf96']),
    F('Read the film first, then the cell', `- **Fibrils between the cells, thin soft edge**: glia, reactive or tumor.
- **Clumps with sharp edges on clean glass**: carcinoma.
- **Single round cells everywhere**: lymphoma, or macrophages and neutrophils. The nucleus decides.
- **Sheets and whorls with soft, shared bodies**: meningioma.
- **Ropes that refuse to part**: schwannoma.
- **Even flat film of one cell**: pituitary tumor.
- **Crowds of small dark nuclei, almost no body**: medulloblastoma and other embryonal tumors.`, ['cyto', 'sq75']),
    F('Six cells worth knowing', `- **Diffuse astrocytoma**: irregular, sausage-shaped nuclei in fibrils.
- **Oligodendroglioma**: round, smooth nuclei and hardly any fibrils.
- **Meningioma**: oval pale nuclei, some with a hole (a pocket of cytoplasm pushed into the nucleus).
- **Lymphoma**: large loose cells among blue drops, the **lymphoglandular bodies**: torn-off bits of lymphoid cytoplasm.
- **Pituitary tumor**: round nuclei with stippled "salt and pepper" chromatin.
- **Reactive astrocyte**: few, evenly spaced, each with many long tapering processes.
See [[patterns]] for the same tumors in sections.`, ['cyto', 'sq75']),
    F('What freezing does', `Water turns into ice crystals. Slow freezing grows large ones, which push cells aside and leave empty holes.
- Nuclei turn darker and more angular, chromatin smudges.
- The halo of oligodendroglioma is missing: it is made by formalin. Its round nuclei become irregular and pass for astrocytes.
- Edema makes all of this worse.
- The net effect is **overgrading** of glioma.
Keep the piece under 3 to 5 mm and freeze it as fast as you can. Nuclei that were frozen stay dark and angular in the paraffin block, so keep other tissue that never saw the cryostat.`, ['ice', 'pofro', 'oligo']),
    F('Smear or frozen? Both', `Measured against the final diagnosis:
- 96 cases: smear right in 85 (88.5%), frozen in 87 (90.6%).
- 75 specimens: squash 89.3%, touch 78.4%, frozen 75.7%, all three together 96%.
- Pituitary tumors in that second series: 100% on cytology, 66.6% on frozen section.
Smear for soft tissue and for the nucleus. Frozen for firm tissue and for architecture: whorls, palisades, invasion.`, ['sf96', 'sq75']),
    F('How often is the call right?', `One center, 454 cases:
- agreed with the final diagnosis 396 (87.2%)
- deferred or inadequate 53 (11.7%)
- wrong 5 (1.1%)
Leave the deferred cases out and 396 of 401 (98.8%) agree. Deferral followed the tissue: ependymoma 6 of 10, non-neoplastic lesions 13 of 36, high-grade astrocytic tumors 9 of 58, meningioma 0 of 98.
Speed: in 700 hospitals 90% of frozen sections were done within 20 minutes (1995 survey).`, ['conc', 'novis']),
    F('Where errors hide', `- **Demyelination read as glioma.** Low-grade glioma is its commonest wrong name. Look for foamy macrophages: a diffuse glioma that was never treated has hardly any.
- **Gliosis against low-grade glioma.** Few cells, even spacing and a small nucleus for the size of the body favor gliosis.
- **Small cell glioblastoma read as carcinoma.** It has few fibrils. Search for any glial process.
- **Fibrous meningioma read as schwannoma**, and papillary meningioma as ependymoma.
- **Blood** hides the cells and dilutes them.
- **The wrong spot**: 2 of the 5 errors in the 454 cases were sampling, not reading. See [[dangerous-mimics]].`, ['conc', 'sf96', 'sq75', 'tdl']),
    F('What to say, and what never to say', `Say it in one sentence, and repeat what the surgeon must do.
- "Lesional. High-grade glioma. I have enough."
- "Macrophages and lymphocytes, demyelination possible. Please stop the resection and send fresh tissue."
- "Gliosis only. This may be the edge. Please go deeper."
Do not give a CNS WHO grade or a full type: both need paraffin, stains and genes. Do not say "negative for tumor" when you mean "no tumor in this core". Write down the words, the time and the name of the person who heard them.`, ['smear81', 'who21']),
    F('Where the tissue goes', `- **Formalin first in rank**: at least one good core that was never frozen.
- **Infection possible**: fresh, sterile, to microbiology.
- **Lymphoma possible**: fresh cells for flow cytometry if there is enough. Paraffin stains still make the diagnosis.
- **Child, or a likely fusion**: freeze one piece for RNA and DNA.
- **Electron microscopy**: a crumb in glutaraldehyde, rarely needed now.
Sequencing and arrays like about 200 ng of DNA from tissue that is more than half tumor, and can manage with 20 ng. A core spent on a second frozen section can cost the molecular diagnosis.`, ['eano', 'smear81']),
    F('Children', `The same bench, other odds. In the cerebellum of a child three smears cover most tumors:
- small dark crowded nuclei: [[medulloblastoma]]
- bland nuclei on long hairs, pink corkscrew rods: [[pilocytic]]
- round nuclei round vessels, often deferred: [[ependymoma]]
Embryonal tumors need fresh or frozen tissue for molecular groups, and trials ask for it. Immature teratoma is easily undersampled: one series mistook one for craniopharyngioma.`, ['cyto', 'conc']),
    F('Lymphoma, steroids and safety', `Steroids melt lymphoma cells. In pooled reports a biopsy after steroids was non-diagnostic about three times as often (odds ratio 3.3). One careful cohort saw no difference: 2 of 70 after steroids against 2 of 73 without. Advice stays: hold steroids before biopsy when the patient's condition allows it.
Fresh tissue is infectious until fixed. Avoid cutting a frozen section from tissue with known tuberculosis or another known infection, because the cryostat sprays. If a prion disease is possible, stop and follow the official rules (linked under sources; tissue in [[prion]]).`, ['ster', 'pofro', 'cdc'], { varies: true }),
  ],
  traps: [
    'Calling ice holes "microcysts" and dark frozen nuclei "atypia", and so making a tumor out of gliosis.',
    'Ruling out oligodendroglioma because no halo is seen on the frozen section.',
    'Saying "low-grade glioma" on a film full of foamy macrophages.',
    'Freezing the whole biopsy to be sure, and leaving nothing for stains and sequencing.',
    'Putting everything into formalin before anyone thought of an abscess.',
    'Committing when scan and smear disagree, instead of asking for one more piece.',
  ],
};
const Q1: Question[] = [
  Q('smear-frozen', 1, 'A 41-year-old woman has one ring-enhancing mass with an open ring and little mass effect. The smear shows many single round foamy cells with crisp borders and small bland nuclei, a few plump astrocytes with long processes, and some lymphocytes. What do you tell the surgeon?', ['Low-grade glioma, please resect as much as is safe', 'Macrophages, no tumor seen: stop here', 'Lymphoma, no more tissue is needed', 'Abscess, please drain it'], 1, 'Foamy macrophages in number point away from an untreated diffuse glioma and toward demyelination or infarct. Low-grade glioma is the commonest wrong name for this lesion, because reactive astrocytes catch the eye. Lymphoma cells have large nuclei with nucleoli, and an abscess is made of neutrophils.', ['tdl', 'cyto']),
  Q('smear-frozen', 2, 'A frozen section from the frontal lobe shows round to slightly angular nuclei, fine capillaries and no perinuclear halos. The resident says that the missing halos exclude oligodendroglioma. What is the right answer?', ['Halos are made by formalin', 'Halos disappear only if the tissue was frozen slowly', 'Halos exclude astrocytoma, so the point is valid', 'Halos show only after decalcification'], 0, 'The halo is a fixation artifact: the cell body swells in formalin. Every frozen oligodendroglioma lacks it, however fast the freezing was. Halos would not exclude an astrocytoma either, and in the end IDH and 1p/19q decide.', ['oligo', 'ice']),
  Q('smear-frozen', 3, 'A smear from a temporal mass in a 68-year-old man shows cohesive clumps with sharp borders, large nucleoli, and clean glass between the clumps. Which stain on the paraffin block will most directly confirm your impression?', ['GFAP', 'Synaptophysin', 'Keratin', 'CD20'], 2, 'Sticky clumps with cell borders and no fibrils are an epithelial pattern, so keratin is the direct test. GFAP would be expected to stay negative in these cells. CD20 belongs to single loose cells, and synaptophysin to a neuronal or neuroendocrine look.', ['cyto']),
  Q('smear-frozen', 4, 'The neurosurgeon takes three thin cores from a deep lesion in a 9-year-old. Fever and a raised white cell count make an abscess possible. What is the best use of the cores?', ['All three in formalin', 'Two for frozen section, and one in formalin for the stains', 'One for a smear, one for electron microscopy and one in formalin', 'A crumb to smear, one core to culture, two in formalin'], 3, 'Possible infection means that fresh sterile tissue must leave for microbiology before formalin makes culture impossible. A smear needs only a crumb, and the rest must be fixed for histology and stains. Two frozen sections waste tissue, and electron microscopy answers no question here.', ['smear81']),
  Q('smear-frozen', 5, 'In the largest series cited on this page (454 intraoperative consultations), what was the usual reason for not reaching a correct answer on the day?', ['Metastasis mistaken for a high-grade glioma', 'Deferred call or inadequate tissue', 'Meningioma mistaken for schwannoma', 'Overgrading because of ice crystals'], 1, 'Deferral or inadequate tissue made up 53 of 454 (11.7%), against only 5 wrong answers (1.1%). Honest deferral is therefore the main cost, and it falls on ependymoma and non-neoplastic lesions. Meningioma was never deferred in 98 cases.', ['conc']),
  Q('smear-frozen', 6, 'A cryostat section of edematous white matter shows many clear holes of different sizes that push nuclei aside. The nuclei are dark and angular. Which step would have prevented most of this?', ['Cutting thinner sections', 'Staining for longer', 'Freezing a small piece as fast as possible', 'Soaking the piece in cold saline before freezing'], 2, 'Large crystals grow when tissue freezes slowly, and a small piece (3 to 5 mm at most) freezes faster. Saline adds water and so more ice. Section thickness and staining time change the look but do not remove holes that are already there.', ['pofro', 'ice']),
  Q('smear-frozen', 7, 'A smear from a cerebral mass shows large single cells with a thin blue rim, several nucleoli and countless small blue drops between them. Surgery so far is a biopsy. Which sentence helps the surgeon most?', ['"Malignant tumor, please remove all of it."', '"Not diagnostic, please send more."', '"Germinoma, please check the serum markers before you go on."', '"Lymphoma is likely. You have enough, and a resection is not needed."'], 3, 'Loose large cells among lymphoglandular bodies mean lymphoma, which is treated with drugs, so the operation can end. "Malignant tumor" is true and sends the surgeon the wrong way. Germinoma is a tumor of the midline in young people, with clear cytoplasm and small lymphocytes.', ['cyto', 'smear81']),
];
const C1 = C('smear-frozen', [
  ['Smear (squash)', 'A crumb of fresh tissue pressed gently between two slides and drawn apart, then fixed wet.'],
  ['Frozen section', 'Tissue frozen hard, cut in a cryostat and stained within minutes. Keeps architecture, harms nuclei.'],
  ['Lymphoglandular bodies', 'Small blue drops: torn-off lymphoid cytoplasm. On a smear they point to lymphoma.'],
  ['Smear of a diffuse astrocytoma', 'Irregular, sausage-shaped nuclei in a fibrillary film with a soft edge.'],
  ['Smear of a carcinoma metastasis', 'Cohesive clumps, sharp cell borders, nucleoli, no fibrils between the clumps.'],
  ['Why no halos on a frozen oligodendroglioma?', 'The halo is made by formalin fixation.'],
  ['Largest piece to freeze', '3 to 5 mm. Smaller freezes faster, and fast freezing makes small ice crystals.'],
  ['Most frequent wrong name for tumefactive demyelination', 'Low-grade glioma. Macrophages are the clue that was missed.'],
  ['Deferred, and wrong, in 454 intraoperative calls', '53 (11.7%) deferred or inadequate, 5 (1.1%) wrong.'],
  ['First thing to send if infection is possible', 'Fresh sterile tissue to microbiology, before formalin.'],
]);
const K1: CaseFile[] = [
  K('smear-frozen', 1, 'Small blue cells at the fourth ventricle', 'A 6-year-old girl with three weeks of morning vomiting. MRI: a midline cerebellar mass that fills the fourth ventricle and restricts diffusion.', [
    step('The first crumb is smeared. Crowds of small dark nuclei with almost no cell body, pressed together, many mitoses, few fibrils. What is it?', [['Cellularity', 'very high', 'high'], ['Fibrils', 'few'], ['Cell body', 'hardly visible']], [['-Pilocytic astrocytoma', 'That smear has bland nuclei on long hairs, and few of them.'], ['+Embryonal tumor, medulloblastoma first', 'Small dark molded nuclei in a child\'s cerebellum: this is the leading name.'], ['-Lymphoma, because the cells are small and blue', 'Lymphoma cells lie apart, have a visible rim and leave blue drops between them.'], ['-Normal granule cells', 'Granule cells are smaller, all alike, and have no mitoses.']]),
    step('What do you say to the theater?', [], [['-"Medulloblastoma, SHH-activated, CNS WHO grade 4, please resect."', 'The group needs stains or a profile. Nobody can hear that from a smear.'], ['+"Embryonal tumor. Please go on with the resection."', 'It names the class, and it tells the surgeon that the resection is right.'], ['-"Malignant, please stop here."', 'Removing as much as is safe is the aim in this tumor.']]),
    step('More tissue arrives. How do you divide it?', [['Received', '1.5 g, fresh']], [['-All in formalin, to keep the histology clean', 'You would lose the best RNA and DNA for molecular groups and trials.'], ['-All frozen, for the trial', 'Without paraffin there is no architecture, no nodules, no reticulin.'], ['+Most in formalin, some snap-frozen', 'Both needs are met, and the group can be found by either route.'], ['-Half to microbiology', 'Nothing suggests infection.']]),
    step('Paraffin: sheets of small cells. Which stain must not be forgotten?', [['Synaptophysin', 'positive'], ['GFAP', 'scattered cells']], [['-TTF1', 'No question here asks for lung.'], ['+INI1', 'Loss would turn the case into an atypical teratoid/rhabdoid tumor, above all in the very young.'], ['-CD34 and STAT6', 'They add nothing in an embryonal tumor.']]),
    step('INI1 is kept. Beta-catenin stays out of the nucleus, GAB1 and YAP1 are negative. The report line?', [['INI1', 'kept in all nuclei'], ['Isochromosome 17q', 'present', 'high']], [['-Medulloblastoma, WNT-activated, with monosomy 6', 'Beta-catenin would sit in the nuclei and chromosome 6 would often be lost.'], ['-Medulloblastoma, NEC', 'The tests were done and a WHO type fits.'], ['+Medulloblastoma, non-WNT/non-SHH, grade 4', 'Three negative stains and an isochromosome 17q fit this type.']]),
  ], 'Name the class at the bench, the type after the stains. Divide the tissue before you celebrate the smear.', ['cyto', 'who21', 'embry']),
  K('smear-frozen', 2, 'The ring that was open on one side', 'A 29-year-old man with two weeks of arm weakness. MRI: a 4 cm white matter lesion with an open ring of contrast, little swelling for its size. Glioma is suspected and a resection is planned.', [
    step('Smear: fibrils, a few big-bodied astrocytes, and many single round cells with foamy cytoplasm. Which cell decides?', [['Foamy cells', 'many', 'high'], ['Nuclei', 'small, bland']], [['-The big astrocytes: gemistocytic astrocytoma', 'They are few, evenly spaced and have long processes: reactive.'], ['+The foamy cells: macrophages', 'Sheets of macrophages are foreign to an untreated diffuse glioma.'], ['-The fibrils: glioma proven', 'Any glial tissue has fibrils, gliosis too.']]),
    step('The frozen section shows clear holes, dark angular nuclei and cuffs of lymphocytes. The resident says "atypia and microcysts". Your answer?', [], [['-"Agreed, this favors glioma."', 'Holes and dark nuclei are what ice does.'], ['+"Ice artifact. Cuffs and macrophages matter more."', 'Right: weigh what freezing cannot fake.'], ['-"Agreed, with this atypia it must be high-grade."', 'Freezing leads to overgrading in just this way.']]),
    step('What do you tell the surgeon?', [['Scan', 'open ring, little mass effect']], [['-"Low-grade glioma, go on."', 'The most frequent misdiagnosis of this lesion, followed by surgery that cannot be undone.'], ['-"Cannot say, please carry on and wait for the paraffin sections."', 'True, and it leaves the surgeon cutting.'], ['+"Demyelination possible. Please stop and send fresh tissue."', 'It changes the operation and keeps infection open.']]),
    step('Paraffin. Which pair of stains shows the key finding?', [], [['+LFB and neurofilament', 'Myelin is gone while axons are largely kept: demyelination.'], ['-Keratin and TTF1', 'There is no epithelial cell to explain.'], ['-IDH1 R132H and nothing else', 'Worth adding. A negative result would not prove demyelination.']]),
    step('LFB: a sharply edged area without myelin. Neurofilament: axons present. CD68: sheets of macrophages. R132H negative. Final line?', [['LFB', 'lost in the lesion', 'low'], ['Neurofilament', 'axons kept']], [['-Subacute infarct of the white matter', 'An infarct destroys axons along with myelin.'], ['-Diffuse glioma, NOS', 'No neoplastic cell was shown.'], ['+Active demyelinating lesion, no tumor', 'The disease behind it is a clinical diagnosis. See the white matter chapters.']]),
  ], 'Macrophages are the red light on the smear. One sentence at the right moment saved a resection.', ['tdl', 'ice', 'cyto']),
];

/* ───────── molecular tests and the layered report ───────── */
const T2: Topic = {
  id: 'molecular-tests', name: 'Molecular tests and the layered report', short: 'Molecular', pillar: 'bench', hue: 262, icon: 'Dna',
  oneLiner: 'Each test answers one question. The report joins slide, grade and genes into one diagnosis, and says what is still missing.',
  bigIdeas: [
    'Ask the question first, then choose the cheapest test that answers it.',
    'A stain can stand in for a gene, but each stand-in has its own blind spot.',
    'Grade lives inside the type: a grade 2 of one tumor is not a grade 2 of another.',
    'NOS means "not tested or the test failed". NEC means "tested, and nothing fits". They are opposites.',
    'A negative result is only as good as the share of tumor in the tube.',
    'Some findings belong to the family as well as to the tumor, above all in children.',
  ],
  tools: ['who-builder', 'report-writer', 'purity-limits', 'marker-drug'],
  facts: [
    F('The words', `- **Surrogate stain**: an antibody that shows the effect of a gene change (INI1 lost = SMARCB1 broken).
- **FISH**: glowing probes counted in single nuclei, one or two regions at a time.
- **Array**: thousands of probes that read copy number over the whole genome.
- **Panel sequencing** (NGS): many genes read at once, hundreds of times.
- **Read depth**: how often one position was read. **Allele share** (VAF): the part of those reads that carry the change.
- **RNA panel**: reads transcripts, finds fusions.
- **Methylation profile**: the pattern of methyl groups on DNA, a fingerprint of the cell of origin and the tumor.
- **Tumor share** (purity): the part of the cells in the tube that are tumor.`, ['cap', 'eano', 'c9']),
    F('Which test for which question', `- Point mutation (IDH, BRAF V600E, H3, TERT promoter): stain if there is one, otherwise sequencing.
- Whole arms and chromosomes (1p/19q, +7/-10): array, methylation array or panel with copy number.
- One gene with many copies or none (EGFR, MYCN, CDKN2A/B): array, panel or FISH.
- Fusion (BRAF, ZFTA, NTRK, ALK, MYB): RNA panel.
- No idea what it is: methylation profile.
- MGMT promoter: a methylation test of its own, never a stain.
An array cannot see **copy-neutral loss** (one parent's copy lost, the other doubled), because the count stays at two.`, ['cap', 'eano', 'c9']),
    F('Stains that stand in for genes', `- **IDH1 R132H**: brown cytoplasm. Catches 89 to 93% of IDH mutations, but about 80% of IDH-mutant astrocytomas below the tentorium carry another one.
- **ATRX**: nuclear. Loss counts only if vessels and neurons are still brown.
- **H3 K27M** with **H3K27me3**: one appears, the other goes.
- **INI1, BRG1**: loss = rhabdoid tumor.
- **L1CAM, nuclear p65**: ZFTA ependymoma.
- **MTAP**: lost in 22 of 25 IDH-mutant gliomas with CDKN2A homozygous deletion (88%), specificity about 96%.
- **p16**: a poor stand-in for that deletion.
No inner control, no answer: repeat the stain. See [[stains]].`, ['cap', 'c12', 'mtap', 'epen']),
    F('When a negative R132H stain is enough', `Sequence IDH1 and IDH2 after a negative stain, with one exception. IDH counts as wildtype without sequencing if **all** hold:
- older than 55
- typical glioblastoma on the slide
- not in the midline or below the tentorium
- no lower-grade glioma in the past
The reason is arithmetic: at 55 or older only 0.9% of high-grade gliomas carried a mutation that the stain misses. Under 55 it was about ten times likelier.`, ['c11', 'dewitt']),
    F('The layered report', `Four layers, in this order:
1. **Integrated diagnosis** (slide and genes in one name)
2. **Histology** (what the slide shows, no gene names)
3. **CNS WHO grade**
4. **Molecular findings** (each test, its method and its result, negative and failed ones too)
Example:
- Astrocytoma, IDH-mutant
- Diffuse astrocytic glioma, 2 mitoses, no necrosis
- CNS WHO grade 4
- IDH1 R132H positive, ATRX lost, CDKN2A/B homozygous deletion
The reader sees at once that a gene, not the slide, set the grade.`, ['who21']),
    F('Grade within the type', `Since 2021 grades are Arabic numerals and belong to the type.
- Oligodendroglioma: 2 or 3, never 4.
- Astrocytoma, IDH-mutant: 2, 3 or 4. Glioblastoma: always 4.
- Diffuse midline glioma: 4 however bland. Hemispheric G34 glioma: 4.
- MYB- or MYBL1-altered astrocytoma, angiocentric glioma, PLNTY: 1. Myxopapillary ependymoma: 2.
- No grade assigned: infant-type hemispheric glioma, MAPK-altered low-grade glioma, and the molecular ependymoma types.
"Anaplastic" has left the names.`, ['whot3', 'pedt', 'pedhg', 'epwho']),
    F('NOS and NEC', `Two suffixes with opposite messages.
- **NOS** (not otherwise specified): the needed test was not done or failed. Someone with more tissue or a better lab could finish the diagnosis.
- **NEC** (not elsewhere classified): the tests worked, and the result fits no WHO type. Describe what you see.
Diffuse glioma, IDH-mutant, 1p/19q failed = NOS. Bland IDH- and H3-wildtype glioma with nothing but a TERT mutation = NEC.
Since update 11 a pediatric-type high-grade glioma recognized by PDGFRA, EGFR or MYCN without a methylation profile carries NOS, and so does a posterior fossa ependymoma with kept H3K27me3 and no profile.`, ['who21', 'c11'], { updated: 'Updated 2025' }),
    F('What the newest updates changed', `- **Update 8** (2025, [[meningioma-grade]]): brain invasion alone gets no grade until 1p, 22q, TERT and CDKN2A/B are known. 1p loss with 22q loss makes at least grade 2.
- **Update 11** (2025, [[glioblastoma]]): TERT alone in a bland tumor no longer suffices. EGFR or +7/-10 alone does not suffice under 40.
- **Update 11** (2025, [[ependymoma]]): group PFB needs a methylation profile.
- **Update 12** (2026, [[astrocytoma]]): grade 3 from 3 mitoses per 2.4 mm². PDGFRA amplification makes grade 4.
These are published proposals. Name the system you used.`, ['c8', 'c11', 'c12'], { updated: 'Updated 2026', varies: true }),
    F('What the guideline asks for', `College of American Pathologists, 2022, for diffuse gliomas:
- IDH in every one (strong)
- ATRX in every IDH-mutant one unless codeletion is shown (strong)
- 1p/19q in IDH-mutant ones unless ATRX is lost or TP53 mutated (strong)
- CDKN2A/B in IDH-mutant astrocytoma (conditional)
- H3 K27M in the midline (strong)
- +7/-10, EGFR and TERT in a bland IDH-wildtype astrocytoma (strong)
- MGMT in every IDH-wildtype glioblastoma (strong)
Update 11 adds: test H3 K27 in every diffuse midline astrocytic glioma at **any** age.`, ['cap', 'c11']),
    F('Why a test misses', `A mutation on one of two copies in half the cells shows up in a quarter of the reads. Mix in normal brain and the number sinks.
- 30% tumor: about 15% of reads.
- 10% tumor: about 5%.
At 250 reads and a true share of 5%, a lab that wants 5 mutant reads misses the change in only 0.46% of runs. A test that needs 10% will miss it nearly always.
If only half the tumor cells carry the mutation, a 10% test needs at least 40% tumor.
So: mark the best area, scrape the brain away, and write the tumor share beside a negative result.`, ['depth']),
    F('FISH and its trap', `1p/19q FISH asks at one spot per arm. A small lost piece under the probe looks like a lost arm.
In 223 astrocytic gliomas without true codeletion FISH read "codeleted" in 8 (3.6%): 4.6% of the IDH-mutant and 2.9% of the IDH-wildtype ones.
Suspect it when ATRX is lost, when 10 is lost and 7 gained, or when the slide is a glioblastoma. Repeat with a method that sees whole arms. Details in [[oligodendroglioma]] and [[copy-number]].`, ['fish']),
    F('MGMT', `MGMT repairs the damage that temozolomide does. If its promoter is methylated the gene is silent, and the drug works better: 21.7 against 15.3 months with temozolomide and radiotherapy.
- Test it in IDH-wildtype glioblastoma, where the benefit is proven.
- PCR, pyrosequencing or array. A stain does not work.
- There is no single cut. In the Cochrane review a 9% threshold for CpG sites 74 to 78 did better than 28 or 29%.
- Report a gray zone as a gray zone.`, ['hegi', 'eano', 'mgmt'], { varies: true }),
    F('What the report can open', `A finding with an FDA label belongs in the report in plain words:
- IDH1 or IDH2, grade 2, age 12 and up: vorasidenib
- BRAF V600E low-grade glioma from age 1: dabrafenib with trametinib. BRAF fusion or V600, relapsed, from 6 months: tovorafenib
- H3 K27M midline glioma after progression, from age 1: dordaviprone
- NTRK fusion: larotrectinib at any age, entrectinib over 1 month, repotrectinib from 12
- TSC with subependymal giant cell astrocytoma: everolimus
- NF1 with plexiform neurofibroma: selumetinib from 1, mirdametinib from 2
- VHL with hemangioblastoma, adults: belzutifan
- 10 or more mutations per megabase, adults: pembrolizumab. For children with brain tumors the label makes no claim.`, ['fdavo', 'indigo', 'fdadt', 'dtlab', 'fdato', 'fdado', 'fdaped', 'larot', 'fdase', 'fdabe', 'pembro'], { updated: 'Updated 2025' }),
    F('Family and fluid', `**Germline hints.** In 1,120 children and adolescents with cancer 95 (8.5%) had an inherited cancer gene change, 50 of them in TP53. Only 23 of 58 (40%) had a family history. Think of it when a tumor-only panel shows:
- TP53, SMARCB1, SUFU, PTCH1 or NF1 in a child
- hundreds of mutations: mismatch repair deficiency. Of 201 patients with the inherited form nearly all had skin signs like those of NF1.
A panel without a blood sample cannot prove that a change is inherited. It can only raise the question. See [[tumor-syndromes]].
**Spinal fluid.** Tumor DNA was found in 42 of 85 people with glioma (49.4%). A positive result helps, a negative one proves nothing.`, ['germ', 'cmmrd', 'csf']),
  ],
  traps: [
    'Writing "IDH-wildtype" after a negative R132H stain in a 40-year-old.',
    'Mixing up NOS (not tested) and NEC (tested, no fit).',
    'Calling ATRX lost without a brown vessel or neuron nearby.',
    'Reading one FISH probe as a whole-arm loss.',
    'Reporting "no mutation found" without the share of tumor in the block.',
    'Using the glioblastoma rule on a tumor with a sharp edge and BRAF V600E.',
  ],
};
const Q2: Question[] = [
  Q('molecular-tests', 1, 'A 38-year-old man has a diffuse astrocytic tumor of the cerebellar hemisphere, 2 mitoses. IDH1 R132H stain is negative, ATRX is lost in the tumor and kept in vessels, H3 K27M is negative. What is the next step?', ['Report glioblastoma, IDH-wildtype', 'Report diffuse astrocytic glioma, NEC', 'Sequence IDH1 and IDH2', 'Order 1p/19q FISH'], 2, 'Lost ATRX in an adult diffuse glioma suggests an IDH mutation, and about 80% of IDH-mutant astrocytomas below the tentorium carry one that the R132H antibody cannot see. NEC would claim that testing is complete. 1p/19q is not needed when ATRX is lost.', ['cap', 'c12']),
  Q('molecular-tests', 2, 'A frontal IDH-mutant diffuse glioma keeps ATRX. The codeletion assay fails twice and no tissue is left. How do you name it?', ['Diffuse glioma, IDH-mutant, NOS', 'Diffuse glioma, IDH-mutant, NEC', 'Oligodendroglioma, IDH-mutant, grade 2', 'Oligoastrocytoma, grade 2'], 0, 'NOS says that a needed test was not done or failed. NEC would mean that all tests worked and no type fits. Kept ATRX favors oligodendroglioma but does not prove the codeletion, and oligoastrocytoma is no longer a diagnosis.', ['who21']),
  Q('molecular-tests', 3, 'A 62-year-old woman has a bland, infiltrating IDH- and H3-wildtype astrocytic glioma. TERT promoter is mutated. EGFR is not amplified, chromosomes 7 and 10 are normal. Which line follows cIMPACT-NOW update 11?', ['Glioblastoma, IDH-wildtype, grade 4', 'Diffuse astrocytic glioma, IDH- and H3-wildtype, NEC', 'Diffuse astrocytic glioma, IDH- and H3-wildtype, TERT, NOS', 'Astrocytoma, IDH-mutant, grade 2'], 1, 'Update 11 advises caution when TERT stands alone in a tumor that looks low-grade, because other tumors carry it too, and recommends a descriptive name with NEC. WHO 2021 by the letter would have allowed glioblastoma. NOS is wrong because the tests were done and worked.', ['c11']),
  Q('molecular-tests', 4, 'A panel reports BRAF V600E in 6% of reads. The mutation sits on one of two copies and is present in every tumor cell. Roughly how much of the sample is tumor?', ['3%', '6%', '24%', '12%'], 3, 'With one mutant copy out of two, tumor share is about twice the allele share, so 12%. At that level a neighbor mutation present in half the cells would be near 3% and could be missed. Choosing 6% forgets the normal copy in each tumor cell.', ['depth']),
  Q('molecular-tests', 5, 'Which of these belongs in the histology layer of an integrated report?', ['IDH1 R132H positive', 'Diffuse astrocytic glioma with necrosis', 'CNS WHO grade 4, set by the molecular finding', 'Glioblastoma, IDH-wildtype'], 1, 'The histology layer holds only what the slide shows. R132H goes to the molecular layer, grade has a line of its own, and "Glioblastoma, IDH-wildtype" is the integrated name on top, since it already contains a gene.', ['who21']),
  Q('molecular-tests', 6, 'A 12-year-old boy has a hemispheric high-grade glioma, IDH- and H3-wildtype, and seven light brown skin patches. The panel finds several hundred mutations. Which stains come next?', ['GFAP and OLIG2', 'INI1 and BRG1', 'MLH1, PMS2, MSH2 and MSH6', 'Synaptophysin and NeuN'], 2, 'A very high number of mutations in a child suggests mismatch repair deficiency, and its inherited form often comes with skin marks like those of neurofibromatosis. The four repair proteins show it, and in the inherited form the normal cells lose the stain too. The other pairs answer lineage questions that are already settled.', ['cmmrd', 'c11']),
  Q('molecular-tests', 7, 'A lab offers a stain for MGMT protein to guide temozolomide in a 70-year-old with glioblastoma. What is the best reply?', ['Accept it, it is faster than PCR', 'Accept it if over 10% of nuclei are positive', 'Decline, and order a promoter methylation test', 'Decline, MGMT matters only in IDH-mutant tumors'], 2, 'The stain does not predict outcome reliably, and guidelines advise against it. PCR, pyrosequencing or an array read the promoter itself. The proven benefit lies in IDH-wildtype glioblastoma, so the last choice turns the rule round.', ['eano', 'mgmt']),
];
const C2 = C('molecular-tests', [
  ['NOS', 'Not otherwise specified: a needed test was not done or failed.'],
  ['NEC', 'Not elsewhere classified: tests were done and worked, and no WHO type fits.'],
  ['Four layers of the report, top to bottom', 'Integrated diagnosis, histology, CNS WHO grade, molecular findings.'],
  ['Share of IDH mutations that the R132H stain sees', '89 to 93% overall. Below the tentorium only about 20%.'],
  ['When may R132H negative count as IDH-wildtype?', 'Over 55, typical glioblastoma, not midline or infratentorial, no earlier lower-grade glioma.'],
  ['Allele share', 'Part of the reads that carry a change. One mutant copy of two: half the tumor share.'],
  ['False "codeleted" by FISH in 223 astrocytic gliomas', '8 (3.6%). A small loss under the probe passes for a lost arm.'],
  ['Alteration that an array cannot see', 'Copy-neutral loss: one copy lost, the other doubled, count still two.'],
  ['MTAP stain', 'Neighbor of CDKN2A. Loss found 22 of 25 homozygous deletions in IDH-mutant gliomas (88%).'],
  ['Inherited cancer gene change in children with cancer', '95 of 1,120 (8.5%). Only 40% had a family history.'],
]);
const K2: CaseFile[] = [
  K('molecular-tests', 1, 'A high-grade glioma at eleven', 'An 11-year-old girl with a first seizure. MRI: a large right frontal mass with a dead center. She has several light brown skin patches. Her parents are cousins.', [
    step('H&E: crowded pleomorphic astrocytic cells, 15 mitoses per 2.4 mm², necrosis. May you write "glioblastoma"?', [['Mitoses', '15 per 2.4 mm²', 'high'], ['Necrosis', 'present', 'high']], [['-Yes, necrosis and mitoses are enough', 'It is enough in an adult. The name is not used for pediatric-type tumors.'], ['+No, a child needs the pediatric types', 'First H3, IDH and the gene panel, then the name.'], ['-No, the tumor is grade 3', 'Necrosis in a high-grade diffuse glioma of a child does not point to grade 3.']]),
    step('First stains?', [], [['-MGMT and Ki-67', 'Neither names the type.'], ['-Keratin, TTF1, CD20 and S100', 'The cells are glial.'], ['+R132H, H3 G34R, ATRX, OLIG2', 'IDH and G34 are the two gates for a hemisphere at this age.']]),
    step('R132H and G34R negative, ATRX kept, OLIG2 positive. Sequencing: IDH and H3 wildtype, PDGFRA amplified, 380 mutations per megabase. Which finding cannot wait?', [['Tumor mutational burden', '380 per Mb', 'high'], ['PDGFRA', 'amplified', 'high']], [['-PDGFRA amplification', 'It supports the type. It is not urgent.'], ['+The mutation count', 'Hundreds of mutations mean that DNA repair is broken, and perhaps in the whole family.'], ['-Kept ATRX', 'It argues against a G34 tumor and ends there.']]),
    step('MSH6 is lost in the tumor and in the vessels and neurons as well. What does that mean?', [['MSH6, tumor', 'lost', 'low'], ['MSH6, vessels', 'lost', 'low']], [['-The stain failed, so the result can be ignored', 'MSH2, MLH1 and PMS2 on the same block are brown. The antibody can be checked on a control slide.'], ['-The tumor alone lost it', 'Then vessels would be brown.'], ['+It is missing in every cell: inherited', 'Both copies are faulty from birth: constitutional mismatch repair deficiency.']]),
    step('No methylation test is available. Which report line follows update 11?', [], [['-Glioblastoma, IDH-wildtype, grade 4', 'Not in a child.'], ['+Diffuse pediatric-type high-grade glioma, H3- and IDH-wildtype, NOS', 'PDGFRA stands in for the profile under 25, and NOS says that the profile is missing.'], ['-Diffuse hemispheric glioma, H3 G34-mutant', 'H3 is wildtype.']]),
  ], 'Two sentences at the end of the report matter most here: refer the family to genetics, and tell the oncologist that repair-deficient tumors resist temozolomide and may respond to immune checkpoint drugs.', ['c11', 'cmmrd', 'germ', 'pdq']),
  K('molecular-tests', 2, 'Bland slide, hard gene', 'A 58-year-old man with word-finding trouble. MRI: a left insular lesion, bright on FLAIR, no contrast uptake. The outside report reads "low-grade astrocytoma, IDH-negative by stain".', [
    step('You receive the block. What is wrong with that report?', [['R132H stain', 'negative'], ['Mitoses', '1 per 2.4 mm²']], [['-Nothing, he is over 55 and the stain is negative', 'The shortcut needs a typical glioblastoma on the slide. This one is bland.'], ['+Type and grade are open: testing is incomplete', 'IDH was not sequenced, and a bland IDH-wildtype glioma at 58 is a warning.'], ['-It should say oligodendroglioma', 'Nothing supports that.']]),
    step('Order the tests.', [], [['-Repeat the R132H stain', 'It would answer the same narrow question again.'], ['-Ki-67, and call it grade 3 if over 10%', 'Ki-67 is no grading criterion here.'], ['+Panel: IDH, H3, TERT, EGFR, +7/-10', 'One test for every open gate.']]),
    step('The first run: no mutation found. The lab notes 10% tumor in the block. Now?', [['Tumor share', '10%', 'low']], [['-Report "IDH-wildtype, no driver, NEC"', 'NEC needs tests that worked. At 10% tumor a mutation would be near 5% of reads.'], ['+Mark a denser area and run again', 'The pathologist can raise tumor share with a pen.'], ['-Ask for a second operation', 'Not before the other blocks are checked.']]),
    step('Second run, 60% tumor: IDH and H3 wildtype, TERT promoter mutated, EGFR amplified, +7/-10. The top line?', [['EGFR', 'amplified', 'high'], ['+7/-10', 'present', 'high'], ['TERT promoter', 'mutated']], [['+Glioblastoma, IDH-wildtype', 'Three findings, each of them counted in an adult over 40. One of EGFR or +7/-10 would be enough.'], ['-Diffuse astrocytoma, IDH-wildtype, grade 2', 'This name is no longer used.'], ['-Astrocytoma, grade 4', 'That means the IDH-mutant tumor.']]),
    step('How do you show that the slide was bland?', [], [['-Leave it out, because it would confuse the reader', 'The surgeon saw no contrast uptake and will ask.'], ['-Write grade 2 in the grade line', 'The grade is 4.'], ['+In the histology line, apart from grade 4', 'That is what the layers are for.']]),
  ], 'A negative result with 10% tumor is no result. And a bland slide with EGFR or +7/-10 at 58 is glioblastoma: say which layer says so.', ['c11', 'depth', 'cap']),
];

/* ───────── copy number and methylation ───────── */
const T3: Topic = {
  id: 'copy-number', name: 'Copy number and methylation', short: 'Copy number', pillar: 'bench', hue: 160, icon: 'TrendingUp',
  oneLiner: 'One plot shows every arm gained or lost. One score says how sure the classifier is. Both depend on how much tumor was in the tube.',
  bigIdeas: [
    'Read the plot in three passes: baseline, whole arms, needles.',
    'A step is a whole arm or chromosome. A needle is one gene with many copies, or none.',
    'Normal cells pull every step toward zero. Judge a depth only against another step in the same plot.',
    'The pattern suggests the tumor, but IDH and H3 come first.',
    'A methylation score is a probability of the match, not a grade and not a diagnosis.',
    'A low score is a finding too: too little tumor, a poor sample, or a tumor that the classifier has never met.',
  ],
  tools: ['cnv-reader', 'purity-slider', 'deep-or-single', 'methyl-map'],
  facts: [
    F('The words', `- **Copy number**: how many copies of a stretch of DNA a cell holds. Normal is two.
- **log2 ratio**: copies divided by two, then the logarithm to base 2. Two copies = 0, one = -1, four = +1, in a pure sample.
- **Arm**: short arm p, long arm q, joined at the centromere.
- **Gain**: one or two extra copies, a step. **Amplification**: many copies of a small stretch, a needle.
- **Hemizygous loss**: one copy gone. **Homozygous deletion**: both gone.
- **Tumor share** (purity): the part of the cells that are tumor.
- **Methylation**: a methyl group on cytosine, next to a guanine (**CpG**). The pattern is inherited from the cell of origin and kept by its tumor.`, ['c9', 'hemi', 'shat']),
    F('Read a genome plot in three passes', `1. **Baseline.** Where does most of the genome sit? That line is zero. If half the genome is gained, zero may be set wrong.
2. **Arms.** Walk from 1 to 22. Ask of each: whole arm or only part? Does the step begin at the centromere?
3. **Needles.** EGFR, PDGFRA, MYC, MYCN, CDK4, MDM2 and C19MC up. CDKN2A/B and SMARCB1 down.
Then put the pattern next to age, site and slide. Green is up and red is down in the plots here; laboratories choose their own colors.`, ['c9', 'eano']),
    F('What the numbers should be', `Worked out from copies and tumor share:
- one copy lost: -1.0 in pure tumor, -0.42 at 50%, -0.15 at 20%
- one copy gained: +0.58 in pure tumor, +0.32 at 50%, +0.14 at 20%
- EGFR at 30 copies: +3.9 in pure tumor, still +1.9 at 20%
Amplifications survive dilution. Single-copy changes drown. This is why a flat plot is no proof of a quiet genome.`, ['depth', 'hemi']),
    F('Adult gliomas', `- **+7/-10**: all of 7 gained and all of 10 lost. In an IDH- and H3-wildtype diffuse glioma of an adult it can define glioblastoma. Partial forms are less well studied.
- **EGFR amplification**: a needle on 7p. Three copies of chromosome 7 are not an amplification.
- **1p/19q codeletion**: the whole short arm of 1 and the whole long arm of 19, in one unbalanced exchange. With an IDH mutation: oligodendroglioma.
- **CDKN2A/B homozygous deletion**: a needle down at 9p21. In IDH-mutant astrocytoma it sets grade 4.
See [[glioblastoma]] and [[oligodendroglioma]].`, ['c11', 'c3', 'who21', 'oligo']),
    F('Children and young adults', `- **Small step at 7q34**, about 2 Mb: the doubled piece that fuses KIAA1549 to BRAF, [[pilocytic]].
- **Needle at 19q13.42** (C19MC): embryonal tumor with multilayered rosettes, 144 of 159 (91%).
- **Isochromosome 17q** (17p down, 17q up): 158 of 326 Group 4 medulloblastomas (48%).
- **Monosomy 6**: 48 of 49 WNT medulloblastomas of the childhood form.
- **22 down at SMARCB1**, the rest quiet: atypical teratoid/rhabdoid tumor.
- **Chromosome 11 shattered**: ZFTA ependymoma.
- **1q gain and 6q loss in PFA ependymoma**: 5-year freedom from progression 50% with neither, 32% with 1q gain, 7% with 6q loss, none with both, in one series.`, ['j08', 'etmr', 'embry', 'epen']),
    F('Meningioma', `Chromosome 22 takes out NF2. The next losses tell the course.
- 1p loss with 22q loss (or an NF2 variant): at least grade 2.
- CDKN2A/B homozygous deletion: grade 3, whatever the slide shows.
- TERT promoter mutation: grade 3, and invisible on the plot, because it is a point mutation.
Grading in full: [[meningioma-grade]].`, ['c8', 'who21'], { updated: 'Updated 2025' }),
    F('One copy lost, or both?', `The question decides a grade, and the plot alone can fail to answer it. At 30% tumor two lost copies give -0.51. At 60% tumor one lost copy gives the same -0.51.
- Find an arm that surely lost one copy in the same plot. Deeper than that = both lost.
- Look at the shape: a homozygous deletion is a narrow needle inside or beside a broad step.
- No agreed cut exists. One study called -0.4 to -1.1 one copy and below -1.1 both.
- MTAP stain, FISH or sequencing can settle it.`, ['eano', 'hemi', 'mtap'], { varies: true }),
    F('Shattered chromosomes and small circles', `- **Chromothripsis**: one or a few chromosomes break into many pieces in a single event and are joined again at random. The plot jumps back and forth between a few levels on one chromosome.
- **Double minutes**: small circles of DNA without a centromere. At division they are shared out unequally, so some cells end up with a hundred copies of an oncogene and others with few.
Amplified oncogenes can sit on such circles. Then FISH shows clouds of signals in one nucleus and few in the next.`, ['shat']),
    F('How methylation profiling works', `DNA from the block goes on an array that reads hundreds of thousands of CpG sites. A computer compares the pattern with reference tumors and returns the best class with a **calibrated score** from 0 to 1. The same array gives the copy-number plot and the MGMT state.
- First version in 2018: 2,801 reference samples, 91 classes.
- Version 12.8: 7,495 reference profiles, 184 subclasses.
In the 2018 test of 1,104 tumors 977 (88%) matched at 0.9 or more, and the diagnosis was changed in 129 (12%).`, ['capper', 'v128', 'c9'], { updated: 'Updated 2025' }),
    F('Reading the score', `- **0.9 or more**: a match. Some laboratories accept 0.84.
- **0.5 to 0.84**: look, do not lean on it. It helps if slide and genes agree.
- **Under 0.5**: discard the class.
Of 1,481 tumors 82.5% scored 0.84 or more, and 4.6% scored under 0.3. That lowest group had less tumor in the sample. The newer version placed 46 of 69 of them.
A high score that contradicts the slide needs a check for mix-up, not a new diagnosis. cIMPACT-NOW update 9: a profile adds to the pathologist and does not replace the pathologist.`, ['who21', 'low', 'c9', 'capper'], { varies: true }),
    F('The cloud picture', `**t-SNE** and **UMAP** squeeze many thousands of CpG values onto a flat map, so that similar tumors land near each other.
- Inside a cloud: supports the class.
- Between clouds or near normal tissue: often too few tumor cells.
- Distances between far clouds mean nothing, and the axes have no unit.
The map is a picture and not a test. Quote the score, not the distance.`, ['low', 'c9']),
    F('When to ask for a profile', `Needed for the name:
- pediatric-type high-grade glioma, H3- and IDH-wildtype
- posterior fossa group B ependymoma
- high-grade astrocytoma with piloid features
Worth it:
- histology and genes disagree
- an embryonal tumor that fits nothing
- an IDH-wildtype glioma under 40
- a tumor that would otherwise end as NEC
With little tumor in the block choose sequencing: 51 of 1,155 samples (4%) failed the 2018 array test, mostly for lack of tumor cells.`, ['c11', 'c9', 'capper']),
    F('What the report must say', `- method (array, panel, FISH) and version of the classifier
- tumor share of the tested area
- each arm or gene by name: "whole-arm loss of 1p and 19q", not "1p/19q positive"
- for CDKN2A/B: one copy or both, and how you know
- class, score, and whether it fits the slide
- what the method cannot see: point mutations, balanced fusions, copy-neutral loss`, ['c9', 'eano']),
  ],
  traps: [
    'Calling three copies of chromosome 7 an EGFR amplification.',
    'Accepting a 1p36 loss as a whole-arm 1p loss.',
    'Writing "no copy-number change" when the block held 10% tumor.',
    'Calling CDKN2A homozygous by eye, without a known single-copy loss beside it.',
    'Treating a class with a score of 0.4 as a diagnosis.',
    'Applying +7/-10 to a xanthoastrocytoma or to a child.',
  ],
};
const Q3: Question[] = [
  Q('copy-number', 1, 'A genome plot from a right temporal diffuse glioma in a 63-year-old shows all of chromosome 7 slightly up, all of 10 down and a narrow peak of +3.5 on 7p. Which statement about the peak is right?', ['It reflects the extra whole chromosome 7', 'It is a homozygous deletion drawn upside down', 'It proves an IDH mutation', 'It is a focal amplification, EGFR in the first place'], 3, 'A narrow peak far above the level of the chromosome means many copies of a small stretch, and on 7p in glioma that is EGFR. One extra chromosome 7 gives at most +0.58. Deletions point down, and +7/-10 with EGFR is a pattern of IDH-wildtype glioblastoma.', ['c3', 'c11']),
  Q('copy-number', 2, 'FISH reports 1p/19q codeletion in an IDH-mutant glioma of a 37-year-old. The array shows loss of the outer 30 Mb of 1p only, normal rest of 1p, and ATRX is lost. What is the diagnosis?', ['Astrocytoma, IDH-mutant', 'Oligodendroglioma, IDH-mutant, 1p/19q-codeleted', 'Oligoastrocytoma, IDH-mutant', 'Diffuse glioma, IDH-mutant, NEC'], 0, 'Only whole-arm loss of both 1p and 19q counts. The FISH probe lay in a small lost piece, which is how 3.6% of astrocytic gliomas came out falsely codeleted. ATRX loss fits astrocytoma, and NEC is wrong because the tumor fits a WHO type.', ['fish', 'oligo']),
  Q('copy-number', 3, 'In an IDH-mutant astrocytoma with about 30% tumor, CDKN2A sits at -0.5. Chromosome 13, known to have lost one copy, sits at -0.23. What is the best reading of CDKN2A?', ['One copy lost', 'Two copies kept', 'Both copies lost', 'Not assessable, since it is above -1.1'], 2, 'At 30% tumor one lost copy gives log2(0.85) = -0.23 and two lost copies give log2(0.70) = -0.51. The gene lies twice as deep as the known single loss, so both are gone. A fixed cut such as -1.1 comes from one study and fails in samples with little tumor.', ['hemi', 'eano']),
  Q('copy-number', 4, 'A methylation classifier returns "glioblastoma, RTK II" with a score of 0.41 for a small biopsy. The slide shows scattered atypical cells in brain tissue. What do you do with the class?', ['Report it as an integrated diagnosis', 'Discard it and look at the tumor share', 'Accept it, since it is the highest score on the list', 'Report it as grade 3 because the score is low'], 1, 'Scores under 0.5 should be discarded, and low scores go with low tumor share, which this slide also suggests. There is always a highest class on the list, which does not make it true. The score has nothing to do with grade.', ['who21', 'low']),
  Q('copy-number', 5, 'A 2-year-old has a large parietal embryonal tumor. The plot is flat except for a tall needle near the end of 19q. Which stain will support the diagnosis?', ['INI1', 'LIN28A', 'Nuclear beta-catenin', 'L1CAM'], 1, 'A needle at 19q13.42 is the C19MC amplification of embryonal tumor with multilayered rosettes, and LIN28A is the usual stain for it. INI1 loss goes with loss on 22. Beta-catenin belongs to WNT medulloblastoma with monosomy 6, and L1CAM to ZFTA ependymoma.', ['etmr', 'who21']),
  Q('copy-number', 6, 'Chromosome 11 shows more than ten abrupt jumps between two or three copy levels. All other chromosomes are quiet. The tumor is a parietal mass in an 8-year-old with clear cells and branching capillaries. Which mechanism and which test fit?', ['Double minutes, EGFR FISH', 'Tandem duplication of 7q34, FISH for BRAF', 'Chromothripsis, and an RNA panel for a ZFTA fusion', 'Isochromosome, beta-catenin stain'], 2, 'Many jumps on one chromosome are the mark of chromothripsis, and at 11q13 it creates the ZFTA fusion of supratentorial ependymoma. Double minutes make a needle, a tandem duplication one small step, and an isochromosome a single switch at the centromere.', ['shat', 'epen']),
  Q('copy-number', 7, 'An array plot from a cerebral lesion is flat. The tumor share is estimated at 15%. Which alteration would still be visible?', ['Trisomy 7', 'Loss of one chromosome 10', 'EGFR at 40 copies', 'TERT promoter mutation'], 2, 'Forty copies at 15% tumor still give a ratio of about 3.9, or +1.9 on the log2 scale. A single gained or lost copy moves the line only by about 0.1, which is lost in the noise. A point mutation is never visible on a copy-number plot.', ['depth', 'hemi']),
];
const C3 = C('copy-number', [
  ['log2 ratio of one lost copy, pure tumor and 50% tumor', '-1.0 and -0.42.'],
  ['Gain against amplification', 'Gain: a step of one or two copies over an arm. Amplification: a needle, many copies of a small stretch.'],
  ['+7/-10', 'Whole chromosome 7 gained, whole chromosome 10 lost. A glioblastoma criterion in adults, not alone under 40.'],
  ['True 1p/19q codeletion', 'Loss of the whole 1p arm and the whole 19q arm, each to the centromere.'],
  ['C19MC amplification', 'Needle at 19q13.42: embryonal tumor with multilayered rosettes (91%).'],
  ['Isochromosome 17q', '17p lost and 17q gained. In 48% of Group 4 medulloblastomas.'],
  ['Chromothripsis', 'One chromosome shattered and rejoined at random: many jumps between a few levels.'],
  ['Double minutes', 'DNA circles without centromere, shared unequally: very high gene copies in some cells.'],
  ['Methylation score: match, caution, discard', '0.9 or more (some use 0.84), 0.5 to 0.84, under 0.5.'],
  ['Three diagnoses that need a methylation profile', 'Pediatric-type high-grade glioma (H3- and IDH-wildtype), PFB ependymoma, high-grade astrocytoma with piloid features.'],
]);
const K3: CaseFile[] = [
  K('copy-number', 1, 'The codeletion that was not', 'A 44-year-old woman with seizures. MRI: a left frontal diffuse glioma. The referring hospital reports "oligodendroglioma, IDH-mutant, 1p/19q-codeleted by FISH, grade 3".', [
    step('You look at the slide: oval irregular nuclei in fibrils, 7 mitoses per 2.4 mm². What makes you doubt the report?', [['R132H stain', 'positive'], ['ATRX', 'lost, vessels brown', 'low']], [['-Seven mitoses', 'They would fit a grade 3 oligodendroglioma.'], ['+Lost ATRX', 'ATRX loss and true codeletion nearly exclude each other.'], ['-The positive R132H stain', 'Both types carry an IDH mutation.']]),
    step('Which test settles it?', [], [['-FISH with the same probes and more nuclei', 'It would repeat the same mistake.'], ['-TERT stain', 'There is no useful one.'], ['+An array or panel over whole arms', 'It shows where the loss begins and ends.']]),
    step('The plot: loss from the tip of 1p to 28 Mb, the rest of 1p at zero. 19q lost in its outer half. 9p down by one copy with a deeper needle at CDKN2A. Read the 1p/19q part.', [['1p', 'lost 0 to 28 Mb of 123'], ['19q', 'outer half lost']], [['-Codeleted, since both arms are hit', 'Hit is not lost. Both whole arms are needed.'], ['+Partial losses, not codeleted', 'The probe at 1p36 fell inside the lost piece.'], ['-Plot failed', 'Steps and needles are clear.']]),
    step('9p sits at -0.5 and the needle at CDKN2A at -1.3. What does that mean?', [['9p', '-0.5', 'low'], ['CDKN2A', '-1.3', 'low']], [['-One copy of CDKN2A is lost, like 9p', 'The arm around it has lost one copy, and the gene lies far deeper.'], ['-Noise', 'A difference of 0.8 at the known gene is not noise.'], ['+Both copies of CDKN2A are lost', 'The arm is your ruler for one lost copy.']]),
    step('The new report line?', [], [['+Astrocytoma, IDH-mutant, grade 4', 'The homozygous deletion sets the grade without necrosis or new vessels.'], ['-Astrocytoma, IDH-mutant, grade 3', 'By mitoses alone, yes. The deletion outranks them.'], ['-Glioblastoma, IDH-wildtype', 'IDH is mutant.'], ['-Oligodendroglioma, IDH-mutant, grade 3', 'Without codeletion this name is closed.']]),
  ], 'Type and grade both changed on one plot. Ask of every 1p/19q result how much of the arm was seen.', ['fish', 'oligo', 'who21', 'hemi']),
  K('copy-number', 2, 'A score of 0.31', 'A 15-year-old boy with headache. MRI: a cerebellar hemisphere mass with a cyst. The biopsy is small. A profile was ordered "to be sure".', [
    step('The classifier returns "control tissue, cerebellum" with a score of 0.31. First thought?', [['Score', '0.31', 'low']], [['-No tumor, close the case', 'A score under 0.5 says nothing, in either direction.'], ['+Too little tumor in the tube', 'The usual reason for a class of normal tissue and a low score.'], ['-A new tumor type that nobody has described', 'Possible. It comes last, not first.']]),
    step('What do you check?', [], [['+The slide next to the tissue that was scraped', 'See what actually went into the tube.'], ['-The cloud map, to measure the distance to each class', 'The map has no unit, and the sample lies near normal tissue for the same reason.'], ['-The MGMT state', 'It answers nobody\'s question here.']]),
    step('The scraped corner was cerebellar cortex. The tumor lies beside it: bland cells on long hairs, Rosenthal fibers. The marked area now gives a flat plot with one tiny step beside BRAF at 7q34. What is it?', [['Tumor share', '70%'], ['7q34', '3 copies over 2 Mb', 'high']], [['-BRAF amplification, as in a high-grade glioma', 'A needle would stand at many copies. This is one extra copy.'], ['-Trisomy 7', 'The rest of chromosome 7 lies at zero.'], ['+A tandem duplication: KIAA1549::BRAF', 'The doubled piece joins the two genes.']]),
    step('Score 0.97, class pilocytic astrocytoma. Is the profile needed for the report?', [['Score', '0.97', 'high']], [['-Yes, without it the case would have to be NOS', 'This diagnosis stands on slide and fusion.'], ['+No, it confirms what the slide shows', 'Say so, and quote class, score and version.'], ['-Yes, the score sets the grade', 'The score measures the match, not the behavior.']]),
  ], 'Look at what was scraped before you believe what was computed.', ['low', 'who21', 'j08', 'c9']),
];

export const DOMAIN: Domain = {
  sources, topics: [T1, T2, T3], questions: [...Q1, ...Q2, ...Q3], flashcards: [...C1, ...C2, ...C3], cases: [...K1, ...K2, ...K3],
  notConfirmed: [
    'The flat even film of a pituitary tumor smear, the many macrophages of a demyelination smear seen as the main clue at the bench, the statement that nuclei once frozen stay dark and angular in paraffin and the handling steps of a smear (light pressure, wet fixation) are standard teaching. No open primary paper was read for them.',
    'The WHO book and the CAP reporting template are closed or were not opened. The rules come from the open WHO summary, the cIMPACT-NOW papers and the CAP guideline.',
    'cIMPACT-NOW updates 11 and 12 are published proposals. They are not yet a formal change of the WHO classification.',
    'Several series on smear and frozen section and on sequencing depth were read as extracts of the open article, not line by line.',
  ],
};
