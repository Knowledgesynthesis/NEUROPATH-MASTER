import type { SelfTest } from './types';
import { rng } from '@/lib/skin';
import { hash } from '@/micro/tissue';

// Peripheral nerve: a generated cross-section, a teased fiber, g-ratio, skin nerve norms, vessel hunt, planner.
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, Number.isFinite(v) ? v : a));
const TAU = Math.PI * 2;

/** The nerve picture: 360 by 270 micrometers. */
export const NW = 360, NH = 270;
/** Myelinated fibers per mm2 in the model nerve. Controls in Sima 1988: 7,325 (5,806 to 9,144) and 6,546 (3,970 to 9,318). */
export const NORMAL = 7000, CONTROL: [number, number] = [3970, 9318];
/** Small and large myelinated fibers part at 7 micrometers. */
export const CUT = 7;

export type Spread = 'even' | 'sector' | 'fascicle';
export interface Recipe {
  /** share of fibers lost, 0 to 1 */ loss?: number; spread?: Spread; /** 1 takes large fibers first, -1 small ones */ bias?: number;
  /** of the lost: share seen breaking down now, share replaced by sprouts */ active?: number; sprout?: number;
  /** of the survivors */ thin?: number; bare?: number; bulb?: number; layers?: number; tom?: number; giant?: number;
  edema?: number; amyloid?: number; foam?: number; cuff?: number; wallCap?: number; granules?: number; tender?: number;
  /** artery in the epineurium: 0 healthy, 1 cells around it, 2 wall dying, 3 healed scar, 4 amyloid in the wall */ art?: 0 | 1 | 2 | 3 | 4;
  fascicles?: 1 | 3; density?: number; /** newborn: one size of small fiber */ baby?: boolean;
}
export type Kind = 'ok' | 'thin' | 'bare' | 'tom' | 'giant' | 'sprout' | 'debris';
export interface Fib { x: number; y: number; r: number; a: number; e: number; t: number; f: number; h: number; k: Kind; rings: number; rho: number; site?: number }
export interface Fas { x: number; y: number; rx: number; ry: number; p: number }
export interface Spot { x: number; y: number; r: number; h: number; t: number }
export interface Nerve { fas: Fas[]; fibs: Fib[]; lost: number; start: number; area: number; caps: Spot[]; remak: Spot[]; nuclei: Spot[]; amy: Spot[]; foam: Spot[]; cells: Spot[]; art: { x: number; y: number; r: number; wall: number; state: number }[]; recipe: Recipe; seed: number }

/** Fascicle edge at angle t, as a share of its radius. */
export const rim = (f: Fas, t: number) => 1 + 0.035 * Math.sin(2 * t + f.p) + 0.025 * Math.sin(3 * t + f.p * 2);
const ONE: Fas[] = [{ x: 172, y: 133, rx: 134, ry: 114, p: 0.6 }];
const THREE: Fas[] = [{ x: 88, y: 86, rx: 72, ry: 66, p: 0.4 }, { x: 234, y: 80, rx: 64, ry: 62, p: 2.1 }, { x: 122, y: 203, rx: 64, ry: 52, p: 4 }];

const memo = new Map<string, Nerve>();
/** Lay out a nerve cut across. The same seed keeps the same fibers, so moving a slider changes their fate and not their place. */
export function nerve(q: Recipe, seed = 1): Nerve {
  const id = JSON.stringify(q) + seed; const old = memo.get(id); if (old) return old;
  const R = rng(seed * 31 + 7); const g = (m: number, s: number) => m + s * (R() + R() + R() - 1.5) * 1.15;
  const fas = (q.fascicles === 3 ? THREE : ONE).map((f) => ({ ...f, p: f.p + seed * 0.7 })); const areas = fas.map((f) => Math.PI * f.rx * f.ry); const um2 = areas.reduce((a, b) => a + b, 0); const area = um2 / 1e6;
  const caps: Spot[] = []; const all: Fib[] = []; const D0 = q.density ?? NORMAL; const room = 0.965 - 0.17 * (q.edema ?? 0);
  const rhoOf = (f: Fas, x: number, y: number) => { const u = (x - f.x) / f.rx, v = (y - f.y) / f.ry; return Math.hypot(u, v) / rim(f, Math.atan2(v, u)); };
  fas.forEach((f, i) => {
    const nc = Math.max(1, Math.round(areas[i] / 9500)); for (let j = 0; j < nc; j++) { const t = (j / nc) * TAU + R(), p = nc === 1 ? 0.1 : 0.3 + R() * 0.45; caps.push({ x: f.x + Math.cos(t) * p * f.rx, y: f.y + Math.sin(t) * p * f.ry, r: 4 + R() * 1.6, h: R(), t: R() * 3 }); }
    const n = Math.round((D0 * areas[i]) / 1e6); const sizes = Array.from({ length: n }, () => (q.baby ? clamp(g(2.9, 0.8), 1.8, 4.6) : R() < 0.42 ? clamp(g(9.8, 1.9), 7.1, 13.5) : clamp(g(4.1, 1.3), 2.2, 6.9)) / 2).sort((a, b) => b - a);
    const mine: Fib[] = [];
    for (const r of sizes) for (let k = 0; k < 46; k++) { const t = R() * TAU, p = Math.sqrt(R()) * room; const ed = rim(f, t); const x = f.x + Math.cos(t) * p * f.rx * ed, y = f.y + Math.sin(t) * p * f.ry * ed; const rho = rhoOf(f, x, y); if (rho > room - r / f.ry) continue; const gap = k < 30 ? 1.2 : 0.35;
      if (mine.some((o) => Math.abs(o.x - x) < o.r + r + gap && Math.hypot(o.x - x, o.y - y) < o.r + r + gap) || caps.some((c) => Math.hypot(c.x - x, c.y - y) < c.r * (1.5 + 0.5 * (q.wallCap ?? 0)) + r + 1)) continue; const gr = clamp(0.62 + (R() - 0.5) * 0.12, 0.54, 0.7); mine.push({ x, y, r, a: r * gr, e: 1 + R() * 0.16, t: R() * 3.14, f: i, h: R(), k: 'ok', rings: 0, rho }); break; }
    all.push(...mine);
  });
  // who is lost: exact numbers, ranked by chance, place and size
  const order = [0, 1, 2].map((i) => [1, 0.1, 0.55][(i + seed) % 3]); const phi = seed * 1.7;
  const spread = q.spread ?? 'even'; const w = spread === 'even' ? 0 : 0.78; const bias = q.bias ?? 0;
  const score = (o: Fib) => { const f = fas[o.f]; const th = Math.atan2(o.y - f.y, o.x - f.x); const field = spread === 'fascicle' && fas.length > 1 ? order[o.f] : 0.5 + 0.5 * Math.sin(th - phi + o.rho * 1.3); return o.h * (1 - w) + field * w + bias * (o.r * 2 >= CUT ? 0.45 : 0); };
  const ranked = [...all].sort((a, b) => score(b) - score(a)); const lost = Math.round(clamp(q.loss ?? 0, 0, 1) * all.length); const gone = ranked.slice(0, lost); let live = ranked.slice(lost);
  const by = (l: Fib[], s: number) => [...l].sort((a, b) => hash(a.h, s) - hash(b.h, s)); const share = (l: Fib[], k: number | undefined) => Math.round(clamp(k ?? 0, 0, 1) * l.length);
  const debris = by(gone, 3).slice(0, share(gone, q.active)).map((o) => ({ ...o, k: 'debris' as const, a: 0, r: o.r * 0.96 }));
  const rest = by(gone, 3).slice(debris.length); const sites = rest.slice(0, share(rest, (q.sprout ?? 0) * 0.5));
  live = live.map((o) => ({ ...o })); const big = live.filter((o) => o.r * 2 > 3.6);
  const free = (o: { x: number; y: number }, me?: Fib) => { let m = 99; for (const u of live) if (u !== me) m = Math.min(m, Math.hypot(u.x - o.x, u.y - o.y) - u.r - u.rings * 1.35); for (const u of debris) m = Math.min(m, Math.hypot(u.x - o.x, u.y - o.y) - u.r); for (const c of caps) m = Math.min(m, Math.hypot(c.x - o.x, c.y - o.y) - c.r * 1.4); return m; };
  for (const o of by(big, 5).slice(0, share(big, q.giant))) { o.k = 'giant'; o.r = clamp(free(o, o) - 0.5, o.r, 14); o.a = o.r * 0.93; }
  for (const o of by(big, 6).slice(0, share(big, q.tom))) if (o.k === 'ok') { o.k = 'tom'; const a = o.a * 0.7; o.r = clamp(free(o, o) - 0.4, o.r, o.r * 1.75); o.a = Math.min(a, o.r * 0.36); }
  for (const o of by(big, 7).slice(0, share(big, q.bare))) if (o.k === 'ok') { o.k = 'bare'; o.r = o.a * 1.12; o.a = o.r * 0.94; }
  for (const o of by(big, 8).slice(0, share(big, q.thin))) if (o.k === 'ok') { o.k = 'thin'; const k = 0.78 + o.h * 0.1; o.r = o.a / k * 1.04; o.a = o.r * k; }
  for (const o of by(big, 9).slice(0, share(big, q.bulb))) { const room2 = Math.floor((free(o, o) - o.r - 0.5) / 1.35); o.rings = Math.max(0, Math.min(room2, 2 + Math.round(o.h * ((q.layers ?? 4) - 1)))); }
  const sprouts: Fib[] = []; sites.forEach((s, i) => { const n = 3 + Math.floor(hash(s.h, 21) * 3); for (let j = 0; j < n; j++) { const r = 1.15 + hash(s.h, j, 22) * 0.75; const t = (j / n) * TAU + s.h * 6, d = n === 3 ? 2.2 : 2.9; const p = { ...s, x: s.x + Math.cos(t) * d, y: s.y + Math.sin(t) * d, r, a: r * 0.72, k: 'sprout' as const, site: i, h: hash(s.h, j, 23) }; if (free(p) > r + 0.3) sprouts.push(p); } });
  const fibs = [...live, ...debris, ...sprouts];
  // everything else settles into the free space
  const taken: Spot[] = [];
  const put = (n: number, r0: number, r1: number, s: number, near?: Spot[]): Spot[] => { const Q = rng(seed * 17 + s); const out: Spot[] = []; for (let i = 0, tries = 0; out.length < n && tries < n * 34; tries++) { const f = fas[i % fas.length]; const r = r0 + Q() * (r1 - r0); let x: number, y: number; const c = near?.length ? near[Math.floor(Q() * near.length)] : undefined; if (c && Q() < 0.7) { const t = Q() * TAU; x = c.x + Math.cos(t) * (c.r + r + 1); y = c.y + Math.sin(t) * (c.r + r + 1); } else { const t = Q() * TAU, p = Math.sqrt(Q()) * 0.94; x = f.x + Math.cos(t) * p * f.rx; y = f.y + Math.sin(t) * p * f.ry; }
      const t2 = Q() * 3.14, h = Q(); if (!fas.some((u) => rhoOf(u, x, y) < 0.965 - r / u.ry)) continue; if (fibs.some((o) => Math.hypot(o.x - x, o.y - y) < o.r + o.rings * 1.35 + r * 0.92 + 0.3) || taken.some((o) => Math.hypot(o.x - x, o.y - y) < o.r + r) || caps.some((o) => Math.hypot(o.x - x, o.y - y) < o.r + r)) continue; const sp = { x, y, r, h, t: t2 }; out.push(sp); taken.push(sp); i++; } return out; };
  const foam = put(Math.round((q.foam ?? 0) * 46), 5.5, 9, 1); const amy = put(Math.round((q.amyloid ?? 0) * 15), 5, 13, 2, caps); const cells = put(Math.round((q.cuff ?? 0) * 46), 2.5, 3, 3, caps);
  const nuclei = put(Math.round(area * 1600), 1.5, 2.1, 4); const remak = put(Math.round(area * 3300 * (1 - 0.75 * (q.tender ?? 0))), 1.5, 2.3, 5);
  const s = q.art ?? 0; const art = q.fascicles === 3 ? [{ x: 262, y: 198, r: 15, wall: 9, state: s }, { x: 322, y: 158, r: 8, wall: 4, state: s === 3 || s === 2 ? 1 : s === 4 ? 4 : 0 }] : [{ x: 330, y: 238, r: 9, wall: 5, state: s }];
  const out: Nerve = { fas, fibs, lost, start: all.length, area, caps, remak, nuclei, amy, foam, cells, art, recipe: q, seed }; if (memo.size > 40) memo.delete(memo.keys().next().value as string); memo.set(id, out); return out;
}

/** What a count of the picture gives. */
export function count(n: Nerve) {
  const m = n.fibs.filter((f) => f.k !== 'debris' && f.k !== 'bare'); const g = m.filter((f) => f.k !== 'sprout'); const big = m.filter((f) => f.r * 2 >= CUT).length;
  const per = (v: number) => Math.round(v / n.area / 10) * 10;
  return { fibers: m.length, density: per(m.length), lostPct: pctLoss(n.fibs.filter((f) => f.k !== 'debris' && f.k !== 'sprout').length, n.start), large: big, small: m.length - big, meanG: g.length ? g.reduce((s, f) => s + f.a / f.r, 0) / g.length : 0, clusters: new Set(n.fibs.filter((f) => f.k === 'sprout').map((f) => f.site)).size, debris: n.fibs.filter((f) => f.k === 'debris').length, thin: n.fibs.filter((f) => f.k === 'thin' || f.k === 'bare').length, bulbs: n.fibs.filter((f) => f.rings > 1).length, tom: n.fibs.filter((f) => f.k === 'tom').length };
}
/** Fibers by outer diameter, one bar per micrometer from 1 to 15. */
export function sizes(n: Nerve) { const b = Array.from({ length: 15 }, () => 0); for (const f of n.fibs) if (f.k !== 'debris' && f.k !== 'bare') b[Math.round(clamp(f.r * 2, 1, 15)) - 1]++; return b; }
export const perMm2 = (n: number, areaUm2: number) => (areaUm2 > 0 ? (n / areaUm2) * 1e6 : 0);
export const pctLoss = (now: number, normal: number) => (normal > 0 ? clamp((1 - now / normal) * 100, 0, 100) : 0);

/** The reading that the numbers of a nerve support. */
export function reading(n: Nerve): { title: string; lines: string[]; tone: 'ok' | 'warn' | 'stop' } {
  const c = count(n); const lines: string[] = []; const total = Math.max(1, c.fibers); const thin = c.thin / total, bulb = c.bulbs / total;
  const amount = c.lostPct < 8 ? 'no clear loss' : c.lostPct < 30 ? 'mild loss' : c.lostPct < 60 ? 'moderate loss' : 'severe loss';
  lines.push(`${Math.round(c.lostPct)}% of the original fibers are gone: ${amount}.`);
  if (c.debris >= 4) lines.push(`${c.debris} fibers are breaking down now: the process is active.`); if (c.clusters >= 2) lines.push(`${c.clusters} clusters of sprouts: axons were lost and are growing back, which takes months.`);
  if (thin > 0.1) lines.push('Large axons in thin or no myelin: myelin was stripped and is being replaced.'); if (bulb > 0.08) lines.push('Onion bulbs: many rounds of stripping and wrapping.'); if (c.tom >= 4) lines.push('Thick sausage-like myelin with squeezed axons: tomacula.');
  const axonal = c.lostPct >= 8 || c.clusters >= 2 || c.debris >= 4, myelin = thin > 0.1 || bulb > 0.08 || c.tom >= 4;
  const title = myelin && c.lostPct >= 30 ? 'Demyelinating neuropathy with axon loss' : myelin ? 'Demyelinating pattern' : axonal ? `Axonal neuropathy, ${c.debris >= 4 ? 'active' : c.clusters >= 2 ? 'chronic, with regrowth' : 'quiet'}` : 'Within normal limits';
  return { title, lines, tone: myelin && c.lostPct >= 30 ? 'stop' : myelin || axonal ? 'warn' : 'ok' };
}

/* g-ratio and speed */
export const gRatio = (axon: number, fiber: number) => (fiber > 0 ? clamp(axon / fiber, 0, 1) : 0);
/** Relative speed at a fixed fiber width (Rushton): g times the root of minus ln g, scaled to 1 at its peak, g = 0.607. */
export const relSpeed = (g: number) => { const q = clamp(g, 0.0001, 0.9999); return (q * Math.sqrt(-Math.log(q))) / (Math.exp(-0.5) * Math.SQRT1_2); };
export const G_BEST = Math.exp(-0.5);
/** Speed in m/s: 5.7 per micrometer for large fibers, 4.6 for smaller ones (cat, Arbuthnott 1980), times the g-ratio factor. */
export const speed = (fiber: number, g: number) => (fiber >= 11 ? 5.7 : 4.6) * Math.max(0, fiber) * relSpeed(g);
export const gBand = (g: number) => (g < 0.5 ? 'thick' : g <= 0.7 ? 'normal' : g <= 0.9 ? 'thin' : 'bare') as 'thick' | 'normal' | 'thin' | 'bare';

/* skin: epidermal nerve fibers per mm at the distal leg, Lauria 2010: [age from, women 5th centile, women median, men 5th, men median] */
export const IENF: [number, number, number, number, number][] = [[20, 8.4, 13.5, 6.1, 10.9], [30, 7.1, 12.4, 5.2, 10.3], [40, 5.7, 11.2, 4.4, 9.6], [50, 4.3, 9.8, 3.5, 8.9], [60, 3.2, 8.7, 2.8, 8.3], [70, 2.2, 7.6, 2.1, 7.7], [80, 1.6, 6.8, 1.7, 7.2]];
export type Sex = 'f' | 'm';
export function ienf(age: number, sex: Sex) { const i = clamp(Math.floor(age / 10) - 2, 0, IENF.length - 1); const r = IENF[i]; return sex === 'f' ? { low: r[1], mid: r[2] } : { low: r[3], mid: r[4] }; }
export const linear = (fibers: number, mm: number) => (mm > 0 ? fibers / mm : 0);
/** One skin section: its length in mm and every nerve profile, with how each one counts. */
export interface Thread { x: number; kind: 'cross' | 'branch' | 'fragment' | 'dermal'; h: number; n: number }
export function skinSection(density: number, seed: number, mm = 1.2) { const R = rng(seed * 13 + 5); const n = Math.max(0, Math.round(density * mm + (R() - 0.5) * 2)); const xs: number[] = []; const gap = Math.min(20, 250 / Math.max(1, n + 7)); const spot = () => { for (let i = 0; i < 300; i++) { const x = 18 + R() * 324; if (xs.every((o) => Math.abs(o - x) > gap)) { xs.push(x); return x; } } const x = 18 + R() * 324; xs.push(x); return x; };
  const out: Thread[] = []; for (let i = 0; i < n; i++) out.push({ x: spot(), kind: R() < 0.25 ? 'branch' : 'cross', h: R(), n: 1 }); for (let i = 0; i < 2 + (seed % 2); i++) out.push({ x: spot(), kind: 'fragment', h: R(), n: 0 }); for (let i = 0; i < 3; i++) out.push({ x: spot(), kind: 'dermal', h: R(), n: 0 }); return { mm, threads: out, n }; }

/* teased fiber: pieces of sheath along 1,440 units */
export type Tease = 'normal' | 'segmental' | 'repaired' | 'wallerian' | 'regrown' | 'tomacula' | 'loops';
export interface Piece { x0: number; x1: number; k: 'full' | 'bare' | 'thin' | 'ball'; r: number; a: number; h: number }
export const TL = 1440;
export function teased(kind: Tease, seed = 1): Piece[] {
  const R = rng(seed * 41 + 3); const out: Piece[] = []; let x = 0; const r = 8.6, a = 5.2; const add = (len: number, k: Piece['k'], rr: number, aa: number, gap = 5) => { out.push({ x0: x, x1: Math.min(TL, x + len), k, r: rr, a: aa, h: R() }); x += len + gap; };
  const off = Math.floor(R() * 2); for (let i = 0; x < TL; i++) { const L = 168 + R() * 22; const hit = (i + off) % 3 === 1;
    if (kind === 'wallerian') { const l = 7 + R() * 26; add(l, 'ball', 3.5 + R() * 6, 0, 2 + R() * (i % 6 === 5 ? 26 : 5)); }
    else if (kind === 'regrown') add(50 + R() * 16, 'thin', 6.4, 4.9, 4);
    else if (kind === 'segmental' && hit) add(L, 'bare', 5.4, 5, 2);
    else if (kind === 'repaired' && hit) { const n = 3; for (let j = 0; j < n; j++) add(L / n - 5 + R() * 6, 'thin', 6.3, 5.1, 4); }
    else if (kind === 'loops') add(L, 'full', r, a, 13);
    else add(L, 'full', r, a, 5); }
  return out.filter((p) => p.x1 > p.x0);
}
/** Sheath swelling of a tomaculous internode at position x: a factor on the radius. */
export const sausage = (p: Piece, x: number) => { const c = p.x0 + (p.x1 - p.x0) * (0.3 + 0.4 * p.h), d = (x - c) / 30; return 1 + 1.15 * Math.exp(-d * d * d * d); };
/** A tray of teased fibers as in a report: how many of each kind. */
export function tray(mix: Partial<Record<Tease, number>>, n: number, seed: number): Tease[] { const keys = Object.keys(mix) as Tease[]; const out: Tease[] = []; for (const k of keys) for (let i = 0; i < Math.round((mix[k] ?? 0) * n) && out.length < n; i++) out.push(k); while (out.length < n) out.push('normal'); return out.map((k, i) => [hash(i + 1, seed), k] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1]); }

/* vessel hunt: 16 cutting levels along the nerve, one or two short lesions */
export const LEVELS = 16;
export function lesions(seed: number) { const R = rng(seed * 23 + 11); R(); const w = 2 + Math.floor(R() * 2); const c = 1 + Math.floor(R() * (LEVELS - w - 2)); const two = R() < 0.35; const c2 = (c + w + 4 + Math.floor(R() * 4)) % (LEVELS - 2); const s: (0 | 1 | 2 | 3)[] = Array.from({ length: LEVELS }, () => 0); for (let i = 0; i < w; i++) s[c + i] = 2; for (const i of [c - 1, c + w]) if (s[i] === 0) s[i] = 1; if (two && s[c2] === 0) s[c2] = 3; return { levels: s, width: w, at: c }; }
/** Chance that a set of levels meets a lesion of width w placed anywhere along the nerve. */
export function hitChance(cuts: number[], w: number) { const W = Math.round(clamp(w, 1, LEVELS)); const starts = LEVELS - W + 1; let hit = 0; for (let s = 0; s < starts; s++) if (cuts.some((c) => c >= s && c < s + W)) hit++; return starts > 0 ? hit / starts : 0; }
/** Definite needs wall inflammation plus damage; probable needs inflammation plus a predictor. */
export const vascCall = (o: { wall: boolean; damage: boolean; around: boolean; predictors: number }) => (o.wall && o.damage ? 'definite' : o.around && o.predictors > 0 ? 'probable' : o.around ? 'inflammation only' : 'not shown');

/* planner */
export type Pace = 'days' | 'months' | 'years'; export type Shape = 'length' | 'multi' | 'proximal'; export type Emg = 'axonal' | 'myelin';
export type Flag = 'family' | 'igm' | 'lambda' | 'auton' | 'patch' | 'tremor' | 'pain' | 'sugar';
export type Dx = 'gbs' | 'cidp' | 'node' | 'vasc' | 'attr' | 'leprosy' | 'cmt' | 'mag' | 'poems' | 'diab';
export const DXS: Dx[] = ['gbs', 'cidp', 'node', 'vasc', 'attr', 'leprosy', 'cmt', 'mag', 'poems', 'diab'];
export function rankNerve(q: { pace: Pace; shape: Shape; emg: Emg; flags: Flag[]; child: boolean }): { id: Dx; score: number }[] {
  const has = (f: Flag) => q.flags.includes(f); const P = (d: number, m: number, y: number) => (q.pace === 'days' ? d : q.pace === 'months' ? m : y), S = (l: number, m: number, p: number) => (q.shape === 'length' ? l : q.shape === 'multi' ? m : p), E = (a: number, m: number) => (q.emg === 'axonal' ? a : m); const if_ = (f: Flag, v: number) => (has(f) ? v : 0);
  const s: Record<Dx, number> = {
    gbs: P(6, -4, -8) + S(0, -2, 3) + E(1, 2) - if_('family', 3),
    cidp: P(-3, 4, 1) + S(-1, 1, 4) + E(-3, 4) - if_('family', 3) - if_('igm', 2) - if_('lambda', 1) - if_('auton', 2) - if_('tremor', 1),
    node: P(1, 3, -1) + S(1, -2, 3) + E(-1, 3) + if_('tremor', 5) - if_('family', 2) - if_('igm', 2),
    vasc: P(2, 4, -2) + S(-1, 6, -1) + E(3, -4) + if_('pain', 3) - if_('family', 2),
    attr: P(-5, 2, 3) + S(3, -2, 0) + E(3, -1) + if_('auton', 5) + if_('family', 2) + if_('pain', 1) - (q.child ? 8 : 0),
    leprosy: P(-3, 1, 3) + S(-2, 4, -2) + E(2, -1) + if_('patch', 7) - if_('family', 1),
    cmt: P(-8, -3, 5) + S(3, -3, 1) + E(0, 3) + if_('family', 5) + (q.child ? 4 : 0) - if_('pain', 1) - if_('igm', 3) - if_('lambda', 3) - if_('auton', 2),
    mag: P(-5, 1, 3) + S(3, -3, -1) + E(-3, 3) + if_('igm', 6) + if_('tremor', 1) - (q.child ? 8 : 0),
    poems: P(-2, 3, -1) + S(2, -3, 2) + E(-1, 3) + if_('lambda', 7) + if_('pain', 1) - (q.child ? 8 : 0),
    diab: P(-3, 1, 3) + S(4, -1, -1) + E(3, -1) + if_('sugar', 4) + if_('pain', 1) - (has('sugar') ? 0 : 4),
  };
  return DXS.map((id) => ({ id, score: s[id] })).sort((a, b) => b.score - a.score || DXS.indexOf(a.id) - DXS.indexOf(b.id));
}

/* onion maker: a teaching clock. One round of stripping and repair lasts ROUND months. */
export const ROUND = 6;
/** Axon survival per round is set so that 12 rounds leave 3,269 of 7,000 fibers, the mean density in 24 biopsies of CMT1A (Wu 2017). */
export const KEEP = Math.pow(3269 / NORMAL, 1 / 12);
/** State of one large fiber after t months; calm = month in which the disease is stopped, or null. */
export function onion(t: number, calm: number | null = null) {
  const time = Math.max(0, Number.isFinite(t) ? t : 0); const end = calm === null ? time : Math.min(time, Math.ceil(Math.max(0, calm) / ROUND) * ROUND); const rounds = Math.floor(end / ROUND + 1e-9); const p = end / ROUND - rounds; const resting = calm !== null && time >= end && p < 1e-6;
  const phase: 'whole' | 'strip' | 'bare' | 'wrap' | 'rest' = resting || p < 1e-6 ? (rounds ? 'rest' : 'whole') : p < 0.3 ? 'strip' : p < 0.5 ? 'bare' : 'wrap';
  const full = rounds ? 0.78 : 0.6, next = 0.78; const g = phase === 'strip' ? full + (1 - full) * (p / 0.3) : phase === 'bare' ? 1 : phase === 'wrap' ? 1 - (1 - next) * ((p - 0.5) / 0.5) : full;
  const layers = Math.min(9, rounds ? 1 + Math.floor(rounds * 0.7) : 0) + (phase === 'wrap' && rounds < 12 ? 1 : 0); const axon = 6; const fiber = axon / g; const ms = g > 0.97 ? 0 : speed(fiber, g);
  return { rounds, phase, g, layers, fiber, axon, ms, left: 100 * Math.pow(KEEP, rounds + (phase === 'whole' || phase === 'rest' ? 0 : p)) };
}

/* name the cause: a recipe per disease, varied a little by the seed */
export type Cause = 'normal' | 'baby' | 'axon' | 'regen' | 'cmt1a' | 'cidp' | 'hnpp' | 'vasc' | 'amyloid' | 'leprosy' | 'gan' | 'mld' | 'diab';
export const CAUSES: Record<Cause, { recipe: Recipe; near: Cause[] }> = {
  normal: { recipe: {}, near: ['regen', 'baby', 'diab', 'cidp'] }, baby: { recipe: { baby: true, density: 22000 }, near: ['normal', 'regen', 'mld', 'cmt1a'] },
  axon: { recipe: { loss: 0.45, active: 0.75 }, near: ['vasc', 'regen', 'hnpp', 'amyloid'] }, regen: { recipe: { loss: 0.6, sprout: 0.8 }, near: ['cmt1a', 'diab', 'axon', 'cidp'] },
  cmt1a: { recipe: { loss: 0.52, bulb: 0.85, layers: 6, thin: 0.5, sprout: 0.1 }, near: ['cidp', 'regen', 'hnpp', 'gan'] }, cidp: { recipe: { loss: 0.2, spread: 'fascicle', fascicles: 3, thin: 0.6, bare: 0.18, bulb: 0.28, layers: 3, cuff: 0.35, edema: 0.35 }, near: ['cmt1a', 'vasc', 'amyloid', 'hnpp'] },
  hnpp: { recipe: { loss: 0.12, tom: 0.34, thin: 0.22 }, near: ['cmt1a', 'cidp', 'axon', 'gan'] }, vasc: { recipe: { loss: 0.5, spread: 'fascicle', fascicles: 3, active: 0.55, art: 2 }, near: ['cidp', 'amyloid', 'leprosy', 'axon'] },
  amyloid: { recipe: { loss: 0.6, bias: -0.5, amyloid: 0.8, art: 4, tender: 0.8 }, near: ['cidp', 'diab', 'vasc', 'leprosy'] }, leprosy: { recipe: { loss: 0.8, foam: 0.85, cuff: 0.5 }, near: ['mld', 'vasc', 'amyloid', 'cidp'] },
  gan: { recipe: { loss: 0.35, giant: 0.34, thin: 0.15 }, near: ['cmt1a', 'hnpp', 'mld', 'cidp'] }, mld: { recipe: { loss: 0.3, thin: 0.6, granules: 0.8, foam: 0.2 }, near: ['leprosy', 'cidp', 'cmt1a', 'gan'] },
  diab: { recipe: { loss: 0.5, wallCap: 1, sprout: 0.35, tender: 0.7 }, near: ['regen', 'amyloid', 'axon', 'normal'] },
};
const ORDER = Object.keys(CAUSES) as Cause[];
/** Case number n: every 13 cases show each cause once, in a new order. */
export function causeCase(n: number): { id: Cause; recipe: Recipe; options: Cause[] } {
  const k = Math.max(0, Math.floor(n)); const lap = Math.floor(k / ORDER.length); const deck = [...ORDER].sort((a, b) => hash(ORDER.indexOf(a) + 1, lap, 5) - hash(ORDER.indexOf(b) + 1, lap, 5)); const id = deck[k % deck.length]; const { recipe, near } = CAUSES[id];
  const r: Recipe = { ...recipe }; if (r.loss) r.loss = clamp(r.loss + (hash(k + 1, 2) - 0.5) * 0.14, 0.05, 0.85); const drop = Math.floor(hash(k + 1, 3) * 4); const options = [id, ...near.filter((_, i) => i !== drop)].sort((a, b) => hash(ORDER.indexOf(a) + 1, k, 9) - hash(ORDER.indexOf(b) + 1, k, 9)); return { id, recipe: r, options };
}
/** A person for the skin count: age, sex, and a density drawn round or below the median. */
export function skinCase(seed: number) { const sex: Sex = hash(seed, 1) < 0.5 ? 'f' : 'm'; const age = 21 + Math.floor(hash(seed, 2) * 66); const nn = ienf(age, sex); const sick = hash(seed, 3) < 0.55; const density = sick ? nn.low * (0.2 + 0.6 * hash(seed, 4)) : nn.low + (nn.mid - nn.low) * (0.35 + 0.8 * hash(seed, 4)); return { sex, age, density, norm: nn }; }

const base = nerve({}, 1), half = nerve({ loss: 0.5 }, 1);
export const TESTS: SelfTest[] = [
  ['pn: g-ratio 6 in 10', gRatio(6, 10), 0.6, 0.001],
  ['pn: g-ratio with no fiber', gRatio(3, 0), 0, 0],
  ['pn: speed peaks at g 0.607', relSpeed(G_BEST), 1, 1e-9],
  ['pn: speed at g 0.9 (0.9 x 0.3246 / 0.4289)', relSpeed(0.9), 0.6811, 0.001],
  ['pn: 12 um fiber at the best g', speed(12, G_BEST), 68.4, 0.01],
  ['pn: 350 fibers in 50,000 um2', perMm2(350, 50000), 7000, 0.001],
  ['pn: loss 3198 of 7325', pctLoss(3198, 7325), 56.34, 0.01],
  ['pn: norm, woman 45', ienf(45, 'f').low, 5.7, 0],
  ['pn: norm, man 72', ienf(72, 'm').low, 2.1, 0],
  ['pn: norm, woman 95', ienf(95, 'f').low, 1.6, 0],
  ['pn: 9 fibers in 3 mm', linear(9, 3), 3, 0],
  ['pn: model nerve has 100% of its fibers', count(base).lostPct, 0, 0],
  ['pn: model density near 7,000', count(base).density, 7000, 350],
  ['pn: half the fibers lost', count(half).lostPct, 50, 0.5],
  ['pn: one level, lesion 2 of 16', hitChance([5], 2), 2 / 15, 1e-9],
  ['pn: every other level finds a lesion 2 wide', hitChance([1, 3, 5, 7, 9, 11, 13, 15], 2), 1, 0],
  ['pn: definite needs damage', vascCall({ wall: true, damage: false, around: true, predictors: 0 }) === 'inflammation only' ? 1 : 0, 1, 0],
  ['pn: painful multifocal axonal is vasculitis', rankNerve({ pace: 'months', shape: 'multi', emg: 'axonal', flags: ['pain'], child: false })[0].id === 'vasc' ? 1 : 0, 1, 0],
  ['pn: slow nerves from childhood are CMT', rankNerve({ pace: 'years', shape: 'length', emg: 'myelin', flags: ['family'], child: true })[0].id === 'cmt' ? 1 : 0, 1, 0],
  ['pn: days and proximal is GBS', rankNerve({ pace: 'days', shape: 'proximal', emg: 'myelin', flags: [], child: false })[0].id === 'gbs' ? 1 : 0, 1, 0],
  ['pn: 12 rounds leave 3,269 of 7,000', onion(72).left, 46.7, 0.01],
  ['pn: bare axon has g of 1', onion(0.4 * ROUND).g, 1, 0],
  ['pn: a calmed disease ends its round and rests', onion(40, 14).rounds, 3, 0],
  ['pn: 13 cases show 13 causes', new Set(Array.from({ length: 13 }, (_, i) => causeCase(i).id)).size, 13, 0],
  ['pn: the right answer is among 4 options', Array.from({ length: 40 }, (_, i) => causeCase(i)).filter((c) => c.options.length === 4 && c.options.includes(c.id)).length, 40, 0],
];
