export const traumaContent = {
  id: 'trauma',
  title: 'Trauma & Hypoxia',
  sections: [
    {
      id: 'contusions',
      title: 'Cerebral Contusions',
      content: `
Contusions are bruises of the brain from traumatic impact.

**Mechanism:**
- Coup injury: At impact site
- Contrecoup injury: Opposite to impact
- Brain strikes skull ridges

**Common Locations:**
- Inferior frontal lobes
- Temporal pole tips
- Orbital surfaces

**Histologic Features:**
- Hemorrhage into cortex and white matter
- Necrotic tissue
- Macrophage response (hemosiderin-laden)
- Gliosis in chronic phase
- Cortical atrophy when healed

**Evolution:**
- Acute: Hemorrhage, necrosis
- Days: Macrophage infiltration
- Weeks: Hemosiderin, early gliosis
- Chronic: Yellow-brown scar, neuronal loss
      `,
      keyPoints: [
        'Coup and contrecoup patterns',
        'Inferior frontal and temporal poles common',
        'Hemorrhage and necrosis acutely',
        'Evolves to hemosiderin-stained scar',
      ],
    },
    {
      id: 'dai',
      title: 'Diffuse Axonal Injury (DAI)',
      content: `
DAI results from rotational acceleration/deceleration forces.

**Mechanism:**
- Shearing of axons
- Rotational forces on white matter
- Often from motor vehicle accidents

**Classic Locations:**
- Corpus callosum (especially splenium)
- Dorsolateral midbrain
- White matter parasagittally

**Histologic Features (Acute):**
- Axonal swellings (retraction balls)
- Spheroids/varicosities
- Microhemorrhages
- Best seen with APP immunostain

**APP (Amyloid Precursor Protein):**
- Accumulates in damaged axons within 2-3 hours
- Forms beaded/varicose pattern
- Gold standard for DAI diagnosis
- Also positive in hypoxic injury

**Clinical Correlation:**
- Severity correlates with outcome
- Can cause coma without hemorrhage on CT
- Often underappreciated
      `,
      keyPoints: [
        'Rotational forces cause axonal shearing',
        'APP immunostain highlights injured axons',
        'Retraction balls (axonal spheroids)',
        'Corpus callosum and brainstem locations',
      ],
    },
    {
      id: 'hypoxia',
      title: 'Hypoxic-Ischemic Injury',
      content: `
Global hypoxia causes selective neuronal vulnerability.

**Vulnerable Populations:**
- Hippocampus (CA1 sector - Sommer's sector)
- Purkinje cells (cerebellum)
- Cortical layers 3, 5, 6
- Basal ganglia

**Histologic Features:**
- Red neurons (eosinophilic cytoplasm)
- Pyknotic nuclei
- Laminar necrosis (cortex)
- Purkinje cell loss (cerebellum)

**Timeline:**
- Hours: Red neurons appear
- Days: Tissue liquefaction, macrophages
- Weeks: Gliosis, atrophy
- Chronic: Pseudolaminar necrosis/sclerosis

**Watershed Infarcts:**
- Border zones between vascular territories
- Parasagittal distribution
- Occurs with systemic hypotension
      `,
      keyPoints: [
        'Hippocampus CA1 is highly vulnerable',
        'Purkinje cells susceptible',
        'Red neurons indicate acute injury',
        'Watershed zones at vascular borders',
      ],
    },
    {
      id: 'perinatal',
      title: 'Perinatal Brain Injury',
      content: `
The immature brain has different patterns of injury.

**Periventricular Leukomalacia (PVL):**
- Premature infants
- Periventricular white matter necrosis
- Coagulative necrosis → cystic change
- Can cause cerebral palsy

**Germinal Matrix Hemorrhage:**
- Premature infants (<32 weeks)
- Fragile vessels in germinal matrix
- Can extend into ventricles (IVH)
- Graded 1-4 by severity

**Term Infant Patterns:**
- Watershed injury (parasagittal)
- Deep gray matter injury (basal ganglia, thalamus)
- Differs from premature patterns

**Histologic Features:**
- Coagulative necrosis early
- Dystrophic calcifications
- Gliosis (white matter scarring)
- Reactive astrocytosis
      `,
      keyPoints: [
        'PVL affects premature infant white matter',
        'Germinal matrix hemorrhage in premature',
        'Different patterns at different gestational ages',
        'Can cause long-term neurodevelopmental injury',
      ],
    },
    {
      id: 'herniation',
      title: 'Brain Herniation Syndromes',
      content: `
Herniation occurs when mass effect displaces brain tissue.

**Uncal (Transtentorial) Herniation:**
- Medial temporal lobe herniates
- Compresses CN III (pupil dilation)
- Compresses cerebral peduncle
- Kernohan notch (contralateral peduncle against tentorium)

**Subfalcine Herniation:**
- Cingulate gyrus under falx
- ACA compression possible
- Leg weakness

**Tonsillar Herniation:**
- Cerebellar tonsils through foramen magnum
- Medullary compression
- Cardiorespiratory arrest

**Duret Hemorrhages:**
- Secondary brainstem hemorrhages
- From herniation-related vascular injury
- Pontine and midbrain location
- Poor prognosis
      `,
      keyPoints: [
        'Uncal: Temporal lobe, CN III compression',
        'Subfalcine: Cingulate under falx',
        'Tonsillar: Cerebellar tonsils, medulla compression',
        'Duret hemorrhages indicate severe injury',
      ],
    },
  ],
  quiz: [
    {
      question: 'What immunostain highlights diffuse axonal injury?',
      options: ['GFAP', 'APP', 'Synaptophysin', 'NeuN'],
      correctIndex: 1,
      explanation: 'APP (amyloid precursor protein) accumulates in damaged axons and is the gold standard for detecting axonal injury.',
    },
    {
      question: 'Which hippocampal region is most vulnerable to hypoxia?',
      options: ['CA2', 'CA1 (Sommer sector)', 'Dentate gyrus', 'CA3'],
      correctIndex: 1,
      explanation: 'CA1 (Sommer sector) is selectively vulnerable to hypoxic injury.',
    },
    {
      question: 'What is periventricular leukomalacia?',
      options: ['Hemorrhage in ventricles', 'White matter necrosis in premature infants', 'Gray matter injury in term infants', 'Infection of ventricles'],
      correctIndex: 1,
      explanation: 'PVL is periventricular white matter necrosis occurring in premature infants, which can lead to cerebral palsy.',
    },
    {
      question: 'What are Duret hemorrhages?',
      options: ['Contusions from trauma', 'Secondary brainstem hemorrhages from herniation', 'Hemorrhages in basal ganglia', 'Subarachnoid hemorrhage'],
      correctIndex: 1,
      explanation: 'Duret hemorrhages are secondary pontine/midbrain hemorrhages caused by brainstem displacement during herniation.',
    },
  ],
}
