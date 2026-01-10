export const circumscribedGliomasContent = {
  id: 'circumscribed-gliomas',
  title: 'Circumscribed Gliomas',
  sections: [
    {
      id: 'overview',
      title: 'Overview',
      content: `
Circumscribed gliomas are well-demarcated tumors that do not diffusely infiltrate brain parenchyma.

**Key Characteristics:**
- Well-defined borders (grossly and microscopically)
- Often cystic with mural nodule
- Generally favorable prognosis
- Amenable to surgical resection

**Major Types:**
1. Pilocytic astrocytoma
2. Pleomorphic xanthoastrocytoma (PXA)
3. Subependymal giant cell astrocytoma (SEGA)
4. Ganglioglioma (mixed neuronal-glial)
5. Other circumscribed low-grade gliomas

**Important Distinction from Diffuse Gliomas:**
- Sharp tumor-brain interface
- IDH-wildtype (unlike diffuse gliomas)
- Often have BRAF alterations
- Better prognosis overall
      `,
      keyPoints: [
        'Well-demarcated, non-infiltrative growth',
        'Often associated with BRAF alterations',
        'Generally favorable prognosis',
        'Surgically resectable in many cases',
      ],
    },
    {
      id: 'pilocytic',
      title: 'Pilocytic Astrocytoma',
      content: `
Pilocytic astrocytoma (WHO Grade 1) is the most common pediatric brain tumor.

**Clinical:**
- Peak: children and young adults
- Common locations: cerebellum, optic pathway, hypothalamus
- Often cystic with enhancing mural nodule

**Biphasic Architecture:**
- Compact areas: piloid cells with Rosenthal fibers
- Loose/microcystic areas: multipolar cells, microcysts

**Characteristic Features:**
- **Rosenthal fibers**: Bright eosinophilic, corkscrew-shaped structures
- **Eosinophilic granular bodies (EGBs)**: Rounded eosinophilic deposits
- Piloid (hair-like) bipolar cells
- Low mitotic activity

**Molecular:**
- BRAF alterations in >90%
- KIAA1549-BRAF fusion (most common, especially cerebellum)
- BRAF V600E mutation (less common, may indicate worse behavior)
- NF1-associated tumors (optic pathway gliomas)

**Prognosis:**
- Excellent with complete resection
- 10-year survival >95%
      `,
      keyPoints: [
        'Biphasic pattern with compact and loose areas',
        'Rosenthal fibers and EGBs are characteristic',
        'KIAA1549-BRAF fusion most common in cerebellum',
        'Excellent prognosis with resection',
      ],
    },
    {
      id: 'pxa',
      title: 'Pleomorphic Xanthoastrocytoma (PXA)',
      content: `
PXA is a superficial, often temporal lobe tumor in young adults.

**Clinical:**
- Young adults (teens to 30s)
- Temporal lobe most common
- Often presents with seizures
- Superficial/cortical location

**Histologic Features:**
- Marked pleomorphism (but deceptively low-grade behavior)
- Xanthomatous (lipidized) cells with foamy cytoplasm
- Spindle cells and giant cells
- Dense reticulin network around individual cells
- Perivascular lymphocytes
- Eosinophilic granular bodies present

**Important:**
- Pleomorphism does NOT equal high grade here
- Low mitotic activity in grade 2
- Grade 3 (anaplastic PXA): ≥5 mitoses/10 HPF

**Molecular:**
- BRAF V600E mutation in ~70%
- Potential for targeted therapy
- CD34 often positive (rare in other gliomas)

**Differential:**
- GBM (lacks reticulin, EGBs)
- Ganglioglioma (neuronal component)
      `,
      keyPoints: [
        'Pleomorphism is characteristic but NOT high-grade behavior',
        'Xanthomatous cells with lipid vacuoles',
        'Dense reticulin network is distinctive',
        'BRAF V600E mutation in ~70%',
      ],
    },
    {
      id: 'sega',
      title: 'Subependymal Giant Cell Astrocytoma (SEGA)',
      content: `
SEGA is associated with tuberous sclerosis complex (TSC).

**Clinical:**
- Almost exclusively in TSC patients
- Location: near foramen of Monro
- Can cause obstructive hydrocephalus
- Typically presents in childhood/adolescence

**Histologic Features:**
- Large polygonal cells with abundant eosinophilic cytoplasm
- Eccentric nuclei (ganglion cell-like)
- Perivascular pseudorosettes
- Calcifications common
- Low mitotic activity

**Immunohistochemistry:**
- GFAP positive
- S100 positive
- Variable synaptophysin (neuronal marker)
- Can show mixed glioneuronal phenotype

**Molecular:**
- TSC1 or TSC2 mutations
- mTOR pathway activation
- Responds to mTOR inhibitors (everolimus)

**Relationship to Subependymal Nodules:**
- Subependymal nodules (SENs) are precursors
- SEGAs are >1cm or growing SENs
      `,
      keyPoints: [
        'Strongly associated with tuberous sclerosis',
        'Located near foramen of Monro',
        'Large cells with ganglion cell-like features',
        'mTOR inhibitors are effective treatment',
      ],
    },
    {
      id: 'ganglioglioma',
      title: 'Ganglioglioma',
      content: `
Ganglioglioma is a mixed tumor with both neuronal and glial components.

**Clinical:**
- Most common tumor causing chronic epilepsy
- Children and young adults
- Temporal lobe most common
- Often cortically based

**Histologic Features:**
- **Neuronal component**: Dysplastic ganglion cells
  - Large, abnormal neurons
  - Binucleation possible
  - Clustering of neurons
- **Glial component**: Usually resembles pilocytic astrocytoma
  - Piloid cells, Rosenthal fibers, EGBs

**Key Diagnostic Features:**
- Dysplastic neurons (irregular, clustered)
- Perivascular lymphocytes
- Eosinophilic granular bodies
- CD34 positive (stromal cells)

**Immunohistochemistry:**
- Neurons: Synaptophysin, neurofilament, NeuN
- Glial: GFAP
- CD34: Stromal positivity characteristic

**Molecular:**
- BRAF V600E mutation in ~25-50%
- BRAF alterations overall common

**Grading:**
- Grade 1: Most common
- Anaplastic ganglioglioma (Grade 3): Rare, malignant glial component
      `,
      keyPoints: [
        'Mixed tumor with neurons and glia',
        'Most common tumor causing temporal lobe epilepsy',
        'Dysplastic ganglion cells are key feature',
        'CD34 stromal positivity helps diagnosis',
      ],
    },
  ],
  quiz: [
    {
      question: 'What are the characteristic inclusions in pilocytic astrocytoma?',
      options: ['Psammoma bodies', 'Rosenthal fibers and EGBs', 'Verocay bodies', 'Homer-Wright rosettes'],
      correctIndex: 1,
      explanation: 'Pilocytic astrocytoma characteristically contains Rosenthal fibers (eosinophilic corkscrew structures) and eosinophilic granular bodies (EGBs).',
    },
    {
      question: 'Which syndrome is SEGA associated with?',
      options: ['Neurofibromatosis type 1', 'Neurofibromatosis type 2', 'Tuberous sclerosis', 'Von Hippel-Lindau'],
      correctIndex: 2,
      explanation: 'SEGA occurs almost exclusively in patients with tuberous sclerosis complex (TSC).',
    },
    {
      question: 'What BRAF alteration is most common in cerebellar pilocytic astrocytoma?',
      options: ['BRAF V600E point mutation', 'KIAA1549-BRAF fusion', 'BRAF deletion', 'BRAF amplification'],
      correctIndex: 1,
      explanation: 'KIAA1549-BRAF fusion is the most common alteration in cerebellar pilocytic astrocytomas.',
    },
    {
      question: 'What staining pattern helps identify ganglioglioma?',
      options: ['EMA positivity', 'CD34 stromal positivity', 'Desmin positivity', 'Keratin positivity'],
      correctIndex: 1,
      explanation: 'CD34 stromal positivity is a helpful diagnostic feature of ganglioglioma.',
    },
  ],
}
