import React, { useState, useEffect, useRef } from 'react'

export interface CalendarEvent {
  id: string
  title: string
  description?: string
  start: string // ISO date string
  end: string // ISO date string
  allDay: boolean
  category: 'work' | 'personal' | 'study' | 'worship' | 'projects' | 'habits' | 'other'
  color?: string
  reminder?: string
  recurrence?: boolean
}

export interface CalendarView {
  type: 'day' | 'week' | 'month' | 'year'
  date: Date
}

export function Calendar({ initialEvents, view }: { initialEvents?: CalendarEvent[]; view?: CalendarView }) {
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [currentView, setCurrentView] = useState<CalendarView>(view || { type: 'month', date: new Date() })
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [isCreatingEvent, setIsCreatingEvent] = useState(false)
  const [draggingEvent, setDraggingEvent] = useState<CalendarEvent | null>(null)
  const [resizeDirection, setResizeDirection] = useState<'left' | 'right' | 'top' | 'bottom' | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState { x: 0, y: 0 }
  const [eventMouseStart, setEventMouseStart] = useState { x: 0, y: 0 }
  const [eventSizeStart, setEventSizeStart] = useState { width: 0, height: 0 }

  // Load initial events
  useEffect(() => {
    if (initialEvents && initialEvents.length > 0) {
      setEvents(initialEvents)
    }
  }, [initialEvents])

  // Convert view date to appropriate format
  const viewDate = currentView.date
  const startOfView = useMemo(() => {
    const date = new Date(viewDate)
    date.setHours(0, 0, 0, 0)
    return date
  }, [viewDate])

  const endOfView = useMemo(() => {
    const date = new Date(viewDate)
    if (currentView.type === 'day') {
      date.setDate(date.getDate() + 1)
      date.setHours(0, 0, 0, 0)
    } else if (currentView.type === 'week') {
      date.setDate(date.getDate() + 7)
      date.setHours(0, 0, 0, 0)
    } else if (currentView.type === 'month') {
      date.setMonth(date.getMonth() + 1)
      date.setHours(0, 0, 0, 0)
    } else if (currentView.type === 'year') {
      date.setFullYear(date.getFullYear() + 1)
      date.setHours(0, 0, 0, 0)
    }
    return date
  }, [currentView.type, viewDate])

  // Navigation handlers
  const goToPrevious = useCallback(() => {
    setCurrentView((prev) => {
      const date = new Date(prev.date)
      if (prev.type === 'day') {
        date.setDate(date.getDate() - 1)
      } else if (prev.type === 'week') {
        date.setDate(date.getDate() - 7)
      } else if (prev.type === 'month') {
        date.setMonth(date.getMonth() - 1)
      } else if (prev.type === 'year') {
        date.setFullYear(date.getFullYear() - 1)
      }
      return { type: prev.type, date }
    })
  }, [])

  const goToNext = useCallback(() => {
    setCurrentView((prev) => {
      const date = new Date(prev.date)
      if (prev.type === 'day') {
        date.setDate(date.getDate() + 1)
      } else if (prev.type === 'week') {
        date.setDate(date.getDate() + 7)
      } else if (prev.type === 'month') {
        date.setMonth(date.getMonth() + 1)
      } else if (prev.type === 'year') {
        date.setFullYear(date.getFullYear() + 1)
      }
      return { type: prev.type, date }
    })
  }, [])

  // Render day grid
  const renderDayGrid = useCallback((date: Date) => {
    const dayStart = new Date(date)
    dayStart.setHours(0, 0, 0, 0)
    const dayEnd = new Date(dayStart)
    dayEnd.setDate(dayStart.getDate() + 1)

    const dayEvents = events.filter((event) => {
      const eventStart = new Date(event.start)
      const eventEnd = new Date(event.end)
      return eventStart >= dayStart && eventEnd < dayEnd
    })

    return (
      <div className="relative">
        {/* Day header */}
        <div className="grid grid-cols-24 border-b border-border/20 py-2">
          <div className="col-span-12 text-text-secondary text-sm">الوقت</div>
          <div className="col-span-12 text-center text-text-secondary text-sm">حدث</div>
        </div>

        {/* Time slots (9 AM to 9 PM) */}
        <div className="grid grid-cols-24 h-96 gap-1 py-2">
          {Array.from({ length: 24 }, (_, hour) => {
            const time = hour + 9 // 9 AM to 9 PM
            if (time < 0 || time >= 24) return null

            const slotEvents = dayEvents.filter((event) => {
              const eventStartHour = parseInt(event.start.split(':')[0])
              const eventEndHour = parseInt(event.end.split(':')[0])
              return hour >= eventStartHour && hour < eventEndHour
            })

            return (
              <div
                key={hour}
                className={`h-4 rounded-t border-b border-border/20 ${slotEvents.length > 0 ? 'bg-burgundy-primary/20' : 'bg-bg-secondary/50'}`}
              >
                {slotEvents.length > 0 && (
                  <div className="absolute left-1 right-1 bottom-1 h-4 rounded-b">
                    {slotEvents.length}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    )
  }, [events])

  // Render month grid
  const renderMonthGrid = useCallback((date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()

    const firstDayOfMonth = new Date(year, month, 1)
    const lastDayOfMonth = new Date(year, month + 1, 0)
    const weekdayOfFirstDay = firstDayOfMonth.getDay()

    const totalDays = lastDayOfMonth.getDate()
    const prevMonthLastDay = new Date(year, month, 0).getDate()

    // Get events for this month
    const monthEvents = events.filter((event) => {
      const eventStart = new Date(event.start)
      const eventEnd = new Date(event.end)
      return (
        (eventStart.getMonth() === month && eventStart.getFullYear() === year) ||
        (eventEnd.getMonth() === month && eventEnd.getFullYear() === year) ||
        (eventStart.getFullYear() === year && eventEnd.getFullYear() === year && eventStart.getMonth() <= month && eventEnd.getMonth() >= month)
      )
    })

    // Build calendar days
    const days: any[] = []

    // Days from previous month
    const prevMonthDays = weekdayOfFirstDay
    for (let i = 0; i < prevMonthDays; i++) {
      days.push({
        day: prevMonthLastDay - prevMonthDays + 1 + i,
        date: new Date(year, month - 1, prevMonthLastDay - prevMonthDays + 1 + i),
        events: [],
        otherMonth: true,
      })
    }

    // Current month days
    for (let i = 0; i < totalDays; i++) {
      const dayDate = new Date(year, month, i + 1)
      const dayEvents = monthEvents.filter((event) => {
        const eventStart = new Date(event.start)
        const eventEnd = new Date(event.end)
        return (
          eventStart.getDate() === i + 1 &&
          eventStart.getMonth() === month &&
          eventStart.getFullYear() === year
        )
      })

      days.push({
        day: i + 1,
        date: dayDate,
        events: dayEvents,
        otherMonth: false,
      })
    }

    // Days from next month to fill the grid
    const totalCells = 42 // 6 weeks * 7 days
    const remainingCells = totalCells - days.length
    for (let i = 0; i < remainingCells; i++) {
      days.push({
        day: i + 1,
        date: new Date(year, month + 1, i + 1),
        events: [],
        otherMonth: true,
      })
    }

    return (
      <div className="grid grid-cols-7 gap-1">
        {/* Weekday names */}
        <div className="grid grid-cols-7 text-center text-text-secondary text-xs py-2">
          {['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'].map(
            (day) => (
              <div key={day}>{day}</div>
            )
          )}
        </div>

        {/* Calendar days */}
        {days.map((day) => (
          <div
            key={day.day}
            className={`grid grid-cols-2 gap-1 p-1 rounded ${day.otherMonth
              ? 'bg-bg-secondary/30'
              : ''} ${day.events.length > 0 ? 'bg-burgundy-primary/10' : ''}`}
          >
            <div className="text-center text-text-secondary text-xs">{day.day}</div>
            <div className="text-xs h-6">
              {day.events.map((event) => (
                <div
                  key={event.id}
                  className="p-0.5 rounded text-xs {day.otherMonth ? 'opacity-50' : ''} {event.color ? `bg-${event.color}` : 'bg-burgundy-primary/50'}"
                >
                  {event.title.length > 3 ? event.title.substring(0, 3) + '…' : event.title}
                </div>
              ))}
              {day.events.length === 0 && <span className="hidden">•</span>}
            </div>
          </div>
        ))}
      </div>
    )
  }, [events])

  // Render week view
  const renderWeekGrid = useCallback((date: Date) => {
    const dayStart = new Date(date)
    dayStart.setHours(0, 0, 0, 0)

    return (
      <div className="grid">
        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-border/20 py-2 text-text-secondary text-sm">
          {['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'].map(
            (day, i) => {
              const dayDate = new Date(date)
              dayDate.setDate(date.getDate() + i)
              return <div key={day}>{day}</div>
            }
          )}
        </div>

        {/* Time slots and events */}
        <div className="grid grid-cols-7 h-96 gap-1 py-2">
          {Array.from({ length: 24 }, (_, hour) => {
            return (
              <div
                key={hour}
                className={`h-4 rounded-t border-b border-border/20 bg-bg-secondary/50`}
              >
                {/* Events for this hour */}
                {events
                  .filter((event) => {
                    const eventStart = new Date(event.start)
                    const eventEnd = new Date(event.end)
                    return hour >= eventStart.getHours() && hour < eventEnd.getHours()
                  })
                  .map((event) => (
                    <div
                      key={event.id}
                      className="absolute left-1 right-1 bottom-1 h-4 rounded-b bg-burgundy-primary/50"
                    >
                      <div className="text-xs text-text-primary p-1 truncate">{event.title}</div>
                    </div>
                  ))}
              </div>
            )
          })}
        </div>
      </div>
    )
  }, [events])

  // Render year view
  const renderYearGrid = useCallback((date: Date) => {
    const year = date.getFullYear()
    const months = [
      'يناير',
      'فبراير',
      'مارس',
      'أبريل',
      'مايو',
      'يونيو',
      'يوليو',
      'أغسطس',
      'سبتمبر',
      'أكتوبر',
      'نوفمبر',
      'ديسمبر',
    ]

    return (
      <div className="grid grid-cols-3 gap-4 grid-rows-4">
        {months.map((month, i) => {
          const monthEvents = events.filter((event) => {
            const eventStart = new Date(event.start)
            return eventStart.getFullYear() === year && eventStart.getMonth() === i
          })

          return (
            <div
              key={i}
              className="p-4 rounded-lg bg-bg-widget border border-border/30"
            >
              <h3 className="text-semibold text-text-primary mb-2">{month}</h3>
              <p className="text-text-muted text-sm">
                {monthEvents.length} فعالية
              </p>
            </div>
          )
        })}
      </div>
    )
  }, [events])

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      <div className="border-b border-border border-border-light/50 bg-bg-secondary/80 backdrop-blur-sm">
        <div className="max-w-[1440px] mx-auto px-4 py-3 flex items-center justify-between">
          <h2 className="text-xl font-semibold">التقويم</h2>
          <div className="flex items-center gap-2">
            <button
              className="p-2 rounded-lg hover:bg-widget-hover focus:outline-none focus:ring-2 focus:ring-focus transition-colors"
              onClick={goToPrevious}
              aria-label="السابق"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 5v14M12 5l5 7H4l5-7H12z" />
              </svg>
            </button>

            <button
              className="px-4 py-1 rounded bg-burgundy-primary text-white text-sm font-medium"
            >
              {currentView.type === 'month'
                ? `${viewDate.toLocaleDateString('ar-AE', {
                    month: 'long',
                    year: 'numeric',
                  })}`
                : currentView.type === 'year'
                ? `${viewDate.getFullYear()}`
                : ''}
            </button>

            <button
              className="p-2 rounded-lg hover:bg-widget-hover focus:outline-none focus:ring-2 focus:ring-focus transition-colors"
              onClick={goToNext}
              aria-label="التالي"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7L8 5zM8 5v14L19 12l-11-7L8 5z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <section className="p-4 pt-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* Calendar view */}
          <div className="rounded-lg bg-bg-widget border border-border/30 overflow-hidden">
            <div className="p-4 border-b border-border/20 bg-bg-secondary">
              <div className="flex items-center gap-2">
                <button
                  className="flex-1 flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-widget-focus transition-colors"
                  onClick={() => setCurrentView((v) => ({ type: 'day', date: v.date }))}
                  aria-view="day"
                >
                  <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  </svg>
                  <span>اليوم</span>
                </button>
                <button
                  className="flex-1 flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-widget-focus transition-colors"
                  onClick={() => setCurrentView((v) => ({ type: 'week', date: v.date }))}
                  aria-view="week"
                >
                  <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2c5.52 0 10 4.48 10 10s-4.48 10-10 10S2 17.52 2 12a10 10 0 005-9.39zm0 2c3.31 0 6 2.69 6 6s-2.69 6-6 6S6 11.31 6 8s2.69-6 6-6zM2 4.8L12 16.1l10-4.3H2z" />
                  </svg>
                  <span>هذا الأسبوع</span>
                </button>
                <button
                  className="flex-1 flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-widget-focus transition-colors"
                  onClick={() => setCurrentView((v) => ({ type: 'month', date: v.date }))}
                  aria-view="month"
                >
                  <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7 11c3.31 0 6 1.66 6 4v2h-2v-2c0-2.21-1.79-4-4-4-1.29 0-2.5.68-3.25 1.58L15 15H6.73l-1.06-2.35C10.74 14.23 9.3 13 7 11z" />
                  </svg>
                  <span>الشهر</span>
                </button>
                <button
                  className="flex-1 flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-widget-focus transition-colors"
                  onClick={() => setCurrentView((v) => ({ type: 'year', date: v.date }))}
                  aria-view="year"
                >
                  <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2L2 7l10 5 10-5-10-5zM2 19l10 5 10-5M2 15l10-5 10 5" />
                  </svg>
                  <span>السنة</span>
                </button>
              </div>
            </div>

            {/* Calendar grid */}
            <div className="h-[300px] overflow-auto">
              {renderCalendarGrid(currentView.type, viewDate)}
            </div>
          </div>

          {/* Side panel - New Event / Details */}
          <div className="space-y-4">
            {currentView.type === 'month' && (
              <div>
                <button
                  className="w-full flex items-center justify-between px-4 py-2 rounded-lg bg-burgundy-primary text-white text-sm hover:bg-burgundy-primary/90 transition-colors"
                  onClick={() => setSelectedDate(new Date(viewDate))}
                  aria-label="حدث جديد"
                >
                  <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7L8 5zM8 5v14L19 12l-11-7L8 5z" />
                  </svg>
                  حدث جديد
                </button>
              </div>
            )}

            {/* Event details if selected */}
            {selectedDate && (
              <EventDetailPanel
                date={selectedDate}
                events={events}
                onDelete={handleEventDelete}
                onEdit={handleEventEdit}
              />
            )}
          </div>
        </div>
      </section>
    </div>
  )

  function renderCalendarGrid(viewType: CalendarView['type'], date: Date) {
    switch (viewType) {
      case 'day':
        return renderDayGrid(date)
      case 'week':
        return renderWeekGrid(date)
      case 'month':
        return renderMonthGrid(date)
      case 'year':
        return renderYearGrid(date)
      default:
        return renderMonthGrid(date)
    }
  }

  // Handle event deletion
  const handleEventDelete = useCallback(
    (eventId: string) => {
      setEvents((prev) => prev.filter((event) => event.id !== eventId))
    },
    []
  )

  // Handle event edit
  const handleEventEdit = useCallback(
    (event: CalendarEvent) => {
      setEvents((prev) =>
        prev.map((e) => (e.id === event.id ? event : e))
      )
    },
    []
  )

  // Add new event
  const addEvent = useCallback(
    (event: Omit<CalendarEvent, 'id'>) => {
      const newEvent: CalendarEvent = {
        id: `event-${Date.now()}`,
        ...event,
      }
      setEvents((prev) => [...prev, newEvent])
    },
    []
  )

  return (
    <div>
      {/* Calendar view is already rendered above */}
    </div>
  )
}

// Event detail panel
function EventDetailPanel({
  date,
  events,
  onDelete,
  onEdit,
}: {
  date: Date
  events: CalendarEvent[]
  onDelete: (eventId: string) => void
  onEdit: (event: CalendarEvent) => void
}) {
  const dayEvents = events.filter((event) => {
    const eventDate = new Date(event.start)
    return (
      eventDate.getFullYear() === date.getFullYear() &&
      eventDate.getMonth() === date.getMonth() &&
      eventDate.getDate() === date.getDate()
    )
  })

  return (
    <div className="bg-bg-widget border border-border/30 rounded-lg p-4">
      <h3 className="text-semibold text-text-primary mb-3">
        فعالية {date.toLocaleDateString('ar-AE', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })}
      </h3>

      {dayEvents.length === 0 && (
        <p className="text-text-muted text-sm">
          لا توجد فعاليات لهذا اليوم
        </p>
      )}

      <ul className="space-y-2 max-h-40 overflow-y-auto">
        {dayEvents.map((event) => (
          <li
            key={event.id}
            className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-widget-focus transition-colors"
          >
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded {event.color ? `bg-${event.color}` : 'bg-burgundy-primary'}"></span>
              <span className="text-text-primary text-sm truncate">{event.title}</span>
            </div>
            <div className="flex items-center gap-1 text-xs text-text-muted">
              {event.allDay ? 'اليوم كله' : `${event.start} - ${event.end}`}
              {event.reminder && (
                <span className="text-error text-xs">⚠ {event.reminder}</span>
              )}
            </div>
            <button
              className="p-1 rounded hover:bg-error/10 text-error text-xs"
              onClick={() => onDelete(event.id)}
              aria-label="حذف الفعالية"
            >
              حذف
            </button>
          </li>
        ))}
      </ul>

      {/* Add new event form */}
      <form
        className="mt-4 pt-4 border-t border-border/20 space-y-2"
        onSubmit={(e) => {
          e.preventDefault()
          const title = (e.target as HTMLFormElement).elements.title.value
          const startInput = (e.target as HTMLFormElement).elements.startTime
          const endInput = (e.target as HTMLFormElement).elements.endTime

          if (title.trim()) {
            const startTime = startInput?.value || new Date(date).toISOString().split('T')[0] + 'T09:00:00'
            const endTime = endInput?.value || new Date(date).toISOString().split('T')[0] + 'T10:00:00'

            addEvent({
              id: `event-${Date.now()}`,
              title: title.trim(),
              description: (e.target as HTMLFormElement).elements.description
                .value,
              start: startTime,
              end: endTime,
              allDay: (e.target as HTMLFormElement).elements.allDay as any,
              category: 'personal',
              color: 'burgundy',
            })
            setSelectedDate(null)
          }
        }}
      >
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            name="title"
            className="rounded-lg border border-border/30 p-1 w-full"
            required
            placeholder="عنوان الفعالية"
          />
          <select
            name="allDay"
            className="rounded-lg border border-border/30 p-1 w-full"
          >
            <option value="false">وقت محدد</option>
            <option value="true">يومي بالكامل</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="time"
            name="startTime"
            className="rounded-lg border border-border/30 p-1 w-full"
            placeholder="من"
          />
          <input
            type="time"
            name="endTime"
            className="rounded-lg border border-border/30 p-1 w-full"
            placeholder="إلى"
          />
        </div>
        <textarea
          name="description"
          className="rounded-lg border border-border/30 p-1 w-full h-20 resize-none"
          placeholder="وصف (اختياري)"
        /></div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 bg-burgundy-primary text-white px-4 py-2 rounded-lg hover:bg-burgundy-primary/90 transition-colors"
          >
            إضافة
          </button>
          <button
            type="button"
            className="flex-1 bg-disabled text-disabled px-4 py-2 rounded-lg hover:bg-disabled/80 transition-colors"
            onClick={() => setSelectedDate(null)}
          >
            إلغاء
          </button>
        </div>
      </form>
    </div>
  )
}

export default Calendar