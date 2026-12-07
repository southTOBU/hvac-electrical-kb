import React from 'react';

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
  const isHi = (id: string) => hoveredId === id || linkedActiveIds.has(id);

  // Wire energization states (exact physical truth of Photo 03 & Photo 04!)
  const wBus220 = true; // L2 -> QF5 -> FU4 always live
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

  const wireStroke = (live: boolean, col: string) => (live ? col : '#8FA3B8');

  return (
    <div className="schem-shell">
      <div className="schem-hdr">
        <span className="mono schem-title">
          1:1 矢量化动态原理图（复刻你的 CAD 图 3 & 图 4 · 虚线流动 = 当前真实带电导通！）
        </span>
        <div className="schem-legend mono">
          <span><i style={{ background: '#EF4444' }} /> 220V 强控电流</span>
          <span><i style={{ background: '#10B981' }} /> 24V 信号/运行</span>
          <span><i style={{ background: '#2563EB' }} /> 0–10V 模拟调速</span>
          <span><i style={{ background: '#8FA3B8' }} /> 断开无电</span>
        </div>
      </div>

      <div className="schem-svg-wrap">
        <svg
          viewBox="0 0 920 330"
          className="schem-svg"
          role="img"
          aria-label="1泵4继电器 ABB变频器二次控制动态原理图"
        >
          {/* Background zone dividers */}
          <rect x="8" y="8" width="510" height="314" rx="6" fill="var(--paper)" stroke="var(--rule)" />
          <text x="20" y="28" fontSize="11.5" fontWeight="700" fill="var(--ink-2)">
            左半区：220V 二次控制回路（L2 → QF5 → FU4 → SA1 → KA1 / KA13 → N）
          </text>

          <rect x="530" y="8" width="382" height="314" rx="6" fill="var(--paper)" stroke="var(--rule)" />
          <text x="544" y="28" fontSize="11.5" fontWeight="700" fill="var(--ink-2)">
            右半区：ABB 变频器控制端子与反馈（24V/DI1/DI4/AI1/R2/R3）
          </text>

          {/* Top L2 220V Bus & Bottom/Right N Bus */}
          <path d="M 32 52 L 32 296" stroke="#EF4444" strokeWidth="2.5" />
          <text x="12" y="42" fontSize="10.5" fontWeight="700" fill="#EF4444">L2(220V)</text>

          <path d="M 492 52 L 492 296" stroke="#2563EB" strokeWidth="2.5" />
          <text x="480" y="42" fontSize="10.5" fontWeight="700" fill="#2563EB">N(零线)</text>

          {/* QF5 + FU4 + HL0 */}
          <g
            className="schem-hit"
            onMouseEnter={() => onHover('schem-qf5')}
            onMouseLeave={() => onHover(null)}
          >
            <rect
              x="54"
              y="42"
              width="76"
              height="24"
              rx="4"
              fill={isHi('schem-qf5') ? 'rgba(239,68,68,0.18)' : 'var(--sheet)'}
              stroke="#EF4444"
              strokeWidth={isHi('schem-qf5') ? 2.2 : 1.3}
            />
            <text x="92" y="58" textAnchor="middle" fontSize="11" fontWeight="700" fill="#EF4444">
              QF5 · FU4
            </text>
          </g>
          <path
            d="M 32 54 L 54 54 M 130 54 L 492 54"
            stroke="#EF4444"
            strokeWidth="2"
            strokeDasharray="6 4"
            className={wBus220 ? 'wire-flow-anim-px' : undefined}
          />
          <circle cx="385" cy="54" r="10" fill="#F59E0B" stroke="#92400E" strokeWidth="1.4" />
          <text x="385" y="58" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#fff">HL0</text>
          <text x="400" y="49" fontSize="9.5" fill="var(--ink-3)">电源黄灯</text>

          {/* Feed down to SA1 */}
          <path
            d="M 128 54 L 128 158"
            stroke="#EF4444"
            strokeWidth="2.2"
            strokeDasharray="6 4"
            className="wire-flow-anim-px"
          />

          {/* SA1 3-way Selector Switch (Clickable!) */}
          <g
            className="schem-hit"
            onClick={onToggleSa}
            onMouseEnter={() => onHover('schem-sa1')}
            onMouseLeave={() => onHover(null)}
          >
            <rect
              x="76"
              y="142"
              width="76"
              height="42"
              rx="5"
              fill={isHi('schem-sa1') ? 'rgba(245,158,11,0.22)' : 'var(--sheet)'}
              stroke="#F59E0B"
              strokeWidth={isHi('schem-sa1') ? 2.4 : 1.6}
            />
            <text x="114" y="159" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--ink)">
              SA1 旋钮
            </text>
            <text x="114" y="175" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#D97706">
              [{saMode === 'hand' ? '手动' : saMode === 'auto' ? '自动' : '停止'}] 点切
            </text>
          </g>

          {/* HAND BRANCH (Top path: SA1 -> SB1 NC -> SB2 NO // KA1 NO -> KA3 NC -> KA1 Coil) */}
          <path
            d="M 152 152 L 170 152 L 170 105 L 194 105"
            fill="none"
            stroke={wireStroke(wHandBranch, '#EF4444')}
            strokeWidth={wHandBranch ? 2.4 : 1.5}
            strokeDasharray={wHandBranch ? '6 4' : undefined}
            className={wHandBranch ? 'wire-flow-anim-px' : undefined}
          />
          <text x="155" y="99" fontSize="9.5" fontWeight="700" fill={wHandBranch ? '#EF4444' : 'var(--ink-3)'}>
            手动支路
          </text>

          {/* SB1 Stop NC */}
          <g
            className="schem-hit"
            onClick={onPressSb1}
            onMouseEnter={() => onHover('schem-sb1')}
            onMouseLeave={() => onHover(null)}
          >
            <rect
              x="194"
              y="91"
              width="52"
              height="28"
              rx="4"
              fill={isHi('schem-sb1') ? 'rgba(239,68,68,0.2)' : 'var(--sheet)'}
              stroke="#EF4444"
              strokeWidth="1.4"
            />
            <text x="220" y="109" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#DC2626">
              SB1 停
            </text>
          </g>

          <path
            d="M 246 105 L 266 105"
            stroke={wireStroke(wHandBranch, '#EF4444')}
            strokeWidth={wHandBranch ? 2.4 : 1.5}
          />

          {/* SB2 Start NO + parallel KA1 Self-Latch NO */}
          <g
            className="schem-hit"
            onClick={onPressSb2}
            onMouseEnter={() => onHover('schem-sb2')}
            onMouseLeave={() => onHover(null)}
          >
            <rect
              x="262"
              y="88"
              width="78"
              height="26"
              rx="4"
              fill={wHandToKa1 ? 'rgba(16,185,129,0.2)' : 'var(--sheet)'}
              stroke="#10B981"
              strokeWidth="1.6"
            />
            <text x="301" y="105" textAnchor="middle" fontSize="10" fontWeight="700" fill="#059669">
              SB2启 ∥ KA1
            </text>
          </g>
          {/* Self-latch parallel loop indicator */}
          <path
            d="M 256 105 L 256 132 L 342 132 L 342 105"
            fill="none"
            stroke={wireStroke(wHandToKa1, '#10B981')}
            strokeWidth={wHandToKa1 ? 2.2 : 1.2}
            strokeDasharray={wHandToKa1 ? '5 3' : '3 3'}
            className={wHandToKa1 ? 'wire-flow-anim-px' : undefined}
          />
          <text x="299" y="144" textAnchor="middle" fontSize="9.5" fill={wHandToKa1 ? '#059669' : 'var(--ink-3)'}>
            {wHandToKa1 ? 'KA1 自锁闭合中' : 'KA1 自锁常开点'}
          </text>

          {/* AUTO BRANCH (Middle path: SA1 Auto -> DDC Dry Contact -> joins before KA3 NC!) */}
          <path
            d="M 152 174 L 170 174 L 170 198 L 222 198"
            fill="none"
            stroke={wireStroke(wAutoBranch, '#EF4444')}
            strokeWidth={wAutoBranch ? 2.4 : 1.5}
            strokeDasharray={wAutoBranch ? '6 4' : undefined}
            className={wAutoBranch ? 'wire-flow-anim-px' : undefined}
          />
          <text x="174" y="191" fontSize="9.5" fontWeight="700" fill={wAutoBranch ? '#EF4444' : 'var(--ink-3)'}>
            自动支路
          </text>

          {/* DDC Dry Contact (Clickable!) */}
          <g className="schem-hit" onClick={onToggleDdc}>
            <rect
              x="222"
              y="183"
              width="102"
              height="30"
              rx="4"
              fill={wAutoToKa1 ? 'rgba(16,185,129,0.2)' : 'var(--sheet)'}
              stroke={ddcOn ? '#10B981' : '#64748B'}
              strokeWidth="1.6"
            />
            <text x="273" y="202" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--ink)">
              DDC 干接点: {ddcOn ? '合' : '断'}
            </text>
          </g>

          {/* Merge Hand & Auto into KA3 NC Interlock */}
          <path
            d="M 332 105 L 354 105 L 354 152 L 368 152"
            fill="none"
            stroke={wireStroke(wHandToKa1, '#EF4444')}
            strokeWidth={wHandToKa1 ? 2.4 : 1.5}
            strokeDasharray={wHandToKa1 ? '6 4' : undefined}
            className={wHandToKa1 ? 'wire-flow-anim-px' : undefined}
          />
          <path
            d="M 324 198 L 354 198 L 354 152 L 368 152"
            fill="none"
            stroke={wireStroke(wAutoToKa1, '#EF4444')}
            strokeWidth={wAutoToKa1 ? 2.4 : 1.5}
            strokeDasharray={wAutoToKa1 ? '6 4' : undefined}
            className={wAutoToKa1 ? 'wire-flow-anim-px' : undefined}
          />

          {/* KA3 NC Hardware Fault Lockout Contact! */}
          <g
            className="schem-hit"
            onClick={onToggleFault}
            onMouseEnter={() => onHover('schem-ka3')}
            onMouseLeave={() => onHover(null)}
          >
            <rect
              x="368"
              y="134"
              width="52"
              height="36"
              rx="4"
              fill={ka3Fault ? 'rgba(239,68,68,0.28)' : 'var(--sheet)'}
              stroke={ka3Fault ? '#EF4444' : '#0F766E'}
              strokeWidth={ka3Fault ? 2.4 : 1.5}
            />
            <text x="394" y="150" textAnchor="middle" fontSize="10" fontWeight="700" fill={ka3Fault ? '#DC2626' : 'var(--ink)'}>
              KA3 常闭
            </text>
            <text x="394" y="164" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={ka3Fault ? '#DC2626' : '#059669'}>
              {ka3Fault ? '已断开!' : '闭锁通'}
            </text>
          </g>

          {/* Wire from KA3 NC -> KA1 Coil -> N */}
          <path
            d="M 420 152 L 434 152 M 478 152 L 492 152"
            stroke={wireStroke(wKa1Coil, '#EF4444')}
            strokeWidth={wKa1Coil ? 2.5 : 1.5}
            strokeDasharray={wKa1Coil ? '5 3' : undefined}
            className={wKa1Coil ? 'wire-flow-anim-px' : undefined}
          />
          <g
            className="schem-hit"
            onMouseEnter={() => onHover('schem-ka1')}
            onMouseLeave={() => onHover(null)}
          >
            <rect
              x="434"
              y="135"
              width="44"
              height="34"
              rx="4"
              fill={wKa1Coil ? '#10B981' : 'var(--sheet)'}
              stroke={wKa1Coil ? '#047857' : '#64748B'}
              strokeWidth={isHi('schem-ka1') ? 2.6 : 1.6}
            />
            <text x="456" y="151" textAnchor="middle" fontSize="11" fontWeight="700" fill={wKa1Coil ? '#fff' : 'var(--ink)'}>
              KA1
            </text>
            <text x="456" y="164" textAnchor="middle" fontSize="9" fill={wKa1Coil ? '#ECFDF5' : 'var(--ink-3)'}>
              运行令
            </text>
          </g>

          {/* AUTO DIRECT BRANCH -> KA13 Coil -> N */}
          <path
            d="M 170 198 L 170 264 L 434 264 M 478 264 L 492 264"
            fill="none"
            stroke={wireStroke(wKa13Coil, '#EF4444')}
            strokeWidth={wKa13Coil ? 2.5 : 1.5}
            strokeDasharray={wKa13Coil ? '6 4' : undefined}
            className={wKa13Coil ? 'wire-flow-anim-px' : undefined}
          />
          <text x="275" y="256" textAnchor="middle" fontSize="10" fill={wKa13Coil ? '#DC2626' : 'var(--ink-3)'}>
            只要 SA1 打“自动”，此线直通立刻吸合 KA13（切换外部调速源）
          </text>
          <g
            className="schem-hit"
            onMouseEnter={() => onHover('schem-ka13')}
            onMouseLeave={() => onHover(null)}
          >
            <rect
              x="434"
              y="246"
              width="44"
              height="34"
              rx="4"
              fill={wKa13Coil ? '#2563EB' : 'var(--sheet)'}
              stroke={wKa13Coil ? '#1D4ED8' : '#64748B'}
              strokeWidth={isHi('schem-ka13') ? 2.6 : 1.6}
            />
            <text x="456" y="262" textAnchor="middle" fontSize="11" fontWeight="700" fill={wKa13Coil ? '#fff' : 'var(--ink)'}>
              KA13
            </text>
            <text x="456" y="275" textAnchor="middle" fontSize="9" fill={wKa13Coil ? '#DBEAFE' : 'var(--ink-3)'}>
              自动切
            </text>
          </g>

          {/* ===================== RIGHT SIDE: ABB VFD TERMINALS ===================== */}
          <g
            className="schem-hit"
            onMouseEnter={() => onHover('schem-abb')}
            onMouseLeave={() => onHover(null)}
          >
            <rect
              x="714"
              y="48"
              width="184"
              height="256"
              rx="6"
              fill="var(--sheet)"
              stroke={isHi('schem-abb') ? '#2563EB' : 'var(--rule-strong)'}
              strokeWidth={isHi('schem-abb') ? 2.4 : 1.6}
            />
            <text x="806" y="70" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--ink)">
              ABB ACS510 变频器
            </text>
            <text x="806" y="88" textAnchor="middle" fontSize="11" fontWeight="700" fill={ka2On ? '#059669' : ka3Fault ? '#DC2626' : 'var(--ink-3)'}>
              {ka3Fault ? 'FAULT 报警停机!' : ka2On ? `输出运行 ${targetHz.toFixed(1)} Hz` : '待机 (AO1 零漂 0.2Hz)'}
            </text>
          </g>

          {/* Row 1: 24V -> KA1 NO -> DI1 */}
          <path
            d="M 556 112 L 714 112"
            stroke={wireStroke(wDi1, '#10B981')}
            strokeWidth={wDi1 ? 2.5 : 1.5}
            strokeDasharray={wDi1 ? '6 4' : undefined}
            className={wDi1 ? 'wire-flow-anim-px' : undefined}
          />
          <rect x="596" y="99" width="70" height="24" rx="4" fill={wDi1 ? '#10B981' : 'var(--sheet)'} stroke="#059669" />
          <text x="631" y="115" textAnchor="middle" fontSize="10" fontWeight="700" fill={wDi1 ? '#fff' : 'var(--ink)'}>
            KA1 常开
          </text>
          <text x="546" y="116" fontSize="10" fontWeight="700" fill="#059669">24V</text>
          <text x="724" y="116" fontSize="10.5" fontWeight="700" fill={wDi1 ? '#059669' : 'var(--ink-2)'}>
            DI1 (启停令)
          </text>

          {/* Row 2: 24V -> KA13 NO -> DI4 */}
          <path
            d="M 556 154 L 714 154"
            stroke={wireStroke(wDi4, '#2563EB')}
            strokeWidth={wDi4 ? 2.5 : 1.5}
            strokeDasharray={wDi4 ? '6 4' : undefined}
            className={wDi4 ? 'wire-flow-anim-px' : undefined}
          />
          <rect x="596" y="141" width="70" height="24" rx="4" fill={wDi4 ? '#2563EB' : 'var(--sheet)'} stroke="#1D4ED8" />
          <text x="631" y="157" textAnchor="middle" fontSize="10" fontWeight="700" fill={wDi4 ? '#fff' : 'var(--ink)'}>
            KA13 常开
          </text>
          <text x="546" y="158" fontSize="10" fontWeight="700" fill="#2563EB">24V</text>
          <text x="724" y="158" fontSize="10.5" fontWeight="700" fill={wDi4 ? '#2563EB' : 'var(--ink-2)'}>
            DI4 (切外部调速)
          </text>

          {/* Row 3: BA 0-10V -> AI1(2)/AGND(3) */}
          <path
            d="M 556 196 L 714 196"
            stroke={wireStroke(wAi1, '#2563EB')}
            strokeWidth={wAi1 ? 2.4 : 1.4}
            strokeDasharray={wAi1 ? '5 3' : undefined}
            className={wAi1 ? 'wire-flow-anim-px' : undefined}
          />
          <text x="544" y="191" fontSize="9.5" fontWeight="700" fill="#2563EB">
            WebCTRL 0–10V ({baVoltage.toFixed(1)}V)
          </text>
          <text x="724" y="200" fontSize="10.5" fontWeight="700" fill={wAi1 ? '#2563EB' : 'var(--ink-2)'}>
            AI1(2) / AGND(3)
          </text>

          {/* Row 4: R2C/R2A -> KA2 (Running Green Lamp) */}
          <path
            d="M 714 240 L 552 240"
            stroke={wireStroke(wR2Ka2, '#10B981')}
            strokeWidth={wR2Ka2 ? 2.5 : 1.5}
            strokeDasharray={wR2Ka2 ? '6 4' : undefined}
            className={wR2Ka2 ? 'wire-flow-anim-px' : undefined}
          />
          <text x="724" y="244" fontSize="10.5" fontWeight="700" fill={wR2Ka2 ? '#059669' : 'var(--ink-2)'}>
            R2C / R2A (运行)
          </text>
          <g
            className="schem-hit"
            onMouseEnter={() => onHover('schem-ka2')}
            onMouseLeave={() => onHover(null)}
          >
            <rect
              x="552"
              y="226"
              width="114"
              height="26"
              rx="4"
              fill={wR2Ka2 ? '#10B981' : 'var(--sheet)'}
              stroke="#059669"
              strokeWidth={isHi('schem-ka2') ? 2.4 : 1.4}
            />
            <text x="609" y="243" textAnchor="middle" fontSize="10" fontWeight="700" fill={wR2Ka2 ? '#fff' : 'var(--ink)'}>
              KA2 → 门绿灯+DDC
            </text>
          </g>

          {/* Row 5: R3C/R3A (25/27) -> KA3 (Fault Lockout + Red Lamp) */}
          <path
            d="M 714 282 L 552 282"
            stroke={wireStroke(wR3Ka3, '#EF4444')}
            strokeWidth={wR3Ka3 ? 2.6 : 1.5}
            strokeDasharray={wR3Ka3 ? '6 4' : undefined}
            className={wR3Ka3 ? 'wire-flow-anim-px' : undefined}
          />
          <text x="724" y="286" fontSize="10.5" fontWeight="700" fill="#DC2626">
            R3C/R3A (25/27 异源220V!)
          </text>
          <g
            className="schem-hit"
            onClick={onToggleFault}
            onMouseEnter={() => onHover('schem-ka3')}
            onMouseLeave={() => onHover(null)}
          >
            <rect
              x="552"
              y="268"
              width="114"
              height="26"
              rx="4"
              fill={wR3Ka3 ? '#EF4444' : 'var(--sheet)'}
              stroke="#DC2626"
              strokeWidth={isHi('schem-ka3') ? 2.4 : 1.4}
            />
            <text x="609" y="285" textAnchor="middle" fontSize="10" fontWeight="700" fill={wR3Ka3 ? '#fff' : 'var(--ink)'}>
              KA3 → 锁KA1+红灯
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
};
