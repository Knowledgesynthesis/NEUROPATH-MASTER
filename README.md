# Neuropath Master

Neuropathology for residents, students and anyone who reads a neuropathology report. Definitions, criteria, grades, cutoffs and trial results were checked in December 2026 and January 2027 against the paper, guideline or label they come from, and every fact on the site links to its source.

Live: https://neuropath-master.vercel.app

## What is in it

78 topics in 10 groups, 264 interactive tools, 546 board-style questions, 156 branching cases, 775 flashcards, 1,079 sources, and a sign-out desk of generated unknown slides.

- **The bench**: normal regions and cells, injury reactions, brain cutting, stains, electron microscopy, smears and frozen sections, molecular tests, copy number plots, patterns, rosettes, mimics.
- **Tumors**: gliomas of adults and children, glioneuronal tumors, ependymomas, embryonal, pineal and germ cell tumors, meninges, sella, nerve, lymphoma, metastasis, syndromes.
- **Everything else**: demyelination, leukodystrophy, dementia, infection, prion disease, vessels, head injury, lack of oxygen, CTE, malformations, epilepsy, the newborn brain, storage disease, muscle and nerve.

**The microscope**: 431 tissues and 114 stains. Each tissue is laid out from numbers, so every stain falls on the same cells. No patient image is used.

**The sign-out desk** (`/desk`): endless unknown slides with 40 diagnoses. Read the slide, order stains and tests at a cost, name it, choose what to do next. The end shows how each look moved the odds.

## Running it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type check, content check, then build
```

`npm run check` runs the content check on its own: every fact, question and case carries a known source, no answer index is out of range, every tool is placed on a topic, every formula reproduces its hand-worked value, every tissue draws without a broken number, and at the desk the table of stains agrees with the picture and a careful player names at least 90 in 100 slides. The build fails if any of that is wrong.

## How the content is organized

```
src/micro/                     the slide engine, the stains and the tissue recipes
src/components/micro/*.tsx     slide, microscope, brain map, chromosome plot, muscle and nerve fields
src/content/domains/*.ts       facts, questions, flashcards, cases and sources, by subject
src/components/tools/*.tsx     the interactive tools, keyed by the ids topics refer to
src/lib/clinical/*.ts          the pure functions behind the tools, each with self-tests
src/desk/*.ts                  the desk: what each diagnosis tends to show, and the odds engine
scripts/check-content.ts       the check run before every build
```

Progress is kept in the browser only. The site works offline after the first visit.

## What is not here

Items that could not be confirmed in full primary text are listed on the Sources page, with what the site leaves out and why.
