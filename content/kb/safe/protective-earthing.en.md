---
title: Protective Earthing, Fault-Loop Impedance (Zs) & Automatic Disconnection
summary: Separate earth electrodes, PE continuity, and Zs fault-loop impedance—one low earth-rod ohm value never proves automatic disconnection!
---
## In plain English

Think of the protective earth (`PE`) conductor as the return highway and the circuit breaker / RCBO as the automatic roadblock gate. Paving a smooth highway doesn’t prove the gate closes on time—you must verify **continuity, loop impedance, and disconnection time** separately!

> [!DANGER]
> Whenever a metal chassis feels "tingly" or suspect live, keep clear, cordon others away, and get an authorised worker to isolate. NEVER test by touching, NEVER disconnect live earth/MEN bonds, and NEVER accept volt-sticks, continuity buzzers, or an isolated earth-rod check as proof of shock safety!

## How it works

### Why Low Resistance Alone Never Makes Touching Safe

Two parallel paths carry different amps yet share the **exact same touch voltage**! Never calculate an assumed body resistance to claim "earth steals 99% of current"—touching an energized metal casing during a fault can kill regardless! Safety relies on holding touch voltages down AND tripping protection **fast enough** before fibrillation[^1].

### Know the Loop First

- **TN / NZ MEN:** Fault current travels back mainly through **metallic PE/PEN conductors** straight to the transformer neutral—NOT through dirt! PE is NEVER a spare load neutral; don’t add N–E bonds downstream of the MSB MEN Link!
- **TT:** Earth electrodes sit directly in the fault loop, restricting current below breaker magnetic trips—requiring coordinated **RCD protection**!
- **Equipotential bonding** lowers voltage *differences* between reachable pipework and frames, yet doesn’t mean "0 V to remote earth"—and **copper refrigerant pipes NEVER substitute for a rated PE conductor!** (See [[safe.earthing-systems]].)

## Key figures

| Metric | What It Actually Proves | What It Does NOT Prove |
| --- | --- | --- |
| **PE Continuity (`Ω`)** | Intact copper path from chassis back to earth bar | Does NOT prove earth-rod ohms or breaker trip times |
| **Earth Electrode (`Ω`)** | Rod-to-soil contact resistance | Does NOT prove every chassis is bonded cleanly |
| **Fault-Loop Impedance `Zs` (`Ω`)** | Total loop driving fault current `I_f = U₀ / Zs` | Does NOT verify RCD trip milliseconds |
| **Trip Time (`ms`)** | Breaker/RCBO clears within AS/NZS 3000 curves | Does NOT verify un-bridged sub-board wiring |

**Illustrative calc (training math only, NOT a site pass limit):** At `230 V` phase-to-earth, a total loop `Zs = 2 Ω` drives `115 A` fault current (`4 Ω → 57.5 A`). Here `4 Ω` is an assumed *entire loop* impedance, NOT an earth-rod limit! Signing off automatic disconnection requires checking breaker Type (`B/C/D`), thermal-magnetic curves, required `0.4 s` / `5 s` clear times, and instrument uncertainty[^2].

## Testing on site

Start with the compliance record: asset ID, supply system, protective device rating, endpoints, calibrated tester, lead compensation, and standard version! If a cabinet chassis passes continuity while a hinged door with mounted fans fails, check dedicated door earth straps—parallel hinge bolts or copper pipes can fake continuity on a buzzer! Authorised personnel test per AS/NZS 3000/3017, rectify defects, re-log tests, and refit all guards before handover.

## Common faults

Multimeter continuity beeps NEVER certify fault disconnection! Conduits, cable trays, or copper refrigerant lines create sneaky parallel paths hiding broken green/yellow earths. Check dedicated test terminals cleanly—never lift live earth bonds!

## Memory hooks

- *Know your supply system, verify continuity & loop impedance `Zs`, and prove the breaker trips on time!*

## NZ vs GB Standards Note

Do not mix historical licensing earth-rod thresholds with AS/NZS 3000 Section 8 `Zs` fault-loop tables—and never swap `kVA` (apparent power) with `kW` (real power). Follow the current statutory standard for that site.

[^1]: Qin Zenghuang, *Electrical Engineering (Vol. 1)*, Parallel circuits & protective earthing principles.
[^2]: AS/NZS 3000 & AS/NZS 3017 Electrical Verification / GB 50054 & GB 50169 Codes.
