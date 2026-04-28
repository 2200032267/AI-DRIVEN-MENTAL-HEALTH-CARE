import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { generateGuidedExercise } from '../services/geminiService';
import { LightbulbIcon } from '../components/icons';
import Spinner from '../components/Spinner';

const GuidedExercisePage = () => {
    const location = useLocation();
    const [context, setContext] = useState(location.state?.context || 'general well-being');
    const [exerciseScript, setExerciseScript] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    const fetchExercise = async () => {
        setIsLoading(true);
        const script = await generateGuidedExercise(context);
        setExerciseScript(script);
        setIsLoading(false);
    };

    useEffect(() => {
        fetchExercise();
    }, [context]);

    return (
        <div className="p-8 w-full max-w-3xl mx-auto flex flex-col items-center text-center">
            <header className="mb-8">
                <LightbulbIcon className="h-12 w-12 mx-auto text-sky-600 mb-4" />
                <h1 className="text-3xl font-bold text-slate-800">Your Guided Exercise</h1>
                <p className="mt-2 text-slate-600">
                    A short, AI-generated mindfulness session tailored for you.
                </p>
            </header>

            <div className="w-full bg-white p-8 rounded-xl shadow-sm border border-slate-200">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center h-64">
                        <Spinner />
                        <p className="mt-4 text-slate-500">Creating a personalized exercise for you...</p>
                    </div>
                ) : (
                    <div className="flex flex-col items-center">
                        <div className="relative w-40 h-40 mb-8">
                            <div className="absolute inset-0 bg-sky-200 rounded-full animate-pulse" style={{ animationDuration: '6s' }}></div>
                            <div className="absolute inset-0 flex items-center justify-center text-sky-700 font-semibold">
                                <div className="breathing-circle w-20 h-20 bg-sky-400 rounded-full"></div>
                            </div>
                        </div>

                        <div className="text-left space-y-4 text-lg text-slate-700 leading-relaxed">
                            {exerciseScript.split('\n').map((paragraph, index) => (
                                <p key={index}>{paragraph}</p>
                            ))}
                        </div>
                    </div>
                )}
            </div>
             <style>{`
                .breathing-circle {
                    animation: breathe 6s ease-in-out infinite;
                }
                @keyframes breathe {
                    0% { transform: scale(0.8); opacity: 0.7; }
                    50% { transform: scale(1); opacity: 1; }
                    100% { transform: scale(0.8); opacity: 0.7; }
                }
            `}</style>
        </div>
    );
};

export default GuidedExercisePage;
