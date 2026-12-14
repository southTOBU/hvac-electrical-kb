---
title: BACnet Protocol (Objects, Properties, 16-Level Priority Array, IP & MS/TP)
summary: Discover self-describing Device Instances via Who-Is, read Present_Value & 16-level Priority_Array cleanly, and bridge BACnet/IP (UDP 47808 / BBMD) down to RS-485 BACnet MS/TP!
---
## In plain English

Where [[sens.modbus|Modbus]] is numbered telegram code needing paper look-up tables, **BACnet (ASHRAE 135 / ISO 16484-5)** is the universal self-describing language of commercial BMS! Click **`Who-Is`** and every AHU, VAV, and chiller across the tower announces its own name, °C units, status flags, and **`Device Instance`** automatically!

## How it works

### Object-Oriented Model (`Device → Object → Property → Service`)[^1][^2]

- **`Device Object` (`Instance 0–4,194,302`):** Must be **100% unique building-wide** (e.g. `3002` = Level 3 AHU-02).
- **Hardware I/O:** `AI`, `AO`, **`BI` (Binary Input)**, **`BO` (Binary Output)**; **Software Values:** `AV`, `BV`, `MSV`, plus `Schedule`, `Trend Log`, `Notification Class`.
- **Self-Describing Properties:** `Object_Name`, `Present_Value` (native engineering float—no `×0.1` guesses!), `Units`, `Status_Flags` (`In-Alarm`, `Fault`, `Overridden`, `Out-of-Service`).
- **`Priority_Array` (Levels `1–16` on `AO / BO`):** Level `1` (Life Safety/Fire) overrides Level `8` (Manual Operator) overrides Level `16` (Schedule). Relinquishing (`Null`) Level 8 returns seamless Auto control cleanly without overwriting schedules!
- **Core Services:** `Who-Is` / `I-Am` discovery, `ReadProperty / WriteProperty`, and **`COV` (Change of Value)** reporting!

### Two Building Layers: `BACnet/IP` + `BACnet MS/TP`[^1][^2]

1. **`BACnet/IP` (Backbone Ethernet):** Runs UDP port **`47808` (`0xBAC0`)** across servers, routers & VRF gateways! *(Across segmented IT VLANs, configure **BBMD / Foreign Device** forwarding or `Who-Is` broadcasts vanish at router boundaries!)*
2. **`BACnet MS/TP` (Field Bus over [[sens.rs485|RS-485]]):** Peer **Master** VAV/FCU controllers (`MAC 0–127`) pass a software **Token** at **`38,400 / 76,800 bps`**—super picky about clean daisy-chains and exact `120 Ω` EOL resistors!

## Key figures

| Dimension | BACnet (`ISO 16484-5`) | Modbus (`RTU / TCP`) | Source |
| --- | --- | --- | --- |
| Built For | Commercial HVAC/BMS automation | General industrial registers | ASHRAE 135[^1] |
| Self-Describing | **Yes** (`Who-Is` pulls names/units/priorities) | **No** (requires PDF point map) | Same[^1] |
| Addressing | Unique **`Device Instance`** + `MS/TP MAC 0–127` | Per-bus Slave `1–247` + register | Same[^1] |
| Ethernet Port | **UDP `47808` (`0xBAC0`)** | TCP `502` | Same[^1] |
| Typical Role | AHU/VAV/Chiller backbone + VRF gateways | Power meters, VSDs, packaged plant | Integration[^2] |

## Testing on site

Plug in a laptop running **`YABE` (Yet Another BACnet Explorer)** on port `47808`:
1. **`Who-Is` lists nothing across floors?** Cross-VLAN router dropped UDP broadcasts → configure **BBMD / Foreign Device Registration** IP!
2. **Written setpoint snaps straight back?** Inspect `Priority_Array`—someone parked a value at Priority `8 (Manual)` blocking Priority `16`; send **`Relinquish` (`Null`)** to Priority 8!

## Common faults

Frozen screen trends don’t always prove dead Ethernet—compare object timestamps, `Reliability` status, local controller readouts, and sibling points before editing Device Instances or scaling!

## Memory hooks

- *Unique `Device Instance`, UDP `47808` (`0xBAC0`), BBMD crosses VLANs, and check `Priority_Array` whenever commands snap right back!*

[^1]: ASHRAE Standard 135 / ISO 16484-5 / GB/T 28847.1 BACnet Protocol Standard.
[^2]: Smart Building BAS/BMS Integration & Network Commissioning Guides.
