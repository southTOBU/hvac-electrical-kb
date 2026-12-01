import React, { useState } from 'react';

export const NzFieldHub: React.FC = () => {
  const [equip, setEquip] = useState('Daikin VRV IV-S 400V 3-Phase R32 Outdoor Unit (33.5kW)');
  const [fault, setFault] = useState('Main 30mA RCBO tripped immediately upon compressor start');
  const [meggerVal, setMeggerVal] = useState('0.05 MΩ on U-to-Earth (Statutory minimum ≥ 1.0 MΩ)');
  const [busVal, setBusVal] = useState('Discharged DC bus from 565V DC to < 5V DC');
  const [action, setAction] = useState(
    'Disconnected faulty scroll compressor U-V-W leads, brazed replacement compressor with OFN nitrogen purge, evacuated to 380 microns, verified L1-L2-L3 phase rotation, re-tested Megger > 200 MΩ at 500V DC, clamp current balanced at 16.4A / 16.2A / 16.5A.'
  );
  const [copied, setCopied] = useState(false);

  const generatedEntry = `[EWRB EST / ANZSCO 342111 Multi-Phase Electrical Work Log]
Equipment: ${equip}
Symptom: ${fault}
Safe Isolation (AS/NZS 4836): Isolated 3-phase 400V supply at weatherproof rotary isolator, applied personal padlock & danger tag (LOTO), executed Prove-Test-Prove with two-pole voltage tester across L1-L2-L3-N-E (0V verified). ${busVal}.
Diagnostic Data: ${meggerVal}.
Remediation & Re-commission: ${action}`;

  return (
    <div className="page-pad">
      <div className="panel-frame" style={{ padding: '22px 26px', marginBottom: 20 }}>
        <h1 style={{ fontSize: 22, margin: '0 0 6px' }}>
          新西兰商业暖通（ANZSCO 342111 & EWRB EST）双国标对照与工时台账中心
        </h1>
        <p style={{ margin: 0, fontSize: 14.2, color: 'var(--ink-secondary)' }}>
          专为你的 2027–2029 新西兰路线打造：一边刷国内低压电工证，一边把中澳新配电差异、双语排故词汇与 EWRB 认可的 400V 多相设备断接线台账（Logbook）同步练成肌肉记忆。
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 1fr', gap: 20 }}>
        {/* Left: CN vs NZ Standard Matrix */}
        <div className="panel-frame" style={{ padding: '20px 22px' }}>
          <h2 style={{ fontSize: 17.5, margin: '0 0 14px' }}>
            中国 GB 标准 vs 新西兰 AS/NZS 3000 现场保命对照表
          </h2>
          <div className="table-wrap" style={{ margin: 0 }}>
            <table className="tech-table">
              <thead>
                <tr>
                  <th>核心维度</th>
                  <th>中国国标 (GB)</th>
                  <th>新西兰标准 (AS/NZS 3000)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>额定工频电压</strong></td>
                  <td className="mono-num">单相 220V / 三相 380V (50Hz)</td>
                  <td className="mono-num"><strong>单相 230V / 三相 400V (50Hz)</strong></td>
                </tr>
                <tr>
                  <td><strong>变频直流母线</strong></td>
                  <td className="mono-num">单相 311V DC / 三相 537V DC</td>
                  <td className="mono-num"><strong>单相 325V DC / 三相 565V DC</strong></td>
                </tr>
                <tr>
                  <td><strong>三相火线色标</strong></td>
                  <td><strong>黄 (A) · 绿 (B) · 红 (C)</strong></td>
                  <td>新标 棕/黑/灰；<strong>存量老标 红/白/深蓝（蓝线是400V火线！）</strong></td>
                </tr>
                <tr>
                  <td><strong>零线与地线色标</strong></td>
                  <td>淡蓝 (N) · 黄绿双色 (PE)</td>
                  <td>浅蓝或<strong>老标黑色 (N)</strong> · 黄绿双色 (E，严禁用纯绿作火线)</td>
                </tr>
                <tr>
                  <td><strong>建筑接地系统</strong></td>
                  <td>新建商建普遍 TN-S（三相五线）</td>
                  <td><strong>MEN 系统 (TN-C-S)</strong>：总盘 MEN Link 合一，分盘后零地严禁再碰！</td>
                </tr>
                <tr>
                  <td><strong>断电验电铁律</strong></td>
                  <td>停电、验电、接地、挂牌遮栏</td>
                  <td><strong>Rotary Isolator LOTO 上锁 + Prove-Test-Prove 双极表三步验电</strong></td>
                </tr>
                <tr>
                  <td><strong>低压绝缘合格线</strong></td>
                  <td className="mono-num">热态 ≥ 0.5 MΩ（每千伏 1MΩ）</td>
                  <td className="mono-num"><strong>500V DC Megger 实测法定 ≥ 1.0 MΩ</strong></td>
                </tr>
                <tr>
                  <td><strong>移动工具管理</strong></td>
                  <td>II类“回”字工具 + 橡皮护套软缆</td>
                  <td><strong>AS/NZS 3760 Test & Tag</strong>（工地每 3 个月测绝缘贴彩签）</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Interactive EWRB EST Logbook Generator */}
        <div className="panel-frame" style={{ padding: '20px 22px' }}>
          <h2 style={{ fontSize: 17.5, margin: '0 0 6px' }}>
            EWRB EST 多相电气工时台账（Logbook）双语生成器
          </h2>
          <p style={{ fontSize: 13, color: 'var(--ink-muted)', margin: '0 0 14px' }}>
            从国内上岗第一天起按此结构记录每次三相排故，积累 400V/380V 断接线与电气诊断硬核证据：
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <label style={{ fontSize: 12.5, fontWeight: 600 }}>
              设备型号与相数 (Equipment & Refrigerant)
              <input
                value={equip}
                onChange={(e) => setEquip(e.target.value)}
                style={{
                  width: '100%',
                  marginTop: 4,
                  padding: '7px 10px',
                  border: '1px solid var(--line-strong)',
                  borderRadius: 'var(--r-sm)',
                  background: 'var(--bg-surface-inset)',
                  color: 'var(--ink-primary)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12.5,
                }}
              />
            </label>

            <label style={{ fontSize: 12.5, fontWeight: 600 }}>
              故障现象 (Fault Symptom)
              <input
                value={fault}
                onChange={(e) => setFault(e.target.value)}
                style={{
                  width: '100%',
                  marginTop: 4,
                  padding: '7px 10px',
                  border: '1px solid var(--line-strong)',
                  borderRadius: 'var(--r-sm)',
                  background: 'var(--bg-surface-inset)',
                  color: 'var(--ink-primary)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12.5,
                }}
              />
            </label>

            <label style={{ fontSize: 12.5, fontWeight: 600 }}>
              兆欧表 / 万用表实测数据 (Megger & Electrical Readings)
              <input
                value={meggerVal}
                onChange={(e) => setMeggerVal(e.target.value)}
                style={{
                  width: '100%',
                  marginTop: 4,
                  padding: '7px 10px',
                  border: '1px solid var(--line-strong)',
                  borderRadius: 'var(--r-sm)',
                  background: 'var(--bg-surface-inset)',
                  color: 'var(--ink-primary)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12.5,
                }}
              />
            </label>

            <label style={{ fontSize: 12.5, fontWeight: 600 }}>
              拆接线、修复与复测电流 (Disconnect / Reconnect & Verification)
              <textarea
                rows={3}
                value={action}
                onChange={(e) => setAction(e.target.value)}
                style={{
                  width: '100%',
                  marginTop: 4,
                  padding: '7px 10px',
                  border: '1px solid var(--line-strong)',
                  borderRadius: 'var(--r-sm)',
                  background: 'var(--bg-surface-inset)',
                  color: 'var(--ink-primary)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12.2,
                }}
              />
            </label>
          </div>

          <div className="blueprint-card" style={{ marginTop: 14, marginBottom: 10 }}>
            <div className="blueprint-card-bar">
              <span>GENERATED PORTFOLIO / LOGBOOK ENTRY</span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(generatedEntry);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(255,255,255,0.25)',
                  color: '#fff',
                  fontSize: 11,
                  padding: '2px 8px',
                  borderRadius: 3,
                  cursor: 'pointer',
                }}
              >
                {copied ? '已复制!' : '一键复制英文记录'}
              </button>
            </div>
            <pre className="blueprint-pre" style={{ whiteSpace: 'pre-wrap', fontSize: 12 }}>
              {generatedEntry}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
