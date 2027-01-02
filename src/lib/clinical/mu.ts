// Muscle biopsy: a generated cross-section of muscle, fiber measurements, the DMD frame rule, motor units, and the exercise test. Pure functions, no React.
import type { SelfTest } from './types';
import { rng } from '@/lib/skin';

/* ───────────── geometry ───────────── */
export type Pt = [number, number];
const TAU = Math.PI * 2;
/** keep the part of a convex polygon where x*nx + y*ny <= c */
export function clip(p: Pt[], nx: number, ny: number, c: number): Pt[] {
  const out: Pt[] = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; const u = a[0] * nx + a[1] * ny - c, v = b[0] * nx + b[1] * ny - c; if (u <= 0) out.push(a); if ((u < 0 && v > 0) || (u > 0 && v < 0)) { const t = u / (u - v); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return out;
}
export const area = (p: Pt[]) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
const middle = (p: Pt[]): Pt => { let s = 0, x = 0, y = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; const k = a[0] * b[1] - b[0] * a[1]; s += k; x += (a[0] + b[0]) * k; y += (a[1] + b[1]) * k; } return Math.abs(s) < 1e-6 ? (p[0] ?? [0, 0]) : [x / (3 * s), y / (3 * s)]; };
/** move every side of a convex polygon inward by q */
export function inset(p: Pt[], q: number): Pt[] { const m = middle(p); let out = p; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-6) continue; let nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L; if ((m[0] - a[0]) * nx + (m[1] - a[1]) * ny > 0) { nx = -nx; ny = -ny; } out = clip(out, nx, ny, a[0] * nx + a[1] * ny - q); if (out.length < 3) return []; } return out; }
/** the lesser diameter: the smallest distance between two parallel lines that hold the fiber. A fiber cut at a slant gets longer, but not wider. */
export function lesser(p: Pt[]): number { let best = 1e9; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-6) continue; let far = 0; for (const q of p) far = Math.max(far, Math.abs((q[0] - a[0]) * (b[1] - a[1]) - (q[1] - a[1]) * (b[0] - a[0])) / L); best = Math.min(best, far); } return best > 1e8 ? 0 : best; }
const within = (p: Pt[], x: number, y: number) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; const k = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]); if (k > 0) { if (s < 0) return false; s = 1; } else if (k < 0) { if (s > 0) return false; s = -1; } } return p.length > 2; };
/** packed cells: each site gets the share of the frame that its wanted area asks for (power diagram, relaxed a few rounds) */
function pack(sites: Pt[], want: number[], frame: Pt[], rounds: number): { polys: Pt[][]; near: number[][] } {
  const n = sites.length; const S = sites.map((p) => [...p] as Pt); const w = want.map((a) => a / Math.PI); let polys: Pt[][] = []; let near: number[][] = [];
  const sum = want.reduce((a, b) => a + b, 0) || 1; const k = area(frame) / sum;
  for (let r = 0; r <= rounds; r++) {
    polys = []; near = [];
    for (let i = 0; i < n; i++) {
      const c = S.map((s, j) => [j, Math.hypot(s[0] - S[i][0], s[1] - S[i][1])]).filter((v) => v[0] !== i && v[1] < 190).sort((a, b) => a[1] - b[1]).slice(0, 22); let p = frame; const nb: number[] = [];
      for (const [j, d] of c) { if (d < 1e-3) continue; const nx = (S[j][0] - S[i][0]) / d, ny = (S[j][1] - S[i][1]) / d; const t = (d * d + w[i] - w[j]) / (2 * d); const was = p; p = clip(p, nx, ny, S[i][0] * nx + S[i][1] * ny + t); if (p.length !== was.length || p.some((q, m) => q !== was[m])) nb.push(j); if (p.length < 3) break; }
      polys.push(p.length < 3 ? [] : p); near.push(nb);
    }
    if (r === rounds) break;
    for (let i = 0; i < n; i++) { const p = polys[i]; if (p.length < 3) { w[i] += (want[i] * k) / Math.PI / 2; continue; } const m = middle(p); S[i] = [S[i][0] * 0.3 + m[0] * 0.7, S[i][1] * 0.3 + m[1] * 0.7]; w[i] += ((want[i] * k - area(p)) / Math.PI) * 0.55; }
  }
  return { polys, near };
}

/* ───────────── what a fiber can show ───────────── */
export type FType = '1' | '2A' | '2X';
export interface State {
  /** 1 pale dead fiber, 2 dead fiber full of macrophages */ nec?: 1 | 2; regen?: boolean; opaque?: boolean; split?: boolean; ang?: boolean; round?: number;
  /** nuclei inside the fiber: 1 central, 2 scattered inside */ cen?: 1 | 2; necklace?: boolean; clump?: boolean;
  vac?: 'rim' | 'glyco' | 'pompe' | 'lipid'; core?: 'core' | 'mini' | 'target'; rods?: boolean; radial?: boolean; lob?: boolean; ring?: boolean; moth?: boolean; rag?: boolean; cox0?: boolean; punch?: boolean; myo0?: boolean;
  inv?: boolean; fat?: boolean; ice?: boolean; mhc: number; mhc2: number; mac: number; mxa: number; p62?: 'fine' | 'coarse'; dys: number;
}
export interface Fiber { id: number; x: number; y: number; poly: Pt[]; fas: number; type: FType; d: number; /** distance to the edge of its bundle */ edge: number; near: number[]; st: State; cut: boolean }
export interface Spot { x: number; y: number; r: number; kind: 'lymph' | 'macro' | 'eos' }
export interface Vessel { x: number; y: number; r: number; wall: number; vein?: boolean }
export interface Muscle { w: number; h: number; fibers: Fiber[]; fas: Pt[][]; vessels: Vessel[]; caps: { x: number; y: number; mac: boolean }[]; cells: Spot[]; rec: Recipe; key: string }
export interface Recipe {
  /** width of the picture in micrometers */ span?: number; /** mean lesser diameter of type 1, 2A, 2X */ size: [number, number, number]; cv?: number; /** share of type 1, and of 2X among type 2 */ one?: number; x?: number;
  /** gap between fibers and between bundles, in micrometers */ gap?: number; peri?: number; /** 0 polygonal to 1 round */ round?: number; fat?: number; fibrosis?: number;
  /** small patch of same-type fibers, diameter of the patch in fibers */ group?: number; /** group atrophy: how many patches, and how small */ groupSmall?: { n: number; r: number; k: number; both?: boolean };
  /** shares of fibers with a change */ angular?: number; hyper?: number; central?: number; centralBig?: boolean; internal?: number; nec?: number; regen?: number; opaque?: number; split?: number; clump?: number;
  core?: { kind: 'core' | 'mini' | 'target'; share: number }; rods?: number; radial?: number; necklace?: number; lob?: number; ring?: number; moth?: number; rag?: number; cox0?: number;
  vac?: { kind: 'rim' | 'glyco' | 'pompe' | 'lipid'; share: number; type?: FType | 'all' }; myo0?: number; noPhos?: boolean; ice?: number;
  /** edge of the bundle: depth in micrometers, size factor, and what happens there */ edgeZone?: { depth: number; k: number; nec?: number; regen?: number; mhc?: number; mhc2?: number; mac?: number; mxa?: number; punch?: number; cox0?: number };
  mhc?: number; mhcPatch?: number; mhc2?: number; macPatch?: number; capMac?: number; capLoss?: number; p62?: 'fine' | 'coarse'; mxaAll?: number;
  /** inflammation: cells in clusters */ endo?: number; invaded?: number; peri2?: number; perivasc?: number; alkPeri?: boolean; frag?: boolean;
  /** membrane proteins, 0 to 1, by stain; 'mosaic' for carriers; revertant share */ mem?: Record<string, number | 'mosaic' | 'patchy'>; revertant?: number;
}
const box = (w: number, h: number, m = 60): Pt[] => [[-m, -m], [w + m, -m], [w + m, h + m], [-m, h + m]];
const cache = new Map<string, Muscle>();
const gauss = (R: () => number) => { const u = Math.max(1e-6, R()), v = R(); return Math.max(-2.6, Math.min(2.6, Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v))); };
const distToEdges = (p: Pt[], x: number, y: number) => { let b = 1e9; for (let i = 0; i < p.length; i++) { const a = p[i], c = p[(i + 1) % p.length]; const dx = c[0] - a[0], dy = c[1] - a[1]; const L2 = dx * dx + dy * dy || 1; const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L2)); b = Math.min(b, Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t)); } return b; };

/** Build one muscle picture. Same recipe and seed, same muscle. */
export function grow(rec: Recipe, seed: number): Muscle {
  const key = `${seed}|${JSON.stringify(rec)}`; const hit = cache.get(key); if (hit) return hit;
  const R = rng(seed * 13 + 7); const w = rec.span ?? 600, h = w * 0.75; const frame = box(w, h, w * 0.12); const peri = rec.peri ?? w * 0.028;
  // bundles: one large one and the edges of its neighbors
  const j = () => (R() - 0.5) * w * 0.09; const mirror = (q: Pt): Pt => [seed % 2 ? q[0] : w - q[0], seed % 4 < 2 ? q[1] : h - q[1]]; const cs: Pt[] = [[w * 0.36 + j(), h * 0.44 + j()], [w * 0.98 + j(), h * 0.2 + j()], [w * 0.86 + j(), h * 1.08 + j()], [w * 0.1 + j(), h * 1.24 + j()]].map((q) => mirror(q as Pt)); const cw = [w * w * 0.045, 0, 0, 0];
  const rawFas = cs.map((a, i) => { let p = frame; cs.forEach((b, m) => { if (m === i) return; const d = Math.hypot(b[0] - a[0], b[1] - a[1]); const nx = (b[0] - a[0]) / d, ny = (b[1] - a[1]) / d; p = clip(p, nx, ny, a[0] * nx + a[1] * ny + (d * d + cw[i] - cw[m]) / (2 * d)); }); return p; });
  // the place where three bundles meet holds the vessels
  const knots: Pt[] = []; rawFas.forEach((p, i) => p.forEach((q) => { if (q[0] > w * 0.06 && q[0] < w * 0.94 && q[1] > h * 0.08 && q[1] < h * 0.92 && rawFas.some((o, m) => m !== i && o.some((z) => Math.hypot(z[0] - q[0], z[1] - q[1]) < 1)) && !knots.some((z) => Math.hypot(z[0] - q[0], z[1] - q[1]) < 20)) knots.push(q); }));
  const room = Math.min(34, w * 0.055) * (rec.perivasc ? 1.25 : 1); const fas = rawFas.map((p) => { let q = inset(p, peri / 2); const m = middle(p); for (const k of knots) { const d = Math.hypot(m[0] - k[0], m[1] - k[1]) || 1; if (distToEdges(p, k[0], k[1]) < 2) { const nx = (k[0] - m[0]) / d, ny = (k[1] - m[1]) / d; q = clip(q, nx, ny, k[0] * nx + k[1] * ny - room * 0.9); } } return q; });
  const fibers: Fiber[] = []; const one = rec.one ?? 0.4, x2 = rec.x ?? 0.45, cv = rec.cv ?? 0.13, gap = rec.gap ?? 1.6;
  const ez = rec.edgeZone; const gs = rec.groupSmall; const patches: [number, number, number, FType | 'all'][] = []; if (gs) for (let i = 0; i < gs.n; i++) { const a = (i / gs.n) * TAU + R(); const c = mirror([w * (0.36 + Math.cos(a) * 0.23), h * (0.44 + Math.sin(a) * 0.28)]); patches.push([c[0], c[1], gs.r, gs.both === false ? '1' : 'all']); }
  // patches of one type after reinnervation
  const gseeds: [number, number, FType][] = []; if (rec.group) { const s = rec.group * rec.size[0]; for (let gx = -s, ix = 0; gx < w + s; gx += s, ix++) for (let gy = -s, iy = 0; gy < h + s; gy += s, iy++) gseeds.push([gx + (R() - 0.5) * s * 0.5, gy + (R() - 0.5) * s * 0.5, (ix + iy + seed) % 2 ? '1' : R() < x2 ? '2X' : '2A']); }
  fas.forEach((fp, fi) => {
    if (fp.length < 3) return; const A = area(fp); const sites: Pt[] = [], want: number[] = [], diam: number[] = [], types: FType[] = [], flags: { ang?: boolean; patch?: boolean; hyper?: boolean; fat?: boolean }[] = []; let sum = 0; const xs = fp.map((q) => q[0]), ys = fp.map((q) => q[1]); const x0 = Math.min(...xs), y0 = Math.min(...ys), dx = Math.max(...xs) - x0, dy = Math.max(...ys) - y0;
    for (let t = 0; t < 9000 && sum < A * 0.985 && sites.length < 420; t++) {
      const x = x0 + R() * dx, y = y0 + R() * dy; if (!within(fp, x, y)) continue; const e = distToEdges(fp, x, y);
      let type: FType; if (gseeds.length) { let b = 1e9, g: FType = '1'; for (const s of gseeds) { const d = (s[0] - x) ** 2 + (s[1] - y) ** 2; if (d < b) { b = d; g = s[2]; } } type = g; } else { type = R() < one ? '1' : R() < x2 ? '2X' : '2A'; let same = 0; for (let i = Math.max(0, sites.length - 400); i < sites.length; i++) if (types[i][0] === type[0] && Math.hypot(sites[i][0] - x, sites[i][1] - y) < rec.size[0] * 1.5) same++; if (same > (type === '1' ? 2 : 4)) type = type === '1' ? '2A' : '1'; }
      const base = rec.size[type === '1' ? 0 : type === '2A' ? 1 : 2]; let d = base * Math.max(0.35, 1 + gauss(R) * cv); const f: (typeof flags)[number] = {};
      if (rec.fat && R() < rec.fat * 0.55) { f.fat = true; d = Math.min(75, base * 1.1) * (0.85 + R() * 0.3); }
      else if (gs && patches.some((p) => Math.hypot(p[0] - x, p[1] - y) < p[2] && (p[3] === 'all' || p[3] === type))) { f.patch = true; d = base * gs.k * (0.75 + R() * 0.5); }
      else if (rec.angular && R() < rec.angular) { f.ang = true; d = base * (0.3 + R() * 0.16); }
      else if (rec.hyper && R() < rec.hyper) { f.hyper = true; d = base * (1.35 + R() * 0.3); }
      if (ez && e < ez.depth && !f.fat) d *= ez.k + (1 - ez.k) * 0.25 * R();
      if (e < d * 0.22) continue; if (sites.some((s, i) => Math.hypot(s[0] - x, s[1] - y) < (diam[i] + d) * 0.38)) continue;
      sites.push([x, y]); diam.push(d); want.push((Math.PI * d * d) / 4 * 1.14); types.push(type); flags.push(f); sum += want[want.length - 1];
    }
    const { polys, near } = pack(sites, want, fp, 11); const off = fibers.length;
    polys.forEach((pp, i) => {
      const g = flags[i].ang ? gap * 0.5 : gap; let poly = pp.length > 2 ? inset(pp, g / 2 + (rec.fibrosis ?? 0) * (1.5 + R() * 5)) : []; if (poly.length < 3) poly = []; const m = poly.length ? middle(poly) : sites[i]; const e = distToEdges(fp, m[0], m[1]); const onFrame = m[0] < 0 || m[1] < 0 || m[0] > w || m[1] > h;
      const st: State = { mhc: 0, mhc2: 0, mac: 0, mxa: 0, dys: 1, round: rec.round ?? 0.15 }; if (flags[i].fat) st.fat = true; if (flags[i].ang || (flags[i].patch && R() < 0.6)) st.ang = true; fibers.push({ id: off + i, x: m[0], y: m[1], poly, fas: fi, type: types[i], d: lesser(poly), edge: e, near: near[i].map((v) => v + off), st, cut: onFrame });
    });
  });
  const live = fibers.filter((f) => f.poly.length > 2 && !f.st.fat && f.d > 4); const inner = live.filter((f) => !f.cut);
  // put changes on fibers: a share of them, chosen by seed
  const some = (share: number | undefined, set: (s: State, f: Fiber) => void, ok: (f: Fiber) => boolean = () => true, least = 1) => { if (!share) return; const c = live.filter(ok); const shuffled = c.map((f) => [R() - (f.cut ? 0 : 0.0001), f] as const).sort((a, b) => a[0] - b[0]).map((v) => v[1]); const n = Math.min(c.length, Math.max(least, Math.round(c.length * share))); shuffled.slice(0, n).forEach((f) => set(f.st, f)); if (least && !shuffled.slice(0, n).some((f) => !f.cut)) { const q = shuffled.find((f) => !f.cut); if (q) set(q.st, q); } };
  const plain = (f: Fiber) => !f.st.nec && !f.st.regen && !f.st.ang; const big = (f: Fiber) => plain(f) && f.d > rec.size[0] * 0.55;
  if (ez) live.forEach((f) => { if (f.edge < ez.depth) { f.st.mhc = Math.max(f.st.mhc, ez.mhc ?? 0); f.st.mhc2 = Math.max(f.st.mhc2, ez.mhc2 ?? 0); f.st.mxa = Math.max(f.st.mxa, (ez.mxa ?? 0) * (1 - f.edge / ez.depth * 0.45)); if (ez.nec && R() < ez.nec) f.st.nec = R() < 0.35 ? 1 : 2; else if (ez.regen && R() < ez.regen) f.st.regen = true; if (ez.mac && R() < 0.75) f.st.mac = ez.mac; if (ez.punch && R() < ez.punch) f.st.punch = true; if (ez.cox0 && R() < ez.cox0) f.st.cox0 = true; f.st.round = Math.max(f.st.round ?? 0, 0.25); } else { f.st.mhc = Math.max(f.st.mhc, (ez.mhc ?? 0) * Math.max(0.05, 0.75 - (f.edge - ez.depth) / 90)); f.st.mhc2 = Math.max(f.st.mhc2, (ez.mhc2 ?? 0) * Math.max(0, 0.5 - (f.edge - ez.depth) / 80)); } });
  some(rec.nec, (s) => { s.nec = R() < 0.35 ? 1 : 2; s.round = 0.6; }, plain); some(rec.regen, (s) => { s.regen = true; s.round = 0.5; }, (f) => plain(f)); some(rec.opaque, (s) => { s.opaque = true; s.round = 0.95; }, big); some(rec.split, (s) => { s.split = true; }, (f) => big(f) && f.d > rec.size[0] * 0.9);
  some(rec.central, (s) => { s.cen = 1; }, rec.centralBig ? big : plain); some(rec.internal, (s) => { s.cen = 2; }, big); some(rec.clump, (s) => { s.clump = true; }, (f) => !!f.st.ang);
  some(rec.core?.share, (s) => { s.core = rec.core!.kind; }, (f) => big(f) && f.type === '1'); some(rec.rods, (s) => { s.rods = true; }, plain); some(rec.radial, (s) => { s.radial = true; s.cen = 1; }, plain); some(rec.necklace, (s) => { s.necklace = true; }, plain); some(rec.lob, (s) => { s.lob = true; }, (f) => plain(f) && f.type === '1'); some(rec.ring, (s) => { s.ring = true; }, big); some(rec.moth, (s) => { s.moth = true; }, (f) => big(f) && !f.st.core);
  some(rec.cox0, (s) => { s.cox0 = true; }, plain); some(rec.rag, (s) => { s.rag = true; s.cox0 = s.cox0 ?? true; }, big); some(rec.vac?.share, (s) => { s.vac = rec.vac!.kind; }, (f) => plain(f) && f.d > 14 && (!rec.vac?.type || rec.vac.type === 'all' || f.type === rec.vac.type)); some(rec.myo0, (s) => { s.myo0 = true; }, plain);
  some(rec.ice, (s) => { s.ice = true; });
  if (rec.mhc) live.forEach((f) => { f.st.mhc = Math.max(f.st.mhc, rec.mhc! * (0.75 + R() * 0.25)); }); if (rec.mhc2) live.forEach((f) => { f.st.mhc2 = Math.max(f.st.mhc2, rec.mhc2! * (0.7 + R() * 0.3)); }); some(rec.mhcPatch, (s) => { s.mhc = Math.max(s.mhc, 0.35 + R() * 0.5); }, plain); some(rec.macPatch, (s) => { s.mac = 0.45 + R() * 0.45; }, plain); if (rec.mxaAll) live.forEach((f) => { f.st.mxa = Math.max(f.st.mxa, R() < 0.6 ? rec.mxaAll! : 0.1); });
  if (rec.p62 === 'fine') some(0.35, (s) => { s.p62 = 'fine'; }, plain); if (rec.p62 === 'coarse') live.forEach((f) => { if (f.st.vac === 'rim' || R() < 0.05) f.st.p62 = 'coarse'; });
  const mem = rec.mem?.dystrophin; if (mem === 'mosaic') { const a = R() * 5; live.forEach((f) => { f.st.dys = Math.sin(f.x / (w * 0.07) + a) + Math.cos(f.y / (w * 0.06) + a * 2) + (R() - 0.5) > -0.1 ? 1 : 0; }); } some(rec.revertant, (s) => { s.dys = 2; }, plain);
  // cells: round a fiber, in the septum, round a vessel
  const cells: Spot[] = []; const put = (x: number, y: number, kind: Spot['kind']) => { const r = (kind === 'macro' ? 4.4 : 3.1) * (0.9 + R() * 0.2); if (cells.every((c) => Math.hypot(c.x - x, c.y - y) > (c.r + r) * 0.9)) cells.push({ x, y, r, kind }); };
  const vessels: Vessel[] = []; knots.slice(0, 2).forEach((k, i) => { const r = Math.min(9, w * 0.015); vessels.push({ x: k[0] - r * 1.2, y: k[1] - r * 0.3, r, wall: r * 0.62 }); vessels.push({ x: k[0] + r * 1.5, y: k[1] + r * 0.9, r: r * 1.15, wall: 1.6, vein: true }); if (rec.perivasc) for (let t = 0; t < rec.perivasc * 190 * (i ? 0.5 : 1); t++) { const a = R() * TAU, q = r * 1.9 + Math.pow(R(), 1.5) * r * 3.6; const x = k[0] + Math.cos(a) * q, y = k[1] + Math.sin(a) * q; if (fas.some((p) => within(p, x, y)) || vessels.some((v) => Math.hypot(v.x - x, v.y - y) < v.r + v.wall + 2)) continue; put(x, y, R() < 0.9 ? 'lymph' : 'macro'); } });
  const along = (n: number, kinds: number) => { for (let t = 0; t < n; t++) { const p = fas[0]; const i = Math.floor(R() * p.length); const a = p[i], b = p[(i + 1) % p.length]; const u = R(); const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; if (x < 0 || y < 0 || x > w || y > h) continue; const m = middle(p); const L = Math.hypot(x - m[0], y - m[1]) || 1; const o = R() * peri * 0.9; put(x + ((x - m[0]) / L) * o, y + ((y - m[1]) / L) * o, R() < kinds ? 'macro' : 'lymph'); } };
  if (rec.peri2) along(rec.peri2 * 260, rec.frag ? 0.65 : 0.25);
  const round = (f: Fiber, n: number, kind: number) => { for (let t = 0; t < n; t++) { const i = Math.floor(R() * f.poly.length); const a = f.poly[i], b = f.poly[(i + 1) % f.poly.length]; const u = R(); const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; const L = Math.hypot(x - f.x, y - f.y) || 1; const o = 1 + R() * 6; put(x + ((x - f.x) / L) * o, y + ((y - f.y) / L) * o, R() < kind ? 'macro' : 'lymph'); } };
  if (rec.endo) { const c = inner.filter((f) => f.edge > 30 && big(f)); for (let t = 0; t < Math.round(rec.endo * 9) && c.length; t++) { const f = c[Math.floor(R() * c.length)]; round(f, 26, 0.12); if (rec.invaded && R() < rec.invaded) { f.st.inv = true; for (let u = 0; u < 9; u++) put(f.x + (R() - 0.35) * f.d * 0.6, f.y + (R() - 0.35) * f.d * 0.6, 'lymph'); } } }
  // capillaries sit in the corners between fibers
  const caps: Muscle['caps'] = []; live.forEach((f) => { if (f.cut || R() > 0.75 * (1 - (rec.capLoss ?? 0) * (f.edge < 60 ? 1 : 0.3))) return; const q = f.poly[Math.floor(R() * f.poly.length)]; const L = Math.hypot(q[0] - f.x, q[1] - f.y) || 1; const x = q[0] + ((q[0] - f.x) / L) * (gap * 0.5 + 0.6), y = q[1] + ((q[1] - f.y) / L) * (gap * 0.5 + 0.6); if (caps.every((c) => Math.hypot(c.x - x, c.y - y) > 9)) caps.push({ x, y, mac: R() < (rec.capMac ?? 0) * (f.edge < 70 ? 1 : 0.35) }); });
  const out: Muscle = { w, h, fibers: fibers.filter((f) => f.poly.length > 2 && f.d > 2), fas, vessels, caps, cells, rec, key }; if (cache.size > 40) cache.delete(cache.keys().next().value as string); cache.set(key, out); return out;
}
/** what one fiber shows, in words */
export function describe(f: Fiber): string[] {
  const s = f.st; if (s.fat) return ['Fat cell that took the place of a fiber'];
  const o = [`Type ${f.type} fiber, ${Math.round(f.d)} µm across (lesser diameter)`]; if (s.nec === 1) o.push('Dead: pale and glassy, its nuclei gone'); if (s.nec === 2) o.push('Dead and being cleared: full of macrophages'); if (s.regen) o.push('Regenerating: blue, with large pale nuclei'); if (s.opaque) o.push('Opaque: overcontracted, dark and round'); if (s.split) o.push('Splitting: a cleft runs in from the edge');
  if (s.ang) o.push('Small with pulled-in sides: squeezed by its neighbors after losing its nerve'); if (s.clump) o.push('Nothing left but a clump of dark nuclei'); if (s.cen === 1) o.push('One nucleus in the center'); if (s.cen === 2) o.push('Several nuclei inside the fiber'); if (s.radial) o.push('Strands run out from the center like spokes'); if (s.necklace) o.push('A ring of nuclei and dark material under the surface');
  if (s.core === 'core') o.push('A sharp center with no oxidative enzyme'); if (s.core === 'mini') o.push('Several small areas with no oxidative enzyme'); if (s.core === 'target') o.push('Target: pale center, dark ring, normal rim'); if (s.rods) o.push('Rods: dark red grains on trichrome'); if (s.lob) o.push('Lobulated: oxidative stain in clumps at the edge'); if (s.ring) o.push('Ring fiber: outer myofibrils run round the fiber'); if (s.moth) o.push('Moth-eaten: patchy loss of the network');
  if (s.vac === 'rim') o.push('Rimmed vacuole: a hole lined by granular material'); if (s.vac === 'glyco') o.push('Blebs of glycogen under the membrane'); if (s.vac === 'pompe') o.push('Vacuoles full of glycogen and acid phosphatase'); if (s.vac === 'lipid') o.push('Droplets of fat'); if (s.rag) o.push('Ragged red: mitochondria heaped under the membrane'); if (s.cox0) o.push('No cytochrome c oxidase'); if (s.punch) o.push('Punched-out vacuole'); if (s.inv) o.push('Living fiber invaded by lymphocytes'); if (s.ice) o.push('Ice crystal holes: a freezing artifact'); if (s.myo0) o.push('Lost its thick filaments: pale on ATPase');
  return o;
}

/* ───────────── measuring fibers ───────────── */
export const mean = (v: number[]) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0);
export const sd = (v: number[]) => { if (v.length < 2) return 0; const m = mean(v); return Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / v.length); };
/** standard deviation times 1000 over the mean; normal muscle stays under 250 */
export const variability = (v: number[]) => { const m = mean(v); return m > 0 ? (sd(v) * 1000) / m : 0; };
export type Sex = 'm' | 'f';
export const RANGE: Record<Sex, [number, number]> = { m: [40, 80], f: [30, 70] };
/** each fiber below the lower limit counts 1 for the first 10 micrometers missing, 2 for the next, and so on; per 1000 fibers */
export function atrophyFactor(v: number[], sex: Sex) { const lo = RANGE[sex][0]; if (!v.length) return 0; return (v.reduce((s, d) => s + (d < lo ? Math.min(lo / 10, Math.ceil((lo - d) / 10)) : 0), 0) * 1000) / v.length; }
export function hypertrophyFactor(v: number[], sex: Sex) { const hi = RANGE[sex][1]; if (!v.length) return 0; return (v.reduce((s, d) => s + (d > hi ? Math.ceil((d - hi) / 10) : 0), 0) * 1000) / v.length; }
/** upper limits for the vastus: atrophy and hypertrophy factor by fiber type */
export const LIMITS: Record<Sex, Record<'1' | '2', [number, number]>> = { m: { '1': [150, 150], '2': [150, 400] }, f: { '1': [100, 400], '2': [200, 150] } };
/** Normal lesser diameter, mostly vastus: mean of all fibers, and the 5th and 95th centile (means across biopsies). */
export interface Norm { age: string; mid: number; f: [number, number, number]; m: [number, number, number] }
export const NORMS: Norm[] = ([
  ['0 to 3 months', 0.13, 11.6, 6.1, 19.5, 11.9, 6.1, 23.5], ['1 year', 1.5, 15.3, 6.5, 28.4, 15.6, 6.7, 29.3], ['2 years', 2.5, 20.7, 12.7, 35.2, 22.2, 13, 37.1], ['3 years', 3.5, 23.5, 13.4, 37.4, 23.5, 13.4, 39.8], ['4 years', 4.5, 26.5, 12.7, 48.6, 27.3, 13.2, 44.6], ['5 years', 5.5, 36.1, 19, 61.8, 29.9, 18.2, 47.6], ['6 years', 6.5, 35, 19.6, 57, 31.4, 18.9, 56.9], ['7 years', 7.5, 34.1, 18.5, 56.2, 33.2, 19.2, 54.1], ['8 years', 8.5, 34.1, 17.3, 54.8, 30.9, 17.5, 49.1], ['9 years', 9.5, 36.3, 17.9, 60.3, 34.9, 17.4, 58.7],
  ['10 to 12 years', 11.5, 41.9, 23.6, 64.7, 37.8, 23.1, 59.6], ['13 to 15 years', 14.5, 51.8, 28.4, 71.3, 49.2, 29.7, 68], ['16 to 18 years', 17.5, 48.2, 28.6, 69.2, 50.8, 29, 75.5], ['19 to 21 years', 20.5, 47.5, 30.1, 66.4, 51.9, 28.5, 80.3], ['22 to 25 years', 24, 49.5, 30.5, 68.3, 58.2, 29.3, 82.6],
] as [string, number, number, number, number, number, number, number][]).map(([age, mid, a, b, c, d, e, f]) => ({ age, mid, f: [a, b, c], m: [d, e, f] }));
/** a sample of diameters for the histogram: normal spread, then the chosen change */
export type Change = 'none' | 'type2' | 'angular' | 'myopathic' | 'hyper' | 'type1';
export function sample(i: number, sex: Sex, change: Change, seed: number, n = 300): { d: number; t: '1' | '2' }[] {
  const N = NORMS[Math.max(0, Math.min(NORMS.length - 1, Math.round(i)))]; const [m, lo, hi] = N[sex]; const s = Math.min((hi - lo) / 3.29, m * 0.24); const R = rng(seed * 31 + i * 7 + (sex === 'm' ? 3 : 0)); const share1 = 0.4;
  return Array.from({ length: n }, () => { const t: '1' | '2' = R() < share1 ? '1' : '2'; let d = m + gauss(R) * s; const u = R(); if (change === 'type2' && t === '2') d *= 0.62; if (change === 'type1' && t === '1') d *= 0.55; if (change === 'angular' && u < 0.28) d = m * (0.28 + R() * 0.15); if (change === 'myopathic') d = u < 0.3 ? m * (0.35 + R() * 0.25) : u > 0.72 ? m * (1.35 + R() * 0.45) : d; if (change === 'hyper') d *= 1.4; return { d: Math.max(3, Math.round(d * 10) / 10), t }; });
}

/* ───────────── motor units and grouping ───────────── */
/** share of fibers whose neighbors are all of their own type: rises when units regroup */
export function enclosed(types: string[], near: number[][]) { const ok = types.map((t, i) => near[i].length >= 4 && near[i].every((j) => types[j] === t)); return types.length ? ok.filter(Boolean).length / types.length : 0; }
export interface Unit { x: number; y: number; type: '1' | '2' }
export interface UnitFiber { x: number; y: number; poly: Pt[]; near: number[]; own: number; now: number; since: number; size: number; type: '1' | '2'; free: boolean }
const NET = new Map<number, { sites: Pt[]; near: number[][] }>();
/** a patch of muscle with its motor units; at month t the units in the list of losses die one by one, and neighbors take over the orphans (sprouting), up to a limit */
export function regroup(seed: number, lost: number, t: number, sprout = true): { fibers: UnitFiber[]; units: (Unit & { dead: number; n: number })[]; index: number; w: number; h: number } {
  const w = 360, h = 270, U = 12; const R = rng(seed * 17 + 5); let net = NET.get(seed); if (!net) { const r2 = rng(seed + 40); const s: Pt[] = []; for (let q = 0; q < 11; q++) for (let c = 0; c < 13; c++) s.push([(c + (q % 2 ? 0.75 : 0.25)) * (w / 13) + (r2() - 0.5) * 9, (q + 0.5) * (h / 11) + (r2() - 0.5) * 7]); net = { sites: s, near: pack(s, s.map(() => (w * h) / s.length), box(w, h, 0), 2).near }; if (NET.size > 12) NET.clear(); NET.set(seed, net); }
  const units: Unit[] = Array.from({ length: U }, (_, i) => ({ x: w * (0.14 + 0.24 * (i % 4)) + (R() - 0.5) * 50, y: h * (0.17 + 0.33 * Math.floor(i / 4)) + (R() - 0.5) * 40, type: i % 5 < 2 ? '1' : '2' }));
  // in health a unit is scattered over a wide territory and rarely owns two neighbors
  const own: number[] = []; net.sites.forEach((s, i) => { const w1 = units.map((u, k) => { const d = Math.hypot(u.x - s[0], u.y - s[1]); const clash = net!.near[i].filter((n) => n < i && units[own[n]].type === u.type).length; const mine = net!.near[i].some((n) => n < i && own[n] === k); return Math.exp(-((d / 190) ** 2)) * (mine ? 0.15 : 1) * 0.5 ** Math.max(0, clash - (u.type === '2' ? 1 : 0)); }); let r = R() * w1.reduce((a, b) => a + b, 0), k = 0; while (k < U - 1 && (r -= w1[k]) > 0) k++; own.push(k); });
  const order = units.map((_, i) => [R(), i]).sort((a, b) => a[0] - b[0]).map((v) => v[1]); const dead = units.map(() => 1e9); order.slice(0, Math.max(0, Math.min(U, lost))).forEach((u, i) => { dead[u] = 2 + i * 4; });
  const now = [...own], since = own.map(() => -99); const size = own.map(() => 1); const cap = units.map((_, i) => own.filter((o) => o === i).length * 3.2); const has = units.map((_, i) => own.filter((o) => o === i).length); const free = own.map(() => false);
  for (let m = 0; m <= Math.floor(t); m++) { now.forEach((u, i) => { if (!free[i] && dead[u] <= m) { free[i] = true; since[i] = m; has[u]--; } });
    const take: [number, number][] = []; if (sprout) now.forEach((_, i) => { if (!free[i] || m - since[i] < 2 || m - since[i] > 14) return; const c = net!.near[i].filter((j) => !free[j] && dead[now[j]] > m && has[now[j]] < cap[now[j]]); if (!c.length) return; const tally = new Map<number, number>(); c.forEach((j) => tally.set(now[j], (tally.get(now[j]) ?? 0) + 1)); const best = [...tally].sort((a, b) => b[1] - a[1])[0][0]; if (rng(seed * 991 + i * 31 + m)() < 0.5) take.push([i, best]); });
    take.forEach(([i, u]) => { free[i] = false; now[i] = u; since[i] = m; has[u]++; }); now.forEach((_, i) => { size[i] = free[i] ? Math.max(0.16, size[i] * 0.86) : Math.min(1, size[i] + 0.09); }); }
  const typ = now.map((u) => units[u].type); const { polys, near } = pack(net.sites, size.map((s) => s * 690), box(w, h, 0), 7);
  return { w, h, fibers: net.sites.map((s, i) => ({ x: s[0], y: s[1], poly: polys[i].length > 2 ? inset(polys[i], 1) : [], near: near[i], own: own[i], now: now[i], since: since[i], size: size[i], type: typ[i], free: free[i] })), units: units.map((u, i) => ({ ...u, dead: dead[i] <= t ? dead[i] : -1, n: has[i] })), index: enclosed(typ, near) };
}

/* ───────────── dystrophin: the frame rule ───────────── */
/** coding bases in each of the 79 exons; they add up to 11,058 (stop codon included) */
export const EXONS = [31, 62, 93, 78, 93, 173, 119, 182, 129, 189, 182, 151, 120, 102, 108, 180, 176, 124, 88, 242, 181, 146, 213, 114, 156, 171, 183, 135, 150, 162, 111, 174, 156, 171, 180, 129, 171, 123, 138, 153, 183, 195, 173, 148, 176, 148, 150, 186, 102, 109, 233, 118, 212, 155, 190, 173, 157, 121, 269, 147, 79, 61, 62, 75, 202, 86, 158, 167, 112, 137, 39, 66, 66, 159, 244, 124, 93, 32, 12];
/** phase at the start of exon n (1 to 79): how many bases of a codon were already read */
export const phase = (n: number) => EXONS.slice(0, n - 1).reduce((a, b) => a + b, 0) % 3;
export interface Frame { lost: number; shift: number; inFrame: boolean; kind: 'none' | 'in' | 'out' | 'start' | 'end' }
/** delete exons a to b, and skip more; does the sentence still read? */
export function frame(gone: number[]): Frame { const g = [...new Set(gone)].filter((n) => n >= 1 && n <= 79); const lost = g.reduce((s, n) => s + EXONS[n - 1], 0); const shift = lost % 3; const kind = !g.length ? 'none' : g.includes(1) ? 'start' : g.includes(79) ? 'end' : shift === 0 ? 'in' : 'out'; return { lost, shift, inFrame: shift === 0, kind }; }
export const span = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
/** single exons next to the gap whose skipping restores the frame */
export function rescues(a: number, b: number): number[] { if (frame(span(a, b)).kind !== 'out') return []; return [a - 1, b + 1].filter((e) => e > 1 && e < 79 && frame([...span(a, b), e]).inFrame); }

/* ───────────── criteria and curves ───────────── */
/** does the count of ragged red or COX-negative fibers pass the line for this age? */
export function mito(age: number, rag: number, cox: number): { level: 'major' | 'minor' | 'none'; why: string } {
  if (rag > 2) return { level: 'major', why: 'more than 2% ragged red fibers counts at any age' }; const line = age < 50 ? 2 : 5; if (cox > line) return { level: 'major', why: `more than ${line}% COX-negative fibers counts ${age < 50 ? 'below' : 'from'} 50 years` };
  if (age < 30 && rag > 0) return { level: 'minor', why: 'any ragged red fiber counts below 30 years' }; if (age >= 30 && age <= 50 && rag >= 1) return { level: 'minor', why: '1% to 2% ragged red fibers counts at 30 to 50 years' }; return { level: 'none', why: 'the counts fit the age' };
}
export type Who = 'healthy' | 'mcardle' | 'ncardle';
/** lactate and ammonia in the forearm vein after one minute of grip work. Peaks are anchored to the 2002 trial: +4.4 and -0.4 mmol/L; ratio 42 and 5. */
export function forearm(who: 'healthy' | 'mcardle', min: number): { lactate: number; ammonia: number } { const t = Math.max(0, min); const hump = (k: number, pk: number) => (t <= 1 ? t * 0.55 : 0.55 + 0.45 * Math.min(1, (t - 1) / (pk - 1))) * (t > pk ? Math.exp(-(t - pk) / k) : 1); return who === 'healthy' ? { lactate: 1 + 4.4 * hump(5, 2), ammonia: 40 + 88 * hump(6, 3) } : { lactate: 1 - 0.4 * hump(9, 2), ammonia: 40 + 170 * hump(7, 3) }; }
/** how many of 100 people with and without dermatomyositis test positive, and what a positive then means */
export function predictive(sens: number, spec: number, prev: number) { const tp = sens * prev, fp = (1 - spec) * (1 - prev); const fn = (1 - sens) * prev, tn = spec * (1 - prev); return { ppv: tp + fp > 0 ? tp / (tp + fp) : 0, npv: tn + fn > 0 ? tn / (tn + fn) : 0 }; }

/** a muscle built with sliders, and how a pathologist would sum it up */
export interface Build { size: number; cv: number; angular: number; group: number; nec: number; scar: number }
export function buildRecipe(b: Build): Recipe { const s = Math.max(10, Math.min(85, b.size)); return { span: Math.round(Math.max(190, Math.min(640, s * 11))), size: [s, s, s * 0.96], cv: b.cv / 100, round: Math.min(0.8, b.nec / 15 + b.scar / 160), gap: s > 30 ? 1.6 : 1, peri: Math.max(7, s * 0.35), ...(b.angular ? { angular: b.angular / 100 } : {}), ...(b.group > 1 ? { group: b.group } : {}), ...(b.nec ? { nec: b.nec / 100, regen: (b.nec * 1.2) / 100 } : {}), ...(b.scar ? { fibrosis: b.scar / 100, fat: b.scar / 900 } : {}) }; }
export function readBuild(b: Build): { side: 'nerve' | 'muscle' | 'both' | 'none'; why: string[] } {
  const nerve: string[] = [], muscle: string[] = []; if (b.angular >= 3) nerve.push('angular fibers'); if (b.group >= 3) nerve.push('groups of both types'); if (b.nec >= 2) muscle.push('dead and regenerating fibers'); if (b.scar >= 20) muscle.push('collagen between the fibers'); if (b.cv > 25 && !nerve.length) muscle.push('a variability above 250');
  return nerve.length && muscle.length ? { side: 'both', why: [...nerve, ...muscle] } : nerve.length ? { side: 'nerve', why: nerve } : muscle.length ? { side: 'muscle', why: muscle } : { side: 'none', why: [] };
}
/** what the Duchenne label and the follow-up data say at a given age */
export function dmdAt(age: number, steroid: boolean, walks: boolean): { scar: number; fat: number; fiber: number; walk: 'walks' | 'window' | 'lost'; open: string[] } {
  const a = Math.max(0, Math.min(25, age)); const first = steroid ? 12 : 10, last = steroid ? 16 : 13; const slow = steroid ? 0.78 : 1; const x = a * slow;
  return { scar: Math.min(1.25, 0.06 + x * 0.075), fat: Math.min(0.55, Math.max(0, x - 3) * 0.035), fiber: NORMS[NORMS.reduce((b, n, i) => (Math.abs(n.mid - a) < Math.abs(NORMS[b].mid - a) ? i : b), 0)].m[0], walk: a < first ? 'walks' : a < last ? 'window' : 'lost', open: [...(a >= 2 ? ['vamo'] : []), ...(a >= 4 && walks ? ['gene'] : []), ...(a >= 6 ? ['givi'] : [])] };
}

export const TESTS: SelfTest[] = [
  ['lesser diameter of a 40 by 90 oblong is its short side', lesser([[0, 0], [90, 0], [90, 40], [0, 40]]), 40, 1e-6],
  ['variability of 40, 50, 60: SD 8.165, mean 50', variability([40, 50, 60]), 163.3, 0.1],
  ['atrophy factor, men: one fiber at 35, one at 25, eight normal = 3 of 10', atrophyFactor([35, 25, 50, 50, 50, 50, 50, 50, 50, 50], 'm'), 300, 1e-9],
  ['the same ten in a woman: only the 25 counts, once', atrophyFactor([35, 25, 50, 50, 50, 50, 50, 50, 50, 50], 'f'), 100, 1e-9],
  ['hypertrophy factor, men: 85 counts 1, 95 counts 2, of 10', hypertrophyFactor([85, 95, 60, 60, 60, 60, 60, 60, 60, 60], 'm'), 300, 1e-9],
  ['dystrophin coding bases', EXONS.reduce((a, b) => a + b, 0), 11058, 0],
  ['deletion 45 to 50 loses 871 bases, one left over', frame(span(45, 50)).shift, 1, 0],
  ['skipping 51 repairs 45 to 50', rescues(45, 50).includes(51) ? 1 : 0, 1, 0],
  ['deletion 45 to 55 stays in frame', frame(span(45, 55)).shift, 0, 0],
  ['deletion 52 can be repaired by 51 or 53', rescues(52, 52).join(',') === '51,53' ? 1 : 0, 1, 0],
  ['grouping: the middle of five fibers of one type is enclosed', enclosed(['1', '1', '1', '1', '1'], [[1, 2, 3, 4], [0], [0], [0], [0]]), 0.2, 1e-9],
  ['COX 3% at 40 is major, at 70 it is not', (mito(40, 0, 3).level === 'major' ? 1 : 0) + (mito(70, 0, 3).level === 'none' ? 1 : 0), 2, 0],
  ['healthy lactate peak is 4.4 above rest', forearm('healthy', 2).lactate - 1, 4.4, 1e-9],
  ['a 3-year-old has vamorolone only, a walking 6-year-old all three', dmdAt(3, true, true).open.length + dmdAt(6, true, true).open.length * 10, 31, 0],
  ['groups without dead fibers read as nerve', readBuild({ size: 60, cv: 13, angular: 0, group: 4, nec: 0, scar: 0 }).side === 'nerve' ? 1 : 0, 1, 0],
  ['MxA at 50% prevalence: 0.71 / 0.73', predictive(0.71, 0.98, 0.5).ppv, 0.9726, 0.001],
];

/* ───────────── recipes: one per disease, shared by the tools ───────────── */
const AD: [number, number, number] = [58, 62, 56];
const OFF: Record<string, number> = { dystrophin: 0, sarcoglycan: 0.25, adg: 0.45, utrophin: 0.75 };
export const RX = {
  normal: { size: AD },
  newborn: { span: 190, size: [12, 12, 11.5], gap: 1, round: 0.5, peri: 7, cv: 0.14 },
  toddler: { span: 300, size: [22, 22, 21], gap: 1.1, round: 0.3, peri: 9 },
  early: { size: AD, angular: 0.13, core: { kind: 'target', share: 0.3 } },
  late: { size: AD, group: 4.4, groupSmall: { n: 4, r: 74, k: 0.36 }, clump: 0.1, internal: 0.04 },
  grouped: { size: AD, group: 4.4, one: 0.45 },
  steroid: { size: [58, 36, 30], x: 0.6 },
  sma: { span: 300, size: [30, 15, 14], one: 0.5, group: 4.5, groupSmall: { n: 5, r: 52, k: 0.42 }, round: 0.45, hyper: 0.12, gap: 1.3, fat: 0.02 },
  ice: { size: AD, ice: 0.75 },
  tendon: { size: AD, internal: 0.45, split: 0.06, fibrosis: 0.35, cv: 0.24 },
  dmd: { span: 400, size: [36, 36, 34], cv: 0.34, round: 0.9, gap: 3, nec: 0.05, regen: 0.09, opaque: 0.07, internal: 0.1, fibrosis: 0.9, fat: 0.07, endo: 0.25, hyper: 0.08, mhcPatch: 0.25, mem: OFF, revertant: 0.01 },
  bmd: { size: [56, 58, 54], cv: 0.32, round: 0.55, gap: 2, nec: 0.02, regen: 0.04, internal: 0.2, split: 0.08, fibrosis: 0.45, fat: 0.04, hyper: 0.12, mem: { dystrophin: 'patchy', sarcoglycan: 0.7, adg: 0.75, utrophin: 0.35 } },
  carrier: { size: AD, cv: 0.2, internal: 0.06, nec: 0.01, mem: { dystrophin: 'mosaic', utrophin: 'mosaic', sarcoglycan: 'mosaic' } },
  sgca: { span: 480, size: [46, 48, 45], cv: 0.32, round: 0.65, gap: 2.2, nec: 0.03, regen: 0.06, internal: 0.14, fibrosis: 0.6, fat: 0.05, mem: { sarcoglycan: 0, dystrophin: 0.7 } },
  fkrp: { size: [54, 56, 52], cv: 0.3, round: 0.5, gap: 2, nec: 0.02, regen: 0.05, internal: 0.15, fibrosis: 0.4, fat: 0.04, mem: { adg: 0.12 } },
  dysf: { size: [54, 56, 52], cv: 0.3, round: 0.5, gap: 2, nec: 0.04, regen: 0.05, internal: 0.12, fibrosis: 0.35, fat: 0.04, endo: 0.35, mhcPatch: 0.3, macPatch: 0.2, mem: { dysferlin: 0 } },
  lama2: { span: 260, size: [20, 20, 19], cv: 0.34, round: 0.9, gap: 2.6, nec: 0.03, regen: 0.06, fibrosis: 1, fat: 0.12, mem: { merosin: 0 } },
  col6: { span: 400, size: [32, 33, 31], cv: 0.34, round: 0.7, gap: 2.6, regen: 0.02, fibrosis: 0.8, fat: 0.08, internal: 0.08, mem: { collagen6: 0.12 } },
  fshd: { size: [56, 60, 55], cv: 0.3, round: 0.3, angular: 0.05, lob: 0.25, moth: 0.15, internal: 0.1, nec: 0.01, endo: 0.3, perivasc: 0.5, mhcPatch: 0.2, fibrosis: 0.15 },
  dm1: { size: [40, 64, 62], cv: 0.24, internal: 0.6, ring: 0.12, clump: 0.6, angular: 0.06, fibrosis: 0.1, round: 0.3 },
  cores: { span: 420, size: [40, 38, 36], one: 0.93, cv: 0.2, core: { kind: 'core', share: 0.85 }, internal: 0.08, round: 0.25 },
  minis: { span: 420, size: [34, 40, 38], one: 0.75, cv: 0.24, core: { kind: 'mini', share: 0.75 }, internal: 0.05, round: 0.3 },
  rods: { span: 360, size: [22, 40, 38], one: 0.72, cv: 0.24, rods: 0.7, round: 0.4 },
  mtm: { span: 200, size: [13, 14, 13], one: 0.6, cv: 0.2, central: 0.5, round: 0.85, gap: 1.4 },
  dnm2: { span: 420, size: [30, 44, 42], one: 0.72, cv: 0.24, radial: 0.55, central: 0.3, centralBig: true, round: 0.3 },
  cftd: { span: 300, size: [15, 29, 28], one: 0.6, cv: 0.14, round: 0.35 },
  dm: { span: 640, size: [56, 58, 52], cv: 0.13, edgeZone: { depth: 62, k: 0.42, regen: 0.14, mhc: 1, mxa: 1, mac: 0.25, punch: 0.06, cox0: 0.3 }, perivasc: 1, peri2: 0.3, capMac: 0.6, capLoss: 0.6, peri: 20 },
  jdm: { span: 380, size: [33, 34, 31], cv: 0.14, edgeZone: { depth: 40, k: 0.42, regen: 0.12, mhc: 1, mxa: 1, cox0: 0.2 }, perivasc: 0.9, peri2: 0.25, capMac: 0.7, capLoss: 0.7, peri: 13 },
  asys: { span: 640, size: [56, 58, 52], edgeZone: { depth: 46, k: 0.72, nec: 0.42, regen: 0.34, mhc: 1, mhc2: 0.95, mac: 0.85 }, peri2: 0.9, frag: true, alkPeri: true, perivasc: 0.5, peri: 30 },
  imnm: { size: AD, cv: 0.22, nec: 0.09, regen: 0.11, mhcPatch: 0.3, mhc: 0.12, macPatch: 0.4, p62: 'fine', round: 0.35 },
  ibm: { size: [56, 54, 48], cv: 0.32, angular: 0.07, hyper: 0.08, endo: 1, invaded: 0.75, vac: { kind: 'rim', share: 0.09 }, mhc: 0.9, mhc2: 0.75, p62: 'coarse', rag: 0.012, cox0: 0.06, internal: 0.08, fibrosis: 0.25 },
  mito: { size: AD, rag: 0.06, cox0: 0.14, cv: 0.18 },
  mcardle: { size: AD, vac: { kind: 'glyco', share: 0.45 }, noPhos: true, nec: 0.01 },
  pompe: { span: 400, size: [34, 35, 33], vac: { kind: 'pompe', share: 0.75 }, round: 0.4, cv: 0.2 },
  lipid: { size: AD, vac: { kind: 'lipid', share: 0.95, type: '1' } },
  critical: { size: [50, 40, 36], cv: 0.24, myo0: 0.55, angular: 0.05, regen: 0.03 },
  rimmed: { size: [56, 56, 50], cv: 0.28, angular: 0.06, vac: { kind: 'rim', share: 0.16 }, internal: 0.08, fibrosis: 0.1, p62: 'coarse' },
  rhabdo: { size: AD, nec: 0.16, regen: 0.05, cv: 0.16 },
} satisfies Record<string, Recipe>;
export type RxKey = keyof typeof RX;
