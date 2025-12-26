export const meningiomaContent = {
  id: 'meningioma',
  title: 'Meningiomas',
  sections: [
    {
      id: 'overview',
      title: 'Overview',
      content: `
Meningiomas are tumors arising from arachnoid cap cells of the meninges.

**Clinical Features:**
- Most common primary intracranial tumor
- Peak age: 60-70 years
- Female predominance (2:1)
- Locations: convexity, parasagittal, sphenoid wing, posterior fossa

**WHO Grading:**
- Grade 1: Benign (80%)
- Grade 2: Atypical (15-20%)
- Grade 3: Anaplastic/malignant (1-3%)

**Growth Pattern:**
- Extra-axial (outside brain parenchyma)
- Dural attachment
- Often well-circumscribed
- May have "dural tail" on imaging
      `,
      keyPoints: [
        'Most common primary intracranial tumor',
        'Arises from arachnoid cap cells',
        'Extra-axial location',
        'Female predominance',
      ],
    },
    {
      id: 'histology',
      title: 'Classic Histologic Features',
      content: `
**Meningothelial/Syncytial Pattern:**
- Sheets of cells with indistinct borders
- Oval nuclei with delicate chromatin
- Nuclear pseudoinclusions (cytoplasmic invaginations)
- Whorls: concentric cell arrangements

**Psammoma Bodies:**
- Laminated calcifications
- Form within whorls
- Very characteristic of meningioma

**Fibrous Pattern:**
- Spindle cells in fascicles
- Abundant collagen
- Fewer whorls

**Transitional Pattern:**
- Mix of meningothelial and fibrous features
- Abundant whorls and psammoma bodies

**Other Features:**
- Clear cells possible
- Xanthomatous change
- Bone/cartilage metaplasia
      `,
      keyPoints: [
        'Whorls are classic feature',
        'Psammoma bodies (calcified whorls)',
        'Nuclear pseudoinclusions',
        'Multiple architectural patterns',
      ],
    },
    {
      id: 'variants',
      title: 'Meningioma Variants',
      content: `
**Grade 1 Variants:**
- Meningothelial
- Fibrous (fibroblastic)
- Transitional (mixed)
- Psammomatous
- Angiomatous
- Microcystic
- Secretory (CEA+ inclusions)
- Lymphoplasmacyte-rich
- Metaplastic

**Grade 2 Variants (inherently atypical):**
- **Clear cell**: Glycogen-rich, PAS+, spinal predilection
- **Chordoid**: Chordoma-like mucoid matrix
- **Atypical**: By mitotic count or histologic criteria

**Grade 3 Variants (inherently malignant):**
- **Papillary**: Perivascular pseudopapillary pattern
- **Rhabdoid**: Rhabdoid cytology, aggressive
- **Anaplastic**: Carcinoma-like or sarcoma-like
      `,
      keyPoints: [
        'Clear cell and chordoid are Grade 2 by default',
        'Papillary and rhabdoid are Grade 3 by default',
        'Multiple Grade 1 patterns exist',
        'Variant type affects grading',
      ],
    },
    {
      id: 'grading',
      title: 'Grading Criteria',
      content: `
**Grade 2 (Atypical) Criteria:**
Meet ONE of:
- ≥4 mitoses per 10 HPF
- Brain invasion
- 3 or more of these features:
  - Increased cellularity
  - Small cells with high N:C ratio
  - Prominent nucleoli
  - Sheeting (loss of architecture)
  - Spontaneous necrosis

**Grade 3 (Anaplastic) Criteria:**
- ≥20 mitoses per 10 HPF, OR
- Anaplastic histology (resembles carcinoma/sarcoma)

**Brain Invasion:**
- Irregular tumor-brain interface
- Tumor islands in brain parenchyma
- Pial breach
- Upgrades to Grade 2 (not Grade 3)

**Molecular Markers Affecting Grade:**
- TERT promoter mutation → worse prognosis
- CDKN2A/B homozygous deletion → Grade 3
      `,
      keyPoints: [
        '≥4 mitoses/10 HPF = Grade 2',
        '≥20 mitoses/10 HPF = Grade 3',
        'Brain invasion upgrades to Grade 2',
        'CDKN2A/B loss indicates Grade 3',
      ],
    },
    {
      id: 'ihc',
      title: 'Immunohistochemistry',
      content: `
**Positive Markers:**
- **EMA**: Membranous positivity (most reliable)
- **Vimentin**: Strong diffuse
- **SSTR2A**: Somatostatin receptor, very sensitive
- **PR**: Progesterone receptor (variable)

**Negative Markers:**
- GFAP (glial tumors)
- S100 (usually negative or weak)
- Keratins (usually negative, except secretory variant)

**Useful in Differential:**
- EMA helps distinguish from schwannoma (S100+)
- SSTR2A useful for small biopsies
- Claudin-1 positive in meningioma

**Secretory Variant:**
- Contains PAS+ eosinophilic inclusions
- CEA and keratin positive (inclusions)
- Distinct from other meningiomas
      `,
      keyPoints: [
        'EMA is the most reliable marker',
        'SSTR2A is highly sensitive',
        'GFAP negative (distinguishes from glioma)',
        'Secretory variant shows CEA+ inclusions',
      ],
    },
    {
      id: 'pitfalls',
      title: 'Diagnostic Pitfalls',
      content: `
**Meningioma vs Metastatic Carcinoma:**
- Meningioma: EMA+, keratin usually negative
- Carcinoma: Keratin+, specific markers (TTF1, etc.)
- Location helps (meningioma is extra-axial)

**Meningioma vs Schwannoma:**
- Meningioma: EMA+, S100 usually negative
- Schwannoma: S100+, EMA negative, Verocay bodies

**Meningioma vs Solitary Fibrous Tumor:**
- SFT: STAT6+, CD34+, NAB2-STAT6 fusion
- Meningioma: EMA+, SSTR2A+

**Reactive Meningothelial Hyperplasia:**
- Can occur after trauma, surgery
- Lacks atypia and mitoses
- Single layer, not tumor mass

**Anaplastic Meningioma vs Carcinoma:**
- Requires clinical correlation
- IHC panel essential
- Brain invasion pattern different from metastasis
      `,
      keyPoints: [
        'EMA helps distinguish from schwannoma',
        'STAT6 distinguishes SFT from meningioma',
        'Reactive hyperplasia lacks mass effect',
        'High-grade meningioma can mimic carcinoma',
      ],
    },
  ],
  quiz: [
    {
      question: 'What is the most reliable immunohistochemical marker for meningioma?',
      options: ['GFAP', 'S100', 'EMA', 'CD34'],
      correctIndex: 2,
      explanation: 'EMA (epithelial membrane antigen) is the most reliable marker for meningioma with membranous positivity.',
    },
    {
      question: 'What mitotic count threshold defines Grade 2 (atypical) meningioma?',
      options: ['≥2 mitoses/10 HPF', '≥4 mitoses/10 HPF', '≥10 mitoses/10 HPF', '≥20 mitoses/10 HPF'],
      correctIndex: 1,
      explanation: '≥4 mitoses per 10 high-power fields defines atypical (Grade 2) meningioma.',
    },
    {
      question: 'Which meningioma variant is inherently WHO Grade 3?',
      options: ['Clear cell', 'Chordoid', 'Papillary', 'Secretory'],
      correctIndex: 2,
      explanation: 'Papillary and rhabdoid meningiomas are inherently Grade 3 (malignant) regardless of mitotic count.',
    },
    {
      question: 'What are psammoma bodies?',
      options: ['Nuclear inclusions', 'Laminated calcifications', 'Eosinophilic fibers', 'Mucin pools'],
      correctIndex: 1,
      explanation: 'Psammoma bodies are laminated calcifications that form within whorls, characteristic of meningiomas.',
    },
  ],
}
