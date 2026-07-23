import React, { useState } from 'react';
import {
  Settings,
  Sun,
  Moon,
  Volume2,
  Bell,
  Download,
  Upload,
  RotateCcw,
  User,
  Check,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { UserSettings, SoundChoice } from '../types';
import { playNotificationSound } from '../utils/sound';
import { exportAppData, importAppData } from '../utils/storage';

interface SettingsViewProps {
  settings: UserSettings;
  onUpdateSettings: (newSettings: UserSettings) => void;
  onResetData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onResetData,
}) => {
  const [usernameInput, setUsernameInput] = useState(settings.username);
  const [focusInput, setFocusInput] = useState(settings.pomodoro.focusDuration);
  const [breakInput, setBreakInput] = useState(settings.pomodoro.breakDuration);
  const [isSaved, setIsSaved] = useState(false);
  const [importStatus, setImportStatus] = useState<string>('');

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: UserSettings = {
      ...settings,
      username: usernameInput.trim() || 'Alex',
      pomodoro: {
        ...settings.pomodoro,
        focusDuration: Number(focusInput) || 50,
        breakDuration: Number(breakInput) || 10,
      },
    };
    onUpdateSettings(updated);

    if (updated.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  const handleExportJSON = () => {
    const dataStr = exportAppData();
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `focusdesk_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const success = importAppData(content);
      if (success) {
        setImportStatus('Data imported successfully! Reloading...');
        setTimeout(() => window.location.reload(), 1200);
      } else {
        setImportStatus('Failed to import backup file. Ensure it is valid JSON.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12">
      {/* Settings Header */}
      <div className="bg-white dark:bg-stone-900 p-6 rounded-2xl border border-stone-200/80 dark:border-stone-800 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#D92243] text-white flex items-center justify-center">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-serif font-bold text-xl text-stone-900 dark:text-stone-100">
              Settings & Preferences
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Customize FocusDesk defaults, sound chime, appearance, and backups.
            </p>
          </div>
        </div>

        {isSaved && (
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 animate-in fade-in">
            <Check className="w-4 h-4" />
            <span>Settings Saved</span>
          </span>
        )}
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* 1. PERSONAL PROFILE */}
        <div className="bg-white dark:bg-stone-900 p-6 rounded-2xl border border-stone-200/80 dark:border-stone-800 shadow-xs space-y-4">
          <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <User className="w-4 h-4 text-[#D92243]" />
            <span>Profile & Identity</span>
          </h3>

          <div className="max-w-md">
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1">
              Your Name / Greeting
            </label>
            <input
              type="text"
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#D92243]"
            />
          </div>
        </div>

        {/* 2. APPEARANCE MODE */}
        <div className="bg-white dark:bg-stone-900 p-6 rounded-2xl border border-stone-200/80 dark:border-stone-800 shadow-xs space-y-4">
          <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <Sun className="w-4 h-4 text-[#F69D39]" />
            <span>Appearance Theme</span>
          </h3>

          <div className="grid grid-cols-2 gap-4 max-w-md">
            <button
              type="button"
              onClick={() => {
                onUpdateSettings({ ...settings, theme: 'light' });
                document.documentElement.classList.remove('dark');
              }}
              className={`p-4 rounded-xl border flex items-center justify-between transition-all ${
                settings.theme === 'light'
                  ? 'border-[#D92243] bg-red-50/50 text-[#D92243] font-bold shadow-xs'
                  : 'border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <Sun className="w-4 h-4 text-[#F69D39]" />
                <span className="text-xs">Warm Cream Light</span>
              </div>
              {settings.theme === 'light' && <Check className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                onUpdateSettings({ ...settings, theme: 'dark' });
                document.documentElement.classList.add('dark');
              }}
              className={`p-4 rounded-xl border flex items-center justify-between transition-all ${
                settings.theme === 'dark'
                  ? 'border-[#D92243] bg-stone-800 text-white font-bold shadow-xs'
                  : 'border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <Moon className="w-4 h-4 text-purple-400" />
                <span className="text-xs">Focused Dark Theme</span>
              </div>
              {settings.theme === 'dark' && <Check className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* 3. POMODORO DEFAULTS & AUDIO */}
        <div className="bg-white dark:bg-stone-900 p-6 rounded-2xl border border-stone-200/80 dark:border-stone-800 shadow-xs space-y-4">
          <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-[#F69D39]" />
            <span>Pomodoro Defaults & Notification Sound</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1">
                Default Focus Duration (Mins)
              </label>
              <input
                type="number"
                min="1"
                max="180"
                value={focusInput}
                onChange={(e) => setFocusInput(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#F69D39]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1">
                Default Break Duration (Mins)
              </label>
              <input
                type="number"
                min="1"
                max="60"
                value={breakInput}
                onChange={(e) => setBreakInput(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#F69D39]"
              />
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-stone-100 dark:border-stone-800">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#D92243]" />
              <span className="text-xs font-bold text-stone-800 dark:text-stone-200">
                Chime Sound Alert
              </span>
            </div>

            <div className="flex items-center gap-3">
              <select
                value={settings.pomodoro.soundChoice}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    pomodoro: {
                      ...settings.pomodoro,
                      soundChoice: e.target.value as SoundChoice,
                    },
                  })
                }
                className="px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#D92243]"
              >
                <option value="chime">Soft Chime (Double Tone)</option>
                <option value="bell">Zen Bell</option>
                <option value="beep">Digital Beep</option>
                <option value="gong">Deep Gong</option>
              </select>

              <button
                type="button"
                onClick={() => playNotificationSound(settings.pomodoro.soundChoice)}
                className="px-3.5 py-2 rounded-xl bg-orange-100 dark:bg-stone-800 text-[#F69D39] text-xs font-bold hover:bg-[#F69D39] hover:text-white transition-all"
              >
                Test Sound
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-[#D92243] hover:bg-[#B81935] text-white font-bold text-xs shadow-md"
          >
            Save All Preferences
          </button>
        </div>
      </form>

      {/* 4. BACKUP & DATA RESET */}
      <div className="bg-white dark:bg-stone-900 p-6 rounded-2xl border border-stone-200/80 dark:border-stone-800 shadow-xs space-y-4">
        <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Data Backup & Export</span>
        </h3>

        <p className="text-xs text-stone-500 dark:text-stone-400">
          Your FocusDesk second brain is stored locally in your browser. Export periodic JSON backups or import existing data.
        </p>

        {importStatus && (
          <p className="text-xs font-bold text-[#D92243] bg-red-50 dark:bg-red-950/20 p-2.5 rounded-lg">
            {importStatus}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleExportJSON}
            className="px-4 py-2.5 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-bold hover:bg-stone-800 flex items-center gap-1.5 shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Backup JSON</span>
          </button>

          <label className="px-4 py-2.5 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 text-xs font-bold hover:bg-stone-200 cursor-pointer flex items-center gap-1.5">
            <Upload className="w-3.5 h-3.5" />
            <span>Import Backup</span>
            <input
              type="file"
              accept=".json"
              onChange={handleImportJSON}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={() => {
              if (
                confirm(
                  'Are you sure you want to reset all tasks, notes, and timeline data to seed defaults?'
                )
              ) {
                onResetData();
              }
            }}
            className="px-4 py-2.5 rounded-xl border border-red-200 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 text-xs font-bold flex items-center gap-1.5 ml-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </div>
    </div>
  );
};
