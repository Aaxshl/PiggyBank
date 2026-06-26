import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import { DataProvider } from './context/DataContext'
import Layout from './components/layout/Layout'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import Goals from './pages/Goals'
import MonthlyPlanner from './pages/MonthlyPlanner'
import Transactions from './pages/Transactions'
import Settings from './pages/Settings'

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth()
  return user ? children : <Navigate to="/auth" replace />
}

const AppRoutes = () => {
  const { user } = useAuth()
  return (
    <Routes>
      <Route path="/auth" element={user ? <Navigate to="/" replace /> : <AuthPage />} />
      <Route path="/" element={
        <ProtectedRoute>
          <DataProvider>
            <Layout />
          </DataProvider>
        </ProtectedRoute>
      }>
        <Route index element={<Dashboard />} />
        <Route path="goals" element={<Goals />} />
        <Route path="planner" element={<MonthlyPlanner />} />
        <Route path="transactions" element={<Transactions />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              borderRadius: '16px',
              fontFamily: 'DM Sans, sans-serif',
              fontWeight: 600,
            },
            success: { style: { background: '#d4f1e4', color: '#065f46' } },
            error: { style: { background: '#ffe4e6', color: '#9f1239' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  )
}
