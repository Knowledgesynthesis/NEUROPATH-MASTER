// What each stain does to each material. Every slide on the site is drawn from numbers, so the same tissue can be stained again and again.

/** Everything a slide can be made of besides nuclei. */
export type Mat =
  | 'neuropil' | 'white' | 'fiber' | 'loose' | 'collagen' | 'retic' | 'basement' | 'wall' | 'muscle' | 'endo' | 'elastic' | 'blood' | 'edema' | 'fibrin' | 'necrosis' | 'pus' | 'clear' | 'glass'
  | 'mucin' | 'keratin' | 'calcium' | 'bone' | 'hyaline' | 'colloid' | 'cholesterol' | 'oil' | 'cartilage'
  | 'cyto' | 'pale' | 'halo' | 'foam' | 'gemisto' | 'nissl' | 'red' | 'rhabdoid' | 'oncocyte' | 'baso' | 'glycogen' | 'plasma' | 'epi' | 'schwann' | 'granule' | 'cilia' | 'mucocyte'
  | 'rosenthal' | 'egb' | 'lipofuscin' | 'melanin' | 'neuromelanin' | 'iron' | 'hirano' | 'gvd' | 'amylacea'
  | 'plaque' | 'core' | 'caa' | 'tangle' | 'thread' | 'neurite' | 'pick' | 'lewy' | 'lewyneurite' | 'gci' | 'tdp' | 'fus' | 'polyq' | 'prp' | 'grain' | 'coil' | 'tuft' | 'bunina'
  | 'axon' | 'spheroid' | 'debris' | 'vacuole'
  | 'viral' | 'negri' | 'bacteria' | 'afbacilli' | 'yeast' | 'capsule' | 'hypha' | 'toxocyst' | 'worm';

export type Paint = { c: string; o?: number };
type Table = Partial<Record<Mat, string | [string, number]>>;
export type At = 'nuc' | 'cyto' | 'mem' | 'dot' | 'gran';

export interface Stain {
  id: string; name: string; group: 'tinctorial' | 'ihc' | 'light';
  /** what it shows, in a few words */
  shows: string;
  bg: string;
  /** nuclei: pale to dark */
  nuc: [string, string];
  mats: Table; other: string | [string, number];
  /** antibodies only */
  at?: At; base?: number;
}

const HE: Table = {
  neuropil: '#f1cddc', white: '#f3c3d4', fiber: '#e39ab8', loose: '#f8e6ed', collagen: '#ef9fb6', retic: ['#ef9fb6', 0.5], basement: '#e58fae', wall: '#e77f9f', muscle: '#e0708f', endo: '#d98bb0', elastic: '#e888a4', blood: '#d8403c', edema: '#fbf1f4', fibrin: '#e0526f', necrosis: '#eeb6c0', pus: '#d9b6d2', clear: '#fdf9fb', glass: '#fdfbfc',
  mucin: '#dcd8ee', keratin: '#f08a86', calcium: '#5b4a8c', bone: '#e46f93', hyaline: '#f2a8b8', colloid: '#ef9fb2', cholesterol: '#fffdfd', oil: '#fff6e9', cartilage: '#c9c3e6',
  cyto: '#eab4cd', pale: '#f6e2ea', halo: '#fdf7fa', foam: '#f7eaee', gemisto: '#f08fa8', nissl: '#a882bd', red: '#ec5068', rhabdoid: '#ee8fa4', oncocyte: '#ef7f8d', baso: '#a98cc8', glycogen: '#fcf4f7', plasma: '#a67fbd', epi: '#e7a6c4', schwann: '#ecb0c6', granule: '#ea8d9c', cilia: '#d98bb0', mucocyte: '#d6d3ec',
  rosenthal: '#e5283f', egb: '#ee4a5c', lipofuscin: '#b98238', melanin: '#4a2a18', neuromelanin: '#3c2317', iron: '#a7702c', hirano: '#f0637f', gvd: '#8f79b6', amylacea: '#a9a3cf',
  plaque: ['#e7bccd', 0.55], core: '#ee9db2', caa: '#ec8ea6', tangle: '#a184bd', thread: ['#e0a6c0', 0.15], neurite: ['#dba0be', 0.35], pick: '#a995cd', lewy: '#ee6a86', lewyneurite: ['#ee9fb4', 0.3], gci: ['#e9b4c8', 0.25], tdp: ['#d9a3bf', 0.2], fus: '#8f79b6', polyq: '#ee8fa6', prp: ['#e9b0c4', 0.5], grain: ['#e0a6c0', 0.12], coil: ['#dba0be', 0.15], tuft: ['#dba0be', 0.15], bunina: '#e5283f',
  axon: ['#dc8fae', 0.5], spheroid: '#f07f98', debris: '#eab2c4', vacuole: '#fefafc',
  viral: '#a03f86', negri: '#e5283f', bacteria: '#7a5fa8', afbacilli: ['#c9a3c4', 0.3], yeast: '#e9dbe8', capsule: '#fefcfd', hypha: '#b08fc0', toxocyst: '#9b7fbb', worm: '#eaa0b6',
};
const he: Stain = { id: 'he', name: 'H&E', group: 'tinctorial', shows: 'nuclei blue, protein pink', bg: '#fdfbfc', nuc: ['#a793cb', '#2c1b5a'], mats: HE, other: '#f1cddc' };

const t = (id: string, name: string, shows: string, bg: string, nuc: [string, string], mats: Table, other: string | [string, number]): Stain => ({ id, name, group: 'tinctorial', shows, bg, nuc, mats, other });
/** antibody: brown where the protein is, pale blue nuclei elsewhere. base = share of ordinary cells that carry it */
const ab = (id: string, name: string, at: At, shows: string, mats: Mat[] = [], base = 0): Stain => ({ id, name, group: 'ihc', shows, at, base, bg: '#fbfaf8', nuc: ['#b4c3dc', '#5f7cab'], mats: { ...IHC0, ...Object.fromEntries(mats.map((m) => [m, DAB])) }, other: ['#dfe6f0', 0.55] });
export const DAB = '#7b4416';
const IHC0: Table = { neuropil: '#eef1f6', white: '#edf0f5', loose: '#f7f8fa', clear: '#fcfcfc', glass: '#fbfaf8', blood: '#d9c3b6', halo: '#fbfbfb', vacuole: '#fdfdfd', capsule: '#fdfdfd', foam: '#f4f5f8', cholesterol: '#ffffff', mucin: '#edf0f8', edema: '#fafafa', melanin: '#4a2a18', neuromelanin: '#3c2317', lipofuscin: '#b98238', iron: '#a7702c', calcium: '#8b93b8', collagen: '#e9ecf2', thread: ['#dfe6f0', 0.1], neurite: ['#dfe6f0', 0.1], plaque: ['#dfe6f0', 0.2], grain: ['#dfe6f0', 0.05], coil: ['#dfe6f0', 0.05], tuft: ['#dfe6f0', 0.05], gci: ['#dfe6f0', 0.1], tdp: ['#dfe6f0', 0.1], lewyneurite: ['#dfe6f0', 0.1], prp: ['#dfe6f0', 0.2], axon: ['#dfe6f0', 0.3], retic: ['#dfe6f0', 0.3] };

export const STAINS: Record<string, Stain> = Object.fromEntries([
  he,
  t('pas', 'PAS', 'sugar: basement membrane, glycogen, fungus, magenta', '#fdfbfd', ['#b6bedc', '#4d5f9c'], { neuropil: '#f3e3ee', white: '#f4e4ee', basement: '#c2187e', wall: '#e0a2c8', glycogen: '#cf2f93', yeast: '#c2187e', capsule: '#e9a9cf', hypha: '#c2187e', mucin: '#d879b3', mucocyte: '#c2187e', amylacea: '#b5278a', egb: '#c83a93', core: '#dd9cc6', colloid: '#d253a2', hyaline: '#dc8cbd', foam: '#edd0e2', toxocyst: '#b9569c', clear: '#fefdfe', halo: '#fdfafc', blood: '#e2a9a6', lipofuscin: '#c48a6a', collagen: '#eec6dc', vacuole: '#fefdfe', calcium: '#8c7fb5' }, '#f0d9e8'),
  t('retic', 'Reticulin', 'type III collagen and basement membrane, black', '#faf6ef', ['#d8cbb9', '#a08f78'], { retic: '#171310', basement: '#1f1a15', wall: '#54483a', collagen: '#9a7d5c', neuropil: '#f4ede2', white: '#f4ede2', clear: '#fcfaf6', halo: '#faf6ef', calcium: '#6d6152', blood: '#dccab2', elastic: '#3c332a', melanin: '#3a2a1c' }, '#efe5d6'),
  t('trichrome', 'Trichrome', 'collagen blue, muscle and fibrin red', '#fbfafc', ['#8a6f8e', '#3b2440'], { collagen: '#4f7fc4', retic: ['#4f7fc4', 0.6], basement: '#5b88c9', wall: '#c05a78', muscle: '#c4435e', elastic: '#a84d72', neuropil: '#ecd5de', white: '#e6cbd8', fiber: '#d695ae', fibrin: '#c81e3c', hyaline: '#7f9fd0', blood: '#d5402f', rosenthal: '#c81e3c', egb: '#d23f55', clear: '#fdfdfe', bone: '#4f7fc4', mucin: '#c9d8ee', caa: '#9db7dc' }, '#e9cfd9'),
  t('congo', 'Congo red', 'amyloid, salmon orange in plain light', '#fdfbf9', ['#b3b9d6', '#55629b'], { core: '#dd5f3c', caa: '#dd5f3c', plaque: ['#f0cdbd', 0.35], colloid: '#eec0b0', neuropil: '#f6ece8', white: '#f6ece8', wall: '#eecabf', collagen: '#f0cfc5', tangle: ['#e59a80', 0.5], elastic: '#eda08a', blood: '#e7b6a6', clear: '#fefdfc' }, '#f3e3dd'),
  { id: 'polar', name: 'Congo red, crossed polarizers', group: 'light', shows: 'amyloid turns apple green; the rest goes dark', bg: '#0c0d10', nuc: ['#1a1c22', '#15171c'], mats: { core: '#7ddc4c', caa: '#7ddc4c', plaque: ['#2c3a22', 0.4], collagen: '#8d8f86', bone: '#77786f', cholesterol: '#e9e6c9', tangle: ['#5c9a3e', 0.6], neuropil: '#111318', white: '#14171b' }, other: '#14161b' } as Stain,
  t('lfb', 'Luxol fast blue', 'myelin, blue', '#fbfbfd', ['#b79cc6', '#5a3573'], { white: '#3f8fc9', neuropil: '#e5e1ef', axon: ['#3f8fc9', 0.7], debris: '#3f8fc9', foam: '#efeaf4', clear: '#fdfdfe', wall: '#eac2d6', collagen: '#eab6cd', blood: '#7fb0d6', schwann: '#9ec3e0', nissl: '#a06cb4', vacuole: '#fdfdfe' }, '#ecdfea'),
  t('silver', 'Silver (Bielschowsky)', 'axons, tangles and plaques, black', '#f8f1e2', ['#cdb58d', '#8f7447'], { axon: '#1c140c', tangle: '#120d08', thread: '#1f1710', neurite: '#1a120b', plaque: '#8c6a3c', core: '#5d4322', pick: '#1a120b', spheroid: '#2a1e12', neuropil: '#ecd9b4', white: '#dfc592', lewy: ['#c9a568', 0.7], grain: '#2a1e12', coil: '#1f1710', tuft: '#2a1e12', clear: '#fbf6ea', blood: '#c29a5a', wall: '#d3b27a', halo: '#f8f1e2', nissl: '#c39b5c', caa: '#b08a52' }, '#e6cf9f'),
  t('gms', 'GMS silver', 'fungal walls, black on green', '#eef5ef', ['#a9c9b2', '#6b9c7b'], { yeast: '#15120f', hypha: '#15120f', toxocyst: '#7d9a80', neuropil: '#cfe5d3', white: '#cbe2d0', mucin: '#8c9a86', capsule: '#eef5ef', amylacea: '#3b3a33', clear: '#f5faf6', necrosis: '#bcd9c3', blood: '#9cc3a7', basement: '#6f8a74' }, '#c6e0cd'),
  t('mucicarmine', 'Mucicarmine', 'mucin and the cryptococcal capsule, rose', '#fefcf8', ['#c5c0b6', '#5f5a52'], { capsule: '#dd2f63', mucin: '#e0527f', mucocyte: '#dd2f63', yeast: '#c9305a', neuropil: '#f6eed8', white: '#f5ecd3', clear: '#fefdfa' }, '#f3ead2'),
  t('iron', 'Prussian blue', 'ferric iron, blue', '#fefbfc', ['#e3a7b4', '#a14a62'], { iron: '#1f5fb8', neuropil: '#fae3e8', white: '#f9e0e6', blood: '#eec0b8', clear: '#fefdfd', lipofuscin: '#b98238', neuromelanin: '#3c2317', melanin: '#4a2a18' }, '#f7d9e0'),
  t('gram', 'Gram', 'bacteria, violet or pink', '#fefdf9', ['#eab7b0', '#b35a55'], { bacteria: '#3a1f86', neuropil: '#faecd9', white: '#f9ead5', pus: '#f3cfc0', fibrin: '#e5a9a0', clear: '#fefefb', necrosis: '#f5dccb' }, '#f6e0cf'),
  t('afb', 'Ziehl-Neelsen', 'mycobacteria, red rods on blue', '#f9fbfd', ['#9fb8dc', '#3e68a8'], { afbacilli: '#d4143c', neuropil: '#dbe7f4', white: '#d8e5f3', necrosis: '#cfdff0', collagen: '#bcd2ea', clear: '#fcfdfe', lipofuscin: '#c4707a' }, '#cfe0f2'),
  t('acres', 'Acid cresyl violet', 'sulfatide turns brown (metachromasia)', '#fcfbfd', ['#a892cb', '#3b2276'], { foam: '#a0662c', debris: '#a0662c', neuropil: '#eee6f6', white: '#e6dcf1', clear: '#fdfdfe' }, '#e6dcf1'),
  t('nissl', 'Cresyl violet (Nissl)', 'neuron bodies and nuclei, violet', '#fcfbfd', ['#a892cb', '#3b2276'], { nissl: '#7a55ab', neuropil: '#f3f0f7', white: '#f4f1f8', clear: '#fdfdfe' }, '#eee9f5'),

  ab('gfap', 'GFAP', 'cyto', 'astrocytes and their fibrils', ['fiber', 'gemisto']),
  ab('olig2', 'OLIG2', 'nuc', 'glial nuclei; most diffuse gliomas'),
  ab('s100', 'S100', 'cyto', 'Schwann cells, glia, melanocytes', ['schwann']),
  ab('sox10', 'SOX10', 'nuc', 'Schwann cells, oligodendrocytes, melanocytes'),
  ab('syn', 'Synaptophysin', 'cyto', 'synapses and neuronal tumors', ['neuropil']),
  ab('chromo', 'Chromogranin A', 'gran', 'dense core granules'),
  ab('neun', 'NeuN', 'nuc', 'mature neurons'),
  ab('nf', 'Neurofilament', 'cyto', 'axons', ['axon', 'spheroid']),
  ab('app', 'Beta-APP', 'cyto', 'transport that has stopped in axons', ['spheroid']),
  ab('mbp', 'Myelin basic protein', 'cyto', 'myelin', ['white', 'debris']),
  ab('ema', 'EMA', 'mem', 'meningothelium, epithelium, perineurium, ependymal dots'),
  ab('sstr2', 'SSTR2A', 'mem', 'meningioma'), ab('pr', 'Progesterone receptor', 'nuc', 'meningioma, many grade 1'),
  ab('ck', 'Cytokeratin', 'cyto', 'epithelium', ['epi', 'keratin']), ab('ck7', 'CK7', 'cyto', 'lung, breast, others'), ab('ck20', 'CK20', 'cyto', 'colon, Merkel'),
  ab('ttf1', 'TTF-1', 'nuc', 'lung, thyroid, posterior pituitary'), ab('gata3', 'GATA3', 'nuc', 'breast, bladder'), ab('pax8', 'PAX8', 'nuc', 'kidney, thyroid, ovary'), ab('cdx2', 'CDX2', 'nuc', 'gut'), ab('p40', 'p40', 'nuc', 'squamous'),
  ab('hmb45', 'HMB45', 'cyto', 'melanocytes'), ab('melana', 'Melan-A', 'cyto', 'melanocytes'),
  ab('cd3', 'CD3', 'mem', 'T cells'), ab('cd20', 'CD20', 'mem', 'B cells'), ab('cd138', 'CD138', 'mem', 'plasma cells'), ab('cd68', 'CD68', 'gran', 'macrophages and microglia', ['foam']), ab('cd163', 'CD163', 'cyto', 'macrophages', ['foam']), ab('cd1a', 'CD1a', 'mem', 'Langerhans cells'), ab('cd207', 'Langerin', 'gran', 'Langerhans cells'), ab('hla', 'HLA-DR', 'cyto', 'activated microglia'),
  ab('cd34', 'CD34', 'mem', 'endothelium; some tumors', ['endo']), ab('cd99', 'CD99', 'mem', 'Ewing sarcoma and others'), ab('sma', 'Smooth muscle actin', 'cyto', 'vessel walls', ['wall', 'muscle']), ab('desmin', 'Desmin', 'cyto', 'muscle'),
  ab('ki67', 'Ki-67', 'nuc', 'cells in cycle', [], 0.005), ab('p53', 'p53', 'nuc', 'piles up when TP53 is mutated', [], 0.02),
  ab('atrx', 'ATRX', 'nuc', 'every normal nucleus; lost in astrocytoma', [], 1), ab('idh', 'IDH1 R132H', 'cyto', 'the mutant enzyme only'),
  ab('k27m', 'H3 K27M', 'nuc', 'the mutant histone only'), ab('k27me3', 'H3K27me3', 'nuc', 'every normal nucleus; lost in some tumors', [], 1), ab('g34', 'H3 G34R', 'nuc', 'the mutant histone only'), ab('braf', 'BRAF V600E', 'cyto', 'the mutant protein only'),
  ab('ini1', 'INI1 (SMARCB1)', 'nuc', 'every normal nucleus; lost in AT/RT', [], 1), ab('brg1', 'BRG1 (SMARCA4)', 'nuc', 'every normal nucleus', [], 1),
  ab('lin28a', 'LIN28A', 'cyto', 'ETMR, some AT/RT and germ cell tumors'), ab('bcat', 'Beta-catenin', 'cyto', 'nuclear when WNT is on'), ab('yap1', 'YAP1', 'nuc', 'medulloblastoma WNT and SHH'), ab('gab1', 'GAB1', 'cyto', 'medulloblastoma SHH'), ab('otx2', 'OTX2', 'nuc', 'medulloblastoma outside SHH'),
  ab('l1cam', 'L1CAM', 'mem', 'ZFTA-fusion ependymoma'), ab('p65', 'p65 (RELA)', 'nuc', 'nuclear in ZFTA-fusion ependymoma'), ab('stat6', 'STAT6', 'nuc', 'solitary fibrous tumor'), ab('brachy', 'Brachyury', 'nuc', 'chordoma'), ab('inhibin', 'Inhibin', 'cyto', 'hemangioblastoma'), ab('bcor', 'BCOR', 'nuc', 'BCOR-altered tumor'), ab('mtap', 'MTAP', 'cyto', 'lost with CDKN2A/B deletion', [], 1),
  ab('oct4', 'OCT3/4', 'nuc', 'germinoma'), ab('sall4', 'SALL4', 'nuc', 'germ cell tumors'), ab('kit', 'KIT (CD117)', 'mem', 'germinoma'), ab('afp', 'AFP', 'cyto', 'yolk sac tumor'), ab('hcg', 'Beta-hCG', 'cyto', 'choriocarcinoma'), ab('cd30', 'CD30', 'mem', 'embryonal carcinoma'),
  ab('pit1', 'PIT1', 'nuc', 'GH, prolactin, TSH line'), ab('tpit', 'TPIT', 'nuc', 'ACTH line'), ab('sf1', 'SF1', 'nuc', 'gonadotroph line'), ab('prl', 'Prolactin', 'cyto', 'lactotrophs'), ab('gh', 'Growth hormone', 'cyto', 'somatotrophs'), ab('acth', 'ACTH', 'cyto', 'corticotrophs'), ab('fsh', 'FSH and LH', 'cyto', 'gonadotrophs'), ab('cam52', 'CAM5.2 keratin', 'cyto', 'pituitary granulation patterns'),
  { ...ab('abeta', 'Beta-amyloid', 'cyto', 'plaques and vessel amyloid', ['core', 'caa']), mats: { ...IHC0, core: DAB, caa: DAB, plaque: ['#9a6232', 0.72], neurite: ['#dfe6f0', 0.05] } }, ab('tau', 'Phospho-tau (AT8)', 'cyto', 'tangles, threads, glial tau', ['tangle', 'thread', 'neurite', 'pick', 'grain', 'coil', 'tuft']), ab('tau3', '3-repeat tau', 'cyto', 'Pick bodies; half of Alzheimer tau', ['pick', 'tangle']), ab('tau4', '4-repeat tau', 'cyto', 'PSP, CBD, grains; half of Alzheimer tau', ['tangle', 'thread', 'neurite', 'grain', 'coil', 'tuft']),
  ab('asyn', 'Alpha-synuclein', 'cyto', 'Lewy bodies, neurites, glial inclusions', ['lewy', 'lewyneurite', 'gci']), ab('tdp', 'TDP-43', 'nuc', 'normal in nuclei; clumps outside when sick', ['tdp'], 0.9), ab('p62', 'p62', 'cyto', 'most protein clumps', ['tangle', 'pick', 'lewy', 'gci', 'tdp', 'fus', 'polyq', 'neurite', 'coil', 'tuft']), ab('fus', 'FUS', 'nuc', 'normal in nuclei; clumps in FTLD-FUS', ['fus'], 0.9), ab('polyq', 'Polyglutamine (1C2)', 'cyto', 'expanded glutamine repeats', ['polyq']), ab('prp', 'Prion protein', 'cyto', 'prion deposits', ['prp']),
  ab('hsv', 'Herpes simplex', 'nuc', 'infected cells'), ab('cmv', 'Cytomegalovirus', 'nuc', 'infected cells'), ab('sv40', 'SV40 T antigen (JC virus)', 'nuc', 'infected cells'), ab('toxo', 'Toxoplasma', 'cyto', 'cysts and free forms', ['toxocyst']), ab('ebv', 'EBER (EBV RNA)', 'nuc', 'infected cells, in situ hybridization'), ab('p24', 'HIV p24', 'cyto', 'infected cells'),
  ab('aqp4', 'Aquaporin-4', 'cyto', 'astrocyte end feet; lost in NMOSD', ['fiber', 'neuropil', 'white', 'gemisto']), ab('cd10', 'CD10', 'mem', 'clear cell kidney cancer'), ab('cea', 'CEA', 'cyto', 'gut and lung cancers; secretory meningioma droplets'), ab('ps6', 'Phospho-S6', 'cyto', 'mTOR switched on'), ab('fgfr3', 'FGFR3', 'cyto', 'central neurocytoma'), ab('alk', 'ALK', 'cyto', 'ALK-rearranged tumors'), ab('insm1', 'INSM1', 'nuc', 'neuroendocrine tumors'), ab('p16', 'p16', 'cyto', 'often lost with CDKN2A deletion'), ab('mlh1', 'Mismatch repair proteins', 'nuc', 'every normal nucleus; lost in mismatch repair deficiency', [], 1), ab('nkx31', 'NKX3.1', 'nuc', 'prostate'),
  ab('c5b9', 'C5b-9 (membrane attack)', 'mem', 'complement on membranes'), ab('igg4', 'IgG4', 'cyto', 'plasma cells'),
].map((s) => [(s as Stain).id, s as Stain]));

export const stain = (id: string): Stain => STAINS[id] ?? STAINS.he;
const cache: Record<string, Paint> = {};
/** Color and opacity of a material in a stain. */
export function dye(s: Stain, m: Mat): Paint {
  const k = s.id + m; if (cache[k]) return cache[k]; const v = s.mats[m] ?? s.other;
  return (cache[k] = typeof v === 'string' ? { c: v } : { c: v[0], o: v[1] });
}
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const blend = (a: string, b: string, k: number) => { const A = hex(a), B = hex(b), q = Math.min(1, Math.max(0, k)); return `#${A.map((v, i) => Math.round(v + (B[i] - v) * q).toString(16).padStart(2, '0')).join('')}`; };
