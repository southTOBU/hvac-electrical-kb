export type UnitId='centrifugal'|'screw';
export type Vec=[number,number,number];
export interface Pose {id:string;position:Vec;target:Vec;fov:number}
export interface Focus {id:string;label:string;note:string;anchor:Vec;field:{path:string;frame:string;aligned:{path:string}};evidence:'observed'}
export interface Ref {label:string;id:string;presetId:string;assetId:string;evidence:'reference';note:string;xywh:[number,number,number,number]}
export interface FieldUnit{
 id:string;slug:UnitId;revision:string;faces:number;internal:unknown[];
 assets3d:{id:string;bytes:number;path:string;sha256:string}[];
 scan:{registered:number;selected:number;mean:number;common:number;above:number;azimuth:number[];patch:number;total:number;splats:number;visible:number;added:number};
 annotations:(Focus|Ref)[];cameraPresets:Pose[];
}
export interface Study {version:number;units:FieldUnit[];diagrams:{id:string;path:string;sourceTitle:string;pdfPage:number}[];course:string;files:Record<string,string>}
export interface Point {id:string;zone:string;port?:string;label:string;photo:number;box:number[];raw:string;unit:string;note:string;caution:string;probe:unknown;ref:{tag?:string}}
export interface Course {points:Point[];photos:{id:number;file:string}[];version:string;meshHash:string;chapters:unknown[];areas:Record<string,{label:string;note:string;anchor:Vec;direction:Vec;precision:string;field:string}>;ports:Record<string,{field:string;anchor:Vec;direction:Vec;note:string;frames:string[];precision:string}>;fieldFrames:Record<string,{file:string;caption:string}>}
export const root='/field-study/';
export const observed=(u:FieldUnit)=>u.annotations.filter((x):x is Focus=>x.evidence==='observed');
export const references=(u:FieldUnit)=>u.annotations.filter((x):x is Ref=>x.evidence==='reference');
export const fieldNames:Record<UnitId,string[]>={
 centrifugal:['Upper casing','Controller','Pipe elbow','Front shell','End plate','Casting'],
 screw:['Compressor housing','Cabinet','Copper pipe','Lower shell','Bolted cover','Rear pipe']
};
export const portNames:Record<string,string>={ECW:'Chilled return · lower',LCW:'Chilled supply · upper',ECDW:'Condenser inlet · lower',LCDW:'Condenser outlet · upper, inferred'};
export async function checked(path:string,sha256:string,signal:AbortSignal) {
 const r=await fetch(root+path,{signal});
 if(!r.ok)throw Error(path);
 const data=await r.arrayBuffer();
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),x=>x.toString(16).padStart(2,'0')).join('');
 if(hash!==sha256)throw Error('File changed: '+path);
 return data;
}
export const practiceHref=(slug:UnitId,anchor:string)=>'#/field/models/'+slug+'/'+anchor;

export function areaFor(c:Course|null,id:string){
 if(!c||!id.startsWith('area-'))return;
 const q=c.points.find(p=>p.id===id.slice(5));
 if(!q||q.port||!Object.hasOwn(c.areas,q.zone))return;
 return {q,area:c.areas[q.zone]};
}
export const areaNames:Record<string,string>={evap:'Evaporator',cond:'Condenser',panel:'Controller',motor:'Motor',bearing:'Bearing area',oil:'Lubrication',compressor:'Compressor'};
