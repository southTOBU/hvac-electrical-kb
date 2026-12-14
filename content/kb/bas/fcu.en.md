---
title: Fan Coil Units (FCUs — 3-Speed PSC Wiring, 2-Way Valves & Condensate Pumps)
summary: Wire 230 V FCU stats safely (never power two PSC speeds at once!), test spring-return 2-way water valves, interlock drain-pump overflow floats, and upgrade to 0–10 V EC FCUs!
---
## In plain English

Commercial hotels and partitioned offices pack hundreds of **Fan Coil Units (`FCUs`)** above ceilings—combining a **3-speed PSC blower (or 0–10 V EC fan), chilled/hot water coil, motorized 2-way valve, and wall stat**. Master its 7-terminal junction box and synchronous spring-return valve, and every ceiling FCU takes ten minutes cleanly!

> [!DANGER]
> **Two Ceiling FCU Hazards:**
> 1. Turning OFF a wall stat only opens switched speed outputs—the junction box **`L` feed and cassette condensate pump often stay LIVE at `230 V`!** Always lock off the corridor DB RCBO & Prove–Test–Prove before climbing into ceiling grids!
> 2. **NEVER energize two 3-speed taps (`Hi/Med/Lo`) simultaneously**—shorted tap windings smoke the motor inside 5 minutes!

## How it works

Standard `230 V` 3-speed FCU + 2-way spring-return valve layout ([[motor.single-phase-psc]])[^1][^2]:

```text
Corridor DB 230 V (L / N / E)
  ├── E (Earth)   ──► FCU Sheetmetal Chassis
  ├── N (Neutral) ──┬─► Thermostat [N]
  │                 ├─► Blower Motor [Common N] (confirm sticker!)
  │                 └─► 2-Way Water Valve [N]
  └── L (Active)  ──► Thermostat [L]
                        ├── [Hi]  ──► Motor [High] (lowest ohms)
                        ├── [Med] ──► Motor [Med]  (mid ohms)
                        ├── [Lo]  ──► Motor [Low]  (highest ohms)
                        └── [Val] ──► 2-Way Valve [Active] (spring closes when off!)
```

### Spring-Return 2-Way Valves vs Modulating & EC Upgrades[^1]

- **Spring-Return On/Off (`90%` of hotel FCUs):** `5–7 W` synchronous geared motor slowly opens against a heavy spring (`10–15 s`) on `Val` call, then automatically springs shut in `5–8 s` when `Val` drops off!
- **Floating / `0–10 V` Modulating Valves + `EC` Blowers:** Four-pipe luxury suites pair `0–10 V` valves with whisper-quiet **230 V + `0–10 V` [[motor.ec|EC motors]]** cutting fan power in half!

### Cassette Condensate Lift Pump Overflow Safety[^2]

Ceiling cassettes lacking gravity slope fit internal **condensate lift pumps + dual-level float switches**—wire the **NC High-Level Overflow Float directly in series with the CHW 2-way valve active** so plugged slime traps shut chilled water OFF before plasterboard tiles collapse!

## Key figures

| FCU Component | Typical Electrical Rating | Healthy Field Value | Source |
| --- | --- | --- | --- |
| 3-Speed PSC Blower | `25–120 W` (`230 V AC`) | `0.15–0.6 A`, `1.5–3.5 µF / 450 V` cap | FCU standards[^1] |
| Spring-Return 2-Way Valve | `5–7 W` (`230 V` or `24 V AC`) | Coil `~6–10 kΩ` (`230 V` cold) | Valve specs |
| EC Brushless FCU | `230 V` power + **`0–10 V DC`** speed | `10 V` Max, `2 V` Min, `0 V` Off | FCU standards[^1] |

## Testing on site

1. **Fan Blows Warm (No Cooling):** Check shared corridor CHW riser temperature first (all rooms warm = basement plant!). If isolated to ONE FCU: check BMS/stat `Val` volts, actuator lever/stem travel (listen doesn’t prove open flow!), and strainers!
2. **Freezes Room & Drips Off-Cycle:** Stat is OFF yet cold `7 °C` water seeps continuously past a broken valve spring or debris-scarred brass seat!

## Common faults

Compare neighbouring rooms on the same riser first; inspect choked return grilles, stuck valve pins, degraded 2 µF motor caps, and blocked slimy condensate lift hoses together!

## Memory hooks

- *Neutral goes straight to motor & valve; Active splits at the stat into mutually exclusive Hi/Med/Lo plus Val; wire cassette high-water floats to cut CHW valves!*

[^1]: GB/T 19232 Fan Coil Units Technical Standards.
[^2]: Commercial FCU 2-Pipe / 4-Pipe Motorized Valve & Drain-Pump Interlock Practice.
