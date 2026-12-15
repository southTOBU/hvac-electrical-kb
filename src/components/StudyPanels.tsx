import {useState} from 'react';
import {useLanguage} from '../language';
import {type FieldUnit,type Study,type Course,root,areaFor,areaNames,observed,references,fieldNames,portNames} from '../data/study';

export function Metrics({unit:u,course}:{unit:FieldUnit;course:Course|null}){
 const {pick:p}=useLanguage(),s=u.scan;
 const views=s.azimuth;
 const stats=[
  [p('Registered / selected frames','配准 / 入选帧'),s.registered+' / '+s.selected],
  [p('Mean error · 2304 px baseline','平均重投影误差 · 长边 2304'),s.mean.toFixed(4)+' px'],
  [p('Common points across clips','跨片共视点'),s.common],
  [p('Views above the compressor','高于机头顶面的机位'),s.above+' / '+s.registered],
  [p('Camera presets','预设视角'),u.cameraPresets.length],
  [p('Mesh anchors / drawing regions','实拍锚点 / 参考图热区'),observed(u).length+' / '+references(u).length],
  [p('Observed triangles','实拍网格面'),u.faces],
  [p('Inferred triangles','推断补面'),s.patch],
  [p('Combined triangles','合计三角面'),s.total],
  [p('Observed splats','实拍高斯'),s.visible],
  [p('Inferred splats','推断高斯'),s.added],
  [p('Combined splats','合计高斯'),s.splats],
  [p('Controller fields / photos','屏显字段 / 照片'),course?course.points.length+' / '+course.photos.length:'—'],
  [p('Observed port surfaces','实拍水口锚点'),Object.keys(course?.ports??{}).length],
  [p('Confirmed probe locations','已确认探头安装孔'),course?.points.filter(x=>x.probe!==null).length??0],
  [p('Validated 3D internals','本机已验证三维内构件'),u.internal.length]
 ] as const;
 return <div className="fm-metrics">
  <div><h2>{p('Capture coverage','实拍覆盖')}</h2>
   <div className="fm-chart">{views.map((n,i)=><div key={i.toString()}><span>{n}</span><i style={{height:n/Math.max(...views)*118}}/><small>{i*45}°</small></div>)}</div>
   <p>{p('Registered views by relative azimuth, in 45° bins. Coverage around the shell does not guarantee a view over the top.','相对方位角每 45° 一组，柱高为已注册机位数。绕机一周仍可能看不到顶面。')}</p>
   <p>{p('No scale calibration. Use the inferred layer for orientation only. Its triangle count cannot measure how much of the machine was captured.','未做物理尺度标定。推断表面只帮助看清外形。不能用三角面数量估算实物拍全了多少。')}</p>
   <h3>{p('Next capture','下次补拍')}</h3><p>{course?p('Photograph the upper condenser outlet label and the nameplate. Check the wiring schedule against a port photograph before adding a probe.','补拍灰筒上口出口管签和铭牌。对照本机接线图、端子及安装孔照片，单独复核探头编号。'):p('Include the nameplate, oil circuit, cabinet top and upper return bend from an approved viewpoint.','在许可位置补拍铭牌、油路管签、控制柜顶和上部弯管。')}</p>
   <code>{u.id} · {u.revision}</code>
  </div>
  <dl>{stats.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v.toLocaleString('en-NZ')}</dd></div>)}</dl>
 </div>
}
export function ReferenceSheet({index,unit:u,focus,choose}:{index:Study;unit:FieldUnit;focus:string;choose:(id:string)=>void}){
 const {pick:p}=useLanguage();
 const regions=references(u);
 const [item,select]=useState(regions.find(r=>r.presetId===focus)??regions[0]);
 const diagram=index.diagrams.find(d=>d.id===item.assetId);
 const [x,y,w,h]=item.xywh.map(v=>v*100+'%');
 if(!diagram)return null;
 return <div className="fm-grid">
  <div><div className="fm-figure"><img src={root+diagram.path} alt={diagram.sourceTitle}/><i style={{left:x,top:y,width:w,height:h}}/></div>
   <p>{diagram.sourceTitle} · p. {diagram.pdfPage}　{p('Reference design only. Confirm the actual model and revision.','同类机原理参考。本机型号与内部布置待核。')}</p></div>
  <div className="fm-legend"><h3>{p('Drawing index · ZH','原厂资料索引')}</h3>
   <div className="fm-labels">{regions.map(r=><button type="button" key={r.id} aria-pressed={item===r} lang="zh-CN" onClick={()=>select(r)}>{r.label}</button>)}</div>
   <p lang="zh-CN">{item.note}</p>
   <button className="fm-line" type="button" onClick={()=>choose(item.presetId)}>{p('Locate corresponding casing','回到实拍对应外壳')} →</button>
   <a target="_blank" rel="noreferrer" href={root+'atlas.html#'+u.slug+'/'+item.id}>{p('Open illustrated manual · ZH','查看图册原页')} ↗</a>
  </div>
 </div>
}
type LegendProps={unit:FieldUnit;course:Course|null;focus:string;choose:(id:string)=>void};
export function Legend({unit:u,course,focus,choose}:LegendProps){
 const {pick:p,zh}=useLanguage();
 const items=observed(u),active=items.find(a=>a.id===focus);
 const port=course?.ports[focus];
 const region=areaFor(course,focus);
 const f=port&&course?.fieldFrames[port.frames[0]];
 const src=f?root+'lesson/'+f.file:active?root+'architecture/proof4k/'+u.slug+'-'+active.id+'.png':'';
 const note=port?.note??active?.note;
 const foreign=[
   ['The impeller is inside the casing. Its stage count is unverified.','Match the display to the photo log.','Trace the silver jacket. Its blurred edge marks the extent of capture.','Follow the insulation to the waterbox.','The internal baffle cannot be seen through the end plate.','Find the seam between the insulation and the return bend.'],
   ['Locate the flange at the edge of the dark jacket.','Use the badge and handle for orientation.','Follow the copper line to the plates. The fluid is unconfirmed.','The tube arrangement is hidden behind the shell.','Look for the bolt circle on the lower cover.','Follow the bends at each end. Check hidden connections against the drawing.']
 ];
 return <aside className="fm-legend">
  <h3>{p('Find a component','定位部件')} <span className="num">{u.id}</span></h3>
  <div className="fm-labels">{items.map((a,i)=><button key={a.id} type="button" aria-pressed={focus===a.id} onClick={()=>choose(a.id)}>{p(fieldNames[u.slug][i],a.label)}</button>)}</div>
  {region&&<div className="fm-region" data-zone={region.q.zone}>
   <h4>{p(areaNames[region.q.zone],region.area.label)} · {region.area.precision==='context'?p('Direction only','仅指方向'):region.area.precision==='visiblePanel'?p('Display','可见面板'):p('Area only','部件范围')}</h4>
   <span className="num">{region.q.ref.tag}　{region.q.raw} {region.q.unit}</span>
   <p lang="zh-CN">{region.q.label}。{region.area.note}</p>
   <button className="fm-line" type="button" onClick={()=>choose(region.q.id)}>{p('Back to reading','返回该条读数')} →</button>
  </div>}
  {course&&<><h4>{p('Water connections','水室接管')}</h4><div className="fm-labels fm-ports">{Object.keys(course.ports).map(key=><button key={key} type="button" aria-pressed={focus===key} onClick={()=>choose(key)}>{key}{key==='LCDW'?' *':''}</button>)}</div></>}
  {src?<><a href={src} target="_blank" rel="noreferrer"><img className="fm-detail" src={src} alt={p('Enlarge the field image','放大现场裁图')}/></a>
    <p>{zh?note:port?portNames[focus]:foreign[u.slug==='centrifugal'?0:1][items.findIndex(a=>a.id===focus)]}</p>
    {port&&<button type="button" className="fm-line" onClick={()=>choose(port.field)}>{p('View controller photo','对照面板照片')} →</button>}
    {active&&<a href={root+'mesh.html#'+u.slug+'/'+active.id} target="_blank" rel="noreferrer">{p('Align mesh with frame · ZH','网格与原片重叠对比')} ↗</a>}
  </>:region?null:<p>{p('Drag to orbit. Select a component or click near a recorded surface to see the source frame.','拖动模型旋转。选部件或点选锚点附近的表面，回看对应原片。')}</p>}
  {course&&<small>{p('* LCDW is inferred from the paired ports. Port anchors identify pipe connections. Probe locations remain unverified.','* LCDW 按接管配对推定。四个点定位到接管，测温探头安装孔待核。')}</small>}
 </aside>
}
