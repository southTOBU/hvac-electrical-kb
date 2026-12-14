# 全量审计与重构蓝图 · FIELD MASTER

基线是含本地修改的工作树，不是 HEAD。见 [源文件指纹](baseline.sha256) 与 [逐篇、逐图、逐树台账](inventory.md)。全目录逐文件读入，正文按结构和风险语句扫描，栅格图全部解码并检查缩略图；这不是逐句执业校审或原图接线认证。原始讲义、现场照片、设计存档不改写。旧说明的 114 已过期，校验器实际读到 116 篇、17 树、28 案，0 错误 0 警告。这个绿灯只说明结构通过。

## 优先级与迁移

|优先|基线定位|问题及重构验收|
|---|---|---|
|停教|`content/kb/safe/protective-earthing.md:14–55`、`fund/ohm.md:41`|把并联分流当接触电压保证，把 kVA 等同 kW，把 4 Ω 当外壳合格证。必须区分保护导体连续性、故障回路、接地极、自动切断及适用系统。|
|停教|`craft/nitrogen-brazing.md:33,54`、`draw/wiring-diagram.md:70`、`coldchain/field-interview-playbook.md:31`|手试气流、明火字样、联锁跳线、徒手判温给学徒错误示范。改成许可、非接触观察、独立量测，保护动作不清先停。|
|高|`src/engines/thermoEngine.ts:299–488`、`ThermoCycleBench.tsx:183,345`|跨临界仍显示 SC；P-h 多边形是归一化坐标而非物性；真空曲线八点硬编码，回升不能单独证明漏点或干燥。把物性、经验趋势和训练记录分开。|
|高|`core85Curriculum.ts:18–106`、`RoadmapHome.tsx`|第一张 LOTO 的两个前置一个在后、一个不在主线。电位、功率、表压与绝压、水侧能量平衡未形成台阶。先设停工界线，再按前置闭包排课。阅读打勾不等于持证。|
|高|`FieldCasebook.tsx:411,595,627,662`、`src/data/caseStudies/*Cases.ts`|已有六阶段和实测推演，不是纯问答；但标题泄底、初测前就能看提示。将现场描述与答案分离，先定假设与证伪方法再看仪表。保留复习通道。|
|中|`src/App.tsx:83,132,224`、`contentStore.ts:133–158`、`caseStudies/index.ts:1–17`、`scripts/export-vault.mjs:18`|七视图没有横向入口，哈希只记工作区，图谱孤立；目录、案例和导出多头注册。保留旧链接与进度键，新增按系统、现象、实验、安全检索的独立入口；模板文件与校验同步。|
|中|`blueprint.css`、`App.tsx:322`|两套色板，没有阅读纸色；窄屏不宜横塞整套仪表。保留机房仪器语义，操作区与正文分开，检查主题、焦点、窄屏读数与图内溢出。|

## 案例覆盖

原六组：冷站含流量复合故障和旁路；冷链含化霜漏电、抽空、回油；VRF 含通讯、供电、阀失步；RTU/AHU 含风量、排水和堵转；电控含切换事故、三相失衡、保护链；NZ 日常仅各一宗保养、安装、合规。缺少容易被新人当成设备故障的量程映射、独立基准失准，以及必须拒绝复位的接班险情。新增合成训练，不编造真实工单。通用顺序：界定权限与危险 → 固定时间、负荷和位置 → 列竞争假设 → 选能区分两者的测点 → 写出反证 → 分步揭读数 → 同条件复测、恢复保护并签交。

## 交互迁移

逐个 SVG、React Flow、图文代码块、照片与决策树见台账。`CircuitMultimeterLab` 四组读数来自 `readings` 字典，不能冒充求解器；`ElectricalLabs` 的星三角、自锁、绝缘在拆解页第三层；`ObjectAnatomyDeck` 的冷机是情景快照，TXV 是线性偏差，接触器、抽空为离散状态。`RealPlantTour` 的柜门、柜内、WebCTRL 叠层是模拟而非实机反馈；`MasterTriageBench` 用单断点，不能外推到多断点。保留原件和练习入口，优先建立可重复计算、可记录证据的实验层；模型必须说明有效域、验证基准及不可推论的结论。

技术路线：React 18 + Vite 5 + TypeScript，沿用 MiniSearch、Motion、Radix 和 React Flow；对照 GitHub `xyflow/xyflow`、`d3/d3`、`mrdoob/three.js` 及上游文档，曲线仅引入 d3-shape，结构件按需加载 Three.js，避免再引入整套图表或 UI 框架。原型 HTML 不进生产包。
