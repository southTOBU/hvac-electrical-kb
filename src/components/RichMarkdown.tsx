import React from 'react';
import { QUESTION_BY_ID } from '../data/questions';

interface RichMarkdownProps {
  markdown: string;
  onOpenQuestion: (qid: string) => void;
  masteredIds?: Set<string>;
}

const QID_RE = /^[A-Z]\d{2,3}$/;

export function renderInline(
  text: string,
  onOpenQuestion: (qid: string) => void,
  keyPrefix = 'in',
  masteredIds?: Set<string>
): React.ReactNode[] {
  // Tokenize `code` and **bold** cleanly
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return tokens.map((tok, i) => {
    if (!tok) return null;
    if (tok.startsWith('`') && tok.endsWith('`') && tok.length >= 3) {
      const inner = tok.slice(1, -1);
      if (QID_RE.test(inner) && QUESTION_BY_ID[inner]) {
        const q = QUESTION_BY_ID[inner];
        const isJudge = q.questionType === 'judge';
        const isMastered = masteredIds?.has(inner);
        return (
          <button
            key={`${keyPrefix}-${i}`}
            type="button"
            className={`q-badge-btn ${isJudge ? 'is-judge' : ''} ${isMastered ? 'is-mastered' : ''}`}
            title={`${isJudge ? '[判断]' : '[单选]'} ${q.stem}（点击打开交互自测与推演）`}
            onClick={() => onOpenQuestion(inner)}
          >
            <span className="q-badge-dot" />
            <span>{inner}</span>
            <span className="q-badge-kind">{isJudge ? '判' : '选'}</span>
          </button>
        );
      }
      return (
        <code key={`${keyPrefix}-${i}`} className="inline-code">
          {inner}
        </code>
      );
    }
    if (tok.startsWith('**') && tok.endsWith('**') && tok.length >= 5) {
      const inner = tok.slice(2, -2);
      return (
        <strong key={`${keyPrefix}-${i}`} style={{ fontWeight: 700 }}>
          {renderInline(inner, onOpenQuestion, `${keyPrefix}-b${i}`, masteredIds)}
        </strong>
      );
    }
    return <React.Fragment key={`${keyPrefix}-${i}`}>{tok}</React.Fragment>;
  });
}

export const RichMarkdown: React.FC<RichMarkdownProps> = ({
  markdown,
  onOpenQuestion,
  masteredIds,
}) => {
  const lines = markdown.split(/\r?\n/);
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim() === '') {
      i++;
      continue;
    }

    if (/^---\s*$/.test(line.trim())) {
      blocks.push(
        <hr
          key={`hr-${i}`}
          style={{ border: 'none', borderTop: '1px solid var(--line-subtle)', margin: '28px 0' }}
        />
      );
      i++;
      continue;
    }

    // Fenced code block
    if (/^```/.test(line.trim())) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i].trim())) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      const content = codeLines.join('\n');
      const isFormula =
        content.includes('公式】') ||
        content.includes('解析式】') ||
        content.includes('推论链】');
      blocks.push(
        <div key={`code-${i}`} className="blueprint-card">
          <div className="blueprint-card-bar">
            <span>{isFormula ? 'AXIOM & FORMULA SPECIFICATION' : 'TECHNICAL SCHEMATIC / TOPOLOGY'}</span>
            <span>IEC 60445 · GB · AS/NZS 3000</span>
          </div>
          <pre className="blueprint-pre">{content}</pre>
        </div>
      );
      continue;
    }

    // Subheading ####
    const mH4 = line.match(/^####\s+(.+)$/);
    if (mH4) {
      blocks.push(
        <h3 key={`h4-${i}`} className="reader-h3">
          {renderInline(mH4[1], onOpenQuestion, `h4-${i}`, masteredIds)}
        </h3>
      );
      i++;
      continue;
    }

    // Table
    if (line.trim().startsWith('|')) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i]);
        i++;
      }
      if (tableLines.length >= 2) {
        const parseRow = (r: string) =>
          r
            .trim()
            .replace(/^\||\|$/g, '')
            .split('|')
            .map((c) => c.trim());
        const headers = parseRow(tableLines[0]);
        const bodyRows = tableLines.slice(2).map(parseRow);
        blocks.push(
          <div key={`tbl-${i}`} className="table-wrap">
            <table className="tech-table">
              <thead>
                <tr>
                  {headers.map((h, hi) => (
                    <th key={hi}>{renderInline(h, onOpenQuestion, `th-${i}-${hi}`, masteredIds)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bodyRows.map((row, ri) => (
                  <tr key={ri}>
                    {row.map((cell, ci) => (
                      <td key={ci}>
                        {renderInline(cell, onOpenQuestion, `td-${i}-${ri}-${ci}`, masteredIds)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      continue;
    }

    // Blockquote Callout
    if (line.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].startsWith('>')) {
        quoteLines.push(lines[i].replace(/^>\s?/, ''));
        i++;
      }
      const joined = quoteLines.join('\n');
      let variant = '';
      let capLabel = 'MASTER ENGINEER NOTE';
      if (joined.includes('保命级警告') || joined.includes('生死红线')) {
        variant = 'is-danger';
        capLabel = 'CRITICAL LIFE-SAFETY RULE';
      } else if (joined.includes('真题') || joined.includes('判断拆弹') || joined.includes('同源互推')) {
        variant = 'is-exam';
        capLabel = 'EXAM DRILL & DERIVATION LINK';
      } else if (joined.includes('新西兰') || joined.includes('智能暖通')) {
        variant = 'is-nz';
        capLabel = 'COMMERCIAL HVAC & NZ EST BRIDGE';
      }

      blocks.push(
        <div key={`bq-${i}`} className={`callout-box ${variant}`}>
          <div className="callout-cap">{capLabel}</div>
          <RichMarkdown
            markdown={joined}
            onOpenQuestion={onOpenQuestion}
            masteredIds={masteredIds}
          />
        </div>
      );
      continue;
    }

    // Lists (unordered `- ` or ordered `1. `) with nested sub-items
    const mList = line.match(/^(\d+\.|-)\s+(.+)$/);
    if (mList) {
      const isOrdered = mList[1] !== '-';
      const items: { main: string; children: string[] }[] = [];
      while (i < lines.length) {
        const cur = lines[i];
        const mTop = isOrdered ? cur.match(/^\d+\.\s+(.+)$/) : cur.match(/^-\s+(.+)$/);
        if (mTop) {
          items.push({ main: mTop[1], children: [] });
          i++;
          while (i < lines.length && /^\s{2,}(?:-|\d+\.)\s+/.test(lines[i])) {
            items[items.length - 1].children.push(
              lines[i].replace(/^\s+(?:-|\d+\.)\s+/, '')
            );
            i++;
          }
          // Continuation indented plain lines
          while (
            i < lines.length &&
            /^\s{2,}\S/.test(lines[i]) &&
            !/^\s{2,}(?:-|\d+\.)\s+/.test(lines[i])
          ) {
            items[items.length - 1].main += ' ' + lines[i].trim();
            i++;
          }
        } else {
          break;
        }
      }

      const ListTag = isOrdered ? 'ol' : 'ul';
      blocks.push(
        <ListTag key={`lst-${i}`} className="reader-list">
          {items.map((it, li) => (
            <li key={li}>
              <div>{renderInline(it.main, onOpenQuestion, `li-${i}-${li}`, masteredIds)}</div>
              {it.children.length > 0 && (
                <ul className="reader-list" style={{ marginTop: 6, marginBottom: 4 }}>
                  {it.children.map((ch, ci) => (
                    <li key={ci}>
                      {renderInline(ch, onOpenQuestion, `lic-${i}-${li}-${ci}`, masteredIds)}
                    </li>
                  ))}
                </ul>
              )}
            </li>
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
      !/^(?:```|####\s|\||>|---|\d+\.\s|-\s)/.test(lines[i])
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    blocks.push(
      <p key={`p-${i}`} className="reader-p">
        {renderInline(paraLines.join(' '), onOpenQuestion, `p-${i}`, masteredIds)}
      </p>
    );
  }

  return <>{blocks}</>;
};
