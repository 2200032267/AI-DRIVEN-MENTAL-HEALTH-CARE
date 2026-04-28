import React, { useMemo, useState } from 'react';
import { ResponsiveContainer, LineChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Line, BarChart, Bar } from 'recharts';
import type { JournalEntry } from '../types';
import { generateMonthlyReport } from '../services/geminiService';
import Spinner from '../components/Spinner';
import { TrendingUpIcon, SparklesIcon } from '../components/icons';

const moodToValue = (mood: string) => {
    switch (mood) {
        case 'Positive': return 3;
        case 'Mixed': return 2;
        case 'Neutral': return 1;
        case 'Negative': return 0;
        default: return 1;
    }
};

const valueToMood = (value: number) => {
    switch (value) {
        case 3: return 'Positive';
        case 2: return 'Mixed';
        case 1: return 'Neutral';
        case 0: return 'Negative';
        default: return 'N/A';
    }
}

const TrendsPage = ({ entries }: { entries: JournalEntry[] }) => {
    const [report, setReport] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const moodData = useMemo(() => {
        return entries
            .filter(e => e.analysis && e.analysis.keywords[0] !== 'Error')
            .map(e => ({
                date: new Date(e.date).toLocaleDateString('en-CA'),
                moodValue: moodToValue(e.analysis!.mood),
            }))
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    }, [entries]);

    const keywordData = useMemo(() => {
        const counts: { [key: string]: number } = {};
        entries.forEach(entry => {
            entry.analysis?.keywords.forEach(kw => {
                if(kw !== 'Error') {
                   counts[kw] = (counts[kw] || 0) + 1;
                }
            });
        });
        return Object.entries(counts)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10);
    }, [entries]);

    const handleGenerateReport = async () => {
        setIsLoading(true);
        setReport(null);
        const generatedReport = await generateMonthlyReport(entries);
        setReport(generatedReport);
        setIsLoading(false);
    };

    return (
        <div className="p-8 w-full h-screen overflow-y-auto">
            <header className="mb-8">
                <div className="flex items-center mb-4">
                    <TrendingUpIcon className="h-10 w-10 text-sky-600" />
                    <h1 className="ml-4 text-3xl font-bold text-slate-800">Trends & Reports</h1>
                </div>
                <p className="mt-1 text-slate-600 max-w-3xl">
                    Visualize your wellness journey to discover patterns and reflect on your progress.
                </p>
            </header>

            {entries.length > 2 ? (
                <div className="space-y-12">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                        <h2 className="text-xl font-semibold text-slate-700 mb-4">Mood Over Time</h2>
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={moodData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis domain={[0, 3]} tickFormatter={valueToMood} />
                                <Tooltip formatter={(value) => valueToMood(value as number)} />
                                <Legend />
                                <Line type="monotone" dataKey="moodValue" name="Mood" stroke="#0ea5e9" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 8 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                        <h2 className="text-xl font-semibold text-slate-700 mb-4">Top Keyword Frequency</h2>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={keywordData} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis type="number" />
                                <YAxis dataKey="name" type="category" width={120} />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="count" name="Frequency" fill="#0ea5e9" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                        <h2 className="text-xl font-semibold text-slate-700 mb-4">AI Monthly Wellness Report</h2>
                        <p className="text-slate-600 mb-4">Get a narrative summary of your last 30 days of entries.</p>
                        <button onClick={handleGenerateReport} disabled={isLoading} className="inline-flex items-center px-6 py-3 bg-sky-600 text-white font-semibold rounded-lg shadow-md hover:bg-sky-700 disabled:bg-slate-400 transition-colors">
                            <SparklesIcon className="h-5 w-5 mr-2" />
                            {isLoading ? "Generating Your Report..." : "Generate Monthly Report"}
                        </button>
                        {isLoading && <div className="mt-4 flex justify-center"><Spinner /></div>}
                        {report && (
                            <div className="mt-6 p-4 bg-slate-50 rounded-lg border prose prose-slate max-w-none" dangerouslySetInnerHTML={{ __html: report.replace(/\n/g, '<br />') }}></div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="text-center text-slate-500 pt-16">
                    <p>You need at least 3 journal entries to see your trends.</p>
                    <p>Keep journaling to unlock your personal insights!</p>
                </div>
            )}
        </div>
    );
};

export default TrendsPage;
