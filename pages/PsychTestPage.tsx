
import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { generateTestQuestions, getTestInterpretation } from '../services/geminiService';
import type { PsychTestResult, GeneratedQuestion } from '../types';
import Spinner from '../components/Spinner';
import { Brain, AlertTriangle, RefreshCw, BarChartHorizontal, Users, ShieldCheck, Stethoscope, Wind } from 'lucide-react';

interface PsychTestPageProps {
  addTestResult: (result: PsychTestResult) => void;
}

const testTypes = [
  { id: 'anxiety', name: 'Anxiety Check-in', icon: <Wind className="w-8 h-8"/>, description: 'Assess feelings of nervousness, worry, and being on edge.' },
  { id: 'depression', name: 'Depression Screener', icon: <Stethoscope className="w-8 h-8"/>, description: 'Check for symptoms like low mood and loss of interest.' },
  { id: 'stress', name: 'Stress Assessment', icon: <ShieldCheck className="w-8 h-8"/>, description: 'Evaluate your current stress levels and their impact.' },
];

const options = [
  { text: "Not at all", value: 0 },
  { text: "Several days", value: 1 },
  { text: "More than half the days", value: 2 },
  { text: "Nearly every day", value: 3 }
];

const resultStyles = {
    Minimal: 'bg-emerald-50 border-emerald-300 text-emerald-800',
    Mild: 'bg-yellow-50 border-yellow-300 text-yellow-800',
    Moderate: 'bg-orange-50 border-orange-300 text-orange-800',
    Severe: 'bg-rose-50 border-rose-300 text-rose-800',
};

const PsychTestPage = ({ addTestResult }: PsychTestPageProps) => {
  const [step, setStep] = useState<'selection' | 'testing' | 'loading' | 'result' | 'error'>('selection');
  const [testTopic, setTestTopic] = useState('');
  const [questions, setQuestions] = useState<GeneratedQuestion[]>([]);
  const [answers, setAnswers] = useState<Array<number | null>>([]);
  const [result, setResult] = useState<PsychTestResult | null>(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleTestSelection = useCallback(async (topic: string) => {
    setStep('loading');
    setTestTopic(topic);
    const fetchedQuestions = await generateTestQuestions(topic);
    if (fetchedQuestions && fetchedQuestions.length > 0) {
      setQuestions(fetchedQuestions);
      setAnswers(Array(fetchedQuestions.length).fill(null));
      setStep('testing');
    } else {
      setError('Could not load the test questions. Please try again later.');
      setStep('error');
    }
  }, []);

  const handleAnswerChange = (questionIndex: number, value: number) => {
    const newAnswers = [...answers];
    newAnswers[questionIndex] = value;
    setAnswers(newAnswers);
  };

  const handleSubmit = useCallback(async () => {
    setStep('loading');
    const score = answers.reduce((acc, curr) => acc + (curr ?? 0), 0);
    const maxScore = questions.length * (options.length - 1);
    
    const interpretationResult = await getTestInterpretation(testTopic, score, maxScore);

    if (interpretationResult) {
      const newResult: PsychTestResult = {
        id: new Date().toISOString(),
        date: new Date().toISOString(),
        testType: testTopic,
        score,
        ...interpretationResult,
      };
      setResult(newResult);
      addTestResult(newResult);
      setStep('result');
    } else {
      setError('Could not analyze your results. Please try again later.');
      setStep('error');
    }
  }, [answers, questions, testTopic, addTestResult, navigate]);

  const resetTest = () => {
    setStep('selection');
    setQuestions([]);
    setAnswers([]);
    setResult(null);
    setError('');
  };

  const isComplete = answers.every(answer => answer !== null);

  const renderContent = () => {
    switch (step) {
      case 'loading':
        return (
          <div className="flex flex-col items-center justify-center h-96">
            <Spinner />
            <p className="mt-4 text-slate-500">Preparing your assessment...</p>
          </div>
        );
      
      case 'error':
        return (
            <div className="text-center bg-rose-50 p-8 rounded-lg">
                <AlertTriangle className="h-12 w-12 mx-auto text-rose-500 mb-4" />
                <h2 className="text-xl font-bold text-rose-800">An Error Occurred</h2>
                <p className="mt-2 text-rose-700">{error}</p>
                <button onClick={resetTest} className="mt-6 inline-flex items-center justify-center px-6 py-3 bg-slate-600 text-white font-semibold rounded-lg shadow-md hover:bg-slate-700 transition-all duration-200">
                    <RefreshCw className="h-5 w-5 mr-2" />
                    Try Again
                </button>
            </div>
        );

      case 'selection':
        return (
          <>
            <header className="text-center mb-8">
              <Brain className="h-12 w-12 mx-auto text-sky-600 mb-4"/>
              <h1 className="text-3xl font-bold text-slate-800">Psychology Self-Assessments</h1>
              <p className="mt-2 text-slate-600 max-w-2xl mx-auto">Choose a test to gain insight into your current emotional state. These are screening tools, not diagnostic instruments.</p>
            </header>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testTypes.map((test) => (
                <button
                  key={test.id}
                  onClick={() => handleTestSelection(test.name)}
                  className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 text-center hover:shadow-md hover:border-sky-400 transition-all flex flex-col items-center"
                >
                  <div className="text-sky-600">{test.icon}</div>
                  <h2 className="font-bold text-lg mt-4 text-slate-800">{test.name}</h2>
                  <p className="text-sm text-slate-500 mt-2 flex-grow">{test.description}</p>
                </button>
              ))}
            </div>
          </>
        );

      case 'testing':
        return (
          <>
            <header className="text-center mb-8">
                <h1 className="text-3xl font-bold text-slate-800">{testTopic}</h1>
                <p className="mt-2 text-slate-600">Over the last 2 weeks, how often have you been bothered by the following problems?</p>
            </header>
            <div className="space-y-8">
              {questions.map((q, qIndex) => (
                <div key={qIndex} className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                  <p className="font-semibold text-slate-800 mb-4">{qIndex + 1}. {q.question_text}</p>
                  <div className="flex flex-col sm:flex-row justify-between space-y-2 sm:space-y-0 sm:space-x-2">
                    {options.map((opt, oIndex) => (
                      <label key={oIndex} className={`flex-1 p-3 rounded-md text-center cursor-pointer transition-all duration-200 border-2 ${answers[qIndex] === opt.value ? 'bg-sky-100 border-sky-500 text-sky-800 font-semibold' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}`}>
                        <input type="radio" name={`question-${qIndex}`} value={opt.value} checked={answers[qIndex] === opt.value} onChange={() => handleAnswerChange(qIndex, opt.value)} className="sr-only"/>
                        {opt.text}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8 text-center">
                <button onClick={handleSubmit} disabled={!isComplete} className="inline-flex items-center justify-center px-8 py-4 bg-sky-600 text-white font-semibold rounded-lg shadow-md hover:bg-sky-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all duration-200 w-64">
                  See My Results
                </button>
            </div>
          </>
        );
      
      case 'result':
        if (!result) return null; // Should not happen
        const showRecommendation = result.level === 'Moderate' || result.level === 'Severe';
        return (
            <>
                <header className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-slate-800">Your Results for {result.testType}</h1>
                </header>
                <div className={`w-full p-8 rounded-xl border ${resultStyles[result.level]}`}>
                    <div className="flex justify-between items-center flex-wrap gap-2">
                        <h2 className="text-2xl font-bold">{result.level} Level</h2>
                        <div className="text-3xl font-bold">Score: {result.score} / {questions.length * (options.length - 1)}</div>
                    </div>
                    <p className="mt-4 text-lg">{result.interpretation}</p>
                    { showRecommendation &&
                        <div className="mt-6 p-4 bg-white/60 rounded-lg flex items-start">
                            <AlertTriangle className="h-6 w-6 text-rose-500 flex-shrink-0 mt-1"/>
                            <div className="ml-3">
                                <h4 className="font-semibold">Important Note</h4>
                                <p className="text-sm">These results may indicate significant distress. Seeking professional advice is a proactive and courageous step for your well-being.</p>
                            </div>
                        </div>
                    }
                </div>
                <div className="mt-8 flex flex-col sm:flex-row flex-wrap justify-center gap-4">
                    {showRecommendation && (
                        <button onClick={() => navigate('/app/find-professional')} className="inline-flex items-center justify-center px-6 py-3 bg-orange-500 text-white font-semibold rounded-lg shadow-md hover:bg-orange-600 transition-all duration-200">
                            <Users className="h-5 w-5 mr-2" />
                            Connect with a Professional
                        </button>
                    )}
                    <button onClick={resetTest} className="inline-flex items-center justify-center px-6 py-3 bg-slate-600 text-white font-semibold rounded-lg shadow-md hover:bg-slate-700 transition-all duration-200">
                        <RefreshCw className="h-5 w-5 mr-2" />
                        Take Another Test
                    </button>
                    <button onClick={() => navigate('/app')} className="inline-flex items-center justify-center px-6 py-3 bg-sky-600 text-white font-semibold rounded-lg shadow-md hover:bg-sky-700 transition-all duration-200">
                        <BarChartHorizontal className="h-5 w-5 mr-2" />
                        Back to Dashboard
                    </button>
                </div>
            </>
        );

      default:
        return null;
    }
  };

  return (
    <div className="p-8 w-full max-w-4xl mx-auto">
      {renderContent()}
    </div>
  );
};

export default PsychTestPage;
