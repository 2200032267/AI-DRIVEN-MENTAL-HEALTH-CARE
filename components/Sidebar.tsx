
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { BrainCircuitIcon, TrendingUpIcon, LightbulbIcon, TrophyIcon } from './icons';
import { LayoutDashboard, PenSquare, History, Camera, Brain, Users, LogOut, Home, FileSpreadsheet } from 'lucide-react';
import { logout } from '../services/userService';

const NavItem = ({
  icon,
  label,
  to,
}: {
  icon: React.ReactNode;
  label: string;
  to: string;
}) => (
  <NavLink
    to={to}
    end
    className={({ isActive }) =>
      `flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200 ${
        isActive
          ? 'bg-sky-100 text-sky-700'
          : 'text-slate-600 hover:bg-slate-200 hover:text-slate-800'
      }`
    }
  >
    {icon}
    <span className="ml-3">{label}</span>
  </NavLink>
);

const Sidebar = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

  return (
    <div className="flex flex-col w-64 h-screen px-4 py-8 bg-slate-100 border-r border-slate-200 sticky top-0">
      <div className="flex items-center mb-10 px-2">
        <BrainCircuitIcon className="h-8 w-8 text-sky-600" />
        <h2 className="ml-2 text-2xl font-bold text-slate-800">MindAI</h2>
      </div>
      <nav className="flex flex-col space-y-2">
        <NavItem
          icon={<Home className="h-5 w-5" />}
          label="Home Page"
          to="/"
        />
        <NavItem
          icon={<LayoutDashboard className="h-5 w-5" />}
          label="Dashboard"
          to="/app"
        />
        <NavItem
          icon={<PenSquare className="h-5 w-5" />}
          label="New Entry"
          to="/app/journal"
        />
         <NavItem
          icon={<History className="h-5 w-5" />}
          label="History"
          to="/app/history"
        />
        <NavItem
            icon={<TrendingUpIcon className="h-5 w-5" />}
            label="Trends & Reports"
            to="/app/trends"
        />
        <NavItem
            icon={<LightbulbIcon className="h-5 w-5" />}
            label="Guided Exercises"
            to="/app/guided-exercise"
        />
        <NavItem
            icon={<TrophyIcon className="h-5 w-5" />}
            label="Achievements"
            to="/app/achievements"
        />
        <NavItem
          icon={<Brain className="h-5 w-5" />}
          label="Psychology Test"
          to="/app/psych-test"
        />
        <NavItem
          icon={<Users className="h-5 w-5" />}
          label="Find a Professional"
          to="/app/find-professional"
        />
        <NavItem
          icon={<Camera className="h-5 w-5" />}
          label="Video Analysis"
          to="/app/video-analysis"
        />
        <NavItem
          icon={<FileSpreadsheet className="h-5 w-5" />}
          label="Recommendation"
          to="/app/model-recommendation"
        />
      </nav>
      <div className="mt-auto flex flex-col space-y-4">
        <button
            onClick={handleLogout}
            className="flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg text-slate-600 hover:bg-rose-100 hover:text-rose-700 transition-colors duration-200"
        >
            <LogOut className="h-5 w-5" />
            <span className="ml-3">Logout</span>
        </button>
        <div className="p-4 bg-slate-200 rounded-lg text-slate-600 text-xs">
            <p className="font-semibold">Privacy-First Design</p>
            <p className="mt-1">Your journal entries are processed securely. You are in control.</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
