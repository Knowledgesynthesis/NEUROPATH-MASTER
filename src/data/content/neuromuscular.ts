export const neuromuscularContent = {
  id: 'neuromuscular',
  title: 'Neuromuscular Pathology',
  sections: [
    {
      id: 'overview',
      title: 'Overview',
      content: `
Neuromuscular pathology evaluates skeletal muscle and peripheral nerve disorders.

**Specimen Types:**
- Muscle biopsy (often quadriceps or deltoid)
- Nerve biopsy (sural nerve most common)
- Combined muscle-nerve biopsy

**Major Categories:**
1. **Myopathies**: Primary muscle disease
   - Inflammatory
   - Dystrophies
   - Congenital
   - Metabolic

2. **Neuropathies**: Peripheral nerve disease
   - Axonal
   - Demyelinating
   - Mixed

**Key Stains:**
- H&E
- Trichrome (Gomori)
- ATPase (fiber typing)
- NADH (oxidative enzyme)
- Special stains for storage disorders
      `,
      keyPoints: [
        'Myopathies vs neuropathies distinction',
        'Specialized stains required',
        'Fiber typing with ATPase',
        'Frozen sections preferred',
      ],
    },
    {
      id: 'myopathies',
      title: 'Myopathy Patterns',
      content: `
Myopathies show abnormalities intrinsic to muscle fibers.

**General Myopathic Features:**
- Fiber size variability
- Internalized nuclei (normally peripheral)
- Fiber splitting
- Increased endomysial connective tissue
- NO fiber type grouping (neuropathic feature)

**Inflammatory Myopathies:**
- Polymyositis: Endomysial inflammation, CD8+ T-cells
- Dermatomyositis: Perifascicular atrophy, perivascular inflammation
- Inclusion body myositis: Rimmed vacuoles, inflammation

**Muscular Dystrophies:**
- Necrosis and regeneration
- Increased connective tissue/fat
- Dystrophin immunostaining for Duchenne/Becker
- Specific protein deficiencies diagnosable by IHC

**Congenital Myopathies:**
- Central core disease: Cores lacking oxidative enzymes
- Nemaline myopathy: Rod-shaped inclusions (nemaline rods)
- Centronuclear myopathy: Central nuclei
      `,
      keyPoints: [
        'Internalized nuclei suggest myopathy',
        'Perifascicular atrophy in dermatomyositis',
        'Rimmed vacuoles in inclusion body myositis',
        'Dystrophin staining for muscular dystrophy',
      ],
    },
    {
      id: 'neuropathies',
      title: 'Peripheral Neuropathy',
      content: `
Peripheral neuropathies are classified as axonal or demyelinating.

**Axonal Neuropathy:**
- Loss of myelinated fibers
- Wallerian degeneration
- Myelin ovoids (degenerating myelin)
- No onion bulbs
- Common causes: diabetes, toxic, metabolic

**Demyelinating Neuropathy:**
- **Onion bulbs**: Concentric Schwann cell proliferation
- Segmental demyelination
- Relative preservation of axons
- CIDP, CMT1 (hereditary)

**Fiber Type Loss:**
- Large fiber: Sensory ataxia, weakness
- Small fiber: Pain, autonomic dysfunction

**Special Patterns:**
- Vasculitic neuropathy: Vessel wall inflammation
- Amyloid neuropathy: Amyloid deposits
- Leprosy: Granulomatous inflammation, organisms
      `,
      keyPoints: [
        'Onion bulbs indicate chronic demyelination',
        'Wallerian degeneration in axonal neuropathy',
        'Vasculitis causes nerve infarcts',
        'Amyloid deposits can affect nerves',
      ],
    },
    {
      id: 'denervation',
      title: 'Denervation Changes in Muscle',
      content: `
When nerves are damaged, muscle shows denervation atrophy.

**Acute Denervation:**
- Scattered angulated atrophic fibers
- Both fiber types affected
- Target fibers (with targetoid appearance)

**Chronic Denervation:**
- Grouped atrophy (groups of small fibers)
- Fiber type grouping (from reinnervation)
- Type grouping: Loss of normal checkerboard pattern

**Reinnervation:**
- Surviving motor neurons sprout to denervated fibers
- Creates fiber type grouping
- Indicates collateral reinnervation

**Target Fibers:**
- Central zone lacking oxidative enzymes
- Seen on NADH stain
- Indicate denervation
      `,
      keyPoints: [
        'Angulated fibers indicate acute denervation',
        'Grouped atrophy in chronic denervation',
        'Fiber type grouping indicates reinnervation',
        'Target fibers seen on NADH stain',
      ],
    },
  ],
  quiz: [
    {
      question: 'What histologic feature characterizes dermatomyositis?',
      options: ['Fiber type grouping', 'Perifascicular atrophy', 'Onion bulbs', 'Grouped atrophy'],
      correctIndex: 1,
      explanation: 'Perifascicular atrophy (atrophic fibers at periphery of fascicles) is characteristic of dermatomyositis.',
    },
    {
      question: 'What are onion bulbs?',
      options: ['Muscle fiber necrosis', 'Concentric Schwann cell proliferation', 'Central cores in fibers', 'Nemaline rods'],
      correctIndex: 1,
      explanation: 'Onion bulbs are concentric layers of Schwann cell processes around axons, indicating chronic demyelination and remyelination.',
    },
    {
      question: 'What does fiber type grouping indicate?',
      options: ['Myopathy', 'Chronic denervation with reinnervation', 'Inflammatory process', 'Normal muscle'],
      correctIndex: 1,
      explanation: 'Fiber type grouping results from collateral reinnervation after denervation, where sprouting neurons innervate adjacent fibers.',
    },
    {
      question: 'What finding suggests inclusion body myositis?',
      options: ['Perifascicular atrophy', 'Rimmed vacuoles', 'Central cores', 'Onion bulbs'],
      correctIndex: 1,
      explanation: 'Rimmed vacuoles (vacuoles with granular basophilic material) are characteristic of inclusion body myositis.',
    },
  ],
}
