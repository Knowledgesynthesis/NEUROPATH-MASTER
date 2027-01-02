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
  S('kho', 'Khoury JD and others. The 5th edition of the WHO classification of haematolymphoid tumours: myeloid and histiocytic/dendritic neoplasms. Leukemia 2022', 2022, 'https://eprints.soton.ac.uk/467549/2/s41375_022_01613_1.pdf'),
  S('hlh', 'Histopathologic correlates of familial hemophagocytic lymphohistiocytosis isolated to the central nervous system. J Neuropathol Exp Neurol 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6658858'),
  S('sclc', 'Value of thyroid transcription factor 1 in small cell lung cancer: 221 tumors. Diagn Pathol 2015', 2015, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4391673'),
  S('asco', 'Vogelbaum MA and others. Treatment for brain metastases: ASCO-SNO-ASTRO guideline. J Clin Oncol 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8917399'),
  S('bras', 'Brastianos PK and others. Genomic characterization of brain metastases reveals branched evolution and potential therapeutic targets. Cancer Discov 2015', 2015, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4916970'),
  S('dural', 'Intracranial dural metastases: 122 patients, Memorial Sloan-Kettering Cancer Center', 2009, 'https://synapse.mskcc.org/synapse/works/1124', 'abstract only'),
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
  Q('cns-lymphoma', 3, 'A large B-cell lymphoma in the brain is CD10 positive and MUM1 negative. What is the most useful next step?', ['Repeat GFAP', 'Order a search for lymphoma outside the brain', 'Sign out as an EBV-driven lymphoma of the brain', 'Test for IDH1 R132H'], 1, 'CD10 is found in under 10% of primary CNS lymphomas, so a germinal center profile raises the chance of spread from a systemic lymphoma. EBV is shown by EBER, not by CD10. IDH and GFAP do not help in a lesion already proven to be B-cell.', ['path', 'po']),
  Q('cns-lymphoma', 4, 'Cerebrospinal fluid is the only sample you can get from a frail patient with a suspected CNS lymphoma. Which statement is correct?', ['Cytology of one sample finds the tumor in most patients', 'A normal cell count excludes lymphoma', 'MYD88 L265P in the fluid has a specificity near 100%', 'Interleukin-10 has one worldwide cut-off'], 2, 'In published series MYD88 L265P was found in 64 to 92% of cases and hardly ever without lymphoma. Cytology detected cells in only about 17% and flow cytometry in 20%, so negative fluid excludes nothing. Cut-offs for interleukin-10 run from 2.7 to 16 pg/mL.', ['csf', 'cyto']),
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
      ['-"High-grade glioma, no more tissue needed"', 'No atypical glial nuclei and no fibrils.'],
      ['+"Not diagnostic, send more"', 'Yes. Ask for more cores and fresh tissue for flow cytometry.']]),
    step('Which stains go on the best block?', [], [
      ['-GFAP, OLIG2, IDH1 R132H, ATRX, p53', 'This is a glioma panel. It would leave the real question open.'],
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
      ['-Is there a family history of glioma, or of other cancers before the age of 50?', 'Rarely useful here.'],
      ['+What is his EBV load? Any toxoplasma treatment?', 'Weak immunity plus rings: EBV lymphoma and toxoplasma lead the list, and early treatment changes the slide.']]),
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
      ['-No, MYD88 mutations are found only in lymph node disease', 'It is found in about 60% of EBV-negative brain lymphomas.']]),
  ], 'In weak immunity a ring is lymphoma or toxoplasma until the stains say so. EBER changes the name of the disease.', ['path', 'eano', 'who5', 'lyg']),
);

/* ───────────── histiocytic lesions ───────────── */
topics.push({
  id: 'histiocytosis', name: 'Histiocytic lesions', short: 'Histiocytes', pillar: 'outer', hue: 28, icon: 'ScanSearch',
  oneLiner: 'Four pale cells with four different faces, one shared growth signal, and three stains that tell them apart.',
  bigIdeas: [
    'Shape first: a fold in the nucleus, foam in the body, or whole lymphocytes inside the cell.',
    'CD1a and langerin belong to Langerhans cells alone. CD163 belongs to the others.',
    'S100 links Langerhans and Rosai-Dorfman cells. Never use it by itself.',
    'Most are clonal growths driven by the MAPK pathway, so the gene test is part of the diagnosis: it finds the drug.',
    'A thick pituitary stalk in a child is a question. Skin, bone and ears may give the answer more safely than a stalk biopsy.',
    'When a histiocytic lesion fits no type, stain for ALK.',
  ],
  tools: ['histio-quartet', 'groove-hunt', 'mapk-in-histio'],
  facts: [
    F('The words', '- Histiocyte: a tissue cell of the macrophage and dendritic cell family\n- Langerhans cell: a dendritic cell type that carries CD1a and langerin (CD207)\n- Nuclear groove: a fold along the nucleus, like a coffee bean\n- Xanthoma cell: a histiocyte full of fat, so its body looks foamy\n- Touton giant cell: a wreath of nuclei round a pink center with foam outside\n- Emperipolesis: whole, living lymphocytes lying inside another cell\n- Hemophagocytosis: red cells or white cells eaten and broken down\n- MAPK pathway: the growth relay RAS, RAF, MEK, ERK', ['lchrev', 'ecd', 'rdd', 'kho']),
    F('The list in 2022', '- Langerhans cell histiocytosis and its malignant form, Langerhans cell sarcoma\n- Juvenile xanthogranuloma\n- Erdheim-Chester disease\n- Rosai-Dorfman disease\n- ALK-positive histiocytosis\n- Histiocytic sarcoma\nRosai-Dorfman disease and ALK-positive histiocytosis are new as types in the blood tumor book.', ['kho'], { updated: 'WHO 2022' }),
    F('How they come about', 'A precursor of the myeloid line gains a mutation that locks the MAPK relay on. The cell matures into a histiocyte that does not die and calls in eosinophils, lymphocytes or scar. That guest tissue often outnumbers the tumor cells, and it is why many of these lesions were long taken for inflammation.', ['lchrev', 'ecd', 'rddg']),
    F('Langerhans cell histiocytosis: the slide', '- Oval cells with pink bodies and no branches\n- Pale nucleus with a groove or a deep fold, small nucleolus\n- Eosinophils in clusters, with lymphocytes, macrophages and giant cells\n- Old or treated lesions: few Langerhans cells, foam and scar. CD1a may then be nearly empty\n- CD1a, langerin and S100 positive; CD163 stains only the guests\nIn the brain it takes the pituitary stalk, the hypothalamus, the choroid plexus, or the dura below a skull lesion.', ['lchrev', 'nd']),
    F('The electron microscope, for history', 'Birbeck granules are small rods, some with a round end like a tennis racket, in the body of the Langerhans cell. Langerin is the protein that builds them, so the langerin stain has replaced the microscope. See [[ultrastructure]].', ['lchrev']),
    F('Erdheim-Chester disease: the slide', '- Foamy or plain histiocytes, Touton cells and dense scar\n- CD68, CD163 and factor XIIIa positive\n- CD1a and langerin negative\n- S100 usually negative; weak or focal in 20 to 30%\nThe slide alone cannot name it: juvenile xanthogranuloma looks the same. The body scan does. Both thigh and shin bones take up tracer near the knee, and only about 5% of patients lack bone lesions. The nervous system is involved in 25 to 50%, often pons, cerebellum, dura, orbit and stalk.', ['ecd'], { updated: 'Consensus 2020' }),
    F('Rosai-Dorfman disease: the slide', '- Very large pale histiocytes with a round nucleus and a clear nucleolus\n- Emperipolesis: helpful, but not required, and often scarce in the brain and its covers\n- Sheets of plasma cells, at times with many IgG4-positive cells\n- S100 and CD68 positive; CD1a and langerin negative\nUnder 5% of patients have nervous system disease: three quarters in the skull, one quarter in the spine, mostly on the dura and without swollen nodes. It is a classic double of [[meningioma]].', ['rdd']),
    F('Juvenile xanthogranuloma', 'Most are harmless skin bumps in small children. In the brain the lesion is a sheet of plain and foamy histiocytes with Touton cells and little scar. CD163, CD68, CD14 and factor XIIIa are positive; S100 is typically negative; CD1a and langerin are negative. In one series of 10 children with brain or nerve root disease, 5 carried BRAF V600E.', ['jxg']),
    F('ALK-positive histiocytosis', 'Thirty-nine patients, 31 of them children, median age 3 years. Nearly half (49%) had nervous system disease, some with nothing else. Only about a third of lesions were foamy; others showed spindle or epithelioid cells. CD163 and CD68 are positive, S100 in about half, and CD1a and langerin are negative. The partner gene was KIF5B in 27 of 39 (69%). All 11 patients given an ALK inhibitor improved.', ['alk'], { updated: 'New type 2022' }),
    F('Which gene, which disease', '- Langerhans: BRAF V600E in 55% of 315 children; MAP2K1 in 28 to 33% of the rest\n- Erdheim-Chester: BRAF V600E in about 50%, MAP2K1 18%, NRAS or KRAS 8%, ARAF 4%\n- Rosai-Dorfman: KRAS or MAP2K1 in 7 of 21 (33%); no BRAF V600E in that series\n- ALK-positive: an ALK fusion by definition\nIn Langerhans disease BRAF V600E marks the worse course: 88% of children with liver, spleen or marrow disease carry it, against 44% with one organ system.', ['heri', 'lchrev', 'ecd', 'rddg', 'alk']),
    F('Neurodegeneration years later', 'Some children with Langerhans histiocytosis lose balance, speech or school skills years after the first lesion. The cerebellum and pons show T cells, myelin and neuron loss, and few or no CD1a-positive cells. In a French registry of 1,897 patients it struck 36 (1.9%), a 10-year risk of 4.1%. Pituitary disease (86% against 12%) and skull base or orbit lesions (64% against 28%) came first. Among children with those risks, 33% with BRAF V600E were affected and 3% without.', ['nd']),
    F('Hemophagocytic lymphohistiocytosis', 'This is a storm of T cells and macrophages, inherited or set off by infection, tumor or autoimmunity. It is not a tumor. The brain is involved in about half or more. Small vessels wear cuffs of T cells, with some B cells and histiocytes, and the meninges are inflamed. In 5 biopsies from 3 children whose disease sat only in the brain, not one showed hemophagocytosis. So name the possibility in the report and ask for perforin, CD107a and gene tests.', ['hlh']),
    F('Look-alikes', '- Demyelination or infarct: foamy macrophages too, but they hold myelin and carry no MAPK mutation. See [[ms-plaque]]\n- Germinoma of the stalk: large clear cells with OCT4 and KIT, and granulomas. See [[germ-cell]]\n- Meningioma with many plasma cells: SSTR2A positive\n- Hodgkin lymphoma: CD30 and CD15, with eosinophils\n- Granular cell or pilocytic tumors with foamy cells: GFAP or TTF-1\n- Mycobacteria: always stain when there are histiocytes without a name', ['rdd', 'lchrev']),
    F('What the report must say, and what it opens', '- Type, with the stains that exclude the others\n- BRAF V600E by sequencing as well as VE1. In Erdheim-Chester disease the stain misses cases\n- If BRAF is normal: MAP2K1, RAS, ARAF and fusions of BRAF and ALK\n- Bone in acid decalcifier loses its DNA: ask for EDTA or a soft piece\nVemurafenib is FDA approved for Erdheim-Chester disease with BRAF V600 (2017; 12 of 22 patients responded). Cobimetinib is approved for adults with histiocytic neoplasms, whatever the gene (2022). Neither label covers children.', ['ecd', 'vem', 'cobi']),
  ],
  traps: [
    'Diagnosing Langerhans histiocytosis on S100 and eosinophils. Rosai-Dorfman disease has S100 too. Ask for CD1a or langerin.',
    'Writing "Erdheim-Chester disease" on a slide from a toddler, or "xanthogranuloma" on a 60-year-old, without a look at the bones.',
    'Waiting for emperipolesis before you think of Rosai-Dorfman disease on the dura.',
    'Counting a negative VE1 stain as proof that BRAF is normal.',
    'Calling a foamy lesion demyelination when no myelin sits inside the cells.',
    'Dismissing hemophagocytic disease because no cell is eating another.',
  ],
});
questions.push(
  Q('histiocytosis', 1, 'A 5-year-old boy has a lytic skull lesion. H&E: oval cells with folded pale nuclei, pink bodies, many eosinophils. S100 is positive. Which stain proves the diagnosis?', ['CD163', 'ALK', 'Langerin', 'CD138', 'CD30'], 2, 'Langerin (CD207) and CD1a are positive in Langerhans cells and negative in the other histiocytic lesions. S100 alone does not separate them from Rosai-Dorfman cells. CD163 would mark the macrophages around them, and CD138 marks plasma cells.', ['lchrev']),
  Q('histiocytosis', 2, 'A 58-year-old man has a pontine mass, thick dura and pain round both knees. The biopsy shows foamy histiocytes, Touton cells and scar: CD163 positive, CD1a negative. What is the best next step for the diagnosis?', ['Imaging of the long bones', 'Repeat biopsy of the pons', 'JC virus stain', 'Stain for amyloid'], 0, 'The slide fits Erdheim-Chester disease and juvenile xanthogranuloma equally. Symmetric lesions of thigh and shin bones, present in about 95% of patients with Erdheim-Chester disease, decide. A second pontine biopsy adds risk and no information.', ['ecd']),
  Q('histiocytosis', 3, 'A dural mass in a 34-year-old Black woman was called meningioma on MRI. H&E: plasma cells and large pale cells, a few with whole lymphocytes inside. Which profile do you expect in the large cells?', ['S100 negative, CD1a positive, CD68 positive', 'SSTR2A positive, EMA positive, S100 negative', 'S100 positive, CD1a positive, langerin positive', 'S100 positive, CD1a negative, CD68 positive'], 3, 'Rosai-Dorfman histiocytes are S100 and CD68 positive and lack CD1a and langerin. A profile with CD1a and langerin belongs to Langerhans cells. SSTR2A and EMA would mark meningioma cells, which do not carry lymphocytes inside them.', ['rdd']),
  Q('histiocytosis', 4, 'Which child with Langerhans cell histiocytosis has the highest risk of neurodegeneration?', ['One with a single rib lesion and normal BRAF', 'One with skin disease that cleared in infancy', 'One with pituitary disease and BRAF V600E', 'One with a single vertebra and a MAP2K1 mutation'], 2, 'Pituitary involvement was present in 86% of those who developed it against 12% of the others. Among children at risk, 33% with BRAF V600E were affected and 3% without. A single bone lesion in the rib or spine carries a far lower risk.', ['nd']),
  Q('histiocytosis', 5, 'A 2-year-old girl has several brain lesions. Spindle and plain histiocytes are CD163 positive, S100 patchy, CD1a and langerin negative. BRAF V600E is absent. Which single stain is most useful now?', ['GFAP', 'ALK', 'CD138', 'Inhibin'], 1, 'ALK-positive histiocytosis often strikes small children and the nervous system, and only a third of lesions are foamy. ALK staining, then the fusion partner, opens ALK inhibitor treatment: all 11 patients treated in the largest series improved. Inhibin and CD138 look for tumors that are not CD163 positive.', ['alk', 'kho']),
  Q('histiocytosis', 6, 'A bone biopsy from a patient with suspected Erdheim-Chester disease was softened in strong acid. VE1 is negative. What is the best conclusion?', ['BRAF is normal, no more tests needed', 'The diagnosis is wrong', 'Status unknown: test another sample', 'VE1 negative means that MAP2K1 is mutated'], 2, 'Acid destroys the DNA, and VE1 misses BRAF V600E in some patients with this disease. Use tissue softened in EDTA, a soft tissue site or plasma DNA, and sequence. A negative stain says nothing about MAP2K1.', ['ecd']),
  Q('histiocytosis', 7, 'A 3-year-old has relapsing brain inflammation. Three biopsies show T-cell cuffs, a few histiocytes, no organism and no hemophagocytosis. Which statement is right?', ['Hemophagocytic lymphohistiocytosis is excluded', 'This proves viral encephalitis', 'Langerhans histiocytosis is likely', 'Hemophagocytic lymphohistiocytosis is still possible: test for it'], 3, 'In one series of isolated brain disease none of five biopsies showed hemophagocytosis. The histology has no feature that proves the disease, so perforin, CD107a and gene tests are needed. Virus is possible, but the slide does not prove it, and there are no CD1a-positive cells.', ['hlh']),
);
flashcards.push(...C('histiocytosis', [
  ['Langerhans cell: three positive stains', 'CD1a, langerin (CD207), S100.'],
  ['Which stain is the protein of the Birbeck granule?', 'Langerin.'],
  ['Erdheim-Chester cells: stains', 'CD68, CD163, factor XIIIa positive. CD1a and langerin negative. S100 weak in 20 to 30%.'],
  ['Emperipolesis', 'Whole, living lymphocytes inside another cell. Typical of Rosai-Dorfman disease, not required.'],
  ['Touton giant cell', 'A wreath of nuclei round a pink center with a foamy rim. Seen in juvenile xanthogranuloma and Erdheim-Chester disease.'],
  ['BRAF V600E in Langerhans histiocytosis', '55% of 315 children; 88% of those with liver, spleen or marrow disease.'],
  ['What separates Erdheim-Chester disease from juvenile xanthogranuloma?', 'Not the slide: age and the scan of the long bones.'],
  ['ALK-positive histiocytosis: usual fusion', 'KIF5B::ALK, 69%. Nervous system involved in 49%.'],
  ['10-year risk of neurodegeneration in Langerhans histiocytosis', '4.1%. Highest after pituitary or skull base disease with BRAF V600E.'],
  ['Hemophagocytosis in the brain biopsy of hemophagocytic lymphohistiocytosis', 'Often missing. Its absence excludes nothing.'],
]));
cases.push(
  K('histiocytosis', 1, 'The thirsty girl', 'A 7-year-old Hispanic girl drinks five liters a day. MRI: pituitary stalk 6 mm thick, no bright spot in the posterior pituitary. Her ear has drained for a year.', [
    step('The team plans a biopsy of the stalk. What do you suggest first?', [['Stalk', '6 mm', 'high'], ['Tumor markers AFP, hCG', 'normal'], ['Ear canal', 'pink polyp', 'high']], [
      ['-Go ahead with the stalk, it is the thickest part', 'It can be needed, but it puts pituitary function at risk while an easier site is waiting.'],
      ['+Biopsy the ear lesion and scan the skull', 'Yes. Langerhans histiocytosis loves skin, ear and skull. The easiest lesion can answer for the stalk.'],
      ['-Treat as germinoma', 'Normal markers do not exclude it, but treatment needs tissue.']]),
    step('H&E of the ear polyp: folded nuclei, eosinophils, ulcer. Which stains?', [['Eosinophils', 'many', 'high'], ['Nuclei', 'grooved']], [
      ['+CD1a, langerin, BRAF V600E', 'The first two prove the cell, the third starts the drug question.'],
      ['-GMS, PAS and Ziehl-Neelsen only', 'Worth adding under an ulcer, but they will not name these cells.'],
      ['-CD30 and CD15', 'For Hodgkin lymphoma, whose large cells have big red nucleoli, not grooves.']]),
    step('Results are back. What is the diagnosis?', [['CD1a', 'positive', 'high'], ['Langerin', 'positive', 'high'], ['CD163', 'guests only'], ['BRAF V600E', 'present', 'high']], [
      ['-Rosai-Dorfman disease', 'Its cells lack CD1a and langerin.'],
      ['-Chronic ear infection with reactive Langerhans cells', 'Scattered cells in skin can be normal. Sheets of them with a BRAF mutation are not.'],
      ['+Langerhans cell histiocytosis, BRAF mutant', 'Right. The stalk is then involved by the same disease on clinical grounds.']]),
    step('What does this result mean for her follow-up?', [['Site', 'pituitary and skull base'], ['BRAF V600E', 'present', 'high']], [
      ['-Nothing: the brain is safe once the ear heals', 'Neurodegeneration comes years later.'],
      ['+She needs neurologic and MRI follow-up', 'Yes. With a site at risk, 33% of BRAF-mutant children were affected and 3% without the mutation.'],
      ['-She needs cobimetinib now, it is approved for her', 'The approval is for adults.']]),
  ], 'In a child with a thick stalk, look at skin, ears and skull before you aim a needle at the pituitary.', ['lchrev', 'nd', 'heri', 'cobi']),
  K('histiocytosis', 2, 'Foam in the pons', 'A 61-year-old White man walks unsteadily. MRI: enhancing nodules in the pons and cerebellum and thick dura. He was treated for presumed multiple sclerosis for two years without effect.', [
    step('The frozen section shows foamy cells and small lymphocytes. What do you tell the surgeon?', [['Foamy cells', 'many', 'high'], ['Mitoses', 'none']], [
      ['-"Demyelination, consistent with his history; no more tissue"', 'He was already treated for that in vain. Foam is not proof.'],
      ['+"Histiocytic lesion, lymphoma not excluded; I need more"', 'Right. Ask for tissue for sequencing, and set some aside fresh.'],
      ['-"Pilocytic astrocytoma"', 'No piloid cells, no Rosenthal fibers.']]),
    step('The permanent slide shows Touton cells and scar. Which set answers most?', [], [
      ['-GFAP, neurofilament, IDH1', 'You will learn that it is not a glioma, and nothing more.'],
      ['-Congo red, kappa, lambda, CD138 and IgG4', 'For amyloid and plasma cells.'],
      ['+CD163, CD1a, langerin, S100, LFB with CD68', 'The quartet, plus a search for myelin inside the foam.']]),
    step('Read the panel.', [['CD163', 'positive', 'high'], ['CD1a and langerin', 'negative'], ['S100', 'weak in a few'], ['Myelin in foam cells', 'none']], [
      ['+Xanthogranuloma family: now scan the bones', 'Yes. Weak S100 is found in 20 to 30% of Erdheim-Chester disease.'],
      ['-Rosai-Dorfman disease, because S100 is present', 'There the big cells are strongly positive.'],
      ['-Langerhans histiocytosis in a late stage', 'Possible in theory, but nothing supports it without CD1a or langerin.']]),
    step('Both thigh and shin bones light up. VE1 is negative. What next?', [['Bone scan', 'symmetric, both legs', 'high'], ['VE1', 'negative']], [
      ['-Report BRAF normal', 'VE1 misses some mutated cases in this disease.'],
      ['+Sequence the MAPK genes on brain tissue', 'Right: BRAF V600E is present in about half, and MAP2K1 in 18%.'],
      ['-Sequence the bone biopsy that was softened in acid', 'Its DNA is probably destroyed.']]),
    step('Sequencing finds BRAF V600E. Which line closes the report?', [], [
      ['-Juvenile xanthogranuloma, adult form', 'The leg bones say otherwise.'],
      ['-Histiocytic neoplasm, BRAF mutant, type not specified', 'You have all you need to be exact.'],
      ['+Erdheim-Chester disease, BRAF V600E, VE1 discordant', 'Yes. Vemurafenib is approved for this finding.']]),
  ], 'Foam without myelin, in a patient whose "multiple sclerosis" never answers, is a histiocytosis until the bones are scanned.', ['ecd', 'vem']),
);

/* ───────────── metastasis ───────────── */
topics.push({
  id: 'metastasis', name: 'Metastasis to the brain', short: 'Metastasis', pillar: 'outer', hue: 355, icon: 'TrendingUp',
  oneLiner: 'Find the edge, name the origin with few stains, and test the brain sample itself, because it may have moved on from its parent.',
  bigIdeas: [
    'Ask two questions in order: is it a guest, and where is it from?',
    'Half of metastases have a sharp edge. The other half creep along vessels or spread loose cells, so an untidy edge does not prove glioma.',
    'Start with three stains: keratin, SOX10 and GFAP. Each one closes two doors.',
    'Every origin marker has misses and impostors. Combine two that point the same way.',
    'Test the metastasis, not only the old primary. In one study 53% had a drug target that the primary lacked.',
    'In children metastasis is rare, and it is a sarcoma, germ cell or kidney tumor, not a carcinoma.',
  ],
  tools: ['origin-finder', 'edge-or-glioma', 'gray-white', 'met-markers'],
  facts: [
    F('The words', '- Metastasis: tumor carried to a new organ, here mostly by blood\n- Cancer of unknown primary: proven spread with no source found after the work-up\n- Co-option: tumor cells creep along vessels that are already there and need no new ones\n- Lineage marker: a protein that hints at the tissue of origin, like TTF-1\n- Predictive marker: a finding that opens a drug, like EGFR or HER2\n- Leptomeningeal metastasis: tumor cells in the fluid and on the pia\n- Receptor discordance: the metastasis and the primary give different results', ['berg', 'disc', 'lepto', 'cup']),
    F('Which cancers', 'In the US registry from 2010 to 2015, lung cancer made up about 80% of brain metastases found at the first cancer diagnosis, melanoma 3.8%, breast 3.7% and kidney 3.0%. Of all lung cancers, 10.9% had already reached the brain. Breast, melanoma and kidney often arrive years later, so their share of all brain metastases is larger than these numbers.', ['seer'], { varies: true }),
    F('Where they land', 'Cells stick where vessels suddenly narrow: at the border of gray and white matter and in the border zones between two arteries.\n- 64% of 210 small lesions in the hemispheres sat at the gray-white border\n- Border zones are 29% of the brain surface but held 37% of lesions\n- About half of patients (49%) had a single lesion on CT\n- Tumors from pelvis and gut prefer the cerebellum: 50% of their single lesions against 10% for other primaries', ['hwang', 'del']),
    F('Gross', '- Round, firm, with a clear border and a wide swollen halo\n- Soft yellow center when necrotic\n- Blood: think of melanoma, kidney, choriocarcinoma and, by sheer number, lung\n- Brown or black: melanoma, and sometimes only old blood. Ask for an iron stain\n- Mucin: gut, lung, breast', ['mel', 'del']),
    F('The edge under the microscope', 'In 57 autopsies:\n- Sharp border: 51%\n- Sleeves along vessels: 18%, in melanoma 4 of 8\n- Loose cells in the brain: 32%\nThe median depth was 56 micrometers and the greatest 450. Glioma cells travel centimeters. So a few cells beyond the line fit a metastasis; tumor nuclei between neurons a field away do not.', ['berg'], { updated: 'Old rule refined' }),
    F('The first three stains', '- Keratin (AE1/AE3): carcinoma. Warning: reactive astrocytes and glioblastoma can stain with AE1/AE3, so add CAM5.2 when unsure\n- SOX10 with S100: melanoma, but also glioma, schwannoma and 12% of ductal and 60% of triple-negative breast carcinomas\n- GFAP: glioma, and the trapped astrocytes of the brain. That is your built-in control\n- All three negative: CD45 or CD20, SALL4 and OCT4, desmin, INI1', ['ihc', 'mel']),
    F('Origin markers and their misses', '- Lung adenocarcinoma: TTF-1 81%, napsin A 83%\n- Lung squamous: p40 100%, but 3% of adenocarcinomas\n- Breast: GATA3 near 100% if ER positive, 67 to 79% if negative\n- Colon and rectum: CDX2 about 90%, CK20 at least 90%\n- Kidney: PAX8 89% of metastases\n- Prostate: NKX3.1 in 68 of 69 metastases\n- Melanoma: S100 near 100%, HMB45 85 to 97%\nGATA3 is also positive in about 80% of urothelial, CDX2 in about 30% of stomach and esophageal, and PAX8 in about 90% of ovarian cancers.', ['ihc', 'cup', 'pax', 'nkx', 'hmb']),
    F('When the origin stays unknown', 'In unknown primaries the same stains hit less often: GATA3 58% where breast was predicted, TTF-1 42% for lung, CDX2 50% for colon. Work in steps:\n- H&E: gland, squamous, small cell, clear cell, or none\n- Keratin, CK7 and CK20\n- Two lineage markers that fit sex, age and scan\n- Body CT or PET, skin and breast examination\n- Sequencing, which finds targets and at times the origin\nKeep tissue: every extra cut spends DNA.', ['cup']),
    F('Small cell carcinoma', 'Dark nuclei that mold each other, fine salt and pepper chromatin, no nucleoli, crush streaks and necrosis. TTF-1 is positive in 183 of 221 lung cases (83%), and keratin often sits as a dot. INSM1 marked 83%, including 19 of 24 that had lost chromogranin and synaptophysin. TTF-1 does not prove lung: small cell tumors from other organs can express it. In a child, or in the cerebellum, rule out [[medulloblastoma]], which is keratin negative.', ['sclc', 'insm']),
    F('Melanoma without pigment', 'Loose or nested large cells, one red nucleolus each, pink bodies, sometimes a pale hole in the nucleus. It copies carcinoma, glioma, lymphoma and sarcoma. Use SOX10 or S100 with a second marker, HMB45 or Melan-A: only 5 of 1,027 lung cancers had SOX10 and 1 had HMB45. Rare metastases lose every marker, and then a BRAF or NRAS mutation and the history carry the diagnosis.', ['nsclc', 'mel', 'hmb']),
    F('What to test on the brain sample', '- Lung, not small cell: EGFR, ALK, ROS1, RET, MET, BRAF, KRAS, HER2 and PD-L1\n- Breast: ER, PR, HER2 on stain, then in situ hybridization if 2+\n- Melanoma: BRAF V600\n- Colon: mismatch repair, RAS, BRAF, HER2\n- Any origin: mismatch repair, NTRK and RET fusions, HER2 stain\nDrugs with effect in the brain by guideline: osimertinib (EGFR); alectinib or brigatinib (ALK); dabrafenib plus trametinib (BRAF V600E melanoma); tucatinib with trastuzumab and capecitabine (HER2 breast). Trastuzumab deruxtecan has accelerated approval for any pretreated HER2 3+ solid tumor.', ['asco', 'tdxd'], { updated: 'FDA 2024' }),
    F('The metastasis is not a copy', 'In about 1,370 patients with breast cancer, the receptor changed between breast and brain: ER in 17%, PR in 23%, HER2 in 12%. HER2 was gained in 9% and lost in 3%. Any change: 43%. Sequencing of 86 matched sets showed a possible drug target in the brain that the primary lacked in 46 (53%), while separate brain sites in one patient were alike. So stain and sequence the brain sample.', ['disc', 'bras']),
    F('HER2 3+ in one look', '- 3+: complete, dark membrane in over 10% of tumor cells, like chicken wire\n- 2+: complete but weak to moderate in over 10%: go to in situ hybridization\n- 1+: faint and incomplete in over 10%\n- 0: none, or faint in 10% or less. Report "0 with membrane staining" apart from true 0, since trials of trastuzumab deruxtecan used that line', ['her2']),
    F('Leptomeningeal and dural spread', '- Leptomeningeal: cells float in the fluid and coat folia and nerve roots. Cytology finds them in 61 to 83% of samples. Send over 10 mL if you can, at least 5, and process it within 30 minutes. One clear positive confirms the disease\n- Dural: of 122 patients 34% had breast and 17% prostate cancer. Most grew in from the skull. It copies [[meningioma]]: see also [[dura-others]]', ['lepto', 'dural']),
    F('Children and adolescents', 'Brain metastasis is found in 1.5 to 4.9% of children with solid tumors, and in 6 to 13% at autopsy. In one series of 10 there were 3 soft tissue sarcomas, 3 germ cell tumors, and one each of osteosarcoma, neuroblastoma, clear cell sarcoma of the kidney and pleuropulmonary blastoma; 2 bled. Most had lung metastases first. Panel: desmin and myogenin, SALL4 and OCT4, SATB2, PHOX2B, WT1, INI1.', ['wilms', 'kidmet']),
    F('What the report must say', '- Metastatic carcinoma, melanoma or other, with the origin as "consistent with", "favors" or "unknown"\n- The stains that led there, positive and negative\n- Predictive results from this sample, and whether they differ from the primary\n- How much tissue is left for sequencing\n- After radiotherapy: share of living tumor and of necrosis. See [[treated-glioma]]', ['disc', 'asco']),
  ],
  traps: [
    'Calling a tumor "lung" on TTF-1 alone. Thyroid cancer and small cell tumors from other organs have it too.',
    'Reading SOX10 as proof of melanoma. Triple-negative breast cancer has it in 60%. Add keratin.',
    'Taking AE1/AE3 staining of astrocytes for carcinoma.',
    'Calling glioma because a few tumor cells left the main mass.',
    'Copying ER and HER2 from the breast report of five years ago.',
    'Using the whole block on a long marker list and leaving nothing for sequencing.',
  ],
});
questions.push(
  Q('metastasis', 1, 'A 62-year-old woman has a cerebellar mass. H&E: glands with open lumens and a sharp line to the brain. TTF-1 positive, GATA3 negative, CK7 positive, CDX2 negative. Which origin is most likely?', ['Breast', 'Colon', 'Ovary', 'Lung'], 3, 'TTF-1 is positive in 81% of lung adenocarcinomas and hardly ever in the other three. GATA3 would favor breast, CDX2 with CK20 colon, and PAX8 ovary. Exclude thyroid with PAX8 and thyroglobulin if the slide allows it.', ['ihc', 'cup']),
  Q('metastasis', 2, 'A 49-year-old woman with triple-negative breast cancer has a brain tumor. SOX10 is positive in every nucleus. Keratin and GATA3 are positive, HMB45 and Melan-A negative. What is the best interpretation?', ['Metastatic breast carcinoma', 'Metastatic melanoma without pigment', 'Two tumors in one place', 'Glioblastoma with SOX10'], 0, 'SOX10 is positive in about 60% of triple-negative breast cancers. Keratin and GATA3 settle it. Melanoma is keratin negative as a rule and would show HMB45 or Melan-A in most cases. Glioblastoma would be GFAP or OLIG2 positive and GATA3 negative.', ['ihc', 'hmb']),
  Q('metastasis', 3, 'At the edge of a brain tumor, sleeves of keratin-positive cells surround vessels about 100 micrometers beyond the main mass. What does this mean?', ['It proves a glioma with keratin expression', 'It is vessel co-option by a metastasis', 'It is an artifact of the knife', 'It is a vasculitis next to a tumor'], 1, 'Co-option was the edge pattern in 18% of 57 metastases at autopsy, and 4 of 8 melanomas showed it. Depths stayed within 450 micrometers. Gliomas also run along vessels, but their cells spread singly between neurons over far greater distances and lack true keratin.', ['berg']),
  Q('metastasis', 4, 'A woman had ER-positive, HER2-negative breast cancer six years ago. A new brain metastasis is removed. Which step is right?', ['Copy the old receptor status', 'Test ER, PR and HER2 on the brain tumor', 'Test only ER, since HER2 never changes', 'Skip receptors and stain TTF-1'], 1, 'Any receptor changed in 43% of about 1,370 patients, and HER2 was gained in 9%, which opens tucatinib or trastuzumab deruxtecan. HER2 does change, so testing ER alone is not enough. TTF-1 only helps if a lung origin is in doubt.', ['disc', 'asco']),
  Q('metastasis', 5, 'A frontal tumor shows loose large cells with one red nucleolus each and no pigment. Keratin, GFAP and CD20 are negative. Which pair comes next?', ['TTF-1 and napsin A', 'CDX2 and CK20', 'SOX10 and HMB45', 'PAX8 and CD10'], 2, 'This is the picture of melanoma without pigment. S100 and SOX10 are the sensitive markers, and HMB45 (85 to 97%) the specific one. The other pairs look for carcinomas, which a negative keratin makes unlikely.', ['hmb', 'mel']),
  Q('metastasis', 6, 'Fluid from a lumbar puncture is meant to prove leptomeningeal spread. Two milliliters arrived after four hours and the cytology is negative. What should you advise?', ['Leptomeningeal metastasis is excluded', 'Add keratin stain to the empty slide', 'Repeat with over 10 mL, processed within 30 minutes', 'Biopsy the brain'], 2, 'Cells fall apart within a short time, and small volumes miss them. The European guideline asks for over 10 mL if possible, at least 5, processed within 30 minutes. Even good samples find cells in only 61 to 83%, so one negative result never excludes the disease.', ['lepto']),
  Q('metastasis', 7, 'A 14-year-old boy with a bleeding brain lesion also has lung nodules. Small round cells are negative for keratin and GFAP. Which group of markers fits his age best?', ['TTF-1, GATA3, CDX2, PAX8', 'NKX3.1, CK20, p40', 'HMB45, inhibin, STAT6', 'Desmin, myogenin, SATB2, SALL4', 'Tau, TDP-43, synuclein'], 3, 'In children, sarcoma, germ cell tumors and kidney tumors lead the list. Desmin and myogenin find rhabdomyosarcoma, SATB2 supports osteosarcoma and SALL4 a germ cell tumor. The first two sets look for adult carcinomas.', ['kidmet', 'wilms']),
);
flashcards.push(...C('metastasis', [
  ['Edge of brain metastases at autopsy', 'Sharp 51%, along vessels 18%, loose cells 32%. Median depth 56 micrometers.'],
  ['TTF-1 in lung adenocarcinoma and small cell lung cancer', '81% and 83%.'],
  ['GATA3: two main origins', 'Breast and urothelium.'],
  ['SOX10 positive, keratin positive: think of', 'Triple-negative breast carcinoma (60% SOX10 positive).'],
  ['Kidney marker and its sensitivity in metastases', 'PAX8, 89%. Ovary and thyroid have it too.'],
  ['NKX3.1', 'Prostate: 68 of 69 metastases.'],
  ['INSM1', 'Nuclear marker of small cell carcinoma, 83%, even when chromogranin and synaptophysin are lost.'],
  ['HER2 3+', 'Complete, dark membrane in more than 10% of tumor cells.'],
  ['How often does a breast receptor differ between breast and brain?', 'Any receptor 43%. HER2 gained 9%, lost 3%.'],
  ['CSF for leptomeningeal metastasis', 'Over 10 mL, at least 5, processed within 30 minutes. Cells found in 61 to 83%.'],
]));
cases.push(
  K('metastasis', 1, 'The nodule after the bone tumor', 'A 16-year-old Asian boy, treated for osteosarcoma of the femur two years ago, has a first seizure. MRI: a 2 cm bleeding mass at the gray-white border of the right parietal lobe.', [
    step('Which fact from the chart helps you most before the slide arrives?', [['Lesion', 'single, bloody', 'high'], ['Chest CT', 'last done 14 months ago']], [
      ['-His blood group', 'It does not change the slide.'],
      ['+New chest CT: lung metastases?', 'Right. Most children with brain metastasis had lung disease first.'],
      ['-Family history of migraine', 'A bleeding mass is not migraine.']]),
    step('H&E: large atypical cells, many mitoses, necrosis and blood. Keratin and GFAP negative. What do you look for next?', [['Mitoses', 'many', 'high'], ['Edge', 'sharp']], [
      ['+Lace of pink osteoid between the cells, and SATB2', 'Osteoid made by tumor cells is the proof; SATB2 supports it.'],
      ['-Glands with debris in their lumens, and CDX2', 'Keratin is negative and he is 16: carcinoma is very unlikely.'],
      ['-Perinecrotic palisades, and EGFR', 'Palisades would suggest glioma, but GFAP is negative and the edge is sharp.']]),
    step('You see thin osteoid. How do you report it?', [['SATB2', 'positive', 'high'], ['Old slides', 'same tumor']], [
      ['-Gliosarcoma', 'It has a GFAP-positive glial part.'],
      ['-Primary osteosarcoma of the brain, no staging needed', 'Almost unheard of, and he has a known primary.'],
      ['+Metastatic osteosarcoma, compared with the old slides', 'Yes. Say that you compared them.']]),
    step('The oncologist asks how unusual this is.', [], [
      ['-"It happens in most children with solid tumors"', 'Far too high.'],
      ['+"1.5 to 4.9% of children with solid tumors"', 'Right; at autopsy 6 to 13%.'],
      ['-"It has never been described"', 'In one series of 10 children one had osteosarcoma.']]),
  ], 'A child with a brain metastasis has a sarcoma, germ cell or kidney tumor until the slide says otherwise. Compare with the old slides.', ['wilms', 'kidmet']),
  K('metastasis', 2, 'Origin unknown, three stains left', 'A 57-year-old Black woman has two brain masses and no cancer history. The sample is small: after H&E you can spare few sections, because sequencing needs the rest.', [
    step('H&E: nests of large cells in scar, sharp edge. Which round do you order first?', [['Masses', '2, gray-white border'], ['Tissue', 'about 8 sections', 'low']], [
      ['-Twelve markers at once, to be sure', 'You would know the name and have nothing left for the target.'],
      ['+Keratin, SOX10 and GFAP', 'Three stains split carcinoma, melanoma and glioma.'],
      ['-HER2 alone', 'Useful only after you know it is a carcinoma.']]),
    step('Keratin is positive, SOX10 positive in half of the nuclei, GFAP negative. What do you think?', [['Keratin', 'positive', 'high'], ['SOX10', '50%', 'high']], [
      ['-Melanoma with aberrant keratin','Melanoma is keratin negative as a rule.'],
      ['-Glioma', 'GFAP negative, sharp edge, nests.'],
      ['+Breast carcinoma is near the top', 'SOX10 appears in 60% of triple-negative and 12% of ductal breast cancers.']]),
    step('You can afford two more lineage stains.', [], [
      ['+GATA3 and TTF-1', 'The two most likely origins in a woman of 57, one stain each.'],
      ['-NKX3.1 and p40', 'Prostate is impossible and squamous is not suggested.'],
      ['-CD20 and CD3', 'A keratin-positive tumor in nests is not a lymphoma.']]),
    step('GATA3 is positive, TTF-1 negative. Mammography finds a 9 mm mass. HER2 is complete and dark in 60% of cells.', [['GATA3', 'positive', 'high'], ['HER2', '60%, complete, dark', 'high'], ['ER', '0%', 'low']], [
      ['-HER2 2+, send for in situ hybridization', '2+ is complete but weak to moderate.'],
      ['+HER2 3+, no further HER2 test needed', 'Complete and dark in over 10% is 3+.'],
      ['-HER2 1+, no HER2 treatment', '1+ is faint and incomplete.']]),
    step('The tumor board asks whether to test the breast tumor too.', [], [
      ['-No, one result is valid for both sites', 'Receptors differ in 43% of patients.'],
      ['+Yes, test both and report each by site', 'Right. HER2 is gained in the brain in 9% and lost in 3%.'],
      ['-Only the breast counts for treatment', 'The brain lesion is what you treat as well, and it may have its own targets.']]),
  ], 'Three stains for the family, two for the origin, then the markers that open a drug. Save the rest of the tissue.', ['ihc', 'disc', 'her2', 'cup']),
);

/* ───────────── end of topics ───────────── */
export const DOMAIN: Domain = {
  sources, topics, questions, flashcards, cases,
  notConfirmed: [
    'The WHO 2022 books on blood and lymphoid tumors are closed; entity names were taken from the open summary paper.',
    'The onion-skin reticulin pattern, the Hans rule with its 30% cuts, loss of CD20 after rituximab, and the extra panel for children are standard teaching that we did not trace to an original paper here.',
    'Heritier 2016 (BRAF in Langerhans histiocytosis) and Heritier 2018 (neurodegeneration) were read as abstracts; so were the 1988, 1996 and dural metastasis series and the PAX8 study.',
    'The tissue findings of neurodegeneration in Langerhans histiocytosis, the Touton and groove descriptions, keratin staining of astrocytes with AE1/AE3, the bleeding list (melanoma, kidney, choriocarcinoma) and the childhood marker panel are standard teaching not traced to an original paper here.',
    'The list of genes to test for lung and colon cancer is common practice; only the drugs with a guideline recommendation for brain metastasis were checked, not the KRAS G12C, ROS1, RET and MET drugs or the use of mismatch repair tests.',
    'In the origin tool only the underlined rates rest on a cited series; synaptophysin in small cell carcinoma (80%), SOX10 in breast (25%, a mix of two published groups) and all small false-positive rates are round values chosen for the model. The speed at which steroids clear tumor cells in the melting tool is also a model.',
    'The exact day in autumn 2022 of the cobimetinib approval was read from news reports, not from the FDA page.',
  ],
};
