"""Refresh the versioned field-study pack from a verified reconstruction export."""
import json, hashlib, shutil, sys, time
from pathlib import Path

source=Path(sys.argv[1]).resolve()
out=Path(__file__).resolve().parents[1]/'public/field-study'
def read(f):return json.loads((source/f).read_text(encoding='utf-8'))
def digest(f):
    with f.open('rb') as h:return hashlib.file_digest(h,'sha256').hexdigest()
def need(ok, why):
    if not ok:raise ValueError(why)
def publish(temp, dest):
    for attempt in range(7):
        try:
            temp.replace(dest)
            return
        except PermissionError:
            if attempt==6:raise
            time.sleep(0.05*2**attempt)
files={}
def include(f,sha=None):
    p=(source/f).resolve()
    need(p.is_relative_to(source) and p.is_file() and not Path(f).is_absolute() and '..' not in Path(f).parts,f)
    signature=digest(p)
    need(not sha or signature==sha, 'Hash mismatch '+f)
    files[f]=signature

manifest=read('architecture/manifest.v2.json')
include('catalog.json')
catalog=read('catalog.json')
need(hashlib.sha256(json.dumps(catalog,sort_keys=True,ensure_ascii=False,allow_nan=False,separators=(',',':')).encode()).hexdigest()==manifest['catalogSha256'],'Catalog revision mismatch')
course=read('lesson/course.json')
need(course['version']=='1.2.0','Check course migration')
for f in ('atlas.html','mesh.html','teaching.html','lesson/stage.js','lesson/course.js','lesson/course.json','lesson/lesson.js','lesson/lesson.css','lesson/fig12.png','lesson/fig13.png','web_vendor/LICENSE'):
    include(f)
for folder,extension in [('web_vendor','*.js'),('architecture/proof4k','*.png'),('web_media','*.jpg'),('web_media','*.png')]:
    for p in (source/folder).rglob(extension):include(p.relative_to(source).as_posix())
for row in course['photos']:include('lesson/'+row['file'],row['previewSha256'])
for row in course['fieldFrames'].values():include('lesson/'+row['file'],row['sha256'])
units=[]
qa=read('qa/r2/extended_validation.json')
# Count of selected frames in the capture log for this release, independent of registration.
selected={'CH-B1-02':352,'CH-B1-04':295}
for u in manifest['instances']:
    slug=u['slug']
    need(slug in ('centrifugal','screw'),slug)
    include(slug+'/preview.jpg')
    a=u['capture']
    audit=a['audit']
    stats=read(f'qa/r2/{slug}.json')
    scan=dict(registered=sum(audit['registered'].values()),selected=selected[u['id']],mean=audit['mean'],
              common=audit['cross_video'],above=a['cameraHeight']['all']['above']['compressor']['count'],
              azimuth=a['cameraHeight']['all']['azimuth8'],patch=stats['faces'],total=qa[slug][slug+'_enhanced.glb']['triangles'],
              splats=stats['totalSplats'],visible=stats['observedSplats'],added=stats['inferredSplats'])
    assets=[v for v in u['assets3d'] if v['id'] in ('glb','completion','viewer','observed','enhanced-glb')]
    need(len(assets)==len(set(x['id'] for x in assets))==5,slug+' missing study asset')
    for v in assets:include(v['path'],v['sha256'])
    if slug=='centrifugal':
        need(course['meshHash']==u['glbSha256'] and course['completionHash']==next(v['sha256'] for v in assets if v['id']=='completion'),'Course binding failed')
    units.append({k:u[k] for k in ('id','slug','revision','faces','annotations','cameraPresets','glbSha256','manufacturerModel','metric')} |
        dict(assets3d=assets,scan=scan,internal=[]))
# All sources validated before replacing local assets. Publish the index last.
for f,sig in files.items():
    dest=out/f
    need(dest.resolve().is_relative_to(out.resolve()),f)
    if dest.exists() and digest(dest)==sig:continue
    dest.parent.mkdir(parents=True,exist_ok=True)
    temp=dest.with_suffix(dest.suffix+'.part')
    shutil.copyfile(source/f,temp)
    need(digest(temp)==sig,f)
    publish(temp,dest)
# Offline, lightweight index illustrations derived only from the shipping previews.
import cv2
import numpy as np
for u in units:
    slug=u['slug']
    image=cv2.imread(str(out/slug/'preview.jpg'))
    diff=np.max(np.abs(image.astype(np.int16)-image[1,1].astype(np.int16)),axis=2)
    mask=(diff>11).astype(np.uint8)
    count,labels,stats,_=cv2.connectedComponentsWithStats(mask)
    x,y,w,h,size=stats[1+stats[1:,4].argmax()]
    rgba=cv2.cvtColor(image,cv2.COLOR_BGR2BGRA)
    rgba[:,:,3]=cv2.GaussianBlur(cv2.morphologyEx(mask,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))*255,(3,3),0)
    region=rgba[y:y+h,x:x+w]
    print(slug,x,y,w,h)
    cv2.imwrite(str(out/slug/'thumb.webp'),region,[cv2.IMWRITE_WEBP_QUALITY,88])
tmp=out/'study.part'
tmp.write_text(json.dumps(dict(version=1,units=units,diagrams=catalog['diagrams'],course=course['version'],files=files),ensure_ascii=False),encoding='utf-8')
index=out/'study.json'
if index.exists() and digest(index)==digest(tmp):
    tmp.unlink()
else:
    publish(tmp,index)
print(len(files),'files,',sum((out/f).stat().st_size for f in files),'B')
