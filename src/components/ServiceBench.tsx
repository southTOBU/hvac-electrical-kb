import { useState } from 'react';
import { bus, glycol, operations, service, setup, signal, waterRound, type Setup } from '../engines/service';
import { SERVICE_EN } from '../data/enUiPacks';
import { useLanguage } from '../language';
import { Adjust } from './LabInstruments';
import { WaterDuty } from './WaterDuty';
import { pairedReadings } from '../engines/heatBalance';
import { playAlarm, playDetent } from '../utils/tactileAudio';

function Scope() {
  const { pick } = useLanguage();
  const [percent, setPercent] = useState(50);
  const [supply, setSupply] = useState(5);
  const [load, setLoad] = useState(250);
  const [ends, setEnds] = useState(2);
  const [bias, setBias] = useState(true);
  const [reverse, setReverse] = useState(false);
  const [mode, setMode] = useState('RS-485');
  const [freq, setFreq] = useState(25);
  const a = signal(percent,supply,load);
  const b = bus(ends,bias,reverse);
  const serial = mode==='RS-485';
  const vfd = mode==='VFD';
  const traces = serial ? [b.samples] : Array.from({length:vfd?1:4},(_,k)=>
    Array.from({length:481},(_,i)=> {
      const phase = freq * i/2400;
      const duty = (.5 + .45*Math.sin(2*Math.PI*phase));
      return vfd ? (i%12/12 < duty ? 1 : 0) : Number(Math.floor(phase)%4===k);
    }));
  return <>
    <h2>{pick('Independent signal source & loop load', '独立信号源与回路负载')}</h2>
    <p>{pick('Isolated training loop, disconnected from live DDC. All three channels share % span on separate wiring. 24 V loop assumes a 10 V minimum transmitter compliance headroom.', '隔离训练负载，不接在役 DDC。三种输出共享量程百分比，不共用接线。电流环供电 24 V，变送器最低工作电压假设为 10 V。')}</p>
    <div className="fp-layout">
      <div>
        <Adjust name={pick('Simulated input', '模拟输入')} value={percent} min={0} max={100} unit="%" set={setPercent}/>
        <Adjust name={pick('Loop resistance', '电流环负载')} value={load} min={100} max={1100} step={25} unit="Ω" set={setLoad}/>
        <Adjust name={pick('Ratiometric supply UB', '比率传感器供电')} value={supply} min={4.5} max={5.5} step={.1} unit="V" set={setSupply}/>
      </div>
      <div className="fp-lcd">
        <span>{pick('4–20 mA · Target / Actual / Loop drop', '4–20 mA · 请求 / 实际 / 负载压降')}</span>
        <output className="num">{a.target.toFixed(2)} / {a.ma.toFixed(2)} mA · {a.drop.toFixed(2)} V</output>
        <span>{a.ma<a.target?pick('Headroom low · output clipped', '余量不足 · 输出削顶'):pick('Headroom OK', '余量足够')} · {pick('0–10 V source', '独立 0–10 V 源')}</span>
        <output className="num">{a.volts.toFixed(2)} V</output>
        <span>{pick('Ratiometric OUT · Fixed 5 V read / Tracked UB', '比率输出 · 固定 5 V 解读 / 跟踪供电')}</span>
        <output className="num">{a.output.toFixed(3)} V · {a.indicated.toFixed(1)} / {a.corrected.toFixed(1)} %</output>
      </div>
    </div>
    <h2>{pick('Differential & pulse capture', '差分与脉冲记录')}</h2>
    <div className="fp-tabs">{['RS-485','EEV','VFD'].map(m=><button key={m} type="button" aria-pressed={mode===m} onClick={()=>setMode(m)}>{m}</button>)}</div>
    <div className="fp-layout">
      <div className="fp-scope">
        <svg viewBox="0 0 590 246" role="img" aria-label={pick(`${mode} synthetic waveform`, `${mode} 合成记录`)}>
          <title>{pick('Time runs left to right; logic trace only, not a field wiring diagram', '横轴时间从左到右，逻辑波形不是现场测量接线图')}</title>
          {Array.from({length:13},(_,i)=>55+i*43).map(x=><path key={x} d={`M${x} 15V219`} stroke="var(--slate-line)"/>)}
          {(serial ? ['+10','+5','0','−5','−10'] : vfd ? ['1','0'] : ['A','B','C','D']).map((s,i)=>{
            const y = serial ? 17+50*i : vfd ? 53+i*128 : 56+i*50;
            return <g key={s}><text x="34" y={y+5} textAnchor="end">{s}</text><path d={`M55 ${y}H571`} stroke="var(--slate-line)"/></g>;
          })}
          {traces.map((trace,k)=><polyline key={'ABCD'[k]} fill="none" strokeWidth="2" stroke={k%2?'var(--lcd)':'var(--gauge-low)'}
            points={trace.map((v,i)=>`${55+516*i/(trace.length-1)},${serial?117-10*v:vfd?181-128*v:56+k*50-v*32}`).join(' ')}/>)}
          <text x="55" y="239">{serial?'V(A) − V(B) · 12 bit':'0 – 200 ms · logic'}</text>
        </svg>
      </div>
      <div>{serial ? <>
        <Adjust name={pick('120 Ω terminators', '120 Ω 终端数')} min={0} max={3} value={ends} unit={pick('pcs', '只')} set={setEnds}/>
        <div className="fp-line"><button type="button" className="btn" aria-pressed={bias} onClick={()=>setBias(!bias)}>{bias?pick('Fail-safe bias ON', '偏置接入'):pick('Bias OFF', '偏置断开')}</button>
          <button type="button" className="btn" aria-pressed={reverse} onClick={()=>setReverse(!reverse)}>{reverse?pick('A / B swapped', 'A / B 反向'):pick('A / B normal', 'A / B 正向')}</button></div>
        <p>{pick(`Idle differential ${b.idle.toFixed(3)} V, parallel bus load ${ends?`${b.parallel} Ω`:'open'}. ${ends===2?'Matched at both ends.':ends<2?'Under-terminated — edge reflections.':'Over-terminated — heavy driver load.'}`, `空闲差分 ${b.idle.toFixed(3)} V，仅终端并联 ${ends?`${b.parallel} Ω`:'开路'}。${ends===2?'两端匹配。':ends<2?'缺终端，边沿反射。':'多接终端，驱动负载加重。'}`)}</p>
        <p>{pick('5 V supply with two 680 Ω bias resistors. Reflections are illustrative only (not full Modbus framing); check OEM A/B polarity and isolate before reading bus resistance.', '5 V、两只 680 Ω 偏置电阻。空闲无偏置取理想零差。回波是示意，不解码 Modbus 帧；实际极性按厂家定义。测阻须断电隔离。')}</p>
      </> : <>
        <Adjust name={vfd?pick('Modulation Hz', '调制频率'):pick('Step rate', '步进频率')} min={10} max={50} value={freq} unit="Hz" set={setFreq}/>
        <p>{vfd?pick('Low-frequency teaching PWM: 200 Hz carrier, sine ref, single-leg logic pulses—not live power output.', '低速示教 PWM：200 Hz 载波，正弦参考，单桥臂逻辑指令。不是动力端电压。'):pick('4-phase wave drive A → B → C → D. Voltage pulses prove drive output, not physical needle movement.', '四相单拍，A → B → C → D。每拍只激励一相；有脉冲不证明阀针实际移动。')}</p>
      </>}</div>
    </div>
  </>;
}

function Process() {
  const { zh, pick } = useLanguage();
  const [s, update] = useState(setup);
  const [notice, tell] = useState('');
  const m = service(s);
  const change = (values: Partial<Setup>)=>{update({...s,...values});tell('');};
  const next = () => {
    if (m.refusal) { tell(m.refusal); playAlarm(); return; }
    playDetent();
    change({stage:s.stage+1});
  };
  const check = (key: 'permit'|'leak'|'remote'|'wet'|'liquid'|'purged', label: string) =>
    <label className="fp-check"><input type="checkbox" checked={s[key]} onChange={()=>change({[key]:!s[key]})}/>{label}</label>;
  return <>
    <div className="fp-line"><h2>{pick('R410A · Sealed process check', 'R410A · 封闭工艺练习')}</h2><button className="btn" type="button" onClick={()=>{update(setup);tell('');}}>{pick('Reset process sheet', '重置工艺单')}</button></div>
    <p>{pick('Check equipment & cylinder ratings. Never test with compressed air or oxygen; never vent refrigerant.', '核对设备与钢瓶额定值。禁用空气或氧气试压，禁止向大气排放冷媒。')}</p>
    <div className="fp-layout">
      <div>
        <h3>{s.stage+1} / 7 · {(zh ? operations[s.stage] : SERVICE_EN.operations[s.stage]) ?? pick('Simulated commissioning checks complete', '模拟工艺验收完成')}</h3>
        {s.stage===0 && <>
          <fieldset className="keys"><legend>{pick('Nameplate R410A / POE · Select gas', '铭牌 R410A / POE · 待用工质')}</legend>
            {(['R410A','R32','CO2'] as const).map(gas=><button type="button" key={gas} aria-pressed={s.gas===gas} onClick={()=>change({gas})}>{gas}</button>)}
          </fieldset>
          {check('permit', pick('Confirmed permit, LOTO, ventilation, leak gear, oil & recovery match', '确认授权、全能源隔离、通风检漏、油品与回收设备匹配'))}
          {s.gas!=='R410A' && <p className="fp-stop">{zh ? service({...s,permit:true}).refusal : SERVICE_EN.refusal(service({...s,permit:true}).refusal)}</p>}
        </>}
        {s.stage===1 && <>
          <Adjust name={pick('Recovery cylinder gross weight', '回收瓶当前毛重')} unit="kg" min={6} max={14} step={.1} value={s.gross} set={gross=>change({gross})}/>
          <p>{pick('6 kg tare, 10 L water capacity, 1.0 kg/L liquid density at max storage temp, nameplate 8.5 kg net limit. Use the lower of nameplate or 80% fill; always verify local filling rules.', '皮重 6 kg，水容积 10 L，假设最高储温液密度 1 kg/L，铭牌净限 8.5 kg。取铭牌与 80% 容积折算的较低值，实际还须核对适用充装系数。')}</p>
        </>}
        {s.stage===2 && <p>{pick('Simulated recovery finished and leak repaired. Approved OFN regulator, pressure limiter, and stepped pressure check verified; standing test begins at 23 °C.', '模拟回收完成。检漏定位后修复。假设本题已核准 OFN 调压、限压和分级试验，逐段确认无异常，保压起点 23 °C。试验压力只适用本模型。')}</p>}
        {s.stage===3 && <>
          <Adjust name={pick('Equalized end gas temp', '均温后气体温度')} unit="°C" min={5} max={38} value={s.endC} set={endC=>change({endC})}/>
          <p>{pick('Fixed-volume ideal gas in absolute pressure and Kelvin. Meter band ±5 kPa; wait until temp equalizes before signing off.', '定容理想气体，使用绝压与开尔文。仪表误差带 ±5 kPa，温度未稳定不能验收。')}</p>
          {s.leak && <button type="button" className="btn" onClick={()=>change({leak:false,stage:2})}>{pick('Depressurize, re-leak-test & repair', '卸压、重新检漏并修复')}</button>}
        </>}
        {s.stage===4 && <>
          <Adjust name={pick('Evacuation runtime', '抽空时间')} unit="min" min={0} max={60} value={s.minutes} set={minutes=>change({minutes})}/>
          {check('remote', pick('Micron gauge fitted on remote system port (away from pump)', '微米计移至远离泵的系统端'))}
          {check('wet', pick('Residual moisture present (uncheck once dry)', '含湿状态（取消表示已完成干燥处理）'))}
          <p>{pick('Target: remote system ≤500 μmHg, 10-min isolation hold ≤650 μmHg. Low pump-port reading never proves system dryness.', '本题目标：系统端 ≤500 μmHg，隔离 10 分钟后 ≤650 μmHg。曲线为拟合演示，泵端低读数不能替代系统验证。')}</p>
        </>}
        {s.stage===5 && <>
          {check('purged', pick('Hoses purged cleanly without venting refrigerant to air', '胶管已按规程抽空，不向空气排放冷媒'))}
          {check('liquid', pick('Blended gas drawn in liquid phase per liquid-slugging precautions', '混合冷媒从瓶内液相取出，按设备要求防液击'))}
          <Adjust name={pick('Nameplate 2.4 kg · Target weigh-in', '铭牌 2.4 kg · 拟充注质量')} unit="kg" min={1} max={3} step={.1} value={s.charge} set={charge=>change({charge})}/>
        </>}
        {s.stage<6 && <button className="btn btn-primary" type="button" onClick={next}>{pick('Verify & advance', '校验并进入下一步')}</button>}
        <output className="fp-stop">{zh ? notice : SERVICE_EN.refusal(notice)}</output>
      </div>
      <div className="fp-lcd">
        <span>{pick(`Cylinder · ${s.stage>=2?'Post-recovery':'To recover 2.10 kg · Projected'} / Max gross`, `回收瓶 · ${s.stage>=2?'回收后':'待回收 2.10 kg · 预计'} / 毛重上限`)}</span>
        <output className="num">{(s.gross+2.1).toFixed(2)} / {m.limit.toFixed(2)} kg</output>
        {s.stage>=3 && <><span>{pick('OFN · Expected / Actual', 'OFN · 末压预期 / 实测')}</span><output className="num">{m.predicted.toFixed(1)} / {m.actual.toFixed(1)} kPa(g)</output></>}
        {s.stage>=4 && <><span>{s.remote?pick('System port · Live / Hold', '系统端 · 当前 / 隔离后'):pick('Pump port · Live', '泵端 · 当前')}</span>
          <output className="num">{s.remote?`${m.vac.system.toFixed()} / ${m.vac.hold.toFixed()}`:m.vac.pump.toFixed()} μmHg</output></>}
        {s.stage===6 && <><span>{pick('Weighed in · Virgin cylinder', '称重完成 · 独立新冷媒瓶')}</span><output className="num">−{s.charge.toFixed(2)} kg</output></>}
      </div>
    </div>
  </>;
}

function FluidCheck() {
  const { pick } = useLanguage();
  const [flow,setFlow]=useState(8);
  const [bias,setBias]=useState(1.5);
  const [offset,setOffset]=useState(8);
  const [seen,keep]=useState<string[]>([]);
  const [index,setIndex]=useState(3);
  const [minimum,setMinimum]=useState(-10);
  const [sample,setSample]=useState('');
  const [oil,setOil]=useState('');
  const [percent,freeze,density,cp]=glycol[index];
  const values=waterRound(flow,offset,bias);
  const channels = [
    [pick('Inlet', '入口'),'inlet','kPa'],
    [pick('Outlet', '出口'),'outlet','kPa'],
    [pick('Ret − Sup', '回减供'),'direct','K'],
    [pick('Swapped Ret − Sup', '探头互换后回减供'),'swapped','K'],
  ] as const;
  const pair=seen.length===4?pairedReadings(values):null;
  function reset(key:'flow'|'bias'|'offset',v:number) {
    keep([]);
    ({flow:setFlow,bias:setBias,offset:setOffset})[key](v);
  }
  return <>
    <WaterDuty/>
    <h2>{pick('Single-gauge ΔP & swapped ΔT probes', '同表轮测与配对温差')}</h2>
    <p>{pick('Independent water loop: orifice calibrated at 40 kPa for 10 kg/s. Subtracting a single gauge cancels zero offset; swapping probes cancels fixed ΔT bias (requires steady flow and bleed-free lines).', '水侧独立训练回路。固定孔板标定为 10 kg/s 对应 40 kPa。同表稳定零偏可相减，互换探头可抵消固定差偏；不适用于工况变化、取压管有气或安装接触不一致。调整工况即清空记录。')}</p>
    <div className="fp-layout">
      <div>
        <Adjust name={pick('Simulated flow', '模拟水量')} value={flow} set={v=>reset('flow',v)} unit="kg/s" min={5} max={12}/>
        <Adjust name={pick('Gauge zero offset', '压力表零偏')} value={offset} set={v=>reset('offset',v)} unit="kPa" min={-12} max={12}/>
        <Adjust name={pick('Probe pair bias', '探头差偏')} value={bias} set={v=>reset('bias',v)} unit="K" step={.5} min={-3} max={3}/>
        <div className="fp-line">{channels.map(([label,k])=><button key={k} type="button" className="btn"
          disabled={seen.includes(k)} onClick={()=>keep([...seen,k])}>{label}</button>)}</div>
      </div>
      <div className="fp-lcd">
        {channels.map(([label,k,unit])=><div key={k} className="fp-history">{label}<span className="num">{seen.includes(k)?values[k].toFixed(1):'—'} {unit}</span></div>)}
        {pair?<div className="water-pair" aria-live="polite">
          <span>{pick('Mass flow from orifice ΔP','孔板压差反算质量流量')}</span>
          <b>10 × √({pair.dp.toFixed(1)} / 40) = {pair.massFlow.toFixed(1)} kg/s</b>
          <span>{pick('Mean ΔT / pair bias','平均温差 / 探头差偏')}</span>
          <b>{pair.delta.toFixed(1)} K / {pair.bias.toFixed(1)} K</b>
          <span>{pick('Uncorrected → corrected duty','直接测算 → 校正后换热量')}</span>
          <output>{(pair.massFlow*values.direct*4.18).toFixed(1)} → {pair.duty.toFixed(1)} kW</output>
        </div>:<span>{seen.length} / 4 · {pick('Log all four readings above to remove fixed bias.','采齐四组读数，查看消除固定偏差前后的差异。')}</span>}
      </div>
    </div>
    <h2>{pick('Propylene glycol freeze check & oil acid test', '丙二醇载冷剂与油样快检')}</h2>
    <div className="fp-layout">
      <div>
        <Adjust name={pick('Calibrated MPG mass %', '已校准 MPG 质量分数读数')} value={percent} set={v=>setIndex((v-15)/5)} min={15} max={45} step={5} unit="%"/>
        <Adjust name={pick('Lowest design liquid temp', '预计最低液温')} value={minimum} set={setMinimum} min={-25} max={0} unit="°C"/>
        <p>{pick('Propylene glycol water mix only (CoolProp INCOMP::MPG at 20 °C, 1 atm). Positive margin alone never waives project freeze safety margins.', '仅适用丙二醇水溶液。CoolProp 8.1.0 · INCOMP::MPG，密度与比热取 20 °C、标准大气压。正温差不等于满足项目防冻余量。')}</p>
      </div>
      <div className="fp-lcd">
        <span>{pick('Freeze point / Margin above freeze', '冰点 / 最低液温减冰点')}</span><output className="num">{freeze.toFixed(2)} °C / {(minimum-freeze).toFixed(2)} K</output>
        <span>{minimum<=freeze?pick('Freeze risk · HOLD restart', '有冻结风险 · 暂停放行'):pick('Above model freeze point · check safety margin', '高于模型冰点 · 仍需查设计余量')}</span>
        <output className="num">{density} kg/m³ · {(cp/1000).toFixed(3)} kJ/(kg·K)</output>
      </div>
    </div>
    <div className="fp-line">
      <fieldset className="keys"><legend>{pick('Sample condition', '取样条件')}</legend>
        {[['',pick('Unverified', '未确认')],['open',pick('Exposed / moisture-contaminated', '开口久置或受潮')],['valid',pick('Sealed fresh sample, blank control OK', '密闭新样，试剂适配，空白对照通过')]].map(([key,label])=>
          <button type="button" key={key} aria-pressed={sample===key} onClick={()=>{setSample(key);setOil('');}}>{label}</button>)}
      </fieldset>
      <fieldset className="keys" disabled={sample!=='valid'}><legend>{pick('Acid test result', '试剂判读')}</legend>
        {[['',pick('Unread', '未读取')],['yes',pick('Positive', '阳性')],['no',pick('Negative', '阴性')]].map(([key,label])=><button type="button" key={key} aria-pressed={oil===key} onClick={()=>setOil(key)}>{label}</button>)}
      </fieldset>
    </div>
    <output>{sample!=='valid'?pick('Sample or reagent check incomplete — test invalid.', '样品或试剂未通过核查，结果无效。'):!oil?pick('Waiting for acid test result.', '等待试剂判读。'):oil==='yes'?pick('Hold restart. Trace burnout/acid source and send sample for TAN & moisture lab test.', '暂缓复机。核对污染源与烧损史，送检总酸值和水分。'):pick('No acidity above kit threshold — does not clear moisture, wear metals, or wrong oil.', '未检出该试剂阈值以上的酸度。不能排除含水、磨损或错油。')}</output>
  </>;
}

export function ServiceBench({mode}:{mode:string}) {
  return <section className="fp-service field-work">{mode==='signal'?<Scope/>:mode==='fluid'?<FluidCheck/>:<Process/>}</section>;
}
