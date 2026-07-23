import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Star,
  CheckCircle2,
  X,
  ArrowRight,
  Plus,
  Moon,
  Sun,
  Flame,
  Check
} from 'lucide-react';
import { Task } from '../types';

interface TomorrowPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
  onSetTomorrowTopThree: (taskIds: string[], reflection: string) => void;
  onAddTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  todayFocusMinutes: number;
  todayCompletedTasksCount: number;
}

export const TomorrowPlanModal: React.FC<TomorrowPlanModalProps> = ({
  isOpen,
  onClose,
  tasks,
  onSetTomorrowTopThree,
  onAddTask,
  todayFocusMinutes,
  todayCompletedTasksCount,
}) => {
  if (!isOpen) return null;

  const [step, setStep] = useState<number>(1);
  const [selectedTopIds, setSelectedTopIds] = useState<string[]>(
    tasks.filter((t) => t.isTopThree && t.status !== 'done').map((t) => t.id)
  );
  const [reflectionText, setReflectionText] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');

  // Active uncompleted tasks
  const uncompletedTasks = tasks.filter((t) => t.status !== 'done');

  const toggleSelectTask = (id: string) => {
    if (selectedTopIds.includes(id)) {
      setSelectedTopIds(selectedTopIds.filter((tId) => tId !== id));
    } else {
      if (selectedTopIds.length >= 3) {
        alert('You can choose up to 3 tasks for maximum focus!');
        return;
      }
      setSelectedTopIds([...selectedTopIds, id]);
    }
  };

  const handleQuickCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    onAddTask({
      title: newTaskTitle.trim(),
      priority: 'high',
      status: 'todo',
      dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      isTopThree: true,
    });

    setNewTaskTitle('');
  };

  const handleCompletePlan = () => {
    onSetTomorrowTopThree(selectedTopIds, reflectionText);

    confetti({
      particleCount: 80,
      spread: 90,
      origin: { y: 0.6 },
      colors: ['#D92243', '#F69D39', '#D4B86A'],
    });

    onClose();
  };

  const formatHours = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m}m`;
    return `${h}h ${m}m`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-stone-900 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-stone-200 dark:border-stone-800 space-y-6 animate-in fade-in zoom-in-95 relative">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-6 top-6 p-1.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F69D39] mb-1">
            <Moon className="w-4 h-4" />
            <span>Evening Reflection • Step {step} of 3</span>
          </div>
          <h3 className="text-2xl font-serif font-bold text-stone-900 dark:text-stone-50">
            {step === 1 && "Celebrate Today's Wins"}
            {step === 2 && "Choose Tomorrow's Top 3"}
            {step === 3 && 'Night Reflection & Rest'}
          </h3>
        </div>

        {/* STEP 1: Today's Summary */}
        {step === 1 && (
          <div className="space-y-4">
            <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
              Before closing your laptop, acknowledge your discipline and energy today.
            </p>

            <div className="grid grid-cols-2 gap-3 bg-amber-50/60 dark:bg-stone-800/60 p-4 rounded-2xl border border-[#D4B86A]/40 text-center">
              <div>
                <span className="text-[11px] font-bold text-stone-500 uppercase block">Focus Output</span>
                <span className="text-xl font-serif font-bold text-stone-900 dark:text-stone-100">
                  {formatHours(todayFocusMinutes)}
                </span>
              </div>
              <div>
                <span className="text-[11px] font-bold text-stone-500 uppercase block">Tasks Completed</span>
                <span className="text-xl font-serif font-bold text-stone-900 dark:text-stone-100">
                  {todayCompletedTasksCount} Wins
                </span>
              </div>
            </div>

            <button
              onClick={() => setStep(2)}
              className="w-full py-3 rounded-xl bg-[#D92243] hover:bg-[#B81935] text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md"
            >
              <span>Next: Set Tomorrow's Top 3</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STEP 2: Select Tomorrow's Top 3 */}
        {step === 2 && (
          <div className="space-y-4">
            <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
              Pick up to 3 priority tasks for tomorrow so you can open your computer with 100% clarity.
            </p>

            {/* Quick add task for tomorrow */}
            <form onSubmit={handleQuickCreateTask} className="flex gap-2">
              <input
                type="text"
                placeholder="Add a new priority task for tomorrow..."
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                className="flex-1 px-3.5 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-xs font-medium text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#D92243]"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-bold shrink-0"
              >
                Add
              </button>
            </form>

            <div className="max-h-52 overflow-y-auto space-y-2 pr-1">
              {uncompletedTasks.map((task) => {
                const isSelected = selectedTopIds.includes(task.id);

                return (
                  <button
                    key={task.id}
                    onClick={() => toggleSelectTask(task.id)}
                    className={`w-full text-left p-3 rounded-xl border flex items-center justify-between transition-all ${
                      isSelected
                        ? 'bg-red-50/80 dark:bg-stone-800 border-[#D92243] shadow-xs'
                        : 'bg-stone-50 dark:bg-stone-800/40 border-stone-200 dark:border-stone-800'
                    }`}
                  >
                    <span className="text-xs font-semibold text-stone-900 dark:text-stone-100 truncate pr-2">
                      {task.title}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isSelected ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#D92243] text-white flex items-center gap-1">
                          <Check className="w-3 h-3" />
                          Top 3
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold text-stone-400">
                          Select
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => setStep(1)}
                className="text-xs font-semibold text-stone-500 hover:underline"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="px-5 py-2.5 rounded-xl bg-[#D92243] hover:bg-[#B81935] text-white font-bold text-xs flex items-center gap-1.5"
              >
                <span>Next: Night Reflection</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Night Reflection */}
        {step === 3 && (
          <div className="space-y-4">
            <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
              Write a brief thought or intention for tomorrow. This will be stored in your Life Timeline.
            </p>

            <textarea
              rows={3}
              placeholder='e.g. "Tomorrow I will build with intense focus, execute backtests, and stay disciplined."'
              value={reflectionText}
              onChange={(e) => setReflectionText(e.target.value)}
              className="w-full p-3.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#F69D39]"
            />

            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => setStep(2)}
                className="text-xs font-semibold text-stone-500 hover:underline"
              >
                Back
              </button>
              <button
                onClick={handleCompletePlan}
                className="px-6 py-3 rounded-xl bg-[#D92243] hover:bg-[#B81935] text-white font-bold text-xs shadow-md flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-[#F69D39]" />
                <span>Save Tomorrow's Plan</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
