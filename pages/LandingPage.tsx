import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { 
  Brain, 
  Shield, 
  Activity, 
  MessageCircle, 
  Eye, 
  Mic, 
  Heart, 
  Users, 
  Lock, 
  TrendingUp, 
  AlertTriangle, 
  Settings,
  ChevronRight,
  Play,
  Zap,
  Globe,
  Database,
  Smartphone,
  Monitor,
  Star,
  CheckCircle,
  ArrowRight,
  BarChart3,
  Headphones,
  Camera,
  Lightbulb,
  Sparkles,
  Award,
  Target,
  Layers,
  Code,
  CloudLightning,
  Cpu,
  GitBranch,
  Palette,
  MousePointer,
  Wifi,
  Download,
  Upload,
  RefreshCw,
  Fingerprint,
  Edit3,
  BarChart2,
  HeartHandshake
} from 'lucide-react';
import { getCurrentUser } from '../services/userService';
import UserLandingDashboard from './UserLandingDashboard';
import Spinner from '../components/Spinner';

// Placeholder components for missing icons
const Github = ({ className }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
  </svg>
);

const Twitter = ({ className }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
  </svg>
);

const Linkedin = ({ className }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
);


const MarketingPage = () => {
  const [isVisible, setIsVisible] = useState<{[key: string]: boolean}>({});
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(prev => ({
              ...prev,
              [entry.target.id]: true
            }));
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    document.querySelectorAll('section[id]').forEach((el) => {
      observer.observe(el);
    });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      observer.disconnect();
    };
  }, []);

  const empowermentFeatures = [
    {
      icon: <Lightbulb className="w-8 h-8" />,
      title: "AI-Powered Journaling",
      description: "Express your thoughts and feelings, and our AI will help you uncover insights and themes in a gentle, supportive way.",
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: <BarChart2 className="w-8 h-8" />,
      title: "Track Your Progress",
      description: "Visualize your mood over time with beautiful, easy-to-understand charts and calendars to see your journey.",
      color: "from-purple-500 to-pink-500",
    },
    {
      icon: <Brain className="w-8 h-8" />,
      title: "Guided Wellness Tools",
      description: "Access personalized self-assessments, guided mindfulness exercises, and set achievable weekly goals.",
      color: "from-green-500 to-emerald-500",
    },
    {
      icon: <HeartHandshake className="w-8 h-8" />,
      title: "Connect with Professionals",
      description: "When you're ready, securely connect and chat with licensed therapists directly through the platform.",
      color: "from-orange-500 to-red-500",
    }
  ];
  
  const howItWorksSteps = [
    {
        icon: <Edit3 className="w-12 h-12" />,
        title: "1. Capture",
        description: "Write, speak, or record. Express your thoughts and feelings in the way that feels most natural to you. Your space is private and secure.",
    },
    {
        icon: <Sparkles className="w-12 h-12" />,
        title: "2. Understand",
        description: "Our compassionate AI gently analyzes your entries to help you identify recurring themes, mood patterns, and areas for reflection.",
    },
    {
        icon: <TrendingUp className="w-12 h-12" />,
        title: "3. Grow",
        description: "Track your progress over time, access personalized exercises, and set meaningful goals to support your wellness journey.",
    }
  ];

  const testimonials = [
    {
      quote: "MindAI helped me see patterns I never noticed before. The AI insights are so gentle and supportive. It's like having a compassionate friend to talk to.",
      name: "Alex P.",
      avatar: 'https://i.pravatar.cc/150?u=jordan-r'
    },
    {
      quote: "As someone who struggles to open up, the privacy-first approach was key. Sharing the AI reports with my actual therapist has been a game-changer.",
      name: "Jordan R.",
      avatar: 'https://i.pravatar.cc/150?u=jordan-r'
    }
  ];


  const stats = [
    { number: "99.9%", label: "Data Privacy", icon: <Shield className="w-8 h-8" />, color: "text-green-400" },
    { number: "End-to-End", label: "Encryption", icon: <Lock className="w-8 h-8" />, color: "text-blue-400" },
    { number: "24/7", label: "Availability", icon: <Activity className="w-8 h-8" />, color: "text-purple-400" },
    { number: "HIPAA/GDPR", label: "Aligned", icon: <CheckCircle className="w-8 h-8" />, color: "text-cyan-400" }
  ];


  return (
    <>
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 text-white overflow-hidden relative">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-pink-500/10 rounded-full blur-3xl animate-pulse delay-2000"></div>
      </div>

      <div 
        className="fixed w-6 h-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full pointer-events-none z-50 transition-all duration-100 ease-out blur-sm opacity-50"
        style={{
          left: mousePosition.x - 12,
          top: mousePosition.y - 12,
          transform: `scale(${mousePosition.x > 0 ? 1 : 0})`
        }}
      ></div>

      <nav className="fixed top-0 w-full z-40 bg-slate-950/80 backdrop-blur-xl border-b border-purple-500/20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center group-hover:rotate-12 transition-transform duration-300">
              <Brain className="w-7 h-7" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">MindAI</span>
          </Link>
          <div className="hidden md:flex items-center space-x-8">
            <a href="#benefits" className="relative group hover:text-purple-400 transition-colors duration-300">Benefits<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-400 to-pink-400 group-hover:w-full transition-all duration-300"></span></a>
            <a href="#how-it-works" className="relative group hover:text-purple-400 transition-colors duration-300">How It Works<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-400 to-pink-400 group-hover:w-full transition-all duration-300"></span></a>
            <a href="#privacy" className="relative group hover:text-purple-400 transition-colors duration-300">Privacy<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-400 to-pink-400 group-hover:w-full transition-all duration-300"></span></a>
            <Link to="/login" className="relative group hover:text-purple-400 transition-colors duration-300">Login<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-400 to-pink-400 group-hover:w-full transition-all duration-300"></span></Link>
            <Link to="/register" className="bg-gradient-to-r from-purple-600 to-pink-600 px-8 py-3 rounded-full hover:shadow-2xl hover:shadow-purple-500/25 transition-all duration-300 hover:scale-105 relative overflow-hidden group">
              <span className="relative z-10">Get Started</span>
              <div className="absolute inset-0 bg-gradient-to-r from-pink-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </Link>
          </div>
        </div>
      </nav>

      <section id="hero" className="min-h-screen flex items-center justify-center relative pt-20">
        <div className="max-w-7xl mx-auto px-6 text-center relative z-10">
          <div className="animate-hero-entrance">
            <div className="inline-flex items-center space-x-3 bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-sm rounded-full px-6 py-3 mb-8 border border-purple-500/30 hover:border-purple-500/50 transition-all duration-300 group">
                <HeartHandshake className="w-5 h-5 text-purple-400" />
                <span className="text-lg font-semibold">Your Companion for Mental Wellness</span>
                <Sparkles className="w-5 h-5 text-purple-400 group-hover:rotate-12 transition-transform" />
            </div>
            
            <h1 className="text-6xl md:text-8xl font-black mb-8 leading-tight">
              <span className="block bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent animate-gradient-x">
                Understand Your Mind.
              </span>
              <span className="block bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent animate-gradient-x-reverse">
                Transform Your Life.
              </span>
            </h1>
            
            <p className="max-w-3xl mx-auto mb-12 text-2xl text-gray-300 font-light leading-relaxed">
                MindAI is your private, AI-powered space to explore your thoughts, understand your emotions, and actively improve your mental well-being.
            </p>
            
            <div className="flex flex-col md:flex-row items-center justify-center space-y-6 md:space-y-0 md:space-x-8 mb-16">
              <Link to="/register" className="group relative bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 px-12 py-5 rounded-full text-xl font-bold hover:shadow-2xl hover:shadow-purple-500/40 transition-all duration-500 hover:scale-110 overflow-hidden">
                <span className="relative z-10 flex items-center space-x-3">
                  <span>Start Your Journey</span>
                  <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform duration-300" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-pink-600 via-purple-600 to-pink-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="absolute inset-0 bg-white/20 translate-x-full group-hover:translate-x-0 transition-transform duration-500 skew-x-12"></div>
              </Link>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 w-full h-48 bg-gradient-to-t from-slate-950 to-transparent"></div>
      </section>
      
      <section id="benefits" className="py-32 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className={`text-center mb-20 transition-all duration-1000 ${isVisible.benefits ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'}`}>
            <h2 className="text-5xl md:text-6xl font-black mb-8 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              How MindAI Empowers You
            </h2>
            <p className="text-2xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
              Our platform provides the tools you need to build self-awareness and foster positive change.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-10">
            {empowermentFeatures.map((feature, index) => (
              <div
                key={index}
                className={`group relative bg-slate-800/40 backdrop-blur-lg border border-purple-500/20 rounded-3xl p-8 hover:border-purple-500/60 transition-all duration-500 hover:shadow-2xl hover:shadow-purple-500/20 hover:scale-105 overflow-hidden ${
                  isVisible.benefits ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'
                }`}
                style={{ transitionDelay: `${index * 150}ms` }}
              >
                <div className="relative z-10 flex items-start space-x-6">
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${feature.color} flex-shrink-0 flex items-center justify-center group-hover:scale-110 group-hover:rotate-12 transition-all duration-500 shadow-lg`}>
                    {feature.icon}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold mb-3 text-white">{feature.title}</h3>
                    <p className="text-gray-300 leading-relaxed">{feature.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      
      <section id="how-it-works" className="py-32 bg-slate-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6">
          <div className={`text-center mb-20 transition-all duration-1000 ${isVisible['how-it-works'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'}`}>
             <h2 className="text-5xl md:text-6xl font-black mb-8 bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              A Simple Path to Clarity
            </h2>
            <p className="text-2xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
              Your wellness journey in three straightforward steps.
            </p>
          </div>
          <div className="relative">
             <div className="hidden lg:block absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-cyan-500/0 via-cyan-500/50 to-cyan-500/0 -translate-y-1/2"></div>
             <div className="grid md:grid-cols-3 gap-12 relative">
                {howItWorksSteps.map((step, index) => (
                   <div 
                     key={index}
                     className={`text-center transition-all duration-700 ${isVisible['how-it-works'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'}`}
                     style={{transitionDelay: `${index*200}ms`}}
                    >
                     <div className="relative inline-block">
                         <div className="flex items-center justify-center w-28 h-28 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 backdrop-blur-sm rounded-3xl mb-8 text-cyan-400 border border-cyan-500/30 rotate-45">
                            <div className="-rotate-45">{step.icon}</div>
                         </div>
                     </div>
                     <h3 className="text-3xl font-bold mb-4 text-white">{step.title}</h3>
                     <p className="text-gray-300 text-lg leading-relaxed">{step.description}</p>
                   </div>
                ))}
            </div>
          </div>
        </div>
      </section>

      <section id="privacy" className="py-32 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-900/30 to-pink-900/30 backdrop-blur-sm"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className={`text-center mb-20 transition-all duration-1000 ${isVisible.privacy ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'}`}>
            <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-green-500/20 to-emerald-500/20 backdrop-blur-sm rounded-full px-6 py-3 mb-8 border border-green-500/30">
              <Shield className="w-5 h-5 text-green-400" />
              <span className="text-lg font-semibold">Your Trust is Our Priority</span>
            </div>
            <h2 className="text-5xl md:text-6xl font-black mb-8 bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
              Privacy-First by Design
            </h2>
            <p className="text-2xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
              We are committed to the highest standards of data protection. Your personal information is yours alone.
            </p>
          </div>
          
          <div className="bg-gradient-to-br from-slate-800/60 to-slate-900/60 backdrop-blur-lg border border-green-500/20 rounded-3xl p-10 hover:border-green-500/50 transition-all duration-500 max-w-4xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {[
                { name: "GDPR", icon: <Shield className="w-10 h-10" />, desc: "EU Privacy" },
                { name: "HIPAA", icon: <Lock className="w-10 h-10" />, desc: "US Healthcare" },
                { name: "ISO/IEC 27001", icon: <CheckCircle className="w-10 h-10" />, desc: "Security Standard" },
                { name: "Encrypted", icon: <Fingerprint className="w-10 h-10" />, desc: "At Rest & In Transit" }
              ].map((standard) => (
                <div key={standard.name} className="text-center p-6 bg-green-500/10 rounded-2xl border border-green-500/20 hover:border-green-500/40 hover:bg-green-500/20 transition-all duration-300 group hover:scale-105">
                  <div className="text-green-400 flex justify-center mb-3 group-hover:scale-110 group-hover:rotate-12 transition-all duration-300">
                    {standard.icon}
                  </div>
                  <div className="font-bold text-white text-lg">{standard.name}</div>
                  <div className="text-sm text-gray-400 mt-1">{standard.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

       <section id="testimonials" className="py-32">
          <div className="max-w-5xl mx-auto px-6">
            <div className={`text-center mb-20 transition-all duration-1000 ${isVisible.testimonials ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'}`}>
                 <h2 className="text-5xl md:text-6xl font-black mb-8 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                   Hear From Our Users
                </h2>
            </div>
             <div className="grid md:grid-cols-2 gap-10">
                {testimonials.map((testimonial, index) => (
                    <div 
                      key={index}
                      className={`bg-slate-800/40 backdrop-blur-lg border border-purple-500/20 rounded-3xl p-8 transition-all duration-700 ${isVisible.testimonials ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'}`}
                      style={{transitionDelay: `${index*200}ms`}}
                    >
                       <p className="text-xl text-gray-300 italic leading-relaxed mb-6">"{testimonial.quote}"</p>
                       <div className="flex items-center">
                           <img src={testimonial.avatar} alt={testimonial.name} className="w-12 h-12 rounded-full"/>
                           <p className="ml-4 font-bold text-lg text-white">{testimonial.name}</p>
                       </div>
                    </div>
                ))}
            </div>
          </div>
       </section>
      
      <section id="cta" className="py-32 bg-gradient-to-r from-purple-600/20 via-pink-600/20 to-cyan-600/20 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto text-center px-6">
          <div className={`transition-all duration-1000 ${isVisible.cta ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'}`}>
            <h2 className="text-5xl md:text-6xl font-black mb-8 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Ready to Begin?
            </h2>
            <p className="text-2xl text-gray-300 mb-12 leading-relaxed max-w-4xl mx-auto">
              Take the first step towards a deeper understanding of yourself. Your journey to mental wellness starts now.
            </p>
            <div className="flex items-center justify-center">
              <Link to="/register" className="group relative bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 px-12 py-5 rounded-full text-xl font-bold hover:shadow-2xl hover:shadow-purple-500/50 transition-all duration-500 hover:scale-110 overflow-hidden">
                <span className="relative z-10 flex items-center space-x-3">
                  <Sparkles className="w-6 h-6 group-hover:rotate-180 transition-transform duration-500" />
                  <span>Start Your Free Journey</span>
                  <ArrowRight className="w-6 h-6 group-hover:translate-x-3 transition-transform duration-300" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-pink-600 via-purple-600 to-pink-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="absolute inset-0 bg-white/20 translate-x-full group-hover:translate-x-0 transition-transform duration-700 skew-x-12"></div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer id="contact" className="py-20 bg-slate-950/80 backdrop-blur-sm border-t border-purple-500/20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div className="space-y-6">
              <div className="flex items-center space-x-3 group">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center group-hover:rotate-12 transition-transform duration-300">
                  <Brain className="w-7 h-7" />
                </div>
                <span className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">MindAI</span>
              </div>
              <p className="text-gray-400 leading-relaxed text-lg">
                Advancing mental healthcare through AI-driven analytics and privacy-first technology.
              </p>
              <div className="flex space-x-4">
                {[Globe, Github, Twitter, Linkedin].map((Icon, index) => (
                  <div key={index} className="w-10 h-10 bg-slate-800/50 rounded-full flex items-center justify-center hover:bg-purple-600/50 transition-all duration-300 hover:scale-125 cursor-pointer">
                    <Icon className="w-5 h-5 text-gray-400 hover:text-white" />
                  </div>
                ))}
              </div>
            </div>
            
            {[
              { title: "Platform", links: ["Benefits", "How It Works", "Privacy", "Security"] },
              { title: "Resources", links: ["Documentation", "Research", "Blog", "Support"] },
              { title: "Company", links: ["About", "Careers", "Contact", "Privacy Policy"] }
            ].map((section) => (
              <div key={section.title}>
                <h3 className="font-bold text-xl mb-6 text-white">{section.title}</h3>
                <ul className="space-y-3">
                  {section.links.map((link) => (
                    <li key={link}>
                      <a href={`#${link.toLowerCase().replace(' ', '-')}`} className="text-gray-400 hover:text-purple-400 transition-colors duration-300 text-lg hover:translate-x-2 transform block">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          
          <div className="border-t border-purple-500/20 pt-12 text-center">
            <p className="text-gray-400 text-lg">&copy; 2025 DEveloped by N.Vighnesh MindAI Platform. Built with privacy, security, and ethics at the core.</p>
          </div>
        </div>
      </footer>
    </div>
    <style>{`
        @keyframes gradient-x {
          0%, 100% { background-size: 200% 200%; background-position: left center; }
          50% { background-size: 200% 200%; background-position: right center; }
        }
        @keyframes gradient-x-reverse {
          0%, 100% { background-size: 200% 200%; background-position: right center; }
          50% { background-size: 200% 200%; background-position: left center; }
        }
        @keyframes hero-entrance {
          0% { opacity: 0; transform: translateY(50px) scale(0.9); }
          100% { opacity: 1; transform: translateY(0px) scale(1); }
        }
        .animate-gradient-x { animation: gradient-x 4s ease infinite; }
        .animate-gradient-x-reverse { animation: gradient-x-reverse 4s ease infinite; }
        .animate-hero-entrance { animation: hero-entrance 1.5s ease-out forwards; }
        
        /* Custom scrollbar */
        ::-webkit-scrollbar { width: 8px; }
        ::-webkit-scrollbar-track { background: #1e293b; }
        ::-webkit-scrollbar-thumb { background: linear-gradient(to bottom, #8b5cf6, #ec4899); border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: linear-gradient(to bottom, #7c3aed, #db2777); }
    `}</style>
    </>
  );
};


const LandingPage = () => {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    setIsLoggedIn(getCurrentUser() !== null);
  }, []);

  if (isLoggedIn === null) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return isLoggedIn ? <UserLandingDashboard /> : <MarketingPage />;
};


export default LandingPage;
