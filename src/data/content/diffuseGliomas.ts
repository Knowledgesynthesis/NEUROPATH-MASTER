export const diffuseGliomasContent = {
  id: 'diffuse-gliomas',
  title: 'Diffuse Gliomas',
  sections: [
    {
      id: 'overview',
      title: 'Overview of Diffuse Gliomas',
      content: `
Diffuse gliomas are infiltrative CNS tumors arising from glial cells. The WHO 2021 classification integrates molecular markers with histology.

**Key Characteristics:**
- Infiltrative growth pattern (no clear margin)
- Diffusely invade brain parenchyma
- Single cells extend beyond visible tumor
- Cannot be completely resected surgically

**Major Categories:**
1. **Astrocytoma, IDH-mutant** (Grades 2-4)
2. **Oligodendroglioma, IDH-mutant and 1p/19q-codeleted** (Grades 2-3)
3. **Glioblastoma, IDH-wildtype** (Grade 4)

**Molecular Classification Importance:**
- IDH mutation status is the primary classifier
- 1p/19q codeletion defines oligodendroglioma
- These markers supersede histologic appearance
      `,
      keyPoints: [
        'Diffuse gliomas infiltrate brain parenchyma',
        'IDH mutation status is the primary molecular classifier',
        '1p/19q codeletion defines oligodendroglioma',
        'WHO 2021 integrates molecular and histologic features',
      ],
    },
    {
      id: 'low-grade-astrocytoma',
      title: 'Low-Grade Diffuse Astrocytoma',
      content: `
Diffuse astrocytoma, IDH-mutant (WHO Grade 2) is a slow-growing infiltrative glioma.

**Histologic Features:**
- Mild to moderate hypercellularity
- Fibrillary background (pink, fibrillary matrix)
- Mild nuclear atypia
- Low mitotic activity (typically <1 mitosis/10 HPF)
- NO necrosis, NO microvascular proliferation

**Cytologic Features:**
- Elongated, irregular "naked" nuclei
- Scant cytoplasm with fibrillary processes
- Mild hyperchromasia

**Growth Pattern:**
- Diffuse infiltration of white matter
- Secondary structures of Scherer (perineuronal satellitosis, perivascular growth, subpial spread)

**Molecular Features:**
- IDH1 R132H mutation (most common)
- ATRX loss (nuclear)
- p53 accumulation
- NO 1p/19q codeletion
      `,
      keyPoints: [
        'Fibrillary background is characteristic',
        'Low mitotic activity without necrosis',
        'IDH-mutant with ATRX loss pattern',
        'Secondary structures of Scherer indicate infiltration',
      ],
    },
    {
      id: 'oligodendroglioma',
      title: 'Oligodendroglioma',
      content: `
Oligodendroglioma, IDH-mutant and 1p/19q-codeleted (WHO Grades 2-3) has distinctive morphology.

**Classic Histologic Features:**
- "Fried-egg" artifact (round nuclei with clear perinuclear halo)
- Delicate branching "chicken-wire" vasculature
- Uniform round nuclei
- Calcifications common (90%)

**Important Notes:**
- Fried-egg appearance is a fixation artifact
- May have minigemistocytes (small cells with eosinophilic cytoplasm)
- Can have gliofibrillary oligodendrocytes (GFAP+ cells)

**Grade 2 vs Grade 3:**
- Grade 2: Low mitotic activity
- Grade 3 (Anaplastic): Increased mitoses, microvascular proliferation, and/or necrosis

**Defining Molecular Features:**
- IDH1/2 mutation (required)
- 1p/19q whole-arm codeletion (required)
- TERT promoter mutation (common)
- ATRX retained (unlike astrocytoma)
      `,
      keyPoints: [
        'Fried-egg cells with chicken-wire vasculature',
        'Requires BOTH IDH mutation AND 1p/19q codeletion',
        'Calcifications very common',
        'ATRX is retained (helps distinguish from astrocytoma)',
      ],
    },
    {
      id: 'glioblastoma',
      title: 'Glioblastoma, IDH-wildtype',
      content: `
Glioblastoma (WHO Grade 4) is the most aggressive and common primary brain tumor in adults.

**Hallmark Histologic Features (need at least one):**
1. **Necrosis** (palisading or large geographic)
2. **Microvascular proliferation** (glomeruloid tufts)

**Additional Features:**
- High cellularity
- Marked nuclear atypia and pleomorphism
- Brisk mitotic activity
- Can have giant cells, small cells, or epithelioid patterns

**Pseudopalisading Necrosis:**
- Tumor cells arranged around necrotic foci
- Characteristic "serpentine" pattern
- Results from hypoxia and vascular thrombosis

**Microvascular Proliferation:**
- Multilayered endothelial cells
- Glomeruloid vascular structures
- Results from VEGF secretion

**Molecular Criteria (if histology is lower grade):**
- TERT promoter mutation, OR
- EGFR amplification, OR
- +7/-10 chromosome changes
      `,
      keyPoints: [
        'Necrosis and/or microvascular proliferation required',
        'Pseudopalisading necrosis is highly characteristic',
        'IDH-wildtype by definition',
        'Molecular features can upgrade to GBM diagnosis',
      ],
    },
    {
      id: 'ihc-molecular',
      title: 'IHC & Molecular Framework',
      content: `
Immunohistochemistry and molecular testing are essential for diffuse glioma classification.

**IDH Mutation:**
- IDH1 R132H antibody detects ~90% of IDH mutations
- Cytoplasmic staining pattern
- If negative, sequencing for IDH1/2 needed in younger patients

**ATRX:**
- Nuclear protein (chromatin remodeling)
- Loss = astrocytic lineage
- Retained = consider oligodendroglioma

**p53:**
- Strong nuclear accumulation (>10% cells) suggests astrocytic lineage
- Often correlates with ATRX loss

**1p/19q Codeletion:**
- Detected by FISH or molecular testing
- Whole-arm deletion required
- Defines oligodendroglioma diagnosis

**GFAP:**
- Positive in astrocytic tumors
- Variable in oligodendrogliomas
- Not specific (reactive astrocytes also positive)

**OLIG2:**
- Pan-glioma marker
- Nuclear staining
- Helps confirm glial origin
      `,
      keyPoints: [
        'IDH1 R132H antibody is first-line screening',
        'ATRX loss indicates astrocytic differentiation',
        '1p/19q testing required if oligodendroglioma suspected',
        'OLIG2 is a useful pan-glioma marker',
      ],
    },
    {
      id: 'pitfalls',
      title: 'Diagnostic Pitfalls',
      content: `
**Gliosis vs Low-Grade Glioma:**
- Reactive gliosis: Evenly distributed, radial processes, no atypia
- Glioma: Irregular distribution, nuclear atypia, secondary structures

**Distinguishing Astrocytoma from Oligodendroglioma:**
- Cannot rely on histology alone
- Must have molecular testing (IDH, ATRX, 1p/19q)
- "Mixed" tumors no longer exist in WHO 2021

**Small Biopsy Limitations:**
- May miss high-grade areas
- Grade 2 histology doesn't exclude GBM
- Molecular testing helps resolve ambiguity

**Treatment-Related Changes:**
- Radiation necrosis can mimic recurrence
- Pseudoprogression in first months after treatment
- Clinical correlation essential
      `,
      keyPoints: [
        'Gliosis lacks nuclear atypia and secondary structures',
        'Molecular testing required to distinguish subtypes',
        'Small biopsies may undersample high-grade areas',
        'Treatment effects can mimic tumor progression',
      ],
    },
  ],
  quiz: [
    {
      question: 'What molecular feature defines oligodendroglioma?',
      options: ['IDH mutation alone', 'ATRX loss', 'IDH mutation AND 1p/19q codeletion', 'EGFR amplification'],
      correctIndex: 2,
      explanation: 'Oligodendroglioma requires BOTH IDH mutation AND 1p/19q whole-arm codeletion by WHO 2021 criteria.',
    },
    {
      question: 'Which histologic feature is required for glioblastoma diagnosis?',
      options: ['High cellularity', 'Mitoses', 'Necrosis and/or microvascular proliferation', 'Nuclear atypia'],
      correctIndex: 2,
      explanation: 'Glioblastoma requires necrosis and/or microvascular proliferation as defining histologic criteria.',
    },
    {
      question: 'What does ATRX loss indicate in a diffuse glioma?',
      options: ['Oligodendroglial lineage', 'Astrocytic lineage', 'Ependymal origin', 'Metastatic tumor'],
      correctIndex: 1,
      explanation: 'ATRX loss (by IHC) indicates astrocytic differentiation and is mutually exclusive with 1p/19q codeletion.',
    },
    {
      question: 'What is the classic vascular pattern in oligodendroglioma?',
      options: ['Glomeruloid proliferation', 'Chicken-wire pattern', 'Hyalinized vessels', 'Fibrinoid necrosis'],
      correctIndex: 1,
      explanation: 'Oligodendrogliomas characteristically show delicate branching "chicken-wire" vasculature.',
    },
  ],
}
