export const embryonalContent = {
  id: 'embryonal',
  title: 'Embryonal Tumors',
  sections: [
    {
      id: 'overview',
      title: 'Overview of Embryonal Tumors',
      content: `
Embryonal tumors are highly malignant, primitive tumors typically occurring in children.

**Key Characteristics:**
- High-grade (WHO Grade 4)
- Primitive, undifferentiated cells
- High N:C ratio (nuclear:cytoplasmic)
- Brisk mitotic activity
- Tendency for CSF dissemination

**Major Types:**
1. **Medulloblastoma** - Cerebellum
2. **Atypical Teratoid/Rhabdoid Tumor (ATRT)** - Any CNS location
3. **Embryonal Tumor with Multilayered Rosettes (ETMR)** - Supratentorial
4. **Other CNS embryonal tumors**

**Common Features:**
- Small round blue cell morphology
- Rosette formation
- Apoptotic bodies
- Geographic necrosis possible
      `,
      keyPoints: [
        'All are WHO Grade 4 (highly malignant)',
        'Occur predominantly in children',
        'Small round blue cell appearance',
        'CSF spread is common concern',
      ],
    },
    {
      id: 'medulloblastoma',
      title: 'Medulloblastoma',
      content: `
Medulloblastoma is the most common malignant brain tumor of childhood.

**Clinical:**
- Peak age: 3-8 years (also infants and adults)
- Location: Cerebellum (midline/vermis in children)
- Presents with ataxia, increased ICP
- CSF dissemination common

**Histologic Patterns:**
1. **Classic**: Sheets of small blue cells, carrot-shaped nuclei
2. **Desmoplastic/Nodular**: Pale islands (nodules) in desmoplastic background
3. **Extensive Nodularity**: Many nodules, better prognosis
4. **Large Cell/Anaplastic**: Worst prognosis, marked atypia

**Characteristic Features:**
- Homer-Wright rosettes (neuroblastic rosettes)
  - Cells around central neuropil core
  - NOT pathognomonic (also in neuroblastoma)
- High mitotic rate
- Apoptotic bodies

**Molecular Groups (WHO 2021):**
1. WNT-activated: Best prognosis, often classic histology
2. SHH-activated: Variable, may be TP53-mutant (worse)
3. Group 3: MYC amplification, worst prognosis
4. Group 4: Most common, intermediate prognosis
      `,
      keyPoints: [
        'Most common malignant pediatric brain tumor',
        'Homer-Wright rosettes are characteristic',
        'Four molecular groups with different prognoses',
        'WNT-activated has best prognosis',
      ],
    },
    {
      id: 'atrt',
      title: 'Atypical Teratoid/Rhabdoid Tumor (ATRT)',
      content: `
ATRT is an aggressive tumor defined by SMARCB1 (INI1) or SMARCA4 loss.

**Clinical:**
- Typically infants and young children (<3 years)
- Can occur anywhere in CNS
- Posterior fossa common
- Very aggressive behavior

**Histologic Features:**
- **Rhabdoid cells**: Eccentric nucleus, prominent nucleolus, eosinophilic cytoplasmic inclusion
- Variable morphology:
  - Small cell component
  - Epithelial areas
  - Mesenchymal areas
  - Primitive neuroectodermal areas

**Defining Molecular Feature:**
- **SMARCB1 (INI1) loss** in ~95%
- SMARCA4 loss in ~5%
- Both are SWI/SNF chromatin remodeling complex members

**Immunohistochemistry:**
- **INI1 (SMARCB1)**: Lost in tumor nuclei, retained in vessels/stroma
- Can be positive for: EMA, SMA, keratins, GFAP (variable)
- Synaptophysin often positive

**Prognosis:**
- Very poor (historically <2 year survival)
- Intensive multimodal therapy improving outcomes
      `,
      keyPoints: [
        'Defined by INI1 (SMARCB1) or SMARCA4 loss',
        'Rhabdoid cells have eccentric nucleus and inclusion',
        'Occurs in very young children',
        'Can mimic many other tumors histologically',
      ],
    },
    {
      id: 'etmr',
      title: 'Embryonal Tumor with Multilayered Rosettes (ETMR)',
      content: `
ETMR is characterized by distinctive rosettes and C19MC alteration.

**Clinical:**
- Young children (usually <4 years)
- Supratentorial location common
- Aggressive behavior

**Histologic Features:**
- **Multilayered (ependymoblastic) rosettes**:
  - Multiple layers of cells around central lumen
  - Reminiscent of embryonic neural tube
- Small blue cells in background
- May have areas resembling ependymoblastoma

**Defining Molecular Feature:**
- **C19MC (19q13.42) alteration**
  - Usually amplification
  - Fusion genes (TTYH1-C19MC)
- Detected by FISH or molecular testing

**Previously Known As:**
- Embryonal tumor with abundant neuropil and true rosettes (ETANTR)
- Ependymoblastoma
- Medulloepithelioma (some cases)
- Now unified under ETMR

**Prognosis:**
- Poor prognosis
- Aggressive behavior with CSF spread
      `,
      keyPoints: [
        'Multilayered rosettes are characteristic',
        'C19MC alteration is the defining feature',
        'Unifies previously separate entities',
        'Occurs in young children, supratentorial',
      ],
    },
    {
      id: 'differential',
      title: 'Differential Diagnosis',
      content: `
**Medulloblastoma vs ATRT:**
- Check INI1 staining (lost in ATRT, retained in medulloblastoma)
- Rhabdoid cells suggest ATRT
- Age: ATRT more common in infants

**Medulloblastoma vs Ewing Sarcoma (metastatic):**
- Both are small round blue cell tumors
- Ewing: CD99 membranous positive, EWSR1 translocation
- Medulloblastoma: Synaptophysin positive, cerebellar location

**ATRT vs Other Rhabdoid Tumors:**
- Renal and extrarenal rhabdoid tumors also have INI1 loss
- Location determines nomenclature
- Same molecular alteration, different sites

**ETMR vs Ependymoma:**
- ETMR rosettes are multilayered
- Ependymoma: perivascular pseudorosettes, EMA dot-like
- C19MC testing helpful

**Key IHC Panel:**
- INI1: Lost in ATRT
- Synaptophysin: Positive in many embryonal tumors
- EMA: Variable, dot-like in ependymoma
- LIN28A: Positive in ETMR
      `,
      keyPoints: [
        'INI1 staining crucial for ATRT diagnosis',
        'Age and location help narrow differential',
        'Molecular testing often definitive',
        'Small round blue cell tumors require systematic approach',
      ],
    },
  ],
  quiz: [
    {
      question: 'What is the defining molecular feature of ATRT?',
      options: ['IDH mutation', 'BRAF fusion', 'INI1 (SMARCB1) loss', '1p/19q codeletion'],
      correctIndex: 2,
      explanation: 'ATRT is defined by loss of INI1 (SMARCB1) or rarely SMARCA4, both members of the SWI/SNF chromatin remodeling complex.',
    },
    {
      question: 'What type of rosette is characteristic of medulloblastoma?',
      options: ['Flexner-Wintersteiner rosette', 'Homer-Wright rosette', 'True ependymal rosette', 'Perivascular pseudorosette'],
      correctIndex: 1,
      explanation: 'Homer-Wright rosettes (neuroblastic rosettes with central neuropil) are characteristic of medulloblastoma.',
    },
    {
      question: 'Which medulloblastoma molecular group has the best prognosis?',
      options: ['SHH-activated', 'WNT-activated', 'Group 3', 'Group 4'],
      correctIndex: 1,
      explanation: 'WNT-activated medulloblastoma has the best prognosis with >95% survival rates.',
    },
    {
      question: 'What molecular alteration defines ETMR?',
      options: ['BRAF V600E', 'C19MC alteration', 'MYC amplification', 'TP53 mutation'],
      correctIndex: 1,
      explanation: 'ETMR is defined by C19MC (19q13.42) alteration, usually amplification or fusion.',
    },
  ],
}
