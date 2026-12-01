import React, { useState, useEffect, useCallback } from 'react'

export interface Habit {
  id: string
  name: string
  category: 'daily' | 'weekly' | 'monthly' | 'custom'
  target: string // e.g., "30 دقيقة", "15 دقيقة", "5 صفحات"
  current: number // current count
  total: number // target count
  unit?: string // e.g., "دقائق", "صفحات"
  color?: string // for visual tracking
  createdAt: string
  updatedAt: string
  lastCompleted?: string // date of last completion
  streak: number // consecutive days
  longestStreak: number // longest consecutive days streak
}

export interface HabitFormValues {
  name: string
  category: Habit['category']
  target: string
}

export function Habits() {
  const [habits, setHabits] = useState<Habit[]>([])
  const [isCreating, setIsCreating] = useState(false)
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null)

  // Load habits from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('madar-habits')
    if (stored) {
      setHabits(JSON.parse(stored))
    }
  }, [])

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('madar-habits', JSON.stringify(habits))
  }, [habits])

  // Calculate streaks for all habits
  useEffect(() => {
    const calculateStreaks = (habits: Habit[]) => {
      return habits.map((habit) => {
        // Get completed dates from storage or calculate
        const completedDates = getCompletedDates(habit.id)
        const today = new Date()
        today.setHours(0, 0, 0, 0)

        // Calculate current streak
        let currentStreak = 0
        let date = new Date(today)
        date.setDate(date.getDate() - 1) // yesterday

        while (isDateCompleted(completedDates, date)) {
          currentStreak++
          date.setDate(date.getDate() - 1)
        }

        // Calculate longest streak
        let longestStreak = 0
        let tempStreak = 0
        const allDates = getAllCompletedDates(habit.id)

        // Sort dates
        const sortedDates = [...allDates].sort(
          (a: Date, b: Date) => a.getTime() - b.getTime()
        )

        for (let i = 0; i < sortedDates.length; i++) {
          const current = sortedDates[i]
          const next = sortedDates[i + 1]

          // If dates are consecutive (or same day)
          if (next && next.getTime() - current.getTime() <= 86400000) {
            tempStreak++
          } else {
            if (tempStreak > longestStreak) {
              longestStreak = tempStreak
            }
            tempStreak = 1
          }
        }

        if (tempStreak > longestStreak) {
          longestStreak = tempStreak
        }

        return {
          ...habit,
          streak: currentStreak,
          longestStreak,
        }
      })
    }

    setHabits(calculateStreaks(habits))
  }, [habits])

  // Helper functions for streak calculation
  const getCompletedDates = useCallback((habitId: string): Date[] => {
    const habit = habits.find((h) => h.id === habitId)
    if (!habit || !habit.lastCompleted) return []

    // Parse lastCompleted and get recent completion dates
    const dates: Date[] = []
    const lastDate = new Date(habit.lastCompleted)

    // Generate last 30 days of completion data
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    for (let i = 0; i < 30; i++) {
      const checkDate = new Date(today)
      checkDate.setDate(checkDate.getDate() - i)
      // Check if this date matches the habit pattern
      if (shouldCountAsCompleted(habit, checkDate)) {
        dates.push(new Date(checkDate))
      }
    }

    return dates
  }, [habits])

  const getAllCompletedDates = useCallback((habitId: string): Date[] => {
    const habit = habits.find((h) => h.id === habitId)
    if (!habit) return []

    const dates: Date[] = []
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // Generate data for last 90 days
    for (let i = 0; i < 90; i++) {
      const checkDate = new Date(today)
      checkDate.setDate(checkDate.getDate() - i)
      if (shouldCountAsCompleted(habit, checkDate)) {
        dates.push(new Date(checkDate))
      }
    }

    return dates
  }, [habits])

  const shouldCountAsCompleted = useCallback(
    (habit: Habit, date: Date): boolean => {
      // Daily habits: count every day
      if (habit.category === 'daily') {
        return true // Simplified - in real app would check user input
      }
      // Weekly habits: count specific days
      if (habit.category === 'weekly') {
        const dayOfWeek = date.getDay()
        // Sunday = 0, Monday = 1, etc.
        // Count Monday, Wednesday, Friday as example
        return [1, 3, 5].includes(dayOfWeek)
      }
      // Monthly habits: count on specific day
      if (habit.category === 'monthly') {
        // Count on 1st and 15th of month
        return date.getDate() === 1 || date.getDate() === 15
      }
      return false
    },
    [habits]
  )

  const isDateCompleted = useCallback(
    (completedDates: Date[], date: Date): boolean => {
      return completedDates.some(
        (d) => d.getDate() === date.getDate() && d.getMonth() === date.getMonth() && d.getFullYear() === date.getFullYear()
      )
    },
    []
  )

  // Add habit
  const addHabit = useCallback(
    (habit: Omit<Habit, 'id' | 'createdAt' | 'updatedAt' | 'streak' | 'longestStreak'>) => {
      const newHabit: Habit = {
        id: `habit-${Date.now()}`,
        ...habit,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        streak: 0,
        longestStreak: 0,
      }
      setHabits((prev) => [...prev, newHabit])
    },
    []
  )

  // Update habit progress
  const updateHabitProgress = useCallback(
    (habitId: string, completed: boolean) => {
      setHabits((prev) =>
        prev.map((habit) =>
          habit.id === habitId
            ? {
                ...habit,
                current: completed ? Math.min(habit.current + 1, habit.total) : Math.max(habit.current - 1, 0),
                updatedAt: new Date().toISOString(),
                lastCompleted: completed ? new Date().toISOString() : habit.lastCompleted,
              }
            : habit
        )
      )
    },
    []
  )

  // Delete habit
  const deleteHabit = useCallback(
    (habitId: string) => {
      setHabits((prev) => prev.filter((habit) => habit.id !== habitId))
    },
    []
  )

  // Toggle habit completion
  const toggleHabit = useCallback(
    (habitId: string) => {
      updateHabitProgress(habitId, true)
    },
    [updateHabitProgress]
  )

  // Initialize with some default habits
  useEffect(() => {
    if (habits.length === 0) {
      const defaultHabits: Habit[] = [
        {
          id: 'habit-1',
          name: 'القراءة',
          category: 'daily',
          target: '30 دقيقة',
          current: 0,
          total: 30,
          unit: 'دقائق',
          color: '#B44446',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'habit-2',
          name: 'الرياضة',
          category: 'daily',
          target: '15 دقيقة',
          current: 0,
          total: 15,
          unit: 'دقائق',
          color: '#FC8F8F',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'habit-3',
          name: 'المذاكرة',
          category: 'daily',
          target: '45 دقيقة',
          current: 0,
          total: 45,
          unit: 'دقائق',
          color: '#64242F',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]
      setHabits(defaultHabits)
    }
  }, [habits.length])

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      <header className="border-b border-border border-border-light/50 bg-bg-secondary/80 backdrop-blur-sm">
        <div className="max-w-[1440px] mx-auto px-4 py-3 flex items-center justify-between">
          <h2 className="text-xl font-semibold">العادات والتتبع</h2>
          <button
            className="p-2 rounded-lg hover:bg-widget-hover focus:outline-none focus:ring-2 focus:ring-focus transition-colors"
            onClick={() => setIsCreating(true)}
            aria-label="إضافة عادة جديدة"
          >
            +
          </button>
        </div>
      </header>

      <section className="p-4 pt-6">
        {/* Add habit modal */}
        {isCreating && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
            <div className="bg-bg-widget rounded-lg p-6 w-full max-w-md border border-border/30">
              <h3 className="text-semibold text-text-primary mb-4">عادة جديدة</h3>
              <form
                className="space-y-3"
                onSubmit={(e) => {
                  e.preventDefault()
                  const name = (e.target as HTMLFormElement).elements.name.value
                  const category = (e.target as HTMLFormElement).elements.category.value as Habit['category']
                  const target = (e.target as HTMLFormElement).elements.target.value

                  if (name.trim() && target.trim()) {
                    addHabit({
                      name: name.trim(),
                      category,
                      target: target.trim(),
                      current: 0,
                      total: parseInt(target),
                    })
                    setIsCreating(false)
                  }
                }}
              >
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    name="name"
                    className="rounded-lg border border-border/30 p-2 w-full"
                    required
                    placeholder="اسم العادة"
                  />
                  <select
                    name="category"
                    className="rounded-lg border border-border/30 p-2 w-full"
                  >
                    <option value="daily">يومية</option>
                    <option value="weekly">أسبوعية</option>
                    <option value="monthly">شهرية</option>
                    <option value="custom">مخصصة</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    name="target"
                    className="rounded-lg border border-border/30 p-2 w-full"
                    min="1"
                    required
                    placeholder="الهدف"
                  />
                  <select
                    name="unit"
                    className="rounded-lg border border-border/30 p-2 w-full"
                  >
                    <option value="دقائق">دقائق</option>
                    <option value="صفحات">صفحات</option>
                    <option value="كلمة">كلمة</option>
                  </select>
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
                    onClick={() => setIsCreating(false)}
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Habits list */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              onToggle={toggleHabit}
              onDelete={deleteHabit}
              onEdit={setEditingHabit}
            />
          ))}

          {/* Empty state */}
          {habits.length === 0 && !isCreating && (
            <div className="col-span-3 py-8 text-text-muted text-center">
              <p className="text-lg">لا توجد عادات محددة</p>
              <p className="mt-2 text-sm">اضغط على + لإضافة عادة أولى</p>
              <button
                className="mt-3 px-4 py-2 bg-bg-widget rounded-lg hover:bg-bg-secondary transition-colors"
                onClick={() => setIsCreating(true)}
              >
                إضافة عادة
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

// Habit card component
function HabitCard({
  habit,
  onToggle,
  onDelete,
  onEdit,
}: {
  habit: Habit
  onToggle: (habitId: string) => void
  onDelete: (habitId: string) => void
  onEdit: (habitId: string) => void
}) {
  const [isToggling, setIsToggling] = useState(false)

  return (
    <div
      className={`card p-4 rounded-xl border border-border/30 hover:bg-bg-widget transition-colors ${habit.color ? `has-color-${habit.color}` : ''}`}
      onClick={() => setIsToggling(true)}
      onTouchEnd={isToggling ? undefined : () => setIsToggling(true)}
    >
      <div className="flex items-start gap-3">
        {/* Color indicator */}
        {habit.color && (
          <div
            className="w-2 h-2 rounded-full bg-{habit.color} flex-shrink-0 mt-1"
          />
        )}

        {/* Habit info */}
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-text-primary line-clamp-1">
            {habit.name}
          </h4>
          <p className="text-xs text-text-muted/60 line-clamp-1">
            {habit.target}
          </p>
        </div>

        {/* Progress */}
        <div className="w-16 flex flex-col items-end gap-1">
          <div className="text-right text-xs text-text-muted">
            {habit.current}/{habit.total}
          </div>
          <div className="w-full bg-bg-widget/50 rounded-full h-2">
            <div
              className={`h-full rounded-full transition-width ${habit.color ? `bg-${habit.color}` : 'bg-burgundy-primary'}`}
              style={{
                width: `${habit.current >= habit.total ? 100 : (habit.current / habit.total) * 100}%`,
              }}
            />
          </div>
          <p className="text-caption text-xs text-text-muted">
            {habit.streak} يوم
          </p>
        </div>
      </div>

      {/* Action buttons on long press / click */}
      {isToggling && (
        <div className="absolute right-2 top-2 flex gap-1">
          <button
            className="p-1 rounded hover:bg-widget-focus text-text-muted transition-colors"
            onClick={() => onToggle(habit.id)}
            aria-label={habit.current >= habit.total ? 'بدء العادة' : 'إنهاء العادة'}
          >
            {habit.current >= habit.total ? 'ابدأ' : 'تم'}
          </button>
          <button
            className="p-1 rounded hover:bg-error/10 text-error transition-colors"
            onClick={() => onDelete(habit.id)}
            aria-label="حذف العادة"
          >
            حذف
          </button>
        </div>
      )}
    </div>
  )
}

// Quick habit add button (already in header, but keeping for completeness)
function QuickHabitAdd() {
  return null
}

export default Habits