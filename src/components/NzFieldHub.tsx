import React, { useState } from 'react';
import { Check, Copy, Globe } from 'lucide-react';

export const NzFieldHub: React.FC = () => {
  const [equip, setEquip] = useState('Daikin VRV IV-S 400V 3-Phase R32 Outdoor Unit (33.5kW)');
  const [fault, setFault] = useState('Main 30mA RCBO tripped immediately upon compressor start');
  const [meggerVal, setMeggerVal] = useState('0.05 MΩ on U-to-Earth (Statutory minimum ≥ 1.0 MΩ)');
  const [busVal, setBusVal] = useState('Discharged DC bus from 565V DC to < 5V DC');
  const [action, setAction] = useState(
    'Disconnected faulty scroll compressor U-V-W leads, brazed replacement compressor with OFN nitrogen purge, evacuated to 380 microns, verified L1-L2-L3 phase rotation, re-tested Megger > 200 MΩ at 500V DC, clamp current balanced at 16.4A / 16.2A / 16.5A.'
  );
  const [copied, setCopied] = useState(false);

  const generatedEntry = `[EWRB EST / ANZSCO 342111 Multi-Phase Field Service Report]
Equipment: ${equip}
Symptom: ${fault}
Safe Isolation (AS/NZS 4836): Isolated 3-phase 400V supply at weatherproof rotary isolator, applied personal padlock & danger tag (LOTO), executed Prove-Test-Prove with two-pole voltage tester across L1-L2-L3-N-E (0V verified). ${busVal}.
Diagnostic Data: ${meggerVal}.
Rectification & Re-commission: ${action}`;

  return (
    <div className="nz-hub-wrap">
      <div className="nz-hub-grid">
        <div className="nz-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <Globe size={16} className="icon-accent" />
            <h3 style={{ margin: 0, fontSize: 16 }}>中国 GB ↔ 新西兰 AS/NZS 3000 & 5149 现场保命对照</h3>
          </div>
          <div className="bp-table-wrap" style={{ margin: 0 }}>
            <table className="bp-table">
              <thead>
                <tr>
                  <th>核心维度</th>
                  <th>中国国标 (GB)</th>
                  <th>新西兰标准 (AS/NZS 3000 / 5149)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>额定电压</strong></td>
                  <td className="mono">220V / 380V (50Hz)</td>
                  <td className="mono"><strong>230V / 400V (50Hz)</strong></td>
                </tr>
                <tr>
                  <td><strong>变频直流母线</strong></td>
                  <td className="mono">311V DC / 537V DC</td>
                  <td className="mono"><strong>325V DC / 565V DC</strong></td>
                </tr>
                <tr>
                  <td><strong>三相火线色标</strong></td>
                  <td>黄 (A) · 绿 (B) · 红 (C)</td>
                  <td>新标棕/黑/灰；<strong>老标红/白/深蓝（蓝线是 400V 火线！）</strong></td>
                </tr>
                <tr>
                  <td><strong>零线与地线</strong></td>
                  <td>淡蓝 (N) · 黄绿 (PE)</td>
                  <td>浅蓝或<strong>老标黑色 (N)</strong> · 黄绿双色 (E)</td>
                </tr>
                <tr>
                  <td><strong>接地制式</strong></td>
                  <td>新建商建多为 TN-S</td>
                  <td><strong>MEN (TN-C-S)</strong>：总盘 MEN Link 合一，分盘后零地严格隔离</td>
                </tr>
                <tr>
                  <td><strong>验电铁律</strong></td>
                  <td>停电、验电、挂牌</td>
                  <td><strong>Rotary Isolator LOTO + Prove-Test-Prove 三步双极验电</strong></td>
                </tr>
                <tr>
                  <td><strong>绝缘底线</strong></td>
                  <td className="mono">≥ 0.5 MΩ</td>
                  <td className="mono"><strong>500V DC Megger 法定 ≥ 1.0 MΩ</strong></td>
                </tr>
                <tr>
                  <td><strong>移动工具与冷媒</strong></td>
                  <td>II 类工具 + 检漏</td>
                  <td><strong>AS/NZS 3760 Test & Tag (3 月一检) + A2L/CO₂ 防爆与窒息告警</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="nz-panel">
          <h3 style={{ margin: '0 0 6px', fontSize: 16 }}>EWRB EST 多相工时台账与双语工单生成器</h3>
          <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--ink-3)' }}>
            按此结构留存每次 380V/400V 断接线与诊断实测，既练英语工单写作，又直接沉淀 342111 与 EWRB 4,000h 证据链。
          </p>

          <div className="nz-form-stack">
            <label className="nz-field">
              <span>设备与冷媒 (Equipment)</span>
              <input value={equip} onChange={(e) => setEquip(e.target.value)} />
            </label>
            <label className="nz-field">
              <span>故障现象 (Symptom)</span>
              <input value={fault} onChange={(e) => setFault(e.target.value)} />
            </label>
            <label className="nz-field">
              <span>实测数值 (Megger / SH / SC / Amps)</span>
              <input value={meggerVal} onChange={(e) => setMeggerVal(e.target.value)} />
            </label>
            <label className="nz-field">
              <span>母线放电 (DC Bus Discharge)</span>
              <input value={busVal} onChange={(e) => setBusVal(e.target.value)} />
            </label>
            <label className="nz-field">
              <span>修复与复测动作 (Rectification)</span>
              <textarea rows={3} value={action} onChange={(e) => setAction(e.target.value)} />
            </label>
          </div>

          <div className="nz-output-box">
            <div className="nz-output-bar mono">
              <span>EWRB EST LOGBOOK ENTRY</span>
              <button
                type="button"
                className="bp-btn"
                onClick={() => {
                  navigator.clipboard?.writeText(generatedEntry);
                  setCopied(true);
                  window.setTimeout(() => setCopied(false), 1800);
                }}
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? '已复制' : '复制英文工单'}
              </button>
            </div>
            <pre className="bp-code-plate" style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: 12 }}>
              {generatedEntry}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
