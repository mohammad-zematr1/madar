import React, { useState, useEffect, useCallback } from 'react'

// Prayer times calculation using approximate methods
// In production, would integrate with a reliable prayer times API

export interface PrayerTime {
  id: string
  name: 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'
  time: string // HH:MM format
  timestamp: number // Unix timestamp
  status: 'upcoming' | 'current' | 'past'
}

export interface PrayerReminder {
  id: string
  prayer: PrayerTime['name']
  enabled: boolean
  offsetMinutes: number // minutes before prayer time
  sound: 'adhan' | 'silent' | 'notification'
}

export interface Azkar {
  morning: string[]
  evening: string[]
  afterPrayer: string[]
  beforeSleep: string[]
  custom: string[]
}

export interface QuranGoal {
  id: string
  title: string
  targetPages: number
  currentPages: number
  targetSurahs: number
  currentSurahs: number
  progress: number // 0-100
  targetDate: string
  startDate: string
  status: 'on_track' | 'ahead' | 'behind'
}

export function Worship() {
  const [prayerTimes, setPrayerTimes] = useState<PrayerTime[]>([])
  const [prayerReminders, set PrayerReminders] = useState<PrayerReminder[]>([])
  const [azkar, setAzkar] = useState<Azkar>({
    morning: [],
    evening: [],
    afterPrayer: [],
    beforeSleep: [],
    custom: [],
  })
  const [quranGoal, setQuranGoal] = useState<QuranGoal | null>(null)
  const [selectedPrayer, setSelectedPrayer] = useState<PrayerTime | null>(null)

  // Load data from localStorage
  useEffect(() => {
    const storedAzkar = localStorage.getItem('madar-azkar')
    if (storedAzkar) {
      setAzkar(JSON.parse(storedAzkar))
    }

    const storedQuran = localStorage.getItem('madar-quran-goal')
    if (storedQuran) {
      setQuranGoal(JSON.parse(storedQuran))
    }
  }, [])

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('madar-azkar', JSON.stringify(azkar))
    if (quranGoal) {
      localStorage.setItem('madar-quran-goal', JSON.stringify(quranGoal))
    }
  }, [azkar, quranGoal])

  // Calculate prayer times (approximate - would use API in production)
  useEffect(() => {
    const calculatePrayerTimes = () => {
      const now = new Date()
      const date = now.toISOString().split('T')[0]

      // These are approximate prayer times for demonstration
      // In production, integrate with calculation service
      const times: PrayerTime[] = [
        {
          id: 'fajr',
          name: 'الفجر',
          time: '05:30',
          timestamp: new Date(`${date}T05:30:00`).getTime(),
          status: now.getTime() >= new Date(`${date}T05:30:00`).getTime() ? 'past' : 'upcoming',
        },
        {
          id: 'sunrise',
          name: 'الشروق',
          time: '06:45',
          timestamp: new Date(`${date}T06:45:00`).getTime(),
          status: 'past',
        },
        {
          id: 'dhuhr',
          name: 'الظهر',
          time: '12:00',
          timestamp: new Date(`${date}T12:00:00`).getTime(),
          status: 'past',
        },
        {
          id: 'asr',
          name: 'العصر',
          time: '15:30',
          timestamp: new Date(`${date}T15:30:00`).getTime(),
          status: 'upcoming',
        },
        {
          id: 'maghrib',
          name: 'المغرب',
          time: '18:45',
          timestamp: new Date(`${date}T18:45:00`).getTime(),
          status: 'upcoming',
        },
        {
          id: 'isha',
          name: 'العشاء',
          time: '20:00',
          timestamp: new Date(`${date}T20:00:00`).getTime(),
          status: 'upcoming',
        },
      ]
      setPrayerTimes(times)
    }

    calculatePrayerTimes()
  }, [])

  // Update prayer status based on current time
  useEffect(() => {
    const update prayer status) {
      const now = new Date()
      const updatedTimes = prayerTimes.map((time) => {
        const timeDate = new Date(time.timestamp)
        let status: 'upcoming' | 'current' | 'past' = 'past'

        if (now.getTime() >= timeDate.getTime() - 5 * 60 * 1000 &&
            now.getTime() <= timeDate.getTime() + 5 * 60 * 1000) {
          status = 'current'
        } else if (now.getTime() < timeDate.getTime()) {
          status = 'upcoming'
        } else {
          status = 'past'
        }

        return { ...time, status }
      })
      setPrayerTimes(updatedTimes)
    }

    const prayerInterval = setInterval(updatePrayerStatus, 60 * 1000)
    updatePrayerStatus()
    return () => clearInterval(prayerInterval)
  }, [prayerTimes])

  // Adhan sound (would use actual audio in production)
  const prayAzan = useCallback((prayerName: PrayerTime['name']) => {
    // In production, would play adhan audio
    console.log(`Adhan for ${prayerName}`)
    // TODO: Implement adhan playback
  }, [])

  // Toggle prayer reminder
  const toggleReminder = useCallback((prayer: PrayerTime['name']) => {
    setPrayerReminders((prev) => {
      const existing = prev.find((r) => r.prayer === prayer)
      if (existing) {
        return prev.map((r) =>
          r.prayer === prayer
            ? { ...r, enabled: !r.enabled }
            : r
        )
      }
      return [...prev, {
        id: `${prayer}-reminder-${Date.now()}`,
        prayer,
        enabled: true,
        offsetMinutes: 15,
        sound: 'notification',
      }]
    })
  }, [])

  // Update Quran progress
  const updateQuranProgress = useCallback((pagesRead: number) => {
    if (!quranGoal) return

    const newGoal: QuranGoal = {
      ...quranGoal,
      currentPages: Math.min(quranGoal.currentPages + pagesRead, quranGoal.targetPages),
      progress: Math.round((quranGoal.currentPages + pagesRead) / quranGoal.targetPages * 100),
    }

    setQuranGoal(newGoal)
    localStorage.setItem('madar-quran-goal', JSON.stringify(newGoal))
  }, [quranGoal])

  // Handle prayer click
  const handlePrayerClick = useCallback((prayer: PrayerTime) => {
    setSelectedPrayer(prayer)
    prayAzan(prayer.name)
  }, [])

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      <header className="border-b border-border border-border-light/50 bg-bg-secondary/80 backdrop-blur-sm">
        <div className="max-w-[1440px] mx-auto px-4 py-3 flex items-center justify-between">
          <h2 className="text-xl font-semibold">العبادة</h2>
          <button
            className="p-2 rounded-lg hover:bg-widget-hover focus:outline-none focus:ring-2 focus:ring-focus transition-colors"
            aria-label="إعدادات العبادة"
          >
            ⚙️
          </button>
        </div>
      </header>

      <section className="p-4 pt-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

          {/* Prayer Times Section */}
          <div className="rounded-lg bg-bg-widget border border-border/30 p-4 h-full">
            <h3 className="text-semibold text-text-primary mb-3">أوقات الصلاة</h3>
            <p className="text-xs text-text-muted/60 mb-4">تقويم الصلاة Based on location</p>

            {prayerTimes.map((time) => (
              <div
                key={time.id}
                className={`p-3 rounded border border-border/20 mb-2 ${
                  time.status === 'current' ? 'bg-burgundy-primary/20 border-burgundy-primary' : ''
                } transition-colors`}
                onClick={() => handlePrayerClick(time)}
                role="button"
                aria-label={${time.name}: ${time.status}}
                tabIndex={0}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-text-primary">{time.name.toUpperCase()}</span>
                  <span className="text-lg font-bold text-burgundy-primary">{time.time}</span>
                </div>
                <div className="mt-1 text-xs text-text-muted/60">
                  {time.status === 'current' && (
                    <span>الآن -'})
                  {time.status === 'upcoming' && (
                    <span>قريباً</span>
                  )}
                  {time.status === 'past' && (
                    <span>قد مرت</span>
                  )}
                </div>
              </div>
            ))}

            {/* Prayer Reminders */}
            <div className="mt-4 p-3 bg-bg-secondary rounded border border-border/20">
              <h4 className="text-caption text-text-secondary mb-2">تنبيهات الصلاة</h4>
              {prayerReminders.map((reminder) => (
                <div
                  key={reminder.id}
                  className="flex items-center justify-between p-2 rounded bg-bg-widget/50 mb-1"
                >
                  <span className="font-medium text-text-primary">
                    {reminder.prayer}
                  </span>
                  <span className="text-xs text-text-muted/60">
                    قبل {reminder.offsetMinutes} دقيقة
                  </span>
                  <button
                    className="p-1 rounded hover:bg-error/10 text-error text-xs"
                    onClick={() => toggleReminder(reminder.prayer)}
                    aria-label={reminder.enabled ? 'إيقاف التنبيه' : 'تشغيل التنبيه'}
                  >
                    {reminder.enabled ? '🔊' : '🔇'}
                  </button>
                </div>
              ))}
              <button
                className="w-full mt-2 px-3 py-1 text-xs text-burgundy-primary hover:text-burgundy-primary/90 transition-colors"
                onClick={() => setSelectedPrayer(null)}
                aria-label="إضافة تنبيه صلاة"
              >
                إضافة تنبيه
              </button>
            </div>
          </div>

          {/* Azkar Section */}
          <div className="rounded-lg bg-bg-widget border border-border/30 p-4 h-full">
            <h3 className="text-semibold text-text-primary mb-3">الأذكار</h3>
            <p className="text-xs text-text-muted/60 mb-3">الأذكار الصباح والمسائية</p>

            <div className="space-y-3">
              {/* Morning Azkar */}
              <div>
                <h4 className="text-caption text-burgundy-primary mb-2">أذكار الصباح</h4>
                <p className="text-text-secondary text-sm line-clamp-2">
                  {azkar.morning.length > 0 ? azkar.morning[0] : 'لا توجد أذكار مسجلة'}
                  {azkar.morning.length > 1 && (
                    <span className="text-error ml-2">+ {azkar.morning.length - 1} أكثر</span>
                  )}
                </p>
                <button
                  className="mt-2 text-burgundy-primary text-sm hover:text-burgundy-primary/90 transition-colors w-full"
                  onClick={() => console.log('Add morning azkar')}
                  aria-label="إضافة تذكير أذكار الصباح"
                >
                  إضافة
                </button>
              </div>

              {/* Evening Azkar */}
              <div>
                <h4 className="text-caption text-burgundy-primary mb-2">أذكار المساء</h4>
                <p className="text-text-secondary text-sm line-clamp-2">
                  {azkar.evening.length > 0 ? azkar.evening[0] : 'لا توجد أذكار مسجلة'}
                  {azkar.evening.length > 1 && (
                    <span className="text-error ml-2">+ {azkar.evening.length - 1} أكثر</span>
                  )}
                </p>
                <button
                  className="mt-2 text-burgundy-primary text-sm hover:text-burgundy-primary/90 transition-colors w-full"
                  onClick={() => console.log('Add evening azkar')}
                  aria-label="إضافة تذكير أذكار المساء"
                >
                  إضافة
                </button>
              </div>

              {/* After Prayer Azkar */}
              <div>
                <h4 className="text-caption text-burgundy-primary mb-2">أذكار بعد الصلاة</h4>
                <p className="text-text-secondary text-sm line-clamp-2">
                  {azkar.afterPrayer.length > 0 ? azkar.afterPrayer[0] : 'لا توجد أذكار مسجلة'}
                  {azkar.afterPrayer.length > 1 && (
                    <span className="text-error ml-2">+ {azkar.afterPrayer.length - 1} أكثر</span>
                  )}
                </p>
                <button
                  className="mt-2 text-burgundy-primary text-sm hover:text-burgundy-primary/90 transition-colors w-full"
                  onClick={() => console.log('Add after prayer azkar')}
                  aria-label="إضافة تذكير أذكار بعد الصلاة"
                >
                  إضافة
                </button>
              </div>

              {/* Before Sleep Azkar */}
              <div>
                <h4 className="text-caption text-burgundy-primary mb-2">أذكار قبل النوم</h4>
                <p className="text-text-secondary text-sm line-clamp-2">
                  {azkar.beforeSleep.length > 0 ? azkar.beforeSleep[0] : 'لا توجد أذكار مسجلة'}
                  {azkar.beforeSleep.length > 1 && (
                    <span className="text-error ml-2">+ {azkar.beforeSleep.length - 1} أكثر</span>
                  )}
                </p>
                <button
                  className="mt-2 text-burgundy-primary text-sm hover:text-burgundy-primary/90 transition-colors w-full"
                  onClick={() => console.log('Add before sleep azkar')}
                  aria-label="إضافة تذكير أذكار قبل النوم"
                >
                  إضافة
                </button>
              </div>
            </div>
          </div>

          {/* Quran Section */}
          <div className="rounded-lg bg-bg-widget border border-border/30 p-4 h-full">
            <h3 className="text-semibold text-text-primary mb-3">كتاب الله</h3>
            <p className="text-xs text-text-muted/60 mb-3"> أهداف القراءة القرآنية</p>

            {quranGoal && (
              <div>
                <div className="flex items-between justify-between mb-2">
                  <span>
                    {quranGoal.currentPages}/{quranGoal.targetPages} صفحة
                  </span>
                  <span className="text-caption text-text-secondary">
                    {quranGoal.progress}%
                  </span>
                </div>
                <div className="w-full bg-bg-widget/50 rounded-full h-2">
                  <div
                    className=`h-full rounded-full transition-width ${quranGoal.progress > 70 ? 'bg-burgundy-primary' : quranGoal.progress > 40 ? 'bg-burgundy-accent' : 'bg-error'}`}
                    style={{ width: `${quranGoal.progress}%` }}
                  />
                </div>
                <p className="text-caption text-text-muted mt-1">
                  حتى {quranGoal.targetDate}
                </p>
                <button
                  className="mt-2 w-full px-3 py-1 text-xs text-burgundy-primary hover:text-burgundy-primary/90 transition-colors"
                  onClick={() => console.log('Update Quran progress')}
                  aria-label="تحديث تقدم القرآن"
                >
                  تسجيل القراءة
                </button>
              </div>
            )} else (
              <p className="text-text-muted text-center py-8">
               لا توجد أهداف قرآنية مسجلة
              </p>
              <button
                className="mt-2 w-full px-3 py-1 text-xs text-burgundy-primary hover:text-burgundy-primary/90 transition-colors"
                onClick={() => console.log('Set Quran goal')}
                aria-label="إعداد هدف قرآني"
              >
                إنشاء هدف
              </button>
            )
          </div>

        </div>
      </section>
    </div>
  )
}

export default Worship