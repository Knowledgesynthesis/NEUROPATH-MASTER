// Content integrity check, run before every build. Exits non-zero on any failure.
import fs from 'fs';
import path from 'path';
import { SOURCES, NOT_CONFIRMED } from '@/content/sources';
import { TOPICS, PILLARS } from '@/content/topics';
import { QUESTIONS } from '@/content/questions';
import { CASES } from '@/content/cases';
import { FLASHCARDS } from '@/content/flashcards';

import * as M from '@/lib/clinical';
import { TISSUES, field } from '@/micro';
import { paint } from '@/micro/tissue';
import { STAINS } from '@/micro/stains';
import { ACTIONS, LIST, SEEN, SITES } from '@/desk/data';
import { chances, onSlide, play, unknown } from '@/desk/engine';
import { ELSEWHERE, NOTES } from '@/content/notes';

const errs: string[] = [];
const fail = (m: string) => errs.push(m);
const ids = new Set<string>();
for (const s of SOURCES) {
  if (ids.has(s.id)) fail(`duplicate source ${s.id}`);
  ids.add(s.id);
  if (!/^https:\/\/[^\s]+$/.test(s.url)) fail(`source ${s.id} url not https`);
  if (s.year < 1900 || s.year > 2027) fail(`source ${s.id} year ${s.year}`);
}
const used = new Set<string>();
const refs = (where: string, list: string[] | undefined, required = true) => {
  if (required && !(list ?? []).length) fail(`${where}: no source`);
  (list ?? []).forEach((id) => { used.add(id); if (!ids.has(id)) fail(`${where}: unknown source ${id}`); });
};
if (!NOT_CONFIRMED.length) fail('NOT_CONFIRMED is empty');

const topicIds = new Set<string>();
const pillarIds = new Set(Object.keys(PILLARS));
const toolDir = path.resolve('src/components/tools');
const toolKeys = new Set<string>();
for (const f of fs.readdirSync(toolDir).filter((f) => f.endsWith('.tsx'))) {
  for (const m of fs.readFileSync(path.join(toolDir, f), 'utf8').matchAll(/^\s*'([a-z0-9-]+)': \(\) => </gm)) {
    if (toolKeys.has(m[1])) fail(`duplicate tool key ${m[1]}`);
    toolKeys.add(m[1]);
  }
}
if (toolKeys.size < 40) fail(`only ${toolKeys.size} tool keys parsed`);
const usedTools = new Set<string>();
for (const t of TOPICS) {
  if (topicIds.has(t.id)) fail(`duplicate topic ${t.id}`);
  topicIds.add(t.id);
  if (!pillarIds.has(t.pillar)) fail(`topic ${t.id} unknown pillar`);
  for (const k of t.tools) { usedTools.add(k); if (!toolKeys.has(k)) fail(`topic ${t.id} unknown tool ${k}`); }
  if (!t.tools.length) fail(`topic ${t.id} has no tools`);
  if (!t.facts.length || !t.traps.length || !t.bigIdeas.length) fail(`topic ${t.id} missing facts, traps or ideas`);
  t.facts.forEach((f, i) => { refs(`topic ${t.id} fact ${i + 1}`, f.src); for (const m of f.body.matchAll(/\[\[([a-z-]+)\]\]/g)) if (!TOPICS.some((x) => x.id === m[1]) && !NOTES.some((x) => x.id === m[1])) fail(`topic ${t.id} fact ${i + 1}: unknown link ${m[1]}`); });
}

const qIds = new Set<string>();
const perTopic: Record<string, number> = {};
for (const q of QUESTIONS) {
  if (qIds.has(q.id)) fail(`duplicate question ${q.id}`);
  qIds.add(q.id);
  refs(`question ${q.id}`, q.src);
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.choices.length) fail(`question ${q.id} answer out of range`);
  if (new Set(q.choices).size !== q.choices.length) fail(`question ${q.id} duplicate choices`);
  if (q.choices.length < 3) fail(`question ${q.id} fewer than 3 choices`);
  if (!topicIds.has(q.topic)) fail(`question ${q.id} unknown topic ${q.topic}`);
  if (q.why.length < 40) fail(`question ${q.id} explanation too short`);
  perTopic[q.topic] = (perTopic[q.topic] ?? 0) + 1;
}
for (const t of TOPICS) if ((perTopic[t.id] ?? 0) < 4) fail(`topic ${t.id} has ${perTopic[t.id] ?? 0} questions (<4)`);

const cIds = new Set<string>();
for (const c of CASES) {
  if (cIds.has(c.id)) fail(`duplicate case ${c.id}`);
  cIds.add(c.id);
  refs(`case ${c.id}`, c.src);
  if (!topicIds.has(c.topic)) fail(`case ${c.id} unknown topic ${c.topic}`);
  c.steps.forEach((s, i) => { const n = s.choices.filter((x) => x.correct).length; if (n !== 1) fail(`case ${c.id} step ${i + 1} has ${n} correct choices`); });
}
const fIds = new Set<string>();
for (const f of FLASHCARDS) {
  if (fIds.has(f.id)) fail(`duplicate flashcard ${f.id}`);
  fIds.add(f.id);
  if (!topicIds.has(f.topic)) fail(`flashcard ${f.id} unknown topic ${f.topic}`);
}

// Source ids written inline in components and pages
const walk = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.tsx') ? [path.join(d, e.name)] : []));
for (const f of [...walk('src/components'), ...walk('src/pages')]) {
  const txt = fs.readFileSync(f, 'utf8');
  for (const m of txt.matchAll(/(?:src=\{|src: |ids=\{)\[([^\]]*)\]/g)) {
    const list = [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]);
    refs(path.relative('src', f), list, false);
  }
}
for (const k of toolKeys) if (!usedTools.has(k)) fail(`tool ${k} not placed on any topic`);
const unused = SOURCES.filter((s) => !used.has(s.id)).map((s) => s.id);

// Math spot checks against hand-worked numbers (src/lib/clinical.ts)
const near = (name: string, got: number, want: number, tol: number) => { if (!(Math.abs(got - want) <= tol)) fail(`${name}: got ${got}, want ${want}`); };
for (const [name, got, want, tol] of M.SELF_TESTS) near(name, got, want, tol);
if (M.SELF_TESTS.length < 15) fail('fewer than 15 clinical math self-tests');

for (const k of Object.keys(ELSEWHERE)) if (!topicIds.has(k)) fail(`ELSEWHERE: unknown topic ${k}`);
// Every tissue lays cells inside limits, names only known stains, and paints without a broken number
for (const [k, t] of Object.entries(TISSUES)) for (const seed of [1, 2]) {
  const f = field(k, seed); if (f.cells.length > 6000) fail(`tissue ${k}: ${f.cells.length} cells is too many`); if (f.items.length > 9000) fail(`tissue ${k}: ${f.items.length} items is too many`);
  for (const s of t.stains ?? ['he']) if (!STAINS[s]) fail(`tissue ${k}: unknown stain ${s}`); for (const c of f.cells) for (const m of Object.keys(c.k.marks ?? {})) if (!STAINS[m]) { fail(`tissue ${k}: cell "${c.k.name}" has unknown stain ${m}`); break; }
  for (const v of [{ x: 0, y: 0, w: 720 }, { x: 200, y: 150, w: 180 }]) if (paint(f, STAINS.he, v).some((p) => /NaN|undefined|Infinity/.test(p.d))) fail(`tissue ${k}: broken drawing`);
}
console.log(`Microscope: ${Object.keys(TISSUES).length} tissues, ${Object.keys(STAINS).length} stains.`);

// The sign-out desk: every chance table adds up, the table agrees with the picture, and a careful player names most slides with few looks
let hit = 0, all = 0, looks = 0;
for (const d of LIST) {
  if (!topicIds.has(d.topic)) fail(`desk ${d.id}: unknown topic ${d.topic}`); for (const k of Object.keys(d.site)) if (!SITES[k]) fail(`desk ${d.id}: unknown site ${k}`); for (const k of d.slides) if (!TISSUES[k]) fail(`desk ${d.id}: unknown slide ${k}`); for (const k of d.on) if (!ACTIONS.some((x) => x.id === k)) fail(`desk ${d.id}: unknown stain ${k}`);
  for (const k of Object.keys(d.p)) { const a = ACTIONS.find((x) => x.id === k); if (!a) fail(`desk ${d.id}: unknown look ${k}`); else for (const o of Object.keys(d.p[k])) if (!a.out.some((x) => x.id === o)) fail(`desk ${d.id}: unknown answer ${k} ${o}`); if (Object.values(d.p[k]).reduce((s, v) => s + v, 0) > 1.0001) fail(`desk ${d.id}: ${k} adds to more than 1`); }
  for (const a of ACTIONS) { const t = chances(d, a).reduce((s, v) => s + v, 0); if (!(Math.abs(t - 1) < 1e-6)) fail(`desk ${d.id}: ${a.id} adds to ${t}`); }
  for (const k of d.slides) for (const a of ACTIONS) if (a.dye && a.dye !== 'ki67' && !d.p[a.id] && onSlide(d, k, 3, a) !== d.on.includes(a.id)) fail(`desk ${d.id}: ${a.id} on slide ${k} does not match the table`);
  for (const k of d.slides) ['low', 'high', 'extra'].forEach((w, i) => { if (!((d.p[w]?.[SEEN[k]?.[i]] ?? 0) >= 0.1)) fail(`desk ${d.id}: reading ${w} of slide ${k} is not in the table`); });
  let ok = 0; for (let s = 1; s <= 12; s++) { const g = play(unknown(s * 131, 'any', d.id)); if (g.right) ok++; looks += g.n; } hit += ok; all += 12; if (ok < 8) fail(`desk ${d.id}: a careful player finds only ${ok} of 12`);
}
if (hit / all < 0.9) fail(`desk: a careful player finds only ${Math.round((100 * hit) / all)}%`);
console.log(`Desk: ${LIST.length} diagnoses, a careful player names ${Math.round((100 * hit) / all)}% with ${(looks / all).toFixed(1)} looks.`);

if (errs.length) {
  console.error(`Content check failed (${errs.length}):\n- ${errs.join('\n- ')}`);
  process.exit(1);
}
console.log(`Content OK: ${SOURCES.length} sources (${unused.length} listed but not cited inline), ${TOPICS.length} topics, ${toolKeys.size} tools, ${QUESTIONS.length} questions, ${CASES.length} cases, ${FLASHCARDS.length} flashcards.`);
if (unused.length) console.log(`Not cited anywhere: ${unused.join(', ')}`);
