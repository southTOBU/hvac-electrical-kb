import {articles,parseMarkdownFile} from './contentStore';
import type {KnowledgePoint} from '../types';
import type {Edition} from './editions';

// Shared by the reader and the full text search. The shelf only needs the front matter.
const raw = import.meta.glob('../../content/kb/**/*.md', {
  query: '?raw', import: 'default', eager:true,
}) as Record<string,string>;

function withText(kp:KnowledgePoint,language:string){
  const text=raw[`../../content/kb/${kp.domain}/${kp.slug}${language}.md`];
  if(!text)throw new Error('Missing chapter '+kp.id+language);
  const {body,sections,footnotes}=parseMarkdownFile(text);
  return {...kp,body,sections,footnotes};
}
export const fullArticles:Record<string,Edition<KnowledgePoint>>=Object.fromEntries(
  Object.entries(articles).map(([key,entry])=>[key,{
    source:withText(entry.source,''),
    english:entry.english && withText(entry.english,'.en'),
    pending:entry.pending,
  }])
);
