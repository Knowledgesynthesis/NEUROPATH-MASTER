export const pitfallsContent = {
  id: 'pitfalls',
  title: 'Pitfalls & Dangerous Mimics',
  sections: [
    {
      id: 'gliosis-vs-glioma',
      title: 'Reactive Gliosis vs Infiltrating Glioma',
      content: `
One of the most challenging distinctions in neuropathology.

**Reactive Gliosis:**
- Response to injury (infarct, demyelination, etc.)
- Evenly distributed astrocytes
- Radial processes (stellate shape)
- No nuclear atypia
- No secondary structures
- GFAP positive (but so is glioma!)

**Infiltrating Glioma:**
- Irregular cell distribution
- Nuclear atypia (hyperchromasia, irregular contours)
- Secondary structures of Scherer:
  - Perineuronal satellitosis
  - Perivascular clustering
  - Subpial spread
- May have mitoses

**Helpful Features:**
- IDH1 R132H IHC (if positive = glioma)
- p53 strong staining (suggests tumor)
- Ki-67 elevation
- Clinical/imaging correlation essential

**Pitfall:**
- Florid gliosis can look cellular
- Treatment effect can cause atypia
- Small biopsies particularly challenging
      `,
      keyPoints: [
        'Secondary structures indicate glioma',
        'Gliosis has radial processes without atypia',
        'IDH and p53 IHC help resolve',
        'Small samples require caution',
      ],
    },
    {
      id: 'lymphoma-vs-glioma',
      title: 'Lymphoma vs High-Grade Glioma',
      content: `
Both can appear as high-cellularity lesions with necrosis.

**Primary CNS Lymphoma:**
- Angiocentric pattern (perivascular cuffing)
- Discohesive cells
- Round nuclei with visible nucleoli
- CD20 positive
- GFAP negative
- May respond to steroids (vanishing tumor)

**Glioblastoma:**
- Fibrillary background
- Pseudopalisading necrosis
- Microvascular proliferation
- GFAP positive
- OLIG2 positive
- CD20 negative

**Key Differentiating Features:**
- Angiocentric pattern → lymphoma
- Fibrillary matrix → glioma
- Discohesive cells → lymphoma
- Pseudopalisades → GBM

**IHC Panel:**
- CD20, CD3, CD45 (lymphoid)
- GFAP, OLIG2 (glial)
- Ki-67 (high in both)
      `,
      keyPoints: [
        'Angiocentric pattern favors lymphoma',
        'Fibrillary background favors glioma',
        'CD20 vs GFAP resolves most cases',
        'Steroid response can mask lymphoma',
      ],
    },
    {
      id: 'meningioma-vs-metastasis',
      title: 'Meningioma vs Metastatic Carcinoma',
      content: `
Both can be dural-based and have epithelioid features.

**Meningioma Clues:**
- Whorls and psammoma bodies
- Nuclear pseudoinclusions
- EMA positive (membranous)
- SSTR2A positive
- Keratins usually negative

**Metastatic Carcinoma Clues:**
- Glandular architecture possible
- Mucin production
- Keratins positive (pattern varies by site)
- Site-specific markers (TTF-1, GATA3, etc.)
- Often history of known primary

**Dangerous Scenario:**
- Clear cell meningioma vs renal cell carcinoma metastasis
- Both can have clear cells
- PAX8 positive in RCC, negative in meningioma

**IHC Panel:**
- EMA (meningioma: membranous; carcinoma: cytoplasmic)
- SSTR2A (meningioma)
- Keratins (carcinoma)
- Site-specific markers as needed
      `,
      keyPoints: [
        'Whorls and psammoma bodies favor meningioma',
        'Keratin pattern helps identify carcinoma',
        'SSTR2A very helpful for meningioma',
        'Clear cell variants require careful workup',
      ],
    },
    {
      id: 'crush-artifact',
      title: 'Crush Artifact in Small Biopsies',
      content: `
Crush artifact can obscure morphology and mimic malignancy.

**Causes:**
- Stereotactic needle biopsy
- Forceps pressure
- Small, soft tissue samples
- Hemorrhagic samples

**Appearance:**
- Smeared, elongated nuclei
- Loss of cytoplasmic detail
- Can appear hypercellular
- May mimic small blue cell tumor

**Pitfalls:**
- Crushed glioma looks like lymphoma or small cell carcinoma
- Crushed normal brain can look abnormal
- Grade assessment difficult

**Solutions:**
- Look for preserved areas
- Touch preparations if available
- IHC on preserved areas
- Request deeper sections
- Correlate with imaging

**Key Message:**
Never diagnose malignancy based only on crushed areas
      `,
      keyPoints: [
        'Stereotactic biopsies prone to crush',
        'Can mimic small blue cell tumors',
        'Find preserved areas for diagnosis',
        'IHC may be unreliable in crushed tissue',
      ],
    },
    {
      id: 'demyelination-vs-tumor',
      title: 'Demyelination vs Tumor',
      content: `
Acute demyelinating lesions can mimic tumors clinically and radiologically.

**"Tumefactive" MS:**
- Large demyelinating plaques (>2cm)
- Mass effect on imaging
- Can enhance with contrast
- May be ring-enhancing

**Histologic Features of Demyelination:**
- Sharp edge between lesion and normal white matter
- Macrophages with myelin debris (LFB+, PAS+)
- Relative axonal preservation (neurofilament+)
- Reactive astrocytes
- Perivascular lymphocytes (T-cells)

**Features Against Tumor:**
- No nuclear atypia
- No mitoses
- No necrosis (pseudopalisading type)
- Myelin-laden macrophages (not seen in GBM)

**IHC Pitfalls:**
- Reactive astrocytes are GFAP+
- Macrophages can be CD68+ (like glioma macrophages)
- Use neurofilament to show axon preservation

**Clinical Correlation Essential:**
- Prior MS history?
- Response to steroids?
- Follow-up imaging
      `,
      keyPoints: [
        'Tumefactive MS can mimic glioma',
        'Myelin-laden macrophages indicate demyelination',
        'Axonal preservation distinguishes from tumor',
        'Clinical history crucial',
      ],
    },
    {
      id: 'rosenthal-fibers',
      title: 'Rosenthal Fibers: Tumor vs Reactive',
      content: `
Rosenthal fibers can occur in tumors and non-neoplastic conditions.

**In Tumors:**
- Pilocytic astrocytoma (abundant)
- Ganglioglioma
- PXA
- Part of tumor itself

**In Non-Neoplastic Conditions:**
- Chronic gliosis (piloid gliosis)
- Around slow-growing lesions
- Alexander disease
- Reactive to chronic compression

**Distinguishing Features:**
- Tumor: Biphasic pattern, EGBs, neoplastic cells
- Reactive: Gliotic tissue, no neoplastic cells
- Alexander: GFAP mutation, infantile presentation

**Eosinophilic Granular Bodies (EGBs):**
- More specific for tumor
- Round/oval eosinophilic structures
- Associated with pilocytic astrocytoma, ganglioglioma, PXA

**Key Point:**
Rosenthal fibers alone don't diagnose tumor
      `,
      keyPoints: [
        'Rosenthal fibers occur in tumors AND reactive gliosis',
        'EGBs more specific for tumor',
        'Look for other tumor features',
        'Alexander disease has Rosenthal fibers in children',
      ],
    },
  ],
  quiz: [
    {
      question: 'What histologic feature best distinguishes infiltrating glioma from reactive gliosis?',
      options: ['GFAP positivity', 'Secondary structures of Scherer', 'Cellularity', 'Astrocyte processes'],
      correctIndex: 1,
      explanation: 'Secondary structures of Scherer (perineuronal satellitosis, perivascular clustering, subpial spread) indicate infiltrating glioma.',
    },
    {
      question: 'What pattern distinguishes primary CNS lymphoma from glioblastoma?',
      options: ['Necrosis', 'Angiocentric growth', 'High cellularity', 'High Ki-67'],
      correctIndex: 1,
      explanation: 'Angiocentric (perivascular) growth pattern is characteristic of CNS lymphoma, while GBM shows pseudopalisading necrosis and microvascular proliferation.',
    },
    {
      question: 'What finding in a white matter lesion suggests demyelination over tumor?',
      options: ['Macrophages present', 'GFAP positive astrocytes', 'Myelin-laden macrophages with axon preservation', 'Enhancement on MRI'],
      correctIndex: 2,
      explanation: 'Macrophages containing myelin debris with relative axonal preservation (neurofilament+) indicates demyelination rather than tumor destruction.',
    },
    {
      question: 'What should you NOT do with a crushed biopsy?',
      options: ['Order IHC', 'Diagnose malignancy from crushed areas alone', 'Request deeper levels', 'Look for preserved areas'],
      correctIndex: 1,
      explanation: 'Never diagnose malignancy based only on crushed areas, as crush artifact can mimic hypercellular tumors.',
    },
  ],
}
