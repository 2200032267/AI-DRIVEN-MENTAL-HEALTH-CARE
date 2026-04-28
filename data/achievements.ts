import React from 'react';
import type { Achievement, JournalEntry, PsychTestResult } from '../types';
import { PenSquareIcon, SparklesIcon, HistoryIcon, BrainCircuitIcon, TrophyIcon } from '../components/icons';

export const achievements: Achievement[] = [
  {
    id: 'first_entry',
    title: 'The First Step',
    description: 'Wrote your first journal entry.',
    icon: React.createElement(PenSquareIcon, { className: 'w-8 h-8' }),
    isUnlocked: (entries) => entries.length >= 1,
  },
  {
    id: 'first_insight',
    title: 'First Insight',
    description: 'Received your first AI analysis.',
    icon: React.createElement(SparklesIcon, { className: 'w-8 h-8' }),
    isUnlocked: (entries) => entries.some(e => e.analysis && e.analysis.keywords[0] !== 'Error'),
  },
   {
    id: 'three_day_streak',
    title: 'Consistent Querent',
    description: 'Maintained a 3-day journaling streak.',
    icon: React.createElement(HistoryIcon, { className: 'w-8 h-8' }),
    isUnlocked: (entries, testResults, streak) => streak >= 3,
  },
  {
    id: 'seven_day_streak',
    title: 'Journaling Habit',
    description: 'Maintained a 7-day journaling streak.',
    icon: React.createElement(HistoryIcon, { className: 'w-8 h-8' }),
    isUnlocked: (entries, testResults, streak) => streak >= 7,
  },
  {
    id: 'first_test',
    title: 'Self-Reflector',
    description: 'Completed your first psychology test.',
    icon: React.createElement(BrainCircuitIcon, { className: 'w-8 h-8' }),
    isUnlocked: (entries, testResults) => testResults.length >= 1,
  },
  {
    id: 'all_achievements',
    title: 'Mindful Master',
    description: 'Unlocked all other achievements.',
    icon: React.createElement(TrophyIcon, { className: 'w-8 h-8' }),
    isUnlocked: (entries, testResults, streak) => {
        const otherAchievements = achievements.filter(a => a.id !== 'all_achievements');
        return otherAchievements.every(a => a.isUnlocked(entries, testResults, streak));
    },
  },
];
