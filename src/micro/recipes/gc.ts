// Circumscribed gliomas: pilocytic with dials, pilomyxoid, high-grade with piloid features, PXA, giant cell glioblastoma, SEGA, tuber, chordoid glioma, astroblastoma.
import type { Mat } from '../stains';
import { W, H, flow, noise, type Build, type Kind } from '../tissue';
import { EOS, FOAMY, LYMPH, NEURON, OLIGO, ASTRO, PLASMA, REACTIVE, TUMOR, type Tissue } from './core';

const PILOID: Kind = TUMOR.piloid, LOOSE: Kind = TUMOR.loose;
const DEGEN: Kind = { ...LOOSE, name: 'degenerate pilocytic cell', r: 7, tone: 0.9, chrom: 'smudge', irr: 0.45, nuclei: 1, body: 1.5, vary: 0.7, text: 'Large, smudged nucleus without mitoses: aging, not anaplasia.' };
const MULTI: Kind = { ...LOOSE, name: 'multinucleated cell', r: 3.6, nuclei: 4, body: 2.6, proc: 3, text: 'Several nuclei on the rim, the "pennies on a plate" cell.' };
const PMX: Kind = { name: 'pilomyxoid cell', r: 3.4, e: 2, irr: 0.15, tone: 0.5, body: 1.1, proc: 2, reach: 7, procMat: 'fiber', procW: 0.8, marks: { gfap: ['cyto', 1], olig2: 0.8, ki67: 0.03, braf: 0, atrx: 1, syn: 0, idh: 0 }, text: 'Small, even, bipolar cell. All cells look alike.' };
const HGA: Kind = { name: 'atypical piloid cell', r: 4.1, e: 1.9, irr: 0.45, tone: 0.72, chrom: 'clump', vary: 0.5, body: 1.1, proc: 2, reach: 7, procMat: 'fiber', procW: 0.7, mitosis: 0.008, marks: { gfap: ['cyto', 0.95], olig2: 0.75, atrx: 0, mtap: 0, braf: 0, idh: 0, k27m: 0, ki67: 0.17, p53: 0.1, s100: 1, syn: 0 }, text: 'Piloid shape, but the nucleus is dark and uneven.' };
const PXM = { gfap: 0.75, s100: 1, braf: 1, mtap: 0, cd34: 0.55, syn: 0.12, atrx: 1, idh: 0, p53: 0.05, ki67: 0.03, olig2: 0.35, neun: 0 } as Kind['marks'];
const PXS: Kind = { name: 'spindle PXA cell', r: 4, e: 2.2, irr: 0.35, tone: 0.55, chrom: 'clump', vary: 0.5, body: 1.5, be: 2.6, cyto: 'cyto', marks: PXM, text: 'Plump spindle cell in a bundle.' };
const PXG: Kind = { name: 'giant PXA cell', r: 7.5, irr: 0.55, tone: 0.78, chrom: 'clump', vary: 0.6, body: 2, cyto: 'gemisto', nuclei: 2, edge: true, marks: PXM, incl: [{ at: 'nuc', mat: 'pale', r: 0.35, share: 0.3 }], text: 'Huge, dark, often multinucleated nucleus. Ugly, yet few mitoses.' };
const PXL: Kind = { name: 'lipid-laden tumor cell', r: 4.6, irr: 0.35, tone: 0.7, body: 2.9, cyto: 'foam', edge: true, ecc: 0.7, marks: { ...PXM, gfap: 1, cd68: 0, ck: 0 }, text: 'Foamy like a macrophage, but the nucleus is a tumor nucleus and GFAP is positive.' };
const PXE: Kind = { name: 'epithelioid PXA cell', r: 5, irr: 0.35, tone: 0.55, chrom: 'open', nucleolus: 0.7, body: 1.9, cyto: 'gemisto', edge: true, ecc: 0.5, vary: 0.35, marks: { ...PXM, ki67: 0.18 }, text: 'Round, pink, sharp border, big nucleolus. Common in grade 3.' };
const GCS: Kind = { ...TUMOR.gbm, name: 'small glioblastoma cell', marks: { ...TUMOR.gbm.marks, p53: ['nuc', 0.9], braf: 0, mtap: 1, cd34: 0, syn: 0 } };
const GCG: Kind = { name: 'giant glioblastoma cell', r: 8, irr: 0.7, tone: 0.82, chrom: 'clump', nuclei: 5, body: 2.5, cyto: 'gemisto', vary: 0.7, mitosis: 0.07, marks: { ...TUMOR.giant.marks, p53: ['nuc', 0.95], braf: 0, mtap: 1, cd34: 0, syn: 0 }, text: 'Many bizarre nuclei, atypical mitoses.' };
const SEGM = { gfap: 0.7, s100: 1, ttf1: ['nuc', 0.95, 0.8], syn: 0.3, neun: 0, olig2: 0.08, ki67: 0.012, hmb45: 0, braf: 0, atrx: 1, idh: 0 } as Kind['marks'];
const SEGAK: Kind = { name: 'giant astrocyte-like cell', r: 5.4, tone: 0.28, chrom: 'open', nucleolus: 0.65, body: 2.35, cyto: 'gemisto', edge: true, ecc: 0.75, shape: 'poly', vary: 0.35, marks: SEGM, text: 'Polygonal, glassy pink body, nucleus to one side, clear nucleolus: between an astrocyte and a neuron.' };
const SEGAS: Kind = { name: 'spindled SEGA cell', r: 4, e: 2, tone: 0.4, chrom: 'open', nucleolus: 0.3, body: 1.5, be: 2.4, cyto: 'gemisto', proc: 2, reach: 6, procMat: 'fiber', marks: SEGM };
const DYSN: Kind = { ...NEURON, name: 'dysmorphic neuron', r: 7.5, body: 2, vary: 0.4, marks: { neun: ['nuc', 0.9], nf: ['cyto', 1], syn: 0, gfap: 0, ttf1: 0 }, text: 'Oversized, pointing the wrong way, clumped Nissl substance.' };
const BALLOON: Kind = { name: 'balloon (giant) cell', r: 6, tone: 0.2, chrom: 'open', nucleolus: 0.5, body: 2.7, cyto: 'cyto', ecc: 0.8, edge: true, vary: 0.3, marks: { gfap: 0.4, s100: 0.6, neun: 0, nf: 0.1, ttf1: 0, syn: 0, olig2: 0, ki67: 0 }, text: 'Round, opalescent, pale pink body, nucleus to one side, no Nissl substance.' };
const CHORD: Kind = { name: 'chordoid glioma cell', r: 3.9, tone: 0.4, chrom: 'fine', body: 1.95, cyto: 'gemisto', edge: true, ecc: 0.4, vary: 0.2, marks: { gfap: 1, ttf1: ['nuc', 0.95, 0.55], cd34: 0.8, ema: 0.25, s100: 0.7, ck: 0.4, pr: 0, brachy: 0, olig2: 0.05, ki67: 0.015, syn: 0, sstr2: 0, idh: 0 }, text: 'Epithelioid cell in a cord. GFAP is strong, unlike in a chordoid meningioma or a chordoma.' };
const RUSSELL: Kind = { ...PLASMA, name: 'plasma cell with a Russell body', body: 2.2, incl: [{ at: 'cyto', mat: 'red', r: 0.9 }], text: 'A plasma cell filled by a pink ball of antibody.' };
const ABM: Kind = { name: 'astroblastoma cell', r: 4.1, e: 1.35, irr: 0.2, tone: 0.5, chrom: 'fine', body: 1.75, be: 1.5, cyto: 'gemisto', edge: true, vary: 0.25, mitosis: 0.002, marks: { ema: ['mem', 0.8], gfap: 0.22, olig2: 0.75, s100: 0.9, l1cam: 0, p65: 0, ki67: 0.08, syn: 0, atrx: 1, idh: 0, braf: 0, cd34: 0 }, text: 'Epithelioid cell with one short, broad foot on the vessel.' };
const EPD: Kind = { name: 'ependymoma cell', r: 3.6, e: 1.2, tone: 0.55, chrom: 'salt', body: 1.2, proc: 2, reach: 6, procMat: 'fiber', procW: 0.5, vary: 0.2, mitosis: 0.002, marks: { ema: ['dot', 0.7], gfap: 0.85, olig2: 0.03, s100: 0.9, l1cam: 0.95, p65: ['nuc', 0.9], ki67: 0.1, syn: 0, atrx: 1, idh: 0, braf: 0, cd34: 0 }, text: 'Round, speckled nucleus with a fine tapering tail.' };

/** One path of many thin rings around cells: reticulin that wraps single cells. */
function rings(b: Build, names: string[], m: Mat, off = 1, w = 0.9, share = 1) {
  const f = (v: number) => v.toFixed(1); let d = ''; let n = 0; const flush = () => { if (d) b.fill(d, m, W / 2, H / 2, W, { z: 0 }); d = ''; n = 0; };
  for (const c of b.f.cells) { if (!names.includes(c.k.name) || b.R() > share) continue; const B = c.k.r * c.s * (c.k.body ?? 1), be = c.k.be ?? 1; const q = (r: number) => [r * Math.sqrt(be), r / Math.sqrt(be)]; const [ox, oy] = q(B + off + w), [ix, iy] = [q(B)[0] + off, q(B)[1] + off]; const g = Math.round((c.a * 180) / Math.PI); const co = Math.cos(c.a), si = Math.sin(c.a);
    d += `M${f(c.x - co * ox)} ${f(c.y - si * ox)}a${f(ox)} ${f(oy)} ${g} 1 0 ${f(2 * co * ox)} ${f(2 * si * ox)}a${f(ox)} ${f(oy)} ${g} 1 0 ${f(-2 * co * ox)} ${f(-2 * si * ox)}zm${f(co * (ox - ix))} ${f(si * (ox - ix))}a${f(ix)} ${f(iy)} ${g} 1 1 ${f(2 * co * ix)} ${f(2 * si * ix)}a${f(ix)} ${f(iy)} ${g} 1 1 ${f(-2 * co * ix)} ${f(-2 * si * ix)}z`; if (++n > 120) flush(); }
  flush();
}
const spots = (b: Build, n: number, r: number, f: (x: number, y: number) => void, m = 30) => { for (let i = 0, t = 0; i < n && t < n * 9; t++) { const x = m + b.R() * (W - 2 * m), y = m + b.R() * (H - 2 * m); if (b.free(x, y, r)) { f(x, y); i++; } } };
const laid = (b: Build, k: Kind, n: number, state: 1 | 2 | 3) => { let i = 0, t = 0; while (i < n && t < 900) { t++; const x = 24 + b.R() * (W - 48), y = 24 + b.R() * (H - 48); if (b.free(x, y, k.r * 1.5)) { b.cell(k, x, y, undefined, 1.05, state); i++; } } return i; };

export interface PiloOpt { compact: number; tufts?: number; atypia?: number; infarct?: boolean; palisade?: boolean; mitoses?: number; fibers?: number; egbs?: number; atrxLost?: boolean; hot?: boolean }
/** Pilocytic astrocytoma with dials: compact = share of the glass that is compact, 0 to 1. */
export function piloMake(o: PiloOpt) {
  const fix = (k: Kind): Kind => ({ ...k, marks: { ...k.marks, atrx: o.atrxLost ? 0 : 1, ki67: o.hot ? 0.18 : 0.015 } });
  return (b: Build) => {
    const d = flow(b.seed, 260, 1, 0.5); const q = noise(b.seed + 4, 150); const vs: number[] = []; for (let x = 20; x < W; x += 40) for (let y = 20; y < H; y += 40) vs.push(q(x, y)); vs.sort((m, n) => n - m);
    const cut = o.compact <= 0 ? 2 : o.compact >= 1 ? -1 : vs[Math.min(vs.length - 1, Math.floor(o.compact * vs.length))]; const comp = (x: number, y: number) => q(x, y) > cut;
    b.bg('loose').tex('fiber', 3, 26, 0.9, 0.6, d, 0.3, comp).tex('fiber', 1, 12, 0.5, 0.35);
    if (o.infarct) { b.patch(470, 300, 130, 88, 'necrosis', { irr: 0.4, o: 0.9 }); b.block(470, 300, 104); for (let i = 0; i < 90; i++) { const t = b.R() * 6.28, r = Math.sqrt(b.R()) * 100; b.dot(470 + Math.cos(t) * r * 1.1, 300 + Math.sin(t) * r * 0.7, 2.6, 'pale', { o: 0.5 }); } b.pin(470, 300, 'Infarct-like necrosis', 'Bland dead tissue with ghost nuclei. No fence of tumor nuclei around it.', 70); }
    if (o.palisade) { const p = b.walk(190, 130, 0.5, 8, 44, 0.45); b.palisade(p, 20, fix({ ...HGA, mitosis: 0 })); b.pin(p[4][0], p[4][1], 'Palisading necrosis', 'Dead center fenced by tumor nuclei.', 46); }
    spots(b, o.tufts ?? 0, 34, (x, y) => { b.tuft(x, y, 24 + b.R() * 8); b.pin(x, y, 'Glomeruloid vessel', 'A tuft of small lumens. In a pilocytic astrocytoma it often lines a cyst wall.', 34); }, 46);
    spots(b, 7, 13, (x, y) => b.vessel(x, y, 6 + b.R() * 5, { wall: 5, m: 'hyaline' }), 20);
    const nF = Math.round((o.fibers ?? 1) * 74), nE = Math.round((o.egbs ?? 1) * 14); for (let i = 0, t = 0; i < nF && t < 900; t++) { const x = b.R() * W, y = b.R() * H; if (comp(x, y) && b.free(x, y, 6)) { b.rosenthal(x, y, 18 + b.R() * 22, d(x, y)); i++; } else if (t > 300 && !o.compact) break; }
    for (let i = 0, t = 0; i < 46 && t < 400; t++) { const x = b.R() * W, y = b.R() * H; if (!comp(x, y) && b.free(x, y, 12)) { b.cyst(x, y, 6 + b.R() * 12, 'clear'); i++; } }
    for (let i = 0, t = 0; i < nE && t < 700; t++) { const x = 14 + b.R() * (W - 28), y = 14 + b.R() * (H - 28); if (!comp(x, y) && b.free(x, y, 7)) { b.egb(x, y, 6); i++; } }
    laid(b, fix(HGA), o.mitoses ?? 0, 1); if (o.atypia) b.cells(fix(DEGEN), 2.2 * o.atypia, { gap: 1.6 }); b.cells(fix(MULTI), 0.9, { in: (x, y) => (comp(x, y) ? 0 : 1), gap: 2 });
    /* the two patterns */ b.cells(fix(PILOID), 44, { in: (x, y) => (comp(x, y) ? 1 : 0), a: d }); b.cells(fix(LOOSE), 27, { in: (x, y) => (comp(x, y) ? 0 : 1) });
  };
}
export interface PxaOpt { mitoses?: number; apop?: number; epithelioid?: boolean; necrosis?: boolean; retic?: number; egbs?: number; braf?: boolean; mtap?: boolean }
const re = (k: Kind, o: PxaOpt): Kind => ({ ...k, marks: { ...k.marks, braf: o.braf === false ? 0 : 1, mtap: o.mtap ? 1 : 0, ki67: o.epithelioid ? 0.17 : 0.03 } });
/** PXA with dials. mitoses = exact number on the glass (0.39 square millimeters). */
export function pxaMake(o: PxaOpt) {
  return (b: Build) => {
    const d = flow(b.seed, 210, 1.3, 0.3); b.bg('cyto').tex('fiber', 2, 22, 0.8, 0.45, d, 0.4).tex('retic', (o.retic ?? 1) * 2.2, 20, 0.8, 0.7, d, 0.5);
    if (o.necrosis) { const p = b.walk(170, 380, -0.3, 7, 44, 0.5); b.line(p, 'necrosis', 52); for (const [x, y] of p) b.block(x, y, 27); b.pin(p[3][0], p[3][1], 'Necrosis', 'Not a grading rule by itself, yet tied to shorter survival.', 44); }
    let pv = 0; spots(b, 4, 26, (x, y) => { b.vessel(x, y, 8 + b.R() * 4, { wall: 2.5 }); b.cuff(x, y, 13, 27, LYMPH, 34); if (pv++ < 1) b.pin(x, y, 'Lymphocyte cuff', 'Small dark lymphocytes around a vessel, a common companion.', 27); }, 50);
    const E = Math.round((o.egbs ?? 1) * 16); let pe = 0; spots(b, E, 9, (x, y) => { b.egb(x, y, 7); if (pe++ < 2) b.pin(x, y, 'Eosinophilic granular body', 'A cluster of bright droplets: a sign of slow growth.', 12); }, 18);
    laid(b, re(PXS, o), o.mitoses ?? 0, 1); laid(b, re(PXS, o), o.apop ?? 0, 3);
    b.cells(re(PXG, o), o.epithelioid ? 1.1 : 2.6, { gap: 1.2 }); b.cells(re(PXL, o), o.epithelioid ? 1.2 : 3.6, { gap: 0.95 }); if (o.epithelioid) b.cells(re(PXE, o), 30, { gap: 0.95 });
    const g = b.f.cells.find((c) => c.k.name === PXL.name && c.x > 60 && c.x < 660 && c.y > 60 && c.y < 480); if (g) b.pin(g.x, g.y, 'Lipid-laden tumor cell', PXL.text ?? '', 18); const h = b.f.cells.find((c) => c.k.name === PXG.name && c.x > 60 && c.x < 660 && c.y > 60 && c.y < 480); if (h) b.pin(h.x, h.y, 'Giant cell', PXG.text ?? '', 22);
    b.cells(re(PXS, o), o.epithelioid ? 34 : 42, { a: d, gap: 1.1 }); b.cells(LYMPH, 2); b.cells(FOAMY, 0.5);
    rings(b, [PXG.name, PXL.name, PXE.name, PXS.name], 'retic', 0.7, 0.9, o.retic ?? 1);
  };
}
/** Giant cell glioblastoma. retic = share of cells wrapped; it can be high. */
export function gcGbmMake(o: { retic?: number; braf?: boolean; mtap?: boolean; p53?: boolean } = {}) {
  return (b: Build) => {
    const fix = (k: Kind): Kind => ({ ...k, marks: { ...k.marks, braf: o.braf ? 1 : 0, mtap: o.mtap === false ? 0 : 1, p53: ['nuc', o.p53 === false ? 0.08 : 0.92] } }); const q = noise(b.seed, 100); b.bg('cyto').tex('fiber', 2, 14, 0.7, 0.4).tex('retic', (o.retic ?? 0) * 2, 20, 0.8, 0.7);
    const p = b.walk(130, 150 + b.R() * 60, 0.35, 7, 46, 0.5); b.palisade(p, 24, fix(GCS)); b.pin(p[3][0], p[3][1], 'Palisading necrosis', 'Dead center, tumor nuclei fenced around it.', 46); spots(b, 5, 14, (x, y) => b.vessel(x, y, 7 + b.R() * 4, { wall: 2, plump: 1 }), 30); spots(b, 2, 20, (x, y) => b.cuff(x, y, 2, 17, LYMPH, 20), 60);
    b.cells(fix(GCG), 2.6, { gap: 1.75 }); const h = b.f.cells.find((c) => c.k.name === GCG.name && c.x > 60 && c.x < 660 && c.y > 250 && c.y < 480 && !c.state); if (h) b.pin(h.x, h.y, 'Giant cell', GCG.text ?? '', 24); b.cells(fix(GCS), 66, { in: (x, y) => 0.5 + 0.5 * q(x, y) });
    rings(b, [GCG.name, GCS.name], 'retic', 0.7, 0.8, o.retic ?? 0);
  };
}
export type Retic = 'cells' | 'nests' | 'vessels';
/** Bare reticulin patterns for training. */
export function reticMake(p: Retic) {
  return (b: Build) => {
    const k: Kind = { name: 'cell', r: 4.2, e: 1.25, irr: 0.3, tone: 0.5, body: 1.6, cyto: 'cyto', vary: 0.35 }; b.bg('cyto').tex('fiber', 1, 14, 0.5, 0.3);
    if (p === 'nests') { const st = 92; for (let r = -1; r < 7; r++) for (let c = -1; c < 9; c++) { const x = c * st + (r % 2 ? st / 2 : 0) + (b.R() - 0.5) * 14, y = r * st * 0.87 + (b.R() - 0.5) * 14; b.dot(x, y, 45, 'retic', { irr: 0.12 }); b.dot(x, y, 42.5, 'cyto', { irr: 0.12 }); } for (let r = -1; r < 7; r++) for (let c = -1; c < 9; c++) if (b.R() < 0.4) { const x = c * st + (r % 2 ? st / 2 : 0) + 46, y = r * st * 0.87; if (b.free(x, y, 5)) b.vessel(x, y, 3.5, { wall: 1.4 }); } b.cells(k, 52, { gap: 1.25 }); }
    else { spots(b, p === 'vessels' ? 15 : 5, 16, (x, y) => { b.vessel(x, y, 5 + b.R() * 7, { wall: 2.4, m: 'wall' }); b.dot(x, y, 15, 'retic', { ring: true, irr: 0.1 }); }, 16); for (let i = 0; i < (p === 'vessels' ? 5 : 2); i++) b.cap(b.walk(b.R() * W, 0, 1.4, 14, 42, 0.4), 2.6); if (p === 'cells') b.tex('retic', 2, 18, 0.8, 0.6, undefined, 0.5); b.cells(k, 56, { gap: 1.2 }); if (p === 'cells') rings(b, ['cell'], 'retic', 0.7, 1, 0.92); }
  };
}
function sega(b: Build) {
  const q = noise(b.seed + 2, 120); const d = flow(b.seed, 240, 1, 0.5); b.bg('loose').tex('fiber', 2, 24, 0.9, 0.6, d, 0.4); let v = 0;
  spots(b, 7, 48, (x, y) => { b.vessel(x, y, 7 + b.R() * 4, { wall: 2.6, m: 'hyaline' }); b.dot(x, y, 27, 'fiber', { o: 0.35, irr: 0.2, z: -1 }); for (let i = 0; i < 60; i++) { const t = b.R() * 6.28; b.line([[x + Math.cos(t) * 13, y + Math.sin(t) * 13], [x + Math.cos(t + 0.1) * 26, y + Math.sin(t + 0.1) * 26]], 'fiber', 0.8, { o: 0.7 }); } for (let i = 0; i < 11; i++) { const t = (i / 11) * 6.28 + b.R() * 0.2; b.cell(SEGAK, x + Math.cos(t) * 36, y + Math.sin(t) * 36, t); } b.block(x, y, 30); if (v++ < 1) b.pin(x, y, 'Perivascular pseudorosette', 'Giant cells stand around a vessel, their processes point to it. It can pass for an ependymoma.', 50); }, 56);
  let c = 0; spots(b, 9, 12, (x, y) => { b.psammoma(x, y, 5 + b.R() * 7); if (c++ < 1) b.pin(x, y, 'Calcium', 'Common, and visible on CT.', 16); }, 24);
  b.cells(SEGAK, 30, { gap: 1, in: (x, y) => 0.35 + 0.65 * q(x, y) }); b.cells(SEGAS, 9, { a: d, gap: 1.2 }); b.cells({ ...EOS, name: 'mast cell', r: 2.9, nuclei: 1, cyto: 'baso' }, 0.8); b.cells(LYMPH, 1.3); const h = b.f.cells.find((o) => o.k === SEGAK && o.x > 380 && o.x < 640 && o.y > 200 && o.y < 460); if (h) b.pin(h.x, h.y, 'Giant cell', SEGAK.text ?? '', 20);
}
function tuber(b: Build) {
  b.tex('neuropil', 1, 9, 0.6, 0.5).tex('fiber', 1, 24, 0.7, 0.45); b.fill(`M-5 -5H${W + 5}V20C540 27 360 14 200 24S60 17 -5 20Z`, 'glass', W / 2, 0, W); b.line([[-5, 20], [200, 24], [420, 18], [W + 5, 20]], 'collagen', 2.2); for (let i = 0; i < 6; i++) b.cap(b.walk(b.R() * W, 24, 1.57, 9, 40, 0.3), 2.3);
  spots(b, 6, 10, (x, y) => b.psammoma(x, y, 4 + b.R() * 5), 50); const low = (_: number, y: number) => (y > 75 ? 1 : 0); b.cells(DYSN, 1.25, { in: low, gap: 2.2 }); b.cells(BALLOON, 2.1, { in: (_, y) => (y > 75 ? 0.25 + y / H : 0), gap: 1.9 });
  const n = b.f.cells.find((c) => c.k === DYSN && c.x > 60 && c.x < 660 && c.y > 90 && c.y < 480), g = b.f.cells.find((c) => c.k === BALLOON && c.x > 60 && c.x < 660 && c.y > 90 && c.y < 480); if (n) b.pin(n.x, n.y, 'Dysmorphic neuron', DYSN.text ?? '', 24); if (g) b.pin(g.x, g.y, 'Balloon (giant) cell', BALLOON.text ?? '', 24);
  b.cells(NEURON, 1.6, { in: low, gap: 2 }); b.cells(REACTIVE, 1.6, { in: (_, y) => (y > 28 ? 1 : 0), gap: 2.4 }); b.cells(ASTRO, 3, { in: (_, y) => (y > 28 ? 1 : 0) }); b.cells(OLIGO, 3.5, { in: low }); b.pin(600, 250, 'No layers', 'The six layers are gone: neurons of all sizes, scattered and turned.', 46);
}
function chordoid(b: Build) {
  b.bg('mucin').tex('mucin', 1, 20, 0.8, 0.5); let pc = 0;
  spots(b, 6, 24, (x, y) => { b.vessel(x, y, 5 + b.R() * 4, { wall: 2.2 }); b.cuff(x, y, 10, 26, [LYMPH, PLASMA, PLASMA, RUSSELL], 30); if (pc++ < 1) b.pin(x, y, 'Lymphocytes and plasma cells', 'A constant guest. Some plasma cells carry Russell bodies.', 28); }, 44);
  for (let i = 0; i < 30; i++) { const p = b.walk(20 + b.R() * 680, 20 + b.R() * 500, b.R() * 6.28, 4 + Math.floor(b.R() * 5), 15, 0.45); const wide = b.R() < 0.55; if (i === 3) b.pin(p[2][0], p[2][1], 'Cord in mucin', 'Pink epithelioid cells in a string, floating in blue-gray mucin.', 34); for (let j = 1; j < p.length; j++) { const a = Math.atan2(p[j][1] - p[j - 1][1], p[j][0] - p[j - 1][0]); for (const s of wide ? [-1, 1] : [0]) { const x = p[j][0] - Math.sin(a) * s * 7.2, y = p[j][1] + Math.cos(a) * s * 7.2; if (b.free(x, y, 5.4)) b.cell(CHORD, x, y, a + 1.57 * s); } } }
  const q = noise(b.seed + 3, 90); b.cells(CHORD, 62, { in: (x, y) => (q(x, y) > 0.6 ? 1 : 0), gap: 1.05 }); b.cells(PLASMA, 2.4); b.cells(LYMPH, 2.6); b.cells(RUSSELL, 0.5);
}
function astroblastoma(b: Build) {
  b.bg('loose').tex('collagen', 1, 18, 0.9, 0.3); let n = 0;
  const ros = (x: number, y: number) => { const r = 5 + b.R() * 4, w = 4 + b.R() * 6, R = r + w, feet = 13 + b.R() * 6, k = R + feet + 5; b.dot(x, y, k + 4, 'pale', { irr: 0.12, o: 0.6, z: -1 }); const m = Math.round((6.28 * k) / 11.5); for (let i = 0; i < m; i++) { const t = (i / m) * 6.28 + b.R() * 0.12; const c = Math.cos(t), s = Math.sin(t); b.line([[x + c * (R + 1), y + s * (R + 1)], [x + c * (R + feet * 0.5), y + s * (R + feet * 0.5)], [x + c * k, y + s * k]], 'gemisto', 4.2, { o: 0.95 }); b.cell(ABM, x + c * k, y + s * k, t); if (b.R() < 0.55) b.cell(ABM, x + c * (k + 12), y + s * (k + 12), t); } b.vessel(x, y, r, { wall: w, m: 'hyaline' }); b.block(x, y, k); if (n++ < 1) b.pin(x, y, 'Astroblastic pseudorosette', 'Short, broad feet reach a vessel. No fine fibrils between them.', k + 6); };
  spots(b, 17, 46, ros, 20); spots(b, 8, 22, ros, 16); let h = 0; spots(b, 7, 16, (x, y) => { b.vessel(x, y, 4, { wall: 11, m: 'hyaline' }); if (h++ < 1) b.pin(x, y, 'Hyalinized vessel', 'Thick, glassy, pink wall: a clue against ependymoma.', 18); }, 16); b.cells(ABM, 70, { gap: 0.95 });
}
function pilomyxoid(b: Build) {
  const d = flow(b.seed, 260, 1, 0.5); b.bg('mucin').tex('fiber', 1, 22, 0.6, 0.45, d, 0.4); const vs: [number, number, number][] = [];
  spots(b, 15, 36, (x, y) => { const r = 4 + b.R() * 4; b.vessel(x, y, r, { wall: 1.6 }); vs.push([x, y, r]); for (let j = 0; j < 2; j++) { const k = r + 9 + j * 12, m = Math.round((6.28 * k) / 8.5); for (let i = 0; i < m; i++) { const t = (i / m) * 6.28 + b.R() * 0.25; const u = x + Math.cos(t) * (k + b.R() * 4), v = y + Math.sin(t) * (k + b.R() * 4); if (b.free(u, v, 3)) b.cell(PMX, u, v, t + (b.R() - 0.5) * 0.4); } } }, 30);
  if (vs[0]) b.pin(vs[0][0], vs[0][1], 'Cells around a vessel', 'The long axis of each cell points to the vessel.', 38); b.pin(360, 270, 'Myxoid background', 'Blue-gray mucin everywhere. No Rosenthal fibers, no granular bodies, no second pattern.', 30); b.cells(PMX, 34, { a: d, gap: 1.1 });
}
function hgap(b: Build) {
  const d = flow(b.seed, 240, 1, 0.5); b.bg('loose').tex('fiber', 3, 24, 0.9, 0.6, d, 0.3); let tc = 0; spots(b, 4, 34, (x, y) => { b.tuft(x, y, 24 + b.R() * 8); if (tc++ < 1) b.pin(x, y, 'Microvascular proliferation', 'Glomerulus-like vessel. In this tumor it comes with dark, dividing nuclei.', 34); }, 50); const p = b.walk(430, 110, 0.5, 5, 42, 0.4); b.palisade(p, 15, HGA, 18); b.pin(p[2][0], p[2][1], 'Necrosis', 'Small tongues of dead tumor.', 34);
  for (let i = 0; i < 8; i++) { const x = b.R() * W, y = b.R() * H; if (b.free(x, y, 8)) b.rosenthal(x, y, 20 + b.R() * 12, d(x, y)); } b.cells({ ...HGA, name: 'large atypical cell', r: 6, irr: 0.6, mitosis: 0 }, 1.6, { gap: 1.5 }); b.cells(HGA, 66, { a: d, gap: 0.95 });
}
/** Supratentorial ependymoma; l1 = ZFTA type with L1CAM and nuclear p65. */
export function epMake(l1: boolean) { const e: Kind = { ...EPD, marks: { ...EPD.marks, ...(l1 ? {} : { l1cam: 0, p65: 0 }) } }; return (b: Build) => { b.bg('neuropil').tex('fiber', 2, 16, 0.6, 0.45); let n = 0; spots(b, 17, 46, (x, y) => { b.rosette(x, y, 'pseudo', e, 24 + b.R() * 10); if (n++ < 1) b.pin(x, y, 'Perivascular pseudorosette', 'A halo of fine, tapering fibrils between nuclei and vessel.', 38); }, 30); b.cells(e, 92, { gap: 0.98 }); }; }
/** Small nodule under the ependyma: the same cells as a SEGA, fewer and more calcified. */
function nodule(b: Build) { const d = flow(b.seed, 240, 1, 0.5); b.bg('neuropil').tex('fiber', 2, 22, 0.8, 0.5, d, 0.4); b.fill(`M-5 -5H${W + 5}V60C560 90 400 40 240 70S60 62 -5 66Z`, 'clear', W / 2, 0, W); b.line([[-5, 66], [240, 70], [420, 56], [W + 5, 60]], 'epi', 5); spots(b, 34, 20, (x, y) => { if (y > 95) b.psammoma(x, y, 8 + b.R() * 12); }, 24); b.cells(SEGAK, 4.5, { gap: 1.4, in: (_, y) => (y > 92 ? 1 : 0) }); b.cells(REACTIVE, 1.2, { in: (_, y) => (y > 85 ? 1 : 0), gap: 2 }); b.cells(ASTRO, 6, { in: (_, y) => (y > 80 ? 1 : 0) }); b.pin(360, 66, 'Ventricle wall', 'Ependyma over the nodule.', 24); }

const BR = ['he', 'gfap', 'olig2', 'ki67', 'atrx', 'mtap', 'braf', 'idh'];
export const TISSUES_GC: Record<string, Tissue> = {
  pilomyxoid: { name: 'Pilomyxoid astrocytoma', look: 'Even, small bipolar cells in mucin, lined up around vessels. One pattern, no Rosenthal fibers.', stains: ['he', 'gfap', 'olig2', 'ki67', 'syn', 'braf'], make: pilomyxoid },
  hgap: { name: 'High-grade astrocytoma with piloid features', look: 'Hair-like cells with dark uneven nuclei, mitoses, glomeruloid vessels and necrosis.', stains: BR, make: hgap },
  pxa: { name: 'Pleomorphic xanthoastrocytoma, grade 2', look: 'Spindle cells, giant cells and foamy tumor cells with bright droplets and lymphocytes.', stains: ['he', 'retic', 'gfap', 'cd34', 'braf', 'mtap', 'ki67', 'pas'], make: pxaMake({ mitoses: 0 }) },
  pxa3: { name: 'Pleomorphic xanthoastrocytoma, grade 3', look: 'Crowded epithelioid cells with mitoses and necrosis; giant and foamy cells are few.', stains: ['he', 'retic', 'gfap', 'braf', 'mtap', 'ki67'], make: pxaMake({ mitoses: 5, apop: 4, epithelioid: true, necrosis: true, retic: 0.5, egbs: 0.3 }) },
  sega: { name: 'Subependymal giant cell astrocytoma', look: 'Large polygonal pink cells with pushed-aside nuclei, some lined up around vessels, and calcium.', stains: ['he', 'ttf1', 'gfap', 's100', 'syn', 'neun', 'ki67'], make: sega },
  tuber: { name: 'Cortical tuber', look: 'Cortex without layers: oversized crooked neurons, pale balloon cells, gliosis, calcium.', stains: ['he', 'nissl', 'neun', 'nf', 'gfap', 'ttf1'], make: tuber },
  'chordoid-glioma': { name: 'Chordoid glioma', look: 'Cords of pink epithelioid cells in mucin with lymphocytes and plasma cells.', stains: ['he', 'gfap', 'ttf1', 'cd34', 'ema', 'brachy', 'ki67'], make: chordoid },
  astroblastoma: { name: 'Astroblastoma, MN1-altered', look: 'Cells on short broad feet around thick glassy vessels.', stains: ['he', 'ema', 'gfap', 'olig2', 's100', 'l1cam', 'ki67'], make: astroblastoma },
  'gc-gcgbm': { name: 'Giant cell glioblastoma', look: 'Bizarre multinucleated giants, many mitoses, palisading necrosis, no granular bodies.', stains: ['he', 'retic', 'gfap', 'p53', 'braf', 'mtap', 'ki67'], make: gcGbmMake() },
  'gc-ependymoma': { name: 'Supratentorial ependymoma', look: 'Round speckled nuclei, and around vessels a halo of fine fibrils.', stains: ['he', 'ema', 'gfap', 'olig2', 's100', 'l1cam', 'p65', 'ki67'], make: epMake(true) },
  'gc-sen': { name: 'Subependymal nodule', look: 'A few giant cells and much calcium under the ventricle lining.', stains: ['he', 'ttf1', 'gfap', 's100'], make: nodule },
};
