import React, { useRef } from 'react';

interface ContentInputProps {
  value: string;
  onValueChange: (newValue: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

const ContentInput: React.FC<ContentInputProps> = ({ value, onValueChange, onSubmit, isLoading }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      if (!isLoading) {
        onSubmit();
      }
    }
  };
  
  const applyFormatting = (prefix: string, suffix: string = prefix) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);
    
    const newText = `${value.substring(0, start)}${prefix}${selectedText}${suffix}${value.substring(end)}`;
    
    onValueChange(newText);

    setTimeout(() => {
        textarea.focus();
        if (selectedText) {
            textarea.setSelectionRange(start + prefix.length, end + prefix.length);
        } else {
            textarea.setSelectionRange(start + prefix.length, start + prefix.length);
        }
    }, 0);
  };
  
  const applyBulletPoints = () => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    let lineStart = start;
    while (lineStart > 0 && value[lineStart - 1] !== '\n') {
        lineStart--;
    }
    let lineEnd = end;
    while (lineEnd < value.length && value[lineEnd] !== '\n' && lineEnd > lineStart) {
        lineEnd++;
    }
    if (lineEnd < end) lineEnd = end; // ensure selection is captured

    const selectedLinesText = value.substring(lineStart, lineEnd);
    const lines = selectedLinesText.split('\n');
    const allBulleted = lines.every(line => line.trim().startsWith('- ') || line.trim() === '');
    
    const processedLines = lines.map(line => {
        const trimmedLine = line.trim();
        if (allBulleted && trimmedLine.startsWith('- ')) {
            return line.replace(/^- \s*/, '');
        } 
        if (!allBulleted && trimmedLine.length > 0 && !trimmedLine.startsWith('- ')) {
            return `- ${line}`;
        }
        return line;
    });

    const newSelectedText = processedLines.join('\n');
    const newText = value.substring(0, lineStart) + newSelectedText + value.substring(lineEnd);
    onValueChange(newText);
    
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(lineStart, lineStart + newSelectedText.length);
    }, 0)
  };

  return (
    <div className="flex flex-col">
      <label htmlFor="content-input" className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-4">
        Tekst za analizu
      </label>

      <div className="border border-slate-300 dark:border-slate-600 rounded-t-lg bg-slate-50 dark:bg-slate-700/50">
        <div className="flex items-center gap-1 p-1.5 border-b border-slate-200 dark:border-slate-700">
            <button onClick={() => applyFormatting('**')} title="Bold" className="px-3 py-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-600 font-bold text-slate-700 dark:text-slate-300">B</button>
            <button onClick={() => applyFormatting('*')} title="Italic" className="px-3 py-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-600 italic text-slate-700 dark:text-slate-300">I</button>
            <button onClick={applyBulletPoints} title="Bullet Points" className="px-3 py-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 9a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 14a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
              </svg>
            </button>
        </div>
        <textarea
            id="content-input"
            ref={textareaRef}
            value={value}
            onChange={(e) => onValueChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Zalijepite tekstualni sadržaj ovdje... (Cmd/Ctrl + Enter za slanje)"
            className="w-full h-48 p-4 bg-transparent focus:ring-0 focus:border-transparent border-0 transition-colors duration-200 resize-y text-base"
            disabled={isLoading}
        />
      </div>

      <button
        onClick={onSubmit}
        disabled={isLoading || !value.trim()}
        className="self-end px-8 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-800 disabled:bg-slate-400 disabled:cursor-not-allowed disabled:shadow-none transition-all duration-200 ease-in-out flex items-center justify-center mt-4"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Analiziram...
          </>
        ) : (
          'Analiziraj Sadržaj'
        )}
      </button>
    </div>
  );
};

export default ContentInput;
