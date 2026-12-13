/** Default production API base URL (Railway). */
export const LIVE_API_URL = 'https://troclyapi-production.up.railway.app';
/** Default local development API base URL. */
export const LOCAL_API_URL = 'http://localhost:3000';
const ENV_API_URL = ((import.meta as any).env?.VITE_API_URL || '')
  .toString()
  .trim()
  .replace(/\/+$/, '');

/** Returns true only when the admin SPA is served from localhost / loopback. */
export function isLocalAdminHost(): boolean {
  if (typeof window === 'undefined') return false;
  const h = window.location.hostname;
  return h === 'localhost' || h === '127.0.0.1';
}

/** Validates that a custom API URL uses HTTPS (or HTTP exclusively on loopback). */
function isAllowedApiOrigin(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:') return true;
    if (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Resolves the active API base URL.
 * Production builds are locked to `VITE_API_URL` / `LIVE_API_URL` to prevent origin hijacking.
 */
export function getApiBase(): string {
  // In production, lock the API endpoint to ENV_API_URL or LIVE_API_URL (no arbitrary untrusted override)
  if (!isLocalAdminHost()) {
    return ENV_API_URL || LIVE_API_URL;
  }
  const saved = (localStorage.getItem('trocly_admin_api') || '').trim();
  if (saved && isAllowedApiOrigin(saved)) {
    return saved;
  }
  return ENV_API_URL || LIVE_API_URL;
}

/** Overrides the target API URL during local development (no-op in production). */
export function setApiBase(url: string) {
  if (!isLocalAdminHost()) return;
  const clean = (url || '').trim().replace(/\/+$/, '');
  if (!isAllowedApiOrigin(clean)) {
    throw new Error('URL API invalide (HTTPS requis ou localhost en développement).');
  }
  localStorage.setItem('trocly_admin_api', clean);
}

const TOKEN_KEY = 'trocly_admin_token';

/** Retrieves the current administrator JWT from `sessionStorage`. */
export function getToken(): string {
  // Use sessionStorage so admin JWTs are not persisted permanently across closed browser sessions
  return sessionStorage.getItem(TOKEN_KEY) || '';
}

/** Stores or clears the administrator JWT in `sessionStorage` and purges any legacy `localStorage` entry. */
export function setToken(token: string) {
  // Purge any legacy localStorage token from previous builds
  localStorage.removeItem(TOKEN_KEY);
  if (token) {
    sessionStorage.setItem(TOKEN_KEY, token);
  } else {
    sessionStorage.removeItem(TOKEN_KEY);
  }
}

let unauthorizedHandler: ((status: number, message: string) => void) | null = null;
export function setUnauthorizedHandler(
  handler: ((status: number, message: string) => void) | null,
) {
  unauthorizedHandler = handler;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  options: { skipAuthRedirect?: boolean } = {},
): Promise<T> {
  const token = getToken();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);
  try {
    const res = await fetch(`${getApiBase()}${path}`, {
      ...init,
      signal: init.signal ?? controller.signal,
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
      const msg = Array.isArray(data?.message)
        ? data.message.join(', ')
        : data?.message || `Erreur HTTP ${res.status}`;
      if (
        (res.status === 401 || res.status === 403) &&
        !options.skipAuthRedirect &&
        token
      ) {
        setToken('');
        unauthorizedHandler?.(res.status, msg);
      }
      throw new ApiError(msg, res.status);
    }
    return data as T;
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      throw new ApiError('Délai de connexion dépassé (20s).', 408);
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

export const adminApi = {
  login: (email: string, password: string) =>
    request<{ accessToken: string; admin: { email: string; name: string; role: string } }>(
      '/admin/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      },
      { skipAuthRedirect: true },
    ),
  sendOtp: (phoneNumber: string) =>
    request<{ message: string; whatsappSent?: boolean }>(
      '/auth/send-otp',
      {
        method: 'POST',
        body: JSON.stringify({ phoneNumber }),
      },
      { skipAuthRedirect: true },
    ),
  verifyOtp: (phoneNumber: string, code: string) =>
    request<{ accessToken: string; user?: { id?: string; email?: string; displayName?: string; role?: string } }>(
      '/auth/verify-otp',
      {
        method: 'POST',
        body: JSON.stringify({ phoneNumber, code }),
      },
      { skipAuthRedirect: true },
    ),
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
    request<any>(`/admin/users/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteUser: (id: string) =>
    request<{ message: string }>(`/admin/users/${encodeURIComponent(id)}`, {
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
    request<any>(`/admin/listings/${encodeURIComponent(id)}/approve`, {
      method: 'PATCH',
    }),
  rejectListing: (id: string, reason?: string) =>
    request<any>(`/admin/listings/${encodeURIComponent(id)}/reject`, {
      method: 'PATCH',
      body: JSON.stringify({ reason }),
    }),
  updateListingStatus: (id: string, status: string) =>
    request<any>(`/admin/listings/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  deleteListing: (id: string) =>
    request<{ message: string }>(`/admin/listings/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  translateAllListings: () =>
    request<{ translatedCount: number }>('/admin/listings/translate-all', {
      method: 'POST',
    }),

  // Reports, Exchanges, Analytics
  getReports: (status?: string) =>
    request<any[]>(
      `/admin/reports${status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : ''}`,
    ),
  resolveReport: (id: string, archiveListing: boolean, adminNotes?: string) =>
    request<any>(`/admin/reports/${encodeURIComponent(id)}/resolve`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'resolved', archiveListing, adminNotes }),
    }),
  getExchanges: () => request<any[]>('/admin/exchanges'),
  getAiAndCycles: () => request<any>('/admin/ai-cycles'),
  getAuditLogs: (limit = 100) =>
    request<any[]>(`/admin/audit-logs?limit=${encodeURIComponent(String(limit))}`),
  getPopularCategories: () =>
    request<Array<{ category: string; count: number }>>('/admin/popular-categories'),
  getTopUsers: () => request<any[]>('/admin/top-users'),
};
