import React, { useState, useEffect, useCallback } from 'react'

export interface Milestone {
  id: string
  title: string
  target: number // target value
  current: number // current value
  achieved: boolean
  targetDate?: string
}

export interface Goal {
  id: string
  title: string
  description?: string
  category: 'personal' | 'professional' | 'education' | 'health' | 'financial' | 'other'
  startDate: string
  targetDate: string
  priority: 'low' | 'medium' | 'high'
  status: 'active' | 'completed' | 'paused' | 'cancelled'
  progress: number // 0-100
  milestones: Milestone[]
  relatedTasks: string[] // task IDs
  relatedProjects: string[] // project IDs
  notes?: string
  createdAt: string
  updatedAt: string
  aiInsights?: {
    lastReviewed: string
    suggestions: string[]
    productivityScore: number
  }
}

export interface GoalFormValues {
  title: string
  description?: string
  category: Goal['category']
  startDate: string
  targetDate: string
  priority: Goal['priority']
}

export function Goals() {
  const [goals, setGoals] = useState<Goal[]>([])
  const [isCreating, setIsCreating] = useState(false)
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null)

  // Load goals from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('madar-goals')
    if (stored) {
      setGoals(JSON.parse(stored))
    }
  }, [])

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('madar-goals', JSON.stringify(goals))
  }, [goals])

  // Initialize with some default goals
  useEffect(() => {
    if (goals.length === 0) {
      const defaultGoals: Goal[] = [
        {
          id: 'goal-1',
          title: 'تعلم اللغة العربية',
          description: 'إتقان قواعد اللغة العربية والتحدث بها بثقة',
          category: 'education',
          startDate: new Date().toISOString().split('T')[0],
          targetDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          priority: 'high',
          status: 'active',
          progress: 0,
          milestones: [
            { id: 'ms-1', title: 'إكمال 30 درس', target: 30, current: 0, achieved: false },
            { id: 'ms-2', title: 'التحدث مع ناطق عربي', target: 1, current: 0, achieved: false },
            { id: 'ms-3', title: 'فهم النص العربي', target: 10, current: 0, achieved: false },
          ],
          relatedTasks: [],
          relatedProjects: [],
          notes: '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'goal-2',
          title: 'اللياقة البدنية',
          description: 'الحفاظ على لياقة بدنية جيدة عبر تمارين منتظمة',
          category: 'health',
          startDate: new Date().toISOString().split('T')[0],
          targetDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          priority: 'medium',
          status: 'active',
          progress: 0,
          milestones: [
            { id: 'ms-4', title: 'تمرين 10 مرات', target: 10, current: 0, achieved: false },
            { id: 'ms-5', title: 'كامل 30 دقيقة', target: 1, current: 0, achieved: false },
          ],
          relatedTasks: [],
          relatedProjects: [],
          notes: '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]
      setGoals(defaultGoals)
    }
  }, [goals.length])

  // Add goal
  const addGoal = useCallback(
    (goal: Omit<Goal, 'id' | 'createdAt' | 'updatedAt' | 'aiInsights'>) => {
      const newGoal: Goal = {
        id: `goal-${Date.now()}`,
        ...goal,
        progress: 0,
        milestones: goal.milestones?.map((m) => ({
          ...m,
          achieved: false,
        })) || [],
        relatedTasks: goal.relatedTasks || [],
        relatedProjects: goal.relatedProjects || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        aiInsights: undefined,
      }
      setGoals((prev) => [...prev, newGoal])
    },
    []
  )

  // Update goal progress
  const updateGoalProgress = useCallback(
    (goalId: string, currentMilestoneIndex?: number) => {
      setGoals((prev) =>
        prev.map((goal) =>
          goal.id === goalId
            ? {
                ...goal,
                // Calculate progress based on milestones
                progress: calculateGoalProgress(goal),
                milestones: goal.milestones.map((milestone, index) => {
                  if (index === currentMilestoneIndex) {
                    return {
                      ...milestone,
                      achieved: milestone.current >= milestone.target,
                    }
                  }
                  return milestone
                }),
                updatedAt: new Date().toISOString(),
              }
            : goal
        )
      )
    },
    []
  )

  // Calculate goal progress percentage
  const calculateGoalProgress = useCallback((goal: Goal): number => {
    if (goal.milestones.length === 0) return 0

    const achievedMilestones = goal.milestones.filter(
      (m) => m.achieved || (m.current >= m.target)
    ).length

    return Math.round((achievedMilestones / goal.milestones.length) * 100)
  }, [])

  // Complete milestone
  const completeMilestone = useCallback(
    (goalId: string, milestoneId: string) => {
      updateGoalProgress(goalId, goalId ? undefined : undefined) // Will need refactor
    },
    []
  )

  // Delete goal
  const deleteGoal = useCallback(
    (goalId: string) => {
      setGoals((prev) => prev.filter((goal) => goal.id !== goalId))
    },
    []
  )

  // Add milestone
  const addMilestone = useCallback(
    (goalId: string, milestone: Omit<Milestone, 'id'>) => {
      setGoals((prev) =>
        prev.map((goal) =>
          goal.id === goalId
            ? {
                ...goal,
                milestones: [
                  ...goal.milestones,
                  { id: `ms-${Date.now()}`, ...milestone, achieved: false },
                ],
              }
            : goal
        )
      )
    },
    []
  )

  // Goal card component
  function GoalCard({
    goal,
    onCompleteMilestone,
    onDelete,
  }: {
    goal: Goal
    onCompleteMilestone?: (goalId: string, milestoneId: string) => void
    onDelete: (goalId: string) => void
  }) {
    const milestoneProgress = goal.milestones.map((milestone) => ({
      percentage: milestone.current >= milestone.target ? 100 : Math.round((milestone.current / milestone.target) * 100),
      achieved: milestone.achieved,
    }))

    return (
      <div className="card p-4 rounded-xl border border-border/30 hover:bg-bg-widget transition-colors">
        <div className="flex justify-between items-start">
          <h4 className="font-medium text-text-primary line-clamp-1">
            {goal.title}
          </h4>
          <span className="text-sm text-text-muted">
            {goal.priority}
          </span>
        </div>

        <div className="mt-2">
          <p className="text-xs text-text-muted/60 line-clamp-1">
            {goal.description || 'لا يوجد وصف'}
          </p>
        </div>

        {/* Progress bar */}
        <div className="mt-3">
          <p className="text-caption text-text-muted/60 mb-1">
            التقدم: {goal.progress}%
          </p>
          <div className="w-full bg-bg-widget/50 rounded-full h-2">
            <div
              className={`h-full rounded-full transition-width bg-burgundy-primary`}
              style={{ width: `${goal.progress}%` }}
            />
          </div>
        </div>

        {/* Milestones */}
        <div className="mt-3 space-y-1">
          {goal.milestones.map((milestone) => (
            <div
              key={milestone.id}
              className={`flex items-center justify-between px-2 py-1 rounded bg-bg-widget/50 ${
                milestone.achieved
                  ? 'bg-burgundy-primary/20 text-burgundy-primary'
                  : 'text-text-secondary'
            }`}
            style={{ fontSize: '0.75rem' }}
            >
              <span>
                {milestone.title}: {milestone.current}/{milestone.target}
              </span>
              <span>
                {milestone.achieved ? '✓' : ''}
              </span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="mt-3 pt-3 border-t border-border/20">
          <button
            className="w-full flex items-center justify-between px-3 py-1 text-xs text-burgundy-primary hover:text-burgundy-primary/90 transition-colors"
            onClick={() => onCompleteMilestone?.(goal.id, milestone.id)}
            aria-label="إنهاء milestone"
          >
            {milestone.achieved ? 'مكتمل' : 'إنهاء'}
          </button>
          <button
            className="w-full flex items-center justify-between px-3 py-1 text-xs text-error hover:text-error/90 transition-colors"
            onClick={() => onDelete(goal.id)}
            aria-label="حذف الهدف"
          >
            حذف
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      <header className="border-b border-border border-border-light/50 bg-bg-secondary/80 backdrop-blur-sm">
        <div className="max-w-[1440px] mx-auto px-4 py-3 flex items-center justify-between">
          <h2 className="text-xl font-semibold">الأهداف</h2>
          <button
            className="p-2 rounded-lg hover:bg-widget-hover focus:outline-none focus:ring-2 focus:ring-focus transition-colors"
            onClick={() => setIsCreating(true)}
            aria-label="إضافة هدف جديد"
          >
            +
          </button>
        </div>
      </header>

      <section className="p-4 pt-6">
        {/* Create goal modal */}
        {isCreating && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
            <div className="bg-bg-widget rounded-lg p-6 w-full max-w-md border border-border/30">
              <h3 className="text-semibold text-text-primary mb-4">هدف جديد</h3>
              <form
                className="space-y-3"
                onSubmit={(e) => {
                  e.preventDefault()
                  const title = (e.target as HTMLFormElement).elements.title.value
                  const category = (e.target as HTMLFormElement).elements.category.value as Goal['category']
                  const startDate = (e.target as HTMLFormElement).elements.startDate.value
                  const targetDate = (e.target as HTMLFormElement).elements.targetDate.value
                  const priority = (e.target as HTMLFormElement).elements.priority.value as Goal['priority']

                  if (title.trim() && targetDate.trim()) {
                    addGoal({
                      title: title.trim(),
                      description: (e.target as HTMLFormElement).elements.description
                        .value,
                      category,
                      startDate,
                      targetDate,
                      priority,
                      milestones: [],
                    })
                    setIsCreating(false)
                  }
                }}
              >
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    name="title"
                    className="rounded-lg border border-border/30 p-2 w-full"
                    required
                    placeholder="عنوان الهدف"
                  />
                  <select
                    name="category"
                    className="rounded-lg border border-border/30 p-2 w-full"
                  >
                    <option value="personal">شخصي</option>
                    <option value="professional">مهني</option>
                    <option value="education">تعليم</option>
                    <option value="health">صحة</option>
                    <option value="financial">مالي</option>
                    <option value="other">أخرى</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    name="startDate"
                    className="rounded-lg border border-border/30 p-2 w-full"
                    required
                  />
                  <input
                    type="date"
                    name="targetDate"
                    className="rounded-lg border border-border/30 p-2 w-full"
                    required
                  />
                  <select
                    name="priority"
                    className="rounded-lg border border-border/30 p-2 w-full"
                  >
                    <option value="low">منخفضة</option>
                    <option value="medium">متوسطة</option>
                    <option value="high">عالية</option>
                  </select>
                </div>
                <textarea
                  name="description"
                  className="rounded-lg border border-border/30 p-2 w-full h-20 resize-none"
                  placeholder="وصف الهدف (اختياري)"
                /></div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 bg-burgundy-primary text-white px-4 py-2 rounded-lg hover:bg-burgundy-primary/90 transition-colors"
                  >
                    إنشاء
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

        {/* Goals grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {goals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onCompleteMilestone={updateGoalProgress}
              onDelete={deleteGoal}
            />
          ))}

          {/* Empty state */}
          {goals.length === 0 && !isCreating && (
            <div className="col-span-3 py-8 text-text-muted text-center">
              <p className="text-lg">لا توجد أهداف محددة</p>
              <p className="mt-2 text-sm">اضغط على + لإضافة هدف أولى</p>
              <button
                className="mt-3 px-4 py-2 bg-bg-widget rounded-lg hover:bg-bg-secondary transition-colors"
                onClick={() => setIsCreating(true)}
              >
                إضافة هدف
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default Goals