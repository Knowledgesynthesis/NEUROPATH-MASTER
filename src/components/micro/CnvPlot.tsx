import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { CHR, GENES, START, TOTAL, bins, log2of, span, type Seg } from '@/lib/cnv';

/** A genome-wide copy-number plot drawn from simulated bins. genes = names to label; focus = one chromosome, enlarged. */
export function CnvPlot({ segs, purity = 0.75, seed = 1, genes = [], focus, onPick, lines = true, title, className }: { segs: Seg[]; purity?: number; seed?: number; genes?: string[]; focus?: string; onPick?: (chr: string) => void; lines?: boolean; title: string; className?: string }) {
  const b = useMemo(() => bins(segs, purity, seed, focus ? 1.5 : 4), [segs, purity, seed, focus]); const w = 360, h = 176, x0 = 26, x1 = 356, y0 = 14, y1 = 146; const top = Math.max(1.2, ...b.map((q) => q.y)) * 1.08, lo = Math.min(-1.2, ...b.map((q) => q.y)) * 1.05;
  const c0 = CHR.find((c) => c[0] === focus); const g0 = c0 ? START[c0[0]] : 0, g1 = c0 ? START[c0[0]] + c0[1] : TOTAL; const X = (g: number) => x0 + ((g - g0) / (g1 - g0)) * (x1 - x0), Y = (v: number) => y1 - ((v - lo) / (top - lo)) * (y1 - y0); const show = CHR.filter((c) => !c0 || c[0] === c0[0]);
  const dot = (t: (y: number) => boolean) => b.filter((q) => q.g >= g0 && q.g <= g1 && t(q.y)).map((q) => `M${X(q.g).toFixed(1)} ${Y(q.y).toFixed(1)}h0.01`).join('');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={title} className={cn('h-auto w-full', className)}>
      <title>{title}</title>
      {show.map((c, i) => <g key={c[0]} onClick={onPick ? () => onPick(c[0]) : undefined} className={onPick ? 'cursor-pointer' : undefined}>
        <rect x={X(START[c[0]])} y={y0} width={X(START[c[0]] + c[1]) - X(START[c[0]])} height={y1 - y0 + 16} fill="currentColor" fillOpacity={i % 2 ? 0.05 : 0.01} />
        <line x1={X(START[c[0]] + c[2])} x2={X(START[c[0]] + c[2])} y1={y0} y2={y1} stroke="currentColor" strokeOpacity={0.22} strokeDasharray="2 3" />
        {(c0 || i < 12 || i % 2 === 0) && <text x={X(START[c[0]] + c[1] / 2)} y={y1 + 12} textAnchor="middle" fontSize={c0 ? 11 : 9} fill="currentColor">{c0 ? `chromosome ${c[0]}: p arm left, q arm right` : c[0]}</text>}
      </g>)}
      {[-1, 0, 1, 2, 3].filter((v) => v > lo && v < top).map((v) => <g key={v}><line x1={x0} x2={x1} y1={Y(v)} y2={Y(v)} stroke="currentColor" strokeOpacity={v ? 0.15 : 0.55} /><text x={x0 - 4} y={Y(v) + 3} textAnchor="end" fontSize={9} fill="currentColor">{v}</text></g>)}
      <g fill="none" strokeWidth={2.4} strokeLinecap="round"><path d={dot((y) => Math.abs(y) < 0.2)} stroke="hsl(215 14% 55%)" /><path d={dot((y) => y >= 0.2)} stroke="hsl(145 65% 38%)" /><path d={dot((y) => y <= -0.2)} stroke="hsl(355 75% 52%)" /></g>
      {lines && segs.filter((s) => !c0 || s.chr === c0[0]).map((s, i) => { const r = span(s); const v = log2of(s.copies, purity); return <line key={i} x1={X(START[s.chr] + r[0])} x2={Math.max(X(START[s.chr] + r[0]) + 2, X(START[s.chr] + r[1]))} y1={Y(v)} y2={Y(v)} stroke="currentColor" strokeWidth={2} />; })}
      {genes.filter((g) => GENES[g] && (!c0 || GENES[g][0] === c0[0])).map((g, i) => { const s = [...segs].reverse().find((q) => q.chr === GENES[g][0] && span(q)[0] <= GENES[g][1] && span(q)[1] >= GENES[g][1]); const v = log2of(s?.copies ?? 2, purity); const x = X(START[GENES[g][0]] + GENES[g][1]); return <g key={g}><circle cx={x} cy={Y(v)} r={3.4} fill="none" stroke="hsl(265 75% 58%)" strokeWidth={1.6} /><text x={Math.min(x1 - 14, Math.max(x0 + 14, x))} y={v >= 0 ? Math.max(y0 + 4, Y(v) - 7 - (i % 2) * 9) : Math.min(y1 - 2, Y(v) + 13 + (i % 2) * 9)} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="currentColor">{g}</text></g>; })}
      <text x={x0} y={9} fontSize={9} fill="currentColor">log2 copies over 2: above 0 gained, below 0 lost</text>
    </svg>
  );
}
