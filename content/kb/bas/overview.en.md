---
title: Central Plant Architecture (Chillers, CHW/CW Loops & Terminal Systems)
summary: Follow the 3-stage commercial heat relay (Air/AHU/FCU → 7/12 °C Chilled Water → Chiller → 32/37 °C Condenser Water → Cooling Tower) and compare chilled-water, VRF, and split topologies.
---
## In plain English

A central chilled-water plant is simply a **three-relay heat bucket brigade**: [[bas.ahu|AHUs]] & [[bas.fcu|FCUs]] load room heat onto the `7 °C / 12 °C` **chilled-water train** → basement [[bas.chiller|chillers]] pump that heat onto the `32 °C / 37 °C` **condenser-water train** → roof cooling towers dump it outdoors! Knowing where each motor, VSD, and controller sits keeps you oriented in any massive plantroom!

## How it works

### Four Interlocking Plant Loops & Electrical Equipment[^1][^2]

```text
  [Zone Airside] ◄═══ 7°C S / 12°C R (Closed CHW Loop, CHW Pumps) ════► [Evaporator]
  (AHU / FCU / VAV)                                                       ║ Chiller Comp
  [Roof Towers]  ◄═══ 37°C To / 32°C From (Open CW Loop, CW Pumps) ═══► [Condenser]
```

1. **Central Cooling/Heating Source (Plantroom):** Centrifugal, screw, or magnetic-bearing chillers (`150–2,000+ kW`, microprocessor screen, oil heaters, slide/IGV actuators, flow switches) + boilers or heat-pump modules[^1].
2. **Chilled-Water Loop (`7 °C S / 12 °C R` nominal closed loop):** Primary/secondary VSD CHW pumps ([[bas.pumps-towers]]), pressurization expansion sets, header motorized butterflies, header `ΔP` transmitters, flow/Btu meters[^1].
3. **Condenser-Water Loop (`32 °C in / 37 °C out` open loop — air-cooled chillers skip this):** CW pumps, 2-speed or VSD roof cooling-tower fans, basin level makeup/bleed solenoids, chemical dosing pumps[^1].
4. **Airside Distribution:** Large AHUs / PAUs, floor [[bas.vav|VAV boxes]], and ceiling FCUs with 2-way motorized valves & wall stats[^2].

### System Topology Comparison

| Dimension | Central CHW Plant (`Chiller + AHU/FCU`) | Commercial VRF (`Heat Recovery/Pump`) | Direct Splits | Source |
| --- | --- | --- | --- | --- |
| Heat Carrier | Refrigerant stays in plantroom; **water serves floors** | **High-pressure copper refrigerant lines to every room** | 1-to-1 short lines | Design standards[^1] |
| Power Feeds | Basement MCC power panels + floor lighting/FCU DBs | Roof 3-ph VRF ODU + unified 1-ph IDU feeder | Local dedicated RCBO | Same[^1] |
| Control Brains | **BMS / DDC / PLC** + OEM chiller controller | Proprietary **HBS / RS-485 bus** + BACnet gateway | 1-to-1 comms + stat | BMS standards[^2] |
| Maintenance Focus | Starters, VSDs, flow interlocks, water treatment, actuators | Outdoor IPM/PFC, EEVs, bus wiring, oil return | Caps, sensors, fans | Field experience |

## Key figures

Example check: a DDC sending `8.0 V` on a forward `0–10 V` scale commands `80%`; seeing `4.0 V` (`40%`) feedback shows a 40-point mismatch—verify feedback scaling, stroke travel time, and direct/reverse action (remember valve % ≠ linear flow %!).

## Testing on site

### Half-Day Familiarization Walk on Any New Site

1. **Main Switchboard → Chiller MCC:** Note Duty/Standby/Lag setup and verify **`H–O–A`** switches sit in **Auto**!
2. **BMS Workstation:** Check protocol ([[bas.bacnet|BACnet/IP]] vs [[sens.modbus|Modbus]]), active sensor faults, and any forgotten purple **`Manual Override`** hands!
3. **Riser Cupboards:** Map floor FCU breakers and BMS sub-panels ahead of emergency call-outs!

## Common faults

Green run status on BMS graphics doesn’t prove comfort—separate **Command** vs **Run Proof** vs **Flow/Airflow** vs **Valve Response** physically on site!

## Memory hooks

- *Chiller moves heat between two water loops: CHW 7→12 °C closed, CW 32→37 °C open to roof towers!*

[^1]: GB 50736 / ASHRAE Commercial HVAC Plant Design Guides (`7/12 °C` CHW & `32/37 °C` CW Loops).
[^2]: GB 50314 / Smart Building Automation Systems (BAS/BMS) Architecture.
