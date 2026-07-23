import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Trash2,
  FileText,
  Save,
  Tag,
  Clock,
  Check,
  BookOpen
} from 'lucide-react';
import { Note } from '../types';

interface NotesViewProps {
  notes: Note[];
  onAddNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateNote: (note: Note) => void;
  onDeleteNote: (noteId: string) => void;
}

export const NotesView: React.FC<NotesViewProps> = ({
  notes,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
}) => {
  const [selectedNoteId, setSelectedNoteId] = useState<string>(
    notes[0]?.id || ''
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [isSaved, setIsSaved] = useState(false);

  // Active note editor state
  const activeNote = notes.find((n) => n.id === selectedNoteId) || notes[0];

  const [title, setTitle] = useState(activeNote?.title || '');
  const [content, setContent] = useState(activeNote?.content || '');
  const [tagsInput, setTagsInput] = useState(activeNote?.tags.join(', ') || '');

  // Keep editor state in sync when selected note changes
  useEffect(() => {
    if (activeNote) {
      setTitle(activeNote.title);
      setContent(activeNote.content);
      setTagsInput(activeNote.tags.join(', '));
    }
  }, [selectedNoteId, activeNote?.id]);

  // Auto-save debounce effect
  useEffect(() => {
    if (!activeNote) return;

    const timer = setTimeout(() => {
      const parsedTags = tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      if (
        title !== activeNote.title ||
        content !== activeNote.content ||
        tagsInput !== activeNote.tags.join(', ')
      ) {
        onUpdateNote({
          ...activeNote,
          title: title || 'Untitled Note',
          content,
          tags: parsedTags,
          updatedAt: new Date().toISOString(),
        });
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 2000);
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [title, content, tagsInput]);

  const handleCreateNewNote = () => {
    const newNoteObj = {
      title: 'New Idea & Reflections',
      content: '',
      tags: ['Ideas'],
    };
    onAddNote(newNoteObj);
  };

  // Collect all unique tags
  const allTags = Array.from(new Set(notes.flatMap((n) => n.tags)));

  // Filter notes
  const filteredNotes = notes.filter((n) => {
    const matchesSearch =
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTag =
      selectedTag === 'all' || n.tags.includes(selectedTag);
    return matchesSearch && matchesTag;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-stone-900 p-5 rounded-2xl border border-stone-200/80 dark:border-stone-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#D92243]" />
            <h2 className="font-serif font-bold text-xl text-stone-900 dark:text-stone-100">
              Personal Notebook
            </h2>
          </div>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
            Store ideas, thoughts, reflections, and lessons learned. Auto-saved as you write.
          </p>
        </div>

        <button
          onClick={handleCreateNewNote}
          id="notes-create-new-btn"
          className="px-4 py-2.5 rounded-xl bg-[#D92243] hover:bg-[#B81935] text-white text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>New Note</span>
        </button>
      </div>

      {/* Main Grid: Left Notes List + Right Editor */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 min-h-[600px]">
        {/* Left Column: Note List (4 cols) */}
        <div className="md:col-span-4 bg-white dark:bg-stone-900 rounded-2xl p-4 border border-stone-200/80 dark:border-stone-800 shadow-xs flex flex-col">
          {/* Search & Tag Filter */}
          <div className="space-y-2 mb-4 pb-3 border-b border-stone-100 dark:border-stone-800">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#D92243]"
              />
            </div>

            {allTags.length > 0 && (
              <div className="flex items-center gap-1 overflow-x-auto py-1 scrollbar-none">
                <button
                  onClick={() => setSelectedTag('all')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all ${
                    selectedTag === 'all'
                      ? 'bg-[#D92243] text-white'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400'
                  }`}
                >
                  All
                </button>
                {allTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setSelectedTag(tag)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all ${
                      selectedTag === tag
                        ? 'bg-[#D92243] text-white'
                        : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400'
                    }`}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Notes Cards Container */}
          <div className="space-y-2 flex-1 overflow-y-auto max-h-[500px] pr-1">
            {filteredNotes.length === 0 ? (
              <div className="text-center py-12 text-stone-400 text-xs italic">
                No notes found. Click "New Note" to create one.
              </div>
            ) : (
              filteredNotes.map((note) => {
                const isSelected = activeNote?.id === note.id;

                return (
                  <button
                    key={note.id}
                    onClick={() => setSelectedNoteId(note.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                      isSelected
                        ? 'bg-red-50/60 dark:bg-stone-800 border-[#D92243] shadow-xs'
                        : 'bg-stone-50/40 dark:bg-stone-800/40 border-stone-200/60 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700'
                    }`}
                  >
                    <h4
                      className={`font-semibold text-xs leading-snug mb-1 truncate ${
                        isSelected
                          ? 'text-[#D92243] font-bold'
                          : 'text-stone-900 dark:text-stone-100'
                      }`}
                    >
                      {note.title || 'Untitled Note'}
                    </h4>

                    <p className="text-[11px] text-stone-500 dark:text-stone-400 line-clamp-2 leading-relaxed mb-2">
                      {note.content || 'Empty note...'}
                    </p>

                    <div className="flex items-center justify-between text-[10px] text-stone-400">
                      <span>{new Date(note.updatedAt).toLocaleDateString()}</span>
                      {note.tags.length > 0 && (
                        <span className="text-[#F69D39] font-medium">
                          #{note.tags[0]}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Note Editor (8 cols) */}
        <div className="md:col-span-8 bg-white dark:bg-stone-900 rounded-2xl p-6 border border-stone-200/80 dark:border-stone-800 shadow-xs flex flex-col justify-between">
          {activeNote ? (
            <div className="space-y-4 flex-1 flex flex-col">
              {/* Editor Header Bar */}
              <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#D92243]" />
                  <span className="text-xs font-semibold text-stone-400">
                    Editing Note
                  </span>
                  {isSaved && (
                    <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 animate-in fade-in">
                      <Check className="w-3 h-3" />
                      Auto-saved
                    </span>
                  )}
                </div>

                <button
                  onClick={() => onDeleteNote(activeNote.id)}
                  title="Delete note"
                  className="p-1.5 rounded-lg text-stone-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all text-xs flex items-center gap-1 font-semibold"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>

              {/* Title Input */}
              <input
                type="text"
                placeholder="Note Title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-xl font-serif font-bold text-stone-900 dark:text-stone-50 bg-transparent border-b border-stone-200/60 dark:border-stone-800 pb-2 focus:outline-none focus:border-[#D92243]"
              />

              {/* Tags Input */}
              <div className="flex items-center gap-2">
                <Tag className="w-3.5 h-3.5 text-[#F69D39]" />
                <input
                  type="text"
                  placeholder="Tags comma separated (e.g. Ideas, Forex, Strategy)..."
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  className="flex-1 bg-stone-50 dark:bg-stone-800/60 px-3 py-1.5 rounded-lg border border-stone-200/60 dark:border-stone-700 text-xs text-stone-800 dark:text-stone-200 focus:outline-none focus:ring-1 focus:ring-[#F69D39]"
                />
              </div>

              {/* Note Content Textarea */}
              <textarea
                rows={16}
                placeholder="Type your thoughts, reflections, lessons, or plans here..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full flex-1 p-4 rounded-xl bg-stone-50/50 dark:bg-stone-800/30 border border-stone-200/60 dark:border-stone-800 text-stone-900 dark:text-stone-100 text-sm leading-relaxed font-sans focus:outline-none focus:ring-2 focus:ring-[#D92243]/30 resize-none"
              />
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-stone-400">
              <FileText className="w-12 h-12 stroke-1 mb-3 text-stone-300" />
              <p className="text-sm font-semibold">Select or create a note to start writing.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
