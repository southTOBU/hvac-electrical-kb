import { useId } from 'react';
import type { WaterState } from '../engines/plant';
import { useLanguage } from '../language';
import { SchematicTarget } from './SchematicTarget';

const red='var(--lamp-alarm)',blue='var(--gauge-low)',gold='var(--lcd)',green='var(--lamp-ok)';
const steel='var(--diag-wire)',ink='var(--slate)',white='var(--slate-ink)';
const range=(n:number)=>Array.from({length:n},(_,i)=>i);
const fmt=(n:number|null,d=1)=>n===null?'—':n.toFixed(d);

function Metals({prefix}:{prefix:string}) {
  return <defs>
    {[['steel',steel,white],['brass',gold,'var(--lamp-warn)'],['body',blue,steel]].map(([id,mid,light])=>
      <linearGradient id={prefix+id} x1="0" x2="0" y1="0" y2="1" key={id}>
        <stop stopColor={mid} stopOpacity=".45"/><stop offset=".12" stopColor={light}/>
        <stop offset=".28" stopColor={mid}/><stop offset=".65" stopColor={mid} stopOpacity=".55"/>
        <stop offset=".94" stopColor={mid} stopOpacity=".24"/><stop offset="1" stopColor={mid}/>
      </linearGradient>)}
  </defs>;
}

function Pipe({d,color,rate=1,size=12}:{d:string;color:string;rate?:number;size?:number}) {
  return <g strokeLinejoin="round" fill="none">
    <path d={d} stroke={ink} strokeWidth={size+4}/>
    <path d={d} stroke={rate?color:steel} strokeWidth={size} opacity=".72"/>
    <path d={d} stroke={ink} strokeWidth={size-3} opacity=".6"/>
    <path d={d} stroke={color} strokeWidth={size-5} opacity={rate?.48:.08}/>
    {rate>0 && <path d={d} stroke={white} strokeWidth="2.5" strokeLinecap="round" strokeDasharray="7 25"
      className="lab-flow" style={{animationDuration:`${1.05/rate}s`}}/>}
  </g>;
}

function Exchanger({prefix,hot,flow,scale=0}:{prefix:string;hot:boolean;flow:number;scale?:number}) {
  const color=hot?red:blue;
  return <g>
    <rect x="0" y="0" width="288" height="90" rx="32" fill={ink}/>
    <rect x="0" y="0" width="288" height="90" rx="32" fill={`url(#${prefix}steel)`} stroke={steel}/>
    <rect x="31" y="9" width="221" height="72" rx="3" fill={ink} stroke={white}/>
    <rect x="32" y="10" width="219" height="70" fill={color} opacity=".16"/>
    <path d="M33 68Q85 61 140 68T251 68V80H33Z" fill={hot?gold:blue} opacity=".32"/>
    {[25,258].map(x=><g key={x}>
      <rect x={x-5} y="-4" width="11" height="98" rx="1" stroke={steel} fill={`url(#${prefix}steel)`}/>
      {[3,23,45,67,87].map(y=><circle key={y} cx={x} cy={y} r="2.8" fill={ink} stroke={white}/>)}
    </g>)}
    {[18,31,44,57,70].map((y,i)=><g key={y}>
      <rect x="33" y={y-4} width="217" height="8" rx="2" fill={hot?'var(--diag-amber)':steel}/>
      <path d={`M33 ${y}H250`} stroke={ink} strokeWidth="5"/>
      <path d={`M33 ${y}H250`} stroke={hot?gold:blue} strokeWidth="4" opacity=".68"/>
      {flow>0 && <path d={i<2?`M33 ${y}H250`:`M250 ${y}H33`} className="lab-flow"
        stroke={white} strokeDasharray="5 27" strokeWidth="1.7" style={{animationDuration:`${1.1/flow}s`}}/>}
      {scale>0 && <path d={`M33 ${y}H250`} stroke="var(--lamp-warn)" strokeWidth={scale/10} strokeDasharray="4 3 12 2 8 1" opacity=".76"/>}
    </g>)}
    {[70,113,156,199].map((x,i)=><path key={x} d={`M${x} ${i%2?10:26}v54`} stroke={steel} strokeWidth="4"/>)}
    <path d="M261 45H287" stroke={ink} strokeWidth="3"/>
    {[42,221].map(x=><path key={x} d={`M${x} 90v7h-6v4h32v-4h-6v-7`} fill={steel}/>)}
  </g>;
}

function Screw({prefix,on}:{prefix:string;on:boolean}) {
  return <g>
    <path d="M35 72V89H26V95H80V89H71V72M154 72V89H144V95H197V89H188V72" fill={steel}/>
    <rect x="0" y="5" width="208" height="76" rx="20" fill={ink}/>
    <rect x="0" y="5" width="208" height="76" rx="20" fill={`url(#${prefix}body)`} stroke={steel}/>
    {range(10).map(i=><path key={i} d={`M${18+i*7} 5v76`} stroke={ink} strokeWidth="4" opacity=".65"/>)}
    <path d="M9 30H77V55H9Z" fill={ink} stroke={steel}/>
    <text x="43" y="47" fontSize="14" fill={white} textAnchor="middle">M · 3~</text>
    <rect x="22" y="-15" width="47" height="18" rx="2" fill={steel}/>
    <rect x="19" y="-18" width="53" height="5" rx="1" fill={white}/>
    <rect x="93" y="11" width="100" height="64" rx="7" fill={ink} stroke={steel}/>
    {[16,44].map((y,i)=><g key={y}>
      <rect x="99" y={y} width="88" height="25" rx="7" fill={`url(#${prefix}steel)`}/>
      {range(7).map(n=><path key={n} d={`M${101+n*12} ${y+(i?25:0)}l11 ${i?-25:25}`} stroke={ink} strokeWidth="5" opacity=".72"/>)}
      {on && <path d={`M100 ${y+12}h85`} stroke={white} opacity=".55" strokeWidth="18" className="lab-flow" strokeDasharray="2 30"/>}
    </g>)}
    <circle cx="182" cy="4" r="5" fill={on?green:red} stroke={ink} strokeWidth="1.5"/>
  </g>;
}

export type Site='comp'|'cond'|'evap'|'eev';
export function PlantDrawing({state:s,focus,select,scale,tower,load}:{
  state:WaterState;focus:Site;select:(id:Site)=>void;scale:number;tower:number;load:number;
}) {
  const { zh, pick } = useLanguage();
  const prefix=useId();
  const speed=s.trip?0:load/100;
  const parts:[Site,string,string,number,number,number,number][]=[
    ['comp','螺杆压缩机','screw compressor',22,135,226,138],['cond','冷凝器','condenser',282,43,309,126],
    ['evap','蒸发器','evaporator',282,263,309,126],['eev','电子膨胀阀','EEV',389,178,143,74],
  ];
  return <svg viewBox="0 0 720 424" className="lab-plate" aria-label={pick('Water-cooled screw chiller dual water & refrigerant flow — select four parts', '水冷螺杆机组双水路与冷媒流向，可选择四个部件')}>
    <title>{pick('Compression, condensation, metering, evaporation. Red = high pressure, blue = low pressure.', '压缩、冷凝、节流、蒸发。橙红为高压侧，蓝色为低压侧。')}</title>
    <Metals prefix={prefix}/>
    <Pipe d="M161 170V107Q161 93 175 93H302" color={red} rate={speed} size={15}/>
    <Pipe d="M430 136V214" color={gold} rate={speed}/>
    <Pipe d="M430 214V282" color={blue} rate={speed}/>
    <Pipe d="M305 326H109Q94 326 94 311V236" color={blue} rate={speed} size={19}/>
    <g className="lab-svg-label">
      <text x="28" y="61" fill={red}>{pick('Disch · HP', '排气 · 高压')}</text>
      <text x="28" y="97" fill={red} className="lab-svg-num">{fmt(s.high,2)}</text>
      <text x="28" y="119">barG</text>
      <text x="28" y="364" fill={blue}>{pick('Suction · LP', '吸气 · 低压')}</text>
      <text x="28" y="394" fill={blue} className="lab-svg-num">{fmt(s.low,2)}</text>
      <text x="106" y="393">barG</text>
      <text x="291" y="28">{pick('Condenser', '冷凝器')}</text>
      <text x="579" y="28" textAnchor="end" fill={red}>{pick(`Sat ${fmt(s.cond)} °C`, `饱和 ${fmt(s.cond)} °C`)}</text>
      <text x="291" y="408">{pick('Evaporator', '蒸发器')}</text>
      <text x="579" y="408" textAnchor="end" fill={blue}>{pick(`Sat ${fmt(s.evap)} °C`, `饱和 ${fmt(s.evap)} °C`)}</text>
      <text x="171" y="293" textAnchor="middle">{pick('Screw comp', '螺杆压缩机')}</text>
      <text x="491" y="213" textAnchor="middle">{pick('Metering', '膨胀阀')}</text>
      <text x="490" y="235" textAnchor="middle" fill={steel}>EEV</text>
    </g>
    <path d="M226 84l15 9-15 9M182 316l-15 10 15 10M421 253l9 11 9-11" stroke={white} opacity={speed?1:.2} strokeWidth="3" fill="none"/>
    <g transform="translate(31 161)"><Screw prefix={prefix} on={!s.trip}/></g>
    <g transform="translate(430 214)">
      <path d="M-19-19H19L-19 19H19Z" stroke={white} fill={`url(#${prefix}brass)`} strokeWidth="2"/>
      <path d="M0 0H-28" stroke={steel} strokeWidth="6"/>
      <rect x="-33" y="-15" width="14" height="30" rx="2" fill={`url(#${prefix}steel)`}/>
    </g>
    {[true,false].map(hot=>{
      const rate=hot?s.hotFlow/12:s.coldFlow/10;
      return <g key={String(hot)} transform={`translate(291 ${hot?56:277})`}>
        <Pipe d="M282 23H407" color={hot?red:blue} rate={rate}/>
        <Pipe d="M407 68H282" color={hot?gold:'var(--pt-on-slate)'} rate={rate}/>
        <path d="M331 16l12 7-12 7M343 61l-12 7 12 7" stroke={white} fill="none" strokeWidth="2" opacity={rate?1:0}/>
        <Exchanger prefix={prefix} hot={hot} flow={rate} scale={hot?scale:0}/>
        <g textAnchor="end" fontSize="17">
          <text x="407" y="6" fill={hot?red:blue}>{pick('Out', '出')} {fmt(hot?s.hotOut:s.coldOut)}°</text>
          <text x="407" y="96" fill={white}>{pick('In', '入')} {fmt(hot?tower:12)}°</text>
          <text x="407" y={hot?122:-18} fill={steel}>{hot?pick('Condenser water', '冷却水'):pick('Chilled water', '冷冻水')}</text>
        </g>
      </g>;
    })}
    {parts.map(([id,nameZh,nameEn,x,y,width,height])=><SchematicTarget key={id} aria-label={zh ? `检查${nameZh}` : `Inspect ${nameEn}`} aria-pressed={focus===id}
      onClick={()=>select(id)} className="lab-hotspot">
      <rect x={x} y={y} width={width} height={height} rx="9" stroke={blue} strokeDasharray="6 4" strokeWidth="2" fill="transparent"/>
    </SchematicTarget>)}
  </svg>;
}

export function ValveDrawing({travel,drive,outlet,spring,lost}:{travel:number;drive:number;outlet:number;spring:number;lost:boolean}) {
  const { pick } = useLanguage();
  const prefix=useId();
  const lift=travel*.33;
  return <svg viewBox="0 0 650 392" className="lab-plate" role="img" aria-label={pick('TXV bulb & diaphragm force balance', '感温包和膜片受力，阀针位置随开启压差移动')}>
    <title>{pick('Externally equalized TXV cutaway — opening force acts downward', '外平衡膨胀阀剖面，开启力向下')}</title>
    <Metals prefix={prefix}/>
    <Pipe d="M27 195H284" color={gold} rate={travel/100} size={24}/>
    <Pipe d="M339 258H620" color={blue} rate={travel/100} size={26}/>
    <path d="M253 150H367V297L341 325H280L253 297Z" fill={`url(#${prefix}brass)`} stroke={gold} strokeWidth="2"/>
    <path d="M253 183H353V205H322V228H345V245H368V271H339V304H282V229H298V206H253Z" fill={ink}/>
    <Pipe d="M255 195H310V214" color={gold} rate={travel/100} size={15}/>
    <Pipe d="M332 244V258H364" color={blue} rate={travel/100}/>
    <path d="M202 140Q205 68 310 68T418 140L387 157H233Z" stroke={white} strokeWidth="2" fill={`url(#${prefix}steel)`}/>
    <path d={`M219 130Q229 80 310 80T401 130Q310 ${130+lift*2} 219 130Z`} fill={lost?steel:gold} fillOpacity=".55"/>
    <path d={`M203 130 Q310 ${130+lift*2} 417 130`} stroke={white} strokeWidth="5" fill="none"/>
    <path d={`M310 ${133+lift}V${233+lift}`} stroke={white} strokeWidth="6"/>
    <path d={`M291 ${236+lift}l19 -26 19 26Z`} stroke={white} fill={steel}/>
    <path d="M279 219h22m18 0h22" stroke={gold} strokeWidth="9"/>
    <path d={`M310 ${237+lift} ${range(11).map(i=>`L${i%2?330:290} ${241+lift+(60-lift)*i/10}`).join(' ')}L310 305`} fill="none" stroke={white} strokeWidth="3"/>
    <path d="M310 69V30H572V67" fill="none" stroke={lost?steel:gold} strokeWidth="5"/>
    <rect x="510" y="58" width="112" height="28" rx="14" fill={`url(#${prefix}brass)`}/>
    <path d="M451 105H627" stroke={blue} strokeWidth="21"/>
    <path d="M571 114V157H398L368 142" stroke={blue} fill="none" strokeWidth="4"/>
    <path d="M310 90v30m-9-10 9 10 9-10" stroke={ink} fill="none" strokeWidth="4" opacity={lost?0:1}/>
    <g fontSize="18" fill={white}>
      <text x="28" y="51">{pick('Bulb · Open ↓', '感温包 · 开启 ↓')}</text><text x="28" y="83" fill={gold} fontSize="23">{fmt(drive,2)} barG</text>
      <text x="28" y="164" fill={gold}>{pick('Liquid inlet', '高压液入口')}</text>
      <text x="28" y="286">{pick('Spring · Close ↑', '弹簧 · 关闭 ↑')}</text><text x="28" y="316" fill={white} fontSize="23">{fmt(spring,2)} bar</text>
      <text x="620" y="186" fill={blue} textAnchor="end">{pick(`Ext eq ↑ ${fmt(outlet,2)} barG`, `外平衡 ↑ ${fmt(outlet,2)} barG`)}</text>
      <text x="620" y="298" fill={blue} textAnchor="end">{pick('To evaporator', '节流后至蒸发器')}</text>
      <text x="310" y="365" textAnchor="middle">{pick(`Valve stroke ${travel.toFixed(0)} %`, `相对阀程 ${travel.toFixed(0)} %`)}</text>
    </g>
  </svg>;
}
