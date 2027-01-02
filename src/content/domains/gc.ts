import type { CaseFile, CaseStep, Domain, Fact, Flashcard, Question, Source, Topic } from '../types';

// Circumscribed gliomas: pilocytic astrocytoma, PXA, SEGA with tuberous sclerosis, chordoid glioma, astroblastoma and HGAP.
const S = (id: string, label: string, year: number, url: string, note?: string): Source => ({ id: `gc-${id}`, label, year, url, ...(note ? { note } : {}) });
const F = (title: string, body: string, src: string[], extra: Pick<Fact, 'varies' | 'updated'> = {}): Fact => ({ title, body, src: src.map((s) => `gc-${s}`), ...extra });
const Q = (topic: string, n: number, stem: string, choices: string[], answer: number, why: string, src: string[]): Question => ({ id: `${topic}-${n}`, topic, stem, choices, answer, why, src: src.map((s) => `gc-${s}`) });
const C = (topic: string, cards: [string, string][]): Flashcard[] => cards.map(([front, back], i) => ({ id: `fc-${topic}-${i + 1}`, topic, front, back }));
type D = [string, string, ('high' | 'low')?];
/** A case step. The first letter of a choice marks it: "+" correct, "-" not. */
const step = (prompt: string, rows: D[], choices: [string, string][]): CaseStep => ({
  prompt, ...(rows.length ? { data: rows.map(([label, value, flag]) => ({ label, value, ...(flag ? { flag } : {}) })) } : {}),
  choices: choices.map(([t, feedback]) => ({ text: t.slice(1), feedback, ...(t[0] === '+' ? { correct: true } : {}) })),
});
const K = (topic: string, n: number, title: string, setting: string, steps: CaseStep[], takeaway: string, src: string[]): CaseFile => ({ id: `case-${topic}-${n}`, topic, title, setting, steps, takeaway, src: src.map((s) => `gc-${s}`) });
const ABS = 'abstract only';

const sources: Source[] = [
  S('who', 'Louis DN and others. The 2021 WHO classification of tumors of the central nervous system: a summary. Neuro Oncol 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8328013', 'tables read; the prose on circumscribed gliomas could not be opened'),
  S('eano', 'EANO-EURACAN-SNO guidelines on circumscribed astrocytic gliomas, glioneuronal, and neuronal tumors. Neuro Oncol 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9713532'),
  S('collins', 'Collins VP, Jones DTW, Giannini C. Pilocytic astrocytoma: pathology, molecular mechanisms and markers. Acta Neuropathol 2015', 2015, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4436848'),
  S('j08', 'Jones DTW and others. Tandem duplication producing a novel oncogenic BRAF fusion gene defines the majority of pilocytic astrocytomas. Cancer Res 2008', 2008, 'https://doi.org/10.1158/0008-5472.CAN-08-2097', ABS),
  S('j13', 'Jones DTW and others. Recurrent somatic alterations of FGFR1 and NTRK2 in pilocytic astrocytoma. Nat Genet 2013', 2013, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3951336'),
  S('zur', 'Burkhard C and others. A population-based study of the incidence and survival rates in patients with pilocytic astrocytoma. J Neurosurg 2003', 2003, 'https://doi.org/10.3171/jns.2003.98.6.1170', ABS),
  S('rod', 'Rodriguez FJ and others. Anaplasia in pilocytic astrocytoma predicts aggressive behavior. Am J Surg Pathol 2010', 2010, 'https://doi.org/10.1097/PAS.0b013e3181c75238', ABS),
  S('ros', 'Sosunov AA, McKhann GM, Goldman JE. The origin of Rosenthal fibers and their contributions to astrocyte pathology in Alexander disease. Acta Neuropathol Commun 2017', 2017, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5374671'),
  S('rein', 'Reinhardt A and others. Anaplastic astrocytoma with piloid features, a novel molecular class of IDH wildtype glioma. Acta Neuropathol 2018', 2018, 'https://doi.org/10.1007/s00401-018-1837-8', ABS),
  S('cim', 'Cimino PJ and others. Expanded analysis of high-grade astrocytoma with piloid features. Acta Neuropathol 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9844520'),
  S('hg26', 'Zhang and others. High-grade astrocytoma with piloid features: a clinical and genomic analysis of prognostic factors using a large cohort. Neuro Oncol 2026', 2026, 'https://doi.org/10.1093/neuonc/noag145', ABS),
  S('hgk', 'Kokossis and others. Pediatric high-grade astrocytoma with piloid features: a comprehensive literature review. Pediatr Blood Cancer 2026', 2026, 'https://doi.org/10.1002/1545-5017.70072', ABS),
  S('kang', 'Kang and others. High-grade astrocytoma with piloid features: an aggressive clinicogenomic entity distinct from pilocytic astrocytoma. J Korean Med Sci 2026', 2026, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12976636'),
  S('pdq', 'National Cancer Institute. Childhood astrocytomas, other gliomas, and glioneuronal/neuronal tumors treatment (PDQ), health professional version', 2025, 'https://www.cancer.gov/types/brain/hp/child-astrocytoma-treament-pdq', 'first part of the page read, version of April 2025'),
  S('fang', 'Fangusaro J and others. Selumetinib in paediatric patients with BRAF-aberrant or NF1-associated low-grade glioma: a phase 2 trial. Lancet Oncol 2019', 2019, 'https://doi.org/10.1016/S1470-2045(19)30277-3', ABS),
  S('ff1', 'Kilburn LB and others. The type II RAF inhibitor tovorafenib in relapsed/refractory pediatric low-grade glioma: the phase 2 FIREFLY-1 trial. Nat Med 2024', 2024, 'https://doi.org/10.1038/s41591-023-02668-y', ABS),
  S('fdatov', 'FDA grants accelerated approval to tovorafenib for patients with relapsed or refractory BRAF-altered pediatric low-grade glioma', 2024, 'https://www.fda.gov/drugs/resources-information-approved-drugs/fda-grants-accelerated-approval-tovorafenib-patients-relapsed-or-refractory-braf-altered-pediatric'),
  S('eutov', 'Tovorafenib approved in Europe for BRAF-altered relapsed or refractory pediatric low-grade glioma. OncLive 2026', 2026, 'https://www.onclive.com/view/tovorafenib-approved-in-europe-for-braf-altered-r-r-pediatric-low-grade-glioma', 'news report of the approval'),
  S('ff2', 'LOGGIC/FIREFLY-2: tovorafenib versus chemotherapy, first-line, phase 3 (NCT05566795). ClinicalTrials.gov', 2026, 'https://clinicaltrials.gov/study/NCT05566795'),
  S('dt', 'Bouffet E and others. Dabrafenib plus trametinib in pediatric glioma with BRAF V600 mutations. N Engl J Med 2023', 2023, 'https://doi.org/10.1056/NEJMoa2303815', ABS),
  S('fdadt', 'FDA approves dabrafenib with trametinib for pediatric patients with low-grade glioma with a BRAF V600E mutation', 2023, 'https://www.fda.gov/drugs/resources-information-approved-drugs/fda-approves-dabrafenib-trametinib-pediatric-patients-low-grade-glioma-braf-v600e-mutation'),
  S('ida', 'Ida CM and others. Pleomorphic xanthoastrocytoma: natural history and long-term follow-up. Brain Pathol 2015', 2015, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4400218'),
  S('zh', 'Zhang and others. Clinical, morphological, and molecular study on grade 2 and 3 pleomorphic xanthoastrocytoma. Curr Oncol 2023', 2023, 'https://doi.org/10.3390/curroncol30020183', ABS),
  S('ebr', 'Ebrahimi A and others. Pleomorphic xanthoastrocytoma is a heterogeneous entity with pTERT mutations prognosticating shorter survival. Acta Neuropathol Commun 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8751269'),
  S('damp', 'Dampier and others. Molecular, histologic, and clinical characterization of methylation class pleomorphic xanthoastrocytoma: 469 tumors. Neurooncol Adv 2025', 2025, 'https://doi.org/10.1093/noajnl/vdaf089', ABS),
  S('viz', 'Vizcaino and others. Comparing loss of p16 and MTAP expression in detecting CDKN2A homozygous deletion in PXA. J Neuropathol Exp Neurol 2024', 2024, 'https://doi.org/10.1093/jnen/nlae076', ABS),
  S('wolf', 'Wolf and others. Challenging CDKN2A assessment in BRAF-altered gliomas. Acta Neuropathol Commun 2025', 2025, 'https://doi.org/10.1186/s40478-025-02089-7', ABS),
  S('dias', 'Dias-Santagata D and others. BRAF V600E mutations are common in pleomorphic xanthoastrocytoma. PLoS One 2011', 2011, 'https://doi.org/10.1371/journal.pone.0017948', ABS),
  S('kor', 'Korshunov A and others. Epithelioid glioblastomas stratify into established diagnostic subsets upon integrated molecular analysis. Brain Pathol 2018', 2018, 'https://doi.org/10.1111/bpa.12566', ABS),
  S('pox', 'Memon A, Minhas MK. Pleomorphic xanthoastrocytoma. PathologyOutlines.com', 2024, 'https://www.pathologyoutlines.com/topic/cnstumorpleomorphicxanthoastrocytoma.html', 'textbook-style summary'),
  S('ex1', 'Franz DN and others. Everolimus for subependymal giant cell astrocytomas associated with tuberous sclerosis complex (EXIST-1). Lancet 2013', 2013, 'https://doi.org/10.1016/S0140-6736(12)61134-9', ABS),
  S('ex2', 'Franz DN and others. Long-term use of everolimus in patients with tuberous sclerosis complex: final results from EXIST-1. PLoS One 2016', 2016, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4924870'),
  S('tsc', 'Northrup H and others. Updated international tuberous sclerosis complex diagnostic criteria and surveillance and management recommendations. Pediatr Neurol 2021', 2021, 'https://doi.org/10.1016/j.pediatrneurol.2021.07.011'),
  S('tos', 'Jansen AC and others. Newly diagnosed and growing subependymal giant cell astrocytoma in adults with TSC: results from the TOSCA study. Front Neurol 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6688052'),
  S('hew', 'Hewer E, Vajtai I. Consistent nuclear expression of thyroid transcription factor 1 in subependymal giant cell astrocytomas. Clin Neuropathol 2015', 2015, 'https://doi.org/10.5414/NP300818', ABS),
  S('mul', 'Mulone D and others. Solitary subependymal giant cell astrocytoma lacking TSC1/2 mutations and TTF-1 expression. Neuropathology 2025', 2025, 'https://doi.org/10.1111/neup.13013', ABS),
  S('kim', 'Kim H and others. Clinical manifestations and treatments of patients with tuberous sclerosis with subependymal giant cell astrocytoma. Pediatr Neurol 2025', 2025, 'https://doi.org/10.1016/j.pediatrneurol.2025.02.003', ABS),
  S('fel', 'Feliciano DM. The neurodevelopmental pathogenesis of tuberous sclerosis complex. Front Neuroanat 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7381175'),
  S('tah', 'Tahiri Elousrouti L and others. Subependymal giant cell astrocytoma: a case report and review of the literature. J Med Case Rep 2016', 2016, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4748639'),
  S('pos', 'Abdelzaher E. Subependymal giant cell astrocytoma. PathologyOutlines.com', 2024, 'https://www.pathologyoutlines.com/topic/cnstumorsubependymalgiantcell.html', 'textbook-style summary'),
  S('dan', 'Danassegarane G and others. Subependymal giant-cell astrocytoma: a surgical review in the modern era of mTOR inhibitors. Neurochirurgie 2022', 2022, 'https://doi.org/10.1016/j.neuchi.2022.07.003', ABS),
  S('good', 'Goode B and others. A recurrent kinase domain mutation in PRKCA defines chordoid glioma of the third ventricle. Nat Commun 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5824822'),
  S('bel', 'Bellamy and others. Pseudokinase-converting mutation in protein kinase C alpha drives chordoid glioma by pathway rewiring. Proc Natl Acad Sci USA 2026', 2026, 'https://doi.org/10.1073/pnas.2524934123', ABS),
  S('yao', 'Yao and others. PRKCA D463H mutation in chordoid glioma of the third ventricle: a cohort of 16 cases. J Neuropathol Exp Neurol 2020', 2020, 'https://doi.org/10.1093/jnen/nlaa107', ABS),
  S('wang', 'Wang and others. Chordoid glioma: a clinicopathological study. Zhonghua Bing Li Xue Za Zhi 2021', 2021, 'https://doi.org/10.3760/cma.j.cn112151-20210111-00025', 'English abstract only'),
  S('bong', 'Bongetta D and others. Chordoid glioma: a rare radiologically, histologically, and clinically mystifying lesion. World J Surg Oncol 2015', 2015, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4453048'),
  S('pit', 'Kleinschmidt-DeMasters BK, Lopes MBS. Update on hypophysitis and TTF-1 expressing sellar region masses. Brain Pathol 2013', 2013, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8029353'),
  S('hir', 'Hirose T and others. Astroblastoma: a distinct tumor entity characterized by alterations of the X chromosome and MN1 rearrangement. Brain Pathol 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8028274'),
  S('fud', 'Fudaba H and others. Well-differentiated astroblastoma with both focal anaplastic features and a meningioma 1 gene alteration. NMC Case Rep J 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7538458'),
  S('chg', 'Chang and others. Survival outcomes of astroblastoma, MN1-altered: systematic review and individual patient data meta-analysis. J Clin Neurosci 2026', 2026, 'https://doi.org/10.1016/j.jocn.2026.112413', ABS),
  S('shi', 'Shi and others. Oncogenic fusions converge on shared mechanisms in initiating astroblastoma. Nature 2025', 2025, 'https://doi.org/10.1038/s41586-025-08981-5', ABS),
];

/* ───────────── 1. pilocytic ───────────── */
const pilocytic: Topic = {
  id: 'pilocytic', name: 'Pilocytic astrocytoma', short: 'Pilocytic', pillar: 'lowgrade', hue: 28, icon: 'Baby',
  oneLiner: 'The most common brain tumor of childhood: two patterns, one broken pathway, and features that look worse than they are.',
  bigIdeas: [
    'Look for two patterns side by side: compact hair-like cells with Rosenthal fibers, and loose cells with microcysts and granular bodies.',
    'Every tumor has a change in the MAPK growth pathway. The KIAA1549::BRAF fusion is the usual one, above all in the cerebellum.',
    'Glomeruloid vessels, infarct-like necrosis and a few ugly nuclei do not raise the grade.',
    'Brisk mitoses, ATRX loss or a CDKN2A/B deletion do raise the alarm: think of high-grade astrocytoma with piloid features, which only DNA methylation proves.',
    'In infants with a hypothalamic mass, one even pattern in mucin means pilomyxoid astrocytoma.',
  ],
  tools: ['biphasic-slider', 'braf-fusion', 'benign-but-scary'],
  facts: [
    F('The words first', '- Piloid: shaped like a hair, a cell with one long thin process at each end.\n- Biphasic: two patterns in one tumor.\n- Rosenthal fiber: a thick, bright pink, corkscrew rod inside an astrocyte process.\n- Eosinophilic granular body (EGB): a cluster of bright pink droplets.\n- MAPK pathway: the chain RAS, RAF, MEK, ERK that tells a cell to grow.\n- Circumscribed: grows as a lump with a fairly clear edge, unlike a diffuse glioma ([[astrocytoma]]).', ['collins', 'eano']),
    F('Who and where', 'It makes up 15.4% of brain tumors from birth to 19 years and is the most common one at that age.\n- All ages together: cerebellum 42%, cerebral hemispheres and other supratentorial sites 36%, optic pathway and hypothalamus 9%, brainstem 9%, cord 2%.\n- Children: cerebellum 67%.\n- Adults: cerebellum and supratentorial sites 33% each.', ['collins']),
    F('Gross and MRI', 'Classic picture: a cyst with a bright enhancing nodule in its wall, in a cerebellar hemisphere. Optic pathway tumors thicken the nerve or chiasm. The enhancement comes from leaky vessels, not from malignancy. Brainstem tumors often grow outward into the fourth ventricle.', ['eano', 'collins']),
    F('Under the microscope', '- Compact areas: parallel bipolar cells, dense fibrils, Rosenthal fibers.\n- Loose areas: cells with several short processes, microcysts, EGBs, sometimes a few nuclei on the rim of one cell.\n- Vessels: thick, glassy (hyalinized) or glomeruloid.\nOnly 72% of tumors in one series of 87 children showed both patterns, so a small biopsy can miss one.', ['collins', 'kang']),
    F('Rosenthal fibers, up close', 'They are packed GFAP, vimentin and synemin filaments mixed with alphaB-crystallin and Hsp27. Electron microscopy: dark, shapeless material with no membrane, filaments streaming around it.\nThey mean slow, long-standing astrocyte change, not tumor. They also fill chronic gliosis (beside a [[craniopharyngioma]], for example) and Alexander disease.', ['ros']),
    F('Stains', '- GFAP: strong in the piloid cells, weaker in the loose cells.\n- Ki-67: usually low; up to 4% is common.\n- IDH1 R132H: negative. ATRX: kept.\n- BRAF V600E antibody: negative in fusion tumors, because it sees only the point mutation.\nVessel nuclei are the built-in control for ATRX.', ['collins', 'eano']),
    F('The fusion', 'A stretch of about 2 million bases at 7q34 is copied in tandem. The front of KIAA1549 lands on the back of BRAF. The brake domain of BRAF is lost and its kinase stays on.\n- Found in 70 of 96 tumors (73%) overall and in about 90% of cerebellar ones.\n- The usual joint is exon 16 to exon 9, then 15 to 9, then 16 to 11.\n- A copy-number plot shows a small step up on 7q ([[copy-number]]).', ['j08', 'j13', 'collins']),
    F('The other 27%', 'All 96 tumors in the same study had some MAPK change: FGFR1 hotspot mutations (5), BRAF V600E (4), NF1 loss (3), and rare KRAS, NTRK2 and PTPN11 events. FGFR1 and NTRK2 changes sat outside the cerebellum. One hit is enough: this is a single-pathway disease.', ['j13']),
    F('Grade and what it may show', 'CNS WHO grade 1. These do NOT change the grade:\n- glomeruloid vessels\n- infarct-like necrosis without a fence of nuclei\n- large smudged (degenerate) nuclei\n- rare mitoses\n- growth into the leptomeninges or the nearby brain\nDiagnose the tumor first, then grade it. Grading rules for diffuse gliomas do not apply.', ['collins']),
    F('Anaplasia', 'The Mayo definition: at least 4 mitoses in 10 high-power fields plus crowding and clear atypia, with or without necrosis. It was found in 34 of about 2,200 tumors (1.7%), with a median survival of 24 months. Today such a case should go for methylation testing, because many prove to be high-grade astrocytoma with piloid features ([[rare-circumscribed]]).', ['rod', 'rein']),
    F('Pilomyxoid astrocytoma', 'A subtype of infants, mostly under 1 year, in the hypothalamus and chiasm. Even bipolar cells lie in mucin and point at vessels. Rosenthal fibers and EGBs are characteristically absent. It recurs and seeds the spinal fluid more often. Older books call it grade 2; give the subtype in the report and describe the features.', ['collins'], { varies: true }),
    F('NF1', 'About 15% of people with neurofibromatosis type 1 get a pilocytic astrocytoma, mostly of the optic pathway; NCI gives up to 20% for optic pathway glioma. Many are never biopsied, because the scan and the skin are enough. See [[tumor-syndromes]].', ['collins', 'pdq']),
    F('Outcome', 'In a population study of 55 patients, 100% were alive at 5 years and 95.8% at 10 years. What decides the course is whether the surgeon can take it all out. Midline tumors often become a long illness with regrowth. In children with low-grade glioma, BRAF V600E did worse than no V600E: 10-year progression-free survival 27% against 60%. An added CDKN2A/B deletion is a further warning.', ['zur', 'pdq']),
    F('The drug the test opens', '- V600E: dabrafenib plus trametinib, FDA approved from age 1 in March 2023. Response 47% against 11% with chemotherapy; median time to progression 20.1 against 7.4 months (73 and 37 children).\n- Fusion or V600, relapsed: tovorafenib, FDA accelerated approval from 6 months of age in April 2024 (response in 51% of 76), and EU conditional approval in April 2026.\n- NF1 or BRAF change, relapsed: selumetinib gave responses in 40% and 36% (25 children each) in phase 2.\nFirst-generation V600E drugs do not suit a fusion, so the report must name the exact change.', ['dt', 'fdadt', 'fdatov', 'ff1', 'eutov', 'fang'], { updated: 'Updated 2026' }),
    F('What the report says', 'Site, diagnosis, CNS WHO grade 1, the patterns seen, mitotic count, and the MAPK finding with the test used. Example: "Cerebellum: pilocytic astrocytoma, CNS WHO grade 1, KIAA1549::BRAF fusion (RNA sequencing)." If testing failed, add NOS. First-line tovorafenib against chemotherapy is being tested in LOGGIC/FIREFLY-2 (418 enrolled, main result due from mid-2027).', ['who', 'ff2'], { updated: 'Updated 2026' }),
  ],
  traps: [
    'Calling glomeruloid vessels in a child\'s cerebellar cyst wall a glioblastoma.',
    'Reading Rosenthal fibers alone as tumor: the wall of a craniopharyngioma or an old scar is full of them.',
    'Taking a negative BRAF V600E stain as "BRAF normal". The stain cannot see the fusion.',
    'Calling a loose, round-nucleus area an oligodendroglioma. Ask for the age, IDH and the other half of the tumor.',
    'Filing a posterior fossa "pilocytic astrocytoma" of a 50-year-old without ATRX and CDKN2A/B.',
  ],
};
const qPilo: Question[] = [
  Q('pilocytic', 1, 'A 7-year-old has a cerebellar cyst with an enhancing nodule. The slide shows parallel hair-like cells with bright pink corkscrew rods next to loose areas with microcysts. Glomeruloid vessels line the cyst wall. Mitoses are not found. What is the grade?', ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade cannot be given without methylation'], 0, 'This is a pilocytic astrocytoma, CNS WHO grade 1, and glomeruloid vessels are an accepted feature. Grade 4 would be right if you applied the rule for diffuse astrocytic tumors, but that rule only starts once the tumor is a diffuse glioma. Methylation is not needed when the site, age and both patterns fit.', ['collins']),
  Q('pilocytic', 2, 'Which finding best explains why the BRAF V600E antibody is negative in most cerebellar pilocytic astrocytomas?', ['The tumor carries a fusion, not the point mutation', 'BRAF plays no part in tumors of the cerebellum', 'The antibody fails in children', 'The tumor cells make no BRAF protein at all', 'An IDH mutation hides the binding site'], 0, 'About 90% of cerebellar tumors carry KIAA1549::BRAF, which leaves codon 600 normal, and the antibody binds only the V600E protein. BRAF is very much involved and the protein is present. Fusions need RNA sequencing, FISH or a copy-number step at 7q34.', ['collins', 'j13']),
  Q('pilocytic', 3, 'An 8-month-old has a large chiasmatic and hypothalamic mass. Even bipolar cells lie in blue-gray mucin with their long axis toward vessels. There are no Rosenthal fibers and no granular bodies. Best diagnosis?', ['Pilocytic astrocytoma, classic', 'Ependymoma', 'Pilomyxoid astrocytoma', 'Chordoid glioma', 'Diffuse midline glioma'], 2, 'Age under 1 year, hypothalamic site, one even pattern in mucin and angiocentric cells define pilomyxoid astrocytoma. Classic pilocytic tumors have two patterns and usually Rosenthal fibers. Ependymoma also surrounds vessels, but with a fibrillary halo and no myxoid sea. Chordoid glioma is a tumor of adults with epithelioid cords.', ['collins']),
  Q('pilocytic', 4, 'A suprasellar biopsy from a 12-year-old shows dense fibrillary tissue packed with Rosenthal fibers, very few cells, and no microcysts. The MRI shows a calcified cystic mass. What should you suspect first?', ['Pilocytic astrocytoma, grade 1', 'Reactive gliosis beside a craniopharyngioma', 'Alexander disease of the adolescent type', 'High-grade astrocytoma with piloid features'], 1, 'Rosenthal fibers mark long-standing astrocyte change, and the brain around a craniopharyngioma is a classic place. Few cells, no second pattern and a calcified cyst all point away from a glioma. Ask for deeper tissue. Alexander disease is a diffuse white matter disease and not a calcified mass.', ['ros', 'collins']),
  Q('pilocytic', 5, 'A 48-year-old has a cerebellar tumor with piloid cells, 7 mitoses in 10 high-power fields, glomeruloid vessels and nuclei that have lost ATRX while vessel nuclei keep it. Which test settles the diagnosis?', ['BRAF V600E antibody on a second block', 'H3 K27M antibody', 'Ki-67 in the hot spot', 'IDH1 R132H antibody', 'DNA methylation profiling'], 4, 'Adult age, brisk mitoses and ATRX loss fit high-grade astrocytoma with piloid features, and that type is defined by its methylation profile. BRAF V600E is found in only about 2% of them. IDH and H3 K27M help to exclude others but cannot prove this one.', ['cim', 'rod']),
  Q('pilocytic', 6, 'A copy-number plot of a child\'s cerebellar tumor is flat except for a narrow step up near the end of 7q, about 2 million bases wide. What does it show?', ['Whole chromosome 7 gain, as in glioblastoma with loss of 10', 'EGFR amplification', 'CDK6 amplification', 'A tandem duplication joining KIAA1549 to BRAF', 'An artifact of low tumor purity'], 3, 'The narrow gain at 7q34 is the footprint of the tandem duplication behind KIAA1549::BRAF. Whole chromosome 7 gain lifts both arms and usually comes with loss of 10. EGFR sits on 7p and CDK6 near the middle of 7q.', ['j08']),
  Q('pilocytic', 7, 'A 9-year-old with a hypothalamic pilocytic astrocytoma grows through chemotherapy. RNA sequencing shows KIAA1549::BRAF. Which drug has an FDA approval (accelerated) that covers this relapsed tumor?', ['Dabrafenib plus trametinib', 'Tovorafenib', 'Everolimus', 'Vorasidenib', 'Selumetinib'], 1, 'Tovorafenib was approved in April 2024 for relapsed or refractory low-grade glioma with a BRAF fusion, rearrangement or V600 mutation from 6 months of age. Dabrafenib plus trametinib is approved for V600E only. Selumetinib was active in phase 2, but its glioma use is not an approved label. Everolimus is for SEGA, vorasidenib for IDH-mutant glioma.', ['fdatov', 'fdadt', 'fang']),
];
const fPilo = C('pilocytic', [
  ['Piloid', 'Hair-like: a bipolar cell with a long thin process at each end.'],
  ['Rosenthal fiber: look and content', 'Bright pink corkscrew rod. GFAP filaments with alphaB-crystallin and Hsp27.'],
  ['Eosinophilic granular body', 'Cluster of bright pink droplets; sign of a slow-growing tumor.'],
  ['KIAA1549::BRAF: how often?', 'About 73% of all pilocytic astrocytomas, about 90% in the cerebellum.'],
  ['How does the fusion arise?', 'Tandem duplication of about 2 Mb at 7q34. BRAF loses its brake domain.'],
  ['Most common fusion joint', 'KIAA1549 exon 16 to BRAF exon 9.'],
  ['Four scary features allowed in grade 1', 'Glomeruloid vessels, infarct-like necrosis, degenerate nuclei, leptomeningeal growth.'],
  ['Anaplasia in pilocytic astrocytoma (Mayo)', 'At least 4 mitoses per 10 HPF plus crowding and clear atypia.'],
  ['Pilomyxoid astrocytoma: who, where, what is missing?', 'Infants, hypothalamus and chiasm. No Rosenthal fibers, no granular bodies.'],
  ['10-year survival of pilocytic astrocytoma', '95.8% in a population study.'],
]);
const kPilo: CaseFile[] = [
  K('pilocytic', 1, 'The cyst in the cerebellum', 'Girl, 6 years, brown skin. Three weeks of morning vomiting and a wide gait. MRI: cyst of the left cerebellar hemisphere with a bright nodule.', [
    step('The frozen section arrives. What do you say to the surgeon?', [['Smear', 'long hair-like processes, bland oval nuclei'], ['Frozen', 'compact and loose areas, a few bright corkscrew rods'], ['Mitoses', 'none seen']], [
      ['-High-grade glioma because the nodule enhances', 'Enhancement comes from leaky vessels here and says nothing about grade.'],
      ['+Fits pilocytic astrocytoma; aim for full removal', 'Right. Site, age, smear and both patterns agree, and complete removal is the best treatment.'],
      ['-Medulloblastoma; please stop and close', 'Medulloblastoma smears as small dark cells with almost no processes.'],
      ['-Reactive gliosis only', 'A cyst with a nodule and two tissue patterns is a tumor.'],
    ]),
    step('On the permanent slide, rows of glomeruloid vessels line the cyst wall, and one field shows bland necrosis without a fence of nuclei.', [['Ki-67', '3%'], ['Mitoses', '1 in 10 high-power fields']], [
      ['-Raise to grade 4 for vessels and necrosis', 'That rule belongs to diffuse astrocytic tumors.'],
      ['-Call it anaplastic', 'Anaplasia needs at least 4 mitoses per 10 high-power fields plus crowding and atypia.'],
      ['+Keep grade 1', 'Right. Both features are accepted, and the growth rate is low.'],
      ['-Leave the grade out', 'Site, age and histology are typical, so grade 1 can stand.'],
    ]),
    step('Which test finds the expected driver?', [['BRAF V600E antibody', 'negative']], [
      ['-Repeat the V600E antibody on another block', 'It can only see the point mutation.'],
      ['-IDH1 sequencing', 'IDH mutation is not expected in a child with this tumor.'],
      ['-TERT promoter sequencing for hidden malignancy', 'Not a question raised by this slide.'],
      ['+RNA fusion panel', 'Right. It names the partner and the joint. FISH or a copy-number plot are alternatives.'],
    ]),
    step('The panel reports KIAA1549 exon 16 joined to BRAF exon 9. Write the line.', [['Post-operative MRI', 'no tumor left']], [
      ['+Pilocytic astrocytoma, CNS WHO grade 1, KIAA1549::BRAF', 'Right. Site, type, grade and driver in one line.'],
      ['-Low-grade glioma, BRAF-mutant, treat with dabrafenib', 'The fusion is not V600E, and a fully removed tumor needs no drug.'],
      ['-Pilocytic astrocytoma with microvascular proliferation, grade 2', 'Vessels do not change the grade.'],
      ['-Circumscribed glioma, NEC', 'NEC is for results that do not fit any type. These fit well.'],
    ]),
  ], 'Name the tumor first. Once it is a pilocytic astrocytoma, glomeruloid vessels and infarct-like necrosis lose their meaning, and full removal is usually the cure.', ['collins', 'j13', 'zur']),
  K('pilocytic', 2, 'Hair-like, but wrong age', 'Man, 46 years, pale skin. Two months of double vision. MRI: cerebellar mass with patchy enhancement. An outside report says "pilocytic astrocytoma".', [
    step('You review the slide. Which finding troubles you most?', [['Pattern', 'piloid cells, crowded'], ['Rosenthal fibers', 'few'], ['Mitoses', '8 in 10 high-power fields', 'high'], ['Ki-67', '18%', 'high']], [
      ['-The scarce Rosenthal fibers', 'They can be rare in a true pilocytic tumor too.'],
      ['+The mitotic count', 'Right. At least 4 per 10 high-power fields with crowding and atypia was the old mark of anaplasia.'],
      ['-The patchy enhancement seen on the scan', 'Pilocytic tumors enhance as well.'],
      ['-The cerebellar site', 'The cerebellum is common for both candidates.'],
    ]),
    step('Which two stains are the most useful next?', [], [
      ['-Synaptophysin and NeuN', 'No neuronal question is open.'],
      ['-EMA and progesterone receptor', 'Those look for meningioma.'],
      ['+ATRX and p16 (or MTAP)', 'Right. Loss of ATRX and of CDKN2A/B is frequent in high-grade astrocytoma with piloid features.'],
      ['-CD34 and reticulin for a superficial PXA', 'Site and cells do not suggest PXA.'],
    ]),
    step('ATRX is lost in tumor nuclei and kept in vessels. IDH1 R132H and H3 K27M are negative.', [['CDKN2A/B', 'homozygous deletion', 'low'], ['NF1', 'mutation']], [
      ['-This proves astrocytoma, IDH-mutant', 'ATRX loss alone does not. IDH is needed.'],
      ['+Send DNA methylation', 'Right. The type is defined by its methylation profile.'],
      ['-Sign out as pilocytic astrocytoma, grade 1, with a note about ATRX', 'The deletion, ATRX loss and mitoses argue against it.'],
      ['-Sign out as glioblastoma', 'Piloid cells, NF1 and ATRX loss without TERT, EGFR or 7/10 changes do not fit best.'],
    ]),
    step('The classifier matches high-grade astrocytoma with piloid features. What do you tell the team?', [['Score', '0.97']], [
      ['-Grade 1, no more treatment needed', 'This tumor behaves far worse than a pilocytic astrocytoma.'],
      ['-Grade 4, median survival under a year', 'Too dark: a cohort of 421 had a median survival of 88 months.'],
      ['-The NF1 mutation alone proves he has the NF1 syndrome', 'It may be only in the tumor. Genetics and skin decide.'],
      ['+No WHO grade is assigned; outcome lies between', 'Right. Between pilocytic astrocytoma and glioblastoma; older age and ATRX change make it worse.'],
    ]),
  ], 'Piloid cells in an adult with mitoses are a question, not an answer. ATRX, CDKN2A/B and methylation separate high-grade astrocytoma with piloid features from pilocytic astrocytoma.', ['cim', 'hg26', 'rod']),
];

/* ───────────── 2. PXA ───────────── */
const pxa: Topic = {
  id: 'pxa', name: 'Pleomorphic xanthoastrocytoma', short: 'PXA', pillar: 'lowgrade', hue: 46, icon: 'Eye',
  oneLiner: 'Ugly giant cells on the surface of a young temporal lobe: read the reticulin, the droplets and two genes before you say glioblastoma.',
  bigIdeas: [
    'Size and ugliness of nuclei do not grade this tumor. Mitoses do.',
    'The pair BRAF V600E plus homozygous CDKN2A/B deletion is the signature. Either one alone fits other tumors too.',
    'Grade 3 starts at 2.5 mitoses per square millimeter (5 in 10 fields of 0.2 square millimeters).',
    'Granular bodies and single-cell reticulin speak for PXA, but giant cell glioblastoma can also hold reticulin, so never use one clue alone.',
    'Many tumors called epithelioid glioblastoma in young people are PXAs by methylation.',
  ],
  tools: ['ugly-not-deadly', 'pxa-grader', 'reticulin-trainer'],
  facts: [
    F('The words first', '- Pleomorphic: cells of very different size and shape.\n- Xanthomatous: foamy, filled with lipid droplets.\n- Reticulin: fine type III collagen fibers that a silver stain turns black.\n- Epithelioid: round, pink, with a sharp border like an epithelial cell.\n- Homozygous deletion: both copies of a gene are gone.\n- Square millimeter (mm2): the fair unit for counting mitoses, because microscope fields differ in size.', ['pox', 'ebr']),
    F('Who and where', 'Children and young adults: median age 21.5 years in the Mayo series, 31 of 74 under 18. Seizures were the first sign in 64%. The tumor sits on the surface of the brain and often touches the leptomeninges. The temporal lobe is the favorite, yet it was involved in only 43% of that series.', ['ida', 'pox']),
    F('Gross and MRI', 'A superficial mass, often a cyst with a mural nodule that lies against the meninges and enhances. It looks sharply bordered, though single cells creep into the cortex at the edge.', ['pox', 'eano']),
    F('Under the microscope', '- Bundles of plump spindle cells\n- giant cells with one or many dark nuclei and pale nuclear inclusions\n- lipid-laden TUMOR cells: foamy body, tumor nucleus, GFAP positive\n- eosinophilic granular bodies, often many\n- cuffs of lymphocytes around vessels\n- reticulin between single cells\nOn a smear you see spindle to giant cells with long coarse processes and sometimes granular bodies.', ['pox']),
    F('Stains', '- GFAP and S100: positive.\n- CD34: often positive in tumor cells.\n- Synaptophysin or other neuronal markers: a few cells may carry them.\n- BRAF V600E: brown in most, all cells alike.\n- Reticulin: black lines around single cells and small groups.\n- p16 and MTAP: lost; vessels and lymphocytes are the control.\nElectron microscopy shows basal lamina on the cell surface, the base of the reticulin net.', ['pox', 'viz']),
    F('The gene pair', 'BRAF V600E: up to 70% in the European guideline, 86% of 279 tested tumors in the largest methylation cohort. CDKN2A/B homozygous deletion: over 90% of histologic PXA, 87% of 469 by methylation. Tumors without V600E usually carry another MAPK change. The deletion is present in grade 2 tumors too, so it does not set the grade here.', ['eano', 'damp', 'pox'], { updated: 'Updated 2025' }),
    F('How to prove the deletion', 'In 38 PXAs, p16 stain loss found 94.6% of deletions, MTAP loss 73.0%, both together all of them. MTAP lies next door and is spared in about a third. FISH probes that also cover MTAP can read "normal" and miss the loss. If stain and FISH disagree, ask for an array, sequencing or a methylation copy-number plot.', ['viz', 'wolf'], { updated: 'Updated 2025' }),
    F('Grade 2 or 3', '- Under 2.5 mitoses per mm2: grade 2.\n- 2.5 or more per mm2: grade 3.\nThe old form is 5 in 10 high-power fields. That equals 2.5 per mm2 only when 10 fields measure 2 mm2. On a wide-field microscope 10 fields can measure far more, so count by area. Count in the busiest part of the best-fixed block.', ['zh', 'ebr'], { varies: true }),
    F('Necrosis and vessels', 'Necrosis is not a grading rule alone, but it matters: 5-year survival was 42.2% with it and 90.2% without. Endothelial proliferation was common (37 of 46) in tumors with a PXA methylation profile, so it does not exclude PXA.', ['ida', 'ebr']),
    F('Look-alike: giant cell glioblastoma', 'It shares the sharp edge, the giants and sometimes the reticulin.\n- For PXA: granular bodies, lipid-laden tumor cells, CD34, V600E with CDKN2A/B loss, few mitoses.\n- For [[glioblastoma]]: palisading necrosis, many and odd mitoses, strong p53 (TP53 is mutated in most), no granular bodies.\nV600E was found in 1 of 9 giant cell glioblastomas, so the stain alone is not proof.', ['pox', 'dias']),
    F('Look-alikes: epithelioid glioblastoma and ganglioglioma', 'Of 64 tumors called epithelioid glioblastoma, 38 matched PXA by methylation (mostly children and young adults, better outcome), 17 matched IDH-wildtype glioblastoma and 9 a pediatric high-grade type.\n[[ganglioglioma]] shares V600E, CD34 and granular bodies. It has true ganglion cells, no lipid-laden cells, no single-cell reticulin and no CDKN2A/B deletion.', ['kor', 'pox']),
    F('Histology is not enough', 'Of 144 tumors called PXA under the microscope, only 62 matched the PXA methylation class at high score; some matched glioblastoma or ganglioglioma. In the other direction, many methylation PXAs had been signed out as glioblastoma. A TERT promoter mutation (about one in five of the class) goes with shorter survival.', ['ebr', 'damp'], { updated: 'Updated 2025' }),
    F('Outcome', 'Mayo series, 74 patients, 5 years: 90.4% alive without anaplasia (5 or more mitoses per 10 fields or necrosis), 57.1% with it. Freedom from recurrence was 84.9% after complete removal and 45.4% after less. Grade 3 carries a TERT promoter mutation more often (35% against 3%).', ['ida', 'zh']),
    F('What the report says', 'Type, grade, mitoses per mm2 with the area counted, necrosis yes or no, BRAF and CDKN2A/B status with the method, TERT promoter if grade 3. V600E opens dabrafenib plus trametinib. Example: "Right temporal lobe: pleomorphic xanthoastrocytoma, CNS WHO grade 3, 4 mitoses per mm2, BRAF V600E-mutant, CDKN2A/B homozygously deleted."', ['who', 'fdadt']),
  ],
  traps: [
    'Grading by ugliness: giant nuclei are the rule in grade 2.',
    'Taking lipid-laden tumor cells for macrophages. GFAP is positive, CD68 is not.',
    'Counting 10 wide fields and using the cut of 5. Convert to mitoses per mm2.',
    'Trusting a normal FISH for CDKN2A when p16 and MTAP are lost.',
    'Using "reticulin-rich" as proof. Giant cell glioblastoma can be reticulin-rich too.',
  ],
};
const qPxa: Question[] = [
  Q('pxa', 1, 'A 16-year-old with seizures has a superficial temporal cyst with a nodule. The slide shows giant multinucleated cells, foamy GFAP-positive cells, bright droplets and lymphocyte cuffs. You count 1 mitosis in 2 square millimeters. Best line?', ['Giant cell glioblastoma, IDH-wildtype, grade 4', 'Pleomorphic xanthoastrocytoma, grade 3', 'Ganglioglioma, grade 1', 'Pleomorphic xanthoastrocytoma, grade 2'], 3, 'Superficial site, lipid-laden tumor cells and granular bodies make a PXA, and 0.5 mitoses per square millimeter lies under the cut of 2.5. Nuclear ugliness does not count toward grade. Glioblastoma would show brisk mitoses and palisading necrosis. Ganglioglioma lacks lipid-laden tumor cells and has true ganglion cells.', ['pox', 'zh']),
  Q('pxa', 2, 'Your microscope has a field diameter of 0.60 mm (area 0.28 square millimeters). You find 6 mitoses in 10 fields of a PXA. What is the grade?', ['Grade 2, because the density is about 2.1 per square millimeter', 'Grade 3, because 6 is more than the cut of 5', 'Grade 3, because any mitosis counts', 'No grade can be given without a Ki-67 index'], 0, 'Ten fields cover 2.8 square millimeters, so 6 mitoses are 2.1 per square millimeter, under the cut of 2.5. The cut of 5 per 10 fields holds only for fields of about 0.2 square millimeters. Ki-67 supports but does not set the grade.', ['zh', 'ebr']),
  Q('pxa', 3, 'Which pair of findings is the molecular signature of PXA?', ['IDH1 R132H and ATRX loss', 'TERT promoter mutation and EGFR amplification', 'KIAA1549::BRAF and trisomy 7', 'PRKCA D463H alone', 'BRAF V600E and homozygous CDKN2A/B deletion'], 4, 'V600E is found in most PXAs and CDKN2A/B is lost in about nine of ten. IDH with ATRX is astrocytoma, TERT with EGFR is glioblastoma, the KIAA1549 fusion is pilocytic astrocytoma, and PRKCA marks chordoid glioma.', ['eano', 'damp']),
  Q('pxa', 4, 'In a suspected PXA, p16 and MTAP stains are both lost in tumor cells and kept in vessels. CDKN2A FISH is reported as normal. Best next step?', ['Believe FISH and drop the diagnosis of PXA', 'Confirm by array, sequencing or methylation', 'Repeat p16 until one is positive', 'Call the tumor ganglioglioma'], 1, 'FISH probes that span MTAP and CDKN2A can light up falsely and miss the loss in PXA, as a 2025 study showed. Combined p16 and MTAP loss found every deletion in 38 tumors. Dropping PXA would throw away good evidence, and ganglioglioma does not lose CDKN2A/B.', ['wolf', 'viz']),
  Q('pxa', 5, 'A reticulin stain shows fine black lines around almost every single tumor cell. Which statement is right?', ['It proves PXA on its own, without any gene test at all', 'It proves a mesenchymal tumor of the meninges', 'It is the normal pattern of brain tissue', 'It supports PXA but can occur in giant cell glioblastoma', 'It rules out every kind of glioblastoma'], 3, 'Single-cell reticulin is typical of PXA, yet giant cell glioblastoma may be reticulin-rich as well. Use it with granular bodies, lipid-laden cells, mitoses and the gene pair. Normal brain shows reticulin only along vessels and the pia.', ['pox']),
  Q('pxa', 6, 'A 19-year-old has a cortical tumor of round pink cells with big nucleoli, necrosis and 6 mitoses per square millimeter. BRAF V600E is present. The first report says epithelioid glioblastoma. What did a study of 64 such tumors find?', ['Most matched PXA by methylation', 'All were IDH-mutant astrocytomas', 'All matched IDH-wildtype glioblastoma', 'Most were metastases of a melanoma'], 0, 'Of 64 tumors, 38 matched PXA, mostly in children and young adults and with a better outcome; 17 matched IDH-wildtype glioblastoma and 9 a pediatric type. So methylation changes both the name and the outlook. Melanoma shares V600E and must be excluded with melanocytic markers.', ['kor']),
  Q('pxa', 7, 'Which feature in a PXA is linked to worse survival, though it does not set the grade by itself?', ['Lipid-laden cells', 'Perivascular lymphocytes', 'Necrosis', 'CD34 staining', 'Nuclear inclusions'], 2, 'In 74 patients, 5-year survival was 42.2% with necrosis and 90.2% without. The grade rests on the mitotic count, but necrosis belongs in the report. The other features are part of the ordinary picture and carry no such weight.', ['ida']),
];
const fPxa = C('pxa', [
  ['PXA: grade 3 cut', '2.5 or more mitoses per mm2 (5 per 10 fields of 0.2 mm2).'],
  ['Gene pair of PXA', 'BRAF V600E plus homozygous CDKN2A/B deletion.'],
  ['CDKN2A/B deletion in PXA: how often?', 'About 9 in 10, in grade 2 as well as grade 3.'],
  ['Lipid-laden tumor cell or macrophage?', 'Tumor cell: GFAP positive, CD68 negative, tumor nucleus.'],
  ['Reticulin in PXA', 'Black lines around single cells and small groups.'],
  ['PXA against giant cell glioblastoma: for PXA', 'Granular bodies, lipid-laden cells, V600E with CDKN2A/B loss, few mitoses.'],
  ['PXA against ganglioglioma', 'Ganglioglioma: true ganglion cells, CDKN2A/B kept, no single-cell reticulin.'],
  ['Most sensitive stain pair for CDKN2A/B loss', 'p16 plus MTAP (all of 38 tumors).'],
  ['5-year survival without and with anaplasia', '90.4% and 57.1% (74 patients).'],
]);
const kPxa: CaseFile[] = [
  K('pxa', 1, 'Monsters on the surface', 'Girl, 14 years, light brown skin. One year of focal seizures. MRI: cyst with a mural nodule on the surface of the right temporal lobe.', [
    step('H&E shows giant dark nuclei beside spindle cells. What do you look for first?', [['Mitoses', '1 in 2 mm2'], ['Necrosis', 'none']], [
      ['-Nothing: nuclei this ugly mean glioblastoma', 'Nuclear size does not grade this tumor.'],
      ['+Granular bodies and foamy tumor cells', 'Right. Both point to a slow tumor, PXA first.'],
      ['-Psammoma bodies, for a meningioma on the surface of the brain', 'Possible on the surface, but the cells are not meningothelial.'],
      ['-Homer Wright rosettes', 'Nothing here suggests an embryonal tumor.'],
    ]),
    step('You find both. Which stains do you order?', [['GFAP', 'positive, foamy cells too'], ['CD68', 'negative in the foamy tumor cells']], [
      ['-IDH1 R132H and 1p/19q', 'A superficial tumor with granular bodies in a 14-year-old does not ask that question.'],
      ['-Only Ki-67', 'It tells about growth, not about type.'],
      ['+Reticulin, BRAF V600E, p16, MTAP', 'Right. Pattern plus the gene pair.'],
      ['-TTF-1, PRKCA sequencing and EMA together', 'Those belong to midline tumors of the third ventricle.'],
    ]),
    step('Reticulin wraps single cells. V600E is brown everywhere. p16 and MTAP are lost.', [['Controls', 'vessels keep p16 and MTAP'], ['Ki-67', '2%']], [
      ['-Grade 3, because CDKN2A/B is deleted', 'The deletion is part of PXA at any grade. It sets grade 4 only in IDH-mutant astrocytoma.'],
      ['-Ganglioglioma', 'It keeps CDKN2A/B and lacks single-cell reticulin.'],
      ['-Metastatic melanoma, because V600E is present', 'GFAP and granular bodies make this a glioma.'],
      ['+PXA, CNS WHO grade 2', 'Right. Density is 0.5 per mm2, under 2.5.'],
    ]),
    step('The MRI after surgery shows no tumor left. Parents ask what matters most for the future.', [], [
      ['+The full removal', 'Right. Freedom from recurrence at 5 years was 84.9% after complete removal against 45.4% after less.'],
      ['-The number of giant cells', 'They carry no weight.'],
      ['-Starting dabrafenib now to prevent a relapse', 'The drug is for tumors that need systemic treatment. Nothing is left to treat.'],
      ['-The CD34 result', 'Useful for naming, not for outlook.'],
    ]),
  ], 'In PXA the nuclei shout and the mitoses whisper. Listen to the mitoses, and prove the type with reticulin, granular bodies, V600E and CDKN2A/B.', ['ida', 'pox', 'viz']),
  K('pxa', 2, 'The glioblastoma that was not', 'Woman, 24 years, dark brown skin. Headache and a first seizure. MRI: left parietal mass reaching the cortex, edema around it. Outside report: epithelioid glioblastoma.', [
    step('You review the slides. Which detail makes you doubt?', [['Cells', 'epithelioid, big nucleoli'], ['Mitoses', '9 in 2 mm2', 'high'], ['Necrosis', 'present', 'high'], ['Edge of the tumor', 'solid, a few granular bodies']], [
      ['-The necrosis', 'It fits both candidates.'],
      ['+The granular bodies and solid edge', 'Right. They hint at a PXA that has turned fast.'],
      ['-The mitoses, which are far too many for any glioma', 'Both candidates may have many.'],
      ['-The headache', 'Not specific.'],
    ]),
    step('Which result would separate the two best?', [['BRAF V600E', 'present'], ['IDH1 and IDH2', 'wildtype']], [
      ['-The V600E result we already have', 'It occurs in both.'],
      ['-GFAP', 'Both may be positive.'],
      ['-A second opinion on the count of mitoses', 'The count grades but does not name.'],
      ['+Methylation with copy number', 'Right. Of 64 epithelioid glioblastomas, 38 matched PXA this way.'],
    ]),
    step('The profile matches PXA. CDKN2A/B is deleted on both copies, chromosomes 7 and 10 are normal.', [['Mitoses', '4.5 per mm2', 'high']], [
      ['+PXA, CNS WHO grade 3', 'Right. 4.5 per mm2 is above 2.5.'],
      ['-PXA, CNS WHO grade 4 for necrosis', 'PXA has grades 2 and 3 only.'],
      ['-PXA, grade 2, because the methylation class is low grade', 'The class covers both grades. The count decides.'],
      ['-Glioblastoma, IDH-wildtype, with PXA features', 'Nothing molecular supports glioblastoma here.'],
    ]),
    step('Which extra result adds the most to the outlook?', [], [
      ['-CD34', 'No link with survival.'],
      ['-Repeat Ki-67', 'It follows the mitotic count.'],
      ['+TERT promoter', 'Right. A mutation marks shorter survival in the PXA class and is more frequent in grade 3.'],
      ['-The number of lipid-laden cells in ten fields', 'Not prognostic.'],
    ]),
    step('The tumor comes back after radiotherapy. Which finding in your report opens a drug?', [], [
      ['-CDKN2A/B deletion', 'No approved glioma drug rests on it.'],
      ['-TERT promoter status', 'Prognostic only.'],
      ['+BRAF V600E', 'Right. Dabrafenib plus trametinib targets it.'],
      ['-The methylation score of the classifier', 'It names the tumor but selects no drug.'],
    ]),
  ], 'An epithelioid "glioblastoma" in a young person with V600E deserves methylation. More than half of such tumors in one study were PXA, with a better outlook.', ['kor', 'ebr', 'zh']),
];

/* ───────────── 3. SEGA and TSC ───────────── */
const sega: Topic = {
  id: 'sega', name: 'Subependymal giant cell astrocytoma and tuberous sclerosis', short: 'SEGA and TSC', pillar: 'lowgrade', hue: 142, icon: 'GitBranch',
  oneLiner: 'One lost brake, three brain lesions: the tuber in the cortex, the nodule on the ventricle wall, and the tumor at the foramen of Monro.',
  bigIdeas: [
    'TSC1 and TSC2 are the brake on mTORC1, the switch for cell growth. Lose the brake and cells become giants.',
    'Tuber, subependymal nodule and SEGA share giant cells. Site, size and growth tell nodule from tumor.',
    'SEGA is grade 1 whatever the mitoses, vessels or necrosis show.',
    'TTF-1 is positive in SEGA and negative in tubers.',
    'Everolimus puts the brake back on: it halved the tumor in 35% of patients within months against 0% on placebo, and it works while it is taken.',
  ],
  tools: ['mtor-brake', 'tsc-brain', 'sega-watch'],
  facts: [
    F('The words first', '- TSC: tuberous sclerosis complex, a dominant disease from one faulty copy of TSC1 or TSC2.\n- Tuber: a firm patch of malformed cortex.\n- Subependymal nodule: a small lump on the ventricle wall ("candle dripping" on the scan).\n- SEGA: subependymal giant cell astrocytoma, the tumor near the foramen of Monro.\n- Foramen of Monro: the narrow door from each lateral ventricle to the third ventricle.\n- mTORC1: the protein complex that switches growth on.\n- Mosaic: the variant sits in only some of the body\'s cells.', ['tsc', 'fel']),
    F('The broken brake', 'Hamartin (TSC1) steadies tuberin (TSC2). Together they switch RHEB off, and RHEB is what turns mTORC1 on. With either gene lost, RHEB stays on and the cell builds protein without rest: big cells, big nuclei, big nucleoli. In SEGA a second hit removes the healthy copy. In bulk tuber tissue that second hit is rarely found, because few cells carry it.', ['fel']),
    F('Tuber', '- Gross: pale, firm, widened gyrus with a blurred border between gray and white matter.\n- Microscope: no six layers; dysmorphic neurons (too big, turned, clumped Nissl substance); balloon or giant cells (glassy pale body, nucleus to one side); gliosis; often calcium.\n- Stains: dysmorphic neurons carry neurofilament and NeuN; balloon cells show patchy GFAP; TTF-1 is negative.\nThe same cells appear in focal cortical dysplasia type IIb, so the slide alone cannot tell them apart: see [[malformations]].', ['fel', 'hew']),
    F('Subependymal nodule', 'Found in about 85% of patients, along the caudate nucleus. Same giant cells and glia as a SEGA under intact ependyma, usually small and calcified. Around one in five is said to become a SEGA. Microscopy does not separate nodule from tumor: the scan does.', ['fel']),
    F('SEGA: when is it a tumor?', 'The consensus needs one of two:\n- a lesion at the caudothalamic groove (beside the foramen of Monro) larger than 1 cm in any direction, or\n- a subependymal lesion of any size that grows on serial scans.\nEnhancement alone does not decide. CT shows calcium; MRI shows strong, uneven enhancement.', ['tos', 'tah'], { updated: 'Corrected' }),
    F('SEGA under the microscope', '- Large polygonal cells with glassy pink bodies\n- spindle cells in fibrillary streams\n- ganglion-like giants with a clear nucleolus but no Nissl substance\n- cells lined up around vessels (pseudorosettes)\n- calcium, mast cells, lymphocytes\nIt pushes into the ventricle and hardly invades.', ['pos', 'tah']),
    F('SEGA stains', '- S100 and GFAP: positive, GFAP often patchy.\n- Neuronal markers (synaptophysin, class III beta-tubulin, neurofilament): variable, so the tumor is half glial, half neuronal.\n- TTF-1: nuclei positive (7 of 7 in the first series). Rare negative tumors exist.\n- HMB45: negative, unlike the angiomyolipoma of the same patient.\n- Ki-67: low. Phospho-S6: positive, a sign that mTORC1 is on.\nVessel nuclei are the negative control for TTF-1.', ['hew', 'mul', 'pos', 'eano']),
    F('Grade', 'CNS WHO grade 1. Mitoses, vascular proliferation and even necrosis do not predict malignant behavior. The danger is the site: a slow lump at the foramen of Monro blocks spinal fluid and the pressure rises.', ['pos', 'tah']),
    F('Look-alikes', '- Gemistocytic astrocytoma: in the brain substance, IDH-mutant ([[astrocytoma]]).\n- Ependymoma: smaller cells, fibrillary halo, EMA dots.\n- Ganglioglioma: true ganglion cells, usually in the cortex.\n- Chordoid glioma: third ventricle, TTF-1 positive too, but cords in mucin.\n- Central [[neurocytoma]]: small even cells, strong synaptophysin.', ['pos', 'good']),
    F('TSC criteria', 'Definite: two major features, or one major with two minor, or a pathogenic TSC1 or TSC2 variant. Possible: one major, or two minor.\nMajor: 3 or more pale macules of 5 mm, 3 or more facial angiofibromas or a forehead plaque, 2 or more nail fibromas, shagreen patch, multiple retinal hamartomas, multiple tubers or radial migration lines, 2 or more subependymal nodules, SEGA, cardiac rhabdomyoma, LAM, 2 or more angiomyolipomas. LAM plus angiomyolipoma count as one pair, not enough alone.\nConventional tests find no variant in 10 to 15%.', ['tsc']),
    F('TSC in the rest of the body', '- Heart: rhabdomyoma, seen before or just after birth, often the first sign.\n- Skin: pale macules in infants, angiofibromas later (Derm Master).\n- Kidney: angiomyolipoma, cysts.\n- Lung: LAM, mostly women.\n- Eye: retinal hamartoma.\n- Bone: sclerotic spots, again a minor criterion since 2021.\n- Brain function: infantile spasms; EEG every 6 weeks in the first year even without seizures.', ['tsc'], { updated: 'Updated 2021' }),
    F('How often and when', 'SEGA was reported in 5 to 24% of people with TSC in older studies, 12.9% of 263 in Seoul and 30.3% of 2,211 in the TOSCA registry, where centers used their own definitions. Median age at diagnosis in the whole registry was 7 years. TSC2 variants dominate. New ones after 18 are rare (14 adults, 2.4%, over the study).', ['tos', 'kim'], { varies: true }),
    F('Watch', 'Brain MRI every 1 to 3 years until age 25 in people with TSC who have no symptoms; more often when a lesion is large, growing or widens the ventricle. Known SEGAs need scans beyond 25: among adults 26.8% grew between scans at 18 to 25 years, 19.5% at 25 to 40 and 10.7% after 40.', ['tsc', 'tos']),
    F('Treat', '- Acute pressure: operate, with or without a shunt.\n- Growing, no symptoms: surgery or an mTOR inhibitor.\nEverolimus, EXIST-1: 27 of 78 had at least 50% shrinkage against 0 of 39 on placebo. In the extension 57.7% of 111 reached it, at a median of 5.3 months, and no one needed surgery for growth. In Seoul the median shrinkage was 28.1% in year 1 and 33.7% in the end. Main side effect: mouth ulcers (32% against 5%). Surgery in a review of 286 operations: total removal 81.1%, deaths 4.9%, recurrence 11.5%.', ['tsc', 'ex1', 'ex2', 'kim', 'dan'], { updated: 'Updated 2025' }),
    F('What the report says', '"Lateral ventricle at the foramen of Monro: subependymal giant cell astrocytoma, CNS WHO grade 1. TTF-1 positive." Add: SEGA is a major criterion for TSC; if the person is not known to have it, advise genetic work-up. A single SEGA without any other sign can be sporadic or mosaic.', ['who', 'tsc', 'mul']),
  ],
  traps: [
    'Raising the grade of a SEGA for mitoses or necrosis.',
    'Calling the giant cells gemistocytes and the tumor an astrocytoma grade 3. Check the site and IDH.',
    'Telling a nodule from a SEGA under the microscope. Size at the groove and growth decide.',
    'Reading TTF-1 in a ventricular tumor as metastatic lung cancer.',
    'Stopping scans at 25 in a person who already has a SEGA.',
  ],
};
const qSega: Question[] = [
  Q('sega', 1, 'A 10-year-old with facial angiofibromas has a 2 cm mass at the foramen of Monro. Large polygonal cells with glassy pink bodies surround vessels. There are 3 mitoses in 10 fields and a small focus of necrosis. TTF-1 is positive. Grade?', ['Grade 4, for necrosis', 'Grade 3, for mitoses', 'Grade 1', 'Grade 2'], 2, 'This is a subependymal giant cell astrocytoma, and mitoses or necrosis do not predict malignant behavior in it, so it stays grade 1. Grades 3 and 4 would follow only if you mistook the giant cells for gemistocytes of a diffuse astrocytoma.', ['pos', 'tah']),
  Q('sega', 2, 'What does loss of tuberin do inside the cell?', ['It leaves RHEB switched on, which drives mTORC1', 'It activates BRAF by removing its brake', 'It stabilizes HIF and so makes new vessels', 'It stops the repair of DNA mismatches', 'It blocks histone methylation'], 0, 'Tuberin, steadied by hamartin, switches RHEB off. Without it RHEB stays on and mTORC1 drives protein synthesis and cell size. The BRAF brake is lost in pilocytic astrocytoma, and HIF belongs to von Hippel-Lindau disease.', ['fel']),
  Q('sega', 3, 'A 6-year-old with TSC has three subependymal lesions of 4 to 6 mm, unchanged over two scans, and one lesion of 7 mm at the caudothalamic groove that measured 4 mm last year. Which one meets the definition of SEGA?', ['None, because all are under 1 cm', 'Only lesions that enhance', 'All four lesions', 'The growing 7 mm lesion'], 3, 'A subependymal lesion of any size that grows on serial imaging counts as SEGA. The other route is size above 1 cm at the caudothalamic groove. Enhancement is not part of the rule, and stable small nodules remain nodules.', ['tos']),
  Q('sega', 4, 'You see giant cells in a cortical resection from a child with epilepsy and want to know whether this is a tuber or a piece of SEGA. Which stain helps most?', ['S100', 'GFAP', 'TTF-1', 'Ki-67'], 2, 'TTF-1 was positive in all seven SEGAs of the first series and negative in the tuber tested. S100 and GFAP label giant cells in both lesions. Ki-67 is low in both. The layerless cortex around the cells also speaks for a tuber.', ['hew']),
  Q('sega', 5, 'In EXIST-1, how many patients had at least a 50% shrinkage of the SEGA in the blinded phase?', ['78 of 78 on everolimus, 20 of 39 on placebo', '27 of 78 on everolimus, 10 of 39 on placebo', '5 of 78 on everolimus, 0 of 39 on placebo', '60 of 78 on everolimus, 2 of 39 on placebo', '27 of 78 on everolimus, 0 of 39 on placebo'], 4, 'The response was 35% against 0%. With longer use 57.7% of 111 treated patients reached it. So about one in three responds early, and the tumor does not shrink by itself on placebo.', ['ex1', 'ex2']),
  Q('sega', 6, 'A 13-year-old with TSC and a known 1.8 cm SEGA arrives drowsy and vomiting. CT shows both lateral ventricles wide. What comes first?', ['Everolimus and a scan in 3 months', 'Surgery, with or without a shunt', 'Radiosurgery', 'Biopsy to exclude glioblastoma', 'Vigabatrin'], 1, 'Acute symptoms from a SEGA call for resection, and the blocked fluid may need a shunt. Everolimus works over months, which is too slow here. Biopsy adds delay in a typical lesion, and vigabatrin treats infantile spasms.', ['tsc']),
  Q('sega', 7, 'A newborn has two cardiac rhabdomyomas. MRI shows four subependymal nodules. Genetic testing is pending. What can you say?', ['Possible TSC only', 'Definite TSC', 'No TSC until a tuber is seen', 'Definite only if the gene test is positive'], 1, 'Cardiac rhabdomyoma is one major feature and two or more subependymal nodules are another. Two major features make TSC definite without a gene test. Conventional tests miss the variant in 10 to 15%, so a negative result would not undo it.', ['tsc']),
];
const fSega = C('sega', [
  ['TSC1 and TSC2: products and job', 'Hamartin and tuberin. Together they switch RHEB off and so brake mTORC1.'],
  ['SEGA: imaging definition', 'At the caudothalamic groove and over 1 cm, or any subependymal lesion that grows.'],
  ['Tuber: three microscopic signs', 'No cortical layers, dysmorphic neurons, balloon cells.'],
  ['TTF-1 in SEGA and in tuber', 'Positive in SEGA, negative in tuber.'],
  ['Grade of SEGA with mitoses and necrosis', 'Still grade 1.'],
  ['Definite TSC', 'Two major, or one major plus two minor features, or a pathogenic TSC1/TSC2 variant.'],
  ['MRI rule in TSC without symptoms', 'Every 1 to 3 years until age 25.'],
  ['EXIST-1 main result', 'At least 50% shrinkage in 35% on everolimus, 0% on placebo.'],
  ['Acutely symptomatic SEGA', 'Operate. Drugs are too slow.'],
  ['HMB45 in SEGA and in angiomyolipoma', 'Negative in SEGA, positive in angiomyolipoma.'],
]);
const kSega: CaseFile[] = [
  K('sega', 1, 'A child who stopped keeping up', 'Boy, 9 years, dark brown skin with pale macules. Falling school marks, headache on waking. MRI: 2.3 cm enhancing mass at the right foramen of Monro, wide right ventricle.', [
    step('The neurosurgeon sends a frozen section. You see large pink cells with off-center nuclei.', [['Calcium', 'present'], ['Site', 'inside the ventricle'], ['Mitoses', 'rare']], [
      ['-Gemistocytic astrocytoma, a high-grade worry', 'Gemistocytic astrocytoma lies in the brain substance and is a tumor of adults.'],
      ['+SEGA until proven otherwise', 'Right. Site, age and cells fit.'],
      ['-Metastatic carcinoma', 'Not at 9 years in this site with these cells.'],
      ['-Ependymoma, because cells surround vessels in some fields', 'Pseudorosettes occur in SEGA. Ependymoma cells are smaller.'],
    ]),
    step('Which stain adds most on the permanent slide?', [['GFAP', 'patchy'], ['S100', 'positive'], ['Synaptophysin', 'a few cells']], [
      ['+TTF-1', 'Right. Nuclear TTF-1 is typical of SEGA.'],
      ['-HMB45', 'Negative here; it marks the angiomyolipoma.'],
      ['-CD34', 'No use for this question.'],
      ['-INI1', 'Nothing suggests a rhabdoid tumor.'],
    ]),
    step('TTF-1 is positive. In one field you count 4 mitoses and see a speck of necrosis.', [['Ki-67', '3%']], [
      ['-Grade 3 with close follow-up', 'These features do not predict behavior in SEGA.'],
      ['-Grade 2 as a compromise', 'There is no grade 2 SEGA.'],
      ['+CNS WHO grade 1', 'Right. Mention the findings and explain that they carry no weight.'],
      ['-No grade until TSC testing is back', 'The grade does not wait for genetics.'],
    ]),
    step('The boy has never been tested for TSC. He has 5 pale macules over 5 mm and this tumor.', [], [
      ['-Possible TSC; wait for a tuber', 'He already has two major features.'],
      ['-TSC cannot be named without genetics', 'Clinical criteria are enough.'],
      ['-Call it sporadic SEGA, since no relative is affected', 'Many cases are new variants, and the skin says otherwise.'],
      ['+Definite TSC', 'Right. Three or more macules and a SEGA are two major features. Look at kidney, heart, eye and family.'],
    ]),
    step('A year later a 6 mm nodule at the left groove has grown to 9 mm. He feels well.', [], [
      ['-Ignore it: under 1 cm is always a nodule', 'Growth alone makes it a SEGA.'],
      ['+Discuss everolimus or planned surgery', 'Right. Both are accepted for a growing SEGA without symptoms.'],
      ['-Emergency craniotomy tonight', 'No pressure signs, so there is time to choose.'],
      ['-Radiotherapy first', 'Not the standard first step.'],
    ]),
  ], 'Giant pink cells at the foramen of Monro in a child are SEGA, grade 1 whatever the mitoses. The diagnosis reaches beyond the brain: it is a major criterion for TSC.', ['tsc', 'pos', 'hew', 'tos']),
  K('sega', 2, 'The drug that must go on', 'Young woman, 19 years, pale skin, TSC2 variant known since infancy. SEGA on everolimus for 3 years: from 2.0 to 1.1 cubic centimeters. Mouth ulcers bother her.', [
    step('She asks whether the tumor is gone for good.', [['Volume', '45% smaller']], [
      ['-Yes, the cells are dead', 'The drug slows growth and cell size. It does not remove the cells.'],
      ['+No: the brake works while the drug is there', 'Right. Regrowth after stopping is described.'],
      ['-Yes, if it stays small for 6 months', 'No such rule exists.'],
      ['-No, and everolimus never changes the size of these tumors', 'It clearly did.'],
    ]),
    step('An old biopsy slide is pulled. Which marker shows why the drug works?', [], [
      ['-TTF-1', 'It tells the origin, not the pathway.'],
      ['-Ki-67', 'It counts cycling cells.'],
      ['+Phospho-S6', 'Right. S6 is phosphorylated when mTORC1 is on.'],
      ['-BRAF V600E', 'Not involved in TSC.'],
    ]),
    step('She stops the drug on her own. Ten months later the SEGA has regrown to 1.9 cubic centimeters, without symptoms.', [['Ventricles', 'normal']], [
      ['-Malignant change; biopsy', 'Regrowth after stopping is expected and no sign of malignancy.'],
      ['-Shunt now', 'The ventricles are normal.'],
      ['-Stop all scans, because she is nearly 25', 'A known SEGA is followed for life.'],
      ['+Restart or offer surgery', 'Right. Growth without symptoms leaves both doors open.'],
    ]),
    step('Which organ needs its own scan list because of TSC in a young woman?', [], [
      ['+Lung, for LAM', 'Right. LAM affects mostly women and is a major feature. Kidneys need imaging too.'],
      ['-Thyroid, for carcinoma', 'Not part of TSC.'],
      ['-Colon, for polyps', 'Not a surveillance target in TSC.'],
      ['-Adrenal, for pheochromocytoma', 'That belongs to other syndromes.'],
    ]),
  ], 'Everolimus replaces a missing brake. Shrinkage is real, comes mostly in the first year and lasts while the drug does.', ['ex2', 'kim', 'eano', 'tsc']),
];

/* ───────────── 4. rare circumscribed ───────────── */
const rare: Topic = {
  id: 'rare-circumscribed', name: 'Chordoid glioma, astroblastoma and rare relatives', short: 'Rare gliomas', pillar: 'lowgrade', hue: 265, icon: 'ScanSearch',
  oneLiner: 'Three rare tumors, three strong clues: cords in the third ventricle, stout feet on glassy vessels, and piloid cells that turned dangerous.',
  bigIdeas: [
    'Chordoid glioma: an adult, the front of the third ventricle, GFAP and TTF-1 positive cords in mucin, PRKCA D463H.',
    'Astroblastoma: mostly girls and young women, a cerebral hemisphere, short broad feet on hyalinized vessels, MN1 fusion.',
    'High-grade astrocytoma with piloid features: an adult, often the posterior fossa, and a diagnosis only methylation can prove.',
    'Site first: a ventricular or sellar tumor with TTF-1 has a short list, and lung cancer is not the only name on it.',
    'Histology called astroblastoma is not enough: under half of such tumors carry the MN1 change.',
  ],
  tools: ['rare-lineup', 'third-ventricle-map', 'mn1-vs-ependymoma'],
  facts: [
    F('The words first', '- Chordoid: looks like a chordoma, cords of pink cells in mucin.\n- Lamina terminalis: the thin front wall of the third ventricle.\n- Tanycyte: a specialized ependymal cell with a long foot.\n- Astroblastic pseudorosette: cells around a vessel, each on one short broad foot.\n- Hyalinized: thick, glassy, pink.\n- Fusion: two genes joined end to end.\n- NEC: tested, but fits no listed type. NOS: not tested enough.', ['bong', 'hir', 'who']),
    F('Chordoid glioma: who and where', 'Adults, mean age about 46, two women for each man; only three children were on record in a 2015 review. It sits in the front of the third ventricle and can reach the suprasellar space. Headache, failing vision, hydrocephalus in about a quarter. The MRI shows an even, bright, round mass that is often called a craniopharyngioma.', ['bong', 'yao']),
    F('Chordoid glioma: the slide', '- Cords and clusters of pink epithelioid cells\n- blue-gray mucin between them\n- lymphocytes and plasma cells, some with Russell bodies (pink balls of antibody)\n- mitoses rare or absent, no brain invasion\nSome areas are solid, papillary or spindled.', ['bong', 'yao']),
    F('Chordoid glioma: stains', '- GFAP strong (12 of 12)\n- TTF-1 nuclear, often pale (10 of 10)\n- CD34 (11 of 12)\n- EMA dots or rings (9 of 10), so EMA does not prove meningioma\n- Brachyury negative: not a chordoma\n- Progesterone receptor negative, GFAP positive: not a chordoid [[meningioma]]\n- Ki-67 under 5%', ['wang', 'bong']),
    F('Chordoid glioma: the gene', 'PRKCA D463H, one single letter change, in 13 of 13 tumors, and in 14 of 16 and 8 of 9 in later series. The mutant kinase has no enzyme activity. It works as a scaffold that upsets cell junctions. Single-cell data trace the tumor to tanycytes of the third ventricle.', ['good', 'yao', 'wang', 'bel'], { updated: 'Updated 2026' }),
    F('Chordoid glioma: outcome', 'Older books grade it 2. The slide is calm but the site is not: deaths after surgery reached up to 17% in reviews, and diabetes insipidus and hypothalamic damage are common. None recurred after total removal, 5 of 18 did after partial removal.', ['bong', 'good']),
    F('Astroblastoma: who and where', 'In 58 patients with a proven MN1 change, 89.7% were female, the median age was 16 and 86% of tumors lay above the tentorium. Usual picture: a girl with a sharply bordered, lobed, partly cystic, enhancing mass near the surface of a hemisphere. Brainstem and cord cases exist.', ['chg', 'hir']),
    F('Astroblastoma: the slide', '- Cells stand around vessels on one short, broad foot\n- thick glassy vessel walls, sometimes whole fields of hyaline\n- papillary or trabecular areas\n- sharp border, little invasion\n- between the feet: clear space, not fibrils\nMitoses range from 1 to 10 per 10 fields.', ['hir', 'fud']),
    F('Astroblastoma or ependymoma?', '- Feet: stout in astroblastoma, fine tapering fibrils in [[ependymoma]].\n- Vessel wall: hyaline in astroblastoma, thin in ependymoma.\n- OLIG2: usually positive in astroblastoma, usually negative in ependymoma.\n- EMA: membrane and dots in astroblastoma; dots and rings in ependymoma.\n- L1CAM: negative in astroblastoma, positive in about two thirds of supratentorial ependymomas.\n- Gene: MN1 fusion against ZFTA or YAP1 fusion.', ['hir', 'fud']),
    F('Astroblastoma: the gene', 'MN1 on chromosome 22q12 joins BEND2 on the X chromosome in most, CXXC5 in some. Shattering of the X chromosome is common. Break-apart FISH for MN1 shows the split signal; RNA sequencing names the partner. An EWSR1::BEND2 fusion gives a near twin. MN1::PATZ1 is counted as a separate group.', ['hir', 'shi', 'eano'], { updated: 'Updated 2025' }),
    F('Astroblastoma: grade and outcome', 'No WHO grade is fixed. In the pooled data survival was 97.1% at 5 years and 91.0% at 10 years, but only 62.6% and 35.8% were free of progression. So the tumor rarely kills early and often returns late: follow for more than 5 years. Of 27 tumors called astroblastoma by histology, 10 had MN1, 7 BRAF and 2 RELA changes, and the MN1 group did best.', ['chg', 'pdq'], { updated: 'Updated 2026', varies: true }),
    F('High-grade astrocytoma with piloid features', 'Median age 46 in 421 patients, posterior fossa in 52%. Crowded, moderately atypical piloid cells, mitoses, glomeruloid vessels or necrosis in 62%. Rosenthal fibers or granular bodies in only 38%, so their absence excludes nothing.\nThe trio:\n- a MAPK change (NF1 more than FGFR1 or BRAF)\n- CDKN2A/B deletion in 78 to 84%\n- ATRX loss in 59 to 62%\nFound together, they call for methylation, which is required for the name.', ['cim', 'hg26'], { updated: 'Updated 2026' }),
    F('HGAP: outcome and children', 'No WHO grade is assigned. Median survival was 88 months in the large cohort; older age and ATRX change made it shorter, while CDKN2A/B loss, high-grade histology and NF1 did not. It is rare in children: 17 proven cases by 2025, median age 15, more than half in the posterior fossa.', ['hg26', 'hgk', 'eano'], { updated: 'Updated 2026' }),
    F('The TTF-1 list around the third ventricle', 'TTF-1 in a midline brain tumor:\n- chordoid glioma (front of the third ventricle)\n- SEGA (foramen of Monro)\n- pituicytoma, spindle cell oncocytoma and granular cell tumor (stalk and posterior pituitary, [[sella-others]])\n- metastasis of lung or thyroid ([[metastasis]])\nNormal pituicytes are positive too. GFAP, keratin and the site sort them.', ['pit', 'hew', 'wang']),
    F('What the report says', '- "Third ventricle: chordoid glioma, PRKCA D463H-mutant."\n- "Right frontal lobe: astroblastoma, MN1-altered (MN1::BEND2), 6 mitoses per 10 fields (area in mm2)."\n- "Cerebellum: high-grade astrocytoma with piloid features (methylation class, score), ATRX lost, CDKN2A/B homozygously deleted."\nIf the gene test fails: "glioma with astroblastic features, NOS". Name the method every time.', ['who', 'eano']),
  ],
  traps: [
    'Signing out a third ventricle tumor as chordoid meningioma because EMA is positive. Do GFAP, TTF-1 and progesterone receptor.',
    'Calling TTF-1 in the third ventricle a lung metastasis.',
    'Calling every perivascular pseudorosette ependymoma.',
    'Writing "astroblastoma" from the slide alone. Fewer than half carry MN1.',
    'Giving a WHO grade to high-grade astrocytoma with piloid features or astroblastoma as if one were fixed.',
  ],
};
const qRare: Question[] = [
  Q('rare-circumscribed', 1, 'A 45-year-old woman has a round enhancing mass in the front of the third ventricle. Cords of pink cells lie in mucin with plasma cells. GFAP is strong, TTF-1 is weakly positive, EMA shows dots, progesterone receptor is negative. Which gene test confirms the diagnosis?', ['NAB2::STAT6', 'PRKCA D463H', 'MN1 break-apart', 'BRAF V600E', 'TSC2'], 1, 'The picture is chordoid glioma, and the PRKCA D463H mutation was present in 13 of 13 tumors in the first series. MN1 belongs to astroblastoma, TSC2 to SEGA, STAT6 to solitary fibrous tumor and BRAF V600E to papillary craniopharyngioma at this site.', ['good', 'wang']),
  Q('rare-circumscribed', 2, 'A 14-year-old girl has a lobed cystic frontal mass. Cells stand on short, broad pink feet around vessels with thick glassy walls. EMA and OLIG2 are positive, GFAP is weak, L1CAM is negative. Most likely diagnosis?', ['Supratentorial ependymoma, ZFTA fusion', 'Pilocytic astrocytoma', 'Astroblastoma, MN1-altered', 'Papillary meningioma', 'Angiocentric glioma'], 2, 'Stout feet, hyalinized vessels, OLIG2 positive and L1CAM negative in a girl fit astroblastoma. Ependymoma has fine fibrils, thin vessels, little OLIG2 and often L1CAM. Meningioma would not express OLIG2. MN1 testing completes the diagnosis.', ['hir']),
  Q('rare-circumscribed', 3, 'What do the 2026 pooled data on MN1-altered astroblastoma teach about follow-up?', ['Most patients die within 2 years of the diagnosis', 'Progression after 5 years is so rare that scans can safely stop', 'Radiotherapy was proven to prevent relapse', 'Survival is high, but about two thirds progress by 10 years', 'Males do better than females'], 3, 'Ten-year survival was 91.0%, yet only 35.8% were free of progression at that time, so scans must go on well past 5 years. Adjuvant radiotherapy was not independently linked with progression. About 90% of patients were female, which leaves no fair comparison by sex.', ['chg']),
  Q('rare-circumscribed', 4, 'Which combination should make you order methylation for a 50-year-old\'s cerebellar glioma?', ['ATRX lost, CDKN2A/B deleted, NF1 mutated', 'IDH1 R132H positive, 1p/19q codeleted', 'KIAA1549::BRAF fusion with no other change', 'PRKCA D463H with a flat copy-number plot'], 0, 'A MAPK change with CDKN2A/B deletion and ATRX loss is the typical trio of high-grade astrocytoma with piloid features, whose definition needs methylation. IDH with codeletion is oligodendroglioma. An isolated fusion fits pilocytic astrocytoma. PRKCA marks chordoid glioma.', ['cim']),
  Q('rare-circumscribed', 5, 'A suprasellar tumor is positive for TTF-1 and GFAP is patchy. It sits on the pituitary stalk and consists of short bundles of bland spindle cells. Which family comes first?', ['Lung adenocarcinoma', 'Pituicytoma and its relatives', 'Germinoma', 'Adamantinomatous craniopharyngioma', 'Medulloblastoma'], 1, 'Pituicytoma, spindle cell oncocytoma and granular cell tumor arise from pituicytes, which carry TTF-1 normally. Lung cancer would be keratin positive and atypical. Germinoma shows large clear cells with lymphocytes and OCT3/4. Craniopharyngioma is an epithelial tumor.', ['pit']),
  Q('rare-circumscribed', 6, 'A chordoid tumor of the third ventricle is EMA positive in places. Which pair of stains best separates chordoid glioma from chordoid meningioma?', ['S100 and vimentin, both on one slide', 'Ki-67 and p53', 'CD3 and CD20', 'GFAP and progesterone receptor'], 3, 'Chordoid glioma is strongly GFAP positive and progesterone receptor negative; meningioma is the reverse, and SSTR2A would add support. S100 and vimentin can mark both. Ki-67 is low in both, and the lymphocyte stains show only the guests.', ['bong', 'wang']),
  Q('rare-circumscribed', 7, 'Of 27 tumors called astroblastoma under the microscope, how many had an MN1 rearrangement?', ['27', '20', '2', '10', 'None'], 3, 'Ten had MN1, seven had BRAF and two had RELA changes. So the pattern is shared by several tumors, among them PXA-like and ependymal ones, and the name astroblastoma, MN1-altered needs the gene test.', ['pdq']),
];
const fRare = C('rare-circumscribed', [
  ['Chordoid glioma: site', 'Front of the third ventricle (lamina terminalis).'],
  ['Chordoid glioma: gene', 'PRKCA D463H.'],
  ['Chordoid glioma: stain set', 'GFAP strong, TTF-1 positive, CD34 positive; brachyury and progesterone receptor negative.'],
  ['Russell body', 'Pink ball of antibody inside a plasma cell.'],
  ['Astroblastic pseudorosette', 'Cells on one short, broad foot around a hyalinized vessel.'],
  ['Astroblastoma: gene', 'MN1 fusion, most often with BEND2.'],
  ['Astroblastoma: who?', 'About 90% female, median age 16, mostly cerebral hemispheres.'],
  ['OLIG2 and L1CAM: astroblastoma against ependymoma', 'Astroblastoma: OLIG2 usually positive, L1CAM negative. Supratentorial ependymoma: often the reverse.'],
  ['HGAP: the molecular trio', 'MAPK change, CDKN2A/B deletion, ATRX loss. Proof: methylation.'],
  ['TTF-1 positive midline brain tumors', 'Chordoid glioma, SEGA, pituicytoma family, metastasis of lung or thyroid.'],
]);
const kRare: CaseFile[] = [
  K('rare-circumscribed', 1, 'Girl with a lobed mass', 'Girl, 12 years, olive skin. Two seizures. MRI: sharply bordered, bubbly, enhancing mass in the left frontal lobe.', [
    step('H&E at low power shows cells around many vessels. What do you check at high power?', [['Mitoses', '4 in 10 high-power fields'], ['Border', 'sharp']], [
      ['-The number of nucleoli', 'Not helpful here.'],
      ['+The feet and the vessel walls', 'Right. Stout feet and hyaline walls point to astroblastoma, fine fibrils to ependymoma.'],
      ['-The color of the cyst fluid seen by the surgeon', 'It does not separate the candidates.'],
      ['-The presence of Rosenthal fibers', 'Possible in many lesions and not the key question.'],
    ]),
    step('The feet are short and broad, the walls glassy. Which panel do you order?', [], [
      ['-HMB45, Melan-A, SOX10', 'Nothing suggests melanoma.'],
      ['-CD1a, langerin, S100 for histiocytes', 'The cells are not histiocytes.'],
      ['+EMA, GFAP, OLIG2, L1CAM', 'Right. These four separate the two main candidates.'],
      ['-INI1 alone', 'Useful for rhabdoid tumors only.'],
    ]),
    step('What does this result favor?', [['EMA', 'membrane, most cells'], ['GFAP', 'a few cells'], ['OLIG2', 'positive'], ['L1CAM', 'negative']], [
      ['-Ependymoma with ZFTA fusion', 'That usually shows L1CAM and no OLIG2.'],
      ['-Meningioma, because EMA is positive', 'OLIG2 and GFAP argue against it.'],
      ['-Glioblastoma', 'Sharp border, hyaline vessels and modest mitoses do not fit.'],
      ['+Astroblastoma, MN1 test next', 'Right. The slide suggests, the gene decides.'],
    ]),
    step('RNA sequencing finds MN1::BEND2. Which line is right?', [], [
      ['+Astroblastoma, MN1-altered, no fixed WHO grade', 'Right. Give mitoses per mm2 and say that the grade is not set.'],
      ['-Astroblastoma, CNS WHO grade 4', 'No such rule exists.'],
      ['-High-grade neuroepithelial tumor, NEC', 'The result fits a listed type.'],
      ['-Ependymoma, grade 3, with an unusual fusion partner', 'MN1 fusions define astroblastoma.'],
    ]),
    step('The tumor was fully removed. The family asks how long scans are needed.', [['5-year progression-free', '62.6%'], ['10-year progression-free', '35.8%']], [
      ['-Two years', 'Most relapses would be missed.'],
      ['-None after complete removal', 'Relapse occurs after complete removal too.'],
      ['+Well beyond five years', 'Right. Survival is high, but progression keeps coming for a decade.'],
      ['-Only if she has new seizures', 'Relapse can be silent.'],
    ]),
  ], 'Stout feet on glassy vessels in a girl: think astroblastoma, prove MN1, and plan follow-up in decades rather than years.', ['hir', 'chg', 'fud']),
  K('rare-circumscribed', 2, 'Not a meningioma, not a metastasis', 'Woman, 52 years, medium brown skin. Headache, blurred vision, forgetful for months. MRI: 2.5 cm round, evenly enhancing mass in the front of the third ventricle.', [
    step('The small biopsy shows cords of pink cells in mucin with plasma cells. Your list?', [['Mitoses', 'none'], ['Necrosis', 'none']], [
      ['-Glioblastoma, metastasis, lymphoma', 'The slide is calm and chordoid.'],
      ['+Chordoid glioma, chordoid meningioma, chordoma', 'Right. Three tumors with cords in mucin.'],
      ['-Ependymoma, neurocytoma, central nervous system germinoma', 'None forms cords in mucin.'],
      ['-Craniopharyngioma, abscess', 'No squamous epithelium and no pus.'],
    ]),
    step('Which panel sorts the three?', [], [
      ['-CD3, CD20, CD138', 'This only names the guests.'],
      ['-Keratin alone', 'Chordoma and some chordoid gliomas stain.'],
      ['-Ki-67, p53 and ATRX to measure aggressiveness', 'These do not sort the three.'],
      ['+GFAP, TTF-1, brachyury, progesterone receptor', 'Right. Each candidate has its own row.'],
    ]),
    step('GFAP strong, TTF-1 weak in most nuclei, brachyury and progesterone receptor negative. A resident suggests lung metastasis.', [['Keratin', 'focal'], ['Chest CT', 'clear']], [
      ['+Explain that TTF-1 is native to this region', 'Right. The cells of the front wall of the third ventricle carry it.'],
      ['-Agree and start staging', 'GFAP and the bland cords rule this out.'],
      ['-Repeat TTF-1 with another clone until it is negative', 'The result is expected.'],
      ['-Call it pituicytoma', 'Pituicytoma is a spindle cell tumor of the stalk, without cords in mucin.'],
    ]),
    step('Sequencing returns PRKCA D463H. What do you tell the surgeon about risk?', [], [
      ['-Benign slide, so total removal is always safe', 'Reviews report deaths after surgery of up to 17%.'],
      ['-The mutation predicts resistance to radiotherapy', 'No such finding.'],
      ['+Partial removal recurs, total removal risks the hypothalamus', 'Right. 5 of 18 partial removals recurred, none of the total ones, but the site is unforgiving.'],
      ['-Trametinib is approved for this mutation and should come first', 'MEK inhibition worked in cell culture only. Nothing is approved.'],
    ]),
  ], 'In the front of the third ventricle, cords in mucin with GFAP and TTF-1 are chordoid glioma. PRKCA D463H proves it. The site, not the slide, makes it dangerous.', ['bong', 'good', 'wang']),
];

export const DOMAIN: Domain = {
  sources, topics: [pilocytic, pxa, sega, rare], questions: [...qPilo, ...qPxa, ...qSega, ...qRare], flashcards: [...fPilo, ...fPxa, ...fSega, ...fRare], cases: [...kPilo, ...kPxa, ...kSega, ...kRare],
  notConfirmed: [
    'The WHO blue book is closed. Grades and essential criteria for circumscribed gliomas were taken from open papers, the tables of the 2021 summary and the EANO guideline, not from the book.',
    'Pilomyxoid astrocytoma: the grade in the current WHO book was not read; Collins 2015 lists it as grade II.',
    'The smear look of pilocytic astrocytoma follows from its histology; no open source with this statement was opened.',
    'Anaplasia in pilocytic astrocytoma, the population survival of pilocytic astrocytoma, FIREFLY-1, the dabrafenib plus trametinib trial, selumetinib phase 2 and the blinded phase of EXIST-1 were read as abstracts.',
    'The 2026 cohorts of high-grade astrocytoma with piloid features (421 patients) and of MN1-altered astroblastoma (58 patients), and the 2025 methylation cohort of PXA (469 tumors), were read as abstracts.',
    'The statement that about one in five subependymal nodules becomes a SEGA comes from a review, not from a cohort we could check.',
    'Regrowth of SEGA after stopping everolimus is cited in the EXIST-1 paper as known from earlier work; its rate was not confirmed. The regrowth curve in the simulator is a model.',
    'The link between first-generation V600E inhibitors and poor effect in BRAF fusion tumors is stated from general knowledge; labels restrict the drugs to V600E.',
    'Reticulin patterns outside PXA (nests in the pituitary, single cells in solitary fibrous tumor, vessels only in most gliomas) are stated from general pathology knowledge.',
    'Results of ACNS1831 (selumetinib against chemotherapy in NF1 low-grade glioma) were not found.',
  ],
};
