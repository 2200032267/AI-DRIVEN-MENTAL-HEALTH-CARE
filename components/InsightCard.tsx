
import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { AnalysisResult } from '../types';
import { SparklesIcon, LightbulbIcon } from './icons';

interface InsightCardProps {
  analysis: AnalysisResult;
  date: string;
}

const moodColors = {
  Positive: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  Neutral: 'bg-slate-100 text-slate-800 border-slate-300',
  Negative: 'bg-rose-100 text-rose-800 border-rose-300',
  Mixed: 'bg-amber-100 text-amber-800 border-amber-300',
};

const InsightCard = ({ analysis, date }: InsightCardProps) => {
  const { mood, summary, keywords, suggestion } = analysis;
  const navigate = useNavigate();

  const showExerciseButton = mood === 'Negative' || mood === 'Mixed';

  const handleExerciseClick = () => {
    navigate('/app/guided-exercise', { state: { context: summary } });
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 w-full">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-lg font-semibold text-slate-800">Your AI Insight</h3>
          <p className="text-sm text-slate-500">{new Date(date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        <div className={`px-3 py-1 text-sm font-medium rounded-full ${moodColors[mood]}`}>
          {mood}
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-200">
        <p className="text-slate-700 italic">"{summary}"</p>
      </div>

      <div className="mt-4">
        <h4 className="text-sm font-semibold text-slate-600 mb-2">Key Themes:</h4>
        <div className="flex flex-wrap gap-2">
          {keywords.map((keyword, index) => (
            <span key={index} className="px-2.5 py-1 text-xs font-medium text-sky-800 bg-sky-100 rounded-full">
              {keyword}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 p-4 bg-sky-50 rounded-lg">
         <div className="flex items-start">
            <SparklesIcon className="h-5 w-5 text-sky-500 flex-shrink-0 mt-0.5" />
            <div className="ml-3">
                <h4 className="text-sm font-semibold text-sky-800">A Thought to Consider:</h4>
                <p className="text-sm text-sky-700 mt-1">{suggestion}</p>
            </div>
         </div>
      </div>
       {showExerciseButton && (
        <div className="mt-4 pt-4 border-t border-dashed">
            <button
                onClick={handleExerciseClick}
                className="w-full inline-flex items-center justify-center px-4 py-2 bg-amber-100 text-amber-800 font-semibold rounded-lg hover:bg-amber-200 transition-colors duration-200"
            >
                <LightbulbIcon className="h-5 w-5 mr-2" />
                Try a Guided Exercise for This Feeling
            </button>
        </div>
      )}
    </div>
  );
};

export default InsightCard;