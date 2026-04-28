
import React, { useState } from 'react';
import type { JournalEntry, PsychTestResult } from '../types';
import InsightCard from './InsightCard';
import { Share2Icon } from './icons';
import { createShareLink } from '../utils/sharing';

interface HistoryProps {
  entries: JournalEntry[];
  testResults: PsychTestResult[];
}

const ShareModal = ({
  isOpen,
  onClose,
  entries,
  testResults,
}: {
  isOpen: boolean;
  onClose: () => void;
  entries: JournalEntry[];
  testResults: PsychTestResult[];
}) => {
  const [dateRange, setDateRange] = useState('7');
  const [includeJournal, setIncludeJournal] = useState(true);
  const [includeTests, setIncludeTests] = useState(true);
  const [generatedLink, setGeneratedLink] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleGenerateLink = () => {
    setError('');
    if (!includeJournal && !includeTests) {
      setError('Please select at least one type of data to share.');
      return;
    }
    const now = new Date();
    const fromDate = new Date();
    fromDate.setDate(now.getDate() - parseInt(dateRange, 10));

    const filteredEntries = includeJournal ? entries.filter(e => new Date(e.date) >= fromDate) : [];
    const filteredTestResults = includeTests ? testResults.filter(t => new Date(t.date) >= fromDate) : [];

    if (filteredEntries.length === 0 && filteredTestResults.length === 0) {
        setError('No data available in the selected date range.');
        return;
    }

    const reportData = {
        entries: filteredEntries,
        testResults: filteredTestResults,
        dateRange: `Last ${dateRange} days`,
    };
    
    const link = createShareLink(reportData);
    if(link){
        setGeneratedLink(`${window.location.origin}${window.location.pathname.replace(/#\/.*$/, '')}#${link}`);
    } else {
        setError("Failed to generate a shareable link. Please try again.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl p-8 max-w-lg w-full">
        <h2 className="text-2xl font-bold mb-4">Share Report</h2>
        {generatedLink ? (
             <div>
                <p className="text-slate-600 mb-2">Your secure, read-only link is ready:</p>
                <input
                    type="text"
                    readOnly
                    value={generatedLink}
                    className="w-full p-2 border rounded bg-slate-100"
                    onFocus={(e) => e.target.select()}
                />
                <p className="text-xs text-slate-500 mt-2">This link is temporary and does not require a login. Share it only with people you trust, like a therapist.</p>
                <div className="mt-6 flex justify-end gap-4">
                    <button onClick={() => setGeneratedLink('')} className="px-4 py-2 bg-slate-200 rounded-md hover:bg-slate-300">Create New Link</button>
                    <button onClick={onClose} className="px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-700">Done</button>
                </div>
            </div>
        ) : (
             <>
                <p className="text-slate-600 mb-6">Generate a secure, read-only link to share your progress with a therapist or counselor. This link will be accessible by anyone who has it.</p>
                
                <div className="space-y-4">
                    <div>
                        <label className="font-semibold text-slate-700">Date Range</label>
                        <select value={dateRange} onChange={e => setDateRange(e.target.value)} className="w-full p-2 border rounded mt-1">
                            <option value="7">Last 7 Days</option>
                            <option value="30">Last 30 Days</option>
                            <option value="90">Last 90 Days</option>
                        </select>
                    </div>
                    <div>
                        <label className="font-semibold text-slate-700">Data to Include</label>
                        <div className="flex items-center mt-2">
                            <input type="checkbox" id="include-journal" checked={includeJournal} onChange={e => setIncludeJournal(e.target.checked)} />
                            <label htmlFor="include-journal" className="ml-2">Journal Entries & Insights</label>
                        </div>
                        <div className="flex items-center mt-1">
                            <input type="checkbox" id="include-tests" checked={includeTests} onChange={e => setIncludeTests(e.target.checked)} />
                            <label htmlFor="include-tests" className="ml-2">Psychology Test Results</label>
                        </div>
                    </div>
                </div>

                {error && <p className="text-red-500 text-sm mt-4">{error}</p>}
                
                <div className="mt-8 flex justify-end gap-4">
                    <button onClick={onClose} className="px-4 py-2 bg-slate-200 rounded-md hover:bg-slate-300">Cancel</button>
                    <button onClick={handleGenerateLink} className="px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-700">Generate Link</button>
                </div>
            </>
        )}
      </div>
    </div>
  );
};


const History = ({ entries, testResults }: HistoryProps) => {
  const [isShareModalOpen, setShareModalOpen] = useState(false);
  const sortedEntries = [...entries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="p-8 w-full h-screen overflow-y-auto">
      <header className="flex justify-between items-start">
        <div>
            <h1 className="text-3xl font-bold text-slate-800">Your Journal History</h1>
            <p className="mt-1 text-slate-600">Review your past entries and insights to see your progress over time.</p>
        </div>
        <button
            onClick={() => setShareModalOpen(true)}
            className="inline-flex items-center px-4 py-2 bg-white border border-slate-300 text-slate-700 font-semibold rounded-lg shadow-sm hover:bg-slate-100 transition-colors duration-200"
        >
            <Share2Icon className="h-4 w-4 mr-2" />
            Share Report
        </button>
      </header>

      <div className="mt-8 space-y-6">
        {sortedEntries.length > 0 ? (
          sortedEntries.map((entry) => (
            <details key={entry.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 open:ring-2 open:ring-sky-200 transition-all">
              <summary className="font-semibold text-slate-700 cursor-pointer">
                Entry from {new Date(entry.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </summary>
              <div className="mt-4 border-t pt-4">
                 <p className="text-slate-600 whitespace-pre-wrap font-serif mb-6 p-4 bg-slate-50 rounded-md">{entry.content}</p>
                 {entry.analysis && <InsightCard analysis={entry.analysis} date={entry.date} />}
              </div>
            </details>
          ))
        ) : (
          <div className="text-center text-slate-500 pt-16">
            <p>You have no journal entries yet.</p>
            <p>Your history will be shown here.</p>
          </div>
        )}
      </div>
      <ShareModal 
        isOpen={isShareModalOpen} 
        onClose={() => setShareModalOpen(false)}
        entries={entries}
        testResults={testResults}
      />
    </div>
  );
};

export default History;