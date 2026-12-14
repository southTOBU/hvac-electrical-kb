export interface SpokenDrill {
  id: string;
  category: 'mind' | 'chiller' | 'coldchain' | 'craft' | 'electrical' | 'nz-english';
  track: 'cn-2027' | 'nz-2028' | 'both';
  priority: 'S' | 'A';
  title: string;
  scenario: string;
  clues: string[];
  masterSteps: string[];
  enTitle?: string;
  enScenario?: string;
  enClues?: string[];
  enMasterSteps?: string[];
  cnSpoken20s: string;
  enFieldPhrase: string;
  linkedKp: string;
  linkedTs?: string;
}

const RAW_SPOKEN_DRILLS: SpokenDrill[] = [
  // =========================================================================
  // 1. MIND (6 drills) — Field Triage Mindset & Decision Gates
  // =========================================================================
  {
    id: 'mind-01',
    category: 'mind',
    track: 'both',
    priority: 'S',
    title: '进机房前 30 秒五感盲判（不急着掏表）',
    scenario:
      '客户电话说“冷机停了库温在涨”。你还在机房外的安全区，面试官问：“前 30 秒你先核实哪些风险、记录和现象？”',
    clues: [
      '有人报告异常气味，报警与通风状态未明，地面水泵底座一圈水渍',
      '主电柜面板报警灯亮红灯，水泵声音发尖（像吸空气蚀）',
      '蒸发器出水管不凉，吸气管完全结霜或干热无冷凝水',
    ],
    masterSteps: [
      '先查报警、通风、进场许可与应急安排。异常或不明时不进入，从安全区升级处理，不靠嗅觉检漏',
      '从安全区记录当前报警代码和历史记录（History），先别碰 Reset',
      '用测温探头核对液管、吸气管、水泵进出口温差，确定先查电、水还是冷媒',
    ],
    cnSpoken20s:
      '我先在安全区核实报警、通风和进入许可。不明就不进，按预案报告。获准后再看积水和油迹，听有无异常声响，保存首发报警和历史趋势，不靠闻气味检漏，不急着复位。',
    enFieldPhrase:
      'I check alarms, ventilation and entry clearance from a safe area. If anything is uncertain, I stay out and escalate. Once cleared, I check for visible leaks and unusual noise, then save the first alarm and trend history before any reset.',
    linkedKp: 'mind.five-senses-30s',
  },
  {
    id: 'mind-02',
    category: 'mind',
    track: 'both',
    priority: 'S',
    title: '高压跳机一刀切：电 / 水风 / 冷媒三界归因',
    scenario:
      '400 kW 水冷螺杆机午后高温时段报高压停机。现场维修工刚把水泵停了准备放冷媒，你如何一刀切开故障界限？',
    clues: [
      '冷却水进出水温差 ΔT 仅 1.8 K（正常 4–5 K），且冷却塔风机跳了 1 台',
      '高压侧饱和冷凝温度 CT = 49 °C，冷却水出水温度仅 36 °C（Approach 达 13 K）',
      '停机静置后冷媒压力与环境温度不对应，或开机瞬间高压直线飙升',
    ],
    masterSteps: [
      '先切“水/风界”：测冷却水进出水温差 ΔT、塔风机电流与水泵压差，排除外围散热不足',
      '再切“传热与不凝性界”：算冷凝端差 Approach（> 3 K 查结垢或空气），别盲目放氟',
      '最后切“电与保护界”：校对机械高压开关动作值与压力传感器读数是否一致',
    ],
    cnSpoken20s:
      '报高压我绝对不先放氟，而是按“水风—传热—冷媒—电气”三界一刀切。先看冷却水进出水温差和塔风机转没转，再算冷凝端差判断是不是换热器结垢或混了空气，最后才核对机械高压开关和充注量，避免放错冷媒越修越糟。',
    enFieldPhrase:
      'On a high-head trip, I never vent refrigerant first. I isolate the heat-rejection loop (condenser water delta-T and tower fans), check condenser approach for fouling or non-condensables, and verify the HP cutout calibration against a physical gauge.',
    linkedKp: 'mind.three-realms-cut',
  },
  {
    id: 'mind-03',
    category: 'mind',
    track: 'both',
    priority: 'S',
    title: '24V 控制串联链不吸合：二分折半定位法',
    scenario:
      '商用风冷热泵上电后压缩机接触器不吸合，控制链串联了相序保护、水流开关、高低压开关、热过载和防冻温控共 6 个节点。',
    clues: [
      '主控板运行指示灯亮，但 KM1 线圈两端测得 0 V',
      '控制变压器输出端测得稳定 24 VAC',
      '全链共 6 个干接点串联，逐个短接既危险又慢',
    ],
    masterSteps: [
      '确认参考零位（24V COM），把黑表笔固定在公共端不再挪动',
      '直接测链条正中第 3 个保护节点输出端：有 24V 说明前半段全好，故障在后 3 个；无 24V 故障在前 3 个',
      '再对半测 1 次即可锁死唯一断开节点，严禁带电短接强启',
    ],
    cnSpoken20s:
      '控制链串了五六个保护开关不吸合，我不用一个个挨着扒线，直接用二分折半法。黑表笔固定压在 24V 公共端，红表笔先点链条正中间那个开关：有电就往后半段查，没电就往前查，三步之内必定位到是水流还是高压开关断开了。',
    enFieldPhrase:
      'For a dead 24V safety chain, I lock my common lead on 24V COM and use half-split voltage checks at the midpoint of the series interlocks—two or three probes isolate the exact open switch without unsafe jumpering.',
    linkedKp: 'mind.half-split-search',
    linkedTs: 'ts.no-power',
  },
  {
    id: 'mind-04',
    category: 'mind',
    track: 'both',
    priority: 'A',
    title: '怀疑传感器飘移？双表三点交叉互证',
    scenario:
      '冷库屏显库温 +2.0 °C 但冷风机早已不吹风且盘管结厚冰；或者高压传感器报 24 bar 但独立压力表与之不符。',
    clues: [
      '控制器显示吸气饱和温度 -18 °C，但蒸发器回气管只挂微霜',
      '电子测温枪测套管外壁与控制器 NTC 显示相差 6.5 K',
      '停机平衡半小时后，高低压传感器读数互相差了 1.8 bar',
    ],
    masterSteps: [
      '停机热平衡法：系统停机足够久后，对比所有压力/温度传感器与当前环境饱和 P-T 值',
      '物理交叉验证：用机械歧管表对压力变送器，用贴壁热电偶对 NTC 阻值查表',
      '确认飘移才换探头，并同步核查端子氧化或屏蔽层接地干扰导致的虚高/虚低',
    ],
    cnSpoken20s:
      '怀疑传感器假报警时，我一定做物理交叉互证，绝不盲信屏幕数。停机等压力温度平衡，拿机械压力表对照压力变送器，拿贴壁测温探头对照 NTC 阻值表；如果真温度和屏显对不上，先查接线端子氧化受潮再换探头。',
    enFieldPhrase:
      'I never trust a single controller reading blindly. I cross-verify transducers against calibrated manifold gauges and NTC probes against a contact thermometer plus resistance table, especially during standstill pressure-temperature equilibrium.',
    linkedKp: 'mind.cross-verify',
  },
  {
    id: 'mind-05',
    category: 'mind',
    track: 'both',
    priority: 'S',
    title: '压缩机抱轴/变频炸模块：先抓“凶手”再换“受害者”',
    scenario:
      '客户前两周刚找人换过一台 15 HP 涡旋压缩机（或大金 VRV 变频 IPM 板），今天新机又烧了，老板让你直接报价再换一台。',
    clues: [
      '旧机油样发黑有焦酸味，系统干燥过滤器从来没换过',
      '吸气管过热度仅 1.5 K（长期回液稀释冷冻油）或接触器触点烧粘单相运行',
      '变频模块 U/V/W 击穿，但直流母线电容鼓包或室外散热片被油污堵死',
    ],
    masterSteps: [
      '先定性：死掉的压缩机/IPM 只是“受害者”，必须找出“凶手”（回液、缺相、堵脏、酸化、散热差）',
      '做全套前置尸检：测油酸度、查接触器触点与三相电流平衡、查直流母线纹波与风机风道',
      '不彻底清系统（酸洗/换吸气过滤芯/修好 EEV 过热度）绝不挂新压机通电',
    ],
    cnSpoken20s:
      '压机或变频模块短期内连烧两次，压机只是受害者，凶手一定还留在系统里。换新机前我必先查死因：测冷冻油有没有酸化、查接触器有没有粘连缺相、查过热度是不是长期回液、查直流母线和散热风道。找不到凶手绝不上新压机。',
    enFieldPhrase:
      'A burned compressor or blown IPM board is the victim, not the root cause. Before fitting a replacement, I hunt the killer—acidic oil, liquid floodback, pitted contactors causing single-phasing, or blocked condenser airflow.',
    linkedKp: 'mind.murderer-vs-victim',
    linkedTs: 'ts.inverter-protect',
  },
  {
    id: 'mind-06',
    category: 'mind',
    track: 'both',
    priority: 'S',
    title: '不可逆代价门禁：复位、放氟、动火前的三道刹车',
    scenario:
      '机房里冷机报防冻保护（10001）或油压差报警（10067），业主保安催着你“先按一下复位试试能不能顶过去”。',
    clues: [
      '冷机刚经历 3 次低油压跳机，最后一次复位后电机电流飙高',
      '蒸发器出水温度传感器显示 1.2 °C，水泵压差开关疑似卡死',
      '现场维修工随手准备把 R410A 当 R22 直接排空或未验漏直接割管',
    ],
    masterSteps: [
      '守住不可逆门禁：防冻/油压差/压缩机过流报警绝对禁止盲目点 Reset（强启一次=冻裂筒体或拉缸）',
      '排放/补氟前必须先确认“真缺氟还是假低压”（水流量/脏堵/风扇），并准备回收机与电子秤',
      '动火焊接前必须确认系统泄压至零、吹扫氮气、移除周围油污与易燃保温材料',
    ],
    cnSpoken20s:
      '现场最怕的就是“随手点复位”和“瞎放氟”。遇到防冻、油压差、电机过流这种保命报警，按一下复位可能直接把蒸发器冻炸或把螺杆转子咬死；必须先看故障历史、核对水流和油位，代价越不可逆的动作，动手前越要停十秒复核。',
    enFieldPhrase:
      'I enforce an irreversible-action gate: never hit Reset on freeze protection, low oil differential, or locked-rotor trips. One blind restart can burst an evaporator barrel or seize screw rotors—verify flow, oil level, and fault history first.',
    linkedKp: 'mind.cost-irreversible-gate',
  },

  // =========================================================================
  // 2. CHILLER (6 drills) — Commercial Screw / Centrifugal / VRF / Hydronics
  // =========================================================================
  {
    id: 'chiller-01',
    category: 'chiller',
    track: 'both',
    priority: 'S',
    title: '蒸发器小温差（Approach）飙到 5.5 K 怎么切',
    scenario:
      '满液式水冷螺杆机运行在 80% 负荷，冷冻水出水 7.0 °C，但蒸发饱和温度跌到 1.5 °C（Approach = 5.5 K，正常 1–2 K），濒临防冻报警。',
    clues: [
      '冷冻水进出水温差 4.8 K（水流量基本正常）',
      '油分离器视镜油位偏低，蒸发器筒体底部手感偏温',
      '冷凝器液位偏低，节流后进蒸发器气泡声明显',
    ],
    masterSteps: [
      '先算 Approach = 出水温度 - 蒸发饱和温度（7.0 - 1.5 = 5.5 K），确认换热效率严重劣化',
      '区分三大元凶：水侧铜管结垢/黏泥、蒸发器积油（未及时回油）、冷媒充注不足',
      '先查回油电磁阀与引射器温差判断积油，再结合过冷度看缺氟，水侧压降偏高则安排通炮清洗',
    ],
    cnSpoken20s:
      '蒸发器端差 Approach 飙到 5.5 K，说明热换不过来了。我先看冷冻水进出水温差排掉水泵流量问题，然后重点切三个方向：一看回油引射管温差排掉蒸发器积油，二看冷凝器过冷度和视镜排掉缺氟，三看水侧压降判断是不是铜管结垢该通炮了。',
    enFieldPhrase:
      'An evaporator approach jumping to 5.5 K (LWT 7.0°C minus SST 1.5°C) flags severe heat-transfer loss. With water delta-T normal, I split between three culprits: oil logging in the flooded barrel, low refrigerant charge, or waterside tube fouling.',
    linkedKp: 'chiller.approach-temp',
  },
  {
    id: 'chiller-02',
    category: 'chiller',
    track: 'both',
    priority: 'S',
    title: '水泵明明在转，冷机却报水流开关故障（10091）',
    scenario:
      '开利 30XA 开机后水泵已启动 20 秒，面板跳出 10091 水流开关故障停机。物业电工想把靶流开关两根线直接短接应急。',
    clues: [
      '水泵电机电流比铭牌额定电流低 35%，出水管压力表指针剧烈抖动',
      'Y 型过滤器前后压差高达 120 kPa，且水泵出口有嘶嘶空气声',
      '靶流片拆下后发现机械铰链被水垢卡在半开位，或水泵反转',
    ],
    masterSteps: [
      '严禁短接水流开关！先看水泵电流和进出口压力表压差（压差为零=气塞/反转/叶轮脱扣，压差过大=过滤器堵）',
      '对高点排气阀排气、拆洗 Y 型过滤器滤网，核对水泵三相相序是否反转',
      '水力确认真循环后，再用万用表通断档校验靶流开关或电子热导式流量开关动作阈值',
    ],
    cnSpoken20s:
      '水泵在转还报水流故障，第一死规矩是绝对不能短接水流开关，不然水真断了直接冻炸蒸发器。我先看水泵电流和进出口压差：电流小、压差低多半是管路气塞或水泵反转；水泵憋压差大就去洗 Y 型过滤器；水路正常再测靶流片是不是卡垢或微动开关坏了。',
    enFieldPhrase:
      'Never jumper a flow switch when a pump is running. Check pump amps and strainer delta-P first: low amps and no pressure rise mean airlock or reverse rotation; high delta-P means a choked Y-strainer. Only test the paddle or thermal flow switch once real flow is proven.',
    linkedKp: 'chiller.hydronics-flow',
  },
  {
    id: 'chiller-03',
    category: 'chiller',
    track: 'both',
    priority: 'S',
    title: '螺杆机滑阀加载卡死与低油压差（10067）联查',
    scenario:
      '半封闭双螺杆冷机开机能启动，但负荷一直停在 25% 上不去，几分钟后报低油压差报警（10067）停机。',
    clues: [
      '油压比排气压力仅高 0.4 bar（或净油压差 < 1.0 bar），油过滤器前后压差偏大',
      '加载电磁阀线圈测得 24V 供电正常且有吸合声，但油压推动滑阀没反应',
      '油加热器停机期间未通电，油温记录偏低且视镜大量起泡沫',
    ],
    masterSteps: [
      '先看加载前提：双螺杆滑阀靠高压油压差驱动，油压差不够时滑阀必然卡在最小负荷位',
      '检查油过滤器压差与堵塞情况（10070/10084），核查油路截止阀和电磁阀芯是否发卡',
      '检查油分离器油位与油温：排除停机曲轴箱加热器失效导致冷媒稀释冷冻油起泡失压',
    ],
    cnSpoken20s:
      '螺杆机滑阀上不去还伴随低油压差，记住这两件事往往是一个根：双螺杆滑阀是靠油压差推着走的。我先查油滤芯是不是堵了、油压差有没有建立到 1 bar 以上，再看油加热器坏没坏导致冷媒稀释油品起泡，最后才测加载电磁阀线圈和阀芯。',
    enFieldPhrase:
      'On a screw chiller, capacity slide-valve stall and low oil delta-P (10067) share one hydraulics root: the slide valve needs positive oil pressure differential to load. Check oil filter dP, sump oil level/heating (refrigerant dilution), and then the loading solenoid coil.',
    linkedKp: 'chiller.screw-capacity-oil',
  },
  {
    id: 'chiller-04',
    category: 'chiller',
    track: 'both',
    priority: 'S',
    title: '开利 30XA 报 10001 防冻与 1110 星三角故障处置',
    scenario:
      '面试官拿出开利 30XA TouchPilot 报警单：先后出现过 10001（Evaporator frost protection）和 1110（星三角切换电流异常），你怎么排查？',
    clues: [
      '10001 为 Manual Reset 关键停机报警，触发点在出水/吸气接近冰点',
      '1110 发生在星形（KM-X1+KM-X3）切三角形（KM-X1+KM-X2）的瞬间',
      '电柜内 KM-X2 主接触器触点烧黑发麻，切换时间继电器参数曾被误改',
    ],
    masterSteps: [
      '处理 10001：先测冷冻水真实温度、流速与乙二醇浓度，严防冰堵冻裂，查 15002 出水探头与防冻电加热反馈',
      '处理 1110：断电 LOTO 后开箱检查星角接触器触点粘连/烧蚀、机械互锁卡滞及三相母排压接',
      '查星三角切换延时（约 4–6 秒）是否过短导致带高转差硬切电流尖峰，排查完毕才手动复位',
    ],
    cnSpoken20s:
      '遇到开利 10001 防冻报警我绝不直接按复位，先确认冷冻水泵流量、真实出水温、防冻浓度和探头漂移，保住板换不冻裂；至于 1110 星三角切换电流故障，重点断电检查三角形接触器触点烧蚀、互锁卡滞和星切角延时是不是太短，修好再复位。',
    enFieldPhrase:
      'For Carrier 10001 freeze trip, verify real water flow, LWT sensor accuracy, and glycol mix before any manual reset. For 1110 star-delta transition fault, isolate power and inspect the delta contactor contacts, mechanical interlock, and star-to-delta transition timing.',
    linkedKp: 'chiller.oem-alarms',
  },
  {
    id: 'chiller-05',
    category: 'chiller',
    track: 'both',
    priority: 'A',
    title: '大金 VRV 报 U4 通讯故障与 E3 高压保护排故',
    scenario:
      '写字楼大金 VRV 下午同时报 U4（内外机通讯中断）和一台外机报 E3（高压保护停机）。',
    clues: [
      'F1/F2 通讯线电压在室内机末端测得仅 4–6 VDC 剧烈跳变（正常约 16 VDC 脉动）',
      '部分室内机装修时被拉闸断电，或屏蔽线接地接在强电零线上',
      '外机百叶风道被杂物半挡，且截止阀维修后怀疑未完全拧开',
    ],
    masterSteps: [
      '切 U4 通讯：断开内外机 F1/F2 端子，采用二分法分段测线路通断与对地绝缘，查室内机掉电或强电干扰',
      '切 E3 高压：上机前先看高压开关是否自锁、外机风机转速是否正常、冷凝器翅片及出风口是否回风短路',
      '核对高低压截止阀全开状态，排查系统冷媒过量或某台内机 EEV 关死导致回气/液路憋压',
    ],
    cnSpoken20s:
      '大金报 U4 我先断电把 F1/F2 通讯线从外机拆下来二分法分段量通断和屏蔽干扰，重点看是不是有内机被装修拉闸断电；报 E3 高压就先看外风机转没转、翅片脏不脏、有没有热风回流，再查高压开关和检修阀有没有全开。',
    enFieldPhrase:
      'On Daikin U4 comms loss, disconnect F1/F2 at the outdoor board and half-split the daisy chain for open circuits, dead indoor boards, or induced noise. On E3 high pressure, check condenser airflow recirculation, outdoor fan speed, service valve position, and HP switch continuity.',
    linkedKp: 'chiller.vrf-diagnostics',
    linkedTs: 'ts.comm-error',
  },
  {
    id: 'chiller-06',
    category: 'chiller',
    track: 'both',
    priority: 'A',
    title: '冷却塔逼近度恶化与 BAS 群控冷机频跳高压',
    scenario:
      '梅雨季湿热天气，BAS 系统控制两台 500 RT 离心机自动加机时，冷凝温度飙到 43 °C 频跳高压，但冷却塔风机全开。',
    clues: [
      '湿球温度 27.5 °C，冷却塔出塔水温却高达 34.5 °C（塔逼近度 7 K，正常 3–4 K）',
      '冷却塔配水喷头堵塞一半，填料大片钙化塌陷，且两台塔之间平衡管阀门未开',
      'BAS 设定冷凝水泵变频按固定压差运行，未联动湿球温度重置（Wet-Bulb Reset）',
    ],
    masterSteps: [
      '测冷却塔“三温”：湿球温度、进塔水温、出塔水温，算塔逼近度（出塔 - 湿球 > 5 K 直接定性塔效率崩溃）',
      '现场查配水喷头堵死、填料结垢塌陷、风机皮带打滑反转及两塔均流平衡阀开度',
      '在 BAS 侧核对冷却水旁通三通阀是否串水（漏开），并修正冷却水泵与塔风机的联锁加减机策略',
    ],
    cnSpoken20s:
      '高温高湿天群控老跳高压，别光盯着冷机看，先去冷却塔量湿球温度和出塔水温的逼近度。逼近度超 5 度说明塔自身散热废了：看喷头堵没堵、填料塌没塌、皮带松没松，顺带看 BAS 的冷却旁通阀是不是内漏串水把热水又送回冷机了。',
    enFieldPhrase:
      'When BAS-staged chillers trip on high head in humid weather, measure wet-bulb versus tower leaving water temp first. A tower approach over 5 K points to clogged spray nozzles, fouled fill, slipping fan belts, or a leaking condenser bypass valve.',
    linkedKp: 'bas.chiller',
  },

  // =========================================================================
  // 3. COLDCHAIN (6 drills) — Pumpdown / Defrost / Racks / SH-SC / CO2 / Playbook
  // =========================================================================
  {
    id: 'coldchain-01',
    category: 'coldchain',
    track: 'both',
    priority: 'S',
    title: '冷库不停机抽空（Pumpdown）或半分钟反复启停',
    scenario:
      '中型 -18 °C 冷冻库到达设定温度后，供液电磁阀已断电关闭，但压缩机吸气压力掉到 0.8 bar 后又迅速回升，每隔 40 秒启停一次。',
    clues: [
      '供液电磁阀线圈已无 220V 供电，但阀门出口管段依然结霜且有轻微嘶嘶漏液声',
      '低压压力开关断开后，吸气压力在 15 秒内从 0.5 bar 弹回 2.2 bar',
      '压缩机排气管发烫，吸气阀片疑有轻微回串或电磁阀阀芯卡杂物',
    ],
    masterSteps: [
      '区分“前端漏（电磁阀内漏）”与“后端漏（压机阀片/油分单向阀串气）”：断电关吸气角阀看哪侧压力回升',
      '听诊与测温：关掉供液电磁阀供电后，若阀后到膨胀阀段仍持续结霜嘶响，90% 是电磁阀膜片/阀座卡杂质内漏',
      '严禁调高低压开关下限死撑，更换电磁阀修包或清洗阀芯，保护压缩机免于高频热烧毁',
    ],
    cnSpoken20s:
      'Pumpdown 冷库关了电磁阀还反复短周期启停，只有两个可能：要么前面供液电磁阀关不严内漏，要么后面压机排气阀片串气。我先断电听电磁阀后还有没有嘶嘶声、管子凉不凉，再配合半关吸气阀一掐就分出来，绝不瞎调低压开关硬顶。',
    enFieldPhrase:
      'Short-cycling during pumpdown means pressure is leaking back into the evaporator. With the liquid solenoid de-energized, listen and feel downstream for bypassing liquid, or front-seat the suction service valve briefly to split a leaking solenoid from leaking compressor reed valves.',
    linkedKp: 'coldchain.pumpdown-cycle',
    linkedTs: 'ts.short-cycling',
  },
  {
    id: 'coldchain-02',
    category: 'coldchain',
    track: 'both',
    priority: 'S',
    title: '冷风机冻成冰墙：化霜四步时序与终止探头排查',
    scenario:
      '超市步入式冷库库温升到 -6 °C，打开库门发现冷风机翅片冻成一块实心冰墙，扇叶快刮到冰了。',
    clues: [
      '控制器显示目前处于正常制冷，但化霜指示灯一天内闪过两次每次仅 2 分钟就退出了',
      '电加热化霜管三相电流测得其中一相为 0 A，排水管底部冻死成冰柱',
      '化霜终止探头（P2）挂在电热管正上方而不是最难化冰的回弯末端',
    ],
    masterSteps: [
      '先人工除冰（温水/热风禁敲翅片），恢复风道后再查为何结冰：查化霜四步时序（停液抽空→加热→滴水→风机延时）',
      '手动强制进一次化霜：钳流表测每组化霜电热管电流（找出断丝相），查排水管伴热带与存水弯',
      '核查 P2 化霜终止探头位置与阻值漂移（防“假到达 +10 °C”提前退出化霜）以及滴水/风机延时参数',
    ],
    cnSpoken20s:
      '冷风机冻成冰墙，我先拿温水化冰保风机，绝不拿锤子敲翅片。然后手动强进一次化霜，按时序查四件事：钳表量化霜电热管有没有断相、排水伴热带通不通、P2 终止探头是不是装偏或飘移导致两分钟就假结束，以及滴水延时够不够。',
    enFieldPhrase:
      'An iced-up evaporator is usually a defrost-sequence failure, never chip ice off the fins. Force a manual defrost and check heater amps across all phases, drain-line heat trace, defrost termination probe placement/calibration, and fan-delay settings.',
    linkedKp: 'coldchain.defrost-sequence',
  },
  {
    id: 'coldchain-03',
    category: 'coldchain',
    track: 'nz-2028',
    priority: 'S',
    title: '超市并联机组（Rack）吸气拉不下来与回油不均',
    scenario:
      '超市低温并联螺杆/活塞机架 3 台压机全开，但总吸气压力仍卡在 2.8 bar（偏高），且 2 号压机频繁报油位开关报警（TraxOil）。',
    clues: [
      '3 台压机吸气总管并联，2 号机油视镜空空如也，1 号机油位却满过视镜上沿',
      '油分离器回油浮球阀微温不热，电子油位平衡器红灯闪烁延时锁定',
      '总吸气过滤器前后压差达 0.45 bar，且有 1 台冷柜 EEV 卡在全开位回液',
    ],
    masterSteps: [
      '先保压机不断油：核查油分回油总管压差与 2 号机电子油位控制器（电磁阀动作与储油器压力阀）',
      '查总吸气过滤器脏堵压降及某条分支冷柜回液（测各支路吸气过热度，揪出全开回液冷柜）',
      '检查吸气总管汇流坡度与各压机加载级数均衡，防止单机长期空载/满载导致油池偏流',
    ],
    cnSpoken20s:
      '并联机架最怕“旱的旱死、涝的涝死”——一台满油一台报低油位。我先测总油压差和电子油位控制器的电磁阀通没通，再用各支路同点压力和管温计算过热度，排查是不是某台柜子 EEV 卡大把油冲跑了，同时顺便量一下总吸气滤网压降。',
    enFieldPhrase:
      'On a parallel rack with uneven oil levels and high suction pressure, check the oil separator return, reservoir differential valve, and TraxOil level solenoids first to save the starved compressor, then check suction filter dP and individual case superheats for floodback.',
    linkedKp: 'coldchain.parallel-racks',
  },
  {
    id: 'coldchain-04',
    category: 'coldchain',
    track: 'both',
    priority: 'S',
    title: '过热度（SH）与过冷度（SC）四象限盲判实战',
    scenario:
      '面试官直接出数值考你：冷库 R404A 系统测得吸气过热度 SH = 18 K（正常 5–8 K），同时液管过冷度 SC = 1.5 K（正常 4–7 K），请问怎么判？',
    clues: [
      '吸气过热度高达 18 K，压缩机排气温度飙到 108 °C，蒸发器仅前半段结霜',
      '膨胀阀前视镜连续翻涌大量气泡，液管温度接近冷凝饱和温度（SC 仅 1.5 K）',
      '液管干燥过滤器前后测温枪未见明显温差',
    ],
    masterSteps: [
      '立刻对照 SH/SC 四象限：SH 极高 + SC 极低 = 典型系统冷媒不足（Undercharge）或前段严重漏氟',
      '区别于“冰堵/脏堵/TXV 开度小”：后者是 SH 极高但 SC 正常甚至偏高（冷媒全憋在冷凝器和储液器里）',
      '动作顺序：先查漏补漏（查阀杆、喇叭口、焊缝），抽真空称重加注，严禁边漏边盲目加氟',
    ],
    cnSpoken20s:
      '过热度 18 K 加上过冷度只有 1.5 K，在四象限里一秒定性就是“真缺氟”。如果是膨胀阀堵或感温包失灵，过热度也高但冷凝器憋着液体、过冷度会偏高；而现在过冷度都掉没了、视镜全是气泡，说明系统漏了，必须先检漏堵漏再定量充注。',
    enFieldPhrase:
      'High superheat (18 K) paired with near-zero subcooling (1.5 K) is a textbook undercharge—starving both the evaporator and the liquid seal. By contrast, a restricted TXV or clogged drier gives high superheat with normal-to-high subcooling. Leak-check before charging.',
    linkedKp: 'ref.sh-sc-matrix',
  },
  {
    id: 'coldchain-05',
    category: 'coldchain',
    track: 'nz-2028',
    priority: 'S',
    title: '新西兰跨临界 CO2（R744）Booster：高压阀与闪发罐逻辑',
    scenario:
      '在奥克兰超市做维保，夏日下午环境 28 °C，CO2 跨临界 Booster 机架进入跨临界运行，中压闪发罐（Flash Tank）压力飙升且高压阀报警。',
    clues: [
      'CO2 临界点为 31.1 °C / 73.8 bar，气体冷却器（Gas Cooler）出口温度达 34 °C',
      '高压控制阀（HPV）后进入闪发罐，设计中压约 35–40 bar，但当前闪发罐飙到 48 bar',
      '旁通气阀（Bypass Valve / FGPV）开度长期在 95% 以上，气体冷却器翅片灰尘厚重',
    ],
    masterSteps: [
      '先守高压安全红线：CO2 跨临界高压可达 90–110 bar，严禁使用常规氟利昂表阀，确认表具与安全阀量程达标',
      '先切外部散热：清洗 Gas Cooler 翅片并查风机变频，降低出口温度 Tgc 是压低最优高压与闪发蒸气量的第一杠杆',
      '再查双阀联动：核对 HPV 按 Tgc 曲线寻优压力是否卡滞，以及 FGPV（闪发气体旁通阀）背压设定与阀芯响应',
    ],
    cnSpoken20s:
      'NZ 超市 CO2 Booster 跨临界运行，气体冷却器出口温度一高，最佳高压和闪发蒸气量就直线往上飙。我先用专用 CO2 高压表看 Gas Cooler 出口温度和风机翅片，清洗散热把 Tgc 降下来，再核对高压阀 HPV 曲线和闪发罐旁通阀 FGPV 有没有卡在全开位。',
    enFieldPhrase:
      'Above 31.1°C critical point, the R744 rack runs transcritical at 80–105 bar—always use CO2-rated gauges. First inspect and clean the gas cooler to lower outlet temperature (Tgc), which directly slashes flash gas; then verify the HPV optimization curve and flash-gas bypass valve (FGPV).',
    linkedKp: 'coldchain.co2-booster-nz',
  },
  {
    id: 'coldchain-06',
    category: 'coldchain',
    track: 'cn-2027',
    priority: 'S',
    title: '宁波春招面官灵魂追问：半夜冷库库温飙升怎么保货排故？',
    scenario:
      '凌晨 2 点值班接到报警：冷链物流中心 -20 °C 冷库库温已涨到 -8 °C，库里存了 300 万海鲜冻品，面试官问你的黄金 30 分钟怎么打？',
    clues: [
      '库温持续上升，压机停机保护或某组风机结冰停转',
      '业主最关心的不是你理论多深，而是“货保不保得住、多久恢复制冷”',
      '现场可能有备用机组、邻近空库可倒库，或单纯是控制保护/化霜卡死',
    ],
    masterSteps: [
      '第 1 分钟通知库管锁门保温并评估蓄冷时间，必要时启动备用机或准备干冰/倒库方案（保货第一优先级）',
      '第 5 分钟五感进机房：先拍报警代码与高低压/电流，判断是可快速恢复的外部故障（水泵/风机/电源/化霜超时）还是硬损',
      '若主压机真烧毁无法 1 小时恢复，立即果断上报协调倒库或应急冷源，绝不盲目硬拖把 300 万货捂化',
    ],
    cnSpoken20s:
      '半夜三百万海鲜冷库高温报警，核心原则叫“先保货、再抢修”。第一时间通知锁死库门减少冷量流失、查备用库位；同时 5 分钟内冲进机房拍报警码测压力电流，要是化霜卡死或风机跳闸 20 分钟能抢回来；要是压机真抱轴了立刻果断报备倒库，绝不硬拖毁货。',
    enFieldPhrase:
      'In a midnight coldroom breakdown with high-value stock, cargo preservation comes first: lock the doors to hold thermal mass, evaluate backup units or cross-docking, and execute a 5-minute machine-room triage to distinguish a quick electrical/defrost fix from a hard mechanical failure.',
    linkedKp: 'coldchain.field-interview-playbook',
  },

  // =========================================================================
  // 4. CRAFT (6 drills) — Nitrogen Brazing / Vacuum / Charging / Non-Condensables
  // =========================================================================
  {
    id: 'craft-01',
    category: 'craft',
    track: 'both',
    priority: 'S',
    title: '铜管充氮焊接（OFN Brazing）：为什么不吹氮必堵 EEV？',
    scenario:
      '更换电子膨胀阀（EEV）或压缩机吸排气管焊接时，学徒觉得焊两下很快，懒得接氮气瓶，说焊完抽真空不就行了吗？',
    clues: [
      '铜管加热到 700 °C 以上与空气中氧气反应生成黑色氧化铜（CuO）鳞片',
      '氧化皮一旦剥落，随 POE 冷冻油冲进 EEV 针阀微孔、油滤网和毛细管',
      '大口径焊口需包湿布保护附近 EEV 阀体、四通阀尼龙滑块及传感器焊点',
    ],
    masterSteps: [
      '先泄压至零再接减压阀通入高纯无氧氮气（OFN），微压流速控制在 0.02–0.05 MPa（手感有微风吹拂，不憋高正压免吹穿熔池）',
      '给 EEV/四通阀/单向阀裹湿抹布降温（或拆掉电磁线圈），用银焊条快焊成型避免反复过烧',
      '焊完继续保氮冷却至手温再撤氮气，保证管道内壁光亮如新零氧化皮',
    ],
    cnSpoken20s:
      '不充氮气烧焊绝对是冷机大忌：铜管烧红遇到空气就会在内壁爆出一层黑氧化铜皮，开机后随着 POE 油全堵死在电子膨胀阀和油滤网里。必须拿减压阀通 0.02 到 0.05 兆帕微流氮气排净空气，阀门包好湿布，焊完等冷透了再拔氮气管。',
    enFieldPhrase:
      'Brazing without an OFN (oxygen-free nitrogen) purge creates flaky black copper oxide inside the pipe, which clogs EEV orifices and oil filters. Always purge at a gentle 20–50 kPa flow, wrap valve bodies in wet rags, and keep nitrogen flowing until the joint cools.',
    linkedKp: 'craft.nitrogen-brazing',
  },
  {
    id: 'craft-02',
    category: 'craft',
    track: 'both',
    priority: 'S',
    title: '深度抽真空与衰减保压：为什么普通压力表 -0.1 MPa 不可信？',
    scenario:
      '修完漏点后，维修工抽了 20 分钟真空，指着普通机械歧管表“已经到 -0.1 MPa（-76 cmHg）底部了，可以加氟了”，你怎么反驳？',
    clues: [
      '普通机械压力表在 -0.1 MPa 附近刻度极粗，1000 Pa（~7500 微米）和 50 Pa（~375 微米）指针肉眼完全没区别',
      'POE 冷冻油极易吸湿，残留水分在微米级真空下未沸腾排净会直接水解酸化烧毁电机漆包线',
      '电子真空计（Micron Gauge）必须接在远离真空泵的系统侧口，而非泵口',
    ],
    masterSteps: [
      '换粗短真空管（拆掉气门芯用芯拆工具），直接接电子微米真空计，抽至 ≤ 500 microns（R410A/CO2/POE 推荐 < 300–500 µm）',
      '关断隔离阀停泵做 15 分钟真空衰减测试（Decay Test）：稳在 500–800 µm 内不动才算合格',
      '区分回升曲线：缓慢爬升并停在某平台 = 残留水分蒸发（继续抽）；直线飙回大气压 = 还有真漏点',
    ],
    cnSpoken20s:
      '只看机械表负 0.1 兆帕加氟就是糊弄人，指针到底时系统里可能还有几千微米水汽，POE 油一吸水就酸化烧电机。必须拿微米真空计抽到 500 微米以下，关阀静置 15 分钟做衰减测试：压力直线往上跑是漏了，缓缓爬升停住是还有水汽，继续抽。',
    enFieldPhrase:
      'A mechanical gauge bottomed at -0.1 MPa tells you nothing below ~10,000 microns. Pull down with a micron gauge to below 500 microns, isolate the pump, and run a 15-minute decay test: a steady plateau indicates moisture outgassing, while a continuous rise proves a leak.',
    linkedKp: 'craft.deep-vacuum',
  },
  {
    id: 'craft-03',
    category: 'craft',
    track: 'both',
    priority: 'S',
    title: 'R410A / R404A 混合冷媒为什么必须液态加注与定量回收？',
    scenario:
      '空调换完主板和四通阀，学徒直接把 R410A 钢瓶正立着从低压吸气口加气态冷媒；另一边有人图省事把旧 R404A 直接放空大气。',
    clues: [
      'R410A（R32/R125）和 R404A 均为非/近共沸混合冷媒，气相和液相组分比例不同',
      '气态加注会导致钢瓶和系统内轻重组分分馏失衡，换热量下降、排气飙高',
      '直接液态猛灌吸气口会引起压缩机液击（Liquid Slugging），需通过毛细管节流或称重法慢加',
    ],
    masterSteps: [
      '回收旧冷媒：使用带油分离/保护的回收机抽入专用回收钢瓶（绝对不超过钢瓶 80% 液位上限，防高温爆瓶）',
      '加注新冷媒：倒置钢瓶（或用液相阀）放电子秤上，先趁真空从高压液管侧灌入大部分额定重量',
      '需在吸气侧补加剩余量时，必须用节流阀/加液节流器慢速雾化进气，看电子秤和过冷度收尾',
    ],
    cnSpoken20s:
      'R410A 和 R404A 都是混合冷媒，正立加气会导致组分分馏，冷媒配比废掉、系统跑不满负荷。必须倒置钢瓶液态称重加注：先趁真空从高压液管灌入大头，剩下的在低压侧用节流阀雾化慢加，防止液击压机；旧冷媒必须回收进瓶且不超 80% 容积。',
    enFieldPhrase:
      'Blended refrigerants like R410A and R404A must be liquid-charged by weight on a scale to prevent fractionation. Pull most of the charge into the high side under deep vacuum, then meter the remainder slowly through a throttling valve on the suction side to avoid liquid slugging. Never exceed 80% cylinder fill during recovery.',
    linkedKp: 'craft.recovery-charging',
  },
  {
    id: 'craft-04',
    category: 'craft',
    track: 'both',
    priority: 'A',
    title: '怀疑系统混入空气（不凝性气体）：停机静置 P-T 比对法',
    scenario:
      '一台刚被“路边游击队”加过氟的冷机，开机高压飙到 26 bar 跳机，出风/出水并不冷，液管温度记录偏低（过冷度须由同点压力和管温核算）。',
    clues: [
      '高压压力剧烈抖动且极高，但压缩机电流与排气温度反而有异常波动',
      '液管过冷度高达 12 K，看似“加多了”，但蒸发器明显供液不足或高压表针抖动',
      '系统停机静置 2 小时与机房室温完全热平衡后，高压表读数远高于当前室温对应的饱和压力',
    ],
    masterSteps: [
      '核心铁证：系统停机并与环境温度充分平衡后，读高压表压力换算饱和温度，若比真实室温高出 ≥ 2 K，必有不凝性气体',
      '切勿“边运行边从冷凝器顶部放气”糊弄，混合冷媒（R410A/R407C）一放就失衡',
      '标准根治工艺：整机回收报废旧冷媒，更换干燥过滤器，深度抽真空至 < 500 µm 后按铭牌重新称重加注',
    ],
    cnSpoken20s:
      '高压高、表针抖、过冷度假偏高，高度怀疑抽真空没做好混进了空气。怎么一锤定音？停机晾透两小时等冷机和机房同温，对比高压表对应的饱和温度和实际室温，只要高出 2 度以上，100% 是不凝性气体。混合冷媒不能顶放排空，必须全部回收抽深真空重加。',
    enFieldPhrase:
      'High head pressure with fluttering needles and artificially high subcooling screams non-condensables. Let the unit sit off until it equalizes to ambient temp; if gauge saturation temp sits more than 2 K above ambient, air is trapped inside. Recover, evacuate below 500 microns, and recharge virgin refrigerant.',
    linkedKp: 'ref.non-condensables',
  },
  {
    id: 'craft-05',
    category: 'craft',
    track: 'both',
    priority: 'A',
    title: '压机烧毁后（Burnout）酸度测试与系统清污工艺',
    scenario:
      '半封闭活塞压缩机电机绕组烧毁接地，客户要求你换台新压机上去，明天早上必须投运。',
    clues: [
      '放出的冷冻油呈深褐色或墨黑色，带刺鼻焦酸味，铜管内壁附着碳化油泥',
      '常规维修工只换压缩机不换干燥过滤器，或只用单向液管干燥过滤器应付',
      '若残留酸分不清除，新压机运行不到 1 个月绝缘漆会被再次腐蚀击穿',
    ],
    masterSteps: [
      '先用酸度试纸测旧油：只要呈酸性，必须执行 Burnout 清洗流程（禁用四氯化碳等违禁溶剂，用专用冲洗剂 + OFN 吹扫）',
      '液管换大号除酸型干燥过滤器（Burnout Drier），并在吸气管临时加装带测压嘴的吸气除酸过滤器（Suction Line Filter-Drier）',
      '运行 48–72 小时后测吸气过滤器前后压差和油酸度，复检合格后拆掉临时吸气滤芯并更换正式液管滤芯',
    ],
    cnSpoken20s:
      '电机烧毁过的系统内部全是酸性油泥，直接挂新压机相当于让新电机泡在硫酸里。必须测油酸度，酸性超标就要分段吹洗管路，液管和吸气管都得装除酸干燥过滤芯，跑满 48 小时复测油酸合格、确认压差不过大再撤掉临时吸气滤芯。',
    enFieldPhrase:
      'After a motor burnout, acid and carbon sludge stay in the pipework. Acid-test the oil, flush lines properly, install burnout-rated liquid and suction-line filter-driers, and re-test oil acidity plus suction dP after 48–72 hours of runtime before removing the temporary suction drier.',
    linkedKp: 'mind.murderer-vs-victim',
  },
  {
    id: 'craft-06',
    category: 'craft',
    track: 'nz-2028',
    priority: 'A',
    title: '氮气正压检漏（OFN Pressure Test）安全上限与温补判读',
    scenario:
      '大型风冷冷机更换板式换热器后准备做氮气保压检漏，现场只有高压钢瓶（150 bar），学徒准备直接开瓶往系统里冲到 40 bar。',
    clues: [
      '钢瓶内高压氮气若不装高压减压阀直连系统，会瞬间炸裂蒸发器/压力表',
      '设备铭牌标明：高压侧设计压力 42 bar，但低压侧（蒸发器）最大允许压力仅 28 bar',
      '中午打压 28 bar，到半夜机房降温 12 °C 后压力表掉到了 26.8 bar',
    ],
    masterSteps: [
      '安全第一：必须装氮气专用减压阀与安全泄压阀，打压上限严守“低压侧铭牌最大允许工作压力（PS Low）”或做高低压分段隔离保压',
      '分级升压：先升 3–5 bar 肥皂水初检大漏（听声/查焊口），再逐步升至额定试压值保压 24 小时',
      '温度补偿判读：按理想气体状态方程约 1 °C 对应 ~0.35% 绝对压力变化（或 ΔP/T），扣除昼夜温差才下“微漏”结论',
    ],
    cnSpoken20s:
      '打氮气检漏有两条铁律：第一必须带减压阀，按铭牌“低压侧最大允许压力”打压或者高低压分段隔离打，严禁拿钢瓶直冲；第二保压 24 小时掉了一点压先别急着割管，先算昼夜温差引起的压力热胀冷缩，扣除温差再定是不是微漏。',
    enFieldPhrase:
      'Never pressure-test without a proper OFN regulator. Respect the low-side maximum working pressure (PS) or isolate high and low sides separately, step pressure up gradually to soap-test big leaks first, and apply temperature compensation over the 24-hour standing test before calling a micro-leak.',
    linkedKp: 'craft.deep-vacuum',
  },

  // =========================================================================
  // 5. ELECTRICAL (6 drills) — LOTO / Megger / CSR / Contactor / IPM / MEN
  // =========================================================================
  {
    id: 'electrical-01',
    category: 'electrical',
    track: 'both',
    priority: 'S',
    title: '一合闸就跳空开/RCD：兆欧表（Megger）隔离接地定位',
    scenario:
      '冷库压缩机空开一合闸就“啪”地跳闸（或前端 30 mA RCD 漏保秒跳），钳工想先拿万用表电阻档量一下对地通不通就强合。',
    clues: [
      '普通万用表用 3–9 V 电池量对地阻值显示 OL（无穷大），一送 400 V 交流就击穿',
      '压机绕组可能绝缘受潮、电热管外皮破损，或接线盒里进冷凝水导致对地拉弧',
      '前端连接着变频器或电子温控板，直接打 1000 V 高压摇表会把弱电板打穿',
    ],
    masterSteps: [
      '严格执行 LOTO 断电验电，先拆除压缩机接线柱铜片/变频器输出端子及敏感电子板连线（保护电子器件不被高压烧穿）',
      '确认设备允许的测试电压、时间及判据，分别记录电缆与绕组的对壳绝缘、温度及测后放电复验结果',
      '定位是压机绕组接地、化霜加热管漏电，还是穿线管进水导致电缆破皮，绝不盲目更换更大空开',
    ],
    cnSpoken20s:
      '先核对首发保护和工作许可。隔离验电并分离电子设备后，按原厂判据分别验证电缆和绕组绝缘。测后复核放电，不凭一次读数决定复机。',
    enFieldPhrase:
      'Check the first trip and work permit. Verify isolation and separate sensitive electronics. Test the cable and motor separately to manufacturer limits. Verify discharge before reconnection.',
    linkedKp: 'meter.megger',
    linkedTs: 'ts.trip-on-power',
  },
  {
    id: 'electrical-02',
    category: 'electrical',
    track: 'both',
    priority: 'S',
    title: '单相压缩机嗡嗡响不转、热保护跳：CSR 启动与绕组实测',
    scenario:
      '商超冷柜单相压缩机每次启动都只听到低沉“嗡——”一声持续 4 秒，紧接着“咔哒”热过载保护断开，过两分钟又重复。',
    clues: [
      '钳流表在嗡响 4 秒内测得堵转电流 LRA 高达额定电流的 4–5 倍',
      '绕组贴壁热过载保护器（Klixon）烫手，刚脱开时 C-S-R 某两脚开路',
      '运行/启动电容外壳微鼓，电容量实测掉到标称值的 35%',
    ],
    masterSteps: [
      'LOTO 断电并对所有电容做电阻安全放电，测压缩机表面温度（过热时内部内置保护器可能断开，需先冷却再测）',
      '拆线测三脚阻值校验欧姆定律铁律：R(S-R) = R(C-S) + R(C-R)，且主绕组 C-R 阻值小于副绕组 C-S',
      '用电容表测启动/运行电容实际 µF 容量及 ESR，查电压式启动继电器（Potential Relay）触点是否烧死',
    ],
    cnSpoken20s:
      '单相压机嗡嗡响几秒就热保护跳，典型是启动力矩不够憋在堵转电流。我断电先把电容放掉电，拆掉接线量 C/S/R 三脚阻值，先核对 S 到 R 是不是等于 C-S 加 C-R、有没有断相或匝间短路；再测启动和运行电容实际微法容量够不够，最后查启动继电器触点粘没粘死。',
    enFieldPhrase:
      'A humming single-phase compressor tripping on Klixon overload is locked-rotor stalling. Isolate, discharge capacitors safely, cool the dome if needed, verify winding math R(S-R) = R(C-S) + R(C-R), and test run/start capacitors (µF) plus potential relay contacts.',
    linkedKp: 'comp.csr',
    linkedTs: 'ts.compressor-hum',
  },
  {
    id: 'electrical-03',
    category: 'electrical',
    track: 'both',
    priority: 'S',
    title: '接触器“哒哒哒”剧烈抖动（Chatter）：压降与自保排查',
    scenario:
      '机组控制柜里压缩机交流接触器每隔 0.5 秒就“哒哒哒”剧烈吸合弹开，灯光跟着微闪，再不处理主触点就要焊死了。',
    clues: [
      '直接测控制变压器空载输出 24.5 VAC，但接触器吸合瞬间线圈两端电压暴跌到 15 VAC',
      '或者高压/低压开关临界抖动（压力正好卡在回差边缘来回通断）',
      '接触器磁芯端面有锈蚀油污，或自锁辅助常开触点（NO）接触电阻极大',
    ],
    masterSteps: [
      '立即拉闸停机防止主触点拉弧焊死导致缺相烧机',
      '动态带载测压降：把表笔搭在接触器 A1-A2 线圈端看吸合瞬间电压是否跌破 85% 额定值（查控制变压器容量不足、端子松动压降）',
      '排查上游串联微动开关（压力开关/流开/温控）是否临界抖动，最后拆检线圈铁芯污垢与自锁辅助触点',
    ],
    cnSpoken20s:
      '接触器哒哒哒抖动必须马上拉闸，再抖几秒主触点就焊死缺相烧压机了。原因就两头：要么控制电源带载压降太大，空载 24 伏一吸合掉到 15 伏（查端子松动或变压器过载）；要么上游压力开关或辅助自锁触点接触不良临界通断，带载测 A1-A2 两端电压一测便知。',
    enFieldPhrase:
      'Shut down contactor chatter immediately before the main contacts weld and single-phase the compressor. Measure A1–A2 coil voltage under load for supply sag/loose terminals, check upstream pressure/flow switches for borderline hunting, and inspect the shading coil and holding NO auxiliary contact.',
    linkedKp: 'ctrl.contactor',
    linkedTs: 'ts.contactor-chatter',
  },
  {
    id: 'electrical-04',
    category: 'electrical',
    track: 'both',
    priority: 'S',
    title: '变频外机报 IPM 过流 / 直流母线欠压：盲换板必炸',
    scenario:
      '变频多联机或变频冷库机组刚开机升频就报 IPM 过流（如大金 L5 / 模块保护），售后直接寄了块新变频主板来让你换上。',
    clues: [
      '上块板已经炸了，IGBT/IPM 模块烧出裂纹，但压缩机还没拆下来测',
      '直流母线 P-N 电容在断电 10 分钟后仍可能残留 300–540 VDC 高压',
      '三相压缩机 U/V/W 相间电阻看着接近，但有一相对地摇表绝缘仅 0.2 MΩ',
    ],
    masterSteps: [
      '安全第一：断电后必须等待并实测直流母线 P(+)-N(-) 电压降至 < 20 VDC（电容放电完毕）才能动手拆线',
      '拔掉压缩机 U/V/W 插头，用万用表二极管档测旧 IPM 六个桥臂（P→U/V/W 与 U/V/W→N）正反向压降（应约 0.3–0.6V 平衡，击穿则短路/开路）',
      '严禁不测压机直接上新板！必须用毫欧表/万用表查压机三相平衡 + 500V 摇表查压机对地绝缘，确认外风机/电抗器/整流桥均无短路再送电',
    ],
    cnSpoken20s:
      '变频机炸模块绝对不能拿来新板直接插上送电。第一先断电等直流母线放电到安全电压以下；第二拔掉压机 U/V/W 线，先拿二极管档量旧模块六个桥臂击穿没；第三最关键，拿兆欧表摇压缩机对地绝缘和三相平衡，同时查整流桥和散热风扇，压机漏电不除换十块板照样炸。',
    enFieldPhrase:
      'Never plug in a new inverter PCB before isolating the compressor. Wait and verify DC bus P–N capacitors are discharged, diode-check the six IPM bridge legs with U/V/W unplugged, and Megger the compressor windings to earth plus check the bridge rectifier and PFC reactor before powering up.',
    linkedKp: 'inv.ipm',
    linkedTs: 'ts.inverter-protect',
  },
  {
    id: 'electrical-05',
    category: 'electrical',
    track: 'nz-2028',
    priority: 'S',
    title: '新西兰 MEN 接地制式下的 RCD 跳闸与 N-E 混接排查',
    scenario:
      '在惠灵顿商用厨房装一台新冷柜，刚插上电源插座（甚至冷柜开关还没开），配电箱 30 mA RCBO/RCD 就秒跳。',
    clues: [
      'NZ 采用 MEN（Multiple Earthed Neutral）接地制式，总配电箱处 N 与 E 仅允许一点相连',
      '只要负载侧任何地方零线（Neutral）和地线（Earth）误触或混接，即便设备没开机也会造成分流跳 RCD',
      '设备接上普通非 RCD 测试插排能转，一进带 RCD 回路就跳',
    ],
    masterSteps: [
      '区分故障类型：设备一插上不开机就跳 = 极可能是负载侧 N-E 短接/混接（或电源线 N-E 接错）；开机运行某步才跳 = 加热管/电机受潮漏电',
      'LOTO 拔下插头，用万用表测插头 N-E 之间电阻（应为无穷大，若导通即为 N-E 故障），并用 500V 摇表测 L+N 并联对 E 绝缘',
      '切记新西兰合规红线：永远不允许为了“不跳闸”拆掉 RCD 或把设备地线拔掉，找出 N-E 跨接点或破损发热丝根除',
    ],
    cnSpoken20s:
      '新西兰 MEN 配电系统下，设备还没开机一插上就秒跳 RCD，八成是设备或插座里把零线 N 和地线 E 混接了，造成零线电流走地线分流；要是开化霜或开压机才跳，才是电热丝或电机受潮漏电。拔电先量 N-E 通断再用 500V 摇表，绝对不能绕过 RCD 接线。',
    enFieldPhrase:
      'Under NZ’s MEN earthing system, an immediate RCD trip before the unit even starts usually points to a downstream Neutral-to-Earth fault, whereas tripping mid-cycle indicates moisture or insulation breakdown in a heater or motor. Unplug, test N–E continuity and 500V IR, and never bypass an RCD.',
    linkedKp: 'safe.earthing-systems',
    linkedTs: 'ts.trip-on-power',
  },
  {
    id: 'electrical-06',
    category: 'electrical',
    track: 'both',
    priority: 'A',
    title: '控制原理图实战：分清“自锁、互锁、安全链”与短接禁忌',
    scenario:
      '面试官递给你一张两台冷机冷却水泵“一备一用”星三角控制图纸，让你指出自锁与互锁触点位置，并问现场能不能短接热继电器调试。',
    clues: [
      '图纸中启动按钮 SB2 并联了 KM1 的常开（NO）辅助触点，停止 SB1 与热继 FR 常闭（NC）串联在最前端',
      '1# 泵与 2# 泵控制支路相互串入了对方的常闭（NC）辅助触点（电气互锁）；星形与三角形接触器则有机械+电气双互锁',
      '安全链包含 FR 常闭、水流开关及高低压保护，全部属于串联常闭干接点',
    ],
    masterSteps: [
      '三秒拆图法：先找“串联在主干道上的常闭开关”（停止、急停、热过载、安全链），再找“并联在启动按钮上的常开”（自锁保持），最后看交叉串联的常闭（互锁防同时吸合短路）',
      '解释双互锁意义：星形 KM-Y 和三角形 KM-Δ 必须电气+机械双互锁，防止电弧未灭时同步吸合造成 400V 相间大短路',
      '严守调试安全底线：任何时候禁止用短接线长时间跨接 FR 热过载或高压/防冻保护，临时诊断短接必须人守在旁且收工前清零复原',
    ],
    cnSpoken20s:
      '看控制原理图我就抓三个结构：串联在干路的全是停机和安全链（急停、热继、压力保护），并联在启动按钮旁边的常开触点是自锁，两条支路交叉串对方的常闭触点是互锁。星三角必须有机械加电气双互锁防短路，而且绝对禁止短接热继或安全开关交机离开。',
    enFieldPhrase:
      'I read control schematics in three layers: series NC interlocks form the safety chain (E-stop, thermal overload, pressure cutouts), parallel NO auxiliary contacts provide latching, and cross-wired NC contacts enforce electrical interlocking. Never leave diagnostic jumpers across any safety device.',
    linkedKp: 'draw.control-circuit',
  },

  // =========================================================================
  // 6. NZ-ENGLISH (6 drills) — NZ EST Safety, Site Comms & Trade Interviews
  // =========================================================================
  {
    id: 'nz-english-01',
    category: 'nz-english',
    track: 'nz-2028',
    priority: 'S',
    title: 'NZ EST 持证安全必考：LOTO 与 Test-Before-Touch 标准口述',
    scenario:
      '新西兰服务经理面试考你 EST（Electrical Service Technician）合规：“Walk me through your exact isolation and Lockout-Tagout procedure before opening a 400V chiller panel.”',
    clues: [
      'NZ/AS 4836 & Electricity (Safety) Regulations 2010 强调 Prove-Test-Prove（验电笔三步校验）',
      '必须使用个人独立挂锁（Personal Lock）与 Danger Tag，禁止借用他人钥匙或只贴胶带',
      '不仅要验相间 L1-L2-L3，还要验各相对地（L-E）及中性线（N-E），防止回馈电或控制回路残留 230V/24V',
    ],
    masterSteps: [
      'Step 1 Isolate & Lock: 断开主隔离开关（Main Isolator），挂上个人挂锁与 Danger Tag 并拍照留痕',
      'Step 2 Prove-Test-Prove: 先用合格 CAT III/IV 电压测试仪在已知带电电源（或校验源）上自检正常 → 测目标回路 L1/L2/L3 对彼此及对地均为 0V → 再回已知带电电源复验测试仪仍正常',
      'Step 3 Check Residual Hazards: 检查直流母线电容放电与独立外部控制电源（BMS/UPS 异源 230V/24V）是否已同步隔离',
    ],
    cnSpoken20s:
      '新西兰 EST 对断电安全考得极死，核心口诀叫 Prove-Test-Prove 加上个人挂锁。先拉主隔离开关、上自己的锁和 Danger Tag；然后拿 CAT III 以上验电笔先去已知电源测一次确认表是好的，再去量目标回路三相和相对地全为 0V，最后回已知电源再复验一次验电笔没坏，同时查有没有外接独立 24V/230V 异源电。',
    enFieldPhrase:
      '“Before touching any 400V panel, I switch off the main isolator, apply my personal lock and Danger Tag, and run a strict Prove-Test-Prove check with a CAT III voltage tester across all phases to phase and phase to earth—plus verify no foreign BMS control supply or live DC bus remains.”',
    linkedKp: 'safe.loto',
  },
  {
    id: 'nz-english-02',
    category: 'nz-english',
    track: 'nz-2028',
    priority: 'S',
    title: 'NZ 超市现场汇报：向 Store Manager 解释 Pumpdown 故障与保货',
    scenario:
      '你在 Countdown / Woolworths 超市处理冷柜高温报警，Store Manager 走过来焦急地问：“Is it fixed? Do we need to pull the meat out of the case?”',
    clues: [
      '你刚查出是供液电磁阀内漏（Liquid Line Solenoid passing）导致 Pumpdown 失败，且冷柜局部结霜',
      '你需要清晰告诉店长：当前真实库温、是否需要马上转移货物、配件更换需要多长时间',
      '沟通要求：用平实、可信的工程英语，不要堆砌晦涩缩写让客户慌张',
    ],
    masterSteps: [
      '先稳住货品安全结论：明确告知当前冷柜核心产品温度是否在安全线内，是否需要临时拉帘/转柜',
      '用一句话讲清病因：供液电磁阀关不严内漏导致机组频繁停机，不是压缩机彻底报废',
      '给出明确时间表与下一动作：抽空回收局部冷媒、更换电磁阀修包、抽真空试漏后预计 X 小时恢复拉温',
    ],
    cnSpoken20s:
      '跟新西兰超市店长汇报千万别说一堆专业黑话，他只关心三件事：货用不用搬、到底什么坏了、几点能修好。开场直接给结论：货先不用搬（或先搬哪几层），问题是供液电磁阀关不严导致抽空保护，压机本身是好的，我换个阀芯抽真空大概两个小时恢复正常制冷。',
    enFieldPhrase:
      '“The compressor itself is fine—the liquid-line solenoid valve is passing, which stops the case from pumping down properly and causes short-cycling. Product core temp is still safe for now, so keep the night blinds pulled; I’ll isolate this circuit, rebuild the solenoid, evacuate, and have it pulling down again within two hours.”',
    linkedKp: 'coldchain.pumpdown-cycle',
  },
  {
    id: 'nz-english-03',
    category: 'nz-english',
    track: 'nz-2028',
    priority: 'S',
    title: 'NZ 商用面试高频题：英语解释 Superheat, Subcooling & Approach',
    scenario:
      '新西兰商用空调主管在技术面问你：“How do you use superheat, subcooling, and approach temperature together when commissioning or troubleshooting a chiller?”',
    clues: [
      '面试官看重你能不能把三个热力学参数串成“供液足不足、储液够不够、换热脏不脏”的闭环',
      '需要准确使用饱和温度（Saturation Temp）、过热度（SH）、过冷度（SC）和端差（Approach）术语',
      '标准水冷冷机健康范围：SH 5–8 K、SC 4–7 K、蒸发器/冷凝器 Approach 1–3 K',
    ],
    masterSteps: [
      '定义 Superheat（吸气温度减蒸发饱和温度）：衡量蒸发器内部液态冷媒是否用尽且保护压机不回液',
      '定义 Subcooling（冷凝饱和温度减液管温度）：衡量冷凝器出口液封是否饱满、判断系统缺氟还是过充',
      '定义 Approach（水冷出水温度与饱和冷媒温差）：剥离冷媒充注问题，专门捕捉水侧结垢、水量不足或蒸发器积油',
    ],
    cnSpoken20s:
      '新西兰技术面非常喜欢问这三个温差的联动逻辑。我用三句短平快英语概括：Superheat 看蒸发器吃没吃饱、保不保压机不回液；Subcooling 看冷凝器液封够不够、定缺氟还是过充；Approach 看水跟冷媒之间的换热壁垒，专门抓水侧结垢和蒸发器积油。',
    enFieldPhrase:
      '“Superheat tells me if the evaporator is starved or flooding back to the compressor; subcooling tells me if we have a solid liquid seal at the condenser outlet or an under/overcharge; and approach temperature isolates heat-transfer efficiency—catching tube fouling, poor water flow, or oil logging.”',
    linkedKp: 'chiller.approach-temp',
  },
  {
    id: 'nz-english-04',
    category: 'nz-english',
    track: 'nz-2028',
    priority: 'A',
    title: 'NZ 焊接与真空规范：口述 OFN Purge, Micron Gauge 与 Decay Test',
    scenario:
      '奥克兰暖通公司对新招技师的工艺审核：让你用英语描述更换压缩机时的焊接与抽真空验收标准（Quality Standard）。',
    clues: [
      'NZ 行业对制冷剂泄漏（F-Gas / Synthetic Greenhouse Gas）合规查得很严，强调一次做好不返工',
      '高频英文术语：OFN purge, silver solder, pressure decay test, micron gauge, deep vacuum, non-condensables',
      '避免中式直译“use nitrogen to blow pipe”或“vacuum negative 0.1”，要用标准行话',
    ],
    masterSteps: [
      '焊接规范：Purge with Oxygen-Free Nitrogen (OFN) at low pressure during brazing to prevent internal copper oxide scale',
      '正压试漏：Conduct a temperature-compensated OFN standing pressure test before pulling vacuum',
      '深度抽真空：Evacuate with a calibrated micron gauge below 500 microns and pass a 15-minute isolation decay test prior to weighing in refrigerant',
    ],
    cnSpoken20s:
      '讲焊接和抽真空工艺时，尽量用纯正的 NZ 行业词：氮气吹扫叫 OFN purge，压力检漏叫 standing pressure decay test，微米计抽到 500 以下叫 pull down below 500 microns and pass an isolation decay test。这几个词一出口，对面工头就知道你是干过一线大项目的老手。',
    enFieldPhrase:
      '“I always braze under a continuous low-pressure OFN purge to stop copper oxide flaking, run a temperature-compensated standing pressure test, then pull a deep vacuum below 500 microns and verify a 15-minute isolation decay test before weighing in the charge.”',
    linkedKp: 'craft.nitrogen-brazing',
  },
  {
    id: 'nz-english-05',
    category: 'nz-english',
    track: 'nz-2028',
    priority: 'A',
    title: 'NZ CO2 跨临界排故沟通：向高级技师汇报 Flash Tank 与 HPV 状态',
    scenario:
      '你在惠灵顿超市夜班配合 Senior Fridgey（资深制冷师）排查 R744 Booster 报警，需要打电话向他简短精准汇报现场数据。',
    clues: [
      '现场处于跨临界状态，Gas Cooler 出口温度 33 °C，高压 85 bar，Flash Tank 42 bar 偏高',
      '需要清晰区分 MT（中温冷藏）与 LT（低温冷冻）两级吸气压力和旁通阀开度',
      '电话沟通要直接报关键数字和阀门状态，节省双方时间',
    ],
    masterSteps: [
      '先报系统安全状态与环境/Gas Cooler 工况：Ambient 26 °C, Gas Cooler outlet Tgc 33 °C, High-side sitting at 85 bar',
      '再报核心节点：Flash tank pressure is creeping up to 42 bar, with the flash-gas bypass valve (FGPV) sitting at 95% open',
      '报出已确认与待查动作：MT/LT suction pressures are holding, gas cooler fans are running at 100%, suspecting HPV hunting or choked gas cooler coils',
    ],
    cnSpoken20s:
      '跟新西兰 Senior 电话报 CO2 故障一定要把关键数一口气报齐：环境温多少、Gas Cooler 出口温度 Tgc 多少、高压多少 bar、闪发罐多少 bar、FGPV 旁通阀开度百分之多少，最后说自己排除了风机和液位、怀疑点在哪里，高效又专业。',
    enFieldPhrase:
      '“Heads up on the R744 rack: we’re transcritical with 26°C ambient, gas cooler outlet is 33°C at 85 bar, and the flash tank has crept to 42 bar with the FGPV maxed at 95%. Fans are at 100%, so I’m checking the gas cooler coil cleanliness and HPV step response next.”',
    linkedKp: 'coldchain.co2-booster-nz',
  },
  {
    id: 'nz-english-06',
    category: 'nz-english',
    track: 'nz-2028',
    priority: 'S',
    title: 'NZ 电气合规汇报：口述 MEN Earthing、RCD 跳闸与 Megger 500V 结果',
    scenario:
      '你排查完一台跳漏保的商用风幕柜，需要在 Job Sheet（工单）上写结论并向客户或电气主管口头汇报合规测试结果。',
    clues: [
      '你使用 500V DC 兆欧表测得化霜加热管对地绝缘仅 0.08 MΩ（标准必须 ≥ 1 MΩ，通常健康件 > 50 MΩ）',
      '更换新电热管后，复测绝缘电阻达到 > 200 MΩ，RCD 跳闸测试时间在 30 mA 下正常动作',
      '需要用合规英语表达出“已隔离故障源并完成安全复测（Return to Service Testing）”',
    ],
    masterSteps: [
      '说明隔离与故障定位：Isolated supply via LOTO; Megger testing at 500V DC pinpointed a failed defrost element reading 0.08 MΩ to earth (causing the 30 mA RCD trip)',
      '说明修复与复测数值：Replaced the faulty heater element; re-tested insulation resistance at > 200 MΩ to earth and verified earth continuity plus N–E isolation',
      '说明最终投运确认：Verified normal defrost amp draw and RCD function before returning the cabinet to service',
    ],
    cnSpoken20s:
      '在新西兰做完电气维修，工单和汇报最讲究“可追溯的实测数据”。直接说：按 LOTO 断电隔离后，500 伏兆欧表测出化霜电热管对地绝缘掉到 0.08 兆欧导致 30 毫安 RCD 跳闸；换完新管复测绝缘大于 200 兆欧、N-E 无混接、电流正常后才恢复投运。',
    enFieldPhrase:
      '“Following LOTO isolation, a 500V DC Megger test caught a defrost element breaking down at 0.08 MΩ to earth, tripping the 30 mA RCD. After replacing the element, insulation resistance now reads >200 MΩ with solid earth continuity, and full-load amp draw is within nameplate before returning to service.”',
    linkedKp: 'safe.earthing-systems',
  },

  // =========================================================================
  // 7. REAL-PLANT FORENSIC DRILLS (4 drills from Snow's 11 chiller plant photos)
  // =========================================================================
  {
    id: 'electrical-07',
    category: 'electrical',
    track: 'both',
    priority: 'S',
    title: '一控四 55kW 变频水泵柜：1 泵 4 继电器 (KA1/13/2/3) 3 秒排障口述',
    scenario:
      '冷站一控四 ABB 变频冷冻泵柜里排着 16 只中间继电器，现场报“1# 泵打自动能启动，但频率死卡在 50Hz 不听 WebCTRL 调速”。主管让你不翻图纸直接口述排查逻辑。',
    clues: [
      '该柜是“1 泵 4 继电器”标准克隆：KA1(运行令→DI1)、KA13(自动切换→DI4)、KA2(运行反馈←R2C/R2A)、KA3(故障闭锁←R3C/R3A)',
      '泵能启停说明 KA1 和 DI1 正常，且 KA3 没锁死',
      '变频器不吃 BA 0–10V 外部调速，核心卡在“频率源切换(DI4)”或“模拟量通道(AI1/AGND)”',
    ],
    masterSteps: [
      '第一步秒判 4 继电器分工：先确认 SA1 在自动位时 KA13 线圈有没有吸合亮灯（它负责把 24V 送到 ABB 的 DI4 切换外部频率源）',
      '第二步查 ABB 端子模拟量：用万用表直流电压档量端子 2(AI1) 与 3(AGND) 之间有没有随 WebCTRL 指令变化的 0–10V 直流电压',
      '第三步分清锅在谁：如果 DI4 已通且 AI1 有 0–10V，则查 ABB 参数组 11(外部参考选择)；如果 AI1 为 0V 或死在 10V，锅在 DDC 模块 AO 通道或屏蔽线断线/干扰',
    ],
    cnSpoken20s:
      '一控四 16 只继电器其实就是 1 台泵 4 只继电器克隆 4 遍。泵能启停说明运行令 KA1 到 DI1 是好的、故障锁死 KA3 也没动作；不听 BA 调速就直奔两个点：一看自动切换继电器 KA13 吸没吸、DI4 有没有 24V，二用万用表直流档量 ABB 2号和 3号端子 AI1/AGND 有没有 0 到 10 伏变化电压，30 秒就能把锅分清在柜内还是 DDC。',
    enFieldPhrase:
      '“Since the pump starts and stops fine, the run relay to DI1 and fault lockout are healthy. When it ignores BMS speed control, I check two things immediately: first, confirm the Auto-selector relay energizes DI4 to switch speed reference to external; second, measure 0–10V DC across AI1 and AGND to isolate a VFD parameter issue from a DDC AO fault.”',
    linkedKp: 'draw.vfd-pump-clone-law',
  },
  {
    id: 'electrical-08',
    category: 'electrical',
    track: 'both',
    priority: 'S',
    title: '外置旁路软启动器奇观：屏显“旁路 0A”但柜门电流表 95A，且超 Ie 90A',
    scenario:
      '你拉开螺杆冷却水泵软启柜，发现 1# 泵运行绿灯亮、柜门电流表指着 95A，但柜内诺克软启动器屏幕却赫然显示“旁路 | 403V | IA:0A IB:0A IC:0A”，且 2# 泵铭牌标着 Ie:90A。老板问你软启是不是坏了？',
    clues: [
      '柜体下方有两台硕大的外置交流接触器 KM1/KM2 及串接在其底部的热继电器 FR',
      '软启起动完成后会切入外置旁路接触器 KM1，主电流绕过可控硅与软启内部 CT',
      '实测 95A 超出 Ie:90A 约 5.6%，且柜门旋钮停留在“手动”位',
    ],
    masterSteps: [
      '先破除误判：明确告知老板软启没坏！外置旁路型软启在起动完毕后吸合 KM1，把 95A 大电流从接触器旁路走掉以保护可控硅不发热，所以软启内部 CT 读 0A 是 100% 正常的',
      '交代谁在护盘：切入旁路后软启失去过载监控，真正保护电机不过载的是 KM1 底下那只热继电器 FR',
      '顺手抓真隐患：95A 略超 90A 额定且手自动旋钮留在手动位——应钳测三相平衡、核对 FR 整定值与冷却泵出口阀是否全开超流量，并确认检修后切回自动防止停冷机后冷却泵空转',
    ],
    cnSpoken20s:
      '软启屏幕显示旁路 0 安、门表走 95 安完全正常，因为这是外置旁路型软启：启动完后底下的旁路接触器 KM1 吸合，把 95 安主电流直接抄近道绕开了可控硅和内部互感器。真正要注意的是两点：旁路后靠 KM1 底下的热继电器 FR 保过载；另外 95 安比 90 安额定偏高且旋钮在手动位，要钳三相、查热继整定和出口阀开度。',
    enFieldPhrase:
      '“Reading zero amps on the soft starter LCD while the door ammeter reads 95 A is completely normal on an external-bypass unit—once ramped up, the external bypass contactor shunts full load around the SCRs and internal CTs, handing overload protection to the downstream thermal overload relay. What does need checking is the 95 A draw over the 90 A nameplate and the selector left in Hand.”',
    linkedKp: 'motor.soft-starter-bypass',
  },
  {
    id: 'chiller-07',
    category: 'chiller',
    track: 'both',
    priority: 'S',
    title: '冷站选型灵魂拷问：为什么冷冻泵装昂贵 ABB 变频，冷却泵却装软启动器？',
    scenario:
      '面试官或甲方工程经理指着机房配电柜问你：“同样都是 45–55 kW 大水泵，为什么冷冻水泵和热水泵全配了 ABB 变频器、每泵 4 只继电器，而旁边的冷却水泵只配了软启动器、每泵只有 2 只继电器？”',
    clues: [
      '离心泵相似定律：轴功率与转速的三次方成正比（P ∝ n³）',
      '冷冻侧末端两通阀大量关小，变流量运行降频到 40Hz 就能省掉近一半电费（0.8³ = 51.2%）',
      '定流量冷却水侧需保证冷凝器铜管防结垢流速与稳定压差，软启动器核心价值是压低 6 倍启动冲击电流 + 软停消水锤',
    ],
    masterSteps: [
      '用相似定律算硬账：冷冻水泵随末端负荷大范围变流量，频率降到 80%（40Hz），功率掉到 0.8³ = 51.2%，一两年省电就回本',
      '讲清冷却泵用软启的工程理由：传统定流量冷却系统大多恒定 50Hz 跑满水流速护冷凝器，装变频省不了多少电，用外置旁路软启只需 1/3 造价就能压低 6–7 倍启动冲击电流并靠软停消除管道水锤',
      '顺带点破二次回路差异：因为软启不需要接 BAS 的 0–10V 调速和频率反馈，所以它不需要自动调速切换继电器 KA13，每台泵继电器直接砍半',
    ],
    cnSpoken20s:
      '这背后是离心泵立方定律和经济账。冷冻水末端阀门常年关小，变频降到 40 赫兹功耗只剩 51%，省电极快；而定流量冷却泵要保冷凝器铜管流速防结垢，基本全速跑，装软启动器花三分之一成本就能把 6 倍启动电流压下来、顺带软停消水锤，而且不用接 0 到 10 伏调速，二次继电器也省一半。',
    enFieldPhrase:
      '“It comes down to the pump affinity cube law—power drops with the cube of speed. Chilled-water pumps track variable building load, so running at 40 Hz cuts power nearly in half. Constant-flow condenser pumps stay near full speed to maintain condenser tube velocity, so an external-bypass soft starter eliminates the 6× locked-rotor inrush and water hammer at a fraction of VFD cost.”',
    linkedKp: 'motor.soft-starter-bypass',
  },
  {
    id: 'chiller-08',
    category: 'chiller',
    track: 'both',
    priority: 'S',
    title: 'WebCTRL 冷站群控：为什么泵延时 300s、阀延时 360s？遇到“指令 100% 反馈 0%”怎么查？',
    scenario:
      '在开利 WebCTRL（3 台 19XR 离心机 + 1 台 30XW 螺杆机）群控画面上，你看到停机延时设为“冷冻泵 300s、水阀 360s”，同时发现 1# 机组冷冻阀控制显示 100.0%，但反馈却是 0% Open 导致冷机启不起来。请一口气讲透原理与排查步骤。',
    clues: [
      '泵延时 300s（5 分钟）是在冷机停机后继续抽走蒸发器内残余冷量，防止铜管结冰冻裂',
      '水阀延时 360s（比泵晚 60s）是为了等水泵完全停稳、水流惯性消失后再关阀，防止水泵顶死阀门和水锤砸坏止回阀',
      '指令 100% 但反馈 0% Open 属于经典“开到位反馈缺失”联锁阻断，冷机拒绝启动',
    ],
    masterSteps: [
      '讲透 300s / 360s 黄金时序：停压缩机后泵多跑 300 秒带走蒸发器余冷防冻管；阀门必须比泵多等 60 秒（360 秒）等叶轮停稳水静后再关，严防水锤爆管',
      '顺带提一句大小机搭配：低负荷减载到 55%/10min 自动切 30XW 螺杆机，避免 19XR 离心机长期低负荷喘振（Surge）',
      '4 步秒杀“100% 指令 / 0% 反馈”：先去机房看蝶阀机械指针确认阀真开了还是没动 → 没动查执行器 24V/220V 供电、手动离合杆或阀板卡死 → 真开了但反馈 0% 查执行器开到位微动开关（End-switch）或反馈线断路',
    ],
    cnSpoken20s:
      '停冷机后泵多跑 300 秒是为了抽走蒸发器余冷防冻管，蝶阀比泵晚关 60 秒设 360 秒，是等水流彻底停稳再关阀防水锤憋爆管道。至于指令 100% 反馈 0%，冷机肯定拒启：先现场看阀杆指针，阀真开了就是开到位微动开关或反馈线断了；阀压根没动就查执行器供电、手动离合器有没有脱开或阀板锈死。',
    enFieldPhrase:
      '“The 300-second pump overrun flushes residual cold out of the evaporator to prevent tube freeze-up, and the 360-second valve delay gives 60 seconds after pump shutdown so the butterfly valve never closes against a live pump head or causes water hammer. For 100% command with 0% feedback, I verify the mechanical valve pointer first to split an end-switch/feedback fault from an actuator power, clutch, or jammed-valve issue.”',
    linkedKp: 'bas.chiller-plant-webctrl',
  },
];

const DRILL_EN: Record<string, { title: string; scenario: string; clues: string[]; steps: string[] }> = {
  'mind-01': {
    title: 'First 30 seconds outside the plant room (before pulling a meter)',
    scenario: 'The site calls: "Chiller stopped, space temp rising." You are standing outside the plant room in a safe zone—what hazards, logs, and clues do you verify in the first 30 seconds?',
    clues: ['Staff report an odd smell; gas alarm & ventilation status unknown; water around pump plinth', 'Main cabinet red fault lamp lit; pump cavitating with a sharp screech', 'Evaporator leaving pipe feels warm; suction line completely frosted or bone dry'],
    steps: ['Check alarms, ventilation, entry permit, and emergency plan—stay out and escalate if unclear; never sniff for refrigerant', 'Log current and historical alarm codes from a safe spot before touching Reset', 'Check liquid, suction, and pump ΔT with a probe to cut between power, water, and gas'],
  },
  'mind-02': {
    title: 'High head trip cut: Air/Water → Heat Transfer → Gas → Power',
    scenario: 'A 400 kW water-cooled screw chiller trips on HP on a hot afternoon. A mate already shut the pump off to vent gas—how do you slice it cleanly?',
    clues: ['Condenser water ΔT is only 1.8 K (normal 4–5 K) and one tower fan is tripped', 'Condensing saturation SCT = 49 °C vs CWL = 36 °C (13 K approach!)', 'Standing pressure sits above ambient saturation or head spikes straight at start'],
    steps: ['Check Heat Rejection first: measure CW ΔT, tower fan amps, and pump ΔP', 'Check Approach (SCT − CWL > 3 K flags tube scale or air in system) before touching gas', 'Verify HP switch trip calibration against a calibrated mechanical gauge'],
  },
  'mind-03': {
    title: 'Dead 24 V safety chain: Half-split in 3 probes',
    scenario: 'Compressor contactor refuses to pull in on a packaged heat pump. Six interlocks sit in series: phase relay, flow switch, HP, LP, thermal overload, and freeze stat.',
    clues: ['Board run LED is lit, yet 0 V across KM1 coil A1–A2', 'Control transformer outputs a solid 24 V AC', 'Six dry contacts in series—jumping them one by one is slow and unsafe'],
    steps: ['Lock your black lead on 24 V COM as a true reference', 'Probe the middle contact (switch #3): 24 V means the first half is healthy; 0 V means fault is upstream', 'Split the remaining half once more to pinpoint the open switch—no jumper wires'],
  },
  'mind-04': {
    title: 'Suspect sensor drift? Cross-verify with independent gear',
    scenario: 'Coolroom screen reads +2.0 °C while fans stopped and the coil is iced solid—or a transducer shows 24 bar against a questionable gauge.',
    clues: ['Controller SST reads −18 °C while suction pipe barely frosts', 'Pocket probe on the well disagrees with controller NTC by 6.5 K', 'After 30 min equalized off, suction and discharge transducers read 1.8 bar apart'],
    steps: ['Standstill equilibrium test: compare every P/T sensor against ambient P-T saturation after off-cycle', 'Cross-check transducers with a calibrated manifold gauge and NTC probes against resistance chart', 'Inspect corroded plugs and moisture wicking before blaming and swapping sensors'],
  },
  'mind-05': {
    title: 'Burned compressor / blown IPM: Catch the killer before replacing the victim',
    scenario: 'Someone replaced a 15 hp scroll (or Daikin IPM PCB) two weeks ago and the new one just died. The client wants a quick swap quote.',
    clues: ['Oil sample is dark and acidic; liquid drier has never been changed', 'Suction superheat sits at 1.5 K (chronic floodback) or pitted contactor single-phasing', 'IPM shorted U/V/W while DC caps bulged or condenser fins are matted with grease'],
    steps: ['Never fit a new part before naming the killer (acid, floodback, pitted poles, blocked airflow)', 'Run pre-mortem checks: oil acid test, contactor drop & 3-phase amps, DC ripple, and fan path', 'Flush acid, fit burnout driers, and fix EEV/superheat before powering the new unit'],
  },
  'mind-06': {
    title: 'Irreversible-action gate: Three stops before Reset, Vent, or Torch',
    scenario: 'Chiller trips on 10001 freeze or 10067 low oil delta-P. Building security asks you to "hit Reset once to see if it holds."',
    clues: ['Unit already suffered 3 oil trips; amps spiked on the last restart', 'LWT reads 1.2 °C and flow switch may be stuck closed', 'Someone is about to vent R410A to atmosphere or cut pipe without leak checking'],
    steps: ['Hard stop on Reset for freeze, oil delta-P, or locked rotor—one restart can split a barrel or seize rotors', 'Confirm real air/water flow before blaming charge, and stage recovery gear + scale first', 'Zero pressure, OFN purge, and hot-work permit verified before lighting a torch'],
  },
  'chiller-01': {
    title: 'Evaporator Approach jumped to 5.5 K — how do you split it?',
    scenario: 'A flooded screw chiller at 80% load delivers 7.0 °C LWT, yet SST has dropped to 1.5 °C (Approach 5.5 K vs normal 1–2 K), flirting with freeze trip.',
    clues: ['CHW return-supply ΔT sits at 4.8 K (water flow is normal)', 'Oil separator sight glass is low; bottom of flooded barrel feels lukewarm', 'Condenser subcooling/level is low with flashing upstream of metering'],
    steps: ['Compute Approach = LWT − SST (7.0 − 1.5 = 5.5 K) to prove heat-transfer loss', 'Split three culprits: waterside tube scale, oil logging in the barrel, or low refrigerant charge', 'Check oil-return solenoid/eductor ΔT first, then SC for undercharge, and water ΔP for tube brushing'],
  },
  'chiller-02': {
    title: 'Pump is spinning yet chiller trips on Flow Switch (10091)',
    scenario: 'Twenty seconds after pump start, Carrier 30XA locks out on 10091 Flow Switch. A site sparky suggests bridging the flow switch to keep cooling.',
    clues: ['Pump amps sit 35% below nameplate; discharge gauge needle shudders violently', 'Y-strainer ΔP reads 120 kPa with hissing air at pump outlet', 'Paddle hinge is seized with scale or pump runs backwards'],
    steps: ['NEVER bridge a flow switch! Check pump motor amps and strainer ΔP first (low amps/ΔP = airlock or reverse rotation; high ΔP = choked strainer)', 'Bleed air vents, pull and clean Y-strainer basket, and verify phase rotation', 'Once real flow is proven, test paddle switch continuity and thermal flow sensor tip'],
  },
  'chiller-03': {
    title: 'Screw slide valve stuck at 25% + low oil delta-P (10067)',
    scenario: 'Semi-hermetic twin-screw chiller starts but stalls at 25% load, then trips on 10067 low oil differential a few minutes later.',
    clues: ['Oil pressure sits only 0.4 bar above discharge (net oil ΔP < 1.0 bar); oil filter ΔP elevated', 'Loading solenoid coil has 24 V and clicks, yet capacity won’t climb', 'Sump heater failed during off-cycle; sight glass shows thick white foam'],
    steps: ['Remember the hydraulics link: the slide valve uses oil pressure differential to move—no oil ΔP, no loading', 'Check oil filter ΔP (10070/10084), isolation valves, and internal strainer', 'Check sump heater & oil level for refrigerant dilution foam before testing loading solenoid coils'],
  },
  'chiller-04': {
    title: 'Carrier 30XA 10001 Freeze + 1110 Star–Delta Fault Handling',
    scenario: 'An interview panel pulls a TouchPilot fault log showing 10001 (Evaporator frost protection) and 1110 (Star–delta transition fault). Walk through your plan.',
    clues: ['10001 is manual reset near freezing point', '1110 occurred right as star (KM-X1+KM-X3) swapped to delta (KM-X1+KM-X2)', 'KM-X2 delta contacts look blackened/pitted and transition timer was altered'],
    steps: ['For 10001: prove true CHW flow, probe accuracy (15002), glycol mix, and barrel freeze heater before resetting', 'For 1110: LOTO and inspect star/delta contact surfaces, mechanical interlocks, and busbar torque', 'Verify 4–6 s star-to-delta timer and CT wiring before re-energizing'],
  },
  'chiller-05': {
    title: 'Daikin VRV U4 Comms Error + E3 High Pressure',
    scenario: 'An office VRV flags U4 (indoor–outdoor comms loss) and one condenser locks out on E3 (high pressure) on a warm afternoon.',
    clues: ['F1/F2 comms bus bounces erratically at 4–6 V DC instead of steady ~16 V DC pulse', 'Tenants switched off local power to several fan coils during fit-out, or shield wired to Neutral', 'Outdoor louvres partially obstructed and service valves suspect after recent repair'],
    steps: ['Split U4: disconnect F1/F2 at outdoor PCB, half-split resistance & earth IR, and verify all indoor units are powered', 'Split E3: check condenser recirculation, outdoor DC fan RPM, coil cleanliness, and HP switch continuity', 'Confirm both service valves are fully open and verify no closed indoor EEVs / overcharge'],
  },
  'chiller-06': {
    title: 'Poor cooling tower approach causing BAS high-head trips',
    scenario: 'In humid weather, two 500 RT centrifugals trip on HP whenever BAS stages up a second unit—even with every tower fan flat out.',
    clues: ['Outdoor WB = 27.5 °C, yet leaving tower water sits at 34.5 °C (7 K approach vs 3–4 K normal)', 'Half the spray nozzles are blocked, PVC fill is scaled/collapsed, and equalizer valve is shut', 'Condenser pumps run fixed ΔP with no wet-bulb reset'],
    steps: ['Measure outdoor WB, entering water, and leaving water—tower approach > 5 K proves heat rejection failed', 'Inspect spray nozzles, fill fouling, slipping fan belts/rotation, and basin equalizer valve', 'Check BAS condenser bypass 3-port valve for passing hot water straight back to the chiller'],
  },
  'coldchain-01': {
    title: 'Coolroom pump-down failing or 40-second short-cycling',
    scenario: 'A −18 °C freezer satisfies setpoint and kills power to the LLSV, yet suction pressure rebounds from 0.8 bar to 2.2 bar in 40 seconds and restarts the compressor.',
    clues: ['LLSV coil reads 0 V, yet downstream copper sweats/frosts with a faint hiss', 'Suction jumps 0.5 → 2.2 bar within 15 s of LP cut-out', 'Hot discharge header or compressor reed valve wear suspected'],
    steps: ['Front-seat the King Valve briefly or check LLSV downstream temp/sound to split "front door" (LLSV passing) vs "back door" (reed valves/check valve leaking)', 'Pull DIN plug on LLSV to rule out thermostat relay leakage first', 'Never wind down the LP cut-out—rebuild/clean the passing LLSV seat to protect compressor windings'],
  },
  'coldchain-02': {
    title: 'Iced evaporator brick: 4-step defrost timing & termination checks',
    scenario: 'A supermarket freezer climbs to −6 °C and the evaporator fins are frozen into a solid block of ice.',
    clues: ['Controller shows normal cooling, yet defrost logs show 2-minute early exits', 'One phase of the electric defrost elements reads 0 A; drain line is frozen solid', 'P2 termination probe is clipped right above an element instead of the coldest return bend'],
    steps: ['Clear ice gently with warm water (never smash fins with hammers) before diagnosing the 4-step cycle', 'Force manual defrost: clamp amps on all heater phases, check drain heat trace and P-trap', 'Verify P2 termination probe placement, resistance vs temp, plus drip and fan-delay settings'],
  },
  'coldchain-03': {
    title: 'Parallel supermarket rack: uneven oil levels & sluggish pull-down',
    scenario: 'All 3 LT rack compressors are running flat out, yet suction header sits at 2.8 bar and Compressor #2 trips repeatedly on TraxOil low level.',
    clues: ['Comp #2 oil glass is empty while Comp #1 is flooded above the top of the glass', 'Oil separator return feels cool; TraxOil solenoid flashes alarm lockout', 'Main suction filter ΔP is 0.45 bar and one display case EEV is stuck wide open'],
    steps: ['Protect starved compressors first: check separator return, reservoir differential valve, and TraxOil solenoids', 'Measure main suction filter ΔP and check branch case superheats to catch a flooding EEV', 'Verify header slope and load-balancing runtime between rack compressors'],
  },
  'coldchain-04': {
    title: '4-Quadrant SH & SC blind diagnosis (SH 18 K / SC 1.5 K)',
    scenario: 'Technical panel gives you R404A rack readings: Suction Superheat SH = 18 K (normal 5–8 K), Liquid Subcooling SC = 1.5 K (normal 4–7 K). Call it.',
    clues: ['18 K SH pushes discharge temp to 108 °C with only half the coil frosted', 'Sight glass boils with vapour bubbles; liquid temp nearly equals SCT', 'Liquid-line filter drier shows zero ΔT'],
    steps: ['Map immediately on the SH/SC matrix: very high SH + collapsed SC = undercharge (starved coil + empty condenser seal)', 'Contrast against restriction/TXV pinch: high SH with normal or elevated SC', 'Leak-search flares, valve stems, and brazes, repair, evacuate, and weigh in—never gas-and-go'],
  },
  'coldchain-05': {
    title: 'NZ Transcritical CO₂ Booster: Gas cooler, HPV & flash tank',
    scenario: 'Auckland summer afternoon (28 °C ambient): supermarket CO₂ rack enters transcritical mode, flash tank pressure climbs, and HPV alarms.',
    clues: ['CO₂ critical point is 31.1 °C / 73.8 bar; gas cooler outlet Tgc hits 34 °C', 'Flash tank climbs from 38 bar design up to 48 bar', 'FGPV bypass sits >95% open while gas cooler fins are packed with dust'],
    steps: ['Respect CO₂ pressure limits (90–110 bar)—use CO₂-rated gauges only, never R410A gear', 'Lower Tgc first: clean gas cooler fins and verify fan VSD speed to slash flash gas mass', 'Check HPV optimization pressure curve vs Tgc and FGPV backpressure response'],
  },
  'coldchain-06': {
    title: '2 AM Coldroom Emergency: Save $300k stock first',
    scenario: 'At 2:00 AM, a −20 °C seafood coldstore climbs to −8 °C with high-value stock inside. What is your 30-minute game plan?',
    clues: ['Box temperature climbing steadily; primary rack stopped or fans iced', 'Client cares first whether stock survives, not deep thermodynamics', 'Site may have standby room capacity or a quick electrical/defrost fix'],
    steps: ['Minute 1: tell site staff to keep doors shut and assess backup rooms/dry ice if needed', 'Minute 5: fast plant-room triage—grab fault codes, pressures, amps to split a 20-min electrical/defrost fix from a seized compressor', 'If main plant is down >1 hr, call stock transfer immediately rather than risking spoiled cargo'],
  },
  'craft-01': {
    title: 'OFN Purge Brazing: Why skipping nitrogen kills EEVs',
    scenario: 'While brazing in a replacement EEV or compressor, an apprentice wants to skip the nitrogen bottle because "the vacuum pump will suck it out later."',
    clues: ['Copper heated >700 °C in air grows brittle black cupric oxide (CuO) scale inside', 'Flakes break loose into POE oil and plug EEV micro-orifices and oil strainers', 'Valve bodies and thermistors melt without wet-rag heat sinks'],
    steps: ['Zero system pressure, hook up a regulated OFN purge at gentle 20–50 kPa flow (barely felt at exit)', 'Remove solenoid coils, wrap EEV/4-way bodies in wet rags, braze quickly with silver rods', 'Maintain OFN purge until copper cools below oxidation temp'],
  },
  'craft-02': {
    title: 'Deep Vacuum & Decay Test: Why −0.1 MPa on a manifold gauge lies',
    scenario: 'After fixing a leak, a mate pulls vacuum for 20 minutes, points at a mechanical gauge pinned at −0.1 MPa, and reaches for the gas bottle.',
    clues: ['Mechanical dials cannot distinguish 7,500 microns from 350 microns', 'POE oil sucks up moisture fast, forming acid that destroys motor enamel', 'Gauge placement right at the pump reads artificially low while the coil stays wet'],
    steps: ['Pull valve cores, use short wide vacuum hoses, place micron gauge on the far system port, pull <500 microns', 'Isolate pump with blank-off valve and run a 15-minute standing decay check (target <650–800 µm)', 'Read the curve: plateau rise = moisture outgassing (keep pumping); straight linear climb = true leak'],
  },
  'craft-03': {
    title: 'Liquid Charging Zeotropic Blends & 80% Cylinder Fill',
    scenario: 'An apprentice hooks an R410A bottle upright to suction gas-charge a repaired unit, while someone else prepares to vent old R404A outside.',
    clues: ['R410A/R404A/R448A are blends—vapour charging fractionates the blend composition', 'Liquid slugging straight into running suction cracks compressor valves', 'Overfilling a recovery bottle past 80% leaves zero headspace for thermal expansion'],
    steps: ['Recover old refrigerant into an inspected bottle (strictly ≤80% max fill by weight)', 'Weigh virgin blend in LIQUID phase (invert cylinder or liquid valve) into the high side under deep vacuum', 'Finish trimming into suction only through a throttling charger on a digital scale'],
  },
  'craft-04': {
    title: 'Spotting Non-Condensables (Air): Standstill P-T Equilibrium Test',
    scenario: 'A unit recently topped up by a "mate with gauges" trips on 26 bar head pressure with fluttering gauge needles and strange 12 K subcooling.',
    clues: ['High-side needle jitters wildly while discharge temp fluctuates', 'Subcooling reads high yet evaporator acts starved', 'After sitting OFF for 2 hours at 22 °C room temp, gauge saturation reads 27 °C'],
    steps: ['Gold-standard proof: let unit equalize completely to ambient off-cycle; sat temp >2 K above ambient proves non-condensables', 'NEVER bleed air off the top of a blended refrigerant condenser—it ruins blend ratio', 'Recover all contaminated charge, fit a fresh drier, pull <500 µm vacuum, and recharge virgin refrigerant'],
  },
  'craft-05': {
    title: 'Compressor Burnout Clean-up: Acid Test & Dual Driers',
    scenario: 'A semi-hermetic compressor burned out to earth. The customer wants a bare swap tonight so the plant runs tomorrow morning.',
    clues: ['Old POE oil smells sharp/acrid and pours pitch black with carbon sludge', 'Swapping only the compressor without flushing cooks the new motor windings inside weeks', 'Single standard liquid drier cannot catch wax and acid returning down the suction line'],
    steps: ['Acid-test old oil; if acidic, flush lines cleanly with approved flush + OFN purge', 'Install a burnout-rated liquid drier PLUS a temporary suction-line burnout drier with Schrader taps', 'Monitor suction drier ΔP and re-test oil acidity after 48–72 h before swapping back to final driers'],
  },
  'craft-06': {
    title: 'OFN Pressure Testing: Low-Side PS Limits & Temp Compensation',
    scenario: 'After changing a plate heat exchanger, an apprentice wheels up a 150-bar nitrogen bottle with no regulator ready to blast 40 bar into the chiller.',
    clues: ['Direct unregulated 150 bar cylinder can explode vessels and hoses instantly', 'High-side nameplate PS = 42 bar, yet evaporator low-side PS is only 28 bar', 'Pressurized to 28 bar at noon, gauge reads 26.8 bar at midnight after a 12 K drop'],
    steps: ['Always fit a calibrated OFN regulator + safety relief; test below low-side PS or isolate sides', 'Step pressure up gradually (3–5 bar soap test first) before standing test', 'Apply ideal-gas temperature compensation (~0.35% abs pressure per 1 °C) before calling a micro-leak'],
  },
  'electrical-01': {
    title: 'Trips MCB/RCD on Power-Up: Safe Megger Isolation',
    scenario: 'A coolroom breaker or 30 mA RCD trips instantly on switch-on. Someone grabs a standard multimeter on Ohms to "check if it’s shorted" before resetting.',
    clues: ['A 3–9 V multimeter reads OL on a winding that flashes straight to earth at 400 V AC', 'Moisture in motor windings, cracked defrost elements, or flooded junction boxes cause earth leakage', 'Blasting 500–1000 V Megger across connected VSDs or controller boards destroys semiconductors'],
    steps: ['LOTO & Prove-Test-Prove; disconnect compressor leads, VSD outputs, and delicate electronics completely', 'Test cables and motor windings separately at approved 500 V DC IR limits (≥1.0 MΩ NZ floor)', 'Discharge windings to earth after Meggering; isolate exact failed branch instead of upsizing breakers'],
  },
  'electrical-02': {
    title: 'Humming Single-Phase Compressor: CSR Windings & Capacitors',
    scenario: 'A cabinet compressor hums loudly for 4 seconds, clicks off on Klixon overload, and repeats every two minutes.',
    clues: ['Clamp meter reads 4–5× RLA (locked rotor LRA) during the hum', 'Motor dome feels boiling hot and C-to-R/S reads open while R–S stays intact', 'Run/start capacitor bulged or reads 35% of rated µF'],
    steps: ['LOTO and safely discharge caps through a resistor; let dome cool if internal overload is open', 'Measure pulled terminals: verify R(S–R) = R(C–S) + R(C–R) with C–R < C–S', 'Test run/start cap µF on meter and check potential relay contact condition'],
  },
  'electrical-03': {
    title: 'Contactor Chatter: Under-Load Sag & Interlock Hunting',
    scenario: 'Compressor contactor chatters rapidly every half-second inside the panel while cabinet lights flicker.',
    clues: ['Control transformer reads 24.5 V AC open-circuit, dropping to 15 V AC when coil pulls in', 'Borderline LP/HP or flow switch bouncing around deadband', 'Rust on core pole faces, broken shading ring, or burnt holding NO contact'],
    steps: ['Kill power before main contacts weld shut and single-phase the compressor', 'Probe A1–A2 under coil pull-in to spot transformer overload or loose terminal drop', 'Check upstream safety contacts for hunting, then inspect shading ring and 13–14 latch contact'],
  },
  'electrical-04': {
    title: 'VSD IPM Overcurrent / DC Bus Fault: Don’t Blow a New Board',
    scenario: 'An inverter unit trips on L5 / IPM overcurrent on ramp-up. Parts courier delivers a brand-new inverter PCB to swap right in.',
    clues: ['Old IPM module is visibly cracked, yet compressor hasn’t been tested', 'DC bus P(+)–N(−) caps stay lethal at 325–565 V DC long after isolating power', 'Compressor U/V/W resistance looks balanced on Ohms while one phase leaks 0.2 MΩ to earth'],
    steps: ['Isolate mains and WAIT—prove DC bus P–N below safe voltage (<20 V DC) before touching wires', 'Unplug compressor U/V/W and diode-check all 6 IPM bridge legs on the old board', 'Megger compressor windings to earth + check phase balance, fan motor, and rectifier before fitting the new PCB'],
  },
  'electrical-05': {
    title: 'NZ MEN Earthing: Instant RCD Trip vs Running Trip',
    scenario: 'Plug in a brand-new commercial chiller cabinet in a Wellington kitchen and the 30 mA RCBO trips immediately—even with cabinet switch OFF.',
    clues: ['Under NZ MEN, Neutral bonds to Earth ONLY at the main switchboard MEN link', 'Any downstream N-to-E touch splits return current away from the RCD toroid', 'Unit stays on an unprotected extension lead yet trips every RCD outlet'],
    steps: ['Split timing: immediate trip on plug-in = downstream N–E fault; trip mid-run = damp heater/motor earth leakage', 'Unplug/LOTO, measure N–E continuity on the plug (must be OL), then 500 V IR L+N to E', 'Never pull an earth wire or remove an RCD—find and clear the N–E fault or failed element'],
  },
  'electrical-06': {
    title: 'Reading Control Diagrams: Latch, Interlock & Jumper Bans',
    scenario: 'An interviewer hands you a lead-lag pump star–delta schematic and asks you to point out latching, interlocking, and whether bridging an overload for testing is allowed.',
    clues: ['SB2 NO sits in parallel with KM1 (13–14); SB1 and FR (95–96) sit in series upstream', 'Pump 1 and Pump 2 carry each other’s NC contacts; Star and Delta have electrical + mechanical interlocks', 'Series safety chain holds FR, flow, and HP/LP cutouts'],
    steps: ['Read in 3 layers: series NC safety chain on top, parallel NO latch across start, cross-wired NC interlocks', 'Explain why Star (KM3) and Delta (KM2) require dual interlocks to stop dead 400 V phase-to-phase shorts', 'Never leave jumpers across thermal overloads or safeties—proven fault rectification only'],
  },
  'nz-english-01': {
    title: 'NZ EST Isolation Script: LOTO & Prove-Test-Prove',
    scenario: 'Service manager asks in your EST interview: "Walk me through your exact isolation and LOTO steps before opening a 400 V chiller panel."',
    clues: ['AS/NZS 4836 requires strict Prove-Test-Prove with a compliant two-pole tester', 'Personal padlock + Danger Tag required—never share keys or rely on tape/tags alone', 'Test L–L, L–N, L–E, N–E, plus separate 230 V control feeds and stored DC bus'],
    steps: ['1. Switch off main isolator, fit personal padlock and Danger Tag', '2. Prove tester on live source/proving unit → Test all phases, neutral, and earth for 0 V → Re-prove tester', '3. Verify separate BMS/control feeds and DC bus discharge before touching bare copper'],
  },
  'nz-english-02': {
    title: 'Supermarket Breakdown Update: Talking to the Store Manager',
    scenario: 'At a Countdown/Woolworths meat display case alarm, the anxious Store Manager asks: "Do we need to pull the stock? When will it be fixed?"',
    clues: ['You proved a passing LLSV is causing pump-down short-cycling', 'Manager needs stock safety status, plain-English fault summary, and realistic ETA', 'Avoid confusing acronyms—speak calmly and clearly'],
    steps: ['Give stock safety first: confirm core temp and whether night blinds or stock pull is needed', 'Explain root cause in one plain line: passing liquid solenoid valve, not a dead compressor', 'Give clear recovery timeline: isolate circuit, rebuild valve, evacuate, and restore pull-down'],
  },
  'nz-english-03': {
    title: 'Commercial Interview Classic: SH, SC & Approach Together',
    scenario: 'Senior HVAC supervisor asks: "How do you read superheat, subcooling, and condenser/evaporator approach together on a chiller call-out?"',
    clues: ['Panel tests whether you connect evaporator starvation, liquid seal, and waterside fouling', 'Use exact NZ terminology cleanly: saturation, SH, SC, and approach ΔT', 'Typical water-cooled targets: SH 5–8 K, SC 4–7 K, approach 1–3 K'],
    steps: ['Superheat = suction gas temp − SST (proves coil feed & floodback protection)', 'Subcooling = SCT − liquid temp (proves condenser liquid seal & charge)', 'Approach = water leaving − saturation (isolates heat-exchanger fouling, flow loss, or oil logging)'],
  },
  'nz-english-04': {
    title: 'NZ Brazing & Vacuum QA: OFN Purge, Microns & Decay Test',
    scenario: 'Auckland service company tests your QA standards for compressor replacement in crisp trade English.',
    clues: ['NZ F-Gas / synthetic greenhouse gas rules demand zero leaks and zero callbacks', 'Keywords: OFN purge, standing pressure test, micron gauge, 15-min isolation decay', 'Drop Chinglish phrases like "blow nitrogen" or "negative 0.1 pressure"'],
    steps: ['Braze under continuous regulated OFN purge to stop cupric oxide scale', 'Run a temperature-compensated OFN standing pressure test before vacuum', 'Pull below 500 microns on a far-port gauge and pass a 15-minute decay check before weighing in gas'],
  },
  'nz-english-05': {
    title: 'NZ CO₂ Call-Out Briefing: Updating Senior Tech on Flash Tank & HPV',
    scenario: 'Night shift at a Wellington supermarket: you’re on the phone updating a senior fridgey on a transcritical R744 booster alarm.',
    clues: ['System is transcritical: Tgc 33 °C, gas cooler 85 bar, flash tank creeping to 42 bar', 'Clear split between MT/LT suction and FGPV opening', 'Senior tech wants exact numbers fast so you can act'],
    steps: ['Give ambient & high-side first: "26 °C ambient, Tgc 33 °C, high-side 85 bar"', 'Give flash tank & valve state: "Flash tank 42 bar, FGPV at 95% open"', 'Give cleared checks & next test: "MT/LT suction holding, fans 100%, checking gas cooler dirt & HPV step next"'],
  },
  'nz-english-06': {
    title: 'NZ Electrical Compliance Handover: MEN, RCD & 500 V Megger',
    scenario: 'You fixed an earth-faulted cabinet heater that tripped a 30 mA RCD. Deliver a compliant Simpro write-up and verbal update.',
    clues: ['500 V DC IR tested 0.08 MΩ before swap (NZ minimum ≥ 1.0 MΩ)', 'Post-repair IR > 200 MΩ with N–E isolation and RCD trip verified', 'Log full test evidence for Return to Service'],
    steps: ['State isolation & failed reading: "LOTO proved dead; 500 V IR read 0.08 MΩ to earth on defrost element"', 'State repair & passing retest: "Replaced heater; retested >200 MΩ IR, N–E OL, earth continuity OK"', 'State live operational verification: "Verified balanced element amps and RCD trip test before return to service"'],
  },
  'electrical-07': {
    title: '4-Pump ABB VSD Panel: 1-Pump 4-Relay (KA1/13/2/3) 3-Second Split',
    scenario: 'In a 16-relay VSD chiller pump bay, Pump #1 runs in Auto yet stays locked at 50 Hz ignoring WebCTRL speed control. Explain your sequence without schematics.',
    clues: ['Every pump clones 4 relays: KA1 (Run→DI1), KA13 (Auto speed→DI4), KA2 (Run FB←R2), KA3 (Fault←R3)', 'Pump runs normally—so KA1→DI1 is healthy and KA3 isn’t tripped', 'Ignoring speed ref locks onto either DI4 speed-select or AI1 0–10 V analog signal'],
    steps: ['First check KA13 coil/LED in AUTO to confirm 24 V reaches ABB DI4 (external speed select)', 'Measure 0–10 V DC across ABB terminals 2 (AI1) and 3 (AGND) as BMS changes demand', 'If DI4 + 0–10 V are present, check ABB parameter Group 11; if 0–10 V is dead, trace DDC AO or open shielded cable'],
  },
  'electrical-08': {
    title: 'External-Bypass Soft Starter: Why LCD reads "Bypass 0 A" while Door Reads 95 A',
    scenario: 'On a cooling-water pump panel, Pump #1 green lamp is ON and door ammeter reads 95 A, yet NOKE LCD shows "BYPASS 403 V | IA:0A IB:0A IC:0A" (Pump #2 nameplate Ie = 90 A). Client asks if the soft starter is broken.',
    clues: ['Large external contactor KM1 + thermal overload FR sit right underneath the soft starter', 'Once ramp-up finishes, KM1 closes and shunts full load around the SCRs and internal CTs', 'Door reads 95 A (> 90 A nameplate) and HOA selector sits in HAND'],
    steps: ['Reassure client: "Bypass 0 A" on an external-bypass soft starter is 100% normal once KM1 pulls in', 'Explain protection handoff: in bypass, downstream thermal overload FR1—not the starter—protects the motor', 'Flag both site findings: clamp all 3 phases for the 95 A > 90 A draw (check valve/FR1 setting) and return HOA from HAND to AUTO'],
  },
  'chiller-07': {
    title: 'Chiller Plant Selection: Why VFDs on CHW Pumps vs Soft Starters on CW Pumps?',
    scenario: 'Engineering manager points at the panels: "Why spend big on ABB VSDs with 4 relays for CHW/HW pumps, yet fit soft starters with 2 relays on CW pumps?"',
    clues: ['Centrifugal pump cube law: shaft power scales as speed cubed (P ∝ n³)', 'CHW two-port valves throttle down constantly—40 Hz cuts power to ~51.2%', 'Constant-flow CW pumps hold minimum condenser tube velocity to prevent fouling; soft starters tame 6× LRA start surge and soft-stop water hammer'],
    steps: ['Quote the affinity cube law: variable CHW flow pays back VSD cost rapidly at 35–45 Hz', 'Explain CW pump duty: fixed-flow condenser pumps stay near 50 Hz anyway, so an external-bypass soft starter cuts 6× inrush & water hammer at a third the cost', 'Connect the control panel layout: no 0–10 V BMS speed loop eliminates KA13, halving relay count'],
  },
  'chiller-08': {
    title: 'WebCTRL Staging & Timers: 300s Pump / 360s Valve + "100% Cmd / 0% FB"',
    scenario: 'On Carrier WebCTRL (3×19XR + 1×30XW), shutdown timers show Pump 300 s and Valve 360 s, while CHW Valve #1 shows 100% command / 0% Open feedback blocking chiller start. Explain both.',
    clues: ['300 s pump overrun pulls residual cold out of the evaporator barrel so tubes don’t freeze', '360 s valve delay waits 60 s after pump stop so the butterfly valve never slams shut against pump flow', '100% command / 0% feedback breaks the chiller start interlock'],
    steps: ['Explain 300 s/360 s logic: 5-min pump overrun stops freeze-ups; extra 60 s valve delay prevents water hammer', 'Note 19XR + 30XW split: 55%/10 min stage-down hands light night load to the screw chiller to prevent centrifugal surge', 'Split 100%/0% at the pipe in 10 seconds: pointer physically open = end-switch/wiring fault; pointer shut = 24 V actuator power, declutch lever, or seized shaft'],
  },
};

export const SPOKEN_DRILLS: SpokenDrill[] = RAW_SPOKEN_DRILLS.map((d) => {
  const e = DRILL_EN[d.id];
  return e
    ? { ...d, enTitle: e.title, enScenario: e.scenario, enClues: e.clues, enMasterSteps: e.steps }
    : d;
});
