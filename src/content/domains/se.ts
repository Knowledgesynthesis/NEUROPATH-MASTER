import type { CaseFile, CaseStep, Domain, Fact, Flashcard, Question, Source, Topic } from '../types';

// Pituitary tumors, craniopharyngioma and everything else that grows in or above the sella.
const S = (id: string, label: string, year: number, url: string, note?: string): Source => ({ id: `se-${id}`, label, year, url, ...(note ? { note } : {}) });
const F = (title: string, body: string, src: string[], extra: Pick<Fact, 'varies' | 'updated'> = {}): Fact => ({ title, body, src: src.map((s) => `se-${s}`), ...extra });
const Q = (topic: string, n: number, stem: string, choices: string[], answer: number, why: string, src: string[]): Question => ({ id: `${topic}-${n}`, topic, stem, choices, answer, why, src: src.map((s) => `se-${s}`) });
const C = (topic: string, cards: [string, string][]): Flashcard[] => cards.map(([front, back], i) => ({ id: `fc-${topic}-${i + 1}`, topic, front, back }));
type D = [string, string, ('high' | 'low')?];
/** A case step. The first letter of a choice marks it: "+" correct, "-" not. */
const step = (prompt: string, rows: D[], choices: [string, string][]): CaseStep => ({
  prompt, ...(rows.length ? { data: rows.map(([label, value, flag]) => ({ label, value, ...(flag ? { flag } : {}) })) } : {}),
  choices: choices.map(([t, feedback]) => ({ text: t.slice(1), feedback, ...(t[0] === '+' ? { correct: true } : {}) })),
});
const K = (topic: string, n: number, title: string, setting: string, steps: CaseStep[], takeaway: string, src: string[]): CaseFile => ({ id: `case-${topic}-${n}`, topic, title, setting, steps, takeaway, src: src.map((s) => `se-${s}`) });

const sources: Source[] = [
  S('who22', 'Asa SL, Mete O, Perry A, Osamura RY. Overview of the 2022 WHO classification of pituitary tumors. Endocr Pathol 2022', 2022, 'https://link.springer.com/article/10.1007/s12022-022-09703-7', 'open overview by the chapter authors; the WHO book itself is closed'),
  S('carc', 'Asa SL and others. Pituitary carcinoma: reclassification and implications in the NET schema. Endocr Oncol 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10259303'),
  S('debate', 'Melmed S and others. A broader outlook is required to stage and classify pituitary neoplasms for patient care. Brain Pathol 2025', 2025, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11669410'),
  S('crooke', 'Zhu D and others. Prevalence and clinical characteristics of Crooke cell adenomas in 101 patients with T-PIT-positive pituitary adenomas: case series and literature review. Front Endocrinol 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9437488'),
  S('gh', 'Kiseljak-Vassiliades K and others. Growth hormone tumor histological subtypes predict response to surgical and medical therapy. Endocrine 2015', 2015, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4331291'),
  S('nf', 'Woo CS and others. Non-functioning pituitary neuroendocrine tumours using the WHO 2022 classification. Front Endocrinol 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11096571'),
  S('ese', 'Raverot G and others. Revised European Society of Endocrinology guideline for aggressive pituitary tumours and pituitary carcinomas. Eur J Endocrinol 2025', 2025, 'https://discovery.ucl.ac.uk/10209830/1/lvaf100.pdf'),
  S('tier', 'Trouillas J and others. A new prognostic clinicopathological classification of pituitary adenomas: 410 patients with 8 years of follow-up. Acta Neuropathol 2013', 2013, 'https://pubmed.ncbi.nlm.nih.gov/23400299/', 'abstract only'),
  S('prolif', 'Ilie MD and others. Folliculostellate cells in pituitary neuroendocrine tumours (prints the definition of a proliferative tumor). Acta Neuropathol Commun 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8827287'),
  S('pan', 'Chiloiro S and others. The PANOMEN-3 classification predicts pituitary adenoma prognosis: single center cohort. Pituitary 2025', 2025, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12414850', 'restates the 2024 PANOMEN-3 scheme; the original is closed'),
  S('kids', 'Korbonits M and others. Consensus guideline for the diagnosis and management of pituitary adenomas in childhood and adolescence. 2024', 2024, 'https://cclg.org.uk/sites/default/files/2025-03/pituitary-adenoma-guideline-final-1.pdf'),
  S('apo', 'Seaman SC and others. Visual and hormone outcomes in pituitary apoplexy: 15-year review and pooled analysis. J Neurol Surg B Skull Base 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9100448'),
  S('bras', 'Brastianos PK and others. Exome sequencing identifies BRAF mutations in papillary craniopharyngiomas. Nat Genet 2014', 2014, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3982316'),
  S('mul', 'M\u00fcller HL and others. Craniopharyngioma. Nat Rev Dis Primers 2019', 2019, 'https://discovery.ucl.ac.uk/10088561/1/Muller%20et%20al%202019.pdf'),
  S('lub', 'Lubuulwa J, Lei T. Pathological and topographical classification of craniopharyngiomas: a literature review. J Neurol Surg Rep 2016', 2016, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4993606', 'review'),
  S('nejm', 'Brastianos PK and others. BRAF-MEK inhibition in newly diagnosed papillary craniopharyngiomas. N Engl J Med 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10464854'),
  S('fda', 'FDA grants accelerated approval to dabrafenib in combination with trametinib for unresectable or metastatic solid tumors with BRAF V600E mutation, June 22, 2022', 2022, 'https://www.fda.gov/drugs/resources-information-approved-drugs/fda-grants-accelerated-approval-dabrafenib-combination-trametinib-unresectable-or-metastatic-solid'),
  S('mek', 'Binimetinib in pediatric adamantinomatous craniopharyngioma. ClinicalTrials.gov NCT05286788', 2026, 'https://clinicaltrials.gov/study/NCT05286788', 'registry record'),
  S('coy', 'Coy S and others. Distinct patterns of primary and motile cilia in Rathke cleft cysts and craniopharyngioma subtypes. Mod Pathol 2016', 2016, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5442446'),
  S('cap', 'College of American Pathologists. Pathology case library, 2018 NPA-02: papillary craniopharyngioma', 2018, 'https://www.cap.org/pathology-case-library/2018-npa-02/'),
  S('rcc', 'Candy NG and others. The role of BRAF testing of Rathke cleft cysts to identify missed papillary craniopharyngioma. Pituitary 2025', 2025, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11790742'),
  S('ve1', 'Mattheisen H and others. Transformation versus ascertainment bias of a suprasellar lesion: BRAF V600E papillary craniopharyngioma versus Rathke cleft cyst. J Neurol Surg Rep 2025', 2025, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12695434', 'systematic review of five reports'),
  S('ttf', 'Kleinschmidt-DeMasters BK, Lopes MBS. Update on hypophysitis and TTF-1 expressing sellar region masses. Brain Pathol 2013', 2013, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8029353', 'review'),
  S('ici', 'Di Dalmazi G and others. Hypophysitis induced by immune checkpoint inhibitors: a 10-year assessment. Expert Rev Endocrinol Metab 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9278034', 'review'),
  S('igg', 'Zou D and others. IgG4-associated hypophysitis: case and literature review (prints the diagnostic criteria). Front Neurol 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10666160', 'restates the criteria'),
  S('sco', 'Giantini Larsen AM and others. Spindle cell oncocytoma of the pituitary gland. J Neurosurg 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6486883'),
  S('post', 'Iglesias P. Posterior pituitary tumors: an updated review. J Clin Med 2025', 2025, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12250221', 'review; restates the 2025 WHO book'),
  S('meth', 'Schmid S and others. Genetic and epigenetic characterization of posterior pituitary tumors. Acta Neuropathol 2021', 2021, 'https://link.springer.com/article/10.1007/s00401-021-02377-1'),
  S('blast', 'de Kock L and others. Pituitary blastoma: a pathognomonic feature of germ-line DICER1 mutations. Acta Neuropathol 2014', 2014, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4129448'),
  S('met', 'Haberbosch L and others. Metastases to the pituitary gland: insights from the German pituitary tumor registry. Pituitary 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10665242'),
  S('xan', 'Kleinschmidt-DeMasters BK and others. Review of xanthomatous lesions of the sella. Brain Pathol 2017', 2017, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8029400'),
  S('stalk', 'Cerbone M and others. Children and young people with idiopathic pituitary stalk thickening, central diabetes insipidus, or both: national consensus guideline. Short version', 2021, 'https://cclg.org.uk/sites/default/files/2025-03/tps-cdi-guideline-short-version-final.pdf'),
];

/* ───────────── pituitary tumors ───────────── */
const pTopic: Topic = {
  id: 'pitnet', name: 'Pituitary tumors', short: 'Pituitary', pillar: 'outer', hue: 46, icon: 'Target',
  oneLiner: 'Prove the nests are gone, then let three nuclear proteins name the cell of origin.',
  bigIdeas: [
    'Two questions, in this order: is it a tumor (reticulin), and from which cell line (PIT1, TPIT, SF1)?',
    'Hormone stains come second. A tumor can belong to a line and make little or no hormone.',
    'Keratin (CAM5.2) is a shape test: a dot means sparsely granulated growth hormone tumor, a thick ring means Crooke cell.',
    'There is no WHO grade by Ki-67 here. The subtype, the invasion and the growth over time carry the risk.',
    'In a child, always think of an inherited cause and offer genetic testing.',
  ],
  tools: ['reticulin-break', 'lineage-tree', 'granule-read', 'aggressive-flag'],
  facts: [
    F('Words this topic uses', '- PitNET: pituitary neuroendocrine tumor, the WHO 2022 name for a tumor of the front lobe, long called pituitary adenoma\n- Acinus: the normal nest of mixed cells in a ring of reticulin\n- Lineage factor: a nuclear protein that sets the cell line (PIT1, TPIT, SF1)\n- Functioning: the hormone causes a syndrome. Silent: the cell type is there, the syndrome is not\n- Micro: under 1 cm. Macro: 1 cm or more. Giant: over 4 cm\n- Somatotroph makes growth hormone (GH), lactotroph prolactin (PRL), corticotroph ACTH, thyrotroph TSH, gonadotroph FSH and LH', ['who22', 'kids']),
    F('Adenoma or PitNET?', 'The WHO endocrine classification of 2022 uses PitNET and drops "carcinoma": a tumor that has spread is a metastatic PitNET. Members of the Pituitary Society object, because most of these tumors never threaten life. Until this settles, write both names: "PitNET (pituitary adenoma)". The cell type matters more than the label.', ['who22', 'debate'], { varies: true, updated: 'Since 2022' }),
    F('Three lines, one table', '- PIT1: somatotroph, lactotroph, mammosomatotroph, thyrotroph (PIT1 plus GATA3), mature plurihormonal, immature PIT1 tumor, acidophil stem cell tumor\n- TPIT: corticotroph (densely or sparsely granulated) and Crooke cell tumor\n- SF1 (usually with GATA3): gonadotroph\n- None: null cell tumor\nEstrogen receptor alpha helps with lactotroph and gonadotroph tumors.', ['who22', 'carc']),
    F('Gross and smear', 'Soft, tan to red tissue that the surgeon can suck out; normal gland is firmer and yellow. A touch or smear sheds many loose round cells of one kind, while normal gland leaves few cells, mixed. See [[smear-frozen]].', ['who22']),
    F('Microscope', 'Sheets, ribbons or cells hanging on thin vessels. Nuclei are round and alike with "salt and pepper" chromatin. The mix of pink, purple and pale cells of the normal nest is gone. Gonadotroph tumors line up on vessels like a papilla. Thyrotroph tumors have spindle cells in fibrous tissue.', ['who22']),
    F('Reticulin: the first stain', '- Normal: a closed black ring round every small nest\n- Hyperplasia: nests too large, rings stretched but whole\n- Tumor: rings broken or gone\nHyperplasia has a cause to look for: ectopic GHRH or CRH from a tumor elsewhere, or a failing target gland. Read the stain in the middle of the lesion, not at the crushed edge.', ['who22']),
    F('Growth hormone tumors: dots or a band', 'Densely granulated: pink granular cells, strong GH, keratin as a soft band round the nucleus. Sparsely granulated: pale cells, dented nuclei, weak GH, and a keratin ball beside the nucleus called a fibrous body. The usual cut is fibrous bodies in more than 70% of cells. In one cohort, IGF-1 was normal after surgery in 4 of 28 with sparse and 44 of 67 with dense tumors, and on a somatostatin analog in 4 of 14 against 11 of 16.', ['gh', 'who22']),
    F('Corticotroph tumors and Crooke change', 'Dense type: purple granular cells, strong ACTH, strong keratin. Sparse type: pale, little ACTH, still keratin positive. Crooke change is a glassy ring of keratin in a corticotroph that sees too much cortisol. In the normal gland next door it proves cortisol excess. When more than half of the tumor cells have it, the tumor is a Crooke cell tumor: 35 of 63 published cases (55.6%) recurred.', ['who22', 'crooke']),
    F('Silent and null cell tumors', 'In 113 nonfunctioning tumors, hormone stains alone left 80 (71%) without a type. Lineage factors then placed 71 of these 80. The final list: SF1 58%, TPIT 19%, PIT1 6%, no distinct line 17%. Recurrence was 17.6% for the TPIT line and 3.7% for SF1 (p = 0.053, so a trend). Tumors without a distinct line had three times the hazard of leftover or returning tumor. Null cell means no hormone and no lineage factor, and it is a diagnosis you reach last.', ['nf', 'who22']),
    F('Types to flag in the report', '- Sparsely granulated somatotroph\n- Crooke cell tumor\n- Silent corticotroph\n- Immature PIT1 tumor (large nuclei, big nucleoli, patchy hormone; large at presentation)\n- Acidophil stem cell tumor (giant mitochondria, prolactin)\nAll tend to grow large, invade or come back more than their neighbors.', ['who22', 'nf']),
    F('Invasion, Ki-67 and the two scores', 'WHO 2022 sets no grade by Ki-67. The older five-tier system crosses invasion (1 no, 2 yes) with proliferation (a no, b yes), and 3 is spread. Proliferative means two of three: Ki-67 3% or more, more than 2 mitoses per 10 high-power fields, p53 positive. In 410 patients followed 8 years, grade 2b was about 25 times more likely than 1a to keep disease and 12 times more likely to progress. PANOMEN-3 (2024) adds scan, hormone and residual tumor. Its grade 3 had 15% disease-free patients against 89% in grade 0 or 1.', ['who22', 'tier', 'prolif', 'pan'], { varies: true, updated: 'Updated 2025' }),
    F('Aggressive and metastatic', 'The 2025 European guideline calls a tumor aggressive when it is invasive and grows unusually fast (within 6 months), or keeps growing despite the best standard treatment: 1% or less of tumors that come to care. Metastases are found in about 0.2%, a median of 6.3 years after the first diagnosis. For these, stain Ki-67 and p53 and count mitoses. TP53 and ATRX changes occur in corticotroph macroadenomas, TP53 and SF3B1 in resistant lactotroph tumors. Temozolomide shrinks 37%. MGMT staining before it is no longer routine.', ['ese'], { updated: 'Updated 2025' }),
    F('Children and adolescents', 'Before puberty, corticotroph tumors lead; afterwards prolactinoma does (53% of 136 patients under 20, 93% of them after age 12). Almost half of patients with gigantism carry a gene change: AIP 29%, GPR101 duplication about 10%. USP8 mutations sit in over a third of childhood corticotroph tumors. Under age 21, 34% of people with MEN1 have a pituitary tumor. Ki-67 is 3% or more in about half of childhood tumors, so the adult cut flags too many.', ['kids']),
    F('Apoplexy', 'Sudden bleeding or infarction, mostly in a tumor nobody knew of: 2 to 12% of adenomas. Headache in 91%, poor vision in 68% of 44 operated patients; 86% were nonfunctioning. The slide shows ghost cells and blood. Order reticulin: the broken net survives in dead tissue. Look for a living rim to run the lineage stains.', ['apo', 'who22']),
  ],
  traps: [
    'Calling null cell on hormone stains alone. Run PIT1, TPIT and SF1 first.',
    'Reading the prolactin dot as a fibrous body. The prolactin dot is the Golgi complex; the fibrous body stains for keratin.',
    'Calling enlarged nests a tumor without a reticulin stain.',
    'Writing "atypical adenoma" because Ki-67 is above 3%. That name left the WHO book in 2017, and there is no grade by Ki-67.',
    'Taking TTF-1 or S100 positive tissue at the back of the sample for tumor. It may be the normal posterior lobe.',
    'Forgetting that several small tumors of different lines can share one gland: more common than one tumor with several lines.',
  ],
};
const pQ: Question[] = [
  Q('pitnet', 1, 'A 52-year-old man has a 3 cm sellar mass and low hormones. The slide shows long cells on thin vessels, broken reticulin and synaptophysin. Prolactin, GH, ACTH, TSH, FSH and LH stains are all negative. What comes next?', ['Report a null cell tumor', 'Send BRAF V600E and beta-catenin', 'Stain for PIT1, TPIT and SF1', 'Repeat the hormone stains', 'Stain for TTF-1 and EMA'], 2, 'A null cell tumor lacks hormones and lineage factors, so the factors must be run first. In one series they placed 71 of 80 hormone-negative tumors, most of them gonadotroph (SF1). Repeating hormone stains adds nothing, BRAF and beta-catenin belong to craniopharyngioma, and TTF-1 to the posterior lobe.', ['nf', 'who22']),
  Q('pitnet', 2, 'In a woman with acromegaly the tumor cells are pale with dented nuclei. CAM5.2 shows one brown ball next to the nucleus in 85% of cells. What does this predict?', ['A poorer response to octreotide', 'A tumor cured by any surgery', 'Cortisol excess lasting several years', 'Spread to lymph nodes', 'A germline DICER1 mutation'], 0, 'The balls are fibrous bodies: sparsely granulated somatotroph tumor. In the cohort shown here, 4 of 14 such patients had normal IGF-1 on a somatostatin analog against 11 of 16 with the dense type, and surgery also normalized IGF-1 less often. Cortisol excess gives Crooke rings in corticotrophs, and DICER1 belongs to pituitary blastoma.', ['gh', 'who22']),
  Q('pitnet', 3, 'A reticulin stain of a diffusely large gland shows nests three times the normal size, each with a closed black ring. Nearly all cells contain GH. Which report fits?', ['Densely granulated somatotroph tumor, low risk', 'Mammosomatotroph tumor', 'Normal anterior lobe', 'Hyperplasia; look for a source of GHRH'], 3, 'Stretched but whole rings mean hyperplasia. Ectopic GHRH from a tumor elsewhere is the classic cause. A tumor breaks the rings, whatever hormone it makes, and a normal nest is small with mixed cells.', ['who22']),
  Q('pitnet', 4, 'Nonfunctioning macroadenoma, 41-year-old woman. TPIT stains every nucleus, ACTH is faint in few cells, CAM5.2 is diffuse. PIT1 and SF1 are negative. What should the report say?', ['Null cell tumor', 'Silent corticotroph tumor, higher recurrence risk', 'Gonadotroph tumor with unusual keratin staining', 'Crooke cell tumor'], 1, 'TPIT sets the corticotroph line, and without Cushing syndrome the tumor is silent. This line recurred in 17.6% against 3.7% for SF1 tumors in one series. Null cell needs all factors negative, and a Crooke cell tumor needs keratin rings in more than half of the cells.', ['nf', 'who22', 'crooke']),
  Q('pitnet', 5, 'A corticotroph tumor was removed for Cushing disease. In the strip of normal gland beside it, some cells show a glassy pink ring that stains for keratin, with granules pushed to the rim. What does this tell you?', ['The tumor has invaded the normal gland', 'The patient has hypothyroidism', 'These cells belong to a second tumor', 'The sample is from the posterior lobe', 'Cortisol was truly in excess'], 4, 'This is Crooke change, the answer of normal corticotrophs to too much cortisol from any source. It supports the diagnosis of cortisol excess. It is not tumor: the rings of reticulin round these nests are whole. Only when more than half of tumor cells show it do you call a Crooke cell tumor.', ['who22', 'crooke']),
  Q('pitnet', 6, 'A lactotroph macroadenoma invades the cavernous sinus. Ki-67 is 5%, mitoses 4 per 10 high-power fields, p53 negative. There is no spread. Which five-tier grade is this?', ['1b', '2a', '2b', '3'], 2, 'Invasion makes it a 2, and two of three proliferation marks (Ki-67 3% or more, more than 2 mitoses) make it b. Grade 3 needs metastasis. This grade does not exist in the WHO book, so name the system in the report.', ['tier', 'prolif']),
  Q('pitnet', 7, 'A 9-year-old girl grew 14 cm in one year. MRI shows a 2 cm pituitary tumor; the slide shows a PIT1-positive tumor with GH and prolactin. Which step matters most beyond the slide?', ['Germline testing, AIP and GPR101 included', 'A temozolomide course', 'Observation until puberty', 'MGMT staining of the block'], 0, 'Almost half of patients with gigantism carry a gene change, AIP in 29% and GPR101 duplication in about 10%. The childhood guideline offers genetic testing to all. Temozolomide is for aggressive tumors after standard treatment, and MGMT staining is no longer routine even there.', ['kids', 'ese']),
];
const pC = C('pitnet', [
  ['PitNET', 'Pituitary neuroendocrine tumor: the WHO 2022 name for a pituitary adenoma.'],
  ['The three lineage factors', 'PIT1 (GH, prolactin, TSH cells), TPIT (ACTH cells), SF1 (FSH and LH cells).'],
  ['Null cell tumor', 'No pituitary hormone and none of the three lineage factors. A diagnosis of exclusion.'],
  ['Reticulin in hyperplasia and in tumor', 'Hyperplasia: large nests, closed rings. Tumor: rings broken or gone.'],
  ['Fibrous body', 'Ball of keratin beside the nucleus (CAM5.2 dot). Mark of the sparsely granulated somatotroph tumor.'],
  ['Crooke change', 'Glassy ring of keratin in a corticotroph exposed to too much cortisol.'],
  ['Crooke cell tumor', 'More than half of the tumor cells show Crooke change. About 56% of published cases recurred.'],
  ['PIT1 plus GATA3', 'Thyrotroph tumor. SF1 plus GATA3 is gonadotroph.'],
  ['"Proliferative" in the five-tier system', 'Two of three: Ki-67 3% or more, more than 2 mitoses per 10 high-power fields, p53 positive.'],
  ['Metastatic PitNET', 'The new name for pituitary carcinoma: spread through the CSF or to other organs. About 0.2% of tumors.'],
]);
const pK: CaseFile[] = [
  K('pitnet', 1, 'Too tall, too fast', 'Transsphenoidal surgery, 14-year-old boy, 198 cm tall', [
    step('He has headaches and has outgrown three shoe sizes in a year. What do you expect on the slide?', [['IGF-1', '2.6 times the upper limit', 'high'], ['Prolactin', 'slightly raised', 'high'], ['MRI', '2.8 cm sellar mass, into the right cavernous sinus']], [
      ['-Craniopharyngioma with wet keratin', 'It does not make growth hormone.'], ['+A PIT1-line tumor', 'Right. GH and prolactin both come from the PIT1 line.'], ['-A TPIT-line tumor', 'That line makes ACTH and would cause Cushing disease.']]),
    step('H&E: pale cells in sheets, nuclei dented and pushed aside. Which first stain separates tumor from a hyperplastic gland?', [], [
      ['-Ki-67', 'It counts dividing cells; both can be low.'], ['-Synaptophysin', 'Positive in normal and tumor cells alike.'], ['+Reticulin', 'Right. Here no ring is left: tumor.']]),
    step('PIT1 is positive in every nucleus. Read the keratin.', [['GH', 'weak, patchy'], ['Prolactin', 'negative'], ['CAM5.2', 'one ball by the nucleus in 90% of cells', 'high']], [
      ['+Sparsely granulated somatotroph tumor', 'Right. Fibrous bodies in more than 70% of cells.'], ['-Lactotroph tumor, sparsely granulated type', 'There the dot is prolactin, not keratin, and prolactin is negative here.'], ['-Crooke cell tumor', 'Those rings go all the way round the nucleus and the line is TPIT.']]),
    step('Ki-67 is 4%, one mitosis per 10 fields, p53 negative. Which line goes into the report?', [], [
      ['-"Atypical adenoma, WHO grade 2"', 'Neither the name nor a WHO grade by Ki-67 exists.'], ['-"Metastatic PitNET"', 'Invasion of the cavernous sinus is not metastasis.'], ['+"Invasive, one of three proliferation marks"', 'Right. Five-tier grade 2a. Ki-67 of 3% or more is common in children.']]),
    step('What do you tell the team?', [], [
      ['-Surgery has probably cured it, so a yearly IGF-1 will do', 'It invades, and IGF-1 normalized in only 4 of 28 sparse tumors after surgery.'], ['+Expect a weaker answer to octreotide; offer gene testing', 'Right. 4 of 14 sparse tumors normalized on a somatostatin analog, and AIP or GPR101 changes are common in gigantism.'], ['-Start temozolomide', 'That is for aggressive tumors that grow despite standard treatment.']]),
  ], 'The keratin dot is more than a name. It warns that surgery and the first drug may fall short, and in a teenager the next question is the germline.', ['gh', 'kids', 'prolif', 'who22']),
  K('pitnet', 2, 'Thunder in the sella', 'Emergency transsphenoidal surgery, 61-year-old woman', [
    step('Sudden headache, vomiting, double vision. CT shows a dense sellar mass. What do you ask the surgeon for?', [['Sodium', '126 mmol/L', 'low'], ['Morning cortisol', '2 mcg/dL', 'low'], ['Eyes', 'left third nerve palsy']], [
      ['-Only the blood clot, sent fresh', 'Clot alone may hold no tumor cells.'], ['+Any tissue from the wall', 'Right. The living rim sits there.'], ['-Frozen section for margins', 'Margins play no part in this surgery.']]),
    step('H&E: pink ghost cells without nuclei and lakes of blood. What can still prove a tumor?', [], [
      ['+Reticulin', 'Right. The net outlives the cells. Here it is in pieces.'], ['-Ki-67', 'Dead cells do not stain.'], ['-GFAP', 'It answers a question about brain.']]),
    step('A strip of 200 living cells remains. How do you use it?', [], [
      ['-Spend it on all six hormones', 'Most nonfunctioning tumors stain weakly or not at all for hormones.'], ['-Send it all for sequencing', 'That would not name the line.'], ['+PIT1, TPIT and SF1 first', 'Right. Three sections name the line.']]),
    step('SF1 and GATA3 are positive in the rim. Final line?', [['PIT1, TPIT', 'negative'], ['Ki-67 in the rim', '2%']], [
      ['-Null cell tumor with apoplexy', 'SF1 rules it out.'], ['+Gonadotroph tumor with hemorrhagic infarction', 'Right. The most common line in a nonfunctioning tumor, and 86% of apoplexy patients had one.'], ['-Metastatic carcinoma with extensive hemorrhagic necrosis', 'Carcinoma has no SF1, and it would be more atypical.']]),
  ], 'Apoplexy destroys cells, not the net. Reticulin proves the tumor, and a thin living rim is enough to name it.', ['apo', 'nf', 'who22']),
];

/* ───────────── craniopharyngioma ───────────── */
const cTopic: Topic = {
  id: 'craniopharyngioma', name: 'Craniopharyngioma', short: 'Cranio', pillar: 'outer', hue: 28, icon: 'Droplets',
  oneLiner: 'Two tumors that share a name and a place, split by one gene each, and by wet keratin.',
  bigIdeas: [
    'Adamantinomatous: children and adults, CTNNB1, wet keratin. Papillary: almost only adults, BRAF V600E, plain squamous cells.',
    'Wet keratin alone is enough to name the adamantinomatous type, even in a speck of tissue.',
    'Nuclear beta-catenin sits in small clusters. Most cells keep it at the membrane, so search before you call it negative.',
    'V600E opens a treatment: in 16 adults on two blockers, 15 tumors shrank by more than half.',
    'The brain at the edge looks like pilocytic astrocytoma. The tumor is WHO grade 1, but the hypothalamus decides the life that follows.',
  ],
  tools: ['two-cranios', 'keratin-ladder', 'cranio-response'],
  facts: [
    F('Words this topic uses', '- Wet keratin: plump pink balls of ghost cells, each with a hole where the nucleus was\n- Dry keratin: thin empty flakes, as in an epidermoid cyst\n- Stellate reticulum: star-shaped epithelial cells pulled apart\n- Palisade: tall basal cells standing like a fence\n- Ghost cell: outline of a dead cell\n- Rathke pouch: the fold of the embryo mouth that becomes the front lobe', ['mul', 'lub', 'cap']),
    F('How common, and in whom', 'New cases: 0.5 to 2.5 per million people per year, 30 to 50% of them in childhood. Under age 18 it makes up 5 to 11% of tumors inside the skull. The adamantinomatous type peaks at 5 to 15 and at 45 to 60 years. The papillary type is about 10% of all, mean age 40 to 55.', ['mul']),
    F('How they come about', 'Adamantinomatous: a CTNNB1 mutation in exon 3 stops beta-catenin from being broken down. Small clusters of cells pile it up and send growth signals to their neighbors. Papillary: BRAF V600E keeps the MAPK pathway switched on. In the first cohort, CTNNB1 was mutated in 51 of 53 (96%) adamantinomatous tumors and V600E in 36 of 39 (95%) papillary ones, and no tumor had both.', ['bras', 'mul']),
    F('Gross', 'Adamantinomatous: a lobed mass with cysts, gritty calcium and dark oily fluid that glitters with cholesterol ("motor oil"). It sticks to the vessels and brain. Papillary: a solid or single-cyst mass, often in the third ventricle, with clear or yellow fluid and no calcium.', ['mul', 'lub']),
    F('Imaging clue', 'The 90% rule for the adamantinomatous type: about 90% are cystic, about 90% calcified, about 90% enhance in the wall. Another review gives calcium in 90% of children but only 40% of adults. So no calcium in an adult does not exclude it.', ['mul', 'lub'], { varies: true }),
    F('Adamantinomatous under the microscope', '- Lobules and cords with a palisade of dark nuclei\n- Stellate reticulum inside\n- Small whorls of cells\n- Wet keratin, often with calcium\n- Around it: cholesterol clefts, giant cells, old blood, lymphocytes\nIf the biopsy holds only debris, hunt for a ball of ghost cells.', ['lub', 'mul']),
    F('Papillary under the microscope', 'Solid sheets of calm squamous cells on fibrous cores with vessels. The sheets fall apart and so form false papillae. No palisade, no wet keratin, no calcium. A few goblet cells or ciliated cells are allowed, so they do not prove a Rathke cyst.', ['cap', 'mul']),
    F('Stains', '- Beta-catenin: nucleus and cytoplasm in clusters and whorls of the adamantinomatous type, membrane only in the papillary type. In one series 16 of 16 adamantinomatous tumors had nuclear clusters, though sequencing found CTNNB1 in 12 of 15\n- BRAF V600E (antibody VE1): papillary, 18 of 18 in the same series\n- Keratin and p40 stain both, and the epidermoid cyst too', ['coy', 'bras', 'mul']),
    F('The edge: a famous trap', 'Fingers of adamantinomatous tumor push into the hypothalamus. The brain answers with dense piloid gliosis: hair-like fibers and many Rosenthal fibers, few cells. A biopsy from here reads like pilocytic astrocytoma. Ask for deeper sections, more tissue and the scan: a calcified cyst settles it. See [[pilocytic]] and [[cell-reactions]].', ['lub', 'mul']),
    F('Look-alikes', '- Epidermoid cyst: dry flakes and a granular layer\n- Rathke cleft cyst: one row of ciliated cells; its squamous patches mimic the papillary type, so stain for V600E\n- Xanthogranuloma: cholesterol and iron without tumor cells; sample it all\n- Pituitary tumor: synaptophysin, lineage factors\n- Metastatic squamous carcinoma: atypia and mitoses', ['cap', 'rcc', 'xan']),
    F('BRAF and MEK blockers', 'Sixteen adults with an untreated V600E papillary tumor took vemurafenib plus cobimetinib in 28-day cycles. Fifteen of 16 (94%) responded, with a median volume loss of 91% (range 68 to 99%). Without progression: 87% at 12 months, 58% at 24 months. Twelve had grade 3 and two grade 4 side effects; three stopped for them. The FDA approval of dabrafenib plus trametinib (2022) covers V600E solid tumors from age 6 that cannot be removed, have progressed and have no good alternative. It does not name craniopharyngioma.', ['nejm', 'fda'], { updated: 'Checked December 2026' }),
    F('Children', 'Nearly every child has the adamantinomatous type, where BRAF blockers have no target. Trials test the MEK blocker binimetinib and the RAF blocker tovorafenib. Short stature, poor vision, headache and much urine are typical. Papillary tumors in children are rare enough to ask for a second look and a V600E test.', ['mul', 'mek']),
    F('Outcome', 'After childhood tumors, 83 to 96% live at 5 years and on average 62% at 20 years. About half develop severe obesity from damage to the hypothalamus. Long-term normal weight was kept by 38% when surgery spared the hypothalamus and by 17% after total removal. That is why a small, well-read biopsy can be the best operation.', ['mul']),
    F('What the report must say', 'Type, WHO grade 1, which finding or stain proved it, whether brain is in the sample and whether tumor lies in it, and V600E status. For a papillary tumor the V600E result belongs in the first report: it may change the next operation.', ['nejm', 'mul']),
  ],
  traps: [
    'Calling beta-catenin negative because most cells show a membrane pattern. Look for the clusters.',
    'Calling the gliotic edge a pilocytic astrocytoma.',
    'Mixing wet and dry keratin: ghosts with holes against empty flakes.',
    'Trusting goblet cells to prove a Rathke cyst. Papillary craniopharyngioma can hold a few.',
    'Reading VE1 on cilia as a mutation. The antibody can stain normal cilia.',
    'Expecting V600E in a child: the childhood tumor is the CTNNB1 type.',
  ],
};
const cQ: Question[] = [
  Q('craniopharyngioma', 1, 'A tiny biopsy from a calcified suprasellar cyst in an 8-year-old shows only plump pink balls made of cell outlines, each with a central hole. No living epithelium is left. What can you report?', ['Adamantinomatous craniopharyngioma', 'Epidermoid cyst', 'Nondiagnostic debris, repeat the biopsy', 'Dermoid cyst'], 0, 'These are ghost cells in wet keratin, which by themselves identify the adamantinomatous type. An epidermoid sheds flat, empty flakes and has a granular layer. Calling it nondiagnostic would send a child back to surgery for nothing.', ['lub', 'mul']),
  Q('craniopharyngioma', 2, 'Beta-catenin in a suprasellar epithelial tumor is at the membrane in about 95% of cells. In small whorls the nuclei are brown. How do you read it?', ['Negative; the whorls are background', 'Positive only if more than half of the nuclei stain', 'Supports the adamantinomatous type', 'Supports the papillary type', 'Artifact; repeat with another clone'], 2, 'Nuclear beta-catenin in scattered clusters and whorls is the expected pattern of the adamantinomatous type. Most of its cells keep the membrane pattern, so there is no 50% rule. Papillary tumors show membrane stain only.', ['mul', 'coy']),
  Q('craniopharyngioma', 3, 'A 49-year-old man has a solid third ventricle mass. Sheets of bland squamous cells grow on fibrous cores. There is no calcium or wet keratin. Which single test changes his treatment?', ['Ki-67 index', 'BRAF V600E', 'PIT1', 'p40'], 1, 'The slide is papillary craniopharyngioma, and V600E is found in about 95%. In the trial of two blockers 15 of 16 tumors shrank. Keratin markers such as p40 stain every squamous lesion here, and Ki-67 sets no grade.', ['bras', 'nejm']),
  Q('craniopharyngioma', 4, 'A biopsy near the chiasm of a 10-year-old shows hair-like GFAP-positive fibers, many Rosenthal fibers and few bland nuclei. MRI: cystic mass with calcium in the wall. What is the best report?', ['Pilocytic astrocytoma, grade 1', 'Alexander disease', 'Piloid gliosis; the target may lie deeper', 'Low-grade glioma, not further typed', 'Normal hypothalamus'], 2, 'Dense piloid gliosis walls off craniopharyngiomas, and a calcified cyst makes that very likely. Pilocytic astrocytoma should be more cellular, with loose areas and microcysts. Naming a glioma here could start chemotherapy for the wrong tumor.', ['lub', 'mul']),
  Q('craniopharyngioma', 5, 'A suprasellar cyst is full of pearly flakes. The wall is thin squamous epithelium with a dark granular layer. Flakes are thin and empty. BRAF V600E is negative. Diagnosis?', ['Papillary craniopharyngioma', 'Epidermoid cyst', 'Adamantinomatous craniopharyngioma', 'Rathke cleft cyst'], 1, 'A granular layer and dry flaky keratin mark the epidermoid cyst. Neither craniopharyngioma matures through a granular layer. The Rathke cyst is lined by one row of ciliated cells and holds mucus, not flakes.', ['cap']),
  Q('craniopharyngioma', 6, 'After four cycles of vemurafenib plus cobimetinib, a papillary tumor has lost 91% of its volume. About how much smaller is its diameter if it keeps its shape?', ['About 91%', 'About 30%', 'About 75%', 'About 55%'], 3, 'Diameter goes with the cube root of volume. With 9% of the volume left, the cube root of 0.09 is 0.45, so the width falls by about 55%. This is why a great volume response can look modest on one MRI slice.', ['nejm']),
  Q('craniopharyngioma', 7, 'Which pair belongs together?', ['Adamantinomatous and CTNNB1', 'Adamantinomatous and BRAF V600E', 'Papillary and CTNNB1', 'Papillary and wet keratin', 'Papillary and a peak at 5 to 15 years'], 0, 'CTNNB1 was mutated in 96% of adamantinomatous and V600E in 95% of papillary tumors, without overlap in that cohort. Wet keratin and the childhood peak also belong to the adamantinomatous type.', ['bras', 'mul']),
];
const cC = C('craniopharyngioma', [
  ['Wet keratin', 'Plump pink ball of ghost cells with empty nuclear holes. Enough to name the adamantinomatous type.'],
  ['Dry keratin', 'Thin empty flakes. Epidermoid cyst.'],
  ['Gene of the adamantinomatous type', 'CTNNB1 (beta-catenin), 96% in the first cohort.'],
  ['Gene of the papillary type', 'BRAF V600E, 95% in the first cohort.'],
  ['Beta-catenin pattern, adamantinomatous', 'Nuclear in scattered clusters and whorls; membrane in the other cells.'],
  ['Age peaks, adamantinomatous', '5 to 15 and 45 to 60 years.'],
  ['The 90% rule', 'Adamantinomatous type: about 90% cystic, 90% calcified, 90% with an enhancing wall.'],
  ['Trap at the brain edge', 'Piloid gliosis with Rosenthal fibers that copies pilocytic astrocytoma.'],
  ['Vemurafenib plus cobimetinib, papillary type', '15 of 16 responded; median volume loss 91%.'],
  ['Stellate reticulum', 'Loose star-shaped epithelial cells inside the lobules of the adamantinomatous type.'],
]);
const cK: CaseFile[] = [
  K('craniopharyngioma', 1, 'The glioma that was not', 'Endoscopic biopsy, 9-year-old girl', [
    step('She stopped growing at 7 and bumps into door frames. What does the scan suggest?', [['Height', 'below the 1st percentile', 'low'], ['Visual fields', 'both outer halves lost', 'low'], ['CT', 'suprasellar cyst, calcium in the wall']], [
      ['+Adamantinomatous craniopharyngioma', 'Right. Child, cyst, calcium, sella.'], ['-Papillary craniopharyngioma with a cyst', 'Almost only adults, and no calcium.'], ['-Prolactinoma', 'Rarely cystic with calcium, and rare before puberty.']]),
    step('First piece: hair-like fibers, many Rosenthal fibers, few nuclei. Frozen section answer?', [], [
      ['-"Pilocytic astrocytoma, you can stop"', 'This sends her to glioma treatment. The scan does not fit.'], ['-"Normal brain"', 'This is dense reactive gliosis.'], ['+"Piloid gliosis, go deeper"', 'Right. This is the wall, not the tumor.']]),
    step('Second piece: lobules with a fence of nuclei, loose star cells, pink balls with holes. What are the balls?', [], [
      ['-Psammoma bodies', 'Those are ringed calcium balls.'], ['+Wet keratin', 'Right. Ghost cells with empty nuclei.'], ['-Dry keratin', 'That comes in thin flakes.']]),
    step('Beta-catenin: membrane in most cells, nuclei brown in the whorls. V600E negative. Report line?', [], [
      ['+"Adamantinomatous craniopharyngioma, WHO grade 1"', 'Right. Add that gliotic brain is present.'], ['-"Craniopharyngioma; the type cannot be given on this sample"', 'Wet keratin and nuclear clusters both give the type.'], ['-"Papillary craniopharyngioma, V600E failed"', 'The shape and beta-catenin say otherwise.']]),
    step('The surgeon asks if a total removal from the hypothalamus is worth it. What do the data say?', [], [
      ['-Yes, it prevents obesity', 'The reverse: injury to the hypothalamus drives the weight gain.'], ['-It makes no difference to weight, only to vision', 'It does, for weight.'], ['+Sparing keeps more patients at normal weight', 'Right. 38% kept a normal weight when it was spared against 17% after total removal.']]),
  ], 'Match the piece to the picture on the scan. Gliosis from the wall can pass for a glioma.', ['lub', 'mul', 'coy']),
  K('craniopharyngioma', 2, 'A cyst that came back', 'Second operation, 46-year-old man', [
    step('Three years ago a "Rathke cleft cyst" was drained. It is back. What do you do before you look at the new slide?', [['MRI', 'suprasellar cyst with a 9 mm solid nodule'], ['CT', 'no calcium']], [
      ['-Wait for the surgeon to call with findings', 'The old block may hold the answer now.'], ['+Pull the old slides and block', 'Right. Early return and a nodule are warning signs.'], ['-Order serum IgG4', 'Nothing here points to hypophysitis.']]),
    step('Old slide: a strip of ciliated cells and a patch of thick squamous epithelium. What does the patch mean?', [], [
      ['-It proves a craniopharyngioma', 'Rathke cysts can turn squamous: 4 of 16 in one series.'], ['-It excludes a craniopharyngioma', 'Papillary tumors can carry a few ciliated cells.'], ['+It needs a V600E test', 'Right. In a series of 11 "Rathke cysts" the one missed papillary tumor had squamous change.']]),
    step('VE1 on the old slide: brown line on the cilia, pale squamous cells with doubtful stain.', [['DNA sequencing, old block', 'BRAF V600E found', 'high']], [
      ['-The cilia prove the mutation', 'VE1 can stain normal cilia.'], ['+The sequencing decides', 'Right. Doubtful stain, clear DNA.'], ['-Ignore both; the first report stands', 'The mutation is not a feature of a Rathke cyst.']]),
    step('New slide: squamous sheets on fibrous cores. Diagnosis?', [], [
      ['-Rathke cyst with more metaplasia', 'Fibrous cores and solid sheets plus V600E are tumor.'], ['-Squamous cell carcinoma', 'No atypia, few mitoses.'], ['+Papillary craniopharyngioma', 'Right, and the old report needs an amendment.']]),
    step('What does this open for him?', [], [
      ['+A BRAF plus MEK blocker may shrink it', 'Right. 15 of 16 adults responded in the trial; it is not yet an approval for this tumor by name.'], ['-Imatinib', 'No target here.'], ['-Nothing; no drug is used for grade 1 tumors', 'The drug follows the mutation, not the grade.']]),
  ], 'A Rathke cyst with squamous change or an early return earns a V600E test.', ['rcc', 've1', 'coy', 'nejm']),
];

/* ───────────── everything else in the sella ───────────── */
const oTopic: Topic = {
  id: 'sella-others', name: 'Other lesions of the sella', short: 'Sella, other', pillar: 'outer', hue: 340, icon: 'ScanSearch',
  oneLiner: 'Compartment first, age second, one short stain panel third: then the long list becomes three names.',
  bigIdeas: [
    'Ask where it starts: front lobe, back lobe, stalk, the space above, or the bone and dura around.',
    'TTF-1 belongs to the pituicyte. Pituicytoma, granular cell tumor and spindle cell oncocytoma share it; so does lung cancer.',
    'Inflammation is a finding, not a diagnosis. Look for germinoma, a burst cyst, Langerhans cells, IgG4 and drugs behind it.',
    'A child with a thick stalk and much urine has a tumor in almost half of cases. Markers and repeat scans come before the knife.',
    'Diabetes insipidus at the start points away from a pituitary tumor and toward stalk or back lobe disease.',
  ],
  tools: ['sella-map', 'ttf1-trio', 'stalk-child'],
  facts: [
    F('Words this topic uses', '- Pituicyte: glial cell of the back lobe, TTF-1 positive\n- Oncocyte: a cell swollen and pink from mitochondria\n- Hypophysitis: inflammation of the pituitary\n- Diabetes insipidus: loss of water because vasopressin is missing (new name: arginine vasopressin deficiency)\n- Metaplasia: one mature cell type replaces another\n- Xanthogranuloma: scar with cholesterol, foamy cells, giant cells and old blood', ['ttf', 'xan', 'stalk']),
    F('Rathke cleft cyst', 'A leftover of the pouch between the lobes. One row of tall ciliated cells with goblet cells lines a cyst of mucus. Squamous patches were seen in 4 of 16. FOXJ1, the switch for cilia, stained 14 of 16 of these cysts, none of 19 adamantinomatous and a few cells in 2 of 23 papillary craniopharyngiomas. A burst cyst inflames the gland.', ['coy', 'ttf']),
    F('When to test a Rathke cyst for V600E', 'In 11 operated "Rathke cysts" one (9%) turned out to be a papillary craniopharyngioma. Its authors suggest testing all of them, above all with squamous change or return. Confirm a doubtful stain by sequencing: VE1 also marks normal cilia.', ['rcc', 've1'], { updated: 'Updated 2025' }),
    F('Hypophysitis: the patterns', '- Lymphocytic (61 to 77%): T and B cells, plasma cells, follicles, lost nests\n- Granulomatous (16 to 23%): tight balls of macrophages; exclude sarcoidosis, tuberculosis, fungus and a burst cyst first\n- Xanthomatous: foamy cells, rare\n- IgG4: plasma cells and swirling scar\n- Necrotizing: very rare\nIn 1,342 patients, 68% were female and the mean age at onset was 42. A link to pregnancy is reported in 19 to 30%.', ['ttf', 'ici']),
    F('IgG4 and checkpoint drugs', 'IgG4 type: more than 10 IgG4-positive plasma cells per high-power field on a biopsy are enough by the usual criteria. It made up 5% of the published cases. Drug-related: about 12% after CTLA-4 blockers, 0.5% after PD-1 blockers. That form is mostly read from the drug list and hormones, and is hardly ever biopsied.', ['igg', 'ici']),
    F('The pituicyte tumor family', 'Three tumors with nuclear TTF-1 and S100, and no synaptophysin, hormones or lineage factors:\n- Pituicytoma (51% of 266 cases): short bundles of bipolar spindle cells, GFAP patchy\n- Granular cell tumor (26%): big polygonal cells with PAS-positive grains, CD68\n- Spindle cell oncocytoma (18%): swollen pink cells full of mitochondria, EMA\nA rare ependymal form makes perivascular rosettes. WHO 2022 treats them as one family of pituicyte origin.', ['post', 'ttf', 'sco', 'who22'], { updated: 'WHO 2022 and 2025' }),
    F('How they behave', 'All are low grade, but they bleed at surgery (about 30%) and recur (about 16%). In a molecular study 8 of 21 oncocytomas came back. Three methylation groups emerged: one with MAPK or PI3K pathway changes, one of granular cell tumors, and a small one with many chromosome changes and a worse course. Warn the surgeon: the tumors are full of vessels.', ['post', 'meth']),
    F('TTF-1 in the sella: who has it', 'Positive: normal back lobe, the three pituicyte tumors, lung adenocarcinoma, chordoid glioma. Negative: pituitary tumors, meningioma, schwannoma, pilocytic astrocytoma. Keratin separates carcinoma from the rest. Herring bodies and axons mean normal back lobe. See [[normal-regions]] and [[rare-circumscribed]].', ['ttf', 'post']),
    F('Metastasis', 'Found in 96 of 17,896 registry cases (0.5%): breast 24, lung 18, kidney 14, unknown 22. In autopsies the back lobe is hit most (14 of 23), since arteries feed it directly. So diabetes insipidus in an older adult is the clue. Clear cells can be kidney cancer: PAX8. See [[metastasis]].', ['met']),
    F('Xanthogranuloma', 'Cholesterol clefts (37 of 37), iron (97%), giant cells (86%) and a strip of epithelium (35%), at a mean age of 27. It is an end stage, not a tumor: most of 23 further cases went back to a bled or burst Rathke cyst, few to craniopharyngioma. Sample everything and look for ciliated or wet keratin remnants.', ['xan']),
    F('Pituitary blastoma', 'An embryonal tumor of infancy with Cushing disease: 13 patients, aged 7 to 24 months when it showed. Three parts: glands like the embryo pouch, small dark cells, and large cells that make ACTH. DICER1 was altered in 11 of 12 tested. ACTH was high in 7 of 8. Five of 13 died. A case in this age means germline testing and a look at the lungs and kidneys.', ['blast', 'kids']),
    F('The thick stalk in a child', 'Abnormal: 3 mm or more where the stalk meets the gland, 4 mm or more at the chiasm. Causes under age 19: tumors 45.5% (Langerhans cell histiocytosis 16.1%, germ cell tumor 13.1%, craniopharyngioma 12.3%), no cause found 29.1%, born with it 19.1%. Every child gets AFP and hCG in blood. A biopsy comes up for discussion at 6.5 to 7 mm, with growth or with loss of vision.', ['stalk']),
    F('How to follow it', 'MRI at 3 and 6 months, then every 6 months for 2 to 3 years, then yearly. Look for a skin rash, bone pain and ear discharge (histiocytosis). A biopsy with lymphocytes and granulomas in a child is germinoma until OCT4 is negative on deeper sections. See [[germ-cell]] and [[histiocytosis]].', ['stalk', 'ttf']),
    F('What the report must say', 'Which lobe the normal tissue comes from, the diagnosis and the stains behind it. For inflammation: pattern, IgG4 count per field, and what was excluded (OCT4, organisms, cyst lining, CD1a). For a cyst: lining, squamous change, V600E result. State clearly when the sample is too small to exclude a tumor.', ['igg', 'rcc', 'ttf']),
  ],
  traps: [
    'Signing out "lymphocytic hypophysitis" in a child or teenager without OCT4.',
    'Calling every TTF-1 positive sellar lesion lung cancer. Check keratin and morphology.',
    'Taking a granular cell tumor for macrophages because CD68 is positive. TTF-1 settles it.',
    'Stopping at cholesterol clefts and iron. Look for the cyst or tumor that bled.',
    'Calling spindle cell oncocytoma a pituitary tumor: synaptophysin and the lineage factors are negative.',
    'Reading 2 to 3 mm of stalk as disease in a child without symptoms.',
  ],
};
const oQ: Question[] = [
  Q('sella-others', 1, 'A 13-year-old girl has diabetes insipidus and a 7 mm stalk. Biopsy: lymphocytes, plasma cells and small granulomas. Cultures and CD1a are negative. What must be done before the report says hypophysitis?', ['Serum IgG4 and a chest scan', 'OCT4 on deeper sections', 'A trial of steroids', 'PIT1 and TPIT stains'], 1, 'Germinoma can hide behind lymphocytes and granulomas, and one cluster of OCT4-positive cells changes everything. Steroids thin the lymphocytes and blur the next biopsy. Lineage factors answer a question about the front lobe, and IgG4 is rare at this age.', ['ttf', 'stalk']),
  Q('sella-others', 2, 'A sellar tumor of swollen pink spindle cells is positive for TTF-1, S100 and EMA. GFAP, synaptophysin, keratin and PIT1 are negative. Diagnosis?', ['Meningioma', 'Lung adenocarcinoma', 'Pituitary tumor', 'Pituicytoma with GFAP loss', 'Spindle cell oncocytoma'], 4, 'TTF-1 puts it in the pituicyte family; pink mitochondria-rich cells with EMA make it the oncocytoma. Meningioma has EMA but no TTF-1. Lung cancer needs keratin, and a pituitary tumor needs synaptophysin and a lineage factor.', ['sco', 'post', 'ttf']),
  Q('sella-others', 3, 'Large polygonal cells with pink grains fill the back of the sella in a 48-year-old. The grains are PAS positive, CD68 is positive, TTF-1 is positive. What is it?', ['Histiocytosis', 'Xanthomatous hypophysitis', 'Granular cell tumor', 'Oncocytic pituitary tumor'], 2, 'The grains are lysosomes, so CD68 and PAS stain. Nuclear TTF-1 shows a pituicyte origin and excludes macrophages in histiocytosis or hypophysitis. An oncocytic pituitary tumor owes its color to mitochondria and has synaptophysin.', ['post', 'ttf']),
  Q('sella-others', 4, 'A 14-month-old boy has severe Cushing disease and a sellar mass. The slide shows small glands like the embryo pouch, small dark cells and large ACTH-positive cells. What should be offered to the family?', ['Germline DICER1 testing', 'Germline MEN1 testing', 'Screening for VHL', 'BRAF V600E testing', 'Reassurance: it is hyperplasia'], 0, 'This is pituitary blastoma, a hallmark of DICER1 syndrome: 11 of 12 tested tumors or patients had a DICER1 change. MEN1 causes pituitary tumors later in life, mostly prolactinoma. VHL belongs to hemangioblastoma.', ['blast', 'kids']),
  Q('sella-others', 5, 'A 66-year-old woman treated for breast cancer develops sudden diabetes insipidus and a small mass at the back of the sella. Why does this symptom point to metastasis rather than to a pituitary tumor?', ['Pituitary tumors never press on the stalk', 'Breast cancer makes vasopressin', 'The back lobe gets arterial blood directly', 'The front lobe makes vasopressin'], 2, 'In autopsies 14 of 23 pituitary metastases lay in the back lobe, which arteries feed directly. Vasopressin is released there, so its loss comes early. Pituitary tumors grow in the front lobe and rarely begin with diabetes insipidus.', ['met']),
  Q('sella-others', 6, 'The lining of a drained sellar cyst shows one row of ciliated cells and a thick squamous patch. It has come back after 14 months. What next?', ['BRAF V600E stain, then sequencing if unclear', 'Nothing: cilia exclude a tumor', 'GNAS sequencing', 'IgG4 stain of the wall'], 0, 'Squamous change and recurrence are the two triggers to test a Rathke cyst; one of 11 was a papillary craniopharyngioma. Cilia do not exclude it, and VE1 can stain cilia by itself, so an unclear stain goes to sequencing.', ['rcc', 've1']),
  Q('sella-others', 7, 'A child with diabetes insipidus has a stalk of 3.6 mm at the gland. AFP and hCG are normal, vision is normal. What fits the consensus?', ['Biopsy this week', 'Discharge', 'Radiotherapy for germinoma', 'Repeat MRI in 3 months'], 3, 'At 3 mm or more the stalk is abnormal, so the child is not discharged. A biopsy is discussed near 6.5 to 7 mm, with growth or with loss of vision. MRI at 3 and 6 months, then every 6 months, catches the change.', ['stalk']),
];
const oC = C('sella-others', [
  ['Pituicyte', 'Glial cell of the back lobe; nuclear TTF-1.'],
  ['The TTF-1 trio of the sella', 'Pituicytoma, granular cell tumor, spindle cell oncocytoma.'],
  ['EMA plus TTF-1, pink spindle cells', 'Spindle cell oncocytoma.'],
  ['PAS and CD68 grains plus TTF-1', 'Granular cell tumor.'],
  ['Rathke cleft cyst lining', 'One row of ciliated tall cells with goblet cells; FOXJ1 positive.'],
  ['IgG4 hypophysitis on biopsy', 'More than 10 IgG4-positive plasma cells per high-power field.'],
  ['Hypophysitis in a teenager: must exclude', 'Germinoma (OCT4), on deeper sections.'],
  ['Pituitary blastoma', 'Infant with Cushing disease; DICER1.'],
  ['Thick stalk in a child', '3 mm or more at the gland, 4 mm or more at the chiasm.'],
  ['Most common primaries in pituitary metastasis', 'Breast, lung, kidney.'],
]);
const oK: CaseFile[] = [
  K('sella-others', 1, 'Eight liters a day', 'Pediatric endocrine clinic, 11-year-old boy', [
    step('He drinks at night and wets the bed again. MRI: stalk 4.1 mm at the gland, bright spot of the back lobe gone. What comes first?', [['Sodium', '147 mmol/L', 'high'], ['Urine osmolality', '110 mOsm/kg', 'low']], [
      ['-Stalk biopsy', 'Small, risky, and often without an answer at this size.'], ['+AFP and hCG in blood, a search for LCH', 'Right. Markers are for every child, and skin, bone and ears are easy to check.'], ['-Steroids for hypophysitis', 'They would blur a germinoma.']]),
    step('Markers are normal and no rash or bone lesion is found. Plan?', [], [
      ['+MRI in 3 months', 'Right. Then at 6 months, then every 6 months.'], ['-MRI in 2 years', 'Growth would be missed.'], ['-No more scans', 'Tumors make up almost half of the causes.']]),
    step('At 6 months the stalk measures 7.2 mm.', [['Growth', '4.1 to 7.2 mm', 'high'], ['hCG in CSF', 'normal']], [
      ['-Wait another year', 'It grows and has passed 6.5 mm.'], ['-Radiotherapy now, without tissue', 'Normal markers prove nothing; the cause is open.'], ['+Discuss a biopsy', 'Right. Size and growth both call for it.']]),
    step('The slide shows lymphocytes and two granulomas. A deeper section shows six large clear cells with big nucleoli. Which stain?', [], [
      ['-CD1a', 'Langerhans cells have grooved, pale nuclei.'], ['+OCT4', 'Right. The six cells light up.'], ['-TTF-1', 'These are no pituicytes.']]),
    step('Report line?', [], [
      ['-Granulomatous hypophysitis', 'The granulomas are the host response.'], ['-Large cell lymphoma', 'OCT4 is negative there.'], ['+Germinoma with a heavy immune response', 'Right. Curable with radiotherapy, often with chemotherapy first.']]),
  ], 'In a child, inflammation of the stalk is a question. Cut deeper and stain OCT4 before you answer it.', ['stalk', 'ttf']),
  K('sella-others', 2, 'The bleeding adenoma', 'Transsphenoidal surgery, 57-year-old woman', [
    step('The surgeon expected a pituitary adenoma, but the mass is firm and bleeds hard. What does this suggest?', [['MRI', '2.2 cm sellar mass, bright even enhancement'], ['Prolactin', '48 ng/mL', 'high']], [
      ['-Prolactinoma', 'A 2 cm prolactinoma makes far more. This is pressure on the stalk.'], ['-Rathke cleft cyst', 'A cyst does not enhance as a whole.'], ['+A tumor of the back lobe', 'Right. They are rich in vessels; about 30% bled.']]),
    step('H&E: short bundles of plump bipolar cells. No rosettes, no Herring bodies, no Rosenthal fibers. First panel?', [], [
      ['+TTF-1, S100, synaptophysin, keratin', 'Right. It sorts pituicyte, neuroendocrine and carcinoma at once.'], ['-GH, prolactin, ACTH, TSH, FSH and LH', 'Hormones answer only if it is a pituitary tumor.'], ['-IDH1, ATRX', 'This is not a diffuse glioma pattern.']]),
    step('Read the result.', [['TTF-1', 'every nucleus', 'high'], ['S100', 'positive'], ['GFAP', 'patchy'], ['Synaptophysin, keratin', 'negative'], ['EMA', 'negative']], [
      ['-Spindle cell oncocytoma', 'That has pink swollen cells and EMA.'], ['+Pituicytoma', 'Right. Spindle cells, TTF-1, patchy GFAP.'], ['-Metastatic lung cancer', 'Keratin would be positive.']]),
    step('What do you add for the team?', [], [
      ['-"Cured, no follow-up"', 'About 16% of these tumors come back.'], ['-"High-grade tumor: needs chemotherapy"', 'It is low grade.'], ['+"Low grade; can recur; follow by MRI"', 'Right. A leftover is likely after a bloody operation.']]),
  ], 'A firm sellar tumor that bleeds and enhances evenly is not the usual adenoma. Put TTF-1 in the first panel.', ['post', 'ttf', 'meth']),
];

export const DOMAIN: Domain = {
  sources,
  topics: [pTopic, cTopic, oTopic],
  questions: [...pQ, ...cQ, ...oQ],
  flashcards: [...pC, ...cC, ...oC],
  cases: [...pK, ...cK, ...oK],
  notConfirmed: [
    'Pituitary: the WHO endocrine books of 2022 and 2025 are closed. Types and names come from the open overview by the chapter authors and from reviews that restate the books.',
    'Pituitary: the five-tier paper of 2013 was read as an abstract, and the PANOMEN-3 scheme through a 2025 cohort. Its point table was not seen in the original, and its cuts for Ki-67 and mitoses differ from the other systems.',
    'Pituitary: the color and feel of tumor and normal gland at surgery, and the 2017 removal of "atypical adenoma", are stated from general pathology knowledge.',
    'Craniopharyngioma: no approval that names this tumor was found for any BRAF or MEK blocker as of December 2026.',
    'Sella: the lung and kidney check in DICER1 syndrome, the direct arterial supply of the back lobe and the age lists in the sella map are general teaching, set beside the cited series.',
    'Sella: the criteria for IgG4 hypophysitis come from a review that reprints them.',
    'Sella: the response of germinoma to treatment is stated without numbers here; the germ cell topic holds the data.',
    'The shrinkage curve in the craniopharyngioma tool is a model drawn through the published median and range, not patient data.',
  ],
};
