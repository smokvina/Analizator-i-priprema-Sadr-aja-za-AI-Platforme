import React from 'react';
import type { HistoryItem } from '../types';

interface HistoryProps {
  items: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
}

const History: React.FC<HistoryProps> = ({ items, onSelect, onDelete, onClear }) => {
  if (items.length === 0) {
    return null;
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6 sm:p-8 mt-8">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">Povijest Analiza</h2>
        <button
            onClick={onClear}
            className="px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/50 rounded-lg hover:bg-red-200 dark:hover:bg-red-900 transition-colors"
        >
            Očisti sve
        </button>
      </div>
      <ul className="space-y-3 max-h-96 overflow-y-auto pr-2">
        {items.map((item) => (
          <li key={item.id} className="group flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
            <button onClick={() => onSelect(item)} className="text-left flex-grow mr-4 overflow-hidden">
              <p className="font-semibold text-slate-700 dark:text-slate-300 truncate">{item.input.substring(0, 80)}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">{new Date(item.date).toLocaleString()}</p>
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(item.id);
              }}
              className="flex-shrink-0 p-2 text-slate-400 hover:text-red-500 dark:hover:text-red-400 rounded-full opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
              aria-label="Delete analysis"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
                </svg>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default History;