---
title: Murderer vs Victim (Root-Cause Analysis Beyond Part-Swapping)
summary: Burnt contactors and compressors are 90% victims—hunt down the second-order killer or watch brand-new parts burn out days later.
---
## In plain English

Parts-changers see a welded contactor and swap a contactor, see a burnt compressor and quote a compressor—and come back three days later to watch the brand-new part blow up identically! **Ninety percent of failed components are Murder Victims; hunt down and kill the real Murderer before turning power back on**[^1]!

> [!DANGER]
> NEVER upsize blown fuses or drop a fresh compressor straight into an un-cleaned burnout! Acidic oil, carbon sludge, and metallic grit left inside pipework chew through brand-new stator enamel in hours!

## How it works

Treat every visible failure as an **effect** and ask "Why?" at least two layers deep along four chains: **Power Quality, Control Timing, Lubrication, and Heat Rejection**[^1][^2].

Example—an outdoor VSD IPM module blew open:
- **Parts-changer:** New IPM board → invoice → gone.
- **Senior tech:** Why did the IPM blow? → Overcurrent + stalled outdoor DC fan (dead bearings) OR unbalanced compressor turns → fix the fan AND check compressor IR/balance BEFORE landing the new PCB!

## Key figures

| Victim (Broken Part) | Likely Real Murderer | Mandatory Clearance Check Before Energizing |
| --- | --- | --- |
| **Welded / Burnt Contactor** | (1) Sagging coil volts (`<85%`); (2) tight stat diff short-cycling; (3) locked-rotor amps | Coil volts `≥ 90%` under pull-in; anti-short-cycle `≥ 3–5 min` |
| **Burnt Compressor + Sour Black Oil** | (1) Starved cooling gas; (2) moisture acidifying POE oil ([[ref.oil-return]]); (3) single-phased; (4) oil loss | **Oil Acid Test mandatory**; fit suction burnout drier, OFN flush, balance phases |
| **Black Blown Main Fuse** | (1) Earthed crankcase/defrost heater; (2) compressor/fan earth fault; (3) shorted rectifier | Unplug loads & 500 V [[meter.megger|Megger]] `≥ 2 MΩ`; NEVER upsize fuses! |
| **Blown EEV Coil / PCB Driver** | Wet un-latched EEV cap dripping water into coil | Ohm & Megger new coil to copper (`OL`) before plugging in ([[inv.eev]]) |
| **Bulged Start Capacitor** | Welded `1-2-5` potential relay never dropping start winding out | Clamp start leg on startup—MUST drop to ~0 A inside 1 s ([[comp.csr]]) |
| **Burnt Condenser Fan Motor** | Weak run cap starving phase torque; choked greasy fins; rubbing blade | Swap matching µF run cap alongside EVERY new PSC motor & check amps ≤ `FLA` |

## Testing on site

1. **Autopsy the failed part first:** One burnt contactor pole signals loose lugs/unbalance; all three fried signals short-cycling or LRA. Test oil acidity on every compressor failure!
2. **Verify a clean crime scene before landing new parts:**
   - **Compressor:** Megger cables & new compressor separately ([[comp.winding-test]]), flush pipework, fit suction burnout drier.
   - **Contactor:** Trim heat-blued conductors back to bright copper, crimp fresh lugs cleanly to spec torque.
   - **VSD PCB:** Check compressor turn balance, >20 MΩ compressor IR, clean heatsink paste, and healthy DC fan pins BEFORE powering up!
3. **Stay 15–30 minutes at steady load:** Log volts, balanced amps, SH/SC, oil sight glass, and clean cycling before handing back ([[ts.method]]).

## Common faults

| Classic Callback Nightmare | Missed Second-Order Check | Proper Cure |
| --- | --- | --- |
| New scroll burns out 48 h later | Residual burnout acid / missing oil P-trap | Acid-check, OFN flush, fit suction cleanup drier, verify P-traps |
| Three new contactors weld in one week | 24 V transformer sags to 17 V when loads pull in | Measure loaded `A1–A2` drop & upsize VA control transformer |
| Brand-new PCB pops fuse on switch-on | Left earthed crankcase/drain heater plugged in! | Megger all heaters & motors BEFORE connecting any new board |

> [!INTERVIEW]
> **Say it on site (20 s):**
> "Failed contactors and burnt compressors are almost always victims. Before replacing a contactor, I verify loaded coil volts, 3-phase current balance, and cycle times; before fitting a compressor, I acid-test the oil, flush the system, fit a burnout drier, check 500 V IR, and stay for 20 minutes under load to prove the real killer is gone."

## Memory hooks

- *Don’t be a parts courier—ask WHY it died twice deep before closing the panel!*
- *Acid-test burnt compressors, volt-drop burnt contactors, and Megger everything ahead of new PCBs.*

| Jurisdiction | Burnout & Verification Standard |
| --- | --- |
| **New Zealand** | Commercial compressor warranties require Acid Test Kit proof + Suction Burnout Drier + 24–48 h follow-up acid test; AS/NZS 3000 requires post-repair IR, Rpe & polarity sign-off[^2]. |
| **China** | Industry practice requires system flushing, burnout driers, and GB 50303 lug/protection verification[^2]. |

[^1]: Emerson Copeland & Bitzer Compressor Failure Teardown & Acid Remediation Guides.
[^2]: AS/NZS 3000 Verification & Testing / GB 50303 Electrical Installation Acceptance Code.
