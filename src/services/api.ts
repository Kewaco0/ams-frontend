import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use(config => {
  const token = localStorage.getItem('ams_token')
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
    api.post('/auth/login', { accountNumber, pin })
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

export const reportApi = {
  getSummary: () => api.get('/report/summary'),
  getDaily: () => api.get('/report/daily'),
  getFailedLogins: () => api.get('/report/failed-logins'),
  getFailedTransactions: () => api.get('/report/failed-transactions')
}

export default api
