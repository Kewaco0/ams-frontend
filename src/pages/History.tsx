import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { transactionApi, Transaction } from '../services/api'

const fmt = (n: number) => `RWF ${n.toLocaleString('en-RW', { minimumFractionDigits: 0 })}`

export default function History() {
  const { account } = useAuth()
  const [all, setAll] = useState<Transaction[]>([])
  const [filtered, setFiltered] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [typeFilter, setTypeFilter] = useState('All')
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc')

  useEffect(() => {
    transactionApi.getHistory(account!.accountNumber)
      .then(res => {
        const data = res.data.data || []
        setAll(data)
        setFiltered(data)
      })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    let result = [...all]

    if (fromDate) result = result.filter(t => new Date(t.transactionDate) >= new Date(fromDate))
    if (toDate) {
      const to = new Date(toDate)
      to.setHours(23, 59, 59, 999)
      result = result.filter(t => new Date(t.transactionDate) <= to)
    }
    if (typeFilter !== 'All') result = result.filter(t => t.transactionType === typeFilter)

    result.sort((a, b) => {
      const diff = new Date(a.transactionDate).getTime() - new Date(b.transactionDate).getTime()
      return sortDir === 'desc' ? -diff : diff
    })

    setFiltered(result)
  }, [fromDate, toDate, typeFilter, sortDir, all])

  const clearFilters = () => { setFromDate(''); setToDate(''); setTypeFilter('All'); setSortDir('desc') }

  return (
    <div>
      <div className="page-header">
        <h1>📋 Transaction History</h1>
        <p>Account: <strong>{account?.accountNumber}</strong> — {filtered.length} transaction(s)</p>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 16, padding: '18px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, alignItems: 'end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>From Date</label>
            <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>To Date</label>
            <input type="date" value={toDate} onChange={e => setToDate(e.target.value)} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Type</label>
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
              style={{ padding: '12px 16px', border: '2px solid var(--border)', borderRadius: 8, fontSize: 15, outline: 'none' }}>
              <option value="All">All Types</option>
              <option value="Withdrawal">Withdrawal</option>
              <option value="Deposit">Deposit</option>
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Sort</label>
            <select value={sortDir} onChange={e => setSortDir(e.target.value as 'desc' | 'asc')}
              style={{ padding: '12px 16px', border: '2px solid var(--border)', borderRadius: 8, fontSize: 15, outline: 'none' }}>
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>
          </div>
          <button className="btn btn-outline" style={{ padding: '12px' }} onClick={clearFilters}>
            🔄 Clear
          </button>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <p style={{ textAlign: 'center', color: 'var(--muted)', padding: 40 }}>Loading transactions...</p>
        ) : filtered.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--muted)', padding: 40 }}>No transactions found for selected filters.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Balance Before</th>
                  <th>Balance After</th>
                  <th>Status</th>
                  <th>Reason</th>
                  <th>Date & Time</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((tx, i) => (
                  <tr key={tx.id}>
                    <td style={{ color: 'var(--muted)', fontSize: 13 }}>{i + 1}</td>
                    <td>
                      <span className={`badge ${tx.transactionType === 'Deposit' ? 'badge-deposit' : 'badge-withdrawal'}`}>
                        {tx.transactionType === 'Deposit' ? '⬆ ' : '⬇ '}{tx.transactionType}
                      </span>
                    </td>
                    <td style={{ fontWeight: 700 }}>{fmt(tx.amount)}</td>
                    <td>{fmt(tx.balanceBefore)}</td>
                    <td>{fmt(tx.balanceAfter)}</td>
                    <td>
                      <span className={`badge ${tx.status === 'Success' ? 'badge-success' : 'badge-danger'}`}>
                        {tx.status}
                      </span>
                    </td>
                    <td style={{ color: 'var(--muted)', fontSize: 13 }}>{tx.failureReason || '—'}</td>
                    <td style={{ fontSize: 13, color: 'var(--muted)' }}>
                      {new Date(tx.transactionDate).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
