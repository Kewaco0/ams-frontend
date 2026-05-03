import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { reportApi, ReportSummary, DailySummary, FailedLogin, Transaction } from '../services/api'

export default function Reports() {
  const [summary, setSummary] = useState<ReportSummary | null>(null)
  const [daily, setDaily] = useState<DailySummary[]>([])
  const [failedLogins, setFailedLogins] = useState<FailedLogin[]>([])
  const [failedTx, setFailedTx] = useState<Transaction[]>([])
  const [activeTab, setActiveTab] = useState<'overview' | 'daily' | 'failedLogins' | 'failedTx'>('overview')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      reportApi.getSummary(),
      reportApi.getDaily(),
      reportApi.getFailedLogins(),
      reportApi.getFailedTransactions()
    ]).then(([s, d, fl, ft]) => {
      setSummary(s.data.data)
      setDaily(d.data.data || [])
      setFailedLogins(fl.data.data || [])
      setFailedTx(ft.data.data || [])
    }).finally(() => setLoading(false))
  }, [])

  const tabs = [
    { key: 'overview', label: '📊 Overview' },
    { key: 'daily', label: '📅 Daily Summary' },
    { key: 'failedLogins', label: '🔒 Failed Logins' },
    { key: 'failedTx', label: '❌ Failed Transactions' },
  ] as const

  if (loading) return <p style={{ textAlign: 'center', padding: 60, color: 'var(--muted)' }}>Loading reports...</p>

  return (
    <div>
      <div className="page-header">
        <h1>📊 Reports</h1>
        <p>System-wide transaction and security reports</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: '10px 20px',
              borderRadius: 8,
              border: 'none',
              fontWeight: 600,
              fontSize: 14,
              cursor: 'pointer',
              background: activeTab === tab.key ? 'var(--primary)' : 'var(--card)',
              color: activeTab === tab.key ? '#fff' : 'var(--text)',
              boxShadow: 'var(--shadow)'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && summary && (
        <div>
          {/* Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 28 }}>
            {[
              { label: 'Total Deposits', value: `R ${summary.totalDeposits.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}`, count: `${summary.depositCount} transactions`, color: 'var(--success)', icon: '⬆' },
              { label: 'Total Withdrawals', value: `R ${summary.totalWithdrawals.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}`, count: `${summary.withdrawalCount} transactions`, color: 'var(--accent)', icon: '⬇' },
              { label: 'Failed Transactions', value: summary.failedCount.toString(), count: 'total failures', color: 'var(--danger)', icon: '❌' },
              { label: 'Failed Logins', value: failedLogins.length.toString(), count: 'total attempts', color: '#6b46c1', icon: '🔒' },
            ].map(card => (
              <div key={card.label} className="card" style={{ borderLeft: `4px solid ${card.color}` }}>
                <p style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 8 }}>
                  {card.icon} {card.label}
                </p>
                <p style={{ fontSize: 24, fontWeight: 800, color: card.color }}>{card.value}</p>
                <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>{card.count}</p>
              </div>
            ))}
          </div>

          {/* Bar Chart */}
          {daily.length > 0 && (
            <div className="card">
              <h3 style={{ color: 'var(--primary)', marginBottom: 20, fontWeight: 700 }}>Daily Transaction Chart</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={daily.slice(0, 10).reverse().map(d => ({
                  date: new Date(d.date).toLocaleDateString('en-ZA', { month: 'short', day: 'numeric' }),
                  Deposits: d.totalDepositAmount,
                  Withdrawals: d.totalWithdrawalAmount
                }))}>
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(v: number) => `R ${v.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}`} />
                  <Legend />
                  <Bar dataKey="Deposits" fill="var(--success)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Withdrawals" fill="var(--accent)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* Daily Summary Tab */}
      {activeTab === 'daily' && (
        <div className="card">
          <h3 style={{ color: 'var(--primary)', marginBottom: 16, fontWeight: 700 }}>Daily Transaction Summary</h3>
          {daily.length === 0 ? (
            <p style={{ color: 'var(--muted)', textAlign: 'center', padding: 30 }}>No data available.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Total Transactions</th>
                    <th>Deposits (#)</th>
                    <th>Withdrawals (#)</th>
                    <th>Total Deposited</th>
                    <th>Total Withdrawn</th>
                  </tr>
                </thead>
                <tbody>
                  {daily.map(d => (
                    <tr key={d.date}>
                      <td style={{ fontWeight: 600 }}>{new Date(d.date).toLocaleDateString()}</td>
                      <td>{d.totalTransactions}</td>
                      <td><span className="badge badge-deposit">{d.totalDeposits}</span></td>
                      <td><span className="badge badge-withdrawal">{d.totalWithdrawals}</span></td>
                      <td style={{ color: 'var(--success)', fontWeight: 600 }}>
                        R {d.totalDepositAmount.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}
                      </td>
                      <td style={{ color: 'var(--accent)', fontWeight: 600 }}>
                        R {d.totalWithdrawalAmount.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Failed Logins Tab */}
      {activeTab === 'failedLogins' && (
        <div className="card">
          <h3 style={{ color: 'var(--primary)', marginBottom: 16, fontWeight: 700 }}>Failed Login Attempts</h3>
          {failedLogins.length === 0 ? (
            <p style={{ color: 'var(--muted)', textAlign: 'center', padding: 30 }}>No failed login attempts.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Account Number</th>
                    <th>Reason</th>
                    <th>Date & Time</th>
                  </tr>
                </thead>
                <tbody>
                  {failedLogins.map((fl, i) => (
                    <tr key={fl.id}>
                      <td style={{ color: 'var(--muted)' }}>{i + 1}</td>
                      <td style={{ fontWeight: 600 }}>{fl.accountNumber}</td>
                      <td><span className="badge badge-danger">{fl.reason}</span></td>
                      <td style={{ fontSize: 13, color: 'var(--muted)' }}>{new Date(fl.attemptDate).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Failed Transactions Tab */}
      {activeTab === 'failedTx' && (
        <div className="card">
          <h3 style={{ color: 'var(--primary)', marginBottom: 16, fontWeight: 700 }}>Failed Transactions</h3>
          {failedTx.length === 0 ? (
            <p style={{ color: 'var(--muted)', textAlign: 'center', padding: 30 }}>No failed transactions.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Account</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Reason</th>
                    <th>Date & Time</th>
                  </tr>
                </thead>
                <tbody>
                  {failedTx.map((tx, i) => (
                    <tr key={tx.id}>
                      <td style={{ color: 'var(--muted)' }}>{i + 1}</td>
                      <td style={{ fontWeight: 600 }}>{tx.accountNumber}</td>
                      <td><span className="badge badge-withdrawal">{tx.transactionType}</span></td>
                      <td style={{ fontWeight: 700 }}>R {tx.amount.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</td>
                      <td><span className="badge badge-danger">{tx.failureReason}</span></td>
                      <td style={{ fontSize: 13, color: 'var(--muted)' }}>{new Date(tx.transactionDate).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
