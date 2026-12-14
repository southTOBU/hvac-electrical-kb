---
title: Megger Insulation Resistance (IR) Testing
summary: Define test voltage, duration, and isolation boundaries—an IR number without disconnection scope never certifies plant safe.
---
## In plain English

Testing insulation resistance (IR) is like pressure-testing pipework: one number means nothing unless you state **test pressure**, **which sections are valved off**, and **how long you held it**.

## How it works

An insulation tester (Megger) injects its own regulated DC test voltage (commonly 250 / 500 / 1000 V DC) and reads leakage current: under ideal steady conditions `R = U / I` (e.g., 500 V producing 5 μA leakage = 100 MΩ). Capacitance and dielectric polarization cause readings to climb slowly over the first 15–60 seconds. Standard multimeters showing `OL` use only 1–3 V batteries and **never substitute** for a proper 500 V DC IR test[^1].

Terminals `L` (Line), `E` (Earth return), and `G` (Guard—shunting surface leakage on some units) follow the instrument manual, NOT supply wire colours. Never assume refrigerant copper pipes are a verified protective earth—clamp straight to clean earth reference and document boundaries.

## Key figures

| Parameter to Log | Training Benchmark | Easy Mistake |
| --- | --- | --- |
| Test voltage & hold time | 250 / 500 / 1000 V DC per equipment rating | Applying 500 V onto connected VSDs/PCBs/sensors blows electronics! |
| Temperature effect | 100 MΩ cold @ 20 °C vs 40 MΩ hot | Compare IR at matched temps/humidity—never guess degradation across seasons |
| Parallel paths | Cable 20 MΩ + Motor 20 MΩ = 10 MΩ combined | Parallel paths lower total MΩ without isolating whether motor or cable leaks |

Remember: AS/NZS 3000 statutory 1.0 MΩ floor for fixed installations[^3], single-motor trending thresholds, and OEM compressor minimum IR specs are separate criteria—never apply one rule blindly everywhere[^2]. **NEVER Megger a hermetic compressor while under deep vacuum** (low gas density arcs inside glass terminal pins!).

## Testing on site

> [!DANGER]
> Only authorised electrical workers may Megger plant under valid work permits after full LOTO, proving dead, and stored-energy discharge. Unplug EVERY VSD, soft starter, transducer, and control board first, and NEVER IR-test hermetic compressors under vacuum!

1. Map test boundaries first: unplug every VSD, PCB, surge arrestor, and parallel feeder. Confirm safe rated test voltage.
2. Apply test voltage per OEM/instrument procedure while keeping everyone clear of energized metalwork. Log voltage, time, temp, and component tested.
3. Discharge stored capacitance cleanly afterwards per [[safe.capacitor-discharge]] before reconnecting leads! Double-check labels, guards, and permits before energizing.

## Common faults

- **Near-zero MΩ:** Hold off LOTO; inspect leads, wet glass Fusite pins, forgotten parallel loads, or earth faults—never re-apply repeated HV shots onto damp insulation.
- **High IR to frame yet breaker trips:** Frame IR misses [[motor.insulation|turn-to-turn winding shorts]] or thermal breakdowns occurring only under heat/load.
- **Step change with a new tester:** Compare applied DC volts, test duration, range limit (`>200 MΩ` vs `>500 MΩ`), and calibration dates.

## Memory hooks

- *Isolate electronics, skip deep vacuum, prove matched voltage & time, and discharge windings before re-landing!*

[^1]: Qin Zenghuang, *Electrical Engineering (Vol. 1)* (7th ed.), Megger insulation testing principles.
[^2]: LV Electrical Licensing Theory Bank (A14, B66, C13, C14).
[^3]: AS/NZS 3000 Section 8 Verification & Testing / GB 50150-2016 Commissioning Standards.
