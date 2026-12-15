import { useId, useState } from 'react';
import { useLanguage } from '../language';
import { SchematicTarget } from './SchematicTarget';
import '../styles/section-plate.css';

type Props = {slug:'centrifugal'|'screw'};
type Cut = {id:string;stage:number};
type Coordinate = [number, number];
const cold='var(--gauge-low)', hot='var(--lamp-alarm)', gas='var(--lcd)';
const metal='var(--diag-wire)', edge='var(--slate-ink)', dark='var(--slate)', shadow='var(--slate-2)';
const at=(id:string,name:string)=>`url(#${id}-${name})`;
const repeat=(n:number)=>Array.from({length:n},(_,i)=>i);
const radialPins:Coordinate[]=[[94,168],[218,131],[259,52],[452,46]];
const screwPins:Coordinate[]=[[98,71],[198,150],[352,221],[439,335]];

function Engraving({id}:{id:string}) {
  return <defs>
    <pattern id={`${id}-cut`} patternUnits="userSpaceOnUse" width="8" height="8" patternTransform="rotate(38)">
      <rect width="8" height="8" fill={shadow}/>
      <path d="M0 0V8" stroke={metal} strokeWidth="2" opacity=".48"/>
    </pattern>
    <linearGradient id={`${id}-shaft`} x2="0" y2="1">
      <stop stopColor={shadow}/><stop offset=".2" stopColor={metal}/><stop offset=".34" stopColor={edge}/>
      <stop offset=".55" stopColor={metal}/><stop offset=".88" stopColor={shadow}/><stop offset="1" stopColor={metal}/>
    </linearGradient>
    <linearGradient id={`${id}-rotor`} x2="0" y2="1">
      <stop stopColor={shadow}/><stop offset=".22" stopColor={metal}/><stop offset=".38" stopColor={edge}/>
      <stop offset=".55" stopColor={metal}/><stop offset="1" stopColor={shadow}/>
    </linearGradient>
    <linearGradient id={`${id}-face`} x1="0" y1="0" x2="1" y2=".4">
      <stop stopColor={metal}/><stop offset=".53" stopColor={shadow}/><stop offset="1" stopColor={dark}/>
    </linearGradient>
  </defs>;
}

function Trace({d,colour,active}:{d:string;colour:string;active:boolean}) {
  return <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={colour} strokeWidth={active?12:6} opacity={active?.32:.14}/>
    <path d={d} stroke={colour} strokeWidth={active?3.5:2} strokeDasharray="12 14" className="section-flow"/>
  </g>;
}

function Bearing({id,x,y}:{id:string;x:number;y:number}) {
  return <g transform={`translate(${x} ${y})`} stroke={metal} fill={at(id,'cut')}>
    {[-1,1].map(s=><g key={s} transform={`scale(1 ${s})`}>
      <path d="M-14 17H14V23H-14ZM-14 36H14V42H-14Z"/>
      <circle cy="29.5" r="6" fill={at(id,'shaft')}/>
    </g>)}
  </g>;
}

function Wheel({id,stage}:Cut) {
  const {pick}=useLanguage();
  const cut=at(id,'cut');
  return <>
    <g fill={cut} stroke={metal} strokeWidth="1.5">
      <path d="M24 115H143Q198 115 198 61V26H238V75Q238 149 153 149H24Z"/>
      <path d="M24 273H153Q238 273 238 347V395H198V361Q198 307 143 307H24Z"/>
      <path d="M275 16H331V86H313V71H287V108H275Z M275 314H287V351H313V336H331V402H275Z"/>
      <path d="M238 26V16H254V26ZM238 395V405H254V395Z"/>
      <path d="M330 15H477V28H330ZM330 69H477V82H330Z M471 7H483V28H471Z M471 69H483V90H471Z"/>
      <path d="M12 101H29V149H12Z M12 273H29V321H12Z"/>
      <path d="M301 95H346V150H441V168H335V145H301Z M301 327H346V272H441V254H335V277H301Z"/>
      <path d="M428 119H456V168H428Z M428 254H456V303H428Z"/>
    </g>
    <path d="M23 149H153Q238 149 238 75V33L278 33 278 121Q278 198 141 198H23Z" fill={cold} opacity={stage===0?.25:.07}/>
    <path d="M234 83V34H288V83Z M234 339H288V391H234Z" fill={gas} opacity={stage===2?.42:.1}/>
    <path d="M259 35Q282 5 326 29H476V68H327Q295 91 269 66Z" fill={hot} opacity={stage===3?.34:.09}/>
    <path d="M288 24C307 8 341 25 352 28H468 M288 68Q312 90 346 69H468" stroke={edge} strokeWidth="2" fill="none"/>
    <rect x="141" y="195" width="322" height="32" rx="2" fill={at(id,'shaft')} stroke={metal}/>
    <Bearing id={id} x={358} y={211}/><Bearing id={id} x={409} y={211}/>
    <path d="M34 211H477" stroke={edge} strokeDasharray="24 4 3 4" strokeWidth="1"/>
    {[-1,1].map(s=><g key={s} transform={`translate(0 211) scale(1 ${s})`}>
      <path d="M114 0Q130 -18 147 -18C240 -18 268 -52 268 -127H300V-21L281 -16H140Z" stroke={edge} fill={at(id,'face')}/>
      <path d="M152 -22Q256 -30 263 -127H246Q233 -61 162 -55Z" stroke={stage===1?gas:metal} strokeWidth="2" fill={stage===1?gas:metal} fillOpacity={stage===1?.45:.21}/>
      <path d="M168 -27Q230 -35 250 -99" stroke={edge} fill="none"/>
      <path d="M142 -19V-3H155V-19 M277 -101H292V-44" fill="none" stroke={metal}/>
      <path d="M48 -55H116L150 -38H85Z" stroke={metal} fill={at(id,'face')}/>
      <path d="M82 -55V-81H95V-55" fill={cut} stroke={metal}/>
    </g>)}
    <Trace d="M12 165H170" colour={cold} active={stage===0}/>
    <Trace d="M170 165Q246 165 256 77" colour={gas} active={stage===1}/>
    <Trace d="M256 77V53Q256 45 273 45" colour={gas} active={stage===2}/>
    <Trace d="M273 45Q313 39 340 48H469" colour={hot} active={stage===3}/>
    <Trace d="M12 257H170" colour={cold} active={stage===0}/>
    <Trace d="M170 257Q246 257 256 345" colour={gas} active={stage===1}/>
    <Trace d="M256 345V372" colour={gas} active={stage===2}/>
    <path d="M43 157l13 8-13 8z M43 249l13 8-13 8z" fill={cold}/>
    <path d="M247 103l10-15 6 17z M247 319l10 15 6-17z" fill={gas}/>
    <path d="M388 40l14 8-14 8z" fill={hot}/>
    <g transform="translate(596 187)">
      <circle r="102" fill={cut} stroke={metal}/>
      <circle r="92" fill={shadow} stroke={edge}/>
      <circle r="80" stroke={stage===2?gas:metal} strokeOpacity={stage===2?.4:.15} strokeWidth="20" fill="none"/>
      <circle r="67" stroke={metal} fill={dark}/>
      <g className="section-spin">
        {repeat(12).map(k=><g key={k*30} transform={`rotate(${k*30})`}>
          <path d="M-5 -25Q-7 -51 -49 -45Q-14 -53 2 -25Z" stroke={stage===1?gas:edge} fill={metal} strokeWidth="1.3"/>
          <path d="M2 -47Q-7 -59 -23 -63" stroke={metal} strokeWidth="2.2" fill="none"/>
        </g>)}
      </g>
      <circle r="25" fill={dark} stroke={stage===0?cold:metal} strokeWidth="2"/>
      <circle r="13" fill={at(id,'shaft')} stroke={edge}/>
      <circle r="4" fill={dark}/>
      <path d="M-78 0A78 78 0 0 1 0 -78" stroke={edge} fill="none" strokeDasharray="4 4"/>
      <path d="M-4 -84L8 -78 -4 -72Z" fill={edge}/>
    </g>
    <g className="section-label">
      <text x="596" y="55">{pick('Axial view','沿轴观察')}</text>
      <text x="596" y="327">{pick('Impeller','旋转叶轮')}</text>
      <text x="596" y="369">{pick('Diffuser','静止扩压器')}</text>
      <path d="M528 321H503V266L549 230 M528 363H490V280L516 210" fill="none" stroke={metal}/>
      <text x="111" y="76">{pick('Inlet','轴向吸气')}</text>
      <text x="111" y="369">{pick('IGV','进口导叶')}</text>
      <path d="M112 345V335L93 287" stroke={metal} fill="none"/>
      <text x="390" y="378">{pick('Shaft','传动轴')}</text>
      <path d="M390 353L382 337V216" stroke={metal} fill="none"/>
    </g>
  </>;
}

function Flutes({id,male}:{id:string;male:boolean}) {
  const part=male?'male':'female';
  const y=male?154:248;
  const half=male?53:50;
  return <g transform={`translate(0 ${y})`}>
    <rect x="14" y="-16" width="474" height="32" fill={at(id,'shaft')} stroke={metal}/>
    <Bearing id={id} x={52} y={0}/><Bearing id={id} x={461} y={0}/>
    <clipPath id={`${id}-${part}`}><rect x="99" y={-half} width="309" height={2*half} rx="5"/></clipPath>
    <rect x="99" y={-half} width="309" height={2*half} rx="5" fill={at(id,'face')} stroke={edge}/>
    <g clipPath={at(id,part)}>
      <g transform={male?'translate(0 0)':'translate(510 0) scale(-1 1)'}>
        <g className={male?'section-male':'section-female'}>
          {repeat(11).map(i=><g key={i*76} transform={`translate(${i*76-105} 0)`}>
            <path d={male?'M-41 -54C5 -30 11 14 70 55L116 55C60 18 55 -27 12 -54Z':'M-27 -55C16 -22 27 24 73 55H105C55 20 48 -23 4 -55Z'}
              fill={at(id,'rotor')} stroke={dark} strokeWidth="2"/>
            <path d={male?'M-38 -54C6 -30 12 14 72 55':'M-24 -55C17 -22 29 24 75 55'} stroke={edge} strokeWidth="1.7" fill="none"/>
            <path d={male?'M4 -54C48 -27 53 18 107 55':'M-1 -55C44 -23 50 20 100 55'} stroke={shadow} fill="none"/>
          </g>)}
        </g>
      </g>
    </g>
    <path d="M12 0H493" stroke={metal} strokeDasharray="24 4 3 4"/>
  </g>;
}

function lobe(count:number,offset:number) {
  return `${repeat(240).map(i=>{
    const a=2*Math.PI*i/240;
    const r=offset+8*Math.cos(count*a);
    return `${i?'L':'M'}${(Math.cos(a)*r).toFixed(2)} ${(Math.sin(a)*r).toFixed(2)}`;
  }).join('')}Z`;
}
const maleLobe=lobe(4,43),femaleLobe=lobe(6,49);

function Twin({id,stage}:Cut) {
  const {pick}=useLanguage();
  const cut=at(id,'cut');

  return <>
    <g fill={cut} stroke={metal} strokeWidth="1.5">
      <path d="M39 100V87H69V26H55V13H83V100Z M132 13H160V26H145V67H427V102H132Z"/>
      <path d="M39 100H86V108H70V201H38V197H31V109H39Z M430 101H486V110H477V197H486V209H430Z"/>
      <path d="M39 298H384V328H39Z M455 298H485V327H469V382H482V399H452V298Z M384 298H398V399H367V382H384Z"/>
      <path d="M31 205H83V298H31Z M430 208H486V298H430Z"/>
    </g>
    <path d="M83 14H132V104H83Z" fill={cold} opacity={stage===0?.3:.12}/>
    <path d="M398 290H452V395H398Z" fill={hot} opacity={stage===3?.35:.08}/>
    <Flutes id={id} male={false}/><Flutes id={id} male/>
    <path d="M71 111V296 M429 111V294" stroke={edge} strokeWidth="2"/>
    <path d="M40 197H84V207H40Z M439 197H485V207H439Z" fill={at(id,'shaft')}/>
    <Trace d="M108 16V92Q107 116 134 127" colour={cold} active={stage===0}/>
    <Trace d="M394 265Q426 271 426 298V394" colour={hot} active={stage===3}/>
    <path d="M100 44l8 14 8-14z" fill={cold}/>
    <path d="M418 377l8 14 8-14z" fill={hot}/>
    <path d="M125 111Q171 146 215 198L177 198Q131 151 111 117Z" fill={cold} fillOpacity={stage===1?.8:.14} stroke={cold} strokeWidth={stage===1?3:1}/>
    <path d="M302 203Q286 227 267 239L293 239Q316 217 326 203Z" stroke={gas} fill={gas} fillOpacity={stage===2?.85:.2}/>
    <path d="M373 208Q357 229 327 243L351 243Q381 223 390 208Z" stroke={hot} fill={hot} fillOpacity={stage===3?.88:.25}/>
    <path d="M173 199H352" stroke={dark} strokeWidth="10" strokeOpacity=".7"/>
    <Trace d="M176 199H361" colour={gas} active={stage===2}/>
    <path d="M350 192l13 7-13 7z" fill={gas}/>
    <g transform="translate(605 195)">
      <path d="M-67 67V-52A67 67 0 0 1 67 -52V67A67 67 0 0 1 -67 67Z" fill={cut} stroke={metal}/>
      <circle cy="-48" r="57" fill={dark} stroke={metal}/>
      <circle cy="48" r="62" fill={dark} stroke={metal}/>
      {[-48,48].map(y=><g key={y} transform={`translate(0 ${y})`}>
        <path className={y<0?'section-top':'section-bottom'} d={y<0?maleLobe:femaleLobe} fill={at(id,'face')} stroke={edge} strokeWidth="2"/>
        <circle r="19" fill={at(id,'shaft')} stroke={edge}/>
        <circle r="13" fill={dark} stroke={metal}/>
        <path d="M-23 0H23 M0 -23V23" stroke={metal} strokeDasharray="5 3"/>
      </g>)}
      <path d="M-39 -100Q-13 -124 30 -107 M-39 108Q-13 132 30 115" fill="none" stroke={edge} strokeWidth="2"/>
      <path d="M28 -114l9 12-16-1z M27 108l10 2-14 12z" fill={edge}/>
    </g>
    <g className="section-label">
      <text x="268" y="42">{pick('Suction','吸气端')}</text>
      <text x="240" y="377">{pick('Discharge','排气端')}</text>
      <path d="M200 36H162 M310 371H370" stroke={metal}/>
      <text x="605" y="42">{pick('Male rotor','阳转子')}</text>
      <text x="605" y="369">{pick('Female rotor','阴转子')}</text>
    </g>
    <path d="M167 317H342" stroke={metal} strokeWidth="1"/>
    <path d="M332 312l12 5-12 5z" fill={metal}/>
  </>;
}

function Exercise({slug}:Props) {
  const radial=slug==='centrifugal';
  const {pick}=useLanguage();
  const [answer,mark]=useState<number|null>(null);
  const options=radial?[
    pick('The stationary diffuser','静止扩压器'),
    pick('The rotating impeller','旋转叶轮'),
    pick('The discharge collector','排气集流室'),
  ]:[
    pick('The trapped pressure rises','腔内压力升高'),
    pick('Pressure stays at suction pressure','一直保持吸气压力'),
    pick('The gas mass must double','腔内质量必然加倍'),
  ];
  const correct=radial?1:0;
  return <details className="section-quiz">
    <summary>{pick('Check your reasoning','判断练习')}</summary>
    <p>{radial?pick('Which component transfers shaft work to the vapour?','哪个部件把轴功传给冷媒蒸气？'):
      pick('The ports are closed and the gas pocket shrinks. What happens under polytropic compression?','进排气口均未连通，封闭齿间容积变小。按多变压缩模型，接下来发生什么？')}</p>
    <div>{options.map((option,i)=><button key={option} type="button" data-choice={i}
      disabled={answer!==null} aria-pressed={answer===i} onClick={()=>mark(i)}>{option}</button>)}</div>
    {answer!==null && <>
      <output><b>{answer===correct?pick('Correct','判断正确'):pick('Review the mechanism','再看机理')} · {options[correct]}</b>
        {radial?pick('The impeller adds total enthalpy. A stationary adiabatic diffuser recovers static pressure as the flow slows.','叶轮输入轴功，使总焓升高。静止的绝热扩压器让流动减速，回收静压。'):
          pick('After isolation, the example holds mass constant. The rotor does work on the pocket until discharge opens.','本例封闭后工质质量保持不变，转子压缩气团做功，直到排气口打开。')}</output>
      <button type="button" data-reset onClick={()=>mark(null)}>{pick('Try again','重做')}</button>
    </>}
  </details>;
}

function Demonstrator({slug}:Props) {
  const {pick}=useLanguage();
  const radial=slug==='centrifugal';
  const [x,change]=useState(radial?90:50);
  const quantity=radial?(150**2-x**2)/2000:240*(100/x)**1.15;
  const amount=radial?x/150:x/100;
  return <div className="section-calc">
    <h4>{radial?pick('Diffusion example','扩压示例'):pick('Closed-pocket example','封闭压缩示例')}</h4>
    <label>
      <span>{radial?pick('Exit speed','出口速度'):pick('Volume remaining','剩余容积')} <b>{x} {radial?'m/s':'%'}</b></span>
      <input type="range" min={radial?40:25} max={radial?150:100} step="5" value={x} onChange={event=>change(Number(event.target.value))}/>
    </label>
    <svg viewBox="0 0 300 60" aria-hidden="true">
      {radial?<g>
        <path d={`M6 24H62L230 ${30-6/amount}H292M6 36H62L230 ${30+6/amount}H292`} fill="none" stroke={metal} strokeWidth="2"/>
        <path d="M12 30h94" stroke={cold} strokeWidth="3"/>
        <path d="M105 25l10 5-10 5z" fill={cold}/>
        <g transform={`translate(${169+100*amount} 30)`}>
          <path d={`M${-100*amount} 0H0`} stroke={gas} strokeWidth="3"/>
          <path d="M0 -5l10 5-10 5z" fill={gas}/>
        </g>
      </g>:<g>
        <rect x="5" y="8" width="290" height="44" fill={shadow} stroke={metal}/>
        <rect x="6" y="9" width={288*amount} height="42" fill={gas} opacity=".28"/>
        {repeat(24).map(i=><circle key={i*3} cx={6+amount*(18+i%8*36)} cy={17+13*Math.floor(i/8)} r="2.8" fill={gas}/>)}
        <path d={`M${6+288*amount} 5v50`} stroke={edge} strokeWidth="3"/>
      </g>}
    </svg>
    <output><span>{radial?'Δh = (150² − c₂²) / 2000':'p₂ = 240 × (V₁/V₂)¹·¹⁵'}</span>
      <b>{radial?`${quantity.toFixed(2)} kJ/kg`:`${quantity.toFixed(1)} kPa(a)`}</b>
    </output>
    <p>{radial?pick('Adiabatic diffuser, inlet 150 m/s. The kinetic energy drop gives the static enthalpy rise. Pressure also requires fluid properties.',
      '绝热扩压，入口 150 m/s。动能减少量等于静焓增加量。求静压还需工质物性。'):
      pick('Idealised polytropic compression. Initial absolute pressure 240 kPa, exponent 1.15, no leakage. Valid only while the pocket is sealed.',
      '多变压缩示例。初始绝压 240 kPa，指数取 1.15，忽略泄漏。仅适用于封闭阶段。')}</p>
  </div>;
}

function Plate({slug}:Props) {
  const {pick}=useLanguage();
  const radial=slug==='centrifugal';
  const id=useId().replaceAll(':','');
  const [stage,choose]=useState(0);
  const [moving,toggle]=useState(true);
  const titles=radial?
    [pick('Inlet','吸气'),pick('Impeller','叶轮'),pick('Diffuser','扩压器'),pick('Collector','集流室')]:
    [pick('Fill','吸入'),pick('Seal','封闭'),pick('Compress','压缩'),pick('Discharge','排气')];
  const steps=radial?[
    pick('Low-pressure vapour enters along the shaft. The inlet guide vanes (IGV) turn the incoming flow before it reaches the impeller eye.',
      '低压蒸气沿轴向进入。图中的进口导叶改变来流方向，蒸气随后到达叶轮中心的入口。'),
    pick('The motor drives the impeller. Blades turn the vapour outwards, adding total enthalpy. Speed and static pressure can both rise in the wheel.',
      '电机带动叶轮做功，叶片使蒸气转向外缘，总焓升高。流速与静压都可能在叶轮内提高。'),
    pick('The expanding stationary passage slows the flow. Static pressure normally rises. Losses reduce total pressure even when static pressure recovers.',
      '蒸气进入固定扩压通道，流速降低，静压通常上升。流动有损失，即使静压回升，总压仍会下降。'),
    pick('The collector gathers flow around the diffuser, then feeds the discharge line. A high required pressure ratio at low flow can reduce surge margin.',
      '集流室汇集扩压器周向来流并送往排气管。小流量下要求过高的压比，会使喘振裕量减小。'),
  ]:[
    pick('The rotors unmesh at the suction end. A growing groove opens to the inlet and draws in low-pressure vapour.',
      '两根转子在吸气端逐步脱开，齿槽容积增大。它与吸气口相通，低压蒸气进入。'),
    pick('The trailing edge passes the suction port. Rotor flanks and casing enclose a pocket. Follow that same charge of vapour down the rotor.',
      '齿槽后缘越过吸气口，转子齿面和机壳围成封闭气腔。接下来沿转子追踪这团蒸气。'),
    pick('The meshing line advances. Available volume falls and pressure rises. Rotor clearances and oil sealing influence leakage on oil-injected designs.',
      '啮合线推进，封闭容积缩小，气压升高。在喷油式机型中，转子间隙和油膜密封会影响内泄漏。'),
    pick('The pocket meets the discharge port. A mismatch between pocket and discharge pressure costs energy. The built-in volume ratio depends on port timing.',
      '气腔与排气口连通。开口瞬间腔内压力与排气压力不匹配会造成额外损失。内建容积比取决于开口时机。'),
  ];
  const heading=radial?pick('Centrifugal compressor','离心压缩机剖面'):pick('Twin-screw compressor','双螺杆压缩机剖面');
  return <section className="section-plate" data-plate={slug} data-stage={stage} aria-label={heading}>
    <header><h3>{heading}</h3>
      <span>{pick('Principle view · site dimensions unverified','机理示意 · 尺寸与内部形状未经现场核实')}</span>
    </header>
    <div className="section-work">
      <div>
        <div className="section-stage" data-running={moving}>
          <div className="section-bar">
            <span>{pick('Section & end view','纵剖与端视')}</span>
            <button className="section-motion" type="button" aria-pressed={moving} onClick={()=>toggle(!moving)}>{moving?pick('Pause motion','暂停动画'):pick('Play motion','播放动画')}</button>
          </div>
          <svg className="section-cut" viewBox="0 0 720 420" aria-label={heading}>
            <title>{pick('Select a numbered stage to trace the vapour','点选数字，追踪冷媒蒸气的流动')}</title>
            <Engraving id={id}/>
            {radial?<Wheel id={id} stage={stage}/>:<Twin id={id} stage={stage}/>}
            {(radial?radialPins:screwPins).map(([x,y],i)=><SchematicTarget className="section-target"
              onClick={()=>choose(i)} key={x} transform={`translate(${x} ${y})`} aria-pressed={stage===i} aria-label={`${i+1} · ${titles[i]}`}>
              <circle r="32" fill="transparent"/>
              <circle r="20" fill={stage===i?edge:dark} stroke={edge} strokeWidth="2"/>
              <text x="0" y="8" fontSize="24" fontWeight="700" textAnchor="middle" fill={stage===i?dark:edge}>{i+1}</text>
            </SchematicTarget>)}
          </svg>
          <div className="section-legend">
            <span>{pick('Suction','吸气')}</span><span>{radial?pick('Energy transfer','做功与扩压'):pick('Compression','压缩')}</span><span>{pick('Discharge','排气')}</span>
          </div>
        </div>
        <div className="section-steps">
          {titles.map((label,i)=><button key={label} onClick={()=>choose(i)} aria-pressed={i===stage} type="button">
            <b>{i+1}</b>{label}
          </button>)}
        </div>
      </div>
      <div>
        <div className="section-caption" aria-live="polite">
          <h4>{stage+1} · {titles[stage]}</h4>
          <p>{steps[stage]}</p>
        </div>
        <button type="button" className="section-next" onClick={()=>choose((stage+1)%4)}>
          {stage===3?pick('Follow another cycle','从吸气重新看'):pick('Follow the vapour','跟随蒸气')} → {titles[(stage+1)%4]}
        </button>
        <Demonstrator slug={slug}/>
      </div>
    </div>
    <Exercise slug={slug}/>
  </section>;
}

export function SectionPlate({slug}:Props) {
  return <Plate key={slug} slug={slug}/>;
}
