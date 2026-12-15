import MiniSearch from 'minisearch';
import type {SearchHit} from '../types';
import { ALL_FIELD_CASES } from './caseStudies';
import { OEM_ALARMS } from './oemAlarms';
import { SPOKEN_DRILLS } from './spokenDrills';
import { labs } from './labCatalog';
import { DOMAIN_EN, scenes, TS_TREES, treeEditions, caseEditions } from './contentStore';
import { fullArticles as articles } from './fullArticles';

const KP_LIST=Object.values(articles).map(entry=>entry.source);
/* 4. MiniSearch Full-Text Index (CN + EN + Alarm Codes + Drills) */
interface IndexDoc {
  docId: string;
  kind: SearchHit['kind'];
  rawId: string;
  title: string;
  enTitle?: string;
  subtitle: string;
  enSubtitle?: string;
  text: string;
  domain?: string;
}

const searchDocs: IndexDoc[] = [
  ...scenes
    .flatMap(scene=>scene.hotspots.map(h=>({
      docId: `photo:${h.id}`, kind: 'photo' as const, rawId: h.id,
      title: `${h.code} · ${h.name}`,
      enTitle: `${h.enCode ?? h.code} · ${h.enName ?? h.name}`,
      subtitle: scene.title,
      enSubtitle: scene.enTitle ?? scene.title,
      text: `${h.oneLiner} ${h.detailLine} ${h.enOneLiner ?? ''} ${h.enDetailLine ?? ''} ${h.linkedKp}`,
    }))),
  ...labs.map(lab => ({
    docId: `lab:${lab.id}`, kind: 'lab' as const, rawId: lab.id,
    title: lab.title, enTitle: lab.enTitle ?? lab.title,
    subtitle: '实验室', enSubtitle: 'Field Bay Station',
    text: `${lab.title} ${lab.enTitle ?? ''} ${lab.task}`,
  })),
  ...KP_LIST.map((kp) => ({
    docId: `kp:${kp.id}`,
    kind: 'kp' as const,
    rawId: kp.id,
    title: kp.title,
    enTitle: articles[kp.id].english?.title ?? kp.title,
    subtitle: `${kp.domainTitle} · ${kp.id}`,
    enSubtitle: `${DOMAIN_EN[kp.domain] ?? kp.domainTitle} · ${kp.id}`,
    text: `${kp.title} ${kp.summary} ${kp.tags.join(' ')} ${kp.bilingualTerms.join(' ')} ${kp.body} ${articles[kp.id].english?.title??''} ${articles[kp.id].english?.summary??''} ${articles[kp.id].english?.body??''}`,
    domain: kp.domain,
  })),
  ...TS_TREES.map((ts) => ({
    docId: `ts:${ts.id}`,
    kind: 'ts' as const,
    rawId: ts.id,
    title: ts.title,
    enTitle: treeEditions[ts.id].english?.title ?? ts.title,
    subtitle: `排故盲测树 · ${ts.appliesTo}`,
    enSubtitle: `Fault tree · ${treeEditions[ts.id].english?.appliesTo ?? ts.appliesTo}`,
    text: `${ts.title} ${ts.summary} ${ts.symptoms} ${ts.faults.map((f) => f.title).join(' ')} ${treeEditions[ts.id].english?.title??''} ${treeEditions[ts.id].english?.symptoms??''}`,
    domain: 'ts',
  })),
  ...OEM_ALARMS.map((al) => ({
    docId: `alarm:${al.code}-${al.brand}`,
    kind: 'alarm' as const,
    rawId: al.code,
    title: `[${al.code}] ${al.nameZh}`,
    enTitle: `[${al.code}] ${al.nameEn}`,
    subtitle: `${al.brand} · ${al.nameEn}`,
    enSubtitle: `${al.brand} · ${al.resetPolicy}`,
    text: `${al.code} ${al.brand} ${al.nameEn} ${al.nameZh} ${al.firstCheck30s} ${al.enFirstCheck30s ?? ''} ${al.trapWarning}`,
    domain: 'chiller',
  })),
  ...SPOKEN_DRILLS.map((dr) => ({
    docId: `drill:${dr.id}`,
    kind: 'drill' as const,
    rawId: dr.id,
    title: dr.title,
    enTitle: dr.enTitle ?? dr.title,
    subtitle: `15 秒现场口述闪卡 · ${dr.category}`,
    enSubtitle: `15s Spoken Drill · ${dr.category}`,
    text: `${dr.title} ${dr.enTitle ?? ''} ${dr.scenario} ${dr.enScenario ?? ''} ${dr.cnSpoken20s} ${dr.enFieldPhrase}`,
    domain: dr.category,
  })),
  ...ALL_FIELD_CASES.map((c) => ({
    docId: `case:${c.id}`,
    kind: 'case' as const,
    rawId: c.id,
    title: `${c.caseNo} · ${c.title}`,
    enTitle: `${c.caseNo} · ${caseEditions[c.id].english?.title ?? c.title}`,
    subtitle: `${c.region} 实战卷宗 · ${c.equipment} · ${c.familyLabel}`,
    enSubtitle: `${c.region} Case · ${caseEditions[c.id].english?.equipment ?? c.equipment}`,
    text: `${c.caseNo} ${c.title} ${c.subtitle} ${c.equipment} ${c.familyLabel} ${c.skillTags.join(' ')} ${c.stage1ClientCall.rawComplaint} ${c.stage5RepairAndSignOff.rootCauseFinal} ${caseEditions[c.id].english?.title??''} ${caseEditions[c.id].english?.stage1ClientCall.rawComplaint??''}`,
    domain: c.family,
  })),
];

const miniSearch = new MiniSearch<IndexDoc>({
  idField: 'docId',
  fields: ['title', 'enTitle', 'subtitle', 'text'],
  storeFields: ['kind', 'rawId', 'title', 'enTitle', 'subtitle', 'enSubtitle', 'text', 'domain'],
  tokenize: (str) => {
    const words = str.toLowerCase().match(/[a-z0-9._-]+|[\u4e00-\u9fff]{1,2}/g) || [];
    return words;
  },
  searchOptions: {
    boost: { title: 4, enTitle: 4, subtitle: 2 },
    prefix: true,
    fuzzy: 0.15,
  },
});
miniSearch.addAll(searchDocs);

export function searchKnowledge(query: string, limit = 24): SearchHit[] {
  const q = query.trim();
  if (!q) return [];
  const lower = q.toLowerCase();

  // Exact ID, title, subtitle and body matches outrank every token-only result.
  const hitsMap = new Map<string, SearchHit>();

  for (const doc of searchDocs) {
    let score = 0;
    if (doc.rawId.toLowerCase() === lower) score += 1000;
    else if (doc.title.toLowerCase().includes(lower) || (doc.enTitle ?? '').toLowerCase().includes(lower)) score += 300;
    else if (doc.subtitle.toLowerCase().includes(lower) || (doc.enSubtitle ?? '').toLowerCase().includes(lower)) score += 140;
    else if (doc.text.toLowerCase().includes(lower)) score += 45;

    if (score > 0) {
      hitsMap.set(doc.docId, {
        kind: doc.kind,
        id: doc.rawId,
        title: doc.title,
        enTitle: doc.enTitle,
        subtitle: doc.subtitle,
        enSubtitle: doc.enSubtitle,
        snippet: doc.text.slice(0, 120),
        domain: doc.domain,
        score,
      });
    }
  }

  for (const res of miniSearch.search(q).slice(0, limit)) {
    const docId = String(res.id);
    // A longer query accumulates many token matches. Use that score only to
    // break ties within a tier, preserving its ordering with a bounded transform.
    const relevance = 40 * (res.score / (1 + res.score));
    const literal = hitsMap.get(docId);
    if (literal) {
      literal.score += relevance;
    } else {
      hitsMap.set(docId, {
        kind: res.kind as SearchHit['kind'],
        id: String(res.rawId),
        title: String(res.title),
        enTitle: res.enTitle ? String(res.enTitle) : undefined,
        subtitle: String(res.subtitle),
        enSubtitle: res.enSubtitle ? String(res.enSubtitle) : undefined,
        snippet: String(res.text).slice(0, 120),
        domain: res.domain ? String(res.domain) : undefined,
        score: relevance,
      });
    }
  }

  return [...hitsMap.values()].sort((a, b) => b.score - a.score).slice(0, limit);
}
