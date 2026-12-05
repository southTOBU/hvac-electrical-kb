import React from 'react';
import { KP_BY_ID, QUESTION_BY_ID, TS_BY_ID } from '../data/contentStore';

interface MarkdownSheetProps {
  markdown: string;
  footnotes: Record<string, string>;
  onSelectKp: (kpId: string) => void;
  onSelectTs: (tsId: string) => void;
  onSelectQuestion: (qId: string) => void;
}

const CALLOUT_LABELS: Record<string, { cls: string; title: string }> = {
  DANGER: { cls: 'danger', title: 'DANGER · 致命高危红线' },
  WARNING: { cls: 'warning', title: 'WARNING · 操作安全警告' },
  TIP: { cls: 'tip', title: 'TIP · 现场排故绝活' },
  NOTE: { cls: 'note', title: 'NOTE · 工程技术说明' },
  NZ: { cls: 'nz', title: 'CN GB ↔ AS/NZS 3000 标准对照' },
};

export const MarkdownSheet: React.FC<MarkdownSheetProps> = ({
  markdown,
  footnotes,
  onSelectKp,
  onSelectTs,
  onSelectQuestion,
}) => {
  const renderInline = (text: string, keyPrefix: string): React.ReactNode[] => {
    const pattern =
      /(\[\[[^\]]+\]\]|`[^`]+`|\*\*[^*]+\*\*|〔待核实[^〕]*〕|\[\^\w+\])/g;
    const parts = text.split(pattern);

    return parts.map((part, idx) => {
      if (!part) return null;
      const key = `${keyPrefix}-${idx}`;

      // Wiki link [[...]]
      if (part.startsWith('[[') && part.endsWith(']]')) {
        const inner = part.slice(2, -2);
        const [rawTarget, alias] = inner.split('|').map((s) => s.trim());

        if (rawTarget.startsWith('Q:')) {
          const qId = rawTarget.slice(2).trim();
          const qObj = QUESTION_BY_ID[qId];
          return (
            <button
              key={key}
              type="button"
              className="inline-ref q-ref"
              title={qObj ? qObj.stem : `查看考题 ${qId}`}
              onClick={() => onSelectQuestion(qId)}
            >
              {alias || `题 ${qId}`}
            </button>
          );
        }

        if (TS_BY_ID[rawTarget]) {
          const ts = TS_BY_ID[rawTarget];
          return (
            <button
              key={key}
              type="button"
              className="inline-ref ts-ref"
              title={`进入排故模拟树：${ts.title}`}
              onClick={() => onSelectTs(rawTarget)}
            >
              {alias || ts.title}
            </button>
          );
        }

        const kp = KP_BY_ID[rawTarget];
        return (
          <button
            key={key}
            type="button"
            className="inline-ref"
            title={kp ? `${kp.id} · ${kp.summary}` : rawTarget}
            onClick={() => onSelectKp(rawTarget)}
          >
            {alias || (kp ? kp.title : rawTarget)}
          </button>
        );
      }

      // Inline code
      if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={key}>{part.slice(1, -1)}</code>;
      }

      // Bold **...** (may also contain nested [[...]] links!)
      if (part.startsWith('**') && part.endsWith('**')) {
        const inner = part.slice(2, -2);
        return <strong key={key}>{renderInline(inner, `${key}-b`)}</strong>;
      }

      // Epistemic unverified marker 〔待核实...〕
      if (part.startsWith('〔待核实') && part.endsWith('〕')) {
        return (
          <span key={key} className="unverified-tag">
            {part}
          </span>
        );
      }

      // Footnote ref [^1]
      if (part.startsWith('[^') && part.endsWith(']')) {
        const fnKey = part.slice(2, -1);
        return (
          <sup key={key} className="mono" style={{ color: 'var(--cobalt)', marginLeft: 2 }}>
            <a
              href={`#fn-${fnKey}`}
              title={footnotes[fnKey] || `参考依据 [${fnKey}]`}
              style={{ color: 'inherit', textDecoration: 'none' }}
            >
              [{fnKey}]
            </a>
          </sup>
        );
      }

      return <React.Fragment key={key}>{part}</React.Fragment>;
    });
  };

  const lines = markdown.split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i += 1;
      continue;
    }

    // Code block ```
    if (line.trim().startsWith('```')) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      blocks.push(
        <pre key={`code-${i}`} className="bp-code-plate">
          {codeLines.join('\n')}
        </pre>
      );
      continue;
    }

    // Headings ## / ### / ####
    const hMatch = line.match(/^(#{2,4})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      const text = hMatch[2].trim();
      if (text === '参考依据' && i + 1 >= lines.length) {
        i += 1;
        continue;
      }
      if (level === 2) {
        blocks.push(<h2 key={`h2-${i}`}>{renderInline(text, `h2-${i}`)}</h2>);
      } else if (level === 3) {
        blocks.push(<h3 key={`h3-${i}`}>{renderInline(text, `h3-${i}`)}</h3>);
      } else {
        blocks.push(<h4 key={`h4-${i}`}>{renderInline(text, `h4-${i}`)}</h4>);
      }
      i += 1;
      continue;
    }

    // Blockquote / Callout > [!TYPE]
    if (line.trim().startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].replace(/^\s*>\s?/, ''));
        i += 1;
      }
      const first = quoteLines[0] ?? '';
      const calloutMatch = first.match(/^\[!(DANGER|WARNING|TIP|NOTE|NZ)\]\s*(.*)$/);
      if (calloutMatch) {
        const kind = calloutMatch[1];
        const restFirst = calloutMatch[2];
        const spec = CALLOUT_LABELS[kind] ?? CALLOUT_LABELS.NOTE;
        const bodyLines = restFirst ? [restFirst, ...quoteLines.slice(1)] : quoteLines.slice(1);
        blocks.push(
          <aside key={`co-${i}`} className={`bp-callout ${spec.cls}`}>
            <div className="bp-callout-hdr">{spec.title}</div>
            {bodyLines
              .filter((l) => l.trim().length > 0)
              .map((bl, bi) => (
                <p key={bi}>{renderInline(bl, `co-${i}-${bi}`)}</p>
              ))}
          </aside>
        );
      } else {
        blocks.push(
          <aside key={`bq-${i}`} className="bp-callout note">
            {quoteLines.map((bl, bi) => (
              <p key={bi}>{renderInline(bl, `bq-${i}-${bi}`)}</p>
            ))}
          </aside>
        );
      }
      continue;
    }

    // Markdown Table
    if (line.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|/.test(lines[i + 1])) {
      const parseRow = (r: string) =>
        r
          .trim()
          .replace(/^\||\|$/g, '')
          .split('|')
          .map((c) => c.trim());
      const headers = parseRow(lines[i]);
      i += 2; // skip separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim() !== '') {
        rows.push(parseRow(lines[i]));
        i += 1;
      }
      blocks.push(
        <div key={`tbl-${i}`} className="bp-table-wrap">
          <table className="bp-table">
            <thead>
              <tr>
                {headers.map((h, hi) => (
                  <th key={hi}>{renderInline(h, `th-${i}-${hi}`)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, ri) => (
                <tr key={ri}>
                  {r.map((cell, ci) => (
                    <td key={ci}>{renderInline(cell, `td-${i}-${ri}-${ci}`)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Unordered or Ordered List
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const isOrdered = /^\s*\d+\.\s+/.test(line);
      const items: string[] = [];
      while (i < lines.length && (/^\s*([-*]|\d+\.)\s+/.test(lines[i]) || /^\s{2,}\S/.test(lines[i]))) {
        if (/^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*([-*]|\d+\.)\s+/, '').trim());
        } else if (items.length > 0) {
          items[items.length - 1] += ' ' + lines[i].trim();
        }
        i += 1;
      }
      const ListTag = isOrdered ? 'ol' : 'ul';
      blocks.push(
        <ListTag key={`lst-${i}`}>
          {items.map((it, li) => (
            <li key={li}>{renderInline(it, `li-${i}-${li}`)}</li>
          ))}
        </ListTag>
      );
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('>') &&
      !/^\s*([-*]|\d+\.)\s+/.test(lines[i]) &&
      !(lines[i].includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|/.test(lines[i + 1]))
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push(
      <p key={`p-${i}`}>{renderInline(paraLines.join(' '), `p-${i}`)}</p>
    );
  }

  const fnEntries = Object.entries(footnotes);

  return (
    <div className="md-sheet">
      {blocks}
      {fnEntries.length > 0 && (
        <section style={{ marginTop: 32, paddingTop: 14, borderTop: '1px solid var(--rule)' }}>
          <h2 style={{ fontSize: 16, marginTop: 0 }}>参考依据与标准出处</h2>
          <ol style={{ fontSize: 13, color: 'var(--ink-3)', paddingLeft: 20 }}>
            {fnEntries.map(([num, txt]) => (
              <li key={num} id={`fn-${num}`} style={{ marginBottom: 4 }}>
                {txt}
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
};
