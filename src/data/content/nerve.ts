export const nerveContent = {
  id: 'nerve',
  title: 'Peripheral Nerve & Schwannian Tumors',
  sections: [
    {
      id: 'overview',
      title: 'Overview',
      content: `
Peripheral nerve sheath tumors arise from Schwann cells and related elements.

**Major Tumor Types:**
1. **Schwannoma** - Most common, benign
2. **Neurofibroma** - Benign, can be syndromic
3. **Malignant Peripheral Nerve Sheath Tumor (MPNST)** - Malignant
4. **Perineurioma** - Rare, from perineural cells

**Associated Syndromes:**
- **NF1 (Neurofibromatosis 1)**: Neurofibromas, increased MPNST risk
- **NF2 (Neurofibromatosis 2)**: Bilateral vestibular schwannomas
- **Schwannomatosis**: Multiple schwannomas, SMARCB1/LZTR1 mutations

**Key Distinction:**
- Schwannoma: Encapsulated, can be shelled out
- Neurofibroma: Infiltrates nerve, cannot shell out
      `,
      keyPoints: [
        'Arise from Schwann cells',
        'NF1 associated with neurofibromas and MPNST risk',
        'NF2 associated with vestibular schwannomas',
        'Encapsulation distinguishes schwannoma from neurofibroma',
      ],
    },
    {
      id: 'schwannoma',
      title: 'Schwannoma',
      content: `
Schwannoma is a benign, encapsulated nerve sheath tumor.

**Clinical:**
- Adults (30-60 years)
- Any nerve location
- Vestibular (acoustic) schwannoma common
- Eccentrically attached to nerve

**Histologic Features:**
- **Antoni A areas**: Compact, cellular, palisading nuclei
- **Antoni B areas**: Loose, myxoid, microcystic
- **Verocay bodies**: Palisading nuclei flanking central acellular zone
- Hyalinized vessels (common)
- Encapsulated

**Variants:**
- Cellular schwannoma: Predominantly Antoni A
- Ancient schwannoma: Degenerative atypia
- Plexiform schwannoma: Multinodular (can be NF2 or schwannomatosis)
- Melanotic schwannoma: Contains melanin, can be malignant

**Immunohistochemistry:**
- S100: Diffuse strong positivity
- SOX10: Positive
- EMA: Capsule positive (perineural)
- GFAP: Negative
      `,
      keyPoints: [
        'Antoni A (compact) and B (loose) patterns',
        'Verocay bodies are pathognomonic',
        'S100 diffusely positive',
        'Encapsulated, can be shelled from nerve',
      ],
    },
    {
      id: 'neurofibroma',
      title: 'Neurofibroma',
      content: `
Neurofibroma is a benign tumor with mixed cellular composition infiltrating nerve.

**Types:**
- **Localized cutaneous**: Sporadic, superficial
- **Diffuse cutaneous**: Plaque-like growth
- **Plexiform**: Involves multiple fascicles, pathognomonic of NF1
- **Intraneural**: Within nerve trunk

**Histologic Features:**
- Spindled cells in myxoid/collagenous stroma
- Wavy, buckled nuclei
- Collagen bundles ("shredded carrot")
- Mast cells present
- Entrapped nerve fibers

**Key Differences from Schwannoma:**
- NOT encapsulated
- Mixed cell population (Schwann cells, fibroblasts, perineurial cells)
- Cannot be separated from nerve
- Lower S100 positivity (only Schwann cells positive)

**Plexiform Neurofibroma:**
- "Bag of worms" appearance
- Diagnostic of NF1
- Risk of malignant transformation (MPNST)
      `,
      keyPoints: [
        'Infiltrates nerve, not encapsulated',
        'Plexiform type pathognomonic of NF1',
        'Mixed cell population',
        'Risk of malignant transformation in NF1',
      ],
    },
    {
      id: 'mpnst',
      title: 'Malignant Peripheral Nerve Sheath Tumor (MPNST)',
      content: `
MPNST is a malignant tumor arising from nerve or neurofibroma.

**Risk Factors:**
- NF1 (50% of MPNSTs)
- Prior radiation
- Plexiform neurofibroma (8-13% lifetime risk in NF1)

**Histologic Features:**
- Fascicular growth pattern
- Nuclear atypia and hyperchromasia
- High mitotic activity
- Geographic necrosis
- Perivascular accentuation
- May have heterologous elements (muscle, cartilage)

**Grading:**
- Low-grade: 0-9 mitoses/10 HPF
- High-grade: ≥10 mitoses/10 HPF or necrosis

**Immunohistochemistry:**
- S100: Focal/weak (50-90% positive)
- SOX10: Often lost
- H3K27me3: Loss in 50-70% (useful marker)
- GFAP: Negative

**Criteria for Diagnosis:**
1. Arise from peripheral nerve, OR
2. Arise from neurofibroma, OR
3. Show Schwannian differentiation in NF1 patient
      `,
      keyPoints: [
        '50% occur in NF1 patients',
        'Arises from nerve or neurofibroma',
        'S100 often focal/weak or lost',
        'H3K27me3 loss is helpful marker',
      ],
    },
    {
      id: 'nf-syndromes',
      title: 'NF1 and NF2 Syndromes',
      content: `
**Neurofibromatosis Type 1 (NF1):**
- Gene: NF1 (neurofibromin) on chromosome 17
- Cafe-au-lait spots
- Neurofibromas (cutaneous, plexiform)
- Optic pathway gliomas
- Lisch nodules (iris hamartomas)
- MPNST risk (8-13% lifetime)

**Neurofibromatosis Type 2 (NF2):**
- Gene: NF2 (merlin) on chromosome 22
- Bilateral vestibular schwannomas (hallmark)
- Multiple meningiomas
- Spinal tumors (schwannomas, ependymomas)
- Posterior subcapsular cataracts

**Schwannomatosis:**
- Multiple schwannomas WITHOUT vestibular involvement
- SMARCB1 or LZTR1 mutations
- No meningiomas
- Chronic pain common
      `,
      keyPoints: [
        'NF1: Neurofibromas, optic gliomas, MPNST risk',
        'NF2: Bilateral vestibular schwannomas, meningiomas',
        'Schwannomatosis: Multiple schwannomas, no vestibular tumors',
        'Genetic testing can distinguish syndromes',
      ],
    },
  ],
  quiz: [
    {
      question: 'What histologic structure is pathognomonic for schwannoma?',
      options: ['Psammoma bodies', 'Verocay bodies', 'Homer-Wright rosettes', 'Rosenthal fibers'],
      correctIndex: 1,
      explanation: 'Verocay bodies are nuclear palisades around central acellular zones, pathognomonic for schwannoma.',
    },
    {
      question: 'Which tumor type is pathognomonic for NF1?',
      options: ['Vestibular schwannoma', 'Plexiform neurofibroma', 'Meningioma', 'Ependymoma'],
      correctIndex: 1,
      explanation: 'Plexiform neurofibroma is pathognomonic for NF1 and carries risk of malignant transformation.',
    },
    {
      question: 'What is the key immunohistochemical marker for schwannian tumors?',
      options: ['EMA', 'GFAP', 'S100', 'Desmin'],
      correctIndex: 2,
      explanation: 'S100 is strongly and diffusely positive in schwannoma, and helps identify schwannian differentiation.',
    },
    {
      question: 'What IHC finding helps diagnose MPNST?',
      options: ['Diffuse S100 positivity', 'H3K27me3 loss', 'EMA positivity', 'GFAP positivity'],
      correctIndex: 1,
      explanation: 'Loss of H3K27me3 (trimethylation) is seen in 50-70% of MPNSTs and helps support the diagnosis.',
    },
  ],
}
