import type { SelfTest } from './types';
import { TESTS as nb } from './nb';
import { TESTS as bn } from './bn';
import { TESTS as io } from './io';
import { TESTS as pt } from './pt';
import { TESTS as ga } from './ga';
import { TESTS as gp } from './gp';
import { TESTS as gc } from './gc';
import { TESTS as gn } from './gn';
import { TESTS as ep } from './ep';
import { TESTS as em } from './em';
import { TESTS as mn } from './mn';
import { TESTS as se } from './se';
import { TESTS as nv } from './nv';
import { TESTS as ly } from './ly';
import { TESTS as wm } from './wm';
import { TESTS as dg } from './dg';
import { TESTS as ix } from './ix';
import { TESTS as vs } from './vs';
import { TESTS as tr } from './tr';
import { TESTS as pd } from './pd';
import { TESTS as mu } from './mu';
import { TESTS as pn } from './pn';
import { TESTS as cnv } from '../cnv';
import { TESTS as longrun } from '../longrun';

export type { SelfTest };
/** Hand-worked numbers every formula must reproduce; run by scripts/check-content.ts before each build. */
export const SELF_TESTS: SelfTest[] = [...cnv, ...longrun, ...nb, ...bn, ...io, ...pt, ...ga, ...gp, ...gc, ...gn, ...ep, ...em, ...mn, ...se, ...nv, ...ly, ...wm, ...dg, ...ix, ...vs, ...tr, ...pd, ...mu, ...pn];
