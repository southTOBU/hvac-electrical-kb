import React from 'react';
import { articles, KP_BY_ID, treeEditions, TS_BY_ID } from '../data/contentStore';
import { useLanguage } from '../language';
import { drawingFor, ProtectionPlate, ReversingPlate } from './ManualDrawings';
import { ReaderExperiment } from './ReaderExperiments';

interface MarkdownSheetProps {
  kpId?: string;
  markdown: string;
  footnotes: Record<string, string>;
  onSelectKp: (kpId: string) => void;
  onSelectTs: (tsId: string) => void;
}

const CALLOUT_LABELS: Record<string, { cls: string; zh: string; en: string }> = {
  DANGER: { cls: 'danger', zh: 'DANGER · 致命高危红线', en: 'DANGER · Critical Safety' },
  WARNING: { cls: 'warning', zh: 'WARNING · 操作安全警告', en: 'WARNING · Site Safety' },
  TIP: { cls: 'tip', zh: 'TIP · 老师傅现场绝活', en: 'TIP · Senior Tech Rule' },
  NOTE: { cls: 'note', zh: 'NOTE · 工程技术说明', en: 'NOTE · Engineering Note' },
  NZ: { cls: 'nz', zh: 'CN GB ↔ AS/NZS 3000/5149 标准对照', en: 'NZ · AS/NZS vs GB Comparison' },
  INTERVIEW: { cls: 'interview', zh: 'INTERVIEW · 现场/面试 20 秒口述话术', en: 'SAY IT ON SITE · 20-Second Field Script' },
};

function keyed<T>(items: T[]) {
  const counts = new Map<string, number>();
  return items.map(value => {
    const text = JSON.stringify(value);
    const occurrence = (counts.get(text) ?? 0) + 1;
    counts.set(text, occurrence);
    return { value, key: `${text}:${occurrence}` };
  });
}

function DrawingPlate({ lines }: { lines: string[] }) {
  const { pick } = useLanguage();
  const [cursor, setCursor] = React.useState<number | null>(null);
  const [zoom, setZoom] = React.useState(false);
  return <figure className="drawing">
    <pre className={`bp-code-plate${zoom?' is-large':''}`}>
      {keyed(lines).map(({ key, value }, i) =>
        <span key={key} className={cursor === i ? 'drawing-active' : ''}>{value}{'\n'}</span>)}
    </pre>
    <figcaption className="pill-row">
      <button type="button" className="btn btn-sm" onClick={() => setZoom(!zoom)}>{zoom ? pick('Reset', '还原') : pick('Zoom diagram', '放大图文')}</button>
      {lines.length > 1 && <>
        <button type="button" className="btn btn-sm" onClick={() => setCursor(cursor === null ? 0 : (cursor + 1) % lines.length)}>{pick('Step lines', '逐行读图')}</button>
        {cursor !== null && <button type="button" className="text-btn" onClick={() => setCursor(null)}>{pick(`Line ${cursor + 1} · Clear`, `第 ${cursor + 1} 行 · 取消标记`)}</button>}
      </>}
    </figcaption>
  </figure>;
}

/** Lightweight, zero-dependency engineering formula renderer for LaTeX-style HVAC/electrical equations */
function renderMathTokens(raw: string, keyPrefix: string): React.ReactNode[] {
  const cleaned = raw
    .trim()
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\mathrm\{([^}]*)\}/g, '$1')
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '($1) / ($2)')
    .replace(/\\sqrt\{([^}]*)\}/g, '√($1)')
    .replace(/\\sqrt\s*(\d+)/g, '√$1')
    .replace(/\\times/g, '×')
    .replace(/\\cdot/g, '·')
    .replace(/\\Delta/g, 'Δ')
    .replace(/\\Omega/g, 'Ω')
    .replace(/\\mu/g, 'μ')
    .replace(/\\eta/g, 'η')
    .replace(/\\phi|\\varphi/g, 'φ')
    .replace(/\\approx/g, '≈')
    .replace(/\\ge|\\geq/g, '≥')
    .replace(/\\le|\\leq/g, '≤')
    .replace(/\\pm/g, '±')
    .replace(/\\circ/g, '°')
    .replace(/\\rightarrow|\\to/g, '→')
    .replace(/\\,/g, ' ');

  const parts = cleaned.split(/(_\{[^}]+\}|_[A-Za-z0-9]+|\^\{[^}]+\}|\^[A-Za-z0-9]+)/g);
  return keyed(parts).map(({ value: p, key: idx }) => {
    if (!p) return null;
    if (p.startsWith('_{') && p.endsWith('}')) {
      return <sub key={`${keyPrefix}-s${idx}`}>{p.slice(2, -1)}</sub>;
    }
    if (p.startsWith('_')) {
      return <sub key={`${keyPrefix}-s${idx}`}>{p.slice(1)}</sub>;
    }
    if (p.startsWith('^{') && p.endsWith('}')) {
      return <sup key={`${keyPrefix}-p${idx}`}>{p.slice(2, -1)}</sup>;
    }
    if (p.startsWith('^')) {
      return <sup key={`${keyPrefix}-p${idx}`}>{p.slice(1)}</sup>;
    }
    return <React.Fragment key={`${keyPrefix}-t${idx}`}>{p}</React.Fragment>;
  });
}

export const MarkdownSheet: React.FC<MarkdownSheetProps> = ({
  kpId = '',
  markdown,
  footnotes,
  onSelectKp,
  onSelectTs,
}) => {
  const { zh, pick } = useLanguage();
  const renderInline = (text: string, keyPrefix: string): React.ReactNode[] => {
    const pattern =
      /(<br\s*\/?>|\[\[[^\]]+\]\]|`[^`]+`|\$\$[^$]+\$\$|\$[^$\n]+\$|\*\*[^*]+\*\*|(?<!\*)\*[^*\n]+\*(?!\*)|〔待核实[^〕]*〕|\[\^\w+\])/gi;
    const parts = text.split(pattern);

    return parts.map((part, idx) => {
      if (!part) return null;
      const key = `${keyPrefix}-${idx}`;

      if (/^<br\s*\/?>$/i.test(part)) {
        return <br key={key} />;
      }

      if (part.startsWith('[[') && part.endsWith(']]')) {
        const inner = part.slice(2, -2);
        const [rawTarget, alias] = inner.split('|').map((s) => s.trim());

        if (TS_BY_ID[rawTarget]) {
          const ts = TS_BY_ID[rawTarget];
          const tsTitle = zh ? ts.title : treeEditions[rawTarget]?.english?.title ?? ts.title;
          return (
            <button
              key={key}
              type="button"
              className="inline-ref ts-ref"
              title={pick(`Open fault tree: ${tsTitle}`, `进入排故模拟树：${ts.title}`)}
              onClick={() => onSelectTs(rawTarget)}
            >
              {alias || tsTitle}
            </button>
          );
        }

        const kp = KP_BY_ID[rawTarget];
        const kpEn = articles[rawTarget]?.english;
        const kpTitle = zh ? kp?.title : kpEn?.title ?? kp?.title;
        const kpSummary = zh ? kp?.summary : kpEn?.summary ?? kp?.summary;
        return (
          <button
            key={key}
            type="button"
            className="inline-ref"
            title={kp ? `${kp.id} · ${kpSummary}` : rawTarget}
            onClick={() => onSelectKp(rawTarget)}
          >
            {alias || (kp ? kpTitle : rawTarget)}
          </button>
        );
      }

      if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={key}>{part.slice(1, -1)}</code>;
      }

      if (part.startsWith('$$') && part.endsWith('$$')) {
        return (
          <span key={key} className="bp-math-inline">
            {renderMathTokens(part.slice(2, -2), key)}
          </span>
        );
      }

      if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
        return (
          <span key={key} className="bp-math-inline">
            {renderMathTokens(part.slice(1, -1), key)}
          </span>
        );
      }

      if (part.startsWith('**') && part.endsWith('**')) {
        const inner = part.slice(2, -2);
        return <strong key={key}>{renderInline(inner, `${key}-b`)}</strong>;
      }

      if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
        return <em key={key}>{renderInline(part.slice(1, -1), `${key}-em`)}</em>;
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
          <sup key={key} className="reader-cite">
            <a
              href={`#fn-${fnKey}`}
              title={footnotes[fnKey] || pick(`Reference [${fnKey}]`, `参考依据 [${fnKey}]`)}
              onClick={e=>{e.preventDefault(); document.getElementById(`fn-${fnKey}`)?.scrollIntoView({block:'center'});}}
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

    // Display math block: $$ ... $$ (single-line or multi-line)
    if (line.trim().startsWith('$$')) {
      const trimmed = line.trim();
      if (trimmed.length > 4 && trimmed.endsWith('$$')) {
        blocks.push(
          <div key={`math-${i}`} className="bp-math-block" role="math">
            {renderMathTokens(trimmed.slice(2, -2), `math-${i}`)}
          </div>
        );
        i += 1;
        continue;
      }
      const mathLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('$$')) {
        mathLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      blocks.push(
        <div key={`math-${i}`} className="bp-math-block" role="math">
          {renderMathTokens(mathLines.join(' '), `math-${i}`)}
        </div>
      );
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
      const diagram = drawingFor(kpId, codeLines.join('\n'));
      blocks.push(diagram ? <div key={`diagram-${i}`} className="manual-drawing">
        {diagram}
      </div> : <DrawingPlate key={`code-${i}`} lines={codeLines} />);
      continue;
    }

    const hMatch = line.match(/^(#{2,4})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      const text = hMatch[2].trim();
      if ((text === '参考依据' || text === 'References') && i + 1 >= lines.length) {
        i += 1;
        continue;
      }
      if (level === 2) {
        blocks.push(<h2 key={`h2-${i}`}>{renderInline(text, `h2-${i}`)}</h2>);
        if (/^(原理|Principles?|How it works)$/i.test(text)) {
          if (['prot.rcd','prot.breaker','ctrl.thermal-relay','draw.symbols'].includes(kpId))
            blocks.push(<ProtectionPlate key={`protection-${i}`} id={kpId}/>);
          else if (kpId==='ctrl.reversing-valve') blocks.push(<ReversingPlate key={`valve-${i}`}/>);
          else blocks.push(<ReaderExperiment key={`experiment-${i}`} id={kpId}/>);
        }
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
            <div className="bp-callout-hdr">{zh ? meta.zh : meta.en}</div>
            {keyed(bodyLines).map(({ value: bl, key }, bi) => (
              <p key={key}>
                {renderInline(bl, `co-${i}-${bi}`)}
              </p>
            ))}
          </div>
        );
      } else {
        blocks.push(
          <blockquote key={`bq-${i}`} className="bp-callout note">
            {keyed(quoteLines).map(({ value: ql, key }, qi) => (
              <p key={key}>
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
                {keyed(headers).map(({ value: h, key }, hi) => (
                  <th key={key}>{renderInline(h, `th-${i}-${hi}`)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {keyed(rows).map(({ value: r, key }, ri) => (
                <tr key={key}>
                  {keyed(r).map(({ value: cell, key: cellKey }, ci) => (
                    <td key={cellKey}>{renderInline(cell, `td-${i}-${ri}-${ci}`)}</td>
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
          {keyed(items).map(({ value: it, key }, ii) => (
            <li key={key}>{renderInline(it, `li-${i}-${ii}`)}</li>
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
          {keyed(items).map(({ value: it, key }, ii) => (
            <li key={key}>{renderInline(it, `oli-${i}-${ii}`)}</li>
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
      !lines[i].trim().startsWith('$$') &&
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
    <div className="md-sheet bp-prose">
      {blocks}
      {fnEntries.length > 0 && (
        <section className="bp-footnotes">
          <div className="bp-fn-hdr mono">{pick('References & Standards', '参考依据与标准出处')}</div>
          <ol className="bp-fn-list">
            {fnEntries.map(([key, val]) => (
              <li key={key} id={`fn-${key}`}>
                <span className="reader-cite">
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
