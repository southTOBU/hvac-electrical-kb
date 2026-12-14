import { useState } from 'react';
import { useLanguage } from '../language';

export interface LessonStep {
  goal: string;
  hint: string;
  ready: boolean;
  show?: () => void;
}

// Manual practice and demonstrations use the same controls and completion criteria.
export function BenchLesson({ steps }: { steps: LessonStep[] }) {
  const { pick } = useLanguage();
  const [mode, setMode] = useState<'demo' | 'practice' | null>(null);
  const [index, setIndex] = useState(0);
  const [misses, setMisses] = useState(0);
  const [retry, setRetry] = useState(false);
  const step = steps[index];
  function start(demo: boolean) {
    setIndex(0);
    setMisses(0);
    setRetry(false);
    setMode(demo ? 'demo' : 'practice');
    if (demo) steps[0].show?.();
  }
  if (!mode) return <div className="lesson-actions">
    <button type="button" className="btn btn-sm" onClick={() => start(true)}>{pick('Step-by-step demo', '分步演示')}</button>
    <button type="button" className="btn btn-sm" onClick={() => start(false)}>{pick('Guided practice', '独立练习')}</button>
    <span className="desk-meta">{pick('Free explore mode active', '当前为自由探索')}</span>
  </div>;
  return <section className="rig-guide" aria-label={pick('Lab steps', '实训步骤')}>
    <span aria-live="polite">{step ? <>
      {index + 1} / {steps.length} · {step.goal}
      {(mode === 'demo' || retry) && <small>{retry ? pick('Criteria not met yet. ', '尚未满足条件。') : ''}{step.hint}</small>}
    </> : <>
      {mode === 'practice' ? pick(`Completed ${steps.length} steps · ${steps.length - misses} first-try`, `完成 ${steps.length} 项 · 首次通过 ${steps.length - misses} 项`) : pick('Demo complete', '演示完成')}
      <small>{pick('Takeaway: ', '复盘：')}{steps[steps.length - 1].hint}</small>
    </>}</span>
    {step && <button type="button" className="btn btn-sm" onClick={() => {
      if (!step.ready) {
        if (mode === 'demo') step.show?.();
        if (!retry) setMisses(misses + 1);
        setRetry(true);
        return;
      }
      setRetry(false);
      setIndex(index + 1);
      if (mode === 'demo') steps[index + 1]?.show?.();
    }}>{mode === 'practice' ? pick('Check action', '核验操作') : pick('Next step', '下一步')}</button>}
    <button type="button" className="btn btn-sm" onClick={() => setMode(null)}>{pick('Free explore', '自由探索')}</button>
  </section>;
}
