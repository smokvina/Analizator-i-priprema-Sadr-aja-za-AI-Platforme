import React, { useMemo } from 'react';

interface ResultDisplayProps {
  markdownText: string;
}

// Helper to parse inline bolding
const renderWithInlineBold = (text: string, keyPrefix: string): React.ReactNode[] => {
  const parts = text.split(/\*\*(.*?)\*\*/g);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={`${keyPrefix}-${i}`} className="font-semibold text-slate-800 dark:text-slate-200">{part}</strong>
    ) : (
      part
    )
  );
};

const parseMarkdown = (markdown: string): React.ReactElement[] => {
    const blocks: React.ReactElement[] = [];
    const lines = markdown.split('\n');
    let i = 0;

    while (i < lines.length) {
        const line = lines[i];
        const key = `block-${blocks.length}`;

        // Headers
        if (line.startsWith('## ')) {
            blocks.push(<h2 key={key} className="text-2xl font-bold mt-6 mb-3 border-b border-slate-200 dark:border-slate-700 pb-2">{line.substring(3)}</h2>);
            i++;
            continue;
        }

        // Blockquotes
        if (line.startsWith('> ')) {
            const blockquoteLines: string[] = [];
            while (i < lines.length && lines[i].startsWith('> ')) {
                blockquoteLines.push(lines[i].substring(2));
                i++;
            }
            blocks.push(<blockquote key={key} className="pl-4 italic border-l-4 border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-400 my-4"><p>{blockquoteLines.join('\n')}</p></blockquote>);
            continue;
        }

        // Lists
        if (line.startsWith('- ')) {
            const listItems: React.ReactElement[] = [];
            while (i < lines.length && lines[i].trim().startsWith('- ')) {
                const itemContent = lines[i].trim().substring(2);
                const boldMatch = itemContent.match(/^\*\*(.*?)\*\*:(.*)/);
                 if (boldMatch) {
                    const [, boldText, restOfText] = boldMatch;
                    listItems.push(
                        <li key={`${key}-${listItems.length}`}>
                            <strong className="font-semibold text-slate-800 dark:text-slate-200">{boldText}:</strong>
                            {renderWithInlineBold(restOfText.trim(), `${key}-li-${listItems.length}`)}
                        </li>
                    );
                } else {
                    listItems.push(<li key={`${key}-${listItems.length}`}>{renderWithInlineBold(itemContent, `${key}-li-${listItems.length}`)}</li>);
                }
                i++;
            }
            blocks.push(<ul key={key} className="list-disc pl-5 space-y-2 my-4">{listItems}</ul>);
            continue;
        }

        // Tables
        const isTableLine = (l: string) => l.trim().startsWith('|') && l.trim().endsWith('|');
        if (isTableLine(line)) {
            const headerLine = lines[i];
            const separatorLine = lines[i + 1];
            if (separatorLine && separatorLine.match(/^\|\s*:?-+:?\s*\|/)) {
                const headers = headerLine.split('|').map(h => h.trim()).slice(1, -1);
                const tableRows: React.ReactElement[] = [];
                i += 2; // Move past header and separator
                while (i < lines.length && isTableLine(lines[i])) {
                    const cells = lines[i].split('|').map(c => c.trim()).slice(1, -1);
                    tableRows.push(
                        <tr key={`${key}-row-${tableRows.length}`}>
                            {cells.map((cell, cellIndex) => (
                                <td key={`${key}-cell-${cellIndex}`} className="px-6 py-4">{renderWithInlineBold(cell, `${key}-cell-${cellIndex}`)}</td>
                            ))}
                        </tr>
                    );
                    i++;
                }

                blocks.push(
                    <div key={key} className="my-6 overflow-x-auto">
                      <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                          <thead className="bg-slate-50 dark:bg-slate-800">
                              <tr>
                                  {headers.map((header, headerIndex) => (
                                      <th key={`${key}-th-${headerIndex}`} scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">{header}</th>
                                  ))}
                              </tr>
                          </thead>
                          <tbody className="bg-white dark:bg-slate-900/50 divide-y divide-slate-200 dark:divide-slate-700">
                              {tableRows}
                          </tbody>
                      </table>
                    </div>
                );
                continue;
            }
        }
        
        // Paragraphs
        if (line.trim()) {
            blocks.push(<p key={key} className="mb-2 leading-relaxed">{renderWithInlineBold(line, key)}</p>);
        }
        
        i++;
    }

    return blocks;
};


const ResultDisplay: React.FC<ResultDisplayProps> = ({ markdownText }) => {
  const content = useMemo(() => parseMarkdown(markdownText), [markdownText]);

  return (
    <div className="prose prose-slate dark:prose-invert max-w-none">
      {content}
    </div>
  );
};

export default ResultDisplay;