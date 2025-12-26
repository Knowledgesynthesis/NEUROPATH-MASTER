export const normalCNSContent = {
  id: 'normal',
  title: 'Normal CNS Histology & Development',
  sections: [
    {
      id: 'neurons',
      title: 'Neurons',
      content: `
Neurons are the primary signaling cells of the nervous system. Key features include:

**Morphology:**
- Cell body (soma) with prominent nucleus and nucleolus
- Nissl substance (rough endoplasmic reticulum) in cytoplasm
- Axon hillock and single axon
- Multiple dendrites with dendritic spines

**Types by Shape:**
- **Pyramidal neurons**: Triangular soma, found in cerebral cortex
- **Purkinje cells**: Large flask-shaped, cerebellar cortex
- **Granule cells**: Small, round, abundant in cerebellum
- **Motor neurons**: Large, multipolar, in spinal cord anterior horn
      `,
      keyPoints: [
        'Neurons have prominent nuclei with visible nucleoli',
        'Nissl substance gives basophilic cytoplasm',
        'Pyramidal neurons are characteristic of cerebral cortex',
        'Purkinje cells are the largest neurons in cerebellum',
      ],
    },
    {
      id: 'glial-cells',
      title: 'Glial Cells',
      content: `
Glial cells support and protect neurons. Four main types:

**Astrocytes:**
- Star-shaped with numerous processes
- GFAP positive (fibrillary acidic protein)
- Fibrous (white matter) vs protoplasmic (gray matter)
- Form blood-brain barrier with foot processes
- Reactive gliosis in injury

**Oligodendrocytes:**
- Round nucleus with perinuclear halo (artifact)
- Form myelin in CNS
- One oligodendrocyte myelinates multiple axons
- OLIG2 positive

**Microglia:**
- Small, elongated nuclei
- CNS macrophages (mesenchymal origin)
- Activated in inflammation/injury
- CD68, Iba1 positive

**Ependymal Cells:**
- Line ventricles and central canal
- Ciliated columnar epithelium
- Choroid plexus produces CSF
      `,
      keyPoints: [
        'Astrocytes are GFAP positive',
        'Oligodendrocytes have perinuclear halos',
        'Microglia are the resident macrophages of CNS',
        'Ependymal cells line the ventricular system',
      ],
    },
    {
      id: 'myelin',
      title: 'Myelin & White Matter',
      content: `
Myelin is the insulating sheath around axons that enables rapid signal conduction.

**CNS Myelin (Oligodendrocytes):**
- Compact layers of lipid membrane
- One oligodendrocyte myelinates 20-60 axons
- Nodes of Ranvier allow saltatory conduction
- Luxol fast blue stains myelin

**PNS Myelin (Schwann Cells):**
- One Schwann cell per internode
- Contains nucleus and cytoplasm
- S100 positive

**White Matter vs Gray Matter:**
- White matter: myelinated axon tracts
- Gray matter: neuronal cell bodies, dendrites, synapses
- White matter appears white due to lipid content
      `,
      keyPoints: [
        'CNS myelin formed by oligodendrocytes',
        'PNS myelin formed by Schwann cells',
        'Luxol fast blue is the standard myelin stain',
        'White matter contains myelinated axon tracts',
      ],
    },
    {
      id: 'cortex',
      title: 'Cerebral Cortex Layers',
      content: `
The cerebral cortex has 6 distinct layers (I-VI):

**Layer I (Molecular):**
- Few neurons, mostly axons and dendrites
- Cajal-Retzius cells (early development)

**Layer II (External Granular):**
- Small pyramidal and stellate neurons
- Dense cellularity

**Layer III (External Pyramidal):**
- Medium pyramidal neurons
- Cortico-cortical connections

**Layer IV (Internal Granular):**
- Stellate neurons, dense
- Main thalamic input layer
- Prominent in sensory cortex

**Layer V (Internal Pyramidal):**
- Large pyramidal neurons (Betz cells in motor cortex)
- Output to subcortical structures

**Layer VI (Multiform/Fusiform):**
- Mixed neuron types
- Thalamocortical connections
      `,
      keyPoints: [
        'Cortex has 6 layers (I-VI)',
        'Layer IV receives thalamic input',
        'Layer V contains large output pyramidal neurons',
        'Betz cells are giant pyramidal neurons in motor cortex',
      ],
    },
    {
      id: 'cerebellum',
      title: 'Cerebellar Layers',
      content: `
The cerebellar cortex has 3 layers:

**Molecular Layer (outer):**
- Few cell bodies
- Parallel fibers (granule cell axons)
- Stellate and basket cells
- Purkinje cell dendrites

**Purkinje Cell Layer (middle):**
- Single row of Purkinje cells
- Large flask-shaped neurons
- Most distinctive cerebellar feature
- GABAergic output

**Granular Layer (inner):**
- Densely packed granule cells
- Smallest neurons in brain
- Glomeruli (synaptic islands)
- Receives mossy fiber input
      `,
      keyPoints: [
        'Cerebellum has 3 cortical layers',
        'Purkinje cells form a single distinctive row',
        'Granular layer has the smallest and most numerous neurons',
        'Molecular layer is relatively acellular',
      ],
    },
    {
      id: 'spinal-cord',
      title: 'Spinal Cord Architecture',
      content: `
The spinal cord has characteristic organization:

**Gray Matter (butterfly/H-shape):**
- **Dorsal horn**: Sensory processing
- **Ventral horn**: Motor neurons (large, multipolar)
- **Intermediate zone**: Autonomic neurons (lateral horn at T1-L2)
- **Central canal**: Ependyma-lined

**White Matter:**
- **Dorsal columns**: Proprioception, fine touch
- **Lateral columns**: Corticospinal tract, spinothalamic
- **Ventral columns**: Motor pathways

**Key Cell Populations:**
- Alpha motor neurons: Large, innervate skeletal muscle
- Gamma motor neurons: Smaller, innervate muscle spindles
- Interneurons: Local circuit processing
      `,
      keyPoints: [
        'Gray matter forms butterfly/H-shape',
        'Ventral horn contains motor neurons',
        'Dorsal horn processes sensory input',
        'Lateral horn present only at T1-L2 (autonomic)',
      ],
    },
    {
      id: 'peripheral-nerve',
      title: 'Peripheral Nerve Anatomy',
      content: `
Peripheral nerves have organized connective tissue layers:

**Structural Layers:**
- **Epineurium**: Outer connective tissue sheath
- **Perineurium**: Surrounds fascicles, blood-nerve barrier
- **Endoneurium**: Around individual nerve fibers

**Nerve Fiber Types:**
- **Myelinated fibers**: Faster conduction, larger diameter
- **Unmyelinated fibers**: Slower, C-fibers for pain/temperature

**Key Components:**
- Schwann cells: Myelinating and non-myelinating types
- Nodes of Ranvier: Gaps in myelin for saltatory conduction
- Schmidt-Lanterman clefts: Cytoplasmic channels in myelin
      `,
      keyPoints: [
        'Three connective tissue layers: epi-, peri-, endoneurium',
        'Perineurium forms the blood-nerve barrier',
        'Schwann cells form PNS myelin',
        'Nodes of Ranvier enable saltatory conduction',
      ],
    },
    {
      id: 'development',
      title: 'CNS Development Timeline',
      content: `
Key developmental events in CNS formation:

**Neural Tube Formation (Week 3-4):**
- Neurulation from neural plate
- Closure defects: anencephaly, spina bifida

**Primary Brain Vesicles (Week 4):**
- Prosencephalon (forebrain)
- Mesencephalon (midbrain)
- Rhombencephalon (hindbrain)

**Neuronal Migration (Week 8-20+):**
- Radial migration along glial fibers
- Cortical layers form inside-out
- Migration disorders: lissencephaly, heterotopia

**Myelination:**
- Begins mid-gestation
- Continues postnatally for years
- Caudal to rostral, central to peripheral
- Sensory before motor pathways
      `,
      keyPoints: [
        'Neural tube closes by week 4',
        'Cortical layers form inside-out pattern',
        'Myelination continues into adulthood',
        'Migration disorders cause cortical malformations',
      ],
    },
  ],
  quiz: [
    {
      question: 'Which glial cell type forms myelin in the CNS?',
      options: ['Astrocytes', 'Oligodendrocytes', 'Microglia', 'Schwann cells'],
      correctIndex: 1,
      explanation: 'Oligodendrocytes form myelin in the CNS, while Schwann cells form myelin in the PNS.',
    },
    {
      question: 'Which cortical layer receives the primary thalamic input?',
      options: ['Layer I', 'Layer III', 'Layer IV', 'Layer VI'],
      correctIndex: 2,
      explanation: 'Layer IV (internal granular layer) is the main recipient of thalamic afferents.',
    },
    {
      question: 'What is the characteristic cell of the cerebellar cortex?',
      options: ['Pyramidal cell', 'Purkinje cell', 'Granule cell', 'Stellate cell'],
      correctIndex: 1,
      explanation: 'Purkinje cells are large flask-shaped neurons forming a single distinctive row in the cerebellar cortex.',
    },
    {
      question: 'Which immunostain marks astrocytes?',
      options: ['S100', 'GFAP', 'CD68', 'OLIG2'],
      correctIndex: 1,
      explanation: 'GFAP (glial fibrillary acidic protein) is the standard marker for astrocytes.',
    },
  ],
}
