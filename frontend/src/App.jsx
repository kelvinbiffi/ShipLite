import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import LabelsListPage from './pages/LabelsListPage'
import NewLabelPage from './pages/NewLabelPage'
import SavedAddressesPage from './pages/SavedAddressesPage'
import DashboardPage from './pages/DashboardPage'
import NotFoundPage from './pages/NotFoundPage'
import PageShell from './components/PageShell'
import AuthGuard from './components/AuthGuard'

function PrivateRoute({ children }) {
  // AuthGuard will verify token and fetch user if needed
  return <AuthGuard>{children}</AuthGuard>
}

function PublicRoute({ children }) {
  const { user, token } = useAuthStore()
  // If user is authenticated, redirect to dashboard
  if (user && token) {
    return <Navigate to="/dashboard" replace />
  }
  return children
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route 
          path="/login" 
          element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          } 
        />
        <Route 
          path="/register" 
          element={
            <PublicRoute>
              <RegisterPage />
            </PublicRoute>
          } 
        />
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <PageShell>
                <DashboardPage />
              </PageShell>
            </PrivateRoute>
          }
        />
        <Route
          path="/labels"
          element={
            <PrivateRoute>
              <PageShell>
                <LabelsListPage />
              </PageShell>
            </PrivateRoute>
          }
        />
        <Route
          path="/labels/new"
          element={
            <PrivateRoute>
              <PageShell>
                <NewLabelPage />
              </PageShell>
            </PrivateRoute>
          }
        />
        <Route
          path="/addresses"
          element={
            <PrivateRoute>
              <PageShell>
                <SavedAddressesPage />
              </PageShell>
            </PrivateRoute>
          }
        />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App

