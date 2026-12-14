import { SchematicTarget } from './SchematicTarget';
import type React from 'react';
import { useLanguage } from '../language';
import { playAlarm, playDetent } from '../utils/tactileAudio';

interface LiveVfdSchematicSvgProps {
  saMode: 'hand' | 'off' | 'auto';
  ka1On: boolean;
  ka13On: boolean;
  ka2On: boolean;
  ka3Fault: boolean;
  ddcOn: boolean;
  baVoltage: number;
  targetHz: number;
  hoveredId: string | null;
  linkedActiveIds: Set<string>;
  onHover: (id: string | null) => void;
  onToggleSa: () => void;
  onPressSb2: () => void;
  onPressSb1: () => void;
  onToggleDdc: () => void;
  onToggleFault: () => void;
}

export const LiveVfdSchematicSvg: React.FC<LiveVfdSchematicSvgProps> = ({
  saMode,
  ka1On,
  ka13On,
  ka2On,
  ka3Fault,
  ddcOn,
  baVoltage,
  targetHz,
  hoveredId,
  linkedActiveIds,
  onHover,
  onToggleSa,
  onPressSb2,
  onPressSb1,
  onToggleDdc,
  onToggleFault,
}) => {
  const { pick } = useLanguage();
  const isHi = (id: string) => hoveredId === id || linkedActiveIds.has(id);

  // Wire energization states (exact physical truth of Photo 03 & Photo 04!)
  const wBus220 = true;
  const wHandBranch = saMode === 'hand';
  const wHandToKa1 = saMode === 'hand' && ka1On;
  const wAutoBranch = saMode === 'auto';
  const wAutoToKa1 = saMode === 'auto' && ddcOn && !ka3Fault;
  const wKa1Coil = ka1On;
  const wKa13Coil = ka13On;
  const wDi1 = ka1On;
  const wDi4 = ka13On;
  const wAi1 = ka13On && ka1On;
  const wR2Ka2 = ka2On;
  const wR3Ka3 = ka3Fault;

  const wireStroke = (live: boolean, col: string) => (live ? col : 'var(--diag-wire-dim)');

  return (
    <div className="schem-shell">
      <div className="schem-hdr">
        <span className="mono schem-title">
          {pick('1:1 Vector Live Schematic (CAD P3 & P4 · flowing dashes = active simulated state)', '1:1 矢量化动态原理图（复刻你的 CAD 图 3 & 图 4 · 虚线流动 = 当前真实带电导通！）')}
        </span>
        <div className="schem-legend mono">
          <span><i style={{ background: 'var(--diag-live)' }} /> {pick('230V Control', '220V 强控电流')}</span>
          <span><i style={{ background: 'var(--diag-earth)' }} /> {pick('24V Signal/Run', '24V 信号/运行')}</span>
          <span><i style={{ background: 'var(--diag-ctrl)' }} /> {pick('0–10V Speed', '0–10V 模拟调速')}</span>
          <span><i style={{ background: 'var(--diag-wire-dim)' }} /> {pick('Inactive (not dead proof)', '未激活，非验电结论')}</span>
        </div>
      </div>

      <section className="pill-row" aria-label={pick('Simulated control loop readouts', '控制链模拟读数')}>
        <span className="mono">DI1 {ka1On ? 'ON' : 'OFF'}</span>
        <span className="mono">DI4 {ka13On ? 'AUTO' : 'LOCAL'}</span>
        <span className="mono">{pick('BA Out', 'BA 输出')} {baVoltage.toFixed(1)} V</span>
        <span className="mono">KA2 {ka2On ? pick('Run FB', '运行反馈') : pick('No run FB', '无运行反馈')}</span>
        <span className="mono">KA3 {ka3Fault ? pick('Fault', '报警') : pick('Healthy', '无报警')}</span>
      </section>
      <div className="schem-svg-wrap">
        <svg
          viewBox="0 0 920 330"
          className="schem-svg"
          aria-label={pick('1-Pump 4-Relay ABB VFD Secondary Control Schematic', '1泵4继电器 ABB变频器二次控制动态原理图')}
        >
          <title>{pick('1-Pump 4-Relay ABB VFD Secondary Control Schematic', '1泵4继电器 ABB变频器二次控制动态原理图')}</title>
          <rect x="8" y="8" width="510" height="314" rx="6" fill="var(--paper)" stroke="var(--rule)" />
          <text x="20" y="28" fontSize="11.5" fontWeight="700" fill="var(--ink-2)">
            {pick('Left: Secondary Control Bus (L2 → QF5 → FU4 → SA1 → KA1 / KA13 → N)', '左半区：220V 二次控制回路（L2 → QF5 → FU4 → SA1 → KA1 / KA13 → N）')}
          </text>

          <rect x="530" y="8" width="382" height="314" rx="6" fill="var(--paper)" stroke="var(--rule)" />
          <text x="544" y="28" fontSize="11.5" fontWeight="700" fill="var(--ink-2)">
            {pick('Right: ABB VSD Terminals & Relays (24V / DI1 / DI4 / AI1 / R2 / R3)', '右半区：ABB 变频器控制端子与反馈（24V/DI1/DI4/AI1/R2/R3）')}
          </text>

          <path d="M 32 52 L 32 296" stroke="var(--diag-live)" strokeWidth="2.5" />
          <text x="12" y="42" fontSize="10.5" fontWeight="700" fill="var(--vermilion)">{pick('L2(230V)', 'L2(220V)')}</text>

          <path d="M 492 52 L 492 296" stroke="var(--diag-ctrl)" strokeWidth="2.5" />
          <text x="480" y="42" fontSize="10.5" fontWeight="700" fill="var(--cobalt)">{pick('N (Return)', 'N(零线)')}</text>

          {/* QF5 + FU4 + HL0 */}
          <SchematicTarget className="schem-hit" onMouseEnter={() => onHover('schem-qf5')} onMouseLeave={() => onHover(null)}>
            <rect
              x="54"
              y="42"
              width="76"
              height="24"
              rx="4"
              fill={isHi('schem-qf5') ? 'var(--vermilion-soft)' : 'var(--sheet)'}
              stroke="var(--diag-live)"
              strokeWidth={isHi('schem-qf5') ? 2.2 : 1.3}
            />
            <text x="92" y="58" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--vermilion)">
              QF5 · FU4
            </text>
          </SchematicTarget>
          <path
            d="M 32 54 L 54 54 M 130 54 L 492 54"
            stroke="var(--diag-live)"
            strokeWidth="2"
            strokeDasharray="6 4"
            className={wBus220 ? 'wire-flow-anim-px' : undefined}
          />
          <circle cx="385" cy="54" r="10" fill="var(--diag-amber)" stroke="var(--amber)" strokeWidth="1.4" />
          <text x="385" y="58" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--slate)">HL0</text>
          <text x="400" y="49" fontSize="9.5" fill="var(--ink-3)">{pick('Supply lamp', '电源黄灯')}</text>

          <path d="M 128 54 L 128 158" stroke="var(--diag-live)" strokeWidth="2.2" strokeDasharray="6 4" className="wire-flow-anim-px" />

          {/* SA1 3-way Selector Switch */}
          <SchematicTarget
            className="schem-hit"
            onClick={() => { playDetent(); onToggleSa(); }}
            onMouseEnter={() => onHover('schem-sa1')}
            onMouseLeave={() => onHover(null)}
          >
            <rect
              x="76"
              y="142"
              width="76"
              height="42"
              rx="5"
              fill={isHi('schem-sa1') ? 'var(--amber-soft)' : 'var(--sheet)'}
              stroke="var(--diag-amber)"
              strokeWidth={isHi('schem-sa1') ? 2.4 : 1.6}
            />
            <text x="114" y="159" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--ink)">{pick('SA1 HOA', 'SA1 旋钮')}</text>
            <text x="114" y="175" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--amber)">
              [{saMode === 'hand' ? pick('HAND', '手动') : saMode === 'auto' ? pick('AUTO', '自动') : pick('OFF', '停止')}] {pick('Tap', '点切')}
            </text>
          </SchematicTarget>

          {/* HAND BRANCH */}
          <path
            d="M 152 152 L 170 152 L 170 105 L 194 105"
            fill="none"
            stroke={wireStroke(wHandBranch, 'var(--diag-live)')}
            strokeWidth={wHandBranch ? 2.4 : 1.5}
            strokeDasharray={wHandBranch ? '6 4' : undefined}
            className={wHandBranch ? 'wire-flow-anim-px' : undefined}
          />
          <text x="155" y="99" fontSize="9.5" fontWeight="700" fill={wHandBranch ? 'var(--vermilion)' : 'var(--ink-3)'}>
            {pick('Hand rung', '手动支路')}
          </text>

          {/* SB1 Stop NC */}
          <SchematicTarget
            className="schem-hit"
            onClick={() => { playDetent(); onPressSb1(); }}
            onMouseEnter={() => onHover('schem-sb1')}
            onMouseLeave={() => onHover(null)}
          >
            <rect
              x="194"
              y="91"
              width="52"
              height="28"
              rx="4"
              fill={isHi('schem-sb1') ? 'var(--vermilion-soft)' : 'var(--sheet)'}
              stroke="var(--diag-live)"
              strokeWidth="1.4"
            />
            <text x="220" y="109" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--vermilion)">{pick('SB1 Stop', 'SB1 停')}</text>
          </SchematicTarget>

          <path d="M 246 105 L 266 105" stroke={wireStroke(wHandBranch, 'var(--diag-live)')} strokeWidth={wHandBranch ? 2.4 : 1.5} />

          {/* SB2 Start NO + KA1 Self-Latch */}
          <SchematicTarget
            className="schem-hit"
            onClick={() => { playDetent(); onPressSb2(); }}
            onMouseEnter={() => onHover('schem-sb2')}
            onMouseLeave={() => onHover(null)}
          >
            <rect
              x="262"
              y="88"
              width="78"
              height="26"
              rx="4"
              fill={wHandToKa1 ? 'var(--emerald-soft)' : 'var(--sheet)'}
              stroke="var(--diag-earth)"
              strokeWidth="1.6"
            />
            <text x="301" y="105" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--emerald)">
              {pick('SB2 ∥ KA1', 'SB2启 ∥ KA1')}
            </text>
          </SchematicTarget>
          <path
            d="M 256 105 L 256 132 L 342 132 L 342 105"
            fill="none"
            stroke={wireStroke(wHandToKa1, 'var(--diag-earth)')}
            strokeWidth={wHandToKa1 ? 2.2 : 1.2}
            strokeDasharray={wHandToKa1 ? '5 3' : '3 3'}
            className={wHandToKa1 ? 'wire-flow-anim-px' : undefined}
          />
          <text x="299" y="144" textAnchor="middle" fontSize="9.5" fill={wHandToKa1 ? 'var(--emerald)' : 'var(--ink-3)'}>
            {wHandToKa1 ? pick('KA1 Latched', 'KA1 自锁闭合中') : pick('KA1 Latch NO', 'KA1 自锁常开点')}
          </text>

          {/* AUTO BRANCH */}
          <path
            d="M 152 174 L 170 174 L 170 198 L 222 198"
            fill="none"
            stroke={wireStroke(wAutoBranch, 'var(--diag-live)')}
            strokeWidth={wAutoBranch ? 2.4 : 1.5}
            strokeDasharray={wAutoBranch ? '6 4' : undefined}
            className={wAutoBranch ? 'wire-flow-anim-px' : undefined}
          />
          <text x="174" y="191" fontSize="9.5" fontWeight="700" fill={wAutoBranch ? 'var(--vermilion)' : 'var(--ink-3)'}>
            {pick('Auto rung', '自动支路')}
          </text>

          {/* DDC Dry Contact */}
          <SchematicTarget className="schem-hit" onClick={() => { playDetent(); onToggleDdc(); }}>
            <rect
              x="222"
              y="183"
              width="102"
              height="30"
              rx="4"
              fill={wAutoToKa1 ? 'var(--emerald-soft)' : 'var(--sheet)'}
              stroke={ddcOn ? 'var(--diag-earth)' : 'var(--diag-wire)'}
              strokeWidth="1.6"
            />
            <text x="273" y="202" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--ink)">
              {pick('DDC Dry', 'DDC 干接点')}: {ddcOn ? pick('ON', '合') : pick('OFF', '断')}
            </text>
          </SchematicTarget>

          {/* Merge Hand & Auto into KA3 NC */}
          <path
            d="M 332 105 L 354 105 L 354 152 L 368 152"
            fill="none"
            stroke={wireStroke(wHandToKa1, 'var(--diag-live)')}
            strokeWidth={wHandToKa1 ? 2.4 : 1.5}
            strokeDasharray={wHandToKa1 ? '6 4' : undefined}
            className={wHandToKa1 ? 'wire-flow-anim-px' : undefined}
          />
          <path
            d="M 324 198 L 354 198 L 354 152 L 368 152"
            fill="none"
            stroke={wireStroke(wAutoToKa1, 'var(--diag-live)')}
            strokeWidth={wAutoToKa1 ? 2.4 : 1.5}
            strokeDasharray={wAutoToKa1 ? '6 4' : undefined}
            className={wAutoToKa1 ? 'wire-flow-anim-px' : undefined}
          />

          {/* KA3 NC Hardware Fault Lockout */}
          <SchematicTarget
            className="schem-hit"
            onClick={() => { playAlarm(); onToggleFault(); }}
            onMouseEnter={() => onHover('schem-ka3')}
            onMouseLeave={() => onHover(null)}
          >
            <rect
              x="368"
              y="134"
              width="52"
              height="36"
              rx="4"
              fill={ka3Fault ? 'var(--vermilion-soft)' : 'var(--sheet)'}
              stroke={ka3Fault ? 'var(--diag-live)' : 'var(--emerald)'}
              strokeWidth={ka3Fault ? 2.4 : 1.5}
            />
            <text x="394" y="150" textAnchor="middle" fontSize="10" fontWeight="700" fill={ka3Fault ? 'var(--vermilion)' : 'var(--ink)'}>
              {pick('KA3 NC', 'KA3 常闭')}
            </text>
            <text x="394" y="164" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={ka3Fault ? 'var(--vermilion)' : 'var(--emerald)'}>
              {ka3Fault ? pick('Tripped!', '已断开!') : pick('Closed', '闭锁通')}
            </text>
          </SchematicTarget>

          {/* KA1 Coil */}
          <path
            d="M 420 152 L 434 152 M 478 152 L 492 152"
            stroke={wireStroke(wKa1Coil, 'var(--diag-live)')}
            strokeWidth={wKa1Coil ? 2.5 : 1.5}
            strokeDasharray={wKa1Coil ? '5 3' : undefined}
            className={wKa1Coil ? 'wire-flow-anim-px' : undefined}
          />
          <SchematicTarget className="schem-hit" onMouseEnter={() => onHover('schem-ka1')} onMouseLeave={() => onHover(null)}>
            <rect
              x="434"
              y="135"
              width="44"
              height="34"
              rx="4"
              fill={wKa1Coil ? 'var(--emerald)' : 'var(--sheet)'}
              stroke={wKa1Coil ? 'var(--emerald)' : 'var(--diag-wire)'}
              strokeWidth={isHi('schem-ka1') ? 2.6 : 1.6}
            />
            <text x="456" y="151" textAnchor="middle" fontSize="11" fontWeight="700" fill={wKa1Coil ? 'var(--on-accent)' : 'var(--ink)'}>KA1</text>
            <text x="456" y="164" textAnchor="middle" fontSize="9" fill={wKa1Coil ? 'var(--on-accent)' : 'var(--ink-3)'}>{pick('Run cmd', '运行令')}</text>
          </SchematicTarget>

          {/* AUTO DIRECT BRANCH -> KA13 Coil */}
          <path
            d="M 170 198 L 170 264 L 434 264 M 478 264 L 492 264"
            fill="none"
            stroke={wireStroke(wKa13Coil, 'var(--diag-live)')}
            strokeWidth={wKa13Coil ? 2.5 : 1.5}
            strokeDasharray={wKa13Coil ? '6 4' : undefined}
            className={wKa13Coil ? 'wire-flow-anim-px' : undefined}
          />
          <text x="275" y="256" textAnchor="middle" fontSize="10" fill={wKa13Coil ? 'var(--vermilion)' : 'var(--ink-3)'}>
            {pick('AUTO on SA1 pulls KA13 in directly (selects external BMS speed ref)', '只要 SA1 打“自动”，此线直通立刻吸合 KA13（切换外部调速源）')}
          </text>
          <SchematicTarget className="schem-hit" onMouseEnter={() => onHover('schem-ka13')} onMouseLeave={() => onHover(null)}>
            <rect
              x="434"
              y="246"
              width="44"
              height="34"
              rx="4"
              fill={wKa13Coil ? 'var(--cobalt)' : 'var(--sheet)'}
              stroke={wKa13Coil ? 'var(--cobalt)' : 'var(--diag-wire)'}
              strokeWidth={isHi('schem-ka13') ? 2.6 : 1.6}
            />
            <text x="456" y="262" textAnchor="middle" fontSize="11" fontWeight="700" fill={wKa13Coil ? 'var(--on-accent)' : 'var(--ink)'}>KA13</text>
            <text x="456" y="275" textAnchor="middle" fontSize="9" fill={wKa13Coil ? 'var(--on-accent)' : 'var(--ink-3)'}>{pick('Auto spd', '自动切')}</text>
          </SchematicTarget>

          {/* ===================== RIGHT SIDE: ABB VFD TERMINALS ===================== */}
          <SchematicTarget className="schem-hit" onMouseEnter={() => onHover('schem-abb')} onMouseLeave={() => onHover(null)}>
            <rect
              x="714"
              y="48"
              width="184"
              height="256"
              rx="6"
              fill="var(--sheet)"
              stroke={isHi('schem-abb') ? 'var(--cobalt)' : 'var(--rule-strong)'}
              strokeWidth={isHi('schem-abb') ? 2.4 : 1.6}
            />
            <text x="806" y="70" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--ink)">
              {pick('ABB ACS510 VSD', 'ABB ACS510 变频器')}
            </text>
            <text x="806" y="88" textAnchor="middle" fontSize="11" fontWeight="700" fill={ka2On ? 'var(--emerald)' : ka3Fault ? 'var(--vermilion)' : 'var(--ink-3)'}>
              {ka3Fault ? pick('FAULT TRIPPED!', 'FAULT 报警停机!') : ka2On ? pick(`Running ${targetHz.toFixed(1)} Hz`, `输出运行 ${targetHz.toFixed(1)} Hz`) : pick(`No run FB · Req ${targetHz.toFixed(1)} Hz`, `无运行反馈 · 请求 ${targetHz.toFixed(1)} Hz`)}
            </text>
          </SchematicTarget>

          {/* Row 1: 24V -> KA1 NO -> DI1 */}
          <path
            d="M 556 112 L 714 112"
            stroke={wireStroke(wDi1, 'var(--diag-earth)')}
            strokeWidth={wDi1 ? 2.5 : 1.5}
            strokeDasharray={wDi1 ? '6 4' : undefined}
            className={wDi1 ? 'wire-flow-anim-px' : undefined}
          />
          <rect x="596" y="99" width="70" height="24" rx="4" fill={wDi1 ? 'var(--emerald)' : 'var(--sheet)'} stroke="var(--emerald)" />
          <text x="631" y="115" textAnchor="middle" fontSize="10" fontWeight="700" fill={wDi1 ? 'var(--on-accent)' : 'var(--ink)'}>{pick('KA1 NO', 'KA1 常开')}</text>
          <text x="546" y="116" fontSize="10" fontWeight="700" fill="var(--emerald)">24V</text>
          <text x="724" y="116" fontSize="10.5" fontWeight="700" fill={wDi1 ? 'var(--emerald)' : 'var(--ink-2)'}>{pick('DI1 (Start/Stop)', 'DI1 (启停令)')}</text>

          {/* Row 2: 24V -> KA13 NO -> DI4 */}
          <path
            d="M 556 154 L 714 154"
            stroke={wireStroke(wDi4, 'var(--diag-ctrl)')}
            strokeWidth={wDi4 ? 2.5 : 1.5}
            strokeDasharray={wDi4 ? '6 4' : undefined}
            className={wDi4 ? 'wire-flow-anim-px' : undefined}
          />
          <rect x="596" y="141" width="70" height="24" rx="4" fill={wDi4 ? 'var(--cobalt)' : 'var(--sheet)'} stroke="var(--cobalt)" />
          <text x="631" y="157" textAnchor="middle" fontSize="10" fontWeight="700" fill={wDi4 ? 'var(--on-accent)' : 'var(--ink)'}>{pick('KA13 NO', 'KA13 常开')}</text>
          <text x="546" y="158" fontSize="10" fontWeight="700" fill="var(--cobalt)">24V</text>
          <text x="724" y="158" fontSize="10.5" fontWeight="700" fill={wDi4 ? 'var(--cobalt)' : 'var(--ink-2)'}>{pick('DI4 (Ext Ref)', 'DI4 (切外部调速)')}</text>

          {/* Row 3: BA 0-10V -> AI1 */}
          <path
            d="M 556 196 L 714 196"
            stroke={wireStroke(wAi1, 'var(--diag-ctrl)')}
            strokeWidth={wAi1 ? 2.4 : 1.4}
            strokeDasharray={wAi1 ? '5 3' : undefined}
            className={wAi1 ? 'wire-flow-anim-px' : undefined}
          />
          <text x="544" y="191" fontSize="9.5" fontWeight="700" fill="var(--cobalt)">
            WebCTRL 0–10V ({baVoltage.toFixed(1)}V)
          </text>
          <text x="724" y="200" fontSize="10.5" fontWeight="700" fill={wAi1 ? 'var(--cobalt)' : 'var(--ink-2)'}>AI1(2) / AGND(3)</text>

          {/* Row 4: R2C/R2A -> KA2 */}
          <path
            d="M 714 240 L 552 240"
            stroke={wireStroke(wR2Ka2, 'var(--diag-earth)')}
            strokeWidth={wR2Ka2 ? 2.5 : 1.5}
            strokeDasharray={wR2Ka2 ? '6 4' : undefined}
            className={wR2Ka2 ? 'wire-flow-anim-px' : undefined}
          />
          <text x="724" y="244" fontSize="10.5" fontWeight="700" fill={wR2Ka2 ? 'var(--emerald)' : 'var(--ink-2)'}>{pick('R2C / R2A (Run)', 'R2C / R2A (运行)')}</text>
          <SchematicTarget className="schem-hit" onMouseEnter={() => onHover('schem-ka2')} onMouseLeave={() => onHover(null)}>
            <rect
              x="552"
              y="226"
              width="114"
              height="26"
              rx="4"
              fill={wR2Ka2 ? 'var(--emerald)' : 'var(--sheet)'}
              stroke="var(--emerald)"
              strokeWidth={isHi('schem-ka2') ? 2.4 : 1.4}
            />
            <text x="609" y="243" textAnchor="middle" fontSize="10" fontWeight="700" fill={wR2Ka2 ? 'var(--on-accent)' : 'var(--ink)'}>
              {pick('KA2 → Door + DDC', 'KA2 → 门绿灯+DDC')}
            </text>
          </SchematicTarget>

          {/* Row 5: R3C/R3A -> KA3 */}
          <path
            d="M 714 282 L 552 282"
            stroke={wireStroke(wR3Ka3, 'var(--diag-live)')}
            strokeWidth={wR3Ka3 ? 2.6 : 1.5}
            strokeDasharray={wR3Ka3 ? '6 4' : undefined}
            className={wR3Ka3 ? 'wire-flow-anim-px' : undefined}
          />
          <text x="724" y="286" fontSize="10.5" fontWeight="700" fill="var(--vermilion)">{pick('R3C/R3A (25/27 Foreign 230V!)', 'R3C/R3A (25/27 异源220V!)')}</text>
          <SchematicTarget
            className="schem-hit"
            onClick={() => { playAlarm(); onToggleFault(); }}
            onMouseEnter={() => onHover('schem-ka3')}
            onMouseLeave={() => onHover(null)}
          >
            <rect
              x="552"
              y="268"
              width="114"
              height="26"
              rx="4"
              fill={wR3Ka3 ? 'var(--vermilion)' : 'var(--sheet)'}
              stroke="var(--vermilion)"
              strokeWidth={isHi('schem-ka3') ? 2.4 : 1.4}
            />
            <text x="609" y="285" textAnchor="middle" fontSize="10" fontWeight="700" fill={wR3Ka3 ? 'var(--on-accent)' : 'var(--ink)'}>
              {pick('KA3 → Drop KA1', 'KA3 → 锁KA1+红灯')}
            </text>
          </SchematicTarget>
        </svg>
      </div>
    </div>
  );
};
