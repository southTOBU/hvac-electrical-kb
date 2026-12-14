import type { SourceId } from '../fieldSources';
import type { FieldCaseStudy } from './types';

interface Exercise {
  no: number;
  family: FieldCaseStudy['family'];
  equipment: string;
  title: string;
  context: string;
  role: string;
  brief: string;
  kit: string[];
  verify: string;
  call: string;
  noise: string;
  safety: string;
  view: string;
  refs: SourceId[];
  links: string[];
  data: [string,string,string,'normal'|'warn'|'alarm'][];
  options: [string,string][];
  best: number;
  checks: [string,string,string,string][];
  cause: string;
  fix: string[];
  accept: string[];
  handover: string;
  lesson: string;
}

function order(x: Exercise): FieldCaseStudy {
  return {
    id:`case-${x.no}`,caseNo:`CASE-${x.no}`,family:x.family,familyLabel:x.equipment,
    title:x.title,subtitle:x.brief,equipment:x.equipment,siteContext:x.context,
    region:'NZ',tier:'Tier 2 优质区域工程商',difficulty:'大型综合 (100%+ 进阶)',
    jobType:x.no===35?'compliance':'breakdown',
    provenance:`合成教学工单。参照 ${x.refs.join(' / ')} 的机理或公开记录；客户、场地与演练读数不代表原项目。`,
    linkedKps:x.links,skillTags:[x.equipment,...x.refs],sources:x.refs,
    stage1ClientCall:{callerRole:x.role,rawComplaint:x.call,hiddenNoiseWarning:x.noise},
    stage2SiteSurvey:{safetyFirst:x.safety,fiveSenses30s:x.view,
      telemetry:x.data.map(([label,value,normalRef,status])=>({label,value,normalRef,status}))},
    stage3Hypothesis:{promptQuestion:'哪一步最能安全地缩小范围？先写出什么结果会推翻你的预判。',
      options:x.options.map(([text,bossFeedback],i)=>({id:'ABC'[i],text,bossFeedback,isBestFirstMove:i===x.best})),
      bossMasterLogic:x.brief},
    stage4Verification:x.checks.map(([instrument,action,observedReading,deduction],i)=>({stepNo:i+1,instrument,action,observedReading,deduction})),
    stage5RepairAndSignOff:{rootCauseFinal:x.cause,partsAndTools:x.kit,repairSteps:x.fix,acceptanceData:[...x.accept,x.verify],nzJobSheetEn:x.handover},
    stage6PostMortem:{whatYouLearn:x.checks.map(c=>c[3]),rookieTrapToAvoid:x.noise,gameRuleTakeaway:x.lesson},
  };
}

export const FIELD_CASES = [
  order({
    no:31,family:'chiller',equipment:'校园 AHU 二次水路',title:'泵流量翻倍，图书馆却没多拿到一千瓦',
    role:'校园能源经理',brief:'同一时段先算支路交付的冷量，再看谁有权让水阀保持全开。',
    context:'期末延长开放到午夜。图书馆两个月前更换了阀门执行器，近端阅览室一直达温，远端实验楼却在下午连续报缺流。值班工程师找到了改造前气温和占用人数都接近的一天。',
    call:'两点以后实验楼就打电话喊热。图书馆的泵已经跑得比以前快，回水还是不热。今晚要不要把备用冷机也开上？',
    kit:['带校准证书的配对浸入式温度探头与双通道记录器','夹装式超声流量计、管材与壁厚记录','末端压差记录仪、阀门调试表和 BMS 趋势导出权限'],
    verify:'回放次日同一开放时段：将最不利端压差、房间请求、实际阀位和蒸发器流量叠图。关闭调试账号后再读一次优先级表，确认没有更高优先级的写值重新接管。',
    noise:'把低温差等同于冷机容量不足，也不能照搬另一所学校的节电比例。',safety:'只读趋势。改阀策略必须核对蒸发器最小流量、末端需求和回退条件。',
    view:'入口阀长期满开，房间已经达温。未见新的用冷请求。',refs:['MIT','PUMP'],links:['bas.chiller','bas.ahu','chiller.hydronics-flow','mind.cross-verify'],
    data:[['供回水','7 / 10 ℃','原同负荷 7 / 13 ℃','warn'],['支路流量','20 L/s','原 10 L/s','warn'],['室温','22 ℃','目标 22 ℃','normal']],
    best:1,options:[['先降低供水温度','改变驱动温差后失去可比性。'],['核验两支温度计和总流量，重算冷量','区分温差偏差、过流和真实负载变化。'],['直接限流 49%','文献是项目结果，不是本站设定。']],
    checks:[['配对温度与流量记录','按清水比热 4.18 复算','20×3×4.18 = 250.8 kW；原 10×6×4.18 = 250.8 kW','热量没有翻倍。已知同一支路，先找多出来的水。'],
      ['趋势与阀位档案','对齐房间请求和分支流量','末端冷量指令 42%，阀门最小限位仍为调试时的 100%；旁通表零流量','旁通解释不足；解除临时限位后验证压差和舒适度。']],
    cause:'调试限位未撤销，满开造成支路过流，回水温升被稀释。',fix:['审批后恢复设计限位和闭环，监测最不利端。','复核调试覆盖清单，保存前后曲线。'],
    accept:['同负荷 10.2 L/s、5.9 K，约 252 kW。','房间达温，最小流量和末端压差均符合本站调试记录。'],
    handover:'Released a stale override under change control. Matched-load cooling was maintained at lower flow. Confirmed remote demand and minimum flow.',lesson:'温差小，先乘流量；热量相同，查水去哪。',
  }),
  order({
    no:32,family:'elec-bms',equipment:'AKS 32R · 060G1037',title:'同一个 2.35 V，为什么屏幕上的压力变了？',
    role:'超市冷链值班技师',brief:'分别重建变送器的输出比和控制器的换算式。两端对同一电压的解释未必相同。',
    context:'夜间换过冷柜控制器，晨检时同一吸气总管上两套记录分开了。旧控制器的参数备份不全，但传感器铭牌照片、校验台供电记录和独立标准表可按时间戳配对。',
    call:'师傅说输出还在 0.5 到 4.5 V 里面。可新屏上压力高得离谱，隔壁柜却没变。再订一只探头能赶上今晚收货吗？',
    kit:['可溯源压力校准器与匹配接头','双通道直流记录仪、稳压校验源和比率输入模拟器','060G1037 数据页、原始 ADC 点表及参数回退包'],
    verify:'补做 8.75 barG 高点：UB 为 4.700 V 时，理想输出 3.290 V；同压改用 5.000 V 时为 3.500 V。两次还原均为 8.75 barG。保存原始电压、参考电压与显示截图，不以单点零偏结单。',
    noise:'标称 5 V 不是实际供电；输出电压正常不证明量程、参考或压力正确。',safety:'只使用授权校验记录，保留独立保护。未经许可不拆接带压传感器、不改跳闸设定。',
    view:'现场照片为 −1…12 bar 版本；替换控制器参数来自另一条回路。',refs:['AKS','DMM'],links:['fund.potential','sens.pressure-transducer','meter.digital-multimeter','sens.signals'],
    data:[['标准压力','5.50 barG','稳态校验记录','normal'],['供电 / 信号','4.700 / 2.350 V','供电 4.5…5.5 V','normal'],['画面','15.19 barG','应与独立表相符','alarm']],
    best:2,options:[['减去 9.69 bar 零偏','第二点可能需要不同补偿。'],['换成 34 bar 表','先查控制器映射，换表会改变分辨率和保护链。'],['核对实际 UB、ADC 参考与物理跨度','先按输出比求物理端，再重算控制器显示。']],
    checks:[['校验台直流记录','用实际供电还原工程量','2.35/4.7=0.5；−1+13×0.5=5.50 barG','发送端中点正确。87V MAX 本档 2.35 V 的规格项约 ±2.18 mV，解释不了巨大偏差。'],
      ['点表与第二校验点','反算 DDC 的两次采样','参考固定 5 V、跨度 35 bar。1.410 V 时标准 2.25 barG，画面 6.96 barG','−1+35×(1.41/5−0.1)/0.8≈6.96。误差不是常量。']],
    cause:'量程复制错误，且 ADC 用固定参考，不能消除传感器供电变化。',fix:['按批准设计恢复 13 bar 跨度和匹配参考。','由授权人员核对关联报警缩放与回退。'],
    accept:['2.25、5.50 barG 两点显示一致，并补测高点。','改变模拟供电后比率保持，报警链独立复验。'],
    handover:'Verified two pressure references. Corrected span and reference tracking; checked scaling and alarms independently.',lesson:'比率看供电，斜率看两点。',
  }),
  order({
    no:33,family:'coldchain',equipment:'KP 1 自动低压输入',title:'同为 2.5 bar，昨晚开、今天关',
    role:'冷库夜班主管',brief:'先把升压和降压分成两条时间线，分别对齐机械接点、物理输入和逻辑状态。',
    context:'更换输入模块后的第一个夜班，值班员发现抽空结束事件没有写进交班表。压缩机已停用，库货由备用回路维持。现场保留了改造前的记录，接通设定为 3 bar，回差 1 bar。',
    call:'昨晚在 2.5 bar 还显示接通，今天早上同样压力却断了。屏幕上的运行许可倒是一直亮着。你们带只新压力开关来吧？',
    kit:['双通道事件记录器与压力校验报告','KP 1 型号设定表、带时标的 DI 诊断导出','输入模块配置备份、经批准的离线接点模拟器'],
    verify:'在批准的离线测试记录中逐项勾对：降压过 2.0 barG 后三层都为 0，回升至 2.5 仍为 0，越过 3.0 后才恢复为 1。另查自动重启延时，确认保持位未随控制器重启恢复。',
    noise:'带内同压异态本来就合理。要抓的是越界之后的接点和输入差异。',safety:'设备保持停机，使用已存档事件，不短接保护或强制运行。',
    view:'下降、上升记录来自同一校时钟。输入历史只有 1。',refs:['KP','NZ'],links:['ctrl.pressure-switch','ctrl.relay','draw.control-circuit','coldchain.pumpdown-cycle'],
    data:[['下降至 2.5 barG','接点 1','此前 3.5','normal'],['上升至 2.5 barG','接点 0','此前 1.5','normal'],['输入快照','始终 1','应跟随接点','alarm']],
    best:0,options:[['对齐两条边沿和 DI 事件','先分离机械动作与输入解释。'],['把回差改为零','超出该型号范围，且掩盖输入故障。'],['只复查上升时刻','两条边沿缺一无法验证回差。']],
    checks:[['同点压力历史','对齐接点开闭边沿','下降至 2.0 断，上升至 3.0 合','符合铭牌类型及本题设定；暂不换开关。'],
      ['DI 诊断与点表备份','对照物理输入和软件状态','原始 DI 在 1.5 barG 为 0，逻辑点仍 1，配置为保持型','接点和采集一致，问题在逻辑映射。']],
    cause:'新模块套用了保持型输入模板，机械回差并未改变。',fix:['按变更流程恢复批准的状态映射。','独立验证停机链，取消临时覆盖。'],
    accept:['两个方向的接点、输入与逻辑记录逐次一致。','权限、保护和防频繁启动条件复核后才交还。'],
    handover:'Pressure switch edges matched the design. A latched input masked the open contact. Verified both transitions before release.',lesson:'带内问来路，越界看两端。',
  }),
  order({
    no:34,family:'elec-bms',equipment:'三相泵电机电能记录',title:'三相平均电压完全正确，损耗为何增加？',
    role:'加工厂维修领班',brief:'三组线电压分别与算术均值比较，再沿同一负载时窗往上游找分界。',
    context:'进口生产线由专用变压器供电，泵电机铭牌为 460 V，并非新西兰常规 400 V 馈线。轴负载维持约 75%，清洗线一起动，泵房当班记录就出现温升。母线与支路均有同步电能质量存档。',
    call:'上礼拜才做过对中，泵还是比旁边那台热。电表总览每次都是 460 V 整，能不能把电气这项签掉，让机械组拆泵？',
    kit:['三相电能质量分析仪与三只匹配电流钳','热像仪、负载工况表和设备扭矩数据页','同规格端接件、匹配压接模具与校准扭矩工具'],
    verify:'复验刻意覆盖清洗线投入前后，保存三组线电压和各相电流，而非只存平均值。待负载稳定后从同一位置复拍热像，核对端接检查、保护恢复与温升记录后签交还。',
    noise:'平均量会抹平偏差。DOE 样机表说明趋势，不是本站电机保证值。',safety:'只审查电能质量存档，异常交授权人员评估，不带载紧固或擅改保护。',
    view:'异常仅在另一组设备投入时出现。',refs:['MOTOR','NZ'],links:['fund.three-phase','fund.ac','motor.nameplate','fund.power-factor','meter.clamp'],
    data:[['电机端','465.75 / 465.75 / 448.50 V','额定 460 V','warn'],['母线','460 / 460 / 460 V','同期','normal'],['平均值','460 V','不说明平衡','normal']],
    best:1,options:[['按三相平均电压签收','不能排除一相偏低。'],['比较同刻最大偏差和上游记录','先把异常限定在同一时间窗的边界内。'],['用功率因数代替效率','两者分母不同，无法互换。']],
    checks:[['三线电压记录','计算最大绝对偏差','11.5/460=2.5%；上游为零','上游整体电压异常不足以解释末端偏差。'],
      ['分段记录与隔离检查单','找出异常跨越的最窄区段','分支起点平衡，末端异常；隔离检查确认端接损伤','只凭第一组电压不能宣称某个端子已经损坏。']],
    cause:'支路端接损伤引起负载下的电压不平衡。',fix:['按许可由授权人员处理受损端接并追查老化范围。','对照厂规完成检查和负载复测。'],
    accept:['同负荷 461/460/459 V，约 0.22%。','核对电流、温升与保护记录，归档负载时段。'],
    handover:'Mean voltage masked a feeder imbalance. Confirmed the damaged termination under isolation. Loaded retest: 0.22% imbalance.',lesson:'三相先求均，再找偏得最远的一组。',
  }),
  order({
    no:35,family:'nz-ops',equipment:'工业制冷机房远程报警',title:'值班经理催复机：机房外的报警已经消失',
    role:'加工厂夜班值班经理',brief:'先核人、再核时间戳。环境清场、泄漏处置与遥测恢复是三张不同的签字单。',
    context:'夜班交接时，工业制冷机房外声光报警动作。集合点有一名外包人员尚未核清，门外重复显示屏却已回到正常色。值班经理能远程调阅事件记录，不能确认采集站是否在线。',
    call:'报警响了一阵又没了，门口屏幕全绿。装卸区还在等冷量，你能不能先进去看一眼，告诉我是哪一台？',
    kit:['集合点人员名册、承包商签入簿和应急联络表','安全区对讲机、带时间戳的事件导出与心跳日志','应急队的气体检测仪校验记录、采集站失联测试单和密封检修报告'],
    verify:'交班分栏记录“现场准入、设备复机、监测在线”三个状态。应急负责人未书面解除前保持警戒；失联测试须显示数据无效而非零值，恢复后核对新时间戳和报警接收人回读。复机另签。',
    noise:'报警消失并不证明环境安全，更不能套用另一起事故的浓度决定进入。',safety:'不进入危险区，按应急预案撤离、警戒、清点和报告，由指定应急人员处置。',
    view:'安全集合点远程记录显示信号中断。禁止靠嗅觉判断。',refs:['BC','SEAL','NZ','GB'],links:['safe.hazardous-areas','safe.loto','ts.method','coldchain.field-interview-playbook'],
    data:[['报警事件','已触发','事件须调查','alarm'],['最后有效数据','12 分钟前','正常每分钟更新','alarm'],['人员清点','未闭合','需确认全员状态','alarm']],
    best:2,options:[['凭旧趋势认定压缩机泄漏','报警无法定位具体部件。'],['把无数据填为零再看趋势','缺失值不能当作安全读数。'],['留在安全区启动应急升级，保全时间线','处置优先于定位，不能为了取证冒险进入。']],
    checks:[['远程审计日志','比较最后有效值和画面刷新时间','页面刷新正常，采集端心跳已经停止','最新显示不是最新测量，不能解除警戒。'],
      ['应急处置和检修报告','待授权调查完成后核对独立证据','应急报告确认事件；隔离检查确认输送泵密封失效，压缩机检查无支持证据','分清泄漏源和丢失告警的第二条链；未获解除不得返场。']],
    cause:'泵密封失效与采集心跳中断并存，后者造成画面假恢复。',fix:['由应急负责人管理现场与准入，授权团队处理泄漏。','恢复监测和失联告警，复审应急记录。'],
    accept:['人员清点、环境和许可由责任人书面确认。','验证报警、失联提示和联锁，未获授权仍拒绝复机。'],
    handover:'Entry refused. Escalated at the muster point. A stale display hid loss of monitoring. No restart pending formal clearance.',lesson:'无数据不是零，能看见画面不等于可以进去。',
  }),
  order({
    no:36,family:'chiller',equipment:'RTAA 类冷机趋势复盘',title:'低蒸发温度报警，水流恢复后仍低报',
    role:'办公楼设施协调员',brief:'用压差除以流量平方核对水阻；恢复水路后把剩余温差当成新的待解释证据。',
    context:'周末改管后，星期一预冷期间冷机因低蒸发温度停机。承包商说已经清过一次滤网。楼控有改管前、初次报警和清理后三段趋势，厂家服务单附了独立两点校验报告。',
    call:'昨天你们说是水路，清完滤网流量确实回来了。今天早上还是同一个低温报警。租户九点上班，能先把报警清了再查吗？',
    kit:['过滤器两侧差压计、夹装流量计及同工况趋势','校准干井、参考温度计和匹配输入模拟器','批准型号温度探头、滤网密封垫及原厂保护复验清单'],
    verify:'保留第一次清洗后仍偏低的曲线。第二次复验在同一时间轴叠加参考温度、控制器通道、流量与首发报警，覆盖晨启和带载稳定段；若压差重新上升，退回检查改管残渣，不重复复位。',
    noise:'修复一个确定故障，不能自动关闭其他假设。',safety:'保持低温保护，冻损风险未排除前不重启；使用已批准的测试报告。',
    view:'过滤器压差上升；两套温度记录分开了。',refs:['RT','PT','REF'],links:['ref.heat-pt','bas.chiller','sens.ntc','chiller.hydronics-flow','mind.cost-irreversible-gate'],
    data:[['流量','14 L/s','原 20 L/s','warn'],['过滤器压差','50 kPa','原 12 kPa','alarm'],['控制器 / 独立温度','−3 / +2 ℃','同点同步','alarm']],
    best:0,options:[['同时保留水侧和测量链假设','压力、流量和相同测点温度需要各自验证。'],['直接判为缺冷媒','没有独立供液或泄漏证据。'],['只换温度探头','忽略可复算的水阻异常。']],
    checks:[['流量与压差趋势','对比 Δp/Q²','50/14²≈0.255；原 12/20²=0.030','水阻约为原来 8.5 倍，流量变化本身不能解释。'],
      ['校准报告','水阻恢复后核对两点温度','流量 20 L/s；参考 2、7 ℃ 时该通道为 −3、2 ℃。独立模拟输入正常','固定 −5 K 偏差跟随传感器，控制器输入未复现。']],
    cause:'滤网堵塞叠加温度传感器偏低。缺冷媒不能解释传感器离线偏差。',fix:['授权隔离后处理过滤器并核查杂物来源。','按厂规更换失准传感器，保留原保护逻辑。'],
    accept:['同工况 20 L/s、12 kPa；两点温差恢复至本项目允许范围。','按原厂流程复验低温保护，确认首发记录不再复现。'],
    handover:'Restored design flow and independently confirmed sensor bias. Rechecked both calibration points and protection under approved conditions.',lesson:'一处修完留残差，第二条证据链别丢。',
  }),
];
