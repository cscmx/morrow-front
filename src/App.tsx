import { Navigate, Route, Routes } from 'react-router'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { CalendarProvider } from '@/context/CalendarContext'
import { MembersProvider } from '@/context/MembersContext'
import { CalendarPage } from '@/pages/CalendarPage'
import { LandingPage } from '@/pages/LandingPage'
import { LoginPage } from '@/pages/LoginPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/calendar"
        element={
          <ProtectedRoute>
            <CalendarProvider>
              <MembersProvider>
                <CalendarPage />
              </MembersProvider>
            </CalendarProvider>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
