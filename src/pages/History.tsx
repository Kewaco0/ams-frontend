import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { transactionApi, Transaction } from '../services/api'

export default function History() {
  const { account } = useAuth()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    transactionApi.getHistory(account!.accountNumber)
      .then(res => setTransactions(res.data.data || []))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <div className="page-header">
        <h1>📋 Transaction History</h1>
        <p>All transactions for account {account?.accountNumber}</p>
      </div>

      <div className="card">
        {loading ? (
          <p style={{ textAlign: 'center', color: 'var(--muted)', padding: 40 }}>Loading transactions...</p>
        ) : transactions.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--muted)', padding: 40 }}>No transactions found.</p>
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
                {transactions.map((tx, i) => (
                  <tr key={tx.id}>
                    <td style={{ color: 'var(--muted)', fontSize: 13 }}>{i + 1}</td>
                    <td>
                      <span className={`badge ${tx.transactionType === 'Deposit' ? 'badge-deposit' : 'badge-withdrawal'}`}>
                        {tx.transactionType === 'Deposit' ? '⬆ ' : '⬇ '}{tx.transactionType}
                      </span>
                    </td>
                    <td style={{ fontWeight: 700 }}>R {tx.amount.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</td>
                    <td>R {tx.balanceBefore.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</td>
                    <td>R {tx.balanceAfter.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</td>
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
