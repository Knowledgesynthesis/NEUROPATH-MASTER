// The generated microscope. A tissue is a list of cells and materials in micrometers; a stain decides the colors; a view decides the detail.
// Deterministic: the same tissue, seed, stain and view give the same picture. 1 unit = 1 micrometer.
import { rng } from '@/lib/skin';
import { DAB, blend, dye, type Mat, type Stain } from './stains';

/** The glass: 720 by 540 micrometers. */
export const W = 720, H = 540;
/** Antibody result for a cell: share of cells that stain, or [where, share, strength 0 to 1]. */
export type Mark = number | ['nuc' | 'cyto' | 'mem' | 'dot' | 'gran', number, number?];
export interface Incl { at: 'nuc' | 'cyto'; mat: Mat; r: number; shape?: 'round' | 'flame' | 'halo' | 'skein' | 'dots'; n?: number; share?: number }
/** A kind of cell. r = nuclear radius in micrometers (a red cell is 3.5). */
export interface Kind {
  name: string; r: number;
  /** nucleus: length over width, outline 0 smooth to 1 jagged, tone 0 pale to 1 black, chromatin, nucleolus 0 to 1 */
  e?: number; irr?: number; tone?: number; chrom?: 'fine' | 'open' | 'salt' | 'clump' | 'smudge'; nucleolus?: number; groove?: boolean; /** nucleus bent like a comma or wave, 0 to 1 */ wave?: number; nuclei?: number; vary?: number;
  /** cell body: radius as a multiple of r, material, length over width, how far the nucleus sits off center 0 to 1, a visible border */
  body?: number; cyto?: Mat; be?: number; ecc?: number; edge?: boolean; shape?: 'round' | 'pyr' | 'flask' | 'spindle' | 'poly';
  /** processes: how many, how long (multiples of r), material, width */
  proc?: number; reach?: number; procMat?: Mat; procW?: number;
  incl?: Incl[]; marks?: Record<string, Mark>; mitosis?: number; apoptosis?: number; text?: string;
}
export interface Cell { x: number; y: number; a: number; h: number; k: Kind; s: number; state: 0 | 1 | 2 | 3 }
interface Item { z: number; t: 'fill' | 'line' | 'dot'; m: Mat; d: string; x: number; y: number; r: number; w: number; o: number; ring?: boolean; min?: number }
export interface Pin { x: number; y: number; r: number; label: string; text: string }
interface Tex { m: Mat; n: number; len: number; w: number; o: number; dir?: (x: number, y: number) => number; bend: number; in?: (x: number, y: number) => boolean }
export interface Field { bg: Mat; tex: Tex[]; items: Item[]; cells: Cell[]; pins: Pin[]; seed: number }
export interface View { x: number; y: number; w: number }
export interface Path { d: string; fill?: string; stroke?: string; w?: number; o?: number; cap?: boolean }

const f1 = (v: number) => (Math.round(v * 10) / 10).toString();
const TAU = Math.PI * 2;
export const hash = (a: number, b = 0, c = 0) => { let h = Math.imul(Math.floor(a * 8191) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(Math.floor(b * 8191) + 77, 0xc2b2ae35) ^ Math.imul(Math.floor(c) + 131, 0x27d4eb2f); h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h ^= h >>> 12; return (h >>> 0) / 4294967296; };
/** A smooth field of directions: spindle cells, fibers and bundles follow it. */
export function flow(seed: number, scale = 180, turn = 1.4, base = 0.4) {
  const R = rng(seed + 11); const p = Array.from({ length: 4 }, () => [R() * TAU, R() * TAU, (0.6 + R()) / scale, (0.6 + R()) / scale]);
  return (x: number, y: number) => base + turn * p.reduce((s, [a, b, u, v], i) => s + Math.sin(x * u * 3 + a + i) * Math.cos(y * v * 3 + b), 0) / 2;
}
/** Smooth noise between 0 and 1. */
export function noise(seed: number, scale = 90) {
  const v = (i: number, j: number) => hash(i + 300, j + 300, seed); const s = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number) => { const u = x / scale, w = y / scale; const i = Math.floor(u), j = Math.floor(w); const a = s(u - i), b = s(w - j); return (v(i, j) * (1 - a) + v(i + 1, j) * a) * (1 - b) + (v(i, j + 1) * (1 - a) + v(i + 1, j + 1) * a) * b; };
}
/** Closed smooth outline. */
export function outline(cx: number, cy: number, rx: number, ry: number, a: number, irr: number, h: number, n = 9) {
  const c = Math.cos(a), s = Math.sin(a); const p = Array.from({ length: n }, (_, i) => { const t = (i / n) * TAU; const q = 1 + (hash(h, i, 3) - 0.5) * 1.1 * irr; const u = Math.cos(t) * rx * q, v = Math.sin(t) * ry * q; return [cx + u * c - v * s, cy + u * s + v * c]; });
  const mid = (i: number) => [(p[i % n][0] + p[(i + 1) % n][0]) / 2, (p[i % n][1] + p[(i + 1) % n][1]) / 2]; const m0 = mid(n - 1); let d = `M${f1(m0[0])} ${f1(m0[1])}`;
  for (let i = 0; i < n; i++) { const m = mid(i); d += `Q${f1(p[i][0])} ${f1(p[i][1])} ${f1(m[0])} ${f1(m[1])}`; } return d + 'Z';
}
const oval = (x: number, y: number, rx: number, ry: number, a: number) => { const c = Math.cos(a) * rx, s = Math.sin(a) * rx; const g = `${f1(rx)} ${f1(ry)} ${Math.round((a * 180) / Math.PI)} 1 0`; return `M${f1(x - c)} ${f1(y - s)}a${g} ${f1(2 * c)} ${f1(2 * s)}a${g} ${f1(-2 * c)} ${f1(-2 * s)}Z`; };
/** A long nucleus bent into an S. */
const wavy = (x: number, y: number, rx: number, ry: number, a: number, k: number) => { const c = Math.cos(a), s = Math.sin(a); const P = (u: number, v: number) => { const q = v + Math.sin((u / rx) * 2.6) * ry * 0.9 * k; return `${f1(x + u * c - q * s)} ${f1(y + u * s + q * c)}`; }; const up = [-1, -0.88, -0.6, -0.3, 0, 0.3, 0.6, 0.88, 1].map((t) => P(t * rx, -ry * 0.85 * Math.sqrt(1 - t * t * 0.98))), dn = [0.88, 0.6, 0.3, 0, -0.3, -0.6, -0.88].map((t) => P(t * rx, ry * 0.85 * Math.sqrt(1 - t * t * 0.98))); return `M${up.join('L')}L${dn.join('L')}Z`; };
/** A smooth open line through points. */
export const curve = (p: [number, number][]) => { if (p.length < 2) return ''; let d = `M${f1(p[0][0])} ${f1(p[0][1])}`; for (let i = 1; i < p.length - 1; i++) d += `Q${f1(p[i][0])} ${f1(p[i][1])} ${f1((p[i][0] + p[i + 1][0]) / 2)} ${f1((p[i][1] + p[i + 1][1]) / 2)}`; return d + `L${f1(p[p.length - 1][0])} ${f1(p[p.length - 1][1])}`; };

export interface CellOpts { in?: (x: number, y: number) => number; gap?: number; a?: (x: number, y: number) => number; jitter?: number; max?: number; box?: [number, number, number, number] }
/** The builder a recipe works with. Later calls never overlap blocked places or cells already laid. */
export class Build {
  f: Field; R: () => number; private grid = new Map<number, [number, number, number][]>();
  constructor(public seed: number) { this.R = rng(seed * 7 + 3); this.f = { bg: 'neuropil', tex: [], items: [], cells: [], pins: [], seed }; }
  private key = (x: number, y: number) => Math.floor(x / 24) * 1000 + Math.floor(y / 24);
  /** keep later cells out of a circle */
  block(x: number, y: number, r: number) { const s = Math.max(1, Math.ceil(r / 20)); if (r <= 24) { const k = this.key(x, y); this.grid.set(k, [...(this.grid.get(k) ?? []), [x, y, r]]); } else for (let i = -s; i <= s; i++) for (let j = -s; j <= s; j++) { const u = (i / s) * r, v = (j / s) * r; if (Math.hypot(u, v) <= r) this.block(x + u * 0.92, y + v * 0.92, Math.min(24, r / s + 2)); } }
  free(x: number, y: number, r: number) { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of this.grid.get(this.key(x + i * 24, y + j * 24)) ?? []) if (Math.hypot(q[0] - x, q[1] - y) < q[2] + r) return false; return true; }
  bg(m: Mat) { this.f.bg = m; return this; }
  /** background threads: n per patch, length and width in micrometers, along dir if given */
  tex(m: Mat, n = 1, len = 14, w = 0.8, o = 0.5, dir?: Tex['dir'], bend = 0.5, where?: Tex['in']) { this.f.tex.push({ m, n, len, w, o, dir, bend, in: where }); return this; }
  private add(z: number, t: Item['t'], m: Mat, d: string, x: number, y: number, r: number, w: number, o: number, x2: Partial<Item> = {}) { this.f.items.push({ z, t, m, d, x, y, r, w, o, ...x2 }); return this; }
  dot(x: number, y: number, r: number, m: Mat, q: { z?: number; o?: number; irr?: number; e?: number; a?: number; ring?: boolean; min?: number } = {}) { const h = this.R(); return this.add(q.z ?? 0, 'dot', m, q.irr || r > 9 ? outline(x, y, r * (q.e ?? 1), r, q.a ?? 0, q.irr ?? 0.05, h, r > 20 ? 14 : 9) : oval(x, y, r * (q.e ?? 1), r, q.a ?? 0), x, y, r * (q.e ?? 1), 0, q.o ?? 1, { ring: q.ring, min: q.min }); }
  line(p: [number, number][], m: Mat, w: number, q: { z?: number; o?: number; min?: number } = {}) { if (p.length < 2) return this; const xs = p.map((v) => v[0]), ys = p.map((v) => v[1]); const a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), e = Math.max(...ys); return this.add(q.z ?? 0, 'line', m, curve(p), (a + b) / 2, (c + e) / 2, Math.hypot(b - a, e - c) / 2 + w, w, q.o ?? 1, { min: q.min }); }
  /** any closed path; give its middle and reach so it can be skipped when out of view */
  fill(d: string, m: Mat, x: number, y: number, r: number, q: { z?: number; o?: number } = {}) { return this.add(q.z ?? 0, 'fill', m, d, x, y, r, 0, q.o ?? 1); }
  patch(x: number, y: number, rx: number, ry: number, m: Mat, q: { z?: number; o?: number; a?: number; irr?: number } = {}) { return this.fill(outline(x, y, rx, ry, q.a ?? 0, q.irr ?? 0.35, this.R(), 16), m, x, y, Math.max(rx, ry) * 1.4, q); }
  pin(x: number, y: number, label: string, text: string, r = 14) { this.f.pins.push({ x, y, r, label, text }); return this; }
  cell(k: Kind, x: number, y: number, a = this.R() * TAU, s = 1, state?: Cell['state']) { const u = this.R(); this.f.cells.push({ x, y, a, h: this.R(), k, s: s * (1 + (this.R() - 0.5) * (k.vary ?? 0.2)), state: state ?? (u < (k.mitosis ?? 0) ? (this.R() < 0.75 ? 1 : 2) : u > 1 - (k.apoptosis ?? 0) ? 3 : 0) }); this.block(x, y, k.r * 0.95 * s); return this; }
  /** scatter cells: n per 10,000 square micrometers; in(x,y) from 0 to 1 thins them; a(x,y) turns them; returns how many were laid */
  cells(k: Kind, per: number, q: CellOpts = {}) {
    const [x0, y0, w, h] = q.box ?? [-6, -6, W + 12, H + 12]; const n = Math.min(q.max ?? 5200, Math.round((per * w * h) / 1e4)); const solid = k.edge || k.shape === 'poly' ? (k.body ?? 1) * 0.86 : 1; const rad = k.r * Math.max(1, Math.min(1.5, Math.sqrt(k.e ?? 1))) * solid * (q.gap ?? 1); let laid = 0;
    for (let i = 0; i < n; i++) for (let t = 0; t < 9; t++) { const x = x0 + this.R() * w, y = y0 + this.R() * h; if (q.in && this.R() > q.in(x, y)) { if (t > 3) break; continue; } if (!this.free(x, y, rad)) continue; this.cell(k, x, y, q.a ? q.a(x, y) + (this.R() - 0.5) * (q.jitter ?? 0.35) : undefined); laid++; break; }
    return laid;
  }
  /** a vessel cut across: lumen radius, wall width, what the wall is made of, what fills it */
  vessel(x: number, y: number, r: number, q: { wall?: number; m?: Mat; fill?: Mat | 'cells'; plump?: number; layers?: number; kind?: Kind; e?: number; a?: number } = {}) {
    const w = q.wall ?? 1.5, e = q.e ?? 1, a = q.a ?? 0; const R = r + w;
    this.dot(x, y, R + 1.2, 'clear', { irr: 0.05, e, a, o: 0.7 }); this.dot(x, y, R, q.m ?? 'wall', { irr: 0.06, e, a }); this.dot(x, y, R, 'basement', { irr: 0.06, e, a, ring: true });
    for (let i = 1; i < (q.layers ?? 1); i++) this.dot(x, y, r + (w * i) / (q.layers ?? 1), 'collagen', { irr: 0.05, e, a, ring: true });
    this.dot(x, y, r, 'glass', { irr: 0.06, e, a }); this.dot(x, y, r, 'endo', { irr: 0.06, e, a, ring: true });
    if (q.fill && q.fill !== 'cells') this.dot(x, y, r * 0.96, q.fill, { irr: 0.1, e, a }); if (q.fill === 'cells' || q.fill === undefined) this.red(x, y, r * 0.8, e, a);
    const k = q.kind ?? ENDO; const n = Math.max(2, Math.round((TAU * r) / (k.r * (q.plump ? 3 : 7)))); const c = Math.cos(a), s = Math.sin(a);
    for (let i = 0; i < n; i++) { const t = ((i + this.R() * 0.5) / n) * TAU; const u = Math.cos(t) * (r + 0.6) * e, v = Math.sin(t) * (r + 0.6); this.cell(k, x + u * c - v * s, y + u * s + v * c, t + a + Math.PI / 2, 0.9); }
    if (w > 5) { const m = Math.round((TAU * (r + w / 2)) / 11); for (let i = 0; i < m; i++) { const t = (i / m) * TAU + this.R() * 0.3; const q2 = r + w * (0.3 + this.R() * 0.5); if (q.m !== 'caa' && q.m !== 'hyaline') this.cell(SMOOTH, x + Math.cos(t) * q2 * e * c - Math.sin(t) * q2 * s, y + Math.cos(t) * q2 * e * s + Math.sin(t) * q2 * c, t + a + Math.PI / 2); } }
    this.block(x, y, R * Math.max(1, (1 + e) / 2) + 1); return this;
  }
  /** loose red cells in a disc */
  red(x: number, y: number, r: number, e = 1, a = 0, full = 0.8) { const n = Math.min(260, Math.round((r * r * e * full) / 15)); for (let i = 0; i < n; i++) { const t = this.R() * TAU, q = Math.sqrt(this.R()) * Math.max(0, r - 2); const u = Math.cos(t) * q * e, v = Math.sin(t) * q; this.dot(x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a), 3.1, 'blood', { o: 0.85 }); } return this; }
  /** a capillary running along points */
  cap(p: [number, number][], r = 2.6, q: { blood?: boolean; m?: Mat; kind?: Kind } = {}) {
    this.line(p, q.m ?? 'basement', 2 * r + 1.8); this.line(p, 'glass', 2 * r * 0.95); if (q.blood !== false) this.line(p, 'blood', 1.5 * r, { o: 0.5 });
    for (let i = 1; i < p.length; i++) { const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1], L = Math.hypot(dx, dy) || 1; for (let t = this.R() * 20; t < L; t += 20 + this.R() * 20) { const s = this.R() < 0.5 ? 1 : -1; this.cell(q.kind ?? ENDO, p[i - 1][0] + (dx * t) / L - (dy / L) * (r + 0.9) * s, p[i - 1][1] + (dy * t) / L + (dx / L) * (r + 0.9) * s, Math.atan2(dy, dx), 0.85); } for (let t = 0; t < L; t += 5) this.block(p[i - 1][0] + (dx * t) / L, p[i - 1][1] + (dy * t) / L, r + 1); }
    return this;
  }
  /** a wandering line of points across the field */
  walk(x: number, y: number, a: number, steps: number, len = 26, turn = 0.5): [number, number][] { const p: [number, number][] = [[x, y]]; for (let i = 0; i < steps; i++) { a += (this.R() - 0.5) * 2 * turn; x += Math.cos(a) * len; y += Math.sin(a) * len; p.push([x, y]); } return p; }
  /** branching fine capillaries like chicken wire: a jittered honeycomb with some sides missing */
  net(step = 62, r = 1.7, keep = 0.72) {
    const P = (c: number, q: number): [number, number] => { const sx = step * 0.866; return [c * sx + (hash(c + 50, q + 50, this.seed) - 0.5) * step * 0.45, q * step * 1.5 + (c + q) % 2 * step * 0.5 + (hash(q + 50, c + 50, this.seed + 1) - 0.5) * step * 0.45]; };
    for (let q = -1; q * step * 1.5 < H + step; q++) for (let c = -1; c * step * 0.866 < W + step; c++) { const a = P(c, q); const to = [P(c + 1, q)]; if ((((c + q) % 2) + 2) % 2 === 1) to.push(P(c, q + 1)); for (const b of to) { if (this.R() > keep) continue; const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (L > step * 2.2) continue; const o = (this.R() - 0.5) * L * 0.4; this.cap([a, [(a[0] + b[0]) / 2 - ((b[1] - a[1]) / L) * o, (a[1] + b[1]) / 2 + ((b[0] - a[0]) / L) * o], b], r, { m: 'wall' }); } } return this;
  }
  /** a glomerulus-like tuft: many small lumens, plump cells in layers */
  tuft(x: number, y: number, R = 34) { this.dot(x, y, R + 3, 'collagen', { irr: 0.2, o: 0.55 }); this.dot(x, y, R, 'endo', { irr: 0.2, o: 0.5 }); this.dot(x, y, R + 2, 'basement', { irr: 0.2, ring: true }); const n = Math.max(3, Math.round(R / 6)); for (let i = 0; i < n; i++) { const t = (i / n) * TAU + this.R() * 0.5, q = i === 0 ? 0 : R * (0.55 + this.R() * 0.15); this.vessel(x + Math.cos(t) * q, y + Math.sin(t) * q, 3.4 + this.R() * 4, { wall: 0.8, plump: 1, kind: PLUMP }); } for (let i = 0; i < R * 3; i++) { const t = this.R() * TAU, q = Math.sqrt(this.R()) * R * 0.93; if (this.free(x + Math.cos(t) * q, y + Math.sin(t) * q, 2.1)) this.cell(PLUMP, x + Math.cos(t) * q, y + Math.sin(t) * q); } this.block(x, y, R + 3); return this; }
  /** rosettes by type: homer (neuropil core), flexner (small lumen), true (ependymal lumen with cilia), pseudo (around a vessel), multi (layers round a slit), neurocytic, pineal */
  rosette(x: number, y: number, type: 'homer' | 'flexner' | 'true' | 'pseudo' | 'multi' | 'neurocytic' | 'pineal', k: Kind, R = { homer: 11, flexner: 5, true: 12, pseudo: 30, multi: 9, neurocytic: 22, pineal: 26 }[type]) {
    const core = type === 'homer' || type === 'neurocytic' || type === 'pineal'; const spin = (n: number, q0: number, q1: number, m: Mat, w: number, o: number) => { for (let i = 0; i < n; i++) { const t = this.R() * TAU; this.line([[x + Math.cos(t) * q0, y + Math.sin(t) * q0], [x + Math.cos(t + 0.1) * ((q0 + q1) / 2), y + Math.sin(t + 0.1) * ((q0 + q1) / 2)], [x + Math.cos(t) * q1, y + Math.sin(t) * q1]], m, w, { o }); } };
    if (core) { this.dot(x, y, R + 2, 'neuropil', { irr: 0.25 }); for (let i = 0; i < R * 2.4; i++) { const t = this.R() * TAU, q = this.R() * R; const u = x + Math.cos(t) * q, v = y + Math.sin(t) * q; this.line([[u, v], [u + this.R() * 7 - 3.5, v + this.R() * 7 - 3.5]], 'fiber', 0.5, { o: 0.45 }); } }
    if (type === 'pseudo') { this.vessel(x, y, R * 0.2 + 1, { wall: 1.6 }); this.dot(x, y, R + 2, 'fiber', { irr: 0.15, o: 0.3, z: -1 }); spin(R * 2.6, R * 0.2 + 3, R + 2, 'fiber', 0.9, 0.7); }
    if (type === 'flexner' || type === 'true' || type === 'multi') { const e = type === 'multi' ? 2 : 1.15; this.dot(x, y, R + 8, 'cyto', { irr: 0.1, e: type === 'multi' ? 1.3 : 1.05, o: 0.6 }); this.dot(x, y, R, 'glass', { irr: 0.1, e }); this.dot(x, y, R, type === 'true' ? 'cilia' : 'endo', { irr: 0.1, e, ring: true }); if (type === 'true') spin(26, R * 0.72, R, 'cilia', 0.4, 0.8); if (type === 'flexner') spin(9, 1, R, 'cyto', 0.6, 0.7); }
    const layers = type === 'multi' ? 5 : type === 'homer' || type === 'pineal' ? 2 : 1; const e = type === 'multi' ? 1.5 : 1;
    for (let j = 0; j < layers; j++) { const q = R + k.r * (type === 'flexner' ? 1.8 : type === 'true' ? 2 : 1.25) + j * k.r * 1.9; const n = Math.round((TAU * q * (1 + e) * 0.5) / (k.r * 1.95)); for (let i = 0; i < n; i++) { const t = ((i + (j % 2) * 0.5) / n) * TAU; const u = x + Math.cos(t) * q * e, v = y + Math.sin(t) * q; if (type !== 'pseudo' || this.free(u, v, k.r)) this.cell(type === 'true' || type === 'flexner' || type === 'multi' ? { ...k, e: Math.max(1.5, k.e ?? 1) } : { ...k, e: Math.max(1.25, k.e ?? 1) }, u, v, t); } }
    this.block(x, y, R + 3 + (layers - 1) * k.r * 2); return this;
  }
  /** concentric whorl, with a laminated calcified center if asked */
  whorl(x: number, y: number, R: number, k: Kind, psam = 0) { if (psam) this.psammoma(x, y, psam); for (let q = Math.max(psam + k.r * 1.3, k.r * 1.2); q < R; q += k.r * 1.9) { this.dot(x, y, q, 'collagen', { ring: true, irr: 0.08, o: 0.35 }); const n = Math.max(3, Math.round((TAU * q) / (k.r * 3.6))); const o = this.R() * TAU; for (let i = 0; i < n; i++) { const t = o + (i / n) * TAU; if (this.free(x + Math.cos(t) * q, y + Math.sin(t) * q, k.r * 0.8)) this.cell({ ...k, e: Math.max(1.5, k.e ?? 1) }, x + Math.cos(t) * q, y + Math.sin(t) * q, t + Math.PI / 2); } } this.block(x, y, R); return this; }
  psammoma(x: number, y: number, r: number) { this.dot(x, y, r, 'calcium', { irr: 0.06, o: 0.75 }); for (let q = r * 0.82; q > 1; q *= 0.72) this.dot(x, y, q, 'calcium', { irr: 0.06, ring: true }); this.block(x, y, r + 1); return this; }
  /** necrosis along a winding path, tumor nuclei crowding round it like a fence */
  palisade(p: [number, number][], half: number, k: Kind, depth = 26) { this.line(p, 'necrosis', half * 2 + 8, { o: 0.55 }); this.line(p, 'necrosis', half * 2); const near = (x: number, y: number) => { let b = 1e9, a = 0; for (let i = 1; i < p.length; i++) { const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1]; const t = Math.min(1, Math.max(0, ((x - p[i - 1][0]) * dx + (y - p[i - 1][1]) * dy) / (dx * dx + dy * dy))); const u = x - p[i - 1][0] - dx * t, v = y - p[i - 1][1] - dy * t; const q = Math.hypot(u, v); if (q < b) { b = q; a = Math.atan2(v, u); } } return [b, a]; };
    for (let i = 0; i < p.length * 26; i++) { const g = Math.floor(this.R() * (p.length - 1)), t = this.R(); const u = p[g][0] + (p[g + 1][0] - p[g][0]) * t + (this.R() - 0.5) * half * 1.6, v = p[g][1] + (p[g + 1][1] - p[g][1]) * t + (this.R() - 0.5) * half * 1.6; if (i % 3) this.dot(u, v, 2 + this.R() * 3, i % 2 ? 'fibrin' : 'pale', { o: 0.13, irr: 0.4 }); else this.dot(u, v, 0.6 + this.R() * 0.9, 'viral', { o: 0.5 }); }
    const xs = p.map((v) => v[0]), ys = p.map((v) => v[1]), m = half + depth; const box: [number, number, number, number] = [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) - Math.min(...xs) + 2 * m, Math.max(...ys) - Math.min(...ys) + 2 * m];
    this.cells(k, 260, { box, gap: 0.82, in: (x, y) => { const q = near(x, y)[0]; return q < half ? 0 : q < m ? 1 - (q - half) / (depth * 1.6) : 0; }, a: (x, y) => near(x, y)[1] }); for (let i = 1; i < p.length; i++) { const L = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); for (let t = 0; t < L; t += half * 0.8) this.block(p[i - 1][0] + ((p[i][0] - p[i - 1][0]) * t) / L, p[i - 1][1] + ((p[i][1] - p[i - 1][1]) * t) / L, half); } return this; }
  /** two rows of nuclei facing each other over a pink band */
  verocay(x: number, y: number, a: number, len: number, k: Kind, gap = 11) { const c = Math.cos(a), s = Math.sin(a); const at = (u: number, v: number): [number, number] => [x + u * c - v * s, y + u * s + v * c]; this.line([at(-len / 2, 0), at(0, 1), at(len / 2, 0)], 'schwann', gap * 2); for (let u = -len / 2; u < len / 2; u += 1.5) this.line([at(u, -gap), at(u + this.R() * 2 - 1, gap)], 'fiber', 0.5, { o: 0.4 }); for (const side of [-1, 1]) for (let j = 0; j < 2; j++) for (let u = -len / 2; u < len / 2; u += k.r * 2.1) { const p = at(u + this.R() * 1.5, side * (gap + k.r * (1.2 + j * 2.6) + this.R() * 2)); this.cell(k, p[0], p[1], a + Math.PI / 2 + (this.R() - 0.5) * 0.25); } for (let u = -len / 2; u <= len / 2; u += gap) { const p = at(u, 0); this.block(p[0], p[1], gap); } return this; }
  /** an empty or mucin-filled microcyst */
  cyst(x: number, y: number, r: number, m: Mat = 'clear', e = 1.2) { this.dot(x, y, r, m, { irr: 0.25, e, a: this.R() * 3 }); this.block(x, y, r * (1 + e) * 0.5); return this; }
  /** a Rosenthal fiber: thick, bright, corkscrew */
  rosenthal(x: number, y: number, len = 26, a = this.R() * 3) { const p = this.walk(x - Math.cos(a) * len * 0.5, y - Math.sin(a) * len * 0.5, a, 4, len / 4, 0.55); this.line(p, 'rosenthal', 2.6 + this.R() * 2.2, { z: 2 }); return this; }
  /** a cluster of bright droplets */
  egb(x: number, y: number, r = 7) { for (let i = 0; i < 9; i++) { const t = this.R() * TAU, q = Math.sqrt(this.R()) * r; this.dot(x + Math.cos(t) * q, y + Math.sin(t) * q, 1 + this.R() * 1.7, 'egb', { z: 2 }); } this.block(x, y, r); return this; }
  /** a neuritic (cored) or diffuse amyloid plaque */
  plaque(x: number, y: number, r = 24, cored = true) { this.dot(x, y, r, 'plaque', { irr: 0.25 }); if (cored) { this.dot(x, y, r * 0.3, 'core', { irr: 0.15 }); for (let i = 0; i < r * 0.9; i++) { const t = this.R() * TAU, q = r * (0.45 + this.R() * 0.6); const u = x + Math.cos(t) * q, v = y + Math.sin(t) * q; this.line([[u, v], [u + this.R() * 8 - 4, v + this.R() * 8 - 4], [u + this.R() * 12 - 6, v + this.R() * 12 - 6]], 'neurite', 1.4 + this.R()); } } return this; }
  /** perivascular cuff */
  cuff(x: number, y: number, r0: number, r1: number, k: Kind | Kind[], n: number) { const ks = Array.isArray(k) ? k : [k]; for (let i = 0; i < n; i++) for (let t = 0; t < 8; t++) { const a = this.R() * TAU, q = r0 + (r1 - r0) * Math.pow(this.R(), 1.3); const u = x + Math.cos(a) * q, v = y + Math.sin(a) * q; const c = ks[Math.floor(this.R() * ks.length)]; if (this.free(u, v, c.r * 0.95)) { this.cell(c, u, v); break; } } return this; }
}
export const ENDO: Kind = { name: 'endothelial cell', r: 2, e: 3, tone: 0.72, chrom: 'smudge', marks: { cd34: ['cyto', 1], sma: 0, ki67: 0.01 }, body: 1.5, be: 2.4, cyto: 'endo', text: 'Lines every vessel. Its nucleus is a built-in control for "lost" stains.' };
export const PLUMP: Kind = { name: 'plump vessel cell', r: 2.9, e: 1.5, tone: 0.6, marks: { cd34: ['cyto', 0.55], sma: ['cyto', 0.6], ki67: 0.25 }, body: 1.5, cyto: 'endo', text: 'Endothelial and mural cells that pile up in layers.' };
export const SMOOTH: Kind = { name: 'smooth muscle cell', r: 2, e: 3.4, tone: 0.6, chrom: 'smudge', marks: { sma: ['cyto', 1] }, body: 1.3, be: 3, cyto: 'wall' };

/** All paths for one view. */
export function paint(fd: Field, s: Stain, v: View, px = 360): Path[] {
  const vh = (v.w * H) / W; const per = px / v.w; const lod = v.w > 440 ? 0 : v.w > 190 ? 1 : 2; const out: Path[] = []; const ihc = s.group === 'ihc';
  const sees = (x: number, y: number, r: number) => x + r > v.x && x - r < v.x + v.w && y + r > v.y && y - r < v.y + vh;
  const bag = new Map<string, { p: Path; d: string[] }>(); const order: string[] = [];
  const put = (z: string, d: string, p: Omit<Path, 'd'>) => { if (!d) return; const k = `${z}|${p.fill}|${p.stroke}|${p.w === undefined ? '' : p.w.toFixed(1)}|${p.o === undefined ? '' : p.o.toFixed(2)}`; let b = bag.get(k); if (!b) { b = { p: { ...p, d: '' }, d: [] }; bag.set(k, b); order.push(k); } b.d.push(d); };
  const flush = () => { for (const k of order) { const b = bag.get(k)!; out.push({ ...b.p, d: b.d.join('') }); } bag.clear(); order.length = 0; };
  const bg = dye(s, fd.bg); out.push({ d: `M${f1(v.x - 1)} ${f1(v.y - 1)}h${f1(v.w + 2)}v${f1(vh + 2)}h${f1(-v.w - 2)}Z`, fill: bg.c });
  // threads of the background, drawn on a grid tied to the glass so that they stay put while panning
  const step = lod === 0 ? 24 : lod === 1 ? 13 : 7;
  for (const t of fd.tex) { const c = dye(s, t.m); const dark = blend(c.c, s.id === 'polar' ? '#000000' : s.nuc[1], ihc && !(t.m in s.mats && s.mats[t.m] === DAB) ? 0.05 : 0.13); const same = t.m === fd.bg;
    for (let gx = Math.floor(v.x / step) - 1; gx <= (v.x + v.w) / step + 1; gx++) for (let gy = Math.floor(v.y / step) - 1; gy <= (v.y + vh) / step + 1; gy++) for (let i = 0; i < Math.ceil(t.n); i++) { const h = hash(gx + 900, gy + 900, i + fd.seed * 7 + step); if (h > t.n - i) continue; const h2 = hash(h, 1, i), h3 = hash(h, 2, i); const x = (gx + h2) * step, y = (gy + h3) * step; if (t.in && !t.in(x, y)) continue; const a = (t.dir ? t.dir(x, y) : h * 40) + (h3 - 0.5) * (t.dir ? 0.4 : 0); const L = Math.max(t.len * (0.5 + h2), step * 0.8); const b = (h2 - 0.5) * t.bend * L; const ca = Math.cos(a), sa = Math.sin(a);
      put('t', `M${f1(x - ca * L / 2)} ${f1(y - sa * L / 2)}Q${f1(x - sa * b)} ${f1(y + ca * b)} ${f1(x + ca * L / 2)} ${f1(y + sa * L / 2)}`, { stroke: same ? (h3 < 0.5 ? dark : blend(c.c, s.bg, 0.55)) : c.c, w: Math.max(t.w, 0.35 / per), o: t.o * (c.o ?? 1), cap: true }); } }
  flush();
  const items = (lo: number, hi: number) => { for (const it of fd.items) { if (it.z < lo || it.z >= hi || !sees(it.x, it.y, it.r + 2) || (it.min !== undefined && lod < it.min)) continue; if (it.t !== 'line' && it.r * per < 0.35) continue; const c = dye(s, it.m); const o = it.o * (c.o ?? 1); if (o <= 0.01) continue;
      if (it.t === 'line') put('i' + it.z + it.m, it.d, { stroke: c.c, w: Math.max(it.w, 0.4 / per), o, cap: true }); else if (it.ring) put('r' + it.z + it.m, it.d, { stroke: c.c, w: Math.max(it.r > 15 ? 0.9 : 0.6, 0.6 / per), o }); else { put('i' + it.z + it.m, it.d, { fill: c.c, o }); } if (!it.ring && it.t !== 'line' && (it.m === 'blood')) continue; flush(); } flush(); };
  items(-9, 1);
  // cells
  const body: [string, Omit<Path, 'd'>][] = [], nuc: [string, string, Omit<Path, 'd'>][] = [];
  for (const c of fd.cells) { const k = c.k; const r = k.r * c.s; const reach = r * Math.max(k.body ?? 1, 1) * (k.be ?? 1) + (k.proc ? r * (k.reach ?? 4) : 0); if (!sees(c.x, c.y, reach)) continue;
    const mk = k.marks?.[s.id]; const at = ihc ? (Array.isArray(mk) ? mk[0] : s.at) : undefined; const share = ihc ? (Array.isArray(mk) ? mk[1] : mk ?? s.base ?? 0) : 0; const pos = ihc && hash(c.h, 5, s.id.length * 31 + s.id.charCodeAt(0) + s.id.charCodeAt(1) * 3) < share; const str = ihc ? (Array.isArray(mk) ? mk[2] ?? 1 : 1) * (0.72 + 0.28 * hash(c.h, 9)) : 0; const brown = blend('#cba57a', DAB, str);
    const ca = Math.cos(c.a), sa = Math.sin(c.a); const B = r * (k.body ?? 1); const e = k.e ?? 1; const rx = r * Math.sqrt(e), ry = r / Math.sqrt(e); const ec = (k.ecc ?? 0) * (B - r) * 0.9; const nx = c.x + ca * ec, ny = c.y + sa * ec;
    const cy = k.cyto ?? 'cyto'; const cd = dye(s, cy); const cc = pos && (at === 'cyto') ? brown : explicitOff(ihc, mk, at, s, cy) ? '#dfe6f0' : cd.c; const co = pos && at === 'cyto' ? 0.92 : (cd.o ?? 1);
    if (k.proc && (lod > 0 || B > 5 || (pos && at === 'cyto'))) { const pm = dye(s, k.procMat ?? cy); const pc = pos && at === 'cyto' ? brown : pm.c; for (let i = 0; i < k.proc; i++) { const t = c.a + (i / k.proc) * TAU + (hash(c.h, i, 7) - 0.5) * 0.9; const L = r * (k.reach ?? 4) * (0.6 + 0.6 * hash(c.h, i, 8)); const b = (hash(c.h, i, 9) - 0.5) * L * 0.6; const x1 = c.x + Math.cos(t) * L, y1 = c.y + Math.sin(t) * L; const d = `M${f1(c.x + Math.cos(t) * B * 0.5)} ${f1(c.y + Math.sin(t) * B * 0.5)}Q${f1(c.x + Math.cos(t) * L * 0.5 - Math.sin(t) * b)} ${f1(c.y + Math.sin(t) * L * 0.5 + Math.cos(t) * b)} ${f1(x1)} ${f1(y1)}`; body.push([d, { stroke: pc, w: Math.max(k.procW ?? 0.8, 0.4 / per), o: pos && at === 'cyto' ? 0.85 : (pm.o ?? 1) * 0.85, cap: true }]); } }
    if (B > r * 1.08 && (B * per > 1.6)) { const be = k.be ?? 1; const irr = lod === 2 ? (k.shape === 'poly' ? 0.28 : 0.14) : 0.1; let d: string;
      if (k.shape === 'pyr' || k.shape === 'flask') { const L = B * (k.shape === 'pyr' ? 2.6 : 2.3); const P = (u: number, w: number) => `${f1(c.x + u * ca - w * sa)} ${f1(c.y + u * sa + w * ca)}`; d = k.shape === 'pyr' ? `M${P(-B * 0.95, -B * 0.5)}Q${P(-B * 1.1, 0)} ${P(-B * 0.95, B * 0.5)}Q${P(-B * 0.55, B * 1.02)} ${P(B * 0.25, B * 0.66)}Q${P(B * 1.1, B * 0.2)} ${P(L, B * 0.07)}L${P(L, -B * 0.07)}Q${P(B * 1.1, -B * 0.2)} ${P(B * 0.25, -B * 0.66)}Q${P(-B * 0.55, -B * 1.02)} ${P(-B * 0.95, -B * 0.5)}Z` : `M${P(-B, 0)}Q${P(-B * 0.9, B)} ${P(0, B * 0.95)}Q${P(B * 0.9, B * 0.7)} ${P(L, B * 0.16)}L${P(L, -B * 0.16)}Q${P(B * 0.9, -B * 0.7)} ${P(0, -B * 0.95)}Q${P(-B * 0.9, -B)} ${P(-B, 0)}Z`; }
      else if (k.shape === 'spindle') { const L = B * Math.max(1.6, be); const P = (u: number, w: number) => `${f1(c.x + u * ca - w * sa)} ${f1(c.y + u * sa + w * ca)}`; d = `M${P(-L, 0)}Q${P(0, B * 0.75)} ${P(L, 0)}Q${P(0, -B * 0.75)} ${P(-L, 0)}Z`; }
      else d = lod === 0 ? oval(c.x, c.y, B * Math.sqrt(be), B / Math.sqrt(be), c.a) : outline(c.x, c.y, B * Math.sqrt(be), B / Math.sqrt(be), c.a, irr, c.h, k.shape === 'poly' ? 6 : 9);
      body.push([d, { fill: cc, o: co }]); const mem = pos && at === 'mem'; if (mem) body.push([d, { stroke: brown, w: Math.max(0.9, 0.9 / per) }]); else if ((k.edge || k.shape === 'poly') && lod > 0) body.push([d, { stroke: blend(cd.c, ihc ? '#8a97b0' : s.nuc[1], 0.28), w: Math.max(0.5, 0.35 / per), o: 0.8 }]);
      if (lod > 0 && cy === 'foam') for (let i = 0; i < 9; i++) { const t = hash(c.h, i, 21) * TAU, q = Math.sqrt(hash(c.h, i, 22)) * B * 0.8; body.push([oval(c.x + Math.cos(t) * q, c.y + Math.sin(t) * q, B * 0.13, B * 0.13, 0), { fill: s.bg, o: 0.75 }]); }
      if (lod > 0 && cy === 'nissl' && !pos && !ihc) for (let i = 0; i < 12; i++) { const t = hash(c.h, i, 21) * TAU, q = (0.45 + 0.45 * hash(c.h, i, 22)) * B * 0.85; body.push([oval(c.x + Math.cos(t) * q, c.y + Math.sin(t) * q, B * 0.13, B * 0.08, t), { fill: blend(cd.c, s.nuc[1], 0.3), o: 0.55 }]); }
    } else if (pos && (at === 'mem' || at === 'cyto')) body.push([oval(c.x, c.y, rx * 1.35, ry * 1.35, c.a), at === 'mem' ? { stroke: brown, w: Math.max(0.9, 0.9 / per) } : { fill: brown, o: 0.9 }]);
    if (pos && at === 'gran' && lod > 0) for (let i = 0; i < 9; i++) { const t = hash(c.h, i, 31) * TAU, q = (r + (Math.max(B, r * 1.5) - r) * hash(c.h, i, 32)); body.push([oval(c.x + Math.cos(t) * q, c.y + Math.sin(t) * q, 0.8, 0.8, 0), { fill: brown }]); } else if (pos && at === 'gran') body.push([oval(c.x, c.y, r * 1.4, r * 1.4, 0), { fill: brown, o: 0.7 }]);
    if (pos && at === 'dot' && lod > 0) body.push([oval(c.x + ca * r * 1.4, c.y + sa * r * 1.4, r * 0.3, r * 0.3, 0), { fill: brown }]);
    // the nucleus
    const np = pos && at === 'nuc'; const tone = Math.min(1, Math.max(0, (k.tone ?? 0.5) + (hash(c.h, 4) - 0.5) * 0.28)); const bin = Math.round(tone * 5) / 5; const col = np ? blend('#b98f63', '#4e2708', Math.round(str * 4) / 4) : blend(s.nuc[0], s.nuc[1], bin * 0.9);
    if (c.state === 3) { nuc.push(['a', oval(c.x, c.y, r * 1.25, r * 1.25, 0), { fill: dye(s, 'red').c, o: ihc ? 0.3 : 0.75 }]); for (let i = 0; i < 3; i++) nuc.push(['b', oval(c.x + (hash(c.h, i, 1) - 0.5) * r, c.y + (hash(c.h, i, 2) - 0.5) * r, r * (0.45 - i * 0.1), r * (0.45 - i * 0.1), 0), { fill: s.nuc[1] }]); continue; }
    if (c.state) { const gap = c.state === 2 ? [-r * 0.75, r * 0.75] : [0]; nuc.push(['a', oval(c.x, c.y, r * 1.6, r * 1.35, c.a), { fill: dye(s, 'pale').c, o: 0.85 }]); const ink = np ? '#4e2708' : s.nuc[1]; for (const g of gap) { const mx = c.x + ca * g, my = c.y + sa * g; let d = ''; for (let i = 0; i < 9; i++) { const u = (i / 8 - 0.5) * 2 * r * 1.02; const w = r * (0.2 + 0.22 * hash(c.h, i, 3)); d += `M${f1(mx - sa * u - ca * w)} ${f1(my + ca * u - sa * w)}L${f1(mx - sa * u + ca * w)} ${f1(my + ca * u + sa * w)}`; } nuc.push(['m', d, { stroke: ink, w: Math.max(r * 0.34, 0.5 / per), cap: true }]); } continue; }
    const m = k.nuclei ?? 1; for (let j = 0; j < m; j++) { const t = (j / m) * TAU + c.a, q = m > 1 ? (B - r) * 0.7 : 0; const x = nx + Math.cos(t) * q, y = ny + Math.sin(t) * q; const a = m > 1 ? t : c.a; const open = k.chrom === 'open' && !np; const fillc = open ? blend(s.nuc[0], s.bg, 0.45) : col;
      if (lod === 0) { const L = (rx - ry) * 0.9; nuc.push(['n', `M${f1(x - Math.cos(a) * L)} ${f1(y - Math.sin(a) * L)}l${f1(Math.cos(a) * 2 * L + 0.01)} ${f1(Math.sin(a) * 2 * L)}`, { stroke: open ? blend(s.nuc[0], s.nuc[1], 0.15) : col, w: Math.round(ry * 2 * 2.5) / 2.5, cap: true }]); continue; }
      const d = k.wave ? wavy(x, y, rx, ry, a, k.wave * (0.5 + hash(c.h, 6))) : lod === 1 && !(k.irr && k.irr > 0.3) ? oval(x, y, rx, ry, a) : outline(x, y, rx, ry, a, k.irr ?? 0.08, c.h + j * 0.013, k.irr && k.irr > 0.4 ? 8 : 9); nuc.push(['n', d, { fill: fillc }]); nuc.push(['o', d, { stroke: blend(col, np ? '#2a1405' : s.nuc[1], 0.45), w: Math.max(open ? 0.7 : 0.45, 0.35 / per), o: 0.9 }]);
      if (k.groove) nuc.push(['p', `M${f1(x - Math.cos(a) * rx * 0.8)} ${f1(y - Math.sin(a) * rx * 0.8)}Q${f1(x - Math.sin(a) * ry * 0.3)} ${f1(y + Math.cos(a) * ry * 0.3)} ${f1(x + Math.cos(a) * rx * 0.8)} ${f1(y + Math.sin(a) * rx * 0.8)}`, { stroke: blend(col, s.nuc[1], 0.6), w: 0.5, cap: true }]);
      if (lod === 2 && k.chrom !== 'smudge') { const nn = k.chrom === 'salt' ? 9 : k.chrom === 'clump' ? 6 : 5; const sz = k.chrom === 'clump' ? 0.17 : k.chrom === 'salt' ? 0.11 : 0.09; for (let i = 0; i < nn; i++) { const q2 = Math.sqrt(hash(c.h, i, 12)) * 0.78, t2 = hash(c.h, i, 13) * TAU; const u = Math.cos(t2) * q2 * rx, w = Math.sin(t2) * q2 * ry; nuc.push(['p', oval(x + u * Math.cos(a) - w * Math.sin(a), y + u * Math.sin(a) + w * Math.cos(a), r * sz, r * sz, 0), { fill: blend(col, np ? '#2a1405' : s.nuc[1], 0.55), o: 0.75 }]); } }
      if (k.nucleolus && (lod === 2 || r > 5)) nuc.push(['q', oval(x + (hash(c.h, 1, 14) - 0.5) * r * 0.3, y + (hash(c.h, 2, 14) - 0.5) * r * 0.3, r * (0.12 + 0.22 * k.nucleolus), r * (0.12 + 0.22 * k.nucleolus), 0), { fill: np ? '#2a1405' : s.id === 'he' ? '#7a2470' : s.nuc[1] }]); }
    for (const [i, q] of (k.incl ?? []).entries()) { if (q.share !== undefined && hash(c.h, i, 41) > q.share) continue; const ic = dye(s, q.mat); const R = q.r * r; if (R * per < 0.5 || (ic.o ?? 1) < 0.05) continue; const away = q.at === 'nuc' ? 0 : (r * 0.75 + (B - r) * 0.5); const t = c.a + Math.PI + (hash(c.h, i, 42) - 0.5) * 1.5; const x = (q.at === 'nuc' ? nx : c.x) + Math.cos(t) * away, y = (q.at === 'nuc' ? ny : c.y) + Math.sin(t) * away; const z = 'x' + i;
      if (q.shape === 'flame') { const L = B * 1.5; const P = (u: number, w: number) => `${f1(c.x + u * ca - w * sa)} ${f1(c.y + u * sa + w * ca)}`; for (let j = -2; j <= 2; j++) nuc.push([z, `M${P(-B * 0.7, j * B * 0.24)}Q${P(B * 0.2, j * B * 0.34)} ${P(L, j * B * 0.05)}`, { stroke: ic.c, w: Math.max(B * 0.13, 0.5 / per), o: ic.o, cap: true }]); }
      else if (q.shape === 'halo') { nuc.push([z + 'a', oval(x, y, R * 1.45, R * 1.45, 0), { fill: s.bg, o: 0.9 }]); nuc.push([z + 'b', oval(x, y, R, R, 0), { fill: ic.c, o: ic.o }]); if (lod === 2) nuc.push([z + 'c', oval(x, y, R * 0.5, R * 0.5, 0), { fill: blend(ic.c, '#5a1030', 0.25), o: ic.o }]); }
      else if (q.shape === 'skein' || q.shape === 'dots') for (let j = 0; j < (q.n ?? 8); j++) { const t2 = hash(c.h, j, 51) * TAU, q2 = q.at === 'nuc' ? r * 0.7 * hash(c.h, j, 52) : r + (B - r) * hash(c.h, j, 52); const u = c.x + Math.cos(t2) * q2, w = c.y + Math.sin(t2) * q2; nuc.push([z, q.shape === 'dots' ? oval(u, w, R, R, 0) : `M${f1(u)} ${f1(w)}q${f1(R * 3)} ${f1(R * 2 * (hash(c.h, j, 53) - 0.5) * 3)} ${f1(R * 5 * (hash(c.h, j, 54) - 0.3))} ${f1(R * 4 * (hash(c.h, j, 55) - 0.5))}`, q.shape === 'dots' ? { fill: ic.c, o: ic.o } : { stroke: ic.c, w: Math.max(R, 0.5 / per), o: ic.o, cap: true }]); }
      else for (let j = 0; j < (q.n ?? 1); j++) nuc.push([z, oval(x + (j ? (hash(c.h, j, 61) - 0.5) * B : 0), y + (j ? (hash(c.h, j, 62) - 0.5) * B : 0), R, R, 0), { fill: ic.c, o: ic.o }]); }
  }
  for (const [d, p] of body) put(p.stroke ? 'bs' : 'bf', d, p);
  // large bodies over small ones would hide nuclei, so bodies always go first
  const fills = order.filter((k) => k.startsWith('bf')), strokes = order.filter((k) => k.startsWith('bs')); order.length = 0; order.push(...strokes, ...fills); if (lod > 0) { const edges = strokes.filter((k) => !bag.get(k)!.p.cap); order.length = 0; order.push(...strokes.filter((k) => bag.get(k)!.p.cap), ...fills, ...edges); } flush();
  for (const z of ['a', 'n', 'o', 'p', 'q', 'b', 'm']) { for (const [k, d, p] of nuc) if (k === z) put(z, d, p); flush(); } for (const [k, d, p] of nuc) if (k[0] === 'x') put(k, d, p); flush();
  items(1, 9); return out;
}
/** A kind that says "0" for an antibody stays unstained even when its cell body material would stain. */
const explicitOff = (ihc: boolean, mk: Mark | undefined, at: string | undefined, s: Stain, m: Mat) => ihc && mk !== undefined && at === 'cyto' && s.mats[m] === DAB;
/** Share of nuclei that stain in a field, by kind name: for counting games. */
export const count = (fd: Field, st: Stain, names?: string[]) => { let n = 0, p = 0; for (const c of fd.cells) { if (names && !names.includes(c.k.name)) continue; n++; const mk = c.k.marks?.[st.id]; const share = Array.isArray(mk) ? mk[1] : mk ?? st.base ?? 0; if (hash(c.h, 5, st.id.length * 31 + st.id.charCodeAt(0) + st.id.charCodeAt(1) * 3) < share) p++; } return { n, p, share: n ? p / n : 0 }; };
