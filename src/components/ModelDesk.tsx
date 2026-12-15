import {ChillerStudy} from './ChillerStudy';
import { useEffect,useState } from 'react';
import { useLanguage } from '../language';
import { checked,root,type Study,type Course,type UnitId } from '../data/study';

export default function ModelDesk({slug}:{slug:UnitId}){
 const {pick:p}=useLanguage();
 const [data,set]=useState<{index:Study;course:Course|null}>();
 const [failed,fail]=useState(false);
 useEffect(()=>{
   const stop=new AbortController();
   const run=async()=>{
    const index:Study=await (await fetch(root+'study.json',{signal:stop.signal,cache:'no-store'})).json();
    if(index.version!==1||!index.units.some(u=>u.slug===slug))throw Error('Study pack version');
    let course:Course|null=null;
    if(slug==='centrifugal'){
       const buf=await checked('lesson/course.json',index.files['lesson/course.json'],stop.signal);
       course=JSON.parse(new TextDecoder().decode(buf)) as Course;
       if(course.version!==index.course||course.meshHash!==index.units.find(u=>u.slug===slug)?.assets3d.find(a=>a.id==='glb')?.sha256)throw Error('Different mesh');
    }
    if(!stop.signal.aborted)set({index,course});
   };
   run().catch(()=>{if(!stop.signal.aborted)fail(true)});
   return ()=>stop.abort();
 },[slug]);
 if(failed)return <p role="alert">{p('Local model pack missing or changed. Check the import before using the anchors.','本机教学包缺失或版本已变化，请核对导入记录。')} <a href="#/library/chiller">{p('Read chiller fundamentals','继续学习冷机基础')}</a></p>;
 if(!data)return <output>{p('Checking the field record…','正在核对实训清单…')}</output>;
 const unit=data.index.units.find(u=>u.slug===slug);
 return unit?<ChillerStudy unit={unit} index={data.index} course={data.course}/>:null;
}
