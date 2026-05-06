import { createContext, useContext, useState, ReactNode } from 'react'

interface AdminContextType {
  adminToken: string | null
  adminLogin: (token: string) => void
  adminLogout: () => void
}

const AdminContext = createContext<AdminContextType>(null!)

export function AdminProvider({ children }: { children: ReactNode }) {
  const [adminToken, setAdminToken] = useState<string | null>(() =>
    localStorage.getItem('ams_admin_token')
  )

  const adminLogin = (token: string) => {
    setAdminToken(token)
    localStorage.setItem('ams_admin_token', token)
  }

  const adminLogout = () => {
    setAdminToken(null)
    localStorage.removeItem('ams_admin_token')
  }

  return (
    <AdminContext.Provider value={{ adminToken, adminLogin, adminLogout }}>
      {children}
    </AdminContext.Provider>
  )
}

export const useAdmin = () => useContext(AdminContext)
