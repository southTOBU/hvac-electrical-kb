---
title: Capacitor discharge and stored energy
summary: Use an offline RC model to explain stored energy, voltage decay, verification and rebound.
---

## In plain English

Opening a switch stops one supply. A charged capacitor can still deliver energy. A dark display tells you nothing about the charge remaining in a drive.

> [!DANGER]
> This is a paper exercise. Do not open cabinets, touch terminals, short capacitors or make discharge tools. Keep the isolation in place and escalate if the equipment procedure, energy boundary or discharge path is unclear.

## How it works

Stored energy E = CU²/2 in joules. Doubling voltage quadruples energy. A common DC bus, motor capacitor and compensation bank can have very different charging paths.[^1]

For an isolated capacitor with a continuous resistive discharge path, U(t) = U₀ × exp(−t/RC). Each time constant τ = RC leaves about 36.8% of the preceding voltage. An open path or backfeed invalidates this model.

## Key figures

Imagine an internal circuit with 1000 μF (0.001 F), 540 V and a fixed 5000 Ω path. It stores 145.8 J. The time constant is 5 seconds. These calculations give no authority to approach the plant.

| Model time | Voltage | What it tells you |
| --- | --- | --- |
| Start | 540 V | Initial dissipation is 58.3 W. Continuous power gives no proof of pulse rating. |
| 4τ | 9.89 V | A large fall still leaves voltage. |
| 5τ | 3.64 V | Neither a universal threshold nor a safe waiting time follows from this value. |

## Testing on site

Mark all stored energy, shared buses and alternate supplies on the drawing. Review [[safe.loto|the isolation record]]. Qualified, authorised people follow the equipment procedure for waiting, appropriate instruments, prescribed test points, proving and re-proving, and any discharge using approved equipment. An AC input check alone cannot clear a DC bus. Record location, time, result and who verified it.

## Common traps

A rising voltage could reflect dielectric absorption, a parallel bank or backfeed. If readings disagree, maintain isolation and escalate. [[meter.megger|Insulation tests]] can charge windings and cables again. Ask what evidence excludes recharge before handover.

## References

[^1]: WorkSafe NZ, Keeping workers safe with machine lockouts. https://www.worksafe.govt.nz/topic-and-industry/machinery/keeping-workers-safe-with-machine-lockouts/
