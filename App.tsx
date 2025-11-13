import React, { useState, useCallback, useEffect } from 'react';
import { callGeminiApi } from './services/geminiService';
import type { GroundingChunk, HistoryItem } from './types';
// NOTE: Renamed conceptually to ContentInput, filename is the same.
import ContentInput from './components/CalculatorInput';
import ResultDisplay from './components/ResultDisplay';
import LoadingSpinner from './components/LoadingSpinner';
import SourceLinks from './components/SourceLinks';
import LanguageSelector from './components/LanguageSelector';
import History from './components/History';

const RATE_LIMIT_MS = 15000; // 15 seconds

const App: React.FC = () => {
  const [textContent, setTextContent] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [groundingSources, setGroundingSources] = useState<GroundingChunk[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<string>('hr');
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem('analysisHistory');
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (e) {
      console.error("Failed to load history from localStorage", e);
    }
  }, []);

  const updateHistory = (newHistory: HistoryItem[]) => {
    setHistory(newHistory);
    try {
        localStorage.setItem('analysisHistory', JSON.stringify(newHistory));
    } catch (e) {
        console.error("Failed to save history to localStorage", e);
    }
  }

  const handleSubmit = useCallback(async () => {
    if (!textContent.trim()) {
      setError('Molimo unesite tekst za analizu.');
      return;
    }

    // Rate Limiting
    try {
      const lastApiCall = localStorage.getItem('lastApiCallTimestamp');
      if (lastApiCall) {
        const timeSinceLastCall = Date.now() - parseInt(lastApiCall, 10);
        if (timeSinceLastCall < RATE_LIMIT_MS) {
          const timeLeft = Math.ceil((RATE_LIMIT_MS - timeSinceLastCall) / 1000);
          setError(`Molimo pričekajte ${timeLeft} sekundi prije sljedećeg zahtjeva.`);
          return;
        }
      }
    } catch (e) {
      console.error("Failed to read from localStorage for rate limiting", e);
    }


    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);
    setGroundingSources([]);

    try {
      localStorage.setItem('lastApiCallTimestamp', Date.now().toString());
      const result = await callGeminiApi(textContent, language);
      if (result.text) {
        setAnalysisResult(result.text);
        const newHistoryItem: HistoryItem = {
          id: crypto.randomUUID(),
          date: new Date().toISOString(),
          input: textContent,
          output: result.text,
          language: language,
        };
        // Prepend new item and limit history size
        const updatedHistory = [newHistoryItem, ...history].slice(0, 50);
        updateHistory(updatedHistory);
      }
      if (result.groundingChunks) {
        setGroundingSources(result.groundingChunks);
      }
    } catch (e) {
      console.error(e);
      setError('Došlo je do pogreške prilikom komunikacije s Gemini API. Molimo pokušajte ponovno.');
    } finally {
      setIsLoading(false);
    }
  }, [textContent, language, history]);

  const handleSelectHistoryItem = (item: HistoryItem) => {
    setTextContent(item.input);
    setAnalysisResult(item.output);
    setLanguage(item.language);
    setError(null);
    setGroundingSources([]); // Grounding sources are not saved in history
  };

  const handleDeleteHistoryItem = (id: string) => {
    const newHistory = history.filter(item => item.id !== id);
    updateHistory(newHistory);
  };

  const handleClearHistory = () => {
    updateHistory([]);
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-teal-400">
            Analizator Sadržaja
          </h1>
          <p className="mt-2 text-lg text-slate-600 dark:text-slate-400">
            Zalijepite tekst, odaberite jezik i dopustite Geminiju da generira FAQ, analizu i preporuke.
          </p>
        </header>

        <main>
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6 sm:p-8 mb-8 space-y-6">
            <LanguageSelector selectedLanguage={language} onChange={setLanguage} disabled={isLoading}/>
            <ContentInput
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
              onSubmit={handleSubmit}
              isLoading={isLoading}
            />
          </div>

          {isLoading && <LoadingSpinner />}

          {error && (
            <div className="bg-red-100 dark:bg-red-900/50 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg relative mb-8" role="alert">
              <strong className="font-bold">Greška: </strong>
              <span className="block sm:inline">{error}</span>
            </div>
          )}

          {analysisResult && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6 sm:p-8 transition-opacity duration-500 ease-in-out">
              <ResultDisplay markdownText={analysisResult} />
              <SourceLinks sources={groundingSources} />
            </div>
          )}

          <History 
            items={history}
            onSelect={handleSelectHistoryItem}
            onDelete={handleDeleteHistoryItem}
            onClear={handleClearHistory}
          />
        </main>
        
        <footer className="text-center mt-12 text-sm text-slate-500 dark:text-slate-400">
          <p>Powered by Google Gemini</p>
        </footer>
      </div>
    </div>
  );
};

export default App;