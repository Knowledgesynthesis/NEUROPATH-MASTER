import { Build, type Field } from './tissue';
import { CORE, type Tissue } from './recipes/core';
import { TISSUES_NB } from './recipes/nb';
import { TISSUES_BN } from './recipes/bn';
import { TISSUES_IO } from './recipes/io';
import { TISSUES_PT } from './recipes/pt';
import { TISSUES_GA } from './recipes/ga';
import { TISSUES_GP } from './recipes/gp';
import { TISSUES_GC } from './recipes/gc';
import { TISSUES_GN } from './recipes/gn';
import { TISSUES_EP } from './recipes/ep';
import { TISSUES_EM } from './recipes/em';
import { TISSUES_MN } from './recipes/mn';
import { TISSUES_SE } from './recipes/se';
import { TISSUES_NV } from './recipes/nv';
import { TISSUES_LY } from './recipes/ly';
import { TISSUES_WM } from './recipes/wm';
import { TISSUES_DG } from './recipes/dg';
import { TISSUES_IX } from './recipes/ix';
import { TISSUES_VS } from './recipes/vs';
import { TISSUES_TR } from './recipes/tr';
import { TISSUES_PD } from './recipes/pd';
import { TISSUES_MU } from './recipes/mu';
import { TISSUES_PN } from './recipes/pn';

export type { Tissue };
/** Every tissue the microscope can draw, by key. */
export const TISSUES: Record<string, Tissue> = { ...CORE, ...TISSUES_NB, ...TISSUES_BN, ...TISSUES_IO, ...TISSUES_PT, ...TISSUES_GA, ...TISSUES_GP, ...TISSUES_GC, ...TISSUES_GN, ...TISSUES_EP, ...TISSUES_EM, ...TISSUES_MN, ...TISSUES_SE, ...TISSUES_NV, ...TISSUES_LY, ...TISSUES_WM, ...TISSUES_DG, ...TISSUES_IX, ...TISSUES_VS, ...TISSUES_TR, ...TISSUES_PD, ...TISSUES_MU, ...TISSUES_PN };
const memo = new Map<string, Field>();
/** The laid-out tissue for a key (or a recipe of your own) and seed; remembered, so switching stains is instant. */
export function field(key: string, seed: number, make?: Tissue['make']): Field {
  const id = `${key}:${seed}`; const old = memo.get(id); if (old) return old; const t = make ?? TISSUES[key]?.make; const b = new Build(seed); if (t) t(b); if (memo.size > 30) memo.delete(memo.keys().next().value as string); memo.set(id, b.f); return b.f;
}
