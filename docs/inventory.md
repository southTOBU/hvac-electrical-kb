# 改造前盘点

全目录读取字节：{'.git': 564, 'source': 234, 'dist': 36, 'node_modules': 9822}。依赖、构建和 Git 仅计数。源文件见 baseline.sha256（含本地工具配置与缓存的指纹，不含内容）。关键词是复审线索，不代表缺陷已确证。

文件 | 等级 / 风险 | 前置 | 字符 | 未匹配提示
---|---|---|---|---
content/kb/bas/ahu.md | 2 / high | [sens.signals, bas.overview] | 3853 | 类比
content/kb/bas/bacnet.md | 2 / low | [sens.rs485, sens.modbus, bas.ddc] | 4316 | 类比、反例
content/kb/bas/chiller-plant-webctrl.md | 3 / high | [bas.chiller, bas.pumps-towers, chiller.hydronics-flow, chiller.centrifugal-maglev] | 4160 | 类比
content/kb/bas/chiller.md | 2 / high | [motor.starting, comp.overview, ctrl.pressure-switch, bas.overview] | 3840 | 类比、反例
content/kb/bas/ddc.md | 2 / low | [sens.signals, sens.modbus, bas.ahu] | 3797 | 
content/kb/bas/fcu.md | 1 / high | [motor.single-phase-psc, motor.ec, ctrl.thermostat, bas.overview] | 3292 | 类比
content/kb/bas/overview.md | 1 / none | [fund.three-phase, motor.rotating-field] | 2822 | 类比、反例
content/kb/bas/plc.md | 2 / low | [draw.control-circuit, sens.signals, bas.ddc] | 4060 | 类比
content/kb/bas/pumps-towers.md | 2 / high | [motor.speed-control, sens.pressure-transducer, bas.chiller] | 3422 | 类比、反例
content/kb/bas/vav.md | 2 / low | [sens.pressure-transducer, bas.ahu] | 3525 | 类比、反例
content/kb/bas/vrf.md | 2 / high | [inv.architecture, inv.eev, sens.unit-comm, bas.overview] | 3836 | 类比、反例
content/kb/chiller/air-modular-freeze.md | 2 / high | [bas.chiller, sens.rs485] | 4189 | 类比、反例
content/kb/chiller/approach-temp.md | 2 / low | [bas.chiller, ref.sh-sc-matrix] | 5147 | 类比
content/kb/chiller/centrifugal-maglev.md | 3 / high | [ref.compressor-mech, bas.chiller] | 4050 | 类比
content/kb/chiller/cooling-tower-temps.md | 1 / high | [bas.overview, bas.chiller] | 5244 | 类比
content/kb/chiller/hydronics-flow.md | 2 / low | [bas.pumps-towers] | 4141 | 类比
content/kb/chiller/oem-alarms.md | 3 / high | [chiller.approach-temp, chiller.screw-capacity-oil] | 5070 | 类比
content/kb/chiller/screw-capacity-oil.md | 3 / high | [ref.compressor-mech, ctrl.solenoid-valve] | 4295 | 类比、反例
content/kb/chiller/seasonal-pm.md | 2 / high | [bas.chiller, meter.megger, safe.loto] | 4809 | 类比、反例
content/kb/chiller/vrf-diagnostics.md | 3 / high | [bas.vrf, inv.ipm, inv.eev] | 4787 | 类比
content/kb/coldchain/co2-booster-nz.md | 3 / high | [ref.refrigerants-co2, coldchain.parallel-racks] | 4225 | 类比、反例
content/kb/coldchain/coolroom-freezer.md | 2 / low | [ref.heat-pt, ref.refrigerants-co2] | 3775 | 类比、反例
content/kb/coldchain/defrost-sequence.md | 2 / high | [coldchain.pumpdown-cycle, ctrl.thermostat] | 3985 | 类比、反例
content/kb/coldchain/display-cases-ctrl.md | 2 / low | [coldchain.defrost-sequence, sens.ntc] | 3663 | 类比、反例
content/kb/coldchain/field-interview-playbook.md | 2 / none | [mind.three-realms-cut, ref.sh-sc-matrix, craft.deep-vacuum] | 4286 | 类比
content/kb/coldchain/parallel-racks.md | 3 / high | [ref.oil-return, ref.compressor-mech] | 3833 | 类比
content/kb/coldchain/pumpdown-cycle.md | 2 / high | [ctrl.solenoid-valve, ctrl.pressure-switch, draw.control-circuit] | 3770 | 类比、反例
content/kb/comp/capacitors.md | 2 / high | [fund.rlc, comp.csr] | 4953 | 类比
content/kb/comp/crankcase-heater.md | 2 / low | [fund.ohm, comp.overview] | 4005 | 反例
content/kb/comp/csr.md | 2 / high | [fund.ohm, motor.single-phase-psc, comp.overview] | 4140 | 
content/kb/comp/overload.md | 2 / low | [comp.overview, comp.csr] | 4332 | 类比
content/kb/comp/overview.md | 1 / high | [motor.rotating-field, motor.single-phase-psc] | 3925 | 类比、反例
content/kb/comp/start-devices.md | 2 / high | [motor.cap-start, comp.csr] | 4615 | 反例
content/kb/comp/winding-test.md | 2 / high | [motor.insulation, comp.csr] | 4478 | 类比、反例
content/kb/craft/copper-flare-swage.md | 1 / low | [ref.heat-pt] | 3512 | 类比、反例
content/kb/craft/deep-vacuum.md | 2 / low | [craft.pressure-test] | 4449 | 类比、反例
content/kb/craft/hotwork-confined.md | 2 / high | [safe.loto, craft.nitrogen-brazing] | 4171 | 类比、反例
content/kb/craft/nitrogen-brazing.md | 2 / high | [craft.copper-flare-swage] | 3833 | 类比
content/kb/craft/pressure-test.md | 2 / high | [craft.nitrogen-brazing, ref.refrigerants-co2] | 4335 | 
content/kb/craft/recovery-charging.md | 2 / high | [craft.deep-vacuum, ref.sh-sc-matrix] | 4298 | 类比、反例
content/kb/ctrl/contactor.md | 1 / high | [fund.ac] | 5129 | 类比
content/kb/ctrl/pressure-switch.md | 2 / high | [ctrl.contactor, ctrl.relay] | 3123 | 类比、反例
content/kb/ctrl/relay.md | 2 / low | [ctrl.contactor] | 3726 | 类比、反例
content/kb/ctrl/reversing-valve.md | 2 / high | [ctrl.solenoid-valve, ctrl.relay] | 3371 | 类比
content/kb/ctrl/solenoid-valve.md | 2 / low | [fund.rlc] | 2899 | 类比、反例
content/kb/ctrl/thermal-relay.md | 1 / low | [motor.slip, ctrl.contactor] | 3909 | 类比、反例
content/kb/ctrl/thermostat.md | 2 / low | [ctrl.relay] | 3796 | 类比、反例
content/kb/draw/control-circuit.md | 1 / low | [ctrl.contactor, ctrl.thermal-relay, draw.symbols] | 4140 | 类比
content/kb/draw/hvac-schematic.md | 2 / low | [comp.csr, ctrl.thermostat, ctrl.pressure-switch, draw.control-circuit] | 4098 | 类比、反例
content/kb/draw/symbols.md | 1 / none | [ctrl.contactor, prot.breaker] | 3779 | 
content/kb/draw/typical-circuits.md | 2 / high | [motor.starting, motor.reversing, ctrl.relay, draw.control-circuit] | 3962 | 类比、反例
content/kb/draw/vfd-pump-clone-law.md | 2 / high | [draw.control-circuit, ctrl.relay, inv.architecture, sens.signals] | 4613 | 类比
content/kb/draw/wiring-diagram.md | 2 / low | [draw.symbols, draw.control-circuit] | 3762 | 类比、反例
content/kb/fund/ac.md | 1 / low | [fund.potential, fund.ohm] | 3715 | 
content/kb/fund/color-codes.md | 1 / high | [fund.three-phase] | 3706 | 类比、反例
content/kb/fund/ohm.md | 1 / low | [fund.potential] | 4195 | 
content/kb/fund/potential.md | 1 / low | [] | 3769 | 反例
content/kb/fund/power-factor.md | 1 / none | [fund.ac, fund.rlc] | 3667 | 
content/kb/fund/rlc.md | 1 / low | [fund.ohm, fund.ac] | 3825 | 反例
content/kb/fund/three-phase.md | 1 / low | [fund.ac, fund.power-factor] | 4660 | 类比、反例
content/kb/inv/architecture.md | 2 / high | [fund.ac] | 5347 | 
content/kb/inv/dc-bus.md | 2 / high | [fund.rlc, inv.rectifier, inv.pfc] | 5177 | 类比
content/kb/inv/eev.md | 2 / low | [inv.architecture] | 5064 | 类比、反例
content/kb/inv/ipm.md | 2 / high | [motor.speed-control, inv.dc-bus] | 5713 | 反例
content/kb/inv/pfc.md | 3 / high | [fund.power-factor, inv.rectifier] | 5596 | 类比、反例
content/kb/inv/rectifier.md | 2 / high | [fund.ac, inv.architecture] | 5037 | 
content/kb/meter/clamp.md | 1 / low | [meter.digital-multimeter] | 3394 | 
content/kb/meter/digital-multimeter.md | 1 / high | [fund.ohm, fund.ac] | 3864 | 类比
content/kb/meter/megger.md | 1 / high | [fund.ohm, motor.insulation] | 3682 | 类比
content/kb/meter/safety-cat.md | 1 / high | [fund.ac, meter.digital-multimeter] | 3953 | 类比
content/kb/mind/cost-irreversible-gate.md | 2 / high | [mind.three-realms-cut, safe.loto] | 3612 | 类比
content/kb/mind/cross-verify.md | 2 / low | [mind.three-realms-cut] | 3532 | 类比、反例
content/kb/mind/five-senses-30s.md | 1 / high | [] | 3490 | 类比、反例
content/kb/mind/half-split-search.md | 1 / high | [draw.control-circuit] | 3570 | 类比
content/kb/mind/murderer-vs-victim.md | 2 / high | [mind.cross-verify] | 3443 | 类比、反例
content/kb/mind/three-realms-cut.md | 1 / low | [mind.five-senses-30s] | 3240 | 类比
content/kb/motor/cap-start.md | 2 / high | [motor.single-phase-psc] | 4688 | 类比、反例
content/kb/motor/ec.md | 2 / high | [motor.rotating-field] | 4950 | 类比、反例
content/kb/motor/insulation.md | 2 / low | [fund.ohm, motor.rotating-field] | 3472 | 类比、反例
content/kb/motor/nameplate.md | 1 / low | [fund.three-phase, motor.rotating-field, motor.slip] | 4649 | 类比
content/kb/motor/reversing.md | 2 / high | [fund.three-phase, motor.rotating-field] | 3504 | 类比
content/kb/motor/rotating-field.md | 1 / low | [fund.three-phase] | 4184 | 反例
content/kb/motor/single-phase-psc.md | 2 / high | [fund.rlc, motor.rotating-field] | 4220 | 反例
content/kb/motor/slip.md | 1 / low | [motor.rotating-field] | 3464 | 类比、反例
content/kb/motor/soft-starter-bypass.md | 2 / high | [motor.starting, ctrl.contactor, ctrl.thermal-relay, meter.clamp] | 3896 | 类比、反例
content/kb/motor/speed-control.md | 2 / low | [motor.rotating-field, motor.slip] | 3814 | 类比
content/kb/motor/starting.md | 2 / low | [fund.three-phase, motor.rotating-field, motor.slip] | 4622 | 反例
content/kb/prot/breaker.md | 2 / high | [motor.starting] | 3389 | 类比、反例
content/kb/prot/fuse.md | 2 / high | [prot.overview] | 3256 | 类比、反例
content/kb/prot/isolator.md | 2 / high | [prot.overview] | 3380 | 类比、反例
content/kb/prot/overview.md | 1 / low | [fund.ohm] | 2931 | 类比、反例
content/kb/prot/rcd.md | 2 / high | [prot.breaker] | 3452 | 类比、反例
content/kb/ref/compressor-mech.md | 2 / high | [ref.ph-cycle, comp.overview] | 3742 | 类比、反例
content/kb/ref/discharge-temp.md | 1 / high | [ref.heat-pt, ref.sh-sc-matrix] | 6083 | 类比
content/kb/ref/heat-pt.md | 1 / low | [] | 5162 | 
content/kb/ref/non-condensables.md | 2 / high | [ref.heat-pt, ref.sh-sc-matrix] | 3791 | 类比
content/kb/ref/oil-return.md | 2 / low | [ref.ph-cycle, comp.crankcase-heater] | 3765 | 类比、反例
content/kb/ref/ph-cycle.md | 2 / none | [ref.heat-pt] | 4044 | 类比、反例
content/kb/ref/refrigerants-co2.md | 2 / high | [ref.heat-pt, safe.hazardous-areas] | 4182 | 类比
content/kb/ref/sh-sc-matrix.md | 2 / low | [ref.ph-cycle] | 3645 | 类比
content/kb/ref/txv-eev.md | 2 / low | [ref.sh-sc-matrix, inv.eev] | 3823 | 类比
content/kb/safe/capacitor-discharge.md | 1 / high | [fund.rlc, safe.loto] | 3617 | 类比
content/kb/safe/earthing-systems.md | 2 / high | [fund.three-phase, fund.color-codes] | 4346 | 类比、反例
content/kb/safe/first-aid.md | 1 / high | [fund.ohm] | 3719 | 类比
content/kb/safe/hazardous-areas.md | 2 / high | [safe.earthing-systems] | 3720 | 反例
content/kb/safe/loto.md | 1 / high | [prot.isolator, meter.safety-cat] | 3759 | 类比、反例
content/kb/safe/protective-earthing.md | 1 / high | [fund.ohm, safe.earthing-systems] | 3218 | 类比、反例
content/kb/safe/selv.md | 1 / low | [fund.potential] | 3763 | 类比、反例
content/kb/safe/wire-sizing.md | 2 / high | [fund.ohm, fund.three-phase, motor.nameplate, prot.breaker] | 4907 | 类比、反例
content/kb/sens/modbus.md | 2 / low | [sens.rs485] | 3313 | 反例
content/kb/sens/ntc.md | 2 / low | [fund.ohm, fund.potential] | 2866 | 类比、反例
content/kb/sens/pressure-transducer.md | 2 / low | [fund.potential, sens.ntc] | 2793 | 类比、反例
content/kb/sens/rs485.md | 2 / low | [fund.potential, sens.signals] | 2999 | 类比
content/kb/sens/signals.md | 2 / high | [fund.ohm, sens.ntc, sens.pressure-transducer] | 3176 | 类比、反例
content/kb/sens/unit-comm.md | 2 / high | [inv.architecture, sens.rs485] | 3156 | 类比、反例
content/kb/ts/method.md | 1 / high | [fund.ohm, draw.hvac-schematic, meter.digital-multimeter, meter.safety-cat] | 3711 | 类比、反例

## 图形台账

B 有交互或实物但证据链有限；C 静态或示意数据。行号对应基线，代码块也计入，含纯算式。

位置 | 图源 | 评级 / 改造方向
---|---|---
.impeccable/review/desktop-casebook-lockin.png | 792×972 | C / 静态参考，保留原件，不用作设备诊断依据
.impeccable/review/desktop-casebook.png | 1440×900 | C / 静态参考，保留原件，不用作设备诊断依据
.impeccable/review/desktop.png | 1440×900 | C / 静态参考，保留原件，不用作设备诊断依据
.impeccable/review/mobile-casebook.png | 390×844 | C / 静态参考，保留原件，不用作设备诊断依据
.impeccable/review/mobile.png | 390×844 | C / 静态参考，保留原件，不用作设备诊断依据
.stitch/v7-comps/ElectricalBench.html:154 | <svg viewBox="0 0 640 460" class="w-full h-auto" role="img"  | 存档 / 非生产界面，保留设计参照
.stitch/v7-comps/ElectricalBench.html:315 | <svg viewBox="0 0 460 120" class="w-full h-auto" role="img"  | 存档 / 非生产界面，保留设计参照
.stitch/v7-comps/ThermoConsole.html:317 | <svg viewBox="0 0 680 340" class="w-full h-auto" role="img"  | 存档 / 非生产界面，保留设计参照
.stitch/v7-comps/TroubleshootingTopology.html:221 | <svg viewBox="0 0 680 460" class="w-full h-auto" role="img"  | 存档 / 非生产界面，保留设计参照
content/kb/bas/ahu.md:25 | 室外新风 ──► [新风电动阀 OA Damper (AO/DO)] ──┐ | C / 静态图文，补图例与读图验证
content/kb/bas/fcu.md:27 | 走廊配电箱 AC 220V (L / N / PE) | C / 静态图文，补图例与读图验证
content/kb/bas/overview.md:22 |   [室内空调末端] ◄═══ 7℃供 / 12℃回（冷冻水闭式循环，冷冻水泵驱动） | C / 静态图文，补图例与读图验证
content/kb/bas/vrf.md:26 | 【强电配电网（绝不共穿通讯管！）】 | C / 静态图文，补图例与读图验证
content/kb/comp/capacitors.md:72 | 50Hz 电网现场实测容量公式：  C (μF) = 3183 × I电容(A) ÷ | C / 静态图文，补图例与读图验证
content/kb/comp/csr.md:22 |                C（公共端 Common：内部汇合点，通常经热保护接电 | C / 静态图文，补图例与读图验证
content/kb/comp/csr.md:37 | R(RS) = R(CR) + R(CS)     且严格满足：R(CR) < R( | C / 静态图文，补图例与读图验证
content/kb/comp/start-devices.md:40 | 标准 CSCR 电位继电器 1-2-5 黄金接线拓扑： | C / 静态图文，补图例与读图验证
content/kb/draw/control-circuit.md:22 | 控制火线 L ──[FU 控制保险]──[FR 95-96 热继常闭]──[SB1  | C / 静态图文，补图例与读图验证
content/kb/draw/hvac-schematic.md:35 | 【室内机板 PCB】                          【内外机接线 | C / 静态图文，补图例与读图验证
content/kb/draw/hvac-schematic.md:52 | 24V(R)                                     | C / 静态图文，补图例与读图验证
content/kb/draw/typical-circuits.md:24 | 正转支路： ──[SB3 反转钮常闭]──[SB2 正转钮常开 ∥ KM1(13-1 | C / 静态图文，补图例与读图验证
content/kb/draw/typical-circuits.md:36 | 【主电路六根线去电机盒（盒内铜片全拆光！）】 | C / 静态图文，补图例与读图验证
content/kb/draw/wiring-diagram.md:42 | L1相 ──[FU2]──(101)──[FR 95-96]──(103)──[SB | C / 静态图文，补图例与读图验证
content/kb/fund/ac.md:26 | u(t) = Um × sin(ωt + φ0) | C / 静态图文，补图例与读图验证
content/kb/fund/ac.md:39 | f = 1 / T          （频率 f 与周期 T 严格互为倒数！） | C / 静态图文，补图例与读图验证
content/kb/fund/ac.md:52 | Um = √2 × U ≈ 1.414 × U | C / 静态图文，补图例与读图验证
content/kb/fund/ohm.md:27 | I = U / R    变形：U = I × R ， R = U / I | C / 静态图文，补图例与读图验证
content/kb/fund/ohm.md:49 | P发热 = I² × R接触 | C / 静态图文，补图例与读图验证
content/kb/fund/power-factor.md:33 | 视在功率（斜边）：S = U × I                   单位：伏安 | C / 静态图文，补图例与读图验证
content/kb/fund/power-factor.md:42 | cosφ = P / S | C / 静态图文，补图例与读图验证
content/kb/fund/rlc.md:29 | XL = 2π × f × L = ω × L | C / 静态图文，补图例与读图验证
content/kb/fund/rlc.md:43 | XC = 1 / (2π × f × C) = 1 / (ω × C) | C / 静态图文，补图例与读图验证
content/kb/fund/rlc.md:57 | Z = √[ R² + (XL - XC)² ] | C / 静态图文，补图例与读图验证
content/kb/fund/three-phase.md:22 | eA = Em × sin(ωt) | C / 静态图文，补图例与读图验证
content/kb/fund/three-phase.md:64 | 有功功率：P = √3 × UL × IL × cosφ    （注意系数永远是 √ | C / 静态图文，补图例与读图验证
content/kb/inv/architecture.md:35 | 工频电源输入          [第1站]             [第2站]    | C / 静态图文，补图例与读图验证
content/kb/inv/dc-bus.md:37 |                 ┌─────── [主旁路继电器常开触点 RY] ─ | C / 静态图文，补图例与读图验证
content/kb/inv/eev.md:31 |   【5 线制电子膨胀阀线圈】                      【6 线制 | C / 静态图文，补图例与读图验证
content/kb/inv/ipm.md:25 | 母线正端 P ───┬───────────────┬─────────────── | C / 静态图文，补图例与读图验证
content/kb/inv/pfc.md:27 |   未加 PFC 时的电压与电流波形： | C / 静态图文，补图例与读图验证
content/kb/inv/pfc.md:48 | 整流桥(+)脉动直流 ──► [高频PFC电感 L] ──┬──►│ [快恢复二极管 | C / 静态图文，补图例与读图验证
content/kb/inv/rectifier.md:25 |    交流输入 ~1 ──────┬───────────┐ | C / 静态图文，补图例与读图验证
content/kb/inv/rectifier.md:51 | Udc(三相空载) ≈ √2 × 380V ≈ 1.414 × 380V ≈ 537 | C / 静态图文，补图例与读图验证
content/kb/mind/cross-verify.md:25 |    [① 机械压力表：真实高压/低压] ◄──────► [② 独立贴片表：吸排气 | C / 静态图文，补图例与读图验证
content/kb/mind/half-split-search.md:26 | 控制电源 L/24V ──► [1.急停] ──► [2.相序] ──► [3.水流 | C / 静态图文，补图例与读图验证
content/kb/motor/nameplate.md:29 | IN = PN(W) / (√3 × UN × cosφ × η) | C / 静态图文，补图例与读图验证
content/kb/motor/nameplate.md:45 | 上排（尾端）：  W2      U2      V2 | C / 静态图文，补图例与读图验证
content/kb/motor/rotating-field.md:60 | n0 = 60 × f / p     （n0：r/min；f：电源频率 Hz；p： | C / 静态图文，补图例与读图验证
content/kb/motor/slip.md:33 | s = (n0 - n) / n0 × 100%     反算实际转速：n = n0 | C / 静态图文，补图例与读图验证
content/kb/motor/slip.md:39 | f2 = s × f1 | C / 静态图文，补图例与读图验证
content/kb/motor/speed-control.md:22 | n = (60 × f / p) × (1 - s) | C / 静态图文，补图例与读图验证
content/kb/ref/ph-cycle.md:30 |   P ↑ | C / 静态图文，补图例与读图验证
content/kb/safe/earthing-systems.md:41 | 1. TN-C（全程合一，三相四线制）：   L1、L2、L3 + PEN（一根线兼 | C / 静态图文，补图例与读图验证
content/kb/safe/wire-sizing.md:34 | Ib（负载计算电流） ≤  In（断路器额定电流） ≤  Iz（导线实际允许载流量） | C / 静态图文，补图例与读图验证
content/kb/safe/wire-sizing.md:49 | • 单相 220V 回路（火线去+零线回，双程 2L）： | C / 静态图文，补图例与读图验证
content/kb/sens/pressure-transducer.md:24 | Vout = 0.5 + 4.0 × (P / Pmax)       反算压力：P | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:94 |   ── 3楼顶（空调冷却塔） ────── 真实高度固定不变！ | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:124 | 【水路循环与“电压 U ⇄ 电动势 E”内外对偶推论链】 | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:152 |   电压 u(t) | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:167 | 【正弦交流电标准解析式】 | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:245 | 【安培电磁力黄金公式与左右手分工】 | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:266 | 【电容容抗公式】 | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:279 | 【电感感抗公式】 | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:298 | 【R、L、C 串联总阻抗公式】 | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:326 |                 ╱│ | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:417 |            (-UB：指向10点钟)             ▲ UA ( | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:443 | 【三相对称星形负载总电流公式】 | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:533 |    【2极电机 (p=1 对极)】             【4极电机 (p=2  | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:566 | 【电机同步转速黄金公式】 | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:605 | 【异步电机转差率公式】 | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:625 | 【异步电机实际转速总纲公式】 | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:660 |   ┌────────────────────────── 定子硅钢片铁芯（连着压缩 | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:722 |    【星形接法 (Y / Star)】                       | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:768 | 【绕线转子频率动态耦合推论链】 | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:902 |           电源进线（永远接上部静触点！） | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:951 |   熔断时间 t (秒) | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:983 | 【熔断器（保险丝）额定电流选型黄金公式】 | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:1012 |   380V/400V 三相母线 | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:1099 |   L1 (相线 220V/230V) ──┬── [FU 控制保险丝] ──┬── | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:1149 |                 正向电流 If ▲ | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:1209 | 【欧姆表内部测试电流公式】 | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:1233 |          ╭──────╮ | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:1326 |   【TN-S 三相五线制（中国新建商建 & 易燃易爆/R32机房强制标准）】 | C / 静态图文，补图例与读图验证
content/source/lecture-v1.md:1527 | [平庸学徒记法 —— 移民官与 EWRB 不认可] | C / 静态图文，补图例与读图验证
content/troubleshooting/ts.chiller-flow-alarm.json | 7 测试 / 6 故障 | B / 离散分支非动态物理模型，加入证据回看
content/troubleshooting/ts.chiller-oil-fault.json | 6 测试 / 6 故障 | B / 离散分支非动态物理模型，加入证据回看
content/troubleshooting/ts.comm-error.json | 6 测试 / 6 故障 | B / 离散分支非动态物理模型，加入证据回看
content/troubleshooting/ts.compressor-hum.json | 6 测试 / 7 故障 | B / 离散分支非动态物理模型，加入证据回看
content/troubleshooting/ts.contactor-chatter.json | 6 测试 / 5 故障 | B / 离散分支非动态物理模型，加入证据回看
content/troubleshooting/ts.coolroom-high-temp.json | 7 测试 / 6 故障 | B / 离散分支非动态物理模型，加入证据回看
content/troubleshooting/ts.high-head-pressure.json | 7 测试 / 6 故障 | B / 离散分支非动态物理模型，加入证据回看
content/troubleshooting/ts.inverter-protect.json | 6 测试 / 6 故障 | B / 离散分支非动态物理模型，加入证据回看
content/troubleshooting/ts.liquid-slugging-low-sh.json | 7 测试 / 6 故障 | B / 离散分支非动态物理模型，加入证据回看
content/troubleshooting/ts.no-heating.json | 6 测试 / 5 故障 | B / 离散分支非动态物理模型，加入证据回看
content/troubleshooting/ts.no-power.json | 6 测试 / 6 故障 | B / 离散分支非动态物理模型，加入证据回看
content/troubleshooting/ts.outdoor-fan.json | 6 测试 / 6 故障 | B / 离散分支非动态物理模型，加入证据回看
content/troubleshooting/ts.pumpdown-short-cycle.json | 6 测试 / 6 故障 | B / 离散分支非动态物理模型，加入证据回看
content/troubleshooting/ts.short-cycling.json | 6 测试 / 5 故障 | B / 离散分支非动态物理模型，加入证据回看
content/troubleshooting/ts.trip-on-power.json | 6 测试 / 7 故障 | B / 离散分支非动态物理模型，加入证据回看
content/troubleshooting/ts.txv-vs-charge.json | 6 测试 / 6 故障 | B / 离散分支非动态物理模型，加入证据回看
content/troubleshooting/ts.vrf-oil-return.json | 7 测试 / 6 故障 | B / 离散分支非动态物理模型，加入证据回看
design-demos/direction-a-fluke-bench.html:372 | <svg width="18" height="18" viewBox="0 0 24 24" fill="none"  | 存档 / 非生产界面，保留设计参照
design-demos/direction-a-fluke-bench.html:376 | <svg width="16" height="16" viewBox="0 0 24 24" fill="none"  | 存档 / 非生产界面，保留设计参照
design-demos/direction-a-fluke-bench.html:391 | <svg width="15" height="15" viewBox="0 0 24 24" fill="none"  | 存档 / 非生产界面，保留设计参照
design-demos/direction-a-fluke-bench.html:396 | <svg width="17" height="17" viewBox="0 0 24 24" fill="none"  | 存档 / 非生产界面，保留设计参照
design-demos/direction-a-fluke-bench.html:454 | <svg width="18" height="18" viewBox="0 0 24 24" fill="none"  | 存档 / 非生产界面，保留设计参照
design-demos/direction-a-fluke-bench.html:523 | <svg width="16" height="16" viewBox="0 0 24 24" fill="none"  | 存档 / 非生产界面，保留设计参照
design-demos/direction-a-fluke-bench.html:537 | <svg viewBox="0 0 380 185" width="100%" aria-label="单相PSC压缩机 | 存档 / 非生产界面，保留设计参照
design-demos/direction-a-fluke-bench.html:608 | <svg class="kg-svg" viewBox="0 0 360 140"> | 存档 / 非生产界面，保留设计参照
design-demos/direction-b-iec-blueprint.html:243 | <svg class="atlas-svg" viewBox="0 0 840 290" id="atlasSvg"> | 存档 / 非生产界面，保留设计参照
design-demos/direction-b-iec-blueprint.html:364 | <svg viewBox="0 0 560 155" width="100%" aria-label="IEC启保停梯形 | 存档 / 非生产界面，保留设计参照
design-demos/direction-c-scada-cockpit.html:217 | <svg width="14" height="14" viewBox="0 0 24 24" fill="none"  | 存档 / 非生产界面，保留设计参照
design-demos/direction-c-scada-cockpit.html:251 | <svg viewBox="0 0 680 165" width="100%" aria-label="变频外机五站电控 | 存档 / 非生产界面，保留设计参照
design-demos/screenshots/dir-a-desktop.png | 1440×900 | C / 静态参考，保留原件，不用作设备诊断依据
design-demos/screenshots/dir-a-mobile.png | 390×844 | C / 静态参考，保留原件，不用作设备诊断依据
design-demos/screenshots/dir-b-desktop.png | 1440×900 | C / 静态参考，保留原件，不用作设备诊断依据
design-demos/screenshots/dir-b-mobile.png | 390×844 | C / 静态参考，保留原件，不用作设备诊断依据
design-demos/screenshots/dir-c-desktop.png | 1440×900 | C / 静态参考，保留原件，不用作设备诊断依据
design-demos/screenshots/dir-c-mobile.png | 390×844 | C / 静态参考，保留原件，不用作设备诊断依据
public/field-media/copper-coil.jpg | 1400×1050 | C / 静态参考，保留原件，不用作设备诊断依据
public/field-media/copper-pipes.jpg | 1400×2100 | C / 静态参考，保留原件，不用作设备诊断依据
public/field-media/data-hall.jpg | 1400×805 | C / 静态参考，保留原件，不用作设备诊断依据
public/field-media/installer-panel.jpg | 1400×788 | C / 静态参考，保留原件，不用作设备诊断依据
public/field-media/panel-testing.jpg | 1400×1050 | C / 静态参考，保留原件，不用作设备诊断依据
public/field-media/plant-room.jpg | 1400×816 | C / 静态参考，保留原件，不用作设备诊断依据
public/field-media/real-plant/01-webctrl-override.jpg | 1024×768 | B / 原图不改，热点联读，位置不代替接线核实
public/field-media/real-plant/02-cad-panel-layout.jpg | 1024×768 | B / 原图不改，热点联读，位置不代替接线核实
public/field-media/real-plant/03-cad-pump4-and-ctrl.jpg | 1024×768 | B / 原图不改，热点联读，位置不代替接线核实
public/field-media/real-plant/04-cad-pumps1to3-vfd.jpg | 1024×768 | B / 原图不改，热点联读，位置不代替接线核实
public/field-media/real-plant/05-screw-chw-vfd-inside.jpg | 768×1024 | B / 原图不改，热点联读，位置不代替接线核实
public/field-media/real-plant/06-screw-chw-vfd-door.jpg | 768×1024 | B / 原图不改，热点联读，位置不代替接线核实
public/field-media/real-plant/07-hotwater-vfd-inside.jpg | 768×1024 | B / 原图不改，热点联读，位置不代替接线核实
public/field-media/real-plant/08-hotwater-vfd-door.jpg | 768×1024 | B / 原图不改，热点联读，位置不代替接线核实
public/field-media/real-plant/09-screw-cw-softstart-inside.jpg | 768×1024 | B / 原图不改，热点联读，位置不代替接线核实
public/field-media/real-plant/10-screw-cw-softstart-door.jpg | 768×1024 | B / 原图不改，热点联读，位置不代替接线核实
public/field-media/real-plant/11-webctrl-pid-main.jpg | 768×1024 | B / 原图不改，热点联读，位置不代替接线核实
public/field-media/rooftop-ducts.jpg | 1400×1750 | C / 静态参考，保留原件，不用作设备诊断依据
public/field-media/service-outdoor.jpg | 1400×933 | C / 静态参考，保留原件，不用作设备诊断依据
public/field-media/technician-electrical.jpg | 1400×934 | C / 静态参考，保留原件，不用作设备诊断依据
public/field-media/warehouse.jpg | 1400×931 | C / 静态参考，保留原件，不用作设备诊断依据
src/App.tsx:428 | <svg className="wordmark-glyph" viewBox="0 0 24 24" aria-hid | 存档 / 非生产界面，保留设计参照
src/App.tsx:506 | <svg className="wordmark-glyph" viewBox="0 0 24 24" aria-hid | 存档 / 非生产界面，保留设计参照
src/components/BlueprintGraph.tsx:166 | <ReactFlow | C / 课程拓扑缺主入口，接入索引
src/components/CircuitMultimeterLab.tsx:523 | <svg viewBox="0 0 640 220" width="100%" aria-label="单相PSC压缩机 | C / 四场景查表，补盲测与有效档位证据
src/components/CircuitMultimeterLab.tsx:622 | <svg viewBox="0 0 600 185" width="100%" aria-label="二次启保停控制与 | C / 四场景查表，补盲测与有效档位证据
src/components/CircuitMultimeterLab.tsx:709 | <svg viewBox="0 0 640 175" width="100%" aria-label="变频外机交直交五 | C / 四场景查表，补盲测与有效档位证据
src/components/CircuitMultimeterLab.tsx:763 | <svg viewBox="0 0 600 180" width="100%" aria-label="TN-S漏电保护 | C / 四场景查表，补盲测与有效档位证据
src/components/ElectricalLabs.tsx:244 | <svg viewBox="0 0 580 245" style={{ width: '100%', height: ' | B / 时序独立于负载，联动状态并暴露入口
src/components/ElectricalLabs.tsx:344 | <svg viewBox="0 0 580 92" style={{ width: '100%', height: 'a | B / 时序独立于负载，联动状态并暴露入口
src/components/ElectricalLabs.tsx:478 | <svg viewBox="0 0 680 235" style={{ width: '100%', height: ' | B / 时序独立于负载，联动状态并暴露入口
src/components/ElectricalLabs.tsx:672 | <svg viewBox="0 0 580 144" style={{ width: '100%', height: ' | B / 时序独立于负载，联动状态并暴露入口
src/components/FieldCasebook.tsx:203 | <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="15 分钟关 | C / 真空参考线不可取点，补读数
src/components/InteractivePhotoStage.tsx:140 | <svg | B / 照片叠线非遥测，标出模拟边界
src/components/LiveVfdSchematicSvg.tsx:74 | <svg | B / 单泵映射，增加测点反馈
src/components/MasterTriageBench.tsx:244 | <svg viewBox="0 0 680 185" className="anatomy-svg" role="img | B / 单断点，补证据路径
src/components/ObjectAnatomyDeck.tsx:314 | <svg viewBox="0 0 740 310" className="anatomy-svg" role="img | B / 分立剖面未联算，补部件选点与故障对照
src/components/ObjectAnatomyDeck.tsx:546 | <svg viewBox="0 0 720 290" className="anatomy-svg" role="img | B / 分立剖面未联算，补部件选点与故障对照
src/components/ObjectAnatomyDeck.tsx:684 | <svg viewBox="0 0 720 275" className="anatomy-svg" role="img | B / 分立剖面未联算，补部件选点与故障对照
src/components/ObjectAnatomyDeck.tsx:870 | <svg viewBox="0 0 720 260" className="anatomy-svg" role="img | B / 分立剖面未联算，补部件选点与故障对照
src/components/SpokenDrillDeck.tsx:162 | <svg className="drill-timer-ring" viewBox="0 0 22 22" aria-h | B / 计时环非仪表，增加读屏语义
src/components/ThermoCycleBench.tsx:413 | <svg viewBox="0 0 380 205" className="ph-svg" role="img" ari | C / 示意坐标非焓值，分离物性与故障趋势
src/components/ThermoCycleBench.tsx:661 | <svg viewBox="0 0 380 200" className="ph-svg" role="img" ari | C / 示意坐标非焓值，分离物性与故障趋势
src/components/TroubleshootingSim.tsx:497 | <ReactFlow | B / 树与测量分离，追踪已测证据

## 需判别否定语境的安全命中

content/kb/bas/ahu.md:64、content/kb/bas/chiller.md:14、content/kb/bas/chiller.md:17、content/kb/chiller/air-modular-freeze.md:17、content/kb/chiller/air-modular-freeze.md:20、content/kb/chiller/air-modular-freeze.md:66、content/kb/chiller/hydronics-flow.md:34、content/kb/chiller/hydronics-flow.md:60、content/kb/coldchain/field-interview-playbook.md:31、content/kb/coldchain/field-interview-playbook.md:32、content/kb/coldchain/pumpdown-cycle.md:55、content/kb/comp/crankcase-heater.md:53、content/kb/comp/start-devices.md:63、content/kb/craft/nitrogen-brazing.md:33、content/kb/craft/nitrogen-brazing.md:54、content/kb/craft/nitrogen-brazing.md:56、content/kb/ctrl/reversing-valve.md:50、content/kb/ctrl/reversing-valve.md:53、content/kb/ctrl/solenoid-valve.md:62、content/kb/ctrl/thermal-relay.md:63、content/kb/draw/hvac-schematic.md:76、content/kb/draw/typical-circuits.md:72、content/kb/fund/ohm.md:41、content/kb/inv/dc-bus.md:63、content/kb/meter/safety-cat.md:59、content/kb/mind/cost-irreversible-gate.md:21、content/kb/mind/cost-irreversible-gate.md:42、content/kb/mind/cost-irreversible-gate.md:57、content/kb/mind/five-senses-30s.md:4、content/kb/mind/five-senses-30s.md:17、content/kb/mind/five-senses-30s.md:20、content/kb/mind/five-senses-30s.md:33、content/kb/mind/five-senses-30s.md:49、content/kb/mind/five-senses-30s.md:63、content/kb/mind/five-senses-30s.md:67、content/kb/ref/non-condensables.md:49、content/kb/ref/sh-sc-matrix.md:61、content/kb/safe/first-aid.md:4、content/kb/safe/first-aid.md:14、content/kb/safe/first-aid.md:70、content/kb/safe/protective-earthing.md:14、content/kb/safe/protective-earthing.md:26、content/kb/safe/protective-earthing.md:27、content/kb/safe/protective-earthing.md:41、content/kb/safe/protective-earthing.md:43、content/kb/safe/protective-earthing.md:49、content/kb/safe/selv.md:55、content/troubleshooting/ts.chiller-flow-alarm.json:16、content/troubleshooting/ts.chiller-flow-alarm.json:129、content/troubleshooting/ts.chiller-flow-alarm.json:142、content/troubleshooting/ts.no-heating.json:138、content/troubleshooting/ts.no-heating.json:142、content/troubleshooting/ts.no-heating.json:143、content/troubleshooting/ts.no-power.json:133、content/troubleshooting/ts.pumpdown-short-cycle.json:139、content/troubleshooting/ts.txv-vs-charge.json:127、content/troubleshooting/ts.vrf-oil-return.json:140、src/data/caseStudies/chillerCases.ts:44、src/data/caseStudies/chillerCases.ts:211、src/data/caseStudies/chillerCases.ts:239、src/data/caseStudies/chillerCases.ts:289、src/data/caseStudies/chillerCases.ts:392、src/data/caseStudies/chillerCases.ts:394、src/data/caseStudies/chillerCases.ts:661、src/data/caseStudies/chillerCases.ts:823、src/data/caseStudies/coldchainCases.ts:48、src/data/caseStudies/coldchainCases.ts:109、src/data/caseStudies/coldchainCases.ts:619、src/data/caseStudies/coldchainCases.ts:811、src/data/caseStudies/coldchainCases.ts:861、src/data/caseStudies/elecBmsCases.ts:32、src/data/caseStudies/elecBmsCases.ts:206、src/data/caseStudies/rtuAhuCases.ts:457、src/data/caseStudies/rtuAhuCases.ts:459、src/data/caseStudies/rtuAhuCases.ts:463、src/data/caseStudies/rtuAhuCases.ts:465、src/data/caseStudies/rtuAhuCases.ts:586、src/data/caseStudies/rtuAhuCases.ts:632、src/data/caseStudies/rtuAhuCases.ts:634、src/data/caseStudies/rtuAhuCases.ts:676、src/data/caseStudies/rtuAhuCases.ts:835、src/data/caseStudies/vrfCases.ts:36、src/data/caseStudies/vrfCases.ts:428、src/data/oemAlarms.ts:235、src/data/oemAlarms.ts:328、src/data/oemAlarms.ts:399、src/data/spokenDrills.ts:36、src/data/spokenDrills.ts:208、src/data/spokenDrills.ts:213