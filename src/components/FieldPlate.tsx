import { useId } from 'react';
import { nodes, plant, points, voltage, type Job, type Leads, type Point } from '../engines/field';
import { FIELD_ENGINE_EN } from '../data/enUiPacks';
import { useLanguage } from '../language';
import { SchematicTarget } from './SchematicTarget';

export const layers = ['剖面', '控制回路', '热像', '冷媒', '声振'] as const;
export type Layer = typeof layers[number];
const LAYER_EN: Record<Layer, string> = { 剖面: 'Plant', 控制回路: 'Control', 热像: 'IR', 冷媒: 'Circuit', 声振: 'Sound' };
const stations: [Point, number, number, string, string][] = [
  ['filter', 149, 53, 'F1 滤网', 'F1 Filter'],
  ['coil', 291, 53, 'HX1 盘管', 'HX1 Coil'],
  ['clamp', 480, 53, 'M1 风机', 'M1 Fan'],
  ['hood', 639, 53, '送风口', 'Supply Air'],
  ['water', 183, 318, '水流量', 'Water Flow'],
  ['temp', 318, 318, '回 / 供', 'Ret / Sup'],
  ['refrigerant', 541, 318, 'CH-01', 'CH-01'],
];
const repeat = (n: number) => Array.from({ length: n }, (_, i) => i);
const wire = 'var(--ink)';
const face = 'var(--sheet)';
const dim = 'var(--ink-3)';
const blue = 'var(--cobalt)';
const red = 'var(--vermilion)';

function Control({ p, leads, pin, captured }: { p: ReturnType<typeof plant>; leads: Leads; pin: (n: number) => void; captured:boolean }) {
  const { pick } = useLanguage();
  const x = [54, 178, 302, 426, 550, 666, 54];
  const y = (i: number) => i === 6 ? 253 : 143;
  const line = (i: number, offset: number) => `M${x[i]} ${y(i)} C${x[i]} ${y(i)+98} ${offset} 246 ${offset} 332`;
  return <>
    <text x="32" y="31">T1 · 24 V AC / 50 Hz</text><text x="688" y="31" textAnchor="end">{pick(`Replay · ${leads.second} s`, `记录回放 · ${leads.second} s`)}</text>
    <g stroke={wire} fill="none" strokeWidth="2">
      <path d="M54 143H666" stroke={blue}/>
      <path d="M54 143V194 M54 213V253" strokeDasharray="4 3"/>
      <path d="M36 194H72M36 213H72"/>
      <path d="M95 133H137V153H95Z" fill={face}/><path d="M95 143H137"/>
      {[240,488].map(n => <g key={n} transform={`translate(${n} 143)`}>
        <rect x="-21" y="-26" width="42" height="45" fill={face} stroke="none"/>
        <path d="M-21 0H-16L18 -3M16 -7V0H21M0 -2V-23" />
        <circle cx="-16" r="3" fill={face}/><circle cx="16" r="3" fill={face}/>
      </g>)}
      <rect x="584" y="125" width="48" height="36" fill={face}/>
      <path d="M225 120H255M475 120H501" />
      <rect x="350" y="129" width="28" height="28" fill={face}/>
      <circle cx="364" cy="143" r="9"/><path d="M358 149l12 -12"/>
      <path d={line(leads.black, 310)} strokeWidth="3"/>
      <path d={line(leads.red, 410)} stroke={red} strokeWidth="3"/>
    </g>
    {['FU1', 'FR 95–96', 'XT2', 'SF 11–12', 'KM1'].map((s,i) =>
      <text key={s} x={116+123*i} y="83" textAnchor="middle">{s}</text>)}
    <text x="84" y="210">470 pF</text><text x="85" y="259">{pick('Spare', '备用')}</text>
    <text x="310" y="355" textAnchor="middle">COM</text><text x="410" y="355" textAnchor="middle" fill={red}>{leads.amps?'A':'V'}</text>
    {nodes.map((s,i) => <SchematicTarget key={s} aria-label={pick(`Terminal ${s}`, `端子 ${s}`)} onClick={() => pin(i)}
      className="fp-target" transform={`translate(${x[i]} ${y(i)})`}>
      <circle r="31" fill="transparent"/>
      <circle r="10" stroke={leads.red === i ? red : wire} strokeWidth="3" fill={leads.black === i ? wire : face}/>
      <text y={i === 6 ? 36 : -27} textAnchor="middle">{s}</text>
    </SchematicTarget>)}
    <text x="682" y="301" textAnchor="end">{nodes[leads.red]} {pick('to', '对')} {nodes[leads.black]} · {leads.loZ?'LoZ':'Hi-Z'}</text>
    <text x="682" y="335" textAnchor="end" fill={leads.amps?red:blue}>{leads.amps?pick('Wrong jack!', '插孔错误'):captured?`${voltage(p.chatter,leads).toFixed(2)} V AC`:pick('Ready to sample', '待取样')}</text>
  </>;
}

function Refrigerant({ p, captured }: { p: ReturnType<typeof plant>; captured:boolean }) {
  const { pick } = useLanguage();
  const { w } = p;
  return <>
    <g strokeWidth="5" fill="none">
      <path d="M601 151V85H386" stroke={red}/>
      <path d="M338 85H110V174" stroke={red} strokeDasharray="14 4"/>
      <path d="M110 196V282H358" stroke={blue} strokeDasharray="3 7" strokeLinecap="round"/>
      <path d="M358 282H601V228" stroke={blue}/>
    </g>
    <g stroke={wire} strokeWidth="2" fill={face}>
      {[85,282].map(y => <g key={y} transform={`translate(358 ${y})`}>
        <rect x="-125" y="-39" width="250" height="78" rx="36"/>
        <path d="M-90 -39V39 M90 -39V39M-83 -39V39M83 -39V39"/>
        {[-26,-13,0,13,26].map(k => <path key={k} d={`M-90 ${k}h180`} stroke={dim}/>)}
        <path d="M-79 25l20 -50 20 50 20 -50 20 50 20 -50 20 50 20 -50 20 50" fill="none" stroke={y===85?red:blue} strokeWidth="3"/>
      </g>)}
      <circle cx="601" cy="188" r="46"/><path d="M569 221L588 144M633 221L614 144M93 168h34l-34 34h34Z"/>
      <path d="M110 185H71M71 168V202" fill="none"/>
    </g>
    <g textAnchor="middle">
      <text x="358" y="31">{pick('Condenser', '冷凝器')}{captured && ` · ${w.cond.toFixed(1)} °C · ${w.high.toFixed(2)} barG`}</text>
      <text x="358" y="353">{pick('Evaporator', '蒸发器')}{captured && ` · ${w.evap.toFixed(1)} °C · ${w.low.toFixed(2)} barG`}</text>
      <text x="165" y="69">{pick('Subcooled liq', '过冷液')}</text><text x="550" y="69">{pick('Discharge gas', '高压气')}</text>
      <text x="165" y="313">{pick('Two-phase', '气液两相')}</text><text x="550" y="313">{pick('Superheated gas', '过热气')}</text>
      <text x="153" y="230">{pick('EEV', '节流')}</text><text x="601" y="194">{pick('Comp', '压缩')}</text>
      <text x="358" y="177">{pick('R134a · Isenthalpic expansion', 'R134a · 等焓节流')}</text>
      <text x="358" y="206">{captured?`h₁ − h₄ = ${(p.h1-p.h4).toFixed(1)} kJ/kg`:pick('Sample onboard log', '待调取机载记录')}</text>
    </g>
  </>;
}

export function FieldPlate({ job, layer, point, choose, leads, pin, captured }: {
  job: Job; layer: Layer; point: Point; choose: (p: Point) => void; leads: Leads; pin: (n: number) => void; captured:boolean;
}) {
  const { zh, pick } = useLanguage();
  const id = useId();
  const p = plant(job);
  const heat = layer === '热像';
  const sound = layer === '声振';
  const shell = `url(#${id}-steel)`;
  const wind = sound ? repeat(350).map(i => `${28+i*1.9},${315 - 9*Math.sin(i/3) - (p.chatter && i%48<14 ? 32*Math.sin(i*2) : 3*Math.sin(i*.75))}`).join(' ') : '';
  return <svg viewBox="0 0 720 378" className="fp-plate" aria-label={`AHU-03 · ${zh ? layer : LAYER_EN[layer]}`}>
    <title>{pick('Synthetic training schematic. Use Tab and Enter to pick test targets, or choose them in the instrument tray.', '合成机组训练图。用 Tab 和回车选择标注，或在仪表区选择同一测点。')}</title>
    <defs>
      <linearGradient id={`${id}-steel`} x2="0" y2="1">
        <stop stopColor="var(--sunken)"/><stop offset=".32" stopColor="var(--sheet)"/><stop offset="1" stopColor="var(--rule-strong)"/>
      </linearGradient>
      <radialGradient id={`${id}-heat`}>
        <stop stopColor={p.temp>45?red:blue}/><stop offset=".47" stopColor={p.temp>45?'var(--amber)':blue} stopOpacity=".6"/>
        <stop offset="1" stopColor={blue} stopOpacity=".12"/>
      </radialGradient>
      <pattern id={`${id}-grid`} width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 20V0H20" fill="none" stroke="var(--rule)" strokeWidth=".8"/></pattern>
    </defs>
    <rect width="720" height="378" fill={`url(#${id}-grid)`}/>
    {layer === '控制回路' ? <Control p={p} leads={leads} pin={pin} captured={captured}/>
      : layer === '冷媒' ? <Refrigerant p={p} captured={captured}/> : <>
      <g stroke={wire} strokeWidth="1.6" fill={face} strokeLinejoin="round">
        <path d="M45 132h630v78H45z" fill={shell}/>
        <path d="M80 105l38 -19h474l38 19v132l-38 19H80Z" fill="var(--sunken)"/>
        <path d="M80 105h512v151H80Z M592 105l38 -19M592 256l38 -19"/>
        <path d="M80 113h512M80 248h512M89 113v135M583 113v135M203 105v151M211 105v151M368 105v151M376 105v151" fill="none"/>
        {repeat(7).map(i => <path key={i} d={`M${105+i*68} 91h25l-13 7h-25Z`} fill="var(--rule)"/>)}
        {repeat(12).map(i => <path key={i} d={`M${99+i*8} 121l7 116`} strokeWidth="3" stroke={dim}/>)}
        <path d="M96 120h98v119H96Z" fill="none"/>
        {repeat(32).map(i => <path key={i} d={`M${224+i*4} 120v118`} stroke={dim} strokeWidth=".9"/>)}
        {repeat(6).map(i => <path key={i} d={`M228 ${127+i*19}h118a5 5 0 0 1 0 10H228a5 5 0 0 1 0 -10Z`} fill={shell}/>)}
        <path d="M232 126v111M345 126v111" stroke={blue} strokeWidth="5"/>
        <circle cx="476" cy="180" r="63" fill={shell}/><circle cx="476" cy="180" r="55"/>
        <g className="fp-impeller">
          {repeat(12).map(i => <path key={i} transform={`rotate(${30*i} 476 180)`} d="M473 166Q447 151 461 132L472 130Q460 148 480 166Z" fill={shell}/>)}
          <circle cx="476" cy="180" r="16"/><circle cx="476" cy="180" r="8" fill={dim}/>
        </g>
        <path d="M91 256v9h70v-9m344 0v9h70v-9M409 243h132l-10 -10H419Z" fill={shell}/>
        {repeat(5).map(i => <path key={i} d={`M600 ${124+i*19}l21 -10`} strokeWidth="4"/>)}
        {[48,642].map(x => <path key={x} d={`M${x} 170h24m-9 -8 9 8-9 8`} stroke={blue} fill="none" strokeWidth="3"/>)}
        {!sound && <>
          <path d="M232 236v51H89v64h367M345 236v49h111" strokeWidth="5" fill="none" stroke={blue}/>
          <circle cx="118" cy="351" r="16"/><path d="M108 339l24 12-24 12Z"/>
          <path d="M384 273l32 24v-24l-32 24Z"/>
          <rect x="456" y="277" width="174" height="83" rx="7" fill={shell}/>
          {repeat(3).map(i => <g key={i} transform={`translate(${469+i*49} 285)`}>
            <rect width="44" height="65" rx="20" fill={shell}/>
            <path d="M2 20h40M2 46h40M9 10h26" stroke={dim}/>
          </g>)}
        </>}
      </g>
      {heat && <>
        <rect x="218" y="117" width="144" height="126" fill={blue} opacity=".28"/>
        <rect x="397" y="114" width="166" height="132" fill={face}/>
        {[0,1,2].map(i => <g transform={`translate(${411+i*50} 131)`} key={i}>
          <rect width="40" height="84" fill={i===0?`url(#${id}-heat)`:'var(--cobalt-soft)'} stroke={wire}/>
          <circle cx="20" cy="22" r="10" fill="none" stroke={wire}/>
          <text x="20" y="72" textAnchor="middle">L{i+1}</text>
        </g>)}
        <text x="480" y="236" textAnchor="middle">{captured?`KM1 · ${p.temp.toFixed(1)} °C`:pick('KM1 · Sample', 'KM1 · 待取样')}</text>
        <text x="289" y="207" textAnchor="middle" stroke={face} strokeWidth="6" paintOrder="stroke">{pick('Coil face', '盘管表面')}</text>
      </>}
      {sound && <>
        <polyline points={wind} stroke={blue} strokeWidth="1.6" fill="none"/>
        <text x="36" y="365">{pick('Synthetic acoustic trace · ', '合成听诊 · 相对振幅 · ')}{p.chatter ? pick('Intermittent slam', '间歇冲击') : pick('Steady cycle', '平稳周期')}</text>
      </>}
      {stations.filter(([, , y]) => !sound || y < 100).map(([key,x,y,nameZh,nameEn]) => {
        const k = heat && key === 'clamp' ? 'infrared' : key;
        const pointName = zh ? points[k][0] : FIELD_ENGINE_EN.points[k][0];
        return <SchematicTarget key={key} className="fp-target" transform={`translate(${x} ${y})`}
          onClick={() => choose(k)} aria-label={zh ? `选取${pointName}` : `Select ${pointName}`} aria-pressed={point===k}>
          {y < 100 && <path d={`M0 17V${key==='hood'?77:49}`} stroke={wire} strokeDasharray="3 3"/>}
          <rect x="-58" y="-32" width="116" height="64" fill="transparent"/>
          <rect x="-53" y="-18" width="106" height="36" rx="3" stroke={wire} fill={point===k?wire:face}/>
          <text y="6" textAnchor="middle" fill={point===k?face:wire}>{k==='infrared'?pick('KM1 Poles', 'KM1 主极'):(zh ? nameZh : nameEn)}</text>
        </SchematicTarget>;
      })}
    </>}
  </svg>;
}
