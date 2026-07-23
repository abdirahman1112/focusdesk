import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Calendar,
  Sparkles,
  Trophy,
  Clock,
  CheckCircle2,
  Edit3,
  Heart,
  Plus,
  Flame,
  Award
} from 'lucide-react';
import { TimelineEntry } from '../types';

interface TimelineViewProps {
  timeline: TimelineEntry[];
  onAddOrUpdateReflection: (reflection: string) => void;
  todayFocusMinutes: number;
  todayCompletedTasksCount: number;
  todayPomodorosCount: number;
}

export const TimelineView: React.FC<TimelineViewProps> = ({
  timeline,
  onAddOrUpdateReflection,
  todayFocusMinutes,
  todayCompletedTasksCount,
  todayPomodorosCount,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const todayEntry = timeline.find((t) => t.date === todayStr);

  const [reflectionInput, setReflectionInput] = useState(
    todayEntry?.reflection || ''
  );
  const [isEditingToday, setIsEditingToday] = useState(!todayEntry);

  const handleSaveReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reflectionInput.trim()) return;

    onAddOrUpdateReflection(reflectionInput.trim());
    setIsEditingToday(false);

    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.7 },
      colors: ['#D4B86A', '#D92243', '#F69D39'],
    });
  };

  const formatHours = (mins: number) => {
    const hours = (mins / 60).toFixed(1);
    return `${hours} hrs`;
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#FFFDF9] via-[#FFF5E5] to-[#FFF8ED] dark:from-[#181615] dark:to-[#121110] p-6 sm:p-8 rounded-3xl border border-[#D4B86A]/40 shadow-sm relative overflow-hidden">
        <div className="max-w-2xl relative z-10">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D4B86A] mb-1">
            <Award className="w-4 h-4" />
            <span>Life Timeline & Journey</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 dark:text-stone-50 leading-tight">
            Every day becomes a memory.
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mt-2 leading-relaxed">
            Look back at your discipline, achievements, and growth. At the end of the year, see how far you've come.
          </p>
        </div>
      </div>

      {/* TODAY'S MEMORY ENTRY / REFLECTION EDITOR */}
      <div className="bg-white dark:bg-stone-900 p-6 rounded-2xl border-2 border-[#D4B86A]/60 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#D4B86A]" />
            <h3 className="font-serif font-bold text-lg text-stone-900 dark:text-stone-100">
              Today's Memory ({new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })})
            </h3>
          </div>

          {!isEditingToday && (
            <button
              onClick={() => setIsEditingToday(true)}
              className="text-xs font-bold text-[#D92243] hover:underline flex items-center gap-1"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Reflection</span>
            </button>
          )}
        </div>

        {/* Today's Stats Bar */}
        <div className="grid grid-cols-3 gap-3 bg-amber-50/50 dark:bg-stone-800/60 p-3.5 rounded-xl text-center">
          <div>
            <span className="text-[10px] font-bold uppercase text-stone-500 block">Focus Time</span>
            <span className="text-sm font-bold font-serif text-stone-900 dark:text-stone-100">
              {formatHours(todayFocusMinutes)}
            </span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-stone-500 block">Tasks Done</span>
            <span className="text-sm font-bold font-serif text-stone-900 dark:text-stone-100">
              {todayCompletedTasksCount} Wins
            </span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-stone-500 block">Pomodoros</span>
            <span className="text-sm font-bold font-serif text-stone-900 dark:text-stone-100">
              {todayPomodorosCount} Sessions
            </span>
          </div>
        </div>

        {/* Reflection Form or Display */}
        {isEditingToday ? (
          <form onSubmit={handleSaveReflection} className="space-y-3">
            <label className="block text-xs font-bold text-stone-700 dark:text-stone-300">
              Write today's memory or lesson:
            </label>
            <textarea
              rows={3}
              required
              placeholder='e.g. "I built my productivity app. I stayed disciplined."'
              value={reflectionInput}
              onChange={(e) => setReflectionInput(e.target.value)}
              className="w-full p-3.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#D4B86A]"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-bold hover:bg-stone-800 shadow-xs"
              >
                Save Memory to Timeline
              </button>
            </div>
          </form>
        ) : (
          <blockquote className="p-4 rounded-xl bg-stone-50 dark:bg-stone-800/40 italic text-stone-800 dark:text-stone-200 text-sm leading-relaxed border-l-4 border-[#D4B86A]">
            "{todayEntry?.reflection}"
          </blockquote>
        )}
      </div>

      {/* CHRONOLOGICAL TIMELINE FEED */}
      <div className="space-y-6 relative before:absolute before:inset-0 before:left-4 sm:before:left-6 before:w-0.5 before:bg-stone-200 dark:before:bg-stone-800">
        {timeline.map((entry) => (
          <div
            key={entry.id}
            className="relative pl-10 sm:pl-14 transition-all hover:translate-x-1"
          >
            {/* Timeline Dot Marker */}
            <div className="absolute left-1.5 sm:left-3.5 top-1.5 w-6 h-6 rounded-full bg-[#D4B86A] text-white flex items-center justify-center shadow-xs ring-4 ring-white dark:ring-[#121110]">
              <Calendar className="w-3.5 h-3.5" />
            </div>

            {/* Memory Card */}
            <div className="bg-white dark:bg-stone-900 p-5 rounded-2xl border border-stone-200/80 dark:border-stone-800 shadow-xs space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 dark:border-stone-800 pb-2.5">
                <span className="font-serif font-bold text-base text-stone-900 dark:text-stone-100">
                  {new Date(entry.date + 'T00:00:00').toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>

                <div className="flex items-center gap-3 text-xs text-stone-500 font-medium">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#F69D39]" />
                    {formatHours(entry.focusMinutesTotal)} Focus
                  </span>
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    {entry.tasksCompletedCount} Wins
                  </span>
                </div>
              </div>

              {/* Reflection */}
              <p className="text-sm text-stone-800 dark:text-stone-200 italic leading-relaxed">
                "{entry.reflection}"
              </p>

              {/* Highlights tags if any */}
              {entry.topAchievements && entry.topAchievements.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {entry.topAchievements.map((ach, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 text-[11px] font-semibold"
                    >
                      ✓ {ach}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
