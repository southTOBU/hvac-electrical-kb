# AGENTS.md — ELECTRO-HVAC ATLAS 智能暖通与低压电控知识工作台

## Commands
- Install dependencies: `npm.cmd install --prefer-offline --registry=https://registry.npmmirror.com`
- Start dev server (`http://127.0.0.1:5188`): `npm.cmd run dev`
- Typecheck & production build: `npm.cmd run build`

## Architecture & Extensibility (153 → 1400 Questions + Axiom Derivation Graph + HVAC Appliances)
- **Master Textbook Single Source of Truth**: `../新西兰计划_智能暖通低压电工与电控大师全解讲义.md` is imported via `?raw` and parsed dynamically by `src/utils/markdownParser.ts` into volumes and paginated sections. Any `[A-Z]\d{2,3}` token registered in `QUESTION_BY_ID` auto-renders as a zero-spoiler interactive chip. Keep Markdown pure CommonMark + Unicode (no raw `$` LaTeX strings).
- **Adding Future Question Batches (154–1382, Choice & True/False)**: Create `src/data/questionsBatchD.ts` (following `ExamQuestion` interface in `src/types.ts`, setting `questionType: 'judge'` with `{ A: '正确', B: '错误' }` for True/False items) and append to `RAW_QUESTIONS` in `src/data/questions.ts`. Bidirectional `relatedIds`, topology counters, `CommandPalette` (`Ctrl+K`), and FSRS flashcards update automatically.
- **First-Principles Mother Axioms & Trap Decoders**: `src/data/derivationChains.ts` houses `AXIOM_CLUSTERS` (12 mutual-deduction chains), `JUDGE_TRAP_ARCHETYPES` (7 True/False trap surgery rules), and `SYLLABUS_PILLARS` (2025 syllabus coverage radar).
- **Adding New HVAC Electrical / Electronic Equipment**: Append entries to `HVAC_APPLIANCES` in `src/data/topology.ts`.
- **Design System**: Strict Braun Instrument × Teenage Engineering × IEC Blueprint aesthetic (`src/styles/atlas.css`), governed by `.devin/skills/impeccable-craft`, `better-interface-polish`, `oil-direction-studio`, and `hvac-electrical-kb-architect`.
