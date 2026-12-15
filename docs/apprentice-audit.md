# 学徒课程双语审计

2026 年 12 月 15 日 · NZ English / 简体中文

**使用范围**　课堂讲解、屏幕推演和受监督复盘。课程目前不能作为独立操作授权、法定签审依据或急救资质。已对全体条目做结构检查，人工重点复核急救、危险能量、仪表、冷机维保和双语读数。其余篇章尚未完成逐句技术签审。

## 核实过的覆盖面

| 对象 | 结果 | 带教意义 |
| --- | --- | --- |
| 116 组双语知识点 | 学习等级 35 / 73 / 8，安全标记 high 67、low 44、none 5 | 先练识险和停止条件。等级低也可能有高风险 |
| 五阶段路线 | 展开先修并去重后新增 12 / 12 / 34 / 10 / 13，共 81 项 | 第三阶段可按电气、水路、冷媒和控制分课。其余 35 项仍在资料库 |
| 36 宗合成案例 | 24 宗 NZ，12 宗 CN。6 宗有结构化来源 ID | 其余 30 宗须逐案补证，合成数据不可当成原厂标准 |
| 17 棵排故树 | 107 项测试，叠加译文后分支去向一致 | 指定一项可推翻首选假设的证据，禁止按模拟指令擅自试机 |
| 68 道独立题 | 分层 24 / 22 / 22，安全轴 14 道。覆盖 59 个不同主题 | 限定章节后，可与对应工单一起练习 |
| 57 道双语课末题 | 覆盖其余 57 个主题，36 道涉及高风险章节。每题三个选项，共 171 组双语解析 | 作答后按选项解释原因和现场要点，可重练。独立保存答题次数，不改正式卷成绩 |
| 40 组口述 | 场景、线索、步骤和英文交接短语均有内容 | 学员用英语明确说出未知条件、风险和移交对象 |

[逐项证据](apprentice-evidence.json) 的 pairs 列出先修、课级、双语脚注数量与题目覆盖。其中 direct 和 caseOnly 按正式卷与关联工单统计，另外的课末题由 [课末题校验脚本](../scripts/check-apprentice-quiz.mjs) 逐节比对。双元素数组按中文、英文排列。两侧 116 篇均有脚注定义，但仅 4 篇中文、5 篇英文直接链接本次检查的四类机构网站。脚注存在性不能证明标准名称、版本或适用范围正确。

## 已修正的高风险内容

- **触电急救**　中文原有带电剪线和抓衣物指令，且前文只给中国大陆号码。双语版都把保护救援者、从安全位置拨打新西兰 111、确认安全后评估反应与正常呼吸放在前面。保留中国大陆 120 的地域说明。即使已恢复，也要立即接受医疗评估。
- **隔离和电容**　撤去全球固定隔离步骤、通用放电电阻规格和低于 5 V 即可接触的暗示。用同一离线算例复核 1000 μF、540 V、5000 Ω，得初始能量 145.8 J、时间常数 5 秒、5 个时间常数后 3.64 V。学徒须解释泄放回路故障或反送电为何使预测失效。任何计算时间都不能批准接触。
- **仪表与维保**　移除未经证实的 EWRB 统一评分线、自动吊销执照、职业分类等同授权和年度维保自动等同 BWOF 等说法。重写接触器树中没有证据的 10 秒熔焊时限。保留原决策和分支 ID。
- **英文记录**　恢复 CASE-01 跳机时刻、02 额定流量、04 压差、09 降温时间和 24 三组线电压相别。CASE-24 的 398、372、396 V 平均值 388.67 V，最大绝对偏差 16.67 V，按平均值归一得 4.29%。去掉英语题 209 擅加的 5 分钟等待、206 的 6 台机组和 320 题干限定的输入类型。
- **不凝性气体**　取消仅凭停机时室温与压力换算温度相差 2～3 K 即可确认混空气的结论。用 [CoolProp 的两相状态计算](https://coolprop.org/coolprop/HighLevelAPI.html) 复核纯 R134a 的 20 °C 和 23 °C 饱和表压。在大气压为 1.01325 bar 的例题中，分别为 4.704 与 5.253 barG。机房 20 °C、试样仍有 23 °C 时，即使没有混入空气也会得到 3 K 的差值。此例未指定现场机组的工质。

## 尚待处理的证据

数字扫描比对遥测值及题干中的阿拉伯数字序列。首轮从 29 项降至 19 项，本轮[逐项复核 19 项](number-review.md)，包括 11 条工单记录与 8 道试题。修订后 10 项仍会因语序、数字写法或计数所在位置不同而命中，均已核对。另用 Playwright 在中文手机和英文桌面页面核对了这 8 道题的题干与配图加载。另有 34 个含汉字的英文叠加字段，均为 17 棵树各两条共用来源。它们由 editions.ts 固定，保留原名以便查找。脚本不审核图纸像素、未展开的口语语义、全部单位或每个题目的物理正确性。

下轮优先核查无结构化来源的案例、带电测试示例、厂商报警代码对应的固件和所有法定资格断言。中文原稿中的工具示范和英文增补细节都要用适用版本、页码和测量条件支撑。无法核实则明确写出假设，另给无需接近设备的读图题。

## 一课三次复核

1. **学徒**　在纸面上标出主电源、独立控制电源和储能点。给出一条必须停止的理由。用英文交接 “The display is dark. Stored energy is unverified. Please keep the isolation in place.”
2. **师傅**　只提供停机画面，追问哪个证据能证明隔离。若学员以屏幕、时间或单张表照放行，立即暂停，回到 safe.loto 与 safe.capacitor-discharge，换一个有异源供电的例题再测。
3. **技校教师**　同一案例先遮住结论，要求学员分别提交事实、假设、可证伪条件、复核记录。安全边界不成立须重练。通过后再让学员切换语言，根据同一测点、单位与时刻复述，避免凭选项位置记答案。

## 本轮直接核对的公开资料

- [WorkSafe NZ 电气紧急情况](https://www.worksafe.govt.nz/managing-health-and-safety/consumers/safe-living-with-electricity/what-to-do-in-an-electrical-emergency/) 支持 111 和电击后立即就医。面向消费者的示例不能直接当作工业机房救援许可。
- [ANZCOR Guideline 2 §2.3](https://www.anzcor.org/home/basic-life-support/guideline-2-managing-an-emergency/) 与 [Guideline 8](https://www.anzcor.org/home/basic-life-support/guideline-8-cardiopulmonary-resuscitation-cpr/) 支持危险评估、无反应且无正常呼吸时的复苏及 AED。
- [WorkSafe NZ 设备隔离](https://www.worksafe.govt.nz/topic-and-industry/machinery/keeping-workers-safe-with-machine-lockouts/) 覆盖多种能源、群组锁定、验证与恢复。具体程序取决于现场设备。
- [EWRB Limited Certificates](https://www.ewrb.govt.nz/licences/limited-certificates/) 和 [Supervision](https://www.ewrb.govt.nz/licences/licence-information/supervision/) 支持注册实习所需证书和监督要求。另查 [注册体系变化](https://www.ewrb.govt.nz/registration/changes-to-electrical-worker-registration/)，按实际牌照类别核实工作范围。

## 复跑

仓库根目录，Node.js 24。第一条只读，第二条重写本报告的 JSON 证据，第三条校验课末题和温压例题，第四条运行浏览器组件检查，最后一条运行项目原有校验。审计脚本沿用原版 overlay 对象逐项核对，不改教学引擎或外部知识库。

```powershell
node scripts/check-apprentice.mjs
node scripts/check-apprentice.mjs --write
node scripts/check-apprentice-quiz.mjs
node scripts/check-chapter-check.mjs
npm.cmd test
```

在另行构建的本机生产页面上，用 Playwright 检查中文 390 px 和英文 1440 px 各 116 章。空白用户配置下，59 章从文章进入本节测验后，预选章节与实际开卷题号集合都匹配。另 57 章提交课末题，中文选干扰项，英文选正确项，逐项核对判分和解析。两种页面未出现脚本报错或 HTTP 错误。实测仅覆盖本段所述流程，已有未交卷时会优先恢复原试卷。

首轮 5 项安全校验失败，修订后 0 项失败。项目内容门禁 0 错误、0 警告，模型、考题和现场工单回归通过。页面测试依赖的 Electric shock response、触电急救、Call 111 已保留。
