import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { account, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav style={{
      background: 'var(--primary)',
      color: '#fff',
      padding: '0 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      height: 64,
      boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
        <span style={{ fontWeight: 800, fontSize: 20, color: 'var(--accent)', letterSpacing: 1 }}>
          🏧 AMS
        </span>
        {[
          { to: '/dashboard', label: 'Dashboard' },
          { to: '/withdraw', label: 'Withdraw' },
          { to: '/deposit', label: 'Deposit' },
          { to: '/history', label: 'History' },
          { to: '/reports', label: 'Reports' },
        ].map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            style={({ isActive }) => ({
              color: isActive ? 'var(--accent)' : 'rgba(255,255,255,0.85)',
              textDecoration: 'none',
              fontWeight: 600,
              fontSize: 14,
              borderBottom: isActive ? '2px solid var(--accent)' : '2px solid transparent',
              paddingBottom: 4
            })}
          >
            {link.label}
          </NavLink>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <span style={{ fontSize: 13, opacity: 0.85 }}>
          👤 {account?.accountHolderName} &nbsp;|&nbsp; {account?.accountNumber}
        </span>
        <button
          onClick={handleLogout}
          style={{
            background: 'var(--accent)',
            color: '#fff',
            border: 'none',
            borderRadius: 6,
            padding: '7px 16px',
            fontWeight: 700,
            cursor: 'pointer',
            fontSize: 13
          }}
        >
          Logout
        </button>
      </div>
    </nav>
  )
}
