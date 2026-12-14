import { useState, type ReactNode } from 'react';
import { line } from 'd3-shape';
import { Crosshair, RotateCcw } from 'lucide-react';
import { BRIEFS_EN, RIGS_EN } from '../data/enUiPacks';
import { useLanguage } from '../language';
import type { Rig } from '../labs/schema';
import { LiveNum } from './MotionPrimitives';
import { briefs } from '../engines/assessment';
import { Citations } from './ExamFigures';

const modes = ['分步演示', '自由探索', '排障挑战'] as const;
type Mode = typeof modes[number];

function Sweep({ rig, inputs, point, fault }: { rig: Rig; inputs: number[]; point: number; fault: number }) {
  const { zh, pick } = useLanguage();
  const rigEn = RIGS_EN[rig.id];
  const name = zh ? rig.controls[0][0] : rigEn?.controls[0]?.name ?? rig.controls[0][0];
  const unit = zh ? rig.controls[0][1] : rigEn?.controls[0]?.unit ?? rig.controls[0][1];
  const [, , min, max] = rig.controls[0];
  const yName = zh ? rig.points[point][0] : rigEn?.points[point]?.name ?? rig.points[point][0];
  const yUnit = zh ? rig.points[point][2] : rigEn?.points[point]?.unit ?? rig.points[point][2];
  const [, , , precision] = rig.points[point];
  const samples = Array.from({ length: max - min + 1 }, (_, i) => i + min);
  const sweep = (id: number) => samples.map(x => rig.solve([x, ...inputs.slice(1)], id)[point]);
  const baseline = sweep(0);
  const current = sweep(fault);
  const low = Math.min(0, ...current, ...baseline);
  const high = Math.max(1e-3, ...current, ...baseline);
  const x = (i: number) => 52 + 332 * i / (max - min);
  const y = (v: number) => 155 - 126 * (v - low) / (high - low);
  const curve = line<number>().x((_, i) => x(i)).y(y);
  const index = inputs[0] - min;
  return <figure className="sweep">
    <figcaption>{yName} / {yUnit} · {pick(`${name} sweep (dashed = healthy)`, `${name}扫描（虚线为正常）`)}</figcaption>
    <svg viewBox="0 0 410 190" role="img" aria-label={pick(`${name} vs ${yName} response`, `${name}与${yName}特性曲线`)}>
      <title>{pick(`Hold other inputs constant, vary ${name}`, `其余参数保持不变，仅改变${name}`)}</title>
      {[low, (high + low) / 2, high].map(v => <g key={v}>
        <path d={`M52 ${y(v)}H384`} stroke="var(--slate-line)" />
        <text x="46" y={y(v) + 4} textAnchor="end">{v.toFixed(precision)}</text>
      </g>)}
      <path d={curve(current) ?? ''} stroke="var(--gauge-low)" strokeWidth="2" fill="none" />
      <path d={curve(baseline) ?? ''} stroke="var(--slate-ink)" strokeDasharray="5 4" fill="none" />
      <path d={`M${x(index)} 23V155`} stroke="var(--lcd)" strokeDasharray="2 3" />
      <circle cx={x(index)} cy={y(current[index])} r="5" fill="var(--lcd)" />
      <text x="52" y="177">{min}</text>
      <text x="210" y="177" textAnchor="middle">{name} / {unit}</text>
      <text x="384" y="177" textAnchor="end">{max}</text>
    </svg>
  </figure>;
}

export function InstrumentDesk({ rig, children, startHere,detail }: { rig: Rig; children?:ReactNode; startHere?:boolean; detail:string }) {
  const {t,zh,pick}=useLanguage();
  const rigEn = RIGS_EN[rig.id];
  const briefEn = BRIEFS_EN[rig.id];
  const [inspecting,inspect]=useState(!!children && !startHere);
  const initial = rig.controls.map(c => c[4]);
  const [inputs, setInputs] = useState(initial);
  const [mode, setMode] = useState<Mode>('分步演示');
  const [fault, setFault] = useState(0);
  const [point, setPoint] = useState(0);
  const [step, setStep] = useState(0);
  const [guess, setGuess] = useState<number | null>(null);
  const [log, setLog] = useState<{ point: number; value: string; conditions: string }[]>([]);
  const blind = mode === '排障挑战' && guess === null;
  const part = zh ? rig.points[point][0] : rigEn?.points[point]?.name ?? rig.points[point][0];
  const tool = zh ? rig.points[point][1] : rigEn?.points[point]?.meter ?? rig.points[point][1];
  const unit = zh ? rig.points[point][2] : rigEn?.points[point]?.unit ?? rig.points[point][2];
  const digits = rig.points[point][3];
  const values = rig.solve(inputs, fault);
  const evidence = rig.faults[fault][1];
  const answer = zh ? rig.faults[fault][0] : rigEn?.faults[fault]?.label ?? rig.faults[fault][0];
  const explanation = zh ? rig.faults[fault][2] : rigEn?.faults[fault]?.explanation ?? rig.faults[fault][2];
  const conditions = inputs.map((v, i) => `${zh ? rig.controls[i][0] : rigEn?.controls[i]?.name ?? rig.controls[i][0]} ${v}${zh ? rig.controls[i][1] : rigEn?.controls[i]?.unit ?? rig.controls[i][1]}`).join(' / ');
  const hasEvidence = (p: number) => log.some(r => r.point === p && r.conditions === conditions);
  const diagnostic = rig.canVerify?.(inputs, fault) ?? true;
  const coverage = diagnostic ? evidence.filter(hasEvidence).length : 0;
  const score = (guess === fault ? 40 : 0) + Math.round(60 * coverage / evidence.length);
  const f1Name = zh ? rig.faults[1][0] : rigEn?.faults[1]?.label ?? rig.faults[1][0];
  const f1Pts = rig.faults[1][1].map(i => zh ? rig.points[i][0] : rigEn?.points[i]?.name ?? rig.points[i][0]);
  const f1Exp = zh ? rig.faults[1][2] : rigEn?.faults[1]?.explanation ?? rig.faults[1][2];
  const guide = zh ? [
    `${briefs[rig.id].principle} 先测正常值，再沿曲线看趋势。`,
    `只注入「${rig.faults[1][0]}」，保持其余输入不变。虚线是同条件基准。`,
    `交叉验证：依次读 ${rig.faults[1][1].map(i => rig.points[i][0]).join('、')}。${rig.faults[1][2]}`,
    '已恢复正常。回到相同条件，复测原来的异常点，再开始随机挑战。',
  ] : [
    `${briefEn?.principle ?? briefs[rig.id].principle} Log healthy baseline first, then trace the sweep.`,
    `Inject only "${f1Name}" while holding other inputs constant. Dashed curve = healthy reference.`,
    `Cross-verify: log ${f1Pts.join(', ')}. ${f1Exp}`,
    'Restored to healthy. Re-test the previous bad point at matching inputs, then start the blind fault challenge.',
  ];
  function reset(next: Mode) {
    inspect(false);
    setMode(next);
    setGuess(null);
    setInputs(initial);
    setStep(0);
    setPoint(0);
    setLog([]);
    setFault(next === '排障挑战' ? 1 + Math.floor(Math.random() * (rig.faults.length - 1)) : 0);
  }
  return <div className="instrument">
    <nav className="desk-tabs" aria-label={pick('Training modes', '训练模式')}>
      {rig.id==='contact' ? [
        ['contact',t('inspection')],['self-latch',zh?'自锁失压':'Latch logic'],['latch-meter',zh?'表笔实测':'Probe circuit'],
      ].map(([id,label])=><button type="button" key={id} aria-pressed={inspecting&&detail===id} onClick={()=>{
        if(detail===id) inspect(true);
        else location.hash=id==='contact'?'#/instruments/contact':`#/hardware-lab/${id}`;
      }}>{label}</button>):children && <button type="button" aria-pressed={inspecting} onClick={()=>inspect(true)}>{t('inspection')}</button>}
      {modes.map((m,i) => <button type="button" key={m} aria-pressed={!inspecting && m === mode} onClick={() => reset(m)}>{zh?(i===0?'测量演示':m):['Log readings','Explore','Fault finding'][i]}</button>)}
      {!inspecting && <button type="button" onClick={() => reset(mode)}><RotateCcw size={14} /> {zh?(mode === '排障挑战' ? '重新抽题' : '复位'):'Reset'}</button>}
    </nav>
    {inspecting ? children : <>
    <h2>{zh ? rig.title : rigEn?.title ?? rig.title}</h2><p>{zh ? rig.task : rigEn?.task ?? rig.task}</p>
    {mode === '分步演示' && <div className="rig-guide">
      <span>{step + 1} / 4　{guide[step]}</span>
      <button type="button" className="btn" onClick={() => {
        if (step === 3) return reset('排障挑战');
        setStep(step + 1);
        setFault(step === 2 ? 0 : 1);
        setPoint(rig.faults[1][1][step === 0 ? 0 : 1]);
        setLog([]);
      }}>{step === 3 ? pick('Start challenge', '开始挑战') : pick('Next', '下一步')}</button>
    </div>}
    <div className="rig-grid">
      <section className="rig-probes">
        <h3>{pick('Operating inputs', '工况输入')}</h3>
        {mode === '自由探索' && <fieldset className="keys"><legend>{pick('Inject fault', '指定故障')}</legend>
          {rig.faults.map(([label], i) => <button type="button" key={label} aria-pressed={fault===i}
            onClick={()=>{setFault(i);setLog([]);}}>{zh ? label : rigEn?.faults[i]?.label ?? label}</button>)}</fieldset>}
        {rig.controls.map(([name, suffix, min, max], i) =>
          <label className="rig-input" key={name}>{zh ? name : rigEn?.controls[i]?.name ?? name}<output>{inputs[i]} {zh ? suffix : rigEn?.controls[i]?.unit ?? suffix}</output>
            <input type="range" min={min} max={max} value={inputs[i]} disabled={mode === '分步演示' || guess !== null}
              onChange={e => setInputs(inputs.map((v, j) => j === i ? Number(e.target.value) : v))} />
          </label>)}
        <h3>{pick('Select test point', '选择测点')}</h3>
        {rig.points.map(([name, meter], i) => <button type="button" key={name} aria-pressed={point === i} onClick={() => setPoint(i)}>
          <Crosshair size={18} /><strong>{zh ? name : rigEn?.points[i]?.name ?? name}</strong><span>{zh ? meter : rigEn?.points[i]?.meter ?? meter}</span>
        </button>)}
      </section>
      <section className="rig-scope">
        <div className="rig-display">
          <span>{tool} · {part}</span>
          <output><LiveNum value={values[point]} format={{ minimumFractionDigits: digits, maximumFractionDigits: digits }} /> <small>{unit}</small></output>
        </div>
        <Sweep rig={rig} inputs={inputs} fault={fault} point={point} />
        <button type="button" className="btn btn-primary" disabled={hasEvidence(point) || guess !== null}
          onClick={() => setLog([{ point, conditions, value: `${values[point].toFixed(digits)} ${unit}` }, ...log].slice(0, 20))}>
          {hasEvidence(point) ? pick('Logged at these inputs', '本工况读数已记录') : pick('Log reading', '记录测量')}
        </button>
      </section>
    </div>
    {mode === '排障挑战' && <section>
      <h3>{pick('Submit root cause', '提交根因')}</h3>
      <p>{pick('Compound faults may exist. Log at least two different test points at matching conditions (60 pts evidence, 40 pts diagnosis).', '本轮可能有复合故障。至少记录同工况两个不同测点，证据占 60 分，根因占 40 分。')}</p>
      {(zh ? rig.verification : rigEn?.verification) && <p>{zh ? rig.verification : rigEn?.verification}</p>}
      <div className="pill-row">{rig.faults.slice(1).map(([label], i) => <button type="button" className="btn" key={label}
        disabled={guess !== null || log.filter(r => r.conditions === conditions).length < 2} onClick={() => setGuess(i + 1)}>{zh ? label : rigEn?.faults[i + 1]?.label ?? label}</button>)}</div>
    </section>}
    {!blind && <div className="primer" aria-live="polite">
      {guess !== null && <p><strong>{score} / 100</strong> · {pick(`Your call: ${rigEn?.faults[guess]?.label ?? rig.faults[guess][0]} · Key evidence ${coverage}/${evidence.length}: ${evidence.map(i => rigEn?.points[i]?.name ?? rig.points[i][0]).join(', ')}`, `你的判断：${rig.faults[guess][0]} · 关键证据 ${coverage}/${evidence.length}：${evidence.map(i => rig.points[i][0]).join('、')}`)}</p>}
      <strong>{answer}</strong> · {explanation}
      {guess !== null && !diagnostic && <p>{pick('Conditions at submission cannot verify this fault (0 evidence pts). ', '提交时的工况不能验证这个故障，证据不得分。')}{zh ? rig.verification : rigEn?.verification}</p>}
    </div>}
    <h3>{pick(`Measurement log · ${log.length}/20`, `测量记录 · ${log.length}/20`)}</h3>
    {log.map(r => <p className="rig-log" key={`${r.conditions}-${r.point}`}>{zh ? rig.points[r.point][0] : rigEn?.points[r.point]?.name ?? rig.points[r.point][0]} <strong>{r.value}</strong> · {r.conditions}</p>)}
    <p className="desk-meta">{zh ? rig.model : rigEn?.model ?? rig.model}</p>
    {!blind && <><Citations ids={briefs[rig.id].refs}/><a className="inline-ref" href={`#/exam/${rig.id}`}>{pick('Open timed practical exam', '进入实战考场 · 限时取证')}</a></>}
    </>}
  </div>;
}
