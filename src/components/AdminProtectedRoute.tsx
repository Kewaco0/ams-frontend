import { Navigate, Outlet, useNavigate } from 'react-router-dom'
import { useAdmin } from '../context/AdminContext'

export default function AdminProtectedRoute() {
  const { adminToken, adminLogout } = useAdmin()
  const navigate = useNavigate()

  if (!adminToken) return <Navigate to="/admin-login" replace />

  return (
    <div>
      <nav style={{
        background: '#1a1a2e', color: '#fff', padding: '0 20px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        height: 60, boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
      }}>
        <span style={{ fontWeight: 800, fontSize: 18, color: '#f0a500' }}>
          🔧 AMS Admin Panel
        </span>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <span style={{ fontSize: 13, opacity: 0.8 }}>👤 Administrator</span>
          <button onClick={() => { adminLogout(); navigate('/admin-login') }} style={{
            background: '#e53e3e', color: '#fff', border: 'none',
            borderRadius: 6, padding: '6px 14px', fontWeight: 700,
            cursor: 'pointer', fontSize: 13
          }}>Logout</button>
        </div>
      </nav>
      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '28px 16px' }}>
        <Outlet />
      </main>
    </div>
  )
}
