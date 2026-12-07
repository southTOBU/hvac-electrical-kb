---
name: FIELD MASTER · 商用暖通与制冷实战工作台
description: A technical manual you can operate. Braun / Rams technical manual × IEC schematic × Fluke instrument.
colors:
  vellum: "#F5F4EF"
  sheet: "#FFFFFF"
  sunken: "#EBE9E2"
  ink: "#1A1C1F"
  ink-2: "#44474D"
  ink-3: "#686B71"
  copper: "#C2541A"
  copper-ink: "#A8440F"
  blueprint-blue: "#1D4ED8"
  iec-vermilion: "#C4211D"
  iec-emerald: "#15803D"
  signal-ochre: "#8F5C00"
  slate: "#101317"
  slate-2: "#181C22"
  slate-ink: "#ECEAE3"
  fluke-amber: "#F5A524"
  lamp-ok: "#3DD68C"
  lamp-warn: "#E9C653"
  lamp-alarm: "#FF6A5C"
  dark-ground: "#101317"
  dark-sheet: "#171B21"
  dark-ink: "#E8E6DF"
  gauge-low: "#38BDF8"
  pt-on-slate: "#A9C2FF"
  diagram-live: "#EF4444"
  diagram-control: "#2563EB"
  diagram-earth: "#10B981"
  diagram-amber: "#F59E0B"
  diagram-amber-light: "#FBBF24"
  diagram-wire: "#94A3B8"
  diagram-wire-dim: "#8FA3B8"
  diagram-ok: "#4ade80"
  diagram-fault: "#f87171"
  refrigerant-r410a: "#D9468F"
  refrigerant-r134a: "#0EA5E9"
  refrigerant-r404a: "#EA580C"
typography:
  display:
    fontFamily: "Archivo Variable, PingFang SC, Microsoft YaHei UI, system-ui, sans-serif"
    fontSize: "40px"
    fontWeight: 740
    lineHeight: 1.12
    letterSpacing: "-0.022em"
  title:
    fontFamily: "Archivo Variable, PingFang SC, Microsoft YaHei UI, system-ui, sans-serif"
    fontSize: "27px"
    fontWeight: 740
    lineHeight: 1.32
    letterSpacing: "-0.014em"
  section:
    fontFamily: "Archivo Variable, PingFang SC, Microsoft YaHei UI, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 720
    lineHeight: 1.35
  body:
    fontFamily: "Archivo Variable, PingFang SC, Microsoft YaHei UI, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.75
  label:
    fontFamily: "Archivo Variable, PingFang SC, Microsoft YaHei UI, system-ui, sans-serif"
    fontSize: "12.5px"
    fontWeight: 600
    lineHeight: 1.5
  readout:
    fontFamily: "JetBrains Mono Variable, Cascadia Mono, Consolas, monospace"
    fontSize: "16.5px"
    fontWeight: 600
    lineHeight: 1.4
  numeral:
    fontFamily: "Archivo Variable, PingFang SC, Microsoft YaHei UI, system-ui, sans-serif"
    fontSize: "46px"
    fontWeight: 500
  reader-title:
    fontFamily: "Archivo Variable, PingFang SC, Microsoft YaHei UI, system-ui, sans-serif"
    fontSize: "32px"
    fontWeight: 740
  display-sm:
    fontFamily: "Archivo Variable, PingFang SC, Microsoft YaHei UI, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 740
  view-title:
    fontFamily: "Archivo Variable, PingFang SC, Microsoft YaHei UI, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 720
  title-sm:
    fontFamily: "Archivo Variable, PingFang SC, Microsoft YaHei UI, system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 740
  heading:
    fontFamily: "Archivo Variable, PingFang SC, Microsoft YaHei UI, system-ui, sans-serif"
    fontSize: "22.5px"
    fontWeight: 720
  heading-sm:
    fontFamily: "Archivo Variable, PingFang SC, Microsoft YaHei UI, system-ui, sans-serif"
    fontSize: "21px"
    fontWeight: 720
  ui:
    fontFamily: "Archivo Variable, PingFang SC, Microsoft YaHei UI, system-ui, sans-serif"
    fontSize: "13.5px"
    fontWeight: 550
  caption:
    fontFamily: "Archivo Variable, PingFang SC, Microsoft YaHei UI, system-ui, sans-serif"
    fontSize: "11.5px"
    fontWeight: 600
  micro:
    fontFamily: "Archivo Variable, PingFang SC, Microsoft YaHei UI, system-ui, sans-serif"
    fontSize: "10.5px"
    fontWeight: 600
rounded:
  tag: "2px"
  key: "3px"
  panel: "4px"
  instrument: "6px"
  pill: "999px"
spacing:
  xs: "6px"
  sm: "10px"
  md: "16px"
  lg: "24px"
  xl: "36px"
components:
  button-primary:
    backgroundColor: "{colors.copper}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.key}"
    padding: "0 14px"
    height: "36px"
  button-primary-hover:
    backgroundColor: "{colors.copper-ink}"
  button-key:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.key}"
    padding: "0 14px"
    height: "36px"
  chip-on:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.vellum}"
    rounded: "{rounded.key}"
    height: "30px"
  instrument-panel:
    backgroundColor: "{colors.slate}"
    textColor: "{colors.slate-ink}"
    rounded: "{rounded.instrument}"
    typography: "{typography.readout}"
---

# Design System: FIELD MASTER

## Overview

**Creative North Star: "A technical manual you can operate"**

This is a private training workbench for one person: a commercial HVAC/R technician preparing for New Zealand site work. Every surface reads like a page from a Braun service manual set over an IEC schematic. It uses a drafting-vellum ground, hairline rules, a ruled title block, and one focal instrument per sheet. Readings appear on slate the way a Fluke display does. Copper (amber at night) is the only voice that asks for action.

The world is dual-scene. Light vellum is for daytime study at a desk. Anodized slate is for the plant room at night, or for reading on a phone in a dim van.

**Key Characteristics:**
- One ruled sheet per workspace and one focal instrument. No boxes nested inside boxes.
- A left function rail on desktop, and a top bar plus a 5-key tab bar on mobile.
- Measurements always set in mono with tabular figures. Prose is never set in mono.
- IEC red / green / blue appear only as signal lamps and verdicts, never as decoration.

## Colors

### Primary
- **Copper Winding** (`#C2541A`, text `#A8440F`): primary actions, the current route station, the active rail icon, tick-meter fill, and step numerals. Dark theme: **Fluke Amber** `#F5A524`.

### Neutral
- **Drafting Vellum** (`#F5F4EF`): ground. **Sheet** (`#FFFFFF`): raised keys, panels and job cards. **Sunken** (`#EBE9E2`): segmented-control tracks and reasoning wells.
- **Ink** `#1A1C1F` / `#44474D` / `#686B71`: three text steps, each at least 4.5:1 on vellum.
- **Slate** (`#101317` / `#181C22`): instrument panels and readouts in both themes. In the dark theme the ground itself is slate.

### Diagram & refrigerant palettes
- Schematic SVGs (VFD cabinet, multimeter labs, plant photos) draw wires in their own signal palette: live `#EF4444`, control `#2563EB`, earth `#10B981`, amber energized `#F59E0B`/`#FBBF24`, de-energized wire `#94A3B8`. These colours are tied to the diagrams, not to UI chrome.
- Each refrigerant has an identifying colour in the thermo bench: R410A `#D9468F`, R134a `#0EA5E9`, R404A `#EA580C`, R32 `#2563EB`, R744 `#10B981`.

### Signals (IEC)
- **Vermilion** `#C4211D` for alarm, trap and LOTO. **Emerald** `#15803D` for normal, best move and done. **Ochre** `#8F5C00` for warn and noise. **Blueprint blue** `#1D4ED8` for instrument and tool tags, PT chips and cross-references.
- Panel lamps are tuned for slate: `#3DD68C` / `#E9C653` / `#FF6A5C`.

### Named Rules
**The One Voice Rule.** Copper is the only accent. Selection states use ink (black keys) or a raised sheet, never copper.
**The Lamp Rule.** Red, green and blue mean alarm, normal and instrument. A status is always paired with its word (正常 / 偏离 / 报警), never colour alone.

## Typography

**Display / UI:** Archivo Variable (self-hosted, wdth axis) for Latin and figures, falling back to PingFang SC / Microsoft YaHei UI for CJK.
**Readout:** JetBrains Mono Variable, with tabular-nums.

### Hierarchy
Ramp (px): 10.5 · 11.5 · 12.5 · 13.5 · 15 · 16.5 · 19 · 21 · 22.5 · 26 · 27 · 28 · 30 · 32 · 40 · 46. Every size in the stylesheet snaps to one of these steps (±0.5px).

- **Display** (740, 30–40px clamp, 1.12): one per view (通关路线, 案例卷宗).
- **Title** (740, 27px, 1.32): the job-card title and the reader title (32px).
- **Section** (720, 19px): dossier stage titles next to a circled step numeral.
- **Body** (400, 15–15.5px, 1.75–1.85): long-form at 66–74ch.
- **Label** (600, 12–13px): column headers, rail groups, meta.
- **Readout** (mono 600, 16.5px): instrument values; inline `.fig` at 0.93em inside prose.

### Named Rules
**The Measurement Rule.** Mono exists only for values, codes and ids (`9.82 barG`, `CASE-01`, `draw.vfd-pump-clone-law`). Never use it for sentences.
**The No-Kicker Rule.** No eyebrow labels above headings. A label either becomes part of the heading (the inline 下一步 tag) or moves to a side column (the stage number column).

## Layout

- Desktop: a fixed 236px rail, with content beside it at up to 1180px (route) or 1480px (casebook, benches).
- Casebook: a 304px sticky finder and a dossier (max 900px). Below 1180px the finder becomes a drawer.
- Studio: a 264px index and the reader (max 820px). The bench dock is inline at ≥1500px and a floating sheet below that.
- ≤1023px: the rail is replaced by a 52px sticky top bar and a fixed 5-key tab bar (路线 / 案例 / 实景 / 实训 / 精读). The bench views add a segmented bench switch.
- More space above a heading than below it. Stages and dossier sections are separated by hairlines, not cards.

## Elevation & Depth

Flat by default; structure comes from 1px rules (`rgba(26,28,31,.11)` / `.22`).
- **Raised key:** `0 1px 2px rgba(16,19,23,.07–.08)`. Used only on the selected rail link, the selected segment and the active bench tab.
- **Float:** `0 1px 2px rgba(16,19,23,.06), 0 16px 40px -12px rgba(16,19,23,.28)`. Used only on the drawer, the floating dock and the search modal.

## Shapes

Machined radii: keys 3px, panels 4px, instruments and the next-up panel 6px. Circles are used only for route stations, timeline nodes, sense badges and lamps. The job card has a 1.5px ink outline, like a drawing title block.

## Components

### Buttons
- **Primary** (copper, 36px; 46px for lg): one per view region. Hover darkens to copper-ink.
- **Key** (sheet with a 1px rule): secondary actions. **Quiet** is transparent. **On** (emerald tint) is for toggled states such as 已掌握 / 已攻克.
- **Text button:** copper-ink text and underline on hover, for tertiary paths.

### Segmented control
Sunken track; the selected segment is a raised sheet key. Used for sub-views, the view lens, the reading mode and region filters.

### Chips
30px, ruled; selected chips are solid ink (Braun black key). Used for case-family filters and troubleshooting-tree pickers.

### Navigation
Rail links are 36px with icon, label and a mono hint. The active link is a raised sheet with a copper icon. Mobile tabs are icon over label; active is ink text with a copper icon.

### Instrument panel (signature)
Slate, 3 columns (测点 / 实测 / 正常基准). Each row has a lamp and a status word; the reading is in mono and coloured by status. Live **PT chips** convert any `barG` / `kPa(g)` value to a saturation temperature through `thermoEngine`.

### Lock-in decision (signature)
Options A/B/C are ruled rows. Selecting one turns its key ink; **锁定这一刀** (copper) locks the choice. A stamp (最佳第一刀 / 踩坑) settles in at 240ms with an exponential ease-out, and every option's verdict unfolds.

### Verification timeline
A 36px ink-ring node on a 2px rule. Each step shows an instrument tag (blueprint blue) and the action, then a dashed **揭晓读数** key. The revealed slate readout has amber figures, followed by a copper-arrow deduction.

## Do's and Don'ts

### Do:
- **Do** put every measurement on slate, or in `.fig` mono inside prose.
- **Do** pair every lamp colour with its word.
- **Do** derive PT values from `thermoEngine`; the validator rejects inconsistent pairs.
- **Do** keep one copper primary action per region.

### Don't:
- **Don't** nest bordered boxes inside bordered boxes; use hairlines and spacing.
- **Don't** put eyebrow or kicker labels above headings.
- **Don't** use copper for selection; selection is ink or a raised sheet.
- **Don't** use one-sided stripes, gradient text, glass, or zero-offset glows.
- **Don't** set Chinese prose in mono.
