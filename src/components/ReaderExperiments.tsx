import { useState, type ReactNode } from 'react';
import { solveThermoCycle } from '../engines/thermoEngine';
import { design, solveWater } from '../engines/plant';
import { defrost } from '../engines/service';
import { PLANT_EN, SERVICE_EN } from '../data/enUiPacks';
import { lowContact } from '../labs/switch.lab';
import { useLanguage } from '../language';
import { Adjust } from './LabInstruments';
import { PHGraph } from './CycleDisplay';

const blue = 'var(--cobalt)';
const red = 'var(--vermilion)';
const ink = 'var(--ink)';
const radians = (x:number) => x * Math.PI / 180;
function curve(x:number,y:number,w:number,fn:(t:number)=>number) {
  return Array.from({length:181},(_,i)=>`${x+w*i/180},${y-fn(i/180)}`).join(' ');
}
function Lesson({title,figure,children,result,href}:{
  title:string; figure:ReactNode; children:ReactNode; result:string; href:string;
}) {
  const { pick } = useLanguage();
  return <figure className="reader-lab">
    <figcaption><strong>{title}</strong><a href={href}>{href.startsWith('#/studio/')?pick('Related topic', '关联精读'):href.startsWith('#/real-plant/')?pick('Real plant view', '看实景'):pick('Open lab station', '到实训台')}</a></figcaption>
    <svg viewBox="0 0 600 222" className="reader-plot" role="img" aria-label={title}>
      <title>{result}</title>{figure}
    </svg>
    <div className="reader-adjust">{children}</div>
    <output>{result}</output>
  </figure>;
}

function Phase() {
  const { pick } = useLanguage();
  const [a,set] = useState(30);
  const [u,setU] = useState(230);
  const vec = (angle:number,r:number) => [108+r*Math.cos(radians(angle)),109-r*Math.sin(radians(angle))];
  const [ax,ay]=vec(a,48), [bx,by]=vec(a-120,48), [x,y]=vec(a+30,48*Math.sqrt(3));
  const rms=u*Math.sqrt(3), v=rms*Math.SQRT2*Math.sin(radians(a+30));
  const t=248+322*a/360;
  return <Lesson title={pick('Phasor subtraction: why line voltage leads by 30°', '相量相减，线电压为什么超前 30°？')} href="#/instruments/phase"
    result={pick(`ABC sequence: UAB = UA − UB. Line RMS ${rms.toFixed(1)} V, instant ${v.toFixed(1)} V. Phasors normalized to RMS; waveforms normalized to peak.`, `ABC 正序，UAB = UA − UB。线电压有效值 ${rms.toFixed(1)} V，瞬时值 ${v.toFixed(1)} V。相量按有效值、波形按峰值分别归一化。`)}
    figure={<>
      <g stroke="var(--rule-strong)" fill="none"><circle cx="108" cy="109" r="83.14"/><circle cx="108" cy="109" r="48"/>
        <path d="M12 109H203M108 15V204M248 109H570M248 22V195"/>
      </g>
      <g fill="none" strokeWidth="2.6">
        <path d={`M108 109L${bx} ${by}`} stroke={ink}/>
        <path d={`M108 109L${ax} ${ay}`} stroke={blue}/>
        <path d={`M${ax} ${ay}L${x} ${y}`} stroke={ink} strokeDasharray="4 4"/>
        <path d={`M108 109L${x} ${y}`} stroke={red}/>
        <polyline points={curve(248,109,322,f=>48*Math.sin(f*Math.PI*2))} stroke={blue}/>
        <polyline points={curve(248,109,322,f=>83.14*Math.sin(f*Math.PI*2+radians(30)))} stroke={red}/>
        <path d={`M${t} 22V195`} stroke={ink} strokeWidth="1.3"/>
      </g>
      <circle cx={x} cy={y} r="4" fill={red}/><circle cx={ax} cy={ay} r="4" fill={blue}/>
      <circle cx={bx} cy={by} r="4"/><circle cx={t} cy={y} r="4" fill={red}/>
      <text x="210" y="212" fill={blue}>A</text><text x="251" y="212">B</text><text x="296" y="212" fill={red}>AB</text><text x="528" y="212">360°</text>
    </>}>
    <Adjust name={pick('Phase angle', '电角度')} value={a} set={set} unit="°" min={0} max={360}/>
    <Adjust name={pick('Phase RMS volts', '相电压有效值')} value={u} set={setU} unit="V" min={200} max={250}/>
  </Lesson>;
}

function ContactHeat() {
  const { pick } = useLanguage();
  const [current,setCurrent]=useState(32);
  const [r,setR]=useState(30);
  const watts=current*current*r/1000;
  return <Lesson title={pick('How milliohm contact pitting multiplies I²R heat', '触点毫欧级变化，热损耗怎样放大？')} href="#/instruments/contact"
    result={pick(`Loaded drop ${(current*r/1000).toFixed(3)} V. I²R = ${watts.toFixed(2)} W Joule heat only—surface temp depends on thermal mass and airflow.`, `带载压降 ${(current*r/1000).toFixed(3)} V。I²R = ${watts.toFixed(2)} W，只表示焦耳热功率；没有热阻与时间常数，不能推断表面温度。`)}
    figure={<>
      <g stroke={ink} strokeWidth="2" fill="var(--sheet)">
        <path d="M38 43H92V97H111V43H165V29H38Z M38 176H92V122H111V176H165V190H38Z"/>
        <path d="M85 97H118V109H85ZM85 110H118V122H85Z" fill={red}/>
        <path d="M175 36H239V185H175" fill="none" stroke={blue}/>
        <circle cx="239" cy="110" r="22"/>
      </g>
      <text x="239" y="116" textAnchor="middle">V</text><text x="132" y="115">KM1</text>
      <path d="M316 22V186H570" stroke={ink} fill="none"/>
      <polyline points={curve(316,186,250,f=>160*f*f*r/60)} stroke={red} strokeWidth="3" fill="none"/>
      <circle cx={316+250*current/60} cy={186-160*watts/216} r="6" fill={red}/>
      <text x="326" y="32">216 W</text><text x="520" y="210">60 A</text>
    </>}>
    <Adjust name={pick('Load amps', '负载电流')} value={current} set={setCurrent} min={0} max={60} unit="A"/>
    <Adjust name={pick('Contact resistance', '接触电阻')} value={r} set={setR} min={1} max={60} unit="mΩ"/>
  </Lesson>;
}

function Approach() {
  const { zh, pick } = useLanguage();
  const [scale,setScale]=useState(35);
  const [tower,setTower]=useState(32);
  const w=solveWater({...design,scale,tower});
  if (w.trip !== null) return <button type="button" className="btn" onClick={()=>{setScale(0);setTower(32);}}>{zh ? w.trip : PLANT_EN.tripLabel(w.trip)} · {pick('Reset design point', '恢复设计点')}</button>;
  const y=(c:number)=>190-(c-26)*5.9;
  return <Lesson title={pick('Warm cooling water vs high thermal resistance (scaling)', '水温高，还是传热热阻大？')} href="#/hardware-lab"
    result={pick(`Cond ${w.cond.toFixed(1)} °C − Leaving CW ${w.hotOut.toFixed(1)} °C = Approach ${w.approach.toFixed(2)} K. Thermal resistance ${(1000/w.ua).toFixed(1)} K/MW at fixed full load & flow.`, `冷凝 ${w.cond.toFixed(1)} °C − 出水 ${w.hotOut.toFixed(1)} °C = 趋近 ${w.approach.toFixed(2)} K。总热阻 ${(1000/w.ua).toFixed(1)} K/MW。恒相变温度、满负荷、流量固定。`)}
    figure={<>
      <path d="M48 25V195H560" stroke={ink} fill="none"/>
      <path d={`M48 ${y(w.cond)}H545`} stroke={red} strokeWidth="3"/>
      <polyline points={curve(48,0,464,f=>-y(w.cond-(w.cond-tower)*Math.exp(-w.ua*f/50.16)))} stroke={blue} strokeWidth="3" fill="none"/>
      <path d={`M522 ${y(w.cond)}h23m-12 0V${y(w.hotOut)}m-11 0h23`} stroke={ink} strokeWidth="2"/>
      <text x="65" y={y(w.cond)-10} fill={red}>{pick('Cond', '冷凝')} {w.cond.toFixed(1)} °C</text>
      <text x="344" y={y(w.hotOut)+28} fill={blue}>{pick('Leaving', '出水')} {w.hotOut.toFixed(1)} °C</text>
      <text x="54" y="216">{pick('Entering', '进水')}</text><text x="391" y="216">{pick('Along heat transfer area', '沿换热面积推进')}</text>
    </>}>
    <Adjust name={pick('UA fouling loss', 'UA 衰减')} min={0} max={55} value={scale} set={setScale} unit="%"/>
    <Adjust name={pick('Tower leaving water', '塔出水')} min={27} max={35} value={tower} set={setTower} unit="°C"/>
  </Lesson>;
}

function Hysteresis() {
  const { pick } = useLanguage();
  const [time,setTime]=useState(35);
  const [diff,setDiff]=useState(1);
  const pressure= Math.abs(time-60)/10;
  const closed=lowContact(pressure,time<60,3,diff);
  const off=60+80*(3-diff);
  return <Lesson title={pick('Same pressure, two contact states (hysteresis deadband)', '同一压力，两种接点状态')} href="#/instruments/switch"
    result={pick(`${time<60?'Falling':'Rising'} · ${pressure.toFixed(1)} barG, contact ${closed?'CLOSED':'OPEN'}. Cuts out at ${(3-diff).toFixed(1)} barG; cuts back in at 3.0 barG. Deadband latches prior state.`, `${time<60?'降压':'升压'} · ${pressure.toFixed(1)} barG，接点${closed?'闭合':'断开'}。降到 ${(3-diff).toFixed(1)} barG 切出，升到 3 barG 才接通。带内保持前态。`)}
    figure={<>
      <rect x={off} y="38" width={300-off} height="130" fill="var(--sunken)"/>
      <path d={`M540 47H${off}V160H60M60 160H300V47H540`} stroke={ink} strokeWidth="2.5" fill="none"/>
      <path d="M355 38L338 47 355 56M108 151l17 9-17 9" stroke={ink} strokeWidth="2" fill="none"/>
      <text x="15" y="53">{pick('ON', '合')}</text><text x="15" y="166">{pick('OFF', '分')}</text>
      <text x={off} y="190" textAnchor="middle">{(3-diff).toFixed(1)}</text><text x="300" y="190">3</text><text x="477" y="190">6 barG</text>
      <circle cx={60+pressure*80} cy={closed?47:160} r="8" fill={closed?blue:red}/>
    </>}>
    <Adjust name={pick('Drop then rise', '降压再升压')} min={0} max={120} value={time} set={setTime} unit="s"/>
    <Adjust name={pick('Differential', '回差')} min={1} max={2} step={.1} value={diff} set={setDiff} unit="bar"/>
  </Lesson>;
}

function SoftStart() {
  const { pick } = useLanguage();
  const [t,set]=useState(4);
  const alpha=Math.max(0,1-t/8)*2*Math.PI/3;
  const rms=Math.sqrt(1-alpha/Math.PI+Math.sin(2*alpha)/(2*Math.PI));
  const bypass=t>=9;
  return <Lesson title={pick('Phase-angle SCR ramp & bypass handoff', '相控爬坡与旁路交接')} href="#/real-plant/soft-in-fr1"
    result={pick(`Firing angle ${(alpha*180/Math.PI).toFixed()}° · RMS ${(rms*100).toFixed(1)}%. ${bypass?'Bypass closed — SCRs unloaded (0 A on starter LCD).':'Bypass open — SCRs conduct.'} Resistive single-phase equivalent; assumes bypass ready at 9 s.`, `触发角 ${(alpha*180/Math.PI).toFixed()}° · 有效值 ${(rms*100).toFixed(1)}%。${bypass?'旁路闭合，晶闸管退出。':'旁路断开，晶闸管导通区随触发角变化。'} 纯阻单相等效，假设第 9 秒已达旁路许可，不代表电机实际电流。`)}
    figure={<>
      <path d="M26 119H258" stroke={ink}/>
      <polyline points={curve(26,119,232,f=>72*Math.sin(f*4*Math.PI))} fill="none" stroke={ink} strokeDasharray="4 4"/>
      <polyline points={curve(26,119,232,f=>f*4*Math.PI%Math.PI>=alpha?72*Math.sin(f*4*Math.PI):0)} fill="none" stroke={blue} strokeWidth="3"/>
      <g strokeWidth="2.5" fill="none">
        <path stroke={bypass?red:ink} d={`M320 118V65H396l64 ${bypass?0:-28}M460 65H545V118`}/>
        <path stroke={bypass?ink:red} d="M290 118H360V94H405l21 12V82L405 94M405 82v24m0 -19-12 -10M426 94H500V146H456l-21 -12v24l21 -12m0 -12v24m0 -5 12 10M435 146H360V118M500 118H574"/>
      </g>
      <text x="426" y="24" textAnchor="middle">KM · {bypass?pick('Closed', '合'):pick('Open', '分')}</text><text x="428" y="197" textAnchor="middle">{pick('Anti-parallel SCRs', '反并联 SCR')}</text>
    </>}>
    <Adjust name={pick('Start time', '启动时刻')} value={t} set={set} min={0} max={12} step={.1} unit="s"/>
  </Lesson>;
}

function Defrost() {
  const { pick } = useLanguage();
  const [ice,setIce]=useState(6);
  const [bias,setBias]=useState(0);
  const [t,set]=useState(27);
  const s=defrost(ice,bias,t);
  const x=(v:number)=>44+v*11;
  const y=(v:number)=>110-v*4;
  return <Lesson title={pick('Electric defrost: max-time termination does not prove a clean coil', '电热化霜 · 计时退出不代表化净')} href="#/studio/coldchain.pumpdown-cycle"
    result={pick(`${SERVICE_EN.stageLabel(s.stage)}. Coil ${s.coil.toFixed(1)} °C, probe reads ${s.indicated.toFixed(1)} °C, residual ice ${s.residual.toFixed(2)} kg. ${s.stop===30?'Terminating on max-time limit — inspect residual frost.':'Terminated on temp probe.'} 1.8 kW net heat, 12 °C / 30 min max, 3 min drip (illustrative).`, `${s.stage}。盘管 ${s.coil.toFixed(1)} °C，终止探头 ${s.indicated.toFixed(1)} °C，余冰 ${s.residual.toFixed(2)} kg。${s.stop===30?'将按时间上限退出，检查残霜。':'本轮按温度退出。'} 合成净热 1.8 kW，终止 12 °C 或 30 min，滴水 3 min，非厂家定值。`)}
    figure={<>
      <rect x="44" y="20" width={11*s.stop} height="172" fill="var(--vermilion-soft)"/>
      <rect x={x(s.stop)} y="20" width="33" height="172" fill="var(--sunken)"/>
      <path d="M44 20V192H572M44 110H572" stroke="var(--rule-strong)" fill="none"/>
      <text x="12" y="116">0</text><text x="4" y="65">12</text>
      <path d="M44 62H572" stroke={red} strokeDasharray="5 5"/>
      <polyline points={curve(44,110,528,f=>defrost(ice,bias,48*f).coil*4)} stroke={blue} fill="none" strokeWidth="2"/>
      <polyline points={curve(44,110,528,f=>defrost(ice,bias,48*f).indicated*4)} stroke={red} fill="none" strokeWidth="2" strokeDasharray="6 4"/>
      <path d={`M${x(t)} 20V192`} stroke={ink}/><circle cx={x(t)} cy={y(s.coil)} r="5"/>
      <text x="58" y="41" fill={red}>{pick('Probe · Dashed', '探头 · 虚线')}</text><text x="405" y="41" fill={blue}>{pick('Coil · Solid', '盘管 · 实线')}</text>
      <text x="44" y="214">{pick('Heat start', '加热开始')}</text><text x="501" y="214">48 min</text>
    </>}>
    <Adjust name={pick('Replay', '回放')} min={0} max={48} value={t} set={set} unit="min"/>
    <Adjust name={pick('Initial frost', '初始结霜')} min={2} max={10} value={ice} set={setIce} unit="kg"/>
    <Adjust name={pick('Probe bias', '探头偏差')} min={-5} max={5} value={bias} set={setBias} unit="K"/>
  </Lesson>;
}

function Surge() {
  const { pick } = useLanguage();
  const [load,setLoad]=useState(45);
  const [tower,setTower]=useState(34);
  const w=solveWater({...design,load,tower});
  if (w.trip!==null) return null;
  const ratio=(w.high+1.01325)/(w.low+1.01325);
  const minimum=20+14*(ratio-1);
  const x=(pct:number)=>52+5*pct;
  const y=(r:number)=>190-(r-1)*55;
  return <Lesson title={pick('Shoulder-season low load: pressure ratio vs flow surge line', '换季低负荷 · 压比与流量边界')} href="#/hardware-lab"
    result={pick(`R134a abs pressure ratio ${ratio.toFixed(2)}. ${load<minimum?'Left of illustrative surge line — stop probing and verify anti-surge controls.':'Right of line — still verify OEM map before loading.'} Uses load as flow proxy; educational boundary only.`, `R134a 绝压比 ${ratio.toFixed(2)}。${load<minimum?'落在示意边界左侧，停止试探，核对防喘振保护。':'在示意边界右侧，不能据此批准运行。'} 本图仅用负荷作为流量代理，边界为假想教学线，不是厂家性能图。`)}
    figure={<>
      <path d="M52 22V190H563" stroke={ink} fill="none"/>
      {[1,2,3,4].map(n=><text key={n} x="26" y={y(n)+6}>{n}</text>)}
      <path d={`M52 190H${x(20)}L${x(62)} 25H52Z`} fill="var(--vermilion-soft)"/>
      <path d={`M${x(20)} 190L${x(62)} 25`} stroke={red} strokeWidth="2.5"/>
      <text x="73" y="58">{pick('Low-flow surge zone', '低流量风险区')}</text><text x="395" y="58">{pick('Abs ratio', '绝压比')}</text>
      <path d={`M52 ${y(ratio)}H${x(load)}V190`} fill="none" stroke={blue} strokeDasharray="4 4"/>
      <circle cx={x(load)} cy={y(ratio)} r="7" fill={blue}/>
      <text x="334" y="215">{pick('Flow proxy · Load 0–100%', '流量代理 · 负荷 0 – 100 %')}</text>
    </>}>
    <Adjust name={pick('Load', '负荷')} min={20} max={100} value={load} set={setLoad} unit="%"/>
    <Adjust name={pick('CW entering', '冷却水入口')} min={25} max={38} value={tower} set={setTower} unit="°C"/>
  </Lesson>;
}

function ScrollPair() {
  const { pick } = useLanguage();
  const [a,set]=useState(30);
  const eccentricity=4*Math.PI-6;
  const orbit=(x:number,y:number,d:number)=>[x+d*Math.cos(radians(a)),y+d*Math.sin(radians(a))];
  const [x,y]=orbit(144,111,eccentricity);
  const [cx,cy]=orbit(439,110,51);
  const wrap=Array.from({length:420},(_,i)=>{
    const t=2.8+i/24;
    return `${4*(Math.cos(t)+t*Math.sin(t))},${4*(Math.sin(t)-t*Math.cos(t))}`;
  }).join(' ');
  return <Lesson title={pick('Scroll pair: orbiting scroll moves without rotating', '涡旋副 · 动盘公转而不自转')} href="#/studio/comp.overload"
    result={pick(`Crank angle ${a}°. Dark = fixed scroll, blue = orbiting scroll; right diagram zooms eccentricity showing cross-hairs stay level (anti-rotation). Involute geometry only.`, `偏心轴转角 ${a}°。深色为定盘，蓝色为动盘；右图放大偏心量，观察十字标记始终保持方向。渐开线运动示意，未求解端部修形、泄漏或腔压。`)}
    figure={<>
      <g stroke={ink} fill="none">
        <circle cx="144" cy="111" r="99"/><circle cx="144" cy="111" r="94"/>
        <polyline transform="translate(144 111)" points={wrap} strokeWidth="6"/>
        <polyline transform={`translate(${x} ${y}) rotate(180)`} points={wrap} stroke={blue} strokeWidth="6"/>
        <circle cx="144" cy="111" r="6"/><circle cx="439" cy="110" r="51" strokeDasharray="4 5"/>
        <path d={`M439 110L${cx} ${cy}`} strokeWidth="3"/>
        <circle cx={cx} cy={cy} r="30" stroke={blue} strokeWidth="2"/>
        <path d={`M${cx-30} ${cy}h60M${cx} ${cy-30}v60`} stroke={blue} strokeWidth="2"/>
      </g>
      <text x="350" y="211">{pick('Crank & orbiting scroll track', '偏心轴与动盘中心轨迹')}</text>
    </>}>
    <Adjust name={pick('Shaft angle', '轴角')} min={0} max={360} value={a} set={set} unit="°"/>
  </Lesson>;
}

export function InlineCycle() {
  const { pick } = useLanguage();
  const [charge,setCharge]=useState(100);
  const [restriction,setRestriction]=useState(0);
  const [focus,setFocus]=useState<1|2|3|4>(1);
  const input={fluid:'R410A' as const,ambientTempC:32,chargePct:100,evapFlowPct:100,condFoulingPct:0,restrictionPct:0,airContamPct:0};
  const sim=solveThermoCycle({...input,chargePct:charge,restrictionPct:restriction});
  return <figure className="reader-lab">
    <figcaption><strong>{pick('R410A · Isenthalpic throttling & superheat', 'R410A · 等焓节流与吸气过热')}</strong><a href={`#/thermo-lab/gauges/R410A,32,${charge},0,100,${restriction},0,${focus}`}>{pick('Open in Dual Gauges', '带工况到双表台')}</a></figcaption>
    <PHGraph sim={sim} normal={solveThermoCycle(input)} fluid="R410A" focus={focus} setFocus={setFocus}/>
    <div className="reader-adjust">
      <Adjust name={pick('Relative charge', '相对充注量')} value={charge} set={setCharge} min={60} max={120} unit="%"/>
      <Adjust name={pick('Liquid restriction', '供液限制')} value={restriction} set={setRestriction} min={0} max={75} unit="%"/>
    </div>
    <output>{pick(`SH ${sim.superheatK} K · SC ${sim.subcoolingK} K. Toggle points 1 and 3; dashed loop = 32 °C baseline (trend guide only, not for charging).`, `过热 ${sim.superheatK} K · 过冷 ${sim.subcoolingK} K。切换 1、3 点比较；虚线是 32 °C 环境基线。偏差为教学趋势，不作充注依据。`)}</output>
  </figure>;
}

const experiments: Record<string,()=>ReactNode> = {
  'fund.ac':Phase, 'fund.three-phase':Phase, 'fund.ohm':ContactHeat, 'ctrl.contactor':ContactHeat,
  'chiller.approach-temp':Approach, 'chiller.cooling-tower-temps':Approach,
  'motor.soft-starter-bypass':SoftStart, 'ctrl.pressure-switch':Hysteresis,
  'ref.sh-sc-matrix':InlineCycle, 'ref.heat-pt':InlineCycle,
  'coldchain.defrost-sequence':Defrost, 'chiller.centrifugal-maglev':Surge, 'ref.compressor-mech':ScrollPair,
};
export function ReaderExperiment({id}:{id:string}) {
  const Experiment = experiments[id];
  return Experiment ? <Experiment/> : null;
}
