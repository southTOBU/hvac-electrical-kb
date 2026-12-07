import React, { useState } from 'react';
import * as Slider from '@radix-ui/react-slider';
import * as Tabs from '@radix-ui/react-tabs';
import {
  AlertTriangle,
  CheckCircle2,
  Flame,
  Gauge,
  Layers,
  Power,
  Snowflake,
  Thermometer,
  Zap,
} from 'lucide-react';
import { CircuitMultimeterLab } from './CircuitMultimeterLab';
import { ElectricalLabs } from './ElectricalLabs';

interface ObjectAnatomyDeckProps {
  compact?: boolean;
  onOpenKp?: (kpId: string) => void;
}

type PlateId = 'chiller' | 'txv' | 'contactor' | 'pumpdown';
type ChillerMode = 'normal' | 'cond-fouled' | 'evap-blocked';
type KmProbe = 'A1-A2' | '95-96' | '13-14' | 'L1-T1';
type PumpdownStage = 'cool' | 'pumping' | 'stopped' | 'llsv-leak' | 'defrost';

export const ObjectAnatomyDeck: React.FC<ObjectAnatomyDeckProps> = ({
  compact = false,
  onOpenKp,
}) => {
  const [section, setSection] = useState<'physics' | 'multimeter' | 'field-elec'>('physics');
  const [plateId, setPlateId] = useState<PlateId>('chiller');

  // --- MODEL 1: Chiller Dual-Water & Refrigerant Loop Physics ---
  const [chillerMode, setChillerMode] = useState<ChillerMode>('normal');
  const [chillerFocus, setChillerFocus] = useState<'comp' | 'cond' | 'evap' | 'eev'>('cond');

  const chData = {
    normal: {
      condWaterIn: 32.0,
      condWaterOut: 37.0,
      condSatC: 39.1,
      approachK: 2.1,
      highBar: 11.8,
      chwIn: 12.0,
      chwOut: 7.0,
      evapSatC: 4.8,
      flowSwitchClosed: true,
      compRunning: true,
      severity: 'is-ok' as const,
      headline: '正常运行：冷却水温差 5K，冷凝趋近温差 Approach 仅 2.1K（健康 <3K），冷冻水 12→7℃ 平稳。',
      check: '记住基准指纹：正常 Approach = 冷媒饱和温度 − 出水温度 ≈ 1.5–3.0K。',
    },
    'cond-fouled': {
      condWaterIn: 32.0,
      condWaterOut: 34.2,
      condSatC: 43.1,
      approachK: 8.9,
      highBar: 17.6,
      chwIn: 12.0,
      chwOut: 8.4,
      evapSatC: 5.2,
      flowSwitchClosed: true,
      compRunning: true,
      severity: 'is-alarm' as const,
      headline: '冷凝铜管结水垢：冷却水出水反而偏凉（34.2℃），但高压狂飙 17.6 bar、Approach 炸到 8.9K 临近高压跳机！',
      check: '85 分面试必杀结论：水凉却跳高压 = 热量传不进水里 = 100% 实锤冷凝器铜管结垢（需通炮清洗）！',
    },
    'evap-blocked': {
      condWaterIn: 32.0,
      condWaterOut: 33.0,
      condSatC: 34.5,
      approachK: 1.5,
      highBar: 9.2,
      chwIn: 12.0,
      chwOut: 3.1,
      evapSatC: -1.8,
      flowSwitchClosed: false,
      compRunning: false,
      severity: 'is-alarm' as const,
      headline: '冷冻水 Y 滤堵死：水流骤降 → 蒸发器水温暴跌至 3.1℃ 结冰预警 → 水流开关 FS-CHW 瞬间断开强停冷机！',
      check: '保命红线：水流开关跳停必须查 Y 滤/水泵/蝶阀，严禁短接——短接 20 秒就能冻穿百万壳管蒸发器！',
    },
  }[chillerMode];

  const chPartInfo = {
    comp: {
      title: '半封闭双螺杆压缩机 + 滑阀',
      body: '星-三角或软启降压起步，靠油压活塞推滑阀实现 25%–100% 能量调节；停机必摸油底壳微温（防液击抱轴）。',
      kp: 'chiller.screw-capacity-oil',
    },
    cond: {
      title: '壳管式冷凝器（冷却水 32→37℃）',
      body: '管内走冷却塔水、壳侧走高压红热冷媒汽。算一下「冷媒饱和温 − 冷却水出水温度 = Approach」，超 5K 就是结垢。',
      kp: 'chiller.approach-temp',
    },
    evap: {
      title: '壳管式蒸发器（冷冻水 12→7℃ + 水流开关）',
      body: '出口必装靶式/压差水流开关与 3–4℃ 防冻探头。进出水压差 ΔP 突然变大或水温逼近 4℃，立刻查前端 Y 型过滤器。',
      kp: 'chiller.hydronics-flow',
    },
    eev: {
      title: '电子膨胀阀 EEV / 节流孔板',
      body: '把高压过冷液降压雾化成低温蓝雾送入蒸发器，精准控制吸气过热度 5–8K 防止液态冷媒回流打碎转子。',
      kp: 'inv.eev',
    },
  }[chillerFocus];

  // --- MODEL 2: TXV Live Diaphragm & Needle Force Balance ---
  const [bulbTempC, setBulbTempC] = useState<number>(12); // Suction line temp 4..22°C
  const [bulbLost, setBulbLost] = useState<boolean>(false);
  const evapSatTxvC = 4.0;
  const p2Bar = 4.2; // Evaporator pressure upward force
  const p3Bar = 1.6; // Factory spring upward force (static SH)
  const p1Bar = bulbLost ? 0.5 : Number((4.2 + (bulbTempC - 4) * 0.28).toFixed(2));
  const netForce = Number((p1Bar - (p2Bar + p3Bar)).toFixed(2));
  const needleOpenPct = bulbLost
    ? 0
    : Math.max(8, Math.min(100, Math.round(45 + netForce * 38)));
  const liveShK = bulbLost ? 24.0 : Number(Math.max(1.5, bulbTempC - evapSatTxvC).toFixed(1));
  const diaphragmDropPx = (needleOpenPct / 100) * 14; // Real physical downward travel of diaphragm + needle!

  // --- MODEL 3: Contactor KM + Thermal Relay FR Real Electromagnet & Probe Lab ---
  const [coilEnergized, setCoilEnergized] = useState<boolean>(true);
  const [frOverloadTripped, setFrOverloadTripped] = useState<boolean>(false);
  const [l1Pitted, setL1Pitted] = useState<boolean>(false);
  const [kmProbe, setKmProbe] = useState<KmProbe>('L1-T1');

  const kmPulledIn = coilEnergized && !frOverloadTripped;
  const kmReadings: Record<KmProbe, { val: string; note: string; tone: 'ok' | 'warn' | 'alarm' }> = {
    'A1-A2': frOverloadTripped
      ? { val: '0.0 V AC', note: 'FR(95-96) 已跳脱断开了上游控制链，线圈吃不到 220V！', tone: 'alarm' }
      : coilEnergized
        ? { val: '221.2 V AC', note: '220V 满额到达电磁线圈，动铁芯啪声吸合！', tone: 'ok' }
        : { val: '0.0 V AC', note: '停止态未送控制电，电磁铁释放。', tone: 'warn' },
    '95-96': frOverloadTripped
      ? { val: '221.2 V AC', note: '串联铁律“谁断谁吃满压”！双金属片弯曲顶开 95-96，红黑表笔跨测直接吃满 221V！', tone: 'alarm' }
      : { val: '0.00 V AC', note: '热继 95-96 常闭触点完好导通，两端零压差。', tone: 'ok' },
    '13-14': kmPulledIn
      ? { val: '0.00 V AC', note: '接触器吸合带动 13-14 自锁常开闭合，松开启动钮仍保持供电！', tone: 'ok' }
      : { val: '221.2 V AC', note: '接触器释放态，13-14 处于断开，停电自动解锁实现失压防自启。', tone: 'warn' },
    'L1-T1': !kmPulledIn
      ? { val: '221.0 V AC', note: '主触点断开态（上口带电、下口悬空）。', tone: 'warn' }
      : l1Pitted
        ? { val: '18.4 V AC !', note: '严重烧蚀虚接！带载同相上下口压降超 2V（正常 <0.5V），触点正剧烈发热烤焦！', tone: 'alarm' }
        : { val: '0.04 V AC', note: '银触点压合极佳，380V 大电流几乎零损耗通过。', tone: 'ok' },
  };
  const kmRead = kmReadings[kmProbe];

  // --- MODEL 4: Coldroom Pump-down + 4-Step Defrost State Machine ---
  const [pdStage, setPdStage] = useState<PumpdownStage>('cool');
  const pdMeta = {
    cool: {
      llsvOpen: true,
      compOn: true,
      heaterOn: false,
      fanOn: true,
      suctionBar: 2.6,
      frostPct: 15,
      headline: '① 正常制冷：库温未达标 → 温控器给供液电磁阀 LLSV 通电打开 → 液态冷媒经 TXV 进冷风机，压机平稳运行。',
      tone: 'is-ok' as const,
    },
    pumping: {
      llsvOpen: false,
      compOn: true,
      heaterOn: false,
      fanOn: true,
      suctionBar: 1.1,
      frostPct: 18,
      headline: '② 抽空过程（核心考点！）：库温一到，温控器只断电关闭 LLSV 电磁阀！压缩机继续跑，把蒸发器残余冷媒全抽回储液器！',
      tone: 'is-warn' as const,
    },
    stopped: {
      llsvOpen: false,
      compOn: false,
      heaterOn: false,
      fanOn: true,
      suctionBar: 0.4,
      frostPct: 18,
      headline: '③ 低压开关 LP 停机：低压跌至 Cut-out（如 0.4 bar），LP 断开真正停掉压缩机——蒸发器干干净净，彻底杜绝停机液态迁移与液击！',
      tone: 'is-ok' as const,
    },
    'llsv-leak': {
      llsvOpen: false,
      compOn: true,
      heaterOn: false,
      fanOn: true,
      suctionBar: 2.3,
      frostPct: 25,
      headline: '④ 现场头号高频故障（LLSV 内漏短周期！）：电磁阀阀芯卡脏关不严，高压液体嘶嘶渗进蒸发器 → 低压几秒回升 → LP 反复把压机拉起又抽停，烧接触器与压机！',
      tone: 'is-alarm' as const,
    },
    defrost: {
      llsvOpen: false,
      compOn: false,
      heaterOn: true,
      fanOn: false,
      suctionBar: 0.5,
      frostPct: 75,
      headline: '⑤ 电热化霜 + 滴水延时铁律：先抽空停压机停风机 → 电热管红热融冰 → 化霜探头到 10℃ 停热 → 必须滴水延时 3–5 分钟后再启风机（否则融水瞬间被甩成冰砖！）',
      tone: 'is-warn' as const,
    },
  }[pdStage];

  return (
    <div className={`bench-shell ${compact ? 'is-compact' : ''}`}>
      <Tabs.Root
        value={section}
        onValueChange={(v) => setSection(v as 'physics' | 'multimeter' | 'field-elec')}
      >
        <div className="bench-header">
          <div className="bench-title-row">
            <Layers size={16} className="icon-accent" />
            <h3 className="bench-title">物理直觉拆解与强电实测舱（零伪交互 · 真因果）</h3>
          </div>
          <Tabs.List className="bench-tabs" aria-label="物理拆解模式">
            <Tabs.Trigger value="physics" className="bench-tab-btn">
              4 大物理因果模型
            </Tabs.Trigger>
            <Tabs.Trigger value="multimeter" className="bench-tab-btn">
              万用表实测台
            </Tabs.Trigger>
            {!compact && (
              <Tabs.Trigger value="field-elec" className="bench-tab-btn">
                星-三角 / 自锁 / 500V摇表
              </Tabs.Trigger>
            )}
          </Tabs.List>
        </div>

        {/* ===================== SUB-TAB 1: 4 REAL-PHYSICS INTERACTIVE MODELS ===================== */}
        <Tabs.Content value="physics" className="bench-body">
          <div className="pill-row">
            {(
              [
                ['chiller', '① 冷水机双水路与结垢/冻管'],
                ['txv', '② TXV 膜片三力推阀针'],
                ['contactor', '③ 接触器吸合 + 热继跳脱压降'],
                ['pumpdown', '④ 冷库抽空 (Pump-down) + 化霜'],
              ] as [PlateId, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`filter-pill ${plateId === id ? 'active' : ''}`}
                onClick={() => setPlateId(id)}
              >
                {label}
              </button>
            ))}
          </div>

          {/* ---------- MODEL 1: CHILLER DUAL-WATER & REFRIGERANT FLOW ---------- */}
          {plateId === 'chiller' && (
            <div className="phy-stage">
              <div className="pill-row">
                {(
                  [
                    ['normal', '正常满载（Approach 2.1K）'],
                    ['cond-fouled', '注入故障：冷凝铜管结水垢！'],
                    ['evap-blocked', '注入故障：冷冻 Y 滤堵死防冻跳机！'],
                  ] as [ChillerMode, string][]
                ).map(([m, lbl]) => (
                  <button
                    key={m}
                    type="button"
                    className={`bp-btn ${chillerMode === m ? 'primary' : ''}`}
                    onClick={() => setChillerMode(m)}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <div className="anatomy-canvas-box">
                <svg viewBox="0 0 740 310" className="anatomy-svg" role="img" aria-label="水冷螺杆冷水机组双水路与冷媒环因果动画">
                  {/* Cooling Tower External Water Pipe (Top Right) */}
                  <path
                    d="M 620 42 L 718 42 M 718 96 L 620 96"
                    stroke="#F97316"
                    strokeWidth="4"
                    strokeDasharray="7 5"
                    className="wire-flow-anim-px"
                  />
                  <text x="626" y="34" fontSize="11" fontWeight="700" fill="#EA580C">冷却水出 {chData.condWaterOut.toFixed(1)}℃ → 塔</text>
                  <text x="626" y="112" fontSize="11" fontWeight="700" fill="#0284C7">冷却水进 {chData.condWaterIn.toFixed(1)}℃ ← 泵</text>

                  {/* Chilled Water External Building Pipe (Bottom Left) */}
                  <path
                    d="M 22 214 L 116 214 M 116 266 L 22 266"
                    stroke="#0284C7"
                    strokeWidth="4"
                    strokeDasharray="7 5"
                    className={chData.flowSwitchClosed ? 'wire-flow-anim-px' : undefined}
                  />
                  <text x="16" y="205" fontSize="11" fontWeight="700" fill="#0369A1">回水 {chData.chwIn.toFixed(1)}℃ →</text>
                  <text x="16" y="284" fontSize="11" fontWeight="700" fill={chData.chwOut < 4 ? '#DC2626' : '#0284C7'}>
                    出水 {chData.chwOut.toFixed(1)}℃ {chData.chwOut < 4 ? '结冰预警!' : '→ 末端'}
                  </text>

                  {/* Refrigerant Piping Loop with Animated Flow */}
                  {/* Discharge Hot Gas (Comp -> Cond) */}
                  <path
                    d="M 272 68 L 368 68"
                    stroke="#EF4444"
                    strokeWidth="5"
                    strokeDasharray="8 5"
                    className={chData.compRunning ? 'wire-flow-anim-px' : undefined}
                  />
                  <text x="320" y="57" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#DC2626">
                    高压红汽 {chData.highBar} bar
                  </text>

                  {/* Liquid Line (Cond -> EEV) */}
                  <path
                    d="M 550 116 L 550 238 L 494 238"
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="4.5"
                    strokeDasharray="7 5"
                    className={chData.compRunning ? 'wire-flow-anim-px' : undefined}
                  />
                  <text x="560" y="176" fontSize="10.5" fontWeight="700" fill="#D97706">高压过冷液</text>

                  {/* Two-Phase Cold Mist (EEV -> Evap) */}
                  <path
                    d="M 416 238 L 352 238"
                    stroke="#38BDF8"
                    strokeWidth="4.5"
                    strokeDasharray="6 4"
                    className={chData.compRunning ? 'wire-flow-anim-px' : undefined}
                  />

                  {/* Cool Suction Gas (Evap -> Comp) */}
                  <path
                    d="M 192 192 L 192 104"
                    stroke="#2563EB"
                    strokeWidth="5"
                    strokeDasharray="8 5"
                    className={chData.compRunning ? 'wire-flow-anim-px' : undefined}
                  />
                  <text x="184" y="152" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#1D4ED8">
                    低温回气 {chData.evapSatC}℃
                  </text>

                  {/* CLICKABLE PART 1: Compressor */}
                  <g className="schem-hit" onClick={() => setChillerFocus('comp')}>
                    <rect
                      x="118"
                      y="32"
                      width="154"
                      height="72"
                      rx="8"
                      fill={chillerFocus === 'comp' ? 'var(--cobalt-soft)' : 'var(--sheet)'}
                      stroke={chData.compRunning ? '#0F172A' : '#DC2626'}
                      strokeWidth={chillerFocus === 'comp' ? 2.6 : 1.8}
                    />
                    <text x="195" y="58" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--ink)">
                      双螺杆压缩机
                    </text>
                    <text x="195" y="78" textAnchor="middle" fontSize="11" fontWeight="700" fill={chData.compRunning ? '#059669' : '#DC2626'}>
                      {chData.compRunning ? '● 运行中（滑阀加载）' : '■ 水流开关强停！'}
                    </text>
                    <text x="195" y="95" textAnchor="middle" fontSize="9.5" fill="var(--ink-3)">点我看现场查什么</text>
                  </g>

                  {/* CLICKABLE PART 2: Condenser Shell + Fouling Scale Visual */}
                  <g className="schem-hit" onClick={() => setChillerFocus('cond')}>
                    <rect
                      x="368"
                      y="24"
                      width="252"
                      height="92"
                      rx="16"
                      fill={chillerMode === 'cond-fouled' ? 'rgba(239,68,68,0.16)' : 'rgba(249,115,22,0.1)'}
                      stroke={chillerMode === 'cond-fouled' ? '#EF4444' : '#EA580C'}
                      strokeWidth={chillerFocus === 'cond' ? 2.8 : 1.8}
                    />
                    {/* Copper tubes inside condenser */}
                    {[48, 68, 88].map((ty) => (
                      <g key={ty}>
                        <line x1="386" y1={ty} x2="602" y2={ty} stroke="#B45309" strokeWidth="4" />
                        {chillerMode === 'cond-fouled' && (
                          <line x1="388" y1={ty} x2="600" y2={ty} stroke="#78350F" strokeWidth="7" strokeDasharray="5 3" strokeOpacity="0.6" />
                        )}
                      </g>
                    ))}
                    <text x="494" y="18" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#DC2626">
                      壳管冷凝器 · 饱和 {chData.condSatC}℃ · Approach = {chData.approachK}K {chillerMode === 'cond-fouled' ? '(严重结垢!)' : '(健康)'}
                    </text>
                  </g>

                  {/* CLICKABLE PART 3: Evaporator Shell + Flow Switch + Freeze Frost */}
                  <g className="schem-hit" onClick={() => setChillerFocus('evap')}>
                    <rect
                      x="116"
                      y="192"
                      width="236"
                      height="92"
                      rx="16"
                      fill={chillerMode === 'evap-blocked' ? 'rgba(56,189,248,0.28)' : 'rgba(37,99,235,0.1)'}
                      stroke={chillerMode === 'evap-blocked' ? '#DC2626' : '#2563EB'}
                      strokeWidth={chillerFocus === 'evap' ? 2.8 : 1.8}
                    />
                    {[218, 238, 258].map((ty) => (
                      <line
                        key={ty}
                        x1="134"
                        y1={ty}
                        x2="334"
                        y2={ty}
                        stroke={chillerMode === 'evap-blocked' ? '#E0F2FE' : '#0284C7'}
                        strokeWidth={chillerMode === 'evap-blocked' ? 6 : 3.5}
                      />
                    ))}
                    <text x="234" y="302" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={chillerMode === 'evap-blocked' ? '#DC2626' : '#1D4ED8'}>
                      壳管蒸发器 · {chillerMode === 'evap-blocked' ? 'Y滤堵死结冰风险！FS-CHW已跳脱' : '水流正常 · 12℃ → 7℃'}
                    </text>
                    {/* Flow switch badge */}
                    <rect
                      x="54"
                      y="246"
                      width="52"
                      height="24"
                      rx="4"
                      fill={chData.flowSwitchClosed ? '#10B981' : '#EF4444'}
                    />
                    <text x="80" y="262" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#fff">
                      {chData.flowSwitchClosed ? 'FS 闭合' : 'FS 断开!'}
                    </text>
                  </g>

                  {/* CLICKABLE PART 4: EEV */}
                  <g className="schem-hit" onClick={() => setChillerFocus('eev')}>
                    <polygon
                      points="416,220 455,238 416,256"
                      fill={chillerFocus === 'eev' ? '#F59E0B' : 'var(--amber-soft)'}
                      stroke="#D97706"
                      strokeWidth="2"
                    />
                    <polygon
                      points="494,220 455,238 494,256"
                      fill={chillerFocus === 'eev' ? '#F59E0B' : 'var(--amber-soft)'}
                      stroke="#D97706"
                      strokeWidth="2"
                    />
                    <text x="455" y="276" textAnchor="middle" fontSize="11" fontWeight="700" fill="#B45309">
                      电子膨胀阀 EEV
                    </text>
                  </g>
                </svg>
              </div>

              <div className={`verdict-box ${chData.severity}`}>
                <div className="verdict-title">
                  {chData.severity === 'is-ok' ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
                  <span>{chData.headline}</span>
                </div>
                <p className="verdict-sub"><strong>{chPartInfo.title}：</strong>{chPartInfo.body} {chData.check}</p>
                {onOpenKp && (
                  <button type="button" className="inline-ref" style={{ marginTop: 6 }} onClick={() => onOpenKp(chPartInfo.kp)}>
                    打开精讲卡 ({chPartInfo.kp}) →
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ---------- MODEL 2: TXV LIVE DIAPHRAGM & NEEDLE FORCE BALANCE ---------- */}
          {plateId === 'txv' && (
            <div className="phy-stage">
              <div className="twin-control-strip">
                <div className="twin-slider-block" style={{ maxWidth: 420 }}>
                  <div className="slider-meta">
                    <span className="slider-label">
                      <Thermometer size={13} /> 拖动蒸发器出口回气温度（感温包感受温度）
                    </span>
                    <span className="mono slider-val">
                      {bulbLost ? '感温包漏气!' : `${bulbTempC}°C (过热度 ${liveShK}K)`}
                    </span>
                  </div>
                  <Slider.Root
                    className="rx-slider-root"
                    min={5}
                    max={22}
                    step={1}
                    disabled={bulbLost}
                    value={[bulbTempC]}
                    onValueChange={([v]) => setBulbTempC(v)}
                  >
                    <Slider.Track className="rx-slider-track">
                      <Slider.Range className="rx-slider-range" />
                    </Slider.Track>
                    <Slider.Thumb className="rx-slider-thumb" aria-label="感温包温度" />
                  </Slider.Root>
                </div>

                <button
                  type="button"
                  className={`bp-btn ${bulbLost ? 'primary' : ''}`}
                  onClick={() => setBulbLost((v) => !v)}
                >
                  <AlertTriangle size={13} />
                  {bulbLost ? '恢复感温包压力' : '模拟故障：感温包漏气 / 脱落！'}
                </button>
              </div>

              <div className="anatomy-canvas-box">
                <svg viewBox="0 0 720 290" className="anatomy-svg" role="img" aria-label="TXV热力膨胀阀膜片与阀针实时受力动画">
                  {/* Force Balance Legend (Left) */}
                  <rect x="16" y="18" width="208" height="128" rx="6" fill="var(--sheet)" stroke="var(--rule-strong)" />
                  <text x="28" y="40" fontSize="12" fontWeight="700" fill="var(--ink)">实时三力拔河方程</text>
                  <text x="28" y="64" fontSize="11.5" fontWeight="700" fill="#D97706">↓ 开阀力 P1 (感温包): {p1Bar} bar</text>
                  <text x="28" y="86" fontSize="11.5" fontWeight="700" fill="#2563EB">↑ 关阀力 P2 (外平衡): {p2Bar} bar</text>
                  <text x="28" y="108" fontSize="11.5" fontWeight="700" fill="#0F766E">↑ 关阀力 P3 (弹簧力): {p3Bar} bar</text>
                  <text x="28" y="132" fontSize="12" fontWeight="700" fill={bulbLost ? '#DC2626' : '#059669'}>
                    阀针开度：{needleOpenPct}% {bulbLost ? '(死关抽空!)' : ''}
                  </text>

                  {/* TXV Power Head Dome */}
                  <ellipse cx="360" cy="62" rx="64" ry="26" fill="rgba(245,158,11,0.16)" stroke="#D97706" strokeWidth="2.2" />
                  {/* Dynamic Diaphragm curving downward as P1 increases! */}
                  <path
                    d={`M 300 62 Q 360 ${62 + diaphragmDropPx * 1.4} 420 62`}
                    fill="none"
                    stroke="#B45309"
                    strokeWidth="3.5"
                  />
                  <text x="360" y="30" textAnchor="middle" fontSize="11" fontWeight="700" fill="#B45309">
                    动力头膜片（P1 向下压 {p1Bar} bar）
                  </text>

                  {/* Capillary Tube to Sensing Bulb on Suction Pipe */}
                  <path
                    d="M 424 60 C 520 60, 560 76, 595 144"
                    fill="none"
                    stroke={bulbLost ? '#94A3B8' : '#F59E0B'}
                    strokeWidth="2.5"
                    strokeDasharray={bulbLost ? '4 4' : undefined}
                  />
                  {/* Evaporator Outlet Suction Pipe */}
                  <rect x="520" y="156" width="180" height="32" rx="6" fill="rgba(37,99,235,0.14)" stroke="#2563EB" strokeWidth="2" />
                  <text x="610" y="176" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1D4ED8">
                    吸气回气管 ({bulbTempC}℃)
                  </text>
                  {/* Sensing Bulb strapped at 4/8 o'clock */}
                  <rect
                    x="572"
                    y="144"
                    width="56"
                    height="15"
                    rx="5"
                    fill={bulbLost ? '#EF4444' : '#F59E0B'}
                  />
                  <text x="600" y="136" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={bulbLost ? '#DC2626' : '#B45309'}>
                    {bulbLost ? '感温包泄压/脱落!' : '感温包(绑4/8点)'}
                  </text>

                  {/* Valve Body */}
                  <rect x="318" y="102" width="84" height="106" rx="6" fill="var(--sheet)" stroke="var(--ink)" strokeWidth="2" />

                  {/* High Pressure Liquid Inlet (Left) */}
                  <path
                    d="M 218 156 L 348 156"
                    stroke="#F97316"
                    strokeWidth="6"
                    strokeDasharray="7 5"
                    className={needleOpenPct > 0 ? 'wire-flow-anim-px' : undefined}
                  />
                  <text x="266" y="145" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#EA580C">高压过冷液进</text>

                  {/* Cold Two-Phase Spray Outlet (Right) — thickness scales with real valve opening! */}
                  <path
                    d="M 372 156 L 520 156"
                    stroke="#0EA5E9"
                    strokeWidth={Math.max(1.5, (needleOpenPct / 100) * 9)}
                    strokeDasharray="6 4"
                    className={needleOpenPct > 0 ? 'wire-flow-anim-px' : undefined}
                  />
                  <text x="454" y="143" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0284C7">
                    {needleOpenPct > 0 ? `节流雾化出 (${needleOpenPct}%)` : '零供液！低压抽空'}
                  </text>

                  {/* Moving Push-Rod & Tapered Needle (physically travels down as P1 wins!) */}
                  <g style={{ transform: `translateY(${diaphragmDropPx}px)`, transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}>
                    <line x1="360" y1="68" x2="360" y2="148" stroke="#334155" strokeWidth="4" />
                    <polygon points="348,148 372,148 360,168" fill="#0F172A" />
                  </g>

                  {/* Bottom Spring P3 & External Equalizer P2 */}
                  <path
                    d={`M 360 ${172 + diaphragmDropPx} L 348 186 L 372 198 L 348 210 L 372 222 L 360 236`}
                    fill="none"
                    stroke="#0F766E"
                    strokeWidth="2.5"
                  />
                  <text x="360" y="256" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F766E">
                    过热度调节弹簧 P3 ↑（出厂已定，95% 故障严禁乱拧！）
                  </text>

                  {/* External Equalizer Line from Suction Pipe back under Diaphragm */}
                  <path
                    d="M 650 188 L 650 232 L 402 232 L 402 190"
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="2"
                    strokeDasharray="5 3"
                  />
                  <text x="530" y="246" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#2563EB">
                    外平衡管 P2 ↑（取蒸发器出口真实吸气压力）
                  </text>
                </svg>
              </div>

              <div className={`verdict-box ${bulbLost ? 'is-alarm' : 'is-ok'}`}>
                <div className="verdict-title">
                  {bulbLost ? <AlertTriangle size={15} /> : <CheckCircle2 size={15} />}
                  <span>
                    {bulbLost
                      ? '感温包泄压 → P1 归零 → 弹簧把阀针彻底顶死！现场表现：低压极低、吸气过热度暴涨、蒸发器不结霜。'
                      : `拖动上方滑块感受动态闭环：回气越热 (${bulbTempC}℃) → P1 越强 → 膜片下压把阀针顶得越开 (${needleOpenPct}%) → 自动加大供液把过热度拉回安全区！`}
                  </span>
                </div>
                {onOpenKp && (
                  <button type="button" className="inline-ref" style={{ marginTop: 6 }} onClick={() => onOpenKp('ref.txv-eev')}>
                    精读 TXV 与 EEV 实战卡 →
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ---------- MODEL 3: CONTACTOR KM + THERMAL RELAY FR ELECTROMAGNET & PROBE ---------- */}
          {plateId === 'contactor' && (
            <div className="phy-stage">
              <div className="pill-row">
                <button
                  type="button"
                  className={`bp-btn ${coilEnergized ? 'primary' : ''}`}
                  onClick={() => setCoilEnergized((v) => !v)}
                >
                  <Power size={13} /> 线圈 A1–A2：{coilEnergized ? '已送 220V' : '未送电'}
                </button>
                <button
                  type="button"
                  className={`bp-btn ${frOverloadTripped ? 'primary' : ''}`}
                  onClick={() => setFrOverloadTripped((v) => !v)}
                >
                  <Flame size={13} /> {frOverloadTripped ? '复位热继 FR (95-96)' : '注入电机过载：FR 弯曲跳脱！'}
                </button>
                <button
                  type="button"
                  className={`bp-btn ${l1Pitted ? 'primary' : ''}`}
                  onClick={() => setL1Pitted((v) => !v)}
                >
                  <Zap size={13} /> {l1Pitted ? '更换新银触点' : '模拟故障：L1–T1 触点烧蚀虚接！'}
                </button>
              </div>

              <div className="anatomy-canvas-box">
                <svg viewBox="0 0 720 275" className="anatomy-svg" role="img" aria-label="交流接触器电磁吸合与热继电器弯曲跳脱动画">
                  {/* Upper Contactor Housing */}
                  <rect x="44" y="18" width="440" height="122" rx="8" fill="var(--sheet)" stroke="var(--ink)" strokeWidth="2" />
                  <text x="58" y="38" fontSize="12" fontWeight="700" fill="var(--ink)">
                    交流接触器 KM（点击任意端子对用右表实测压降！）
                  </text>

                  {/* 3 Main Power Poles + 13-14 Aux Pole with real mechanical moving bridge! */}
                  {[
                    { x: 100, top: '1/L1', bot: '2/T1', col: '#EAB308', id: 'L1-T1' as KmProbe },
                    { x: 185, top: '3/L2', bot: '4/T2', col: '#10B981', id: 'L1-T1' as KmProbe },
                    { x: 270, top: '5/L3', bot: '6/T3', col: '#EF4444', id: 'L1-T1' as KmProbe },
                    { x: 360, top: '13 NO', bot: '14 NO', col: '#2563EB', id: '13-14' as KmProbe },
                  ].map((p, idx) => (
                    <g key={p.top} className="schem-hit" onClick={() => setKmProbe(p.id)}>
                      <circle cx={p.x} cy="58" r="9" fill="var(--paper)" stroke={p.col} strokeWidth="2.2" />
                      <text x={p.x} y="48" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--ink-2)">{p.top}</text>
                      {/* Moving Contact Bridge */}
                      <line
                        x1={p.x}
                        y1={kmPulledIn ? 67 : 75}
                        x2={p.x}
                        y2={kmPulledIn ? 113 : 97}
                        stroke={idx === 0 && l1Pitted && kmPulledIn ? '#F97316' : kmPulledIn ? p.col : '#94A3B8'}
                        strokeWidth={kmPulledIn ? 4.5 : 3}
                        strokeDasharray={kmPulledIn ? '5 3' : undefined}
                        className={kmPulledIn ? 'wire-flow-anim-px' : undefined}
                      />
                      {idx === 0 && l1Pitted && kmPulledIn && (
                        <circle cx={p.x} cy="90" r="10" fill="#EF4444" fillOpacity="0.35" />
                      )}
                      <circle cx={p.x} cy="122" r="9" fill="var(--paper)" stroke={p.col} strokeWidth="2.2" />
                      <text x={p.x} y="138" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--ink-2)">{p.bot}</text>
                    </g>
                  ))}

                  {/* Electromagnet Coil A1-A2 */}
                  <g className="schem-hit" onClick={() => setKmProbe('A1-A2')}>
                    <rect
                      x="414"
                      y="52"
                      width="56"
                      height="68"
                      rx="5"
                      fill={kmPulledIn ? 'rgba(16,185,129,0.2)' : 'var(--paper)'}
                      stroke={kmPulledIn ? '#059669' : '#64748B'}
                      strokeWidth="2"
                    />
                    <text x="442" y="76" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--ink)">A1–A2</text>
                    <text x="442" y="94" textAnchor="middle" fontSize="10" fontWeight="700" fill={kmPulledIn ? '#059669' : '#64748B'}>
                      {kmPulledIn ? '吸合中!' : '释放'}
                    </text>
                    <text x="442" y="110" textAnchor="middle" fontSize="9" fill="var(--ink-3)">电磁线圈</text>
                  </g>

                  {/* Lower Thermal Overload Relay FR */}
                  <rect x="44" y="158" width="440" height="100" rx="8" fill="rgba(245,158,11,0.09)" stroke="#D97706" strokeWidth="1.8" />
                  <text x="58" y="178" fontSize="12" fontWeight="700" fill="#B45309">
                    热过载继电器 FR（双金属片过流弯曲 → 机械顶开 95-96！）
                  </text>

                  {/* 3 Bimetal Strips (physically bend when frOverloadTripped = true!) */}
                  {[100, 185, 270].map((bx) => (
                    <path
                      key={bx}
                      d={frOverloadTripped ? `M ${bx} 188 Q ${bx - 16} 214 ${bx - 4} 244` : `M ${bx} 188 L ${bx} 244`}
                      fill="none"
                      stroke={frOverloadTripped ? '#EF4444' : '#B45309'}
                      strokeWidth="4"
                    />
                  ))}

                  {/* 95-96 NC Contact Block */}
                  <g className="schem-hit" onClick={() => setKmProbe('95-96')}>
                    <rect
                      x="336"
                      y="188"
                      width="134"
                      height="56"
                      rx="5"
                      fill={frOverloadTripped ? 'rgba(239,68,68,0.22)' : 'var(--sheet)'}
                      stroke={frOverloadTripped ? '#EF4444' : '#059669'}
                      strokeWidth="2"
                    />
                    <text x="403" y="210" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={frOverloadTripped ? '#DC2626' : '#059669'}>
                      95 — 96 (NC 常闭)
                    </text>
                    <text x="403" y="230" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--ink)">
                      {frOverloadTripped ? '已顶开断电！(需查因复位)' : '闭合导通 (正常)'}
                    </text>
                  </g>

                  {/* Right Side: Live Fluke-Style Digital Multimeter Readout */}
                  <rect x="504" y="18" width="200" height="240" rx="8" fill="#0B1929" stroke="#1E3A5F" strokeWidth="2" />
                  <text x="520" y="42" fontSize="10.5" fontWeight="700" fill="#93C5FD">DIGITAL MULTIMETER · AC V</text>
                  <rect x="518" y="54" width="172" height="58" rx="4" fill="#13263A" stroke="#2563EB" />
                  <text
                    x="604"
                    y="92"
                    textAnchor="middle"
                    fontSize="24"
                    fontWeight="700"
                    fill={kmRead.tone === 'alarm' ? '#F87171' : kmRead.tone === 'warn' ? '#FBBF24' : '#34D399'}
                  >
                    {kmRead.val}
                  </text>
                  <text x="520" y="132" fontSize="11" fontWeight="700" fill="#E2E8F0">当前表笔测点：{kmProbe}</text>
                  <text x="520" y="156" fontSize="10.5" fill="#94A3B8">点击下方切换红黑表笔位置：</text>
                  {(['L1-T1', 'A1-A2', '95-96', '13-14'] as KmProbe[]).map((pr, idx) => (
                    <g
                      key={pr}
                      className="schem-hit"
                      onClick={() => setKmProbe(pr)}
                    >
                      <rect
                        x={idx % 2 === 0 ? 518 : 608}
                        y={idx < 2 ? 172 : 210}
                        width="82"
                        height="30"
                        rx="4"
                        fill={kmProbe === pr ? '#2563EB' : '#1E293B'}
                        stroke={kmProbe === pr ? '#60A5FA' : '#334155'}
                      />
                      <text
                        x={idx % 2 === 0 ? 559 : 649}
                        y={idx < 2 ? 191 : 229}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="700"
                        fill="#fff"
                      >
                        {pr}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>

              <div className={`verdict-box is-${kmRead.tone}`}>
                <div className="verdict-title">
                  <Gauge size={15} />
                  <span>测点 {kmProbe} → {kmRead.val}：{kmRead.note}</span>
                </div>
                {onOpenKp && (
                  <button type="button" className="inline-ref" style={{ marginTop: 6 }} onClick={() => onOpenKp('ctrl.contactor')}>
                    精读接触器与热继实战卡 →
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ---------- MODEL 4: COLDROOM PUMP-DOWN & 4-STEP DEFROST ---------- */}
          {plateId === 'pumpdown' && (
            <div className="phy-stage">
              <div className="pill-row">
                {(
                  [
                    ['cool', '① 正常制冷'],
                    ['pumping', '② 库温到：关阀抽空'],
                    ['stopped', '③ LP 低压停压机'],
                    ['llsv-leak', '④ 故障：电磁阀内漏短周期!'],
                    ['defrost', '⑤ 电热化霜 + 滴水延时'],
                  ] as [PumpdownStage, string][]
                ).map(([st, lbl]) => (
                  <button
                    key={st}
                    type="button"
                    className={`bp-btn ${pdStage === st ? 'primary' : ''}`}
                    onClick={() => setPdStage(st)}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <div className="anatomy-canvas-box">
                <svg viewBox="0 0 720 260" className="anatomy-svg" role="img" aria-label="商超冷库抽空停机与化霜四步状态动画">
                  {/* Receiver -> LLSV -> Evaporator -> Suction -> Compressor */}
                  <rect x="24" y="34" width="110" height="68" rx="10" fill="rgba(245,158,11,0.14)" stroke="#D97706" strokeWidth="2" />
                  <text x="79" y="64" textAnchor="middle" fontSize="12" fontWeight="700" fill="#B45309">高压储液器</text>
                  <text x="79" y="84" textAnchor="middle" fontSize="10" fill="var(--ink-2)">
                    {pdStage === 'stopped' || pdStage === 'defrost' ? '液态冷媒已全收回!' : '供液中'}
                  </text>

                  {/* Liquid Line into LLSV */}
                  <path
                    d="M 134 68 L 222 68"
                    stroke="#F59E0B"
                    strokeWidth="4.5"
                    strokeDasharray="6 4"
                    className={pdMeta.llsvOpen || pdStage === 'llsv-leak' ? 'wire-flow-anim-px' : undefined}
                  />

                  {/* Solenoid Valve LLSV */}
                  <rect
                    x="222"
                    y="40"
                    width="114"
                    height="56"
                    rx="6"
                    fill={pdMeta.llsvOpen ? 'rgba(16,185,129,0.18)' : pdStage === 'llsv-leak' ? 'rgba(239,68,68,0.22)' : 'var(--sheet)'}
                    stroke={pdMeta.llsvOpen ? '#059669' : pdStage === 'llsv-leak' ? '#EF4444' : '#64748B'}
                    strokeWidth="2.2"
                  />
                  <text x="279" y="64" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--ink)">供液电磁阀 LLSV</text>
                  <text x="279" y="82" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={pdMeta.llsvOpen ? '#059669' : '#DC2626'}>
                    {pdMeta.llsvOpen ? '● 通电打开' : pdStage === 'llsv-leak' ? '✖ 断电但内漏渗液!' : '■ 断电严密截断'}
                  </text>

                  {/* Liquid Line to Evaporator */}
                  <path
                    d="M 336 68 L 436 68"
                    stroke={pdStage === 'llsv-leak' ? '#EF4444' : '#38BDF8'}
                    strokeWidth="4"
                    strokeDasharray="6 4"
                    className={pdMeta.llsvOpen || pdStage === 'llsv-leak' ? 'wire-flow-anim-px' : undefined}
                  />

                  {/* Coldroom Evaporator Coil + Heater + Fan */}
                  <rect
                    x="436"
                    y="24"
                    width="256"
                    height="112"
                    rx="10"
                    fill={pdMeta.heaterOn ? 'rgba(239,68,68,0.12)' : 'rgba(56,189,248,0.14)'}
                    stroke={pdMeta.heaterOn ? '#EF4444' : '#0284C7'}
                    strokeWidth="2"
                  />
                  <text x="564" y="46" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--ink)">
                    冷库蒸发器冷风机
                  </text>
                  <text x="564" y="68" textAnchor="middle" fontSize="11" fontWeight="700" fill={pdMeta.heaterOn ? '#DC2626' : '#0369A1'}>
                    化霜电热管：{pdMeta.heaterOn ? '🔥 红热融冰中（探头控 10℃ 停热）' : '关闭'}
                  </text>
                  <text x="564" y="90" textAnchor="middle" fontSize="11" fontWeight="700" fill={pdMeta.fanOn ? '#059669' : '#D97706'}>
                    蒸发器风扇：{pdMeta.fanOn ? '● 送冷风中' : '■ 停风 + 滴水延时 3–5 分钟防甩冰！'}
                  </text>
                  <text x="564" y="114" textAnchor="middle" fontSize="10.5" fill="var(--ink-2)">
                    盘管霜层状态：{pdMeta.heaterOn ? '正在融化排入排水盘' : `薄霜 (${pdMeta.frostPct}%)`}
                  </text>

                  {/* Suction Line back to LP Switch & Compressor */}
                  <path
                    d="M 564 136 L 564 206 L 346 206"
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="4.5"
                    strokeDasharray="7 5"
                    className={pdMeta.compOn ? 'wire-flow-anim-px' : undefined}
                  />

                  {/* LP Switch + Live Suction Gauge */}
                  <rect
                    x="208"
                    y="168"
                    width="138"
                    height="72"
                    rx="6"
                    fill={pdMeta.suctionBar <= 0.6 ? 'rgba(245,158,11,0.18)' : 'var(--sheet)'}
                    stroke="#2563EB"
                    strokeWidth="2"
                  />
                  <text x="277" y="192" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--ink)">低压开关 LP</text>
                  <text x="277" y="212" textAnchor="middle" fontSize="14" fontWeight="700" fill="#2563EB">
                    吸气 {pdMeta.suctionBar.toFixed(1)} bar
                  </text>
                  <text x="277" y="229" textAnchor="middle" fontSize="9.5" fill="var(--ink-3)">
                    {pdMeta.suctionBar <= 0.6 ? '已跌至 0.5 bar 断开停机' : '高于启动值 → 闭合'}
                  </text>

                  {/* Compressor */}
                  <path
                    d="M 208 206 L 142 206"
                    stroke="#2563EB"
                    strokeWidth="4.5"
                    strokeDasharray="6 4"
                    className={pdMeta.compOn ? 'wire-flow-anim-px' : undefined}
                  />
                  <rect
                    x="24"
                    y="168"
                    width="118"
                    height="72"
                    rx="8"
                    fill={pdMeta.compOn ? 'rgba(16,185,129,0.16)' : 'var(--sheet)'}
                    stroke={pdMeta.compOn ? '#059669' : '#64748B'}
                    strokeWidth="2"
                  />
                  <text x="83" y="198" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink)">压缩机 KM</text>
                  <text x="83" y="220" textAnchor="middle" fontSize="11" fontWeight="700" fill={pdMeta.compOn ? '#059669' : '#64748B'}>
                    {pdMeta.compOn ? '● 运行抽气中' : '■ 安全停机'}
                  </text>
                </svg>
              </div>

              <div className={`verdict-box ${pdMeta.tone}`}>
                <div className="verdict-title">
                  {pdMeta.tone === 'is-alarm' ? <AlertTriangle size={15} /> : <Snowflake size={15} />}
                  <span>{pdMeta.headline}</span>
                </div>
                {onOpenKp && (
                  <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                    <button type="button" className="inline-ref" onClick={() => onOpenKp('coldchain.pumpdown-cycle')}>
                      精读抽空停机卡 →
                    </button>
                    <button type="button" className="inline-ref" onClick={() => onOpenKp('coldchain.defrost-sequence')}>
                      精读化霜四步铁律 →
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </Tabs.Content>

        {/* ===================== SUB-TAB 2: MULTIMETER LAB ===================== */}
        <Tabs.Content value="multimeter" className="bench-body">
          <CircuitMultimeterLab onOpenKp={onOpenKp ?? (() => {})} />
        </Tabs.Content>

        {/* ===================== SUB-TAB 3: PURE FIELD ELECTRICAL LABS (NO EXAM BLOAT) ===================== */}
        {!compact && (
          <Tabs.Content value="field-elec" className="bench-body">
            <ElectricalLabs initialLab="star-delta" />
          </Tabs.Content>
        )}
      </Tabs.Root>
    </div>
  );
};
