---
title: Inverter HVAC Electrical Architecture (5-Stage Power Train & SMPS Rails)
summary: Trace the 5-stage AC–DC–AC chain (EMI/MOV → Pre-Charge & Rectifier → PFC → DC Bus → IPM) plus +15 V / +12 V / +5 V SMPS rails and hot-ground traps.
---
## In plain English

Fixed-speed splits simply slam `50 Hz` mains straight onto the compressor through a relay. An **inverter outdoor PCB** is a miniature **AC–DC–AC substation**: converting `230/400 V AC` into high-voltage DC (`325/565 V`) first, then chopping it cleanly into variable-Hz, variable-volt 3-phase PWM power for stepless compressor speed!

## How it works

> [!DANGER]
> **LETHAL DC BUS VOLTAGE:** Outdoor inverter boards carry **`325–395 V DC`** (1-phase NZ) or **`510–565 V DC`** (3-phase 400 V VRF) across bulk electrolytic capacitors for minutes after power-off! Apply [[safe.loto]], bleed/wait, and PROVE `P–N < 36 V` (ideally `~0 V DC`) with a DC voltmeter BEFORE touching PCBs or switching to Ohms/Diode!

### Fixed-Speed vs Inverter Architecture[^1][^2]

1. **Always-Live Communications:** Indoor and outdoor MCUs hold power continuously and exchange serial telemetry ([[sens.unit-comm]]).
2. **AC–DC–AC Power Conversion:** Fixed `50 Hz` cannot vary motor speed directly—so rectifier → DC bus → IPM synthesizes smooth `15–120 Hz` 3-phase power ([[comp.overview]]).
3. **Digital Actuation:** Stepper [[inv.eev|EEVs]] and brushless [[motor.ec|DC fans]] replace fixed caps and capillary tubes.

### The Five-Stage High-Voltage Power Chain

```text
Mains Input         [Stage 1]          [Stage 2]             [Stage 3]
230 V 1Ph AC ──► EMI Filter & MOV ──► Pre-Charge & Bridge ──► Active/Passive PFC ──┐
(or 400 V 3Ph)   (Fuse/MOV/Choke)     (Limit + Rectify)       (Unity Power Factor) │
                                                                                   v
                 Inverter Comp      [Stage 5]             [Stage 4]
                 U / V / W   ◄──── IPM 3-Ph Inverter ◄──── High-Voltage DC Bus P-N
                (PM Synchronous)   (6× IGBT PWM)          (Bulk Electrolytics)
```

1. **Stage 1 — EMI & Surge:** HRC fuse, MOV varistor (shorts surges/400 V miswires to blow the fuse!), common-mode choke, X/Y safety caps[^2].
2. **Stage 2 — Pre-Charge & Rectification:** PTC/cement resistor limits initial empty-cap surge for 1–2 s before bypass relay closes; diode bridge flips AC to DC ([[inv.rectifier]], [[inv.dc-bus]]).
3. **Stage 3 — PFC:** Reshapes spiky charging pulses back into clean sine current; Active Boost lifts 1-phase standby `325 V` to `~380–395 V DC` under load ([[inv.pfc]]).
4. **Stage 4 — DC Bus (`P / N`):** Bulk electrolytic capacitor tank holding stiff DC voltage.
5. **Stage 5 — IPM Inverter:** Six IGBTs chop DC into variable-Hz PWM (`U, V, W`, [[inv.ipm]]).

### Switch-Mode Power Supply (SMPS) & "Hot Ground" Trap[^2]

Running off the `325/565 V` DC bus, the SMPS builds three life-support rails:
- **`+15 V DC`:** IPM & PFC IGBT gate drives (sagging `< 13 V` trips UVLO/IPM protection!).
- **`+12 V DC`:** Bypass/4-way relay coils & [[inv.eev|EEV steppers]].
- **`+5 V / +3.3 V DC`:** MCU, EEPROM, [[sens.ntc|NTCs]], and [[sens.pressure-transducer|pressure transducers]].
If SMPS shuts down, outdoor LEDs black out and indoor displays report `Comms Error` ([[ts.no-power]], [[ts.comm-error]])!

> [!WARNING]
> **Non-Isolated "Hot Ground" on 1-Phase Boards:** MCU `GND` sits tied straight onto mains-referenced `N−`! Live `5 V` header pins sit ~115–230 V AC above earthed metalwork—NEVER touch bare pins or clip earthed probes live!

## Key figures

| Stage / Rail | Nominal Volts (NZ 230/400 V) | Feeds | Fault Signature | Source |
| --- | --- | --- | --- | --- |
| 1-Ph Mains Input | `230 V AC (±10%)` | Whole outdoor unit | Low = UV; 400 V miswire blows MOV & fuse | IEC 60335-2-40[^3] |
| 1-Ph DC Bus (`P–N`) | `~325 V` idle / `~380–395 V` PFC load | SMPS & IPM | `0 V` dead; load collapse = pre-charge/cap fault | Inverter guides[^1][^2] |
| 3-Ph DC Bus (`P–N`) | `~540–565 V DC` (`400 V` grid) | Commercial VRF/VSD | OV regen / unbalanced series cap blowup | Same[^1][^4] |
| `+15 V` / `+12 V` | `+15 V` gate / `+12 V` relays+EEV | IGBT gates & actuators | Dip trips IPM; open freezes EEV/bypass | PCB design[^2] |
| **`+5 V / +3.3 V`** | `+5.0 V` / `+3.3 V DC` | MCU & external sensors | **Shorted external sensor drags +5 V dark → Comms Fault!** | Same[^2] |

## Testing on site

Follow **"LEDs First → Power Tree → External Load Unplug → Off-Line Check"** ([[ts.method]]):
1. **LEDs completely black:** Probe `230/400 V` incomer → Fuse → `P–N` (`325/565 V`) → `+15 V / +12 V / +5 V`.
2. **Bus alive (`325 V`) yet `+5 V` / `+15 V` dead (`0 V`):** Isolate/discharge, unplug external 3-wire pressure transducers & DC fan plugs, and briefly test—one shorted external sensor dragging SMPS into hiccup mode is a top field fix!
3. **Blinking code:** SMPS & MCU live—follow error code to [[ts.inverter-protect]].

## Common faults

| Symptom | Stage | Likely Culprit |
| --- | --- | --- |
| Pops breaker / blows fuse black on switch-on | Stages 1–5 HV | Shorted MOV, bridge, PFC IGBT, IPM, or earthed compressor ([[ts.trip-on-power]]) |
| Comms error + dead outdoor LEDs | Stage 2 / SMPS | Blown fuse, open pre-charge resistor, dead SMPS IC, or shorted external 5 V/15 V load |
| Starts fine then trips ramping speed | Stage 2/4/5 load | Dead bypass relay, dry bus caps, sagging +15 V, dry heatsink paste, or seized rotor |

## Memory hooks

- *EMI → Rectify → PFC → DC Bus → IPM; SMPS builds `15 V` gates, `12 V` coils, `5 V` brains!*
- *Black board with alive DC bus? Bleed & unplug external 5 V sensors / 15 V fans before condemning PCBs!*

> [!NZ]
> NZ `230 V / 400 V` mains push standby DC buses to **`~325 V DC` (1-phase)** and **`~565 V DC` (3-phase)**—plus **AS/NZS 3000** mandates Type A/F/B RCDs (NO Type AC!) alongside lockable outdoor isolators ([[prot.rcd]], [[prot.isolator]])[^4].

[^1]: Zhang Yanbin, *SPWM Variable Frequency Drive Engineering* (4th ed.), AC–DC–AC Topology.
[^2]: Wu Yezheng et al., *Automatic Control of HVAC Systems* & VRF Inverter PCB Service Guides.
[^3]: IEC 60335-2-40 / GB 4706.32 Heat Pump & Air Conditioner Safety.
[^4]: AS/NZS 3000 Electrical Installations (Wiring Rules).
