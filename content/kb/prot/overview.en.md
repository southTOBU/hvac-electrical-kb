---
title: Power Distribution Gear vs Control Gear
summary: Separate mains protection & isolation gear (QF, QS, FU) from frequent motor switching gear (KM, KA, FR)—and trim oxidized conductors before re-landing hot lugs.
---
## In plain English

Open any commercial HVAC cabinet and switchgear splits cleanly into two crews: **Power Distribution Gear** sitting at the incomer isolating mains and interrupting kA faults, and **Control Gear** clicking thousands of times a season under thermostat/BMS commands! Keep both groups straight—and stamp out loose lugs (`I²R`)—and cabinets stay cool for decades.

## How it works

### Low-Voltage Boundaries & Two Roles

Per **IEC 60947-1 / GB/T 14048.1**, "low-voltage" covers **`≤ 1000 V AC`** and **`≤ 1500 V DC`**[^1]:
- **Distribution Gear:** Rarely switched under normal cycling yet rated to isolate safely or clear massive short-circuit fault currents: [[prot.isolator|isolators (`QS`)]], [[prot.fuse|fuses (`FU`)]], and [[prot.breaker|circuit breakers (`QF`)]].
- **Control Gear:** Built for high mechanical & electrical life under frequent duty, relying on upstream distribution gear for short-circuit protection: [[ctrl.contactor|contactors (`KM`)]], [[ctrl.thermal-relay|thermal overloads (`FR`)]], [[ctrl.relay|relays (`KA/KT`)]], and pushbuttons.

### Four Causes of Overheating Switchgear

Per `Q = I²Rt` ([[fund.ohm]])[^2][^3]:
1. **Overload:** Current exceeds rating (choked coils, high head).
2. **Loose / Oxidized Terminations (#1 Cabinet Fire Starter!):** Loose screws, splayed fine strands without ferrules, or copper-on-aluminium corrosion spike local lug ohms into glowing hotspots[^2][^3].
3. **Burnt Contacts or Air-Gapped Magnet Cores:** Pitted contactor tips or jammed armatures spike coil & contact heat ([[ts.contactor-chatter]]).
4. **Cabinet Over-Temp:** Sun-baked panels or blocked cabinet filter fans running past `+40 °C` ambient[^1].

### Five-Point Selection Rule

Verify: (1) AC vs DC supply & volts; (2) derated amps in closed hot cabinets[^4]; (3) **Utilization Category** (`AC-1` resistive heaters vs **`AC-3`** squirrel-cage compressor starts[^5]); (4) kA breaking capacity; (5) enclosure IP rating!

## Key figures

| Parameter | Standard Limit / Meaning | Site Relevance | Source |
| --- | --- | --- | --- |
| LV Voltage Limit | `≤ 1000 V AC` / `≤ 1500 V DC` | Boundary between LV and HV licensing | IEC 60947-1[^1] |
| Ambient Rating Ceiling | `+40 °C` max (`+35 °C` 24 h avg) | Hot roof cabinets require derating | Same[^1] |
| Bare Copper Terminal Rise | `60–65 K` rise max | PVC cable insulation max is `70 °C` | Same[^1] |
| `AC-1` vs `AC-3` | `AC-1` heaters vs **`AC-3` motors** | Never put `AC-1`-only contactors on compressors! | IEC 60947-4-1[^5] |

## Testing on site

1. **Thermal Camera Sweep (Live Non-Contact):** Scan full-load terminals side-by-side (`> 15 K` hotter on one phase lug = immediate loose/oxidized termination fault!).
2. **Loaded Millivolt Pole Drop:** Measure line-to-load volts per pole (`< 50 mV` crisp; `> 0.2 V` burnt).
3. **Cut Back Blued Wire Before Re-Landing:** Under [[safe.loto]], **NEVER just re-tighten an oxidized black conductor**—cut back past heat-annealed copper to bright strands, crimp a fresh bootlace ferrule/lug, and torque cleanly!

> [!WARNING]
> Tightening screws down onto charred black copper still leaves high-resistance copper oxide inside the lug—cut back cleanly to bright shiny copper every time!

## Common faults

| Clue | Cause | Check |
| --- | --- | --- |
| Single lug melted black at healthy motor amps | Screw clamped wire insulation ("biting jacket") or mismatched dual wires | LOTO strip-down shows localized lug burn on one phase only |
| Row of MCBs trips on hot afternoons | Zero air spacing in tight sealed box past `45–50 °C` | Clamp amps read normal while panel interior bakes hot |
| Fresh contactor welds inside 1 month | Sized off `AC-1` resistive amps instead of `AC-3` motor amps | Check `AC-3` rating against compressor `RLA` |

## Memory hooks

- *Isolators, fuses & breakers guard the mains; contactors, relays & overloads work the motor—size motors AC-3 and trim charred copper cleanly!*

[^1]: IEC 60947-1 / GB/T 14048.1 Low-Voltage Switchgear General Rules.
[^2]: Xu Zhihong, *Electrical Apparatus*, Contact Resistance & Heating.
[^3]: LV Electrical Licensing Theory Bank (B09, B46).
[^4]: GB 50054 Low-Voltage Distribution Design Code.
[^5]: IEC 60947-4-1 / GB/T 14048.4 Contactors and Motor-Starters.
