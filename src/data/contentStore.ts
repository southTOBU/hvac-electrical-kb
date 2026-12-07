import MiniSearch from 'minisearch';
import taxonomyRaw from '../../content/taxonomy.json';
import {
  BenchMode,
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
    if (heading === '参考依据' && content === '') continue;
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
  .map((tSpec) => Object.values(rawTsModules).find((m) => m.id === tSpec.id)!)
  .filter(Boolean);

export const TS_BY_ID: Record<string, TroubleshootingTree> = Object.fromEntries(
  TS_TREES.map((t) => [t.id, t])
);

/* 3. Knowledge Points */
const rawByKpId: Record<string, string> = {};
for (const [filePath, content] of Object.entries(rawKbModules)) {
  const norm = filePath.replace(/\\/g, '/');
  const match = norm.match(/\/content\/kb\/([^/]+)\/([^/]+)\.md$/);
  if (match) {
    rawByKpId[`${match[1]}.${match[2]}`] = content;
  }
}

const tempKps: KnowledgePoint[] = [];
for (const dom of taxonomyRaw.domains) {
  for (const item of dom.kps) {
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

export function getBenchForDomain(domain: string): BenchMode {
  if (domain === 'mind' || domain === 'ts') return 'half-split';
  if (domain === 'ref' || domain === 'craft' || domain === 'chiller' || domain === 'coldchain') {
    return 'thermo';
  }
  if (domain === 'bas' || domain === 'prot' || domain === 'motor') return 'anatomy';
  return 'electrical';
}

/* 4. MiniSearch Full-Text Index (CN + EN + Alarm Codes + Drills) */
interface IndexDoc {
  docId: string;
  kind: SearchHit['kind'];
  rawId: string;
  title: string;
  subtitle: string;
  text: string;
  domain?: string;
}

const searchDocs: IndexDoc[] = [
  ...KP_LIST.map((kp) => ({
    docId: `kp:${kp.id}`,
    kind: 'kp' as const,
    rawId: kp.id,
    title: kp.title,
    subtitle: `${kp.domainTitle} · ${kp.id}`,
    text: `${kp.title} ${kp.summary} ${kp.tags.join(' ')} ${kp.bilingualTerms.join(' ')} ${kp.body.slice(0, 600)}`,
    domain: kp.domain,
  })),
  ...TS_TREES.map((ts) => ({
    docId: `ts:${ts.id}`,
    kind: 'ts' as const,
    rawId: ts.id,
    title: ts.title,
    subtitle: `排故盲测树 · ${ts.appliesTo}`,
    text: `${ts.title} ${ts.summary} ${ts.symptoms} ${ts.faults.map((f) => f.title).join(' ')}`,
    domain: 'ts',
  })),
  ...OEM_ALARMS.map((al) => ({
    docId: `alarm:${al.code}-${al.brand}`,
    kind: 'alarm' as const,
    rawId: al.code,
    title: `[${al.code}] ${al.nameZh}`,
    subtitle: `${al.brand} · ${al.nameEn}`,
    text: `${al.code} ${al.brand} ${al.nameEn} ${al.nameZh} ${al.firstCheck30s} ${al.trapWarning}`,
    domain: 'chiller',
  })),
  ...SPOKEN_DRILLS.map((dr) => ({
    docId: `drill:${dr.id}`,
    kind: 'drill' as const,
    rawId: dr.id,
    title: dr.title,
    subtitle: `15 秒现场口述闪卡 · ${dr.category}`,
    text: `${dr.title} ${dr.scenario} ${dr.cnSpoken20s} ${dr.enFieldPhrase}`,
    domain: dr.category,
  })),
];

const miniSearch = new MiniSearch<IndexDoc>({
  idField: 'docId',
  fields: ['title', 'subtitle', 'text'],
  storeFields: ['kind', 'rawId', 'title', 'subtitle', 'text', 'domain'],
  tokenize: (str) => {
    const words = str.toLowerCase().match(/[a-z0-9._-]+|[\u4e00-\u9fff]{1,2}/g) || [];
    return words;
  },
  searchOptions: {
    boost: { title: 4, subtitle: 2 },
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
    if (doc.rawId.toLowerCase() === lower || doc.title.toLowerCase().includes(lower)) score += 120;
    else if (doc.subtitle.toLowerCase().includes(lower)) score += 70;
    else if (doc.text.toLowerCase().includes(lower)) score += 35;

    if (score > 0) {
      hitsMap.set(doc.docId, {
        kind: doc.kind,
        id: doc.rawId,
        title: doc.title,
        subtitle: doc.subtitle,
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
        subtitle: String(res.subtitle),
        snippet: String(res.text).slice(0, 120),
        domain: res.domain ? String(res.domain) : undefined,
        score: res.score * 5,
      });
    }
  }

  return [...hitsMap.values()].sort((a, b) => b.score - a.score).slice(0, limit);
}

/* 5. Build structured AI Context Export Prompt (Phase I → External Frontier AI Bridge) */
export function buildExternalAiPrompt(kp: KnowledgePoint): string {
  const terms = kp.bilingualTerms.length ? kp.bilingualTerms.join(' / ') : kp.tags.join(', ');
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
const STORAGE_TRACK_KEY = 'hvac_field_master_v6_track';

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

export function loadSavedTheme(): 'light' | 'dark' {
  try {
    const v = localStorage.getItem(STORAGE_THEME_KEY);
    return v === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(STORAGE_THEME_KEY, theme);
  } catch {
    // ignore
  }
}

export function loadTrackFilter(): TrackFilter {
  try {
    const v = localStorage.getItem(STORAGE_TRACK_KEY);
    if (v === 'cn-2027' || v === 'nz-2028' || v === 'all') return v;
    return 'nz-2028';
  } catch {
    return 'nz-2028';
  }
}

export function saveTrackFilter(t: TrackFilter): void {
  try {
    localStorage.setItem(STORAGE_TRACK_KEY, t);
  } catch {
    // ignore
  }
}
