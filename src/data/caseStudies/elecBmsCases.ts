import type { FieldCaseStudy } from './types';

export const ELEC_BMS_CASES: FieldCaseStudy[] = [
  {
    id: 'case-21',
    caseNo: 'CASE-21',
    title: '新装咖啡馆屋顶机一启压缩机就秒跳 30mA RCBO，摇表却测出 >200 MΩ',
    subtitle: '新西兰 MEN 接地系统最经典杀手：负载侧 N-PE 误并接导致 4.8A 工作电流绕过零序互感器',
    family: 'elec-bms',
    familyLabel: '强电 / VFD / BMS 控制',
    region: 'NZ',
    tier: 'Tier 1 原厂/大型承包商',
    difficulty: '中级实战 (85分必会)',
    provenance: '合成教学工单，非真实维修或验收记录。背景：新西兰 AS/NZS 3000 合规排故与商业暖通强电/BMS 故障场景。',
    equipment: '商用单相 230V 50Hz 步入式冷库屋顶冷凝机组（3.5kW / 额定电流 9.6A / R448A），配电盘前端 20A Type-A 30mA RCBO + 屋顶 IP66 隔离开关与防雨分线盒',
    siteContext: '奥克兰 Ponsonby 新装修精品咖啡馆试营业前夜，厨房步入式冷库急需通电降温接货。装修电工刚撤场 2 小时，每次压缩机接触器吸合瞬间配电盘 RCBO 即刻秒跳，甲方老板情绪濒临爆发。',
    skillTags: ['LOTO与三步验电', '摇表绝缘诊断', '钳形表差流与三相电流', '接地/MEN与EMC抗干扰', 'AS/NZS 3000合规验收'],
    linkedKps: ['prot.rcd', 'safe.earthing-systems', 'safe.loto', 'meter.clamp', 'meter.megger'],

    stage1ClientCall: {
      callerRole: '咖啡馆老板 & 装修总包项目经理',
      rawComplaint:
        '“你们供应的这台全新冷库机组肯定出厂就漏电！配电箱 30mA RCBO 一合闸，压缩机刚吸合‘啪’一声就跳掉。我的装修电工刚刚拿绝缘表把新拉的电缆摇了一遍，说线完全没破皮，绝对是你压缩机内部受潮接地，明天早上肉菜进场前必须给我换台新压机！”',
      hiddenNoiseWarning:
        '装修电工只拿摇表测了“相线对地绝缘”，就把跳 RCD 的黑锅甩给了压缩机。记住底层铁律：500V 摇表测出 >200 MΩ 只能证明没有相线破皮对地漏电，但零序互感器（RCD/RCBO）检测的是“进出矢量电流差”——只要 L 线出去的电流没有 100% 从 N 线回来，哪怕绝缘 1000 MΩ 照样 20 毫秒内秒跳！',
    },

    stage2SiteSurvey: {
      safetyFirst:
        '严格执行 LOTO 流程：断开配电盘该冷库回路 20A 双极 RCBO 并加挂个人安全锁（Personal Lock + Danger Tag）；使用 CAT III 600V 万用表严格按 Prove-Test-Prove（已知带电源验表 → 实测目标 L-N / L-PE / N-PE 确认 0V → 再复验已知源）确认彻底无电后，再开屋顶 IP66 接线盒与压缩机接线盖。',
      fiveSenses30s:
        '眼看：总配电盘为标准新西兰 MEN（Multiple Earthed Neutral）系统，总零排与总地排仅在主配电盘（MSB）内由 MEN Link 单点连接；屋顶新装 IP66 防水接线盒内导线崭新但盘塞拥挤，有明显赶工痕迹。鼻闻：压缩机及接线盒均无丝毫烧焦或漆包线酸糊味。测温记录：压缩机外壳干爽冰凉，接线柱干燥无冷凝水珠。',
      telemetry: [
        {
          label: '500V 摇表测压缩机绕组对地 (L/N-PE)',
          value: '>200 MΩ',
          normalRef: '≥ 1.0 MΩ (AS/NZS 3000 最低值，新机通常 >50 MΩ)',
          status: 'normal',
        },
        {
          label: '500V 摇表测屋顶馈电电缆 (L-PE)',
          value: '>200 MΩ',
          normalRef: '≥ 1.0 MΩ',
          status: 'normal',
        },
        {
          label: '配电盘 30mA RCBO 脱扣时间 (1×IΔn 校验)',
          value: '18 ms (动作特性正常)',
          normalRef: '≤ 300 ms (Type A 30mA 规范)',
          status: 'normal',
        },
        {
          label: '压机吸合瞬间总电流 / L+N 同钳差流',
          value: '工作电流 9.6A / 差流飙至 4.8A',
          normalRef: 'L+N 矢量和差流 < 5 mA',
          status: 'alarm',
        },
        {
          label: 'LOTO 断开 RCBO 后测负载侧 N-to-PE 电阻',
          value: '0.2 Ω (金属级硬导通！)',
          normalRef: 'OL (∞，RCBO 下游严禁 N-PE 导通)',
          status: 'alarm',
        },
      ],
    },

    stage3Hypothesis: {
      promptQuestion:
        '压缩机绕组与屋顶馈电电缆 500V 摇表全部 >200 MΩ，RCBO 本体脱扣时间 18ms 也完全正常，但只要压缩机一吸合就瞬跳 30mA RCBO。你站在奥克兰屋顶，第一步最狠的定性动作是什么？',
      options: [
        {
          id: 'case21-opt-a',
          text: '认可装修电工的说法，判断压缩机绕组属于“通电后才击穿的隐性漏电”，立刻回收冷媒拆换新压缩机。',
          isBestFirstMove: false,
          bossFeedback:
            '典型的“摇表测不出就瞎猜热击穿”冤大头！压机通电 0.02 秒就跳闸，线圈根本来不及升温哪来的热击穿？白拆一台全新压机不仅亏掉 NZ$2,800+ 人工与冷媒费，换上新机合闸照样秒跳，当场在总包和老板面前彻底社死。',
        },
        {
          id: 'case21-opt-b',
          text: '觉得 30mA RCBO 对商业冷库太敏感，先把 RCBO 临时换成普通 20A MCB 空开绕过漏电保护，让老板先接货过关。',
          isBestFirstMove: false,
          bossFeedback:
            '新西兰 EWRB 绝对红线死罪！在 AS/NZS 3000 体系下擅自取消合规漏保属于严重违法操作，不仅触电出事直接吊销执照并担刑责，而且根本没消除零地错接隐患——负载工作电流会持续灌入地网和设备金属外壳，酿成致命接触电压风险！',
        },
        {
          id: 'case21-opt-c',
          text: '立即锁定“负载侧零地误并（Downstream N-PE Fault）或错借他路零线”：先用漏电钳表同钳 L+N 抓安培级差流，再彻底 LOTO 断开双极 RCBO，直接用万用表欧姆档测负载侧 N 对 PE 电阻！',
          isBestFirstMove: true,
          bossFeedback:
            '一剑封喉！20 年老总监一眼看穿“绝缘 >200 MΩ 却带载秒跳 RCBO”的底层物理——这是新西兰 MEN 系统中最经典的 Downstream N-PE Bridge 陷阱。断电一笔测下口 N-PE 电阻，10 秒内直接铁证锁死！',
        },
      ],
      bossMasterLogic:
        '在新西兰 MEN 接地系统中，零线（N）与保护地线（PE）只允许在主配电盘（MSB）的 MEN Link 处唯一并接一次。一旦穿过 RCBO 的零序电流互感器（ZCT），负载侧的 N 与 PE 必须彻底绝缘分家。若下游接线盒里把 N 和 PE 误接在一起，负载返回电流就会按 N 线与 PE 线的并联阻抗分流——9.6A 压缩机工作电流里有多达 4.8A（4800mA，是 30mA 动作阈值的 160 倍！）沿着 PE 绕过 RCBO 互感器直接流回 MSB 的 MEN Link，RCBO 瞬间检测到 4.8A 进出不平衡而秒跳！因为相线 L 完好无破皮，你拿摇表对着 L-PE 摇一辈子都是 >200 MΩ。',
    },

    stage4Verification: [
      {
        stepNo: 1,
        instrument: 'mA 级真有效值漏电钳形表（Fluke 368 / Hioki CM4001）',
        action: '在配电盘 RCBO 出线端将 L 线与 N 线同时钳入钳口捕捉矢量差流，并另用钳表监测 PE 保护线，短时点动触发并记录峰值。',
        observedReading: '脱扣前瞬间 L+N 同钳差流捕获峰值 4.8A，同时 PE 线上同步窜出 4.8A 电流。',
        deduction: '绝缘受潮漏电通常是毫安级（10~80mA），绝不会出现精准对半分流的 4.8A PE 电流（若是相线接地硬短路会直接触发 20A 磁脱扣）。100% 定性为“工作零线回流经地线并联分流”。',
      },
      {
        stepNo: 2,
        instrument: '数字万用表（欧姆档 Ω）',
        action: '执行 LOTO 彻底拉下双极断开的 20A RCBO（确保 L 与 N 均物理脱离上级母排），Prove-Test-Prove 验零电后，在 RCBO 负载侧端子处实测负载 N 对 PE 电阻。',
        observedReading: '万用表直接砸到 0.2 Ω（蜂鸣器长鸣死通），而非应有的 OL（无穷大）。',
        deduction: '铁证锁定！RCBO 下游某处存在金属级硬短接，把负载 N 线和 PE 线直接搭在了一起。',
      },
      {
        stepNo: 3,
        instrument: '数字万用表（欧姆档 Ω）+ 屋顶分段解线',
        action: '登上屋顶打开 IP66 隔离开关后的防雨分线盒，解开冷库机组进线侧 N 线，分两边（配电箱方向 vs 机组方向）复测 N-PE 通断。',
        observedReading: '解开分线盒底部汇流排后，配电箱侧电缆 N-PE 立刻恢复 OL，机组本体 N-PE 也恢复 OL！目视检查赫然发现装修学徒把浅蓝色 N 线与绿黄色 PE 线并接在同一根裸铜接线排上。',
        deduction: '真凶当场抓获！学徒把总配电盘 MEN Link 的概念盲目照搬到了屋顶分线盒，酿成负载侧零地短路。',
      },
      {
        stepNo: 4,
        instrument: '多功能安规测试仪（Fluke 1663 / Megger MFT1741）',
        action: '配合现场注册电工在屋顶分线盒内彻底分离 N 与 PE 端子后，按 AS/NZS 3000 Section 8 标准执行完整回归投运测试：500V 绝缘电阻、极性、接地连续性、环路阻抗与 RCBO 脱扣全测。',
        observedReading: '负载侧 N-PE 500V 绝缘从 0.2 Ω 恢复至 >200 MΩ；接地连续性 Rpe = 0.18 Ω；1×30mA RCBO 脱扣 19ms，0.5×15mA 不脱扣；压缩机满载 9.6A 运行时 L+N 同钳差流仅 1.4 mA。',
        deduction: '零地并联环路彻底根除，全项数据完美满足新西兰 AS/NZS 3000 投运合规要求。',
      },
    ],

    stage5RepairAndSignOff: {
      rootCauseFinal:
        '装修施工期间在屋顶防雨分线盒内错误将负载侧零线（N）与保护地线（PE）并接在同一裸铜排上，违反新西兰 MEN 系统“RCBO 下游零地必须严格分离”铁律，导致压缩机启动时约 4.8A 正常工作回流经 PE 绕过零序互感器，引发 30mA RCBO 瞬时脱扣。',
      partsAndTools: [
        '独立绝缘 DIN 导轨式蓝色（N）与绿黄色（PE）专用端子排 / Wago 221 绝缘接线器',
        'IP66 防雨接线盒密封格兰头、线号管与色标热缩套管',
        'Fluke 1663 / Megger MFT1741 多功能安规综合测试仪',
        'mA 级高精度漏电钳形表（Fluke 368 / Hioki CM4001）',
        '个人 LOTO 挂锁（Personal Lock + Danger Tag）与 Prove-Test-Prove 验电套具',
      ],
      repairSteps: [
        '执行完整 LOTO 隔离配电箱 20A RCBO 并三步验电确认屋顶分线盒彻底无电（注：依据新西兰 EWRB 法规边界，上游固定布线分线盒整改须由持证 Registered Electrician 执行或签核，HVAC EST 严禁越界私改固定线路）。',
        '拆除屋顶 IP66 接线盒内混接的裸铜排，彻底剥离浅蓝零线（N）与绿黄地线（PE），严禁两者存在任何金属接触或共用底板。',
        '安装各自完全独立的绝缘零线端子块（N）与接地端子排（PE），按额定扭矩压紧所有线头并套好标识线号，做好防雨盒 IP66 密封复装。',
        '按 AS/NZS 3000 Section 8 执行投运前冷态四项必测：视觉检查、接地连续性（Rpe）、500V 绝缘电阻（L-N / L-PE / N-PE 均 >200 MΩ）及极性校验。',
        '解除 LOTO 送电，完成 RCBO 0.5× / 1× / 5×IΔn 脱扣测试后启动冷库机组满载运行 30 分钟，用漏电钳表确认 L+N 差流与 PE 电流均回归正常后交付验收。',
      ],
      acceptanceData: [
        '断电隔离状态 500V 绝缘复测：L-PE >200 MΩ、N-PE >200 MΩ、L-N >200 MΩ（彻底消除 0.2 Ω 零地短接）',
        '接地连续性 Rpe = 0.18 Ω（≤ 0.5 Ω 优良标准），相位与极性（Polarity）100% 校验正确',
        'RCBO 校验：0.5×IΔn (15mA) 不脱扣；1×IΔn (30mA) 脱扣时间 19 ms；5×IΔn (150mA) 脱扣时间 9 ms',
        '冷库压缩机满载运行 30 分钟稳态电流 9.6A，配电盘 L+N 同钳差流 1.4 mA，PE 线电流 0.0A，库温顺利降至 +2.0℃',
      ],
      nzJobSheetEn: `SIMPRO FIELD SERVICE REPORT — AUCKLAND COMMERCIAL HVAC/R
Site: Ponsonby Boutique Cafe (New Fit-out) | Asset: Rooftop Walk-in Chiller Condensing Unit (230V 1Ph, 3.5kW, R448A)
Reported Fault: 30mA RCBO tripping instantaneously upon compressor energisation; builder electrician claimed faulty compressor.
Investigation & Testing:
- Applied LOTO & Prove-Test-Prove at MSB circuit #14 (20A Type-A 30mA RCBO).
- 500V IR testing of compressor windings & sub-circuit cable confirmed >200 MΩ (L-PE) — compressor ruled healthy.
- Live differential clamp (L+N) captured 4.8A bypass current on PE prior to trip; dead Ohms test downstream of RCBO read 0.2 Ω N-to-PE (dead short), confirming illegal downstream Neutral-Earth bridge in MEN system.
- Traced fault to rooftop IP66 junction box where load N & PE were mistakenly landed on the same brass link bar.
Rectification & AS/NZS 3000 Verification:
- Coordinated with site Registered Electrician (per NZ EWRB scope) to segregate load N and PE onto independent insulated terminal blocks & reseal IP66 enclosure.
- Return-to-service testing passed (AS/NZS 3000 Sec 8): IR L-PE & N-PE >200 MΩ, Rpe 0.18 Ω, Polarity OK, RCBO trip 19 ms @ 1x30mA (no trip @ 0.5x).
- Unit ran 30 mins full load @ 9.6A, residual L+N clamp 1.4 mA, PE 0.0A. Walk-in chiller pulling down cleanly to +2.0°C. CoC/ESC issued by site sparky.`,
    },

    stage6PostMortem: {
      whatYouLearn: [
        '只要遇到“摇表 >200 MΩ 却带载秒跳 RCBO”，第一反应绝不是怀疑压缩机热击穿，而是立刻测“断电下口 N-PE 电阻”与“L+N 同钳差流”。',
        '吃透新西兰 MEN 接地系统铁律：全楼只在主配电盘（MSB）的 MEN Link 处并接唯一一次 N 与 PE，穿过任何 RCD/RCBO 之后零地必须终生隔离。',
        '学会用漏电钳表区分“毫安级真实绝缘破损”与“安培级零地分流”——4.8A 走 PE 线一钳定乾坤，并严格守住新西兰 EWRB 的 EST 与注册电工法定作业边界。',
      ],
      rookieTrapToAvoid:
        '新手最容易栽在两个深坑：一是被甲方或装修电工一句“电缆我都摇过了没漏电”牵着鼻子走，傻傻拆换一台好端端的全新压缩机；二是在客户开业催命下违规拆掉 RCBO 换普通空开顶班——在新西兰这不仅是吊销执照的红线违法，更会把致命电位直接送到厨房金属设备上！',
      gameRuleTakeaway:
        '摇表只管“破皮对地”，漏保盯的是“进出平衡”。绝缘极高却带载秒跳漏保，十个里有九个是下游零地粘连或错借零线！',
    },
  },

  {
    id: 'case-22',
    caseNo: 'CASE-22',
    title: '五星酒店 37kW 冷却水泵星三角切换瞬间“砰”一声弧光炸柜，主 MCCB 速断跳闸',
    subtitle: '星接触器 KM3 辅助常闭互锁滞后粘连 + KT 切换灭弧死区缺失，诱发 Y-Δ 相间飞弧直击短路',
    family: 'elec-bms',
    familyLabel: '强电 / VFD / BMS 控制',
    region: 'CN',
    tier: 'Tier 1 原厂/大型承包商',
    difficulty: '大型综合 (100%+ 进阶)',
    provenance: '合成教学工单，非真实维修或验收记录。背景：新西兰 AS/NZS 3000 合规排故与商业暖通强电/BMS 故障场景。',
    equipment: '37kW / 400V / 67A 三相异步冷却水泵，落地式星三角（Y-Δ）降压启动柜（160A 主塑壳断路器 MCCB + 主接触器 KM1 LC1D80 + 角接触器 KM2 LC1D80 + 星接触器 KM3 LC1D50 + 时间继电器 KT）',
    siteContext: '上海陆家嘴某五星级酒店地下三层冷冻机房，盛夏 38℃ 晚高峰切换 3 号冷却水泵投入运行时，前 8 秒星形启动一切平稳，切入三角形全压的一毫秒柜内爆发闷响与蓝光，160A MCCB 瞬时磁脱扣，主冷机因冷却水流量中断保护停机。',
    skillTags: ['LOTO与三步验电', '摇表绝缘诊断', '控制回路与互锁排故', '真凶与替罪羊'],
    linkedKps: ['motor.starting', 'ctrl.contactor', 'draw.typical-circuits', 'safe.loto', 'meter.megger'],

    stage1ClientCall: {
      callerRole: '酒店工程部强电值班领班',
      rawComplaint:
        '“3 号冷却水泵电机绝对烧匝间短路了！刚才按启动前 8 秒声音挺正常，压力表也在起压，结果一到转全压那一下，启动柜里‘砰’的一声巨响闪了道蓝弧光，160A 主开关直接干跳还冒焦烟！我已经不敢再送了，准备明天叫吊车把 37kW 电机拆下来拉去绕线厂重绕！”',
      hiddenNoiseWarning:
        '凡是“星形启动 8 秒完全平稳、唯独在 Y→Δ 切换那一毫秒放炮跳 MCCB”的事故，95% 凶手根本不是电机，而是启动柜的切换时序与接触器互锁！如果电机真烧了相间/对地短路，通电第 0.1 秒星形阶段就会炸跳，绝不会乖乖等你 8 秒转角时准点引爆。',
    },

    stage2SiteSurvey: {
      safetyFirst:
        '严格执行 LOTO 隔离：断开低压配电室 3# 泵出线抽屉柜隔离开关并加挂个人安全锁；佩戴电弧防护面屏与 1000V 绝缘手套开柜门，使用 CAT III 1000V 万用表按 Prove-Test-Prove 确认主回路 400V 三相铜排及柜内二次 220V 控制电（严查是否存在 BMS 远程启停异源电！）全部彻底归零。',
      fiveSenses30s:
        '眼看：打开启动柜门，星接触器 KM3 与角接触器 KM2 顶部灭弧罩明显熏黑，相间连接铜排边缘留有新鲜金属飞溅麻点；更致命的是 KM2 与 KM3 之间竟未装机械互锁块，仅靠单线电气互锁，且柜内时间继电器 KT 是一只被前次维修临时顶包的普通单延时继电器！鼻闻：焦糊臭氧味全部集中在 KM3/KM2 灭弧室内，而走到 37kW 水泵电机接线盒旁毫无漆包线焦味。测温记录：电机外壳常温 36℃，手动盘车联轴器顺滑无卡阻。',
      telemetry: [
        {
          label: '星形启动前 8 秒电流曲线 (机房记录)',
          value: '峰值 ~135A 平滑回落至 42A',
          normalRef: 'Y 形降压启动电流约 1.8~2.2×FLC，平稳回落',
          status: 'normal',
        },
        {
          label: '500V 摇表测电机 6 柱引线 (U1/V1/W1 & W2/U2/V2) 对地',
          value: '全部 >200 MΩ',
          normalRef: '≥ 1.0 MΩ (健康冷态电机 >50 MΩ)',
          status: 'normal',
        },
        {
          label: '直流低阻测电机三相绕组 (U1-U2 / V1-V2 / W1-W2)',
          value: '0.21 Ω / 0.21 Ω / 0.22 Ω',
          normalRef: '三相直流电阻平衡误差 ≤ ±2%',
          status: 'normal',
        },
        {
          label: '拆罩检视 KM3 触头与辅助常闭互锁 (NC)',
          value: '主触头严重碳化、弹簧发软回弹滞后，NC 触点微粘连抢通',
          normalRef: '触头光洁、分断干脆，NC 互锁余量充足',
          status: 'alarm',
        },
        {
          label: '核查 KT 时间继电器类型与切换死区间隔',
          value: '普通通电延时继电器（实测转换间隔 <8 ms，无灭弧死区！）',
          normalRef: '专用星三角时间继电器（含 50~100 ms 固定灭弧死区）',
          status: 'alarm',
        },
      ],
    },

    stage3Hypothesis: {
      promptQuestion:
        '37kW 电机 6 根引线绝缘全 >200 MΩ、三相阻值完美平衡，前 8 秒星形启动顺利，却总在星转角一瞬间炸柜跳 160A MCCB。你作为机电总监，第一步如何精准定性并制定排故动作？',
      options: [
        {
          id: 'case22-opt-a',
          text: '判断是 160A 主 MCCB 瞬时磁脱扣整定倍数偏低，被转角瞬间的励磁冲击涌流误触发，直接把 MCCB 脱扣档位调高一档后试送一次。',
          isBestFirstMove: false,
          bossFeedback:
            '拿命开玩笑的自杀式操作！柜内已经响雷、冒黑烟并喷出电弧金属点，那是真刀真枪的 400V 数千安培相间短路电弧，绝不是正常转角涌流！调大 MCCB 强行再合闸，下一次直接把整面启动柜炸成电弧火球，酿成重伤事故！',
        },
        {
          id: 'case22-opt-b',
          text: '顺着工程领班思路怀疑电机绕组在全压 400V 下才隐性击穿，立刻联系吊车拆除 37kW 电机送修重绕。',
          isBestFirstMove: false,
          bossFeedback:
            '被现场恐慌情绪带偏的典型误杀！星形启动 8 秒好端端、500V 摇表 >200 MΩ、三相直流阻值完全对称，花几万块停机三天把好电机吊去重绕，装回来按下按钮第 8 秒照样再炸一次柜！',
        },
        {
          id: 'case22-opt-c',
          text: '立即锁定“星角切换瞬态相间飞弧短路（Shoot-through）”：LOTO 彻底断电后拆罩检查 KM3/KM2 灭弧室烧蚀与 KM3 辅助 NC 互锁触点回弹，核查 KT 是否缺少星三角专用 50~100ms 灭弧死区，并复核电机 6 柱首尾相序接线。',
          isBestFirstMove: true,
          bossFeedback:
            '顶级强电总监直觉！Y-Δ 启动柜唯一会在“切换那一毫秒”放炮的物理根因只有两条：要么 KM3 电弧还没熄灭 KM2 就拍上造成母排相间直短，要么有人动过 6 根线把角接首尾相序接反。三管齐下一查即破！',
        },
      ],
      bossMasterLogic:
        '星三角切换是一场“毫秒级生死接力”：星形运行结束瞬间，星接触器 KM3 原本是把电机尾端 U2-V2-W2 三点死死短接成一个星点；转入三角形时，角接触器 KM2 会直接把三相 400V 动力母排送到 W2/U2/V2 上。只要 KM3 主触头因为长期拉弧碳化、弹簧发软滞后分断，或者辅助常闭触点（NC）微粘连，再叠加缺少专用 Y-Δ 时间继电器的 50~100 ms 灭弧死区，KM3 灭弧室里尚未熄灭的高温导电等离子弧还把 U2-V2-W2 连在一起，KM2 就瞬间把 400V 三相电拍了上去——等同于往母排上直接甩了一根三相短路铜棒！瞬间爆发相间飞弧短路，多亏 160A MCCB 速断救了整面柜子。',
    },

    stage4Verification: [
      {
        stepNo: 1,
        instrument: '500V/1000V 绝缘电阻测试仪 + 直流低阻微欧表',
        action: 'LOTO 断电后在启动柜下口拆开去往电机的 6 根动力线（U1/V1/W1 与 U2/V2/W2），逐相测试对地绝缘、绕组间绝缘、三相直流电阻，并核对 6 柱角接相序对应关系。',
        observedReading: '6 根线对地及绕组间均 >200 MΩ；U1-U2 = 0.21 Ω、V1-V2 = 0.21 Ω、W1-W2 = 0.22 Ω；U1-W2、V1-U2、W1-V2 首尾跨接相序 100% 正确。',
        deduction: '彻底给 37kW 电机“平反无罪”，拦住了盲目叫吊车拆电机的数万元冤枉损失。',
      },
      {
        stepNo: 2,
        instrument: '机械拆检工具 + 万用表通断档',
        action: '拆下 KM3 与 KM2 灭弧罩检视主触头与消弧栅片，手动按压衔铁检查复位弹性，并用万用表监测 KM3 辅助常闭（NC 21-22）触点的分合同步性。',
        observedReading: 'KM3 主触头严重烧蚀起毛刺、中间相复位弹簧发软明显卡涩；灭弧罩内厚重碳黑；辅助 NC 互锁触点在主触头尚未完全离开灭弧区时即已提前导通闭合；KM2 灭弧室亦被二次电弧严重熏伤。',
        deduction: '实锤 KM3 触头碳化滞后释放且电气互锁余量丧失，无法有效拦截 KM2 抢合。',
      },
      {
        stepNo: 3,
        instrument: '时间继电器铭牌核查 + 二次控制回路冷态干试（断开主电源）',
        action: '保持主回路 400V 断开，仅送入 220V 二次控制电源，用高速万用表/计时仪测试 KT 驱动 KM3 失电至 KM2 得电的真实过渡死区时间。',
        observedReading: '拆看 KT 铭牌发现是一只普通通电延时继电器（单组 SPDT 转换触点切换），实测 KM3 断电到 KM2 得电间隔 <8 ms！而 KM3 老化衔铁实际机械熄弧需要 ~30 ms。',
        deduction: '破案铁证闭环！“普通 KT 缺失 50~100ms 灭弧死区 + KM3 触头碳化回弹滞后 + 缺失机械互锁块”三杀叠加，每次切换都在电弧未灭时强行相间合闸！',
      },
      {
        stepNo: 4,
        instrument: '真有效值钳形表 + 红外热像仪（换装复运验收）',
        action: '成对换装全新 AC-3 级 KM2/KM3（加装原厂机械互锁滑块 + 电气互锁双保险）与专用 Y-Δ 时间继电器（实测死区 80 ms，星形 9 s），先干试校验互锁再带载执行 3 次启停实测。',
        observedReading: '星形启动峰值 138A 在 9s 内平滑落至 44A，切角瞬间轻微冲击 112A 后 1.5s 稳态定格 64.2A / 64.8A / 64.5A，柜内零火花异响，满载 30 分钟端子温升仅 11K。',
        deduction: '星三角切换时序、灭弧死区与机械电气双互锁彻底恢复，炸柜隐患 100% 根除。',
      },
    ],

    stage5RepairAndSignOff: {
      rootCauseFinal:
        '前次维保误装无切换死区的普通时间继电器（转换间隔 <8ms），叠加星接触器 KM3 主触头长期碳化滞后与辅助 NC 互锁失效，且缺失机械互锁块，导致 Y→Δ 切换时 KM3 电弧尚未熄灭、KM2 已提前闭合，引发 400V 相间飞弧短路及 160A 主 MCCB 速断跳闸。',
      partsAndTools: [
        '同系列全新 AC-3 级接触器一对（施耐德 LC1D80 角接触器 KM2 + LC1D50 星接触器 KM3）',
        '原厂机械互锁机构模块（如 LA9D4002）+ 辅助常闭（NC）双互锁接线',
        '专用星三角时间继电器（内置 50~100ms 固定灭弧死区，如 RE22R2QEMT）',
        '500V/1000V 摇表、直流微欧表、定力矩扳手、真有效值钳形表与热像仪',
        '电弧防护面屏、绝缘手套、触点清洁剂与个人 LOTO 挂锁套件',
      ],
      repairSteps: [
        '执行完整 LOTO 隔离并验电，清除启动柜内铜排及母排绝缘支撑件上的电弧喷溅碳粉，检测主断路器 160A MCCB 三相触头导通与机械脱扣复位状态（必要时同步更换受损 MCCB）。',
        '成对拆除已燃弧受损的 KM2 与 KM3（绝不留半残接触器），换装全新 AC-3 规格 KM2+KM3 并严密卡入原厂机械互锁滑块，同步按图重接 KM2/KM3 辅助 NC 交叉电气互锁。',
        '拆除违规代用的普通延时继电器，换装专用星三角时间继电器 KT，将星形时间设为 9 s（确保水泵充分接近同步转速），核对出厂固定死区时间 80 ms。',
        '保持主电源断开，仅送二次 220V 控制电执行 5 次“冷态干试”：确认星→死区 80ms→角节拍分明，并用绝缘棒人为按住 KM3 衔铁测试机械+电气双互锁（KM2 绝不能吸合）。',
        '恢复主回路电源带载启停验证 3 次，使用钳形表与热像仪记录星形回落电流、切角峰值、稳态三相电流及铜排温升，确认全项达标后贴标交付。',
      ],
      acceptanceData: [
        '电机 6 柱 500V 绝缘电阻全部 >200 MΩ，三相绕组阻值 0.21Ω / 0.21Ω / 0.22Ω（不平衡率 <1%）',
        '冷态干试实测 Y→Δ 转换灭弧死区 80 ms，人为卡滞 KM3 时机械与电气双互锁 100% 阻断 KM2 吸合',
        '带载 9s 星形启动平稳回落至 44A，无弧光切入角接，稳态运行电流 64.2A / 64.8A / 64.5A（不平衡率 0.5%）',
        '满载连续运行 30 分钟后热像仪测主铜排及 KM1/KM2 端子最高温度 41℃（环境 29℃，温升 12K 优良）',
      ],
      nzJobSheetEn: `COMMERCIAL PLANT ELECTRICAL SERVICE REPORT — STAR-DELTA STARTER FLASHOVER
Site: Five-Star Hotel B3 Chiller Plant | Asset: CWP-03 (37kW / 400V / 67A FLC) Star-Delta Starter Panel
Reported Fault: Violent arc bang and instantaneous 160A MCCB trip at exact 8s Star-to-Delta transition; site staff suspected burnt motor winding.
Investigation & Findings (Under LOTO & Arc-Flash PPE):
- Disconnected all 6 motor leads (U1/V1/W1 & W2/U2/V2): 500V IR >200 MΩ across all phases & earth; winding resistance balanced at 0.21/0.21/0.22 Ω; 6-stud delta phasing verified correct. Motor confirmed healthy.
- Opened arc chutes: heavy carbonization & flashover spatter on KM3 (Star) & KM2 (Delta) contacts; KM3 sluggish spring return & degraded NC electrical interlock; NO mechanical interlock fitted.
- Discovered non-standard general-purpose timer fitted (<8 ms changeover, zero Y-Δ arc-extinction dead-time), causing phase-to-phase shoot-through flashover when KM2 closed into live KM3 arc.
Rectification & Commissioning:
- Cleaned arc carbon from busbars; replaced full AC-3 KM2 + KM3 contactor pair with OEM mechanical + electrical double interlock kit and dedicated Y-Δ timer (80 ms dead-time, 9 s star ramp).
- Completed 5x control-only dry runs verifying interlock integrity, followed by 3x full-load starts: smooth star decay to 44A, clean delta transition, balanced steady-state 64.2A / 64.8A / 64.5A, max terminal temp 41°C.`,
    },

    stage6PostMortem: {
      whatYouLearn: [
        '星三角启动柜的时间继电器严禁拿普通单延时继电器顶替，必须选用带 50~100ms 专属灭弧死区的 Y-Δ 专用时间继电器。',
        '37kW 以上大功率星三角柜的 KM2 与 KM3 必须做到“机械互锁 + 电气互锁”双保险；且发生过相间燃弧的接触器必须成对全换，绝不姑息熏伤的半残件。',
        '遇到“星形正常、切角炸柜”先稳住别让甲方乱拆电机，第一时间测 6 柱绝缘相序并开罩查 KM3 熄弧与 KT 死区。',
      ],
      rookieTrapToAvoid:
        '新手最致命的两个错：一是图省事只换掉明显烧烂的 KM3，留着被电弧熏脆的 KM2 和那只顶包的普通时间继电器，结果半个月后再次炸柜；二是不开盖排查就敢调大 MCCB 磁脱扣倍数强行再送电，亲手引发一级弧闪事故！',
      gameRuleTakeaway:
        '星形平稳、切角放炮，九成五是“星弧未灭、角已拍下”。无死区计时 + 单电气互锁 = 给水泵柜埋下一颗定时电弧炸弹。',
    },
  },

  {
    id: 'case-23',
    caseNo: 'CASE-23',
    title: '写字楼 AHU 送风机变频器频报直流母线过压（OV），顺带把整层楼 BMS 通讯全干掉线',
    subtitle: '强弱电同槽并行 15m + 屏蔽双端接地 68mA 地环流 + 大叶轮 8s 急刹发电：教科书级 EMC 与再生过压双杀',
    family: 'elec-bms',
    familyLabel: '强电 / VFD / BMS 控制',
    region: 'CN',
    tier: 'Tier 2 优质区域工程商',
    difficulty: '大型综合 (100%+ 进阶)',
    provenance: '合成教学工单，非真实维修或验收记录。背景：新西兰 AS/NZS 3000 合规排故与商业暖通强电/BMS 故障场景。',
    equipment: '22kW 组合式空调箱（AHU）高惯量皮带离心送风机，ABB ACS580 / Danfoss FC102 暖通变频器（400V 3Ph），楼层 BMS Modbus RTU RS-485 菊花链总线（本层挂载 14 台控制器）',
    siteContext: '深圳福田 42 层甲级写字楼 18F 空调机房改造联调阶段，每逢静压 PID 自动降频调速，AHU 变频器便不定时报直流母线过压（OV）跳闸；更令弱电团队崩溃的是，只要该变频器一启转，整层 18 楼的 14 台 BMS 控制器全线随机闪断 Offline。',
    skillTags: ['LOTO与三步验电', '接地/MEN与EMC抗干扰', 'VFD参数与Modbus总线'],
    linkedKps: ['sens.rs485', 'sens.modbus', 'bas.ahu', 'safe.earthing-systems', 'safe.loto'],

    stage1ClientCall: {
      callerRole: '楼宇弱电 BMS 集成商工程师 & 物业机电经理',
      rawComplaint:
        '“你们这台变频器主板绝对有设计缺陷！不仅自己动不动报 OV 过压停机，还带着 485 通讯卡往外放干扰毒气，只要它一跑起来，我们整层 18 楼 14 台 BMS 控制器全飘红掉线！我们已经换了两块通讯卡、刷了最新固件都没用，赶紧联系原厂整机退换吧！”',
      hiddenNoiseWarning:
        '弱电工程师最容易把锅扣在“变频器通讯卡坏了”或“固件 Bug”上，完全无视高频 PWM 动力电缆对 RS-485 差分线的致命电磁耦合（EMC），也没将“降频报 OV”与离心风机巨大飞轮惯量关联起来。桥架不改、接地不改、斜坡不改，换十台全新变频器依然天天掉线加过压！',
    },

    stage2SiteSurvey: {
      safetyFirst:
        '变频器维修必须执行“LOTO + 强制放电静置”双红线：断开前端电源挂个人安全锁后，严禁立刻拆盖！强制等待 10 分钟待大容量直流母线电解电容放电完毕，用 CAT III 1000V 万用表直流电压档（DC V）按 Prove-Test-Prove 实测 DC+ 对 DC- 及对地残压均 <30V DC 后，方可触碰功率端子与屏蔽接地排。',
      fiveSenses30s:
        '眼看：掀开 AHU 机房镀锌金属线槽盖板当场看穿——变频器去往 22kW 风机电机的动力线（未采用 360° 屏蔽端接）竟与本层 BMS 的 RS-485 双绞屏蔽线用扎带死死捆在同一条金属线槽里并行了足足 15 米！再查接线端子，RS-485 屏蔽层竟在变频器端和弱电 DDC 端两头都接了地，且总线末端未并接 120Ω 终端电阻。耳听：每次静压 PID 下调转速时，大风轮皮带轻微发出减速尖啸，紧接着变频器“咔嗒”报 OV 停机。',
      telemetry: [
        {
          label: '变频器静止空载直流母线电压 (Vdc)',
          value: '558V DC (进线 396V AC 正常)',
          normalRef: '535~565V DC (≈1.35~1.41 × Vac)',
          status: 'normal',
        },
        {
          label: 'PID 降频瞬间 Vdc 录波峰值 / 当前减速时间',
          value: '飙至 818V DC 报 OV (减速时间仅设 8s)',
          normalRef: '调速稳态 <680V DC；大惯量风机减速通常 35~60s',
          status: 'alarm',
        },
        {
          label: '电机 PWM 动力线与 RS-485 敷设间距',
          value: '同槽捆扎并行 15m，电机屏蔽拧“猪尾巴”或缺失',
          normalRef: '强弱电独立分槽间距 ≥300mm，仅允许 90° 垂直交叉',
          status: 'alarm',
        },
        {
          label: 'RS-485 屏蔽层双端接地环流 (mA 钳表)',
          value: '运行态测得 68 mA 高频/工频混合地环流',
          normalRef: '单端可靠接地，屏蔽层环流 = 0 mA',
          status: 'alarm',
        },
        {
          label: '变频器运行时 RS-485 共模毛刺与 CRC 错帧率',
          value: '4kHz PWM 共模尖峰 >12V，CRC 错包率 >45%，全链脱网',
          normalRef: '洁净差分波形，CRC 错包率 <0.1%',
          status: 'alarm',
        },
      ],
    },

    stage3Hypothesis: {
      promptQuestion:
        '22kW AHU 变频器既在降频时频报 OV，又在一运行时把整层 14 台 BMS 全部干掉线，连换两块通讯卡毫无起色。你作为技术总监，第一步如何拆解这两大并发顽疾？',
      options: [
        {
          id: 'case23-opt-a',
          text: '顺应弱电方意见申请原厂换整台变频器，同时把 Modbus 波特率从 9600 提高到 38400 试图抢占通讯窗口减少掉线。',
          isBestFirstMove: false,
          bossFeedback:
            '既浪费工期又雪上加霜！换整机改变不了 15 米强弱电捆绑的电磁辐射和 8 秒急刹的机械惯量；而在强 EMC 干扰通道上强行调高波特率，信号上升沿畸变与反射会成倍恶化，眼图直接糊死，只会掉线得更惨！',
        },
        {
          id: 'case23-opt-b',
          text: '给变频器采购一套外置制动电阻把 OV 强行烧掉，同时把 RS-485 线的屏蔽层两头全剪断悬空，认为这样就没有地环流了。',
          isBestFirstMove: false,
          bossFeedback:
            '典型一知半解的半吊子整改！普通暖通离心风机根本不需要花大钱加装制动斩波器与发热制动电阻，延长减速斜坡加开过压抑制即可优雅化解；而把 485 屏蔽层两头全剪断等于让通讯线彻底裸奔在高频 PWM 电场里，电容耦合杂波照样把整层总线干趴！',
        },
        {
          id: 'case23-opt-c',
          text: '明确拆分为“大惯量再生发电（OV）”与“PWM 强弱电并行耦合 + 屏蔽双端地环流（RS-485 脱网）”双线排查：先读 VFD 故障快照核查减速斜坡参数，再实测变频器启停瞬间 485 屏蔽层地环流与 A/B 线共模干扰电平！',
          isBestFirstMove: true,
          bossFeedback:
            '完美的总监级拆弹思路！绝不把两个并发故障揉成一团“玄学坏主板”。机械侧查 8s 急刹引发的再生倒灌，弱电 EMC 侧查 15m 并槽高频感应与 68mA 双端接地环流，双线实测一次清零！',
        },
      ],
      bossMasterLogic:
        '大叶轮皮带离心风机具备极高的机械转动惯量。当变频器减速时间被随手设为 8 秒，频率下降速度远快于风轮靠惯性减速的速度，电机瞬间切入再生发电状态（Regenerative Braking），机械动能倒灌回逆变桥直流母线电容，把原本 560V 的直流母线瞬间顶穿 810V 报 OV！与此同时，变频器输出到电机的动力线承载着 4~8kHz、极陡 dv/dt 的高压 PWM 斩波脉冲，与 RS-485 通讯线死捆在同一金属线槽里并行 15 米，相当于做了一台 15 米长的“高频耦合变压器”；更致命的是屏蔽层在变频器与弱电 DDC 两端同时接地，两地电位差驱动 68mA 地环流，在 RS-485 收发器输入端叠加 >12V 共模噪声，直接把整层 14 台设备的菊花链拖入瘫痪！',
    },

    stage4Verification: [
      {
        stepNo: 1,
        instrument: '变频器控制面板（故障录波快照 Fault Logger）',
        action: '调取 ABB ACS580 / Danfoss FC102 最近 5 次 OV 停机快照，对比降频曲线与参数表中的减速斜坡及过压控制设置。',
        observedReading: '5 次 OV 停机全部发生在风量下调（48Hz→30Hz）的 3 秒内，母线电压由 558V 垂直飙升至 818V；减速时间参数仅设 8.0 s，且内置过压控制器（Overvoltage Control）处于 OFF 状态。',
        deduction: '确诊 OV 100% 源自大惯量离心风轮急减速再生发电倒灌，市电进线与逆变硬件均完好无损。',
      },
      {
        stepNo: 2,
        instrument: 'mA 级高频钳形表 + 隔离通道便携示波器',
        action: '先在变频器停机状态监测 18F BMS 通讯质量，随后启机跑至 35Hz，钳测 RS-485 屏蔽层环流并抓拍 A/B 线共模波形。',
        observedReading: '停机时 14 台 BMS 全绿在线，屏蔽层静态已有 14 mA 工频地环流；启机跑 35Hz 后屏蔽层环流暴涨至 68 mA，A/B 线上叠加 >12V 的 4kHz PWM 尖峰毛刺，Modbus CRC 错帧率飙升至 45%+，5 秒内整层掉线。',
        deduction: '实锤 15m 同槽并行高频耦合与双端接地地环流双重 EMC 暴击，彻底推翻“通讯卡损坏”的错误指责。',
      },
      {
        stepNo: 3,
        instrument: '临时隔离飞线对比测试（物理分槽 + 单端接地 + 光耦隔离）',
        action: '脱开同槽 15m 原通讯线，临时用独立屏蔽双绞线远离动力槽 >500mm 敷设，仅 DDC 端单端接地并串入 RS-485 光电隔离器接入该变频器。',
        observedReading: '变频器在 15Hz~50Hz 反复剧烈调速 20 分钟期间，整层 14 台 BMS 零闪断，Modbus CRC 错包率直降至 0.0%。',
        deduction: '硬件排错铁证达成：只要按 EMC 规范重构布线与隔离，原装变频器与通讯卡表现极其稳定。',
      },
      {
        stepNo: 4,
        instrument: '变频器参数整定与动态阶跃降频实测',
        action: '将减速斜坡时间由 8s 延长至 45s，开启变频器内置过压抑制功能（Overvoltage Control），模拟静压 PID 从 50Hz 骤降至 20Hz 及停机工况。',
        observedReading: '降频全程直流母线电压平稳维持在 562V~615V DC（峰值 ≤625V DC），无一次 OV 告警，皮带减速平顺无尖啸。',
        deduction: '零新增制动电阻成本，纯参数优化彻底根治再生过压问题。',
      },
    ],

    stage5RepairAndSignOff: {
      rootCauseFinal:
        '两项典型暖通变频工程缺陷并发：（1）高惯量 AHU 离心风机减速斜坡误设 8s，降频再生发电将直流母线顶穿 810V 报 OV；（2）变频器 PWM 动力线与 RS-485 总线同槽并行 15m，且未做 360° EMC 屏蔽端接、485 屏蔽层双端接地产生 68mA 地环流、缺失 120Ω 终端电阻及光耦隔离，高频噪声经菊花链拖垮整层 BMS。',
      partsAndTools: [
        '对称屏蔽变频专用电机电缆 + 变频器接地背板专用 360° EMC 环形金属压接卡箍',
        '独立镀锌金属弱电线管（与强电动力线槽保持 ≥300mm 净距）',
        'Belden 9841 特性阻抗 120Ω 双绞屏蔽线 + 120Ω 1/4W 终端匹配电阻',
        '工业级导轨式 RS-485 光电隔离器（2500Vrms 隔离防共模串扰）',
        '便携隔离示波器、mA 级钳表、CAT III 1000V 万用表与 LOTO 套装',
      ],
      repairSteps: [
        '执行 LOTO 断开变频器前端电源并强制静置 10 分钟，验明直流母线电压降至 <30V DC 后开始强弱电物理改造。',
        '物理分槽彻底剥离干扰源：将 RS-485 通讯线独立穿镀锌铁管改道敷设，与变频器动力槽保持 ≥300mm 间距，必经交叉处严格做成 90° 垂直跨越。',
        '升级变频器输出电缆接地工艺：采用屏蔽电机电缆，在变频器底部 EMC 金属背板与电机接线盒格兰头两端均执行 360° 环形金属卡箍压接屏蔽网（严禁将屏蔽网拧成“猪尾巴”长线接地！）。',
        '规范 RS-485 总线拓扑与防环流：将 485 屏蔽层改为仅在 DDC 主控端单点可靠接地，变频器侧屏蔽剪齐用热缩管绝缘悬空；总线首尾两端接入 120Ω 终端电阻，并在变频器 RS-485 支口前端加装光电隔离器。',
        '优化 VFD 暖通参数：将减速时间（Decel Time）从 8s 调整至 45s、启用 Overvoltage Control（过压自动展宽斜坡），通电后对整层 14 台 BMS 与 AHU 进行 24 小时联调拷机验收。',
      ],
      acceptanceData: [
        '50Hz→15Hz 阶跃降频与紧急停机实测直流母线峰值 ≤625V DC，连续 72 小时零 OV 故障',
        'RS-485 屏蔽层改为单端接地后实测地环流 = 0.0 mA，示波器复测 A-B 差分波形方正清晰、无 4kHz PWM 毛刺',
        '18F 整层 14 台 BMS 控制器 24 小时连续轮询在线率 100%，Modbus CRC 校验错帧率 <0.01%',
        '变频器电机电缆两端 360° EMC 卡箍至 PE 接地排导通电阻均 <0.1 Ω',
      ],
      nzJobSheetEn: `COMMERCIAL HVAC VFD & BMS EMC REMEDIATION REPORT
Site: Grade-A Commercial Tower Level 18 Plantroom | Asset: AHU-01 Supply Fan VFD (22kW, 400V 3Ph, Modbus RTU)
Reported Fault: Random VFD DC Bus Overvoltage (OV) trips during turndown AND entire Level 18 BMS RS-485 trunk (14 controllers) dropping Offline whenever VFD runs.
Investigation & Findings:
- Applied LOTO + 10-min DC bus discharge verification (<30V DC).
- VFD Fault Logger confirmed OV (818V DC) exclusively during static-pressure PID decel; Decel Ramp erroneously set to 8s on high-inertia centrifugal fan with OV Control disabled (regenerative braking).
- Physical inspection revealed motor PWM power cable zip-tied parallel to RS-485 comms cable for 15m in common trunking, no 360° EMC shield clamping, dual-end RS-485 shield earthing driving 68mA ground loop, and missing 120Ω EOL resistor (>12V PWM common-mode noise, >45% CRC errors).
Rectification & Verification:
- Segregated RS-485 into dedicated conduit ≥300mm from power tray (90° crossings only); installed 360° EMC clamps on shielded motor cable; re-terminated RS-485 shield single-end at DDC, fitted 120Ω EOL resistor + 2500Vrms RS-485 opto-isolator.
- Extended VFD Decel Ramp to 45s & enabled Overvoltage Control.
- Post-remediation: DC bus peaked ≤625V DC on 50→15Hz step turndown; shield loop current 0.0mA; all 14 Level 18 BMS controllers maintained 100% uptime over 24h soak test (<0.01% CRC error).`,
    },

    stage6PostMortem: {
      whatYouLearn: [
        '高惯量风机/大叶轮报 OV 过压，第一反应永远是查减速时间（Decel Ramp）与过压控制器，绝不盲目上制动电阻或换主板。',
        '变频器输出动力线是强悍的高频射频发射源，施工必须严守“强弱电分槽 ≥300mm、90° 垂直交叉、动力屏蔽两端 360° 环形压接不拧猪尾巴”的 EMC 铁律。',
        'RS-485 屏蔽层严禁双端接地，双端一接必出地环流；商业大厦里给大功率变频器通讯口加 120Ω 终端电阻和光电隔离器，是防“一台变频器连坐整层楼”的最低成本保命险。',
      ],
      rookieTrapToAvoid:
        '新手碰上“一启变频器就掉通讯”只会无休止换通讯卡、乱改波特率、怀疑 BMS 写错了点表；或者把电机屏蔽网拧成一根 10 厘米长的细“猪尾巴”接在接地螺丝上——在高频 PWM 面前，猪尾巴本身就是一只高频感抗扼流圈，EMC 屏蔽直接彻底失效！',
      gameRuleTakeaway:
        '强弱电同槽并行 + 屏蔽双端接地 = 亲手焊了一座高频干扰发射台；大风轮急刹 8 秒 = 把离心风机活生生逼成一台直流发电机！',
    },
  },

  {
    id: 'case-24',
    caseNo: 'CASE-24',
    title: '冷冻机房水泵/压机异常滚烫频繁跳热保护，三相电流竟歪成 18.2A / 24.6A / 15.1A！',
    subtitle: '4.3% 电压不平衡引发 27.5% 电流畸变——用“带载压降法”一举抓获烧蚀 B 相主隔离开关的 26V 隐形杀手',
    family: 'elec-bms',
    familyLabel: '强电 / VFD / BMS 控制',
    region: 'CN',
    tier: 'Tier 2 优质区域工程商',
    difficulty: '中级实战 (85分必会)',
    provenance: '合成教学工单，非真实维修或验收记录。背景：新西兰 AS/NZS 3000 合规排故与商业暖通强电/BMS 故障场景。',
    equipment: '商业综合体冷冻机房 11kW 冷冻水泵（400V 3Ph / 50Hz / 额定电流 21.5A），配电控制柜含 63A 旋转主隔离开关（Rotary Isolator）、施耐德交流接触器与热过载继电器（整定 21A）',
    siteContext: '杭州某大型商业综合体负二层冷站入夏首周，2 号冷冻水泵每跑 2~3 小时便触发热过载继电器跳闸，电机外壳烫手高达 86℃，机房同支路另一台辅助压机亦发闷升温，物业准备明天停机花重金更换电机。',
    skillTags: ['LOTO与三步验电', '摇表绝缘诊断', '钳形表差流与三相电流', '带载压降法抓虚接', '真凶与替罪羊'],
    linkedKps: ['fund.ohm', 'meter.clamp', 'safe.loto', 'mind.murderer-vs-victim', 'meter.megger'],

    stage1ClientCall: {
      callerRole: '综合体物业机电主管',
      rawComplaint:
        '“2 号冷冻水泵电机绕组肯定是匝间老化烧损了！我拿钳形表卡了三相电流：A 相 18.2A、B 相 24.6A、C 相 15.1A，歪得太离谱，B 相已经拉爆热继电器整定值！电机烫得手都放不上去，你们赶紧备台全新 11kW 电机明天过来换掉吧！”',
      hiddenNoiseWarning:
        '这是冷冻机房里最容易冤杀健康电机的第一号“替罪羊陷阱”！新手看见三相电流歪了近 30%，条件反射就给电机判死刑，却忘了先测带载三相线电压！根据 NEMA MG-1 电机物理定律：仅仅 4% 的电压不平衡，就足以在感应电机中诱发 6~10 倍（25%~35%）的严重电流不平衡与成倍负序涡流发热！',
    },

    stage2SiteSurvey: {
      safetyFirst:
        '涉及 400V 三相带载压降实测，必须穿戴 1000V 绝缘手套与防飞溅护目镜，选用带高分断保险表笔的 CAT III 1000V 真有效值万用表（切记确认红表笔插在 V 电压孔，严禁误插 A 电流孔引发短路爆炸！）；一旦定位虚接点准备拆修，严格执行 LOTO 断上级开关挂锁并完成 Prove-Test-Prove 验电。',
      fiveSenses30s:
        '眼看：打开 2# 水泵控制柜门，电机本体热像 86℃，但顺手把红外热像仪往柜内上部一扫——63A 旋转主隔离开关 B 相下出线铜鼻子处刺眼发红高达 138℃，黄色 PVC 护套已经烤焦发脆！鼻闻：柜体顶部飘出一丝电木与绝缘层受热酸糊味。耳听：电机伴随低沉的 100Hz 电磁闷嗡声（典型负序磁场特征）。',
      telemetry: [
        {
          label: '水泵带载三相电流 (真有效值钳形表)',
          value: 'L1: 18.2A / L2: 24.6A / L3: 15.1A (不平衡率 27.5%)',
          normalRef: '三相电流不平衡率 ≤ 5% (额定 21.5A)',
          status: 'alarm',
        },
        {
          label: '电机端带载三相线电压',
          value: 'L1-L3: 398V / L2-L3: 372V / L1-L2: 396V (电压不平衡 4.29%)',
          normalRef: '380~400V，NEMA 电压不平衡率 ≤ 2%',
          status: 'alarm',
        },
        {
          label: '主隔离开关上口进线三相电压',
          value: 'L1-L2: 399V / L2-L3: 398V / L3-L1: 399V (完美对称)',
          normalRef: '母排来电不平衡率 ≤ 1%',
          status: 'normal',
        },
        {
          label: '跨测主隔离开关 B 相进出线带载压降 (L2_in→L2_out)',
          value: '26.0 V AC！（A 相 0.12V / C 相 0.11V）',
          normalRef: '完好触头与紧固端子带载压降 < 0.3 V AC',
          status: 'alarm',
        },
        {
          label: 'LOTO 后 500V 摇表及微欧表测水泵电机绕组',
          value: '对地 >200 MΩ；U/V/W 直流电阻 0.84Ω / 0.84Ω / 0.85Ω',
          normalRef: '绝缘 ≥1.0 MΩ，三相绕组平衡误差 ≤ ±2%',
          status: 'normal',
        },
      ],
    },

    stage3Hypothesis: {
      promptQuestion:
        '冷冻水泵烫手且频跳热保护，三相电流严重畸变为 18.2A / 24.6A / 15.1A。在签单花重金换新电机之前，你第一步最该执行的铁律动作是什么？',
      options: [
        {
          id: 'case24-opt-a',
          text: '顺应物业判断直接采购 11kW 新电机备换，同时先把热过载继电器整定值从 21A 调高到 26A 顶过今天高峰期。',
          isBestFirstMove: false,
          bossFeedback:
            '双重翻车惨案！把热继调大等于亲手拔掉电机最后一条救命保险丝，极易当场把电机烤透烧毁；而且不解决上游虚接氧化点，花钱装上全新电机送电照样滚烫、电流照样歪斜 27.5%！',
        },
        {
          id: 'case24-opt-b',
          text: '马上停机断电，拿普通万用表电阻档逐一量隔离开关和电机绕组通断，看着都通就顺手拧一下电机接线盒螺母复送。',
          isBestFirstMove: false,
          bossFeedback:
            '典型被“空载欧姆表”欺骗的初级手法！氧化烧蚀的开关触点在普通万用表毫安级测试电流下经常照样显示 0.2 Ω 导通，但一上 20A 重载就会爆出几十伏压降与数百瓦高热！抓虚接永远要靠带载测电压对比与跨端压降法！',
        },
        {
          id: 'case24-opt-c',
          text: '严禁盲判电机死刑，先怀疑“上游单相氧化虚接导致电源电压不平衡”：带载对比隔离开关上口与电机下口三相线电压，锁死失衡区间后，直接用电压档跨接测量主隔离开关、接触器每一相进出端的“带载压降”！',
          isBestFirstMove: true,
          bossFeedback:
            '绝对老炮儿手笔！把最朴素的欧姆定律（U = I × R）玩到极致——带载一表跨测开关进出端，26.0V 的触目惊心压降 5 秒内直接把发黑烧蚀的 B 相隔离开关原形毕露，瞬间救下一台完好电机！',
        },
      ],
      bossMasterLogic:
        '商业冷站里十次“三相电流严重歪斜”，有八次电机根本是无辜受害者！异步电机对负序电压极其敏感，其负序阻抗远小于正序阻抗。一旦主隔离开关 B 相触片或铜鼻子因氧化松动引入约 1.4 Ω 的附加接触电阻，带载 ~19A 就会在开关上凭空吃掉 26V 压降（P = U × I ≈ 480~500W，相当于在配电柜里塞进一把红热电烙铁！），同时把下游线电压拉偏至 398V / 372V / 396V（4.29% NEMA 不平衡），经负序放大 6~7 倍直接把电机三相电流扯歪成 18.2A / 24.6A / 15.1A（27.5% 不平衡），负序电流在转子铁芯疯狂生热，最终把好端端的电机烤到 86℃ 并顶跳热继电器。',
    },

    stage4Verification: [
      {
        stepNo: 1,
        instrument: 'CAT III 1000V 真有效值万用表（AC V 档）',
        action: '水泵带载运行状态下，依次对比测量主隔离开关“上口进线”与“电机端子侧”的三相线电压。',
        observedReading: '上口进线 L1-L2=399V、L2-L3=398V、L3-L1=399V（不平衡率 0.17%，来电完美）；电机端跌歪为 398V / 372V / 396V（NEMA 电压不平衡率飙至 4.29%！）。',
        deduction: '一刀切断责任边界！故障 100% 藏在“隔离开关上口 → 电机端子”的柜内主通路里，既不是供电局电网问题，也不是电机本体绕组问题。',
      },
      {
        stepNo: 2,
        instrument: '真有效值万用表（带载跨端压降测试）+ 红外热像仪',
        action: '水泵保持带载，将红黑表笔依次同相跨接在 63A 旋转主隔离开关 A/B/C 三相的进线端与出线端（随后复测主接触器上下口），并同步热像仪扫频。',
        observedReading: '旋转主隔离开关 A 相压降 0.12V、C 相压降 0.11V，而 B 相进出端直接爆出 26.0V AC 巨额压降！热像仪捕捉 B 相端子与开关体局部高达 138℃（主接触器及热继三相压降均 <0.2V）。',
        deduction: '精准一针毙命！真凶就是 63A 旋转主隔离开关 B 相氧化烧蚀高阻虚接（约 1.4 Ω，局部发热功率近 500W）。',
      },
      {
        stepNo: 3,
        instrument: 'LOTO 断电拆检 + 500V 摇表与微欧表',
        action: '断开上级抽屉柜电源挂锁验电，拆开旋转隔离开关 B 相端子目视检验，并顺手对 11kW 电机完成绕组绝缘与直流电阻“无罪体检”。',
        observedReading: 'B 相铜鼻子彻底氧化发黑、压接螺栓松脱半圈，隔离开关塑料底座碳化发脆；水泵电机 500V 摇表对地 >200 MΩ，三相直流阻值 0.84Ω / 0.84Ω / 0.85Ω，完好如新！',
        deduction: '彻底排除电机故障，确定只需更换 63A 隔离开关与截剪受热氧化段铜缆重压线鼻。',
      },
      {
        stepNo: 4,
        instrument: '真有效值钳形表 + 万用表 + 红外热像仪（修后满载验收）',
        action: '更换全新 63A 旋转隔离开关、截除发黑退火线头重压镀锡铜鼻并定力矩紧固，复送满载运行 45 分钟记录全套电气与热像指标。',
        observedReading: '电机端线电压恢复 398V / 397V / 398V（不平衡 0.17%），隔离开关三相压降均 ≤0.08V；水泵三相电流瞬间恢复完美平衡：18.4A / 18.2A / 18.5A（不平衡率仅 0.91%），电机壳温回落至 48℃，端子热像 35℃。',
        deduction: '未花一分钱冤枉换电机，全站热过载与发烫顽疾彻底根除。',
      },
    ],

    stage5RepairAndSignOff: {
      rootCauseFinal:
        '63A 旋转主隔离开关 B 相出线铜鼻子松动氧化并烧蚀内部动静触片，在带载下形成约 1.4 Ω 接触电阻并吃掉 26.0V AC 压降（局部发热近 500W），造成电机端 4.29% 三相电压不平衡，进而诱发 27.5% 三相电流严重畸变（18.2A / 24.6A / 15.1A），导致水泵电机剧烈发热与热过载跳闸。',
      partsAndTools: [
        '全新 63A 3P 工业级旋转主隔离开关（ABB OT63 / 施耐德 VCF3）',
        '镀锡紫铜冷压线鼻子（6mm²/10mm²）+ 液压压线钳 + 双壁绝缘热缩管',
        '定力矩绝缘螺丝刀（按厂家规格紧固，如 2.5~3.5 N·m）+ 螺栓防松位移标记漆（Torque Seal）',
        'CAT III 1000V 真有效值万用表、钳形表、500V 摇表与红外热像仪',
        '个人 LOTO 挂锁套件及 1000V 绝缘防护 PPE',
      ],
      repairSteps: [
        '执行严格 LOTO 断开上级馈电抽屉柜并三步验电确认控制柜彻底无电，对电机执行 500V 摇表及三相直流电阻留底验收。',
        '拆除已烧蚀发脆的 63A 旋转主隔离开关，将 B 相受热发黑、铜丝氧化退火的 15cm 电缆段彻底剪除，直至露出光亮柔韧的新鲜紫铜芯。',
        '使用液压压线钳规范压接全新镀锡紫铜线鼻子并套热缩管，安装全新 63A 旋转隔离开关，按厂家手册扭矩使用定力矩螺丝刀逐一紧固三相上下口螺栓。',
        '检查同柜交流接触器与热过载继电器全部主回路压紧力矩，并在每颗主动力螺栓头涂覆红漆位移标记线（Torque Seal）方便后续巡检。',
        '解除 LOTO 恢复送电，满载连续运行 45 分钟，验收三相电压、三相电流、跨开关压降及红外热像温度全部达标后恢复正常群控投入。',
      ],
      acceptanceData: [
        '带载电机端三相线电压 398V / 397V / 398V（NEMA 不平衡率 0.17%，远优于 ≤2% 标准）',
        '全新 63A 旋转主隔离开关 A/B/C 三相带载跨端压降均 ≤0.08 V AC',
        '2# 冷冻水泵三相运行电流 18.4A / 18.2A / 18.5A（不平衡率 0.91%，对比修前 27.5% 彻底治愈）',
        '满载运行 45 分钟后热像仪测隔离开关端子最高温 35℃、电机外壳稳态 48℃，热继保持原厂 21A 整定零跳闸',
      ],
      nzJobSheetEn: `COMMERCIAL CHILLER PLANT ELECTRICAL DIAGNOSTIC & REPAIR REPORT
Site: Commercial Complex B2 Chiller Plant | Asset: CHWP-02 (11kW, 400V 3Ph, 21.5A FLC)
Reported Fault: Intermittent thermal overload trips, motor casing overheating (86°C), severe 3-phase current unbalance (18.2A / 24.6A / 15.1A); client requested motor replacement.
Investigation & Findings:
- Load voltage audit showed symmetrical incoming supply at isolator line-side (399V/398V/399V) vs 4.29% NEMA unbalance at motor terminals (398V/372V/396V), explaining the 27.5% current distortion.
- Performed live loaded voltage-drop test across 63A main rotary isolator: Phase A 0.12V, Phase C 0.11V, Phase B massive 26.0V AC drop! Thermal camera confirmed 138°C hotspot at scorched Phase-B load lug (~480–500W localized dissipation).
- Isolated under LOTO & tested motor windings: 500V IR >200 MΩ, balanced 0.84/0.84/0.85 Ω — motor confirmed 100% serviceable.
Rectification & Commissioning:
- Replaced damaged 63A 3P rotary isolator; cut back heat-oxidized Phase-B conductor to bright copper, hydraulically crimped new tinned lug, torqued to spec & applied torque-seal markings.
- Post-repair 45-min full-load verification: load voltages balanced 398V/397V/398V, isolator drop ≤0.08V all phases, balanced currents 18.4A / 18.2A / 18.5A (0.91% unbalance), isolator terminals 35°C, motor casing 48°C.`,
    },

    stage6PostMortem: {
      whatYouLearn: [
        '牢记 NEMA 黄金放大率：仅 1% 的三相电压不平衡就会酿成 6~10% 的三相电流不平衡！看到电流歪斜先量三相带载电压，绝不盲目冤杀好电机。',
        '吃透强电神技“带载压降法（Loaded Voltage-Drop Test）”：带载下用电压档直接跨测开关、触头、保险座进出端，正常必 <0.3V，凡超 0.5V 就已藏有高阻虚接隐患。',
        '修复烧蚀接线端子必须将发黑氧化退火的那段铜线彻底剪短到光亮紫铜再重新液压压鼻，只换开关不剪黑线必在三个月内二次烧毁。',
      ],
      rookieTrapToAvoid:
        '新手最爱踩两个大坑：一是光凭钳形表电流歪斜就给电机开出“报废单”，劳民伤财换完电机故障照旧；二是在断电冷态下拿普通欧姆表测氧化开关，被毫安级电流测出的假导通欺骗，完美错过带载时 26V 的致命压降！',
      gameRuleTakeaway:
        '电流歪了先量压，上口对称下口垮；带载一表跨进出，虚接氧化无处藏！',
    },
  },

  {
    id: 'case-25',
    caseNo: 'CASE-25',
    title: '新西兰 342111 试工经典考题：屋顶机组有控制电却死机不启，4 笔二分法破案后再抓幕后真凶！',
    subtitle: '黑表笔夹 Common 严格二分法 4 笔锁死手动高压开关，坚决不盲按复位——揪出跌至 35% 容量的冷凝风机电容',
    family: 'elec-bms',
    familyLabel: '强电 / VFD / BMS 控制',
    region: 'NZ',
    tier: 'Tier 1 原厂/大型承包商',
    difficulty: '中级实战 (85分必会)',
    provenance: '合成教学工单，非真实维修或验收记录。背景：新西兰 AS/NZS 3000 合规排故与商业暖通强电/BMS 故障场景。',
    equipment: '商用屋顶风冷涡旋冷水机/屋顶机（40kW 级 / R410A），24V AC 8 级串联安全保护控制链（Y1 制冷需求 → 水流/压差开关 → 防冻开关 → 相序保护 → 压缩机热保护 → 低压开关 LP → 手动复位高压开关 HP → 主接触器 KM 线圈），双单相 PSC 冷凝风机（每台配 10 µF / 450V 运行电容）',
    siteContext: '奥克兰 Albany 商用办公楼屋顶平台——这也是新西兰 Tier 1 商业暖通维保大厂针对 342111 技师试工（Trial Shift）的头号实战考核题。资深服务主管（Service Supervisor）正抱臂站在你身后，冷眼观察你的每一笔表笔落点与复位前的决定！',
    skillTags: ['LOTO与三步验电', '控制回路与互锁排故', '二分法速切与真凶追查', '真凶与替罪羊', 'AS/NZS 3000合规验收'],
    linkedKps: [
      'mind.half-split-search',
      'mind.murderer-vs-victim',
      'draw.control-circuit',
      'ctrl.pressure-switch',
      'ctrl.contactor',
      'comp.capacitors',
      'safe.loto',
    ],

    stage1ClientCall: {
      callerRole: '物业设施经理 & 现场站桩考核的 NZ Service Supervisor',
      rawComplaint:
        '“屋顶这台制冷机组早上彻底罢工了！楼下办公室热到 28℃，控制箱里有电、温控器也在拼命要冷，但压缩机纹丝不动。上个月别的公司小伙子来修类似毛病，在电控箱里挨个端子点了一小时，最后按了个红色按钮机子就转了——你看看是不是接触器坏了，还是直接帮我按一下复位就行？”',
      hiddenNoiseWarning:
        '这是新西兰试工现场经典的“双层考官陷阱”！第一层考你懂不懂系统排故：8 级串联开关如果你从第 1 个盲目点到第 8 个或乱猜换件，效率直接不及格；第二层更是定生死的“真凶 vs 替罪羊（Murderer vs Victim）”大考——手动复位高压开关（HP）跳开只是拉警报保命的哨兵，按下去就收工必遭客户返工投诉（Callback），试工直接淘汰！',
    },

    stage2SiteSurvey: {
      safetyFirst:
        '屋顶开箱带电查 24V AC 控制回路前，先分清箱内 400V 强电区与 24V 弱电区，佩戴安全鞋与护目镜，使用带绝缘鳄鱼夹的 CAT III 600V 万用表（单手测试防碰线短路）；一旦转入拆测冷凝风机运行电容或任何强电作业，必须先断开屋顶主隔离开关（Isolator）挂个人 LOTO 锁，并对电容放电确认 0V。',
      fiveSenses30s:
        '眼看：掀开电控箱门先看贴在门板内侧的梯形图（Ladder Diagram），清晰锁定 8 级串联安全链（TP-1 至 TP-8 接入 KM 线圈 A1，A2 接 24V 公共端 Common）；控制变压器运行灯亮，但主接触器 KM 处于释放状态；顺眼扫向屋顶两台冷凝风机顶部，发现 1 号风机叶片微滞、接线盒旁的运行电容顶盖有极其细微的鼓包。鼻闻：控制箱无烧焦味，1 号风机电机壳略有前晚反复热保护堵转余温。耳听：压机与风机全无声响，仅变压器轻微 50Hz 蜂鸣。',
      telemetry: [
        {
          label: '控制变压器次级电源 (24V R - Common)',
          value: '24.6 V AC',
          normalRef: '24V AC ±10% (21.6~26.4V)',
          status: 'normal',
        },
        {
          label: '压缩机主接触器 KM 线圈电压 (A1 - A2)',
          value: '0.0 V AC (未得电吸合)',
          normalRef: '制冷需求时 24V AC 得电吸合',
          status: 'alarm',
        },
        {
          label: '二分法第 1 笔直测中点 TP-4 (对 Common)',
          value: '24.5 V AC (前 4 级开关全通！)',
          normalRef: '闭合串联链各点均应为 24V AC',
          status: 'normal',
        },
        {
          label: '二分法第 3~4 笔锁死断口 (TP-7 HP 入 / TP-8 HP 出)',
          value: '入口 24.5V AC / 出口 0.0V AC (手动 HP 脱扣断开！)',
          normalRef: 'HP 正常闭合时进出端均为 24V AC',
          status: 'alarm',
        },
        {
          label: 'LOTO 拆测 1# 冷凝风机运行电容 (标称 10 µF)',
          value: '3.5 µF (容量暴跌至 35%！风叶堵转起不来)',
          normalRef: '10 µF ±5% (9.5~10.5 µF)',
          status: 'alarm',
        },
      ],
    },

    stage3Hypothesis: {
      promptQuestion:
        'NZ 主管就站在你背后计时：24V 控制电正常，8 个串联安全开关挡在压缩机接触器 KM 线圈前，KM 毫无动作。你夹好黑表笔后第一笔点哪？抓到断开的 HP 开关后又该怎么办？',
      options: [
        {
          id: 'case25-opt-a',
          text: '顺着端子排从 TP-1 到 TP-8 逐个挨着点过去；找到手动 HP 开关断开后直接按下红钮复位，看压机转起来就立刻填单收工。',
          isBestFirstMove: false,
          bossFeedback:
            '试工直接亮红灯的经典菜鸟操作！第一，逐个硬点效率减半，暴露出毫无结构化排故逻辑；第二，不查明高压根因就直接按 HP 复位键走人，是 NZ 商业暖通头号大忌——不到 2 小时机器必再跳高压召回（Callback），甚至把客户压缩机顶坏，主管当场淘汰！',
        },
        {
          id: 'case25-opt-b',
          text: '凭直觉猜压缩机接触器 KM 线圈烧了，或者先拿一根跨接线把 HP 高压开关短接起来，让压缩机跑一会儿给办公室应急降温。',
          isBestFirstMove: false,
          bossFeedback:
            '绝对零容忍的红线大忌！没测电压就盲猜接触器坏是瞎蒙；用跨接线（Jumper）短接高压安全开关（HP Cutout）是致命安全违章，在冷凝风机失效工况下直接短接 HP 极易瞬间冲爆冷媒管路或压机伤人，NZ 主管会立刻叫停你的试工！',
        },
        {
          id: 'case25-opt-c',
          text: '严格执行“黑表笔夹死 Common 公共端 + 二分法（Half-Split）”：第一笔直切中点 TP-4，4 笔零废话抓出断口（HP 断开）；锁死 HP 后坚决按住手不急着复位，立即启动二阶“真凶追查（Murderer vs Victim）”，LOTO 彻查冷凝散热链（盘管、风机电机与运行电容）！',
          isBestFirstMove: true,
          bossFeedback:
            '满分 342111 试工封神范本！主管看你黑表笔往 Common 一夹、首笔直戳 TP-4 就已经默默点头；等你抓出 HP 却稳如泰山拒绝盲目按红钮、转身 LOTO 揪出 3.5µF 老化电容，直接稳拿顶级 Tier 1 高薪 Offer！',
        },
      ],
      bossMasterLogic:
        '串联控制回路排故的核心武器是二分法（Half-Split Search）：先把黑表笔稳稳夹在 24V 公共端 Common 上（解放左手单手测电压更安全），第一笔直接切 8 级串联链的正中间 TP-4——有 24V 说明 1~4 号全通，直接砍掉一半版图只查 5~8；第二笔切 5~8 的中点 TP-6，再切 TP-7/TP-8，只需 4 笔即可精准锁死唯一断口！而真正的分水岭在锁死手动高压开关（HP）之后：HP 开关只是尽职尽责拉响警报保护压缩机的忠实哨兵（Victim），绝不是罪魁祸首！真正把系统高压顶爆的幕后“谋杀犯（Murderer）”藏在冷凝侧——1# 冷凝风机 10 µF 运行电容跌到仅剩 3.5 µF（35%），导致该风机通电嗡嗡堵转、散热能力直接腰斩，前晚高负荷时排气高压直冲 4150 kPa 触发 HP 锁机保护！',
    },

    stage4Verification: [
      {
        stepNo: 1,
        instrument: '数字万用表（AC V 档 + 绝缘鳄鱼夹）',
        action: '黑表笔稳妥夹在 24V 公共端（Common/0V），核对控制总源 24.6V AC 且 KM A1 端为 0.0V 后，执行二分法第 1 笔：直测 8 级串联链正中点 TP-4（相序保护输出端）。',
        observedReading: '万用表稳定显示 24.5 V AC。',
        deduction: '一笔砍掉半壁江山！温控需求 Y1、水流/压差开关、防冻开关、相序保护（TP-1~TP-4）全部完好闭合，断口 100% 缩圈至后半段（TP-5~TP-8）。',
      },
      {
        stepNo: 2,
        instrument: '数字万用表（二分法收网 第 2~4 笔）',
        action: '第 2 笔测后半段中点 TP-6（低压开关 LP 出口）；第 3 笔测 TP-7（手动复位高压开关 HP 入口）；第 4 笔测 TP-8（HP 出口 / KM 线圈 A1 端）。',
        observedReading: 'TP-6 = 24.5 V AC；TP-7 = 24.5 V AC；TP-8 = 0.0 V AC！断电顺测 KM 线圈阻值 18.5 Ω 正常。',
        deduction: '4 笔精准锁死断口：手动复位高压开关（HP Cutout，4150 kPa 脱扣点）已机械跳开切断控制链。严禁盲目按复位，即刻切入二阶“真凶追查”！',
      },
      {
        stepNo: 3,
        instrument: 'LOTO 隔离 + 万用表电容档（µF）+ 冷凝侧巡检',
        action: '断开屋顶主隔离开关挂个人安全锁并验电，目检冷凝翅片（无明显堵塞）、手拨两台冷凝风机叶轮（轴承顺滑无卡死），拆下两台风机运行电容彻底放电后逐一实测电容量。',
        observedReading: '2# 冷凝风机电容实测 9.8 µF（标称 10 µF，健康）；而 1# 冷凝风机运行电容仅剩 3.5 µF（衰减至标称值的 35%，且顶盖微鼓）！',
        deduction: '幕后真凶落网！1# 风机因移相运行电容崩溃丧失起动力矩而堵转不转、内保护跳开，导致整台屋顶机少了一半冷凝风量，高负荷下排气压力失控冲顶触发 HP 锁机！',
      },
      {
        stepNo: 4,
        instrument: 'R410A 数字冷媒歧管表组 + 钳形表（带表监护复位验收）',
        action: '换装全新 10 µF / 450V P2 防爆运行电容，先挂接高压表做好随时急停监护，再按下手动 HP 红色复位钮并解除 LOTO 送电试机 30 分钟。',
        observedReading: '两台冷凝风机强劲同步起转（1# 电流 1.64A、2# 电流 1.62A，均符 1.7A 额定）；环境 24℃ 下 R410A 排气高压稳态定格 2240 kPa（饱和冷凝温度 38.5℃，冷凝温差 TD ≈ 14.5K），远低于 4150 kPa 保护线。',
        deduction: '真凶拔除、散热满血恢复，高压开关复位后稳态运行无可挑剔，试工满分通关！',
      },
    ],

    stage5RepairAndSignOff: {
      rootCauseFinal:
        '直接停机原因为手动复位高压开关（HP Cutout）脱扣切断 24V 控制回路；深层真凶为 1# 冷凝风机 10 µF 运行电容严重衰减至 3.5 µF（仅剩 35% 容量），导致 1# 风机堵转停运、冷凝散热能力腰斩，最终引发高负荷排气超压并触发高压锁死保护。',
      partsAndTools: [
        '全新 10 µF / 450V AC（P2 防爆等级，-40~+85℃）金属化聚丙烯运行电容',
        '带绝缘鳄鱼夹的 CAT III 600V 真有效值数字万用表（具备 µF 电容测试档）',
        '数字冷媒歧管压力表组（R410A 适配）+ 钳形表',
        '电容安全放电棒、6.3mm 带绝缘护套防松母插端子',
        '个人 LOTO 挂锁（Personal Lock + Danger Tag）与验电套具',
      ],
      repairSteps: [
        '用黑表笔夹 Common + 严格二分法 4 笔锁死手动 HP 开关断开后，坚决忍住不按复位键，先向客户/主管说明必须排查高压诱因。',
        '断开屋顶主隔离开关（Isolator）挂个人安全锁并完成 Prove-Test-Prove 验电，对冷凝风机电容安全放电后拆测容量，精准抓出 3.5 µF 失效电容。',
        '更换全新 10 µF / 450V P2 防爆级运行电容（上机前先实测确认 10.1 µF 在 ±5% 标称误差内），压紧防松母插端子并顺手核检 2# 电容（9.8 µF 良好）与冷凝翅片清洁度。',
        '挂接 R410A 高压冷媒表（严守“无压力表监护绝不盲目复位高压”铁律），随后按下手动复位 HP 按钮、解除 LOTO 并送电启机。',
        '全程监控两台冷凝风机转向、风量与运行电流，盯住高压表确认排气压力在满载 30 分钟内稳定在健康冷凝温差区间，并验证 2 次正常启停循环后交付。',
      ],
      acceptanceData: [
        '新装 1# 冷凝风机运行电容实测 10.1 µF（在 10 µF ±5% 规范内），2# 电容复测 9.8 µF 正常',
        '1# 与 2# 冷凝风机瞬间全速起转、风向向上无倒吹，稳态电流分别为 1.64A / 1.62A（铭牌 FLC 1.7A）',
        '环境 24℃ 下 R410A 满载排气高压稳定在 2240 kPa（饱和冷凝温度 ~38.5℃，TD ≈ 14.5K），距 4150 kPa 跳闸线余量充沛',
        '连续满载试运 30 分钟及 2 次温控正常启停切换零报警，办公区送风温差恢复正常',
      ],
      nzJobSheetEn: `SIMPRO FIELD SERVICE REPORT — AUCKLAND COMMERCIAL HVAC (342111 STANDARD)
Site: Albany Commercial Office Rooftop | Asset: Rooftop Air-Cooled Chiller / Package Unit (40kW, R410A)
Reported Fault: Unit completely dead on call for cooling; 24V control power present, compressor contactor KM not pulling in.
Diagnostic Process (Half-Split & Root-Cause Hunt):
- Confirmed 24.6V AC secondary power at control transformer (R-C) and 0.0V at KM coil (A1-A2).
- Clipped black lead to 24V Common & executed strict Half-Split search across 8-switch series safety chain: Probe 1 at midpoint TP-4 = 24.5V (first half OK) → narrowed in 4 probes total to open manual-reset High Pressure (HP) cutout (TP-7 = 24.5V / TP-8 = 0.0V).
- Refused blind HP reset; isolated unit under LOTO + Prove-Test-Prove to hunt root cause of high head pressure.
- Inspected condenser coil (clean) & bearings (free); discharged & tested both PSC condenser fan capacitors: Fan #2 = 9.8 µF (OK), Fan #1 = 3.5 µF vs 10 µF rated (dropped to 35%, causing stalled fan & 50% loss of heat rejection).
Rectification & Commissioning:
- Replaced failed Fan #1 run capacitor with new 10 µF 450V P2-rated capacitor (verified 10.1 µF prior to fitment) & tightened spade terminations.
- Connected R410A manifold gauge prior to resetting manual HP switch; restored power & commissioned for 30 mins.
- Both condenser fans started crisply (1.64A / 1.62A vs 1.7A FLC); head pressure stabilized at 2240 kPa (38.5°C SCT @ 24°C amb, 14.5K TD). Verified 2x clean thermostat cycles. Returned to service.`,
    },

    stage6PostMortem: {
      whatYouLearn: [
        '面对复杂串联控制回路，永远遵循“黑表笔夹 Common + 严格二分法（Half-Split）”，8 级保护链最多 4 笔精准抓断口，单手操作既安全又专业。',
        '牢记“真凶 vs 替罪羊（Murderer vs Victim）”铁律：手动复位高压、热过载、油压保护开关跳闸都是忠实的保命哨兵，不查清真凶绝不准直接按复位键交差！',
        '处理高压保护跳机后，务必在挂接压力表实时监护的前提下再复位重启，防止潜伏故障未除引发二次冲压爆管。',
      ],
      rookieTrapToAvoid:
        '新西兰试工最惨烈的两大一票否决项：一是在带电控制箱里双手拿表笔乱戳不夹 Common（极易打滑短烧变压器），或者盲目拿短接线短接安全开关；二是抓到手动 HP 开关就沾沾自喜按下红钮走人——把一个必发返工的定时炸弹留给客户，主管会直接把你的简历丢进碎纸机！',
      gameRuleTakeaway:
        '二分法 4 笔抓断口只是“入场券”，忍住不按复位键、顺藤摸瓜揪出 35% 老化电容才是真大师！永远别把拉警报的哨兵当成纵火犯。',
    },
  },
];
