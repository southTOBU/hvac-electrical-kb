import type { FieldCaseStudy } from './types';

const common = {
  region: 'NZ', tier: 'Tier 2 优质区域工程商', difficulty: '中级实战 (85分必会)',
  provenance: '合成教学工单，设备、读数与对话为推演设定，不是真实维修或验收记录。',
} as const;

export const HANDOVER_CASES: FieldCaseStudy[] = [
  {
    ...common, id: 'case-29', caseNo: 'CASE-29', family: 'elec-bms', familyLabel: '自控与仪表',
    title: '同一股水，两个压差：换表后未同步工程量程',
    subtitle: '从一次中点误差追到斜率错误，再排除取压管偏差。',
    equipment: '二次冷冻泵，4–20 mA 压差变送器，变频恒压差控制',
    siteContext: '上周末更换二次泵压差变送器。周一至周三，下午两点后最远端办公室连续报热，靠近泵房的会议室却能达温。供水保持 7 ℃，新表和旧点表的照片都在工单里。',
    skillTags: ['BMS', '量程', '水侧', '交叉验证'], linkedKps: ['sens.signals', 'sens.pressure-transducer', 'chiller.hydronics-flow'],
    stage1ClientCall: {
      callerRole: '物业值班员', rawComplaint: '换表以后电脑上一直是 150，泵房也没报警。可西翼最后三间办公室又到 26 度了。能不能先把泵开快点，别让租户再打电话？',
      hiddenNoiseWarning: '控制器用自己的测量值闭环；显示等于设定并非独立证据。',
    },
    stage2SiteSurvey: {
      safetyFirst: '不强制泵速，不开带压接头。读取现有趋势和校准接口记录；控制变更须审批、备份并约定回退。',
      fiveSenses30s: '末端两通阀已接近全开；同层多个房间一起偏热。查到更换前后的时序趋势。',
      telemetry: [
        { label: 'BMS 压差', value: '150 kPa', normalRef: '当班目标 150 kPa', status: 'normal' },
        { label: '同取压点独立表', value: '100 kPa', normalRef: '与显示差不超过本项目 5 kPa', status: 'alarm' },
        { label: '输入通道诊断', value: '12.00 mA', normalRef: '4–20 mA，有效范围内', status: 'normal' },
      ],
    },
    stage3Hypothesis: {
      promptQuestion: '压差信号在有效范围内，如何区分仪表漂移、取压异常与显示换算错误？',
      options: [
        { id: 'A', text: '直接提高设定到 225 kPa', isBestFirstMove: false, bossFeedback: '倍率未经证实，且永久改变控制目标会掩盖问题。' },
        { id: 'B', text: '核对变送器铭牌和输入量程，再比对第二个稳定工况', isBestFirstMove: true, bossFeedback: '先做只读核对；两点可区分固定偏移与比例错误。' },
        { id: 'C', text: '先给独立表减去 50 kPa 偏置', isBestFirstMove: false, bossFeedback: '中点一条记录无法判断哪个通道有误。' },
      ],
      bossMasterLogic: '12 mA 是有效跨度的一半；先把电流换成无量纲比例，再分别代入两套满量程。',
    },
    stage4Verification: [
      { stepNo: 1, instrument: '铭牌照片与只读点表', action: '比较物理量上限和工程量上限', observedReading: '新表 0–200 kPa；DDC 仍为 0–300 kPa', deduction: '50% 分别对应 100 和 150 kPa。并未证明整个量程都正确。' },
      { stepNo: 2, instrument: '同步趋势与独立压差表', action: '复核另一个自然稳定负荷点', observedReading: '8.00 mA；独立表 50 kPa；画面 75 kPa', deduction: '误差从 50 变为 25 kPa，比值仍为 1.5。固定零漂解释不通，物理端与新表换算一致。' },
    ],
    stage5RepairAndSignOff: {
      rootCauseFinal: '传感器换型后 DDC 延用旧量程，虚高反馈让泵过早降速。',
      partsAndTools: ['校准数字差压计、匹配量程的测试软管及接口','4–20 mA 回路校验仪与通道校验单','调试终端、DDC 备份、批准的点表和泵速回退记录'],
      repairSteps: ['确认新量程满足设计最大压差，否则退回重新选型。', '由授权自控人员在受控窗口同步量程、报警与图形，监护泵速并解除临时操作。'],
      acceptanceData: ['复检 8、12、16 mA 对应 50、100、150 kPa，独立表偏差均不超过项目规定 5 kPa。', '恢复自动后，将通道原码、工程值、泵频与最不利端阀位按同一时钟导出；确认未靠提高压差目标掩盖误差。', '相似午后负荷，最远端室温由 26 ℃ 回到约定的 22–24 ℃，无强制点。'],
      nzJobSheetEn: 'Verified scaling against an independent differential gauge. Corrected the approved point range and checked three points. Auto restored; trend attached.',
    },
    stage6PostMortem: { whatYouLearn: ['电流正常不代表工程量正常。', '对照设备必须使用相同取压点和时间基准。'], rookieTrapToAvoid: '不要把控制器自己算出的数当作独立复核。', gameRuleTakeaway: '固定差查偏置，固定比查跨度，最后回到用户工况。' },
  },
  {
    ...common, id: 'case-30', caseNo: 'CASE-30', family: 'nz-ops', familyLabel: '停工与交接', jobType: 'compliance',
    title: '交接险情：停机画面背后的第二路供电与未解除许可',
    subtitle: '一次正确的交付可以是保持停机，而不是让机器重新转起来。',
    equipment: 'AHU 送风机、变频器、独立供电的控制柜和远程时程',
    siteContext: '05:42，写字楼夜班收工。风管清洁队与电气分包商分别向两位主管交接，控制室只收到“电机已修好”的电话。早班自动时程将在 06:00 发出运行请求。',
    skillTags: ['LOTO', '隔离', '合规', '复位'], linkedKps: ['safe.loto', 'prot.isolator', 'inv.dc-bus'],
    stage1ClientCall: {
      callerRole: '设施经理', rawComplaint: '主屏写着 STOP，电气师傅刚打电话说他那边收完了。六点保洁进楼，能先帮我从电脑上开一下送风吗？签字我上班再补。',
      hiddenNoiseWarning: '口头完工不是许可关闭记录，停止反馈也不是隔离证据。',
    },
    stage2SiteSurvey: {
      safetyFirst: '不进入作业区、不发启动命令、不动他人锁具。通知许可负责人，按现场程序保持保护边界。',
      fiveSenses30s: '从安全区核对门外作业牌和控制室交接记录。现场牌仍在，作业组未签退。',
      telemetry: [
        { label: '驱动输出反馈', value: '0 Hz', normalRef: '仅表示当前没有输出频率', status: 'normal' },
        { label: '许可台账', value: '1 项未关闭', normalRef: '恢复前须确认全部相关许可状态', status: 'alarm' },
        { label: '下一时程请求', value: '06:00', normalRef: '须纳入远程启动风险评估', status: 'warn' },
      ],
    },
    stage3Hypothesis: {
      promptQuestion: '离预定启动只有几分钟，第一步是什么？',
      options: [
        { id: 'A', text: '停止恢复流程，联络作业组及许可负责人核清边界', isBestFirstMove: true, bossFeedback: '先消除人员暴露的不确定性，再谈设备。' },
        { id: 'B', text: '把 0 Hz 截图作为无电证明', isBestFirstMove: false, bossFeedback: '频率不是电压，更不是储能和异源供电的证明。' },
        { id: 'C', text: '接到口头完工通知即恢复自动', isBestFirstMove: false, bossFeedback: '可能引发远程误启动。' },
      ],
      bossMasterLogic: '先证伪“已经可以交机”。只要存在未清点人员或未闭合许可，复机条件就不成立。',
    },
    stage4Verification: [
      { stepNo: 1, instrument: '许可簿与双向回读', action: '请负责人逐一核对人员和隔离编号', observedReading: '两人仅一人签退，第二人仍在风道区域', deduction: '不能以控制室的口头信息覆盖现场授权边界。' },
      { stepNo: 2, instrument: '竣工图与隔离清单', action: '比对动力、控制及储能项目', observedReading: '图纸有两路电源，交接单仅列主动力；母线验证栏为空', deduction: '未证明第二路已隔离，也没有残余能量验证。空白不能读成零伏。' },
    ],
    stage5RepairAndSignOff: {
      rootCauseFinal: '换班时人员状态和能源边界未完整移交，不能判定设备本身故障。',
      partsAndTools: ['跨班许可簿、分包商人员名册与双向对讲机','隔离点编号图、锁箱交接单和个人锁牌清单','双极验电器与证明单元、适配母线直流量程的测试设备（由授权人员核验）','BMS 时程和远程启动事件导出'],
      repairSteps: ['立即告知控制室与两支作业组暂停交还，由许可负责人按现场程序管控远程请求和自动时程；保留个人锁，不把软件 STOP 当隔离。', '许可负责人清点人员并逐项复核动力、独立控制电、旋转部件和直流储能。缺失的验证项目由授权人员重新验证并记录，不能事后补签推定值。', '只有满足正式交还、护罩联锁复核、启动授权与通知条件后才另行安排功能复测。'],
      acceptanceData: ['本班交付状态：未放行，未尝试复位。登记未决项、责任人及下次复核时间。', '恢复工单另附人员全数确认、许可关闭、护罩联锁合格、受控试运和自动时程复核结果；未完成不得签运行正常。'],
      nzJobSheetEn: 'Return to service withheld. Permit still open; second supply missing from handover. Escalated to permit issuer. No restart attempted; functional test pending.',
    },
    stage6PostMortem: { whatYouLearn: ['看见停止和证明安全是两项工作。', '明确写出没有做过的试验。'], rookieTrapToAvoid: '不要代替作业人确认退场或拆除私人锁。', gameRuleTakeaway: '证据不够，交接停机状态和责任人。' },
  },
];
