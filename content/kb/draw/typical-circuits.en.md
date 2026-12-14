---
title: Classic Power-Control Circuits — Reversing, Star–Delta & Chiller Sequencing
summary: Combine latching, double interlocking, dedicated dead-time Y–Δ timers, and pump-to-chiller flow interlocks cleanly without blowing busbars or freezing barrels!
---
## In plain English

Take [[draw.control-circuit|Start–Hold–Stop]], add a timer (`KT`) and opposing interlocks, and you build the three big industrial workhorses in every HVAC plantroom: **Double-Interlocked Reversing, Star–Delta (Y–Δ) Reduced-Voltage Starting, and Chiller-Plant Sequence Interlocks**!

## How it works

### Circuit 1: Double-Interlocked Reversing (Mechanical Button + Electrical NC)

Used on reversing damper actuators or winter tower de-ice fans (`KM1` straight, `KM2` swaps two phases, [[motor.reversing]])[^1]:

```text
Fwd Branch: ──[SB3 Rev NC]──[SB2 Fwd NO || KM1(13-14)]──[KM2(21-22) NC]──( KM1 Fwd Coil )──
Rev Branch: ──[SB2 Fwd NC]──[SB3 Rev NO || KM2(13-14)]──[KM1(21-22) NC]──( KM2 Rev Coil )──
```

- **Why keep `KM1/KM2(21–22)` electrical NC even with dual buttons?** If `KM1` welds shut, pressing `SB3` would close `KM2` straight into a dead 400 V phase short without `KM1(21–22)` blocking it!
- **Field rule:** Always press **Stop** and let heavy fans coast to `0 RPM` before reversing!

### Circuit 2: Star–Delta (Y–Δ) Three-Contactor Timing

Workhorse of `15–75 kW` chiller pumps & screws (cuts inrush & torque to **1/3** DOL, [[motor.starting]])[^1][^2]:

```text
[6-Lead Motor Wiring (Remove internal brass links!)]
• KM1 feeds U1, V1, W1.
• KM3 shorts top studs into Star point, feeds W2, U2, V2.
• KM2 bridges 400 V supply to W2(L1), U2(L2), V2(L3) for Delta.

[3-Beat Control Sequence]
Beat 1 (0 s Start):  KM1 + KT + KM3 close → Star (230 V/phase) ramps 5–10 s.
Beat 2 (Timeout):    KT opens NC → KM3 drops & clears arc; KM3(21–22) NC closes.
Beat 3 (50–100 ms):  Dedicated Y–Δ timer closes NO → KM2 latches in Delta (400 V/phase)!
```

> [!DANGER]
> **KM3 (Star) & KM2 (Delta) MUST NEVER overlap!** If KM2 closes before KM3’s arc extinguishes (~30–50 ms), KM2 slams 400 V straight across KM3’s shorted star busbar! Always fit a dedicated **Y–Δ timer with 50–100 ms built-in dead-time** PLUS mechanical & electrical interlocks!

### Circuit 3: Chiller Plant Start/Stop Sequencing

Hardwire downstream permits ONLY through upstream **run proofs AND physical flow switches** (`SF1 / SF2`)[^2]:
- **Start Sequence:** Open valves → Tower Fan & CW Pump `KM_CW` → CHW Pump `KM_CHW` → Flow Switches close → Chiller runs after preheat!
- **Stop Sequence:** Stop Chiller first → **3–5 min Pump Overrun** to flush barrel cold spots → stop pumps & close valves! Any pump failure opens `SF1` inside 2 s to drop the compressor before tubes freeze!

## Key figures

| Circuit | Key Devices | Critical Spec | Failure Hazard | Source |
| --- | --- | --- | --- | --- |
| Reversing Starter | `SB` dual + `KM(21–22)` NC | Coast to `0 RPM` on large fans | Missing NC welds into phase short | GB 50055[^2] |
| Star–Delta (`Y–Δ`) | `KM1` + `KM3` → `KT` → `KM2` | Star `5–15 s`; **dead-time `30–100 ms`** | Standard timer (<10 ms) causes panel arc explosion! | Theory[^1]; Code[^2] |
| Chiller Interlocks | Pump aux + **Flow switches** | Pump lead; **3–5 min** stop overrun | Bridging flow switch bursts evaporator barrel! | Commissioning[^3] |

## Testing on site

1. **Dry-Test Control Sequence With Main Power Off!** Keep the 400 V main isolator open/disconnected and power ONLY the `24/230 V` control fuse to watch `KM1 + KM3 → pause → KM3 drops → gap → KM2 closes` cleanly before risking a 400 V flash!
2. **Chiller says "Flow Interlock Open" with pump spinning:** Probe the chiller Flow DI terminals directly to split pump-panel relay faults vs choked strainers / broken flow paddles!

## Common faults

Unplanned restarts after outages: distinguish maintained 2-wire BMS Run contacts from momentary 3-wire Start/Stop latches; verify HOA switch position, no-volt protection, and safe machine clearance before energizing.

## Memory hooks

- *Dual interlocks keep reversing safe; dry-test Y–Δ dead-time with 400 V isolated; pumps start first and stop 5 minutes last!*

[^1]: Qin Zenghuang, *Electrical Engineering (Vol. 1)* (7th ed.), Reversing, Star–Delta & Sequence Controls.
[^2]: GB 50055 General Motor Power Distribution Design Code.
[^3]: GB 50274 / GB 50243 Chiller Interlock & Commissioning Standards.
