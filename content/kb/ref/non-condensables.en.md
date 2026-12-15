---
title: Non-condensable gases and static pressure checks
summary: Review phase, temperature location and measurement uncertainty before interpreting elevated standing pressure. A 3 K example shows why the distinction matters.
---
## In plain English

Compare pressure-derived saturation temperature with **refrigerant in the same volume at equilibrium**. Room temperature alone cannot confirm air in a circuit.[^1]

> [!WARNING]
> Review existing records only. Follow the site emergency plan for a pressure alarm or suspected release. Keep protective functions in service. Never vent refrigerant or release gas to test a theory. Refer handling decisions to qualified personnel following the equipment and site procedures.

## How extra gas affects the reading

Liquid and vapour of a pure refrigerant at equilibrium have a defined saturation pressure for each temperature. Air or nitrogen present under ordinary condensing conditions can add partial pressure. In an ideal gas mixture, absolute pressure is the sum of component partial pressures. Assigning all that pressure to refrigerant can overstate the saturation temperature read from a chart. Subtracting liquid line temperature then overstates subcooling.[^2]

High condensing pressure during operation can also result from warmer entering water, low flow or fouling. Review [[chiller.approach-temp|approach temperature]] alongside [[ref.sh-sc-matrix|superheat and subcooling]].

## One record, two interpretations

Consider a sealed, two-phase sample of pure R134a with atmospheric pressure of 1.01325 bar. These figures are calculated fluid properties. The exercise makes no claim about the installed chiller’s refrigerant.[^1]

| Equilibrium temperature | Saturation gauge pressure |
| --- | --- |
| 20 °C | 4.704 barG |
| 23 °C | 5.253 barG |

Room air is at 20 °C. A sample gauge pressure of 5.253 barG implies 23 °C on the saturation chart, a difference of 3 K.

- **If the sample is still at 23 °C**, its pressure matches pure refrigerant. Using room temperature alone would mislead you.
- **If the sample has settled at 20 °C**, pressure is about 0.549 bar above expectation. Check pressure reference, gauge elevation, instrument uncertainty and refrigerant composition. A confirmed discrepancy makes non-condensables one possible cause. A single reading cannot identify the gas or its quantity.

## Before handover

1. Establish fluid identity, coexisting liquid and vapour, pressure communication and stable temperatures and pressures. This example does not apply directly to vapour alone, subcooled liquid or supercritical conditions.
2. Record gauge or absolute pressure, time, actual refrigerant temperature location and uncertainty. Shell, air and water temperatures may lag. Zeotropic blends also require composition, dew and bubble point information.
3. If temperature or pressure evidence is missing, record “equilibrium unverified”. For equipment with a purge unit, include purge trends at comparable operating conditions for qualified review.

## Common traps

A condenser outlet sensor may be reading subcooled liquid. This liquid is colder than the saturation temperature of the two-phase region. A positive temperature difference can appear even in a clean circuit. Similar building control tags can also lead to someone copying pressure from an adjacent chiller. Match equipment ID, sensor location and timestamp before interpreting the difference.

## Recall

Same unit, same time. Verify phase, temperature and pressure before assigning a cause.

## References

[^1]: CoolProp High-Level Interface, Vapor, Liquid, and Saturation States. Calculate absolute pressure for saturated liquid R134a at the stated temperature in kelvin, then subtract the atmospheric pressure assumed here. https://coolprop.org/coolprop/HighLevelAPI.html
[^2]: Dalton’s law describes ideal gas mixtures. Real refrigerant mixtures can depart from the ideal model. The calculated discrepancy of 0.549 bar cannot be treated as a direct measurement of air partial pressure.
