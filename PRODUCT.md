# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

One person: the owner. A Chinese commercial HVAC/R and low-voltage electrical trainee preparing to work as a commercial HVAC/R technician in New Zealand (target about NZ$32/h, WHV trial shift → AEWV ANZSCO 342111). The secondary audience is the same person preparing for the 2027 Ningbo spring recruitment; that track is now a filter, not a headline (confirmed 2026-12-07).

Job: build field reasoning and muscle memory for the jobs a first-year NZ commercial tech actually gets: breakdown call-outs, planned maintenance (PPM) rounds, installs and commissioning, compliance paperwork, and talking to facilities managers and foremen.

## Product Purpose

A private, local training workbench. It turns real plant photos, physics models, and long-form field case files into practice that feels like being on site. Success means the owner can walk onto a NZ commercial site and handle common faults and routine work without freezing. Coverage is calibrated to that goal, not to a four-year apprenticeship syllabus or a 10-year master.

## Positioning

It is built around the owner's own 11 photos of a real chiller plant. It also has a deterministic refrigerant PT and fault engine and 28 case files written in six stages, from the client's call through the verification readings to an English Simpro-style job sheet. Every case runs from a misleading client call to readings that are checked with real instruments.

## Operating Context

- Runs locally (`npm.cmd run preview`, http://127.0.0.1:5188), used on a desktop around 1440 px wide and on a phone around 390 px wide.
- Mirrors the case files into the Obsidian vault `H:\Project\HVAC-Field-Vault\04_25宗中外实战案例作品集\`.
- Content lives in `content/` (114 Markdown knowledge points, 17 troubleshooting trees) and `src/data/` (cases, drills, OEM alarms, plant hotspots).

## Capabilities and Constraints

- Seven workspaces: the 85-point route, the case file library, the real plant tour, the physics models with the multimeter lab, the dual-gauge thermo bench and triage, blind troubleshooting with spoken drills and the NZ hub, and the reading library.
- Personal use only; there is no commercial distribution.
- Windows PowerShell 5.1 environment; Python runs through `uv run --no-project python`.
- Gates: `node scripts/validate-content.mjs --quiet` (0/0), `npm.cmd run build`, `impeccable detect`.

## Brand Commitments

- The visual north star is pinned (confirmed with the owner on 2026-12-07): "Dieter Rams / Braun Technical Manual meets IEC Electrical Schematic Blueprint and Fluke Digital Multimeter". Ground: drafting vellum `#F5F4EF` (light) and anodized instrument slate `#101317` (dark). Accent: copper winding / Fluke amber. IEC red, green and blue are semantic signals only.
- Navigation: a slim left function rail on desktop, and a bottom tab bar on mobile.
- Craft bar named by the owner: Bartosz Ciechanowski, Brilliant.org, Linear, Stripe Docs, Teenage Engineering.

## Evidence on Hand

- 11 real plant photos in `public/field-media/` (taken by the owner).
- The case files are labelled as composites ("高保真行业综合实录"). They are not real job records and must never be presented as such. Customer names, job numbers and site names are illustrative.
- Refrigerant PT values must match the engine in `src/engines/thermoEngine.ts`, which is checked against CoolProp to within 0.1–0.4 K for R134a, R410A, R32 and R744 in the 0–50 °C range.

## Product Principles

1. Field truth over drama. Every number must be physically consistent, and the validator enforces PT consistency.
2. Show before telling. A reading against its normal band, a timeline or a small diagram beats a paragraph.
3. Make the learner commit before revealing. Predict first, then show the answer.
4. Tie everything together. Each case step links back to the knowledge card and the bench that trains it.
5. NZ first. Terms, job sheets and compliance follow NZ practice; China practice is a comparison lens.
