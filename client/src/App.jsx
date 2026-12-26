import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import AppShell from './app/AppShell'
import HomePage from './pages/HomePage'
import PublicHomePage from './pages/PublicHomePage'
import CaptionsPage from './pages/CaptionsPage'
import PhrasesPage from './pages/PhrasesPage'
import LearnPage from './pages/LearnPage'
import LessonPage from './pages/LessonPage'
import EmergencyPage from './pages/EmergencyPage'
import SettingsPage from './pages/SettingsPage'
import AuthPage from './pages/AuthPage'
import AdminUsersPage from './pages/AdminUsersPage'
import { useAuth } from './lib/useAuth'
import { useT } from './lib/useT'

function HomeRoute() {
  const { user } = useAuth()
  return user ? <AppShell /> : <PublicHomePage />
}

function RequireAuth() {
  const { user, loading } = useAuth()
  const t = useT()
  const location = useLocation()
  if (loading) return <p className="my-[1em] grid min-h-svh place-items-center text-muted" role="status">{t('auth.checking')}</p>
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  return <Outlet />
}

function RequireAdmin() {
  const { user } = useAuth()
  return user?.role === 'admin' ? <Outlet /> : <Navigate to="/" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage />} />
      <Route path="/" element={<HomeRoute />}>
        <Route index element={<HomePage />} />
      </Route>
      <Route element={<RequireAuth />}>
        <Route element={<AppShell />}>
          <Route path="/captions" element={<CaptionsPage />} />
          <Route path="/phrases" element={<PhrasesPage />} />
          <Route path="/learn" element={<LearnPage />} />
          <Route path="/learn/:lessonId" element={<LessonPage />} />
          <Route path="/emergency" element={<EmergencyPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route element={<RequireAdmin />}>
            <Route path="/admin" element={<AdminUsersPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
