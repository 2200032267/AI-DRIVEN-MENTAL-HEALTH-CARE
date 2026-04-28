import React from 'react';
import { TrophyIcon } from '../components/icons';
import { achievements } from '../data/achievements';
import type { JournalEntry, PsychTestResult } from '../types';

interface AchievementsPageProps {
  entries: JournalEntry[];
  testResults: PsychTestResult[];
  streak: number;
}

const AchievementsPage = ({ entries, testResults, streak }: AchievementsPageProps) => {
    
    const unlockedAchievements = achievements.filter(a => a.isUnlocked(entries, testResults, streak));
    const unlockedIds = new Set(unlockedAchievements.map(a => a.id));

  return (
    <div className="p-8 w-full h-screen overflow-y-auto">
      <header className="mb-8">
        <div className="flex items-center mb-4">
            <TrophyIcon className="h-10 w-10 text-sky-600" />
            <h1 className="ml-4 text-3xl font-bold text-slate-800">Your Achievements</h1>
        </div>
        <p className="mt-1 text-slate-600 max-w-3xl">
          Celebrate your progress! Here are the milestones you've reached on your wellness journey.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {achievements.map((ach) => {
            const isUnlocked = unlockedIds.has(ach.id);
            return (
                 <div key={ach.id} className={`p-6 rounded-xl border-2 transition-all duration-300 ${isUnlocked ? 'bg-white border-amber-400 shadow-md' : 'bg-slate-100 border-slate-200'}`}>
                    <div className="flex items-center">
                        <div className={`p-3 rounded-full ${isUnlocked ? 'text-amber-500 bg-amber-100' : 'text-slate-500 bg-slate-200'}`}>
                            {ach.icon}
                        </div>
                        <div className="ml-4">
                            <h3 className={`text-lg font-bold ${isUnlocked ? 'text-slate-800' : 'text-slate-600'}`}>
                                {ach.title}
                            </h3>
                            <p className={`text-sm ${isUnlocked ? 'text-slate-600' : 'text-slate-500'}`}>
                                {ach.description}
                            </p>
                        </div>
                    </div>
                </div>
            )
        })}
      </div>
    </div>
  );
};

export default AchievementsPage;
