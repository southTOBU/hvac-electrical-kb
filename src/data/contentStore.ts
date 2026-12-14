import MiniSearch from 'minisearch';
import taxonomyRaw from '../../content/taxonomy.json';
import texts from '../../content/en-NZ.json';
import { edition, type Edition } from './editions';
import type {
  DomainSpec,
  KbSection,
  KnowledgePoint,
  SearchHit,
  SafetyLevel,
  TrackFilter,
  TroubleshootingTree,
} from '../types';
import { OEM_ALARMS } from './oemAlarms';
import { SPOKEN_DRILLS } from './spokenDrills';
import { ALL_FIELD_CASES } from './caseStudies';
import { labs } from './labCatalog';
import { SOFT_DOOR_SCENE, SOFT_INSIDE_SCENE, VFD_DOOR_SCENE, VFD_INSIDE_SCENE, WEBCTRL_MAIN_SCENE, WEBCTRL_OVERRIDE_SCENE } from './realPlantHotspots';

const rawKbModules = import.meta.glob('../../content/kb/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const rawTsModules = import.meta.glob('../../content/troubleshooting/*.json', {
  import: 'default',
  eager: true,
}) as Record<string, TroubleshootingTree>;

// Top retained electrical KPs marked S-tier priority for 2027 Spring & 2028 NZ tracks
const RETAINED_S_PRIORITY = new Set([
  'fund.three-phase',
  'motor.starting',
  'motor.reversing',
  'motor.nameplate',
  'comp.csr',
  'comp.capacitors',
  'comp.winding-test',
  'comp.crankcase-heater',
  'ctrl.contactor',
  'ctrl.thermal-relay',
  'ctrl.pressure-switch',
  'ctrl.solenoid-valve',
  'ctrl.reversing-valve',
  'inv.architecture',
  'inv.ipm',
  'inv.eev',
  'sens.ntc',
  'sens.pressure-transducer',
  'sens.rs485',
  'draw.control-circuit',
  'draw.typical-circuits',
  'draw.hvac-schematic',
  'meter.clamp',
  'meter.megger',
  'safe.loto',
  'safe.earthing-systems',
  'bas.chiller',
  'bas.pumps-towers',
  'bas.vrf',
]);

function parseYamlArray(val: string | undefined): string[] {
  if (!val) return [];
  const trimmed = val.trim();
  if (!trimmed.startsWith('[') || !trimmed.endsWith(']')) return [];
  const inner = trimmed.slice(1, -1).trim();
  if (!inner) return [];
  return inner
    .split(',')
    .map((s) => s.trim().replace(/^['"]|['"]$/g, ''))
    .filter(Boolean);
}

function parseMarkdownFile(raw: string): {
  meta: Record<string, string>;
  body: string;
  sections: KbSection[];
  footnotes: Record<string, string>;
} {
  const normalized = raw.replace(/\r\n/g, '\n');
  const m = normalized.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const meta: Record<string, string> = {};
  let body = normalized;

  if (m) {
    for (const line of m[1].split('\n')) {
      const idx = line.indexOf(':');
      if (idx > 0) {
        const k = line.slice(0, idx).trim();
        const v = line.slice(idx + 1).trim();
        meta[k] = v;
      }
    }
    body = m[2].trim();
  }

  const footnotes: Record<string, string> = {};
  const cleanLines: string[] = [];
  for (const line of body.split('\n')) {
    const fm = line.match(/^\[\^(\w+)\]:\s*(.+)$/);
    if (fm) {
      footnotes[fm[1]] = fm[2].trim();
    } else {
      cleanLines.push(line);
    }
  }

  const cleanedBody = cleanLines.join('\n').trim();
  const sections: KbSection[] = [];
  const parts = cleanedBody.split(/^##\s+(.+)$/m);
  for (let i = 1; i < parts.length; i += 2) {
    const heading = parts[i].trim();
    const content = (parts[i + 1] ?? '').trim();
    if ((heading === '参考依据' || heading === 'References') && content === '') continue;
    sections.push({ heading, content });
  }

  return { meta, body: cleanedBody, sections, footnotes };
}

/* 1. Domains */
export const DOMAINS: DomainSpec[] = taxonomyRaw.domains.map((d, idx) => ({
  id: d.id,
  title: d.title,
  summary: d.description,
  order: d.order ?? idx,
}));

export const DOMAIN_BY_ID: Record<string, DomainSpec> = Object.fromEntries(
  DOMAINS.map((d) => [d.id, d])
);

/* 2. Troubleshooting Trees */
const treeSpecs = taxonomyRaw.domains.flatMap((d) =>
  'trees' in d && Array.isArray(d.trees) ? d.trees : []
);
export const TS_TREES: TroubleshootingTree[] = treeSpecs
  .map((tSpec) => Object.values(rawTsModules).find((m) => m.id === tSpec.id))
  .filter(t => t !== undefined);

export const TS_BY_ID: Record<string, TroubleshootingTree> = Object.fromEntries(
  TS_TREES.map((t) => [t.id, t])
);

function versions<T extends {id:string}>(records:T[], translations:Record<string,unknown>) {
  return Object.fromEntries(records.map(record=>[record.id,edition(record,translations[record.id])]));
}
export const treeEditions=versions(TS_TREES,texts.trees);
export const caseEditions=versions(ALL_FIELD_CASES,texts.cases);

/* 3. Knowledge Points */
const rawByKpId: Record<string, string> = {};
for (const [filePath, content] of Object.entries(rawKbModules)) {
  if (filePath.endsWith('.en.md')) continue;
  const norm = filePath.replace(/\\/g, '/');
  const match = norm.match(/\/content\/kb\/([^/]+)\/([^/]+)\.md$/);
  if (match) {
    rawByKpId[`${match[1]}.${match[2]}`] = content;
  }
}

const tempKps: KnowledgePoint[] = [];
for (const dom of taxonomyRaw.domains) {
  const listed = new Set(dom.kps.map(k => k.id));
  const additions = Object.keys(rawByKpId)
    .filter(id => id.startsWith(`${dom.id}.`) && !listed.has(id))
    .sort().map(id => ({ id, title: id }));
  for (const item of [...dom.kps, ...additions]) {
    const slug = item.id.split('.')[1] ?? item.id;
    const rawMd = rawByKpId[item.id] ?? '';
    const { meta, body, sections, footnotes } = parseMarkdownFile(rawMd);

    const safetyVal = (meta.safety || 'none').replace(/^['"]|['"]$/g, '') as SafetyLevel;
    const levelNum = Number(meta.level || 2);
    const parsedTracks = parseYamlArray(meta.tracks).filter(
      (t): t is 'cn-2027' | 'nz-2028' => t === 'cn-2027' || t === 'nz-2028'
    );
    const rawPrio = (meta.priority || '').replace(/^['"]|['"]$/g, '');
    const priority: 'S' | 'A' | 'B' =
      rawPrio === 'S' || rawPrio === 'A' || rawPrio === 'B'
        ? rawPrio
        : RETAINED_S_PRIORITY.has(item.id)
          ? 'S'
          : 'A';

    tempKps.push({
      id: item.id,
      domain: dom.id,
      domainTitle: dom.title,
      slug,
      title: (meta.title || item.title).replace(/^['"]|['"]$/g, ''),
      summary: (meta.summary || '').replace(/^['"]|['"]$/g, ''),
      level: levelNum === 1 || levelNum === 2 || levelNum === 3 ? levelNum : 2,
      prereqs: parseYamlArray(meta.prereqs),
      dependents: [],
      related: parseYamlArray(meta.related),
      troubleshootingIds: [],
      tags: parseYamlArray(meta.tags),
      safety: safetyVal === 'high' || safetyVal === 'low' ? safetyVal : 'none',
      tracks: parsedTracks.length ? parsedTracks : ['cn-2027', 'nz-2028'],
      priority,
      bilingualTerms: parseYamlArray(meta.bilingualTerms),
      body,
      sections,
      footnotes,
      dagLayer: 0,
      dagRow: 0,
    });
  }
}

export const KP_BY_ID: Record<string, KnowledgePoint> = Object.fromEntries(
  tempKps.map((k) => [k.id, k])
);

// Reverse edges: dependents + troubleshootingIds
for (const kp of tempKps) {
  for (const pre of kp.prereqs) {
    if (KP_BY_ID[pre] && !KP_BY_ID[pre].dependents.includes(kp.id)) {
      KP_BY_ID[pre].dependents.push(kp.id);
    }
  }
}
for (const tree of TS_TREES) {
  for (const kpId of tree.kps) {
    if (KP_BY_ID[kpId] && !KP_BY_ID[kpId].troubleshootingIds.includes(tree.id)) {
      KP_BY_ID[kpId].troubleshootingIds.push(tree.id);
    }
  }
}

// Topological longest-path DAG layering
const memoLayer: Record<string, number> = {};
function computeLayer(id: string, visiting = new Set<string>()): number {
  if (memoLayer[id] !== undefined) return memoLayer[id];
  if (visiting.has(id)) return 0;
  visiting.add(id);
  const kp = KP_BY_ID[id];
  if (!kp || kp.prereqs.length === 0) {
    memoLayer[id] = 0;
    return 0;
  }
  let maxPre = 0;
  for (const p of kp.prereqs) {
    if (KP_BY_ID[p]) {
      maxPre = Math.max(maxPre, computeLayer(p, visiting) + 1);
    }
  }
  visiting.delete(id);
  memoLayer[id] = maxPre;
  return maxPre;
}

const layerBuckets: Record<number, KnowledgePoint[]> = {};
for (const kp of tempKps) {
  kp.dagLayer = computeLayer(kp.id);
  if (!layerBuckets[kp.dagLayer]) layerBuckets[kp.dagLayer] = [];
  layerBuckets[kp.dagLayer].push(kp);
}
for (const bucket of Object.values(layerBuckets)) {
  bucket.sort((a, b) => {
    const dA = DOMAIN_BY_ID[a.domain]?.order ?? 99;
    const dB = DOMAIN_BY_ID[b.domain]?.order ?? 99;
    return dA - dB || a.id.localeCompare(b.id);
  });
  bucket.forEach((kp, idx) => {
    kp.dagRow = idx;
  });
}

export const KP_LIST: KnowledgePoint[] = tempKps;

const DOMAIN_EN: Record<string, string> = {
  safe: 'Safe isolation & MEN', meter: 'Test instruments', mind: 'Diagnostic reasoning', ts: 'Fault finding',
  fund: 'Electrical principles', prot: 'Distribution & protection', motor: 'Motors', comp: 'Compressor electrics',
  ctrl: 'Control gear', draw: 'Reading schematics', inv: 'Variable speed drives', sens: 'Sensors & signals',
  bas: 'Building controls', ref: 'Refrigerant circuit', craft: 'Pipework & commissioning',
  chiller: 'Chillers & hydronics', air: 'Air handling', vrf: 'VRF systems', coldchain: 'Retail refrigeration',
};

function article(kp:KnowledgePoint):Edition<KnowledgePoint> {
  const raw=rawKbModules[`../../content/kb/${kp.domain}/${kp.slug}.en.md`];
  if (!raw?.trim()) return {source:kp,pending:true};
  const {meta,body,sections,footnotes}=parseMarkdownFile(raw);
  if (!body) return {source:kp,pending:true};
  const copy=(key:string)=>meta[key]?.replace(/^['"]|['"]$/g,'');
  return {source:kp,pending:!copy('title')||!copy('summary'),english:{
    ...kp,
    domainTitle: DOMAIN_EN[kp.domain] ?? kp.domainTitle,
    title:copy('title')||kp.title,summary:copy('summary')||kp.summary,body,sections,
    footnotes,
  }};
}
export const articles=Object.fromEntries(KP_LIST.map(kp=>[kp.id,article(kp)]));
export const volumes=taxonomyRaw.volumes;
const overrides:Record<string,string>=taxonomyRaw.folderOverrides;
export const folders=volumes.flatMap(v=>v.folders.map((id,index)=>({
  id,volume:v,code:`${v.id}.${String(index+1).padStart(2,'0')}`,
  topics:KP_LIST.filter(k=>(overrides[k.id]??k.domain)===id),
})));
export const contents=folders.flatMap(folder=>folder.topics);

export const KPS_BY_DOMAIN: Record<string, KnowledgePoint[]> = Object.fromEntries(
  DOMAINS.map((d) => [d.id, KP_LIST.filter((k) => k.domain === d.id)])
);

export function filterKpsByTrack(kps: KnowledgePoint[], track: TrackFilter): KnowledgePoint[] {
  if (track === 'all') return kps;
  if (track === 'cn-2027') {
    return kps.filter((k) => k.tracks.includes('cn-2027') && k.priority === 'S');
  }
  return kps.filter((k) => k.tracks.includes('nz-2028'));
}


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

const scenes = [VFD_DOOR_SCENE,VFD_INSIDE_SCENE,SOFT_DOOR_SCENE,SOFT_INSIDE_SCENE,WEBCTRL_MAIN_SCENE,WEBCTRL_OVERRIDE_SCENE];
export const plantHotspots = scenes.flatMap(scene=>scene.hotspots);

export function fieldLinks(kpId:string, zh = true) {
  return [
    ...plantHotspots.filter(h=>h.linkedKp===kpId).map(h=>({href:`#/real-plant/${h.id}`,label:zh?`实景 · ${h.code} ${h.name}`:`Site photo · ${h.enCode ?? h.code} ${h.enName ?? h.name}`})),
    ...OEM_ALARMS.filter(a=>a.linkedKp===kpId).map(a=>({href:`#/thermo-lab/triage/${encodeURIComponent(a.code)}`,label:zh?`报警 · ${a.code} ${a.nameZh}`:`Alarm · ${a.code} ${a.nameEn}`})),
    ...SPOKEN_DRILLS.filter(d=>d.linkedKp===kpId).map(d=>({href:`#/triage-drills/drills/${d.id}`,label:zh?`口述 · ${d.title}`:`Spoken · ${d.enTitle ?? d.title}`})),
    ...ALL_FIELD_CASES.filter(c=>c.linkedKps.includes(kpId)).map(c=>({href:`#/casebook/${c.id}`,label:`${c.caseNo} · ${zh?c.equipment:caseEditions[c.id]?.english?.equipment??c.equipment}`})),
  ];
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

  // Combine exact substring matches (great for alarm codes & Chinese phrases) + MiniSearch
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
    if (!hitsMap.has(docId)) {
      hitsMap.set(docId, {
        kind: res.kind as SearchHit['kind'],
        id: String(res.rawId),
        title: String(res.title),
        enTitle: res.enTitle ? String(res.enTitle) : undefined,
        subtitle: String(res.subtitle),
        enSubtitle: res.enSubtitle ? String(res.enSubtitle) : undefined,
        snippet: String(res.text).slice(0, 120),
        domain: res.domain ? String(res.domain) : undefined,
        score: res.score * 5,
      });
    }
  }

  return [...hitsMap.values()].sort((a, b) => b.score - a.score).slice(0, limit);
}

/* 5. Build structured AI Context Export Prompt (Phase I → External Frontier AI Bridge) */
export function buildExternalAiPrompt(kp: KnowledgePoint, zh = true): string {
  const terms = kp.bilingualTerms.length ? kp.bilingualTerms.join(' / ') : kp.tags.join(', ');
  if (!zh) {
    const enTerms = kp.bilingualTerms.map(s => s.split(/[（(]|[\u4e00-\u9fff]/)[0]?.trim() || s).filter(Boolean).join(', ');
    return [
      `[HVAC/R Field Master Context · ${kp.id}]`,
      `Topic: ${kp.title}`,
      `Domain: ${DOMAIN_EN[kp.domain] ?? kp.domainTitle} | Key Terms: ${enTerms || kp.tags.join(', ')}`,
      `Summary: ${kp.summary}`,
      `---`,
      `Act as a senior New Zealand commercial HVAC/R & EST service technician with 15 years on chillers, VRF and supermarket CO2 racks (ANZSCO 342111 / AS/NZS 3000 & 4836):`,
      `1. Skip textbook theory—give me a realistic Auckland/Wellington commercial call-out scenario based on this topic to blind-diagnose;`,
      `2. Ask me what I check in the first 30 seconds before touching a tool and where my very first meter/gauge probe goes, then critique my answer brutally like a site foreman.`,
    ].join('\n');
  }
  return [
    `[HVAC/R Field Master Context · ${kp.id}]`,
    `主题：${kp.title}`,
    `领域：${kp.domainTitle} | 关键双语术语：${terms}`,
    `摘要：${kp.summary}`,
    `---`,
    `请扮演一位有 15 年商业冷水机组 + 商超并联冷链经验的新西兰注册制冷电工师傅（ANZSCO 342111 / EWRB EST）：`,
    `1. 不要背教科书，结合上述主题，给我出一个真实商场/医院/冷库突发报错场景让我盲判；`,
    `2. 先问我“到现场前 60 秒用五感和第一笔万用表/歧管表测哪里”，等我回答后再按师傅标准毒舌纠偏。`,
  ].join('\n');
}

/* 6. LocalStorage Persistence */
const STORAGE_READ_KEY = 'hvac_field_master_v3_read_kps';
const STORAGE_THEME_KEY = 'hvac_field_master_v3_theme';

export function loadReadKps(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_READ_KEY);
    return raw ? new Set<string>(JSON.parse(raw)) : new Set<string>();
  } catch {
    return new Set<string>();
  }
}

export function saveReadKps(set: Set<string>): void {
  try {
    localStorage.setItem(STORAGE_READ_KEY, JSON.stringify([...set]));
  } catch {
    // ignore storage quota errors
  }
}

export type Theme = 'light' | 'dark' | 'reading';
export function loadSavedTheme(): Theme {
  try {
    const v = localStorage.getItem(STORAGE_THEME_KEY);
    return v === 'dark' || v === 'reading' ? v : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(STORAGE_THEME_KEY, theme);
  } catch {
    // ignore
  }
}
