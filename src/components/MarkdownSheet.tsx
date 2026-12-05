import React from 'react';
import { KP_BY_ID, TS_BY_ID } from '../data/contentStore';

interface MarkdownSheetProps {
  markdown: string;
  footnotes: Record<string, string>;
  onSelectKp: (kpId: string) => void;
  onSelectTs: (tsId: string) => void;
}

const CALLOUT_LABELS: Record<string, { cls: string; title: string }> = {
  DANGER: { cls: 'danger', title: 'DANGER · 致命高危红线' },
  WARNING: { cls: 'warning', title: 'WARNING · 操作安全警告' },
  TIP: { cls: 'tip', title: 'TIP · 老师傅现场绝活' },
  NOTE: { cls: 'note', title: 'NOTE · 工程技术说明' },
  NZ: { cls: 'nz', title: 'CN GB ↔ AS/NZS 3000/5149 标准对照' },
  INTERVIEW: { cls: 'interview', title: 'INTERVIEW · 现场/面试 20 秒口述话术' },
};

export const MarkdownSheet: React.FC<MarkdownSheetProps> = ({
  markdown,
  footnotes,
  onSelectKp,
  onSelectTs,
}) => {
  const renderInline = (text: string, keyPrefix: string): React.ReactNode[] => {
    const pattern = /(\[\[[^\]]+\]\]|`[^`]+`|\*\*[^*]+\*\*|〔待核实[^〕]*〕|\[\^\w+\])/g;
    const parts = text.split(pattern);

    return parts.map((part, idx) => {
      if (!part) return null;
      const key = `${keyPrefix}-${idx}`;

      if (part.startsWith('[[') && part.endsWith(']]')) {
        const inner = part.slice(2, -2);
        const [rawTarget, alias] = inner.split('|').map((s) => s.trim());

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

      if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={key}>{part.slice(1, -1)}</code>;
      }

      if (part.startsWith('**') && part.endsWith('**')) {
        const inner = part.slice(2, -2);
        return <strong key={key}>{renderInline(inner, `${key}-b`)}</strong>;
      }

      if (part.startsWith('〔待核实') && part.endsWith('〕')) {
        return (
          <span key={key} className="unverified-tag">
            {part}
          </span>
        );
      }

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

    if (line.trim().startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].replace(/^\s*>\s?/, ''));
        i += 1;
      }
      const first = quoteLines[0]?.trim() || '';
      const calloutMatch = first.match(/^\[!([A-Z]+)\]$/);
      if (calloutMatch && CALLOUT_LABELS[calloutMatch[1]]) {
        const meta = CALLOUT_LABELS[calloutMatch[1]];
        const bodyLines = quoteLines.slice(1).filter((l) => l.trim() !== '');
        blocks.push(
          <div key={`callout-${i}`} className={`bp-callout ${meta.cls}`}>
            <div className="bp-callout-hdr">{meta.title}</div>
            {bodyLines.map((bl, bi) => (
              <p key={bi} style={{ margin: bi === bodyLines.length - 1 ? 0 : '0 0 8px' }}>
                {renderInline(bl, `co-${i}-${bi}`)}
              </p>
            ))}
          </div>
        );
      } else {
        blocks.push(
          <blockquote key={`bq-${i}`} className="bp-callout note">
            {quoteLines.map((ql, qi) => (
              <p key={qi} style={{ margin: qi === quoteLines.length - 1 ? 0 : '0 0 6px' }}>
                {renderInline(ql, `bq-${i}-${qi}`)}
              </p>
            ))}
          </blockquote>
        );
      }
      continue;
    }

    if (line.trim().startsWith('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|/.test(lines[i + 1])) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i].trim());
        i += 1;
      }
      const parseRow = (row: string) =>
        row
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());
      const headers = parseRow(tableLines[0]);
      const rows = tableLines.slice(2).map(parseRow);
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

    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, '').trim());
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="bp-list">
          {items.map((it, ii) => (
            <li key={ii}>{renderInline(it, `li-${i}-${ii}`)}</li>
          ))}
        </ul>
      );
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, '').trim());
        i += 1;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="bp-list">
          {items.map((it, ii) => (
            <li key={ii}>{renderInline(it, `oli-${i}-${ii}`)}</li>
          ))}
        </ol>
      );
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('>') &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('|') &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i])
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push(<p key={`p-${i}`}>{renderInline(paraLines.join(' '), `p-${i}`)}</p>);
  }

  const fnEntries = Object.entries(footnotes);

  return (
    <div className="bp-prose">
      {blocks}
      {fnEntries.length > 0 && (
        <section className="bp-footnotes">
          <div className="bp-fn-hdr mono">参考依据与标准出处</div>
          <ol className="bp-fn-list">
            {fnEntries.map(([key, val]) => (
              <li key={key} id={`fn-${key}`}>
                <span className="mono" style={{ color: 'var(--cobalt)', marginRight: 6 }}>
                  [{key}]
                </span>
                {val}
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
};
