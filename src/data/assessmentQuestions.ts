export interface Question {
  id: string
  question: string
  options: string[]
  correctIndex: number
  explanation: string
  category: string
}

export const assessmentQuestions: Question[] = [
  // Normal CNS
  {
    id: 'q1',
    question: 'Which glial cell type forms myelin in the CNS?',
    options: ['Astrocytes', 'Oligodendrocytes', 'Microglia', 'Schwann cells'],
    correctIndex: 1,
    explanation: 'Oligodendrocytes form myelin in the CNS, while Schwann cells form myelin in the PNS.',
    category: 'Normal CNS',
  },
  {
    id: 'q2',
    question: 'Which cortical layer receives the primary thalamic input?',
    options: ['Layer I', 'Layer III', 'Layer IV', 'Layer VI'],
    correctIndex: 2,
    explanation: 'Layer IV (internal granular layer) is the main recipient of thalamic afferents.',
    category: 'Normal CNS',
  },
  // Diffuse Gliomas
  {
    id: 'q3',
    question: 'What molecular feature defines oligodendroglioma?',
    options: ['IDH mutation alone', 'ATRX loss', 'IDH mutation AND 1p/19q codeletion', 'EGFR amplification'],
    correctIndex: 2,
    explanation: 'Oligodendroglioma requires BOTH IDH mutation AND 1p/19q whole-arm codeletion by WHO 2021 criteria.',
    category: 'Diffuse Gliomas',
  },
  {
    id: 'q4',
    question: 'Which histologic feature is required for glioblastoma diagnosis?',
    options: ['High cellularity', 'Mitoses', 'Necrosis and/or microvascular proliferation', 'Nuclear atypia'],
    correctIndex: 2,
    explanation: 'Glioblastoma requires necrosis and/or microvascular proliferation as defining histologic criteria.',
    category: 'Diffuse Gliomas',
  },
  // Circumscribed Gliomas
  {
    id: 'q5',
    question: 'What are the characteristic inclusions in pilocytic astrocytoma?',
    options: ['Psammoma bodies', 'Rosenthal fibers and EGBs', 'Verocay bodies', 'Homer-Wright rosettes'],
    correctIndex: 1,
    explanation: 'Pilocytic astrocytoma characteristically contains Rosenthal fibers and eosinophilic granular bodies (EGBs).',
    category: 'Circumscribed Gliomas',
  },
  {
    id: 'q6',
    question: 'Which syndrome is SEGA associated with?',
    options: ['Neurofibromatosis type 1', 'Neurofibromatosis type 2', 'Tuberous sclerosis', 'Von Hippel-Lindau'],
    correctIndex: 2,
    explanation: 'SEGA occurs almost exclusively in patients with tuberous sclerosis complex (TSC).',
    category: 'Circumscribed Gliomas',
  },
  // Embryonal Tumors
  {
    id: 'q7',
    question: 'What is the defining molecular feature of ATRT?',
    options: ['IDH mutation', 'BRAF fusion', 'INI1 (SMARCB1) loss', '1p/19q codeletion'],
    correctIndex: 2,
    explanation: 'ATRT is defined by loss of INI1 (SMARCB1) or rarely SMARCA4.',
    category: 'Embryonal Tumors',
  },
  {
    id: 'q8',
    question: 'What type of rosette is characteristic of medulloblastoma?',
    options: ['Flexner-Wintersteiner rosette', 'Homer-Wright rosette', 'True ependymal rosette', 'Perivascular pseudorosette'],
    correctIndex: 1,
    explanation: 'Homer-Wright rosettes (neuroblastic rosettes with central neuropil) are characteristic of medulloblastoma.',
    category: 'Embryonal Tumors',
  },
  // Meningiomas
  {
    id: 'q9',
    question: 'What is the most reliable immunohistochemical marker for meningioma?',
    options: ['GFAP', 'S100', 'EMA', 'CD34'],
    correctIndex: 2,
    explanation: 'EMA (epithelial membrane antigen) is the most reliable marker for meningioma.',
    category: 'Meningiomas',
  },
  {
    id: 'q10',
    question: 'What mitotic count threshold defines Grade 2 (atypical) meningioma?',
    options: ['≥2 mitoses/10 HPF', '≥4 mitoses/10 HPF', '≥10 mitoses/10 HPF', '≥20 mitoses/10 HPF'],
    correctIndex: 1,
    explanation: '≥4 mitoses per 10 high-power fields defines atypical (Grade 2) meningioma.',
    category: 'Meningiomas',
  },
  // Nerve Tumors
  {
    id: 'q11',
    question: 'What histologic structure is pathognomonic for schwannoma?',
    options: ['Psammoma bodies', 'Verocay bodies', 'Homer-Wright rosettes', 'Rosenthal fibers'],
    correctIndex: 1,
    explanation: 'Verocay bodies are nuclear palisades around central acellular zones, pathognomonic for schwannoma.',
    category: 'Nerve Tumors',
  },
  {
    id: 'q12',
    question: 'Which tumor type is pathognomonic for NF1?',
    options: ['Vestibular schwannoma', 'Plexiform neurofibroma', 'Meningioma', 'Ependymoma'],
    correctIndex: 1,
    explanation: 'Plexiform neurofibroma is pathognomonic for NF1.',
    category: 'Nerve Tumors',
  },
  // Infections
  {
    id: 'q13',
    question: 'What stain highlights the Cryptococcus capsule?',
    options: ['GMS', 'PAS', 'Mucicarmine', 'AFB'],
    correctIndex: 2,
    explanation: 'Mucicarmine stains the thick polysaccharide capsule of Cryptococcus.',
    category: 'Infections',
  },
  {
    id: 'q14',
    question: 'What are Negri bodies associated with?',
    options: ['CMV infection', 'Rabies', 'Herpes encephalitis', 'Toxoplasmosis'],
    correctIndex: 1,
    explanation: 'Negri bodies are eosinophilic cytoplasmic inclusions pathognomonic for rabies.',
    category: 'Infections',
  },
  // Vascular
  {
    id: 'q15',
    question: 'What stain confirms cerebral amyloid angiopathy?',
    options: ['PAS', 'Congo red', 'GMS', 'Luxol fast blue'],
    correctIndex: 1,
    explanation: 'Congo red staining with apple-green birefringence confirms amyloid deposition.',
    category: 'Vascular',
  },
  {
    id: 'q16',
    question: 'What is the typical location of hypertensive hemorrhage?',
    options: ['Lobar (cortex)', 'Basal ganglia', 'Subarachnoid space', 'Subdural space'],
    correctIndex: 1,
    explanation: 'Hypertensive hemorrhages typically occur in basal ganglia, thalamus, pons, or cerebellum.',
    category: 'Vascular',
  },
  // Demyelination
  {
    id: 'q17',
    question: 'What stain is used to evaluate myelin?',
    options: ['PAS', 'Luxol fast blue', 'Reticulin', 'Congo red'],
    correctIndex: 1,
    explanation: 'Luxol fast blue is the standard stain for myelin.',
    category: 'White Matter',
  },
  {
    id: 'q18',
    question: 'What virus causes PML?',
    options: ['CMV', 'HSV', 'JC virus', 'EBV'],
    correctIndex: 2,
    explanation: 'PML is caused by JC polyomavirus reactivation in immunocompromised patients.',
    category: 'White Matter',
  },
  // Degenerative
  {
    id: 'q19',
    question: 'What protein accumulates in Lewy bodies?',
    options: ['Tau', 'Amyloid-beta', 'Alpha-synuclein', 'TDP-43'],
    correctIndex: 2,
    explanation: 'Lewy bodies are composed of aggregated alpha-synuclein protein.',
    category: 'Degenerative',
  },
  {
    id: 'q20',
    question: 'What histologic finding characterizes prion diseases?',
    options: ['Lewy bodies', 'Rosenthal fibers', 'Spongiform change', 'Amyloid plaques'],
    correctIndex: 2,
    explanation: 'Spongiform change (fine vacuolation of neuropil) characterizes prion diseases.',
    category: 'Degenerative',
  },
  // Trauma
  {
    id: 'q21',
    question: 'What immunostain highlights diffuse axonal injury?',
    options: ['GFAP', 'APP', 'Synaptophysin', 'NeuN'],
    correctIndex: 1,
    explanation: 'APP (amyloid precursor protein) accumulates in damaged axons.',
    category: 'Trauma',
  },
  {
    id: 'q22',
    question: 'Which hippocampal region is most vulnerable to hypoxia?',
    options: ['CA2', 'CA1 (Sommer sector)', 'Dentate gyrus', 'CA3'],
    correctIndex: 1,
    explanation: 'CA1 (Sommer sector) is selectively vulnerable to hypoxic injury.',
    category: 'Trauma',
  },
  // Molecular
  {
    id: 'q23',
    question: 'What does ATRX loss indicate in a glioma?',
    options: ['Oligodendroglial lineage', 'Astrocytic lineage', 'Ependymal origin', 'Metastatic tumor'],
    correctIndex: 1,
    explanation: 'ATRX loss indicates astrocytic differentiation.',
    category: 'Molecular',
  },
  {
    id: 'q24',
    question: 'What IHC marker helps diagnose diffuse midline glioma?',
    options: ['IDH1 R132H', 'H3K27M', 'INI1', 'BRAF V600E'],
    correctIndex: 1,
    explanation: 'H3K27M mutation defines diffuse midline glioma.',
    category: 'Molecular',
  },
  // Pitfalls
  {
    id: 'q25',
    question: 'What pattern distinguishes primary CNS lymphoma from glioblastoma?',
    options: ['Necrosis', 'Angiocentric growth', 'High cellularity', 'High Ki-67'],
    correctIndex: 1,
    explanation: 'Angiocentric (perivascular) growth pattern is characteristic of CNS lymphoma.',
    category: 'Pitfalls',
  },
]

export const getRandomQuestions = (count: number): Question[] => {
  const shuffled = [...assessmentQuestions].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}
