import { createContext, useContext, useState, ReactNode } from 'react'
import { Account } from '../services/api'

interface AuthContextType {
  account: Account | null
  token: string | null
  login: (account: Account, token: string) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType>(null!)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<Account | null>(() => {
    const saved = localStorage.getItem('ams_account')
    return saved ? JSON.parse(saved) : null
  })
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem('ams_token')
  )

  const login = (acc: Account, tok: string) => {
    setAccount(acc)
    setToken(tok)
    localStorage.setItem('ams_account', JSON.stringify(acc))
    localStorage.setItem('ams_token', tok)
  }

  const logout = () => {
    setAccount(null)
    setToken(null)
    localStorage.removeItem('ams_account')
    localStorage.removeItem('ams_token')
  }

  return (
    <AuthContext.Provider value={{ account, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
