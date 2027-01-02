import type { CaseFile, CaseStep, Domain, Fact, Flashcard, Question, Source, Topic } from '../types';

// Patterns, rosettes and dangerous mimics.
const S = (id: string, label: string, year: number, url: string, note?: string): Source => ({ id: `pt-${id}`, label, year, url, ...(note ? { note } : {}) });
const F = (title: string, body: string, src: string[], extra: Pick<Fact, 'varies' | 'updated'> = {}): Fact => ({ title, body, src: src.map((s) => `pt-${s}`), ...extra });
const Q = (topic: string, n: number, stem: string, choices: string[], answer: number, why: string, src: string[]): Question => ({ id: `${topic}-${n}`, topic, stem, choices, answer, why, src: src.map((s) => `pt-${s}`) });
const C = (topic: string, cards: [string, string][]): Flashcard[] => cards.map(([front, back], i) => ({ id: `fc-${topic}-${i + 1}`, topic, front, back }));
type D = [string, string, ('high' | 'low')?];
/** A case step. The first letter of a choice marks it: "+" correct, "-" not. */
const step = (prompt: string, rows: D[], choices: [string, string][]): CaseStep => ({
  prompt, ...(rows.length ? { data: rows.map(([label, value, flag]) => ({ label, value, ...(flag ? { flag } : {}) })) } : {}),
  choices: choices.map(([t, feedback]) => ({ text: t.slice(1), feedback, ...(t[0] === '+' ? { correct: true } : {}) })),
});
const K = (topic: string, n: number, title: string, setting: string, steps: CaseStep[], takeaway: string, src: string[]): CaseFile => ({ id: `case-${topic}-${n}`, topic, title, setting, steps, takeaway, src: src.map((s) => `pt-${s}`) });
const ABS = 'abstract only';

const sources: Source[] = [
  S('cb25', 'CBTRUS statistical report: primary brain and other CNS tumors in the United States, 2018 to 2022. Neuro Oncol 2025', 2025, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12527013'),
  S('cb22', 'CBTRUS statistical report: primary brain and other CNS tumors in the United States, 2015 to 2019. Neuro Oncol 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9533228', 'read in its table 5'),
  S('kid', 'Ostrom QT and others. CBTRUS and Pediatric Brain Tumor Foundation: childhood and adolescent brain tumors in the United States, 2014 to 2018. Neuro Oncol 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9447434'),
  S('who21', 'Louis DN and others. The 2021 WHO classification of tumors of the central nervous system: a summary. Neuro Oncol 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8328013'),
  S('sat', 'Civita P and others. Satellitosis, a crosstalk between neurons, vascular structures and neoplastic cells. Cancers 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7763100', 'review'),
  S('met', 'Neuropathology of brain metastases. Surg Neurol Int 2013', 2013, 'https://surgicalneurologyint.com/api/articles/by-slug/neuropathology-of-brain-metastases', 'review'),
  S('front', 'Berghoff AS and others. Invasion patterns in brain metastases of solid cancers. Neuro Oncol 2013', 2013, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3829586'),
  S('blue', 'College of American Pathologists case library. Small blue cell tumors of the brain: 2020 NP-B minisymposium', 2020, 'https://www.cap.org/member-resources/pathology-case-library/case-library-listing/2020-npb-minisymposium'),
  S('mini', 'College of American Pathologists case library. Mimickers of central nervous system neoplasms: 2020 NP-A minisymposium', 2020, 'https://cap.org/member-resources/pathology-case-library/case-library-listing/2020-npa-minisymposium'),
  S('npa1', 'College of American Pathologists case library. Tumefactive demyelination: 2020 NP-A, case 1', 2020, 'https://cap.org/member-resources/pathology-case-library/case-library-listing/2020-npa-01'),
  S('inf', 'College of American Pathologists case library. Infarct: 2017 NP-A, case 8', 2017, 'https://www.cap.org/member-resources/pathology-case-library/case-library-listing/2017-npa-08'),
  S('clear', 'Koperek O and others. Value and limits of immunohistochemistry in differential diagnosis of clear cell primary brain tumors. Acta Neuropathol 2004', 2004, 'https://link.springer.com/doi/10.1007/s00401-004-0856-9', ABS),
  S('clrev', 'Clear cell neoplasms and pseudoneoplastic lesions of the central nervous system. Semin Diagn Pathol 1997', 1997, 'https://profiles.wustl.edu/en/publications/clear-cell-neoplasms-and-pseudoneoplastic-lesions-of-the-central-/', ABS),
  S('panel', 'Boulagnon-Rombi C and others. Immunohistochemical approach to the differential diagnosis of meningiomas and their mimics. J Neuropathol Exp Neurol 2017', 2017, 'https://doi.org/10.1093/jnen/nlx008', ABS),
  S('egbm', 'Matsumura N and others. TERT promoter and BRAF V600E mutation in epithelioid glioblastoma. Neuropathology 2017', 2017, 'https://doi.org/10.1111/neup.12318', ABS),
  S('small', 'Perry A and others. Small cell astrocytoma: distinct from anaplastic oligodendroglioma. Cancer 2004', 2004, 'https://doi.org/10.1002/cncr.20625', ABS),
  S('ros', 'Wippold FJ and Perry A. Neuropathology for the neuroradiologist: rosettes. AJNR Am J Neuroradiol 2006', 2006, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7976948'),
  S('pal', 'Wippold FJ and others. Neuropathology for the neuroradiologist: palisades and pseudopalisades. AJNR Am J Neuroradiol 2006', 2006, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7977220'),
  S('retino', 'Das D and others. A new rosette in retinoblastoma. Indian J Ophthalmol 2014', 2014, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4065523', 'case report with review'),
  S('brat', 'Brat DJ and others. Pseudopalisades in glioblastoma are hypoxic and formed by an actively migrating cell population. Cancer Res 2004', 2004, 'https://doi.org/10.1158/0008-5472.can-03-2073', ABS),
  S('lin', 'Korshunov A and others. LIN28A immunoreactivity is a potent diagnostic marker of embryonal tumor with multilayered rosettes. Acta Neuropathol 2012', 2012, 'https://doi.org/10.1007/s00401-012-1068-3', 'page summary'),
  S('khan', 'Khan S and others. Clinical phenotypes and prognostic features of embryonal tumours with multi-layered rosettes. Lancet Child Adolesc Health 2021', 2021, 'https://doi.org/10.1016/S2352-4642(21)00245-5', ABS),
  S('tume', 'Lucchinetti CF and others. Clinical and radiographic spectrum of pathologically confirmed tumefactive multiple sclerosis. Brain 2008', 2008, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2442427'),
  S('radio', 'Rabelo NN and others. Differential diagnosis between neoplastic and non-neoplastic brain lesions in radiology. Arq Bras Neurocir 2016', 2016, 'https://www.thieme-connect.de/products/ejournals/html/10.1055/s-0035-1570362', 'review'),
  S('camelo', 'Camelo-Piragua S and others. Mutant IDH1-specific immunohistochemistry distinguishes diffuse astrocytoma from astrocytosis. Acta Neuropathol 2010', 2010, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2864729'),
  S('ster', 'Preoperative corticosteroids reduce diagnostic accuracy of stereotactic biopsies in primary CNS lymphoma: systematic review and meta-analysis. Neurosurgery 2024', 2024, 'https://doi.org/10.1227/neu.0000000000002944', ABS),
  S('austria', 'Influence of preoperative corticosteroid treatment on rate of diagnostic surgeries in primary CNS lymphoma: multicenter retrospective study. BMC Cancer 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8243818'),
  S('bruner', 'Bruner JM and others. Diagnostic discrepancies and their clinical impact in a neuropathology referral practice. Cancer 1997', 1997, 'https://pubmed.ncbi.nlm.nih.gov/9024718', ABS),
  S('capper', 'Capper D and others. DNA methylation-based classification of central nervous system tumours. Nature 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6093218'),
  S('jaun', 'Jaunmuktane Z and others. Methylation array profiling of adult brain tumours: diagnostic outcomes in a large, single centre. Acta Neuropathol Commun 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6381711'),
  S('pick', 'Pickles JC and others. DNA methylation-based profiling for paediatric CNS tumour diagnosis and treatment: a population-based study. Lancet Child Adolesc Health 2020', 2020, 'https://doi.org/10.1016/S2352-4642(19)30342-6', ABS),
  S('fou', 'Fouladi M and others. Clear cell ependymoma: a clinicopathologic and radiographic analysis of 10 patients. Cancer 2003', 2003, 'https://doi.org/10.1002/cncr.11783', ABS),
  S('avm', 'Raz E and others. 29 year-old man with new onset seizures. Brain Pathol 2013', 2013, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8028917', 'case report'),
  S('avm2', 'Lai G and others. Arteriovenous malformation within an IDH1-mutated anaplastic oligodendroglioma. Surg Neurol Int 2015', 2015, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4496836', 'case report with review'),
  S('cd34', 'Blümcke I and others. The CD34 epitope is expressed in neoplastic and malformative lesions associated with chronic, focal epilepsies. Acta Neuropathol 1999', 1999, 'https://doi.org/10.1007/s004010051017', ABS),
  S('absc', 'Jenks JD and Benson CA. Early cerebritis resulting in a first-time seizure in an otherwise healthy young man. Infect Dis Clin Pract 2016', 2016, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5102392', 'case report with review'),
  S('smarce', 'Smith MJ and others. SMARCE1 mutation screening in classification of clear cell meningiomas. Histopathology 2017', 2017, 'https://doi.org/10.1111/his.13135', ABS),
  S('germ', 'Pal R and others. Intracranial germinoma masquerading as secondary granulomatous hypophysitis. Neuroendocrinology 2020', 2020, 'https://doi.org/10.1159/000501886', ABS),
];

/* ───────────── patterns ───────────── */
const patterns: Topic = {
  id: 'patterns', name: 'Read the pattern first', short: 'Patterns', pillar: 'bench', hue: 240, icon: 'GitBranch',
  oneLiner: 'At low power ask how the lesion is built. Ten patterns, each with its own short list and its own first two stains.',
  bigIdeas: [
    'Pattern first, cell second, stain third. The pattern picks the short list, so the stains answer a question.',
    'The edge is the strongest clue at low power: infiltrating or pushing.',
    'Age and place cut the list before the glass is on the stage.',
    'Cells hugging neurons support a glioma, but reactive cells, lymphoma and small cell carcinoma do it too.',
    'Two patterns in one tumor are normal. Follow the one that costs most if you miss it.',
    'When the piece is small, a descriptive diagnosis with a list of what is excluded beats a wrong name.',
  ],
  tools: ['pattern-sorter', 'edge-reader', 'age-site-map'],
  facts: [
    F('Words this topic uses', '- Pattern: how cells, fibers and vessels are laid out at low power\n- Infiltrating: tumor cells stand between living neurons and axons\n- Pushing: the tumor displaces brain and ends at a line\n- Epithelioid: plump cells with visible borders, like an epithelium\n- Pleomorphic: nuclei that differ much in size and shape\n- Embryonal: made of primitive cells\n- Secondary structures of Scherer: tumor cells lined up along something that was there before, such as neurons, vessels or the pia\n- Prior: how likely a diagnosis is before you look', ['sat', 'who21']),
    F('Why the pattern comes first', 'A tumor inherits its layout from how its cells move, stick and call vessels. Glioma cells crawl through brain, so they leave it standing. Carcinoma cells stick together, so they push it away.\nWork in this order:\n- Request form: age, place, MRI, earlier treatment\n- Low power: pattern and edge\n- High power: cell, mitoses, necrosis, vessels\n- Two or three stains that split the short list', ['met', 'sat']),
    F('1. Infiltrating', 'Dark angular nuclei lie between neurons and axons. Neurofilament shows axons running through the lesion.\nScherer structures: satellites round neurons, rows under the pia, files along vessels and white matter tracts. Satellites round neurons are described in more than 90% of diffuse gliomas.\nNext: IDH1 R132H, ATRX, then H3 in the midline or in a child. Topics: [[astrocytoma]], [[oligodendroglioma]], [[glioblastoma]], [[midline-glioma]].', ['sat', 'who21']),
    F('Satellites do not prove a glioma', 'Cells also crowd round neurons in normal young and aged brain, in active MS plaques, in lymphoma and in small cell carcinoma. Reactive satellites are mostly microglia with bland or rod-shaped nuclei. Judge the nucleus of the satellite, then stain it.', ['sat'], { updated: 'Corrects the old app' }),
    F('2. Solid with a sharp edge', 'Packed cells stop at a line, and the brain outside is reactive. Think of metastasis, ependymoma, meningioma, schwannoma, hemangioblastoma, pilocytic astrocytoma.\nSharp is a tendency. In an autopsy series of 57 metastases 51% had a sharp edge, 18% crept along vessels and 32% seeped in loosely.\nNext: GFAP, keratin and SSTR2A split glia, carcinoma and meninges. Topics: [[metastasis]], [[ependymoma]], [[meningioma]].', ['met', 'front']),
    F('3. Almost normal', 'The layout of the brain is kept, yet the MRI shows a lesion. Four answers:\n- The needle missed: ask where the sample came from\n- Edge of a diffuse glioma: IDH1 R132H finds single cells. In one early series it marked 0 of 20 reactive cases and 9 of 21 low-grade astrocytomas, so a negative stain excludes little\n- Gliosis, infarct edge, demyelination\n- Disease that needs its own stain: [[alzheimer]], [[malformations]]', ['camelo', 'mini']),
    F('4. Clear cell', 'Round nuclei in empty bodies. Place sorts them:\n- Hemisphere: [[oligodendroglioma]], clear cell [[ependymoma]], DNT\n- Ventricle: [[neurocytoma]]\n- Dura: clear cell [[meningioma]]\n- Cerebellum: hemangioblastoma against kidney cancer\n- Pineal or sella: germinoma\nAlso infarct, vessel malformation and macrophages.\nIn 30 tumors NeuN marked over 90% of the cells in neurocytoma. EMA gave dots in oligodendroglioma and ependymoma, rings in ependymoma. In small samples these stains mislead.', ['clear', 'clrev']),
    F('5. Small blue cells', 'Crowded dark nuclei, almost no cell body.\n- Child: [[medulloblastoma]], [[atrt]], ETMR, pineoblastoma, choroid plexus carcinoma, Ewing sarcoma\n- Adult: small cell carcinoma, lymphoma, melanoma, small cell glioblastoma, sarcoma, solitary fibrous tumor\n- No tumor: normal granule cells of the cerebellum on frozen section or smear\nUnder 3 years think of AT/RT first and use INI1 freely. The nuclei of vessels and lymphocytes must stay positive: they are the control.', ['blue']),
    F('6. Spindle cells', 'Long nuclei in bundles. Three stains split the common ones at the dura and the nerve roots:\n- SOX10 in nearly every nucleus: [[schwannoma]]\n- SSTR2A: [[meningioma]]\n- STAT6 in the nucleus: solitary fibrous tumor\nIn the brain itself add GFAP for gliosarcoma and pilocytic astrocytoma, and SOX10 with HMB45 for melanoma. S100 alone is a trap: glia stain with it, and so do some meningiomas.', ['panel', 'met', 'blue']),
    F('7 and 8. Epithelioid or papillary, and giant cell', 'Plump cells with borders, in nests or round vessels:\n- Keratin plus an organ marker: TTF-1 lung, GATA3 breast, PAX8 kidney, CDX2 bowel\n- SOX10: melanoma, pigmented or not\n- BRAF V600E: epithelioid glioblastoma carries it in more than half of cases\nGiant, many-shaped nuclei look worse than they behave in [[pxa]], [[sega]] and ganglioglioma. Count mitoses and look for necrosis before you grade.', ['met', 'egbm']),
    F('9 and 10. Inflammatory, and necrotic', 'Inflammation in front:\n- Foamy macrophages: put the word glioma on hold. Think of demyelination or infarct\n- Granulomas near the midline of a child: OCT3/4 for germinoma\n- Plasma cells at the dura: SSTR2A for meningioma\nNecrosis in front: read its border. A fence of tumor nuclei means high-grade glioma. Glassy vessel walls and calcium mean radiation. Pus means abscess. Ghost neurons and macrophages mean infarct. See [[dangerous-mimics]].', ['mini', 'germ', 'inf']),
    F('Age and place, in numbers', 'Median age (middle half) in the United States, 2018 to 2022:\n- ETMR 2 (1 to 3)\n- Medulloblastoma, group 3 or 4: 8 (4 to 12)\n- Ependymoma with ZFTA fusion 12 (4 to 26)\n- H3 K27M midline glioma 16 (8 to 32)\n- IDH-mutant astrocytoma 38 (30 to 51)\n- Oligodendroglioma 45 (35 to 56)\n- Glioblastoma 66 (57 to 73)\nFrom the years 2015 to 2019: pilocytic astrocytoma 11, pituitary tumors 51, meningioma 67, lymphoma 67.\nAt 0 to 4 years 17% of tumors are embryonal and 20% pilocytic. At 15 to 19 years 33% are pituitary tumors and under 3% embryonal.', ['cb25', 'cb22', 'kid'], { updated: 'Updated 2025' }),
    F('What the report says when the pattern is all you have', '- Name the pattern and the cell: "infiltrating glioma", "high-grade small blue cell tumor"\n- List what the stains exclude, with their controls\n- Say what is missing: too small, crushed, edge only\n- Add NOS when the deciding test was not done, NEC when it was done and fits no entity\n- Name the next step: sequencing, methylation, a second sample\nCrushed nuclei are smeared and dark. Do not grade or name a tumor from crushed tissue alone.', ['who21', 'mini']),
  ],
  traps: [
    'Calling glioma because cells sit round neurons. Microglia, lymphoma and small cell carcinoma do that too.',
    'Ordering fifteen stains because no pattern was named.',
    'Using S100 to find melanoma in the brain. Glia are positive.',
    'Reading granule cells of normal cerebellum as a small blue cell tumor on frozen section.',
    'Skipping INI1 because the child "has a medulloblastoma".',
    'Taking a missed target for a low-grade glioma. Ask for the needle track on the scan.',
  ],
};
const patternsQ: Question[] = [
  Q('patterns', 1, 'A 62-year-old man has a 3 cm mass at the gray-white junction. At low power, packed cells with visible borders end at a line. The brain outside holds plump, evenly spaced astrocytes. Which stain is the best first step?', ['IDH1 R132H', 'Keratin', 'Synaptophysin', 'STAT6'], 1, 'Cells with borders, a pushing edge and this place at this age mean carcinoma until proven otherwise, and keratin answers it. IDH1 R132H suits an infiltrating lesion, and STAT6 suits a spindle cell tumor of the dura.', ['met']),
  Q('patterns', 2, 'A needle biopsy of the frontal lobe shows nearly normal cortex. Small nuclei crowd round some neurons. Which statement is right?', ['Satellites round neurons prove an infiltrating glioma', 'Satellites occur only in oligodendroglioma', 'Satellites can be microglia, so judge and stain their nuclei', 'Satellites exclude lymphoma and small cell carcinoma'], 2, 'Cells hug neurons in most diffuse gliomas, but also in normal aged brain, active MS plaques, lymphoma and small cell carcinoma. Reactive satellites are mostly microglia. The pattern raises the question, and nuclear atypia with IDH or other stains answers it.', ['sat']),
  Q('patterns', 3, 'A 14-month-old girl has a tumor of the posterior fossa. The slide shows small dark cells, some with more cell body and a nucleolus. Synaptophysin is patchy. Which stain must not be missed?', ['INI1', 'TTF-1', 'STAT6', 'CD138'], 0, 'Under 3 years a small blue cell tumor is an AT/RT until INI1 is seen in the nuclei. Its stain pattern is mixed, so patchy synaptophysin does not settle on medulloblastoma. TTF-1, STAT6 and CD138 answer questions nobody asks at this age and place.', ['blue']),
  Q('patterns', 4, 'A 27-year-old woman has a mass in the lateral ventricle near the foramen of Monro. Sheets of round nuclei with clear halos lie between fine vessels. NeuN marks nearly every nucleus. What is it?', ['Oligodendroglioma', 'Clear cell ependymoma', 'Germinoma', 'Central neurocytoma'], 3, 'NeuN marked over 90% of cells in central neurocytoma and separated it from oligodendroglioma and clear cell ependymoma. The ventricle fits as well. Oligodendroglioma looks the same on H&E but grows through the hemisphere and carries an IDH mutation.', ['clear']),
  Q('patterns', 5, 'A spindle cell tumor sits at the cerebellopontine angle. S100 is positive in about a third of the cells. SOX10 is negative and SSTR2A is strong along the membranes. Diagnosis?', ['Schwannoma', 'Solitary fibrous tumor', 'Fibrous meningioma', 'Spindle cell melanoma'], 2, 'SSTR2A with negative SOX10 makes this a fibrous meningioma. S100 in part of the cells is the trap that leads to schwannoma, where SOX10 marks nearly every nucleus. Solitary fibrous tumor would show STAT6 in the nucleus, and melanoma SOX10.', ['panel']),
  Q('patterns', 6, 'Which statement about the edge of brain metastases fits the autopsy data?', ['About half end at a sharp line; the rest creep along vessels or seep in', 'All end at a sharp line, so a loose edge safely excludes a metastasis', 'None respects a border', 'Only kidney cancer has a sharp edge'], 0, 'In 57 patients 51% had a sharp edge, 18% followed vessels and 32% were diffuse. A loose edge therefore does not exclude carcinoma, and small cell carcinoma and melanoma are known for creeping along vessels. Keratin and SOX10 settle the doubt.', ['front', 'met']),
  Q('patterns', 7, 'A surgeon sends a frozen section from the cerebellum of a 9-year-old. You see a dense sheet of tiny round dark nuclei without mitoses, next to a row of large pink cells. What now?', ['Report medulloblastoma', 'Report lymphoma', 'Ask for INI1 on the frozen section', 'Report normal granule cell layer'], 3, 'The row of large cells is the Purkinje layer, so the sheet is the normal granule cell layer. It is a listed mimic of small blue cell tumors on frozen section and smear. Uniform tiny nuclei without mitoses and a kept layer order give it away.', ['blue']),
];
const patternsC = C('patterns', [
  ['Infiltrating pattern', 'Tumor cells between living neurons and axons. Proof: neurofilament shows axons inside the lesion.'],
  ['Secondary structures of Scherer', 'Tumor cells lined up along neurons, vessels, white matter tracts or the pia: growth that depends on tissue already there.'],
  ['How specific are satellites round neurons?', 'Not specific. Seen in over 90% of diffuse gliomas, but also in normal aged brain, active MS, lymphoma and small cell carcinoma.'],
  ['Edge of brain metastases at autopsy (57 patients)', '51% sharp, 18% along vessels, 32% diffuse.'],
  ['Small blue cell tumor under 3 years', 'AT/RT first. INI1 in every case; vessel nuclei are the control.'],
  ['Three stains for a spindle cell tumor at the dura', 'SOX10 schwannoma, SSTR2A meningioma, STAT6 solitary fibrous tumor.'],
  ['Why not S100 for melanoma in the brain?', 'Glia are S100 positive. Use SOX10 with HMB45 or Melan-A, and remember glia also carry SOX10.'],
  ['Clear cells in the lateral ventricle of a young adult', 'Central neurocytoma: synaptophysin, and NeuN in most nuclei.'],
  ['NOS against NEC', 'NOS: the deciding test was not done. NEC: it was done and the result fits no entity.'],
  ['Median age of glioblastoma and of IDH-mutant astrocytoma', '66 and 38 years.'],
]);
const patternsK: CaseFile[] = [
  K('patterns', 1, 'Fried eggs in an eight-year-old', 'Pediatric neurosurgery. A boy of 8 with seizures and a cystic mass with an enhancing nodule in the left frontal lobe.', [
    step('Before the slide: what do age and place already tell you?', [['Age', '8 years'], ['Place', 'Frontal lobe, cyst with a solid nodule'], ['Edge on MRI', 'Sharp']], [
      ['-An oligodendroglioma is the usual clear cell tumor of this place', 'The median age of oligodendroglioma is 45, and the middle half lies between 35 and 56. In a child it is a rare diagnosis that needs proof.'],
      ['+Ependymoma and low-grade glioneuronal tumors lead the list', 'Right. Ependymoma with a ZFTA fusion has a median age of 12 and grows in the hemisphere.'],
      ['-Metastasis is the first thought for any solid nodule', 'True in a 60-year-old. In a child of 8 without a known cancer it comes far down.'],
    ]),
    step('H&E: sheets of round nuclei with clear halos and fine branching vessels. Which place on the slide do you search for?', [['Cells', 'Round, even, clear halo'], ['Mitoses', '4 per mm²', 'high']], [
      ['+A vessel in a pink zone, and the edge', 'Right. A pseudorosette and a pushing edge are the two clues that oligodendroglioma lacks.'],
      ['-Microcalcifications in the cortex beside it', 'They occur in both tumors and split nothing.'],
      ['-The chicken-wire vessels', 'Both tumors have them, as do neurocytoma and small cell glioblastoma.'],
    ]),
    step('You find two pseudorosettes, and the tumor ends at a line. Which two stains?', [['Pseudorosettes', '2 on the slide']], [
      ['-Synaptophysin and CD34', 'Useful for glioneuronal tumors, but the pseudorosettes already point elsewhere.'],
      ['-Keratin and PAX8', 'These look for kidney cancer, which a child of 8 does not have.'],
      ['+EMA and L1CAM', 'Right. EMA shows dots and tiny rings, and L1CAM stands in for the ZFTA fusion.'],
    ]),
    step('What goes into the report?', [['EMA', 'Dots and rings'], ['L1CAM', 'Strong, diffuse', 'high'], ['IDH1 R132H', 'Negative']], [
      ['-Oligodendroglioma, IDH-wildtype', 'This diagnosis no longer exists. Without an IDH mutation and 1p/19q codeletion the name cannot be used.'],
      ['+Supratentorial ependymoma, clear cell pattern; ZFTA test to follow', 'Right. Clear cell is a pattern now. The fusion gives the type.'],
      ['-Clear cell tumor, benign', 'Mitoses and the likely ZFTA fusion speak against benign, and the word helps nobody to plan treatment.'],
    ]),
  ], 'Clear cells plus a child plus a sharp edge: look for a vessel in a pink zone. In ten children with clear cell ependymoma three had first been called something else, two of them oligodendroglioma.', ['fou', 'cb25', 'clear', 'who21']),
  K('patterns', 2, 'Three weeks of headache at 64', 'Neurosurgery sends a needle biopsy. A woman of 64 with a ring-enhancing mass in the right parietal lobe. No known cancer.', [
    step('Low power: dark crowded cells, necrosis, and a border where the cells run along small vessels into the brain. What is the pattern?', [['Nuclei', 'Small, dark, molded against each other'], ['Cell bodies', 'Hardly visible'], ['Necrosis', 'Present', 'high']], [
      ['+Small blue cell tumor with spread along vessels', 'Right. Name both features: each keeps several tumors on the list.'],
      ['-Infiltrating glioma: the spread along vessels proves it', 'Too early. Small cell carcinoma and lymphoma also leave the main mass along vessels.'],
      ['-Solid carcinoma with a sharp edge', 'The edge is not sharp, and the cells show no borders.'],
    ]),
    step('Which short panel splits the adult list best?', [], [
      ['-LIN28A, INI1, beta-catenin, YAP1, GAB1 and p53', 'This is the panel for a small child.'],
      ['-S100, vimentin and CD56', 'All three are positive in several candidates, so they split little.'],
      ['+Keratin, synaptophysin, CD20, OLIG2 and SOX10', 'Right: small cell carcinoma, lymphoma, small cell glioblastoma and melanoma each have a marker here.'],
    ]),
    step('Keratin gives dots beside the nuclei. Synaptophysin is positive, OLIG2, CD20 and SOX10 are negative. TTF-1 is positive. Reading?', [['Keratin', 'Dot-like', 'high'], ['TTF-1', 'Positive', 'high'], ['OLIG2', 'Negative in tumor, positive in trapped glia']], [
      ['-Medulloblastoma of the adult, SHH type', 'Wrong place, and keratin dots with TTF-1 do not fit.'],
      ['+Metastatic small cell carcinoma', 'Right. TTF-1 supports the lung but is not proof of it in a small cell carcinoma.'],
      ['-Small cell glioblastoma', 'OLIG2 would be positive in the tumor cells and keratin dots absent.'],
    ]),
    step('What do you tell the team on the same day?', [], [
      ['-Wait for the methylation array before you call', 'The stains answered the question. Waiting delays the search for the primary.'],
      ['-Recommend a second operation to look for a low-grade glioma part', 'There is no glioma here to grade.'],
      ['+Carcinoma is proven; image the chest, abdomen and pelvis', 'Right. In up to 16% of brain metastases the primary stays unknown, but a chest scan answers most.'],
    ]),
  ], 'Small blue cells in an adult: keratin, synaptophysin, CD20, OLIG2 and a melanocytic marker in one round. The edge alone does not separate glioma from small cell carcinoma.', ['blue', 'met', 'small', 'front']),
];

/* ───────────── rosettes ───────────── */
const rosettes: Topic = {
  id: 'rosettes', name: 'Rosettes and palisades', short: 'Rosettes', pillar: 'bench', hue: 300, icon: 'Ribbon',
  oneLiner: 'Cells in a ring are only half the picture. What fills the middle gives the rosette its name and the tumor its short list.',
  bigIdeas: [
    'Look at the middle first: felt, a real hole, a vessel, or dead tissue.',
    'Then the cells: primitive and dark, round and even, or ependymal.',
    'Then count rows. Three or more rows of primitive cells round a hole are a multilayered rosette.',
    'A missing rosette excludes nothing: only about a third of medulloblastomas show Homer Wright rosettes.',
    'A palisade is a row, not a ring. Ask whether the zone beside it is living, dead or a wall.',
    'A rosette is a clue, never a diagnosis. Place, age and two stains finish the job.',
  ],
  tools: ['rosette-quiz', 'rosette-builder', 'palisade-compare'],
  facts: [
    F('Words this topic uses', '- Rosette: cells in a halo or spoke wheel round a central hub\n- True rosette: the hub belongs to the tumor, as a hole or a felt of its own processes\n- Pseudorosette: the hub is borrowed, mostly a vessel\n- Lumen: a real hole with a clean inner edge\n- Neuropil: the pink felt of fine nerve cell processes\n- Palisade: nuclei standing side by side in a row\n- Pseudopalisade: a row of tumor nuclei round dead tissue\n- Fleurette: a small bouquet of cells with pink club-shaped ends, shaped like photoreceptors', ['ros', 'pal', 'retino']),
    F('What the ring is trying to be', 'Each rosette copies a structure of the developing brain or eye.\n- Homer Wright: young neurons sending processes into a shared felt\n- Ependymal: the lining of a ventricle\n- Flexner-Wintersteiner and fleurette: photoreceptors\n- Multilayered: the early neural tube\nThat is why the middle tells you more than the ring.', ['ros', 'retino']),
    F('Homer Wright rosette', 'Middle: a small core of pink felt, no hole, no vessel. Ring: dark primitive nuclei.\nTumors: medulloblastoma, and other tumors of primitive nerve cells.\nOnly about one third of medulloblastomas have them, so their absence says nothing. Synaptophysin stains the core. Topic: [[medulloblastoma]].', ['ros'], { updated: 'Corrects the old app' }),
    F('Flexner-Wintersteiner rosette and fleurettes', 'Middle: a tiny real lumen with small cell tufts poking in, no felt. Alcian blue stains the lumen.\nTumors: retinoblastoma above all, then pineoblastoma and medulloepithelioma.\nFleurettes go one step further toward a photoreceptor. They are found in 15 to 20% of retinoblastomas. In a child with a pineal tumor and such rosettes, ask about the eyes and the RB1 gene. Topic: [[pineal]].', ['ros', 'retino']),
    F('True ependymal rosette', 'Middle: a clean empty lumen, often with cilia, lined by even cells like a small ventricle. Stretched out it is called an ependymal canal.\nTypical of ependymoma, yet only a minority show it: the best differentiated ones, mostly below the tentorium. EMA draws the inner edge. Topic: [[ependymoma]].', ['ros']),
    F('Perivascular pseudorosette', 'Middle: a vessel. Around it a pink zone without nuclei, made of cell processes that run to its wall.\nFound in most ependymomas of any grade. Also in medulloblastoma, central neurocytoma, pilomyxoid astrocytoma and less often glioblastoma. So it is sensitive and not specific.\nGFAP fills the zone in ependymoma, synaptophysin fills it in neurocytoma.', ['ros']),
    F('Neurocytic and pineocytomatous rosettes', 'Middle: a wide, uneven island of felt, bigger than a Homer Wright core. Ring: bland round nuclei without mitoses.\nThe two look alike, so the place names them: ventricle for [[neurocytoma]], pineal gland for pineocytoma. Synaptophysin floods the island.\nIn the pineal gland, compare with normal gland: lobules with septa are normal, large felt rosettes are tumor.', ['ros']),
    F('Multilayered rosette', 'Middle: a round or slit-like lumen with a clean inner edge. Ring: several rows of primitive nuclei with many mitoses, often floating in felt.\nTumor: embryonal tumor with multilayered rosettes (ETMR). LIN28A was positive in 37 of 37, and 144 of 159 (91%) had the C19MC change. Median survival was about 26 months.\nAT/RT can stain in spots, so confirm with C19MC or DICER1. Topic: [[rare-embryonal]].', ['lin', 'khan'], { updated: 'Updated 2021' }),
    F('Verocay body and the living palisade', 'Two rows of Schwann cell nuclei face each other across a band without nuclei. The band is alive: it is packed cell processes.\nIt points to [[schwannoma]] but does not prove it. Palisades also appear in fibrous meningioma and other spindle cell tumors. SOX10 in every nucleus is the proof.', ['pal']),
    F('Pseudopalisade: a row that is leaving', 'The middle is necrosis. Tumor nuclei crowd at its border because the cells flee the lack of oxygen. They carry a strong hypoxia signal, divide 5 to 50% less than cells nearby, and die 6 to 20 times more often.\nIn a diffuse astrocytic glioma it marks the highest grade. Topic: [[glioblastoma]].', ['brat', 'pal']),
    F('Other rows worth knowing', '- Peripheral palisade: tall nuclei along the outer edge of an epithelial island, as in adamantinomatous [[craniopharyngioma]]\n- Rhythmic palisades, once called spongioblastic: waves of parallel nuclei in medulloblastoma, pilocytic astrocytoma, oligodendroglioma or ependymoma. A pattern, no entity\n- Nests: in germinoma the tumor cells fill the middle and lymphocytes line the walls. Nothing is arranged round a hub', ['pal']),
    F('Children and adults', 'In a child a rosette means an embryonal tumor or ependymoma until shown otherwise:\n- Under 3 years, hemisphere, many rows: ETMR\n- Cerebellum, felt core: medulloblastoma\n- Fourth ventricle, vessel in the middle: ependymoma\n- Pineal region, tiny lumen: pineoblastoma\nIn a young adult with bland cells think of neurocytoma and pineocytoma.\nOlder papers speak of PNET. That name left the classification, so translate it to an entity of today.', ['ros', 'khan', 'who21']),
    F('Pitfalls, and what the report says', '- A cut beside the vessel turns a pseudorosette into a "felt core". Look at the next level\n- A slanting cut adds false rows\n- Normal ependyma caught in a tumor looks like a true rosette\n- A capillary in a felt core makes it a pseudorosette\nReport the rosette as a finding: "ependymal tumor with perivascular pseudorosettes". The diagnosis needs the cell, the place and the stains.', ['ros', 'pal']),
  ],
  traps: [
    'Naming the rosette by the cells and never looking at the middle.',
    'Calling every ring round a vessel an ependymoma.',
    'Excluding medulloblastoma because there are no rosettes.',
    'Mixing up Homer Wright (felt) and Flexner-Wintersteiner (a real hole).',
    'Calling a Verocay band necrosis. It is living tissue without nuclei.',
    'Writing PNET in a report.',
  ],
};
const rosettesQ: Question[] = [
  Q('rosettes', 1, 'A cerebellar tumor in a 7-year-old shows rings of dark nuclei round small cores of pink felt. There is no hole and no vessel in the middle. What is this structure?', ['Flexner-Wintersteiner rosette', 'Perivascular pseudorosette', 'True ependymal rosette', 'Homer Wright rosette'], 3, 'A felt core without a hole, ringed by primitive cells, is a Homer Wright rosette. Flexner-Wintersteiner and ependymal rosettes have a real lumen, and a pseudorosette has a vessel in the middle.', ['ros']),
  Q('rosettes', 2, 'A trainee doubts the diagnosis of medulloblastoma because no Homer Wright rosettes are found. What is the best answer?', ['They are found in about a third of cases', 'They must be present somewhere in every case', 'They occur only in adults', 'They point to ependymoma'], 0, 'Homer Wright rosettes appear in only about one third of medulloblastomas, so their absence does not count against it. Synaptophysin, kept INI1 and the group stains carry the diagnosis. Ependymoma shows vessel-centered pseudorosettes instead.', ['ros']),
  Q('rosettes', 3, 'A 2-year-old has a parietal mass. Five rows of dark nuclei surround slit-like lumens, with broad areas of neuropil between them. Which result confirms the diagnosis?', ['IDH1 R132H mutation', 'H3 K27M mutation', 'C19MC alteration', 'BRAF V600E mutation'], 2, 'Multilayered rosettes in neuropil in a small child mean ETMR. The C19MC change was present in 91% of tumors, and DICER1 explains most of the others. LIN28A is a sensitive screen, and the other three markers belong to gliomas.', ['lin', 'khan']),
  Q('rosettes', 4, 'A fourth ventricle tumor shows vessels with a pink zone free of nuclei around them. Which statement about this finding is correct?', ['It is specific for ependymoma', 'It occurs only in low-grade tumors', 'It is found in a minority of ependymomas, and only in the best differentiated', 'Most ependymomas show it, and several other tumors do too'], 3, 'The perivascular pseudorosette is sensitive but not specific: most ependymomas of any grade have it, and so do some neurocytomas, medulloblastomas and glioblastomas. The third choice describes the true ependymal rosette with its clean lumen.', ['ros']),
  Q('rosettes', 5, 'A spindle cell tumor of the cerebellopontine angle shows two rows of nuclei facing each other across a pink band without nuclei. What is the pink band made of?', ['Necrosis with dying nuclei', 'Schwann cell processes', 'Neuropil', 'Amyloid'], 1, 'This is a Verocay body, and its band is living tissue: cell processes of Schwann cells. Necrosis in the middle would make it a pseudopalisade, with crumbs of dying nuclei. Neuropil fills neuronal rosettes, not this tumor of the nerve.', ['pal']),
  Q('rosettes', 6, 'A 30-year-old has a pineal tumor of small bland cells round wide, irregular islands of felt. Mitoses are absent. Synaptophysin is strong. Which name fits the rosettes?', ['Homer Wright', 'Flexner-Wintersteiner', 'Pineocytomatous', 'Multilayered'], 2, 'Wide uneven felt cores with bland cells in the pineal gland are pineocytomatous rosettes. Homer Wright cores are smaller and ringed by primitive dividing cells. The same picture in the lateral ventricle would be called neurocytic.', ['ros']),
  Q('rosettes', 7, 'Why do tumor nuclei crowd round necrosis in glioblastoma?', ['They divide faster there than anywhere else', 'They migrate away from hypoxic tissue', 'They are macrophages', 'They build a new vessel wall'], 1, 'The pseudopalisade is a front of hypoxic cells on the move. They divide less than their neighbors and die more often, so growth does not explain the crowding. Vessels sprout in answer to their signals but further out.', ['brat']),
];
const rosettesC = C('rosettes', [
  ['First question at any rosette', 'What fills the middle: felt, a real lumen, a vessel or dead tissue?'],
  ['Homer Wright rosette', 'Small neuropil core, no lumen, primitive cells. Medulloblastoma (about a third of cases) and other neuroblastic tumors.'],
  ['Flexner-Wintersteiner rosette', 'Tiny real lumen with cell tufts inside. Retinoblastoma, pineoblastoma, medulloepithelioma.'],
  ['Fleurette', 'Bouquet of cells with pink club-shaped ends: photoreceptor differentiation. In 15 to 20% of retinoblastomas.'],
  ['True ependymal rosette', 'Clean empty lumen lined like a ventricle. Typical of ependymoma, present in a minority.'],
  ['Perivascular pseudorosette', 'Vessel, pink zone without nuclei, then nuclei. Most ependymomas, but not specific.'],
  ['Multilayered rosette', 'Three or more rows of primitive nuclei round a lumen: ETMR. LIN28A, then C19MC.'],
  ['Neurocytic against pineocytomatous rosette', 'Same look: wide uneven felt core, bland cells. Ventricle: neurocytoma. Pineal gland: pineocytoma.'],
  ['Verocay body', 'Two rows of Schwann cell nuclei with a living band of processes between them.'],
  ['Pseudopalisade', 'Tumor nuclei crowded round necrosis: hypoxic cells moving away. Marks a high-grade glioma.'],
]);
const rosettesK: CaseFile[] = [
  K('rosettes', 1, 'Rings in a toddler', 'Pediatric neuro-oncology. A girl of 20 months with vomiting and a large right frontal mass with little edema.', [
    step('The smear shows crowds of small dark cells. Low power of the H&E: dark clusters floating in pale pink felt. What do you look for next?', [['Age', '20 months'], ['Place', 'Right frontal lobe'], ['Mitoses', 'Many', 'high']], [
      ['-Psammoma bodies and meningothelial whorls', 'Nothing here suggests the meninges.'],
      ['+The middle of the rings, and the rows', 'Right. The hub and the row count name the rosette.'],
      ['-A Purkinje cell layer', 'That would matter in a cerebellar sample.'],
    ]),
    step('Slit-like lumens, each ringed by four to six rows of nuclei. Name it.', [['Middle', 'Real lumen, crisp inner edge'], ['Rows', '4 to 6', 'high']], [
      ['-Homer Wright rosettes', 'Their middle is felt without a hole.'],
      ['-True ependymal rosettes', 'One row of even cells would line the lumen.'],
      ['+Multilayered rosettes', 'Right: several rows of primitive cells round a real lumen.'],
    ]),
    step('Which pair of stains is most useful now?', [], [
      ['+LIN28A and INI1', 'Right. LIN28A supports ETMR, and INI1 excludes AT/RT at this age.'],
      ['-GFAP and EMA', 'They explore ependymoma, which has one row of bland cells.'],
      ['-TTF-1 and keratin', 'A metastasis of carcinoma at 20 months is not a realistic thought.'],
    ]),
    step('LIN28A is diffuse and strong, INI1 is kept. How do you finish?', [['LIN28A', 'Diffuse, strong', 'high'], ['INI1', 'Kept']], [
      ['-Sign out as PNET, grade 4', 'PNET left the classification in 2016.'],
      ['-Sign out as ETMR; diffuse LIN28A alone is enough proof', 'AT/RT can stain in spots, and the C19MC or DICER1 result belongs to the diagnosis.'],
      ['+Call it ETMR-type embryonal tumor and order C19MC', 'Right. If C19MC is normal, test DICER1, which can be a germline finding.'],
    ]),
  ], 'Count the rows and look at the hub. Several rows round a real lumen in a small child is ETMR, and the report needs the C19MC result.', ['lin', 'khan', 'ros', 'who21']),
  K('rosettes', 2, 'Pink zones in the ventricle', 'Neurosurgery. A man of 29 with headaches and a mass in the lateral ventricle attached to the septum.', [
    step('H&E: round even nuclei, and vessels with pink zones free of nuclei. The trainee writes "ependymoma". Your answer?', [['Place', 'Lateral ventricle, at the septum'], ['Mitoses', 'None found']], [
      ['-Agreed: pseudorosettes are specific', 'They are found in several tumors, including central neurocytoma.'],
      ['+Possible, but the place and the cells also fit a neurocytoma', 'Right. Young adult, septum, bland round nuclei.'],
      ['-No: an ependymoma never grows inside a ventricle of an adult', 'They do, most often in the fourth ventricle.'],
    ]),
    step('In other fields the nuclei ring wide, uneven islands of felt without a vessel. What does that add?', [['Islands', 'Wide, irregular, no lumen']], [
      ['-They are Homer Wright rosettes, so the tumor is embryonal', 'Too wide, and the cells are bland without mitoses.'],
      ['-They are necrosis', 'Necrosis is smudged and holds crumbs of nuclei.'],
      ['+Neurocytic rosettes: neuronal tissue made by the tumor', 'Right. Ependymal tumors do not build neuropil islands.'],
    ]),
    step('Which stains prove it?', [], [
      ['+Synaptophysin and NeuN, with GFAP', 'Right. Synaptophysin floods the islands, and NeuN marks most nuclei. GFAP shows only trapped astrocytes.'],
      ['-EMA alone', 'A negative EMA excludes little.'],
      ['-IDH1 R132H and ATRX, then 1p/19q', 'They look for a diffuse glioma, a fair second thought but no proof of neurons.'],
    ]),
    step('Synaptophysin is strong in the islands and the pink zones, NeuN is positive, GFAP is negative in tumor cells. Report line?', [['Synaptophysin', 'Strong', 'high'], ['NeuN', 'Most nuclei', 'high'], ['Ki-67', '1%']], [
      ['-Ependymoma, grade 2', 'GFAP should fill the zones round vessels, and NeuN should be negative.'],
      ['+Central neurocytoma, grade 2', 'Right. Add the Ki-67 share, since it carries weight for recurrence.'],
      ['-Pineocytoma, grade 1', 'The same rosettes, but this tumor sits in the lateral ventricle.'],
    ]),
  ], 'The pink zone round a vessel asks a question: which processes are these? GFAP says ependymoma, synaptophysin says neurocytoma.', ['ros', 'clear', 'who21']),
];

/* ───────────── dangerous mimics ───────────── */
const mimics: Topic = {
  id: 'dangerous-mimics', name: 'Dangerous mimics', short: 'Mimics', pillar: 'bench', hue: 5, icon: 'Shield',
  oneLiner: 'The pairs that lead to the wrong operation, the wrong radiation or the wrong drug, and the one feature that splits each pair.',
  bigIdeas: [
    'Foamy macrophages in a "glioma" mean stop. Think of demyelination or infarct before you go on.',
    'Demyelination has mitoses and ugly astrocytes. Those two do not make a tumor.',
    'Axons decide: kept in demyelination, lost in an infarct.',
    'Steroids can empty a lymphoma of its cells. The leftover looks like demyelination.',
    'Clear round cells have at least six names. Look for the vessel, the edge and the place.',
    'When slide, scan and age do not fit together, one of them is wrong. Find out which before you sign.',
  ],
  tools: ['mimic-duel', 'macrophage-hunt', 'discordance-check', 'second-look'],
  facts: [
    F('Words this topic uses', '- Mimic: a lesion that looks like another and is treated differently\n- Tumefactive demyelination: a plaque large enough to look like a tumor on MRI\n- Creutzfeldt cell: a reactive astrocyte with many small nuclei. Creutzfeldt-Peters cell: a reactive astrocyte whose chromatin is scattered like a mitosis, also called a granular mitosis\n- LFB: Luxol fast blue, the blue myelin stain\n- Gliosis: reaction of astrocytes to damage\n- Discordance: slide, scan, age or history contradict each other', ['tume', 'npa1']),
    F('What is at stake', 'A demyelinating lesion read as glioma can lead to needless surgery and radiation. An abscess read as necrotic tumor loses days. A lymphoma read as inflammation returns in months.\nIn a review of brain lesions in radiology 74 to 86% were tumors, 8 to 15% infections and 0.6 to 6% infarcts. So mimics are not rare enough to forget.', ['radio', 'mini']),
    F('Demyelination that looks like a glioma', 'In 168 biopsied demyelinating lesions 31% were first read as something else. Among those, 39% had been called low-grade astrocytoma and 15% high-grade astrocytoma. Median age was 37 years.\nOn the scan 70% had several lesions, 45% showed mass effect and 60% ring enhancement. A ring open toward the cortex is a good clue.\nTopics: [[ms-plaque]], [[other-demyelination]].', ['tume', 'mini']),
    F('Demyelination under the microscope', '- Foamy macrophages in sheets, with blue myelin crumbs on LFB\n- A sharp edge to normal white matter\n- Axons kept on neurofilament\n- Evenly spaced large astrocytes, lymphocytes round veins\nThe trap: Creutzfeldt-Peters cells were present in all 168 lesions. Astrocytes may have odd nuclei, and mitoses occur. Neither makes it a tumor.', ['tume', 'npa1'], { updated: 'Corrects the old app' }),
    F('The macrophage rule', 'When you see foamy macrophages, put the diagnosis of glioma on hold, above all on a frozen section or smear. Untreated gliomas seldom hold sheets of them.\nHow to know one: small bland nucleus, foamy body, sharp cell border, no processes. CD68 marks it. In a round clear cell the sharp border separates it from an oligodendroglioma cell.\nException: a treated or infarcted tumor is full of macrophages. Ask for the history.', ['mini']),
    F('Infarct that looks like a glioma', 'The MRI can show enhancement within a week and for up to 2 months.\n- Days 1 to 4: red neurons, edema, neutrophils\n- Days 5 to 30: macrophages, new capillaries, plump astrocytes at the rim\n- Later: a cavity\nThe new capillaries are many and thin-walled. In glioblastoma the walls are layered. Myelin and axons are both lost, which splits infarct from demyelination. Topic: [[infarct]].', ['inf', 'mini']),
    F('Gliosis against a diffuse glioma', '- Gliosis: astrocytes evenly spaced, long processes, small normal nuclei\n- Glioma: nuclei in clumps, dark and angular, crowding without plan\nGFAP marks both. IDH1 R132H settles it when positive: 0 of 20 reactive cases stained in one early series. Negative leaves the question open.\nBeside a vessel malformation the trapped oligodendrocytes swell and crowd. Do not call them oligodendroglioma. Thick-walled vessels with an elastic layer give the answer. Topics: [[cell-reactions]], [[malformation-vasculitis]].', ['camelo', 'avm', 'mini']),
    F('Oligodendroglioma look-alikes', '- Central neurocytoma: ventricle, synaptophysin, NeuN\n- DNT: cortex, floating neurons, no IDH mutation\n- Clear cell ependymoma: pseudorosettes, pushing edge, EMA dots, mostly children\n- Clear cell meningioma: dura, SSTR2A, PAS, loss of SMARCE1\n- Small cell glioblastoma: older adult, EGFR amplification, no codeletion\n- Macrophages: CD68\nIDH mutation plus 1p/19q codeletion is the proof for the real one. Topic: [[oligodendroglioma]].', ['clear', 'fou', 'smarce', 'small', 'who21']),
    F('Abscess, and the treated tumor', 'Abscess: neutrophils in the first days, then a wall of new vessels, fibroblasts and collagen with gliosis outside. Collagen in a ring is unusual for glioblastoma. Stain for bacteria and fungi and send tissue for culture. Topic: [[bacteria-pus]].\nRadiation: bland sheets of necrosis, calcium, glassy or fibrinoid vessel walls. A fence of tumor nuclei or layered vessels mean living tumor. Many samples hold both, so report how much is tumor. Topic: [[treated-glioma]].', ['absc', 'mini']),
    F('Lymphoma after steroids', 'Steroids kill lymphoma cells within days. What remains are foamy macrophages, small T cells, debris and a few ghosts. Plasma cells and a sharp edge speak for demyelination.\nMeta-analysis, 19 studies with 1,226 patients: an empty biopsy was 2.1 times as likely after steroids, and 3.0 times with a needle biopsy. An Austrian series of 143 found no difference (2 of 70 against 2 of 73), but was too small to exclude one.\nHold steroids before the biopsy when it is safe. Topic: [[cns-lymphoma]].', ['ster', 'austria', 'npa1'], { varies: true, updated: 'Updated 2024' }),
    F('Dysplastic cortex against ganglioglioma', 'Both have odd neurons in a young person with seizures.\n- Dysplasia: layers disturbed, big neurons or balloon cells, no mass of glia\n- Ganglioglioma: two nuclei in one neuron, clustered neurons, lymphocytes, granular bodies, a glial part\nCD34 marked neural cells in 74% of gangliogliomas and 52% of malformative lesions, there as single cells or small clusters. None of 22 adult controls stained. BRAF V600E settles many cases. Topics: [[ganglioglioma]], [[malformations]].', ['cd34']),
    F('When the slide and the scan disagree', 'Go in this order:\n- Right patient, right block, right label\n- Right place: does the sample come from the lesion, its edge or beside it?\n- Enough tissue: deeper levels, second block\n- Two stains that test the other side of the argument\n- Talk to the neuroradiologist and the surgeon the same day\n- Second opinion or methylation profile\n- If it stays open, write a descriptive report and recommend a new sample', ['bruner', 'capper', 'mini']),
    F('How often does a second look change the diagnosis?', '- 500 referred biopsies, 1995: 42.8% some disagreement, 8.8% serious\n- Methylation in 1,104 tumors: a new diagnosis in 12%, no match in another 12%\n- Adults at one center, 325 tumors: a usable score in 179; of these 25% changed and 48% refined\n- Patients under 20 in the United Kingdom, 306 arrays: something added in 35%, care changed in 4%\nReferred cases are harder than average, so these rates are higher than in daily work. Topic: [[molecular-tests]].', ['bruner', 'capper', 'jaun', 'pick']),
  ],
  traps: [
    'Calling a granular mitosis atypical and grading a plaque as high-grade glioma.',
    'Signing out oligodendroglioma without an IDH result in a child.',
    'Reading "granulomatous inflammation" in the sella of a child without OCT3/4.',
    'Accepting "gliosis" as the answer for a ring-enhancing mass. The needle missed.',
    'Forgetting to ask about steroids, earlier radiation and earlier surgery.',
    'Trusting a low methylation score. Below the cut-off it is a hint, not a result.',
  ],
};
const mimicsQ: Question[] = [
  Q('dangerous-mimics', 1, 'A 37-year-old woman has a 4 cm white matter lesion with an open ring of enhancement. The biopsy is cellular, with large astrocytes, one of them with chromatin scattered like a mitosis, and sheets of foamy cells with sharp borders. Next step?', ['Grade it as glioblastoma', 'Order LFB, neurofilament and CD68', 'Order 1p/19q testing', 'Report metastasis of kidney cancer'], 1, 'Foamy macrophages put the glioma diagnosis on hold. LFB shows myelin inside them, neurofilament shows kept axons and CD68 names them: demyelination. The scattered chromatin is a Creutzfeldt-Peters cell, which was present in all 168 lesions of a large series.', ['tume', 'mini']),
  Q('dangerous-mimics', 2, 'Two biopsies are full of foamy macrophages, and LFB shows lost myelin in both. Which stain best separates demyelination from an organizing infarct?', ['CD68 for macrophages', 'GFAP', 'Ki-67', 'Neurofilament'], 3, 'Axons survive in demyelination and die in an infarct, so neurofilament splits the two. CD68 marks macrophages in both, GFAP shows reactive astrocytes in both, and Ki-67 is raised in both.', ['inf', 'tume']),
  Q('dangerous-mimics', 3, 'A 68-year-old man had dexamethasone for ten days before a needle biopsy of a periventricular mass that has since shrunk. The slide shows macrophages, small T cells, debris and gliosis. What is the safest report?', ['Demyelination, consistent with multiple sclerosis of late onset', 'Lymphoma, cured by the steroids', 'Not diagnostic; treated lymphoma is possible', 'Low-grade glioma'], 2, 'After steroids a lymphoma can lose its tumor cells, and an empty needle biopsy is about three times as likely. Demyelination at 68 with a shrinking mass next to the ventricle would be a dangerous guess. B-cell stains and a clonality test may still find a remnant.', ['ster', 'npa1']),
  Q('dangerous-mimics', 4, 'A 9-year-old has a cystic frontal mass. The first report says oligodendroglioma. IDH1 R132H is negative and 1p and 19q are intact. On review there are vessels in pink zones without nuclei and a pushing edge. Diagnosis?', ['Clear cell ependymoma', 'Oligodendroglioma, not otherwise specified', 'Central neurocytoma', 'Clear cell meningioma'], 0, 'In ten children with clear cell ependymoma nine tumors were above the tentorium, all had pseudorosettes at least focally, and two had first been called oligodendroglioma. Intact 1p/19q and no IDH mutation exclude oligodendroglioma. Neurocytoma grows in the ventricle, and meningioma at the dura.', ['fou']),
  Q('dangerous-mimics', 5, 'Cortex beside an arteriovenous malformation shows crowds of round cells with clear halos. IDH1 R132H is negative. Thick-walled vessels of mixed caliber run through the tissue. Best reading?', ['Oligodendroglioma with many vessels', 'Dysembryoplastic neuroepithelial tumor', 'Crowded, swollen oligodendrocytes beside the malformation', 'Lymphoma'], 2, 'Swollen oligodendrocytes are common beside a vessel malformation and should not be taken for tumor cells. The reverse exists too: about 5% of oligodendrogliomas carry malformation-like vessels, so testing IDH was the right move. Lymphoma cells are larger and stain for CD20.', ['avm', 'avm2']),
  Q('dangerous-mimics', 6, 'In the 2018 study of 1,104 brain tumors, in how many did methylation profiling establish a new diagnosis?', ['About 1%', 'About 12%', 'About 42%', 'About 76%'], 1, 'In 129 of 1,104 tumors (12%) the profile led to a new diagnosis. In 76% it agreed with the slide, and a further 12% had no match. The 42% comes from a different study, of referral biopsies in 1995, and counts any disagreement at all.', ['capper', 'bruner']),
  Q('dangerous-mimics', 7, 'A resection 14 months after radiation shows sheets of bland necrosis, calcium and glassy vessel walls. One corner holds a fence of crowded dark nuclei round necrosis. What does the corner mean?', ['Early delayed radiation effect', 'Abscess wall', 'Organizing infarct', 'Living high-grade glioma beside radiation necrosis'], 3, 'Calcium, bland necrosis and glassy walls belong to radiation. A palisade of tumor nuclei and layered vessels appear only with living tumor. Both often share one specimen, so the report should estimate how much of each is present.', ['mini']),
];
const mimicsC = C('dangerous-mimics', [
  ['The macrophage rule', 'Foamy macrophages in a supposed glioma: hold the diagnosis and think of demyelination or infarct.'],
  ['Axons in demyelination and in infarct', 'Kept in demyelination, lost in infarct. Stain: neurofilament.'],
  ['Creutzfeldt-Peters cell', 'Reactive astrocyte with chromatin scattered like a mitosis. Present in all of 168 biopsied demyelinating lesions.'],
  ['How often is demyelination first misread at biopsy?', 'In 31% of 168 lesions; low-grade astrocytoma was the most common wrong name.'],
  ['Vessels in infarct and in glioblastoma', 'Infarct: many thin new capillaries. Glioblastoma: layered, tufted walls.'],
  ['Steroids before a lymphoma biopsy', 'Risk of an empty biopsy 2.1 times as high, 3.0 times with a needle (meta-analysis of 19 studies).'],
  ['Six look-alikes of oligodendroglioma', 'Neurocytoma, DNT, clear cell ependymoma, clear cell meningioma, small cell glioblastoma, macrophages.'],
  ['Proof of clear cell meningioma', 'SSTR2A positive, SMARCE1 lost.'],
  ['CD34 in ganglioglioma and in malformative lesions', '74% and 52%; in malformations as single cells or small clusters.'],
  ['New diagnosis by methylation profiling', '12% of 1,104 tumors; another 12% had no match.'],
]);
const mimicsK: CaseFile[] = [
  K('dangerous-mimics', 1, 'The glioma that was full of macrophages', 'Operating room, 4 pm. A girl of 16 with right arm weakness for eight days. MRI: a 4 cm lesion in the left frontal white matter with an open ring. The surgeon plans to resect if the smear says glioma.', [
    step('The smear: many cells with foamy bodies, sharp borders and small bland nuclei. Among them large astrocytes with odd nuclei. What do you say on the phone?', [['Age', '16 years'], ['Ring', 'Open toward the cortex'], ['Foamy cells', 'Many', 'high']], [
      ['-High-grade glioma with atypical astrocytes: go ahead and resect', 'The odd astrocytes are reactive. A resection here harms a healthy frontal lobe.'],
      ['+Macrophage-rich lesion. Hold the resection, send more tissue', 'Right. Macrophages put the glioma diagnosis on hold, and the surgeon needs that sentence now.'],
      ['-Normal brain, the target was missed', 'Sheets of macrophages are never normal.'],
    ]),
    step('Permanent sections are ready. Which three stains?', [['H&E', 'Sharp edge, cuffs of lymphocytes, one "wild mitosis"']], [
      ['+LFB, neurofilament, CD68', 'Right. Myelin, axons and macrophages: the three questions in this case.'],
      ['-IDH1 R132H, ATRX and p53', 'One IDH stain is reasonable, but these three do not explain the macrophages.'],
      ['-Ki-67, CD34, EMA', 'Ki-67 will be high in the macrophages and mislead you.'],
    ]),
    step('Read the results.', [['LFB', 'Myelin gone, blue crumbs in macrophages'], ['Neurofilament', 'Axons kept'], ['CD68', 'Sheets of positive cells', 'high'], ['IDH1 R132H', 'Negative']], [
      ['-Organizing infarct', 'The axons would be gone as well.'],
      ['-Infiltrating glioma with many macrophages', 'The sharp myelin edge and the kept axons explain everything without a tumor.'],
      ['+Active demyelination', 'Right. Lost myelin, kept axons, macrophages with fresh myelin crumbs.'],
    ]),
    step('What belongs in the report?', [], [
      ['-"Multiple sclerosis"', 'The slide shows demyelination. MS needs the scan, the spinal fluid and time.'],
      ['+"Active demyelinating lesion, no tumor seen"; test MOG and AQP4 antibodies', 'Right. In a 16-year-old the antibodies matter, because they change the treatment.'],
      ['-"Gliosis, non-specific; please correlate with clinical and radiological findings"', 'You know much more than that, and the team would biopsy again.'],
    ]),
  ], 'One sentence on the phone saved a frontal lobe. Macrophages first, then myelin and axons.', ['tume', 'npa1', 'mini']),
  K('dangerous-mimics', 2, 'The mass that melted', 'Neurology ward. A man of 71 with confusion. MRI: a bright enhancing mass beside the ventricles. He received dexamethasone on admission, nine days before the needle biopsy.', [
    step('The biopsy: foamy macrophages, small lymphocytes, debris, gliosis. No tumor cells on H&E. What do you ask first?', [['Steroids', '9 days', 'high'], ['Mass on the planning scan', 'Half its first size']], [
      ['-Whether he has multiple sclerosis', 'A first attack at 71 is unlikely.'],
      ['+Whether he was given steroids, and when', 'Right. The answer changes the meaning of every cell on the slide.'],
      ['-Whether the slide can be recut thinner and stained again', 'Thickness is not the problem.'],
    ]),
    step('Which stains look for the remnant?', [], [
      ['-Keratin and TTF-1', 'The cells that vanished under steroids were hardly carcinoma.'],
      ['-LFB and neurofilament, with GFAP for the reactive astrocytes', 'Useful against demyelination, but the lymphoma question stays open.'],
      ['+CD20, PAX5, CD3 and Ki-67, with B-cell clonality', 'Right. A few large CD20-positive ghosts or a clone may still name it.'],
    ]),
    step('CD20 marks scattered ghosts without nuclei. CD3 marks most of the living lymphocytes. The edge is blurred and there are no plasma cells. Report?', [['CD20', 'Ghosts only'], ['CD3', 'Most small cells'], ['Clonality', 'Failed, too little DNA']], [
      ['+Suspicious for treated lymphoma, not diagnostic', 'Right. It tells the truth and keeps the team alert.'],
      ['-Diffuse large B-cell lymphoma of the central nervous system', 'Ghosts without nuclei are not enough to start high-dose chemotherapy.'],
      ['-T-cell lymphoma', 'The small CD3 cells are the reaction.'],
    ]),
    step('What do you recommend?', [], [
      ['-Whole-brain radiation now', 'No treatment without a diagnosis while he is stable.'],
      ['-No further visits, since the mass is shrinking', 'Lymphoma answers steroids and returns within weeks to months.'],
      ['+Taper steroids, test spinal fluid and eyes, scan often, biopsy when it regrows', 'Right. MYD88 in the fluid or cells in the eye can spare him a second needle.'],
    ]),
  ], 'An empty biopsy after steroids is no good news. Name the suspicion, and plan the second sample.', ['ster', 'austria', 'npa1']),
];

export const DOMAIN: Domain = {
  sources,
  topics: [patterns, rosettes, mimics],
  questions: [...patternsQ, ...rosettesQ, ...mimicsQ],
  flashcards: [...patternsC, ...rosettesC, ...mimicsC],
  cases: [...patternsK, ...rosettesK, ...mimicsK],
  notConfirmed: [
    'The WHO 2021 book and the standard textbooks of surgical neuropathology are closed. The pattern lists were built from open reviews, College of American Pathologists case discussions and the open WHO summary.',
    'The stain panels for frozen questions (for example keratin, synaptophysin, CD20, OLIG2 and SOX10 in an adult small blue cell tumor) are standard practice put together from several sources. No study tested them as sets.',
    'Read only as abstracts: the 1995 referral series, the pediatric methylation study from the United Kingdom, the steroid meta-analysis, the stain studies of clear cell and dural tumors, and the clear cell ependymoma series.',
    'The day-by-day look of an infarct and the features of steroid-treated lymphoma come from College of American Pathologists case discussions, not from a cohort with fixed time points.',
    'The stages of an abscess come from a case report that reviews them.',
    'The age bands for tumors with only a published median are drawn by a simple rule (30% of the median plus 4 years on each side) and are not measured ranges.',
    'The share of a lesion type in radiology reviews (tumor 74 to 86%) describes all brain lesions in those reviews, not lesions that had first been called tumor.',
  ],
};
