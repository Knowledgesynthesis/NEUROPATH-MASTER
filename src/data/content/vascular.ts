export const vascularContent = {
  id: 'vascular',
  title: 'CNS Vascular Pathology',
  sections: [
    {
      id: 'infarct',
      title: 'Cerebral Infarction',
      content: `
Cerebral infarcts progress through predictable histologic stages.

**Hyperacute (0-6 hours):**
- Minimal or no visible changes
- Eosinophilic (red) neurons beginning
- Tissue still viable in penumbra

**Acute (6-48 hours):**
- Red neurons (eosinophilic cytoplasm, pyknotic nuclei)
- Early neutrophilic infiltration
- Edema developing

**Subacute (2-14 days):**
- Macrophage infiltration begins
- Necrotic tissue with foamy macrophages
- Capillary proliferation at edges
- Astrocytic reaction starting

**Chronic (weeks to months):**
- Cystic cavity with gliotic walls
- Hemosiderin-laden macrophages
- Surrounding gliosis

**Red Neurons:**
- Eosinophilic (pink) cytoplasm
- Pyknotic (shrunken, dark) nuclei
- Represent irreversible ischemic injury
      `,
      keyPoints: [
        'Red neurons appear within hours',
        'Neutrophils early, then macrophages',
        'Chronic infarcts become cystic',
        'Staged progression is predictable',
      ],
    },
    {
      id: 'hemorrhage',
      title: 'Intracerebral Hemorrhage',
      content: `
Hemorrhage causes mass effect and surrounding tissue damage.

**Hypertensive Hemorrhage:**
- Common locations: basal ganglia, thalamus, pons, cerebellum
- Related to hypertensive arteriopathy
- Charcot-Bouchard aneurysms (microaneurysms)

**Histologic Features:**
- Fresh hemorrhage: RBCs in parenchyma
- Macrophage response within days
- Hemosiderin pigment (golden-brown)
- Ring of gliosis around cavity

**Hemosiderin:**
- Iron-containing pigment from RBC breakdown
- Appears golden-brown on H&E
- Prussian blue (iron) stain positive
- Macrophages = hemosiderin-laden (siderophages)

**Dating Hemorrhage:**
- Fresh: Intact RBCs
- Days: Hemosiderin appearing
- Weeks-months: Hemosiderin rim, organizing
- Old: Slit-like cavity with hemosiderin
      `,
      keyPoints: [
        'Basal ganglia common in hypertensive hemorrhage',
        'Hemosiderin indicates old hemorrhage',
        'Prussian blue stains iron',
        'Can estimate age of hemorrhage',
      ],
    },
    {
      id: 'caa',
      title: 'Cerebral Amyloid Angiopathy (CAA)',
      content: `
CAA is amyloid deposition in cerebral vessel walls.

**Clinical:**
- Older adults (>55 years)
- Lobar hemorrhages (not deep structures)
- Recurrent hemorrhages
- Associated with Alzheimer disease

**Histologic Features:**
- Amyloid in vessel walls (media and adventitia)
- Cortical and leptomeningeal vessels
- Congo red positive with apple-green birefringence
- Double-barrel vessels (splitting of wall)

**Complications:**
- Lobar hemorrhage
- Microhemorrhages
- Vasculopathy with inflammation
- White matter changes

**Grading:**
- Mild: Occasional vessels
- Moderate: Many vessels, some with full-thickness
- Severe: Widespread, double-barrel, microaneurysms
      `,
      keyPoints: [
        'Amyloid in cortical vessel walls',
        'Congo red with birefringence confirms',
        'Causes lobar hemorrhages',
        'Associated with Alzheimer disease',
      ],
    },
    {
      id: 'vasculitis',
      title: 'CNS Vasculitis',
      content: `
CNS vasculitis involves inflammatory destruction of vessel walls.

**Primary Angiitis of CNS (PACNS):**
- Isolated to CNS
- Granulomatous inflammation in vessel walls
- Variable vessel size involvement
- Diagnosis of exclusion

**Secondary Vasculitis:**
- Systemic vasculitis with CNS involvement
- Polyarteritis nodosa, GPA, etc.
- Look for systemic manifestations

**Histologic Features:**
- Inflammation in and through vessel wall
- Fibrinoid necrosis
- Disruption of elastic lamina
- Thrombus formation
- Infarcts in vascular territories

**Infection-Related:**
- Varicella zoster (post-herpetic)
- Syphilis
- Fungal (Aspergillus, Mucor)
- May have organisms in vessel wall
      `,
      keyPoints: [
        'Transmural inflammation in true vasculitis',
        'Fibrinoid necrosis of vessel wall',
        'PACNS is diagnosis of exclusion',
        'Rule out infectious causes',
      ],
    },
    {
      id: 'vascular-malformations',
      title: 'Vascular Malformations',
      content: `
CNS vascular malformations range from benign to high-risk.

**Cavernous Malformation (Cavernoma):**
- Dilated thin-walled vascular channels
- NO intervening brain tissue
- Hemosiderin deposits
- No arterial feeding vessels
- Can be familial (CCM genes)

**Arteriovenous Malformation (AVM):**
- Abnormal arteries and veins
- High-flow lesion
- Brain tissue between vessels
- Gliosis in surrounding tissue
- Rupture risk

**Developmental Venous Anomaly (DVA):**
- Anomalous venous drainage
- "Caput medusae" appearance
- Low risk, often incidental

**Capillary Telangiectasia:**
- Dilated capillaries with normal brain between
- Usually incidental
- Pons common location
      `,
      keyPoints: [
        'Cavernoma: No brain tissue between channels',
        'AVM: High flow, mixed vessels, brain between',
        'DVA: Anomalous veins, low risk',
        'Telangiectasia: Dilated capillaries, incidental',
      ],
    },
  ],
  quiz: [
    {
      question: 'What are "red neurons"?',
      options: ['Neurons with viral inclusions', 'Ischemic neurons with eosinophilic cytoplasm', 'Neurons containing hemosiderin', 'Inflamed neurons'],
      correctIndex: 1,
      explanation: 'Red neurons have eosinophilic (pink) cytoplasm and pyknotic nuclei, indicating irreversible ischemic injury.',
    },
    {
      question: 'What stain confirms cerebral amyloid angiopathy?',
      options: ['PAS', 'Congo red', 'GMS', 'Luxol fast blue'],
      correctIndex: 1,
      explanation: 'Congo red staining with apple-green birefringence under polarized light confirms amyloid deposition.',
    },
    {
      question: 'What is the typical location of hypertensive hemorrhage?',
      options: ['Lobar (cortex)', 'Basal ganglia', 'Subarachnoid space', 'Subdural space'],
      correctIndex: 1,
      explanation: 'Hypertensive hemorrhages typically occur in basal ganglia, thalamus, pons, or cerebellum.',
    },
    {
      question: 'What distinguishes cavernoma from AVM?',
      options: ['Size', 'Location', 'Presence of brain tissue between vessels', 'Age of patient'],
      correctIndex: 2,
      explanation: 'Cavernoma has no brain tissue between vascular channels, while AVM has brain tissue between abnormal vessels.',
    },
  ],
}
