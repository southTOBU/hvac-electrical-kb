import React, { useState } from 'react';
import * as Slider from '@radix-ui/react-slider';
import * as Tabs from '@radix-ui/react-tabs';
import { Camera, Eye, Layers, RotateCcw, Wrench } from 'lucide-react';
import { CircuitMultimeterLab } from './CircuitMultimeterLab';
import { ElectricalLabs } from './ElectricalLabs';

interface ObjectAnatomyDeckProps {
  compact?: boolean;
  onOpenKp?: (kpId: string) => void;
}

type PlateId = 'chiller' | 'txv' | 'contactor' | 'pumpdown';

interface HotspotItem {
  code: string;
  label: string;
  role: string;
  check: string;
  kp: string;
}

const PLATES: Record<
  PlateId,
  {
    title: string;
    subtitle: string;
    kp: string;
    hotspots: HotspotItem[];
  }
> = {
  chiller: {
    title: '水冷螺杆冷水机组：壳管双水路与冷媒环',
    subtitle: '拖动“拆解”滑块分离蒸发器、冷凝器、压缩机与水室，点击测点看现场实操判据。',
    kp: 'chiller.approach-temp',
    hotspots: [
      {
        code: 'COMP',
        label: '半封闭双螺杆压缩机 + 滑阀',
        role: '靠油压活塞推滑阀实现 25%–100% 无级能量调节，星-三角或软启降压起步。',
        check: '停机测油底壳须温热（预热 12h）；运行钳测三相电流平衡度 <5%。',
        kp: 'chiller.screw-capacity-oil',
      },
      {
        code: 'COND',
        label: '壳管式冷凝器（冷却水 32→37℃）',
        role: '管内走冷却塔水，壳侧走高压冷媒蒸气；结垢时冷凝趋近温差 Approach 飙升 >5K。',
        check: '测冷却水出水温度并与高压饱和温做差：水凉仍跳高压 = 必是铜管结水垢！',
        kp: 'chiller.approach-temp',
      },
      {
        code: 'EVAP',
        label: '满液/干式蒸发器（冷冻水 12→7℃）',
        role: '出口必装靶式/压差水流开关与 3–4℃ 防冻探头，严禁短接以防 20 秒冻裂铜管。',
        check: '查进出水压差 ΔP 判断 Y 滤是否焊渣堵塞，核对 7℃ 出水防冻底线。',
        kp: 'chiller.hydronics-flow',
      },
      {
        code: 'EXV',
        label: '电子膨胀阀 / 节流孔板',
        role: '维持蒸发器液位与吸气过热度 5–8K，防止液态冷媒回流打碎螺杆转子。',
        check: '断电测步进线圈阻值平衡（常见 40–100Ω），开机听阀体复位咔嗒声。',
        kp: 'inv.eev',
      },
    ],
  },
  txv: {
    title: '热力膨胀阀（TXV）：三力平衡与外平衡管',
    subtitle: 'TXV 不是定死开度的水龙头，而是靠感温包压力 P1 对抗蒸发压力 P2 + 弹簧力 P3 动态追过热度。',
    kp: 'ref.txv-eev',
    hotspots: [
      {
        code: 'P1',
        label: '感温包 + 动力头膜片（向下的开阀力）',
        role: '紧绑在蒸发器出口吸气管 4 点或 8 点钟位置，感应回气温度升高即推开阀针加供液。',
        check: '感温包绝不可松脱或漏气——泄压后膜片失去开阀力，阀针死关导致低压抽空！',
        kp: 'ref.txv-eev',
      },
      {
        code: 'P2',
        label: '外平衡管（向上的关阀力）',
        role: '多路分液头商业蒸发器压降大，必须用外平衡管从蒸发器出口取真实吸气压力。',
        check: '若把内平衡阀误装在大分液头冷风机上，会导致蒸发器严重供液不足、过热度过高。',
        kp: 'ref.txv-eev',
      },
      {
        code: 'P3',
        label: '底部过热度调节弹簧（出厂已定）',
        role: '决定静态过热度设定值（通常 5–7K），出厂已精准标定。',
        check: '老师傅铁律：95% 的 TXV 故障是脏堵/感温包脱落/缺氟，严禁上来乱拧调节杆！',
        kp: 'mind.cost-irreversible-gate',
      },
    ],
  },
  contactor: {
    title: '交流接触器 KM + 热继电器 FR：实物桩头寻线图',
    subtitle: '把教科书符号映射回电控箱里真正的螺钉端子：1/3/5 进、2/4/6 出、13-14 自锁、95-96 常闭保护。',
    kp: 'ctrl.contactor',
    hotspots: [
      {
        code: 'L1-L3',
        label: '顶部主触点 1/L1 · 3/L2 · 5/L3 → 2/T1 · 4/T2 · 6/T3',
        role: '承载三相 380V/400V 压缩机与水泵大电流，易因频繁短周期启停烧黑粘连。',
        check: '带载测同相上下口压降（1/L1 ↔ 2/T1）：正常 <0.5V，若测出 >2V 甚至 40V 说明触点严重烧蚀虚接！',
        kp: 'ctrl.contactor',
      },
      {
        code: 'A1-A2',
        label: '顶部/侧部电磁线圈 A1 — A2',
        role: '常见 220V AC 或 24V AC 控制电源，得电产生吸力拉下衔铁闭合主触点。',
        check: '接触器不吸时先测 A1-A2 电压：有 220V 不吸=线圈烧断；0V=上级串联安全链断开（切二分法）。',
        kp: 'draw.control-circuit',
      },
      {
        code: '13-14',
        label: '常开辅助触点 13-14 (NO 自锁)',
        role: '并联在绿色启动按钮 SB2 两端，松手后维持线圈得电；停电自动弹开实现失压防自启。',
        check: '按住启动转、松手就停 = 13-14 辅助触点虚接或自锁线松脱！',
        kp: 'draw.control-circuit',
      },
      {
        code: '95-96',
        label: '热继电器 FR 常闭辅助触点 95-96 (NC)',
        role: '串联在控制回路最末端，双金属片过流弯曲跳脱后切断 KM 线圈；带红色手动/自动复位钮。',
        check: '万用表测 95-96 两端：正常闭合压降 0V；跳脱断开时两端吃满 220V 压差！复位前必先查为何过载！',
        kp: 'ctrl.thermal-relay',
      },
    ],
  },
  pumpdown: {
    title: '商超冷库核心：抽空停机（Pump-down）+ 化霜控制链',
    subtitle: '新西兰 342111 面试必考：温控器不直接停压缩机，而是关供液电磁阀让低压开关抽空停机！',
    kp: 'coldchain.pumpdown-cycle',
    hotspots: [
      {
        code: 'TC',
        label: '冷库温控器（Dixell / Carel / Danfoss）',
        role: '库温达标时只断开供液电磁阀 LLSV，切断进入蒸发器的液态冷媒。',
        check: '核对 Setpoint、回差 Diff 与化霜终止探头温度（常见 8–12°C）。',
        kp: 'coldchain.display-cases-ctrl',
      },
      {
        code: 'LLSV',
        label: '供液管电磁阀（Liquid Line Solenoid Valve）',
        role: '断电关闭截断液路；若阀芯卡杂物关不严内漏，停机后低压迅速回升导致压机几十秒反复重启动！',
        check: '停机手摸电磁阀后段若持续微凉嘶嘶响，且低压表快速攀升 = 电磁阀内漏。',
        kp: 'coldchain.pumpdown-cycle',
      },
      {
        code: 'LP',
        label: '低压压力开关（Low Pressure Cut-out）',
        role: '压缩机继续把蒸发器残余冷媒抽进储液器，待低压跌至设定停机值才真正切断 KM 线圈。',
        check: '彻底杜绝停机液态迁移与带液启动液击！需合理设定 Cut-out 与 Diff 回差防短周期。',
        kp: 'ctrl.pressure-switch',
      },
      {
        code: 'DF',
        label: '化霜电热管 + 滴水延时风机联锁',
        role: '化霜四步铁律：关阀抽空 → 电热融冰 → 探头到温停热 → 滴水延时 3–5 分钟后再启冷风机防甩冰！',
        check: '盘管结成厚冰砖必先钳测化霜加热管电流（是否烧断开路）与查化霜终止探头漂移。',
        kp: 'coldchain.defrost-sequence',
      },
    ],
  },
};

const REAL_SITE_PHOTOS = [
  {
    src: '/field-media/plant-room.jpg',
    title: '大型商业冷水机房总管与保温阀门区',
    focus: '进机房前 30 秒扫描：查冷冻/冷却泵压力表前后压差（判 Y 滤堵塞）、看阀门开度指示与地面油水渗漏。',
    checks: ['确认泵进出口压差计读数与设计扬程匹配', '检查电动蝶阀执行器机械指针是否真在 OPEN 位', '目视保温层有无凝露滴水（保温破损防结露）'],
    kp: 'chiller.hydronics-flow',
  },
  {
    src: '/field-media/panel-testing.jpg',
    title: '商业强电控制柜万用表带电排故现场',
    focus: '打开铁皮柜先目视有无发黑焦痕/松脱线鼻子，再用 CAT III 600V 万用表按二分法顺着端子排抓断点。',
    checks: ['带电作业戴绝缘防护、严防表笔金属尖滑脱相间短路', '三相入线先测 L1-L2 / L2-L3 / L3-L1 线电压平衡度', '查接触器主触点压降与热继 95-96 是否吃全压'],
    kp: 'mind.half-split-search',
  },
  {
    src: '/field-media/copper-pipes.jpg',
    title: '商用制冷铜管路、分歧管与保温施工',
    focus: '识别气液双管管径差（细管高压液管、粗管低压回气管）、检查立管回油弯（P-trap）与充氮焊焊口光洁度。',
    checks: ['手摸细液管微温、粗回气管冰凉结露不结霜', 'VRF 分歧管必须严格水平或垂直安装，严禁斜装偏流', '管接头油渍 = 制冷剂慢漏铁证（油跑不掉）'],
    kp: 'craft.nitrogen-brazing',
  },
  {
    src: '/field-media/service-outdoor.jpg',
    title: '屋面/室外商业冷凝机组与换热翅片巡检',
    focus: '风冷主机夏季报高压跳机 70% 是翅片糊满油灰或室外直流风机堵转导致散热崩溃。',
    checks: ['逆光手电筒斜照翅片深处检查柳絮油灰穿透度', '检查室外冷凝风机转向与变频驱动电流', '查室外隔离刀开关（Rotary Isolator）LOTO 挂锁位置'],
    kp: 'chiller.vrf-diagnostics',
  },
];

export const ObjectAnatomyDeck: React.FC<ObjectAnatomyDeckProps> = ({ compact = false, onOpenKp }) => {
  const [section, setSection] = useState<'plates' | 'multimeter' | 'stardelta' | 'photos'>('plates');
  const [plateId, setPlateId] = useState<PlateId>('chiller');
  const [explode, setExplode] = useState<number>(35);
  const [activeHotspotIdx, setActiveHotspotIdx] = useState<number>(0);
  const [activePhotoIdx, setActivePhotoIdx] = useState<number>(0);
  const [revealPhotoChecks, setRevealPhotoChecks] = useState<boolean>(false);

  const plate = PLATES[plateId];
  const hotspot = plate.hotspots[activeHotspotIdx % plate.hotspots.length];
  const photo = REAL_SITE_PHOTOS[activePhotoIdx];
  const shift = (explode / 100) * 26;

  return (
    <div className={`bench-shell ${compact ? 'is-compact' : ''}`}>
      <Tabs.Root value={section} onValueChange={(v) => setSection(v as 'plates' | 'multimeter' | 'stardelta' | 'photos')}>
        <div className="bench-header">
          <div className="bench-title-row">
            <Layers size={16} className="icon-accent" />
            <h3 className="bench-title">现实物件解剖、万用表电路与实拍点检舱</h3>
          </div>
          <Tabs.List className="bench-tabs" aria-label="物件解剖模式">
            <Tabs.Trigger value="plates" className="bench-tab-btn">
              可拆解硬件图板
            </Tabs.Trigger>
            <Tabs.Trigger value="multimeter" className="bench-tab-btn">
              万用表电路台
            </Tabs.Trigger>
            {!compact && (
              <Tabs.Trigger value="stardelta" className="bench-tab-btn">
                星三角与兆欧表台
              </Tabs.Trigger>
            )}
            <Tabs.Trigger value="photos" className="bench-tab-btn">
              真实机房实拍
            </Tabs.Trigger>
          </Tabs.List>
        </div>

        {/* SUB-TAB 1: Interactive Explodable Hardware Plates */}
        <Tabs.Content value="plates" className="bench-body">
          <div className="pill-row">
            {(
              [
                ['chiller', '冷水机壳管与水路'],
                ['txv', 'TXV 三力平衡'],
                ['contactor', '接触器/热继实物桩头'],
                ['pumpdown', '冷库抽空与化霜链'],
              ] as [PlateId, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`filter-pill ${plateId === id ? 'active' : ''}`}
                onClick={() => {
                  setPlateId(id);
                  setActiveHotspotIdx(0);
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="slider-row" style={{ marginBottom: 10 }}>
            <div className="slider-meta">
              <span className="slider-label">
                <Wrench size={13} /> 视图拆解展开度（Explode）
              </span>
              <span className="mono slider-val">{explode}%</span>
            </div>
            <Slider.Root
              className="rx-slider-root"
              value={[explode]}
              min={0}
              max={100}
              step={1}
              onValueChange={(a) => setExplode(a[0])}
            >
              <Slider.Track className="rx-slider-track">
                <Slider.Range className="rx-slider-range" />
              </Slider.Track>
              <Slider.Thumb className="rx-slider-thumb" aria-label="视图拆解展开度" />
            </Slider.Root>
          </div>

          {/* Crisp Interactive Engineering Schematic SVG */}
          <div className="anatomy-canvas-box">
            <svg viewBox="0 0 480 215" className="anatomy-svg" role="img" aria-label={plate.title}>
              {plateId === 'chiller' && (
                <>
                  {/* Condenser shell (top right, shifts up-right on explode) */}
                  <g transform={`translate(${shift * 0.6}, ${-shift * 0.45})`}>
                    <rect x="245" y="34" width="185" height="54" rx="12" fill="var(--vermilion-soft)" stroke="var(--vermilion)" strokeWidth="1.6" />
                    <line x1="262" y1="52" x2="412" y2="52" stroke="var(--vermilion)" strokeWidth="1" strokeDasharray="4 3" />
                    <line x1="262" y1="68" x2="412" y2="68" stroke="var(--vermilion)" strokeWidth="1" strokeDasharray="4 3" />
                    <text x="260" y="27" fontSize="11" fontWeight="700" fill="var(--vermilion)">冷凝器 (冷却水 32→37℃)</text>
                  </g>
                  {/* Evaporator shell (bottom left, shifts down-left on explode) */}
                  <g transform={`translate(${-shift * 0.6}, ${shift * 0.45})`}>
                    <rect x="44" y="128" width="195" height="56" rx="12" fill="var(--cobalt-soft)" stroke="var(--cobalt)" strokeWidth="1.6" />
                    <line x1="60" y1="148" x2="224" y2="148" stroke="var(--cobalt)" strokeWidth="1" strokeDasharray="4 3" />
                    <line x1="60" y1="164" x2="224" y2="164" stroke="var(--cobalt)" strokeWidth="1" strokeDasharray="4 3" />
                    <text x="48" y="201" fontSize="11" fontWeight="700" fill="var(--cobalt)">蒸发器 (冷冻水 12→7℃ · 必装水流开关)</text>
                  </g>
                  {/* Compressor (center-left top) */}
                  <g transform={`translate(${-shift * 0.35}, ${-shift * 0.55})`}>
                    <rect x="82" y="36" width="112" height="54" rx="6" fill="var(--sunken)" stroke="var(--ink)" strokeWidth="1.8" />
                    <text x="95" y="60" fontSize="11" fontWeight="700" fill="var(--ink)">螺杆压缩机</text>
                    <text x="95" y="76" fontSize="9.5" fill="var(--ink-3)" className="mono">380V Y-Δ · 滑阀</text>
                  </g>
                  {/* Expansion Valve (bottom right) */}
                  <g transform={`translate(${shift * 0.5}, ${shift * 0.4})`}>
                    <polygon points="315,140 345,156 315,172" fill="var(--amber-soft)" stroke="var(--amber)" strokeWidth="1.6" />
                    <polygon points="375,140 345,156 375,172" fill="var(--amber-soft)" stroke="var(--amber)" strokeWidth="1.6" />
                    <text x="304" y="190" fontSize="10.5" fontWeight="700" fill="var(--amber)">电子膨胀阀 EEV</text>
                  </g>
                  {/* Connecting arrows */}
                  <line x1="194" y1="62" x2="245" y2="62" stroke="var(--vermilion)" strokeWidth="2.2" />
                  <line x1="345" y1="88" x2="345" y2="140" stroke="var(--amber)" strokeWidth="2" />
                  <line x1="315" y1="156" x2="239" y2="156" stroke="var(--cobalt)" strokeWidth="2" />
                  <line x1="138" y1="128" x2="138" y2="90" stroke="var(--cobalt)" strokeWidth="2.2" />
                </>
              )}

              {plateId === 'txv' && (
                <>
                  {/* Power Head (shifts up) */}
                  <g transform={`translate(0, ${-shift * 0.8})`}>
                    <ellipse cx="220" cy="48" rx="46" ry="18" fill="var(--amber-soft)" stroke="var(--amber)" strokeWidth="1.8" />
                    <text x="176" y="52" fontSize="11" fontWeight="700" fill="var(--amber)">动力头膜片 P1 ↓</text>
                    <path d="M 266 48 Q 340 48 355 110" fill="none" stroke="var(--amber)" strokeWidth="1.5" strokeDasharray="4 2" />
                    <rect x="336" y="110" width="44" height="16" rx="4" fill="var(--amber)" />
                    <text x="330" y="142" fontSize="10" fontWeight="700" fill="var(--ink)">感温包 (4/8点)</text>
                  </g>
                  {/* Valve Body (center) */}
                  <rect x="178" y="88" width="84" height="52" rx="4" fill="var(--sunken)" stroke="var(--ink)" strokeWidth="1.8" />
                  <text x="190" y="118" fontSize="11" fontWeight="700" fill="var(--ink)">阀针/节流口</text>
                  <line x1="60" y1="114" x2="178" y2="114" stroke="var(--vermilion)" strokeWidth="3" />
                  <text x="64" y="104" fontSize="10" fill="var(--vermilion)">高压过冷液进</text>
                  <line x1="262" y1="114" x2="335" y2="114" stroke="var(--cobalt)" strokeWidth="3" />
                  <text x="268" y="104" fontSize="10" fill="var(--cobalt)">两相雾化出</text>
                  {/* Spring + External Equalizer (shifts down) */}
                  <g transform={`translate(0, ${shift * 0.8})`}>
                    <rect x="198" y="144" width="44" height="44" rx="4" fill="var(--cobalt-soft)" stroke="var(--cobalt)" strokeWidth="1.5" />
                    <text x="172" y="170" fontSize="10.5" fontWeight="700" fill="var(--cobalt)">弹簧 P3 ↑ + 外平衡 P2 ↑</text>
                  </g>
                </>
              )}

              {plateId === 'contactor' && (
                <>
                  {/* Contactor KM top */}
                  <g transform={`translate(0, ${-shift * 0.4})`}>
                    <rect x="74" y="24" width="332" height="82" rx="6" fill="var(--sunken)" stroke="var(--ink)" strokeWidth="1.8" />
                    <text x="88" y="42" fontSize="11" fontWeight="700" fill="var(--ink)">交流接触器 KM 实物端子排</text>
                    {['1/L1', '3/L2', '5/L3', '13 NO', 'A1'].map((lbl, idx) => (
                      <g key={lbl}>
                        <circle cx={108 + idx * 66} cy="62" r="10" fill="var(--sheet)" stroke={idx < 3 ? 'var(--vermilion)' : 'var(--cobalt)'} strokeWidth="1.8" />
                        <text x={92 + idx * 66} y="88" fontSize="10" className="mono" fill="var(--ink)">{lbl}</text>
                      </g>
                    ))}
                  </g>
                  {/* Thermal Relay FR bottom */}
                  <g transform={`translate(0, ${shift * 0.55})`}>
                    <rect x="74" y="122" width="332" height="72" rx="6" fill="var(--amber-soft)" stroke="var(--amber)" strokeWidth="1.6" />
                    <text x="88" y="142" fontSize="11" fontWeight="700" fill="var(--amber)">热继电器 FR（双金属片过载保护）</text>
                    {['2/T1', '4/T2', '6/T3', '95 NC', '96 NC'].map((lbl, idx) => (
                      <g key={lbl}>
                        <rect x={92 + idx * 64} y="154" width="40" height="24" rx="3" fill="var(--sheet)" stroke="var(--ink-2)" strokeWidth="1.3" />
                        <text x={96 + idx * 64} y="170" fontSize="9.5" className="mono" fill="var(--ink)">{lbl}</text>
                      </g>
                    ))}
                  </g>
                </>
              )}

              {plateId === 'pumpdown' && (
                <>
                  <g transform={`translate(${-shift * 0.4}, 0)`}>
                    <rect x="26" y="42" width="104" height="54" rx="6" fill="var(--cobalt-soft)" stroke="var(--cobalt)" strokeWidth="1.6" />
                    <text x="38" y="66" fontSize="11" fontWeight="700" fill="var(--cobalt)">温控器 TC</text>
                    <text x="38" y="82" fontSize="9.5" fill="var(--ink-2)">库温够只断阀</text>
                  </g>
                  <line x1="130" y1="69" x2="178" y2="69" stroke="var(--ink)" strokeWidth="1.8" />
                  <rect x="178" y="42" width="118" height="54" rx="6" fill="var(--amber-soft)" stroke="var(--amber)" strokeWidth="1.6" />
                  <text x="190" y="66" fontSize="11" fontWeight="700" fill="var(--amber)">供液电磁阀 LLSV</text>
                  <text x="190" y="82" fontSize="9.5" fill="var(--ink-2)">关阀截断液态冷媒</text>

                  <g transform={`translate(${shift * 0.4}, ${shift * 0.3})`}>
                    <rect x="334" y="42" width="120" height="54" rx="6" fill="var(--vermilion-soft)" stroke="var(--vermilion)" strokeWidth="1.6" />
                    <text x="346" y="66" fontSize="11" fontWeight="700" fill="var(--vermilion)">低压开关 LP</text>
                    <text x="346" y="82" fontSize="9.5" fill="var(--ink-2)">抽空跌压才停 KM</text>
                  </g>

                  <rect x="74" y="136" width="336" height="52" rx="6" fill="var(--sunken)" stroke="var(--ink)" strokeWidth="1.4" />
                  <text x="90" y="158" fontSize="11" fontWeight="700" fill="var(--ink)">化霜四步链：关阀抽空 → 电热/热气融冰 → 终止探头停热 → 滴水延时 3-5min 启风机</text>
                  <text x="90" y="176" fontSize="9.5" fill="var(--ink-3)">严禁化霜刚停立刻开冷风机，否则融水被冷风甩满蒸发器立刻二次结冰砖！</text>
                </>
              )}
            </svg>
          </div>

          {/* Clickable Component Hotspot Inspector */}
          <div className="pill-row">
            {plate.hotspots.map((hs, idx) => (
              <button
                key={hs.code}
                type="button"
                className={`filter-pill ${activeHotspotIdx === idx ? 'active' : ''}`}
                onClick={() => setActiveHotspotIdx(idx)}
              >
                <span className="mono">{hs.code}</span> · {hs.label.split('（')[0].slice(0, 12)}
              </button>
            ))}
          </div>

          <div className="hotspot-detail">
            <h4 style={{ margin: '0 0 6px', fontSize: 14.5 }}>{hotspot.label}</h4>
            <p style={{ margin: '0 0 6px', fontSize: 13.5, color: 'var(--ink-2)' }}>
              <strong>物理作用：</strong>
              {hotspot.role}
            </p>
            <p style={{ margin: '0 0 8px', fontSize: 13.5, color: 'var(--ink)' }}>
              <strong>现场测点：</strong>
              {hotspot.check}
            </p>
            {onOpenKp && (
              <button type="button" className="inline-ref" onClick={() => onOpenKp(hotspot.kp)}>
                精读知识点：{hotspot.kp}
              </button>
            )}
          </div>
        </Tabs.Content>

        {/* SUB-TAB 2: Embedded CircuitMultimeterLab */}
        <Tabs.Content value="multimeter" className="bench-body">
          <CircuitMultimeterLab onOpenKp={onOpenKp ?? (() => {})} />
        </Tabs.Content>

        {/* SUB-TAB 3: Resurrected Star-Delta / Self-Latch / Megger Labs */}
        {!compact && (
          <Tabs.Content value="stardelta" className="bench-body">
            <ElectricalLabs initialLab="star-delta" />
          </Tabs.Content>
        )}

        {/* SUB-TAB 3: Real Field Photos X-Ray Inspection */}
        <Tabs.Content value="photos" className="bench-body">
          <div className="pill-row">
            {REAL_SITE_PHOTOS.map((p, idx) => (
              <button
                key={p.src}
                type="button"
                className={`filter-pill ${activePhotoIdx === idx ? 'active' : ''}`}
                onClick={() => {
                  setActivePhotoIdx(idx);
                  setRevealPhotoChecks(false);
                }}
              >
                <Camera size={12} /> 实景 {idx + 1}
              </button>
            ))}
          </div>

          <div className="photo-inspect-wrap">
            <img src={photo.src} alt={photo.title} className="site-photo-img" loading="lazy" />
            <div className="photo-caption">
              <h4 style={{ margin: '0 0 6px', fontSize: 15 }}>{photo.title}</h4>
              <p style={{ margin: '0 0 10px', fontSize: 13.5, color: 'var(--ink-2)' }}>{photo.focus}</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="bp-btn primary"
                  onClick={() => setRevealPhotoChecks((v) => !v)}
                >
                  {revealPhotoChecks ? <RotateCcw size={13} /> : <Eye size={13} />}
                  {revealPhotoChecks ? '隐藏老师傅点检清单' : '先自己看图 10 秒，再揭晓老师傅查哪 3 处'}
                </button>
                {onOpenKp && (
                  <button type="button" className="bp-btn" onClick={() => onOpenKp(photo.kp)}>
                    打开对应教材 ({photo.kp})
                  </button>
                )}
              </div>
              {revealPhotoChecks && (
                <ul className="photo-checklist">
                  {photo.checks.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
};
