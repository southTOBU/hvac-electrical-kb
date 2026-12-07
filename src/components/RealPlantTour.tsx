import React, { useEffect, useMemo, useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import * as Slider from '@radix-ui/react-slider';
import NumberFlow from '@number-flow/react';
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';
import {
  AlertTriangle,
  Award,
  Camera,
  CheckCircle2,
  Compass,
  Cpu,
  Eye,
  FolderTree,
  Gauge,
  Layers,
  Power,
  RotateCcw,
  ShieldAlert,
  Sliders,
  Sparkles,
  Timer,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import {
  AnimatedWireOverlay,
  InteractivePhotoStage,
  LivePhotoLampGlow,
} from './InteractivePhotoStage';
import { LiveVfdSchematicSvg } from './LiveVfdSchematicSvg';
import {
  PhotoHotspot,
  PLANT_QUESTS,
  SOFT_DOOR_SCENE,
  SOFT_INSIDE_SCENE,
  VFD_DOOR_SCENE,
  VFD_INSIDE_SCENE,
  WEBCTRL_MAIN_SCENE,
  WEBCTRL_OVERRIDE_SCENE,
} from '../data/realPlantHotspots';

interface RealPlantTourProps {
  onOpenKp: (kpId: string) => void;
}

interface GalleryPhoto {
  id: string;
  src: string;
  title: string;
  factTag: string;
  veteranNote: string;
  linkedKp: string;
}

const ALL_11_PHOTOS: GalleryPhoto[] = [
  {
    id: 'p11',
    src: '/field-media/real-plant/11-webctrl-pid-main.jpg',
    title: '01 · WebCTRL 冷站总流程图（3×19XR + 1×30XW）',
    factTag: '实测：加机 90%/1min · 减机 55%/10min · 泵 300s · 阀 360s',
    veteranNote: '低负荷切 30XW 螺杆防 19XR 喘振；阀必比泵晚关 60s 防水锤。',
    linkedKp: 'bas.chiller-plant-webctrl',
  },
  {
    id: 'p01',
    src: '/field-media/real-plant/01-webctrl-override.jpg',
    title: '02 · WebCTRL 单点强制页（抓到 1#/4# 蝶阀故障）',
    factTag: '实测：1# 阀 100%→0% Open · 4# 阀 On→关闭 · 泵 0.1–0.4Hz 零漂',
    veteranNote: '开到位反馈回不来冷机绝对拒启；先看现场机械指针 3 秒劈开病因。',
    linkedKp: 'bas.chiller-plant-webctrl',
  },
  {
    id: 'p02',
    src: '/field-media/real-plant/02-cad-panel-layout.jpg',
    title: '03 · CAD 柜体尺寸与器件布置（2200×1400×600）',
    factTag: '实测：VF1–4 上排 · QF1–4 中排 · TA1–4 + KA1–16 下排',
    veteranNote: '门板下方 2×175×175 进风滤网 + 柜顶强排风扇防 ABB 过温。',
    linkedKp: 'draw.vfd-pump-clone-law',
  },
  {
    id: 'p04',
    src: '/field-media/real-plant/04-cad-pumps1to3-vfd.jpg',
    title: '04 · CAD 原理图 P1：总进线 + 55kW 泵 1–3 主控端子',
    factTag: '实测：ABB 端子 2(AI1)/3(AGND) 0–10V · 25/27(R3C/R3A)',
    veteranNote: '25/27 接外部 QF5 220V 异源电，断 QF1 黑屏仍带致命电！',
    linkedKp: 'draw.vfd-pump-clone-law',
  },
  {
    id: 'p03',
    src: '/field-media/real-plant/03-cad-pump4-and-ctrl.jpg',
    title: '05 · CAD 原理图 P2：泵 4 + 散热风扇联锁 + 完整二次图',
    factTag: '实测：L2→QF5→FU4→N · 1 泵 4 继电器完全对称克隆 ×4',
    veteranNote: '吃透第一行（SA1/SB1/SB2/KA1/KA13/KA2/KA3），整柜 16 只继电器瞬间透明。',
    linkedKp: 'draw.vfd-pump-clone-law',
  },
  {
    id: 'p06',
    src: '/field-media/real-plant/06-screw-chw-vfd-door.jpg',
    title: '06 · 螺杆冷冻水泵变频柜门面（2# 泵运行绿灯亮）',
    factTag: '实测：1 电压表 + 2 电流表 · 2# 绿灯亮 · 上方双百叶排风',
    veteranNote: '绿灯亮代表 ABB R2C/R2A 真的输出运行了。',
    linkedKp: 'draw.vfd-pump-clone-law',
  },
  {
    id: 'p05',
    src: '/field-media/real-plant/05-screw-chw-vfd-inside.jpg',
    title: '07 · 螺杆冷冻水泵变频柜内（2×ABB + 8×KA）',
    factTag: '实测：2 泵 × 4 KA = 8 只 · 底部出线排调相“黄-红-绿”',
    veteranNote: '改变频电机转向只能调输出侧两相，调输入侧无效！',
    linkedKp: 'draw.vfd-pump-clone-law',
  },
  {
    id: 'p08',
    src: '/field-media/real-plant/08-hotwater-vfd-door.jpg',
    title: '08 · 热水泵 1#–3# 变频柜门面（全停待机）',
    factTag: '实测：电压 ~390V · 三只电流表全 0A · 黄电源灯亮',
    veteranNote: '黄灯亮代表二次 220V 母线已带电待命。',
    linkedKp: 'draw.vfd-pump-clone-law',
  },
  {
    id: 'p07',
    src: '/field-media/real-plant/07-hotwater-vfd-inside.jpg',
    title: '09 · 热水泵 1#–3# 变频柜内（3×ABB + 12×KA）',
    factTag: '实测：3 泵 × 4 KA = 12 只 · 同样底部调相“黄-红-绿”',
    veteranNote: '铁证 1 泵 4 继电器克隆定律：2 泵=8、3 泵=12、4 泵=16。',
    linkedKp: 'draw.vfd-pump-clone-law',
  },
  {
    id: 'p09',
    src: '/field-media/real-plant/09-screw-cw-softstart-inside.jpg',
    title: '10 · 螺杆冷却泵软启柜内（NOKE 诺克 + KM1/KM2 + FR）',
    factTag: '实测：1# 屏显“旁路 403V / 0A” · 2#“待机 399V / Ie:90A” · 仅 4×KA',
    veteranNote: '下方 KM1 把 95A 旁路掉，热继 FR 接管过载保护。',
    linkedKp: 'motor.soft-starter-bypass',
  },
  {
    id: 'p10',
    src: '/field-media/real-plant/10-screw-cw-softstart-door.jpg',
    title: '11 · 螺杆冷却泵软启柜门面（门表实测 95A！）',
    factTag: '实测：1# 绿灯亮 · 200/5A 表指 ~95A（超 Ie 90A） · 旋钮在“手动”位',
    veteranNote: '和柜内屏显 0A 形成绝杀教学反差，并抓出超流与手动位两大隐患。',
    linkedKp: 'motor.soft-starter-bypass',
  },
];

const SIX_LAYER_DIRECTORY = [
  {
    layer: 'Layer 0',
    title: '进柜保命底线（先背死再碰柜）',
    items: [
      'LOTO 挂锁与 Prove-Test-Prove 三步验电',
      '异源 220V 红线：断 QF1 后 ABB 25/27 仍带 QF5 220V',
      '改变频泵转向只调输出侧两相（黄-红-绿）',
    ],
    kp: 'safe.loto',
  },
  {
    layer: 'Layer 1',
    title: '柜门面板 6 大基础件（不开门先读盘）',
    items: [
      '三相电压表 V / 穿心互感器电流表 A (200/5A)',
      '黄电源灯 HL0 / 绿运行灯 / 红故障灯',
      '手动起停按钮 SB2/SB1 与三档旋钮 SA',
    ],
    kp: 'draw.vfd-pump-clone-law',
  },
  {
    layer: 'Layer 2',
    title: '一次强电主回路（380V 怎么走到电机）',
    items: [
      '塑壳断路器 QF（正泰 MCCB）与互感器 TA',
      'ABB 变频器（冷冻/热水变流量 P ∝ n³ 省电）',
      'NOKE 外置旁路软启 + KM1 接触器 + FR 热继',
    ],
    kp: 'motor.soft-starter-bypass',
  },
  {
    layer: 'Layer 3',
    title: '二次控制与克隆定律（220V/24V 指挥层）',
    items: [
      '1 泵 4 继电器克隆：KA1 / KA13 / KA2 / KA3',
      '软启砍半为 2 继电器（无需 0–10V 切源）',
      '柜顶散热风扇并联联锁（任一泵跑即启动）',
    ],
    kp: 'draw.vfd-pump-clone-law',
  },
  {
    layer: 'Layer 4',
    title: 'WebCTRL 冷站大脑与保命联锁',
    items: [
      '3×19XR 离心 + 1×30XW 螺杆防喘振组合',
      '加机 90%/1min · 减机 55%/10min 不对称延时',
      '停机泵延时 300s 防冻 + 阀延时 360s 防水锤',
    ],
    kp: 'bas.chiller-plant-webctrl',
  },
  {
    layer: 'Layer 5',
    title: '下次进机房待补 6 块拼图 & Obsidian 作品集',
    items: [
      '冷机本体启动柜 / 墙装 DDC 箱 / 蝶阀接线盒',
      '7 台冷却塔风机柜 / 压差旁通阀 / 靶式水流开关',
      '全部归档到 H:\\Project\\HVAC-Field-Vault 作品集',
    ],
    kp: 'bas.ddc',
  },
];

const SIX_COMPANION_GAPS = [
  {
    id: 'gap-chiller-starter',
    title: '1. 冷机本体启动柜 & 主控屏（开利 19XR / 30XW）',
    whyMissing: '今天拍的全是水泵配电柜，还没拍冷机自己的 10kV/380V 启动柜与 TouchPilot 屏。',
    captureGuide: '拍启动柜铭牌、导叶 IGV 执行器、油加热器与历史报警页。',
    linkedKp: 'chiller.centrifugal-maglev',
  },
  {
    id: 'gap-ddc-box',
    title: '2. WebCTRL 墙装 DDC 自控箱内部（DI/DO/AI/AO）',
    whyMissing: '图纸上标“DDC 自动接口 / BA 0–10V”的线，另一头都汇进机房墙上的弱电箱。',
    captureGuide: '拍清模块端子排：分清干接点 DO、模拟量 AO(0–10V)、AI 与 RS-485 总线。',
    linkedKp: 'bas.ddc',
  },
  {
    id: 'gap-valve-actuator',
    title: '3. 电动蝶阀执行器接线盒（直接破案图 1 阀故障）',
    whyMissing: '图 1 拍到 1# 阀 100% 指令 / 0% 反馈，掀开阀头盖子认清接线 5 分钟修好。',
    captureGuide: '看机械开度指针、手动离合杆、24V/220V 供电及开到位微动开关（End-switch）。',
    linkedKp: 'bas.chiller-plant-webctrl',
  },
  {
    id: 'gap-cooling-tower',
    title: '4. 7 台冷却塔风机柜 + 集水盘液位/补水联锁',
    whyMissing: '图 1 有 7 台塔并监着湿球 22.8°C，冷却塔逼近度直接决定冷机耗电。',
    captureGuide: '拍塔风机双速/变频柜、布水器喷淋与集水盘浮球液位开关。',
    linkedKp: 'bas.pumps-towers',
  },
  {
    id: 'gap-dp-bypass',
    title: '5. 冷冻总管压差旁通阀 & 最不利端 ΔP 变送器',
    whyMissing: '它和 4–20mA 压差传感器共同指挥着 ABB 变频器该跑多少 Hz。',
    captureGuide: '找到供回水总管间的电动旁通阀和 ΔP 变送器，核对最小流量压差设定值。',
    linkedKp: 'chiller.hydronics-flow',
  },
  {
    id: 'gap-flow-switch',
    title: '6. 蒸发器/冷凝器靶式水流开关 & 防冻安全链',
    whyMissing: '水泵跑着冷机却报“无水流”停机，90% 栽在冷机水管上的水流开关。',
    captureGuide: '拍清靶片流量开关/压差开关位置与接线，牢记绝不允许永久短接它！',
    linkedKp: 'chiller.air-modular-freeze',
  },
];

const STORAGE_GAPS_KEY = 'hvac_field_master_v3_real_plant_gaps';
const STORAGE_QUEST_KEY = 'hvac_field_master_v4_quest_done';

type SoftMode = 'standby' | 'ramp' | 'bypass' | 'fault-no-bypass';
type SceneTabId = 'vfd-twin' | 'soft-xray' | 'webctrl-screen' | 'directory-all';

// Bidirectional link lookup table between schematic IDs and photo hotspot IDs
const SCHEM_LINKS: Record<string, string[]> = {
  'schem-qf5': ['vfd-door-pwr', 'vfd-in-mcb'],
  'schem-sa1': ['vfd-door-p1-sa', 'vfd-in-relays-p1'],
  'schem-sb1': ['vfd-door-p1-sb1', 'vfd-in-relays-p1'],
  'schem-sb2': ['vfd-door-p1-sb2', 'vfd-in-relays-p1'],
  'schem-ka1': ['vfd-in-relays-p1', 'vfd-door-fans', 'vfd-in-drive1'],
  'schem-ka13': ['vfd-in-relays-p1', 'vfd-door-p1-sa', 'vfd-in-drive1'],
  'schem-ka2': ['vfd-door-p1-green', 'vfd-in-relays-p1', 'vfd-in-drive1'],
  'schem-ka3': ['vfd-door-p1-red', 'vfd-in-relays-p1', 'vfd-in-drive1'],
  'schem-abb': ['vfd-in-drive1', 'vfd-in-terminals'],
};

const ALL_HOTSPOTS: PhotoHotspot[] = [
  ...VFD_DOOR_SCENE.hotspots,
  ...VFD_INSIDE_SCENE.hotspots,
  ...SOFT_INSIDE_SCENE.hotspots,
  ...SOFT_DOOR_SCENE.hotspots,
  ...WEBCTRL_MAIN_SCENE.hotspots,
  ...WEBCTRL_OVERRIDE_SCENE.hotspots,
];

export const RealPlantTour: React.FC<RealPlantTourProps> = ({ onOpenKp }) => {
  const [activeTab, setActiveTab] = useState<SceneTabId>('vfd-twin');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>('vfd-in-relays-p1');
  const [lightboxPhoto, setLightboxPhoto] = useState<GalleryPhoto | null>(null);

  // Game Quest state
  const [questMode, setQuestMode] = useState<boolean>(true);
  const [activeQuestIdx, setActiveQuestIdx] = useState<number>(0);
  const [doneSteps, setDoneSteps] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_QUEST_KEY);
      return raw ? new Set<string>(JSON.parse(raw)) : new Set<string>();
    } catch {
      return new Set<string>();
    }
  });

  // Scene 1: Interactive VFD 1-Pump 4-Relay Simulator state
  const [saMode, setSaMode] = useState<'hand' | 'off' | 'auto'>('auto');
  const [handLatched, setHandLatched] = useState<boolean>(false);
  const [ddcCommand, setDdcCommand] = useState<boolean>(true);
  const [baVoltage, setBaVoltage] = useState<number>(8.0);
  const [localFreq, setLocalFreq] = useState<number>(45.0);
  const [abbFault, setAbbFault] = useState<boolean>(false);

  // Scene 2: Soft Starter X-Ray state
  const [softMode, setSoftMode] = useState<SoftMode>('bypass');

  // Scene 3: WebCTRL Shutdown timeline (0 - 400s)
  const [stopSec, setStopSec] = useState<number>(320);

  // Scene 4: 6 Companion Gaps Checklist
  const [checkedGaps, setCheckedGaps] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_GAPS_KEY);
      return raw ? new Set<string>(JSON.parse(raw)) : new Set<string>();
    } catch {
      return new Set<string>();
    }
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxPhoto(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const markStepDone = (stepId: string) => {
    setDoneSteps((prev) => {
      if (prev.has(stepId)) return prev;
      const next = new Set(prev);
      next.add(stepId);
      try {
        localStorage.setItem(STORAGE_QUEST_KEY, JSON.stringify([...next]));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Derive cross-view linked highlight set
  const linkedActiveIds = useMemo(() => {
    const focus = hoveredId ?? selectedId;
    const set = new Set<string>();
    if (!focus) return set;
    const hs = ALL_HOTSPOTS.find((h) => h.id === focus);
    if (hs) hs.linkedIds.forEach((id) => set.add(id));
    if (SCHEM_LINKS[focus]) SCHEM_LINKS[focus].forEach((id) => set.add(id));
    // Reverse lookup
    ALL_HOTSPOTS.forEach((h) => {
      if (h.linkedIds.includes(focus)) set.add(h.id);
    });
    return set;
  }, [hoveredId, selectedId]);

  // Current active quest + next incomplete step beacon target
  const currentQuest = PLANT_QUESTS[activeQuestIdx] ?? PLANT_QUESTS[0];
  const questDoneCount = currentQuest.steps.filter((s) => doneSteps.has(s.id)).length;
  const nextPendingStep = questMode
    ? currentQuest.steps.find((s) => !doneSteps.has(s.id)) ?? null
    : null;
  const completedHotspots = useMemo(() => {
    const s = new Set<string>();
    PLANT_QUESTS.forEach((q) =>
      q.steps.forEach((st) => {
        if (doneSteps.has(st.id) && st.targetHotspotId) s.add(st.targetHotspotId);
      })
    );
    return s;
  }, [doneSteps]);

  // VFD circuit physics
  const ka3FaultEnergized = abbFault;
  const ka13AutoSelect = saMode === 'auto';
  const ka1RunCmd =
    !ka3FaultEnergized &&
    ((saMode === 'hand' && handLatched) || (saMode === 'auto' && ddcCommand));
  const targetHz = ka1RunCmd ? (ka13AutoSelect ? Number((baVoltage * 5).toFixed(1)) : localFreq) : 0.2;
  const ka2RunningFb = ka1RunCmd && targetHz >= 5 && !abbFault;
  const pumpPowerKw = ka1RunCmd ? Number((55 * Math.pow(targetHz / 50, 3)).toFixed(1)) : 0;

  const changeSaMode = (next: 'hand' | 'off' | 'auto') => {
    setSaMode(next);
    if (next !== 'hand') setHandLatched(false);
    if (next === 'auto') markStepDone('q2-auto');
  };

  const cycleSaMode = () => {
    const order: ('hand' | 'off' | 'auto')[] = ['hand', 'off', 'auto'];
    const next = order[(order.indexOf(saMode) + 1) % order.length];
    changeSaMode(next);
  };

  const pressSb2 = () => {
    if (saMode !== 'hand') setSaMode('hand');
    if (!abbFault) {
      setHandLatched(true);
      markStepDone('q2-hand');
    }
  };

  const pressSb1 = () => {
    setHandLatched(false);
  };

  const toggleAbbFault = () => {
    setAbbFault((prev) => {
      const next = !prev;
      if (next) {
        setHandLatched(false);
        markStepDone('q2-fault');
      }
      return next;
    });
  };

  // Handle clicking a real-photo hotspot (updates selection + runs real physical control + ticks off Quest!)
  const handleHotspotSelect = (hs: PhotoHotspot) => {
    setSelectedId(hs.id);

    // Check matching quest steps
    PLANT_QUESTS.forEach((q) =>
      q.steps.forEach((st) => {
        if (st.targetHotspotId === hs.id && !st.id.startsWith('q2-')) {
          markStepDone(st.id);
        }
      })
    );
    if (hs.id === 'soft-in-fr1') markStepDone('q3-km1');

    // Interactive direct-touch actions ON the real photos!
    if (hs.id === 'vfd-door-p1-sa') {
      cycleSaMode();
    } else if (hs.id === 'vfd-door-p1-sb2') {
      pressSb2();
    } else if (hs.id === 'vfd-door-p1-sb1') {
      pressSb1();
    } else if (hs.id === 'vfd-door-p1-red' || hs.id === 'vfd-in-drive1') {
      if (hs.id === 'vfd-door-p1-red') toggleAbbFault();
    }
  };

  // Live glowing lamps right on Photo 06 (Door) & Photo 05 (Inside)
  const vfdDoorGlows: LivePhotoLampGlow[] = [
    { cx: 51.5, cy: 48.5, r: 1.5, color: '#F59E0B' }, // HL0 yellow power lamp always on
    ...(ka2RunningFb ? [{ cx: 35.5, cy: 55.5, r: 1.9, color: '#10B981' }] : []),
    ...(ka3FaultEnergized ? [{ cx: 46.5, cy: 54.8, r: 1.9, color: '#EF4444' }] : []),
  ];
  const vfdInsideGlows: LivePhotoLampGlow[] = [
    ...(ka1RunCmd ? [{ cx: 43.8, cy: 70.5, r: 1.4, color: '#10B981' }] : []),
    ...(ka13AutoSelect ? [{ cx: 46.3, cy: 70.5, r: 1.4, color: '#2563EB' }] : []),
    ...(ka2RunningFb ? [{ cx: 48.8, cy: 70.5, r: 1.4, color: '#10B981' }] : []),
    ...(ka3FaultEnergized ? [{ cx: 51.2, cy: 70.5, r: 1.6, color: '#EF4444' }] : []),
  ];

  // Animated X-Ray Current Path directly overlaid on Photo 09 (NOKE Soft Starter Inside)
  const softWireOverlays: AnimatedWireOverlay[] =
    softMode === 'ramp'
      ? [
          {
            id: 'soft-ramp-wire',
            d: 'M 33 55 L 33 30 L 29 18 L 35 30 L 38 74 L 39 95',
            color: '#F59E0B',
            width: 1.7,
            label: '起动 270A 走软启可控硅',
            labelPos: [29, 36],
          },
        ]
      : softMode === 'bypass'
        ? [
            {
              id: 'soft-bypass-wire',
              d: 'M 33 55 L 39 68 L 39 83 L 39 91 L 39 98',
              color: '#EF4444',
              width: 2.0,
              label: '95A 绕开软启直走 KM1→FR!',
              labelPos: [44, 72],
            },
          ]
        : softMode === 'fault-no-bypass'
          ? [
              {
                id: 'soft-fault-wire',
                d: 'M 33 55 L 33 30 L 29 18 L 35 30 L 38 74 L 39 95',
                color: '#EF4444',
                width: 2.1,
                label: '危险！95A 持续烘烤可控硅！',
                labelPos: [30, 36],
              },
            ]
          : [];

  const softState = {
    standby: {
      lcdStatus: '待机 (2# 实拍)',
      lcdVolts: 399,
      lcdAmps: 0,
      doorAmps: 0,
      km1Closed: false,
      frActive: false,
      severity: 'is-ok' as const,
      summary: '对应图 9 右侧 2# 泵：AC 399V，限流起动，铭牌 Ie: 90A / Ue: 380V，待命中。',
    },
    ramp: {
      lcdStatus: '限流起动 (0–12s)',
      lcdVolts: 396,
      lcdAmps: 270,
      doorAmps: 270,
      km1Closed: false,
      frActive: false,
      severity: 'is-warn' as const,
      summary: '起动前 10 秒：KM1 尚未吸合，电流流经上方 NOKE 软启内部可控硅把 6 倍冲击压到 270A，此时屏显与门表一致。',
    },
    bypass: {
      lcdStatus: '旁路 (1# 实拍!)',
      lcdVolts: 403,
      lcdAmps: 0,
      doorAmps: 95,
      km1Closed: true,
      frActive: true,
      severity: 'is-ok' as const,
      summary: '看照片上的红色 X 光动画！KM1 吸合把 95A 直接抄近道绕过软启与内部 CT，所以软启屏显 0A 完全正常，下方 FR1 接管过载保护！',
    },
    'fault-no-bypass': {
      lcdStatus: '危险：KM1 未吸合!',
      lcdVolts: 402,
      lcdAmps: 95,
      doorAmps: 95,
      km1Closed: false,
      frActive: false,
      severity: 'is-alarm' as const,
      summary: '若 KM1 线圈烧断不吸合，95A 稳态电流被迫长烤上方非满载设计的可控硅，几分钟内就会炸模块冒烟！',
    },
  }[softMode];

  // Driver.js Game-Style Spotlight Guided Tour!
  const launchDriverTour = () => {
    setActiveTab('vfd-twin');
    window.setTimeout(() => {
      const tour = driver({
        showProgress: true,
        nextBtnText: '下一步 →',
        prevBtnText: '← 上一步',
        doneBtnText: '开始自由实操！',
        steps: [
          {
            element: '#rp-quest-hud',
            popover: {
              title: '第 1 步：游戏新手村任务栏',
              description:
                '不用啃大段文字！跟着这里的 4 关任务走，照片上会出现闪烁的黄色“!”目标点，点对一个打勾一个。',
            },
          },
          {
            element: '#rp-vfd-door-box',
            popover: {
              title: '第 2 步：直接“摸”真实柜门面板',
              description:
                '鼠标移到电表/灯/旋钮看一句话作用；直接点击照片上的 SA1 旋钮、SB2 绿钮或红灯，柜门绿/红灯会真实亮灭！',
            },
          },
          {
            element: '#rp-vfd-inside-box',
            popover: {
              title: '第 3 步：透视柜内实物 + 双侧联动',
              description:
                '滚轮可放大看清线号！鼠标放上 1# 泵 4 只继电器或底部“黄-红-绿”调相排，左边门板与下方原理图同步闪亮。',
            },
          },
          {
            element: '#rp-live-schematic',
            popover: {
              title: '第 4 步：1:1 动态电流原理图',
              description:
                '流动的红/绿/蓝虚线就是真实带电路径！注一次 ABB 故障，亲眼看 KA3 常闭点怎么把 KA1 硬切断！',
            },
          },
        ],
      });
      tour.drive();
    }, 120);
  };

  const toggleGap = (id: string) => {
    setCheckedGaps((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        localStorage.setItem(STORAGE_GAPS_KEY, JSON.stringify([...next]));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const chillerRunning = stopSec === 0;
  const chwPumpRunning = stopSec < 300;
  const chwValveOpen = stopSec < 360;
  const stopStageText =
    stopSec === 0
      ? '正常运行：冷机压机、冷冻泵、电动蝶阀全部运行/全开。'
      : stopSec < 300
        ? `停机第 ${stopSec}s（0–300s 抽余冷防冻管）：冷机已停，冷冻泵强制续跑 ${300 - stopSec}s 带走蒸发器残冷。`
        : stopSec < 360
          ? `停机第 ${stopSec}s（300–360s 静水防水锤）：水泵已停，蝶阀刻意多等 ${360 - stopSec}s 等水流彻底静止再关！`
          : `停机第 ${stopSec}s（≥360s 全停完毕）：电动蝶阀关到位回报 0% Open，安全收尾。`;

  return (
    <div className="bench-shell">
      {/* Top Header + Driver.js Spotlight Tour Button */}
      <div className="bench-header">
        <div className="bench-title-row">
          <Camera size={16} />
          <h3>实景机房交互体验舱 · 你的 11 张现场实拍 → 触摸热区 + 动态电流 + 游戏任务指引</h3>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            className="bp-btn primary"
            onClick={launchDriverTour}
          >
            <Sparkles size={13} /> 聚光灯新手漫游
          </button>
          <button
            type="button"
            className={`bp-btn ${questMode ? 'active' : ''}`}
            aria-pressed={questMode}
            onClick={() => setQuestMode((v) => !v)}
          >
            <Compass size={13} /> {questMode ? '游戏指引：开启' : '游戏指引：自由模式'}
          </button>
        </div>
      </div>

      {/* GAME QUEST HUD BAR */}
      <section id="rp-quest-hud" className="quest-hud">
        <div className="quest-tabs-row">
          {PLANT_QUESTS.map((q, idx) => {
            const c = q.steps.filter((s) => doneSteps.has(s.id)).length;
            const allDone = c === q.steps.length;
            return (
              <button
                key={q.id}
                type="button"
                className={`quest-pill ${activeQuestIdx === idx ? 'active' : ''} ${allDone ? 'is-complete' : ''}`}
                onClick={() => {
                  setActiveQuestIdx(idx);
                  setActiveTab(q.sceneTab);
                  setQuestMode(true);
                }}
              >
                <span className="mono">{q.badge}</span>
                <strong>{q.title}</strong>
                <span className="mono quest-cnt">
                  {allDone ? '★ 通关' : `${c}/${q.steps.length}`}
                </span>
              </button>
            );
          })}
        </div>

        <div className="quest-body">
          <div className="quest-info">
            <div className="quest-current-line">
              <Award size={15} style={{ color: 'var(--amber)', flexShrink: 0 }} />
              {nextPendingStep ? (
                <span>
                  <strong>当前任务目标：</strong>
                  {nextPendingStep.label}
                  <em className="quest-hint-tag">（跟着照片上闪烁的黄色 “!” 点它）</em>
                </span>
              ) : (
                <span>
                  <strong>恭喜通关「{currentQuest.title}」！</strong>
                  {activeQuestIdx < PLANT_QUESTS.length - 1
                    ? ' 点右侧下一关继续，或切到自由模式随便折腾！'
                    : ' 4 关机房基础全通！去 Obsidian 仓库里整理你的现场作品集吧！'}
                </span>
              )}
            </div>
            <div className="quest-steps-strip">
              {currentQuest.steps.map((st) => {
                const done = doneSteps.has(st.id);
                const isNext = nextPendingStep?.id === st.id;
                return (
                  <span
                    key={st.id}
                    className={`quest-step-chip ${done ? 'done' : isNext ? 'next' : ''}`}
                  >
                    {done ? '✓' : isNext ? '!' : '○'} {st.label}
                  </span>
                );
              })}
            </div>
          </div>
          <div className="quest-progress-col">
            <span className="mono" style={{ fontSize: 12, fontWeight: 700 }}>
              {questDoneCount}/{currentQuest.steps.length}
            </span>
            {questDoneCount > 0 && (
              <button
                type="button"
                className="inline-ref"
                onClick={() => {
                  setDoneSteps(new Set());
                  try {
                    localStorage.removeItem(STORAGE_QUEST_KEY);
                  } catch {
                    // ignore
                  }
                }}
              >
                重置进度
              </button>
            )}
          </div>
        </div>
      </section>

      {/* MAIN 4 INTERACTIVE SCENE TABS */}
      <Tabs.Root
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as SceneTabId)}
        className="rp-tabs"
      >
        <Tabs.List className="bench-tablist rp-tablist">
          <Tabs.Trigger value="vfd-twin" className="bench-tab-btn">
            <Cpu size={13} /> ① 变频柜三屏真联动（门板×柜内×电流图）
          </Tabs.Trigger>
          <Tabs.Trigger value="soft-xray" className="bench-tab-btn">
            <Zap size={13} /> ② 软启柜 95A X 光透视（旁路 0A 真相）
          </Tabs.Trigger>
          <Tabs.Trigger value="webctrl-screen" className="bench-tab-btn">
            <Timer size={13} /> ③ WebCTRL 巡检大屏（300s/360s + 抓阀故障）
          </Tabs.Trigger>
          <Tabs.Trigger value="directory-all" className="bench-tab-btn">
            <FolderTree size={13} /> ④ 6 层知识目录 · 11 张原图墙 · 6 拼图 ({checkedGaps.size}/6)
          </Tabs.Trigger>
        </Tabs.List>

        {/* ===================== SCENE 1: VFD 3-WAY VISUAL TWIN ===================== */}
        <Tabs.Content value="vfd-twin" className="bench-body">
          {/* Quick Tactile Control Deck */}
          <div className="twin-control-strip">
            <div className="twin-ctrl-block">
              <span className="mono twin-lbl">SA1 旋钮：</span>
              {(
                [
                  ['hand', '手动'],
                  ['off', '停止'],
                  ['auto', '自动'],
                ] as const
              ).map(([m, lbl]) => (
                <button
                  key={m}
                  type="button"
                  className={`filter-pill ${saMode === m ? 'active' : ''}`}
                  onClick={() => changeSaMode(m)}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <div className="twin-ctrl-block">
              {saMode === 'hand' ? (
                <>
                  <button type="button" className="bp-btn primary" onClick={pressSb2}>
                    <Power size={13} /> 按 SB2 启动
                  </button>
                  <button type="button" className="bp-btn" onClick={pressSb1}>
                    按 SB1 停止
                  </button>
                </>
              ) : saMode === 'auto' ? (
                <button
                  type="button"
                  className={`bp-btn ${ddcCommand ? 'primary' : ''}`}
                  onClick={() => setDdcCommand((v) => !v)}
                >
                  WebCTRL 干接点：{ddcCommand ? '闭合启动' : '断开停泵'}
                </button>
              ) : (
                <span className="mono" style={{ fontSize: 12, color: 'var(--ink-3)' }}>中位断开</span>
              )}
              <button
                type="button"
                className={`bp-btn ${abbFault ? 'primary' : ''}`}
                onClick={toggleAbbFault}
              >
                {abbFault ? <RotateCcw size={13} /> : <ShieldAlert size={13} />}
                {abbFault ? 'ABB RESET 复位' : '注入 ABB 故障'}
              </button>
            </div>

            <div className="twin-slider-block">
              <div className="slider-meta">
                <span className="slider-label">
                  <Sliders size={12} /> {saMode === 'auto' ? 'BA AI1(0–10V)' : '本地频率'}
                </span>
                <span className="mono slider-val">
                  {saMode === 'auto' ? `${baVoltage.toFixed(1)}V → ` : ''}
                  <NumberFlow value={targetHz} format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} /> Hz ·{' '}
                  <NumberFlow value={pumpPowerKw} format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} /> kW
                </span>
              </div>
              <Slider.Root
                className="rx-slider-root"
                min={saMode === 'auto' ? 0 : 25}
                max={saMode === 'auto' ? 10 : 50}
                step={saMode === 'auto' ? 0.5 : 1}
                value={[saMode === 'auto' ? baVoltage : localFreq]}
                onValueChange={([v]) => (saMode === 'auto' ? setBaVoltage(v) : setLocalFreq(v))}
              >
                <Slider.Track className="rx-slider-track">
                  <Slider.Range className="rx-slider-range" />
                </Slider.Track>
                <Slider.Thumb className="rx-slider-thumb" aria-label="频率调速滑块" />
              </Slider.Root>
            </div>
          </div>

          {/* Side-by-Side Real Photos: Door (Left) + Inside (Right) */}
          <div className="rp-twin-pair">
            <div id="rp-vfd-door-box">
              <InteractivePhotoStage
                scene={VFD_DOOR_SCENE}
                hoveredId={hoveredId}
                selectedId={selectedId}
                linkedActiveIds={linkedActiveIds}
                questTargetId={nextPendingStep?.targetHotspotId}
                completedHotspotIds={completedHotspots}
                liveGlows={vfdDoorGlows}
                onHover={setHoveredId}
                onSelect={handleHotspotSelect}
                onOpenLightbox={() => setLightboxPhoto(ALL_11_PHOTOS[5])}
              />
            </div>

            <div id="rp-vfd-inside-box">
              <InteractivePhotoStage
                scene={VFD_INSIDE_SCENE}
                hoveredId={hoveredId}
                selectedId={selectedId}
                linkedActiveIds={linkedActiveIds}
                questTargetId={nextPendingStep?.targetHotspotId}
                completedHotspotIds={completedHotspots}
                liveGlows={vfdInsideGlows}
                onHover={setHoveredId}
                onSelect={handleHotspotSelect}
                onOpenLightbox={() => setLightboxPhoto(ALL_11_PHOTOS[6])}
              />
            </div>
          </div>

          {/* Live 1:1 Vector Animated Secondary + ABB Terminal Schematic */}
          <div id="rp-live-schematic">
            <LiveVfdSchematicSvg
              saMode={saMode}
              ka1On={ka1RunCmd}
              ka13On={ka13AutoSelect}
              ka2On={ka2RunningFb}
              ka3Fault={ka3FaultEnergized}
              ddcOn={ddcCommand}
              baVoltage={baVoltage}
              targetHz={targetHz}
              hoveredId={hoveredId}
              linkedActiveIds={linkedActiveIds}
              onHover={setHoveredId}
              onToggleSa={cycleSaMode}
              onPressSb2={pressSb2}
              onPressSb1={pressSb1}
              onToggleDdc={() => setDdcCommand((v) => !v)}
              onToggleFault={toggleAbbFault}
            />
          </div>
        </Tabs.Content>

        {/* ===================== SCENE 2: SOFT STARTER 95A X-RAY ===================== */}
        <Tabs.Content value="soft-xray" className="bench-body">
          <div className="rp-panel">
            <div className="rp-panel-hdr">
              <span className="mono">切换运行阶段，直接看下方柜内照片上的「动态 X 光电流流向」怎么拐弯！</span>
              <button
                type="button"
                className="inline-ref"
                onClick={() => onOpenKp('motor.soft-starter-bypass')}
              >
                读底层精讲卡
              </button>
            </div>
            <div className="pill-row" style={{ marginBottom: 10 }}>
              {(
                [
                  ['standby', '① 待机 (2# 实拍 399V)'],
                  ['ramp', '② 起动爬坡 (270A 走上方软启可控硅)'],
                  ['bypass', '③ 旁路运行 (1# 实拍: 95A 绕开软启走 KM1→FR!)'],
                  ['fault-no-bypass', '④ 模拟 KM1 不吸合烧可控硅事故'],
                ] as [SoftMode, string][]
              ).map(([m, lbl]) => (
                <button
                  key={m}
                  type="button"
                  className={`filter-pill ${softMode === m ? 'active' : ''}`}
                  onClick={() => setSoftMode(m)}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <div className="manifold-cluster">
              <div className="gauge-cell low-side">
                <div className="gauge-head mono">
                  <span>柜内 NOKE 软启 LCD 屏</span>
                  <span>内部 CT</span>
                </div>
                <div className="gauge-main-num">
                  <NumberFlow value={softState.lcdAmps} />
                  <span className="gauge-unit">A (IA/IB/IC)</span>
                </div>
                <div className="gauge-sub-row mono">
                  <span>{softState.lcdStatus}</span>
                  <span>AC {softState.lcdVolts} V</span>
                </div>
              </div>
              <div className="gauge-cell high-side">
                <div className="gauge-head mono">
                  <span>柜门正泰 200/5A 电流表</span>
                  <span>总出线外部 CT</span>
                </div>
                <div className="gauge-main-num">
                  <NumberFlow value={softState.doorAmps} />
                  <span className="gauge-unit">A (真实进电机)</span>
                </div>
                <div className="gauge-sub-row mono">
                  <span>外置 KM1：{softState.km1Closed ? '吸合旁路' : '断开'}</span>
                  <span>热继 FR1：{softState.frActive ? '接管过载保护' : '待命'}</span>
                </div>
              </div>
            </div>

            <div className={`verdict-box ${softState.severity}`} style={{ marginTop: 10 }}>
              <div className="verdict-title">
                <Gauge size={15} />
                <span>{softState.summary}</span>
              </div>
            </div>
          </div>

          <div className="rp-twin-pair">
            <InteractivePhotoStage
              scene={SOFT_INSIDE_SCENE}
              hoveredId={hoveredId}
              selectedId={selectedId}
              linkedActiveIds={linkedActiveIds}
              questTargetId={nextPendingStep?.targetHotspotId}
              completedHotspotIds={completedHotspots}
              wireOverlays={softWireOverlays}
              liveGlows={
                softState.km1Closed ? [{ cx: 39, cy: 83, r: 1.8, color: '#10B981' }] : []
              }
              onHover={setHoveredId}
              onSelect={handleHotspotSelect}
              onOpenLightbox={() => setLightboxPhoto(ALL_11_PHOTOS[9])}
            />
            <InteractivePhotoStage
              scene={SOFT_DOOR_SCENE}
              hoveredId={hoveredId}
              selectedId={selectedId}
              linkedActiveIds={linkedActiveIds}
              questTargetId={nextPendingStep?.targetHotspotId}
              completedHotspotIds={completedHotspots}
              liveGlows={
                softMode !== 'standby' ? [{ cx: 14, cy: 48, r: 2.2, color: '#10B981' }] : []
              }
              onHover={setHoveredId}
              onSelect={handleHotspotSelect}
              onOpenLightbox={() => setLightboxPhoto(ALL_11_PHOTOS[10])}
            />
          </div>
        </Tabs.Content>

        {/* ===================== SCENE 3: WEBCTRL INTERACTIVE SCREEN ===================== */}
        <Tabs.Content value="webctrl-screen" className="bench-body">
          <div className="rp-panel">
            <div className="rp-panel-hdr">
              <span className="mono">WebCTRL 停机保命时序演练（拖动秒数滑块看为什么阀门必比水泵晚关 60 秒）</span>
              <button
                type="button"
                className="inline-ref"
                onClick={() => onOpenKp('bas.chiller-plant-webctrl')}
              >
                读 WebCTRL 精讲卡
              </button>
            </div>
            <div className="slider-row" style={{ marginBottom: 10 }}>
              <div className="slider-meta">
                <span className="slider-label">
                  <Timer size={13} /> 停冷机后经过时间（0 s → 400 s）
                </span>
                <span className="mono slider-val">{stopSec} s</span>
              </div>
              <Slider.Root
                className="rx-slider-root"
                min={0}
                max={400}
                step={10}
                value={[stopSec]}
                onValueChange={([v]) => setStopSec(v)}
              >
                <Slider.Track className="rx-slider-track">
                  <Slider.Range className="rx-slider-range" />
                </Slider.Track>
                <Slider.Thumb className="rx-slider-thumb" aria-label="停机时序秒数" />
              </Slider.Root>
            </div>

            <div className="telemetry-grid">
              <div className="tele-item">
                <span className="tele-k">冷机 (19XR/30XW)</span>
                <span className="tele-v mono" style={{ color: chillerRunning ? 'var(--emerald)' : 'var(--ink-3)' }}>
                  {chillerRunning ? '运行 ON' : '已停机'}
                </span>
              </div>
              <div className="tele-item">
                <span className="tele-k">冷冻泵 (300s 延时)</span>
                <span className="tele-v mono" style={{ color: chwPumpRunning ? 'var(--cobalt)' : 'var(--ink-3)' }}>
                  {chwPumpRunning ? '抽余冷中' : '已停泵'}
                </span>
              </div>
              <div className="tele-item">
                <span className="tele-k">电动蝶阀 (360s 延时)</span>
                <span className="tele-v mono" style={{ color: chwValveOpen ? 'var(--amber)' : 'var(--emerald)' }}>
                  {chwValveOpen ? '保持 100% 开' : '已关到位'}
                </span>
              </div>
              <div className="tele-item">
                <span className="tele-k">水锤 / 冻管风险</span>
                <span className="tele-v mono" style={{ color: 'var(--emerald)' }}>
                  联锁保护中
                </span>
              </div>
            </div>
            <div className="verdict-box is-ok" style={{ marginTop: 10 }}>
              <div className="verdict-title">
                <CheckCircle2 size={15} />
                <span>{stopStageText}</span>
              </div>
            </div>
          </div>

          <div className="rp-twin-pair">
            <InteractivePhotoStage
              scene={WEBCTRL_MAIN_SCENE}
              hoveredId={hoveredId}
              selectedId={selectedId}
              linkedActiveIds={linkedActiveIds}
              questTargetId={nextPendingStep?.targetHotspotId}
              completedHotspotIds={completedHotspots}
              onHover={setHoveredId}
              onSelect={handleHotspotSelect}
              onOpenLightbox={() => setLightboxPhoto(ALL_11_PHOTOS[0])}
            />
            <InteractivePhotoStage
              scene={WEBCTRL_OVERRIDE_SCENE}
              hoveredId={hoveredId}
              selectedId={selectedId}
              linkedActiveIds={linkedActiveIds}
              questTargetId={nextPendingStep?.targetHotspotId}
              completedHotspotIds={completedHotspots}
              onHover={setHoveredId}
              onSelect={handleHotspotSelect}
              onOpenLightbox={() => setLightboxPhoto(ALL_11_PHOTOS[1])}
            />
          </div>
        </Tabs.Content>

        {/* ===================== SCENE 4: 6-LAYER DIRECTORY + ALL 11 PHOTOS + 6 GAPS ===================== */}
        <Tabs.Content value="directory-all" className="bench-body">
          {/* Standalone 6-Layer Knowledge Directory */}
          <div className="rp-photo-section">
            <h4 className="rp-sec-title">一、商用冷水机房基础 · 6 层独立知识结构目录（已同步至你的 Obsidian 仓库）</h4>
            <div className="rp-dir-grid">
              {SIX_LAYER_DIRECTORY.map((sec) => (
                <article key={sec.layer} className="rp-dir-card">
                  <div className="rp-dir-top">
                    <span className="mono drill-id-tag">{sec.layer}</span>
                    <button
                      type="button"
                      className="inline-ref"
                      onClick={() => onOpenKp(sec.kp)}
                    >
                      去精读 →
                    </button>
                  </div>
                  <strong className="rp-dir-title">{sec.title}</strong>
                  <ul className="rp-dir-list">
                    {sec.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>

          {/* All 11 Real Site Photos Full-Res Archive */}
          <div className="rp-photo-section">
            <h4 className="rp-sec-title">二、你的 11 张机房实拍高清图库（含 CAD 蓝图与热水泵柜 · 点击全屏放大）</h4>
            <div className="rp-photo-grid">
              {ALL_11_PHOTOS.map((photo) => (
                <article key={photo.id} className="rp-photo-card">
                  <button
                    type="button"
                    className="rp-photo-thumb-btn"
                    onClick={() => setLightboxPhoto(photo)}
                    aria-label={`放大查看 ${photo.title}`}
                  >
                    <img src={photo.src} alt={photo.title} className="rp-photo-img" loading="lazy" />
                    <span className="rp-zoom-pill mono">
                      <Eye size={12} /> 全屏原图
                    </span>
                  </button>
                  <div className="rp-photo-meta">
                    <strong className="rp-photo-title">{photo.title}</strong>
                    <span className="mono rp-fact-line">{photo.factTag}</span>
                    <p className="rp-vet-note">{photo.veteranNote}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* 6 Next-Visit Gaps Checklist */}
          <div className="rp-photo-section">
            <h4 className="rp-sec-title">
              三、下次进机房必补的 6 块拼图（已补齐 {checkedGaps.size}/6）
            </h4>
            <div className="rp-gap-grid">
              {SIX_COMPANION_GAPS.map((gap) => {
                const done = checkedGaps.has(gap.id);
                return (
                  <article key={gap.id} className={`rp-gap-card ${done ? 'is-done' : ''}`}>
                    <div className="rp-gap-top">
                      <button
                        type="button"
                        className={`bp-btn ${done ? 'primary' : ''}`}
                        onClick={() => toggleGap(gap.id)}
                      >
                        <CheckCircle2 size={13} /> {done ? '已现场补齐' : '标为已补齐'}
                      </button>
                      <button
                        type="button"
                        className="inline-ref"
                        onClick={() => onOpenKp(gap.linkedKp)}
                      >
                        先读精讲卡 →
                      </button>
                    </div>
                    <h4 className="rp-gap-title">{gap.title}</h4>
                    <p className="rp-gap-why"><strong>为何必补：</strong>{gap.whyMissing}</p>
                    <p className="rp-gap-how"><strong>下次现场盯什么：</strong>{gap.captureGuide}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </Tabs.Content>
      </Tabs.Root>

      {/* Full-Screen High-Res Lightbox Modal */}
      {lightboxPhoto && (
        <div
          className="rp-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxPhoto.title}
          onClick={() => setLightboxPhoto(null)}
        >
          <div className="rp-lightbox-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="rp-lightbox-hdr">
              <div>
                <strong>{lightboxPhoto.title}</strong>
                <div className="mono rp-fact-line" style={{ marginTop: 2 }}>{lightboxPhoto.factTag}</div>
              </div>
              <button
                type="button"
                className="bp-btn"
                onClick={() => setLightboxPhoto(null)}
                aria-label="关闭放大图"
              >
                <X size={14} /> 关闭
              </button>
            </div>
            <div className="rp-lightbox-body">
              <img src={lightboxPhoto.src} alt={lightboxPhoto.title} className="rp-lightbox-img" />
            </div>
            <div className="rp-lightbox-ftr">
              <span><strong>老狐狸看图点睛：</strong>{lightboxPhoto.veteranNote}</span>
              <button
                type="button"
                className="bp-btn primary"
                onClick={() => {
                  const target = lightboxPhoto.linkedKp;
                  setLightboxPhoto(null);
                  onOpenKp(target);
                }}
              >
                去精读对应底层文章 →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
