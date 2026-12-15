import './RoadmapHome.css';
import { missedChapters } from './ChapterCheck';
import { questions } from '../data/questions/field';
import { summary, type RecordBook } from '../engines/assessment';
import type React from 'react';
import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Check, Circle, FolderOpen } from 'lucide-react';
import { CORE_85_KP_IDS, CORE_85_STAGES, type CoreStage } from '../data/core85Curriculum';
import { CURRICULUM_EN } from '../data/enUiPacks';
import { articles, caseEditions, KP_BY_ID } from '../data/contentStore';
import { ALL_FIELD_CASES } from '../data/caseStudies';
import { useLanguage } from '../language';
import type { AppView } from '../types';
import type { ViewTarget } from '../App';
import { EASE_OUT_EXPO, InstrumentTooltip, LiveNum, SlidingSegmented } from './MotionPrimitives';
import { playDetent } from '../utils/tactileAudio';

const ordered = [...CORE_85_KP_IDS];
const practice = [
  ...questions.map(q => ({ key: q.id, topics: [q.sectionId] })),
  ...ALL_FIELD_CASES.map(c => ({ key: c.id, topics: c.linkedKps })),
];

// Read only the current browser's marked papers. Never reset an unfinished paper.
function readExam() {
  const chapters=missedChapters();
  try {
    const data = JSON.parse(localStorage.getItem('field-master.exam.v2') ?? 'null');
    const book: RecordBook | undefined = data?.book;
    const due = practice.flatMap(({ key, topics }) => {
      const row = book?.recent?.[key];
      const topic = topics.find(id => CORE_85_KP_IDS.has(id));
      if (!topic || row?.key !== key || !Array.isArray(row.points)) return [];
      const wrong = row.veto || row.incomplete || summary([row]).score < 100;
      const scheduled = book?.recall?.[key];
      const time = scheduled && scheduled.step > 0 ? scheduled.due : Infinity;
      if (!wrong && time > Date.now()) return [];
      return [{ topic, key, time, chapter:false, priority: row.veto ? 0 : wrong ? 1 : 2 }];
    }).concat(chapters).sort((a,b) => a.priority - b.priority || a.time - b.time);
    return { due, active: Boolean(data?.attempt && !data.attempt.end) };
  } catch {
    return { due: chapters, active: false };
  }
}

interface RoadmapHomeProps {
  readKps: Set<string>;
  solvedCases: Set<string>;
  onNavigateView: (target: AppView | ViewTarget) => void;
  onOpenKp: (kpId: string) => void;
  onOpenCase: (caseId: string) => void;
}

const STAGE_TARGET: Record<number, ViewTarget> = {
  2: { view: 'thermo-lab', thermo: 'gauges' },
  4: { view: 'thermo-lab', thermo: 'triage' },
  5: { view: 'triage-drills', triage: 'drills' },
};

const casesForStage = (st: CoreStage) =>
  ALL_FIELD_CASES.filter((c) => c.linkedKps.some((k) => st.kpIds.includes(k)));

const shortTag = (tag: string) => tag.replace(/^阶段 \d+ · /, '').replace(/^Stage \d+ · /, '');

export const RoadmapHome: React.FC<RoadmapHomeProps> = ({
  readKps,
  solvedCases,
  onNavigateView,
  onOpenKp,
  onOpenCase,
}) => {
  const { zh, pick, mode } = useLanguage();
  const [filterMode, setFilterMode] = useState<'all' | 'todo'>('all');
  const reduced = useReducedMotion();

  const stageText = (st: CoreStage) => {
    if (st.stage === 5) return {
      ...st, ...(zh ? {} : CURRICULUM_EN[5]),
      launchLabel: pick('Practise a spoken handover', '练习口头交接'),
      targetScore: pick('Without notes, explain the evidence, retest conditions, remaining risks and who takes over.', st.targetScore),
      why85: pick('Make one short handover in English. Separate measured evidence from checks still outstanding.', '用英语做一次简短交接。把实测证据和仍待确认的事项分开讲。'),
    };
    const e = CURRICULUM_EN[st.stage];
    return zh || !e ? st : { ...st, ...e };
  };
  const kpTitle = (id: string) => (zh ? KP_BY_ID[id]?.title : articles[id]?.english?.title ?? KP_BY_ID[id]?.title) ?? id;
  const kpSummary = (id: string) => (zh ? KP_BY_ID[id]?.summary : articles[id]?.english?.summary ?? KP_BY_ID[id]?.summary) ?? '';

  const coreDone = [...CORE_85_KP_IDS].filter((id) => readKps.has(id)).length;
  const solved = ALL_FIELD_CASES.filter((c) => solvedCases.has(c.id)).length;
  const currentStage = CORE_85_STAGES.find((st) => st.kpIds.some((id) => !readKps.has(id))) ?? null;
  const [exam] = useState(readExam);
  const [path, setPath] = useState<'read'|'review'>(exam.due.length || !currentStage ? 'review' : 'read');
  const [position, move] = useState(0);
  const read = ordered.filter(id => readKps.has(id));
  const queue = [...new Set(exam.due.map(q => q.topic))];
  const review = queue.length ? queue : read;
  const reviewing = path === 'review' && review.length > 0;
  const topic = reviewing ? review[position % review.length] : ordered.find(id => !readKps.has(id)) ?? ordered[0];
  const stage = CORE_85_STAGES.find(st => st.kpIds.includes(topic));
  const record = reviewing ? exam.due.find(q => q.topic === topic) : undefined;
  const missing = KP_BY_ID[topic].prereqs.filter(id => !readKps.has(id));
  const linked = ALL_FIELD_CASES.filter(c => c.linkedKps.includes(topic));
  const job = linked.find(c => record && c.id === record.key) ?? linked.find(c => !solvedCases.has(c.id)) ?? linked[0];
  const count = practice.filter(q => q.topics.includes(topic)).length;
  const changePath = (to: 'read' | 'review') => { setPath(to); move(0); };

  const scrollToStage = (n: number) => {
    playDetent();
    document.getElementById(`stage-${n}`)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <div className="route">
      <header className="route-head">
        <div className="desk-title"><h1 className="display">{pick('Commercial HVAC/R Study Plan', '商用暖通与制冷')}</h1>
          <button type="button" className="btn" onClick={() => onNavigateView('field')}>{pick('Field bay', '现场作业舱')} <ArrowRight size={16} /></button>
          <button type="button" className="btn" onClick={() => onNavigateView('exam')}>{pick('Drills & exams', '实战考场')} <ArrowRight size={16} /></button>
        </div>
        <p className="lead">
          {pick(
            <>Study plan · Read <span className="num"><LiveNum value={coreDone} /></span> / {CORE_85_KP_IDS.size} topics, solved <span className="num"><LiveNum value={solved} /></span> / {ALL_FIELD_CASES.length} cases.</>,
            <>学习路径 · 已读 <span className="num"><LiveNum value={coreDone} /></span> / {CORE_85_KP_IDS.size} 篇，完成 <span className="num"><LiveNum value={solved} /></span> / {ALL_FIELD_CASES.length} 宗案例。</>
          )}
        </p>
      </header>

      <ol className="route-line" aria-label={pick('5-stage roadmap', '5 站路线')}>
        {CORE_85_STAGES.map((stRaw) => {
          const st = stageText(stRaw);
          const done = stRaw.kpIds.filter((id) => readKps.has(id)).length;
          const isDone = done === stRaw.kpIds.length;
          const isCurrent = currentStage?.stage === stRaw.stage;
          return (
            <li
              key={stRaw.stage}
              className={`station ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''}`}
              style={{ ['--fill' as string]: `${(done / stRaw.kpIds.length) * 100}%` }}
            >
              <button type="button" aria-current={isCurrent ? "step" : undefined} className="station-btn" onClick={() => scrollToStage(stRaw.stage)}>
                <span className="station-node num" aria-hidden="true">
                  {isDone ? <Check size={15} strokeWidth={2.5} /> : stRaw.stage}
                </span>
                <span className="station-name">{shortTag(st.tag)}</span>
                <span className="station-count num">
                  <LiveNum value={done} />/{stRaw.kpIds.length}
                  {isCurrent && <em>{pick('Current', '当前')}</em>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <motion.section
        className="next-up"
        aria-label={pick('Next up', '下一步')}
        initial={reduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
        data-topic={topic}
      >
        <fieldset className="route-choice" aria-label={pick('Study mode', '学习方式')}>
          <button type="button" data-path="read" aria-pressed={!reviewing} onClick={() => changePath('read')}>
            {pick('Study in order', '循序学习')}
          </button>
          <button type="button" data-path="review" aria-pressed={reviewing} disabled={!review.length} onClick={() => changePath('review')}>
            {pick('Review', '回顾练习')} {review.length}
          </button>
          {reviewing && review.length > 1 && <button type="button" className="route-skip" onClick={() => move(position+1)}>
            {pick('Next topic', '换一篇')} <ArrowRight size={14}/>
          </button>}
        </fieldset>
        <div className="next-up-main" aria-live="polite">
          <h2 className="next-up-title">
            <span className="next-up-mark">{record
              ? [pick('Safety first','安全否决'),pick('Retry','错漏题'),pick('Due','到期复习')][record.priority]
              : reviewing ? pick('Revisit','已读回顾') : currentStage ? pick('Next up','下一步') : pick('All read','全线已读')}</span>
            {kpTitle(topic)}
          </h2>
          {mode==='dual' && <p className="next-up-sub" lang="zh-CN">{KP_BY_ID[topic].title}</p>}
          <p className="next-up-sub">{stage?stageText(stage).tag:pick('Additional topic','拓展章节')} · {kpSummary(topic)}</p>
          {record?.chapter && <p className="route-origin">{pick('Chapter check · Explain your decision, then try again.','课末练习 · 先说出上次判断的依据，再重做。')}</p>}
          {record && !record.chapter && <p className="route-origin">{pick('Marked exercise · Item ', '判卷记录 · 题号 ')}<span className="num">{record.key}</span>
            {pick(' · Recall the evidence before you retry.', ' · 先复述判断依据，再重做本节题。')}</p>}
          {missing.length>0 && <button type="button" className="text-btn" onClick={()=>onOpenKp(missing[0])}>
            {pick('Read first','先修未读')} · {kpTitle(missing[0])}
          </button>}
        </div>
        <div className="next-up-actions">
          <button type="button" className="btn btn-primary btn-lg" onClick={() => onOpenKp(topic)}>
            {readKps.has(topic) ? pick('Reopen topic','回看精读') : pick('Read this topic','读这张卡')} <ArrowRight size={16} />
          </button>
          {record?.chapter && <a className="retry-chapter" href={`#/studio/${topic}/check`}>{pick('Retry chapter check','重做本节练习')} →</a>}
          {exam.active ? <a href="#/exam">{pick('Resume paper','继续未交卷的练习')}</a>
            : count>0 && <a href={`#/exam/${topic}`}>{pick(`Topic test · ${count} available`,`本节测验 · 题库 ${count} 题`)}</a>}
        </div>
        <div className="route-practice">
          {stage&&<button type="button" onClick={()=>onNavigateView(STAGE_TARGET[stage.stage]??stage.launchView)}>
            {stageText(stage).launchLabel} <ArrowRight size={15}/>
          </button>}
          {job && <button type="button" data-job={job.id} onClick={()=>onOpenCase(job.id)}>
            <FolderOpen size={15}/> {solvedCases.has(job.id) ? pick('Review case','复盘') : pick('Try case','练习')} {job.caseNo}
            · {zh ? job.title : caseEditions[job.id]?.english?.title??job.title}
          </button>}
        </div>
      </motion.section>

      <section className="route-plant">
        <div>
          <h2>{pick('Trace both water circuits', '从水口读懂两台冷机')}</h2>
          <p>{pick('Follow the arrows. Which circuit carries heat to the tower? Compare both ends in one photo.', '沿箭头找进出水口。哪一路把热送往冷却塔？用同一张照片核对温差。')}</p>
        </div>
        <a href="#/field/models/centrifugal">{pick('Centrifugal','离心式')} <span className="num">CH-B1-02</span><ArrowRight size={15}/></a>
        <a href="#/field/models/screw">{pick('Screw','螺杆式')} <span className="num">CH-B1-04</span><ArrowRight size={15}/></a>
      </section>

      <div className="route-filter-bar">
        <span style={{ fontSize: 13, color: 'var(--ink-3)', fontWeight: 600 }}>
          {pick('5-Stage Core Checklist (click to jump straight into a topic)', '5 站核心清单（点击直达精读卡）')}
        </span>
        <SlidingSegmented
          layoutGroupId="roadmap-filter-seg"
          className="seg-sm"
          role="group"
          ariaLabel={pick('Filter study checklist', '筛选路线清单')}
          value={filterMode}
          options={[
            { value: 'all', label: pick('All topics', '全部卡片'), badge: `${CORE_85_KP_IDS.size}` },
            { value: 'todo', label: pick('Unread only', '只看未读'), badge: `${CORE_85_KP_IDS.size - coreDone}` },
          ]}
          onChange={setFilterMode}
        />
      </div>

      <div className="stages">
        {CORE_85_STAGES.map((stRaw) => {
          const st = stageText(stRaw);
          const done = stRaw.kpIds.filter((id) => readKps.has(id)).length;
          const visibleKpIds = filterMode === 'todo' ? stRaw.kpIds.filter((id) => !readKps.has(id)) : stRaw.kpIds;
          const related = casesForStage(stRaw);
          const target = STAGE_TARGET[stRaw.stage] ?? { view: stRaw.launchView };
          return (
            <section key={stRaw.stage} id={`stage-${stRaw.stage}`} className="stage" aria-labelledby={`stage-${stRaw.stage}-t`}>
              <div className="stage-side">
                <div className="stage-num num" aria-hidden="true">
                  {stRaw.stage}
                </div>
                <div className="stage-tag">
                  {shortTag(st.tag)}
                  <span className="num">
                    <LiveNum value={done} />/{stRaw.kpIds.length} {pick('topics', '卡')}
                  </span>
                </div>
              </div>
              <div className="stage-main">
                <h3 className="stage-title" id={`stage-${stRaw.stage}-t`}>
                  {st.title}
                </h3>
                <p className="stage-why">{st.why85}</p>
                <p className="stage-gate">
                  <span>{pick('Pass bar', '过关标准')}</span>
                  {st.targetScore}
                </p>

                {visibleKpIds.length === 0 ? (
                  <p style={{ fontSize: 13.5, color: 'var(--emerald)', fontWeight: 600, margin: '8px 0 18px' }}>
                    {pick('All core topics in this stage are marked read—head straight to the Casebook to test yourself cold.', '本站文章已读完。试着合上笔记，按下面的案例复述判断依据。')}
                  </p>
                ) : (
                  <ul className="kp-checklist">
                    {visibleKpIds.map((kid) => {
                      const kp = KP_BY_ID[kid];
                      if (!kp) return null;
                      const isRead = readKps.has(kid);
                      return (
                        <li key={kid}>
                          <button type="button" data-topic={kid} data-requires={kp.prereqs.join(" ")} className={`kp-check ${isRead ? 'is-done' : ''}`} onClick={() => onOpenKp(kid)}>
                            {isRead ? <Check size={15} className="kp-check-ico" /> : <Circle size={15} className="kp-check-ico" />}
                            <span>{kpTitle(kid)}<small className="desk-meta">L{kp.level} · {kp.prereqs.length ? pick(`Prereqs read ${kp.prereqs.filter(id => readKps.has(id)).length}/${kp.prereqs.length}`, `先修已读 ${kp.prereqs.filter(id => readKps.has(id)).length}/${kp.prereqs.length}`) : pick('No prereqs', '可直接读')}{kp.safety === 'high' ? pick(' · High hazard', ' · 高风险') : ''}</small></span>
                            <ArrowRight size={14} className="kp-check-go" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}

                <div className="stage-foot">
                  <button type="button" className="btn" onClick={() => onNavigateView(target)}>
                    {st.launchLabel} <ArrowRight size={14} />
                  </button>
                  {related.length > 0 && (
                    <div className="stage-cases">
                      <span className="stage-cases-lbl">{pick('Cases for this stage', '练这一站的案例')}</span>
                      {related.slice(0, 5).map((c) => {
                        const ce = zh ? c : caseEditions[c.id]?.english ?? c;
                        return (
                          <InstrumentTooltip
                            key={c.id}
                            content={
                              <div>
                                <strong>{c.caseNo} · {ce.title}</strong>
                                <div style={{ opacity: 0.78, marginTop: 2 }}>{ce.equipment} · {ce.familyLabel}</div>
                              </div>
                            }
                          >
                            <button
                              type="button"
                              className={`case-chip ${solvedCases.has(c.id) ? 'is-done' : ''}`}
                              onClick={() => onOpenCase(c.id)}
                            >
                              <span className="num">{c.caseNo.replace('CASE-', '')}</span>
                              <span className={`region region-${c.region.toLowerCase()}`}>{c.region}</span>
                            </button>
                          </InstrumentTooltip>
                        );
                      })}
                      {related.length > 5 && <span className="stage-cases-more num">+{related.length - 5}</span>}
                    </div>
                  )}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <footer className="route-foot">
        {pick(
          'Progress is stored in this browser. Marking a topic read does not certify practical competence. Use supervised training for site tasks.',
          '阅读和答题进度保存在当前浏览器。已读只记录学习进度。现场练习须在授权与指导下进行。'
        )}
      </footer>
    </div>
  );
};
