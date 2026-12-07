import type { FieldCaseStudy } from './types';

export const COLDCHAIN_CASES: FieldCaseStudy[] = [
  // =========================================================================
  // CASE-06: Auckland Woolworths/Countdown Walk-in Meat Chiller — LLSV Passing
  // =========================================================================
  {
    id: 'case-06-llsv-passing-shortcycle',
    caseNo: 'CASE-06',
    title: '鲜肉保鲜库 45 秒短周期狂启停：焊渣卡伤 LLSV 内漏拆穿记',
    subtitle: '奥克兰 Countdown/Woolworths 步入式肉库 Pump-down 停机反弹排故',
    family: 'coldchain',
    familyLabel: '商超冷链与跨临界 CO₂',
    region: 'NZ',
    tier: 'Tier 1 原厂/大型承包商',
    difficulty: '中级实战 (85分必会)',
    provenance: '高保真行业综合实录（基于新西兰商超冷链 R744/HFC 一线排故规范与真实故障样本提炼）',
    equipment:
      'Bitzer 4EES-4Y 半封闭活塞风冷压缩冷凝机组 + Danfoss EVR 10 液管电磁阀（LLSV）+ TE 5 热力膨胀阀，冷媒 R448A，库温 0 ~ +2 °C',
    siteContext:
      '奥克兰西区 Countdown/Woolworths 商超步入式鲜肉备货库（Walk-in Meat Chiller），库温设定 +1.0 °C。10 天前由外包团队完成旧 R404A 改 R448A 换液及干燥过滤器改造。早班 06:30 屋顶机组开始每 45 秒剧烈启停一次，电箱接触器已微焦发烫。',
    skillTags: [
      '压温热力与能量交叉验真',
      '商超冷链控制时序排故',
      '机械阀件与管路阻力诊断',
      '充氮焊接与 500µm 深度抽空',
      '安全隔离 LOTO 与合规作业',
      '新西兰 Simpro 英文工单交付',
    ],
    linkedKps: [
      'coldchain.pumpdown-cycle',
      'coldchain.coolroom-freezer',
      'craft.nitrogen-brazing',
      'craft.deep-vacuum',
      'craft.recovery-charging',
    ],
    stage1ClientCall: {
      callerRole: 'Woolworths 鲜肉部值班经理（Butchery Duty Manager）',
      rawComplaint:
        '“冷库库温现在看着还在 +1.5 °C 没报警，但屋顶压缩机像机关枪一样每 45 秒就‘嗡’地启动一次、跑十几秒又‘啪’停掉，已经折腾一早上了！我怀疑是温控探头坏了或者低压开关太敏感，你过来把低压开关拧松一点让它别老跳行不行？”',
      hiddenNoiseWarning:
        '高危噪音警告：库温看似正常，是因为压缩机正以 80 次/小时的致命短周期（Short-cycling）硬扛，距离接触器触点粘死或电机绕组过热烧毁只剩数小时！甲方把矛头引向“温控器/低压开关”，若顺着调低 LP 动作值会直接把系统拖入负压吸空气与液击深渊。',
    },
    stage2SiteSurvey: {
      safetyFirst:
        '屋顶机械平台核查防坠护栏与安全带（Working at Heights），穿防滑钢头靴；确认 R448A（A1 不可燃、~5 K 滑移温差）回收钢瓶年检标及 80% 满充红线；开电箱前备妥个人 LOTO 挂锁与经校验验电笔。',
      fiveSenses30s:
        '站在屋顶机旁掐秒表：压缩机启动抽气 18 秒切停，静置仅 27 秒又猛然重启，精准 45 秒一轮回（80 次/小时，远超比泽尔允许的 6~10 次/小时上限）；接触器铁芯烫手且散发轻微胶木焦味；最关键线索——库内已达 +0.8 °C、温控器制冷输出已灭，手背轻触液管电磁阀（LLSV）下游铜管却冰凉凝露，耳朵贴近阀体能清晰听见持续的“嘶嘶”节流气流声。',
      telemetry: [
        {
          label: '库温 / LLSV 线圈供电电压',
          value: '+0.8 °C / 0.0 VAC（温控已达温断电）',
          normalRef: '+1.0 °C ± 0.5 K / 达温断电 0 VAC',
          status: 'normal',
        },
        {
          label: '压缩机短周期启停频率',
          value: '运行 18 s → 停机 27 s（周期 45 s，80 次/h）',
          normalRef: '停机 ≥ 5 min，启动 ≤ 6~10 次/h',
          status: 'alarm',
        },
        {
          label: '吸气压力（Pump-down 停机后）',
          value: '0.8 barg 切停 → 27 s 迅速爬回 2.6 barg 再启',
          normalRef: '切停 0.8 barg 后 5 min 内稳保 < 1.2 barg',
          status: 'alarm',
        },
        {
          label: 'LLSV 阀前后管壁温差（断电态）',
          value: '阀前 +29.5 °C → 阀后 +9.2 °C（ΔT = 20.3 K！）',
          normalRef: '断电关严后前后接近环境温差 < 2.0 K',
          status: 'alarm',
        },
        {
          label: '排气高压（R448A 运行峰值）',
          value: '15.2 barg（泡点 +34.8 °C，环境 22 °C）',
          normalRef: '14.5 ~ 16.0 barg',
          status: 'normal',
        },
      ],
    },
    stage3Hypothesis: {
      promptQuestion:
        '温控器已达温切断 LLSV 线圈供电（0 VAC），但压缩机每次抽空到 0.8 barg 停机后仅 27 秒压力就反弹回 2.6 barg 重启。你的第一刀先切向哪里？',
      options: [
        {
          id: 'opt-a',
          text: '顺应客户要求把低压开关（LP）Cut-out 调低至 0.1 barg、Cut-in 调高至 3.5 barg，拉宽回差强行延长停机间隔。',
          isBestFirstMove: false,
          bossFeedback:
            '典型自杀式补丁！LP 开关只是忠实执行抽空停机的哨兵。把 Cut-out 往真空边缘调，根本止不住高压液管向蒸发器渗液，只会把更多液态冷媒灌进低压侧并在下一次启动时砸碎压缩机阀片，还可能因负压从轴封抽进空气与湿气！',
        },
        {
          id: 'opt-b',
          text: '核实 LLSV 线圈彻底断电并听诊/测温后，关闭储液器出口角阀（King Valve）做 5 分钟机械隔离盲测，一刀切开“前门 LLSV 内漏”与“后门压缩机排气阀片串气”。',
          isBestFirstMove: true,
          bossFeedback:
            '老辣的 Tier 1 指挥官手法！Pump-down 停机压力反弹只有“前门（LLSV 关不严）”和“后门（压缩机排气阀片漏气）”两条路。关死 King Valve 后若吸气压力稳如泰山不再反弹，100% 锁定 LLSV 内漏并瞬间为压缩机阀片洗清冤屈，零拆管 5 分钟定铁案！',
        },
        {
          id: 'opt-c',
          text: '怀疑温控器内部继电器触点粘连或电磁阀线圈磁化发卡，直接更换整套冷库温控器与电磁阀线圈。',
          isBestFirstMove: false,
          bossFeedback:
            '盲换件大忌！万用表都已测出 LLSV 线圈端子 0.0 VAC，拔掉 DIN 插头后阀体依旧“嘶嘶”节流发凉，换十块温控器和十个线圈也堵不上被焊渣硌出凹坑的阀座内漏。',
        },
      ],
      bossMasterLogic:
        'Pump-down 系统的吸气压力反弹排查只需记住“前门后门切割法”：先拔掉 LLSV 线圈插头彻底排除电气误送电，接着手摸+听诊 LLSV 阀后是否存在异常温降与嘶嘶声，最后趁压缩机抽空切停瞬间关紧储液器出口 King Valve。如果关死 King Valve 后吸气压力 5 分钟纹丝不动，铁证是前门 LLSV 内部串液（Passing）；若关死 King Valve 吸气压力照样飙升，则是后门压缩机排气阀片破损高压倒灌！',
    },
    stage4Verification: [
      {
        stepNo: 1,
        instrument: 'Fluke 117 数字万用表',
        action: '在库温 +0.8 °C 达温状态测量 Danfoss EVR 10 线圈端子电压，并直接拔下 DIN 供电插头彻底物理断电。',
        observedReading: '实测电压 0.0 VAC；拔掉插头后压缩机依然每 45 秒周期性启动，LLSV 阀体持续发出细微“嘶嘶”声。',
        deduction: '100% 排除温控器继电器粘连及控制回路误供电，锁定故障在冷媒机械密封界。',
      },
      {
        stepNo: 2,
        instrument: 'Testo 115i 双通道贴壁测温夹 + 机械听诊器',
        action: '在断电停机静置态下，同步测取 LLSV 入口与出口 50 mm 处铜管温度并贴耳听诊阀芯。',
        observedReading: '入口铜管 +29.5 °C，出口铜管暴跌至 +9.2 °C（ΔT = 20.3 K），且下游管壁结露、听诊器内节流啸叫清晰。',
        deduction: '断电关闭态下的电磁阀居然出现 20.3 K 节流温降，强烈指向阀芯内部持续高压串液。',
      },
      {
        stepNo: 3,
        instrument: 'Testo 557s 数字歧管压力表 + 储液器 King Valve',
        action: '趁系统 Pump-down 接近 0.8 barg 切停时手动关紧储液器出口角阀（King Valve），持续静置观察 5 分钟，再重新开启角阀复测。',
        observedReading: '关紧 King Valve 后 5 分钟内吸气压力稳保 0.82 barg（仅微升 0.02 bar）；重新拧开 King Valve 后 26 秒内吸气压力猛冲至 2.6 barg 触发压缩机重启！',
        deduction: '一锤定音！彻底排除压缩机排气阀片回串与膨胀阀问题，100% 坐实 LLSV 内部关断失效（Passing）。',
      },
      {
        stepNo: 4,
        instrument: '回收拆解目视检验（放大镜）',
        action: '安全回收 R448A 后拆开 Danfoss EVR 10 上阀盖与先导膜片组件，检查阀座密封面。',
        observedReading: '在 PTFE 主膜片与先导针孔边缘发现 3 颗硬质黑色氧化铜焊渣碎屑，已将阀座压出明显划痕，导致先导平衡孔无法严密闭合。',
        deduction: '二阶追凶完成：10 天前外包改造换干燥过滤器时未通高纯无氧氮气（OFN）保护银焊，管内脱落的氧化皮冲入 LLSV 阀座酿成今日祸端！',
      },
    ],
    stage5RepairAndSignOff: {
      rootCauseFinal:
        '10 天前冷媒改造施工未做充氮保护银焊（No OFN Purge），管路内壁生成的黑色氧化铜皮脱落后卡入 Danfoss EVR 10 液管电磁阀先导孔并硌伤 PTFE 阀座，造成 LLSV 断电态持续内漏（Passing），高压液态冷媒不断渗入蒸发器将吸气压力在 27 秒内顶回 2.6 barg，引发压缩机 80 次/小时致命短周期。',
      partsAndTools: [
        '全新 Danfoss EVR 10 阀体总成（或原厂检修包，因阀座已拉伤优先整阀更换）+ 全新 Danfoss DML 164S 液管干燥过滤器',
        'R448A 专用冷媒回收机 + 经检定回收钢瓶 + 电子秤（分辨率 10 g）',
        '高纯无氧氮气瓶（OFN）+ 双级减压表（带微流量浮子流量计）+ 氧乙炔焊枪与 15% 含银焊条 + 湿布吸热敷料',
        '双级旋片真空泵 + 气门芯拆卸工具（Core Removal Tools）+ 经校准数字微米真空计（Testo 552）',
        '压缩机接触器主触点检查/更换件（评估 80 次/h 烧蚀度后同步预防更换）',
      ],
      repairSteps: [
        '执行电气 LOTO（拉闸挂个人锁 + Prove-Test-Prove 三步验电），关闭储液器 King Valve 并通过回收机将管段与蒸发器侧 R448A 完整回收至合规回收瓶（严守 80% 液装红线）。',
        '拆下新旧电磁阀线圈及内部先导/膜片组件，用割管器（减少锯屑）切下受损 EVR 10 与旧干燥过滤器；用干净无绒布擦净接口，接入 0.2~0.3 bar 微正压高纯氮气（OFN Purge）持续吹扫管路内部。',
        '湿布包裹阀体热敏部位，在持续 OFN 保护下采用银钎焊焊接新 EVR 10（注意箭头流向）与新 DML 164S 干燥过滤器，冷却后复装阀芯、扭矩紧固上盖并装回线圈；同步检查并更换已被短周期电弧烧黑的压缩机主接触器。',
        '执行高纯氮气分级保压检漏（5 → 15 → 25 barg），肥皂水逐口查漏并带温度补偿保压 30 分钟确认零压降。',
        '拆下气门芯装直通球阀，双级真空泵抽至 320 microns（< 500 µm 行业金标准），关闭真空阀做 15 分钟隔离衰减测试，末值稳定在 380 microns（< 500 µm）确认无湿无漏。',
        '按电子秤液态定量充注 R448A（严禁气态充注以防组分偏析），开启 King Valve 与电源复机；核对 R448A 露点计算过热度、泡点计算过冷度，并实测连续 3 次 Pump-down 停机保压曲线。',
      ],
      acceptanceData: [
        '真空衰减验收：极限抽空 320 microns，15 min 隔离衰减末值 380 microns（< 500 µm 达标）',
        'Pump-down 密封验收：库温达 +0.8 °C 切停后吸气稳定停在 0.80 barg，静置 10 min 仅微升至 0.85 barg（彻底消除 45 s 短周期）',
        'R448A 滑移热力验收：吸气 2.85 barg（Dew -8.2 °C）、吸气管 -1.7 °C → SH = 6.5 K；排气 15.2 barg（Bubble +34.8 °C）、液管 +29.3 °C → SC = 5.5 K',
        '电控与启停验收：压缩机停机间隔稳定在 14~18 min（约 3~4 次/h），新接触器温升正常、三相电流平衡',
      ],
      nzJobSheetEn: `SIMPRO JOB CARD — WOOLWORTHS WEST AUCKLAND (WALK-IN MEAT CHILLER)
Asset: Meat Chiller Condensing Unit (Bitzer 4EES-4Y / R448A)
Reported Fault: Compressor short-cycling every ~45 seconds; store temp holding +1.5°C.

Inspection & Diagnostics:
- Verified compressor cycling 18s ON / 27s OFF (~80 starts/hr, well above Bitzer max limit).
- Confirmed LLSV (Danfoss EVR 10) de-energised (0.0 VAC) at +0.8°C box temp, yet pipe ΔT across LLSV measured 20.3 K (+29.5°C in / +9.2°C out) with audible internal hissing.
- Performed King Valve isolation test on pump-down cut-out (0.8 barg): suction held flat at 0.82 barg for 5 mins with King Valve closed, spiking back to 2.6 barg in 26s once reopened — confirmed internal LLSV passing and ruled out compressor discharge valve leakage.
- Post-recovery teardown revealed black copper-oxide brazing scale (from prior retrofit without OFN purge) embedded in EVR 10 PTFE diaphragm and scored seat.

Remedial Works Completed:
1. Applied LOTO (Prove-Test-Prove); recovered R448A to certified cylinder.
2. Replaced Danfoss EVR 10 LLSV and liquid-line filter drier (DML 164S) brazing under continuous 0.25 bar OFN purge; replaced pitted compressor contactor as preventive action.
3. Staged OFN pressure test to 25 barg (30-min hold, zero drop); evacuated to 320 microns with 15-min isolation decay holding at 380 microns.
4. Weighed in liquid R448A charge; verified SH 6.5 K (Dew) and SC 5.5 K (Bubble).
5. Monitored clean pump-down cut-out at 0.80 barg holding 0.85 barg over 10 mins; chiller stabilised at +1.0°C with normal ~3-4 starts/hr. Site left clean and signed off with Duty Manager.`,
    },
    stage6PostMortem: {
      whatYouLearn: [
        '掌握 Pump-down 停机反弹的“前门/后门一刀切”绝技：拔线圈排电界 → 关 King Valve 切开前门 LLSV 内漏与后门压缩机排气阀片串气，5 分钟零拆管定罪。',
        '深刻理解 R448A 作为 ~5 K 非共沸滑移冷媒的实操铁律：必须液态定量充注，算过热度（SH）查露点（Dew）、算过冷度（SC）查泡点（Bubble）。',
        '亲眼见识“银焊不充氮（No OFN Purge）”的二阶滞后报应：当时交工看着完美，10 天后脱落的氧化铜皮就会把精密电磁阀与膨胀阀逐一屠杀。',
        '学会顺手检查受害者元件：80 次/小时短周期折磨半天后，压缩机主接触器触点往往已电弧烧毛，必须同步核查更换防止两天后粘连烧电机。',
      ],
      rookieTrapToAvoid:
        '绝对不要听客户忽悠去“拧低压开关（LP）把回差调宽”！那叫捂住报警器让机器带病狂奔；也绝不要在未核实阀体内部焊渣的情况下只换线圈或只换温控器。',
      gameRuleTakeaway:
        '抽空停机后压力秒反弹，别碰 LP 开关先关储液器 King Valve：压力稳住打前门（LLSV），压力照涨打后门（排气阀片）；银焊省一口氮气，十天后必买单！',
    },
  },

  // =========================================================================
  // CASE-07: Wellington Frozen Seafood Display Case — 8cm Ice + 30mA RCBO
  // =========================================================================
  {
    id: 'case-07-seafood-rcbo-defrost-ice',
    caseNo: 'CASE-07',
    title: '海鲜冻柜 8cm 冰封惊魂：0.06 MΩ 漏电跳 RCBO 与化霜时序连环杀',
    subtitle: '惠灵顿商超低温展示柜 500V 摇表抓漏电 + 漂移探头 + 0 分钟滴水延时全链路抢修',
    family: 'coldchain',
    familyLabel: '商超冷链与跨临界 CO₂',
    region: 'NZ',
    tier: 'Tier 1 原厂/大型承包商',
    difficulty: '中级实战 (85分必会)',
    provenance: '高保真行业综合实录（基于新西兰商超冷链 R744/HFC 一线排故规范与真实故障样本提炼）',
    equipment:
      'Hussmann 3.75 m 冷冻海鲜风幕展示柜（R448A 并联分支，Danfoss AK-CC550 柜控，230 VAC 2×1100W 盘管电热管 + 450W 接水盘加热丝，16A / 30mA Type A RCBO）',
    siteContext:
      '惠灵顿市区大型商超冷冻海鲜展示柜（设定 -19.0 °C）。周五晚 18:15 高峰期柜温骤升至 -4.2 °C，蒸发器翅片被 8 cm 实心冰坨焊死。柜内囤放价值 NZ$12,000 的黑虎虾与冻三文鱼，店长极度恐慌，已拉来推车准备按食品安全程序清空全柜！',
    skillTags: [
      '安全隔离 LOTO 与合规作业',
      '商超冷链控制时序排故',
      '绝缘摇表与漏电保护排故',
      '新西兰 Simpro 英文工单交付',
    ],
    linkedKps: [
      'coldchain.defrost-sequence',
      'coldchain.display-cases-ctrl',
      'safe.loto',
      'meter.megger',
      'prot.rcd',
    ],
    stage1ClientCall: {
      callerRole: '惠灵顿门店晚班店长（Store Duty Manager）',
      rawComplaint:
        '“海鲜冻柜温度飙到 -4°C 了，出风口一点冷风都没有！里面一万二千纽币的冻虾和青口贝要是化了全得报废！我去配电箱看有个开关跳了，刚合上去不到 5 秒它又‘啪’跳下来，是不是冷媒漏光了？你能不能先把跳闸开关短接过去救货？”',
      hiddenNoiseWarning:
        '三重高压陷阱：① 店长情绪崩盘催促违规短接 30mA RCBO（在新西兰属致命触电与吊销执照重罪）；② 把化霜失效结死冰误诊为缺氟；③ 即使换掉漏电加热管，如果漏查“漂移的化霜终止探头”和“被误设为 0 min 的滴水延时”，72 小时内必二次冰封！',
    },
    stage2SiteSurvey: {
      safetyFirst:
        '严格遵循新西兰 AS/NZS 3000 与 EWRB 作业边界：先锁定配电盘（DB）对应冻柜化霜支路 16A/30mA RCBO，上个人 LOTO 锁与 Danger Tag，执行 Prove-Test-Prove 三步验电（已知带电源校验验电笔 → 测目标回路 L-N/L-E/N-E 确为 0 V → 再回测已知带电源复验）。打 500V DC 绝缘摇表前必须将电热管 L/N 从温控器主板与 RCBO 端彻底脱开，严防 500V 直流高压击穿电子控制器！',
      fiveSenses30s:
        '先拿食品红外/刺入式探针测货层中心鱼虾核心温度：尚维持在 -11.8 °C（给抢修留出宝贵 45 分钟窗口，立刻指挥店员盖上保温夜帘保冷、暂缓盲目撤货！）。掀开底板见蒸发器被 8 cm 乳白硬冰死死封住，排水槽冻实；手电照见下层不锈钢 U 型化霜管硅胶封口发黑开裂渗水；最细思极恐的细节——风机扇叶边缘挂满一圈放射状冰凌，这是“化霜后 0 分钟滴水延时风机抢启甩水”的专属指纹！',
      telemetry: [
        {
          label: '展示柜回风温度 / 食品核心实测',
          value: '回风 -4.2 °C（告警） / 货堆核心 -11.8 °C（暂安全）',
          normalRef: '回风 -18.0 ~ -20.0 °C / 食品核心 ≤ -15.0 °C',
          status: 'alarm',
        },
        {
          label: '化霜回路 16A / 30mA Type A RCBO',
          value: '触发化霜 3 秒内瞬间漏电脱扣',
          normalRef: '稳带 11.5 A（2650 W），对地漏电流 < 3 mA',
          status: 'alarm',
        },
        {
          label: '下层盘管电热管 500V DC 对地绝缘',
          value: '0.06 MΩ（60 kΩ，严重受潮击穿！）',
          normalRef: 'AS/NZS 3000 最低 ≥ 1.0 MΩ（新品 > 200 MΩ）',
          status: 'alarm',
        },
        {
          label: '化霜终止探头（S5 Coil NTC）示数',
          value: '柜控显示 +14.5 °C（冰水实测仅 -2.0 °C，漂移 +16.5 K！）',
          normalRef: '实测与显示误差 ≤ ±0.5 K，终止设定 +10.0 °C',
          status: 'alarm',
        },
        {
          label: '柜控参数：滴水延时（Drip Delay）',
          value: '0 min（化霜刚停风机即高速狂转甩水！）',
          normalRef: '3 ~ 5 min（标准设定 4 min）',
          status: 'warn',
        },
      ],
    },
    stage3Hypothesis: {
      promptQuestion:
        '海鲜冻柜 30mA RCBO 化霜 3 秒必跳、盘管结 8 cm 硬冰，店长急着 30 分钟决定是否清柜报损。你的首轮最优行动方案是什么？',
      options: [
        {
          id: 'opt-a',
          text: '先把跳闸的 30mA RCBO 临时换成普通 16A 空开（MCB）强行通电化冰，先把一万二纽币的海鲜保下来再说。',
          isBestFirstMove: false,
          bossFeedback:
            '触碰刑事红线！在潮湿金属冷柜上拆掉 30mA 人身漏电保护，一旦金属货架带 230 V 电压，顾客伸手拿虾即刻电击身亡！在新西兰不仅直接吊销 EWRB 资质，还将面临 WorkSafe 高额罚金与刑事起诉。绝无妥协余地！',
        },
        {
          id: 'opt-b',
          text: '先实测食品核心温并盖保温帘稳住保货窗口；随后 LOTO 验电断电，拆开化霜接线盒逐根用 500V DC 摇表抓出 0.06 MΩ 漏电加热管，并同步核查化霜终止探头漂移与 0 分钟滴水延时参数。',
          isBestFirstMove: true,
          bossFeedback:
            '顶级 Tier 1 服务总监打法！一手用核心温度数据+夜帘稳住甲方情绪抢回 45 分钟黄金窗口；一手严守 LOTO + 500V 摇表铁律精准拔除漏电真凶；还不忘顺藤摸瓜挖出“漂移探头 + 0 分钟滴水延时”两颗隐雷，做到一次根治！',
        },
        {
          id: 'opt-c',
          text: '先拿一字螺丝刀和铁锤把 8 cm 冰块凿碎，再用热水浇干电热管接头，冰化水干后 RCBO 就不跳了。',
          isBestFirstMove: false,
          bossFeedback:
            '双料踩坑！第一，拿螺丝刀凿铝翅片铜盘管一不小心就捅漏整条商超并联液管，全店几十台冷柜瞬间断冷媒瘫痪；第二，加热管封口胶已裂、内部氧化镁（MgO）受潮，浇干撑不过明晚下一次化霜必再跳闸！',
        },
      ],
      bossMasterLogic:
        '商超冻柜结死冰绝不能“见冰凿冰、见跳换管就撤”！完整的化霜四步链条是：**停液（Pump-down）→ 加热融冰 → 滴水沥干（Drip Delay）→ 延时启风机（Fan Delay）**。本案是典型的“连环三杀”：下层电热管封口进水在 500V 摇表下仅剩 0.06 MΩ（通电受热漏电流冲破 30mA 炸飞 RCBO）；同时 S5 终止探头进水正向漂移 +16.5 K（之前每次化霜不到 4 分钟就误报已达 +10 °C 提前停热）；再加上滴水延时被误设 0 分钟，残水被风机甩满翅片反复叠冰，最终冻成 8 cm 铁板冰块！',
    },
    stage4Verification: [
      {
        stepNo: 1,
        instrument: '校准食品核心探针 + Danfoss AK-CC550 历史日志',
        action: '测量柜内中下层海鲜袋间核心温度以评估 MPI 食品安全窗口，并翻查控制器过去 48 小时化霜历史记录。',
        observedReading: '货堆核心温度 -11.8 °C（盖夜帘后温升仅 ~0.8 K/30 min，无需立即清柜）；日志显示前两天多次化霜仅 4 分钟便“温度终止”，近 3 次化霜因 RCBO 跳闸彻底无加热电流。',
        deduction: '既科学稳住店长保住 NZ$12,000 货品，又从“4 分钟异常早停”抓出了化霜终止探头作妖的铁证！',
      },
      {
        stepNo: 2,
        instrument: 'Fluke 1507 绝缘电阻测试仪（500V DC 档）+ Fluke 117 万用表',
        action: 'LOTO 挂锁并 Prove-Test-Prove 验电确认 0 V 后，在防水接线盒内将 3 根电热管（上盘管 1100W、下盘管 1100W、接水盘 450W）的 L/N 彻底与温控器脱开，逐根测对地绝缘电阻及冷态阻值。',
        observedReading:
          '上盘管：> 500 MΩ / 48.2 Ω（良）；接水盘：380 MΩ / 118.0 Ω（良）；下盘管：仅 0.06 MΩ（60 kΩ）对地漏电！冷态虽约 3.8 mA，但在 230V AC 湿热通电瞬间 MgO 绝缘急剧崩塌至 < 7.6 kΩ，漏电流飙超 30mA 击跳 RCBO。',
        deduction: '铁证锁定下层 1100W 盘管电热管为 RCBO 脱扣真凶，排除另两根加热丝及配电干线绝缘问题。',
      },
      {
        stepNo: 3,
        instrument: '0.0 °C 碎冰水混合物校准杯 + 万用表欧姆档',
        action: '拔出紧夹在蒸发器翅片上的 S5 化霜终止 NTC 10k 探头浸入 0.0 °C 冰水杯，对比控制器显示与探头实测阻值。',
        observedReading: '冰水真实温度 0.0 °C，但控制器显示竟高达 +16.5 °C！实测 NTC 阻值仅 14.8 kΩ（正常 0 °C 应约 32.6 kΩ），探头环氧灌封端已渗水短路漂移。',
        deduction: '坐实二号元凶：即使不跳 RCBO，这颗漂移探头也会在冰还没化开时就谎报 +10 °C 强行终止化霜！',
      },
      {
        stepNo: 4,
        instrument: 'Danfoss AK-CC550 参数菜单审计',
        action: '完整核查化霜控制参数组（化霜周期 d0、最大时长 d1、终止温度 d2、滴水延时 d7、风机重启温控）。',
        observedReading: '发现 Drip Delay（滴水延时）被误设为 0 min（应为 4 min），且 Fan Start Temp（风机延时启动温度）被禁用。',
        deduction: '坐实三号推手：解释了为何风机扇叶挂满放射状冰棱——盘管刚停加热、满翅片热融水尚未沥干就被风机吹回盘管冻成冰墙！',
      },
    ],
    stage5RepairAndSignOff: {
      rootCauseFinal:
        '三重叠加故障：① 下层 1100W 盘管电热管密封开裂受潮，500V DC 绝缘跌至 0.06 MΩ 导致 30mA RCBO 化霜瞬间脱扣；② S5 化霜终止 NTC 探头进水正向漂移 +16.5 K 造成长期化霜早停；③ 控制器滴水延时被误设为 0 min，残水被风机回吹翅片逐日冻实成 8 cm 冰坨。',
      partsAndTools: [
        '原厂规格 230 VAC / 1100 W IP68 硅胶硫化封口不锈钢盘管电热管（带防潮引线）',
        '全新原厂 IP68 灌封 NTC 10k 化霜终止探头（Danfoss AKS 12 / 对应兼容原厂探头）',
        '热缩带胶防水压接套管（Adhesive-lined heat-shrink crimps）+ 高位防水接线盒',
        'Fluke 1507 500V 绝缘电阻摇表、经校验验电笔、LOTO 锁具套件、钳形电流表、温水壶与商用吸水机（Wet Vac）',
      ],
      repairSteps: [
        '先拉上冻柜保温夜帘并将敏感表层货品微调靠冷侧，向店长通报 -11.8 °C 食品核心温及 45 分钟复冷倒计时方案。',
        'LOTO 隔离化霜与柜控供电并 Prove-Test-Prove 验电；使用 45~50 °C 温水配合商用吸水机彻底融化 8 cm 盘管积冰（严禁金属锐器凿翅片！），同步冲通结冰的接水盘排水口与底部 P 型存水弯，确保畅通排水。',
        '拆下 0.06 MΩ 损坏下层电热管，装入全新 1100W 原厂电热管并卡牢翅片卡扣；采用压接端子 + 双壁带胶防水热缩管做好接头，并将接线盒悬吊固定在冷凝水无法浸泡的高位。',
        '更换全新 S5 化霜终止探头，先经 0.0 °C 冰水校验确认显示 0.0 °C（±0.2 K），再牢牢卡紧于蒸发器中上部最晚化尽的回气弯管翅片间隙中。',
        '脱开电子板端复测整组 3 根电热管对地绝缘电阻（500V DC）：测得 > 500 MΩ（远超 > 200 MΩ 优质标准及 AS/NZS 3000 1 MΩ 底线）；复接线并拆除 LOTO 恢复送电。',
        '修正 AK-CC550 参数：终止温度 +10.0 °C、最大时长 35 min、滴水延时 Drip Delay = 4 min、风机延时启动温度 = -5.0 °C；发起一次完整监督手动化霜，核实电流、RCBO 稳态、排水流畅、4 分钟滴水停顿及快速拉温验收。',
      ],
      acceptanceData: [
        '绝缘验收（500V DC Megger）：更换后整组化霜电热回路对地绝缘 > 500 MΩ（修复前 0.06 MΩ）',
        '全流程手动化霜验收：稳态加热电流 11.5 A（2650 W），30mA RCBO 全程纹丝不动；排水管大量畅通出水；盘管真实达 +10.0 °C 精准终止',
        '化霜后时序验收：完整执行 4 min 滴水延时（风机静默沥干），随后冷却至 -5.0 °C 风机干爽启转无甩水',
        '保货拉温验收：复机 35 分钟内回风稳拉回 -18.8 °C，货品核心始终保持 ≤ -11.2 °C，价值 NZ$12,000 冻海鲜全数安全保住！',
      ],
      nzJobSheetEn: `SIMPRO JOB CARD — WELLINGTON SUPERMARKET (FROZEN SEAFOOD CASE #04)
Asset: Hussmann 3.75m LT Frozen Seafood Display Case (Danfoss AK-CC550 / 230V Electric Defrost)
Reported Fault: Case temp climbed to -4.2°C, coil iced solid (8cm block), defrost 16A/30mA RCBO tripping immediately. Store Manager preparing to pull NZ$12k seafood stock.

Safety & Diagnostics:
- Verified product core temp at -11.8°C; advised Store Manager to deploy night blinds/thermal covers while executing rapid recovery — avoided unnecessary stock dump.
- Isolated defrost & case supply under personal LOTO and completed Prove-Test-Prove dead testing per AS/NZS 3000.
- Disconnected all heating elements from controller/RCBO and conducted 500V DC insulation resistance test (Fluke 1507):
  * Upper coil heater (1100W): >500 MΩ (OK)
  * Drain pan heater (450W): 380 MΩ (OK)
  * Lower coil heater (1100W): 0.06 MΩ to earth (FAILED — split moisture seal tripping 30mA RCBO).
- Ice-water bath verification (0.0°C) on S5 defrost termination probe showed +16.5°C reading (moisture-ingressed NTC drift causing premature defrost termination).
- Audited AK-CC550 parameters: Drip Delay was erroneously set to 0 min (causing wet water carry-over onto coil and fan guard icicles).

Remedial Works & Commissioning:
1. Manually cleared 8cm ice block via warm water & wet-vac (no mechanical chiselling) and flushed frozen condensate drain/trap clear.
2. Replaced failed lower 1100W defrost heater using adhesive-lined heat-shrink splices elevated above waterline; post-repair 500V DC Megger reading confirmed >500 MΩ across full heater bank.
3. Replaced drifted S5 coil termination sensor (verified 0.0°C in ice bath) and mounted securely in upper-mid coil return bend.
4. Set Defrost Termination +10.0°C, Drip Delay 4 min, Fan Start Delay -5.0°C.
5. Supervised full manual defrost cycle: steady 11.5A load, 30mA RCBO held cleanly, free drain flow, 4-min drip delay verified. Case pulled down to -18.8°C within 35 mins — full seafood stock saved. Signed off with Duty Manager.`,
    },
    stage6PostMortem: {
      whatYouLearn: [
        '坚守电气安全与合规底线：任何时候绝不为“救货”短接或取消 30mA RCBO；学会用食品核心温度实测 + 保温夜帘为合规抢修赢取宝贵时间窗口。',
        '掌握 500V DC 绝缘摇表（Megger）正确姿势：LOTO 验电 → 彻底脱开电子温控器与漏保 → 逐根分测精准锁定 0.06 MΩ 病灶，避免 500V 高压烧毁主板。',
        '看透商超冻柜结死冰的“四件套闭环”：电热管绝缘、终止探头冰水校准、接水盘排水畅通、滴水延时（3~5 min）缺一不可，单修其一必埋二次返修雷。',
      ],
      rookieTrapToAvoid:
        '三大新手灾难：用螺丝刀猛砸盘管硬冰捅穿铜管、不拔温控器排线直接打 500V 摇表把 AK-CC 主板干废、或者只换完电热管就收工却放走了漂移 +16.5 K 的终止探头和 0 分钟滴水延时。',
      gameRuleTakeaway:
        '冻柜冰封救货记住“核心温稳人心、LOTO 摇表抓漏电、冰水校探头、4 分钟滴水保干爽”，缺一环三天内必回炉！',
    },
  },

  // =========================================================================
  // CASE-08: Auckland R744 CO2 Transcritical Booster Rack — 45 bar Flash Tank
  // =========================================================================
  {
    id: 'case-08-co2-transcritical-flashtank',
    caseNo: 'CASE-08',
    title: '盛夏 29 °C 跨临界 CO₂ 闪发桶飙至 45 bar 告急：气冷器端差与 HPV 猎振联诊',
    subtitle: '奥克兰商超 R744 Booster 机架高压逼近泄压阀 + HPV 狂震 + 卖场冷柜卡死化霜挂起',
    family: 'coldchain',
    familyLabel: '商超冷链与跨临界 CO₂',
    region: 'NZ',
    tier: 'Tier 1 原厂/大型承包商',
    difficulty: '大型综合 (100%+ 进阶)',
    provenance: '高保真行业综合实录（基于新西兰商超冷链 R744/HFC 一线排故规范与真实故障样本提炼）',
    equipment:
      'R744 (CO₂) 跨临界 Booster 并联机架（4×MT Bitzer 4FTE-30K + 2×LT 2JME-3K，Danfoss AK-PC 781A 机架控，CCMT 24 高压调节阀 HPV + CCMT 8 闪发气旁通阀 FGPV + 屋顶 V 型风冷气体冷却器 Gas Cooler）',
    siteContext:
      '奥克兰北岸大型商超盛夏 14:30，屋顶干球环境温度 29.0 °C（已切入 CO₂ 跨临界运行区）。全国制冷监控台连续弹出最高级告警：中压闪发桶（Flash Tank）压力冲上 45.2 bar 逼近 48 bar 安全泄压阀（PSV），HPV 阀门疯狂抽风震荡，同时卖场 12 台中温生鲜柜全部卡在“Defrost Hold（化霜倒计时挂起）”拒绝正常降温！',
    skillTags: [
      '压温热力与能量交叉验真',
      '商超冷链控制时序排故',
      '机械阀件与管路阻力诊断',
      '安全隔离 LOTO 与合规作业',
      'R744 跨临界 CO₂ 高压实战',
      '新西兰 Simpro 英文工单交付',
    ],
    linkedKps: [
      'coldchain.co2-booster-nz',
      'coldchain.parallel-racks',
      'coldchain.display-cases-ctrl',
      'ref.txv-eev',
    ],
    stage1ClientCall: {
      callerRole: '商超总部全国制冷监控中心值班员（National Refrigeration Desk）',
      rawComplaint:
        '“奥克兰北岸店 R744 Booster 机架中压闪发桶压力已经爬到 45.2 bar 了，离 48 bar 安全泄压阀只差不到 3 bar，随时喷气停店！屏幕上看 HPV 阀开度在 18% 到 90% 疯狂拉锯，卖场 12 台生鲜柜全锁死在 Defrost Hold！要不要马上放点 CO₂ 降压，还是我先给你调一颗新的 CCMT 24 高压阀过来？”',
      hiddenNoiseWarning:
        '跨临界 CO₂ 头号生死陷阱：① 面对 45 bar 闪发桶盲目液相排 CO₂，一旦局部压降跌破三相点（5.18 bar abs / 4.17 barg，-56.6 °C）会瞬间生成干冰块卡死阀芯并酿成“闷罐液爆”；② 盯着屏幕里乱跳的 HPV 盲换大阀，却忽视了真正引爆巨量闪发气的屋顶气体冷却器（Gas Cooler）散热端差失控！',
    },
    stage2SiteSurvey: {
      safetyFirst:
        '进入 CO₂ 机房前必须先核查门口固定式 CO₂ 报警仪读数（< 5000 ppm PEL）并随身佩戴个人便携式 CO₂ 气体检测仪；穿戴低温防冻手套与护目面罩；所有拟接表阀与充注软管必须为 **R744 专用 ≥ 130–140 bar 高压级**，严禁误接普通 60 bar HFC 歧管表！严记 CO₂ 三相点红线（4.17 barg / -56.6 °C）及“严禁在两道关闭阀门之间闷死液态 CO₂”的铁律。',
      fiveSenses30s:
        '进门不急着碰屏幕，先冲屋顶看气体冷却器（Gas Cooler）：6 台 EC 轴流风机 100% 满速呼啸，但迎风面翅片被周边工地灰尘、花粉与杨絮糊成了一层密不透风的灰色“毛毯”，出风口风量微弱且热浪滚烫！回到机房看 AK-PC 781A 实时曲线：高压侧在 74~98 barg 锯齿狂震，HPV（CCMT 24）在 18%~90% 猛抽，FGPV（闪发气旁通阀）已死顶 100% 全开仍压不住 45.2 barg 的 Flash Tank，4 台 MT 压缩机全速拉满吸气压力被迫抬至 31.5 barg，触发卖场 AK-SM 800A 负荷保护锁死冷柜化霜倒计时。',
      telemetry: [
        {
          label: '环境温度 / 气冷器出口实测（Tgc_out）',
          value: '环境 29.0 °C / 实测 Tgc_out = 38.0 °C（端差 9.0 K！）',
          normalRef: '干净翅片端差 2.0 ~ 3.0 K（应为 31.0 ~ 32.0 °C）',
          status: 'alarm',
        },
        {
          label: '气冷器出口传感器（Sgc）示数延迟',
          value: '控制器显示 35.8 °C（比真管温滞后 -2.2 K 且反应迟钝 45 s）',
          normalRef: '与贴壁真温误差 ≤ ±0.3 K，实时跟随',
          status: 'alarm',
        },
        {
          label: '高压侧压力（P_gc）与目标最优值',
          value: '74 ~ 98 barg 剧烈猎振（38 °C 对应最优高压 ~95.5 barg）',
          normalRef: '31 °C 时稳态 ~76.6 barg，波动 < ±1.5 bar',
          status: 'alarm',
        },
        {
          label: '中压闪发桶压力（Flash Tank）',
          value: '45.2 barg（距 48 barg PSV 泄压仅余 2.8 bar！）',
          normalRef: '稳态 36.0 ~ 37.5 barg（饱和 +2.3 ~ +3.8 °C）',
          status: 'alarm',
        },
        {
          label: 'HPV / FGPV 阀位 & 卖场冷柜状态',
          value: 'HPV 18%↔90% 猛震；FGPV 死顶 100%；12 台柜 Defrost Hold',
          normalRef: 'HPV 35%~65% 平滑；FGPV 30%~65%；冷柜有序化霜',
          status: 'alarm',
        },
      ],
    },
    stage3Hypothesis: {
      promptQuestion:
        'Flash Tank 已冲至 45.2 bar 距离 48 bar PSV 仅剩 2.8 bar，HPV 剧烈猎振且卖场 12 台冷柜被锁死在化霜等待。第一锤该打向哪？',
      options: [
        {
          id: 'opt-a',
          text: '立即在 Flash Tank 液相服务阀接软管直接向大气排 CO₂，先把中压桶压到 25 bar 以下解除泄压风险。',
          isBestFirstMove: false,
          bossFeedback:
            '极端危险操作！第一，从液相快速降压一旦跌破 CO₂ 三相点（4.17 barg / -56.6 °C）瞬间结成干冰堵死阀口，极易在封闭管段引发静水压爆管；第二，不解决 38 °C 气冷器散热瘫痪，你放完冷媒半小时后机器就因缺液低压全店停摆！',
        },
        {
          id: 'opt-b',
          text: '先切风界保散热（立刻用低压雾化水急救冲刷糊死的屋顶气冷器把 Tgc_out 从 38 °C 压回 31 °C，腰斩闪发气负荷），同步核查 Sgc 出口探头导热延迟与 HPV 上游滤网/步进线圈，再验证 FGPV 旁通与 Defrost Hold 释放。',
          isBestFirstMove: true,
          bossFeedback:
            '教科书级跨临界大师决策！在 CO₂ 跨临界区，Tgc_out 每涨 1 K 最优高压就跳升约 2.7 bar，闪发气比例更是陡增！先把气冷器端差从 9 K 救回 2 K，Flash Tank 压力立竿见影退出 48 bar 悬崖，再顺手解决干裂的探头硅脂和半堵的 HPV 滤网，一举根治猎振！',
        },
        {
          id: 'opt-c',
          text: '判定 AK-PC 781A 的 HPV 控制 PID 参数失常，把 HPV 切手动强行锁死在 50% 开度并取消卖场冷柜化霜保护。',
          isBestFirstMove: false,
          bossFeedback:
            '火上浇油！在 38 °C 高焓流体涌入下强行锁死 HPV 阀位，高压瞬间飙破 115~120 bar 触发高压开关全架跳停，或放任巨量高焓闪发气冲垮 48 bar PSV 把几百公斤 CO₂ 瞬间喷空！',
        },
      ],
      bossMasterLogic:
        '跨临界 CO₂ Booster 的总开关永远长在屋顶气冷器出口（Tgc_out）！当脏堵让 Tgc_out 从 31 °C 飙升至 38 °C，一方面最优高压目标从 ~76.6 barg 猛跳到 ~95.5 barg，另一方面节流后进入闪发桶的**闪发气（Flash Gas）比例从 ~30% 暴涨至 > 48%**！巨量闪发气瞬间把 FGPV 顶满 100% 且塞满 4 台 MT 压缩机，导致中压桶冲向 45.2 bar、MT 吸气抬高并触发冷柜 Defrost Hold。而 Sgc 出口探头套管硅脂干裂带来的 45 秒感温滞后 + HPV 前滤网半堵压差，则是诱发 HPV 剧烈相位滞后猎振（Hunting）的帮凶！',
    },
    stage4Verification: [
      {
        stepNo: 1,
        instrument: '红外热像仪 + Testo 115i 贴壁温度夹（屋顶气冷器）',
        action: '检查屋顶 V 型气冷器翅片脏堵比例，并在气冷器总出口裸铜管紧贴实测 Tgc_out，与机房 AK-PC 屏幕 Sgc 示数横向对比。',
        observedReading: '迎风面 75% 翅片被杨絮灰毯封堵；实际出口铜管 +38.0 °C（环境 29.0 °C → 端差 9.0 K，严重超标！）；AK-PC 屏幕 Sgc 却滞后显示 +35.8 °C，拔出探头见套管内导热硅脂早已粉化干裂。',
        deduction: '同时锁定两大元凶：气冷器严重脏堵制造了巨量闪发气，探头硅脂粉化制造了 45 秒感温相位滞后！',
      },
      {
        stepNo: 2,
        instrument: '低压水雾临时降温测试 + AK-PC 781A 实时趋势图',
        action: '避开 EC 风机接线盒，对屋顶气冷器脏堵翅片表面施加温和雾化水辅助散热，连续观察 5 分钟热力响应。',
        observedReading: '仅 4 分钟内 Tgc_out 从 38.0 °C 跌回 31.8 °C，目标最优高压从 96 barg 回落至 78 barg，Flash Tank 压力迅速由 45.2 barg 降至 39.4 barg 脱离 PSV 险境！',
        deduction: '铁证验证：Flash Tank 逼近泄压阀的主凶就是气冷器散热瘫痪导致的闪发气井喷，绝非冷媒过充！',
      },
      {
        stepNo: 3,
        instrument: '双通道贴壁测温 + Fluke 117 电阻档（HPV 及前置滤网）',
        action: '检测 HPV（CCMT 24）上游高压不锈钢滤网前后温差以判别脏堵压降，并断电短测 CCMT 24 双极步进电机线圈阻值。',
        observedReading: 'HPV 上游滤网前后存在 2.8 K 异常节流温降（证实局部杂物半堵）；CCMT 24 步进线圈 A-B 52.1 Ω、C-D 52.3 Ω，对地绝缘 > 500 MΩ（步进电机本体完好，省下高昂换阀费！）。',
        deduction: '排除 HPV 阀门损坏，精准锁定“探头滞后 + 前置滤网半堵”共同导致 HPV 猎振。',
      },
      {
        stepNo: 4,
        instrument: 'Danfoss AK-PC 781A + AK-SM 800A 系统管理器',
        action: '彻底清洗气冷器并复涂探头硅脂后，核查 FGPV 开度回落曲线、MT 吸气压力及卖场 12 台冷柜 Defrost Hold 队列状态。',
        observedReading: 'Tgc_out 稳在 31.0 °C（端差 2.0 K），高压平顺稳于 76.8 barg，Flash Tank 稳在 36.8 barg，FGPV 从 100% 优雅回落至 44%，MT 吸气拉回 27.0 barg（-8.0 °C）；AK-SM 800A 自动解除过载锁定，12 台冷柜有序错峰完成化霜并恢复 -1~+2 °C 正常控温。',
        deduction: '全链条闭环确认：从屋顶风界到机架中压再到卖场冷柜化霜队列，全部连锁反应完全吻合。',
      },
    ],
    stage5RepairAndSignOff: {
      rootCauseFinal:
        '屋顶气体冷却器翅片被杨絮与工地粉尘堵塞 75%，造成 29 °C 盛夏工况下 Tgc_out 飙至 38.0 °C（端差 9.0 K），触发 CO₂ 跨临界闪发气量暴增压垮 FGPV 并将 Flash Tank 推至 45.2 bar 逼近 48 bar PSV；叠加 Sgc 出口探头导热硅脂干裂滞后与 HPV 上游滤网半堵，共同诱发 HPV 剧烈猎振及卖场冷柜 Defrost Hold。',
      partsAndTools: [
        'R744 高压级（≥ 130 bar）专用检测歧管表与高压软管、便携式个人 CO₂ 报警仪、防冻低温手套与护目面罩',
        '中性翅片专用清洗剂（铝翅片友好）+ 低压宽扇面冲洗水枪（严禁高压水枪打倒铝片）+ 软毛刷',
        '高导热银基导热硅脂 + 闭孔橡塑保温管（Armaflex）+ 不锈钢扎带',
        'HPV 上游高压 Y 型过滤器备件滤网 + R744 高压垫片（预约夜间低负荷隔离清洗）',
      ],
      repairSteps: [
        '先以低压水雾紧急稳压（使 Flash Tank 迅速脱离 45.2 bar 高危区）；随后逐组 LOTO 隔离屋顶 EC 风机供电，用软毛刷清除表层杨絮毛毡，喷涂中性翅片清洗剂浸泡 10 分钟后从内向外反向低压彻底冲净气冷器翅片。',
        '拆下气冷器总出口 Sgc 温度探头，清理套管内粉化干渣，涂抹足量新导热硅脂重新压紧安装，并用全新 Armaflex 保温层严密包覆防止屋顶热风干扰测量。',
        '复启全部 6 台 EC 风机并核查旋转方向与转速曲线，在 AK-PC 781A 上观察 P_gc、Tgc_out、HPV 与 FGPV 稳定收敛；核查 48 bar PSV 铅封完好无嘶嘶微漏。',
        '就 HPV 上游半堵高压滤网制定当晚 23:00 闭店低负荷隔离工单（或切至备用旁通回路）：执行高压段隔离时，仅从顶部气相口缓慢向安全通风高空泄压并严格控制管内压力维持在三相点 6 barg 以上，严禁液相直排结干冰，也严禁在两闭阀间封闭液态 CO₂；取出清洗滤网复装后，经 40 bar OFN 试漏、抽空至 < 400 microns 并用气相 CO₂ 预充破三相点（> 7 barg）后再液相平衡投运！',
        '在 AK-SM 800A 核实全部 12 台生鲜冷柜退出 Defrost Hold、分批有序化霜且柜温回归合格区间，最后将气冷器夏季高频冲洗纳入 PM 预防维保计划。',
      ],
      acceptanceData: [
        '屋顶气冷器端差验收：环境 29.0 °C，Tgc_out 实测 31.0 °C（端差 2.0 K，Sgc 读数 31.1 °C 零延迟）',
        '跨临界稳压验收：P_gc 稳态 76.8 barg（波动 < ±0.8 bar），HPV 平滑稳定在 48%~54% 开度（彻底告别 18%↔90% 猎振）',
        '闪发桶与旁通验收：Flash Tank 稳稳压在 36.8 barg（安全裕度 > 11 bar），FGPV 开度回落至 44%，48 bar PSV 铅封干燥无微漏',
        '卖场冷柜验收：MT 吸气稳守 27.0 barg（-8.0 °C），12 台生鲜柜全部自动解除 Defrost Hold 并恢复设定库温',
      ],
      nzJobSheetEn: `SIMPRO JOB CARD — NORTH SHORE SUPERMARKET (R744 CO2 TRANSCRITICAL BOOSTER RACK)
Asset: CO2 Transcritical Booster Pack (4x MT Bitzer / 2x LT Bitzer / Danfoss AK-PC 781A / CCMT HPV & FGPV)
Reported Fault: Flash Tank climbing to 45.2 barg (approaching 48 barg PSV), violent HPV hunting (18-90%), 12x MT cases stuck in Defrost Hold at 29°C summer ambient.

Safety & Diagnostics:
- Verified plantroom fixed CO2 monitor (<5000 ppm) and wore personal CO2 detector + cryo PPE. Observed strict R744 safety limits (triple point 4.17 barg / -56.6°C dry-ice hazard; >=130 bar rated tools only).
- Rooftop Gas Cooler inspection revealed ~75% fin face choked with pollen/construction dust; actual Tgc_out measured 38.0°C at 29.0°C ambient (9.0 K approach vs 2.0 K spec), driving optimal HP target to ~95.5 barg and massive flash gas surge saturating FGPV at 100%.
- Cross-checked AK-PC Sgc outlet probe: lagged -2.2 K (~45s response lag) due to dried thermal compound in thermowell, compounding HPV hunting; also detected 2.8 K ΔT across upstream HPV high-pressure strainer (CCMT 24 stepper coils tested healthy at 52.1/52.3 Ω).

Remedial Works & Verification:
1. Applied controlled emergency mist cooling to bring Flash Tank safely down from 45.2 to 39.4 barg immediately.
2. Isolated EC fans under LOTO and executed full counter-flow chemical & low-pressure wash of Gas Cooler coil.
3. Cleaned Sgc probe pocket, applied fresh thermal compound, re-insulated pipework; zero sensor lag confirmed.
4. Scheduled/executed controlled low-load isolation (vapour-bleed only, kept >6 barg above triple point during blowdown, vacuum <400 microns, vapour break >7 barg before liquid equalisation) to clear HPV upstream strainer.
5. Post-repair commissioning: Tgc_out 31.0°C (2.0 K approach), P_gc steady at 76.8 barg, HPV smooth at ~51%, Flash Tank rock-solid at 36.8 barg, FGPV settled to 44%. All 12 MT cases exited Defrost Hold cleanly. Recommended adding monthly summer gas cooler wash to PM schedule.`,
    },
    stage6PostMortem: {
      whatYouLearn: [
        '吃透跨临界 CO₂ 核心热力杠杆：Tgc_out 哪怕只多热 7 K（31→38 °C），闪发气量就足以把 FGPV 顶死 100% 并将 Flash Tank 推向泄压阀！',
        '学会看懂商超全局连锁报警：卖场 12 台冷柜卡死 Defrost Hold 并不是柜子全坏了，而是屋顶气冷器脏堵一路传导至 MT 吸气抬升触发的机架保护！',
        '刻入骨髓的 R744 安全红线：三相点 5.18 bar abs（4.17 barg / -56.6 °C）绝不可液态直排、绝不把液态 CO₂ 锁死在两阀之间、抽空后必先气态充注升破 7 barg 再液态充注！',
      ],
      rookieTrapToAvoid:
        '三大 CO₂ 禁忌：拿 60 bar 普通氟表去接 100 bar 高压管、见 Flash Tank 45 bar 就瞎开液阀放气结干冰、或者看 HPV 抖动就急着花大几千纽币换掉其实完全正常的 CCMT 步进阀！',
      gameRuleTakeaway:
        'R744 跨临界中压桶告急先奔屋顶量 Tgc 端差：洗净气冷器+校好出口探头就能消掉八成危情；牢记三相点 5.18 bar 绝对压力红线，永远敬畏高压 CO₂！',
    },
  },

  // =========================================================================
  // CASE-09: CN Food Plant Freezer Room — SH 22K / SC 8K / Drier ΔT 7.5K Frost
  // =========================================================================
  {
    id: 'case-09-freezer-drier-restriction',
    caseNo: 'CASE-09',
    title: '过热度 22K + 过冷度 8K + 视液镜狂冒泡：识破“脏堵伪装缺氟”经典杀局',
    subtitle: '食品中央厨房 -18 °C 冻库干燥过滤器出口结霜（ΔT 7.5 K）与盲目加氟排雷',
    family: 'coldchain',
    familyLabel: '商超冷链与跨临界 CO₂',
    region: 'CN',
    tier: 'Tier 2 优质区域工程商',
    difficulty: '中级实战 (85分必会)',
    provenance: '高保真行业综合实录（基于新西兰商超冷链 R744/HFC 一线排故规范与真实故障样本提炼）',
    equipment:
      '谷轮半封闭风冷压缩冷凝机组（R404A，-18 °C 冻库）+ Danfoss DML 163 液管干燥过滤器 + SGP 视液镜 + Danfoss TE 2 热力膨胀阀',
    siteContext:
      '苏州某连锁餐饮中央厨房 -18 °C 原料冷冻库，冬末清晨室外环境 +3.5 °C（屋顶冷凝机组无压力比例调速）。早 07:30 刚进一批 2 吨冻肉，3 小时过去库温却死卡在 -8.5 °C 拉不下来。厂里电工看见视液镜里气泡狂翻且低压偏低，差点直接拎起 R404A 钢瓶往里猛加雪种！',
    skillTags: [
      '压温热力与能量交叉验真',
      '机械阀件与管路阻力诊断',
      '充氮焊接与 500µm 深度抽空',
      '商超冷链控制时序排故',
    ],
    linkedKps: [
      'ref.sh-sc-matrix',
      'ref.txv-eev',
      'coldchain.coolroom-freezer',
      'craft.nitrogen-brazing',
      'craft.deep-vacuum',
      'craft.recovery-charging',
    ],
    stage1ClientCall: {
      callerRole: '食品加工厂设备科长（Plant Facility Supervisor）',
      rawComplaint:
        '“冷库降温慢得急死人，拉了三个小时还卡在 -8.5 °C！我们厂电工上去看了视液镜，里面全是白花花的气泡直冒，低压表也跌到 0.9 bar 了，肯定漏氟缺雪种了！你带两瓶 R404A 过来赶紧直接补满，中午这批肉要出库！”',
      hiddenNoiseWarning:
        '冷链维修界害惨最多新手的“视觉诈骗案”：低压低 + 视液镜冒泡 + 高过热度（22 K），在“缺氟”和“液管脏堵”上表象完全重合！如果你不测过冷度（SC = 8.0 K 偏高）也不摸干燥过滤器温差（ΔT = 7.5 K 且结白霜），听信甲方往里盲加 R404A，高压分分钟爆表跳机甚至损毁压缩机！',
    },
    stage2SiteSurvey: {
      safetyFirst:
        '立即口头叫停现场电工准备接瓶加氟的动作；评估后续动火银焊风险：冻库保温板多为聚氨酯（PU）夹芯板，焊花极易引燃内部保温层阴燃！必须提前申请动火作业许可（Hot Work Permit）、清理易燃物、铺设防火毯并配备 2 具干粉灭火器与专人看火；回收与充注 R404A 全程戴护目镜与防冻手套。',
      fiveSenses30s:
        '走到屋顶冷凝机组旁一眼便破案：液管干燥过滤器（位于视液镜上游）入口手摸微温（+6 °C），而过滤器出口螺母以及下游 10 cm 处的视液镜接头表面竟**凝结了一层清晰可见的白霜**！视液镜内气液两相剧烈翻滚，试湿环颜色已偏向黄绿（提示微水）；压缩机吸气腔壳体明显烫手，回气管干热无霜，运行电流低于额定值。',
      telemetry: [
        {
          label: '冷库库温（设定 -18.0 °C）',
          value: '-8.5 °C（3 小时下拉极慢，蒸发器供液饥饿）',
          normalRef: '-18.0 °C ± 1.0 K 稳定达温',
          status: 'alarm',
        },
        {
          label: '吸气压力 & 蒸发饱和温度（R404A）',
          value: '0.89 barg（SST = -32.0 °C）',
          normalRef: '1.39 barg（SST = -26.0 °C）',
          status: 'alarm',
        },
        {
          label: '吸气过热度（SH）',
          value: '22.0 K（吸气管 -10.0 °C 减 SST -32.0 °C — 严重偏高！）',
          normalRef: '5.0 ~ 8.0 K',
          status: 'alarm',
        },
        {
          label: '冷凝过冷度（SC，过滤器上游实测）',
          value: '8.0 K（高压 8.24 barg / CT +14.0 °C，滤前液管 +6.0 °C — 偏高！）',
          normalRef: '3.0 ~ 6.0 K（冬末 +3.5 °C 环境）',
          status: 'warn',
        },
        {
          label: '干燥过滤器前后温差（ΔT）& 视液镜',
          value: '入口 +6.0 °C → 出口 -1.5 °C（ΔT = 7.5 K，出口结白霜！视液镜剧烈冒泡）',
          normalRef: 'ΔT < 1.0 K（> 2.0 K 必堵），视液镜满液透明',
          status: 'alarm',
        },
      ],
    },
    stage3Hypothesis: {
      promptQuestion:
        '面对低压 0.89 bar、SH 22 K、视液镜狂冒泡，但滤前 SC 高达 8.0 K 且干燥过滤器出口结霜（ΔT = 7.5 K），你该怎么出第一招？',
      options: [
        {
          id: 'opt-a',
          text: '顺应“视液镜冒泡 = 缺氟”的经验公式，立刻液态补加 R404A，加到视液镜透明、吸气回升到 1.4 bar 为止。',
          isBestFirstMove: false,
          bossFeedback:
            '经典的“盲加氟酿大祸”！过冷度高达 8.0 K 证明冷凝器底部早已堆满排队的过冷液态冷媒，系统根本不缺氟！堵点横在干燥过滤器里，你硬往里灌雪种，不仅视液镜永远不会清澈，还会把冷凝压力顶爆跳高压保护，甚至在换完过滤器后因冷媒严重超充酿成液击！',
        },
        {
          id: 'opt-b',
          text: '立刻叫停加氟！依据九宫格“高 SH（22 K）+ 高 SC（8 K）”与过滤器 7.5 K 结霜温差定性为液管脏堵，执行冷媒回收、割管更换干燥过滤器并同步拆检 TXV 入口锥形滤网。',
          isBestFirstMove: true,
          bossFeedback:
            '稳准狠的热力学大宗师！一句话撕碎骗局：过滤器堵死后自己篡权变成了“第一级膨胀阀”，冷媒提前在这里闪发降温 7.5 K 到 -1.5 °C 结霜，冲到下游视液镜里全成了气泡！同时顺手查 TXV 入口滤网，彻底杜绝碎分子筛卡住膨胀阀的二次返工。',
        },
        {
          id: 'opt-c',
          text: '判断是 Danfoss TE 2 膨胀阀开度太小导致过热度 22 K，先用内六角大幅调大 TXV 调节杆增加供液。',
          isBestFirstMove: false,
          bossFeedback:
            '冤枉好人还毁掉出厂标定！上游干燥过滤器已经把液管卡成细流并提前闪发成气液两相，TXV 入口连纯液都吃不到，把调节杆拧飞了也供不出冷量！等后面清完堵，被你拧大的 TXV 会直接把液态冷媒倒灌进压缩机！',
        },
      ],
      bossMasterLogic:
        '永远牢记 **SH/SC 九宫格定诊铁律**：\n• **高 SH + 低 SC** = 缺冷媒（冷凝器里也没存货了）；\n• **高 SH + 高 SC** = 液管节流堵塞（冷媒全堵在冷凝器里排长队，过冷度被迫抬高，下游蒸发器饿得发慌！）。\n并且商超冷库中视液镜通常装在干燥过滤器**下游**——一旦过滤器半堵压降过大（ΔT > 2 K，本案高达 7.5 K 直跌至 -1.5 °C 结霜），纯液在过滤器里就提前闪发成气泡，把下游视液镜演成一出逼真的“缺氟冒泡”假戏！',
    },
    stage4Verification: [
      {
        stepNo: 1,
        instrument: 'Testo 115i 双通道贴壁温度夹',
        action: '用砂纸轻擦干燥过滤器上下游 30 mm 铜管表面，紧贴双探头连续读取 2 分钟稳态温差。',
        observedReading: '入口铜管 +6.0 °C，出口铜管 -1.5 °C，稳态 ΔT = 7.5 K（远超 2.0 K 报废红线），且出口低于 0 °C 冰点直接析出白霜。',
        deduction: '直接坐实干燥过滤器存在严重内部压降节流堵塞！',
      },
      {
        stepNo: 2,
        instrument: 'Testo 557s 数字歧管压力表（R404A 压温对照）',
        action: '同步核验冷凝压力、吸气压力与对应贴壁温度，计算完整过热度（SH）与滤前过冷度（SC）。',
        observedReading:
          '高压 8.24 barg（CT = +14.0 °C），滤前液管 +6.0 °C → SC = 8.0 K（偏高）；低压 0.89 barg（SST = -32.0 °C），蒸发器出口吸气管 -10.0 °C → SH = 22.0 K（严重偏高）。',
        deduction: '完整落入九宫格“高 SH + 高 SC”象限，100% 排除缺氟假象，力阻甲方错误加氟。',
      },
      {
        stepNo: 3,
        instrument: '视液镜湿度环目视 + 冷冻油酸度试纸快检',
        action: '核查 SGP 视液镜中心湿度指示环颜色，并在回收前从压缩机油口取微量 POE 油样做酸度检测。',
        observedReading: '视液镜湿度环由绿转偏黄绿（提示系统含微水）；POE 油清亮无焦味、酸度试纸呈中性合格。',
        deduction: '证实系统尚未酸化烧机，堵塞源为水分吸湿崩解的分子筛/脏污碎屑，必须换高效 100% 分子筛干燥过滤器并做深度抽空。',
      },
      {
        stepNo: 4,
        instrument: '回收后割管解剖 + Danfoss TE 2 阀芯拆检',
        action: '完整回收 R404A 后用割管器（禁用焊枪猛烤脏过滤器防爆/碳化！）切下旧过滤器，并拆出下游 TE 2 膨胀阀入口锥形滤网。',
        observedReading: '锯开旧过滤器见出口毡垫被黑色氧化皮与碎裂分子筛糊死；拆出 TE 2 入口锥形滤网发现约 40% 网孔同样粘满细黑碎屑！',
        deduction: '一举双清！若当时只换干燥过滤器没拆洗 TE 2 入口滤网，冷库最多恢复六成冷量，依然留有暗堵隐患。',
      },
    ],
    stage5RepairAndSignOff: {
      rootCauseFinal:
        '历史维修残留氧化皮与微水导致液管干燥过滤器内分子筛碎裂并糊死出口滤垫（形成 ΔT = 7.5 K 剧烈节流与出口结霜），连带下游 Danfoss TE 2 膨胀阀入口滤网积垢 40%，致使高压液态冷媒提前闪发冒泡、冷凝器过冷堆积（SC 8.0 K）而蒸发器严重饿氟（SH 22.0 K）。',
      partsAndTools: [
        '全新 Danfoss DML 163S（100% 分子筛 POE/HFC 专用大容积液管干燥过滤器）',
        'R404A 冷媒回收机 + 合格回收瓶 + 电子秤 + 冷媒专用割管器',
        '高纯氮气瓶（OFN）+ 减压微流量表 + 含银钎焊枪 + 防火毯与 2 具干粉灭火器',
        '双级真空泵 + 气门芯拆卸阀 + 数字微米计 + 高纯溶剂/氮气吹洗工具',
      ],
      repairSteps: [
        '电气 LOTO 断电验电，连接回收机完整回收系统 R404A 并称重记录总回收量（确认与铭牌额定充注量吻合，再次证明并不缺氟）。',
        '冻库外墙与 PU 板铺设防火毯专人看火；使用割管器干净切下堵塞的旧干燥过滤器（严禁明火猛烤积水积油的旧滤芯）；同步拆开 Danfoss TE 2 膨胀阀接头取出锥形滤网，以干净清洗剂加氮气反向彻底吹净复装。',
        '接入 0.2 bar 持续高纯氮气（OFN Purge），湿布包裹邻近视液镜玻璃与阀体，采用 15% 银焊条完成全新 Danfoss DML 163S 液管干燥过滤器充氮银焊。',
        '高纯氮气分级升压至 24 barg（肥皂水逐口查漏 + 30 分钟带温补保压零压降）。',
        '双级真空泵接大通径抽空管抽至 360 microns（< 500 µm），隔离保压 15 分钟衰减末值 410 microns（< 500 µm 彻底脱除系统微水）。',
        '电子秤液态定量回充合格 R404A（严禁气态充注防组分偏移）；开机满载拉温核对 SH、SC、过滤器 ΔT 与视液镜满液绿环，直至库温顺畅达 -18.0 °C。',
      ],
      acceptanceData: [
        '真空脱水验收：极限抽空 360 microns，15 min 衰减末值 410 microns（< 500 µm 彻底除湿）',
        '液管压降验收：新干燥过滤器入口 +11.2 °C → 出口 +11.0 °C（ΔT = 0.2 K，结霜彻底消失），视液镜满液透明且湿敏环转正绿',
        '热力九宫格回归正常：高压 8.80 barg（CT +16.0 °C）→ SC = 4.8 K；吸气 1.39 barg（SST -26.0 °C）、吸气管 -19.5 °C → SH = 6.5 K',
        '拉温达标验收：库温在 55 分钟内从 -8.5 °C 凌厉下拉至 -18.0 °C 自动达温停机，压缩机电流与吸气壳温恢复正常',
      ],
      nzJobSheetEn: `SIMPRO-FORMAT SERVICE REPORT — COMMERCIAL FOOD PLANT FREEZER ROOM (-18°C)
Asset: Copeland Semi-Hermetic Condensing Unit (R404A / Danfoss DML 163 Drier / TE 2 TXV)
Reported Fault: Freezer stuck at -8.5°C with slow pull-down; site electrician reported flashing sight glass & low suction, requesting refrigerant top-up.

Inspection & Thermodynamic Diagnostics:
- Halted unnecessary refrigerant charging immediately after full SH/SC verification:
  * Suction: 0.89 barg (SST -32.0°C), suction line -10.0°C -> Superheat = 22.0 K (HIGH).
  * Discharge: 8.24 barg (CT +14.0°C at +3.5°C winter ambient), liquid before drier +6.0°C -> Subcooling = 8.0 K (HIGH).
  * Liquid-line filter drier ΔT: +6.0°C in / -1.5°C out (ΔT = 7.5 K) with visible white frost forming on drier outlet and heavy vapour flashing in downstream sight glass.
- High SH + High SC + 7.5 K drier ΔT confirmed severe liquid-line restriction (not undercharge). Sight glass moisture ring indicated moisture ingress; POE oil acid test passed neutral.

Remedial Works Completed:
1. Applied LOTO and hot-work precautions around PU coldroom panels; recovered R404A cleanly to certified cylinder (recovered weight matched nameplate charge).
2. Cut out restricted filter drier (no torch removal) and inspected Danfoss TE 2 inlet cone strainer — cleared ~40% scale/desiccant grit from TXV screen.
3. Brazed in new Danfoss DML 163S (100% molecular sieve) filter drier under continuous 0.2 bar OFN purge.
4. Pressure tested with OFN to 24 barg (30-min hold, leak-free); pulled deep vacuum to 360 microns with 15-min isolation decay holding at 410 microns.
5. Weighed in liquid R404A by electronic scale. Post-repair verification: drier ΔT = 0.2 K, crystal-clear green sight glass, SH = 6.5 K, SC = 4.8 K. Freezer pulled down smoothly to -18.0°C.`,
    },
    stage6PostMortem: {
      whatYouLearn: [
        '彻底根治“视液镜冒泡 = 缺氟”的初级误区：视液镜永远装在干燥过滤器后面，过滤器一堵就提前节流闪发气泡，必须用“SC 过冷度 + 过滤器 ΔT”双证验真！',
        '牢记 SH/SC 九宫格黄金口诀：高 SH + 低 SC 才是缺氟；高 SH + 高 SC 铁定是节流脏堵！',
        '养成“换堵过滤器必查 TXV 入口锥形滤网”的闭环洁癖：碎裂的分子筛和氧化皮常常顺流卡在膨胀阀入口，不一起清干净冷量永远打七折。',
        '工艺细节决定成败：拆堵塞/含水旧过滤器必须用割管器（防止明火把湿分子筛与残油烤爆或烧炭进管路），焊新件全程通 OFN 氮气，抽空压死 < 500 microns！',
      ],
      rookieTrapToAvoid:
        '现场最惨烈的翻车就是听信客户“你看镜子冒泡快加氟”的催促，没量过冷度也没摸过滤器温差就直接灌雪种——最后高压爆表、浪费冷媒、还得花双倍时间全回收重干！',
      gameRuleTakeaway:
        '见到视液镜冒泡手先别碰钢瓶：先算 SC 过冷度，再夹过滤器 ΔT！高 SH 配高 SC 是堵不是缺，拆完滤芯顺手必查 TXV 入口网！',
    },
  },

  // =========================================================================
  // CASE-10: NZ Bitzer Parallel Rack — Comp #1 OPS Empty vs Comp #2 Overfilled
  // =========================================================================
  {
    id: 'case-10-bitzer-rack-ops-oil-reg',
    caseNo: 'CASE-10',
    title: '比泽尔并联机架“旱涝两重天”：1 号空油跳 OPS、2 号满油淹镜的油路拆解',
    subtitle: '新西兰商超 3 机头并联机架机械油位调节器卡死与低负荷立管回油复核',
    family: 'coldchain',
    familyLabel: '商超冷链与跨临界 CO₂',
    region: 'NZ',
    tier: 'Tier 2 优质区域工程商',
    difficulty: '大型综合 (100%+ 进阶)',
    provenance: '高保真行业综合实录（基于新西兰商超冷链 R744/HFC 一线排故规范与真实故障样本提炼）',
    equipment:
      '3 台 Bitzer Ecoline 4DES-7Y 半封闭活塞并联机架（R448A 中温商超系统，Bitzer Delta-P II 电子油压差保护 OPS + 高效聚结式油分离器 + 低压储油器/OPR 压差阀 + 3 套机械浮球/TraxOil 油位调节器）',
    siteContext:
      '新西兰区域连锁超市中温并联冷链机架（供应卖场奶制品与蔬果冷柜）。周日凌晨低负荷时段运行后，1 号主压缩机报油压差保护（OPS / Delta-P II）锁定停机；值班人员擅自强按两次复位均在 90 秒后再次跳机。现仅靠 2、3 号机苦撑，午间卖场冷柜温度开始上浮。',
    skillTags: [
      '压温热力与能量交叉验真',
      '商超冷链控制时序排故',
      '机械阀件与管路阻力诊断',
      '充氮焊接与 500µm 深度抽空',
      '安全隔离 LOTO 与合规作业',
      '新西兰 Simpro 英文工单交付',
    ],
    linkedKps: [
      'coldchain.parallel-racks',
      'ref.oil-return',
      'safe.loto',
      'craft.deep-vacuum',
    ],
    stage1ClientCall: {
      callerRole: '连锁超市设施维护协调员（Store Facilities Coordinator）',
      rawComplaint:
        '“1 号比泽尔机头昨晚跳了油压保护（OPS），我们值班的早上按了两次 Reset，每次撑不到两分钟又红灯锁死了！我趴在视油镜前看了，1 号机里一滴油都没有，肯定是跑油缺油了！你带一桶 POE 油过来赶紧往 1 号机泵 2 升进去就能开起来吧？”',
      hiddenNoiseWarning:
        '并联机架排故头号大忌——**只看报错的那一台视油镜就盲目加油**！如果 1 号机空油的同时 2 号机却满油淹顶、储油器还有 65% 油位，证明系统总油量根本不缺，而是油分配调节器“一堵一漏”！此时硬灌 2 升油等于亲手喂给 2 号机一场致命的油击（Oil Slugging）断阀片大修！',
    },
    stage2SiteSurvey: {
      safetyFirst:
        '并联机架其余 2/3 号机仍在自动加卸载运行：严禁在未隔离前触碰 1 号机曲轴箱电加热带或排气管！先在机架控制器将 1 号机打至 OFF 锁定禁用，对其独立主断路器挂个人 LOTO 锁并做 Prove-Test-Prove 三步验电；拆卸油位调节器法兰前必须彻底关闭 1 号机吸排气截止阀与供油截止阀并确认曲轴箱表压已泄放回收至 0 barg，严防带压喷油伤眼！',
      fiveSenses30s:
        '蹲在三台比泽尔压缩机前一字排开同时看三块视油镜——瞬间破译全局：1 号机曲轴箱视油镜彻底干空（0%），Bitzer Delta-P II 红色报警 LED 长亮锁定；紧邻的 2 号机视油镜却被翻泡浑浊的 POE 油完全淹过顶部（100% 满溢！）；3 号机油位安稳停在 1/2 中线。手背顺藤摸瓜：油分离器底部回油铜管烫手温热（+52.4 °C，油分正欢快往储油器回油）；低压储油器视镜液位 65% 饱满；而供往 1 号机油位调节器的细供油管阀前微温、进曲轴箱阀体后却一片冰凉！',
      telemetry: [
        {
          label: '1 号机油压差（Delta-P II 实测）',
          value: '油泵 3.1 barg - 吸气 2.8 barg = 净压差 0.3 bar（90 s 锁定跳机！）',
          normalRef: '净压差 1.5 ~ 3.5 bar（Delta-P II 动作线 < 0.65 bar / 90 s）',
          status: 'alarm',
        },
        {
          label: '三台压缩机视油镜横向对比',
          value: '1 号机 0% 空镜 | 2 号机 100% 淹顶起泡 | 3 号机 50% 正常',
          normalRef: '所有运行机头稳控在 1/2 ~ 2/3 液位',
          status: 'alarm',
        },
        {
          label: '储油器（Oil Reservoir）压力与液位',
          value: '4.2 barg（超吸气 1.4 bar）/ 储油器液位 65%',
          normalRef: 'OPR 压差高于吸气 1.0 ~ 1.5 bar / 液位 40%~75%',
          status: 'normal',
        },
        {
          label: '油分离器（Oil Separator）回油管温度',
          value: '+52.4 °C（对应排气温 +68.0 °C，持续温热流动）',
          normalRef: '温热低于排气温 10~20 K，证明油分浮球回油通畅',
          status: 'normal',
        },
        {
          label: '吸气立管 P 弯与夜间低负荷回油设置',
          value: '立管 P 弯无堵塞，但控制器夜间强制提频回油（Oil Return Boost）处于 OFF！',
          normalRef: '垂直立管气速 ≥ 7.5~8.0 m/s 或定时开启强制回油扫管',
          status: 'warn',
        },
      ],
    },
    stage3Hypothesis: {
      promptQuestion:
        '1 号机干空跳 OPS、2 号机却满油淹镜冒泡，而 3 号机、油分离器与储油器全都健康。绝对不能盲目加油！你第一步该怎么切入？',
      options: [
        {
          id: 'opt-a',
          text: '先用手动油泵往 1 号机曲轴箱打 2 升 POE 32 油，按下 Delta-P II 复位键把 1 号机先开起来稳住超市冷柜温度。',
          isBestFirstMove: false,
          bossFeedback:
            '新手最容易干的毁机操作！2 号机早已淹顶起泡、储油器里存着 65% 的油，系统压根不缺油！你给 1 号机强行灌 2 升油不修堵塞的进油阀，半小时后 1 号机油抽空继续干磨跳 OPS，而系统总油量严重超标最终会把 2 号机曲轴油击打废、还把蒸发器内壁糊满油膜！',
        },
        {
          id: 'opt-b',
          text: '按并联油路“三级瀑布”定位：确认油分离器回油温热与储油器压差（1.4 bar）正常后，直切末端故障——隔离拆检 1 号机卡死的机械油位调节器/进油微滤网，并同步排查 2 号机油位调节器内漏常开与夜间吸气立管回油策略。',
          isBestFirstMove: true,
          bossFeedback:
            '20 年商超并联大机架总监的黄金视野！前两级供油源（油分+储油器）经手摸压测双证无罪，三台机头却出现“一旱一涝一正常”的极端割裂，铁定是末端油位调节器一个卡死关门（1 号）、一个内漏常开（2 号）！同时顺查吸气立管 P 弯与低负荷回油提频，根治后患！',
        },
        {
          id: 'opt-c',
          text: '认为 1 号机内置机械油泵坏了或 Delta-P II 压差开关误报警，先拆换 Delta-P II 开关模块，不行再把压缩机吊下来大修油泵。',
          isBestFirstMove: false,
          bossFeedback:
            '冤枉救命恩人！视油镜都干得一滴油不剩了，油泵吸进去的只有冷媒蒸气，神仙油泵也打不出 0.65 bar 净油压！Delta-P II 连续两次 90 秒果断锁定恰恰保住了你这台几万块的比泽尔曲轴没抱死烧瓦！',
        },
      ],
      bossMasterLogic:
        '商超并联机架油路排故牢记 **“三级瀑布审计法”**：\n1. **第一级（油分离器）**：摸底部回油铜管是否持续温热（低于排气温 10~20 K），判断油分浮球有没有卡死不回油；\n2. **第二级（低压储油器 + OPR 压差阀）**：看储油器液位（40%~75%）并测压差（储油器压力比吸气总管高 1.0~1.5 bar），确认公共油源有粮又有劲；\n3. **第三级（各机头油位调节器）**：若前两级健康却出现“1 号空、2 号满、3 号稳”的分化，99% 是 1 号机调节器进油微滤网/浮球针阀被油泥卡死关闭、2 号机调节器阀座磨损内漏常开！切记严禁反复按 Delta-P II Reset，每次无油硬启都在疯狂拉伤曲轴连杆瓦！',
    },
    stage4Verification: [
      {
        stepNo: 1,
        instrument: 'Testo 557s 压力表 + 贴壁测温探头（油路公共上游）',
        action: '测量低压储油器顶阀压力与吸气总管压力差值，同步实测油分离器浮球回油铜管表面温度与排气总管温差。',
        observedReading: '储油器 4.2 barg vs 吸气总管 2.8 barg（OPR 压差稳守 1.4 bar）；储油器液位 65%；油分离器回油管 +52.4 °C（排气 +68.0 °C），回油温热持续。',
        deduction: '彻底宣告第一级（油分离器）与第二级（储油器及 OPR 压差阀）无罪，锁定矛盾就在末端单机油位调节器！',
      },
      {
        stepNo: 2,
        instrument: 'LOTO 机械隔离 + 1 号机油位调节器解体检查',
        action: '保持 2/3 号机在线维持卖场制冷，对 1 号机执行 LOTO 并关闭吸排气与进油角阀，回收曲轴箱压力至 0 barg 后拆下三螺栓机械浮球油位调节器。',
        observedReading: '拆开即见调节器进油口铜网滤芯 95% 被深褐色 POE 漆膜油泥与微细杂物死死堵住，且浮球驱动针阀在阀座内完全发卡咬死在关闭位！',
        deduction: '100% 坐实 1 号机饿油跳 OPS 真凶，同时证实 1 号机油泵与曲轴箱底部未见金属铁屑（Delta-P II 保护及时，油泵与轴瓦逃过一劫！）。',
      },
      {
        stepNo: 3,
        instrument: '2 号机油位调节器保压台架盲测（2 bar OFN）',
        action: '待 1 号机修复投运接班后，按同样隔离规范将淹顶起泡的 2 号机隔离拆下其油位调节器，接入 2.0 bar 减压氮气手动抬起浮球至上限测试密封性。',
        observedReading: '即使将浮球顶死在满液位上限，调节器针阀仍持续向曲轴箱侧“嘶嘶”泄气内漏，放大镜下见阀座橡胶密封圈老化起沟槽！',
        deduction: '100% 坐实 2 号机满油淹镜元凶：1.4 bar 的储油器压力透过漏水般的针阀不断往 2 号机硬灌冷冻油！',
      },
      {
        stepNo: 4,
        instrument: '吸气立管现场巡检 + 机架控制器参数审计',
        action: '沿后仓巡查中温冷柜回气立管底部 P 型存油弯坡度与管径，并核查机架控制器夜间低负荷回油提频策略。',
        observedReading: '立管 P 弯尺寸合规无塌陷积液，但夜间单台机低频运行时立管垂直气速偏低（估算约 4.2 m/s < 7.5 m/s 下限），且控制器“Oil Return Boost（定时强制提频扫油）”竟处于关闭状态！',
        deduction: '消除二阶隐患：夜间低负荷管内滞油会加剧早高峰瞬间回油冲击，开启定时强制回油扫管后可长治久安。',
      },
    ],
    stage5RepairAndSignOff: {
      rootCauseFinal:
        '并联机架末端油分配严重失衡：① 1 号比泽尔压缩机机械浮球油位调节器进油滤网 95% 堵死且针阀卡闭，造成曲轴箱供油中断、净油压跌至 0.3 bar 触发 Delta-P II（OPS）锁定；② 2 号机油位调节器阀座老化内漏常开导致曲轴箱满油淹镜起泡；③ 机架油总管主滤芯久未更换且控制器夜间强制回油提频（Oil Return Boost）未启用。',
      partsAndTools: [
        '2 套全新原厂机械浮球油位调节器或升级版电子油位调节器（Alco TraxOil OM3 + 配套 3 螺栓比泽尔法兰垫片）',
        '全新油分配总管 10 微米可换式油滤芯（Oil Filter Cartridge，防止上游油泥再次堵死调节器）',
        '全新密封未开封 Bitzer BSE32 POE 冷冻油（仅作微量补齐）+ 手动密闭注油泵 + 废油洁净收集瓶',
        'LOTO 挂锁与验电笔、冷媒回收机、双级真空泵 + 数字微米计、扭矩扳手与油压测试表',
      ],
      repairSteps: [
        '执行交替不停店抢修策略：先隔离并 LOTO 锁定 1 号机（2、3 号机保持在线维持卖场冷柜供电），回收 1 号机腔内冷媒至 0 barg，拆除报废的 1 号机调节器，清洁视镜法兰面，换装全新油位调节器（或升级 TraxOil OM3）并按对角扭矩紧固新 O 形圈。',
        '顺手确认 1 号机曲轴箱底部无金属屑磨损后，通过密闭油泵仅注入适量新鲜 Bitzer BSE32 POE 油至视油镜 1/2 刻度线（严禁过量！），将 1 号机独立抽空至 380 microns（15 min 衰减 < 450 µm），微开吸气截止阀缓慢均压并开启排气阀，复电投运验证 1 号机稳定建立 2.4 bar 净油压差。',
        '待 1 号机稳健接班后，隔离并 LOTO 锁定 2 号机：先将曲轴箱内过量起泡的约 1.1 L 多余冷冻油缓慢安全排入洁净废油瓶（严禁将起泡可疑旧油倒回新瓶！），将液位回调至 1/2 视油镜，更换密封失效的 2 号机油位调节器；同步隔离更换公共油总管 10 µm 油滤芯。',
        '对 2 号机及油滤筒同样执行 < 400 microns 深度抽空与衰减验收后均压复机，确认全部 3 台压缩机满载运行。',
        '在机架控制器启用夜间低负荷强制回油扫管程序（每 4 小时强制升频/双机高流速扫管 15 分钟，保证吸气立管垂直流速 > 8.0 m/s），并向超市设施部书面警示：今后跳 OPS 严禁值班人员盲按 Reset 超过一次！',
      ],
      acceptanceData: [
        '油压差（OPS）验收：1 号机油泵 5.2 barg - 吸气 2.8 barg = 净油压差 2.4 bar（远超 0.65 bar 动作线，稳居 1.5~3.5 bar 黄金区），2/3 号机净油压差均在 2.3~2.5 bar',
        '三机头均油验收：满载联运 45 分钟后，1/2/3 号机曲轴箱视油镜液位全部平稳锁定在 1/2 ~ 2/3 清晰无泡沫状态',
        '上游油源验收：油分离器回油管稳定 +53 °C 温热，储油器液位稳于 55%、压差稳于 1.4 bar',
        '工艺与预防验收：单机隔离抽空均 < 400 microns 且 15 min 衰减合格，已换油总管 10 µm 滤芯并激活夜间强制回油扫管',
      ],
      nzJobSheetEn: `SIMPRO JOB CARD — SUPERMARKET MT PARALLEL RACK (3x BITZER 4DES-7Y / R448A)
Asset: MT Parallel Refrigeration Rack (3x Bitzer Semi-Hermetic / Delta-P II OPS / Low-Pressure Oil Management)
Reported Fault: Compressor #1 locked out on Oil Pressure Safety (OPS) with empty oil sight glass; site staff reset twice (tripped again in 90s) and requested adding 2L POE oil.

Inspection & Oil-Waterfall Diagnostics:
- Advised against adding oil immediately after comparing all 3 sight glasses:
  * Comp #1: 0% EMPTY (Delta-P II net oil ΔP = 0.3 bar, tripped <0.65 bar / 90s).
  * Comp #2: 100% OVERFILLED & foaming above top of sight glass.
  * Comp #3: 50% normal.
- Verified healthy upstream oil supply: Oil Separator float return line warm (+52.4°C vs +68.0°C discharge), Oil Reservoir 65% full at 4.2 barg (1.4 bar differential above 2.8 barg suction header via OPR valve).
- Sequentially isolated Comp #1 under LOTO (keeping store online on #2/#3), recovered crankcase to 0 barg, and removed mechanical oil level regulator: inlet mesh strainer 95% blocked with POE varnish/debris and float needle seized CLOSED.
- Bench-tested Comp #2 oil level regulator under 2 bar OFN: float needle passing continuously even at full upper stop due to scored elastomer seat — causing severe overfilling of Comp #2.
- Audited back-of-house suction riser P-trap (physically clear) and rack controller: overnight Oil Return Boost was disabled, risking low vertical gas velocity (~4.2 m/s) during single-compressor night load.

Remedial Works & Sign-Off:
1. Replaced faulty oil level regulators on Comp #1 and Comp #2 (upgraded/OEM matched with new 3-bolt gaskets) and replaced common 10-micron oil manifold filter cartridge.
2. Drained ~1.1 L excess foaming oil from Comp #2 safely; topped up Comp #1 via sealed pump with fresh Bitzer BSE32 POE oil to 1/2 sight glass.
3. Evacuated isolated crankcases/oil filter to <400 microns with 15-min decay test passing prior to slow suction equalisation.
4. Enabled rack controller overnight Oil Return Boost (15-min high-velocity sweep every 4 hrs).
5. Verified 45-min multi-compressor run: Comp #1 net oil ΔP steady at 2.4 bar (5.2 - 2.8 barg); all 3 sight glasses holding steady at 1/2–2/3 clear. Briefed facilities team never to repeatedly reset OPS lockouts without checking sight glasses.`,
    },
    stage6PostMortem: {
      whatYouLearn: [
        '建立并联机架油路“三级瀑布”排故心法：先摸油分回油管温热 → 再查储油器液位与 OPR 压差（1.0~1.5 bar）→ 最后横向对比所有压缩机视油镜直锁末端油位调节器！',
        '深刻警惕“过量油击（Overfill Oil Slugging）”与“缺油干磨”同样致命：2 号机满油淹顶起泡绝不能视而不见，必须同步治理内漏针阀并排出多余发泡油。',
        '学会在不让商超停店的前提下“交替隔离抢修”单台压缩机与油滤芯，并将低负荷夜间吸气立管流速与强制扫油参数纳入最终闭环。',
      ],
      rookieTrapToAvoid:
        '两大杀机级错误：第一，见 1 号机跳 OPS 就连按好几次 Reset（每次干磨 90 秒都是在拿砂纸磨比泽尔曲轴连杆瓦！）；第二，不看 2、3 号机视油镜就往 1 号机瞎灌 2 升 POE 油，直接制造全机架过量油击！',
      gameRuleTakeaway:
        '并联机架跳油压（OPS），先蹲下来把所有机头视油镜排排看齐：一台旱死一台涝死就是调节器病，绝不盲目加油、绝不连按复位磨烂曲轴！',
    },
  },
];
