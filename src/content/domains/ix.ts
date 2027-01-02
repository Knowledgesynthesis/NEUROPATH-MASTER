import type { CaseFile, CaseStep, Domain, Fact, Flashcard, Question, Source, Topic } from '../types';

// Infection as the slide shows it: pus and granulomas, viruses, fungi and parasites, prions.
const S = (id: string, label: string, year: number, url: string, note?: string): Source => ({ id: `ix-${id}`, label, year, url, ...(note ? { note } : {}) });
const F = (title: string, body: string, src: string[], extra: Pick<Fact, 'varies' | 'updated'> = {}): Fact => ({ title, body, src: src.map((s) => `ix-${s}`), ...extra });
const Q = (topic: string, n: number, stem: string, choices: string[], answer: number, why: string, src: string[]): Question => ({ id: `${topic}-${n}`, topic, stem, choices, answer, why, src: src.map((s) => `ix-${s}`) });
const C = (topic: string, cards: [string, string][]): Flashcard[] => cards.map(([front, back], i) => ({ id: `fc-${topic}-${i + 1}`, topic, front, back }));
type D = [string, string, ('high' | 'low')?];
/** A case step. The first letter of a choice marks it: "+" correct, "-" not. */
const step = (prompt: string, rows: D[], choices: [string, string][]): CaseStep => ({
  prompt, ...(rows.length ? { data: rows.map(([label, value, flag]) => ({ label, value, ...(flag ? { flag } : {}) })) } : {}),
  choices: choices.map(([t, feedback]) => ({ text: t.slice(1), feedback, ...(t[0] === '+' ? { correct: true } : {}) })),
});
const K = (topic: string, n: number, title: string, setting: string, steps: CaseStep[], takeaway: string, src: string[]): CaseFile => ({ id: `case-${topic}-${n}`, topic, title, setting, steps, takeaway, src: src.map((s) => `ix-${s}`) });
const A = 'abstract only', RV = 'review';

const sources: Source[] = [
  S('britt', 'Britt RH and others. Neuropathological and computerized tomographic findings in experimental brain abscess. J Neurosurg 1981', 1981, 'https://doi.org/10.3171/jns.1981.55.4.0590', A),
  S('enz83', 'Britt RH, Enzmann DR. Clinical stages of human brain abscesses on serial CT scans after contrast infusion. J Neurosurg 1983', 1983, 'https://doi.org/10.3171/jns.1983.59.6.0972', A),
  S('staph', 'Enzmann DR and others. Experimental Staphylococcus aureus brain abscess. AJNR 1986', 1986, 'https://www.ajnr.org/content/7/3/395.full.pdf'),
  S('pneu', 'Engelen-Lee JY and others. Pneumococcal meningitis: clinical-pathological correlations (MeninGene-Path). Acta Neuropathol Commun 2016', 2016, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4802600'),
  S('absc', 'Corbisiero MF and others. Brain abscesses in the tropics. Curr Trop Med Rep 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11212790', RV),
  S('cdcmen', 'CDC. About bacterial meningitis', 2026, 'https://cdc.gov/meningitis/about/bacterial-meningitis.html'),
  S('empy', 'Gilchrist JJ and others. Intracranial empyema in children: a single-center retrospective case series. Pediatr Infect Dis J 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10569674'),
  S('rich', 'Donald PR and others. Tuberculous meningitis and miliary tuberculosis: the Rich focus revisited. J Infect 2005', 2005, 'https://scholar.sun.ac.za/handle/10019.1/14027', A),
  S('tbm', 'Aulakh R, Chopra S. Pediatric tubercular meningitis: a review. J Pediatr Neurosci 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6413593', RV),
  S('tbma', 'Jaimovich SG and others. Cavernous sinus tuberculoma mimicking a neoplasm: case report and literature review. Surg Neurol Int 2013', 2013, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3872644'),
  S('tbneg', 'Robinson CA. A 39-year-old man with new onset seizures (tuberculoma). Brain Pathol 2007', 2007, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8095640', 'one patient'),
  S('gumma', 'Barthel L and others. Syphilitic gummata in the central nervous system: a narrative review and case report. Microorganisms 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8145658'),
  S('tabes', 'A clinical study of new cases of parenchymal neurosyphilis: has tabes dorsalis disappeared or been missed? J Neuropsychiatry Clin Neurosci', 2015, 'https://psychiatryonline.org/doi/10.1176/appi.neuropsych.13100303'),
  S('whip', 'Balasa M and others. Clinical and neuropathological variability in clinically isolated central nervous system Whipple disease. Brain Pathol 2014', 2014, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8028871'),
  S('list', 'Oevermann A and others. Neuropathogenesis of naturally occurring encephalitis caused by Listeria monocytogenes in ruminants. Brain Pathol 2010', 2010, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8094665', 'animal series; compares with human autopsies'),
  S('lake', 'Lakeman FD, Whitley RJ. Diagnosis of herpes simplex encephalitis: application of PCR to cerebrospinal fluid from brain-biopsied patients. J Infect Dis 1995', 1995, 'https://doi.org/10.1093/infdis/171.4.857', A),
  S('esiri', 'Esiri MM. Herpes simplex encephalitis: an immunohistological study of the distribution of viral antigen within the brain. J Neurol Sci 1982', 1982, 'https://www.qxmd.com/r/6284882', A),
  S('pohsv', 'PathologyOutlines. Herpes simplex encephalitis', 2026, 'https://pathologyoutlines.com/topic/cnshsvencephalitis.html', 'online textbook'),
  S('hsvneg', 'Mendez AA and others. A fatal case of herpes simplex encephalitis with two false-negative polymerase chain reactions. Case Rep Neurol 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6167650'),
  S('pml', 'Berger JR and others. PML diagnostic criteria: consensus statement from the AAN Neuroinfectious Disease Section. Neurology 2013', 2013, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3662270'),
  S('natal', 'Natalizumab. US prescribing information, table 1 (FDA, 2023)', 2023, 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2023/125104Orig1s980lbl.pdf'),
  S('iris', 'Chiang CH and others. A 67 year-old man with multiple sclerosis and new cerebellar lesions. Brain Pathol 2015', 2015, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8028900', 'one patient'),
  S('hiv', 'Lucas S. Historical and current issues in HIV encephalitis, and the role of neuropathology in HIV disease. J Neurol 2023', 2023, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9971134', RV),
  S('cmv', 'Arribas JR and others. Cytomegalovirus encephalitis. Ann Intern Med 1996', 1996, 'https://doi.org/10.7326/0003-4819-125-7-199610010-00008', A),
  S('rab', 'Rabies in human brains: histology against antigen staining, 20 patients. Neuropathology 2000', 2000, 'https://doi.org/10.1046/j.1440-1789.2000.00332.x', A),
  S('rabcdc', 'CDC. Laboratory methods for rabies testing', 2026, 'https://cdc.gov/rabies/php/laboratories/diagnostic.html'),
  S('rabdog', 'Beck S and others. Pathobiological investigation of naturally infected canine rabies cases from Sri Lanka. BMC Vet Res 2017', 2017, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5389160', 'dogs'),
  S('ssperisk', 'Wendorf KA and others. Subacute sclerosing panencephalitis: the devastating measles complication that might be more common than previously estimated. Clin Infect Dis 2017', 2017, 'https://doi.org/10.1093/cid/cix302', A),
  S('sspe', 'Reis GF and others. A 29-year-old pregnant woman with subacute sclerosing panencephalitis. Clin Neuropathol 2015', 2015, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4627486', 'one patient'),
  S('wnv', 'Spinal cord neuropathology in human West Nile virus infection. Arch Pathol Lab Med 2004', 2004, 'https://doi.org/10.5858/2004-128-533-SCNIHW', A),
  S('ev71', 'Neuropathology of enterovirus 71 encephalomyelitis in 7 autopsies. J Neuropathol Exp Neurol 2008', 2008, 'https://doi.org/10.1097/nen.0b013e318163a990', A),
  S('mngs', 'Benoit P and others. Seven-year performance of a clinical metagenomic next-generation sequencing test for diagnosis of central nervous system infections. Nat Med 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11645279'),
  S('auto', 'Bauer J and others. Epileptic encephalitis: the role of the innate and adaptive immune system. Brain Pathol 2012', 2012, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8029258', RV),
  S('hsvai', 'Armangue T and others. Frequency, symptoms, risk factors, and outcomes of autoimmune encephalitis after herpes simplex encephalitis. Lancet Neurol 2018', 2018, 'https://diposit.ub.edu/handle/2445/147245', 'repository abstract'),
  S('vzv', 'Gilden D and others. Varicella zoster virus vasculopathies: diverse clinical manifestations, laboratory features, pathogenesis, and treatment. Lancet Neurol 2009', 2009, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2814602', RV),
  S('zika', 'Chimelli L and others. The spectrum of neuropathological changes associated with congenital Zika virus infection. Acta Neuropathol 2017', 2017, 'https://link.springer.com/doi/10.1007/s00401-017-1699-5', A),
  S('fungi', 'Guarner J, Brandt ME. Histopathologic diagnosis of fungal infections in the 21st century. Clin Microbiol Rev 2011', 2011, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3122495', RV),
  S('hypha', 'Table of hyphal width and branching in tissue (PMC7152079)', 2017, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7152079/table/t0020', 'table read'),
  S('pomuc', 'PathologyOutlines. Mucormycosis', 2026, 'https://www.pathologyoutlines.com/topic/microbiologyzygomycetes.html', 'online textbook'),
  S('cnsfun', 'Goralska K and others. Neuroinfections caused by fungi. Infection 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6096918', RV),
  S('toxcdc', 'CDC DPDx. Toxoplasmosis', 2026, 'https://www.cdc.gov/dpdx/toxoplasmosis/index.html'),
  S('toxcap', 'College of American Pathologists. Case library 2020 NPA-06: cerebral toxoplasmosis', 2020, 'https://cap.org/member-resources/pathology-case-library/case-library-listing/2020-npa-06'),
  S('ebv', 'Hussain FS, Hussain NS. Thallium-201 SPECT and spinal fluid EBV PCR in the diagnosis of AIDS-related primary CNS lymphoma. Cureus 2016', 2016, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4905705', 'quotes the pooled accuracy from earlier studies'),
  S('ncc', 'Coyle CM, Tanowitz HB. Diagnosis and treatment of neurocysticercosis. Interdiscip Perspect Infect Dis 2009', 2009, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2734940', RV),
  S('fla', 'CDC DPDx. Free living amebic infections', 2026, 'https://www.cdc.gov/dpdx/freelivingamebic/index.html'),
  S('amoeb', 'Gompf SG, Garcia C. Lethal encounters: the evolving spectrum of amoebic meningoencephalitis. IDCases 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6430007', RV),
  S('bala', 'Edminster SY and others. The role of plasma metagenomic sequencing in identification of Balamuthia mandrillaris encephalitis. Acta Neuropathol Commun 2025', 2025, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11908043'),
  S('mal', 'Taylor TE and others. Differentiating the pathologies of cerebral malaria by postmortem parasite counts. Nat Med 2004', 2004, 'https://doi.org/10.1038/nm986', A),
  S('hyd', 'Arega G and others. Temporoparietal brain hydatid cyst in an eight-year-old child. Pediatric Health Med Ther 2022', 2022, 'https://dovepress.com/temporoparietal-brain-hydatid-cyst-in-an-eight-year-old-child-a-rare-c-peer-reviewed-fulltext-article-PHMT', 'one patient'),
  S('cjdrev', 'Ritchie DL, Smith C. Pathological spectrum of sporadic Creutzfeldt-Jakob disease. Pathology 2025', 2025, 'https://www.sciencedirect.com/science/article/pii/S0031302524002897', RV),
  S('parchi99', 'Parchi P and others. Classification of sporadic Creutzfeldt-Jakob disease based on molecular and phenotypic analysis of 300 subjects. Ann Neurol 1999', 1999, 'https://pubmed.ncbi.nlm.nih.gov/10443888/', A),
  S('types', 'Rodriguez-Porcel F and others. Movement disorders in prionopathies: a systematic review, table 6. Tremor Other Hyperkinet Mov 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6925394/table/t0006', 'table read'),
  S('histo', 'Parchi P and others. Consensus classification of human prion disease histotypes. Acta Neuropathol 2012', 2012, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3725314/table/T1', 'table and abstract read'),
  S('baia', 'Baiardi S and others. Recent advances in the histo-molecular pathology of human prion disease. Brain Pathol 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8028685', RV),
  S('quic', 'Franceschini A and others. High diagnostic value of second generation CSF RT-QuIC across the wide spectrum of CJD prions. Sci Rep 2017', 2017, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5587608'),
  S('cdccjd', 'CDC. Diagnostic criteria for Creutzfeldt-Jakob disease', 2026, 'https://www.cdc.gov/creutzfeldt-jakob/hcp/clinical-overview/diagnosis.html'),
  S('cdcv', 'CDC. Clinical overview of variant Creutzfeldt-Jakob disease', 2026, 'https://www.cdc.gov/variant-creutzfeldt-jakob/hcp/clinical-overview/index.html'),
  S('cdcic', 'CDC. Infection control for CJD (updated January 21, 2026)', 2026, 'https://www.cdc.gov/creutzfeldt-jakob/hcp/infection-control/index.html'),
  S('plaq', 'Ironside JW and others. Neuropathology of variant Creutzfeldt-Jakob disease. Acta Neurobiol Exp 2002', 2002, 'https://ane.pl/index.php/ane/article/download/1436/1436', RV),
  S('budka', 'Budka H. Neuropathology of prion diseases. Br Med Bull 2003', 2003, 'https://scispace.com/pdf/neuropathology-of-prion-diseases-4g57tjsgct.pdf', RV),
];

/* ═════════ bacteria-pus ═════════ */
const bac: Topic = {
  id: 'bacteria-pus', name: 'Meningitis, abscess, tuberculosis', short: 'Bacteria', pillar: 'attack', hue: 46, icon: 'Bug',
  oneLiner: 'Read the cell in the meninges, read the age of the abscess wall, then prove the germ with a stain, a culture or its DNA.',
  bigIdeas: [
    'The cell names the group: neutrophils for pus-forming bacteria, lymphocytes for most viruses, granulomas for tuberculosis and fungi, plasma cells for syphilis.',
    'Bacterial meningitis kills through vessels. In 31 pneumococcal autopsies almost every brain had inflamed arteries and 19 had an infarct.',
    'An abscess has a clock: cerebritis, then a soft wall of reticulin, then a collagen capsule. Trichrome reads the time.',
    'A negative stain is not a negative diagnosis. Bacilli are seen in only about a third of tuberculoma samples.',
    'Pus or granulomas in a brain biopsy: send fresh tissue for culture and PCR before it all goes into formalin.',
  ],
  tools: ['abscess-clock', 'meninges-read', 'abscess-or-gbm'],
  facts: [
    F('Words to know', '- Meningitis: inflammation in the subarachnoid space, between arachnoid and pia.\n- Pus: neutrophils, dead tissue and fibrin.\n- Cerebritis: bacteria and neutrophils in brain tissue with no wall yet.\n- Abscess: a pocket of pus in the brain with a wall around it.\n- Empyema: pus in a space that already exists, subdural or extradural.\n- Ventriculitis: the same attack on the ventricle lining.\n- Granuloma: a tight ball of epithelioid histiocytes (pale, slipper-shaped nuclei), often with giant cells.\n- Caseation: dead tissue so crumbly that no cell outlines remain.', ['britt', 'pneu', 'tbma']),
    F('Which bacteria at which age', '- Newborn: group B streptococcus, E. coli, Streptococcus pneumoniae.\n- Baby and young child: S. pneumoniae, Haemophilus influenzae, group B streptococcus, Neisseria meningitidis.\n- Teen and young adult: S. pneumoniae, N. meningitidis.\n- Older adult: S. pneumoniae, group B streptococcus, H. influenzae, Listeria, N. meningitidis.\n\nThe Gram stain splits them by shape and color: pairs of purple cocci, pairs of pink cocci, pink rods, purple rods.', ['cdcmen']),
    F('Acute bacterial meningitis: gross and microscope', 'Gross: cloudy, yellow-green material over the brain and along vessels, in the sulci and at the base. The brain is swollen.\n\nMicroscope: neutrophils and fibrin between arachnoid and pia. They follow vessels into the cortex but the pia holds, so brain tissue itself is swollen more than invaded.\n\nTime changes the cell. Of pneumococcal patients who died within 7 days, neutrophils led in 11 of 14. Later, macrophages led in 10 of 13.', ['pneu']),
    F('Why it kills: vessels', '31 pneumococcal autopsies:\n- Inflamed medium and large meningeal arteries: 30\n- Bleeding: 24\n- Clots: 21\n- Infarct: 19\n- Ventriculitis: 19 of 28 sampled\n- Abscess: 6\n\nSo sample cortex, hippocampus, ventricle wall and basal arteries, not just the pus. See [[infarct]].', ['pneu']),
    F('The abscess clock', 'Experimental abscess (streptococcus type, histology by day):\n- Early cerebritis, days 1 to 3: neutrophils round vessels, swollen brain, no edge.\n- Late cerebritis, days 4 to 9: dead center, macrophages, first fibroblasts about day 5.\n- Early capsule, days 10 to 13: collagen begins.\n- Late capsule, day 14 on: dense collagen.\n\nThe same steps could be assigned on CT in all 14 human abscesses studied, six of them with tissue. The ring on a scan is there by day 3: leaky vessels make it, not a capsule.', ['britt', 'enz83']),
    F('The five zones of a mature wall', 'From inside out:\n- pus and dead tissue\n- macrophages, fibroblasts and other inflammatory cells\n- the collagen capsule\n- new vessels with cerebritis around them\n- reactive astrocytes and edema.\n\nReticulin shows the soft wall first. Trichrome turns blue once collagen is dense. GFAP stains only the outermost zone: the wall is made by fibroblasts, not astrocytes, one of the few times the brain makes a collagen scar.', ['britt']),
    F('Staphylococcus runs late, and the deep side is thin', 'With Staphylococcus aureus the same model shifts: early cerebritis to day 5, late cerebritis to day 11, early capsule to day 18, late capsule from day 19. On the ventricular side the capsule stayed thinner and unfinished. That is the side through which an abscess opens into the ventricle.', ['staph']),
    F('Abscess or glioblastoma', 'Both are ring lesions.\n- Diffusion MRI: dark, thick pus restricts water. Bright diffusion told abscess from other masses with sensitivity 94% and specificity 95%.\n- Abscess wall: collagen, macrophages, plasma cells, neat new vessels.\n- Glioblastoma wall: dark crowded atypical nuclei, mitoses, piled-up vessels, pseudopalisades ([[glioblastoma]]).\n- Trap: the gliosis outside an abscess looks like low-grade glioma. Ask the surgeon for the center.', ['absc', 'britt']),
    F('Subdural and extradural empyema', 'Pus spreads from a sinus, an ear or meningitis, and the brain under it may look normal. In 42 children (median age 10.5, peaks at 10 months and 11 years) it was subdural in 29 and extradural in 13. Nine had a clotted venous sinus, 5 an infarct, 5 an abscess. The Streptococcus anginosus group grew in 14 of 37 sampled.', ['empy']),
    F('Tuberculous meningitis and tuberculoma', 'A small caseating focus in cortex or meninges (Rich focus) opens into the subarachnoid space.\n\nGross: thick gray-green gel round the base of the brain, wrapping the circle of Willis and the cranial nerves and blocking CSF flow.\n\nMicroscope: caseating granulomas, Langhans giant cells, lymphocytes, arteries narrowed by inflammation in their wall.\n\nTuberculoma is the same granuloma as a mass: a caseous center, epithelioid cells, Langhans cells, a cuff of lymphocytes.', ['rich', 'tbma', 'tbm']),
    F('Proving tuberculosis', '- Acid-fast stain (Ziehl-Neelsen) on tissue: bacilli found in about 35% of tuberculoma samples. One culture-proven tuberculoma was negative on every stain.\n- CSF in children: smear positive in about 50%, culture in 60 to 70%.\n- So order acid-fast and GMS stains, culture and PCR together.\n- Report: "necrotizing granulomatous inflammation; stains negative; tuberculosis not excluded", and call the clinician.', ['tbma', 'tbneg', 'tbm']),
    F('Children and tuberculosis', 'Ages 6 months to 4 years are hit most. About 80% have hydrocephalus. Infarcts show on imaging in 8 to 44%, mostly in the deep territory fed by the wrapped arteries. Tuberculomas show in 8 to 31%. In a small child with basal exudate and hydrocephalus, think of tuberculosis before the stain is back.', ['tbm']),
    F('Syphilis, Whipple disease, Listeria', '- Syphilis, gumma: a rubbery mass of plasma cells and lymphocytes in collagen. True granulomas may be missing. Warthin-Starry silver can miss the organism; immunostain and PCR of tissue do better.\n- Syphilis, tabes dorsalis: wasted posterior roots and pale posterior columns. Organisms are seen in the paretic form, rarely in the others.\n- Whipple disease: sheets or cuffs of foamy macrophages with PAS-positive rods or only fine grains. Looks like an old infarct. Brain PCR can miss it.\n- Listeria: tiny abscesses of neutrophils and macrophages along the nuclei and roots of cranial nerves V, VII and XII.', ['gumma', 'tabes', 'whip', 'list']),
  ],
  traps: [
    'Reading a ring on a scan as a capsule. The ring is there by day 3; collagen comes about a week later.',
    'Calling the gliosis beside an abscess an astrocytoma because the core missed the pus.',
    'Ruling out tuberculosis on a negative acid-fast stain.',
    'Putting the whole specimen in formalin. Culture needs fresh tissue.',
    'Reading Whipple macrophages as an old infarct. No PAS, no diagnosis.',
    'Expecting granulomas in every gumma. Plasma cells are the clue.',
  ],
};
const bacQ: Question[] = [
  Q('bacteria-pus', 1, 'A 6-month-old boy dies two days after the start of fever and seizures. Between arachnoid and pia lie sheets of neutrophils in fibrin. The cortex below is swollen but holds almost no neutrophils. Which additional finding is most likely to have led to death?', ['A collagen capsule in the white matter', 'Inflamed and clotted meningeal vessels', 'Loss of myelin in both hemispheres', 'Viral inclusions in cortical neurons'], 1, 'In pneumococcal autopsies 30 of 31 brains had inflamed medium or large arteries, 21 had clots and 19 had infarcts. A capsule needs about 10 days and belongs to an abscess, not to meningitis of two days. Inclusions and myelin loss point to viruses, which do not fill the space with neutrophils.', ['pneu', 'britt']),
  Q('bacteria-pus', 2, 'A ring lesion is removed. The wall shows macrophages, young fibroblasts and a dense reticulin net. Trichrome shows no blue band. Streptococci grow. About how old is the lesion?', ['1 to 2 days', '6 to 8 days', '20 to 25 days', 'More than 2 months'], 1, 'Reticulin and fibroblasts without dense collagen mark late cerebritis, days 4 to 9 in the model. Before day 3 there is no wall at all. From day 14 on a blue collagen band is expected, so the two late answers do not fit.', ['britt']),
  Q('bacteria-pus', 3, 'An abscess beside the lateral ventricle bursts into it. Which property of the wall explains why it opens on that side?', ['The collagen capsule is thinner there', 'The ependyma releases enzymes', 'The white matter there has no vessels', 'Astrocytes build that part of the capsule', 'Gravity moves the pus downward'], 0, 'In the experimental work the capsule on the ventricular side was thinner and finished later. The capsule is built by fibroblasts that come with vessels, never by astrocytes. Gravity plays no part: abscesses open toward the ventricle from any side.', ['staph']),
  Q('bacteria-pus', 4, 'A 3-year-old girl has three weeks of fever, a sixth nerve palsy and large ventricles. Thick gel covers the base of the brain. Histology shows necrotizing granulomas with Langhans cells; the acid-fast stain is negative. What should the report say?', ['Sarcoidosis, since no organism is seen', 'Viral meningitis with a strong reaction', 'Necrotizing granulomas; tuberculosis not excluded', 'Fungal meningitis is proven by exclusion'], 2, 'Stains find bacilli in only about a third of tuberculoma samples, so a negative stain excludes nothing; culture and PCR must follow. Sarcoid granulomas are usually not necrotizing and the age and basal gel speak for tuberculosis. Viruses do not give caseating granulomas, and a fungus has to be shown, not assumed.', ['tbma', 'tbm']),
  Q('bacteria-pus', 5, 'A stereotactic core from the edge of a ring lesion shows evenly spaced reactive astrocytes with long processes, edema and a few plasma cells. MRI shows a center that is bright on diffusion. What is the best next step?', ['Report a low-grade astrocytoma', 'Order IDH1 R132H and close the case', 'Report demyelination', 'Ask for tissue from the center, with cultures'], 3, 'The core sits in the gliotic outer zone of a probable abscess. Bright diffusion separated abscess from other masses with a sensitivity of 94% and specificity of 95%. Even spacing and plasma cells argue against glioma, and an IDH stain alone cannot rescue a sample from the wrong place.', ['absc', 'britt']),
  Q('bacteria-pus', 6, 'A 49-year-old man has months of confusion and an eye movement disorder. Biopsy shows many foamy macrophages round vessels and no tumor. Axons are kept. Which stain opens the diagnosis?', ['PAS', 'Congo red', 'Mucicarmine', 'Synaptophysin'], 0, 'PAS shows rods or fine grains inside the macrophages of Whipple disease. In some brains the grains are all that is seen, so PCR of tissue, CSF or bowel follows. Congo red looks for amyloid, mucicarmine for the cryptococcal capsule, synaptophysin for neurons.', ['whip']),
  Q('bacteria-pus', 7, 'An enhancing cortical nodule is removed. It is firm and contains collagen with sheets of plasma cells and lymphocytes round small vessels. No granuloma is seen and the Warthin-Starry stain is negative. Which test is most useful?', ['A second H&E level', 'GFAP immunostain', 'Treponemal immunostain or tissue PCR, with blood serology', 'EBV in situ hybridization, with a bone marrow biopsy'], 2, 'A plasma cell-rich scar fits a gumma. Silver can be negative while the immunostain or PCR is positive. Plasma cells can also mean lymphoma, but the mix of cells and the collagen speak first for syphilis, and serology is fast.', ['gumma']),
];
const bacF = C('bacteria-pus', [
  ['Cerebritis', 'Bacteria and neutrophils in brain tissue, no wall yet. Days 1 to 9 in the streptococcal model.'],
  ['Abscess stages by day', 'Early cerebritis 1 to 3, late cerebritis 4 to 9, early capsule 10 to 13, late capsule 14 on.'],
  ['Why does a ring enhance before there is a capsule?', 'New and inflamed vessels leak contrast. The ring is there by day 3.'],
  ['Five zones of an abscess wall, inside out', 'Pus; macrophages and fibroblasts; collagen; new vessels with cerebritis; gliosis and edema.'],
  ['Which cell builds the capsule?', 'The fibroblast, from around vessels. Not the astrocyte.'],
  ['Bacilli on stain in tuberculoma tissue: how often?', 'About 35% of samples. Culture and PCR always.'],
  ['Rich focus', 'A small caseating focus in cortex or meninges that opens into the subarachnoid space and starts tuberculous meningitis.'],
  ['Gumma: main cells', 'Plasma cells and lymphocytes in collagen. Granulomas may be missing.'],
  ['Whipple disease of the brain: cell and stain', 'Foamy macrophages round vessels; PAS shows rods or fine grains.'],
  ['Empyema', 'Pus in a ready-made space: subdural or extradural.'],
]);
const bacK: CaseFile[] = [
  K('bacteria-pus', 1, 'Gel at the base of the brain', 'A 3-year-old girl, three weeks of low fever, sleepiness and vomiting. Her grandfather has a chronic cough.', [
    step('MRI and CSF are back. What fits best?', [['MRI', 'Large ventricles, thick enhancement round the basal cisterns', 'high'], ['CSF cells', '180, mostly lymphocytes', 'high'], ['CSF glucose', '28 mg/dL', 'low'], ['CSF protein', '240 mg/dL', 'high']], [
      ['+Tuberculous meningitis', 'Basal exudate, hydrocephalus, lymphocytes and low glucose at this age.'],
      ['-Enterovirus meningitis', 'Viral meningitis rarely gives a low glucose, basal exudate or big ventricles.'],
      ['-Pneumococcal meningitis, day 2', 'Neutrophils would lead, and the story would take days, not weeks.'],
      ['-Medulloblastoma with a clear spinal fluid', 'The fluid is not clear of cells and no mass is seen.']]),
    step('The neurosurgeon places a drain and takes a small meningeal biopsy. How do you split it?', [], [
      ['-All of it in formalin', 'Culture is lost for good.'],
      ['+Part fresh for culture and PCR, part in formalin', 'The stain alone misses about two of three.'],
      ['-All of it frozen, so that the surgeon has an answer fast', 'Freezing spoils the morphology and leaves nothing for permanent sections.']]),
    step('H&E: pink dead centers with no cell outlines, epithelioid cells, two Langhans cells, lymphocytes. Which stains?', [], [
      ['-Keratin and synaptophysin', 'Nothing here looks like a tumor.'],
      ['-Congo red', 'Amyloid is not the question.'],
      ['+Acid-fast and GMS', 'Bacilli and fungi are the two causes you must look for in a necrotizing granuloma.']]),
    step('Both stains are negative after a long search. What do you write?', [['Acid-fast', 'No bacilli seen'], ['GMS', 'No fungi seen'], ['PCR', 'Pending']], [
      ['-Granulomatous meningitis, tuberculosis excluded', 'A negative stain cannot exclude it.'],
      ['+Necrotizing granulomas, tuberculosis still likely', 'It tells the team to treat and wait for culture.'],
      ['-Nonspecific inflammation, no further comment needed', 'Necrotizing granulomas are specific enough to act on today.']]),
    step('PCR is positive. Two days later she cannot move her right side. What is the most likely tissue cause?', [], [
      ['-A reaction to the drug treatment she started two days ago', 'It does not cause a sudden one-sided weakness.'],
      ['-Myelin loss from the infection', 'Not a feature of tuberculous meningitis.'],
      ['+An infarct from an artery wrapped in exudate', 'Infarcts show on imaging in 8 to 44% of children with this disease.']]),
  ], 'Basal gel, granulomas and big ventricles in a small child mean tuberculosis until proven otherwise. Split the tissue, and never let a negative stain close the case.', ['tbm', 'tbma', 'rich']),
  K('bacteria-pus', 2, 'The ring that was not a tumor', 'A 54-year-old woman, one week of headache and word-finding trouble. A tooth was pulled five weeks ago.', [
    step('MRI shows a 3 cm ring lesion. Which feature speaks most for an abscess?', [['Ring', 'Thin and smooth, thinnest toward the ventricle'], ['Diffusion', 'Center bright, ADC dark', 'high'], ['Temperature', '37.3 C']], [
      ['-The normal temperature in spite of an infection', 'Many people with a brain abscess have no fever, and it does not point to either.'],
      ['+The bright center on diffusion', 'Thick pus holds water still. Sensitivity 94%, specificity 95% against other masses.'],
      ['-The edema around it', 'Glioblastoma and metastasis have as much.']]),
    step('Frozen section of the first core: reactive astrocytes, edema, a few lymphocytes. The surgeon asks: "Glioma?"', [], [
      ['-Yes, low-grade glioma', 'This is the gliotic rim. Spacing is even and cells have long processes.'],
      ['-Defer, close the wound and wait for the permanent sections', 'The diagnosis lies a few millimeters deeper.'],
      ['+Reactive only. Go deeper, send cultures', 'Right place first, then the name.']]),
    step('The second core is creamy. The smear is full of neutrophils. What goes to microbiology?', [], [
      ['+Pus for Gram stain and for culture with and without air', 'Mouth flora includes organisms that need air-free transport.'],
      ['-A dry swab the next morning', 'Organisms die and amounts are too small.'],
      ['-Nothing until the permanent sections show whether it is infected', 'By then the fresh material is gone.']]),
    step('Permanent sections of the wall. Trichrome shows a blue band 0.1 mm thick. Which stage?', [['Trichrome', 'Dense blue band'], ['Gram', 'Cocci in chains'], ['GFAP', 'Positive only outside the band']], [
      ['-Early cerebritis', 'No wall exists yet at that stage.'],
      ['-Late cerebritis', 'Reticulin yes, dense collagen no.'],
      ['+Late capsule', 'Dense collagen means day 14 or later in the model.']]),
    step('Which line belongs in the report?', [], [
      ['+Abscess with collagen capsule, cocci in chains, cultures sent', 'It gives lesion, age, germ and what is pending.'],
      ['-Necrotic lesion with reactive gliosis, tumor cannot be excluded', 'There is no atypia and the germ is on the slide.'],
      ['-Granulation tissue', 'True but useless to the surgeon.']]),
  ], 'The rim of an abscess looks like glioma and its center gives the answer. Diffusion tells you before surgery, the Gram stain after it.', ['absc', 'britt', 'enz83']),
];

/* ═════════ virus-brain ═════════ */
const vir: Topic = {
  id: 'virus-brain', name: 'Viral encephalitis', short: 'Viruses', pillar: 'attack', hue: 325, icon: 'Zap',
  oneLiner: 'Cuffs, nodules and dying neurons say "virus"; the place, the host and the inclusion say which one; an antibody or PCR proves it.',
  bigIdeas: [
    'Three signs are shared by most viruses: lymphocyte cuffs, microglial nodules and neurons being eaten (neuronophagia).',
    'Place names the virus: herpes the limbic lobes, CMV the ventricle wall, polio and West Nile the anterior horn, JC virus the white matter.',
    'An inclusion is a gift, not a requirement. Most are early, few or missing, and a slide without one excludes nothing.',
    'The host sets the list. HIV, transplant, natalizumab, a newborn, measles in infancy: ask before you look.',
    'The same lymphocytes come with autoimmune encephalitis. Look for what is missing: virus, necrosis, inclusions.',
  ],
  tools: ['inclusion-id', 'virus-map', 'pml-bench', 'viral-or-autoimmune'],
  facts: [
    F('Words to know', '- Encephalitis: inflammation of brain tissue. Myelitis: of the cord.\n- Perivascular cuff: lymphocytes packed in the space round a vessel.\n- Microglial nodule: a small cluster of rod-shaped microglia and T cells.\n- Neuronophagia: such a cluster round a dying neuron.\n- Inclusion: a visible lump of virus or its proteins in the nucleus or cytoplasm.\n- Cowdry A: a solid nuclear inclusion with a clear halo and chromatin pushed to the rim.\n- In situ hybridization: a probe that finds viral DNA or RNA on the slide.', ['pohsv', 'wnv', 'pml']),
    F('Herpes simplex: place and time', 'Gross: soft, bleeding, dead tissue in medial and lower temporal lobes, hippocampus, amygdala, insula and cingulate. Both sides, one worse.\n\nMicroscope by time:\n- First days: few cells, Cowdry A inclusions in neurons and glia, red neurons.\n- Weeks 2 to 3: necrosis, bleeding, macrophages, thick cuffs; inclusions become sparse.\n- Months: a brown cavity with foamy and iron-laden macrophages and scar.', ['pohsv', 'esiri']),
    F('Herpes simplex: proof', '- CSF PCR: positive in 53 of 54 biopsy-proven patients, and in 3 of 47 whose brain culture was negative.\n- It may be negative in the first days: repeat after 3 to 7 days if the picture fits.\n- It stays positive under treatment for a while: 4 of 19 samples after two weeks.\n- HSV immunostain on tissue: in 29 autopsies antigen was there in all who died within 3 weeks, in none who died later. A late negative stain means old, not absent.', ['lake', 'hsvneg', 'esiri']),
    F('Newborns and fetuses', '- Newborn herpes is often type 2 and diffuse: any lobe, cerebellum and brainstem too. Do not wait for a temporal pattern.\n- Congenital Zika (10 newborns examined): damaged midbrain with a blocked aqueduct and huge ventricles; or a small brain; or, after late infection, a well-formed brain with mild calcium. Loss of spinal motor neurons explains the fixed joints, seen in 9 of 10.\n- Calcium in a newborn brain: think of toxoplasma, CMV and Zika, and look at the placenta.', ['pohsv', 'zika']),
    F('CMV', 'The commonest lesion is the microglial nodule, often with no inclusion inside. The famous one is ventriculoencephalitis: the ependyma dies, and giant cells with owl eye nuclei (large inclusion, halo) and granular cytoplasm line the ventricle. It is almost limited to advanced HIV: 85% of 676 reported patients with CMV encephalitis had HIV. Stain: CMV immunostain, nucleus and cytoplasm.', ['cmv']),
    F('Varicella zoster: a disease of vessels', 'The virus enters artery walls. Of 30 patients, 15 had large and small arteries involved, 11 small only, 4 large only. Tissue: inflamed, narrowed arteries, multinucleated giant cells, Cowdry A inclusions, virus particles on EM, infarcts.\n\nThe best test is antibody in the CSF: 28 of 30 had VZV IgG, only 9 of 30 had VZV DNA. Eleven never had a rash.', ['vzv']),
    F('PML: the three cells', 'Progressive multifocal leukoencephalopathy: JC virus kills oligodendrocytes in people with weak T cells.\n- Patches of lost myelin, axons mostly kept, many foamy macrophages.\n- Oligodendrocytes at the edge with big, glassy, purple nuclei. These hold the virus.\n- Bizarre astrocytes: huge, dark, lobed nuclei. They look malignant and are not.\n\nProof: SV40 antibody (it cross-reacts with JC virus) or in situ hybridization. All three signs plus the virus make it definite. Without tissue, a fitting picture, MRI and positive CSF PCR also suffice.', ['pml']),
    F('PML: tests and risk', 'The most sensitive PCR finds over 95%, older ones about 75%. A negative result does not exclude PML.\n\nRisk on natalizumab (US label), per 1,000 people with JC antibody and no earlier immunosuppressant: under 1 in months 1 to 24, 2 in months 25 to 48, 4 in months 49 to 72, 2 in months 73 to 96. With an earlier immunosuppressant: 1, 6, 7 and 6. Without the antibody: 1 in 10,000.\n\nWhen immunity returns, CD8 T cells flood the lesion (immune reconstitution) and it may enhance.', ['pml', 'natal', 'iris']),
    F('HIV encephalitis', 'Loose clusters of microglia, macrophages and multinucleated giant cells in white matter and deep gray, near small vessels, with pale myelin. The giant cells hold virus: p24 immunostain. Found in 10 to 25% of autopsies in rich countries before effective treatment, rare since.\n\nA newer picture: CD8 T cells filling the brain in treated people. HIV in the history also means: look for toxoplasma, CMV, PML and lymphoma on the same slides.', ['hiv'], { updated: 'Updated 2023' }),
    F('Rabies', 'Negri bodies: sharp, round, red bodies in the cytoplasm of large neurons (hippocampus, Purkinje cells), 1 to 27 micrometers in dogs. The nucleus stays normal. Inflammation can be surprisingly mild.\n\nThey are often missing. Histology alone found 17 of 20 human cases, antigen staining all 20; in infected dogs Negri bodies were there in 32 of 53. Public health laboratories test fresh tissue for antigen. On fixed tissue, immunostain beats H&E.', ['rab', 'rabdog', 'rabcdc']),
    F('Anterior horn viruses: polio, West Nile, enterovirus A71', 'Motor neurons under attack: cuffs, neuronophagia, then empty horns. West Nile is worst in the cervical and lumbar cord.\n\nEnterovirus A71, seven autopsies, mostly young children: cord gray, brainstem, hypothalamus and dentate nucleus hit; cerebellar cortex, thalamus and basal ganglia spared; no inclusions.\n\nWith no inclusion to find, the map of the lesions and PCR or antibody make the diagnosis.', ['wnv', 'ev71']),
    F('Measles years later: SSPE', 'Subacute sclerosing panencephalitis follows measles in infancy: about 1 in 609 after infection under 12 months, 1 in 1,367 under 5 years (California). Median age 12, after a silent 9.5 years.\n\nTissue: cuffs of lymphocytes and plasma cells, gliosis, patchy myelin loss, glassy red inclusions in nuclei of oligodendrocytes and neurons. Late brains may have no inclusion left. Proof: measles immunostain, high measles antibody in CSF.', ['ssperisk', 'sspe']),
    F('The mimic: autoimmune encephalitis', '- Hu or Ma2 antibody (often with cancer): CD8 T cells touch and kill neurons.\n- NMDA receptor: sparse T, B and plasma cells, no complement, few neurons lost.\n- LGI1 and CASPR2 group: IgG and complement with neuron loss.\n\nAgainst a virus: no necrosis, no bleeding, no inclusion, negative virus stains. The two can follow each other: of 51 people followed after herpes encephalitis, 14 developed an autoimmune one within about 2 months, 9 with NMDA receptor antibodies. Children of 4 years or under fell ill soonest (median 26 days). So a relapse needs both tests.', ['auto', 'hsvai']),
    F('When every test is negative', 'Sequencing all DNA and RNA in CSF (metagenomic test, 4,828 samples in 7 years) found an organism in 14.4%. Against the final diagnosis it caught 63.1% with a specificity of 99.6%, and it alone made 48 of 220 diagnoses. A negative result does not end the search; tissue may still give the answer.\n\nReport line: pattern, place, stains done with results, tissue kept for PCR.', ['mngs'], { updated: 'Updated 2024' }),
  ],
  traps: [
    'Waiting for an inclusion. Most viral brains show none.',
    'Calling the bizarre astrocytes of PML a glioma. Look for foamy macrophages and run SV40.',
    'Trusting one negative early HSV PCR.',
    'Calling every temporal lobe encephalitis herpes, or every one without virus "viral, type unknown". Think of antibodies.',
    'Excluding rabies because no Negri body is seen.',
    'Asking only for VZV DNA. The antibody in CSF is positive three times as often.',
  ],
};
const virQ: Question[] = [
  Q('virus-brain', 1, 'A 61-year-old man dies on day 6 of fever and confusion. The left medial temporal lobe is soft and bleeding. Some neurons hold a solid red-purple ball in the nucleus, with a clear halo and chromatin at the rim. What proves the cause on the slide?', ['SV40 immunostain', 'GMS stain', 'HSV immunostain', 'Congo red stain'], 2, 'Limbic necrosis with Cowdry A inclusions is herpes simplex, and the antigen stain is positive in tissue from the first three weeks. SV40 finds JC virus, which sits in white matter. GMS and Congo red look for fungi and amyloid.', ['esiri', 'pohsv']),
  Q('virus-brain', 2, 'A woman treated for herpes encephalitis dies of a clot in the lung 10 weeks later. The temporal lobe is a brown cavity with foamy macrophages. The HSV immunostain is negative. What is the best reading?', ['The first diagnosis was wrong', 'Late herpes: the antigen is gone by now', 'A glioblastoma was missed', 'The stain failed and must be repeated until positive'], 1, 'In 29 autopsies antigen was found in everyone who died within 3 weeks and in nobody who died later. The brown cavity in the right place is the scar. Repeating the stain cannot bring the antigen back, and a tumor would show atypical cells.', ['esiri']),
  Q('virus-brain', 3, 'Biopsy of a white matter lesion in a 44-year-old man with leukemia shows foamy macrophages, astrocytes with giant lobed nuclei and, at the edge, small round cells with large glassy purple nuclei. p53 is positive in many cells. What is the diagnosis?', ['Progressive multifocal leukoencephalopathy', 'Astrocytoma, IDH-mutant, grade 4', 'Tumefactive multiple sclerosis', 'Lymphoma of the brain'], 0, 'The three cells of PML are all here, and the SV40 stain will mark the glassy nuclei. p53 is positive in infected cells too, so it does not prove glioma. A tumor does not fill with foamy macrophages before treatment, and multiple sclerosis has no viral nuclei.', ['pml']),
  Q('virus-brain', 4, 'A 9-year-old boy develops jerks and falling school marks over months. He had measles at 7 months of age. Which finding do you expect in his brain?', ['Negri bodies in Purkinje cells', 'Owl eye cells along the ventricle', 'Giant cells with p24', 'Spongiform change without lymphocytes', 'Glassy red inclusions in nuclei of glia and neurons'], 4, 'This is SSPE: measles under 12 months carried a risk of about 1 in 609 in California, and symptoms come years later. Negri bodies lie in the cytoplasm and mean rabies. Owl eyes are CMV, p24 giant cells are HIV, and prion disease has no measles link.', ['ssperisk', 'sspe']),
  Q('virus-brain', 5, 'A 70-year-old woman has two small strokes four weeks after shingles. CSF VZV DNA is negative. What is the most useful next test?', ['VZV IgG in the spinal fluid', 'Repeat DNA test in six months', 'CSF cytology for lymphoma', 'Skin biopsy of the healed rash'], 0, 'In 30 patients with VZV vessel disease, 28 had the antibody in CSF and only 9 had DNA. A negative DNA test therefore excludes little. Waiting months leaves a treatable artery infection, and the healed skin no longer shows the virus.', ['vzv']),
  Q('virus-brain', 6, 'A 4-year-old girl dies within a day of arm weakness and lung edema during an outbreak of hand, foot and mouth disease. Cuffs and dying neurons lie in the medulla, cord gray and dentate nucleus. No inclusions are found. What fits best?', ['Herpes simplex type 1', 'Rabies', 'Enterovirus A71', 'JC virus'], 2, 'Seven autopsies with enterovirus A71 showed exactly this map, with cerebellar cortex, thalamus and basal ganglia spared, and no inclusions. Herpes picks the limbic cortex. Rabies has Negri bodies in many brains and no such outbreak. JC virus hits white matter slowly.', ['ev71']),
  Q('virus-brain', 7, 'Temporal lobe tissue from a 66-year-old man with a small cell lung cancer shows lymphocyte cuffs, CD8 T cells pressed against neurons, and no necrosis. HSV stain and PCR are negative. What should be checked next?', ['Prion protein on Western blot', 'Antibodies such as anti-Hu in serum and CSF', 'Acid-fast stain on all blocks', 'A second biopsy from the cerebellum, with cultures for fungi and mycobacteria'], 1, 'T cells on neurons without necrosis, virus or inclusion suggest a paraneoplastic encephalitis, and small cell cancer goes with anti-Hu. Prion disease has no lymphocytes. Tuberculosis would show granulomas, and a second biopsy would delay an easy blood test.', ['auto']),
];
const virF = C('virus-brain', [
  ['The three shared signs of viral encephalitis', 'Perivascular lymphocyte cuffs, microglial nodules, neuronophagia.'],
  ['Cowdry A inclusion', 'Solid nuclear inclusion, clear halo, chromatin at the rim. HSV, VZV, measles; CMV as the larger owl eye.'],
  ['HSV PCR in CSF', 'Positive in 53 of 54 biopsy-proven cases. Can be negative in the first days: repeat after 3 to 7 days.'],
  ['HSV antigen in tissue after 3 weeks', 'Usually gone. A negative late stain does not exclude it.'],
  ['CMV: commonest lesion in the brain', 'The microglial nodule. Owl eye cells at the ventricle are the famous, rarer one.'],
  ['PML: three cells and the stain', 'Glassy big oligodendrocyte nuclei, bizarre astrocytes, foamy macrophages. SV40 immunostain.'],
  ['HIV encephalitis: key cell and stain', 'Multinucleated microglial giant cell, p24 positive.'],
  ['Negri body', 'Round red body in the cytoplasm of a neuron. Rabies. Missing in a sizable share, so use antigen tests.'],
  ['SSPE: inclusion and timing', 'Glassy red nuclear inclusion, glia and neurons. Median 9.5 years after measles.'],
  ['VZV artery disease: best CSF test', 'VZV IgG (28 of 30), not DNA (9 of 30).'],
]);
const virK: CaseFile[] = [
  K('virus-brain', 1, 'The teenager whose marks fell', 'A 13-year-old girl, born abroad, 8 months of falling school marks, now sudden jerks every few seconds. Measles at 10 months of age.', [
    step('Which test supports the suspicion before any biopsy?', [['EEG', 'Large waves every 6 seconds', 'high'], ['MRI', 'Patchy white matter change'], ['CSF cells', '3']], [
      ['-HSV PCR', 'Months of decline do not fit herpes.'],
      ['+Measles antibody in CSF and serum', 'A very high level in CSF is the key test.'],
      ['-14-3-3 protein and tau in the spinal fluid', 'It rises in many fast brain diseases and would not explain measles at 10 months.']]),
    step('The result is delayed and a biopsy is taken. H&E: cuffs of lymphocytes and plasma cells, gliosis, thin myelin. Where do you hunt for inclusions?', [], [
      ['+In nuclei of oligodendrocytes and neurons', 'Glassy and red, filling the nucleus.'],
      ['-In the cytoplasm of Purkinje cells in the cerebellum', 'That is the place for Negri bodies.'],
      ['-In ependymal cells', 'That is the place for CMV.']]),
    step('You find three. Which stain proves it?', [['HSV', 'Negative'], ['CMV', 'Negative'], ['SV40', 'Negative']], [
      ['-Congo red', 'No amyloid is expected.'],
      ['-p24 for HIV in giant cells', 'HIV makes giant cells, not nuclear inclusions.'],
      ['+Measles immunostain', 'Marks nucleus and cytoplasm.']]),
    step('What is the report line?', [], [
      ['-Chronic encephalitis, cause not known', 'The cause is on the slide.'],
      ['+SSPE, measles antigen shown', 'Pattern, name and proof in one line.'],
      ['-Multiple sclerosis of childhood', 'Myelin loss alone is not enough, and inclusions exclude it.']]),
    step('Her parents ask how common this is after measles so early in life.', [], [
      ['-About 1 in 10', 'Far too high.'],
      ['-About 1 in a million', 'Far too low for an infant.'],
      ['+About 1 in 600 when measles came before the first birthday', 'The California figure was 1 in 609.']]),
  ], 'Measles in infancy, years of silence, then jerks and decline: look in nuclei of glia and neurons, and prove measles.', ['ssperisk', 'sspe']),
  K('virus-brain', 2, 'A tumor that stains for virus', 'A 47-year-old man on natalizumab for multiple sclerosis for 5 years, JC antibody positive. Three weeks of clumsy right hand.', [
    step('MRI: a white matter lesion under the left motor cortex, no swelling, no enhancement. CSF JC PCR is negative. What now?', [['JC PCR, CSF', 'Not detected'], ['Mass effect', 'None']], [
      ['-PML is excluded, because the virus would be in the spinal fluid', 'Older tests miss about one in four, and a negative test never excludes it.'],
      ['+PML stays likely: stop the drug, repeat the test, consider biopsy', 'Risk in months 49 to 72 is about 4 per 1,000 with the antibody.'],
      ['-A new multiple sclerosis plaque, carry on', 'A wrong guess here costs the patient his hand, or his life.']]),
    step('The biopsy. Smear: foamy macrophages, and huge astrocytes with dark lobed nuclei. Your frozen section answer?', [], [
      ['-High-grade glioma with many macrophages after necrosis, grade 4', 'The macrophages forbid it.'],
      ['-Metastasis', 'No joined cells, no sharp edge.'],
      ['+Macrophage-rich lesion, not a tumor; rest for permanent sections', 'The safe and correct message.']]),
    step('H&E: at the edge, oligodendrocytes with glassy purple nuclei two to three times normal size. Which stains?', [], [
      ['+SV40, LFB with PAS, neurofilament', 'Virus, lost myelin, kept axons.'],
      ['-IDH1, ATRX and p53 to sort the glioma', 'They may be done, but would leave the cause unproven.'],
      ['-GMS and acid-fast only', 'Nothing here suggests fungi or tuberculosis.']]),
    step('Results.', [['SV40', 'Strong in the glassy nuclei', 'high'], ['LFB', 'Myelin lost in patches', 'low'], ['p53', 'Positive in many cells', 'high']], [
      ['-p53 makes it an astrocytoma', 'Infected cells pile up p53.'],
      ['+Definite PML', 'Triad on tissue plus virus shown.'],
      ['-Probable PML, more tests needed', 'The tissue criteria are complete.']]),
    step('Six weeks after stopping the drug he gets worse and the lesion enhances. What would tissue show now?', [], [
      ['-Glioblastoma grown out of the lesion', 'Not within six weeks at a proven PML site.'],
      ['+Many CD8 T cells in the same lesion', 'Immune reconstitution: the returning defense swells the brain.'],
      ['-No inflammatory cells', 'That was the picture under the drug.']]),
  ], 'Odd giant astrocytes plus foamy macrophages: stain for virus before you say glioma. A negative spinal fluid PCR does not exclude PML.', ['pml', 'natal', 'iris']),
];

/* ═════════ fungus-parasite ═════════ */
const fun: Topic = {
  id: 'fungus-parasite', name: 'Fungi and parasites', short: 'Fungi, parasites', pillar: 'attack', hue: 142, icon: 'ScanSearch',
  oneLiner: 'Yeast or thread, thin or ribbon, cell or larva: measure it, name the group, and let culture or PCR name the species.',
  bigIdeas: [
    'First split: yeasts (round, budding) reach brain and meninges through capillaries; molds (threads) invade arteries and cause infarcts.',
    'Width, septa and branch angle separate Aspergillus-type molds from Mucorales. One feature alone misleads.',
    'Describe, then list. Aspergillus, Fusarium and Scedosporium look the same on a slide, and their drugs differ.',
    'The reaction depends on the host. Cryptococcus can fill a brain with hardly a lymphocyte around it.',
    'A living tapeworm larva is silent. The dying one causes the swelling and the seizures.',
  ],
  tools: ['hyphae-angle', 'ring-in-hiv', 'cyst-stages'],
  facts: [
    F('Words to know', '- Yeast: a single round fungal cell that buds.\n- Hypha: a fungal thread. Septum: a cross wall in it. Pauciseptate: few septa.\n- Pseudohypha: a chain of long buds, pinched at each joint.\n- Angioinvasion: threads growing through a vessel wall.\n- Tachyzoite: the fast-dividing form of Toxoplasma. Tissue cyst: the sleeping form, packed with bradyzoites.\n- Trophozoite: the active form of an amoeba.\n- Scolex: the head of a tapeworm larva. Cysticercus: that larva in its bladder.', ['fungi', 'toxcdc', 'ncc', 'fla']),
    F('The stains', '- GMS (silver): fungal walls black. The search stain for every fungus.\n- PAS: fungal walls magenta.\n- Mucicarmine or Alcian blue: the capsule of Cryptococcus. Other yeasts stay pale.\n- Fontana-Masson: melanin in the wall of Cryptococcus. Use it when the capsule is thin or missing.\n- Gram: Candida stains purple.\n- Immunostain: Toxoplasma, amoebae.\n\nBuilt-in control: none in normal brain, so run a known positive slide.', ['fungi']),
    F('Cryptococcus', 'Gross: slimy, clouded meninges and small holes in basal ganglia and cortex, like a wet sponge.\n\nMicroscope: round yeasts of uneven size, 4 to 10 micrometers, with a narrow bud, each in a clear coat. In widened perivascular spaces they make "soap bubbles". Few inflammatory cells in weak hosts, granulomas in strong ones.\n\nBrain or meninges are involved in 67 to 84% of invasive disease.', ['fungi', 'cnsfun']),
    F('Aspergillus-type molds', 'Thin, even threads, 3 to 5 micrometers wide, with regular septa, branching at sharp angles near 45 degrees. They grow through artery walls: clot, bleeding, infarct, then abscess. The brain is reached in 10 to 20% of invasive aspergillosis.\n\nFusarium and Scedosporium look the same. Write: "septate hyphae with acute-angle branching, as in Aspergillus, Fusarium or Scedosporium; culture or PCR needed".', ['fungi', 'hypha', 'cnsfun']),
    F('Mucorales', 'Broad ribbons, 5 to 15 micrometers, uneven, folded, with few septa, branching near a right angle. Spread from nose and orbit into the frontal base and cavernous sinus, or from blood. Diabetes is present in 59 to 87% of rhino-orbital-cerebral disease.\n\n"Non-septate" is not exact: a few septa are allowed, and folds can look like septa. Two features of three decide.', ['fungi', 'hypha', 'pomuc', 'cnsfun']),
    F('Candida, and the dimorphic fungi in one line', 'Candida: many tiny abscesses with neutrophils. GMS shows yeasts of 3 to 5 micrometers mixed with pseudohyphae and true hyphae. Newborns matter most: brain or meninges are involved in 66% of those with disseminated disease.\n\nHistoplasma and Blastomyces are yeasts in tissue, usually in granulomas: small in macrophages for the first, large with a broad bud for the second. Name the species by culture, antigen or PCR.', ['fungi', 'cnsfun']),
    F('Toxoplasma', 'A parasite woken by T cell loss. Several necrotic lesions in basal ganglia and at the gray-white border.\n\nMicroscope: infarct-like dead tissue, neutrophils and nuclear dust at its edge, vessels with dead walls and clot, microglial nodules. At the edge look for tachyzoites (crescents of 4 to 8 by 2 to 3 micrometers, in tissue mostly small dots) and round cysts of 5 to 50 micrometers.\n\nAn antibody settles it: on H&E tachyzoites look like nuclear debris.', ['toxcdc', 'toxcap']),
    F('Toxoplasma or lymphoma in HIV', 'Both give ring lesions in the deep gray.\n- Lymphoma: large CD20-positive cells round vessels, EBV-positive ([[cns-lymphoma]]).\n- Toxoplasma: necrosis, cysts, positive antibody, no sheets of big B cells.\n- EBV DNA in CSF points to lymphoma: pooled sensitivity 97%, specificity 98%.\n- A frozen section of toxoplasmosis has been read as lymphoma: steroids and necrosis blur both.', ['ebv', 'toxcap']),
    F('Cysticercosis: four stages', 'The larva of the pork tapeworm, in cortex, sulci or ventricles.\n- Vesicular: alive, clear fluid, scolex inside, hardly any reaction.\n- Colloidal: dying, cloudy fluid, intense inflammation with edema. Ring on the scan.\n- Granular-nodular: shrunken larva in a scar, gliosis, less reaction.\n- Calcified: a stone for life.\n\nThe wall has a wavy pink skin, a row of small dark nuclei and a loose net with calcium grains. The racemose form, like grapes in the cisterns, often has no scolex and does not follow the stages.', ['ncc']),
    F('Amoebae', '- Naegleria: acute, pus and bleeding at the olfactory bulbs and frontal base. Trophozoites only, 10 to 35 micrometers.\n- Acanthamoeba and Balamuthia: slow, granulomatous, round vessels. Trophozoites (15 to 45 and 15 to 60 micrometers) and cysts of 10 to 25.\n\nAll have one nucleus with a large central ball, and all look like macrophages. CD68 is negative in amoebae and positive in macrophages. Light microscopy cannot split the last two: PCR or immunofluorescence does.\n\nBalamuthia also hits healthy children: 59 of 159 published patients were under 18, and about 89% died.', ['fla', 'amoeb', 'bala'], { updated: 'Updated 2025' }),
    F('Cerebral malaria', 'Gross: a swollen, slate-gray brain with pinpoint bleeds in white matter.\n\nMicroscope: capillaries packed with parasitized red cells, each with a dark pigment dot, and ring hemorrhages round some vessels. Of 31 children with a clinical diagnosis, autopsy found another cause of death in 23%. They had no packed capillaries. So count the capillaries before you accept the label.', ['mal']),
    F('Echinococcus (hydatid cyst)', 'One large, round, clear cyst with little edema, often in a child. The brain is involved in 1 to 2% of infections. Wall: a thick, layered, cell-free membrane, and inside it a thin germinal layer of 10 to 25 micrometers. Small heads with hooklets may float in the fluid or be missing. The layered membrane alone is enough for the diagnosis.', ['hyd']),
    F('What the report must say', '- Form: yeast, septate hyphae, pauciseptate hyphae, larva, trophozoite.\n- Size in micrometers.\n- Invasion of tissue and vessels: yes or no.\n- Host reaction.\n- Stains with results.\n- The likely organisms, as a list, and the test that will decide.\n\nA mold in an artery is a phone call, not only a report: the drug differs between Aspergillus and Mucorales.', ['fungi']),
  ],
  traps: [
    'Writing "Aspergillus" from shape alone. Three genera share it.',
    'Calling Mucorales "non-septate" and then rejecting it because you found one septum.',
    'Accepting pale nuclei in foamy cells as macrophages without CD68. They may be amoebae.',
    'Excluding Cryptococcus because mucicarmine is pale. Run Fontana-Masson.',
    'Expecting a strong reaction in a weak host.',
    'Throwing away cyst fluid and wall. The layered membrane or the scolex is the diagnosis.',
  ],
};
const funQ: Question[] = [
  Q('fungus-parasite', 1, 'A 57-year-old woman with poorly controlled diabetes has a black eschar in the nose and a frontal infarct. In a clotted artery lie ribbons 9 to 13 micrometers wide, folded, with hardly a septum and branches near a right angle. What is the best report?', ['Hyphae as in Mucorales; culture and PCR sent', 'Aspergillus, species to follow', 'Candida with pseudohyphae', 'Artifact from folded collagen'], 0, 'Broad, uneven, pauciseptate ribbons with wide branches fit Mucorales, and diabetes is the usual background. Aspergillus is 3 to 5 micrometers with regular septa. Candida shows small yeasts, and collagen does not turn black with GMS.', ['fungi', 'hypha', 'cnsfun']),
  Q('fungus-parasite', 2, 'A man with a kidney transplant has round yeasts of 4 to 10 micrometers with narrow buds in the meninges. GMS is positive, mucicarmine is negative. Which stain can still show Cryptococcus?', ['Congo red', 'Prussian blue', 'Fontana-Masson', 'Luxol fast blue'], 2, 'Strains with little capsule stay pale with mucicarmine, but the wall holds melanin that Fontana-Masson turns black. Congo red is for amyloid, Prussian blue for iron and Luxol fast blue for myelin.', ['fungi']),
  Q('fungus-parasite', 3, 'A 36-year-old man with HIV has two deep ring lesions. A core shows necrosis, neutrophils, nuclear dust and vessels with dead walls. CD20 marks only rare cells and EBV is negative. What is the next stain?', ['IDH1 R132H', 'Toxoplasma immunostain', 'Synaptophysin', 'PrP immunostain'], 1, 'Infarct-like necrosis with dust and damaged vessels is toxoplasmosis until the antibody says otherwise: tachyzoites look like debris on H&E. Few CD20 cells and negative EBV speak against lymphoma. The other three stains answer questions nobody asked.', ['toxcap', 'ebv']),
  Q('fungus-parasite', 4, 'A 10-year-old girl from a rural area has her first seizure. A 1 cm cortical lesion is removed. A wavy pink membrane with a row of small dark nuclei lies in a crowd of eosinophils, lymphocytes and giant cells. Which stage is this?', ['Vesicular', 'Calcified', 'Racemose', 'Colloidal'], 3, 'A dying larva leaks antigen and draws an intense reaction: the colloidal stage. In the vesicular stage the larva lives and the brain around it is quiet. Calcified lesions hold mineral and scar, and racemose cysts sit in the cisterns like grapes.', ['ncc']),
  Q('fungus-parasite', 5, 'Brain tissue of a healthy 7-year-old boy shows necrosis and clusters of foamy round cells about vessels. Each has one nucleus with a large central ball. CD68 is negative in these cells. What are they?', ['Macrophages after an infarct', 'Amoebae', 'Oligodendrocytes', 'Cryptococcus yeasts', 'Ganglion cells'], 1, 'The large central ball in the nucleus and the missing CD68 make them amoebic trophozoites; around vessels in a slow granulomatous disease think of Balamuthia or Acanthamoeba. Macrophages are CD68-positive. Yeasts have a wall and no such nucleus.', ['fla', 'bala']),
  Q('fungus-parasite', 6, 'GMS on a brain abscess shows even hyphae 4 micrometers wide with regular septa and branches near 45 degrees. Which report is most accurate?', ['Aspergillus fumigatus', 'Mucorales', 'Contaminant, no comment', 'Septate hyphae as in Aspergillus, Fusarium or Scedosporium, culture pending'], 3, 'Shape cannot split these genera, so describe and list. Naming a species from tissue alone is overreach. Mucorales are broader with few septa. Hyphae inside living tissue are never a contaminant.', ['fungi']),
  Q('fungus-parasite', 7, 'A 3-year-old child in a malaria region dies in coma with parasites in the blood. Capillaries in the brain are open and hold few parasitized cells. What should you conclude?', ['Cerebral malaria is proven by the blood film', 'The blood film was falsely positive', 'Look for another cause of death', 'The parasites were washed out by fixation'], 2, 'In an autopsy series 23% of children who met the clinical definition had died of something else, and they lacked packed capillaries. Parasites in blood are common in such regions and prove nothing about the brain. Formalin does not wash them away.', ['mal']),
];
const funF = C('fungus-parasite', [
  ['Aspergillus-type mold: width, septa, angle', '3 to 5 micrometers, regular septa, acute angle near 45 degrees.'],
  ['Mucorales: width, septa, angle', '5 to 15 micrometers, few septa, near 90 degrees, folded ribbons.'],
  ['Pseudohypha', 'A chain of long buds, pinched at the joints. Candida.'],
  ['Stains for Cryptococcus', 'GMS wall, mucicarmine or Alcian blue capsule, Fontana-Masson when the capsule is missing.'],
  ['Toxoplasma in tissue', 'Necrosis, damaged vessels, tachyzoites like dust, round cysts 5 to 50 micrometers. Confirm by immunostain.'],
  ['EBV DNA in CSF in HIV with a brain mass', 'Points to lymphoma: pooled sensitivity 97%, specificity 98%.'],
  ['Cysticercus stages', 'Vesicular (alive), colloidal (dying, intense reaction), granular-nodular (scar), calcified.'],
  ['Amoeba or macrophage?', 'One large central ball in the nucleus and CD68 negative: amoeba.'],
  ['Which brain amoeba shows no cysts in tissue?', 'Naegleria.'],
  ['Hydatid cyst: the diagnostic layer', 'A thick, layered, cell-free membrane.'],
]);
const funK: CaseFile[] = [
  K('fungus-parasite', 1, 'One seizure, one small ring', 'An 8-year-old boy has one seizure of the left arm. He grew up in a farming village and is otherwise well.', [
    step('MRI shows one cortical ring, 9 mm, with edema and a tiny bright dot inside. What is the dot?', [['Ring', '9 mm, right frontal'], ['Edema', 'Marked', 'high']], [
      ['-Calcium in a tumor', 'Calcium is dark on most MRI sequences.'],
      ['+The scolex', 'The head of the larva inside its bladder.'],
      ['-A drop of blood', 'Possible, but it would not sit in the middle of a neat cyst.']]),
    step('The lesion is removed because the diagnosis was in doubt. H&E shows a wavy pink membrane. What lies under it in a cysticercus?', [], [
      ['+A row of small dark nuclei and a loose net', 'Skin, nuclei, net: the three layers.'],
      ['-A thick layered membrane without any cells', 'That is a hydatid cyst.'],
      ['-Squamous cells with keratin', 'That is an epidermoid cyst.']]),
    step('The reaction: many eosinophils, lymphocytes, giant cells. Fluid cloudy. Which stage?', [['Eosinophils', 'Many', 'high'], ['Larval nuclei', 'Fading', 'low']], [
      ['-Vesicular, still alive', 'A living larva is met with silence.'],
      ['-Calcified', 'No mineral mass is seen.'],
      ['+Colloidal', 'The larva is dying, the reaction is at its peak.']]),
    step('Which report line is best?', [], [
      ['-Granuloma with eosinophils, cause not known, please correlate clinically', 'The larva is on the slide.'],
      ['+Cysticercus, colloidal stage, with granulomatous and eosinophilic reaction', 'Organism, stage and reaction.'],
      ['-Foreign body reaction', 'The foreign body has a name.']]),
    step('The family asks why he had no symptoms before.', [], [
      ['-The infection is only days old', 'The larva was there much longer.'],
      ['+Living larvae cause hardly any reaction', 'Swelling and seizures come when it dies.'],
      ['-The lesion was in a silent part of the brain', 'Frontal motor cortex is not silent: nothing had irritated it.']]),
  ], 'Wavy membrane, row of nuclei, loose net: a tapeworm larva. The more inflammation, the nearer it is to death.', ['ncc']),
  K('fungus-parasite', 2, 'The artery full of threads', 'A 29-year-old woman with acute leukemia, neutrophils near zero for 3 weeks, suddenly cannot move her left side.', [
    step('CT shows a bleeding infarct. A small open biopsy is done. Smear: dead tissue, hardly any inflammatory cells. What do you order first?', [['Neutrophils', '0.1 x 10^9/L', 'low'], ['CT', 'Bleeding infarct, right hemisphere', 'high']], [
      ['-GFAP', 'It will tell you there are astrocytes.'],
      ['+GMS or PAS on the smear and the sections', 'Bleeding infarct with no neutrophils: hunt for molds.'],
      ['-Nothing more, since it is clearly an infarct', 'An infarct in this host has a cause you can see.']]),
    step('GMS: black threads through an artery wall. You measure them.', [['Width', '4 micrometers, even'], ['Septa', 'Regular, every 15 to 20 micrometers'], ['Branch angle', 'About 45 degrees']], [
      ['-Mucorales', 'Too thin, too many septa, angle too sharp.'],
      ['-Candida', 'No yeasts and no pinched chains.'],
      ['+Septate mold of the Aspergillus type', 'All three measurements agree.']]),
    step('The hematologist wants a name for the drug choice. What do you say?', [], [
      ['-Aspergillus, certain', 'Fusarium and Scedosporium look the same.'],
      ['+Aspergillus most likely; not Mucorales; culture and PCR will name it', 'Honest, and enough to choose the first drug.'],
      ['-No name before the culture is back, which may take a week or more', 'Hours matter. Give the group now.']]),
    step('Which sentence on the host reaction belongs in the report?', [], [
      ['+Angioinvasion with infarct; almost no inflammatory reaction', 'Invasion proves disease; the missing cells fit the host.'],
      ['-No inflammation, so this is colonization and not disease', 'Threads through an artery wall are invasion.'],
      ['-Vasculitis', 'The vessel is invaded, not attacked by the immune system.']]),
  ], 'Bleeding infarct plus no neutrophils equals GMS today. Width, septa, angle: report the group at once, the species when culture or PCR is back.', ['fungi', 'hypha']),
];

/* ═════════ prion ═════════ */
const pri: Topic = {
  id: 'prion', name: 'Prion disease', short: 'Prion', pillar: 'attack', hue: 285, icon: 'Shield',
  oneLiner: 'Small round holes between the cells, scar, lost neurons and no lymphocytes: then the prion protein stain and its blot decide.',
  bigIdeas: [
    'A normal protein, PrP, folds wrongly and makes its neighbors do the same. No germ is seen on the slide.',
    'Holes in the neuropil are true spongiform change. Holes that hug neurons, vessels or the pia are swelling or slow fixation.',
    'Two facts sort sporadic CJD: codon 129 of the PRNP gene (M or V) and the size of the protein fragment (type 1 or 2).',
    'Plaques carry names: kuru plaques in the cerebellum, florid plaques with a ring of holes in variant CJD.',
    'In life, RT-QuIC on spinal fluid is the key test. Tissue is still the definite answer.',
  ],
  tools: ['sponge-read', 'codon-types', 'rtquic'],
  facts: [
    F('Words to know', '- PrP: prion protein, made by the PRNP gene in everyone. PrPSc: its misfolded form, which resists digestion by an enzyme (protease).\n- Prion disease: brain disease in which PrPSc builds up. Creutzfeldt-Jakob disease (CJD) is the commonest.\n- Spongiform change: small round or oval holes in the neuropil, the felt of processes between cell bodies.\n- Codon 129: a spot in PRNP that codes for methionine (M) or valine (V), so people are MM, MV or VV.\n- Type 1 and type 2: two sizes of the digested protein on a Western blot.\n- RT-QuIC: a test that lets PrPSc in the sample seed a visible reaction.', ['baia', 'budka', 'quic']),
    F('The slide', '- Spongiform change in deep cortex, cerebellar molecular layer, striatum or thalamus.\n- Loss of neurons.\n- Reactive astrocytes and microglia.\n- No lymphocytes and no fever.\n\nNone of these proves a prion on its own. PrP immunostain, done after special pretreatment that removes normal PrP, or a Western blot of frozen tissue, makes the diagnosis.\n\nGross: often normal. After a long course, thin cortex and a small cerebellum.', ['cjdrev', 'budka']),
    F('What else makes holes', '- Edema, metabolic disease, slow fixation: halos round neurons and vessels and under the pia.\n- Status spongiosus: ragged cavities in scarred tissue after any severe neuron loss. The end stage of many diseases.\n- Upper layer holes in frontotemporal degeneration ([[tdp-ftld]]).\n- Some Alzheimer and Lewy body brains have focal change that looks just like CJD.\n\nRule: round, in the neuropil, in deep layers, with PrP stain. Otherwise it is not CJD.', ['budka']),
    F('Hole size matters', '- About 2 to 5 micrometers, evenly spread: types MM1 and MV1.\n- 15 to 20 micrometers, fused like grapes: type MM2 cortical.\n- Medium, with swollen neurons: VV1.\n\nCompare with a red cell, 7 micrometers across, in the same field.', ['cjdrev', 'histo']),
    F('PrP stain: three patterns', '- Synaptic: a fine brown dust over the gray matter. Easy to miss.\n- Patchy or perivacuolar: coarse rims round the large holes.\n- Plaques: round deposits. Kuru plaques lie mostly in the granular layer of the cerebellum. Multicentric plaques point to the genetic GSS syndrome.\n\nVV2 adds plaque-like clumps and rings round neurons. The stain can be weak or negative in fatal insomnia: blot the thalamus.', ['budka', 'histo', 'baia']),
    F('Six types of sporadic CJD', 'Share, mean age, mean length of illness:\n- MM1 or MV1: 65%, 68 years, 5 months. Cortex, visual areas, fast dementia.\n- VV2: 20%, 64 years, 6.5 months. Cerebellum first.\n- MV2 with kuru plaques: 10%, 65 years, 17 months.\n- MM2 cortical: under 5%, 64 years, 16 months.\n- MM2 thalamic (sporadic fatal insomnia): under 5%, 52 years, 16 months.\n- VV1: 1%, 44 years, 21 months.\n\nMixed types in one brain are common, so take many blocks. Thirteen assessors agreed fully on the two commonest types and on variant CJD from slides alone.', ['parchi99', 'types', 'histo']),
    F('Fatal insomnia', 'Thalamus (medial and front nuclei) and inferior olive lose most of their neurons and fill with astrocytes, with few or no holes. PrP stain is often negative there. The sporadic form is type MM2T. The family form has a PRNP mutation with methionine on the same copy. If you take only cortex, you will miss it.', ['baia', 'histo']),
    F('Genetic prion disease', '10 to 15% of CJD comes from a PRNP mutation, often with no known family history. Three looks: like sporadic CJD; fatal familial insomnia; Gerstmann-Straussler-Scheinker disease (GSS) with many-centered amyloid plaques in the cerebellum and a course of years. Offer gene testing and counseling in every proven case: the slide cannot tell genetic from sporadic CJD.', ['baia']),
    F('Variant CJD and the florid plaque', 'Caused by the cattle disease BSE. Median age at death 28, so teenagers are among the dead. 233 deaths worldwide from 1996 to 2023.\n\nFlorid plaque: a dense core, a fringe of fibrils, a ring of holes like petals, in cerebrum and cerebellum. Around it smaller cluster plaques seen only on PrP stain. Kuru plaques have no ring of holes.\n\nMRI: bright pulvinar on both sides in over 75%. PrP also sits in tonsil and lymph tissue.', ['cdcv', 'plaq']),
    F('Variably protease-sensitive prionopathy (VPSPr)', '1 to 2% of US prion cases. Medium holes, tiny plaque-like dots of PrP in the cerebellum, and a ladder of small fragments on the blot instead of three clean bands. The usual enzyme step digests most of the protein, so a routine blot can look negative. The course is longer, over years.', ['baia']),
    F('RT-QuIC in numbers', 'Four wells per sample. A well counts when its glow passes the mean of the negatives plus 10 standard deviations. Two or more of four wells make a positive test.\n\nSecond generation test:\n- MM1 40 of 43, VV2 33 of 33, MV2K 24 of 26\n- MM2 cortical 6 of 9, MM2 thalamic 3 of 4\n- variant CJD 1 of 4, fatal familial insomnia 0 of 2\n- controls 0 of 100.\n\nSo a positive test is close to proof, and a negative one leaves rare types open.', ['quic']),
    F('Diagnosis: CDC criteria', '- Definite: tissue, by neuropathology, PrP stain or blot.\n- Probable sporadic CJD: a neuropsychiatric disorder plus a positive RT-QuIC, or a fast dementia with at least two typical signs and a supporting test (MRI, EEG or 14-3-3).\n\nMRI pointer: bright cortical ribbon, caudate and putamen on diffusion. Antibody encephalitis is the treatable mimic: test for it in every patient.', ['cdccjd'], { updated: 'Updated 2018' }),
    F('Handling the case', 'Tell the laboratory before the tissue arrives. Ask the national prion center for frozen tissue rules and for the blot. Instruments and tissue need special handling: follow the CDC page on infection control for CJD (source below), not memory.\n\nReport: pattern and size of holes, PrP pattern, codon 129, protein type, gene result, and the name that follows from them.', ['cdcic', 'histo']),
  ],
  traps: [
    'Reading halos round neurons as spongiform change.',
    'Taking cortex only. Sample cerebellum, thalamus and medulla too.',
    'Ruling out prion disease because the PrP stain is pale. Dust-like stain is easy to overlook, and insomnia types may be negative.',
    'Calling every plaque with PrP "variant CJD". Kuru plaques in type MV2K are far more common.',
    'Trusting a negative RT-QuIC when the course is slow or the patient is young.',
    'Forgetting antibody encephalitis. It can be treated.',
  ],
};
const priQ: Question[] = [
  Q('prion', 1, 'Cortex from a 69-year-old man with dementia over 3 months shows countless round holes of 2 to 5 micrometers in the neuropil, reactive astrocytes and no lymphocytes. PrP stain shows a fine brown dust. Which type fits best?', ['MM2 cortical', 'VV1', 'MM1', 'Variant CJD', 'GSS'], 2, 'Small even holes with synaptic dust and a course of months are type MM1 (or MV1), two thirds of sporadic CJD. MM2 cortical has large fused holes with coarse rims. Variant CJD and GSS have plaques, and VV1 strikes at about 44 years.', ['histo', 'types']),
  Q('prion', 2, 'In a cortical biopsy clear spaces surround the neurons and small vessels, and there is a row of holes under the pia. The neuropil between is solid. PrP stain is negative. What is it?', ['Edema or slow fixation', 'Early CJD', 'Status spongiosus', 'VPSPr'], 0, 'Holes that hug cells, vessels and pia are swelling or artifact. CJD holes lie in the neuropil itself. Status spongiosus shows ragged cavities in scar with neurons gone. VPSPr has true spongiform change and tiny PrP deposits.', ['budka']),
  Q('prion', 3, 'A 19-year-old man has depression, painful legs and later ataxia over 14 months. Brain shows round pink plaques with a dense core, each ringed by holes. What is the diagnosis?', ['Sporadic CJD with kuru plaques', 'Alzheimer disease of youth', 'GSS', 'Variant CJD'], 3, 'The ring of holes makes the plaque florid, and with this age it is variant CJD. Kuru plaques are smaller, sit in the cerebellar granular layer and lack the ring. GSS plaques have many centers. Alzheimer plaques stain for beta-amyloid, not PrP.', ['plaq', 'cdcv']),
  Q('prion', 4, 'An RT-QuIC run on CSF shows one of four wells rising above the cutoff at 40 hours. How is this read?', ['Positive, definite CJD', 'Not positive: at least two wells must pass', 'Positive for variant CJD only', 'Proof that the patient has no prion disease'], 1, 'The rule is two or more of four wells. One late well can be chance, so the test is repeated. Variant CJD is found poorly by this test (1 of 4), and no RT-QuIC result excludes prion disease.', ['quic']),
  Q('prion', 5, 'A 50-year-old woman dies after 15 months of insomnia, sweating and double vision. Cortex looks almost normal. Where should you look, and for what?', ['Occipital cortex, for small holes', 'Hippocampus, for tangles', 'Thalamus and inferior olive, for neuron loss and scar', 'Pons, for lost myelin and kept axons'], 2, 'Fatal insomnia, genetic or sporadic (MM2T), empties the thalamus and olive, often without holes and with a weak PrP stain. Occipital holes belong to MM1. The other two answers describe Alzheimer change and osmotic demyelination.', ['baia', 'histo']),
  Q('prion', 6, 'A 62-year-old man has codon 129 MV and protein type 2. Illness lasted 18 months. Which finding confirms the expected type?', ['Kuru plaques in the cerebellar granular layer', 'Florid plaques in the occipital cortex and the cerebellum', 'Lewy bodies in the nigra', 'Vacuoles in anterior horn cells'], 0, 'MV2K is defined by kuru plaques and runs for a mean of 17 months. Without them the other candidate is MM2 cortical-like disease with large fused holes. Florid plaques mean variant CJD, and the last two findings belong to other diseases.', ['histo', 'types']),
  Q('prion', 7, 'A biopsy is taken from a 58-year-old woman with fast dementia. Cortex shows CD8 and B cell cuffs, microglial nodules and no spongiform change. What follows?', ['Report probable CJD', 'Report early Alzheimer disease', 'Report normal aging', 'Stop the prion work-up and repeat in a year', 'Test for antibodies and viruses'], 4, 'Lymphocytes speak against a prion and for an encephalitis, which may respond to treatment. CJD has no cuffs. Waiting a year would waste the chance to treat.', ['cdccjd', 'auto']),
];
const priF = C('prion', [
  ['Spongiform change', 'Small round or oval holes in the neuropil, between cell bodies. Needs PrP stain or blot to mean prion disease.'],
  ['Status spongiosus', 'Ragged cavities in scarred tissue after heavy neuron loss. Not specific.'],
  ['Hole size in MM1 and in MM2 cortical', '2 to 5 micrometers, even; 15 to 20 micrometers, fused.'],
  ['Codon 129', 'A PRNP site coding for methionine or valine. MM, MV or VV; sorts sporadic CJD with protein type 1 or 2.'],
  ['Commonest type of sporadic CJD', 'MM1 or MV1: 65%, mean age 68, mean length 5 months.'],
  ['Kuru plaque', 'Small round plaque with a fringe, granular layer of the cerebellum, no ring of holes. Type MV2K and kuru.'],
  ['Florid plaque', 'Dense core, fibrils, ring of holes. Variant CJD.'],
  ['Fatal insomnia: where is the damage?', 'Thalamus and inferior olive: neurons lost, scar, few holes, weak PrP stain.'],
  ['RT-QuIC: when positive?', 'At least 2 of 4 wells above the mean of negatives plus 10 standard deviations.'],
  ['Probable sporadic CJD in life (CDC)', 'Neuropsychiatric disorder plus positive RT-QuIC.'],
]);
const priK: CaseFile[] = [
  K('prion', 1, 'Seventeen and failing', 'A 17-year-old boy: 9 months of low mood, then pain in the legs, unsteady gait and memory loss. He lived in the United Kingdom as a small child. Setting: 1999.', [
    step('MRI and CSF are back. What do the scans point to?', [['MRI', 'Both pulvinars brighter than the rest of the deep gray', 'high'], ['CSF cells', '1'], ['EEG', 'Slow, no periodic waves']], [
      ['-Herpes encephalitis', 'No cells in CSF, wrong place, far too slow.'],
      ['+Variant CJD', 'The pulvinar sign is seen in over 75%.'],
      ['-SSPE', 'The EEG would show periodic waves and the measles antibody would be high.']]),
    step('Which site outside the brain can show PrP in this disease?', [], [
      ['-Bone marrow', 'Not a diagnostic site.'],
      ['+Tonsil', 'Lymph tissue holds PrP in variant CJD, not in sporadic CJD.'],
      ['-Muscle fibers on routine H&E', 'Nothing would be seen.']]),
    step('He dies at 18. Cortex on H&E shows round pink bodies. Which detail decides?', [], [
      ['+A ring of holes round each plaque', 'That makes it florid.'],
      ['-Their pink color', 'All amyloid plaques are pink.'],
      ['-Their number in one low power field', 'Counts do not name the disease.']]),
    step('Stains.', [['PrP', 'Strong in plaques and in clusters not seen on H&E', 'high'], ['Beta-amyloid', 'Negative'], ['PRNP gene', 'No mutation; codon 129 MM']], [
      ['-Alzheimer disease of early onset', 'The beta-amyloid stain is negative.'],
      ['-GSS', 'No mutation, and the plaques have one center.'],
      ['+Variant CJD, definite', 'Florid and cluster plaques with PrP, right age, right exposure.']]),
    step('RT-QuIC on his CSF was negative. Does this fit?', [['RT-QuIC', '0 of 4 wells']], [
      ['-No, the diagnosis must be wrong', 'Tissue outranks the test.'],
      ['+Yes, the test found only 1 of 4 variant cases', 'It was built for sporadic CJD.'],
      ['-No, the sample was surely mixed up in the laboratory', 'There is a simpler reason.']]),
  ], 'Young, slow, psychiatric at the start: variant CJD. The florid plaque is the proof, and spinal fluid RT-QuIC is a poor test for it.', ['cdcv', 'plaq', 'quic']),
  K('prion', 2, 'Holes, but which holes?', 'A 67-year-old woman, 10 weeks from forgetting names to being mute and jerking. Autopsy is requested.', [
    step('What do you do before the autopsy starts?', [['RT-QuIC', '4 of 4 wells', 'high'], ['MRI', 'Bright cortical ribbon and caudate', 'high']], [
      ['-Treat it as any other brain', 'Prion tissue needs its own rules.'],
      ['+Follow the CDC page and call the prion center', 'They guide handling and ask for frozen tissue.'],
      ['-Cancel it: the test result makes the diagnosis certain', 'Type and gene are still open.']]),
    step('Cortex, H&E: round holes of 2 to 5 micrometers through all layers. They lie...', [], [
      ['+in the neuropil between cells', 'True spongiform change.'],
      ['-as halos round neurons and vessels', 'That would be swelling or fixation.'],
      ['-only under the pia', 'That would be artifact.']]),
    step('PrP stain: a faint even brown over the cortex. How do you read it?', [['PrP', 'Fine, dust-like'], ['CD3', 'No T cells']], [
      ['-Background, negative', 'Compare with a control: this is the synaptic pattern.'],
      ['-Plaque type', 'No round deposits.'],
      ['+Synaptic pattern', 'The commonest and the easiest to miss.']]),
    step('Blot and gene.', [['Protein type', '1'], ['Codon 129', 'MM'], ['PRNP', 'No mutation']], [
      ['-Genetic CJD', 'No mutation found.'],
      ['+Sporadic CJD, type MM1', 'Two thirds of sporadic cases fall in this group with MV1.'],
      ['-Variably protease-sensitive prionopathy', 'That gives a ladder of small fragments.']]),
    step('Her daughter asks about her own risk.', [], [
      ['-Half of the children will fall ill', 'True for a dominant mutation, not here.'],
      ['-She should have a spinal fluid RT-QuIC test every year from now on', 'There is no reason to test a well person.'],
      ['+No mutation was found, so this is not the inherited kind', 'The gene test was worth doing for this answer.']]),
  ], 'Place of the holes, pattern of the stain, type on the blot, codon and gene: five facts make a complete prion report.', ['histo', 'cdccjd', 'cdcic', 'types']),
];

const notConfirmed = [
  'Abscess stages by day come from dogs. In people they were matched to CT in 14 abscesses, six with tissue, and both papers were read only as abstracts.',
  'The HSV PCR figures (53 of 54), HSV antigen by time, CMV encephalitis figures, rabies histology figures, SSPE risk, West Nile and enterovirus A71 maps and the malaria autopsy figures were read in abstracts.',
  'The pooled accuracy of EBV DNA in spinal fluid (97% and 98%) is quoted in a 2016 paper from earlier studies. In the 22 patients of that paper the test was right in 73%.',
  'The pattern of Listeria brainstem infection is taken from 220 ruminants; the paper states that human lesions strongly resemble them.',
  'RT-QuIC results for rare types rest on very few samples: 9 MM2 cortical, 4 MM2 thalamic, 4 variant CJD, 2 fatal familial insomnia.',
  'On the virus map the depth of color is a teaching scale. Herpes, enterovirus A71, West Nile cord, CMV and rabies sites were checked at a source; the deep gray sites of West Nile, and the HIV and SSPE maps, rest on general textbook knowledge.',
  'General paresis could not be checked at a tissue source, so the site gives only tabes, gumma and where organisms are seen.',
  'Reported hyphal widths for Mucorales differ between tables (5 to 8 or 5 to 15 micrometers). The site uses the wider range.',
];

export const DOMAIN: Domain = {
  sources,
  topics: [bac, vir, fun, pri],
  questions: [...bacQ, ...virQ, ...funQ, ...priQ],
  flashcards: [...bacF, ...virF, ...funF, ...priF],
  cases: [...bacK, ...virK, ...funK, ...priK],
  notConfirmed,
};
