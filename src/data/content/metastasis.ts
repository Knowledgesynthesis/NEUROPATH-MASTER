export const metastasisContent = {
  id: 'metastasis',
  title: 'Metastatic Tumors',
  sections: [
    {
      id: 'overview',
      title: 'Overview of CNS Metastases',
      content: `
Metastases are the most common brain tumors in adults.

**Epidemiology:**
- More common than primary brain tumors
- 20-40% of cancer patients develop brain metastases
- Often multiple lesions
- Gray-white junction predilection

**Most Common Primary Sites:**
1. Lung (especially small cell and adenocarcinoma)
2. Breast
3. Melanoma
4. Renal cell carcinoma
5. Colorectal

**Patterns of Spread:**
- Hematogenous (most common)
- Direct extension
- Leptomeningeal (carcinomatous meningitis)

**Clinical Presentation:**
- Headache, seizures
- Focal neurologic deficits
- Mental status changes
- Often known primary malignancy
      `,
      keyPoints: [
        'Most common brain tumors in adults',
        'Lung, breast, melanoma most common primaries',
        'Often multiple lesions at gray-white junction',
        'Hematogenous spread predominates',
      ],
    },
    {
      id: 'histology',
      title: 'Histologic Features',
      content: `
Metastases usually retain features of the primary tumor.

**General Features:**
- Well-demarcated (pushing borders)
- Surrounding edema and gliosis
- May have necrosis
- Distinct from brain parenchyma

**Carcinoma (Epithelial Tumors):**
- Cohesive nests or glands
- Keratin positive (variable patterns)
- TTF-1 (lung), GATA3 (breast), PAX8 (renal)
- Sharp tumor-brain interface

**Melanoma:**
- Can be amelanotic (no visible pigment)
- Cytologic atypia
- Prominent nucleoli
- S100, SOX10, HMB45, Melan-A positive

**Small Cell Carcinoma:**
- Small blue cells, high N:C ratio
- Nuclear molding
- Crush artifact
- TTF-1 and synaptophysin positive

**Comparison to Primary Tumors:**
- Metastases: Sharp borders, cohesive growth
- Gliomas: Infiltrative, single-cell invasion
- Metastases: Distinct cytokeratin pattern
      `,
      keyPoints: [
        'Retain features of primary tumor',
        'Sharp demarcation from brain',
        'IHC helps identify primary site',
        'Melanoma can be amelanotic',
      ],
    },
    {
      id: 'site-specific',
      title: 'Site-Specific Features',
      content: `
**Lung Adenocarcinoma:**
- TTF-1 positive (nuclear)
- Napsin A positive
- CK7+, CK20-
- Glandular architecture

**Breast Carcinoma:**
- GATA3 positive
- ER/PR may be positive
- HER2 status important
- Can be lobular or ductal pattern

**Melanoma:**
- May lack pigment (amelanotic)
- S100, SOX10 (most sensitive)
- HMB45, Melan-A, MITF
- Epithelioid, spindle, or nested

**Renal Cell Carcinoma (Clear Cell):**
- Clear cytoplasm (glycogen/lipid)
- PAX8 positive
- CD10 positive
- Vascular pattern, hemorrhage

**Colorectal Carcinoma:**
- CDX2 positive
- CK20+, CK7- (typical)
- May show glandular differentiation
      `,
      keyPoints: [
        'TTF-1 for lung, GATA3 for breast',
        'PAX8 for renal cell carcinoma',
        'CDX2 for colorectal',
        'Melanoma markers: S100, SOX10, HMB45, Melan-A',
      ],
    },
    {
      id: 'differential',
      title: 'Differential Diagnosis',
      content: `
**Metastasis vs Primary Glioma:**
- Metastasis: Sharp borders, cohesive, keratin+
- Glioma: Infiltrative, GFAP+, OLIG2+
- Check for secondary structures of Scherer (glioma)

**Metastasis vs Meningioma:**
- Location: Meningioma is extra-axial, dural-based
- Meningioma: EMA+, SSTR2A+
- Carcinoma: Keratins+, site-specific markers

**Metastasis vs Lymphoma:**
- Lymphoma: CD20+, angiocentric
- Carcinoma: Cohesive nests, keratin+
- Lymphoma cells non-cohesive

**Melanoma vs Other Tumors:**
- Melanoma can mimic many tumors
- Always consider in unknown primary
- S100 and SOX10 most sensitive
- Can be spindled or epithelioid

**Small Sample Pitfalls:**
- Limited tissue may miss diagnostic features
- Need adequate panel
- Clinical history essential
      `,
      keyPoints: [
        'Sharp borders favor metastasis over glioma',
        'Location helps distinguish from meningioma',
        'Always consider melanoma in unknown primary',
        'IHC panel guided by morphology',
      ],
    },
    {
      id: 'leptomeningeal',
      title: 'Leptomeningeal Carcinomatosis',
      content: `
Spread of carcinoma cells to the leptomeninges.

**Clinical:**
- Multiple cranial neuropathies
- Hydrocephalus
- Radicular symptoms
- Poor prognosis

**Common Primaries:**
- Breast carcinoma
- Lung carcinoma
- Melanoma
- Leukemia/lymphoma

**Diagnosis:**
- CSF cytology (may require multiple samples)
- MRI with enhancement of meninges
- CSF tumor markers

**Histologic Features:**
- Tumor cells in subarachnoid space
- Coating of brain and spinal cord
- May have minimal tissue reaction
- Can extend along Virchow-Robin spaces
      `,
      keyPoints: [
        'Tumor spread to subarachnoid space',
        'CSF cytology for diagnosis',
        'Multiple samples may be needed',
        'Breast and lung most common primaries',
      ],
    },
  ],
  quiz: [
    {
      question: 'What is the most common origin for brain metastases?',
      options: ['Breast', 'Lung', 'Melanoma', 'Colon'],
      correctIndex: 1,
      explanation: 'Lung cancer is the most common primary site for brain metastases.',
    },
    {
      question: 'What is the typical location for brain metastases?',
      options: ['Ventricles', 'Deep white matter', 'Gray-white junction', 'Brainstem'],
      correctIndex: 2,
      explanation: 'Metastases typically occur at the gray-white junction due to vessel caliber changes.',
    },
    {
      question: 'What marker is most sensitive for melanoma?',
      options: ['HMB45', 'S100/SOX10', 'Melan-A', 'MITF'],
      correctIndex: 1,
      explanation: 'S100 and SOX10 are the most sensitive markers for melanoma, though less specific than HMB45 or Melan-A.',
    },
    {
      question: 'What IHC marker helps identify lung adenocarcinoma metastasis?',
      options: ['GATA3', 'TTF-1', 'CDX2', 'PAX8'],
      correctIndex: 1,
      explanation: 'TTF-1 (thyroid transcription factor 1) is positive in most lung adenocarcinomas.',
    },
  ],
}
