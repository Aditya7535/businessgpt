import React, { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout/Layout'
import CommandPalette from './components/CommandPalette'

const StoryLanding = lazy(() => import('./pages/StoryLanding'))
const Login = lazy(() => import('./pages/Login'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const POS = lazy(() => import('./pages/POS'))
const Inventory = lazy(() => import('./pages/Inventory'))
const Chat = lazy(() => import('./pages/Chat'))
const Analytics = lazy(() => import('./pages/Analytics'))
const Reports = lazy(() => import('./pages/Reports'))
const Alerts = lazy(() => import('./pages/Alerts'))
const Settings = lazy(() => import('./pages/Settings'))
const Upload = lazy(() => import('./pages/Upload'))
const Market = lazy(() => import('./pages/Market'))

const PageLoader = () => (
  <div className="h-screen w-full flex flex-col items-center justify-center bg-[var(--bg-main)] text-[var(--text-main)] font-sans gap-3 select-none">
    <div className="w-8 h-8 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
    <div className="text-[11px] font-mono text-[var(--text-dim)] uppercase tracking-wider">
      Loading...
    </div>
  </div>
)

// Route Guard Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, loading, hasRole, user } = useAuth()

  if (loading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[var(--bg-main)] text-[var(--text-main)] font-sans gap-4 select-none">
        <div className="w-14 h-14 flex items-center justify-center animate-bounce">
          <img src="/logo_mark.png" alt="BusinessGPT" className="w-full h-full object-contain drop-shadow-md" />
        </div>
        <div className="text-center space-y-1">
          <div className="text-xs font-mono font-bold text-[var(--text-main)] uppercase tracking-widest flex items-center gap-1.5 justify-center">
            <span>BusinessGPT</span>
            <span className="text-[var(--accent-ink)] bg-[var(--accent)] px-1 py-0.2 rounded-[2px] text-[10px]">OS</span>
          </div>
          <div className="text-[10px] font-mono text-[var(--text-dim)] uppercase tracking-wider">
            Loading Your Business Partner...
          </div>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !hasRole(allowedRoles)) {
    const fallback = user?.role === 'EMPLOYEE' ? '/pos' : '/dashboard'
    return <Navigate to={fallback} replace />
  }

  return children
}

function AppRoutes() {
  const location = useLocation()

  return (
    <Suspense fallback={<PageLoader />}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
        {/* Cinematic Storytelling Start Screen (Public) */}
        <Route path="/" element={<StoryLanding />} />
        <Route path="/story" element={<StoryLanding />} />

        {/* Public Login Kiosk */}
        <Route path="/login" element={<Login />} />

        {/* Authenticated Application Console */}
        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['OWNER']}>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/pos"
            element={
              <ProtectedRoute allowedRoles={['EMPLOYEE', 'MANAGER', 'OWNER']}>
                <POS />
              </ProtectedRoute>
            }
          />
          <Route
            path="/inventory"
            element={
              <ProtectedRoute allowedRoles={['MANAGER', 'OWNER']}>
                <Inventory />
              </ProtectedRoute>
            }
          />
          <Route
            path="/chat"
            element={
              <ProtectedRoute allowedRoles={['OWNER']}>
                <Chat />
              </ProtectedRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <ProtectedRoute allowedRoles={['OWNER']}>
                <Analytics />
              </ProtectedRoute>
            }
          />
          <Route
            path="/market"
            element={
              <ProtectedRoute allowedRoles={['MANAGER', 'OWNER']}>
                <Market />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <ProtectedRoute allowedRoles={['MANAGER', 'OWNER']}>
                <Reports />
              </ProtectedRoute>
            }
          />
          <Route
            path="/alerts"
            element={
              <ProtectedRoute allowedRoles={['MANAGER', 'OWNER']}>
                <Alerts />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute allowedRoles={['OWNER']}>
                <Settings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/upload"
            element={
              <ProtectedRoute allowedRoles={['MANAGER', 'OWNER']}>
                <Upload />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </AnimatePresence>
    </Suspense>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            className: 'font-mono text-xs',
            style: {
              background: 'var(--bg-surface-elevated)',
              color: 'var(--text-main)',
              border: '1px solid var(--border-color)',
              borderRadius: '10px',
            },
          }}
        />
        <CommandPalette />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}
