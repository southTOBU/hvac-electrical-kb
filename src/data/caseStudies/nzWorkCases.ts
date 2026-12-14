import type { FieldCaseStudy } from './types';

/**
 * NZ day-to-day work cases: planned maintenance, install + commissioning, compliance.
 * Breakdown call-outs are only part of a first-year NZ commercial tech's week; these three
 * cover the PPM round, a new install that refuses to hold vacuum, and a cooling tower that
 * returns a positive Legionella result. PT pairs checked against CoolProp / thermoEngine.
 */
export const NZ_WORK_CASES: FieldCaseStudy[] = [
  {
    id: 'case-26',
    caseNo: 'CASE-26',
    title: '基督城写字楼季度 PPM 巡检日：6 台屋顶机全“正常运行”，读数却把 RTU-03 的隐患揪了出来',
    subtitle: 'PPM 不是打勾表：用上季度基线对比读数，在故障发生前抓出接触器烧蚀与冷凝器脏堵，并走对 Do-and-Charge 与报价流程',
    family: 'nz-ops',
    familyLabel: 'NZ 日常 PPM · 安装 · 合规',
    jobType: 'ppm',
    region: 'NZ',
    tier: 'Tier 2 优质区域工程商',
    difficulty: '中级实战 (85分必会)',
    provenance:
      '合成教学工单，非真实维修或验收记录。背景：新西兰商业维保合同 PPM 巡检流程、Temperzone 屋顶机保养要点与 Simpro 工单实务提炼；人物与工单号为示意。',
    equipment:
      'Temperzone OPA 系列商用屋顶一体机 ×6（R410A / 400V 3Ph / 皮带传动送风机 / 涡旋压缩机，铭牌 RLA 16.2 A），本次重点 RTU-03',
    siteContext:
      '基督城（Christchurch）四层写字楼屋面设备平台，维保合同为季度 PPM（每台约 45 分钟工时），合同约定 Do-and-Charge 授权上限 NZ$400，超出须向物业 FM 报价并取得 PO 号后施工。当天 22°C 多云。',
    skillTags: ['PPM 巡检与基线对比', '接触器压降', '过热度/过冷度定诊', 'Do-and-Charge 与报价流程', 'LOTO 验电'],
    linkedKps: ['chiller.seasonal-pm', 'ctrl.contactor', 'ref.sh-sc-matrix', 'meter.clamp', 'safe.loto', 'mind.five-senses-30s'],

    stage1ClientCall: {
      callerRole: '写字楼物业 FM（Facilities Manager），邮件 + 电话',
      rawComplaint:
        '“这季度 PPM 照常做就行，所有屋顶机都正常运行，没人投诉。三楼会议室偶尔有人说下午有点闷，可能是人多。你们巡完把报告发我，别给我搞额外费用，预算这季度很紧。”',
      hiddenNoiseWarning:
        '“没人投诉 = 设备健康”是 PPM 最大的噪音。季度巡检的价值不在于擦滤网打勾，而在于把今天的读数和上季度基线逐项对比：电流、冷凝温度和压缩机温度在悄悄上升，往往就是三个月后夏季高峰停机的前兆。FM 说“别搞额外费用”，不等于你可以把发现的问题瞒下来——不报告的后果是你和公司背锅。',
    },

    stage2SiteSurvey: {
      safetyFirst:
        '上屋面前在手机 Simpro 里完成当日 JSA（高空、旋转机械、带电测量），确认屋面护栏与防坠锚点；每台机开柜换滤网、调皮带之前，拉下机旁 400V 隔离开关并上个人锁 LOTO，用 Prove-Test-Prove（先在已知电源验表 → 测三相与对地 → 再回已知电源验表）确认无电；带电测量只在关好检修门、穿 CAT III 表笔防护的前提下进行。',
      fiveSenses30s:
        '【视】RTU-03 冷凝器翅片外表看着还行，但侧光一照，翅片深处糊着一层灰色的油性粉尘（隔壁餐厅排油烟口就在 6 米外）；【听】压缩机运行声正常，但主接触器吸合时偶有轻微“嗞”声；【测】同负荷排气管温度记录高于 RTU-02；有电气异味报告，先隔离风险并上报。其余 5 台机感官无异常。',
      telemetry: [
        {
          label: 'RTU-03 吸气压力 / 饱和蒸发温度 SST',
          value: '832 kPa(g)（SST 5.0°C）',
          normalRef: '上季度基线 830–860 kPa(g)（SST 5–6°C）',
          status: 'normal',
        },
        {
          label: 'RTU-03 液管压力 / 饱和冷凝温度 SCT',
          value: '2,970 kPa(g)（SCT 50.0°C，环温 22°C）',
          normalRef: '上季度基线 2,210 kPa(g)（SCT 38.0°C，同环温）',
          status: 'alarm',
        },
        {
          label: '冷凝温差 SCT − 环境温度',
          value: '28 K',
          normalRef: '基线 16 K（洁净翅片一般 12–18 K）',
          status: 'alarm',
        },
        {
          label: '过热度 SH / 过冷度 SC',
          value: 'SH 6.5 K / SC 6.0 K',
          normalRef: 'SH 5–8 K / SC 4–7 K（冷媒量正常）',
          status: 'normal',
        },
        {
          label: '压缩机运行电流（钳表，三相）',
          value: '18.9 / 19.0 / 18.8 A',
          normalRef: '基线 15.1 A；铭牌 RLA 16.2 A',
          status: 'warn',
        },
        {
          label: '主接触器触点压降（带载，逐相）',
          value: 'L1 0.2 V / L2 3.9 V / L3 0.3 V',
          normalRef: '各相 < 0.5 V（三相应基本一致）',
          status: 'alarm',
        },
      ],
    },

    stage3Hypothesis: {
      promptQuestion:
        'RTU-03 还在制冷、没有任何故障码，但 SCT 比基线高 12 K、电流超铭牌 RLA 约 17%，L2 触点压降 3.9 V。FM 已经明确说“预算紧、别加费用”。你接下来第一步怎么做？',
      options: [
        {
          id: 'A',
          text: '设备在正常运行、没有报警，按合同把 6 台的 PPM 检查表全部打勾，在报告里写“All units operating normally”，按时收工去下一个工地。',
          isBestFirstMove: false,
          bossFeedback:
            '这是 PPM 里最常见、也最致命的偷懒。读数已经告诉你 RTU-03 在高冷凝温度、超额定电流下硬撑，L2 触点正在烧蚀。等到 1 月高温，触点粘连或断相会烧压缩机，到时候翻 Simpro 记录发现你上季度写了“Normal”，责任就在你。',
        },
        {
          id: 'B',
          text: '既然发现了问题，就别给 FM 添麻烦：直接 LOTO，从车上拿个接触器换上，再顺手把冷凝器翅片药洗一遍，多花两个半小时，全部记在这次 PPM 工时里。',
          isBestFirstMove: false,
          bossFeedback:
            '出发点是好的，流程是错的。药洗冷凝器加上额外工时，远超合同 NZ$400 的 Do-and-Charge 授权上限。没拿到 PO 就施工，FM 有权拒付，公司财务会找你。而且你还没有确认 3.9 V 压降的根因是触点本身，还是端子松脱或线鼻烧蚀，就先换件了。',
        },
        {
          id: 'C',
          text: '先完成全部 6 台的 PPM 读数并拍照留证；对 RTU-03 LOTO 后打开接触器查触点和端子，确认根因；接触器更换在 Do-and-Charge 授权内，打电话给 FM 口头确认并记录；冷凝器清洗用“前后读数对比”单独出报价，等 PO 再做。',
          isBestFirstMove: true,
          bossFeedback:
            '这就是新西兰雇主最想看到的 PPM 技师：读数说话、证据留存、在授权范围内当场解决小问题，大活走报价流程。FM 预算再紧，也不会拒绝一份写着“SCT 比基线高 12 K、电流超 RLA 17%、夏季停机风险高”的报价——你帮他省掉的是一次周五下午的紧急抢修。',
        },
      ],
      bossMasterLogic:
        'PPM 的核心算法只有一句：今天的读数减去上季度的读数。吸气压力和 SH/SC 都正常，说明冷媒量和膨胀阀没问题；只有冷凝侧（SCT − 环温从 16 K 升到 28 K）和电流在涨，这是三界切割里的“风侧”问题——翅片被油烟粉尘糊住了。电流升高又让本就有点烧蚀的 L2 触点发热，触点压降越来越大，形成正反馈。小件（接触器）在授权范围内当场处理，大活（翅片药洗）出报价，是在客户关系和工程风险之间最稳的平衡。',
    },

    stage4Verification: [
      {
        stepNo: 1,
        instrument: 'Fieldpiece 数字双表 + 管夹温度探头，对照 Simpro Asset History 上季度记录',
        action: '在 RTU-03 稳定运行 10 分钟后同时记录吸气、液管压力与管温，计算 SH/SC，并调出上季度同环温下的读数逐项对比。',
        observedReading: '吸气 832 kPa(g)（SST 5.0°C），SH 6.5 K；液管 2,970 kPa(g)（SCT 50.0°C），SC 6.0 K；上季度同环温 SCT 38.0°C。',
        deduction: '蒸发侧与冷媒量正常，偏差只出现在冷凝侧，问题锁定在冷凝器换热（风侧），而不是冷媒。',
      },
      {
        stepNo: 2,
        instrument: '强光手电 + 翅片梳 + 叶片式风速仪',
        action: '停机 LOTO 后从冷凝器出风面逆光照射翅片深处，抽查两块翅片区域；复机后在冷凝风机出风口测风速，与 RTU-02 对比。',
        observedReading: '翅片深处约 60% 面积覆盖油性粉尘层；冷凝风机出风口平均风速 2.1 m/s，同型号 RTU-02 为 3.4 m/s。',
        deduction: '冷凝器风量下降约 38%，与 SCT 抬升 12 K 吻合，油性污垢需要专用除油翅片清洗剂，不是吹气就能解决。',
      },
      {
        stepNo: 3,
        instrument: 'CAT III 真有效值万用表（带载逐相测触点两端压降）+ LOTO 后目视检查',
        action: '带载状态下逐相测主接触器进线端与出线端之间的电压；随后 LOTO、验电，拆下灭弧罩检查 L2 动/静触点与端子线鼻。',
        observedReading: 'L2 触点压降 3.9 V（L1 0.2 V / L3 0.3 V）；拆开可见 L2 触点有凹坑和黑色碳化，端子螺丝扭矩正常、线鼻无变色。',
        deduction: '根因是触点烧蚀，不是接线松脱。按 19 A 计算，L2 触点上约有 74 W 的发热，必须立即更换，否则会粘连或断相。',
      },
    ],

    stage5RepairAndSignOff: {
      rootCauseFinal:
        'RTU-03 冷凝器翅片被邻近餐厅排油烟形成的油性粉尘堵塞（冷凝风量下降约 38%，SCT − 环温从 16 K 升至 28 K），导致压缩机电流长期超 RLA 约 17%，加速主接触器 L2 触点烧蚀（带载压降 3.9 V）。属于早期隐患，尚未造成停机。',
      partsAndTools: [
        '同规格 3 极交流接触器（线圈电压与原件一致，AC-3 额定电流 ≥ 原件），车载常备件',
        'CAT III 真有效值万用表、钳形电流表、个人 LOTO 锁与挂牌',
        'Fieldpiece 数字双表与管夹温度探头',
        '强光手电、翅片梳、叶片式风速仪、手机拍照（前后对比照片）',
        '（报价项）除油型冷凝器翅片清洗剂、低压冲洗设备、废水收集措施',
      ],
      repairSteps: [
        '完成其余 5 台 RTU 的季度 PPM（滤网、皮带张紧与对中、冷凝水盘与排水、电气端子检查、读数记录），全部读数录入 Simpro。',
        'RTU-03 拉下隔离开关上个人锁，Prove-Test-Prove 验电确认无电；拍下接触器原接线照片，按照片逐根拆线。',
        '更换主接触器，按端子标注扭矩紧固；复查线圈回路接线后移除 LOTO，复机带载复测三相触点压降。',
        '电话联系 FM：说明接触器更换在 NZ$400 授权范围内（口头同意已记录在 Simpro 工单备注），冷凝器清洗需单独报价。',
        '用 Simpro 生成冷凝器除油清洗报价，附前后对比照片、SCT/电流趋势与“夏季高峰停机风险”说明，提交 FM 等待 PO。',
      ],
      acceptanceData: [
        '新接触器带载触点压降：L1 0.2 V / L2 0.2 V / L3 0.3 V（三相平衡）',
        '压缩机电流仍为 18.8 A（冷凝器未清洗前不会下降，已在报告中说明）',
        '其余 5 台 RTU 读数与上季度基线偏差均在 ±2 K / ±1 A 以内',
        'PPM 报告与冷凝器清洗报价于当日 17:00 前发送 FM',
      ],
      nzJobSheetEn: `JOB REF: PPM-2026-Q4-0317 | SITE: Office Building, Christchurch — Roof Plant
ASSETS: RTU-01 to RTU-06 — Temperzone OPA packaged units (R410A, 400V 3Ph)
JOB TYPE: Quarterly Planned Preventive Maintenance (contract)

PPM COMPLETED (ALL 6 UNITS):
- Filters replaced, belts tensioned/aligned, condensate trays and drains flushed, electrical terminals inspected.
- Operating readings logged in Simpro and compared against last quarter baseline.

FINDINGS — RTU-03:
- Liquid pressure 2,970 kPa(g) (SCT 50.0°C) at 22°C ambient vs baseline SCT 38.0°C. SCT minus ambient 28 K (baseline 16 K).
- Suction 832 kPa(g) (SST 5.0°C), SH 6.5 K, SC 6.0 K — refrigerant charge normal.
- Compressor current 18.9 A vs RLA 16.2 A (baseline 15.1 A).
- Condenser coil heavily fouled with oily dust (adjacent kitchen exhaust). Condenser fan air velocity 2.1 m/s vs 3.4 m/s on RTU-02.
- Main contactor L2 volt drop 3.9 V under load; pitted contacts confirmed after isolation.

WORK CARRIED OUT (WITHIN DO-AND-CHARGE LIMIT, FM APPROVED BY PHONE 14:20):
- Isolated and locked out RTU-03, proved dead, replaced main compressor contactor. Post-repair volt drop 0.2/0.2/0.3 V.

RECOMMENDATION / QUOTE ATTACHED:
- Degrease and wash RTU-03 condenser coil. Unit is at elevated risk of high-pressure trips and compressor damage during summer peak. Quote Q-2026-1189 attached for approval (PO required).`,
    },

    stage6PostMortem: {
      whatYouLearn: [
        'PPM 的灵魂是“基线对比”：同一台机、同一环温下，SCT、电流、压缩机温度比上季度高出多少，比任何单次读数都更能说明问题。',
        '先用 SH/SC 排除冷媒问题，再把偏差锁定到冷凝侧，这和故障抢修是同一套三界切割思维，只是在设备还没坏之前用。',
        '新西兰维保合同里的 Do-and-Charge 授权上限、FM 口头确认的记录、报价附前后数据，是保护你和公司的三件事。技术再好，流程错了也会被拒付。',
      ],
      rookieTrapToAvoid:
        '把 PPM 当成“擦滤网 + 打勾”的体力活，只看有没有报警。没有报警的机器照样可能在超电流运行；你签了“Normal”，三个月后它坏了，第一个被追责的就是签字的人。',
      gameRuleTakeaway: '“不报警不等于健康，今天读数减基线；小件授权当场换，大活报价等 PO。”',
    },
  },

  {
    id: 'case-27',
    caseNo: 'CASE-27',
    title: '惠灵顿写字楼装修新装 R32 风管机：真空抽到 380 microns，一关阀 15 分钟就回升到 3,300',
    subtitle: '安装调试的真功夫：用真空衰减曲线区分“含水”与“泄漏”，充氮保压找漏点，再按扭矩表重做扩口并完成调试验收',
    family: 'nz-ops',
    familyLabel: 'NZ 日常 PPM · 安装 · 合规',
    jobType: 'install',
    region: 'NZ',
    tier: 'Tier 2 优质区域工程商',
    difficulty: '中级实战 (85分必会)',
    provenance:
      '合成教学工单，非真实维修或验收记录。背景：新西兰商业装修项目分体/风管机安装调试流程、厂家安装手册通用要求与 Approved Filler 实务提炼；数值为示例，以实际机型手册为准。',
    equipment:
      'R32 吊顶风管式分体热泵（14 kW 级，铭牌 PS 高压侧 4.15 MPa，液管 3/8" + 气管 5/8" 扩口连接，配管 38 m，原厂预充覆盖 30 m）',
    siteContext:
      '惠灵顿（Wellington）CBD 写字楼第 6 层开放式办公区装修（Fit-out），总包要求周五交付。管路已由同事前一天敷设完毕，今天由你负责保压、抽真空、追加冷媒与调试。屋面外机位于 7 层设备平台。',
    skillTags: ['扩口工艺与扭矩', '充氮保压检漏', '充氮焊与 500μm 深抽加氟', 'A2L 冷媒与 Approved Filler', '调试验收'],
    linkedKps: ['craft.copper-flare-swage', 'craft.pressure-test', 'craft.deep-vacuum', 'craft.recovery-charging', 'prot.isolator', 'ref.sh-sc-matrix'],

    stage1ClientCall: {
      callerRole: '总包现场工头（Site Foreman）与公司项目经理',
      rawComplaint:
        '“管子昨天都接好了，你今天抽完真空直接开阀试机就行。真空泵跑一上午了还没到位？那是管里有水汽，接着抽，抽一晚上肯定下去。周五必须交付，天花板周四就要封板了，别耽误进度。”',
      hiddenNoiseWarning:
        '“一直抽就会下去”是安装现场最常见的误判。真空泵开着时表上的读数只反映泵的抽速，不能说明系统密不密封；判断含水还是泄漏，必须关阀做衰减测试，看曲线形状。天花板封板的进度压力，正是逼你跳过检漏的那只手——封板后再发现扩口漏，代价是拆天花板。',
    },

    stage2SiteSurvey: {
      safetyFirst:
        '开工前在 Simpro 完成 JSA：A2L（R32 微燃）冷媒作业区 3 m 内禁明火与非防爆电器、保持通风、准备 A2L 适用的回收机与冷媒检漏仪；确认你本人持有覆盖 A2L 类别的 Approved Filler 证书（仅 A1 证书不得为 R32 回收罐充装）；充氮保压前确认减压阀与软管额定压力，严禁直接用氮气瓶高压冲管；外机电源隔离开关由注册电工安装并出具 CoC，你在测试前 LOTO 隔离。',
      fiveSenses30s:
        '【视】室内机两个扩口接头的保温套已经提前套上并扎紧，看不到扩口外观；气管扩口处的螺母边缘有轻微新鲜划痕（有人用活动扳手而不是扭力扳手）；【听】真空泵已经连续运行 3 小时，声音一直是“满负荷抽气”的沉闷音，没有进入深真空时的轻快声；【观察】油窗内油液发白，需排查乳化。',
      telemetry: [
        {
          label: '真空泵运行中电子真空计读数',
          value: '380 microns（运行 3 小时）',
          normalRef: '正常系统 30–60 分钟可降到 < 500 microns',
          status: 'warn',
        },
        {
          label: '关阀隔离衰减 15 分钟（每 2 分钟记录）',
          value: '360 → 1,040 → 1,810 → 3,300 microns',
          normalRef: '密封干燥系统 15 分钟内保持 < 500–1,000 microns 且趋于平稳',
          status: 'alarm',
        },
        {
          label: '衰减曲线形状',
          value: '线性持续上升，无平台',
          normalRef: '含水：先快升后在约 1,200–1,800 microns 形成平台；泄漏：持续线性上升',
          status: 'alarm',
        },
        {
          label: '真空泵油状态',
          value: '乳白色（已吸入大量湿空气）',
          normalRef: '透明琥珀色',
          status: 'warn',
        },
      ],
    },

    stage3Hypothesis: {
      promptQuestion:
        '泵跑了 3 小时才到 380 microns，关阀后 15 分钟线性回升到 3,300 microns，没有平台。工头催你继续抽、明天直接开阀。你的第一刀切哪里？',
      options: [
        {
          id: 'A',
          text: '听工头的，换一桶新泵油接着抽一整晚，明早读数到 500 以下就开阀放预充冷媒，按长度追加 R32 试机。',
          isBestFirstMove: false,
          bossFeedback:
            '曲线已经告诉你答案：线性上升、没有平台，是泄漏，不是含水。抽一晚上只会持续把湿空气吸进系统和泵油里；开阀后 R32 会从漏点慢慢跑光，几周后客户投诉“不冷”，到时候天花板已经封了。',
        },
        {
          id: 'B',
          text: '用干燥氮气破真空，按铭牌设计压力分级充氮保压，再对每个扩口、钎焊点和检修阀用肥皂液逐点检漏；找到漏点修好后，重新抽真空并做衰减测试。',
          isBestFirstMove: true,
          bossFeedback:
            '标准做法。真空衰减负责判断“漏没漏”，氮气保压加发泡检漏负责回答“漏在哪”。先分级保压（低压段先找大漏，再升到试验压力），既安全又能在天花板封板前把问题彻底解决。',
        },
        {
          id: 'C',
          text: '估计是扩口没拧紧，拿两把活动扳手把四个扩口螺母再各拧紧半圈，然后继续抽真空。',
          isBestFirstMove: false,
          bossFeedback:
            '凭手感加力是扩口泄漏最常见的成因之一：过紧会压裂喇叭口或拉伤密封面，过松会漏。没有找到漏点就盲拧，可能把原本好的接头也拧坏。扩口必须按厂家扭矩表用扭力扳手，并且先确认漏点在哪。',
        },
      ],
      bossMasterLogic:
        '真空衰减曲线有三种形状：密封干燥——几乎不回升；含水——先快速上升，到水的饱和蒸汽压附近（约 1,200–1,800 microns）形成平台；泄漏——外界空气不断进入，读数线性上升、没有平台。本案 15 分钟从 360 线性涨到 3,300，是典型泄漏。下一步用氮气把系统升压，让漏点从“吸气”变成“喷气”，肥皂液上冒泡就能定位。泵油乳化说明泵已经吸了 3 小时湿空气，换油后再抽才有意义。',
    },

    stage4Verification: [
      {
        stepNo: 1,
        instrument: '电子真空计（直接装在系统检修口，而非泵端）+ 双阀芯拆除工具',
        action: '确认真空计装在离泵最远的一端，拆除检修阀芯以提高抽速；换新泵油后再抽到 < 500 microns，关闭真空泵隔离阀，每 2 分钟记录一次读数，共 15 分钟。',
        observedReading: '0 min 360 → 4 min 1,040 → 8 min 1,810 → 15 min 3,300 microns，线性上升，无平台。',
        deduction: '排除“真空计位置不对”与“泵油污染”的干扰，曲线形状确认系统存在泄漏，而不是含水。',
      },
      {
        stepNo: 2,
        instrument: '干燥氮气瓶 + 双级减压阀 + 数字压力表（分级保压）',
        action: '用干燥氮气破真空并升到 0.5 MPa 保持 5 分钟（先找大漏），再升到铭牌设计压力 4.15 MPa，记录压力与环境温度，静置并观察。',
        observedReading: '0.5 MPa 阶段 5 分钟无明显下降；升到 4.15 MPa 后 20 分钟下降 0.06 MPa，扣除温度变化后仍有约 0.05 MPa 实际压降。',
        deduction: '存在微漏，量级符合扩口密封面损伤，而不是钎焊点大孔。',
      },
      {
        stepNo: 3,
        instrument: '发泡检漏液 + 手电（逐点：外机检修阀、钎焊点、室内机两个扩口）',
        action: '剥开室内机扩口保温套，对所有接头逐个喷检漏液，每个观察至少 1 分钟。',
        observedReading: '室内机 5/8" 气管扩口螺母根部持续冒细小气泡；拆下后可见喇叭口密封面有一道径向划痕，扩口偏薄，边缘有微裂纹。',
        deduction: '漏点确认：气管扩口加工不良（扩口偏心并划伤）加上用活动扳手过度紧固。必须割掉重做扩口，不能靠再拧紧解决。',
      },
    ],

    stage5RepairAndSignOff: {
      rootCauseFinal:
        '室内机 5/8" 气管扩口加工不良（密封面划伤、扩口偏薄有微裂纹），且安装时用活动扳手凭手感紧固，没有按扭矩表操作，导致微漏。真空泵长时间抽吸湿空气，使泵油乳化。',
      partsAndTools: [
        '偏心式扩口器（适用 R32/R410A 扩口尺寸）、管子割刀、去毛刺刀',
        '扭力扳手组（按厂家扭矩表，例如 1/4" 14–17 N·m、3/8" 33–40 N·m、1/2" 50–60 N·m、5/8" 62–75 N·m）',
        '干燥氮气 + 双级减压阀、发泡检漏液',
        '双级真空泵（换新泵油）、电子真空计、阀芯拆除工具',
        'A2L 适用的电子冷媒秤与 R32 冷媒瓶，A2L 冷媒检漏仪',
        '扩口螺母密封面专用冷冻油（与系统油型一致）',
      ],
      repairSteps: [
        '泄掉氮气，割掉损伤的扩口段，去毛刺后用偏心扩口器重新扩口，检查喇叭口圆整、无划痕、壁厚均匀。',
        '密封面薄涂与系统同型的冷冻油，先用手拧到位，再用扭力扳手（双扳手：一把固定、一把施力）按 5/8" 扭矩紧固。',
        '重新充氮到 4.15 MPa，静置 1 小时后温度修正无压降，所有接头复查无气泡，拍照记录压力与时间。',
        '泄氮后换新泵油，抽真空到 < 500 microns，关阀做 15 分钟衰减测试，读数保持平稳后才进入下一步。',
        '开启外机液阀/气阀释放预充冷媒；超出 30 m 的 8 m 配管，按本机型手册的每米追加量（示例 38 g/m → 304 g）用电子秤液态追加 R32，在铭牌与 Simpro 中记录追加量。',
        '恢复送电，制冷模式运行 20 分钟后记录读数，完成调试检查表，交给工头验收后才允许封天花板。',
      ],
      acceptanceData: [
        '氮气保压 4.15 MPa 静置 1 小时：温度修正后压降 0',
        '真空衰减：0 min 280 → 15 min 395 microns，曲线平稳（密封干燥）',
        '冷媒追加：R32 304 g（电子秤记录），系统总量已在外机铭牌标签上更新',
        '运行读数：吸气 910 kPa(g)（SST 7.0°C）SH 5.5 K；液管 2,693 kPa(g)（SCT 45.0°C）SC 5.0 K',
        '回风 24.0°C → 送风 12.5°C（ΔT 11.5 K）；室外机运行电流 8.9 A（铭牌 10.4 A）',
      ],
      nzJobSheetEn: `JOB REF: INS-2026-1142 | SITE: Level 6 Office Fit-out, Wellington CBD
ASSET: Ducted split heat pump, 14 kW class (R32), 38 m pipe run (3/8" + 5/8" flare)
JOB TYPE: Installation — Pressure Test, Evacuation, Charge, Commissioning

FINDINGS:
- Evacuation stalled at 380 microns after 3 hrs. Isolated decay test rose linearly 360 → 3,300 microns in 15 min with no plateau, indicating a leak rather than moisture. Pump oil emulsified and replaced.
- Nitrogen test to 4.15 MPa showed approx. 0.05 MPa drop (temperature corrected). Bubble test located a leak at the indoor unit 5/8" suction flare: damaged flare face, thin flare wall, over-tightened with a shifter.

WORK CARRIED OUT:
- Cut out and re-made the 5/8" flare with an eccentric flaring tool, torqued to the manufacturer's chart with a torque wrench (backed up).
- Re-pressure tested at 4.15 MPa for 1 hr — no drop after temperature correction. All joints bubble tested.
- Evacuated below 500 microns; 15-minute decay test held 280 → 395 microns.
- Released factory charge and added 304 g R32 for the additional 8 m (per manufacturer's chart). Charge recorded on unit label.

COMMISSIONING (COOLING, 20 MIN STABLE):
- Suction 910 kPa(g) (SST 7.0°C), SH 5.5 K | Liquid 2,693 kPa(g) (SCT 45.0°C), SC 5.0 K
- Return air 24.0°C / Supply air 12.5°C | Outdoor unit current 8.9 A (rated 10.4 A)

NOTES: Refrigerant handled by Approved Filler holder (A2L class). Ceiling may be closed — joints signed off with photos attached.`,
    },

    stage6PostMortem: {
      whatYouLearn: [
        '真空泵开着时的读数只代表泵的抽速；判断系统是否密封，必须关阀做衰减测试，并看曲线形状：平稳 = 合格，先升后平 = 含水，线性上升 = 泄漏。',
        '“衰减判断漏不漏，氮气保压找漏在哪”：先低压找大漏，再升到试验压力找微漏，安全且高效。',
        '扩口的质量决定于三件事：偏心扩口器、密封面无划痕、按扭矩表用双扳手紧固。凭手感加力是最常见的漏点来源。',
      ],
      rookieTrapToAvoid:
        '在工期压力下“抽一晚上就好”，然后开阀放冷媒。线性回升的漏点不会因为抽得久而消失；天花板封板后再发现，代价是拆天花板、回收冷媒、重做扩口，外加公司信誉。',
      gameRuleTakeaway: '“抽着看泵，关阀看曲线；平台是水，直线是漏；氮气找点，扭矩定音。”',
    },
  },

  {
    id: 'case-28',
    caseNo: 'CASE-28',
    title: '奥克兰写字楼冷却塔月检报告：军团菌 230 cfu/mL 阳性，投药泵和排污阀早已“罢工”',
    subtitle: '合规不是填表：读懂 IANZ 实验室报告，按 AS/NZS 3666.3 立即纠正，并用万用表找出排污电磁阀线圈开路这个真凶',
    family: 'nz-ops',
    familyLabel: 'NZ 日常 PPM · 安装 · 合规',
    jobType: 'compliance',
    region: 'NZ',
    tier: 'Tier 1 原厂/大型承包商',
    difficulty: '大型综合 (100%+ 进阶)',
    provenance:
      '合成教学工单，非真实维修或验收记录。背景： MBIE 合规手册 SS 9 冷却塔要求、Health NZ 军团菌防控指南与 AS/NZS 3666 系列实务提炼；化学药剂浓度与时长以本站水处理商方案为准。',
    equipment:
      '2 台开式横流冷却塔（CT-1 / CT-2，服务 2 台水冷冷水机），自动投药（溴系杀菌剂 + 缓蚀阻垢剂计量泵）+ 电导率控制器联动 24 VAC 排污电磁阀',
    siteContext:
      '奥克兰（Auckland）12 层写字楼，冷却塔列入建筑合规计划（Compliance Schedule）SS 9，每月由维保方取样送 IANZ 认可实验室检测，IQP 每年签发 Form 12A 作为 BWoF 依据。2 月盛夏，塔水温约 29°C。',
    skillTags: ['冷却塔与军团菌合规', 'BWoF / IQP 记录', '电磁阀线圈测量', 'PPE 与气溶胶风险', '水侧水质与 Approach'],
    linkedKps: ['bas.pumps-towers', 'chiller.seasonal-pm', 'ctrl.solenoid-valve', 'meter.digital-multimeter', 'chiller.approach-temp', 'safe.loto'],

    stage1ClientCall: {
      callerRole: '物业 FM 转发实验室邮件（周一 08:10）',
      rawComplaint:
        '“实验室报告说 CT-2 Legionella 阳性，230 cfu/mL。我们这栋楼一直都很干净啊，是不是取样瓶被污染了？能不能让实验室重新测一次再说？租户知道了会恐慌，这事先别声张。你们今天找时间过来看一下就行。”',
      hiddenNoiseWarning:
        '“先复测再说”“先别声张”是本案最大的噪音。冷却塔军团菌检测阳性不是可以等的事：按 Health NZ 指南与 AS/NZS 3666.3，任何阳性结果都要立即采取纠正措施；结果 ≥ 1,000 cfu/mL 必须在 48 小时内通报当地卫生官员（Medical Officer of Health）。所有处理都要写入现场记录，这些记录也是 IQP 年检签发 Form 12A 的依据。',
    },

    stage2SiteSurvey: {
      safetyFirst:
        '靠近塔体前戴好 P2 级（或以上）呼吸防护面罩与护目镜，站在上风向，禁止在风机运行时打开检修门或把头探入塔内；进入塔内或接触风机/电气前，对冷却塔风机与循环泵执行 LOTO；接触浓缩杀菌剂时戴耐化学手套并备好洗眼水。',
      fiveSenses30s:
        '【视】CT-2 填料表面挂着一层滑腻的褐绿色生物膜，集水盘边缘有藻类；收水器（Drift Eliminator）有一段错位，出风口能看到明显水雾飘出；投药间溴剂药桶液位已见底；【听】杀菌剂计量泵在“咔哒”打冲程，但吸药管里全是空气；【记录】现场状态据既有巡检影像和远程台账整理，不接近水雾或接触塔水，不以气味判断安全性。',
      telemetry: [
        {
          label: 'IANZ 实验室：军团菌（Legionella spp.）',
          value: '230 cfu/mL（L. pneumophila 血清 1 型）',
          normalRef: '未检出（< 10 cfu/mL）',
          status: 'alarm',
        },
        {
          label: 'IANZ 实验室：异养菌总数 HPC',
          value: '4.6 × 10⁵ cfu/mL',
          normalRef: '< 10⁵ cfu/mL',
          status: 'alarm',
        },
        {
          label: '塔水游离卤素余量（现场测试盒）',
          value: '0.0 mg/L',
          normalRef: '按本站水处理方案 0.5–1.0 mg/L 游离溴',
          status: 'alarm',
        },
        {
          label: '塔水电导率',
          value: '3,480 µS/cm',
          normalRef: '排污设定点 1,800 µS/cm',
          status: 'alarm',
        },
        {
          label: '塔水温度',
          value: '29.5°C',
          normalRef: '20–50°C 为军团菌易繁殖区间，需持续化学控制',
          status: 'warn',
        },
        {
          label: '1# 冷水机冷凝趋近温差 Approach',
          value: '4.6 K',
          normalRef: '洁净基线 2.0 K（≥ 4.5 K 应排查结垢）',
          status: 'warn',
        },
      ],
    },

    stage3Hypothesis: {
      promptQuestion:
        '报告确认 CT-2 军团菌 230 cfu/mL、HPC 超标，现场余氯 0、电导率是设定值的近两倍，收水器还有缺口在飘水雾。FM 想先复测、别声张。你的第一刀？',
      options: [
        {
          id: 'A',
          text: '当天以书面方式通知 FM 与水处理商；戴好 P2 面罩，按 AS/NZS 3666.3 与本站方案立即在线冲击消毒；同时排查投药和排污为什么失效，修复收水器缺口，全部写入现场记录并安排复检。',
          isBestFirstMove: true,
          bossFeedback:
            '正确的第一刀。阳性结果意味着气溶胶风险已经存在，处理顺序是：先控制风险（在线消毒、修收水器），同时查根因（为什么余氯为 0、电导率失控），最后用复检数据和完整记录闭环。书面通知 FM 不是“声张”，是保护业主、租户和你自己。',
        },
        {
          id: 'B',
          text: '马上停塔，把塔水全部排掉，用高压水枪把填料和集水盘冲洗干净，再注新水加药，今天就搞定。',
          isBestFirstMove: false,
          bossFeedback:
            '看似果断，其实最危险。没有先消毒就用高压水枪冲洗带菌的填料，会制造大量含菌气溶胶，你和楼下行人都会暴露。标准流程是先消毒、再排空清洗、再消毒；而且投药和排污的根因不修好，新水很快又会出问题。',
        },
        {
          id: 'C',
          text: '同意 FM 的意见：先让实验室复测一次，等结果出来确认是真的阳性再处理，这期间正常运行；下次月检时把杀菌剂加量。',
          isBestFirstMove: false,
          bossFeedback:
            '这是合规事故的标准开头。现场余氯为 0、HPC 超标、收水器飘雾，已经从多个角度印证报告，没有理由怀疑采样。拖延期间塔照常飘雾，一旦有人感染，追查第一个看的就是你们的记录——“知道阳性但没有采取措施”。',
        },
      ],
      bossMasterLogic:
        '先别急着纠结报告真假：现场三个独立证据（余氯 0、电导率 3,480、生物膜加飘雾）和实验室结论完全一致，就按“确认阳性”处理。纠正措施分三层：① 控制风险：在线冲击消毒，修复收水器，减少飘雾；② 找根因：余氯为什么是 0（药桶空 + 吸药管进气），电导率为什么失控（排污阀没动作）；③ 闭环：复检数据 + 现场记录 + 告知 IQP。电导率翻倍还会加速结垢，这也解释了 1# 冷机 Approach 升到 4.6 K——水质问题和冷机能耗是同一根链条。',
    },

    stage4Verification: [
      {
        stepNo: 1,
        instrument: '现场余氯/余溴测试盒 + 投药泵目视检查',
        action: '在集水盘和回水管各取一次水样测游离卤素；检查药桶液位、计量泵冲程与吸药管底阀。',
        observedReading: '两处游离溴均为 0.0 mg/L；溴剂药桶空，补药后吸药管底阀干涸卡住，泵在打空冲程。',
        deduction: '杀菌剂断供至少两到三周（与药桶液位和 HPC 升高吻合），这是军团菌繁殖的直接原因之一。',
      },
      {
        stepNo: 2,
        instrument: '电导率控制器状态 + CAT III 万用表（24 VAC 档 → 断电后电阻档）',
        action: '电导率控制器显示 3,480 µS/cm 且“BLEED ON”，测排污电磁阀接线端子电压；随后 LOTO 断开控制电源，拆下线圈测电阻。',
        observedReading: '电磁阀端子有 24.3 VAC（控制器已输出），但阀门不动作；线圈电阻 OL（同型号新线圈约 30 Ω）。',
        deduction: '控制器正常、指令已发出，真凶是排污电磁阀线圈开路，导致无法排污、浓缩倍数失控，电导率翻倍。',
      },
      {
        stepNo: 3,
        instrument: 'P2 面罩 + 手电（停风机 LOTO 后检查塔内）',
        action: '冷却塔风机 LOTO，戴 P2 面罩检查收水器、填料与集水盘。',
        observedReading: '收水器有一段约 1.2 m 错位脱出；填料表面生物膜较厚，集水盘有藻泥沉积。',
        deduction: '收水器缺口让含菌水雾直接飘出塔外，必须当天复位；填料生物膜需要在消毒后安排清洗。',
      },
    ],

    stage5RepairAndSignOff: {
      rootCauseFinal:
        '杀菌剂药桶用空且吸药管底阀干涸，计量泵空打，导致塔水游离卤素长期为 0；同时排污电磁阀线圈开路（控制器有 24 VAC 输出但阀不动作），浓缩倍数失控，电导率升至 3,480 µS/cm。两者叠加 29°C 的塔水温度，造成生物膜与军团菌繁殖；收水器错位放大了气溶胶外溢风险。',
      partsAndTools: [
        'P2 或以上呼吸防护面罩、护目镜、耐化学手套、洗眼水',
        '同型号 24 VAC 排污电磁阀线圈',
        '溴系杀菌剂与缓蚀阻垢剂（由水处理商提供）、新的吸药管底阀',
        '现场余氯/余溴测试盒、电导率笔（校准过）',
        'CAT III 万用表、个人 LOTO 锁',
        'IANZ 认可实验室采样瓶（含中和剂）与冷链运输箱',
      ],
      repairSteps: [
        '当天上午书面邮件通知 FM 与水处理商：阳性结果、现场证据、拟采取的纠正措施与复检计划；抄送 IQP 备案。',
        '按水处理商方案对 CT-2（同步检查 CT-1）进行在线冲击消毒，并持续监测游离卤素直到达到方案规定的浓度和维持时间。',
        '更换吸药管底阀、补充杀菌剂，确认计量泵正常吸药；LOTO 后更换排污电磁阀线圈，恢复控制电源，强制排污测试阀门动作。',
        '风机 LOTO 后复位并固定收水器缺口段；消毒达到规定时间后，再安排排空、清洗填料与集水盘，完成后再次消毒（先消毒、后清洗、再消毒）。',
        '电导率回到设定点附近后，按方案在规定天数内复采样送 IANZ 实验室，并把所有措施、读数、照片写入现场冷却塔记录簿。',
      ],
      acceptanceData: [
        '纠正后现场游离溴 0.8 mg/L（方案范围 0.5–1.0 mg/L）',
        '电导率 1,760 µS/cm，排污阀随控制器正常启闭',
        '收水器复位，出风口无可见水雾飘散',
        '复检报告：军团菌未检出（< 10 cfu/mL）；HPC 2.1 × 10³ cfu/mL',
        '1# 冷水机 Approach 已安排冷凝器清洗（另行报价），列入下月跟踪项',
      ],
      nzJobSheetEn: `JOB REF: CT-2026-0207 | SITE: Commercial Office Tower, Auckland — Roof Cooling Towers
ASSETS: CT-1 / CT-2 open cross-flow cooling towers (Compliance Schedule SS 9)
JOB TYPE: Compliance — Positive Legionella result, corrective action

FINDINGS:
- IANZ lab report: CT-2 Legionella pneumophila sg1 230 cfu/mL; HPC 4.6 x 10^5 cfu/mL.
- Site test: free halogen 0.0 mg/L (programme 0.5–1.0 mg/L). Conductivity 3,480 uS/cm (bleed setpoint 1,800 uS/cm).
- Biocide drum empty; dosing pump suction foot valve dry and air-locked.
- Bleed solenoid receiving 24.3 VAC from controller but not opening; coil open circuit (OL).
- Drift eliminator section (approx. 1.2 m) displaced; visible drift at fan discharge.

CORRECTIVE ACTIONS (AS/NZS 3666.3, per water treatment programme):
- FM, water treatment provider and IQP notified in writing on the day of the result.
- Online shock disinfection carried out and residual monitored to programme requirements.
- Replaced dosing suction foot valve, restored biocide supply; replaced bleed solenoid coil and proved operation.
- Re-seated and secured drift eliminators. Tower cleaned after disinfection and re-disinfected.

VERIFICATION:
- Free bromine 0.8 mg/L | Conductivity 1,760 uS/cm | No visible drift.
- Follow-up sample: Legionella not detected (<10 cfu/mL); HPC 2.1 x 10^3 cfu/mL.
- All actions recorded in the site cooling tower log book for IQP / BWoF review.

RECOMMENDATION: Add BMS alarms for low chemical drum level and conductivity high. Chiller #1 condenser approach 4.6 K — quote for tube cleaning to follow.`,
    },

    stage6PostMortem: {
      whatYouLearn: [
        '冷却塔军团菌阳性是“立即行动”的事件：任何阳性都要立即采取纠正措施，≥ 1,000 cfu/mL 必须在 48 小时内通报当地卫生官员，所有措施都要留下书面记录。',
        '冷却塔水质问题是电气和机械问题：投药泵吸空、排污电磁阀线圈开路，都是你用万用表和眼睛就能找到的真凶。控制器有输出但阀不动，就测线圈。',
        '水质失控还会直接拉高冷机冷凝 Approach 和电费，冷却塔维保和冷机能效是同一条链。',
      ],
      rookieTrapToAvoid:
        '听业主的“先复测、别声张”，或者为了“今天搞定”直接用高压水枪冲洗带菌的填料。前者是合规事故，后者是把细菌喷成气溶胶，第一个吸进去的就是你自己。',
      gameRuleTakeaway: '“阳性不等复测，先消毒再清洗；余氯为零查药泵，电导翻倍测线圈；每一步都写进记录簿。”',
    },
  },
];
