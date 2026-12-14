---
title: IPM Inverter Modules & 6-Diode Static Testing
summary: Six IGBTs + freewheel diodes synthesize PWM variable speed; bleed DC bus < 5 V, unplug U/V/W leads, run the 6-step diode test (0.35–0.65 V symmetric), and check the 5 real causes behind "IPM Fault"!
---
## In plain English

An **IPM (Intelligent Power Module)** packs six IGBTs, six freewheel diodes, gate drivers, and hardware fault lockouts under one black block bolted to the aluminum heatsink—chopping stiff DC into smooth variable-Hz 3-phase power (`U, V, W`) while protecting itself in microseconds!

## How it works

> [!DANGER]
> IPM `P` & `N` rails tie directly onto **`325–395 V DC`** or **`540–565 V DC`**! Isolate under [[safe.loto]], bleed bulk caps, and PROVE `P–N ~ 0 V DC` BEFORE touching pins or running diode checks!

### 3-Phase Bridge Inverter & Dead-Time[^1][^2]

```text
DC Bus P (+) ─┬─────────────┬─────────────┬─ (325–395 V or 540–565 V DC)
              │             │             │
          [Q1 U+] ▲D1   [Q3 V+] ▲D3   [Q5 W+] ▲D5   ◄─ Upper IGBTs + Freewheel Diodes
              │             │             │
              ├────► U      ├────► V      ├────► W  ──► Inverter Compressor
              │             │             │
          [Q4 U-] ▲D4   [Q6 V-] ▲D6   [Q2 W-] ▲D2   ◄─ Lower IGBTs + Freewheel Diodes
              │             │             │
DC Bus N (-) ─┴──[R_shunt]──┴──[R_shunt]──┴─ (Milliohm current-sense shunts to N)
```

- **Shoot-Through Dead-Time:** Upper and lower IGBTs in the same leg (`Q1/Q4`) NEVER turn on together—microsecond dead-time avoids exploding `P–N`!
- **Freewheel Diodes (`D1–D6`):** Carry inductive motor flyback—and give us the exact **6-diode multimeter test**!
- **PWM + V/f Control:** High-frequency switching (`4–15 kHz` SPWM/SVPWM) varies frequency (`15–120 Hz`) AND average volts together so cores never saturate ([[motor.speed-control]]).

### What Makes It "Intelligent" (`+15 V`, Bootstrap Caps & `FO`)[^1][^3]

1. **`+15 V` Gate Drive & Three Bootstrap Capacitors:** Lower gates sit on `N`, while upper gates float on switching `U/V/W`—so three tiny **bootstrap caps & diodes** charge to `+15 V` whenever lower transistors conduct!
2. **UVLO Lockout (`< 12.5–13 V`):** Drops pulses immediately if `+15 V` sags (prevents half-switched IGBT meltdowns!).
3. **Hardware `FO` Trip:** Current-sense shunts & substrate thermistors kill gates in microseconds—pulling the **`FO` (Fault Output)** pin low to flash **`IPM Fault / P0 / H5 / L5`**!

> [!WARNING]
> **NEVER 500 V Megger compressor leads while plugged into an IPM!** Disconnect `U, V, W` completely off the board first—500 V blows IPM silicon immediately!

## Key figures

| Parameter | Healthy Range | Failure Impact | Source |
| --- | --- | --- | --- |
| DC Bus Input (`P–N`) | 1-ph `280–395 V`; 3-ph `510–565 V` | Sag = high amps; spike = over-voltage | VFD guides[^1] |
| Gate Rail (`VCC`) | **`+15 V DC`** (`13.5–16.5 V`) | `< 12.5 V` triggers UVLO / `IPM Fault` | IPM datasheets[^1][^3] |
| Freewheel Diode Drop | **`0.35–0.65 V`** symmetric (`≤ 0.03 V` spread) | `0.000 V` = shorted IGBT leg! | Service specs[^1][^3] |
| Carrier Frequency | `4–15 kHz` | Higher = quieter motor, hotter IPM | Power elec[^2] |
| Substrate Thermal Cutoff | `~95–110+ °C` (check OEM sheet) | Dry paste / dead fan trips thermal `FO` | IPM specs[^3] |

## Testing on site

### Unplugged 6-Step Static IPM Diode Test

1. **LOTO, verify `P–N ~ 0 V DC`, AND UNPLUG `U, V, W` FROM COMPRESSOR!** (Connected stator windings short `U–V–W` below `1 Ω` spoiling every check!)
2. **Upper legs (`Black on P`):** Red on `U`, `V`, `W` → all three MUST read **`0.35–0.65 V`** within `0.03 V` of each other! Reverse (`Red on P`) → **`OL`**!
3. **Lower legs (`Red on N / NU–NW`):** Black on `U`, `V`, `W` → all three MUST read **`0.35–0.65 V`** symmetric! Reverse (`Black on N`) → **`OL`**!
4. **Before bolting in a replacement IPM:** Verify compressor `U/V/W` ohms + 500 V IR > 20 MΩ ([[comp.winding-test]]), check `+15 V` & 3 bootstrap caps, spread a **thin even coat of thermal paste**, and torque heatsink screws diagonally!

## Common faults

> [!TIP]
> **#1 Rule on "IPM Fault / P0": Most of the time the IPM is INNOCENT!** Blown IPMs trip instantly; faults occurring seconds/minutes after startup mean one of 5 external killers triggered `FO` ([[ts.inverter-protect]])!

| True Killer Behind `IPM Fault` | Mechanism | Fast Field Check |
| --- | --- | --- |
| **1. Heatsink Over-Temp** | Chalky dry paste, loose screws, dead DC fan | Inspect paste & fan spin; faults minutes into run |
| **2. Sagging `+15 V` / Bootstrap** | Bulged SMPS cap drops `+15 V < 13 V` under load | Monitor `+15 V` on start (watch hot-ground PPE!) |
| **3. Mains / DC Bus Sag** | Thin feeder drops volts, dry bulk caps, dead bypass | Watch incoming AC & `P–N` on load step |
| **4. Compressor Fault / High Head** | Seized scroll, turn short, demagnetized rotor, shut valve | Check `U/V/W` balance, 500 V IR & gauges |
| **5. Wet Glue on Current Op-Amp** | Corroded yellow glue / drifted milliohm shunt | Scrape glue clean, inspect shunt solder joints |

## Memory hooks

- *Unplug `U/V/W` first, bleed `< 5 V`, then Black on `P` / Red on `N` reads six crisp `~0.5 V` silicon drops!*
- *IPM fault isn’t a dead IPM—check dry heatsink paste, fan, `+15 V`, caps, and compressor first!*

[^1]: Zhang Yanbin, *SPWM VFD Application Engineering* (4th ed.), 3-Phase Bridges & Static IPM Diode Checks.
[^2]: Wang Zhaoan, *Power Electronics* (5th ed.), PWM Three-Phase Voltage-Source Inverters.
[^3]: Mitsubishi DIP-IPM / onsemi SPM Inverter Datasheets & VRF Troubleshooting Guides.
