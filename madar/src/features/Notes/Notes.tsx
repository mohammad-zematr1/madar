import React, { useState, useEffect, useCallback } from 'react'

export interface Note {
  id: string
  title: string
  content: string
  category: 'quick' | 'study' | 'project' | 'journal' | 'general'
  tags: string[]
  favorite: boolean
  archived: boolean
  createdAt: string
  updatedAt: string
}

export interface NoteFormValues {
  title: string
  content: string
  category: Note['category']
  tags: string[]
}

export function Notes() {
  const [notes, setNotes] = useState<Note[]>([])
  const [isCreating, setIsCreating] = useState(false)
  const [editingNote, setEditingNote] = useState<Note | null>(null)
  const [filter, setFilter] = useState<Note['archived'] | 'all'>('all')

  // Load notes from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('madar-notes')
    if (stored) {
      setNotes(JSON.parse(stored))
    }
  }, [])

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('madar-notes', JSON.stringify(notes))
  }, [notes])

  // Filter notes
  const filteredNotes = notes.filter((note) => {
    if (filter === 'all') return true
    if (filter === 'archived') return note.archived
    if (filter === 'active') return !note.archived
    return true
  })

  // Add note
  const addNote = useCallback(
    (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => {
      const newNote: Note = {
        id: `note-${Date.now()}`,
        ...note,
        favorite: false,
        archived: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      setNotes((prev) => [...prev, newNote])
    },
    []
  )

  // Update note
  const updateNote = useCallback(
    (noteId: string, updates: Partial<Note>) => {
      setNotes((prev) =>
        prev.map((note) =>
          note.id === noteId ? { ...note, ...updates, updatedAt: new Date().toISOString() } : note
        )
      )
    },
    []
  )

  // Toggle favorite
  const toggleFavorite = useCallback(
    (noteId: string) => {
      updateNote(noteId, { favorite: !notes.find((n) => n.id === noteId)?.favorite })
    },
    [notes]
  )

  // Toggle archive
  const toggleArchive = useCallback(
    (noteId: string) => {
      const note = notes.find((n) => n.id === noteId)
      updateNote(noteId, { archived: !note?.archived })
    },
    [notes]
  )

  // Delete note
  const deleteNote = useCallback(
    (noteId: string) => {
      setNotes((prev) => prev.filter((note) => note.id !== noteId))
    },
    []
  )

  // Note card component
  function NoteCard({
    note,
    onToggleFavorite,
    onToggleArchive,
    onDelete,
  }: {
    note: Note
    onToggleFavorite: (noteId: string) => void
    onToggleArchive: (noteId: string) => void
    onDelete: (noteId: string) => void
  }) {
    const isFavorite = note.favorite
    const isArchived = note.archived

    return (
      <div className={`card p-4 rounded-xl border border-border/30 hover:bg-bg-widget transition-colors ${isFavorite ? 'has-favorite' : ''}`}>
        <div className="flex items-start gap-3">
          {/* Favorite star */}
          <button
            className="p-1 rounded-lg hover:bg-bg-focus/50 text-burgundy-primary transition-colors"
            onClick={(e) => {
              e.stopPropagation()
              onToggleFavorite(note.id)
            }}
            aria-label={isFavorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
          >
            {isFavorite ? '★' : '☆'}
          </button>

          {/* Note content preview */}
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-text-primary line-clamp-1">
              {note.title}
            </h4>
            <p className="text-xs text-text-muted/60 line-clamp-2">
              {note.content.substring(0, 100)}{note.content.length > 100 ? '…' : ''}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-2 text-right">
          <button
            className="text-xs text-burgundy-primary hover:text-burgundy-primary/90 transition-colors"
            onClick={() => onToggleFavorite(note.id)}
            aria-label={isFavorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
          >
            {isFavorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
          </button>
          <button
            className="text-xs text-error hover:text-error/90 transition-colors ml-2"
            onClick={() => onToggleArchive(note.id)}
            aria-label={isArchived ? 'استعادة الملاحظة' : 'أرشفة الملاحظة'}
          >
            {isArchived ? 'استعادة' : 'أرشفة'}
          </button>
          <button
            className="text-xs text-error hover:text-error/90 transition-colors ml-2"
            onClick={() => onDelete(note.id)}
            aria-label="حذف الملاحظة"
          >
            حذف
          </button>
        </div>
      </div>
    )
  }

  // Note creation/modal
  const openCreateModal = useCallback(() => {
    setIsCreating(true)
  }, [])

  const closeCreateModal = useCallback(() => {
    setIsCreating(false)
  }, [])

  const handleCreateSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()
      const title = (e.target as HTMLFormElement).elements.title.value
      const content = (e.target as HTMLFormElement).elements.content.value
      const category = (e.target as HTMLFormElement).elements.category.value as Note['category']
      const tagsInput = (e.target as HTMLFormElement).elements.tags.value
      const tags = tagsInput.split(',').map((t: string) => t.trim()).filter((t: string) => t.length > 0)

      if (title.trim() && content.trim()) {
        addNote({
          title: title.trim(),
          content: content.trim(),
          category,
          tags,
        })
        closeCreateModal()
      }
    },
    [addNote, closeCreateModal]
  )

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      {/* Header with filter and add button */}
      <div className="border-b border-border border-border-light/50 bg-bg-secondary/80 backdrop-blur-sm">
        <div className="max-w-[1440px] mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-semibold">الملاحظات</h2>

            {/* Filter buttons */}
            <div className="flex gap-1">
              <button
                className={`px-3 py-1 rounded text-sm ${filter === 'all' ? 'bg-burgundy-primary text-white' : 'text-text-secondary hover:text-burgundy-primary transition-colors'}`}
                onClick={() => setFilter('all')}
                aria-label="عرض الكل"
              >
                الكل
              </button>
              <button
                className={`px-3 py-1 rounded text-sm ${filter === 'active' ? 'bg-burgundy-primary text-white' : 'text-text-secondary hover:text-burgundy-primary transition-colors'}`}
                onClick={() => setFilter('active')}
                aria-label="عرض الملاحظات النشطة"
              >
                نشطة
              </button>
              <button
                className={`px-3 py-1 rounded text-sm ${filter === 'archived' ? 'bg-burgundy-primary text-white' : 'text-text-secondary hover:text-burgundy-primary transition-colors'}`}
                onClick={() => setFilter('archived')}
                aria-label="عرض الملاحظاتالأرشفة"
              >
                أرشفة
              </button>
            </div>
          </div>

          <button
            className="p-2 rounded-lg hover:bg-widget-hover focus:outline-none focus:ring-2 focus:ring-focus transition-colors"
            onClick={() => openCreateModal()}
            aria-label="إضافة ملاحظة جديدة"
          >
            +
          </button>
        </div>
      </div>

      {/* Create note modal */}
      {isCreating && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-bg-widget rounded-lg p-6 w-full max-w-md border border-border/30">
            <h3 className="text-semibold text-text-primary mb-4">ملاحظة جديدة</h3>
            <form onSubmit={handleCreateSubmit} className="space-y-3">
              <div>
                <input
                  type="text"
                  name="title"
                  className="rounded-lg border border-border/30 p-2 w-full"
                  required
                  placeholder="عنوان الملاحظة"
                />
              </div>
              <textarea
                name="content"
                rows={3}
                className="rounded-lg border border-border/30 p-2 w-full h-24 resize-none"
                placeholder="محتوى الملاحظة"
              /></div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  name="category"
                  className="rounded-lg border border-border/30 p-2 w-full"
                >
                  <option value="quick">ملاحظة سريعة</option>
                  <option value="study">ملاحظة دراسة</option>
                  <option value="project">ملاحظة مشروع</option>
                  <option value="journal">يومية</option>
                  <option value="general">عام</option>
                </select>
                <input
                  type="text"
                  name="tags"
                  className="rounded-lg border border-border/30 p-2 w-full"
                  placeholder="علامات (مفصولة بفاصلة)"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-burgundy-primary text-white px-4 py-2 rounded-lg hover:bg-burgundy-primary/90 transition-colors"
                >
                  إنشاؤه
                </button>
                <button
                  type="button"
                  className="flex-1 bg-disabled text-disabled px-4 py-2 rounded-lg hover:bg-disabled/80 transition-colors"
                  onClick={() => closeCreateModal()}
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Notes grid */}
      <section className="p-4 pt-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredNotes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onToggleFavorite={toggleFavorite}
              onToggleArchive={toggleArchive}
              onDelete={deleteNote}
            />
          ))}

          {/* Empty state */}
          {filteredNotes.length === 0 && (
            <div className="col-span-3 py-8 text-text-muted text-center">
              <p className="text-lg">لا توجد ملاحظات</p>
              {filter !== 'all' && (
                <p className="mt-2 text-sm">لا توجد ملاحظات مطابقة للفلترة</p>
              )}
              <button
                className="mt-3 px-4 py-2 bg-bg-widget rounded-lg hover:bg-bg-secondary transition-colors"
                onClick={() => setFilter('all')}
              >
                عرض الكل
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default Notes