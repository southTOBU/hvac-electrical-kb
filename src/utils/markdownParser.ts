import { LabId, ParsedSection, ParsedVolume } from '../types';
import { QUESTION_BY_ID } from '../data/questions';

const SECTION_LAB_MAP: Record<string, LabId> = {
  '1.2': 'ac-phasor',
  '1.4': 'rlc-pfc',
  '1.5': 'rlc-pfc',
  '1.6': 'rlc-pfc',
  '1.7': 'ac-phasor',
  '2.1': 'ac-phasor',
  '2.4': 'star-delta',
  '3.5': 'self-latch',
  '3.6': 'self-latch',
  '4.3': 'megger-est',
  '4.4': 'megger-est',
  '5.1': 'megger-est',
  '5.5': 'megger-est',
};

function extractQuestionIds(text: string): string[] {
  const matches = text.match(/\b[A-Z]\d{2,3}\b/g);
  if (!matches) return [];
  return Array.from(new Set(matches.filter((m) => Boolean(QUESTION_BY_ID[m]))));
}

/**
 * Parses the master Markdown textbook into collision-free, page-oriented Volumes & Sections.
 *
 * ROUTING GUARANTEE:
 * - Numbered core sections ('1.1'..'5.5') ALWAYS receive exact `id === code` ('1.1'..'5.5').
 * - Non-numbered chapters (序章, 终篇) receive strictly namespaced IDs ('preface', 'finale-1', etc.)
 *   and human-readable codes ('序章', '终篇·1'), NEVER colliding with '1.1'..'5.5'.
 */
export function parseMasterMarkdown(raw: string): ParsedVolume[] {
  const lines = raw.split(/\r?\n/);
  const volumes: ParsedVolume[] = [];

  const h2Chunks: { heading: string; bodyLines: string[] }[] = [];
  let currentH2: { heading: string; bodyLines: string[] } | null = null;

  for (const line of lines) {
    const m2 = line.match(/^##\s+(.+)$/);
    if (m2) {
      const title = m2[1].trim();
      if (title === '全书总目录') {
        currentH2 = null;
        continue;
      }
      currentH2 = { heading: title, bodyLines: [] };
      h2Chunks.push(currentH2);
    } else if (currentH2) {
      currentH2.bodyLines.push(line);
    }
  }

  h2Chunks.forEach((chunk, vIdx) => {
    let volId = `vol-${vIdx}`;
    let shortLabel = `模块 ${vIdx + 1}`;
    let isFinale = false;
    let isPreface = false;

    if (chunk.heading.startsWith('序章') || chunk.heading.startsWith('卷首语')) {
      volId = 'vol-preface';
      shortLabel = '序章 · 学习总纲';
      isPreface = true;
    } else if (chunk.heading.startsWith('第一篇')) {
      volId = 'vol-p1';
      shortLabel = '第一篇 · 电磁与三相';
    } else if (chunk.heading.startsWith('第二篇')) {
      volId = 'vol-p2';
      shortLabel = '第二篇 · 电机与启动';
    } else if (chunk.heading.startsWith('第三篇')) {
      volId = 'vol-p3';
      shortLabel = '第三篇 · 电控柜电器';
    } else if (chunk.heading.startsWith('第四篇')) {
      volId = 'vol-p4';
      shortLabel = '第四篇 · 电子与神表';
    } else if (chunk.heading.startsWith('第五篇')) {
      volId = 'vol-p5';
      shortLabel = '第五篇 · 中新安全规程';
    } else if (chunk.heading.startsWith('终篇')) {
      volId = 'vol-finale';
      shortLabel = '终篇 · 口诀书单与台账';
      isFinale = true;
    }

    const subChunks: { h3Title: string | null; lines: string[] }[] = [];
    let curSub: { h3Title: string | null; lines: string[] } = { h3Title: null, lines: [] };
    subChunks.push(curSub);

    for (const bLine of chunk.bodyLines) {
      const m3 = bLine.match(/^###\s+(.+)$/);
      if (m3) {
        curSub = { h3Title: m3[1].trim(), lines: [] };
        subChunks.push(curSub);
      } else {
        curSub.lines.push(bLine);
      }
    }

    const sections: ParsedSection[] = [];
    let leadQuote = '';
    let nonNumberedCounter = 0;

    subChunks.forEach((sc, sIdx) => {
      const trimmed = sc.lines
        .join('\n')
        .replace(/^(?:\s*---\s*\n)+|(?:\n\s*---\s*)+$/g, '')
        .trim();
      if (!trimmed) return;

      if (sc.h3Title === null) {
        if (subChunks.length === 1) {
          sections.push({
            id: isPreface ? 'preface' : `${volId}-overview`,
            code: isPreface ? '序章' : '导读',
            title: chunk.heading.replace(/^(?:序章|卷首语)[：:]\s*/, ''),
            volumeId: volId,
            volumeTitle: shortLabel,
            questionIds: extractQuestionIds(trimmed),
            rawMarkdown: trimmed,
          });
        } else {
          leadQuote = trimmed;
        }
      } else {
        const codeMatch = sc.h3Title.match(/^(\d+\.\d+)\s+(.+)$/);
        if (codeMatch) {
          const code = codeMatch[1]; // strictly e.g. '1.1'..'5.5'
          const cleanTitle = codeMatch[2]
            .replace(/（攻克[^）]+）$/g, '')
            .replace(/`/g, '')
            .trim();
          const fullMd =
            sIdx === 1 && leadQuote ? `${leadQuote}\n\n---\n\n${trimmed}` : trimmed;

          sections.push({
            id: code,
            code,
            title: cleanTitle,
            volumeId: volId,
            volumeTitle: shortLabel,
            questionIds: extractQuestionIds(`${sc.h3Title}\n${trimmed}`),
            linkedLab: SECTION_LAB_MAP[code],
            rawMarkdown: fullMd,
          });
        } else {
          nonNumberedCounter += 1;
          const secId = isFinale
            ? `finale-${nonNumberedCounter}`
            : `${volId}-sec-${nonNumberedCounter}`;
          const secCode = isFinale
            ? `终·${nonNumberedCounter}`
            : `附·${nonNumberedCounter}`;
          const cleanTitle = sc.h3Title
            .replace(/^[一二三四五六七八九十]+、\s*/, '')
            .replace(/（攻克[^）]+）$/g, '')
            .replace(/`/g, '')
            .trim();

          sections.push({
            id: secId,
            code: secCode,
            title: cleanTitle,
            volumeId: volId,
            volumeTitle: shortLabel,
            questionIds: extractQuestionIds(`${sc.h3Title}\n${trimmed}`),
            rawMarkdown: trimmed,
          });
        }
      }
    });

    if (sections.length > 0) {
      volumes.push({
        id: volId,
        shortLabel,
        title: chunk.heading,
        leadQuote,
        sections,
      });
    }
  });

  return volumes;
}
