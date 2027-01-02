import { useEffect } from 'react';
import { Cite } from '@/components/ui/Cite';
import { TOOLS } from '@/components/tools';
import { useProgress } from '@/store/progress';

interface F { name: string; formula: string; example: string; note?: string }
const GROUPS: { title: string; src: string[]; items: F[] }[] = [
  { title: 'Counting cells', src: ['gc-ida', 'mn-who21', 'bn-ki'], items: [
    { name: 'Area of one field', formula: 'area = π × (diameter ÷ 2)²', example: 'diameter 0.55 mm gives 0.24 mm².', note: 'Diameter = the field number on the eyepiece divided by the objective: 22 ÷ 40 = 0.55 mm.' },
    { name: 'Mitoses per mm²', formula: 'mitoses ÷ (fields counted × area of one field)', example: '6 mitoses in 1.6 mm² are 3.75 per mm².', note: 'A meningioma is grade 2 from 2.5 per mm² and grade 3 from 12.5.' },
    { name: 'Fields that make an area', formula: 'fields = area wanted ÷ area of one field', example: '1.6 mm² with fields of 0.24 mm² needs 7 fields, not 10.' },
    { name: 'Ki-67 index', formula: '100 × positive tumor nuclei ÷ all tumor nuclei', example: '20 of 500 is 4%. The 95% interval runs from 2.6 to 6.1%.', note: 'Say if you counted the hot spot or the average.' },
    { name: 'Cells to count', formula: 'n = 1.96² × p × (100 − p) ÷ margin²', example: 'for 4%, give or take 1 point: 1,476 cells.' },
  ] },
  { title: 'Reading a tumor test', src: ['io-depth', 'io-hemi', 'io-eano'], items: [
    { name: 'Share of mutant reads', formula: 'purity × mutant copies ÷ (purity × tumor copies + (1 − purity) × 2)', example: '40% tumor, one mutant copy of two: 0.4 ÷ 2 = 20% of the reads.', note: 'Amplified: 30% tumor with 20 copies, all mutant, gives 6 ÷ 7.4 = 81%.' },
    { name: 'Log2 ratio of a gene', formula: 'log2( (purity × copies + (1 − purity) × 2) ÷ 2 )', example: '60% tumor: both copies gone −1.32, one copy gone −0.51.' },
    { name: 'Copies from the log2', formula: '(2 × 2^log2 − 2 × (1 − purity)) ÷ purity', example: '−0.51 at 60% purity means 1 copy left. The same dip at 30% purity means none.', note: 'A dip says nothing until you know the share of tumor cells.' },
    { name: 'Chance that a positive is true', formula: 'sens × prev ÷ (sens × prev + (1 − spec) × (1 − prev))', example: '95% and 95% with a prevalence of 10%: 0.095 ÷ 0.14 = 68%.' },
  ] },
  { title: 'Size over time', src: ['se-nejm', 'nv-sprint'], items: [
    { name: 'Ball from volume', formula: 'diameter = ∛(6 × volume ÷ π)', example: '10 cm³ is a ball 2.7 cm wide.' },
    { name: 'Width lost when volume is lost', formula: '100 × (1 − ∛(1 − loss ÷ 100))', example: 'half the volume gone is only 21% less width.', note: 'This is why plexiform neurofibromas are measured by volume.' },
  ] },
  { title: 'Vessels and pressure', src: ['vs-si', 'tr-icp'], items: [
    { name: 'Sclerotic index', formula: '1 − inner diameter ÷ outer diameter', example: '32 µm inside 80 µm: 1 − 0.4 = 0.6, severe.', note: 'Only for vessels cut straight across.' },
    { name: 'Pressure that feeds the brain', formula: 'mean arterial pressure − pressure in the skull', example: '85 − 30 = 55 mmHg.' },
  ] },
  { title: 'Brain aging and repeats', src: ['dg-lang', 'dg-abc'], items: [
    { name: 'Mean age at Huntington onset', formula: '21.54 + e^(9.556 − 0.146 × CAG)', example: '44 repeats: 21.5 + 22.9 = 44 years.', note: 'Fitted to 41 to 56 repeats. The spread is wide: about 8 years either way at 44.' },
    { name: 'Alzheimer level', formula: 'A (amyloid phase) + B (Braak stage) + C (neuritic plaques)', example: 'phase 4, stage V, moderate plaques: A3 B3 C2 = high.' },
  ] },
  { title: 'Muscle and nerve', src: ['mu-histo', 'mu-frame', 'pn-g'], items: [
    { name: 'Variability of fiber size', formula: '1,000 × standard deviation ÷ mean', example: 'mean 55 µm, SD 11 µm: 200.' },
    { name: 'Will the frame hold?', formula: 'bases lost ÷ 3: whole number = in frame', example: 'exons 45 to 47 lost: 176 + 148 + 150 = 474 = 3 × 158, in frame. Exon 45 alone: 176, out of frame.' },
    { name: 'g-ratio', formula: 'axon diameter ÷ diameter with myelin', example: '6 ÷ 10 µm = 0.6, normal. 8 ÷ 9.5 = 0.84, thin myelin.' },
  ] },
  { title: 'White matter', src: ['wm-na'], items: [
    { name: 'Rise of sodium', formula: 'sodium now − lowest sodium of the last 24 hours', example: '104 to 113 in a day is 9, over the limit of 8 for high risk.' },
  ] },
];

const CALCS = ['mening-grader', 'ki67-counter', 'purity-limits', 'deep-or-single', 'abc-staging', 'cag-age', 'sclerotic-index', 'pressure-curve', 'fiber-size', 'frame-rule', 'g-ratio', 'sodium-speed'];

export default function Formulas() {
  const visit = useProgress((s) => s.visit);
  useEffect(() => visit('formulas'), [visit]);
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Formulas</h1>
        <p className="mt-1 text-muted-foreground">The arithmetic of neuropathology, each line with a worked example. The calculators from across the site are collected at the bottom.</p>
      </div>
      {GROUPS.map((g) => (
        <section key={g.title}>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-semibold">{g.title}</h2><Cite ids={g.src} /></div>
          <div className="overflow-hidden rounded-2xl border">
            {g.items.map((f) => (
              <div key={f.name} className="grid gap-1 border-b p-3 last:border-b-0 sm:grid-cols-[11rem_1fr]">
                <div className="text-sm font-semibold">{f.name}</div>
                <div className="space-y-0.5 text-sm">
                  <code className="block rounded bg-muted px-2 py-1 font-mono text-[13px]">{f.formula}</code>
                  <div className="text-muted-foreground">e.g. {f.example}</div>
                  {f.note && <div className="text-xs text-muted-foreground">{f.note}</div>}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Calculators</h2>
        {CALCS.map((k) => <div key={k}>{TOOLS[k]?.()}</div>)}
      </section>
    </div>
  );
}
