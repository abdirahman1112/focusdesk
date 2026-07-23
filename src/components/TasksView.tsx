import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Plus,
  Search,
  Star,
  Clock,
  Trash2,
  Edit2,
  ArrowRight,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  X,
  AlertCircle
} from 'lucide-react';
import { Task, TaskPriority, TaskStatus } from '../types';

interface TasksViewProps {
  tasks: Task[];
  onAddTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  onUpdateTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onToggleTopThree: (taskId: string) => void;
  onNavigateToPomodoro: (taskTitle: string) => void;
  isModalOpenExternal?: boolean;
  onCloseExternalModal?: () => void;
}

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onToggleTopThree,
  onNavigateToPomodoro,
  isModalOpenExternal = false,
  onCloseExternalModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State for modal
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [dueDate, setDueDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [isTopThree, setIsTopThree] = useState(false);

  const showModal = isModalOpen || isModalOpenExternal;

  const handleOpenCreateModal = () => {
    setEditingTask(null);
    setTitle('');
    setDescription('');
    setPriority('medium');
    setStatus('todo');
    setDueDate(new Date().toISOString().split('T')[0]);
    setIsTopThree(false);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description || '');
    setPriority(task.priority);
    setStatus(task.status);
    setDueDate(task.dueDate || new Date().toISOString().split('T')[0]);
    setIsTopThree(!!task.isTopThree);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    if (onCloseExternalModal) onCloseExternalModal();
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (editingTask) {
      const updated: Task = {
        ...editingTask,
        title: title.trim(),
        description: description.trim(),
        priority,
        status,
        dueDate,
        isTopThree,
        completedAt:
          status === 'done' && editingTask.status !== 'done'
            ? new Date().toISOString()
            : editingTask.completedAt,
      };
      onUpdateTask(updated);
    } else {
      onAddTask({
        title: title.trim(),
        description: description.trim(),
        priority,
        status,
        dueDate,
        isTopThree,
        completedAt: status === 'done' ? new Date().toISOString() : undefined,
      });
    }

    if (status === 'done') {
      confetti({
        particleCount: 40,
        spread: 50,
        origin: { y: 0.7 },
        colors: ['#D92243', '#F69D39', '#D4B86A'],
      });
    }

    handleCloseModal();
  };

  const handleMoveStatus = (task: Task, newStatus: TaskStatus) => {
    const isNowDone = newStatus === 'done';
    const updated: Task = {
      ...task,
      status: newStatus,
      completedAt: isNowDone ? new Date().toISOString() : undefined,
    };
    onUpdateTask(updated);

    if (isNowDone) {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#D92243', '#F69D39', '#D4B86A'],
      });
    }
  };

  // Filter tasks
  const filteredTasks = tasks.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesPriority =
      priorityFilter === 'all' || t.priority === priorityFilter;
    return matchesSearch && matchesPriority;
  });

  const columns: { id: TaskStatus; title: string; color: string }[] = [
    { id: 'todo', title: 'To Do', color: 'bg-stone-50 dark:bg-stone-900 border-stone-200' },
    { id: 'doing', title: 'Doing', color: 'bg-orange-50/40 dark:bg-stone-900 border-orange-200/60' },
    { id: 'done', title: 'Done', color: 'bg-emerald-50/40 dark:bg-stone-900 border-emerald-200/60' },
  ];

  // HTML5 Drag and Drop handlers
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetStatus: TaskStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    if (!taskId) return;
    const task = tasks.find((t) => t.id === taskId);
    if (task && task.status !== targetStatus) {
      handleMoveStatus(task, targetStatus);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Controls Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-stone-900 p-5 rounded-2xl border border-stone-200/80 dark:border-stone-800 shadow-xs">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1 max-w-2xl">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#D92243]"
            />
          </div>

          {/* Priority Filter */}
          <div className="flex items-center gap-1 bg-stone-100 dark:bg-stone-800 p-1 rounded-xl">
            {['all', 'high', 'medium', 'low'].map((p) => (
              <button
                key={p}
                onClick={() => setPriorityFilter(p)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all ${
                  priorityFilter === p
                    ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-xs'
                    : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Add Task Button */}
        <button
          onClick={handleOpenCreateModal}
          id="kanban-add-task-btn"
          className="px-4 py-2.5 rounded-xl bg-[#D92243] hover:bg-[#B81935] text-white text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>New Task</span>
        </button>
      </div>

      {/* 3-COLUMN KANBAN BOARD */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {columns.map((col) => {
          const colTasks = filteredTasks.filter((t) => t.status === col.id);

          return (
            <div
              key={col.id}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, col.id)}
              className={`rounded-2xl p-4 border ${col.color} flex flex-col min-h-[500px] transition-all`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-stone-200/60 dark:border-stone-800">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      col.id === 'todo'
                        ? 'bg-stone-400'
                        : col.id === 'doing'
                        ? 'bg-[#F69D39]'
                        : 'bg-emerald-500'
                    }`}
                  />
                  <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100">
                    {col.title}
                  </h3>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
                    {colTasks.length}
                  </span>
                </div>

                <button
                  onClick={() => {
                    setStatus(col.id);
                    handleOpenCreateModal();
                  }}
                  title={`Add to ${col.title}`}
                  className="p-1 rounded-lg hover:bg-stone-200 dark:hover:bg-stone-800 text-stone-500 dark:text-stone-400"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Column Cards Container */}
              <div className="space-y-3 flex-1">
                {colTasks.length === 0 ? (
                  <div className="border-2 border-dashed border-stone-200 dark:border-stone-800 rounded-xl p-6 text-center text-stone-400 text-xs italic">
                    No tasks in {col.title}
                  </div>
                ) : (
                  colTasks.map((task) => {
                    const isDone = task.status === 'done';

                    return (
                      <div
                        key={task.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task.id)}
                        className={`p-4 rounded-xl border bg-white dark:bg-stone-900 shadow-xs transition-all relative group cursor-grab active:cursor-grabbing ${
                          isDone
                            ? 'border-emerald-200 dark:border-emerald-900/50 opacity-80'
                            : 'border-stone-200/80 dark:border-stone-800 hover:border-[#D92243]/50 hover:shadow-md'
                        }`}
                      >
                        {/* Task Card Header */}
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                                task.priority === 'high'
                                  ? 'bg-[#D92243]/10 text-[#D92243]'
                                  : task.priority === 'medium'
                                  ? 'bg-[#F69D39]/10 text-[#F69D39]'
                                  : 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400'
                              }`}
                            >
                              {task.priority}
                            </span>

                            {task.isTopThree && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#D4B86A]/20 text-stone-800 dark:text-stone-200 flex items-center gap-1">
                                <Star className="w-3 h-3 text-[#D4B86A] fill-[#D4B86A]" />
                                Top 3
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => onToggleTopThree(task.id)}
                              title="Toggle Top 3"
                              className="p-1 rounded-md text-stone-400 hover:text-[#D4B86A]"
                            >
                              <Star
                                className={`w-3.5 h-3.5 ${
                                  task.isTopThree
                                    ? 'text-[#D4B86A] fill-[#D4B86A]'
                                    : 'text-stone-300'
                                }`}
                              />
                            </button>

                            <button
                              onClick={() => handleOpenEditModal(task)}
                              title="Edit task"
                              className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => onDeleteTask(task.id)}
                              title="Delete task"
                              className="p-1 rounded-md text-stone-400 hover:text-red-500"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Title & Description */}
                        <h4
                          className={`font-semibold text-sm text-stone-900 dark:text-stone-100 mb-1 leading-tight ${
                            isDone ? 'line-through text-stone-400 dark:text-stone-500' : ''
                          }`}
                        >
                          {task.title}
                        </h4>

                        {task.description && (
                          <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-2 mb-3 leading-relaxed">
                            {task.description}
                          </p>
                        )}

                        {/* Card Footer */}
                        <div className="mt-3 pt-2.5 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-[11px] text-stone-500">
                          {task.dueDate && (
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-stone-400" />
                              <span>{task.dueDate}</span>
                            </span>
                          )}

                          {/* Move Left / Right Controls */}
                          <div className="flex items-center gap-1 ml-auto">
                            {col.id !== 'todo' && (
                              <button
                                onClick={() =>
                                  handleMoveStatus(
                                    task,
                                    col.id === 'done' ? 'doing' : 'todo'
                                  )
                                }
                                title="Move Previous Column"
                                className="p-1 rounded-md bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200"
                              >
                                <ArrowLeft className="w-3 h-3" />
                              </button>
                            )}

                            {col.id !== 'done' && (
                              <button
                                onClick={() =>
                                  handleMoveStatus(
                                    task,
                                    col.id === 'todo' ? 'doing' : 'done'
                                  )
                                }
                                title="Move Next Column"
                                className="p-1 rounded-md bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:bg-stone-800"
                              >
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* CREATE / EDIT TASK MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-stone-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-stone-200 dark:border-stone-800 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-3">
              <h3 className="font-serif font-bold text-lg text-stone-900 dark:text-stone-100">
                {editingTask ? 'Edit Task' : 'Create New Task'}
              </h3>
              <button
                onClick={handleCloseModal}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTask} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1">
                  Task Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Complete Forex Strategy backtest"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#D92243]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Details, subtasks, or context..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#D92243]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#D92243]"
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1">
                    Status Column
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as TaskStatus)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#D92243]"
                  >
                    <option value="todo">To Do</option>
                    <option value="doing">Doing</option>
                    <option value="done">Done</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1">
                  Due Date
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#D92243]"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="modal-is-top-three"
                  checked={isTopThree}
                  onChange={(e) => setIsTopThree(e.target.checked)}
                  className="w-4 h-4 accent-[#D92243] rounded"
                />
                <label
                  htmlFor="modal-is-top-three"
                  className="text-xs font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-1 cursor-pointer"
                >
                  <Star className="w-3.5 h-3.5 text-[#D4B86A] fill-[#D4B86A]" />
                  <span>Pin as Today's Top 3 Win</span>
                </label>
              </div>

              <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-[#D92243] hover:bg-[#B81935] text-white shadow-xs"
                >
                  {editingTask ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
