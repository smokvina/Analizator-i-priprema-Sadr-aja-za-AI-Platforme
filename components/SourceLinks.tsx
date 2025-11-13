import React from 'react';
import type { GroundingChunk } from '../types';

interface SourceLinksProps {
  sources: GroundingChunk[];
}

const SourceLinks: React.FC<SourceLinksProps> = ({ sources }) => {
  if (!sources || sources.length === 0) {
    return null;
  }

  const uniqueSources = new Map<string, { title: string, type: 'web' | 'maps' }>();

  sources.forEach(source => {
    if (source.web && source.web.uri) {
        uniqueSources.set(source.web.uri, { title: source.web.title, type: 'web' });
    }
    if (source.maps && source.maps.uri) {
        uniqueSources.set(source.maps.uri, { title: source.maps.title, type: 'maps' });
        source.maps.placeAnswerSources?.forEach(place => {
            place.reviewSnippets?.forEach(review => {
                if (review.uri) {
                    uniqueSources.set(review.uri, { title: review.title || `Recenzija za ${source.maps?.title}`, type: 'maps' });
                }
            });
        });
    }
  });
  
  if (uniqueSources.size === 0) {
      return null;
  }

  return (
    <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700">
      <h3 className="text-md font-semibold text-slate-600 dark:text-slate-400 mb-3">Izvori podataka:</h3>
      <ul className="flex flex-wrap gap-2">
        {Array.from(uniqueSources.entries()).map(([uri, { title, type }]) => (
          <li key={uri}>
            <a
              href={uri}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full text-blue-800 bg-blue-100 hover:bg-blue-200 dark:bg-blue-900 dark:text-blue-200 dark:hover:bg-blue-800 transition-colors"
            >
              {type === 'web' ? (
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9V3m-9 9h18" /></svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              )}
             
              {title || uri}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default SourceLinks;
