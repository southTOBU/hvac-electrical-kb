---
title: Dual-Stage Deep Vacuum, 500 Microns & 15-Minute Decay Curves
summary: Ditch blind -0.1 MPa manifold dials—pull through core removal tools & 3/8" hoses to ≤ 500 µm (≤ 250 µm commercial) measured furthest from the pump, then read the 15-minute decay curve!
---
## In plain English

Standard blue compound gauges stop reading around `10,000–25,000 microns`—practically blind while pools of water still boil inside cold coils! Proper dehydration demands a **two-stage vacuum pump (`≤ 15 µm`), valve core removal tools (VCRTs), wide 3/8" hoses, a remote digital micron gauge pulling `≤ 500 µm` (`≤ 250 µm` commercial), and a passed 15-minute Standing Decay Test**!

> [!WARNING]
> **NEVER power or 500 V [[meter.megger|Megger]] a hermetic compressor under deep vacuum!** Low-pressure gas crashes breakdown voltage (Paschen’s Law), arcing across glass terminal pins and destroying stator windings instantly!

## How it works

### Why `-0.1 MPa` Analog Dials Are Blind[^1][^2]

`1 atm = 760,000 microns` (`1 µm ≈ 0.1333 Pa`). At `20 °C`, water still boils around `17,500 µm`—so a pinned `-0.1 MPa` analog needle hides huge trapped moisture that later hydrolyzes POE oil into hydrofluoric/organic acids (**copper plating & ice plugs**)!

### 10× Faster Evacuation Rig[^1]

1. **Two-Stage Vacuum Pump (`≤ 15 µm`):** Change oil after every wet/large pull—milky oil stalls around 2,000 µm!
2. **Valve Core Removal Tools (VCRTs):** Pull restrictive Schrader cores cleanly to widen ports **5–10×** (using [[craft.copper-flare-swage]] care).
3. **Short Big-Bore `3/8"` or `1/2"` Vacuum Hoses:** Skip tiny manifold valves completely!
4. **Remote Digital Micron Gauge Behind Isolation Ball Valve:** Mount at the **furthest port from the pump**—NEVER directly on the pump tee (which measures pump air, not system moisture!) and isolate before breaking vacuum with gas!

## Key figures

| Vacuum Standard | Target Spec | Engineering Purpose | Source |
| --- | --- | --- | --- |
| Pump Ultimate Rating | **Two-stage `≤ 15 µm`** | Single-stage pumps fail wet commercial runs | RSES Practice[^1] |
| Residential / Small Split | **`≤ 500 µm`** (`~67 Pa`) | Drops residual water below POE saturation | ASHRAE / OEM[^2] |
| **Commercial Chiller / VRF / Cold Chain** | **`≤ 250–300 µm`** | Protects hygroscopic POE + long manifolds | OEM Commissioning[^2] |
| Standing Decay Hold | **Valved off `15 minutes`** | Separates dry, wet, and leaking systems | Acceptance spec[^3] |
| Pass Ceiling | **Plateaus steady `≤ 500 µm`** | Proves BOTH dry AND leak-tight | Same[^3] |

## Testing on site

Pull below target (e.g. `280 µm`), shut the pump isolation valve, stop the pump, and read the **15-minute Standing Decay Curve**[^3]:
1. **Curve A — Levels Flat `≤ 500 µm` (`280 → 360 → 410 µm` steady):** **CLEAN PASS!** Minor rise simply equalizes far coil molecules.
2. **Curve B — Climbs Then Plateaus Around `1,500–3,500 µm`:** **Tight pipe, STILL WET!** Trapped water/ice is sublimating up to vapour pressure (`~4,580 µm` @ 0 °C). **Fix:** Run **Triple Evacuation**—break vacuum with dry `OFN` to `+1.0 barG` (`10 min` sweep moisture), vent, and pull down `< 500 µm` twice!
3. **Curve C — Climbs Straight Up Toward Atmosphere (`360 → 3,300 → 10,000+ µm`):** **PHYSICAL LEAK!** Stop immediately and return to [[craft.pressure-test|staged OFN leak testing]]!

## Common faults

- **Pump stalls endlessly around `1,800 µm`:** Isolate pump alone on micron gauge—`99%` of the time milky water-logged pump oil or cracked hose O-rings caused it! Swap fresh pump oil and watch it dive under 50 µm in 2 minutes!
- **Winter false pass (`-5 °C`):** Frozen water droplets show low vapour pressure until summer thaw causes ice plugs—gently warm sumps/traps while pulling winter vacuums!
- **Sucking air pulling hoses off:** ALWAYS break vacuum with liquid/vapour refrigerant above `+1.0 barG` BEFORE re-inserting Schrader cores!

> [!INTERVIEW]
> **Say it on site (20 s):**
> "Analog gauges bottom out around 20,000 microns—useless for drying POE systems. I use a two-stage pump with fresh oil, pull Schrader cores with VCRTs, hook up 3/8" hoses directly, and read a digital micron gauge on the furthest port down to 250–500 µm. Valving off for 15 minutes tells the whole story: plateaus under 500 pass; plateaus at 1,800 mean moisture needing triple OFN breaks; straight climbs straight to atmosphere prove an active leak."

## Memory hooks

- *Compound dials are blind; pull cores, big short hoses, micron gauge far away; plateau ≤ 500 passes, plateau > 1,500 is water, straight climb is a leak!*

> [!NZ]
> In New Zealand **AS/NZS 5149.4** & commercial warranty sheets, vacuum pulls without calibrated digital micron decay logs (`≤ 500 µm`, recommended `≤ 250 µm` on POE) are rejected outright[^2][^4]!

[^1]: ASHRAE / RSES *Evacuation and Dehydration Practices*.
[^2]: Daikin / Carrier / Bitzer Commercial POE Evacuation Limits (`≤ 250–500 µm`).
[^3]: GB 50243 HVAC Construction Acceptance Code & 15-Minute Decay Criteria.
[^4]: AS/NZS 5149.4 Refrigerating Systems — Operation, Maintenance, Repair & Commissioning Records.
