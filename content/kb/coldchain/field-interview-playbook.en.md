---
title: 60-Second Cold-Chain Walk-In Autopsy & 20-Second Oral Playbook
summary: Master the 60-second walk-in triage sequence before pulling gauges and deliver crisp, senior-level 20-second spoken diagnostics on SH/SC, Pump-Down, Air Curtains, and CO₂!
---
## In plain English

Whether rescuing NZ$50k of frozen stock at 2 am or answering a Tier 1 supervisor on a trial shift, top fridgeys run one crisp rhythm: **60-second systematic site walk-through (`Controls → Coil/Fans → Rack/Sight Glass → Logged Trends`) BEFORE fitting gauges, followed by clean 20-second `Split → Metric → Matrix → Fix` communication**[^1]!

## How it works

### The 60-Second Site Walk-Through (Gauges Still in the Van!)[^1]

1. **`0–15 s` — Controller, Doors & Recent Activity:** Read box temp, active defrost icons (`water drop`), door gaskets/strip curtains, and recent hot stock loading!
2. **`15–30 s` — Inside Box (Fans & Frost Pattern):** All evaporator fans spinning? Frost tells the story: **light even rime** = healthy; **heavy front 3 distributor passes only, bare back coil** = starved TXV/undercharge; **solid glacier ice across guards** = defrost/fan/drain failure!
3. **`30–45 s` — Rack / Condensing Unit:** Condenser fans spinning? Dirty fins? Sight glass **full clear** vs **flashing bubbles** (check drier `ΔT`!) vs **yellow moisture ring**? Compressor sight glass **`1/2–2/3` clear** vs **foamy white/dry**?
4. **`45–60 s` — Trends & Non-Invasive Checks:** Align suction probe + pressure for true SH (`never judge floodback by pipe sweat alone!`), compare paired drier probes, and check clamp amps vs matched load!

> [!INTERVIEW]
> **The 20-Second Master Answer Formula:** **`1. Split` → `2. Primary Metric` → `3. Matrix Conclusion` → `4. Root Fix`!** Zero rambling, pure signal!

## Key figures

| High-Frequency Site / Interview Question | Crisp 20-Second Field Script | Source |
| --- | --- | --- |
| **Low Gas vs Blocked TXV / Drier** | *"I check superheat and subcooling together. High superheat with low subcooling points to an undercharge or leak. High superheat with high subcooling means liquid is stacking in the condenser—a restricted TXV, blocked drier, or pinched liquid line."* | `SH/SC` Matrix[^1] |
| **Pump-Down Short-Cycling** | *"First verify the liquid solenoid coil has 0 V when off and check for frost across the valve. Isolate the king valve: if suction stabilizes, the LLSV is passing; if it still rises, compressor discharge valves are leaking back."* | Pump-Down SOP[^2] |
| **Iced Open Dairy Display Case** | *"I inspect airflow before gauges: check load-line blockage, air-curtain drafts from store HVAC, and dead evaporator fans. Then force a manual defrost to verify heater amps, Pb2 probe reading, drip time, and fan delay."* | Display Manuals[^1] |
| **Transcritical CO₂ & Safety** | *"Above 31 °C CO₂ runs transcritical—gas cooler pressure is decoupled from temp and regulated by the HPV. Never vent or charge liquid below the 5.18 bar triple point to avoid dry-ice plugging, and always check plantroom CO₂ alarms before entering."* | R744 Safety[^3] |

## Testing on site

1. **Close Every Simpro Job Sheet With 4 Numbers:** Never write *"topped up gas, runs cold"*—log **`SST`, `SCT`, `SH`, `SC`**, plus **Clamp `Amps` vs `RLA`** ([[ref.sh-sc-matrix]])!
2. **Use Exact NZ Trade Terminology:** `Superheat` vs `Subcooling`, `Air Curtain`, `Liquid Line Solenoid Valve (LLSV)`, `Pump-Down`, `OFN Pressure Test` (NEVER "air test"!), and `Deep Vacuum ≤ 500 µm` + `Standing Decay` ([[craft.deep-vacuum]])!

## Common faults

| Rookie Mistake | Real Damage | Fix |
| --- | --- | --- |
| Adding refrigerant to low suction without checking `SC` or drier `ΔT` | Overcharges plugged drier into HP trip / slugging | ALWAYS log BOTH `SH` & `SC` + drier `ΔT` |
| Melting ice with hose without running manual defrost test | Glacier reforms 72 h later | Witness full 4-stage defrost + verify `Pb2` & drain heat! |
| Power-cycling lockouts blindly | Hides low oil or earth faults until compressor seizes | Log fault snapshot & all metrics BEFORE resetting! |

## Memory hooks

- *Scan controls → coil frost → rack/sight glass → logged trends in 60 seconds; answer cleanly `Split → Metric → Matrix → Fix`!*

> [!NZ]
> NZ employers & EWRB/342111 assessors judge technicians directly on the **4-Number Thermodynamic Check (`SST / SCT / SH / SC`)**, strict **OFN & `< 500 µm` paperwork**, and concise spoken explanation of root causes without bluffing[^3]!

[^1]: ASHRAE *Refrigeration Commissioning & Troubleshooting Field Guide* & Danfoss Commissioning Standards.
[^2]: Yan Qisen, *Refrigeration Technology* (Pump-Down & Valve Fault Split).
[^3]: AS/NZS 5149 & New Zealand Commercial Refrigeration Field Assessment Standards.
