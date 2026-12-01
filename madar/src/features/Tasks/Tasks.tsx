import React, { useState, useEffect, useCallback } from 'react'

export interface Task {
  id: string
  title: string
  description?: string
  category: 'study' | 'work' | 'personal' | 'sport' | 'worship' | 'projects' | 'habits' | 'other'
  dueDate: string
  startDate?: string
  startTime?: string
  deadline?: string
  estimatedDuration?: number // in minutes
  priority: 'low' | 'medium' | 'high'
  status: 'inbox' | 'planned' | 'upcoming' | 'in-progress' | 'completed' | 'postponed' | 'overdue' | 'canceled'
  tags: string[]
  notes?: string
  attachments?: Attachment[]
  links?: string[]
  recurrence?: RecurrenceRule
  difficulty?: number // 1-5
  importance?: number // 1-5
  energyLevel?: 'low' | 'medium' | 'high'
  createdAt: string
  updatedAt: string
}

export interface Attachment {
  id: string
  name: string
  type: 'image' | 'document' | 'pdf' | 'audio' | 'link'
  url: string
  size?: number
}

export interface RecurrenceRule {
  type: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom'
  interval: number
  days?: number[] // for weekly
  monthDay?: number // for monthly
  endAfter?: number // occurrences
  endBy?: string // date string
}

export interface TaskFormValues {
  title: string
  description?: string
  category: Task['category']
  dueDate: string
  startTime?: string
  estimatedDuration?: number
  priority: Task['priority']
  status: Task['status']
  tags: string[]
  notes?: string
  attachments?: Attachment[]
  links?: string[]
  recurrence?: RecurrenceRule
  difficulty?: number
  importance?: number
  energyLevel?: 'low' | 'medium' | 'high'
}

export type TaskSort = 'due-date' | 'priority' | 'created' | 'alphabetical'
export type TaskFilter = 'all' | 'active' | 'completed' | 'overdue' | 'today'

export function TasksProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [filters, setFilters] = useState<{ filter: TaskFilter; sort: TaskSort }>({
    filter: 'all',
    sort: 'due-date',
  })
  const [isConnecting, setIsConnecting] = useState(false)

  // Load initial tasks from localStorage if available
  useEffect(() => {
    const stored = localStorage.getItem('madar-tasks')
    if (stored) {
      setTasks(JSON.parse(stored))
    }
  }, [])

  // Save tasks to localStorage on change
  useEffect(() => {
    localStorage.setItem('madar-tasks', JSON.stringify(tasks))
  }, [tasks])

  // Calculate overdue tasks
  useEffect(() => {
    const today = new Date()
    tasks.forEach((task) => {
      if (
        task.dueDate &&
        task.status !== 'completed' &&
        task.status !== 'canceled' &&
        new Date(task.dueDate) < today
      ) {
        // Mark as overdue if not already
        const existing = tasks.find((t) => t.id === task.id && t.status === 'overdue')
        if (!existing) {
          setTasks(
            tasks.map((t) =>
              t.id === task.id ? { ...t, status: 'overdue' } : t
            )
          )
        }
      }
    })
  }, [tasks])

  // Filter tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (filters.filter === 'all') return true
      if (filters.filter === 'active') return task.status !== 'completed' && task.status !== 'canceled'
      if (filters.filter === 'completed') return task.status === 'completed'
      if (filters.filter === 'overdue') {
        const today = new Date()
        return (
          task.dueDate &&
          new Date(task.dueDate) < today &&
          task.status !== 'completed' &&
          task.status !== 'canceled'
        )
      }
      if (filters.filter === 'today') {
        const today = new Date()
        const due = new Date(task.dueDate)
        return (
          due >= today &&
          due < new Date(today.getTime() + 24 * 60 * 60 * 1000)
        )
      }
      return true
    })
  }, [tasks, filters.filter])

  // Sort tasks
  const sortedTasks = useMemo(() => {
    const sorted = [...filteredTasks]
    switch (filters.sort) {
      case 'due-date':
        return sorted.sort((a, b) =>
          new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
        )
      case 'priority':
        return sorted.sort(
          (a, b) => (b.priority || 'low').localeCompare(a.priority || 'low')
        )
      case 'created':
        return sorted.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
      case 'alphabetical':
        return sorted.sort((a, b) => a.title.localeCompare(b.title))
      default:
        return sorted
    }
  }, [filteredTasks, filters.sort])

  // Add task
  const addTask = useCallback(
    (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
      const newTask: Task = {
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        ...task,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      setTasks((prev) => [...prev, newTask])
    },
    []
  )

  // Update task
  const updateTask = useCallback(
    (taskId: string, updates: Partial<Task>) => {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === taskId
            ? { ...task, ...updates, updatedAt: new Date().toISOString() }
            : task
        )
      )
    },
    []
  )

  // Complete task
  const completeTask = useCallback(
    (taskId: string) => {
      updateTask(taskId, { status: 'completed' })
    },
    [updateTask]
  )

  // Postpone task
  const postponeTask = useCallback(
    (taskId: string, newDueDate: string) => {
      updateTask(taskId, {
        status: 'postponed',
        dueDate: newDueDate,
      })
    },
    [updateTask]
  )

  // Cancel task
  const cancelTask = useCallback(
    (taskId: string) => {
      updateTask(taskId, { status: 'canceled' })
    },
    [updateTask]
  )

  // Delete task
  const deleteTask = useCallback(
    (taskId: string) => {
      setTasks((prev) => prev.filter((task) => task.id !== taskId))
    },
    []
  )

  // Toggle task status (in-progress <-> planned)
  const toggleTaskStatus = useCallback(
    (taskId: string) => {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === taskId
            ? {
                ...task,
                status:
                  task.status === 'planned'
                    ? 'in-progress'
                    : task.status === 'in-progress'
                    ? 'planned'
                    : task.status,
                updatedAt: new Date().toISOString(),
              }
            : task
        )
      )
    },
    []
  )

  // Get today's tasks
  const getTodayTasks = useCallback(() => {
    const today = new Date()
    return tasks.filter((task) => {
      const due = new Date(task.dueDate)
      return (
        due >= today &&
        due < new Date(today.getTime() + 24 * 60 * 60 * 1000)
      )
    })
  }, [tasks])

  // Get overdue tasks
  const getOverdueTasks = useCallback(() => {
    const today = new Date()
    return tasks.filter((task) => {
      const due = new Date(task.dueDate)
      return (
        task.status !== 'completed' &&
        task.status !== 'canceled' &&
        due < today
      )
    })
  }, [tasks])

  // Get tasks by category
  const getTasksByCategory = useCallback(
    (category: Task['category']) => {
      return tasks.filter((task) => task.category === category)
    },
    [tasks]
  )

  // Get tasks by status
  const getTasksByStatus = useCallback(
    (status: Task['status']) => {
      return tasks.filter((task) => task.status === status)
    },
    [tasks]
  )

  // Search tasks
  const searchTasks = useCallback(
    (query: string) => {
      const lowercaseQuery = query.toLowerCase()
      return tasks.filter(
        (task) =>
          task.title.toLowerCase().includes(lowercaseQuery) ||
          (task.description &&
            task.description.toLowerCase().includes(lowercaseQuery)) ||
          task.tags.some((tag) => tag.toLowerCase().includes(lowercaseQuery))
      )
    },
    [tasks]
  )

  return (
    <div>
      {/* Filter and Sort Controls */}
      <div className="bg-bg-widget border border-border/30 rounded-xl p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label className="block text-text-secondary text-sm mb-1">
              عرض
              <select
                className="w-full rounded-lg border border-border/30 p-2 focus:outline-none focus:ring-2 focus:ring-focus"
                onChange={(e) => setFilters((prev) => ({ ...prev, filter: e.target.value as TaskFilter }))}
              >
                <option value="all">الكل</option>
                <option value="active">نشطة</option>
                <option value="completed">مكتملة</option>
                <option value="overdue">متأخرة</option>
                <option value="today">اليوم</option>
              </select>
            </label>
          </div>
          <div>
            <label className="block text-text-secondary text-sm mb-1">
              تصنيف
              <select
                className="w-full rounded-lg border border-border/30 p-2 focus:outline-none focus:ring-2 focus:ring-focus"
                onChange={(e) => setFilters((prev) => ({ ...prev, sort: e.target.value as TaskSort }))}
              >
                <option value="due-date">تاريخ الاستحقاق</option>
                <option value="priority">الأولوية</option>
                <option value="created">تاريخ الإنشاء</option>
                <option value="alphabetical">أحرف أبجدية</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      {/* Add Task Button */}
      <div className="mb-4">
        <button
          className="w-full bg-burgundy-primary text-white px-4 py-2 rounded-lg hover:bg-burgundy-primary/90 transition-colors flex items-center justify-center gap-2"
          onClick={() => openAddTaskModal()}
          aria-label="إضافة مهمة جديدة"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 5v14M12 5l5 7H4l5-7H12z" />
          </svg>
          مهمة جديدة
        </button>
      </div>

      {/* Tasks List */}
      <div className="space-y-3">
        {sortedTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onToggle={toggleTaskStatus}
            onUpdate={updateTask}
            onDelete={deleteTask}
            onPostpone={postponeTask}
            onComplete={completeTask}
          />
        ))}

        {/* Empty state */}
        {sortedTasks.length === 0 && (
          <div className="col-span-full py-8 text-text-muted text-center">
            <p className="text-lg">لا توجد مهام حالياً</p>
            <button
              className="mt-3 px-4 py-2 bg-bg-widget rounded-lg hover:bg-bg-secondary transition-colors"
              onClick={() => openAddTaskModal()}
            >
              إضافة مهمة أولى
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function TaskCard({
  task,
  onToggle,
  onUpdate,
  onDelete,
  onPostpone,
  onComplete,
}: {
  task: Task
  onToggle: (taskId: string) => void
  onUpdate: (taskId: string, updates: Partial<Task>) => void
  onDelete: (taskId: string) => void
  onPostpone: (taskId: string, newDueDate: string) => void
  onComplete: (taskId: string) => void
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [formValues, setFormValues] = useState<Partial<Task>>({
    title: task.title,
    description: task.description,
    category: task.category,
    dueDate: task.dueDate,
    priority: task.priority,
    status: task.status,
    tags: task.tags,
  })

  const today = new Date()
  const dueDate = new Date(task.dueDate)
  const isOverdue =
    task.status !== 'completed' &&
    task.status !== 'canceled' &&
    dueDate < today

  const statusClassMap: Record<Task['status'], string> = {
    inbox: 'bg-bg-widget/50 text-text-primary',
    planned: 'bg-bg-secondary text-text-primary',
    'in-progress': 'bg-elevated text-text-primary',
    completed: 'bg-text-secondary/20 text-text-secondary line-through',
    postponed: 'bg-widget-hover text-text-primary',
    overdue: 'border-red-500/30 text-error',
    canceled: 'bg-disabled text-disabled',
  }

  const statusTextMap: Record<Task['status'], string> = {
    inbox: 'الإنشاء',
    planned: 'مطط',
    'in-progress': 'قيد التنفيذ',
    completed: 'مكتملة',
    postponed: 'منقولة',
    overdue: 'متأخرة',
    canceled: 'ملغاة',
  }

  const priorityClassMap: Record<Task['priority'], string> = {
    low: 'bg-text-muted/20',
    medium: 'bg-burgundy-accent',
    high: 'bg-burgundy-primary',
  }

  return (
    <div
      className={`card flex flex-col h-full ${statusClassMap[task.status]} transition-colors duration-300 hover:shadow-md ${isEditing ? 'outline outline-2 outline-burgundy-primary' : ''}`}
      onClick={isEditing ? undefined : () => setIsEditing(true)}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-sm truncate">
            {task.title}
          </h3>
          {task.description && (
            <p className="text-xs text-text-muted/60 mt-1 line-clamp-2">
              {task.description}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 ml-2">
          <span
            className={`px-2 py-0.5 rounded text-xs font-medium ${priorityClassMap[task.priority]}`
          }>
            {task.priority}
          </span>
          <button
            className="p-1 rounded-lg hover:bg-widget-focus text-text-muted hover:text-text-primary transition-colors"
            onClick={() => onToggle(task.id)}
            aria-label={task.status === 'completed' ? 'استعادة المهمة' : 'تغيير الحالة'}
          >
            {task.status === 'completed' ? '√' : '•'}
          </button>
        </div>
      </div>

      {/* Task Details */}
      <div className="flex-1 flex flex-col pt-2">
        {/* Category and Due Date */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-text-muted/70">
          <span className="flex items-center gap-1">
            <svg
              className="w-3 h-3"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 3v8l6 4v4h-8v2h8v4l-6 4v8H3v-8l6-4V7l5.5-2.7L12 3zM2 15l5.5 3L12 19l6.5-3L2 15zM2 12l5.5-3L12 9l6.5 3H2z" />
            </span>
            {task.category === 'work'
              ? 'عمل'
              : task.category === 'personal'
              ? 'شخصي'
              : task.category === 'study'
              ? 'دراسة'
              : task.category === 'sport'
              ? 'رياضة'
              : task.category === 'worship'
              ? 'عبادة'
              : task.category === 'projects'
              ? 'مشروع'
              : 'أخرى'}
          </span>
          <span className="flex items-center gap-1">
            {dueDate.toLocaleDateString('ar-AE', {
              weekday: 'short',
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })}
          </span>
        </div>

        {/* Priority badge */}
        {task.priority && (
          <div className={`mt-1 rounded-full px-2 py-0.5 text-xs ${priorityClassMap[task.priority]}`}>
            {task.priority}
          </div>
        )}

        {/* Tags */}
        {task.tags.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1">
            {task.tags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 rounded text-xs text-text-muted bg-bg-widget/50"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Actions menu */}
        {isEditing ? (
          <form
            className="mt-3 space-y-2"
            onSubmit={(e) => {
              e.preventDefault()
              onUpdate(task.id, {
                title: (e.target as HTMLFormElement).elements.title.value,
                description: (e.target as HTMLFormElement).elements.description.value,
                category: formValues.category as Task['category'],
                dueDate: formValues.dueDate as string,
                priority: formValues.priority as Task['priority'],
                status: formValues.status as Task['status'],
                tags: formValues.tags as string[],
              })
              setIsEditing(false)
            }}
          >
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={formValues.title || ''}
                onChange={(e) =>
                  setFormValues((prev) => ({ ...prev, title: e.target.value }))
                }
                className="rounded-lg border border-border/30 p-1 w-full"
                required
                placeholder="عنوان المهمة"
              />
              <textarea
                value={formValues.description || ''}
                onChange={(e) =>
                  setFormValues((prev) => ({ ...prev, description: e.target.value }))
                }
                className="rounded-lg border border-border/30 p-1 w-full h-20 resize-none"
                placeholder="وصف (اختياري)"
              /></div>
              <select
                value={formValues.category || task.category}
                onChange={(e) =>
                  setFormValues((prev) => ({ ...prev, category: e.target.value as Task['category'] }))
                }
                className="rounded-lg border border-border/30 p-1 w-full"
              >
                <option value="study">دراسة</option>
                <option value="work">عمل</option>
                <option value="personal">شخصي</option>
                <option value="sport">رياضة</option>
                <option value="worship">عبادة</option>
                <option value="projects">مشروع</option>
                <option value="habits">عادات</option>
                <option value="other">أخرى</option>
              </select>
              <input
                type="date"
                value={formValues.dueDate || task.dueDate}
                onChange={(e) =>
                  setFormValues((prev) => ({ ...prev, dueDate: e.target.value }))
                }
                className="rounded-lg border border-border/30 p-1 w-full"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <select
                value={formValues.priority || task.priority}
                onChange={(e) =>
                  setFormValues((prev) => ({ ...prev, priority: e.target.value as Task['priority'] }))
                }
                className="rounded-lg border border-border/30 p-1 w-full"
              >
                <option value="low">منخفضة</option>
                <option value="medium">متوسطة</option>
                <option value="high">عالية</option>
              </select>
              <select
                value={formValues.status || task.status}
                onChange={(e) =>
                  setFormValues((prev) => ({ ...prev, status: e.target.value as Task['status'] }))
                }
                className="rounded-lg border border-border/30 p-1 w-full"
              >
                <option value="inbox">إنشاء</option>
                <option value="planned">مطط</option>
                <option value="in-progress">قيد التنفيذ</option>
                <option value="completed">مكتملة</option>
                <option value="postponed">منقولة</option>
                <option value="overdue">متأخرة</option>
                <option value="canceled">ملغاة</option>
              </select>
              <select
                multiple
                value={formValues.tags || task.tags}
                onChange={(e) =>
                  setFormValues((prev) => ({
                    ...prev,
                    tags: Array.from(e.target.selectedOptions).map(
                      (o) => o.value
                    ),
                  }))
                }
                className="rounded-lg border border-border/30 p-1 w-full"
                size="3"
              >
                <option value="study">دراسة</option>
                <option value="work">عمل</option>
                <option value="personal">شخصي</option>
                <option value="urgent">عاجل</option>
                <option value="important">مهم</option>
              </select>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                type="submit"
                className="flex-1 bg-burgundy-primary text-white px-4 py-2 rounded-lg hover:bg-burgundy-primary/90 transition-colors"
              >
                حفظ
              </button>
              <button
                type="button"
                className="flex-1 bg-disabled text-disabled px-4 py-2 rounded-lg hover:bg-disabled/80 transition-colors"
                onClick={() => setIsEditing(false)}
              >
                إلغاء
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-2 flex items-center justify-between">
            <button
              className="text-text-secondary text-sm hover:text-text-primary transition-colors"
              onClick={() => setIsEditing(true)}
              aria-label="تعديل المهمة"
            >
              تعديل
            </button>
            <button
              className="text-error hover:text-error transition-colors"
              onClick={() => onDelete(task.id)}
              aria-label="حذف المهمة"
            >
              حذف
            </button>
          </div>
        )}

        {/* Quick actions below task */}
        {!isEditing && (
          <div className="mt-2 pt-2 border-t border-border/20">
            <button
              className="w-full flex items-center justify-between text-xs text-text-muted hover:text-text-primary transition-colors px-2 py-1"
              onClick={() => onPostpone(task.id, new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0])}
              aria-label="تنظيم المهمة"
            >
              organizar
              <svg
                className="w-3 h-3"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 5v14M12 5l5 7H4l5-7H12z" />
              </svg>
            </button>
            <button
              className="w-full flex items-center justify-between text-xs text-error hover:text-error transition-colors px-2 py-1"
              onClick={() => onComplete(task.id)}
              aria-label="إنهاء المهمة"
            >
              انهاء
              <svg
                className="w-3 h-3"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 5v14M12 5l5 7H4l5-7H12z" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export function useTasks() {
  // This hook provides access to tasks outside the provider
  // In a real app, this would connect to a backend API
  return { addTask, updateTask, completeTask, postponeTask, cancelTask, deleteTask }
}