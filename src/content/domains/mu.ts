import type { CaseFile, CaseStep, Domain, Fact, Flashcard, Question, Source, Topic } from '../types';

// Muscle biopsy: how to read one, the inherited diseases, and the inflamed, poisoned and overfilled muscle.
const S = (id: string, label: string, year: number, url: string, note?: string): Source => ({ id: `mu-${id}`, label, year, url, ...(note ? { note } : {}) });
const F = (title: string, body: string, src: string[], extra: Pick<Fact, 'varies' | 'updated'> = {}): Fact => ({ title, body, src: src.map((s) => `mu-${s}`), ...extra });
const Q = (topic: string, n: number, stem: string, choices: string[], answer: number, why: string, src: string[]): Question => ({ id: `${topic}-${n}`, topic, stem, choices, answer, why, src: src.map((s) => `mu-${s}`) });
const C = (topic: string, cards: [string, string][]): Flashcard[] => cards.map(([front, back], i) => ({ id: `fc-${topic}-${i + 1}`, topic, front, back }));
type D = [string, string, ('high' | 'low')?];
/** A case step. The first letter of a choice marks it: "+" correct, "-" not. */
const step = (prompt: string, rows: D[], choices: [string, string][]): CaseStep => ({
  prompt, ...(rows.length ? { data: rows.map(([label, value, flag]) => ({ label, value, ...(flag ? { flag } : {}) })) } : {}),
  choices: choices.map(([t, feedback]) => ({ text: t.slice(1), feedback, ...(t[0] === '+' ? { correct: true } : {}) })),
});
const K = (topic: string, n: number, title: string, setting: string, steps: CaseStep[], takeaway: string, src: string[]): CaseFile => ({ id: `case-${topic}-${n}`, topic, title, setting, steps, takeaway, src: src.map((s) => `mu-${s}`) });

const sources: Source[] = [
  S('joyce', 'Joyce NC and others. Muscle biopsy evaluation in neuromuscular disorders. Phys Med Rehabil Clin N Am 2012', 2012, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4590778', 'review'),
  S('nix', 'Nix JS, Moore SA. What every neuropathologist needs to know: the muscle biopsy. J Neuropathol Exp Neurol 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7304986', 'review'),
  S('advice', 'Muscle biopsy: essential diagnostic advice for pathologists. Surg Exp Pathol 2021', 2021, 'https://link.springer.com/article/10.1186/s42047-020-00085-w', 'review'),
  S('lawlor', 'Lawlor MW and others. Establishment of normal myofiber size distribution in children and young adults. J Neuropathol Exp Neurol 2025', 2025, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12713552'),
  S('histo', 'Histological and histochemical changes: fiber size factors after Brooke and Engel 1969', 2016, 'https://musculoskeletalkey.com/histological-and-histochemical-changes/', 'textbook chapter on a web library; the 1969 paper was not open'),
  S('lexell', 'Lexell J and others. Growth and development of human muscle: whole vastus lateralis from childhood to adult age. Muscle Nerve 1992', 1992, 'https://doi.org/10.1002/mus.880150323', 'abstract only'),
  S('barresi', 'Barresi R. From proteins to genes: immunoanalysis in the diagnosis of muscular dystrophies. Skelet Muscle 2011', 2011, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3156647', 'review'),
  S('potter', 'Potter SN and others. Age-related blood levels of creatine kinase-MM in newborns and patients with Duchenne muscular dystrophy. Int J Neonatal Screen 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11203585/'),
  S('bladen', 'Bladen CL and others. The TREAT-NMD DMD global database: more than 7,000 DMD mutations. Hum Mutat 2015', 2015, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4405042'),
  S('frame', 'Aartsma-Rus A and others. Entries in the Leiden DMD mutation database: an overview of mutation types and paradoxical cases that confirm the reading-frame rule. Muscle Nerve 2006', 2006, 'https://doi.org/10.1002/mus.20586', 'abstract only'),
  S('grdmd', 'GeneReviews. Dystrophinopathies', 2022, 'https://www.ncbi.nlm.nih.gov/books/NBK1119/'),
  S('wudmd', 'Washington University Neuromuscular Disease Center. Duchenne muscular dystrophy pathology', 2024, 'https://neuromuscular.wustl.edu/pathol/dmdpath.htm', 'online reference'),
  S('cinrg', 'McDonald CM and others. Long-term effects of glucocorticoids on function, quality of life, and survival in Duchenne muscular dystrophy. Lancet 2018', 2018, 'https://doi.org/10.1016/S0140-6736(17)32160-8', 'abstract only'),
  S('szabo', 'Szabo SM and others. The clinical course of Duchenne muscular dystrophy in the corticosteroid treatment era. Orphanet J Rare Dis 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8141220', 'systematic review'),
  S('elev', 'FDA. New safety warning and revised indication for Elevidys, November 14, 2025', 2025, 'https://www.fda.gov/news-events/press-announcements/fda-approves-new-safety-warning-and-revised-indication-limits-use-elevidys-following-reports-fatal'),
  S('givi', 'FDA approves givinostat for Duchenne muscular dystrophy, March 2024', 2024, 'https://www.fda.gov/news-events/press-announcements/fda-approves-nonsteroidal-treatment-duchenne-muscular-dystrophy'),
  S('vamo', 'AJMC. FDA approves vamorolone to treat Duchenne muscular dystrophy, November 2023', 2023, 'https://www.ajmc.com/view/fda-approves-vamorolone-to-treat-duchenne-muscular-dystrophy', 'news report'),
  S('ajmc', 'AJMC. Evidence-based treatment guidelines and advances in therapeutic agents for Duchenne muscular dystrophy', 2026, 'https://www.ajmc.com/view/evidence-based-treatment-guidelines-and-advances-in-therapeutic-agents', 'review used for the status of the exon skippers'),
  S('lgmd', 'Angelini C. LGMD. Identification, description and classification. Acta Myol 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7783424/', 'review that prints the 2017 names'),
  S('bbp', 'NeurologyLive. FDA approves BBP-418 for limb-girdle muscular dystrophy type 2I/R9, November 2026', 2026, 'https://www.neurologylive.com/view/fda-approves-bbp-418-first-treatment-limb-girdle-muscular-dystrophy-type-2i-r9', 'news report'),
  S('podm', 'PathologyOutlines. Myotonic dystrophy', 2023, 'https://pathologyoutlines.com/topic/musclemyotonicdystrophy.html', 'online pathology reference'),
  S('pofsh', 'PathologyOutlines. Facioscapulohumeral muscular dystrophy', 2023, 'https://pathologyoutlines.com/topic/muscleFSH.html', 'online pathology reference'),
  S('cong', 'Papadimas GK and others. Update on congenital myopathies in adulthood. Int J Mol Sci 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7279481', 'review'),
  S('riazi', 'Riazi S and others. Malignant hyperthermia in the post-genomics era. Anesthesiology 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5726912', 'review'),
  S('sma', 'Cure SMA. Update on the birth prevalence of spinal muscular atrophy', 2024, 'https://www.curesma.org/cure-sma-publishes-update-on-the-birth-prevalence-of-spinal-muscular-atrophy-sma/', 'summary of the screening data by the patient organization'),
  S('utah', 'Wong KN and others. A five-year review of newborn screening for spinal muscular atrophy in the state of Utah. Int J Neonatal Screen 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11270276'),
  S('itv', 'FDA approves gene therapy for spinal muscular atrophy (onasemnogene for spinal injection), November 24, 2025', 2025, 'https://www.fda.gov/news-events/press-announcements/fda-approves-gene-therapy-treatment-spinal-muscular-atrophy'),
  S('apit', 'FDA approves first therapy to target muscle loss in spinal muscular atrophy, September 2026', 2026, 'https://www.fda.gov/drugs/news-events-human-drugs/fda-approves-first-therapy-target-muscle-loss-spinal-muscular-atrophy'),
  S('uruha', 'Uruha A and others. Sarcoplasmic MxA expression: a valuable marker of dermatomyositis. Neurology 2017', 2017, 'https://doi.org/10.1212/WNL.0000000000003568', 'abstract only'),
  S('enmcdm', '239th ENMC workshop: classification of dermatomyositis, full report', 2020, 'https://www.enmc.org/wp-content/uploads/2024/05/Full-report-WS-239.pdf'),
  S('tanboon', 'Tanboon J and others. Dermatomyositis: muscle pathology according to antibody subtypes. Neurology 2022', 2022, 'https://doi.org/10.1212/WNL.0000000000013176', 'abstract only'),
  S('path23', 'Nelke C and others. Complement and MHC patterns can provide the diagnostic framework for inflammatory neuromuscular diseases. Acta Neuropathol 2024', 2024, 'https://link.springer.com/article/10.1007/s00401-023-02669-8', 'review'),
  S('gao', 'Gao AF and others. A 45-year-old woman with rash and severe weakness. Brain Pathol 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8028587', 'single case with review'),
  S('imnm', 'Pinal-Fernandez I and others. Immune-mediated necrotizing myopathy. Curr Rheumatol Rep 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6019613/', 'review'),
  S('kidhm', 'Mohassel P, Mammen AL. Anti-HMGCR myopathy. J Neuromuscul Dis 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5836404', 'review'),
  S('ibm24', '272nd ENMC workshop: ten years of progress in inclusion body myositis, revised criteria', 2024, 'https://www.enmc.org/wp-content/uploads/2024/05/272th-ENMC-International-workshop-10-Years-of-progress-revision.pdf'),
  S('nelke', 'Nelke C and others. Inclusion body myositis and associated diseases. Acta Neuropathol Commun 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9164382', 'review'),
  S('eular', 'Lundberg IE and others. 2017 EULAR/ACR classification criteria for idiopathic inflammatory myopathies', 2017, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5846474'),
  S('brepo', 'FDA approves first oral drug indicated to treat dermatomyositis in adults, August 27, 2026', 2026, 'https://www.fda.gov/news-events/press-announcements/fda-approves-first-oral-drug-indicated-treat-dermatomyositis-adults'),
  S('jdmscore', 'Varsani H and others. Validation of a score tool for measurement of histological severity in juvenile dermatomyositis. Ann Rheum Dis 2015', 2015, 'https://ard.bmj.com/content/74/1/204.full'),
  S('tri', 'Tubuloreticular inclusions in juvenile dermatomyositis: a diagnostically useful marker? Pediatr Rheumatol 2014', 2014, 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4184357/', 'meeting abstract'),
  S('mitot', 'Criteria for ragged red and COX-negative fibers by age (table 8). Surg Exp Pathol 2021', 2021, 'https://surgexppathol.biomedcentral.com/articles/10.1186/s42047-020-00085-w/tables/8'),
  S('mitokid', 'Myopathology of adult and paediatric mitochondrial diseases. J Clin Med 2017', 2017, 'https://discovery-pp.ucl.ac.uk/10095630/1/Myopathology%20of%20Adult%20and%20Paediatric%20Mitochondrial%20Diseases.pdf', 'review'),
  S('tk2', 'NeurologyLive. FDA approves doxecitine and doxribtimine for thymidine kinase 2 deficiency, November 2025', 2025, 'https://www.neurologylive.com/view/fda-approves-doxecitine-doxribtimine-combination-therapy-first-treatment-thymidine-kinase-2-deficiency', 'news report'),
  S('fore', 'Kazemi-Esfarjani P and others. A nonischemic forearm exercise test for McArdle disease. Ann Neurol 2002', 2002, 'https://doi.org/10.1002/ana.10263', 'abstract only'),
  S('fore15', 'Hogrel JY and others. Diagnostic power of the non-ischaemic forearm exercise test in detecting glycogenosis type V. Eur J Neurol 2015', 2015, 'https://doi.org/10.1111/ene.12685', 'abstract only'),
  S('mcard', 'Taylor RL and others. Clinical utility gene card for McArdle disease. Eur J Hum Genet 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5945672'),
  S('pompe', 'GeneReviews. Pompe disease', 2023, 'https://www.ncbi.nlm.nih.gov/books/NBK1261/'),
  S('lipid', 'Liang WC, Nishino I. State of the art in muscle lipid diseases. Acta Myol 2010', 2010, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3040591', 'review'),
  S('icu', 'Marrero HDJG and others. Neurogenic vs. myogenic origin of acquired muscle paralysis in intensive care unit patients. Diagnostics 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7698781'),
];

/* ═════════════ 1. Reading a muscle biopsy ═════════════ */
const R = 'muscle-reading';
const reading: Topic = {
  id: R, name: 'Reading a muscle biopsy', short: 'Reading', pillar: 'muscle', hue: 325, icon: 'Activity',
  oneLiner: 'Same fibers, many stains: who is small, who is dead, who changed type, and whether the nerve or the muscle is at fault.',
  bigIdeas: [
    'The diagnosis is half made before the microscope: the right muscle, frozen fast, cut truly across.',
    'A motor nerve cell decides the type of every fiber it owns. That is why type maps show nerve disease.',
    'Ask where the small fibers are. Scattered, in groups, at the bundle edge, or all of one type: each place has its own short list.',
    'Dead and regenerating fibers, splitting and scar speak for muscle. Grouped types of both kinds speak for nerve.',
    'A child has small fibers because a child is small. Use the norm for the age, or every toddler looks atrophic.',
  ],
  tools: ['fiber-lab', 'nerve-or-muscle', 'regrouping', 'fiber-size'],
  facts: [
    F('Words this topic uses', '- Fiber: one muscle cell, long as a thread, polygonal when cut across\n- Fascicle: a bundle of fibers. Endomysium lies between fibers, perimysium between bundles\n- Motor unit: one motor nerve cell with all the fibers it drives\n- Type 1: slow, rich in mitochondria and fat. Type 2A: fast, mixed. Type 2X: fast, runs on glycogen (older reports say 2B)\n- Atrophy: smaller than before. Hypotrophy: never grew\n- Lesser diameter: the shortest width of a fiber, which a slanted cut does not change', ['joyce', 'nix', 'histo']),
    F('Which muscle', 'Pick a muscle that is weak but not finished. Strength of 4 out of 5 is often enough. At 3 out of 5 the muscle may already be scar and fat. Avoid the side where the EMG needle went in: its inflammation can last 4 to 6 weeks. Quadriceps, deltoid and biceps have the best norms.', ['joyce', 'advice', 'histo']),
    F('From the theater to the freezer', '- Take a strip about 1 cm long and 0.5 cm thick, along the fibers\n- Wrap it in lightly moist gauze, in a closed tube, on wet ice. Never soak it in saline\n- Freeze in isopentane cooled by liquid nitrogen to -155 to -160 °C\n- Keep small pieces aside: glutaraldehyde for electron microscopy, frozen tissue for enzyme and gene tests\nEnzyme stains work only on unfixed frozen tissue. Formalin ends them.', ['joyce', 'nix', 'advice']),
    F('Normal muscle under the microscope', 'Polygonal fibers of one size packed like a mosaic, hardly any space between them. Flat nuclei sit at the edge. Inner nuclei appear in only about 3 to 5% of fibers. Type 1 and type 2 are mixed like a checkerboard. In the adult quadriceps type 1 made up 36% in men and 39% in women.', ['joyce', 'histo']),
    F('The stain list and what each one answers', '- H&E: size, nuclei, death, regeneration, inflammation\n- Gomori trichrome: ragged red fibers, rods, vacuole rims\n- NADH, SDH, COX: the network and the mitochondria\n- ATPase: fiber types\n- PAS and oil red O: glycogen and fat\n- Acid phosphatase: lysosomes and macrophages\n- Alkaline phosphatase: regeneration and active perimysium\n- Antibodies: membrane proteins, MHC class I, C5b-9, MxA, p62', ['nix', 'advice', 'joyce']),
    F('ATPase, the switch that confuses everyone', 'Myosin types survive different acids.\n- pH 9.4: type 1 light, type 2 dark\n- pH 4.3: type 1 dark, type 2 light\n- pH 4.6: type 1 dark, 2A light, 2X in between\nThe middle pH is the only one that splits 2A from 2X. Many laboratories now use antibodies to slow and fast myosin instead.', ['joyce', 'nix']),
    F('Nerve at fault: the order of events', '1. Fibers that lose their nerve shrink and get squeezed into small angles. Both types are hit.\n2. Target fibers appear: pale center, dark ring, normal rim on NADH, mostly type 1.\n3. Neighboring nerves sprout and adopt the orphans. The adopted fiber takes the type of its new owner, so same-type groups form.\n4. The overloaded owner dies. A whole group shrinks together: group atrophy.\nOnly groups of both types prove this. A group of type 1 alone can be type 1 predominance.', ['nix', 'histo', 'joyce']),
    F('Muscle at fault', '- Fibers die singly: pale and glassy, then full of macrophages\n- Regenerating fibers: blue cell body, large pale nuclei, embryonic myosin positive\n- Round fibers of very mixed size, splitting, inner nuclei\n- Collagen between the fibers, later fat\nNeonatal myosin also marks denervated fibers, so use the embryonic antibody to prove regeneration.', ['nix', 'joyce', 'barresi']),
    F('Inner nuclei are a clue, not a verdict', 'Inner nuclei rise in many myopathies, and in long-standing nerve disease too. They are normal near the tendon, where fibers also split and collagen increases. Read the edge of the block before you call a dystrophy.', ['nix', 'joyce']),
    F('Small type 2 fibers only', 'Selective type 2 atrophy is the commonest abnormal finding with the least to say. It goes with steroids, disuse, weight loss and age. In steroid myopathy it is the typical picture, and CK stays normal. It rules nothing out, so look on for a second problem.', ['advice', 'histo', 'nix']),
    F('Measure it', '- Atrophy factor: give each fiber 1 to 4 points for every 10 µm it falls short of the lower limit (40 µm in men, 30 in women), divide by all fibers, times 1000\n- Hypertrophy factor: the same above 80 µm in men, 70 in women\n- Variability: standard deviation times 1000 over the mean. Normal is under 250\n- Upper limits in the vastus, men, type 1: 150 and 150\n- Type 1 predominance: over 55%. Type 2 predominance: over 80%', ['histo']),
    F('Children: the norm moves every year', 'In 349 normal biopsies the mean lesser diameter was about 12 µm in the first 3 months, 15 at 1 year, 23 at 3, 34 at 7 and about 50 at 13 to 15. Boys and girls part ways only at about 15. In young men of 22 to 25 it reached 58 µm, in women 50. The share of type 2 in the vastus also rises, from about 35% at age 5 to 50% at 20.', ['lawlor', 'lexell'], { updated: 'Updated 2025' }),
    F('Artifacts and what the report must say', '- Ice crystals: clear holes in every fiber, worst in the middle. Thawing and refreezing can rescue the block\n- Slanted cut: long fibers with normal width. Trust the lesser diameter\n- Contraction bands at the cut ends: handling, not disease\nThe report names the muscle and side, adequacy, size and type pattern, death and regeneration, scar and fat, inflammation and where, every stain that was done with its control, and one line that answers the question asked.', ['nix', 'advice', 'joyce']),
  ],
  traps: [
    'Calling every biopsy with inner nuclei a myopathy. The tendon junction does it in healthy muscle.',
    'Reading one patch of type 1 fibers as reinnervation. You need groups of both types.',
    'Measuring the long diameter of fibers cut at a slant and calling them large.',
    'Using adult limits for a 4-year-old. A mean of 27 µm is normal at that age.',
    'Taking the biopsy from the muscle that had the EMG needle and reporting myositis.',
    'Putting the whole sample in formalin. Enzyme stains are then lost for good.',
  ],
};
const rQ: Question[] = [
  Q(R, 1, 'A 62-year-old man has wasting of one leg. ATPase 9.4 shows a field of 40 pale fibers next to a field of 35 dark fibers. All fibers have normal size. What happened?', ['Loss of type 2 fibers through disuse', 'Steroid effect on fast fibers', 'Neighboring nerves adopted orphaned fibers', 'A congenital shift of the whole muscle to one type'], 2, 'Groups of both types mean that sprouting nerves took over fibers that had lost their own nerve cell, and each fiber took the type of its new owner. Steroids and disuse shrink type 2 fibers but leave the checkerboard in place. A congenital shift makes one type dominate everywhere and would not give neat groups of both.', ['histo', 'nix']),
  Q(R, 2, 'A surgeon asks how to send a muscle biopsy from the next town, one hour away. What do you answer?', ['Lightly moist gauze in a closed container on wet ice', 'In a jar of saline at room temperature, filled to the top', 'In formalin, since the trip is long', 'On dry ice, so that it freezes slowly'], 0, 'Moist gauze in a closed container on wet ice keeps the enzymes alive and the fibers free of swelling. Saline soaks the tissue and ruins the shape. Formalin ends the enzyme stains, and slow freezing on dry ice fills the fibers with ice crystal holes.', ['joyce', 'nix', 'advice']),
  Q(R, 3, 'A 4-year-old with a mild delay has a vastus biopsy. Polygonal fibers, checkerboard, mean lesser diameter 27 µm. A trainee writes "diffuse atrophy". What is right?', ['Atrophy, since the lower adult limit is 40 µm', 'Type 2 atrophy, since children lack type 1', 'Denervation, since all fibers are small', 'A normal size for the age'], 3, 'The mean at 4 years was 26.5 µm in girls and 27.3 in boys among normal biopsies, so this child is exactly average. The 40 µm limit belongs to adult men. Small fibers from nerve loss are scattered or grouped among larger ones, not uniform.', ['lawlor', 'histo']),
  Q(R, 4, 'NADH shows fibers with three zones: a pale center, a dark ring and a normal rim. They are mostly type 1. Small dark angular fibers lie between them. What is the best reading?', ['Central core disease', 'Recent loss of nerve supply', 'Mitochondrial myopathy', 'Ring fibers of myotonic dystrophy'], 1, 'Three zones make a target, and targets with angular fibers go with denervation. A core has two zones and runs the whole length of the fiber in nearly all type 1 fibers, without angular atrophy. Mitochondrial disease piles stain up at the edge. Ring fibers show myofibrils running round the fiber.', ['nix', 'cong']),
  Q(R, 5, 'A 55-year-old woman on prednisone for a year is newly weak. CK is normal. ATPase 9.4: the dark fibers are small, the pale ones normal. H&E shows no dead fibers. How do you word the result?', ['Active myositis, treat harder', 'Neurogenic change with reinnervation of the fast fibers', 'Type 2 atrophy: fits steroids, but unspecific', 'Normal muscle'], 2, 'Small dark fibers at pH 9.4 are type 2, and type 2 atrophy is the usual picture of steroid myopathy. It also follows disuse and weight loss, so the report must say that it is unspecific. Active myositis would show dead fibers or MHC class I. Nerve disease would hit both types.', ['advice', 'joyce']),
  Q(R, 6, 'One edge of a deltoid biopsy shows many inner nuclei, split fibers and more collagen. The rest is normal. What explains it best?', ['The fibers end in tendon there', 'An early limb-girdle dystrophy', 'Old polio', 'A freezing artifact'], 0, 'Inner nuclei, splitting and collagen are normal where fibers meet the tendon. A dystrophy does not stop at one edge of the block. Old polio leaves groups and group atrophy, and freezing leaves clear holes, not nuclei.', ['nix']),
  Q(R, 7, 'You measure 10 fibers from a 40-year-old man: one is 35 µm, one 25 µm, the rest lie between 50 and 70. What is the atrophy factor?', ['100', '200', '30', '300'], 3, 'The 35 µm fiber misses the 40 µm limit by less than 10 and counts 1. The 25 µm fiber misses it by 15 and counts 2. That is 3 points over 10 fibers, times 1000: 300. The answer 200 forgets the weights, and 100 would be the result with the limit for women, 30 µm.', ['histo']),
];
const rC = C(R, [
  ['Motor unit', 'One motor nerve cell with all the fibers it drives. All of them share one type.'],
  ['ATPase at pH 9.4', 'Type 1 light, type 2 dark. At 4.3 it is the other way round.'],
  ['Which pH splits 2A from 2X?', '4.6: type 1 dark, 2A light, 2X in between.'],
  ['Lesser diameter', 'The shortest width of a fiber. A slanted cut does not change it.'],
  ['Target fiber', 'Three zones on NADH: pale center, dark ring, normal rim. Denervation, mostly in type 1.'],
  ['Proof of reinnervation', 'Groups of both fiber types. One type alone is not enough.'],
  ['Variability coefficient', 'Standard deviation x 1000 / mean. Normal is under 250.'],
  ['Selective type 2 atrophy', 'Steroids, disuse, weight loss, age. Common and unspecific.'],
  ['Regenerating fiber', 'Blue cell body, large pale nuclei, embryonic myosin positive.'],
  ['Mean fiber width at birth, 7 years, young man', 'About 12, 33 and 58 µm.'],
]);
const rK: CaseFile[] = [
  K(R, 1, 'The thin leg', 'A 58-year-old man has had a weak left foot for 2 years. It now spreads to the thigh. Reflexes are brisk. CK 410 U/L. EMG on the left side.', [
    step('Which muscle do you suggest for the biopsy?', [['Left vastus', 'strength 4 of 5, EMG needle 1 week ago'], ['Right vastus', 'strength 4 of 5, no needle'], ['Left tibialis anterior', 'strength 2 of 5', 'low']], [
      ['-Left vastus, since the disease started on that side', 'The needle was there a week ago. Its inflammation can last 4 to 6 weeks.'],
      ['-Left tibialis anterior, since it is the weakest muscle', 'At 2 of 5 you will find scar and fat and learn little.'],
      ['+Right vastus', 'Right. Weak but not finished, and no needle track.']]),
    step('H&E: clusters of 10 to 20 tiny fibers, some reduced to clumps of nuclei, beside clusters of full-sized fibers. Few dead fibers. Which stain comes next?', [['Small fibers', 'in groups', 'high'], ['Dead fibers', '2 in the whole section']], [
      ['+ATPase or slow and fast myosin', 'Right. The type map shows whether the groups share a type.'],
      ['-Dystrophin', 'A dystrophy gives scattered dead and regenerating fibers, not neat groups.'],
      ['-Congo red', 'Amyloid sits in vessels and round fibers. Nothing here asks for it.']]),
    step('ATPase 9.4: large fields of pale fibers and large fields of dark fibers. Small groups occur in both. What does it mean?', [['Groups', 'type 1 and type 2', 'high'], ['Checkerboard', 'lost', 'low']], [
      ['-Type 1 predominance, as seen in many congenital myopathies', 'That needs more than 55% type 1 everywhere, without large groups of type 2.'],
      ['+Loss of nerve, adoption by neighbors, and a second loss', 'Right. Grouping shows the adoption. Group atrophy shows that the adopting cells are dying too.'],
      ['-Selective type 2 atrophy', 'Both types are small here.']]),
    step('How do you word the conclusion?', [], [
      ['+Chronic neurogenic change with active loss. It fits motor neuron disease but does not name it', 'Right. The muscle shows that the nerve is failing. Site and cause come from the clinic and the EMG.'],
      ['-Amyotrophic lateral sclerosis, definite, since the change is active, spreading and affects both fiber types', 'The tissue cannot separate motor neuron disease from other motor nerve loss.'],
      ['-Chronic myopathy with fiber atrophy', 'No scar, no regeneration, no splitting. The pattern belongs to nerve.']]),
  ], 'Groups of both types plus group atrophy mean nerve loss that adopted once and is failing again. The biopsy gives the level, not the name.', ['advice', 'joyce', 'histo', 'nix']),
  K(R, 2, 'Too small, or just small?', 'A 7-year-old boy tires on stairs. CK 140 U/L. A vastus biopsy went to a laboratory that mostly reads adults. The first report says "marked diffuse fiber atrophy".', [
    step('You receive the slides. What do you check first?', [['Mean lesser diameter', '33 µm'], ['Adult lower limit for men', '40 µm']], [
      ['-The dystrophin stain', 'Useful later if the muscle looks sick. First decide whether the size is abnormal at all.'],
      ['+The normal size for a 7-year-old', 'Right. In normal boys of 7 the mean was 33.2 µm, with 19 to 54 µm between the 5th and 95th centile.'],
      ['-The adult atrophy factor', 'It is built on adult limits. Every healthy child would fail it.']]),
    step('H&E: polygonal fibers, flat nuclei at the edge, no dead fiber, no collagen between fibers. Some fibers hold clear slit-like holes, most of them in the middle of the block. What are the holes?', [['Holes', 'all fiber types, center of the block'], ['PAS and oil red O in the holes', 'negative']], [
      ['-Vacuoles that held glycogen', 'Glycogen would be magenta on PAS.'],
      ['-Rimmed vacuoles', 'They have a granular rim and sit in single fibers.'],
      ['+Ice crystals', 'Right. Slow freezing. Thawing and refreezing the block can help.']]),
    step('ATPase: a fine checkerboard, type 2 about 40%. Anything wrong?', [['Type 2 share', '40%']], [
      ['+No. The type 2 share rises from about 35% at 5 years to 50% at 20', 'Right. In children the vastus leans to type 1.'],
      ['-Type 1 predominance, so suspect a congenital myopathy', 'Predominance starts at more than 55% and in this muscle 60% type 1 is usual at this age. Nothing else fits: no cores, rods or central nuclei.'],
      ['-Type 2 atrophy', 'The fibers of both types have the same size.']]),
    step('Your report line?', [], [
      ['-Mild myopathic change, clinical correlation advised', 'Nothing in the slide supports it. A vague phrase can follow a child for years.'],
      ['-Atrophy of both fiber types, probably from disuse; repeat the biopsy in one year', 'The size is average for the age.'],
      ['+Normal muscle for a 7-year-old; freezing artifact; no feature of dystrophy', 'Right. Say what is normal, name the artifact, and answer the question.']]),
  ], 'Children need their own norms. A mean of 33 µm is atrophy in a man and average in a boy of 7.', ['lawlor', 'nix', 'lexell', 'histo']),
];

/* ═════════════ 2. Dystrophies, congenital myopathies, SMA ═════════════ */
const Y = 'dystrophy';
const dystrophy: Topic = {
  id: Y, name: 'Dystrophies, congenital myopathies and SMA', short: 'Inherited', pillar: 'muscle', hue: 262, icon: 'Dna',
  oneLiner: 'A chain of proteins holds the fiber together. Find the missing link on the slide, then prove it in the gene.',
  bigIdeas: [
    'Dystrophin ties the inner skeleton to the membrane. Without it, each contraction tears the fiber a little.',
    'A deletion that breaks the reading frame gives Duchenne. One that keeps it gives Becker. About 7 to 9% break this rule.',
    'Stain several links at once. When one is lost, its neighbors often fade with it.',
    'Dystrophy means death, repair and scar. Congenital myopathy means a wrong build: cores, rods or central nuclei, with little death.',
    'Genes come first now. The biopsy is for the unclear variant, the negative panel and the question of how much protein is left.',
  ],
  tools: ['membrane-chain', 'frame-rule', 'dmd-years', 'congenital-trio'],
  facts: [
    F('Words this topic uses', '- Dystrophy: inherited loss of muscle with death, regeneration and scar\n- Congenital myopathy: a building fault, often from birth, named after what the fiber shows\n- Dystrophin: the 79-exon protein under the membrane\n- Reading frame: bases are read in threes; lose a number that three does not divide, and the rest turns to nonsense\n- Revertant fiber: a rare fiber in Duchenne that makes some dystrophin again\n- Mosaic: positive and negative fibers side by side, as in carriers\n- Secondary loss: a healthy protein that fades because its partner is gone', ['barresi', 'grdmd', 'cong']),
    F('The chain from inside to outside', 'Actin, dystrophin, then beta-dystroglycan through the membrane, alpha-dystroglycan outside, and laminin alpha 2 (merosin) in the basement membrane. Four sarcoglycans brace it from the side. Alpha-dystroglycan holds on only through its sugar chains. Dysferlin sits in the membrane too, but its work is to mend holes. Collagen VI is the mesh outside.', ['barresi', 'lgmd']),
    F('Duchenne and Becker under the microscope', '- Scattered dead fibers, often in small clusters, and blue regenerating clusters\n- Opaque fibers: round, dark, overcontracted\n- Round fibers of very mixed size\n- Collagen between fibers, already raised at 2 years, later fat\n- Inflammatory cells where fibers die: do not call it myositis\nBecker shows the same at a slower pace, with more splitting, inner nuclei and large fibers.', ['wudmd', 'barresi', 'nix']),
    F('Dystrophin stains: read them like this', '- Duchenne: absent with all antibodies, utrophin up, sarcoglycans reduced. A few revertant fibers are allowed\n- Becker: pale, broken, or missing with one antibody only\n- Carrier: mosaic\n- Built-in control: spectrin. If it is weak, the membrane is damaged and no loss can be called\nUse antibodies to the start, the middle and the end of the protein. One antibody alone can miss Becker, or make Becker look like Duchenne.', ['barresi', 'wudmd']),
    F('The frame rule in numbers', 'Of 7,149 mutations, 68% were large deletions, 11% duplications and 20% small changes. In all, 7% did not follow the frame rule. An older database of more than 4,700 put agreement at 91%. Loss of walking sorts the patients: before 13 is Duchenne, after 16 is Becker, in between is intermediate.\nDuchenne affects about 1 in 5,000 boys born alive.', ['bladen', 'frame', 'grdmd', 'potter']),
    F('Drugs the gene test opens in Duchenne', '- Exon skippers, by the exon they hide: 51 (14% of all mutations), 53 (10%), 45 (9%). All are still under accelerated approval\n- Delandistrogene gene transfer: since November 14, 2025 only for boys who walk, 4 years and older, with a boxed warning for liver failure. Not with deletions in exon 8 or 9\n- Givinostat: 6 years and older, any mutation. Four stairs slowed by 1.25 s against 3.03 s on placebo over 18 months\n- Vamorolone: a steroid, 2 years and older', ['ajmc', 'bladen', 'elev', 'givi', 'vamo'], { updated: 'Updated December 2026' }),
    F('Outcome in Duchenne', 'In 440 patients followed for up to 10 years, steroids for a year or more delayed the loss of milestones by 2.1 to 4.4 years. Deaths: 28 of 311 (9%) of those treated, 11 of 58 (19%) of those not. Across studies walking ended at a median of 10 years in mixed groups and 12 to 16 with steroids. Cardiomyopathy reached 23 to 70% by age 15 and 68 to 93% by 20.', ['cinrg', 'szabo']),
    F('Limb-girdle dystrophies: names and stains', 'D means dominant, R recessive, then a number.\n- R1 calpain 3: stain unreliable, go to the gene\n- R2 dysferlin: membrane stain lost, often inflamed, easily called myositis\n- R3 to R6 sarcoglycans: all four fade together\n- R9 FKRP: the sugar on alpha-dystroglycan is thin\n- R12 anoctamin 5: gene only\nBBP-418 was approved on November 23, 2026 for R9, from 30 kg body weight. In patients the sugar-coated alpha-dystroglycan was 23 to 45% of normal.', ['lgmd', 'barresi', 'bbp'], { updated: 'Updated November 2026' }),
    F('FSHD and myotonic dystrophy', '- FSHD: 95% have 1 to 10 repeat units at the end of chromosome 4. Lobulated and moth-eaten fibers, angular fibers, and sometimes so much inflammation that it copies myositis. MHC class I is usually not diffuse\n- Myotonic dystrophy type 1: over 50 CTG repeats in DMPK. Many inner nuclei in rows, type 1 atrophy, ring fibers, clumps of nuclei\n- Type 2: CCTG repeat in CNBP. Type 2 atrophy with tiny clumped fibers\nAll three are proven by a blood test, not by biopsy.', ['pofsh', 'podm']),
    F('Congenital myopathies: three builds', '- Cores: a zone without oxidative enzymes. Central core runs the length of type 1 fibers and goes with dominant RYR1. Many small cores: recessive RYR1, SELENON\n- Rods: dark red grains on trichrome, made of Z-disc material. NEB in over half, then ACTA1\n- Central nuclei: a row of single nuclei. MTM1 in boys (small round fibers, or a necklace), DNM2 with spokes on NADH, also BIN1 and RYR1\n- Type disproportion: type 1 fibers at least 35 to 40% smaller than type 2', ['cong', 'nix'], { varies: true }),
    F('Cores and the anesthetist', 'Some RYR1 variants carry a risk of malignant hyperthermia: a runaway heat reaction to inhaled anesthetics and succinylcholine. Not every core variant does. Until the variant is settled, treat the patient as at risk. Put it in the report when you see cores.', ['riazi', 'cong']),
    F('Spinal muscular atrophy', 'A nerve cell disease: SMN1 is lost, and the number of SMN2 copies sets the pace. Tissue: fields of tiny round fibers of both types beside groups of large type 1 fibers. Nobody should need this biopsy now. All US newborns are screened since January 2024. Screening found 1 in 14,694 births (425 babies in 30 states). SMN2 copies: one 5%, two 49%, three 33%, four or more 13%.', ['nix', 'sma', 'utah'], { updated: 'Updated 2024' }),
    F('SMA treatment now', 'Three ways to raise SMN came first: nusinersen, risdiplam and onasemnogene. Spinal onasemnogene was approved on November 24, 2025 for age 2 and older. Apitegromab, which acts on muscle by blocking myostatin, followed in September 2026 for patients of 2 and older on SMN2 treatment: 34.2% against 13.5% gained a meaningful step.', ['itv', 'apit'], { updated: 'Updated September 2026' }),
    F('Children: who still gets a biopsy', '- High CK and weakness: dystrophin gene test first, deletions and duplications, then sequencing\n- CK in a healthy newborn is high on day 1 (peak at 13 to 24 hours) and low from day 4. Repeat a high screen after 72 hours\n- Floppy baby: SMA test, myotonic dystrophy in the mother and child, then a gene panel\n- Biopsy when the variant is unclear, the panel is empty, or treatment depends on the protein\nReport: size for the age, death and repair, scar, every membrane protein with its control, and the gene to test.', ['potter', 'nix', 'barresi', 'grdmd']),
  ],
  traps: [
    'Calling dysferlin disease or FSHD "polymyositis" because of the inflammation. Steroids then fail for years.',
    'Reading dystrophin loss without a spectrin control.',
    'Taking a few positive fibers in Duchenne for Becker. Revertant fibers are single or in tiny clusters.',
    'Sending a boy with CK 20,000 for a biopsy before the gene test.',
    'Calling fiber type disproportion a diagnosis. Look for rods, cores and central nuclei, and test the genes.',
    'Trusting one pale sarcoglycan. Dystrophin loss dims the whole group.',
  ],
};
const yQ: Question[] = [
  Q(Y, 1, 'A 5-year-old boy climbs up his own legs. CK 18,400 U/L. Gene test: deletion of exons 45 to 50 of DMD. He loses 871 bases. What do you predict?', ['Duchenne, and skipping exon 51 would restore the frame', 'Becker, since the middle of the protein can be missed without harm', 'Duchenne, and skipping exon 53 would restore the frame', 'A carrier state without weakness'], 0, '871 divided by 3 leaves 1, so the frame is broken and dystrophin stops early. Hiding exon 51 removes 233 more bases: 1,104 in all, which 3 divides, and a shorter protein can be read. Exon 53 is not next to the gap. Becker needs a loss in frame, like 45 to 55.', ['bladen', 'frame']),
  Q(Y, 2, 'Muscle of a 9-year-old boy: scattered dead and blue fibers, scar. Dystrophin is absent with three antibodies, and sarcoglycans are faint. Spectrin is sharp on every fiber. Two adjacent fibers glow for dystrophin. What is the reading?', ['Becker, since some fibers are positive', 'Failed stain', 'Duchenne with revertant fibers', 'Sarcoglycan disease'], 2, 'Absence with all antibodies and a sharp spectrin control means true loss. A few positive fibers, alone or in a tiny cluster, are revertant fibers and are allowed in Duchenne. Becker would show a pale or broken line on most fibers. Sarcoglycans fade because dystrophin is gone.', ['barresi', 'wudmd']),
  Q(Y, 3, 'A 24-year-old cannot stand on tiptoe. CK 9,000 U/L. Two courses of steroids for "polymyositis" did nothing. Biopsy: dead and regenerating fibers, some lymphocytes, MHC class I patchy. What do you add?', ['A COX stain', 'Dysferlin stain and gene test', 'A phosphorylase stain', 'Serum acetylcholine receptor antibodies'], 1, 'Calf weakness in a young adult, a very high CK and steroid failure fit dysferlin disease (R2), which is often inflamed. True MHC class I in myositis is usually broad. COX looks for mitochondrial disease, phosphorylase for McArdle, and the antibodies for myasthenia, which does not raise CK.', ['barresi', 'lgmd']),
  Q(Y, 4, 'A floppy baby boy has round fibers of 12 µm, many with one nucleus exactly in the center. On NADH the centers are dark with a pale ring. Which gene is first?', ['MTM1', 'NEB', 'RYR1, dominant', 'DMPK in the child alone'], 0, 'Small round fibers with single central nuclei in a boy are X-linked myotubular myopathy, MTM1. NEB gives rods. Dominant RYR1 gives central cores, which lack stain in the middle. Congenital myotonic dystrophy can look very alike, but it comes from the mother, so testing the child alone misses the clue.', ['cong', 'nix']),
  Q(Y, 5, 'A 30-year-old woman with lifelong mild hip weakness needs a hernia operation. Her old biopsy report says "central cores in nearly all type 1 fibers". Which line must the new report carry?', ['Avoid all opioids', 'Check the heart for dilated cardiomyopathy before any surgery', 'No risk, since the disease does not progress', 'Malignant hyperthermia risk until RYR1 is settled'], 3, 'Central cores point to RYR1, and some of its variants carry malignant hyperthermia risk. Inhaled anesthetics and succinylcholine are the triggers, not opioids. Cardiomyopathy is not the usual problem of core disease. A stable course does not change the anesthetic risk.', ['riazi', 'cong']),
  Q(Y, 6, 'A 41-year-old man has weak hands, early cataracts and a grip that lets go slowly. Biopsy: rows of inner nuclei, type 1 atrophy, ring fibers and clumps of nuclei. Which test proves the disease?', ['Dystrophin sequencing', 'CCTG repeat in CNBP', 'CTG repeat in DMPK', 'D4Z4 repeat count on chromosome 4'], 2, 'This is myotonic dystrophy type 1: more than 50 CTG repeats in DMPK, with type 1 atrophy. Type 2 (CNBP) shrinks type 2 fibers and is weak at the hips. D4Z4 counts are for FSHD, and dystrophin disease has no grip myotonia.', ['podm', 'pofsh']),
  Q(Y, 7, 'The mother of a boy with Duchenne has CK 620 U/L and tired calves. Her dystrophin stain shows positive and negative fibers side by side, with sharp spectrin throughout. What does it mean?', ['She has Becker dystrophy', 'The stain failed in patches of the section', 'She has sarcoglycan disease', 'She is a manifesting carrier'], 3, 'A mosaic is the mark of a carrier: each fiber nucleus uses one X, and some use the faulty one. Spectrin on every fiber rules out a failed stain. Becker gives a weak line on all fibers. Her heart needs follow-up too, as in the boys.', ['barresi', 'grdmd']),
];
const yC = C(Y, [
  ['Frame rule', 'Loss divisible by 3: shorter but readable protein, Becker. Not divisible: Duchenne. About 7 to 9% are exceptions.'],
  ['Dystrophin in Duchenne, Becker, carrier', 'Absent with all antibodies; pale, broken or missing with one; mosaic.'],
  ['Control for a membrane stain', 'Spectrin. If it is weak, no loss can be called.'],
  ['Revertant fiber', 'A rare dystrophin-positive fiber in Duchenne. Not Becker.'],
  ['Becker or Duchenne by walking', 'Wheelchair before 13: Duchenne. After 16: Becker. Between: intermediate.'],
  ['LGMD R2, R3 to R6, R9', 'Dysferlin; sarcoglycans; FKRP (thin sugar on alpha-dystroglycan).'],
  ['Gene of central cores', 'RYR1. Think of malignant hyperthermia.'],
  ['Most frequent gene of rods', 'NEB, over half of nemaline myopathy. Then ACTA1.'],
  ['Spokes on NADH round a central nucleus', 'DNM2 centronuclear myopathy.'],
  ['Birth prevalence of SMA on US screening', '1 in 14,694 (425 of 6,244,825).'],
]);
const yK: CaseFile[] = [
  K(Y, 1, 'The boy who climbs up himself', 'A 4-year-old boy with brown skin falls often, has large calves and pushes on his thighs to stand. His grandmother brought an old report: "uncle, chronic polymyositis, died at 19".', [
    step('First test?', [['CK', '21,300 U/L', 'high'], ['ALT', '310 U/L', 'high'], ['GGT', '14 U/L']], [
      ['+DMD gene, deletions first', 'Right. Large deletions and duplications make up 79% of mutations. CK this high with normal GGT places the ALT in muscle, not liver.'],
      ['-Liver biopsy for the ALT', 'The GGT is normal and CK is huge. The ALT comes from muscle.'],
      ['-Muscle biopsy today', 'The gene answers most boys without a scar.']]),
    step('The deletion and duplication test is normal. What next?', [['Large deletion or duplication', 'none found']], [
      ['-Tell the family it is not Duchenne', 'One in five mutations is small and invisible to this test.'],
      ['+Sequence the gene', 'Right. Small changes made up 20% of 7,149 mutations.'],
      ['-Start steroids for myositis', 'The family story was probably the same disease with the wrong name.']]),
    step('Sequencing finds an unclear intron variant. You now get muscle. H&E: dead and blue fibers, opaque fibers, collagen between fibers. Which stains?', [['Scar', 'early', 'high'], ['Lymphocytes', 'few, at dead fibers']], [
      ['-MHC class I and CD8 only, to rule out a myositis first', 'They would be patchy here and mislead.'],
      ['-ATPase and PAS', 'They do not test the membrane.'],
      ['+Dystrophin, utrophin, sarcoglycans, spectrin', 'Right. Three dystrophin antibodies: start, middle and end of the protein, the stand-in, the neighbors and the control.']]),
    step('Result: dystrophin absent with all three, utrophin up, spectrin sharp. Report line?', [['Dystrophin', 'absent', 'low'], ['Utrophin', 'raised', 'high'], ['Spectrin', 'normal']], [
      ['+Dystrophinopathy with complete loss of dystrophin, Duchenne pattern. The intron variant needs RNA study', 'Right. The tissue gives the class, and RNA from the same block can prove the splice error.'],
      ['-Muscular dystrophy, type to be determined by the clinic, the family history and the course over time', 'The stains have named it. Say so.'],
      ['-Becker dystrophy', 'Becker leaves a pale line, or loses one antibody only.']]),
    step('His mother asks about gene transfer therapy. What decides it today (December 2026)?', [['Age', '4 years'], ['Walking', 'yes'], ['Exons 8 and 9', 'present']], [
      ['-It is open to every boy at any stage, as long as the mutation is known and the family agrees', 'Since November 2025 it is limited to boys who still walk, after two fatal liver failures in boys who did not.'],
      ['-It was withdrawn from the market', 'It is still licensed, for a smaller group and with a boxed warning.'],
      ['+Walking, age 4 or older, no deletion in exon 8 or 9, and the liver risk', 'Right. That is the revised label.']]),
  ], 'Gene first, tissue for the unclear variant, and a stain panel that covers the whole protein with its control.', ['bladen', 'barresi', 'elev', 'wudmd']),
  K(Y, 2, 'The polymyositis that never got better', 'A 26-year-old woman, formerly a runner. For 4 years she has been losing strength in calves and thighs. Labeled polymyositis, no response to steroids or methotrexate.', [
    step('The old slides arrive. H&E: dead fibers, regenerating fibers, endomysial collagen, some lymphocytes around vessels. What bothers you?', [['CK', '11,200 U/L', 'high'], ['Myositis antibodies', 'negative'], ['Collagen', 'increased', 'high']], [
      ['-Nothing. Lymphocytes and dead fibers together are enough for myositis', 'Scar, steroid failure and no antibody should shake that label.'],
      ['+Scar and steroid failure in a young adult without antibodies', 'Right. Think of a dystrophy with inflammation.'],
      ['-The lack of rimmed vacuoles', 'They would suggest inclusion body myositis, which hardly exists at 26.']]),
    step('MHC class I is seen on scattered fibers only. C5b-9 marks some membranes. Which stain decides?', [['MHC class I', 'patchy'], ['C5b-9', 'on some membranes']], [
      ['-COX and SDH', 'No ragged red fibers and no eye signs here.'],
      ['-Congo red', 'It belongs to the work-up of rimmed vacuoles and late-onset disease.'],
      ['+Dysferlin with the membrane panel', 'Right. Calf-first weakness at this age asks for it.']]),
    step('Dysferlin is absent. Dystrophin, sarcoglycans and spectrin are normal. How do you proceed?', [['Dysferlin', 'absent', 'low'], ['Spectrin', 'normal']], [
      ['+Sequence DYSF and review the immune drugs', 'Right. Two disease-causing changes confirm LGMD R2, and the drugs carry harm without benefit.'],
      ['-Repeat the biopsy on the other leg to confirm the loss', 'The answer is on the slide.'],
      ['-Add rituximab', 'The cells follow the damage. They do not cause it.']]),
    step('DYSF: two truncating variants. Report line?', [], [
      ['-Inflammatory myopathy with secondary loss of dysferlin', 'Dysferlin does not vanish from inflammation alone, and the gene is broken.'],
      ['+Limb-girdle muscular dystrophy R2, dysferlin-related', 'Right, in the 2017 naming. It was called 2B before.'],
      ['-Becker muscular dystrophy, carrier', 'Dystrophin is normal on every fiber.']]),
  ], 'Inflammation plus scar plus steroid failure in a young adult is a dystrophy until the membrane panel says otherwise.', ['barresi', 'lgmd', 'nix']),
];

/* ═════════════ 3. Inflammatory, toxic and metabolic ═════════════ */
const I = 'muscle-inflammation';
const inflamed: Topic = {
  id: I, name: 'Inflammatory, toxic and metabolic muscle disease', short: 'Inflamed', pillar: 'muscle', hue: 5, icon: 'Flame',
  oneLiner: 'Where the damage sits names the myositis. What fills the hole names the storage disease.',
  bigIdeas: [
    'Ask where before you ask how much: the bundle edge, scattered fibers, or around living fibers.',
    'Dermatomyositis is an interferon disease of the bundle edge. MxA shows it more often than the famous atrophy does.',
    'Necrotizing myopathy has dead fibers and few lymphocytes. Lymphocytes around living fibers mean inclusion body myositis until proven otherwise.',
    'Polymyositis is what is left when you have not looked hard enough.',
    'A hole in a fiber is a question. Trichrome, PAS, oil red O and acid phosphatase answer it.',
  ],
  tools: ['myositis-id', 'vacuole-id', 'rhabdo-or-store'],
  facts: [
    F('Words this topic uses', '- Perifascicular: the outer rows of fibers of a bundle\n- Perimysium: connective tissue between bundles\n- MHC class I: a surface protein that healthy fibers lack. Many kinds of stress switch it on\n- C5b-9: the last step of complement, which punches holes in membranes. Also called MAC\n- MxA: a protein made only under type I interferon\n- Necrotizing: fibers die, lymphocytes are few\n- Rimmed vacuole: a hole lined by red grains on trichrome\n- Ragged red fiber: mitochondria heaped up under the membrane', ['path23', 'uruha', 'advice']),
    F('Dermatomyositis', 'Small fibers along the bundle edge, lost capillaries, C5b-9 on the capillaries that remain, lymphocytes round perimysial vessels. In 34 patients against 120 with other myositis:\n- MxA in the sarcoplasm: 71% sensitive, 98% specific\n- Perifascicular atrophy: 47% and 98%\n- C5b-9 on capillaries: 35% and 93%\nThe 2018 consensus accepts perifascicular atrophy, or MxA at the edge, as definite tissue, if edge fibers are not dying in number.', ['uruha', 'enmcdm']),
    F('The antibody changes the slide', 'In 256 MxA-positive biopsies:\n- TIF1-gamma: punched-out fibers, 65%. Look for cancer in adults\n- Mi-2: perifascicular atrophy 68%, necrosis 53%, C5b-9 on membranes 68%. It can pass for antisynthetase disease, but MxA is positive\n- NXP-2: small infarcts, 27%. Frequent in children\n- MDA5: mild muscle, scattered MxA, 66%. The danger is in the lung\nRheum Master covers the clinical side.', ['tanboon', 'enmcdm']),
    F('Antisynthetase syndrome', 'Arthritis, lung disease, cracked fingers, anti-Jo-1 and relatives. The slide: dead and regenerating fibers at the bundle edge, and a perimysium that looks shredded, full of macrophages and dark with alkaline phosphatase. MHC class II lights up the edge. C5b-9 sits on the membranes of edge fibers. MxA is usually negative. Dark perimysium is not private property: 70% of Mi-2 cases had it too.', ['path23', 'gao', 'tanboon']),
    F('Immune-mediated necrotizing myopathy', 'Dead fibers at all stages scattered through the bundle, regeneration, macrophages, few lymphocytes. MHC class I is patchy and weak, class II negative, p62 is fine dust in scattered fibers. C5b-9 marked membranes in 65% with anti-HMGCR and 22% with anti-SRP. If one of these antibodies is present with high CK and weakness, no biopsy is needed. If both are negative, it is.', ['path23', 'imnm']),
    F('Statins', 'Statin exposure was found in 38 to 63% of US patients with anti-HMGCR and 14 to 38% in Asian cohorts. So its absence excludes nothing. The common statin ache has normal strength and heals when the drug stops. Anti-HMGCR disease goes on after the stop and needs immune treatment.', ['imnm', 'kidhm']),
    F('Inclusion body myositis', 'Over 45 years, finger flexors and quadriceps. The slide:\n- Lymphocytes round living fibers, some of them inside\n- MHC class I and II on nearly all fibers\n- Rimmed vacuoles, coarse p62 lumps, 15 to 18 nm filaments on electron microscopy\n- COX-negative fibers beyond the age\nThe 2024 criteria ask for one thing in the biopsy: lymphocytes round non-necrotic fibers. Vacuoles help but are not required, and they alone do not prove it.', ['ibm24', 'path23', 'advice'], { updated: 'Updated 2024' }),
    F('What became of polymyositis', 'On review most cases turn out to be something else: inclusion body myositis, necrotizing myopathy, antisynthetase syndrome, or a dystrophy. Only 9 of 37 kept the label in one series, and 3.5% of 255 in another. If you are about to write it, run the membrane panel and the antibodies first.', ['nelke', 'imnm', 'lgmd'], { updated: 'Updated 2022' }),
    F('Children with dermatomyositis', 'Under 18, dermatomyositis is by far the commonest myositis. With the typical rash the biopsy is often not needed: 97% of 248 children were classified without it. When done, a score of four domains counts: inflammation, vessels, fibers, connective tissue. In 55 children it followed elbow strength. Electron microscopy found tubuloreticular inclusions in capillaries in 33 of 41 (80%). Anti-HMGCR occurs in children too and can pass for a limb-girdle dystrophy for years.', ['eular', 'jdmscore', 'tri', 'kidhm']),
    F('Steroids and the intensive care unit', '- Steroid: type 2 atrophy, no dead fibers, normal CK\n- Critical illness myopathy: thick filaments (myosin) vanish while the fiber lives. ATPase turns patchy pale, but misses many. The protein ratio of myosin to actin was 1.9 to 2.4 in controls; under 1.7 is abnormal, under 0.5 severe\nThe nerve form of critical illness gives denervation instead. Often both are present.', ['advice', 'icu']),
    F('Mitochondrial disease: count by age', 'Ragged red on trichrome, dark blue rim on SDH, no COX. A few such fibers belong to age.\n- Ragged red over 2%: major criterion at any age\n- COX-negative over 2% under 50 years, over 5% above: major\n- Any ragged red under 30, 1 to 2% from 30 to 50: minor\nCOX-SDH is the best single stain: the sick fiber stays blue.\nIn children over 90% of defects are in nuclear genes, so the mosaic is uncommon, and 35% had no heaping at all. Normal muscle does not exclude it. TK2 deficiency has had a treatment since November 2025.', ['mitot', 'mitokid', 'tk2'], { updated: 'Updated November 2025' }),
    F('Glycogen and fat', '- McArdle (PYGM): PAS-positive blebs under the membrane, no phosphorylase. Cramps in the first minutes, then a second wind at about 10 minutes\n- Pompe (GAA): vacuoles with glycogen and red acid phosphatase. Huge in babies. Of late-onset patients 20 to 30% have no muscle change: test the enzyme in a blood spot\n- Lipid storage: droplets mostly in type 1 fibers, red on oil red O. Carnitine transporter (SLC22A5), ETFDH, PNPLA2, ABHD5. The ETFDH form often answers to riboflavin\nRemember: lipid and glycogen look like empty holes on H&E.', ['mcard', 'pompe', 'lipid']),
    F('The forearm test', 'Squeeze hard for a minute, then draw blood. Healthy lactate rose by 4.4 mmol/L. In McArdle it fell by 0.4, while ammonia shot up. Peak lactate over ammonia was 42 in health and 5 in McArdle, without overlap. In 1,226 patients the test found all 40 with McArdle (specificity 99.7%). Debrancher disease (type III) can look the same. Test first, then the gene. Biopsy last.', ['fore', 'fore15', 'mcard']),
    F('What the report must say', '- Where: perifascicular, scattered, around living fibers, perimysial\n- Dead and regenerating fibers, and the stage\n- MHC class I and II, C5b-9 (capillary or membrane), MxA, p62, each with its pattern\n- COX-negative and ragged red fibers as a percentage with the age\n- Membrane panel, if there is scar or no antibody\n- One line with the class, and the antibody or gene that should confirm it\nFDA approved brepocitinib for adults with dermatomyositis on August 27, 2026, so the class now opens a drug.', ['path23', 'enmcdm', 'mitot', 'brepo'], { updated: 'Updated August 2026' }),
  ],
  traps: [
    'Waiting for perifascicular atrophy. It is missing in about half of dermatomyositis. Ask for MxA.',
    'Writing polymyositis because lymphocytes are present.',
    'Taking rimmed vacuoles as proof of inclusion body myositis. Several inherited myopathies have them.',
    'Reading MHC class I as proof of myositis. Dystrophies and plain regeneration switch it on in patches.',
    'Counting COX-negative fibers without looking at the birth date.',
    'Calling muscle normal in a child and dropping the mitochondrial question.',
  ],
};
const iQ: Question[] = [
  Q(I, 1, 'A 46-year-old woman has a purple rash over her eyelids and weak thighs. The deltoid biopsy shows fibers of normal size at the bundle edge and a few lymphocytes round a vessel. Which stain raises the chance of a tissue diagnosis most?', ['COX-SDH', 'MxA', 'Neonatal myosin', 'PAS'], 1, 'MxA was positive in 71% of dermatomyositis and in only 2% of other myositis, while perifascicular atrophy was present in 47%. COX-SDH looks for mitochondrial disease and PAS for glycogen. Neonatal myosin marks regenerating and denervated fibers in many diseases.', ['uruha', 'enmcdm']),
  Q(I, 2, 'A 71-year-old man cannot button his shirt and falls when his knees give way. Biopsy: lymphocytes round living fibers, diffuse MHC class I, a few COX-negative fibers. Three sections show no rimmed vacuole. What is right under the 2024 criteria?', ['It cannot be inclusion body myositis without vacuoles', 'It is polymyositis', 'A second biopsy is required', 'The tissue feature that is required is there'], 3, 'The 2024 criteria ask for lymphocytes round non-necrotic fibers and treat vacuoles as supportive. The finger flexors and quadriceps fit too. Calling it polymyositis would lead to years of immune drugs without effect. A second biopsy only to find vacuoles adds a scar.', ['ibm24', 'nelke']),
  Q(I, 3, 'A 60-year-old has CK 14,000 U/L and weak hips. Fibers at many stages of death lie scattered, with macrophages and hardly any lymphocytes. C5b-9 lines some membranes, MxA is negative. He never took a statin. Which serum test fits best?', ['Anti-HMGCR and anti-SRP', 'Anti-Jo-1 alone', 'Anti-TIF1-gamma', 'Anti-cN1A'], 0, 'Scattered death with few lymphocytes is necrotizing myopathy, and a large share of anti-HMGCR patients never took a statin. Jo-1 goes with damage at the bundle edge. TIF1-gamma is a dermatomyositis antibody and would come with MxA. cN1A belongs to inclusion body myositis.', ['imnm', 'path23']),
  Q(I, 4, 'Edge fibers of each bundle are dying and regenerating. The perimysium is torn and dark on alkaline phosphatase. MHC class II lights up the edge. MxA is negative. What is the best class?', ['Mi-2 dermatomyositis', 'Inclusion body myositis', 'Antisynthetase syndrome', 'Anti-SRP myopathy'], 2, 'Death at the edge, a fragmented perimysium, class II at the edge and no MxA make antisynthetase syndrome. Mi-2 disease can copy the first two, but its MxA is positive. Inclusion body myositis has class II on nearly all fibers and lymphocytes round living ones. Anti-SRP disease scatters the dead fibers and lacks class II.', ['path23', 'tanboon', 'gao']),
  Q(I, 5, 'A 64-year-old has aching legs. 2 of 300 fibers are COX-negative, none is ragged red. How do you report it?', ['Major criterion for mitochondrial disease', 'Within what age allows', 'Inclusion body myositis', 'Minor criterion, since any such fiber counts'], 1, 'That is 0.7%, and above 50 the line for COX-negative fibers is 5%. The rule that any ragged red fiber counts holds under 30 years. Inclusion body myositis has COX-negative fibers too, but needs lymphocytes round living fibers.', ['mitot']),
  Q(I, 6, 'A 19-year-old has cramps in the first minutes of sport, then can go on. The forearm test: lactate does not rise, ammonia soars. Which stain on a biopsy would be specific?', ['Oil red O', 'Acid phosphatase', 'Gomori trichrome', 'Phosphorylase'], 3, 'A missing phosphorylase stain is specific for McArdle disease. PAS would show blebs of glycogen, but other glycogen diseases do too. Acid phosphatase is for Pompe disease, oil red O for lipid storage, and trichrome for ragged red fibers. Today the gene PYGM usually settles it without a biopsy.', ['mcard', 'fore15']),
  Q(I, 7, 'A 54-year-old cannot be weaned from the ventilator after 3 weeks of sepsis and high-dose steroids. ATPase shows patches of fibers that are pale at every pH. H&E shows small fibers and little death. What has been lost?', ['Dystrophin', 'Mitochondrial DNA', 'Myosin, the thick filament', 'Glycogen'], 2, 'ATPase is an activity of myosin, so fibers that lost it stay pale at any pH. This is critical illness myopathy. The protein ratio of myosin to actin proves it better than the stain. Dystrophin loss would give death and scar, and mitochondrial DNA loss COX-negative fibers.', ['icu', 'advice']),
];
const iC = C(I, [
  ['MxA in dermatomyositis', '71% sensitive, 98% specific. Perifascicular atrophy: 47% and 98%.'],
  ['C5b-9 on capillaries or on membranes', 'Capillaries: dermatomyositis. Membranes: necrotizing, and edge fibers in antisynthetase disease.'],
  ['MHC class II at the bundle edge, MxA negative', 'Antisynthetase syndrome.'],
  ['Slide of necrotizing myopathy', 'Scattered dead and regenerating fibers, macrophages, few lymphocytes, fine p62.'],
  ['Required tissue feature of IBM (2024)', 'Lymphocytes round non-necrotic fibers, with or without invasion.'],
  ['p62: fine or coarse', 'Fine dust: necrotizing. Coarse lumps: inclusion body myositis.'],
  ['COX-negative fibers: line by age', 'Over 2% under 50 years, over 5% above 50.'],
  ['McArdle on the slide', 'PAS-positive blebs under the membrane, no phosphorylase.'],
  ['Pompe on the slide', 'Vacuoles with glycogen and red acid phosphatase. Missing in 20 to 30% of late-onset patients.'],
  ['Critical illness myopathy', 'Loss of myosin: myosin to actin under 1.7, controls 1.9 to 2.4.'],
]);
const iK: CaseFile[] = [
  K(I, 1, 'A tired eight-year-old', 'An 8-year-old girl with dark skin no longer climbs stairs. Her eyelids are swollen and darker than before, and the knuckles are scaly. CK 390 U/L. The family asks if she needs a biopsy.', [
    step('What do you tell them?', [['Rash', 'eyelids and knuckles', 'high'], ['CK', '390 U/L', 'high']], [
      ['-Yes, no diagnosis counts without tissue, whatever the rash and the blood tests say', 'With a typical rash most children are classified without it: 97% of 248.'],
      ['+With this rash often not, unless a doubt remains', 'Right. The biopsy is a choice: for a missing rash, doubt, or to score severity.'],
      ['-No, children do not get dermatomyositis', 'It is the commonest myositis of childhood.']]),
    step('The team wants a severity score, so you get a vastus biopsy. H&E: small fibers in the two outer rows, lymphocytes round perimysial vessels, few dead fibers. Which pair of stains?', [['Outer fibers', 'small', 'high'], ['Dead fibers', 'few']], [
      ['+MxA and C5b-9', 'Right. Interferon in the edge fibers, complement on the capillaries.'],
      ['-Phosphorylase with PAS', 'No vacuoles, no cramps.'],
      ['-Dystrophin and dysferlin', 'No scar, and the rash speaks against a dystrophy.']]),
    step('MxA: strong in the outer rows, fading inward. C5b-9 on many capillaries. Electron microscopy: bundles of tiny tubes in the lining cells. What are they?', [['MxA', 'perifascicular', 'high'], ['C5b-9', 'on capillaries', 'high']], [
      ['-Virus particles', 'They were once taken for that.'],
      ['-Filaments of inclusion body myositis, out of the fiber', 'Those are 15 to 18 nm filaments in fibers, not in vessels.'],
      ['+Tubuloreticular inclusions, a footprint of interferon', 'Right. They were present in 80% of 41 such biopsies.']]),
    step('How do you report severity?', [], [
      ['-As mild, moderate or severe, by the impression of the whole section', 'An impression cannot be compared with the next biopsy.'],
      ['-By CK', 'CK can be normal in active disease.'],
      ['+By the four domains: inflammation, vessels, fibers, connective tissue', 'Right. In 55 children the score followed elbow strength.']]),
  ], 'Childhood dermatomyositis is a vessel and interferon disease. The rash often spares the biopsy. If tissue is taken, stain MxA and C5b-9 and score four domains.', ['eular', 'jdmscore', 'tri', 'uruha', 'enmcdm']),
  K(I, 2, 'Statin trouble, or more?', 'A 66-year-old man took atorvastatin for 3 years. He stopped 3 months ago because of weak hips. The weakness grew.', [
    step('What points away from simple statin ache?', [['CK', '8,900 U/L', 'high'], ['Strength at the hips', '4 of 5', 'low'], ['Time since stop', '3 months']], [
      ['-His age', 'Statin ache occurs at any age.'],
      ['+Real weakness and high CK that go on after the stop', 'Right. Toxic ache ends. An immune attack does not need the drug any more.'],
      ['-The choice of atorvastatin, since only this statin harms muscle', 'Any statin can do either.']]),
    step('Serum is sent. Meanwhile the biopsy: dead fibers at all stages, scattered, macrophages, hardly any lymphocytes. Edge fibers are not special. Class?', [['Lymphocytes', 'few'], ['Dead fibers', '7% of fibers', 'high']], [
      ['-Dermatomyositis without rash', 'The edge is not special and there is no atrophy there.'],
      ['-Inclusion body myositis', 'No lymphocytes round living fibers.'],
      ['+Necrotizing myopathy', 'Right. Death out of proportion to lymphocytes.']]),
    step('Which panel supports the immune kind against a toxic one?', [['MxA', 'negative']], [
      ['+MHC class I, C5b-9 on membranes, p62', 'Right. Patchy class I, complement on living fibers and fine p62 favor the immune kind.'],
      ['-ATPase at three pH values, then PAS', 'It types the fibers and does not show an immune attack.'],
      ['-Oil red O alone', 'Lipid droplets can rise under statins, but that decides nothing here.']]),
    step('Anti-HMGCR returns strongly positive. Report line?', [['Anti-HMGCR', 'positive', 'high'], ['C5b-9', 'on some membranes', 'high']], [
      ['-Toxic myopathy from a statin, which will recover within a year', 'It did not recover in 3 months, and the antibody is there.'],
      ['-Polymyositis', 'There are no lymphocytes to speak of.'],
      ['+Immune-mediated necrotizing myopathy, anti-HMGCR', 'Right. With the antibody in hand first, the biopsy would not have been needed.']]),
  ], 'Weakness and high CK that outlive the statin mean anti-HMGCR until tested. The slide shows death without lymphocytes.', ['imnm', 'path23', 'kidhm']),
];

const notConfirmed: string[] = [
  'The lengths of the 79 dystrophin exons used in the frame puzzle come from the reference transcript as remembered. No open table could be read. They add up to 11,058 bases and reproduce every published pair of deletion and exon skip that was tested.',
  'The atrophy and hypertrophy factors of Brooke and Engel (1969) were read in a textbook chapter on a web library, not in the original paper.',
  'The sensitivity of MxA, perifascicular atrophy and C5b-9, the antibody groups of dermatomyositis, the 10-year steroid cohort and both forearm test studies were read as abstracts.',
  'The approval status of the exon skippers, vamorolone, BBP-418 and the TK2 treatment comes from news or review pages, not from the labels.',
  'The birth figure for SMA comes from a summary of the screening data by the patient organization. The FDA page prints a figure ten times higher, which does not fit the screening data and was not used.',
  'The statement about the fragmented perimysium in antisynthetase syndrome rests on a case report with a review and on the 2024 pattern review.',
  'The tubuloreticular inclusion figure in children comes from a meeting abstract.',
  'Standard textbook knowledge without its own checked number: the electron microscope and bedside notes in the congenital myopathy tool, the membrane pattern of merosin and collagen VI disease, the cancer and lung links of TIF1-gamma and MDA5 antibodies, and the meaning of a forearm test in which neither value rises.',
  'The curves of the forearm test and the Duchenne timeline are drawn to pass through published points. Between the points they are a model.',
];

export const DOMAIN: Domain = {
  sources,
  topics: [reading, dystrophy, inflamed],
  questions: [...rQ, ...yQ, ...iQ],
  flashcards: [...rC, ...yC, ...iC],
  cases: [...rK, ...yK, ...iK],
  notConfirmed,
};
