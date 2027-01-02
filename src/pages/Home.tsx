import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useProgress } from '@/store/progress';
import { topicMastery } from '@/lib/mastery';
import { PARTS, PILLARS, TOPICS } from '@/content/topics';
import { QUESTIONS } from '@/content/questions';
import { CASES } from '@/content/cases';
import { NOTES } from '@/content/notes';
import { Card } from '@/components/ui/Card';
import { Ring } from '@/components/ui/Ring';
import { TopicIcon } from '@/components/ui/TopicIcon';

const CHANGED: string[] = [
  'A microscope made of numbers: more than 430 tissues that you can zoom, move and stain again with 114 stains, always on the same cells.',
  'The sign-out desk: endless unknown slides with 40 diagnoses. Order stains, watch the odds move, sign the case.',
  'All old modules rebuilt, and new ones for ependymoma, the sella, head injury, prion disease, epilepsy, the newborn brain, muscle and nerve.',
  'Glioblastoma corrected: one of five features is enough, and tissue without necrosis can still be grade 4.',
  'Astrocytoma: loss of both CDKN2A/B copies makes grade 4, and the 2026 proposal for counting mitoses is shown beside the 2021 rule.',
  'Meningioma corrected: papillary and rhabdoid looks no longer mean grade 3 by themselves. A TERT promoter mutation does.',
  'NMOSD moved out of demyelination: the target is the astrocyte, and aquaporin-4 goes first.',
  'Loss of INI1 is no longer called proof of AT/RT: other tumors lose it too.',
  'Chromosome plots and methylation maps to read, with a slider for how much tumor is in the tube.',
  'Dementia staged by hand: amyloid, tangles, plaques, Lewy bodies, TDP-43 and CTE, on brain maps.',
  'Children beside adults on every subject, from germinal matrix bleeding to posterior fossa tumors.',
];

export default function Home() {
  const p = useProgress();
  const ms = TOPICS.map((t) => ({ t, v: topicMastery(t.id, p) }));
  const overall = ms.reduce((a, m) => a + m.v, 0) / ms.length;
  const right = Object.entries(p.answers).filter(([, v]) => v).length;
  const next = ms.find((m) => m.v < 0.7)?.t ?? TOPICS[0];

  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden p-5 sm:p-7">
        <div className="absolute -right-12 -top-12 h-52 w-52 rounded-full bg-primary/10" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-bold tracking-tight">Neuropath Master</h1>
            <p className="mt-2 max-w-xl text-muted-foreground">Neuropathology from the first look at low power to the signed report. Change the stain and the same cells answer. For residents, students and anyone who reads a report and wants to know what it rests on.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to={`/learn/${next.id}`} className="inline-flex items-center gap-1 rounded-xl bg-primary px-4 py-2 font-medium text-primary-foreground">{overall > 0 ? 'Continue' : 'Start'}: {next.name} <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/desk" className="inline-flex items-center gap-1 rounded-xl border px-4 py-2 font-medium">Sign out a case</Link>
              <Link to="/practice" className="inline-flex items-center gap-1 rounded-xl border px-4 py-2 font-medium">Quiz me</Link>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Ring value={overall} size={96} stroke={9} label={`Mastery ${Math.round(overall * 100)}%`} />
            <div className="text-sm text-muted-foreground"><div className="font-semibold text-foreground">Mastery</div>{right}/{QUESTIONS.length} questions<br />{Object.values(p.cases).filter(Boolean).length}/{CASES.length} cases</div>
          </div>
        </div>
      </Card>

      {PARTS.map((part) => (
        <section key={part.name} className="space-y-3">
          <div><h2 className="text-xl font-bold">{part.name}</h2><p className="text-sm text-muted-foreground">{part.blurb}</p></div>
          <div className="grid gap-4 md:grid-cols-2">
            {part.pillars.map((pid) => {
              const pl = PILLARS[pid];
              return (
                <Card key={pid} className="min-w-0 p-4">
                  <div className="mb-3 sm:flex sm:items-baseline sm:justify-between sm:gap-4">
                    <h3 className="shrink-0 font-semibold" style={{ color: `hsl(${pl.hue} 60% var(--tl))` }}>{pl.name}</h3>
                    <span className="block text-xs text-muted-foreground sm:text-right">{pl.blurb}</span>
                  </div>
                  <div className="grid grid-cols-1 gap-1">
                    {ms.filter((m) => m.t.pillar === pid).map(({ t, v }) => (
                      <Link key={t.id} to={`/learn/${t.id}`} className="flex min-w-0 items-center gap-3 rounded-xl p-1.5 hover:bg-muted">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" style={{ background: `hsl(${t.hue} 70% 50% / .15)` }}><TopicIcon name={t.icon} className="h-5 w-5" style={{ color: `hsl(${t.hue} 65% var(--tl))` }} /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium">{t.name}</span>
                          <span className="block truncate text-xs text-muted-foreground">{t.oneLiner}</span>
                        </span>
                        <Ring value={v} size={34} stroke={4} color={`hsl(${t.hue} 65% 45%)`} label={`${t.name} ${Math.round(v * 100)}%`} />
                      </Link>
                    ))}
                    {NOTES.filter((n) => n.pillar === pid).map((n) => (
                      <Link key={n.id} to={`/learn/${n.id}`} className="flex min-w-0 items-center gap-3 rounded-xl p-1.5 hover:bg-muted">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" style={{ background: `hsl(${n.hue} 70% 50% / .15)` }}><TopicIcon name={n.icon} className="h-5 w-5" style={{ color: `hsl(${n.hue} 65% var(--tl))` }} /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium">{n.name}</span>
                          <span className="block truncate text-xs text-muted-foreground">{n.blurb}</span>
                        </span>
                      </Link>
                    ))}
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      ))}

      <Card className="p-4">
        <h2 className="mb-3 font-semibold">What changed lately</h2>
        <ul className="grid gap-2 text-sm md:grid-cols-2">{CHANGED.map((c) => <li key={c} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />{c}</li>)}</ul>
        <Link to="/sources" className="mt-3 inline-flex items-center gap-1 text-sm text-primary">Sources and what was checked <ArrowRight className="h-3 w-3" /></Link>
      </Card>
    </div>
  );
}
