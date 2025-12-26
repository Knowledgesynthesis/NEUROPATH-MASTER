export const whiteMatterContent = {
  id: 'white-matter',
  title: 'White Matter Disorders / Demyelination',
  sections: [
    {
      id: 'overview',
      title: 'Overview',
      content: `
White matter disorders involve damage to myelin or myelin-forming cells.

**Categories:**
1. **Demyelinating Diseases**: Acquired destruction of normally formed myelin
   - Multiple sclerosis (MS)
   - ADEM
   - NMO (Neuromyelitis optica)

2. **Dysmyelinating Diseases (Leukodystrophies)**: Abnormal myelin formation
   - Metachromatic leukodystrophy
   - Krabbe disease
   - Adrenoleukodystrophy

**Key Histologic Concepts:**
- Myelin loss with relative axonal preservation (demyelination)
- Macrophage response
- Reactive astrogliosis
- Luxol fast blue stains myelin
      `,
      keyPoints: [
        'Demyelinating vs dysmyelinating distinction',
        'Relative axonal preservation in demyelination',
        'Luxol fast blue highlights myelin loss',
        'Macrophage infiltration common',
      ],
    },
    {
      id: 'multiple-sclerosis',
      title: 'Multiple Sclerosis (MS)',
      content: `
MS is the most common demyelinating disease.

**Clinical:**
- Young adults (20-40 years)
- Female predominance
- Relapsing-remitting or progressive course
- Periventricular white matter lesions

**Active Plaque:**
- Sharp demarcation between lesion and normal white matter
- Abundant macrophages with myelin debris
- Perivascular inflammation (lymphocytes)
- Relative axonal preservation
- Reactive astrocytes at edge

**Chronic/Inactive Plaque:**
- Demyelination with gliosis
- Few or no macrophages
- Reduced cellularity
- Axonal loss in old lesions

**Shadow Plaque:**
- Partial remyelination
- Thin myelin sheaths
- Intermediate staining

**IHC:**
- CD68: Macrophages with myelin debris
- APP: Axonal injury marker
- GFAP: Reactive astrocytes
      `,
      keyPoints: [
        'Sharp demarcation of plaques',
        'Myelin-laden macrophages in active lesions',
        'Relative axonal preservation initially',
        'Periventricular location characteristic',
      ],
    },
    {
      id: 'adem',
      title: 'Acute Disseminated Encephalomyelitis (ADEM)',
      content: `
ADEM is an acute, monophasic demyelinating disease.

**Clinical:**
- Often children
- Post-infectious or post-vaccination
- Acute onset, usually monophasic
- Multifocal symptoms

**Histologic Features:**
- **Perivenular demyelination**: Sleeves of demyelination around veins
- Perivascular inflammation
- Macrophages with myelin debris
- May have more edema than MS

**Key Differences from MS:**
- Perivenular pattern (not confluent plaques)
- More uniform age of lesions (same time point)
- Usually monophasic
- More inflammation and edema

**Acute Hemorrhagic Leukoencephalitis (AHLE):**
- Severe, hyperacute form
- Hemorrhage and necrosis
- Ring hemorrhages around vessels
- Often fatal
      `,
      keyPoints: [
        'Perivenular demyelination pattern',
        'Post-infectious/post-vaccination onset',
        'Usually monophasic course',
        'More uniform lesion age than MS',
      ],
    },
    {
      id: 'leukodystrophies',
      title: 'Leukodystrophies',
      content: `
Leukodystrophies are inherited disorders of myelin metabolism.

**Metachromatic Leukodystrophy (MLD):**
- Arylsulfatase A deficiency
- Sulfatide accumulation
- Metachromatic granules (brown with cresyl violet)
- Progressive white matter loss
- Can affect peripheral nerves

**Krabbe Disease (Globoid Cell Leukodystrophy):**
- Galactocerebrosidase deficiency
- **Globoid cells**: Multinucleated macrophages
- Contains undigested galactocerebroside
- Severe infantile form most common

**Adrenoleukodystrophy (X-ALD):**
- ABCD1 gene mutation
- Very long chain fatty acid accumulation
- Posterior predominant demyelination
- Inflammatory edge
- Adrenal insufficiency

**Alexander Disease:**
- GFAP mutation
- Rosenthal fiber accumulation
- Frontal predominant
- Megalencephaly in infantile form
      `,
      keyPoints: [
        'MLD: Metachromatic granules from sulfatide',
        'Krabbe: Globoid (multinucleated) cells',
        'X-ALD: Posterior white matter, inflammatory',
        'Alexander: Rosenthal fibers, GFAP mutation',
      ],
    },
    {
      id: 'pml',
      title: 'Progressive Multifocal Leukoencephalopathy (PML)',
      content: `
PML is a demyelinating disease caused by JC virus reactivation.

**Clinical:**
- Immunocompromised patients
- AIDS, transplant, natalizumab therapy
- Progressive, often fatal
- Multifocal white matter lesions

**Histologic Features:**
- Bizarre, enlarged astrocytes
- Oligodendrocytes with "ground glass" nuclear inclusions
- Demyelination with lipid-laden macrophages
- Minimal inflammation

**Diagnostic Triad:**
1. Bizarre reactive astrocytes
2. Oligodendrocytes with viral inclusions
3. Demyelination with macrophages

**IHC/Special Studies:**
- SV40 antibody (cross-reacts with JC virus)
- PCR for JC virus in CSF
- In situ hybridization

**Differential:**
- MS (more inflammation, different pattern)
- ADEM (perivenular pattern)
- Lymphoma (cells vs inclusions)
      `,
      keyPoints: [
        'JC virus reactivation in immunocompromised',
        'Bizarre astrocytes are characteristic',
        'Oligodendrocyte nuclear inclusions',
        'Minimal inflammation despite destruction',
      ],
    },
  ],
  quiz: [
    {
      question: 'What stain is used to evaluate myelin?',
      options: ['PAS', 'Luxol fast blue', 'Reticulin', 'Congo red'],
      correctIndex: 1,
      explanation: 'Luxol fast blue is the standard stain for myelin and demonstrates demyelination as pale areas.',
    },
    {
      question: 'What is the characteristic pattern in ADEM?',
      options: ['Confluent plaques', 'Perivenular demyelination', 'Subcortical U-fiber involvement', 'Posterior predominance'],
      correctIndex: 1,
      explanation: 'ADEM shows characteristic perivenular sleeves of demyelination around small veins.',
    },
    {
      question: 'What cells are pathognomonic for Krabbe disease?',
      options: ['Rosenthal fibers', 'Globoid cells', 'Metachromatic granules', 'Foam cells'],
      correctIndex: 1,
      explanation: 'Globoid cells (multinucleated macrophages containing galactocerebroside) are pathognomonic for Krabbe disease.',
    },
    {
      question: 'What virus causes PML?',
      options: ['CMV', 'HSV', 'JC virus', 'EBV'],
      correctIndex: 2,
      explanation: 'PML is caused by JC polyomavirus reactivation in immunocompromised patients.',
    },
  ],
}
