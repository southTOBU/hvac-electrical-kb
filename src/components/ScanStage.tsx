import { useEffect,useRef,useState } from 'react';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { type FieldUnit,type Vec,type Course,checked,root,areaFor,observed } from '../data/study';
import { useLanguage } from '../language';

type Tool={aim:(id:string)=>void;finish:(flag:number)=>void;zoom:(factor:number)=>void};
const vector=(xyz:Vec)=>new T.Vector3(...xyz);
function release(o:T.Object3D){
 o.traverse(node=>{
  if(node instanceof T.Mesh){
    node.geometry.dispose();
    for(const mat of [node.material].flat()){
      mat.map?.image?.close?.();
      mat.map?.dispose();
      mat.dispose();
    }
  }
 });
}
function stage(el:HTMLDivElement,unit:FieldUnit,course:Course|null,report:(n:number)=>void,choose:(s:string)=>void){
 const canvas=document.createElement('canvas');
 const context=canvas.getContext('webgl2',{antialias:true,alpha:true});
 if(!context)throw Error('No WebGL 2');
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.01,10);
 const abort=new AbortController();
 const signal=abort.signal;
 const controls=new OrbitControls(cam,canvas);
 controls.minDistance=.145;controls.maxDistance=4.6;controls.zoomSpeed=.8;
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));
 el.appendChild(canvas);
 const center=new T.Vector3(.082,.015,0);
 const ray=new T.Raycaster();
 const pins=[...observed(unit).map(a=>({id:a.id,pos:vector(a.anchor)})),...Object.entries(course?.ports??{}).map(([id,a])=>({id,pos:vector(a.anchor)}))];
 const marker=new T.Mesh(new T.RingGeometry(.78,1,56),new T.MeshBasicMaterial({color:0xffb52b,side:T.DoubleSide,depthWrite:false,transparent:true}));
 const dot=new T.Mesh(new T.CircleGeometry(.28,24),new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,depthWrite:false,transparent:true}));
 marker.renderOrder=100;dot.renderOrder=101;
 marker.add(dot);scene.add(marker);
 let chosen='overview',mode=0,main:T.Object3D|undefined,patch:T.Object3D|undefined,fetching=false;
 const draw=()=>{
   if(signal.aborted||!main)return;
   const zone=areaFor(course,chosen)?.area;
   const pin=zone&&zone.precision!=='context'?{pos:vector(zone.anchor)}:pins.find(a=>a.id===chosen);
   marker.scale.setScalar(1);
   dot.visible=!zone;
   marker.visible=!!pin;
   if(pin){
    const toward=cam.position.clone().sub(pin.pos);
    marker.scale.setScalar(toward.length()*.65*(zone?31:15)/Math.max(1,el.clientHeight));
    marker.position.copy(pin.pos).addScaledVector(toward.normalize(),.0025);
    marker.quaternion.copy(cam.quaternion);
   }
   renderer.render(scene,cam);
 };
 const aim=(id:string)=>{
   chosen=id;
   const pose=unit.cameraPresets.find(v=>v.id===id);
   const zone=areaFor(course,id)?.area;
   const port=zone??course?.ports[id];
   const wide=!zone&&!pins.some(x=>x.id===id);
   const adjust=wide?Math.max(1,1.72/cam.aspect):Math.max(1,1.05/cam.aspect);
   if(port){
    controls.target.copy(vector(port.anchor));
    cam.position.copy(controls.target).addScaledVector(vector(port.direction).normalize(),(zone?.precision==='context'?.98:.63)*adjust);
   }else if(pose){
    controls.target.copy(vector(pose.target));
    cam.position.copy(vector(pose.position)).sub(controls.target).multiplyScalar(adjust).add(controls.target);
   }else{
    controls.target.copy(center);
    cam.position.set(-.6,.46,1.1).multiplyScalar(adjust).add(center);
   }
   cam.fov=pose?.fov??36;
   cam.updateProjectionMatrix();controls.update();draw();
 };
 const resize=()=>{
  const w=Math.max(el.clientWidth,1),h=Math.max(el.clientHeight,1);
  renderer.setSize(w,h,false);cam.aspect=w/h;aim(chosen);
 };
 const resizeObserver=new ResizeObserver(resize);
 resizeObserver.observe(el);resize();
 controls.addEventListener('change',draw);
 const load=async(id:string)=>{
   const a=unit.assets3d.find(a=>a.id===id);
   if(!a)throw Error(id);
   const bytes=await checked(a.path,a.sha256,signal);
   if(signal.aborted)return;
   const g=await new GLTFLoader().parseAsync(bytes,'');
   if(signal.aborted){release(g.scene);return}
   g.scene.traverse(m=>{
    if(!(m instanceof T.Mesh))return;
    const old=m.material;
    if(old.map)old.map.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8);
    m.material=new T.MeshBasicMaterial({map:old.map??null,vertexColors:!!m.geometry.attributes.color,side:T.DoubleSide});
    old.dispose();
   });
   scene.add(g.scene);return g.scene;
 };
 const style=()=>{
  if(!patch)return;
  patch.visible=mode>0;
  patch.traverse(m=>{
    if(!(m instanceof T.Mesh))return;
    m.material.vertexColors=mode!==2;
    m.material.color.set(mode===2?0xf39b36:0xffffff);
    m.material.needsUpdate=true;
  });
 };
 const finish=(n:number)=>{
   mode=n;
   if(n>0&&!patch&&!fetching&&main){
    fetching=true;report(2);
    load('completion').then(layer=>{
     if(layer){patch=layer;style();draw();report(1)}
    }).catch(()=>{if(!signal.aborted)report(-2)}).finally(()=>{fetching=false});
   }else{style();draw();if(main&&!fetching)report(1)}
 };
 load('glb').then(layer=>{
  if(!layer)return;
  main=layer;
  report(1);finish(mode);draw();
 }).catch(()=>{if(!signal.aborted)report(-1)});
 let start=[0,0];
 canvas.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY]});
 canvas.addEventListener('pointerup',e=>{
   if(!main||Math.hypot(start[0]-e.clientX,start[1]-e.clientY)>4)return;
   const r=canvas.getBoundingClientRect();
   ray.setFromCamera(new T.Vector2(2*(e.clientX-r.x)/r.width-1,1-2*(e.clientY-r.y)/r.height),cam);
   const hit=ray.intersectObject(main,true)[0];
   if(!hit)return;
   const ranked=pins.map(pin=>({id:pin.id,d:pin.pos.distanceTo(hit.point)})).sort((a,b)=>a.d-b.d);
   if(ranked[0].d<.115)choose(ranked[0].id);
 });
 canvas.addEventListener('webglcontextlost',()=>{if(!signal.aborted)report(-1)});
 const zoom=(k:number)=>{cam.position.sub(controls.target).multiplyScalar(k).add(controls.target);controls.update();draw()};
 return {aim,finish,zoom,dispose:()=>{
  abort.abort();resizeObserver.disconnect();controls.dispose();release(scene);
  renderer.dispose();renderer.forceContextLoss();canvas.remove();
 }};
}
interface Props{unit:FieldUnit;course:Course|null;focus:string;choose:(id:string)=>void}
export default function ScanStage({unit,course,focus,choose}:Props){
 const {pick:p}=useLanguage(),mount=useRef<HTMLDivElement>(null);
 const tool=useRef<Tool>(),onHit=useRef(choose);
 const [ready,status]=useState(0),[mode,set]=useState(0);
 const [pose,view]=useState(focus);
 onHit.current=choose;
 useEffect(()=>{
   if(!mount.current)return;
   try{
    const api=stage(mount.current,unit,course,status,x=>onHit.current(x));
    tool.current=api;
    return ()=>{api.dispose();tool.current=undefined};
   }catch{status(-1)}
 },[unit,course]);
 useEffect(()=>{view(focus);tool.current?.aim(focus)},[focus]);
 const snap=(id:string)=>{view(id);tool.current?.aim(id)};
 return <div className="fm-machine">
  <div className="fm-stage" data-loaded={ready}>
   <div ref={mount} className="fm-viewport" role="img" aria-label={p('Orbit the scan or choose a preset below','拖动旋转实拍网格，或在下方选择视角')}/>
   {ready<=0&&ready!==-2&&<img className="fm-still" src={root+unit.slug+'/thumb.webp'} alt={unit.id}/>}
   <output className="fm-stage-note">{ready===0?p('Verifying mesh…','校验网格…'):ready===-1?p('Preview · WebGL or mesh unavailable','预览图 · 图形加速或模型不可用'):ready===-2?p('Patch unavailable','补面不可用'):ready===2?p('Verifying patch…','校验补面…'):[p('Observed mesh','实拍网格'),p('Inferred surfaces on','含推断补面'),p('Amber = inferred','橙色为推断')][mode]}</output>
   {ready!==-1&&<div className="fm-zoom">
    <button type="button" aria-label={p('Zoom in','放大')} onClick={()=>tool.current?.zoom(.78)}><Plus size={18}/></button>
    <button type="button" aria-label={p('Zoom out','缩小')} onClick={()=>tool.current?.zoom(1.28)}><Minus size={18}/></button>
    <button type="button" aria-label={p('Reframe selection','回到当前部件')} onClick={()=>snap(focus)}><RotateCcw size={17}/></button>
   </div>}
  </div>
  {ready!==-1&&<div className="fm-tools">
   <div>{['overview','front','rear-view','end','top'].map((id,i)=><button type="button" key={id} aria-pressed={pose===id} onClick={()=>snap(id)}>{p(['Orbit','Front','Back','End','Top'],['全机','正面','背面','端部','俯视'])[i]}</button>)}</div>
   <div>{[p('Scan','实拍'),p('Fill','补面'),p('Mark fill','标出推断')].map((v,i)=><button key={v} type="button" aria-pressed={mode===i} onClick={()=>{set(i);tool.current?.finish(i)}}>{v}</button>)}</div>
  </div>}
 </div>
}
