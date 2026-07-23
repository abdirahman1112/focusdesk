import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  Circle,
  Star,
  Play,
  Plus,
  ArrowRight,
  Flame,
  Clock,
  Sparkles,
  Trophy,
  ListTodo,
  TrendingUp,
  RotateCw
} from 'lucide-react';
import { Task, ActiveTab } from '../types';

interface DashboardViewProps {
  tasks: Task[];
  onToggleTaskCompletion: (taskId: string) => void;
  onToggleTopThree: (taskId: string) => void;
  onNavigate: (tab: ActiveTab) => void;
  onOpenNewTaskModal: () => void;
  onOpenTomorrowPlan: () => void;
  todayFocusMinutes: number;
  todayPomodoroCount: number;
  streak: number;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  tasks,
  onToggleTaskCompletion,
  onToggleTopThree,
  onNavigate,
  onOpenNewTaskModal,
  onOpenTomorrowPlan,
  todayFocusMinutes,
  todayPomodoroCount,
  streak,
}) => {
  const [isSelectingTopThree, setIsSelectingTopThree] = useState(false);

  // Today's Top 3 tasks
  const topThreeTasks = tasks.filter((t) => t.isTopThree);
  const completedTopThreeCount = topThreeTasks.filter((t) => t.status === 'done').length;

  // Non-top 3 tasks for modal selector
  const availableTasks = tasks.filter((t) => !t.isTopThree && t.status !== 'done');

  // Overall Today's stats
  const completedTodayTasks = tasks.filter((t) => t.status === 'done');
  const doingTasks = tasks.filter((t) => t.status === 'doing');

  const handleTaskCheck = (taskId: string, isNowDone: boolean) => {
    onToggleTaskCompletion(taskId);
    if (!isNowDone) {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#D92243', '#F69D39', '#D4B86A'],
      });
    }
  };

  const formatHoursMinutes = (totalMins: number) => {
    const hours = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    if (hours === 0) return `${mins}m`;
    return `${hours}h ${mins}m`;
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* 1. TODAY'S TOP 3 SECTION */}
      <section className="bg-gradient-to-br from-[#FFFDF9] to-[#FFF5E5] dark:from-[#1A1816] dark:to-[#221D18] rounded-2xl p-6 border border-[#D4B86A]/40 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#F69D39]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-[#D4B86A] fill-[#D4B86A]" />
              <h2 className="text-xl font-serif font-bold text-stone-900 dark:text-stone-50">
                Today's Top 3
              </h2>
            </div>
            <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5">
              Choose the 3 most important wins. Prevent overwhelm and focus on what matters.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#D4B86A]/20 text-stone-800 dark:text-stone-200">
              {completedTopThreeCount} / {topThreeTasks.length} Completed
            </span>
            <button
              onClick={() => setIsSelectingTopThree(!isSelectingTopThree)}
              id="edit-top-three-btn"
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-stone-200/80 dark:bg-stone-800 text-stone-800 dark:text-stone-200 hover:bg-stone-300 dark:hover:bg-stone-700 transition-all flex items-center gap-1"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>{isSelectingTopThree ? 'Done Choosing' : 'Manage Top 3'}</span>
            </button>
          </div>
        </div>

        {/* Top 3 Task List Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative z-10">
          {[0, 1, 2].map((index) => {
            const task = topThreeTasks[index];
            if (!task) {
              return (
                <div
                  key={`empty-${index}`}
                  className="border-2 border-dashed border-stone-300 dark:border-stone-700/80 rounded-xl p-4 flex flex-col items-center justify-center text-center bg-white/40 dark:bg-stone-900/40 min-h-[120px] transition-all hover:border-[#F69D39]"
                >
                  <p className="text-xs font-semibold text-stone-500 dark:text-stone-400 mb-2">
                    Slot #{index + 1} Open
                  </p>
                  <button
                    onClick={() => setIsSelectingTopThree(true)}
                    className="px-3 py-1.5 rounded-lg bg-[#F69D39]/10 text-[#D92243] dark:text-[#F69D39] text-xs font-semibold hover:bg-[#F69D39]/20 transition-all flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Pick Task</span>
                  </button>
                </div>
              );
            }

            const isDone = task.status === 'done';

            return (
              <div
                key={task.id}
                className={`p-4 rounded-xl border transition-all relative flex flex-col justify-between ${
                  isDone
                    ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/50 opacity-80'
                    : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 shadow-xs hover:border-[#D92243]/50'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#D92243]/10 text-[#D92243]">
                      #{index + 1} Priority
                    </span>
                    <button
                      onClick={() => onToggleTopThree(task.id)}
                      title="Remove from Top 3"
                      className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
                    >
                      <Star className="w-4 h-4 text-[#D4B86A] fill-[#D4B86A]" />
                    </button>
                  </div>

                  <h3
                    className={`font-semibold text-sm leading-snug text-stone-900 dark:text-stone-100 ${
                      isDone ? 'line-through text-stone-500 dark:text-stone-400' : ''
                    }`}
                  >
                    {task.title}
                  </h3>

                  {task.description && (
                    <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-2 mt-1">
                      {task.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between">
                  <button
                    onClick={() => handleTaskCheck(task.id, isDone)}
                    className="flex items-center gap-2 text-xs font-semibold text-stone-800 dark:text-stone-200 hover:text-[#D92243]"
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Circle className="w-4 h-4 text-stone-400" />
                    )}
                    <span>{isDone ? 'Completed' : 'Mark Done'}</span>
                  </button>

                  <button
                    onClick={() => onNavigate('pomodoro')}
                    title="Focus on this task"
                    className="p-1.5 rounded-lg bg-orange-50 dark:bg-stone-800 text-[#F69D39] hover:bg-[#F69D39] hover:text-white transition-all"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Modal/Dropdown for Top 3 Selection */}
        {isSelectingTopThree && (
          <div className="mt-4 p-4 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300">
                Select Tasks for Today's Top 3 ({topThreeTasks.length}/3 Selected)
              </h4>
              <button
                onClick={() => onOpenNewTaskModal()}
                className="text-xs text-[#D92243] hover:underline font-semibold flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                <span>New Task</span>
              </button>
            </div>

            <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
              {availableTasks.length === 0 ? (
                <p className="text-xs text-stone-500 italic py-2">
                  No other active tasks found. Create a new task to pin it!
                </p>
              ) : (
                availableTasks.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between p-2 rounded-lg bg-stone-50 dark:bg-stone-800/60 hover:bg-stone-100 dark:hover:bg-stone-800"
                  >
                    <span className="text-xs font-medium text-stone-800 dark:text-stone-200 truncate max-w-md">
                      {t.title}
                    </span>
                    <button
                      onClick={() => {
                        if (topThreeTasks.length >= 3 && !t.isTopThree) {
                          alert('You already selected 3 tasks! Unpin one first to keep laser focus.');
                          return;
                        }
                        onToggleTopThree(t.id);
                      }}
                      className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#D4B86A]/20 text-stone-900 dark:text-stone-100 hover:bg-[#D4B86A]/40"
                    >
                      Pin to Top 3
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </section>

      {/* 2. TODAY'S PROGRESS STATS GRID */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Focus Today */}
        <div className="bg-white dark:bg-stone-900 p-5 rounded-2xl border border-stone-200/80 dark:border-stone-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-orange-100 dark:bg-orange-950/40 text-[#F69D39] flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-stone-500 dark:text-stone-400 block uppercase tracking-wider">
              Focus Today
            </span>
            <span className="text-xl font-bold font-serif text-stone-900 dark:text-stone-100">
              {formatHoursMinutes(todayFocusMinutes)}
            </span>
            <span className="text-[11px] text-stone-500 block mt-0.5">
              {todayPomodoroCount} Pomodoro Sessions
            </span>
          </div>
        </div>

        {/* Tasks Completed */}
        <div className="bg-white dark:bg-stone-900 p-5 rounded-2xl border border-stone-200/80 dark:border-stone-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-red-100 dark:bg-red-950/40 text-[#D92243] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-stone-500 dark:text-stone-400 block uppercase tracking-wider">
              Tasks Completed
            </span>
            <span className="text-xl font-bold font-serif text-stone-900 dark:text-stone-100">
              {completedTodayTasks.length} Tasks
            </span>
            <span className="text-[11px] text-stone-500 block mt-0.5">
              {doingTasks.length} Currently Active
            </span>
          </div>
        </div>

        {/* Streak */}
        <div className="bg-white dark:bg-stone-900 p-5 rounded-2xl border border-stone-200/80 dark:border-stone-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-950/40 text-[#D4B86A] flex items-center justify-center shrink-0">
            <Flame className="w-6 h-6 fill-current" />
          </div>
          <div>
            <span className="text-xs font-semibold text-stone-500 dark:text-stone-400 block uppercase tracking-wider">
              Current Streak
            </span>
            <span className="text-xl font-bold font-serif text-stone-900 dark:text-stone-100">
              {streak} Days
            </span>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 block mt-0.5 font-medium">
              Momentum Active
            </span>
          </div>
        </div>

        {/* Quick Launch Pomodoro */}
        <div className="bg-gradient-to-br from-[#D92243] to-[#B81935] p-5 rounded-2xl text-white shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider opacity-90">
              Deep Work
            </span>
            <Play className="w-4 h-4 fill-white opacity-80" />
          </div>
          <div>
            <span className="text-lg font-bold font-serif block">Start Pomodoro</span>
            <p className="text-xs opacity-90 mt-0.5">Enter flow state with custom timer</p>
          </div>
          <button
            onClick={() => onNavigate('pomodoro')}
            id="dashboard-start-pomodoro-btn"
            className="mt-3 w-full py-2 px-3 rounded-xl bg-white text-[#D92243] font-bold text-xs hover:bg-stone-100 transition-all text-center flex items-center justify-center gap-1.5 shadow-xs"
          >
            <span>Launch Timer</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* 3. ACTIVE TASKS & QUICK ACTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Active Tasks List */}
        <div className="lg:col-span-2 bg-white dark:bg-stone-900 p-6 rounded-2xl border border-stone-200/80 dark:border-stone-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <ListTodo className="w-5 h-5 text-[#D92243]" />
              <h3 className="font-serif font-bold text-lg text-stone-900 dark:text-stone-100">
                Active & Doing Tasks
              </h3>
            </div>
            <button
              onClick={() => onNavigate('tasks')}
              className="text-xs font-semibold text-[#D92243] hover:underline flex items-center gap-1"
            >
              <span>View Kanban</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {doingTasks.length === 0 && tasks.filter((t) => t.status === 'todo').length === 0 ? (
              <div className="text-center py-8 text-stone-500 dark:text-stone-400">
                <Trophy className="w-8 h-8 text-[#D4B86A] mx-auto mb-2 opacity-80" />
                <p className="text-sm font-semibold">All tasks completed! You're in complete control.</p>
                <button
                  onClick={onOpenNewTaskModal}
                  className="mt-3 px-4 py-2 rounded-xl bg-[#D92243] text-white text-xs font-bold hover:bg-[#B81935] transition-all"
                >
                  Create New Task
                </button>
              </div>
            ) : (
              [...doingTasks, ...tasks.filter((t) => t.status === 'todo')].slice(0, 5).map((t) => (
                <div
                  key={t.id}
                  className="p-3.5 rounded-xl border border-stone-200 dark:border-stone-800/80 bg-stone-50/50 dark:bg-stone-800/40 flex items-center justify-between gap-3 hover:border-stone-300 dark:hover:border-stone-700 transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      onClick={() => handleTaskCheck(t.id, t.status === 'done')}
                      className="shrink-0 text-stone-400 hover:text-[#D92243]"
                    >
                      <Circle className="w-4 h-4" />
                    </button>
                    <div className="min-w-0">
                      <span className="text-sm font-semibold text-stone-900 dark:text-stone-100 block truncate">
                        {t.title}
                      </span>
                      <span className="text-[11px] text-stone-500 flex items-center gap-2">
                        <span
                          className={`capitalize font-bold ${
                            t.priority === 'high'
                              ? 'text-[#D92243]'
                              : t.priority === 'medium'
                              ? 'text-[#F69D39]'
                              : 'text-stone-500'
                          }`}
                        >
                          {t.priority} Priority
                        </span>
                        {t.dueDate && <span>• Due {t.dueDate}</span>}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {t.isTopThree && (
                      <Star className="w-4 h-4 text-[#D4B86A] fill-[#D4B86A]" title="Top 3" />
                    )}
                    <button
                      onClick={() => onNavigate('pomodoro')}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-orange-100 dark:bg-stone-800 text-[#F69D39] hover:bg-[#F69D39] hover:text-white transition-all"
                    >
                      Focus
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Col: Tomorrow Prep & Mindset */}
        <div className="space-y-4">
          <div className="p-6 rounded-2xl bg-[#FFFDF9] dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 shadow-xs">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-[#F69D39]" />
              <h3 className="font-serif font-bold text-lg text-stone-900 dark:text-stone-100">
                Night Reflection
              </h3>
            </div>
            <p className="text-xs text-stone-600 dark:text-stone-400 mb-4 leading-relaxed">
              Wrap up your day with clarity. Choose tomorrow's Top 3 wins and store today's journey in your Life Timeline.
            </p>
            <button
              onClick={onOpenTomorrowPlan}
              id="dashboard-open-night-review-btn"
              className="w-full py-2.5 px-4 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 font-bold text-xs flex items-center justify-center gap-2 hover:bg-stone-800 dark:hover:bg-white transition-all shadow-xs"
            >
              <TrendingUp className="w-4 h-4 text-[#F69D39]" />
              <span>Prepare Tomorrow</span>
            </button>
          </div>

          <div className="p-5 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-[#D4B86A]/40 text-stone-800 dark:text-stone-200">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#D4B86A] mb-1">
              Focus Principle
            </h4>
            <blockquote className="text-xs italic leading-relaxed text-stone-700 dark:text-stone-300">
              "Open the app in under 10 seconds, know exactly what matters today, and start working."
            </blockquote>
          </div>
        </div>
      </div>
    </div>
  );
};
