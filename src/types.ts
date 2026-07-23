export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'todo' | 'doing' | 'done';

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: string;
  createdAt: string;
  completedAt?: string;
  isTopThree?: boolean;
  focusTimeMinutes?: number;
}

export type SoundChoice = 'chime' | 'bell' | 'beep' | 'gong';

export interface PomodoroSettings {
  focusDuration: number; // in minutes
  breakDuration: number; // in minutes
  autoStartBreaks: boolean;
  autoStartFocus: boolean;
  notificationSound: boolean;
  soundChoice: SoundChoice;
}

export interface PomodoroSession {
  id: string;
  taskId?: string;
  taskTitle?: string;
  durationMinutes: number;
  completedAt: string;
  type: 'focus' | 'break';
}

export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface TimelineEntry {
  id: string;
  date: string; // YYYY-MM-DD
  reflection: string;
  tasksCompletedCount: number;
  focusMinutesTotal: number;
  pomodorosCompleted: number;
  topAchievements: string[];
  createdAt: string;
}

export interface TomorrowPlan {
  date: string; // YYYY-MM-DD
  topThreeIds: string[];
  reflection: string;
  isSubmitted: boolean;
}

export interface UserSettings {
  theme: 'light' | 'dark';
  username: string;
  pomodoro: PomodoroSettings;
}

export type ActiveTab = 'dashboard' | 'tasks' | 'pomodoro' | 'notes' | 'timeline' | 'settings';
