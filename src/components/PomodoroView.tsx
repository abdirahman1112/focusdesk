import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Timer as TimerIcon,
  CheckCircle2,
  Volume2,
  VolumeX,
  Target,
  Sparkles,
  Settings,
  Coffee,
  Flame,
  Bell
} from 'lucide-react';
import { Task, PomodoroSettings, SoundChoice } from '../types';
import { playNotificationSound } from '../utils/sound';

interface PomodoroViewProps {
  tasks: Task[];
  settings: PomodoroSettings;
  onUpdatePomodoroSettings: (newSettings: PomodoroSettings) => void;
  onLogFocusSession: (session: {
    taskId?: string;
    taskTitle?: string;
    durationMinutes: number;
    type: 'focus' | 'break';
  }) => void;
  preselectedTaskTitle?: string;
}

export const PomodoroView: React.FC<PomodoroViewProps> = ({
  tasks,
  settings,
  onUpdatePomodoroSettings,
  onLogFocusSession,
  preselectedTaskTitle = '',
}) => {
  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  const [focusMins, setFocusMins] = useState<number>(settings.focusDuration || 50);
  const [breakMins, setBreakMins] = useState<number>(settings.breakDuration || 10);
  const [customFocusInput, setCustomFocusInput] = useState<string>('');
  const [customBreakInput, setCustomBreakInput] = useState<string>('');

  const [timeLeft, setTimeLeft] = useState<number>(focusMins * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  // Selected task connection
  const [selectedTaskId, setSelectedTaskId] = useState<string>('');
  const [customTopic, setCustomTopic] = useState<string>('');

  // Auto cycle count
  const [completedSessionsCount, setCompletedSessionsCount] = useState<number>(0);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync settings when focusMins changes
  useEffect(() => {
    if (!isRunning) {
      const targetMins = mode === 'focus' ? focusMins : breakMins;
      setTimeLeft(targetMins * 60);
    }
  }, [focusMins, breakMins, mode, isRunning]);

  // Set initial task if passed via props
  useEffect(() => {
    if (preselectedTaskTitle) {
      const found = tasks.find((t) => t.title === preselectedTaskTitle);
      if (found) {
        setSelectedTaskId(found.id);
      } else {
        setCustomTopic(preselectedTaskTitle);
      }
    }
  }, [preselectedTaskTitle, tasks]);

  // Countdown effect
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, mode, focusMins, breakMins, selectedTaskId, customTopic]);

  // Browser Title update
  useEffect(() => {
    if (isRunning) {
      const m = Math.floor(timeLeft / 60);
      const s = timeLeft % 60;
      const formatted = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
      document.title = `(${formatted}) ${mode === 'focus' ? 'Focus' : 'Break'} — FocusDesk`;
    } else {
      document.title = 'FocusDesk — Personal Productivity System';
    }
  }, [timeLeft, isRunning, mode]);

  const handleTimerComplete = () => {
    setIsRunning(false);

    // Play notification sound if enabled
    if (settings.notificationSound) {
      playNotificationSound(settings.soundChoice);
    }

    if (mode === 'focus') {
      const currentTask = tasks.find((t) => t.id === selectedTaskId);
      const titleLog = currentTask ? currentTask.title : customTopic || 'General Deep Work';

      onLogFocusSession({
        taskId: selectedTaskId || undefined,
        taskTitle: titleLog,
        durationMinutes: focusMins,
        type: 'focus',
      });

      setCompletedSessionsCount((prev) => prev + 1);

      confetti({
        particleCount: 70,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#F69D39', '#D92243', '#D4B86A'],
      });

      // Switch to Break Mode
      setMode('break');
      setTimeLeft(breakMins * 60);

      if (settings.autoStartBreaks) {
        setIsRunning(true);
      }
    } else {
      // Break complete, switch back to Focus
      onLogFocusSession({
        durationMinutes: breakMins,
        type: 'break',
      });

      setMode('focus');
      setTimeLeft(focusMins * 60);

      if (settings.autoStartFocus) {
        setIsRunning(true);
      }
    }
  };

  const toggleStartPause = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    const targetMins = mode === 'focus' ? focusMins : breakMins;
    setTimeLeft(targetMins * 60);
  };

  const handleSkip = () => {
    setIsRunning(false);
    if (mode === 'focus') {
      setMode('break');
      setTimeLeft(breakMins * 60);
    } else {
      setMode('focus');
      setTimeLeft(focusMins * 60);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const totalDurationSeconds = (mode === 'focus' ? focusMins : breakMins) * 60;
  const progressPercent =
    totalDurationSeconds > 0
      ? Math.min(100, Math.max(0, ((totalDurationSeconds - timeLeft) / totalDurationSeconds) * 100))
      : 0;

  const activeTask = tasks.find((t) => t.id === selectedTaskId);

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12">
      {/* Top Banner / Mode Toggle */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-stone-900 p-5 rounded-2xl border border-stone-200/80 dark:border-stone-800 shadow-xs">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center text-white ${
              mode === 'focus' ? 'bg-[#F69D39]' : 'bg-emerald-600'
            }`}
          >
            {mode === 'focus' ? <Flame className="w-5 h-5 fill-current" /> : <Coffee className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="font-serif font-bold text-lg text-stone-900 dark:text-stone-100">
              {mode === 'focus' ? 'Focus Session' : 'Resting Break'}
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {mode === 'focus'
                ? 'Eliminate distractions and execute with intensity'
                : 'Relax your mind, step away, and stretch'}
            </p>
          </div>
        </div>

        {/* Mode Selector Buttons */}
        <div className="flex items-center gap-1.5 bg-stone-100 dark:bg-stone-800 p-1.5 rounded-xl">
          <button
            onClick={() => {
              setIsRunning(false);
              setMode('focus');
              setTimeLeft(focusMins * 60);
            }}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              mode === 'focus'
                ? 'bg-[#F69D39] text-white shadow-xs'
                : 'text-stone-600 dark:text-stone-300 hover:text-stone-900'
            }`}
          >
            Focus ({focusMins}m)
          </button>
          <button
            onClick={() => {
              setIsRunning(false);
              setMode('break');
              setTimeLeft(breakMins * 60);
            }}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              mode === 'break'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-stone-600 dark:text-stone-300 hover:text-stone-900'
            }`}
          >
            Break ({breakMins}m)
          </button>
        </div>
      </div>

      {/* CORE TIMER DISPLAY CARD */}
      <div className="bg-gradient-to-b from-[#FFFDF9] to-[#FFF8ED] dark:from-[#181615] dark:to-[#121110] rounded-3xl p-8 sm:p-12 border border-[#F69D39]/30 shadow-md text-center relative overflow-hidden flex flex-col items-center justify-center">
        {/* Background glow circle */}
        <div
          className={`absolute w-80 h-80 rounded-full blur-3xl pointer-events-none transition-colors ${
            mode === 'focus' ? 'bg-[#F69D39]/10' : 'bg-emerald-500/10'
          }`}
        />

        {/* TASK CONNECTION DROPDOWN */}
        <div className="w-full max-w-md mb-8 relative z-10">
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-2">
            What are you focusing on?
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <select
              value={selectedTaskId}
              onChange={(e) => {
                setSelectedTaskId(e.target.value);
                if (e.target.value) setCustomTopic('');
              }}
              className="flex-1 px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#F69D39]"
            >
              <option value="">-- Choose from Active Tasks --</option>
              {tasks
                .filter((t) => t.status !== 'done')
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.isTopThree ? '⭐ [Top 3] ' : ''}
                    {t.title}
                  </option>
                ))}
            </select>

            <span className="text-xs text-stone-400 self-center hidden sm:inline">OR</span>

            <input
              type="text"
              placeholder="Or custom topic..."
              value={customTopic}
              disabled={!!selectedTaskId}
              onChange={(e) => setCustomTopic(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#F69D39] disabled:opacity-50"
            />
          </div>

          {(activeTask || customTopic) && (
            <div className="mt-2.5 text-xs text-[#F69D39] font-bold flex items-center justify-center gap-1.5">
              <Target className="w-3.5 h-3.5" />
              <span>Current Target: {activeTask ? activeTask.title : customTopic}</span>
            </div>
          )}
        </div>

        {/* CIRCULAR DIGITAL TIMER */}
        <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center mb-8 relative z-10">
          <svg className="w-full h-full transform -rotate-90">
            {/* Background ring */}
            <circle
              cx="50%"
              cy="50%"
              r="44%"
              className="stroke-stone-200 dark:stroke-stone-800 fill-none stroke-[8]"
            />
            {/* Active progress ring */}
            <circle
              cx="50%"
              cy="50%"
              r="44%"
              style={{
                strokeDasharray: '276%',
                strokeDashoffset: `${276 - (276 * progressPercent) / 100}%`,
              }}
              className={`fill-none stroke-[10] stroke-linecap-round transition-all duration-500 ${
                mode === 'focus' ? 'stroke-[#F69D39]' : 'stroke-emerald-500'
              }`}
            />
          </svg>

          {/* Center Digital Clock Display */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl sm:text-6xl font-extrabold tracking-tight font-mono text-stone-900 dark:text-stone-50 drop-shadow-xs">
              {formatTime(timeLeft)}
            </span>
            <span className="text-xs font-bold uppercase tracking-widest text-stone-500 dark:text-stone-400 mt-2">
              {mode === 'focus' ? 'Deep Work' : 'Rest Break'}
            </span>
          </div>
        </div>

        {/* TIMER ACTION CONTROLS */}
        <div className="flex items-center gap-4 relative z-10">
          <button
            onClick={handleReset}
            id="pomodoro-reset-btn"
            title="Reset timer"
            className="p-3 rounded-full bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-300 dark:hover:bg-stone-700 transition-all"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            onClick={toggleStartPause}
            id="pomodoro-play-pause-btn"
            className={`px-8 py-4 rounded-2xl font-bold text-white text-base shadow-lg transition-all transform active:scale-95 flex items-center gap-2 ${
              mode === 'focus'
                ? 'bg-[#F69D39] hover:bg-[#E58C28] shadow-[#F69D39]/30'
                : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/30'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="w-5 h-5 fill-current" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current ml-0.5" />
                <span>Start Session</span>
              </>
            )}
          </button>

          <button
            onClick={handleSkip}
            id="pomodoro-skip-btn"
            title="Skip session"
            className="p-3 rounded-full bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-300 dark:hover:bg-stone-700 transition-all"
          >
            <SkipForward className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* TIMER PRESETS & CYCLE SETTINGS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Preset Duration Picker */}
        <div className="bg-white dark:bg-stone-900 p-6 rounded-2xl border border-stone-200/80 dark:border-stone-800 shadow-xs space-y-4">
          <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <TimerIcon className="w-4 h-4 text-[#F69D39]" />
            <span>Focus Duration Presets</span>
          </h3>

          <div className="grid grid-cols-3 gap-2">
            {[25, 30, 45, 50, 60].map((mins) => (
              <button
                key={mins}
                onClick={() => {
                  setIsRunning(false);
                  setFocusMins(mins);
                  if (mode === 'focus') setTimeLeft(mins * 60);
                }}
                className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                  focusMins === mins && mode === 'focus'
                    ? 'bg-[#F69D39] text-white border-[#F69D39] shadow-xs'
                    : 'bg-stone-50 dark:bg-stone-800/60 border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100'
                }`}
              >
                {mins} Mins
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="number"
              min="1"
              max="180"
              placeholder="Custom duration..."
              value={customFocusInput}
              onChange={(e) => setCustomFocusInput(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-xs font-semibold text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#F69D39]"
            />
            <button
              onClick={() => {
                const val = parseInt(customFocusInput, 10);
                if (val && val > 0) {
                  setIsRunning(false);
                  setFocusMins(val);
                  if (mode === 'focus') setTimeLeft(val * 60);
                  setCustomFocusInput('');
                }
              }}
              className="px-3.5 py-2 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-bold hover:bg-stone-800"
            >
              Set
            </button>
          </div>
        </div>

        {/* Automatic Cycle & Sound Settings */}
        <div className="bg-white dark:bg-stone-900 p-6 rounded-2xl border border-stone-200/80 dark:border-stone-800 shadow-xs space-y-4">
          <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <Settings className="w-4 h-4 text-[#D92243]" />
            <span>Automatic Cycle & Alerts</span>
          </h3>

          <div className="space-y-3 text-xs font-semibold">
            <label className="flex items-center justify-between p-2.5 rounded-xl bg-stone-50 dark:bg-stone-800/60 cursor-pointer">
              <span className="text-stone-800 dark:text-stone-200">
                Auto-start Breaks after Focus
              </span>
              <input
                type="checkbox"
                checked={settings.autoStartBreaks}
                onChange={(e) =>
                  onUpdatePomodoroSettings({
                    ...settings,
                    autoStartBreaks: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-[#F69D39] rounded"
              />
            </label>

            <label className="flex items-center justify-between p-2.5 rounded-xl bg-stone-50 dark:bg-stone-800/60 cursor-pointer">
              <span className="text-stone-800 dark:text-stone-200">
                Auto-start Focus after Break
              </span>
              <input
                type="checkbox"
                checked={settings.autoStartFocus}
                onChange={(e) =>
                  onUpdatePomodoroSettings({
                    ...settings,
                    autoStartFocus: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-[#F69D39] rounded"
              />
            </label>

            <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-800/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-stone-800 dark:text-stone-200 flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-[#F69D39]" />
                  <span>Audio Alert Tone</span>
                </span>
                <button
                  onClick={() => playNotificationSound(settings.soundChoice)}
                  className="text-[11px] font-bold text-[#D92243] hover:underline"
                >
                  Test Sound
                </button>
              </div>

              <select
                value={settings.soundChoice}
                onChange={(e) =>
                  onUpdatePomodoroSettings({
                    ...settings,
                    soundChoice: e.target.value as SoundChoice,
                  })
                }
                className="w-full px-3 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-xs font-semibold"
              >
                <option value="chime">Soft Chime (Double-Tone)</option>
                <option value="bell">Zen Bell</option>
                <option value="beep">Digital Beep</option>
                <option value="gong">Deep Gong</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
