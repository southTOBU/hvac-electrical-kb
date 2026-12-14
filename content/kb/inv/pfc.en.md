---
title: Power Factor Correction (Passive Reactor vs Active Boost PFC to ~380 V)
summary: Eliminate narrow harmonic charging spikes from plain bridge rectifiers—compare passive iron reactors (~0.8 PF) against Active Boost PFC raising 1-phase DC buses from ~325 V up to ~380–395 V under load.
---
## In plain English

Plain diode bridges feeding huge capacitors only suck narrow, needle-sharp current spikes right at the top of the AC sine wave—crashing power factor down to `~0.55` and pumping dirty 3rd harmonics into Neutrals! **PFC (Power Factor Correction)** stretches current back into a smooth sine wave—via a heavy passive iron reactor OR an **Active Boost PFC** circuit lifting 1-phase buses to **`~380–395 V DC`** under load!

## How it works

> [!DANGER]
> Active Boost PFC lifts 1-phase running DC buses to **`370–395 V DC`** (higher than mains peak!) on live hot ground! Apply [[safe.loto]], wait, and PROVE `P–N ~ 0 V DC` before probing components!

### Why Diode Bridges Pull Current Spikes (Harmonics, Not Lag)[^1][^2]

Bulk capacitors hold `~305 V` continuously—blocking bridge diodes across most of every 50 Hz cycle until peak volts crack diodes open for 2 ms, stuffing ALL cycle energy into tall current spikes packed with 3rd/5th/7th harmonics (`IEC 61000-3-2` / `AS/NZS 61000.3.2`)[^2][^4]:

```text
  No PFC:     Voltage ~~~~~   Current: narrow peak spikes |▲|  (PF ~0.55, dirty harmonics)
  Active PFC: Voltage ~~~~~   Current: smooth clean sine  ╭─╮  (PF 0.95–0.99!)
```

### Passive PFC (Iron Choke Reactor) vs Active Boost PFC[^1][^3]

1. **Passive PFC (`PF ~0.75–0.85`):** Heavy steel-core inductor bolted to the outdoor chassis smooths charging pulses without raising DC voltage (`stays ~310–325 V DC`—still seen as DC chokes on 3-phase VRF too).
2. **Active Boost PFC (`PF ~0.95–0.99` — Modern 1-Phase Splits):** Inserts HF inductor `L` + IGBT/MOSFET `Q` + fast diode `D` switching at `20–50 kHz` between bridge `+` and `P–N` caps:
   - `Q` closes → charges `L` magnetically (while `D` blocks bus caps from backing up);
   - `Q` opens → `L` kick-voltage adds in series WITH rectifier volts, pumping bus **`above peak AC (`~380–395 V DC`)`**!

That solves the classic mystery: **"Why does 1-phase `P–N` sit at `325 V` idle and climb to `385 V` once the compressor loads up?"** Boost topology *requires* output DC higher than peak AC mains to control current cleanly across every half-cycle!

## Key figures

| Metric | Plain Bridge | Passive Reactor PFC | Active Boost PFC | Source |
| --- | --- | --- | --- | --- |
| Total PF | `~0.50–0.68` | `~0.75–0.85` | **`~0.95–0.99`** | Power electronics[^1][^3] |
| Harmonics (`IEC 61000-3-2`) | Severe odd harmonics | Passes small units | Ultra-clean | EMC standards[^2][^4] |
| 1-Ph Standby `P–N` (NZ `230 V`) | `~325 V DC` | `~325 V DC` | `~325 V DC` | Topology[^1][^3] |
| 1-Ph Loaded `P–N` | Drops `280–310 V` | Drops `285–315 V` | **Boosts steady `~375–395 V DC`** | Inverter guides[^3] |

## Testing on site

1. **Watch Boost Live (`DC 1000 V`):** Probe `P–N` on standby (`~325 V` NZ) → run high-speed Cooling: healthy Boost climbs crisply to **`~380–395 V DC`**! *(Light low-Hz load intentionally keeps PFC off on some units—test at mid/high compressor speed!)*
2. **Off-Line PFC Part Checks (Bleed `< 5 V` First!):**
   - **Reactor / Choke:** Near-`0 Ω` across winding (watch chassis spade burnouts!) and `> 20 MΩ` to frame unplugged.
   - **Fast Diode `D`:** `0.35–0.60 V` one way, `OL` reverse.
   - **PFC IGBT `Q`:** `0.000 V` short C–E = blown switch!

## Common faults

| Symptom | Culprit | Essential Next Check |
| --- | --- | --- |
| Blows PCB fuse on power-up | Shorted PFC IGBT or fast diode ([[ts.trip-on-power]]) | **Check `+15 V` gate drive, gate resistors & bridge too** before powering new silicon! |
| `PFC Overcurrent` trip | Wet yellow glue around shunt op-amp or loose shunt resistor | Scrape wet glue, clean/dry PCB, check milliohm shunt joints ([[ts.inverter-protect]]) |
| `0 V` DC bus with healthy bridge | Burnt chassis reactor spade lugs | Trim blued wire, crimp heavy high-temp female spades |

## Memory hooks

- *Standby `325 V`, Active Boost climbs `~385 V` under high load—blown PFC IGBT needs gate drive & bridge checked too!*

[^1]: Wang Zhaoan, *Power Electronics* (5th ed.), Rectifier Harmonics & Boost APFC Circuits.
[^2]: IEC 61000-3-2 / GB 17625.1 Harmonic Current Emission Limits.
[^3]: Zhang Yanbin, *SPWM VFD Engineering* (4th ed.) & Inverter Outdoor Service Guides.
[^4]: AS/NZS 61000.3.2 EMC Harmonic Current Limits (New Zealand / Australia).
