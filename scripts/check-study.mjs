import assert from 'node:assert/strict'
import {readFileSync, existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
const root='public/field-study/'
const read=f=>JSON.parse(readFileSync(f,'utf8'))
const index=read(root+'study.json')
assert.equal(index.units.length,2)
for(const u of index.units){
 const a=u.annotations.filter(x=>x.evidence==='observed')
 const b=u.annotations.filter(x=>x.evidence==='reference')
 assert.equal(a.length,6)
 assert.equal(u.cameraPresets.length,10)
 assert.equal(u.faces+u.scan.patch,u.scan.total)
 assert.equal(u.scan.splats,u.scan.added+u.scan.visible)
 assert.equal(u.scan.registered,u.scan.selected)
 assert.equal(u.internal.length,0)
 for(const x of a){
  assert(u.cameraPresets.some(v=>v.id===x.presetId))
  assert(existsSync(root+x.field.path)&&existsSync(root+x.field.aligned.path))
  assert(x.surface.face<u.faces && x.anchor.length===3)
 }
 for(const x of b)assert(!x.anchor && index.diagrams.some(d=>d.id===x.assetId&&existsSync(root+d.path)))
 for(const id of ['glb','completion','enhanced-glb','viewer','observed']){
  const model=u.assets3d.find(a=>a.id===id)
  assert(model && index.files[model.path]===model.sha256,'Missing asset '+id)
 }
 for(const asset of u.assets3d){
  assert.equal(createHash('sha256').update(readFileSync(root+asset.path)).digest('hex'),asset.sha256)
 }
 console.log(u.id,u.scan.registered,a.length,b.length,u.scan.total)
}
const c=read(root+'lesson/course.json')
assert.equal(c.meshHash,index.units.find(u=>u.slug==='centrifugal').assets3d.find(a=>a.id==='glb').sha256)
assert.equal(c.points.length,75)
assert.equal(c.points.filter(p=>p.probe!==null).length,0)
assert.equal(Object.keys(c.ports).length,4)
for(const p of c.photos)assert(existsSync(root+'lesson/'+p.file))
for(const f of Object.values(c.fieldFrames))assert(existsSync(root+'lesson/'+f.file))
for(const [f,sha] of Object.entries(index.files)){
 const bytes=readFileSync(root+f)
 assert.equal(createHash('sha256').update(bytes).digest('hex'),sha,f)
 if(f.endsWith('.glb')){
  assert.equal(bytes.toString('ascii',0,4),'glTF')
  assert.equal(bytes.readUInt32LE(8),bytes.length)
 }
}
console.log('Field study assets, bindings and evidence OK')
