'use strict';
const $=id=>document.getElementById(id),D=window.COURSE,by=Object.fromEntries(D.points.map(p=>[p.id,p])),ch=D.chapters,A=D.areas
const num=i=>String(i).padStart(2,'0'),img=i=>'lesson/'+D.photos[i-1].file,unit=p=>p.raw+' <small>'+p.unit+'</small>'
const kind={sensor:'传感量',setting:'设定 / 校正',option:'配置待核',derived:'计算 / 控制量',state:'控制器状态',counter:'计时 / 计数',unknown:'待核实'}
const zones=Object.fromEntries(Object.entries(A).map(([k,v])=>[k,v.label]));Object.assign(zones,{system:'机外系统',optional:'可选装置'})
const flag={suspect:'疑似占位',invalid:'异常值',unlabeled:'图例推读',checkChannel:'零值待核'}
let mode='learn',index=0,point=by[ch[0].fields[0]],scene,filter={word:'',zone:'',quality:''},answers={},quiz=0
const rawName=p=>p.label.replace('（图例推读）','')
function indexRow(p){return `<button class="item ${point===p?'selected':''}" data-id="${p.id}" aria-pressed="${point===p}"><i>${num(p.photo)}.${num(p.row)}</i><span>${rawName(p)} ${flag[p.quality]?'<em>'+flag[p.quality]+'</em>':''}</span><b>${unit(p)}</b></button>`}
function photoCard(p){return `<button data-action="photo" class="paperpic"><img src="${img(p.photo)}" alt=""><span>核对照片 ${num(p.photo)}　${D.photos[p.photo-1].title}<small>${p.photo===9?'屏显 2026/12/14 14:32 · 停机':'拍摄时刻待核 · 按单页解读'}</small></span>↗</button>`}
const fieldSrc=f=>window.lessonAsset?window.lessonAsset(f.file):'lesson/'+f.file
const level={signed:'管签可读',traced:'多帧追管',inferred:'流向推定'}
function portGuide(p){
 const port=D.ports[p.port]
 if(!port)return ''
 return `<button class="waterguide" data-action="trace"><span><b>${p.port}　${port.label}</b> · ${level[port.precision]}<small>从管签到弯头　${port.frames.length} 帧实拍</small></span>沿管追踪 ↗</button>`
}
function trace(n=0){
 const port=D.ports[point.port],f=D.fieldFrames[port.frames[n]]
 const [x,y,r,b]=f.box
 const [u,v]=port.pixel4k,marked=f.frame===port.frame
 const mark=marked?`<span class="tracering" style="left:${100*(u-x)/(r-x)}%;top:${100*(v-y)/(b-y)}%"></span>`:''
 const ids=D.points.filter(p=>p.port===point.port)
 modal(point.port+'　/　'+port.label+' · '+level[port.precision],`
 <div class="trace"><div><div class="traceimage"><img src="${fieldSrc(f)}" alt="${f.caption}">${mark}</div>
 <div class="tracesource"><small>${f.frame}</small><a target="_blank" rel="noopener" href="${fieldSrc(f)}">放大裁图 ↗</a></div></div>
 <div><div class="tracepages" aria-label="追管步骤">${port.frames.map((key,i)=>`<button data-trace="${i}" aria-label="第 ${i+1} 帧" aria-pressed="${i===n}">${num(i+1)}</button>`).join('')}</div>
 <p aria-live="polite">${f.caption}</p><p class="hint">${marked?'圆环表示实拍网格上的接管落点。':''}管线走向只能说明设计流向。探头孔位与拍摄时的流量仍待核。</p>
 <div class="line"></div><div class="pair">同一水口 · 两张独立快照</div>
 ${ids.map(p=>`<button class="item" data-pick="${p.id}"><i>${num(p.photo)}</i><span>${p.photo===9?'停机总览 · 推读':'温度页'}</span><b>${unit(p)}</b></button>`).join('')}
 <p class="hint">照片 02 时刻未知。两次读数不能拼成一组进出水温差。</p></div></div>`)
 if(n)document.querySelector('[data-trace="'+n+'"]').focus({preventScroll:true})
}
function lower(p){
 const a=D.ports[p.port]||A[p.zone],desc=a?((p.zone==='bearing'&&p.kind==='option'?'仅作方向提示，选配未核实。':'')+a.note):'照片无法证明该选项已安装或在本机范围内。场景不指定物理落点。'
 const caution=flag[p.quality]?' · '+flag[p.quality]:''
 $('readout').innerHTML=`<div class="data"><div class="val ${p.raw.length>7?'long':''}"><button data-action="detail">${rawName(p)} ↗</button><strong>${unit(p)}</strong></div>
 <div class="desc"><b>${zones[p.zone]}　/　${kind[p.kind]}${caution}</b><p>${desc}</p></div>
 <button data-action="photo" class="mini"><img src="${img(p.photo)}" alt="">照片 ${num(p.photo)} ↗</button></div>
 <div class="links"><a href="centrifugal/centrifugal_observed.html" target="_blank">实拍 3DGS ↗</a><a href="mesh.html#centrifugal/${({motor:'shell',compressor:'casting',oil:'casting',bearing:'casting',panel:'cabinet',evapWater:'front',evap:'vessel',cond:'rear-view',condWater:'rear-view'})[p.zone]||'front'}" target="_blank">网格与剖面 ↗</a><button data-action="cycle">制冷循环</button><button data-action="map">测点图</button><button data-action="photo">看原图</button><button data-action="detail">查点表与依据 →</button></div>`
}
function progress(i){return '<div class="steps">'+ch.map((m,j)=>`<button data-step="${j}" aria-label="${m.short}" title="${m.short}" class="${j===i?'now':j<i?'done':''}"></button>`).join('')+'</div>'}
function chapter(){
 const c=ch[index]
 $('content').innerHTML=`<div class="learn"><div class="pair"><span>实机导读　${num(index+1)} / ${num(ch.length)}</span><button data-action="chapters">课程目录 ☰</button></div>
 ${progress(index)}<h2>${c.title}</h2><p>${c.intro}</p>
 <div class="rows">${c.fields.map(k=>indexRow(by[k])).join('')}</div>
 ${portGuide(point)}
 <div class="formula">${index===1&&point.zone==='condWater'?'25.7 − 29.5 = −3.8 K':c.formula}</div><p>${c.hint}</p>
 ${photoCard(point)}<p class="hint">场景引线指向部件范围，探头的安装孔位待核实。</p></div>`
 $('foot').innerHTML=`<button data-action="quiz">做一道题 ↗</button><button class="primary" data-action="next">${index===ch.length-1?'开始推演':'下一节 · '+ch[index+1].short}　→</button>`
}
function pointDetail(p){
 const tag=p.ref?.tag
 return `<div class="point"><div class="pair"><span>${num(p.photo)}.${num(p.row)}　${kind[p.kind]}</span><button data-action="reference">厂家依据 ↗</button></div>
 <h2>${p.label}</h2><div class="number">${unit(p)}</div>
 <p>${p.note}</p>${portGuide(p)}${p.caution?'<div class="warn">'+p.caution+'</div>':''}
 <div class="line"></div><button class="plain" data-action="map">查原厂测点位置图 ↗</button><br><span class="label">${tag||'未指定代号'}　/　同类控制器参考</span>
 <p>${p.ref?.basis||'该值暂无点表对应。'}</p>${photoCard(p)}</div>`
}
function opts(m,v){return Object.entries(m).map(([k,s])=>`<option value="${k}" ${k===v?'selected':''}>${s}</option>`).join('')}
function list(){
 $('content').innerHTML=`<div class="pair"><span>照片记录　/　${D.points.length} 项</span><button data-action="reset">清除筛选</button></div><div class="controls"><input id="search" aria-label="搜索测点" type="search" placeholder="搜索名称、数值或厂家代号"><select aria-label="按区域筛选" id="zone"><option value="">全部区域</option>${opts(zones,filter.zone)}</select><select id="quality" aria-label="按读数状态筛选"><option value="">全部记录</option>${opts({...flag,asDisplayed:'按屏幕记录'},filter.quality)}</select></div><div id="matches"></div>`
 $('search').value=filter.word;results()
 $('foot').innerHTML='<button data-action="download">下载数据 ↓</button><button class="primary" data-action="detail">当前测点详情 ↗</button>'
}
function results(){
 const rows=D.points.filter(p=>(!filter.zone||p.zone===filter.zone)&&(!filter.quality||p.quality===filter.quality)&&[p.id,p.label,p.raw,p.ref?.tag,p.unit,zones[p.zone]].join(' ').toLowerCase().includes(filter.word.toLowerCase().trim()))
 $('matches').innerHTML=`<p class="hint">${rows.length} 项　·　前两位为照片编号，后两位为行号</p><div class="rows">${rows.map(indexRow).join('')||'没有匹配的记录。请调整关键词或清除筛选。'}</div>`
}
function exercise(){
 const c=ch[quiz]
 $('content').innerHTML=`<div class="pair"><span>推演练习　${num(quiz+1)} / ${num(ch.length)}</span><button data-action="answers">本轮答题记录</button></div>${progress(quiz)}
 <h2>${c.task}</h2><div class="choices">${c.answers.map((s,i)=>`<button data-answer="${i}">${String.fromCharCode(i+65)}　${s}</button>`).join('')}</div>
 <div id="reason" aria-live="polite"></div><div class="line"></div>
 <div class="pair"><span>实验 · 冷水带走多少热量？</span><button data-action="restore">重置</button></div><p class="hint">假设纯水，密度约 1 kg/L，比热容约 4.186 kJ/(kg·K)。以下数值只用于练习。</p>
 <div class="formula" id="watts" aria-live="polite"></div>
 <label class="row" for="rate">水流量 <b id="flow"></b></label><input class="range" type="range" min="0" max="120" value="40" id="rate">
 <label class="row" for="dt">进出水温差 <b id="diff"></b></label><input class="range" type="range" min="0" max="10" step=".1" value="5" id="dt">
 <p class="note" id="energy"></p>`
 $('foot').innerHTML=`<button data-step="${quiz}" data-return="true">回到本课</button><button data-action="nextq" class="primary">${quiz===ch.length-1?'看本轮结果':'下一题　→'}</button>`
 calc();if(quiz in answers)answer(answers[quiz])
}
function calc(){
 const q=+$('rate').value,t=+$('dt').value
 $('flow').textContent=q+' L/s';$('diff').textContent=t.toFixed(1)+' K';$('watts').textContent='Q̇ ≈ '+(4.186*q*t).toFixed(1)+' kW'
 $('energy').textContent=q&&t?'保持温差不变，把流量减半，水侧换热量也会减半。实际流量和温差会相互影响。':'在这个稳态模型中，流量或温差为零时水流不携带净热量。'
}
function answer(i){
 answers[quiz]=i;const c=ch[quiz]
 document.querySelectorAll('[data-answer]').forEach((b,j)=>b.className=j===i?(i===c.correct?'correct':'wrong'):'')
 $('reason').innerHTML='<p><b>'+(i===c.correct?'答对了。':'再想一想。')+'</b>'+c.reason+'</p>'
}
function modal(title,html){
 $('dtitle').textContent=title;$('dbody').innerHTML=html
 if(!$('modal').open)$('modal').showModal()
 $('dbody').scrollTop=0
}
function photo(i){
 const cat=D.photos[i-1]
 modal('照片 '+num(i)+'　/　'+cat.title,`<div class="pages">${D.photos.map(c=>`<button class="${i===c.id?'selected':''}" data-photo="${c.id}">${num(c.id)}</button>`).join('')}</div>
 <div class="frame"><img src="${img(i)}" alt="${cat.title}">${D.points.filter(p=>p.photo===i).map(p=>{const [x,y,w,h]=p.box;return `<button title="${p.label}" aria-label="${p.label}" class="${p===point?'selected':''}" style="left:${100*x}%;top:${100*y}%;width:${100*w}%;height:${100*h}%" data-pick="${p.id}"></button>`}).join('')}</div>
 <p class="hint">点照片中的一行查看读数与位置。<a class="plain" href="${img(i)}" target="_blank">放大查看 ↗</a>　${i===9?'总览屏显 2026/12/14 14:32，机组停机。数字名称参考同类图例。':'此页拍摄时间未知，工况待核。'}</p>`)
}
function sources(){
 const ids=point.ref?.refs||[]
 modal('测点依据　/　'+point.label,`<div class="sources"><p>${D.binding} 现场编号 CH-B1-02，19XR 为候选系列。图中引线仅作部件导览，整个工程不连接设备。</p>
 <h3>当前字段　${point.ref?.tag||'无独立代号'}</h3><p>${point.ref?.basis||point.note}</p>
 <h3>知识图谱　2.6 风冷与水冷冷机</h3><p>先修 1.3、1.9，延伸 2.7、2.10。图册 HY-02 对应本机。<a href="atlas.html#centrifugal" target="_blank">原厂同类剖面 ↗</a> 用来理解机内结构，不能据此断定本机叶轮或油路布置。</p>
 <h3>厂家资料与物性表</h3>${[...D.sources].sort((a,b)=>Number(ids.includes(b.id))-Number(ids.includes(a.id))).map(s=>`<div class="source"><a target="_blank" rel="noopener" href="${s.url}">${ids.includes(s.id)?'● 本项　':''}${s.title} ↗</a><div class="hint">${s.page}</div><p>${s.finding} ${s.limit}</p></div>`).join('')}</div>`)
}
function render(focus=true){
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode))
 lower(point);({learn:chapter,list,lab:exercise,detail:details})[mode]();$('content').scrollTop=0
 if(focus)scene?.focus(point)
 const hash=mode==='learn'?'lesson/'+(index+1)+'/'+point.id:mode==='lab'?'lab/'+(quiz+1):'point/'+point.id
 if(location.protocol!=='file:')history.replaceState(null,'','#'+hash)
}
function details(){
 $('content').innerHTML=pointDetail(point)+'<p class="hint">点击部件可查看同一区域的字段。无现场测点编号时只给出部件范围。</p>'
 $('foot').innerHTML='<button data-mode="list">← 返回索引</button><button class="primary" data-action="related">本区读数 →</button>'
}
function chooseZone(k){
 const port=D.ports[k],zone=port?.zone||k
 filter={word:'',zone,quality:''}
 const linked=port&&D.points.find(p=>p.port===k&&p.photo===point.photo)
 const next=linked||by[(port||A[k]).field]
 if(mode!=='learn'||next===point||!port||!ch[index].fields.includes(next.id))mode='list'
 point=next;render()
}
function lesson(i){index=i;point=by[ch[i].fields[0]];mode='learn';render()}
function lab(i){quiz=i;mode='lab';point=by[ch[i].fields[0]];render()}
function records(){
 modal('本轮答题记录　/　答对 '+ch.filter((c,i)=>c.correct===answers[i]).length+' 题',ch.map((c,i)=>`<button data-question="${i}" class="item"><span>${num(i+1)}　${c.short}</span>${!(i in answers)?'未答':answers[i]===c.correct?'已掌握':'再练一次'} →</button>`).join(''))
}
document.addEventListener('input',e=>{
 const k=e.target.id
 if(k==='search'||k==='zone'||k==='quality'){filter[k==='search'?'word':k]=e.target.value;results()}
 if(k==='rate'||k==='dt')calc()
})
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset
 if(d.cycle){cycle(d.cycle);return}if(d.target==="WATER"){waterList();return}if(d.figure){figures(+d.figure);return}if(d.target){const row=point.ref?.tag===d.target?point:D.points.find(p=>p.ref.tag===d.target);point=row;mode='detail';$('modal').close();render();return}if(d.camera){scene?.camera(d.camera);return}
 if(d.area){chooseZone(d.area);return}
 if(d.action==='trace'||d.trace!==undefined){trace(Number(d.trace||0));return}
 if(d.mode){
  if(d.mode==='learn')lesson(index)
  if(d.mode==='lab')lab(quiz)
  if(d.mode==='list'){if(mode!=='detail')filter={word:'',zone:'',quality:''};mode='list';render(false)}
  return
 }
 if(d.step!==undefined){$('modal').close();if(mode==='lab'&&!d.return)lab(+d.step);else lesson(+d.step);return}
 if(d.question!==undefined){$('modal').close();lab(+d.question);return}
 if(d.answer!==undefined){answer(+d.answer);return}
 if(d.photo){photo(+d.photo);return}
 if(d.id||d.pick){$('modal').close();point=by[d.id||d.pick];if(d.pick||mode!=='learn')mode='detail'
  render();if(mode==='learn')document.querySelector('[data-id="'+point.id+'"]')?.focus({preventScroll:true});return}
 switch(d.action){
  case 'cycle':cycle();break;case 'map':figures();break;case 'chapters':modal('实机导读　/　课程目录',ch.map((c,i)=>`<button class="item" data-step="${i}"><i>${num(i+1)}</i><span>${c.title}</span>→</button>`).join(''));break
  case 'detail':mode='detail';render(false);break
  case 'next':if(index<ch.length-1)lesson(index+1);else lab(0);break
  case 'reference':sources();break
  case 'photo':photo(point.photo);break
  case 'close':$('modal').close();break
  case 'quiz':lab(index);break
  case 'nextq':if(quiz<ch.length-1)lab(quiz+1);else records();break
  case 'answers':records();break
  case 'restore':$('rate').value=40;$('dt').value=5;calc();break
  case 'reset':filter={word:'',zone:'',quality:''};list();break
  case 'related':filter={word:'',zone:point.zone,quality:''};mode='list';render(false);break
  case 'download':{const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify(D,null,2)],{type:'application/json'}));l.download=D.device+'-course.json';l.click();setTimeout(()=>URL.revokeObjectURL(l.href),2000);break}
 }
})
function initial(){
 const [type,id,field]=location.hash.slice(1).split('/')
 if(type==='point'&&by[id]){mode='detail';point=by[id]}
 if(type==='lesson'&&ch[id-1]){mode='learn';index=id-1;point=by[ch[index].fields.includes(field)?field:ch[index].fields[0]]}
 if(type==='lab'&&ch[id-1]){mode='lab';quiz=id-1;point=by[ch[quiz].fields[0]]}
 render()
}
initial();window.addEventListener('hashchange',initial)
function fallback(note){document.querySelector('.world').classList.add('static');$('status').className='fallback';$('status').textContent=note}
if(location.protocol==='file:')fallback('双击同目录的「学习离心机.cmd」可旋转模型。此处仍可读图和答题。')
else import('./stage.js?v=1.2.0').then(m=>m.start({...A,...D.ports},chooseZone)).then(s=>{scene=s;s.focus(point,true)}).catch(e=>{console.error(e);fallback('三维载入失败。检查 WebGL 和机组文件后刷新，照片和课程仍可用。')})

// Endpoints are in manufacturer diagram pixels. Buttons are offset along leader lines.
const sketches={
 12:[['EVAP_P','蒸发器取压',341,193,254,169],['COND_P','冷凝器取压',377,372,280,421],['EVAP_T','筒底感温区',431,224,431,224],['WATER','左端水温线缆',132,251],['WATER','右端水温线缆',994,251],['GV1_ACT','导叶执行器',612,89]],
 13:[['DGT','排气测温线缆',402,289,313,346],['OILP_DIS','供油取压线缆',564,253,571,248],['OILP_SMP','油箱取压线缆',635,308,827,216],['OILT_SMP','油温线缆',653,320,743,291],['MTRB','轴承测温线缆',604,268,676,211]]}
const papers='<div class="pages"><button data-figure="12">图 12 · 两器</button><button data-figure="13">图 13 · 机头</button></div>'
function waterList(){
 modal('水温线缆　/　查四个通道',papers+'<p>图 12 只标出两端的传感器线缆。请先区分冷水和冷却水，再沿管签确认进、出水方向。下列读数来自照片 02。</p>'+pickRows(['p02-01','p02-02','p02-03','p02-04']))
}
function figures(f){
 const tag=point.ref?.tag,rel={LCW:['WATER'],LCDW:['WATER'],ECW:['WATER'],ECDW:['WATER'],DSH:['DGT','COND_P'],OIL_PD:['OILP_DIS','OILP_SMP'],COND_SAT:['COND_P'],EVAP_SAT:['EVAP_P','EVAP_T'],cond_app:['COND_P','WATER'],evap_app:['EVAP_T','WATER']}
 const keys=rel[tag]||[tag],matches=n=>sketches[n].some(a=>keys.includes(a[0]))
 if(!f)f=matches(13)?13:matches(12)?12:['bearing','oil','compressor'].includes(point.zone)?13:12
 const arr=sketches[f],active=arr.filter(a=>keys.includes(a[0])),src=D.sources.find(a=>a.id==='PHYSICAL'),height=f===12?613:607
 const title=active.length?'本图可查 '+active.map(a=>a[1]).join('、')+'。':'本图未单独标示所选读数。'
 modal('厂家测点图　/　'+(f===12?'两器与水路':'压缩机与润滑'),papers.replace('data-figure="'+f+'"','class="selected" data-figure="'+f+'"')+`
 <div class="drawing"><img src="lesson/fig${f}.png" alt="开利 19XR-CLT-25SS 第18页图 ${f}">
 <svg viewBox="0 0 1090 ${height}" aria-hidden="true">${arr.map(([id,label,x,y,u=x,v=y])=>`<g stroke="${keys.includes(id)?'#ba580b':'#115d59'}" stroke-width="2.6"><path d="M${x} ${y}L${u} ${v}"/><circle fill="#fff" cx="${x}" cy="${y}" r="4"/></g>`).join('')}</svg>
 ${arr.map(([id,label,x,y,u=x,v=y],i)=>`<button class="${keys.includes(id)?'marked':''}" title="${label}" aria-label="${label}" data-target="${id}" style="left:${100*u/1090}%;top:${100*v/height}%">${i+1}</button>`).join('')}</div>
 <div class="figurekey">${arr.map(([id,label],i)=>`<button class="${keys.includes(id)?'marked':''}" data-target="${id}">${i+1}　${label}</button>`).join('')}</div>
 <p class="note">${title} 点击编号查看代表字段。${f===12?'图中两端只标水温线缆，未指定四个水口。原图称筒底探头为蒸发饱和温度传感器。这里联系液温理解其位置，固件映射待核。':'机头图为 19XRV 参考图。线缆引向相关部件，实机隐藏探头的安装位置待核。'}</p>
 <a class="plain" target="_blank" href="${src.url}">开利 19XR-CLT-25SS 第 18 页 ↗</a>`)
}
function pickRows(ids){return ids.map(id=>indexRow(by[id]).replace('data-id=', 'data-pick=')).join('')}
const pathData={
 evap:['吸热蒸发','蒸发器','低压的制冷剂液体吸收冷水的热量，逐渐汽化。水走管内，制冷剂在管外换热。两种介质正常时彼此隔开。','先找冷水进、出水温度，再找制冷剂液温。','02-01 02-02 02-08'],
 comp:['压缩升温','压缩机','叶轮对蒸气做功，扩压器将一部分动能转为压力能。排气温度通常高于冷凝压力对应的饱和温度。','用同一页的两个温度核算排气过热度。','03-04 03-03 03-05'],
 cond:['冷凝放热','冷凝器','高压蒸气先降温，随后凝结成液体。冷却水把热量送往冷却塔。稳定运行且忽略其他散热时，排出的热量近似等于蒸发吸热量加压缩功。','这里的冷却水出水比进水低。先查状态、流向和同步性。','02-03 02-04'],
 throttle:['节流降压','节流元件','高压液体经过节流，压力下降，部分制冷剂闪发成蒸气。近似绝热且没有轴功时，节流前后的比焓近似相等。混合物再流向蒸发器。','以下两项只表示高低压侧的壳压，不能直接当作节流元件两端的压差。实物阀型与位置待查。','07-02 07-01']
}
function cycle(k=({motor:'comp',compressor:'comp',cond:'cond',condWater:'cond'})[point.zone]||'evap'){
 const [name,part,why,guide,fields]=pathData[k]
 modal('制冷循环　/　从水路追到冷媒',`<div class="pathlab"><div class="circuit">
 <svg viewBox="0 0 320 288" aria-hidden="true"><defs><linearGradient id="thermal" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f9b865"/><stop offset="1" stop-color="#7bdacb"/></linearGradient></defs>
 <g stroke="url(#thermal)" stroke-width="3" fill="none"><rect x="47" y="45" width="226" height="198" rx="40"/></g>
 <path fill="#f9b865" d="M41 102l6 -12 6 12z M267 90l6 12 6 -12z"/><path fill="#7bdacb" d="M41 202l6 -12 6 12z M267 190l6 12 6 -12z"/>
 <g font-size="12" text-anchor="middle"><text x="160" y="17" fill="#ffd19d">向冷却水放热 ↑</text><text x="160" y="113" fill="#ffd19d">高压侧</text><text x="160" y="149" fill="#fff" font-size="17">制冷剂</text><text x="160" y="183" fill="#a8eddf">低压侧</text><text x="160" y="282" fill="#a8eddf">↑ 从冷水吸热</text></g></svg>
 ${Object.entries(pathData).map(([id,[s,n]],i)=>`<button data-cycle="${id}" aria-pressed="${k===id}"><small>0${i+1}</small> ${n}</button>`).join('')}</div>
 <div id="process"><div class="pair">典型稳态制冷循环 · 点击环路部件</div><h2>${name}</h2><p>${why}</p><p class="hint">${guide}</p>${pickRows(fields.split(' ').map(id=>'p'+id))}</div></div><p class="note">点击一项，对照照片与机身位置。流程图说明能量与物态变化，未按现场管线绘制。各页照片的读数不能拼成一次稳态循环。</p>`)
}
