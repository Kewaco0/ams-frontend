import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { transactionApi } from '../services/api'

const QUICK_AMOUNTS = [100, 200, 500, 1000, 2000, 5000]

export default function Withdraw() {
  const { account, login, token } = useAuth()
  const [amount, setAmount] = useState('')
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [loading, setLoading] = useState(false)
  const [dispensed, setDispensed] = useState(false)

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault()
    const amt = parseFloat(amount)
    if (!amt || amt <= 0) return setMessage({ type: 'error', text: 'Enter a valid amount.' })
    setLoading(true)
    setMessage(null)
    setDispensed(false)
    try {
      const res = await transactionApi.withdraw(account!.accountNumber, amt)
      const data = res.data
      if (data.success) {
        setMessage({ type: 'success', text: data.message })
        setDispensed(true)
        setAmount('')
        // Update balance in context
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
        <h1>💸 Withdraw Cash</h1>
        <p>Available balance: <strong>R {account?.balance.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</strong></p>
      </div>

      <div className="card">
        {dispensed && (
          <div style={{
            textAlign: 'center',
            padding: '20px',
            background: '#f0fff4',
            borderRadius: 10,
            marginBottom: 20,
            border: '2px solid #c6f6d5'
          }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>💵</div>
            <p style={{ color: 'var(--success)', fontWeight: 700, fontSize: 16 }}>Cash Dispensed!</p>
            <p style={{ color: 'var(--muted)', fontSize: 13 }}>Please collect your cash from the slot.</p>
          </div>
        )}

        {message && (
          <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-error'}`}>
            {message.text}
          </div>
        )}

        <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 12, fontWeight: 600 }}>QUICK AMOUNTS</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 20 }}>
          {QUICK_AMOUNTS.map(q => (
            <button
              key={q}
              type="button"
              className="btn btn-outline"
              style={{ padding: '10px', fontSize: 14 }}
              onClick={() => setAmount(q.toString())}
            >
              R {q.toLocaleString()}
            </button>
          ))}
        </div>

        <form onSubmit={handleWithdraw}>
          <div className="form-group">
            <label>Custom Amount (R)</label>
            <input
              type="number"
              placeholder="Enter amount"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              min="1"
              step="0.01"
            />
          </div>
          <button type="submit" className="btn btn-accent" disabled={loading}>
            {loading ? 'Processing...' : '💸 Withdraw Cash'}
          </button>
        </form>
      </div>
    </div>
  )
}
