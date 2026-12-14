import { lazy, Suspense, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { design, pumpHistory, solvePole, solveValve, solveWater, type WaterInputs } from '../engines/plant';
import { PLANT_EN } from '../data/enUiPacks';
import { useLanguage } from '../language';
import { BenchLesson } from './BenchLesson';
import { BenchTransfer } from './ExamFigures';
import { Adjust, Drawing, Inspection, Readouts, Timeline } from './LabInstruments';
import { PlantDrawing, ValveDrawing, type Site } from './PlantDrawing';

const Assembly=lazy(()=>import('./ContactorAssembly'));
type Props={open?:(id:string)=>void};
const fmt=(n:number|null)=>n===null?'—':n.toFixed(1);
const waterControls:[keyof WaterInputs,string,string,string,number,number][]=[
  ['load','制冷负荷','Cooling load','%',25,110],
  ['tower','冷却水入口','CW entering','°C',22,38],
  ['condenser','冷却水流量','CW flow','%',0,125],
  ['chilled','冷冻水流量','CHW flow','%',0,125],
  ['scale','冷凝器 UA 衰减','Condenser UA loss','%',0,75],
];
const presets:[string,string,WaterInputs][]=[
  ['设计点','Design point',design],
  ['冷凝结垢','Scaled condenser',{...design,scale:60}],
  ['冷却水偏热','Warm CW tower',{...design,tower:38}],
  ['冷冻水失流','Low CHW flow',{...design,chilled:25}],
];

export function WaterBench({open}:Props) {
  const { zh, pick } = useLanguage();
  const [input,change]=useState(design);
  const [focus,inspect]=useState<Site>('cond');
  const s=solveWater(input);
  const preset=presets.findIndex(([,,data])=>waterControls.every(([key])=>data[key]===input[key]));
  const name=(zh ? presets[preset]?.[0] : presets[preset]?.[1]) ?? pick('Custom inputs', '自定义工况');
  const part={
    cond:[pick('Condenser', '冷凝器'),'chiller.approach-temp',pick('Compare "Scaled condenser" vs "Warm CW tower": both carry similar head pressure, yet only scaling widens approach at matching flow. Still check probe bias and air.', '比较「结垢」和「水偏热」：两者高压相近，只有前者在同流量下明显拉大趋近温差。还需排除测温偏差与不凝气。')],
    evap:[pick('Evaporator', '蒸发器'),'chiller.hydronics-flow',pick('At the same kW load, lower flow widens water ΔT. CHW and CW are separate water loops—one cools the building, the other rejects heat to the tower.', '相同冷量下，水量越小，温降越大。冷冻水和冷却水是独立回路，前者给建筑供冷，后者把热排到塔侧。')],
    comp:[pick('Screw compressor', '螺杆压缩机'),'chiller.screw-capacity-oil',pick('Compressor lifts low-pressure vapour to high pressure. Hold cooling load steady and raise CW entering temp to watch input kW and COP shift.', '压缩机把低压蒸气送往高压侧。保持冷量不变，升高冷却进水温度，观察压缩功和 COP 怎么变。')],
    eev:[pick('EEV metering', '电子膨胀阀'),'inv.eev',pick('High-pressure liquid expands isenthalpically into the evaporator, flashing part of the liquid. Shows flow path only, not valve steps.', '高压液体经节流进入蒸发器，近似等焓，部分液体闪发。本图只显示流路，不推断实际阀步数。')],
  }[focus];
  const equation={
    cond:`${pick('Approach', '趋近')} = ${fmt(s.cond)} − ${fmt(s.hotOut)} = ${fmt(s.approach)} K`,
    evap:`${pick('Duty', '冷量')} = ${s.coldFlow.toFixed(1)} × 4.18 × ${fmt(12-s.coldOut)} ≈ ${fmt(s.cooling)} kW`,
    comp:`${pick('Comp', '压缩功')} ${fmt(s.power)} kW · COP ${s.cop?.toFixed(2)}`,
    eev:`${s.high?.toFixed(2)} → ${s.low?.toFixed(2)} barG`,
  }[focus];
  function apply(i:number) {change(presets[i][2]);inspect(i===3?'evap':'cond');}
  return <>
    <BenchLesson steps={[
      {goal:pick('Select design point and inspect the condenser.', '选择设计点，检查冷凝器。'),hint:pick('39.1 − 37.0 = 2.1 K. Freeze baseline first so deltas compute automatically.', '39.1 − 37.0 = 2.1 K。先冻结本次读数，便于比较。'),ready:preset===0&&focus==='cond',show:()=>apply(0)},
      {goal:pick('Inject condenser scaling and compare approach vs power.', '注入冷凝结垢，对比趋近与压缩功。'),hint:pick('Rejecting the same heat forces higher condensing temp. Swap to Warm CW tower to compare.', '同样排热任务需要更高的冷凝温度。换成冷却水偏热，对比差异。'),ready:preset===1,show:()=>apply(1)},
      {goal:pick('Simulate CHW flow loss and inspect what drops out on trip.', '模拟冷冻水失流，核对停机后哪些量不再适用。'),hint:pick('Safety drops the compressor out. Stopped chillers have no steady-state approach—not zero ΔT.', '保护切断压缩机。停机没有稳态趋近值，不是温差为零。'),ready:!!s.trip&&input.chilled<55,show:()=>apply(3)},
    ]}/>
    <div className="phy-stage lab-grid">
      <div>
        <Drawing title={pick('Dual-water chiller loop', '双水路剖面')} status={s.trip?pick('Safety trip', '保护停机'):pick('R134a · Running', 'R134a · 运行')}>
          <PlantDrawing state={s} focus={focus} select={inspect} scale={input.scale} tower={input.tower} load={input.load}/>
        </Drawing>
        <Readouts caption={name} rows={[[pick('Cond approach', '冷凝趋近'),s.approach,'K'],[pick('Leaving CHW', '冷冻出水'),s.coldOut,'°C'],[pick('Comp power', '压缩功'),s.power,'kW'],[pick('Cycle COP', '循环效率'),s.cop,'COP',2]]}/>
      </div>
      <aside className="lab-controls">
        <output className="lab-follow">{(zh ? s.trip : PLANT_EN.tripLabel(s.trip))??`${pick('Approach', '趋近')} ${fmt(s.approach)} K　${pick('LWT', '出水')} ${fmt(s.coldOut)} °C　COP ${s.cop?.toFixed(2)}`}</output>
        <h3>{pick('Operating presets', '工况设定')} <button type="button" onClick={()=>apply(0)}><RotateCcw size={14}/>{pick('Reset', '复位')}</button></h3>
        <div className="pill-row lab-presets">{presets.map(([labelZh, labelEn],i)=><button type="button" key={labelZh} aria-pressed={preset===i} onClick={()=>apply(i)}>{zh ? labelZh : labelEn}</button>)}</div>
        {waterControls.map(([key,labelZh,labelEn,unit,min,max])=><Adjust key={key} name={zh ? labelZh : labelEn} value={input[key]} min={min} max={max} unit={unit}
          set={value=>change({...input,[key]:value})}/>)}
        <output className={`lab-state ${s.trip?'lab-trip':''}`}>
          {s.trip?`${zh ? s.trip : PLANT_EN.tripLabel(s.trip)} · ${pick('Compressor tripped. Hold protections, prove cause, and re-verify before restart.', '压缩机停机。保持保护，查明原因后按程序复验。')}`:
            `${pick('Rejection', '排热')} ${fmt(s.rejected)} kW = ${pick('Cooling', '冷量')} ${fmt(s.cooling)} + ${pick('Power', '压缩功')} ${fmt(s.power)}`}
        </output>
      </aside>
    </div>
    <Inspection title={s.trip?pick('Tripped log · Refrigeration cycle no longer running', '停机记录 · 两侧不再按制冷循环求解'):`${part[0]}　${equation}`} open={open} link={part[1]}
      body={s.trip?pick('Shown water temps reflect zero exchange—not live transient water temperature or safe isolation. Switching presets starts a new snapshot.', '图上水温为无换热参考，不代表停机瞬间的温度或已安全隔离。切换工况是独立仿真，不是现场复机。'):`${part[2]} ${pick('Click components on the schematic to move inspection focus.', '点击图中部件切换观察位置。')}`}/>
    <details className="lab-method"><summary>{pick('Model bounds · Steady thermal balance', '计算边界 · 稳态热平衡')}</summary>
      <p>{pick(`CHW / CW flow = ${s.coldFlow.toFixed(2)} / ${s.hotFlow.toFixed(2)} kg/s. Condenser UA = ${fmt(s.ua)} kW/K. Isothermal phase change, water cp = 4.18 kJ/(kg·K), effectiveness = 1 − exp(−UA/ṁcₚ). Design Carnot fraction scaled to COP 5 (excludes pump power; not OEM ratings).`, `冷冻 / 冷却水分别为 ${s.coldFlow.toFixed(2)} / ${s.hotFlow.toFixed(2)} kg/s。冷凝器 UA 为 ${fmt(s.ua)} kW/K。以相变侧等温、清水比热 4.18 kJ/(kg·K) 计算换热有效度 1 − exp(−UA/ṁcₚ)。按设计点 COP 5 标定卡诺效率比例，不含泵耗，不是厂机曲线。`)}</p>
      <p>{pick('Cutouts trip below 55% water flow, below 3.5 °C LWT, or above 55 °C condensing temp. Training logic only; flow arrows show direction and relative rate.', '本题假设任一水流低于设计 55%、冷冻出水低于 3.5 °C 或计算冷凝温度超过 55 °C 时禁止运行。仅作保护场景演练，不用于整定。流线表示方向与相对变化，不是实际流速。')}</p>
    </details>
    <BenchTransfer rig="water" refs={['RT','PUMP','MIT','PT']}/>
  </>;
}

export function ValveBench({open}:Props) {
  const { pick } = useLanguage();
  const [bulb,temp]=useState(12);
  const [evap,sat]=useState(4);
  const [setting,adjust]=useState(5);
  const [lost,lose]=useState(false);
  const s=solveValve(bulb,evap,setting,lost);
  function reset(t=12,f=false) {temp(t);sat(4);adjust(5);lose(f);}
  return <>
    <BenchLesson steps={[
      {goal:pick('Set static superheat equilibrium and check the needle.', '调到静态平衡点，观察阀针。'),hint:pick('4 °C evap + 5 K static SH = 9 °C bulb.', '蒸发 4 °C、静态过热度 5 K，感温包为 9 °C。'),ready:!lost&&Math.abs(s.differential)<.001,show:()=>reset(9)},
      {goal:pick('Hold 4 °C evap and raise bulb temp to 12 °C.', '蒸发 4 °C，感温包升到 12 °C。'),hint:pick('Warming bulb drives diaphragm opening force higher.', '感温包升温，膜片开启侧压力增加。'),ready:!lost&&evap===4&&bulb===12,show:()=>reset()},
      {goal:pick('Hold 12 °C and simulate bulb charge loss.', '保持 12 °C，模拟感温包失充。'),hint:pick('Opening force collapses to zero; spring slams needle shut.', '开启力消失，阀针回座。'),ready:lost&&bulb===12,show:()=>reset(12,true)},
    ]}/>
    <div className="phy-stage lab-grid">
      <div>
        <Drawing title={pick('Externally equalized TXV', '外平衡热力膨胀阀')} status={pick('R22 · Force balance', 'R22 · 等效受力')}><ValveDrawing {...s} lost={lost}/></Drawing>
        <Readouts caption={`${bulb} °C / ${evap} °C`} rows={[[pick('Superheat', '过热度'),s.sh,'K'],[pick('Opening margin', '开启余量'),s.differential,'bar',2],[pick('Relative lift', '相对阀程'),s.travel,'%',0]]}/>
      </div>
      <aside className="lab-controls">
        <h3>{pick('Diaphragm forces', '膜片受力')} <button type="button" onClick={()=>reset()}><RotateCcw size={14}/>{pick('Reset', '复位')}</button></h3>
        <Adjust name={pick('Bulb temp', '感温包温度')} min={evap} max={28} value={bulb} set={temp} unit="°C"/>
        <Adjust name={pick('Evaporator SST', '蒸发饱和温度')} min={-10} max={10} value={evap} set={v=>{sat(v);temp(Math.max(bulb,v));}} unit="°C"/>
        <Adjust name={pick('Static superheat', '静态过热度')} min={2} max={10} value={setting} set={adjust} unit="K"/>
        <button type="button" className="btn" onClick={()=>lose(!lost)}>{lost?pick('Restore bulb charge', '恢复感温包压力'):pick('Simulate lost bulb charge', '模拟感温包失充')}</button>
        <p className={`lab-state ${lost?'lab-trip':''}`}>{lost?pick('Charge lost · Opening force zero', '失充 · 开启力丢失'):s.travel>0?pick('Pin off seat · Open', '阀针离座 · 开启'):pick('Pin seated · Closed', '阀针回座')}<br/>
          {s.drive.toFixed(2)} − {s.outlet.toFixed(2)} − {s.spring.toFixed(2)} ≈ {s.differential.toFixed(2)} bar</p>
      </aside>
    </div>
    <Inspection title={pick('Bulb opens; evaporator pressure & spring push shut', '感温包推开，蒸发压力与弹簧压回')} link="ref.txv-eev" open={open}
      body={pick('Uses single-fluid pressure balance to illustrate spring preload and 80%/bar stroke—shows force trends only, not orifice tonnage or hunting dynamics.', '用同种工质的压力差等效弹簧预紧，按正余量每 bar 映射 80% 阀程。指示受力趋势，不代表真实流量、阀的额定能力或动态过热度控制。')}/>
    <BenchTransfer rig="refrigerant" refs={['TXV','REF']}/>
  </>;
}

export function PoleBench({open}:Props) {
  const { pick } = useLanguage();
  const [request,command]=useState(true);
  const [tripped,trip]=useState(false);
  const [pitted,burn]=useState(false);
  const [load,setLoad]=useState(20);
  const [point,probe]=useState(0);
  const s=solvePole(request,tripped,pitted,load);
  const readings:[string,number|null,string][]=[
    ['L1–T1',s.pulled?s.drop:null,pick('Read contact drop only with load current flowing. Open contacts leave the load end floating—never assume 0 V.', '主触点跨压需结合实际电流。开路时下端参考未定义，不填零。')],
    ['A1–A2',s.coil,pick('Verify whether the control chain feeds the coil. Zero volts across A1–A2 does not mean an open coil.', '先看控制链是否允许线圈得电。线圈端无压不等于线圈损坏。')],
    ['95–96',s.fr,pick('In this single-break loop, an open overload contact holds full control voltage while the run command is on.', '本例只有一个断点且参考端有效。有请求而热继断开时，断口承担控制电压。')],
    ['13–14',0,pick('Aux latch shares the upstream command here, so when dropped both sides go dead—zero drop never proves closed contacts.', '本例辅助支路与请求同源，释放时上游也失电。零压差不能证明接点闭合。')],
  ];
  function show(fault:number) {command(true);trip(fault===2);burn(fault===1);probe(fault===2?1:0);setLoad(20);}
  return <>
    <BenchLesson steps={[
      {goal:pick('Pull in cleanly and measure main contact drop.', '正常吸合，测主触点压降。'),hint:pick('Select L1–T1 and confirm load amps flow.', '选择 L1–T1，确认回路有电流。'),ready:s.pulled&&!pitted&&point===0,show:()=>show(0)},
      {goal:pick('Keep pulled in and inject burnt contacts.', '保持吸合，注入触点烧蚀。'),hint:pick('Compare I²R heat and circuit amps at the same load.', '同一负载下比较触点发热与回路电流。'),ready:s.pulled&&pitted&&point===0,show:()=>show(1)},
      {goal:pick('Inject overload trip and check coil volts.', '注入热继动作，测线圈电压。'),hint:pick('95–96 opens, dropping A1–A2 to 0 V.', '95–96 断开，A1–A2 失压。'),ready:request&&tripped&&point===1,show:()=>show(2)},
    ]}/>
    <div className="phy-stage lab-grid">
      <div className="lab-mechanism">
        <Suspense fallback={<p>{pick('Loading 3D cutaway...', '加载装配体…')}</p>}><Assembly energized={s.pulled} closed={s.pulled} watts={s.watts}/></Suspense>
      </div>
      <aside className="lab-controls">
        <h3>{pick('Power pole & control chain', '主回路与控制链')} <button type="button" onClick={()=>show(0)}><RotateCcw size={14}/>{pick('Reset', '复位')}</button></h3>
        <div className="pill-row lab-presets">
          <button type="button" aria-pressed={request} onClick={()=>command(!request)}>{pick(`Run cmd ${request?'ON':'OFF'}`, `运行请求 ${request?'有':'无'}`)}</button>
          <button type="button" aria-pressed={pitted} onClick={()=>burn(!pitted)}>{pick('Pitted contact', '触点烧蚀')}</button>
          <button type="button" aria-pressed={tripped} onClick={()=>trip(!tripped)}>{tripped?pick('Clear trip', '撤销跳脱情景'):pick('Overload trip', '热继跳脱')}</button>
        </div>
        <Adjust name={pick('Ideal load current', '理想负载电流')} value={load} min={5} max={40} unit="A" set={setLoad}/>
        <div className="lab-meter"><span>{readings[point][0]} · {s.pulled?pick('Pulled in', '吸合'):pick('Dropped', '释放')}</span>
          <output>{readings[point][1]?.toFixed(2)??pick('Float', '未定')} <small>V AC</small></output>
        </div>
        <div className="pill-row lab-presets">{readings.map(([label],i)=><button type="button" key={label} aria-pressed={i===point} onClick={()=>probe(i)}>{label}</button>)}</div>
        <p>{readings[point][2]}</p>
      </aside>
    </div>
    <Readouts caption={`${load} A · ${pitted?pick('Pitted', '烧蚀'):pick('Clean', '清洁')}`} rows={[[pick('Coil', '线圈'),s.coil,'V'],[pick('Load amps', '回路电流'),s.amps,'A',2],[pick('Contact drop', '触点压降'),s.pulled?s.drop:null,'V',2],[pick('Contact loss', '触点损耗'),s.watts,'W',2]]}/>
    <Inspection title={pick('Local heat = I²R', '局部损耗 = I²R')} link="ctrl.contactor" open={open}
      body={pick('230 V single-pole resistive model (2 mΩ clean / 1 Ω pitted). 3D cut highlights motion and dissipation, not real surface temp. Always trace overload cause before resetting.', '本例为 230 V 单极纯阻等效，接触电阻取 2 mΩ 或 1 Ω，非通用限值。三维剖面表示动作和损耗，不代表实际温升。热继动作须查明原因，不得强行复位。')}/>
    <BenchTransfer rig="contact" refs={['DC','NZ']}/>
  </>;
}

export function PumpBench({open}:Props) {
  const { zh, pick } = useLanguage();
  const [time,seek]=useState(0);
  const [leak,setLeak]=useState(0);
  const [defrost,heat]=useState(false);
  const [run,play]=useState(false);
  const history=useMemo(()=>pumpHistory(leak,defrost),[leak,defrost]);
  const s=history[time];
  function go(t:number,l=0,h=false) {seek(t);setLeak(l);heat(h);play(false);}
  return <>
    <BenchLesson steps={[
      {goal:pick('Find the zone where LLSV closes yet compressor stays on.', '找供液切断、压机仍运行的区间。'),hint:pick('Liquid closes first; suction pressure pulls down.', '先关供液，低压随后下降。'),ready:!s.feed&&s.running,show:()=>go(18)},
      {goal:pick('Locate the first LP cut-out.', '找到第一次低压停机。'),hint:pick('Example cuts out at 0.4 barG—pump-down is not evacuation.', '示例切出 0.4 barG，不是抽真空。'),ready:!s.running&&!defrost&&!leak,show:()=>go(28)},
      {goal:pick('Inject internal leak and find the first short-cycle restart.', '模拟内漏并找到第一次回启。'),hint:pick('Passing valve pushes suction back up; still check heat load and differential.', '内漏使压力重新爬升，还要排查热负荷与控制回差。'),ready:s.starts>0,show:()=>go(49,80)},
    ]}/>
    <div className="phy-stage lab-grid">
      <div>
        <Timeline title={pick('Suction pressure', '吸气压力')} unit="barG" values={history.map(v=>v.pressure)} ceiling={3} marks={[0.4,1.8]}
          cursor={time} seek={seek} period={100} playing={run} play={play} timeUnit="s" label={pick('Pump-down replay time', '抽空回放时间')}/>
        <div className="lab-relays">
          {([[pick('LLSV cmd', '供液命令'),s.feed],[pick('Compressor', '压缩机'),s.running],[pick('Evap fan', '风机'),s.fan],[pick('Heater', '加热器'),s.heater]] as const).map(([k,on])=>
            <div key={k} data-on={on}>{k}<strong>{on?'ON':'OFF'}</strong></div>)}
        </div>
      </div>
      <aside className="lab-controls">
        <h3>{pick('Low-pressure control sequence', '低压控制时序')}</h3>
        <div className="pill-row lab-presets">{([['制冷','Cooling'],['抽空','Pump-down'],['低压停机','LP cut-out'],['内漏循环','Passing valve'],['化霜','Defrost']] as const).map(([labelZh, labelEn],i)=>
          <button type="button" key={labelZh} onClick={()=>go([0,18,28,60,46][i],i===3?80:0,i===4)}>{zh ? labelZh : labelEn}</button>)}</div>
        <Adjust name={pick('Liquid valve leak rate', '供液阀内漏强度')} value={leak} min={0} max={100} unit="%" set={v=>{setLeak(v);heat(false);}}/>
        <p className="lab-state">{zh ? s.stage : PLANT_EN.pumpStage(s.stage)} · {pick(`Restarts ${s.starts}`, `回启 ${s.starts} 次`)}<br/>{pick('Cut-out 0.4 / Cut-in 1.8 barG', '切出 0.4 / 回启 1.8 barG')}</p>
        <p>{defrost?pick('Defrost inhibits compressor and evaporator fans, followed by drip drain.', '本例化霜时禁止压机与风机启动，化霜后进入滴水等待。'):pick('Once liquid feed drops, trace whether suction climbs back to cut-in—bigger leaks short-cycle faster.', '供液指令撤销后，沿曲线检查压力是否再次越过回启线。内漏越大，回升时间越短。')}</p>
      </aside>
    </div>
    <Inspection title={pick('Closing the valve is not stopping the plant', '关阀不等于已经停机')} open={open} link="coldchain.pumpdown-cycle"
      body={pick('10× speed simplified hysteresis model (anti-short-cycle timers omitted). Pump-down is NOT deep vacuum and never proves zero pressure or isolation.', '简化回差状态机，10 倍速回放。斜率、时间、回差是教学参数，未模拟防频繁启动延时。抽空停机不等于抽真空，也不证明已无压力或已隔离。')}/>
    {open && <button type="button" className="inline-ref" onClick={()=>open('coldchain.defrost-sequence')}>{pick('Read defrost sequence ↗', '化霜时序精读 ↗')}</button>}
    <BenchTransfer rig="switch" refs={['KP','WALK']}/>
  </>;
}
