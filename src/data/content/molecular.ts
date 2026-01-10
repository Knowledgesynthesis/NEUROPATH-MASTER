export const molecularContent = {
  id: 'molecular',
  title: 'Molecular & IHC Frameworks',
  sections: [
    {
      id: 'overview',
      title: 'Overview',
      content: `
Molecular testing is now essential for CNS tumor classification.

**WHO 2021 CNS Tumor Classification:**
- Integrated diagnosis combining histology + molecular features
- Some diagnoses REQUIRE molecular confirmation
- Molecular subgroups predict prognosis

**Types of Testing:**
- Immunohistochemistry (IHC) - surrogate markers
- FISH (fluorescence in situ hybridization)
- DNA sequencing (targeted panels, NGS)
- RNA sequencing (fusions)
- Methylation profiling

**Key Concept:**
Molecular features can:
- Define tumor type (required for diagnosis)
- Provide prognostic information
- Guide therapy selection
- Clarify ambiguous histology
      `,
      keyPoints: [
        'Integrated histologic-molecular diagnosis',
        'Some diagnoses require molecular confirmation',
        'IHC often serves as surrogate for mutations',
        'Methylation profiling emerging as comprehensive tool',
      ],
    },
    {
      id: 'idh',
      title: 'IDH Mutations',
      content: `
IDH mutations are defining for adult-type diffuse gliomas.

**IDH1 and IDH2:**
- IDH1 R132H most common (~90%)
- IDH2 R172 mutations less common
- Mutant enzyme produces 2-hydroxyglutarate

**Detection:**
- IHC: IDH1 R132H antibody (cytoplasmic)
- If IHC negative: Sequencing for other mutations
- Important in patients <55 years

**Significance:**
- Astrocytoma IDH-mutant vs GBM IDH-wildtype
- Oligodendroglioma requires IDH + 1p/19q
- Better prognosis than IDH-wildtype

**IHC Pattern:**
- Positive: Cytoplasmic staining in tumor cells
- Negative: Internal control (vessels) negative
- Pitfall: Only detects R132H mutation
      `,
      keyPoints: [
        'IDH1 R132H IHC detects most mutations',
        'Defines astrocytoma vs GBM classification',
        'Better prognosis when present',
        'Sequencing needed if IHC negative',
      ],
    },
    {
      id: 'atrx-p53',
      title: 'ATRX and p53',
      content: `
ATRX and p53 help distinguish glioma subtypes.

**ATRX:**
- Chromatin remodeling protein
- Normal: Nuclear staining
- Lost: Absence of nuclear staining (positive internal control)
- Loss = astrocytic differentiation

**Pattern:**
- ATRX loss + IDH mutation = Astrocytoma
- ATRX retained + IDH mutation = Likely oligodendroglioma
- Mutual exclusivity with 1p/19q codeletion

**p53:**
- Tumor suppressor gene
- Strong nuclear staining indicates mutation
- >10% strong positive cells = abnormal
- Associated with ATRX loss pattern

**Interpretation:**
- IDH-mutant + ATRX loss + p53 strong = Astrocytoma
- IDH-mutant + ATRX retained = Test 1p/19q
      `,
      keyPoints: [
        'ATRX loss indicates astrocytic lineage',
        'Loss is mutually exclusive with 1p/19q',
        'Strong p53 staining suggests mutation',
        'Pattern recognition guides further testing',
      ],
    },
    {
      id: '1p19q',
      title: '1p/19q Codeletion',
      content: `
1p/19q whole-arm codeletion defines oligodendroglioma.

**Mechanism:**
- Unbalanced translocation t(1;19)(q10;p10)
- Results in loss of 1p and 19q arms
- MUST be whole-arm deletion

**Detection:**
- FISH: Most common method
- Molecular testing: Copy number analysis
- Partial deletions are NOT equivalent

**Requirements for Oligodendroglioma:**
- IDH mutation (IDH1 or IDH2)
- AND 1p/19q whole-arm codeletion
- Both required for diagnosis

**Associated Features:**
- TERT promoter mutation (common)
- CIC and FUBP1 mutations
- ATRX retained
- Better prognosis and chemosensitivity
      `,
      keyPoints: [
        'Whole-arm codeletion required',
        'Combined with IDH defines oligodendroglioma',
        'FISH or molecular testing for detection',
        'Partial deletions insufficient',
      ],
    },
    {
      id: 'other-markers',
      title: 'Other Key Markers',
      content: `
**BRAF:**
- V600E mutation: PXA, ganglioglioma, some pilocytic
- KIAA1549-BRAF fusion: Pilocytic astrocytoma
- VE1 antibody detects V600E

**H3K27M:**
- Diffuse midline glioma marker
- Histone H3 mutation (K27M)
- IHC available
- Loss of H3K27me3 trimethylation

**INI1 (SMARCB1):**
- Lost in ATRT
- Nuclear staining normally
- Retained in vessels/stroma (internal control)

**GFAP:**
- Glial marker (astrocytes, ependyma)
- Positive in most gliomas
- Not specific (reactive astrocytes positive)

**OLIG2:**
- Pan-glioma marker
- Nuclear staining
- Helps confirm glial origin

**Synaptophysin/Chromogranin:**
- Neuroendocrine/neuronal markers
- Positive in PitNETs, neuronal tumors
      `,
      keyPoints: [
        'BRAF V600E detectable by IHC (VE1)',
        'H3K27M defines diffuse midline glioma',
        'INI1 loss is diagnostic for ATRT',
        'Panel approach for comprehensive evaluation',
      ],
    },
    {
      id: 'ihc-panels',
      title: 'Practical IHC Panels',
      content: `
**Diffuse Glioma Workup:**
1. IDH1 R132H
2. ATRX
3. p53
4. If IDH+ and ATRX retained: 1p/19q FISH
5. If IDH-: Molecular for GBM markers

**Embryonal Tumor Workup:**
1. INI1 (SMARCB1)
2. Synaptophysin
3. LIN28A (ETMR)
4. Beta-catenin (medulloblastoma WNT)

**Meningioma Workup:**
1. EMA
2. SSTR2A
3. Ki-67
4. Consider CDKN2A FISH if high-grade

**Unknown Primary (Metastasis):**
1. Keratins (pan-CK, CK7, CK20)
2. TTF-1, GATA3, PAX8, CDX2
3. S100, SOX10 (melanoma)
4. Synaptophysin (neuroendocrine)
      `,
      keyPoints: [
        'Systematic panel approach recommended',
        'IDH/ATRX/p53 for glioma classification',
        'INI1 essential for young children',
        'Site-specific markers for metastasis workup',
      ],
    },
  ],
  quiz: [
    {
      question: 'What percentage of IDH mutations are IDH1 R132H?',
      options: ['50%', '70%', '90%', '99%'],
      correctIndex: 2,
      explanation: 'Approximately 90% of IDH mutations are IDH1 R132H, which can be detected by immunohistochemistry.',
    },
    {
      question: 'What does ATRX loss indicate in a glioma?',
      options: ['Oligodendroglial lineage', 'Astrocytic lineage', 'Ependymal origin', 'Metastatic tumor'],
      correctIndex: 1,
      explanation: 'ATRX loss indicates astrocytic differentiation and is mutually exclusive with 1p/19q codeletion.',
    },
    {
      question: 'What two molecular features are REQUIRED for oligodendroglioma diagnosis?',
      options: ['BRAF fusion + ATRX loss', 'IDH mutation + 1p/19q codeletion', 'H3K27M + ATRX loss', 'EGFR amplification + TERT mutation'],
      correctIndex: 1,
      explanation: 'Oligodendroglioma requires BOTH IDH mutation AND 1p/19q whole-arm codeletion for diagnosis.',
    },
    {
      question: 'What IHC marker helps diagnose diffuse midline glioma?',
      options: ['IDH1 R132H', 'H3K27M', 'INI1', 'BRAF V600E'],
      correctIndex: 1,
      explanation: 'H3K27M mutation (detected by IHC or sequencing) defines diffuse midline glioma.',
    },
  ],
}
