import { useState, type ReactNode } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Tag } from 'lucide-react';
import { cn } from '@/lib/utils';
import { field, TISSUES, type Tissue } from '@/micro';
import { H, W, type View } from '@/micro/tissue';
import { STAINS, stain as dyeOf } from '@/micro/stains';
import { FULL, Slide, keep, zoomTo, type Hit } from './Slide';

const ZOOMS = [{ w: W, l: 'Low' }, { w: 380, l: 'Medium' }, { w: 180, l: 'High' }, { w: 90, l: 'Highest' }];
/** The microscope: zoom, move, switch stains, and (if the tissue has pins) show labels. Give stain and onStain to control the stain from outside. */
export function Scope({ tissue, make, seed = 1, stains, stain, onStain, labels = true, onPick, marks, title, start = FULL, children }: {
  tissue: string; make?: Tissue['make']; seed?: number; stains?: string[]; stain?: string; onStain?: (s: string) => void; labels?: boolean; onPick?: (h: Hit) => void; marks?: { x: number; y: number; r: number; hue?: number; label?: string }[]; title: string; start?: View; children?: ReactNode;
}) {
  const [v, setV] = useState<View>(start); const [own, setOwn] = useState('he'); const [pins, setPins] = useState(false); const list = stains ?? TISSUES[tissue]?.stains ?? ['he']; const now = stain ?? (list.includes(own) ? own : list[0]); const s = dyeOf(now); const fd = field(tissue, seed, make); const go = (dx: number, dy: number) => setV((o) => keep({ ...o, x: o.x + dx * o.w * 0.35, y: o.y + dy * o.w * 0.35 * (H / W) }));
  const btn = 'inline-flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 text-xs font-medium transition hover:bg-muted disabled:opacity-40'; const still = v.w >= W;
  return (
    <div className="min-w-0 space-y-2">
      <Slide tissue={tissue} make={make} seed={seed} stain={now} view={v} onView={still ? undefined : setV} onPick={onPick} pins={pins && labels} marks={marks} title={`${title}, ${s.name}, ${ZOOMS.reduce((a, z) => (Math.abs(z.w - v.w) < Math.abs(a.w - v.w) ? z : a)).l.toLowerCase()} power`} />
      <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Microscope">
        {ZOOMS.map((z) => <button key={z.w} type="button" aria-pressed={Math.abs(v.w - z.w) < 1} onClick={() => setV((o) => zoomTo(o, z.w))} className={cn(btn, Math.abs(v.w - z.w) < 1 && 'border-primary bg-primary/15')}>{z.l}</button>)}
        <span className="ml-auto flex gap-1">
          <button type="button" className={btn} disabled={still} aria-label="Move left" onClick={() => go(-1, 0)}><ArrowLeft className="h-4 w-4" /></button><button type="button" className={btn} disabled={still} aria-label="Move up" onClick={() => go(0, -1)}><ArrowUp className="h-4 w-4" /></button>
          <button type="button" className={btn} disabled={still} aria-label="Move down" onClick={() => go(0, 1)}><ArrowDown className="h-4 w-4" /></button><button type="button" className={btn} disabled={still} aria-label="Move right" onClick={() => go(1, 0)}><ArrowRight className="h-4 w-4" /></button>
        </span>
      </div>
      {list.length > 1 && <div className="flex flex-wrap gap-1" role="group" aria-label="Stain">{list.map((k) => <button key={k} type="button" aria-pressed={k === now} onClick={() => { setOwn(k); onStain?.(k); }} className={cn('rounded-full border px-2.5 py-1 text-xs font-medium transition', k === now ? 'border-primary bg-primary/15' : 'hover:bg-muted')}>{STAINS[k]?.name ?? k}</button>)}</div>}
      <p className="text-xs text-muted-foreground"><span className="font-medium text-foreground">{s.name}:</span> {s.shows}.</p>
      {labels && fd.pins.length > 0 && <div><button type="button" aria-pressed={pins} onClick={() => setPins((o) => !o)} className={cn(btn, 'gap-1', pins && 'border-primary bg-primary/15')}><Tag className="h-3.5 w-3.5" /> {pins ? 'Hide labels' : 'Show labels'}</button>{pins && <ol className="mt-2 space-y-1 text-sm">{fd.pins.map((p, i) => <li key={i}><span className="font-semibold">{i + 1}. {p.label}.</span> <span className="text-muted-foreground">{p.text}</span></li>)}</ol>}</div>}
      {children}
    </div>
  );
}
