import type React from 'react';
import { useState } from 'react';
import { Check, Copy, Globe, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../language';
import { playDetent, playStamp } from '../utils/tactileAudio';

interface JobTemplate {
  id: string;
  label: string;
  enLabel: string;
  equip: string;
  fault: string;
  meggerVal: string;
  busVal: string;
  action: string;
}

const JOB_TEMPLATES: JobTemplate[] = [
  {
    id: 'vrv-earth',
    label: '模板 1 · VRV 压机绝缘碰壳',
    enLabel: 'Template 1 · VRV Earth Fault',
    equip: 'Daikin VRV IV-S 400V 3-Phase R32 Outdoor Unit (33.5kW)',
    fault: 'Main 30mA RCBO tripped immediately upon compressor start',
    meggerVal: '0.05 MΩ on U-to-Earth (Statutory minimum ≥ 1.0 MΩ)',
    busVal: 'Discharged DC bus from 565V DC to < 5V DC',
    action:
      'Disconnected faulty scroll compressor U-V-W leads, brazed replacement compressor with OFN nitrogen purge, evacuated to 380 microns, verified L1-L2-L3 phase rotation, re-tested Megger > 200 MΩ at 500V DC, clamp current balanced at 16.4A / 16.2A / 16.5A.',
  },
  {
    id: 'chiller-scale',
    label: '模板 2 · 冷水机结垢高压跳机',
    enLabel: 'Template 2 · Scaled Chiller HP',
    equip: 'Carrier 30XW Water-Cooled Screw Chiller (R134a, 400V 3-Phase)',
    fault: 'Recurring High Pressure alarm (TouchPilot 10008); condenser approach climbed to 8.9K',
    meggerVal: 'Condenser SCT 43.1°C vs CWL 34.2°C (Approach 8.9K); RLA 92%',
    busVal: 'Verified zero potential on chiller control & VFD supply (0V L1-L2-L3-N-E)',
    action:
      'Isolated condenser water headers, removed end covers, mechanically brushed all copper condenser tubes, flushed strainer basket, re-commissioned chiller. Post-clean approach dropped to 2.1K (CWE 32.0°C / CWL 37.0°C, SCT 39.1°C).',
  },
  {
    id: 'coldroom-llsv',
    label: '模板 3 · 冷库电磁阀内漏短周期',
    enLabel: 'Template 3 · Coolroom LLSV Passing',
    equip: 'Supermarket Walk-In Freezer Rack (-22°C, R404A, Danfoss EVR6 LLSV)',
    fault: 'Compressor short-cycling every 90 seconds during off-cycle pump-down',
    meggerVal: 'Suction LP rebounding from 0.4 barG to 2.4 barG within 40s after LLSV de-energized',
    busVal: 'Confirmed 0V on LLSV 230V coil and compressor contactor control feed via Prove-Test-Prove',
    action:
      'Recovered circuit charge, replaced worn Danfoss EVR6 valve seat & solenoid coil with OFN purge brazing, pressure tested at 28 barG OFN, evacuated to 340 microns (15 min decay +55 microns), recharged by mass, verified stable pump-down cut-out at 0.4 barG.',
  },
];

export const NzFieldHub: React.FC = () => {
  const { zh, pick } = useLanguage();
  const [activeTpl, setActiveTpl] = useState<string>(JOB_TEMPLATES[0].id);
  const [equip, setEquip] = useState(JOB_TEMPLATES[0].equip);
  const [fault, setFault] = useState(JOB_TEMPLATES[0].fault);
  const [meggerVal, setMeggerVal] = useState(JOB_TEMPLATES[0].meggerVal);
  const [busVal, setBusVal] = useState(JOB_TEMPLATES[0].busVal);
  const [action, setAction] = useState(JOB_TEMPLATES[0].action);
  const [copied, setCopied] = useState(false);

  const applyTemplate = (tpl: JobTemplate) => {
    playDetent();
    setActiveTpl(tpl.id);
    setEquip(tpl.equip);
    setFault(tpl.fault);
    setMeggerVal(tpl.meggerVal);
    setBusVal(tpl.busVal);
    setAction(tpl.action);
  };

  const generatedEntry = `[EWRB EST / ANZSCO 342111 Multi-Phase Field Service Report]
Equipment: ${equip}
Symptom: ${fault}
Safe Isolation (AS/NZS 4836): Isolated 3-phase 400V supply at weatherproof rotary isolator, applied personal padlock & danger tag (LOTO), executed Prove-Test-Prove with two-pole voltage tester across L1-L2-L3-N-E (0V verified). ${busVal}.
Diagnostic Data: ${meggerVal}.
Rectification & Re-commission: ${action}`;

  // Live AS/NZS 4836 & EWRB audit checks
  const hasVoltOrIso = /(0V|DC|V|LOTO|Prove-Test-Prove)/i.test(busVal);
  const hasNumbers = /\d+(\.\d+)?\s*(MΩ|bar|barG|kPa|K|°C|A|V|microns)/i.test(`${meggerVal} ${action}`);
  const hasRecommission = /(verified|re-tested|commissioned|dropped|balanced|cut-out|microns)/i.test(action);
  const auditScore = [hasVoltOrIso, hasNumbers, hasRecommission].filter(Boolean).length;

  return (
    <div className="nz-hub-wrap">
      <div className="nz-hub-grid">
        <div className="nz-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <Globe size={16} className="icon-accent" />
            <h3 style={{ margin: 0, fontSize: 16 }}>{pick('NZ AS/NZS 3000 / 4836 / 5149 vs China GB Site Comparison', '中国 GB ↔ 新西兰 AS/NZS 3000 & 5149 现场保命对照')}</h3>
          </div>
          <div className="bp-table-wrap" style={{ margin: 0 }}>
            <table className="bp-table">
              <thead>
                <tr>
                  <th>{pick('Dimension', '核心维度')}</th>
                  <th>{pick('China Standard (GB)', '中国国标 (GB)')}</th>
                  <th>{pick('New Zealand (AS/NZS 3000 / 5149)', '新西兰标准 (AS/NZS 3000 / 5149)')}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>{pick('Nominal Supply', '额定电压')}</strong></td>
                  <td className="mono">220V / 380V (50Hz)</td>
                  <td className="mono"><strong>230V / 400V (50Hz)</strong></td>
                </tr>
                <tr>
                  <td><strong>{pick('VSD DC Bus', '变频直流母线')}</strong></td>
                  <td className="mono">311V DC / 537V DC</td>
                  <td className="mono"><strong>325V DC / 565V DC</strong></td>
                </tr>
                <tr>
                  <td><strong>{pick('3-Phase Colours', '三相火线色标')}</strong></td>
                  <td>{pick('Yellow (A) · Green (B) · Red (C)', '黄 (A) · 绿 (B) · 红 (C)')}</td>
                  <td>{pick(<>Modern Brown/Black/Grey; <strong>Old NZ Red/White/Blue (Blue is LIVE 400V!)</strong></>, <>新标棕/黑/灰；<strong>老标红/白/深蓝（蓝线是 400V 火线！）</strong></>)}</td>
                </tr>
                <tr>
                  <td><strong>{pick('Neutral & Earth', '零线与地线')}</strong></td>
                  <td>{pick('Light Blue (N) · Green/Yellow (PE)', '淡蓝 (N) · 黄绿 (PE)')}</td>
                  <td>{pick(<>Blue or <strong>Old NZ Black (N)</strong> · Green/Yellow (E)</>, <>浅蓝或<strong>老标黑色 (N)</strong> · 黄绿双色 (E)</>)}</td>
                </tr>
                <tr>
                  <td><strong>{pick('Earthing System', '接地制式')}</strong></td>
                  <td>{pick('TN-S in modern commercial sites', '新建商建多为 TN-S')}</td>
                  <td>{pick(<><strong>MEN (TN-C-S)</strong>: single bond at main switchboard only; sub-boards keep N & E separate</>, <><strong>MEN (TN-C-S)</strong>：总盘 MEN Link 合一，分盘后零地严格隔离</>)}</td>
                </tr>
                <tr>
                  <td><strong>{pick('Isolation Rule', '验电铁律')}</strong></td>
                  <td>{pick('Isolate, test dead, tag out', '停电、验电、挂牌')}</td>
                  <td>{pick(<strong>Rotary Isolator LOTO + Prove–Test–Prove (two-pole tester)</strong>, <strong>Rotary Isolator LOTO + Prove-Test-Prove 三步双极验电</strong>)}</td>
                </tr>
                <tr>
                  <td><strong>{pick('Insulation Floor', '绝缘底线')}</strong></td>
                  <td className="mono">≥ 0.5 MΩ</td>
                  <td className="mono"><strong>{pick('500 V DC Megger ≥ 1.0 MΩ statutory min', '500V DC Megger 法定 ≥ 1.0 MΩ')}</strong></td>
                </tr>
                <tr>
                  <td><strong>{pick('Tools & Refrigerants', '移动工具与冷媒')}</strong></td>
                  <td>{pick('Class II gear + leak check', 'II 类工具 + 检漏')}</td>
                  <td>{pick(<strong>AS/NZS 3760 Test & Tag (3-monthly) + A2L / CO₂ flammability & asphyxiation rules</strong>, <strong>AS/NZS 3760 Test & Tag (3 月一检) + A2L/CO₂ 防爆与窒息告警</strong>)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="nz-panel">
          <h3 style={{ margin: '0 0 6px', fontSize: 16 }}>{pick('EWRB EST Logbook & Simpro Job Sheet Builder', 'EWRB EST 多相工时台账与双语工单生成器')}</h3>
          <p style={{ margin: '0 0 10px', fontSize: 13, color: 'var(--ink-3)' }}>
            {pick('Practice crisp, traceable NZ job notes covering 400 V isolation, diagnostics, and commissioning numbers for EWRB EST & ANZSCO 342111 records.', '按此结构留存每次 380V/400V 断接线与诊断实测，既练英语工单写作，又直接沉淀 342111 与 EWRB 4,000h 证据链。')}
          </p>

          {/* Preset Job Templates */}
          <div className="nz-template-row">
            {JOB_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                className={`chip ${activeTpl === tpl.id ? 'is-on' : ''}`}
                onClick={() => applyTemplate(tpl)}
              >
                {zh ? tpl.label : tpl.enLabel}
              </button>
            ))}
          </div>

          {/* Live AS/NZS Compliance Audit Strip */}
          <div className="nz-valid-bar mono">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <ShieldCheck size={14} style={{ color: auditScore === 3 ? 'var(--lamp-ok)' : 'var(--lamp-warn)' }} />
              {pick(`AS/NZS 4836 evidence check: ${auditScore}/3`, `AS/NZS 4836 证据完整性：${auditScore}/3`)}
            </span>
            <span style={{ color: auditScore === 3 ? 'var(--lamp-ok)' : 'var(--lamp-warn)', fontWeight: 700 }}>
              {auditScore === 3 ? pick('● Ready for logbook', '● 完整可入档') : pick('● Add figures & retest proof', '● 建议补齐实测数据/复测结论')}
            </span>
          </div>

          <div className="nz-form-stack">
            <label className="nz-field">
              <span>{pick('Equipment & Refrigerant', '设备与冷媒 (Equipment)')}</span>
              <input value={equip} onChange={(e) => setEquip(e.target.value)} />
            </label>
            <label className="nz-field">
              <span>{pick('Symptom / Alarm', '故障现象 (Symptom)')}</span>
              <input value={fault} onChange={(e) => setFault(e.target.value)} />
            </label>
            <label className="nz-field">
              <span>{pick('Readings (Megger / SH / SC / Amps)', '实测数值 (Megger / SH / SC / Amps)')}</span>
              <input value={meggerVal} onChange={(e) => setMeggerVal(e.target.value)} />
            </label>
            <label className="nz-field">
              <span>{pick('Safe Isolation & DC Bus Proof', '安全隔离与母线放电 (Safe Isolation / DC Bus)')}</span>
              <input value={busVal} onChange={(e) => setBusVal(e.target.value)} />
            </label>
            <label className="nz-field">
              <span>{pick('Rectification & Return-to-Service Tests', '修复与复测动作 (Rectification & Re-commission)')}</span>
              <textarea rows={3} value={action} onChange={(e) => setAction(e.target.value)} />
            </label>
          </div>

          <div className="nz-output-box">
            <div className="nz-output-bar mono">
              <span>EWRB EST LOGBOOK ENTRY</span>
              <button
                type="button"
                className={`btn btn-sm ${copied ? 'btn-on' : 'btn-primary'}`}
                onClick={() => {
                  playStamp();
                  navigator.clipboard?.writeText(generatedEntry);
                  setCopied(true);
                  window.setTimeout(() => setCopied(false), 1800);
                }}
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? pick('Copied', '已复制') : pick('Copy job report', '复制英文工单')}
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
