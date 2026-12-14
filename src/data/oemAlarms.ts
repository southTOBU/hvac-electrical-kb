export interface OemAlarmSpec {
  code: string;
  brand: 'Carrier TouchPilot (30XA/XW)' | 'Daikin VRV' | 'McQuay / Chiller' | 'Coldroom Controller';
  nameEn: string;
  nameZh: string;
  severity: 'critical' | 'major' | 'alert';
  resetPolicy: 'manual' | 'auto' | 'first-auto' | '3x-24h';
  firstCheck30s: string;
  trapWarning: string;
  enFirstCheck30s?: string;
  enTrapWarning?: string;
  linkedKp: string;
}

const RAW_OEM_ALARMS: OemAlarmSpec[] = [
  // =========================================================================
  // 1. Carrier TouchPilot (30XA / 30XW) — Verified from touchPilotController.ts
  // =========================================================================
  {
    code: '15001',
    brand: 'Carrier TouchPilot (30XA/XW)',
    nameEn: 'Evaporator entering water thermistor fault',
    nameZh: '蒸发器进水温度传感器故障（整机停机）',
    severity: 'major',
    resetPolicy: 'auto',
    firstCheck30s:
      '在控制器菜单读取进水温度原始显示值（看是否跳到 -40 °C 开路或 +150 °C 短路），对比进出水机械温度计并检查 SIOB 板对应探头插接端子是否受潮氧化。',
    trapWarning:
      '别不测阻值就剪线乱接普通 10k NTC 顶替——不同系列热敏电阻 B 值曲线不同，曲线错配会导致负荷加载算错、甚至诱发假防冻或过载。',
    linkedKp: 'mind.cross-verify',
  },
  {
    code: '15002',
    brand: 'Carrier TouchPilot (30XA/XW)',
    nameEn: 'Evaporator leaving water thermistor fault',
    nameZh: '蒸发器出水温度传感器故障（整机停机）',
    severity: 'major',
    resetPolicy: 'auto',
    firstCheck30s:
      '对比出水温度显示与盲管实测水温；断电拔下传感器插头测电阻查 PT/NTC 阻值表，同时检查套管内是否缺失导热硅脂或进冷凝水。',
    trapWarning:
      '出水探头是冷机加减载和防冻保护的生命线，千万不要把进出水探头对调凑合或把探头悬空在保温层外，否则蒸发器分分钟冻裂。',
    linkedKp: 'chiller.oem-alarms',
  },
  {
    code: '12001',
    brand: 'Carrier TouchPilot (30XA/XW)',
    nameEn: 'Discharge transducer fault, circuit A',
    nameZh: 'A 回路排气压力传感器故障（A 回路停机）',
    severity: 'alert',
    resetPolicy: 'auto',
    firstCheck30s:
      '直接看屏显 A 回路排气压力值并与机械表对比，查 5V 传感器供电线及信号回传电压（通常 0.5–4.5V），重点排查传感器插头是否进油或线皮磨破搭铁。',
    trapWarning:
      '带压拧下高压传感器前先看底座有没有内置顶针阀（Schrader core）！若没有单向顶针或顶针卡死，直接拧下会喷出 15+ bar 高压高温冷媒油柱伤人。',
    linkedKp: 'mind.cross-verify',
  },
  {
    code: '12004',
    brand: 'Carrier TouchPilot (30XA/XW)',
    nameEn: 'Suction transducer fault, circuit A',
    nameZh: 'A 回路吸气压力传感器故障（A 回路停机）',
    severity: 'alert',
    resetPolicy: 'auto',
    firstCheck30s:
      '查看 A 回路吸气压力与 B 回路在停机平衡态下的差值，检查吸气传感器防水插头内部是否因结露水倒灌引起 5V 短路（5V 拉低会连带拖死其它传感器）。',
    trapWarning:
      '吸气传感器常裹在保温棉里结露泡水，只换新传感器不重新做防水密封与向上走线滴水弯，过两周还会再次腐蚀报 12004。',
    linkedKp: 'chiller.oem-alarms',
  },
  {
    code: '12010',
    brand: 'Carrier TouchPilot (30XA/XW)',
    nameEn: 'Oil pressure transducer fault, circuit A',
    nameZh: 'A 回路油压传感器故障（A 回路停机）',
    severity: 'alert',
    resetPolicy: 'auto',
    firstCheck30s:
      '在停机未启动状态下比对 A 回路吸气压力、排气压力与油压读数——三者静置时应几乎相等；若油压单独飘高或归零，核查传感器插头与 5V 供电。',
    trapWarning:
      '绝不能误以为“只是传感器坏了”而去屏蔽油压报警强行开机，真缺油时失去这颗传感器保护，螺杆转子会在几十秒内抱死。',
    linkedKp: 'chiller.screw-capacity-oil',
  },
  {
    code: '4101',
    brand: 'Carrier TouchPilot (30XA/XW)',
    nameEn: 'Communication loss with Compressor Board A',
    nameZh: '与 A 压缩机驱动/保护板通讯丢失（整机停机）',
    severity: 'major',
    resetPolicy: 'auto',
    firstCheck30s:
      '打开电控箱看 Compressor Board A（TCPM）板上电源灯与通讯闪烁灯（RX/TX）亮不亮，先量该板 24VAC 供电保险丝，再查 LEN/CCN 总线插头松动与终端电阻。',
    trapWarning:
      '通讯丢失往往是 24V 控制保险丝烧了或总线插头松脱，盲目下单买昂贵的 TCPM 主板往往白等几天还修不好。',
    linkedKp: 'chiller.oem-alarms',
  },
  {
    code: '10001',
    brand: 'Carrier TouchPilot (30XA/XW)',
    nameEn: 'Evaporator frost protection',
    nameZh: '蒸发器防冻保护（手动复位 / 整机停机）',
    severity: 'critical',
    resetPolicy: 'manual',
    firstCheck30s:
      '严禁点复位！先确认冷冻水泵真在转、进出口水压差正常、实测出水温度高于 3 °C；再调出故障历史看跳机瞬间的吸气饱和温度与出水温度曲线。',
    trapWarning:
      '这是冷机最致命的保命报警！连续盲目手动复位强启，水流量不足或少氟冰点下移会直接冻裂蒸发器铜管，导致水冷媒互串整机报废。',
    linkedKp: 'mind.cost-irreversible-gate',
  },
  {
    code: '10005',
    brand: 'Carrier TouchPilot (30XA/XW)',
    nameEn: 'Low suction temperature, circuit A',
    nameZh: 'A 回路低吸气温度保护（首次自动复位）',
    severity: 'major',
    resetPolicy: 'first-auto',
    firstCheck30s:
      '查 A 回路吸气过热度与 EEV/EXV 开度：看是水流偏低/水温设定太低引起整体蒸发温度下掉，还是供液严重不足/膨胀阀堵死。',
    trapWarning:
      '看到首次自动复位恢复运行就以为没事了——如果冷量负荷低或滤网半堵，第二次再报就会锁机或直接跌破防冻线触发 10001。',
    linkedKp: 'ref.sh-sc-matrix',
  },
  {
    code: '10008',
    brand: 'Carrier TouchPilot (30XA/XW)',
    nameEn: 'High superheat, circuit A',
    nameZh: 'A 回路高过热度保护（手动复位）',
    severity: 'major',
    resetPolicy: 'manual',
    firstCheck30s:
      '核对吸气温度传感器（15012）与吸气压力传感器（12004）读数是否真实，用探头核对干燥过滤器温差与压差，检查 EEV 步进电机插头及液管视镜是否满气泡。',
    trapWarning:
      '高过热度说明压机回气冷却不足，切勿只把过热度报警阈值改大或跳过 EEV 驱动自检，缺氟干磨会导致排气温度飙升、线圈绝缘烤焦。',
    linkedKp: 'ref.txv-eev',
  },
  {
    code: '10011',
    brand: 'Carrier TouchPilot (30XA/XW)',
    nameEn: 'Low superheat, circuit A',
    nameZh: 'A 回路低过热度保护（手动复位 / 防液击）',
    severity: 'critical',
    resetPolicy: 'manual',
    firstCheck30s:
      '从安全区观察结霜位置，并核对吸气和油温记录；核查 EEV 电子膨胀阀步数是否卡在全开回不去、吸气探头是否脱离管壁（读出假高过热度误导阀开大）。',
    trapWarning:
      '低过热度等于冷媒液体正在灌进螺杆压缩机！盲目复位硬跑会把油池稀释起泡，瞬间引发拉缸或阀片/转子液击碎裂。',
    linkedKp: 'ref.txv-eev',
  },
  {
    code: '10014',
    brand: 'Carrier TouchPilot (30XA/XW)',
    nameEn: 'Customer safety loop failure',
    nameZh: '用户侧安全联锁回路断开（首次自动复位）',
    severity: 'major',
    resetPolicy: 'first-auto',
    firstCheck30s:
      '翻开冷机图纸找到用户联锁端子（Interlock / Customer Safety Loop），用万用表顺着冷却水泵反馈、冷却塔风机或消防联动继电器二分法查哪个外接干接点断开了。',
    trapWarning:
      '绝对不能在电柜端子上拿一根铜线把用户安全联锁直接短接交差——那端往往连着水泵故障跳闸或消防强切，短接等于拿设备裸奔。',
    linkedKp: 'mind.half-split-search',
  },
  {
    code: '10037',
    brand: 'Carrier TouchPilot (30XA/XW)',
    nameEn: 'High condensing temperature, circuit A',
    nameZh: 'A 回路冷凝温度过高保护（自动复位）',
    severity: 'major',
    resetPolicy: 'auto',
    firstCheck30s:
      '先分风冷还是水冷：风冷（30XA）看 A 回路 3 组风机是否按压力阶梯（1100/1365 kPa）全部正常起转、翅片是否柳絮堵死；水冷（30XW）看冷却水进出水温差与塔风机。',
    trapWarning:
      '高温天跳 10037 最忌讳直接拿表接高压口“放氟降压”，不洗翅片/不查风机或冷却塔而乱放氟，只会让冷机晚上变成低压缺氟报警。',
    linkedKp: 'mind.three-realms-cut',
  },
  {
    code: '10067',
    brand: 'Carrier TouchPilot (30XA/XW)',
    nameEn: 'Low oil pressure, circuit A',
    nameZh: 'A 回路低油压差保护（手动复位）',
    severity: 'critical',
    resetPolicy: 'manual',
    firstCheck30s:
      '先看油位视镜（还有没有油、是不是起满白泡沫），查油滤前后端压差和油路手动截止阀是否被误关，核对停机油加热器是否通电发热。',
    trapWarning:
      '油压差是螺杆机生死线，触发 10067 后绝不允许连续尝试复位启动，缺油干转 10 秒就足以报废一对价值数万元的螺杆转子。',
    linkedKp: 'chiller.screw-capacity-oil',
  },
  {
    code: '10070',
    brand: 'Carrier TouchPilot (30XA/XW)',
    nameEn: 'Maximum oil filter differential pressure, circuit A',
    nameZh: 'A 回路油过滤器压差超限（手动复位）',
    severity: 'major',
    resetPolicy: 'manual',
    firstCheck30s:
      '对比历史记录中的 10084 预警（高油滤压降），读取停机前油压与排气压力差值，检查油滤堵死程度，同时排查是不是系统内部酸化或有杂质剥落。',
    trapWarning:
      '油滤已经彻底堵死跳了 10070 停机保护，千万别试图旁通油路或强复位顶运行——下一秒就是供油断流触发 10067 抱轴。',
    linkedKp: 'chiller.screw-capacity-oil',
  },
  {
    code: '10075',
    brand: 'Carrier TouchPilot (30XA/XW)',
    nameEn: 'Low oil level, circuit A',
    nameZh: 'A 回路低油位保护（24小时内前3次可自复，第4次锁定）',
    severity: 'major',
    resetPolicy: '3x-24h',
    firstCheck30s:
      '观察 A 回路油分离器油位开关浮球状态及视镜真实油面，查近期冷机是否长期低负荷运行（气速低导致油留在蒸发器回不来）或油分回油电磁阀未打开。',
    trapWarning:
      '不要看到低油位就盲目往里狂加油！很多时候油只是憋在蒸发器里没回来，盲目补油会导致回油后油位爆满、大量奔油烧排气。',
    linkedKp: 'chiller.screw-capacity-oil',
  },
  {
    code: '10078',
    brand: 'Carrier TouchPilot (30XA/XW)',
    nameEn: 'High discharge gas temperature, circuit A',
    nameZh: 'A 回路排气温度过高保护（手动复位）',
    severity: 'critical',
    resetPolicy: 'manual',
    firstCheck30s:
      '查排气热敏电阻读数真实性，对比吸气过热度与冷凝压力——判断是缺氟高压缩比、冷媒液喷冷却阀未开，还是水/风冷凝散热严重恶化。',
    trapWarning:
      '排气温度超 110–120 °C 会使冷冻油直接碳化结焦、电机绕组漆包线脆化，绝对禁止跳过温保或短接排气探头。',
    linkedKp: 'ref.sh-sc-matrix',
  },
  {
    code: '10091',
    brand: 'Carrier TouchPilot (30XA/XW)',
    nameEn: 'Flow controller fault – evaporator flow switch failure',
    nameZh: '蒸发器水流控制器/水流开关故障（首次自动复位）',
    severity: 'major',
    resetPolicy: 'first-auto',
    firstCheck30s:
      '检查冷冻水泵运行电流与压差，确认管道未气塞且 Y 型过滤器未堵死；若水力循环确认正常，再查靶流开关微动开关是否粘连或热导开关脏污。',
    trapWarning:
      '水流开关故障时用导线短接端子强行试机是行业第一大忌，一旦水泵跳闸或阀门误关，30 秒内板换/壳管就能冻穿。',
    linkedKp: 'chiller.hydronics-flow',
  },
  {
    code: '1110',
    brand: 'Carrier TouchPilot (30XA/XW)',
    nameEn: 'Current increase fault during the star-delta passage',
    nameZh: '压缩机 A 星三角切换过程电流异常（手动复位）',
    severity: 'critical',
    resetPolicy: 'manual',
    firstCheck30s:
      'LOTO 断电开电柜检查三角形接触器（KM-X2）与星形接触器（KM-X3）触点有无烧黑拉弧、机械互锁是否卡滞，核对 CT 互感器接线及星切角延时。',
    trapWarning:
      '星切角切换瞬间的电流异常往往预示主接触器触点已经严重烧蚀或发生过瞬间相间拉弧，盲目复位再启极易炸毁接触器或烧电机。',
    linkedKp: 'ctrl.contactor',
  },

  // =========================================================================
  // 2. Daikin VRV (6 entries) — U0 / U4 / E3 / E4 / L5 / F3
  // =========================================================================
  {
    code: 'U0',
    brand: 'Daikin VRV',
    nameEn: 'Refrigerant shortage / Low-pressure abnormal',
    nameZh: '冷媒不足或低压管路受阻',
    severity: 'major',
    resetPolicy: 'auto',
    firstCheck30s:
      '接表读系统静置平衡压力与运行低压，检查高/低压截止阀是否处于全开位，排查内机分歧管焊口及外机喇叭口油渍，观察内机 EEV 动作脉冲声。',
    trapWarning:
      '报 U0 不代表 100% 缺氟！若截止阀未全开、干燥过滤器堵死或内机 EEV 卡死在关闭位，同样会低压抽空报 U0，盲目加氟只会变成 E3 高压爆表。',
    linkedKp: 'chiller.vrf-diagnostics',
  },
  {
    code: 'U4',
    brand: 'Daikin VRV',
    nameEn: 'Transmission error between indoor and outdoor units',
    nameZh: '室内机与室外机通讯传输故障',
    severity: 'major',
    resetPolicy: 'auto',
    firstCheck30s:
      '在外机板断开 F1/F2 通讯线测量线路对地绝缘与阻值，查看 F1/F2 端子脉动直流电压是否正常（正常约 16 VDC 摆动），并排查是否有内机被业主单独拉闸断电。',
    trapWarning:
      'F1/F2 是带通讯供电的弱电总线，千万不要带电用 220V 试灯或把强电误接入 F1/F2，瞬间会烧毁整层所有室内机通讯芯片。',
    linkedKp: 'chiller.vrf-diagnostics',
  },
  {
    code: 'E3',
    brand: 'Daikin VRV',
    nameEn: 'High-pressure switch (HPS) actuated',
    nameZh: '高压开关动作保护（冷凝压力超限）',
    severity: 'critical',
    resetPolicy: 'manual',
    firstCheck30s:
      '先看外机百叶风道有无热风短路回流、换热器翅片是否被柳絮油垢堵死、直流外风机是否正常高速运转，再核对高压开关本身通断与冷媒是否过量。',
    trapWarning:
      '外机散热被堵或风机坏了导致 E3 时，严禁图省事用“短接高压开关”或“放冷媒”来消警，高压开关是防止压缩机壳体爆裂的最后防线。',
    linkedKp: 'chiller.vrf-diagnostics',
  },
  {
    code: 'E4',
    brand: 'Daikin VRV',
    nameEn: 'Low-pressure sensor / switch abnormal',
    nameZh: '低压保护动作（吸气压力过低）',
    severity: 'major',
    resetPolicy: 'auto',
    firstCheck30s:
      '上机械压力表比对主板低压传感器显示值，制冷模式查内机滤网/风量不足及少氟漏气，制热模式查外机化霜结冰与四通阀串气。',
    trapWarning:
      'E4 往往和 U0、F3 成对出现；如果压机吸气已经抽负压还多次断电重启硬试，空气会从微漏口倒吸进系统彻底污染冷媒与冷冻油。',
    linkedKp: 'ref.sh-sc-matrix',
  },
  {
    code: 'L5',
    brand: 'Daikin VRV',
    nameEn: 'Inverter compressor instantaneous overcurrent (IPM trip)',
    nameZh: '变频压缩机瞬时过流 / IPM 模块保护',
    severity: 'critical',
    resetPolicy: '3x-24h',
    firstCheck30s:
      'LOTO 断电并等直流母线彻底放电至 < 20V 后，拔下压缩机 U/V/W 插头：用二极管档测 IPM 六臂压降，再用 500V 兆欧表摇压缩机三相绕组对地绝缘及相间阻值。',
    trapWarning:
      '报 L5 绝不能不拔压机插头就更换新变频板！80% 的连环炸板都是压缩机绕组对地轻微漏电或卡缸把新模块瞬间拉穿。',
    linkedKp: 'inv.ipm',
  },
  {
    code: 'F3',
    brand: 'Daikin VRV',
    nameEn: 'Discharge pipe temperature abnormally high',
    nameZh: '排气管温度过高保护',
    severity: 'critical',
    resetPolicy: 'manual',
    firstCheck30s:
      '先用适配温度探头核对排气管真实温度（排除热敏电阻漂移），再结合低压/过热度查是不是缺氟干磨、喷液冷却毛细管/电磁阀堵死或四通阀串气。',
    trapWarning:
      '把排气温度探头从套管里拔出来悬空散热是最恶劣的违规操作——失去了高温停机保护，压缩机电机绕组很快就会过热退磁甚至烧毁。',
    linkedKp: 'mind.cost-irreversible-gate',
  },

  // =========================================================================
  // 3. McQuay / Chiller (5 entries) — MicroTech II/III & Commercial Screw
  // =========================================================================
  {
    code: 'AL01',
    brand: 'McQuay / Chiller',
    nameEn: 'MicroTech Severe Unit Shutdown (Safety Chain / Phase Fault)',
    nameZh: '麦克维尔严重故障停机（安全链或三相电源异常）',
    severity: 'critical',
    resetPolicy: 'manual',
    firstCheck30s:
      '第一时间进入 MicroTech Alarm History 读取 Mask 1 与 Mask 2 快照，检查主电源相序/缺相保护器指示灯及控制柜安全联锁串链哪一级失电。',
    trapWarning:
      'AL01 属于硬件级严重连锁停机，若相序错乱或电源不平衡未查清就手动复位硬送，可能导致螺杆压缩机反转抱死或主接触器烧毁。',
    linkedKp: 'draw.control-circuit',
  },
  {
    code: 'AL02',
    brand: 'McQuay / Chiller',
    nameEn: 'MicroTech Evaporator Antifreeze / Low LWT Alarm',
    nameZh: '麦克维尔蒸发器防冻保护停机',
    severity: 'critical',
    resetPolicy: 'manual',
    firstCheck30s:
      '核查冷冻水泵是否真运行及水系统流量开关状态，用精密温度计复核出水盲管真实温度，并检查历史记录里跳机前 EXV 电子膨胀阀步数是否异常暴跌。',
    trapWarning:
      '切忌在不确认水流量与冷冻水冰点的情况下反复复位 AL02，哪怕冻堵一次都会把筒体内部换热管撑裂导致大修。',
    linkedKp: 'chiller.hydronics-flow',
  },
  {
    code: 'MT-HPR',
    brand: 'McQuay / Chiller',
    nameEn: 'MicroTech High Condenser Pressure Shutdown',
    nameZh: '麦克维尔冷凝压力过高停机（传感器/机械高压）',
    severity: 'critical',
    resetPolicy: 'manual',
    firstCheck30s:
      '看机械高压表与 MicroTech 屏显是否一致，算冷凝器逼近度（Condenser Approach = 饱和冷凝温度 - 冷却水出水温度），大于 3–4 K 立即查冷却水流量、塔风机及水垢。',
    trapWarning:
      '老机组切忌只盯着冷媒侧放气！冷凝器铜管水垢和冷却塔布水不均才是 70% 水冷高凝压的真凶，乱放氟会导致低负荷运行异常。',
    linkedKp: 'chiller.approach-temp',
  },
  {
    code: 'MT-OIL',
    brand: 'McQuay / Chiller',
    nameEn: 'MicroTech Oil Delta-Pressure Low Shutdown',
    nameZh: '麦克维尔低油压差保护停机',
    severity: 'critical',
    resetPolicy: 'manual',
    firstCheck30s:
      '读油压与吸气/排气压力的真实压差，核对油箱温度与加热器工作电流记录（排除冷媒稀释油液起泡），查看内置油滤压差报警记录与机械油泵/供油电磁阀动作。',
    trapWarning:
      'MicroTech 禁止通过 BMS 远程清除低油压报警就是为了强制人工到场检查油位与油滤；现场若直接无脑点 Clear 强启，极易拉伤轴承。',
    linkedKp: 'chiller.screw-capacity-oil',
  },
  {
    code: 'MT-FLO',
    brand: 'McQuay / Chiller',
    nameEn: 'MicroTech Evaporator Water Flow Switch Fault',
    nameZh: '麦克维尔蒸发器水流开关断开故障',
    severity: 'major',
    resetPolicy: 'first-auto',
    firstCheck30s:
      '检查水泵电流与蒸发器进出口水压表压差，排净壳管高点空气并清洗除污器滤网；再确认水流靶片没被水垢卡死或微动开关受潮误报。',
    trapWarning:
      '用“加大水流开关延时参数”或短接流开端子来掩盖管路气塞或水泵叶轮气蚀，是埋下整机冻管炸裂的定时炸弹。',
    linkedKp: 'chiller.hydronics-flow',
  },

  // =========================================================================
  // 4. Coldroom Controller (6 entries) — Dixell XR60CX / Danfoss AK-CC55 / Ekingair
  // =========================================================================
  {
    code: 'P1',
    brand: 'Coldroom Controller',
    nameEn: 'Dixell XR60CX Room / Air Probe Failure',
    nameZh: '迪克西尔库温（回风）探头 P1 故障',
    severity: 'major',
    resetPolicy: 'auto',
    firstCheck30s:
      '注意面板可能已自动切入 COn/COF 定时安全循环模式！断电检查控制器背后 P1 端子是否松脱氧化，用贴壁温度计对比库内真实温度并用万用表测 NTC 探头阻值。',
    trapWarning:
      '别以为报 P1 只是显示屏坏了不制冷——Dixell 此时按固定开停时间（COn/COF）盲跑，极易在半夜把鲜肉/果蔬冷库冻坏或让温度一路失控。',
    linkedKp: 'mind.cross-verify',
  },
  {
    code: 'P2',
    brand: 'Coldroom Controller',
    nameEn: 'Dixell XR60CX Evaporator / Defrost Probe Failure',
    nameZh: '迪克西尔蒸发器（化霜）探头 P2 故障',
    severity: 'alert',
    resetPolicy: 'auto',
    firstCheck30s:
      '检查冷风机翅片有没有已经结成厚冰；测 P2 传感器防水接头及进线是否被化霜电热管烤化破皮或进水短路。',
    trapWarning:
      'P2 坏了以后控制器会退化为“按最大时间 MdF 死扛化霜”，若 MdF 设得偏短或偏长，要么冰化不干净越积越厚，要么库温被烤得大幅波动。',
    linkedKp: 'coldchain.defrost-sequence',
  },
  {
    code: 'HA',
    brand: 'Coldroom Controller',
    nameEn: 'Dixell XR60CX High Temperature Alarm',
    nameZh: '迪克西尔高库温报警（超过 ALU 限值）',
    severity: 'major',
    resetPolicy: 'auto',
    firstCheck30s:
      '先别急着拆机组！先问库管刚才是不是刚进了一整车热货、库门是不是没关严，再进库看冷风机结霜与风机转向，最后去外机看冷凝器脏不脏、是不是在 Pumpdown 短停。',
    trapWarning:
      '盲目把高温报警阈值 ALU 调高或拉长报警延时 ALd 来消声，等于把哨兵捂住嘴，等真故障时整库冻品早就化烂了。',
    linkedKp: 'coldchain.field-interview-playbook',
  },
  {
    code: 'A1',
    brand: 'Coldroom Controller',
    nameEn: 'Danfoss AK-CC55 High Cabinet / Room Temperature Alarm',
    nameZh: '丹佛斯 AK-CC55 超温报警（A1）',
    severity: 'major',
    resetPolicy: 'auto',
    firstCheck30s:
      '按告警键读取当前各路探头（S3 回风 / S4 送风 / S5 化霜）实时温度与最近一次化霜结束时间，排查冷柜风幕是否被堆货堵死、夜帘是否卡住或 EEV 开度不足。',
    trapWarning:
      '只看外机压力正常就忽略冷柜风道堵货或风机反转，会导致货品局部温度超标变质而仪表仍显示一切正常。',
    linkedKp: 'coldchain.field-interview-playbook',
  },
  {
    code: 'E29',
    brand: 'Coldroom Controller',
    nameEn: 'Danfoss AK-CC55 Air Temperature Sensor (S3/S4) Error',
    nameZh: '丹佛斯 AK-CC55 空气温度传感器（S3/S4）故障',
    severity: 'major',
    resetPolicy: 'auto',
    firstCheck30s:
      '断电检查 AK-CC55 对应传感器插拔端子排，比对 S3 与 S4 读数，确认探头类型配置（Pt1000 / NTC）是否被误改或探头线被老鼠/扫帚扯断。',
    trapWarning:
      '更换 Danfoss 探头前务必核对原参数选型是 Pt1000 还是 NTC 10k——两者曲线完全不同，混插会让控制器误判温差达几十度。',
    linkedKp: 'mind.cross-verify',
  },
  {
    code: 'EK-LP',
    brand: 'Coldroom Controller',
    nameEn: 'Ekingair Coldroom Low-Pressure / Pumpdown Cutout',
    nameZh: '国祥冷库/冷水机组低压与抽空保护报警',
    severity: 'major',
    resetPolicy: 'manual',
    firstCheck30s:
      '上机械压力表核对真实吸气压力，检查供液电磁阀线圈是否得电吸合、冷风机风扇是否停转结冰（风量没了低压必掉）、以及干燥过滤器是否半堵结霜。',
    trapWarning:
      '国祥机组报低压千万不要随手调低机械低压保护下限，抽成负压运行时一旦管路有微漏会把潮湿空气全吸进冷库系统引起冰堵。',
    linkedKp: 'coldchain.pumpdown-cycle',
  },
];

const ALARM_EN: Record<string, [string, string]> = {
  '15001': ['Check raw thermistor value in controller menu (−40 °C = open, +150 °C = short), compare against mechanical thermometers, and inspect SIOB plug for moisture/corrosion.', 'Never splice in a generic 10k NTC without checking the R-T curve—a mismatched Beta curve skews capacity staging and invites false freeze or overload.'],
  '15002': ['Compare display LWT against thermowell reference probe; isolate and pull plug to measure resistance vs NTC table, and check thermal paste / water ingress in pocket.', 'LWT controls loading and freeze protection—never swap EWT/LWT probes or leave a probe dangling outside insulation or you risk bursting the evaporator.'],
  '12001': ['Compare screen discharge pressure against a mechanical gauge; check 5 V supply and 0.5–4.5 V return at the plug for oil ingress or chafed wiring to chassis.', 'Confirm an internal Schrader core is fitted before backing off a high-side transducer under pressure—or you risk a 15+ bar oil-refrigerant jet.'],
  '12004': ['Compare Circuit A vs B suction pressure at standstill; inspect weatherpack plug under lagging for condensate wicking and shorting the shared 5 V rail.', 'Sweaty suction plugs fail again in two weeks unless sealed properly with a downward drip loop.'],
  '12010': ['Compare suction, discharge, and oil pressure before start—all three should match at standstill. Check plug and 5 V feed if oil reads wild.', 'Never assume a faulty oil transducer and bypass oil protection—starved screw rotors seize in seconds.'],
  '4101': ['Open control cabinet and inspect Compressor Board A (TCPM) power and RX/TX LEDs; test the 24 V AC control fuse first, then LEN/CCN plugs and termination.', 'Don’t order an expensive TCPM board before proving the 24 V fuse and bus plug aren’t the culprit.'],
  '10001': ['DO NOT hit Reset! Verify CHW pump amps, waterside ΔP, and true LWT > 3 °C, then pull fault history for SST and LWT just before trip.', 'Repeated blind resets under low water flow or low charge will freeze and split evaporator tubes—mixing water into refrigerant and writing off the chiller.'],
  '10005': ['Check Circuit A suction superheat and EXV opening: split low water flow / low setpoint from starved liquid supply or a blocked metering device.', 'Don’t ignore a first-auto reset—if load stays low or the strainer is choked, the next trip locks out or bursts past 10001 freeze protection.'],
  '10008': ['Verify suction thermistor (15012) and transducer (12004) accuracy, check drier ΔT/ΔP, inspect EXV stepper plug, and look for sight-glass flashing.', 'Never raise the superheat trip limit—running starved robs motor cooling and cooks discharge temps.'],
  '10011': ['Inspect frost pattern from a safe position and cross-check suction & oil logs; verify EXV step count isn’t stuck open or suction probe detached from pipe.', 'Low superheat means liquid refrigerant is flooding the screw rotors—blind resets dilute oil and cause slugging.'],
  '10014': ['Pull the wiring diagram and half-split the Customer Safety Loop with a multimeter across pump interlocks, tower fans, and fire-trip relays.', 'Never bridge safety interlocks with a copper jumper—they guard against failed pumps or active fire alarms.'],
  '10037': ['Split air-cooled vs water-cooled: on 30XA verify all condenser fans stage cleanly and fins aren’t matted; on 30XW check CW ΔT and tower fans.', 'Never vent refrigerant to "drop head pressure" on a hot afternoon without checking heat rejection first—you’ll trip on LP tonight.'],
  '10067': ['Check oil sight glass for foaming or starvation, inspect oil filter ΔP, confirm manual oil valves are open, and verify oil sump heater operation.', 'Low oil delta-P is life-or-death on a screw machine—never spam manual resets or you’ll seize the rotors in 10 seconds.'],
  '10070': ['Review preceding 10084 warnings and oil-vs-discharge ΔP before trip; inspect filter blockage and check for system acid/sludge shedding.', 'Never bypass an oil filter or force a restart after 10070—starvation and 10067 seizure follow immediately.'],
  '10075': ['Check oil separator float switch and true glass level; inspect whether extended low-load operation trapped oil in the evaporator or oil-return solenoid failed.', 'Don’t dump extra oil straight in when level reads low—trapped oil can return all at once and overfill the sump.'],
  '10078': ['Verify discharge thermistor accuracy, then check suction superheat and condensing pressure to split low charge, blocked liquid injection, or fouled condenser.', 'Discharge > 110–120 °C cokes POE oil and bakes stator enamel—never bypass or pull a discharge sensor out of its pocket.'],
  '10091': ['Verify CHW pump amps and evaporator waterside ΔP, bleed air, and pull the Y-strainer before checking paddle switch continuity or thermal flow sensor dirt.', 'Bridging a flow switch is industry public enemy #1—a stopped pump freezes and bursts a heat exchanger in under 30 seconds.'],
  '1110': ['LOTO and inspect delta (KM-X2) and star (KM-X3) contacts for pitting/arcing, mechanical interlock drag, CT wiring, and star-to-delta transition delay.', 'Star-delta current spikes mean burnt contacts or live phase-to-phase arcing—blind restarts can blow the contactor or motor.'],
  'U0': ['Hook up gauges to compare standstill and running suction, confirm service valves are backseated/open, inspect flare/braze oil stains, and listen for EEV clicks.', 'U0 doesn’t guarantee low gas—closed service valves, plugged driers, or jammed EEVs pull low suction too.'],
  'U4': ['Disconnect F1/F2 at outdoor board, test wiring continuity and insulation to earth, check ~16 V DC pulsing comms bus, and check if indoor units lost power.', 'F1/F2 is a low-voltage powered comms bus—applying 230 V or crossing mains destroys every indoor PCB on the floor.'],
  'E3': ['Check outdoor louvre recirculation, clogged condenser fins, and DC outdoor fan speed before testing HP switch continuity or refrigerant overcharge.', 'Never bridge a high-pressure switch or vent gas when airflow is blocked—the HP cutout prevents vessel rupture.'],
  'E4': ['Verify suction transducer against a mechanical gauge; check indoor filters/airflow and leaks in cooling, or outdoor defrost/reversing valve bypass in heating.', 'Repeatedly cycling a unit pulling deep vacuum sucks air and moisture through leaks, wrecking oil and refrigerant.'],
  'L5': ['LOTO and verify DC bus < 20 V, unplug compressor U/V/W leads, diode-check all six IPM legs, and Megger windings at 500 V DC plus check phase balance.', 'Never fit a replacement inverter board without unplugging and testing the compressor first—a shorted motor blows the new IPM instantly.'],
  'F3': ['Cross-check true pipe temp with an independent probe first, then split low charge, blocked liquid-injection capillary/solenoid, or reversing valve bypass.', 'Pulling a discharge sensor out of its well to cool it removes thermal protection and cooks the compressor windings.'],
  'AL01': ['Open MicroTech Alarm History for Mask 1 & Mask 2 snapshots, inspect phase-failure relay LEDs, and half-split the 24 V/230 V safety interlock chain.', 'Never clear AL01 and bump-start until phase sequence and safety chain integrity are proven—reverse screw rotation destroys bearings.'],
  'AL02': ['Prove real CHW pump flow and flow switch state, verify LWT against a pocket thermometer, and check pre-trip EXV steps in history.', 'Repeated AL02 resets without proving water flow and glycol mix risk freezing and splitting evaporator tubes.'],
  'MT-HPR': ['Compare physical high gauge against MicroTech readout and compute Condenser Approach (SCT − CWL); >3–4 K points straight to condenser water flow, tower, or scale.', 'Don’t jump straight to venting refrigerant on older water-cooled chillers—70% of high-head trips are condenser fouling or tower faults.'],
  'MT-OIL': ['Check true net oil delta-P vs suction/discharge, verify sump heater operation (rule out refrigerant dilution foam), and inspect oil filter ΔP plus lube solenoid.', 'MicroTech locks out remote BMS reset on low oil for a reason—blind resets scuff bearings fast.'],
  'MT-FLO': ['Check pump amps and waterside ΔP across evaporator, bleed high-point air, and flush Y-strainer before blaming a sticky paddle or dirty flow switch.', 'Extending flow-switch delay or jumping terminals masks pump cavitation and airlocks—inviting tube freeze-ups.'],
  'P1': ['Controller may now run on COn/COF fixed timer cycle! Isolate power, inspect P1 plug corrosion, verify true room air temp, and test NTC resistance vs chart.', 'Don’t treat P1 as a harmless display glitch—fixed-timer failover can freeze chilled produce overnight or lose box temp.'],
  'P2': ['Inspect evaporator coil for ice build-up; check P2 waterproof plug and lead where heaters may have melted or shorted the probe.', 'With P2 faulted, defrost falls back to max duration MdF—leaving either heavy residual ice or wild box temperature swings.'],
  'HA': ['Hold off stripping gear—ask store staff about hot product loads or propped doors, then check coil frost/fan rotation inside and condensing/pump-down outside.', 'Never mask HA by raising ALU limits or extending ALd alarm delays—stock spoils silently while alarms stay mute.'],
  'A1': ['Pull S3 return / S4 supply / S5 defrost probe temps and last defrost timestamp; check case honeycombing blocked by stock, jammed night blinds, or starved EEV.', 'Good rack suction pressure doesn’t clear a case fault—blocked air curtains or reversed fans spoil stock locally.'],
  'E29': ['Isolate power, check AK-CC55 sensor plugs, compare S3 vs S4 temps, confirm probe type config (Pt1000 vs NTC), and inspect for rodent/broom damage.', 'Verify Pt1000 vs NTC 10k before swapping Danfoss probes—mixing types throws readings off by tens of degrees.'],
  'EK-LP': ['Fit mechanical gauge to verify true suction pressure; check LLSV coil energization, iced evaporator/stalled fans, and frosted filter drier.', 'Never wind a mechanical LP cutout down into vacuum—air and moisture pulled through shaft seals cause ice blockages.'],
};

export const OEM_ALARMS: OemAlarmSpec[] = RAW_OEM_ALARMS.map((al) => ({
  ...al,
  enFirstCheck30s: ALARM_EN[al.code]?.[0] ?? al.firstCheck30s,
  enTrapWarning: ALARM_EN[al.code]?.[1] ?? al.trapWarning,
}));
