import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ACT, ACTIONS, DXS, LIST, SITES, type Action } from '@/desk/data';
import { best, gain, line, odds, steps, unknown, type Case, type Who } from '@/desk/engine';
import { BrainMap } from '@/components/micro/BrainMap';
import { Scope } from '@/components/micro/Scope';
import { Card } from '@/components/ui/Card';
import { Segmented, Toggle, Verdict } from '@/components/ui/Controls';
import { useProgress } from '@/store/progress';
import { cn } from '@/lib/utils';

const GROUP: { id: Action['group']; name: string; hue: number }[] = [
  { id: 'ask', name: 'The request form', hue: 204 }, { id: 'read', name: 'A colleague at the same microscope', hue: 142 }, { id: 'stain', name: 'Stains', hue: 28 }, { id: 'more', name: 'More stains', hue: 28 }, { id: 'test', name: 'Tests', hue: 262 },
];
const PAR = 6;
const label = (a: Action) => (a.group === 'read' ? a.name.replace('Ask a colleague: ', '').replace(/^./, (x) => x.toUpperCase()) : a.name);
const pc = (p: number) => (p >= 0.995 ? 'over 99%' : p < 0.005 ? 'under 1%' : `${Math.round(p * 100)}%`);

function Bars({ list, truth }: { list: { id: string; p: number }[]; truth?: string }) {
  return (
    <ul className="space-y-1.5" aria-label="Odds of each diagnosis">
      {list.map((o) => (
        <li key={o.id} className="text-sm">
          <span className="flex justify-between gap-2"><span className={cn('min-w-0', o.id === truth && 'font-semibold')}>{DXS[o.id].name}</span><span className="tabular-nums">{pc(o.p)}</span></span>
          <span className="block h-2 rounded-full bg-muted"><span className="block h-2 rounded-full" style={{ width: `${Math.max(1, o.p * 100)}%`, background: o.id === truth ? 'hsl(150 60% 42%)' : 'hsl(var(--primary))' }} /></span>
        </li>
      ))}
    </ul>
  );
}

interface Turn { id: string; before: number; after: number; better?: string }

function Unknown({ c, onNext }: { c: Case; onNext: () => void }) {
  const saw = useProgress((s) => s.sawSlide);
  const [turns, setTurns] = useState<Turn[]>([]); const [show, setShow] = useState(false); const [hint, setHint] = useState(false); const [dye, setDye] = useState('he');
  const [naming, setNaming] = useState(false); const [guess, setGuess] = useState<string | null>(null); const [step, setStep] = useState<string | null>(null);
  const known = useMemo(() => Object.fromEntries(turns.map((t) => [t.id, c.answers[t.id]])), [turns, c]);
  const now = useMemo(() => odds(c, known), [known, c]); const d = DXS[c.dx]; const opts = useMemo(() => steps(c), [c]); const cost = turns.reduce((s, t) => s + ACT[t.id].cost, 0);
  const place = SITES[c.site]; const pool = LIST.filter((x) => (c.age >= 18 ? x.adult : x.child)).sort((x, y) => x.name.localeCompare(y.name));
  const take = (a: Action) => {
    if (known[a.id] !== undefined || guess) return; const b = best(now, known, 1)[0]; const next = odds(c, { ...known, [a.id]: c.answers[a.id] }); const at = (l: { id: string; p: number }[]) => l.find((x) => x.id === c.dx)?.p ?? 0;
    setTurns([...turns, { id: a.id, before: at(now), after: at(next), better: b && b.a.id !== a.id && b.bits > gain(now, a) + 0.35 ? b.a.name : undefined }]); setHint(false); if (a.dye) setDye(a.id);
  };
  const name = (id: string) => { if (guess) return; setGuess(id); setDye('he'); saw(c.dx, id === c.dx); };
  const top = best(now, known, 1)[0]; const who = c.age < 2 ? `${Math.round(c.age * 12)} months old` : `${c.age} years old`; const sex = c.age < 2 ? (c.female ? 'Baby girl' : 'Baby boy') : c.age < 18 ? (c.female ? 'Girl' : 'Boy') : c.female ? 'Woman' : 'Man';
  const dyes = ['he', ...turns.filter((t) => ACT[t.id].dye).map((t) => t.id)]; const proof = ['he', ...ACTIONS.filter((a) => a.dye && a.id !== 'ki67' && c.answers[a.id] === 0).map((a) => a.id), 'ki67'];
  return (
    <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
      <div className="min-w-0 space-y-4">
        <Card className="space-y-3 p-4">
          <div className="flex items-center gap-3"><BrainMap view={place.view} lesions={[{ x: place.x, y: place.y, r: 11, kind: 'tumor' }]} title={`Where it was taken: ${place.name}`} className="w-28 shrink-0 sm:w-36" /><div className="min-w-0"><div className="text-sm text-muted-foreground">{sex}, {who}</div><div className="text-lg font-semibold">{place.name}</div>{!turns.length && <p className="mt-1 text-sm text-muted-foreground">Look first: low power for the plan, high power for the cells.</p>}</div></div>
          <Scope tissue={c.slide} seed={c.seed} stains={guess ? proof : dyes} stain={dye} onStain={setDye} labels={!!guess} title={guess ? d.name : 'Unknown slide'} />
          {turns.length > 0 && !guess && <ul className="space-y-1.5 text-sm" aria-live="polite">{[...turns].reverse().map((t, i) => <li key={t.id} className={cn(i === 0 && 'rounded-xl bg-muted/60 p-2.5')}><span className="text-muted-foreground">{ACT[t.id].name}</span> {line(c, t.id)}</li>)}</ul>}
        </Card>
        {guess && !step && (
          <Card className="space-y-3 p-4">
            <Verdict tone={guess === c.dx ? 'ok' : 'warn'} title={guess === c.dx ? `Right: ${d.name}` : `It is ${d.name}, not ${DXS[guess].name}`}>{d.why}</Verdict>
            <h2 className="font-semibold">What do you do with it?</h2>
            <div className="grid gap-2">{opts.map((o) => <button key={o.id} type="button" onClick={() => setStep(o.id)} className="rounded-xl border px-3 py-2 text-left text-sm hover:bg-muted">{o.step}</button>)}</div>
          </Card>
        )}
        {guess && step && (
          <Card className="space-y-4 p-4">
            <Verdict tone={step === c.dx ? 'ok' : 'stop'} title={step === c.dx ? 'The right next step' : 'The next step is another one'}>{step !== c.dx && <span className="block">That is for {DXS[step].name}. Here: {d.step}.</span>} Read on: <Link to={`/learn/${d.topic}`} className="font-medium underline">{d.name}</Link>.</Verdict>
            <div><h2 className="mb-2 font-semibold">How each look moved the odds of {d.name}</h2>
              {turns.length ? <ol className="space-y-2 text-sm">{turns.map((t, i) => <li key={t.id} className="rounded-xl bg-muted/60 p-2.5"><div className="flex flex-wrap justify-between gap-x-3"><span className="font-medium">{i + 1}. {ACT[t.id].name}</span><span className="tabular-nums">{pc(t.before)} to {pc(t.after)}</span></div><div className="text-muted-foreground">{line(c, t.id)}</div>{t.better && <div className="mt-1 text-xs text-muted-foreground">At this point “{t.better}” would have told you more.</div>}</li>)}</ol> : <p className="text-sm text-muted-foreground">You named it from the slide alone. Age, sex and site by themselves gave it {pc(now.find((o) => o.id === c.dx)?.p ?? 0)}.</p>}
            </div>
            <div><h2 className="mb-2 font-semibold">Where the evidence stood at the end</h2><Bars list={now.slice(0, 5)} truth={c.dx} /></div>
            <p className="text-sm">{cost <= PAR ? `You spent ${cost} points.` : `You spent ${cost} points. ${PAR} usually do.`}</p>
            <button type="button" onClick={onNext} className="rounded-xl bg-primary px-4 py-2 font-medium text-primary-foreground">Next slide</button>
          </Card>
        )}
      </div>
      <div className="min-w-0 space-y-4">
        {!guess ? (
          <>
            <Card className="space-y-3 p-4">
              <Toggle label="Show the odds as I go" on={show} onChange={setShow} hint="Worked out from age, sex, site and every result so far" />
              {show && <Bars list={now.slice(0, 6)} />}
              {hint && top && <Verdict tone="info" title={`Try: ${top.a.name}`}>Of everything left it splits the possibilities best for its cost.</Verdict>}
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => setHint(true)} className="rounded-xl border px-3 py-2 text-sm font-medium hover:bg-muted">What would help most?</button>
                <button type="button" onClick={() => setNaming(!naming)} className="rounded-xl bg-primary px-3 py-2 text-sm font-medium text-primary-foreground">{naming ? 'Keep looking' : 'I can name it'}</button>
              </div>
              {naming && <div className="flex flex-wrap gap-1.5" role="group" aria-label="Name the diagnosis">{pool.map((x) => <button key={x.id} type="button" onClick={() => name(x.id)} className="rounded-lg border px-2 py-1 text-left text-sm hover:bg-muted">{x.name}</button>)}</div>}
            </Card>
            <Card className="h-fit space-y-4 p-4">
              <div className="flex items-baseline justify-between gap-3 text-sm"><span className="font-semibold">Points spent</span><span className={cn('text-lg font-bold tabular-nums', cost > PAR && 'text-amber-600 dark:text-amber-400')}>{cost}</span></div>
              {GROUP.map((g) => (
                <section key={g.id}>
                  <h2 className="mb-1.5 text-sm font-semibold" style={{ color: `hsl(${g.hue} 60% var(--tl))` }}>{g.name}</h2>
                  <div className="flex flex-wrap gap-1.5">
                    {ACTIONS.filter((a) => a.group === g.id).map((a) => { const done = known[a.id] !== undefined; return <button key={a.id} type="button" disabled={done} onClick={() => take(a)} className={cn('rounded-lg border px-2 py-1.5 text-left text-sm', done ? 'opacity-45' : 'hover:bg-muted')}>{label(a)}<span className="ml-1.5 text-xs text-muted-foreground">{a.cost}</span></button>; })}
                  </div>
                </section>
              ))}
            </Card>
          </>
        ) : (
          <Card className="h-fit space-y-3 p-4">
            <h2 className="font-semibold">The whole file</h2>
            <p className="text-sm text-muted-foreground">Under the microscope you can now lay on every stain that is positive here and show the labels.</p>
            <ul className="space-y-1.5 text-sm">{ACTIONS.filter((a) => !a.dye && known[a.id] === undefined).map((a) => <li key={a.id}><span className="text-muted-foreground">{label(a)}</span> {line(c, a.id)}</li>)}</ul>
            <p className="text-xs text-muted-foreground">Slide {c.seed}.</p>
          </Card>
        )}
      </div>
    </div>
  );
}

export default function Desk() {
  const [who, setWho] = useState<Who>('any'); const [seed, setSeed] = useState(() => 1 + Math.floor((typeof performance !== 'undefined' ? performance.now() : 7) * 1000) % 90000);
  const log = useProgress((s) => s.desk) ?? {}; const seen = Object.values(log).reduce((s, x) => s + x[0], 0), right = Object.values(log).reduce((s, x) => s + x[1], 0), kinds = Object.values(log).filter((x) => x[1] > 0).length;
  const c = useMemo(() => unknown(seed, who), [seed, who]); const next = () => setSeed((s) => (s * 7919 + 13) % 99991);
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">The sign-out desk</h1>
        <p className="mt-1 max-w-3xl text-muted-foreground">Endless unknown slides: {LIST.length} diagnoses, tumors and things that copy them, in children and adults. Every stain falls on the same tissue and moves the odds. The slides are drawn by the site. The chances behind the odds are teaching values rounded from the sources on each topic page, not measured rates.</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-full max-w-xs"><Segmented value={who} options={[{ v: 'any', l: 'All ages' }, { v: 'adult', l: 'Adults' }, { v: 'child', l: 'Children' }]} onChange={setWho} /></div>
        <span className="text-sm text-muted-foreground">{seen ? `${right} of ${seen} named right, ${kinds} of ${LIST.length} diagnoses found` : 'No slides signed out yet'}</span>
        <button type="button" onClick={next} className="rounded-lg border px-2.5 py-1.5 text-sm hover:bg-muted">Skip</button>
      </div>
      <Unknown key={`${who}-${seed}`} c={c} onNext={next} />
    </div>
  );
}
