---
title: Crankcase Heaters (Preventing Migration, Oil Foaming & Cold-Start Slugging)
summary: Keep the compressor oil sump 10–15 K warmer than condensing/ambient off-cycle to drive out dissolved liquid refrigerant—never bypass preheat interlocks or switch mains off nightly!
---
## In plain English

Why does a commercial VRF or chiller refuse to start after an outage and display **"Preheating 4–12 hrs"**? That small **crankcase heater** wrapped around the belly of the compressor gently warms the oil sump so liquid refrigerant doesn’t pool inside the oil—skipping preheat turns cold oil into exploding champagne foam on startup (**oil foaming** & **liquid slugging**)[^1]!

## How it works

### Refrigerant Migration & "Champagne Foaming" on Cold Starts

Inside any sealed pipe loop, refrigerant vapour migrates naturally to the coldest vessel—which overnight in winter is the heavy cold cast-iron/steel compressor sump! Refrigerant mixes right into POE oil (many liquid refrigerants sink straight down around the oil pump pickup!).

Starting cold drops suction pressure suddenly—boiling liquid refrigerant violently out of the oil like uncorking a shaken warm beer[^1][^2]:
1. **Oil Foaming / Pump Starvation:** Oil pump sucks gas bubbles instead of liquid lube, slinging sump oil into pipes and scuffing bearings dry within seconds!
2. **Liquid Slugging:** Uncompressible oil/liquid foam slams straight into scroll pockets or reed valves—snapping shafts and shattering pistons!

Keeping the sump **`10–15 K` warmer than outdoor ambient** off-cycle makes the compressor the warmest spot in the circuit so refrigerant stays safely away in the condenser!

### Three Heater Styles & Inverted "Off-Cycle ON" Control Logic[^2]

1. **Belly-Band Silicone Strap (`25–90 W`):** Clamped tightly around bottom scroll oil level.
2. **Cartridge Immersion Element (`100–300 W`):** Slides inside dry stainless sump thermowells on semi-hermetic screws/pistons (replaceable without opening gas!).
3. **Self-Regulating PTC Heater:** Drops wattage naturally as sump warms.

**Wiring logic:** On fixed-speed starters, heaters wire through **`KM(21–22)` NC**—energized 24/7 whenever mains stay closed and the compressor is **OFF**, and automatically cut out while running! Modern VRF/chillers control heaters by ambient/shell temp and enforce mandatory **4–12 hour lockout timers** after power loss.

## Key figures

| Compressor Size | Typical Heater Watts | 230 V Cold Ohms (`U²/P`) | Standby Amps | Mandatory Post-Outage Preheat | Source |
| --- | --- | --- | --- | --- | --- |
| `3–5 HP` scroll/rotary | `30–50 W` | `~1,058–1,763 Ω` | `0.13–0.22 A` | `≥ 4–6 h` | Compressor guides[^2] |
| `8–16 HP` VRF scroll | `60–90 W` | `~588–882 Ω` | `0.26–0.39 A` | **`6–12 h` OEM lock** | VRF commissioning[^2] |
| Semi-hermetic screw/chiller | `120–300 W` | `~176–441 Ω` | `0.52–1.30 A` | Sump `≥ 10 K` above ambient (`8–12 h`) | Commissioning code[^3] |

## Testing on site

1. **Compare sump vs pipe temp safely:** Verify preheat status, ambient, and command state using installed sump probes or thermal scan (watch shiny-metal IR reflections!). Note residual heat vs active heater draw!
2. **Clamp standby amps (`0.01 A` resolution or 10-turn loop):** A `0.15–0.6 A` draw while stopped proves life (`0.00 A` → check `230 V` feed).
3. **Isolated Ohms + 500 V Megger:** Unplug heater off-line, compare `R = U² / P`, and **500 V Megger leads to compressor copper**! Cracked soaked silicone belly bands are a #1 culprit for standby **30 mA RCBO trips** in wet weather ([[ts.trip-on-power]])!

> [!WARNING]
> **NEVER leave a belly-band heater powered dangling in open air!** Without tight steel-shell heat sinking, it overheats and melts in minutes! Also tell building operators **NEVER to switch commercial chiller/VRF breakers off overnight or seasonally**—leave heaters energized continuously and enforce 12 h preheat after every shutdown!

## Common faults

| Symptom | Root Cause | Cure |
| --- | --- | --- |
| 30 mA RCBO pops in rain while AC sits switched OFF | Water-logged silicone belly-band heater leaking to frame | Unplug `CH` heater off-line & Megger to confirm; replace & seal |
| Loud morning knock, white foam in glass, oil trip | Burnt `OL` sump heater OR breaker switched off nightly | Fix heater, verify 12 h preheat timer, stop nightly isolation |

## Memory hooks

- *Refrigerant sneaks into cold oil off-cycle and explodes into foam on start—keep mains ON in standby, keep sump 10–15 K warm, and unplug `CH` first on wet standby RCBO trips!*

[^1]: Yan Qisen et al., *Refrigeration Technology for Air Conditioning* (4th ed.), Refrigerant Migration & Oil Foaming.
[^2]: Copeland Scroll & Daikin/Gree VRF Application Guides (Crankcase Heater Sizing & Preheat Timers).
[^3]: GB 50274 / Commercial Screw Chiller Oil Preheating Commissioning Standards.
