---
title: Refrigerant Recovery (80% Cylinder Limit) & Weighed Liquid Charging
summary: Use Push–Pull liquid recovery on large chillers, obey the 80% cylinder hydrostatic limit + 4.8 MPa test rating, liquid-charge glide blends by scale, and check SH/SC/amps to finish!
---
## In plain English

Recovering `80 kg` from a big chiller via vapour alone takes all day—use **Push–Pull liquid recovery**, strictly obey the **80% cylinder fill ceiling** so sun-warmed cans don’t rupture, verify **4.8 MPa cylinder stamps** for R410A, and weigh **liquid glide blends** cleanly on accurate electronic scales!

> [!DANGER]
> **NEVER fill recovery cylinders past 80% liquid volume!** Liquid refrigerants expand massively with heat—filling a cylinder to 95% at `25 °C` leaves ZERO vapour cushion inside a `45–50 °C` hot van, causing explosive **Hydrostatic Rupture**! Never recover into disposable non-refillable jugs or cylinders lacking working 80% OFP cutoffs!

## How it works

### Push–Pull Liquid Recovery (`100–300 kg/h` vs `10–15 kg/h` Vapour)[^1]

1. Zero an evacuated dual-port recovery cylinder on an electronic scale.
2. Chiller liquid king valve → **Cylinder Liquid Port (`Red`)**.
3. **Cylinder Vapour Port (`Blue`)** → Recovery machine IN; Recovery OUT → **Chiller top HP vapour port**!
4. Recovery compressor pulls gas off the bottle top and pushes it into the chiller, shoving dense liquid refrigerant rapidly straight into the cylinder (`100–300 kg/h`)! Once liquid sight glass runs dry, switch back to standard vapour pull down to target final vacuum (`-0.03 to -0.05 MPa`) and shut valves cleanly!

### Calculating Maximum Safe Net Cylinder Weight (`80% Limit`)[^2]

Never trust OFP floats blindly—always check scale math:

$$W_{\max}\ (\text{kg}) = V_{\text{WC}}\ (\text{L}) \times 0.80 \times \rho_{25℃}\ (\text{kg/L})$$

Example: A `12.0 L` bottle (`Tare Weight TW = 7.5 kg`) holding **R410A** (`25 °C` liquid `~1.06 kg/L`): `12 × 0.80 × 1.06 = 10.18 kg max net` (`17.68 kg` total gross max!).

### Liquid Charging Blends to Stop Fractionation[^3]

Zeotropic/near-azeotropic blends (`R407C`, `R448A`, `R410A`) boil lighter fractions out of vapour space first—charging upright vapour ruins blend ratios!
1. Under deep vacuum, invert cylinder (`liquid port`) on a `1–5 g` scale and pre-weigh **`70–90%`** into the **high-side liquid receiver/line** (NEVER slam raw liquid directly into suction cylinders!).
2. Start compressor under full air/water load and throttle remaining `10–30%` gently via a **liquid-charging flash-throttle adapter** into suction watching SH & amps continuously!

## Key figures

| Parameter | Compliance Standard | Hazard / Reason | Source |
| --- | --- | --- | --- |
| Max Fill Limit | **`≤ 80%` volume** (Scale + OFP) | Prevents summer hydrostatic cylinder rupture | AS/NZS 5149[^4]; DOT[^2] |
| Hydrostatic Retest | **Every 5 years** stamped on collar | Condemns corroded expired bottles | Pressure vessel code[^2] |
| Blend Charging Phase | **LIQUID phase ONLY** | Prevents zeotropic fractionation | Chemours / ASHRAE[^3] |
| Scale Resolution | Small `≤ 5 g`; Chiller `≤ 20–50 g` | 5% charge error faults VRF | OEM manuals[^3] |
| Final Trim Proof | **SH + SC + Clamp `RLA`** ([[ref.sh-sc-matrix]]) | Never charge off bare-hand feel alone! | Field commissioning[^1] |

## Testing on site

1. **Four-Stamp Cylinder Collar Inspection:** Verify `TW` (Tare), `WC` (Water Litres), `TP` (**`≥ 4.8 MPa / 48 bar` for R410A**—never put R410A into old `2.4 MPa` R22 recovery cans!), and **5-year test stamp**!
2. **Live Trim Guard:** Keep clamp meter on phase Amps and thermometer on Suction SH—if `SH < 3–4 K`, sump frosts, or amps spike, shut liquid feed immediately!

## Common faults

- **Putting R410A into old R22 recovery cans:** At `35 °C` R410A sits at `2.14 MPa` right near old burst discs!
- **Winter low-head pressure charging:** Charging by suction pressure on a `10 °C` morning leaves the unit wildly overcharged for July/February peaks!
- **Mixing gases in one recovery bottle:** Contaminates the whole tank into hazardous waste requiring high-cost destruction!

> [!INTERVIEW]
> **Say it on site (20 s):**
> "On big chillers I run Push–Pull liquid recovery first, check cylinder collar stamps (`TW, WC, 5-year test, and ≥ 4.8 MPa TP for R410A`), and keep fill strictly under 80% on the scale plus OFP float against hydrostatic rupture. For blends like R410A or R448A I always weigh liquid in on calibrated scales—high side statically first, then atomized safely on suction watching SH, SC, and RLA amps."

## Memory hooks

- *Push–Pull liquid fast; keep bottles ≤ 80% + 5-year stamp + 4.8 MPa for R410A; weigh blends liquid ONLY!*

> [!NZ]
> Under NZ’s **Ozone Layer Protection Act**, **HSWA**, and **AS/NZS 5149.4**, venting refrigerant carries massive fines, handling high-pressure cylinders requires valid **Approved Filler** status, and every kilogram recovered or charged logs directly to **Recovery NZ** & client HFC compliance registers[^4].

[^1]: ASHRAE Guideline / EPA Section 608 Push–Pull Liquid Recovery & Charging.
[^2]: GB/T 14193 / DOT Cylinder 80% Fill & 5-Year Hydrostatic Inspection Standards.
[^3]: Chemours / Honeywell Blend Liquid Charging & Anti-Fractionation Guides.
[^4]: AS/NZS 5149.4 & NZ EPA / WorkSafe Approved Filler Refrigerant Compliance.
