const e=`---
title: Air Handling Unit (AHU) Controls & Safety Interlocks
summary: Master modulating CHW valve PI loops, OA/RA/EA economizer dampers, inverted filter-vs-fan DPS logic, hardwired coil freeze stats, and zero-airflow duct heater trips!
---
`,n=`---
id: bas.ahu
title: 空调箱（AHU）控制
summary: 拆解组合式空调箱送风温度水阀PID控制、新回排风阀联动、滤网压差报警、盘管防冻硬联锁及送风机变频反馈。
level: 2
prereqs: [sens.signals, bas.overview]
related: [bas.vav, bas.ddc, motor.speed-control]
tags: [空调箱, AHU, 送风温度控制, 压差开关, 防冻保护, 风阀联锁]
safety: high
---
`,t=`---
title: BACnet Protocol (Objects, Properties, 16-Level Priority Array, IP & MS/TP)
summary: Discover self-describing Device Instances via Who-Is, read Present_Value & 16-level Priority_Array cleanly, and bridge BACnet/IP (UDP 47808 / BBMD) down to RS-485 BACnet MS/TP!
---
`,r=`---
id: bas.bacnet
title: BACnet 协议基础
summary: 掌握楼控标准 BACnet 对象属性模型、设备实例号、BACnet/IP与MS/TP架构及与Modbus对比。
level: 2
prereqs: [sens.rs485, sens.modbus, bas.ddc]
related: [bas.vav, bas.ahu, bas.vrf]
tags: [BACnet, 对象与属性, BACnet/IP, MS/TP, 设备实例号, 楼宇自控协议]
safety: low
---
`,s=`---
title: WebCTRL Chiller Plant Sequencing — 19XR + 30XW Staging & 300 s / 360 s Interlocks
summary: Unpack real Carrier WebCTRL plantroom automation—pair three 19XR centrifugals with one 30XW low-load screw, stage up fast (90% / 1 min) vs down slow (55% / 10 min), and protect barrels via 300 s pump / 360 s valve timers!
---
`,a=`---
id: bas.chiller-plant-webctrl
title: 开利 WebCTRL 群控大脑：19XR+30XW 加减载与 300s/360s 联锁
summary: 透过真实机房 Carrier WebCTRL 画面，吃透“三大离心 + 一小螺杆”群控加减机算法、300 秒停泵 / 360 秒关阀联锁与单点故障排故。
level: 3
prereqs: [bas.chiller, bas.pumps-towers, chiller.hydronics-flow, chiller.centrifugal-maglev]
related: [draw.vfd-pump-clone-law, motor.soft-starter-bypass, chiller.oem-alarms, bas.ddc]
tags: [WebCTRL, 开利19XR, 开利30XW, 群控加减载, 300秒停泵延时, 360秒关阀延时, 湿球温度]
safety: high
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Chiller Plant Sequencing 冷站群控, Staging Up/Down 加减机, Isolation Valve 电动隔离蝶阀, Wet-Bulb Temp 湿球温度, Manual Override 单点强制]
---
`,i=`---
title: Chiller Electrical Controls & Plant Sequencing Interlocks
summary: Compare modular scrolls, Y–Δ / soft-started twin-screws, and HV/Maglev centrifugals; enforce Valve → Tower/CW/CHW Pumps → Flow Proof → Chiller startup and 3–5 min pump overrun!
---
`,o=`---
id: bas.chiller
title: 冷水机组电气与控制
summary: 掌握螺杆与离心冷水机组的启动方式、铁打的“塔—泵—水流确认—启主机”联锁顺序及核心安全保护链。
level: 2
prereqs: [motor.starting, comp.overview, ctrl.pressure-switch, bas.overview]
related: [bas.pumps-towers, bas.ddc, draw.typical-circuits, comp.crankcase-heater]
tags: [冷水机组, 螺杆机, 离心机, 开机联锁顺序, 水流开关, 防冻保护]
safety: high
---
`,l=`---
title: DDC Controllers, Point Schedules & PI Tuning
summary: Read AI/DI/AO/DO point schedules cleanly, tune HVAC PI loops (D = 0, freeze I when OFF or in Hand!), spot forgotten BMS Overrides, and verify point-to-point strokes physically!
---
`,c=`---
id: bas.ddc
title: DDC 控制器与控制逻辑
summary: 掌握楼宇自控 DDC 四类点表读法、比例积分微分 PID 整定思路、时间表联锁报警逻辑及现场 I/O 通道排查方法。
level: 2
prereqs: [sens.signals, sens.modbus, bas.ahu]
related: [bas.plc, bas.bacnet, bas.chiller, bas.vav]
tags: [DDC控制器, 楼宇自控, PID控制, 点表读法, 通道测试]
safety: low
---
`,m=`---
title: Fan Coil Units (FCUs — 3-Speed PSC Wiring, 2-Way Valves & Condensate Pumps)
summary: Wire 230 V FCU stats safely (never power two PSC speeds at once!), test spring-return 2-way water valves, interlock drain-pump overflow floats, and upgrade to 0–10 V EC FCUs!
---
`,d=`---
id: bas.fcu
title: 风机盘管
summary: 掌握酒店办公吊顶风机盘管三速PSC电机抽头接线、二通电动水阀开闭原理、温控器7端标准接法及EC无刷风盘升级。
level: 1
prereqs: [motor.single-phase-psc, motor.ec, ctrl.thermostat, bas.overview]
related: [sens.signals, prot.rcd]
tags: [风机盘管, FCU, 三速抽头接线, 电动二通阀, 温控器接线, 冷凝水提升泵]
safety: high
---
`,p=`---
title: Central Plant Architecture (Chillers, CHW/CW Loops & Terminal Systems)
summary: Follow the 3-stage commercial heat relay (Air/AHU/FCU → 7/12 °C Chilled Water → Chiller → 32/37 °C Condenser Water → Cooling Tower) and compare chilled-water, VRF, and split topologies.
---
`,u=`---
id: bas.overview
title: 中央空调系统构成
summary: 梳理冷热源、冷冻水循环、冷却水循环与空气末端四大环路，对比水系统、多联机与分体机的电控分布。
level: 1
prereqs: [fund.three-phase, motor.rotating-field]
related: [bas.chiller, bas.pumps-towers, bas.ahu, bas.fcu, bas.vav, bas.vrf]
tags: [中央空调系统, 冷冻水循环, 冷却水循环, 水机与氟机, 楼宇自控]
safety: none
---
`,_=`---
title: PLCs, Ladder Logic & HMI Touchscreens (Sinking vs Sourcing 24 V Wiring)
summary: Understand PLC cyclic scans, why physical NC Stop buttons wire as NO symbols in Ladder Logic, Sink (PNP) vs Source (NPN) 24 V wiring, Relay vs Transistor outputs, and I/O LED diagnostics!
---
`,g=`---
id: bas.plc
title: PLC 与触摸屏基础
summary: 对应2025新考纲重点：掌握PLC循环扫描机制、梯形图与继电器回路对应关系、源型与漏型输入输出接线，区分PLC与DDC。
level: 2
prereqs: [draw.control-circuit, sens.signals, bas.ddc]
related: [bas.chiller, sens.modbus, ctrl.relay]
tags: [PLC, 梯形图, 源型与漏型, 触摸屏HMI, 2025新考纲]
safety: low
---
`,h=`---
title: CHW / CW Pumps, Cooling Tower VSD Controls & Minimum Hz Limits
summary: Modulate CHW pumps off loop ΔP respecting the 25–30 Hz chiller min-flow/motor floor, control tower VSDs against wet-bulb approach, interlock multi-tower butterfly valves, and check 6 VSD parameters!
---
`,v=`---
id: bas.pumps-towers
title: 水泵、冷却塔与变频控制
summary: 掌握冷冻水泵最不利末端压差变频控制、冷却塔出水温度控制、相似定律下限频率及变频器核心参数整定。
level: 2
prereqs: [motor.speed-control, sens.pressure-transducer, bas.chiller]
related: [bas.overview, bas.ddc, inv.architecture, motor.nameplate]
tags: [变频水泵, 压差控制, 冷却塔控制, 相似定律, 变频器参数]
safety: high
---
`,f=`---
title: VAV Systems (Pressure-Independent Boxes, Pitot Sensors & Static Pressure Reset)
summary: Contrast pressure-independent cascade control (outer room temp → inner Pitot ΔP airflow loop!) against oscillating pressure-dependent boxes, check reversed Pitot tubes, and trim AHU duct static reset!
---
`,y=`---
id: bas.vav
title: 变风量（VAV）系统
summary: 拆解 VAV Box 末端风量传感器、风阀执行器与再热盘管组成，理解压力无关型串级控制与主风管静压设定点重置逻辑。
level: 2
prereqs: [sens.pressure-transducer, bas.ahu]
related: [bas.ddc, bas.bacnet, safe.selv]
tags: [变风量系统, VAV末端, 压力无关型, 皮托管风量传感器, 静压控制]
safety: low
---
`,b=`---
title: VRF / VRV Electrical Architecture, Unified Indoor Power & Cross-Wiring Traps
summary: Separate 400 V ODU / 230 V IDU feeders (NEVER switch off single room IDUs with EEVs!), daisy-chain P/Q or F1/F2 buses clear of power trays, spot cross-piped/cross-wired rooms, and read 7-segment ODU checks!
---
`,w=`---
id: bas.vrf
title: 多联机（VRF）电控
summary: 梳理商用多联机一拖多室外机、室内机群与通讯总线架构，掌握地址设定、内外机分开但统一受控供电及常见电气排故。
level: 2
prereqs: [inv.architecture, inv.eev, sens.unit-comm, bas.overview]
related: [bas.bacnet, sens.modbus, prot.rcd, comp.crankcase-heater]
tags: [多联机, VRF, VRV, 地址拨码, 集中控制器, 统一供电]
safety: high
---
`,C=`---
title: Modular Air-Cooled Heat Pumps — BPHE 10-Second Freeze Protection & Staggered Defrost
summary: Protect narrow 2–3 mm brazed plate heat exchangers (60–80 mesh strainers, zero bypassed flow switches, refractometer glycol checks), set RS-485 master/slave DIPs, and stagger winter defrost!
---
`,S=`---
id: chiller.air-modular-freeze
title: 风冷模块热泵板式换热器防冻裂与冬季化霜
summary: 掌握屋顶风冷模块板换 10 秒冻裂红线、主从 RS-485 编址、冬季乙二醇折光仪校验及错峰化霜逻辑。
level: 2
prereqs: [bas.chiller, sens.rs485]
related: [chiller.hydronics-flow, ctrl.reversing-valve, sens.ntc, chiller.seasonal-pm]
tags: [风冷模块, 板式换热器, 防冻裂, 冬季化霜]
safety: high
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Brazed Plate Heat Exchanger 钎焊板式换热器, Flow Switch 水流开关, Refractometer 折光仪, Defrost Termination 化霜退出逻辑, Glycol Concentration 乙二醇浓度]
---
`,P=`---
title: Condenser & Evaporator Approach ΔT (2×2 Fouling vs Low-Flow Matrix)
summary: Compute Condenser Approach (SCT − T_cw_out) and Evap Approach (T_chw_out − SST); pair with water ΔT in the 2×2 matrix to separate tube scale/air from starved water flow—never subtract backwards!
---
`,R=`---
id: chiller.approach-temp
title: 趋近温差（Approach ΔT）：一招拆穿结垢与缺水
summary: 掌握冷凝与蒸发趋近温差精确定义及 2×2 诊断矩阵，三分钟分清水侧缺水还是铜管结垢脏堵。
level: 2
prereqs: [bas.chiller, ref.sh-sc-matrix]
related: [chiller.hydronics-flow, ref.non-condensables, chiller.oem-alarms, chiller.seasonal-pm]
tags: [趋近温差, Approach, 铜管结垢, 水流量不足]
safety: low
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Condenser Approach 冷凝趋近温差, Evaporator Approach 蒸发趋近温差, Fouling Factor 污垢系数, Tube Descaling 铜管通炮清洗, Non-Condensables 不凝性气体]
---
`,T=`---
title: Centrifugal IGV Surge Rescue & Oil-Free Maglev Power-Loss Rules
summary: Rescue surging IGV centrifugals by dropping CW temp / opening HGBP, and NEVER switch off mains power under load on 40,000 RPM Oil-Free Maglev chillers (Soft-Stop to 0 RPM first!).
---
`,V=`---
id: chiller.centrifugal-maglev
title: 离心机导叶喘振急救与磁悬浮断电备电红线
summary: 掌握普通离心机导叶防喘振与急救措施，以及磁悬浮无油离心机高速转子严禁负载硬拉总闸红线。
level: 3
prereqs: [ref.compressor-mech, bas.chiller]
related: [chiller.approach-temp, safe.loto, inv.dc-bus, chiller.oem-alarms]
tags: [离心机喘振, 进口导叶IGV, 磁悬浮轴承, 断电备电]
safety: high
tracks: [cn-2027, nz-2028]
priority: A
bilingualTerms: [Surge 喘振, Inlet Guide Vanes 进口导叶IGV, Active Magnetic Bearing 主动磁悬浮轴承, Touchdown Bearing 备用落地轴承, Active Rundown 再生制动软着陆]
---
`,A=`---
title: Cooling Tower Temps, Wet-Bulb Approach & 5-Fault Diagnosis Table
summary: Lock down Tower In (37 °C) vs Tower Out (32 °C) vs Wet-Bulb (Range = 5 K, Approach = 3–5 K), diagnose 5 temperature anomalies in 30 seconds, and obey NZ AS/NZS 3666 Legionella rules!
---
`,D=`---
id: chiller.cooling-tower-temps
title: 冷却塔进出水温度、湿球逼近度与水侧异常诊断
summary: 吃透冷却塔 37℃ 进 / 32℃ 出标准工况、冷却幅差（Range）与湿球逼近度（Approach），30 秒看懂 5 种冷却塔进出水异常组合。
level: 1
prereqs: [bas.overview, bas.chiller]
related: [chiller.approach-temp, chiller.hydronics-flow, bas.pumps-towers, bas.chiller-plant-webctrl, ref.discharge-temp]
tags: [冷却塔进出水, 湿球温度, 冷却幅差, 塔逼近度, 37进32出]
safety: high
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Cooling Tower Range 冷却塔温差/幅差, Tower Approach 冷却塔逼近度, Wet-Bulb Temperature 湿球温度, Drift Loss 飘水损失, Condenser Water Supply/Return 冷却水供回水]
---
`,k=`---
title: Hydronic ΔP Flow Calculation, Y-Strainers & Pump Cavitation
summary: Calculate true barrel flow from one single ΔP gauge (Q = Q₀ × √(ΔP/ΔP₀)), spot choked Y-strainers & snapped butterfly pins, diagnose gravel-sound pump cavitation, and set loop bypasses!
---
`,q=`---
id: chiller.hydronics-flow
title: 冷冻/冷却水压差流量、Y 型过滤器与水泵气蚀
summary: 掌握用进出水压降推算真实水流量、排查 Y 型过滤器与脱销蝶阀、识别水泵气蚀及整定压差旁通阀。
level: 2
prereqs: [bas.pumps-towers]
related: [chiller.approach-temp, bas.chiller, chiller.air-modular-freeze, meter.clamp]
tags: [水侧压降, Y型过滤器, 水泵气蚀, 压差旁通阀]
safety: low
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Pressure Drop 压差水阻, Y-Strainer Y型过滤器, Cavitation 水泵气蚀, NPSH 汽蚀余量, Bypass Valve 压差旁通阀]
---
`,M=`---
title: Carrier TouchPilot, McQuay & OEM Chiller Alarms & Reset Discipline
summary: Decode Carrier 30XA/XW codes (10001 Freeze, 10008 High SH, 10014 Safety Loop, 10037 High Condenser, 10067 Oil ΔP, 15001 NTC), snapshot before clearing, and NEVER spam Manual Reset!
---
`,E=`---
id: chiller.oem-alarms
title: 开利 TouchPilot、麦克维尔与国祥高频报警及复位铁律
summary: 掌握开利 30XA/XW 核心报警码物理含义、麦克维尔与国祥常见代码对照及严禁盲目手动复位铁律。
level: 3
prereqs: [chiller.approach-temp, chiller.screw-capacity-oil]
related: [sens.ntc, ctrl.pressure-switch, safe.loto, mind.cost-irreversible-gate]
tags: [开利报警代码, 麦克维尔, 国祥冷机, 复位纪律]
safety: high
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Manual Reset 手动锁定复位, Alarm Snapshot 报警快照, Safety Loop 安全联锁链, Thermistor 热敏电阻, Lockout 锁机保护]
---
`,I=`---
title: Twin-Screw Capacity Slide Valves & Differential Oil Circuits
summary: Trace 25%–100% hydraulic slide-valve load/unload solenoids, separate differential-pressure lubrication from oil-pump designs, change oil filters > 0.20 MPa ΔP, and enforce 12 h preheat!
---
`,F=`---
id: chiller.screw-capacity-oil
title: 螺杆机能量滑阀加卸载与油压差回路排故
summary: 掌握螺杆机 25%–100% 滑阀动作、加卸载电磁阀通断真值表、压差供油与油泵区别及油槽 12h 预热红线。
level: 3
prereqs: [ref.compressor-mech, ctrl.solenoid-valve]
related: [chiller.oem-alarms, comp.crankcase-heater, chiller.seasonal-pm, motor.starting]
tags: [能量滑阀, 加卸载电磁阀, 油压差, 油加热器]
safety: high
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Slide Valve 能量滑阀, Load/Unload Solenoid 加卸载电磁阀, Oil Differential Pressure 油压差, Oil Filter ΔP 油滤压差, Oil Sump Heater 油槽电加热器]
---
`,L=`---
title: Seasonal Chiller Plant PM & Compliant Bilingual Service Reporting
summary: Execute Winter Drain-Down/Glycol protection and Spring 6-Step Startup (12 h preheat, unplugged 500 V Megger, torque + FLIR, strainer flush, PRV tags & 30-min baseline log) with auditable NZ job sheets!
---
`,B=`---
id: chiller.seasonal-pm
title: 商业冷冻站换季 PM 标准流程与双语工单留痕
summary: 掌握冷机春季开机与冬季封存标准 PM 清单、摇表避开变频电子板红线、基准建档及双语合规工单留痕。
level: 2
prereqs: [bas.chiller, meter.megger, safe.loto]
related: [chiller.approach-temp, chiller.screw-capacity-oil, comp.winding-test, craft.recovery-charging]
tags: [换季保养PM, 绝缘摇表, 基准建档, 双语工单]
safety: high
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Spring Startup 春季开机调试, Winter Shutdown 冬季停机封存, Megger Test 绝缘电阻测试, Baseline Log 基准运行档案, Service Report 维保工单记录]
---
`,O=`---
title: Commercial VRF Diagnostics — Refnets, Oil Equalization, 4-Way Bypass & DC Fan IPM Protection
summary: Install refnets level (±15°) with 500 mm straight inlets for proper oil sharing, nail 4-way valve bypass via the 4-pipe temp fingerprint, and ALWAYS ohm-test unplugged 5-wire DC fans before swapping blown IPM PCBs!
---
`,z=`---
id: chiller.vrf-diagnostics
title: 商业 VRF 多联机分歧管均油、四通阀串气与外机排故
summary: 掌握 VRF 分歧管安装与均油周期、四通阀串气四管测温指纹法及直流外风机短路反杀 IPM 排查铁律。
level: 3
prereqs: [bas.vrf, inv.ipm, inv.eev]
related: [ctrl.reversing-valve, ref.oil-return, inv.dc-bus, sens.rs485]
tags: [VRF多联机, 分歧管均油, 四通阀串气, 直流风机IPM]
safety: high
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Refnet Joint 分歧管, Oil Return Cycle 自动回油周期, 4-Way Valve Bypass 四通阀串气, DC Fan Motor 直流外风机, IPM Protection IPM模块保护]
---
`,N=`---
title: New Zealand Transcritical CO₂ (R744) Booster Racks & High-Pressure Safety
summary: Trace NZ supermarket R744 Booster architecture (LT → MT → 90–105 bar Gas Cooler → HPV → Flash Tank → FGBV), respect 31.1 °C transcritical decoupling & 5.18 bar dry-ice triple points, and enforce CO₂ plantroom alarms!
---
`,H=`---
id: coldchain.co2-booster-nz
title: 新西兰跨临界 CO₂ Booster 并联架构与高压泄放
summary: 剖析新西兰商超主流 R744 跨临界 CO₂ Booster 架构、超临界气冷器、双级压缩及高压安全泄放。
level: 3
prereqs: [ref.refrigerants-co2, coldchain.parallel-racks]
related: [coldchain.coolroom-freezer, inv.eev, sens.pressure-transducer, ctrl.pressure-switch, safe.hazardous-areas]
tags: [CO2制冷, 跨临界循环, Booster架构, 高压泄放]
safety: high
tracks: [nz-2028]
priority: S
bilingualTerms: [Transcritical CO2 跨临界二氧化碳, Booster Rack 复叠增压并联机组, Gas Cooler 气体冷却器, High Pressure Valve 高压膨胀阀]
---
`,W=`---
title: Coolrooms (0 to +4 °C) vs Freezers (-18 to -25 °C) — TD, Compression Ratio & MOP/CPR
summary: Maintain 6–8 K coil TD on humid coolrooms (preventing produce shrinkage), guard CR > 9–10 freezers with liquid injection/two-stage racks, and fit MOP TXVs or CPR valves against pull-down overload!
---
`,x=`---
id: coldchain.coolroom-freezer
title: 高温保鲜库与低温冷冻库系统边界及平衡窗
summary: 对比保鲜库与冷冻库蒸发温度、压缩比、热负荷及平衡运行窗，防止拉库过载或结霜失效。
level: 2
prereqs: [ref.heat-pt, ref.refrigerants-co2]
related: [coldchain.parallel-racks, coldchain.defrost-sequence, coldchain.display-cases-ctrl, ref.sh-sc-matrix, comp.overview, ctrl.pressure-switch]
tags: [保鲜库, 冷冻库, 蒸发温度, 压缩比]
safety: low
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Chiller Room 高温保鲜库, Freezer Room 低温冷冻库, Evaporating Temperature 蒸发温度, Compression Ratio 压缩比]
---
`,U=`---
title: Freezer Defrost 4-Step Sequence, Pb2 Termination & Drip Delay
summary: Execute Pump-Down & Fan Stop → Heat until +10–15 °C Pb2 (or 35–45 min fail-safe) → 2–5 min Drip Delay → Refrig ON before Fan Delay (-2 °C), and 500 V Megger wet coil heaters under LOTO!
---
`,G=`---
id: coldchain.defrost-sequence
title: 电热/热气化霜四步时序、终止探头与滴水延时
summary: 掌握冷库电热及热气化霜的四步控制时序、化霜终止温控开关、滴水延时与风扇延时逻辑。
level: 2
prereqs: [coldchain.pumpdown-cycle, ctrl.thermostat]
related: [coldchain.display-cases-ctrl, coldchain.coolroom-freezer, sens.ntc, prot.rcd, ctrl.relay, ctrl.solenoid-valve]
tags: [化霜时序, 化霜终止, 滴水延时, 风扇延时]
safety: high
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Defrost Termination 化霜终止, Drip Time 滴水延时, Fan Delay 风扇延时, Drain Line Heater 排水管电加热]
---
`,K=`---
title: Supermarket Display Cases — Air Curtains & Dixell / Carel Parameters
summary: Protect invisible vertical air curtains from load-line overstacking and store ceiling drafts, spot dead case fans, and master universal Dixell/Carel settings (Hy, id, dtE, Md, Fdt, Fnd, Pb1/Pb2)!
---
`,Z=`---
id: coldchain.display-cases-ctrl
title: 超市风幕柜/岛柜结冰不冷与通用冷库温控器参数
summary: 梳理风幕柜空气幕破坏与盘管结冰机理，及 Dixell/Carel 通用冷库温控器核心参数组。
level: 2
prereqs: [coldchain.defrost-sequence, sens.ntc]
related: [coldchain.coolroom-freezer, ctrl.thermostat, ts.coolroom-high-temp, motor.ec, sens.modbus]
tags: [风幕柜, 岛柜, 冷库温控器, Dixell参数]
safety: low
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Air Curtain 风幕, Display Case 展示柜, Defrost Termination Temp 化霜终止温度, Differential 回差]
---
`,Y=`---
title: 60-Second Cold-Chain Walk-In Autopsy & 20-Second Oral Playbook
summary: Master the 60-second walk-in triage sequence before pulling gauges and deliver crisp, senior-level 20-second spoken diagnostics on SH/SC, Pump-Down, Air Curtains, and CO₂!
---
`,X=`---
id: coldchain.field-interview-playbook
title: 60 秒看仓库验尸与中英双轨 20 秒面试绝杀口述
summary: 提炼冷库与商超现场 60 秒望闻切验尸顺序，及中英双轨 20 秒核心故障技术口述模板。
level: 2
prereqs: [mind.three-realms-cut, ref.sh-sc-matrix, craft.deep-vacuum]
related: [coldchain.coolroom-freezer, coldchain.pumpdown-cycle, coldchain.defrost-sequence, coldchain.co2-booster-nz, ts.method, ts.txv-vs-charge]
tags: [现场验尸, 双语口述, 过热度过冷度, 排故SOP]
safety: none
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Superheat 过热度, Subcooling 过冷度, Sight Glass 视液镜, Approach Temperature 趋近温差]
---
`,j=`---
title: Bitzer / Copeland Parallel Racks — Suction Staging & Active Oil Management
summary: Tune suction deadbands (0.25–0.4 bar) and load/unload delays, verify the 1.4 bar reservoir differential check valve, and separate whole-rack oil loss from single-compressor oil-regulator faults!
---
`,Q=`---
id: coldchain.parallel-racks
title: 比泽尔/谷轮商超并联机组吸气阶梯与均油排故
summary: 解析商超并联螺杆/活塞机组的吸气压力阶梯启停、高压储液与主动均油平衡排故逻辑。
level: 3
prereqs: [ref.oil-return, ref.compressor-mech]
related: [coldchain.coolroom-freezer, coldchain.pumpdown-cycle, coldchain.co2-booster-nz, comp.crankcase-heater, ctrl.pressure-switch, sens.pressure-transducer]
tags: [并联机组, 吸气阶梯, 主动均油, 油位开关]
safety: high
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Parallel Rack 并联机组, Suction Staging 吸气阶梯调节, Oil Management 均油管理, Oil Level Regulator 油位调节器]
---
`,J=`---
title: Pump-Down Control Chains & Rebound Short-Cycling Diagnostics
summary: Thermostat cuts ONLY the LLSV while the LP switch shuts down the compressor; NEVER pull pump-down into negative vacuum, compare Automatic vs Non-Recycling latch wiring, and use the King Valve to split LLSV leak vs compressor reeds!
---
`,$=`---
id: coldchain.pumpdown-cycle
title: 抽空停机（Pump-down）电气控制链与内漏短周期
summary: 厘清液管电磁阀、温控器与低压开关组成的自动抽空电气控制链及内漏短周期根因。
level: 2
prereqs: [ctrl.solenoid-valve, ctrl.pressure-switch, draw.control-circuit]
related: [coldchain.defrost-sequence, coldchain.parallel-racks, comp.crankcase-heater, ctrl.contactor, ts.pumpdown-short-cycle, ts.short-cycling]
tags: [抽空停机, 液管电磁阀, 低压开关, 短周期]
safety: high
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Pump-down Cycle 抽空停机循环, Liquid Line Solenoid Valve 液管电磁阀, Low Pressure Cut-out 低压切断开关, Short Cycling 短周期启停]
---
`,ee=`---
title: Run Capacitors (CBB65), Start Capacitors (CD60) & Dual C/HERM/FAN Cans
summary: Distinguish continuous polypropylene CBB65 run caps from 1–3 s electrolytic CD60 start caps, wire Dual C/HERM/FAN cans properly, discharge before testing µF, and estimate µF live via 3183 × I / U.
---
`,ne=`---
id: comp.capacitors
title: 启动电容与运行电容
summary: 辨清薄膜运行电容（CBB65）与电解启动电容（CD60）、双联电容接线，掌握微法档与带载电流估算法。
level: 2
prereqs: [fund.rlc, comp.csr]
related: [motor.single-phase-psc, motor.cap-start, comp.start-devices, safe.capacitor-discharge, meter.digital-multimeter]
tags: [运行电容, 启动电容, 双联电容, CBB65, 电容测量, 电容放电]
safety: high
---
`,te=`---
title: Crankcase Heaters (Preventing Migration, Oil Foaming & Cold-Start Slugging)
summary: Keep the compressor oil sump 10–15 K warmer than condensing/ambient off-cycle to drive out dissolved liquid refrigerant—never bypass preheat interlocks or switch mains off nightly!
---
`,re=`---
id: comp.crankcase-heater
title: 曲轴箱加热器
summary: 停机时给压缩机油池温和加热，阻止冷媒迁移溶解稀释冷冻油，预防冬季冷启动“奔油”与致命液击。
level: 2
prereqs: [fund.ohm, comp.overview]
related: [bas.chiller, bas.vrf, comp.winding-test, ctrl.contactor]
tags: [曲轴箱加热器, 电加热带, 冷媒迁移, 液击, 预热时间]
safety: low
---
`,se=`---
title: Single-Phase Compressor C / S / R Identification
summary: Three zeroed ohm checks find Common (C) opposite the highest reading, Run (R) lowest, and Start (S) medium—verify R(RS) = R(CR) + R(CS) cleanly without mistaking an open internal overload for a burnt winding!
---
`,ae=`---
id: comp.csr
title: 单相压缩机 C/S/R 绕组判断
summary: 三次电阻测量锁定最大阻值对面为公共端 C，阻值小接运行端 R、阻值大接启动端 S；接错线几分钟即烧毁副绕组。
level: 2
prereqs: [fund.ohm, motor.single-phase-psc, comp.overview]
related: [comp.start-devices, comp.capacitors, comp.overload, comp.winding-test, ts.compressor-hum]
tags: [CSR判断, 公共端, 启动绕组, 运行绕组, 电阻测量]
safety: high
---
`,ie=`---
title: Compressor Overload Protectors (External, Internal IOL & INT69 PTC)
summary: Klixon bimetallic discs trip fast on high current (3–10 s) and slowly on hot shells (105–140 °C)—wait 30–120 min for hot internal overloads to reset and NEVER Megger INT69 T1–T2 PTC chains!
---
`,oe=`---
id: comp.overload
title: 压缩机过载保护器
summary: 双金属碟片同时感应运行大电流与壳体高温而跳开；内置保护器动作后须冷却30～120分钟才复位，切忌误判为绕组烧断。
level: 2
prereqs: [comp.overview, comp.csr]
related: [comp.capacitors, comp.winding-test, ctrl.thermal-relay, ts.compressor-hum, ts.short-cycling]
tags: [过载保护器, 碟式热保护, 内置保护器, 电流温度双控, 误判开路]
safety: low
---
`,le=`---
title: Compressor Electrical Systems Overview (1-Ph, 3-Ph & Inverter PM)
summary: Compare C/S/R 1-phase, U/V/W 3-phase DOL, and inverter PM/BLDC compressors—never put mains AC onto inverter U/V/W pins and NEVER Megger or energize under vacuum!
---
`,ce=`---
id: comp.overview
title: 压缩机电气概览
summary: 对比单相定速、三相定速与直流变频三类压缩机的电机结构、接线桩头、启动逻辑与保护防线。
level: 1
prereqs: [motor.rotating-field, motor.single-phase-psc]
related: [comp.csr, comp.capacitors, comp.overload, comp.winding-test, inv.ipm, motor.nameplate]
tags: [压缩机, 单相定速, 三相涡旋, 变频压缩机, 接线端子]
safety: high
---
`,me=`---
title: Compressor Start Devices — PTC Pills, Current Relays & 1-2-5 Potential Relays
summary: Cool PTCs off 5 min before retry, mount gravity current relays strictly TOP-UP, and wire 1-2-5 potential relays (5-C, 2-S, 1-Start Cap) clamping < 1 s drop-out cleanly!
---
`,de=`---
id: comp.start-devices
title: PTC 启动器与启动继电器
summary: PTC靠发热暴涨阻值切副绕组须等冷却；电流继电器串R正立装，电压继电器按1-2-5切启动电容。
level: 2
prereqs: [motor.cap-start, comp.csr]
related: [comp.capacitors, comp.overload, motor.single-phase-psc, ts.compressor-hum]
tags: [PTC启动器, 电流继电器, 电压继电器, 电位继电器, 硬启动器]
safety: high
---
`,pe=`---
title: Compressor Winding Balance & 500 V Megger Testing
summary: Verify U/V/W balance (≤ 2–5% spread), disconnect all PCB leads before 500 V Megger testing against bare copper (≥ 1–2 MΩ), never test under vacuum, and distinguish cold liquid refrigerant soak from genuine acid burnouts.
---
`,ue=`---
id: comp.winding-test
title: 压缩机绕组与绝缘判断
summary: 三相及变频压缩机 U/V/W 阻值须高度对称，500V 兆欧表测对铜管绝缘须脱开主板且严禁真空摇测，辨清液态冷媒假漏电。
level: 2
prereqs: [motor.insulation, comp.csr]
related: [comp.overview, comp.overload, meter.megger, inv.ipm, ts.trip-on-power]
tags: [绕组阻值, 三相平衡, 绝缘电阻, 兆欧表, POE冷冻油, 匝间短路]
safety: high
---
`,_e=`---
title: Copper Tube Cutting, Deburring, 45° Eccentric Flaring & Swaging
summary: Cut lightly without crushing, deburr strictly pointing DOWNWARD, roll mirror 45° R410A flares torqued cleanly with twin spanners (oil cone backs only, zero PTFE tape!), and swage ≥ 1× OD!
---
`,ge=`---
id: craft.copper-flare-swage
title: 切管、倒角、45° 扩喇叭口与涨管防漏铁律
summary: 掌握切管去毛刺、45° 偏心扩口尺寸、R410A 力矩扳手紧固值与涨管插入深度的冷媒防漏铁律。
level: 1
prereqs: [ref.heat-pt]
related: [craft.nitrogen-brazing, craft.pressure-test, ref.refrigerants-co2, inv.eev]
tags: [切管倒角, 45度扩口, 力矩扳手, 涨管工艺]
safety: low
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Tube Cutter 割管器, Deburring 倒角去毛刺, Eccentric Flaring 偏心扩口, Torque Wrench 力矩扳手, Swaging 涨管]
---
`,he=`---
title: Dual-Stage Deep Vacuum, 500 Microns & 15-Minute Decay Curves
summary: Ditch blind -0.1 MPa manifold dials—pull through core removal tools & 3/8" hoses to ≤ 500 µm (≤ 250 µm commercial) measured furthest from the pump, then read the 15-minute decay curve!
---
`,ve=`---
id: craft.deep-vacuum
title: 双级真空泵、500 Microns 微米表与衰减曲线判读
summary: 掌握为什么普通歧管表是盲表、拆芯大管径抽真空配置、500 Microns 达标线与 15 分钟衰减曲线判读。
level: 2
prereqs: [craft.pressure-test]
related: [craft.recovery-charging, ref.non-condensables, ref.heat-pt, inv.eev]
tags: [深抽真空, 微米真空计, 衰减曲线, 气门芯拆卸器]
safety: low
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Two-Stage Vacuum Pump 双级真空泵, Micron Gauge 微米真空计, Valve Core Removal Tool 气门芯拆卸器, Decay Test 衰减保压测试, Triple Evacuation 三次破真空抽空]
---
`,fe=`---
title: Hot Work Permits, Smoke-Zone Isolation & Plantroom Oxygen Safety
summary: Secure written Hot Work Permits + 30–60 min Fire Watch, formally isolate FAS smoke zones (signed restore!), and check low-level O₂ ≥ 19.5% + mechanical exhaust before entering basement plantrooms!
---
`,ye=`---
id: craft.hotwork-confined
title: 商业机房动火证、感烟隔离与冷媒缺氧防线
summary: 掌握商业楼宇动火审批、防火监护 60 分钟、消防感烟隔离签字及地下机房冷媒沉降缺氧防线。
level: 2
prereqs: [safe.loto, craft.nitrogen-brazing]
related: [safe.hazardous-areas, craft.pressure-test, craft.recovery-charging, mind.cost-irreversible-gate]
tags: [动火作业证, 感烟隔离, 缺氧窒息, AS/NZS5149]
safety: high
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Hot Work Permit 动火许可证, Fire Watch 防火监护, Zone Isolation 消防防区隔离, Oxygen Depletion 缺氧窒息, Mechanical Exhaust 机械事故排风]
---
`,be=`---
title: Oxygen-Free Nitrogen (OFN) Purging & Silver Brazing
summary: Displace air completely, hold 0.02–0.05 MPa gentle open-ended OFN flow during brazing (zero sealed pressure traps!), pick 0–5% Ag for Cu–Cu vs 35–45% Ag + flux for Cu–steel/brass, and cool valves properly!
---
`,we=`---
id: craft.nitrogen-brazing
title: 充氮保护银钎焊（OFN Purge）全流程与防氧化皮
summary: 掌握高纯无氧氮微正压吹扫焊、铜铜与铜钢银焊条选型、湿布护阀降温及禁闭憋压防爆红线。
level: 2
prereqs: [craft.copper-flare-swage]
related: [craft.pressure-test, craft.hotwork-confined, ref.txv-eev, inv.eev]
tags: [充氮焊接, OFN, 银钎焊, 防氧化皮]
safety: high
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [OFN Purge 无氧氮吹扫, Copper Oxide 氧化铜皮, Brazing Rod 钎焊焊条, Silver Flux 银焊膏, Heat Sink 散热保护]
---
`,Ce=`---
title: Staged OFN Pressure Testing & Temperature Compensation
summary: Never pressurize with oxygen or air; step OFN cleanly 0.5 → 1.5 → Design Pressure, remove leaky rubber hoses leaving one calibrated gauge for 24 h, and adjust for ambient swings (~0.014 MPa / °C at 4 MPa)!
---
`,Se=`---
id: craft.pressure-test
title: 高纯氮气分级保压检漏与环境温差补偿
summary: 掌握严禁氧气空气打压红线、三阶梯增压检漏、R410A 试验压力及 24 小时查理定律温差补偿算法。
level: 2
prereqs: [craft.nitrogen-brazing, ref.refrigerants-co2]
related: [craft.deep-vacuum, craft.recovery-charging, sens.pressure-transducer, ctrl.pressure-switch]
tags: [氮气保压, 分级打压, 温差补偿, 检漏]
safety: high
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Pressure Test 保压测试, Staged Pressurization 分级升压, Temperature Compensation 温差补偿, Soap Bubble Test 肥皂水检漏, Trace Gas 示踪检漏]
---
`,Pe=`---
title: Refrigerant Recovery (80% Cylinder Limit) & Weighed Liquid Charging
summary: Use Push–Pull liquid recovery on large chillers, obey the 80% cylinder hydrostatic limit + 4.8 MPa test rating, liquid-charge glide blends by scale, and check SH/SC/amps to finish!
---
`,Re=`---
id: craft.recovery-charging
title: 冷媒回收 80% 红线与电子秤液态定量充注
summary: 掌握推拉法液态回收、钢瓶 80% 防爆红线计算、混合冷媒电子秤液态定量充注及 SH/SC 微调法规。
level: 2
prereqs: [craft.deep-vacuum, ref.sh-sc-matrix]
related: [craft.hotwork-confined, ref.refrigerants-co2, ref.txv-eev, meter.clamp]
tags: [冷媒回收, 80%红线, 液态充注, ApprovedFiller]
safety: high
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Push-Pull Recovery 推拉法回收, 80% Fill Limit 80%充装红线, Hydrostatic Rupture 静水压爆裂, Fractionation 组分分馏, Approved Filler 认可充装员]
---
`,Te=`---
title: AC Contactors (A1–A2 Coils, Shaded Poles, Single-Pole Traps & Volt-Drops)
summary: Match A1–A2 coil volts (24/230/400 V), respect shading rings preventing 100 Hz chatter, watch single-pole straight-through live shunts, and catch burnt silver poles via loaded volt-drops (never file!).
---
`,Ve=`---
id: ctrl.contactor
title: 交流接触器
summary: 用二次回路小电流驱动电磁铁，频繁接通和分断电机主电路，并借辅助触点实现自锁与互锁。
level: 1
prereqs: [fund.ac]
related: [ctrl.thermal-relay, ctrl.relay, draw.control-circuit, ts.contactor-chatter]
tags: [接触器, 电磁线圈, 短路环, 触点压降, 单极接触器, AC-3]
safety: high
---
`,Ae=`---
title: High & Low Pressure Switches (HPS / LPS Safety Cutouts)
summary: Mechanical bellows switches wire NC in the safety chain (manual reset on commercial HP, auto reset on LP)—NEVER jumper cutouts or swap R410A vs R22 trip stamps!
---
`,De=`---
id: ctrl.pressure-switch
title: 高低压压力开关
summary: 监测排气高压与吸气低压的安全开关，常闭触点串入控制链，超限即停机防爆管或缺氟空烧。
level: 2
prereqs: [ctrl.contactor, ctrl.relay]
related: [sens.pressure-transducer, draw.hvac-schematic, ts.short-cycling, bas.chiller]
tags: [高压开关, 低压开关, 手动复位, 安全链, 回差, 冷媒压力]
safety: high
---
`,ke="---\ntitle: Control Relays (`KA`), Timing Relays (`KT`) & Voltage/Current Relays (`KV` / `KI`)\nsummary: Ice-cube KA relays expand contacts & isolate 24 V BMS from 230 V loads (non-adjustable); time relays split On-Delay vs Off-Delay post-purge; KV wires in parallel, KI in series!\n---\n",qe=`---
id: ctrl.relay
title: 中间继电器、时间继电器与电压电流继电器
summary: 在二次回路承担触点扩充、强弱电隔离、延时切换与电量判别：中间继电器不可调，电压并联电流串联。
level: 2
prereqs: [ctrl.contactor]
related: [draw.typical-circuits, draw.control-circuit, comp.start-devices, bas.ddc]
tags: [中间继电器, 时间继电器, 电压继电器, 电流继电器, PCB继电器]
safety: low
---
`,Me=`---
title: Four-Way Reversing Valve & Heat-Pump Changeover Logic
summary: Pilot solenoids borrow ≥ 0.15–0.3 MPa system ΔP to slide the main nylon shuttle; read the 4-pipe split (2-Hot / 2-Cold vs hot suction S bypass), watch NZ O-vs-B cooling/heating polarity, and braze with Cool-Gel + OFN!
---
`,Ee=`---
id: ctrl.reversing-valve
title: 四通阀线圈
summary: 热泵借四通阀线圈驱动先导阀，靠冷媒压差推动主滑块换向，排故须辨清失电与卡死串气。
level: 2
prereqs: [ctrl.solenoid-valve, ctrl.relay]
related: [ctrl.thermostat, ts.no-heating, draw.hvac-schematic, sens.ntc]
tags: [四通阀, 换向阀, 先导阀, 串气, 热泵制热, 除霜]
safety: high
---
`,Ie=`---
title: Solenoid Valves & Coils (Direct vs Pilot-Operated & AC Air-Gap Burnout)
summary: Match flow arrows, respect minimum ΔP on pilot pistons, and NEVER energize an AC solenoid coil pulled off its steel valve stem—air gap kills inductive reactance and cooks coils in minutes!
---
`,Fe=`---
id: ctrl.solenoid-valve
title: 电磁阀与线圈
summary: 电磁线圈吸起阀芯控制冷媒通断，先导式须满足最小开启压差，交流线圈严禁脱离阀杆空套通电。
level: 2
prereqs: [fund.rlc]
related: [ctrl.reversing-valve, inv.eev, ctrl.relay, ts.no-heating]
tags: [电磁阀, 先导式, 直动式, 压差, 电磁线圈, 液管电磁阀]
safety: low
---
`,Le=`---
title: Thermal Overload Relays (FR 95–96, Differential Phase-Loss & 1.0× Setting)
summary: Bimetallic heaters guard motors against sustained 1.2× overloads and Delta phase loss (95–96 opens KM coil); dial strictly to 1.0× nameplate FLC (0.58× inside Y–Δ loops!) and keep reset on Manual (H)!
---
`,Be=`---
id: ctrl.thermal-relay
title: 热继电器
summary: 借电流热效应使双金属片弯曲，推开95-96常闭触点切断接触器线圈，实现过载与断相保护。
level: 1
prereqs: [motor.slip, ctrl.contactor]
related: [prot.breaker, prot.fuse, comp.overload, draw.control-circuit, motor.nameplate]
tags: [热继电器, 双金属片, 整定电流, 断相保护, 95-96触点]
safety: low
---
`,Oe=`---
title: Thermostats (230 V FCU Multi-Speed, 24 V R-C-Y-G-W-O/B & Freeze Stats)
summary: Wire 24 V AC heat-pump stats cleanly (R active, C common, Y comp, G fan, W aux heat, O cool-energized vs B heat-energized), keep deadbands ≥ 0.5–2 K, and seal wall cutouts!
---
`,ze=`---
id: ctrl.thermostat
title: 温控器
summary: 采样空间或介质温度并按设定值与回差输出指令，涵盖机械感温包、风机盘管与24V热泵端子。
level: 2
prereqs: [ctrl.relay]
related: [sens.ntc, bas.fcu, ctrl.reversing-valve, ts.short-cycling, safe.selv]
tags: [温控器, 风机盘管, 24V控制, 四通阀端子, 回差, NTC]
safety: low
---
`,Ne=`---
title: Control Loops — Seal-In Latching, Interlocks & Under-Voltage Drop-Out
summary: Master the classic Start–Hold–Stop circuit: KM(13–14) latches the coil and automatically drops out on outages (no-volt protection) while NC aux contacts interlock opposing contactors.
---
`,He=`---
id: draw.control-circuit
title: 控制回路：自锁、互锁与失压欠压保护
summary: 读透水泵风机经典“启保停”自锁回路：KM常开并启动钮实现自锁与停电防自启失压保护，常闭串对方线圈实现互锁。
level: 1
prereqs: [ctrl.contactor, ctrl.thermal-relay, draw.symbols]
related: [draw.typical-circuits, draw.wiring-diagram, ts.contactor-chatter, safe.loto]
tags: [启保停回路, 自锁, 互锁, 失压保护, 欠压保护, 二次回路]
safety: low
---
`,We=`---
title: How to Read HVAC/R Electrical Schematics
summary: Peel any schematic systematically in 4 steps—Power Tree, Heavy Loads, Series Safety Chain, and PCB Inputs/Outputs—covering split units and commercial ladders.
---
`,xe=`---
id: draw.hvac-schematic
title: 空调电气原理图读法
summary: 掌握“先电源、再保护、后控制、终负载”四步读图顺序，拆解定频分体机电路与商用机组串联安全链图纸。
level: 2
prereqs: [comp.csr, ctrl.thermostat, ctrl.pressure-switch, draw.control-circuit]
related: [draw.symbols, draw.typical-circuits, draw.wiring-diagram, bas.chiller, ts.method]
tags: [空调电路图, 读图顺序, 分体机原理图, 商用机组控制图, 串联安全链]
safety: low
---
`,Ue=`---
title: Electrical Graphic & Letter Symbols (IEC 60617 / GB/T 4728)
summary: Decode QF, QS, FU, KM, KA, KT, FR, SB, and SA—remembering every diagram draws contacts in their un-energized, resting, no-flow state!
---
`,Ge=`---
id: draw.symbols
title: 电气图形符号与文字符号
summary: 读懂 GB/T 4728 图形符号与新旧文字符号对照，死守“所有触点一律按未受激励常态绘制”的读图铁律。
level: 1
prereqs: [ctrl.contactor, prot.breaker]
related: [draw.control-circuit, draw.typical-circuits, draw.wiring-diagram, draw.hvac-schematic]
tags: [图形符号, 文字符号, 常开常闭, 未受激励态, 读图基础]
safety: none
---
`,Ke=`---
title: Classic Power-Control Circuits — Reversing, Star–Delta & Chiller Sequencing
summary: Combine latching, double interlocking, dedicated dead-time Y–Δ timers, and pump-to-chiller flow interlocks cleanly without blowing busbars or freezing barrels!
---
`,Ze=`---
id: draw.typical-circuits
title: 典型回路：正反转、星三角与顺序控制
summary: 拆解正反转双重互锁、星三角三接触器加时间继电器延时切角时序，以及冷水机房塔—泵—主机联锁控制回路。
level: 2
prereqs: [motor.starting, motor.reversing, ctrl.relay, draw.control-circuit]
related: [draw.hvac-schematic, draw.wiring-diagram, bas.chiller]
tags: [正反转双重互锁, 星三角控制图, 时间继电器时序, 顺序联锁, 二次原理图]
safety: high
---
`,Ye=`---
title: One Diagram Masters the Plantroom — 1-in-4 VSD Pump Panel Clone Law
summary: Master one pump’s 4-relay template (Start DI1, Auto Speed DI4, Run Feedback RO2, Fault Interlock RO3) plus dual-supply isolation to troubleshoot any multi-pump VSD panel.
---
`,Xe=`---
id: draw.vfd-pump-clone-law
title: 一张图通吃全机房：一控四 ABB 变频水泵柜 4 继电器母版拆解
summary: 看懂 1 台变频水泵的“4 继电器 + 手自动 + DDC 0-10V 闭环”母版，瞬间通吃机房内所有一控二、一控三、一控四水泵变频柜。
level: 2
prereqs: [draw.control-circuit, ctrl.relay, inv.architecture, sens.signals]
related: [bas.pumps-towers, bas.chiller-plant-webctrl, motor.soft-starter-bypass, mind.half-split-search]
tags: [ABB变频器, 一控四水泵柜, 4继电器母版, 手自动切换, 0-10V频率给定, DDC接口]
safety: high
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [VSD / VFD 变频器, HOA Selector 手自动旋钮, Run Enable 运行使能 DI1, Speed Ref 0-10V 频率给定 AI1, Fault Interlock 故障互锁]
---
`,je=`---
title: Schematics, Wiring Diagrams, Terminal Schedules & Equipotential Ferrules
summary: Use schematics for troubleshooting logic, wiring layouts for locating parts, terminal strips for isolating field cables, and numbered ferrules to trace nodes without pulling duct lids!
---
`,Qe=`---
id: draw.wiring-diagram
title: 原理图、接线图与端子图
summary: 区分讲清逻辑的原理图、指导柜内走线的接线图与对接外部电缆的端子排图，掌握等电位线号查线法。
level: 2
prereqs: [draw.symbols, draw.control-circuit]
related: [draw.typical-circuits, draw.hvac-schematic, sens.signals, ts.method]
tags: [电气原理图, 安装接线图, 端子排图, 线号管, 查线技巧]
safety: low
---
`,Je=`---
title: Sinusoidal AC — Amplitude, Frequency, Phase, RMS & Peak
summary: A sine wave is locked by Amplitude, Frequency/Angular Freq, and Initial Phase; 230 V / 400 V RMS mains charge inverter DC buses up to √2 peak (325 V / 566 V DC).
---
`,$e=`---
id: fund.ac
title: 正弦交流电：三要素、有效值与峰值
summary: 最大值、角频率（或频率）、初相角唯一确定正弦波；有效值220V对应峰值311V，是变频直流母线电压的源头。
level: 1
prereqs: [fund.potential, fund.ohm]
related: [fund.rlc, fund.three-phase, inv.rectifier, inv.dc-bus, meter.digital-multimeter]
tags: [正弦交流电, 三要素, 有效值, 峰值, 工频50Hz]
safety: low
---
`,en=`---
title: Conductor Colour Codes (NZ AS/NZS 3000 vs IEC & GB)
summary: Spot deadly colour reversals between NZ/AU (Blue = Phase L3, Black = Neutral!) vs European/GB wiring—treat every colour as a clue until proved dead!
---
`,nn=`---
id: fund.color-codes
title: 导线颜色标识
summary: 国标交流三相黄绿红、零线淡蓝、保护接地黄绿双色，直流正棕负蓝；老旧与进口设备严禁凭颜色盲断带电与否。
level: 1
prereqs: [fund.three-phase]
related: [safe.earthing-systems, safe.loto, sens.signals]
tags: [导线颜色, 黄绿红, 黄绿双色, 正棕负蓝, AS/NZS3000]
safety: high
---
`,tn=`---
title: Ohm’s Law & Loaded Volt-Drop Diagnostics
summary: Use I = U/R off-line to check heaters & shorts, and P = I²R loaded volt-drop across closed switches to nail burnt lugs & contactors fast.
---
`,rn=`---
id: fund.ohm
title: 欧姆定律与测量中的应用
summary: U=IR 与 P=I²R 是现场排故的手术刀：带电用压降法揪出虚接发热，断电用电阻法判开路短路。
level: 1
prereqs: [fund.potential]
related: [fund.ac, comp.csr, ctrl.contactor, meter.digital-multimeter, ts.method]
tags: [欧姆定律, 焦耳定律, 压降法, 接触电阻, 串联分压]
safety: low
---
`,sn=`---
title: Electric Potential, Voltage & EMF
summary: Potential depends on your chosen 0 V reference, Voltage is the invariant difference between two points, and EMF lifts charge inside the power source.
---
`,an=`---
id: fund.potential
title: 电位、电压与电动势
summary: 电位是相对参考点的电势高低，电压是两点间与参考点无关的电位差，电动势在电源内部从负极指向正极。
level: 1
prereqs: []
related: [fund.ohm, sens.signals, safe.earthing-systems, meter.digital-multimeter]
tags: [电位, 电压, 电动势, 参考点, 对地电压]
safety: low
---
`,on=`---
title: Real Power (kW), Reactive Power (kvar), Apparent Power (kVA) & Power Factor
summary: Real power P (W) does cooling work, Reactive power Q (var) sustains magnetic fields, Apparent power S (VA) sizes feeders, and cosφ = P/S tracks efficiency of capacity use.
---
`,ln=`---
id: fund.power-factor
title: 有功、无功、视在功率与功率因数
summary: 有功P真做功发热（W），无功Q往返建磁场电场（var），视在S是供电总容量（VA），cosφ=P/S衡量利用率。
level: 1
prereqs: [fund.ac, fund.rlc]
related: [inv.pfc, motor.rotating-field, fund.three-phase]
tags: [有功功率, 无功功率, 视在功率, 功率因数, 电感镇流器]
safety: none
---
`,cn=`---
title: R, L & C Behaviour in AC vs DC Circuits
summary: Inductors pass DC easily while choking AC (I lags 90°); capacitors block steady DC while passing AC (I leads 90°)—driving motor phase shift and V/f drives.
---
`,mn=`---
id: fund.rlc
title: 电阻、电感、电容在交直流中的表现
summary: 电容隔直通交（电流超前90°），电感通直阻交（电流滞后90°）；RLC串联看感抗与容抗谁大。
level: 1
prereqs: [fund.ohm, fund.ac]
related: [fund.power-factor, motor.single-phase-psc, comp.capacitors, inv.dc-bus]
tags: [电阻, 电感, 电容, 感抗, 容抗, 相位差]
safety: low
---
`,dn=`---
title: Three-Phase Power — Star (Y), Delta (Δ) & √3 Line Power
summary: Balanced 120° phases cancel to zero at the star point (why 3-ph motors skip Neutral!); line volts lead phase volts by 30° (√3 × UP), and P = √3·UL·IL·cosφ holds for both Y and Δ.
---
`,pn=`---
id: fund.three-phase
title: 三相电：星形、三角形与三相功率
summary: 三相对称电动势互差120°相量和为零；星接线压等于√3倍相压且超前30°，三相总有功功率恒为√3·UL·IL·cosφ。
level: 1
prereqs: [fund.ac, fund.power-factor]
related: [fund.color-codes, motor.rotating-field, motor.starting, safe.earthing-systems]
tags: [三相电, 星形接法, 三角形接法, 线电压, 相电压, 三相功率]
safety: low
---
`,un=`---
title: Inverter HVAC Electrical Architecture (5-Stage Power Train & SMPS Rails)
summary: Trace the 5-stage AC–DC–AC chain (EMI/MOV → Pre-Charge & Rectifier → PFC → DC Bus → IPM) plus +15 V / +12 V / +5 V SMPS rails and hot-ground traps.
---
`,_n=`---
id: inv.architecture
title: 变频空调电控架构
summary: 梳理变频外机“滤波—整流—PFC—直流母线—IPM逆变”五站强电链与开关电源、主控通讯弱电系统。
level: 2
prereqs: [fund.ac]
related: [inv.rectifier, inv.pfc, inv.dc-bus, inv.ipm, inv.eev, sens.unit-comm]
tags: [变频空调, 交直交变频, 开关电源, 电控架构, 强弱电隔离]
safety: high
---
`,gn=`---
title: DC Bus & Bulk Electrolytic Capacitors (Series Balancing & Pre-Charge Relays)
summary: Understand parallel vs series-balanced 400/450 V electrolytics, pre-charge PTC/bypass relay faults, fake ADC bus alarms, and verified < 36 V / 0 V discharge before probing.
---
`,hn=`---
id: inv.dc-bus
title: 直流母线与电解电容
summary: 解析直流母线储能电容串并联、上电预充电限流与旁路继电器时序、母线采样及断电残余高压放电确认规程。
level: 2
prereqs: [fund.rlc, inv.rectifier, inv.pfc]
related: [inv.architecture, inv.ipm, safe.capacitor-discharge, safe.loto, meter.digital-multimeter, ts.inverter-protect]
tags: [直流母线, 电解电容, 预充电电路, 旁路继电器, 电容放电]
safety: high
---
`,vn=`---
title: Electronic Expansion Valves (5-Wire & 6-Wire Stepper EEVs)
summary: A 4-phase 12 V DC stepper turns needle position via micro-steps—find Common (1× vs 2× ohms) on 5/6-wire plugs, verify 500-step boot-zeroing, and NEVER dent the thin stainless stator sleeve!
---
`,fn=`---
id: inv.eev
title: 电子膨胀阀
summary: 四相永磁步进电机带动针阀微米级调节冷媒流量，掌握5线与6线绕组阻值规律、上电归零听声法及卡阀排故。
level: 2
prereqs: [inv.architecture]
related: [ctrl.solenoid-valve, sens.ntc, sens.pressure-transducer, bas.vrf, meter.digital-multimeter, ts.no-heating]
tags: [电子膨胀阀, EEV, 步进电机, 过热度控制, 线圈阻值]
safety: low
---
`,yn=`---
title: IPM Inverter Modules & 6-Diode Static Testing
summary: Six IGBTs + freewheel diodes synthesize PWM variable speed; bleed DC bus < 5 V, unplug U/V/W leads, run the 6-step diode test (0.35–0.65 V symmetric), and check the 5 real causes behind "IPM Fault"!
---
`,bn=`---
id: inv.ipm
title: IPM 模块与逆变
summary: 六只 IGBT 经 PWM 逆变驱动变频压缩机，掌握拔线六步续流管对称测法与“IPM保护报警”的五大真因排查。
level: 2
prereqs: [motor.speed-control, inv.dc-bus]
related: [comp.overview, comp.winding-test, motor.ec, meter.megger, ts.inverter-protect, safe.capacitor-discharge]
tags: [IPM模块, 三相逆变, PWM调制, 自举电容, 模块保护]
safety: high
---
`,wn=`---
title: Power Factor Correction (Passive Reactor vs Active Boost PFC to ~380 V)
summary: Eliminate narrow harmonic charging spikes from plain bridge rectifiers—compare passive iron reactors (~0.8 PF) against Active Boost PFC raising 1-phase DC buses from ~325 V up to ~380–395 V under load.
---
`,Cn=`---
id: inv.pfc
title: PFC 功率因数校正
summary: 消除整流滤波尖峰电流与三次谐波，区分无源电抗器 PFC 与将单相母线升压至约380V的有源 PFC。
level: 3
prereqs: [fund.power-factor, inv.rectifier]
related: [inv.dc-bus, inv.ipm, fund.rlc, ts.inverter-protect, ts.trip-on-power]
tags: [PFC, 功率因数校正, 谐波电流, Boost升压, 电抗器]
safety: high
---
`,Sn=`---
title: Bridge Rectifiers & Capacitor Filtering (4-Diode vs 6-Diode)
summary: Four diodes (1-phase) or six diodes (3-phase) flip AC waves unidirectionally while bulk caps charge to √2 RMS peak—run the 4-step diode test safely off-line!
---
`,Pn=`---
id: inv.rectifier
title: 整流与滤波
summary: 四只或六只二极管将交流电翻折成单向脉动直流，经滤波电容充至波峰建立单相311V、三相537V直流母线。
level: 2
prereqs: [fund.ac, inv.architecture]
related: [fund.three-phase, inv.pfc, inv.dc-bus, prot.fuse, meter.digital-multimeter, ts.trip-on-power]
tags: [桥式整流, 滤波电容, 整流桥测量, 直流母线电压, 脉动直流]
safety: high
---
`,Rn=`---
title: Clamp Meters (CT vs Hall-Effect)
summary: Use CT jaws for AC only and Hall-effect jaws (zeroed in air) for DC/AC; clamp ONE phase core for load amps, or wrap L+N together to catch residual earth leakage.
---
`,Tn=`---
id: meter.clamp
title: 钳形电流表
summary: 互感器式钳口测交流、霍尔式交直流两用；每次只钳单根相线测运行与启动浪涌电流，火零同钳专抓漏电流。
level: 1
prereqs: [meter.digital-multimeter]
related: [prot.rcd, motor.nameplate, comp.capacitors, ts.method]
tags: [钳形电流表, 电流互感器, 霍尔传感器, 单根导线, 漏电流测量, 启动浪涌电流]
safety: low
---
`,Vn=`---
title: Digital Multimeter (DMM)
summary: Master AC/DC volts, ohms, continuity, diode test, capacitance, True-RMS, and LoZ ghost-voltage checking without blowing HRC fuses.
---
`,An=`---
id: meter.digital-multimeter
title: 数字万用表
summary: 掌握交直流电压、电阻、蜂鸣、二极管、电容微法档用法，理解真有效值与低阻抗 LoZ 档消除感应假电压原理。
level: 1
prereqs: [fund.ohm, fund.ac]
related: [meter.clamp, meter.megger, meter.safety-cat, comp.capacitors]
tags: [数字万用表, 电容档, 真有效值, LoZ低阻抗, 感应电压, 误操作防烧]
safety: high
---
`,Dn=`---
title: Megger Insulation Resistance (IR) Testing
summary: Define test voltage, duration, and isolation boundaries—an IR number without disconnection scope never certifies plant safe.
---
`,kn=`---
id: meter.megger
title: 兆欧表（绝缘电阻测试）
summary: 用绝缘电阻测试理解泄漏路径、测量边界与储能风险。测试电压和判据须按对象确认。
level: 1
prereqs: [fund.ohm, motor.insulation]
related: [comp.winding-test, safe.capacitor-discharge, safe.loto, inv.ipm, ts.trip-on-power]
tags: [兆欧表, 摇表, 绝缘电阻, 500V测试, 前后双放电, 碰壳接地]
safety: high
---
`,qn=`---
title: Meter Safety Categories (CAT II–IV) & Proving Units
summary: Decode IEC 61010 CAT II/III/IV transient impulse ratings, HRC ceramic fuses, 4 mm probe guards, and mandatory Prove-Test-Prove checks.
---
`,Mn=`---
id: meter.safety-cat
title: 仪表安全等级与正确使用
summary: 读懂 IEC 61010 测量类别 CAT II/III/IV 分级，配齐快熔保险与护指表笔，严守验表三步法。
level: 1
prereqs: [fund.ac, meter.digital-multimeter]
related: [safe.loto, meter.clamp, meter.megger]
tags: [仪表安全等级, CAT等级, 瞬态过电压, HRC保险管, 验表三步法]
safety: high
---
`,En=`---
title: Diagnostic Cost Gradient & Irreversible Red Lines
summary: Work strictly from zero-cost non-invasive checks up to invasive brazing—never tweak factory TXVs, jumper cutouts, or vent refrigerant.
---
`,In=`---
id: mind.cost-irreversible-gate
title: 测量成本梯度与不可逆操作红线
summary: 严格按耗时与风险梯度递进排查，严禁盲目动膨胀阀调杆、短接保护或放氟。
level: 2
prereqs: [mind.three-realms-cut, safe.loto]
related: [mind.five-senses-30s, safe.loto, craft.recovery-charging, ref.txv-eev, ctrl.pressure-switch, ts.method]
tags: [成本梯度, 不可逆红线, 禁止短接, 禁拧膨胀阀]
safety: high
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Diagnostic Cost 排故成本, Irreversible Action 不可逆操作, Jumper Bypass 短接旁路, Factory Setting 出厂设定]
---
`,Fn=`---
title: Four-Corner Energy Cross-Verification (Catching Lying Sensors)
summary: Cross-check gauges, independent pipe clamps, motor amps, and air/water ΔT together so drifted sensors never trick you.
---
`,Ln=`---
id: mind.cross-verify
title: 四角能量守恒交叉验真：拆穿传感器假报警
summary: 用压力、管温、运行电流与水/风温差四角互锁验真，专治漂移传感器误报。
level: 2
prereqs: [mind.three-realms-cut]
related: [sens.ntc, sens.pressure-transducer, ref.sh-sc-matrix, chiller.approach-temp, chiller.oem-alarms, meter.clamp]
tags: [交叉验真, 能量守恒, 传感器漂移, 假报警]
safety: low
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Cross-Verification 交叉验真, Sensor Drift 传感器漂移, Plausibility Check 合理性校验, Heat Balance 热平衡]
---
`,Bn=`---
title: First 30 Seconds on Site (Safe Reconnaissance)
summary: Clear safety boundaries from the safe zone first; log observations separate from guesses, never sniff leaks or judge pipe temps by bare hand.
---
`,On=`---
id: mind.five-senses-30s
title: 五感前哨 30 秒：未掏仪表先判半壁江山
summary: 先在安全区确认报警和授权。看异常、听变化、查趋势，用仪表验证，不用手试温或靠嗅觉检漏。
level: 1
prereqs: []
related: [mind.three-realms-cut, mind.cost-irreversible-gate, ref.sh-sc-matrix, ref.non-condensables, ref.compressor-mech, ts.method]
tags: [现场初查, 停工条件, 温度探头, 交叉验证]
safety: high
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Discharge Line 排气管, Suction Line 吸气管, Liquid Line 液管, Slugging 液击]
---
`,zn=`---
title: Half-Split Method (Catch 16 Series Cutouts in 4 Probes)
summary: Clip black lead firmly to Common (0 V/N) and split series control chains at midpoint—4 probes isolate any break cleanly in 30 seconds.
---
`,Nn=`---
id: mind.half-split-search
title: 二分法切中点：4 笔锁定 20 个串联保护断口
summary: 黑表笔钉死公共端，红表笔直切串联保护链中点，用对数折半 4 笔定位断路开关。
level: 1
prereqs: [draw.control-circuit]
related: [ts.method, draw.hvac-schematic, ctrl.pressure-switch, ctrl.thermal-relay, meter.digital-multimeter, safe.loto]
tags: [二分法, 控制回路, 电压法, 安全保护链]
safety: high
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Binary Search 二分法, Safety Chain 安全保护链, Common Neutral 公共零线, Voltage Drop 跨接压降]
---
`,Hn=`---
title: Murderer vs Victim (Root-Cause Analysis Beyond Part-Swapping)
summary: Burnt contactors and compressors are 90% victims—hunt down the second-order killer or watch brand-new parts burn out days later.
---
`,Wn=`---
id: mind.murderer-vs-victim
title: 替罪羊 vs 真凶二阶追凶：拒绝沦为换件工
summary: 损坏的压缩机和接触器多是受害者，必须追查二阶真凶防止新件二次烧毁。
level: 2
prereqs: [mind.cross-verify]
related: [comp.winding-test, ctrl.contactor, comp.capacitors, ref.oil-return, ref.non-condensables, ts.method]
tags: [根因分析, 二阶追凶, 替罪羊, 返修预防]
safety: high
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Root Cause Analysis 根因分析, Repeat Failure 二次损坏, Contactor Welding 触点粘连, Acid Burnout 酸性烧毁]
---
`,xn=`---
title: Air/Water → Electrical → Gas Three-Realms Order
summary: Keep Air & Water first, Electrical & Controls second, and Gas last—ending the bad habit of blindly adding refrigerant.
---
`,Un=`---
id: mind.three-realms-cut
title: 风/水 → 电 → 氟三界切割铁律
summary: 坚守风水先行、电气居中、冷媒压轴的三界切割顺序，杜绝盲目加氟的行业通病。
level: 1
prereqs: [mind.five-senses-30s]
related: [mind.cross-verify, mind.cost-irreversible-gate, chiller.hydronics-flow, bas.pumps-towers, ref.sh-sc-matrix, ts.method]
tags: [三界切割, 排故顺序, 负荷侧优先, 严禁盲目加氟]
safety: low
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Airflow 风量, Water Flow 水流量, Heat Rejection 排热, Refrigerant Charge 冷媒充注量]
---
`,Gn=`---
title: Capacitor-Start Motors (CSIR & CSCR)
summary: High-µF electrolytic start capacitors deliver ~3× breakaway torque and MUST drop out inside 1–3 seconds via relay or centrifugal switch before exploding—CSCR combines start + run caps.
---
`,Kn=`---
id: motor.cap-start
title: 电容启动电机（CSIR 与 CSCR）
summary: 大容量电解启动电容提供3倍强启动转矩，转起来后必须由继电器或离心开关瞬间切出，否则数秒炸裂；CSCR兼顾双电容优势。
level: 2
prereqs: [motor.single-phase-psc]
related: [comp.csr, comp.start-devices, comp.capacitors, ts.compressor-hum]
tags: [电容启动电机, CSIR, CSCR, 启动电容, 离心开关, 硬启动器]
safety: high
---
`,Zn=`---
title: EC & Brushless DC Motors (Commercial 0–10 V vs 5-Wire Inverter Fans)
summary: Permanent-magnet rotors + built-in electronic commutation cut part-load fan energy 30–60%—split commercial 230/400 V + 0–10 V EC fans from 5-wire 325 V DC split fans!
---
`,Yn=`---
id: motor.ec
title: EC 电机（电子换向直流无刷电机）
summary: 永磁转子配内置电子换向驱动板，低速半载效率远超交流电机；严禁按交流抽头电机通220V或纯量电阻判好坏。
level: 2
prereqs: [motor.rotating-field]
related: [motor.single-phase-psc, inv.dc-bus, sens.signals, bas.fcu, ts.outdoor-fan]
tags: [EC电机, 直流无刷电机, BLDC, 0-10V调速, 五线直流风机]
safety: high
---
`,Xn=`---
title: Motor Insulation Structure & Thermal Classes (B, F & H)
summary: Three insulation barriers (to-earth, phase-to-phase, turn-to-turn) guard stator life; crossing thermal limits (B 130 °C, F 155 °C, H 180 °C) halves lifespan every 8–10 K.
---
`,jn=`---
id: motor.insulation
title: 电机绝缘结构与绝缘等级
summary: 对地、相间、匝间三道绝缘防线守住定子寿命；按热分级 Y/A/E/B/F/H 限定最高允许温度，超温受潮即加速击穿。
level: 2
prereqs: [fund.ohm, motor.rotating-field]
related: [comp.winding-test, meter.megger, prot.rcd, prot.breaker]
tags: [对地绝缘, 相间绝缘, 匝间绝缘, 绝缘等级, 电机过热]
safety: low
---
`,Qn=`---
title: Motor Nameplates, 6-Stud Terminal Boxes & Compressor RLA / LRA
summary: Read shaft kW vs FLC, wire Star horizontally or Delta vertically across 6 staggered studs (removing all links for Y–Δ!), and use RLA / MCC / LRA on compressor tags.
---
`,Jn=`---
id: motor.nameplate
title: 电机铭牌与接线盒
summary: 读懂额定轴功率、效率、绝缘与IP等级；六桩头横连成星、竖连成角，压缩机认准 RLA 与 LRA。
level: 1
prereqs: [fund.three-phase, motor.rotating-field, motor.slip]
related: [motor.starting, motor.insulation, comp.overview, ctrl.thermal-relay]
tags: [电机铭牌, 接线盒, 星形接法, 三角形接法, RLA, LRA]
safety: low
---
`,$n=`---
title: Phase Rotation, Reversing & Anti-Reverse Rules
summary: Swap ANY TWO supply phases to reverse a 3-phase motor (rolling all three keeps direction identical!), lock phase rotation on scroll compressors, and wait for 0 RPM before reversing!
---
`,et=`---
id: motor.reversing
title: 正反转、相序与防反接
summary: 三相电源任意对调两相即反转；涡旋压缩机严禁反转必须配相序保护，电机未完全停稳严禁直接反向接通。
level: 2
prereqs: [fund.three-phase, motor.rotating-field]
related: [motor.slip, ctrl.contactor, ctrl.relay, draw.typical-circuits, bas.chiller]
tags: [正反转, 相序保护, 涡旋压缩机, 互锁, 逆风启动]
safety: high
---
`,nt=`---
title: Rotating Magnetic Field, Poles & Synchronous Speed (n0 = 60f/p)
summary: Balanced 3-phase currents create a steady rotating air-gap field turning at n0 = 60f/p (3000/1500/1000/750 RPM @ 50 Hz)—watch pole count (4) vs pole pairs (p = 2)!
---
`,tt=`---
id: motor.rotating-field
title: 旋转磁场、极数与同步转速
summary: 三相绕组通入三相电流，在气隙里合成旋转磁场；同步转速 n0=60f/p，极对数越多转得越慢。
level: 1
prereqs: [fund.three-phase]
related: [motor.slip, motor.reversing, motor.speed-control, motor.nameplate, fund.ac]
tags: [三相异步电机, 旋转磁场, 同步转速, 极对数, 左手定则]
safety: low
---
`,rt=`---
title: Single-Phase PSC Motors & Multi-Speed FCU Fans
summary: Single-phase stator coils make zero starting torque until a series polypropylene run capacitor shifts Auxiliary winding current ~90° ahead of Main—never energize two FCU speed taps together!
---
`,st=`---
id: motor.single-phase-psc
title: 单相 PSC 电机（永久分相电容电机）
summary: 单相电流只有脉振磁场无启动转矩；靠空间差90°的主副绕组加运行电容移相产生旋转磁场，广泛用于风机盘管与定速外机。
level: 2
prereqs: [fund.rlc, motor.rotating-field]
related: [motor.cap-start, comp.csr, comp.capacitors, bas.fcu, ts.outdoor-fan]
tags: [单相电机, PSC电机, 主副绕组, 运行电容, 多速抽头]
safety: high
---
`,at=`---
title: Slip (s) & Induction Motor Load / Stall Behaviour
summary: Rotors must trail synchronous speed slightly to cut flux and build torque; s = (n0 - n) / n0 gauges mechanical load, brownout overheating, and locked-rotor LRA burnouts.
---
`,it=`---
id: motor.slip
title: 转差率与异步电机运行特性
summary: 转子必须比旋转磁场慢一点才能切割磁感线产生转矩；转差率 s=(n0-n)/n0 直接反映负载轻重与堵转风险。
level: 1
prereqs: [motor.rotating-field]
related: [motor.speed-control, motor.starting, comp.overload, ctrl.thermal-relay]
tags: [转差率, 异步电动机, 堵转电流, 反电动势, 机械特性]
safety: low
---
`,ot=`---
title: External-Bypass Soft Starters — Why LCD Reads "Bypass 0 A" While Door Meters Read 95 A
summary: Understand why external-bypass soft starters (KM + FR) shunt steady current past internal CTs so LCDs show 0 A—move your clamp meter below FR1 and NEVER dial FR up!
---
`,lt=`---
id: motor.soft-starter-bypass
title: 外置旁路软启动器深解：为何运行屏显“旁路 0A”门表却有 95A
summary: 透视水泵外置旁路软启动柜的晶闸管爬坡与旁路接触器切换原理，破解“屏显 0A 门表 95A”现场错觉，对比冷冻变频与冷却软启选型铁律。
level: 2
prereqs: [motor.starting, ctrl.contactor, ctrl.thermal-relay, meter.clamp]
related: [draw.vfd-pump-clone-law, bas.pumps-towers, chiller.hydronics-flow, mind.cross-verify]
tags: [软启动器, 外置旁路接触器, 限流起动, 冷却水泵, 旁路0A, 热继电器保护]
safety: high
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Soft Starter 软启动器, External Bypass Contactor 外置旁路接触器, Current Limit Start 限流起动, Thyristor / SCR 晶闸管, Water Hammer 水锤]
---
`,ct=`---
title: Induction Motor Speed Control (VSD V/f, Pole-Changing & Affinity Cube Law)
summary: From n = (60f/p)·(1-s), only VSD frequency (f), cage-only pole-changing (p), or slip (s) control speed; keep V/f constant below 50 Hz, guard OV regen on rapid ramps, and mind pump cube-law limits!
---
`,mt=`---
id: motor.speed-control
title: 异步电机调速
summary: 从 n=60f/p·(1-s) 推演出变频、变极、变转差率三条调速路；风机水泵变频靠立方律省下巨额电费。
level: 2
prereqs: [motor.rotating-field, motor.slip]
related: [inv.architecture, inv.ipm, bas.pumps-towers]
tags: [电机调速, 变频调速, 变极调速, 相似定律, 再生制动]
safety: low
---
`,dt=`---
title: Direct-On-Line (DOL) vs Reduced-Voltage Starting (Y–Δ, Autotransformer & Soft Start)
summary: DOL locked-rotor starts pull 5–7× FLC; Star–Delta cuts BOTH line amps and torque down to 1/3 (requiring 400 V Δ motors unloaded!), while autotransformers give k² scaling on 3 leads.
---
`,pt=`---
id: motor.starting
title: 直接启动与降压启动
summary: 笼型电机直启电流达5～7倍；大电机借星三角（电流转矩双降1/3）、自耦变压器、软启动或变频器限制电网冲击。
level: 2
prereqs: [fund.three-phase, motor.rotating-field, motor.slip]
related: [motor.nameplate, draw.typical-circuits, prot.breaker, bas.chiller]
tags: [直接启动, 降压启动, 星三角启动, 自耦变压器启动, 轻载启动]
safety: low
---
`,ut=`---
title: Low-Voltage Circuit Breakers (MCB, MCCB & ACB)
summary: Thermal inverse-time bimetal guards overload while magnetic instantaneous trip clears shorts—size Type D / 8–15× FLC past compressor inrush and check Zs sensitivity.
---
`,_t=`---
id: prot.breaker
title: 低压断路器
summary: 集热脱扣反时限过载保护与电磁脱扣瞬时短路保护于一体；压缩机须躲启动流并校验末端灵敏度。
level: 2
prereqs: [motor.starting]
related: [ctrl.thermal-relay, prot.fuse, prot.rcd, safe.wire-sizing, ts.trip-on-power]
tags: [断路器, 空气开关, 脱扣曲线, 热脱扣, 电磁脱扣, 灵敏度校验]
safety: high
---
`,gt=`---
title: Fuses (Time-Current Curve, M-Effect & Neutral Prohibition)
summary: Fuses melt on I²Rt overcurrent, quench arcs via voltage-rated sand cartridges, protect motors ONLY against shorts (1.5–2.5× In), and NEVER go in Neutral/PEN lines!
---
`,ht=`---
id: prot.fuse
title: 熔断器
summary: 利用焦耳热熔断自身切断短路电流；掌握安秒特性、冶金效应、电机选型公式与零线禁装红线。
level: 2
prereqs: [prot.overview]
related: [ctrl.thermal-relay, prot.breaker, prot.isolator, safe.earthing-systems, fund.three-phase]
tags: [熔断器, 保险丝, 安秒特性, 冶金效应, 短路保护, 断零事故]
safety: high
---
`,vt=`---
title: Isolators, Knife Switches & Weatherproof Rotary Switches
summary: Isolators provide visible, lockable off-load disconnection—wire line-in at TOP stationary jaw, fit AC-23A IP66 isolators beside rooftop plant, and prove dead past snapped spindles.
---
`,ft=`---
id: prot.isolator
title: 刀开关、隔离开关与组合开关
summary: 隔离开关专为检修提供可靠物理断口，不宜带大负荷拉合；严守上进下出、上合下分与外机上锁规程。
level: 2
prereqs: [prot.overview]
related: [safe.loto, prot.fuse, prot.breaker, ctrl.contactor]
tags: [隔离开关, 刀开关, 组合开关, 铁壳开关, 上锁挂牌, 防水隔离开关]
safety: high
---
`,yt=`---
title: Power Distribution Gear vs Control Gear
summary: Separate mains protection & isolation gear (QF, QS, FU) from frequent motor switching gear (KM, KA, FR)—and trim oxidized conductors before re-landing hot lugs.
---
`,bt=`---
id: prot.overview
title: 配电电器与控制电器
summary: 按一次配电保护与二次频繁控制划分低压电器，掌握桩头虚接与过载发热根源及选型原则。
level: 1
prereqs: [fund.ohm]
related: [prot.isolator, prot.fuse, prot.breaker, ctrl.contactor]
tags: [低压电器, 配电电器, 控制电器, 接触电阻, 温升, 选型原则]
safety: low
---
`,wt=`---
title: Residual Current Devices (RCD / RCBO & Type A/F/B)
summary: Zero-sequence CTs sum Active & Neutral vectors—keep PE outside the toroid, never bond N–PE downstream, protect people at ≤ 30 mA / 0.1 s, and pick Type A/F/B for VSDs!
---
`,Ct=`---
id: prot.rcd
title: 剩余电流保护器（漏电保护器）
summary: 零序互感器监测进出电流矢量和；严守PE不穿环、N不重复接地、30mA人身保护及变频选型。
level: 2
prereqs: [prot.breaker]
related: [safe.earthing-systems, safe.protective-earthing, inv.architecture, meter.clamp, ts.trip-on-power, bas.vrf]
tags: [漏电保护器, RCD, RCBO, 零序电流互感器, 变频空调, B型RCD]
safety: high
---
`,St=`---
title: Commercial Compressors — Scroll, Semi-Hermetic Piston, Twin-Screw & Maglev
summary: Know each compressor’s mechanical weak spot—backwards scrolls screech dry, pistons shatter reed valves on liquid slugging, twin-screws rely on oil slide valves, and oil-free maglevs MUST NOT suffer hot mains drops!
---
`,Pt=`---
id: ref.compressor-mech
title: 涡旋、半封闭活塞、螺杆与磁悬浮机械结构及液击抱轴
summary: 对比四大商用压缩机压缩机构与卸载方式，掌握逆相啸叫、阀片串气与液击抱轴辨识。
level: 2
prereqs: [ref.ph-cycle, comp.overview]
related: [comp.overview, comp.crankcase-heater, motor.reversing, chiller.screw-capacity-oil, ref.oil-return]
tags: [涡旋压缩机, 半封闭活塞, 螺杆压缩机, 磁悬浮轴承]
safety: high
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Scroll Compressor 涡旋压缩机, Semi-Hermetic Reciprocating 半封闭活塞, Twin-Screw Slide Valve 双螺杆滑阀, Magnetic Bearing 磁悬浮无油]
---
`,Rt=`---
title: Discharge Temperature — Drivers, Safe Red Lines & Discharge Superheat (DSH)
summary: Four factors govern discharge temperature (Suction Temp, Compression Ratio, Gas Exponent k, and Cooling); track DSH = Td - SCT across seasons (flagging fatal < 15 K floodback or > 55 K overheat!).
---
`,Tt=`---
id: ref.discharge-temp
title: 排气温度（Discharge Temp）：决定因素、正常红线与高低异常排故
summary: 拆透决定压缩机排气温度的四大物理因素、R22/R134a/R410A/R32 正常红线与排气过热度判法，一眼排查排气过高与致命回液过低。
level: 1
prereqs: [ref.heat-pt, ref.sh-sc-matrix]
related: [ref.compressor-mech, ref.non-condensables, chiller.approach-temp, chiller.cooling-tower-temps, chiller.screw-capacity-oil]
tags: [排气温度, 排气过热度, 压缩比, 排气超温, 压缩机回液]
safety: high
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Discharge Temperature 排气温度, Discharge Superheat 排气过热度, Compression Ratio 压缩比, Liquid Floodback 回液稀释, Oil Breakdown 冷冻油碳化]
---
`,Vt=`---
title: Sensible vs Latent Heat & Saturated Pressure–Temperature (P–T) Law
summary: Cooling relies 100× more on boiling latent heat than sensible rise; inside two-phase coils, Pressure locks Saturation Temperature 1-to-1 (SST / SCT)—always read gauges in °C saturation, not just raw MPa!
---
`,At=`---
id: ref.heat-pt
title: 显热、潜热与冷媒饱和压力—温度铁律
summary: 制冷量主要靠潜热搬运，气液共存区压力与饱和温度一一锁定，是现场读表根基。
level: 1
prereqs: []
related: [ref.ph-cycle, ref.sh-sc-matrix, ref.discharge-temp, ref.non-condensables, ref.refrigerants-co2, sens.pressure-transducer]
tags: [显热潜热, 饱和压力温度, R22水机压力, 表压绝压, PT对照]
safety: low
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Sensible Heat 显热, Latent Heat 潜热, Saturation Temperature 饱和温度, Gauge Pressure 表压]
---
`,Dt=`---
title: Non-condensable gases and static pressure checks
summary: Review phase, temperature location and measurement uncertainty before interpreting elevated standing pressure. A 3 K example shows why the distinction matters.
---
`,kt=`---
id: ref.non-condensables
title: 不凝性气体（混空气）静态饱和温差判读
summary: 停机后压力偏高时，先核对冷媒状态、温度位置与仪表误差。用一个 3 K 的反例练习区分线索和结论。
level: 2
prereqs: [ref.heat-pt, ref.sh-sc-matrix]
related: [craft.deep-vacuum, craft.recovery-charging, ref.heat-pt, ref.sh-sc-matrix, chiller.approach-temp]
tags: [不凝性气体, 静态温压, 抽真空, 排气高温]
safety: high
tracks: [cn-2027, nz-2028]
priority: A
bilingualTerms: [Non-Condensable Gas 不凝性气体, Dalton Law 道尔顿分压定律, Static Pressure Check 静态压力核对, Subcooling Anomaly 假过冷]
---
`,qt=`---
title: POE Oil Moisture Acidification, Suction Riser Oil Traps & Oil-Loss Prevention
summary: Never mix MO vs POE/PVE oils, seal hygroscopic POE cans within 2 hours (moisture hydrolyzes to acid copper-plating!), build compact P-traps every 5–6 m rise, and enforce 6–12 h preheat!
---
`,Mt=`---
id: ref.oil-return
title: POE 冷冻油吸湿酸蚀、回油弯与跑油预防
summary: 分清冷冻油与冷媒互溶性、严防 POE 吸湿酸化镀铜，并按管径设计立管回油弯。
level: 2
prereqs: [ref.ph-cycle, comp.crankcase-heater]
related: [comp.crankcase-heater, craft.nitrogen-brazing, craft.deep-vacuum, chiller.screw-capacity-oil, coldchain.parallel-racks]
tags: [POE冷冻油, 吸湿酸化, 回油弯, 曲轴箱迁移]
safety: low
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Polyol Ester Oil 聚酯油POE, Oil Trap 回油弯, Copper Plating 镀铜现象, Acid Number 酸值]
---
`,Et=`---
title: Pressure–Enthalpy (lg P–h) Cycle & Energy Ledger
summary: Map the 4-process cycle (Compression → Condensation → Isenthalpic Expansion → Evaporation) on lg P–h charts to quantify subcooling gains and flash-gas capacity losses!
---
`,It=`---
id: ref.ph-cycle
title: 压焓图（lg P-h）四区演变与能量账本
summary: 用压焓图拆解压缩、冷凝、节流、蒸发四过程，量化过冷增益与闪发气体损失。
level: 2
prereqs: [ref.heat-pt]
related: [ref.sh-sc-matrix, ref.txv-eev, ref.oil-return, ref.compressor-mech, chiller.approach-temp]
tags: [压焓图, 四大部件, 闪发气体, COP能效]
safety: none
tracks: [cn-2027, nz-2028]
priority: A
bilingualTerms: [Pressure-Enthalpy Diagram 压焓图, Isenthalpic Expansion 等焓节流, Flash Gas 闪发气体, Coefficient of Performance 能效比]
---
`,Ft=`---
title: Zeotropic Glide Blends, R32 A2L Safety & Transcritical CO₂ Boundaries
summary: Always liquid-charge glide blends (re-weighing full charge after major leaks!), enforce spark-free A2L R32 procedures, and respect R744 (CO₂) 31.0 °C / 7.38 MPa critical & 0.518 MPa dry-ice triple points!
---
`,Lt=`---
id: ref.refrigerants-co2
title: 主流冷媒滑移充注、R32 防爆与跨临界 CO₂ 边界
summary: 掌握非共沸冷媒温度滑移与液相充注、A2L 微燃防爆红线及 R744 跨临界高压工况。
level: 2
prereqs: [ref.heat-pt, safe.hazardous-areas]
related: [coldchain.co2-booster-nz, craft.recovery-charging, craft.pressure-test, safe.hazardous-areas, ref.heat-pt]
tags: [温度滑移, 液态充注, R32防爆, 跨临界二氧化碳]
safety: high
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Temperature Glide 温度滑移, Zeotropic Blend 非共沸混合冷媒, Transcritical Cycle 跨临界循环, A2L Mildly Flammable A2L微燃]
---
`,Bt=`---
title: Superheat (SH) × Subcooling (SC) 9-Cell Diagnostic Matrix
summary: Pair Suction Superheat (evaporator feed) with Liquid Subcooling (condenser charge) in the 3×3 matrix to split undercharge, restriction, floodback, and overcharge cleanly!
---
`,Ot=`---
id: ref.sh-sc-matrix
title: 过热度（SH）与过冷度（SC）九宫格定诊矩阵
summary: 精准测量吸气过热度与液管过冷度，用九宫格矩阵一秒区分缺氟、过充、堵塞与低负荷。
level: 2
prereqs: [ref.ph-cycle]
related: [ref.txv-eev, ref.non-condensables, mind.cross-verify, mind.three-realms-cut, chiller.approach-temp]
tags: [过热度, 过冷度, 九宫格诊断, 充注量判断]
safety: low
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Superheat 过热度, Subcooling 过冷度, TXV System 热力膨胀阀系统, Fixed Orifice 定孔径节流]
---
`,zt=`---
title: TXV Three-Force Balance, Sensing Bulbs & EEV Upgrade Diagnostics
summary: Balance P_bulb = P_evap + P_spring cleanly; fit external equalizers on distributor coils, clamp bulbs at 4/8 o’clock under insulation, and know when TXVs hunt vs EEVs!
---
`,Nt=`---
id: ref.txv-eev
title: 热力膨胀阀（TXV）三力平衡与电子膨胀阀（EEV）
summary: 吃透 TXV 感温包与外平衡三力博弈，掌握安装位置、测过热度及 EEV 步进排故。
level: 2
prereqs: [ref.sh-sc-matrix, inv.eev]
related: [inv.eev, ref.sh-sc-matrix, mind.cost-irreversible-gate, sens.ntc, sens.pressure-transducer]
tags: [热力膨胀阀, 外平衡管, 感温包安装, 电子膨胀阀]
safety: low
tracks: [cn-2027, nz-2028]
priority: S
bilingualTerms: [Thermostatic Expansion Valve 热力膨胀阀, External Equalizer 外平衡管, Sensing Bulb 感温包, Superheat Hunting 过热度振荡]
---
`,Ht=`---
title: Capacitor discharge and stored energy
summary: Use an offline RC model to explain stored energy, voltage decay, verification and rebound.
---
`,Wt=`---
id: safe.capacitor-discharge
title: 电容放电
summary: 断开电源不等于储能消失。用 RC 衰减和能量算例理解等待、验证与残压回升。
level: 1
prereqs: [fund.rlc, safe.loto]
related: [comp.capacitors, inv.dc-bus, meter.megger]
tags: [电容放电, 残余电压, 放电电阻, 变频母线放电, 无功柜放电]
safety: high
---
`,xt=`---
title: Earthing Systems (TN-C, TN-S, TN-C-S, TT, IT & NZ MEN)
summary: Decode IEC two-letter earthing codes, understand NZ MEN vs TN-S switchboards, and NEVER break or switch a combined PEN conductor.
---
`,Ut=`---
id: safe.earthing-systems
title: 接地系统：TN、TT、IT 与 MEN
summary: 破译配电接地字母密码，分清 TN-C/TN-S/TN-C-S、重复接地与新西兰 MEN，死守 PEN 不断开红线。
level: 2
prereqs: [fund.three-phase, fund.color-codes]
related: [safe.protective-earthing, prot.rcd, prot.fuse, safe.hazardous-areas]
tags: [接地系统, TN-S, TN-C-S, TT系统, IT系统, MEN系统, 重复接地]
safety: high
---
`,Gt=`---
title: Electric shock response
summary: Keep people clear, call 111 and check that the scene is safe before giving first aid.
---
`,Kt=`---
id: safe.first-aid
title: 触电急救
summary: 新西兰现场先阻止接触，从安全处呼叫 111。确认现场安全后评估反应和呼吸，按调度员和 AED 指引急救。
level: 1
prereqs: [fund.ohm]
related: [safe.loto, prot.rcd, safe.capacitor-discharge]
tags: [触电急救, 脱离电源, 高压触电红线, 心肺复苏CPR, AED除颤]
safety: high
---
`,Zt=`---
title: Hazardous Areas, Ex Ratings & Flammable Refrigerants (R32 / R290)
summary: Require TN-S 5-wire feeds in explosive zones, decode Ex markings, and enforce spark-free + deep-vacuum discipline on A2L/A3 refrigerants.
---
`,Yt=`---
id: safe.hazardous-areas
title: 爆炸危险场所供电与防爆电气
summary: 危险场所强制采用 TN-S 五线制供电，读懂 Ex 防爆标志，严守 R32 与 R290 可燃冷媒维修规程。
level: 2
prereqs: [safe.earthing-systems]
related: [comp.overview, ctrl.contactor, safe.loto]
tags: [爆炸危险场所, 三相五线制, 防爆电气, Ex标志, R32冷媒, R290冷媒]
safety: high
---
`,Xt=`---
title: Safe Isolation, LOTO & Prove–Test–Prove
summary: Identify energy sources, explain personal lockout, verify isolation and document handover.
---
`,jt=`---
id: safe.loto
title: 断电、验电与上锁挂牌
summary: 标出每一路危险能量，解释个人锁、验证隔离、验表复证和交接条件。
level: 1
prereqs: [prot.isolator, meter.safety-cat]
related: [safe.capacitor-discharge, ctrl.contactor, fund.color-codes]
tags: [上锁挂牌, LOTO, 验电三步法, Prove-Test-Prove, 验电器]
safety: high
---
`,Qt=`---
title: Protective Earthing, Fault-Loop Impedance (Zs) & Automatic Disconnection
summary: Separate earth electrodes, PE continuity, and Zs fault-loop impedance—one low earth-rod ohm value never proves automatic disconnection!
---
`,Jt=`---
id: safe.protective-earthing
title: 保护接地与接地电阻
summary: 把接地极、外壳到保护导体的连续性和故障回路分开看。读到一个低电阻值，不等于发生故障时能及时断电。
level: 1
prereqs: [fund.ohm, safe.earthing-systems]
related: [prot.rcd, comp.winding-test]
tags: [保护接地, 故障回路, 自动切断, 等电位联结, MEN]
safety: high
---
`,$t=`---
title: Extra-Low Voltage Safety (SELV, PELV & FELV)
summary: Understand ELV safety ceilings, 36 V / 24 V / 12 V inspection-lamp limits, and why isolated double-wound 24 V HVAC control differs from hazardous FELV PCB rails.
---
`,er=`---
id: safe.selv
title: 安全特低电压
summary: 特低电压限值是任何条件下两导体间最大电压上限；背熟安全电压五档与36V/24V/12V场所红线，理解暖通24V控制回路。
level: 1
prereqs: [fund.potential]
related: [ctrl.thermostat, sens.signals]
tags: [安全特低电压, SELV, PELV, 36V, 24V, 12V, 安全隔离变压器]
safety: low
---
`,nr=`---
title: Cable Sizing, Derating, Volt-Drop & Ib ≤ In ≤ Iz Coordination
summary: Apply insulation/grouping derating, check ≤ 5% voltage drop on long rooftop runs, and obey Ib ≤ In ≤ Iz protection coordination (plus NZ AS/NZS 3008 thermal insulation rule).
---
`,tr=`---
id: safe.wire-sizing
title: 线径与保护器选型
summary: 掌握导线载流量修正、长距离电压降≤5%校核及“Ib ≤ In ≤ Iz”断路器与线径黄金配合公式，附外机完整选型实例。
level: 2
prereqs: [fund.ohm, fund.three-phase, motor.nameplate, prot.breaker]
related: [prot.fuse, prot.rcd, safe.protective-earthing]
tags: [导线载流量, 线径选型, 电压降校核, MCA与MOP, 断路器配合]
safety: high
---
`,rr=`---
title: Modbus RTU Fundamentals (Registers, 40001 Offset & Word Swap)
summary: Single-master polling over RS-485—match baud/8E1-8N1/unique IDs (1–247), shift 40001→0 addresses by 1, catch 83 02 replies, and swap ABCD/CDAB 32-bit words!
---
`,sr=`---
id: sens.modbus
title: Modbus RTU 基础
summary: 运行在RS-485上的主从轮询协议；对接须统一串口参数与站号，化解功能码、偏移差1与字序坑。
level: 2
prereqs: [sens.rs485]
related: [bas.bacnet, bas.ddc, bas.plc, bas.chiller, bas.vrf]
tags: [Modbus, RTU, 主从轮询, 功能码, 寄存器地址, CRC校验]
safety: low
---
`,ar=`---
title: NTC Thermistors (R25, B-Value, 5 V Dividers & Water-Logged Drift)
summary: NTC resistance drops exponentially as temp climbs; match BOTH R25 (5/10/15/50 kΩ) AND B-value, ALWAYS unplug from PCBs before reading ohms, and suspect wet parallel shunts for "reads falsely warm" defrost failures!
---
`,ir=`---
id: sens.ntc
title: NTC 热敏电阻
summary: 阻值随温度升高呈指数下降的半导体探头；代换须同时匹配25℃标称阻值与B值，须拔插头离线测阻。
level: 2
prereqs: [fund.ohm, fund.potential]
related: [sens.pressure-transducer, sens.signals, ctrl.thermostat, inv.eev, ts.no-heating, meter.digital-multimeter]
tags: [NTC, 热敏电阻, 感温包, 标称阻值, B值, 分压电路]
safety: low
---
`,or=`---
title: Pressure Transducers (0.5–4.5 V Ratiometric vs 4–20 mA Loops)
summary: Convert pressure into 0.5–4.5 V (5 V supply) or 4–20 mA (24 V loop) live-zero signals; NEVER ohm-test transducers—cross-verify live volts against a calibrated gauge & check 5 V supply!
---
`,lr=`---
id: sens.pressure-transducer
title: 压力传感器
summary: 将冷媒或水风压力转换为0.5～4.5V电压或4～20mA电流，须挂机械压力表对照核验漂移。
level: 2
prereqs: [fund.potential, sens.ntc]
related: [ctrl.pressure-switch, sens.signals, inv.eev, bas.chiller, bas.vrf, meter.digital-multimeter]
tags: [压力传感器, 压力变送器, 比例电压, 4-20mA, 过热度, 漂移校验]
safety: low
---
`,cr=`---
title: RS-485 Physical Bus (Daisy-Chain, 120 Ω EOL & Single-End Shielding)
summary: Balanced differential twisted-pair rejects VSD noise across 1,200 m—strictly daisy-chain (no stars!), fit 120 Ω EOL ONLY at the two ends (~60 Ω dead), and earth shields at ONE end only!
---
`,mr=`---
id: sens.rs485
title: RS-485 总线
summary: 采用双绞屏蔽线差分传输的两线半双工总线；严守手拉手菊花链、首尾120Ω终端电阻与单端接地。
level: 2
prereqs: [fund.potential, sens.signals]
related: [sens.modbus, sens.unit-comm, bas.bacnet, bas.vrf, bas.ddc, meter.digital-multimeter]
tags: [RS-485, 差分信号, 菊花链, 终端电阻, 双绞屏蔽线, 现场总线]
safety: low
---
`,dr=`---
title: Digital & Analogue BMS Signals (DI / DO / AI / AO, Dry vs Wet Contacts & 4–20 mA)
summary: Define DI/DO/AI/AO strictly from the controller’s viewpoint, NEVER land 230 V wet contacts onto dry DDC inputs, and use 4–20 mA live-zero loops for noisy long runs!
---
`,pr=`---
id: sens.signals
title: 模拟量与开关量信号
summary: 厘清DI/DO/AI/AO点位与干湿接点界线，掌握0-10V与4-20mA活零点信号的选型与测法。
level: 2
prereqs: [fund.ohm, sens.ntc, sens.pressure-transducer]
related: [bas.ddc, bas.plc, bas.ahu, motor.ec, sens.rs485, safe.selv]
tags: [DI, DO, AI, AO, 干接点, 湿接点, 4-20mA, 0-10V]
safety: high
---
`,ur="---\ntitle: Split & VRF Indoor–Outdoor Comms (`L/N/S`, `P/Q/E` & `F1/F2`)\nsummary: Contrast 1-phase L/N/S non-isolated current loops against VRF isolated P/Q (RS-485) and non-polarized F1/F2 (16 V HBS)—read pulsing N–S DC volts and check dead outdoor boards FIRST!\n---\n",_r=`---
id: sens.unit-comm
title: 空调室内外机通讯
summary: 对比定频强电控制、变频分体机L/N/S电流环与多联机低压总线，掌握测N-S跳变电压定位故障。
level: 2
prereqs: [inv.architecture, sens.rs485]
related: [bas.vrf, ts.comm-error, inv.dc-bus, ctrl.reversing-valve, safe.loto, meter.digital-multimeter]
tags: [内外机通讯, 通讯故障, 电流环, 多联机总线, HBS, 变频分体机]
safety: high
---
`,gr=`---
title: Structured Troubleshooting Methodology
summary: Build an airtight Ask → Inspect → Half-Split → Measure routine, keeping live Volts/Amps tests strictly separate from dead Ohms/IR tests.
---
`,hr=`---
id: ts.method
title: 排故方法论
summary: 建立“先问再看后测、由外到内、分段二分”的系统排故思维，划清带电电压电流法与断电电阻绝缘法的安全界线。
level: 1
prereqs: [fund.ohm, draw.hvac-schematic, meter.digital-multimeter, meter.safety-cat]
related: [ts.compressor-hum, ts.outdoor-fan, ts.short-cycling, ts.contactor-chatter, ts.trip-on-power, ts.no-power]
tags: [排故方法论, 二分分段法, 电压法, 电阻法, 电流法, 安全界线]
safety: high
---
`;export{vt as $,xt as A,Wt as B,Ht as C,Nt as D,zt as E,Ot as F,Bt as G,Lt as H,Ft as I,It as J,Et as K,Mt as L,qt as M,kt as N,Dt as O,At as P,Vt as Q,Tt as R,Rt as S,Pt as T,St as U,Ct as V,wt as W,bt as X,yt as Y,ft as Z,hr as _,gr as a,on as a$,ht as a0,gt as a1,_t as a2,ut as a3,pt as a4,dt as a5,mt as a6,ct as a7,lt as a8,ot as a9,In as aA,En as aB,Mn as aC,qn as aD,kn as aE,Dn as aF,An as aG,Vn as aH,Tn as aI,Rn as aJ,Pn as aK,Sn as aL,Cn as aM,wn as aN,bn as aO,yn as aP,fn as aQ,vn as aR,hn as aS,gn as aT,_n as aU,un as aV,pn as aW,dn as aX,mn as aY,cn as aZ,ln as a_,it as aa,at as ab,st as ac,rt as ad,tt as ae,nt as af,et as ag,$n as ah,Jn as ai,Qn as aj,jn as ak,Xn as al,Yn as am,Zn as an,Kn as ao,Gn as ap,Un as aq,xn as ar,Wn as as,Hn as at,Nn as au,zn as av,On as aw,Bn as ax,Ln as ay,Fn as az,_r as b,j as b$,an as b0,sn as b1,rn as b2,tn as b3,nn as b4,en as b5,$e as b6,Je as b7,Qe as b8,je as b9,Se as bA,Ce as bB,we as bC,be as bD,ye as bE,fe as bF,ve as bG,he as bH,ge as bI,_e as bJ,ue as bK,pe as bL,de as bM,me as bN,ce as bO,le as bP,oe as bQ,ie as bR,ae as bS,se as bT,re as bU,te as bV,ne as bW,ee as bX,$ as bY,J as bZ,Q as b_,Xe as ba,Ye as bb,Ze as bc,Ke as bd,Ge as be,Ue as bf,xe as bg,We as bh,He as bi,Ne as bj,ze as bk,Oe as bl,Be as bm,Le as bn,Fe as bo,Ie as bp,Ee as bq,Me as br,qe as bs,ke as bt,De as bu,Ae as bv,Ve as bw,Te as bx,Re as by,Pe as bz,ur as c,X as c0,Y as c1,Z as c2,K as c3,G as c4,U as c5,x as c6,W as c7,H as c8,N as c9,u as cA,p as cB,d as cC,m as cD,c as cE,l as cF,o as cG,i as cH,a as cI,s as cJ,r as cK,t as cL,n as cM,e as cN,z as ca,O as cb,B as cc,L as cd,F as ce,I as cf,E as cg,M as ch,q as ci,k as cj,D as ck,A as cl,V as cm,T as cn,R as co,P as cp,S as cq,C as cr,w as cs,b as ct,y as cu,f as cv,v as cw,h as cx,g as cy,_ as cz,pr as d,dr as e,mr as f,cr as g,lr as h,or as i,ir as j,ar as k,sr as l,rr as m,tr as n,nr as o,er as p,$t as q,Jt as r,Qt as s,jt as t,Xt as u,Yt as v,Zt as w,Kt as x,Gt as y,Ut as z};
