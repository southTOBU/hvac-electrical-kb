---
title: EC & Brushless DC Motors (Commercial 0–10 V vs 5-Wire Inverter Fans)
summary: Permanent-magnet rotors + built-in electronic commutation cut part-load fan energy 30–60%—split commercial 230/400 V + 0–10 V EC fans from 5-wire 325 V DC split fans!
---
## In plain English

**EC (Electronically Commutated) motors** replace slip-loss induction rotors with permanent magnets and tuck a miniature VSD right inside the rear end-bell—cutting mid/low-speed fan energy by 30–60%! Just never apply `230 V` across a 5-wire DC inverter fan plug or try ohm-testing driver boards like old PSC fans—one slip fries the PCB instantly!

## How it works

Traditional multi-tap AC PSC fans burn huge rotor-slip heat below full speed. EC / BLDC motors use rare-earth/ferrite **permanent-magnet rotors** (zero rotor copper loss!) driven by 6 onboard MOSFET/IGBT switches timed to Hall sensors or back-EMF sensing[^1].

### Know the Two Totally Different HVAC Brushless Families!

1. **Commercial Integrated EC Fan (`230/400 V AC` Mains + `SELV 0–10 V / Modbus`):** ebm-papst / Ziehl-Abegg FCU & AHU fan-walls:
   - Accepts `230 V` 1-ph or `400 V` 3-ph mains (`L/N/E`) straight into an internal rectifier/SMPS (sits idle in standby until speed called!).
   - Separate low-voltage control pigtail: **`+10 V` ref out**, **`0–10 V / PWM` speed in** (`0 V` stop → `2–10 V` linear ramp), **`GND`**, **`FG/Tach`** pulse out, plus optional `RS-485 Modbus`!
2. **Inverter Split / VRF 5-Wire HV DC Fan (`325 V DC` on Red Wire!):** Rectifier & 325 V DC caps sit on the outdoor/indoor main PCB while driver chips sit inside the motor shell[^2]:
   - **Red (`Vm/Vs`):** **`+310 to 380 V DC`** bus power (`565 V DC` systems step down or use 3-wire sensorless PMSM!).
   - **Black (`GND`):** Hot-ground DC negative (**mains-referenced!**).
   - **White (`Vcc`):** **`+15 V DC`** driver rail.
   - **Yellow (`Vsp`):** **`0–6.5 V DC`** variable speed demand.
   - **Blue (`FG`):** Open-collector Hall RPM pulse feedback (~`2.5 V / 7.5 V` pulsing average while spinning). *(Always match PCB silkscreen pins—wire colours vary by OEM!)*

*(Note: Large commercial VRF 3-wire PMSM outdoor fans have NO internal PCB—only bare U/V/W leads wired to a VSD PCB, so phase ohms test symmetrically just like inverter compressors!)*

## Key figures

| Motor Family | Power Input | Speed Control | Why Plain Ohms Fail | Source |
| --- | --- | --- | --- | --- |
| Commercial Integrated EC | `230 V 1Ph` or `400 V 3Ph AC` | `0–10 V` / `PWM` / `Modbus` | Input hits internal rectifier & EMI caps | EC guides[^1] |
| Split/VRF 5-Wire BLDC | **`325 V DC` + `15 V DC`** | `Vsp 0–6.5 V DC`; `FG` pulses | **Applying 230 V AC directly explodes internal IC!** | Inverter manuals[^2] |
| 3-Wire Sensorless PMSM | 3-phase PWM from fan VSD PCB | Drive FOC control | Only type with raw testable U/V/W copper ohms | Same |

## Testing on site

> [!DANGER]
> **NEVER hot-plug 5-wire DC fan connectors!** Unplugging while 325 V DC caps hold charge arcs straight across `+15 V Vcc` and kills the PCB & motor! Isolate, wait, and PROVE DC bus `< 5 V DC` first ([[safe.capacitor-discharge]])—and NEVER poke 230 V mains onto 5-wire fan pins!

### Commercial Integrated EC Fan (`AC + 0–10 V`) 2-Minute Check

1. Prove rated `230/400 V AC` at power terminals.
2. Isolate BMS `0–10 V` wire and jump the fan’s OWN **`+10 V` reference wire onto its `0–10 V` input**:
   - Ramps to full speed cleanly → **EC motor healthy** (check DDC `0–10 V` or broken cable!).
   - Power good + `+10 V` jumped yet stationary → **internal EC drive dead**, replace fan!

### 5-Wire Split DC Fan (`Vm / GND / Vcc / Vsp / FG`) Check

1. **Spin-drag check (isolated):** If spinning the blade feels stiffly notched in heavy magnetic cogging steps—and **STILL cogs heavily after unplugging the 5-pin plug**—internal IPM power legs shorted out! **Check PCB `Vm` & `Vcc` sockets before plugging in a replacement fan!**
2. **Off-line `GND` check:** With bus `< 5 V DC`, diode/ohm-check `Vm` & `Vcc` to `GND` on motor plug (`~0 Ω` dead short often pops the PCB `+15 V` fusible resistor simultaneously!).
3. **Live 4-rail volts:** Black probe on `GND`: Red `Vm ~325 V`, White `Vcc ~15 V` (`0 V` = popped PCB 15 V fuse resistor!), Yellow `Vsp 2–5 V` on call → if all 3 exist and pins are clean yet no spin, swap fan!

## Common faults

| Symptom | Root Cause | Essential Double-Check |
| --- | --- | --- |
| Dead 5-wire BLDC fan + Stall code | Shorted motor IC popped PCB `+15 V` rail resistor too | **Check BOTH motor AND PCB `+15 V` rail** before fitting new parts! |
| Spins 6 s, stops, retries 3× then faults | Broken Blue `FG` Hall feedback or oxidized pin | Spin gently in standby checking `FG` toggles cleanly between `0 V` & `5/15 V` |
| Commercial EC FCU blasts 100% speed even OFF | Floating `0–10 V` failsafe / inverted `10→0 V` logic | Verify EC controller mode, DIPs, and shared `GND` reference |

## Memory hooks

- *Integrated EC: test by jumping onboard `+10 V` onto `0–10 V` input.*
- *5-wire DC fan: bleed 325 V DC bus BEFORE unplugging; notched magnetic cogging unplugged = shorted internal IPM—check PCB `+15 V` rail too!*

[^1]: GB/T 21418 Permanent Magnet Brushless Motor Systems & Commercial EC Fan Engineering Guides (ebm-papst / Ziehl-Abegg).
[^2]: Residential & VRF Inverter AC 5-Wire Brushless DC Fan Motor Service Standards.
