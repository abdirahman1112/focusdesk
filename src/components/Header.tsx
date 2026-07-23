import React from 'react';
import { Sun, Moon, Sparkles, Flame, Calendar, Clock } from 'lucide-react';
import { UserSettings } from '../types';

interface HeaderProps {
  settings: UserSettings;
  onUpdateSettings: (newSettings: UserSettings) => void;
  streak: number;
  todayFocusMinutes: number;
  todayCompletedTasks: number;
}

export const Header: React.FC<HeaderProps> = ({
  settings,
  onUpdateSettings,
  streak,
  todayFocusMinutes,
  todayCompletedTasks,
}) => {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const toggleTheme = () => {
    const nextTheme = settings.theme === 'light' ? 'dark' : 'light';
    onUpdateSettings({ ...settings, theme: nextTheme });
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const formatHoursMinutes = (totalMinutes: number) => {
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    if (hours === 0) return `${mins}m`;
    return `${hours}h ${mins}m`;
  };

  return (
    <header className="border-b border-stone-200/80 dark:border-stone-800 bg-[#FFF8ED]/80 dark:bg-[#121110]/80 backdrop-blur-md sticky top-0 z-30 px-4 sm:px-8 py-4 transition-colors">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left: Greeting & Date */}
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
            <Calendar className="w-3.5 h-3.5 text-[#D92243]" />
            <span>{formattedDate}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-serif text-stone-900 dark:text-stone-50 mt-0.5">
            {getGreeting()}, <span className="text-[#D92243]">{settings.username || 'Friend'}</span>
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mt-0.5 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#F69D39] shrink-0" />
            <span>"What will you accomplish today?"</span>
          </p>
        </div>

        {/* Right: Quick Stats & Theme Toggle */}
        <div className="flex items-center gap-3 sm:gap-4 self-start md:self-auto">
          {/* Streak Badge */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-50 dark:bg-stone-800/80 border border-orange-200/60 dark:border-stone-700/60 text-xs font-semibold text-stone-800 dark:text-stone-200">
            <Flame className="w-4 h-4 text-[#F69D39] fill-[#F69D39]" />
            <span>{streak} Day Streak</span>
          </div>

          {/* Today Focus Badge */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 dark:bg-stone-800/80 border border-red-200/60 dark:border-stone-700/60 text-xs font-semibold text-stone-800 dark:text-stone-200">
            <Clock className="w-4 h-4 text-[#D92243]" />
            <span>{formatHoursMinutes(todayFocusMinutes)} Focus</span>
          </div>

          {/* Dark / Light Mode Toggle */}
          <button
            onClick={toggleTheme}
            id="header-theme-toggle-btn"
            title="Toggle theme"
            className="p-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700 transition-all border border-stone-200 dark:border-stone-700"
          >
            {settings.theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[#F69D39]" />
            ) : (
              <Moon className="w-4 h-4 text-stone-700" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
