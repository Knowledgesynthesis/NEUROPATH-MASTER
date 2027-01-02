import type { CaseFile, CaseStep, Domain, Fact, Flashcard, Question, Source, Topic } from '../types';

// The peripheral nerve: how to read a biopsy, and the patterns of neuropathy.
const S = (id: string, label: string, year: number, url: string, note?: string): Source => ({ id: `pn-${id}`, label, year, url, ...(note ? { note } : {}) });
const F = (title: string, body: string, src: string[], extra: Pick<Fact, 'varies' | 'updated'> = {}): Fact => ({ title, body, src: src.map((s) => `pn-${s}`), ...extra });
const Q = (topic: string, n: number, stem: string, choices: string[], answer: number, why: string, src: string[]): Question => ({ id: `${topic}-${n}`, topic, stem, choices, answer, why, src: src.map((s) => `pn-${s}`) });
const C = (topic: string, cards: [string, string][]): Flashcard[] => cards.map(([front, back], i) => ({ id: `fc-${topic}-${i + 1}`, topic, front, back }));
type D = [string, string, ('high' | 'low')?];
/** A case step. The first letter of a choice marks it: "+" correct, "-" not. */
const step = (prompt: string, rows: D[], choices: [string, string][]): CaseStep => ({
  prompt, ...(rows.length ? { data: rows.map(([label, value, flag]) => ({ label, value, ...(flag ? { flag } : {}) })) } : {}),
  choices: choices.map(([t, feedback]) => ({ text: t.slice(1), feedback, ...(t[0] === '+' ? { correct: true } : {}) })),
});
const K = (topic: string, n: number, title: string, setting: string, steps: CaseStep[], takeaway: string, src: string[]): CaseFile => ({ id: `case-${topic}-${n}`, topic, title, setting, steps, takeaway, src: src.map((s) => `pn-${s}`) });

const sources: Source[] = [
  S('ind', 'Nathani D and others. Nerve biopsy: current indications and decision tools. Muscle Nerve 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8359441', 'review'),
  S('brand', 'Brandner S. Peripheral nerve: biopsy handling and patterns (chapter, UCL repository)', 2017, 'https://discovery.ucl.ac.uk/id/eprint/10044514/1/Brandner_Peripheral%20Nerve%20-%20MW-SB.pdf', 'open author version'),
  S('gab', 'Gabriel CM and others. Prospective study of the usefulness of sural nerve biopsy. J Neurol Neurosurg Psychiatry 2000', 2000, 'https://pubmed.ncbi.nlm.nih.gov/10990501/', 'abstract only'),
  S('comp', 'Ducic I and others. Chronic postoperative complications and donor site morbidity after sural nerve autograft harvest or biopsy. Microsurgery 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7540447'),
  S('ped', 'Ida CM and others. Pediatric nerve biopsy diagnostic and treatment utility in tertiary care referral. Pediatr Neurol 2016', 2016, 'https://doi.org/10.1016/j.pediatrneurol.2016.01.021', 'abstract only'),
  S('sima', 'Sima AAF and others. Histopathological heterogeneity of neuropathy in insulin-dependent and non-insulin-dependent diabetes. J Clin Invest 1988', 1988, 'https://www.jci.org/articles/view/113327/files/pdf'),
  S('tohgi', 'Tohgi H and others. Quantitative changes with age in normal sural nerves. Acta Neuropathol 1977', 1977, 'https://doi.org/10.1007/bf00688067', 'abstract only'),
  S('ouv', 'Ouvrier RA and others. Morphometric studies of sural nerve in childhood. Muscle Nerve 1987', 1987, 'https://doi.org/10.1002/mus.880100110', 'abstract only'),
  S('ferr', 'Ferriere G and others. Morphometric studies of normal sural nerves in children. Muscle Nerve 1985', 1985, 'https://doi.org/10.1002/mus.880080812', 'abstract only'),
  S('cut', 'Sural nerve fiber size histograms with a 7 micrometer cut between small and large fibers (Hiroshima University repository)', 2023, 'https://ir.lib.hiroshima-u.ac.jp/54310/files/46469', 'read in summary'),
  S('g', 'Chomiak T, Hu B. What is the optimal value of the g-ratio for myelinated fibers in the rat CNS? A theoretical approach. PLoS One 2009', 2009, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2771903/'),
  S('arb', 'Arbuthnott ER and others. Ultrastructural dimensions of myelinated peripheral nerve fibres in the cat and their relation to conduction velocity. J Physiol 1980', 1980, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1274542'),
  S('rep', 'Arthur-Farraj P, Coleman MP. Lessons from injury: how nerve injury studies reveal basic biological mechanisms. Neurotherapeutics 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8804151', 'review'),
  S('wall', 'Washington University Neuromuscular Disease Center. Axon loss: pathology and time course', 2026, 'https://neuromuscular.wustl.edu/pathol/axloss.htm', 'online reference'),
  S('rot', 'Rotshenker S. Wallerian degeneration: the innate-immune response to traumatic nerve injury. J Neuroinflammation 2011', 2011, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3179447', 'review, mostly animal data'),
  S('dem', 'Washington University Neuromuscular Disease Center. Demyelination and onion bulbs in nerve', 2026, 'https://neuromuscular.wustl.edu/pathol/nervedem.htm', 'online reference'),
  S('dys', 'Washington University Neuromuscular Disease Center. Hypomyelinating and storage neuropathies', 2026, 'https://neuromuscular.wustl.edu/pathol/nervedysmy.htm', 'online reference'),
  S('skin', 'Lauria G and others. EFNS/PNS guideline on the use of skin biopsy in the diagnosis of small fiber neuropathy. Eur J Neurol 2010', 2010, 'https://doi.org/10.1111/j.1468-1331.2010.03023.x'),
  S('norm', 'Lauria G and others. Intraepidermal nerve fiber density at the distal leg: a worldwide normative reference study. J Peripher Nerv Syst 2010', 2010, 'https://scispace.com/pdf/intraepidermal-nerve-fiber-density-at-the-distal-leg-a-xfi55avpaa.pdf'),
  S('pns', 'Collins MP and others. Peripheral Nerve Society guideline on non-systemic vasculitic neuropathy: executive summary. J Peripher Nerv Syst 2010', 2010, 'https://doi.org/10.1111/j.1529-8027.2010.00281.x', 'abstract only'),
  S('col', 'Collins MP and others. Superficial peroneal nerve/peroneus brevis muscle biopsy in vasculitic neuropathy. Neurology 2000', 2000, 'https://doi.org/10.1212/wnl.55.5.636', 'abstract only'),
  S('benn', 'Bennett DLH and others. The use of nerve and muscle biopsy in the diagnosis of vasculitis: a 5 year retrospective study. J Neurol Neurosurg Psychiatry 2008', 2008, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2582330'),
  S('hui', 'Hui M and others. Vasculitic neuropathy: a retrospective analysis of nerve biopsies and clinical features. Ann Indian Acad Neurol 2019', 2019, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6472243'),
  S('blaes', 'Blaes F. Diagnosis and therapeutic options for peripheral vasculitic neuropathy. Ther Adv Musculoskelet Dis 2015', 2015, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4357592', 'review'),
  S('cidp', 'EAN/PNS guideline on diagnosis and treatment of chronic inflammatory demyelinating polyradiculoneuropathy, second revision. J Peripher Nerv Syst 2021', 2021, 'https://research.dial.uclouvain.be/bitstreams/bf35e4f4-939b-48d5-ab42-2b4c925dda11/download'),
  S('node', 'Vural A and others. Autoantibodies against the node of Ranvier in seropositive chronic inflammatory demyelinating polyneuropathy. Front Immunol 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5960694', 'review'),
  S('efg', 'FDA approves efgartigimod alfa and hyaluronidase for CIDP (June 21, 2024). AJMC', 2024, 'https://www.ajmc.com/view/fda-approves-efgartigimod-alfa-and-hyaluronidase-for-cidp', 'news report of the approval and the trial'),
  S('fcrn', 'FDA approvals, mixed efficacy results mark FcRn blockade pipeline. Healio, October 22, 2026', 2026, 'https://www.healio.com/news/rheumatology/20261022/fda-approvals-mixed-efficacy-results-mark-fcrn-blockade-pipeline-in-rheumatology', 'news report'),
  S('gbs', 'van Doorn PA and others. EAN/PNS guideline on diagnosis and treatment of Guillain-Barré syndrome. Eur J Neurol 2023', 2023, 'https://pubmed.ncbi.nlm.nih.gov/37814552/', 'abstract only'),
  S('aman', 'Griffin JW and others. Early nodal changes in the acute motor axonal neuropathy pattern of the Guillain-Barré syndrome. J Neurocytol 1996', 1996, 'https://doi.org/10.1007/BF02284784', 'abstract only'),
  S('koike', 'Koike H, Katsuno M. Macrophages and autoantibodies in demyelinating diseases. Cells 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8068327', 'review'),
  S('cmtp', 'Wu R and others. Clinical and pathological variation of Charcot-Marie-Tooth 1A in a large Chinese cohort. Biomed Res Int 2017', 2017, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5556987'),
  S('fest', 'Gabreëls-Festen AA and others. Chronic inflammatory demyelinating polyneuropathy or hereditary motor and sensory neuropathy? Acta Neuropathol 1993', 1993, 'https://doi.org/10.1007/BF00294303', 'abstract only'),
  S('grc', 'GeneReviews. Charcot-Marie-Tooth hereditary neuropathy overview', 2024, 'https://www.ncbi.nlm.nih.gov/books/NBK1358/'),
  S('kids', 'Cornett KMD and others. Phenotypic variability of childhood Charcot-Marie-Tooth disease. JAMA Neurol 2016', 2016, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4916861'),
  S('hnpp', 'GeneReviews. Hereditary neuropathy with liability to pressure palsies', 2024, 'https://www.ncbi.nlm.nih.gov/books/NBK1392/'),
  S('ttr', 'Luigetti M and others. hATTR pathology: nerve biopsy results from Italian referral centers. Brain Sci 2020', 2020, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7692609'),
  S('tozza', 'Tozza S and others. The neuropathy in hereditary transthyretin amyloidosis: a narrative review. J Peripher Nerv Syst 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8360044', 'review'),
  S('ttrrx', 'Alnylam annual report 2025: patisiran and vutrisiran labels, nucresiran trial', 2026, 'https://investors.alnylam.com/sites/default/files/pdfs/alnylam-2025-annual-report.pdf', 'company filing'),
  S('epl', 'FDA approves eplontersen for hereditary transthyretin polyneuropathy (December 2023). BioSpace', 2023, 'https://www.biospace.com/astrazeneca-gets-fda-approval-for-only-self-administered-hattr-pn-therapy', 'news report'),
  S('nexz', 'FDA lifts clinical hold on the nex-z gene editing trial for ATTRv polyneuropathy. NeurologyLive, January 28, 2026', 2026, 'https://www.neurologylive.com/view/fda-lifts-clinical-hold-intellia-trial-gene-editing-therapy-nex-z-attrv-pn-places-holds-regenxbio-mps-trials', 'news report'),
  S('lep', 'Pitta IJR and others. Follow-up assessment of patients with pure neural leprosy. PLoS Negl Trop Dis 2022', 2022, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8752023'),
  S('lep2', 'Jaiswal J and others. Hansen\'s neuritis revisited: a clinicopathological study. J Neurosci Rural Pract 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5812158'),
  S('poems', 'Piccione EA and others. Nerve pathologic features differentiate POEMS syndrome from CIDP. Acta Neuropathol Commun 2016', 2016, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5088652/'),
  S('disp', 'Dispenzieri A. How I treat POEMS syndrome. Blood 2012', 2012, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3425020', 'review'),
  S('mag', 'Dalakas MC. Advances in the diagnosis, immunopathogenesis and therapies of IgM-anti-MAG antibody-mediated neuropathies. Ther Adv Neurol Disord 2018', 2018, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5791554', 'review'),
  S('malik', 'Malik RA and others. Sural nerve pathology in diabetic patients with minimal but progressive neuropathy. Diabetologia 2005', 2005, 'https://doi.org/10.1007/s00125-004-1663-5', 'abstract only'),
  S('gan', 'Bharucha-Goebel DX and others. Giant axonal neuropathy: cross-sectional analysis of a large natural history cohort. Brain 2021', 2021, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8634068'),
  S('gant', 'NINDS. Experimental gene therapy for giant axonal neuropathy shows promise in NIH clinical trial', 2024, 'https://www.ninds.nih.gov/news-events/news/press-releases/experimental-gene-therapy-giant-axonal-neuropathy-shows-promise-nih-clinical-trial', 'official press release'),
  S('lenm', 'Qureshi and others. Lenmeldy (OTL-200) in MLD: FDA\'s validation of advanced therapy. Ann Med Surg 2024', 2024, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11543177'),
  S('sarc', 'Said G and others. Nerve granulomas and vasculitis in sarcoid peripheral neuropathy: 11 patients. Brain 2002', 2002, 'https://read.qxmd.com/read/11844727/nerve-granulomas-and-vasculitis-in-sarcoid-peripheral-neuropathy-a-clinicopathological-study-of-11-patients', 'abstract only'),
];

/* ───────────── reading a nerve biopsy ───────────── */
const bT: Topic = {
  id: 'nerve-biopsy', name: 'Reading a nerve biopsy', short: 'Nerve biopsy', pillar: 'muscle', hue: 200, icon: 'Waves',
  oneLiner: 'Count the fibers, judge the myelin, look for activity, then search every vessel: four questions that read any nerve.',
  bigIdeas: [
    'A nerve biopsy leaves a numb patch in about 9 of 10 people. Take it only when the answer could change treatment.',
    'Read in one order: how many fibers, which size is missing, what the myelin looks like, what is happening now, then the vessels and the spaces between.',
    'Lost axons and lost myelin leave different footprints. Clusters of sprouts prove old axon loss. Large axons in thin rings prove lost myelin.',
    'The semithin section stained with toluidine blue shows more about fibers than any paraffin section. Paraffin is for vessels, cells and deposits.',
    'Tiny unmyelinated fibers cause pain and cannot be counted by light microscopy in a nerve. Count them in the skin.',
  ],
  tools: ['nerve-bench', 'teased-fiber', 'g-ratio', 'skin-nerve'],
  facts: [
    F('Words this topic uses', '- Fascicle: a bundle of fibers in its own sheath\n- Epineurium: the outer wrap, with fat and arteries\n- Perineurium: flat cells in layers round one fascicle\n- Endoneurium: the fine tissue between the fibers\n- Internode: the stretch of one axon covered by one Schwann cell; a node of Ranvier is the gap between two\n- Myelinated fiber: axon plus myelin ring\n- Remak bundle: several tiny unmyelinated axons held by one Schwann cell\n- Semithin section: resin tissue cut very thin, stained with toluidine blue\n- Teased fiber: one fiber pulled free and seen along its length', ['brand']),
    F('When it is worth it', '- High value: vasculitis, lymphoma in nerve, nerve tumors, leprosy without skin signs\n- Moderate: amyloid, sarcoid, IgG4 disease\n- Low: typical CIDP, paraprotein neuropathy, inherited neuropathy, old people with slow unexplained numb feet\nYield follows the shape of the disease: 32.7% in asymmetric or multifocal neuropathy against 17.7% in symmetric disease.', ['ind'], { updated: 'Updated 2021' }),
    F('What it costs and what it gives', 'Pooled over 478 sural nerve operations: sensory loss 92.9%, chronic pain 19.7%, wound infection 7.9% after biopsies. In the first prospective series (50 patients) the biopsy changed the diagnosis in 14%, confirmed it in 70%, did not help in 16%, and affected management in 60%. Say these numbers before consent.', ['comp', 'gab']),
    F('Which nerve, how much', 'The sural nerve at the ankle is sensory in over 90% and holds 5 to 10 fascicles. Take 4 to 5 cm: the numb area is no bigger than after a short piece. Choose another nerve when the disease is elsewhere: superficial peroneal with the peroneus brevis muscle for vasculitis, superficial radial for arm disease, a fascicle of a proximal nerve when MRI lights it up. About 4% of specimens turn out to be a vein or an artery.', ['ind', 'brand']),
    F('Dividing the specimen', '- Formalin, then paraffin: cut across and lengthwise, several levels. H&E, Congo red, Perls iron, Wade-Fite, CD3, CD20, CD68, neurofilament, myelin basic protein\n- Glutaraldehyde, then resin: semithin sections, and electron microscopy from the same block\n- A piece kept for teasing\n- Frozen tissue if you need lipids or immunofluorescence\nAmyloid and vasculitis are patchy. One level does not exclude them.', ['brand', 'ind']),
    F('The normal picture', 'Myelinated fibers come in two sizes, small and large, parted at about 7 µm. Adult controls held 6,546 and 7,325 fibers per mm² in two control groups, with a range of 3,970 to 9,318. An autopsy series found 3,300 to 8,000. Use your own laboratory\'s range and the patient\'s age.', ['sima', 'brand', 'cut'], { varies: true }),
    F('Children and aging', '- First week of life: about 26,300 small fibers per mm², all of one size\n- First 4 months: one peak. By 2 years: two clear peaks\n- Second peak: 6 to 7 µm at 3 months, 9 to 11 µm at 14 years\n- Small fibers fall to 9,560 per mm² in the second decade because the nerve grows round them\n- Large fibers peak at 6,480 per mm² in the third decade and drop to 3,480 in the ninth\nA "crowded" nerve in a baby is normal. An adult range applied to a child misses severe loss.', ['tohgi', 'ouv', 'ferr']),
    F('The g-ratio', 'Axon width divided by whole fiber width. Near 0.6 the signal travels fastest for a given fiber; in the brain the best value is about 0.77. Above 0.7 the myelin is thin for its axon. A low value means thick myelin or a shrunken axon. The mean can mislead: in 24 people with CMT1A it was 0.47, because thick and thin sheaths lay side by side. Look at the spread, not only at the mean.', ['g', 'cmtp']),
    F('Axon loss: what it leaves', '- Fewer fibers, and those left have normal myelin\n- Dying now: dark balls of myelin (ovoids). First ovoids form in 1 to 2 days, macrophages enter at 3 to 4 days, foam cells can stay for 3 to 7 months\n- Growing back: a cluster of thin sprouts inside one old tube\n- Teased fiber: a row of ovoids, or short even internodes after regrowth', ['wall', 'brand']),
    F('Myelin loss: what it leaves', '- Large axons with no ring or a thin one, axon number kept at first\n- Teased fiber: one bare internode between normal ones, later several short thin ones in its place\n- Onion bulb: layers of Schwann cell processes round one axon after many rounds\nRepaired myelin is thinner and its internodes are shorter for good, so the trace stays when the disease is over.', ['rep', 'dem']),
    F('Teased fibers and electron microscopy', 'In healthy controls 82 to 91% of teased fibers are normal, 1.3 to 2.3% break down and 0.5 to 1.1% show a bare internode. Anything well above that means disease, which is how mild demyelination is caught. Electron microscopy is for unmyelinated fibers, myelin spacing, storage bodies and mitochondria. It added something in about 14% of cases in one study.', ['sima', 'ind']),
    F('Skin biopsy for small fibers', 'A 3 mm punch, 10 cm above the outer ankle, stained for PGP 9.5, at least three sections of 50 µm. Count each fiber that crosses from dermis into epidermis once. Do not count branches inside the epidermis or loose pieces. Compare with the 5th percentile for age and sex: 8.4 per mm in a woman of 25, 1.7 in a man of 85. Side effects: 0.19% of about 35,000 biopsies. There is no agreed table for young children here, so send them to a laboratory with its own norms.', ['skin', 'norm']),
    F('What the report must say', '1. Nerve, length, number of fascicles, methods done\n2. Fiber density or an estimate, and the size that is missing\n3. Even or uneven loss, within and between fascicles\n4. Myelin: thin, bare, onion bulbs, folds, each as a share\n5. Activity: ovoids and clusters\n6. Vessels, cells, amyloid, bacilli: seen or not seen, and on how many levels\n7. A conclusion with a grade of certainty, such as "probable vasculitis"\nExample: "Chronic axonal neuropathy with regeneration, no amyloid on 10 levels."', ['brand', 'pns', 'ind']),
  ],
  traps: [
    'Reading fiber loss off an H&E section. Myelin washes out in paraffin; use semithin sections, neurofilament or myelin stains.',
    'Calling a few lymphocytes round a vessel vasculitis. They are common and not specific.',
    'Using the adult fiber density for a child. A newborn has several times more fibers per mm².',
    'Stopping after one negative level when amyloid or vasculitis is the question.',
    'Counting epidermal branches as separate fibers. This turns a low skin count into a normal one.',
    'Reading clusters of sprouts as "onion bulbs". A cluster is several small rings in one tube; an onion bulb is one axon in many thin coats.',
  ],
};
const bQ: Question[] = [
  Q('nerve-biopsy', 1, 'A semithin section shows half the normal number of myelinated fibers. The fibers left have rings of normal thickness. In many places four small, thinly ringed axons sit tightly together in one outline. What happened here?', ['Repeated demyelination', 'Axon loss with regrowth', 'Normal aging only', 'Amyloid between the fibers'], 1, 'Several small rings in one outline are sprouts inside the tube of one dead fiber: proof of earlier axon loss and regrowth. Onion bulbs, the mark of repeated demyelination, are many thin coats round a single axon. Aging lowers the count but does not fill a nerve with clusters.', ['brand', 'wall']),
  Q('nerve-biopsy', 2, 'You plan a sural nerve biopsy and the patient asks about harm. Which statement fits the pooled data best?', ['Nine in ten keep a numb area, one in five has lasting pain', 'One in ten keeps a numb area, and lasting pain is almost unheard of', 'Numbness is rare if the piece is shorter than 2 cm', 'Infection is the commonest lasting problem'], 0, 'Sensory loss followed 92.9% of 478 operations and chronic pain 19.7%. A shorter piece does not shrink the numb area, it only gives less tissue to read. Infection (7.9% after biopsies) is less common and heals.', ['comp', 'ind']),
  Q('nerve-biopsy', 3, 'A 3-month-old has a nerve biopsy with 20,000 small myelinated fibers per mm², all of about the same width. No fiber is breaking down. What is the best reading?', ['Regeneration after severe axon loss', 'Hypertrophic neuropathy', 'Loss of all large fibers', 'Normal for this age'], 3, 'In the first weeks the density of small fibers is about 26,000 per mm² and sizes form a single peak until about 4 months. Two peaks appear by 2 years. "Loss of large fibers" is the trap: they have not yet grown.', ['tohgi', 'ouv']),
  Q('nerve-biopsy', 4, 'On electron microscopy a fiber measures 12 µm across and its axon 10.2 µm. What is the g-ratio, and what does it say?', ['0.15, thick myelin', '0.60, the best value', '0.85, thin myelin for the axon', '1.18, shrunken axon'], 2, 'The g-ratio is axon over whole fiber: 10.2 divided by 12 is 0.85. Values above about 0.7 in a large fiber mean thin myelin, as after demyelination and repair. A g-ratio can never exceed 1, and 0.15 comes from measuring the myelin and not the axon.', ['g', 'rep']),
  Q('nerve-biopsy', 5, 'One teased fiber shows normal dark internodes of 900 µm, then three short pale ones of 300 µm each, then normal internodes again. What does it show?', ['Wallerian degeneration of the whole fiber', 'Segmental demyelination with repair', 'Regrowth of a whole axon', 'A tomaculous neuropathy'], 1, 'One internode lost its myelin and several Schwann cells rebuilt it, each making a short, thin segment. After regrowth of a whole axon every internode beyond the injury would be short. Wallerian degeneration gives a row of ovoids, and tomacula are sausage-like swellings.', ['rep', 'sima']),
  Q('nerve-biopsy', 6, 'A 34-year-old woman has burning feet, normal reflexes and normal nerve conduction. A skin biopsy of 3.0 mm total length shows 15 fibers crossing into the epidermis. The 5th percentile for a woman in her thirties is 7.1 per mm. What do you report?', ['Normal, 15 fibers is above 7.1', 'Normal count, because the conduction studies are normal too', 'Not readable without a sural nerve biopsy', 'Reduced density, 5.0 per mm, fits small fiber neuropathy'], 3, 'Divide by the length: 15 fibers in 3.0 mm is 5.0 per mm, below 7.1. Comparing the raw count with the norm is the classic error. Conduction studies test large fibers only, so a normal result is expected in small fiber disease.', ['skin', 'norm']),
  Q('nerve-biopsy', 7, 'Which clinical setting gives a nerve biopsy the best chance to change treatment?', ['Slow numb feet over 10 years in a man of 82', 'A family with high arches and a PMP22 duplication', 'Painful foot drop, then a wrist drop three weeks later', 'Typical CIDP with clear conduction slowing'], 2, 'Painful loss of one named nerve after another suggests vasculitis, where tissue proof leads to immune treatment. Yield is 32.7% in asymmetric against 17.7% in symmetric neuropathy. A known duplication needs no tissue, and guidelines advise against routine biopsy in CIDP.', ['ind', 'cidp']),
];
const bC = C('nerve-biopsy', [
  ['Epineurium, perineurium, endoneurium', 'Outer wrap with arteries; flat cells round one fascicle; fine tissue between the fibers.'],
  ['Cut between small and large myelinated fibers', 'About 7 µm outer width.'],
  ['Myelinated fiber density in adult sural nerve', 'Controls about 6,500 to 7,300 per mm², range 3,970 to 9,318.'],
  ['g-ratio', 'Axon width over whole fiber width. Best near 0.6 in nerve. Above 0.7: thin myelin.'],
  ['Regeneration cluster', 'Several thin sprouts in the tube of one dead fiber. Proves earlier axon loss.'],
  ['Onion bulb', 'Many thin coats of Schwann cell processes and collagen round one axon. Repeated demyelination and repair.'],
  ['Ovoids', 'Balls of broken myelin in a dying fiber. First form 1 to 2 days after the axon is cut.'],
  ['How much sural nerve?', '4 to 5 cm. The numb area does not depend on the length.'],
  ['Skin biopsy for small fibers: site and stain', '3 mm punch, 10 cm above the outer ankle, PGP 9.5.'],
  ['Counting rule in the epidermis', 'Count each fiber once as it crosses the junction. No branches, no loose pieces.'],
]);
const bK: CaseFile[] = [
  K('nerve-biopsy', 1, 'Burning feet and a normal nerve test', 'A 46-year-old woman has had burning soles for a year. Strength, reflexes and nerve conduction are normal. Her doctor asks for a sural nerve biopsy.', [
    step('What do you answer?', [['Nerve conduction', 'normal'], ['Reflexes', 'normal'], ['Pinprick in the feet', 'reduced', 'low']], [
      ['-Take the sural nerve, 2 cm', 'Large fibers are fine on testing. A short sural piece would leave a numb foot and still not count the small fibers by light microscopy.'],
      ['+Take skin above the ankle', 'Right. The clinical picture points to small fibers. A 3 mm punch counts them directly with almost no harm.'],
      ['-Take nothing, the tests are normal', 'Conduction studies see only large fibers. Burning with lost pinprick still needs a small fiber test.'],
    ]),
    step('How should the punch be handled?', [], [
      ['-Formalin, then H&E on one thin section of 4 µm through the center', 'Nerve fibers in the epidermis are invisible on H&E, and a thin section catches only pieces of them.'],
      ['-Glutaraldehyde for toluidine blue', 'That is for a nerve. The fibers in the epidermis have no myelin, so nothing would stain.'],
      ['+PGP 9.5 on sections of 50 µm, at least three', 'Right. Thick sections let you follow each fiber through the junction.'],
    ]),
    step('In three sections, 10.0 mm of epidermis in total, 38 fibers cross the junction. Four of them split in two above it. Several loose pieces lie higher up. What is the count?', [['Length', '10.0 mm'], ['Crossing fibers', '38'], ['Branching above the junction', '4'], ['Loose pieces', '9']], [
      ['+3.8 per mm', 'Right. 38 crossings in 10.0 mm. Branches and pieces do not count.'],
      ['-4.2 per mm', 'This adds the four branches. A fiber counts once however often it splits.'],
      ['-5.1 per mm', 'This adds branches and loose pieces. Both are left out by the counting rules.'],
    ]),
    step('The 5th percentile for a woman in her forties is 5.7 per mm. What is the report line?', [['Her density', '3.8 per mm', 'low'], ['5th percentile', '5.7 per mm'], ['Median', '11.2 per mm']], [
      ['-Normal, above the limit for men', 'The limit for men of this age is 4.4, and 3.8 is under that too. Use the right sex and age.'],
      ['+Reduced density, supports small fiber neuropathy', 'Right. Add the count, the length, the site and the norm you used.'],
      ['-Small fiber neuropathy caused by early diabetes mellitus', 'The count tells you that fibers are gone, not why. The cause comes from the work-up.'],
    ]),
  ], 'Choose the tissue by the fiber that hurts. Small fibers are read in skin, as crossings per mm against a norm for age and sex.', ['skin', 'norm']),
  K('nerve-biopsy', 2, 'A boy who trips', 'A 7-year-old boy has tripped for a year. Now his left foot hangs and both hands are weak. No family history. A gene panel with PMP22 is negative. Spinal fluid protein is high.', [
    step('Is a nerve biopsy reasonable in a child?', [['Genes', 'negative'], ['Protein in spinal fluid', '1.4 g/L', 'high'], ['Conduction', 'slow and uneven', 'low']], [
      ['-No, children are never biopsied', 'In 316 children a biopsy gave a distinctive diagnosis in 33% and changed treatment in 25%.'],
      ['+Yes, if the answer would change treatment', 'Right. Genes are negative, the course is subacute and uneven, and an inflammatory cause is treatable. Lasting pain was rare in children (1%).'],
      ['-Yes, it is the first test in any child', 'Genetics comes first in most demyelinating neuropathies of childhood. Here it has been done.'],
    ]),
    step('The surgeon sends 4 cm of sural nerve. How do you divide it?', [], [
      ['-All in formalin, to keep it simple for the laboratory', 'You would lose the semithin sections, the best view of myelin and the only route to electron microscopy.'],
      ['-All in glutaraldehyde', 'You would lose the paraffin levels and the immune stains needed to look for cells and vessels.'],
      ['+Formalin, glutaraldehyde and a piece to tease', 'Right. Each part answers another question: cells and vessels, myelin and axons, and single fibers along their length.'],
    ]),
    step('Semithin section: some fascicles look nearly normal. In others many large axons have thin rings, some are bare, and small onion bulbs are seen. Axon number is fairly well kept. What is the pattern?', [['Thin or bare large axons', '31%', 'high'], ['Ovoids', 'few'], ['Fascicles', 'differ from each other', 'high']], [
      ['+Demyelinating and uneven', 'Right. Thin and bare large axons mean lost myelin. Difference between fascicles points to an acquired disease.'],
      ['-Axonal and chronic', 'Axons are mostly there and no clusters are described. The rings are what is wrong.'],
      ['-Normal for a 7-year-old', 'At 7 years the two sizes of fiber are well formed and large axons have thick rings. Bare axons are never normal at this rate.'],
    ]),
    step('CD68 shows clusters of macrophages round small vessels in the endoneurium. What do you write?', [['CD68', 'perivascular clusters', 'high'], ['CD3', 'scattered cells'], ['Congo red', 'negative']], [
      ['-Inherited demyelinating neuropathy, gene not yet known', 'CMT1A looks the same in every fascicle. Uneven change with macrophage clusters speaks against it.'],
      ['-Vasculitic neuropathy', 'No vessel wall is inflamed or damaged, and the change is in myelin.'],
      ['+Demyelinating neuropathy, supports CIDP', 'Right. Name the findings and say "supports". The diagnosis rests on the clinic, conduction studies and the response to treatment.'],
    ]),
  ], 'In a child the biopsy earns its place when genes are silent and a treatable cause is open. Unevenness and macrophage clusters turned the answer from inherited to inflammatory.', ['ped', 'cidp', 'fest']),
];

/* ───────────── patterns of neuropathy ───────────── */
const nT: Topic = {
  id: 'neuropathy', name: 'Patterns of neuropathy', short: 'Neuropathy', pillar: 'muscle', hue: 28, icon: 'GitBranch',
  oneLiner: 'Two basic injuries, a handful of signatures, and a few causes that must never be missed because they can be treated.',
  bigIdeas: [
    'Nerve answers injury in two ways: the axon dies or the myelin goes. Most causes end as plain axon loss, so the slide names a cause only when it shows a signature.',
    'Signatures worth hunting: a dying vessel wall, amyloid, bacilli, granulomas, lymphoma, onion bulbs, tomacula, giant axons, stored lipid.',
    'Even change in every fascicle points to genes or metabolism. Uneven change points to vessels, inflammation or infection.',
    'Macrophages that strip myelin mean CIDP or AIDP. Loops that let go at the node without macrophages mean an antibody disease that often resists IVIg.',
    'In a child start with genes, but keep treatable inflammation and storage disease on the list.',
  ],
  tools: ['neuropathy-id', 'vasculitis-hunt', 'onion-maker', 'treatable-nerve'],
  facts: [
    F('Words this topic uses', '- Axonal neuropathy: the axon dies, myelin breaks up after it\n- Demyelinating neuropathy: myelin is lost, the axon stays at first\n- Wallerian degeneration: breakdown of everything beyond a cut or dead point\n- Mononeuritis multiplex: one named nerve after another\n- CIDP: chronic inflammatory demyelinating polyradiculoneuropathy\n- GBS: Guillain-Barré syndrome; AIDP is its demyelinating form, AMAN its motor axonal form\n- CMT: Charcot-Marie-Tooth disease, inherited neuropathy\n- Nodopathy: an antibody attacks the node or the loops beside it\n- Tomaculum: a sausage-like fold of extra myelin', ['cidp', 'aman', 'hnpp']),
    F('Axonal neuropathy', 'Most neuropathies of metabolism, drugs and toxins look like this, and the slide then gives the pattern and not the cause. Stage it: active (many ovoids), chronic (few fibers, clusters of sprouts), or both at once, which means it is still going on. Human nerves are slow: in primates axons break up only after about a week, in rodents within days, and rodent nerve is clear of myelin in 12 to 14 days.', ['brand', 'wall', 'rot']),
    F('Onion bulbs', 'Each round of stripping and repair leaves spare Schwann cells round the axon. Their processes, basal lamina and collagen form rings. They say "many rounds", not one disease: CMT1, CIDP and others make them. In CMT1A all 24 biopsies had them, 11 with thickened myelin folds as well, density averaged 3,269 per mm² and median motor speed was 18.6 m/s. So axons are lost too, and that causes the weakness.', ['dem', 'brand', 'cmtp']),
    F('CIDP', 'The guideline of 2021 advises against routine biopsy. Take one when the picture is unclear or treatment fails. Supportive findings:\n- thin myelin with small onion bulbs\n- bare or thin internodes on teasing\n- macrophage clusters round small endoneurial vessels\n- myelin being stripped on electron microscopy\nLoss differs between fascicles. Efgartigimod was approved in the United States on June 21, 2024: 214 of 322 (66.5%) responded in the open stage.', ['cidp', 'efg', 'fest', 'fcrn'], { updated: 'Updated 2024' }),
    F('Guillain-Barré syndrome', '- AIDP: macrophages push between healthy-looking myelin layers and strip them\n- AMAN: the nodes lengthen first, then macrophages slip under the loops to the axon. Myelin stays. Some weakness can reverse fast because axons are blocked, not dead\nNo biopsy is needed. IVIg (0.4 g/kg a day for 5 days) or plasma exchange treats both. If it worsens beyond 8 weeks, about 5% of cases, rename it acute-onset CIDP.', ['koike', 'aman', 'gbs'], { updated: 'Updated 2023' }),
    F('Autoimmune nodopathy', 'Antibodies to neurofascin 155, contactin 1, Caspr1 or all neurofascins. Myelin loops let go of the axon beside the node, and there are no macrophages and no onion bulbs to speak of. Neurofascin 155 was found in 7% of 533 people labeled CIDP, often in their twenties, with tremor. Only 3 of 11 answered IVIg, against 42 of 46 without the antibody. Small series favor rituximab. Since 2021 this is a separate disease, not a form of CIDP.', ['node', 'cidp'], { updated: 'Updated 2021' }),
    F('Vasculitis', 'Look in the epineurium: arteries of 50 to 300 µm are hit, and fibers die in wedges or whole fascicles.\n- Definite: inflammation in the wall plus damage (fibrinoid necrosis, broken wall, clot, or scar with iron)\n- Probable: cells round a vessel plus a helper sign: IgM, C3 or fibrinogen in vessels, iron, uneven fiber loss, active axon breakdown, or damage in the peroneus brevis muscle\n- Cells round a vessel alone: not enough\nSteroids come first, with a second drug if it moves fast.', ['pns', 'blaes', 'hui']),
    F('Nerve alone, or nerve with muscle?', 'With superficial peroneal nerve plus peroneus brevis, 22 of 70 had definite vasculitis: nerve showed it in 20, muscle in 11, so muscle alone found 2. Sensitivity was 60% for definite, 86% if suspicious findings count, with 85% specificity. Sural nerve plus thigh muscle added just 1 of 24. So add muscle when you take the peroneal nerve, and do not bother with the thigh.', ['col', 'benn'], { varies: true }),
    F('Amyloid', 'Glassy pink lumps in the endoneurium and in small vessel walls: orange on Congo red, apple green under crossed polarizers. Then type it, since light chain and transthyretin need different treatment. In 69 nerves from people with TTR variants it was seen in 50 (73%), only 13 of 27 with Phe64Leu. A negative nerve does not exclude it. CIDP is the commonest wrong label. Early-onset disease takes small fibers first. FDA-approved for TTR polyneuropathy: patisiran, vutrisiran, eplontersen. Gene editing (nex-z) is in phase 3.', ['ttr', 'tozza', 'ttrrx', 'epl', 'nexz', 'ind'], { updated: 'Updated 2026' }),
    F('Leprosy and sarcoid', 'Leprosy can sit in nerve without skin signs. It ranges from granulomas with few bacilli to foam cells full of them. In 52 people only 11.5% had visible bacilli; in another 18 it was 44%. So a negative Fite stain does not exclude it, and a granuloma or foam cells in a thick nerve should raise it. In those 52 the nerve deficit did not improve over multidrug treatment, so time counts.\nSarcoid: epineurial granulomas in all 11 of a series, necrotizing vasculitis in 7, and muscle granulomas in 9 of 10. Only 2 were known to have sarcoid before.', ['lep', 'lep2', 'sarc']),
    F('Diabetes and blood proteins', '- Diabetes: fibers about 3,000 per mm² in established disease, thick capillary basement membrane. Vessel change is there even when fiber density is still normal\n- Anti-MAG (IgM): numb feet, poor balance, tremor. Myelin layers stand 20 to 30 nm apart instead of 2 to 4 nm, with IgM in the gaps\n- POEMS: axon loss (22% of teased fibers against 7% in CIDP), many small epineurial vessels, little inflammation, no moderate or large onion bulbs in 35 nerves. The light chain is lambda in over 95%', ['sima', 'malik', 'mag', 'brand', 'poems', 'disp']),
    F('Inherited neuropathy', '- CMT1A: PMP22 duplication, up to half of all CMT. Onion bulbs, the same in every fascicle\n- HNPP: PMP22 deletion in 80%. Tomacula. They suggest it and do not prove it\n- CMT2A: MFN2. Axon loss, odd mitochondria on electron microscopy\n- CMT4 types: folded myelin, onion bulbs made of bare basal lamina\nArm motor speed sorts them: under 35 m/s demyelinating, 35 to 45 intermediate, above 45 axonal. Genes replaced biopsy here. Few cells do not rule it out: 12% of CMT1 nerves held a small cluster and 21% marked edema.', ['grc', 'hnpp', 'brand', 'fest'], { updated: 'Updated 2024' }),
    F('Children', 'Of 520 people with CMT aged 3 to 20, 54.2% had CMT1A, 6.0% MFN2, 2.9% MPZ, and 15.6% had no gene found.\n- Giant axonal neuropathy: axons swollen with filaments under a thin sheath; tightly curled hair in all 45 studied, white matter change in 76%, walking lost at a mean of 8.3 years. Gene therapy into the spinal fluid is still in trials\n- Metachromatic leukodystrophy: thin myelin, stored sulfatide that turns brown with acid cresyl violet on frozen tissue. Gene therapy (March 2024) works before or just after the first signs, so speed matters. See [[leukodystrophy]]', ['kids', 'gan', 'gant', 'dys', 'lenm'], { updated: 'Updated 2024' }),
  ],
  traps: [
    'Calling TTR amyloid CIDP. Do Congo red on several levels in every nerve from an adult whose "CIDP" ignores treatment.',
    'Equating onion bulbs with CMT. CIDP makes them too. Compare the fascicles and the genes.',
    'Writing "vasculitis" for cells round an intact vessel. Without wall damage it is at most probable, and only with a helper sign.',
    'Excluding leprosy on one negative acid-fast stain.',
    'Giving IVIg again and again in a young adult with tremor and "CIDP". Test for antibodies to the node.',
    'Ruling out an inherited disease because a few lymphocytes or edema are present.',
  ],
};
const nQ: Question[] = [
  Q('neuropathy', 1, 'A 61-year-old man has a painful foot drop, then an ulnar palsy. In the epineurium one artery of 120 µm has a smudged red wall with nuclear dust and many lymphocytes and neutrophils. One fascicle is almost empty of fibers, the next is full. What do you report?', ['Inflammation only, repeat the biopsy', 'Probable vasculitis', 'Definite vasculitis', 'CIDP with an uneven pattern'], 2, 'Cells in the wall plus fibrinoid necrosis meet the definition of definite vasculitic neuropathy. "Probable" is for cells round a vessel without wall damage but with a helper sign. Uneven loss fits both, but CIDP does not destroy arteries.', ['pns', 'blaes']),
  Q('neuropathy', 2, 'A 68-year-old man was treated with IVIg for "CIDP" for two years and keeps losing weight and strength. He faints on standing. His sural nerve shows severe axon loss and smooth pink lumps beside small vessels. Which stain settles it?', ['Congo red with crossed polarizers, then typing', 'CD68 to count the macrophages in each fascicle', 'Wade-Fite for bacilli', 'PGP 9.5 on the nerve'], 0, 'Glassy lumps, fainting and failed IVIg suggest amyloid. CIDP is the commonest wrong diagnosis in transthyretin disease. Congo red proves amyloid and typing chooses the treatment. CD68 would mark macrophages in any degenerating nerve and proves nothing here.', ['tozza', 'ttr']),
  Q('neuropathy', 3, 'A 24-year-old has weakness over four months and a coarse hand tremor. IVIg did nothing. On electron microscopy the myelin loops beside the nodes are detached from the axon and no macrophages are seen. What fits best?', ['AIDP', 'CMT1A', 'Anti-MAG neuropathy', 'Antibodies to neurofascin 155'], 3, 'Loops that let go without macrophages, a young adult with tremor and no answer to IVIg: nodopathy. Only 3 of 11 people with this antibody answered IVIg. AIDP is over in weeks and is stripped by macrophages, and anti-MAG disease affects older people with an IgM protein.', ['node', 'cidp']),
  Q('neuropathy', 4, 'In a 10-year-old the semithin section shows large onion bulbs round most axons, the same in all seven fascicles, and one cluster of six lymphocytes. Motor speed in the arm is 19 m/s everywhere. What next?', ['Start steroids for CIDP', 'Test for the PMP22 duplication', 'Stain for amyloid', 'Repeat the biopsy from the other leg'], 1, 'Evenness between fascicles and even slowing point to CMT1A. The cluster of lymphocytes is the bait: 12% of CMT1 biopsies had one. Steroids would expose a child to harm for a gene disease. Amyloid makes axon loss in adults, not big onion bulbs in a child.', ['fest', 'cmtp', 'grc']),
  Q('neuropathy', 5, 'A nerve shows many thick, dark, sausage-like rings up to twice the width of normal fibers, with squeezed axons inside. The patient, 19, woke with a wrist drop that cleared in weeks. Which finding do you expect?', ['Loss of one PMP22 copy', 'MFN2 variant', 'Extra PMP22 copy', 'IgM kappa paraprotein in blood'], 0, 'Tomacula plus short palsies after pressure suggest hereditary neuropathy with liability to pressure palsies. A deletion of PMP22 explains 80%. The extra copy is CMT1A, with onion bulbs and slow steady weakness. MFN2 gives axon loss.', ['hnpp', 'grc']),
  Q('neuropathy', 6, 'You choose tissue for suspected vasculitis. The superficial peroneal nerve is involved. What does published experience support?', ['Nerve alone, since muscle never adds', 'Peroneal nerve with peroneus brevis in one cut', 'Thigh muscle alone, as it spares sensation', 'Sural nerve with thigh muscle in everyone'], 1, 'In 70 combined peroneal biopsies muscle showed vasculitis in 11 of 22 definite cases, two of them not seen in nerve, through the same wound. Thigh muscle beside a sural nerve added only 1 of 24. Muscle alone would have missed half.', ['col', 'benn']),
  Q('neuropathy', 7, 'A 3-year-old walks clumsily. His hair is tightly curled, unlike that of his parents. The semithin section shows pale axons far wider than their neighbors, under a thin rim of myelin. What fills them?', ['Sulfatide granules', 'Amyloid', 'Neurofilament', 'Glycogen'], 2, 'Giant axons packed with intermediate filaments and curled hair mean giant axonal neuropathy, caused by loss of gigaxonin, which clears filaments. Sulfatide collects in Schwann cells and macrophages in metachromatic leukodystrophy, not in the axon.', ['gan', 'dys']),
];
const nC = C('neuropathy', [
  ['Wallerian degeneration', 'Breakdown of axon and myelin beyond the point where the axon died or was cut.'],
  ['Definite vasculitic neuropathy', 'Inflammation in a vessel wall plus damage to that wall, old or fresh.'],
  ['Size and place of vessels hit in nerve vasculitis', 'Epineurial arteries, mostly 50 to 300 µm across.'],
  ['Amyloid in TTR nerve biopsies', '73% of 69. A negative nerve does not exclude it.'],
  ['Tomaculum', 'Sausage-like fold of extra myelin. Suggests HNPP, a PMP22 deletion in 80%.'],
  ['CMT1A under the microscope', 'PMP22 duplication: onion bulbs, the same in every fascicle.'],
  ['CMT by arm motor speed', 'Under 35 m/s demyelinating, 35 to 45 intermediate, above 45 axonal.'],
  ['AMAN: first change', 'The node of Ranvier lengthens; macrophages then reach the axon. Myelin stays.'],
  ['Nodopathy antibodies', 'Neurofascin 155, contactin 1, Caspr1, all neurofascins. Poor answer to IVIg.'],
  ['Anti-MAG myelin', 'Layers 20 to 30 nm apart instead of 2 to 4 nm.'],
]);
const nK: CaseFile[] = [
  K('neuropathy', 1, 'CIDP that did not listen', 'A 57-year-old man with numb, burning feet for two years. He has diarrhea, faints on standing and lost 9 kg. Conduction studies showed some slowing. IVIg for "CIDP" failed.', [
    step('You receive a sural nerve. What do you order with the first H&E?', [['Response to IVIg', 'none', 'low'], ['Blood pressure on standing', 'falls by 40 mmHg', 'low'], ['Spinal fluid protein', '0.8 g/L', 'high']], [
      ['+Congo red on several levels', 'Right. Failed IVIg with autonomic failure is amyloid until shown otherwise, and deposits are patchy.'],
      ['-Only CD3 and CD68, to grade CIDP', 'This repeats the earlier wrong turn. Slowing and raised protein occur in amyloid nerves with severe axon loss.'],
      ['-Nothing until the H&E is read', 'A few small deposits are easy to miss on H&E. Order the stain up front.'],
    ]),
    step('Level 1 is negative. On level 6, one vessel wall and two lumps are orange. How do you confirm?', [['Fiber density', '1,900 per mm²', 'low'], ['Onion bulbs', 'none']], [
      ['-Masson trichrome', 'It colors scar blue and amyloid a dull blue gray. It proves nothing.'],
      ['+Crossed polarizers on the Congo red slide', 'Right. Amyloid turns apple green. Collagen stays white.'],
      ['-Repeat the biopsy on the other side for more tissue', 'You have the answer in front of you. Another numb foot is not needed.'],
    ]),
    step('It is amyloid. What now?', [], [
      ['-Report "amyloid neuropathy" now and leave typing to the clinic', 'Light chain amyloid needs treatment of a plasma cell clone, transthyretin amyloid needs a silencer. The type is the message.'],
      ['-Assume light chain, the commonest type', 'A wrong guess may lead to chemotherapy for a gene disease.'],
      ['+Type it: mass spectrometry or immunostains, and TTR gene', 'Right. Look for a monoclonal protein at the same time.'],
    ]),
    step('Typing shows transthyretin, and the gene carries Val30Met. Which treatment does this open?', [['TTR', 'Val30Met'], ['Monoclonal protein', 'none']], [
      ['-Higher dose of IVIg', 'It does nothing for amyloid.'],
      ['+A TTR silencer', 'Right. Patisiran, vutrisiran and eplontersen are approved in the United States for adults with this polyneuropathy. Relatives should be offered testing.'],
      ['-Rituximab', 'That is for antibody disease at the node or anti-MAG neuropathy.'],
    ]),
  ], 'CIDP is the commonest wrong label for TTR neuropathy. Congo red on many levels, polarizers, then typing. Report: "Amyloid neuropathy, transthyretin type, severe axon loss."', ['tozza', 'ttr', 'ttrrx', 'epl', 'ind']),
  K('neuropathy', 2, 'High arches', 'A 9-year-old girl has high arches and weak ankles. Her father has the same feet and was told he had "old polio". Reflexes are absent.', [
    step('What should be done first?', [['Arm motor speed, girl', '20 m/s', 'low'], ['Arm motor speed, father', '19 m/s', 'low'], ['Conduction block', 'none']], [
      ['-Sural nerve biopsy', 'Possible, but a blood test can answer the question without a numb foot.'],
      ['+Test PMP22 copy number', 'Right. Even slowing under 35 m/s in two generations is demyelinating CMT. CMT1A makes up 54% of CMT between 3 and 20 years.'],
      ['-Trial of steroids for three months', 'No conduction block, no spread over months, and a father with the same disease: this is not CIDP.'],
    ]),
    step('A biopsy had been taken elsewhere already. Semithin: few fibers, each in a stack of thin rings, the same in every fascicle. What are the rings?', [['Density', '3,100 per mm²', 'low'], ['Onion bulbs', 'most fibers', 'high']], [
      ['-Sprouts from a dead fiber', 'Sprouts are several small myelinated rings side by side, not coats round one axon.'],
      ['-Layers of extra myelin', 'The rings are pale and thin and lie outside the myelin sheath.'],
      ['+Schwann cell processes', 'Right. With basal lamina and collagen they are the scar of many rounds of stripping and repair.'],
    ]),
    step('The first report says "CIDP, lymphocytes seen". You find eight lymphocytes in one fascicle. How do you weigh them?', [['Lymphocytes', 'one cluster of 8'], ['Difference between fascicles', 'none']], [
      ['+Weak evidence, evenness counts more', 'Right. In 42 CMT1 nerves 12% had a small cluster, and none differed between fascicles.'],
      ['-They prove CIDP', 'A single cluster occurs in gene disease. Steroids on this basis would be a mistake.'],
      ['-They prove infection', 'No organism or granuloma is described.'],
    ]),
    step('The PMP22 test shows three copies. What is the report line?', [['PMP22', '3 copies', 'high']], [
      ['-Hereditary neuropathy with liability to pressure palsies', 'That is one copy, with tomacula and passing palsies.'],
      ['-Giant axonal neuropathy, which can look like ordinary CMT', 'Axons here are not swollen, and the gene is another one.'],
      ['+Hypertrophic demyelinating neuropathy, consistent with CMT1A', 'Right. The first report is amended, and the father gets the right name for his feet.'],
    ]),
  ], 'Genes first in an inherited pattern. If a biopsy exists, evenness across fascicles beats a stray cluster of lymphocytes.', ['grc', 'kids', 'fest', 'cmtp']),
];

const notConfirmed = [
  'The curve of speed against g-ratio uses a formula from 1951 whose paper is not open. Its peak (0.607) matches the open source for nerve.',
  'The speed per micrometer (5.7 and 4.6) was measured in cats.',
  'Newborn and lifetime fiber densities (26,300, 9,560, 6,480 and 3,480 per mm²) were read in the abstract only.',
  'The vasculitis categories of the Peripheral Nerve Society, and the 70 combined biopsies of 2000, were read in the abstracts only.',
  'The efgartigimod approval and trial figures come from a news report, not from the label.',
  'That most toxic and metabolic neuropathies show plain axon loss without a signature is general teaching; no count was found in an open source.',
  'The time course of ovoids and foam cells comes from an online reference; the animal figures do not transfer directly to people.',
];
export const DOMAIN: Domain = { sources, topics: [bT, nT], questions: [...bQ, ...nQ], flashcards: [...bC, ...nC], cases: [...bK, ...nK], notConfirmed };
