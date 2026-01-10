export const pediatricContent = {
  id: 'pediatric',
  title: 'Pediatric Neuropathology',
  sections: [
    {
      id: 'overview',
      title: 'Overview',
      content: `
Pediatric neuropathology encompasses developmental, neoplastic, and acquired CNS disorders in children.

**Key Considerations:**
- Age affects tumor types and patterns of injury
- Developmental malformations are common
- Metabolic/genetic diseases present in childhood
- Different vulnerability patterns vs adults

**Major Categories:**
1. Developmental malformations
2. Pediatric brain tumors
3. Metabolic/storage diseases
4. Perinatal brain injury
5. Genetic syndromes

**Age-Specific Tumors:**
- Infancy: ATRT, teratoma, choroid plexus tumors
- Childhood: Pilocytic astrocytoma, medulloblastoma
- Adolescence: Overlap with adult tumors
      `,
      keyPoints: [
        'Age influences tumor types',
        'Developmental and metabolic disorders common',
        'Different injury patterns than adults',
        'Genetic syndromes important to recognize',
      ],
    },
    {
      id: 'malformations',
      title: 'Cortical Malformations',
      content: `
Malformations of cortical development (MCD) arise from disrupted neuronal migration.

**Lissencephaly (Smooth Brain):**
- Absent or reduced gyri
- Thick cortex with abnormal layering
- LIS1 and DCX gene mutations
- Severe developmental delay

**Polymicrogyria:**
- Excessive small gyri
- Fused molecular layers
- Can be focal or diffuse
- Various genetic causes

**Heterotopia:**
- Neurons in abnormal locations
- Periventricular nodular heterotopia (most common)
- Band heterotopia (subcortical)
- Often cause epilepsy

**Focal Cortical Dysplasia (FCD):**
- Type I: Architectural abnormalities
- Type II: Dysmorphic neurons, balloon cells (IIb)
- Type III: Associated with other lesions
- Common cause of epilepsy surgery
      `,
      keyPoints: [
        'Migration defects cause malformations',
        'Lissencephaly: Smooth brain, thick cortex',
        'FCD Type IIb has balloon cells',
        'Heterotopia: Neurons in wrong location',
      ],
    },
    {
      id: 'hydrocephalus',
      title: 'Hydrocephalus',
      content: `
Hydrocephalus is abnormal accumulation of CSF with ventricular enlargement.

**Types:**
- **Obstructive (non-communicating)**: Block in ventricular system
- **Communicating**: Impaired absorption at arachnoid granulations
- **Ex vacuo**: Passive enlargement from brain atrophy

**Common Causes in Children:**
- Aqueductal stenosis
- Dandy-Walker malformation
- Chiari malformation
- Tumors (posterior fossa)
- Post-hemorrhagic (prematurity)
- Post-meningitis

**Histologic Changes:**
- Periventricular edema
- Ependymal disruption
- White matter damage
- Gliosis

**Dandy-Walker:**
- Cystic posterior fossa
- Hypoplastic vermis
- Elevated tentorium
      `,
      keyPoints: [
        'Obstructive vs communicating distinction',
        'Aqueductal stenosis common cause',
        'Post-hemorrhagic common in preterm',
        'Causes periventricular changes',
      ],
    },
    {
      id: 'metabolic',
      title: 'Metabolic Storage Diseases',
      content: `
Inborn errors of metabolism affect the developing brain.

**Lysosomal Storage Diseases:**
- **Tay-Sachs**: GM2 gangliosidosis, cherry-red spot
- **Gaucher**: Glucocerebrosidase deficiency, Gaucher cells
- **Niemann-Pick**: Sphingomyelinase deficiency, foam cells
- **Mucopolysaccharidoses**: GAG accumulation

**Leukodystrophies:**
- **Metachromatic leukodystrophy**: Sulfatide storage
- **Krabbe disease**: Globoid cells
- **Adrenoleukodystrophy**: VLCFA accumulation

**Histologic Clues:**
- Storage material in neurons/glia
- Foamy or ballooned cells
- White matter loss
- Specific ultrastructure on EM

**Pattern Recognition:**
- Gray matter: Neuronal storage diseases
- White matter: Leukodystrophies
- Combined: Some overlap
      `,
      keyPoints: [
        'Storage material accumulates in cells',
        'Gray vs white matter pattern helps classify',
        'Ultrastructure often diagnostic',
        'Enzyme assays confirm diagnosis',
      ],
    },
    {
      id: 'tumors',
      title: 'Common Pediatric Brain Tumors',
      content: `
Pediatric brain tumors differ from adult tumors in type and location.

**Most Common:**
1. Pilocytic astrocytoma (posterior fossa, optic pathway)
2. Medulloblastoma (posterior fossa, midline)
3. Ependymoma (posterior fossa in young children)
4. Craniopharyngioma (suprasellar)
5. Germ cell tumors (pineal, suprasellar)

**Posterior Fossa Predominance:**
- Unlike adults (supratentorial)
- Medulloblastoma, pilocytic astrocytoma, ependymoma

**Infant Tumors:**
- ATRT (aggressive, INI1 loss)
- Choroid plexus tumors
- Teratoma

**Key Features:**
- BRAF alterations in pilocytic astrocytoma
- Molecular groups in medulloblastoma
- INI1 loss in ATRT
- RELA fusion in supratentorial ependymoma
      `,
      keyPoints: [
        'Posterior fossa common in children',
        'Pilocytic astrocytoma most common',
        'ATRT in infants, check INI1',
        'Molecular testing increasingly important',
      ],
    },
  ],
  quiz: [
    {
      question: 'What type of cell is characteristic of focal cortical dysplasia Type IIb?',
      options: ['Giant neurons', 'Balloon cells', 'Rhabdoid cells', 'Globoid cells'],
      correctIndex: 1,
      explanation: 'Balloon cells (large cells with pale eosinophilic cytoplasm and eccentric nuclei) are characteristic of FCD Type IIb.',
    },
    {
      question: 'What is the most common pediatric brain tumor?',
      options: ['Medulloblastoma', 'Pilocytic astrocytoma', 'Ependymoma', 'ATRT'],
      correctIndex: 1,
      explanation: 'Pilocytic astrocytoma is the most common pediatric brain tumor, typically occurring in the cerebellum or optic pathway.',
    },
    {
      question: 'What characterizes lissencephaly?',
      options: ['Too many gyri', 'Absent or reduced gyri (smooth brain)', 'Heterotopic neurons', 'Ventriculomegaly'],
      correctIndex: 1,
      explanation: 'Lissencephaly means "smooth brain" with absent or reduced gyral formation due to migration defects.',
    },
    {
      question: 'What cells are pathognomonic for Krabbe disease?',
      options: ['Foam cells', 'Balloon cells', 'Globoid cells', 'Giant cells'],
      correctIndex: 2,
      explanation: 'Globoid cells (multinucleated macrophages containing galactocerebroside) are pathognomonic for Krabbe disease.',
    },
  ],
}
