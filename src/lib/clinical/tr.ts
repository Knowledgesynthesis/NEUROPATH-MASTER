// Head injury, pressure, lack of oxygen, CTE: the numbers behind the tools. Sources in verified-tr.md.
import type { SelfTest } from './types';

const clamp = (v: number, a: number, z: number) => Math.min(z, Math.max(a, Number.isFinite(v) ? v : a));
const ramp = (v: number, a: number, z: number) => clamp((v - a) / (z - a), 0, 1);
/** straight lines between [x, y] points */
export const lerp = (x: number, p: [number, number][]) => { if (x <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (x <= p[i][0]) return p[i - 1][1] + ((p[i][1] - p[i - 1][1]) * (x - p[i - 1][0])) / (p[i][0] - p[i - 1][0]); return p[p.length - 1][1]; };

/* ── pressure and volume ── */
/** Intracranial pressure in mm Hg. reserve = mL of fluid and venous blood that can leave first. Beyond it each `pvi` mL multiplies the pressure by 10. */
export const pressure = (ml: number, reserve: number, pvi = 25, start = 10) => { const v = Math.max(0, ml), r = Math.max(0, reserve); return Math.min(100, start * Math.pow(10, (0.1 * Math.min(v, r) + Math.max(0, v - r)) / Math.max(5, pvi))); };
export const perfusion = (map: number, icp: number) => Math.max(0, map - icp);
export type Growth = 'bleed' | 'tumor';
/** teaching values: a slow mass gives the skull time to adapt, a shrunken brain leaves extra fluid space */
export const reserveOf = (g: Growth, atrophy: boolean) => (g === 'bleed' ? 30 : 60) + (atrophy ? 35 : 0);
export const zone = (icp: number): 'flat' | 'bend' | 'steep' => (icp <= 15 ? 'flat' : icp <= 22 ? 'bend' : 'steep');

/* ── herniation ── */
export type Site = 'convexity' | 'temporal' | 'swelling' | 'cerebellum' | 'parasagittal';
export type Hernia = 'subfalcine' | 'uncal' | 'central' | 'upward' | 'tonsillar';
export const PATHS: Record<Site, Hernia[]> = { convexity: ['subfalcine', 'uncal'], temporal: ['uncal'], swelling: ['central', 'tonsillar'], cerebellum: ['tonsillar', 'upward'], parasagittal: ['subfalcine'] };

/* ── clocks (hours) ── */
export type Clock = 'axon' | 'contusion' | 'clot';
export interface Find { k: string; from: number; to: number; note: string }
const D = 24;
export const FINDS: Record<Clock, Find[]> = {
  axon: [
    { k: 'APP grains and beads', from: 35 / 60, to: 30 * D, note: 'Earliest proof at 35 minutes, usual by 2 hours, peak in the first day. Fades from about 1 week, often gone after 30 days.' },
    { k: 'Axon bulbs on H&E', from: 10, to: 60 * D, note: 'Obvious at 10 to 24 hours, stay 1 to 2 months.' },
    { k: 'Microglial clusters', from: 14 * D, to: 150 * D, note: 'About 2 weeks, last several months.' },
    { k: 'Loss of the fiber tract', from: 60 * D, to: 1000 * D, note: 'Wallerian degeneration: months to years.' },
  ],
  contusion: [
    { k: 'Streaks of fresh blood', from: 0.1, to: 21 * D, note: 'Bleeding peaks by 24 hours.' }, { k: 'Neutrophils', from: 1, to: 30 * D, note: 'Enter in 1 to 3 hours and can stay up to a month.' }, { k: 'Red neurons', from: 2, to: 9 * D, note: 'From about 2 hours here.' },
    { k: 'Macrophages', from: 24, to: 400 * D, note: 'From 24 hours, plateau at 7 to 14 days.' }, { k: 'Iron in macrophages', from: 5 * D, to: 1000 * D, note: 'About day 5 in one review, from day 2 in another. Stays for years.' }, { k: 'New vessels', from: 5 * D, to: 90 * D, note: '5 to 7 days, plateau at 3 weeks.' }, { k: 'Glial scar', from: 10 * D, to: 1000 * D, note: 'Astrocytes react from day 4 to 5, fibers from day 7 to 10.' },
  ],
  clot: [
    { k: 'Intact red cells', from: 0.1, to: 52.5, note: 'Last seen intact at 52.5 hours.' }, { k: 'Macrophages', from: 17.3, to: 400 * D, note: 'First at 17.3 hours, in every clot past 96 hours.' }, { k: 'Iron in macrophages', from: 80, to: 400 * D, note: 'First at 80 hours.' },
    { k: 'Fibroblasts', from: 89.5, to: 400 * D, note: 'First at 89.5 hours, a layer 3 to 5 cells thick on day 6.' }, { k: 'Membrane', from: 114.5, to: 400 * D, note: 'First at 114.5 hours, about day 5.' }, { k: 'New vessels', from: 123, to: 400 * D, note: 'First at 123 hours.' },
  ],
};
export const seen = (c: Clock, h: number) => FINDS[c].filter((f) => h >= f.from && h <= f.to).map((f) => f.k);
/** slider 0 to 100 to hours on a log scale, 15 minutes to 400 days */
export const hoursAt = (s: number) => 0.25 * Math.pow((400 * 24) / 0.25, clamp(s, 0, 100) / 100);
export const sliderAt = (h: number) => (100 * Math.log(Math.max(0.25, h) / 0.25)) / Math.log((400 * 24) / 0.25);
export const ago = (h: number) => (h < 1 ? `${Math.round(h * 60)} minutes` : h < 48 ? `${h < 10 ? Math.round(h * 10) / 10 : Math.round(h)} ${Math.round(h * 10) === 10 ? 'hour' : 'hours'}` : h < 21 * 24 ? `${Math.round(h / 24)} days` : h < 90 * 24 ? `${Math.round(h / 168)} weeks` : `${Math.round(h / 730)} months`);

/* ── neuron death after cardiac arrest (319 autopsies) ── */
export type Cells = 'ca1' | 'cortex' | 'purkinje' | 'ganglia' | 'stem';
/** mean death grade 0 to 4 by minutes until the circulation returned. Hippocampus, cortex and brainstem as published; cerebellum and basal ganglia scaled from the cortex by their overall means */
export const grade = (c: Cells, min: number) => { const cx = lerp(min, [[0, 0.9], [5.5, 1.3], [25.5, 1.6], [40, 1.6]]); return c === 'ca1' ? lerp(min, [[0, 1.2], [5.5, 1.5], [25.5, 2.1], [40, 2.1]]) : c === 'stem' ? lerp(min, [[0, 0.6], [5.5, 0.8], [25.5, 1], [40, 1]]) : c === 'cortex' ? cx : c === 'purkinje' ? cx * (1.4 / 1.4) : cx * (1.1 / 1.4); };
/** grade to share of dead neurons: middle of each published band */
export const shareOf = (g: number) => lerp(g, [[0, 0], [1, 0.15], [2, 0.45], [3, 0.75], [4, 0.95]]);
/** how much of the final damage shows on day d: cortex at once, Purkinje partly late, CA1 over about a week */
export const shown = (c: Cells, day: number) => (c === 'ca1' ? 0.1 + 0.9 * ramp(day, 0.75, 7) : c === 'purkinje' ? 0.5 * ramp(day, 0.1, 0.5) + 0.5 * ramp(day, 0.5, 3) : ramp(day, 0.1, 0.5));
/** before about 6 hours hardly any red neurons; after 7 to 9 days the dead ones are cleared */
export const phase = (day: number): 'early' | 'red' | 'gone' => (day < 0.25 ? 'early' : day < 9 ? 'red' : 'gone');

/* ── oxygen or sugar ── */
export type Insult = 'oxygen' | 'sugar' | 'seizure';
export const PATTERN: Record<Insult, { ca1: number; dentate: number; purkinje: number; cortexTop: number; cortexDeep: number; ca3: number }> = {
  oxygen: { ca1: 0.85, dentate: 0.03, purkinje: 0.75, cortexTop: 0.6, cortexDeep: 0.7, ca3: 0.15 }, sugar: { ca1: 0.6, dentate: 0.75, purkinje: 0, cortexTop: 0.8, cortexDeep: 0.15, ca3: 0.1 }, seizure: { ca1: 0.8, dentate: 0.04, purkinje: 0.35, cortexTop: 0.3, cortexDeep: 0.15, ca3: 0.6 },
};

/* ── CTE ── */
export const CTE_POINTS = ['bank', 'crest', 'superficial', 'ca1', 'ca4', 'entorhinal', 'amygdala', 'thalamus', 'mammillary', 'dentate'] as const;
export type Point = (typeof CTE_POINTS)[number];
/** Needs the defining lesion first. 5 or more of 10 points = high. */
export const cteStage = (lesion: boolean, on: readonly string[]) => { const n = new Set(on.filter((p) => (CTE_POINTS as readonly string[]).includes(p))).size; return { n, stage: !lesion ? 'none' as const : n >= 5 ? 'high' as const : 'low' as const }; };
/** odds multiplied for a number of extra years of play */
export const oddsFor = (years: number, or = 1.3) => Math.pow(or, years);
export const doubling = (or: number) => (or > 1 ? Math.log(2) / Math.log(or) : 0);
/** Share with disease among donors when people with disease donate `ratio` times as often. p from 0 to 1. */
export const donorShare = (p: number, ratio: number) => { const q = clamp(p, 0, 1), r = Math.max(0, ratio); const d = q * r + (1 - q); return d > 0 ? (q * r) / d : 0; };
/** the reverse: true share behind what a brain bank sees */
export const trueShare = (seenShare: number, ratio: number) => { const s = clamp(seenShare, 0, 1); const r = Math.max(0.01, ratio); const d = s + r * (1 - s); return d > 0 ? s / d : 0; };
/** lowest and highest possible share when only some of the dead were examined */
export const bounds = (all: number, looked: number, found: number): [number, number] => [found / all, (all - (looked - found)) / all];

export const TESTS: SelfTest[] = [
  ['pressure at the start is the starting value', pressure(0, 30), 10, 1e-9], ['reserve used up: 10 x 10^(3/25)', pressure(30, 30), 13.18, 0.01], ['25 mL past the reserve multiplies by 10 and is capped at 100', pressure(55, 30), 100, 1e-9], ['10 mL past a 30 mL reserve: 10 x 10^(13/25)', pressure(40, 30), 33.11, 0.01], ['perfusion 90 minus 33', perfusion(90, 33), 57, 1e-9],
  ['one year of football: 1.30', oddsFor(1), 1.3, 1e-9], ['10 years: 1.3^10', oddsFor(10), 13.786, 0.001], ['odds double in 2.6 years at 1.30', doubling(1.3), 2.64, 0.01], ['severe: 5.3 years at 1.14', doubling(1.14), 5.29, 0.01],
  ['20% truth, 10 times more likely to donate: 2 / 2.8', donorShare(0.2, 10), 0.7143, 0.0001], ['and back again', trueShare(donorShare(0.2, 10), 10), 0.2, 1e-9], ['bounds 2016 to 2021: (878 - 20) / 878', bounds(878, 235, 215)[1], 0.9772, 0.0001], ['bounds 2016 to 2021: 215 / 878', bounds(878, 235, 215)[0], 0.2449, 0.0001],
  ['5 points with the lesion is high', cteStage(true, ['bank', 'crest', 'ca1', 'ca4', 'amygdala']).stage === 'high' ? 1 : 0, 1, 0], ['4 points is low', cteStage(true, ['bank', 'crest', 'ca1', 'ca4']).stage === 'low' ? 1 : 0, 1, 0], ['no lesion, no CTE whatever the points', cteStage(false, [...CTE_POINTS]).stage === 'none' ? 1 : 0, 1, 0],
  ['hippocampus grade after 5.5 minutes', grade('ca1', 5.5), 1.5, 1e-9], ['grade 2 = 45% dead', shareOf(2), 0.45, 1e-9], ['macrophages in a clot at 20 hours', seen('clot', 20).includes('Macrophages') ? 1 : 0, 1, 0], ['no membrane at 100 hours', seen('clot', 100).includes('Membrane') ? 1 : 0, 0, 0], ['slider round trip', hoursAt(sliderAt(24)), 24, 1e-6],
];
