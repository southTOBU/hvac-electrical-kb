export type HotspotLayerTag =
  | '门板操作'
  | '强电 380V'
  | '二次 220V'
  | '弱电 24V/0-10V'
  | 'BAS 监控'
  | '现场隐患';

export interface PhotoHotspot {
  id: string;
  code: string;
  name: string;
  oneLiner: string;
  detailLine: string;
  layerTag: HotspotLayerTag;
  enCode?: string;
  enName?: string;
  enOneLiner?: string;
  enDetailLine?: string;
  enActionHint?: string;
  enLayerTag?: string;
  /** Exact percentage bounding box [x%, y%, w%, h%] measured on 5% coordinate grids */
  box: [number, number, number, number];
  /** Connected component IDs across door / inside / schematic for cross-view highlight */
  linkedIds: string[];
  actionHint?: string;
  linkedKp: string;
  /** Visual accent style */
  tone?: 'cobalt' | 'emerald' | 'amber' | 'vermilion';
  /** Place compact code pill on top (default) or bottom edge to prevent tight-row overlaps */
  labelPlacement?: 'top' | 'bottom';
}

export interface PhotoSceneMeta {
  id: string;
  src: string;
  title: string;
  subtitle: string;
  enTitle?: string;
  enSubtitle?: string;
  aspectRatio: string;
  hotspots: PhotoHotspot[];
}

const RAW_VFD_DOOR_SCENE: PhotoSceneMeta = {
  id: 'scene-vfd-door',
  src: '/field-media/real-plant/06-screw-chw-vfd-door.jpg',
  title: '螺杆冷冻泵变频柜 · 柜门面板（可直接点旋钮和按钮！）',
  subtitle: '鼠标移到表计/灯/按钮看作用；直接点 1# 旋钮 SA1 或绿/红按钮可真联动柜内继电器与下方原理图！',
  aspectRatio: '3 / 4',
  hotspots: [
    {
      id: 'vfd-door-fans',
      code: '排风百叶',
      name: '柜顶双散热百叶窗',
      oneLiner: '给柜内 2 台 ABB 变频器强排热风，任一台水泵运行它就自动转！',
      detailLine: '原理图里由各泵运行继电器 KA1 ∥ KA4 常开触点并联经 FU3 控制。滤网积灰堵死会引发 ABB 过温报警。',
      layerTag: '二次 220V',
      box: [21, 9, 55, 16],
      linkedIds: ['vfd-in-drive1', 'vfd-in-drive2', 'schem-ka1', 'schem-fans'],
      linkedKp: 'draw.vfd-pump-clone-law',
      tone: 'cobalt',
    },
    {
      id: 'vfd-door-voltmeter',
      code: 'PV (V)',
      name: '三相进线电压表',
      oneLiner: '一眼确认主电源 380–400V 是否送到柜内（经 FU1/FU2 小保险取样）。',
      detailLine: '正常商业机房线电压约 380–405V。如果表针归零，先查总进线开关或 FU1/FU2 熔芯。',
      layerTag: '强电 380V',
      box: [32, 35, 10, 8],
      linkedIds: ['vfd-in-mccb'],
      linkedKp: 'draw.vfd-pump-clone-law',
      tone: 'cobalt',
    },
    {
      id: 'vfd-door-amp1',
      code: 'PA1 (A)',
      name: '1# 水泵电流表',
      oneLiner: '显示 1# 泵真实运行电流，信号来自柜内穿心互感器 TA1。',
      detailLine: '变频降频时电流按近似三次方下降；电流表不动不代表没电，先看泵是否在运行。',
      layerTag: '强电 380V',
      box: [46, 35, 9, 8],
      linkedIds: ['vfd-in-ct', 'vfd-in-drive1'],
      linkedKp: 'draw.vfd-pump-clone-law',
      tone: 'cobalt',
    },
    {
      id: 'vfd-door-pwr',
      code: 'HL0',
      name: '黄色控制电源灯',
      oneLiner: '亮着说明 220V 二次控制母线（QF5 → FU4）已通电待命！',
      detailLine: '拉掉水泵主断路器 QF1 时它依然会亮——提醒你柜内 220V 二次线和 ABB 25/27 端子仍然带致命电！',
      layerTag: '二次 220V',
      box: [49, 46, 5, 5],
      linkedIds: ['vfd-in-mcb', 'schem-qf5'],
      linkedKp: 'draw.vfd-pump-clone-law',
      tone: 'amber',
    },
    {
      id: 'vfd-door-p1-green',
      code: '1# 绿灯',
      name: '1# 泵运行指示灯',
      oneLiner: '亮绿灯 = ABB 变频器 R2C/R2A 闭合吸合 KA2，泵已真输出频率！',
      detailLine: '这盏灯不是按钮直接点亮的，而是 ABB 真的开始驱动电机后才通过 KA2 回馈点亮。',
      layerTag: '二次 220V',
      box: [33, 53, 5, 5],
      linkedIds: ['vfd-in-relays-p1', 'vfd-in-drive1', 'schem-ka2'],
      linkedKp: 'draw.vfd-pump-clone-law',
      tone: 'emerald',
    },
    {
      id: 'vfd-door-p1-red',
      code: '1# 红灯',
      name: '1# 泵故障指示灯',
      oneLiner: '亮红灯 = ABB R3C/R3A (25/27) 吸合 KA3 报警，同时硬件锁死启动！',
      detailLine: '点一下我可以模拟/复位 ABB 故障，亲眼看下方原理图里 KA3 常闭点怎么硬切断 KA1！',
      layerTag: '现场隐患',
      box: [44, 52, 5, 5],
      linkedIds: ['vfd-in-relays-p1', 'vfd-in-drive1', 'schem-ka3'],
      actionHint: '点我模拟/复位 ABB 故障！',
      linkedKp: 'draw.vfd-pump-clone-law',
      tone: 'vermilion',
    },
    {
      id: 'vfd-door-p1-sb2',
      code: 'SB2 绿钮',
      name: '1# 手动启动按钮（常开 NO）',
      oneLiner: 'SA1 在“手动”位时，按它一秒吸合 KA1 并靠常开触点自锁运行！',
      detailLine: '直接点我（需先将 SA1 拨到手动）体验真正的启保停自锁！',
      layerTag: '门板操作',
      box: [33, 59, 5, 5],
      linkedIds: ['vfd-in-relays-p1', 'schem-sb2', 'schem-ka1'],
      actionHint: '点我按下 SB2 启动 1# 泵！',
      linkedKp: 'draw.vfd-pump-clone-law',
      tone: 'emerald',
      labelPlacement: 'bottom',
    },
    {
      id: 'vfd-door-p1-sb1',
      code: 'SB1 红钮',
      name: '1# 手动停止按钮（常闭 NC）',
      oneLiner: '按下立刻断开 KA1 自锁回路，1# 泵平稳减速停机。',
      detailLine: '串联在最前端，任何手动运行状态下按下即刻失电解锁。',
      layerTag: '门板操作',
      box: [44, 59, 5, 5],
      linkedIds: ['vfd-in-relays-p1', 'schem-sb1', 'schem-ka1'],
      actionHint: '点我按下 SB1 停止 1# 泵！',
      linkedKp: 'draw.vfd-pump-clone-law',
      tone: 'vermilion',
      labelPlacement: 'bottom',
    },
    {
      id: 'vfd-door-p1-sa',
      code: 'SA1 旋钮',
      name: '1# 手动 / 停止 / 自动 转换开关',
      oneLiner: '决定谁说了算：打手动归柜门按钮管，打自动立刻吸合 KA13 移交 WebCTRL！',
      detailLine: '直接点我循环切换「手动 → 停止 → 自动」，观察柜内 KA13 与原理图连线瞬间变化！',
      layerTag: '门板操作',
      box: [39, 65, 6, 6],
      linkedIds: ['vfd-in-relays-p1', 'schem-sa1', 'schem-ka13'],
      actionHint: '点我拨动 SA1（手动/停/自动）！',
      linkedKp: 'draw.vfd-pump-clone-law',
      tone: 'amber',
    },
    {
      id: 'vfd-door-p2-green',
      code: '2# 运行中',
      name: '2# 螺杆冷冻泵运行绿灯（实拍亮着！）',
      oneLiner: '你拍照那一刻 2# 泵正在正常运转，1# 泵处于备用状态。',
      detailLine: '2# 泵的整套门板灯钮 + 柜内 4 继电器完全是 1# 泵的复制粘贴。',
      layerTag: '二次 220V',
      box: [54, 52, 6, 6],
      linkedIds: ['vfd-in-drive2', 'vfd-in-relays-p2'],
      linkedKp: 'draw.vfd-pump-clone-law',
      tone: 'emerald',
    },
  ],
};

const RAW_VFD_INSIDE_SCENE: PhotoSceneMeta = {
  id: 'scene-vfd-inside',
  src: '/field-media/real-plant/05-screw-chw-vfd-inside.jpg',
  title: '螺杆冷冻泵变频柜 · 柜内实物剖析（2×ABB + 8×KA 克隆模组）',
  subtitle: '鼠标滑过每个真实元件立刻弹出作用，且左侧柜门与下方原理图同步高亮联动！',
  aspectRatio: '3 / 4',
  hotspots: [
    {
      id: 'vfd-in-drive1',
      code: 'VF1 (ABB)',
      name: '1# ABB ACS510/ACH510 变频器',
      oneLiner: '核心驱动大脑：吃进 380V 工频，按 DI1 启停和 AI1(0–10V) 变流调速驱动水泵省电。',
      detailLine: '按相似定律 P ∝ n³，频率降到 40Hz 功耗直降一半（51.2%）。底部控制端子 DI1/DI4/AI1/R2/R3 是必背重点。',
      layerTag: '强电 380V',
      box: [6, 1, 34, 38],
      linkedIds: ['vfd-door-p1-green', 'vfd-door-p1-red', 'vfd-in-relays-p1', 'schem-abb'],
      actionHint: '点我切换模拟 ABB 故障！',
      linkedKp: 'draw.vfd-pump-clone-law',
      tone: 'cobalt',
    },
    {
      id: 'vfd-in-drive2',
      code: 'VF2 (ABB)',
      name: '2# ABB 变频器（1# 的 100% 克隆）',
      oneLiner: '与左侧 1# 变频器逻辑完全一致，拍照当下正带 2# 泵运转。',
      detailLine: '机房里无论 2 泵柜、3 泵热水柜还是 4 泵离心冷冻柜，全都是把 1# 模组复制粘贴 N 遍！',
      layerTag: '强电 380V',
      box: [51, 1, 31, 37],
      linkedIds: ['vfd-door-p2-green', 'vfd-in-relays-p2'],
      linkedKp: 'draw.vfd-pump-clone-law',
      tone: 'cobalt',
    },
    {
      id: 'vfd-in-mccb',
      code: 'QF1 / QF2',
      name: '正泰塑壳断路器（主电源总闸）',
      oneLiner: '每台泵独立的 380V 三相总闸 + 短路过载保护；顶部进出线为标准国标“黄-绿-红”。',
      detailLine: '检修某台变频器前必须先拉下对应的 QF 并挂个人锁（LOTO），但切记：它不断掉 220V 二次控制电！',
      layerTag: '强电 380V',
      box: [39, 47, 16, 13],
      linkedIds: ['vfd-door-voltmeter', 'vfd-in-lugs'],
      linkedKp: 'draw.vfd-pump-clone-law',
      tone: 'amber',
    },
    {
      id: 'vfd-in-ct',
      code: 'TA1 / TA2',
      name: '穿心式电流互感器 (CT)',
      oneLiner: '把粗电缆里几十上百安的大电流按比例缩成 0–5A 小信号，安全送给门板电流表。',
      detailLine: '红线提醒：运行中的电流互感器二次侧绝不允许开路，否则会感应出致命高电压！',
      layerTag: '强电 380V',
      box: [20, 68, 12, 7],
      linkedIds: ['vfd-door-amp1'],
      linkedKp: 'draw.vfd-pump-clone-law',
      tone: 'cobalt',
    },
    {
      id: 'vfd-in-mcb',
      code: 'QF5',
      name: '二次控制微断 & 熔断器（保命关键！）',
      oneLiner: '全柜 220V 控制回路总开关！拆 ABB 25/27 故障端子前必须拉下它再验电！',
      detailLine: '新手最容易犯的触电事故就是只拉了主断路器 QF1，忘了拉它，结果碰 R2/R3 端子被 220V 异源电打到。',
      layerTag: '现场隐患',
      box: [33, 67, 9, 7],
      linkedIds: ['vfd-door-pwr', 'schem-qf5'],
      linkedKp: 'draw.vfd-pump-clone-law',
      tone: 'vermilion',
    },
    {
      id: 'vfd-in-relays-p1',
      code: '1# 4×KA',
      name: '1# 泵 4 只核心继电器（一通百通密码！）',
      oneLiner: '从左到右就是这 4 个兵：运行令 KA1、自动调速 KA13、运行反馈 KA2、故障闭锁 KA3！',
      detailLine: '看清这 4 只透明小方块的指示灯亮灭，3 秒就能分清故障出在门板按钮、继电器还是 ABB 变频器！',
      layerTag: '二次 220V',
      box: [42, 66, 10, 9],
      linkedIds: ['vfd-door-p1-sa', 'vfd-door-p1-green', 'vfd-door-p1-red', 'schem-ka1', 'schem-ka13', 'schem-ka2', 'schem-ka3'],
      linkedKp: 'draw.vfd-pump-clone-law',
      tone: 'emerald',
      labelPlacement: 'bottom',
    },
    {
      id: 'vfd-in-relays-p2',
      code: '2# 4×KA',
      name: '2# 泵 4 只克隆继电器',
      oneLiner: '2 泵 = 8 只、热水柜 3 泵 = 12 只、CAD 4 泵 = 16 只，全都是左面那 4 只的复制粘贴！',
      detailLine: '这就是“看懂 1 个回路，全机房变频柜瞬间透明”的秘密。',
      layerTag: '二次 220V',
      box: [52, 66, 10, 9],
      linkedIds: ['vfd-in-drive2', 'vfd-door-p2-green'],
      linkedKp: 'draw.vfd-pump-clone-law',
      tone: 'cobalt',
    },
    {
      id: 'vfd-in-lugs',
      code: '黄-红-绿 调相排',
      name: '底部水泵电机出线排（实拍抓到调相序！）',
      oneLiner: '看颜色！上面 MCCB 是“黄-绿-红”，到这里变成“黄-红-绿”——当年调试改水泵转向调的！',
      detailLine: '老手铁律：改变频水泵转向，只能对调变频器输出侧两相（或改参数），绝不能调输入侧 L1/L2/L3！',
      layerTag: '现场隐患',
      box: [27, 79, 18, 13],
      linkedIds: ['vfd-in-mccb', 'vfd-in-drive1'],
      linkedKp: 'draw.vfd-pump-clone-law',
      tone: 'amber',
    },
    {
      id: 'vfd-in-terminals',
      code: 'XT 端子排',
      name: '弱电与 BAS 对外交接端子排',
      oneLiner: '所有去往墙上 WebCTRL DDC 自控箱的 0–10V 调速、启停、反馈线全在这里汇合！',
      detailLine: '以后用万用表查“为什么自动不听 WebCTRL 调速”，直接把表笔搭在对应 0–10V 端子上 5 秒分清锅在谁。',
      layerTag: '弱电 24V/0-10V',
      box: [47, 77, 14, 7],
      linkedIds: ['schem-abb'],
      linkedKp: 'bas.ddc',
      tone: 'cobalt',
    },
  ],
};

const RAW_SOFT_INSIDE_SCENE: PhotoSceneMeta = {
  id: 'scene-soft-inside',
  src: '/field-media/real-plant/09-screw-cw-softstart-inside.jpg',
  title: '螺杆冷却泵软启柜 · 柜内实物 + 95A 电流流向 X 光透视',
  subtitle: '切换上方模式，直接看着 95A 红色动画电流如何绕开 NOKE 软启、走下方 KM1 与热继 FR！',
  aspectRatio: '3 / 4',
  hotspots: [
    {
      id: 'soft-in-noke1',
      code: 'NOKE 1#',
      name: '1# 上海诺克外置旁路软启动器（屏显 旁路 0A！）',
      oneLiner: '实拍 LCD 显示“旁路 | AC 403V | IA:0A IB:0A IC:0A”——不是坏了，95A 电流已经改走底下 KM1 了！',
      detailLine: '它只在启动前 10 秒用内部可控硅（SCR）把 6 倍冲击电流压到 3 倍；启动完立刻吸合 KM1 让可控硅彻底歇凉。',
      layerTag: '强电 380V',
      box: [18, 3, 23, 28],
      linkedIds: ['soft-in-km1', 'soft-in-fr1', 'soft-door-amp1'],
      linkedKp: 'motor.soft-starter-bypass',
      tone: 'cobalt',
    },
    {
      id: 'soft-in-noke2',
      code: 'NOKE 2#',
      name: '2# 软启动器（铭牌密码：Ie 90A / Ue 380V）',
      oneLiner: '实拍 LCD 写着“待机 | 399V | 限流起动 | Ie: 90A”——顺手暴露了 1# 泵 95A 略超额定！',
      detailLine: '看懂 2# 的铭牌参数，就能反推 1# 泵额定电流同样是 90A。',
      layerTag: '强电 380V',
      box: [55, 4, 22, 27],
      linkedIds: ['soft-door-amp2', 'soft-in-km2'],
      linkedKp: 'motor.soft-starter-bypass',
      tone: 'cobalt',
    },
    {
      id: 'soft-in-mccb',
      code: 'QF1 / QF2',
      name: '正泰主断路器（强电总闸门）',
      oneLiner: '380V 三相电源由此向下分别送往软启主回路与外置旁路接触器 KM1/KM2。',
      detailLine: '进出线保持国标黄-绿-红相序。',
      layerTag: '强电 380V',
      box: [26, 48, 24, 15],
      linkedIds: ['soft-door-volt'],
      linkedKp: 'motor.soft-starter-bypass',
      tone: 'amber',
    },
    {
      id: 'soft-in-relays',
      code: '仅 4 只 KA',
      name: '每泵只要 2 只中间继电器（比变频柜少一半！）',
      oneLiner: '软启动器只管全速启停、不用接 0–10V 调速，直接省掉 KA13 调速切源继电器！',
      detailLine: '2 台泵 × 2 只继电器 = 4 只，二次接线比隔壁 ABB 变频柜清爽一半。',
      layerTag: '二次 220V',
      box: [60, 54, 13, 9],
      linkedIds: ['soft-door-p1-green', 'soft-door-p1-sa'],
      linkedKp: 'motor.soft-starter-bypass',
      tone: 'emerald',
    },
    {
      id: 'soft-in-km1',
      code: 'KM1 旁路接触器',
      name: '1# 外置旁路交流接触器（0A 真相主角！）',
      oneLiner: '启动完它“啪”地吸合，把 95A 大电流抄近道绕过软启直奔电机，保护可控硅不烧炸！',
      detailLine: '如果 KM1 线圈烧坏未吸合，95A 电流长烤可控硅几分钟就会炸模块冒烟！',
      layerTag: '强电 380V',
      box: [34, 78, 10, 10],
      linkedIds: ['soft-in-noke1', 'soft-in-fr1', 'soft-door-amp1'],
      linkedKp: 'motor.soft-starter-bypass',
      tone: 'emerald',
    },
    {
      id: 'soft-in-fr1',
      code: 'FR1 热继',
      name: '1# 热过载继电器（旁路后的唯一守门员！）',
      oneLiner: '切旁路后软启“失明”读 0A，全靠紧贴 KM1 底下的它防止 95A 电机过载烧毁！',
      detailLine: '1# 泵当前跑 95A（超 Ie 90A），现场必须弯腰核对它上面的电流整定拨盘是不是被乱调了！',
      layerTag: '现场隐患',
      box: [35, 88, 9, 5],
      linkedIds: ['soft-in-km1', 'soft-door-amp1'],
      linkedKp: 'motor.soft-starter-bypass',
      tone: 'vermilion',
      labelPlacement: 'bottom',
    },
    {
      id: 'soft-in-km2',
      code: 'KM2 + FR2',
      name: '2# 泵外置旁路接触器 + 热继电器',
      oneLiner: '2# 冷却泵的旁路搭档，目前随 2# 泵处于待机断开状态。',
      detailLine: '和左侧 1# 泵完全对称克隆。',
      layerTag: '强电 380V',
      box: [47, 77, 10, 14],
      linkedIds: ['soft-in-noke2'],
      linkedKp: 'motor.soft-starter-bypass',
      tone: 'cobalt',
    },
  ],
};

const RAW_SOFT_DOOR_SCENE: PhotoSceneMeta = {
  id: 'scene-soft-door',
  src: '/field-media/real-plant/10-screw-cw-softstart-door.jpg',
  title: '螺杆冷却泵软启柜 · 门面实拍（抓出 2 个现场隐患！）',
  subtitle: '对照左侧柜内屏显 0A，看这里门表 95A 与手自动旋钮位置。',
  aspectRatio: '3 / 4',
  hotspots: [
    {
      id: 'soft-door-volt',
      code: 'PV ~400V',
      name: '柜门电压表（实测 ~400V）',
      oneLiner: '与柜内软启屏幕 403V 相互印证，略高于标准 380V（+5–6%，在国标允许范围内）。',
      detailLine: '进机房看门板先扫电压表和黄灯，3 秒确认柜子已带电。',
      layerTag: '强电 380V',
      box: [3, 2, 22, 17],
      linkedIds: ['soft-in-mccb'],
      linkedKp: 'motor.soft-starter-bypass',
      tone: 'cobalt',
    },
    {
      id: 'soft-door-amp1',
      code: '隐患1：~95A!',
      name: '1# 冷却泵电流表（200/5A 实测 ~95A > Ie 90A！）',
      oneLiner: '外接总出线 CT 实测 95A（破案柜内 0A）；同时已超额定 90A 约 5.6%，须查出口阀开度与三相平衡！',
      detailLine: '离心水泵出口阀开得太满会导致流量过大、扬程偏低、电机超流；离场前应钳测三相并检查 FR1 整定值。',
      layerTag: '现场隐患',
      box: [36, 1, 22, 17],
      linkedIds: ['soft-in-noke1', 'soft-in-km1', 'soft-in-fr1'],
      linkedKp: 'motor.soft-starter-bypass',
      tone: 'vermilion',
    },
    {
      id: 'soft-door-amp2',
      code: 'PA2 (0A)',
      name: '2# 冷却泵电流表（0A 待机）',
      oneLiner: '2# 泵停机备战中，对应柜内右机“待机”。',
      detailLine: '两台冷却泵一用一备轮换运行。',
      layerTag: '强电 380V',
      box: [71, 1, 24, 16],
      linkedIds: ['soft-in-noke2'],
      linkedKp: 'motor.soft-starter-bypass',
      tone: 'cobalt',
    },
    {
      id: 'soft-door-p1-green',
      code: '1# 运行绿灯',
      name: '1# 螺杆冷却启 运行指示灯',
      oneLiner: '亮着说明 1# 泵正由外置旁路 KM1 带载全速运行中。',
      detailLine: '绿灯 + 门表 95A + 柜内屏显“旁路 0A”三位一体完全逻辑自洽。',
      layerTag: '二次 220V',
      box: [9, 43, 10, 10],
      linkedIds: ['soft-in-relays', 'soft-in-km1'],
      linkedKp: 'motor.soft-starter-bypass',
      tone: 'emerald',
    },
    {
      id: 'soft-door-p1-sa',
      code: '隐患2：手动位!',
      name: '1# 手/停/自旋钮（停留在“手动”位！）',
      oneLiner: '危险提醒：打在手动位时 WebCTRL 无法自动停这台泵！修完离场若忘切回自动会彻夜空转！',
      detailLine: '老手离场前的铁律检查之一：把每一排机柜门上的手自动旋钮扫一遍确认归位。',
      layerTag: '现场隐患',
      box: [23, 68, 10, 11],
      linkedIds: ['soft-in-relays'],
      linkedKp: 'motor.soft-starter-bypass',
      tone: 'amber',
    },
  ],
};

const RAW_WEBCTRL_MAIN_SCENE: PhotoSceneMeta = {
  id: 'scene-bas-main',
  src: '/field-media/real-plant/11-webctrl-pid-main.jpg',
  title: '开利 WebCTRL 水系统总流程图（冷站中枢神经）',
  subtitle: '悬停或点击主机、水泵与右上角参数区，秒懂冷站群控怎么指挥下面全部配电柜。',
  aspectRatio: '3 / 4',
  hotspots: [
    {
      id: 'bas-main-chillers',
      code: '3×19XR 离心机',
      name: '1#–3# 开利 19XR 离心式冷水机组',
      oneLiner: '高负荷主力大机，满载能效极高，但最怕低负荷喘振（Surge）！',
      detailLine: '所以群控设定低负荷时会自动停掉离心机，切换给旁边的 30XW 螺杆机扛轻载。',
      layerTag: 'BAS 监控',
      box: [18, 25, 21, 23],
      linkedIds: ['bas-main-screw'],
      linkedKp: 'chiller.centrifugal-maglev',
      tone: 'cobalt',
    },
    {
      id: 'bas-main-screw',
      code: '1×30XW 螺杆机',
      name: '4# 开利 30XW 螺杆式冷水机组',
      oneLiner: '低负荷/夜间/过渡季小机，专门替离心机兜底防喘振。',
      detailLine: '你前面拍的“螺杆冷冻泵变频柜”和“螺杆冷却泵软启柜”就是专门伺候这台机器的！',
      layerTag: 'BAS 监控',
      box: [59, 39, 16, 8],
      linkedIds: ['bas-main-chillers'],
      linkedKp: 'bas.chiller-plant-webctrl',
      tone: 'emerald',
    },
    {
      id: 'bas-main-pumps',
      code: '1–4# 冷冻泵',
      name: '离心冷冻泵组（实时 0.1–0.4Hz 正常零漂）',
      oneLiner: '屏幕里每个蓝水泵，对应的就是你拍的 55kW ABB 变频柜发回来的 AO1 频率信号！',
      detailLine: '停机时显示 0.1–0.4Hz 是模拟量通道微弱零漂，不是水泵偷转。',
      layerTag: 'BAS 监控',
      box: [43, 27, 12, 21],
      linkedIds: ['bas-ov-chwp'],
      linkedKp: 'bas.chiller-plant-webctrl',
      tone: 'cobalt',
    },
    {
      id: 'bas-main-staging',
      code: '90% / 55%',
      name: '自动加减载门槛（加机 90%/1min · 减机 55%/10min）',
      oneLiner: '负载冲到 90% 撑 1 分钟就加机防冷量不够；降到 55% 稳 10 分钟才减机防频繁启停！',
      detailLine: '加机快、减机慢（不对称延时）是商业冷站防止压缩机“震荡打摆子”的经典策略。',
      layerTag: 'BAS 监控',
      box: [67, 22, 15, 7],
      linkedIds: ['bas-main-timers'],
      linkedKp: 'bas.chiller-plant-webctrl',
      tone: 'amber',
    },
    {
      id: 'bas-main-timers',
      code: '300s / 360s',
      name: '停机保命倒计时（泵 300s · 阀 360s）',
      oneLiner: '停冷机后泵多跑 300 秒抽余冷防冻管；阀门刻意晚关 60 秒等水静防水锤爆管！',
      detailLine: '拉动下面“停机时序滑块”亲眼体验这 60 秒生命差！',
      layerTag: 'BAS 监控',
      box: [67, 30, 15, 5],
      linkedIds: ['bas-ov-fault-v1'],
      linkedKp: 'bas.chiller-plant-webctrl',
      tone: 'emerald',
    },
  ],
};

const RAW_WEBCTRL_OVERRIDE_SCENE: PhotoSceneMeta = {
  id: 'scene-bas-override',
  src: '/field-media/real-plant/01-webctrl-override.jpg',
  title: '开利 WebCTRL 单点强制页（现场抓到真蝶阀故障！）',
  subtitle: '直接点击中央闪烁红框区域，现场破案“1#冷冻阀 100% 指令 / 0% 反馈”。',
  aspectRatio: '4 / 3',
  hotspots: [
    {
      id: 'bas-ov-weather',
      code: 'WB 22.8°C',
      name: '室外干/湿球气象站（25.7°C / 71.3% RH / 湿球 22.8°C）',
      oneLiner: '湿球温度 22.8°C 是冷却塔出水的物理极限下限（逼近度正常约 3–5°C）。',
      detailLine: '夏天高湿天气如果发现冷却水降不下来，先看湿球温度再怀疑冷却塔坏了。',
      layerTag: 'BAS 监控',
      box: [4, 19, 11, 5],
      linkedIds: ['bas-ov-towers'],
      linkedKp: 'bas.pumps-towers',
      tone: 'cobalt',
    },
    {
      id: 'bas-ov-chwp',
      code: '6 台冷冻泵',
      name: '冷冻泵组单点控制（45Hz 预设 / 0.1–0.4Hz 零漂）',
      oneLiner: '全部显示绿色“自动”说明柜门 SA 旋钮在自动位、WebCTRL 拿到了控制权。',
      detailLine: '一旦某台泵柜门旋钮被人打回“手动”，这里立刻失去自动控制。',
      layerTag: 'BAS 监控',
      box: [4, 25, 36, 11],
      linkedIds: ['bas-main-pumps'],
      linkedKp: 'bas.chiller-plant-webctrl',
      tone: 'cobalt',
    },
    {
      id: 'bas-ov-towers',
      code: '7 台冷却塔',
      name: '7 台冷却塔风机单点控制区',
      oneLiner: '把冷却水从冷机带出来的热量排到大气中，和湿球温度强联动。',
      detailLine: '下次进机房记得补拍冷却塔风机控制柜与集水盘补水浮球阀。',
      layerTag: 'BAS 监控',
      box: [6, 49, 35, 13],
      linkedIds: ['bas-ov-weather'],
      linkedKp: 'bas.pumps-towers',
      tone: 'emerald',
    },
    {
      id: 'bas-ov-fault-v1',
      code: '真故障：100%→0%!',
      name: '1# 冷冻阀命令 100.0% 但反馈 0% Open（4# 阀 On→关闭）',
      oneLiner: '抓到元凶！开到位反馈回不来，WebCTRL 联锁第一步就卡死，整台冷机拒启！',
      detailLine: '现场 3 秒劈开法：先去水管旁看蝶阀机械指针——阀真开了查执行器开到位微动开关/反馈线；阀没动查 24V 供电、手动离合杆或阀板卡死！',
      layerTag: '现场隐患',
      box: [42, 26, 24, 10],
      linkedIds: ['bas-main-timers'],
      linkedKp: 'bas.chiller-plant-webctrl',
      tone: 'vermilion',
    },
    {
      id: 'bas-ov-bypass',
      code: '压差旁通阀',
      name: '冷冻总管电动压差旁通阀',
      oneLiner: '当末端阀门大量关小、水泵已降到最低频时，靠它打开旁通保护冷机蒸发器不缺水结冰！',
      detailLine: '受供回水总管 ΔP 压差变送器（4–20mA）闭环控制。',
      layerTag: 'BAS 监控',
      box: [42, 48, 14, 9],
      linkedIds: ['bas-ov-chwp'],
      linkedKp: 'chiller.hydronics-flow',
      tone: 'amber',
    },
  ],
};

export interface QuestStep {
  id: string;
  label: string;
  enLabel?: string;
  sceneTab: 'vfd-twin' | 'soft-xray' | 'webctrl-screen';
  targetHotspotId?: string;
}

export interface QuestMission {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  enBadge?: string;
  enTitle?: string;
  enSubtitle?: string;
  sceneTab: 'vfd-twin' | 'soft-xray' | 'webctrl-screen';
  steps: QuestStep[];
}

const RAW_PLANT_QUESTS: QuestMission[] = [
  {
    id: 'q1-anatomy',
    badge: '第 1 关',
    title: '变频柜“摸骨认物”',
    subtitle: '像玩游戏探图一样，在你的柜门和柜内实拍照片上逐个点亮 6 大核心基础件',
    sceneTab: 'vfd-twin',
    steps: [
      { id: 'q1-sa', label: '在柜门图上点一下 1# 手自动旋钮 SA1', sceneTab: 'vfd-twin', targetHotspotId: 'vfd-door-p1-sa' },
      { id: 'q1-mccb', label: '在柜内图上找出主断路器 QF1/QF2', sceneTab: 'vfd-twin', targetHotspotId: 'vfd-in-mccb' },
      { id: 'q1-vfd', label: '在柜内图上点中 1# ABB 变频器', sceneTab: 'vfd-twin', targetHotspotId: 'vfd-in-drive1' },
      { id: 'q1-ka', label: '在柜内图上点中 1# 泵 4 只继电器 (KA1/13/2/3)', sceneTab: 'vfd-twin', targetHotspotId: 'vfd-in-relays-p1' },
      { id: 'q1-mcb', label: '点中保命关键：二次控制空开 QF5 (防 220V 异源电)', sceneTab: 'vfd-twin', targetHotspotId: 'vfd-in-mcb' },
      { id: 'q1-lugs', label: '找出底部“黄-红-绿”调相序电机出线排', sceneTab: 'vfd-twin', targetHotspotId: 'vfd-in-lugs' },
    ],
  },
  {
    id: 'q2-circuit',
    badge: '第 2 关',
    title: '点亮第一条动态二次回路',
    subtitle: '亲手拨旋钮、按启动、注故障，看柜门灯 × 柜内继电器 × 下方矢量电流同步联动',
    sceneTab: 'vfd-twin',
    steps: [
      { id: 'q2-hand', label: '把 SA1 拨到「手动」并在门板图上按绿钮 SB2 看自锁亮灯', sceneTab: 'vfd-twin', targetHotspotId: 'vfd-door-p1-sb2' },
      { id: 'q2-auto', label: '把 SA1 切回「自动」观察 KA13 吸合与 DI4 接管 0–10V 调速', sceneTab: 'vfd-twin', targetHotspotId: 'vfd-door-p1-sa' },
      { id: 'q2-fault', label: '注入一次 ABB 故障，亲眼看 KA3 常闭点硬切断 KA1！', sceneTab: 'vfd-twin', targetHotspotId: 'vfd-door-p1-red' },
    ],
  },
  {
    id: 'q3-soft',
    badge: '第 3 关',
    title: '破解“软启 0A vs 门表 95A”悬案',
    subtitle: '开启 X 光电流透视，追踪 95A 电流流向并抓出软启门面藏着的 2 个实拍隐患',
    sceneTab: 'soft-xray',
    steps: [
      { id: 'q3-noke', label: '点中软启柜内图 1# NOKE 屏显（旁路 0A）', sceneTab: 'soft-xray', targetHotspotId: 'soft-in-noke1' },
      { id: 'q3-km1', label: '点中下方外置旁路接触器 KM1 和热继电器 FR1', sceneTab: 'soft-xray', targetHotspotId: 'soft-in-km1' },
      { id: 'q3-amp', label: '在门面图上抓出隐患 1：电流表 ~95A（超额定 Ie 90A）', sceneTab: 'soft-xray', targetHotspotId: 'soft-door-amp1' },
      { id: 'q3-sa', label: '在门面图上抓出隐患 2：1# 旋钮停留在“手动”位', sceneTab: 'soft-xray', targetHotspotId: 'soft-door-p1-sa' },
    ],
  },
  {
    id: 'q4-bas',
    badge: '第 4 关',
    title: 'WebCTRL 冷站巡检抓虫',
    subtitle: '在监控大屏实拍上确认 300s/360s 保命时序，一指抓出 1# 假死电动蝶阀',
    sceneTab: 'webctrl-screen',
    steps: [
      { id: 'q4-timers', label: '在总流程图上点中 300s/360s 停机倒计时参数', sceneTab: 'webctrl-screen', targetHotspotId: 'bas-main-timers' },
      { id: 'q4-valve', label: '在单点页上点中闪烁红框“1#冷冻阀 100%→0% Open”真故障', sceneTab: 'webctrl-screen', targetHotspotId: 'bas-ov-fault-v1' },
    ],
  },
];

const SCENE_EN: Record<string, [string, string]> = {
  'scene-vfd-door': ['CHW Screw Pump VFD Panel · Door Controls (Live Clickable!)', 'Hover any meter, lamp, or switch; click SA1 or SB2/SB1 to drive the real panel relays and schematic below.'],
  'scene-vfd-inside': ['CHW Screw Pump VFD Panel · Inside Layout (2× ABB + 8× KA Clone)', 'Hover components to inspect and simultaneously highlight the door indicator and schematic link.'],
  'scene-soft-inside': ['CW Screw Pump Soft-Starter Panel · Inside + 95 A X-Ray Current', 'Switch operating modes above to watch 95 A bypass NOKE and run straight through KM1 and FR1.'],
  'scene-soft-door': ['CW Screw Pump Soft-Starter Panel · Door View (2 Site Hazards!)', 'Compare internal 0 A LCD readout against 95 A door ammeter and the HOA switch left in Hand.'],
  'scene-bas-main': ['Carrier WebCTRL Plant Flow Graphic (Chiller Control Brain)', 'Inspect the 19XR + 30XW staging strategy and 300s/360s shutdown overrun timers.'],
  'scene-bas-override': ['Carrier WebCTRL Override Screen (Live Valve Fault Caught!)', 'Click the flashing red fault box to diagnose Pump-1 Valve 100% command / 0% feedback.'],
};

const HOTSPOT_EN: Record<string, { code: string; name: string; one: string; detail: string; layer: string; hint?: string }> = {
  'vfd-door-fans': { code: 'Louvres', name: 'Dual Cabinet Exhaust Fans', one: 'Forced cooling for both ABB VSDs—runs whenever either pump relay closes.', detail: 'Parallel KA1 ∥ KA4 NO contacts feed FU3. Blocked filter mats trigger VFD over-temp trips.', layer: '230V Ctrl' },
  'vfd-door-voltmeter': { code: 'PV (V)', name: '3-Phase Incoming Voltmeter', one: 'Shows 380–400 V incoming bus voltage via FU1/FU2 instrument fuses.', detail: 'Zero volts points to main incomer tripped or blown FU1/FU2 potential fuses.', layer: '400V Power' },
  'vfd-door-amp1': { code: 'PA1 (A)', name: 'Pump 1 Door Ammeter (CT)', one: 'Reads real Pump 1 motor current via core-balance CT TA1.', detail: 'VFD speed cuts follow affinity cube law; 0 A only proves stopped motor, not zero bus voltage.', layer: '400V Power' },
  'vfd-door-pwr': { code: 'HL0', name: 'Amber Control Power Lamp', one: 'Lit = 230/220 V secondary control bus (QF5 → FU4) is LIVE!', detail: 'Stays lit even after opening Pump 1 main MCCB QF1—warning that ABB terminals 25/27 remain live!', layer: '230V Ctrl' },
  'vfd-door-p1-green': { code: 'P1 Run', name: 'Pump 1 Run Lamp (Green)', one: 'Lit = ABB Relay 2 (R2C/R2A) closed KA2—drive is truly outputting Hz.', detail: 'Driven by VSD run feedback via KA2, not directly wired off the start button.', layer: '230V Ctrl' },
  'vfd-door-p1-red': { code: 'P1 Fault', name: 'Pump 1 Trip Lamp (Red)', one: 'Lit = ABB R3C/R3A (25/27) energized KA3 fault lockout, dropping KA1!', detail: 'Click to toggle a simulated VSD fault and watch KA3 NC break KA1 in the schematic below.', layer: 'Site Hazard', hint: 'Click to inject/reset VSD fault!' },
  'vfd-door-p1-sb2': { code: 'SB2 Start', name: 'Pump 1 Hand Start (NO)', one: 'When SA1 is in HAND, pressing SB2 pulls in KA1 and latches via KA1 NO.', detail: 'Select HAND on SA1 then click SB2 to watch the real 3-wire latch hold.', layer: 'Door Gear', hint: 'Click to press SB2 Start!' },
  'vfd-door-p1-sb1': { code: 'SB1 Stop', name: 'Pump 1 Hand Stop (NC)', one: 'Drops KA1 latch coil immediately for controlled VSD decel stop.', detail: 'Wired in series ahead of the Hand branch.', layer: 'Door Gear', hint: 'Click to press SB1 Stop!' },
  'vfd-door-p1-sa': { code: 'SA1 HOA', name: 'Pump 1 Hand / Off / Auto Selector', one: 'Selects control authority: HAND = door buttons; AUTO = KA13 hands speed to WebCTRL.', detail: 'Click to cycle HAND → OFF → AUTO and watch KA13 & schematic swap instantly.', layer: 'Door Gear', hint: 'Click to toggle SA1 HOA!' },
  'vfd-door-p2-green': { code: 'P2 Run', name: 'Pump 2 Run Lamp (Lit on Site)', one: 'Pump 2 was actively carrying plant duty when this photo was snapped.', detail: 'Pump 2 door and 4-relay control rack is an exact mirror clone of Pump 1.', layer: '230V Ctrl' },
  'vfd-in-drive1': { code: 'VF1 (ABB)', name: 'Pump 1 ABB ACS510/ACH510 VSD', one: 'Takes 3-phase mains and drives motor via DI1 run and AI1 (0–10 V) speed ref.', detail: 'By affinity law P ∝ n³, 40 Hz cuts shaft power by ~49%. Memorize DI1/DI4/AI1/R2/R3.', layer: '400V Power', hint: 'Click to toggle VSD fault!' },
  'vfd-in-drive2': { code: 'VF2 (ABB)', name: 'Pump 2 ABB VSD (100% Clone)', one: 'Identical control architecture to VF1, actively running Pump 2 here.', detail: '2-pump, 3-pump, or 4-pump panels just clone the exact same 1-pump 4-relay cell.', layer: '400V Power' },
  'vfd-in-mccb': { code: 'QF1 / QF2', name: 'CHINT Main Power MCCBs', one: 'Individual 3-phase isolators and short-circuit/overload protection.', detail: 'LOTO QF before drive work—but remember it does NOT kill the separate 230/220 V control supply!', layer: '400V Power' },
  'vfd-in-ct': { code: 'TA1 / TA2', name: 'Toroidal Current Transformers', one: 'Steps heavy pump amps down to 0–5 A secondary signal for door ammeters.', detail: 'NEVER open-circuit a live CT secondary—it develops lethal high peak voltage.', layer: '400V Power' },
  'vfd-in-mcb': { code: 'QF5', name: 'Control Circuit MCB & Fuse (Critical!)', one: 'Master isolator for the separate control supply—must be isolated and proved before touching R2/R3!', detail: 'Top rookie trap: locking off QF1 leaves lethal 230/220 V sitting on ABB terminals 25/27.', layer: 'Site Hazard' },
  'vfd-in-relays-p1': { code: 'P1 4×KA', name: 'Pump 1 Core 4 Relays (The Master Code)', one: 'Left to right: KA1 (Run), KA13 (Auto speed), KA2 (Run FB), KA3 (Fault lockout).', detail: 'Reading these four LEDs splits door button, relay, and VSD faults in 3 seconds.', layer: '230V Ctrl' },
  'vfd-in-relays-p2': { code: 'P2 4×KA', name: 'Pump 2 Cloned 4 Relays', one: '2 pumps = 8 relays, 3 = 12, 4 = 16—every bay clones the exact same 4-relay blueprint.', detail: 'Understand one pump cell and the whole chiller plant panel unlocks.', layer: '230V Ctrl' },
  'vfd-in-lugs': { code: 'Phase Swap', name: 'Bottom Output Lugs (Phases Swapped!)', one: 'Notice Yellow-Green-Red above vs Yellow-Red-Green out—rotation was reversed during commissioning.', detail: 'Golden rule: reverse a VSD pump by swapping two OUTPUT phases (U/V/W), never incoming mains.', layer: 'Site Hazard' },
  'vfd-in-terminals': { code: 'XT Term', name: 'BMS / Weak-Signal Terminal Strip', one: 'Interface strip carrying DI start, DO feedback, and 0–10 V AI speed lines to WebCTRL.', detail: 'Probe 0–10 V DC right here to split a dead DDC AO from a VSD parameter issue in 5 seconds.', layer: '24V / 0–10V' },
  'soft-in-noke1': { code: 'NOKE 1#', name: 'Pump 1 External-Bypass Soft Starter (0 A on LCD!)', one: 'Real LCD reads "BYPASS | 403 V | IA:0A IB:0A IC:0A"—normal because 95 A bypasses through KM1!', detail: 'SCRs ramp current for 10 s on start, then close KM1 to keep thyristors cool.', layer: '400V Power' },
  'soft-in-noke2': { code: 'NOKE 2#', name: 'Pump 2 Soft Starter (Nameplate Ie 90 A)', one: 'Standby screen exposes Pump 1 & 2 rated motor current: Ie = 90 A at 380/400 V.', detail: 'Proves the 95 A running on Pump 1 is slightly over nameplate.', layer: '400V Power' },
  'soft-in-mccb': { code: 'QF1 / QF2', name: 'Main 3-Phase MCCBs', one: 'Feeds both soft-starter SCR stack and external bypass contactors KM1/KM2.', detail: 'Verify phase colour sequence before re-lugging any MCCB.', layer: '400V Power' },
  'soft-in-relays': { code: '4×KA Only', name: '2 Relays Per Pump (Half of VFD Panel)', one: 'No 0–10 V speed selection needed, so KA13 is eliminated cleanly.', detail: '2 pumps × 2 relays = 4 relays total.', layer: '230V Ctrl' },
  'soft-in-km1': { code: 'KM1 Bypass', name: 'Pump 1 External Bypass Contactor (0 A Secret!)', one: 'Pulls in after ramp-up to shunt 95 A straight around the soft starter SCRs.', detail: 'If KM1 fails to close, steady 95 A cooks the SCR heatsink inside minutes.', layer: '400V Power' },
  'soft-in-fr1': { code: 'FR1 O/L', name: 'Pump 1 Thermal Overload (Sole Guard in Bypass!)', one: 'Once bypassed, the soft starter reads 0 A—FR1 below KM1 is the motor’s only overload protection!', detail: 'With Pump 1 pulling 95 A (> 90 A Ie), inspect FR1 dial setting and 3-phase balance.', layer: 'Site Hazard' },
  'soft-in-km2': { code: 'KM2 + FR2', name: 'Pump 2 Bypass Contactor & Overload', one: 'Mirror bypass hardware for standby Pump 2.', detail: 'Currently open while Pump 2 sits in standby.', layer: '400V Power' },
  'soft-door-volt': { code: 'PV ~400V', name: 'Door Voltmeter (~400 V)', one: 'Matches internal 403 V LCD readout.', detail: 'Quick door check before racking cabinet handles.', layer: '400V Power' },
  'soft-door-amp1': { code: 'Hazard 1: 95A!', name: 'Pump 1 Ammeter (200/5 CT reads ~95 A > 90 A Ie!)', one: 'External CT measures true 95 A motor draw while starter LCD shows 0 A—and flags slight over-amp!', detail: 'Throttle-check discharge valve opening and clamp all three phases before leaving site.', layer: 'Site Hazard' },
  'soft-door-amp2': { code: 'PA2 (0A)', name: 'Pump 2 Ammeter (0 A Standby)', one: 'Matches standby status on Starter #2.', detail: 'Duty/standby lead-lag pumps.', layer: '400V Power' },
  'soft-door-p1-green': { code: 'P1 Run', name: 'Pump 1 Run Lamp (Green)', one: 'Lit = Pump 1 running full speed across bypass KM1.', detail: 'Green lamp + 95 A door dial + 0 A LCD bypass readout all agree physically.', layer: '230V Ctrl' },
  'soft-door-p1-sa': { code: 'Hazard 2: HAND!', name: 'Pump 1 Selector Left in HAND!', one: 'Site trap: left in HAND, WebCTRL cannot stop this pump overnight when chillers shut off!', detail: 'Golden pre-departure habit: sweep every HOA selector back to AUTO.', layer: 'Site Hazard' },
  'bas-main-chillers': { code: '3×19XR Cent', name: 'No. 1–3 Carrier 19XR Centrifugal Chillers', one: 'High-efficiency heavy-load workhorses—vulnerable to surge at low load.', detail: 'Staging logic swaps to the smaller 30XW screw chiller on light/night loads.', layer: 'BMS' },
  'bas-main-screw': { code: '1×30XW Screw', name: 'No. 4 Carrier 30XW Screw Chiller', one: 'Low-load / night-duty chiller protecting centrifugals from surge.', detail: 'Served directly by the CHW VFD and CW soft-starter panels you just inspected!', layer: 'BMS' },
  'bas-main-pumps': { code: '1–4# CHWP', name: 'CHW Pump Group (0.1–0.4 Hz Zero Drift)', one: 'Each graphic pump tracks AO1/run feedback from those 55 kW ABB VSD panels.', detail: 'Tiny 0.1–0.4 Hz when OFF is normal analog input zero drift, not spinning shafts.', layer: 'BMS' },
  'bas-main-staging': { code: '90% / 55%', name: 'Asymmetric Stage Up/Down Thresholds', one: 'Stages UP fast (90% / 1 min) to hold cooling; stages DOWN slow (55% / 10 min) to stop hunting.', detail: 'Asymmetric timers prevent chillers cycling on/off across brief load ripples.', layer: 'BMS' },
  'bas-main-timers': { code: '300s / 360s', name: 'Protective Overrun Timers (Pump 300s · Valve 360s)', one: 'Pump runs 300 s after stop to flush evaporator cold; valve closes 60 s later to stop water hammer.', detail: 'Scrub the shutdown slider below to watch the 60 s dead-head safety window.', layer: 'BMS' },
  'bas-ov-weather': { code: 'WB 22.8°C', name: 'Outdoor Weather Station (25.7 °C DB / 71.3% RH / 22.8 °C WB)', one: 'Outdoor wet-bulb sets the physical cooling floor for every cooling tower.', detail: 'Check WB before blaming cooling towers on humid afternoons.', layer: 'BMS' },
  'bas-ov-chwp': { code: '6× CHWPs', name: 'CHW Pump Point Overrides (45 Hz Setpoint)', one: 'Green AUTO badges confirm panel HOA switches are handed over to WebCTRL.', detail: 'Switching any door HOA to HAND locks WebCTRL out immediately.', layer: 'BMS' },
  'bas-ov-towers': { code: '7× Towers', name: '7 Cooling Tower Fan Points', one: 'Rejects total chiller heat into ambient air against wet-bulb temp.', detail: 'Next plant visit: log tower VSD panels and basin make-up float valves.', layer: 'BMS' },
  'bas-ov-fault-v1': { code: 'FAULT: 100%→0%!', name: 'CHW Valve #1: 100% Command / 0% Open Feedback!', one: 'Culprit caught! Missing end-switch proof blocks WebCTRL chiller start interlock!', detail: '3-second split at the pipe: pointer open = end-switch/wiring fault; pointer shut = 24 V power, clutch, or seized shaft.', layer: 'Site Hazard' },
  'bas-ov-bypass': { code: 'dP Bypass', name: 'CHW Header Modulating dP Bypass Valve', one: 'Protects evaporator minimum water flow when terminal 2-port valves close down.', detail: 'Controlled closed-loop from header 4–20 mA ΔP transmitter.', layer: 'BMS' },
};

const QUEST_EN: Record<string, { badge: string; title: string; subtitle: string; steps: Record<string, string> }> = {
  'q1-anatomy': {
    badge: 'Mission 1',
    title: 'VSD Cabinet Anatomy Hunt',
    subtitle: 'Tap and identify the 6 core hardware groups across the real door & interior photos.',
    steps: {
      'q1-sa': 'Click Selector Switch SA1 on the cabinet door photo',
      'q1-mccb': 'Click Main MCCBs QF1/QF2 inside the panel photo',
      'q1-vfd': 'Click Pump 1 ABB VSD inside the panel photo',
      'q1-ka': 'Click Pump 1 4-Relay Bank (KA1/13/2/3)',
      'q1-mcb': 'Click Critical Isolator QF5 (separate 230/220 V control rail!)',
      'q1-lugs': 'Click bottom Yellow-Red-Green swapped output motor lugs',
    },
  },
  'q2-circuit': {
    badge: 'Mission 2',
    title: 'Energize the Live Secondary Loop',
    subtitle: 'Toggle switches, start Pump 1, and inject a VSD fault to watch door lamps, relays, and CAD wires sync.',
    steps: {
      'q2-hand': 'Set SA1 to HAND and press green SB2 on the door to latch KA1',
      'q2-auto': 'Switch SA1 to AUTO to energize KA13 and hand speed control to WebCTRL AI1',
      'q2-fault': 'Inject an ABB fault to watch KA3 NC drop KA1 immediately!',
    },
  },
  'q3-soft': {
    badge: 'Mission 3',
    title: 'Solve "0 A Starter vs 95 A Door Gauge"',
    subtitle: 'Enable current X-ray mode and catch both real hazards snapped on site.',
    steps: {
      'q3-noke': 'Click NOKE #1 LCD showing "BYPASS 0 A" inside the panel',
      'q3-km1': 'Click bypass contactor KM1 and overload relay FR1 below it',
      'q3-amp': 'Catch Hazard 1 on the door: 95 A ammeter (> 90 A Ie nameplate)',
      'q3-sa': 'Catch Hazard 2 on the door: selector left in HAND',
    },
  },
  'q4-bas': {
    badge: 'Mission 4',
    title: 'WebCTRL Chiller Plant Triage',
    subtitle: 'Confirm the 300s/360s overrun timers and pinpoint the dead butterfly valve.',
    steps: {
      'q4-timers': 'Click the 300s/360s pump/valve overrun box on the plant flow page',
      'q4-valve': 'Click the flashing "1# CHW Valve 100%→0% Open" fault on the override page',
    },
  },
};

function enrichScene(scene: PhotoSceneMeta): PhotoSceneMeta {
  const [enTitle, enSubtitle] = SCENE_EN[scene.id] ?? [scene.title, scene.subtitle];
  return {
    ...scene,
    enTitle,
    enSubtitle,
    hotspots: scene.hotspots.map((h) => {
      const e = HOTSPOT_EN[h.id];
      return e
        ? { ...h, enCode: e.code, enName: e.name, enOneLiner: e.one, enDetailLine: e.detail, enLayerTag: e.layer, enActionHint: e.hint }
        : h;
    }),
  };
}

export const VFD_DOOR_SCENE: PhotoSceneMeta = enrichScene(RAW_VFD_DOOR_SCENE);
export const VFD_INSIDE_SCENE: PhotoSceneMeta = enrichScene(RAW_VFD_INSIDE_SCENE);
export const SOFT_INSIDE_SCENE: PhotoSceneMeta = enrichScene(RAW_SOFT_INSIDE_SCENE);
export const SOFT_DOOR_SCENE: PhotoSceneMeta = enrichScene(RAW_SOFT_DOOR_SCENE);
export const WEBCTRL_MAIN_SCENE: PhotoSceneMeta = enrichScene(RAW_WEBCTRL_MAIN_SCENE);
export const WEBCTRL_OVERRIDE_SCENE: PhotoSceneMeta = enrichScene(RAW_WEBCTRL_OVERRIDE_SCENE);

export const PLANT_QUESTS: QuestMission[] = RAW_PLANT_QUESTS.map((q) => {
  const e = QUEST_EN[q.id];
  return e
    ? {
        ...q,
        enBadge: e.badge,
        enTitle: e.title,
        enSubtitle: e.subtitle,
        steps: q.steps.map((s) => ({ ...s, enLabel: e.steps[s.id] ?? s.label })),
      }
    : q;
});
