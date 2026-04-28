import React from 'react';
import { Link } from 'react-router-dom';
import type { PsychTestResult } from '../types';
import { AlertTriangle, Brain, Users, ArrowRight } from 'lucide-react';

const AlertCard = ({ result }: { result: PsychTestResult }) => (
    <div className="relative group">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-600 to-red-600 rounded-3xl blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-pulse-slow"></div>
        <div className="relative bg-slate-900/80 backdrop-blur-lg border border-orange-500/50 rounded-3xl p-6 text-white">
            <div className="flex items-start">
                <AlertTriangle className="h-8 w-8 text-orange-400 flex-shrink-0 mt-1" />
                <div className="ml-4 flex-1">
                    <h2 className="text-xl font-bold text-white">Mental Health Alert</h2>
                    <p className="mt-2 text-orange-200">
                        Your self-assessment on {new Date(result.date).toLocaleDateString()} showed a <span className="font-semibold">{result.level.toLowerCase()} level</span> of {result.testType}.
                    </p>
                    <p className="mt-2 text-sm text-orange-300 italic">"{result.interpretation}"</p>
                    <div className="mt-4 flex flex-col sm:flex-row gap-4">
                        <Link
                            to="/app/psych-test"
                            className="inline-flex items-center justify-center px-4 py-2 bg-orange-500/80 text-white font-semibold rounded-lg shadow-sm hover:bg-orange-500 transition-colors duration-200"
                        >
                            <Brain className="h-4 w-4 mr-2" />
                            Review Test
                        </Link>
                        <Link
                            to="/app/find-professional"
                            className="inline-flex items-center justify-center px-4 py-2 bg-red-600/80 text-white font-semibold rounded-lg shadow-sm hover:bg-red-600 transition-colors duration-200"
                        >
                            <Users className="h-4 w-4 mr-2" />
                            Find a Professional
                            <ArrowRight className="h-4 w-4 ml-2" />
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    </div>
);

export default AlertCard;