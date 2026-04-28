import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { User, JournalEntry, PsychTestResult } from '../types';
import { getCurrentUserAccount, getCurrentUserData, logout } from '../services/userService';
import { generateWellnessBriefing, generateWeeklyGoal } from '../services/geminiService';
import { achievements } from '../data/achievements';
import Spinner from '../components/Spinner';
import AlertCard from '../components/AlertCard';
import { BrainCircuitIcon } from '../components/icons';
import { LayoutDashboard, LogOut, CalendarDays, Award, Video, Sparkles, PenSquare, ArrowRight, Brain, Heart, Lightbulb, Target, Star } from 'lucide-react';

const GlassCard = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => (
    <div className={`relative bg-slate-800/40 backdrop-blur-lg border border-purple-500/20 rounded-3xl p-6 hover:border-purple-500/60 transition-all duration-500 group ${className}`}>
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl -z-10"></div>
        <div className="relative z-10 h-full flex flex-col">
            {children}
        </div>
    </div>
);

const WellnessScoreCard = ({ score }: { score: number }) => {
    const circumference = 2 * Math.PI * 45;
    const offset = circumference - (score / 100) * circumference;

    let colorClass = 'text-emerald-400';
    if (score < 75) colorClass = 'text-amber-400';
    if (score < 50) colorClass = 'text-orange-400';
    if (score < 25) colorClass = 'text-red-400';
    
    return (
        <GlassCard>
            <div className="flex items-center mb-4">
                <Brain className="w-5 h-5 text-purple-400"/>
                <h3 className="ml-3 text-lg font-bold">Wellness Score</h3>
            </div>
            <div className="flex-grow flex items-center justify-center">
                <div className="relative w-36 h-36">
                    <svg className="w-full h-full" viewBox="0 0 100 100">
                        <circle className="text-slate-700" strokeWidth="8" stroke="currentColor" fill="transparent" r="45" cx="50" cy="50" />
                        <circle
                            className={colorClass}
                            strokeWidth="8"
                            strokeDasharray={circumference}
                            strokeDashoffset={offset}
                            strokeLinecap="round"
                            stroke="currentColor"
                            fill="transparent"
                            r="45"
                            cx="50"
                            cy="50"
                            style={{ transition: 'stroke-dashoffset 0.8s ease-out' }}
                            transform="rotate(-90 50 50)"
                        />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-4xl font-bold">{Math.round(score)}</span>
                </div>
            </div>
        </GlassCard>
    );
};

const DailyBriefingCard = ({ briefing, isLoading, name }: { briefing: string, isLoading: boolean, name: string }) => (
    <div className="relative bg-gradient-to-br from-slate-800/40 to-slate-900/60 backdrop-blur-lg border border-purple-500/20 rounded-3xl p-8 group overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-purple-500/20 to-pink-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-2xl -z-10"></div>
        <h1 className="text-4xl font-bold mb-4">Welcome back, <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">{name}!</span></h1>
        <div className="mt-3 text-purple-200 text-lg min-h-[3rem] flex items-center">
            {isLoading ? <Spinner size="6"/> : <p className="flex items-start"><Sparkles className="w-5 h-5 mr-3 mt-1 flex-shrink-0 text-purple-400"/> "{briefing}"</p>}
        </div>
    </div>
);


const MoodCalendar = ({ entries }: { entries: JournalEntry[]}) => {
    const moodByDate = useMemo(() => {
        const map = new Map<string, string>();
        entries.forEach(entry => {
            const date = new Date(entry.date).toISOString().split('T')[0];
            if (entry.analysis && entry.analysis.mood !== 'Neutral') {
                 map.set(date, entry.analysis.mood);
            }
        });
        return map;
    }, [entries]);

    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const firstDayOfMonth = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    const moodColors: { [key: string]: string } = {
        Positive: 'bg-emerald-500/80 hover:bg-emerald-400',
        Mixed: 'bg-amber-500/80 hover:bg-amber-400',
        Negative: 'bg-rose-500/80 hover:bg-rose-400',
    };

    return (
        <GlassCard>
            <div className="flex items-center mb-4">
                <CalendarDays className="w-5 h-5 text-purple-400"/>
                <h3 className="ml-3 text-lg font-bold">Mood Calendar</h3>
            </div>
            <div className="grid grid-cols-7 gap-1.5 text-center text-xs mt-2">
                {weekDays.map(day => <div key={day} className="font-semibold text-slate-400">{day}</div>)}
                {Array.from({ length: firstDayOfMonth }).map((_, i) => <div key={`empty-${i}`}></div>)}
                {Array.from({ length: daysInMonth }).map((_, day) => {
                    const dayNumber = day + 1;
                    const dateStr = new Date(year, month, dayNumber).toISOString().split('T')[0];
                    const mood = moodByDate.get(dateStr);
                    const isToday = dayNumber === today.getDate();
                    return (
                        <div key={dayNumber} title={mood} className={`w-full aspect-square rounded-lg flex items-center justify-center transition-all duration-200 cursor-pointer ${mood ? moodColors[mood] : 'bg-slate-700/50 hover:bg-slate-600/50'} ${isToday ? 'ring-2 ring-purple-400 ring-offset-2 ring-offset-slate-800' : ''}`}>
                            <span className={`${mood ? 'text-white' : 'text-slate-400'} font-semibold`}>{dayNumber}</span>
                        </div>
                    );
                })}
            </div>
        </GlassCard>
    );
};

const UserLandingDashboard = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState<User | null>(null);
    const [entries, setEntries] = useState<JournalEntry[]>([]);
    const [testResults, setTestResults] = useState<PsychTestResult[]>([]);
    const [points, setPoints] = useState(0);
    const [briefing, setBriefing] = useState('');
    const [weeklyGoal, setWeeklyGoal] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isGoalLoading, setIsGoalLoading] = useState(false);
    const [isBriefingLoading, setIsBriefingLoading] = useState(true);
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => setMousePosition({ x: e.clientX, y: e.clientY });
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    const latestTestResult = useMemo(() => 
        testResults.length > 0 ? [...testResults].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0] : null,
        [testResults]
    );

    const latestEntry = useMemo(() =>
      entries.length > 0 ? [...entries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0] : null,
    [entries]);

    const showAlert = latestTestResult && (latestTestResult.level === 'Moderate' || latestTestResult.level === 'Severe');

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            const userAccount = await getCurrentUserAccount();
            setUser(userAccount);
    
            if (userAccount) {
                const userData = await getCurrentUserData();
                if (userData) {
                    setEntries(userData.entries);
                    setTestResults(userData.testResults);
                    setPoints(userData.points || 0);
                }
            } else {
                navigate('/login');
            }
            setIsLoading(false);
        };
        loadData();
    }, [navigate]);

    useEffect(() => {
        if (!isLoading && user) {
            setIsBriefingLoading(true);
            generateWellnessBriefing(latestEntry, latestTestResult).then(b => {
                setBriefing(b);
                setIsBriefingLoading(false);
            });
        }
    }, [isLoading, user, latestEntry, latestTestResult]);

    const handleGenerateGoal = useCallback(async () => {
        setIsGoalLoading(true);
        const keywords = entries.flatMap(e => e.analysis?.keywords || []).slice(-10);
        const uniqueKeywords = [...new Set(keywords)];
        generateWeeklyGoal(uniqueKeywords).then(g => setWeeklyGoal(g));
        setIsGoalLoading(false);
    }, [entries]);

    const handleLogout = () => {
        logout();
        navigate(0);
    };

    const wellnessScore = useMemo(() => {
        let score = 75;
        const lastMood = latestEntry?.analysis?.mood;
        const lastTest = latestTestResult;
        const moodMap = { 'Positive': 3, 'Mixed': 2, 'Neutral': 1, 'Negative': 0 };
        let moodScore = lastMood ? (moodMap[lastMood] / 3) * 100 : null;
        let testScore = lastTest ? (1 - (lastTest.score / 21)) * 100 : null;
        if (moodScore !== null && testScore !== null) score = (moodScore * 0.6) + (testScore * 0.4);
        else if (moodScore !== null) score = moodScore;
        else if (testScore !== null) score = testScore;
        return score;
    }, [latestEntry, latestTestResult]);

    const latestAchievement = useMemo(() => {
        return [...achievements].reverse().find(a => a.isUnlocked(entries, testResults, 0));
    }, [entries, testResults]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 flex items-center justify-center">
                <Spinner />
            </div>
        );
    }
    
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 text-white font-sans overflow-hidden">
            <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
            </div>
             <div 
                className="fixed w-6 h-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full pointer-events-none z-50 transition-all duration-100 ease-out blur-sm opacity-50"
                style={{ left: mousePosition.x - 12, top: mousePosition.y - 12, transform: `scale(${mousePosition.x > 0 ? 1 : 0})` }}
            ></div>

            <header className="fixed top-0 w-full z-40 bg-slate-950/80 backdrop-blur-xl border-b border-purple-500/20">
                <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center space-x-3 group">
                        <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center group-hover:rotate-12 transition-transform duration-300">
                            <BrainCircuitIcon className="w-6 h-6" />
                        </div>
                        <span className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">MindAI</span>
                    </div>
                    <div className="flex items-center space-x-4">
                        <Link to="/app" className="group relative bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 px-6 py-2.5 rounded-full text-md font-bold hover:shadow-lg hover:shadow-purple-500/30 transition-all duration-300 hover:scale-105 overflow-hidden">
                             <span className="relative z-10 flex items-center space-x-2">
                                <LayoutDashboard className="w-5 h-5"/><span>Full App</span>
                             </span>
                        </Link>
                         <button onClick={handleLogout} className="group bg-slate-800/50 backdrop-blur-sm border border-purple-500/30 px-6 py-2.5 rounded-full text-md font-bold hover:bg-slate-700/50 hover:border-purple-500/60 transition-all duration-300 hover:scale-105 flex items-center space-x-2">
                            <LogOut className="w-5 h-5" /><span>Logout</span>
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto p-6 md:p-8 pt-28">
                {entries.length < 1 ? (
                     <div className="mt-8 text-center bg-slate-800/50 backdrop-blur-lg p-12 rounded-3xl border border-purple-500/30 flex flex-col justify-center items-center">
                        <h2 className="text-3xl font-bold">Let's Get Started, {user?.name}!</h2>
                        <p className="mt-4 text-slate-300 max-w-lg">Your personalized dashboard will come to life once you create your first journal entry.</p>
                        <Link to="/app/journal" className="mt-8 group relative bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 px-8 py-4 rounded-full text-lg font-bold hover:shadow-2xl hover:shadow-purple-500/40 transition-all duration-300 hover:scale-105 overflow-hidden">
                            <span className="relative z-10 flex items-center space-x-3">
                                <PenSquare className="h-5 w-5" /><span>Write Your First Entry</span>
                            </span>
                        </Link>
                    </div>
                ) : (
                    <div className="animate-fade-in-up space-y-6">
                        {showAlert && latestTestResult && <AlertCard result={latestTestResult} />}
                        <DailyBriefingCard briefing={briefing} isLoading={isBriefingLoading} name={user?.name || ''} />
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div className="md:col-span-2 lg:col-span-2">
                                <WellnessScoreCard score={wellnessScore} />
                            </div>
                            <div className="md:col-span-2 lg:col-span-2">
                                <MoodCalendar entries={entries} />
                            </div>
                             {latestEntry && (
                                <GlassCard className="lg:col-span-2">
                                    <div className="flex items-center mb-4">
                                        <Lightbulb className="w-5 h-5 text-purple-400"/>
                                        <h3 className="ml-3 text-lg font-bold">Latest Insight</h3>
                                    </div>
                                    <p className="text-slate-300 italic flex-grow">"{latestEntry.analysis?.summary}"</p>
                                    <Link to="/app/history" className="mt-4 font-semibold text-purple-400 hover:text-purple-300 flex items-center self-start">
                                        View Entry <ArrowRight className="w-4 h-4 ml-2"/>
                                    </Link>
                                </GlassCard>
                             )}
                            <GlassCard className="lg:col-span-1">
                                <div className="flex items-center mb-4">
                                    <Star className="w-5 h-5 text-purple-400"/>
                                    <h3 className="ml-3 text-lg font-bold">Wellness Points</h3>
                                </div>
                                <div className="flex-grow flex flex-col items-center justify-center text-center">
                                    <p className="text-5xl font-bold bg-gradient-to-r from-amber-400 to-yellow-400 bg-clip-text text-transparent">{points}</p>
                                </div>
                            </GlassCard>
                             {latestAchievement && (
                                <GlassCard className="lg:col-span-1">
                                    <div className="flex items-center mb-4">
                                        <Award className="w-5 h-5 text-purple-400"/>
                                        <h3 className="ml-3 text-lg font-bold">Latest Award</h3>
                                    </div>
                                    <div className="flex-grow flex flex-col items-center justify-center text-center">
                                        <p className="font-semibold text-lg text-amber-400">{latestAchievement.title}</p>
                                        <p className="text-sm text-slate-400 mt-1">{latestAchievement.description}</p>
                                    </div>
                                </GlassCard>
                             )}
                        </div>
                    </div>
                )}
            </main>
             <style>{`
                @keyframes fade-in-up { 0% { opacity: 0; transform: translateY(20px); } 100% { opacity: 1; transform: translateY(0); } }
                .animate-fade-in-up { animation: fade-in-up 0.6s ease-out forwards; }
                @keyframes pulse-slow { 0%, 100% { opacity: 0.75; } 50% { opacity: 1; } }
                .animate-pulse-slow { animation: pulse-slow 3s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
            `}</style>
        </div>
    );
};

export default UserLandingDashboard;