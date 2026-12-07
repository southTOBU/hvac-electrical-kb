# AGENTS.md — FIELD MASTER · 商用暖通与制冷实战工作台 (v6)

## Commands (Windows PowerShell 5.1: no `&&`, use `;`)
- Install: `npm.cmd install --prefer-offline --registry=https://registry.npmmirror.com` (pin exact versions; new deps must be published ≥ 7 days)
- Content gate (KPs, troubleshooting trees, 28 cases incl. PT consistency): `node scripts/validate-content.mjs --quiet` → must print `0 个错误，0 个警告`
- Typecheck + build: `npm.cmd run build`
- Preview (serves `dist/`): `npm.cmd run preview` → http://127.0.0.1:5188 (hash routes: `#/roadmap`, `#/casebook`, `#/real-plant`, `#/hardware-lab`, `#/thermo-lab`, `#/triage-drills`, `#/studio`)
- Design detector: `C:\Users\Snow\.claude\skills\impeccable\scripts\impeccable.cmd detect --json src/` → `[]`
- Sync Obsidian case portfolio after editing any case: `node scripts/export-vault.mjs --dry`, then `node scripts/export-vault.mjs` (writes `H:\Project\HVAC-Field-Vault\04_25宗中外实战案例作品集\`; existing `CASE-NN_*` files are overwritten in place by prefix, so check the dry run first)
- Python one-offs: `uv run --no-project python ...` (CoolProp: `uv run --no-project --with CoolProp python ...`)

## Architecture
- `content/`: 114 Markdown knowledge points + `taxonomy.json` + 17 troubleshooting trees (bundled by `src/data/contentStore.ts`).
- `src/data/caseStudies/*Cases.ts`: 28 six-stage case files (`types.ts` schema; `jobType` = breakdown | ppm | install | compliance; family `nz-ops` holds the NZ PPM / install / compliance cases). Files must use `import type` so Node can load them directly (validator + vault exporter rely on Node type stripping).
- `src/engines/thermoEngine.ts`: PT / fault engine (Antoine fits verified vs CoolProp ±0.1–0.4 K, R404A ±1.4 K at −40 °C). The casebook's live PT chips and the validator's PT check both use it.
- `src/App.tsx`: shell (left rail ≥1024px; top bar + 5-key tab bar below), hash routing, solved-case + read-KP progress.
- `src/components/FieldCasebook.tsx`: dossier (job card, slate instrument panel, lock-in decision, predict→reveal timeline, vacuum reference chart, bench links).
- `src/styles/blueprint.css`: single stylesheet. Tokens at the top; v6 shell / route / dossier / studio layers and responsive rules at the end.

## Design system
- `PRODUCT.md` (product truth), `DESIGN.md` + `.impeccable/design.json` (visual system), `.impeccable/surfaces/src-app-tsx.md` (direction contract).
- World is pinned: Braun technical manual × IEC schematic × Fluke instrument. Vellum `#F5F4EF` / slate `#101317`, copper `#C2541A` (amber `#F5A524` dark) as the only accent.
- Mono only for measurements and codes. No kickers above headings, no boxes nested in boxes, no copper for selection states.

## Content rules
- Every `X barG` / `X kPa(g)` followed by a saturation temperature must match `thermoEngine` (tolerance 1.0 K; R404A 1.5 K). The validator fails the build otherwise.
- Cases are composites; keep the `provenance` line honest and never present them as real job records.
