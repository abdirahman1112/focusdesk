import React, { useState, useEffect } from 'react';
import {
  ActiveTab,
  Task,
  Note,
  TimelineEntry,
  UserSettings,
  PomodoroSettings,
  PomodoroSession
} from './types';
import {
  loadTasks,
  saveTasks,
  loadNotes,
  saveNotes,
  loadTimeline,
  saveTimeline,
  loadSessions,
  saveSessions,
  loadSettings,
  saveSettings,
  calculateStreak,
  getTodayDateString,
  DEFAULT_SETTINGS
} from './utils/storage';

import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { TasksView } from './components/TasksView';
import { PomodoroView } from './components/PomodoroView';
import { NotesView } from './components/NotesView';
import { TimelineView } from './components/TimelineView';
import { SettingsView } from './components/SettingsView';
import { TomorrowPlanModal } from './components/TomorrowPlanModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  // Application Data States
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [timeline, setTimeline] = useState<TimelineEntry[]>([]);
  const [sessions, setSessions] = useState<PomodoroSession[]>([]);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);

  // Modals & Navigation triggers
  const [isTomorrowPlanOpen, setIsTomorrowPlanOpen] = useState(false);
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
  const [preselectedPomodoroTask, setPreselectedPomodoroTask] = useState('');

  // Initial Load & Dark theme initialization
  useEffect(() => {
    const loadedTasks = loadTasks();
    const loadedNotes = loadNotes();
    const loadedTimeline = loadTimeline();
    const loadedSessions = loadSessions();
    const loadedSettings = loadSettings();

    setTasks(loadedTasks);
    setNotes(loadedNotes);
    setTimeline(loadedTimeline);
    setSessions(loadedSessions);
    setSettings(loadedSettings);

    if (loadedSettings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  // Today's Stats calculations
  const todayStr = getTodayDateString();

  const todaySessions = sessions.filter(
    (s) => s.type === 'focus' && s.completedAt.startsWith(todayStr)
  );

  const todayFocusMinutes = todaySessions.reduce(
    (acc, curr) => acc + curr.durationMinutes,
    0
  );

  const todayCompletedTasks = tasks.filter(
    (t) => t.status === 'done' && t.completedAt && t.completedAt.startsWith(todayStr)
  );

  const streak = calculateStreak(timeline, sessions);

  // TASK HANDLERS
  const handleAddTask = (newTaskData: Omit<Task, 'id' | 'createdAt'>) => {
    const created: Task = {
      ...newTaskData,
      id: `task-${Date.now()}`,
      createdAt: new Date().toISOString(),
      focusTimeMinutes: 0,
    };
    const updated = [created, ...tasks];
    setTasks(updated);
    saveTasks(updated);
  };

  const handleUpdateTask = (updatedTask: Task) => {
    const updated = tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t));
    setTasks(updated);
    saveTasks(updated);
  };

  const handleDeleteTask = (taskId: string) => {
    const updated = tasks.filter((t) => t.id !== taskId);
    setTasks(updated);
    saveTasks(updated);
  };

  const handleToggleTaskCompletion = (taskId: string) => {
    const updated = tasks.map((t) => {
      if (t.id === taskId) {
        const isDone = t.status === 'done';
        return {
          ...t,
          status: isDone ? ('todo' as const) : ('done' as const),
          completedAt: !isDone ? new Date().toISOString() : undefined,
        };
      }
      return t;
    });
    setTasks(updated);
    saveTasks(updated);
  };

  const handleToggleTopThree = (taskId: string) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;

    const currentTopThreeCount = tasks.filter((t) => t.isTopThree).length;
    if (!target.isTopThree && currentTopThreeCount >= 3) {
      alert("You already selected 3 tasks for Today's Top 3! Unpin one first.");
      return;
    }

    const updated = tasks.map((t) =>
      t.id === taskId ? { ...t, isTopThree: !t.isTopThree } : t
    );
    setTasks(updated);
    saveTasks(updated);
  };

  // NOTES HANDLERS
  const handleAddNote = (newNoteData: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => {
    const created: Note = {
      ...newNoteData,
      id: `note-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updated = [created, ...notes];
    setNotes(updated);
    saveNotes(updated);
  };

  const handleUpdateNote = (updatedNote: Note) => {
    const updated = notes.map((n) => (n.id === updatedNote.id ? updatedNote : n));
    setNotes(updated);
    saveNotes(updated);
  };

  const handleDeleteNote = (noteId: string) => {
    const updated = notes.filter((n) => n.id !== noteId);
    setNotes(updated);
    saveNotes(updated);
  };

  // POMODORO FOCUS SESSION LOGGER
  const handleLogFocusSession = (session: {
    taskId?: string;
    taskTitle?: string;
    durationMinutes: number;
    type: 'focus' | 'break';
  }) => {
    const newSession: PomodoroSession = {
      id: `sess-${Date.now()}`,
      taskId: session.taskId,
      taskTitle: session.taskTitle,
      durationMinutes: session.durationMinutes,
      completedAt: new Date().toISOString(),
      type: session.type,
    };

    const updatedSessions = [newSession, ...sessions];
    setSessions(updatedSessions);
    saveSessions(updatedSessions);

    // If session was linked to a task, increment its focusTimeMinutes
    if (session.taskId && session.type === 'focus') {
      const updatedTasks = tasks.map((t) => {
        if (t.id === session.taskId) {
          return {
            ...t,
            focusTimeMinutes: (t.focusTimeMinutes || 0) + session.durationMinutes,
          };
        }
        return t;
      });
      setTasks(updatedTasks);
      saveTasks(updatedTasks);
    }
  };

  // SETTINGS HANDLER
  const handleUpdateSettings = (newSettings: UserSettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
  };

  const handleUpdatePomodoroSettings = (newPomoSettings: PomodoroSettings) => {
    const updated = { ...settings, pomodoro: newPomoSettings };
    setSettings(updated);
    saveSettings(updated);
  };

  // TIMELINE REFLECTION HANDLER
  const handleAddOrUpdateReflection = (reflection: string) => {
    const existingIndex = timeline.findIndex((t) => t.date === todayStr);

    if (existingIndex >= 0) {
      const updated = [...timeline];
      updated[existingIndex] = {
        ...updated[existingIndex],
        reflection,
        focusMinutesTotal: todayFocusMinutes,
        tasksCompletedCount: todayCompletedTasks.length,
        pomodorosCompleted: todaySessions.length,
      };
      setTimeline(updated);
      saveTimeline(updated);
    } else {
      const newEntry: TimelineEntry = {
        id: `time-${Date.now()}`,
        date: todayStr,
        reflection,
        tasksCompletedCount: todayCompletedTasks.length,
        focusMinutesTotal: todayFocusMinutes,
        pomodorosCompleted: todaySessions.length,
        topAchievements: todayCompletedTasks.map((t) => t.title).slice(0, 3),
        createdAt: new Date().toISOString(),
      };
      const updated = [newEntry, ...timeline];
      setTimeline(updated);
      saveTimeline(updated);
    }
  };

  // TOMORROW PLANNING SUBMIT HANDLER
  const handleSetTomorrowTopThree = (taskIds: string[], reflection: string) => {
    // Unpin old top three and set new top three
    const updatedTasks = tasks.map((t) => ({
      ...t,
      isTopThree: taskIds.includes(t.id),
    }));
    setTasks(updatedTasks);
    saveTasks(updatedTasks);

    if (reflection.trim()) {
      handleAddOrUpdateReflection(reflection.trim());
    }
  };

  // RESET DEMO DATA
  const handleResetData = () => {
    localStorage.clear();
    window.location.reload();
  };

  const uncompletedTopThreeCount = tasks.filter((t) => t.isTopThree && t.status !== 'done').length;

  return (
    <div className="min-h-screen bg-[#FFF8ED] dark:bg-[#121110] text-stone-900 dark:text-stone-100 flex flex-col md:flex-row font-sans transition-colors">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenTomorrowPlan={() => setIsTomorrowPlanOpen(true)}
        uncompletedTopThreeCount={uncompletedTopThreeCount}
      />

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header Bar */}
        <Header
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          streak={streak}
          todayFocusMinutes={todayFocusMinutes}
          todayCompletedTasks={todayCompletedTasks.length}
        />

        {/* Dynamic View Canvas */}
        <main className="flex-1 p-4 sm:p-8 overflow-y-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              tasks={tasks}
              onToggleTaskCompletion={handleToggleTaskCompletion}
              onToggleTopThree={handleToggleTopThree}
              onNavigate={(tab) => setActiveTab(tab)}
              onOpenNewTaskModal={() => setIsNewTaskModalOpen(true)}
              onOpenTomorrowPlan={() => setIsTomorrowPlanOpen(true)}
              todayFocusMinutes={todayFocusMinutes}
              todayPomodoroCount={todaySessions.length}
              streak={streak}
            />
          )}

          {activeTab === 'tasks' && (
            <TasksView
              tasks={tasks}
              onAddTask={handleAddTask}
              onUpdateTask={handleUpdateTask}
              onDeleteTask={handleDeleteTask}
              onToggleTopThree={handleToggleTopThree}
              onNavigateToPomodoro={(title) => {
                setPreselectedPomodoroTask(title);
                setActiveTab('pomodoro');
              }}
              isModalOpenExternal={isNewTaskModalOpen}
              onCloseExternalModal={() => setIsNewTaskModalOpen(false)}
            />
          )}

          {activeTab === 'pomodoro' && (
            <PomodoroView
              tasks={tasks}
              settings={settings.pomodoro}
              onUpdatePomodoroSettings={handleUpdatePomodoroSettings}
              onLogFocusSession={handleLogFocusSession}
              preselectedTaskTitle={preselectedPomodoroTask}
            />
          )}

          {activeTab === 'notes' && (
            <NotesView
              notes={notes}
              onAddNote={handleAddNote}
              onUpdateNote={handleUpdateNote}
              onDeleteNote={handleDeleteNote}
            />
          )}

          {activeTab === 'timeline' && (
            <TimelineView
              timeline={timeline}
              onAddOrUpdateReflection={handleAddOrUpdateReflection}
              todayFocusMinutes={todayFocusMinutes}
              todayCompletedTasksCount={todayCompletedTasks.length}
              todayPomodorosCount={todaySessions.length}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              onResetData={handleResetData}
            />
          )}
        </main>
      </div>

      {/* Tomorrow Planning Modal */}
      <TomorrowPlanModal
        isOpen={isTomorrowPlanOpen}
        onClose={() => setIsTomorrowPlanOpen(false)}
        tasks={tasks}
        onSetTomorrowTopThree={handleSetTomorrowTopThree}
        onAddTask={handleAddTask}
        todayFocusMinutes={todayFocusMinutes}
        todayCompletedTasksCount={todayCompletedTasks.length}
      />
    </div>
  );
}
