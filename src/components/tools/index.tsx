import type { ReactElement } from 'react';
import { TOOLS_NB } from './Nb';
import { TOOLS_BN } from './Bn';
import { TOOLS_IO } from './Io';
import { TOOLS_PT } from './Pt';
import { TOOLS_GA } from './Ga';
import { TOOLS_GP } from './Gp';
import { TOOLS_GC } from './Gc';
import { TOOLS_GN } from './Gn';
import { TOOLS_EP } from './Ep';
import { TOOLS_EM } from './Em';
import { TOOLS_MN } from './Mn';
import { TOOLS_SE } from './Se';
import { TOOLS_NV } from './Nv';
import { TOOLS_LY } from './Ly';
import { TOOLS_WM } from './Wm';
import { TOOLS_DG } from './Dg';
import { TOOLS_IX } from './Ix';
import { TOOLS_VS } from './Vs';
import { TOOLS_TR } from './Tr';
import { TOOLS_PD } from './Pd';
import { TOOLS_MU } from './Mu';
import { TOOLS_PN } from './Pn';

/** Every interactive tool, by the key topics use. */
export const TOOLS: Record<string, () => ReactElement> = {
  ...TOOLS_NB, ...TOOLS_BN, ...TOOLS_IO, ...TOOLS_PT, ...TOOLS_GA, ...TOOLS_GP, ...TOOLS_GC, ...TOOLS_GN, ...TOOLS_EP, ...TOOLS_EM, ...TOOLS_MN, ...TOOLS_SE, ...TOOLS_NV, ...TOOLS_LY, ...TOOLS_WM, ...TOOLS_DG, ...TOOLS_IX, ...TOOLS_VS, ...TOOLS_TR, ...TOOLS_PD, ...TOOLS_MU, ...TOOLS_PN,
};
