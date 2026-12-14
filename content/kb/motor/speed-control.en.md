---
title: Induction Motor Speed Control (VSD V/f, Pole-Changing & Affinity Cube Law)
summary: From n = (60f/p)·(1-s), only VSD frequency (f), cage-only pole-changing (p), or slip (s) control speed; keep V/f constant below 50 Hz, guard OV regen on rapid ramps, and mind pump cube-law limits!
---
## In plain English

Looking at `n = (60 × f / p) × (1 − s)`, you only have three levers: change pole pairs **`p`** (squirrel-cage ONLY!), increase slip **`s`** (inefficient heat), or vary frequency **`f`** (**VSD**—the undisputed king of commercial HVAC energy savings via the affinity cube law!).

## How it works

```text
n = (60 × f / p) × (1 − s)
```

1. **Pole-Changing (`p`) — Squirrel-Cage Rotors ONLY!** Switches stator windings (`e.g. Δ / YY`, 8-pole 750 RPM ↔ 4-pole 1500 RPM for car-park ventilation/smoke fans)[^1][^2]. Works ONLY because cast squirrel-cage bars induce matching poles automatically—wound rotors have hard-soldered poles and cannot change poles[^2]!
2. **Slip Control (`s`):** Rotor resistors / triac voltage choppers waste massive `s · P` heat—obsolete on big fans.
3. **Variable Speed Drive (`f` — VSD / VFD):** Converts mains AC → DC bus → variable-Hz PWM AC smoothly ([[inv.architecture]], [[inv.ipm]])[^1]!

### Why VSDs Scale Voltage With Frequency (`Constant V/f`)

Because flux `Φm ∝ U / f`: halving `50 Hz → 25 Hz` while keeping `400 V` doubles stator flux, saturating steel cores and roasting copper! Below base `50 Hz`, VSDs ramp voltage linearly (`400 V @ 50 Hz` → `200 V @ 25 Hz`) keeping constant torque; above `50 Hz`, voltage caps at mains while flux weakens (`constant-power` zone)[^1].

### The Affinity Cube Law (Closed Loops Only!)

On centrifugal fans & pumps against closed loop friction[^3]:
- **Flow `Q` ∝ `n`** | **Head `H` ∝ `n²`** | **Shaft Power `P` ∝ `n³`!**
Slowing a closed-loop CHW pump from `50 Hz` to `40 Hz` (`0.8×`) cuts shaft power to `0.8³ = 0.512` (**nearly half the power for 80% flow!**). *(Watch minimum Hz `≥ 25–30 Hz` to beat static lift, keep chiller min flow, and cool TEFC shaft fans!)*

### Regenerative Braking Overvoltage (`OV`)

When a big fan wheel coasts faster than a rapidly falling VSD frequency (`n > n0`, `s < 0`), the motor flips into a **generator**, pumping energy backward into DC caps past `~800 V DC` (`OV trip`)[^1][^2]! Fix by lengthening **Decel Ramp (30–60 s)** + enabling OV Control!

## Key figures

| Method | Rotor | Smoothness / Efficiency | HVAC Application | Source |
| --- | --- | --- | --- | --- |
| **VSD (`f`)** | Cage / PM | Stepless, ultra-efficient | CHW pumps, AHU fans, VRF, inverter chillers | Theory[^1]; Code[^3] |
| **Pole-Change (`p`)** | **Cage ONLY** | 2-step (`4/8 pole`), good | Dual-speed carpark / smoke fans | Licensing[^2] |
| **Rotor Resistance (`s`)** | Wound ONLY | Hot slip losses | Legacy industrial fans | Theory[^1] |

## Testing on site

1. **2-Speed Fan Trips High Speed:** Verify strict electrical & mechanical interlocks (`KM1` low vs `KM2+KM3` high star-short), LOTO and balance `1U/1V/1W` vs `2U/2V/2W` ohms off-line.
2. **VSD Trips `OV` on Slowdown/Stop:** Watch `DC+ / DC−` peak during turndown safely, then extend **Decel Time (`35–60 s`)** or select **Coast to Stop**!

## Common faults

Never guarantee a flat `49%` utility bill saving whenever pump speed drops 20%—open cooling-tower static head, valve positions, and drive losses shift input power! Verify true kW meters & flow at matched duty!

## Memory hooks

- *Only squirrel-cages change poles; hold V/f constant under 50 Hz; coasting wheels cause OV regen; flow scales linearly while shaft power scales cubed!*

[^1]: Tang Yunqiu, *Electrical Machinery* (5th ed.), Induction Motor Speed Control & Braking.
[^2]: LV Electrical Licensing Theory Bank (B08, C26).
[^3]: GB 50736 / ASHRAE Fluid Affinity Laws for Variable-Flow Fans & Pumps.
