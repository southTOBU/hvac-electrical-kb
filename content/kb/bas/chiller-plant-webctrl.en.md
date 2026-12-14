---
title: WebCTRL Chiller Plant Sequencing — 19XR + 30XW Staging & 300 s / 360 s Interlocks
summary: Unpack real Carrier WebCTRL plantroom automation—pair three 19XR centrifugals with one 30XW low-load screw, stage up fast (90% / 1 min) vs down slow (55% / 10 min), and protect barrels via 300 s pump / 360 s valve timers!
---
## In plain English

Modern commercial chiller plants aren’t staged by hand—automation brains like **Carrier WebCTRL** pair **three high-COP `19XR` centrifugals for peak afternoons with one `30XW` screw chiller for low overnight loads** (dodging surge!), staging UP quickly (**`90% / 1 min`**) vs DOWN patiently (**`55% / 10 min`**), and shutting down via **`300 s` pump overrun → `360 s` valve close**[^1]!

> [!DANGER]
> **Manual Override Trap:** Switching WebCTRL points to `Hand/Override` can bypass protective interlocks! NEVER override CHW pumps ON while `Valve Feedback = 0% Open` (dead-heads 55 kW pumps & bursts couplings!), and NEVER close valves under running pumps! Clear every Override back to Auto before leaving!

## How it works

### 1. Why Mix Centrifugals (`19XR`) + Screw (`30XW`)?[^1]

Centrifugals maximize peak COP yet **surge violently below ~20–30% load**; twin-screw slide valves cruise smoothly down to light loads—so night/shoulder schedules force the small screw online first (`Min Units = 1 Small`) while saving giant centrifugals for warm peaks!

### 2. Four Golden WebCTRL Numbers[^1][^2][^3]

1. **Fast Stage-Up (`≥ 90%` load for `1 min`, or supply temp `+2 K` overshoot):** Valve open proof → CW/CHW pumps → flow proof → lag chiller!
2. **Slow Stage-Down (`≤ 55%` load for `10 min`):** `10:1` hysteresis stops expensive compressor short-cycling!
3. **Twin Shutdown Timers:**
   - **Pump Overrun `300.0 s` (`5 min`):** Flushes residual cold off evaporator copper after compressor stop!
   - **Butterfly Valve Delay `360.0 s` (`+60 s` past pump stop):** Waits for water inertia to hit zero before closing—preventing hydraulic water hammer!
4. **Roof Wet-Bulb Reset (`WB Temp`):** Towers track `CWS − WB` (`3–5 K` Approach), staging 7 tower VSDs dynamically without wasting fan kWh!

## Key figures

| WebCTRL Point | Typical Setting | Engineering Purpose | Source |
| --- | --- | --- | --- |
| Stage-Up Trigger | **`90.0%` / `1–5 min`** | Prevents overload & carries afternoon spikes | PlantCTRL[^1] |
| Stage-Down Trigger | **`55.0%` / `10–15 min`** | Heavy hysteresis prevents compressor cycling | ASHRAE G36[^2] |
| Pump Overrun Delay | **`300.0 s` (`5 min`)** | Eliminates stagnant post-stop barrel freezing | Design code[^3] |
| Isolation Valve Close | **`360.0 s` (`Pump + 60 s`)** | Eliminates 55 kW pump valve-slam water hammer | Same[^3] |
| Loop ΔP Bypass Valve | `0.0%` normal (`opens low flow`) | Protects minimum evaporator flow when zones shut | ASHRAE G36[^2] |

## Testing on site

1. **Catching the Classic `100% Cmd / 0% Open` Valve Fault:** Screen commands Chiller #1 CHW Valve `100%` yet reads `0% Open` stalling the whole stage-up! Walk down to the valve **stem pointer FIRST**: pointer 90° open + cool flowing pipe = faulty `$30` actuator end-switch (`S4–S6`); pointer shut = check actuator `24 V` power/fuse or jammed manual clutch!
2. **Ignore `0.1–0.4 Hz` VSD Zero Drift:** When run proof is grey and door ammeter reads `0 A`, tiny analog output drift is completely normal!

> [!INTERVIEW]
> **Say it on site (20 s):**
> "In Carrier WebCTRL, pairing a screw chiller with centrifugals handles light night loads without surge. Staging uses asymmetric hysteresis—up fast around 90%/1 min, down slowly around 55%/10 min—followed by 300-second pump overrun and 360-second valve closing to stop barrel freezes and water hammer. If a chiller won’t stage, I check valve Command-vs-Feedback and H-O-A switches first."

## Common faults

- **Command ON, Plant Idle:** (1) Door H–O–A left in Hand/Off; (2) Valve limit stuck `0% Open`; (3) VSD fault relay `KA3` latched!
- **Leaking CHW Bypass Valve (`stuck 30% open`):** Short-circuits supply straight into return causing `"low ΔT syndrome"` (`1.5 K` header ΔT) tricking BMS out of staging lag chillers while upper floors overheat!

## Memory hooks

- *Small screw takes light loads; up 90%/1 min, down 55%/10 min; pump 300 s, valve 360 s; check stem pointer BEFORE draining risers on `0% Open`!*

> [!NZ]
> Auckland towers & Christchurch hospitals run **WebCTRL, Niagara N4, Siemens Desigo & Trend BMS**—mastering **Wet-Bulb Reset, End-Switch Interlocks & 5-Min Pump Overrun** separates commercial Tier 1 techs immediately!

[^1]: Carrier / Automated Logic WebCTRL PlantCTRL Sequencing Engineering Guides.
[^2]: ASHRAE Guideline 36 High-Performance Chiller Plant Sequences.
[^3]: GB 50736 Chiller Plant Sequencing & Pump Overrun Interlocks.
