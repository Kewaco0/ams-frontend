import { useEffect, useState } from 'react'
import { adminApi, Account } from '../services/api'

const fmt = (n: number) => `RWF ${n.toLocaleString('en-RW', { minimumFractionDigits: 0 })}`

interface EditState { name: string; balance: string }

export default function Admin() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [filtered, setFiltered] = useState<Account[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [editId, setEditId] = useState<number | null>(null)
  const [editState, setEditState] = useState<EditState>({ name: '', balance: '' })
  const [msg, setMsg] = useState<{ id: number; text: string; ok: boolean } | null>(null)
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    adminApi.getAllAccounts()
      .then(res => {
        const data: Account[] = res.data.data || []
        setAccounts(data)
        applySearch(data, search)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const applySearch = (data: Account[], q: string) => {
    const lq = q.toLowerCase()
    setFiltered(lq ? data.filter(a =>
      a.accountNumber.toLowerCase().includes(lq) ||
      a.accountHolderName.toLowerCase().includes(lq)
    ) : data)
  }

  const handleSearch = (val: string) => { setSearch(val); applySearch(accounts, val) }

  const startEdit = (acc: Account) => {
    setEditId(acc.id)
    setEditState({ name: acc.accountHolderName, balance: acc.balance.toString() })
    setMsg(null)
  }

  const saveEdit = async (acc: Account) => {
    const bal = parseFloat(editState.balance)
    if (!editState.name.trim()) return setMsg({ id: acc.id, text: 'Name cannot be empty.', ok: false })
    if (isNaN(bal) || bal < 0) return setMsg({ id: acc.id, text: 'Balance must be 0 or more.', ok: false })
    setSaving(true)
    try {
      await adminApi.updateAccount(acc.accountNumber, editState.name.trim(), bal)
      setMsg({ id: acc.id, text: 'Account updated successfully.', ok: true })
      setEditId(null)
      load()
    } catch {
      setMsg({ id: acc.id, text: 'Update failed.', ok: false })
    } finally { setSaving(false) }
  }

  const toggleBlock = async (acc: Account) => {
    setSaving(true)
    try {
      if (acc.isBlocked) {
        await adminApi.unblockAccount(acc.accountNumber)
        setMsg({ id: acc.id, text: `Account ${acc.accountNumber} unblocked.`, ok: true })
      } else {
        await adminApi.blockAccount(acc.accountNumber)
        setMsg({ id: acc.id, text: `Account ${acc.accountNumber} blocked.`, ok: false })
      }
      load()
    } catch {
      setMsg({ id: acc.id, text: 'Action failed.', ok: false })
    } finally { setSaving(false) }
  }

  const totalBalance = accounts.reduce((s, a) => s + a.balance, 0)

  return (
    <div>
      <div className="page-header">
        <h1>⚙ Account Management</h1>
        <p>Manage all customer accounts — edit, block, unblock</p>
      </div>

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14, marginBottom: 22 }}>
        {[
          { label: 'Total Accounts', value: accounts.length, color: 'var(--primary)', icon: '👥' },
          { label: 'Active', value: accounts.filter(a => !a.isBlocked).length, color: 'var(--success)', icon: '🟢' },
          { label: 'Blocked', value: accounts.filter(a => a.isBlocked).length, color: 'var(--danger)', icon: '🔴' },
          { label: 'Total Funds', value: fmt(totalBalance), color: 'var(--accent)', icon: '💰' },
        ].map(c => (
          <div key={c.label} className="card" style={{ borderLeft: `4px solid ${c.color}`, padding: '14px 16px' }}>
            <p style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>
              {c.icon} {c.label}
            </p>
            <p style={{ fontSize: 18, fontWeight: 800, color: c.color }}>{c.value}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <input type="text" placeholder="🔍 Search by account number or name..."
          value={search} onChange={e => handleSearch(e.target.value)}
          style={{ width: '100%', padding: '10px 14px', border: '2px solid var(--border)', borderRadius: 8, fontSize: 14, outline: 'none', marginBottom: 16 }} />

        {loading ? (
          <p style={{ textAlign: 'center', color: 'var(--muted)', padding: 40 }}>Loading accounts...</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Account No.</th>
                  <th>Name</th>
                  <th>Balance</th>
                  <th>Status</th>
                  <th>Attempts</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(acc => (
                  <>
                    <tr key={acc.id}>
                      <td style={{ fontWeight: 700, color: 'var(--primary)', whiteSpace: 'nowrap' }}>{acc.accountNumber}</td>
                      <td>
                        {editId === acc.id
                          ? <input value={editState.name} onChange={e => setEditState(s => ({ ...s, name: e.target.value }))}
                              style={{ padding: '6px 10px', border: '2px solid var(--primary)', borderRadius: 6, fontSize: 14, width: '100%', minWidth: 140 }} />
                          : acc.accountHolderName}
                      </td>
                      <td>
                        {editId === acc.id
                          ? <input type="number" value={editState.balance} onChange={e => setEditState(s => ({ ...s, balance: e.target.value }))}
                              style={{ padding: '6px 10px', border: '2px solid var(--primary)', borderRadius: 6, fontSize: 14, width: 120 }} />
                          : <strong>{fmt(acc.balance)}</strong>}
                      </td>
                      <td>
                        <span className={`badge ${acc.isBlocked ? 'badge-danger' : 'badge-success'}`}>
                          {acc.isBlocked ? '🔴 Blocked' : '🟢 Active'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span className={`badge ${(acc as any).failedAttempts >= 5 ? 'badge-danger' : 'badge-success'}`}>
                          {(acc as any).failedAttempts ?? 0} / 5
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {editId === acc.id ? (
                            <>
                              <button onClick={() => saveEdit(acc)} disabled={saving}
                                style={{ background: 'var(--success)', color: '#fff', border: 'none', borderRadius: 6, padding: '5px 12px', fontWeight: 600, cursor: 'pointer', fontSize: 12 }}>
                                💾 Save
                              </button>
                              <button onClick={() => setEditId(null)}
                                style={{ background: 'var(--muted)', color: '#fff', border: 'none', borderRadius: 6, padding: '5px 12px', fontWeight: 600, cursor: 'pointer', fontSize: 12 }}>
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button onClick={() => startEdit(acc)}
                              style={{ background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: 6, padding: '5px 12px', fontWeight: 600, cursor: 'pointer', fontSize: 12 }}>
                              ✏ Edit
                            </button>
                          )}
                          <button onClick={() => toggleBlock(acc)} disabled={saving}
                            style={{
                              background: acc.isBlocked ? 'var(--success)' : 'var(--danger)',
                              color: '#fff', border: 'none', borderRadius: 6, padding: '5px 12px',
                              fontWeight: 600, cursor: 'pointer', fontSize: 12, whiteSpace: 'nowrap'
                            }}>
                            {acc.isBlocked ? '🔓 Unblock' : '🔒 Block'}
                          </button>
                        </div>
                      </td>
                    </tr>
                    {msg?.id === acc.id && (
                      <tr key={`msg-${acc.id}`}>
                        <td colSpan={6}>
                          <div className={`alert ${msg.ok ? 'alert-success' : 'alert-error'}`} style={{ margin: '4px 0' }}>
                            {msg.text}
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
