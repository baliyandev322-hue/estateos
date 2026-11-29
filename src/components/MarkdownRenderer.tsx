import React from 'react';

interface MarkdownRendererProps {
  content: string;
}

export default function MarkdownRenderer({ content }: MarkdownRendererProps) {
  if (!content) return null;

  // Split content into blocks by double newlines or block structures
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let inList = false;
  let listItems: React.ReactNode[] = [];
  let isOrderedList = false;
  let inTable = false;
  let tableRows: string[][] = [];

  const flushList = () => {
    if (inList && listItems.length > 0) {
      if (isOrderedList) {
        elements.push(
          <ol key={`ol-${elements.length}`} className="list-decimal pl-6 space-y-2 my-4 text-charcoal-700">
            {listItems}
          </ol>
        );
      } else {
        elements.push(
          <ul key={`ul-${elements.length}`} className="list-disc pl-6 space-y-2 my-4 text-charcoal-700">
            {listItems}
          </ul>
        );
      }
      inList = false;
      listItems = [];
      isOrderedList = false;
    }
  };

  const flushTable = () => {
    if (inTable && tableRows.length > 0) {
      const [headerRow, ...bodyRows] = tableRows;
      elements.push(
        <div key={`table-${elements.length}`} className="my-6 overflow-x-auto rounded-xl border border-charcoal-200 shadow-sm">
          <table className="min-w-full divide-y divide-charcoal-200 text-left text-xs sm:text-sm">
            <thead className="bg-forest-900 text-white">
              <tr>
                {headerRow.map((cell, idx) => (
                  <th key={idx} className="px-4 py-3 font-bold uppercase tracking-wider">
                    {parseInline(cell.trim())}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal-100 bg-white">
              {bodyRows
                .filter((r) => !r.every((c) => /^[-:\s]+$/.test(c)))
                .map((row, rIdx) => (
                  <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-white hover:bg-forest-50/40 transition-colors' : 'bg-slate-50/60 hover:bg-forest-50/40 transition-colors'}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-4 py-3 text-charcoal-800 font-medium">
                        {parseInline(cell.trim())}
                      </td>
                    ))}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      );
      inTable = false;
      tableRows = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    if (!line) {
      flushList();
      flushTable();
      continue;
    }

    // Table rows
    if (line.startsWith('|') && line.endsWith('|')) {
      flushList();
      inTable = true;
      const cells = line
        .slice(1, -1)
        .split('|')
        .map((c) => c.trim());
      // Skip separator row like |---|---|
      if (!cells.every((c) => /^[-:\s]+$/.test(c))) {
        tableRows.push(cells);
      }
      continue;
    } else {
      flushTable();
    }

    // Headings
    if (line.startsWith('## ')) {
      flushList();
      const text = line.replace('## ', '');
      const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      elements.push(
        <h2 id={id} key={`h2-${i}`} className="font-serif text-2xl sm:text-3xl font-black text-forest-950 mt-10 mb-4 pt-4 border-t border-charcoal-200/80 flex items-center gap-2">
          <span>{text}</span>
        </h2>
      );
      continue;
    }

    if (line.startsWith('### ')) {
      flushList();
      const text = line.replace('### ', '');
      const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      elements.push(
        <h3 id={id} key={`h3-${i}`} className="font-serif text-xl sm:text-2xl font-bold text-forest-900 mt-8 mb-3">
          {text}
        </h3>
      );
      continue;
    }

    if (line.startsWith('#### ')) {
      flushList();
      elements.push(
        <h4 key={`h4-${i}`} className="font-serif text-lg font-bold text-charcoal-900 mt-6 mb-2">
          {line.replace('#### ', '')}
        </h4>
      );
      continue;
    }

    // Blockquote / Statutory Note
    if (line.startsWith('>')) {
      flushList();
      const quoteText = line.replace(/^>\s*/, '');
      elements.push(
        <div key={`quote-${i}`} className="my-5 p-4 sm:p-5 rounded-2xl bg-gold-50/60 border-l-4 border-gold-accent text-charcoal-900 text-sm sm:text-base italic leading-relaxed shadow-xs">
          {parseInline(quoteText)}
        </div>
      );
      continue;
    }

    // Bullet list
    if (line.startsWith('- ') || line.startsWith('* ')) {
      inList = true;
      isOrderedList = false;
      listItems.push(
        <li key={`li-${i}`} className="text-charcoal-700 leading-relaxed">
          {parseInline(line.slice(2))}
        </li>
      );
      continue;
    }

    // Numbered list
    const numMatch = line.match(/^(\d+)\.\s+(.+)$/);
    if (numMatch) {
      inList = true;
      isOrderedList = true;
      listItems.push(
        <li key={`oli-${i}`} className="text-charcoal-700 leading-relaxed">
          {parseInline(numMatch[2])}
        </li>
      );
      continue;
    }

    // Regular paragraph
    flushList();
    elements.push(
      <p key={`p-${i}`} className="text-charcoal-800 leading-relaxed text-sm sm:text-base my-3.5">
        {parseInline(line)}
      </p>
    );
  }

  flushList();
  flushTable();

  return <div className="space-y-1">{elements}</div>;
}

function parseInline(text: string): React.ReactNode {
  // Replace links [text](url)
  const parts: React.ReactNode[] = [];
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  let lastIndex = 0;
  let match;

  while ((match = linkRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(parseBoldAndCode(text.substring(lastIndex, match.index)));
    }
    const label = match[1];
    const href = match[2];
    parts.push(
      <a
        key={`link-${match.index}`}
        href={href}
        target={href.startsWith('http') ? '_blank' : undefined}
        rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
        className="text-forest-800 font-bold underline decoration-gold-accent hover:text-gold-700 transition-colors"
      >
        {label}
      </a>
    );
    lastIndex = linkRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(parseBoldAndCode(text.substring(lastIndex)));
  }

  return parts.length > 0 ? parts : parseBoldAndCode(text);
}

function parseBoldAndCode(text: string): React.ReactNode {
  // Format **bold** and `code`
  const chunks = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return chunks.map((chunk, idx) => {
    if (chunk.startsWith('**') && chunk.endsWith('**')) {
      return (
        <strong key={idx} className="font-bold text-forest-950">
          {chunk.slice(2, -2)}
        </strong>
      );
    }
    if (chunk.startsWith('`') && chunk.endsWith('`')) {
      return (
        <code key={idx} className="px-1.5 py-0.5 rounded bg-slate-100 text-charcoal-900 font-mono text-xs border border-charcoal-200">
          {chunk.slice(1, -1)}
        </code>
      );
    }
    return chunk;
  });
}
