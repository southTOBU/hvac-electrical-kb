---
title: VRF / VRV Electrical Architecture, Unified Indoor Power & Cross-Wiring Traps
summary: Separate 400 V ODU / 230 V IDU feeders (NEVER switch off single room IDUs with EEVs!), daisy-chain P/Q or F1/F2 buses clear of power trays, spot cross-piped/cross-wired rooms, and read 7-segment ODU checks!
---
## In plain English

A commercial **VRF (Variable Refrigerant Flow)** system feeds dozens of individually controlled offices from one 3-phase inverter rooftop module over copper manifolds and one 2-core bus. Keep three golden rules airtight: **power ALL indoor units on a shared group (NEVER kill power to one tenant room!)**, **separate power & comms conduits**, and **match refrigerant branches to comms addresses**!

> [!DANGER]
> 1. 3-phase `400 V` VRF ODUs carry **`540–565 V DC`** across linked PCBs—isolate **EVERY module’s isolator** in that multi-module bank under [[safe.loto]] and PROVE `P–N ~ 0 V DC` on every PCB before touching hardware ([[safe.capacitor-discharge]])!
> 2. Follow OEM [[comp.crankcase-heater|crankcase preheat]] timers cleanly without bypassing isolation or LOTO!

## How it works

### Three-Layer Commercial VRF Layout (Separate Power vs Comms!)[^1][^2]

```text
[POWER FEEDERS — Separate from Comms Conduits!]
• Rooftop ODUs (400 V 3Ph): Dedicated Type B RCD / isolator per OEM spec.
• Ceiling IDUs (230 V 1Ph): Grouped cleanly per refrigerant system (verify dual feeds!).

[SERIAL COMMS BUS — 0.75–1.25 mm² Twisted Pair Daisy-Chain]
[Master ODU] ══► [Slave ODU]
     ║
     ╠══► [IDU #1] ══► [IDU #2] ══► ... ══► [Last IDU (EOL ON)] (F1/F2 HBS or P/Q 485)
     ║                                          └─► [Wall Pad]
     ╚══► [Central Controller / BACnet-Modbus Gateway] ══► Building BMS
```

### Three Site Rules That Save Whole Floors From Crashing[^1][^2]

1. **NEVER Turn Off One Tenant Room’s IDU Breaker While the System Runs!** Every VRF IDU hides a stepper [[inv.eev|EEV]]! Powering down Room 305 while its EEV sits 40% open pours un-evaporated liquid straight back to crash the rooftop compressor—AND the master ODU spots `11 vs 12 IDUs` and locks the whole floor out on Comms Fault!
2. **Address Clashes & Cross-Wired Branches ("A Pipes + B Comms"):** Duplicate DIP/software addresses jam the bus; cross-wiring Room 305’s comms onto System B while its copper goes to System A makes System B flood silent off-rooms while Room 305 blows hot! Always run **one-by-one Pipe–Address Pairing Checks** on commissioning!
3. **Separate Power & Comms (`≥ 50–100 mm` gap):** Run `0.75–1.0 mm²` twisted pair strictly in separate conduits—zero star splices ([[sens.unit-comm]], [[sens.rs485]])!

### BMS Integration via Gateways (`CoolMaster / OEM BACnet Gateway`)

Never connect generic DDCs raw onto `F1/F2`—install OEM or approved **BACnet/IP / Modbus VRF Gateways** bridging all 500 IDUs cleanly into building BMS[^2]!

## Key figures

| Layer | Standard Spec | Field Check | Source |
| --- | --- | --- | --- |
| ODU 3-Ph Supply | `400 V 3P+N+E 50 Hz` | `< 2%` unbalance; **Type B RCD** if RCD fitted | VRF stds[^1]; [[prot.rcd]] |
| IDU Group Feed | Unified `230 V` system feed | **Detected IDUs on ODU = Physical count!** | OEM Manuals[^2] |
| Bus Cable | `2×0.75–1.25 mm²` twisted pair | `F1–F2 ~16 V DC` / `P–Q` clean diff volts | Same[^2] |

## Testing on site

### Outdoor 7-Segment Diagnostic Routine

Climb up to the master ODU keypad (`MODE / SET / CHECK` printed inside lid!) BEFORE guessing blindly:
1. Log the flashing **Main Error Code**;
2. Check **Connected IDU Count** (drawing has 14, ODU sees `11` → immediately hunt which 3 rooms lost IDU power or broke daisy-chain at IDU #11!);
3. Read **Live HP/LP Transducers, Discharge `Td`, Inverter IPM Temp, and Last 3 Fault Codes**!

## Common faults

Multiple IDUs dropping offline together NEVER means multiple bad IDU boards—map shared power breakers, junction splices, duplicate addresses, and last-known change logs first!

## Memory hooks

- *Never switch one VRF room’s breaker off while neighbours run; check Connected IDU Count on the ODU 7-segment display first; always verify Pipe-to-Address pairing!*

[^1]: GB/T 18837 / JGJ 174 Multi-Split VRF Engineering & Electrical Standards.
[^2]: Daikin VRV / Mitsubishi Electric / Gree GMV Commercial VRF Installation & Service Manuals.
