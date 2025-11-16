import React, { useMemo, useState } from 'react';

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
  const [isCopied, setIsCopied] = useState(false);
  const content = useMemo(() => parseMarkdown(markdownText), [markdownText]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdownText);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000); // Reset after 2 seconds
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleExport = () => {
    const blob = new Blob([markdownText], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'analysis.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div>
       <div className="flex justify-end items-center mb-4 -mt-2 gap-3">
        <button
          onClick={handleCopy}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600 transition-colors"
        >
          {isCopied ? (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              Kopirano!
            </>
          ) : (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              Kopiraj rezultat
            </>
          )}
        </button>

        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600 transition-colors"
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Izvezi kao .md
        </button>
      </div>
      <div className="prose prose-slate dark:prose-invert max-w-none">
        {content}
      </div>
    </div>
  );
};

export default ResultDisplay;