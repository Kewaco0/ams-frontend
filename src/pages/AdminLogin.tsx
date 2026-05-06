import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { adminApi } from '../services/api'
import { useAdmin } from '../context/AdminContext'

export default function AdminLogin() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { adminLogin } = useAdmin()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!username.trim() || !password.trim()) return setError('Username and password are required.')
    setLoading(true); setError('')
    try {
      const res = await adminApi.login(username, password)
      const data = res.data
      if (data.success) {
        adminLogin(data.token)
        navigate('/admin')
      } else {
        setError(data.message)
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Check credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20
    }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 56, marginBottom: 8 }}>🔧</div>
          <h1 style={{ color: '#fff', fontSize: 26, fontWeight: 800 }}>Admin Panel</h1>
          <p style={{ color: 'rgba(255,255,255,0.6)', marginTop: 6 }}>AMS_25276 — Bank Administration</p>
        </div>

        <div className="card">
          <h2 style={{ color: 'var(--primary)', fontWeight: 700, marginBottom: 20, textAlign: 'center' }}>
            Administrator Login
          </h2>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Username</label>
              <input type="text" placeholder="Enter admin username" value={username}
                onChange={e => setUsername(e.target.value)} autoFocus />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" placeholder="Enter admin password" value={password}
                onChange={e => setPassword(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Logging in...' : '🔧 Admin Login'}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: 'var(--muted)' }}>
            <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              ← Back to ATM Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
