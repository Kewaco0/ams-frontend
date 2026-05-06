import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authApi } from '../services/api'
import { useAuth } from '../context/AuthContext'

type Step = 'card' | 'pin'

export default function Login() {
  const [step, setStep] = useState<Step>('card')
  const [accountNumber, setAccountNumber] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleCardSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!accountNumber.trim()) return setError('Please enter your account number.')
    setError('')
    setStep('pin')
  }

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pin.trim()) return setError('Please enter your PIN.')
    setLoading(true)
    setError('')
    try {
      const res = await authApi.login(accountNumber, pin)
      const data = res.data
      if (data.success) {
        login(data.account, data.token)
        navigate('/dashboard')
      } else {
        setError(data.message)
        setPin('')
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Login failed. Please try again.'
      setError(msg)
      setPin('')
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
      <div style={{ width: '100%', maxWidth: 420 }}>
        {/* ATM Header */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 64, marginBottom: 8 }}>🏧</div>
          <h1 style={{ color: '#fff', fontSize: 28, fontWeight: 800, letterSpacing: 1 }}>
            ATM Management System
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.7)', marginTop: 6 }}>AMS_25276</p>
        </div>

        <div className="card">
          {step === 'card' ? (
            <>
              <div style={{ textAlign: 'center', marginBottom: 24 }}>
                <div style={{ fontSize: 40, marginBottom: 8 }}>💳</div>
                <h2 style={{ color: 'var(--primary)', fontWeight: 700 }}>Insert Card</h2>
                <p style={{ color: 'var(--muted)', fontSize: 14, marginTop: 4 }}>
                  Enter your account number to begin
                </p>
              </div>
              {error && <div className="alert alert-error">{error}</div>}
              <form onSubmit={handleCardSubmit}>
                <div className="form-group">
                  <label>Account Number</label>
                  <input
                    type="text"
                    placeholder="e.g. ACC001"
                    value={accountNumber}
                    onChange={e => setAccountNumber(e.target.value)}
                    autoFocus
                  />
                </div>
                <button type="submit" className="btn btn-primary">Continue →</button>
              </form>
            </>
          ) : (
            <>
              <div style={{ textAlign: 'center', marginBottom: 24 }}>
                <div style={{ fontSize: 40, marginBottom: 8 }}>🔐</div>
                <h2 style={{ color: 'var(--primary)', fontWeight: 700 }}>Enter PIN</h2>
                <p style={{ color: 'var(--muted)', fontSize: 14, marginTop: 4 }}>
                  Account: <strong>{accountNumber}</strong>
                </p>
              </div>
              {error && <div className="alert alert-error">{error}</div>}
              <form onSubmit={handlePinSubmit}>
                <div className="form-group">
                  <label>PIN</label>
                  <input
                    type="password"
                    placeholder="Enter 4-digit PIN"
                    value={pin}
                    onChange={e => setPin(e.target.value)}
                    maxLength={6}
                    autoFocus
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Verifying...' : 'Verify PIN'}
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ marginTop: 10 }}
                  onClick={() => { setStep('card'); setError(''); setPin('') }}
                >
                  ← Back
                </button>
              </form>
            </>
          )}
        </div>

        <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 20 }}>
          Maximum 5 login attempts before account is blocked
        </p>
        <p style={{ textAlign: 'center', marginTop: 10, fontSize: 13 }}>
          <a href="/register" style={{ color: 'rgba(255,255,255,0.8)', fontWeight: 600 }}>
            📝 Don't have an account? Register here
          </a>
        </p>
        <p style={{ textAlign: 'center', marginTop: 8, fontSize: 13 }}>
          <a href="/admin-login" style={{ color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>
            🔧 Admin Panel
          </a>
        </p>
      </div>
    </div>
  )
}
