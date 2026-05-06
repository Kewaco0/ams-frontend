import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { account, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => { logout(); navigate('/login') }

  const links = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/atm-flow', label: '🏧 ATM Flow' },
    { to: '/withdraw', label: 'Withdraw' },
    { to: '/deposit', label: 'Deposit' },
    { to: '/history', label: 'History' },
    { to: '/account-lookup', label: '🔍 Lookup' },
    { to: '/reports', label: 'Reports' },
  ]

  return (
    <nav style={{ background: 'var(--primary)', color: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.2)', position: 'sticky', top: 0, zIndex: 100 }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 60 }}>
        <span style={{ fontWeight: 800, fontSize: 18, color: 'var(--accent)' }}>🏧 AMS</span>

        {/* Desktop links */}
        <div className="nav-links" style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          {links.map(link => (
            <NavLink key={link.to} to={link.to}
              style={({ isActive }) => ({
                color: isActive ? 'var(--accent)' : 'rgba(255,255,255,0.85)',
                textDecoration: 'none', fontWeight: 600, fontSize: 13,
                borderBottom: isActive ? '2px solid var(--accent)' : '2px solid transparent',
                paddingBottom: 3, whiteSpace: 'nowrap'
              })}>
              {link.label}
            </NavLink>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 12, opacity: 0.8, display: 'none' }} className="user-info">
            👤 {account?.accountHolderName}
          </span>
          <button onClick={handleLogout} style={{
            background: 'var(--accent)', color: '#fff', border: 'none',
            borderRadius: 6, padding: '6px 14px', fontWeight: 700, cursor: 'pointer', fontSize: 12
          }}>Logout</button>
          {/* Mobile hamburger */}
          <button onClick={() => setMenuOpen(!menuOpen)} className="hamburger"
            style={{ background: 'none', border: 'none', color: '#fff', fontSize: 22, cursor: 'pointer', display: 'none' }}>
            ☰
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="mobile-menu" style={{ background: 'var(--primary)', padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          {links.map(link => (
            <NavLink key={link.to} to={link.to} onClick={() => setMenuOpen(false)}
              style={({ isActive }) => ({
                display: 'block', padding: '10px 0', color: isActive ? 'var(--accent)' : '#fff',
                textDecoration: 'none', fontWeight: 600, fontSize: 14,
                borderBottom: '1px solid rgba(255,255,255,0.1)'
              })}>
              {link.label}
            </NavLink>
          ))}
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', marginTop: 10 }}>
            👤 {account?.accountHolderName} | {account?.accountNumber}
          </p>
        </div>
      )}
    </nav>
  )
}
