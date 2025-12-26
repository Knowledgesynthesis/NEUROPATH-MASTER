export const degenerativeContent = {
  id: 'degenerative',
  title: 'Neurodegenerative Diseases (Conceptual)',
  sections: [
    {
      id: 'overview',
      title: 'Overview',
      content: `
Neurodegenerative diseases involve progressive loss of neurons in specific regions.

**Important Note:**
This content is for educational purposes only - pattern recognition and conceptual understanding. These diseases require specialized protocols and should not be diagnosed from routine surgical specimens.

**General Concepts:**
- Selective vulnerability of neuronal populations
- Protein aggregation (proteinopathies)
- Progressive clinical course
- Often overlap syndromes

**Major Categories:**
1. **Tauopathies**: Tau protein accumulation
2. **Synucleinopathies**: Alpha-synuclein aggregates
3. **TDP-43 proteinopathies**: TDP-43 inclusions
4. **Prion diseases**: PrP aggregation
      `,
      keyPoints: [
        'Progressive neuronal loss in specific regions',
        'Classified by protein aggregates',
        'Requires autopsy for definitive diagnosis',
        'Educational conceptual overview only',
      ],
    },
    {
      id: 'alzheimer',
      title: 'Alzheimer Disease',
      content: `
Alzheimer disease is the most common cause of dementia.

**Key Pathologic Features:**
1. **Amyloid plaques** (Abeta accumulation)
   - Diffuse plaques: Amorphous deposits
   - Neuritic plaques: Dense core with dystrophic neurites

2. **Neurofibrillary tangles** (Tau aggregation)
   - Intraneuronal flame-shaped inclusions
   - Hyperphosphorylated tau
   - Progress through defined stages (Braak staging)

**Distribution:**
- Plaques: Cortex, especially association areas
- Tangles: Begin in entorhinal cortex, spread to hippocampus, neocortex

**Associated Features:**
- Cerebral amyloid angiopathy
- Synaptic loss
- Neuronal loss
- Gliosis

**Special Stains:**
- Amyloid: Congo red (apple-green birefringence), Thioflavin
- Tau: Silver stains, phospho-tau IHC
      `,
      keyPoints: [
        'Amyloid plaques and neurofibrillary tangles',
        'Tangles contain hyperphosphorylated tau',
        'Braak staging for tangle progression',
        'Congo red for amyloid demonstration',
      ],
    },
    {
      id: 'lewy-body',
      title: 'Lewy Body Diseases',
      content: `
Lewy bodies are alpha-synuclein aggregates in neurons.

**Parkinson Disease:**
- Lewy bodies in substantia nigra
- Loss of pigmented dopaminergic neurons
- Neuromelanin pigment in macrophages
- Classic motor symptoms

**Dementia with Lewy Bodies:**
- Cortical Lewy bodies
- Visual hallucinations, fluctuating cognition
- Parkinsonism
- REM sleep behavior disorder

**Lewy Body Morphology:**
- Eosinophilic intracytoplasmic inclusion
- Dense core with pale halo
- Best seen with alpha-synuclein IHC
- Also form Lewy neurites (in processes)

**Distribution:**
- Brainstem predominant in PD
- Limbic and neocortical in DLB
- Staging systems exist (Braak PD staging)
      `,
      keyPoints: [
        'Alpha-synuclein aggregates form Lewy bodies',
        'Substantia nigra involvement in Parkinson disease',
        'Cortical involvement in dementia with Lewy bodies',
        'Eosinophilic inclusions with pale halo',
      ],
    },
    {
      id: 'tauopathies',
      title: 'Other Tauopathies',
      content: `
Several diseases feature tau accumulation beyond Alzheimer disease.

**Progressive Supranuclear Palsy (PSP):**
- Tau accumulation in neurons and glia
- **Tufted astrocytes** characteristic
- Globose tangles in brainstem/basal ganglia
- 4-repeat tau predominant

**Corticobasal Degeneration (CBD):**
- **Astrocytic plaques** (unlike tufted astrocytes)
- Ballooned neurons (achromatic neurons)
- Cortical and basal ganglia involvement
- 4-repeat tau predominant

**Pick Disease:**
- **Pick bodies**: Round, well-defined inclusions
- Frontal and temporal lobe atrophy
- 3-repeat tau predominant
- Knife-edge atrophy of gyri

**Chronic Traumatic Encephalopathy (CTE):**
- Tau in neurons and astrocytes
- Patchy distribution, perivascular
- Associated with repetitive head trauma
      `,
      keyPoints: [
        'PSP: Tufted astrocytes, globose tangles',
        'CBD: Astrocytic plaques, ballooned neurons',
        'Pick disease: Round Pick bodies, 3R tau',
        'CTE: Perivascular tau, trauma history',
      ],
    },
    {
      id: 'prion',
      title: 'Prion Diseases',
      content: `
Prion diseases are transmissible spongiform encephalopathies.

**Types:**
- Sporadic CJD (most common)
- Familial/genetic CJD
- Acquired (iatrogenic, variant CJD)

**Classic Triad:**
1. **Spongiform change**: Fine vacuoles in neuropil
2. **Neuronal loss**
3. **Gliosis**

**Spongiform Change:**
- Small round vacuoles in gray matter
- Not just any vacuolation (specific pattern)
- Cortex and deep gray matter

**Prion Protein (PrP):**
- PrP IHC shows abnormal deposits
- Synaptic, perivacuolar, or plaque patterns
- Western blot for protease-resistant PrP

**Variant CJD (vCJD):**
- Bovine spongiform encephalopathy related
- Florid plaques (amyloid core with spongiform halo)
- Younger patients
- Different PrP glycoform pattern
      `,
      keyPoints: [
        'Spongiform change is characteristic',
        'PrP immunostaining for diagnosis',
        'Sporadic CJD is most common form',
        'Variant CJD has florid plaques',
      ],
    },
  ],
  quiz: [
    {
      question: 'What protein accumulates in Lewy bodies?',
      options: ['Tau', 'Amyloid-beta', 'Alpha-synuclein', 'TDP-43'],
      correctIndex: 2,
      explanation: 'Lewy bodies are composed of aggregated alpha-synuclein protein.',
    },
    {
      question: 'What are the two hallmark lesions of Alzheimer disease?',
      options: ['Lewy bodies and tangles', 'Plaques and tangles', 'Pick bodies and plaques', 'Spongiform change and gliosis'],
      correctIndex: 1,
      explanation: 'Alzheimer disease is characterized by amyloid plaques (Abeta) and neurofibrillary tangles (tau).',
    },
    {
      question: 'What histologic finding characterizes prion diseases?',
      options: ['Lewy bodies', 'Rosenthal fibers', 'Spongiform change', 'Amyloid plaques'],
      correctIndex: 2,
      explanation: 'Spongiform change (fine vacuolation of neuropil) is the characteristic finding in prion diseases.',
    },
    {
      question: 'What glial feature is characteristic of PSP?',
      options: ['Tufted astrocytes', 'Astrocytic plaques', 'Rosenthal fibers', 'Corpora amylacea'],
      correctIndex: 0,
      explanation: 'Tufted astrocytes are characteristic of progressive supranuclear palsy (PSP).',
    },
  ],
}
