---
title: Pressure Transducers (0.5–4.5 V Ratiometric vs 4–20 mA Loops)
summary: Convert pressure into 0.5–4.5 V (5 V supply) or 4–20 mA (24 V loop) live-zero signals; NEVER ohm-test transducers—cross-verify live volts against a calibrated gauge & check 5 V supply!
---
## In plain English

While [[ctrl.pressure-switch|pressure switches]] only trip at limits, **pressure transducers** act as electronic pressure gauges—converting barG into **`0.5–4.5 V`** (VRF/chiller gas) or **`4–20 mA`** (hydronic/duct headers) so controllers compute live saturation temperatures and drive VSDs/EEVs cleanly!

## How it works

### 1. Three-Wire Ratiometric `0.5–4.5 V DC` (`5.0 V` Supply — VRF & Chillers)[^1][^3]

- **Red/Brown (`VCC`):** Regulated **`5.0 V DC`** (actual `UB` matters!).
- **Black/Blue (`GND`):** `0 V` return.
- **White/Yellow (`SIG`):** **`0.5 V` (`0 barG`) to `4.5 V` (`Pmax`)** (`4.0 V` live span!):

```text
Vout = 0.5 + 4.0 × (P / Pmax)     |     P = Pmax × (Vout − 0.5) / 4.0
```

Live-zero dead bands (`< 0.3 V` or `> 4.7 V`) instantly flag open wires or shorts rather than faking `0 barG` empty gas[^3]! Common ranges: LP `0–1.7/2.0 MPa`, R410A HP `0–4.2/4.5 MPa` (mind `G` gauge vs `A` absolute suffixes & true `UB` ratiometric ratio!).

### 2. Two-Wire `4–20 mA` Loop Transmitter (`24 V` — Water & Ducts)

Unaffected by hundreds of metres of wire drop; `4 mA` = zero, `< 3.6 mA` / `0 mA` catches wire breaks cleanly ([[sens.signals]])[^4].

## Key figures

| Style | 3-Wire Ratiometric (`0.5–4.5 V`) | 2-Wire Current Loop (`4–20 mA`) | Source |
| --- | --- | --- | --- |
| Typical Duty | VRF & chiller HP/LP refrigerant | Water ΔP, header bar, duct static | Field practice[^1][^3] |
| Supply & Span | `5.0 V DC` → **`0.5–4.5 V DC`** | `24 V DC` → **`4.0–20.0 mA`** | IEC 60381-1[^3][^4] |
| Open/Short Fault | `< 0.3 V` or `> 4.7 V` | `< 3.6 mA` (`0 mA`) or `> 21 mA` | Same |

## Testing on site

**NEVER probe electronic transducer pins on Ohms (`Ω`)!** Check **calibrated gauge + live DC volts** together:
1. Read true steady `P` on a calibrated manifold (`e.g. 1.58 MPa` static on a `0–4.5 MPa` sensor).
2. Back-probe live connector (avoid HV DC bus!): confirm `VCC–GND = 4.9–5.1 V DC` (if `0 V` and whole PCB dark, **unplug sensor**—if board lights right up, the sensor shorted +5 V!), then measure `SIG–GND`!
3. Check math: `0.5 + 4.0 × (1.58 / 4.5) = 1.90 V` (`0.50 V ± 0.05 V` open to atmosphere!)[^2]—large gaps prove diaphragm drift or mismatched controller span!

> [!WARNING]
> Before unscrewing refrigerant transducers, confirm an internal **Schrader core** depressor sits inside the fitting and back up both flats with twin spanners—unvalved cores blow high-pressure gas!

## Common faults

| Symptom | Cause | Check |
| --- | --- | --- |
| Outdoor PCB totally dead / U4 comms error | Transducer water-shorted `+5 V → GND` | Unplug 3-pin sensor—board snaps alive immediately! |
| Suction pulls vacuum without LP fault | Positive sensor zero-drift tricks board & shuts EEV | Compare screen vs calibrated gauge side-by-side |
| Gauge climbs while screen sits frozen | Pin didn’t depress Schrader OR oil sludge plugged port | Inspect depressor tip & capillary port |

## Memory hooks

- *`0.5 V` at `0 barG`, `4.5 V` at full scale—NEVER ohm-test chips; compare live Volts against a calibrated gauge, and unplug suspects first when `+5 V` dies!*

[^1]: Zhang & Yan, *Automatic Control of HVAC Systems*.
[^2]: GB/T 15478 Pressure Transducer Performance Testing Methods.
[^3]: Commercial VRF & Chiller Manufacturer Service Bulletins.
[^4]: IEC 60381-1 / GB/T 3369.1 Analogue DC Current Signals (`4–20 mA`).
