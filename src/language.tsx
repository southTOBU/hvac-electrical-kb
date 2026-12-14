import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Edition } from './data/editions';

export const modes = ['en-NZ','dual','zh-CN'] as const;
export type Language = typeof modes[number];
const key='field-master.language';
const dictionary = {
  library:['Library','知识书架'], field:['Field bay','现场舱'], casebook:['Casebook','工单库'], exam:['Drills & exams','考核与口述'],
  search:['Search all','全库检索'], notes:['Training notes','训练说明'], path:['Study plan','学习路径'],
  map:['Prerequisites','前置图谱'], sources:['Sources','资料溯源'], alarms:['Alarm codes','报警速查'],
  trees:['Fault trees','排故树'], spoken:['Spoken drills','口述训练'], nz:['NZ handover','NZ 交付'],
  read:['Read','精读'], quiz:['Topic test','本节测验'], station:['Open station','进入台位'],
  core:['Core','核心'], extended:['Extended','进阶'], done:['Read','已读'], mark:['Mark as read','标为已读'],
  pending:['ZH source · translation pending','中文原文 · 待翻译'], back:['Contents','目录'],
  practical:['Practical','实操盲考'], paper:['Written','笔试组卷'], review:['Review','错题本'],
  team:['Plant & site','综合现场'], electrical:['Electrical & controls','电控实测'], process:['Refrigeration & service','热力与工艺'],
  stations:['All stations','全部台位'], take:['Measure & log','测量并记录'], taken:['Logged','已记入本轮'],
  tools:['Test points','仪表与测点'], evidence:['Measurement log','测量记录'], inspection:['Inspect','机理剖面'],
  sound:['Instrument sounds','仪器音效'], theme:['Change theme','切换到下一主题'], language:['Language','语言'],
} as const;
export function labels(mode:Language) {
  return (id:keyof typeof dictionary)=>dictionary[id][mode==='zh-CN'?1:0];
}
const LanguageContext=createContext<{mode:Language;set:(value:Language)=>void}>({mode:'en-NZ',set:()=>{}});
export function LanguageProvider({children}:{children:ReactNode}) {
  const [mode,set]=useState<Language>(()=>{
    try { return modes.find(m=>m===localStorage.getItem(key))??'en-NZ'; } catch { return 'en-NZ'; }
  });
  useEffect(()=>{
    document.documentElement.lang=mode==='zh-CN'?'zh-CN':'en-NZ';
    try { localStorage.setItem(key,mode); } catch { /* In-memory only. */ }
  },[mode]);
  return <LanguageContext.Provider value={{mode,set}}>{children}</LanguageContext.Provider>;
}
export function useLanguage() {
  const {mode,set}=useContext(LanguageContext);
  const zh=mode==='zh-CN';
  const pick=<T,>(en:T,zhText:T):T=>zh?zhText:en;
  return {mode,set,zh,pick,t:labels(mode)};
}

export function useEdition<T extends {id:string}>(entry:Edition<T>) {
  const {mode,t,zh}=useLanguage();
  const [hint,show]=useState('');
  const original=mode==='dual' && hint===entry.source.id;
  const value=zh||original?entry.source:entry.english??entry.source;
  const control=!zh && <span className="edition">
    {entry.pending && <span>{t('pending')}</span>}
    {mode==='dual' && entry.english && <button type="button" className="text-btn" aria-pressed={original}
      onClick={()=>show(original?'':entry.source.id)}>{original?'Show English':'中文对照'}</button>}
  </span>;
  return {value,control,lang:value===entry.source?'zh-CN':'en-NZ'};
}
