import React, { useState, useEffect, useCallback } from 'react'

// Notification System for MADAR
// Supports multiple channels: in-app, web push, browser, PWA, Telegram (optional),
// and email when appropriate.

export interface NotificationChannel {
  id: string
  name: string
  type: 'in-app' | 'web-push' | 'browser' | 'telegram' | 'email'
  enabled: boolean
  sound?: string
  volume?: number // 0-1
}

export interface NotificationSettings {
  channels: Record<string, NotificationChannel>
  perTask: Record<string, {
    reminderMinutes: number[]
    sound: string
    volume: number
    repeat: boolean
    maxRepeat: number
  }>
  quietHours: {
    enabled: boolean
    start: string // HH:MM format
    end: string // HH:MM format
  }
  historySize: number
  showPreview: boolean
}

export interface Notification {
  id: string
  title: string
  body: string
  type: 'task-reminder' | 'habit-completion' | 'goal-milestone' | 'prayer' | 'azkar' | 'custom'
  relatedId?: string // task ID, habit ID, goal ID, etc.
  channel: string
  createdAt: string
  read: boolean
  actionUrl?: string
  actions: {
    id: string
    label: string
    action: 'open' | 'complete' | 'snooze' | 'dismiss'
  }[]
}

export interface NotificationHistoryEntry {
  id: string
  notificationId: string
  deliveredAt: string
  readAt?: string
  actionTaken?: string
  error?: string
}

export function NotificationSystem() {
  const [settings, setSettings] = useState<NotificationSettings>(() => ({
    channels: {
      'in-app': {
        id: 'in-app',
        name: 'داخل التطبيق',
        type: 'in-app',
        enabled: true,
      },
      'web-push': {
        id: 'web-push',
        name: 'إشعارات الويب',
        type: 'web-push',
        enabled: false, // Requires user permission
      },
      'browser': {
        id: 'browser',
        name: 'متصفح',
        type: 'browser',
        enabled: false,
      },
    },
    perTask: {
      'task-reminder': {
        reminderMinutes: [15, 30, 60],
        sound: 'notification',
        volume: 0.8,
        repeat: true,
        maxRepeat: 3,
      },
      'habit-completion': {
        reminderMinutes: [0],
        sound: 'soft',
        volume: 0.5,
        repeat: false,
        maxRepeat: 1,
      },
      'goal-milestone': {
        reminderMinutes: [60, 24 * 60],
        sound: 'celebration',
        volume: 0.7,
        repeat: false,
        maxRepeat: 1,
      },
      'prayer': {
        reminderMinutes: [15, 5],
        sound: 'adhan',
        volume: 1.0,
        repeat: false,
        maxRepeat: 1,
      },
      'azkar': {
        reminderMinutes: [0],
        sound: 'silent',
        volume: 0.3,
        repeat: false,
        maxRepeat: 1,
      },
    },
    quietHours: {
      enabled: false,
      start: '22:00',
      end: '06:00',
    },
    historySize: 50,
    showPreview: true,
  }))

  const [notificationHistory, setNotificationHistory] = useState<NotificationHistoryEntry[]>([])
  const [permissionStatus, setPermissionStatus] = useState<'default' | 'granted' | 'denied' | 'blocked'>('default')

  // Load settings from localStorage
  useEffect(() => {
    const storedSettings = localStorage.getItem('madar-notification-settings')
    if (storedSettings) {
      try {
        setSettings(JSON.parse(storedSettings))
      } catch (error) {
        console.error('Failed to load notification settings:', error)
      }
    }
  }, [])

  // Save settings to localStorage
  useEffect(() => {
    localStorage.setItem('madar-notification-settings', JSON.stringify(settings))
  }, [settings])

  // Request web push permission
  const requestPermission = useCallback(async () => {
    if ('Notification' in window) {
      try {
        const permission = await Notification.requestPermission()
        setPermissionStatus(permission)
        if (permission === 'granted') {
          settings.channels['web-push'].enabled = true
          setSettings(prev => ({ ...prev }))
        }
      } catch (error) {
        console.error('Failed to request notification permission:', error)
      }
    }
  }, [settings])

  // Show in-app notification
  const showNotification = useCallback((notif: Omit<Notification, 'id' | 'createdAt' | 'read'>) => {
    const newNotification: Notification = {
      id: notif.id || `notif-${Date.now()}`,
      title: notif.title,
      body: notif.body,
      type: notif.type,
      relatedId: notif.relatedId,
      channel: notif.channel || 'in-app',
      createdAt: new Date().toISOString(),
      read: false,
      actions: notif.actions || [],
    }

    setNotificationHistory(prev => [newNotification, ...prev.slice(0, settings.historySize - 1)])

    // Show in-app notification
    if (settings.channels['in-app'].enabled && settings.showPreview) {
      // Create a simple in-app toast
      const toast = document.createElement('div')
      toast.className = 'fixed top-4 left-1/2 transform -translate-x-1/2 bg-burgundy-primary text-white px-6 py-3 rounded-lg shadow-xl animate-in fade-in z-50 max-w-md'
      toast.innerHTML = `
        <div className="flex items-center gap-3">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path className="stroke-width-2" d="M12 9v2m0 9l-3 3m3-3l3-3m2-4h2m6-4v4M6 18l6-6 2-3L21 9l-6 6-3-2L10 3l-2.3 3.7z" />
          </svg>
          <div>
            <p className="font-medium">{notif.title}</p>
            <p className="text-sm opacity-80">{notif.body}</p>
          </p>
        </div>
        <button className="ml-auto text-white/90 opacity-80 hoveropacity-100" onClick={() => {}}
          aria-label="إغلاق التنبيه">
            ×
          </button>
        </div>
      `
      document.body.appendChild(toast)

      // Remove after 5 seconds
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast)
        }
      }, 5000)
    }

    // Try web push if enabled and permission granted
    if (settings.channels['web-push'].enabled && permissionStatus === 'granted') {
      try {
        // In a real PWA, would use the Push API
        console.log('Web push notification would be sent:', notif)
      } catch (error) {
        console.error('Failed to send web push:', error)
      }
    }

    return newNotification.id
  }, [settings, permissionStatus, settings.historySize])

  // Mark notification as read
  const markAsRead = useCallback((notificationId: string) => {
    setNotificationHistory(prev =>
      prev.map((entry) =>
        entry.notificationId === notificationId
          ? { ...entry, readAt: new Date().toISOString() }
          : entry
      )
    )
  }, [])

  // Delete notification from history
  const deleteFromHistory = useCallback((notificationId: string) => {
    setNotificationHistory(prev => prev.filter(entry => entry.notificationId !== notificationId))
  }, [])

  // Get unread count
  const unreadCount = useMemo(() => {
    return notificationHistory.filter(entry => !entry.readAt).length
  }, [notificationHistory])

  // Export data
  const exportData = useCallback(() => {
    return {
      settings,
      history: notificationHistory,
      exportedAt: new Date().toISOString(),
    }
  }, [settings, notificationHistory])

  const importData = useCallback((data: {
    settings?: NotificationSettings
    history?: NotificationHistoryEntry[]
  }) => {
    if (data.settings) {
      setSettings(data.settings)
    }
    if (data.history) {
      setNotificationHistory(data.history)
    }
  }, [])

  // Request permission on mount
  useEffect(() => {
    requestPermission()
  }, [requestPermission])

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      <NotificationSettingsUI
        settings={settings}
        onSettingsChange={setSettings}
        onPermissionChange={setPermissionStatus}
        onRequestPermission={requestPermission}
      />
      <NotificationHistoryUI
        history={notificationHistory}
        onMarkRead={markAsRead}
        onDelete={deleteFromHistory}
        unreadCount={unreadCount}
      />
    </div>
  )
}

// Notification Settings UI
function NotificationSettingsUI({
  settings,
  onSettingsChange,
  onPermissionChange,
  onRequestPermission,
}: {
  settings: NotificationSettings
  onSettingsChange: React.Dispatch<React.SetStateAction<NotificationSettings>>
  onPermissionChange: React.Dispatch<React.SetStateAction<'default' | 'granted' | 'denied' | 'blocked'>>
  onRequestPermission: () => void
}) {
  return (
    <div className="p-4 mb-4 rounded-lg bg-bg-widget border border-border/30">
      <h3 className="text-semibold text-text-primary mb-3">إعدادات التنبيهات</h3>

      {/* Channels */}
      <div className="space-y-3 mb-4">
        {Object.entries(settings.channels).map(([key, channel]) => (
          <div
            key={key}
            className="p-3 rounded bg-bg-secondary/50 border border-border/20"
          >
            <div className="flex items-center justify-between">
              <span className="font-medium text-text-primary">{channel.name}</span>
              <span className="text-xs text-text-muted/60 {channel.enabled ? 'text-burgundy-primary' : 'text-error'}">
                {channel.enabled ? 'مفعل' : 'معطّل'}
              </span>
            </div>
            <button
              className="px-2 py-1 rounded text-xs hover:bg-burgundy-primary/10 transition-colors"
              onClick={() => {
                onSettingsChange(prev => ({
                  ...prev,
                  channels: {
                    ...prev.channels,
                    [key]: { ...channel, enabled: !channel.enabled },
                  },
                }))
              }}
              aria-label={channel.enabled ? 'إيقاف ${channel.name}' : 'تشغيل ${channel.name}'}
            >
              {channel.enabled ? '🔊' : '🔇'}
            </button>
          </div>
        ))}
      </div>

      {/* Quiet Hours */}
      <div className="space-y-2">
        <label className="block text-text-secondary text-sm mb-1">
          ساعات الهدوء
          <span className="text-error ml-2">(إذا مفعل)</span>
        </label>
        <div className="grid grid-cols-3 gap-2">
          <input
            type="time"
            value={settings.quietHours.start}
            onChange={(e) =>
              onSettingsChange(prev => ({
                ...prev,
                quietHours: { ...prev.quietHours, start: e.target.value },
              }))
            }
            className="rounded-lg border border-border/30 p-1"
          />
          <span className="text-center text-text-secondary">إلى</span>
          <input
            type="time"
            value={settings.quietHours.end}
            onChange={(e) =>
              onSettingsChange(prev => ({
                ...prev,
                quietHours: { ...prev.quietHours, end: e.target.value },
              }))
            }
            className="rounded-lg border border-border/30 p-1"
          />
        </div>
        <div className="mt-2">
          <button
            className="w-full px-3 py-1 text-xs text-burgundy-primary hover:text-burgundy-primary/90 transition-colors"
            onClick={() => onSettingsChange(prev => ({ ...prev, quietHours: { ...prev.quietHours, enabled: !prev.quietHours.enabled } }))}
          >
            {settings.quietHours.enabled ? 'إيقاف ساعات الهدوء' : 'تفعيل ساعات الهدوء'}
          </button>
        </button>
      </div>

      {/* Per-Task Settings Summary */}
      <p className="text-caption text-text-secondary mt-3">
        إعدادات لكل نوع تنبيه
      </p>
    </div>
  )
}

// Notification History UI
function NotificationHistoryUI({
  history,
  onMarkRead,
  onDelete,
  unreadCount,
}: {
  history: NotificationHistoryEntry[]
  onMarkRead: (notificationId: string) => void
  onDelete: (notificationId: string) => void
  unreadCount: number
}) {
  return (
    <div className="p-4 mb-4 rounded-lg bg-bg-widget border border-border/30">
      <div className="flex items-center justify-between">
        <h3 className="text-semibold text-text-primary">
          سجل التنبيهات {unreadCount > 0 && (
            <span className="text-burgundy-primary font-medium">
              ({unreadCount})
            </span>
          )}
        </h3>
      </div>

      {history.length === 0 && (
        <p className="text-text-muted text-sm">
         لا توجد تنبيهات سابقة
        </p>
      )}

      <ul className="space-y-2 max-h-40 overflow-y-auto">
        {history.map((entry) => (
          <li
            key={entry.id}
            className="p-3 rounded bg-bg-secondary/50 border border-border/20 ${
              entry.readAt ? 'opacity-60' : 'font-medium'
            }"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="font-medium text-text-primary truncate">
                  {entry.actionTaken || 'تنبيه جديد'}
                </p>
                <p className="text-xs text-text-muted/60 mt-1">
                  {new Date(entry.deliveredAt).toLocaleString('ar-AE')}
                </p>
              </div>
              {entry.readAt ? (
                <span className="text-xs text-burgundy-primary">已读</span>
              ) : (
                <button
                  className="text-error text-xs hover:text-error/90 transition-colors"
                  onClick={() => onMarkRead(entry.notificationId)}
                  aria-label="تمييع التنبيه"
                >
                  تمييز
                </button>
              )}
              <button
                className="text-error text-xs hover:text-error/90 transition-colors ml-2"
                onClick={() => onDelete(entry.notificationId)}
                aria-label="حذف من السجل"
                title="حذف"
              >
                حذف
              </button>
            </div>
          </li>
        ))}
      </ul>

      {history.length >= settings.historySize && (
        <p className="text-caption text-text-secondary mt-2">
          {history.length} سجل (يتم الأرشفة تلقائياً)
        </p>
      )}
    </div>
  )
}

export default NotificationSystem