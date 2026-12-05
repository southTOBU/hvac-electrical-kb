import React, { useMemo, useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import NumberFlow from '@number-flow/react';
import {
  AlertOctagon,
  Brain,
  CheckCircle2,
  Cpu,
  Hand,
  Search,
  Shuffle,
  Zap,
} from 'lucide-react';
import { OEM_ALARMS, OemAlarmSpec } from '../data/oemAlarms';

interface MasterTriageBenchProps {
  compact?: boolean;
  onOpenKp?: (kpId: string) => void;
}

const SAFETY_CHAIN = [
  { id: 'sw0', code: 'SB1', label: '机房急停按钮 (NC)' },
  { id: 'sw1', code: 'PR', label: '相序缺相保护器' },
  { id: 'sw2', code: 'FS-CHW', label: '冷冻水靶式水流开关' },
  { id: 'sw3', code: 'FS-CW', label: '冷却水压差水流开关' },
  { id: 'sw4', code: 'HP', label: '机械高压开关 (NC)' },
  { id: 'sw5', code: 'LP', label: '机械低压开关 (NC)' },
  { id: 'sw6', code: 'FT', label: '蒸发器防冻开关 (≤3℃)' },
  { id: 'sw7', code: 'FR', label: '压缩机热继电器 95-96' },
];

const FIVE_SENSE_PIPES = [
  {
    id: 'discharge',
    name: '排气管（压机出口 → 冷凝器）',
    normal: '烫手难握（65–95°C），说明压缩机在做有效绝热压缩。',
    abnormal: '微温甚至温凉（<50°C）→ 压缩机阀片串气/反转/缺氟无负荷；超过 115°C 滚烫发焦 → 严重缺氟、冷凝脏堵或混入不凝气！',
    kp: 'mind.five-senses-30s',
  },
  {
    id: 'drier',
    name: '干燥过滤器（前后两端同时捏摸）',
    normal: '进出两端温度完全一致（温差 ΔT < 1.5K），温和微热（30–42°C）。',
    abnormal: '入口温热、出口冰凉甚至结露结霜（ΔT > 3K）→ 100% 实锤过滤器脏堵产生二次节流，无需猜直接换！',
    kp: 'ref.sh-sc-matrix',
  },
  {
    id: 'suction',
    name: '吸气回气管（蒸发器出口 → 压机）',
    normal: '冰凉潮湿结露（8–14°C），不结白霜——代表存在 5–8K 安全过热度。',
    abnormal: '干热发温 → 严重缺氟或膨胀阀堵；整根管子结满白霜直冲压机壳体 → 回液液击前兆，先查风机/滤网/化霜！',
    kp: 'mind.three-realms-cut',
  },
  {
    id: 'crankcase',
    name: '压缩机油底壳（停机冷态触诊）',
    normal: '停机待机时壳体底部应保持微温（高出环境温度 ≥10°C），证明曲轴箱加热带在工作。',
    abnormal: '冬季冷机油底壳冰凉刺骨 → 油加热器烧毁或断电未预热 12 小时，此时强启必发生冷媒暴沸抽空油池抱轴！',
    kp: 'comp.crankcase-heater',
  },
];

export const MasterTriageBench: React.FC<MasterTriageBenchProps> = ({ compact = false, onOpenKp }) => {
  const [tab, setTab] = useState<'half-split' | 'senses' | 'alarms'>('half-split');

  // Half-Split 8-Switch Series Interlock Simulator
  const [faultIdx, setFaultIdx] = useState<number>(3);
  const [probed, setProbed] = useState<Record<number, number>>({});
  const [guessIdx, setGuessIdx] = useState<number | null>(null);

  const probeCount = Object.keys(probed).length;
  const resetHalfSplit = () => {
    setFaultIdx(Math.floor(Math.random() * SAFETY_CHAIN.length));
    setProbed({});
    setGuessIdx(null);
  };

  const probeTerminal = (tpIndex: number) => {
    // tpIndex 0 = before sw0 (always 221.4V), tpIndex k = after sw(k-1).
    // If open switch is at faultIdx, terminals 0..faultIdx read 221.4V, terminals faultIdx+1..8 read 0.0V
    const voltage = tpIndex <= faultIdx ? 221.4 : 0.0;
    setProbed((prev) => ({ ...prev, [tpIndex]: voltage }));
  };

  const isSolved = guessIdx !== null;
  const isCorrect = guessIdx === faultIdx;

  // Five-senses active pipe
  const [activePipeId, setActivePipeId] = useState<string>('drier');
  const activePipe = FIVE_SENSE_PIPES.find((p) => p.id === activePipeId) ?? FIVE_SENSE_PIPES[0];

  // OEM Alarm Decoder state
  const [alarmQuery, setAlarmQuery] = useState<string>('');
  const [alarmBrand, setAlarmBrand] = useState<string>('ALL');

  const filteredAlarms = useMemo(() => {
    const q = alarmQuery.trim().toLowerCase();
    return OEM_ALARMS.filter((a: OemAlarmSpec) => {
      if (alarmBrand !== 'ALL' && a.brand !== alarmBrand) return false;
      if (!q) return true;
      return (
        a.code.toLowerCase().includes(q) ||
        a.nameZh.toLowerCase().includes(q) ||
        a.nameEn.toLowerCase().includes(q) ||
        a.firstCheck30s.toLowerCase().includes(q)
      );
    });
  }, [alarmQuery, alarmBrand]);

  return (
    <div className={`bench-shell ${compact ? 'is-compact' : ''}`}>
      <Tabs.Root value={tab} onValueChange={(v) => setTab(v as 'half-split' | 'senses' | 'alarms')}>
        <div className="bench-header">
          <div className="bench-title-row">
            <Brain size={16} className="icon-accent" />
            <h3 className="bench-title">老师傅排故心智训练舱 (Master OS)</h3>
          </div>
          <Tabs.List className="bench-tabs" aria-label="老师傅心法模块">
            <Tabs.Trigger value="half-split" className="bench-tab-btn">
              二分法寻迹
            </Tabs.Trigger>
            <Tabs.Trigger value="senses" className="bench-tab-btn">
              五感摸管
            </Tabs.Trigger>
            <Tabs.Trigger value="alarms" className="bench-tab-btn">
              原厂报警解码
            </Tabs.Trigger>
          </Tabs.List>
        </div>

        {/* TAB 1: Interactive 8-Switch Chiller Interlock Half-Splitting Trainer */}
        <Tabs.Content value="half-split" className="bench-body">
          <div className="split-toolbar">
            <div>
              <div className="split-instr">
                <strong>故障现象：</strong>按下启动后压缩机主接触器 KM 纹丝不动，黑表笔固定夹零线 N，点选下方端子 <code>TP-0 ～ TP-8</code> 用二分法（先点中点 <code>TP-4</code>！）最少几笔锁定唯一断开的保护开关？
              </div>
            </div>
            <div className="split-stats">
              <span className="mono stat-chip">
                已下笔 <NumberFlow value={probeCount} /> 次（最优 ≤ 4 次）
              </span>
              <button type="button" className="bp-btn" onClick={resetHalfSplit}>
                <Shuffle size={13} /> 换一道随机断路
              </button>
            </div>
          </div>

          <div className="chain-track">
            {/* TP-0 Feed */}
            <button
              type="button"
              className={`tp-node ${probed[0] !== undefined ? (probed[0] > 100 ? 'is-hot' : 'is-dead') : ''}`}
              onClick={() => probeTerminal(0)}
            >
              <span className="mono">TP-0</span>
              <span className="mono tp-v">
                {probed[0] !== undefined ? `${probed[0].toFixed(0)}V` : '测'}
              </span>
            </button>

            {SAFETY_CHAIN.map((sw, idx) => {
              const tpIdx = idx + 1;
              const v = probed[tpIdx];
              const isRevealedFault = isSolved && idx === faultIdx;
              return (
                <React.Fragment key={sw.id}>
                  <button
                    type="button"
                    className={`sw-block ${guessIdx === idx ? 'is-picked' : ''} ${isRevealedFault ? 'is-fault-reveal' : ''}`}
                    onClick={() => setGuessIdx(idx)}
                    title={`点击指认 ${sw.code} ${sw.label} 断开`}
                  >
                    <span className="mono sw-code">{sw.code}</span>
                    <span className="sw-lbl">{sw.label}</span>
                  </button>
                  <button
                    type="button"
                    className={`tp-node ${v !== undefined ? (v > 100 ? 'is-hot' : 'is-dead') : ''} ${tpIdx === 4 && probeCount === 0 ? 'is-hint' : ''}`}
                    onClick={() => probeTerminal(tpIdx)}
                    title={`用红表笔测端子 TP-${tpIdx} 对 N 电压`}
                  >
                    <span className="mono">TP-{tpIdx}</span>
                    <span className="mono tp-v">
                      {v !== undefined ? `${v.toFixed(0)}V` : tpIdx === 4 && probeCount === 0 ? '中点' : '测'}
                    </span>
                  </button>
                </React.Fragment>
              );
            })}
            <div className="km-coil-box mono">
              <Zap size={13} /> KM 线圈 → N
            </div>
          </div>

          {isSolved ? (
            <div className={`verdict-box ${isCorrect ? 'is-ok' : 'is-alarm'}`}>
              <div className="verdict-title">
                {isCorrect ? <CheckCircle2 size={15} /> : <AlertOctagon size={15} />}
                <span>
                  {isCorrect
                    ? `精准锁定真凶：${SAFETY_CHAIN[faultIdx].code} ${SAFETY_CHAIN[faultIdx].label}！共下笔 ${probeCount} 次（${probeCount <= 4 ? '已达十年老师傅二分法极限效率' : '可先点 TP-4 对半切进一步提速'}）。`
                    : `指认偏差！你选了 ${SAFETY_CHAIN[guessIdx!].code}，实际断口在 ${SAFETY_CHAIN[faultIdx].code} ${SAFETY_CHAIN[faultIdx].label}（TP-${faultIdx} 有 221V，TP-${faultIdx + 1} 跌为 0V）。`}
                </span>
              </div>
              <p className="verdict-sub">
                <strong>二阶追凶提醒：</strong>找到断口绝对不等于直接拿导线短接！如果是 <code>FS-CHW</code> 水流开关或 <code>FT</code> 防冻开关断开，必须查水泵与 Y 滤，短接 20 秒冻穿百万壳管蒸发器。
              </p>
            </div>
          ) : (
            <div className="hint-strip">
              <span>操作：点圆形端子 <code>TP-*</code> 读电压（红=221V 有电 / 灰=0V 断电）；确定后直接点击上方方形开关块提交判定。</span>
              {onOpenKp && (
                <button type="button" className="inline-ref" onClick={() => onOpenKp('mind.half-split-search')}>
                  精读二分法心法
                </button>
              )}
            </div>
          )}
        </Tabs.Content>

        {/* TAB 2: Five-Senses 30s Copper Pipe Touch Triage */}
        <Tabs.Content value="senses" className="bench-body">
          <div className="pill-row">
            {FIVE_SENSE_PIPES.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`filter-pill ${activePipeId === p.id ? 'active' : ''}`}
                onClick={() => setActivePipeId(p.id)}
              >
                <Hand size={12} /> {p.name.split('（')[0]}
              </button>
            ))}
          </div>

          <div className="sense-detail-box">
            <h4 style={{ margin: '0 0 10px', fontSize: 15 }}>{activePipe.name}</h4>
            <div className="sense-pair">
              <div className="sense-ok">
                <strong>正常手感指纹</strong>
                <p>{activePipe.normal}</p>
              </div>
              <div className="sense-bad">
                <strong>异常一秒判案</strong>
                <p>{activePipe.abnormal}</p>
              </div>
            </div>
            {onOpenKp && (
              <button
                type="button"
                className="inline-ref"
                style={{ marginTop: 10 }}
                onClick={() => onOpenKp(activePipe.kp)}
              >
                打开完整五感前哨心法：{activePipe.kp}
              </button>
            )}
          </div>
        </Tabs.Content>

        {/* TAB 3: Real OEM Chiller / VRV / Coldroom Alarm Decoder */}
        <Tabs.Content value="alarms" className="bench-body">
          <div className="alarm-filter-bar">
            <div className="alarm-search-wrap">
              <Search size={14} />
              <input
                value={alarmQuery}
                onChange={(e) => setAlarmQuery(e.target.value)}
                placeholder="搜故障码或关键词（如 10001 / 10067 / U4 / E3 / 油压）"
                className="alarm-search-input"
              />
            </div>
            <div className="pill-row" style={{ margin: 0 }}>
              {['ALL', 'Carrier TouchPilot (30XA/XW)', 'Daikin VRV', 'McQuay / Chiller', 'Coldroom Controller'].map(
                (b) => (
                  <button
                    key={b}
                    type="button"
                    className={`filter-pill ${alarmBrand === b ? 'active' : ''}`}
                    onClick={() => setAlarmBrand(b)}
                  >
                    {b === 'ALL' ? '全部品牌' : b.split(' ')[0]}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="alarm-list">
            {filteredAlarms.slice(0, compact ? 6 : 20).map((al) => (
              <div key={`${al.brand}-${al.code}`} className="alarm-row">
                <div className="alarm-row-top">
                  <span className={`mono alarm-code sev-${al.severity}`}>{al.code}</span>
                  <strong>{al.nameZh}</strong>
                  <span className="mono alarm-brand-tag">{al.brand}</span>
                  <span className="mono alarm-reset-tag">复位: {al.resetPolicy}</span>
                </div>
                <div className="mono alarm-en">{al.nameEn}</div>
                <p className="alarm-check">
                  <Cpu size={13} /> <strong>前 30 秒首查：</strong>
                  {al.firstCheck30s}
                </p>
                <p className="alarm-trap">
                  <AlertOctagon size={13} /> <strong>毁机红线：</strong>
                  {al.trapWarning}
                </p>
                {onOpenKp && (
                  <button type="button" className="inline-ref" onClick={() => onOpenKp(al.linkedKp)}>
                    查看系统排故原理 ({al.linkedKp})
                  </button>
                )}
              </div>
            ))}
          </div>
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
};
