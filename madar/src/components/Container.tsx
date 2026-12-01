import React from 'react'

export const Container = React.forwardRef<
  HTMLDivElement,
  { showSidebar?: boolean }
>(({ showSidebar = true }, ref) => (
  <div
    ref={ref}
    className="min-h-screen bg-bg-primary text-text-primary transition-colors duration-300"
    dir="rtl"
  >
    <header className="border-b border-border border-border-light/50 bg-bg-secondary/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-[1440px] mx-auto px-4 py-3 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">MADAR</h1>
        <button
          className="p-2 rounded-lg hover:bg-widget-hover focus:outline-none focus:ring-2 focus:ring-focus transition-colors"
          aria-label="Toggle sidebar"
        >
          {showSidebar ? '☰' : '✕'}
        </button>
      </div>
    </header>

    <main className="flex min-h-screen">
      {showSidebar && (
        <aside className="w-64 bg-bg-secondary border-r border-border/50 flex-shrink-0">
          <nav className="space-y-2 p-2">
            <button className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-widget-hover transition-colors">
              لوحة التحكم
              <svg
                className="w-4 h-4 text-text-muted"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 3l9 9-3 9-5-5 5-5-3 9H12z" />
              </svg>
            </button>
            <button className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-widget-hover transition-colors">
              المهام
              <svg
                className="w-4 h-4 text-text-muted"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M14 2H6a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V8z" />
              </svg>
              <span className="hidden sm:inline">Tasks</span>
            </button>
            <button className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-widget-hover transition-colors">
              التقويم
              <svg
                className="w-4 h-4 text-text-muted"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 2c5.52 0 10 4.48 10 10s-4.48 10-10 10S2 17.52 2 12a10 10 0 005-9.39zm0 2c3.31 0 6 2.69 6 6s-2.69 6-6 6S6 11.31 6 8s2.69-6 6-6zM2 4.8L12 16.1l10-4.3H2z" />
              </svg>
              <span className="hidden sm:inline">Calendar</span>
            </button>
            <button className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-widget-hover transition-colors">
              العادات
              <svg
                className="w-4 h-4 text-text-muted"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 3v8l6 4v4h-8v2h8v4l-6 4v8H3v-8l6-4V7l5.5-2.7L12 3zM2 15l5.5 3L12 19l6.5-3L2 15zM2 12l5.5-3L12 9l6.5 3H2z" />
              </svg>
              <span className="hidden sm:inline">Habits</span>
            </button>
          </nav>
        </aside>
      )}

      <div className="flex-1 p-4 overflow-x-auto">
        {/* Page content will be rendered here */}
      </div>
    </main>
  </div>
)

export default Container
