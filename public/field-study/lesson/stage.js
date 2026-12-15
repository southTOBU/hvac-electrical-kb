import * as T from 'three'
import {GLTFLoader} from '../web_vendor/loaders/GLTFLoader.js'
import {OrbitControls} from '../web_vendor/controls/OrbitControls.js'
export async function start(areas,choose) {
 const $=id=>document.getElementById(id), el=$('canvas'),renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.025,12),V=(...a)=>new T.Vector3(...a),origin=V(.088,.015,0)
 const ray=new T.Raycaster(),surface=[],a2=Object.entries(areas).filter(([k])=>!['evapWater','condWater'].includes(k)),ctrl=new OrbitControls(cam,renderer.domElement)
 const ports=a2.filter(([,a])=>a.frames)
 ctrl.enablePan=false;ctrl.minDistance=.38;ctrl.maxDistance=4;ctrl.maxPolarAngle=Math.PI*.8;ctrl.zoomSpeed=.84
 renderer.setPixelRatio(Math.min(2,window.devicePixelRatio));el.appendChild(renderer.domElement)
 const main=await new GLTFLoader().loadAsync('centrifugal/centrifugal.glb',e=>{if(e.total)$('status').textContent='读取实拍网格  '+Math.floor(100*e.loaded/e.total)+'%'})
 const spot={value:V()},scale={value:V()},heat={value:0}
 main.scene.traverse(m=>{
  if(!m.isMesh)return
  surface.push(m)
  const tex=m.material.map;tex.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8)
  m.material=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide})
  m.material.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{spot,scale,heat})
   s.vertexShader='varying vec3 modelPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmodelPoint=position;')
   s.fragmentShader='varying vec3 modelPoint; uniform vec3 spot,scale; uniform float heat;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    float r=length((modelPoint-spot)*scale);
    float g=1.-smoothstep(.56,1.0,r);
    outgoingLight=outgoingLight*1.13 + vec3(.085,.039,.004)*g*heat;
    #include <opaque_fragment>`)
  }
 })
 scene.add(main.scene)
 let patch=null
 const patchBtn=document.querySelector('[data-camera=patch]')
 const inferredMat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 const diagnosticMat=new T.MeshBasicMaterial({side:T.DoubleSide,color:0xfb9d45})
 async function switchPatch(){
  if(patchBtn.disabled)return
  if(!patch){
   patchBtn.disabled=true;patchBtn.textContent='补面加载中'
   try{
    patch=(await new GLTFLoader().loadAsync('centrifugal/completion.glb')).scene
    scene.add(patch)
   } catch(err){patchBtn.textContent='补面重试';return}
   finally{patchBtn.disabled=false}
  }
  const next=({real:'fill',fill:'mark',mark:'real'})[patchBtn.dataset.layer]
  patchBtn.dataset.layer=next
  patch.visible=next!=='real'
  patch.traverse(m=>{if(m.isMesh)m.material=next==='mark'?diagnosticMat:inferredMat})
  patchBtn.textContent=({real:'推断补面 · 关',fill:'推断补面 · 开',mark:'推断补面 · 橙色'})[next]
  draw()
 }
 const floor=new T.GridHelper(2.4,36,0x7a9693,0x86a6a7)
 floor.material.transparent=true;floor.material.opacity=.135;floor.position.y=-.25;scene.add(floor)
 const bitmap=document.createElement('canvas'); bitmap.width=bitmap.height=256
 const ctx=bitmap.getContext('2d'),grad=ctx.createRadialGradient(128,128,10,128,128,128)
 grad.addColorStop(0,'#031012db');grad.addColorStop(.62,'#03101277');grad.addColorStop(1,'#03101200');ctx.fillStyle=grad;ctx.fillRect(0,0,256,256)
 const shadow=new T.Mesh(new T.PlaneGeometry(1.36,.78),new T.MeshBasicMaterial({map:new T.CanvasTexture(bitmap),depthWrite:false,transparent:true}));shadow.rotation.x=-Math.PI/2;shadow.position.set(.07,-.244,0);scene.add(shadow)
 let w,h,frame=0,active,read,labels=true,update=0,drag,waiting=false
 const pins=$('pins'),line=$('leaders')
 pins.innerHTML=a2.map(([k,a])=>'<button class="pin" data-area="'+k+'" title="'+a.label+'" aria-label="查看'+a.label+'"></button>').join('')+'<button class="call" data-action="detail"></button>'
 const label=pins.lastElementChild
 const center=(x,y,node)=>{node.style.left=x+'px';node.style.top=y+'px'}
 function project(a){const v=V(...a.anchor).project(cam);return [(v.x+1)*w/2,(1-v.y)*h/2,v.z]}
 // Only active anchor needs the full triangle occlusion test. Other buttons use the current view direction.
 function plot(test=false){
  const dir=cam.position.clone().sub(origin).normalize();let taken=[]
  line.innerHTML='';label.hidden=true;pins.hidden=!labels;if(!labels)return
  if(active){
   const a=areas[active],[x,y,z]=project(a),t=V(...a.anchor).sub(cam.position),dist=t.length()
   let visible=z<1&&z>-1&&x>4&&x<w-4&&y>5&&y<h-4
   if(visible&&test){
    ray.set(cam.position,t.normalize());ray.far=dist-.003
    visible=!ray.intersectObjects(surface,false).length;ray.far=Infinity
   } else if(visible)visible=dir.dot(V(...a.direction).normalize())>.26
   if(visible){
    label.hidden=false
    const W=label.offsetWidth,H=label.offsetHeight
    const right=x<w*.58, up=y>h*.54
    let bx=Math.min(w-16-W/2,Math.max(14+W/2,x+(right?1:-1)*Math.min(158,w*.27)))
    let by=up?h-94:Math.max(90,y-Math.min(113,h*.22))
    if(!up&&bx<w*.47)by=Math.max(by,110)
    if(bx+W/2>w-75&&by<228)bx=w-83-W/2
    if(by<111&&bx-W/2<220)by=112
    center(bx,by,label)
    let dy=by+H/2+4,edge=bx+(right?-1:1)*W/2
    line.innerHTML=`<path d="M${x} ${y} L${edge} ${dy} h${(right?1:-1)*W}"/><circle cx="${x}" cy="${y}" r="5"/><circle cx="${x}" cy="${y}" r="11" style="fill:none;stroke:#ffd595"/>`
    taken.push([x,y,40,40],[bx,by,W/2+22,H/2+22])
   }
  }
  a2.forEach(([k,a],i)=>{
   const n=pins.children[i],[x,y,z]=project(a)
   n.hidden=k===active||dir.dot(V(...a.direction).normalize())<.73||z>1||x<18||x>w-22||y<80||y>h-46||taken.some(([u,v,m,b])=>Math.abs(u-x)<m&&Math.abs(v-y)<b)
   if(test&&!n.hidden){
    const t=V(...a.anchor).sub(cam.position);ray.far=t.length()-.003
    ray.set(cam.position,t.normalize());n.hidden=ray.intersectObjects(surface,false).length>0;ray.far=Infinity
   }
   if(!n.hidden){center(x,y,n);taken.push([x,y,40,40])}
  })
 }
 function draw(){if(waiting)return;waiting=true;requestAnimationFrame(()=>{waiting=false;renderer.render(scene,cam);plot();clearTimeout(update);update=setTimeout(()=>plot(true),160)})}
 function snap(vec,animate=true){
  cancelAnimationFrame(frame)
  const start=new T.Spherical().setFromVector3(cam.position.clone().sub(origin)),end=new T.Spherical().setFromVector3(V(...vec))
  end.radius=Math.max(1.25,1.53/cam.aspect,cam.aspect<1.3?1.52:1.41)
  if(w<600)end.radius=Math.max(end.radius,1.45/cam.aspect)
  end.radius=Math.min(3.3,end.radius)
  while(start.theta-end.theta>Math.PI)end.theta+=Math.PI*2
  while(end.theta-start.theta>Math.PI)end.theta-=Math.PI*2
  const time=performance.now()
  function tick(t){const f=animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches?Math.min(1,(t-time)/640):1
   const e=1-Math.pow(1-f,4),p=new T.Spherical(...['radius','phi','theta'].map(k=>T.MathUtils.lerp(start[k],end[k],e)))
   ctrl.target.copy(origin);cam.position.setFromSpherical(p).add(origin);ctrl.update();draw()
   if(f<1)frame=requestAnimationFrame(tick)}
  tick(time)
 }
 function resize(){w=el.clientWidth;h=el.clientHeight;cam.aspect=w/h;cam.updateProjectionMatrix();renderer.setSize(w,h);draw()}
 resize();new ResizeObserver(()=>{const old=w;resize();if(Math.abs(w-old)>80)snap(areas[active]?.direction||[-.5,.44,1],false)}).observe(el)
 ctrl.addEventListener('change',draw);ctrl.addEventListener('start',()=>cancelAnimationFrame(frame))
 el.addEventListener('pointerdown',e=>drag=[e.clientX,e.clientY])
 el.addEventListener('pointerup',e=>{
  if(!drag||Math.hypot(drag[0]-e.clientX,drag[1]-e.clientY)>5)return
  const box=el.getBoundingClientRect();ray.setFromCamera({x:2*(e.clientX-box.x)/w-1,y:1-2*(e.clientY-box.y)/h},cam)
  const hit=ray.intersectObjects(surface,false)[0];if(!hit)return
  const {x,y,z}=hit.point
  const link=ports.find(([,a])=>hit.point.distanceTo(V(...a.anchor))<.032)
  const k=link?.[0]||['oil','bearing'].find(id=>hit.point.distanceTo(V(...areas[id].anchor))<.025)||(x<-.228?(z<0?'condWater':'evapWater'):Math.hypot(x-.249,y-.021,z-.191)<.055?'panel':y>.072?(x<-.065?'motor':'compressor'):z<0?'cond':'evap')
  choose(k)
 })
 $('status').hidden=true;el.dataset.ready='1'
 return {
  focus(p,first=false){
   read=p;active=p.port||(areas[p.zone]?p.zone:null)
   if(active){
    const a=areas[active]
    label.textContent=p.port?p.port+' · '+a.label+(a.precision==='inferred'?'（推定）':''):a.label+(p.kind==='option'||p.quality==='checkChannel'?' · 待核':a.precision==='context'?' · 示意':p.kind==='sensor'?' · 部件区':' · 关联区')
    label.dataset.port=p.port||''
    if(p.raw.length<9){const b=document.createElement('strong');b.textContent=p.raw+' ';const s=document.createElement('small');s.textContent=p.unit;b.append(s);label.append(b)}
    spot.value.set(...a.anchor);scale.value.set(...(p.port?[14,24,20]:['evap','cond'].includes(active)?[3,7,7]:active.endsWith('Water')?[8,6,8]:[9,10,10]));heat.value=labels?1:0
   }else heat.value=0
   snap(areas[active]?.direction||[-.49,.45,1.1],!first)
  },
  camera(k){
   if(k==='patch'){switchPatch();return}
   if(k==='labels'){labels=!labels;heat.value=labels&&active?1:0;document.querySelector('[data-camera=labels]').setAttribute('aria-pressed',labels);draw();return}
   if(['in','out'].includes(k)){cancelAnimationFrame(frame);cam.position.sub(origin).multiplyScalar(k==='in'?.82:1.22).add(origin);ctrl.update();return}
   snap(({front:[0,.06,1],back:[0,.1,-1],end:[-1,.13,.05],top:[0,1,.035]})[k]||areas[active]?.direction||[-.5,.4,1])
  }
 }
}

