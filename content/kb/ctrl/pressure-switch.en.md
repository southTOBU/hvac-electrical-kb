---
title: High & Low Pressure Switches (HPS / LPS Safety Cutouts)
summary: Mechanical bellows switches wire NC in the safety chain (manual reset on commercial HP, auto reset on LP)—NEVER jumper cutouts or swap R410A vs R22 trip stamps!
---
## In plain English

Pressure switches are mechanical last-ditch bodyguards brazed straight onto refrigerant pipework: **HPS** prevents pipe bursts on high head, while **LPS** prevents dry undercharge burnouts and sub-atmospheric moisture pull-in. Their **NC contacts** sit hardwired in series—requiring zero software to cut the compressor!

## How it works

Why keep mechanical pressure switches alongside digital [[sens.pressure-transducer|pressure transducers]]? If a microcontroller freezes or a PCB relay welds shut, stainless bellows snap mechanical microswitches completely independent of electronics[^1][^2]!

### High-Pressure Switch (`HPS`) — NC, Commercial Manual Reset

Mounted on discharge copper: stays closed (`NC`) normally, snapping open at **Cut-Out** (`~4.15 MPa / 41.5 bar` R410A/R32; `~2.8–3.0 MPa` R22)[^1][^2]. Commercial RTUs, chillers, and cold stores fit **manual red-button resets** specifically to force a technician onto site to hunt down failed fans, dirty coils, or choked water before restarting!

> [!DANGER]
> **NEVER jumper a tripped High-Pressure Switch!** Positive-displacement scrolls, pistons, and screws pump blindly against closed valves until solder joints, sight glasses, or compressor housings burst cleanly open! (See [[safe.hazardous-areas]] for flammable refrigerants.)

### Low-Pressure Switch (`LPS`) — NC, Auto Reset

Mounted on suction copper: stays closed (`NC`) when refrigerant static pressure sits above cut-in, opening at **Cut-Out** to save motor windings (no suction cooling gas!) and stop air/water sucking into leaks below `0 barG`[^1][^2]. Auto-reset causes rapid **short-cycling** when gas leaks low (`equalizes off → pulls down in 10 s → trips → repeats`, [[ts.short-cycling]]).

Always match exact refrigerant rating (`R410A/R32 ~4.15 MPa` vs `R22 ~2.8 MPa`)—never swap stamps across gas types[^2]!

## Key figures

| Switch | Normal State | Opens When | Typical Reset | Typical Cut-Out Stamp | Source |
| --- | --- | --- | --- | --- | --- |
| **HPS** | Closed (`NC ~0 Ω`) | Discharge `>` ceiling | **Manual** commercial / Auto small | R410A `~4.1–4.2 MPa`; R22 `~2.8–3.0 MPa` | ISO 5149[^1]; Danfoss[^2] |
| **LPS** | Closed (`NC ~0 Ω`) | Suction `<` floor | Mostly **Auto** | Per refrigerant (`~0.05–0.20 MPa`) | Same[^2] |

## Testing on site

Always carry BOTH a multimeter AND calibrated manifold gauges:
1. **Static Check Off-Line:** Under [[safe.loto]], pull switch leads & read ohms while reading static manifold pressure (`~1.4 MPa` R410A at 22 °C → healthy LPS MUST be `< 0.5 Ω`; if static is `0 MPa` and LPS is `OL`, unit is flat, switch innocent!). Press manual HPS button cleanly ONLY after verifying head cause!
2. **Live Half-Split Chain:** Read volts to Common before & after switch (`24 V IN / 0 V OUT` = open switch).

## Common faults

| Symptom | Possible Cause | Check |
| --- | --- | --- |
| Trips manual HPS after 4 min in hot weather | Choked fins, weak/dead condenser fan, lost CW flow, overcharge | Put gauges on + check Air/Water BEFORE touching gas or pushing reset! |
| Cold-morning startup LP fault, fine midday | Cold outdoor static pressure dipped below LP cut-in | Verify true charge weight & low-ambient startup bypass delay |
| Intermittent HP trip with normal gauges | Loose spade lug or fatigued diaphragm drift | Check spade grip; swap matching stamped switch |

## Memory hooks

- *Both HPS and LPS wire NC in the safety chain; manual HP forces root-cause discovery—ALWAYS pair DMM ohms with pressure gauges and NEVER bridge HP!*

[^1]: ISO 5149 / GB/T 9237 Refrigerating Systems & Heat Pumps Safety Limiting Devices.
[^2]: Danfoss KP / ACB & Sensata Pressure Switch Engineering Catalogues.
