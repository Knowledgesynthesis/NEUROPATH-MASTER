// Copy-number profiles: dots from simulated bins along the chromosomes. Lengths and gene places in megabases, GRCh38, rounded.
import { rng } from '@/lib/skin';
import type { SelfTest } from './clinical/types';
/** chromosome, length, centromere */
export const CHR: [string, number, number][] = [['1', 249, 123], ['2', 242, 94], ['3', 198, 91], ['4', 190, 50], ['5', 182, 49], ['6', 171, 60], ['7', 159, 60], ['8', 145, 45], ['9', 138, 43], ['10', 134, 40], ['11', 135, 53], ['12', 133, 36], ['13', 114, 17], ['14', 107, 17], ['15', 102, 19], ['16', 90, 37], ['17', 83, 25], ['18', 80, 18], ['19', 59, 26], ['20', 64, 28], ['21', 47, 12], ['22', 51, 15], ['X', 156, 61]];
const at: Record<string, number> = {}; let sum = 0; for (const [c, l] of CHR) { at[c] = sum; sum += l; }
export const TOTAL = sum; export const START = at;
export const GENES: Record<string, [string, number]> = { MYCN: ['2', 16], GLI2: ['2', 121], PDGFRA: ['4', 54], KIT: ['4', 55], TERT: ['5', 1.3], MYB: ['6', 135], EGFR: ['7', 55], CDK6: ['7', 92.6], MET: ['7', 117], BRAF: ['7', 141], MYBL1: ['8', 66.6], MYC: ['8', 128], CDKN2A: ['9', 22], PTCH1: ['9', 95.5], PTEN: ['10', 88], CCND2: ['12', 4.3], CDK4: ['12', 58], MDM2: ['12', 69], RB1: ['13', 48], TP53: ['17', 7.7], NF1: ['17', 31], PPM1D: ['17', 60.6], C19MC: ['19', 53.7], SMARCB1: ['22', 24], NF2: ['22', 29.6] };
/** v is log2 of copies over 2: one copy lost is -1 in pure tumor; purity shrinks it */
export interface Seg { chr: string; arm?: 'p' | 'q'; from?: number; to?: number; copies: number }
export const log2of = (copies: number, purity: number) => Math.log2(Math.max(0.06, (copies * purity + 2 * (1 - purity)) / 2));
export const span = (s: Seg): [number, number] => { const c = CHR.find((x) => x[0] === s.chr) ?? CHR[0]; return [s.from ?? (s.arm === 'q' ? c[2] : 0), s.to ?? (s.arm === 'p' ? c[2] : c[1])]; };
/** small change around a gene: amplification or a deep deletion */
export const focal = (gene: string, copies: number, half = 1.6): Seg => ({ chr: GENES[gene][0], from: GENES[gene][1] - half, to: GENES[gene][1] + half, copies });
export interface Bin { g: number; chr: string; y: number }
export function bins(segs: Seg[], purity = 0.75, seed = 1, step = 4, sd = 0.09): Bin[] {
  const R = rng(seed); const n = () => (R() + R() + R() + R() - 2) * 1.73 * sd; const out: Bin[] = []; const sp = segs.map((s) => ({ s, r: span(s) }));
  const copies = (c: string, p: number) => { let k = 2; for (const q of sp) if (q.s.chr === c && p >= q.r[0] && p <= q.r[1]) k = q.s.copies; return k; };
  for (const [c, len] of CHR) for (let p = step / 2; p < len; p += step) out.push({ g: at[c] + p, chr: c, y: log2of(copies(c, p), purity) + n() });
  for (const q of sp) if (q.r[1] - q.r[0] < step * 2) for (let i = 0; i < 5; i++) out.push({ g: at[q.s.chr] + q.r[0] + ((q.r[1] - q.r[0]) * (i + 0.5)) / 5, chr: q.s.chr, y: log2of(q.s.copies, purity) + n() });
  return out;
}
export const TESTS: SelfTest[] = [['cnv: two copies read as zero', log2of(2, 0.7), 0, 1e-9], ['cnv: one copy lost, pure', log2of(1, 1), -1, 1e-9], ['cnv: one copy lost, half tumor', log2of(1, 0.5), Math.log2(0.75), 1e-9], ['cnv: 20 copies, 80% tumor', log2of(20, 0.8), Math.log2(8.2), 1e-9], ['cnv: genome length', TOTAL, 3029, 1]];
