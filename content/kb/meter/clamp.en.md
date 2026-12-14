---
title: Clamp Meters (CT vs Hall-Effect)
summary: Use CT jaws for AC only and Hall-effect jaws (zeroed in air) for DC/AC; clamp ONE phase core for load amps, or wrap L+N together to catch residual earth leakage.
---
## In plain English

You aren’t going to shut down a live 50 A chiller and cut thick main cables just to wire an ammeter in series. A **clamp meter** puts a split magnetic core right inside spring-loaded jaws—clip cleanly around **one single conductor**, and read running amps, locked-rotor inrush, or wrap Phase and Neutral together to catch milliamp earth faults live.

## How it works

### Two clamp technologies: CT (AC only) vs Hall-Effect (AC + DC)

Every sparky and fridgey needs to know what sits inside the jaws[^1][^2]:

1. **Current Transformer (CT) Clamp — Standard AC Clamps**
   - **Core mechanism:** Silicon-steel jaws wrap hundreds of fine secondary turns around the conductor, turning that single wire into a `1-turn` primary winding. Alternating AC flux induces a stepped-down secondary AC current; analog needle clamps **must rectify that secondary AC to DC** to drive a moving-coil meter[^2].
   - **Hard limit:** Because induction relies on changing flux (`dΦ/dt`), steady DC induces zero flux change—**CT-only clamps measure AC only, NEVER DC amps!**
2. **Hall-Effect Clamp (`A⎓` / DC+AC) — Inverter & Controls Essential**
   - **Core mechanism:** A semiconductor **Hall magnetic sensor** sits inside an air gap in the jaws, outputting a clean voltage proportional to magnetic flux `B` whether AC or steady DC.
   - **Field uses:** Measuring DC condenser fan draw, solar/battery chiller buses, or 24 V DC damper drives requires a Hall clamp marked **`A⎓` (DC A)**. Always press **`ZERO`** with the jaws closed in empty air away from metalwork before clamping DC to cancel earth magnetism and core remanence!

### Why load amps take ONE wire—while leakage testing takes BOTH

Right-hand grip rule does double duty[^1]:
1. **Load Current — ALWAYS clamp ONE conductor only!**
   In a single-phase TPS flex, Phase (`L`) and Neutral (`N`) sit side by side. If you clamp the whole outer sheath without splitting out `L`, `10.0 A` flowing down `L` cancels `10.0 A` returning up `N`—reading **`0.0 A` on screen!** Never assume a running compressor is dead from clamping a bundled cable! Always clamp a **single insulated phase core** dead-centre in the jaws.
   - **10-Turn Trick for Tiny Loads:** When testing a `0.18 A` [[comp.crankcase-heater|crankcase heater]], loop one wire **10 times** through the jaws—`1.8 A ÷ 10 = 0.18 A`!
2. **Hunting Elusive [[prot.rcd|RCBO]] Trips — Wrap `L + N` (or `L1+L2+L3+N`) Together!**
   Use a mA leakage clamp deliberately wrapping **all active + neutral conductors together** (NEVER include the Green/Yellow Earth conductor!):
   - Zero leakage cancels perfectly to `0.0 mA`.
   - Any `28 mA` escaping via damp compressor windings to earth fails to return through `N`—so the clamp displays **`28.0 mA`** straight away! Walk downstream past junction boxes to pinpoint exactly which branch feeds the leak.

## Key figures

| Measurement job | Clamp technique | Healthy benchmark | Source |
| --- | --- | --- | --- |
| 3-phase compressor / pump steady load | Clamp `U`, `V`, `W` separately | ≤ nameplate `RLA / FLC`; phase unbalance `≤ 5%` | Electrical standards[^1] |
| Locked-rotor / startup inrush | Single phase on **`Inrush`** capture | Brief `5–7 × RLA` spike settling `< 1 s`; stalling at `LRA` = **locked rotor** | [[motor.nameplate]] |
| Residual earth leakage | mA clamp around `L+N` (or 3P+N, **no PE**) | `< 15 mA` clear headroom below `30 mA` RCBO trip | AS/NZS 3000 / GB/T 13955 |
| Tiny standby heater (`~0.2 A`) | Loop single lead `N` turns through jaws | `True amps = reading ÷ N` | Ampere’s law[^1] |

## Testing on site

1. **Keep jaw mating faces spotless:** Even 0.2 mm of grit, rust, or oil film between steel jaw tips wrecks magnetic coupling and reads low. If the jaws buzz loudly at 50 Hz, open, wipe clean, and re-seat flat.
2. **Never shift mechanical range dials under heavy load (legacy CT clamps):** Switching CT taps while clamped onto live high-current cables briefly open-circuits the secondary—spiking lethal flashover voltage inside the meter! Pull jaws clear before turning range switches.
3. **Avoid clamping bare busbars:** Stay clear of uninsulated 400 V copper busbars whenever possible; wear rated gloves and clamp neatly onto insulated cable tails.

## Common faults

| Clamp symptom | Mechanical & electrical diagnosis | Next check |
| --- | --- | --- |
| Amps well above `RLA` (e.g. `17 A` vs `12 A`) + high head | Slow/dead condenser fan, filthy coil fins, overcharge, or sagging supply volts | [[comp.overload]] |
| Running smoothly yet drawing `< 50% RLA` with warm suction | **Severe undercharge / flat unit**, passing 4-way valve, or backwards scroll rotation | [[ctrl.reversing-valve]], [[motor.reversing]] |
| Snaps straight to `65 A LRA` for 4 s then drops to `0 A` | **Locked rotor** (dead run cap, un-equalized back-pressure, single-phased, or seized) | [[ts.compressor-hum]] |

## Memory hooks

- *CT jaws need AC flux; Hall jaws (zeroed in air) handle both AC and DC.*
- *One core for load amps; bundle Phase & Neutral together (no Earth!) to expose earth leakage.*

[^1]: Qin Zenghuang, *Electrical Engineering (Vol. 1)* (7th ed.), Current transformer and clamp ammeter principles.
[^2]: LV Electrical Licensing Theory Bank (B38), rectifier moving-coil CT clamp architecture.
