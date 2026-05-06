import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { AdminProvider } from './context/AdminContext'
import ProtectedRoute from './components/ProtectedRoute'
import AdminProtectedRoute from './components/AdminProtectedRoute'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Withdraw from './pages/Withdraw'
import Deposit from './pages/Deposit'
import History from './pages/History'
import Reports from './pages/Reports'
import ATMFlow from './pages/ATMFlow'
import AccountLookup from './pages/AccountLookup'
import AdminLogin from './pages/AdminLogin'
import Admin from './pages/Admin'

export default function App() {
  return (
    <AuthProvider>
      <AdminProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/admin-login" element={<AdminLogin />} />

            {/* User routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/atm-flow" element={<ATMFlow />} />
              <Route path="/withdraw" element={<Withdraw />} />
              <Route path="/deposit" element={<Deposit />} />
              <Route path="/history" element={<History />} />
              <Route path="/account-lookup" element={<AccountLookup />} />
              <Route path="/reports" element={<Reports />} />
            </Route>

            {/* Admin routes */}
            <Route element={<AdminProtectedRoute />}>
              <Route path="/admin" element={<Admin />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AdminProvider>
    </AuthProvider>
  )
}
