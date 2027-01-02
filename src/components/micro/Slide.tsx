/* eslint-disable react-refresh/only-export-components */
import { useId, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { cn } from '@/lib/utils';
import { clamp } from '@/lib/utils';
import { field, type Tissue } from '@/micro';
import { H, W, paint, type Cell, type Pin, type View } from '@/micro/tissue';
import { stain as dyeOf } from '@/micro/stains';

export interface Hit { x: number; y: number; cell?: Cell; pin?: Pin }
export const FULL: View = { x: 0, y: 0, w: W };
/** Keep a view on the glass. */
export const keep = (v: View): View => { const w = clamp(v.w, 60, W); const h = (w * H) / W; return { w, x: clamp(v.x, 0, W - w), y: clamp(v.y, 0, H - h) }; };
export const zoomTo = (v: View, w: number): View => { const c = [v.x + v.w / 2, v.y + (v.w * H) / W / 2]; const k = clamp(w, 60, W); return keep({ w: k, x: c[0] - k / 2, y: c[1] - (k * H) / W / 2 }); };
const BAR = [200, 100, 50, 20, 10];

/** One microscope picture. tissue = key in TISSUES, or give make with a unique key. Coordinates are micrometers on a 720 by 540 glass. */
export function Slide({ tissue, make, seed = 1, stain = 'he', view = FULL, onView, onPick, pins, marks, title, bar = true, className }: {
  tissue: string; make?: Tissue['make']; seed?: number; stain?: string; view?: View; onView?: (v: View) => void; onPick?: (h: Hit) => void; pins?: boolean; marks?: { x: number; y: number; r: number; hue?: number; label?: string }[]; title: string; bar?: boolean; className?: string;
}) {
  const fd = field(tissue, seed, make); const s = dyeOf(stain); const { x, y, w } = keep(view); const h = (w * H) / W;
  const paths = useMemo(() => paint(fd, s, { x, y, w }), [fd, s, x, y, w]); const clip = useId(); const drag = useRef<{ x: number; y: number; v: View; moved: boolean } | null>(null);
  const at = (e: PointerEvent<SVGSVGElement>) => { const b = e.currentTarget.getBoundingClientRect(); const k = b.width ? w / b.width : 1; return { x: x + (e.clientX - b.left) * k, y: y + (e.clientY - b.top) * k, k }; };
  const up = (e: PointerEvent<SVGSVGElement>) => { const d = drag.current; drag.current = null; if (!d || d.moved || !onPick) return; const p = at(e); let cell: Cell | undefined, q = 1e9; for (const c of fd.cells) { const r = Math.hypot(c.x - p.x, c.y - p.y); if (r < q && r < c.k.r * (c.k.body ?? 1) + 3) { q = r; cell = c; } } onPick({ x: p.x, y: p.y, cell, pin: fd.pins.find((n) => Math.hypot(n.x - p.x, n.y - p.y) < n.r) }); };
  const box = useRef<SVGSVGElement>(null); const [small, setSmall] = useState(false); useLayoutEffect(() => { const e = box.current; if (e && e.clientWidth > 0) setSmall(e.clientWidth < 200); }, []);
  const um = BAR.find((b) => b < w * 0.3) ?? 10; const u = w / 360; const dark = s.id === 'polar';
  return (
    <svg ref={box} viewBox={`${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`} role="img" aria-label={title} className={cn('block h-auto w-full select-none rounded-lg border bg-white', onView && 'cursor-grab touch-pan-y', onPick && 'cursor-crosshair', className)}
      onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, v: { x, y, w }, moved: false }; }}
      onPointerMove={(e) => { const d = drag.current; if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.hypot(dx, dy) > 6) d.moved = true; if (d.moved && onView) { const k = at(e).k; onView(keep({ w, x: d.v.x - dx * k, y: d.v.y - dy * k })); } }}
      onPointerUp={up} onPointerLeave={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
      <title>{title}</title>
      <defs><clipPath id={clip}><rect x={x} y={y} width={w} height={h} /></clipPath></defs>
      <g clipPath={`url(#${clip})`}>
        {paths.map((p, i) => <path key={i} d={p.d} fill={p.fill ?? 'none'} stroke={p.stroke} strokeWidth={p.w === undefined ? undefined : +p.w.toFixed(2)} opacity={p.o === undefined || p.o >= 1 ? undefined : +p.o.toFixed(2)} strokeLinecap={p.cap ? 'round' : undefined} />)}
        {pins && fd.pins.map((p, i) => <g key={i}><circle cx={p.x} cy={p.y} r={p.r} fill="none" stroke="#0b57d0" strokeWidth={1.6 * u} strokeDasharray={`${4 * u} ${3 * u}`} /><circle cx={p.x} cy={p.y - p.r} r={7.5 * u} fill="#0b57d0" /><text x={p.x} y={p.y - p.r + 3.6 * u} fontSize={10.5 * u} textAnchor="middle" fill="#ffffff" fontWeight={700}>{`${i + 1}`}</text></g>)}
        {marks?.map((m, i) => <g key={`m${i}`}><circle cx={m.x} cy={m.y} r={m.r} fill="none" stroke={`hsl(${m.hue ?? 150} 85% 32%)`} strokeWidth={2 * u} />{m.label && <text x={m.x} y={m.y - m.r - 3 * u} fontSize={10.5 * u} textAnchor="middle" fontWeight={700} fill={`hsl(${m.hue ?? 150} 85% 26%)`} stroke="#ffffff" strokeWidth={2.4 * u} paintOrder="stroke">{m.label}</text>}</g>)}
        {bar && !small && <g><rect x={x + w - (um + 10 * u)} y={y + h - 19 * u} width={um + 6 * u} height={16 * u} rx={3 * u} fill={dark ? '#000000' : '#ffffff'} opacity={0.75} /><rect x={x + w - (um + 7 * u)} y={y + h - 7 * u} width={um} height={1.8 * u} fill={dark ? '#ffffff' : '#111111'} /><text x={x + w - (um / 2 + 7 * u)} y={y + h - 9 * u} fontSize={9 * u} textAnchor="middle" fill={dark ? '#ffffff' : '#111111'}>{`${um} µm`}</text></g>}
      </g>
    </svg>
  );
}
