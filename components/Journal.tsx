import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { analyzeJournalEntry } from '../services/geminiService';
import type { JournalEntry } from '../types';
import Spinner from './Spinner';
import { Sparkles } from 'lucide-react';

interface JournalProps {
  addEntry: (entry: JournalEntry) => void;
}

const Journal = ({ addEntry }: JournalProps) => {
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!content.trim()) {
      setError('Please write something before analyzing.');
      return;
    }
    setError(null);
    setIsLoading(true);

    const analysis = await analyzeJournalEntry(content);
    if (analysis) {
      const newEntry: JournalEntry = {
        id: new Date().toISOString(),
        date: new Date().toISOString(),
        content: content,
        analysis: analysis,
      };
      addEntry(newEntry);
      navigate('/app');
    } else {
      setError("We couldn't analyze your entry. Please try again later.");
    }

    setIsLoading(false);
  };

  return (
    <div className="p-8 w-full flex flex-col items-center">
      <div className="w-full max-w-3xl">
        <header className="text-center">
          <h1 className="text-3xl font-bold text-slate-200">How are you feeling today?</h1>
          <p className="mt-2 text-slate-400">Let it all out. Your thoughts are safe here. Describe your day, your feelings, or anything on your mind.</p>
        </header>
        <div className="mt-8">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Start writing..."
            className="w-full h-64 p-4 border border-slate-600 bg-slate-800 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-shadow duration-200 text-slate-300 placeholder-slate-500"
            disabled={isLoading}
          ></textarea>
        </div>
        
        {error && <p className="text-red-500 text-sm mt-2 text-center">{error}</p>}

        <div className="mt-6 text-center">
          <button
            onClick={handleSubmit}
            disabled={isLoading || !content.trim()}
            className="inline-flex items-center justify-center px-8 py-4 bg-purple-600 text-white font-semibold rounded-lg shadow-md hover:bg-purple-700 disabled:bg-slate-600 disabled:cursor-not-allowed transition-all duration-200 w-64"
          >
            {isLoading ? (
              <Spinner size="6" />
            ) : (
              <>
                <Sparkles className="h-5 w-5 mr-2" />
                Analyze My Entry
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Journal;