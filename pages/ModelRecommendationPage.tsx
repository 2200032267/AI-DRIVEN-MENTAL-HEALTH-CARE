import React, { useState } from 'react';
import { Upload, FileSpreadsheet, Sparkles, AlertTriangle } from 'lucide-react';
import { analyzeCsvWithModel, type MLRecommendationResult } from '../services/mlRecommendationService';
import Spinner from '../components/Spinner';

const requiredColumns = [
  'heart_rate', 'hrv', 'spo2', 'steps', 'activity_level', 'sleep_hours', 'sleep_quality', 'body_temperature',
  'text_sentiment', 'emotion_score', 'voice_stress', 'social_interaction_level', 'facial_emotion_score', 'speech_rate',
  'screen_time', 'diet_score', 'hydration_level', 'environmental_context',
  'age', 'chronic_condition', 'user_feedback', 'explicit_feedback', 'health_improvement_score'
];

const manualGroups: { title: string; fields: string[] }[] = [
  {
    title: 'Physiological',
    fields: ['heart_rate', 'hrv', 'spo2', 'steps', 'activity_level', 'sleep_hours', 'sleep_quality', 'body_temperature'],
  },
  {
    title: 'Behavioral & Lifestyle',
    fields: [
      'text_sentiment',
      'emotion_score',
      'voice_stress',
      'social_interaction_level',
      'facial_emotion_score',
      'speech_rate',
      'screen_time',
      'diet_score',
      'hydration_level',
      'environmental_context',
    ],
  },
  {
    title: 'Medical & Feedback',
    fields: ['age', 'chronic_condition', 'user_feedback', 'explicit_feedback', 'health_improvement_score'],
  },
];

const createDefaultManualValues = (): Record<string, string> =>
  requiredColumns.reduce<Record<string, string>>((acc, column) => {
    acc[column] = '0';
    return acc;
  }, {});

const parseCsvHeaders = (text: string): string[] => {
  const firstLine = text.split(/\r?\n/).find((line) => line.trim().length > 0) || '';
  return firstLine.split(',').map((h) => h.trim());
};

const ModelRecommendationPage = () => {
  const [inputMode, setInputMode] = useState<'csv' | 'manual'>('csv');
  const [file, setFile] = useState<File | null>(null);
  const [manualValues, setManualValues] = useState<Record<string, string>>(createDefaultManualValues());
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<MLRecommendationResult | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] || null;
    setResult(null);
    setError(null);

    if (!selected) {
      setFile(null);
      return;
    }

    if (!selected.name.toLowerCase().endsWith('.csv')) {
      setError('Please upload a CSV file.');
      setFile(null);
      return;
    }

    setFile(selected);
  };

  const handleAnalyze = async () => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      let uploadFile: File;

      if (inputMode === 'csv') {
        if (!file) {
          throw new Error('Please upload a CSV file first.');
        }

        setStatusMessage('Validating CSV format...');
        const text = await file.text();
        const rows = text.split(/\r?\n/).filter((line) => line.trim().length > 0);
        if (rows.length < 11) {
          throw new Error('CSV must contain at least 10 data rows plus headers.');
        }

        const headers = parseCsvHeaders(text);
        const missing = requiredColumns.filter((column) => !headers.includes(column));
        if (missing.length > 0) {
          throw new Error(`CSV is missing required columns: ${missing.join(', ')}`);
        }

        uploadFile = file;
      } else {
        setStatusMessage('Preparing manual values for model inference...');

        const row = requiredColumns
          .map((column) => {
            const raw = manualValues[column]?.trim();
            if (!raw || Number.isNaN(Number(raw))) {
              return '0';
            }
            return String(Number(raw));
          })
          .join(',');

        // Backend requires at least 10 time-step rows for physiological sequence.
        const csvText = [requiredColumns.join(','), ...Array.from({ length: 10 }, () => row)].join('\n');
        uploadFile = new File([csvText], 'manual_input.csv', { type: 'text/csv' });
      }

      setStatusMessage('Running model inference...');
      const response = await analyzeCsvWithModel(uploadFile);
      setResult(response);
      setStatusMessage('Analysis completed successfully.');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unexpected error during analysis.';
      setError(message);
      setStatusMessage(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-8 w-full flex flex-col items-center">
      <div className="w-full max-w-4xl">
        <header className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-200">Recommendation</h1>
          <p className="mt-2 text-slate-400">
            Get final recommendation by uploading CSV data or manually entering values in grouped categories.
          </p>
        </header>

        <div className="mb-6 bg-slate-800/70 rounded-xl border border-slate-700 p-3 flex gap-2">
          <button
            onClick={() => {
              setInputMode('csv');
              setError(null);
              setStatusMessage(null);
              setResult(null);
            }}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              inputMode === 'csv' ? 'bg-sky-600 text-white' : 'bg-slate-700 text-slate-200 hover:bg-slate-600'
            }`}
          >
            Upload CSV
          </button>
          <button
            onClick={() => {
              setInputMode('manual');
              setError(null);
              setStatusMessage(null);
              setResult(null);
            }}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              inputMode === 'manual' ? 'bg-sky-600 text-white' : 'bg-slate-700 text-slate-200 hover:bg-slate-600'
            }`}
          >
            Manual Entry
          </button>
        </div>

        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <div className="flex items-center gap-3 mb-4">
            <FileSpreadsheet className="w-6 h-6 text-sky-400" />
            <h2 className="text-xl text-slate-100 font-semibold">
              {inputMode === 'csv' ? 'Upload Dataset' : 'Manual Input'}
            </h2>
          </div>

          {inputMode === 'csv' ? (
            <>
              <label className="flex flex-col items-center justify-center w-full border-2 border-dashed border-slate-600 rounded-lg p-8 cursor-pointer hover:border-sky-500 transition-colors">
                <Upload className="w-8 h-8 text-slate-400" />
                <span className="mt-3 text-slate-300 font-medium">Choose CSV file</span>
                <span className="text-xs text-slate-500 mt-1">Minimum 10 rows required</span>
                <input type="file" accept=".csv" className="hidden" onChange={handleFileChange} />
              </label>

              {file && (
                <div className="mt-4 text-sm text-emerald-300 bg-emerald-950/30 border border-emerald-800 rounded-md px-3 py-2">
                  Selected: {file.name}
                </div>
              )}
            </>
          ) : (
            <>
              <p className="text-sm text-slate-400 mb-4">
                Enter values for each attribute. Use <span className="font-semibold text-slate-200">0</span> for unknown values.
              </p>
              <div className="space-y-5 max-h-[28rem] overflow-y-auto pr-1">
                {manualGroups.map((group) => (
                  <div key={group.title} className="bg-slate-900/40 border border-slate-700 rounded-lg p-4">
                    <h3 className="text-slate-200 font-semibold mb-3">{group.title}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {group.fields.map((field) => (
                        <label key={field} className="flex flex-col gap-1">
                          <span className="text-xs text-slate-400">{field}</span>
                          <input
                            type="number"
                            step="any"
                            value={manualValues[field] ?? '0'}
                            onChange={(event) => {
                              const value = event.target.value;
                              setManualValues((prev) => ({ ...prev, [field]: value }));
                            }}
                            className="bg-slate-800 border border-slate-600 rounded-md px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {error && (
            <div className="mt-4 text-sm text-red-300 bg-red-950/30 border border-red-800 rounded-md px-3 py-2 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 mt-0.5" />
              <div>
                <p>{error}</p>
                {error.toLowerCase().includes('backend') && (
                  <p className="text-xs text-red-200 mt-1">
                    Run: cd ml_backend then uvicorn main:app --reload --port 8000
                  </p>
                )}
              </div>
            </div>
          )}

          {statusMessage && !error && (
            <div className="mt-4 text-sm text-sky-200 bg-sky-950/30 border border-sky-800 rounded-md px-3 py-2">
              {statusMessage}
            </div>
          )}

          <button
            onClick={handleAnalyze}
            disabled={isLoading || (inputMode === 'csv' && !file)}
            className="mt-6 bg-sky-600 hover:bg-sky-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-full flex items-center gap-2"
          >
            {isLoading ? <Spinner size="6" /> : <Sparkles className="w-5 h-5" />}
            {isLoading ? 'Analyzing...' : 'Analyze with Models'}
          </button>
        </div>

        {result && (
          <div className="mt-8 p-6 bg-slate-800/50 rounded-xl border border-slate-700">
            <h3 className="text-lg font-semibold text-purple-300 mb-3">Final Recommendation</h3>
            <p className="text-slate-200 text-xl font-bold">{result.recommendation}</p>
            <p className="text-slate-400 mt-1">Action ID: {result.actionId} | Confidence: {result.confidence}</p>

            <div className="mt-5 grid md:grid-cols-2 gap-4">
              <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-4">
                <h4 className="text-slate-200 font-semibold mb-2">Physiological Interpretation</h4>
                {result.physiologicalIssues.length > 0 ? (
                  <ul className="text-slate-300 text-sm list-disc pl-5 space-y-1">
                    {result.physiologicalIssues.map((issue) => (
                      <li key={issue}>{issue}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-slate-400 text-sm">No major physiological concerns detected.</p>
                )}
              </div>

              <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-4">
                <h4 className="text-slate-200 font-semibold mb-2">Behavioral Interpretation</h4>
                {result.behavioralIssues.length > 0 ? (
                  <ul className="text-slate-300 text-sm list-disc pl-5 space-y-1">
                    {result.behavioralIssues.map((issue) => (
                      <li key={issue}>{issue}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-slate-400 text-sm">Behavioral patterns appear stable.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ModelRecommendationPage;
