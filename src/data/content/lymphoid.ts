export const lymphoidContent = {
  id: 'lymphoid',
  title: 'CNS Lymphomas & Hematolymphoid Lesions',
  sections: [
    {
      id: 'pcnsl',
      title: 'Primary CNS Lymphoma (PCNSL)',
      content: `
Primary CNS lymphoma is a lymphoma confined to the CNS without systemic involvement.

**Clinical:**
- Older adults (60-70 years)
- Immunocompromised patients (younger age)
- Deep gray matter, periventricular
- Often multifocal
- Typically enhances on imaging

**Histologic Features:**
- **Diffuse large B-cell lymphoma** (DLBCL) in >95%
- Sheets of atypical lymphoid cells
- Angiocentric growth (perivascular cuffing)
- High mitotic rate
- Apoptosis and necrosis

**Key Patterns:**
- Perivascular distribution
- May have "ghost" vessels (tumor around vessels)
- Reactive T-cells and macrophages mixed in
- Can be steroid-responsive (vanishing tumor)

**Immunohistochemistry:**
- CD20: Positive (B-cell marker)
- CD79a: Positive
- PAX5: Positive
- MUM1/IRF4: Usually positive
- BCL6, BCL2: Variable
- Ki-67: High (often >70%)

**Differential:**
- High-grade glioma
- Demyelinating disease
- Metastatic carcinoma
      `,
      keyPoints: [
        'DLBCL in >95% of cases',
        'Angiocentric growth pattern',
        'CD20 positive',
        'Can respond to steroids (vanishing tumor)',
      ],
    },
    {
      id: 'immunocompromised',
      title: 'Lymphoma in Immunocompromised',
      content: `
CNS lymphoma in immunocompromised patients has distinct features.

**HIV-Associated PCNSL:**
- EBV-driven in most cases
- Multiple lesions common
- Ring-enhancing (can mimic toxoplasmosis)
- Often high-grade

**Post-Transplant Lymphoproliferative Disorder (PTLD):**
- EBV-associated
- Can involve CNS
- Spectrum from hyperplasia to frank lymphoma
- May respond to immunosuppression reduction

**Diagnostic Approach:**
- EBER in-situ hybridization for EBV
- CSF cytology and flow cytometry
- PCR for EBV and JC virus (rule out PML)

**EBV-Positive Features:**
- EBER ISH positive
- LMP1 often positive
- May have plasmacytic differentiation
      `,
      keyPoints: [
        'EBV-driven in immunocompromised patients',
        'Ring-enhancing lesions can mimic infections',
        'EBER in-situ hybridization essential',
        'May respond to reducing immunosuppression',
      ],
    },
    {
      id: 'lymphomatoid',
      title: 'Lymphomatoid Granulomatosis',
      content: `
An EBV-driven angiocentric lymphoproliferative disorder.

**Clinical:**
- Lung primarily, CNS involvement secondary
- Angiocentric and angiodestructive
- Male predominance
- Immunocompromised patients

**Histologic Features:**
- Polymorphous infiltrate (lymphocytes, plasma cells, histiocytes)
- Angiocentric and angiodestructive growth
- EBV-positive atypical B-cells
- Necrosis from vascular destruction

**Grading (by EBV+ large cells):**
- Grade 1: Rare EBV+ cells
- Grade 2: Occasional EBV+ cells
- Grade 3: Numerous EBV+ cells (approaches DLBCL)

**CNS Involvement:**
- Parenchymal lesions
- Leptomeningeal involvement
- Can mimic vasculitis
      `,
      keyPoints: [
        'EBV-driven angiocentric disorder',
        'Primarily pulmonary with CNS involvement',
        'Angiodestructive pattern',
        'Graded by EBV-positive cell density',
      ],
    },
    {
      id: 'histiocytic',
      title: 'Histiocytic Lesions',
      content: `
Histiocytic and dendritic cell neoplasms can involve the CNS.

**Langerhans Cell Histiocytosis (LCH):**
- Langerhans cells with grooved nuclei
- Eosinophils and mixed inflammation
- CD1a and langerin (CD207) positive
- S100 positive
- BRAF V600E mutation common (60%)

**Erdheim-Chester Disease:**
- Non-Langerhans histiocytosis
- Foamy histiocytes
- CD68+, CD1a-, S100-
- BRAF V600E or other MAPK mutations
- Orbital and bone involvement

**Rosai-Dorfman Disease:**
- Large histiocytes with emperipolesis
- S100 positive, CD1a negative
- Dural involvement (can mimic meningioma)
- Lymphadenopathy common

**Hemophagocytic Lymphohistiocytosis (HLH):**
- Histiocytes engulfing blood cells
- CD68 positive
- Can have CNS involvement
- Often secondary to infection or malignancy
      `,
      keyPoints: [
        'LCH: CD1a+, langerin+, often BRAF-mutant',
        'Rosai-Dorfman: Emperipolesis, S100+',
        'Erdheim-Chester: Foamy histiocytes, CD68+',
        'Histiocytic disorders can mimic meningioma',
      ],
    },
  ],
  quiz: [
    {
      question: 'What is the most common type of primary CNS lymphoma?',
      options: ['T-cell lymphoma', 'Hodgkin lymphoma', 'Diffuse large B-cell lymphoma', 'Follicular lymphoma'],
      correctIndex: 2,
      explanation: 'Diffuse large B-cell lymphoma (DLBCL) accounts for >95% of primary CNS lymphomas.',
    },
    {
      question: 'What is the key growth pattern in PCNSL?',
      options: ['Nodular', 'Angiocentric', 'Follicular', 'Sinusoidal'],
      correctIndex: 1,
      explanation: 'PCNSL shows characteristic angiocentric (perivascular) growth pattern.',
    },
    {
      question: 'What marker identifies Langerhans cell histiocytosis?',
      options: ['CD20', 'CD1a', 'CD68 only', 'EMA'],
      correctIndex: 1,
      explanation: 'CD1a and langerin (CD207) are specific markers for Langerhans cells.',
    },
    {
      question: 'What feature characterizes Rosai-Dorfman disease?',
      options: ['Verocay bodies', 'Emperipolesis', 'Psammoma bodies', 'Rosenthal fibers'],
      correctIndex: 1,
      explanation: 'Emperipolesis (intact lymphocytes within histiocyte cytoplasm) is characteristic of Rosai-Dorfman disease.',
    },
  ],
}
