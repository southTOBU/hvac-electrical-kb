---
title: DC Bus & Bulk Electrolytic Capacitors (Series Balancing & Pre-Charge Relays)
summary: Understand parallel vs series-balanced 400/450 V electrolytics, pre-charge PTC/bypass relay faults, fake ADC bus alarms, and verified < 36 V / 0 V discharge before probing.
---
## In plain English

The **DC bus (`P / N`)** and its soda-can **electrolytic capacitors** act as the high-voltage reservoir between rectifier/PFC and the IPM inverter—delivering stiff DC ripple-free power while storing lethal energy minutes after power-off!

## How it works

> [!DANGER]
> **Lethal Residual Charge:** Bulk DC capacitors hold **`325–395 V DC`** (1-ph) or **`540–565 V DC`** (3-ph) for minutes after isolation! Open bleed resistors trap HV silently. Apply [[safe.loto]], wait, and PROVE `P–N < 36 V` (ideally `~0 V`) via DC Volts BEFORE touching boards or screwdriver-shorting anything (use a rated bleed resistor, [[safe.capacitor-discharge]])!

### Parallel (1-Phase) vs Series-Balanced (3-Phase) Capacitors[^1][^2]

- **1-Phase (`~325–395 V DC`):** Two or three `450 V DC` electrolytics sit cleanly in **parallel** sharing ripple current.
- **3-Phase `400 V` (`~540–565 V DC`):** Single `450 V` caps explode instantly—so boards wire two matched `400/450 V` caps in **SERIES (`800–900 V` total!)** with **equalizing/bleed resistors** wired in parallel across EACH cap forcing equal `~280 V` division and safe power-off discharge[^1]! *(If one balancing resistor opens, one cap exceeds 450 V and pops!)*

### Pre-Charge Limiters & Bypass Relays (Why Resistors Blow!)

Empty capacitors look like a `0 Ω` dead short at `t = 0`[^1]! Boards route startup inrush through a **PTC/cement pre-charge resistor** for 1–3 s until SMPS pulls the **bypass relay** shut:

```text
               ┌──── [Main Bypass Relay RY NO] ────┐ (Step 2: bypasses resistor once charged)
AC Line ──► Fuse                                   ├──► Bridge ──► DC Bus Caps (P-N)
               └── [PTC or Cement Pre-Charge R] ───┘ (Step 1: limits 1–3 s empty-cap surge)
```

1. **Bypass relay fails to close (open coil / burnt contacts):** Standby draws milliamps smoothly (`325 V` idle!)—then the millisecond the compressor pulls `10 A`, amps force through the pre-charge resistor, spiking PTC resistance or smoking the cement resistor and crashing DC bus into UV trip!
2. **Bypass relay welds shut:** Loses soft start completely—slamming full surge into rectifier diodes every outage!

### Real Bus Sag vs Fake ADC Sampling Alarms

MCU reads `P` through a chain of high-ohm series SMD resistors (`hundreds of kΩ`) down to `~1.5–2.5 V` ADC[^2]. Moisture or corroded yellow potting glue leaks across SMD dividers—showing fake `Under-Voltage` alarms while direct `P–N` probing still reads a rock-solid `325 / 565 V`!

## Key figures

| Parameter | 1-Phase `230 V` | 3-Phase `400 V` | Fault Clue | Source |
| --- | --- | --- | --- | --- |
| Normal `P–N` Bus | `~325 V` idle / `380–395 V` PFC | `~540–565 V` (`537 V` @ 380 V) | Trips OV / UV outside limits | Drive guides[^1][^2] |
| Cap Configuration | `400/450 V` **parallel** | Twin `400/450 V` **series + balance R** | Open balance R blows one twin cap | Same[^1] |
| Pre-Charge Resistance | Tens of Ω (PTC or 5–20 W cement) | High-wattage cement/wirewound | Open = `0 V`; smokes = dead bypass | Same[^1] |
| Safe Touch Limit | **`< 36 V DC`** (`~0 V` verified) | **`< 36 V DC`** (`~0 V` verified) | NEVER trust extinguished `HV` LEDs alone! | Safety code[^3][^4] |

## Testing on site

1. **Proving dead FIRST:** Extinguished `CHARGE` LEDs can just be burnt LEDs—always probe `P–N` on `DC 1000 V` watching real volts decay near `0 V` (use rated resistor bleed tool if stalled >100 V!).
2. **Inspect & test caps off-line:** Reject any domed cross-scored lids or brown bottom electrolyte leaks; test `µF` out-of-circuit (replace matched temperature/ESR specs if `> 20%` low)[^1].
3. **Catch dead bypass relays live:** Probe AC Volts directly across the bypass relay’s switched poles right as compressor loads up (`0.0 V` healthy; tens/hundreds of volts = open/burnt bypass relay!).
4. **Separate true UV from ADC drift:** Read `P–N` live directly across bulk caps when UV triggers (`325/565 V` solid = scrape yellow glue & verify SMD divider string!).

## Common faults

| Symptom | Root Cause | Fix |
| --- | --- | --- |
| Shattered cement resistor / burnt PTC | Bypass relay didn’t close OR shorted IPM/PFC | **Replace BOTH resistor AND bypass relay** + check downstream shorts! |
| One of twin series caps bulged | Open parallel balancing resistor over-volted twin | Replace **BOTH** series caps AND **BOTH** balancing resistors as a matched kit |
| Rainy-day UV / OV glitches | Corroded yellow PCB glue / drifted SMD divider | Scrape glue, clean/dry board, replace precision divider resistors & conformal coat |

## Memory hooks

- *1-phase caps parallel at 450 V; 3-phase series twin caps share equalizing resistors!*
- *Lights out never proves 0 V; alive idle + crash on load = dead pre-charge bypass relay!*

[^1]: Zhang Yanbin, *SPWM VFD Application Engineering* (4th ed.), DC Bus Capacitors, Balancing & Pre-Charge Circuits.
[^2]: Wang Zhaoan, *Power Electronics* (5th ed.) & VRF PCB Service Manuals.
[^3]: IEC 61140 / GB/T 3805 ELV Touch Voltage Limits.
[^4]: IEC 60335-2-40 / GB 4706.32 Heat Pump & AC Residual Charge Safety.
