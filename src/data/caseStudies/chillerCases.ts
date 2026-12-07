import type { FieldCaseStudy } from './types';

const PROVENANCE_CHILLER =
  '高保真行业综合实录（基于开利原厂排故指南与中外商业冷站高频实案提炼）';

export const CHILLER_CASES: FieldCaseStudy[] = [
  // =========================================================================
  // CASE-01: CN | Tier 1 | 中级实战 — 开利 19XR/30XW 冷凝高压跳机 & 趋近温差 8.6K 拆穿铜管结垢
  // =========================================================================
  {
    id: 'case-01-chiller-condenser-scaling',
    caseNo: 'CASE-01',
    title: '冷却出水摸着挺凉却天天跳高压？8.6K 趋近温差一刀拆穿“假冷媒过多”',
    subtitle: '开利 19XR/30XW 水冷机午后高频跳高压（10037）— 铜管重度结垢 vs 物业瞎猜“加多了氟要放气”',
    family: 'chiller',
    familyLabel: '水冷离心/螺杆冷机 & 冷冻站',
    region: 'CN',
    tier: 'Tier 1 原厂/大型承包商',
    difficulty: '中级实战 (85分必会)',
    provenance: PROVENANCE_CHILLER,
    equipment: 'Carrier 19XR 650RT 水冷离心机（配 30XW 备机群控，冷媒 R134a，TouchPilot 控制屏）',
    siteContext: '华东某甲级写字楼地下三层冷冻站，7 月梅雨后持续 38°C 高温，冷却水系统已连续运行 22 个月未做冷凝器通炮清洗，水处理加药间药桶空置 3 周。',
    skillTags: ['趋近温差诊断', '开利原厂排故', '凶手vs替罪羊', '水侧压差与流量', 'LOTO安全隔离'],
    linkedKps: [
      'chiller.approach-temp',
      'chiller.centrifugal-maglev',
      'chiller.oem-alarms',
      'chiller.hydronics-flow',
      'mind.murderer-vs-victim',
    ],

    stage1ClientCall: {
      callerRole: '写字楼物业工程部主管（焦急来电，已带值班电工自己鼓捣了一上午）',
      rawComplaint:
        '“王工快救命！2# 开利离心机一到下午两点满负荷就跳高压报警（10037 / High Condenser Pressure），刚才我摸了冷凝器冷却水出水管，才 33 度多，水凉得很、一点都不烫！我们老电工说这肯定不是冷却塔的事，八成是上个月保养补 R134a 补太多了，或者里面压力高憋住了，让我们赶紧架回收机放掉二三十公斤冷媒降降压，您过来顺便帮我们放一下！”',
      hiddenNoiseWarning:
        '典型“手感误判 + 盲目放氟”致命噪音！冷却水出水仅 33.8°C 摸着偏凉，绝不代表冷凝器换热好——恰恰相反，热量传不进水里时，水才会“白走一趟摸着发凉”而冷媒侧被活活憋爆！绝不能听信甲方去放氟，必须第一时间查报警快照与冷凝趋近温差（Approach）。',
    },

    stage2SiteSurvey: {
      safetyFirst:
        '进入机房前先核对高压跳机快照（严禁盲目连按 Manual Reset 强启防离心机高频喘振扫膛！）；机械端盖拆卸通炮与酸洗作业前，必须执行 LOTO 锁死冷机主断路器与冷却水泵电源，关闭冷凝器进出水隔离蝶阀并打开高点放气阀与底部泄水阀彻底泄压排空，严防热水喷溅烫伤；酸洗佩戴耐酸护目镜、防酸手套与防毒面具，保持机房强制排风开启。',
      fiveSenses30s:
        '【30 秒五感扫描】冷机此时被人工降载运行在 72% 负荷硬撑：耳听离心机导叶高频轻微嘶鸣、已逼近高压限载区；手背轻触冷凝器进水管（微温约 31°C）与出水管（仅 33.8°C，温差小到反常），但手靠近压缩机排气管却热浪扑面烫得缩手；抬头扫一眼水处理加药装置——缓蚀阻垢剂计量泵干抽空转、桶底早已见底，冷却水取样杯里水色浑浊发黄且漂浮藻类絮状物。',
      telemetry: [
        {
          label: '冷媒冷凝饱和温度 SCT（实测高压 10.24 barG 换算）',
          value: '42.4°C（14:15 峰值跳机快照 12.88 barG / 51.0°C）',
          normalRef: '36.0 ~ 39.5°C（满载 R134a 对应 8.1 ~ 9.0 barG）',
          status: 'alarm',
        },
        {
          label: '冷却水进 / 出水温度（实测插针表复核）',
          value: '进 31.1°C → 出 33.8°C（水侧温差 ΔT = 2.7 K）',
          normalRef: '进 31~32°C → 出 36~37°C（满载 ΔT = 4.5 ~ 5.5 K）',
          status: 'warn',
        },
        {
          label: '冷凝趋近温差 Condenser Approach（SCT − T_cw_out）',
          value: '8.6 K（42.4°C − 33.8°C）',
          normalRef: '1.5 ~ 3.0 K（≥ 4.5 K 必须安排清洗）',
          status: 'alarm',
        },
        {
          label: '冷凝器水侧进出压降 ΔP（单表轮测扣静压差）',
          value: '66.5 kPa（额定 ΔP0 = 52 kPa @ 420 m³/h）',
          normalRef: '48 ~ 56 kPa（洁净管束设计水阻）',
          status: 'warn',
        },
        {
          label: '冷却水泵运行电流（钳表复核）与过冷度',
          value: '82.4 A（额定 86 A，流量接近正常）；过冷度 4.1 K',
          normalRef: '80 ~ 86 A；过冷度 3.0 ~ 5.0 K（冷媒量正常）',
          status: 'normal',
        },
      ],
    },

    stage3Hypothesis: {
      promptQuestion:
        '现场 72% 负荷下冷却水出水仅 33.8°C（温差 2.7 K），冷媒冷凝饱和温度却飙到 42.4°C（Approach 高达 8.6 K），且冷凝器水阻比样本偏高 14.5 kPa。物业催着你放氟，你的第一个核心动作是什么？',
      options: [
        {
          id: 'A',
          text: '顺着物业意思接回收机先放掉 20 kg R134a，看高压能不能降到 9.5 barG 以下，让写字楼先熬过下午高峰。',
          isBestFirstMove: false,
          bossFeedback:
            '绝对自杀式瞎操作！过冷度实测仅 4.1 K（完全正常，甚至连偏高都没有），根本不是冷媒加多！盲目放氟不仅解不了 8.6 K 的换热热阻，还会让蒸发器满液液位暴跌、吸气过热度飙升、蒸发趋近温差恶化甚至引发离心机低压喘振，等于把原本正常的冷媒系统亲手毁了，还得自掏腰包赔几万元 R134a！',
        },
        {
          id: 'B',
          text: '严词拒绝放氟！先用校准数字表复核水温与冷媒压力排除传感器漂移，再停压机不停水泵做“均温静置饱和压校验”排除不凝性气体（空气），确认无气阻后直接定性为冷凝器铜管重度结垢脏堵，立项拆端盖机械通炮 + 化学清洗。',
          isBestFirstMove: true,
          bossFeedback:
            '标准 Tier 1 原厂服务总监手法！2×2 诊断矩阵里“水侧温差偏小（2.7 K）+ 趋近温差暴涨（8.6 K）”只有两个真凶：铜管结垢脏堵，或冷凝器顶部混入不凝性气体。先做独立仪表核准 + 静置均温校验 100% 剔除“假结垢李鬼（空气）”，一锤定音再拆几十颗螺丝的水室端盖，零返工、零扯皮！',
        },
        {
          id: 'C',
          text: '水侧温差只有 2.7 K，说明冷却塔散热不行或者冷却泵缺水，直接把冷却塔风机超频到 55 Hz 并且把高压保护上限调高 1.5 bar 先顶着。',
          isBestFirstMove: false,
          bossFeedback:
            '概念全反且触犯安全红线！第一，冷却水进水 31.1°C（华东 38°C 盛夏湿球 28°C 下塔逼近仅 3.1 K），冷却塔干得非常漂亮；第二，水泵缺水会让水侧 ΔT 拉大到 8~10 K、Approach 保持正常，而不是 ΔT 偏小 + Approach 8.6 K；第三，擅自把 VFD 超频到 55 Hz 会按立方律让电机超载 1.33 倍烧毁，调高高压保护更是直接找炸！',
        },
      ],
      bossMasterLogic:
        '遇到冷凝高压先算两个数、套进 2×2 矩阵：水侧温差 ΔT_cw = 2.7 K（水没吸到多少热，摸着反而挺凉），而冷凝趋近 Approach = SCT − T_cw_out = 42.4 − 33.8 = 8.6 K（远超 3.0 K 红线）——这说明冷媒和水之间隔了一层厚厚的“隔热棉被”！唯一要和结垢二选一排除的“李鬼”是不凝性气体（空气）及传感器漂移：核准探头并做 2 小时停机水循环均温 PT 对比，只要均温压力与饱和表吻合，100% 铁案如山是铜管结垢，拆端盖必见厚泥厚垢！',
    },

    stage4Verification: [
      {
        stepNo: 1,
        instrument: 'Testo 557s 数字冷媒表组 + 校准插针式数字温度计（同表插 Binder 测温嘴）',
        action:
          '将数字压力表接入冷凝器高压检修口，用同一支经校准的插针温度计依次插入冷凝器进、出水 Binder 测试嘴，交叉核对 TouchPilot 屏幕读数，消除冷机 NTC 探头或压力变送器零点漂移误导。',
        observedReading:
          '冷凝压力实测 10.24 barG（R134a 饱和温度 SCT = 42.4°C，与屏幕差 0.1°C）；进水 31.1°C、出水 33.8°C（实测 Approach = 8.6 K，完全真实）。',
        deduction:
          '彻底排除传感器漂移假报警，确认冷凝器真实存在高达 8.6 K 的致命传热热阻。',
      },
      {
        stepNo: 2,
        instrument: 'Testo 557s 数字压力表 + 冷媒 R134a 饱和 P-T 对照（静置均温法）',
        action:
          '夜间停机（保持 2# 冷却水泵持续循环 2 小时使整机冷媒与水充分均温），对比冷凝器实测静压对应的饱和温度与实时冷却水均温，排查是否因负压/维修混入不凝性气体（空气）。',
        observedReading:
          '冷却水均温稳定在 30.5°C；冷凝器静压实测 7.24 barG，查 R134a 饱和表对应 30.5°C（偏差仅 0.0°C，远低于 >1.5°C 混气红线）。',
        deduction:
          '100% 排除不凝性气体干扰！同时静态视液镜与满载过冷度 4.1 K 彻底粉碎物业“加氟过多”的伪命题。',
      },
      {
        stepNo: 3,
        instrument: '高精度数字压差计（单表轮测法）+ 端盖吊装开盖直视检查',
        action:
          '先复测冷凝器水阻 ΔP（66.5 kPa > 样本 52 kPa）及泵前 Y 型过滤器前后压差（28 kPa 偏堵）；随后 LOTO 泄压排水，使用手拉葫芦安全吊开冷凝器前后端盖并抽检管束内壁。',
        observedReading:
          '管板表面覆盖厚达 4 mm 的黄褐色生物藻泥与铁锈壳，约 18% 换热铜管口被脱落垢片半堵；用通炮毛刷试探管内，拉出大量灰白色坚硬碳酸钙水垢碎屑（垢厚约 0.9~1.2 mm）。',
        deduction:
          '真凶落网：水处理药剂断供 + 22 个月未通炮导致冷凝器强化铜管结满碳酸钙硬垢与生物粘泥，隔热热阻把冷凝饱和温度顶高 6.4 K，午后高负荷直接触发 10037 高压跳机。',
      },
    ],

    stage5RepairAndSignOff: {
      rootCauseFinal:
        '冷却水系统长期缺失缓蚀阻垢剂加药且连续 22 个月未做冷凝器清洗，导致开利 19XR 冷凝器铜管内壁结满 0.9~1.2 mm 碳酸钙硬垢并夹杂生物粘泥，同时管板与泵前 Y 型过滤器积聚脱落水垢（实测冷凝趋近温差恶化至 8.6 K，高负荷 SCT 飙升至 51.0°C 触发高压停机）。物业“放冷媒”判断完全错误。',
      partsAndTools: [
        '水冷壳管专用自动通炮清洗机（配适配强化铜管内径的尼龙刷头 + 软质黄铜刷头，严禁用钢丝刷刮伤内螺纹肋！）',
        '食品/工业级带缓蚀剂铜管专用除垢剂（氨基磺酸体系 + 铜缓蚀剂 + 钝化中和剂 + pH 试纸）',
        '耐酸碱循环清洗泵与 200 L 清洗水箱、大流量高压冲洗水枪',
        '原厂开利 19XR 冷凝器端盖新垫片组（Gaskets）及中板隔水橡胶条（严禁复用老化压扁旧垫片防止水室串水短路！）',
        '防爆照明灯、手拉葫芦、扭矩扳手、Testo 557s 数字压力表及校准插针温度计',
      ],
      repairSteps: [
        '执行 LOTO 锁死 2# 冷机主断路器与 2# 冷却水泵电源，关闭冷凝器进出水蝶阀，打开顶部排气与底部排污阀泄压放水，手拉葫芦吊离前后端盖。',
        '高压水枪先冲净管板浮泥与端盖锈渣，再用通炮机带流动水逐根往复刷洗全部换热铜管（先尼龙刷清粘泥，再软铜刷破硬垢），确保每根铜管透光通畅无卡阻。',
        '对顽固碳酸钙底垢建立临时外接循环水路：按配比加入带铜缓蚀剂的除垢液常温循环 2.5 小时，实时监控 pH 值（维持 1.5~2.5）与冒泡终点，结束后用清水彻底冲洗至出水清澈并用碱性钝化液中和至 pH 7.0~8.0，防止铜管二次点蚀。',
        '同步拆洗 2# 冷却泵吸入侧 Y 型过滤器不锈钢滤网（清出大量垢片与藻泥），检查并清理分水隔板，更换全套新端盖垫片，按对角交叉顺序分三次用扭矩扳手紧固端盖螺栓。',
        '缓慢注水排气（开启冷凝器高点排气阀至连续无气泡出水），试压 600 kPa 静置 20 分钟确认法兰端盖零滴漏；恢复加药间缓蚀阻垢剂与杀菌灭藻剂自动投加并取水测电导率。',
        '拆除 LOTO 恢复送电，联锁启泵确认水侧压降恢复正常，复位 10037 报警后启动 2# 机逐步加载至 85% 稳态运行 30 分钟采数验收。',
      ],
      acceptanceData: [
        '85% 稳态负荷下：冷却水进水 31.0°C → 出水 35.8°C（水侧温差 ΔT = 4.8 K，换热吸收热量完全恢复）',
        'R134a 冷凝压力实测 9.05 barG（对应冷凝饱和温度 SCT = 38.0°C），满载彻底远离高压红线',
        '冷凝趋近温差 Approach = 38.0°C − 35.8°C = 2.2 K（较维修前 8.6 K 暴降 6.4 K，冷机综合电耗实测下降约 18%）',
        '冷凝器水侧压降 ΔP 降至 51.4 kPa（与出厂 52 kPa 样本曲线吻合），Y 型过滤器压差降至 5.2 kPa',
        '过冷度 4.0 K、蒸发趋近 1.6 K，未动一克冷媒且压缩机运行电流较同工况下降 14.5%',
      ],
      nzJobSheetEn: `JOB REF: SRV-2026-07184 | SITE: Commercial Tower B3 Chiller Plant
ASSET: Chiller #2 — Carrier 19XR 650RT Water-Cooled Centrifugal (R134a)
REPORTED FAULT: Repeat midday High Condenser Pressure lockout (Alarm 10037). Site team suspected refrigerant overcharge as CW leaving pipe felt cool (33.8°C).

FINDINGS & DIAGNOSTICS:
- Reviewed TouchPilot Alarm Snapshot (peak 12.88 barG / SCT 51.0°C). Independent calibrated gauge & Binder port temperature verification at 72% load confirmed Condensing Pressure 10.24 barG (SCT 42.4°C) vs CW In 31.1°C / CW Out 33.8°C (CW ΔT 2.7 K).
- Calculated Condenser Approach ΔT = 8.6 K (OEM clean baseline 1.5–3.0 K). Subcooling normal at 4.1 K — ruled out refrigerant overcharge and refused gas venting.
- Performed 2-hour standstill CW circulation equilibrium check: static pressure 7.24 barG matched 30.5°C saturation temperature (0.0 K deviation) — confirmed zero non-condensables.
- Condenser water ΔP elevated at 66.5 kPa (rated 52 kPa). End-bell inspection revealed ~1 mm calcium carbonate scale & biofilm fouling across tube bundle plus fouled CW Y-strainer; dosing chemical drum found empty.

WORK CARRIED OUT:
- Applied LOTO to Chiller #2 and CW Pump #2; isolated, drained, and rigged condenser water-box heads.
- Mechanically rotary-brushed all condenser tubes (nylon & soft brass brushes) followed by inhibited sulfamic acid circulation flush, neutralisation (final pH 7.4), and thorough fresh-water rinse.
- Cleaned CW pump Y-strainer, replaced condenser head & pass-partition gaskets, torqued bolts in cross-pattern, refilled, vented air, and pressure-tested leak-free.
- Reinstated chemical water treatment dosing pump and advised FM to log weekly Approach ΔT.

POST-REPAIR COMMISSIONING (85% STEADY LOAD):
- CW In / Out: 31.0°C / 35.8°C (ΔT 4.8 K) | Condenser Pressure: 9.05 barG (SCT 38.0°C)
- Condenser Approach ΔT: 2.2 K (reduced from 8.6 K) | Condenser Water ΔP: 51.4 kPa
- Subcooling: 4.0 K | Chiller running smoothly; zero alarms.

RECOMMENDATIONS: Implement automated chemical dosing low-level alarm to BMS and schedule preventative condenser tube brushing whenever Approach exceeds 4.0 K (per ASHRAE / AIRAH Chiller Logbook best practice).`,
    },

    stage6PostMortem: {
      whatYouLearn: [
        '冷却水出水“摸着凉、温差小”绝不是换热好的证据——在冷凝高压背景下，低 ΔT 配高 Approach（8.6 K）恰恰证明热量被铜管内壁厚水垢死死挡在冷媒侧，水只是“白跑了一趟”。',
        'Approach 飙升时严禁跳过“静置均温校验”直接拆端盖：不凝性气体（空气）会制造一模一样的高 Approach 假象，花 2 小时停机循水核对 P-T 表就能 100% 区分排空还是通炮。',
        '冷凝趋近温差每恶化 1 K，大型冷机全年能耗就会多烧 2.5%–3.5% 的电费；本次清洗把 Approach 从 8.6 K 拉回 2.2 K，不仅根治了跳机，一个夏天省下的电费就够做十次通炮清洗。',
      ],
      rookieTrapToAvoid:
        '盲目相信现场人员的“手感判断”去放冷媒！只要高压高、摸管子不烫，菜鸟就习惯性掏压力表放氟，结果过冷度正常却把系统放成缺氟贫液，直接把一次标准水侧清洗演变成几万元冷媒损失加压缩机喘振事故。',
      gameRuleTakeaway:
        '“温差大、趋近小，缺水洗网找泵跑；温差小、趋近大，核完空气赶紧刷；过冷正常莫动氟，瞎放冷媒坑到家。”',
    },
  },

  // =========================================================================
  // CASE-02: CN | Tier 2 | 中级实战 — 螺杆机开机 15 秒跳水流/防冻锁机（复合三连因，严禁短接！）
  // =========================================================================
  {
    id: 'case-02-screw-chiller-flow-freeze',
    caseNo: 'CASE-02',
    title: '螺杆机开机 15 秒就跳水流/防冻锁死：一刀抓出滤网焊渣 + 半关蝶阀 + 锈死靶流三连环',
    subtitle: '水冷螺杆机刚改造完管路反复报水流丢失/10001防冻险情 — 绝不短接水流开关的教科书式水侧排故',
    family: 'chiller',
    familyLabel: '水冷离心/螺杆冷机 & 冷冻站',
    region: 'CN',
    tier: 'Tier 2 优质区域工程商',
    difficulty: '中级实战 (85分必会)',
    provenance: PROVENANCE_CHILLER,
    equipment: 'Carrier 30XW 220RT 水冷螺杆冷水机组（DN150 蒸发器水路，靶式机械水流开关 + 电动隔离蝶阀）',
    siteContext: '华南某高端酒店裙楼冷站，三天前装修施工队刚完成三层宴会厅冷冻水支管并网焊接改造；今天首次开机迎宾，1# 螺杆机启动约 15 秒即报水流开关断开/蒸发器防冻锁定停机。',
    skillTags: ['水侧压差与流量', '开利原厂排故', '二分法排查', '凶手vs替罪羊', 'LOTO安全隔离'],
    linkedKps: [
      'chiller.hydronics-flow',
      'chiller.oem-alarms',
      'safe.loto',
      'mind.half-split-search',
      'mind.murderer-vs-victim',
    ],

    stage1ClientCall: {
      callerRole: '酒店工程部值班主管（宴会厅 3 小时后有大型婚宴，语气极度焦躁）',
      rawComplaint:
        '“师傅你别慢慢查了，我一看就是蒸发器上那个破水流开关锈坏了！你看冷冻泵明明开得好好的，机房进出水压力表也都有 4 公斤压力，冷机一启动 15 秒就跳水流开关断开，刚才我们重开一次还差点闪出 10001 防冻报警！你带根铜线过来先把水流开关短接上让冷机先给宴会厅打冷，等晚上散场了明天再换开关行不行？”',
      hiddenNoiseWarning:
        '顶级高危死亡陷阱！“两块老弹簧表都显 4 公斤”只能说明静压在，完全不代表水在流动！一旦水流开关真的被你短接，而在真实流量不足 50% 的状态下强行开螺杆机，3 分钟内满液/干式蒸发器铜管就会结冰冻裂，高压 R134a 瞬间反窜水系统，一台 35 万元螺杆机直接报废进水大修！',
    },

    stage2SiteSurvey: {
      safetyFirst:
        '第一铁律：严禁以任何形式短接/跨接水流开关（Jumper/Bridge）强行启机！拆洗 Y 型过滤器与拆换靶式水流开关前，必须对冷冻水泵及 1# 螺杆机执行 LOTO 上锁挂牌，关闭本机冷冻水进出水隔离阀并打开排污口泄压至 0 kPa，确认阀门关严无回压喷水后再拆螺栓。',
      fiveSenses30s:
        '【30 秒五感扫描】启动 1# 冷冻水泵单独试运行（冷机保持停机闭锁）：走近水泵泵壳，隐约听到细碎的“沙沙炒黄豆声”且出口压力表指针微微抖动；再走到 1# 冷机蒸发器出水电动蝶阀前，眼尖扫过执行器顶部——离合手柄卡在“MANUAL 手动”档没弹回，蜗轮手轮露出的机械指针竟然斜指在 35% 半开位！蒸发器靶式水流开关外壳铸铝发白起碱，防水锁母松脱有渗水锈迹。',
      telemetry: [
        {
          label: '蒸发器水侧压降 ΔP（单支校准压差计实测）',
          value: '11.2 kPa（样本额定 ΔP0 = 56 kPa @ 180 m³/h）',
          normalRef: '45 ~ 60 kPa（最低安全流量底线 50% 对应 ΔP ≥ 14 kPa）',
          status: 'alarm',
        },
        {
          label: '按平方律反算蒸发器实际水流量 Q',
          value: '80.5 m³/h（仅为额定 180 m³/h 的 44.7%！）',
          normalRef: '160 ~ 190 m³/h（≥ 90% 设计流量）',
          status: 'alarm',
        },
        {
          label: '1# 冷冻泵吸入口表压 & 泵前 Y 型过滤器前后压差',
          value: '泵吸口跌至 +5 kPa（临近气蚀吸空）；Y 滤前后压差 64.0 kPa',
          normalRef: '泵吸口 ≥ +40 kPa；洁净 Y 滤压差 < 10 kPa',
          status: 'alarm',
        },
        {
          label: '1# 冷冻泵三相运行电流（钳形表实测）',
          value: '26.8 A / 27.1 A / 26.5 A（额定 38 A，明显偏低轻载空抽）',
          normalRef: '33 ~ 37 A（额定工况满流运行）',
          status: 'warn',
        },
        {
          label: '靶式水流开关无源接点通断（万用表欧姆档实测）',
          value: '水泵全开时仍为 OL（开路），敲击阀体偶发跳变 48 Ω',
          normalRef: '达到设定流速稳定闭合 < 0.5 Ω；停泵稳定开路 OL',
          status: 'alarm',
        },
      ],
    },

    stage3Hypothesis: {
      promptQuestion:
        '你已经测出蒸发器压降仅 11.2 kPa（流量跌至 44.7%，跌破防冻红线！），同时靶式水流开关本身也测出开路/接触不良。面对催着开婚宴的甲方，你的正确判断与第一步排故顺序是什么？',
      options: [
        {
          id: 'A',
          text: '既然刚测出水流开关本身是开路坏的，先把靶式开关拆下来换一只新的，只要开关能闭合，冷机不跳报警就能立刻开起来保婚宴。',
          isBestFirstMove: false,
          bossFeedback:
            '经典的“只抓单凶漏掉致命共犯”！如果你不先疏通水路恢复压降，换上新水流开关后（尤其如果调松了灵敏度螺丝让它勉强闭合），44.7% 的低流量会让蒸发器出水温度几分钟内暴跌到冰点以下，直接触发 10001 防冻甚至局部冻裂铜管！永远先恢复真实水流量，再校验开关保护！',
        },
        {
          id: 'B',
          text: '严词拒绝短接！先向甲方出示 11.2 kPa 压降（流量仅 44.7%）实测铁证说明“真缺水会冻爆蒸发器”；按“先通水、再验阀、后换开关”顺序：停泵拆洗堵死 64 kPa 的泵前 Y 型过滤器 + 复位半关在 35% 的出水蝶阀并验证 ΔP 回到 ~54 kPa，随后再更换已锈死的原厂靶式水流开关。',
          isBestFirstMove: true,
          bossFeedback:
            '稳准狠！真正的高手绝不在高压催促下妥协安全红线，而是用“平方根压差算流量”的硬数据一秒镇住甲方。本案是典型的“真缺水（Y 滤焊渣 + 半关蝶阀）叠加开关锈死”复合故障——先把 98% 的真实流量救回来，再换上校准长度的原厂新水流开关，既保了婚宴又护住了几十万主机！',
        },
        {
          id: 'C',
          text: '先把水流开关上的灵敏度调节螺钉逆时针拧松到底让微弱水流就能顶闭，顺便怀疑 1# 冷冻泵叶轮脱落或反转，直接拆泵端盖修水泵。',
          isBestFirstMove: false,
          bossFeedback:
            '盲拆走大弯路且极度危险！第一，泵前 Y 滤前后已经测出 64 kPa 惊人压差、蝶阀指针肉眼可见半关在 35%，明显是管路憋堵导致水泵“没水喝、电流偏低”，水泵本身是受害者；第二，把水流开关灵敏度拧松到底等同于废掉防冻保护，和短接一样是行业大忌！',
        },
      ],
      bossMasterLogic:
        '水流开关报警永远分两半砍（二分法）：一半是“真的没水（Hydronics）”，一半是“水够但开关说没水（Control）”。只凭一只单表测蒸发器进出压降 ΔP 套平方根公式 Q = Q0 × √(ΔP/ΔP0)，3 分钟就能给水流量判生死。本案 ΔP = 11.2 kPa 证明“真缺水”和“开关坏”同时踩雷——先通水救命，后换开关站岗，一步都不能颠倒！',
    },

    stage4Verification: [
      {
        stepNo: 1,
        instrument: '单支校准数字压差计（轮测法 / 双向压差软管接 Binder 测压嘴）',
        action:
          '冷机保持停机、单启 1# 冷冻水泵，使用同一支高精度压差计实测蒸发器进出水压降 ΔP（避免机房两块老化弹簧表 ±25 kPa 误差打架），并测量泵前 Y 型过滤器上下游压差。',
        observedReading:
          '蒸发器实测 ΔP = 11.2 kPa（对比铭牌 ΔP0 = 56 kPa，推算流量 Q = 180 × √(11.2/56) = 80.5 m³/h，仅 44.7%！）；同时测得泵前 Y 型过滤器压差高达 64.0 kPa。',
        deduction:
          '实锤确认系统处于严重缺水断流边缘，冷机 15 秒锁机救了主机一命！堵塞源头已锁定在水泵吸入侧 Y 型过滤器及串联阀门。',
      },
      {
        stepNo: 2,
        instrument: '目视机械阀位查验 + 拆检泵前 Y 型过滤器滤网',
        action:
          '核对 1# 冷机蒸发器进/出水蝶阀阀杆机械指针与执行器离合手柄；随后 LOTO 停泵关阀泄压，拆开泵前 DN150 Y 型过滤器法兰盲板拉出不锈钢滤网。',
        observedReading:
          '出水电动蝶阀离合器被前日施工人员误拨在手动（Manual）档，机械指针实停在 35% 半开位；Y 型过滤器 20 目网兜内死死塞满新管道焊渣、铁屑、缠绕生料带与电焊条头，有效过流面积不足 20%！',
        deduction:
          '找到导致真实流量腰斩的双重水阻元凶：焊渣糊死 Y 滤 + 蝶阀误留在手动半关位。',
      },
      {
        stepNo: 3,
        instrument: '数字压差计 + Fluke 87V 万用表（欧姆档）+ 拆检靶式水流开关',
        action:
          '清理装回 Y 型过滤器、将出水蝶阀全开至 100% 并恢复自动离合后重启水泵复测蒸发器压降；在流量完全恢复正常后，用万用表测靶式水流开关 COM-NO 端子阻值并泄压拆出靶片本体检查。',
        observedReading:
          '蒸发器压降 ΔP 瞬间飙升并稳定在 53.8 kPa（反算流量 176.4 m³/h = 98.0% 额定流量，泵电流回到 35.4 A、气蚀声完全消失）；然而此时靶式水流开关仍测得 OL 断路！拆出可见波纹管渗水致内部微动开关铜片严重锈蚀、靶片铰链被铁锈咬死在开位。',
        deduction:
          '二次印证本案为“水路严重节流 + 水流开关机械锈死”复合双故障！两个环节必须全部清零闭环，缺一不可。',
      },
    ],

    stage5RepairAndSignOff: {
      rootCauseFinal:
        '三重叠加复合故障：① 宴会厅支管焊接改造后未做旁通冲洗，大量焊渣与生料带彻底堵死 1# 冷冻泵吸入侧 Y 型过滤器（压差 64 kPa）；② 蒸发器出水电动蝶阀离合器被误留手动位且阀板半关在 35%，双重节流致蒸发器流量跌至 44.7%（80.5 m³/h）；③ 蒸发器靶式水流开关波纹管渗漏致铰链锈死、微动开关常开失效。',
      partsAndTools: [
        '开利原厂认证 DN150 配套靶式水流开关（含不锈钢多规格靶片组、原装微动开关与防水接头，IP65）',
        '耐温密封生料带与厌氧管螺纹密封胶、扭矩扳手、大号活动扳手',
        '高压冲洗水枪、不锈钢钢丝刷（专清滤网焊渣）、新 Y 滤法兰垫片',
        '校准数字压差计（含 Binder 测压探针）、Fluke 87V 万用表、Fluke 376 FC 钳形表',
      ],
      repairSteps: [
        '执行 LOTO 锁死 1# 冷冻泵与 1# 螺杆机电源，关闭前后隔离阀并泄压排空，拆出泵前 Y 型过滤器滤网彻底清除焊渣与生料带并检查滤网无破损穿孔，更换新垫片复装。',
        '将 1# 冷机出水电动蝶阀离合器复位至 AUTO 自动位，点动测试全开/全关行程，确认阀杆机械指针精准指向 100% OPEN 且 BMS 反馈 100%。',
        '拆下锈死失效的旧靶式水流开关，清理管座三通内螺纹及直管段内壁锈渣；按 DN150 管径规范选配并修剪不锈钢靶片（确保靶片不刮擦管底且位于管中心流畅区），严格对准水流方向箭头旋装锁紧，线缆穿入带防水格兰头防冷凝水倒灌。',
        '开启冷冻水泵排气并实测压降恢复至 53.8 kPa；实测靶式水流开关在满流时闭合阻值 0.2 Ω，随后模拟缓慢关小出水阀做“断流保护功能实测”——当流量降至约 65%（ΔP ≈ 24 kPa）时开关清脆动作断开至 OL，证明保护阈值精准可靠！',
        '全开阀门、拆除 LOTO，在 TouchPilot 核销并复位报警，启动 1# 螺杆机平滑加载至 80% 稳态运行 30 分钟，确认蒸发器供回水温与防冻安全裕度充足。',
      ],
      acceptanceData: [
        '蒸发器实测压降 ΔP = 53.8 kPa → 实际流量 176.4 m³/h（额定 180 m³/h 的 98.0%）',
        '泵前 Y 型过滤器压差由 64.0 kPa 降至 5.8 kPa，泵吸口表压恢复 +62 kPa（无气蚀异响）',
        '1# 冷冻泵三相电流恢复 35.4 A / 35.1 A / 35.6 A（三相平衡度 < 1%）',
        '靶式水流开关满流闭合阻值 0.2 Ω、停泵及低流测试（ΔP = 24 kPa）可靠跳断 OL，严守防冻红线',
        '1# 螺杆机稳定运行 80% 负荷：冷冻水进 11.8°C / 出 7.0°C（ΔT = 4.8 K），SST = 4.9°C，Evap Approach = 2.1 K',
      ],
      nzJobSheetEn: `JOB REF: SRV-2026-08412 | SITE: Grand Hotel Podium Chiller Plant
ASSET: Chiller #1 — Carrier 30XW 220RT Water-Cooled Screw Chiller (R134a)
REPORTED FAULT: Chiller trips 15s after start on Evaporator Water Flow Loss / Freeze Protection warning following recent banquet hall pipework tie-in. Client requested temporary flow switch bypass (declined immediately due to freeze-burst hazard & HSWA/AS/NZS 5149 safety breach).

FINDINGS & DIAGNOSTICS:
- Single calibrated digital differential manometer across evaporator Binder test ports measured ΔP = 11.2 kPa vs rated 56 kPa (180 m³/h), equating to only 80.5 m³/h (44.7% rated flow — critically below 50% freeze limit).
- CHW Pump #1 suction pressure dropped to +5 kPa with audible cavitation and low amps (26.8 A vs 38 A FLA). Pump Y-strainer ΔP measured 64.0 kPa.
- Physical inspection revealed Chiller #1 CHW outlet butterfly valve actuator clutch left in MANUAL at 35% open, and Y-strainer basket >80% blocked with welding slag and PTFE tape from recent retrofit works.
- After restoring full flow (ΔP = 53.8 kPa / 98.0% flow), continuity check on paddle flow switch still measured OL. Removal revealed water ingress via loose cable gland causing seized brass hinge & corroded micro-switch.

WORK CARRIED OUT:
- Applied LOTO to Chiller #1 and CHW Pump #1; isolated and depressurised CHW branch.
- Removed and flushed pump suction Y-strainer basket completely free of weld slag; refitted with new gasket.
- Reset CHW outlet butterfly valve actuator to AUTO and verified full 100% open mechanical pointer & BMS proof.
- Supplied and installed OEM IP65 paddle flow switch trimmed for DN150 pipe, aligned with flow arrow, sealed with waterproof gland.
- Proved positive flow cut-out safety trip by throttling test valve (tripped cleanly at ~65% flow / 24 kPa ΔP).

POST-REPAIR COMMISSIONING (80% LOAD):
- Evaporator ΔP: 53.8 kPa (176.4 m³/h, 98.0% rated) | Y-Strainer ΔP: 5.8 kPa
- CHW Pump #1 Amps: 35.4 / 35.1 / 35.6 A | Flow Switch: 0.2 Ω closed (running) / OL (stopped)
- CHW In / Out: 11.8°C / 7.0°C (ΔT 4.8 K) | SST: 4.9°C | Evap Approach: 2.1 K. Handed over safely prior to banquet.`,
    },

    stage6PostMortem: {
      whatYouLearn: [
        '水泵在转、压力表显 4 公斤绝不等于有流量！只有用同一支校准压差表测出蒸发器进出压降 ΔP，再套 Q = Q0 × √(ΔP/ΔP0)，才能在 3 分钟内识破“静压正常但真实断流”的假象。',
        '新改造管路并网后第一次开机，90% 的断流故障都藏在两处：被焊渣糊死的泵前 Y 型过滤器，以及施工人员调完忘记切回自动或忘记全开的隔离蝶阀。',
        '更换新水流开关绝不能装上去测个通断就收工——必须做“模拟降流跳断验证”（微关阀降到 60%~65% 流量确认它真能断开），并检查防水格兰头防止冷凝水顺线流进微动开关室再次锈死。',
      ],
      rookieTrapToAvoid:
        '扛不住甲方催促而“临时跨接短接水流开关”！甲方只关心宴会厅冷不冷，真冻炸一台 35 万元壳管蒸发器、冷媒水互串进压缩机电机腔时，法庭和保险公司第一个追责的就是亲手接短接线的维修技师。',
      gameRuleTakeaway:
        '“表压高不等于水在流，平方根压差辨真伪；宁可停机挨顿骂，绝不短接水流把命赔。”',
    },
  },

  // =========================================================================
  // CASE-03: CN | Tier 1 | 中级实战 — 一控四 ABB ACS510 变频柜 DI4=0V + NOKE 外置旁路 KM1 压降 16.4V
  // =========================================================================
  {
    id: 'case-03-plant-vfd-softstarter-dual',
    caseNo: 'CASE-03',
    title: '泵房双连发：冷冻泵卡死 50Hz 不听中控 + 冷却泵屏显 0A 却狂跳热继 FR1',
    subtitle: '真实一控四 ABB ACS510 变频柜（KA13 氧化致 DI4=0V）与 NOKE 外置旁路软启柜（KM1 触点烧蚀 16.4V 压降）联手破局',
    family: 'chiller',
    familyLabel: '水冷离心/螺杆冷机 & 冷冻站',
    region: 'CN',
    tier: 'Tier 1 原厂/大型承包商',
    difficulty: '中级实战 (85分必会)',
    provenance: PROVENANCE_CHILLER,
    equipment: '1# 一控四 ABB ACS510 55kW 冷冻水泵变频柜（WebCTRL DDC 0–10V 调速）+ 1# NOKE 45kW 外置旁路冷却水泵软启动柜（配 KM1/FR1）',
    siteContext: '一线城市大型商业综合体制冷站，夏初转旺季首次投入 WebCTRL 全自动群控运行，机房两排核心水泵配电柜同时爆发诡异故障，楼控方与电气维保方互相甩锅僵持 4 小时。',
    skillTags: ['LOTO双电源隔离', '二分法排查', '电气压降与接触器', '冷站BMS联锁', '凶手vs替罪羊'],
    linkedKps: [
      'draw.vfd-pump-clone-law',
      'motor.soft-starter-bypass',
      'ctrl.contactor',
      'ctrl.thermal-relay',
      'safe.loto',
      'mind.half-split-search',
    ],

    stage1ClientCall: {
      callerRole: '商业综合体机电总工（现场楼控厂家和物业电工正吵得面红耳赤）',
      rawComplaint:
        '“两个烂摊子全赶一块儿了！第一，1# 冷冻泵柜门打在‘自动’，WebCTRL 启动它能转，但中控明明发了 38Hz 降频指令，水泵死活卡在 50Hz 满频狂抽，管网压差飙到 245 kPa 把末端二通阀吹得嗷嗷叫——物业说是楼控 DDC 没发信号，楼控说 ABB 变频器主板坏了！第二，1# 冷却泵 NOKE 软启动器一转旁路，屏幕上电流清一色显示 IA=0A、IB=0A、IC=0A，可跑三分钟下面的 FR1 热继电器就啪地跳脱！电工说 NOKE 电流板烧了且 FR1 老化误动作，正准备把 FR1 旋钮拧到 110A 顶着，你快过来一锤定音！”',
      hiddenNoiseWarning:
        '双重认知盲区叠加的甩锅现场！第一，冷冻泵“自动能启但不随 0–10V 调速”，八成是 ABB 外部给定切换端 `DI4` 没拿到 24V，绝别一上来就换变频器或骂楼控；第二，外置旁路软启切入 `KM1` 后屏显 `0A` 本就是绕过内置 CT 的 100% 正常现象！盲目把 `FR1` 调大到 110A，会把这台 45kW 电机在严重缺相/偏相下活活烧成黑炭！',
    },

    stage2SiteSurvey: {
      safetyFirst:
        '【双电源致命警告！】拆修 ABB ACS510 控制板端子前，必须同时断开主塑壳断路器 `QF1` 与二次控制电源 `QF5` 并上锁挂牌（LOTO）——即便 `QF1` 已断、ABB 面板彻底黑屏，其 `R2C/R2A` 和 `R3C/R3A` 端子仍可能带有来自 `QF5` 的 220V AC 致命外电！且断主电后须静置 ≥ 5 分钟并实测直流母线残压 < 36V DC。带电测 `KM1` 压降与三相电流须戴 1000V 绝缘手套与防电弧护目镜（CAT III 600V 表笔）。',
      fiveSenses30s:
        '【30 秒五感扫描】先看冷冻泵 ABB 柜：1# 泵运行绿灯亮、门旋钮 `SA` 确在“自动”，透过继电器透明外壳看见 `KA1`（启停）和 `KA13`（自动切换）线圈红灯都亮着、衔铁也都吸下去了，但 ABB 屏幕左上角赫然显示 `EXT1` 且稳稳钉在 `50.0 Hz`！转身打开冷却泵 NOKE 软启柜门：一股焦糊电木与轻微臭氧味立刻钻进鼻腔！`NOKE` 屏显 `旁路 | IA:0A IB:0A IC:0A`，门上指针电流表却直指 `104 A`，热成像扫过去，下方 `KM1` 外置旁路接触器中间 B 相（L2）触头红得发白刺眼！',
      telemetry: [
        {
          label: '1# 冷冻泵 ABB ACS510 模拟给定 AI1–AGND（万用表直流档）',
          value: '7.60 V DC（对应 WebCTRL 给定 38.0 Hz）',
          normalRef: '0 ~ 10.0 V DC 线性对应 0 ~ 50.0 Hz',
          status: 'normal',
        },
        {
          label: '1# 冷冻泵 ABB 调速源切换端 DI4 对 GND 电压',
          value: '0.0 V DC（ABB 停留在 EXT1 本地固定 50.0 Hz）',
          normalRef: '自动位 KA13 闭合应测得 +24.0 V DC（切入 EXT2 外部 0–10V）',
          status: 'alarm',
        },
        {
          label: '1# 冷却泵 NOKE 屏显 vs 柜门电流表（旁路运行 2 分钟时）',
          value: 'NOKE 屏显：旁路 0A / 0A / 0A；门表（TA 接 L1）：104 A',
          normalRef: '外置旁路下 NOKE 屏显 0A 正常；45kW 电机满载约 80 ~ 86 A',
          status: 'warn',
        },
        {
          label: '1# 冷却泵 FR1 下口三相电流（Fluke 376 FC 钳形表实测）',
          value: 'L1 = 104.6 A | L2 = 68.2 A | L3 = 101.8 A（最大偏相 25.5%！）',
          normalRef: '三相平衡 82 ~ 86 A（相间不平衡度 < 5%）',
          status: 'alarm',
        },
        {
          label: '1# 冷却泵外置旁路接触器 KM1 三相主触头带载压降 & 温度',
          value: 'L1 = 0.08 V | L2 = 16.4 V（热成像 118°C！）| L3 = 0.09 V',
          normalRef: '健康大电流接触器单极压降 < 0.2 V AC，温升 < 65°C',
          status: 'alarm',
        },
      ],
    },

    stage3Hypothesis: {
      promptQuestion:
        '现场已看清两台柜子的表面怪象：冷冻泵 `KA13` 吸合灯亮却卡死 50Hz；冷却泵 NOKE 屏显 0A 但跑 3 分钟必跳 `FR1`。面对争吵的楼控、电工和要调大热继的建议，你的第一套精准诊断动作是什么？',
      options: [
        {
          id: 'A',
          text: '先把冷冻泵 ABB 变频器恢复出厂参数并要求楼控重新校准 DDC 模拟输出板；同时把冷却泵 FR1 整定电流从 88A 临时调到 110A，顺手报修更换 NOKE 软启动器主板。',
          isBestFirstMove: false,
          bossFeedback:
            '两头全错、双倍踩坑！冷冻泵 AI1 上 7.60V 信号稳如泰山，楼控和 ABB 参数都是无辜的，重置参数反倒把原厂宏配置全抹光；冷却泵 NOKE 旁路显 0A 是外置旁路绕过内置 CT 的物理常识，把 FR1 调到 110A 会直接让 L1/L3 超载 104A 叠加 L2 接触器 1.1 kW 发热点起火烧柜并烧毁 45kW 电机！',
        },
        {
          id: 'B',
          text: '严禁动 FR1 整定值！双线用仪表直接劈开真凶：① 在 ABB 控制端子用直流档直测 AI1–AGND 与 DI4–GND，一秒劈清是 DDC 没发信号还是 KA13 触点假吸合；② 对冷却泵在 FR1 下口实测三相钳表电流，并带载测 KM1 三相进出主触头压降 + 红外测温，一秒拆穿“假 0A 真偏相”。',
          isBestFirstMove: true,
          bossFeedback:
            '20 年老法师级外科手术刀！用“一泵四继电母版”直奔 ABB 的 `AI1` 和 `DI4` 两个关键咽喉点，15 秒终止楼控与电气的 4 小时嘴仗；再懂透外置旁路软启“屏显 0A 真电流在 KM1/FR1 下口”的结构本质，用钳表 + 触头压降当场抓获 16.4V 烧蚀凶手 `KM1`，救下整台电机和配电柜！',
        },
        {
          id: 'C',
          text: '冷冻泵既然能启停就说明自动线没问题，肯定是末端压差变送器坏了导致 PID 锁死 50Hz；冷却泵软启转旁路后跳闸，说明软启动时间设太短，把限流起动时间从 12 秒延长到 30 秒。',
          isBestFirstMove: false,
          bossFeedback:
            '完全没抓住核心证据！如果末端压差变送器坏了，WebCTRL 发出的 AI1 就会是 10.0V 而不是 7.60V（38Hz）；而冷却泵在软启 12 秒内启动非常平顺、是在转入旁路后运行 3 分钟才跳热继 FR1，拉长软启时间只会让可控硅发热更惨，完全治不对 KM1 主触点烧蚀！',
        },
      ],
      bossMasterLogic:
        '大型泵房排故靠“架构模型 + 万用表电压分割”绝不靠猜：在一控四 ABB 柜里，1 台泵就 4 个继电器（KA1 管 DI1 启停，KA13 管 DI4 切自动调速源，KA2 回运行，KA3 锁故障），只要测出 `AI1 = 7.60V` 而 `DI4 = 0V`，立刻把锅精准锁死在 `24V → KA13(NO) → DI4` 这根小回路上；而在 NOKE 外置旁路软启柜里，切入旁路后主电流完全绕开软启内置 CT，一切真相全在 `KM1 → FR1` 主链上——三相钳表抓偏相、带载触头压降抓焦糊点，FR1 跳闸是忠犬救主（受害者），KM1 烧蚀触点才是真凶！',
    },

    stage4Verification: [
      {
        stepNo: 1,
        instrument: 'Fluke 87V 数字万用表（DC 20V / 50V 档）',
        action:
          '对 1# 冷冻泵 ABB ACS510 控制端子排实施“二分法压降定位”：依次测 `AI1(2)–AGND(3)`、`+24V(10)–GND(11)`、`DI4(16)–GND(11)`，再跨测 `KA13` 常开触点进出两端压降。',
        observedReading:
          '`AI1–AGND` = 7.60 V DC（楼控给定精准）；`+24V–GND` = 24.1 V DC（变频器内源正常）；`DI4–GND` = 0.0 V DC；跨测 `KA13` 常开触点进出端压降竟高达 24.1 V DC！断电拆下 `KA13` 测常开触点接触电阻为 1.8 kΩ（表面银触点发黑氧化形成绝缘膜）。',
        deduction:
          '铁证如山：`KA13` 虽线圈吸合亮灯，但触点氧化彻底断路，导致 ABB 没收到 `DI4=+24V` 的 EXT2 切换令，死锁在本地固定 50Hz 模式，与 WebCTRL 和 ABB 本体无关！',
      },
      {
        stepNo: 2,
        instrument: 'Fluke 376 FC 钳形表（AC 电流档）+ 对比 NOKE 面板与柜门表',
        action:
          '启动 1# 冷却泵观察软启 12 秒爬坡电流（NOKE 屏显平滑上升至约 230A 后迅速回落并在 `KM1` 吸合瞬间变 0A），随即在 `FR1` 热继电器下口三相出线实测真实运行电流。',
        observedReading:
          '软启阶段三相起动电流平衡；一吸合 `KM1` 转旁路后，NOKE 屏显 `旁路 0A`（绕过内置 CT 属正常），但 `FR1` 下口实测 `L1 = 104.6 A / L2 = 68.2 A / L3 = 101.8 A`（平均 91.5 A，最大偏相高达 25.5%！），3 分 15 秒后 `FR1` 差动断相/过载机构准确脱扣。',
        deduction:
          '瞬间粉碎“NOKE 电流板坏”与“FR1 误动作”两个谣言！软启阶段三相正常、一转旁路立刻严重偏相，100% 把故障隔离在旁路支路 `KM1` 及其接线排！',
      },
      {
        stepNo: 3,
        instrument: 'Fluke 87V（AC 电压档测触头压降）+ Fluke TiS55+ 红外热像仪',
        action:
          '在 `FR1` 跳脱前 60 秒内，戴绝缘防护装备用表笔分别跨测 `KM1` 旁路接触器 L1、L2、L3 上下主触头进出压降，并用热像仪扫描三相触头与铜排温度。',
        observedReading:
          '`KM1` 主触头压降：L1 = 0.08 V、L2 = 16.4 V、L3 = 0.09 V；热成像显示 L2 触头及下端接线鼻高达 118°C（局部发热功率 16.4V × 68.2A ≈ 1.12 kW！），L1/L3 仅 42°C。LOTO 断电拆开 `KM1` 灭弧罩，可见 L2 银合金触点已烧蚀出深坑且压簧退火失弹。',
        deduction:
          '一锤定音：`KM1` L2 相主触点长期带载切换烧蚀形成 0.24 Ω 恶性接触电阻，引入 16.4 V 压降造成电机端三相电压严重不平衡，迫使 L1/L3 电流飙破 104 A 并触发 `FR1` 断相过载保护！',
      },
    ],

    stage5RepairAndSignOff: {
      rootCauseFinal:
        '两处独立但高发的老化接触故障：① 1# 冷冻泵变频柜自动选择继电器 `KA13` 银触点氧化呈 1.8 kΩ 虚接，导致 ABB ACS510 `DI4` 失电（0V）无法从 EXT1 切至 EXT2，无视 WebCTRL 7.60V 调速给定而卡死 50Hz；② 1# 冷却泵 NOKE 外置旁路接触器 `KM1` 的 L2 相主触点严重烧蚀（带载压降 16.4V、局部 118°C），引发 25.5% 严重三相偏流触发 `FR1` 保护跳闸（NOKE 屏显 0A 为外置旁路正常现象）。',
      partsAndTools: [
        '欧姆龙 / 施耐德原装 220V AC 透明底座工业中间继电器（双触点或镀金低电平触点型，适配 24V DC 干接点防氧化！）× 4（顺手预防性排查 2#~4# 泵 KA14–KA16）',
        '115A/AC-3 级重型三极交流旁路接触器 `KM1`（如施耐德 LC1D115 / ABB AF116，220V AC 线圈）',
        '大号铜鼻子、液压压线钳、接触面导电膏、绝缘耐热套管、扭矩扳手',
        'Fluke 87V 万用表、Fluke 376 FC 钳形表、Fluke TiS55+ 热像仪、个人 LOTO 锁具 2 套',
      ],
      repairSteps: [
        '对 1# 冷冻泵柜执行双电源 LOTO（同时拉断 `QF1` 主开关与 `QF5` 二次控制空开），验电确认 `R2/R3` 端子无 220V 外电且直流母线放电完成；更换带镀金触点的全新 `KA13` 中间继电器及底座，紧固 ABB `24V / DI4` 压线端子（顺手将 `KA13` 两组常开触点并联冗余降低微小直流触点氧化风险）。',
        '对 1# 冷却泵软启柜执行 LOTO 并验电，拆下烧蚀的旧 `KM1` 外置旁路接触器；剪除受热氧化发黑的 L2 相 35 mm² 铜线末端 40 mm，重新压接新铜鼻子、打磨连接母排氧化层并薄涂导电膏。',
        '安装全新 AC-3 115A 级 `KM1` 接触器并按额定力矩紧固 L1/L2/L3 主接线及旁路控制线圈线；核实 `FR1` 热继电器整定刻度严格锁定在 `86 A`（1.0×额定电流，绝不虚调），按试验钮校验常闭脱扣触点可靠动作后复位。',
        '拆除 LOTO 送电试运行：先测 1# 冷冻泵在自动位 `DI4–GND = +24.1 V DC`，ABB 屏幕即刻切换为 `EXT2` 并精准追踪 WebCTRL 给定信号在 35–48 Hz 丝滑变频调速，总管压差稳回 150 kPa。',
        '启动 1# 冷却泵完成 12 秒软启并切换旁路，确认 NOKE 屏显 `旁路 0A` 且 `KM1` 吸合干脆无嗡鸣；满载运行 30 分钟复测三相电流、触头压降及热像温升，彻底消除隐患。',
      ],
      acceptanceData: [
        '1# 冷冻泵自动位 ABB `DI4–GND` 实测 +24.1 V DC（触点压降 0.04 V），面板显示 `EXT2`，AI1 = 7.60 V 时输出精准锁定 38.0 Hz',
        '冷冻总管供回水压差由 245 kPa 回落稳定在 150 kPa 设定点，末端二通阀啸叫彻底消失',
        '1# 冷却泵旁路满载三相电流恢复平衡：L1 = 83.2 A / L2 = 82.8 A / L3 = 83.5 A（不平衡度仅 0.4%）',
        '新 `KM1` 主触头带载压降：L1 = 0.06 V / L2 = 0.07 V / L3 = 0.06 V，连续运行 30 分钟热成像最高点仅 44°C',
        'FR1 整定保持 86 A 连续运行 4 小时零跳脱，向物业运维团队完成“外置旁路 0A 原理”现场交底',
      ],
      nzJobSheetEn: `JOB REF: SRV-2026-09105 | SITE: Metro Plaza Central Chiller Plant Room
ASSETS: CHW Pump #1 VSD Panel (55kW ABB ACS510) & CW Pump #1 Soft Starter Panel (45kW NOKE External Bypass)
REPORTED FAULT: (1) CHW Pump #1 runs in Auto but remains locked at 50Hz ignoring WebCTRL speed command. (2) CW Pump #1 trips thermal overload FR1 ~3 min after entering bypass while soft starter LCD reads 0A.

FINDINGS & DIAGNOSTICS:
- CHW Pump #1: Verified WebCTRL speed signal at ABB X1 AI1–AGND = 7.60 V DC (38.0 Hz ref) — BMS output healthy. Measured ABB DI4 (EXT1/EXT2 selector) to GND = 0.0 V DC despite Auto relay KA13 coil energised. Relay KA13 NO contact measured 1.8 kΩ (oxidised silver contact carrying low-current 24V DC signal), trapping VSD in local EXT1 50Hz preset.
- CW Pump #1: Confirmed NOKE LCD reading "Bypass 0A" is normal design behaviour (external bypass contactor KM1 routes load current outside soft starter internal CTs). Clamp meter below FR1 revealed severe phase unbalance: L1 104.6 A / L2 68.2 A / L3 101.8 A (25.5% deviation). Live volt-drop across KM1 poles: L1 0.08 V, L2 16.4 V (FLIR 118°C), L3 0.09 V. Internal inspection confirmed heavily pitted L2 silver contact on KM1.

WORK CARRIED OUT:
- Dual-supply LOTO applied to VSD panel (isolated both QF1 main MCCB & QF5 220V control supply per multi-supply safety protocol; verified DC bus <36V DC). Replaced KA13 with gold-plated low-level contact relay (paralleled twin NO contacts for reliability).
- LOTO applied to CW Pump #1 starter; replaced damaged external bypass contactor KM1 (new 115A AC-3 unit), trimmed heat-damaged L2 conductor end, re-lugged and torqued terminations. Verified FR1 thermal overload set accurately at 86 A (stopped site staff from winding overload up).

POST-REPAIR COMMISSIONING:
- CHW Pump #1: ABB DI4 = +24.1 V DC, switched cleanly to EXT2 tracking WebCTRL 7.60 V → 38.0 Hz; CHW header ΔP stabilised at 150 kPa.
- CW Pump #1: Bypass amps balanced at L1 83.2 A / L2 82.8 A / L3 83.5 A (<0.5% unbalance); KM1 pole volt-drops ≤0.07 V; thermal camera max 44°C after 30 min full load.`,
    },

    stage6PostMortem: {
      whatYouLearn: [
        '控制继电器“指示灯亮、衔铁吸合”绝不等于触点真的导通！用普通大功率银合金触点去通断变频器 `24V DC` 几毫安微弱干接点极易表面氧化断路（俗称“干电路失效”），选镀金触点或双触点并联，且永远用万用表测端子真实电压说话。',
        '吃透外置旁路软启动柜的电流拓扑：起动 10–15 秒走内部晶闸管（屏显真实电流），切入 `KM1` 旁路后电流完全绕过内置 CT（屏显 `0A` 才是正常的！），此时过载保护全靠 `FR1`，查电流必须拿钳表去钳 `FR1` 下口主线。',
        '热继电器 `FR1` 频繁跳闸时，95% 情况下它是拼死保卫电机的“忠犬”，绝不是“老化的替罪羊”！带载测接触器三相主触头压降（超过 0.5V 就是重大隐患，本案高达 16.4V）是抓接触器烧蚀最快、最准的绝招。',
      ],
      rookieTrapToAvoid:
        '看见软启屏幕显示 0A 就盲信电工“热继老化误跳”的说法去顺手调大 FR1 电流刻度，或者拉了 ABB 主闸 QF1 就敢伸手拆 R2/R3 继电器控制线被 QF5 来的 220V 跨柜外电打翻在地！',
      gameRuleTakeaway:
        '“亮灯吸合不算通，端子电压定西东；旁路零安莫惊慌，触头压降抓真凶；热继跳闸先查相，敢调刻度电机亡。”',
    },
  },

  // =========================================================================
  // CASE-04: NZ | Tier 1 | 大型综合 — 奥克兰医院/商业大厦 Carrier 30XW 冬季启动跳 10067 低油压差
  // =========================================================================
  {
    id: 'case-04-nz-30xw-low-oil-diff-10067',
    caseNo: 'CASE-04',
    title: '奥克兰医院冷站冬季冷启惊魂：开利 30XW 频跳 Alarm 10067 低油压差锁机',
    subtitle: '配电室停电检修后盲目冷启动 — 油槽加热器开路致冷媒溶油剧烈起泡 + 油滤脏堵 2.65 bar 压降双杀',
    family: 'chiller',
    familyLabel: '水冷离心/螺杆冷机 & 冷冻站',
    region: 'NZ',
    tier: 'Tier 1 原厂/大型承包商',
    difficulty: '大型综合 (100%+ 进阶)',
    provenance: PROVENANCE_CHILLER,
    equipment: 'Carrier 30XW 0812 双回路水冷螺杆冷水机组（R134a，压差供油回路 + 外置可换油滤 + 230V AC 300W 浸入式油槽加热器，TouchPilot）',
    siteContext: '新西兰奥克兰某大型医院/核心商业塔楼地下冷站，7 月南半球冬季（机房环境 14°C、冷却塔水温低至 16.5°C）。周日 MSB 总配电柜做年度红外检测全站断电 10 小时，周一早班恢复送电仅 20 分钟后，值班员按启动键导致 A 回路 25 秒即跳 Alarm 10067（Low Oil Pressure Differential）锁死。',
    skillTags: ['油路与预热红线', '开利原厂排故', 'LOTO安全隔离', '凶手vs替罪羊', 'NZ合规工单'],
    linkedKps: [
      'chiller.screw-capacity-oil',
      'chiller.oem-alarms',
      'safe.loto',
      'mind.murderer-vs-victim',
      'bas.pumps-towers',
    ],

    stage1ClientCall: {
      callerRole: 'Hospital Facilities Manager（奥克兰医院设施运维经理，手术室及核心服务器冷源告急）',
      rawComplaint:
        '“Hey mate, urgent callout! After Sunday’s MSB shutdown, Chiller #1 Circuit A tripped on Carrier Alarm 10067 — Low Oil Pressure Differential within 25 seconds of start-up. Our night shift tech hit Manual Reset twice to try to get it rolling for the morning load, and it tripped 10067 both times! He thinks the oil pressure transducer died during the power outage or the oil level is low and wants us to pump in 5 litres of POE oil and reset it again—can you rush down and get Circuit A online ASAP?”',
      hiddenNoiseWarning:
        '极度凶险的抱轴毁机倒计时！夜班已经违规连按了 2 次 Manual Reset！停电 10 小时加上冬季 14°C 低温，极易引发冷媒大量迁移溶解进冷冻油，冷启起泡会让螺杆转子与轴承在几秒内干磨咬死（Seizure）！绝不允许再按第三次复位，更绝不允许在看不清视油镜起泡真相前盲目往里猛加油！',
    },

    stage2SiteSurvey: {
      safetyFirst:
        '【AS/NZS 5149 & Carrier 30XW 高压油路安全红线】严禁再次复位强启压缩机！进入电控柜检测 230V AC 油加热器电路前必须按 AS/NZS 4836 执行 LOTO 与验电；拆换高压油分离器侧油滤芯及油加热器前，必须先可靠隔离油路截止阀、使用冷媒回收机将油分离器/油滤腔内 R134a 回收至 0 kPaG（严禁带压松开油滤端盖导致 8 bar 高压油氟混合物喷射致盲冻伤！），全程佩戴防冻护目镜与耐油防化手套。',
      fiveSenses30s:
        '【30 秒五感扫描】赶到 30XW A 回路旁，先把手贴在油分离器底部油槽钢壳与浸入式加热器接线盒上——冰凉刺骨，和旁边 14°C 的冷冻水管几乎一样冷（正常待机预热的油槽摸着应有明显 45–50°C 温热感）！打手电照油分离器视油镜：液面虽然在 2/3 高位，但油色发白浑浊，顶部还挂着一层刚才强启沸腾留下的细密泡沫！翻看 TouchPilot Alarm Snapshot：跳机瞬间冷却进水仅 16.5°C，油压差最高只勉强爬到 1.35 bar 就掉头栽下触发 10067 锁机。',
      telemetry: [
        {
          label: 'A 回路油槽温度 vs 压缩机吸气饱和温度（待机实测）',
          value: '油温 14.8°C（与机房环温 14.5°C 持平，油过热度 ≈ 0 K！）',
          normalRef: '开机前油温须高出环温/饱和温度 ≥ 10~15 K（通常 40 ~ 55°C）',
          status: 'alarm',
        },
        {
          label: 'Alarm 10067 跳机快照：净油压差（供油压 − 吸气压）',
          value: '1.35 bar（排气 7.58 barG / 吸气 2.81 barG，建立失败）',
          normalRef: '稳态净油压差须 > 3.2 bar（Carrier 30XW 压差供油安全红线）',
          status: 'alarm',
        },
        {
          label: '油过滤器压差 Oil Filter ΔP（油分出口 − 供油滤后实测）',
          value: '2.65 bar（265 kPa，滤芯重度淤堵！）',
          normalRef: '洁净新油滤 ΔP < 0.50 bar（> 1.5 ~ 2.0 bar 必换）',
          status: 'alarm',
        },
        {
          label: '油槽电加热器电流（钳表实测）& 离线阻值（断电实测）',
          value: '运行电流 0.00 A；端子离线阻值 OL（完全开路断丝！）',
          normalRef: '230V AC / 300W 加热棒：正常电流 1.30 A，阻值 ~176 Ω',
          status: 'alarm',
        },
        {
          label: '冬季冷却水进机温度（塔池来水）',
          value: '16.5°C（偏凉，虽排气建压偏慢但仍具 4.77 bar 压差基础）',
          normalRef: '冬季压差供油机建议维持冷却进水 ≥ 18 ~ 20°C（靠塔旁通/风机调速）',
          status: 'warn',
        },
      ],
    },

    stage3Hypothesis: {
      promptQuestion:
        'A 回路已连续被夜班强行复位 2 次均跳 10067。手摸油槽冰凉（14.8°C）、视油镜满是白沫、快照显示供油滤前有压力但净油压差仅 1.35 bar。面对医院 FM 催着立刻复机，你的首个决定是什么？',
      options: [
        {
          id: 'A',
          text: '医院负荷紧急，先听夜班的往油分补加 5 升 POE SW220 冷冻油，同时把冷却塔风机全关憋高冷凝压力，再按一次 Manual Reset 硬冲过去让油压自己顶上来。',
          isBestFirstMove: false,
          bossFeedback:
            '直接把几十万新币的双螺杆压机送上断头台！油镜里液位高且泛白沫是因为油里泡满了液态 R134a（冷媒稀释起泡），根本不缺油！再倒 5 升油会导致严重跑油淹没蒸发器，而强行第三次冷启干磨分分钟让阴阳转子抱轴锁死，医院直接失去这台主机整整两个月！',
        },
        {
          id: 'B',
          text: '立刻给 A 回路挂牌禁止强启！优先切换开启 B 回路或备用冷机保住医院核心负荷；同步用万用表/钳表核查 230V 油加热器供电与阻值（抓开路烧断真凶），并调取油滤前后压差快照（抓 2.65 bar 脏堵共犯），按 OEM 规程隔离回收换油滤 + 换加热棒，并铁腕执行 12 小时通电预热 SOP 后才允许重启！',
          isBestFirstMove: true,
          bossFeedback:
            '新西兰 Tier 1 商业服务总监的铁血担当！懂得“先切备机保医院业务连续性，再死守 12 小时预热与换滤红线”——既扛住了 FM 压力，又一举拔掉“加热棒开路致冷媒溶油起泡”+“油滤 2.65 bar 堵死”两个致命祸根，还顺手核查冬季塔水温底线，堪称完美！',
        },
        {
          id: 'C',
          text: '既然是停电重启后才报错，一定是油压传感器受电网浪涌击穿飘移了，直接换一只新的油压变送器并检查主板 5V 供电即可立刻试车。',
          isBestFirstMove: false,
          bossFeedback:
            '典型的“只看时间巧合不看物理证据”！油槽温度 14.8°C 冰凉刺骨、视油镜满是泡沫，这是实打实的物理起泡失压，而不是传感器说谎！换完新传感器照样 1.35 bar，白白耽误黄金窗口还多冒一次无油启动风险。',
        },
      ],
      bossMasterLogic:
        '螺杆机压差供油系统发生冬季 Alarm 10067，必须按“三大物理链条”同步交叉审计：① 压差源头够不够（冬季冷却水不能太凉导致冷凝压力起不来）；② 通道堵没堵（油滤压差 ΔP 超过 2.0 bar 就是通道被掐死）；③ 油质纯不纯（油槽加热器坏了或停电没预热满 12 小时，R134a 融进冷油里一启动就沸腾成啤酒沫，泡沫根本建不出油压！）。本案②和③同时爆雷，再加上冬季水温略低助推，必须一次性根治！',
    },

    stage4Verification: [
      {
        stepNo: 1,
        instrument: 'TouchPilot Alarm Snapshot 历史数据 + 独立冷媒压力表复核油滤上下游测压口',
        action:
          '严禁盲目复位，先调取最近两次 10067 跳机快照并核对油分离器高压侧与油过滤器出口（进轴承前）压力差值，同时核对传感器静态零点一致性。',
        observedReading:
          '静态停机时排气、油压、吸气三只传感器均精准一致显示 4.26 barG（对应 14.8°C R134a 饱和压力，证明传感器零漂为 0！）；跳机前瞬间：排气 7.58 barG，油滤后油压仅 4.16 barG（含油滤压降高达 2.65 bar 与管路泡沫气蚀损耗），吸气 2.81 barG → 净油压差跌至 1.35 bar 触发 10067。',
        deduction:
          '彻底排除传感器损坏假设！同时直接揪出第一共犯：油过滤器严重脏堵（ΔP = 2.65 bar，远超 1.5–2.0 bar 更换红线）。',
      },
      {
        stepNo: 2,
        instrument: 'Fluke 376 FC 钳形表（小电流档）+ Fluke 87V 万用表（AC 电压 & 欧姆/兆欧档）',
        action:
          '在油槽加热器控制接触器下口测量供电电压与工作电流；随后执行 LOTO 断电，脱开油槽浸入式加热棒接线柱测量冷态阻值及对地绝缘电阻。',
        observedReading:
          '控制柜供给加热棒电源电压 232 V AC 正常，但钳表测得电流为 0.00 A；断电脱线测量加热棒两极电阻为 `OL`（无穷大开路！正常 230V/300W 应为 ~176.3 Ω），绝缘对地 >500 MΩ（电热丝内部已熔断）。',
        deduction:
          '抓获核心主犯！油槽加热棒早已开路失效，加上周日全站断电 10 小时且冬季机房仅 14.5°C，导致油槽彻底冷透至 14.8°C，大量 R134a 迁移溶解进 POE 油中，冷启动一抽真空立刻沸腾起泡丧失润滑压差！',
      },
      {
        stepNo: 3,
        instrument: 'BMS（WebCTRL）冷却塔水温趋势曲线检查',
        action:
          '核查冬季冷却水进机温度控制策略及塔风机/三通旁通阀动作点，防止修好油路后因冬季冷媒压头过低再次诱发压差供油不足。',
        observedReading:
          '冬季塔池出水实测 16.5°C，BMS 冷却水最低设定点被前任误改为 15.0°C（低于 Carrier 30XW 压差供油推荐的 18–20°C 冬季下限）。',
        deduction:
          '补齐系统性隐患：除更换油滤与加热棒外，必须将 BMS 冬季最低冷却水设定点调回 19.5°C，确保压差供油拥有充足的排气-吸气压差裕度。',
      },
    ],

    stage5RepairAndSignOff: {
      rootCauseFinal:
        '三重冬季叠合故障：① A 回路 230V/300W 油槽浸入式电加热器电热丝开路（实测 OL / 0A），叠合周日 MSB 断电 10 小时致油温跌至 14.8°C（与冷媒饱和温持平），冷媒严重溶油在周一早班冷启动时猛烈起泡（Oil Foaming）；② 压差油路外置油过滤器长期未换严重淤堵（ΔP 达 2.65 bar），双重吞噬供油压差至仅 1.35 bar 触发 Alarm 10067；③ BMS 冬季冷却水最低设定点偏低（16.5°C）进一步削弱压差建立速度。',
      partsAndTools: [
        'Carrier 30XW 原厂外置油过滤器滤芯套件（含新 O 型密封圈与端盖垫片）',
        'Carrier 原厂 230V AC 300W 油槽浸入式电加热器（带热电偶套管/导热硅脂）',
        'Carrier 认证 POE SW220 合成冷冻油（真空密闭原厂铁桶，防吸湿）+ 手动密闭注油泵 + 油酸度试纸',
        '双缸冷媒回收机 + 认证干净回收钢瓶、双级真空泵 + 数字微米真空计（<500 microns）',
        'Fluke 87V 万用表、Fluke 376 FC 钳形表、个人 LOTO 挂锁与“DO NOT START — 12HR OIL PREHEAT IN PROGRESS”红牌',
      ],
      repairSteps: [
        '先启用 B 回路与 2# 备机稳定医院冷源负荷；对 1# 机 A 回路电气与油路实施严格 LOTO 锁死。',
        '关闭 A 回路油分离器/油滤段前后专用检修截止阀，连接冷媒回收机按 AS/NZS 5149 规范将隔离腔内 R134a 彻底回收至 0 kPaG 并确认保压不反弹（严禁直排大气或带压开盖）。',
        '拆开油滤腔，取出淤黑发堵的旧滤芯（油样做酸度试纸检测呈中性合格、无金属铜铁屑磨损，证明夜班两次误启尚未拉伤转子！），清洁腔体内壁并装入原厂新油滤芯与抹油 O 型圈，按扭矩锁紧。',
        '抽出开路失效的旧 300W 浸入式加热棒，清洁加热套管（Dry Well，若为浸入式则同腔密封更换），均匀涂抹高温导热硅脂装入原厂新加热棒，复测阻值 176.0 Ω 与绝缘 >500 MΩ。',
        '对隔离检修的油滤腔体进行 250 kPa 干燥氮气保压检漏 15 分钟无压降，随即抽真空至 < 400 microns 并静态保压 10 分钟确认无回升；微开供油端阀平压后全开全部隔离阀，核实视油镜静态油位在 1/2–2/3 清晰无杂。',
        '恢复控制电并单独投入油槽加热器（实测运行电流 1.31 A），同时将 A 回路压缩机维持软件禁止启动 + 现场挂 12 小时预热警示牌，将 BMS 冬季最低冷却水温下限上调至 19.5°C。',
        '严格预热满 12 小时后次日清晨复检：油温已稳步升至 48.2°C（高出环境 33.7 K！），视油镜清澈透明无气泡；核销复位 Alarm 10067 后平滑启机加载至 75% 验收全部油路参数。',
      ],
      acceptanceData: [
        '新 230V/300W 油槽加热器冷态阻值 176.0 Ω，通电实测电流 1.31 A，预热 12 小时后油温稳在 48.2°C',
        'A 回路 75% 稳态负荷运行：排气 8.15 barG（SCT 34.4°C），吸气 2.87 barG（SST 5.0°C），冬季进机冷却水稳控 19.8°C',
        '油过滤器压差 Oil Filter ΔP 从 2.65 bar 骤降至 0.28 bar（远优于 <0.50 bar 洁净基准）',
        '稳态净油压差 Oil ΔP 达到 3.85 bar（远超 Carrier >3.2 bar 安全目标），视油镜清亮稳在 1/2 线、零泡沫',
        '连续稳定运行 2 小时无任何报警，油温运行稳定在 58.4°C，正式移交医院工程部签收',
      ],
      nzJobSheetEn: `JOB REF: SIM-AKL-2026-4419 | SITE: Auckland Hospital Central Energy Plant
ASSET: Chiller #1 (Circuit A) — Carrier 30XW 0812 Water-Cooled Screw Chiller (R134a)
REPORTED FAULT: Circuit A locked out on Alarm 10067 (Low Oil Pressure Differential) 25s into winter morning start-up following Sunday MSB outage. Two manual resets attempted prior to arrival (strictly halted to prevent screw rotor seizure).

FINDINGS & DIAGNOSTICS:
- Verified static pressure sensors aligned at 4.26 barG (matching 14.8°C R134a sat temp) — sensors accurate.
- TouchPilot Alarm Snapshot confirmed Oil Filter ΔP spiked to 2.65 bar (limit 1.5–2.0 bar) leaving net Oil ΔP at only 1.35 bar (min >3.2 bar).
- Oil sump shell felt cold at 14.8°C (zero superheat margin above ambient 14.5°C); sight glass showed severe white foaming from refrigerant dilution.
- Electrical test confirmed 232 V AC present at sump heater circuit with 0.00 A draw; isolated heater element measured OL (open-circuit vs 176 Ω nominal for 230V/300W).
- BMS winter CW entering setpoint found too low at 15.0°C (actual 16.5°C), reducing differential oil feed margin.

WORK CARRIED OUT:
- Placed Circuit B & standby Chiller #2 online to maintain hospital chilled water continuity; applied full LOTO to Chiller #1 Circuit A.
- Isolated oil filter/separator service section, recovered R134a to 0 kPaG per AS/NZS 5149 (zero venting), replaced choked OEM oil filter cartridge & O-rings. Oil acid test passed neutral with no metallic debris.
- Replaced failed 230V/300W immersion oil sump heater (verified 176.0 Ω, IR >500 MΩ); pressure-tested housing with dry N2 at 250 kPa, evacuated to 380 microns, reopened isolation valves.
- Energised new heater (1.31 A verified), raised BMS winter minimum CWS setpoint to 19.5°C, and enforced mandatory 12-hour preheat Hold Tag prior to start.

POST-REPAIR COMMISSIONING (FOLLOWING 12-HR PREHEAT, 75% LOAD):
- Pre-start Oil Sump Temp: 48.2°C (clear sight glass, zero foaming)
- Running Oil Filter ΔP: 0.28 bar | Net Oil Differential Pressure: 3.85 bar (>3.2 bar spec)
- Discharge: 8.15 barG | Suction: 2.87 barG (SST 5.0°C) | CWS In: 19.8°C | Running Oil Temp: 58.4°C.
- Circuit A handed back to BMS Auto; advised FM to enforce mandatory 12-hr crankcase/sump preheat SOP after every MSB shutdown.`,
    },

    stage6PostMortem: {
      whatYouLearn: [
        '大型螺杆机断电检修后的“12 小时预热红线”是用无数台抱轴报废压缩机换来的血泪铁律：绝不要看电一送上去就急着按开机，油温没有高出环温 10–15 K 以上，液态冷媒溶在油里必引发起泡失压！',
        '核验压力传感器有没有撒谎的最快一招叫“静态均温三表比对”：停机状态下排气、油压、吸气三个传感器读数应该重合且对应环境饱和压力，零漂立刻现形，省去瞎换昂贵原厂传感器的冤枉钱。',
        '在新西兰商业医院/数据中心做 Tier 1 维保，技术实力与“敢说不的合规底气”同等重要：先切备机保住客户核心业务，再以 AS/NZS 5149 与 OEM 12 小时预热规程挡住违章强启，客户事后反而最信任你。',
      ],
      rookieTrapToAvoid:
        '看见油视镜起白沫或报 10067 就盲目往里补加冷冻油，或者在甲方催促下连按第 3 次 Manual Reset 硬冲——前一次把系统加满油毁换热，后一次直接干磨咬死双螺杆转子，损失动辄 8 万–15 万纽币！',
      gameRuleTakeaway:
        '“冬启六七先摸槽，冰凉起泡莫硬摇；查丝测滤保压差，预热十二不可少；硬按三次复位键，转子抱死哭断肠。”',
    },
  },

  // =========================================================================
  // CASE-05: NZ | Tier 2 | 大型综合 — 奥克兰 CBD 写字楼 WebCTRL 蝶阀 100% 指令/0% 反馈卡死启动 + 冷却塔 Approach 7.4K
  // =========================================================================
  {
    id: 'case-05-nz-webctrl-valve-tower-approach',
    caseNo: 'CASE-05',
    title: '奥克兰盛夏冷站双危机：蝶阀指令 100% 反馈 0% 锁死 1# 机 + 冷却塔逼近 7.4K 逼停满载',
    subtitle: 'WebCTRL 顺控卡死 + 22°C 高湿夏季冷却塔逼近恶化 — 机械指针二分法秒切微动开关与屋顶喷嘴/浮球大修',
    family: 'chiller',
    familyLabel: '水冷离心/螺杆冷机 & 冷冻站',
    region: 'NZ',
    tier: 'Tier 2 优质区域工程商',
    difficulty: '大型综合 (100%+ 进阶)',
    provenance: PROVENANCE_CHILLER,
    equipment: 'Carrier WebCTRL PlantCTRL 群控系统 + Chiller #1 CHW 电动隔离蝶阀（Belimo/Siemens 旋转执行器）+ 屋顶 2 台开式横流冷却塔（CT-1/CT-2）',
    siteContext: '新西兰奥克兰 CBD 28 层写字楼，2 月南半球最潮湿闷热的盛夏高峰（室外湿球温度 WB = 22.0°C）。中控室 WebCTRL 反复尝试加开 1# 备机却死活起不来，而单跑的 2# 主机又持续高温高压限载只能出 68% 出力，顶层租户办公区升至 26.5°C 投诉不断。',
    skillTags: ['冷站BMS联锁', '二分法排查', '趋近温差诊断', '水侧压差与流量', 'LOTO安全隔离'],
    linkedKps: [
      'bas.chiller-plant-webctrl',
      'bas.pumps-towers',
      'chiller.approach-temp',
      'chiller.hydronics-flow',
      'safe.loto',
      'mind.half-split-search',
    ],

    stage1ClientCall: {
      callerRole: 'CBD Building Services Coordinator（奥克兰写字楼工程协调员，租户经理已连发 6 封升级投诉邮件）',
      rawComplaint:
        '“Hi team, our building is cooking at 26.5°C! WebCTRL has been commanding Chiller #1 CHW isolation butterfly valve to 100% Open for an hour, but the screen is stuck on 0% Open so Chiller #1 won’t stage on! The BMS contractor looked remotely and said the valve disc must be seized shut and needs a full pipe drain-down to replace the butterfly valve body. Meanwhile Chiller #2 is unloading to 68%—they reckon Auckland humidity is just too high today for the cooling towers. Can you quote a new butterfly valve and tell me if we need to force-override Chiller #1 on?”',
      hiddenNoiseWarning:
        '两大经典甩锅话术！第一，BMS 远程坐在办公室连机房都没进，凭屏幕显示 `0% Open` 就敢让你放水换整只 DN200 蝶阀？去现场瞄一眼执行器轴头机械指针，10 秒就能拆穿阀到底开没开！第二，千万别被“今天奥克兰太潮湿”忽悠——湿球温度 22.0°C 下，健康冷却塔出水应该在 25.0–25.8°C（Approach 3–4 K），现在出水高达 29.4°C（Approach 7.4 K），说明屋顶冷却塔内部病得极重！且严禁在 WebCTRL 上单点强开冷机跳过阀位联锁！',
    },

    stage2SiteSurvey: {
      safetyFirst:
        '【屋顶冷却塔与 BMS 单点操作双重红线】① 严禁在 WebCTRL 切入 Manual Override 强开水泵或冷机绕过阀位互锁（以防真正关阀闷泵炸软接）；检测执行器内部微动开关前须断开 24V/230V 执行器控制电源并验电。② 登上屋顶冷却塔打开检修门排查喷嘴、浮球阀或皮带前，**必须在塔旁防水就地隔离开关（Local Isolator）处拉闸并挂上个人 LOTO 锁**（防止 WebCTRL 随时自动远程起动大型塔风机伤人！）；同时按新西兰 AS/NZS 3666 规范佩戴 P2/N95 防军团菌气溶胶口罩、护目镜及防滑安全绳。',
      fiveSenses30s:
        '【30 秒五感扫描】先钻地下机房直奔 1# 冷机冷冻水电动蝶阀（V-CHW-01）：执行器外壳微温，凑近一看阀杆顶部的红色机械指针——赫然稳稳指在 **`90° FULLY OPEN（全开位）`**！顺手摸阀门前后管壁，冰凉且有细微流畅水流震感（说明阀板早已彻底打开，只是它没告诉 WebCTRL！）。随即直奔 28 层屋顶冷却塔：刚推开天台门就听见 CT-2 风机传出刺耳的“吱吱”皮带打滑尖叫；站在集水盘视镜旁，听见吸水口发出间歇的“咕噜咕噜”抽空气漩涡声，塔池出水温度计竟然高挂 29.4°C！',
      telemetry: [
        {
          label: 'WebCTRL 1# 冷机冷冻蝶阀 V-CHW-01 指令 vs 反馈',
          value: '指令 100.0% Open | 屏幕反馈 0% Open（阻断 1# 机启动顺控）',
          normalRef: '发令 60s 内限位反馈 100% Open，方可允许启泵启冷机',
          status: 'alarm',
        },
        {
          label: 'V-CHW-01 现场阀杆机械指针 & 辅助限位微动开关通断',
          value: '物理指针实测 90° FULL OPEN；端子 S4–S6 实测 OL（断路！）',
          normalRef: '全开位辅助限位干接点 S4–S6 应稳定闭合 < 0.5 Ω',
          status: 'alarm',
        },
        {
          label: '屋顶实测室外湿球温度 WB（校准干湿球仪）vs 冷却塔出水温度',
          value: '室外湿球 WB = 22.0°C | 冷却塔出水 CWS = 29.4°C',
          normalRef: '22.0°C WB 下设计塔出水应为 25.0 ~ 25.8°C',
          status: 'alarm',
        },
        {
          label: '冷却塔逼近度 Cooling Tower Approach（T_cws − T_wb）',
          value: '7.4 K（29.4°C − 22.0°C，散热效能严重崩塌！）',
          normalRef: '3.0 ~ 4.0 K（超过 5.5 K 必须检修布水与风机）',
          status: 'alarm',
        },
        {
          label: '2# 运行冷机冷凝侧工况（被高温塔水拖垮限载）',
          value: '进水 29.4°C / 出水 35.1°C，SCT 飙至 42.5°C（10.27 barG），触发高温限载卡在 68%',
          normalRef: '进 25.5°C / 出 30.5°C，SCT ≤ 34°C，可稳跑 100% 满载',
          status: 'warn',
        },
      ],
    },

    stage3Hypothesis: {
      promptQuestion:
        '现场 30 秒已撕破两层伪装：1# 蝶阀机械指针明明指在全开位，屏幕却死报 0% 卡死顺控；同时屋顶冷却塔 Approach 恶化到 7.4 K 把 2# 机逼到 68% 限载。下一步最专业、零返工的排查动作是什么？',
      options: [
        {
          id: 'A',
          text: '听 BMS 远程建议立刻放空冷冻水总管拆换整只 DN200 蝶阀；冷却塔那边在 22°C 湿球下没法再降了，只需把塔风机变频器强拉到 55 Hz 硬吹降温。',
          isBestFirstMove: false,
          bossFeedback:
            '花大钱办错事还把两台塔风机一起送走！机械指针已经稳稳指在 90° 全开位，阀体压根没卡死，放空整栋 28 层大厦冷冻水换阀体不仅白烧几万纽币，还会让大厦停冷两天；而冷却塔逼近 7.4 K 是布水堵死+皮带打滑+水位吸气造成的，把 VFD 拉到 55 Hz 只会超流烧电机！',
        },
        {
          id: 'B',
          text: '严守联锁不做永久短接！先在 V-CHW-01 执行器接线盒拆下反馈线执行“二分法切割”：测执行器辅助微动开关 S4–S6 通断，确认是微动开关烧毁还是 DDC 线断；同步上屋顶 LOTO 锁定冷却塔就地隔离开关，掀开热水盘与集水盘全面核查喷嘴堵塞率、补水浮球液位及风机皮带张紧度。',
          isBestFirstMove: true,
          bossFeedback:
            '滴水不漏的顶级商业暖通排查艺术！第一刀靠“机械指针 + 执行器端子拆线二分法”，3 分钟把几万块的换阀大工程缩小成一只 30 纽币的微动开关；第二刀用 22.0°C 湿球仪算出 7.4 K 塔逼近度，直接揭穿“天气太热”的借口，LOTO 上塔直捣布水喷嘴、浮球水位与风机皮带三大元凶！',
        },
        {
          id: 'C',
          text: '既然肉眼看到 1# 蝶阀已经全开了，干脆在 WebCTRL 上把 V-CHW-01 的阀位点强制写死为 `100% Manual Override`，先把 1# 机强开起来顶住写字楼，冷却塔等周末再看。',
          isBestFirstMove: false,
          bossFeedback:
            '严重违反冷站群控安全红线！一旦你把阀位反馈软件写死在 100%，下次 WebCTRL 顺控停机 360 秒关阀或执行器哪天真的断轴关死时，系统依然以为阀是开的，直接顶着死阀强启 55kW 水泵炸软接甚至无水强启冻炸蒸发器！故障件立等可换，绝不拿软件强制作弊！',
        },
      ],
      bossMasterLogic:
        '电动阀“有令无反馈”永远靠两步劈开三界：第一步看机械指针（劈开“真没开”还是“开了没报信”）；第二步在执行器端子拆开反馈线测干接点通断（劈开“执行器微动开关坏”还是“线缆/DDC 卡件坏”）。而冷却塔能不能干活，绝不听“今天太潮湿”的废话——拿出湿球温度计一算 `Approach = T_cws − T_wb`（正常 3–4 K，超过 6 K 必有硬伤），然后 LOTO 进塔死盯三大件：布水喷嘴（水分布）、填料风量/皮带（空气分布）、集水盘浮球水位（防吸气蚀）！',
    },

    stage4Verification: [
      {
        stepNo: 1,
        instrument: 'Fluke 87V 万用表（欧姆档）+ 执行器端子排二分法隔离测试',
        action:
          '确认 1# 冷机处于软件停机禁启状态；打开 V-CHW-01 电动执行器盖板，确认全开凸轮已牢牢压在辅助限位微动开关（S4–S6）滚轮上，脱开赴 BMS 的两根反馈线分别向两侧实测。',
        observedReading:
          '向执行器侧量 S4–S6 端子：阻值显示 `OL`（完全开路），手指直接按压微动开关顶针无清脆“咔哒”回弹声，拆开可见内部银触点烧黑粘滞（接触电阻 >2 MΩ）；向 BMS 侧瞬间点触校验 2 秒（随即断开），中控室电话立刻回报 WebCTRL 画面跳变 `100% Open`！',
        deduction:
          '3 分钟 100% 定案：阀体、阀杆、执行器电机、现场线缆与 WebCTRL DDC 输入卡件全部健康！唯一故障就是执行器内一只价值 30 纽币的辅助限位微动开关失效。',
      },
      {
        stepNo: 2,
        instrument: '校准干湿球温湿度计（Sling/Digital Psychrometer）+ 插针温度计',
        action:
          '在屋顶冷却塔进风百叶上风侧避阳处实测室外真实干球与湿球温度，同步用插针温度计复测总管进机冷却水温度（校验 BMS 探头真实性）。',
        observedReading:
          '室外实测干球 26.8°C、湿球 WB = 22.0°C（RH 66%）；塔池出水实测 29.4°C（BMS 读数准确）→ 实锤冷却塔 Approach 高达 7.4 K（较 3.5 K 设计基准恶化整整 3.9 K！）。',
        deduction:
          '彻底击碎“只是天气太湿热”的借口，确认冷却塔存在重大热质交换效率退化。',
      },
      {
        stepNo: 3,
        instrument: 'LOTO 锁死屋顶 CT-1/CT-2 隔离开关 + 开盖直视检视（布水、水位、风量三联查）',
        action:
          '逐台拉断屋顶防水就地隔离开关并挂锁验电，佩戴防军团菌 P2 口罩依次打开热水布水盘盖板、冷池检修口及风机皮带罩。',
        observedReading:
          '① CT-1/CT-2 上部热水布水盘约 40% 旋流喷嘴被水垢片、树叶与生物泥彻底堵死，导致下方 PVC 填料出现大面积干斑（Dry Patches），冷空气直接从干区短路溜走不换热；② CT-2 集水盘黄铜机械补水浮球阀连杆锈弯卡滞，实际水位比标定线低 140 mm，吸水口正剧烈形成漩涡卷气；③ CT-2 风机双联 V 型皮带严重拉长起毛打滑（挠度达 45 mm，远超 15 mm 标准），风量损失约 30%！',
        deduction:
          '三大物理缺陷联手把冷却塔逼近度拖垮到 7.4 K：布水不均（水不润填料）+ 皮带打滑（风量跌三成）+ 低水位吸气（水流带气泡降热容），合力把 2# 机顶进高温限载！',
      },
    ],

    stage5RepairAndSignOff: {
      rootCauseFinal:
        '冷站两处叠加故障导致整栋写字楼盛夏缺冷：① 1# 冷机冷冻水电动隔离蝶阀（V-CHW-01）执行器内部开位辅助限位微动开关烧蚀开路（阀体本身已机械全开 90°），致 WebCTRL 读回 0% Open 锁死 1# 机加机顺控；② 屋顶冷却塔（CT-1/CT-2）40% 布水喷嘴堵塞造成填料干斑短路 + CT-2 补水浮球阀锈卡致低水位卷气 + 风机皮带严重打滑，将冷却塔逼近度拖垮至 7.4 K（22.0°C 湿球下出水 29.4°C），拖累 2# 机触发高温限载。',
      partsAndTools: [
        '原厂规格执行器辅助限位微动开关（Honeywell/Omron V7 SPDT 10A 型）及压线冷压端子',
        '冷却塔 ABS 旋流布水喷嘴备件（×20 只）+ 尼龙通孔毛刷 + 软水冲洗管',
        'DN25 重型全铜高流量补水浮球阀总成（含不锈钢浮球与新密封皮垫）',
        '匹配型号耐湿热防油工业联组 V 型皮带（Matched Belt Set）+ 皮带张力计 + 激光皮带轮对中仪',
        'AS/NZS 3666 军团菌防护 PPE（P2 口罩、护目镜）、消毒生物杀菌剂、数字湿球仪与个人 LOTO 锁具',
      ],
      repairSteps: [
        '断开 V-CHW-01 执行器控制电源，更换损坏的开位辅助限位微动开关并微调凸轮触发角度（设为机械开度 ≥ 95% 时闭合）；接回反馈线，在 WebCTRL 配合下做 3 次完整“0% → 100% → 0%”闭环启闭行程校验，确认 42 秒全开、S4–S6 闭合阻值 0.1 Ω、WebCTRL 精准显示 `100% Open`（严守无强制覆盖！）。',
        '分台轮流对屋顶冷却塔 CT-2 与 CT-1 执行 LOTO 就地隔离开关锁闭（保留另一台维持最小散热不中断整楼空调）。',
        '逐只拆洗热水布水盘全部喷嘴并更换 8 只老化脆裂喷嘴，彻底刷洗热水盘底淤泥与填料表面局部藻膜，恢复 100% 均匀淋水覆盖。',
        '拆除 CT-2 锈弯卡滞的旧补水浮球阀，安装全新 DN25 全铜浮球总成，校准正常运行时集水盘液位高出防涡流挡板（Anti-Vortex Baffle）150 mm 且停泵不溢流，彻底消除吸水漩涡。',
        '更换 CT-2 全套配对新 V 型皮带，用直尺/激光校准大小皮带轮共面度，按标准力矩张紧至挠度 12–14 mm 并复紧电机底座螺栓；按新西兰 AS/NZS 3666 规范完成塔池冲排、投加氧化性杀菌剂并登记冷却塔合规日志。',
        '拆除全部 LOTO 恢复送电，解除 1# 机检修闭锁并切回 WebCTRL 全自动群控模式：验证系统按“开阀证明 100% → 启泵验水流 → 启动 1# 机”顺控一次成功投入双机并网运行！',
      ],
      acceptanceData: [
        'V-CHW-01 电动蝶阀全行程 42 秒平滑动作，开位微动开关阻值 0.1 Ω，WebCTRL 精准证明 100% Open 且成功自动投入 1# 冷机',
        '屋顶冷却塔在室外湿球仍为 22.0°C 条件下，冷却塔出水温度由 29.4°C 骤降至 25.4°C（Tower Approach 从 7.4 K 恢复至 3.4 K！）',
        'CT-2 风机电流稳定、皮带零打滑异响，集水盘液位平稳无气蚀漩涡，填料 100% 均匀湿润',
        '1# 与 2# 冷机双机自动平稳分担负荷（各约 62%），2# 机进水 25.4°C / 出水 30.2°C、SCT 降至 33.0°C 彻底解除高温限载',
        '45 分钟内写字楼顶层室温从 26.5°C 稳步回落至 22.4°C，租户投诉清零',
      ],
      nzJobSheetEn: `JOB REF: SIM-AKL-2026-5108 | SITE: Auckland CBD 28-Level Commercial Tower
ASSETS: WebCTRL BMS Plant Controls | Chiller #1 CHW Isolation Valve (V-CHW-01) | Roof Cooling Towers CT-1 & CT-2
REPORTED FAULT: Chiller #1 failed to stage on (WebCTRL commanding V-CHW-01 100% Open with 0% Open feedback). Running Chiller #2 unloading at 68% with high CWS temp (29.4°C) on humid summer afternoon.

FINDINGS & DIAGNOSTICS:
- Chiller #1 Valve V-CHW-01: Mechanical stem pointer confirmed physically at 90° FULLY OPEN (pipe flow verified — valve disc NOT jammed; avoided unnecessary drain-down & valve body replacement). Half-split continuity check at actuator strip proved Open auxiliary end-switch (S4–S6) failed open-circuit (>2 MΩ) while BMS field loop & DDC input tested healthy.
- Roof Cooling Towers: Calibrated psychrometer recorded ambient Wet-Bulb 22.0°C vs Tower Basin CWS 29.4°C — severely degraded Tower Approach of 7.4 K (design 3.0–4.0 K).
- Under full LOTO on local waterproof isolators (AS/NZS 3666 PPE worn), internal tower inspection revealed ~40% hot-basin spray nozzles fouled/blocked causing dry fill bypass, corroded CT-2 brass makeup float valve maintaining basin 140 mm low (suction vortexing), and worn/slipping CT-2 fan drive belts.

WORK CARRIED OUT:
- Isolated actuator supply, replaced defective auxiliary open end-switch (SPDT micro-switch), calibrated cam engagement, and cycle-tested 3× full strokes (42s travel, 0.1 Ω closed, WebCTRL 100% Open proof verified with zero manual overrides left active).
- Staged LOTO per tower to maintain building cooling; cleared all distribution nozzles (replaced 8 cracked nozzles), cleaned hot water basins, replaced CT-2 DN25 brass makeup float valve & verified anti-vortex submergence, installed new matched V-belt set with laser pulley alignment, and completed AS/NZS 3666 biocide log entry.

POST-REPAIR COMMISSIONING (22.0°C AMBIENT WET-BULB):
- WebCTRL automatically staged Chiller #1 online cleanly (valve proof 100% → pump → flow → chiller).
- Cooling Tower Leaving Water dropped from 29.4°C to 25.4°C — Tower Approach restored to 3.4 K (improved by 4.0 K).
- Chiller #2 high-head unloading cleared (CWS 25.4°C / CWR 30.2°C, SCT 33.0°C); tower floors recovered to 22.4°C within 45 min.`,
    },

    stage6PostMortem: {
      whatYouLearn: [
        '面对 BMS 显示“指令 100%、反馈 0%”的电动阀，到现场瞄一眼机械指针 + 脱线量辅助微动开关，3 分钟就能帮甲方省下几万元的放水换阀大修——永远不要轻信远程电脑屏幕下的“阀卡死了”武断结论。',
        '判断冷却塔干得好不好，绝不能只看水温多少度，必须拿出干湿球温度计减去实时湿球温度算 `Tower Approach`（健康 3–4 K）：只要逼近度飙到 7 K 以上，喷嘴堵、填料干斑、皮带滑、水位低四个里必中招！',
        '屋顶冷却塔维保是商业暖通伤亡高发区：哪怕只是换根皮带或掰一下浮球阀，也必须锁死塔旁本地防水隔离开关（LOTO）防 BMS 远程误启大风扇，同时在新西兰严格执行 AS/NZS 3666 军团菌防护与加药记录。',
      ],
      rookieTrapToAvoid:
        '图省事在 WebCTRL 上给蝶阀反馈点打“软件强制（Manual Override = 100%）”强行开冷机，或者不锁塔外本地隔离开关就钻进风筒紧皮带——前者埋下闷泵爆管/冻管定时炸弹，后者随时会被 BMS 远程启动的冷却塔大扇叶夺命！',
      gameRuleTakeaway:
        '“阀显零开先看针，端子拆线劈两分；塔效不听天气怨，湿球一减现原身；进塔必锁本地闸，安全红线大于天。”',
    },
  },
];
