import React from 'react';
import {
  LayoutDashboard,
  CheckSquare,
  Timer,
  FileText,
  Clock,
  Settings,
  Sparkles,
  ChevronRight,
  Target
} from 'lucide-react';
import { ActiveTab } from '../types';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenTomorrowPlan: () => void;
  uncompletedTopThreeCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  onOpenTomorrowPlan,
  uncompletedTopThreeCount,
}) => {
  const navItems: { id: ActiveTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'pomodoro', label: 'Pomodoro', icon: Timer },
    { id: 'notes', label: 'Notes', icon: FileText },
    { id: 'timeline', label: 'Life Timeline', icon: Clock },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-full md:w-64 bg-[#FFFDF9] dark:bg-[#181615] border-r border-stone-200/80 dark:border-stone-800 flex flex-col justify-between shrink-0 p-4 md:p-6 min-h-screen">
      {/* Top Brand Logo */}
      <div>
        <div className="flex items-center gap-3 px-2 mb-8">
          <div className="w-10 h-10 rounded-xl bg-[#D92243] flex items-center justify-center text-white shadow-md shadow-red-900/10">
            <Target className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <span className="font-serif font-bold text-xl tracking-tight text-stone-900 dark:text-stone-50 block leading-tight">
              FocusDesk
            </span>
            <span className="text-[11px] font-medium text-stone-500 dark:text-stone-400 block tracking-wide">
              Personal Second Brain
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-item-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all group ${
                  isActive
                    ? 'bg-[#D92243] text-white shadow-sm shadow-[#D92243]/20 font-semibold'
                    : 'text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800/60 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                      isActive ? 'text-white' : 'text-stone-500 dark:text-stone-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                {item.id === 'dashboard' && uncompletedTopThreeCount > 0 && (
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-[#F69D39]/20 text-[#D92243] dark:text-[#F69D39]'
                    }`}
                  >
                    {uncompletedTopThreeCount} Top
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Action: Tomorrow Planning Card */}
      <div className="mt-8 pt-4 border-t border-stone-200 dark:border-stone-800">
        <div className="p-3.5 rounded-2xl bg-stone-100/80 dark:bg-stone-800/50 border border-stone-200/80 dark:border-stone-700/60 text-stone-900 dark:text-stone-100">
          <div className="flex items-center gap-2 mb-1.5">
            <Sparkles className="w-4 h-4 text-[#F69D39]" />
            <span className="text-xs font-bold font-serif uppercase tracking-wider text-stone-800 dark:text-stone-200">
              Night Review
            </span>
          </div>
          <p className="text-xs text-stone-600 dark:text-stone-400 mb-3 leading-relaxed">
            Prepare tomorrow's Top 3 wins before wrapping up tonight.
          </p>
          <button
            onClick={onOpenTomorrowPlan}
            id="sidebar-prepare-tomorrow-btn"
            className="w-full py-2 px-3 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-stone-800 dark:hover:bg-white transition-all shadow-xs"
          >
            <span>Plan Tomorrow</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
};
