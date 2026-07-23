import { Task, Note, TimelineEntry, UserSettings, PomodoroSession, TomorrowPlan } from '../types';

const STORAGE_KEY_TASKS = 'focusdesk_tasks_v1';
const STORAGE_KEY_NOTES = 'focusdesk_notes_v1';
const STORAGE_KEY_TIMELINE = 'focusdesk_timeline_v1';
const STORAGE_KEY_SETTINGS = 'focusdesk_settings_v1';
const STORAGE_KEY_SESSIONS = 'focusdesk_sessions_v1';
const STORAGE_KEY_TOMORROW = 'focusdesk_tomorrow_v1';

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'light',
  username: 'Alex',
  pomodoro: {
    focusDuration: 50,
    breakDuration: 10,
    autoStartBreaks: true,
    autoStartFocus: false,
    notificationSound: true,
    soundChoice: 'chime',
  },
};

const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Build FocusDesk Productivity Architecture',
    description: 'Set up core modules, Daily Top 3, Kanban board, Pomodoro timer, and Life Timeline.',
    priority: 'high',
    status: 'doing',
    dueDate: new Date().toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    isTopThree: true,
    focusTimeMinutes: 100,
  },
  {
    id: 'task-2',
    title: 'Forex Backtesting & Risk Strategy',
    description: 'Review EUR/USD and GBP/JPY setup patterns for key session liquidity sweeps.',
    priority: 'high',
    status: 'todo',
    dueDate: new Date().toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    isTopThree: true,
    focusTimeMinutes: 0,
  },
  {
    id: 'task-3',
    title: 'Evening Workout & Stretching Session',
    description: '45-minute strength routine followed by deep recovery mobility exercises.',
    priority: 'medium',
    status: 'todo',
    dueDate: new Date().toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 3600000 * 8).toISOString(),
    isTopThree: true,
    focusTimeMinutes: 0,
  },
  {
    id: 'task-4',
    title: 'Refine Weekly Knowledge Vault & Notes',
    description: 'Synthesize mental models and takeaways from recent growth books.',
    priority: 'low',
    status: 'done',
    dueDate: new Date().toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    completedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    isTopThree: false,
    focusTimeMinutes: 50,
  },
  {
    id: 'task-5',
    title: 'Set up Portfolio Review Roadmap',
    description: 'List strategic quarterly goals and clear high-value milestones.',
    priority: 'medium',
    status: 'todo',
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    createdAt: new Date().toISOString(),
    isTopThree: false,
    focusTimeMinutes: 0,
  },
];

const INITIAL_NOTES: Note[] = [
  {
    id: 'note-1',
    title: 'Principle: Deep Work & Flow State',
    content: `# Deep Work Principles\n\n1. Open the app in under 10 seconds, know exactly what matters today, and start working.\n2. Protect your peak energy hours for high-value execution.\n3. Daily Top 3 eliminates decision fatigue and guarantees progress.`,
    tags: ['Mindset', 'Productivity'],
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'note-2',
    title: 'Trading & Market Execution Rules',
    content: `Always adhere strictly to defined risk parameters.\n- Max 1% risk per trade setup.\n- Wait for candle close confirmation before entering.\n- Document setup rationale in trade logs.`,
    tags: ['Forex', 'Strategy'],
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
];

const INITIAL_TIMELINE: TimelineEntry[] = [
  {
    id: 'time-1',
    date: new Date(Date.now() - 86400000 * 1).toISOString().split('T')[0],
    reflection: 'I built my productivity app architecture. I stayed disciplined and focused on clean, high-impact features.',
    tasksCompletedCount: 6,
    focusMinutesTotal: 220,
    pomodorosCompleted: 4,
    topAchievements: ['Designed FocusDesk Core UI', 'Completed 3 Forex Backtests', '10k Steps Workout'],
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: 'time-2',
    date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
    reflection: 'Solid progress today. Spent 4 deep hours learning and executing without distractions.',
    tasksCompletedCount: 5,
    focusMinutesTotal: 240,
    pomodorosCompleted: 5,
    topAchievements: ['Pushed Clean Code Updates', 'Read 20 pages of Atomic Habits'],
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
];

const INITIAL_SESSIONS: PomodoroSession[] = [
  {
    id: 'sess-1',
    taskId: 'task-1',
    taskTitle: 'Build FocusDesk Productivity Architecture',
    durationMinutes: 50,
    completedAt: new Date(Date.now() - 3600000 * 3).toISOString(),
    type: 'focus',
  },
  {
    id: 'sess-2',
    taskId: 'task-1',
    taskTitle: 'Build FocusDesk Productivity Architecture',
    durationMinutes: 50,
    completedAt: new Date(Date.now() - 3600000 * 1).toISOString(),
    type: 'focus',
  },
  {
    id: 'sess-3',
    taskId: 'task-4',
    taskTitle: 'Refine Weekly Knowledge Vault & Notes',
    durationMinutes: 50,
    completedAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    type: 'focus',
  },
];

export function getTodayDateString(): string {
  return new Date().toISOString().split('T')[0];
}

// Tasks
export function loadTasks(): Task[] {
  const data = localStorage.getItem(STORAGE_KEY_TASKS);
  if (!data) {
    saveTasks(INITIAL_TASKS);
    return INITIAL_TASKS;
  }
  try {
    return JSON.parse(data);
  } catch {
    return INITIAL_TASKS;
  }
}

export function saveTasks(tasks: Task[]): void {
  localStorage.setItem(STORAGE_KEY_TASKS, JSON.stringify(tasks));
}

// Notes
export function loadNotes(): Note[] {
  const data = localStorage.getItem(STORAGE_KEY_NOTES);
  if (!data) {
    saveNotes(INITIAL_NOTES);
    return INITIAL_NOTES;
  }
  try {
    return JSON.parse(data);
  } catch {
    return INITIAL_NOTES;
  }
}

export function saveNotes(notes: Note[]): void {
  localStorage.setItem(STORAGE_KEY_NOTES, JSON.stringify(notes));
}

// Timeline
export function loadTimeline(): TimelineEntry[] {
  const data = localStorage.getItem(STORAGE_KEY_TIMELINE);
  if (!data) {
    saveTimeline(INITIAL_TIMELINE);
    return INITIAL_TIMELINE;
  }
  try {
    return JSON.parse(data);
  } catch {
    return INITIAL_TIMELINE;
  }
}

export function saveTimeline(timeline: TimelineEntry[]): void {
  localStorage.setItem(STORAGE_KEY_TIMELINE, JSON.stringify(timeline));
}

// Sessions
export function loadSessions(): PomodoroSession[] {
  const data = localStorage.getItem(STORAGE_KEY_SESSIONS);
  if (!data) {
    saveSessions(INITIAL_SESSIONS);
    return INITIAL_SESSIONS;
  }
  try {
    return JSON.parse(data);
  } catch {
    return INITIAL_SESSIONS;
  }
}

export function saveSessions(sessions: PomodoroSession[]): void {
  localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sessions));
}

// Tomorrow Plan
export function loadTomorrowPlan(): TomorrowPlan | null {
  const data = localStorage.getItem(STORAGE_KEY_TOMORROW);
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
}

export function saveTomorrowPlan(plan: TomorrowPlan): void {
  localStorage.setItem(STORAGE_KEY_TOMORROW, JSON.stringify(plan));
}

// Settings
export function loadSettings(): UserSettings {
  const data = localStorage.getItem(STORAGE_KEY_SETTINGS);
  if (!data) {
    saveSettings(DEFAULT_SETTINGS);
    return DEFAULT_SETTINGS;
  }
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): void {
  localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
}

// Helper: Calculate streak in days
export function calculateStreak(timeline: TimelineEntry[], sessions: PomodoroSession[]): number {
  const activeDates = new Set<string>();
  
  // Collect dates with activity
  timeline.forEach(t => activeDates.add(t.date));
  sessions.forEach(s => {
    const d = s.completedAt.split('T')[0];
    activeDates.add(d);
  });

  const todayStr = getTodayDateString();
  activeDates.add(todayStr); // today counts if active

  let streak = 0;
  let checkDate = new Date();

  while (true) {
    const dateStr = checkDate.toISOString().split('T')[0];
    if (activeDates.has(dateStr)) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  return Math.max(1, streak);
}

// Export / Import Data Backup
export function exportAppData(): string {
  const payload = {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    tasks: loadTasks(),
    notes: loadNotes(),
    timeline: loadTimeline(),
    sessions: loadSessions(),
    settings: loadSettings(),
  };
  return JSON.stringify(payload, null, 2);
}

export function importAppData(jsonString: string): boolean {
  try {
    const parsed = JSON.parse(jsonString);
    if (parsed.tasks) saveTasks(parsed.tasks);
    if (parsed.notes) saveNotes(parsed.notes);
    if (parsed.timeline) saveTimeline(parsed.timeline);
    if (parsed.sessions) saveSessions(parsed.sessions);
    if (parsed.settings) saveSettings(parsed.settings);
    return true;
  } catch (e) {
    console.error('Import failed', e);
    return false;
  }
}
