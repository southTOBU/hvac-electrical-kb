import React, { useMemo, useState } from 'react';
import * as Slider from '@radix-ui/react-slider';
import * as Tabs from '@radix-ui/react-tabs';
import NumberFlow from '@number-flow/react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Droplets,
  Flame,
  Gauge,
  RotateCcw,
  Thermometer,
  Wind,
} from 'lucide-react';
import {
  getVacuumDecaySeries,
  REFRIGERANTS,
  RefrigerantId,
  solveThermoCycle,
  THERMO_FAULT_PRESETS,
  ThermoFaultId,
  VacuumDecayCase,
} from '../engines/thermoEngine';

interface ThermoCycleBenchProps {
  compact?: boolean;
  onOpenKp?: (kpId: string) => void;
}

const FLUID_IDS: RefrigerantId[] = ['R410A', 'R134a', 'R404A', 'R32', 'R744'];

const VACUUM_CASES: {
  id: VacuumDecayCase;
  label: string;
  verdict: string;
  action: string;
  color: string;
}[] = [
  {
    id: 'tight',
    label: '合格：干燥密闭 (<500 μm)',
    verdict: '15 分钟隔断衰减止步于 395 microns（回升 <120 μm），系统无漏且水分已脱干。',
    action: '允许关闭微米表旁通阀，接电子秤进行液态定量充注。',
    color: 'var(--emerald)',
  },
  {
    id: 'moisture',
    label: '异常：残留水分未抽干（先升后平）',
    verdict: '曲线前 6 分钟陡升，随后在 1,500 microns 附近走平——这是液态水在真空下沸腾达到饱和蒸气压的典型指纹！',
    action: '严禁加氟！充入干氮气破空吹扫（Triple Evacuation），更换真空泵乳化泵油后重新深抽。',
    color: 'var(--amber)',
  },
  {
    id: 'leak',
    label: '高危：焊口/喇叭口存在微漏（直线攀升）',
    verdict: '微米读数呈直线一路飙升突破 3,000+ microns 毫不回头，大气正从漏点倒灌进管路！',
    action: '立即停止抽真空！重新打入高纯氮气保压（R410A ≥3.8 MPa）用肥皂水/电子检漏找漏补焊。',
    color: 'var(--vermilion)',
  },
];

export const ThermoCycleBench: React.FC<ThermoCycleBenchProps> = ({ compact = false, onOpenKp }) => {
  const [subTab, setSubTab] = useState<'cycle' | 'vacuum'>('cycle');
  const [fluid, setFluid] = useState<RefrigerantId>('R410A');
  const [activePreset, setActivePreset] = useState<ThermoFaultId>('normal');
  const [ambientTempC, setAmbientTempC] = useState<number>(32);
  const [chargePct, setChargePct] = useState<number>(100);
  const [condFoulingPct, setCondFoulingPct] = useState<number>(8);
  const [evapFlowPct, setEvapFlowPct] = useState<number>(100);
  const [restrictionPct, setRestrictionPct] = useState<number>(0);
  const [airContamPct, setAirContamPct] = useState<number>(0);
  const [vacCase, setVacCase] = useState<VacuumDecayCase>('tight');

  const applyPreset = (id: ThermoFaultId) => {
    const p = THERMO_FAULT_PRESETS.find((x) => x.id === id) ?? THERMO_FAULT_PRESETS[0];
    setActivePreset(p.id);
    setChargePct(p.chargePct);
    setCondFoulingPct(p.condFoulingPct);
    setEvapFlowPct(p.evapFlowPct);
    setRestrictionPct(p.restrictionPct);
    setAirContamPct(p.airContamPct);
  };

  const sim = useMemo(
    () =>
      solveThermoCycle({
        fluid,
        ambientTempC,
        chargePct,
        condFoulingPct,
        evapFlowPct,
        restrictionPct,
        airContamPct,
      }),
    [fluid, ambientTempC, chargePct, condFoulingPct, evapFlowPct, restrictionPct, airContamPct]
  );

  const presetMeta = THERMO_FAULT_PRESETS.find((x) => x.id === activePreset);
  const fluidSpec = REFRIGERANTS[fluid];
  const vacSeries = useMemo(() => getVacuumDecaySeries(vacCase), [vacCase]);
  const vacMeta = VACUUM_CASES.find((v) => v.id === vacCase)!;

  const statusTone =
    sim.statusLevel === 'alarm'
      ? 'var(--vermilion)'
      : sim.statusLevel === 'warn'
        ? 'var(--amber)'
        : 'var(--emerald)';

  // SVG P-H curve helpers (viewBox 0 0 360 190)
  const mapX = (x: number) => 28 + (x / 100) * 314;
  const mapY = (y: number) => 170 - (y / 100) * 148;
  const { p1, p2, p3, p4 } = sim.phPoints;

  return (
    <div className={`bench-shell ${compact ? 'is-compact' : ''}`}>
      <Tabs.Root value={subTab} onValueChange={(v) => setSubTab(v as 'cycle' | 'vacuum')}>
        <div className="bench-header">
          <div className="bench-title-row">
            <Gauge size={16} className="icon-accent" />
            <h3 className="bench-title">热力压焓与数显双表故障实验台</h3>
          </div>
          <Tabs.List className="bench-tabs" aria-label="热力实验模式">
            <Tabs.Trigger value="cycle" className="bench-tab-btn">
              歧管双表 · SH/SC
            </Tabs.Trigger>
            <Tabs.Trigger value="vacuum" className="bench-tab-btn">
              500μm 真空衰减
            </Tabs.Trigger>
          </Tabs.List>
        </div>

        <Tabs.Content value="cycle" className="bench-body">
          {/* Refrigerant Selector */}
          <div className="pill-row">
            {FLUID_IDS.map((fid) => (
              <button
                key={fid}
                type="button"
                className={`filter-pill ${fluid === fid ? 'active' : ''}`}
                onClick={() => setFluid(fid)}
              >
                {fid}
                {fid === 'R32' ? ' A2L' : fid === 'R744' ? ' CO₂' : ''}
              </button>
            ))}
            <button
              type="button"
              className="filter-pill"
              onClick={() => {
                setAmbientTempC(32);
                applyPreset('normal');
              }}
              title="复位默认工况"
            >
              <RotateCcw size={12} /> 复位
            </button>
          </div>

          <div className="fluid-meta-strip">
            <span>{fluidSpec.name}</span>
            <span className="mono">
              临界 {fluidSpec.criticalTempC}°C / {fluidSpec.criticalPressureBarA} barA · {fluidSpec.oilType}
            </span>
          </div>

          {/* 7 Field Fault Injection Presets */}
          <div className="fault-preset-grid">
            {THERMO_FAULT_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`preset-btn ${activePreset === p.id ? 'active' : ''}`}
                onClick={() => applyPreset(p.id)}
              >
                <span className="mono preset-code">{p.shortTag}</span>
                <span className="preset-lbl">{p.label.replace(/^故障：/, '')}</span>
              </button>
            ))}
          </div>

          {/* Testo-style Dark Digital Manifold Instrument Cluster */}
          <div className="manifold-cluster">
            <div className="gauge-cell low-side">
              <div className="gauge-head">
                <span>LOW · 吸气低压</span>
                <span className="mono">SST</span>
              </div>
              <div className="gauge-main-num">
                <NumberFlow value={sim.suctionBarG} format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} />
                <span className="gauge-unit">barG</span>
              </div>
              <div className="gauge-sub-row mono">
                <span>{sim.suctionKpaG} kPa</span>
                <span>饱和 {sim.sstC.toFixed(1)}°C</span>
              </div>
              <div className="gauge-clamp-row mono">
                <Thermometer size={12} />
                <span>管温 {sim.suctionPipeTempC.toFixed(1)}°C</span>
                <strong
                  style={{
                    color:
                      sim.superheatK < 3 || sim.superheatK > 11 ? '#FF7B7B' : '#5EEAD4',
                  }}
                >
                  SH {sim.superheatK.toFixed(1)}K
                </strong>
              </div>
            </div>

            <div className="gauge-cell high-side">
              <div className="gauge-head">
                <span>HIGH · {sim.isTranscritical ? '跨临界气冷高压' : '排气冷凝高压'}</span>
                <span className="mono">{sim.isTranscritical ? 'GC' : 'SCT'}</span>
              </div>
              <div className="gauge-main-num">
                <NumberFlow value={sim.dischargeBarG} format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} />
                <span className="gauge-unit">barG</span>
              </div>
              <div className="gauge-sub-row mono">
                <span>{sim.dischargeKpaG} kPa</span>
                <span>{sim.isTranscritical ? '出口' : '饱和'} {sim.sctC.toFixed(1)}°C</span>
              </div>
              <div className="gauge-clamp-row mono">
                <Thermometer size={12} />
                <span>液管 {sim.liquidPipeTempC.toFixed(1)}°C</span>
                <strong
                  style={{
                    color:
                      sim.subcoolingK < 2.8 || sim.subcoolingK > 10 ? '#FBBF24' : '#5EEAD4',
                  }}
                >
                  SC {sim.subcoolingK.toFixed(1)}K
                </strong>
              </div>
            </div>
          </div>

          {/* 4-Corner Cross-Verification Telemetry Bar */}
          <div className="telemetry-grid">
            <div className="tele-item">
              <span className="tele-k">冷凝趋近 Approach</span>
              <span
                className="tele-v mono"
                style={{ color: sim.condApproachK > 5 ? 'var(--vermilion)' : 'var(--ink)' }}
              >
                <NumberFlow value={sim.condApproachK} format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} /> K
              </span>
            </div>
            <div className="tele-item">
              <span className="tele-k">过滤器前后温差</span>
              <span
                className="tele-v mono"
                style={{ color: sim.drierDeltaTK > 2.5 ? 'var(--vermilion)' : 'var(--ink)' }}
              >
                <NumberFlow value={sim.drierDeltaTK} format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} /> K
              </span>
            </div>
            <div className="tele-item">
              <span className="tele-k">压机电流 %RLA</span>
              <span
                className="tele-v mono"
                style={{ color: sim.ampsPctRla > 105 || sim.ampsPctRla < 65 ? 'var(--amber)' : 'var(--ink)' }}
              >
                <NumberFlow value={sim.ampsPctRla} />%
              </span>
            </div>
            <div className="tele-item">
              <span className="tele-k">视液镜状态</span>
              <span
                className="tele-v mono"
                style={{
                  color:
                    sim.sightGlass === 'clear'
                      ? 'var(--emerald)'
                      : sim.sightGlass === 'flashing'
                        ? 'var(--amber)'
                        : 'var(--vermilion)',
                }}
              >
                {sim.sightGlass === 'clear'
                  ? '满液透明'
                  : sim.sightGlass === 'flashing'
                    ? '间歇闪发'
                    : '剧烈冒泡'}
              </span>
            </div>
          </div>

          {/* Live Dynamic lg P-h Diagram SVG */}
          <div className="ph-chart-wrap">
            <svg viewBox="0 0 360 190" className="ph-svg" role="img" aria-label="实时压焓循环图">
              {/* Axes */}
              <line x1="28" y1="16" x2="28" y2="170" stroke="var(--rule-strong)" strokeWidth="1" />
              <line x1="28" y1="170" x2="346" y2="170" stroke="var(--rule-strong)" strokeWidth="1" />
              <text x="8" y="24" fontSize="9" fill="var(--ink-3)" className="mono">
                lgP
              </text>
              <text x="296" y="184" fontSize="9" fill="var(--ink-3)" className="mono">
                h (kJ/kg)
              </text>

              {/* Saturation Dome */}
              <path
                d="M 76 170 C 98 112, 134 44, 186 44 C 238 44, 260 108, 274 170"
                fill="var(--cobalt-soft)"
                stroke="var(--cobalt)"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <text x="150" y="156" fontSize="9.5" fill="var(--ink-3)">
                两相湿蒸汽区
              </text>
              <text x="36" y="88" fontSize="9" fill="var(--ink-3)">
                过冷液
              </text>
              <text x="278" y="128" fontSize="9" fill="var(--ink-3)">
                过热汽
              </text>

              {/* Dynamic Cycle Loop 1 -> 2 -> 3 -> 4 -> 1 */}
              <polygon
                points={`${mapX(p1[0])},${mapY(p1[1])} ${mapX(p2[0])},${mapY(p2[1])} ${mapX(p3[0])},${mapY(p3[1])} ${mapX(p4[0])},${mapY(p4[1])}`}
                fill="none"
                stroke={statusTone}
                strokeWidth="2.4"
                strokeLinejoin="round"
              />

              {/* Highlighted state dots */}
              {[
                { pt: p1, lbl: '1 吸气', dx: 6, dy: 12 },
                { pt: p2, lbl: `2 排气 ${sim.dischargePipeTempC}°C`, dx: -52, dy: -8 },
                { pt: p3, lbl: '3 过冷液', dx: -44, dy: -8 },
                { pt: p4, lbl: '4 节流后', dx: -44, dy: 12 },
              ].map((s, idx) => (
                <g key={idx}>
                  <circle cx={mapX(s.pt[0])} cy={mapY(s.pt[1])} r="4" fill={statusTone} />
                  <text
                    x={Math.max(32, Math.min(284, mapX(s.pt[0]) + s.dx))}
                    y={Math.max(22, Math.min(164, mapY(s.pt[1]) + s.dy))}
                    fontSize="9.5"
                    fontWeight="600"
                    fill="var(--ink)"
                  >
                    {s.lbl}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          {/* Ciechanowski-Style Scrubbable Physics Sliders */}
          <div className="slider-stack">
            {[
              {
                label: '冷媒充注量',
                icon: <Droplets size={13} />,
                val: chargePct,
                min: 55,
                max: 135,
                unit: '%',
                set: (v: number) => {
                  setActivePreset('normal');
                  setChargePct(v);
                },
              },
              {
                label: '冷凝器结垢 / 脏堵',
                icon: <Flame size={13} />,
                val: condFoulingPct,
                min: 0,
                max: 95,
                unit: '%',
                set: (v: number) => {
                  setActivePreset('normal');
                  setCondFoulingPct(v);
                },
              },
              {
                label: '蒸发器风量 / 水流量',
                icon: <Wind size={13} />,
                val: evapFlowPct,
                min: 35,
                max: 115,
                unit: '%',
                set: (v: number) => {
                  setActivePreset('normal');
                  setEvapFlowPct(v);
                },
              },
              {
                label: '干燥过滤器 / TXV 堵塞度',
                icon: <Activity size={13} />,
                val: restrictionPct,
                min: 0,
                max: 90,
                unit: '%',
                set: (v: number) => {
                  setActivePreset('normal');
                  setRestrictionPct(v);
                },
              },
              {
                label: '冷却介质 / 室外环温',
                icon: <Thermometer size={13} />,
                val: ambientTempC,
                min: 18,
                max: 44,
                unit: '°C',
                set: (v: number) => setAmbientTempC(v),
              },
            ].map((s) => (
              <div key={s.label} className="slider-row">
                <div className="slider-meta">
                  <span className="slider-label">
                    {s.icon} {s.label}
                  </span>
                  <span className="mono slider-val">
                    {s.val}
                    {s.unit}
                  </span>
                </div>
                <Slider.Root
                  className="rx-slider-root"
                  value={[s.val]}
                  min={s.min}
                  max={s.max}
                  step={1}
                  onValueChange={(arr) => s.set(arr[0])}
                >
                  <Slider.Track className="rx-slider-track">
                    <Slider.Range className="rx-slider-range" />
                  </Slider.Track>
                  <Slider.Thumb className="rx-slider-thumb" aria-label={s.label} />
                </Slider.Root>
              </div>
            ))}
          </div>

          {/* Live Diagnostic Verdict Banner */}
          <div className={`verdict-box is-${sim.statusLevel}`}>
            <div className="verdict-title">
              {sim.statusLevel === 'ok' ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
              <span>{sim.diagnosisHeadline}</span>
            </div>
            {presetMeta && activePreset !== 'normal' && (
              <p className="verdict-sub">
                <strong>老师傅首步动作：</strong>
                {presetMeta.firstAction}
              </p>
            )}
            {onOpenKp && (
              <button
                type="button"
                className="inline-ref"
                style={{ marginTop: 6 }}
                onClick={() => onOpenKp(presetMeta?.linkedKp ?? 'ref.sh-sc-matrix')}
              >
                精读对应原理：{presetMeta?.linkedKp ?? 'ref.sh-sc-matrix'}
              </button>
            )}
          </div>
        </Tabs.Content>

        <Tabs.Content value="vacuum" className="bench-body">
          <div className="pill-row">
            {VACUUM_CASES.map((vc) => (
              <button
                key={vc.id}
                type="button"
                className={`filter-pill ${vacCase === vc.id ? 'active' : ''}`}
                onClick={() => setVacCase(vc.id)}
              >
                {vc.label}
              </button>
            ))}
          </div>

          <div className="ph-chart-wrap">
            <svg viewBox="0 0 360 190" className="ph-svg" role="img" aria-label="15分钟真空压升衰减曲线">
              <line x1="42" y1="16" x2="42" y2="162" stroke="var(--rule-strong)" strokeWidth="1" />
              <line x1="42" y1="162" x2="344" y2="162" stroke="var(--rule-strong)" strokeWidth="1" />
              {/* 500 micron redline */}
              <line
                x1="42"
                y1={162 - (500 / 3500) * 140}
                x2="344"
                y2={162 - (500 / 3500) * 140}
                stroke="var(--emerald)"
                strokeDasharray="4 3"
                strokeWidth="1.2"
              />
              <text x="48" y={158 - (500 / 3500) * 140} fontSize="9.5" fill="var(--emerald)" className="mono">
                500 microns 合格线
              </text>
              <text x="6" y="24" fontSize="9" fill="var(--ink-3)" className="mono">
                μm
              </text>
              <text x="290" y="180" fontSize="9" fill="var(--ink-3)" className="mono">
                保压时间 (min)
              </text>

              <polyline
                fill="none"
                stroke={vacMeta.color}
                strokeWidth="2.6"
                points={vacSeries
                  .map((pt) => {
                    const x = 42 + (pt.min / 15) * 296;
                    const y = 162 - (Math.min(3400, pt.microns) / 3500) * 140;
                    return `${x.toFixed(1)},${y.toFixed(1)}`;
                  })
                  .join(' ')}
              />
              {vacSeries.map((pt) => {
                const x = 42 + (pt.min / 15) * 296;
                const y = 162 - (Math.min(3400, pt.microns) / 3500) * 140;
                return (
                  <g key={pt.min}>
                    <circle cx={x} cy={y} r="3.5" fill={vacMeta.color} />
                    {pt.min % 6 === 0 || pt.min === 15 ? (
                      <text x={x - 10} y={y - 7} fontSize="9" fill="var(--ink)" className="mono">
                        {pt.microns}
                      </text>
                    ) : null}
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="verdict-box is-warn">
            <div className="verdict-title">
              <Gauge size={15} />
              <span>{vacMeta.verdict}</span>
            </div>
            <p className="verdict-sub">
              <strong>现场铁律：</strong>
              {vacMeta.action}
            </p>
            {onOpenKp && (
              <button
                type="button"
                className="inline-ref"
                style={{ marginTop: 6 }}
                onClick={() => onOpenKp('craft.deep-vacuum')}
              >
                打开工艺精读：craft.deep-vacuum
              </button>
            )}
          </div>
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
};
