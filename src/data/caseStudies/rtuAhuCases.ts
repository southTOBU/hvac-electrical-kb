import type { FieldCaseStudy } from './types';

export const RTU_AHU_CASES: FieldCaseStudy[] = [
  {
    id: 'case-16',
    caseNo: 'CASE-16',
    title: '奥克兰商场 Temperzone 屋顶机报高压 / F33 排气过热度高且出风微弱闷热',
    subtitle: '风/水→电→氟三界切割铁律：三处风侧脏堵与打滑叠加引发高压与排气双保护锁机',
    family: 'rtu-ahu',
    familyLabel: '屋顶机 / 热泵 / AHU',
    region: 'NZ',
    tier: 'Tier 1 原厂/大型承包商',
    difficulty: '中级实战 (85分必会)',
    provenance:
      '合成教学工单，非真实维修或验收记录。背景：新西兰 Temperzone/商业屋顶机与国内 AHU/热泵一线维保常见工况。',
    equipment:
      'Temperzone OPA 555RKTB 商用屋顶一体机（R410A / 400V 3Ph / UC8 控制器 / 双涡旋+电子膨胀阀 / 皮带传动离心送风机）',
    siteContext:
      '奥克兰（Auckland）大型商业零售购物中心（Retail Mall）南区屋面设备平台，服务 680 m² 连锁百货主力店，正值初夏 27°C 晴天及白杨飞絮高发季。',
    skillTags: [
      '风/水侧优先切割',
      '屋顶机与风柜维保',
      '过热度/过冷度定诊',
      '复合故障排查',
      'LOTO 与机械对中',
    ],
    linkedKps: [
      'mind.five-senses-30s',
      'mind.three-realms-cut',
      'ref.sh-sc-matrix',
      'safe.loto',
    ],
    stage1ClientCall: {
      callerRole: '商场物业值班经理（Centre FM）与百货店长',
      rawComplaint:
        '“RTU-04 彻底不制冷了！店里热得像蒸笼，天花散流器几乎没风，吹出来的还是温吞吞的热风。屋顶机控制板闪 HP 和 F33 故障码，我们物业电工上午复位了两次，每次跑十几分钟就又跳机！店长说肯定是雪种漏了或者主板坏了，下午客流高峰前必须修好！”',
      hiddenNoiseWarning:
        '甲方把“出风温热 + 跳高压/F33”直接脑补成“缺冷媒或 UC8 主板故障”，而且物业电工已经盲目复位两次——在高排气温度/高压状态下反复复位，最容易把涡旋压机动静盘和冷冻油一起烤焦。',
    },
    stage2SiteSurvey: {
      safetyFirst:
        '屋面高空作业先办 Permit to Work，确认女儿墙护栏/防坠安全带（Fall Arrest）可靠；开启屋顶机检修门前必须拉下机旁 400V 旋转隔离开关并执行 LOTO（上锁挂牌 + 验电），严防皮带轮卷入与电容残电，严禁在运行中强开送风机负压舱门。',
      fiveSenses30s:
        '【视】刚登上屋面就看见 OPA 555 室外冷凝器四面翅片裹着一层厚达 4–6 mm 的灰白色白杨绒毛“羊毛毡”；【听】复位试机短时观察，室内送风机舱传来断续尖锐的橡胶打滑“吱吱”声，且风压明显发虚；【嗅】打开停机后的风机段检修门，扑面一股焦糊橡胶味，底盘散落黑褐色皮带碎屑；【触】室外液管烫手，商场下方散流器出风微弱且温热。',
      telemetry: [
        {
          label: 'UC8 控制器故障锁存',
          value: 'HP（高压跳机）+ F33（高排气过热度）',
          normalRef: '无故障代码（Run）',
          status: 'alarm',
        },
        {
          label: '跳机前实测冷凝压力 / 饱和温度',
          value: '3,940 kPa(g) / 62.0°C（趋近 4,150 kPa 保护）',
          normalRef: '2,550–2,750 kPa(g) / 44–47°C（27°C 环温）',
          status: 'alarm',
        },
        {
          label: '跳机前排气温度 / 排气过热度（DSH）',
          value: '114.5°C / 52.5 K',
          normalRef: '72–85°C / 25–35 K',
          status: 'alarm',
        },
        {
          label: '跳机前蒸发压力 / 饱和温度',
          value: '672 kPa(g) / -1.0°C',
          normalRef: '850–930 kPa(g) / +5.5–+8.0°C',
          status: 'warn',
        },
        {
          label: '商场回风 / 送风干球温度（跳机前短跑）',
          value: '回风 25.2°C / 送风 18.8°C（锁机后 25.2°C）',
          normalRef: '送回风 ΔT 10–13 K（制冷满载）',
          status: 'warn',
        },
        {
          label: '送风机电机运行电流（铭牌 FLA 5.8A）',
          value: '3.4 A（偏低，皮带严重打滑丢载）',
          normalRef: '4.8–5.5 A（额定风量负载）',
          status: 'warn',
        },
      ],
    },
    stage3Hypothesis: {
      promptQuestion:
        '短时试机数据已经抓到：冷凝压力狂飙至 3,940 kPa、排气 114.5°C（DSH 52.5 K）、蒸发压力跌至 672 kPa、送风微弱且风机电流反常偏低。站在屋顶机旁，你的第一刀怎么切？',
      options: [
        {
          id: 'opt-a',
          text: '顺着“F33 排气过热度高 + 蒸发压力偏低”的线索，马上接表放掉一部分雪种或怀疑缺氟直接补 R410A，同时调大 UC8 电子膨胀阀开度。',
          isBestFirstMove: false,
          bossFeedback:
            '典型“见氟就动”的菜鸟坑！冷凝压力已经顶到 3,940 kPa 了你还要加氟？那是直接往高压开关枪口上撞！蒸发压力偏低不是缺氟，而是室内回风堵死、皮带打滑导致蒸发器吸不到热负荷；盲目放氟或改 EEV 参数只会把一台好机器调成“永远修不好”的残废机。',
        },
        {
          id: 'opt-b',
          text: '严守“风/水→电→氟”三界切割铁律：一克雪种不碰，立即 LOTO 断电，按“室外冷凝器翅片 → 室内回风过滤网 → 送风机皮带与轮槽”顺序彻底查清风侧三道关。',
          isBestFirstMove: true,
          bossFeedback:
            '老兵教科书级第一刀！压缩机在 400V 屋顶机里只是受害者：室外白杨绒毛把冷凝器焖成棉被导致高压飙升，室内纸箱粉尘糊死滤网 + 釉化松弛皮带打滑导致风量腰斩、压缩比爆表并触发 UC8 节流卸载拉高排气过热度。风侧不恢复，任何冷媒数据全是假象！',
        },
        {
          id: 'opt-c',
          text: '怀疑 Temperzone UC8 控制板高压传感器或排气探头漂移误报，先换一套传感器并把 HP 保护上限临时调高先让商场度过下午高峰。',
          isBestFirstMove: false,
          bossFeedback:
            '致命红线！机械歧管压力表和实测排气温度已经铁证如山，UC8 是在拼命救压缩机的命！敢动高压保护定值，半小时后压缩机抱轴烧毁，你连保险理赔都过不了，直接给 Tier 1 承包商背锅。',
        },
      ],
      bossMasterLogic:
        '【三界切割与热力链条还原】这是一起典型的“双侧风路同时瘫痪”复合故障：1）室外冷凝器被白杨飞絮织成毛毡，散热崩盘 → 冷凝压力直冲 3,940–4,150 kPa（饱和 62°C），压缩比飙至 5.2 倍；2）室内百货后仓拆纸箱粉尘把 G4 初效滤网完全堵死，同时送风机 B 型三角带老化釉化（Glazed）严重打滑，送风量跌至设计值 45% 左右 → 蒸发压力跌至 672 kPa（-1.0°C），UC8 为防液击与高压过载主动收小 EEV，吸气密度暴跌叠加大压比，将排气温度推高至 114.5°C（DSH = 52.5 K）触发 F33 与 HP 双重锁机；3）压缩机锁死后，打滑的送风机仍在慢悠悠地空转，送进店里的自然就是“微弱的温热回风”。',
    },
    stage4Verification: [
      {
        stepNo: 1,
        instrument: '手电筒 + 压差计（Testo 510）+ 检视镜',
        action:
          'LOTO 断电验电后，打开室内混风/滤网段检修门，抽出 G4 褶皱滤网检查并对比滤网前后静压差（短跑记录）。',
        observedReading:
          '6 块 595×595×50 mm G4 滤网迎风面被细密纸箱纤维与灰尘完全糊死，透光率近乎 0%；短跑时滤网压差高达 345 Pa（终阻力红线 250 Pa），滤网框架局部已被负压吸弯变形。',
        deduction:
          '室内进风第一道咽喉被彻底扼死，不仅造成风量骤降，还导致送风机长期在低风量高负压区喘振磨损。',
      },
      {
        stepNo: 2,
        instrument: '皮带张力计（Optibelt Optikrik）+ 激光皮带轮对中仪',
        action:
          '打开送风机段，检查双根 B 型 V-Belt 橡胶面、皮带轮槽磨损情况、中点挠度及电机/风轮双槽共面度。',
        observedReading:
          '两根 B54 皮带工作斜面已磨亮呈镜面釉化（Glazed）并出现横向龟裂，跨距 640 mm 中点轻轻一按挠度达 28 mm（标准 10 mm）；激光对中仪显示电机轮与风轮存在 4.5 mm 平行错位。',
        deduction:
          '皮带严重松弛打滑+不对中，导致风轮实际转速跌落超过 35%，风机电机电流反而跌到 3.4A，直接解释了店内“几乎没风”与焦糊橡胶味。',
      },
      {
        stepNo: 3,
        instrument: '强光手电 + 室外机翅片梳（Fin Comb）',
        action:
          '拆下室外侧防护格栅，逆向照射双排室外冷凝器盘管检查堵塞深度与翅片腐蚀情况。',
        observedReading:
          '进风侧整面覆盖 5 mm 厚白杨绒毛与柳絮油灰毡层，手电光完全无法穿透盘管；掀开毛毡后发现底排铝翅片完好、无穿孔泄漏油迹。',
        deduction:
          '证实室外换热面积损失超 70%，这正是冷凝压力暴冲 3,940 kPa 与排气温度破 114°C 的头号真凶。',
      },
      {
        stepNo: 4,
        instrument: 'Testo 550s 数字冷媒表 + K 型管温钳（整修风侧后复核）',
        action:
          '完成室外盘管化学清洗、更换滤网及皮带对中张紧后，解除 LOTO 启动满载制冷 25 分钟，复测冷媒四参数与送回风温差。',
        observedReading:
          '冷凝压力稳在 2,632 kPa(g)（饱和 45.0°C，环温 27°C 下冷凝温差 18 K），蒸发压力 894 kPa(g)（饱和 +7.0°C），吸气温度 13.5°C（SH = 6.5 K），排气温度 76.0°C（DSH = 31.0 K），过冷度 6.2 K，全程未加减一克雪种！',
        deduction:
          '冷媒充注量与 EEV 调节完全健康，100% 实锤原始故障纯属风侧三连脏堵/打滑复合病，无需动冷媒侧。',
      },
    ],
    stage5RepairAndSignOff: {
      rootCauseFinal:
        '室内回风 G4 滤网被百货纸箱粉尘严重堵塞 + 送风机 B 型三角皮带松弛釉化且皮带轮错位打滑 + 室外冷凝器翅片被白杨绒毛毡层封死，三处风侧缺陷叠加导致冷凝高压（HP）与高排气过热度（F33）双重保护锁机。',
      partsAndTools: [
        '6 × G4 商用褶皱面板滤网（595×595×50 mm）',
        '2 × 匹配组套（Matched Set）B54 齿形重载三角带（Gates/Optibelt）',
        '中性/弱碱性铝翅片专洗剂（Coil Cleaner，低泡无腐蚀）+ 低压冲洗泵',
        '激光皮带轮对中仪 + 皮带张力计 + 扭矩扳手 + 风速仪',
        'Testo 550s 数字歧管仪 + Fluke 376 FC 钳形表 + 隔离开关挂锁（LOTO Kit）',
      ],
      repairSteps: [
        '执行屋面 LOTO 锁定 400V 隔离开关并验电确认零能量；拆下室外机护网，先用毛刷和吸尘器干式剥离整张白杨绒毛毡（严禁直接拿高压水枪硬冲把毛絮打进深层翅片！）。',
        '按比例喷涂无腐蚀商用铝翅片清洗剂浸泡 8 分钟，由内向外低压扇形水柱彻底冲洗室外冷凝器，直至透光均匀、排水清澈，清理底盘排水口。',
        '清扫室内风机舱橡胶粉尘与回风箱积灰，更换全新 6 块 G4 滤网并确认气流箭头方向正确、压条密封无旁通漏风。',
        '松开风机电机底座滑轨，清洁两只皮带轮槽内残留橡胶釉，换上全新匹配组套双根 B54 皮带（严禁硬撬皮带过轮缘！），用激光对中仪校正电机轮与风轮平行/角度偏差 < 1.0 mm，按跨距 640 mm 张紧至 10 mm 标准挠度并紧固锁紧螺母。',
        '撤除 LOTO 恢复送电，复位 UC8 历史故障，满载制冷运行 30 分钟，重点核查恢复满风量后的送风机运行电流不超过铭牌 FLA（防过载），记录冷媒与风温全套验收数据并张贴下次皮带 48 小时磨合复紧提醒签。',
      ],
      acceptanceData: [
        '室内回风 24.4°C / 送风 12.4°C，稳定送回风温差 ΔT = 12.0 K（优秀）',
        '冷凝压力 2,632 kPa(g)（饱和 45.0°C），排气温度 76.0°C，DSH = 31.0 K（完全消除 HP/F33）',
        '蒸发压力 894 kPa(g)（饱和 +7.0°C），吸气过热度 SH = 6.5 K，过冷度 SC = 6.2 K',
        '送风机运行电流 5.2 A（铭牌 FLA 5.8 A，恢复设计风量且无过流），无异响打滑',
        'UC8 控制器连续满载 30 min 零告警，商场室内温度在 40 分钟内由 26.8°C 回落至 22.0°C',
      ],
      nzJobSheetEn: `SIMPRO SERVICE REPORT — JOB #NZ-48219
Site: South Auckland Retail Mall — Tenancy #14 Anchor Store
Asset: RTU-04 | Temperzone OPA 555RKTB (R410A, UC8 Controller)
Reported Fault: Weak warm airflow in tenancy; unit tripping intermittently on UC8 HP & F33 (High Discharge Superheat).

Findings & Diagnostics:
1. Applied rooftop LOTO & fall-arrest checks prior to panel access.
2. Outdoor condenser coils heavily matted (5 mm blanket) with seasonal poplar fluff; pre-clean head pressure peaked at 3,940 kPa(g) with 114.5°C discharge temp (DSH 52.5 K).
3. Indoor return G4 pleated filters (6 off) 100% choked with cardboard dust (ΔP 345 Pa, frames buckled).
4. Supply fan matched B54 V-belts severely glazed/cracked and slack (28 mm deflection), pulleys 4.5 mm out of alignment; blower drawing only 3.4 A vs 5.8 A FLA due to belt slip.

Rectification Works:
- Dry-stripped poplar fluff blanket, chemically cleaned & back-flushed outdoor condenser coils.
- Vacuumed return plenum & replaced all 6 x G4 return filters.
- Degreased sheaves, fitted new matched set of B54 belts, laser-aligned pulleys (<1.0 mm) & tensioned to 10 mm mid-span deflection.
- Cleared UC8 fault history; zero refrigerant intervention required.

Commissioning Readings (30 min full cooling load, 27°C ambient):
- Return Air: 24.4°C | Supply Air: 12.4°C | ΔT: 12.0 K
- Condensing: 2,632 kPa(g) (45.0°C sat) | Suction: 894 kPa(g) (+7.0°C sat) | SH: 6.5 K | SC: 6.2 K | DSH: 31.0 K
- Supply Fan Current: 5.2 A (FLA 5.8 A). Unit running smoothly, zero alarms.

Recommendations:
- Upgrade Tenancy #14 PM filter & condenser wash frequency to bi-monthly during Oct–Dec poplar fluff season and retail restock peaks.
- Schedule 1-week belt run-in re-tension check (quoted separately if outside PM contract).`,
    },
    stage6PostMortem: {
      whatYouLearn: [
        '屋顶一体机（RTU）同时报高压与高排气过热度时，90% 以上是风侧散热与风量崩盘，必须死守“风/水 → 电 → 氟”三界切割顺序，先恢复两器换热再看冷媒表。',
        '离心风机皮带打滑或滤网完全堵死时，风机电机运行电流往往“偏低”而非偏高（因为离心风机丢风量等于卸负载），看到低电流千万别误判电机轻载正常！',
        '清洗厚绒毛冷凝器必须“先干剥、再化洗、后由内向外低压反冲”，直接用高压水枪正面冲会把毛絮压实成防水水泥层彻底报废盘管。',
        '更换多根皮带必须使用同批次 Matched Set 匹配组套并做激光对中，修复风量后务必复测风机电流防超 FLA。',
      ],
      rookieTrapToAvoid:
        '最大菜鸟雷区：只清理了室外冷凝器就匆忙收工，漏查了室内脏滤网与打滑皮带（或者反过来只换滤网不洗外机）；更恶劣的是被 F33 字面误导去盲目放氟/加氟，破坏原厂精确充注量，导致第二天午高峰继续跳机被商场 FM 投诉拉黑。',
      gameRuleTakeaway:
        '风量不回位，表数全是假；先通肺（滤网/皮带/翅片），后号脉（冷媒压力过热度），一克雪种不冤枉动！',
    },
  },
  {
    id: 'case-17',
    caseNo: 'CASE-17',
    title: '商用仓库风冷冷凝机组压缩机嗡鸣 4 秒跳热保，钳表直冲 39A 堵转电流',
    subtitle: '双凶并发猎杀：35μF 运转电容衰减至 0.42μF + 接触器主触点烧蚀压降高达 14.6V',
    family: 'rtu-ahu',
    familyLabel: '屋顶机 / 热泵 / AHU',
    region: 'NZ',
    tier: 'Tier 2 优质区域工程商',
    difficulty: '中级实战 (85分必会)',
    provenance:
      '合成教学工单，非真实维修或验收记录。背景：新西兰 Temperzone/商业屋顶机与国内 AHU/热泵一线维保常见工况。',
    equipment:
      '商用仓库风冷冷凝机组（230V 1Ph 50Hz / 单相谷轮涡旋压缩机 / 铭牌 RLA 7.4A, LRA 39A / 35μF 440V 运转电容 / 2极交流接触器）',
    siteContext:
      '奥克兰东区物流分拨仓库温控打包区（Packing Bay）室外地面冷凝机组，外机紧邻装卸货车道，粉尘重且启停频繁。',
    skillTags: [
      'LOTO 与电容放电',
      '电容与接触器检测',
      '复合故障排查',
      '压缩机绕组 CSR 检测',
    ],
    linkedKps: [
      'mind.five-senses-30s',
      'comp.csr',
      'comp.capacitors',
      'comp.overload',
      'ctrl.contactor',
      'safe.loto',
      'safe.capacitor-discharge',
    ],
    stage1ClientCall: {
      callerRole: '仓库运营主管（Warehouse Ops Manager）',
      rawComplaint:
        '“打包区空调室外机每隔几分钟就‘嗡——’地猛响几秒钟，然后‘啪’一声断掉，风扇还在转，里面完全不凉。隔壁搬运工懂点电，说这声音百分百是压缩机抱轴卡死了，让我准备三千多纽币换压缩机，你过来出个报废报告吧！”',
      hiddenNoiseWarning:
        '“嗡鸣 4 秒跳闸 + 满 LRA 电流”与真抱轴听起来几乎一模一样！千万别听外行忽悠直接判压缩机死刑——单相压缩机只要运转电容失效或主接触器严重缺压，完全会演一出以假乱真的“假抱轴”。',
    },
    stage2SiteSurvey: {
      safetyFirst:
        '电控盒检修前先做活电压降抓拍时必须佩戴防触电绝缘手套、使用 CAT III 600V 仪表探针且单手操作；随后立刻拉下机旁隔离开关执行 LOTO（Prove-Test-Prove 三步验电），所有触碰电容与绕组的操作前，必须用专用泄放电阻对 35μF 电容安全放电至 < 5V DC（严禁拿螺丝刀直接短接炸弧！）。',
      fiveSenses30s:
        '【听】站在室外机旁，温控器给信号后接触器“哒”一声吸合，压缩机立刻发出沉闷震耳的 50 Hz 电磁嗡鸣，整整 4 秒后壳体内部传来清脆的“咔哒”一声（内置 Klixon 过载保护器跳开），嗡鸣消失而冷凝风机照常运转；【嗅】打开电控盖板，闻到淡淡的电木烧焦与触点电弧臭氧味；【视】主接触器 L1-T1 接线端绝缘护套已发黄变脆，35μF 铝壳电容顶部轻微鼓包。',
      telemetry: [
        {
          label: '压缩机启动瞬时钳流（Fluke Min/Max）',
          value: '39.0 A 持续 4.0 s 后归 0 A（直击铭牌 LRA）',
          normalRef: '瞬时峰值 < 26 A（< 0.5 s），稳态 RLA 6.5–7.4 A',
          status: 'alarm',
        },
        {
          label: '接触器 L1–T1 主触点带载压降（4 s 堵转期）',
          value: '14.6 V AC（严重烧蚀，等效触点阻值 0.37 Ω）',
          normalRef: '< 0.2 V AC（最大容许上限 0.5 V AC）',
          status: 'alarm',
        },
        {
          label: '接触器 L2/N–T2 主触点带载压降',
          value: '0.18 V AC',
          normalRef: '< 0.2 V AC',
          status: 'normal',
        },
        {
          label: '进线供电电压（L1–N 静态 / 堵转瞬态）',
          value: '静态 236 V AC / 接触器下口压机端跌至 212 V AC',
          normalRef: '230 V ± 6%（压机端 ≥ 218 V AC）',
          status: 'warn',
        },
        {
          label: '系统静态平衡压力（R410A，22°C 环温）',
          value: '1,420 kPa(g)（高低压已完全平衡）',
          normalRef: '1,380–1,480 kPa(g)（无液堵/背压卡滞）',
          status: 'normal',
        },
      ],
    },
    stage3Hypothesis: {
      promptQuestion:
        '压缩机嗡鸣 4 秒直冲 39A LRA 跳内部过载，而且活电已抓到接触器 L1-T1 压降高达 14.6V！此时为了避免误判压缩机报废或漏掉隐藏第二真凶，你下一步必须怎么做？',
      options: [
        {
          id: 'opt-a',
          text: 'LOTO 断电验电 → 专用电阻泄放电容 → 拆线孤立实测电容 μF 与压缩机 C/S/R 绕组及 500V 绝缘，同时拆检烧蚀接触器，一次性查清“电容 + 接触器 + 压机本体”三者生死。',
          isBestFirstMove: true,
          bossFeedback:
            '稳准狠的 Tier 1 职业手法！单相压缩机起不来，永远先查外围“心脏起搏器（电容）”和“喉咙开关（接触器）”，再判本体绕组。而且你死死咬住“脱线孤立测电容”和“同步查清 14.6V 压降接触器”，一趟活干掉双凶，替客户省下 3,500 纽币压缩机还杜绝返修！',
        },
        {
          id: 'opt-b',
          text: '既然已经测到接触器 L1-T1 有 14.6V 压降，直接换个新接触器马上通电试机，电容顶部只是微微鼓包应该还能撑着用。',
          isBestFirstMove: false,
          bossFeedback:
            '半截子排故的大坑！只换接触器不查电容，开机还是 39A 堵转，4 秒照样跳机，顺带把你刚装上去的新接触器触点又拉出第一道电弧麻坑！永远不要靠肉眼猜电容好坏，必须断电拆线用电容档实测。',
        },
        {
          id: 'opt-c',
          text: '压缩机都飙到 39A 满堵转电流还跳内部热保了，明显是机械抱轴，直接给压机加装一个强启电容（Hard Start Kit）硬拽，拽不动就报换压缩机。',
          isBestFirstMove: false,
          bossFeedback:
            '典型“强启侠”害人逻辑！连原有 35μF 运转电容是不是彻底开路、接触器压降 14.6V 都不管，盲目并联 Hard Start Kit 硬拉，不仅治标不治本，还会把原本完好的压缩机启动绕组烧成焦炭！',
        },
      ],
      bossMasterLogic:
        '【单相压机双凶并发机理】1）35μF 运转电容内部金属化薄膜击穿自愈殆尽，容值塌陷至 0.42μF（损失 98.8%，等效断路）→ 副绕组（Start Winding）几乎失去移相电流，定子无法建立旋转磁场，转子原地死锁并拉出 39A 堵转电流（LRA），4 秒触发内置 Klixon 过载保护；2）反复数天的 39A 堵转冲击叠加粉尘侵入，将原本老化偏轻载的接触器 L1-T1 银合金主触点烧成深麻坑碳化层，带载压降飙升至 14.6V（39A 时触点单点瞬时发热高达 569 W！）。哪怕单独换电容勉强启动，这只 0.37Ω 接触电阻的废接触器在 6.8A 正常运行时仍有 > 2.5V 异常压降，几周内就会焊死或烤化接线端子导致压缩机二次烧毁。',
    },
    stage4Verification: [
      {
        stepNo: 1,
        instrument: '10 kΩ / 10 W 绝缘泄放电阻 + Fluke 117 万用表（DCV & 电容档）',
        action:
          'LOTO 上锁挂牌、Prove-Test-Prove 验电无电后，用 10 kΩ 泄放电阻跨接 35μF 电容两极放电 5 秒，复测 DC 电压 < 0.2V，拔除电容一侧所有插片使其完全孤立，实测电容量。',
        observedReading:
          '实测容值仅为 0.42 μF（铭牌标称 35 μF ±5%，容许下限 33.25 μF，容值损失 98.8%）。',
        deduction:
          '主凶之一铁证坐实：运转电容已彻底失效开路，副绕组失去移相启动转矩，直接引发堵转。',
      },
      {
        stepNo: 2,
        instrument: 'Fluke 87V 数字万用表（低阻归零）+ Fluke 1507 绝缘电阻测试仪（500V DC）',
        action:
          '待压机顶部稍凉且内置 Klixon 过载触点复位后，拆下压机接线盒 C/S/R 三根电源线，分别测三对绕组阻值并核验 C-R + C-S = R-S，再测各端子对铜管地线的 500V 绝缘电阻。',
        observedReading:
          'C–R = 1.6 Ω，C–S = 3.5 Ω，R–S = 5.1 Ω（1.6 + 3.5 = 5.1 Ω 完美闭环！）；三端对地 500V DC 绝缘电阻均 > 550 MΩ。',
        deduction:
          '压机内部漆包线绕组、内置过载器及绝缘系统完全健康，彻底推翻“压机烧毁/报废”误判！',
      },
      {
        stepNo: 3,
        instrument: '活电压降记录 + 断电拆检接触器灭弧罩',
        action:
          '回看步骤前测得的 L1–T1 14.6 V AC 压降，断电拆开原接触器防尘盖目视检查动静银触点与导线压接端子。',
        observedReading:
          'L1–T1 主触点表面严重起弧烧蚀发黑、银层剥落形成凹坑，静触片铜基发蓝退火；T1 导线冷压插片氧化发脆。',
        deduction:
          '主凶之二铁证坐实：接触器已彻底达到报废标准，且发脆的 T1 线端必须剪除重压，否则新接触器也会在旧线鼻处继续过热。',
      },
      {
        stepNo: 4,
        instrument: 'Fluke 376 FC 钳形表（Inrush 档）+ Fluke 117 电压档 + 数字压力表',
        action:
          '更换新电容与重载 AC-3 接触器后恢复送电，实测启动瞬态电流、稳态 RLA、新接触器带载压降及高低压运行状态。',
        observedReading:
          '压缩机一触即启、声音丝滑无嗡鸣！启动浪涌 23.4 A（< 0.3 s）迅速回落至稳态 6.8 A RLA（铭牌 7.4 A）；L1–T1 压降仅 0.08 V AC，压机端电压稳在 234 V AC，吸气 875 kPa(g) / 排气 2,520 kPa(g)。',
        deduction:
          '双凶同步根除，压缩机机械与电气均恢复巅峰健康状态，仓库免去 3,500+ 纽币冤枉更换费。',
      },
    ],
    stage5RepairAndSignOff: {
      rootCauseFinal:
        '单相压缩机双复合电气故障：1）35μF 运转电容衰减至 0.42μF（98.8% 失效）导致副绕组失相、压缩机 39A 堵转跳内部热保；2）主接触器 L1-T1 触点严重烧蚀碳化产生 14.6V 带载压降并烤脆线端。压缩机本体绕组完好无损。',
      partsAndTools: [
        '1 × 35 μF / 450 V AC P2 级防爆安全金属化薄膜运转电容（EN 60252 认证）',
        '1 × 重载 AC-3 级别 2 极 32A 交流接触器（230V AC 线圈，密闭防尘触点仓）',
        '耐高温镀锡铜冷压端子 + 棘轮压线钳 + 热缩管',
        '10 kΩ / 10 W 电容泄放电阻棒 + LOTO 锁具 + Fluke 376 FC / 87V / 1507 兆欧表',
      ],
      repairSteps: [
        '执行 LOTO 隔离开关挂锁与 Prove-Test-Prove 三步验电，使用 10 kΩ 泄放电阻对旧电容安全放电并复测确认 0V。',
        '拆下失效 35μF 旧电容，固定安装全新 35μF / 450V P2 级防爆运转电容，确保铁箍牢固无振动磨壳。',
        '拆除烧蚀旧接触器；将发蓝变脆的 T1/L1 导线末端剪掉 20 mm 至光亮紫铜芯，重新冷压耐高温镀锡端子并加套绝缘热缩管。',
        '换装全新 AC-3 重载防尘接触器，按厂家扭矩紧固主回路与控制线圈端子，拉扯测试无松脱，检查冷凝器翅片无堵塞、冷凝风机运转顺畅。',
        '撤除 LOTO 送电试机，监测压缩机首次平稳启动及连续 20 分钟运行电流、接触器压降、供电电压与冷媒温度压力，整理盖好电控盒防尘密封条。',
      ],
      acceptanceData: [
        '新电容安装前复测实值：35.2 μF（铭牌 35 μF ±5% 合格）',
        '压缩机绕组复核留档：C–R 1.6 Ω / C–S 3.5 Ω / R–S 5.1 Ω；500V 绝缘 > 550 MΩ',
        '启动平稳无嗡鸣，稳态运行电流 6.8 A RLA（铭牌 7.4 A），压机端电压 234 V AC',
        '新接触器满载压降：L1–T1 = 0.08 V AC，L2/N–T2 = 0.07 V AC（均远低于 0.2 V 优良线）',
        '连续制冷运行 20 min 过载未跳脱，吸气过热度 7.2 K，出风温度稳定在 11.8°C',
      ],
      nzJobSheetEn: `SIMPRO SERVICE REPORT — JOB #NZ-48305
Site: East Tamaki Logistics Warehouse — Packing Bay Condensing Unit
Asset: CU-02 | 230V 1Ph Commercial Air-Cooled Condensing Unit (R410A, 7.4A RLA / 39A LRA)
Reported Fault: Compressor humming loudly for ~4 seconds then clicking off on thermal overload; site suspected seized compressor.

Findings & Diagnostics:
1. Live clamp test captured 39.0 A locked-rotor current (LRA) for 4 s before internal Klixon trip.
2. Live voltage drop across contactor main pole L1–T1 measured 14.6 V AC under load (L2–T2 0.18 V AC); compressor terminal voltage sagged to 212 V AC.
3. Isolated via local rotary isolator (LOTO + Prove-Test-Prove), safely bled run capacitor via 10 kΩ discharge resistor (<0.2 V DC verified).
4. Isolated 35 μF / 440 V run capacitor tested at 0.42 μF (98.8% loss — open circuit).
5. Compressor windings verified healthy post-Klixon reset: C–R 1.6 Ω, C–S 3.5 Ω, R–S 5.1 Ω (1.6 + 3.5 = 5.1 Ω exact); 500 V DC Megger > 550 MΩ to earth.
6. Contactor L1–T1 silver contacts severely pitted/carbonized with heat-damaged T1 spade lug.

Rectification Works:
- Replaced defective run capacitor with new 35 μF 450 V AC P2 safety-rated capacitor.
- Trimmed heat-damaged T1/L1 conductor ends to clean copper, re-crimped heavy-duty insulated lugs, and installed new 32 A AC-3 rated dust-sealed contactor.
- Re-commissioned and monitored 20 min full cooling cycle.

Commissioning Readings:
- Smooth start (23.4 A brief inrush < 0.3 s), steady running current: 6.8 A RLA (Nameplate 7.4 A).
- Supply voltage at compressor: 234 V AC | Contactor drop: L1–T1 0.08 V AC, N–T2 0.07 V AC.
- Suction: 875 kPa(g) | Discharge: 2,520 kPa(g) | SH: 7.2 K | Supply Air: 11.8°C.
- Saved client full compressor replacement; unit operating reliably.`,
    },
    stage6PostMortem: {
      whatYouLearn: [
        '单相压缩机“嗡鸣 4 秒跳内部过载 + 满 LRA”的黄金三检法：先测活电接触器压降，再 LOTO 放完电脱线测电容 μF，最后等 Klixon 复位测 C-R + C-S = R-S 与 500V 绝缘。',
        '带载测压降（Voltage Drop）是抓隐性废接触器的神器：断电测通断蜂鸣档往往照样响（0.4 Ω 蜂鸣器会叫！），但一过 39A 堵转电流就会产生 14.6V 压降和 569 W 烤炉级发热！',
        '测电容必须脱线孤立、测前必须用电阻温和放电，严禁用螺丝刀短路打火——既保护仪表和自身，又防止电弧瞬间击穿接线片和电容极板。',
        '只要遇到接线端子发蓝发脆，必须剪短重压新线鼻，绝不能把氧化老化的旧线鼻直接插到新接触器上。',
      ],
      rookieTrapToAvoid:
        '两大经典翻车现场：第一类菜鸟被 39A 堵转吓唬住，没拆线测电容就直接给客户报 3,500 纽币换压缩机，结果被对手公司花 150 纽币配件修好丢掉整个大客户；第二类菜鸟只换了 35μF 电容听见压缩机转起来就开心收工，压根没测接触器 14.6V 压降，两周后半夜触点粘连把压机彻底干烧！',
      gameRuleTakeaway:
        '不测脱线电容不判压机死刑，不测带载压降不算电控过关——双凶齐查，一次断根！',
    },
  },
  {
    id: 'case-18',
    caseNo: 'CASE-18',
    title: '宁波寒潮风冷模块热泵外机冻成“冰坨子”且报水流/防冻，板换命悬一线',
    subtitle: '化霜 NTC 进水漂移 15K + Y 型过滤器堵塞引发双杀，防冻红线前的生死拆弹',
    family: 'rtu-ahu',
    familyLabel: '屋顶机 / 热泵 / AHU',
    region: 'CN',
    tier: 'Tier 2 优质区域工程商',
    difficulty: '大型综合 (100%+ 进阶)',
    provenance:
      '合成教学工单，非真实维修或验收记录。背景：新西兰 Temperzone/商业屋顶机与国内 AHU/热泵一线维保常见工况。',
    equipment:
      '商用风冷模块式冷热水热泵机组（65 kW × 4 模块并联 / R410A / 不锈钢钎焊板式换热器 BPHE / 10kΩ B=3950 NTC 化霜探头 / 压差水流开关）',
    siteContext:
      '浙江宁波商务写字楼屋面热泵机房，1 月强寒潮湿冷雨雪天气（室外干球 -3.0°C，相对湿度 88%，冬季极速结霜高危区），空调采暖水系统未加防冻乙二醇（纯水运行）。',
    skillTags: [
      '风/水侧优先切割',
      '传感器与信号验真',
      '热泵化霜与防冻保护',
      '复合故障排查',
    ],
    linkedKps: [
      'mind.three-realms-cut',
      'mind.cross-verify',
      'chiller.air-modular-freeze',
      'ctrl.reversing-valve',
      'sens.ntc',
    ],
    stage1ClientCall: {
      callerRole: '写字楼工程部值班主管',
      rawComplaint:
        '“急急急！今天宁波降温下冻雨，楼顶 2 号风冷模块彻底不化霜了，整台外机 V 型翅片全结成实心白冰坨子，采暖水温掉到 32°C，刚刚屏幕又跳出 E04 水流/防冻保护停机！值班师傅刚才试着按了一次强制化霜，刚切进去十几秒就又报防冻跳了，现在他打算短接水流开关强行开起来先把冰化掉，你看行不行？”',
      hiddenNoiseWarning:
        '立刻电话吼停值班师傅！绝对禁止短接水流开关或在水流不足时强行点击“强制化霜”！逆循环化霜瞬间板式换热器会从冷凝器变成零下蒸发器，一旦水流受阻，纯水在薄壁板换流道里 30 秒内就会结冰胀裂——高压 R410A 瞬间炸进水系统，整台模块两台涡旋压机进水全报废（直接损失 8–15 万元）！',
    },
    stage2SiteSurvey: {
      safetyFirst:
        '第一步先锁死“禁止强制化霜、禁止短接水流/防冻开关”铁令！冬季屋面结冰极度湿滑，防滑劳保鞋配位；拆卸 Y 型过滤器丝堵前必须先关闭该模块前后蝶阀并泄压排空，防温水喷溅与低温冻伤；拆测主控板 NTC 探头插头前务必切断模块控制电源。',
      fiveSenses30s:
        '【视】2 号模块双侧 V 型翅片已裹上 15–20 mm 厚实心白霜冰壳，底盘积冰封住半数排水孔，但主控屏赫然显示 `室外盘管温度 T_coil = +6.0°C`（肉眼可见的离谱谎言！）；【听】水泵虽在运转，但 2 号模块水侧进水管 Y 型过滤器处传来明显的节流嘶嘶水声；【触】2 号模块出水总管比旁边正常运转的 1 号、3 号模块明显偏凉，而探头测温确认外机铜管分液头冰寒刺骨。',
      telemetry: [
        {
          label: '控制器读取室外化霜盘管温度（T_coil）',
          value: '+6.0°C（系统误判未结霜，拒绝自动进入化霜）',
          normalRef: '结霜态应 ≤ -3.0°C（触发自动化霜）',
          status: 'alarm',
        },
        {
          label: 'K 型接触式温度计实测盘管 U 型弯铜管温度',
          value: '-9.0°C（与主控显示存在 15.0 K 致命偏差！）',
          normalRef: '与控制屏读数偏差 ≤ ±0.8 K',
          status: 'alarm',
        },
        {
          label: '模块支管总进水（Y 滤前）vs 板换进口压力',
          value: '355 kPa vs 245 kPa（Y 型过滤器独自吃掉 110 kPa 压降！）',
          normalRef: '洁净 Y 滤压降 < 10 kPa',
          status: 'alarm',
        },
        {
          label: '板式换热器本体进出口水压差（ΔP_BPHE）',
          value: '12 kPa（已跌破 18 kPa 压差水流开关断开红线）',
          normalRef: '35–42 kPa（额定满流量 11.2 m³/h）',
          status: 'alarm',
        },
        {
          label: '折光仪实测系统水乙二醇浓度',
          value: '0%（纯水，冰点 0.0°C，零防冻裕度）',
          normalRef: '江浙寒潮无伴热纯水系统需极严水力/防冻监控',
          status: 'warn',
        },
        {
          label: '强制化霜瞬态模块出水温度（历史报警记录）',
          value: '15 秒内由 34.5°C 暴跌至 3.2°C 触发防冻停机',
          normalRef: '化霜期出水温度维持 > 24°C，严禁低于 5°C',
          status: 'alarm',
        },
      ],
    },
    stage3Hypothesis: {
      promptQuestion:
        '现场一片狼藉：外机成了冰坨子，屏幕报着 +6.0°C 的假温度，且 Y 滤前后压降高达 110 kPa、板换本体压差仅剩 12 kPa。要同时保住十几万的板换并根除结冰，你的优先处置逻辑是什么？',
      options: [
        {
          id: 'opt-a',
          text: '先把外机厚冰用热水淋化，再拆开四通换向阀检查是不是阀芯卡死导致无法化霜。',
          isBestFirstMove: false,
          bossFeedback:
            '连主板都没发化霜指令，四通阀冤枉死了！屏上显示 T_coil = +6.0°C，主板压根觉得外机“春暖花开”，从来没给四通阀下过自动换向命令；而且不先清 Y 滤恢复水流量，哪怕换了新探头，等下自动进第一次化霜一样照冻爆板换！',
        },
        {
          id: 'opt-b',
          text: '先把水流压差开关调松到 8 kPa 防止误报警，再把主板手动化霜周期改成每 30 分钟定时强制化霜一次应急过冬。',
          isBestFirstMove: false,
          bossFeedback:
            '这是亲手给板式换热器签发死刑执行令！压差跌到 12 kPa 证明板换里水流快断了，你调松开关再定时强制化霜，等于让板换在几乎静止的纯水里当零下蒸发器，下一次化霜直接“砰”一声把不锈钢板片撑爆，水冷媒互窜全机报废！',
        },
        {
          id: 'opt-c',
          text: '双线并进、先水后电：严禁开机化霜，先隔离拆洗严重堵塞的 Y 型过滤器保住板换安全水流量，同时断电拆测化霜 NTC 探头阻值对照 R-T 表揪出 15K 漂移真凶，修复后再做受控四通阀化霜验收。',
          isBestFirstMove: true,
          bossFeedback:
            '教科书级别的商业热泵总工救火次序！记住铁律：水流量是板式换热器的“保命血脉”，任何时候排故都必须先恢复满流量再允许切入制冷/化霜循环！同时用接触温度计+万用表阻值交叉验真，直接扒光进水漏电 NTC 探头的画皮。',
        },
      ],
      bossMasterLogic:
        '【两起隐蔽故障如何合谋差点冻爆板换】1）传感器假象（NTC 进水并联漏电）：10kΩ B=3950 NTC 在真实盘管 -9.0°C 时阻值应为 55.03 kΩ；但探头不锈钢套管封装胶老化，冷凝水渗入形成约 44.6 kΩ 并联漏电阻，导致万用表测得总阻值跌至 24.64 kΩ——恰好对应 R-T 表上的 +6.0°C！主板被骗得团团转，永远不启动自动除霜，寒潮高湿下翅片迅速冻成实心冰壁。2）水力定时炸弹（Y 滤脏堵导致板换失流）：热泵采暖系统铁锈/焊渣把 2 号模块 Y 型过滤器滤网堵掉 70%，造成 Y 滤自身压降飙至 110 kPa，而板换本体流量暴跌、压差骤降至 12 kPa（跌破 18 kPa 保护值）。一旦人为盲目强制化霜，板换瞬间变为吸热蒸发器，低流速纯水在 15 秒内骤冷至 3.2°C——全靠防冻与水流双保护最后一秒救了它一命！',
    },
    stage4Verification: [
      {
        stepNo: 1,
        instrument: 'Fluke 52 II 接触式 K 型热电偶 + 控制器参数面板',
        action:
          '将 K 型热电偶涂导热硅脂紧贴室外化霜感温包所在的盘管下集管铜管，外裹保温棉稳定 3 分钟，对比主控面板 T_coil 实时读数。',
        observedReading:
          '实测盘管铜管真实温度 = -9.0°C；控制器面板读取 T_coil = +6.0°C，存在 15.0 K 正向虚高漂移。',
        deduction:
          '通过物理能量交叉验真（Cross-Verify），直接锁定控制逻辑拒绝自动除霜的根源在测温链路而非主板算法或四通阀。',
      },
      {
        stepNo: 2,
        instrument: 'Fluke 87V 数字万用表（欧姆档）+ 厂家 10kΩ B=3950 R-T 对照表',
        action:
          '断开控制电源，从主板拔下 T_coil 化霜 NTC 插头，直测阻值并对照标准 R-T 表；抽出感温套管检查密封胶与引线。',
        observedReading:
          '在 -9.0°C 盘管内实测 NTC 阻值为 24.64 kΩ（理论 -9.0°C 应为 55.03 kΩ；24.64 kΩ 恰好对应 +6.0°C！），抽出套管发现尾部灌封环氧开裂，倒出明显积水与铜绿。',
        deduction:
          '铁证如山：探头进水并联漏电导致阻值拉低、温度虚高 15K；替换标准 10kΩ 固定电阻模拟测试主板读数 25.0°C，证实主板采样通道完好。',
      },
      {
        stepNo: 3,
        instrument: '三点水压表核查（Y 滤前 / 板换进口 / 板换出口）+ 拆洗 Y 型过滤器',
        action:
          '关停 2 号模块，关闭进出水蝶阀泄压后拆开 DN65 Y 型过滤器法兰堵头，取出不锈钢滤网检查并核对冲洗前后压力分布。',
        observedReading:
          '拆出滤网时近 70% 网孔被黑褐色四氧化三铁磁铁矿泥、麻丝与焊接残渣堵死；清洗装回排气开阀后，Y 滤压降由 110 kPa 降至 6 kPa，板换本体压差由 12 kPa 瞬间回升至 38 kPa！',
        deduction:
          '彻底解除板换失流冻裂死劫，且压差水流开关在 38 kPa 下稳固闭合，无需触碰任何安全保护设定值。',
      },
      {
        stepNo: 4,
        instrument: '温水辅助预融 + 红外测温仪 + 歧管表监控受控除霜全周期',
        action:
          '更换防水型新 NTC 探头并正确装入感温套管后，先以 30–35°C 温水浇除底部硬冰防冰块砸坏翅片，再在 38 kPa 满水流下启动受控测试除霜，全程监视四通阀换向、排气吸气转换与板换出水温度。',
        observedReading:
          '开机后主控立即准确显示 T_coil = -8.6°C 并自动触发除霜：四通阀“咔嚓”干脆换向，室外高压热气迅速融冰，3 分 40 秒盘管温升至 +14.0°C 准点退出除霜；全程板换压差稳在 38 kPa，最低出水温度维持在 29.5°C（远高于 5°C 防冻警戒线）。',
        deduction:
          '四通阀换向、自动除霜进入/退出逻辑、板换水力换热与防冻安全链 100% 恢复闭环。',
      },
    ],
    stage5RepairAndSignOff: {
      rootCauseFinal:
        '双故障叠加险酿板换冻裂：1）室外化霜 NTC 探头灌封开裂进水产生并联漏电，在 -9.0°C 真实结霜态下误报 +6.0°C（偏差 15K），导致自动除霜永久失灵、外机冻成冰坨；2）模块支管 Y 型过滤器被系统铁锈焊渣堵塞 70%，使板换本体水压差暴跌至 12 kPa，触碰水流/防冻保护红线。',
      partsAndTools: [
        '1 × 原厂防水不锈钢双层热缩封装 10kΩ（B=3950）化霜盘管 NTC 传感器',
        '耐低温导热硅脂 + 含胶防水双壁热缩管 + 耐候尼龙扎带',
        'DN65 Y 型过滤器专用备用密封垫片 + 高压水冲洗枪 + 除锈毛刷',
        'Fluke 87V 万用表 + Fluke 52 II 接触式温度计 + 0–0.6 MPa 精密水压表 + 乙二醇折光仪',
      ],
      repairSteps: [
        '第一时间口头及挂牌禁止现场任何人员短接水流开关或强制化霜；关闭 2 号模块水侧进出蝶阀，打开排污阀泄压。',
        '拆开 DN65 Y 型过滤器彻底清除黑泥焊渣并冲洗滤网，更换新密封垫复位紧固；微开进水阀通过高点排气阀排尽空气，开启进出蝶阀确认板换压差恢复至 38 kPa 且循环水泵运行平稳。',
        '停电拔除失效化霜 NTC，清除感温套管内积水与铜绿；将新防水 NTC 蘸涂导热硅脂插至套管底部，管口封耐候硅胶，引线向下做“滴水弯（Drip Loop）”防冷凝水顺线倒灌，线缆接头套含胶双壁热缩管防水。',
        '用 30–35°C 温水配合塑料铲轻柔清除底盘硬冰与排水孔冰堵（严禁铁锤敲冰或开水骤浇），防止化霜水排不出二次结冰顶裂铜管。',
        '通电核对新探头读数与 K 型热电偶误差 < 0.3 K；触发并完整观察一个自动除霜周期（进霜—四通阀换向—融冰排水—+14°C 退出—恢复制热），同时巡检同机房 1/3/4 号模块的 Y 滤压降与 NTC 读数预防连环爆雷。',
      ],
      acceptanceData: [
        '新化霜 NTC 实测读数与 K 型接触表一致（误差 ≤ 0.3 K），彻底消除 15 K 漂移',
        'Y 滤清洗后压降 6 kPa（原 110 kPa），板换本体进出口水压差稳定在 38 kPa（额定满流）',
        '自动除霜 3 min 40 s 干净融冰，+14.0°C 准时退出，四通阀换向干脆无串气',
        '除霜全过程模块出水最低温度 29.5°C（原险跌至 3.2°C），零水流/防冻报警',
        '恢复制热 30 min 后供回水温度 43.0°C / 38.2°C（ΔT = 4.8 K），高压 2,840 kPa(g) 稳态输出',
      ],
      nzJobSheetEn: `SIMPRO-STYLE SERVICE REPORT — JOB #CN-NB-2094
Site: Ningbo Commercial Office Tower — Rooftop Heat Pump Plantroom
Asset: Module #2 | 65 kW Air-Cooled Modular Heat Pump (R410A, Brazed Plate Heat Exchanger)
Reported Fault: Outdoor V-coil frozen solid during -3°C / 88% RH winter snap; defrost failing to initiate; E04 Water Flow / Anti-Freeze trip during manual defrost attempt.

Findings & Diagnostics:
1. Instructed site team immediately NOT to bridge flow switch or force defrost (imminent BPHE freeze-burst risk with 0% glycol pure water).
2. Cross-verified outdoor coil temperature: calibrated K-type thermocouple read -9.0°C while controller displayed +6.0°C (+15.0 K error).
3. Isolated coil defrost NTC (10 kΩ @ 25°C, B=3950): measured 24.64 kΩ instead of expected 55.03 kΩ at -9.0°C due to moisture ingress inside cracked probe sleeve.
4. Hydronic pressure audit: 110 kPa drop across inlet DN65 Y-strainer (355 kPa upstream / 245 kPa downstream), collapsing BPHE differential pressure to 12 kPa (below 18 kPa flow switch cut-out) and driving leaving water down to 3.2°C on defrost.

Rectification Works:
- Isolated Module #2 hydronically, removed & cleaned 70%-blocked Y-strainer (magnetite sludge/weld debris), re-gasketed and bled air.
- Replaced waterlogged defrost NTC with waterproof-sealed 10 kΩ probe, applied thermal paste, added downward drip loop & adhesive heat-shrink.
- Cleared drain pan ice blockage with warm water to restore free condensate drainage.

Commissioning Readings:
- Post-clean Y-strainer ΔP: 6 kPa | BPHE ΔP: 38 kPa (nominal flow restored).
- Defrost NTC verified within ±0.3 K of K-type reference.
- Full automatic defrost verified: crisp 4-way valve shift, clean coil melt in 3m 40s, terminated at +14.0°C; minimum leaving water temp held safe at 29.5°C.
- Heating stabilized at 43.0°C supply / 38.2°C return (ΔT 4.8 K), zero alarms.

Recommendations:
- Clean Y-strainers on Modules #1, #3, #4 immediately and schedule 20–25% inhibited propylene glycol dosing or standby trace-heating audit prior to next cold snap.`,
    },
    stage6PostMortem: {
      whatYouLearn: [
        '水力直觉纠偏：Y 型过滤器堵塞时，**过滤器前后压降暴涨（110 kPa）**，但**板换本体进出口压差反而暴跌（12 kPa）**——分清测压点位置才能一秒定位堵点是在过滤器还是在板换内部！',
        '热敏电阻 NTC 进水漏电永远呈现“并联电阻效应”：总阻值被拉低 → 对负温度系数 NTC 而言就是**虚报高温**（真实 -9°C 报 +6°C），在冷链/热泵除霜里堪称头号隐形杀手。',
        '风冷热泵在纯水系统冬季运行时，**水流开关与防冻探头是板式换热器的最后一道生命线**，任何情况下严禁短接或调低保护值去跑强制化霜。',
        '更换室外感温探头一定要做“套管排水 + 导热硅脂 + 引线朝下滴水弯”，否则两个雨季后照样顺着电线毛细进水重演悲剧。',
      ],
      rookieTrapToAvoid:
        '价值 15 万元的血泪教训：很多现场值班员和新手觉得“先短接水流开关，按强制化霜把外机冰化掉再说”，结果在流量严重不足的纯水板换里强切逆循环，不到半分钟板换内部薄不锈钢片直接结冰胀破，氟水互窜、整机两台压缩机连同整个风冷模块彻底报废！',
      gameRuleTakeaway:
        '水未通严禁化霜，屏上温度必须拿实体温度计验真；短接水流开关等于亲手引爆板式换热器！',
    },
  },
  {
    id: 'case-19',
    caseNo: 'CASE-19',
    title: '奥克兰写字楼 AHU 办公室闷热且 CO2 破 1,350 ppm，BMS 却显示“新风 80%、水阀 100%”',
    subtitle: '四角交叉验真拆穿“假 BMS 图形”：新风阀执行器打滑空转 + 冷冻水二通阀 0–10V 逻辑反向',
    family: 'rtu-ahu',
    familyLabel: '屋顶机 / 热泵 / AHU',
    region: 'NZ',
    tier: 'Tier 1 原厂/大型承包商',
    difficulty: '中级实战 (85分必会)',
    provenance:
      '合成教学工单，非真实维修或验收记录。背景：新西兰 Temperzone/商业屋顶机与国内 AHU/热泵一线维保常见工况。',
    equipment:
      '商业写字楼组合式空气处理机组 AHU-L14（6,500 L/s 冷冻水型 / Belimo 0–10V 新风风阀执行器 NM24A-SR / Belimo 0–10V 比例积分冷冻水二通调节阀 / 室内 CO2 与温度联网 BMS）',
    siteContext:
      '奥克兰 CBD（Central Business District）甲级写字楼 14 层开放式办公区（容纳 110 名员工），上周刚刚由外包自控商更换过一只故障冷冻水阀执行器。',
    skillTags: [
      '传感器与信号验真',
      '屋顶机与风柜维保',
      '复合故障排查',
      '风/水侧优先切割',
    ],
    linkedKps: [
      'mind.five-senses-30s',
      'mind.cross-verify',
      'bas.ahu',
      'sens.signals',
    ],
    stage1ClientCall: {
      callerRole: 'CBD 甲级写字楼高级设施经理（Senior Facilities Manager）',
      rawComplaint:
        '“14 楼大租户炸锅了！员工全喊头昏犯困热得受不了，他们自己拿便携表测 CO2 都飙到 1,400 ppm 了，室温 26.8°C！但我在中控室 BMS 电脑上看 AHU-L14 画面一切正常——新风阀开度反馈 80%，冷冻水二通阀 100% 全开，送风机 VSD 也跑在 48 Hz！所以我怀疑是地下室冷机房的冷冻水不够冷，你直接去地下室查冷机吧！”',
      hiddenNoiseWarning:
        'BMS 屏幕永远只代表“电子反馈信号”，绝不等于“机械轴真转了”或“冷水真流进表冷器了”！更不能顺着甲方的话直接钻地下室查冷机——其它楼层都没投诉，99% 病根就在 14 楼这台 AHU 现场的机电执行末端！',
    },
    stage2SiteSurvey: {
      safetyFirst:
        '进入 14 楼 AHU 机房先确认地面无积水，开启表冷段或混风段检修门前必须按压急停/隔离送风机 VSD（防强负压吸门夹手与风叶卷入）；测试 24V AC 控制回路与 0–10V DC 模拟量信号时防止表笔短接烧毁控制变压器或 DDC 模拟输出口；调整风阀 U 型夹钳时严防手指伸入风阀叶片联动剪口。',
      fiveSenses30s:
        '【嗅】刚出 14 楼电梯步入办公区就明显感到空气浑浊沉闷、热气扑面；【视】推开 AHU 机房门，看到新风阀执行器黄色指针明晃晃停在 80% 位置，但仔细盯住风阀镀锌方轴端面刻槽——轴槽竟然纹丝不动地横在 0° 关闭位！拿纸巾凑近新风百叶入口，纸巾垂直下垂一动不动；【触】探头测温确认冷冻水二通调节阀上游供水管冰凉挂水珠（约 7°C），可一过二通阀进入表冷器的下游支管和回水管居然跟室温一样温热（22°C+）！',
      telemetry: [
        {
          label: '办公区实测室温 / CO2 浓度（Testo 400）',
          value: '26.8°C / 1,420 ppm（严重闷热缺氧）',
          normalRef: '21.5–22.5°C / < 800 ppm（NZS 4303 优良线）',
          status: 'alarm',
        },
        {
          label: 'BMS 画面显示：新风阀反馈 / 冷冻水阀指令',
          value: 'FA Damper Feedback 80% / CHW Valve Cmd 100%',
          normalRef: '与现场机械开度、气流/水力完全一致',
          status: 'warn',
        },
        {
          label: '新风入口实测风速（风速仪）/ 阀轴机械位',
          value: '0.1 m/s（几乎零进风）/ 轴端刻槽在 0° 全关位',
          normalRef: '2.8–3.5 m/s / 轴槽与执行器指针同步 80%',
          status: 'alarm',
        },
        {
          label: 'CHW 阀上游供水 / 表冷器出水温度',
          value: '阀前供水 7.1°C（冰凉）/ 阀后出水管 22.4°C（无水流）',
          normalRef: '供水 7.0°C / 回水 12.0–13.0°C（ΔT 5–6 K）',
          status: 'alarm',
        },
        {
          label: 'AHU 表冷器迎风 / 出风温度',
          value: '进风 25.6°C / 出风 25.4°C（ΔT = 0.2 K，零制冷）',
          normalRef: '出风 12.0–13.5°C（降温 ΔT 10–13 K）',
          status: 'alarm',
        },
        {
          label: 'CHW 阀执行器 Y 端实测电压 vs 阀体机械刻度',
          value: 'Y–GND = 9.96 V DC（真 100% 指令）/ 铜阀体指示 0% CLOSED',
          normalRef: '10.0 V DC 对应阀体机械 100% OPEN',
          status: 'alarm',
        },
      ],
    },
    stage3Hypothesis: {
      promptQuestion:
        '现场 30 秒已经彻底打脸 BMS 电脑画面：冷机房来的 7.1°C 冷冻水完好无损停在阀前，但表冷器温差只有 0.2K，新风百叶风速只有 0.1 m/s。你的下一步验证策略是什么？',
      options: [
        {
          id: 'opt-a',
          text: '既然 BMS 显示新风 80%、水阀 100%，那说明 DDC 控制器死机锁住了数据，先直接把 14 楼整套 DDC 断电重启，不行就报修让自控公司重刷程序。',
          isBestFirstMove: false,
          bossFeedback:
            '经典的“甩锅给程序”偷懒思维！你连万用表都没量 Y 端电压、连手都没去晃一下新风阀 U 型卡箍，重刷十遍 DDC 程序也拧不紧松脱的铁螺栓，也拨不回被人拔反的物理拨码开关！',
        },
        {
          id: 'opt-b',
          text: '贯彻“机—电—控三层边界切分”：实测新风阀夹紧卡箍与风阀轴是否打滑脱扣；同时用万用表测 CHW 水阀 Y 端 0–10V 信号并手动给 0V 测试，核查上周新换执行器的正反作用拨码（Direct/Reverse DIP）与阀体开闭方向。',
          isBestFirstMove: true,
          bossFeedback:
            '绝对的 Tier 1 商业暖通老法师！BMS 的反馈线接在执行器内部齿轮电位器上，根本不知道外面阀轴滑没滑；而 0–10V 比例阀执行器如果正反作用（CW/CCW）拨反，BMS 越喊热发 10V，它把阀关得越死！用实体风速、管温、轴槽和电压四方互证，两分钟直接一锅端！',
        },
        {
          id: 'opt-c',
          text: '表冷器下游管子不凉肯定是二通阀里面阀芯卡死或表冷器气堵，马上停水拆下整只二通阀解体，同时把新风风管手调阀再开大。',
          isBestFirstMove: false,
          bossFeedback:
            '典型“先上大锤后动脑”的高成本返工！在没用万用表确认 0–10V 信号和执行器转向之前就去放水拆管道，折腾两小时搞得机房满地黑水，最后装回去通上 10V 照样关死，白挨物业经理一顿骂！',
        },
      ],
      bossMasterLogic:
        '【拆穿 BMS 两大“合法假象”】1）机械脱耦假反馈（新风阀）：Belimo 风阀执行器的反馈信号 U（8.0 V = 80%）取自执行器内部齿轮组，而不是风阀叶片本身！因为固定风阀铁轴的 U 型锁紧螺栓松脱，电机带着内部齿轮空转到 80% 欢快地向 BMS 汇报“已开 80%”，而外面的钢轴和风阀叶片其实死死卡在 0° 全关位 → 办公室零新风、CO2 暴冲 1,420 ppm。2）控制极性反转（冷冻水阀）：上周外包商更换新执行器后，未按阀体旋转开闭方向核对执行器外壳上的 `0/1（CW/CCW 或 Direct/Reverse）` 拨码开关，误设为反作用（10V→关，0V→开）！结果室温越高，BMS 拼命输出 10.0V（100% 制冷需求），反而把冷冻水二通阀压死在 0% 全关位，形成灾难性的正反馈死锁！',
    },
    stage4Verification: [
      {
        stepNo: 1,
        instrument: '手电筒 + 记号笔 + 手动盘动检查（LOTO 停风机后开舱）',
        action:
          '打开 AHU 混风段检修门观察新风阀百叶实际状态，同时在外部轻触检查 Belimo NM24A-SR 执行器 U 型卡箍与风阀主轴配合。',
        observedReading:
          '执行器刻度盘指在 80%，但舱内整排铝合金新风阀叶片 100% 密闭在关闭位；U 型夹紧螺母松动超过 3 圈，风阀方轴可在执行器夹口内自由打滑空转！',
        deduction:
          '铁证 1：新风阀执行器与风阀主轴机械脱耦，BMS 80% 反馈纯属“空转假象”，直接导致 CO2 > 1,350 ppm。',
      },
      {
        stepNo: 2,
        instrument: 'Fluke 117 万用表（DCV 档）+ 观察阀体机械刻度槽',
        action:
          '在冷冻水二通阀执行器接线排测量 24V 供电及 Y（指令输入）对 GND 电压，同时对比旋转阀杆端面机械指示槽（与管路平行=全开，垂直=全关）。',
        observedReading:
          '电源 24.4 V AC 正常，控制信号 Y = 9.96 V DC（BMS 100% 制冷指令已准确送达！），但黄铜阀杆端面刻槽与水管呈 90° 垂直，机械位于 0% 全关状态。',
        deduction:
          '排除 DDC 无输出和冷机房供水问题，锁定故障在执行器与阀体转向匹配上。',
      },
      {
        stepNo: 3,
        instrument: '拔除 Y 信号线 / BMS 手动给 0V 测试 + 检查执行器拨码开关',
        action:
          '让 BMS 将 CHW 阀临时指令从 100%（10V）拉低至 0%（0V）（或断开 Y 端信号），同时观察阀杆旋转方向及阀后供水管温度变化，核对执行器正面 DIP 拨码位置。',
        observedReading:
          '给 0V 瞬间，执行器立刻反向转动将阀杆拧到与管路平行（100% 全开）！10 秒内冰冷的 7.1°C 冷冻水哗哗涌入表冷器，阀后管温骤降至 7.3°C！检查外壳拨码开关发现被拨在 Reverse（反作用）档位。',
        deduction:
          '铁证 2：无需拆管换阀！冷冻水阀芯完全顺滑，100% 实锤为上周更换执行器后 0–10V 正反作用拨码设反，导致“越要制冷关得越死”。',
      },
      {
        stepNo: 4,
        instrument: 'Testo 417 叶轮风速仪 + K 型双通道测温仪 + BMS 阶梯联调（0%→50%→100%）',
        action:
          '紧固并涂防松漆标记新风阀轴、拨正水阀 DIP 开关并执行自整定（Adaption）后，由 BMS 依次下发 0% / 50% / 100% 指令，逐档验证现场物理叶片、水阀开度、进风风速与盘管温差。',
        observedReading:
          '新风阀 80% 指令下叶片精准开启约 72°、新风口风速升至 3.2 m/s；CHW 阀 100%（10.0V）指令下冷水供回 7.0°C / 12.6°C（水侧 ΔT = 5.6 K），AHU 出风温度由 25.4°C 骤降至 12.8°C（风侧 ΔT = 11.4 K）。',
        deduction:
          '机、电、控三层完全闭环一致，现场物理状态与 BMS 图形 100% 同频。',
      },
    ],
    stage5RepairAndSignOff: {
      rootCauseFinal:
        '双末端机电/控制脱节故障：1）新风风阀执行器 U 型主轴夹紧螺栓松脱打滑，执行器空转上报 80% 假反馈而叶片实际 100% 闭死，导致办公区零新风、CO2 突破 1,420 ppm；2）冷冻水二通调节阀新换执行器的 0–10V 动作方向拨码设反（反作用），BMS 发 10V 满载制冷反而将水阀死死关闭。',
      partsAndTools: [
        '油漆防松标线笔（Paint Marker，用于轴端-夹钳对位见证线）',
        '10 mm / 13 mm 棘轮套筒扭矩扳手 + 中强度螺纹防松胶（Loctite 243）',
        '精密小一字螺丝刀（拨码开关及端排专用）',
        'Fluke 117 万用表 + Testo 417 风速仪 + 便携 CO2/温湿度仪 + 接触式温度计',
      ],
      repairSteps: [
        'LOTO 隔离 AHU-L14 送风机并打开混风段检查门，手动盘动新风阀叶片确认全行程 0°–90° 顺畅无卡阻、叶片橡胶密封条完好，将其准确置回 0° 全关机械限位。',
        '将 Belimo 新风执行器手动离合复位至 0° 起点，检查方轴防滑齿咬合面（必要时轻锉出小平面防圆轴打滑），点涂螺纹防松胶并按规定扭矩锁紧 U 型夹紧螺母；用白色油漆笔跨接“风阀轴端—夹钳—执行器壳体”画一道清晰对位见证线（Match-Mark），今后一眼就能识别是否再打滑。',
        '切换冷冻水二通阀执行器外壳上的动作方向 DIP 开关至 Direct Acting（正作用：0V 全关 / 10V 全开），长按 Adaption（自学习/行程自适应）按钮让执行器完整走一遍 0–100% 机械限位并确认阀杆槽与指令完全同步。',
        '恢复送风机运行，联系 BMS 中控室对新风阀与冷冻水阀分别执行 0% → 50% → 100% 阶梯点对点验证（Point-to-Point Commissioning），现场亲眼确认叶片与阀体机械随动、冷水进出温差和出风温度建立。',
        '持 CO2 与温湿度仪回到 14 楼开放式办公区连续复测 35 分钟，确认新风置换达标、室温回归设定点后向 Senior FM 签字交机。',
      ],
      acceptanceData: [
        '新风阀 80% 指令实测叶片同步开启，新风口平均风速 3.2 m/s（原 0.1 m/s），已做油漆对位标线',
        'CHW 二通阀 10.0 V DC 指令下物理全开：供水 7.0°C / 回水 12.6°C，水侧 ΔT = 5.6 K',
        'AHU-L14 混合进风 24.2°C / 表冷出风 12.8°C，空气降温 ΔT = 11.4 K（原 0.2 K）',
        '35 分钟后 14 楼办公区 CO2 由 1,420 ppm 降至 640 ppm，室温由 26.8°C 平稳回落至 22.1°C',
        'BMS 趋势图与现场仪表、机械行程 100% 核对一致，未触动冷机房任何正常设备',
      ],
      nzJobSheetEn: `SIMPRO SERVICE REPORT — JOB #NZ-48412
Site: Auckland CBD Commercial Tower — Level 14 Plantroom & Open-Plan Tenancy
Asset: AHU-L14 (6,500 L/s Chilled Water AHU — Belimo 0–10V Actuators & BMS Integrated)
Reported Fault: Tenancy overheating (26.8°C) and stuffy air (CO2 > 1,350 ppm) despite BMS showing Fresh Air Damper 80% and CHW Valve 100%.

Findings & Diagnostics:
1. Physical inspection disproved BMS graphics (chilled water plant confirmed healthy at 7.1°C supply upstream of AHU valve).
2. Fresh Air Damper (Belimo NM24A-SR): actuator spindle U-bolt clamp had worked loose; actuator rotated to 80% sending false 8.0 V feedback to BMS while damper shaft & blades remained stuck 100% closed (intake velocity 0.1 m/s).
3. CHW 2-Way Modulating Valve: measured Y input = 9.96 V DC (genuine 100% BMS call), yet brass valve stem notch sat at 0% CLOSED and off-coil air ΔT was only 0.2 K (25.6°C on / 25.4°C off). Commanding 0 V immediately opened valve — confirmed Reverse-Acting DIP switch had been left inverted following recent third-party actuator replacement.

Rectification Works:
- Isolated AHU fan, verified free damper blade travel (0°–90°), aligned shaft at 0° closed stop, applied thread-locker & torqued Belimo U-bolt clamp, and applied paint-pen witness match-mark across spindle and clamp.
- Reconfigured CHW actuator DIP switch from Reverse to Direct Acting (0 V closed / 10 V open) and ran actuator auto-stroke adaption.
- Conducted 0% / 50% / 100% point-to-point BMS functional verification for both dampers and valve.

Commissioning Readings:
- Fresh Air Intake Velocity (80% BMS): 3.2 m/s (was 0.1 m/s).
- CHW Coil (10.0 V call): Supply 7.0°C / Return 12.6°C (Water ΔT 5.6 K) | Air-On 24.2°C / Air-Off 12.8°C (Air ΔT 11.4 K).
- Tenancy verified after 35 min: CO2 reduced from 1,420 ppm to 640 ppm; space temp stabilized at 22.1°C.

Recommendations:
- Mandate physical stroke & paint-mark sign-off in commissioning checklists after any BMS actuator replacement.`,
    },
    stage6PostMortem: {
      whatYouLearn: [
        'BMS 黄金反直觉法则：**电脑屏幕上的百分比只是执行器内部电位器的自说自话**，永远不能替代机房里亲眼看轴槽、用探头核对管温、亲测风速的物理验真！',
        '所有 0–10V 比例阀执行器更换后都必须做 `0% → 50% → 100%` 实体流向验证：如果没验证极性，正反作用拨错就会制造出“室温越高越关阀”的完美隐形灾难。',
        '给风阀轴端与执行器夹钳跨画一道油漆笔见证线（Match-Mark）是 Tier 1 维保神技：以后任何巡检只需手电一照，线断了就是轴滑了，3 秒抓现行。',
        '遇到单层楼宇闷热不要盲目听信物业跑去折腾中央冷机房，先查本层 AHU 阀前冷水管温——阀前 7°C 冰凉就一锤定音“冷源无罪，病在末端”。',
      ],
      rookieTrapToAvoid:
        '菜鸟最容易被 BMS 精美动效催眠：看到屏幕绿油油的“新风 80%、水阀 100%”，就天真地以为 AHU 没毛病，屁颠屁颠跑去地下室乱调冷冻水泵频率、甚至给冷机降设定出水温度，折腾一整天浪费几万度电，14 楼员工照样在 1,400 ppm 二氧化碳里缺氧发飙。',
      gameRuleTakeaway:
        'BMS 画面只当报案线索，绝不当破案证据——看轴槽、测管温、验风速，物理实测永远一票否决电脑画面！',
    },
  },
  {
    id: 'case-20',
    caseNo: 'CASE-20',
    title: '商业餐饮酒楼吊顶风管机天花板狂滴脏水，且回气管一路白霜直逼压机吸气口',
    subtitle: '油泥糊死风轮 + 8μF 风机电容跌至 2.9μF + 负压段缺深水封 P 弯，切忌手痒加氟或乱拧 TXV！',
    family: 'rtu-ahu',
    familyLabel: '屋顶机 / 热泵 / AHU',
    region: 'CN',
    tier: 'Tier 2 优质区域工程商',
    difficulty: '中级实战 (85分必会)',
    provenance:
      '合成教学工单，非真实维修或验收记录。背景：新西兰 Temperzone/商业屋顶机与国内 AHU/热泵一线维保常见工况。',
    equipment:
      '商业餐饮大堂 10 HP 吊顶暗装风管式空调箱（R410A / 热力膨胀阀 TXV / 负压抽吸式单相 PSC 多翼离心风机 / 8μF 450V 风机运转电容）',
    siteContext:
      '国内繁华商业街大型川湘/火锅酒楼二层开放式餐厅大堂，紧邻明档厨房出菜口，油烟重、全天营业 14 小时，检修口隐蔽在石膏板吊顶内。',
    skillTags: [
      '风/水侧优先切割',
      '过热度/过冷度定诊',
      'LOTO 与电容放电',
      '电容与接触器检测',
      '复合故障排查',
    ],
    linkedKps: [
      'mind.five-senses-30s',
      'mind.three-realms-cut',
      'ref.sh-sc-matrix',
      'comp.capacitors',
      'safe.loto',
      'safe.capacitor-discharge',
    ],
    stage1ClientCall: {
      callerRole: '酒楼前厅经理',
      rawComplaint:
        '“师傅快救命！大堂正中央石膏板吊顶滴滴答答往下漏黑黄油水，差点滴客人火锅里！我爬梯子顺着检修口摸了下外面连过去的粗铜管，整根裹满白冰霜一直冻到屋顶室外机压缩机屁股上了！前天找路边摊师傅看了一眼，他说‘管子结霜就是缺雪种，要不就是膨胀阀开大了’，让我买两瓶 R410A 再拧小膨胀阀，我怕越修越坏赶紧叫你们正规公司来！”',
      hiddenNoiseWarning:
        '“粗管（回气管）结满白霜直逼压机吸气口”是**严重液击（Liquid Slugging）前兆**，再晚半小时涡旋盘就要被液态冷媒打碎！路边摊把“细管（液管）缺氟节流结霜”和“粗管（回气管）换热崩盘回液结霜”完全混为一谈——此刻敢补雪种，直接送压缩机上路！',
    },
    stage2SiteSurvey: {
      safetyFirst:
        '酒楼大堂人字梯登高作业先清场拉警戒带、垫防滑脚垫防地板油渍打滑；伸入吊顶检修前先断开室内机与室外机双路空开执行 LOTO，避免风轮卷手及触电；拆测室内风机 8μF 运转电容前必须用泄放电阻放电确认 0V；化学清洗油污翅片时铺设接水防漏布并做好餐桌遮盖防护。',
      fiveSenses30s:
        '【视】室外机大口径保温回气管外层凝满水珠，剥开端头保温发现从吸气截止阀到气液分离器（Accumulator）挂满厚白冰霜；爬梯打开室内吊顶检修口，风柜接水盘早已积满浑浊油水沿边溢流，蒸发器迎风面和离心风轮叶片糊着一层黏腻发黄的厨房油泥棉被！；【听】把耳朵贴近吊顶冷凝水排水管出口，竟听到持续的“咕噜、咕噜”往里倒吸空气的声音，水流一滴都下不来；但一按停室内风机，水立刻哗啦啦往外涌出一大股！；【触】大堂风口几乎吹不出风，室内风机外壳烫手、转速肉眼可见慢得像老牛拉车。',
      telemetry: [
        {
          label: '室外机吸气压力 / 饱和蒸发温度（R410A）',
          value: '512 kPa(g) / -8.0°C（严重跌破冰点）',
          normalRef: '830–900 kPa(g) / +5.0–+7.0°C',
          status: 'alarm',
        },
        {
          label: '压机吸气口实测管温 / 吸气过热度（SH）',
          value: '-7.4°C / SH = 0.6 K（近零过热，液击临界！）',
          normalRef: '11–14°C / SH = 5.0–8.0 K',
          status: 'alarm',
        },
        {
          label: '室外机液管过冷度（SC）',
          value: '6.2 K（高压 2,410 kPa(g)，正常）',
          normalRef: '5.0–8.0 K',
          status: 'normal',
        },
        {
          label: '室内 PSC 风机运行电流（铭牌 1.6 A）',
          value: '0.85 A（严重失速、出力减半）',
          normalRef: '1.35–1.60 A（额定转速风量）',
          status: 'alarm',
        },
        {
          label: '风柜负压段接水盘舱室静压',
          value: '-180 Pa（约 -18.4 mm H2O 负压抽吸）',
          normalRef: '负压段排水口必须配深水封 P 弯抵消负压',
          status: 'warn',
        },
        {
          label: '室内排水管结构检查',
          value: '直管平接无 P 弯（风机一开即倒吸空气憋水溢盘）',
          normalRef: '水封高度 H ≥ 负压水柱 + 25 mm（实做 65 mm）',
          status: 'alarm',
        },
      ],
    },
    stage3Hypothesis: {
      promptQuestion:
        '实测九宫格数据已经摆在眼前：低吸气压力（512 kPa / -8°C）+ 近零过热度（SH = 0.6 K）+ 正常过冷度（SC = 6.2 K），同时风机电流偏低且排水口“咕噜吸气”。怎么一剑定乾坤？',
      options: [
        {
          id: 'opt-a',
          text: '严守 SH/SC 九宫格与风侧优先铁律：绝对不碰冷媒与 TXV！立即停机防液击，LOTO 放完电测室内风机 8μF 电容、深度除油清洗蒸发器与离心风轮，并按负压静压值重做带清扫口的深水封 P 弯。',
          isBestFirstMove: true,
          bossFeedback:
            '20 年商业暖通总工的降维打击！低吸压 + 零过热 + 正常过冷 = 铁板钉钉的“室内风侧换热崩盘”，跟缺氟（高过热+低过冷）完全相反！你一把抓齐“油泥堵风轮 + 电容衰减失速 + 负压缺 P 弯憋水”三连环真凶，既救了压机免液击，又一次根治酒楼滴水！',
        },
        {
          id: 'opt-b',
          text: '吸气过热度都掉到 0.6K 回液了，说明热力膨胀阀（TXV）开度太大供液过量，先顺时针拧紧 TXV 调节杆 3 圈把过热度调到 7K 再说。',
          isBestFirstMove: false,
          bossFeedback:
            'TXV 史上最大冤案！蒸发器表面糊满厨房油泥、风机转速跌了一半，根本没有热风吹过盘管，冷媒液珠压根吸不到热量气化！你硬把无辜的 TXV 拧死，等以后别人洗干净盘管，系统立马变成供液不足高温烧机！永远不要用调阀去掩盖风侧脏堵！',
        },
        {
          id: 'opt-c',
          text: '吸气压力只有 512 kPa 明显偏低还结白霜，按经验先补 1.5 kg R410A 把低压抬到 850 kPa，再拿高压气枪把排水管吹通。',
          isBestFirstMove: false,
          bossFeedback:
            '直接处决压缩机的自杀操作！当前过冷度 6.2K 说明一点都不缺氟，吸气过热度已经只有 0.6K 正在往气液分离器灌液态冷媒，你再往里加 1.5 kg 氟，液态冷媒直接冲穿压缩机吸气腔把涡旋盘打得粉碎！而且排水管根本不是堵了，是负压缺 P 弯倒吸空气，吹十遍气枪开风机照样溢水！',
        },
      ],
      bossMasterLogic:
        '【九宫格定诊 + 餐饮风柜三连击】1）过热度/过冷度九宫格一秒辟谣：缺氟的特征是“高过热度 + 低过冷度”，而本机是“低吸压（512 kPa）+ 极低过热度（0.6 K）+ 正常过冷度（6.2 K）”——这正是室内蒸发器无法从空气吸热的铁证！2）风量崩盘双真凶：厨房油烟将翅片与多翼离心风轮凹槽塞满油泥（叶片失去气动翼型几乎不抓风），叠加单相 PSC 风机 8μF 运转电容衰减至 2.9μF（容量损失 63.7%），风量惨跌至不足设计值 35%，液态冷媒在蒸发器里沸腾不完，一路冲回压缩机吸气口结白霜，距液击爆机仅一步之遥！3）天花漏水真凶（负压段无 P 弯）：抽吸式风柜蒸发器盘管处于风机进风侧（-180 Pa 负压 = 18.4 mm 水柱），没有深水封存水弯隔离大气，外界空气从排水管猛烈倒灌（咕噜作响），硬把冷凝水兜死在接水盘里直至漫溢滴透石膏板！',
    },
    stage4Verification: [
      {
        stepNo: 1,
        instrument: 'Testo 550s 数字冷媒表 + K 型管温钳（SH/SC 九宫格初诊）',
        action:
          '在室外机高/低压针阀接表并钳夹吸气管与液管温度，快速读取 2 分钟数据后立即关机保护压机防液击。',
        observedReading:
          'P_suc = 512 kPa(g)（T_evap = -8.0°C），T_suc = -7.4°C → SH = 0.6 K；P_cond = 2,410 kPa(g)（T_cond = 41.5°C），T_liq = 35.3°C → SC = 6.2 K。',
        deduction:
          'SC 正常而 SH 趋零 + 低吸压，100% 排除缺氟与 TXV 失调，精准锁定室内风侧严重换热不良。',
      },
      {
        stepNo: 2,
        instrument: '10 kΩ 泄放电阻 + Fluke 117 万用表（电容档）',
        action:
          'LOTO 断开室内外机电源，拆开室内机接线盒，对风机 8μF 运转电容安全放电后拔除一端引线孤立测量容值，并核对电机绕组阻值正常。',
        observedReading:
          '实测电容仅剩 2.9 μF（铭牌 8 μF ±5%，衰减达 63.7%）；风机主副绕组无短路断路且对地绝缘 > 200 MΩ。',
        deduction:
          '证实风机启动与运转转矩严重缩水，是除油泥积垢外造成风量塌陷的第二只推手。',
      },
      {
        stepNo: 3,
        instrument: '内窥镜/强光手电 + 微压差计（Testo 510）',
        action:
          '拆下室内机回风底板与蜗壳检修盖板，实检蒸发器翅片与多翼风轮叶片，并查验接水盘排水管走向与接水盘段静态负压。',
        observedReading:
          '蒸发器迎风面及风轮每片弧形叶片积满 3–5 mm 粘稠油泥；接水盘段运行负压达 -180 Pa（18.4 mm H2O），外部 PVC 排水管呈水平直出无任何存水弯结构；风机停转瞬间盘内积水立刻畅快排空。',
        deduction:
          '铁证坐实：排水管本身并未完全堵塞，天花溢水元凶是“负压段缺深水封 P 弯导致大气倒吸憋水”叠加“化冰瞬时大水量”。',
      },
      {
        stepNo: 4,
        instrument: 'Testo 550s 数字冷媒表 + Testo 417 风速仪 + 灌水封测试',
        action:
          '完成翅片/风轮彻底除油清洗、换装新 8μF 电容及重构 65 mm 深水封 P 弯（灌满清水预水封）后开机满载运行 25 分钟复测。',
        observedReading:
          '出风口风速恢复至 4.2 m/s、风机电流回升至 1.48 A；吸气压力升至 864 kPa(g)（T_evap = +6.0°C），吸气温度 13.0°C → 安全过热度 SH = 7.0 K，过冷度 SC = 6.5 K，回气管霜层完全消失仅微凉凝露，满风压下排水管顺畅成线流淌无倒吸气声！',
        deduction:
          '一克雪种未动、TXV 丝毫未拧，过热度精准回归 7.0 K 黄金窗，彻底解除压机液击与吊顶漏水双重危机。',
      },
    ],
    stage5RepairAndSignOff: {
      rootCauseFinal:
        '餐饮环境风侧+排水三联复合故障：1）室内蒸发器翅片与离心风轮被厨房油泥严重糊死；2）单相 PSC 风机 8μF 运转电容衰减至 2.9μF 导致风轮失速、风量崩盘引发回液结霜（SH 0.6 K 濒临液击）；3）负压抽吸段冷凝水排水管未装深水封 P 弯，-180 Pa 负压倒吸空气憋水造成接水盘溢流渗漏吊顶。',
      partsAndTools: [
        '1 × 8 μF / 450 V AC CBB61/CBB65 金属化薄膜风机运转电容',
        '食品级商用重油污碱性翅片清洗剂（Alkaline Degreaser）+ 清水冲洗壶 + 干湿两用吸尘器',
        'DN25 PVC 管件套装（90° 弯头 × 4、带丝口检修清扫三通 Cleanout Tee × 2、PVC 胶水、保温棉）',
        '10 kΩ 电容泄放棒 + LOTO 锁具 + Testo 550s 数字表 + Fluke 117 / 376 FC',
      ],
      repairSteps: [
        '立即关停室外机中止液击风险，执行双路电源 LOTO 挂锁与验电；吊顶下方铺设防油污接水帆布。',
        '安全泄放旧电容后更换全新 8 μF / 450 V 风机运转电容，检查风机轴承转动轻盈无异响。',
        '拆下多翼离心风轮放入专用清洗盆用重油污清洗剂彻底刷洗每一片弧形风叶并清水冲净；对蒸发器喷涂碱性除油清洗剂充分乳化 10 分钟后，低压温水彻底漂洗至翅片透亮无油膜，吸干并冲净接水盘内油泥。',
        '按负压段 P 弯水力学规范（水封深 H ≥ 负压水柱 18.4 mm + 25 mm 余量，并放大防蒸发余量），在接水盘出口下方紧贴搭建 65 mm 深水封 P 弯，底部加装带堵头清扫三通，P 弯下游设向上通气口（Vent）防虹吸，全程包覆橡塑保温棉；重启前务必往 P 弯里预先灌满清水建立初始水封！',
        '撤除 LOTO 复电满载试机 30 分钟，现场验证吸气过热度稳定在 7.0 K 黄金区、出风强劲清凉、负压全速运行下排水管流畅无“咕噜”倒吸，并向酒楼经理提出加装可拆洗金属初效油烟滤网的月度维保方案。',
      ],
      acceptanceData: [
        '室外机吸气压力 864 kPa(g)（+6.0°C 饱和），吸气温度 13.0°C，安全过热度 SH = 7.0 K（原 0.6 K）',
        '液管过冷度 SC = 6.5 K，回气管与气液分离器霜层完全消除，压缩机运行平稳无液击异响',
        '新 8 μF 电容复测 8.05 μF，室内风机电流 1.48 A（铭牌 1.6 A），出风风速 4.2 m/s，送回风 ΔT = 11.2 K',
        '65 mm 深水封 P 弯满风压下连续排水顺畅，停机无突涌溢盘，石膏板吊顶彻底止漏',
      ],
      nzJobSheetEn: `SIMPRO-STYLE SERVICE REPORT — JOB #CN-FB-3108
Site: Commercial Restaurant Dining Hall — Level 2 Ceiling Void
Asset: Ducted Split / AHU-02 (10 HP / 28 kW R410A, Draw-Through Negative-Pressure Coil & TXV)
Reported Fault: Dirty condensate leaking through dining ceiling tiles; heavy white frost running along suction line back to outdoor compressor (imminent liquid slugging).

Findings & Diagnostics:
1. Measured refrigeration cycle prior to touching charge/TXV: Suction 512 kPa(g) (-8.0°C sat), Suction Temp -7.4°C → Superheat 0.6 K (severe floodback); Subcooling 6.2 K (normal charge confirmed — ruled out low gas & TXV fault).
2. Opened ceiling access: evaporator coil & centrifugal blower wheel heavily plastered with 3–5 mm kitchen cooking grease/lint.
3. Isolated & discharged fan capacitor: 8 μF PSC blower run capacitor degraded to 2.9 μF (63.7% loss); blower drawing only 0.85 A vs 1.6 A FLA.
4. Drain pan compartment under -180 Pa (-18.4 mm H2O) negative static pressure with straight un-trapped condensate pipe sucking air inward ("gurgling"), trapping water in pan until overflow.

Rectification Works:
- Isolated power (LOTO) & discharged capacitor; replaced blower run cap with new 8 μF 450 V unit.
- Removed blower wheel & deep-cleaned wheel, evaporator coil, and drain pan using alkaline degreaser & low-pressure rinse.
- Rebuilt properly sized 65 mm deep negative-pressure PVC P-trap with cleanout tees, downstream vent, thermal insulation, and primed trap with water prior to restart.
- Zero refrigerant added and TXV left untouched at factory setting.

Commissioning Readings (30 min full cooling load):
- Suction: 864 kPa(g) (+6.0°C sat) | Suction Temp: 13.0°C | Safe Superheat: 7.0 K | Subcooling: 6.5 K.
- Blower Current: 1.48 A (FLA 1.6 A) | Supply Velocity: 4.2 m/s | Air ΔT: 11.2 K.
- Suction line frost cleared completely; steady condensate drainage verified under full negative fan static pressure.

Recommendations:
- Install washable aluminum mesh grease pre-filters at return grille and enroll in monthly commercial kitchen HVAC coil/drain PM.`,
    },
    stage6PostMortem: {
      whatYouLearn: [
        '记住过热度/过冷度九宫格的保命铁律：**低吸压 + 零过热（0.6K）+ 正常过冷（6.2K）= 室内风量/换热崩盘**；这与缺氟（低吸压 + 超高过热 + 极低过冷）是截然相反的两种病，看错一格就能把压缩机活活加氟液击打爆！',
        '负压段（抽吸式）风柜/AHU 接水盘的排水管**必须装够深度的 P 弯水封**，且重启前必须先灌水封口！否则“停机就猛排水、一开机就倒吸空气憋水溢天花板”是 100% 会发生的物理必然。',
        '厨房附近风管机离心风轮（多翼前弯叶轮）一旦被油泥填平凹槽，即使电机转着也几乎没风压，必须把整个风轮拆出来逐片洗净，只喷洗蒸发器表面根本治标不治本。',
        '千万不要拿扳手随便拧原厂标定好的热力膨胀阀（TXV）——95% 被怀疑“膨胀阀坏了/开大了”的现场，真凶都在滤网、风轮、电容或风机皮带上。',
      ],
      rookieTrapToAvoid:
        '餐饮维保最高频的“双料灾难”：新手看到低压 512 kPa 加回气管结霜，张嘴就说“缺氟了加两公斤”或者拿着内六角一通乱拧 TXV；结果压机当场液击敲缸报废，天花板漏水又只是拿气枪盲吹排水管，收完钱走人不到两小时继续往客人火锅里滴油水！',
      gameRuleTakeaway:
        '粗管结霜快液击，先测过热莫加氟；风机停时水才流，必是负压缺深 P 弯！',
    },
  },
];
