import type { CaseFile, CaseStep, Domain, Fact, Flashcard, Question, Source, Topic } from '../types';

// Lymphoma, the histiocytic lesions and metastasis.
const S = (id: string, label: string, year: number, url: string, note?: string): Source => ({ id: `ly-${id}`, label, year, url, ...(note ? { note } : {}) });
const F = (title: string, body: string, src: string[], extra: Pick<Fact, 'varies' | 'updated'> = {}): Fact => ({ title, body, src: src.map((s) => `ly-${s}`), ...extra });
const Q = (topic: string, n: number, stem: string, choices: string[], answer: number, why: string, src: string[]): Question => ({ id: `${topic}-${n}`, topic, stem, choices, answer, why, src: src.map((s) => `ly-${s}`) });
const C = (topic: string, cards: [string, string][]): Flashcard[] => cards.map(([front, back], i) => ({ id: `fc-${topic}-${i + 1}`, topic, front, back }));
type D = [string, string, ('high' | 'low')?];
/** A case step. The first letter of a choice marks it: "+" correct, "-" not. */
const step = (prompt: string, rows: D[], choices: [string, string][]): CaseStep => ({
  prompt, ...(rows.length ? { data: rows.map(([label, value, flag]) => ({ label, value, ...(flag ? { flag } : {}) })) } : {}),
  choices: choices.map(([t, feedback]) => ({ text: t.slice(1), feedback, ...(t[0] === '+' ? { correct: true } : {}) })),
});
const K = (topic: string, n: number, title: string, setting: string, steps: CaseStep[], takeaway: string, src: string[]): CaseFile => ({ id: `case-${topic}-${n}`, topic, title, setting, steps, takeaway, src: src.map((s) => `ly-${s}`) });

const sources: Source[] = [
  S('who5', 'Alaggio R and others. The 5th edition of the WHO classification of haematolymphoid tumours: lymphoid neoplasms. Leukemia 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9214472'),
  S('path', 'Lebrun L and others. Pathology and new insights in central nervous system lymphomas. Curr Opin Oncol 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10408733', 'review'),
  S('mol', 'Primary central nervous system lymphoma: molecular pathogenesis and treatment. Curr Opin Neurol 2019 (PMC7141780)', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7141780', 'review'),
  S('po', 'PathologyOutlines. Primary CNS lymphoma', 2023, 'https://www.pathologyoutlines.com/topic/CNSprimaryCNSlymphoma.html', 'online pathology reference'),
  S('austria', 'Influence of preoperative corticosteroid treatment on the rate of diagnostic surgeries in primary CNS lymphoma: multicenter study and pooled analysis. BMC Cancer 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8243818'),
  S('essen', 'Feldheim J and others. Corticosteroids, anticoagulation and biopsy yield in primary CNS lymphoma: 148 patients. Cancers 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10968830'),
  S('csf', 'Diagnosis of primary CNS lymphoma from cerebrospinal fluid biomarkers: three cases and published cut-offs. BMC Neurol 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11265112'),
  S('cyto', 'Cerebrospinal fluid cytology and flow cytometry in primary CNS lymphoma: systematic review. Cancers 2025;17:2352', 2025, 'https://mdpi.com/2072-6694/17/14/2352'),
  S('lyg', 'Melani C and others. Lymphomatoid granulomatosis: pathogenesis, diagnosis and treatment. Blood 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7162687'),
  S('ivl', 'Intravascular large B-cell lymphoma: review. Cancer Sci 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8486207', 'review'),
  S('mzl', 'Marginal zone B-cell lymphoma of the dura that looked like a meningioma (PMC4942276)', 2016, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4942276', 'case report with review'),
  S('kid', 'Abla O and others. Primary CNS lymphoma in children and adolescents. Clin Cancer Res 2011', 2011, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4058714'),
  S('tira', 'FDA grants accelerated approval to tirabrutinib for primary CNS lymphoma, December 3, 2026. ASCO Post', 2026, 'https://ascopost.com/articles/2026/12-december/fda-grants-accelerated-approval-to-tirabrutinib-for-pcnsl/', 'news report of the approval'),
  S('eano', 'Hoang-Xuan K and others. EANO guidelines for treatment of primary central nervous system lymphoma. Neuro Oncol 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9825335'),
  S('heri', 'Heritier S and others. BRAF mutation correlates with high-risk Langerhans cell histiocytosis and resistance to first-line therapy. J Clin Oncol 2016', 2016, 'https://pubmed.ncbi.nlm.nih.gov/27382093/', 'abstract only'),
  S('nd', 'Heritier S and others. Incidence and risk factors for clinical neurodegenerative Langerhans cell histiocytosis. Br J Haematol 2018', 2018, 'https://core.ac.uk/download/169422643.pdf', 'abstract only'),
  S('lchrev', 'Langerhans cell histiocytosis: pathogenesis and MAPK mutations, review (PMC9764551)', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9764551', 'review'),
  S('ecd', 'Goyal G and others. Erdheim-Chester disease: consensus recommendations in the molecular era. Blood 2020', 2020, 'https://www.erdheim-chester.org/wp-content/uploads/2020/06/ECD-guidelines_Blood-2020.pdf'),
  S('rdd', 'Abla O and others. Consensus recommendations for Rosai-Dorfman-Destombes disease. Blood 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6024636'),
  S('rddg', 'KRAS and MAP2K1 mutations in Rosai-Dorfman disease: 21 cases (PMC5837474)', 2017, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5837474'),
  S('alk', 'Kemps PG and others. ALK-positive histiocytosis: a new clinicopathologic spectrum with frequent neurologic involvement. Blood 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8759533'),
  S('jxg', 'BRAF V600E mutation in juvenile xanthogranuloma family neoplasms of the central nervous system. Acta Neuropathol Commun 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6827236'),
  S('vem', 'FDA grants approval to vemurafenib for Erdheim-Chester disease, November 6, 2017. ESMO news', 2017, 'https://www.esmo.org/oncology-news/FDA-Grants-Approval-to-Vemurafenib-for-Erdheim-Chester-Disease', 'news report of the approval'),
  S('cobi', 'FDA approves cobimetinib for adults with histiocytic neoplasms. ASCO Post 2022', 2022, 'https://ascopost.com/news/november-2022/fda-approves-oral-mek-inhibitor-cobimetinib-for-histiocytic-neoplasms/', 'news report of the approval'),
  S('seer', 'Epidemiology of synchronous brain metastases, SEER 2010 to 2015. Neurooncol Adv 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7182307'),
  S('berg', 'Berghoff AS and others. Invasion patterns in brain metastases of solid cancers. Neuro Oncol 2013', 2013, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3829586'),
  S('del', 'Delattre JY and others. Distribution of brain metastases. Arch Neurol 1988', 1988, 'https://synapse.mskcc.org/synapse/works/170549', 'abstract only'),
  S('hwang', 'Hwang TL and others. Predilection of brain metastasis in gray and white matter junction and vascular border zones. Cancer 1996', 1996, 'https://pubmed.ncbi.nlm.nih.gov/8608542', 'abstract only'),
  S('ihc', 'Immunohistochemistry of carcinoma of unknown primary: marker shares by tumor type (PMC7700753)', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7700753', 'review that prints the original counts'),
  S('cup', 'Marker rates in cancer of unknown primary and in known primaries, table 3 (PMC10691136)', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10691136/', 'table read'),
  S('nkx', 'Gurel B and others. NKX3.1 as a marker of prostatic origin in metastatic tumors. Am J Surg Pathol 2010', 2010, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3072223'),
  S('pax', 'PAX2 and PAX8 expression in primary and metastatic renal tumors: a comprehensive comparison', 2012, 'https://vivo.weill.cornell.edu/display/pubid23194047', 'abstract only'),
  S('mel', 'Immunohistochemistry for melanoma: review (PMC8395931)', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8395931', 'review'),
  S('hmb', 'Markers of melanoma with published sensitivity, table 2 (PMC6016488)', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6016488/table/t2-ccid-11-309', 'table only'),
  S('nsclc', 'Expression of HMB45, MelanA and SOX10 is rare in non-small cell lung cancer. Diagn Pathol 2018', 2018, 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6134496/'),
  S('insm', 'INSM1 in small cell lung carcinoma without chromogranin and synaptophysin. Mod Pathol 2020', 2020, 'https://www.nature.com/articles/s41379-020-0517-0'),
  S('disc', 'Receptor discordance between primary breast cancer and brain metastases: meta-analysis of 15 studies (PMC8055057)', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8055057'),
  S('her2', 'ASCO and College of American Pathologists. HER2 testing in breast cancer, 2023 update, summary table', 2023, 'https://old-prod.asco.org/sites/new-www.asco.org/files/content-files/practice-patients/documents/2023-HER2-Testing-in-Breast-Cancer-Update-Summary-Table.pdf', 'summary table'),
  S('tdxd', 'FDA grants accelerated approval to fam-trastuzumab deruxtecan for HER2-positive solid tumors, April 5, 2024', 2024, 'https://www.fda.gov/drugs/resources-information-approved-drugs/fda-grants-accelerated-approval-fam-trastuzumab-deruxtecan-nxki-unresectable-or-metastatic-her2'),
  S('lepto', 'Le Rhun E and others. Leptomeningeal metastasis from solid tumours: EANO-ESMO clinical practice guideline. ESMO Open 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10619142'),
  S('wilms', 'Borni M and others. Isolated central nervous system metastasis in pediatric Wilms tumor: case and review. Urol Case Rep 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6138844', 'case report with review'),
  S('kidmet', 'Brain metastases in paediatric patients: characteristics of a patient series and review of the literature. Folia Neuropathol', 2011, 'https://termedia.pl/Original-article-Brain-metastases-in-paediatric-patients-characteristics-of-a-patient-series-and-review-of-the-literature,20,17863,0,0.html', 'abstract only'),
];
const topics: Topic[] = [];
const questions: Question[] = [];
const flashcards: Flashcard[] = [];
const cases: CaseFile[] = [];

/* ───────────── CNS lymphoma ───────────── */
topics.push({
  id: 'cns-lymphoma', name: 'CNS lymphoma', short: 'Lymphoma', pillar: 'outer', hue: 225, icon: 'Droplets',
  oneLiner: 'Large B cells that pack the walls of brain vessels, and why a steroid pill can erase them before the needle arrives.',
  bigIdeas: [
    'Look at the cells in the cuff, not at the cuff. Inflammation has small T cells; lymphoma has large B cells.',
    'Five stains answer most slides: CD20, CD3, Ki-67, CD68 and GFAP. EBER comes next when immunity is weak.',
    'Lymphoma is soft, loose and full of dying cells. On a smear nothing holds the cells together.',
    'After steroids the tumor cells may be gone while macrophages and T cells stay. Report what is missing, not "demyelination".',
    'CD10 is rare in primary CNS lymphoma. When it is positive, look for a lymphoma elsewhere in the body.',
  ],
  tools: ['cuff-builder', 'steroid-melt', 'lymphoma-panel'],
  facts: [
    F('The words', '- Primary CNS lymphoma: a lymphoma in the brain, spinal cord, leptomeninges or eye with none elsewhere in the body\n- Angiocentric: growing round and inside vessel walls\n- Blast: a large lymphoid cell with open chromatin; a centroblast has several nucleoli at the nuclear membrane, an immunoblast one in the center\n- Germinal center type and activated type: two groups of large B-cell lymphoma by CD10, BCL6 and MUM1\n- EBER: a probe for Epstein-Barr virus RNA, seen in nuclei\n- Sentinel lesion: an inflamed, demyelinated biopsy that comes months before the lymphoma', ['po', 'path', 'mol']),
    F('Where it sits in the classification', 'The WHO 5th edition groups large B-cell lymphoma of the brain, the vitreous and retina, and the testis as primary large B-cell lymphoma of immune-privileged sites. They share an activated B-cell type and no EBV, and most patients are over 60. Lymphoma in a person with immune deficiency is listed in its own family, so the report must state the immune status.', ['who5'], { updated: 'WHO 2022' }),
    F('How it comes about', 'The sites hide from immune surveillance. Mutations in MYD88 and CD79B keep the B-cell receptor and Toll-like receptor signals, and so NF-kB, switched on. Extra copies of 9p24.1 raise PD-L1, which quiets T cells.', ['path', 'mol']),
    F('Gross and smear', '- One or several gray-tan soft masses, often deep and next to a ventricle, with edges that blur into brain\n- Smear: separate large round cells in a monolayer, nucleoli, thin blue cytoplasm, many dying cells, no fibrils\n- A glioma smear holds together in a fibrillary net; carcinoma comes off in clumps\n- Ask for fresh tissue for flow cytometry when the smear looks lymphoid', ['po']),
    F('Under the microscope', '- Large cells fill the walls and spaces of vessels, then stream into the brain\n- Reticulin shows the wall split into rings, like a cut onion\n- Broad necrosis is common, but there is no glomerulus-like vessel growth\n- Small T cells and macrophages are always mixed in\n- Many dying cells and mitoses', ['path', 'mol', 'po']),
    F('Stains and their shares', '- CD20 in all untreated cases\n- MUM1 in 90 to 100%, BCL6 in 60 to 80%\n- CD10 in under 10%\n- Ki-67 usually above 70%, mean 88%\n- BCL2 about 90% and MYC about 92% on the slide, most without a gene rearrangement\n- Negative: GFAP, keratin, CD138\n- Built-in controls: small T cells for CD3, macrophages for CD68', ['path', 'po']),
    F('Activated or germinal center: the Hans rule', 'Use a 30% cut for each stain.\n- CD10 positive: germinal center type\n- CD10 negative and BCL6 negative: activated type\n- CD10 negative, BCL6 positive: MUM1 decides; positive means activated\nMost primary CNS lymphomas are activated. Germinal center type should make you search for a source outside the brain.', ['mol', 'po']),
    F('Genes', '- MYD88 L265P: 60% here against 17% in large B-cell lymphoma elsewhere; single series run from 38 to 94%\n- CD79B: 17 to 51%\n- CDKN2A loss: 44 to 83% of series\n- PD-L1 on membranes: about 30%\n- EBV-positive cases lack MYD88 L265P\nA MYD88 mutation in a small or crushed biopsy is strong support when the slide is not enough.', ['path', 'mol']),
    F('Steroids before the biopsy: what the numbers say', '- Austria, 143 patients: no diagnosis in 2 of 70 with steroids and 2 of 73 without\n- Eight studies pooled, 788 patients: 48 of 465 (10.3%) against 11 of 323 (3.4%)\n- Essen, 148 patients: first biopsy gave the answer in 50 of 57 (88%) against 88 of 91 (97%)\nSo most biopsies still work, but failure is about three times as common. Hold steroids if the patient can wait; biopsy quickly if not.', ['austria', 'essen'], { varies: true }),
    F('Fluid instead of tissue', '- CSF cytology finds cells in only about 17% and flow cytometry in about 20%\n- MYD88 L265P is found in CSF in 64 to 92% of cases, with a specificity near 100%\n- Interleukin-10 is raised, but published cut-offs run from 2.7 to 16 pg/mL: use your own laboratory\'s\n- In the eye, vitreous fluid gives the same tests. Send it fast and not after steroids', ['cyto', 'csf']),
    F('When immunity is weak', 'In HIV, after a transplant or with an inborn error of immunity, the large B cells usually carry EBV: EBER lights the nuclei. Necrosis is heavy, so the scan shows a ring and can pass for toxoplasma or an abscess. Run EBER on every CNS lymphoma, and stain for toxoplasma when necrosis is present. See [[fungus-parasite]].', ['eano', 'path']),
    F('Relatives with other rules', '- Lymphomatoid granulomatosis: T cells destroy vessel walls, a few large B cells carry EBV. Lung in all, brain in 40%. Grade by EBER-positive cells per high-power field: 1 under 5, 2 from 5 to 20 (up to 50), 3 over 50\n- Intravascular large B-cell lymphoma: tumor cells stay inside small vessels and cause many small infarcts. MYD88 in 57%, CD79B in 67%. A random skin biopsy found it at the first try in 79% of one series\n- Marginal zone lymphoma of the dura: small CD20-positive cells with plasma cells, CD5 and CD10 negative, four women for each man, looks like a meningioma, and does far better', ['lyg', 'ivl', 'mzl']),
    F('Children and adolescents', 'Rare. In 29 patients aged 2 to 21 (median 14), 20 had large B-cell lymphoma, 5 anaplastic large cell lymphoma, 2 lymphoblastic and 2 Burkitt-like. So add CD30, ALK, TdT and CD10 to the panel. Three had immune deficiency: ask. Three-year survival was 82%, better than in adults.', ['kid']),
    F('What the report must say, and what it opens', '- Type, cell of origin, EBER, Ki-67, MYD88 and CD79B if tested\n- Steroids: yes or no, and for how long\n- Immune status\n- "Primary" only after staging of body and eyes\nTirabrutinib, a BTK inhibitor, got accelerated FDA approval on December 3, 2026 for adults whose disease came back after methotrexate-based treatment: 68% of 47 patients responded, for a median of 9.3 months.', ['tira', 'who5'], { updated: 'December 2026' }),
  ],
  traps: [
    'Calling a macrophage-rich, steroid-treated biopsy demyelination. Ask about steroids and stain for CD20 and CD3 first.',
    'Counting CD3-positive cells as the tumor. T cells are guests in almost every B-cell lymphoma.',
    'Trusting CD20 alone after rituximab. The drug hides or removes CD20: add CD79a or PAX5.',
    'Reading high Ki-67 and necrosis as glioblastoma. GFAP marks only the trapped astrocytes.',
    'Skipping EBER because the patient "has no immune problem". The result may reveal one.',
  ],
});
questions.push(
  Q('cns-lymphoma', 1, 'A 68-year-old man has a deep enhancing mass. The biopsy shows large cells with nucleoli packed in and around vessel walls. Reticulin is split into rings. Which result fits best?', ['GFAP positive, CD20 negative, Ki-67 15%', 'CD20 positive, MUM1 positive, Ki-67 90%', 'CD3 positive, CD20 negative, Ki-67 5%', 'Keratin positive, TTF-1 positive, Ki-67 40%'], 1, 'Angiocentric large cells with split reticulin are large B-cell lymphoma: CD20 in all, MUM1 in at least 90%, mean Ki-67 88%. CD3-positive small cells with low Ki-67 would be inflammation. GFAP would mark a glioma and keratin a carcinoma, neither of which grows as loose cells inside vessel walls.', ['path', 'po']),
  Q('cns-lymphoma', 2, 'A woman took dexamethasone for 10 days before biopsy. H&E: foamy macrophages, small lymphocytes, reactive astrocytes, no large cells. LFB shows patchy myelin loss. What is the best report?', ['Multiple sclerosis plaque, active', 'Infarct, subacute, with macrophages', 'Pilocytic astrocytoma with macrophages', 'Not diagnostic of demyelination: treated lymphoma is possible', 'Abscess wall'], 3, 'Steroids kill lymphoma cells and leave macrophages, T cells and gliosis, which copies a plaque. Say that the sample cannot exclude treated lymphoma and plan a repeat off steroids. A plaque needs a sharp edge, spared axons and a clinical picture that fits, and an infarct would show dead neurons and axons too.', ['austria', 'essen']),
  Q('cns-lymphoma', 3, 'A large B-cell lymphoma in the brain is CD10 positive and MUM1 negative. What is the most useful next step?', ['Repeat GFAP', 'Order a search for lymphoma outside the brain', 'Call it an EBV lymphoma', 'Test for IDH1 R132H'], 1, 'CD10 is found in under 10% of primary CNS lymphomas, so a germinal center profile raises the chance of spread from a systemic lymphoma. EBV is shown by EBER, not by CD10. IDH and GFAP do not help in a lesion already proven to be B-cell.', ['path', 'po']),
  Q('cns-lymphoma', 4, 'Cerebrospinal fluid is the only sample you can get from a frail patient with a suspected CNS lymphoma. Which statement is correct?', ['Cytology finds the tumor in most patients', 'A normal cell count excludes lymphoma', 'MYD88 L265P in the fluid has a specificity near 100%', 'Interleukin-10 has one worldwide cut-off'], 2, 'In published series MYD88 L265P was found in 64 to 92% of cases and hardly ever without lymphoma. Cytology detected cells in only about 17% and flow cytometry in 20%, so negative fluid excludes nothing. Cut-offs for interleukin-10 run from 2.7 to 16 pg/mL.', ['csf', 'cyto']),
  Q('cns-lymphoma', 5, 'A 45-year-old woman with lung nodules has a brain lesion. Small CD3-positive cells invade and destroy vessel walls. About 15 large CD20-positive, EBER-positive cells are present per high-power field. What is the diagnosis?', ['Lymphomatoid granulomatosis, grade 1', 'Lymphomatoid granulomatosis, grade 2', 'Primary CNS T-cell lymphoma', 'Intravascular large B-cell lymphoma'], 1, 'T cells dominate, but the neoplastic cells are the few EBV-positive B cells. Five to 20 per high-power field is grade 2, under 5 grade 1 and over 50 grade 3. Intravascular lymphoma keeps its cells inside the lumen, and a T-cell lymphoma would not carry EBER in large B cells.', ['lyg']),
  Q('cns-lymphoma', 6, 'An elderly man has stepwise confusion and many small infarcts on MRI. The brain biopsy is almost normal, except that large cells fill the lumens of small vessels. Which stain settles it?', ['CD20', 'Congo red', 'GMS', 'Phospho-tau'], 0, 'Large CD20-positive cells within lumens define intravascular large B-cell lymphoma. Congo red looks for amyloid in the wall, GMS for fungi that plug vessels, and tau for tangles. CD34 beside CD20 helps to prove that the cells lie inside the endothelium.', ['ivl']),
  Q('cns-lymphoma', 7, 'A 13-year-old boy has a leptomeningeal and brain mass of large cells. CD20 and CD3 are negative; CD30 is strong. What should you order next?', ['OLIG2', 'ALK', 'CD1a', 'Synaptophysin and chromogranin'], 1, 'Anaplastic large cell lymphoma made up 5 of 29 primary CNS lymphomas in children and young people. It is CD30 positive, often loses CD3, and ALK confirms it. CD1a looks for Langerhans cells, which are not CD30-positive sheets, and OLIG2 looks for glioma.', ['kid']),
);
flashcards.push(...C('cns-lymphoma', [
  ['Primary CNS lymphoma: which type in about 90%?', 'Diffuse large B-cell lymphoma, activated type, EBV negative in people with normal immunity.'],
  ['Immune-privileged sites in WHO 2022', 'Brain and spinal cord, vitreous and retina, testis.'],
  ['CD10 in primary CNS lymphoma', 'Under 10%. If positive, search for a lymphoma outside the brain.'],
  ['Mean Ki-67 in CNS large B-cell lymphoma', '88%; usually above 70%.'],
  ['What does reticulin show in an angiocentric lymphoma?', 'Concentric rings: the vessel wall split by tumor cells.'],
  ['MYD88 L265P: brain against elsewhere', 'About 60% against 17% of large B-cell lymphomas.'],
  ['Biopsy without a diagnosis: steroids against none (pooled)', '10.3% against 3.4%.'],
  ['Lymphomatoid granulomatosis grades by EBER', '1: under 5. 2: 5 to 20, at times up to 50. 3: over 50 cells per high-power field.'],
  ['Dural marginal zone lymphoma', 'Small CD20+ cells and plasma cells, CD5- and CD10-. Mostly women. Looks like a meningioma.'],
  ['What hides CD20, and what do you stain instead?', 'Rituximab. Use CD79a or PAX5.'],
]));
cases.push(
  K('cns-lymphoma', 1, 'The mass that melted', 'A 66-year-old Black woman with two weeks of slow thinking. MRI: a 3 cm evenly enhancing mass in the corpus callosum. The emergency team started dexamethasone.', [
    step('She is stable and alert. Surgery can be tomorrow or in ten days. What do you advise?', [['Dexamethasone', '1 dose so far'], ['Consciousness', 'normal'], ['Diffusion', 'restricted', 'high']], [
      ['-Keep the steroid and biopsy when she feels better', 'Longer treatment gives the tumor more time to shrink. Pooled failure was 10.3% with steroids and 3.4% without.'],
      ['+Stop the steroid if safe and biopsy soon', 'Right. She is stable, so the risk of waiting for the tissue is small and the gain is real.'],
      ['-Cancel the biopsy, the scan is typical', 'Glioblastoma, demyelination and lymphoma all cross the callosum.']]),
    step('The biopsy is done on day 9; she had stayed on dexamethasone. The smear shows foamy cells and small lymphocytes. What do you tell the surgeon?', [['Large cells', 'not seen'], ['Foamy macrophages', 'many', 'high']], [
      ['-"Demyelination, you can close"', 'Macrophages are also what steroids leave behind in a lymphoma.'],
      ['-"High-grade glioma"', 'No atypical glial nuclei and no fibrils.'],
      ['+"Not diagnostic, please send more"', 'Yes. Ask for more cores and fresh tissue for flow cytometry.']]),
    step('Which stains go on the best block?', [], [
      ['-GFAP, OLIG2, IDH1, ATRX', 'This is a glioma panel. It would leave the real question open.'],
      ['+CD20, CD3, CD68, LFB, neurofilament', 'Tumor, guests, macrophages, myelin and axons in one round.'],
      ['-CD1a, langerin, S100', 'Langerhans panel: nothing here suggests it.']]),
    step('CD20 marks a few scattered large cells round one vessel. Most lymphocytes are CD3 positive. One more test on this block could settle it.', [['CD20', 'about 20 large cells'], ['Ki-67 in them', 'high', 'high'], ['LFB', 'patchy loss, no sharp edge']], [
      ['+MYD88 L265P', 'Found in about 60% of these lymphomas. A positive result in this setting is close to proof.'],
      ['-JC virus (SV40 stain)', 'No large glassy oligodendrocyte nuclei, so no reason to look for it.'],
      ['-MGMT methylation', 'That is for glioblastoma treatment, not for this question.']]),
    step('MYD88 L265P is found. How do you sign out?', [], [
      ['-Tumefactive multiple sclerosis', 'A plaque has no MYD88-mutant B cells.'],
      ['-Diffuse large B-cell lymphoma, primary, staging not needed', '"Primary" needs a clean body scan and eye examination.'],
      ['+Large B-cell lymphoma, partly treated, staging advised', 'Right. State the steroid days, the MYD88 result and the need to look at body and eyes.']]),
  ], 'Steroids remove the cells you need and leave a picture that copies a plaque. Ask, stain and say what is missing.', ['austria', 'essen', 'path']),
  K('cns-lymphoma', 2, 'Rings in a teenager with a transplant', 'A 15-year-old boy, kidney transplant four years ago, with a seizure. MRI: two ring-enhancing lesions in the basal ganglia and the frontal lobe.', [
    step('Before you see the slide: what is the most useful question to the team?', [['Lesions', '2, ring enhancing'], ['Fever', 'none'], ['Medicines', 'tacrolimus and mycophenolate']], [
      ['-Did he have a head injury?', 'Possible in any child, but it does not explain two rings.'],
      ['-Is there a family history of glioma?', 'Rarely useful here.'],
      ['+What is his EBV load, and has any treatment for toxoplasma been given?', 'Weak immunity plus rings: EBV lymphoma and toxoplasma lead the list, and early treatment changes the slide.']]),
    step('H&E: broad necrosis. At its rim, large cells surround and invade vessels. Which two stains come first?', [['Necrosis', 'wide', 'high'], ['Mitoses', 'many', 'high']], [
      ['+CD20 and EBER', 'The likely answer in one step. Add a toxoplasma stain on the necrotic rim.'],
      ['-GFAP and EGFR', 'The cells lie apart and ring vessels; glioma is not the first thought.'],
      ['-Congo red and tau', 'Neither amyloid nor tangles would cause this.']]),
    step('Results are back. What is the integrated diagnosis?', [['CD20', 'large cells positive'], ['EBER', 'over 80% of large cells', 'high'], ['Toxoplasma', 'negative'], ['Ki-67', '85%', 'high']], [
      ['-Primary large B-cell lymphoma of immune-privileged sites', 'That entity is EBV negative and arises with normal immunity.'],
      ['-Lymphomatoid granulomatosis, grade 1', 'Grade 1 has under 5 EBER-positive cells per field in a T-cell-rich background.'],
      ['+EBV-positive large B-cell lymphoma after transplant', 'Yes. Write lesion, virus status and the cause of the immune deficiency.']]),
    step('The oncologist asks whether MYD88 is worth testing.', [], [
      ['-Yes, it is positive in nearly all of them', 'It is absent in EBV-positive cases.'],
      ['+It is unlikely to help, because EBV-positive cases lack it', 'Right. Spend the tissue on clonality if it is needed.'],
      ['-No, MYD88 is found only in the lymph node', 'It is found in about 60% of EBV-negative brain lymphomas.']]),
  ], 'In weak immunity a ring is lymphoma or toxoplasma until the stains say so. EBER changes the name of the disease.', ['path', 'eano', 'who5', 'lyg']),
);

/* ───────────── end of topics ───────────── */
export const DOMAIN: Domain = {
  sources, topics, questions, flashcards, cases,
  notConfirmed: [
    'The WHO 2022 books on blood and lymphoid tumors are closed; entity names were taken from the open summary paper.',
    'The onion-skin reticulin pattern, the Hans rule with its 30% cuts, loss of CD20 after rituximab, and the extra panel for children are standard teaching that we did not trace to an original paper here.',
  ],
};
