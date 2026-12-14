import { useState } from 'react';
import { splitVoltage } from '../engines/field';
import { useLanguage } from '../language';
import { playDetent } from '../utils/tactileAudio';

const taps = Array.from({length:9},(_,n)=>n);
function pair(): [number,number] {
  const a=Math.floor(Math.random()*7);
  return [a,a+1+Math.floor(Math.random()*(7-a))];
}
export function SplitChallenge({contacts}:{contacts:string[]}) {
  const { pick } = useLanguage();
  const [breaks,draw]=useState(pair);
  const [probe,arm]=useState<'red'|'black'>('red');
  const [red,setRed]=useState(4);
  const [black,setBlack]=useState(-1);
  const [loZ,load]=useState(false);
  const [records,save]=useState<Record<string,number>>({});
  const [choice,pickChoice]=useState<number[]>([]);
  const [done,reveal]=useState(false);
  const name=(n:number)=>n<0?'COM':`TP-${n}`;
  const label=`${name(red)} / ${name(black)} · ${loZ?'LoZ':'Hi-Z'}`;
  const evidence=(tap:number,z:string)=>Object.hasOwn(records,`TP-${tap} / COM · ${z}`);
  const verified=breaks.every(n=>evidence(n,'Hi-Z')&&evidence(n+1,'Hi-Z')) &&
    taps.some(n=>n>breaks[0]&&n<=breaks[1]&&evidence(n,'LoZ')&&evidence(n,'Hi-Z'));
  const correct=breaks.every(n=>choice.includes(n));
  return <details className="fp-split field-work">
    <summary>{pick('Advanced blind test · Two open breaks + parallel monitor input', '进阶盲测 · 两处断点与并联监视输入')}</summary>
    <p>{pick('Independent 24 V DC training chain using TP-0..TP-8 numbering. A high-impedance monitor input sits between the two breaks. Bracket both sides of each open break to COM on Hi-Z, then compare LoZ vs Hi-Z in the middle section.', '独立的 24 V DC 教学网络，沿用上图 TP-0 至 TP-8 的编号。两个断点之间接有高阻监视输入。选择红黑笔，记录每个断口两侧对 COM 的高阻读数，再在中间段同点比较 LoZ。')}</p>
    <div className="fp-line">
      <fieldset className="keys"><legend>{pick('Select lead', '选择表笔')}</legend>
        <button type="button" aria-pressed={probe==='red'} onClick={()=>arm('red')}>{pick('Red +', '红笔')} · {name(red)}</button>
        <button type="button" aria-pressed={probe==='black'} onClick={()=>arm('black')}>{pick('Black COM', '黑笔')} · {name(black)}</button>
      </fieldset>
      <fieldset className="keys sockets"><legend>{pick('Terminals', '端子排')}</legend>
        {[-1,...taps].map(n=><button type="button" key={n} aria-pressed={red===n||black===n}
          onClick={()=>{(probe==='red'?setRed:setBlack)(n);playDetent();}}>{name(n)}{red===n?' R':''}{black===n?' B':''}</button>)}
      </fieldset>
      <button className="btn" type="button" aria-pressed={loZ} onClick={()=>load(!loZ)}>{loZ?'LoZ · 3 kΩ':'Hi-Z · 10 MΩ'}</button>
      <button className="btn" type="button" disabled={done||Object.hasOwn(records,label)} onClick={()=>{
        playDetent();save({...records,[label]:splitVoltage(breaks,red,black,loZ)});
      }}>{pick('Sample', '取样')}</button>
    </div>
    <div className="fp-lcd"><span>{label}</span><output className="num">{records[label]?.toFixed(3)??'—'} V DC</output></div>
    {Object.entries(records).map(([key,v])=><div key={key} className="fp-history">{key}<span className="num">{v.toFixed(3)} V</span></div>)}
    <p>{pick('Select the two open contacts. Zero potential difference never proves zero energy; never bridge protections.', '选择两只断开的触点。即使两点同电位，也不代表无电；禁止短接保护。')}</p>
    <div className="fp-line">{contacts.map((s,i)=><button type="button" key={s} className="btn"
      aria-pressed={choice.includes(i)} disabled={done||(!choice.includes(i)&&choice.length===2)}
      onClick={()=>pickChoice(choice.includes(i)?choice.filter(n=>n!==i):[...choice,i])}>{s}</button>)}</div>
    {done ? <output>{correct && verified?pick('Both breaks proven & verified', '已验证两处断点'):correct?pick('Right switches, but missing COM brackets or LoZ/Hi-Z check', '定位正确，但缺少对 COM 的夹逼或双阻抗对照'):pick('Wrong call', '定位错误')}{pick(`. Open contacts: ${breaks.map(n=>contacts[n]).join(', ')}. Middle island floats at ~16.35 V via 2.2 MΩ / 4.7 MΩ divider, shifting with meter impedance.`, `。断点为 ${breaks.map(n=>contacts[n]).join('、')}。中段由 2.2 MΩ 与 4.7 MΩ 分压，空载约 16.35 V，接表后电位会随输入阻抗变化。`)}</output>
      : <button type="button" className="btn btn-primary" disabled={choice.length!==2||Object.keys(records).length<2} onClick={()=>reveal(true)}>{pick('Submit two breaks', '提交两处定位')}</button>}
    <button type="button" className="btn" onClick={()=>{draw(pair());save({});pickChoice([]);reveal(false);}}>{pick('New double break', '重抽双断点')}</button>
  </details>;
}
