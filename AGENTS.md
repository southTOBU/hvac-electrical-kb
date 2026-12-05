# AGENTS.md — 暖通空调与低压电控工程图典 (ELECTRO-HVAC ATLAS v2)

## Commands
- Install dependencies: `npm.cmd install --prefer-offline --registry=https://registry.npmmirror.com`
- Validate content layer (91 KPs + 9 troubleshooting trees + 153 questions): `node scripts/validate-content.mjs`
- Start dev server (`http://127.0.0.1:5188`): `npm.cmd run dev`
- Typecheck & production static build (`dist/`): `npm.cmd run build`
- Serve production static bundle (`http://127.0.0.1:5188`): `npm.cmd run preview` (or double-click `启动本地预览.bat`)

## v2 Content-First Architecture
- **Content Single Source of Truth (`content/`)**:
  - `content/taxonomy.json`: 12 domains (`fund`, `motor`, `comp`, `ctrl`, `prot`, `inv`, `sens`, `draw`, `meter`, `ts`, `safe`, `bas`), 91 knowledge points, and 9 troubleshooting trees.
  - `content/kb/<domain>/<slug>.md`: 91 structured Markdown articles with YAML frontmatter, cross-links (`[[kp]]`, `[[ts.xxx]]`, `[[Q:xxx]]`), standard citations, and `[!NZ]` AS/NZS 3000 comparison blocks.
  - `content/troubleshooting/*.json`: 9 dual-mode (guided decision tree + blind fault simulation) troubleshooting trees.
  - `content/questions/*.json`: 153 exam questions bound to knowledge points (stems/options/answers locked against `scripts/v1-question-lock.json`).
- **Frontend Modules (`src/`)**:
  - `src/data/contentStore.ts`: Bundles `content/` at build time via `import.meta.glob`, computes Sugiyama DAG layers, indexes full-text search, and persists progress/wrong-book/theme in `localStorage`.
  - `src/styles/blueprint.css`: Swiss IEC Blueprint & Spatial Atlas design system (Light & Dark blueprint themes, responsive desktop/mobile).
  - `src/components/BlueprintGraph.tsx`: Zoomable, pannable, domain-filterable 91-node Knowledge Graph.
  - `src/components/MarkdownSheet.tsx`: Blueprint monograph renderer with inline cross-reference chips and footnotes.
  - `src/components/CircuitMultimeterLab.tsx`: 4 interactive fault-injection schematics paired with a virtual True-RMS Multimeter / 500V Megger / Clamp Meter.
  - `src/components/TroubleshootingSim.tsx`: Guided & blind-test troubleshooting simulator.
  - `src/components/QuestionHub.tsx`: Knowledge-subordinate question practice, Wrong-Question Notebook (`错题本`), and FSRS spaced-repetition scheduler.
