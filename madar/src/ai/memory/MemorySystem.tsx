import React, { useEffect, useState } from 'react'

// AI Memory System
// Stores user preferences, long-term goals, project context,
// and other persistent data across sessions.

export interface MemoryEntry {
  id: string
  key: string
  value: any
  category: 'preference' | 'goal' | 'project' | 'study' | 'routine' | 'communication' | 'personal'
  createdAt: string
  updatedAt: string
  expiresAt?: string // optional expiration date
}

export interface MemoryPreferences {
  aiProvider?: string
  aiModel?: string
  defaultTheme?: 'light' | 'dark' | 'system'
  defaultLanguage?: 'ar' | 'en'
  notificationsEnabled?: boolean
  remindersEnabled?: boolean
  timezone?: string
}

export interface MemoryValue {
  preferences: MemoryPreferences
  longTermGoals: Array<{
    id: string
    title: string
    progress: number
    targetDate: string
    category: string
  }>
  projectContext: Map<string, {
    name: string
    progress: number
    lastActive: string
  }>
  studyContext: Map<string, {
    subject: string
    currentTopic: string
    progress: number
  }>
  routineContext: Map<string, {
    name: string
    currentStreak: number
    longestStreak: number
  }>
  communicationPreferences: {
    preferredContact: 'email' | 'push' | 'both'
    quietHours: {
      start: string
      end: string
    }
  }
}

// Memory storage constants
const STORAGE_KEY = 'madar-ai-memory'
const PREFERENCES_KEY = 'madar-ai-preferences'

// Default memory state
const defaultMemory: MemoryValue = {
  preferences: {
    aiProvider: undefined,
    aiModel: undefined,
    defaultTheme: 'system',
    defaultLanguage: 'ar',
    notificationsEnabled: true,
    remindersEnabled: true,
    timezone: 'UTC',
  },
  longTermGoals: [],
  projectContext: new Map(),
  studyContext: new Map(),
  routineContext: new Map(),
  communicationPreferences: {
    preferredContact: 'push',
    quietHours: {
      start: '22:00',
      end: '06:00',
    },
  },
}

/**
 * Memory System Hook
 * Provides persistent AI memory across sessions using localStorage
 */
export function useAIMemory() {
  const [memory, setMemory] = useState<MemoryValue>(defaultMemory)
  const [preferences, setPreferences] = useState<MemoryPreferences>(defaultMemory.preferences)

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const storedMemory = localStorage.getItem(STORAGE_KEY)
      if (storedMemory) {
        const parsed = JSON.parse(storedMemory)
        // Preserve Map structures where needed
        setMemory({
          ...defaultMemory,
          ...parsed,
          projectContext: new Map(
            (parsed.projectContext as any) || []
          ),
          studyContext: new Map(
            (parsed.studyContext as any) || []
          ),
          routineContext: new Map(
            (parsed.routineContext as any) || []
          ),
        })
      }

      const storedPrefs = localStorage.getItem(PREFERENCES_KEY)
      if (storedPrefs) {
        setPreferences(JSON.parse(storedPrefs))
      }
    } catch (error) {
      console.error('Failed to load AI memory:', error)
    }
  }, [])

  // Save to localStorage on changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        ...defaultMemory,
        projectContext: Array.from(memory.projectContext.entries()),
        studyContext: Array.from(memory.studyContext.entries()),
        routineContext: Array.from(memory.routineContext.entries()),
      }))
      localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences))
    } catch (error) {
      console.error('Failed to save AI memory:', error)
    }
  }, [memory, preferences])

  // Update a single preference
  const updatePreference = useCallback((key: keyof MemoryPreferences, value: any) => {
    setPreferences(prev => ({
      ...prev,
      [key]: value,
    }))
  }, [])

  // Add or update a memory entry
  const addEntry = useCallback((entry: Omit<MemoryEntry, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newEntry: MemoryEntry = {
      id: `mem-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      ...entry,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    setMemory(prev => {
      // Check if entry already exists (same key in same category)
      const existingIndex = prev[entry.category].findIndex(
        (e: any) => e.key === entry.key
      )

      const entries = existingIndex >= 0
        ? [...prev[entry.category]]
        : [...prev[entry.category], entry]

      // Replace or add
      const newEntries = existingIndex >= 0
        ? entries.map((e: any, i: number) =>
            i === existingIndex ? newEntry : e
          )
        : [...entries, newEntry]

      // Return new state with updated category
      return {
        ...prev,
        [entry.category]: newEntries,
      }
    })
  }, [])

  // Get memory entry by key and category
  const getEntry = useCallback((category: string, key: string) => {
    return memory[category as keyof MemoryValue].find(
      (entry: any) => entry.key === key
    )
  }, [memory])

  // Remove memory entry
  const removeEntry = useCallback((category: string, key: string) => {
    setMemory(prev => {
      const filtered = prev[category as keyof MemoryValue].filter(
        (entry: any) => entry.key !== key
      )
      return {
        ...prev,
        [category]: filtered,
      }
    })
  }, [memory])

  // Check if preference is set
  const hasPreference = useCallback((key: keyof MemoryPreferences) => {
    return preferences[key] !== undefined && preferences[key] !== null
  }, [preferences])

  return {
    memory,
    preferences,
    updatePreference,
    addEntry,
    getEntry,
    removeEntry,
    hasPreference,
    refresh: () => {
      // Force reload from storage
      window.location.reload()
    },
  }
}

/**
 * Memory Entry Utilities
 * Helper functions for common memory operations
 */
export const MemoryUtils = {
  /**
   * Generate a memory key from a descriptive name
   */
  generateKey: (prefix: string, descriptor: string) =>
    `${prefix}-${descriptor.toLowerCase().replace(/\s+/g, '-')}`,

  /**
   * Check if a memory entry has expired
   */
  hasExpired: (entry: MemoryEntry) => {
    if (!entry.expiresAt) return false
    return new Date() > new Date(entry.expiresAt)
  },

  /**
   * Calculate days since entry creation
   */
  daysSinceCreation: (entry: MemoryEntry) => {
    const created = new Date(entry.createdAt)
    const now = new Date()
    return Math.floor((now.getTime() - created.getTime()) / (86400000))
  },

  /**
   * Format memory value for display
   */
  formatValue: (value: any) => {
    if (value === null || value === undefined) return 'لا شيء'
    if (typeof value === 'boolean') return value ? 'نعم' : 'لا'
    if (typeof value === 'number') return value.toString()
    if (typeof value === 'string') return value.length > 50
      ? `${value.substring(0, 50)}...`
      : value
    if (Array.isArray(value)) return `${value.length} عنصر`
    if (typeof value === 'object') return JSON.stringify(value).substring(0, 100) + '...'
    return String(value)
  },
}

/**
 * Memory Category Constants
 * Predefined categories for organizing memory entries
 */
export const MemoryCategories = {
  PREFERENCES: 'preference' as const,
  GOALS: 'goal' as const,
  PROJECTS: 'project' as const,
  STUDY: 'study' as const,
  ROUTINES: 'routine' as const,
  COMMUNICATION: 'communication' as const,
  PERSONAL: 'personal' as const,
} as const

export default useAIMemory