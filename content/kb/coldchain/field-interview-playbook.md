---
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

## 一句话

不管是半夜冲进故障冷库抢救几十万货品，还是在技术面试考官面前口述排故思路，顶级技师永远用一套固定节拍：**先用 60 秒“库内 → 盘管 → 机房 → 手感读表”扫出真凶，再用 20 秒中英双轨“现象 + 首查 + 数据铁证 + 根治动作”精准作答**[^1]。

## 原理

### 现场 60 秒“望闻切验尸”四步走

到店别急着接压力表——拧一次表可能漏掉半两冷媒还耽误五分钟！用前 60 秒做完四步系统体检，九成故障已经缩圈到一两个零件[^1]：

1. **第 0～15 秒：看控制器、听声音、扫库门**
   - 温控器显示多少度？屏幕有没有**化霜图标（小水滴）**或告警代码？库门门封条有没有漏冷起霜、快速帘破没破？门口有没有货品刚卸完热气腾腾？
2. **第 15～30 秒：进库抬头看冷风机与盘管**
   - 所有蒸发风机都在正常吹风吗？盘管霜层是**均匀薄白霜**（正常），**只有分液头前三路结霜后段光秃**（典型缺氟或膨胀阀供液不足），还是**整片厚实冰砖连风扇护网都糊住**（化霜/风机/排水故障）？
3. **第 30～45 秒：出库看冷凝器与视液镜**
   - 冷凝风扇全转了吗？翅片是不是被油烟柳絮糊死了？高压液管**视液镜（Sight Glass）**里是满液清澈、翻滚气泡（注意先排除液管压降闪发），还是水分试纸已经变黄（系统进水有酸腐蚀风险）？并联压缩机视液镜油位正常还是发泡翻滚？
4. **第 45～60 秒：手背试温 + 钳形表（不开表先拿数）**
   - 手摸**压缩机吸气管**（应如冰镇啤酒罐微凉凝露，`SH ≈ 5～8 K`；若温热说明高过热/缺液，若结白霜直冲压缩机壳体说明严重回液液击风险！）；摸**干燥过滤器前后**有无明显温差（摸出半堵！）；用 [[meter.clamp|钳形表]] 卡一相电流对比铭牌 `RLA`（电流远低于 `RLA` 多半空转缺氟，冲高超载查高压脏堵或拉库）。

> [!INTERVIEW]
> **技术面试官最爱的 20 秒黄金结构**：永远遵循 **`1. 现象分流（Split） → 2. 首测指标（Metric） → 3. 判据矩阵（Matrix） → 4. 根治闭环（Fix）`**，切忌东拉西扯背书！

## 关键参数

| 高频技术考题场景 | 核心判断铁证（中文速记） | 英文 20 秒绝杀口述模板（可直接开口背诵） | 依据 |
| --- | --- | --- | --- |
| **缺冷媒 vs 膨胀阀脏堵** | 看 `SH` 与 `SC` 反向分离：两高（高 `SH` + 高 `SC`）是堵塞；一高一低（高 `SH` + 低 `SC`）是缺氟 | *"I check superheat and subcooling together. High superheat with low subcooling points to an undercharge or leak. High superheat with high subcooling means liquid is stacking in the condenser—a restricted TXV, blocked drier, or pinched liquid line."* | `SH/SC` 诊断矩阵[^1] |
| **抽空停机后短周期** | 停机关 `King Valve` 二分切：稳住则是 `LLSV` 内漏，还涨则是压机阀片串气 | *"First verify the liquid solenoid coil has 0V when off and check for frost across the valve. Isolate the king valve: if suction stabilizes, the LLSV is passing; if it still rises, compressor discharge valves are leaking back."* | 抽空回路规范[^2] |
| **风幕柜结冰不冷** | 按“风 → 霜 → 电 → 冷”查风幕、风机、电热/探头 | *"I inspect airflow before gauges: check load-line blockage, air-curtain drafts from store HVAC, and dead evaporator fans. Then force a manual defrost to verify heater amps, Pb2 probe reading, drip time, and fan delay."* | 商超展示柜手册[^1] |
| **CO₂ 跨临界与高压安全** | 提临界点 `31.1℃`、气冷器由 `HPV` 控最佳压、防三相点干冰与防窒息 | *"Above 31℃ CO₂ runs transcritical—the gas cooler pressure is decoupled from temp and regulated by the HPV. Never vent or charge liquid below the 5.18 bar triple point to avoid dry ice plugging, and always verify plantroom CO₂ gas alarms."* | R744 安全规范[^3] |

## 现场怎么测

1. **用“先外后内、带数据说话”的汇报闭环**：无论是写工单（Job Sheet）还是技术复盘，绝不写“加了一点氟就好了”，而要留下四组闭环读数：**`SST / SCT`、过热度 `SH`、过冷度 `SC`、压缩机实测电流 vs `RLA`**（参见 [[ref.sh-sc-matrix]]）。
2. **双语术语精准切换**：在中文现场和英文工单对照中，精准区分容易混用的关键英文词汇：**Superheat（过热度）≠ Subcooling（过冷度）**、**Airflow / Air Curtain（风量/风幕）**、**Liquid Line Solenoid Valve / LLSV（液管电磁阀）**、**Pump-down（抽空停机）**、**Leak Test with OFN（无氧氮气检漏，严禁混称压缩空气）**、**Deep Vacuum `< 500 microns`（深度抽真空及保压衰减测试）**（见 [[craft.deep-vacuum]]）。

## 常见故障

| 排故思维误区 | 现场真实后果 | 正确修正动作 |
| --- | --- | --- |
| 不测过冷度与温差，看到低压低、管不凉就盲目加冷媒 | 原本是膨胀阀或干燥过滤器半堵，越加高压越高，最后爆高压或液击烧机 | 必须同时量 `SH` 与 `SC`，并用红外测温对比干燥过滤器前后温差 |
| 盘管结冰只拿热水冲化就收工，不查原因 | 三天后再结成大冰砖二次返修，严重损毁商业信誉 | 化完冰必须走完一次手动化霜全时序，复测风机、探头 `Pb2`、滴水与伴热带 |
| 遇到报故障代码盲目断电重启（Power Cycle）交差 | 掩盖真正隐患（如缺油、高压脏堵、绝缘下降），次日彻底烧毁压缩机 | 重启前必须先读并拍下历史故障码与实时传感数据，复测合格方能撤离 |

## 记忆口诀

- “十五秒看表和门，三十秒抬头扫风霜；四十五秒盯镜油，六十秒摸管钳电流。”
- “先分风霜电再查冷，过热过冷双剑并；口述现象接实测，二十秒锁定真凶根。”

## 国标与新西兰对照

> [!NZ]
> 国内工单常侧重记录“进出水温 / 低压表压力 / 电流”，而新西兰商用制冷与空调工程验收及技术面谈高度强调 **4-Number Health Check（`SST`、`SCT`、`SH`、`SC`）** 与 **Compliance Paperwork**（无氧氮气 `OFN` 试压记录、`< 500 microns` 真空衰变记录、RCD 脱扣测试与合规标签）[^3]；熟练用简洁英文把 `SH/SC` 逻辑、Pump-down 诊断与 CO₂ 三相点干冰禁忌在 20 秒内脱口而出，是现场沟通与技术考核的核心分水岭。

## 参考依据

[^1]: ASHRAE《Refrigeration Commissioning & Troubleshooting Field Guide》及 Danfoss Coolselector 现场调试规范。
[^2]: 彦启森《空气调节用制冷技术》（第 4 版）制冷系统常见故障热力状态判别章节。
[^3]: AS/NZS 5149 & New Zealand Refrigeration Trade Assessment 核心实操与安全合规指南。
