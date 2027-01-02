import { field } from '@/micro';
import { STAINS } from '@/micro/stains';
import { count } from '@/micro/tissue';
import { ACT, ACTIONS, DXS, LIST, SEEN, SITES, type Action, type Dx } from './data';

const rng = (seed: number) => { let t = (seed * 2654435761) >>> 0; return () => { t = (t + 0x6d2b79f5) >>> 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; };
/** Chance of each answer in this disease: what is listed is used, the rest follows the background. Stains follow the slide, with a little room for doubt. */
export function chances(d: Dx, a: Action): number[] {
  if (a.dye === 'ki67' && !d.p.ki67) return a.out.map((o) => (o.id === d.ki ? 0.8 : 0.1));
  if (a.dye && a.dye !== 'ki67' && !d.p[a.id]) return d.on.includes(a.id) ? [0.92, 0.08] : [0.04, 0.96];
  const o = d.p[a.id]; if (!o) return a.base;
  const named = a.out.map((x) => o[x.id]); const used = named.reduce((s: number, v) => s + (v ?? 0), 0); const rest = a.base.reduce((s, b, i) => s + (named[i] === undefined ? b : 0), 0);
  const left = Math.max(0, 1 - used); const all = a.out.map((_, i) => (named[i] !== undefined ? (named[i] as number) : rest > 0 ? (left * a.base[i]) / rest : 0)); const t = all.reduce((s, x) => s + x, 0);
  return all.map((v) => v / t);
}
export function ageFit(d: Dx, age: number) {
  const [a, b, c, e] = d.age; if (age < a || age > e) return 0.002; const v = age < b ? 0.25 + (0.75 * (age - a)) / Math.max(0.1, b - a) : age > c ? 0.25 + (0.75 * (e - age)) / Math.max(0.1, e - c) : 1;
  return v / (0.6 * (b - a) + (c - b) + 0.6 * (e - c));
}
const siteFit = (d: Dx, site: string) => d.site[site] ?? 0.004;
export type Who = 'any' | 'adult' | 'child';
export interface Case { seed: number; dx: string; age: number; female: boolean; site: string; slide: string; answers: Record<string, number> }

const weighted = (R: () => number, w: number[]) => { let x = R() * w.reduce((s, v) => s + v, 0); for (let i = 0; i < w.length; i++) { x -= w[i]; if (x < 0) return i; } return Math.max(0, w.length - 1); };
/** Stains that mark clumps or germs, not cells: the table says what they show. */
export const MATTER = ['gms', 'tau', 'abeta', 'asyn', 'prp', 'toxo', 'bcat'];
/** Share of the abnormal cells that carry a stain on this very slide (for ATRX and INI1: that kept it). */
export function shareOf(d: Dx, slide: string, seed: number, dye: string): number {
  const f = field(slide, seed); const n: Record<string, number> = {}; for (const c of f.cells) if (d.cells.test(c.k.name)) n[c.k.name] = (n[c.k.name] ?? 0) + 1;
  if (dye === 'ki67') return count(f, STAINS.ki67, Object.keys(n)).share; const big = Object.keys(n).filter((k) => n[k] > 15); if (!big.length) return 0;
  return Math.max(...big.map((k) => count(f, STAINS[dye], [k]).share));
}
export const kiBand = (s: number) => (s < 0.05 ? 'low' : s <= 0.2 ? 'mid' : 'high');
export const LOST = ['atrx', 'ini1'];
/** Is the stain on (for ATRX and INI1: lost)? Read off the slide, or from the table for clumps and germs. */
export function onSlide(d: Dx, slide: string, seed: number, a: Action): boolean {
  if (MATTER.includes(a.id) || d.cells.source === '$^') return d.on.includes(a.id); const s = shareOf(d, slide, seed, a.dye ?? a.id); return LOST.includes(a.id) ? s < 0.5 : s >= 0.25;
}
/** The result in words, read off the slide. */
export function line(c: Case, id: string): string {
  const a = ACT[id]; const o = a.out[c.answers[id]]; if (!a.dye || id === 'ki67' || MATTER.includes(id) || LOST.includes(id) || o.id === 'off') return o.say;
  const s = shareOf(DXS[c.dx], c.slide, c.seed, a.dye); return s < 0.6 ? `Patchy: only part of the abnormal cells carry it.` : o.say;
}
export function unknown(seed: number, who: Who = 'any', force?: string): Case {
  const R = rng(seed); const pool = LIST.filter((d) => (who === 'any' ? true : who === 'adult' ? d.adult : d.child));
  const d = force ? DXS[force] : pool[weighted(R, pool.map((x) => x.w))]; const [a, b, c, e] = d.age; let age = 0;
  for (let i = 0; i < 60; i++) { const u = R(); age = u < 0.12 ? a + R() * (b - a) : u > 0.9 ? c + R() * (e - c) : b + R() * (c - b); if (who === 'adult' ? age >= 18 : who === 'child' ? age < 18 : true) break; }
  if (who === 'adult') age = Math.max(18, age); if (who === 'child') age = Math.min(17, age);
  age = age < 2 ? Math.max(0.5, Math.round(age * 2) / 2) : Math.floor(age); const female = R() < d.f;
  const keys = Object.keys(d.site); const site = keys[weighted(R, keys.map((k) => d.site[k]))]; const slide = d.slides[Math.floor(R() * d.slides.length)];
  const answers: Record<string, number> = {};
  const reads = ['low', 'high', 'extra'];
  for (const x of ACTIONS) answers[x.id] = x.group === 'read' ? x.out.findIndex((o) => o.id === SEEN[slide][reads.indexOf(x.id)]) : x.dye && x.dye !== 'ki67' ? (onSlide(d, slide, seed, x) ? 0 : 1) : x.dye === 'ki67' ? x.out.findIndex((o) => o.id === (d.cells.source === '$^' ? 'low' : kiBand(shareOf(d, slide, seed, 'ki67')))) : weighted(R, chances(d, x));
  return { seed, dx: d.id, age, female, site, slide, answers };
}
/** Odds of every disease from age, sex, site and what has been seen so far. */
export function odds(c: Pick<Case, 'age' | 'female' | 'site'>, known: Record<string, number>): { id: string; p: number }[] {
  const raw = LIST.map((d) => { let l = Math.log(d.w) + Math.log(ageFit(d, c.age)) + Math.log(c.female ? d.f : 1 - d.f) + Math.log(siteFit(d, c.site)); for (const k of Object.keys(known)) l += Math.log(Math.max(0.0015, chances(d, ACT[k])[known[k]] ?? 0.0015)); return { id: d.id, l }; });
  const top = Math.max(...raw.map((r) => r.l)); const e = raw.map((r) => ({ id: r.id, p: Math.exp(r.l - top) })); const t = e.reduce((s, r) => s + r.p, 0);
  return e.map((r) => ({ id: r.id, p: r.p / t })).sort((x, y) => y.p - x.p);
}
const entropy = (p: number[]) => -p.reduce((s, v) => s + (v > 1e-9 ? v * Math.log2(v) : 0), 0);
/** Expected information (bits) from one more look, given the odds now. */
export function gain(now: { id: string; p: number }[], a: Action) {
  const live = now.filter((x) => x.p > 1e-5); const h0 = entropy(live.map((x) => x.p)); let h = 0; const c = live.map((x) => chances(DXS[x.id], a));
  for (let o = 0; o < a.out.length; o++) { const j = live.map((x, i) => x.p * c[i][o]); const po = j.reduce((s, v) => s + v, 0); if (po > 1e-9) h += po * entropy(j.map((v) => v / po)); }
  return Math.max(0, h0 - h);
}
/** What is still open, best first, by information for its cost. */
export function best(now: { id: string; p: number }[], known: Record<string, number>, n = 3) {
  return ACTIONS.filter((a) => known[a.id] === undefined).map((a) => { const bits = gain(now, a); return { a, bits, per: bits / (0.6 + a.cost) }; }).sort((x, y) => y.per - x.per).slice(0, n);
}
/** Three next steps from other diseases plus the right one, in seeded order. */
export function steps(c: Case) {
  const R = rng(c.seed + 901); const me = DXS[c.dx]; const near = odds(c, {}).filter((o) => o.id !== me.id).slice(0, 8).map((o) => DXS[o.id]);
  const pick: Dx[] = []; while (pick.length < 3 && near.length) pick.push(near.splice(Math.floor(R() * near.length), 1)[0]);
  return [me, ...pick].map((d) => ({ d, k: R() })).sort((x, y) => x.k - y.k).map((x) => x.d);
}
/** A careful player: always takes the best look, stops when sure. Used to test the desk. */
export function play(c: Case, limit = 14, sure = 0.93) {
  const known: Record<string, number> = {}; let now = odds(c, known); let n = 0, cost = 0;
  while (n < limit && now[0].p < sure) { const b = best(now, known, 1)[0]; if (!b) break; known[b.a.id] = c.answers[b.a.id]; cost += b.a.cost; now = odds(c, known); n++; }
  return { guess: now[0].id, right: now[0].id === c.dx, n, cost };
}
export const siteName = (id: string) => SITES[id]?.name ?? id;
