import React, { useEffect, useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import * as Slider from '@radix-ui/react-slider';
import NumberFlow from '@number-flow/react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Cpu,
  Eye,
  Fan,
  Gauge,
  Layers,
  Power,
  RotateCcw,
  ShieldAlert,
  Sliders,
  Timer,
  Wrench,
  X,
  Zap,
} from 'lucide-react';

interface RealPlantTourProps {
  onOpenKp: (kpId: string) => void;
}

interface PlantPhoto {
  id: string;
  src: string;
  layer: 'BAS' | 'CAD' | 'VFD' | 'SOFT';
  title: string;
  factTag: string;
  veteranNote: string;
  linkedKp: string;
}

const PLANT_PHOTOS: PlantPhoto[] = [
  {
    id: 'p11',
    src: '/field-media/real-plant/11-webctrl-pid-main.jpg',
    layer: 'BAS',
    title: 'WebCTRL 冷站水系统总流程图（3×19XR + 1×30XW）',
    factTag: '实测：加机 90%/1min · 减机 55%/10min · 泵 300s · 阀 360s',
    veteranNote: '低负荷切 30XW 螺杆机避开 19XR 离心机喘振区；阀门必比水泵晚关 60 秒防水锤。',
    linkedKp: 'bas.chiller-plant-webctrl',
  },
  {
    id: 'p01',
    src: '/field-media/real-plant/01-webctrl-override.jpg',
    layer: 'BAS',
    title: 'WebCTRL 单点强制与反馈页（抓到 2 个真蝶阀故障）',
    factTag: '实测：1#冷冻阀 100%→0% Open · 4#冷冻阀 On→关闭 · 泵零漂 0.1–0.4Hz',
    veteranNote: '开到位反馈回不来，冷机绝对拒启！先看现场机械指针分清“阀卡死”还是“微动开关坏”。',
    linkedKp: 'bas.chiller-plant-webctrl',
  },
  {
    id: 'p02',
    src: '/field-media/real-plant/02-cad-panel-layout.jpg',
    layer: 'CAD',
    title: 'CAD 柜体尺寸与器件布置（2200×1400×600）',
    factTag: '实测：VF1–VF4 上排 · QF1–QF4 中排 · TA1–TA4 + KA1–KA16 下排',
    veteranNote: '门板下方 2×175×175 进风滤网 + 柜顶强排风扇，滤网堵死会直接触发 ABB 变频过温报警。',
    linkedKp: 'draw.vfd-pump-clone-law',
  },
  {
    id: 'p04',
    src: '/field-media/real-plant/04-cad-pumps1to3-vfd.jpg',
    layer: 'CAD',
    title: 'CAD 原理图 P1：总进线 + 55kW 泵 1–3 主控端子',
    factTag: '实测：ABB 端子 2(AI1)/3(AGND) 0–10V · 25/27(R3C/R3A) 故障继电器',
    veteranNote: '记住 25/27 是外接 220V 异源电！断 QF1 后变频黑屏，但只要 QF5 没断依然带 220V 致命电。',
    linkedKp: 'draw.vfd-pump-clone-law',
  },
  {
    id: 'p03',
    src: '/field-media/real-plant/03-cad-pump4-and-ctrl.jpg',
    layer: 'CAD',
    title: 'CAD 原理图 P2：泵 4 + 散热风扇联锁 + 完整二次回路',
    factTag: '实测：L2→QF5→FU4→N · 4 泵完全对称克隆 · KA1∥KA4∥KA7∥KA10 启风扇',
    veteranNote: '吃透第一行（SA1/SB1/SB2/KA1/KA13/KA2/KA3），整张密密麻麻的 16 继电器图瞬间透明。',
    linkedKp: 'draw.vfd-pump-clone-law',
  },
  {
    id: 'p05',
    src: '/field-media/real-plant/05-screw-chw-vfd-inside.jpg',
    layer: 'VFD',
    title: '螺杆冷冻泵 1# & 2# 柜内实拍（2×ABB + 8×KA）',
    factTag: '实测：2 泵 × 4 继电器 = 8 只 KA · 底部电机出线排调相为“黄-红-绿”',
    veteranNote: 'MCCB 为国标黄-绿-红，底部电机排调成黄-红-绿：改变频泵转向只能调变频器输出侧两相！',
    linkedKp: 'draw.vfd-pump-clone-law',
  },
  {
    id: 'p06',
    src: '/field-media/real-plant/06-screw-chw-vfd-door.jpg',
    layer: 'VFD',
    title: 'GGD 螺杆冷冻水泵控制柜门面（2# 泵运行绿灯亮）',
    factTag: '实测：1 电压表 + 2 电流表 · 2# 螺杆冷冻启绿灯亮 · 上方双百叶排风',
    veteranNote: '绿灯亮代表 ABB 内部 R2C/R2A 真的输出运行了，而不仅是按了启动按钮。',
    linkedKp: 'draw.vfd-pump-clone-law',
  },
  {
    id: 'p07',
    src: '/field-media/real-plant/07-hotwater-vfd-inside.jpg',
    layer: 'VFD',
    title: '热水泵 1#–3# 柜内实拍（3×ABB + 12×KA）',
    factTag: '实测：3 泵 × 4 继电器 = 12 只 KA · 1 进 3 出铜排同样调相“黄-红-绿”',
    veteranNote: '再次验证“1 泵 4 继电器克隆定律”：2 泵=8 只、3 泵=12 只、4 泵=16 只，逻辑一模一样。',
    linkedKp: 'draw.vfd-pump-clone-law',
  },
  {
    id: 'p08',
    src: '/field-media/real-plant/08-hotwater-vfd-door.jpg',
    layer: 'VFD',
    title: '热水泵 1#–3# 柜门面（全停待机）',
    factTag: '实测：电压 ~390V · 三只电流表全 0A · 黄色电源灯亮',
    veteranNote: '门表有 390V、黄灯亮代表主/二次控制母线均已上电待命。',
    linkedKp: 'draw.vfd-pump-clone-law',
  },
  {
    id: 'p09',
    src: '/field-media/real-plant/09-screw-cw-softstart-inside.jpg',
    layer: 'SOFT',
    title: '螺杆冷却泵 1# & 2# 软启柜内（NOKE 诺克 + KM1/KM2 + FR）',
    factTag: '实测：左 1# 屏显“旁路 403V / 0A” · 右 2#“待机 399V / Ie:90A” · 仅 4 只 KA',
    veteranNote: '无需 0–10V 调速所以每泵砍半只剩 2 只 KA；下方硕大 KM1 把 95A 旁路掉，热继 FR 接管过载。',
    linkedKp: 'motor.soft-starter-bypass',
  },
  {
    id: 'p10',
    src: '/field-media/real-plant/10-screw-cw-softstart-door.jpg',
    layer: 'SOFT',
    title: '螺杆冷却泵 1# & 2# 柜门面（门表实测 95A！）',
    factTag: '实测：1# 绿灯亮 · CHNT 200/5A 表指 ~95A（超 Ie 90A） · 旋钮在“手动”位',
    veteranNote: '和图 9 合看就是教科书级现场反差：屏显 0A 但门表 95A！同时顺手查 95A 偏高及忘切自动。',
    linkedKp: 'motor.soft-starter-bypass',
  },
];

interface GapItem {
  id: string;
  title: string;
  whyMissing: string;
  captureGuide: string;
  linkedKp: string;
}

const SIX_COMPANION_GAPS: GapItem[] = [
  {
    id: 'gap-chiller-starter',
    title: '1. 冷机本体启动柜 & 主控屏（开利 19XR / 30XW）',
    whyMissing: '今天拍的全是水泵配电柜，还没拍冷机自己的高压/星三角/软启/VFD 启动柜与 TouchPilot 屏。',
    captureGuide: '下次重点拍：19XR 启动柜铭牌（10kV 还是 380V）、导叶 IGV 执行器、油加热器与历史报警页。',
    linkedKp: 'chiller.centrifugal-maglev',
  },
  {
    id: 'gap-ddc-box',
    title: '2. WebCTRL DDC 自控箱内部（DI / DO / AI / AO 模块）',
    whyMissing: '图纸里所有标“DDC 自动接口 / BA 0–10V”的线，另一头都收在墙上那只灰色弱电自控箱里。',
    captureGuide: '拍模块端子排与线号：分清干接点 DO（发启停）、AO（发 0–10V）、AI（收 4–20mA/频反）及 RS-485 总线。',
    linkedKp: 'bas.ddc',
  },
  {
    id: 'gap-valve-actuator',
    title: '3. 电动蝶阀执行器接线盒（直接破案图 1 蝶阀故障）',
    whyMissing: '图 1 拍到 1# 阀 100% 指令 / 0% 反馈，必须看懂阀头内部接线才能 5 分钟修好。',
    captureGuide: '看阀杆机械开度指针、手自动离合杆、执行器 24VAC/220VAC 供电与开到位/关到位微动开关（End-switch）。',
    linkedKp: 'bas.chiller-plant-webctrl',
  },
  {
    id: 'gap-cooling-tower',
    title: '4. 7 台冷却塔风机柜 + 集水盘液位/补水联锁',
    whyMissing: '图 1 左侧有 7 台塔且监着湿球 22.8°C，冷却塔逼近度（出水 − 湿球）决定整站冷机省电与否。',
    captureGuide: '拍冷却塔风机双速/变频柜、布水器喷淋状态、集水盘浮球/液位开关防吸空。',
    linkedKp: 'bas.pumps-towers',
  },
  {
    id: 'gap-dp-bypass',
    title: '5. 冷冻总管压差旁通阀 & 最不利端 ΔP 变送器',
    whyMissing: '图 1 下方有“冷冻旁通阀”，它和 ΔP 变送器共同决定了 ABB 变频器该跑多少 Hz。',
    captureGuide: '找供回水总管间的电动调节旁通阀和 4–20mA 压差传感器，确认最小流量保护压差设定值。',
    linkedKp: 'chiller.hydronics-flow',
  },
  {
    id: 'gap-flow-switch',
    title: '6. 蒸发器/冷凝器靶式水流开关 & 防冻安全链',
    whyMissing: '水泵跑着但冷机报“无水流”停机，90% 栽在蒸发器进出水管上那只水流开关或压差开关。',
    captureGuide: '拍冷机水管上的靶片流量开关/压差开关位置与接线，记住绝不可为了凑合开机永久短接水流开关！',
    linkedKp: 'chiller.air-modular-freeze',
  },
];

const STORAGE_GAPS_KEY = 'hvac_field_master_v3_real_plant_gaps';

type SoftMode = 'standby' | 'ramp' | 'bypass' | 'fault-no-bypass';

export const RealPlantTour: React.FC<RealPlantTourProps> = ({ onOpenKp }) => {
  // Lightbox state
  const [lightboxPhoto, setLightboxPhoto] = useState<PlantPhoto | null>(null);

  // Tab 1: Interactive 1-Pump 4-Relay ABB VFD Simulator (exact CAD match)
  const [saMode, setSaMode] = useState<'hand' | 'off' | 'auto'>('auto');
  const [handLatched, setHandLatched] = useState<boolean>(false);
  const [ddcCommand, setDdcCommand] = useState<boolean>(true);
  const [baVoltage, setBaVoltage] = useState<number>(8.0); // 0 - 10V -> 0 - 50Hz
  const [localFreq, setLocalFreq] = useState<number>(45.0);
  const [abbFault, setAbbFault] = useState<boolean>(false);

  // Tab 2: NOKE External-Bypass Soft Starter State Machine
  const [softMode, setSoftMode] = useState<SoftMode>('bypass');

  // Tab 3: WebCTRL Shutdown Timeline Scrubber (0 - 400s)
  const [stopSec, setStopSec] = useState<number>(320);

  // Tab 4: 6 Companion Gaps Checklist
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

  // Derive exact physical relay & ABB terminal states (100% faithful to Photo 3 & Photo 4)
  const ka3FaultEnergized = abbFault; // ABB R3C-R3A (25/27) closes on fault -> KA3 energizes -> KA3 NC opens!
  const ka13AutoSelect = saMode === 'auto'; // SA1 Auto direct branch -> KA13 -> ABB DI4
  const ka1RunCmd =
    !ka3FaultEnergized &&
    ((saMode === 'hand' && handLatched) || (saMode === 'auto' && ddcCommand));
  const di1High = ka1RunCmd; // 24V -> KA1 NO -> DI1
  const di4High = ka13AutoSelect; // 24V -> KA13 NO -> DI4
  const targetHz = di1High
    ? di4High
      ? Number((baVoltage * 5).toFixed(1))
      : localFreq
    : 0.2; // 0.2 Hz realistic AO1 zero-drift like Photo 1!
  const ka2RunningFb = di1High && targetHz >= 5 && !abbFault; // ABB R2C-R2A -> KA2 -> Green lamp & DDC FB
  const cabinetFansOn = ka1RunCmd; // KA1 || KA4 || KA7 || KA10 -> FU3 -> 2x exhaust fans
  const pumpPowerKw = di1High ? Number((55 * Math.pow(targetHz / 50, 3)).toFixed(1)) : 0;
  const pumpAmps = di1High ? Number((102 * Math.pow(targetHz / 50, 2.6)).toFixed(1)) : 0;

  // Handle SA1 mode switching cleanly (leaving Hand drops manual latch just like physical switch)
  const changeSaMode = (next: 'hand' | 'off' | 'auto') => {
    setSaMode(next);
    if (next !== 'hand') setHandLatched(false);
  };

  // Trigger ABB fault -> hardware KA3 NC immediately drops KA1 and breaks manual self-latch!
  const toggleAbbFault = () => {
    setAbbFault((prev) => {
      const next = !prev;
      if (next) setHandLatched(false);
      return next;
    });
  };

  // Soft starter telemetry derivation
  const softState = {
    standby: {
      lcdStatus: '待机 (STANDBY)',
      lcdVolts: 399,
      lcdAmps: 0,
      doorAmps: 0,
      km1Closed: false,
      scrConducting: false,
      frActive: false,
      severity: 'is-ok' as const,
      summary: '对应图 9 右侧 2# 泵实拍：AC 399V，起动方式“限流起动”，额定 Ie: 90A / Ue: 380V，待命中。',
    },
    ramp: {
      lcdStatus: '限流起动爬坡 (0–12s)',
      lcdVolts: 396,
      lcdAmps: 270,
      doorAmps: 270,
      km1Closed: false,
      scrConducting: true,
      frActive: false,
      severity: 'is-warn' as const,
      summary: '启动前 10 秒左右：KM1 尚未吸合，电流流经内部可控硅（SCR）限流在 3×Ie (~270A) 平滑拉起水泵，此时屏显与门表读数一致，消除了直接启动 600A 冲击。',
    },
    bypass: {
      lcdStatus: '旁路 (BYPASS)',
      lcdVolts: 403,
      lcdAmps: 0,
      doorAmps: 95,
      km1Closed: true,
      scrConducting: false,
      frActive: true,
      severity: 'is-ok' as const,
      summary: '对应图 9 左侧 + 图 10 1# 泵真实瞬间！KM1 外置旁路接触器吸合，95A 电流彻底绕开可控硅与内部 CT，所以软启屏显 0A 完全正常；下方 FR 热继接管过载保护。现场须顺手核查 95A > Ie:90A 与手动旋钮！',
    },
    'fault-no-bypass': {
      lcdStatus: '危险故障：旁路未吸合！',
      lcdVolts: 402,
      lcdAmps: 95,
      doorAmps: 95,
      km1Closed: false,
      scrConducting: true,
      frActive: false,
      severity: 'is-alarm' as const,
      summary: '如果 KM1 线圈烧毁或控制触点断线，软启切旁路失败，95A 稳态电流被迫长期烤着非满载散热设计的可控硅模块，几分钟内即报过温或直接炸模块冒烟！',
    },
  }[softMode];

  // WebCTRL shutdown phase derivation
  const chillerRunning = stopSec === 0;
  const chwPumpRunning = stopSec < 300;
  const chwValveOpen = stopSec < 360;
  const stopStageText =
    stopSec === 0
      ? '正常运行：冷机压缩机、冷冻泵、电动蝶阀全部处于运行/全开状态。'
      : stopSec < 300
        ? `停机第 ${stopSec}s（0–300s 抽余冷阶段）：冷机已停，但冷冻泵继续强制运行 ${300 - stopSec}s，把蒸发器内残留低温冷媒热量冲走，严防铜管结冰冻裂！`
        : stopSec < 360
          ? `停机第 ${stopSec}s（300–360s 静水防水锤阶段）：冷冻泵已断电，但电动蝶阀刻意多等 ${360 - stopSec}s，等叶轮惯性与管道水流彻底静止后再关闭，杜绝水泵顶死阀门和砸坏止回阀！`
          : `停机第 ${stopSec}s（≥360s 安全全停）：电动蝶阀关闭到位并回报 0% Open，整套冷机支路安全收尾。`;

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

  return (
    <div className="bench-shell">
      <div className="bench-header">
        <div className="bench-title-row">
          <Camera size={16} />
          <h3>实景冷水机房剖析室 · 你的 11 张现场照片 → 一通百通互动台</h3>
        </div>
        <span className="mono stat-chip">
          开利 3×19XR + 1×30XW · ABB 变频 ×3 柜 · NOKE 旁路软启 ×1 柜
        </span>
      </div>

      <Tabs.Root defaultValue="vfd-clone" className="rp-tabs">
        <Tabs.List className="bench-tablist rp-tablist">
          <Tabs.Trigger value="vfd-clone" className="bench-tab-btn">
            <Cpu size={13} /> 一图通吃：4 继电器变频互动台
          </Tabs.Trigger>
          <Tabs.Trigger value="soft-vs-vfd" className="bench-tab-btn">
            <Zap size={13} /> 软启 vs 变频：旁路 0A 与 95A 真相
          </Tabs.Trigger>
          <Tabs.Trigger value="webctrl-seq" className="bench-tab-btn">
            <Timer size={13} /> WebCTRL 大脑与 300s/360s 联锁
          </Tabs.Trigger>
          <Tabs.Trigger value="next-gaps" className="bench-tab-btn">
            <Layers size={13} /> 下次进机房必补 6 块拼图 ({checkedGaps.size}/6)
          </Tabs.Trigger>
        </Tabs.List>

        {/* TAB 1: 1-PUMP 4-RELAY VFD CLONE SIMULATOR */}
        <Tabs.Content value="vfd-clone" className="bench-body">
          <div className="verdict-box is-ok">
            <div className="verdict-title">
              <CheckCircle2 size={16} />
              <span>一通百通底层密码：你拍的 4 泵 16 只继电器、3 泵 12 只、2 泵 8 只，全都是下面这 1 套 4 继电器回路的复制粘贴！</span>
            </div>
            <p className="verdict-sub">
              直接亲手拨动下面的柜门旋钮 <strong>SA1</strong>、启动按钮 <strong>SB2</strong>、WebCTRL <strong>0–10V</strong> 调速滑块，再点一次 <strong>注入 ABB 故障</strong>，看着 4 只继电器和端子电压怎么真实联动。
            </p>
          </div>

          <div className="rp-sim-grid">
            {/* Left: Interactive Cabinet Door & DDC Control Panel */}
            <div className="rp-panel">
              <div className="rp-panel-hdr">
                <span className="mono">1# 55kW 变频水泵控制台（1:1 复刻图 3 & 图 4）</span>
                <button
                  type="button"
                  className="inline-ref"
                  onClick={() => onOpenKp('draw.vfd-pump-clone-law')}
                >
                  打开精讲卡
                </button>
              </div>

              {/* SA1 Selector */}
              <div className="rp-ctrl-group">
                <span className="rp-ctrl-lbl">① 柜门转换开关 SA1（手动 / 停止 / 自动）</span>
                <div className="pill-row">
                  {(
                    [
                      ['hand', '手动 (本地起保停)'],
                      ['off', '停止 (中位断开)'],
                      ['auto', '自动 (移交 WebCTRL)'],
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
              </div>

              {/* Hand buttons OR Auto DDC controls */}
              <div className="rp-ctrl-group">
                <span className="rp-ctrl-lbl">② 启停指令与频率给定</span>
                {saMode === 'hand' && (
                  <div className="pill-row">
                    <button
                      type="button"
                      className={`bp-btn ${handLatched && !abbFault ? 'primary' : ''}`}
                      onClick={() => {
                        if (!abbFault) setHandLatched(true);
                      }}
                    >
                      <Power size={13} /> 按 SB2 启动（KA1 自锁）
                    </button>
                    <button
                      type="button"
                      className="bp-btn"
                      onClick={() => setHandLatched(false)}
                    >
                      按 SB1 停止（断自锁）
                    </button>
                  </div>
                )}
                {saMode === 'auto' && (
                  <div className="pill-row">
                    <button
                      type="button"
                      className={`bp-btn ${ddcCommand ? 'primary' : ''}`}
                      onClick={() => setDdcCommand((v) => !v)}
                    >
                      <Cpu size={13} /> WebCTRL DDC 干接点：{ddcCommand ? '闭合 (命令启动)' : '断开 (命令停泵)'}
                    </button>
                  </div>
                )}
                {saMode === 'off' && (
                  <p className="rp-muted-note">SA1 在“停止”中位，手动与自动支路全部切断，KA1 与 KA13 均失电。</p>
                )}

                <div className="slider-stack" style={{ marginTop: 10 }}>
                  {saMode === 'auto' ? (
                    <div className="slider-row">
                      <div className="slider-meta">
                        <span className="slider-label">
                          <Sliders size={13} /> BA 模拟量 AI1(2) / AGND(3) 电压（0–10V DC）
                        </span>
                        <span className="mono slider-val">
                          {baVoltage.toFixed(1)} V → {(baVoltage * 5).toFixed(1)} Hz
                        </span>
                      </div>
                      <Slider.Root
                        className="rx-slider-root"
                        min={0}
                        max={10}
                        step={0.5}
                        value={[baVoltage]}
                        onValueChange={([v]) => setBaVoltage(v)}
                      >
                        <Slider.Track className="rx-slider-track">
                          <Slider.Range className="rx-slider-range" />
                        </Slider.Track>
                        <Slider.Thumb className="rx-slider-thumb" aria-label="BA 0-10V 模拟量" />
                      </Slider.Root>
                    </div>
                  ) : (
                    <div className="slider-row">
                      <div className="slider-meta">
                        <span className="slider-label">
                          <Sliders size={13} /> ABB 本地频率设定（DI4=0V 时生效）
                        </span>
                        <span className="mono slider-val">{localFreq.toFixed(1)} Hz</span>
                      </div>
                      <Slider.Root
                        className="rx-slider-root"
                        min={25}
                        max={50}
                        step={1}
                        value={[localFreq]}
                        onValueChange={([v]) => setLocalFreq(v)}
                      >
                        <Slider.Track className="rx-slider-track">
                          <Slider.Range className="rx-slider-range" />
                        </Slider.Track>
                        <Slider.Thumb className="rx-slider-thumb" aria-label="ABB 本地频率" />
                      </Slider.Root>
                    </div>
                  )}
                </div>
              </div>

              {/* Fault Injection */}
              <div className="rp-ctrl-group">
                <span className="rp-ctrl-lbl">③ 硬件互锁实战测试（ABB R3C/R3A 端子 25/27）</span>
                <div className="pill-row">
                  <button
                    type="button"
                    className={`bp-btn ${abbFault ? 'primary' : ''}`}
                    onClick={toggleAbbFault}
                  >
                    {abbFault ? <RotateCcw size={13} /> : <ShieldAlert size={13} />}
                    {abbFault ? 'ABB 面板 RESET 复位故障' : '注入 ABB 变频过流/过温故障'}
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Live 4-Relay Matrix & ABB Terminal Readout */}
            <div className="rp-panel">
              <div className="rp-panel-hdr">
                <span className="mono">4 只继电器实时动作态 + 相似定律能耗</span>
                <span className="mono" style={{ color: cabinetFansOn ? 'var(--emerald)' : 'var(--ink-3)' }}>
                  <Fan size={12} style={{ verticalAlign: '-2px' }} /> 柜顶散热风扇：{cabinetFansOn ? '运行 (FU3 通)' : '停转'}
                </span>
              </div>

              <div className="rp-relay-grid">
                <div className={`rp-relay-card ${ka1RunCmd ? 'is-on' : ''}`}>
                  <div className="rp-relay-top mono">
                    <strong>KA1 (泵2=KA4 / 3=KA7 / 4=KA10)</strong>
                    <span>{ka1RunCmd ? '吸合 ON' : '释放 OFF'}</span>
                  </div>
                  <div className="rp-relay-desc">运行令 → 闭合 ABB <strong>24V → DI1</strong> + 启动柜顶风扇</div>
                </div>

                <div className={`rp-relay-card ${ka13AutoSelect ? 'is-on' : ''}`}>
                  <div className="rp-relay-top mono">
                    <strong>KA13 (泵2=KA14 / 3=KA15 / 4=KA16)</strong>
                    <span>{ka13AutoSelect ? '吸合 ON' : '释放 OFF'}</span>
                  </div>
                  <div className="rp-relay-desc">自动调速切源 → 闭合 ABB <strong>24V → DI4</strong>（吃 AI1 0–10V）</div>
                </div>

                <div className={`rp-relay-card ${ka2RunningFb ? 'is-on' : ''}`}>
                  <div className="rp-relay-top mono">
                    <strong>KA2 (泵2=KA5 / 3=KA8 / 4=KA11)</strong>
                    <span>{ka2RunningFb ? '绿灯亮 ON' : '熄灭 OFF'}</span>
                  </div>
                  <div className="rp-relay-desc">运行反馈 ← ABB <strong>R2C–R2A</strong> 闭合 → 门绿灯 + DDC</div>
                </div>

                <div className={`rp-relay-card ${ka3FaultEnergized ? 'is-fault' : ''}`}>
                  <div className="rp-relay-top mono">
                    <strong>KA3 (泵2=KA6 / 3=KA9 / 4=KA12)</strong>
                    <span>{ka3FaultEnergized ? '故障锁死!' : '正常 OFF'}</span>
                  </div>
                  <div className="rp-relay-desc">
                    故障互锁 ← ABB <strong>R3C–R3A (25/27)</strong> → NC 切断 KA1 线圈！
                  </div>
                </div>
              </div>

              {/* Digital Telemetry Readout */}
              <div className="telemetry-grid" style={{ marginTop: 10 }}>
                <div className="tele-item">
                  <span className="tele-k">AO1 频率反馈</span>
                  <span className="tele-v mono">
                    <NumberFlow value={targetHz} format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} /> Hz
                  </span>
                </div>
                <div className="tele-item">
                  <span className="tele-k">AI1(2-3) 模拟量</span>
                  <span className="tele-v mono">{di4High ? `${baVoltage.toFixed(1)} V` : '忽略(本地)'}</span>
                </div>
                <div className="tele-item">
                  <span className="tele-k">轴功率 (P∝n³)</span>
                  <span className="tele-v mono">
                    <NumberFlow value={pumpPowerKw} format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} /> kW
                  </span>
                </div>
                <div className="tele-item">
                  <span className="tele-k">估算电机电流</span>
                  <span className="tele-v mono">
                    <NumberFlow value={pumpAmps} format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} /> A
                  </span>
                </div>
              </div>

              {abbFault ? (
                <div className="verdict-box is-alarm" style={{ marginTop: 10 }}>
                  <div className="verdict-title">
                    <AlertTriangle size={15} />
                    <span>ABB 端子 25/27 (R3C/R3A) 已闭合 → KA3 吸合 → 串在 KA1 前的 KA3 常闭点硬断开！</span>
                  </div>
                  <p className="verdict-sub">
                    现在就算按 SB2 或 WebCTRL 发自动开机令，KA1 绝对不会吸合，防止带病重投烧毁 55kW 电机。必须查完故障并在 ABB 面板复位。
                  </p>
                </div>
              ) : (
                <div className="verdict-box is-warn" style={{ marginTop: 10 }}>
                  <div className="verdict-title">
                    <ShieldAlert size={15} />
                    <span>高压带电红线（ABB 端子 25/27 与 R2C/R2A 异源 220V）</span>
                  </div>
                  <p className="verdict-sub">
                    拉下 QF1 后变频器黑屏，但 R2/R3 接的是 <strong>QF5 来的外部 220V AC</strong>！拆二次线前必须先断 QF5 并用万用表交流档验电。
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Photo Strip: CAD + 2 ABB Cabinets */}
          <div className="rp-photo-section">
            <h4 className="rp-sec-title">对照你的实拍原图（点击任意照片高清放大看线号与相序）</h4>
            <div className="rp-photo-grid">
              {PLANT_PHOTOS.filter((p) => p.layer === 'CAD' || p.layer === 'VFD').map((photo) => (
                <article key={photo.id} className="rp-photo-card">
                  <button
                    type="button"
                    className="rp-photo-thumb-btn"
                    onClick={() => setLightboxPhoto(photo)}
                    aria-label={`放大查看 ${photo.title}`}
                  >
                    <img src={photo.src} alt={photo.title} className="rp-photo-img" loading="lazy" />
                    <span className="rp-zoom-pill mono">
                      <Eye size={12} /> 放大原图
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
        </Tabs.Content>

        {/* TAB 2: SOFT STARTER VS VFD (BYPASS 0A vs 95A) */}
        <Tabs.Content value="soft-vs-vfd" className="bench-body">
          <div className="rp-sim-grid">
            <div className="rp-panel">
              <div className="rp-panel-hdr">
                <span className="mono">NOKE 诺克外置旁路软启 · 4 状态切换实验台</span>
                <button
                  type="button"
                  className="inline-ref"
                  onClick={() => onOpenKp('motor.soft-starter-bypass')}
                >
                  打开软启精讲卡
                </button>
              </div>

              <div className="pill-row" style={{ marginBottom: 10 }}>
                {(
                  [
                    ['standby', '① 待机 (2# 现状)'],
                    ['ramp', '② 限流起动爬坡 (0–12s)'],
                    ['bypass', '③ 旁路运行 (1# 实拍: 0A vs 95A!)'],
                    ['fault-no-bypass', '④ 模拟 KM1 不吸合事故'],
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

              {/* Simulated Dual Readout: Soft Starter LCD vs Door Ammeter */}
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
                    <span>状态：{softState.lcdStatus}</span>
                    <span>AC {softState.lcdVolts} V</span>
                  </div>
                </div>

                <div className="gauge-cell high-side">
                  <div className="gauge-head mono">
                    <span>柜门正泰 200/5A 指针电流表</span>
                    <span>总出线外部 CT</span>
                  </div>
                  <div className="gauge-main-num">
                    <NumberFlow value={softState.doorAmps} />
                    <span className="gauge-unit">A (真实进电机)</span>
                  </div>
                  <div className="gauge-sub-row mono">
                    <span>外置 KM1：{softState.km1Closed ? '吸合旁路' : '断开'}</span>
                    <span>热继 FR：{softState.frActive ? '接管过载护盘' : '待命'}</span>
                  </div>
                </div>
              </div>

              <div className={`verdict-box ${softState.severity}`} style={{ marginTop: 10 }}>
                <div className="verdict-title">
                  <Gauge size={15} />
                  <span>物理真相解说</span>
                </div>
                <p className="verdict-sub">{softState.summary}</p>
              </div>
            </div>

            {/* Right: Economic & Circuit Comparison Table */}
            <div className="rp-panel">
              <div className="rp-panel-hdr">
                <span className="mono">为什么冷冻泵用 ABB 变频，冷却泵却用诺克软启？</span>
              </div>
              <div className="bp-table-wrap">
                <table className="bp-table">
                  <thead>
                    <tr>
                      <th>对比维度</th>
                      <th>冷冻 / 热水泵（ABB 变频）</th>
                      <th>螺杆冷却泵（NOKE 软启）</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>水力运行方式</td>
                      <td>末端两通阀变流量，长年降频跑</td>
                      <td>定流量护冷凝器流速防结垢，恒定 50Hz</td>
                    </tr>
                    <tr>
                      <td>省电账（相似定律）</td>
                      <td>降到 40Hz 功耗仅 0.8³ = 51.2%，回本快</td>
                      <td>几乎不降频，买大变频回本太慢</td>
                    </tr>
                    <tr>
                      <td>核心任务</td>
                      <td>连续调速 + 压差 PID 节能</td>
                      <td>压低 6 倍启动电流 + 软停消水锤</td>
                    </tr>
                    <tr>
                      <td>单泵中间继电器</td>
                      <td><strong>4 只/泵</strong>（需 KA13 切 DI4 + 0–10V）</td>
                      <td><strong>2 只/泵</strong>（无调速，只需启停与状态）</td>
                    </tr>
                    <tr>
                      <td>稳态过载谁保护</td>
                      <td>ABB 变频器电子热保护 + OC/OL</td>
                      <td><strong>外置旁路 KM1 下的热继电器 FR</strong></td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="verdict-box is-warn" style={{ marginTop: 10 }}>
                <div className="verdict-title">
                  <AlertTriangle size={15} />
                  <span>照片 9 & 10 抓出的现场隐性隐患（离场前必查 3 件事）</span>
                </div>
                <p className="verdict-sub">
                  ① 1# 泵门表实测 <strong>~95A</strong> 已超过同型 2# 标称 <strong>Ie: 90A</strong>（+5.6%），须钳测三相并核查出口蝶阀是否全开超流量；② 核对 KM1 下方 FR 整定旋钮；③ 1# 旋钮拨在<strong>“手动”</strong>位，确认检修完毕是否需切回自动，防止停冷机后冷却泵空转！
                </p>
              </div>
            </div>
          </div>

          <div className="rp-photo-section">
            <h4 className="rp-sec-title">软启柜内外对照原图（点击高清放大核对 LCD 读数与门表指针）</h4>
            <div className="rp-photo-grid rp-two-col">
              {PLANT_PHOTOS.filter((p) => p.layer === 'SOFT').map((photo) => (
                <article key={photo.id} className="rp-photo-card">
                  <button
                    type="button"
                    className="rp-photo-thumb-btn"
                    onClick={() => setLightboxPhoto(photo)}
                    aria-label={`放大查看 ${photo.title}`}
                  >
                    <img src={photo.src} alt={photo.title} className="rp-photo-img" loading="lazy" />
                    <span className="rp-zoom-pill mono">
                      <Eye size={12} /> 放大原图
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
        </Tabs.Content>

        {/* TAB 3: WEBCTRL BRAIN & 300s / 360s SEQUENCING */}
        <Tabs.Content value="webctrl-seq" className="bench-body">
          <div className="rp-sim-grid">
            <div className="rp-panel">
              <div className="rp-panel-hdr">
                <span className="mono">WebCTRL 停机保命时序滑块（300s 泵延时 / 360s 阀延时）</span>
                <button
                  type="button"
                  className="inline-ref"
                  onClick={() => onOpenKp('bas.chiller-plant-webctrl')}
                >
                  打开 WebCTRL 精讲卡
                </button>
              </div>

              <div className="slider-row" style={{ marginBottom: 12 }}>
                <div className="slider-meta">
                  <span className="slider-label">
                    <Timer size={13} /> 拖动停冷机后经过秒数（0 s → 400 s）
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
                  <Slider.Thumb className="rx-slider-thumb" aria-label="停机延时秒数" />
                </Slider.Root>
              </div>

              <div className="telemetry-grid">
                <div className="tele-item">
                  <span className="tele-k">冷机压机 (19XR/30XW)</span>
                  <span className="tele-v mono" style={{ color: chillerRunning ? 'var(--emerald)' : 'var(--ink-3)' }}>
                    {chillerRunning ? '运行 ON' : '已停机'}
                  </span>
                </div>
                <div className="tele-item">
                  <span className="tele-k">冷冻水泵 (300s 延时)</span>
                  <span className="tele-v mono" style={{ color: chwPumpRunning ? 'var(--cobalt)' : 'var(--ink-3)' }}>
                    {chwPumpRunning ? '抽余冷中' : '已停泵'}
                  </span>
                </div>
                <div className="tele-item">
                  <span className="tele-k">电动蝶阀 (360s 延时)</span>
                  <span className="tele-v mono" style={{ color: chwValveOpen ? 'var(--amber)' : 'var(--emerald)' }}>
                    {chwValveOpen ? '保持 100% 开' : '已关闭 0%'}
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
                  <span>当前时刻逻辑解说</span>
                </div>
                <p className="verdict-sub">{stopStageText}</p>
              </div>
            </div>

            <div className="rp-panel">
              <div className="rp-panel-hdr">
                <span className="mono">照片 1 抓到的真实故障：1# 阀 100%→0% Open / 4# 阀 On→关闭</span>
              </div>
              <div className="verdict-box is-alarm">
                <div className="verdict-title">
                  <AlertTriangle size={15} />
                  <span>为什么这个故障会让整台冷机“按启动毫无反应”？</span>
                </div>
                <p className="verdict-sub">
                  WebCTRL 开机硬逻辑是：<strong>先发开阀令 → 等收到“开到位反馈” → 才启水泵 → 收到水流开关信号 → 才准冷机启动</strong>。指令 100% 却收不到反馈，联锁第一步就卡死！
                </p>
              </div>
              <ol className="photo-checklist" style={{ marginTop: 12 }}>
                <li><strong>第一步看现场机械指针</strong>：先别拆箱，去冷机水管旁看蝶阀顶部指针，3 秒区分“阀真开了”还是“阀压根没动”。</li>
                <li><strong>阀真开了但反馈 0%</strong>：查执行器内部开到位微动开关（End-switch）偏移/损坏，或回 DDC 的反馈线松脱断路。</li>
                <li><strong>阀压根没动</strong>：查执行器 24VAC/220VAC 供电保险、手动摇把离合杆是不是被人掰脱开了，或阀板锈死烧毁执行器电机。</li>
                <li><strong>顺便认懂零点漂移</strong>：图 1 停着的 6 台冷冻泵反馈显 <strong>0.1–0.4 Hz</strong>，那是模拟量通道正常微弱零漂，不是水泵在偷转！</li>
              </ol>
            </div>
          </div>

          <div className="rp-photo-section">
            <h4 className="rp-sec-title">开利 WebCTRL 实拍原图（点击高清放大读全部群控参数）</h4>
            <div className="rp-photo-grid rp-two-col">
              {PLANT_PHOTOS.filter((p) => p.layer === 'BAS').map((photo) => (
                <article key={photo.id} className="rp-photo-card">
                  <button
                    type="button"
                    className="rp-photo-thumb-btn"
                    onClick={() => setLightboxPhoto(photo)}
                    aria-label={`放大查看 ${photo.title}`}
                  >
                    <img src={photo.src} alt={photo.title} className="rp-photo-img" loading="lazy" />
                    <span className="rp-zoom-pill mono">
                      <Eye size={12} /> 放大原图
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
        </Tabs.Content>

        {/* TAB 4: 6 COMPANION KNOWLEDGE GAPS CHECKLIST */}
        <Tabs.Content value="next-gaps" className="bench-body">
          <div className="verdict-box is-ok">
            <div className="verdict-title">
              <Wrench size={15} />
              <span>你今天已经打通了「BAS 上层 + 水泵变频/软启」两大板块，下次进机房带着下面 6 块拼图去补拍，整座冷站 100% 闭环！</span>
            </div>
            <p className="verdict-sub">
              每项都绑定了工作台里的对应精讲卡，先在屏幕前把底层原理吃透，下次去现场直接按“拍什么 / 看什么”逐项打勾。
            </p>
          </div>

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
        </Tabs.Content>
      </Tabs.Root>

      {/* Lightbox Modal for High-Res Photo Inspection */}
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
