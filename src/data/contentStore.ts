import taxonomyRaw from '../../content/taxonomy.json';
import {
  DomainSpec,
  KbQuestion,
  KbSection,
  KnowledgePoint,
  SearchHit,
  SafetyLevel,
  TroubleshootingTree,
  WrongBookEntry,
} from '../types';

const rawKbModules = import.meta.glob('../../content/kb/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const rawTsModules = import.meta.glob('../../content/troubleshooting/*.json', {
  import: 'default',
  eager: true,
}) as Record<string, TroubleshootingTree>;

const rawQuestionModules = import.meta.glob('../../content/questions/*.json', {
  import: 'default',
  eager: true,
}) as Record<string, KbQuestion[]>;

function parseYamlArray(val: string): string[] {
  const trimmed = val.trim();
  if (!trimmed.startsWith('[') || !trimmed.endsWith(']')) return [];
  const inner = trimmed.slice(1, -1).trim();
  if (!inner) return [];
  return inner.split(',').map((s) => s.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean);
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
const treeSpecs = taxonomyRaw.domains.flatMap((d) => ('trees' in d && Array.isArray(d.trees) ? d.trees : []));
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
    tempKps.push({
      id: item.id,
      domain: dom.id,
      domainTitle: dom.title,
      slug,
      title: meta.title || item.title,
      summary: meta.summary || item.scope || '',
      level: (Number(meta.level) || 1) as 1 | 2 | 3,
      prereqs: meta.prereqs ? parseYamlArray(meta.prereqs) : [],
      dependents: [],
      related: meta.related ? parseYamlArray(meta.related) : [],
      questions: meta.questions ? parseYamlArray(meta.questions) : [],
      troubleshootingIds: [],
      tags: meta.tags ? parseYamlArray(meta.tags) : [],
      safety: ((meta.safety as SafetyLevel) || 'none'),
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

// Populate reverse dependents & troubleshooting bindings
for (const kp of tempKps) {
  for (const pre of kp.prereqs) {
    if (KP_BY_ID[pre] && !KP_BY_ID[pre].dependents.includes(kp.id)) {
      KP_BY_ID[pre].dependents.push(kp.id);
    }
  }
}

for (const ts of TS_TREES) {
  const allLinkedKps = new Set<string>(ts.kps);
  for (const f of ts.faults) {
    for (const k of f.kps) allLinkedKps.add(k);
  }
  for (const kid of allLinkedKps) {
    if (KP_BY_ID[kid] && !KP_BY_ID[kid].troubleshootingIds.includes(ts.id)) {
      KP_BY_ID[kid].troubleshootingIds.push(ts.id);
    }
  }
}

// Compute Sugiyama DAG topological layer (longest path from root prereqs)
const depthMemo: Record<string, number> = {};
function getDepth(id: string, visiting = new Set<string>()): number {
  if (depthMemo[id] !== undefined) return depthMemo[id];
  if (visiting.has(id)) return 0;
  visiting.add(id);
  const kp = KP_BY_ID[id];
  if (!kp || kp.prereqs.length === 0) {
    depthMemo[id] = 0;
    return 0;
  }
  let maxPre = 0;
  for (const p of kp.prereqs) {
    if (KP_BY_ID[p]) {
      maxPre = Math.max(maxPre, getDepth(p, new Set(visiting)) + 1);
    }
  }
  depthMemo[id] = Math.min(6, maxPre);
  return depthMemo[id];
}

const layerBuckets: Record<number, KnowledgePoint[]> = {};
for (const kp of tempKps) {
  const layer = getDepth(kp.id);
  kp.dagLayer = layer;
  if (!layerBuckets[layer]) layerBuckets[layer] = [];
  layerBuckets[layer].push(kp);
}
for (const list of Object.values(layerBuckets)) {
  list.forEach((kp, idx) => {
    kp.dagRow = idx;
  });
}

export const KP_LIST: KnowledgePoint[] = tempKps;

export const KPS_BY_DOMAIN: Record<string, KnowledgePoint[]> = {};
for (const d of DOMAINS) {
  KPS_BY_DOMAIN[d.id] = KP_LIST.filter((k) => k.domain === d.id);
}

/* 4. Questions (153 Locked & Enriched Exam Questions) */
const allQuestions: KbQuestion[] = [];
for (const arr of Object.values(rawQuestionModules)) {
  for (const q of arr) {
    const kpObj = KP_BY_ID[q.kp];
    allQuestions.push({
      ...q,
      domain: kpObj ? kpObj.domain : q.kp.split('.')[0],
    });
  }
}
allQuestions.sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));

export const QUESTIONS: KbQuestion[] = allQuestions;
export const QUESTION_BY_ID: Record<string, KbQuestion> = Object.fromEntries(
  QUESTIONS.map((q) => [q.id, q])
);

export const QUESTIONS_BY_KP: Record<string, KbQuestion[]> = {};
for (const q of QUESTIONS) {
  if (!QUESTIONS_BY_KP[q.kp]) QUESTIONS_BY_KP[q.kp] = [];
  QUESTIONS_BY_KP[q.kp].push(q);
}

/* 5. Full-Text Search Engine */
export function searchKnowledgeBase(rawQuery: string, limit = 28): SearchHit[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const tokens = q.split(/\s+/).filter(Boolean);
  const hits: SearchHit[] = [];

  for (const kp of KP_LIST) {
    const titleLower = kp.title.toLowerCase();
    const idLower = kp.id.toLowerCase();
    const tagsStr = kp.tags.join(' ').toLowerCase();
    const summaryLower = kp.summary.toLowerCase();
    const bodyLower = kp.body.toLowerCase();

    let score = 0;
    for (const tok of tokens) {
      if (idLower === tok || titleLower === tok) score += 120;
      else if (titleLower.includes(tok)) score += 60;
      if (idLower.includes(tok)) score += 45;
      if (tagsStr.includes(tok)) score += 35;
      if (summaryLower.includes(tok)) score += 22;
      if (bodyLower.includes(tok)) score += 10;
    }
    if (score > 0) {
      let snippet = kp.summary;
      const bodyIdx = bodyLower.indexOf(tokens[0]);
      if (bodyIdx >= 0 && !summaryLower.includes(tokens[0])) {
        const start = Math.max(0, bodyIdx - 24);
        snippet = '…' + kp.body.slice(start, start + 82).replace(/[#*`>\n]/g, ' ') + '…';
      }
      hits.push({
        kind: 'kp',
        id: kp.id,
        title: kp.title,
        subtitle: `${kp.domainTitle} · ${kp.id}`,
        snippet,
        domain: kp.domain,
        score,
      });
    }
  }

  for (const ts of TS_TREES) {
    const hay = `${ts.id} ${ts.title} ${ts.summary} ${ts.symptoms} ${ts.faults.map((f) => f.title).join(' ')}`.toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (ts.title.toLowerCase().includes(tok)) score += 65;
      else if (hay.includes(tok)) score += 25;
    }
    if (score > 0) {
      hits.push({
        kind: 'ts',
        id: ts.id,
        title: ts.title,
        subtitle: `故障排查模拟树 · ${ts.faults.length} 类根因`,
        snippet: ts.summary,
        score,
      });
    }
  }

  for (const qu of QUESTIONS) {
    const hay = `${qu.id} ${qu.stem} ${qu.explanation} ${qu.mnemonic} ${qu.fieldUse}`.toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (qu.id.toLowerCase() === tok) score += 130;
      else if (qu.stem.toLowerCase().includes(tok)) score += 40;
      else if (hay.includes(tok)) score += 14;
    }
    if (score > 0) {
      const parentKp = KP_BY_ID[qu.kp];
      hits.push({
        kind: 'question',
        id: qu.id,
        title: `[${qu.id}] ${qu.stem.slice(0, 44)}${qu.stem.length > 44 ? '…' : ''}`,
        subtitle: `挂载于：${parentKp ? parentKp.title : qu.kp} · ${qu.type === 'judge' ? '判断题' : '单选题'}`,
        snippet: qu.mnemonic || qu.explanation.slice(0, 72),
        domain: qu.domain,
        score,
      });
    }
  }

  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}

/* 6. LocalStorage Persistence Helpers */
const READ_KPS_KEY = 'electro_hvac_read_kps_v2';
const WRONGBOOK_KEY = 'electro_hvac_wrongbook_v2';
const THEME_KEY = 'electro_hvac_theme_v2';

export function loadReadKps(): Set<string> {
  try {
    const raw = localStorage.getItem(READ_KPS_KEY);
    return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
  } catch {
    return new Set();
  }
}

export function saveReadKps(set: Set<string>): void {
  try {
    localStorage.setItem(READ_KPS_KEY, JSON.stringify([...set]));
  } catch {
    // ignore
  }
}

export type WrongBookMap = Record<string, WrongBookEntry>;

export function loadWrongBook(): WrongBookMap {
  try {
    const raw = localStorage.getItem(WRONGBOOK_KEY);
    return raw ? (JSON.parse(raw) as WrongBookMap) : {};
  } catch {
    return {};
  }
}

export function saveWrongBook(map: WrongBookMap): void {
  try {
    localStorage.setItem(WRONGBOOK_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function recordQuestionAttempt(
  prevMap: WrongBookMap,
  questionId: string,
  chosen: string,
  isCorrect: boolean
): WrongBookMap {
  const existing = prevMap[questionId];
  if (!isCorrect) {
    return {
      ...prevMap,
      [questionId]: {
        questionId,
        wrongCount: (existing?.wrongCount ?? 0) + 1,
        correctStreak: 0,
        lastWrongChoice: chosen,
        lastWrongAt: Date.now(),
        mastered: false,
      },
    };
  }
  if (!existing) return prevMap;
  const nextStreak = existing.correctStreak + 1;
  return {
    ...prevMap,
    [questionId]: {
      ...existing,
      correctStreak: nextStreak,
      mastered: nextStreak >= 2,
    },
  };
}

export function loadSavedTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  return 'light';
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}
