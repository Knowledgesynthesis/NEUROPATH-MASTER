import type { Pillar, Topic } from './types';
import { DOMAINS } from './all';

export const PILLARS: Record<Pillar, { name: string; blurb: string; hue: number }> = {
  normal: { name: 'The normal and the reacting brain', blurb: 'Cells, layers and regions, and how each cell answers injury', hue: 262 },
  bench: { name: 'At the bench', blurb: 'Cutting the brain, stains, electron microscopy, smears and frozen sections, molecular tests, copy-number plots, patterns, rosettes, mimics', hue: 204 },
  glioma: { name: 'Diffuse gliomas', blurb: 'Astrocytoma, oligodendroglioma, glioblastoma, the treated tumor, midline and childhood gliomas', hue: 340 },
  lowgrade: { name: 'Circumscribed and glioneuronal tumors', blurb: 'Pilocytic astrocytoma, PXA, giant cell astrocytoma, ganglioglioma, DNT, neurocytoma and the rare ones', hue: 28 },
  young: { name: 'Ependymal, embryonal, pineal and germ cell tumors', blurb: 'The tumors of ventricles, childhood and the midline', hue: 285 },
  outer: { name: 'Coverings, sella, nerve and arrivals', blurb: 'Meningioma, pituitary tumors, craniopharyngioma, nerve sheath tumors, tumor syndromes, lymphoma, metastasis', hue: 178 },
  matter: { name: 'White matter and degeneration', blurb: 'Multiple sclerosis and its relatives, leukodystrophies, toxic and metabolic damage, the proteins that spread', hue: 46 },
  attack: { name: 'Infection, vessels and injury', blurb: 'Pus, viruses, fungi, prions, infarcts, bleeding, small vessels, trauma, pressure, oxygen', hue: 5 },
  growing: { name: 'The developing brain', blurb: 'Malformations, epilepsy surgery tissue, the newborn brain, storage and mitochondrial disease', hue: 142 },
  muscle: { name: 'Muscle and nerve', blurb: 'Reading a muscle biopsy, dystrophies, inflammation, the nerve biopsy, neuropathies', hue: 325 },
};

export const PILLAR_ORDER: Pillar[] = ['normal', 'bench', 'glioma', 'lowgrade', 'young', 'outer', 'matter', 'attack', 'growing', 'muscle'];

/** The parts of the site. */
export const PARTS: { name: string; blurb: string; pillars: Pillar[] }[] = [
  { name: 'Before the diagnosis', blurb: 'What normal looks like, how tissue reacts, and what the bench can tell you', pillars: ['normal', 'bench'] },
  { name: 'Tumors', blurb: 'From histology and molecules to one integrated diagnosis', pillars: ['glioma', 'lowgrade', 'young', 'outer'] },
  { name: 'Everything that is not a tumor', blurb: 'Myelin, proteins, germs, vessels, injury, development, muscle and nerve', pillars: ['matter', 'attack', 'growing', 'muscle'] },
];

/** Topics in teaching order: grouped by pillar, domain order within a pillar. */
export const TOPICS: Topic[] = PILLAR_ORDER.flatMap((p) => DOMAINS.flatMap((d) => d.topics).filter((t) => t.pillar === p));
export const TOPIC: Record<string, Topic> = Object.fromEntries(TOPICS.map((t) => [t.id, t]));
