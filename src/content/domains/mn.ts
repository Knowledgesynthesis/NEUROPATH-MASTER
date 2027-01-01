import type { CaseFile, CaseStep, Domain, Fact, Flashcard, Question, Source, Topic } from '../types';

// Meningioma, how it is graded, and the other tumors of the coverings and the skull base.
const S = (id: string, label: string, year: number, url: string, note?: string): Source => ({ id: `mn-${id}`, label, year, url, ...(note ? { note } : {}) });
const F = (title: string, body: string, src: string[], extra: Pick<Fact, 'varies' | 'updated'> = {}): Fact => ({ title, body, src: src.map((s) => `mn-${s}`), ...extra });
const Q = (topic: string, n: number, stem: string, choices: string[], answer: number, why: string, src: string[]): Question => ({ id: `${topic}-${n}`, topic, stem, choices, answer, why, src: src.map((s) => `mn-${s}`) });
const C = (topic: string, cards: [string, string][]): Flashcard[] => cards.map(([front, back], i) => ({ id: `fc-${topic}-${i + 1}`, topic, front, back }));
type D = [string, string, ('high' | 'low')?];
/** A case step. The first letter of a choice marks it: "+" correct, "-" not. */
const step = (prompt: string, rows: D[], choices: [string, string][]): CaseStep => ({
  prompt, ...(rows.length ? { data: rows.map(([label, value, flag]) => ({ label, value, ...(flag ? { flag } : {}) })) } : {}),
  choices: choices.map(([t, feedback]) => ({ text: t.slice(1), feedback, ...(t[0] === '+' ? { correct: true } : {}) })),
});
const K = (topic: string, n: number, title: string, setting: string, steps: CaseStep[], takeaway: string, src: string[]): CaseFile => ({ id: `case-${topic}-${n}`, topic, title, setting, steps, takeaway, src: src.map((s) => `mn-${s}`) });

const sources: Source[] = [
  S('who21', 'Louis DN and others. The 2021 WHO classification of tumors of the central nervous system: a summary. Neuro Oncol 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8328013'),
  S('cim8', 'Sahm F and others. cIMPACT-NOW update 8: molecular risk parameters and recommendations for WHO grading of meningiomas. Neuro Oncol 2025', 2025, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11812049'),
  S('crit', 'Intracranial meningiomas: an update of the 2021 WHO classifications and review of management with a focus on radiation therapy', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10477988', 'open review that prints the WHO 2021 criteria; the WHO book itself is closed'),
  S('cbtrus', 'Price M and others. CBTRUS statistical report: tumors diagnosed in the United States in 2018 to 2022. Neuro Oncol 2025', 2025, 'https://doi.org/10.1093/neuonc/noaf194', 'abstract only'),
  S('clark', 'Clark VE and others. Genomic analysis of non-NF2 meningiomas reveals mutations in TRAF7, KLF4, AKT1, and SMO. Science 2013', 2013, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4808587'),
  S('sstr', 'Boulagnon-Rombi C and others. Immunohistochemical approach to the differential diagnosis of meningiomas and their mimics. J Neuropathol Exp Neurol 2017', 2017, 'https://doi.org/10.1093/jnen/nlx008', 'abstract only'),
  S('po', 'PathologyOutlines. Meningioma, general', 2021, 'https://pathologyoutlines.com/topic/cnstumormeningiomageneral.html', 'online pathology reference'),
  S('secr', 'Secretory meningioma: 44 of 1,484 resected meningiomas and their brain edema (PMC2802401)', 2010, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2802401'),
  S('shib', 'Shibuya M. Pathology and molecular genetics of meningioma: recent advances. Neurol Med Chir 2015', 2015, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4533397', 'review'),
  S('kid', 'Kirches E and others. Molecular profiling of pediatric meningiomas shows tumor characteristics distinct from adult meningiomas. Acta Neuropathol 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8500891'),
  S('eano', 'Goldbrunner R and others. EANO guideline on the diagnosis and management of meningiomas. Neuro Oncol 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8563316'),
  S('smarce', 'Smith MJ and others. SMARCE1 mutation screening in classification of clear cell meningiomas. Histopathology 2017', 2017, 'https://doi.org/10.1111/his.13135', 'abstract only'),
  S('prog', 'Roland N and others. Use of progestogens and the risk of intracranial meningioma: national case-control study. BMJ 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10966896'),
  S('depo', 'FDA adds brain tumor warning to Depo-Provera label (December 2025)', 2025, 'https://epocrates.com/online/article/fda-adds-brain-tumor-warning-to-depo-provera-label', 'news summary of the label change'),
  S('em', 'Jaskolski D and others. Ultrastructure of meningiomas: autophagy and the "intranuclear vacuoles". Folia Neuropathol 2012', 2012, 'https://www.termedia.pl/Original-article-Ultrastructure-of-meningiomas-autophagy-is-involved-r-nin-the-pathogenesis-of-intranuclear-vacuoles-,20,18868,1,1.html'),
  S('share', 'Meningioma genetics and grades: review. Biomedicines 2021;9:319', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8004084', 'review'),
  S('landry', 'Landry AP and others. Chromosome 1p loss and 1q gain for grading of meningioma. JAMA Oncol 2025', 2025, 'https://doi.org/10.1001/jamaoncol.2025.0329', 'abstract only'),
  S('driver', 'Driver J and others. A molecularly integrated grade for meningioma. Neuro Oncol 2022', 2022, 'https://doi.org/10.1093/neuonc/noab213', 'abstract only'),
  S('sahm17', 'Sahm F and others. DNA methylation-based classification and grading system for meningioma. Lancet Oncol 2017', 2017, 'https://doi.org/10.1016/S1470-2045(17)30155-9', 'abstract only'),
  S('simp', 'Grading meningioma resections: the Simpson classification and beyond. Acta Neurochir 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10806026', 'restates the 1957 figures; the 1957 paper was not opened'),
  S('roam', 'ROAM/EORTC-1308: radiotherapy or observation after complete resection of atypical meningioma. Lancet 2026;408:1473', 2026, 'https://www.cancernetwork.com/view/adjuvant-radiotherapy-reduced-recurrence-in-resected-atypical-meningioma', 'read as a news report, not the paper'),
  S('rtog', 'Kotecha R and others. Long-term analysis of NRG Oncology RTOG 0539. J Clin Oncol 2026', 2026, 'https://doi.org/10.1200/JCO-25-01441', 'abstract only'),
  S('rhab', 'Vaubel RA and others. Meningiomas with rhabdoid features lacking other histologic features of malignancy: 44 cases. J Neuropathol Exp Neurol 2016', 2016, 'https://profiles.wustl.edu/en/publications/meningiomas-with-rhabdoid-features-lacking-other-histologic-featu/', 'abstract only'),
  S('siev', 'Sievers P and others. CDKN2A/B homozygous deletion is associated with early recurrence in meningiomas. Acta Neuropathol 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7423850', 'record only'),
  S('sftwho', 'Meningeal malignant solitary fibrous tumor with multiple recurrence: case and review (prints the WHO 2021 grades). Discover Oncology 2025', 2025, 'https://link.springer.com/article/10.1007/s12672-025-02441-2', 'secondary source for the WHO grades'),
  S('macag', 'Macagno N and others. Grading of meningeal solitary fibrous tumors: the Marseille grading system in 132 patients. Brain Pathol 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8028559'),
  S('frit', 'Fritchie K and others. Histopathology and NAB2-STAT6 fusion subtype in meningeal solitary fibrous tumor: 133 patients. Acta Neuropathol 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6513906'),
  S('sftpo', 'PathologyOutlines. Solitary fibrous tumor of the CNS', 2024, 'https://pathologyoutlines.com/topic/cnstumorsft.html', 'online pathology reference'),
  S('hb', 'Hemangioblastoma of the central nervous system: clinical, pathologic and molecular review. J Pathol Transl Med 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9119802', 'review'),
  S('hbpax', 'Immunohistochemical expression of PAX8 in central nervous system hemangioblastomas: a potential diagnostic pitfall', 2025, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12043255'),
  S('fda', 'FDA approves belzutifan for cancers associated with von Hippel-Lindau disease, August 13, 2021', 2021, 'https://www.fda.gov/drugs/resources-information-approved-drugs/fda-approves-belzutifan-cancers-associated-von-hippel-lindau-disease'),
  S('belz', 'Updated findings with belzutifan in von Hippel-Lindau disease-associated CNS hemangioblastomas. ASCO Post, September 2024', 2024, 'https://www.ascopost.com/articles/2024/09-september/updated-findings-with-belzutifan-in-von-hippel-lindau-disease-associated-cns-hemangioblastomas/', 'news report of the trial paper'),
  S('pdch', 'Shih AR and others. Clinicopathologic characteristics of poorly differentiated chordoma. Mod Pathol 2018', 2018, 'https://www.nature.com/articles/s41379-018-0002-1'),
  S('pdq', 'National Cancer Institute. Childhood chordoma treatment (PDQ), health professional version', 2026, 'https://www.cancer.gov/types/bone/hp/child-chordoma-treatment-pdq'),
  S('chrev', 'Chordoma of the head and neck: a review. Head Neck Pathol 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5953882', 'review'),
  S('idhc', 'Diagnostics of IDH1/2 mutations in intracranial chondroid tumors: molecular methods and immunohistochemistry. Diagnostics 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10814347'),
  S('mela', 'Pellerino A and others. Primary meningeal melanocytic tumors: a review from EURACAN. Cancers 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11274408', 'review that prints the WHO 2021 criteria'),
  S('cap', 'Riviere-Cazaux C and others. Calcifying pseudoneoplasm of the neuraxis: ten cases and review. World Neurosurg 2023', 2023, 'https://doi.org/10.1016/j.wneu.2023.10.004', 'abstract only'),
];

/* ───────────── meningioma ───────────── */
const mTopic: Topic = {
  id: 'meningioma', name: 'Meningioma', short: 'Meningioma', pillar: 'outer', hue: 178, icon: 'Layers',
  oneLiner: 'The tumor of the arachnoid: one disease with 15 faces, a few drivers sorted by place, and stains that end most arguments.',
  bigIdeas: [
    'Meningioma copies the arachnoid cap cell. Whorls, shared cell bodies, holes in nuclei and psammoma bodies are that cell at work.',
    'There is one tumor type with 15 subtypes. Most subtype names describe looks. Chordoid and clear cell also set a minimum grade.',
    'SSTR2A is the best single stain. EMA is patchy. Using both leaves very few meningiomas unproven.',
    'The gene follows the place: NF2 over the hemispheres, at the back and in the spine; TRAF7, KLF4, AKT1 and SMO near the middle of the skull base.',
    'In a child, think NF2 and SMARCE1. The adult skull base genes were absent from the main childhood series.',
  ],
  tools: ['mening-patterns', 'gene-by-place', 'mening-or-not'],
  facts: [
    F('Words this topic uses', '- Arachnoid cap cell: a cell that covers the arachnoid, most of all where it pokes into venous sinuses\n- Extra-axial: outside the brain, pressing on it\n- Whorl: cells wrapped round each other like an onion\n- Syncytial: cell borders cannot be seen with the light microscope\n- Psammoma body: a round calcium ball with rings\n- Pseudoinclusion: cell body pushed into the nucleus, so the nucleus seems to have a hole\n- En plaque: growing flat along the dura like a carpet', ['em', 'po']),
    F('How common, and in whom', 'Meningioma made up 42.6% of all primary brain and CNS tumors in the United States in 2018 to 2022. About two thirds of those inside the skull are in women. In a childhood series of 37 patients it was nearly even: 20 boys and young men, 17 girls and young women.', ['cbtrus', 'po', 'kid'], { updated: 'Updated 2025' }),
    F('How it comes about', 'Most tumors start by losing NF2 (merlin), often with the whole of chromosome 22. In 300 tumors, 36% had an NF2 mutation and 24% a TRAF7 mutation. KLF4 K409Q almost always came with TRAF7. AKT1 E17K was found in 38 tumors, 25 of them with TRAF7. SMO was rare (11 tumors). Together with loss of chromosome 22, these five genes explained 79%.', ['clark']),
    F('Gross', 'A firm, rounded, well-outlined mass stuck to the dura that lifts away from the brain. Gritty on the knife if it holds many psammoma bodies. It can spread flat along the dura, and the bone over it can thicken. Thick bone is a clue on the scan, and a request to sample it is reasonable.', ['po']),
    F('The microscope, in three everyday patterns', '- Meningothelial: lobules of cells in one shared pink sheet, oval pale nuclei, some with holes\n- Fibrous: slender cells in bundles with thick collagen, few whorls\n- Transitional: both, usually with the best whorls\nNuclear holes and whorls in a dural tumor are strong evidence before any stain.', ['po', 'em']),
    F('The patterns you must recognize', '- Psammomatous: calcium balls everywhere, typical in the spine\n- Angiomatous: vessels fill more than half of the area\n- Microcystic: stretched processes round empty spaces\n- Secretory: pink globules in small lumens\n- Lymphoplasmacyte-rich: inflammation hides the tumor, under 1%\n- Metaplastic: bone, cartilage or fat in the tumor, under 1%\n- Chordoid: cords in mucin\n- Clear cell: round glycogen-filled cells with blocks of collagen\n- Papillary: cells cling to vessels\n- Rhabdoid: nucleus at the edge, pink ball inside\nAtypical and anaplastic complete the 15. See [[meningioma-grade]].', ['po', 'who21', 'shib']),
    F('Stains: what proves it', 'In 127 meningiomas against nine kinds of mimic, SSTR2A was 95.2% sensitive and 92% specific. SSTR2A or EMA was positive in every meningioma. Both together were 94.8% specific.\n- EMA: on membranes, patchy\n- Progesterone receptor: strong in low grades, fades in high grades\n- S100: positive in about a third, mostly fibrous ones\n- Built-in control: vessels and dura stay negative for SSTR2A', ['sstr', 'po']),
    F('Electron microscopy', 'Countless thin cell processes lock into each other and are fastened by junctions, mostly desmosomes. Cells are packed with intermediate filaments. That folded interlocking is why no borders show in the light microscope. The "holes" in nuclei are dents filled with cell body, some with digesting vesicles.', ['em']),
    F('Gene by place and by pattern', '- Hemispheres, cerebellum, spine, side and back of the skull base: NF2 loss with chromosome 22 loss\n- Middle of the skull base: TRAF7, KLF4, AKT1\n- Front of the middle skull base: SMO\n- Secretory: TRAF7 plus KLF4 in all 12 tumors tested\n- Clear cell: SMARCE1\n- Rhabdoid and papillary: BAP1\nNF2-type tumors look fibrous, transitional or psammomatous more often.', ['clark', 'who21', 'po']),
    F('Secretory meningioma swells the brain', '44 of 1,484 resected meningiomas (3%) were secretory: 39 women and 5 men. Eighteen (41%) had severe, nearly hemispheric edema. The more keratin-positive and CEA-positive cells, the more edema. The globules are PAS positive. A small bland tumor with a very swollen brain fits this pattern.', ['secr', 'shib']),
    F('Look-alikes and the stain that splits them', '- Schwannoma: SOX10 positive in 94.3%, never in meningioma in the same series\n- Solitary fibrous tumor: STAT6 in the nucleus, 100% and 100%\n- Carcinoma: diffuse keratin plus an organ marker\n- Chordoma: brachyury positive, unlike chordoid meningioma\n- Hemangioblastoma: inhibin positive\n- Synovial sarcoma is the trap: EMA positive in all 7 and SSTR2A positive in 6 of 7\nCompare [[schwannoma]], [[metastasis]] and [[dura-others]].', ['sstr', 'shib', 'hb']),
    F('Children', 'In 37 patients aged 1 to 21 years, 57% were atypical, 30% grade 1 and 14% grade 3. Chromosome 22 was lost in 62%. None had a hotspot mutation in AKT1, SMO, KLF4 or TRAF7. SMARCE1 mutations sat only in clear cell tumors (5 of 7). A meningioma in a child should prompt a search for NF2-related schwannomatosis, for a SMARCE1 germline variant if clear cell, and for past radiation. See [[tumor-syndromes]].', ['kid', 'eano', 'po']),
    F('Hormones', 'In 18,061 French women operated on for meningioma and 90,305 controls:\n- Cyproterone: 4.9% of cases, 0.3% of controls, odds ratio 19.2\n- Nomegestrol 4.9, chlormadinone 3.9\n- Injected medroxyprogesterone: 9 cases, 11 controls, odds ratio 5.55 (2.27 to 13.56)\n- Levonorgestrel 52 mg coil: 0.94, no excess\nThe FDA added a meningioma warning to the Depo-Provera label on December 12, 2025. Ask which hormone, and for how long, on the request form.', ['prog', 'depo'], { updated: 'Updated 2025' }),
  ],
  traps: [
    'Calling a fibrous meningioma a schwannoma because S100 is positive. Use SOX10 and SSTR2A.',
    'Reading patchy or absent EMA as "not meningioma" without SSTR2A.',
    'Calling pseudopsammoma bodies psammoma bodies. The secretory globule is pink, PAS positive and not calcified.',
    'Missing the meningioma under a wall of plasma cells. Stain for SSTR2A before you sign out "chronic inflammation".',
    'Reading keratin in a secretory meningioma as carcinoma.',
    'Assigning grade 3 to every papillary or rhabdoid meningioma. That rule is gone.',
  ],
};
const mQ: Question[] = [
  Q('meningioma', 1, 'A dural mass over the left convexity of a 58-year-old woman shows lobules of cells without visible borders, pale oval nuclei with clear holes, and one whorl. Which single stain has the best sensitivity for the diagnosis?', ['EMA', 'SSTR2A', 'Progesterone receptor', 'S100'], 1, 'SSTR2A was 95.2% sensitive and 92% specific in 127 meningiomas tested against their mimics. EMA helps but is patchy. Progesterone receptor fades in high grades, and S100 is positive in only about a third.', ['sstr', 'po']),
  Q('meningioma', 2, 'A 49-year-old woman has a 2 cm sphenoid wing tumor with swelling of almost the whole hemisphere. H&E shows bland meningioma with pink globules in tiny lumens. The globules are PAS positive and the cells round them stain for keratin. Which change is expected?', ['NF2 loss with chromosome 22 loss', 'SMARCE1 loss', 'TRAF7 and KLF4 mutations', 'BAP1 loss'], 2, 'This is secretory meningioma: all 12 tumors with a secretory part carried both TRAF7 and KLF4 mutations. NF2 loss belongs to fibrous, transitional and psammomatous tumors. SMARCE1 goes with clear cell, and BAP1 with rhabdoid and papillary tumors. Severe edema was seen in 41% of secretory tumors.', ['clark', 'secr', 'who21']),
  Q('meningioma', 3, 'A cerebellopontine angle tumor is made of spindle cells in bundles with dense collagen. S100 is positive in a third of the cells. What settles schwannoma against fibrous meningioma best?', ['GFAP', 'A second S100 clone', 'CD34', 'SOX10 with SSTR2A'], 3, 'SOX10 was 94.3% sensitive and 100% specific for schwannoma against meningioma, and SSTR2A marks the meningioma. S100 cannot decide, since about a third of meningiomas express it, mostly fibrous ones. CD34 and GFAP overlap too much to help.', ['sstr', 'po']),
  Q('meningioma', 4, 'A 9-year-old girl has an intradural tumor at L2: sheets of round cells with clear, PAS-positive cell bodies and blocks of collagen. SSTR2A is positive. Which finding would you expect?', ['Loss of SMARCE1 protein', 'AKT1 E17K mutation', 'Nuclear STAT6', 'PAX8 in the nuclei'], 0, 'Clear cell meningioma is driven by SMARCE1. Staining was lost in all but 2 of 12 tumors first called clear cell, and those 2 turned out to be NF2-mutant mimics. AKT1 is an adult skull base change that was absent from the childhood series. STAT6 would mean solitary fibrous tumor and PAX8 kidney cancer.', ['smarce', 'kid']),
  Q('meningioma', 5, 'An olfactory groove meningioma in the midline of the anterior skull base is sequenced. Which driver is found almost only at this kind of site?', ['NF2', 'SMARCE1', 'SMO', 'TERT promoter'], 2, 'SMO-mutant tumors clustered in the medial anterior skull base. NF2 loss favors the hemispheres, the lateral and posterior skull base, the cerebellum and the spine. SMARCE1 marks clear cell tumors, and a TERT promoter mutation is a grading marker and not tied to this site.', ['clark']),
  Q('meningioma', 6, 'A dural biopsy is crowded with plasma cells and lymphocytes. Between them lie small nests of pale oval nuclei. What should you do before signing out chronic pachymeningitis?', ['Order SSTR2A and EMA on the nests', 'Order an IgG4 count and stop if it is low', 'Repeat the biopsy in six months', 'Grade the lesion by its Ki-67 share'], 0, 'Lymphoplasmacyte-rich meningioma hides behind inflammation, and SSTR2A or EMA was positive in every meningioma of the test series. An IgG4 count does not exclude a tumor. Waiting delays the answer, and the Ki-67 of inflammatory cells says nothing about a tumor.', ['sstr', 'po']),
  Q('meningioma', 7, 'A 41-year-old woman asks which of her past hormones matters for her new meningioma. In the French case-control study, which one showed no excess risk?', ['Cyproterone acetate', 'Injected medroxyprogesterone', 'Nomegestrol acetate', 'The 52 mg levonorgestrel coil'], 3, 'The 52 mg levonorgestrel coil had an odds ratio of 0.94 (0.86 to 1.04). Cyproterone was 19.2, nomegestrol 4.9 and injected medroxyprogesterone 5.55. The last figure rests on 9 cases and 11 controls, so the interval is wide.', ['prog']),
];
const mC = C('meningioma', [
  ['Arachnoid cap cell', 'The cell of the arachnoid surface that meningioma copies.'],
  ['Psammoma body', 'A round calcium ball with rings, formed in the center of a whorl.'],
  ['Pseudopsammoma body', 'A pink, PAS-positive, CEA-positive globule in a small lumen: secretory meningioma.'],
  ['Nuclear pseudoinclusion', 'Cell body dented into the nucleus, seen as a hole. Common in meningioma.'],
  ['Best single stain for meningioma?', 'SSTR2A: 95.2% sensitive, 92% specific. SSTR2A or EMA was positive in all 127.'],
  ['Gene pair of secretory meningioma', 'TRAF7 plus KLF4 (K409Q).'],
  ['Gene of clear cell meningioma', 'SMARCE1. Its protein disappears on the stain.'],
  ['Genes of the medial skull base', 'TRAF7, KLF4, AKT1; SMO at the front.'],
  ['Where does NF2 loss sit?', 'Hemispheres, lateral and posterior skull base, cerebellum, spine.'],
  ['Which sarcoma copies EMA and SSTR2A?', 'Synovial sarcoma (6 of 7 were SSTR2A positive).'],
]);
const mK: CaseFile[] = [
  K('meningioma', 1, 'A small tumor and a very swollen brain', 'A 52-year-old woman with headache and word-finding trouble. MRI: a 2.5 cm enhancing mass on the left sphenoid wing with edema through most of the hemisphere.', [
    step('The swelling looks out of proportion. What do you expect from the tissue?', [['Dural tail', 'present'], ['Edema', 'nearly the whole hemisphere', 'high'], ['Past cancer', 'none']], [
      ['-Glioblastoma, because edema this large means high grade', 'The mass sits outside the brain on the dura. Edema alone does not make a grade.'],
      ['+A meningioma whose subtype explains the edema', 'Right. Secretory tumors had severe edema in 41% of 44 patients, and the sphenoid wing was a common site.'],
      ['-An abscess that has spread along the dura', 'No ring, no fever, and a broad base on the dura.']]),
    step('H&E: whorls, oval nuclei with holes, and bright pink globules in small lumens. No rings of calcium in them. What are the globules?', [['Mitoses', '0 in 1.6 mm²'], ['Necrosis', 'none']], [
      ['-Psammoma bodies', 'Those are blue-purple, ringed and calcified.'],
      ['-Red cells trapped in small capillaries', 'They vary in size and sit inside tumor cells, not in vessels.'],
      ['+Secretions in tiny lumens', 'Yes: pseudopsammoma bodies.']]),
    step('Which stains prove it?', [], [
      ['+PAS, keratin and SSTR2A', 'PAS lights up the globules, keratin the cells around them, and SSTR2A the whole tumor.'],
      ['-STAT6, CD34 and reticulin', 'Those look for solitary fibrous tumor.'],
      ['-TTF-1 and CK7 alone', 'A keratin-only panel could push you to carcinoma. Add a meningothelial marker.']]),
    step('Keratin is positive round the globules. The resident writes "metastatic adenocarcinoma?". Your answer?', [['SSTR2A', 'diffuse, membranous', 'high'], ['Keratin', 'only round globules'], ['Ki-67', '1%']], [
      ['-Agree, and ask for a CT of the chest before signing', 'The nuclei are bland, whorls are present and SSTR2A is diffuse.'],
      ['+Disagree: limited keratin belongs to this subtype', 'Right. Carcinoma would stain in every cell and show mitoses and nucleoli.'],
      ['-Call it a collision of two tumors', 'One tumor explains everything.']]),
    step('What goes on the report?', [], [
      ['-Secretory meningioma, no grade possible without sequencing', 'Nothing here is borderline, so molecular tests are not needed for the grade.'],
      ['-Atypical meningioma because of the edema', 'Edema is not a grading criterion.'],
      ['+Secretory meningioma, CNS WHO grade 1', 'Add that this subtype is known for edema, which helps the ward plan the first days.']]),
  ], 'Bland meningioma plus pink PAS-positive globules plus a very swollen brain is secretory meningioma. Its keratin is expected.', ['secr', 'clark', 'shib', 'sstr']),
  K('meningioma', 2, 'Clear cells in a child\'s spine', 'A 10-year-old boy with back pain at night and a weak foot. MRI: an enhancing intradural tumor at L3, outside the cord. An aunt had a spinal tumor removed at 24.', [
    step('The smear shows clusters of round cells with pale bodies. Which list is right to start with?', [['Age', '10 years'], ['Site', 'intradural, outside the cord']], [
      ['+Ependymoma, schwannoma, meningioma', 'Yes. Meningioma is rare at this age but must stay on the list, above all with a family history.'],
      ['-Metastatic clear cell kidney cancer', 'Possible by looks, very unlikely at 10.'],
      ['-Sequestered disc material', 'This is an enhancing cellular mass.']]),
    step('H&E: a sheet of round clear cells without whorls, and solid pink blocks of collagen. Next stain?', [['Mitoses', '1 in 1.6 mm²'], ['Necrosis', 'none']], [
      ['-Ki-67 alone, to set the grade first', 'It cannot name the tumor.'],
      ['+PAS, SSTR2A, EMA and GFAP', 'PAS shows glycogen, SSTR2A and EMA point to meningioma, and GFAP speaks against ependymoma if negative.'],
      ['-Congo red', 'The pink blocks are collagen, and amyloid is not the question.']]),
    step('SSTR2A is strong, EMA is patchy, PAS is positive, GFAP is negative. Which extra test names the cause?', [['SSTR2A', 'strong', 'high'], ['PAS', 'positive', 'high'], ['GFAP', 'negative']], [
      ['-Sequencing for TRAF7 and KLF4 hotspots', 'These were absent from the childhood series and belong to secretory tumors.'],
      ['-IDH1 R132H', 'A glioma marker.'],
      ['+SMARCE1 protein by immunostain', 'Right. Loss supports clear cell meningioma and filters out its imitators.']]),
    step('SMARCE1 is lost in the tumor and kept in vessels. What is the grade?', [['SMARCE1', 'lost; vessels keep it', 'low'], ['Mitoses', '1 in 1.6 mm²']], [
      ['-Grade 1, since mitoses are low', 'Clear cell histology sets a floor.'],
      ['+Grade 2 by subtype', 'Yes: clear cell meningioma is at least grade 2 whatever the count.'],
      ['-Grade 3, because he is a child', 'Age does not set the grade.']]),
    step('What does the family need to hear about through the clinical team?', [], [
      ['-Nothing, the tumor is sporadic', 'The aunt makes that unlikely.'],
      ['+Genetic counseling for a germline SMARCE1 variant', 'Right. Familial spinal meningiomas with SMARCE1 loss are of clear cell type.'],
      ['-Testing of both parents for von Hippel-Lindau', 'That is the hemangioblastoma syndrome.']]),
  ], 'A clear cell tumor in a child\'s spine is clear cell meningioma until SMARCE1 says otherwise. It is at least grade 2 and can run in the family.', ['smarce', 'kid', 'eano', 'shib', 'crit']),
];

/* ───────────── meningioma-grade ───────────── */
const gTopic: Topic = {
  id: 'meningioma-grade', name: 'Grading a meningioma', short: 'Grading', pillar: 'outer', hue: 5, icon: 'Gauge',
  oneLiner: 'Count in square millimeters, look for the brain edge, tick five minor features, then let three molecular results overrule you.',
  bigIdeas: [
    'Mitoses are a density, not a number of fields: 2.5 per mm² opens grade 2, and 12.5 per mm² opens grade 3.',
    'Two molecular findings give grade 3 whatever the slide shows: a TERT promoter mutation, or homozygous deletion of CDKN2A/B.',
    'Since 2025, 1p deletion with 22q loss or an NF2 variant gives at least grade 2.',
    'Brain invasion alone no longer fixes the grade. It sends the block for molecular testing first.',
    'Papillary and rhabdoid patterns are graded like any other. They are a reason to test and to look harder.',
    'Chromosome arm 1p splits grade 1 tumors into two diseases: median time without recurrence about 35 years or about 6.',
  ],
  tools: ['mening-grader', 'brain-invasion', 'simpson-recur'],
  facts: [
    F('Words this topic uses', '- HPF: high-power field, the circle seen at 400 times. Its area differs between microscopes\n- Hot spot: the area with the most mitoses\n- Sheeting: loss of whorls and bundles, so growth has no pattern\n- Homozygous deletion: both copies gone. Hemizygous: one copy gone\n- PFS: progression-free survival, the time until the tumor grows back or the patient dies\n- BIOB: brain-invasive, otherwise benign\n- NOS: not otherwise specified, used when tests that decide were not done', ['cim8']),
    F('Count by area', 'The old rule was 4 and 20 mitoses in 10 fields of 0.16 mm². That is 1.6 mm², so 2.5 and 12.5 per mm². Many modern microscopes show 0.23 to 0.24 mm², so about 7 of their fields already make 1.6 mm². Count the full 1.6 mm² in the hot spot. Do not count less and multiply.', ['cim8', 'crit'], { updated: 'Updated 2025' }),
    F('Grade 2: any one of these', '- 2.5 to under 12.5 mitoses per mm² (4 to 19 in 1.6 mm²)\n- Clear-cut brain invasion (but see the 2025 change)\n- Chordoid or clear cell subtype\n- At least 3 of 5: more cells, small cells with little cell body, large nucleoli, sheeting, spontaneous necrosis\n- 1p deletion with 22q loss or an NF2 variant (cIMPACT-NOW 8)\nAbout 80.5% of meningiomas are grade 1, 17.7% grade 2 and 1.7% grade 3.', ['crit', 'cim8', 'share']),
    F('Grade 3: any one of these', '- 12.5 or more mitoses per mm² (20 or more in 1.6 mm²)\n- Frank anaplasia: looks like carcinoma, sarcoma or melanoma\n- TERT promoter mutation\n- Homozygous deletion of CDKN2A or CDKN2B\nThe two molecular changes are rare, in under 5% of meningiomas, but one of them outranks a bland slide.', ['crit', 'who21', 'siev', 'cim8']),
    F('Papillary and rhabdoid: the rule that went away', 'Up to 2016 these patterns meant grade 3. The 2021 classification grades them by the same criteria as the rest. In 44 rhabdoid tumors without other high-grade signs, 73.7% were free of recurrence at 5 years and 86.7% were alive. That survival is worse than expected for low grade, so search for BAP1 loss and follow closely.', ['who21', 'rhab', 'cim8'], { varies: true }),
    F('Brain invasion, seen exactly', 'Tumor cells pass through the leptomeninges into brain. Look for ragged fingers and islands, no pia in between, and gray, gliotic brain caught in the tumor. GFAP shows the trapped brain.\nNot invasion: a smooth pushing front, or tumor sliding down a Virchow-Robin space behind a whole pia. Without brain on the slide the question stays open: say so. Reports of invasion range from 4% to a third of tumors, so strict criteria matter.', ['cim8']),
    F('The 2025 change for invasion', 'A tumor whose only worrying feature is brain invasion gets no grade until molecular data are back.\n- No high-risk marker: grade 1\n- 1p deletion: grade 2\n- TERT or CDKN2A/B: grade 3\n- Not tested: "meningioma, NOS", grade left off\nThis comes from cIMPACT-NOW, an expert group whose advice feeds the next WHO edition. Until then, state which system you used.', ['cim8'], { updated: 'Updated 2025', varies: true }),
    F('Chromosome 1p, in numbers', 'In 1,964 patients, half were free of progression for:\n- Grade 1, 1p whole: 34.5 years\n- Grade 1, 1p lost: 5.8 years\n- Grade 2: 4.5 years\n- 1p lost plus 1q gained: 2.2, 1.9 and 2.3 years in grades 1, 2 and 3\nThe authors propose 1q gain as a grade 3 marker. That is a proposal, not yet a rule.', ['landry'], { updated: 'Updated 2025' }),
    F('When to ask for molecular tests', '- Brain invasion is the only finding\n- Borderline slide, for example 2 of the 5 minor features\n- Grade 1 that grows fast or comes back\n- Grade 2, to confirm it or find grade 3\n- Chordoid, clear cell, rhabdoid or papillary pattern\n- Child, adolescent or young adult\n- The diagnosis itself is in doubt\nCopy-number arrays, methylation arrays and large sequencing panels can all answer the 1p and CDKN2A/B question. See [[copy-number]].', ['cim8'], { updated: 'Updated 2025' }),
    F('Markers that inform but do not grade', '- H3K27me3 lost: about 3%, 10% and 18% of grades 1, 2 and 3. Linked to recurrence, not a criterion\n- Loss of one CDKN2A/B copy: undecided\n- Ki-67: useful to find the hot spot, never a grade by itself\n- Methylation class: 6 classes in 497 tumors sorted risk better than grade did\n- Integrated Grade (mitoses plus copy-number losses): moved 32% of tumors to another grade', ['cim8', 'sahm17', 'driver']),
    F('What surgery leaves behind', 'Simpson grade describes the resection, not the tumor.\n- I: tumor, its dura and diseased bone out\n- II: tumor out, dura coagulated\n- III: tumor out, dura or extradural part left\n- IV: part of the tumor left\n- V: biopsy or decompression only\nIn 1957 recurrence was 8.9%, 15.8%, 29.2% and 46.7% for I, II, III and IV to V. In a modern series of 901, 10-year recurrence was 8.5% after I and 18.8% after II.', ['simp']),
    F('What the grade decides', 'In ROAM/EORTC-1308, 157 adults with a fully removed grade 2 tumor got radiotherapy or observation. The tumor came back in 11 of 78 and 24 of 79. At 5 years 79.9% and 64.3% were free of disease (hazard ratio 0.51). Survival did not differ, and side effects were more common with radiation. In RTOG 0539, 10-year PFS was 85.2%, 72.2% and 42.5% in low, intermediate and high risk groups.', ['roam', 'rtog'], { updated: 'Updated 2026' }),
    F('Children', 'The 2025 advice is built on adults with sporadic tumors and says so. In children perivascular spread is more common and can be mistaken for invasion, and nobody knows yet how invasion affects outcome. Report the features, test for NF2, 1p and SMARCE1, and write that the molecular cut-offs come from adults.', ['cim8', 'kid']),
    F('What the report must say', '- Subtype, and the WHO grade with the rule that set it\n- Mitoses per mm² and the area counted\n- Brain on the slide: invaded, not invaded, or no brain present\n- Each minor feature, and whether the tumor was embolized\n- TERT, CDKN2A/B, 1p, 22q: result or "not tested"\n- Grading system and year\nEmbolization before surgery causes necrosis. Only spontaneous necrosis counts.', ['cim8', 'crit']),
  ],
  traps: [
    'Counting "10 HPF" on a modern microscope: 10 wide fields cover about 2.4 mm² and push a grade 1 tumor over the line.',
    'Counting pyknotic nuclei as mitoses.',
    'Calling perivascular spread invasion.',
    'Counting necrosis after embolization.',
    'Giving grade 3 for papillary or rhabdoid cells alone.',
    'Leaving TERT at "worse prognosis". It is a grade 3 criterion.',
  ],
};
const gQ: Question[] = [
  Q('meningioma-grade', 1, 'A convexity meningioma keeps its whorls. In 1.6 mm² of the hot spot you count 6 mitoses. There is no necrosis, no invasion, and TERT and CDKN2A/B are intact. What is the grade?', ['Grade 1', 'Grade 2', 'Grade 3', 'No grade until methylation is done'], 1, 'Six mitoses in 1.6 mm² is 3.75 per mm², which is over 2.5 and under 12.5. One rule is enough for grade 2. Grade 3 needs 12.5 per mm², anaplasia or a molecular marker, and methylation is not required when a plain criterion is met.', ['crit', 'cim8']),
  Q('meningioma-grade', 2, 'Your microscope has a high-power field of 0.24 mm². How many fields make the area on which the cut-offs of 4 and 20 mitoses are based?', ['About 4', 'About 7', 'Exactly 10', 'About 16'], 1, 'The cut-offs are based on 10 fields of 0.16 mm², or 1.6 mm². Divided by 0.24 that is about 7 fields. Counting 10 such fields covers 2.4 mm² and inflates the count by half.', ['cim8']),
  Q('meningioma-grade', 3, 'A bland transitional meningioma has 1 mitosis in 1.6 mm². Ragged tongues of tumor enter gliotic cortex without pia between. Molecular tests are pending. What should today\'s report say under cIMPACT-NOW update 8?', ['CNS WHO grade 1, final', 'CNS WHO grade 2 because of the invasion', 'CNS WHO grade 3 because of the invasion', 'Brain-invasive meningioma, grade deferred until molecular results'], 3, 'When invasion is the only high-risk feature, the grade waits for molecular data: grade 1 without a high-risk marker, grade 2 with 1p deletion. WHO 2021 alone would give grade 2, which is the tempting answer. Invasion never gave grade 3.', ['cim8']),
  Q('meningioma-grade', 4, 'A meningioma with 2 mitoses in 1.6 mm² and intact whorls recurs after three years. Sequencing finds a TERT promoter mutation. Which grade applies?', ['Grade 1, since the histology decides', 'Grade 2, one step up for recurrence', 'Grade 3', 'The mutation is prognostic only'], 2, 'A TERT promoter mutation is a criterion for CNS WHO grade 3 by itself, like homozygous CDKN2A/B deletion. Recurrence does not move a grade. Calling the mutation "prognostic only" was the older teaching.', ['who21', 'cim8']),
  Q('meningioma-grade', 5, 'A tumor shows 30% rhabdoid cells, 2 mitoses in 1.6 mm², no necrosis, no sheeting and no invasion. INI1 is kept. What is right?', ['Grade by the usual criteria, and check BAP1', 'Grade 3 because rhabdoid cells are present', 'Grade 3 if over half of cells are rhabdoid', 'Rename it atypical teratoid/rhabdoid tumor'], 0, 'Since 2021 rhabdoid meningioma is graded like the others. In 44 such tumors the share of rhabdoid cells did not predict recurrence, so no percentage cut helps. Overall survival was still worse than expected, so BAP1 testing and close follow-up make sense. Kept INI1 argues against AT/RT.', ['who21', 'rhab']),
  Q('meningioma-grade', 6, 'Which copy-number result, added to grade 1 histology, gives at least grade 2 under cIMPACT-NOW update 8?', ['Loss of 22q alone', 'Loss of one copy of CDKN2A', 'Gain of chromosome 5', '1p deletion with 22q loss'], 3, 'A complete or partial 1p deletion with 22q loss and/or an NF2 variant gives at least grade 2. Loss of 22q alone is present in more than half of meningiomas and says little. Loss of one CDKN2A copy is still undecided, since only loss of both copies gives grade 3.', ['cim8']),
  Q('meningioma-grade', 7, 'A 48-year-old man had a grade 2 meningioma removed completely. What did the ROAM/EORTC-1308 trial show for adjuvant radiotherapy?', ['Fewer recurrences, 11 of 78 against 24 of 79, with the same survival', 'Longer survival at five years', 'No effect on recurrence', 'Fewer side effects than observation'], 0, 'Recurrence fell from 24 of 79 to 11 of 78, and 5-year disease-free survival was 79.9% against 64.3%. Survival was no different, and side effects were more common after radiation. That is why the grade on your report matters to the patient.', ['roam']),
];
const gC = C('meningioma-grade', [
  ['Mitotic cut for grade 2', '2.5 per mm² (4 in 1.6 mm²).'],
  ['Mitotic cut for grade 3', '12.5 per mm² (20 in 1.6 mm²).'],
  ['The five minor features', 'More cells, small cells, large nucleoli, sheeting, spontaneous necrosis. Three make grade 2.'],
  ['Two molecular roads to grade 3', 'TERT promoter mutation; homozygous deletion of CDKN2A/B.'],
  ['cIMPACT-NOW 8: new road to grade 2', '1p deletion with 22q loss and/or an NF2 variant.'],
  ['BIOB', 'Brain-invasive, otherwise benign. Hold the grade until molecular data are back.'],
  ['Is perivascular spread brain invasion?', 'No, if the pia round the vessel is whole.'],
  ['H3K27me3 loss by grade', 'About 3%, 10% and 18%. It informs but does not grade.'],
  ['Simpson grade I and II', 'I: tumor, dura and diseased bone out. II: tumor out, dura coagulated.'],
  ['Median PFS in grade 1, with and without 1p loss', '5.8 years with the loss, 34.5 years without it.'],
]);
const gK: CaseFile[] = [
  K('meningioma-grade', 1, 'One finding, and it is the brain edge', 'A 61-year-old man with a first seizure. MRI: a 4 cm parasagittal dural mass. The surgeon reports that it stuck to the cortex.', [
    step('The blocks hold tumor and a rim of gray tissue. What do you look at first for grade?', [['Mitoses', '2 in 1.6 mm²'], ['Minor features', '1 of 5 (nucleoli)']], [
      ['+The border between tumor and gray tissue', 'Right. Adhesion at surgery is a hint to search the edge.'],
      ['-The center of the tumor, for psammoma bodies and whorls', 'They help the diagnosis, not the grade.'],
      ['-The dura, for tumor cells', 'Tumor in dura is expected and is not brain invasion.']]),
    step('At one place tumor slides down around a vessel. A thin pink line separates it from neuropil all the way. Call it?', [], [
      ['-Brain invasion, since tumor lies deep to cortex', 'The pia is whole. This is a Virchow-Robin space.'],
      ['+Perivascular extension, not invasion', 'Yes. Keep looking.'],
      ['-Vascular invasion', 'Tumor is round the vessel, not in its lumen.']]),
    step('In another block ragged tongues lie directly in neuropil. Which stain makes it plain?', [], [
      ['-Reticulin', 'It shows basement membranes, which helps little here.'],
      ['+GFAP', 'It paints the trapped, gliotic brain brown between negative tumor tongues.'],
      ['-CD34', 'Endothelium will not answer this.']]),
    step('GFAP confirms brain between the tongues. What does cIMPACT-NOW 8 ask for?', [['GFAP', 'positive brain between tumor tongues', 'high'], ['Ki-67', '4%']], [
      ['-Grade 2 today, and no further tests on this tumor', 'That was WHO 2021. Invasion as the only finding now waits for molecular data.'],
      ['-Grade 3', 'Invasion never gave grade 3.'],
      ['+1p, 22q, NF2, TERT and CDKN2A/B before a grade', 'Right.']]),
    step('Result: no 1p deletion, 22q lost, TERT and CDKN2A/B intact. Your line?', [['1p', 'intact'], ['22q', 'lost', 'low'], ['TERT promoter', 'wild type'], ['CDKN2A/B', 'intact']], [
      ['+Brain-invasive meningioma, CNS WHO grade 1 by cIMPACT-NOW 8', 'Right. Add "grade 2 by WHO 2021 morphology" so that the team sees both.'],
      ['-Meningioma, NOS', 'NOS is for untested tumors.'],
      ['-Brain-invasive meningioma, CNS WHO grade 2 because 22q is lost', '22q loss alone is found in more than half of all meningiomas.']]),
  ], 'Prove invasion first: no pia, ragged tongues, GFAP-positive brain in between. If it stands alone, molecular results give the grade.', ['cim8', 'who21']),
  K('meningioma-grade', 2, 'A bland slide in a 16-year-old', 'A 16-year-old girl with bilateral hearing loss and a 3 cm convexity tumor. Her scan also shows masses on both vestibular nerves.', [
    step('What does the combination suggest before any slide?', [], [
      ['-Metastatic disease from a hidden primary', 'Bilateral vestibular masses with a meningioma have a better explanation.'],
      ['+NF2-related schwannomatosis', 'Right. Meningioma in a teenager is itself a reason to think of it.'],
      ['-Von Hippel-Lindau disease', 'That brings hemangioblastomas.']]),
    step('H&E: a transitional meningioma with crowding and nucleoli. Count the grade features.', [['Mitoses', '3 in 1.6 mm² (1.9 per mm²)'], ['Minor features', '2 of 5'], ['Invasion', 'none, brain present']], [
      ['-Grade 2, because several features add up', 'No single rule is met: mitoses are under 2.5 per mm² and only 2 of 5 features are present.'],
      ['+Borderline: grade 1 by histology, ask for molecular tests', 'Yes. She is young and just under two lines. Both are reasons to test.'],
      ['-Grade 3', 'Nothing points there.']]),
    step('The array shows loss of 22q and part of 1p. TERT and CDKN2A/B are normal. What follows?', [['1p', 'segmental loss', 'low'], ['22q', 'lost', 'low'], ['CDKN2A/B', 'intact']], [
      ['-Grade stays 1, since 1p loss is a research finding', 'In adults it is now a criterion when paired with 22q or NF2.'],
      ['-Grade 3, because there are two losses', 'Grade 3 needs TERT, both copies of CDKN2A/B, 12.5 mitoses per mm² or anaplasia.'],
      ['+The adult rule gives at least grade 2', 'Right, with a caveat.']]),
    step('Which caveat belongs in the comment?', [], [
      ['+The rule was built on sporadic tumors in adults', 'Right. Her tumor is syndromic and she is 16, so state the limits and the facts.'],
      ['-Copy-number arrays do not work in tissue from children', 'They do.'],
      ['-Grades do not exist under 18', 'They do. Evidence for the molecular cut-offs is what is missing.']]),
  ], 'In a young person test early, apply the adult rule in the open, and say where its evidence stops.', ['cim8', 'kid', 'eano', 'crit']),
];

/* ───────────── dura-others ───────────── */
const oTopic: Topic = {
  id: 'dura-others', name: 'Other tumors of the coverings and skull base', short: 'Dura, others', pillar: 'outer', hue: 40, icon: 'Shield',
  oneLiner: 'Seven tumors that pass for meningioma or for each other, and the one stain that gives each of them away.',
  bigIdeas: [
    'A mass on the dura is not always a meningioma. STAT6, inhibin, PAX8, brachyury and melanocytic markers each open one door.',
    'Hemangiopericytoma is a retired name. It is solitary fibrous tumor, and it can return in bone, lung or liver after many years.',
    'Hemangioblastoma and metastatic clear cell kidney cancer can share a slide and a patient, because both belong to von Hippel-Lindau disease. Use a panel.',
    'At the clivus: brachyury means chordoma; S100 without keratin or brachyury means cartilage.',
    'In a child with a clival tumor, stain INI1. Loss marks poorly differentiated chordoma.',
  ],
  tools: ['dural-lineup', 'staghorn', 'foam-or-met', 'sft-grader'],
  facts: [
    F('Words this topic uses', '- Staghorn vessel: a thin-walled, gaping, branching vessel\n- NAB2::STAT6: the fusion that drives solitary fibrous tumor and sends STAT6 into the nucleus\n- Stromal cell: the fat-filled tumor cell of hemangioblastoma\n- Physaliferous cell: "bubble-bearing", a chordoma cell with many vacuoles\n- Notochord: the embryonic rod whose remnants sit in the clivus, vertebrae and sacrum\n- Clivus: the sloping bone in front of the brain stem\n- VHL: von Hippel-Lindau disease, a germline loss of the VHL gene', ['who21', 'hb', 'sftpo']),
    F('Solitary fibrous tumor: the look', 'Dural and easily taken for a meningioma at surgery. Oval cells lie without a pattern, with ropes of collagen and staghorn vessels between. Nuclear STAT6 was found in 132 of 133 meningeal tumors, and it separated them from meningioma with 100% sensitivity and specificity in another series. CD34 is usually positive but can fade in high grades. A dedifferentiated area may lose STAT6, so stain the better-preserved part.', ['frit', 'sstr', 'sftpo']),
    F('Solitary fibrous tumor: the grade', '- Grade 1: fewer than 5 mitoses in 10 HPF\n- Grade 2: 5 or more, no necrosis\n- Grade 3: 5 or more, with necrosis\nNecrosis without mitoses stays grade 1. State your field area: the cohort that built this scheme used 2.2 mm² for 10 fields, so its cut was about 2.3 per mm².', ['sftwho', 'macag', 'who21']),
    F('Solitary fibrous tumor: what it does', 'In 132 patients the tumor came back in 52 (39.4%), after a median of 36 months. Spread outside the skull was recorded in 16 of the 71 with that information (22.5%). In another 133 patients, 51.1% of those with necrosis were recurrence-free at 5 years and none at 10. Follow-up is lifelong and looks beyond the head. This behavior is why you must not call it meningioma.', ['macag', 'frit']),
    F('Hemangioblastoma: gross and microscope', 'Typically a cerebellar cyst with a red nodule in its wall. It makes up about 11% of primary posterior fossa tumors. Two parts: a dense capillary net, and stromal cells with bubbly fat-filled bodies. Large dark nuclei are common and do not raise the grade. The reticular form is mostly vessels; the cellular form has nests of stromal cells. About 15% contain blood-forming cells.', ['hb']),
    F('Hemangioblastoma: genes and ages', 'About 30% come with VHL disease, at a mean age of 29 years. The sporadic 70% come at a mean of 47. Up to 78% of sporadic tumors have also lost VHL in the tumor itself. Of people with VHL disease, 60% to 80% develop a CNS hemangioblastoma. One tumor, above all in a teenager or young adult, is a reason for genetic counseling. See [[tumor-syndromes]].', ['hb']),
    F('Hemangioblastoma or kidney cancer?', '- Inhibin: 23 of 23 hemangioblastomas, diffuse and strong\n- PAX8: 9 of 23 hemangioblastomas, weak in 8. An earlier series found 7 of 11\n- CD10 and RCC marker: 0 of 23\n- Keratin and EMA: positive in kidney cancer\nPAX8 alone can mislead you into metastasis. Use inhibin, keratin, PAX8 and CD10 together. A kidney tumor can even seed into a hemangioblastoma in VHL, so sample different areas.', ['hbpax', 'hb'], { updated: 'Updated 2025' }),
    F('The drug that VHL opens', 'Belzutifan blocks HIF-2 alpha, the switch left on when VHL is lost. The FDA approved it on August 13, 2021 for adults with VHL disease who need treatment for CNS hemangioblastoma and not immediate surgery: 63% of 24 patients responded. After a median of 38 months, 22 of 50 (44%) had responded counting cysts, and 19 of 25 (76%) counting solid parts only. It is an adult label tied to the syndrome, so the report should mention VHL.', ['fda', 'belz']),
    F('Chordoma', 'A tumor of notochord remnants in the clivus, spine and sacrum. Lobes of mucin, cords of pink cells and physaliferous cells. Brachyury in the nucleus and keratin in the cell body prove it. Brachyury was positive in 11 of 13 intracranial chordomas in one series: harsh decalcification can destroy it. Chordoid meningioma and chordoid glioma copy the cords but lack brachyury.', ['chrev', 'idhc', 'shib']),
    F('Chondrosarcoma of the skull base', 'Usually off the midline, blue-gray cartilage with small cells in holes. S100 was positive in 96%; keratin and brachyury are negative. IDH1 mutation was found in 34 of 64 (53%) and no IDH2 mutation. The common variant is R132C (60%), and R132H was only 3%. The R132H antibody used for gliomas therefore misses almost all: sequence instead.', ['idhc', 'chrev']),
    F('Children: poorly differentiated chordoma', 'Only 5% of chordomas arise before age 20, and in children the skull base is the main site (72.5% of 40). In 19 patients with the poorly differentiated type the median age was 11 years (1 to 29) and 10 tumors sat at the skull base. Every tested tumor lost SMARCB1 (INI1), 17 of 17, and kept brachyury and keratin, 18 of 18. Survival was shorter than in conventional chordoma. INI1 loss alone would suggest [[atrt]]: brachyury separates them.', ['pdch', 'pdq']),
    F('Melanocytic tumors of the leptomeninges', 'Melanocytes live in the leptomeninges, most at the base.\n- Melanocytoma: under 0.5 mitoses per mm², no brain invasion\n- Intermediate: 0.5 to 1.5 per mm², or CNS invasion\n- Melanoma: over 1.5 per mm², atypia, often necrosis\nGNAQ, GNA11, PLCB4 or CYSLTR2 drives the circumscribed ones. NRAS, sometimes BRAF, drives the diffuse ones, which in children go with giant congenital nevi. Rule out a metastasis from skin or eye first.', ['mela', 'who21']),
    F('Three more on the dura', '- Metastasis: breast, prostate and lung can sit on the dura with a tail like a meningioma. Keratin, organ markers and clear cell borders show it. See [[metastasis]]\n- Rosai-Dorfman disease: large S100-positive macrophages with whole lymphocytes inside. See [[histiocytosis]]\n- Calcifying pseudoneoplasm (CAPNON): a chalky, granular, calcified core with a rim of spindle and giant cells. Not a neoplasm. None of 5 fully removed lesions recurred in a 10-patient series', ['cap', 'sstr']),
    F('What the report must say', '- Name by WHO 2021, never "hemangiopericytoma" alone\n- The stain that proves it: STAT6, inhibin, brachyury, INI1 status\n- For solitary fibrous tumor: mitoses, field area, necrosis, grade\n- For hemangioblastoma: "consider VHL testing"\n- For chordoma: conventional, poorly differentiated or dedifferentiated\n- For a melanocytic tumor: mitoses per mm², invasion, and that a metastasis must be excluded', ['who21', 'hb', 'pdch', 'mela']),
  ],
  traps: [
    'Diagnosing solitary fibrous tumor from staghorn vessels alone. Meningioma can have them.',
    'Trusting PAX8 by itself: up to 7 of 11 hemangioblastomas were positive.',
    'Raising the grade of a hemangioblastoma for its large dark nuclei.',
    'Using the IDH1 R132H antibody to exclude an IDH-mutant chondrosarcoma.',
    'Calling every INI1-negative tumor of a young child AT/RT. Add brachyury at the clivus.',
    'Ending follow-up of solitary fibrous tumor at five years.',
  ],
};
const oQ: Question[] = [
  Q('dura-others', 1, 'A 44-year-old man has a dural mass. It shows oval cells without a pattern, ropes of collagen and gaping branching vessels. EMA and SSTR2A are negative and CD34 is positive. Which stain proves the diagnosis?', ['Nuclear STAT6', 'Nuclear SOX10', 'Cytoplasmic inhibin', 'Nuclear PAX8'], 0, 'The NAB2::STAT6 fusion carries STAT6 into the nucleus: 132 of 133 meningeal solitary fibrous tumors were positive. SOX10 marks Schwann cells and melanocytes, inhibin hemangioblastoma, and PAX8 kidney cancer. CD34 supports but does not prove it.', ['frit', 'sstr']),
  Q('dura-others', 2, 'A meningeal solitary fibrous tumor has 2 mitoses in 10 high-power fields and one focus of necrosis. Which CNS WHO grade fits?', ['Grade 2, since necrosis adds one step', 'Grade 1', 'Grade 3, since necrosis is present', 'Solitary fibrous tumor is not graded'], 1, 'Mitoses lead: under 5 in 10 fields is grade 1 with or without necrosis. Necrosis only separates grade 3 from grade 2 once there are 5 or more. Still describe the necrosis, because it went with worse outcome in cohorts.', ['sftwho', 'macag', 'frit']),
  Q('dura-others', 3, 'A 33-year-old woman with one kidney removed for cancer has a cystic cerebellar tumor. Clear cells lie in a capillary net. PAX8 is weakly positive in a few nuclei. Inhibin is strong and diffuse. Keratin and CD10 are negative. What is it?', ['Metastatic clear cell carcinoma', 'Clear cell meningioma', 'Hemangioblastoma', 'Clear cell ependymoma'], 2, 'Strong inhibin with no keratin and no CD10 is hemangioblastoma. Weak focal PAX8 was found in 9 of 23 of these tumors, so it does not prove metastasis. Kidney cancer and hemangioblastoma in one young patient point to VHL disease. Clear cell meningioma would be SSTR2A or EMA positive.', ['hbpax', 'hb']),
  Q('dura-others', 4, 'A 7-year-old boy has a destructive clival tumor: sheets of epithelioid cells with nucleoli, mitoses, and no bubbly cells. INI1 is lost. Keratin is positive. Which stain separates the two main candidates?', ['GFAP', 'S100', 'Desmin', 'Brachyury'], 3, 'Poorly differentiated chordoma and AT/RT both lose INI1, and both can express keratin. Brachyury was positive in all 18 poorly differentiated chordomas tested. S100, GFAP and desmin overlap and cannot decide.', ['pdch', 'pdq']),
  Q('dura-others', 5, 'A petroclival tumor of blue-gray matrix holds small cells in lacunae. S100 is positive, brachyury and keratin are negative. The IDH1 R132H immunostain is negative. What is the best reading?', ['Chondrosarcoma is excluded', 'Chondrosarcoma; the antibody misses most of its IDH1 variants', 'Chordoma with failed stains', 'Chordoid meningioma'], 1, 'Cartilage matrix, S100 and no brachyury is chondrosarcoma. IDH1 was mutant in 53% of 64 cases, but R132C made up 60% of the variants and R132H only 3%, so the glioma antibody is the wrong test. Chordoma would be keratin positive.', ['idhc', 'chrev']),
  Q('dura-others', 6, 'A pigmented tumor in the foramen magnum shows tight nests of bland cells, HMB45 and Melan-A positive, 0.2 mitoses per mm², and no cord invasion. Which mutation would you expect?', ['BRAF V600E', 'TERT promoter', 'GNAQ or GNA11', 'NAB2::STAT6 fusion'], 2, 'This is a meningeal melanocytoma: under 0.5 mitoses per mm² and no invasion. GNAQ or GNA11 mutations are found in about 60% to 70% of circumscribed meningeal melanocytic tumors. BRAF and TERT promoter mutations suggest a metastasis of skin melanoma instead.', ['mela']),
  Q('dura-others', 7, 'A hemangioblastoma in a 29-year-old man contains scattered huge, dark nuclei. Ki-67 is 1% and mitoses are absent. What belongs in the report?', ['Atypical hemangioblastoma, grade 2', 'Advice to consider testing for VHL', 'Suspicion of transformation to sarcoma', 'Advice to start radiotherapy'], 1, 'Large dark nuclei are common in stromal cells and carry no grade. About 30% of patients have VHL disease, with a mean age of 29 years, so the useful line is the advice on genetic testing. Nothing supports sarcoma or a higher grade.', ['hb']),
];
const oC = C('dura-others', [
  ['Stain that proves solitary fibrous tumor', 'STAT6 in the nucleus (132 of 133).'],
  ['New name of meningeal hemangiopericytoma', 'Solitary fibrous tumor, CNS WHO grades 1 to 3.'],
  ['Solitary fibrous tumor grades', '1: under 5 mitoses per 10 HPF. 2: 5 or more. 3: 5 or more plus necrosis.'],
  ['Stromal cell', 'The fat-filled, inhibin-positive tumor cell of hemangioblastoma.'],
  ['Share of hemangioblastoma with VHL disease', 'About 30%, mean age 29 years.'],
  ['PAX8 in hemangioblastoma', 'Positive in 9 of 23, mostly weak. Never use it alone.'],
  ['Physaliferous cell', 'Chordoma cell full of bubbles.'],
  ['Stain that proves chordoma', 'Brachyury in the nucleus, with keratin.'],
  ['Poorly differentiated chordoma', 'Child or young adult, INI1 lost, brachyury kept.'],
  ['IDH1 in intracranial chondrosarcoma', 'Mutant in about half, mostly R132C. The R132H antibody misses it.'],
]);
const oK: CaseFile[] = [
  K('dura-others', 1, 'The meningioma that was not', 'A 47-year-old man had a "meningioma" of the tentorium removed elsewhere six years ago. Now he has rib pain and a lytic rib lesion. Both blocks arrive on your desk.', [
    step('The old slide: crowded oval cells, little pattern, gaping branching vessels. What do you order?', [['Old EMA', 'negative', 'low'], ['Old S100', 'negative'], ['SSTR2A', 'never done']], [
      ['-Repeat EMA with another antibody', 'A second EMA will not explain a negative first one.'],
      ['+STAT6 and SSTR2A', 'Yes. One proves solitary fibrous tumor, the other meningioma.'],
      ['-PSA', 'Sensible for the rib alone, but the old slide already speaks.']]),
    step('STAT6 is strong in every tumor nucleus. SSTR2A is negative. Diagnosis of the old tumor?', [['STAT6', 'nuclear, diffuse', 'high'], ['SSTR2A', 'negative', 'low'], ['CD34', 'patchy']], [
      ['-Meningioma with an aberrant STAT6 stain', 'STAT6 was fully specific against meningioma in the test series.'],
      ['+Solitary fibrous tumor', 'Right. The old request called it hemangiopericytoma in the differential: same tumor.'],
      ['-Synovial sarcoma', 'That would be EMA positive.']]),
    step('You count 9 mitoses in 10 fields and see two foci of necrosis. Grade?', [['Mitoses', '9 in 10 HPF', 'high'], ['Necrosis', 'present', 'high']], [
      ['-Grade 2', 'Grade 2 is 5 or more without necrosis.'],
      ['-Grade 1', 'Mitoses are over the cut of 5.'],
      ['+Grade 3', 'Yes: 5 or more plus necrosis.']]),
    step('The rib biopsy shows the same cells. What confirms it is the same disease?', [], [
      ['+STAT6 on the rib', 'Right. Spread outside the skull was recorded in 16 of 71 patients.'],
      ['-TTF-1', 'The cells match the old tumor. Prove that first.'],
      ['-Nothing can, after six years in between', 'Late spread is typical for this tumor.']]),
    step('What should the amended report add for the clinic?', [], [
      ['-Follow-up may stop after five clean years', 'The opposite is true.'],
      ['-Drugs that contain progesterone must be stopped at once', 'That concerns meningioma.'],
      ['+Lifelong follow-up that includes bone, lung and liver', 'Right.']]),
  ], 'An EMA-negative "meningioma" with branching vessels needs STAT6. The answer changes the grade rules, the follow-up and the search for spread.', ['frit', 'macag', 'sstr', 'sftwho', 'sftpo']),
  K('dura-others', 2, 'A clival tumor at age 6', 'A 6-year-old girl with double vision and a hoarse voice. MRI: a 4 cm tumor destroys the clivus and presses on the brain stem.', [
    step('What should stand on the list for a destructive clival tumor at this age?', [['Age', '6 years'], ['Bone', 'destroyed']], [
      ['-Meningioma first, then metastatic disease', 'Rare at 6, and it seldom destroys the clivus.'],
      ['+Chordoma, AT/RT, rhabdomyosarcoma', 'Right. All three can be made of plump cells.'],
      ['-Pituitary adenoma first', 'The sella is intact.']]),
    step('H&E: sheets of epithelioid cells with pink bodies and nucleoli, mitoses, a dead area. No bubbles and little mucin. Which stains?', [['Mitoses', 'many', 'high'], ['Mucin', 'scant']], [
      ['+INI1, brachyury, keratin, desmin, GFAP', 'Yes: this set separates all three.'],
      ['-Brachyury only if you see bubbly cells', 'The poorly differentiated type has none. Waiting for bubbles misses it.'],
      ['-STAT6 and SSTR2A', 'They cover the wrong tumors.']]),
    step('INI1 is lost in the tumor and kept in vessels. Keratin is positive, desmin and GFAP are negative. A colleague says AT/RT. What decides?', [['INI1', 'lost; vessels keep it', 'low'], ['Keratin', 'positive'], ['Brachyury', 'pending']], [
      ['-Nothing more: INI1 loss is enough for AT/RT', 'Several tumors lose it.'],
      ['-Ki-67 over 30%', 'Both are fast.'],
      ['+The brachyury stain', 'Right: positive in all 18 poorly differentiated chordomas tested.']]),
    step('Brachyury is strong in every nucleus. What do you write?', [['Brachyury', 'nuclear, diffuse', 'high']], [
      ['-Conventional chordoma', 'No physaliferous cells, and INI1 is lost.'],
      ['+Poorly differentiated chordoma, SMARCB1-deficient', 'Right. It is a separate type with shorter survival.'],
      ['-Chordoma with a component of atypical teratoid/rhabdoid tumor', 'One tumor explains it all.']]),
    step('What does the SMARCB1 line offer her team?', [], [
      ['+A faster course to expect, and a door to trials for SMARCB1-deficient tumors', 'Right. Such trials exist for relapsed or refractory disease.'],
      ['-Proof that the tumor is inherited', 'Loss in the tumor does not prove a germline variant.'],
      ['-A reason to avoid surgery', 'It does not say that.']]),
  ], 'INI1 loss at the clivus of a child is not automatically AT/RT. Brachyury finds the poorly differentiated chordoma.', ['pdch', 'pdq', 'chrev']),
];

const notConfirmed: string[] = [
  'The WHO 2021 CNS book is closed. Its meningioma and solitary fibrous tumor criteria were read through the open WHO summary, cIMPACT-NOW update 8 and open reviews that print them.',
  'One open review (PMC10477988) still lists papillary and rhabdoid meningioma under grade 3. The WHO summary speaks of that rule as historical, and this site follows the WHO summary.',
  'A cut of 2.5 mitoses per mm² for solitary fibrous tumor was not found in an open text. The site teaches 5 per 10 fields and the field area of the cohort that built the scheme.',
  'The ROAM/EORTC-1308 figures come from two news reports that agree on the numbers of recurrences; the Lancet paper itself was not opened.',
  'The Depo-Provera label change of December 2025 was read in a news summary, not in the label.',
  'Simpson\'s 1957 recurrence figures were read in a 2024 review (8.9, 15.8, 29.2 and 46.7%). Other texts print 9, 19, 29 and 44%.',
  'Figures on SSTR2A, 1p loss, integrated grade, methylation classes, RTOG 0539, rhabdoid meningioma, SMARCE1 and CAPNON were read in abstracts only.',
  'How the rarer meningioma patterns, melanocytoma, Rosai-Dorfman disease and CAPNON look under the microscope is standard teaching; the generated slides were drawn from it and not measured from real slides.',
  'That breast, prostate and lung cancer are the usual dural metastases, and that kidney cancer can seed into a hemangioblastoma, is standard teaching that was not checked at a primary source.',
];

export const DOMAIN: Domain = {
  sources,
  topics: [mTopic, gTopic, oTopic],
  questions: [...mQ, ...gQ, ...oQ],
  flashcards: [...mC, ...gC, ...oC],
  cases: [...mK, ...gK, ...oK],
  notConfirmed,
};
