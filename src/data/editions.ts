// Only copy may vary. IDs, ordering, evidence, branches and scoring always belong to the source.
const fixed = new Set([
  'id','caseNo','region','family','jobType','linkedKps','sources',
  'status','instrumentId','test','start','next','kps','likelihood','source','diagram','sectionId',
  'answer','unsafe','unit','order','nzJobSheetEn',
]);

export function overlay<T>(source:T, translation:unknown):T {
  function visit(base:unknown, patch:unknown):unknown {
    if (typeof base==='string') return typeof patch==='string' && patch.trim() ? patch : base;
    if (!base || !patch || typeof base!=='object' || typeof patch!=='object') return base;
    const fields=patch as Record<string,unknown>;
    if (Array.isArray(base)) return base.map((item,i)=>{
      const key=typeof item==='object' && item?.id && !Array.isArray(patch) ? item.id : i;
      const candidate=fields[key];
      if (item?.id && candidate && typeof candidate==='object' && 'id' in candidate && candidate.id!==item.id) return item;
      return visit(item,candidate);
    });
    return Object.fromEntries(Object.entries(base).map(([k,v])=>[
      k, fixed.has(k) || (k==='instrument' && 'outcomes' in base) || !Object.hasOwn(fields,k) ? v : visit(v,fields[k]),
    ]));
  }
  return visit(source,translation) as T;
}

export type Edition<T> = { source:T; english?:T; pending:boolean };
export function edition<T>(source:T, patch:unknown):Edition<T> {
  if (!patch || typeof patch!=='object') return {source,pending:true};
  const english=overlay(source,patch);
  return {source,english,pending:!('complete' in patch && patch.complete===true)};
}
