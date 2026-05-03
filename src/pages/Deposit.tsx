import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { transactionApi } from '../services/api'

export default function Deposit() {
  const { account, login, token } = useAuth()
  const [amount, setAmount] = useState('')
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [loading, setLoading] = useState(false)

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault()
    const amt = parseFloat(amount)
    if (!amt || amt <= 0) return setMessage({ type: 'error', text: 'Enter a valid amount.' })
    setLoading(true)
    setMessage(null)
    try {
      const res = await transactionApi.deposit(account!.accountNumber, amt)
      const data = res.data
      if (data.success) {
        setMessage({ type: 'success', text: data.message })
        setAmount('')
        login({ ...account!, balance: data.data.balanceAfter }, token!)
      } else {
        setMessage({ type: 'error', text: data.message })
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Transaction failed.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 520, margin: '0 auto' }}>
      <div className="page-header">
        <h1>💰 Deposit Money</h1>
        <p>Current balance: <strong>R {account?.balance.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</strong></p>
      </div>

      <div className="card">
        {message && (
          <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-error'}`}>
            {message.text}
          </div>
        )}

        {message?.type === 'success' && (
          <div style={{ textAlign: 'center', padding: '16px 0', marginBottom: 16 }}>
            <div style={{ fontSize: 48 }}>✅</div>
            <p style={{ color: 'var(--success)', fontWeight: 700, marginTop: 8 }}>Deposit Successful!</p>
          </div>
        )}

        <form onSubmit={handleDeposit}>
          <div className="form-group">
            <label>Deposit Amount (R)</label>
            <input
              type="number"
              placeholder="Enter amount to deposit"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              min="1"
              step="0.01"
              autoFocus
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Processing...' : '💰 Deposit Money'}
          </button>
        </form>
      </div>
    </div>
  )
}
