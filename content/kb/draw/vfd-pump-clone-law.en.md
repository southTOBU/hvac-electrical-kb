---
title: One Diagram Masters the Plantroom — 1-in-4 VSD Pump Panel Clone Law
summary: Master one pump’s 4-relay template (Start DI1, Auto Speed DI4, Run Feedback RO2, Fault Interlock RO3) plus dual-supply isolation to troubleshoot any multi-pump VSD panel.
---
## In plain English

Walk up to a 2.2 m commercial pump panel packed with four ABB VSDs, 16 relays, and bundles of red wire and it looks terrifying—until you spot the secret: **every 2-pump, 3-pump, or 4-pump VSD panel simply copy-pastes ONE 4-relay pump cell four times**! Learn that one template plus 6 drive terminals, and you own the whole plantroom!

> [!DANGER]
> **FOREIGN CONTROL SUPPLY WARNING on ABB VSDs:** Even after throwing the main drive MCCB `QF1` until the keypad goes dark, relay terminals **`R2C/R2A` (Run)** and **`R3C/R3A` (Fault)** still carry **LIVE `230 V AC`** fed from control breaker `QF5`! Always lock out BOTH `QF1–QF4` AND `QF5`, wait & verify DC bus discharged, and Prove–Test–Prove before touching relay wires[^1]!

## How it works

### 1. Identical 3-Stage Power Path (Per 55 kW Pump)

Main bus (`L1/L2/L3/N/E`) → individual MCCB (`QF1–QF4`) → VSD line (`U1/V1/W1`) → VSD motor output (`U2/V2/W2`) → single CT (`TA`) feeding door ammeter → pump motor (`M1–M4`). **Rotation rule:** Swap two phase leads ONLY on the **VSD motor output**—swapping incoming supply leads before the rectifier never changes motor direction!

### 2. The 4-Relay Clone Template (Pump #1: `KA1 / KA2 / KA3 / KA13` × 4)

| Relay (`#1 / #4`) | Who Pulls Its Coil? | What Do Its Contacts Switch? | One-Line Purpose |
| --- | --- | --- | --- |
| **`KA1 / KA10` (Start)** | Hand `SB2` latch OR Auto BMS dry contact | Closes VSD **`+24 V → DI1`** (+ cabinet fan interlock) | **Actual Run Enable command** |
| **`KA13 / KA16` (Auto Select)** | Door **H-O-A** switch turned to **Auto** | Closes VSD **`+24 V → DI4`** (switches `EXT1 ↔ EXT2`) | **Speed ownership** (local preset vs BMS `0–10 V`) |
| **`KA2 / KA11` (Run Feedback)** | VSD **`R2C–R2A`** closes once Hz > 0 | Lights green Run lamp + BMS `Run DI` proof | **Confirmed running feedback** |
| **`KA3 / KA12` (Fault Interlock)** | VSD **`R3C–R3A` (25–27)** closes on trip | **(1) NC opens `KA1` coil latch;** (2) Red lamp + BMS Fault | **Blocks infinite restart loops + raises fault** |

### 3. Six Essential VSD Terminal Groups

- **Digital Enables (`+24 V → DI1` Run, `+24 V → DI4` Speed Select):** Passive dry relay contacts fed by VSD internal `+24 V`!
- **Speed Command (`AI1` / `AGND`):** `0–10 V DC` from BMS (`9.0 V ≈ 45 Hz`, `10.0 V = 50 Hz`).
- **Speed Feedback (`AO1` / `AGND`):** `0–10 V` or `4–20 mA` actual Hz back to BMS (tiny `0.1–0.4 Hz` idle readout is harmless zero offset).
- **Relay Outputs:** `RO2` (`R2C–R2A`) drives `KA2`; `RO3` (`25–27`) drives `KA3`[^1][^2].

## Key figures

| Test Point | Healthy Reading | Fault Clue | Source |
| --- | --- | --- | --- |
| Control Breaker `QF5` (`L2–N`) | `230 V AC (±10%)` | `0 V` blackens panel lamps & kills all pumps | IEC 61439[^2] |
| `AI1–AGND` (Auto @ 45 Hz) | **`~9.0 V DC`** (`0–10 V` = `0–50 Hz`) | `0 V` despite Run command = DDC / open screened wire | ABB ACS510 Manual[^1] |
| VSD `DI1` & `DI4` to `GND` | **`+24 V DC`** (`< 0.2 V` relay drop) | Relay LED ON yet `0 V` at `DI` = oxidized relay contact! | Same |
| Panel Exhaust Fans | Run when ANY pump runs | Blocked fan filters overheat drives `> 50 °C` in summer | Site PM spec |

## Testing on site

1. **Pump won’t start in HAND (30 s Split):**
   - Check Amber power lamp (`QF5`) → check **`KA3` Fault relay** (if lit, read the drive fault code—don’t blame pushbuttons!) → press `Start` checking **`KA1`**, then measure DC volts at **`DI1–GND`**: `+24 V` yet silent = VSD in `LOC` mode; `0 V` = oxidized `KA1` contact!
2. **Runs in AUTO yet stuck at 50 Hz or 0 Hz:**
   - Verify **`KA13`** pulled in and **`DI4–GND = +24 V`** (switches `EXT1 → EXT2`)!
   - Probe **`AI1–AGND`** on DC Volts: `0 V` = DDC / BMS wire fault; `9.0 V` ignored = VSD `EXT2` parameter / `KA13` contact fault!

> [!INTERVIEW]
> **Say it on site (20 s):**
> "Multi-pump VSD panels look huge, yet each pump copies the exact same 4-relay cell: one relay pulls `DI1` to run, one pulls `DI4` in Auto to take `0–10 V` speed from BMS, one takes `RO2` back for Run proof, and `RO3` takes Fault back to drop the latch and alarm BMS. Checking those four relays and `AI1/DI4` splits panel, drive, and BMS faults in 30 seconds."

## Common faults

- **Left in HAND:** Operator hits Hand during peak then forgets to return H-O-A to Auto—BMS starts/speed calls get ignored.
- **Double-earthed 0–10 V screen:** Ground loop bounces Hz erratically `35–48 Hz`.
- **Blocked cabinet door filter:** Four 55 kW drives trip over-temp together on hot afternoons.

## Memory hooks

- *Four relays cloned per pump: `KA1→DI1` Run, `KA13→DI4` Auto Speed, `RO2→KA2` Proof, `RO3→KA3` Fault—and lock BOTH `QF1` and `QF5` for foreign `230 V` on `RO`!*

> [!NZ]
> In New Zealand switchboards, drives are called **VSDs**, door knobs read **H–O–A (Hand–Off–Auto)**, BMS loops predominantly run `24 V AC` + `4–20 mA / 0–10 V`, and panels carrying foreign `RO` feeds MUST display yellow **`WARNING: ISOLATE MULTIPLE SUPPLIES`** labels[^1][^2].

[^1]: ABB ACS510 / ACH510 HVAC Drive User Manual (X1 Terminal Strip & Safety Warnings).
[^2]: GB/T 3797 / IEC 61439 Electrical Control Assemblies & Interlock Wiring.
