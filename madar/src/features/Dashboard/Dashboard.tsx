import React, { useState, useEffect } from 'react'

export interface Position {
  x: number
  y: number
  w: number
  h: number
}

export interface WidgetConfig {
  id: string
  type: string
  position: Position
  resizable: boolean
  draggable: boolean
  onRemove?: (id: string) => void
  onResize?: (position: Position) => void
}

export type LayoutConfig = {
  columns: number
  gap: number
}

export const WidgetTypes = {
  AI_ASSISTANT: 'ai-assistant',
  QUICK_ADD: 'quick-add',
  TODAY_TASKS: 'today-tasks',
  CALENDAR: 'calendar',
  HABITS: 'habits',
  GOAL_PROGRESS: 'goal-progress',
  NOTE: 'note',
  LINK: 'link',
} as const

export interface DashboardProps {
  initialWidgets?: WidgetConfig[]
  onLayoutChange?: (layout: LayoutConfig) => void
}

export function Dashboard({ initialWidgets, onLayoutChange }: DashboardProps) {
  const [widgets, setWidgets] = useState<WidgetConfig[]>([])
  const [layout, setLayout] = useState<LayoutConfig>({ columns: 2, gap: 16 })

  // Initialize default widgets
  useEffect(() => {
    if (initialWidgets && initialWidgets.length > 0) {
      setWidgets(initialWidgets)
    } else {
      const defaultWidgets: WidgetConfig[] = [
        {
          id: 'ai-assistant',
          type: 'ai-assistant',
          position: { x: 0, y: 0, w: 2, h: 2 },
          resizable: true,
          draggable: true,
        },
        {
          id: 'greeting',
          type: 'greeting',
          position: { x: 2, y: 0, w: 1, h: 1 },
          resizable: false,
          draggable: false,
        },
        {
          id: 'today-tasks',
          type: 'today-tasks',
          position: { x: 3, y: 0, w: 1, h: 2 },
          resizable: true,
          draggable: true,
        },
        {
          id: 'calendar',
          type: 'calendar',
          position: { x: 4, y: 0, w: 1, h: 2 },
          resizable: true,
          draggable: true,
        },
        {
          id: 'habits',
          type: 'habits',
          position: { x: 0, y: 2, w: 1, h: 2 },
          resizable: true,
          draggable: true,
        },
        {
          id: 'goal-progress',
          type: 'goal-progress',
          position: { x: 1, y: 2, w: 1, h: 2 },
          resizable: true,
          draggable: true,
        },
      ]
      setWidgets(defaultWidgets)
    }
  }, [initialWidgets])

  const handleWidgetRemove = (id: string) => {
    setWidgets(widgets.filter((w) => w.id !== id))
  }

  const handleWidgetAdd = (type: keyof typeof WidgetTypes) => {
    const newWidget: WidgetConfig = {
      id: `${type}-${Date.now()}`,
      type,
      position: { x: 0, y: 0, w: 1, h: 1 },
      resizable: true,
      draggable: true,
    }
    setWidgets((prev) => [...prev, newWidget])
  }

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      <header
        className="border-b border-border border-border-light/50 bg-bg-secondary/80 backdrop-blur-sm sticky top-0 z-50"
      >
        <div className="max-w-[1440px] mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">MADAR</h1>
          <div className="flex items-center gap-2">
            <button
              className="p-2 rounded-lg hover:bg-widget-hover focus:outline-none focus:ring-2 focus:ring-focus transition-colors"
              onClick={() => handleWidgetAdd('ai-assistant')}
              aria-label="إضافة مساعد الذكاء الاصطناعي"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M8 5v14l11-7L8 5zM8 5v14L19 12l-11-7L8 5z" />
              </svg>
            </button>
            <button
              className="p-2 rounded-lg hover:bg-widget-hover focus:outline-none focus:ring-2 focus:ring-focus transition-colors"
              onClick={() => handleWidgetAdd('quick-add')}
              aria-label="إضافة سريعة"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 5v14M12 5l5 7H4l5-7H12z" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <section className="p-4 pt-6">
        <div
          className={`grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3`}
        >
          {widgets.map((widget) => (
            <Widget
              key={widget.id}
              {...widget}
              onRemove={handleWidgetRemove}
              onResize={({ position }) =>
                setLayout((prev) => ({ ...prev, ...position }))
              }
            />
          ))}
        </div>
      </section>
    </div>
  )
}

// Widget components
function Widget({ id, type, position, children, onRemove, onResize }: any) {
  const styles = {
    width: `${position.w * 16}px`,
    height: `${position.h * 32}px`,
    left: `${position.x * 16}px`,
    top: `${position.y * 32}px`,
  }

  return (
    <div
      style={styles}
      className="rounded-xl bg-bg-widget border border-border/30 p-4 shadow-sm transition-all duration-300 hover:opacity-[0.9]"
      onClick={() => console.log('Widget clicked:', id)}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-medium text-text-primary text-sm">{type}</h3>
        <button
          className="p-1 rounded-lg hover:bg-widget-focus text-text-muted hover:text-text-primary transition-colors"
          onClick={() => onRemove?.(id)}
          aria-label="إزالة المخرجات"
        >
          ×
        </button>
      </div>
      {children}
    </div>
  )
}

// Specific widget types
function GreetingWidget() {
  const [date] = useState(() => new Date())
  return (
    <div>
      <p className="text-text-muted text-sm">
        مرحبًا بك في MADAR
      </p>
      <p className="font-medium text-text-primary mt-1">
        {date.toLocaleDateString('ar-AE', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })}
      </p>
    </div>
  )
}

function TodayTasksWidget() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: '1', title: 'إنهاء عرض المشروع', priority: 'high', due: 'اليوم', completed: false },
    { id: '2', title: 'اجتماع الفريق', priority: 'medium', due: 'غدًا', completed: false },
  ])

  return (
    <div>
      <p className="text-text-muted text-sm mb-2">مهام اليوم</p>
      {tasks.map((task) => (
        <div
          key={task.id}
          className={task.completed
            ? 'text-text-muted line-through'
            : 'flex items-center justify-between py-1 border-b border-border/20'}
        >
          <span className="flex-1">{task.title}</span>
          <span className="text-text-secondary text-xs">{task.due}</span>
        </div>
      ))}
    </div>
  )
}

function CalendarWidget() {
  return (
    <div>
      <p className="text-text-muted text-sm mb-2">التقويم</p>
      <div className="grid grid-cols-7 text-center text-text-secondary text-xs">
        {['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'].map(
          (day) => (
            <div key={day}>{day}</div>
          )
        )}
      </div>
      <div className="grid grid-cols-42 gap-1 mt-2">
        {Array.from({ length: 30 }, (_, i) => i + 1).map((day) => (
          <div
            key={day}
            className="w-8 h-8 rounded text-center text-text-secondary text-xs hover:bg-bg-widget transition-colors"
          >
            {day}
          </div>
        ))}
      </div>
    </div>
  )
}

function HabitsWidget() {
  const [habits, setHabits] = useState<Habit[]>([
    {
      id: '1',
      name: 'القراءة',
      target: '30 دقيقة',
      current: 24,
      total: 30,
      completed: false,
    },
    {
      id: '2',
      name: 'الرياضة',
      target: '15 دقيقة',
      current: 18,
      total: 15,
      completed: true,
    },
  ])

  return (
    <div>
      <p className="text-text-muted text-sm mb-2">العادات</p>
      {habits.map((habit) => (
        <div
          key={habit.id}
          className="flex items-center justify-between py-1 border-b border-border/20"
        >
          <span className="font-medium text-text-primary">{habit.name}</span>
          <div className="flex items-center gap-2">
            <span className="text-text-secondary text-xs">
              {habit.current}/{habit.total}
            </span>
            <button
              className="px-2 py-1 rounded text-xs hover:bg-bg-widget transition-colors"
              onClick={() => setHabits((prev) =>
                prev.map((h) => (h.id === habit.id ? { ...h, completed: !h.completed } : h))
              )}
            >
              {habit.completed ? 'تم' : 'بدء'}
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

function GoalProgressWidget() {
  const [goals, setGoals] = useState<Goal[]>([
    {
      id: '1',
      title: 'تعلم اللغة العربية',
      target: '100 درس',
      current: 45,
      completed: false,
    },
    {
      id: '2',
      title: 'إنهاء كتاب',
      target: '500 صفحة',
      current: 120,
      completed: false,
    },
  ])

  return (
    <div>
      <p className="text-text-muted text-sm mb-2">تقدم الأهداف</p>
      {goals.map((goal) => (
        <div
          key={goal.id}
          className="flex items-center justify-between py-2 border-b border-border/20"
        >
          <span className="font-medium text-text-primary">{goal.title}</span>
          <div className="w-full h-2 bg-bg-widget rounded-full overflow-hidden">
            <div
              className="h-full bg-burgundy-primary rounded-full transition-width"
              style={{ width: `${(goal.current / goal.target) * 100}%` }}
            />
          </div>
          <span className="text-text-secondary text-xs">
            {goal.current}/{goal.target}
          </span>
        </div>
      ))}
    </div>
  )
}

interface Task {
  id: string
  title: string
  priority: 'high' | 'medium' | 'low'
  due: string
  completed: boolean
}

interface Habit {
  id: string
  name: string
  target: string
  current: number
  total: number
  completed: boolean
}

interface Goal {
  id: string
  title: string
  target: string
  current: number
  completed: boolean
}

export default Dashboard