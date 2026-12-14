---
title: Earthing Systems (TN-C, TN-S, TN-C-S, TT, IT & NZ MEN)
summary: Decode IEC two-letter earthing codes, understand NZ MEN vs TN-S switchboards, and NEVER break or switch a combined PEN conductor.
---
## In plain English

Every low-voltage supply worldwide runs under a 2-letter **IEC 60364** code: crack **TT, IT, and the three TN variants (TN-C, TN-S, TN-C-S)** and you’ll instantly see why NZ uses **MEN** (Multiple Earthed Neutral)—which is literally **TN-C-S with repeated earthing**—and why downstream sub-boards MUST keep Neutral and Earth strictly separate[^1][^3]!

> [!DANGER]
> In TN-C and upstream TN-C-S / MEN incomers, the **PEN conductor carries BOTH load neutral return AND protective earth**! NEVER pass a PEN conductor through an RCD, and NEVER install a switch or fuse that can break PEN—an open PEN pushes 230 V onto every earthed appliance frame downstream!

## How it works

### Two Letters: Letter 1 = Transformer Source, Letter 2 = Appliance Frame

- **First Letter (Supply Neutral to Earth `Terre`):**
  - **`T`:** Transformer neutral point directly earthed (system earthing).
  - **`I`:** Transformer neutral completely isolated from earth (or high-impedance earthed).
- **Second Letter (Equipment Metal Frame to Earth):**
  - **`T`:** Equipment frame earthed locally via its own earth rod (no metallic tie back to supply neutral).
  - **`N`:** Equipment frame tied back to the supply transformer earthed neutral via a protective conductor[^1].

Three primary families emerge[^1]:
1. **IT:** Isolated supply—first earth fault draws tiny capacitive current without tripping breakers, giving an alarm so critical hospital theatres or underground mines stay powered.
2. **TT:** Local earth rods at both ends—series earth resistance limits fault current too low to trip large MCBs reliably, so **TT installations MUST use RCDs** ([[prot.rcd]]).
3. **TN (Workhorse of modern commercial buildings & plantrooms):** Splits into 3 forms by whether Neutral (`N`) and Protective Earth (`PE`) combine (`C`) or separate (`S`)[^1][^2]:

```text
1. TN-C   (4-wire throughout): L1, L2, L3 + PEN (N & PE combined—sparks & open-PEN shock hazard; banned indoors)
2. TN-S   (5-wire throughout): L1, L2, L3 + N + PE (strictly separate N & PE from source to plant)
3. TN-C-S (Combined in, Split at MSB): 4-wire PEN mains -> splits at Main Switchboard MEN Link into separate N & PE bars!
```

### Multiple Earthed Neutral (NZ MEN = TN-C-S)

Under **AS/NZS 3000**, NZ & Australian street mains run a combined **PEN** conductor to each building’s **Main Switchboard (MSB)**[^3]. Inside that MSB ONLY sits one sacred **MEN Link** bonding:
1. Incoming **Neutral Bar (`N`)**
2. Main **Earth Bar (`E`)**
3. Local building **Earth Electrode (`≤ 10 Ω` typical)**!

**Golden Rule:** Past the MSB **MEN Link**—across EVERY sub-board, RCBO, and rooftop chiller/heat-pump feed—**Neutral and Earth stay 100% separated like TN-S!** Putting a second N–E link in a sub-board or rooftop isolator shorts 30 mA RCBOs immediately and puts load current onto pipework and ducts!

## Key figures

| System | 3-Ph Conductors | N vs PE Layout | Typical HVAC Application | Source |
| --- | --- | --- | --- | --- |
| **TN-C** | 4 (`L1/L2/L3/PEN`) | Combined throughout | Legacy outdoor overhead distribution ONLY (banned in Ex/indoors) | GB 50054[^1]; Licensing C19[^2] |
| **TN-S** | **5 (`L1/L2/L3/N/PE`)** | **Separate throughout** | On-site transformer commercial plants, Ex zones, modern risers | GB 50054[^1]; Licensing C20[^2] |
| **TN-C-S / MEN** | 4 in → 5 past MSB | Combined in, split forever at MSB MEN Link | **All NZ/AU commercial & residential supplies + street-fed buildings** | AS/NZS 3000[^3]; GB 50054[^1] |
| **TT / IT** | Local PE / No N | TT needs RCD; IT alarms first fault | TT: isolated rural pumps; IT: hospital operating theatres | GB/T 16895.1[^1] |

## Testing on site

Checking a plantroom sub-board cleanly:
1. **Healthy TN-S / downstream MEN sub-board:** The blue Neutral bar sits on insulated standoffs completely isolated from the earthed metal chassis and Earth bar (they meet ONLY back at the MSB MEN Link!).
2. If you isolate a sub-circuit double-pole RCBO, disconnect load Neutral, and measure `0.2 Ω` between load `N` and `PE`, someone illegally bridged Neutral & Earth downstream (classic MEN Link mistake inside a rooftop isolator—causing instant 30 mA RCBO trips!).

## Common faults

Seeing `N` and `PE` continuous on a quick beep doesn’t automatically prove an illegal sub-board bridge—when the main switch/RCBO isn’t double-pole isolated, the meter sees all the way back through the MSB MEN Link! Never undo or add earth links blindly; verify per AS/NZS 3000 Section 8 with authorised personnel.

## Memory hooks

- *First letter = Source earthing; second letter = Frame connection.*
- *TN-C combines, TN-S separates, and NZ MEN splits PEN ONCE at the MSB MEN Link—NEVER downstream!*

> [!NZ]
> Knowing **AS/NZS 3000 MEN earthing** inside-out solves NZ’s #1 new-fit-out RCD call-out on sight: ONE MEN Link at the Main Switchboard, ZERO Neutral–Earth links anywhere downstream!

[^1]: IEC 60364-1 / GB/T 16895.1 & GB 50054 Low-Voltage Electrical Installations.
[^2]: LV Electrical Licensing Theory Bank (C19, C20, C21).
[^3]: AS/NZS 3000 Electrical Installations (Wiring Rules) Section 5: MEN Earthing System.
