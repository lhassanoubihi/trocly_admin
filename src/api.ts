export const LIVE_API_URL = 'https://troclyapi-production.up.railway.app';
export const LOCAL_API_URL = 'http://localhost:3000';
const ENV_API_URL = ((import.meta as any).env?.VITE_API_URL || '')
  .toString()
  .trim()
  .replace(/\/+$/, '');

export function getApiBase(): string {
  if (ENV_API_URL && window.location.hostname === 'localhost') {
    return ENV_API_URL;
  }
  return localStorage.getItem('trocly_admin_api') || ENV_API_URL || LIVE_API_URL;
}

export function setApiBase(url: string) {
  localStorage.setItem('trocly_admin_api', url.replace(/\/+$/, ''));
}

export function getToken(): string {
  return localStorage.getItem('trocly_admin_token') || '';
}

export function setToken(token: string) {
  if (token) {
    localStorage.setItem('trocly_admin_token', token);
  } else {
    localStorage.removeItem('trocly_admin_token');
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${getApiBase()}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers || {}),
    },
  });
  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text };
  }
  if (!res.ok) {
    throw new Error(data?.message || `Erreur HTTP ${res.status}`);
  }
  return data as T;
}

export const adminApi = {
  login: (email: string, password: string) =>
    request<{ accessToken: string; admin: { email: string; name: string; role: string } }>(
      '/admin/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      },
    ),
  sendOtp: (phoneNumber: string) =>
    request<{ message: string; whatsappSent?: boolean }>('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ phoneNumber }),
    }),
  verifyOtp: (phoneNumber: string, code: string) =>
    request<{ accessToken: string }>('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ phoneNumber, code }),
    }),
  getDashboard: () => request<any>('/admin/dashboard'),
  getSystemHealth: () => request<any>('/admin/system-health'),

  // Users CRUD
  getUsers: (search = '') =>
    request<any[]>(`/admin/users${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  createUser: (payload: {
    displayName: string;
    email?: string;
    password?: string;
    whatsappNumber: string;
    cityId?: number;
    role?: string;
    whatsappVerified?: boolean;
  }) =>
    request<any>('/admin/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateUser: (
    id: string,
    payload: {
      displayName?: string;
      email?: string;
      password?: string;
      whatsappNumber?: string;
      cityId?: number;
      role?: string;
      isActive?: boolean;
      whatsappVerified?: boolean;
    },
  ) =>
    request<any>(`/admin/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteUser: (id: string) =>
    request<{ message: string }>(`/admin/users/${id}`, {
      method: 'DELETE',
    }),

  // Pre-publication Review & Listings CRUD
  getPendingListings: () => request<any[]>('/admin/listings/pending'),
  getListings: (params: { status?: string; category?: string; search?: string } = {}) => {
    const qs = new URLSearchParams();
    if (params.status && params.status !== 'all') qs.set('status', params.status);
    if (params.category && params.category !== 'all') qs.set('category', params.category);
    if (params.search) qs.set('search', params.search);
    const q = qs.toString();
    return request<any[]>(`/admin/listings${q ? `?${q}` : ''}`);
  },
  approveListing: (id: string) =>
    request<any>(`/admin/listings/${id}/approve`, {
      method: 'PATCH',
    }),
  rejectListing: (id: string, reason?: string) =>
    request<any>(`/admin/listings/${id}/reject`, {
      method: 'PATCH',
      body: JSON.stringify({ reason }),
    }),
  updateListingStatus: (id: string, status: string) =>
    request<any>(`/admin/listings/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  deleteListing: (id: string) =>
    request<{ message: string }>(`/admin/listings/${id}`, {
      method: 'DELETE',
    }),
  translateAllListings: () =>
    request<{ translatedCount: number }>('/admin/listings/translate-all', {
      method: 'POST',
    }),

  // Reports, Exchanges, Analytics
  getReports: (status?: string) =>
    request<any[]>(`/admin/reports${status && status !== 'all' ? `?status=${status}` : ''}`),
  resolveReport: (id: string, archiveListing: boolean, adminNotes?: string) =>
    request<any>(`/admin/reports/${id}/resolve`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'resolved', archiveListing, adminNotes }),
    }),
  getExchanges: () => request<any[]>('/admin/exchanges'),
  getAiAndCycles: () => request<any>('/admin/ai-cycles'),
  getAuditLogs: (limit = 100) =>
    request<any[]>(`/admin/audit-logs?limit=${limit}`),
  getPopularCategories: () =>
    request<Array<{ category: string; count: number }>>('/admin/popular-categories'),
  getTopUsers: () => request<any[]>('/admin/top-users'),
};
