import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use(config => {
  // Use admin token for admin routes, user token for everything else
  const isAdminRoute = config.url?.startsWith('/admin')
  const token = isAdminRoute
    ? localStorage.getItem('ams_admin_token')
    : localStorage.getItem('ams_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export interface Account {
  id: number
  accountNumber: string
  accountHolderName: string
  balance: number
  isBlocked: boolean
}

export interface Transaction {
  id: number
  accountNumber: string
  transactionType: string
  amount: number
  balanceBefore: number
  balanceAfter: number
  status: string
  failureReason: string | null
  transactionDate: string
}

export interface DailySummary {
  date: string
  totalTransactions: number
  totalDeposits: number
  totalWithdrawals: number
  totalDepositAmount: number
  totalWithdrawalAmount: number
}

export interface ReportSummary {
  totalDeposits: number
  totalWithdrawals: number
  depositCount: number
  withdrawalCount: number
  failedCount: number
}

export interface FailedLogin {
  id: number
  accountNumber: string
  reason: string
  attemptDate: string
}

export const authApi = {
  login: (accountNumber: string, pin: string) =>
    api.post('/auth/login', { accountNumber, pin }),
  register: (accountHolderName: string, pin: string, initialBalance: number) =>
    api.post('/auth/register', { accountHolderName, pin, initialBalance })
}

export const accountApi = {
  getAccount: (accountNumber: string) =>
    api.get(`/account/${accountNumber}`),
  getAllAccounts: () =>
    api.get('/account')
}

export const transactionApi = {
  withdraw: (accountNumber: string, amount: number) =>
    api.post('/transaction/withdraw', { accountNumber, amount }),
  deposit: (accountNumber: string, amount: number) =>
    api.post('/transaction/deposit', { accountNumber, amount }),
  getHistory: (accountNumber: string) =>
    api.get(`/transaction/history/${accountNumber}`)
}

export const adminApi = {
  login: (username: string, password: string) =>
    api.post('/admin/login', { username, password }),
  getAllAccounts: () => api.get('/admin/accounts'),
  getAccount: (accountNumber: string) => api.get(`/admin/accounts/${accountNumber}`),
  updateAccount: (accountNumber: string, accountHolderName: string, balance: number) =>
    api.put(`/admin/accounts/${accountNumber}`, { accountHolderName, balance }),
  blockAccount: (accountNumber: string) =>
    api.put(`/admin/accounts/${accountNumber}/block`),
  unblockAccount: (accountNumber: string) =>
    api.put(`/admin/accounts/${accountNumber}/unblock`)
}

export const reportApi = {
  getSummary: () => api.get('/report/summary'),
  getDaily: () => api.get('/report/daily'),
  getFailedLogins: () => api.get('/report/failed-logins'),
  getFailedTransactions: () => api.get('/report/failed-transactions')
}

export default api
