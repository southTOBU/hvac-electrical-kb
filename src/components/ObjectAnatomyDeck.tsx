import { lazy, Suspense, useEffect, useRef } from 'react';
import { LayoutList, X } from 'lucide-react';
import { groups, rigs, stations, stationFor, type Station } from '../data/labCatalog';
import { useLanguage } from '../language';
import { CircuitMultimeterLab } from './CircuitMultimeterLab';
import { ElectricalLabs } from './ElectricalLabs';
import { WaterBench, ValveBench, PoleBench, PumpBench } from './PhysicsBenches';
import { FieldWorkbench } from './FieldWorkbench';
import { InstrumentDesk } from './InstrumentDesk';
import { ServiceBench } from './ServiceBench';
import { RealPlantTour } from './RealPlantTour';
import { MasterTriageBench } from './MasterTriageBench';
import { ThermoCycleBench } from './ThermoCycleBench';

const ModelDesk=lazy(()=>import('./ModelDesk'));
interface Props {
  view:string; id:string; token:string; audio:boolean; open:(id:string)=>void;
}
function StationPanel({name,view,id,token,audio,open}:Props & {name:Station}) {
  const {zh}=useLanguage();
  function panel() {
    switch(name) {
      case 'dispatch':return <FieldWorkbench audio={audio}/>;
      case 'models':return <Suspense fallback={<output>{zh?'读取实训索引…':'Loading study index…'}</output>}><ModelDesk key={token} slug={token==='screw'?'screw':'centrifugal'} /></Suspense>;
      case 'plant':return <RealPlantTour key={id} focus={id} onOpenKp={open}/>;
      case 'meter':return <CircuitMultimeterLab onOpenKp={open}/>;
      case 'split':return <MasterTriageBench onOpenKp={open}/>;
      case 'pipe':return <MasterTriageBench section="senses" onOpenKp={open}/>;
      case 'star':case 'insulation':return <ElectricalLabs initialLab={name==='star'?'star-delta':'megger-est'}/>;
      case 'txv':return <ValveBench open={open}/>;
      case 'contact':return id==='self-latch'?<ElectricalLabs initialLab="self-latch"/>:
        id==='latch-meter'?<CircuitMultimeterLab latchOnly onOpenKp={open}/>:<PoleBench open={open}/>;
      case 'water':return <WaterBench open={open}/>;
      case 'pumpdown':return <PumpBench open={open}/>;
      case 'signal':case 'fluid':return <ServiceBench mode={name}/>;
      case 'refrigerant':return <ThermoCycleBench snapshot={token} onOpenKp={open}/>;
      case 'process':return <>
        <nav className="desk-tabs" aria-label={zh?'真空与回收':'Recovery & vacuum'}>
          <a href="#/field/process" aria-current={token!=='vacuum'?'page':undefined}>{zh?'回收至充注':'Recovery to charge'}</a>
          <a href="#/thermo-lab/gauges/vacuum" aria-current={token==='vacuum'?'page':undefined}>{zh?'真空衰减盲测':'Vacuum rise test'}</a>
        </nav>
        {token==='vacuum'?<ThermoCycleBench snapshot="vacuum" onOpenKp={open}/>:<ServiceBench mode="process"/>}
      </>;
      default:return null;
    }
  }
  const rig=rigs.find(r=>r.id===name);
  const model=panel();
  const body=model && <div className="precision-lab">{model}</div>;
  return rig?<InstrumentDesk rig={rig} detail={id} startHere={view==='instruments' && name!=='contact'}>{body}</InstrumentDesk>:body;
}

export function ObjectAnatomyDeck(props:Props) {
  const {zh,t}=useLanguage();
  const directory=useRef<HTMLDialogElement>(null);
  const name=stationFor(props.view,props.id,props.token);
  useEffect(()=>{
    const close=()=>directory.current?.close();
    window.addEventListener('hashchange',close);
    return ()=>window.removeEventListener('hashchange',close);
  },[]);
  const station=stations[name];
  return <div className="bay">
    <header className="bay-heading">
      <h1>{zh?station.title:station.en}</h1>
      {name==='dispatch'&&<a className="bay-shortcut" href="#/field/models/centrifugal">{zh?'从工单到机房 · 对照两台实拍冷机':'Visit the plant · Compare two chillers in 3D'} →</a>}
      <button type="button" className="btn" onClick={()=>directory.current?.showModal()}><LayoutList size={16}/>{t('stations')}</button>
    </header>

    <dialog ref={directory} className="station-map" aria-label={t('stations')}>
      <header className="bay-heading"><h2>{t('stations')}</h2><button type="button" className="icon-btn" aria-label={zh?'关闭':'Close'} onClick={()=>directory.current?.close()}><X size={19}/></button></header>
      <div className="station-columns">{groups.map(group=><section key={group}>
        <h3>{t(group)}</h3>
        {(Object.keys(stations) as Station[]).filter(k=>stations[k].group===group).map(k=>{
          const row=stations[k];
          return <a key={k} href={row.href} aria-current={k===name?'page':undefined} onClick={()=>directory.current?.close()}>{zh?row.title:row.en}</a>;
        })}
      </section>)}</div>
    </dialog>
    <StationPanel key={`${name}/${props.view}/${props.id}/${props.token}`} name={name} {...props}/>
  </div>;
}
