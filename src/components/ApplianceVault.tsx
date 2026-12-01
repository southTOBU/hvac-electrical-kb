import React, { useState, useEffect } from 'react';
import { HVAC_APPLIANCES } from '../data/topology';
import { ApplianceEntry, LabId } from '../types';

interface ApplianceVaultProps {
  focusedApplianceId?: string | null;
  onOpenQuestion: (qid: string) => void;
  onJumpSection: (sectionCode: string) => void;
  onJumpLab: (labId: LabId) => void;
}

const CATEGORIES: Array<'全部' | ApplianceEntry['category']> = [
  '全部',
  '配电与保护',
  '电机与驱动',
  '二次控制与传感',
  '变频主板电子',
];

export const ApplianceVault: React.FC<ApplianceVaultProps> = ({
  focusedApplianceId,
  onOpenQuestion,
  onJumpSection,
  onJumpLab,
}) => {
  const [cat, setCat] = useState<'全部' | ApplianceEntry['category']>('全部');
  const [activeId, setActiveId] = useState<string>(focusedApplianceId || HVAC_APPLIANCES[0].id);

  useEffect(() => {
    if (focusedApplianceId) {
      setCat('全部');
      setActiveId(focusedApplianceId);
    }
  }, [focusedApplianceId]);

  const filtered =
    cat === '全部' ? HVAC_APPLIANCES : HVAC_APPLIANCES.filter((a) => a.category === cat);
  const current = filtered.find((a) => a.id === activeId) || filtered[0];

  return (
    <div className="page-pad">
      <div className="panel-frame" style={{ padding: '20px 24px', marginBottom: 20 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 14, alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: 22, margin: '0 0 6px' }}>
              商业智能暖通电器与电子元器件图鉴库（持续升级仓）
            </h1>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-secondary)' }}>
              把枯燥考题还原成真实的机房强电柜元器件与变频电脑板芯片：包含电气文字符号、电压域、现场测量判据与关联真题。未来新增变频器、电子膨胀阀、压力变送器只需向 <code className="inline-code">src/data/topology.ts</code> 追加词条。
            </p>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                className={`nav-tab ${cat === c ? 'is-active' : ''}`}
                onClick={() => {
                  setCat(c);
                  const nextList = c === '全部' ? HVAC_APPLIANCES : HVAC_APPLIANCES.filter((x) => x.category === c);
                  if (nextList.length) setActiveId(nextList[0].id);
                }}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '340px minmax(0, 1fr)', gap: 20 }}>
        {/* Left Component Index Rail */}
        <div className="panel-frame" style={{ padding: 12 }}>
          {filtered.map((item) => {
            const isSel = item.id === current.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  appearance: 'none',
                  border: isSel ? '1px solid var(--accent-copper)' : '1px solid transparent',
                  background: isSel ? 'var(--accent-copper-soft)' : 'transparent',
                  padding: '11px 12px',
                  borderRadius: 'var(--r-sm)',
                  cursor: 'pointer',
                  marginBottom: 4,
                  color: 'var(--ink-primary)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                  <span className="mono-num" style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent-copper)' }}>
                    [{item.symbolCode}]
                  </span>
                  <span style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{item.category}</span>
                </div>
                <div style={{ fontSize: 14, fontWeight: 700 }}>{item.nameZh}</div>
                <div className="mono-num" style={{ fontSize: 11, color: 'var(--ink-muted)', marginTop: 2 }}>
                  {item.nameEn}
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Technical Datasheet */}
        {current && (
          <div className="panel-frame" style={{ padding: '26px 30px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, borderBottom: '2px solid var(--line-heavy)', paddingBottom: 16, marginBottom: 20 }}>
              <div>
                <div className="mono-num" style={{ fontSize: 12.5, color: 'var(--accent-copper)', fontWeight: 700 }}>
                  IEC / ANZ SCHEMATIC CODE: {current.symbolCode} · {current.category}
                </div>
                <h2 style={{ fontSize: 23, margin: '6px 0 4px' }}>{current.nameZh}</h2>
                <div className="mono-num" style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                  {current.nameEn}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => onJumpSection(current.linkedSection)}
                >
                  对应讲义 §{current.linkedSection}
                </button>
                {current.linkedLab && (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onJumpLab(current.linkedLab!)}
                  >
                    上电实操仿真
                  </button>
                )}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 18 }}>
              <div className="callout-box" style={{ margin: 0 }}>
                <div className="mono-num" style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--ink-muted)', marginBottom: 4 }}>
                  额定工作电压域 / 接口制式
                </div>
                <div className="mono-num" style={{ fontSize: 14, fontWeight: 600 }}>
                  {current.voltageDomain}
                </div>
              </div>
              <div className="callout-box" style={{ margin: 0 }}>
                <div className="mono-num" style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--ink-muted)', marginBottom: 4 }}>
                  在暖通制冷系统中的核心岗位
                </div>
                <div style={{ fontSize: 14 }}>{current.hvacRole}</div>
              </div>
            </div>

            <h3 style={{ fontSize: 15.5, margin: '18px 0 8px' }}>底层电磁 / 电子动作原理</h3>
            <p style={{ margin: '0 0 16px', fontSize: 15 }}>{current.corePrinciple}</p>

            <div className="callout-box is-nz" style={{ margin: '0 0 18px' }}>
              <div className="mono-num" style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                老师傅万用表 / 摇表现场实测判据（Field Diagnostic Spec）
              </div>
              <p style={{ margin: 0, fontSize: 14.5 }}>{current.fieldCheckSpec}</p>
            </div>

            <h3 style={{ fontSize: 15.5, margin: '18px 0 8px' }}>高频致命故障模式（Call-out 必查）</h3>
            <ul className="reader-list">
              {current.commonFaults.map((f, idx) => (
                <li key={idx}>{f}</li>
              ))}
            </ul>

            <div style={{ marginTop: 22, paddingTop: 16, borderTop: '1px solid var(--line-subtle)' }}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>
                关联考证真题（点击直接演练）：
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {current.linkedQuestions.map((qid) => (
                  <button
                    key={qid}
                    type="button"
                    className="q-badge-btn"
                    onClick={() => onOpenQuestion(qid)}
                  >
                    {qid}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
