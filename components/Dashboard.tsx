


import React from 'react';
import { Link } from 'react-router-dom';
import type { JournalEntry, PsychTestResult } from '../types';
import InsightCard from './InsightCard';
import { PenSquareIcon, TargetIcon } from './icons';
import { Flame, TrendingUp, Star } from 'lucide-react';
import AlertCard from './AlertCard';

interface DashboardProps {
  userName: string;
  entries: JournalEntry[];
  testResults: PsychTestResult[];
  streak: number;
  weeklyGoal: string | null;
  onGenerateGoal: () => void;
  isGoalLoading: boolean;
  points: number;
}

const Dashboard = ({ userName, entries, testResults, streak, weeklyGoal, onGenerateGoal, isGoalLoading, points }: DashboardProps) => {
  const latestEntry = entries.length > 0 ? entries[entries.length - 1] : null;
  const latestTestResult = testResults.length > 0 ? testResults[testResults.length - 1] : null;
  const showAlert = latestTestResult && (latestTestResult.level === 'Moderate' || latestTestResult.level === 'Severe');

  return (
    <div className="p-8 w-full">
      <header className="flex justify-between items-start">
        <div>
            <h1 className="text-3xl font-bold text-slate-800">Good morning, {userName}!</h1>
            <p className="mt-1 text-slate-600">Welcome back. Ready to reflect on your day?</p>
        </div>
        {streak > 0 && (
            <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-full shadow-sm border border-slate-200">
                <Flame className="w-6 h-6 text-orange-500" />
                <span className="text-xl font-bold text-slate-700">{streak}</span>
                <span className="text-slate-600">day streak!</span>
            </div>
        )}
      </header>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
            {showAlert && latestTestResult && <AlertCard result={latestTestResult} />}

            {latestEntry && latestEntry.analysis ? (
              <div>
                <h2 className="text-xl font-semibold text-slate-700 mb-4">Your Latest Insight</h2>
                <InsightCard analysis={latestEntry.analysis} date={latestEntry.date} />
              </div>
            ) : (
              <div className="text-center bg-white p-12 rounded-xl shadow-sm border border-slate-200 h-full flex flex-col justify-center">
                <h2 className="text-xl font-semibold text-slate-700">No entries yet</h2>
                <p className="mt-2 text-slate-500">Your AI-powered insights will appear here once you create your first journal entry.</p>
                <Link
                  to="/app/journal"
                  className="mt-6 inline-flex items-center px-6 py-3 bg-sky-600 text-white font-semibold rounded-lg shadow-md hover:bg-sky-700 transition-colors duration-200 self-center"
                >
                  <PenSquareIcon className="h-5 w-5 mr-2" />
                  Write Your First Entry
                </Link>
              </div>
            )}
        </div>
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <div className="flex items-center">
                    <Star className="h-6 w-6 text-amber-500" />
                    <h3 className="ml-3 text-lg font-semibold text-slate-800">Wellness Points</h3>
                </div>
                <div className="mt-4 text-center">
                    <p className="text-4xl font-bold text-slate-700">{points}</p>
                    <p className="text-sm text-slate-500 mt-1">points earned</p>
                </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                 <div className="flex items-center">
                    <TargetIcon className="h-6 w-6 text-indigo-500" />
                    <h3 className="ml-3 text-lg font-semibold text-slate-800">Your Weekly Goal</h3>
                </div>
                <div className="mt-4 h-24 flex items-center justify-center">
                    {weeklyGoal ? (
                        <p className="text-slate-700 text-center italic">"{weeklyGoal}"</p>
                    ) : (
                         <button 
                            onClick={onGenerateGoal}
                            disabled={isGoalLoading}
                            className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition-colors duration-200 disabled:bg-slate-400"
                        >
                            {isGoalLoading ? "Generating..." : "Get a Goal for this Week"}
                        </button>
                    )}
                </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <div className="flex items-center">
                    <TrendingUp className="h-6 w-6 text-emerald-500" />
                    <h3 className="ml-3 text-lg font-semibold text-slate-800">Track Your Progress</h3>
                </div>
                <p className="mt-2 text-slate-600">Visualize your mood trends and discover patterns over time.</p>
                 <Link
                    to="/app/trends"
                    className="mt-4 inline-flex items-center justify-center w-full px-4 py-2 bg-emerald-500 text-white font-semibold rounded-lg shadow-sm hover:bg-emerald-600 transition-colors duration-200"
                >
                    View Trends & Reports
                </Link>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;