---
title: Safe Capacitor Discharge
summary: Opening a switch doesn’t drain stored energy—understand RC decay, dielectric rebound, and verified DC proving down to < 5 V.
---
## In plain English

Opening an isolator shuts off the mains tap, while bulk DC capacitors and motor run caps sit right behind it like pressurized accumulators. Black displays and timed waits never guarantee zero voltage!

> [!DANGER]
> Read-only offline calculation only—NEVER open live panels, touch capacitor spades, or short terminals with screwdrivers, lightbulbs, or jumper wires! If bleed paths or OEM rules are unclear, hold isolation and escalate.

## How it works

Capacitors store charge `E = C·U² / 2` (Joules)—doubling voltage **quadruples stored energy**! Motor run caps, electrolytic start caps, PFC banks, and VSD DC buses discharge at completely different rates[^1][^2][^3].

Only when mains are isolated and an intact fixed bleed resistor `R` sits across `C` does voltage decay exponentially: `U(t) = U₀ · exp(−t / RC)`, where time constant `τ = R × C` (seconds). Each `τ` leaves ~36.8% remaining. Open bleed resistors, foreign supplies, or series banks break this decay curve completely!

## Key figures

Example internal bleed resistor across a 1000 µF (`0.001 F`) bus charged to `540 V` (`145.8 J`) with `R = 5,000 Ω` (`τ = 5 s`): illustrative math only, NEVER a wait timer!

| Elapsed Time | Model Voltage | Field Takeaway |
| --- | --- | --- |
| `0` | `540 V` | Initial resistor dissipation `58.3 W`—never guess pulse capacity from steady wattage |
| `4τ` | `9.89 V` | Sharply lower, NOT yet zero |
| `5τ` | `3.64 V` | Still measurable—always prove with a DC voltmeter |

## Testing on site

1. Identify every capacitor bank, shared DC bus, and possible back-feed on schematics alongside [[safe.loto|LOTO isolation]].
2. Wait OEM bleed interval, then have an authorised person PROVE a DC-rated tester on a known source, measure across `+` to `−` AND both legs to earth, and re-prove the meter. Checking incoming AC NEVER verifies a discharged DC bus!
3. If voltage remains high or bounces back (dielectric absorption!), use an OEM-rated insulated bleed resistor tool (e.g. 1–10 kΩ / 50 W) wearing rated PPE, then re-verify `< 5 V DC` before touching conductors.

## Common faults

Dead keypad LEDs often mean a failed SMPS low-voltage rail while lethal 325/565 V DC sits silently on the bus! Voltage climbing back slightly after bleeding comes from **dielectric absorption** (soakage) or sneaky foreign feeds—re-verify before picking up tools, and always bleed windings cleanly after [[meter.megger|Megger IR testing]] too.

## Memory hooks

- *Isolate, bleed via rated resistor, prove DC bus `< 5 V` line-to-line AND line-to-earth, and watch for dielectric rebound!*

[^1]: GB/T 3667.1 / IEC 60252 AC Motor Capacitors discharge safety requirements.
[^2]: IEC 60335-2-40 / GB 4706.32 Heat Pump & Air Conditioner residual voltage limits.
[^3]: GB 50227 / GB 26860 Capacitor Isolation, Discharge & Earthing Procedures.
