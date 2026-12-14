---
title: Control Relays (`KA`), Timing Relays (`KT`) & Voltage/Current Relays (`KV` / `KI`)
summary: Ice-cube KA relays expand contacts & isolate 24 V BMS from 230 V loads (non-adjustable); time relays split On-Delay vs Off-Delay post-purge; KV wires in parallel, KI in series!
---
## In plain English

If [[ctrl.contactor|contactors]] are the panel’s heavy infantry, **relays** are the dispatchers: switching small control logic to multiply dry contacts, isolate `24 V` BMS electronics from `230 V` mains, add start/post-purge timers, and monitor phase rotation or belt breaks!

## How it works

### 1. Control / Ice-Cube Relay (`KA`) — Multiply Contacts & Isolate BMS

Clear plug-in "ice-cube" relays carry fixed pull-in coils (`24 V DC/AC`, `230 V AC`) with **NO adjustment dials**[^1][^2]:
- **Expand contacts:** One flow switch drives 4 isolated circuits simultaneously.
- **Electrical isolation:** [[bas.ddc|DDC]] `24 V DC` outputs safely pull `KA` coils so `KA` silver contacts switch heavy `230 V` contactor coils & valves! *(Check DC coil `+ / −` diode polarity on plug-in bases!)*

### 2. Timing Relay (`KT`): On-Delay vs Off-Delay[^2]

- **On-Delay (`TON`):** Starts timing when energized → flips contacts after delay → resets instantly on power loss (`Star–Delta switching`, `3–5 min` anti-short-cycle, pump staging).
- **Off-Delay (`TOF`):** Flips ON instantly when triggered → starts timing ONLY after control drops (`30–120 s` **duct-heater post-purge fan overrun** so residual heat doesn’t melt ductwork!).

### 3. Voltage (`KV`) vs Current (`KI`) Monitoring Relays[^1][^2]

- **Voltage Relay (`KV` — Wired in PARALLEL):** Fine high-impedance coil checks phase sequence / under-overvoltage across `L1–L2–L3` protecting [[motor.reversing|scroll rotation]], or across `2–5` on [[comp.start-devices|1-2-5 start relays]].
- **Current Relay (`KI` — Wired in SERIES / CT):** Coarse low-impedance coil proves belt-driven fan load (catching snapped V-belts immediately!).

### 4. PCB Miniature Power Relays

Soldered black rectangular `12 V DC` coil relays switch indoor fan speed taps, 4-way valves, and small fixed compressor active lines.

## Key figures

| Relay Type | Coil / Connection | Adjustable? | Core HVAC Job | Source |
| --- | --- | --- | --- | --- |
| **Control (`KA`)** | Fine parallel (`24 V / 230 V`) | **Fixed (No dial)** | BMS `24 V ↔ 230 V` isolation, contact fan-out | Licensing[^1]; IEC 60947-5-1[^3] |
| **Timer (`KT`)** | On-Delay vs Off-Delay | **Time dial** | Y–Δ delay, short-cycle guard, heater post-purge | Textbooks[^2]; IEC[^3] |
| **Voltage (`KV`)** | High-Z fine wire, **PARALLEL** | Usually adjustable | Phase sequence / UV protection, `1-2-5` start relay | Licensing B70[^1] |
| **Current (`KI`)** | Heavy few turns, **SERIES** | Usually adjustable | Fan belt-loss proving, current start relay | Textbooks[^2] |

## Testing on site

1. **Ice-Cube `KA` Trap:** A glowing internal LED ONLY proves coil voltage—not contact continuity! Check the mechanical flag and probe live NO pins (`230 V IN / 0 V OUT` = oxidized contact—pop a new cube into the socket in 10 seconds!).
2. **Black PCB Relays:** Live `12 V DC` across coil pins + `230 V AC` remaining across load pins = open/burnt PCB relay; unit keeps running at `0 V` coil = welded contacts (`0 Ω` dead)!

## Common faults

| Clue | Cause | Check |
| --- | --- | --- |
| BMS calls ON yet `KA` LED dark | Reversed DC diode base polarity, blown fuse, open coil | Verify DC `+ / −` volts at base pins |
| `KA` pulls cleanly yet contactor stays open | Tarnished `KA` contact (`24 V` dry circuits oxidize silver!) | Probe load pins under load; use gold-clad relays for `24 V` dry logic |
| Phase relay red LED blocks start | Reversed/missing incoming phase or brownout | Test `L1–L2–L3` balanced volts; swap incomer pair under LOTO if reversed |

## Memory hooks

- *Voltage relays wire in PARALLEL (`fine wire`); Current relays wire in SERIES (`thick wire`); ice-cubes never adjust, and glowing LEDs never prove contacts!*

[^1]: LV Electrical Licensing Theory Bank (B70, C38, C39).
[^2]: Qin Zenghuang, *Electrical Engineering (Vol. 1)* (7th ed.), Control, Timing, Voltage & Current Relays.
[^3]: IEC 60947-5-1 / GB/T 14048.5 Electromechanical Control Circuit Devices.
