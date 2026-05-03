import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { accountApi, Account } from '../services/api'

export default function Dashboard() {
  const { account: authAccount, login, token } = useAuth()
  const [account, setAccount] = useState<Account | null>(authAccount)
  const navigate = useNavigate()

  useEffect(() => {
    if (authAccount) {
      accountApi.getAccount(authAccount.accountNumber).then(res => {
        if (res.data.success) {
          setAccount(res.data.data)
          login(res.data.data, token!)
        }
      })
    }
  }, [])

  if (!account) return <p>Loading...</p>

  return (
    <div>
      <div className="page-header">
        <h1>Welcome, {account.accountHolderName} 👋</h1>
        <p>Here's your account overview</p>
      </div>

      {/* Balance Card */}
      <div style={{
        background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%)',
        borderRadius: 16,
        padding: '32px 36px',
        color: '#fff',
        marginBottom: 28,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 8px 32px rgba(26,60,110,0.3)'
      }}>
        <div>
          <p style={{ opacity: 0.75, fontSize: 14, marginBottom: 8 }}>Available Balance</p>
          <h2 style={{ fontSize: 42, fontWeight: 800, letterSpacing: 1 }}>
            R {account.balance.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}
          </h2>
          <p style={{ opacity: 0.7, fontSize: 13, marginTop: 8 }}>
            Account No: {account.accountNumber}
          </p>
        </div>
        <div style={{ fontSize: 72, opacity: 0.3 }}>💳</div>
      </div>

      {/* Account Details */}
      <div className="card" style={{ marginBottom: 28 }}>
        <h3 style={{ color: 'var(--primary)', marginBottom: 16, fontWeight: 700 }}>Account Details</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {[
            { label: 'Account Holder', value: account.accountHolderName },
            { label: 'Account Number', value: account.accountNumber },
            { label: 'Account Status', value: account.isBlocked ? '🔴 Blocked' : '🟢 Active' },
            { label: 'Current Balance', value: `R ${account.balance.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}` },
          ].map(item => (
            <div key={item.label} style={{ padding: '14px 18px', background: 'var(--bg)', borderRadius: 8 }}>
              <p style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>
                {item.label}
              </p>
              <p style={{ fontWeight: 700, color: 'var(--text)' }}>{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 style={{ color: 'var(--primary)', marginBottom: 16, fontWeight: 700 }}>Quick Actions</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          {[
            { label: '💸 Withdraw', path: '/withdraw', color: 'var(--accent)' },
            { label: '💰 Deposit', path: '/deposit', color: 'var(--success)' },
            { label: '📋 History', path: '/history', color: 'var(--primary-light)' },
            { label: '📊 Reports', path: '/reports', color: '#6b46c1' },
          ].map(action => (
            <button
              key={action.path}
              onClick={() => navigate(action.path)}
              style={{
                background: action.color,
                color: '#fff',
                border: 'none',
                borderRadius: 10,
                padding: '18px 12px',
                fontWeight: 700,
                fontSize: 14,
                cursor: 'pointer',
                transition: 'transform 0.15s, opacity 0.15s'
              }}
              onMouseOver={e => (e.currentTarget.style.opacity = '0.85')}
              onMouseOut={e => (e.currentTarget.style.opacity = '1')}
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
