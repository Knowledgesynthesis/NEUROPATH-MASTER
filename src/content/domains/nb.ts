import type { CaseFile, CaseStep, Domain, Fact, Flashcard, Question, Source, Topic } from '../types';

// Normal brain: its cells, its regions, and how the cells react.
const S = (id: string, label: string, year: number, url: string, note?: string): Source => ({ id: `nb-${id}`, label, year, url, ...(note ? { note } : {}) });
const F = (title: string, body: string, src: string[], extra: Pick<Fact, 'varies' | 'updated'> = {}): Fact => ({ title, body, src: src.map((s) => `nb-${s}`), ...extra });
const Q = (topic: string, n: number, stem: string, choices: string[], answer: number, why: string, src: string[]): Question => ({ id: `${topic}-${n}`, topic, stem, choices, answer, why, src: src.map((s) => `nb-${s}`) });
const C = (topic: string, cards: [string, string][]): Flashcard[] => cards.map(([front, back], i) => ({ id: `fc-${topic}-${i + 1}`, topic, front, back }));
type D = [string, string, ('high' | 'low')?];
/** A case step. The first letter of a choice marks it: "+" correct, "-" not. */
const step = (prompt: string, rows: D[], choices: [string, string][]): CaseStep => ({
  prompt, ...(rows.length ? { data: rows.map(([label, value, flag]) => ({ label, value, ...(flag ? { flag } : {}) })) } : {}),
  choices: choices.map(([t, feedback]) => ({ text: t.slice(1), feedback, ...(t[0] === '+' ? { correct: true } : {}) })),
});
const K = (topic: string, n: number, title: string, setting: string, steps: CaseStep[], takeaway: string, src: string[]): CaseFile => ({ id: `case-${topic}-${n}`, topic, title, setting, steps, takeaway, src: src.map((s) => `nb-${s}`) });

const sources: Source[] = [
  S('ratio', 'von Bartheld CS and others. The search for true numbers of neurons and glial cells in the human brain. J Comp Neurol 2016', 2016, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5063692', 'abstract only'),
  S('count', 'Azevedo FA and others. Equal numbers of neuronal and nonneuronal cells make the human brain an isometrically scaled-up primate brain. J Comp Neurol 2009', 2009, 'https://doi.org/10.1002/cne.21974', 'abstract only'),
  S('neun', 'Mullen RJ and others. NeuN, a neuronal specific nuclear protein in vertebrates. Development 1992', 1992, 'https://doi.org/10.1242/dev.116.1.201', 'abstract only; adult mice'),
  S('neun2', 'Mao S and others. Verification of the cross immunoreactivity of A60, a mouse monoclonal antibody against neuronal nuclear protein. Front Neuroanat 2016', 2016, 'https://doi.org/10.3389/fnana.2016.00054'),
  S('micro', 'Tay TL and others. Microglia across the lifespan: from origin to function. J Physiol 2017', 2017, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5350449', 'review'),
  S('oligo', 'Simons M, Nave KA. Oligodendrocytes: myelination and axonal support. Cold Spring Harb Perspect Biol 2015', 2015, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4691794', 'review'),
  S('halo', 'Snyder JM and others. Perfusion with 10% formalin is equivalent to 4% paraformaldehyde for histopathology in experimental autoimmune encephalomyelitis. Vet Pathol 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9364762', 'mouse study'),
  S('astro', 'Sofroniew MV, Vinters HV. Astrocytes: biology and pathology. Acta Neuropathol 2010', 2010, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2799634', 'review'),
  S('betz', 'Szocsics P and others. Perisomatic innervation and neurochemical features of giant pyramidal neurons in the human primary motor cortex. Brain Struct Funct 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7817582'),
  S('melanin', 'Vila M. Neuromelanin, aging, and neuronal vulnerability in Parkinson disease. Mov Disord 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7079126', 'review'),
  S('amyl', 'Auge E and others. Exploring the elusive composition of corpora amylacea of human brain. Sci Rep 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6131176'),
  S('gvd', 'Wiersma VI and others. Untangling the origin and function of granulovacuolar degeneration bodies. Acta Neuropathol Commun 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7469111', 'review'),
  S('lipo', 'Moreno-Garcia A and others. Role of lipofuscin in age-related neurodegeneration. Front Neurosci 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6041410', 'review'),
  S('marin', 'Jyothi HJ and others. Aging alters astrocytes and microglia in the human substantia nigra. Neurobiol Aging 2015', 2015, 'https://doi.org/10.1016/j.neurobiolaging.2015.08.024', 'abstract only'),
  S('epen', 'Del Bigio MR. History of research concerning the ependyma: a view from inside the human brain. Front Cell Neurosci 2023', 2023, 'https://doi.org/10.3389/fncel.2023.1320369', 'historical review'),
  S('area4', 'Garcia-Cabezas MA, Barbas H. Area 4 has layer IV in adult primates. Eur J Neurosci 2014', 2014, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4201116'),
  S('genna', 'Balaram P and others. Histological features of layers in cortical visual areas V1 and V2 of chimpanzees, macaques and humans. Eye Brain 2014', 2014, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4360995'),
  S('ento', 'Insausti R and others. The human periallocortex: layer pattern in presubiculum, parasubiculum and entorhinal cortex. Front Neuroanat 2017', 2017, 'https://doi.org/10.3389/fnana.2017.00084', 'review'),
  S('egl', 'Haldipur P and others. Embryology (of the cerebellum). Handb Clin Neurol 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6231496', 'review'),
  S('matrix', 'Ballabh P. Pathogenesis and prevention of intraventricular hemorrhage. Clin Perinatol 2014', 2014, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3925310', 'review'),
  S('mypre', 'Counsell SJ and others. MR imaging assessment of myelination in the very preterm brain. AJNR 2002', 2002, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7974736', 'its tissue ages are quoted from earlier autopsy work'),
  S('myfet', 'Girard N and others. In vivo MR study of brain maturation in normal fetuses. AJNR 1995', 1995, 'https://www.ajnr.org/content/ajnr/16/2/407.full-text.pdf', 'its tissue ages are quoted from earlier autopsy work'),
  S('mypost', 'Normal myelination. Radiopaedia reference article', 2024, 'https://radiopaedia.org/articles/normal-myelination', 'secondary summary; MRI ages'),
  S('mymri', 'Barkovich AJ. Concepts of myelin and myelination in neuroradiology. AJNR 2000', 2000, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7973874', 'the MRI figure legend was used'),
  S('brody', 'Brody BA and others. Sequence of CNS myelination in human infancy. I. An autopsy study. J Neuropathol Exp Neurol 1987', 1987, 'https://doi.org/10.1097/00005072-198705000-00005', 'abstract only'),
  S('kinney', 'Kinney HC and others. Sequence of CNS myelination in human infancy. II. Patterns in autopsied infants. J Neuropathol Exp Neurol 1988', 1988, 'https://doi.org/10.1097/00005072-198805000-00003', 'abstract only'),
  S('weight', 'Dekaban AS. Changes in brain weights during the span of human life. Ann Neurol 1978', 1978, 'https://doi.org/10.1002/ana.410040410', 'abstract only'),
  S('weight2', 'Chudler EH. Brain development: table of brain weights after Dekaban 1978. University of Washington', 2023, 'https://staff.washington.edu/chudler/dev.html', 'table copied from the original paper'),
  S('nigra', 'Rudow G and others. Morphometry of the human substantia nigra in ageing and Parkinson disease. Acta Neuropathol 2008', 2008, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2431149'),
  S('fearn', 'Fearnley JM, Lees AJ. Ageing and Parkinson disease: substantia nigra regional selectivity. Brain 1991', 1991, 'https://doi.org/10.1093/brain/114.5.2283', 'abstract only'),
  S('hs', 'Blumcke I and others. International consensus classification of hippocampal sclerosis (ILAE). Epilepsia 2013', 2013, 'https://doi.org/10.1111/epi.12220', 'abstract only'),
  S('hs2', 'Blumcke I and others. Defining clinico-neuropathological subtypes of mesial temporal lobe epilepsy with hippocampal sclerosis. Brain Pathol 2012', 2012, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8029329'),
  S('cord', 'Neuroanatomy, spinal cord morphology. StatPearls', 2023, 'https://www.ncbi.nlm.nih.gov/sites/books/NBK545206/', 'review'),
  S('pit', 'Development and microscopic anatomy of the pituitary gland. Endotext', 2020, 'https://endotext.org/wp-content/uploads/pdfs/development-and-microscopic-anatomy-of-the-pituitary-gland.pdf', 'review; its cell shares do not add up exactly'),
  S('pineal', 'Al Hajri F and others. Physiological intracranial calcifications in children: a computed tomography study. Sultan Qaboos Univ Med J 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10292592'),
  S('hypox', 'Rahaman P, Del Bigio MR. Histology of brain trauma and hypoxia-ischemia. Acad Forensic Pathol 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6490582', 'review'),
  S('app', 'Al-Sarraj S and others. Axonal injury is detected by beta-APP immunohistochemistry in rapid death from head injury. Int J Legal Med 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9375765'),
  S('chuaqui', 'Chuaqui R, Tapia J. Histologic assessment of the age of recent brain infarcts in man. J Neuropathol Exp Neurol 1993', 1993, 'https://doi.org/10.1097/00005072-199309000-00006', 'abstract only'),
  S('mena', 'Mena H and others. Human cerebral infarct: a histopathologic classification based on 137 cases. Acta Neuropathol 2004', 2004, 'https://doi.org/10.1007/s00401-004-0918-z', 'abstract only'),
  S('dark', 'Jortner BS. The return of the dark neuron. Neurotoxicology 2006', 2006, 'https://doi.org/10.1016/j.neuro.2006.03.002', 'abstract only'),
  S('artif', 'NIEHS. Artifacts in tissue sections: teaching module', 2025, 'https://www.niehs.nih.gov/sites/default/files/2025-08/Artifacts_Module_long_508.pdf', 'animal tissue'),
  S('chroma', 'NTP Nonneoplastic Lesion Atlas. Brain: neuron chromatolysis', 2014, 'https://ntp.niehs.nih.gov/atlas/nnl/nervous-system/brain/Neuron-Chromatolysis', 'animal tissue atlas'),
  S('necro', 'NTP Nonneoplastic Lesion Atlas. Brain: neuron necrosis', 2014, 'https://ntp.niehs.nih.gov/atlas/nnl/nervous-system/brain/Neuron-Necrosis', 'animal tissue atlas'),
  S('alz2', 'Gelpi E and others. The autophagic marker p62 highlights Alzheimer type II astrocytes in metabolic/hepatic encephalopathy. Neuropathology 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7496304'),
  S('rosen', 'Wippold FJ and others. Neuropathology for the neuroradiologist: Rosenthal fibers. AJNR 2006', 2006, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7975751', 'review'),
  S('nodule', 'Troscher AR and others. Microglial nodules provide the environment for pathogenic T cells in human encephalitis. Acta Neuropathol 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6426829'),
  S('psn', 'Sohma O and others. The prenatal age critical for the development of the pontosubicular necrosis. Acta Neuropathol 1995', 1995, 'https://doi.org/10.1007/BF00294453', 'abstract only'),
  S('infant', 'Basic cellular reactions of the immature brain. MRI of the Neonatal Brain, online textbook', 2020, 'https://mrineonatalbrain.com/ch03-05.php', 'textbook chapter'),
];

/* ───────────── 1. normal-cells ───────────── */
const cells: Topic = {
  id: 'normal-cells', name: 'The cells of the brain', short: 'Cells', pillar: 'normal', hue: 262, icon: 'Brain',
  oneLiner: 'Six kinds of nuclei explain almost every normal field. Learn to name each one before you call anything abnormal.',
  bigIdeas: [
    'Read the nucleus first. In the brain most cell bodies melt into the pink background, so shape, size and chromatin of the nucleus name the cell.',
    'There are about as many glial cells as neurons, not ten times more.',
    'The halo of the oligodendrocyte is made by fixation. Its absence on a frozen section means nothing.',
    'No stain names every member of a family. Purkinje cells are NeuN negative, and many resting astrocytes show no GFAP.',
    'Age leaves marks that are not disease: lipofuscin, neuromelanin, corpora amylacea, Marinesco bodies.',
    'Every field holds its own rulers and controls: a red cell is about 7 um wide, and vessel nuclei must stay positive in any "loss" stain.',
  ],
  tools: ['cell-spotter', 'cell-stain-grid', 'scale-ruler'],
  facts: [
    F('The words', '- Neuropil: the pink felt between cell bodies, made of axons, dendrites, synapses and glial processes.\n- Perikaryon: the cell body round the nucleus.\n- Nissl substance: clumps of rough endoplasmic reticulum, blue on H&E, violet on cresyl violet.\n- Glia: the supporting cells. Astrocytes, oligodendrocytes and ependyma arise from the neural tube, microglia do not.\n- Internode: the stretch of myelin one process makes. Node of Ranvier: the bare gap between two internodes.\n- Inclusion: something visible inside a cell that is not a normal organelle.', ['lipo', 'oligo', 'chroma', 'micro']),
    F('How many cells', 'An adult male brain holds about 86 billion neurons and 85 billion other cells. Only 19 of 100 neurons sit in the cerebral cortex; most are granule cells of the cerebellum. The glia to neuron ratio is below 1 to 1. The old "10 glia per neuron" was never supported by counts.', ['count', 'ratio'], { updated: 'Corrected since 2009' }),
    F('The neuron', 'Large round pale nucleus, one big nucleolus, blue Nissl clumps in the body and the thick dendrites. The axon hillock, where the axon leaves, is free of Nissl.\n- Pyramidal: triangle with an apical dendrite toward the pia (cortex, hippocampus).\n- Betz cell: giant pyramid, 60 to 110 um long, layer 5b of the motor cortex only.\n- Motor neuron: many-cornered, tiger-striped with coarse Nissl.\n- Purkinje cell: flask, one row.\n- Granule cell: small dark nucleus, almost no body. Do not call it a lymphocyte.', ['betz', 'hypox']),
    F('The astrocyte', 'At rest you see only an oval, pale, smooth nucleus, a little larger than that of an oligodendrocyte, and no cell body. Protoplasmic astrocytes live in gray matter, branch finely, and keep to their own territory. Fibrous astrocytes live in white matter and under the pia, with long straight fibers. GFAP, the protein of their filaments, marks fibrous and reactive astrocytes well. Many healthy gray matter astrocytes show none, so an empty GFAP stain in cortex is normal.', ['astro']),
    F('The oligodendrocyte', 'Small, round, dark nucleus in a clear halo. In white matter they line up in rows between fibers. In gray matter they sit beside neurons as satellites. One cell sends out 20 to 60 myelinating processes, each wrapping an internode of about 20 to 200 um. Nuclei are positive for OLIG2 and SOX10. The halo is a fixation artifact: it shows in paraffin and is missing in a frozen section or smear ([[smear-frozen]]).', ['oligo', 'halo']),
    F('Microglia', 'Thin, dark, bent or comma-shaped nucleus; the body is invisible on H&E. They come from yolk sac macrophages, enter the embryo’s brain early and renew themselves for life. Iba1 marks them all, CD68 and HLA-DR rise when they are active. TMEM119 separates resident microglia from macrophages that came with the blood. The old split into "M1" and "M2" has been dropped.', ['micro'], { updated: 'Origin revised' }),
    F('Ependyma, choroid plexus, arachnoid', '- Ependyma: one row of ciliated cells on the ventricle wall. Lost patches do not grow back; glia fills them.\n- Choroid plexus: cobblestone cells on fronds of collagen and capillaries. Keratin positive, unlike ependyma.\n- Arachnoid cap cells: oval pale nuclei in small nests at the arachnoid surface, positive for EMA. Meningioma arises from them ([[meningioma]]).', ['epen', 'pineal']),
    F('Vessels', 'A capillary is a pink line with thin dark endothelial nuclei lying along it. Tight junctions between those cells, the basement membrane and astrocyte end-feet make the blood-brain barrier. Larger vessels keep a Virchow-Robin space round them, where the first lymphocytes of any inflammation gather. Endothelial nuclei are the built-in positive control when a tumor "loses" ATRX or INI1.', ['astro', 'matrix']),
    F('Which stain for which cell', '- Neurons: NeuN (nucleus), synaptophysin (synapses), neurofilament (axons).\n- NeuN is negative in Purkinje cells, olfactory mitral cells and photoreceptors, and weak in part of the nigra.\n- Glia: GFAP for astrocytes, OLIG2 for oligodendrocytes, S100 for both.\n- Microglia: CD68, HLA-DR, Iba1.\n- Myelin: Luxol fast blue (blue) or myelin basic protein.\n- Choroid plexus: keratin. Arachnoid: EMA, SSTR2A.\nDetails in [[stains]].', ['neun', 'neun2', 'astro', 'micro']),
    F('Marks of age in neurons', '- Lipofuscin: yellow-brown, autofluorescent waste of oxidized protein, fat and metal. Harmless to the diagnosis.\n- Neuromelanin: coarse brown-black grains in nigra and ceruleus.\n- Granulovacuolar change: clear bubble of 3 to 5 um with a grain of 0.5 to 1.5 um, in CA1, CA2 and subiculum. It rises with age in healthy people and more in Alzheimer disease.\n- Hirano body: bright pink rod beside a CA1 neuron.\n- Marinesco body: small pink ball inside the nucleus of a nigral neuron; more with age, not a Lewy body, which lies in the cell body.', ['lipo', 'melanin', 'gvd', 'marin']),
    F('Corpora amylacea', 'Smooth, round, blue-gray balls up to 30 um wide, packed under the pia and round the ventricles of older brains. They are glucose polymer in astrocyte processes with some ubiquitin and p62. PAS turns them magenta and GMS gray-black. They are neither fungus (no wall, no budding) nor psammoma bodies (no calcium). Many of them in a young person are unusual: look for old damage or a storage disease ([[storage-mito]]).', ['amyl']),
    F('Children', '- Neuromelanin is first visible at about 3 years: a pale nigra in an infant is normal.\n- Cells are closer together because the neuropil is still growing.\n- Small dark cells under the ependyma (germinal matrix) and under the pia of the cerebellum (external granular layer) are precursors, not tumor ([[normal-regions]]).\n- White matter of a newborn is mostly unmyelinated and holds many glial nuclei.', ['melanin', 'egl', 'matrix']),
    F('What the report must say', 'For a biopsy of normal tissue, name what is there: "cerebral cortex and white matter without tumor, inflammation or gliosis". Add what it cannot exclude: a normal sample from beside a lesion does not rule the lesion out. State the region only if the cells prove it.', ['hypox']),
  ],
  traps: [
    'Calling satellite oligodendrocytes round a neuron "satellitosis by glioma". Two or three normal ones are common in deep cortex.',
    'Reading NeuN-negative Purkinje cells as dead.',
    'Mistaking cerebellar granule cells for lymphocytes, or for medulloblastoma, in a small crushed piece.',
    'Taking corpora amylacea for cryptococci. Fungi have a wall, a capsule gap and buds.',
    'Calling a pigment-free nigra "Parkinson disease" in a 1 year old.',
    'Expecting every astrocyte to be brown on GFAP.',
  ],
};
const cellsQ: Question[] = [
  Q('normal-cells', 1, 'A section of white matter shows rows of small, round, dark nuclei, each in a clear ring. The frozen section of the same piece showed the same nuclei without rings. What explains the difference?', ['Edema round the cells in the paraffin piece', 'The ring is an artifact of fixation and processing', 'The frozen piece came from gray matter', 'The paraffin piece holds an oligodendroglioma'], 1, 'The clear halo round oligodendrocytes forms when tissue is fixed by immersion and processed. Frozen sections skip that step. A glioma is not proved by halos: normal rows of evenly spaced oligodendrocytes have them too. Edema would loosen the whole background, not draw rings round one cell type.', ['halo']),
  Q('normal-cells', 2, 'A NeuN stain of the cerebellum shows brown granule cells and a row of large unstained flask-shaped cells. The patient had no neurologic disease. What do you conclude?', ['The large cells have died without changing shape', 'The antibody failed and the run must be repeated', 'Purkinje cells do not stain for NeuN', 'The large cells are glial'], 2, 'NeuN misses a few neuron types, and Purkinje cells are the best known. The brown granule cells are the built-in control, so the run worked. Dead Purkinje cells would be shrunken and pink on H&E.', ['neun']),
  Q('normal-cells', 3, 'In the deep cortex of a healthy adult, GFAP stains fibers under the pia and in white matter but very few cells in the middle layers. What does this mean?', ['Widespread loss of astrocytes from the middle layers of cortex', 'Failed antigen retrieval', 'Alexander disease', 'Normal astrocytes with too little GFAP to see'], 3, 'Many mature astrocytes in healthy gray matter hold no detectable GFAP. The stained pia and white matter prove that the stain worked. Alexander disease does the opposite: GFAP piles up in Rosenthal fibers.', ['astro']),
  Q('normal-cells', 4, 'An 82 year old without dementia has smooth, round, blue-gray bodies of 5 to 20 um packed under the pia. PAS turns them magenta. They have no wall, no buds and no surrounding reaction. What are they?', ['Corpora amylacea', 'Cryptococci', 'Psammoma bodies', 'Lafora bodies'], 0, 'Corpora amylacea are glucose polymer in astrocyte processes and gather under the pia and round ventricles with age. Cryptococci vary in size, bud, and sit in a clear capsule space. Psammoma bodies are layered calcium. Lafora bodies lie inside neurons of a young person with epilepsy.', ['amyl']),
  Q('normal-cells', 5, 'A slide of cortex shows a giant pyramidal neuron about 90 um long in the deep part of layer 5. Which region is this?', ['Primary visual cortex', 'Primary motor cortex', 'Entorhinal cortex', 'CA1 of the hippocampus'], 1, 'Betz cells are 60 to 110 um long and lie only in layer 5b of the primary motor cortex. Visual cortex shows a thick granular layer 4 with a pale stripe. Entorhinal cortex has islands of large neurons in layer 2, near the surface.', ['betz', 'ento']),
  Q('normal-cells', 6, 'Which statement about human brain cells is supported by modern counts?', ['Glia outnumber neurons 10 to 1', 'Half of all neurons are found in the cerebral cortex', 'Neurons and other cells are about equal in number', 'The brain holds one trillion glial cells'], 2, 'The adult male brain has about 86 billion neurons and 85 billion other cells. The 10 to 1 ratio and the trillion glia were repeated for 50 years without counts behind them. The cortex holds only about 19 of 100 neurons; the cerebellum holds most.', ['count', 'ratio']),
  Q('normal-cells', 7, 'A nucleus in gray matter is thin, dark and bent like a comma, with no visible body. CD68 marks a few grains beside it. Where does this cell line come from?', ['The neural crest', 'The neuroepithelium of the ventricle wall', 'Adult bone marrow, replaced every few weeks', 'The yolk sac of the early embryo'], 3, 'This is microglia. It descends from yolk sac macrophages that enter the early brain and then renew themselves on the spot. Blood monocytes join only when tissue is injured. Astrocytes and oligodendrocytes are the cells that come from the neuroepithelium.', ['micro']),
];
const cellsF = C('normal-cells', [
  ['Nissl substance', 'Clumps of rough endoplasmic reticulum in the neuron body and dendrites. Absent at the axon hillock.'],
  ['Glia to neuron ratio in the whole brain', 'Below 1 to 1: about 85 billion other cells to 86 billion neurons.'],
  ['Neurons that do not stain for NeuN', 'Purkinje cells, olfactory mitral cells, photoreceptors; part of the nigra stains weakly.'],
  ['Why an oligodendrocyte has a halo', 'Fixation artifact. Missing in frozen sections and smears.'],
  ['Origin of microglia', 'Yolk sac macrophages, which renew themselves in the brain.'],
  ['Processes per oligodendrocyte', '20 to 60, each making an internode of about 20 to 200 um.'],
  ['Betz cell', 'Giant pyramidal neuron, 60 to 110 um long, layer 5b of primary motor cortex.'],
  ['Corpora amylacea', 'Glucose polymer balls up to 30 um in astrocyte processes, under the pia and round ventricles. PAS positive. Age, not disease.'],
  ['Granulovacuolar body', 'Clear vacuole of 3 to 5 um with a dark grain of 0.5 to 1.5 um, in CA1, CA2 and subiculum.'],
  ['Marinesco body against Lewy body', 'Marinesco: small pink ball in the nucleus. Lewy: pink ball with a halo in the cell body.'],
]);
const cellsK: CaseFile[] = [
  K('normal-cells', 1, 'Too many small blue cells', 'Frozen section, posterior fossa, 6 year old girl', [
    step('Headache and vomiting for 3 weeks. MRI shows a cystic mass in the left cerebellar hemisphere. The surgeon sends the first tiny piece. It shows sheets of small, dark, round nuclei with pink clearings between them. What do you look for first?', [['Age', '6 years'], ['Site', 'Left cerebellar hemisphere'], ['Piece', '2 mm, partly crushed']], [
      ['-Mitoses, and if there are any, call medulloblastoma', 'Too soon. First rule out the normal tissue that looks the same: the granular layer.'],
      ['+Neighbors: Purkinje cells and a molecular layer', 'Right. If the sheet has a straight edge with flask-shaped neurons and a pale layer beyond, it is normal cortex.'],
      ['-A lymphocyte marker, because these small round cells are lymphocytes', 'Granule cells are as small as lymphocytes but have neuropil clearings (glomeruli) between them.'],
    ]),
    step('At the edge lie three flask-shaped neurons in a row, then a pale pink layer with few nuclei. The small cells are even in size. No mitoses.', [['Mitoses', 'None in 20 fields'], ['Nuclei', 'Round, even, touching but not molded']], [
      ['-Medulloblastoma, classic', 'Its nuclei vary, mold each other and divide. There would be no orderly Purkinje row at the border.'],
      ['-Lymphoma', 'Lymphoma cells are larger and crowd round vessels.'],
      ['+Normal cerebellar cortex', 'Right. Granular layer, Purkinje row, molecular layer, in that order.'],
    ]),
    step('What do you tell the surgeon?', [], [
      ['+"Cerebellar cortex, no lesion seen. Please send tissue from the mass or cyst wall."', 'Right. Name the tissue, say that it does not explain the mass, and ask for more.'],
      ['-"No tumor present. The mass is not neoplastic, the operation can be closed."', 'Too strong. The sample missed the target. It does not exclude a tumor.'],
      ['-"Small blue cell tumor, defer."', 'This would start the wrong plan for the operation.'],
    ]),
    step('The next piece shows loose and compact areas of thin hair-like cells with bright red corkscrew rods.', [['GFAP', 'Strongly positive'], ['Mitoses', 'Very rare']], [
      ['-Normal Bergmann glia', 'Bergmann glia form one line at the Purkinje row, not a mass.'],
      ['+Favors pilocytic astrocytoma', 'Right: two patterns with Rosenthal fibers in a cystic cerebellar mass of a child. See the topic on pilocytic astrocytoma.'],
      ['-Medulloblastoma with maturation', 'No small blue cell component here, and the cells are GFAP positive and bland.'],
    ]),
  ], 'Before you name a tumor of small blue cells in the cerebellum, find the Purkinje cells. If they stand in a row at the edge, you are looking at normal cortex.', ['neun', 'rosen']),
  K('normal-cells', 2, 'Yeast under the pia?', 'Autopsy, 79 year old man, no dementia', [
    step('The resident calls you: dozens of round, blue-gray bodies lie under the pia of the temporal lobe. "Cryptococcus?" What feature would prove a fungus?', [['Size', '5 to 20 um'], ['Background', 'No meningitis']], [
      ['-A strong magenta color on the PAS stain', 'PAS colors both fungus walls and corpora amylacea. It cannot decide.'],
      ['+Budding, a wall and a clear capsule space', 'Right. Cryptococci show a wall inside a clear space and narrow buds.'],
      ['-A round shape', 'Both are round.'],
    ]),
    step('There is no bud and no clear space. The bodies are smooth and lie in the meshwork of glial fibers, more of them near the hippocampus and round the ventricle.', [['Mucicarmine', 'Negative'], ['PAS', 'Magenta'], ['Inflammation', 'None']], [
      ['-Psammoma bodies of the meninges', 'Those are layered calcium and would be dark purple.'],
      ['-Lewy bodies', 'Lewy bodies are pink and lie inside neurons.'],
      ['+Corpora amylacea', 'Right: glucose polymer in astrocyte processes, a mark of age.'],
    ]),
    step('What do you write in the report?', [], [
      ['-"Fungal elements cannot be excluded."', 'They can. This line would trigger treatment of a disease that is not there.'],
      ['+Nothing, or "corpora amylacea, usual for age"', 'Right. They need no comment at 79.'],
      ['-"Polyglucosan body disease."', 'That needs polyglucosan in axons and neurons with fitting illness.'],
    ]),
    step('On the same slides, CA1 neurons show clear bubbles with a dark grain, and a few bright pink rods lie beside them. He had no memory trouble. How do you read these?', [['Tau in hippocampus', 'A few tangles'], ['Beta-amyloid', 'None']], [
      ['+Changes of age, seen more often in Alzheimer disease', 'Right. Granulovacuoles and Hirano bodies rise with age and are common in Alzheimer disease, but do not make the diagnosis.'],
      ['-Proof of Alzheimer disease in a man without symptoms', 'The diagnosis needs amyloid plaques and tangles in a set pattern. See the topic on Alzheimer disease.'],
      ['-Viral inclusions', 'Those lie in the nucleus and come with inflammation.'],
    ]),
  ], 'Round and PAS positive is not enough for a fungus. Look for buds, a wall and a capsule space, and know what an old brain normally shows.', ['amyl', 'gvd']),
];

/* ───────────── 2. normal-regions ───────────── */
const regions: Topic = {
  id: 'normal-regions', name: 'Where am I? Regions and layers', short: 'Regions', pillar: 'normal', hue: 280, icon: 'Layers',
  oneLiner: 'Each region has one or two landmarks that no other region has. Find the landmark, name the place, then judge the change.',
  bigIdeas: [
    'Name the region before the lesion. The same field is normal in one place or age and abnormal in another.',
    'Cortex is read from the pia down: layer 1 empty, then the landmark layer. Betz cells say motor, a striped layer 4 says visual, islands in layer 2 say entorhinal.',
    'The hippocampus is a row of sectors with different weak points. CA1 dies first, CA2 last.',
    'Pigment you can see without a stain marks three places: nigra, ceruleus and the vagal nucleus.',
    'A newborn cerebellum has four layers. The extra one is gone by the end of the second year.',
    'Myelin arrives on a timetable. What is blue on Luxol fast blue tells the age, and what is pale may be normal.',
  ],
  tools: ['where-am-i', 'hippocampus-map', 'myelin-clock', 'cord-levels'],
  facts: [
    F('The words', '- Cytoarchitecture: how the size, shape and packing of cells differ from place to place.\n- Granular cortex: thick layer 4 of small neurons (sensory). Motor cortex has only a thin one.\n- Sector: a stretch of the hippocampus, CA1 to CA4 (CA = cornu ammonis, Ammon horn).\n- Subiculum: the cortex between CA1 and the entorhinal cortex.\n- Hilus: the space inside the curve of the dentate gyrus; CA4 lies there.\n- Germinal matrix: the layer of precursors under the ventricle wall of a fetus.\n- External granular layer: precursors of granule cells under the pia of the young cerebellum.', ['area4', 'hs', 'matrix', 'egl']),
    F('The six layers', '- 1 Molecular: fibers, hardly a neuron.\n- 2 External granular: small neurons.\n- 3 External pyramidal: medium pyramids that talk to other cortex.\n- 4 Internal granular: small round neurons, the main landing place of fibers from the thalamus.\n- 5 Internal pyramidal: the largest pyramids, output to brain stem and cord.\n- 6 Multiform: mixed shapes, then white matter.\nBorders are soft. A tilted section makes layers look too thick or double: judge only where neurons point straight to the pia.', ['area4']),
    F('Cortex with a signature', '- Motor (area 4): Betz cells in layer 5b. Layer 4 is thin and easy to miss, but it is there: "agranular" is out of date for this area.\n- Visual (area 17): dense layer 4 split by a pale, cell-poor stripe, the line of Gennari (4B), visible to the naked eye.\n- Entorhinal: bumps on the surface, islands of large star-shaped neurons in layer 2, and a cell-free stripe, the lamina dissecans, in the middle. Tangles of Alzheimer disease appear here early ([[alzheimer]]).', ['betz', 'area4', 'genna', 'ento'], { updated: 'Motor cortex revised' }),
    F('The hippocampus', '- Dentate gyrus: a tight dark band of small granule cells.\n- CA4: large scattered neurons inside its curve.\n- CA3, then CA2: narrow, crowded, large neurons.\n- CA1 (Sommer sector): broad, loose band of pyramids.\n- Subiculum: wider still, then entorhinal cortex.\nWhat kills: lack of oxygen takes CA1 first. Epilepsy type 1 takes CA1 and CA4, type 2 CA1, type 3 CA4. Classical loss: CA1 80% or more, CA4 40% or more, CA2 and CA3 30% or less. CA2 is the survivor ([[epilepsy-tissue]]).', ['hs', 'hs2', 'hypox']),
    F('Basal ganglia', '- Putamen and caudate: many medium round neurons, a large one here and there, and round bundles of myelinated axons crossing between them, the pencil fibers. Blue bundles on a pale ground in Luxol fast blue.\n- Globus pallidus: fewer, large neurons among dense myelin. Specks of mineral round its vessels are common with age.\n- Thalamus: groups of medium and large neurons divided by thin sheets of white matter.', ['hypox']),
    F('Nigra and ceruleus', 'The pars compacta of the nigra holds large pigmented neurons in clusters. Young adults have about 424,000 per side, older adults about 305,000: 4 to 5 of 100 lost per decade. Normal aging spares the lateral ventral tier (2.1% a decade). Parkinson disease takes that tier first (91% lost). So where the gap lies matters more than how many cells are gone ([[lewy-body]]). The ceruleus is a tight pigmented group beside the fourth ventricle.', ['nigra', 'fearn', 'melanin']),
    F('Cerebellum', 'Adult: molecular layer, one row of Purkinje cells with Bergmann glia between them, granular layer with pink clearings (glomeruli), white matter.\nNewborn: a fourth layer, the external granular layer, lies under the pia. It is thickest at 20 to 32 weeks of gestation, thins after birth and has gone by the end of the second year. Many texts say one year. Purkinje cells already stand in one row at 20 to 24 weeks.', ['egl'], { updated: 'Age revised', varies: true }),
    F('Brain stem landmarks', '- Midbrain: nigra, red nucleus, aqueduct.\n- Pons: gray islands among crossing and descending bundles.\n- Medulla: inferior olive, a folded ribbon of round neurons that fill with lipofuscin early. In the olive and parts of the hypothalamus, Nissl lies at the rim while the nucleus stays central: normal, not chromatolysis.', ['chroma', 'lipo']),
    F('Spinal cord by level', '- Cervical: wide oval, large front horns, the most white matter.\n- Thoracic: round, thin horns, a small side horn (T1 to L2) and Clarke nucleus.\n- Lumbar: round, big plump horns, less white matter.\n- Sacral: small, mostly gray.\nWhite matter grows toward the head because tracts add up. The cord ends at L1 to L2 in adults and near the top of L3 in young children.', ['cord']),
    F('Pituitary, front and back', 'Front lobe: nests of mixed cells in a reticulin net. About 40% acidophils (growth hormone, prolactin), 10% basophils (ACTH, TSH, FSH and LH), 50% pale chromophobes. Growth hormone cells fill the sides, ACTH cells the middle, so one field of one color can be normal. In a tumor the net breaks ([[pitnet]]).\nBack lobe: looks like brain. Axon ends, Herring bodies, and pituicytes that stain for TTF-1. Purple cells creeping in from the front (basophil invasion) come with age.', ['pit']),
    F('Pineal, meninges, plexus', '- Pineal: lobules of synaptophysin-positive pineocytes between bands of glia, with concentric calcium. On CT of 460 children calcium was seen in 7% at 3 to 6 years and 51.6% at 12 to 15 years.\n- Dura: dense collagen. Arachnoid: thin sheet with cap cells. Pia: a film on the cortex, which dips in with the vessels.\n- Choroid plexus: fronds with one cell layer; laminated calcium in the stalk is normal.', ['pineal', 'pit']),
    F('The young brain', '- Germinal matrix: dense dark cells under the ventricle wall, thickest over the head of the caudate. It thins after 24 weeks and is almost gone by 36 to 37. Its thin vessels bleed in the first 3 days of life of a preterm infant ([[newborn-brain]]).\n- Brain weight: 380 g (boys) and 360 g (girls) at birth, 1,270 and 1,090 g at 3 years, 1,450 and 1,310 g at 19 to 21 years. From 45 to 50 it falls, by about 11% past 86.', ['matrix', 'weight', 'weight2']),
    F('The myelin timetable', 'First seen in tissue, weeks of gestation: medial longitudinal fasciculus 20, medial lemniscus 23, inferior cerebellar peduncle 24, superior 26, corona radiata center 27 to 28, back limb of the internal capsule 32, front limb and optic radiation 38.\nAfter birth, on MRI: splenium about 3 months, genu about 6, all but a thin rim under the cortex by 8, nearly everything by 24.\nRules such as "sensory before motor" have exceptions: 162 infants showed eight patterns. Grade against the inferior cerebellar peduncle.', ['mypre', 'myfet', 'mypost', 'mymri', 'kinney', 'brody']),
  ],
  traps: [
    'Calling the external granular layer of an infant "medulloblastoma" or "meningitis".',
    'Calling the germinal matrix of a preterm infant a tumor.',
    'Reporting "loss of myelin" in a 2 month old whose frontal white matter is simply not myelinated yet.',
    'Calling the posterior pituitary a glioma: it is glial, TTF-1 positive and normal.',
    'Judging cortical layers on a tilted section.',
    'Counting nigral neurons without saying which tier is empty.',
  ],
};
const regionsQ: Question[] = [
  Q('normal-regions', 1, 'The cerebellum of a 5 month old who died suddenly shows a dark band, a few cells thick, of small nuclei with mitoses just under the pia. Purkinje cells stand in one row. What is the band?', ['Leptomeningeal medulloblastoma', 'The external granular layer, normal at this age', 'Lymphocytic meningitis', 'A cortical malformation with an extra layer of neurons'], 1, 'The external granular layer holds dividing granule cell precursors and disappears only by the end of the second year. Mitoses are expected in it. Tumor in the meninges would lie in the subarachnoid space and form clumps, and meningitis would fill that space, not the outer edge of the cortex.', ['egl']),
  Q('normal-regions', 2, 'A cortical section has a thick band of crowded small neurons split by a pale, cell-poor stripe that could be seen on the cut brain as a white line. Which cortex is it?', ['Primary motor', 'Entorhinal', 'Insular', 'Primary visual'], 3, 'The stripe is the line of Gennari, sublayer 4B of the primary visual cortex. Motor cortex has a thin layer 4 and Betz cells. Entorhinal cortex also has a pale stripe, but it is the lamina dissecans, and the crowded cells above are islands of large neurons, not small ones.', ['genna', 'ento']),
  Q('normal-regions', 3, 'A hippocampus removed for epilepsy has almost no neurons in CA1 and in the hilus, while CA2 and the dentate band are well kept. Which pattern is this?', ['ILAE type 1', 'ILAE type 2', 'ILAE type 3', 'No hippocampal sclerosis'], 0, 'Type 1 is severe loss in CA1 and CA4. Type 2 is mainly CA1, type 3 mainly CA4. CA2 is the sector that resists, and it serves as your inner comparison. "No sclerosis" means normal neuron numbers with gliosis only.', ['hs']),
  Q('normal-regions', 4, 'Two brains of 78 year olds each have fewer nigral neurons than a young brain. In brain A the loss is spread, with the lateral ventral tier kept. In brain B the lateral ventral tier is nearly empty. Which reading fits?', ['Both show normal aging, since both are 78 years old', 'A is Parkinson disease, B is aging', 'A is aging, B suggests Parkinson disease', 'Both show Parkinson disease'], 2, 'Aging removes about 4 to 5 of 100 neurons per decade and spares the lateral ventral tier. Parkinson disease empties that tier first, with about 91% lost. The next step in B is a look for Lewy bodies.', ['fearn', 'nigra']),
  Q('normal-regions', 5, 'Tissue from the back of the sella is fibrillary, with spindle nuclei that stain for TTF-1 and smooth pink oval bodies positive for neurofilament. What is it?', ['Metastasis of lung cancer', 'Posterior pituitary', 'Pilocytic astrocytoma', 'Pituicytoma'], 1, 'Pituicytes are glia that carry TTF-1, and the pink bodies are Herring bodies, swollen axon ends. TTF-1 alone must not lead to lung cancer, which would be keratin positive. A pituicytoma is solid, made of spindle cells in bundles, and has no Herring bodies.', ['pit']),
  Q('normal-regions', 6, 'In a baby who died at term, the medial lemniscus, the inferior cerebellar peduncle and the back limb of the internal capsule are blue on Luxol fast blue. The frontal white matter and the corpus callosum are pale. What does this show?', ['A leukodystrophy', 'Loss of white matter from lack of oxygen', 'A failed stain', 'Myelin that fits the age'], 3, 'At term only early tracts carry myelin. The corpus callosum follows about 3 months (splenium) and 6 months (genu) after birth, and the frontal white matter later still. The blue brain stem is the control that the stain worked. A leukodystrophy destroys or never makes myelin where it is due.', ['mypre', 'mypost', 'brody']),
  Q('normal-regions', 7, 'A cross section of cord is round, with slender front horns, a small pointed side horn, and a rounded group of large neurons at the base of each back horn. Which level is it?', ['C6', 'T8', 'L5', 'S3'], 1, 'The side horn is present from T1 to L2 and the group at the base of the back horn is Clarke nucleus. Both with slender horns mean thoracic. C6 and L5 have large front horns for the limbs. S3 is small with little white matter.', ['cord']),
];
const regionsF = C('normal-regions', [
  ['Line of Gennari', 'Pale, cell-poor, myelinated stripe in layer 4 (4B) of the primary visual cortex. Visible to the naked eye.'],
  ['Landmark of motor cortex', 'Betz cells in layer 5b. Layer 4 is thin, not absent.'],
  ['Landmark of entorhinal cortex', 'Islands of large stellate neurons in layer 2 and the cell-free lamina dissecans.'],
  ['Hippocampal sector most sensitive to lack of oxygen', 'CA1, the Sommer sector.'],
  ['Hippocampal sector that survives best', 'CA2.'],
  ['ILAE hippocampal sclerosis types', 'Type 1: CA1 and CA4. Type 2: CA1. Type 3: CA4.'],
  ['External granular layer', 'Dividing granule cell precursors under the cerebellar pia. Thickest at 20 to 32 weeks, gone by the end of year 2.'],
  ['Germinal matrix timetable', 'Thins after 24 weeks, almost gone by 36 to 37 weeks of gestation.'],
  ['Lateral horn', 'Side horn of autonomic neurons, T1 to L2.'],
  ['Pituicyte', 'Glial cell of the posterior pituitary. TTF-1 positive.'],
]);
const regionsK: CaseFile[] = [
  K('normal-regions', 1, 'The pale white matter of a baby', 'Autopsy, girl, 7 weeks old, born at term', [
    step('She died of a heart malformation. The brain weighs 480 g. On Luxol fast blue the frontal white matter is pale. A colleague asks: "Leukodystrophy?" What do you check first?', [['Brain weight', '480 g'], ['Frontal white matter', 'Pale on LFB', 'low']], [
      ['+Tracts that should be blue by now', 'Right. Compare with the inferior cerebellar peduncle, the inner standard used in the autopsy studies.'],
      ['-Genes for leukodystrophy', 'Not before you know whether anything is missing for her age.'],
      ['-The adult control slide of the same stain', 'It proves the stain, but an adult brain is the wrong comparison.'],
    ]),
    step('Medial lemniscus, cerebellar peduncles and the back limb of the internal capsule are blue. Optic radiation shows early blue threads. Corpus callosum and frontal poles are pale.', [['Inferior cerebellar peduncle', 'Fully blue'], ['Back limb, internal capsule', 'Blue'], ['Corpus callosum', 'Pale']], [
      ['-Delayed by about 6 months', 'The callosum is expected only from about 3 months after birth.'],
      ['-Loss of myelin', 'Loss would leave macrophages full of debris, and gliosis.'],
      ['+Normal for 7 weeks', 'Right. Early tracts are done, late ones have not begun.'],
    ]),
    step('H&E of the pale frontal white matter shows many glial nuclei, no macrophages, and no large pink astrocytes.', [['CD68', 'Scattered resting microglia'], ['GFAP', 'Fine fibers only']], [
      ['-Call gliosis because there are so many nuclei', 'White matter that is about to myelinate is full of glial precursors and young oligodendrocytes.'],
      ['+Accept as premyelination tissue', 'Right. Many nuclei, no debris and no reaction fit growth, not damage.'],
      ['-Call it a diffuse glioma of both frontal lobes', 'The nuclei are even and small, and the change is on both sides.'],
    ]),
    step('What goes into the report?', [], [
      ['-"Frontal demyelination."', 'Nothing was lost. This word points to a disease.'],
      ['+"Myelination in keeping with age."', 'Right, and name the tracts you compared.'],
      ['-"White matter not assessable in infancy."', 'It is assessable with the right timetable.'],
    ]),
  ], 'Myelin is a clock. Ask which tracts are due at this age before you call any of them missing.', ['brody', 'mypre', 'mypost']),
  K('normal-regions', 2, 'A lung marker in the sella', 'Transsphenoidal surgery, 61 year old man, former smoker', [
    step('A 9 mm adenoma was removed. A second small piece, "back wall", shows fibrillary tissue with spindle nuclei. TTF-1 was ordered because of his smoking and is positive. What next?', [['TTF-1', 'Positive', 'high'], ['Piece', '3 mm, fibrillary'], ['Chest CT', 'Not done']], [
      ['-Report metastatic lung adenocarcinoma in the sella', 'Carcinoma is made of epithelial cells. Look at the H&E and keratin first.'],
      ['+Look at keratin, neurofilament and the H&E again', 'Right. Ask which normal tissue of this site carries TTF-1.'],
      ['-Repeat the TTF-1 with a new antibody', 'The stain is not the problem.'],
    ]),
    step('Keratin is negative. Neurofilament shows many fine axons and smooth oval swellings. Nuclei are bland and sparse, with capillaries between them.', [['Keratin', 'Negative'], ['Neurofilament', 'Axons and swellings'], ['Ki-67', 'Under 1%']], [
      ['-Pituicytoma', 'A tumor of pituicytes is solid and cellular, with few or no axons running through it.'],
      ['-Schwannoma', 'Schwannoma cells do not carry TTF-1.'],
      ['+Normal posterior pituitary', 'Right. Axons, Herring bodies and pituicytes.'],
    ]),
    step('At the edge, single purple cells lie among the fibers. They stain for ACTH.', [['ACTH', 'Positive in single cells'], ['Reticulin', 'No nodule']], [
      ['+Basophil invasion, a change of age', 'Right. ACTH cells from the middle zone wander back with age.'],
      ['-Invasion by a corticotroph tumor of the front lobe', 'A tumor forms a nodule with broken reticulin. Single scattered cells do not.'],
      ['-Mislabeled tissue', 'This is a well-known normal finding.'],
    ]),
    step('What does the surgeon need to hear?', [], [
      ['-"Tumor extends into the neurohypophysis."', 'Not shown, and it would change follow-up.'],
      ['-"TTF-1 positive tissue. A full lung workup with PET is advised."', 'Nothing here points to the lung.'],
      ['+"Posterior pituitary without tumor; look out for diabetes insipidus."', 'Right. Normal back lobe was removed, and that can matter to the patient.'],
    ]),
  ], 'A marker names a cell only if you know which normal cells at that site carry it. In the sella, TTF-1 belongs to the pituicyte.', ['pit']),
];

/* ───────────── 3. cell-reactions ───────────── */
const react: Topic = {
  id: 'cell-reactions', name: 'How brain cells react', short: 'Reactions', pillar: 'normal', hue: 300, icon: 'Activity',
  oneLiner: 'The brain has a short list of responses. Each has a look, a cause and a clock.',
  bigIdeas: [
    'Red means dead. A shrunken pink neuron with a small dark nucleus has died, and it takes about 6 hours to show.',
    'Swollen with a side nucleus means alive: chromatolysis is a neuron trying to mend its axon.',
    'Dark purple and shrunken usually means handling, not disease.',
    'The order after an infarct is fixed: red neurons, neutrophils, macrophages, gliosis, cavity. The dates overlap.',
    'Gliosis is evenly spaced, tumor is not.',
    'Infants react differently: nuclei break up, mineral comes within a week, and damaged tissue melts into cysts.',
  ],
  tools: ['reaction-clock', 'real-or-artifact', 'reaction-match'],
  facts: [
    F('The words', '- Pyknosis: the nucleus shrinks to a dark drop. Karyorrhexis: it breaks into balls. Karyolysis: it fades.\n- Gliosis: astrocytes grow and add fibers. Gemistocyte: an astrocyte with a plump pink body.\n- Neuronophagia: microglia eating a dead neuron.\n- Spheroid: a ball-shaped swelling of an axon.\n- Wallerian change: the breakdown of the axon and its myelin beyond a cut.\n- Autolysis: a cell digested by its own enzymes after death of the body.\n- Ferrugination: a dead neuron crusted with calcium and iron.', ['hypox', 'astro', 'necro', 'nodule']),
    F('The red neuron', 'Shrunken, angular, bright pink body; no Nissl; small, dark nucleus without a nucleolus. Pink because the ribosomes are gone and the proteins have clumped.\n- Swelling and pallor: 15 to 30 minutes.\n- Red in number: rarely before 6 hours.\n- Eaten: within 7 to 9 days.\nCauses: lack of oxygen or blood flow, low sugar, long seizures. First to go: CA1 and Purkinje cells ([[hypoxic-brain]]). It needs a living circulation after the insult: a person who died at once has none.', ['hypox']),
    F('The clock of an infarct', 'Autopsy series of 31 infarcts:\n- Days 1 to 4: red neurons, dying oligodendrocytes, neutrophils.\n- Days 5 to 7: macrophages, new vessels.\n- Days 8 to 14: neuron ghosts, macrophages, gemistocytes. No neutrophils.\n- Days 15 to 27: no red neurons, no myelin in the center.\nA second series of 137 infarcts saw acute inflammation from day 3 to 37 and a resorbed cavity from day 26 to 23 years. So give a range, not a day ([[infarct]]).', ['chuaqui', 'mena'], { varies: true }),
    F('Chromatolysis', 'A cut or sick axon makes its neuron swell. Nissl breaks up in the center, the body becomes round, pale and glassy, and the nucleus moves to the edge. The cell is alive and making repair proteins. Recovery starts when Nissl gathers again from the middle. Seen in anterior horn cells after nerve or root injury, and in widespread form in some vitamin and metabolic diseases. Mimic: neurons of the olive and hypothalamus normally keep Nissl at the rim, but their nucleus stays central.', ['chroma']),
    F('Gliosis', 'Astrocyte nuclei grow within about 3 days; plump bodies are clear by days 5 to 7. Weeks later the bodies shrink and a mat of fibers stays for life. It runs from mild (each cell keeps its own territory) to a dense scar. Even spacing, long tapering processes and no nuclear atypia separate it from [[astrocytoma]]. IDH1 R132H and p53 help when the H&E does not.\nBergmann gliosis: a band of astrocytes where Purkinje cells were.', ['astro', 'hypox', 'infant']),
    F('Rosenthal fibers', 'Bright red, beaded or corkscrew rods inside astrocyte processes, 10 to 40 um wide and up to 100 um long. They hold GFAP with ubiquitin and heat shock proteins. Electron microscopy: dense grainy masses among filaments. They mean slow, old change:\n- dense gliosis beside a syrinx, cyst, vascular malformation or slow tumor (craniopharyngioma, hemangioblastoma)\n- [[pilocytic]] astrocytoma\n- Alexander disease, all over the brain of a child ([[leukodystrophy]])', ['rosen']),
    F('Alzheimer type II astrocyte', 'Large, clear, swollen nucleus with a thin rim, often in pairs, no visible body. GFAP is weak or negative; S100 may mark it. Cause: ammonia, turned into glutamine inside the astrocyte. Find it in deep cortex, basal ganglia and pons in liver failure, and in children with urea cycle disorders. It has nothing to do with Alzheimer disease; the same man described both ([[toxic-metabolic]]).', ['alz2']),
    F('Microglia and macrophages', '- Rod cells: long thin nuclei, spread through cortex in slow disease.\n- Microglial nodule: a cluster, often round a dying neuron. With lymphocytes round vessels it means viral or autoimmune encephalitis until disproved ([[virus-brain]]). MS can show nodules too.\n- Foamy macrophages: round, sharp border, small bland nucleus, full of debris. They mean destroyed tissue (infarct, demyelination, treatment). In a small biopsy they can pass for oligodendroglioma: CD68 settles it.\nNeuronophagia is typical of infection, not of infarcts.', ['nodule', 'mena', 'micro']),
    F('Axons', 'Cargo piles up where transport stops.\n- Beta-APP: reported from 35 minutes, reliable by about 2 hours.\n- Swollen axons on H&E: 10 to 24 hours.\n- APP fades after about a week and may be gone by 30 days.\nAPP along a zigzag line or at the edge of an infarct means lack of blood flow; single swellings along tracts fit stretch injury ([[head-injury]]). Beyond the cut the axon and its myelin break down over months, and a pale shrunken tract stays.', ['app', 'hypox']),
    F('Dark neurons and other artifacts', '- Dark neuron: shrunken, purple body and nucleus, corkscrew dendrite, normal tissue round it. Made by touching or squeezing brain before it is fixed. A normal-sized nucleolus favors artifact. Common at the edge of biopsies.\n- Vacuoles in white matter: uneven size, no debris, no reaction.\n- Autolysis: the granular layer of the cerebellum fades first, with no cell reaction.\n- Bone dust: dark splinters on the surface, from the saw.\nReal injury brings company: pallor, microglia, astrocytes.', ['dark', 'hypox', 'artif']),
    F('Ferruginated neurons', 'Dead neurons at the edge of old damage that took up calcium and iron: dark, crusted outlines with processes attached. They last for years. Do not read them as fungal hyphae or red neurons. In infants mineral appears within a week of the injury, so it dates a lesion differently from an adult one.', ['necro', 'infant']),
    F('Newborns and infants', '- Dying neurons break into round dark balls (karyorrhexis) instead of turning red.\n- Pontosubicular necrosis: after 29 weeks such cells lie only in pons and subiculum; in infants born before 28 weeks also in olive, thalamus, basal ganglia and cortex.\n- Reactive astrocytes within 3 days, macrophages after several days, mineral within a week.\n- Little gliosis and more cysts, because young tissue holds much water and few fibers ([[newborn-brain]]).', ['psn', 'infant', 'hypox']),
    F('What the report must say', 'Name the reaction, the place, and a time range with its reason: "red neurons in CA1 and Purkinje cells, no macrophages: about 6 hours to 4 days". Say if the pattern is selective (neurons only) or complete (all cells). If you call something an artifact, say why.', ['hypox', 'chuaqui']),
  ],
  traps: [
    'Calling dark neurons ischemic. Red is dead, purple is usually handling.',
    'Giving an exact day for an infarct. The series overlap by weeks.',
    'Looking for red neurons in a person who died at the scene.',
    'Grading a "glioma" that is a sheet of macrophages.',
    'Calling Alzheimer type II astrocytes a sign of Alzheimer disease.',
    'Reading chromatolysis as cell death.',
  ],
};
const reactQ: Question[] = [
  Q('cell-reactions', 1, 'A cortical biopsy edge shows shrunken, dark purple neurons with corkscrew dendrites. Nucleoli are of normal size, the neuropil is even, and no microglia react. What is the best reading?', ['Neuron death from lack of blood flow about a day ago', 'Handling of the tissue before fixation', 'Early Alzheimer disease', 'Viral infection of neurons'], 1, 'Dark neurons are made by squeezing or touching fresh brain. Normal nucleoli and a quiet background support artifact. Ischemic neurons are pink, not purple, lie in pale bubbly neuropil and lose the nucleolus. Viral infection would bring inflammation.', ['dark', 'hypox']),
  Q('cell-reactions', 2, 'A 58 year old was resuscitated and died 3 hours later. The family asks whether the brain shows damage. CA1 neurons look normal on H&E. What do you say?', ['The brain was not injured during the arrest', 'CA1 was spared, so blood flow must have been restored in time', 'Three hours is too short for red neurons to show', 'The section must be from CA2'], 2, 'Red neurons are rarely seen in number before 6 hours. A normal H&E at 3 hours does not exclude fatal injury. Saying that the brain was spared would be wrong. CA2 is a narrow crowded band and easy to tell from CA1.', ['hypox']),
  Q('cell-reactions', 3, 'Two weeks after the sciatic nerve of a 24 year old was cut, he died of another cause. Motor neurons of the lumbar cord are round and swollen with pale centers and nuclei at the edge. What does this mean?', ['The neurons are alive and respond to the cut axon', 'The neurons have died from a lack of oxygen before death', 'Poliomyelitis', 'A storage disease'], 0, 'This is central chromatolysis: Nissl breaks up in the center and the nucleus moves aside while the cell makes repair proteins. Dead neurons shrink and turn pink. Poliomyelitis brings neuronophagia and lymphocytes. Storage disease fills neurons in many regions, not only those of one nerve.', ['chroma']),
  Q('cell-reactions', 4, 'The putamen of a man with cirrhosis who died in coma shows many pairs of large, clear, almost empty nuclei without visible bodies. GFAP is negative in them. What are they?', ['Alzheimer type I astrocytes', 'Swollen oligodendrocytes', 'Gemistocytes of reactive gliosis', 'Alzheimer type II astrocytes'], 3, 'Ammonia makes astrocyte nuclei swell and clear, and they lose GFAP. Gemistocytes have a plump pink body and strong GFAP. Oligodendrocytes have small dark nuclei in a halo. Alzheimer type I cells are large, lobed and have much cytoplasm; they are typical of Wilson disease.', ['alz2']),
  Q('cell-reactions', 5, 'An infarct shows foamy macrophages, new capillaries, plump astrocytes at the edge, pale outlines of dead neurons, and no neutrophils. Which age fits best?', ['12 hours', '2 days', '10 days', '3 years'], 2, 'In the autopsy series this mix marks days 8 to 14. At 12 hours only red neurons would show. At 2 days neutrophils are present and macrophages are missing. At 3 years there would be a cavity with a fibrillary wall.', ['chuaqui']),
  Q('cell-reactions', 6, 'A 12 year old with fever and seizures had a brain biopsy. It shows clusters of rod and comma-shaped nuclei round dying neurons and lymphocytes round vessels. Which step comes next?', ['Grade the lesion as a diffuse glioma of the cerebral cortex', 'Look for a virus and for antibody-mediated disease', 'Report a recent infarct', 'Report normal reactive cortex'], 1, 'Microglial nodules with neuronophagia and lymphocyte cuffs mean viral or autoimmune encephalitis until disproved. Neuronophagia is not a feature of infarcts. The nuclei are microglia (CD68 positive), not glioma cells.', ['nodule', 'mena']),
  Q('cell-reactions', 7, 'Tissue beside a cyst wall near the optic chiasm of a 9 year old shows dense hair-like GFAP-positive fibers with many bright red corkscrew rods, few bland nuclei and no mitoses. What must you rule out before calling pilocytic astrocytoma?', ['Gliosis next to a craniopharyngioma', 'The fibrous wall of an old abscess', 'A germinoma', 'A recent infarct'], 0, 'Rosenthal fibers form in old, tight gliosis round slow lesions, and a craniopharyngioma is the classic one at this site and age. Look for epithelium, wet keratin and the second, loose pattern of a true pilocytic tumor. An abscess has pus and collagen; a recent infarct has no time to make Rosenthal fibers.', ['rosen']),
];
const reactF = C('cell-reactions', [
  ['Red neuron', 'Shrunken, bright pink body, no Nissl, small dark nucleus, no nucleolus. Dead. Rarely seen in number before 6 hours.'],
  ['Dark neuron', 'Shrunken, purple, corkscrew dendrite, quiet background. Artifact of handling before fixation.'],
  ['Central chromatolysis', 'Swollen round neuron, Nissl gone from the center, nucleus at the edge. Alive, repairing its axon.'],
  ['Infarct, days 8 to 14', 'Macrophages, neuron ghosts, gemistocytes, new vessels, no neutrophils.'],
  ['Neuronophagia', 'Microglia round and eating a dying neuron. Typical of viral infection, not of infarcts.'],
  ['Rosenthal fiber', 'Bright red beaded rod of GFAP and stress proteins in an astrocyte process. Means slow, old change.'],
  ['Alzheimer type II astrocyte', 'Large clear nucleus, GFAP weak, often in pairs. Caused by ammonia.'],
  ['Beta-APP after axon injury', 'Reported from 35 minutes, reliable by about 2 hours, fades after a week.'],
  ['Bergmann gliosis', 'A band of astrocyte nuclei at the Purkinje row after the Purkinje cells died.'],
  ['Pontosubicular necrosis', 'Karyorrhexis of neurons in pons and subiculum of a newborn born after about 29 weeks.'],
]);
const reactK: CaseFile[] = [
  K('cell-reactions', 1, 'How long ago?', 'Autopsy, 66 year old woman, found unconscious', [
    step('She reached the hospital alive and died there. The record of when she fell ill is missing. The left middle cerebral territory is soft and pale. H&E shows pink shrunken neurons and pale, bubbly neuropil. What else do you look for to date it?', [['Brain weight', '1,290 g'], ['Left hemisphere', 'Soft, swollen']], [
      ['-The number of red neurons per square millimeter', 'They look alike from half a day to about a week.'],
      ['+Neutrophils, macrophages and astrocytes', 'Right. The visiting cells tell the time.'],
      ['-Iron', 'Iron dates old bleeding, and this infarct is pale.'],
    ]),
    step('Neutrophils lie in and round small vessels. There are no foamy macrophages. Astrocyte nuclei at the edge are normal in size.', [['Neutrophils', 'Present', 'high'], ['CD68 foam cells', 'None'], ['GFAP at the edge', 'Resting pattern']], [
      ['+About 1 to 4 days', 'Right. Neutrophils without macrophages.'],
      ['-About 10 days', 'Macrophages and gemistocytes would fill the field.'],
      ['-Under 3 hours', 'Red neurons and neutrophils need longer.'],
    ]),
    step('In the right hemisphere some neurons are dark purple with corkscrew dendrites and a normal background. The junior asks whether there is a second infarct.', [['Neuropil', 'Even, no pallor'], ['Nucleoli', 'Normal size']], [
      ['-Yes, a younger infarct', 'Early ischemia gives pallor and swelling, not purple neurons.'],
      ['-Yes, from low blood pressure during transport', 'That hits CA1, Purkinje cells and border zones with pink neurons.'],
      ['+No, these are dark neurons', 'Right: handling artifact.'],
    ]),
    step('How do you word the time in the report?', [], [
      ['-"Infarct, 48 hours old."', 'The series do not allow a single hour or day.'],
      ['+"Infarct, about 1 to 4 days old by histology."', 'Right. A range with its basis.'],
      ['-"Age cannot be determined."', 'It can, within a range.'],
    ]),
  ], 'Red neurons tell you that the tissue died in a living person. Neutrophils, macrophages and astrocytes tell you when.', ['chuaqui', 'mena', 'hypox']),
  K('cell-reactions', 2, 'Clear nuclei in a newborn', 'Autopsy, boy, 6 days old', [
    step('Born at term and well for a day, then sleepy, vomiting, in coma by day 3. Ammonia was 1,450 umol/L. The brain is heavy and swollen. Which cell do you study first?', [['Plasma ammonia', '1,450 umol/L', 'high'], ['Blood sugar', 'Normal'], ['Brain', 'Swollen']], [
      ['-Oligodendrocyte', 'Myelin is scarce at this age and not the main target.'],
      ['+Astrocyte', 'Right. Astrocytes turn ammonia into glutamine and swell.'],
      ['-Ependymal cell', 'It plays no part here.'],
    ]),
    step('Basal ganglia and deep cortex show many large, clear nuclei with a thin rim, in pairs.', [['GFAP', 'Negative in these cells'], ['S100', 'Positive']], [
      ['-Glioma cells', 'They are spread on both sides, with no mass and no atypia.'],
      ['-Neurons with viral change in the nucleus', 'No nucleolus, no body, S100 positive: these are astrocytes.'],
      ['+Alzheimer type II astrocytes', 'Right, the tissue sign of high ammonia at any age.'],
    ]),
    step('The pons and subiculum also hold neurons whose nuclei are broken into round dark balls.', [['Pink shrunken neurons', 'None']], [
      ['+Karyorrhexis: neuron death in newborn style', 'Right. Young neurons break up instead of turning red. Pons and subiculum are the typical places.'],
      ['-Autolysis', 'It would fade all nuclei evenly.'],
      ['-Neutrophils', 'These are single cells with balls of chromatin in the place of neurons.'],
    ]),
    step('What does the report recommend?', [], [
      ['-Testing for Alzheimer disease genes in the family', 'The name of the cell has nothing to do with that disease.'],
      ['-Nothing further, since the tissue changes are not specific', 'They point to ammonia, and the cause can return in the next child.'],
      ['+Metabolic and genetic workup for a urea cycle disorder', 'Right. Ask for stored blood, urine and DNA.'],
    ]),
  ], 'Pairs of large, clear astrocyte nuclei say "ammonia" at any age. In a newborn, think of a urea cycle disorder and protect the next child.', ['alz2', 'psn', 'infant']),
];

export const DOMAIN: Domain = { sources, topics: [cells, regions, react], questions: [...cellsQ, ...regionsQ, ...reactQ], flashcards: [...cellsF, ...regionsF, ...reactF], cases: [...cellsK, ...regionsK, ...reactK],
  notConfirmed: [
    'Normal brain: glia to neuron ratio, total cell numbers, NeuN exceptions, brain weights, infarct periods, nigral tiers, myelination patterns in infants and pontosubicular necrosis were read only as abstracts (or as a table copied by a university page).',
    'Normal brain: the tissue ages for fetal myelin are quoted by two MRI papers from older autopsy work that is not open. The ages after birth are MRI ages from a reference page and a figure legend.',
    'Normal brain: what Hirano bodies are made of (actin), the makeup of the basal ganglia, pons and thalamus, the place of basal ganglia calcium, and the outlines and tract positions of the cord by level are standard teaching that we did not check against an open primary paper.',
    'Normal brain: early lipofuscin in the inferior olive, and Alzheimer type I astrocytes in Wilson disease, are standard teaching not checked at a primary source.',
    'Normal brain: that NeuN also misses the inferior olive and the dentate nucleus is often taught; we found no open paper in human tissue and left it out.',
    'Cell reactions: the day-by-day course between the published periods, and the speed of Wallerian change, are drawn as a teaching model.',
    'Cell reactions: chromatolysis, mineralized neurons, vacuole artifact and bone dust are cited from United States toxicology atlases of animal tissue.',
  ] };
