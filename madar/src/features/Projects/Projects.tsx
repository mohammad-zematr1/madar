import React, { useState, useEffect } from 'react'

export interface Project {
  id: string
  name: string
  description?: string
  category: 'work' | 'personal' | 'education' | 'health' | 'financial' | 'other'
  status: 'idea' | 'active' | 'paused' | 'completed' | 'archived'
  startDate: string
  targetDate?: string
  progress: number // 0-100
  tasks: string[] // task IDs
  tags: string[]
  notes?: string
  files: string[] // file paths/IDs
  createdAt: string
  updatedAt: string
}

export interface ProjectFormValues {
  name: string
  description?: string
  category: Project['category']
  status: Project['status']
  startDate: string
  targetDate?: string
  tags: string[]
}

export function Projects() {
  const [projects, setProjects] = useState<Project[]>([])
  const [isCreating, setIsCreating] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)

  // Load projects from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('madar-projects')
    if (stored) {
      setProjects(JSON.parse(stored))
    }
  }, [])

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('madar-projects', JSON.stringify(projects))
  }, [projects])

  // Initialize with some default projects
  useEffect(() => {
    if (projects.length === 0) {
      const defaultProjects: Project[] = [
        {
          id: 'project-1',
          name: 'تطوير تطبيق MADAR',
          description: 'بناء تطبيق الشخصية التشغيلية الشاملة',
          category: 'work',
          status: 'active',
          startDate: new Date().toISOString().split('T')[0],
          progress: 45,
          tags: ['تطوير', 'تطبيقات', 'React'],
          tasks: [],
          files: [],
          notes: '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'project-2',
          name: 'تعلم React Native',
          description: 'إتقان تطوير تطبيقات الهواتف باستخدام React Native',
          category: 'education',
          status: 'active',
          startDate: new Date().toISOString().split('T')[0],
          progress: 20,
          tags: ['React Native', 'تعلم', 'تطبيقات'],
          tasks: [],
          files: [],
          notes: '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]
      setProjects(defaultProjects)
    }
  }, [projects.length])

  // Add project
  const addProject = useCallback(
    (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => {
      const newProject: Project = {
        id: `project-${Date.now()}`,
        ...project,
        tasks: project.tasks || [],
        files: project.files || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      setProjects((prev) => [...prev, newProject])
    },
    []
  )

  // Delete project
  const deleteProject = useCallback(
    (projectId: string) => {
      setProjects((prev) => prev.filter((project) => project.id !== projectId))
    },
    []
  )

  // Update project progress
  const updateProjectProgress = useCallback(
    (projectId: string, progress: number) => {
      setProjects((prev) =>
        prev.map((project) =>
          project.id === projectId
            ? { ...project, progress: Math.max(0, Math.min(100, progress)), updatedAt: new Date().toISOString() }
            : project
        )
      )
    },
    []
  )

  // Add task to project
  const addTaskToProject = useCallback(
    (projectId: string, taskId: string) => {
      setProjects((prev) =>
        prev.map((project) =>
          project.id === projectId
            ? { ...project, tasks: [...new Set([...project.tasks, taskId])] }
            : project
        )
      )
    },
    []
  )

  // Remove task from project
  const removeTaskFromProject = useCallback(
    (projectId: string, taskId: string) => {
      setProjects((prev) =>
        prev.map((project) =>
          project.id === projectId
            ? { ...project, tasks: project.tasks.filter((t) => t !== taskId) }
            : project
        )
      )
    },
    []
  )

  // Project card component
  function ProjectCard({
    project,
    onDelete,
    onProgressUpdate,
  }: {
    project: Project
    onDelete: (projectId: string) => void
    onProgressUpdate?: (projectId: string, progress: number) => void
  }) {
    return (
      <div className="card p-4 rounded-xl border border-border/30 hover:bg-bg-widget transition-colors">
        <div className="flex justify-between items-start">
          <h4 className="font-medium text-text-primary line-clamp-1">
            {project.name}
          </h4>
          <span className="text-sm text-text-muted/60">
            {project.status}
          </span>
        </div>

        <p className="text-xs text-text-muted/60 line-clamp-1 mt-1">
          {project.description || 'لا يوجد وصف'}
        </p>

        {/* Progress */}
        <div className="mt-3">
          <p className="text-caption text-text-muted/60 mb-1">
            التقدم: {project.progress}%
          </p>
          <div className="w-full bg-bg-widget/50 rounded-full h-2">
            <div
              className={`h-full rounded-full transition-width bg-burgundy-primary`}
              style={{ width: `${project.progress}%` }}
            />
          </div>
        </div>

        {/* Tags */}
        <div className="mt-2 flex flex-wrap gap-1">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded text-xs text-text-muted bg-bg-widget/50"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Actions */}
        <div className="mt-3 pt-3 border-t border-border/20">
          <button
            className="w-full flex items-center justify-between px-3 py-1 text-xs text-burgundy-primary hover:text-burgundy-primary/90 transition-colors"
            onClick={() => deleteProject(project.id)}
            aria-label="حذف المشروع"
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
          <h2 className="text-xl font-semibold">المشاريع</h2>
          <button
            className="p-2 rounded-lg hover:bg-widget-hover focus:outline-none focus:ring-2 focus:ring-focus transition-colors"
            onClick={() => setIsCreating(true)}
            aria-label="إضافة مشروع جديد"
          >
            +
          </button>
        </div>
      </header>

      <section className="p-4 pt-6">
        {/* Create project modal */}
        {isCreating && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
            <div className="bg-bg-widget rounded-lg p-6 w-full max-w-md border border-border/30">
              <h3 className="text-semibold text-text-primary mb-4">مشروع جديد</h3>
              <form
                className="space-y-3"
                onSubmit={(e) => {
                  e.preventDefault()
                  const name = (e.target as HTMLFormElement).elements.name.value
                  const category = (e.target as HTMLFormElement).elements.category.value as Project['category']
                  const status = (e.target as HTMLFormElement).elements.status.value as Project['status']
                  const startDate = (e.target as HTMLFormElement).elements.startDate.value
                  const targetDate = (e.target as HTMLFormElement).elements.targetDate.value
                  const tagsInput = (e.target as HTMLFormElement).elements.tags.value
                  const tags = tagsInput.split(',').map((t: string) => t.trim()).filter((t: string) => t.length > 0)

                  if (name.trim() && startDate.trim()) {
                    addProject({
                      name: name.trim(),
                      description: (e.target as HTMLFormElement).elements.description.value,
                      category,
                      status,
                      startDate,
                      targetDate,
                      tags,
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
                    placeholder="اسم المشروع"
                  />
                  <select
                    name="category"
                    className="rounded-lg border border-border/30 p-2 w-full"
                  >
                    <option value="work">عمل</option>
                    <option value="personal">شخصي</option>
                    <option value="education">تعليم</option>
                    <option value="health">صحة</option>
                    <option value="financial">مالي</option>
                    <option value="other">أخرى</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    name="status"
                    className="rounded-lg border border-border/30 p-2 w-full"
                  >
                    <option value="idea">فكرة</option>
                    <option value="active">نشط</option>
                    <option value="paused">موقوف</option>
                    <option value="completed">مكتمل</option>
                    <option value="archived">مأرشف</option>
                  </select>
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
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    name="tags"
                    className="rounded-lg border border-border/30 p-2 w-full"
                    placeholder="علامات (مفصولة بفاصلة)"
                  />
                  <textarea
                    name="description"
                    className="rounded-lg border border-border/30 p-2 w-full h-24 resize-none"
                    placeholder="وصف (اختياري)"
                  /></div>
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

        {/* Projects grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onDelete={deleteProject}
              onProgressUpdate={updateProjectProgress}
            />
          ))}

          {/* Empty state */}
          {projects.length === 0 && !isCreating && (
            <div className="col-span-3 py-8 text-text-muted text-center">
              <p className="text-lg">لا توجد مشاريع محددة</p>
              <p className="mt-2 text-sm">اضغط على + لإضافة مشروع أولى</p>
              <button
                className="mt-3 px-4 py-2 bg-bg-widget rounded-lg hover:bg-bg-secondary transition-colors"
                onClick={() => setIsCreating(true)}
              >
                إضافة مشروع
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default Projects