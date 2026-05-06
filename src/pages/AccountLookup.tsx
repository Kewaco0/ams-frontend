import { useState } from 'react'
import { accountApi, Account } from '../services/api'

const fmt = (n: number) => `RWF ${n.toLocaleString('en-RW', { minimumFractionDigits: 0 })}`

export default function AccountLookup() {
  const [search, setSearch] = useState('')
  const [account, setAccount] = useState<Account | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!search.trim()) return setError('Enter an account number.')
    setLoading(true); setError(''); setAccount(null)
    try {
      const res = await accountApi.getAccount(search.trim().toUpperCase())
      if (res.data.success) {
        setAccount(res.data.data)
      } else {
        setError('Account not found.')
      }
    } catch {
      setError('Account not found.')
    } finally { setLoading(false) }
  }

  return (
    <div style={{ maxWidth: 560, margin: '0 auto' }}>
      <div className="page-header">
        <h1>🔍 Account Lookup</h1>
        <p>Retrieve account details by account number</p>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <form onSubmit={handleSearch}>
          <div className="form-group">
            <label>Account Number</label>
            <input type="text" placeholder="e.g. ACC001" value={search}
              onChange={e => setSearch(e.target.value)} autoFocus />
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Searching...' : '🔍 Find Account'}
          </button>
        </form>
      </div>

      {account && (
        <div className="card">
          <h3 style={{ color: 'var(--primary)', marginBottom: 20, fontWeight: 700 }}>Account Details</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {[
              { label: 'Account Number', value: account.accountNumber },
              { label: 'Account Holder', value: account.accountHolderName },
              { label: 'Current Balance', value: fmt(account.balance) },
              { label: 'Account Status', value: account.isBlocked ? '🔴 Blocked' : '🟢 Active' },
            ].map(item => (
              <div key={item.label} style={{ padding: '14px 16px', background: 'var(--bg)', borderRadius: 8 }}>
                <p style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>
                  {item.label}
                </p>
                <p style={{ fontWeight: 700, color: 'var(--text)' }}>{item.value}</p>
              </div>
            ))}
          </div>
          {account.isBlocked && (
            <div className="alert alert-error" style={{ marginTop: 16 }}>
              ⚠ This account is blocked. Please visit your bank branch or contact support to unblock it.
            </div>
          )}
        </div>
      )}
    </div>
  )
}
