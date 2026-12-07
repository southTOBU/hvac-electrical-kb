import type { FieldCaseStudy } from './types';

export const VRF_CASES: FieldCaseStudy[] = [
  {
    id: 'case-11',
    caseNo: 'CASE-11',
    title: '酒店整层多联机闪报 U4、外机主板全黑——差点白花 ¥12,000 的 5V 电源轨“假死”案',
    subtitle: '高压传感器内部进水短路拉死 5V 轨引发开关电源打嗝保护，二分法拔插瞬间救活主控板',
    family: 'vrf',
    familyLabel: '多联机与变频系统 (VRF / Inverter)',
    region: 'CN',
    tier: 'Tier 1 原厂/大型承包商',
    difficulty: '中级实战 (85分必会)',
    provenance: '高保真行业综合实录（基于大金/主流商业多联机售后实案与澳新一线维保经验提炼）',
    equipment: '大金 Daikin VRV-X 商用多联机（RXYQ16ABY1 + RXYQ14ABY1 双模块组合 30HP，380V 3P+N+PE，R410A，拖带 22 台暗藏风管机）',
    siteContext:
      '上海静安区五星级商务酒店 12F 行政客房层，晚高峰 19:30 整层 22 台客房线控器集体闪报 U4（内外机传输异常）。前维保商学徒上屋顶看了一眼主机 A1P 主控板指示灯全黑、测量进线 380V 有电，直接报出 ¥12,000“更换主控板 + 变频板套餐”且要等货 3 天，酒店工程总监急电求助。',
    skillTags: ['真凶与替罪羊隔离', '变频直流母线与电源轨', '通讯/传感器/步进阀排查', '安全规范/LOTO/放电'],
    linkedKps: [
      'chiller.vrf-diagnostics',
      'inv.dc-bus',
      'sens.pressure-transducer',
      'sens.unit-comm',
      'safe.capacitor-discharge',
      'mind.murderer-vs-victim',
    ],
    stage1ClientCall: {
      callerRole: '五星级酒店工程总监（值班急电）',
      rawComplaint:
        '12 楼整层 22 间行政套房空调全罢工了，线控器清一色闪 U4！刚才驻场小工上屋顶查了，说 380V 电源正常但大金外机主板灯全灭了、彻底烧死了，让我赶紧批一万二买新主控板和变频板。现在客人投诉电话快打爆了，你们能不能带块现货主板过来连夜换掉？',
      hiddenNoiseWarning:
        '双重误导陷阱：① 22 台内机集体报 U4 极易把新手骗去拆吊顶查 F1-F2 通讯线；② 外机主板“全黑不亮”极易让人条件反射断定主板烧毁。主板灯灭不等于主板死了——如果直流母线活着、只是低压 5V 电源轨被外部传感器短路拉死，开关电源会进入“打嗝保护（Hiccup Mode）”，装上新主板照样全黑甚至烧板！',
    },
    stage2SiteSurvey: {
      safetyFirst:
        '【致命高压警示】外机主控板指示灯全黑时，新手最容易误判“没电了”而徒手触碰散热片与电容端子！大金 VRV-X 只要 380V 主电源未断，整流后直流母线 P-N 依然潜伏 538V 致命高压。带电测量必须使用 CAT III 1000V 绝缘表笔与单手操作；凡插拔任何电路板接插件前，必须严格执行断电挂牌（LOTO）并实测直流母线 P-N 泄放至 < 5V DC。',
      fiveSenses30s:
        '上屋顶打开主机（Master RXYQ16）电控箱盖：整机无压缩机/风机动作；A1P 主控板绿色监测灯 HAP 与 H1P~H7P 数码状态灯彻底熄灭；但肉眼扫视主控板及变频板：无任何焦糊气味、陶瓷主保险 F1U/F2U 完好、电解电容无鼓包漏液、板背无壁虎/虫尸击穿痕。将耳朵贴近 A1P 开关电源高频变压器约 10cm 处静听，可辨识出极其微弱的周期性“哒、哒、哒”高频打嗝声（约每秒 2 次）——这是开关电源次级过流保护反复尝试重启的铁证！',
      telemetry: [
        {
          label: '室外机进线三相电压 (L1-L2-L3)',
          value: '382V / 381V / 383V AC',
          normalRef: '380V ±10% (342~418V)',
          status: 'normal',
        },
        {
          label: '变频直流母线电压 (P-N 端子)',
          value: '538.2V DC (高压存活!)',
          normalRef: '510~550V DC (380V×√2≈537V)',
          status: 'normal',
        },
        {
          label: '主控板 A1P 绿灯 HAP 及状态灯',
          value: '完全熄灭（伴有开关变压器微弱打嗝声）',
          normalRef: 'HAP 绿灯 1Hz 规律闪烁',
          status: 'alarm',
        },
        {
          label: '内外机通讯端子 F1-F2 电压',
          value: '0.0V DC',
          normalRef: '约 16V DC 叠加通讯脉冲波',
          status: 'alarm',
        },
        {
          label: '主控板 +5V 传感供电轨 (+5V - GND)',
          value: '0.35V DC (被死死拉塌!)',
          normalRef: '4.95 ~ 5.05V DC 稳态输出',
          status: 'alarm',
        },
        {
          label: '12F 22 台室内机线控器报错',
          value: '全层 22 台同报 U4',
          normalRef: '无故障代码',
          status: 'alarm',
        },
      ],
    },
    stage3Hypothesis: {
      promptQuestion:
        '面对“380V 与 538V 直流母线全部正常、但主板全黑、+5V 轨跌至 0.35V 且全层报 U4”的现场数据，你的第一手必杀诊断动作是什么？',
      options: [
        {
          id: 'opt-a',
          text: '进线 380V 和直流母线 538V 都已经送到主板了，但 HAP 绿灯完全不亮且 F1-F2 没电压，确凿证明 A1P 主控板开关电源已烧毁，立即批准 ¥12,000 订购并更换新主控板。',
          isBestFirstMove: false,
          bossFeedback:
            '典型花冤枉钱背大锅！538V 母线活着且开关变压器发出微弱“哒哒”打嗝声，说明主控板开关电源初级没死，而是次级 +5V 轨被外部严重短路拽到 0.35V 触发了过流自保！你现在花 ¥12,000 买块新板回来把原插头一插，新板瞬间跟着全黑，轻则当场打脸，重则烧毁新板 LDO 稳压芯片。',
        },
        {
          id: 'opt-b',
          text: '怀疑外部 5V/12V 低压外设（如露天高压/低压压力传感器、电子膨胀阀线圈或通讯总线）内部短路拖垮主板电源轨：先执行断电放电至 <5V，用“二分法”逐组拔除外部低压接插件后再短暂上电，看 +5V 轨与 HAP 绿灯是否瞬间复活。',
          isBestFirstMove: true,
          bossFeedback:
            '20 年老炮的手术刀逻辑！开关电源过流打嗝时，先脱开所有外部寄生负载（尤其是露天经受风吹雨淋的 3 线制 5V 压力传感器 S1NPH/S1NPL），一秒即可把“主板内伤”和“外设拖死”切得干干净净，零成本锁死真凶！',
        },
        {
          id: 'opt-c',
          text: '严格按故障代码 U4（内外机通讯异常）排查：先让助手带梯子进 12F 22 间客房逐一拆开检修口，检查每台内机 F1-F2 接线极性、屏蔽层接地与终端电阻。',
          isBestFirstMove: false,
          bossFeedback:
            '彻底被症状牵着鼻子走！F1-F2 的 16V 通讯载波本就是由外机主机 A1P 主控板发出来的，现在主机自己都没醒（全黑死机），22 台内机收不到主机心跳当然集体喊 U4！半夜去掀 22 间五星级客房的吊顶查受害者，既扰民又白费 4 小时。',
        },
      ],
      bossMasterLogic:
        '【多联机供电因果链穿透】完整因果链为：露天高压传感器（S1NPH）防水帽渗雨导致内部稳压芯片 VCC-GND 死短路（1.4 Ω）→ 将主控板公用 +5V 轨拉塌至 0.35V → 开关电源 PWM 控制器侦测次级过流进入间歇“打嗝保护”→ 主控板 MCU 无法起振、HAP 熄灭 → 主板停止向 F1-F2 发出 16V 载波 → 12F 全部 22 台内机集体失联报 U4。记住：凡是“母线高压在、低压 5V 塌、主板无烧痕”，90% 是外围 5V 传感器/阀件短路把主板按在水里憋死了，主板本人无辜！',
    },
    stage4Verification: [
      {
        stepNo: 1,
        instrument: 'Fluke 87V 数字万用表（DC 电压档 + 最小/最大捕获）',
        action:
          '在带电状态下谨慎点测 A1P 主控板开关电源次级测试点（+5V、+12V、+15V 对 GND 直流电压），确认并非主保险断路而是过流保护塌陷。',
        observedReading: '+5V 轨实测 0.35V DC（剧烈抖动）；+12V 轨仅 1.8V 脉冲跳变；+15V 轨仅 2.1V 脉冲跳变，跳动频率与高频变压器“哒哒”打嗝声完全同步。',
        deduction: '铁证确认：开关电源初级正常、正在反复尝试拉起次级供电，次级某一路存在近乎零欧姆的硬短路！',
      },
      {
        stepNo: 2,
        instrument: '挂牌锁具（LOTO）+ Fluke 87V（确认直流母线 < 5V DC）',
        action:
          '拉下屋顶隔离开关并上锁挂牌，等待并用放电电阻确认直流母线 P-N 降至 1.8V DC（<5V 安全线）。一次性拔除 A1P 板上所有通向机外的低压外设插头：高压传感器 X32A (S1NPH)、低压传感器 X31A (S1NPL)、F1-F2 通讯排插及盘管感温包群组，短暂送电观察主板状态。',
        observedReading: '合闸不到 1 秒，A1P 主控板绿色 HAP 灯瞬间亮起并规律 1Hz 闪烁！实测 +5V 轨笔直恢复 5.01V DC，+12V = 12.04V DC，+15V = 15.02V DC！',
        deduction: '一锤定音：价值 ¥12,000 的 A1P 主控板与变频板 100% 完好无损！真凶确凿藏在刚才拔掉的那几组低压外设中。',
      },
      {
        stepNo: 3,
        instrument: '二分法逐一插回定位（每次插拔均严格断电并确认母线 < 5V DC）',
        action:
          '断电放电后先插回 F1-F2 通讯线、全部感温包及低压传感器 X31A (S1NPL)，送电验证；随后再次断电放电，单独插回高压压力传感器 X32A (S1NPH) 后送电。',
        observedReading: '前几组全部插回后主板一切正常、12F 22 台内机 U4 报警自动消失；一旦把高压压力传感器 X32A (S1NPH) 插上，+5V 轨瞬间崩塌回 0.35V DC，HAP 绿灯即刻熄灭！',
        deduction: '真凶精准锁定：高压压力传感器 S1NPH（3 线制 0~4.2 MPa，红 +5V / 白信号 / 黑 GND）或其引线束短路！',
      },
      {
        stepNo: 4,
        instrument: 'Fluke 87V 电阻档 + 剥开传感器防水护套目视检查',
        action:
          '拔下 X32A 插头并顺线查至高压排气管上的 S1NPH 传感器本体，脱开传感器端接插件，用万用表测量传感器红线（+5V）与黑线（GND）间直流电阻并检查尾端封装胶。',
        observedReading: '传感器红-黑供电脚实测 1.4 Ω 硬短路（正常新品内部阻值 > 2 kΩ / 正向二极管特性）；扒开橡胶防水套发现尾端环氧灌封胶开裂，内部铜针布满绿锈水渍（屋顶梅雨顺着朝上的线束倒灌进传感器）。',
        deduction: '完整闭环：雨水沿无滴水弯的传感器线缆倒灌入 S1NPH 内部芯片，击穿 +5V 与 GND 之间电路（1.4 Ω），整栋楼 U4 谜案水落石出！',
      },
    ],
    stage5RepairAndSignOff: {
      rootCauseFinal:
        '大金 VRV-X 主机高压压力传感器（S1NPH，3 线 5V 比例输出型）因尾端线束未做滴水弯导致屋顶雨水渗入灌封腔，引发内部芯片 +5V 对 GND 死短路（1.4 Ω），把 A1P 主控板 +5V 供电轨强行拉塌至 0.35V DC，触发开关电源过流打嗝熄屏，连带 F1-F2 通讯载波消失，酿成整层 22 台客房集体 U4 停机。',
      partsAndTools: [
        '大金原厂高压压力传感器 S1NPH（1/4" SAE 顶针式喇叭口接口，0~4.2 MPa / 0.5~4.5V DC）',
        '17mm / 19mm 开口力矩扳手（15~18 N·m）+ 少量原厂 POE 冷冻油（润滑喇叭口密封面）',
        '耐候防水硅脂（Dielectric Grease）+ 自粘防水绝缘胶带 + 抗紫外线扎带（制作下垂滴水弯）',
        'Fluke 87V 万用表 + 校准数字冷媒压力表（Testo 550s，用于复核传感器输出精度）',
        '肥皂水检漏剂 / 电子卤素检漏仪（更换后检漏）',
      ],
      repairSteps: [
        '执行屋顶配电箱 LOTO 断电上锁，复测直流母线 P-N 电压 < 5V DC 后，彻底拆除损坏的 S1NPH 线束插头。',
        '利用双扳手反力法缓慢旋松旧高压传感器铜螺母，先微松 1 圈确认管路接口内的气门芯（Schrader Valve）顶针密封良好、无大量喷氟；迅速取下旧传感器（如气门芯微漏，则改用带压气门芯拆装阀更换气门芯或先回收冷媒）。',
        '在全新原厂 S1NPH 喇叭口锥面涂抹极薄一层洁净 POE 油，手工对丝旋入并用力矩扳手紧固至 16 N·m，随后用肥皂水及卤素检漏仪确认零泄漏。',
        '在 3 芯插头内涂覆防潮绝缘硅脂，用防水自粘胶带严密包扎尾端，并将传感器引线先向下弯出 U 型“滴水弯”再用抗 UV 扎带固定，彻底杜绝雨水顺线倒灌。',
        '解除 LOTO 送电，观察主板 HAP 恢复正常闪烁且 22 台内机 U4 报警自动清零；接上数字冷媒表进行带载试机，对比外机点检模式（Mode 1）显示高压值与机械/数字实测表压，确认两者误差 ≤ 0.2 bar。',
      ],
      acceptanceData: [
        '主控板次级供电稳态：+5V = 5.01V DC / +12V = 12.04V DC / +15V = 15.02V DC，HAP 绿灯 1Hz 稳定闪烁',
        '内外机通讯 F1-F2 总线电压：16.2V DC（叠加脉冲清晰），12F 全部 22 台客房内机在线零报错',
        '制冷带载核验：Testo 550s 实测高压 24.7 barG vs 外机点检读取高压 24.8 barG（传感器反馈信号 2.86V DC 吻合 P-V 曲线）',
        '客房降温验收：12F 抽检 4 间客房 25 分钟内室温由 28.5°C 降至 22.0°C，为酒店直接节省 ¥11,000+ 无效换板费并免去 3 天停机损失',
      ],
      nzJobSheetEn: `SIMPRO SERVICE JOB SHEET — COMMERCIAL VRF BREAKDOWN
Site: Jing'an 5-Star Hotel (Level 12 Executive Wing — Roof Plant)
Asset: Daikin VRV-X 30HP System (Master RXYQ16ABY1 + Slave RXYQ14ABY1, R410A)
Reported Fault: All 22x Level 12 FCU wall controllers flashing 'U4' comms fault. Previous contractor diagnosed dead A1P Main PCB (LEDs off) and quoted RMB 12,000 PCB replacement.

Diagnostics & Root Cause:
- Verified 382V 3-phase supply healthy; DC Bus P-N live at 538.2V DC (SMPS primary intact, faint overcurrent hiccup audible).
- Measured A1P +5V DC sensor rail collapsed to 0.35V DC; F1-F2 comms bus dead at 0.0V DC.
- Executed LOTO & discharged DC bus to <5V DC. Performed half-split isolation of external low-voltage harnesses: A1P immediately booted (+5.01V DC stable, HAP LED 1Hz normal) with external peripherals unplugged.
- Isolated fault to High-Pressure Transducer S1NPH (X32A): moisture ingress down unlooped cable caused dead short (1.4 Ohms) between +5V (Red) and GND (Black), clamping SMPS +5V rail and blacking out A1P.

Work Carried Out:
1. Verified Schrader valve seating integrity; replaced S1NPH with genuine Daikin OEM HP transducer, torqued flare to 16 N·m and leak-tested clear.
2. Applied dielectric grease to connector, waterproofed boot, and formed downward drip-loop on wiring harness to prevent repeat rain ingress.
3. Re-energised system; cleared U4 fault across all 22 IDUs. Cross-checked ODU service monitor HP (24.8 barG) against calibrated Testo 550s manifold (24.7 barG) under load — within 0.1 bar tolerance.

Status: COMPLETED & HANDED OVER. Saved client ~RMB 11,000 in unnecessary PCB replacement; zero downtime overnight.`,
    },
    stage6PostMortem: {
      whatYouLearn: [
        '开关电源“打嗝保护（Hiccup Mode）”识破术：只要 538V 直流母线在、无烧焦炸管，却听到变压器微弱“哒哒”声且 +5V 被压在 0.几伏，90% 是外部负载短路把主板拉入自保，而非主板烧毁。',
        '看透故障码的因果层级：U4（通讯故障）只是末端症状。先看外机主机是否存活、F1-F2 有无 16V 载波，再决定往屋顶查还是往吊顶查。',
        '低压传感器防水细节决定复发率：屋顶暴露的所有 3 线压力传感器必须做 U 型下垂“滴水弯”并涂硅脂，否则一场暴雨就能让雨水顺着线皮灌进灌封腔再次干翻整套多联机。',
      ],
      rookieTrapToAvoid:
        '看到主板灯全灭且进线 380V 正常就直接判主板死刑并报天价换板——既没测 +5V 次级电压，也没拔外设做半切隔离。等新主板装上去依然全黑甚至被短路的传感器烧毁时，赔钱又丢口碑。',
      gameRuleTakeaway: '主板黑屏先测母线再测 5V，5V 被拉死先拔外设——永远不要给替罪羊开一万块的换板账单。',
    },
  },
  {
    id: 'case-12',
    caseNo: 'CASE-12',
    title: '奥克兰 CBD 写字楼 VRV IV 升频秒跳 L5 与 30mA 漏保——盲换变频板险遭“二连杀”深度抢修',
    subtitle: '严格 LOTO + 565V 直流母线泄放 + 500V 兆欧表揪出 0.04 MΩ 接地压缩机，六管静态测试保住新变频板并完成充氮换压全流程',
    family: 'vrf',
    familyLabel: '多联机与变频系统 (VRF / Inverter)',
    region: 'NZ',
    tier: 'Tier 1 原厂/大型承包商',
    difficulty: '大型综合 (100%+ 进阶)',
    provenance: '高保真行业综合实录（基于大金/主流商业多联机售后实案与澳新一线维保经验提炼）',
    equipment: 'Daikin VRV IV 商用全变频多联机（RXYQ16TY1，400V 3P+N+E 50Hz，R410A，配全变频涡旋压缩机 JT150G-P8Y1）',
    siteContext:
      '新西兰奥克兰 CBD 商业写字楼 8F 屋顶机房。周一早高峰开机瞬间压缩机刚起频即报 L5（变频瞬时过流）并同时跳脱配电盘 40A 30mA Type-B RCBO。上周五另一家分包商学徒没摇绝缘就先换了一块价值 NZ$3,800 的全新原厂 A3P 变频板，通电升频 2 秒内再次跳闸，学徒以为把新板也烧穿了并甩锅“物业漏保太敏感”。物业经理震怒换人，急调 Tier 1 资深技师救场。',
    skillTags: ['真凶与替罪羊隔离', '变频直流母线与电源轨', '安全规范/LOTO/放电', '兆欧表与静态二极管检测', '充氮钎焊/抽真空/定量加注'],
    linkedKps: [
      'chiller.vrf-diagnostics',
      'inv.architecture',
      'inv.dc-bus',
      'inv.ipm',
      'safe.loto',
      'safe.capacitor-discharge',
      'meter.megger',
      'craft.nitrogen-brazing',
      'craft.deep-vacuum',
      'craft.recovery-charging',
      'mind.murderer-vs-victim',
    ],
    stage1ClientCall: {
      callerRole: 'Auckland CBD Commercial Tower Facilities Manager (物业工程经理)',
      rawComplaint:
        'Level 8 和 Level 9 整整两层办公租户没空调了！上周五原来的承包商说报 L5 是变频板坏了，花 NZ$3,800 换了一块全新大金变频板，结果一开机不到 2 秒又跳 L5 和 30mA RCBO！他们非说可能是新板子 DOA 或者我们楼里的 30mA 漏保不兼容，想把漏保换成普通空开再试机。我当场叫停了，你们赶紧派真正懂行的老师傅上来看看！',
      hiddenNoiseWarning:
        '致命连环陷阱：① 千万不要听信“变频器容易误跳 30mA RCBO”而去拆除/短接漏保——此时漏保正在拿命救人和救电路板！② 千万不要仅凭普通万用表测出压缩机三相直阻平衡（0.62Ω）就放行压缩机——普通万用表 3V 测试电压绝对测不出 565V 高压下的绝缘击穿！',
    },
    stage2SiteSurvey: {
      safetyFirst:
        '【澳新 AS/NZS 4836 & AS/NZS 3000 生死红线】新西兰三相 400V 经整流后直流母线高达 565V DC（400×√2≈565.7V）！开箱任何作业前必须严格执行：① 屋顶旋转隔离开关上锁挂牌（LOTO）；② Prove-Test-Prove（在标准验电源校验测试笔 → 验电 L1/L2/L3 对 N/E 为 0.0V → 再回验测试笔）；③ 用 1kΩ/50W 绝缘放电电阻棒对 P-N 电解大电容主动放电，实测 P-N 与 P/N 对地均 < 5V DC 才准动螺丝刀！绝不可在连接变频板状态下打兆欧表！',
      fiveSenses30s:
        '屋顶机械间配电箱 40A 30mA RCBO 处于脱扣状态。地上纸箱里躺着周五拆下的旧 A3P 变频板，凑近能闻到一丝尖锐的半导体焦糊味；机内刚装上的全新 A3P 变频板目视整洁无炸裂痕。绕至压缩机腔体，掀开压缩机接线盒橡皮盖发现顶部穿线护套老化开裂、接线柱周围留有干涸的冷凝水渍，W 相铜插簧有轻微高温变色。',
      telemetry: [
        {
          label: '故障代码与配电保护状态',
          value: 'L5 (变频瞬时过流) + 40A 30mA RCBO 秒跳',
          normalRef: '无代码、RCBO 稳态合闸',
          status: 'alarm',
        },
        {
          label: '断电隔离前实测电源进线 (L1-L2-L3)',
          value: '402V / 401V / 403V AC (50Hz)',
          normalRef: '400V ±6% (NZ 三相电网)',
          status: 'normal',
        },
        {
          label: '断电瞬间直流母线残余电压 (P-N)',
          value: '565.4V DC (高危致命!)',
          normalRef: '拆线操作前必须泄放至 < 5V DC',
          status: 'alarm',
        },
        {
          label: '脱开 UVW 后压缩机对地绝缘 (500V DC 兆欧表)',
          value: '0.04 MΩ (40 kΩ 严重接地击穿!)',
          normalRef: '> 20 MΩ (健康冷态通常 > 100 MΩ)',
          status: 'alarm',
        },
        {
          label: '压缩机三相相间直阻 (普通表测 U-V/V-W/W-U)',
          value: '0.62Ω / 0.61Ω / 0.63Ω (极其具有欺骗性的平衡!)',
          normalRef: '三相对称 0.5~0.8Ω',
          status: 'warn',
        },
        {
          label: '新变频板 IPM 6只续流二极管压降 (静态检测)',
          value: '上桥 0.48V×3 / 下桥 0.48V×3 (全部完好均衡)',
          normalRef: '正向 0.40~0.55V 均衡，反向 OL',
          status: 'normal',
        },
      ],
    },
    stage3Hypothesis: {
      promptQuestion:
        '面对“刚换 NZ$3,800 新变频板升频 2 秒即跳 L5 + 30mA RCBO”的危局，你的第一步专业动作应该是什么？',
      options: [
        {
          id: 'opt-a',
          text: '严守 LOTO + Prove-Test-Prove 并泄放 565V 直流母线至 <5V，彻底拆离压缩机 U/V/W 三相线；先用 500V DC 兆欧表摇测压缩机对地绝缘揪出真凶，再对新/旧两块变频板 IPM 做六路二极管静态压降检测，判断新板是否侥幸存活。',
          isBestFirstMove: true,
          bossFeedback:
            '教科书级 Tier 1 大师手笔！先用 500V 兆欧表把“凶手（接地压缩机）”和“受害者（变频板）”物理剥离，同时用六管二极管法验明新板生死——既阻止了盲目二次烧板，又为客户省下重复订购第二块 NZ$3,800 变频板的冤枉钱！',
        },
        {
          id: 'opt-b',
          text: '把配电盘里的 30mA RCBO 临时替换为 300mA 或普通 40A 空气开关以消除“变频器漏电误跳”，然后开机钳测压缩机 U/V/W 运行电流抓波形。',
          isBestFirstMove: false,
          bossFeedback:
            '严重违反新西兰 AS/NZS 3000 电气法规且极其危险！在压缩机对地绝缘仅 0.04 MΩ 的状态下拆除 30mA 漏保强行开机，565V 直流母线接地短路电流将直接劈穿全新变频板 IPM，2 秒内炸出一团电弧火花，彻底报废 NZ$3,800 新板甚至伤人！',
        },
        {
          id: 'opt-c',
          text: '用普通数字万用表测压缩机 U-V / V-W / W-U 绕组电阻均为 0.62Ω 左右极其对称，判定压缩机电机正常，向大金原厂申请把刚装上的新变频板按 DOA（新品不良）走质保换货。',
          isBestFirstMove: false,
          bossFeedback:
            '最经典的“万用表盲区”死法！线圈漆包线在端部碳化击穿对钢壳漏电（0.04 MΩ）时，相间直阻依然可以保持 0.62Ω 完美平衡！万用表内部测试电池不到 3V，根本无法激发高压漏电通道，只有 500V DC 兆欧表才能扒光它的画皮。',
        },
      ],
      bossMasterLogic:
        '【变频驱动系统凶手-受害者铁律】L5 瞬时过流 + 30mA RCBO 同步动作 = 压缩机绕组或线束在 565V PWM 斩波高压下瞬间对地打火泄流！旧板之所以阵亡（W-N 击穿 0.002V），是因为原机接地故障在断路器动作前就击穿了单相下桥 IGBT；而周五学徒盲换的新板之所以侥幸生还（六只续流二极管压降 0.48V 完美对称），全靠 30mA RCBO + IPM 退饱和检测在毫秒级切电救了它一命！这就是为什么不测兆欧表绝不准装板、不测六管绝不准判死刑。',
    },
    stage4Verification: [
      {
        stepNo: 1,
        instrument: 'LOTO 锁具 + Fluke PRV240 验电源 + Fluke 87V + 1kΩ/50W 放电电阻棒',
        action:
          '锁死屋顶 400V 隔离开关并挂个人危险牌，严格执行 Prove-Test-Prove 确认进线 0.0V AC。测得 P-N 直流母线残压 565.4V DC 后接入绝缘放电电阻泄放，复测确认 P-N 与 P/N 对地均降至 1.2V DC（<5V 安全阈值）。',
        observedReading: '进线 0.0V AC；母线经电阻放电后稳定在 1.2V DC，安全解锁作业窗口。',
        deduction: '彻底排除 565V 电容触电及带电拆线拉弧击穿 IGBT 栅极的风险。',
      },
      {
        stepNo: 2,
        instrument: 'Fluke 1507 绝缘电阻测试仪（500V DC 档——严禁接板摇测！）',
        action:
          '彻底拔离压缩机 U/V/W 线束，先将测试夹直接夹在压缩机本体玻璃烧结接线柱（Fusite Pins）与干净铜管/接地螺丝之间，施加 500V DC 绝缘测试（同时另测脱开的线束本体对地绝缘排除磨皮）。',
        observedReading: '脱开的 U/V/W 线束对地绝缘 > 550 MΩ（完好）；压缩机本体接线柱 U/V/W 对外壳实测 0.04 MΩ（40 kΩ），500V 电压瞬间被拉低至 180V！',
        deduction: '铁证如山：压缩机定子绕组内部绝缘彻底对地击穿（真凶落网），并非线束磨皮！',
      },
      {
        stepNo: 3,
        instrument: 'Fluke 87V 数字万用表（二极管压降档）',
        action:
          '在完全断电且 UVW 脱开状态下，分别对机内刚装的“新 A3P 变频板”与纸箱里的“旧 A3P 变频板”执行 IPM 六管静态压降测试（黑表笔接 P、红表笔依次测 U/V/W 查上桥 3 管；红表笔接 N、黑表笔依次测 U/V/W 查下桥 3 管；再全部反测核对 OL）。',
        observedReading:
          '旧板：W-N 下桥实测 0.002V 蜂鸣死短路（IGBT 彻底击穿）；新板：上桥 0.481V / 0.479V / 0.482V，下桥 0.480V / 0.483V / 0.479V，反测全部 OL，六路均衡无瑕！',
        deduction: '双喜临门：旧板确为被接地压缩机拉死；新板因 30mA RCBO 与 L5 快速保护及时断电得以幸免，无需重复报废 NZ$3,800 新变频板！',
      },
      {
        stepNo: 4,
        instrument: 'POE/PVE 冷冻油酸度检测试剂盒（Sporlan Acid Test Kit）',
        action:
          '冷媒彻底回收后拆出故障压缩机，从吸气口/油底壳倾倒取样 10 mL FVC68D 冷冻油，滴入酸度检测管摇匀比色，评估绕组打火烧毁是否已导致系统酸化。',
        observedReading: '油样颜色微暗伴轻微焦味，酸度试剂由紫蓝色变为琥珀黄绿色（轻中度酸化阳性）。',
        deduction: '必须按烧机清洁工艺加装临时/专用吸气烧毁过滤干燥器并在 48 小时后复测油酸度，绝不可直接换压缩机了事，否则残酸半年内会溶蚀新压机漆包线导致连环烧机！',
      },
    ],
    stage5RepairAndSignOff: {
      rootCauseFinal:
        '大金 VRV IV 变频涡旋压缩机（JT150G-P8Y1）定子绕组对地绝缘击穿（500V 兆欧表仅 0.04 MΩ），升频调制瞬间触发接地漏电（30mA RCBO 动作）与瞬时过流（L5），已烧毁原机 A3P 变频板 W 相下桥 IGBT（0.002V 短路）；前分包商未摇绝缘盲换新板险遭连杀，所幸 30mA RCBO 快速保护保住了新板 IPM（六管 0.48V 均衡）。',
      partsAndTools: [
        '大金原厂全变频涡旋压缩机（JT150G-P8Y1，含原厂定量 FVC68D PVE 油）+ 新减震脚垫与压机终端护套',
        '耐酸烧毁清洁用吸气/液管过滤干燥器（Danfoss DAS / Sporlan Catch-All 适配管径）+ 新压机 UVW 耐高温插簧',
        '无氧氮气（OFN）钢瓶 + 双级减压阀 + 流量计（0.2~0.3 bar / 3~5 L/min 充氮保护焊）+ 15% 含银焊条（Sil-Fos 15）',
        '氧乙炔焊具 + 防火毯 + NZ 动火作业许可证（Hot Works Permit）+ 灭火器',
        'Appion G5Twin 回收机 + 洁净抽空回收钢瓶 + Fieldpiece VP85 双级真空泵 + BluVac 数显微米真空计',
        '精度 1g 电子冷媒秤 + 原装全新液态 R410A 冷媒 + Fluke 1507 兆欧表 + Fluke 87V + 油酸检测试剂盒',
      ],
      repairSteps: [
        '办理屋顶动火许可与 LOTO 隔离；使用回收机将系统全部 R410A 回收至专用钢瓶并精确称重登记（符合新西兰 EPA / HFC 冷媒台账法规）。',
        '通入低压 OFN 氮气置换系统残余冷媒（严禁直接明火烧烤含 R410A 管路产生剧毒氟化氢/光气！），稳妥卸下烧毁压缩机并提取油样完成酸度测试。',
        '安装新压缩机前，先用 500V 兆欧表复测全新压缩机冷态对地绝缘（实测 > 550 MΩ 合格），检查新配线防水护套与热导硅脂。',
        '全程开启 0.25 bar / 4 L/min 连续无氧氮气（OFN）管内吹扫保护，采用 15% 银焊条高质量钎焊新压缩机排/吸气管口及烧毁清洁干燥过滤器，确保管内零氧化黑皮！',
        '采用干燥 OFN 进行 38.0 barG（3.8 MPa）高强度保压查漏 60 分钟（温补后零压降）+ 肥皂水复检所有焊点；随后拆气门芯接大口径真空管深抽真空至 380 microns，隔离真空泵执行 15 分钟真空反弹保压测试（15 分钟后稳定在 410 microns，升幅 < 50 microns 合格）。',
        '通过精确电子秤按铭牌基准量（9.40 kg）+ 实测管长追加量（4.20 kg）= 13.60 kg 精确液态定量加注全新 R410A；重接 UVW 端子，送电先给曲轴箱加热带预热 ≥ 6 小时，随后启动满负荷制冷调试并在运行 48 小时后复检油酸度并按需拆除临时烧毁滤芯。',
      ],
      acceptanceData: [
        '新压缩机冷态对地绝缘（500V DC 兆欧表）：> 550 MΩ（完美达标）',
        'OFN 强度气密试验：38.0 barG 保压 60 分钟，温度补偿后压降 0.00 bar',
        '深度真空与反弹衰减测试：极限抽至 380 microns，关闭阀门 15 分钟衰减稳态 410 microns（无泄漏、无残余水分）',
        'R410A 液态精准定量加注：13.60 kg（同步登记 NZ HFC Refrigerant Log）',
        '满载制冷升频至 82 Hz 稳态：压缩机三相电流 14.2A / 14.3A / 14.1A 均衡，对地泄漏电流 < 3.5 mA（30mA RCBO 纹丝不动），排气过热度 24.0 K，吸气过热度 6.5 K，零 L5 故障',
      ],
      nzJobSheetEn: `SIMPRO SERVICE JOB SHEET — TIER 1 COMMERCIAL HVAC (AUCKLAND CBD)
Site: Commercial Office Tower, Queen St, Auckland CBD (Roof Plantroom serving L8 & L9)
Asset: Daikin VRV IV RXYQ16TY1 (400V 3P+N+E 50Hz, R410A, Compressor JT150G-P8Y1)
Reported Fault: Instantaneous 'L5' Inverter Overcurrent & 40A 30mA Type-B RCBO trip on compressor start. Previous subcontractor replaced A3P Inverter PCB (NZ$3,800) without insulation testing; tripped again within 2 sec.

Safety, Diagnostics & Root Cause:
- Executed strict AS/NZS 4836 LOTO at roof isolator + Prove-Test-Prove (0.0V AC confirmed). Discharged 565.4V DC bus to 1.2V DC (<5V threshold) via 1kΩ/50W resistor prior to disconnecting UVW leads.
- 500V DC Megger (Fluke 1507) on compressor Fusite pins to Earth: 0.04 MΩ (catastrophic stator-to-earth insulation breakdown). Phase-to-phase Ohms read deceptively balanced (0.62Ω), confirming why low-voltage multimeter checks missed the fault.
- Static 6-way IPM Diode Test on newly installed A3P PCB: all 6 freewheeling diodes balanced at 0.48V / OL (30mA RCBO & fast L5 trip saved new PCB). Removed original A3P PCB confirmed dead short (0.002V) on W-N lower IGBT.
- POE/PVE Oil Acid Test on failed compressor returned mild-moderate positive acid result.

Work Carried Out:
1. Recovered full R410A charge to clean cylinder and logged mass per NZ EPA HFC requirements.
2. Purged pipework with OFN; unbrazed failed JT150G-P8Y1 scroll compressor under Hot Works Permit.
3. Meggered new OEM compressor (>550 MΩ @ 500V DC). Brazed replacement compressor & burnout cleanup filter-drier with 15% Ag alloy under continuous OFN purge (0.25 bar / 4 L/min).
4. OFN strength/leak test at 38.0 barG for 60 min (0.0 bar drop). Deep evacuated via core removal tools to 380 microns; 15-min decay test held at 410 microns (PASS).
5. Weighed in 13.60 kg virgin liquid R410A (9.40 kg base + 4.20 kg calculated piping trim). Preheated crankcase heater 6 hrs.

Commissioning & Recommendations:
- Full cooling load @ 82 Hz: U/V/W currents balanced (14.2A / 14.3A / 14.1A), earth leakage <3.5 mA (30mA RCBO holding solid), DSH 24.0 K, SSH 6.5 K.
- Return visit scheduled in 48 operating hours for follow-up oil acid test & burnout drier pressure-drop check. System operational.`,
    },
    stage6PostMortem: {
      whatYouLearn: [
        '565V 直流母线放电是保命铁律：400V 三相整流后的母线电容断电后能致命保持数分钟，必须 Prove-Test-Prove + 放电电阻实测 < 5V DC 才准碰 UVW 端子。',
        '普通万用表测绕组平衡会骗死人：匝间/对地针孔击穿在 3V 电池下完全隐身，必须脱开变频板后用 500V DC 兆欧表才能抓现行（且绝不能连着变频板摇表，否则一秒打穿 IPM）。',
        '六管静态压降测试省大钱：判断 IPM 死活不用靠猜，6 组续流二极管压降（0.40~0.55V 对称、反测 OL）十秒定生死，这次直接帮甲方/工程商保住了价值 NZ$3,800 的全新变频板。',
        '烧压机必查油酸度 + 充氮焊 + 380 微米保压：不测酸度就换新压机，酸性冷冻油会在半年内把新压缩机绕组漆皮再度咬穿。',
      ],
      rookieTrapToAvoid:
        '见到 L5 变频过流不摇压缩机兆欧表就先换变频板，换完再跳闸竟然企图拆除或加大 30mA RCBO 漏保强行试机——那是把几千纽币的精密电路板和现场人员生命当赌注。',
      gameRuleTakeaway: '遇 L5/IPM 故障，绝不盲换变频板！先锁电放电至 5V 以下，脱开 UVW 摇 500V 兆欧表查真凶，再测 IPM 六管判生死。',
    },
  },
  {
    id: 'case-13',
    caseNo: 'CASE-13',
    title: '写字楼多联机制热吹微温凉风、吸气管烫手且报排气过热——四通换向阀滑块卡中串气案',
    subtitle: '“四管温差矩阵”秒杀四通阀内漏串气假象，杜绝乱加氟并严守湿布隔热胶 + 充氮保护换阀铁律',
    family: 'vrf',
    familyLabel: '多联机与变频系统 (VRF / Inverter)',
    region: 'CN',
    tier: 'Tier 2 优质区域工程商',
    difficulty: '中级实战 (85分必会)',
    provenance: '高保真行业综合实录（基于大金/主流商业多联机售后实案与澳新一线维保经验提炼）',
    equipment: '商用直流变频多联机热泵系统（18HP 室外机，380V 3P，R410A，配 220V 电磁先导式四通换向阀 STF-0715G）',
    siteContext:
      '杭州滨江区科技园研发办公楼 5F 整层，12 月冬季室外气温 4°C。全层 14 台内机制热设定 26°C，运行后全部只吹微温凉风（出风仅 21°C），屋顶室外机吸气管反常烫手，运行不到 15 分钟压缩机频繁报排气温度过高（Td > 115°C）停机。园区电工凭“制热差、排气高”直接判定缺氟，正准备扛 R410A 钢瓶上楼补氟。',
    skillTags: ['热力循环与PT表压温对照', '通讯/传感器/步进阀排查', '充氮钎焊/抽真空/定量加注', '安全规范/LOTO/放电'],
    linkedKps: [
      'chiller.vrf-diagnostics',
      'ctrl.reversing-valve',
      'craft.nitrogen-brazing',
      'craft.deep-vacuum',
      'craft.recovery-charging',
      'safe.loto',
    ],
    stage1ClientCall: {
      callerRole: '科技园企业行政经理 & 驻场综合维修电工',
      rawComplaint:
        '外面 4 度冻死人了，研发部 5 楼十几台内机开制热半天只吹 21 度微风，屋顶外机老是报排气温度过高停机！我们电工上去摸了一下排气管烫得吓人，说高压表才 17 公斤多、肯定是缺冷媒了，让我们找人赶紧过来给补几公斤 R410A。',
      hiddenNoiseWarning:
        '经典“只看高压不看低压”致命误导！缺冷媒时确实会出现高压偏低、排气偏高，但缺冷媒的低压（LP）必然跟着暴跌且回气管冰凉！如果高压偏低（17.2 barG）的同时，低压却反常飙高（11.4 barG）且吸气管滚烫（65°C），那是高压高温气体在系统内部直接抄近道蹿回了低压吸气口——加氟不仅白费，还会引发液击或高压爆表！',
    },
    stage2SiteSurvey: {
      safetyFirst:
        '【高温烫伤与高压焊割防护】压缩机排气管、四通阀主阀体及气液分离器入口此时均高达 65~112°C，徒手触摸极易造成二度烫伤，优先使用红外测温仪/K 型管夹探头并佩戴隔热手套。后续更换四通阀动火前必须严格 LOTO、彻底回收冷媒并通入无氧氮气吹扫，严防残余冷媒遇明火分解剧毒气体。',
      fiveSenses30s:
        '上屋顶靠近运行中的 18HP 外机：压缩机高频运转（78 Hz）却显得发空无力，紧贴四通换向阀阀体可听见持续沉闷的“嘶嘶——呼呼”高压气流内部旁通串气声！观察室外换热器翅片：4°C 冬季制热本应结霜冰凉，此刻竟完全无霜且摸着微热；最反常的是粗壮的吸气回气管（连气液分离器）竟热得烫手！用红外枪连扫四通阀四根铜管，四根管子竟全是温热滚烫，完全没有正常制热时“两热两冷”的冰火两重天！',
      telemetry: [
        {
          label: '室内机出风 / 回风温度 (制热设 26°C)',
          value: '21.4°C / 18.0°C (温差仅 3.4 K)',
          normalRef: '出风 40~48°C，进出风温差 > 18 K',
          status: 'alarm',
        },
        {
          label: '压缩机排气温度 (Td)',
          value: '112.5°C (逼近 115°C 过热跳停)',
          normalRef: '冬季 4°C 制热正常 72~95°C',
          status: 'alarm',
        },
        {
          label: '四通阀四管实测 (D排 / S回 / E外盘 / C内盘)',
          value: 'D=108°C / S=68°C / E=54°C / C=56°C (四管全热串气!)',
          normalRef: '制热须泾渭分明: D≈85°C & C≈82°C 热; E≈-2°C & S≈0°C 冷',
          status: 'alarm',
        },
        {
          label: '制热工况实测高压 / 低压表压',
          value: 'HP = 17.2 barG (偏低) / LP = 11.4 barG (极度偏高!)',
          normalRef: '4°C 制热: HP 24~29 barG / LP 4.5~6.5 barG',
          status: 'alarm',
        },
        {
          label: '气液分离器入口吸气管温度',
          value: '65.2°C (严重烫手!)',
          normalRef: '制热正常结露微冷 -2 ~ +5°C',
          status: 'alarm',
        },
        {
          label: '四通阀 220V 电磁线圈供电与直流阻值',
          value: '实测得电 221V AC / 断电测阻值 1.48 kΩ',
          normalRef: '220V AC ±10% / 线圈阻值 1.2~2.0 kΩ',
          status: 'normal',
        },
      ],
    },
    stage3Hypothesis: {
      promptQuestion:
        '面对“制热高压低、低压反常高、压缩机排气逼近 115°C、四通阀四根管子全部发烫且吸气管 65°C”的典型症状，你的第一手精准判断是什么？',
      options: [
        {
          id: 'opt-a',
          text: '顺应驻场电工的判断：高压仅 17.2 barG 且排气飙升至 112.5°C 就是典型缺氟特征，先从低压口往里追加 3 kg R410A 把高压顶到 26 barG 看制热效果。',
          isBestFirstMove: false,
          bossFeedback:
            '典型只看半张表闯大祸！缺氟时低压表怎么可能高达 11.4 barG（对应饱和温度 14.8°C，比室外 4°C 还高 10 度）？！这说明系统根本不缺气，而是高压热气直接在四通阀里漏给了吸气管！此刻盲目加氟轻则直接报高压，重则四通阀万一松动归位导致系统严重过充液击压缩机！',
        },
        {
          id: 'opt-b',
          text: '怀疑主控板制热继电器触点不良导致四通阀没切换过去，立即飞线直供 220V 给四通阀电磁线圈或直接更换外机主控板。',
          isBestFirstMove: false,
          bossFeedback:
            '逻辑漏洞百出！首先，实测线圈两端已有 221V AC 正常电压且阻值 1.48 kΩ 完好；更重要的是，哪怕线圈完全没电，四通阀只会稳稳停在“制冷位”（E 外盘滚烫、C 内盘和 S 吸气冰冷），绝不会出现四根管子一起发烫、S 回气管反而比 C/E 管还烫的“中间位置全串气”现象！',
        },
        {
          id: 'opt-c',
          text: '锁定“四通换向阀主滑块机械卡滞在中间半开位（D 排气口直接向 S 吸气口内部大串气）”：完成四管温差确认、线圈磁力与压差强切复验，彻底排除外围电控后，执行规范回收与带隔热/充氮保护的四通阀整体更换。',
          isBestFirstMove: true,
          bossFeedback:
            '一眼看穿热力循环本质！四通阀一旦卡在半程，高温排气无需经过室内机放热就直接抄近道钻回吸气口被压缩机“回锅反复压缩”，瞬间制造出“高压上不去、低压降不来、吸气滚烫、排气直冲 115°C”的教科书级串气指纹！',
        },
      ],
      bossMasterLogic:
        '【四通换向阀黄金判据：两热两冷铁律】无论制冷还是制热，一只健康的四通换向阀，其 4 根铜管必然呈现绝对清晰的“两热两冷”配对（热组 D 与工作冷凝侧温差 < 3K；冷组 S 与工作蒸发侧温差 < 3K）。本案中压缩比仅 17.2/11.4 ≈ 1.5，且 S 吸气管温度（68°C）甚至高于内盘管 C（56°C）与外盘管 E（54°C）——物理学上唯一能让吸气管比蒸发器和冷凝器都烫的途径，就是滑块变形/异物卡中，让 108°C 的 D 排气口直接跨腔击穿漏入 S 吸气口！',
    },
    stage4Verification: [
      {
        stepNo: 1,
        instrument: 'K 型管夹热电偶（裸铜管紧贴包裹保温棉）+ 红外热像仪',
        action:
          '在制热运行 8 分钟稳态下，同时精确贴测四通阀四根主铜管表面温度（D 排气、S 吸气、C 室内侧、E 室外侧），计算配对温差。',
        observedReading: 'D = 108.2°C、C = 56.1°C（D-C 温差高达 52.1 K！正常应 < 3 K）；E = 54.0°C、S = 68.4°C（吸气管反超两盘管 12~14 K！）。',
        deduction: '热力学铁证：高压高温气并未全额送往室内机 C，而是经中位缝隙大量泄入 S 吸气腔与 E 室外侧，构成剧烈内部短路。',
      },
      {
        stepNo: 2,
        instrument: 'Fluke 87V 数字万用表 + 电磁铁吸力测试器',
        action:
          '带电核对线圈端子电压，LOTO 断电拆下四通阀电磁线圈，测量绕组直流电阻，并用专用电磁测试仪检验先导阀芯动作响应。',
        observedReading: '得电电压 221V AC 正常；线圈阻值 1.48 kΩ（符合 1.2~2.0 kΩ 标称）；先导电磁阀能吸合发出轻微“咔哒”声。',
        deduction: '彻底排除主控板控制信号缺失与电磁线圈烧毁，将故障严密锁定在四通阀机械阀体/尼龙滑块本体。',
      },
      {
        stepNo: 3,
        instrument: '数字压力表 + 橡胶锤辅助冷热强制切换测试',
        action:
          '核对系统压差 ΔP = HP - LP = 17.2 - 11.4 = 5.8 bar（已超过四通阀先导换向所需最低 3.5~4.0 bar 启动压差），执行制冷/制热模式来回强制切换并轻敲阀体两端辅助冲击。',
        observedReading: '切换瞬间压力仅微弱晃动至 19.5 / 10.2 barG，10 秒内又滑回 17.8 / 11.1 barG，阀内嘶嘶旁通串气声依旧响亮，滑块始终无法完全贴合到位。',
        deduction: '证实内部工程塑料/PTFE 滑块已发生不可逆卡死或变形窜气，敲击复位无效，必须整体更换阀体。',
      },
      {
        stepNo: 4,
        instrument: '强光手电近距离目视勘察阀体外观',
        action:
          '彻底清理保温层后检查原机四通阀黄铜主缸筒外壳色泽与旧焊口特征。',
        observedReading: '发现阀体中部黄铜缸筒呈现明显的蓝紫色高温退火过烧斑痕（两年前曾换过一次阀），且先导毛细管焊口周围残留大量氧化黑渣。',
        deduction: '历史祸根曝光：前人换阀时未包湿布降温且未充氮保护焊，既烤变形了新阀内部的尼龙滑块与活塞密封圈，又让氧化皮堵涩了先导滑道！',
      },
    ],
    stage5RepairAndSignOff: {
      rootCauseFinal:
        '四通换向阀（STF-0715G）内部尼龙滑块因历史违规无保护焊接过热变形叠加氧化渣卡滞，永久停留在中间半开位，导致高温高压排气（D）直接向吸气腔（S）内部大串气，造成制热能力崩塌、吸气管异常发烫（68°C）及压缩机排气过热保护（Td > 115°C）。',
      partsAndTools: [
        '原厂匹配冷量与管径的四通换向阀总成（STF-0715G，含全新 220V 电磁先导线圈与原装毛细管组件）',
        '【关键工艺耗材】多条浸透冷水的纯棉厚湿毛巾 + 专业管道焊接隔热降温凝胶（Cool-Gel / Heat-Blocking Paste）',
        '无氧氮气（OFN）钢瓶 + 减压阀 + 流量计（0.25 bar / 3~5 L/min 持续管内保护）+ 15% 含银焊条（BCuP-5）',
        '冷媒回收机 + 回收钢瓶 + 双级真空泵 + 数显微米真空计 + 电子冷媒秤 + 原装液态 R410A',
        '数字双表阀组 + K 型双通道管夹测温仪 + 肥皂水/电子检漏仪',
      ],
      repairSteps: [
        '执行屋顶外机 LOTO 断电上锁并挂牌，将整机 R410A 冷媒完整回收至洁净钢瓶并称重记录。',
        '通入低压 OFN 氮气置换管路，拆下电磁线圈；割管或无氧氮气保护下焊下故障四通阀（务必防止铜屑与焊渣落入下方垂直压缩机吸气总管！）。',
        '核对全新四通阀四口方向（顶部单管 D 接排气、底部中间 S 接吸气、两侧 C/E 分接室内/室外盘管），修整管口毛刺并做承插配合。',
        '【四通阀焊接保命绝技】在全新四通阀中央黄铜主阀体及先导阀体严密涂覆隔热降温凝胶，再紧紧缠绕多层滴水的纯棉湿毛巾（全程专人浇冷水保持阀体温度 < 120°C！）；开启连续 3~5 L/min 无氧氮气（OFN）管内吹扫；焊枪火焰严格由阀体中心向外侧铜管插口倾斜快速收焊，四口一次成型，绝对禁止火焰直舔阀体与毛细管！',
        '待焊口自然冷却（严禁拿冷水直接激冷滚烫焊缝导致铜焊脆裂！），拆去湿布清理水迹，重新安装电磁线圈并复检供电插头。',
        '通入 OFN 执行 38.0 barG 保压查漏 60 分钟（零压降），抽真空至 360 microns 并通过 15 分钟真空衰减保压测试（< 400 microns），按铭牌+管长公式定量液态加注 R410A。',
        '通电开机连续执行 3 次制冷 ↔ 制热换向测试，听清脆干脆的“咔嗒”换向声并实测“两热两冷”四管温差矩阵。',
      ],
      acceptanceData: [
        '4°C 冬季制热满载稳态：HP = 26.8 barG（对应冷凝饱和约 45.8°C），LP = 5.4 barG（对应蒸发饱和约 -6.5°C），排气温度 Td = 83.4°C',
        '四通阀四管“两热两冷”完美恢复：热组 D = 82.6°C / C = 81.2°C（温差仅 1.4 K）；冷组 E = -3.8°C / S = -2.1°C（温差仅 1.7 K），无任何串气嘶鸣声',
        '5F 研发办公层 14 台内机出风温度稳定达到 44.6°C（进出风温差 22.6 K），室内迅速升温至 24°C 以上',
        '制冷/制热连续切换 3 次均干脆到位，连续运行 4 小时无任何排气高温报警',
      ],
      nzJobSheetEn: `SIMPRO SERVICE JOB SHEET — COMMERCIAL VRF HEATING FAILURE
Site: Binjiang Tech Park R&D Office Building (Level 5 — 14x IDUs)
Asset: 18HP Inverter Heat Pump VRF Outdoor Unit (380V 3P, R410A, 4-Way Reversing Valve STF-0715G)
Reported Fault: Whole floor blowing lukewarm 21°C air in Heating mode (4°C ambient); ODU repeatedly tripping on High Discharge Temp (Td > 115°C). Site handyman suspected low gas.

Diagnostics & Root Cause:
- Heating telemetry revealed classic internal bypass fingerprint: HP collapsed to 17.2 barG while LP surged abnormally high to 11.4 barG (compression ratio 1.5); suction line roasting hot at 65.2°C; Td climbing to 112.5°C.
- Conducted 4-Pipe Thermal Split Matrix on 4-way reversing valve: D=108.2°C, C=56.1°C, E=54.0°C, S=68.4°C (all 4 stubs hot instead of 2-Hot / 2-Cold split; audible internal gas bypass hiss).
- Verified 221V AC at solenoid coil and healthy coil resistance (1.48 kΩ); pilot plunger actuated under 5.8 bar ΔP but main slider remained mechanically jammed mid-stroke (evidence of prior heat-blued barrel distortion).

Work Carried Out:
1. Executed LOTO and recovered full R410A charge cleanly; purged system with OFN and removed failed STF-0715G valve.
2. Protected new OEM 4-way valve barrel with Cool-Gel heat-blocking paste and continuously drenched wet cotton rags (<120°C body limit). Brazed all 4 joints with 15% Ag alloy under continuous OFN purge (4 L/min) with flame directed away from slider body.
3. OFN pressure test at 38.0 barG for 60 min (0.0 bar drop). Deep evacuated to 360 microns (15-min decay passed <400 microns) and weighed in liquid R410A to calculated spec.

Commissioning Data (4°C Ambient Heating):
- HP 26.8 barG / LP 5.4 barG / Td 83.4°C.
- 4-way valve thermal split verified crisp: Hot pair D=82.6°C / C=81.2°C (ΔT 1.4 K); Cold pair E=-3.8°C / S=-2.1°C (ΔT 1.7 K).
- Level 5 IDU supply air restored to 44.6°C (ΔT 22.6 K); 3x Cool/Heat reversal cycles tested positive. Job closed.`,
    },
    stage6PostMortem: {
      whatYouLearn: [
        '四通阀“两热两冷”速判口诀：任何模式下，只要四通阀四根铜管分不出清晰的冷热阵营、尤其是回气管 S 比蒸发器出口还烫手，立即锁定滑块卡中串气。',
        '高压低 + 排气高 ≠ 一定缺氟！必须同时看低压表（LP）与吸气管温：缺氟是“高低压双低”，四通阀串气（或压缩机阀片内泄）是“高压低、低压反常高、吸气烫手”。',
        '四通阀焊接两大死穴：不包湿布/隔热胶会瞬间烤弯阀内尼龙滑块；不充无氧氮气（OFN）会产生黑色氧化铜碎屑，开机 10 分钟就能把极细的先导毛细管堵死。',
      ],
      rookieTrapToAvoid:
        '听信现场“制热不行就是缺氟”往串气系统里瞎灌 R410A；或者换新四通阀时图省事干烧硬焊、不包湿布不充氮气，亲手把价值上千元的新四通阀烤废在焊枪下。',
      gameRuleTakeaway: '四通阀生死看四管温差：正常必是两热两冷泾渭分明，四管温吞且吸气管烫手必是滑块卡中串气；换阀不包湿布不通氮气，等于白干。',
    },
  },
  {
    id: 'case-14',
    caseNo: 'CASE-14',
    title: '零售门店多联机 3 台内机严重结霜吹热风、其余 8 台正常——5 线制 EEV 步进阀缺相卡死排查',
    subtitle: '巧用 T2A 液管结霜 / T2B 气管高过热特征与 5 线线圈 46Ω 阻值定位断相 EEV，免拆焊零动氟精准秒修',
    family: 'vrf',
    familyLabel: '多联机与变频系统 (VRF / Inverter)',
    region: 'NZ',
    tier: 'Tier 2 优质区域工程商',
    difficulty: '中级实战 (85分必会)',
    provenance: '高保真行业综合实录（基于大金/主流商业多联机售后实案与澳新一线维保经验提炼）',
    equipment: '商业零售门店 VRF 多联机系统（14HP 室外机拖带 11 台嵌入式/暗藏式天花内机，每台配 5 线制 12V DC 步进电子膨胀阀 EEV，R410A）',
    siteContext:
      '新西兰基督城（Christchurch）商业购物中心大型服装零售门店。夏季降温高峰，卖场前区 8 台室内机送风清凉正常，唯独后区试衣间与收银吊顶内的 3 台相邻内机（IDU-04、IDU-05、IDU-06）严重结霜、出风微弱且吹出温闷风，甚至开始往试衣间天花滴冷凝水。店长以为是“系统缺氟或过滤网脏”，已自行清洗滤网仍毫无改善。',
    skillTags: ['真凶与替罪羊隔离', '热力循环与PT表压温对照', '通讯/传感器/步进阀排查'],
    linkedKps: ['chiller.vrf-diagnostics', 'inv.eev', 'safe.loto', 'mind.murderer-vs-victim'],
    stage1ClientCall: {
      callerRole: 'Christchurch Retail Store Manager (零售门店经理)',
      rawComplaint:
        '卖场前面 8 台空调吹得冰冰凉，但试衣间和收银台这 3 台内机根本不制冷！出风口风量小得可怜还是温热的，刚才检修工拉开回风口一看里面蒸发器全结白霜了，现在化霜水正往天花板石膏板上滴！我们昨天已经洗干净了所有过滤网，是不是你们系统缺氟了或者室外机压力不够？',
      hiddenNoiseWarning:
        '局部故障切忌按全局治病！同一套多联机外机拖带 11 台内机，其中 8 台制冷完美（外机系统冷媒量、压缩机与主压差完全健康！），只有特定 3 台结霜且风弱温热，绝对不是“整机缺氟”——真凶 100% 锁死在这 3 台内机各自的局部节流组件（EEV 电子膨胀阀）或局部风路！',
    },
    stage2SiteSurvey: {
      safetyFirst:
        '【高空作业与带电防触电】零售门店营业区域吊顶检修需设立隔离锥、使用符合 AS/NZS 1892 标准的绝缘玻璃钢人字梯。测量内机主控板 EEV 线圈阻值前，务必断开该内机检修隔离开关（LOTO）并拔下 5 芯插头单独离线测量，防止反电动势或误短路烧毁内机主板 ULN2003 驱动芯片！',
      fiveSenses30s:
        '登梯掀开 IDU-04、IDU-05、IDU-06 检修口：3 台风机转速正常且回风过滤网洁净无堵，排除“风量不足致结霜”；往蒸发器铜管望去，极度反常的是——并非整排盘管均匀结冰，而是**仅在 EEV 节流后入口液管、分液头及最底部两排铜管上覆盖厚厚一层死硬白霜**，盘管中上部摸上去居然是干爽常温的！顺手抬头往吊顶深处一瞥：正上方一根保温破损的主吸气铜管正在往下滴凝结水，水珠刚好滴在这 3 台相邻内机朝上安装的 EEV 步进线圈引线根部！',
      telemetry: [
        {
          label: '其余 8 台正常内机 (如 IDU-01) 管温与出风',
          value: 'T2A液=7.2°C / T2B气=12.0°C (SH=4.8K) / 出风 12.4°C',
          normalRef: 'SH 3~7 K，出风 11~14°C',
          status: 'normal',
        },
        {
          label: '室外机运行吸气压力 (LP 基准)',
          value: '8.8 barG (对应饱和蒸发温约 6.5°C)',
          normalRef: '夏季制冷正常 8.0~9.5 barG',
          status: 'normal',
        },
        {
          label: '故障内机 IDU-04 液管入口温 (T2A / R2T)',
          value: '-4.5°C (节流后严重闪发结厚霜!)',
          normalRef: '正常应接近蒸发饱和温 6.5~8.5°C',
          status: 'alarm',
        },
        {
          label: '故障内机 IDU-04 气管出口温 (T2B / R3T)',
          value: '+19.8°C (干烧巨幅过热，SH 高达 24.3 K!)',
          normalRef: '正常应为 10~14°C (SH 3~7 K)',
          status: 'alarm',
        },
        {
          label: '故障内机出风 / 回风温度 (滤网洁净、风机高速)',
          value: '出风 21.2°C / 回风 24.5°C (温差仅 3.3 K，下沿冰堵风弱)',
          normalRef: '出风 11~14°C，温差 10~13 K',
          status: 'alarm',
        },
        {
          label: '5 线 EEV 步进线圈阻值 (公共端对 4 相绕组)',
          value: '相1=46.2Ω / 相2=46.0Ω / 相3=OL (开路!) / 相4=46.1Ω',
          normalRef: '公共端对 4 相须均衡 46Ω ±4Ω',
          status: 'alarm',
        },
      ],
    },
    stage3Hypothesis: {
      promptQuestion:
        '面对“同一台外机下 8 台内机冰凉正常，唯独 3 台内机液管 T2A 结霜 (-4.5°C)、气管 T2B 高达 19.8°C (严重过热) 且吹温闷风”的精准现场数据，第一步核心排查方向是什么？',
      options: [
        {
          id: 'opt-a',
          text: '看到 3 台内机蒸发器结霜就按老经验判定“系统冷媒不足导致蒸发压力过低”，直接上屋顶给室外机补加 2 kg R410A。',
          isBestFirstMove: false,
          bossFeedback:
            '毫无全局观！室外机低压 8.8 barG（饱和 6.5°C）且前区 8 台内机过热度 4.8K 堪称完美，证明全系统冷媒一克都不缺！此时往里加氟只会把正常 8 台淹死、推高整机高压甚至造成压缩机回液损坏，而那 3 台卡死的阀依然一滴液态冷媒都流不过去！',
        },
        {
          id: 'opt-b',
          text: '锁死“局部供液饥饿（EEV 电子膨胀阀开度卡死在微开/近闭位）”：先离线用万用表测量这 3 台 5 线制 EEV 步进电机线圈 4 组绕组电阻，并在上电自检时贴耳听阀体复位脉冲“咔哒”连响，区分是外部步进线圈断相/受潮还是内部阀针机械卡死。',
          isBestFirstMove: true,
          bossFeedback:
            '刀法极其精准！T2A 入口暴跌至 -4.5°C 结霜 + T2B 出口飙升至 +19.8°C 严重过热，是蒸发器极度“吃不饱（Starved Coil）”的绝对铁证！先测 5 线线圈阻值再听复位步进声，不用放一克冷媒、不用动一把焊枪，十秒查明真凶！',
        },
        {
          id: 'opt-c',
          text: '既然 3 台内机同时出问题且风量微弱，直接怀疑室内机风机电容衰减或蒸发器内部翅片脏堵，报价给 3 台内机全部拆下做高压水枪化学清洗并换风机马达。',
          isBestFirstMove: false,
          bossFeedback:
            '完全违背热力学基本功！如果是风量不足或翅片脏堵引发结霜，冷媒在盘管里吸不到热量，T2B 出口气管必然跟着冰冷结霜（过热度趋近 0 K，甚至湿压缩回液），绝不可能出现 T2B 出口高达 +19.8°C、过热度高达 24.3 K 的严重“干烧”现象！',
        },
      ],
      bossMasterLogic:
        '【一眼看穿“真风堵结霜”与“EEV 节流饥饿结霜”的生死区别】① 风量不足/脏堵结霜 = 整盘管湿冷结冰，T2A 低、T2B 也低（过热度 ≈ 0~1 K）；② EEV 关小/卡死饥饿结霜 = 极少量冷媒挤过狭缝后局部压降暴跌闪发（约 6.0 barG / -4.2°C），入口液管 T2A 与分液头结死霜，但这点微弱冷媒在盘管前 20% 就早早蒸干了，后 80% 盘管全是干热气体，导致出口气管 T2B 飙高至 +19.8°C（过热度 > 20 K），吹出来的全是没换过热的温风！当 5 线步进线圈烧断 1 相（OL）后，旋转磁场缺角，转子只能在原地高频颤抖无法步进打开，阀门便永远锁死在低开度微缝位！',
    },
    stage4Verification: [
      {
        stepNo: 1,
        instrument: '线控器工程点检模式（Field Monitor）+ 管夹测温仪交叉复核',
        action:
          '分别调取 IDU-04、IDU-05、IDU-06 的运行监控数据：T2A（液管入口）、T2B（气管出口）及主板下发给 EEV 的目标脉冲开度（Pulse），并用实体热电偶贴管校验排除感温包漂移。',
        observedReading:
          '主板拼命想把 EEV 开大（指令脉冲已飙升至满开 480 / 480 pulses！），但实体测得 T2A = -4.5°C（分液头厚霜）、T2B = +19.8°C（过热度 24.3 K），IDU-05 与 IDU-06 呈现完全一致的入口结霜、出口干热症状。',
        deduction: '铁证：主板逻辑与感温包全部清醒（主板一直在拼命喊“开大阀门！”），但 EEV 执行机构完全没听话打开！',
      },
      {
        stepNo: 2,
        instrument: 'Fluke 87V 数字万用表（欧姆档，内机 LOTO 断电并拔下 5 芯 EEV 插头）',
        action:
          '依次拔下 IDU-04、IDU-05、IDU-06 主控板上的 5 线制 EEV 插头，核对电路图锁定公共端（+12V Common，通常为灰线或红线，以原厂线序为准），逐一测量公共端到其余 4 根相线（红/橙/黄/蓝）的直流电阻。',
        observedReading:
          'IDU-04 实测：46.2 Ω / 46.0 Ω / OL（第 3 相彻底开路!） / 46.1 Ω；继续排查相邻两台同受滴水影响的机组：IDU-05 第 2 相 OL（46.1 / OL / 45.9 / 46.2 Ω），IDU-06 第 3 相 OL（46.0 / 46.3 / OL / 46.1 Ω）！',
        deduction: '一枪爆头！3 台受吊顶破损吸气管滴水浸润的 EEV 步进线圈因接线朝上渗水全部出现单相漆包线电化学腐蚀断路！',
      },
      {
        stepNo: 3,
        instrument: '断电重启复位听诊法（手触阀体 + 听诊器 / 贴耳听声）',
        action:
          '用随车携带的全新完好同规格 12V EEV 线圈临时扣在 IDU-04 铜阀体上（先插上新线圈），重新给内机上电触发上电初始化（500 脉冲归零再回弹），对比旧线圈与新线圈的动作手感与声音。',
        observedReading:
          '原旧线圈通电初始化时只发出极其生硬的“嗡嗡——哒、哒”原地抽搐抖动声（无连续步进感）；换扣新线圈后，上电立刻响起清脆连贯、丝滑流畅的“咔咔咔咔咔……”连续步进复位声，随后进入制冷模式听到冷媒顺畅冲入蒸发器的“沙沙”流动声！',
        deduction: '双保险验证：不仅确认线圈断相是真凶，更通过直接驱动证明下方铜质阀体针阀并未机械锈死，**完全无需动火割焊更换阀体、无需放一克 R410A 冷媒！**',
      },
      {
        stepNo: 4,
        instrument: '内机主板输出驱动验证（万用表 DC 电压 / 示波器或 EEV 脉冲测试仪）',
        action:
          '同时检测内机主板 EEV 5 芯插座 +12V 公共端供电及 4 路驱动脉冲输出，确认进水断相的旧线圈未反串烧毁主控板驱动 IC（ULN2003 阵列）。',
        observedReading: '3 台内机主板公共端均为稳态 12.05V DC，上电初始化瞬间 4 路驱动脚均可测到规律跳变的 6~10V 脉冲平均压降。',
        deduction: '3 块内机主控板驱动芯片全部完好，直接更换 3 只原厂 EEV 步进线圈并彻底治理上方吸气管凝露滴水隐患即可标本兼治！',
      },
    ],
    stage5RepairAndSignOff: {
      rootCauseFinal:
        '吊顶上方主吸气管保温破损产生冷凝水持续滴落在后区 3 台相邻内机（IDU-04/05/06）朝上安装的 5 线制 EEV 步进线圈根部，导致线圈内部漆包线受潮电化学腐蚀单相开路（公共端对 4 相测得 46Ω / 46Ω / OL / 46Ω）。缺相步进电机无法形成连续旋转磁场，导致阀针卡滞在低开度微缝位（主板指令已开至 480 pulses 仍无法打开），引发蒸发器极度供液饥饿（T2A = -4.5°C 结霜、T2B = +19.8°C 高过热、出风温弱）。',
      partsAndTools: [
        '原厂匹配 12V DC 5 线制 EEV 步进电机线圈 × 3 只（核对插头型号、内孔直径与每相 46Ω 阻抗规格）',
        '19mm 闭孔橡塑保温管（Armaflex）+ 专用保温胶水 + 铝箔防潮胶带（修复上方出汗滴水的主吸气管）',
        '耐潮防水自粘胶带 + 绝缘硅脂 + 抗老化扎带（新线圈旋转至出线口朝下并做滴水弯）',
        'Fluke 87V 数字万用表 + 双通道 K 型管夹测温仪 + 内机检修绝缘梯',
      ],
      repairSteps: [
        '逐台执行内机隔离开关 LOTO 断电，拔出旧 EEV 5 芯插头，向上用力平直拔脱旧步进线圈（注意勿掰弯下方细铜管及不锈钢阀杆）。',
        '用无尘布彻底擦干 EEV 不锈钢阀体外壁水渍与锈斑；装机前先用 Fluke 87V 复测 3 只全新线圈 4 相阻值均严格为 46Ω ± 2Ω 均衡。',
        '将全新 EEV 线圈严丝合缝卡到位（务必对准防转定位凸起直至发出清脆“咔哒”锁止声！），并调整线缆引出方向向下做 U 型滴水弯，避免水珠沿线侵入线圈内部。',
        '【杜绝复发根治工序】彻底剥除正上方发湿破损的主吸气铜管旧保温，烘干铜管后重新包覆 19mm 闭孔橡塑保温管并满涂接口胶+铝箔防潮胶带密封，根除冷凝滴水源头。',
        '逐台恢复供电，耳听每台 EEV 发出清晰连贯的上电复位步进声；先开送风模式化尽盘管残冰、检查排水泵畅通，随后投入满载制冷模式连续监测 30 分钟管温与 EEV 实时脉冲开度变化。',
      ],
      acceptanceData: [
        '3 台新 EEV 步进线圈实测阻值均衡：46.0Ω / 46.1Ω / 46.0Ω / 45.9Ω，上电复位步进声丝滑连贯无卡顿',
        'IDU-04 制冷稳态验收：EEV 实时脉宽由 480 自动平滑回调至 215 pulses，T2A 液管 = 7.4°C（霜层全消），T2B 气管 = 12.1°C（过热度 4.7 K），出风温度由 21.2°C 降至 12.2°C（温差 12.3 K）',
        'IDU-05 & IDU-06 同步达标：过热度均稳定在 4.5~5.2 K 黄金区间，出风温度 12.0~12.5°C，风量强劲、零滴水',
        '全系统免动火、免回收冷媒，2.5 小时内精准修复交机，且彻底消除了吊顶滴水复发隐患',
      ],
      nzJobSheetEn: `SIMPRO SERVICE JOB SHEET — RETAIL TENANCY VRF FAULT
Site: Retail Apparel Tenancy, Riccarton Mall, Christchurch (Fitting Rooms & POS Zone)
Asset: 14HP Commercial VRF System — 11x Indoor Fan Coils (Affected: IDU-04, IDU-05, IDU-06)
Reported Fault: 3x rear-zone indoor units frosting up, blowing weak lukewarm air and dripping onto ceiling tiles while other 8x indoor units cool normally. Filters already cleaned by store staff.

Diagnostics & Root Cause:
- Confirmed ODU suction pressure healthy (8.8 barG / ~6.5°C sat) and other 8x IDUs operating at 4.8 K superheat — ruled out system-wide refrigerant shortage.
- Inspected IDU-04/05/06: clean filters, full fan speed, but heavy frost localized strictly at EEV outlet/distributor & lower coil rows. Service monitor & clamp thermometers verified classic starved-coil signature: T2A (liquid inlet) = -4.5°C, T2B (gas outlet) = +19.8°C (24.3 K superheat!), supply air 21.2°C despite controller commanding EEV wide open (480/480 pulses).
- Isolated IDUs (LOTO) and measured 5-wire 12V DC EEV stepper coils (Common to 4 phases):
  • IDU-04: 46.2Ω / 46.0Ω / OL / 46.1Ω (Phase 3 open)
  • IDU-05: 46.1Ω / OL / 45.9Ω / 46.2Ω (Phase 2 open)
  • IDU-06: 46.0Ω / 46.3Ω / OL / 46.1Ω (Phase 3 open)
- Root trigger: Damaged insulation on overhead main suction header dripped condensate straight down into upward-facing EEV coil cable entries, corroding windings open and stalling valves near closed.
- Verified IDU PCB 12V driver outputs healthy and confirmed mechanical valve stems move freely using test coil (crisp continuous reset clicks — no brazing or refrigerant recovery required).

Work Carried Out:
1. Replaced 3x failed EEV stepper coils with OEM 46Ω matched coils; positively latched anti-rotation clips and oriented harnesses with downward drip-loops.
2. Stripped wet lagging from overhead suction header and re-insulated with 19mm closed-cell Armaflex + vapour-sealed seams to stop future condensate drip.
3. Defrosted coils, checked condensate pumps, and commissioned all 3 units under cooling load.

Commissioning Data:
- Smooth EEV pulse modulation restored (tracking 210–225 pulses).
- IDU-04/05/06 steady-state: T2A 7.2–7.5°C, T2B 12.0–12.4°C (Superheat 4.5–5.2 K), supply air 12.0–12.5°C, zero frost/dripping. Job completed.`,
    },
    stage6PostMortem: {
      whatYouLearn: [
        '“结霜”必须分清两种死法：风堵/风机慢结霜是整排盘管湿冷、出口过热度逼近 0 K；EEV 节流卡小结霜是液管入口与分液头死结白霜、但出口气管 T2B 严重干热（过热度 > 20 K）。',
        '5 线步进 EEV 速查三板斧：① 看控制器脉冲是否已经顶到 480 满开而管温不动；② 离线测公共端对 4 相绕组阻值（标准约 46Ω 均衡，缺任何 1 相 OL 都会让转子原地抖动卡死）；③ 换一只好线圈听上电复位“咔咔”连响，先判阀芯没卡死再决定要不要动焊枪！',
        '只换坏零件不除水患等于埋雷：发现 3 台相邻机组同时进水烧线圈，必须顺藤摸瓜抬头找滴水源头（破损主吸气管保温）并把线圈出线朝下做滴水弯。',
      ],
      rookieTrapToAvoid:
        '见到局部内机结霜就盲目上屋顶加氟，或者一怀疑膨胀阀就贸然放氟割焊更换整个铜阀体——既毁了原本完美的制冷系统，又把 2 小时免动氟的精准换线圈活生生干成 2 天大工程。',
      gameRuleTakeaway: '局部结霜先看 T2A 与 T2B 温差：入口结霜出口干热必是供液卡死；先测 5 线 46Ω 绕组再听复位声，能换线圈绝不动焊枪。',
    },
  },
  {
    id: 'case-15',
    caseNo: 'CASE-15',
    title: '游击队“补漏加氟”后商用多联机频繁报 E3 高压保护——21.8 barG 静态压温差抓获不凝性气体铁证',
    subtitle: '26°C 环境静态表压虚高 5.9 bar（饱和温差 +11.6 K）揪出空气混入与气态加注组分偏移，严禁“顶部放气”并执行三次破空深抽标准',
    family: 'vrf',
    familyLabel: '多联机与变频系统 (VRF / Inverter)',
    region: 'CN',
    tier: 'Tier 2 优质区域工程商',
    difficulty: '中级实战 (85分必会)',
    provenance: '高保真行业综合实录（基于大金/主流商业多联机售后实案与澳新一线维保经验提炼）',
    equipment: '商用直流变频 VRF 多联机（20HP 单模块室外机，380V 3P，R410A 混合冷媒 50% R32 / 50% R125，额定总充注量 14.8 kg）',
    siteContext:
      '苏州工业园区商业综合体 3F 办公及餐饮配套区。一周前物业贪便宜找路边游击队处理了一处铜管漏点并“加氟”，交工后只要室外气温超过 26°C，室外机运行不到 15 分钟高压就直飙 40.0 barG（4.0 MPa）触发 E3 高压保护停机。游击队甩锅说是“外机冷凝器散热不好或高压开关误动作”。',
    skillTags: ['热力循环与PT表压温对照', '真凶与替罪羊隔离', '充氮钎焊/抽真空/定量加注', '安全规范/LOTO/放电'],
    linkedKps: [
      'chiller.vrf-diagnostics',
      'ref.non-condensables',
      'ref.refrigerants-co2',
      'craft.deep-vacuum',
      'craft.recovery-charging',
      'safe.loto',
      'mind.murderer-vs-victim',
    ],
    stage1ClientCall: {
      callerRole: '商业综合体物业工程主管',
      rawComplaint:
        '上周找外面维修队焊了个漏点重新加的氟，结果修完比修前还糟！这几天刚到 26°C，外机开十来分钟就报 E3 高压保护停机！我刚让人用水枪把外机散热翅片洗得锃亮，风机转得呼呼响，高压还是照样往 40 公斤顶！他们说大金/多联机高压开关容易坏，或者让我放掉一点氟降降压，你们赶紧过来给看看到底怎么回事！',
      hiddenNoiseWarning:
        '两大致命误区：① 冷凝器已洗净且风机满转仍秒冲 40 barG 高压，绝不是“清洗不够”或“开关误报”（实测实体表压真的冲到了 40 barG！）；② 千万不要信游击队“从高压口放掉点空气/冷媒降降压”的鬼话——对于 R410A 混合冷媒，系统已混入大量空气湿气且被游击队正立钢瓶气态加注，放气既违法环保又彻底破坏 R32/R125 组分比例，必须彻底报废回收、三次破空深抽、液态定量重生！',
    },
    stage2SiteSurvey: {
      safetyFirst:
        '【超高压防爆与冷媒冻伤警示】该机运行高压可瞬冲 40.0 barG（4.0 MPa）临界保护值，接卸冷媒表必须使用额定工作压力 ≥ 55 barG 的 R410A 专用高压软管与带顶针安全球阀（防止拔管瞬间 40 bar 液柱喷溅造成眼部/手部严重冻伤！）。回收被空气污染的混合冷媒必须使用**专用污染废弃回收瓶（Contaminated Cylinder）**，严禁混入正常洁净 R410A 回收瓶污染整批冷媒！',
      fiveSenses30s:
        '外机此时因 E3 保护已停机超过 2 小时（盘管温度与环境温度完全热平衡）。检查室外机翅片确实崭新洁净、风扇叶无损、四周无热风回流短路。启动短暂试机 5 分钟：高压表指针像装了弹簧一样剧烈高频抖动并狂飙冲向 38~40 barG！伸手轻触（或红外扫测）室外冷凝器盘管发现诡异温差：最顶部 3 排铜管摸着居然仅微温（约 34°C，被无法冷凝的空气“气袋”死死占领！），中下部铜管却滚烫发僵，同时压缩机排气温度猛窜。立即停机待系统静态平衡后核对 PT 表压温对照——真相瞬间大白！',
      telemetry: [
        {
          label: '停机 2 小时热平衡后实测环境 / 盘管温度',
          value: '26.0°C (外机各处温度完全一致)',
          normalRef: '静置热平衡基准温度',
          status: 'normal',
        },
        {
          label: '静态停机实测平衡表压 (HP / LP 一致)',
          value: '21.8 barG (对应 R410A 饱和温 ~37.6°C!)',
          normalRef: '26.0°C 纯净 R410A 应为 15.9 barG (差值应 ≤ 0.5 K)',
          status: 'alarm',
        },
        {
          label: '静态压温偏差 ΔT (T_sat - T_ambient)',
          value: '+11.6 K (虚高 5.9 bar 致命分压!)',
          normalRef: '≤ +1.0 K (超过 +2 K 即铁证含不凝性气体)',
          status: 'alarm',
        },
        {
          label: '开机 12 分钟实测动态高压与指针状态',
          value: '39.8 barG 剧烈抖动 → 触发 E3 (40.0 barG)',
          normalRef: '26°C 制冷运行高压应为 23~27 barG 稳态',
          status: 'alarm',
        },
        {
          label: '室外冷凝器翅片状态与直流风机转速',
          value: '翅片洁净无倒片，双风机满速 880 RPM 排风通畅',
          normalRef: '风道畅通、散热正常',
          status: 'normal',
        },
        {
          label: '现场遗留施工线索 (物业监控/空瓶核查)',
          value: '前维修队无真空计仅“抽了 10 分钟感觉行了”且正立钢瓶气态加氟',
          normalRef: '深抽 < 500 microns 保压 + 倒立液态定量称重加注',
          status: 'alarm',
        },
      ],
    },
    stage3Hypothesis: {
      promptQuestion:
        '停机热平衡 2 小时后，26.0°C 环境下系统静态平衡表压竟然高达 21.8 barG（对应 R410A 饱和温度 37.6°C，高出环境足足 11.6 K！），你的核心诊断与处置方案是什么？',
      options: [
        {
          id: 'opt-a',
          text: '静态压力 21.8 barG 说明游击队加氟加太多了（过充），直接从室外机高压气口缓慢放掉 2~3 kg 冷媒，把静态压力放回 16 barG 附近就能解决 E3 高压报警。',
          isBestFirstMove: false,
          bossFeedback:
            '物理学零分！记住热力学铁律：只要系统里是纯净的饱和两相冷媒（有液有气），哪怕你多充了一倍冷媒（只要还没把整个系统灌成 100% 满液无气空间），在 26°C 静态热平衡下它的饱和蒸汽压永远死死钉在 15.9 barG！能让静态压力凭空拔高 5.9 bar 的绝不是“冷媒多”，而是混入了不凝性气体（空气/氮气）！况且 R410A 是混合冷媒，放气会导致高沸点/低沸点组分彻底失衡，且水分和酸害依然留在系统里！',
        },
        {
          id: 'opt-b',
          text: '外机冷凝器刚洗过、风机满转依然报 E3，肯定是高压保护开关或高压压力传感器漂移误报警，先更换高压开关并短接测试。',
          isBestFirstMove: false,
          bossFeedback:
            '极度危险的盲猜！校准过的机械/数字外接压力表已经实打实测到了 39.8 barG 的真实致命高压，高压保护开关和 E3 逻辑是在拼命拦着系统不炸管！短接高压保护开关在含空气系统里强行运转，压缩机排气超温积碳甚至发生爆管事故只是分分钟的事！',
        },
        {
          id: 'opt-c',
          text: '依据道尔顿分压定律与 PT 压温对照，一锤定音锁定“严重不凝性气体（空气/湿气）混入叠加 R410A 气态加注组分偏移”：全量回收至专用污染废弃钢瓶，核查并排除原焊点微漏后，执行无氧氮气破空三次抽真空至 360 microns + 15 分钟保压，最后按管长精确计算倒立液态定量加注全新 R410A！',
          isBestFirstMove: true,
          bossFeedback:
            '铁血教科书标准！懂得“静态压温差超过 2 K 必有不凝性气体”、绝不图省事放空气蒙混过关、坚持用专用污染瓶报废整机受污冷媒并执行三次 OFN 破空深抽 + 液态定量加注，才是真正专业工程商与路边游击队的分水岭！',
        },
      ],
      bossMasterLogic:
        '【道尔顿分压定律 + 不凝性气体抓现行铁律】根据道尔顿分压定律：总压 P_total = P_R410A(T) + P_air。26.0°C 下纯净 R410A 的饱和表压是严格固定的 15.94 barG，绝不会因为“冷媒充得多”而升高到 21.8 barG！凭空多出的 5.86 bar 全部是空气/氮气等不凝性气体贡献的死分压（叠加前维修队正立钢瓶气态充注导致易挥发的高压 R32 组分偏富集）。一旦压缩机开机，无法在冷凝器中液化的空气会被全部赶到冷凝器最顶部形成“绝热空气塞”，既直接叠加分压、又大幅废掉顶部有效冷凝换热面积，瞬间把高压指针拍上 40.0 barG E3 红线！同时空气带入的湿气会与 POE 油水解生酸，必须整机清零重来！',
    },
    stage4Verification: [
      {
        stepNo: 1,
        instrument: '校准数字冷媒表组（Testo 550s）+ 校准热电偶环境/管温探头',
        action:
          '确保整机停机静置 ≥ 2 小时使冷凝器及管路完全回到室温，读取高精度静态表压与环境/盘管表面实测温度，对照标准 NIST R410A 压温表（PT Chart）。',
        observedReading: '环境与盘管温度一致为 26.0°C；静态表压高达 21.8 barG，查 R410A PT 表对应饱和温度 37.6°C，饱和温差 ΔT = +11.6 K（超标近 6 倍！正常应 ≤ +1.0 K）。',
        deduction: '热力学铁证确立：系统内存在巨量不凝性气体（空气分压高达 ~5.8 bar）及组分劣化！',
      },
      {
        stepNo: 2,
        instrument: '红外热像仪 / K 型点温枪（短时带载冷凝器温度剖面扫描）',
        action:
          '短暂启动制冷运行 6 分钟（监控高压接近 36 barG 即安全停机），自上而下扫描室外机冷凝器 U 型弯管表面温度分布。',
        observedReading: '冷凝器最顶部 3 排铜管温度异常偏低（仅 33~35°C，远低于对应高压饱和温 58°C），中段骤升至 55°C，底部出液管 42°C，且高压指针伴随剧烈高频抖动。',
        deduction: '清晰“看见”不凝性气体气袋：空气因无法冷凝全部被压聚在冷凝器顶部死角阻断换热，导致有效冷凝面积骤减 25%+，高压飞速触顶 E3！',
      },
      {
        stepNo: 3,
        instrument: '无氧氮气（OFN）38.0 barG 复查前维修队旧焊点',
        action:
          '将受污染冷媒全量回收进专用污染废弃回收钢瓶后，立即通入干燥 OFN 加压至 38.0 barG，用高泡检漏液严查一周前游击队补焊的铜管接头及气门芯。',
        observedReading: '主管道旧补焊点暂未起泡，但低压检修口阀帽缺失且气门芯存在极微小慢漏气泡（解释了为何前人粗抽真空时不断倒吸空气，且未用微米计察觉！）。',
        deduction: '连根拔起：不仅揪出了劣质抽真空留下的空气与气态加注错误，还堵死了低压气门芯这一长期慢漏吸气隐患！',
      },
      {
        stepNo: 4,
        instrument: 'Fieldpiece VP85 双级真空泵 + BluVac 数显微米真空计 + 气门芯拆装阀',
        action:
          '更换全新耐高压 R410A 气门芯，执行“三次无氧氮气破空深抽（Triple Evacuation）”：抽至 1,500 microns → 充 OFN 破空至 +0.2 barG 稀释并带走潜伏水分 → 重复两次 → 终极深抽至 360 microns 后关阀保压 15 分钟。',
        observedReading: '第三次深抽极限到达 360 microns；完全隔离真空泵 15 分钟后，真空计稳定在 395 microns（回升仅 35 microns，远优于 < 500 microns 严苛标准）。',
        deduction: '铁证验证：系统内部零泄漏、零残余空气、零液态残余水分，彻底具备加注全新纯净 R410A 的出厂级洁净条件！',
      },
    ],
    stage5RepairAndSignOff: {
      rootCauseFinal:
        '前维修队施工严重违规（未更换微漏气门芯、无微米真空计粗略短抽导致大量空气与湿气残留，且正立钢瓶气态充注引发 R410A 组分偏移），系统内巨量不凝性气体根据道尔顿分压定律叠加近 5.9 bar 静态死分压并盘踞冷凝器顶部阻断换热，导致 26°C 室温下静态表压飙至 21.8 barG（饱和温差 +11.6 K），开机 15 分钟内即疯狂触发 40.0 barG（E3）高压保护。',
      partsAndTools: [
        '专用标注“污染待销毁（Contaminated R410A）”回收钢瓶 + 双缸回收机（严禁混入正常洁净回收瓶！）',
        '耐高压 R410A 气门芯（高温耐油特氟龙密封）+ 黄铜带 O 圈密封阀帽',
        '无氧氮气（OFN）钢瓶 + 双级减压阀（用于 38 barG 复检保压与三次破空清洗）',
        '双级旋片真空泵 + 3/8" 大口径真空管 + 气门芯拆装工具 + 校准数显微米真空计（BluVac / Testo 552）',
        '精度 1g 电子冷媒秤 + 全新原厂正品 R410A 钢瓶（倒立液态充注）+ 工程管长明细核定表',
      ],
      repairSteps: [
        '执行外机 LOTO 断电上锁，将系统内被空气和组分失衡污染的全部冷媒彻底回收至专用“污染/待处置”回收钢瓶并密封标注，绝不重复利用、绝不违规排空放气！',
        '更换渗漏的低压检修口 R410A 专用气门芯并配齐黄铜密封帽，通入干燥无氧氮气（OFN）加压至 38.0 barG 保压 60 分钟复检全机焊口零压降。',
        '拆下气门芯连接大口径真空管，执行专业级**三次破空深抽真空（Triple Evacuation）**：每次抽至 1,500 microns 以下后充入微量干燥 OFN（0.2 barG）打破真空置换管壁与冷冻油中残余湿气与空气，第三次深抽至 **360 microns**。',
        '关闭真空隔离球阀，执行 **15 分钟静态真空衰减保压测试**，确认 15 分钟后读数稳定在 395 microns（< 500 microns 且无持续攀升趋势），证明彻底干燥密封。',
        '按室外机铭牌基础充注量（9.60 kg）+ 实测各管径液管长度精确换算追加量（+5.20 kg）= **14.80 kg**，将全新正品 R410A 钢瓶**严格倒立（液态相）**置放电子秤上，先借深真空吸入大部分液态冷媒，剩余量在制冷低载下经低压口加装液态节流器缓慢精确称重加足至 14.80 kg。',
        '停机平衡复测静态压温对照（确认 26°C 下表压严格回归 15.9~16.0 barG！），随后开机满负荷制冷试车验证各项热力学指标。',
      ],
      acceptanceData: [
        '重装后停机静态 PT 黄金校验（26.0°C 环境）：实测静态平衡压力 16.0 barG（对应 R410A 饱和温 26.1°C，偏差仅 +0.1 K，空气彻底清零！）',
        '深抽与保压记录：三次 OFN 破空终抽 360 microns，15 分钟衰减稳态 395 microns（PASS）',
        '液态精准定量充注：全新正品 R410A 14.80 kg（基准 9.60 kg + 液管计算 5.20 kg）',
        '满载制冷稳态（26.5°C 环境）：高压稳如磐石 25.4 barG（指针零抖动，冷凝器顶部至底部平滑梯度散热），低压 8.7 barG，排气温度 78.5°C，液管过冷度 8.2 K，连续运行 24 小时零 E3 故障',
      ],
      nzJobSheetEn: `SIMPRO SERVICE JOB SHEET — NON-CONDENSABLES & REFRIGERANT REMEDIATION
Site: Suzhou Industrial Park Commercial Complex (Level 3 Office & F&B Zone)
Asset: 20HP Inverter VRF Outdoor Unit (380V 3P, R410A, Calculated Total Charge 14.80 kg)
Reported Fault: Repeated E3 High-Pressure trips (40.0 barG) within 15 min whenever ambient exceeds 26°C following previous contractor's leak repair and gas top-up. Condenser coil already washed clean.

Diagnostics & Root Cause:
- Verified condenser coil clean, dual DC fans running full speed, no air recirculation.
- Performed 2-hour shutdown thermal equilibrium PT Check: coil & ambient temperature steady at 26.0°C, yet static pressure read 21.8 barG (R410A saturation temp ~37.6°C = +11.6 K above ambient / +5.9 bar excess partial pressure!).
- Brief load run confirmed erratic/fluttering HP spiking to 39.8 barG with cool air-blanketed upper 3 condenser rows (34°C vs 55°C mid-coil) — textbook Non-Condensables (air/moisture trapped from poor evacuation) compounded by vapor-phase charging blend shift (R32/R125 fractionation).
- OFN pressure check post-recovery also exposed micro-leaking LP Schrader core without brass cap.

Work Carried Out:
1. Executed LOTO. Recovered entire contaminated refrigerant charge into dedicated labelled 'CONTAMINATED R410A — FOR DESTRUCTION' cylinder (strictly prohibited venting or top-bleeding).
2. Replaced leaking LP Schrader core and fitted brass seal cap. Pressure-tested system with OFN at 38.0 barG for 60 min (0.0 bar drop).
3. Performed Triple Evacuation with dry OFN breaks (0.2 barG) via core removal tools down to 360 microns; 15-minute decay test held at 395 microns (PASS).
4. Weighed in 14.80 kg virgin R410A strictly in LIQUID phase (9.60 kg factory base + 5.20 kg calculated liquid-line trim).

Commissioning & Verification:
- Post-charge static PT check @ 26.0°C ambient: 16.0 barG (T_sat 26.1°C, ΔT +0.1 K — 100% pure).
- Full-load cooling @ 26.5°C ambient: HP rock-steady 25.4 barG (zero needle flutter), LP 8.7 barG, Td 78.5°C, Subcooling 8.2 K. Zero E3 faults. System handed over.`,
    },
    stage6PostMortem: {
      whatYouLearn: [
        '静态 PT 表压温核对是抓“系统进空气”的最廉价神器：停机平衡后只要实测压力对应的冷媒饱和温度高出环境温度 > 2 K，系统里 100% 混进了不凝性气体（本案高达 +11.6 K，铁板钉钉）。',
        '彻底粉碎“放点气降高压”的伪科学：对混合冷媒（R410A/R407C 等）而言，高挥发组分优先逃逸会导致冷媒配方废掉，且湿气与空气绝不可能靠“放气”排净——唯一合法且根治的方案是污染瓶全回收 + 三次 OFN 破空深抽 + 液态定量重充。',
        'R410A 必须严格“倒立液态加注”且必须上微米真空计：靠时间估摸着“抽个 10 分钟”或正立钢瓶气态慢加，是把好机器修成高压炸弹的头号元凶。',
      ],
      rookieTrapToAvoid:
        '把 21.8 barG 静态高压误判为“氟加多了”直接往外放气，或者把刚从混入空气的系统里回收出来的废冷媒图省钱再灌回系统——只要空气和水分还在，夏天一到照样天天 E3 跳停甚至烧毁压缩机！',
      gameRuleTakeaway: '停机平衡测压温，饱和温超室温 2 度必藏空气！混入空气的 R410A 绝不可顶部放气凑合，必须污染瓶全收、三次破空深抽 360 微米、液态称重满血重生。',
    },
  },
];
