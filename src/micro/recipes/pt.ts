// Patterns, rosettes and dangerous mimics. Edges, rings and bands are built from numbers, so the tools can bend them.
import { H, PLUMP, W, flow, noise, type Build, type Kind } from '../tissue';
import { ASTRO, EPEND, FOAMY, LYMPH, MICROGLIA, NEURON, OLIGO, PLASMA, REACTIVE, SMALLNEURON, TUMOR, type Tissue } from './core';
import { CLEAREP, NEUROCYTE } from './ga';
import { REDN } from './nb';
import { BARE, CREUTZ, MYELINMAC } from './wm';

const OFF = { syn: 0, gfap: 0, idh: 0, olig2: 0, neun: 0 } as const;
export const EDGECELL: Kind = { name: 'tumor cell', r: 4, e: 1.45, irr: 0.35, tone: 0.72, chrom: 'clump', body: 1.25, cyto: 'pale', vary: 0.45, mitosis: 0.003, marks: { ...OFF, gfap: 0.5, olig2: 0.85, ki67: 0.12, ck: 0 }, text: 'Dark, angular nucleus. On the brain side of the edge it stands between normal cells.' };
export const CARC: Kind = { name: 'carcinoma cell', r: 4.9, e: 1.15, irr: 0.2, tone: 0.45, chrom: 'open', nucleolus: 0.9, body: 1.65, cyto: 'cyto', shape: 'poly', edge: true, vary: 0.3, mitosis: 0.01, marks: { ...OFF, ck: ['cyto', 1], ck7: ['cyto', 0.95], ttf1: 0.95, ema: ['mem', 1], ki67: 0.4 }, text: 'Large cell with a visible border and a big nucleolus, stuck to its neighbors.' };
export const RETINO: Kind = { name: 'primitive photoreceptor-like cell', r: 3.5, e: 1.4, irr: 0.15, tone: 0.84, chrom: 'salt', body: 1.1, vary: 0.18, mitosis: 0.014, apoptosis: 0.012, marks: { ...OFF, syn: ['cyto', 0.95], ini1: 1, ki67: 0.5 }, text: 'Small dark cell that reaches into the lumen like a photoreceptor.' };
export const EPTUM: Kind = { ...EPEND, name: 'ependymal tumor cell', r: 3.6, e: 1.3, tone: 0.5, chrom: 'salt', body: 1.35, cyto: 'cyto', vary: 0.15, marks: { ...OFF, gfap: 0.45, ema: ['dot', 0.6], s100: 1, olig2: 0.03, ki67: 0.05, ck: 0 }, text: 'Even, round to oval nucleus with fine chromatin. Sends a tapering process to the nearest vessel.' };
export const PINCELL: Kind = { name: 'pineocytoma cell', r: 3.5, e: 1.1, tone: 0.45, chrom: 'salt', body: 1.35, cyto: 'pale', vary: 0.1, proc: 2, reach: 3.5, procMat: 'neuropil', marks: { ...OFF, syn: ['cyto', 1], neun: 0.1, nf: ['cyto', 0.5], ki67: 0.012 }, text: 'Small even cell that looks like a normal pineocyte.' };
export const LAYER: Kind = { name: 'ETMR cell', r: 3.5, e: 1.6, tone: 0.86, chrom: 'salt', body: 1.1, vary: 0.15, mitosis: 0.02, marks: { ...OFF, lin28a: ['cyto', 1], syn: ['cyto', 0.2], ini1: 1, ki67: 0.6 }, text: 'Dark elongated nucleus, one of several rows.' };
const CLEARMEN: Kind = { name: 'clear meningioma cell', r: 3.9, e: 1.08, tone: 0.3, chrom: 'open', body: 1.95, cyto: 'glycogen', edge: true, vary: 0.14, mitosis: 0.001, marks: { ...OFF, ema: ['mem', 0.85], sstr2: ['mem', 1], pr: 0.4, ck: 0, pax8: 0, cd10: 0, ki67: 0.05, s100: 0.1 }, text: 'Round cell swollen with glycogen. SSTR2A positive at its border.' };

/* ───── edges ───── */
/** where the edge of the tumor runs: x for each y */
export const edgeAt = (seed: number, f: number) => (y: number) => 300 + 26 * Math.sin(y / 105 + seed) + (12 + 20 * f) * Math.sin(y / 38 + seed * 2.3);
/** f = 0: a pushing tumor, packed cells, clean border. f = 1: cells seep far into the brain and the brain lives on inside the tumor. */
export const makeEdgeF = (f: number, cell: Kind = EDGECELL, per = 88) => (b: Build) => {
  const ex = edgeAt(b.seed, f); const q = noise(b.seed + 3, 60); const d = flow(b.seed, 420, 0.25, 0.1); const L = 24 + 230 * f;
  b.tex('neuropil', 1, 10, 0.6, 0.45).tex('axon', 1, 30, 0.8, 0.55, d, 0.15, (x, y) => x > ex(y) || q(x, y) < f * 1.05).tex('fiber', 1, 15, 0.6, 0.4, undefined, 0.5, (x, y) => x < ex(y));
  for (let i = 0; i < 4; i++) b.cap(b.walk(70 + i * 190 + b.R() * 40, -4, 1.5, 15, 40, 0.3), 2.5);
  const out = (x: number, y: number) => x - ex(y);
  b.cells(NEURON, 2.2, { gap: 2, in: (x, y) => (out(x, y) > 14 ? 1 : f * 0.75) });
  b.cells(cell, per * (1 - 0.5 * f), { gap: 0.95, in: (x, y) => { const u = out(x, y); return u < 0 ? (1 - 0.35 * f * q(x, y)) : f < 0.02 ? 0 : Math.min(1, f * 1.15) * Math.exp(-u / L) * (0.5 + 0.8 * q(x, y)); } });
  if (f < 0.45) b.cells(REACTIVE, 2.4 * (1 - f * 2), { gap: 2.6, in: (x, y) => (out(x, y) > 12 ? Math.exp(-out(x, y) / 90) : 0) });
  b.cells(OLIGO, 5, { in: (x, y) => (out(x, y) > 8 ? 1 : f * 0.5) }); b.cells(ASTRO, 3, { in: (x, y) => (out(x, y) > 8 ? 1 : f * 0.5) }); b.cells(MICROGLIA, 2);
  b.pin(ex(270), 270, 'The edge', f > 0.5 ? 'There is no line. Tumor cells thin out between living neurons.' : f > 0.15 ? 'A border you can almost draw, with scouts beyond it.' : 'A line you could draw with a pen. Beyond it only reactive brain.', 34);
};

/* ───── rings ───── */
export type Core = 'felt' | 'lumen' | 'cilia' | 'vessel' | 'slit' | 'dead';
export interface RingIn { core: Core; rows: number; size: number; cell: Kind }
/** one ring of cells round any middle */
export function ring(b: Build, x: number, y: number, o: RingIn) {
  const { core, rows, size: R, cell: k } = o; const TAU = Math.PI * 2; const e = core === 'slit' ? 2 : 1;
  const spoke = (n: number, q0: number, q1: number, m: 'fiber' | 'cilia' | 'cyto' | 'endo', w: number, op: number) => { for (let i = 0; i < n; i++) { const t = ((i + b.R() * 0.6) / n) * TAU; b.line([[x + Math.cos(t) * q0 * e, y + Math.sin(t) * q0], [x + Math.cos(t) * q1 * e, y + Math.sin(t) * q1]], m, w, { o: op }); } };
  const u1 = b.R() * 6.3, u2 = b.R() * 6.3; const wob = (t: number) => (core === 'felt' && R > 15 ? 1 + 0.2 * Math.sin(2 * t + u1) + 0.13 * Math.sin(3 * t + u2) : 1);
  if (core === 'felt') { const p = Array.from({ length: 28 }, (_, i) => { const t = (i / 28) * TAU; return `${(x + Math.cos(t) * (R + 2) * wob(t)).toFixed(1)} ${(y + Math.sin(t) * (R + 2) * wob(t)).toFixed(1)}`; }); b.fill(`M${p.join('L')}Z`, 'neuropil', x, y, R * 1.5); for (let i = 0; i < R * 3.2; i++) { const t = b.R() * TAU, q = Math.sqrt(b.R()) * R * 0.9 * wob(t); const u = x + Math.cos(t) * q, v = y + Math.sin(t) * q; b.line([[u, v], [u + b.R() * 8 - 4, v + b.R() * 8 - 4]], 'fiber', 0.55, { o: 0.5 }); } }
  if (core === 'vessel') { const r = Math.min(8, Math.max(4, R * 0.22)); b.dot(x, y, R + 3, 'fiber', { irr: 0.1, o: 0.32, z: -1 }); spoke(Math.round(R * 2.4), r + 2.5, R + 3, 'fiber', 0.9, 0.7); b.vessel(x, y, r, { wall: 1.8 }); }
  if (core === 'lumen' || core === 'cilia' || core === 'slit') { b.dot(x, y, R + k.r * 1.6, 'cyto', { irr: 0.05, e, o: 0.7 }); b.dot(x, y, R, 'glass', { irr: 0.07, e }); b.dot(x, y, R, 'endo', { irr: 0.07, e, ring: true }); b.dot(x, y, R - 0.6, 'endo', { irr: 0.07, e, ring: true }); if (core === 'cilia') spoke(Math.round(R * 2.4), R * 0.74, R, 'cilia', 0.45, 0.85); if (core === 'lumen') spoke(Math.max(7, Math.round(R * 1.8)), R * 0.35, R, 'endo', 1, 0.75); }
  if (core === 'dead') { b.dot(x, y, R + 4, 'necrosis', { irr: 0.3, o: 0.6 }); b.dot(x, y, R, 'necrosis', { irr: 0.3 }); for (let i = 0; i < R * 1.4; i++) { const t = b.R() * TAU, q = Math.sqrt(b.R()) * R * 0.85; b.dot(x + Math.cos(t) * q, y + Math.sin(t) * q, 0.6 + b.R() * 0.9, 'viral', { o: 0.5 }); } }
  const tall = core === 'lumen' || core === 'cilia' || core === 'slit'; const first = R + k.r * (tall ? 2 : 1.3);
  for (let j = 0; j < rows; j++) { const q = first + j * k.r * 2; const qx = core === 'slit' ? R * 2 + (q - R) : q; const n = Math.max(5, Math.round((TAU * Math.sqrt((q * q + qx * qx) / 2)) / (k.r * (core === 'dead' ? 1.9 : 1.75)))); for (let i = 0; i < n; i++) { const t = ((i + (j % 2) * 0.5) / n) * TAU; const loose = core === 'felt' && R > 15; if (loose && b.R() < 0.12) continue; const g = wob(t) * (loose ? 0.97 + b.R() * 0.12 : 1); b.cell({ ...k, e: Math.max(tall || core === 'dead' ? 1.7 : 1.25, k.e ?? 1), vary: 0.1 }, x + Math.cos(t) * qx * g, y + Math.sin(t) * q * g, Math.atan2(Math.sin(t) * qx, Math.cos(t) * q)); } }
  if (core === 'slit') for (const s of [-1, 0, 1]) b.block(x + s * R, y, first); else if (core === 'felt' && R > 15) for (let i = 0; i < 16; i++) { const t = (i / 16) * TAU; b.block(x + Math.cos(t) * R * 0.55 * wob(t), y + Math.sin(t) * R * 0.55 * wob(t), R * 0.45 * wob(t)); } else b.block(x, y, first);
}
/** how far a ring reaches */
const reachOf = (o: RingIn) => (o.core === 'slit' ? o.size * 2 : o.size) + o.cell.r * 2 * (o.rows + 1);
/** a whole glass of one kind of ring in a sheet of its cells */
export const makeRings = (o: RingIn, n = 8, per = 120, felt = false, say?: [string, string]) => (b: Build) => {
  if (felt) b.bg('neuropil').tex('neuropil', 1, 9, 0.6, 0.5); else b.tex('neuropil', 1, 9, 0.5, 0.4);
  const at: [number, number][] = [[360, 270]]; const R = reachOf(o); for (let t = 0; t < 900 && at.length < n; t++) { const x = R + b.R() * (W - 2 * R), y = R + b.R() * (H - 2 * R); if (at.every((p) => Math.hypot(p[0] - x, p[1] - y) > 2 * R + 8)) at.push([x, y]); }
  at.forEach(([x, y], i) => ring(b, x, y, { ...o, size: o.size * (i ? 0.85 + b.R() * 0.3 : 1) }));
  if (say) b.pin(360, 270, say[0], say[1], Math.max(16, o.size + 6));
  for (let i = 0; i < 3; i++) { const p = b.walk(60 + b.R() * 600, 0, 1.4, 14, 42, 0.35); const cut = p.findIndex(([x, y]) => at.some((a) => Math.hypot(a[0] - x, a[1] - y) < R + 12)); if ((cut < 0 ? p.length : cut) > 2) b.cap(p.slice(0, cut < 0 ? undefined : cut), 2.5); }
  const q = noise(b.seed + 5, 85); b.cells(o.cell, per, { gap: 0.98, in: felt ? (x, y) => (q(x, y) > 0.58 ? 1 : 0.06) : undefined });
};
export type RosetteId = 'homer' | 'flexner' | 'true' | 'pseudo' | 'neurocytic' | 'pineal' | 'multi';
const H1: Kind = { ...TUMOR.medullo, vary: 0.2 };
export const RINGS: Record<RosetteId, { o: RingIn; n: number; per: number; felt?: boolean; say: [string, string] }> = {
  homer: { o: { core: 'felt', rows: 2, size: 9, cell: H1 }, n: 11, per: 165, say: ['Homer Wright rosette', 'A small round core of pink nerve cell processes. No hole, no vessel.'] },
  flexner: { o: { core: 'lumen', rows: 1, size: 6.5, cell: RETINO }, n: 15, per: 160, say: ['Flexner-Wintersteiner rosette', 'A tiny real lumen. Small cell extensions poke into it. No neuropil.'] },
  true: { o: { core: 'cilia', rows: 1, size: 15, cell: EPTUM }, n: 8, per: 95, say: ['True ependymal rosette', 'A clean, empty lumen with a crisp lining, like a small ventricle.'] },
  pseudo: { o: { core: 'vessel', rows: 1, size: 27, cell: EPTUM }, n: 8, per: 105, say: ['Perivascular pseudorosette', 'A vessel in the middle, then a pink zone without nuclei: cell processes that run to its wall.'] },
  neurocytic: { o: { core: 'felt', rows: 1, size: 25, cell: NEUROCYTE }, n: 6, per: 105, say: ['Neurocytic rosette', 'A wide, uneven island of neuropil, ringed loosely by round even nuclei.'] },
  pineal: { o: { core: 'felt', rows: 1, size: 21, cell: PINCELL }, n: 8, per: 80, say: ['Pineocytomatous rosette', 'A wide pink core of processes, bigger and less regular than a Homer Wright rosette.'] },
  multi: { o: { core: 'slit', rows: 5, size: 7, cell: LAYER }, n: 6, per: 150, felt: true, say: ['Multilayered rosette', 'Several rows of nuclei round a round or slit-like lumen with a clean inner edge.'] },
};
const ros = (id: RosetteId) => { const r = RINGS[id]; return makeRings(r.o, r.n, r.per, r.felt, r.say); };

/* ───── bands ───── */
export type Band = 'verocay' | 'pseudo' | 'nest' | 'rim';
export const MID = 270;
const GERM: Kind = { name: 'germ cell', r: 5.4, tone: 0.2, chrom: 'open', nucleolus: 1, body: 1.75, cyto: 'glycogen', edge: true, vary: 0.15, mitosis: 0.006, marks: { ...OFF, oct4: 1, kit: ['mem', 1], sall4: 1, ki67: 0.4 }, text: 'Big clear cell with a bold nucleolus.' };
const COLUMN: Kind = { name: 'palisading basal cell', r: 3.3, e: 2.1, tone: 0.72, chrom: 'salt', body: 1.5, cyto: 'epi', vary: 0.1, marks: { ...OFF, ck: ['cyto', 1], ki67: 0.1 }, text: 'Tall nucleus standing upright at the outer edge of the epithelium.' };
const STELLATE: Kind = { name: 'stellate cell', r: 3, e: 1.3, tone: 0.45, body: 1.3, cyto: 'epi', proc: 5, reach: 4, procMat: 'epi', marks: { ...OFF, ck: ['cyto', 1] }, text: 'Loose, star-shaped cell inside the epithelial island.' };
/** one band across the middle of the glass, so that nuclei can be counted from its center outward */
export const makeBand = (kind: Band) => (b: Build) => {
  if (kind === 'verocay') { const d = () => Math.PI / 2; b.bg('loose').tex('schwann', 3, 24, 1.3, 0.7, d, 0.25).tex('retic', 1, 22, 0.5, 0.25, d, 0.3); b.verocay(360, MID, 0, 740, TUMOR.schwann, 11); for (const y of [95, 445]) b.verocay(140 + b.R() * 420, y, 0.1, 180, TUMOR.schwann, 10); b.cells(TUMOR.schwann, 48, { a: d, jitter: 0.4 }); b.pin(360, MID, 'Band without nuclei', 'Living tissue: Schwann cell processes side by side.', 14); }
  if (kind === 'pseudo') { b.tex('fiber', 2, 14, 0.7, 0.45); const p: [number, number][] = [[-20, MID], [180, MID + 7], [360, MID], [540, MID - 7], [740, MID]]; b.palisade(p, 25, TUMOR.gbm); b.pin(360, MID, 'Dead center', 'Necrosis: pink, smudged, with crumbs of nuclei.', 26); b.cells(TUMOR.gbm, 76); }
  if (kind === 'nest') { b.bg('loose'); for (const y of [MID - 66, MID + 66]) { b.line([[-5, y], [240, y + 5], [480, y - 5], [W + 5, y]], 'collagen', 5); b.cells(LYMPH, 190, { box: [0, y - 15, W, 30], gap: 0.95 }); } for (const y of [62, 478]) b.line([[-5, y], [W + 5, y + 4]], 'collagen', 4); b.cells(GERM, 52, { gap: 0.92 }); b.cells(LYMPH, 6); b.pin(360, MID, 'The nest itself', 'Tumor cells fill the middle. Nothing is missing here.', 40); }
  if (kind === 'rim') { const R = 62; b.bg('loose').tex('collagen', 2, 18, 0.7, 0.4, undefined, 0.5, (_, y) => Math.abs(y - MID) > R + 8).tex('epi', 1, 12, 0.7, 0.5, undefined, 0.6, (_, y) => Math.abs(y - MID) < R); for (const s of [-1, 1]) { b.line([[-5, MID + s * (R + 7)], [W + 5, MID + s * (R + 7)]], 'basement', 1.4); for (let x = 2; x < W; x += 5.4) { b.cell(COLUMN, x + b.R(), MID + s * (R + b.R() * 1.5), Math.PI / 2 + (b.R() - 0.5) * 0.15); if (b.R() < 0.45) b.cell(COLUMN, x + 2.6, MID + s * (R - 10), Math.PI / 2); } } b.cells(STELLATE, 26, { in: (_, y) => (Math.abs(y - MID) < R - 14 ? 1 : 0) }); b.cells({ ...OLIGO, name: 'stromal cell', body: 1, e: 2, marks: {} }, 7, { in: (_, y) => (Math.abs(y - MID) > R + 14 ? 1 : 0) }); b.pin(360, MID, 'Loose inside', 'Star-shaped cells far apart. The palisade is the outer row.', 36); }
};

/* ───── mimics ───── */
const demyel = (b: Build) => {
  const d = flow(b.seed, 480, 0.3, 0.25); const ex = (y: number) => 560 + 9 * Math.sin(y / 70 + b.seed); const IN = (x: number, y: number) => (x < ex(y) ? 1 : 0);
  let p = `M${ex(-6)} -6`; for (let y = 0; y <= H + 6; y += 18) p += `L${ex(y)} ${y}`; b.bg('neuropil').fill(`${p}H${W + 6}V-6Z`, 'white', W, H / 2, W, { z: -3 }); b.tex('white', 2, 26, 1, 0.55, d, 0.25, (x, y) => !IN(x, y)).tex('fiber', 1, 18, 0.6, 0.35, undefined, 0.5, (x, y) => !!IN(x, y));
  for (const [x, y] of [[150, 130], [400, 380]]) { b.vessel(x + b.R() * 30, y + b.R() * 30, 9, { wall: 2 }); const c = b.f.pins.length; b.cuff(x + 15, y + 15, 16, 34, [LYMPH, LYMPH, LYMPH, PLASMA], 42); if (!c) b.pin(x + 15, y + 15, 'Lymphocytes round a vein', 'T cells and a few plasma cells. Inflammation, not tumor.', 34); }
  b.cells(BARE, 26, { in: IN, a: d, jitter: 0.25 }); b.cells(CREUTZ, 0.55, { in: IN, gap: 2.4, max: 20 }); b.cells(REACTIVE, 2.6, { in: IN, gap: 1.9 }); b.cells(MYELINMAC, 17, { in: IN }); b.cells(OLIGO, 3, { in: IN }); b.cells(LYMPH, 2, { in: IN }); b.cells(OLIGO, 17, { in: (x, y) => 1 - IN(x, y), a: d }); b.cells(ASTRO, 4, { in: (x, y) => 1 - IN(x, y) });
  const z = b.f.cells.find((c) => c.k === CREUTZ); if (z) b.pin(z.x, z.y, 'Creutzfeldt astrocyte', 'Chromatin in many bits. It looks like a wild mitosis and is reactive.', 14); const m = b.f.cells.find((c) => c.k === MYELINMAC && c.x > 200); if (m) b.pin(m.x, m.y, 'Foamy macrophage', 'Small bland nucleus, foamy body, sharp border. Blue grains of myelin on Luxol fast blue.', 12); b.pin(ex(270), 270, 'Sharp edge', 'Myelin stops as if cut. The axons go on.', 22);
};
const infarct = (b: Build) => {
  const ex = (y: number) => 545 + 16 * Math.sin(y / 80 + b.seed); const IN = (x: number, y: number) => (x < ex(y) ? 1 : 0); const q = noise(b.seed, 120);
  let p = `M${ex(-6)} -6`; for (let y = 0; y <= H + 6; y += 18) p += `L${ex(y)} ${y}`; b.bg('loose').fill(`${p}H${W + 6}V-6Z`, 'neuropil', W, H / 2, W, { z: -3 }); b.tex('fiber', 1, 10, 0.5, 0.3).tex('necrosis', 2, 12, 2, 0.3); for (let i = 0; i < 12; i++) b.patch(b.R() * 480, b.R() * H, 30 + b.R() * 34, 18 + b.R() * 22, 'necrosis', { z: -2, o: 0.5 });
  for (let i = 0; i < 9; i++) { const x = 30 + b.R() * 420; b.cap(b.walk(x, b.R() * H, b.R() * 6.3, 4, 26, 0.5), 3, { kind: PLUMP }); } const v = b.f.cells[0]; if (v) b.pin(v.x, v.y, 'New capillary', 'Single, thin, plump-lined. Many small vessels, each with one layer: repair.', 16);
  for (let i = 0; i < 24; i++) { const y = b.R() * H; b.dot(ex(y) - 4 + b.R() * 20, y, 2.4 + b.R() * 2.2, 'spheroid', { e: 1.4, a: b.R() * 3, z: 1 }); }
  b.cells(FOAMY, 34, { in: (x, y) => IN(x, y) * (0.45 + q(x, y)) }); b.cells({ ...REDN, name: 'dying neuron' }, 0.9, { in: IN, gap: 1.5 }); b.cells(LYMPH, 1.6, { in: IN }); b.cells(REACTIVE, 3.6, { in: (x, y) => (x > ex(y) - 18 && x < ex(y) + 110 ? 1 : 0), gap: 2.5 }); b.cells(NEURON, 2.4, { in: (x, y) => 1 - IN(x, y), gap: 2 }); b.cells(SMALLNEURON, 3, { in: (x, y) => 1 - IN(x, y), gap: 2 }); b.cells(OLIGO, 5, { in: (x, y) => 1 - IN(x, y) }); b.cells(MICROGLIA, 6);
  const m = b.f.cells.find((c) => c.k === FOAMY && c.x > 220); if (m) b.pin(m.x, m.y, 'Foamy macrophages', 'They clear dead tissue from about day 5.', 20); b.pin(ex(270) + 40, 270, 'Plump astrocytes at the rim', 'Reactive, evenly spaced, at the border of living brain.', 34);
};
/** a slide that somebody called "glioma": how many macrophages are in it? */
export type Hunt = 'demyel' | 'infarct' | 'glioma';
export const makeHunt = (kind: Hunt, n: number) => (b: Build) => {
  const d = flow(b.seed, 420, 0.3, 0.25); b.bg('neuropil').tex('neuropil', 1, 10, 0.6, 0.45).tex('fiber', 1, 17, 0.6, 0.35); for (let i = 0; i < 4; i++) b.cap(b.walk(b.R() * W, -4, 1.5, 15, 40, 0.35), kind === 'infarct' ? 3 : 2.4, kind === 'infarct' ? { kind: PLUMP } : {});
  const mac = kind === 'demyel' ? MYELINMAC : FOAMY; b.cells({ ...mac, name: 'foamy macrophage' }, 400, { max: n, gap: 2 }); if (kind !== 'infarct') b.cells(BARE, kind === 'demyel' ? 22 : 9, { a: d, jitter: 0.25 });
  if (kind === 'glioma') { b.cells(NEURON, 0.8, { gap: 2 }); b.cells(TUMOR.oligo, 40, { gap: 1.25 }); b.cells(TUMOR.minigem, 2); b.cells(ASTRO, 1.5); } else { b.cells(REACTIVE, 3.4, { gap: 2.2 }); if (kind === 'demyel') b.cells(CREUTZ, 0.5, { gap: 2, max: 9 }); b.cells(kind === 'demyel' ? LYMPH : { ...REDN, name: 'dying neuron' }, kind === 'demyel' ? 5 : 0.8); b.cells(OLIGO, 13); b.cells(MICROGLIA, 5); }
};
const clearEp = (b: Build) => {
  b.tex('neuropil', 1, 9, 0.5, 0.4); const ex = (y: number) => 590 + 10 * Math.sin(y / 60 + b.seed); let first = true; for (const [x, y] of [[170, 150], [390, 330], [130, 420], [450, 110]]) { const u = x + b.R() * 30, v = y + b.R() * 30; ring(b, u, v, { core: 'vessel', rows: 1, size: 21, cell: CLEAREP }); if (first) b.pin(u, v, 'Pseudorosette', 'The clue: a pink zone without nuclei round a vessel.', 26); first = false; }
  b.net(74, 1.6, 0.55); b.cells(CLEAREP, 92, { gap: 1.12, in: (x, y) => (x < ex(y) ? 1 : 0) }); b.cells(REACTIVE, 2.8, { in: (x, y) => (x > ex(y) + 12 ? 1 : 0), gap: 2.5 }); b.cells(NEURON, 2.6, { in: (x, y) => (x > ex(y) + 12 ? 1 : 0), gap: 2 }); b.cells(OLIGO, 5, { in: (x, y) => (x > ex(y) + 8 ? 1 : 0) }); b.pin(ex(260), 260, 'Pushing edge', 'The tumor stops. Oligodendroglioma would seep on between the neurons.', 26);
};
const clearMen = (b: Build) => {
  b.bg('pale').tex('collagen', 1, 16, 0.6, 0.25); for (let i = 0; i < 15; i++) { const x = 20 + b.R() * 680, y = 20 + b.R() * 500; if (b.free(x, y, 15)) { const r = 9 + b.R() * 9; b.patch(x, y, r * 1.25, r, 'hyaline', { irr: 0.5, a: b.R() * 3 }); b.block(x, y, r + 1); if (!b.f.pins.length) b.pin(x, y, 'Block of collagen', 'Thick glassy collagen between the cells and round vessels.', 18); } }
  for (let i = 0; i < 6; i++) { const x = 40 + b.R() * 640, y = 40 + b.R() * 460; if (b.free(x, y, 15)) b.vessel(x, y, 6, { wall: 5, m: 'hyaline' }); } if (b.free(520, 150, 20)) { b.whorl(520, 150, 20, { ...CLEARMEN, body: 1.3, cyto: 'cyto' }); b.pin(520, 150, 'Faint whorl', 'Rare and easy to miss. It points to the meninges.', 22); } b.cells(CLEARMEN, 88, { gap: 1.02 });
};

export const TISSUES_PT: Record<string, Tissue> = {
  'pt-edge-infiltrate': { name: 'Infiltrating edge', look: 'No border: dark angular nuclei thin out between living neurons and axons.', stains: ['he', 'nf', 'olig2', 'ki67', 'gfap'], make: makeEdgeF(0.85) },
  'pt-edge-push': { name: 'Pushing edge of a carcinoma metastasis', look: 'Packed cells with borders end at a line. Outside it only reactive brain.', stains: ['he', 'ck', 'gfap', 'nf', 'ttf1', 'ki67'], make: makeEdgeF(0, CARC, 76) },
  'ros-homer': { name: 'Homer Wright rosettes', look: 'Small dark nuclei ring small pink cores of neuropil. No lumen.', stains: ['he', 'syn', 'ini1', 'ki67'], make: ros('homer') },
  'ros-flexner': { name: 'Flexner-Wintersteiner rosettes', look: 'Small dark cells stand round tiny real lumens with little tufts inside.', stains: ['he', 'syn', 'ini1', 'ki67'], make: ros('flexner') },
  'ros-true': { name: 'True ependymal rosettes', look: 'Even cells line clean, empty lumens, like small ventricles.', stains: ['he', 'ema', 'gfap', 'ki67'], make: ros('true') },
  'ros-pseudo': { name: 'Perivascular pseudorosettes', look: 'A vessel, a pink zone without nuclei, then even nuclei.', stains: ['he', 'gfap', 'ema', 'olig2', 'ki67'], make: ros('pseudo') },
  'ros-neurocytic': { name: 'Neurocytic rosettes', look: 'Round even nuclei round wide, uneven islands of neuropil.', stains: ['he', 'syn', 'neun', 'olig2', 'ki67'], make: ros('neurocytic') },
  'ros-pineal': { name: 'Pineocytomatous rosettes', look: 'Small even cells round wide pink cores, without mitoses.', stains: ['he', 'syn', 'nf', 'ki67'], make: ros('pineal') },
  'ros-multi': { name: 'Multilayered rosettes', look: 'Several rows of dark nuclei round slit-like lumens, floating in neuropil.', stains: ['he', 'lin28a', 'ini1', 'syn', 'ki67'], make: ros('multi') },
  'pt-nest': { name: 'Nests of a germinoma', look: 'Big clear cells in the nest, lymphocytes along the septa.', stains: ['he', 'oct4', 'kit', 'cd3', 'ki67'], make: makeBand('nest') },
  'pt-rim': { name: 'Peripheral palisade, adamantinomatous epithelium', look: 'Tall nuclei stand along the outer edge of the island; the inside is loose.', stains: ['he', 'ck', 'ki67'], make: makeBand('rim') },
  'demyelination-mimic': { name: 'Tumefactive demyelination', look: 'Crowded and pink at low power, but the crowd is macrophages, and the edge to the white matter is sharp.', stains: ['he', 'lfb', 'cd68', 'nf', 'gfap', 'cd3', 'ki67', 'idh'], make: demyel },
  'infarct-mimic': { name: 'Organizing infarct', look: 'Foamy macrophages, thin new capillaries and dying neurons, with plump astrocytes along the rim.', stains: ['he', 'cd68', 'nf', 'cd34', 'gfap', 'ki67', 'idh'], make: infarct },
  'clear-cell-epend': { name: 'Clear cell ependymoma', look: 'Fried eggs and fine vessels, but with vessels in pink nucleus-free zones and a pushing edge.', stains: ['he', 'ema', 'olig2', 'l1cam', 'syn', 'idh', 'gfap'], make: clearEp },
  'clear-cell-mening': { name: 'Clear cell meningioma', look: 'Sheets of round clear cells with blocks of glassy collagen and hardly a whorl.', stains: ['he', 'sstr2', 'pas', 'ema', 'pax8', 'ck', 'olig2'], make: clearMen },
};
