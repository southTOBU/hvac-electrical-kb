---
title: CHW / CW Pumps, Cooling Tower VSD Controls & Minimum Hz Limits
summary: Modulate CHW pumps off loop ΔP respecting the 25–30 Hz chiller min-flow/motor floor, control tower VSDs against wet-bulb approach, interlock multi-tower butterfly valves, and check 6 VSD parameters!
---
## In plain English

In commercial chiller plants, **CHW pumps, CW pumps, and cooling-tower fans burn 30–40% of total HVAC electricity**! Exploiting the [[motor.speed-control|Pump Affinity Cube Law (`P ∝ n³`)]] properly—**CHW pumps tracking loop `ΔP`, tower fans tracking leaving basin temp, strictly locking min/max Hz boundaries, and interlocking multi-tower valves**—saves huge kWh cleanly without burning motors or bursting evaporator tubes!

> [!DANGER]
> **Lock Out Local Rooftop Tower Isolators!** Cooling-tower plenums stay dark and slick while giant fan blades wait for automatic BMS starts—ALWAYS lock out the local waterproof rotary isolator outside the cell under [[safe.loto]] before stepping inside!

## How it works

### 1. Chilled-Water Pumps: Modulating Off Loop `ΔP` & the `25–30 Hz` Floor[^1][^2]

As zone 2-way valves close, header/index **`ΔP` (`4–20 mA`)** climbs above setpoint (`e.g. 150 kPa` header / `50 kPa` far index), telling the DDC to slow VSD speed (`0.8³ = 51% power!`) and silence noisy throttled valves.

**NEVER drop CHW pumps down to `10–15 Hz`!** Keep a hard **`25–30 Hz` minimum floor** because:
1. Chillers have a strict **minimum barrel flow (~50–60%)** before tubes freeze!
2. Self-cooled TEFC motors overheat at ultra-low RPM, and static lift stops pumping against check valves!

### 2. Cooling-Tower Fans & Multi-Tower Valve Interlock Trap[^1]

- Control tower fans off **Cooling Water Leaving Basin Temp (`26–30 °C` or `WB + 3–4 K`)**—remember open towers physically CANNOT cool water below outdoor **Wet-Bulb**! Keep winter CWS above `~18–20 °C` via fan cycling/bypass so fixed-speed chillers maintain oil & expansion head!
- **Multi-Tower Overflow / Cavitation Trap:** ALWAYS hardwire motorized inlet & outlet butterfly valves 1-to-1 with active towers—leaving an idle tower’s valves open drains active sump water straight out the idle overflow while the pump sucks air!

### 3. Six Mandatory HVAC VSD Commissioning Parameters[^2]

| Parameter Group | Typical Pump / Fan Setting | Why It Matters | Source |
| --- | --- | --- | --- |
| 1. Motor Nameplate | Exact `400 V`, `50 Hz`, kW, **`FLC`**, RPM | Governs VSD electronic thermal protection! | VSD Manuals[^2] |
| 2. Min / Max Hz | **Min `25–30 Hz` · Max `50.0 Hz`** | `60 Hz` overloads pumps by **`1.2³ = 1.73×`** kW! | Affinity Law[^1][^2] |
| 3. Accel / Decel Ramps | Pumps `15–30 s`; Big Fans `30–60 s` | Stops pump water hammer & fan regen **`OV`** trips | VSD Manuals[^2] |
| 4. V/f Curve | **Squared / Quadratic Torque** | Matches centrifugal drag saving extra flux heat | Same[^2] |
| 5. Stop & Flying Start | Fans: **`Coast to Stop` + `Flying Start`** | Eliminates OV stops & windmilling fan faults | Same[^2] |
| 6. Skip Frequencies | `2 Hz` band around resonant Hz (`e.g. 37–39 Hz`) | Silences booming pipe & tower frame resonance | Commissioning |

## Key figures

Cooling tower example (`37 °C` in, `32 °C` out, `26 °C` outdoor wet-bulb): **Range = `5 K`**, **Approach = `6 K`**. Range tracks heat load ÷ flow; Approach tracks tower rejection margin—compare performance ONLY at matched flow, load, and wet-bulb!

## Testing on site

Pump stuck at `30 Hz` ignoring BMS 100% demand? Split **Digital Start `DI1`** vs **Analogue Speed `AI1`** on the VSD keypad monitor: if BMS sends `20 mA` yet VSD screen reads `AI1 = 0 mA`, inspect broken wire or `V/mA` DIP switch on VSD board; if `AI1 = 100%` yet output pins at `30 Hz`, check a forgotten `Max Frequency` cap!

## Common faults

Two pumps running yet loop `ΔP` stays low? Check pump speed, true ultrasonic flow, check-valve slam-back, stuck bypass valves, and transducer zero drift before ramping Hz up!

## Memory hooks

- *CHW pumps chase ΔP (`25–30 Hz` floor, NEVER past `50 Hz`!); tower fans chase Wet-Bulb Approach; interlock every multi-tower butterfly valve!*

[^1]: GB 50736 / GB 50189 Commercial Hydronic & Cooling-Tower VSD Control Standards.
[^2]: ABB ACH580 / Danfoss VLT HVAC Drive Commissioning & Parameter Guides.
