export const infectionContent = {
  id: 'infection',
  title: 'CNS Infections',
  sections: [
    {
      id: 'bacterial',
      title: 'Bacterial Infections',
      content: `
Bacterial CNS infections cause purulent inflammation.

**Acute Bacterial Meningitis:**
- Neutrophilic exudate in subarachnoid space
- Cloudy, purulent CSF
- Common organisms: S. pneumoniae, N. meningitidis, H. influenzae
- Can cause vasculitis and infarcts

**Brain Abscess:**
- Central necrosis with pus
- Capsule formation (collagen rim)
- Surrounding edema and gliosis
- Ring-enhancing on imaging

**Histologic Features:**
- Acute: Neutrophils, necrosis
- Organizing: Macrophages, granulation tissue
- Chronic: Fibrotic capsule, gliosis

**Special Infections:**
- **Tuberculosis**: Caseous granulomas, acid-fast bacilli
- **Syphilis (neurosyphilis)**: Chronic meningitis, tabes dorsalis
- **Listeria**: Rhombencephalitis, microabscesses
      `,
      keyPoints: [
        'Neutrophilic inflammation in acute bacterial infection',
        'Abscess has central necrosis and capsule',
        'TB shows caseous granulomas with AFB',
        'CSF analysis crucial for diagnosis',
      ],
    },
    {
      id: 'viral',
      title: 'Viral Infections',
      content: `
Viral CNS infections cause lymphocytic inflammation.

**General Features:**
- Lymphocytic meningitis or encephalitis
- Perivascular lymphocytic cuffs
- Microglial nodules
- Neuronophagia (glial cells engulfing neurons)

**Herpes Simplex Encephalitis (HSE):**
- Temporal lobe predilection
- Hemorrhagic necrosis
- Cowdry type A inclusions (rare to see)
- PCR for HSV in CSF

**Cytomegalovirus (CMV):**
- Immunocompromised patients
- Large cells with inclusions
- "Owl's eye" nuclear inclusions
- Cytomegaly (enlarged cells)

**Rabies:**
- **Negri bodies**: Eosinophilic cytoplasmic inclusions
- Hippocampus pyramidal neurons
- Brainstem involvement
- Fatal if symptomatic

**HIV Encephalopathy:**
- Microglial nodules
- Multinucleated giant cells
- White matter pallor
- Associated with dementia
      `,
      keyPoints: [
        'Lymphocytic inflammation in viral infections',
        'HSE: Temporal lobe, hemorrhagic',
        'CMV: Owl eye inclusions in immunocompromised',
        'Rabies: Negri bodies in neurons',
      ],
    },
    {
      id: 'fungal',
      title: 'Fungal Infections',
      content: `
Fungal CNS infections typically occur in immunocompromised patients.

**Cryptococcus:**
- Most common CNS fungal infection
- Immunocompromised (HIV, transplant)
- Gelatinous pseudocysts in basal ganglia
- Yeast with thick capsule (mucicarmine+)
- "Soap bubble" lesions on imaging

**Aspergillus:**
- Angioinvasive
- Causes hemorrhagic infarcts
- Septate hyphae at 45-degree angles
- GMS and PAS positive

**Mucormycosis:**
- Rhinocerebral spread
- Broad, non-septate hyphae
- 90-degree branching
- Angioinvasive with thrombosis

**Candida:**
- Multiple microabscesses
- Yeast and pseudohyphae
- Often disseminated infection

**Stains for Fungi:**
- GMS (Gomori methenamine silver): Black fungi
- PAS: Magenta fungi
- Mucicarmine: Cryptococcal capsule
      `,
      keyPoints: [
        'Cryptococcus: Encapsulated yeast, mucicarmine positive',
        'Aspergillus: Septate hyphae, angioinvasive',
        'Mucormycosis: Non-septate, broad hyphae',
        'GMS and PAS stains highlight organisms',
      ],
    },
    {
      id: 'parasitic',
      title: 'Parasitic Infections',
      content: `
Parasitic CNS infections vary by organism and geographic region.

**Toxoplasmosis:**
- Most common opportunistic CNS infection in AIDS
- Ring-enhancing lesions (basal ganglia)
- Tachyzoites and tissue cysts
- Necrosis with minimal inflammation (in AIDS)

**Neurocysticercosis:**
- Taenia solium (pork tapeworm)
- Cysts with scolex (head)
- Inflammatory reaction around dying larvae
- Calcified lesions when old
- Most common cause of seizures in endemic areas

**Amebic Infections:**
- **Primary amebic meningoencephalitis**: Naegleria, fulminant
- **Granulomatous amebic encephalitis**: Acanthamoeba, chronic

**Histologic Clues:**
- Look for organisms in necrotic areas
- Toxoplasma: Crescent-shaped tachyzoites
- Cysticercosis: Larval structures, hooklets
- Amebae: Round organisms, require special stains
      `,
      keyPoints: [
        'Toxoplasmosis: Ring-enhancing in AIDS patients',
        'Cysticercosis: Cysts with scolex, calcifications',
        'Geography and exposure history important',
        'Organism identification confirms diagnosis',
      ],
    },
  ],
  quiz: [
    {
      question: 'What type of inflammatory cell predominates in acute bacterial meningitis?',
      options: ['Lymphocytes', 'Neutrophils', 'Eosinophils', 'Plasma cells'],
      correctIndex: 1,
      explanation: 'Acute bacterial meningitis causes purulent (neutrophilic) inflammation.',
    },
    {
      question: 'What stain highlights the Cryptococcus capsule?',
      options: ['GMS', 'PAS', 'Mucicarmine', 'AFB'],
      correctIndex: 2,
      explanation: 'Mucicarmine stains the thick polysaccharide capsule of Cryptococcus.',
    },
    {
      question: 'What are Negri bodies associated with?',
      options: ['CMV infection', 'Rabies', 'Herpes encephalitis', 'Toxoplasmosis'],
      correctIndex: 1,
      explanation: 'Negri bodies are eosinophilic cytoplasmic inclusions pathognomonic for rabies.',
    },
    {
      question: 'What is the most common opportunistic CNS infection in AIDS?',
      options: ['Cryptococcus', 'Toxoplasmosis', 'CMV', 'PML'],
      correctIndex: 1,
      explanation: 'Toxoplasmosis is the most common opportunistic CNS infection in AIDS patients.',
    },
  ],
}
