export const pituitaryContent = {
  id: 'pituitary-region',
  title: 'Pituitary Region Tumors',
  sections: [
    {
      id: 'overview',
      title: 'Overview',
      content: `
The pituitary region contains several distinct tumor types.

**Anatomic Considerations:**
- Sella turcica (bony housing)
- Pituitary gland (anterior and posterior)
- Pituitary stalk
- Suprasellar cistern
- Rathke cleft (embryologic remnant)

**Major Tumor Types:**
1. Pituitary adenoma (PitNET)
2. Craniopharyngioma
3. Rathke cleft cyst
4. Meningioma
5. Germ cell tumors
6. Others (metastases, granulomatous disease)

**Clinical Presentations:**
- Hormonal dysfunction
- Visual field defects (chiasmal compression)
- Headache
- Hypopituitarism
      `,
      keyPoints: [
        'Several distinct tumor types in sellar region',
        'Hormonal and visual symptoms common',
        'Embryologic origins influence pathology',
        'Location key to differential diagnosis',
      ],
    },
    {
      id: 'pituitary-adenoma',
      title: 'Pituitary Neuroendocrine Tumor (PitNET)',
      content: `
Previously called pituitary adenoma, now termed PitNET in WHO 2022.

**Clinical Classification:**
- **Functioning**: Hormone-secreting (clinical syndrome)
- **Non-functioning**: No clinical hormone excess

**Hormone Types:**
- Prolactinoma (PRL): Most common
- Growth hormone (GH): Acromegaly/gigantism
- ACTH: Cushing disease
- TSH, FSH, LH: Less common
- Null cell: No hormone production

**Histologic Features:**
- Uniform cells in sheets/cords
- Round nuclei, stippled "salt and pepper" chromatin
- Abundant cytoplasm (varies with type)
- Lacks normal acinar pattern
- Reticulin stain shows disrupted pattern

**Immunohistochemistry:**
- Hormone stains (PRL, GH, ACTH, etc.)
- Pit-1, SF-1, T-pit (transcription factors)
- Ki-67 for proliferation
- Synaptophysin/chromogranin positive

**High-Risk Features:**
- Ki-67 >3%
- Extensive p53 positivity
- Invasion of cavernous sinus
      `,
      keyPoints: [
        'Now termed PitNET (pituitary neuroendocrine tumor)',
        'Classified by hormone production and transcription factors',
        'Disrupted reticulin pattern vs normal gland',
        'Ki-67 and invasion affect prognosis',
      ],
    },
    {
      id: 'craniopharyngioma',
      title: 'Craniopharyngioma',
      content: `
Craniopharyngioma is a benign but locally aggressive tumor from Rathke pouch remnants.

**Two Types:**
1. **Adamantinomatous** (children and older adults)
2. **Papillary** (adults only)

**Adamantinomatous Craniopharyngioma:**
- Bimodal age (5-15 years and 50-75 years)
- Cystic with "machinery oil" fluid
- Calcifications very common

**Histologic Features (Adamantinomatous):**
- Palisading basal epithelium
- Stellate reticulum (loose epithelial network)
- Wet keratin nodules
- Calcifications
- Cholesterol clefts
- Foreign body giant cell reaction

**Papillary Craniopharyngioma:**
- Adults (40-60 years)
- Less cystic, solid component
- Well-differentiated squamous epithelium
- Fibrovascular cores
- NO wet keratin or calcification

**Molecular:**
- Adamantinomatous: CTNNB1 (beta-catenin) mutation
- Papillary: BRAF V600E mutation

**Beta-catenin IHC:**
- Nuclear positivity in adamantinomatous type
- Membrane pattern in papillary type
      `,
      keyPoints: [
        'Two distinct types: adamantinomatous and papillary',
        'Adamantinomatous has wet keratin and calcifications',
        'Papillary has BRAF V600E mutation',
        'Nuclear beta-catenin in adamantinomatous',
      ],
    },
    {
      id: 'rathke-cleft-cyst',
      title: 'Rathke Cleft Cyst',
      content: `
Rathke cleft cyst is a benign cystic lesion from Rathke pouch remnants.

**Clinical:**
- Often incidental finding
- Can cause headache, visual symptoms
- May produce hypopituitarism
- Intrasellar or suprasellar

**Histologic Features:**
- Simple cuboidal or columnar epithelium
- Ciliated cells common
- Goblet cells (mucin-producing)
- May have squamous metaplasia
- Cyst contents: mucoid/gelatinous

**Distinguishing from Craniopharyngioma:**
- Rathke cleft cyst: Simple epithelium, no solid component
- Craniopharyngioma: Complex architecture, wet keratin

**Complications:**
- Rupture can cause xanthogranulomatous reaction
- Recurrence possible after drainage
      `,
      keyPoints: [
        'Simple ciliated cuboidal/columnar epithelium',
        'Contains goblet cells',
        'No solid tumor component',
        'Distinct from craniopharyngioma',
      ],
    },
  ],
  quiz: [
    {
      question: 'What molecular alteration is found in adamantinomatous craniopharyngioma?',
      options: ['BRAF V600E', 'IDH1 mutation', 'CTNNB1 (beta-catenin) mutation', '1p/19q codeletion'],
      correctIndex: 2,
      explanation: 'Adamantinomatous craniopharyngioma harbors CTNNB1 mutations leading to nuclear beta-catenin accumulation.',
    },
    {
      question: 'What stain helps distinguish normal pituitary from adenoma?',
      options: ['GFAP', 'Reticulin', 'Synaptophysin', 'EMA'],
      correctIndex: 1,
      explanation: 'Reticulin stain shows disrupted acinar pattern in adenoma versus preserved pattern in normal pituitary.',
    },
    {
      question: 'What is the characteristic finding in adamantinomatous craniopharyngioma?',
      options: ['Psammoma bodies', 'Wet keratin', 'Rosenthal fibers', 'Homer-Wright rosettes'],
      correctIndex: 1,
      explanation: 'Wet keratin nodules are characteristic of adamantinomatous craniopharyngioma.',
    },
    {
      question: 'What type of epithelium lines Rathke cleft cyst?',
      options: ['Squamous epithelium', 'Ciliated columnar epithelium', 'Transitional epithelium', 'Pseudostratified epithelium'],
      correctIndex: 1,
      explanation: 'Rathke cleft cyst is lined by simple ciliated columnar or cuboidal epithelium with goblet cells.',
    },
  ],
}
