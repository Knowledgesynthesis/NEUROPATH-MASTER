import { cn } from '@/lib/utils';
import { outline } from '@/micro/tissue';
import { DEEP, INNER, MIDLINE, NAMES, RIBBON, SIDE, STEM, type BrainView, type P } from '@/lib/brain';

/** How a region is colored: hue, and how much from 0 to 1. Give side to mark one side only (r = right side of the picture). */
export interface RegionMark { hue: number; amount?: number; side?: 'l' | 'r' }
export interface Lesion { x: number; y: number; r: number; kind: 'tumor' | 'ring' | 'blood' | 'soft' | 'hole' | 'plaque'; hue?: number; label?: string; e?: number }
const TONE = { gray: 'hsl(20 14% 66%)', csf: 'hsl(205 60% 84%)', dark: 'hsl(20 12% 52%)', white: 'hsl(40 40% 92%)', bone: 'hsl(40 20% 80%)' };
const LINE = 'hsl(20 12% 38%)';
const smooth = (p: P[], f: (q: P) => string) => { let d = ''; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)]; d += `C${f([b[0] + (c[0] - a[0]) / 7, b[1] + (c[1] - a[1]) / 7])} ${f([c[0] - (e[0] - b[0]) / 7, c[1] - (e[1] - b[1]) / 7])} ${f(c)}`; } return d; };

/** The brain in a schematic slice. view: coronal (cut ear to ear through basal ganglia, thalamus and hippocampus), midline (split between the halves, face left), side (from outside, face left). */
export function BrainMap({ view = 'coronal', marks = {}, lesions = [], atrophy = 0, onPick, ring, title, labels, className }: {
  view?: BrainView; marks?: Record<string, RegionMark>; lesions?: Lesion[]; /** 0 to 1: thin ribbon, wide ventricles */ atrophy?: number; onPick?: (id: string) => void; ring?: string; title: string; labels?: string[]; className?: string;
}) {
  const a = Math.min(1, Math.max(0, atrophy)); const pick = (id: string) => (onPick ? { onClick: () => onPick(id), className: 'cursor-pointer', role: 'button' as const, 'aria-label': NAMES[id] ?? id } : {});
  const color = (id: string, base: string, s?: number) => { const m = marks[id]; if (!m || (m.side && s !== undefined && (m.side === 'r') !== s > 0)) return base; const k = Math.min(1, Math.max(0, m.amount ?? 1)); return k < 0.03 ? base : `color-mix(in srgb, hsl(${m.hue} 80% 48%) ${Math.round(18 + 82 * k)}%, ${base})`; };
  const edge = (id: string) => (ring === id ? { stroke: 'hsl(var(--primary))', strokeWidth: 2.6 } : { stroke: LINE, strokeWidth: 0.8 }); const mid: Record<string, [number, number]> = {};
  const body = view === 'coronal' ? (
    <>
      <path d={STEM} fill={color('midbrain', TONE.white)} {...edge('midbrain')} {...pick('midbrain')} />
      {[1, -1].map((s) => { const sq = (q: P): P => [q[0] * (1 - 0.035 * a), q[1] + (q[1] < 100 ? 3 * a : -2 * a)]; const f = (q: P) => { const u = sq(q); return `${(180 + s * u[0]).toFixed(1)} ${u[1].toFixed(1)}`; }; const all = RIBBON.flatMap((r, i) => (i ? r.p.slice(1) : r.p)); const w = 9 - 3.6 * a;
        return (
          <g key={s}>
            <path d={`M${f(all[0])}${smooth(all, f)}L${INNER.map(f).join('L')}Z`} fill={color('white', TONE.white, s)} {...pick('white')} />
            {RIBBON.map((r) => { const d = `M${f(r.p[0])}${smooth(r.p, f)}`; const c = r.p[Math.floor(r.p.length / 2)]; if (s > 0) mid[r.id] = [180 + c[0], c[1]]; return <g key={r.id} {...pick(r.id)}>{ring === r.id && <path d={d} fill="none" stroke="hsl(var(--primary))" strokeWidth={w + 4} strokeLinejoin="round" />}<path d={d} fill="none" stroke={LINE} strokeWidth={w + 1.4} strokeLinejoin="round" /><path d={d} fill="none" stroke={color(r.id, TONE.gray, s)} strokeWidth={w} strokeLinejoin="round" strokeLinecap="butt" /></g>; })}
            {DEEP.map((x) => <path key={x.id} d={x.d(s, a)} fill={color(x.id, TONE[x.tone], s)} {...edge(x.id)} {...pick(x.id)} />)}
          </g>
        ); })}
      <rect x={178.4 - a} y={102} width={3.2 + 2 * a} height={50} rx={1.5} fill={TONE.csf} stroke={LINE} strokeWidth={0.5} />
    </>
  ) : (
    (view === 'midline' ? MIDLINE : SIDE).map((x) => <path key={x.id} d={x.d} fill={color(x.id, TONE[x.tone])} strokeLinejoin="round" {...edge(x.id)} {...pick(x.id)} />)
  );
  const folds = view === 'midline' ? ['M64 128C72 124 78 130 86 126', 'M62 104C74 102 78 110 88 108', 'M82 78C90 84 92 92 100 92', 'M112 52C114 60 120 66 126 70', 'M186 40C184 50 190 54 188 64', 'M222 44C218 56 224 64 222 72', 'M254 84C264 76 270 78 276 68', 'M262 118C278 112 288 116 304 108', 'M232 166C250 164 262 170 282 176', 'M244 190C260 186 272 192 284 196', 'M240 200C252 204 262 212 268 218'] : view === 'side' ? ['M70 80C84 86 90 98 88 112', 'M104 52C112 66 110 80 116 94', 'M134 40C136 58 130 72 134 88', 'M60 118C72 116 80 126 92 128', 'M188 40C186 60 180 78 184 98', 'M216 46C214 64 208 76 212 94', 'M240 56C234 70 232 82 236 98', 'M104 166C140 164 190 152 234 134', 'M112 182C150 180 196 168 238 152', 'M266 90C276 98 280 110 292 112', 'M264 126C276 128 288 134 300 132', 'M224 190C244 180 268 176 290 182', 'M222 202C246 196 268 194 290 196'] : [];
  return (
    <svg viewBox={view === 'coronal' ? '0 10 360 222' : '0 10 360 262'} role="img" aria-label={title} className={cn('h-auto w-full', className)}>
      <title>{title}</title>
      {body}
      {folds.map((d) => <path key={d} d={d} fill="none" stroke={LINE} strokeWidth={1} strokeLinecap="round" opacity={0.6} pointerEvents="none" />)}
      {lesions.map((l, i) => { const h = l.hue ?? { tumor: 330, ring: 330, blood: 355, soft: 265, hole: 205, plaque: 190 }[l.kind]; const d = outline(l.x, l.y, l.r * (l.e ?? 1.1), l.r, 0.3, 0.3, 0.1 + i * 0.137, 12); return (
        <g key={i} pointerEvents="none">
          <path d={d} fill={l.kind === 'hole' ? TONE.csf : l.kind === 'ring' ? 'hsl(45 30% 88%)' : `hsl(${h} ${l.kind === 'blood' ? 75 : 60}% ${l.kind === 'blood' ? 34 : 58}%)`} fillOpacity={l.kind === 'soft' ? 0.55 : 0.92} stroke={`hsl(${h} 65% ${l.kind === 'ring' ? 45 : 32}%)`} strokeWidth={l.kind === 'ring' ? Math.max(2.5, l.r * 0.22) : 1} />
          {l.label && <text x={l.x} y={l.y + l.r + 12} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="hsl(var(--foreground))" stroke="hsl(var(--background))" strokeWidth={3} paintOrder="stroke">{l.label}</text>}
        </g>); })}
      {labels?.map((id) => { const q = mid[id] ?? LABEL_AT[view]?.[id]; return q ? <text key={id} x={q[0]} y={q[1]} textAnchor="middle" fontSize={10} fontWeight={600} fill="hsl(var(--foreground))" stroke="hsl(var(--background))" strokeWidth={3} paintOrder="stroke" pointerEvents="none">{NAMES[id]}</text> : null; })}
    </svg>
  );
}
const LABEL_AT: Record<BrainView, Record<string, [number, number]>> = {
  coronal: { caudate: [218, 92], putamen: [262, 128], pallidum: [232, 160], thalamus: [180, 132], hippocampus: [238, 206], amygdala: [246, 168], nigra: [180, 184], callosum: [180, 86], ventricle: [180, 106], white: [246, 84], midbrain: [180, 200], hypothalamus: [180, 158], subthalamic: [214, 156] },
  midline: { frontal: [84, 104], parietal: [206, 46], occipital: [282, 112], cingulate: [170, 74], callosum: [180, 92], thalamus: [180, 134], hypothalamus: [132, 146], pituitary: [128, 196], pineal: [236, 130], midbrain: [190, 160], pons: [180, 194], medulla: [184, 230], cerebellum: [258, 190], fourth: [246, 206], cord: [176, 262], chiasm: [104, 168], ventricle: [176, 112], ceruleus: [246, 178], nigra: [160, 166], vagus: [250, 224] },
  side: { frontal: [98, 96], parietal: [206, 80], temporal: [158, 168], occipital: [280, 124], cerebellum: [256, 200], pons: [180, 204], medulla: [170, 236] },
};
