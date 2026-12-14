---
title: Modbus RTU Fundamentals (Registers, 40001 Offset & Word Swap)
summary: Single-master polling over RS-485—match baud/8E1-8N1/unique IDs (1–247), shift 40001→0 addresses by 1, catch 83 02 replies, and swap ABCD/CDAB 32-bit words!
---
## In plain English

If [[sens.rs485|RS-485]] is the physical copper phone wire across the plantroom, **Modbus RTU** is the plain language spoken over it! Nail **4 serial parameters, Function Codes `01–16`, the `40001 → 0` off-by-one address trap, and 32-bit Word Swap**, and 90% of chiller, meter & VSD integrations talk smoothly in 10 minutes!

## How it works

### Single-Master Polling Rules[^1]

1. **ONE Master Only:** Only ONE master (`DDC`, `PLC`, or BMS gateway) polls at a time—never leave both a local HMI master AND BMS master wired on the same port colliding!
2. **Unique Slave IDs (`1–247`):** `0` = broadcast; `1–247` = valid devices (power-cycle meters/VSDs after changing default ID `1`!).
3. **Exact Serial Framing:** Match Baud (`9600 / 19200 bps`) + Framing (**`8E1`** Even Parity is Modbus official default used by many VSDs; **`8N1`** No Parity is common on meters—mismatches drop every packet silently!), terminated by **CRC-16** & `3.5`-char silence gaps.

### Four Register Tables & Function Codes[^2]

- **Coils (`0xxxx`, 1-bit R/W):** Read `01`, Write `05` (Start/Stop command).
- **Discrete Inputs (`1xxxx`, 1-bit RO):** Read `02` (Run proof, HP fault).
- **Input Registers (`3xxxx`, 16-bit RO):** Read `04` (Live sensor data).
- **Holding Registers (`4xxxx`, 16-bit R/W):** Read `03`, Write single `06` / multi `16 (0x10)` (Setpoints—plus most chillers mirror all points here too!).

### Three Classic Integration Gotchas[^2]

1. **`40001` vs Zero-Based `0x0000` (Off-By-One):** Leading `4` in `40001` simply means Holding Register; the wire packet counts from `0`—so **`40001 = wire address 0` (`40012 = wire address 11`)**! Shifted readings? Add/subtract 1!
2. **Scaling & Signed Negatives:** `7.2 °C` stores as integer `72` (`×0.1`); `-5.0 °C` (`-50`) uses Signed Int16 (forgetting Signed displays `65,486`!).
3. **32-Bit kWh / Float Word Order (`ABCD` vs `CDAB`):** Totalized kWh spans two 16-bit registers—wild multi-million numbers fix instantaneously by toggling **Word Swap**!

## Key figures

| Parameter | Standard Spec / Typical Setting | Commissioning Note | Source |
| --- | --- | --- | --- |
| Slave ID | `1–247` (`0` broadcast) | Cycle unit power after changing ID | Modbus Serial[^1] |
| Framing | `9600/19200`, `8E1` or `8N1` | Must match across ALL slaves on trunk | Same[^1] |
| Key Codes | Read `03 / 04`; Write `06 / 16` | Covers 90%+ HVAC integrations | Modbus App[^2] |
| Max Block Read | `125` registers per `03/04` poll | NEVER poll across undocumented address gaps (`Error 02`)! | Same[^2] |

## Testing on site

Plug a **laptop + USB-to-RS485 isolated converter + Modbus Poll** directly into ONE isolated slave:
1. Confirm ID, baud & parity in unit keypad menu.
2. Read **1–2 registers** targeting a known screen value (`e.g. 50.00 Hz → 5000`).
3. Seeing **`83 02` (Illegal Data Address)** is GOOD NEWS—wiring, ID, baud, and parity are 100% healthy; simply adjust address `±1` or switch `03 ↔ 04`!

> [!WARNING]
> NEVER blindly blast `06 / 16` writes onto unverified addresses—an off-by-one write can corrupt compressor model presets or trip lockouts!

## Common faults

| Symptom | Root Cause | Cure |
| --- | --- | --- |
| Individual units poll fine, drop out once bus wired together | Duplicate Slave ID (two units left on ID `1`!) | Re-address individually & power-cycle |
| Single points read fine; 30-point block poll errors | Block read crosses unmapped reserved gap (`Err 02`) | Split into contiguous valid read blocks |
| Temps read clean; kWh reads millions | Swapped `ABCD` vs `CDAB` 32-bit word order | Toggle Word Swap in BMS/gateway driver |

## Memory hooks

- *One Master only; `40001` maps to `0`; `83 02` proves wiring works (just shift `±1` or `03/04`); wild kWh = Word Swap!*

[^1]: Modbus Organization Serial Line Spec & GB/T 19582.2.
[^2]: Modbus Application Protocol Spec & GB/T 19582.1.
