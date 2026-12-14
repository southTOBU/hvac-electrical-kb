# NZ English editions

English is a presentation layer. A translation adds no second topic, case, fault tree or exam record. The shell remembers `en-NZ`, `dual` or `zh-CN` in `field-master.language`. Dual mode lets the reader switch the current item to the Chinese source. A missing or incomplete edition shows a translation-pending notice. The shell dictionary is in `src/language.tsx`; some bench controls and drawing captions still use the source language.

## Knowledge articles

1. Leave `content/kb/<domain>/<slug>.md` in place. Add `<slug>.en.md` beside it. See `content/kb/safe/first-aid.en.md`.
2. Supply single-line `title` and `summary` in front matter, then the English Markdown body. Only publish a complete article: the English body replaces the original body, not individual paragraphs. Retain warnings, footnotes and source references. Do not duplicate taxonomy or prerequisite records.
3. Preserve `[[domain.slug]]` targets. `## Principles` or `## How it works` mounts the topic's inline experiment where one exists. Preserve the original diagram fences and their contents so the same drawing is selected; the reader replaces supported diagrams with SVG.

## Trees, cases and exam questions

Add an entry to the matching object in `content/en-NZ.json`. Lookup keys are the original IDs, **not** translated titles, display numbers or shuffled positions. Missing or blank fields fall back to the source. Keep `complete` unset until the whole entry has been checked. The flag is an editorial assertion, not an automatic translation audit.

| Object | Example key | What to supply |
| --- | --- | --- |
| `trees` | `ts.contactor-chatter` | Translate headings, symptom descriptions, test instructions and outcome text. Key tests and faults by ID. Under `tree.nodes`, keep node IDs and branch order; translate `why` and `when`, never `test` or `next`. |
| `cases` | `case-29` | Follow `FieldCaseStudy` in `src/data/caseStudies/types.ts`, not the short case authoring format. Key `stage3Hypothesis.options` by original option ID with `text` and `bossFeedback`. Keep telemetry, verification and acceptance lists in source order. Case-decision questions use this same edition. |
| `questions` | `118` | Supply `stem`, `derivation`, `trap`, `field` and, for choices, the full `options` array in source order. The engine shuffles the original choices and maps only the displayed labels. Never provide a translated answer key. |

For lists without item IDs, use the original positions. Keep every option distinct, including options that are wrong or unsafe. Preserve all readings, signs, units, safety outcomes and provenance. Do not convert an archived nameplate or a recorded value to a nominal NZ supply. If two different readings become indistinguishable in translation, revise the wording; the evidence score still uses the original observations.

## Verify a batch

Run `npm.cmd test` and `npm.cmd run build`. With `npm.cmd run preview` serving the build on port 5188, run `node scripts/check-library-ui.mjs` for the two-width edition checks or `npm.cmd run test:ui` for the full suite. The sample routes are `#/studio/safe.first-aid`, `#/triage-drills/sim/ts.contactor-chatter`, `#/casebook/case-29` and `#/exam/safe.first-aid`. If the sample translations change, update the wording assertions without removing the route, draft, evidence or marking checks.
