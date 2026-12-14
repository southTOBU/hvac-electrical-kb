---
title: Modular Air-Cooled Heat Pumps — BPHE 10-Second Freeze Protection & Staggered Defrost
summary: Protect narrow 2–3 mm brazed plate heat exchangers (60–80 mesh strainers, zero bypassed flow switches, refractometer glycol checks), set RS-485 master/slave DIPs, and stagger winter defrost!
---
## In plain English

Rooftop modular air-cooled heat pumps look rugged, yet house narrow **2–3 mm brazed plate heat exchangers (BPHEs)**: bridging a flow switch or running simultaneous defrost freezes stagnant channels solid in **under 10 seconds**, cracking stainless plates open so chilled water floods every scroll compressor dead[^1]!

> [!DANGER]
> **NEVER jumper flow switches or remove freeze probes on BPHE heat pumps!** With `2–3 mm` channel gaps evaporating at `-10 °C`, stalled water freezes into solid iron-ice inside **10 seconds**—splitting stainless plates and dumping water straight down compressor suction lines!

## How it works

### BPHE Filtration & Three-Tier Static Freeze Protection[^1][^2]

1. **Mandatory `60–80 Mesh` Fine Stainless Y-Strainer:** Coarse `16–20 mesh` pump strainers let rust flakes plug 2–3 BPHE channels quietly while main flow keeps the flow switch satisfied—causing localized plate freeze splits!
2. **Three-Tier Winter Standby Protection:** `≤ 4 °C` auto-cycles pumps; `≤ 2 °C` fires heaters/heating backup (`never isolate night pump power in freezing zones!`).

### Master–Slave `RS-485` Addressing ([[sens.rs485]])[^2]

- **Address `0` (Master):** Hosts `T_main_out / T_main_in` header probes, main flow proof, and remote BMS enable.
- **Addresses `1–15` (Slaves):** Unique DIPs + **`120 Ω` EOL** at first & last units only! Duplicate `0`s crash the whole bank!

### Winter Defrost Entry, Exit & Mandatory Staggering[^1][^2]

During defrost, the [[ctrl.reversing-valve|4-way valve]] flips to Cooling—**pulling heat OUT of building water** to melt rooftop ice!
- **Enter:** `Heating run ≥ 40–45 min` **AND** `Outdoor coil ≤ -2 to -5 °C` (`or ΔT_coil-amb > 8–10 K`).
- **Exit (whichever hits first):** `Coil ≥ +10 to +15 °C` **OR** `Max safety timer 8–10 min`.
- **Stagger Lockout:** Allow ONLY **1–2 modules defrosting at once** (`never all 8!`) so LWT doesn’t plunge below `3 °C` and split BPHEs!

## Key figures

| Control Spec | Benchmark | Risk if Ignored | Source |
| --- | --- | --- | --- |
| BPHE Strainer | **`60–80 mesh` stainless** | Dead plugged channels split in 10 s | Alfa Laval / Danfoss[^1] |
| LWT Freeze Cutout | **`≤ 3.0–4.0 °C`** (pure water) | Lowering to `0 °C` splits plates | GB/T 18430.1[^3] |
| Glycol Target | e.g. `25%` (`-12 °C`) / `35%` (`-20 °C`) | Guessing buckets freezes cold snaps (cap `< 45%`) | ASHRAE[^4] |
| RS-485 Bank | Master `0` + Slaves `1–15`; `120 Ω` ends | Duplicate DIPs drop modules offline | OEM Guides[^2] |
| Defrost Exit | **`+10–15 °C` OR `8–10 min`** max | Short-terminated defrost turns coils into ice blocks | Heat pump specs[^2] |

## Testing on site

1. **Glycol Refractometer Check:** Drop sample fluid on prism—freeze point MUST sit **≥ 5 K below local winter extremes** (`stay < 45%` concentration so viscosity doesn’t choke 20% flow!).
2. **BPHE Cross-Leak Check:** Valved-off static drain spitting fizzy oil-gas bubbles OR idle refrigerant gauge pinned steadily at `2–4 bar` water pressure condemns split plates!
3. **Flow Switch Ohms:** Off = `OL`; flowing = `< 1 Ω` cleanly (check jammed paddles!).

## Common faults

- **Trips `Flow` or `LWT Freeze` strictly during defrost:** Closed zone 2-way valves + missing ΔP bypass starved water OR all modules entered defrost together!
- **Outdoor fins turn into 5 cm solid ice block with NO defrost:** Water-logged coil NTC reading `+6 °C` at `-8 °C` coil temp ([[sens.ntc]]) or loose bulb sitting in warm compressor bay!
- **Slaves stay idle while Master runs:** Swapped `A/B`, header probe wired to wrong module, or duplicate Address `0`!

> [!INTERVIEW]
> **Say it on site (20 s):**
> "BPHE heat pumps have 2–3 mm water passages that freeze-split within 10 seconds if water stalls—so we fit 60–80 mesh strainers ahead of every module, never jumper flow switches, verify glycol freeze point by refractometer in cold regions, and stagger winter defrosts across only 1–2 modules at a time so leaving water never crashes below 3–4 °C."

## Memory hooks

- *2–3 mm BPHE plates freeze in 10 seconds—60–80 mesh filters, refractometer glycol checks, and staggered defrosts save the plant!*

> [!NZ]
> South Island winter jobs (`-5 to -10 °C`) require documented **refractometer freeze logs** and often mandate non-toxic **Propylene Glycol** over Ethylene Glycol wherever domestic hot water interfaces sit nearby[^1][^4]!

[^1]: Alfa Laval / Danfoss Brazed Plate Heat Exchanger (BPHE) Filtration & Freeze Protection Guides.
[^2]: Commercial Modular Air-Cooled Heat Pump RS-485 Staging & Defrost Manuals.
[^3]: GB/T 18430.1 Water Chilling & Heat Pump Package Standards.
[^4]: ASHRAE Handbook (Secondary Coolants: Ethylene & Propylene Glycol).
