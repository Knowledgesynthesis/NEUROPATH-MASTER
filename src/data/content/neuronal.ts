export const neuronalContent = {
  id: 'neuronal',
  title: 'Neuronal & Mixed Neuronal-Glial Tumors',
  sections: [
    {
      id: 'overview',
      title: 'Overview',
      content: `
Neuronal and mixed neuronal-glial tumors contain mature neuronal elements.

**Categories:**
1. **Pure Neuronal Tumors:**
   - Central neurocytoma
   - Cerebellar liponeurocytoma
   - Dysplastic cerebellar gangliocytoma (Lhermitte-Duclos)

2. **Mixed Neuronal-Glial Tumors:**
   - Ganglioglioma
   - Desmoplastic infantile ganglioglioma/astrocytoma
   - Dysembryoplastic neuroepithelial tumor (DNET)
   - Papillary glioneuronal tumor
   - Rosette-forming glioneuronal tumor

**Common Features:**
- Often cause seizures
- Generally low-grade behavior
- Require recognition of neuronal component
      `,
      keyPoints: [
        'Contain mature neuronal elements',
        'Often associated with epilepsy',
        'Generally favorable prognosis',
        'Mixed tumors have both neurons and glia',
      ],
    },
    {
      id: 'dnet',
      title: 'Dysembryoplastic Neuroepithelial Tumor (DNET)',
      content: `
DNET is a low-grade tumor classically causing intractable epilepsy.

**Clinical:**
- Children and young adults
- Long history of seizures
- Temporal lobe most common
- Cortically based

**Histologic Features:**
- **Specific glioneuronal element**: Columns of oligodendroglia-like cells
- **Mucin-rich "floating neurons"**: Neurons in mucoid pools
- **Multinodular architecture**
- May have associated cortical dysplasia

**Architecture Patterns:**
- Simple form: Only specific glioneuronal element
- Complex form: Additional nodules of glia

**Immunohistochemistry:**
- Oligodendroglia-like cells: OLIG2+, S100+
- Floating neurons: Synaptophysin+, NeuN+
- GFAP variable

**Key Features:**
- NO mitotic activity
- NO necrosis
- NO vascular proliferation
- CD34 positivity in associated dysplastic cortex
      `,
      keyPoints: [
        'Floating neurons in mucin pools',
        'Oligodendroglia-like cell columns',
        'Causes chronic epilepsy',
        'Cortically based, temporal lobe',
      ],
    },
    {
      id: 'neurocytoma',
      title: 'Central Neurocytoma',
      content: `
Central neurocytoma is an intraventricular tumor with neurocytic differentiation.

**Clinical:**
- Young adults (20-40 years)
- Lateral ventricle (near septum pellucidum or foramen of Monro)
- Can cause hydrocephalus
- WHO Grade 2

**Histologic Features:**
- **Uniform round cells** with perinuclear halos
- **Neurocytic rosettes**: Cells around central neuropil
- Fibrillary matrix (neuropil islands)
- Can resemble oligodendroglioma

**Distinguishing from Oligodendroglioma:**
- Location (intraventricular)
- Neuropil islands on EM
- Synaptophysin strongly positive
- IDH-wildtype

**Immunohistochemistry:**
- Synaptophysin: Diffuse strong positivity (key marker)
- NeuN: Variable positivity
- GFAP: Usually negative
- OLIG2: Can be positive (confusing)

**Atypical Neurocytoma:**
- Increased mitoses (≥3/10 HPF)
- MIB-1 >2-3%
- May have worse prognosis
      `,
      keyPoints: [
        'Intraventricular location (lateral ventricle)',
        'Uniform cells with perinuclear halos',
        'Synaptophysin strongly positive',
        'Can mimic oligodendroglioma',
      ],
    },
    {
      id: 'papillary-glioneuronal',
      title: 'Papillary Glioneuronal Tumor',
      content: `
A rare tumor with distinctive papillary architecture and mixed glioneuronal phenotype.

**Clinical:**
- Young adults
- Supratentorial, often periventricular
- May have cystic component
- WHO Grade 1

**Histologic Features:**
- **Pseudopapillary architecture**
- Hyalinized vascular cores
- Cuboidal/flattened GFAP+ cells on papillae
- Interpapillary neurocytes (synaptophysin+)
- May have ganglioid cells

**Immunohistochemistry:**
- GFAP: Positive on papillary surfaces
- Synaptophysin: Positive in interpapillary cells
- OLIG2: Variable
      `,
      keyPoints: [
        'Distinctive papillary architecture',
        'Hyalinized vascular cores',
        'GFAP+ cells on papillae',
        'Synaptophysin+ interpapillary cells',
      ],
    },
    {
      id: 'rosette-forming',
      title: 'Rosette-Forming Glioneuronal Tumor',
      content: `
A tumor of the fourth ventricle/cerebellum with distinctive rosettes.

**Clinical:**
- Young adults
- Fourth ventricle/aqueduct region
- Cerebellum
- WHO Grade 1

**Histologic Features:**
- **Neurocytic rosettes**: Similar to Homer-Wright rosettes
- **Perivascular pseudorosettes**: Cells around vessels
- Two components:
  1. Neurocytic component with rosettes
  2. Pilocytic astrocytoma-like glial component

**Immunohistochemistry:**
- Rosettes: Synaptophysin+, OLIG2+
- Glial component: GFAP+

**Molecular:**
- PIK3CA and FGFR1 mutations reported
      `,
      keyPoints: [
        'Fourth ventricle/cerebellar location',
        'Neurocytic rosettes are characteristic',
        'Associated pilocytic-like glial component',
        'Excellent prognosis',
      ],
    },
  ],
  quiz: [
    {
      question: 'What is the classic feature of DNET?',
      options: ['Psammoma bodies', 'Floating neurons in mucin', 'Rosenthal fibers', 'Rhabdoid cells'],
      correctIndex: 1,
      explanation: 'DNET characteristically shows "floating neurons" - mature neurons suspended in mucin-rich pools.',
    },
    {
      question: 'What is the typical location of central neurocytoma?',
      options: ['Cerebellum', 'Lateral ventricle', 'Spinal cord', 'Temporal lobe'],
      correctIndex: 1,
      explanation: 'Central neurocytoma typically occurs in the lateral ventricle near the septum pellucidum or foramen of Monro.',
    },
    {
      question: 'What marker is most useful to confirm neuronal differentiation in neurocytoma?',
      options: ['GFAP', 'EMA', 'Synaptophysin', 'CD34'],
      correctIndex: 2,
      explanation: 'Synaptophysin shows strong diffuse positivity in central neurocytoma, confirming neuronal differentiation.',
    },
    {
      question: 'What clinical presentation is most common with DNET?',
      options: ['Acute headache', 'Chronic epilepsy', 'Motor weakness', 'Visual loss'],
      correctIndex: 1,
      explanation: 'DNET classically presents with chronic, intractable epilepsy, often with onset in childhood.',
    },
  ],
}
