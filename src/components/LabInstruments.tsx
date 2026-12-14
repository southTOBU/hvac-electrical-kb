import { useEffect, useState, type ReactNode } from 'react';
import * as Slider from '@radix-ui/react-slider';
import { useReducedMotion } from 'motion/react';
import { TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch';
import { Camera, Minus, Pause, Play, Plus, Scan, X } from 'lucide-react';
import { useLanguage } from '../language';
import { playRotaryTick } from '../utils/tactileAudio';

export function Timeline({title,unit,values,ceiling,marks,cursor,seek,period,playing,play,timeUnit,label,blind=false}:{
  title:string;unit:string;values:number[];ceiling:number;marks:number[];cursor:number;seek:(n:number)=>void;
  period:number;playing:boolean;play:(b:boolean)=>void;timeUnit:string;label:string;blind?:boolean;
}) {
  const { pick } = useLanguage();
  const end=values.length-1;
  useEffect(()=>{
    if (!playing) return;
    if (cursor===end) {play(false);return;}
    const id=setTimeout(()=>seek(cursor+1),period);
    return ()=>clearTimeout(id);
  },[playing,play,cursor,end,period,seek]);
  const x=(i:number)=>58+496*i/end;
  const y=(v:number)=>233-204*v/ceiling;
  const trace=values.map((v,i)=>`${x(i)},${y(v)}`);
  const move=(i:number)=>{play(false);seek(i);};
  return <div className="lab-trace">
    <div className="lab-cap"><strong>{title}</strong><span>{cursor} {timeUnit}</span>
      <output>{values[cursor].toFixed(unit==='barG'?2:0)} {unit}</output></div>
    <svg viewBox="0 0 580 270" className="lab-plate" role="img" aria-label={pick(`${title} replay`, `${title}回放`)}>
      <title>{pick(`${title} over time`, `${title}随时间的变化`)}</title>
      {[0,1,2,3,4,5].map(i=><g key={i} fill="var(--slate-ink-2)" fontSize="15">
        <path d={`M58 ${y(ceiling*i/5)}H554 M${x(end*i/5)} 29V233`} stroke="var(--slate-line)"/>
        <text x="47" y={y(ceiling*i/5)+5} textAnchor="end">{+(ceiling*i/5).toFixed(1)}</text>
        <text x={x(end*i/5)} y="257" textAnchor="middle">{end*i/5}</text>
      </g>)}
      {marks.map(m=><g key={m}>
        <path d={`M58 ${y(m)}H554`} strokeDasharray="7 5" stroke="var(--lcd)"/>
        <text x="69" y={y(m)-6} fontSize="14" fill="var(--lcd)">{m}</text>
      </g>)}
      {!blind && <polyline points={trace.join(' ')} stroke="var(--diag-wire)" strokeDasharray="5 4" fill="none"/>}
      <polyline points={trace.slice(0,cursor+1).join(' ')} stroke="var(--gauge-low)" strokeWidth="3" fill="none"/>
      <path d={`M${x(cursor)} 29V233`} stroke="var(--slate-ink)" strokeDasharray="3 4"/>
      <circle r="6" cx={x(cursor)} cy={y(values[cursor])} fill="var(--gauge-low)" stroke="var(--slate-ink)" strokeWidth="2"/>
    </svg>
    <div className="lab-transport">
      <button type="button" aria-label={playing?pick('Pause replay', '暂停回放'):pick('Play trend', '播放趋势')} onClick={()=>{if(cursor===end)seek(0);play(!playing);}}>
        {playing?<Pause size={17}/>:<Play size={17}/>}</button>
      <Slider.Root className="rx-slider-root" min={0} max={end} step={1} value={[cursor]} onValueChange={([v])=>move(v)}>
        <Slider.Track className="rx-slider-track"><Slider.Range className="rx-slider-range"/></Slider.Track>
        <Slider.Thumb className="rx-slider-thumb" aria-label={label}/>
      </Slider.Root>
      <span>{end} {timeUnit}</span>
    </div>
  </div>;
}

export function Adjust({name,value,unit,min,max,step=1,set}:{
  name:string;value:number;unit:string;min:number;max:number;step?:number;set:(v:number)=>void;
}) {
  return <div className="lab-adjust">
    <div><span>{name}</span><output>{value} <small>{unit}</small></output></div>
    <Slider.Root className="rx-slider-root" value={[value]} min={min} max={max} step={step}
      onValueChange={([v])=>set(v)} onValueCommit={playRotaryTick}>
      <Slider.Track className="rx-slider-track"><Slider.Range className="rx-slider-range"/></Slider.Track>
      <Slider.Thumb className="rx-slider-thumb" aria-label={name}/>
    </Slider.Root>
  </div>;
}

export function Drawing({title,status,children,animated=true}:{title:string;status:string;children:ReactNode;animated?:boolean}) {
  const { pick } = useLanguage();
  const reduced=useReducedMotion();
  const [paused,pause]=useState(false);
  const ms=reduced?0:180;
  return <div className="lab-drawing" data-paused={paused}>
    <TransformWrapper minScale={1} maxScale={3.5} wheel={{disabled:true}} doubleClick={{disabled:true}}
      panning={{velocityDisabled:true}} limitToBounds>
      {({zoomIn,zoomOut,resetTransform})=><>
        <div className="lab-cap">
          <strong>{title}</strong><span>{status}</span>
          {animated && !reduced && <button type="button" aria-label={paused?pick('Resume flow animation', '恢复流向动画'):pick('Pause flow animation', '暂停流向动画')} onClick={()=>pause(!paused)}>
            {paused?<Play size={15}/>:<Pause size={15}/>}</button>}
          <button type="button" aria-label={pick('Zoom out', '缩小图纸')} onClick={()=>zoomOut(0.35,ms)}><Minus size={16}/></button>
          <button type="button" aria-label={pick('Zoom in', '放大图纸')} onClick={()=>zoomIn(0.35,ms)}><Plus size={16}/></button>
          <button type="button" aria-label={pick('Reset view', '图纸全貌')} onClick={()=>resetTransform(ms)}><Scan size={16}/></button>
        </div>
        <TransformComponent wrapperStyle={{width:'100%'}} contentStyle={{width:'100%'}}>
          {children}
        </TransformComponent>
      </>}
    </TransformWrapper>
  </div>;
}

export type Metric = [label:string,value:number|null,unit:string,digits?:number];
export function Readouts({rows,caption}:{rows:Metric[];caption:string}) {
  const { pick } = useLanguage();
  const [record,save]=useState<{label:string;rows:Metric[]}>();
  return <div className="lab-readings">
    <div className="lab-strip">
      {rows.map(([name,n,u,d=1],i)=>{
        const baseline=record?.rows[i];
        const diff=n!==null && baseline && baseline[0]===name && baseline[1]!==null ? Number((n-baseline[1]).toFixed(d)):null;
        return <div key={name}>
          <span>{name}</span>
          <output>{n===null?'—':n.toFixed(d)} <small>{u}</small></output>
          {record && <small>{diff===null?pick('N/A', '不可比'):`Δ ${diff>0?'+':''}${diff.toFixed(d)}`}</small>}
        </div>;
      })}
    </div>
    <div className="lab-compare">
      <button type="button" onClick={()=>save({label:caption,rows})}><Camera size={15}/>{record?pick('Update baseline', '更新基线'):pick('Freeze baseline', '冻结基线')}</button>
      <span>{record?pick(`Δ = Live − ${record.label}`, `Δ = 当前 − ${record.label}`):pick('Freeze baseline, then change one input to compare deltas', '先冻结，再改变一个条件查看差值')}</span>
      {record && <button type="button" aria-label={pick('Clear baseline', '清除基线')} onClick={()=>save(undefined)}><X size={16}/></button>}
    </div>
  </div>;
}

export function Inspection({title,body,link,open}:{title:string;body:string;link:string;open?:(id:string)=>void}) {
  const { pick } = useLanguage();
  return <section className="lab-inspection">
    <strong>{title}</strong>
    <p>{body}</p>
    {open && <button type="button" className="inline-ref" onClick={()=>open(link)}>{pick('Read topic ↗', '精读原理 ↗')}</button>}
  </section>;
}
