---
title: Centrifugal IGV Surge Rescue & Oil-Free Maglev Power-Loss Rules
summary: Rescue surging IGV centrifugals by dropping CW temp / opening HGBP, and NEVER switch off mains power under load on 40,000 RPM Oil-Free Maglev chillers (Soft-Stop to 0 RPM first!).
---
## In plain English

Traditional large centrifugals hate **"light night loads + hot condenser water"**, slipping into violent reverse-flow **Surge**—while modern **Oil-Free Maglev centrifugals** hover at up to `48,000 RPM` on active magnetic fields and **MUST NEVER have mains switches pulled under load** without capacitor/regen soft-rundown to `0 RPM`!

> [!DANGER]
> **MAGLEV KILLER RULE: NEVER throw main MCCBs or smash E-stops while an Oil-Free Maglev runs under load** (life emergencies excepted)! At `18,000–48,000 RPM` with ZERO oil, cutting ride-through regen energy slams the spinning rotor straight onto limited-life ceramic **Touchdown Bearings**, shattering a six-figure compressor!

## How it works

### Conventional Centrifugal IGV & Surge (`High Ratio + Low Flow`)[^1][^2]

Spinning impellers throw velocity energy into diffuser volutes while **Inlet Guide Vanes (`IGV`, `0–100%`)** throttle flow. At light night load (`IGV 15–25%`) paired with hot tower water (or scaled tubes), diffuser backpressure shoves discharge gas backwards straight out the impeller mouth every second—cycling violently (**Surge**)!

### Oil-Free Maglev Architecture (Danfoss Turbocor)[^3]

1. Direct-drive PM motor (`18,000–48,000 RPM`) + [[inv.dc-bus|VSD]].
2. **5-Axis Active Magnetic Bearings (`AMB`):** `10+ kHz` position feedback floats shaft inside `0.15–0.30 mm` air gap with ZERO oil!
3. **Ceramic Touchdown Bearings:** Parked support ONLY (tolerate only a handful of full-speed emergency drops!).
4. **Active Rundown Regen:** During grid outages, PM back-EMF feeds DC bus power to keep magnetic bearings levitated until safe slowdown to `0 RPM`!

## Key figures

| Spec | Healthy / Nominal | Danger / Action Line | Source |
| --- | --- | --- | --- |
| Centrifugal IGV Range | `15–100%` | `< 20%` + hot CW enters Surge zone | Carrier/York[^1] |
| **Surge Amp Swing** | `< ±3%` steady | **Cyclic `> 15–30%` swings + groaning roar** | ASHRAE[^2] |
| Maglev Rotor Speed | `18,000–48,000 RPM` | Faults in milliseconds on excess displacement | Turbocor[^3] |
| **Maglev LOTO Order** | **HMI `Stop` → verify `0 RPM` → LOTO** | NEVER throw mains isolator under load! | [[safe.loto]]; OEM[^3] |

## Testing on site

1. **Centrifugal Surge First-Aid (Don’t Let It Hammer!):** Hearing rhythmic *"whoosh-BOOM… whoosh-BOOM"* groans with wildly swinging motor amps: **(1) Max all cooling-tower fans / drop CWS temp fast; (2) Open Hot-Gas Bypass (`HGBP`) or stage extra zone AHUs to add load; (3) If surging persists, hit normal Stop** and inspect condenser Approach ([[chiller.approach-temp]]) & jammed IGV linkages!
2. **Maglev Safe Isolation:** Disable via HMI touchscreen → watch **Motor Speed fall to `0 RPM`**, hear quiet touchdown click, wait/verify DC bus discharge (`< 5 V DC`, [[inv.dc-bus]]), THEN apply [[safe.loto]]!

## Common faults

- **Spring/Autumn midnight `Surge Detected` trips:** Low occupancy + elevated tower CWS setpoint → fix night sequencing onto a screw/small chiller!
- **`IGV Actuator Fault`:** Corroded external linkage rod ends or worn position feedback pot.
- **`DC Bus Capacitor Aging` on Maglev:** Frequent grid voltage sags age ride-through caps prematurely—replace capacitor banks strictly on OEM interval!

> [!INTERVIEW]
> **Say it on site (20 s):**
> "Centrifugal surge happens under low load with high condenser head—you hear rhythmic booming groans and see wild amp swings. You rescue it immediately by dropping cooling-tower water temp, opening hot-gas bypass, or staging load, then check Approach and IGVs. On oil-free Maglevs, you ALWAYS soft-stop via HMI down to `0 RPM` before isolating so active rundown saves the ceramic touchdown bearings."

## Memory hooks

- *Low flow + high head triggers centrifugal surge (drop CW temp or add bypass!); Soft-Stop Maglevs to `0 RPM` BEFORE throwing isolators!*

> [!NZ]
> NZ hospitals, data centres, and CBD towers widely run **Danfoss Turbocor Maglevs**—site techs never touch magnetic-bearing calibration (`OEM service software`), focusing strictly on clean Approach ΔT, ride-through capacitor intervals, and strict **`Soft-Stop before LOTO`** procedures[^3][^4]!

[^1]: York / Trane / Carrier Centrifugal Chiller IGV & Anti-Surge Manuals.
[^2]: ASHRAE Handbook — Centrifugal Compressors (Surge Envelope & HGBP).
[^3]: Danfoss Turbocor Magnetic Bearing Maintenance & Active Rundown Bulletins.
[^4]: GB/T 18430.1 & Data-Centre Maglev Safe O&M Guidelines.
