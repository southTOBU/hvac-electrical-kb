---
title: Residual Current Devices (RCD / RCBO & Type A/F/B)
summary: Zero-sequence CTs sum Active & Neutral vectors—keep PE outside the toroid, never bond N–PE downstream, protect people at ≤ 30 mA / 0.1 s, and pick Type A/F/B for VSDs!
---
## In plain English

Just `50 mA` across the heart kills in two seconds—while a `16 A` breaker yawns wide awake! A **Residual Current Device (`RCD` / `RCBO` with overcurrent)** passes all live active + neutral conductors through one **zero-sequence CT toroid**, tripping inside milliseconds the instant `~30 mA` slips out to earth instead of coming back up Neutral!

## How it works

### Zero-Sequence Toroid: Catches Earth Leakage, Ignores Shorts

- **Normal load OR Phase-to-Neutral short:** Every amp leaving via `L` returns via `N`, cancelling magnetic flux in the CT cleanly (`0 mA` residual—plain RCCBs NEVER trip on L–N overload/shorts; pair with MCB or use an **RCBO**!)[^1][^2][^3].
- **Earth leakage / Electric shock:** Fault current escapes down `PE` or a person straight to ground, creating missing return amps that trip the relay instantly[^1][^3]!

### Two Deadly Wiring Mistakes & Pole Selection

1. **NEVER pass Protective Earth (`PE`) through the CT ring!** Passing `PE` through cancels fault current back to zero—blinding the RCD forever! (1-phase 230 V sockets still use **2-pole (`2P`)** RCDs passing ONLY `L + N`; 3-phase-plus-230 V-control VRF units need **4-pole (`4P`)** RCDs!)[^1][^3].
2. **NEVER earth Neutral (`N`) or borrow another circuit’s Neutral downstream of an RCD!** Doing so splits return current past the toroid and trips the RCD the millisecond any load pulls amps!

> [!DANGER]
> Pushing the monthly **`"T"` Test Button** ONLY tests mechanical tripping—it **NEVER proves your PE earth wire is connected!** Always keep solid `PE` earthing intact alongside `30 mA` RCDs ([[safe.protective-earthing]])!

### Person Protection Limits & VSD Types (`Type A / F / B`)

Personal protection RCDs require **`IΔn ≤ 30 mA`** (no-trip ≥ `15 mA` / `0.5×IΔn`), clearing **`≤ 0.1 s`** (`≤ 0.04 s` at `5×IΔn`)[^1][^4].

On **inverters & VRF systems** ([[bas.vrf]]), EMC Y-caps leak `5–20 mA` steady HF noise while [[inv.dc-bus|DC bus]] faults inject **smooth DC leakage** that magnetically saturates and blinds legacy **Type AC** coils! Per **IEC 62423 / AS/NZS 3000**[^5][^6]:
- **Type AC:** Sinusoidal AC only — **BANNED on new/replacement NZ circuits & unsuitable for VSDs!**
- **Type A / F:** AC + pulsating DC (`Type F` handles multi-kHz VSD harmonics & surge resistance for 1-ph splits / EC fans!).
- **Type B:** Covers smooth pure DC + HF fault currents — required where 3-phase 400 V chillers/VRF OEMs specify RCDs[^5][^6]!

## Key figures

| Parameter / Type | Spec / Application | Site Significance | Source |
| --- | --- | --- | --- |
| Personal Protection | `IΔn ≤ 30 mA`, `≤ 0.1 s` | `15 mA` holds; `30 mA` trips | IEC 61008[^4]; GB/T 13955[^1] |
| 1-Ph Unit Selection | **2-Pole (`2P` = `L + N`)** | `PE` strictly outside CT ring | Licensing C09[^3] |
| Inverter Compatibility | 1-ph: **Type A / F**; 3-ph: **Type B** | Prevents DC coil blinding & HF nuisance trips | IEC 62423[^5]; AS/NZS 3000[^6] |

## Testing on site

1. **Check the RCD trip flag:** On combo RCBOs, popped earth flag = earth leak or downstream `N–PE` bridge; un-popped flag = overcurrent/short.
2. **Combined `L+N` mA clamp:** Wrap `L + N` (or `L1+L2+L3+N`—NEVER `PE`!) together in a [[meter.clamp|leakage clamp]] to read exact steady residual mA live.
3. **Dead `N–PE` & 500 V Megger:** Lock out double-pole RCBO, unhook load `N`, prove load `N–PE` reads `OL` (not `0.2 Ω`!), then unplug electronics and 500 V [[meter.megger|Megger]] heaters/compressors.

## Common faults

| Symptom | Root Cause | Verification |
| --- | --- | --- |
| Pops flag immediately unit still OFF | Wet crankcase heater, shorted MOV, or nicked feeder core | Unplug standby crankcase belt / disconnect feeder ends to Megger |
| Holds idle, pops flag on start | Downstream `N–PE` cross or borrowed Neutral | Dead check `N–PE` downstream of RCBO (`0.2 Ω` exposes bridge!) |
| Several VSDs on one 30 mA RCD nuisance trip | Combined EMC Y-cap background leakage crosses 15 mA | Put each VSD on its own dedicated Type A/F/B RCBO |

## Memory hooks

- *L out must match N back; keep PE outside the toroid and never cross Neutral downstream!*
- *30 mA / 0.1 s saves lives; in NZ, Type AC is banned—fit Type A/F (1-ph) or Type B (3-ph VSD)!*

> [!NZ]
> Under **AS/NZS 3000**, almost all residential/light final sub-circuits (including `≤ 32 A` hardwired heat pumps) require `≤ 30 mA` RCBOs—and **Type AC RCDs are strictly prohibited** for new/replacement work (`Type A` minimum; `Type B` per 3-ph VSD OEM specs)[^6].

[^1]: GB/T 13955-2017 Residual Current Operated Protective Devices.
[^2]: Qin Zenghuang, *Electrical Engineering (Vol. 1)* (7th ed.).
[^3]: LV Electrical Licensing Theory Bank (B27, C09).
[^4]: IEC 61008-1 / GB/T 16916.1 RCCB Standard.
[^5]: IEC 62423 / GB/T 22794 Type F & Type B RCDs.
[^6]: AS/NZS 3000 Electrical Installations (Wiring Rules) RCD Selection.
