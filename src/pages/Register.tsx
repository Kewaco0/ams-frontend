import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { authApi } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const [name, setName] = useState('')
  const [pin, setPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [initialBalance, setInitialBalance] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!name.trim()) return setError('Full name is required.')
    if (pin.length < 4 || pin.length > 6) return setError('PIN must be 4 to 6 digits.')
    if (!/^\d+$/.test(pin)) return setError('PIN must contain digits only.')
    if (pin !== confirmPin) return setError('PINs do not match.')

    const balance = parseFloat(initialBalance) || 0
    if (balance < 0) return setError('Initial balance cannot be negative.')

    setLoading(true)
    try {
      const res = await authApi.register(name.trim(), pin, balance)
      const data = res.data
      if (data.success) {
        login(data.account, data.token)
        navigate('/dashboard')
      } else {
        setError(data.message)
      }
    } catch (err: any) {
      const msg = err.response?.data?.message
        || err.response?.data?.title
        || (err.response ? `Server error ${err.response.status}` : 'Cannot connect to server. Make sure the backend is running.')
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20
    }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 64, marginBottom: 8 }}>🏧</div>
          <h1 style={{ color: '#fff', fontSize: 28, fontWeight: 800, letterSpacing: 1 }}>
            ATM Management System
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.7)', marginTop: 6 }}>AMS_25276</p>
        </div>

        <div className="card">
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div style={{ fontSize: 40, marginBottom: 8 }}>📝</div>
            <h2 style={{ color: 'var(--primary)', fontWeight: 700 }}>Create Account</h2>
            <p style={{ color: 'var(--muted)', fontSize: 14, marginTop: 4 }}>
              Register a new ATM account
            </p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="e.g. Jean Pierre Habimana"
                value={name}
                onChange={e => setName(e.target.value)}
                autoFocus
              />
            </div>
            <div className="form-group">
              <label>Initial Deposit (RWF)</label>
              <input
                type="number"
                placeholder="e.g. 50000 (optional)"
                value={initialBalance}
                onChange={e => setInitialBalance(e.target.value)}
                min="0"
                step="1"
              />
            </div>
            <div className="form-group">
              <label>PIN (4–6 digits)</label>
              <input
                type="password"
                placeholder="Choose a PIN"
                value={pin}
                onChange={e => setPin(e.target.value)}
                maxLength={6}
              />
            </div>
            <div className="form-group">
              <label>Confirm PIN</label>
              <input
                type="password"
                placeholder="Re-enter your PIN"
                value={confirmPin}
                onChange={e => setConfirmPin(e.target.value)}
                maxLength={6}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating Account...' : '✅ Create Account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 16, fontSize: 14, color: 'var(--muted)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Login here
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
