import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authApi, transactionApi } from '../services/api'
import { useAuth } from '../context/AuthContext'

type Step = 'insert' | 'pin' | 'verify' | 'menu' | 'amount' | 'processing' | 'dispense' | 'rejected'
type TxType = 'Withdrawal' | 'Deposit'

const fmt = (n: number) => `RWF ${n.toLocaleString('en-RW', { minimumFractionDigits: 0 })}`

const StepIndicator = ({ current }: { current: Step }) => {
  const steps = ['insert', 'pin', 'verify', 'menu', 'amount', 'processing', 'dispense']
  const labels = ['Insert Card', 'Enter PIN', 'Verify', 'Select', 'Amount', 'Processing', 'Complete']
  const idx = steps.indexOf(current === 'rejected' ? 'processing' : current)
  return (
    <div style={{ display: 'flex', justifyContent: 'center', gap: 0, marginBottom: 28, flexWrap: 'wrap' }}>
      {labels.map((label, i) => (
        <div key={label} style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%', display: 'flex',
              alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14,
              background: i < idx ? 'var(--success)' : i === idx ? 'var(--primary)' : 'var(--border)',
              color: i <= idx ? '#fff' : 'var(--muted)', margin: '0 auto 4px'
            }}>{i < idx ? '✓' : i + 1}</div>
            <p style={{ fontSize: 10, color: i === idx ? 'var(--primary)' : 'var(--muted)', fontWeight: i === idx ? 700 : 400 }}>
              {label}
            </p>
          </div>
          {i < labels.length - 1 && (
            <div style={{ width: 30, height: 2, background: i < idx ? 'var(--success)' : 'var(--border)', margin: '0 2px 20px' }} />
          )}
        </div>
      ))}
    </div>
  )
}

export default function ATMFlow() {
  const { login, token } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('insert')
  const [accountNumber, setAccountNumber] = useState('')
  const [pin, setPin] = useState('')
  const [txType, setTxType] = useState<TxType>('Withdrawal')
  const [amount, setAmount] = useState('')
  const [sessionAccount, setSessionAccount] = useState<any>(null)
  const [sessionToken, setSessionToken] = useState<string>('')
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const reset = () => {
    setStep('insert'); setAccountNumber(''); setPin(''); setAmount('')
    setSessionAccount(null); setResult(null); setError('')
  }

  // Step 1: Insert Card
  const handleInsert = (e: React.FormEvent) => {
    e.preventDefault()
    if (!accountNumber.trim()) return setError('Please enter your account number.')
    setError(''); setStep('pin')
  }

  // Step 2 & 3: Enter PIN → Verify
  const handlePin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pin.trim()) return setError('Please enter your PIN.')
    setLoading(true); setError(''); setStep('verify')
    try {
      const res = await authApi.login(accountNumber, pin)
      const data = res.data
      if (data.success) {
        setSessionAccount(data.account)
        setSessionToken(data.token)
        login(data.account, data.token)
        setTimeout(() => setStep('menu'), 1200)
      } else {
        setError(data.message)
        setStep('pin'); setPin('')
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Verification failed.')
      setStep('pin'); setPin('')
    } finally {
      setLoading(false)
    }
  }

  // Step 4: Select transaction type
  const handleSelectTx = (type: TxType) => {
    setTxType(type); setStep('amount')
  }

  // Step 5 & 6: Enter amount → Process → Approve/Reject → Dispense
  const handleTransaction = async (e: React.FormEvent) => {
    e.preventDefault()
    const amt = parseFloat(amount)
    if (!amt || amt <= 0) return setError('Enter a valid amount.')
    setLoading(true); setError(''); setStep('processing')
    try {
      const res = txType === 'Withdrawal'
        ? await transactionApi.withdraw(sessionAccount.accountNumber, amt)
        : await transactionApi.deposit(sessionAccount.accountNumber, amt)
      const data = res.data
      setResult(data)
      if (data.success) {
        login({ ...sessionAccount, balance: data.data.balanceAfter }, sessionToken)
        setSessionAccount((prev: any) => ({ ...prev, balance: data.data.balanceAfter }))
        setTimeout(() => setStep('dispense'), 1000)
      } else {
        setTimeout(() => setStep('rejected'), 1000)
      }
    } catch (err: any) {
      setResult({ success: false, message: err.response?.data?.message || 'Transaction failed.' })
      setTimeout(() => setStep('rejected'), 1000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 680, margin: '0 auto' }}>
      <div className="page-header">
        <h1>🏧 ATM Operation Flow</h1>
        <p>Step-by-step ATM transaction simulation</p>
      </div>

      <StepIndicator current={step} />

      <div className="card">

        {/* STEP 1: INSERT CARD */}
        {step === 'insert' && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{ fontSize: 56 }}>💳</div>
              <h2 style={{ color: 'var(--primary)', marginTop: 8 }}>Step 1: Insert Card</h2>
              <p style={{ color: 'var(--muted)', fontSize: 14 }}>Enter your Account Number to begin</p>
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleInsert}>
              <div className="form-group">
                <label>Account Number</label>
                <input type="text" placeholder="e.g. ACC001" value={accountNumber}
                  onChange={e => setAccountNumber(e.target.value)} autoFocus />
              </div>
              <button type="submit" className="btn btn-primary">Insert Card →</button>
            </form>
          </div>
        )}

        {/* STEP 2: ENTER PIN */}
        {step === 'pin' && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{ fontSize: 56 }}>🔐</div>
              <h2 style={{ color: 'var(--primary)', marginTop: 8 }}>Step 2: Enter PIN</h2>
              <p style={{ color: 'var(--muted)', fontSize: 14 }}>Card: <strong>{accountNumber}</strong></p>
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handlePin}>
              <div className="form-group">
                <label>PIN</label>
                <input type="password" placeholder="Enter your PIN" value={pin}
                  onChange={e => setPin(e.target.value)} maxLength={6} autoFocus />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Verifying...' : 'Submit PIN →'}
              </button>
              <button type="button" className="btn btn-outline" style={{ marginTop: 10 }}
                onClick={() => { setStep('insert'); setError('') }}>← Back</button>
            </form>
          </div>
        )}

        {/* STEP 3: VERIFYING */}
        {step === 'verify' && (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>🔄</div>
            <h2 style={{ color: 'var(--primary)' }}>Step 3: Verifying Account...</h2>
            <p style={{ color: 'var(--muted)', marginTop: 8 }}>Please wait while we verify your credentials</p>
            <div style={{ marginTop: 20, display: 'flex', justifyContent: 'center', gap: 8 }}>
              {[0,1,2].map(i => (
                <div key={i} style={{
                  width: 12, height: 12, borderRadius: '50%', background: 'var(--primary)',
                  animation: `pulse 1s ease-in-out ${i * 0.2}s infinite alternate`,
                  opacity: 0.6
                }} />
              ))}
            </div>
          </div>
        )}

        {/* STEP 4: SELECT TRANSACTION */}
        {step === 'menu' && sessionAccount && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{ fontSize: 40 }}>✅</div>
              <h2 style={{ color: 'var(--success)', marginTop: 8 }}>Account Verified!</h2>
              <p style={{ color: 'var(--muted)', fontSize: 14 }}>Welcome, <strong>{sessionAccount.accountHolderName}</strong></p>
              <div style={{
                background: 'var(--bg)', borderRadius: 10, padding: '12px 20px',
                display: 'inline-block', marginTop: 12
              }}>
                <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>AVAILABLE BALANCE</p>
                <p style={{ fontSize: 24, fontWeight: 800, color: 'var(--primary)' }}>{fmt(sessionAccount.balance)}</p>
              </div>
            </div>
            <h3 style={{ textAlign: 'center', color: 'var(--text)', marginBottom: 16 }}>Step 4: Select Transaction</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <button className="btn btn-accent" style={{ padding: '24px', fontSize: 16 }}
                onClick={() => handleSelectTx('Withdrawal')}>
                💸 Withdraw Cash
              </button>
              <button className="btn btn-primary" style={{ padding: '24px', fontSize: 16 }}
                onClick={() => handleSelectTx('Deposit')}>
                💰 Deposit Money
              </button>
            </div>
            <button className="btn btn-outline" style={{ marginTop: 12 }} onClick={reset}>
              🚪 Eject Card
            </button>
          </div>
        )}

        {/* STEP 5: ENTER AMOUNT */}
        {step === 'amount' && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{ fontSize: 40 }}>{txType === 'Withdrawal' ? '💸' : '💰'}</div>
              <h2 style={{ color: 'var(--primary)', marginTop: 8 }}>Step 5: Enter Amount</h2>
              <p style={{ color: 'var(--muted)', fontSize: 14 }}>{txType} — Balance: <strong>{fmt(sessionAccount?.balance ?? 0)}</strong></p>
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleTransaction}>
              <div className="form-group">
                <label>Amount (RWF)</label>
                <input type="number" placeholder="Enter amount" value={amount}
                  onChange={e => setAmount(e.target.value)} min="1" step="1" autoFocus />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Processing...' : `Confirm ${txType} →`}
              </button>
              <button type="button" className="btn btn-outline" style={{ marginTop: 10 }}
                onClick={() => { setStep('menu'); setError('') }}>← Back</button>
            </form>
          </div>
        )}

        {/* STEP 6: PROCESSING */}
        {step === 'processing' && (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>⚙️</div>
            <h2 style={{ color: 'var(--primary)' }}>Processing Transaction...</h2>
            <p style={{ color: 'var(--muted)', marginTop: 8 }}>
              {txType === 'Withdrawal' ? 'Approving withdrawal request' : 'Processing deposit'}
            </p>
          </div>
        )}

        {/* STEP 7: DISPENSE / APPROVED */}
        {step === 'dispense' && result && (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ fontSize: 64, marginBottom: 12 }}>
              {txType === 'Withdrawal' ? '💵' : '✅'}
            </div>
            <h2 style={{ color: 'var(--success)' }}>
              {txType === 'Withdrawal' ? 'Cash Dispensed!' : 'Deposit Approved!'}
            </h2>
            <div style={{
              background: '#f0fff4', border: '2px solid #c6f6d5',
              borderRadius: 12, padding: '20px', margin: '20px 0'
            }}>
              <p style={{ color: 'var(--success)', fontWeight: 700, fontSize: 16, marginBottom: 8 }}>
                ✅ Transaction Approved
              </p>
              <p style={{ color: 'var(--text)', marginBottom: 4 }}>
                Amount: <strong>{fmt(parseFloat(amount))}</strong>
              </p>
              <p style={{ color: 'var(--text)' }}>
                New Balance: <strong>{fmt(result.data?.balanceAfter ?? 0)}</strong>
              </p>
              {txType === 'Withdrawal' && (
                <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 8 }}>
                  Please collect your cash from the slot
                </p>
              )}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <button className="btn btn-primary" onClick={() => setStep('menu')}>
                🔄 New Transaction
              </button>
              <button className="btn btn-outline" onClick={() => { reset(); navigate('/history') }}>
                📋 View History
              </button>
            </div>
            <button className="btn btn-danger" style={{ marginTop: 10 }} onClick={reset}>
              🚪 Eject Card & Exit
            </button>
          </div>
        )}

        {/* REJECTED */}
        {step === 'rejected' && result && (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ fontSize: 64, marginBottom: 12 }}>❌</div>
            <h2 style={{ color: 'var(--danger)' }}>Transaction Rejected</h2>
            <div style={{
              background: '#fff5f5', border: '2px solid #fed7d7',
              borderRadius: 12, padding: '20px', margin: '20px 0'
            }}>
              <p style={{ color: 'var(--danger)', fontWeight: 700, fontSize: 15 }}>
                {result.message}
              </p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <button className="btn btn-primary" onClick={() => setStep('menu')}>
                🔄 Try Again
              </button>
              <button className="btn btn-outline" onClick={reset}>
                🚪 Eject Card
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
