---
title: Supermarket Display Cases — Air Curtains & Dixell / Carel Parameters
summary: Protect invisible vertical air curtains from load-line overstacking and store ceiling drafts, spot dead case fans, and master universal Dixell/Carel settings (Hy, id, dtE, Md, Fdt, Fnd, Pb1/Pb2)!
---
## In plain English

Open multi-deck dairy & meat cases look open to the shop, yet stay cold behind an invisible sheet of falling air—the **Air Curtain**! Whenever store HVAC drafts blow across it or shelf-stackers pile stock over the **Load Line**, warm humid aisle air sucks straight into the coil and freezes it solid—cranking setpoint down only freezes it faster[^1]!

## How it works

### Why Vertical Air Curtains Fail & Ice Up Coils[^1]

Chilled air pumps up the rear plenum and sheets smoothly out the **top honeycomb grille** down into the **front return slot**:
1. **Store Diffuser Cross-Drafts / Door Drafts:** Blow `24 °C / 55% RH` shop air sideways straight through the curtain onto `-6 °C` fins!
2. **Stock Over Load Line / Hanging Price Tags:** Deflects cold curtain out into the aisle while warm air enters return (`Pb1` stays warm → valve stays 100% open → coil builds solid ice!).
3. **Dead Under-Deck Case Fan (`1 of 3` out):** Stagnant fin section freezes sideways across the whole coil!

### Universal Dixell / Carel Parameter Map[^2]

1. **Temp & Cycling:** `Set` (cut-out), **`Hy / rd`** (`2.0–3.0 K` diff), **`AC / c1`** (`2–3 min` anti-short-cycle).
2. **Defrost:** `td / dty` (`EL` / `in` hot gas / off-cycle), **`id`** (`4–6 h` interval), **`Md`** (`30–45 min` max), **`dtE`** (`+8–12 °C` term), **`Fdt`** (`2–5 min` drip).
3. **Fans:** `FnC` (fans off/on), **`Fnd`** (`1–3 min` delay post-defrost), `FSt` (high-temp fan hold).
4. **Probes & Alarms:** **`Pb1`** (return air), **`Pb2`** (coil defrost), `ALU / ALL` alarms, `ALd` (`30–60 min` defrost/restock alarm mute).

> [!INTERVIEW]
> **Say it on site (20 s):**
> "Before putting gauges on an iced-up `+10 °C` dairy case, I check Air → Defrost → Controls → Gas: inspect Load-Line overstacking, store ceiling drafts blowing the air curtain, clogged honeycombs, and dead under-deck fans; then force manual defrost checking heater amps, `Pb2` coil temp, Drip Delay (`2–5 min`), and Fan Delay (`1–3 min`) before touching EEVs or superheat."

## Key figures

| Control Parameter | Dixell Code | Carel Code | Open Case Benchmark | Source |
| --- | --- | --- | --- | --- |
| Differential | `Hy` | `rd` | `2.0–3.0 K` | OEM Manuals[^2] |
| Defrost Interval | `id` | `dl / dI` | `4–6 h` (shop RH dependent) | Display specs[^1] |
| Termination Temp | `dtE` | `dt1` | `+8 to +12 °C` | OEM Manuals[^2] |
| Max Defrost Time | `Md` | `dP1` | `30–45 min` | Same[^2] |
| Drip / Fan Delay | `Fdt / Fnd` | `dd / Fd` | `2–5 min` / `1–3 min` | Same[^2] |

## Testing on site

1. **Tissue Paper Air-Curtain Test:** Hold light tissue near front centre—healthy curtains draw it **smoothly straight down** into the return slot! Horizontal flutter spots store AC drafts; pull deck plates to confirm every bottom EC fan spins cleanly!
2. **Read `Pb1` vs `Pb2` Live:** Coil encased in ice while `Pb2` reads `+12 °C` exposes a wet drifted sensor or slipped probe!
3. **Audit `Pr2` Hidden Menu:** Restore `Hy`, `dtE`, `Md`, `Fdt`, `Fnd` rather than masking frost by dragging `Set` below `0 °C`!

## Common faults

| Symptom | Culprit | Fix |
| --- | --- | --- |
| Iced weekly; bottom cold, top warm | Stock above **Load Line**, dirty honeycomb, ceiling diffuser draft | Clear honeycomb, drop stock under Load Line, redirect store diffuser vanes |
| Island freezer stuck `-10 °C` | One dead bottom fan OR poorly clipped Night Blind blocking return | Swap dead fan; adjust night blind hooks clear of return slot |
| Screen claims `+3 °C` while food spoils `+9 °C` | `Pb1` stuffed in cold discharge OR encased in ice | Relocate `Pb1` cleanly into return airflow & ice-calibrate! |

## Memory hooks

- *Check tissue curtain → load line → honeycombs → deck fans → `Pb1/Pb2` → defrost settings BEFORE grabbing manifold gauges!*

> [!NZ]
> NZ supermarkets strictly monitor `M1/M2` product core compliance (`-1 to +5 °C` per **MPI / ISO 23953**[^3]) via central **Danfoss AK-SM / Emerson E2** Modbus networks—fitting night blinds or glass retrofit doors to slash open-case frost & energy!

[^1]: ISO 23953-2 / GB/T 21001.2 Commercial Refrigerated Display Cabinets (Air Curtain & Load Lines).
[^2]: Dixell XR60CX & Carel IR33+ Commercial Refrigeration Controller Manuals.
[^3]: NZ Ministry for Primary Industries (MPI) Retail Display Case Temperature Compliance.
