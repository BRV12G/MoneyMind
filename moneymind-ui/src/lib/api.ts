import axios from 'axios';

/**
 * Central API client. Attaches the JWT from localStorage to every request
 * and redirects to /login on a 401 (expired/invalid token).
 */
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api',
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('moneymind_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (typeof window !== 'undefined' && error?.response?.status === 401) {
      localStorage.removeItem('moneymind_token');
      localStorage.removeItem('moneymind_user');
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

// ---------------------------------------------------------------------------
// Typed helper functions — one per backend endpoint group
// ---------------------------------------------------------------------------

export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token: string, newPassword: string) =>
    api.post('/auth/reset-password', { token, newPassword }),
  updateProfile: (data: { name?: string; email?: string }) => api.patch('/auth/profile', data),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.post('/auth/change-password', data),
};

export const periodsApi = {
  list: () => api.get('/financial-periods'),
  current: () => api.get('/financial-periods/current'),
  create: (data: { name: string; startDate: string; endDate: string; closePrevious?: boolean }) =>
    api.post('/financial-periods', data),
  update: (id: string, data: { name?: string; startDate?: string; endDate?: string }) =>
    api.patch(`/financial-periods/${id}`, data),
};

export const banksApi = {
  list: () => api.get('/banks'),
  create: (data: any) => api.post('/banks', data),
  update: (id: string, data: any) => api.patch(`/banks/${id}`, data),
  archive: (id: string) => api.delete(`/banks/${id}`),
};

export const categoriesApi = {
  list: (type?: 'INCOME' | 'EXPENSE') => api.get('/categories', { params: { type } }),
  create: (data: any) => api.post('/categories', data),
  update: (id: string, data: any) => api.patch(`/categories/${id}`, data),
  archive: (id: string) => api.delete(`/categories/${id}`),
};

export const transactionsApi = {
  list: (params?: Record<string, string | undefined>) => api.get('/transactions', { params }),
  create: (data: any) => api.post('/transactions', data),
  update: (id: string, data: any) => api.patch(`/transactions/${id}`, data),
  remove: (id: string) => api.delete(`/transactions/${id}`),
};

export const budgetsApi = {
  list: (financialPeriodId?: string) => api.get('/budgets', { params: { financialPeriodId } }),
  setLimit: (categoryId: string, financialPeriodId: string, budgetLimit: number | null) =>
    api.patch(`/budgets/${categoryId}`, { financialPeriodId, budgetLimit }),
};

export const goalsApi = {
  list: () => api.get('/goals'),
  create: (data: any) => api.post('/goals', data),
  update: (id: string, data: any) => api.patch(`/goals/${id}`, data),
  contribute: (
    id: string,
    data: { amount: number; bankId: string; fundToBankId?: string; date?: string },
  ) => api.post(`/goals/${id}/contribute`, data),
  remove: (id: string) => api.delete(`/goals/${id}`),
};

export const investmentsApi = {
  list: (financialPeriodId?: string) => api.get('/investments', { params: { financialPeriodId } }),
  summary: () => api.get('/investments/summary'),
  create: (data: any) => api.post('/investments', data),
  update: (id: string, data: any) => api.patch(`/investments/${id}`, data),
  remove: (id: string) => api.delete(`/investments/${id}`),
};

export const dashboardApi = {
  summary: (financialPeriodId?: string) =>
    api.get('/dashboard/summary', { params: { financialPeriodId } }),
  history: () => api.get('/dashboard/history'),
};

export const analyticsApi = {
  incomeVsExpense: (limit?: number) => api.get('/analytics/income-vs-expense', { params: { limit } }),
  expenseBreakdown: (financialPeriodId?: string) =>
    api.get('/analytics/expense-breakdown', { params: { financialPeriodId } }),
  monthlyTrend: (limit?: number) => api.get('/analytics/monthly-trend', { params: { limit } }),
  deepSummary: (financialPeriodId?: string) =>
    api.get('/analytics/deep-summary', { params: { financialPeriodId } }),
};
