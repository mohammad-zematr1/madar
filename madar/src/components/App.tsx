import React from 'react'
import { Container } from './design-system'
import { TasksProvider } from './features/Tasks/Tasks'
import { Dashboard } from './features/Dashboard/Dashboard'
import { Calendar } from './features/Calendar/Calendar'
import { Habits } from './features/Habits/Habits'
import { Goals } from './features/Goals/Goals'
import { Projects } from './features/Projects/Projects'
import { Notes } from './features/Notes/Notes'

export function App() {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>MADAR - مدار</title>
        <link rel="stylesheet" href="/css/output.css" />
      </head>
      <body>
        <TasksProvider>
          <Container>
            <Dashboard />
            <Calendar />
            <Habits />
            <Goals />
            <Projects />
            <Notes />
          </Container>
        </TasksProvider>
      </body>
    </html>
  )
}
