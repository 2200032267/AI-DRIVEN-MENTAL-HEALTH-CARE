import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Dashboard from '../components/Dashboard';
import Journal from '../components/Journal';
import History from '../components/History';
import VideoAnalysisPage from './VideoAnalysisPage';
import PsychTestPage from './PsychTestPage';
import FindPsychologistPage from './FindPsychologistPage';
import ChatPage from './ChatPage';
import TrendsPage from './TrendsPage';
import GuidedExercisePage from './GuidedExercisePage';
import AchievementsPage from './AchievementsPage';
import ModelRecommendationPage from './ModelRecommendationPage';
import type { JournalEntry, PsychTestResult } from '../types';
import { calculateStreak } from '../utils/gamification';
import { generateWeeklyGoal } from '../services/geminiService';
import { getCurrentUserData, addJournalEntry, addPsychTestResult, getCurrentUserAccount } from '../services/userService';
import Spinner from '../components/Spinner';

const AppLayout = () => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [testResults, setTestResults] = useState<PsychTestResult[]>([]);
  const [points, setPoints] = useState(0);
  const [userName, setUserName] = useState('');
  const [weeklyGoal, setWeeklyGoal] = useState<string | null>(null);
  const [isGoalLoading, setIsGoalLoading] = useState(false);
  const [isDataLoading, setIsDataLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setIsDataLoading(true);
      const userAccount = await getCurrentUserAccount();
      const userData = await getCurrentUserData();
      if (userData) {
        setEntries(userData.entries);
        setTestResults(userData.testResults);
        setPoints(userData.points || 0);
      }
      if (userAccount) {
        setUserName(userAccount.name);
      }
      setIsDataLoading(false);
    };
    loadData();
  }, []);

  const addEntry = useCallback(async (entry: JournalEntry) => {
    const newUserData = await addJournalEntry(entry);
    if (newUserData) {
      setEntries(newUserData.entries);
      setPoints(newUserData.points);
    }
  }, []);

  const addTestResult = useCallback(async (result: PsychTestResult) => {
    const newUserData = await addPsychTestResult(result);
    if (newUserData) {
      setTestResults(newUserData.testResults);
      setPoints(newUserData.points);
    }
  }, []);

  const streak = useMemo(() => calculateStreak(entries), [entries]);

  const handleGenerateGoal = useCallback(async () => {
    setIsGoalLoading(true);
    const keywords = entries.flatMap(e => e.analysis?.keywords || []).slice(-10);
    const uniqueKeywords = [...new Set(keywords)];
    const goal = await generateWeeklyGoal(uniqueKeywords);
    setWeeklyGoal(goal);
    setIsGoalLoading(false);
  }, [entries]);

  if (isDataLoading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <Spinner />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen font-sans text-slate-800 bg-slate-50">
      <Sidebar />
      <main className="flex-1 flex justify-center">
        <Routes>
          <Route
            index
            element={
              <Dashboard
                userName={userName}
                entries={entries}
                testResults={testResults}
                streak={streak}
                weeklyGoal={weeklyGoal}
                onGenerateGoal={handleGenerateGoal}
                isGoalLoading={isGoalLoading}
                points={points}
              />
            }
          />
          <Route path="journal" element={<Journal addEntry={addEntry} />} />
          <Route path="history" element={<History entries={entries} testResults={testResults} />} />
          <Route path="trends" element={<TrendsPage entries={entries} />} />
          <Route path="guided-exercise" element={<GuidedExercisePage />} />
          <Route path="achievements" element={<AchievementsPage entries={entries} testResults={testResults} streak={streak} />} />
          <Route path="psych-test" element={<PsychTestPage addTestResult={addTestResult} />} />
          <Route path="find-professional" element={<FindPsychologistPage />} />
          <Route path="chat/:psychologistId" element={<ChatPage />} />
          <Route path="video-analysis" element={<VideoAnalysisPage />} />
          <Route path="model-recommendation" element={<ModelRecommendationPage />} />
          <Route path="*" element={<Navigate to="/app" replace />} />
        </Routes>
      </main>
    </div>
  );
};

export default AppLayout;
