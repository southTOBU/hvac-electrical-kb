---
title: Compressor Start Devices — PTC Pills, Current Relays & 1-2-5 Potential Relays
summary: Cool PTCs off 5 min before retry, mount gravity current relays strictly TOP-UP, and wire 1-2-5 potential relays (5-C, 2-S, 1-Start Cap) clamping < 1 s drop-out cleanly!
---
## In plain English

Hermetic compressors run soaked in refrigerant and oil—so sparking mechanical centrifugal switches are out! Outside the shell sit three start-assist switches kicking the start path in for half a second then dropping out: **PTC Ceramic Pills**, **Gravity Current Relays**, and heavy-duty **`1–2–5` Potential Relays**!

## How it works

### 1. PTC Start Device (Positive Temp Coefficient Pill) — Light Fridges/Freezers

Cold ohms sit at **`15–47 Ω`**; within `0.2–0.5 s` of start current, ceramic heating past `~110–130 °C` jumps resistance thousands of ohms into near open-circuit[^1]! **Trap:** Unplugging and re-plugging immediately catches the PTC red-hot at multi-kΩ—compressor groans and trips overload until cooled **`3–5 minutes`** (also equalizing capillary pressures!).

### 2. Current-Type (Gravity) Start Relay — Small CSIR Commercial Cases

Heavy coarse copper coil wired in **series with Run (`R`)** + NO contacts to **`S`**[^2]. At `0 RPM`, 6× locked-rotor current pulls the plunger UP closing `S`; once spinning, falling `R` amps let **gravity** drop the plunger open! **MUST mount upright (`TOP ↑` arrow)**—mounting sideways/upside-down holds contacts closed and blows start caps!

### 3. Potential (Voltage) Relay (`1–2–5`) — Heavy Single-Phase `2–5 HP` CSCR

Uses a high-resistance **`3–12 kΩ` voltage coil across `2–5`** and **NC contacts across `1–2`**[^2]:

```text
Standard 1-2-5 CSCR Wiring:
• Pin 5 ──► Compressor C (Common)
• Pin 2 ──► Compressor S (Start, plus Run Cap HERM)
• Pin 1 ──► Black Electrolytic Start Cap (other end joins Run Cap C / Line R)
```

At startup, low `C–S` volts leave `1–2` closed so `Cr + Cs` crank hard; at 75–80% RPM, `C–S` back-EMF rises past `~240–380 V AC`, pulling the `2–5` coil in and snapping **`1–2` cleanly open** within `0.3–0.8 s`!

## Key figures

| Starter Type | Cold Terminal Check | Compressor Duty | Mounting Rule | Common Failure | Source |
| --- | --- | --- | --- | --- | --- |
| **PTC Pill** | `R–S` `15–47 Ω` cold | Small `1/10–1/3 HP` | Any orientation | Cracked pill rattles like sand! | IEC 60730[^1] |
| **Current Relay** | Coil `< 1 Ω`; Upright `OL` / Upside-down `0 Ω` | `1/4–1 HP` CSIR | **Strictly Upright (`TOP ↑`)** | Tilted or pitted contacts weld cap | OEM Guides[^2] |
| **Potential (`1–2–5`)** | **`1–2` NC `< 0.5 Ω`**; **`2–5` coil `3–12 kΩ`** | `1.5–5 HP` CSCR | Firm upright / vibration-free | `1–2` welds or `2–5` opens → bursts cap! | Copeland/Tecumseh[^2] |

## Testing on site

> [!DANGER]
> **Bleed black start capacitors safely BEFORE pulling `1–2–5` spades!** Potential relays open right around peak volts—trapping lethal DC charge inside `Cs` ([[safe.capacitor-discharge]])!

1. **PTC:** Cool completely → shake next to ear (sand rattle = shattered disc, bin it!) → ohm-check cold (`15–47 Ω` healthy; `OL`/kΩ cold = dead).
2. **Gravity Current Relay:** Hold upright (`M–S = OL`), flip `180°` upside down listening for crisp slider click (`< 0.5 Ω`).
3. **`1–2–5` Potential Relay (Two Checks + Live Clamp):**
   - Off-line: `1–2 < 0.5 Ω` (`> 2 Ω` pitted!); `2–5` reads steady `3–12 kΩ` (`OL` open coil = blows every new start cap in 10 s!).
   - Match exact OEM Pickup / Drop-out volts! Always clamp the start-cap wire on startup confirming amps drop to **`0.0 A` inside 1 second**!

## Common faults

| Symptom | Real Cause | Proper Action |
| --- | --- | --- |
| Freezer buzzes/clicks after quick power blip, cools fine 10 min later | Hot high-ohm PTC + unequalized system | Normal physics—advise staff to wait 5 min before restart |
| Brand-new start cap bursts 30 s later | Welded `1–2` or open `2–5` coil in old relay | ALWAYS replace **BOTH** start cap & matched potential relay; clamp 1 s dropout! |

## Memory hooks

- *PTC cools 5 min; gravity current relay mounts `TOP ↑`; Potential `1–2–5` = 5 Common, 2 Start, 1 Cap (`1–2` closed, `2–5` kΩ coil—clamp `< 1 s` dropout!)*

[^1]: IEC 60730 / GB/T 14536 Automatic Controls & Hermetic PTC Motor Starters.
[^2]: Copeland & Tecumseh Single-Phase Current & Potential Start Relay Application Guides.
