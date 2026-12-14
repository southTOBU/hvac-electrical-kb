import { useState, type ReactNode } from 'react';
import { useLanguage } from '../language';
import { InlineCycle } from './ReaderExperiments';

const ink='var(--ink)', sheet='var(--sheet)', live='var(--vermilion)', control='var(--cobalt)';
function Print({title,children,note,tools}: {title:string;children:ReactNode;note:string;tools?:ReactNode}) {
  const { pick } = useLanguage();
  const [large,zoom]=useState(false);
  return <figure className="reader-lab">
    <figcaption><strong>{title}</strong><button type="button" className="btn btn-sm" aria-pressed={large} onClick={()=>zoom(!large)}>{large?pick('Fit width', '适应宽度'):pick('Zoom print', '放大图纸')}</button></figcaption>
    <div className="print-scroll" data-large={large}>
      <svg viewBox="0 0 660 268" role="img" className="manual-svg" aria-label={title}>
        <title>{title} · {note}</title>{children}
      </svg>
    </div>
    {tools && <div className="fp-tabs">{tools}</div>}
    <output>{note}</output>
  </figure>;
}
function Pin({x,y,label,below=false}:{x:number;y:number;label:string;below?:boolean}) {
  return <g><circle cx={x} cy={y} r="5" fill={sheet}/><text x={x} y={y+(below?29:-19)}>{label}</text></g>;
}
function Switch({x,y,label,on}:{x:number;y:number;label:string;on:boolean}) {
  return <g transform={`translate(${x} ${y})`}>
    <path d={`M-19 0L20 ${on?0:-20}`}/><circle cx="-19" r="3" fill={sheet}/><circle cx="19" r="3" fill={sheet}/>
    <text y="-31">{label}</text>
  </g>;
}
function Latch() {
  const { pick } = useLanguage();
  const [step,set]=useState(0);
  const closed=step===1||step===2;
  const notes = [
    pick('Standby: both start button and latch contact are open.', '待机：启动和辅助触点均断开。'),
    pick('Press Start: KM1 pulls in and 13–14 closes.', '按下启动，KM1 得电，13–14 闭合。'),
    pick('Release Start: aux 13–14 holds coil current.', '松开启动，辅助触点维持线圈电流。'),
    pick('Stop pressed: coil drops out and latch clears.', '停止触点断开，线圈释放，自锁解除。'),
    pick('Overload tripped: 95–96 opens. Verify cause before resetting.', '热继电器动作，95–96 断开。查因后才允许人工复位。'),
  ];
  const btns = [
    pick('Standby', '待机'),
    pick('Press Start', '按下启动'),
    pick('Release Start', '松开启动'),
    pick('Press Stop', '按下停止'),
    pick('O/L Trip', '热继动作'),
  ];
  return <Print title={pick('3-Wire Start/Stop Latch · Wires & Contacts', '起停自锁 · 线号与触点')} note={notes[step]}
    tools={btns.map((s,i)=><button type="button" key={s} disabled={i===2&&!closed} aria-pressed={step===i} onClick={()=>set(i)}>{s}</button>)}>
    <g stroke={live}>
      <path d="M30 106H140"/><rect x="56" y="97" width="46" height="18"/><text x="80" y="76">FU2</text>
      <Switch x={159} y={106} label="FR 95–96" on={step!==4}/>
      <g stroke={step===4?ink:live}>
        <path d="M178 106H236"/><Switch x={255} y={106} label="SB1" on={step!==3}/>
      </g>
      <g stroke={step===3||step===4?ink:live}>
        <path d="M274 106H371M325 106V207H371"/>
        <Switch x={390} y={106} label="SB2" on={step===1}/>
        <Switch x={390} y={207} label="KM1 13–14" on={closed}/>
      </g>
      <g stroke={closed?live:ink}>
        <path d="M409 106H518M409 207H455V106"/>
        <rect x="518" y="83" width="60" height="46" fill={closed?'var(--vermilion-soft)':sheet}/>
        <text x="548" y="112">KM1</text>
      </g>
    </g>
    <path d="M578 106H630" stroke={control}/>
    {['L','101','103','105','107','102','N'].map((s,i)=><Pin key={s} x={[30,120,207,308,480,599,630][i]} y={106} label={s} below/>)}
    <text x="518" y="68">A1</text><text x="578" y="68">A2</text>
    <circle cx="325" cy="106" r="4" fill={ink}/><circle cx="455" cy="106" r="4" fill={ink}/>
    <text x="330" y="245">{closed?pick('KM1 energized', 'KM1 得电'):pick('KM1 off', 'KM1 失电')} · {pick('Red = active feed, blue = neutral return', '红线为相电位侧，蓝线为回线')}</text>
  </Print>;
}

function Diode({x,y,angle=0}:{x:number;y:number;angle?:number}) {
  return <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <path d="M-24 0H-10M-10 -11V11L10 0ZM10 -12V12M10 0H24"/>
  </g>;
}
function Bridge({ipm=false}:{ipm?:boolean}) {
  const { pick } = useLanguage();
  const [alt,toggle]=useState(false);
  const xs=ipm?[126,313,500]:[182,445];
  return <Print title={ipm?pick('IPM · 3 Half-Bridges & Freewheel Diodes', 'IPM · 三个半桥与续流路径'):pick('Single-Phase Bridge Rectifier · Conducting Pair', '单相桥式整流 · 导通对')}
    note={ipm?pick('Q = controlled power switch with anti-parallel freewheel diode. Top & bottom switches on one leg must never fire together (gate drives omitted).', 'Q 表示受控功率开关。每只开关有反并联续流通道，同一桥臂上下管严禁同时导通。省略驱动与采样。')
      :pick(`${alt?'~2':'~1'} sits higher this half-cycle. Red marks the two conducting diodes charging P–N.`, `${alt?'~2':'~1'} 瞬时电位较高。红色为本半周向直流侧供电的两只二极管，负载在 P、N 之间。假设桥正在导通。`)}
    tools={!ipm && [pick('+ Half-cycle', '正半周'), pick('− Half-cycle', '负半周')].map((s,i)=><button key={s} type="button" aria-pressed={alt===!!i} onClick={()=>toggle(!!i)}>{s}</button>)}>
    <path d="M58 29H609M58 235H609"/><text x="34" y="35">P</text><text x="34" y="241">N</text>
    {xs.map((x,i)=><g key={x}>
      {[0,1].map(k=>{
        const y=81+103*k;
        return <g key={k} stroke={ipm?ink:((i===k)!==alt?live:ink)}>
          <path d={`M${x} ${y-52}v28m0 48v28`}/><Diode x={x} y={y} angle={-90}/>
          {ipm && <><path d={`M${x} ${y-36}h-55v20l-10 28m10 2v22h55M${x-75} ${y-12}v24m-15 -12h15`}/>
            <text x={x-86} y={y+25}>Q{(k?[4,6,2]:[1,3,5])[i]}</text></>}
          <text x={x+34} y={y+5}>D{ipm?(k?[4,6,2]:[1,3,5])[i]:1+i+2*k}</text>
        </g>;
      })}
      {[29,132,235].map(y=><circle key={y} cx={x} cy={y} r="4" fill={ink}/>)}
      <path d={`M${x} 132h48`}/><Pin x={x+48} y={132} label={ipm?'UVW'[i]:`~${i+1}`} below/>
    </g>)}
  </Print>;
}
function Boost({precharge}:{precharge:boolean}) {
  const { pick } = useLanguage();
  const [on,set]=useState(false);
  return <Print title={precharge?pick('Pre-Charge Resistor & Bypass Relay', '预充电阻与旁路触点'):pick('Boost PFC · Inductor Charge & Freewheel', 'Boost PFC · 储能与续流')}
    note={precharge?(on?pick('Pre-charge complete & interlocks cleared — bypass relay carries load.', '预充完成且联锁许可，旁路接管电流。'):pick('Bypass open — PTC/resistor limits capacitor inrush on power-up.', '旁路断开，电阻限制母线电容初始充电电流。')):
      (on?pick('Switch ON: inductor stores energy while diode reverse-biases.', '开关导通，电感储能，二极管反偏，电容向负载供电。'):pick('Switch OFF: inductor discharges through diode to DC bus.', '开关关断，电感电流经二极管向高压侧续流。'))}
    tools={<button type="button" aria-pressed={on} onClick={()=>set(!on)}>{precharge?pick('Bypass', '旁路'):pick('Power switch', '功率开关')} · {on?pick('Closed', '闭合'):pick('Open', '断开')}</button>}>
    {precharge ? <>
      <path d="M42 147H181V74H242M280 74H347V147H419M181 147V196H225M297 196H347V147"/>
      <rect x="225" y="184" width="72" height="24"/><text x="261" y="237">R</text>
      <Switch x={261} y={74} label="RY" on={on}/>
      <rect x="419" y="112" width="114" height="107"/><text x="476" y="169">{pick('Bridge', '整流桥')}</text>
      <path d="M42 196H137V248H398V196H419M533 134H610V154M533 197H610V175M583 154H637M583 175H637"/>
      <text x="610" y="112">P</text><text x="610" y="225">N</text><text x="46" y="129">L</text><text x="46" y="181">N</text>
    </> : <>
      <path d="M42 60H128a10 10 0 0 1 20 0a10 10 0 0 1 20 0a10 10 0 0 1 20 0a10 10 0 0 1 20 0H354M402 60H612M42 206H612M282 60V114M282 152V206M501 60V123M501 143V206M479 123H523M479 143H523"/>
      <Diode x={378} y={60}/><g transform="rotate(90 282 133)"><Switch x={282} y={133} label="" on={on}/></g>
      <text x="169" y="31">L</text><text x="378" y="31">D</text><text x="549" y="140">C</text><text x="224" y="140">Q</text>
      <text x="55" y="34">DC+</text><text x="55" y="236">DC−</text><text x="611" y="39">P</text><text x="611" y="236">N</text>
      <circle cx="282" cy="60" r="4" fill={ink}/>
    </>}
  </Print>;
}
function PowerFactor() {
  const { pick } = useLanguage();
  const [on,set]=useState(false);
  const wave=(fn:(v:number)=>number)=>Array.from({length:301},(_,i)=>`${40+i*1.92},${130-90*fn(Math.sin(i*Math.PI/75))}`).join(' ');
  return <Print title={pick('Input current vs voltage · Normalized', '输入电流与电压 · 归一化')} note={pick('Blue = voltage, red = input current. Shows conduction window rather than exact harmonic spectrum.', '蓝线为电压，红线为输入电流。示意导通窗口而非测得的谐波频谱。')}
    tools={<button type="button" aria-pressed={on} onClick={()=>set(!on)}>{on?pick('Active PFC', '有源 PFC'):pick('Cap-input', '电容输入')} · {pick('Toggle', '切换')}</button>}>
    <path d="M40 130H620M40 25V235"/>
    <polyline points={wave(v=>v)} stroke={control}/><polyline points={wave(v=>on?.84*v:v**15)} stroke={live} strokeWidth="3"/>
    <text x="330" y="250">{pick('Two mains cycles (40 ms)', '两个工频周期')}</text>
  </Print>;
}
function Terminals({eev}:{eev:boolean}) {
  const { pick } = useLanguage();
  const [second,set]=useState(false);
  return <Print title={eev?pick('EEV · Stepper Coil Groups', '电子膨胀阀 · 线圈分组'):pick('Motor Terminal Block · 6 Posts', '电机接线板 · 六端子')}
    note={eev?pick('Any phase to common in the same bank reads R; phase-to-phase inside same bank = 2R. Split commons read OL between banks.', '同组任一相到公共端为 R。同组相间为 2R；分组公共端未连接时，跨组不通。脚号仅为示例。')
      :pick('Bridging links set winding hookup. Match supply volts to nameplate—star–delta starters run 6 wires with NO fixed links installed.', '连片只表示绕组连接关系。按铭牌与实际线电压核查，星三角启动使用六根引线，不能保留固定连片。')}
    tools={(eev?[pick('5-wire', '五线'),pick('6-wire', '六线')]:[pick('Delta Δ', '三角形 Δ'),pick('Star Y', '星形 Y')]).map((s,i)=><button type="button" key={s} aria-pressed={second===!!i} onClick={()=>set(!!i)}>{s}</button>)}>
    {eev?<>
      <path d={second?'M108 52H206V106M108 160H206V214':'M108 52H206V214'}/>
      <Pin x={108} y={52} label={second?'COM1':'COM'}/>{second&&<Pin x={108} y={160} label="COM2"/>}
      {(second?['A','C','B','D']:['A','B','C','D']).map((s,i)=><g key={s} transform={`translate(206 ${52+54*i})`}>
        <path d="M0 0H90a12 12 0 0 1 24 0a12 12 0 0 1 24 0a12 12 0 0 1 24 0a12 12 0 0 1 24 0H326"/>
        <Pin x={326} y={0} label=""/><text x="369" y="6">{s} · {'ABCD'.indexOf(s)+1}</text>
      </g>)}
    </>:<>
      <rect x="98" y="27" width="464" height="213" fill="var(--sunken)"/>
      <path d={second?'M180 84H480':'M180 84V181M330 84V181M480 84V181'} strokeWidth="20" stroke={control}/>
      {['W2','U2','V2','U1','V1','W1'].map((s,i)=><g key={s} transform={`translate(${180+150*(i%3)} ${i<3?84:181})`}>
        <circle r="16" fill={sheet}/><path d="M-9 0H9M0 -9V9"/><text y={i<3?-26:39}>{s}</text>
      </g>)}
    </>}
  </Print>;
}

export function ProtectionPlate({id}:{id:string}) {
  const { pick } = useLanguage();
  const [position,set]=useState(0);
  const rcd=id==='prot.rcd';
  const breaker=id==='prot.breaker'||id==='ctrl.thermal-relay';
  const options=rcd?[pick('Balanced', '平衡'),pick('Earth leakage', '回流偏差')]:breaker?[pick('Healthy', '正常'),pick('Sustained O/L', '持续过载'),pick('Fault surge', '瞬时大电流')]:[pick('Off', '停止'),pick('Hand', '手动'),pick('Auto', '自动')];
  const trip=position>0;
  const note=rcd ? (trip?pick('Pre-trip snapshot: 40 mA out-of-balance flux triggers trip coil per RCD curve.', '脱扣前快照：去回电流相差 40 mA，磁通不再抵消。是否动作及时间按器件特性判断。'):pick('Active & Neutral carry equal opposite current inside the toroid—PE bypasses the sensor core.', '去回电流在磁环中方向相反。PE 不穿检测磁环。'))
    : breaker? [pick('Thermal-magnetic breaker cutaway. Standalone overload relays trip the control loop rather than breaking fault current.', '热磁断路器示意。独立热继电器通常由辅助触点切断控制回路，不负责开断短路电流。'),pick('Bimetal strip bends slowly under overload heat to trip the latch.', '双金属片受热弯曲，延时释放机构。动作时间与过载倍数、初温有关。'),pick('Magnetic coil snaps the mechanism instantaneously on dead shorts.', '电磁机构释放触头。只表示动作原理，不用于选择或校验分断能力。')][position]
    : pick('Linked contacts on a 3-way HOA selector. Hand vs Auto swaps run source only—neither bypasses downstream safeties.', '三位置选择开关的两组联动触点。手动与自动只选择命令来源，均不旁路下游保护。');
  return <Print title={rcd?pick('RCD · Zero-Sequence Core', '剩余电流 · 零序磁环'):breaker?pick('Thermal-Magnetic Trip · Two Time Scales', '热磁脱扣 · 两种时间尺度'):pick('SA1 · Hand / Off / Auto Selector', 'SA1 · 手动 / 停止 / 自动')} note={note}
    tools={options.map((s,i)=><button type="button" key={s} aria-pressed={position===i} onClick={()=>set(i)}>{s}</button>)}>
    {rcd?<g>
      <ellipse cx="290" cy="118" rx="56" ry="92" strokeWidth="13" stroke="var(--ink-3)"/>
      <path d="M58 84H535M165 76l14 8-14 8" stroke={live}/>
      <path d="M58 154H535M179 146l-14 8 14 8" stroke={control}/>
      <path d="M535 84V94M535 144V154M58 237H550M550 224V249M558 229V244M566 232V241"/>
      <rect x="523" y="94" width="24" height="50"/>
      <path d="M346 118a56 92 0 0 1 -56 92" strokeWidth="13" stroke="var(--ink-3)"/>
      {[0,1,2,3,4].map(i=><path key={i} transform={`rotate(${8*i-16} 290 118)`} d="M284 14l12 26" strokeWidth="3"/>)}
      <text x="36" y="89">L</text><text x="36" y="160">N</text><text x="36" y="243">PE</text>
      <text x="424" y="68">10.00 A</text><text x="424" y="181">{trip?'9.96':'10.00'} A</text>
      <text x="435" y="218">IΔ = {trip?'40':'0'} mA</text>
    </g>:breaker?<g>
      <path d="M40 84H106M144 84H237M347 84H419a13 13 0 0 1 26 0a13 13 0 0 1 26 0a13 13 0 0 1 26 0a13 13 0 0 1 26 0H614"/>
      <Switch x={125} y={84} label="QF" on={!trip}/>
      <rect x="237" y="73" width="110" height="22"/>
      <path d={`M237 109Q292 109 347 ${position===1?154:109}`} strokeWidth="6" stroke={position===1?live:ink}/>
      <path d="M125 101V172H472V144M310 172V146" strokeDasharray="6 4"/>
      <path d={`M472 ${position===2?166:133}v-40`} stroke={position===2?live:ink} strokeWidth="10"/>
      <text x="125" y="219">{trip?pick('Contacts open', '主触头分断'):pick('Contacts closed', '主触头闭合')}</text><text x="298" y="219">{pick('Bimetal', '双金属片')}</text><text x="476" y="219">{pick('Solenoid', '电磁铁')}</text>
    </g>:<>
      <path d="M44 132H134V74H260M134 132V195H260M298 74H514M298 195H514"/>
      <Switch x={279} y={74} label="13–14" on={position===1}/>
      <Switch x={279} y={195} label="23–24" on={position===2}/>
      <path d="M279 82V145" strokeDasharray="5 4"/>
      <circle cx="134" cy="132" r="4" fill={ink}/><text x="64" y="112">L / +</text>
      <text x="565" y="79">{pick('Hand', '手动')}</text><text x="565" y="200">{pick('Auto', '自动')}</text>
    </>}
  </Print>;
}

export function ReversingPlate() {
  const { pick } = useLanguage();
  const [shift,set]=useState(false);
  return <Print title={pick('4-Way Reversing Valve · Slide & Ports', '四通阀 · 主滑块与流道')} note={pick(`${shift?'D feeds C; E returns via slide to S':'D feeds E; C returns via slide to S'}. D = Discharge, S = Suction (shifting requires differential + pilot).`, `${shift?'D 接 C，E 经滑块回 S':'D 接 E，C 经滑块回 S'}。D 排气，S 吸气。图中位置不对应通用得电模式，切换还取决于压差和先导阀。`)}
    tools={<button type="button" aria-pressed={shift} onClick={()=>set(!shift)}>{pick('Shift slide', '切换滑块位置')}</button>}>
    <path d="M313 40V72M347 40V72M192 184V223M226 184V223M313 184V223M347 184V223M434 184V223M468 184V223"/>
    <rect x="52" y="72" width="556" height="112" rx="56" fill="var(--vermilion-soft)"/>
    <path d={`M330 43V98H${shift?209:451}V222`} stroke={live} strokeWidth="8"/>
    <path d={`M${shift?209:451} 143l-10 -12h20z`} fill={live} stroke={live}/>
    <path d="M79 91H98V166H79M581 91H562V166H581" strokeWidth="5"/>
    <g transform={`translate(${shift?121:0} 0)`}>
      <path d="M157 180V112H382V180" strokeWidth="4"/>
      <path d="M172 184V169Q180 115 221 115H318Q359 115 367 169V184Z" fill={sheet}/>
      <path d="M209 223V163Q209 140 232 140H307Q330 140 330 163V223" strokeWidth="8" stroke={control}/>
    </g>
    <path d="M330 216l-10 -12h20z" fill={control} stroke={control}/>
    <text x="330" y="28">D</text><text x="209" y="246">C</text><text x="330" y="246">S</text><text x="451" y="246">E</text>
  </Print>;
}

// Functional paths are deliberately separate from terminal-level schematics.
const tracks: Record<string,[string,string[][],string]> = {
  'bas.ahu':['空气处理机 · 风路与反馈',[
    ['新风 + 回风','混风段','滤网 F1','防冻开关'],['表冷盘管','送风机','送风探头','房间'],['滤网压差 DI','DDC','水阀 AO']],
    '虚线为监控信号。防冻硬联锁独立于 DDC；滤网压差用于报警，送风温度参与水阀调节。'],
  'bas.fcu':['风机盘管 · 支路关系',[
    ['L','温控器','H / M / L','电机抽头'],['L','温控器','阀输出','阀线圈'],['N','公共回线'],['PE','金属外壳']],
    '三速抽头互斥。N 为各负载回线，PE 仅作保护。核对端子图，不能凭颜色接线。'],
  'bas.overview':['冷站 · 三个换热回路',[
    ['蒸发器','7 °C 供水','末端','12 °C 回水'],['蒸发器','压缩机','冷凝器','节流装置'],['冷凝器','37 °C 热水','冷却塔','32 °C 回水']],
    '左侧冷冻水吸热，中间冷媒搬运热量，右侧冷却水向塔排热。水与冷媒只隔壁换热，不混合。'],
  'bas.vrf':['多联机 · 供电与数据分层',[
    ['动力柜','室外机组'],['末端配电','室内机组'],['外机通信','内机 01','内机 02','末端节点'],['集中控制','协议网关','BMS']],
    '前两行为独立供电域，后两行为信息路径。拓扑、极性、终端电阻与隔离边界按具体厂家核对。'],
  'comp.start-devices':['电位继电器 · 端子索引',[
    ['5','感应线圈','2','启动端 S'],['R 侧','启动电容','1–2 常闭','启动端 S'],['R 侧','运行电容','启动端 S']],
    '本例 5 接公共端 C。转速升高后感应电压使 1–2 打开，运行电容保留。端子编号不可跨型号套用。'],
  'draw.hvac-schematic':['分体机 · 机间端子映射',[
    ['L','RY1','1 / COMP','过载与压机'],['L','RY2','2 / FAN','室外风机'],['L','RY3','3 / 4V','换向线圈'],['PE','金属外壳']],
    '负载回线 N 与保护地 PE 分开。仅表示工频样机功能，不适用于通信端子。'],
  safety:['保护链 · 功能顺序',[
    ['24 V R','相序 KV','流量 SF','高压 HPS'],['低压 LPS','排温 DLT','FR 95–96','KM1 → C'],['KM1 21–22','加热许可']],
    '前两行串联；末行为独立辅助逻辑，实际加热器电源另核。任何安全触点都不得短接。'],
  'draw.typical-circuits':['正反转 · 电气互锁',[
    ['SB3 常闭','SB2 ∥ KM1','KM2 常闭','正转 KM1'],['SB2 常闭','SB3 ∥ KM2','KM1 常闭','反转 KM2']],
    '两行共享前级保护。并联支路为本方向启动与辅助自锁；对方常闭触点串联，另需机械互锁。'],
  star:['星三角 · 接触器时序',[
    ['启动','KM1 + KM3','星形加速'],['延时到','释放 KM3','灭弧死区'],['确认互锁','KM1 + KM2','三角运行']],
    'KM1 主、KM3 星、KM2 角。星与角绝不能重叠。切换条件和死区由实际设备决定。'],
  'inv.architecture':['变频器 · 能量路径',[
    ['交流进线','EMI','预充与整流','PFC'],['直流母线','IPM','U / V / W','压缩机']],
    '两行顺接。即使进线已隔离，直流母线也可能带有危险残压。'],
  'mind.cross-verify':['四角验真 · 独立量与推导量',[
    ['机械压力','饱和温度','配对管温','SH / SC'],['流量','回供温差','水侧冷量'],['电功率','冷量 + 输入','对照排热']],
    '每行是核查次序，不是管路。同一信号的两次换算不算两份独立证据。'],
  'mind.half-split-search':['串联链 · 分段取证',[
    ['电源','急停','相序','水流'],['防冻','高压','其余联锁','热继'],['A1','KM 线圈','A2','控制公共端']],
    '三行依次衔接。先验证参考点，缩小区间后仍须检查第二断点和回流路径。'],
  'safe.earthing-systems':['中性与保护导体 · 分界',[
    ['TN-C','PEN','合一'],['TN-S','N 与 PE','全程分开'],['TN-C-S','PEN','指定分界','N 与 PE']],
    '仅比较功能分界，不表示施工端子。PE 不应承载正常负荷电流，但可能有泄漏或故障电流，不能据此判断安全。'],
};
const tracksEn: Record<string,[string,string[][],string]> = {
  'bas.ahu':['AHU · Airflow & BMS Feedback',[
    ['OA + RA','Mixing box','Filter F1','Freeze stat'],['Cooling coil','Supply fan','Supply AI','Room'],['Filter ΔP DI','DDC','Water valve AO']],
    'Dashed = BMS signals. Hardwired freeze stat overrides DDC; filter ΔP triggers alarms while supply air temp modulates the water valve.'],
  'bas.fcu':['Fan Coil · Branch Map',[
    ['L','T-stat','H / M / L','Fan taps'],['L','T-stat','Valve cmd','Actuator'],['N','Common return'],['PE','Chassis earth']],
    'Three-speed fan taps are mutually exclusive. Neutral returns load current; PE is strictly protective.'],
  'bas.overview':['Chiller Plant · 3 Thermal Loops',[
    ['Evaporator','7 °C supply','AHUs','12 °C return'],['Evaporator','Compressor','Condenser','Metering'],['Condenser','37 °C hot','Cooling tower','32 °C return']],
    'Left: CHW picks up building heat. Middle: refrigerant pumps heat up. Right: CW dumps heat at the tower. Loops exchange heat without mixing.'],
  'bas.vrf':['VRF · Power vs Data Layers',[
    ['Main board','Outdoor unit'],['Local sub-db','Indoor units'],['Outdoor bus','IDU 01','IDU 02','End node'],['Central ctrl','Gateway','BMS']],
    'Top two rows are separate power feeds; bottom two rows are data buses. Match OEM polarity, termination, and isolation boundaries.'],
  'comp.start-devices':['Potential Relay · Pinout Map',[
    ['5','Sense coil','2','Start S'],['R line','Start cap','1–2 NC','Start S'],['R line','Run cap','Start S']],
    'Pin 5 ties to Common C. Rising back-EMF pulls 1–2 open, leaving run capacitor online. Always check OEM pinout before wiring.'],
  'draw.hvac-schematic':['Fixed-Speed Split · Inter-Unit Map',[
    ['L','RY1','1 / COMP','Overload + Comp'],['L','RY2','2 / FAN','Outdoor fan'],['L','RY3','3 / 4V','Reversing coil'],['PE','Chassis earth']],
    'Load Neutral returns separate from PE earth. Applies to fixed-speed mains wiring only—never inverter comms terminals.'],
  safety:['Safety Chain · Functional Order',[
    ['24 V R','Phase KV','Flow SF','HP HPS'],['LP LPS','Disch DLT','FR 95–96','KM1 → C'],['KM1 21–22','Heater enable']],
    'Top two rows wire in series; bottom row is an auxiliary interlock. Never bridge any safety contact.'],
  'draw.typical-circuits':['Forward / Reverse · Electrical Interlock',[
    ['SB3 NC','SB2 ∥ KM1','KM2 NC','Fwd KM1'],['SB2 NC','SB3 ∥ KM2','KM1 NC','Rev KM2']],
    'Both rungs share upstream protection. Cross-wired NC contacts plus mechanical interlocks block simultaneous pull-in.'],
  star:['Star–Delta · Contactor Sequence',[
    ['Start','KM1 + KM3','Star ramp'],['Timer done','Drop KM3','Arc dead-time'],['Interlock OK','KM1 + KM2','Delta run']],
    'KM1 Main, KM3 Star, KM2 Delta. Star and Delta must never overlap. Follow OEM dead-time specs.'],
  'inv.architecture':['Inverter Drive · Power Stages',[
    ['AC mains','EMI','Pre-charge + Rect','PFC'],['DC bus','IPM','U / V / W','Compressor']],
    'Two stages in series. Lethal DC bus voltage stays charged even after main AC isolation.'],
  'mind.cross-verify':['4-Corner Check · Independent vs Derived',[
    ['Gauge P','Tsat','Pipe probe','SH / SC'],['Water flow','Ret−Sup ΔT','CHW duty Qc'],['Input kW','Qc + Input','Check rejection']],
    'Each row shows verification order, not pipework. Re-scaling one bad signal never creates a second independent proof.'],
  'mind.half-split-search':['Series Chain · Bracket Strategy',[
    ['Supply','E-Stop','Phase','Flow'],['Freeze','HP','Interlocks','Overload'],['A1','KM Coil','A2','Control COM']],
    'Read in order. Confirm a reliable reference lead first, split the gap, and check for secondary breaks or backfeeds.'],
  'safe.earthing-systems':['Neutral & Protective Earth · Splits',[
    ['TN-C','PEN','Combined'],['TN-S','N & PE','Always separate'],['TN-C-S','PEN','MEN link','N & PE']],
    'Functional earthing topology only (MEN bonds at main switchboard; downstream sub-boards keep N and PE strictly isolated).'],
};
function Unit({x,y,label,width=100}:{x:number;y:number;label:string;width?:number}) {
  return <g transform={`translate(${x} ${y})`}>
    <rect x={-width/2} y="-17" width={width} height="34" fill={sheet}/>
    <text y="5">{label}</text>
  </g>;
}
function Way({x,y,reverse=false}:{x:number;y:number;reverse?:boolean}) {
  return <path d="M-9 -5L0 0L-9 5" transform={`translate(${x} ${y}) rotate(${reverse?180:0})`}/>;
}
function Contact({x,y,nc=false,label}:{x:number;y:number;nc?:boolean;label:string}) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M-8 -13V13M8 -13V13" stroke={sheet} strokeWidth="5"/>
    <rect x="-8" y="-3" width="16" height="6" stroke="none" fill={sheet}/>
    <path d="M-8 -13V13M8 -13V13"/>
    {nc && <path d="M-15 14L15 -14"/>}<text y="-22">{label}</text>
  </g>;
}
function FunctionalPlate({id}:{id:string}) {
  const { zh, pick } = useLanguage();
  const [title,rows,note]=(zh ? tracks[id] : tracksEn[id]) ?? tracks[id];
  const [row,select]=useState(0);
  function group(i:number,children:ReactNode) {
    return <g key={i} stroke={i===row?control:'var(--ink-2)'}>{children}</g>;
  }
  function plate() {
    switch(id) {
      case 'bas.ahu':return <>
        {group(0,<>
          <path d="M20 61H135V111H20M71 18V61M167 61H280M167 111H280M135 61L167 111V61L135 111Z"/>
          <text x="63" y="92">{pick('Mix', '混风段')}</text><text x="150" y="47">F1</text>
          <path d="M116 111V157H190V111" strokeDasharray="5 4"/><Unit x={153} y={159} label="Δp · DI"/>
          <text x="226" y="29">{pick('Freeze', '防冻联锁')}</text><path d="M226 37V61M209 56H243M193 86H232"/><Way x={232} y={86}/>
        </>)}
        {group(1,<>
          <path d="M280 61H630M280 111H630M290 45V122H330V45M290 57L330 115M330 57L290 115"/>
          <circle cx="415" cy="86" r="24"/><path d="M402 66L434 86L402 106Z"/>
          <text x="310" y="27">HX1</text><text x="415" y="43">M1</text><text x="575" y="92">{pick('Supply', '送风')}</text>
          <path d="M510 61V84"/><circle cx="510" cy="86" r="4"/><Way x={630} y={86}/><path d="M604 86H630"/>
        </>)}
        {group(2,<>
          <path d="M510 90V210H308M153 176V243H405V227" strokeDasharray="6 4"/>
          <Unit x={420} y={210} label="DDC"/><text x="554" y="161">{pick('Supply AI', '送风 AI')}</text>
          <path d="M290 122V241M330 122V241M272 175L308 195V175L272 195ZM308 185V210"/>
          <text x="226" y="202">{pick('Valve AO', '水阀 AO')}</text><Way x={320} y={210} reverse/>
        </>)}
      </>;
      case 'bas.overview':return <>
        {group(0,<><path d="M188 94V48H42V218H188V164"/><Unit x={72} y={132} label="AHU" width={72}/>
          <Way x={80} y={48} reverse/><Way x={160} y={218}/>
          <text x="114" y="30">7 °C</text><text x="114" y="243">12 °C</text></>)}
        {group(1,<><path d="M220 94V48H436V94M436 164V218H220V164"/>
          <Unit x={328} y={48} label={pick('Comp', '压缩机')}/><Unit x={328} y={218} label={pick('Metering', '节流')}/>
          <Way x={411} y={48}/><Way reverse x={245} y={218}/>
          {[204,452].map((x,i)=><g key={x}><rect x={x-54} y="94" width="108" height="70"/>
            <path d={`M${x-7} 97V161M${x+7} 97V161`}/><Unit x={x} y={129} label={i?pick('Cond', '冷凝器'):pick('Evap', '蒸发器')} width={88}/></g>)}
          <text x="328" y="135">{pick('Gas', '冷媒')}</text></>)}
        {group(2,<><path d="M468 94V48H591V218H468V164"/><Unit x={591} y={132} label={pick('Tower', '冷却塔')} width={90}/>
          <Way x={568} y={48}/><Way reverse x={491} y={218}/><text x="530" y="30">37 °C</text><text x="530" y="243">32 °C</text></>)}
      </>;
      case 'star':return <>
        {[pick('KM1 Main', 'KM1 主'),pick('KM3 Star', 'KM3 星'),pick('KM2 Delta', 'KM2 角')].map((label,i)=><g key={label}>
          <text x="70" y={91+i*60}>{label}</text>
          <path d={`M125 ${102+i*60}H626`} strokeDasharray="3 5"/>
        </g>)}
        {rows.map((r,i)=>group(i,<><text x={[240,420,555][i]} y="33">{r[2]}</text>
          <path d={`M${[142,370,470][i]} 45V236`} strokeDasharray="5 5"/></>))}
        <path d="M125 102H142V68H626M125 162H142V128H370V162H626M125 222H470V188H626" stroke={control} strokeWidth="3"/>
        <text x="420" y="251">{pick('Dead-time', '死区')}</text>
      </>;
      case 'draw.typical-circuits':return <>
        <path d="M44 34V235M616 34V235"/><text x="44" y="23">L</text><text x="616" y="23">N</text>
        {rows.map((r,i)=>group(i,<g transform={`translate(0 ${60+118*i})`}>
          <path d="M44 0H616M188 0V54H363V0"/>
          <Contact x={116} y={0} nc label={r[0].slice(0,3)}/>
          <Contact x={274} y={0} label={i?'SB3':'SB2'}/>
          <Contact x={274} y={54} label={`KM${i+1} 13–14`}/>
          <Contact x={422} y={0} nc label={`KM${2-i} 21–22`}/>
          <Unit x={546} y={0} label={`KM${i+1}`} width={68}/>
        </g>))}
      </>;
      case 'comp.start-devices':return <>
        <path d="M565 42V232M82 133V232"/><text x="587" y="51">S</text><text x="56" y="140">R</text>
        {group(0,<><path d="M82 52H565"/><Unit x={285} y={52} label={pick('K · Coil', 'K · 线圈')}/><text x="84" y="33">C / 5</text><text x="513" y="33">2</text></>)}
        {[1,2].map(i=>group(i,<g transform={`translate(0 ${i===1?133:224})`}>
          <path d="M82 0H208M208 -19V19M218 -19V19M218 0H565"/>
          <text x="213" y="-28">{i===1?pick('Start cap', '启动电容'):pick('Run cap', '运行电容')}</text>
          {i===1 && <Contact x={423} y={0} nc label="K 1–2"/>}
        </g>))}
      </>;
      case 'safe.earthing-systems':return rows.map((r,i)=>group(i,<g transform={`translate(0 ${44+i*86})`}>
        <text x="74" y="5">{r[0]}</text>
        {i===0?<path d="M143 0H584"/>:i===1?<path d="M143 -15H584M143 15H584"/>:
          <><path d="M143 0H364V-15H584M364 0V15H584"/><circle cx="364" r="3" fill={ink}/><text x="364" y="-29">{pick('MEN link', '指定分界')}</text></>}
        {i!==1 && <text x="202" y="-12">PEN</text>}
        {i===0?<text x="611" y="5">PEN</text>:<><text x="611" y="-10">N</text><text x="611" y="20">PE</text></>}
      </g>));
      case 'mind.cross-verify':return rows.map((_,i)=>group(i,<g transform={`translate(0 ${45+i*87})`}>
        <path d="M177 -19H240V-9H283M177 19H240V9H283M409 0H480"/>
        <Unit x={99} y={-19} width={156} label={zh?['P → Tdew / Tbub','质量流量 ṁ','实测冷量 Qc'][i]:['P → Tdew / Tbub','Mass flow ṁ','Cooling Qc'][i]}/>
        <Unit x={99} y={19} width={156} label={zh?['同点管温','回供温差 ΔT','机组输入 P'][i]:['Pipe probe','Water ΔT','Input kW'][i]}/>
        <Unit x={346} y={0} width={126} label={zh?['按相态相减','ṁ × cp × ΔT','Qc + P − 损耗'][i]:['Subtract by phase','ṁ × cp × ΔT','Qc + P − loss'][i]}/>
        <Way x={283} y={-9}/><Way x={283} y={9}/><Way x={480} y={0}/><Unit x={556} y={0} width={152} label={zh?['SH / SC','水侧冷量 Qc','比对独立排热'][i]:['SH / SC','Water duty Qc','Compare rejection'][i]}/>
      </g>));
      case 'bas.fcu':case 'draw.hvac-schematic':return <>
        {rows.map((r,i)=>group(i,<g transform={`translate(0 ${39+i*63})`}>
          <text x="36" y="5">{r[0]}</text><path d="M57 0H596"/>
          {r.length===4?<><Unit x={147} y={0} label={r[1]}/><Unit x={311} y={0} label={r[2]} width={126}/>
            <Unit x={487} y={0} label={r[3]} width={138}/><text x="616" y="5">N</text></>:
            <Unit x={530} y={0} label={r[1]} width={132}/>}
        </g>))}
      </>;
      case 'safety':case 'mind.half-split-search':return <>
        <path d="M35 62H625V87H35V149H625"/>
        {rows.slice(0,2).map((r,i)=>group(i,<g transform={`translate(0 ${62+i*87})`}>
          {r.map((label,j)=><Unit key={label} x={99+j*154} y={0} label={label} width={120}/>)}
          {[170,326,480].map(x=><Way key={x} x={x} y={0}/>)}
        </g>))}
        {group(2,id==='safety'?<><path d="M66 227H438"/><Contact nc x={212} y={227} label="KM1 21–22"/><Unit x={515} y={227} label={pick('Heater enable', '加热许可')} width={154}/></>:
          <><path d="M625 149V176H35V233H590"/><Unit x={274} y={233} label={pick('KM Coil', 'KM 线圈')}/>
            <text x="192" y="220">A1</text><text x="361" y="220">A2</text><Unit x={542} y={233} label={pick('Control COM', '控制公共端')} width={130}/></>)}
      </>;
      default:return <>
        {rows.map((r,i)=>group(i,<g transform={`translate(0 ${(i+.5)*260/rows.length})`}>
          <path d="M94 0H566" strokeDasharray={id==='bas.vrf'&&i>1?'7 4':undefined}/>
          {r.map((label,j)=>{
            const x=94+j*472/(r.length-1);
            return <g key={label}><Unit x={x} y={0} width={132} label={label}/>{j>0 && <Way x={x-66} y={0}/>}</g>;
          })}
        </g>))}
        {id==='inv.architecture' && <path d="M632 65H645V130H14V195H28M19 190L28 195L19 200"/>}
      </>;
    }
  }
  return <Print title={title} note={note} tools={rows.map((r,i)=>
    <button key={r.join()} type="button" aria-pressed={i===row} onClick={()=>select(i)}>{r[0]} · {r.at(-1)}</button>)}>
    {plate()}
  </Print>;
}
export function drawingFor(id:string, text:string) {
  if (!/[─│┬┌═►←↑╭]/.test(text)) return null;
  switch(id) {
    case 'draw.control-circuit': case 'draw.wiring-diagram': return <Latch/>;
    case 'inv.ipm': case 'inv.rectifier': return <Bridge ipm={id==='inv.ipm'}/>;
    case 'inv.pfc': return text.includes('波形')||text.includes('waveform')?<PowerFactor/>:<Boost precharge={false}/>;
    case 'inv.dc-bus': return <Boost precharge/>;
    case 'inv.eev': case 'motor.nameplate': return <Terminals eev={id==='inv.eev'}/>;
    case 'ref.ph-cycle': return <InlineCycle/>;
    case 'comp.csr': return <CsrPlate/>;
    default: {
      const key=id==='draw.hvac-schematic'&&text.includes('HPS')?'safety':
        id==='draw.typical-circuits'&&text.includes('KM3')?'star':id;
      return tracks[key]?<FunctionalPlate id={key}/>:null;
    }
  }
}
function CsrPlate() {
  const { pick } = useLanguage();
  return <Print title={pick('Single-Phase Compressor · Winding Resistance', '单相压缩机 · 绕组电阻')} note={pick('There is no third winding between R and S. After LOTO, isolating leads, and discharging caps: R_RS = R_CR + R_CS.', '端子 R 与 S 之间没有第三条绕组。断电、隔离外围及确认放电后，理想关系 RRS = RCR + RCS。')}>
    <path d="M330 57H163V94m0 80v37M330 57H497V94m0 80v37"/>
    {[163,497].map(x=><path key={x} d={`M${x} 94${'a10 10 0 0 1 0 20'.repeat(4)}`}/>)}
    <Pin x={330} y={57} label="C"/><Pin x={163} y={211} label="R" below/><Pin x={497} y={211} label="S" below/>
    <text x="238" y="138">{pick('Run winding', '运行绕组')}</text><text x="422" y="138">{pick('Start winding', '启动绕组')}</text>
  </Print>;
}
