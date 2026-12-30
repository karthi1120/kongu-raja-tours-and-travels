const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '';
const SESSION_KEY = 'kr_admin_session_v2';
const SAVED_EMAIL_KEY = 'kr_admin_saved_email';

export interface StoredAdminSession {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarUrl?: string;
  authProvider?: string;
  token: string;
  authenticatedAt: string;
}

export function getSavedAdminEmail(): string {
  try {
    return localStorage.getItem(SAVED_EMAIL_KEY) || '';
  } catch {
    return '';
  }
}

export function saveAdminEmail(email: string): void {
  try {
    localStorage.setItem(SAVED_EMAIL_KEY, email.trim().toLowerCase());
  } catch {
    // Ignore storage quota errors
  }
}

export function clearSavedAdminEmail(): void {
  try {
    localStorage.removeItem(SAVED_EMAIL_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getStoredSession(): StoredAdminSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredAdminSession;
    return parsed?.token && parsed?.email ? parsed : null;
  } catch {
    return null;
  }
}

export function saveStoredSession(session: StoredAdminSession, remember = false): void {
  const serialized = JSON.stringify(session);
  if (remember) {
    localStorage.setItem(SESSION_KEY, serialized);
    sessionStorage.removeItem(SESSION_KEY);
  } else {
    sessionStorage.setItem(SESSION_KEY, serialized);
    localStorage.removeItem(SESSION_KEY);
  }
}

export function clearStoredSession(): void {
  sessionStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(SESSION_KEY);
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {}
): Promise<T> {
  const { auth = false, headers = {}, ...rest } = options;
  const finalHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string>),
  };

  if (auth) {
    const session = getStoredSession();
    if (session?.token) {
      finalHeaders.Authorization = `Bearer ${session.token}`;
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: finalHeaders,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && auth) {
      clearStoredSession();
    }
    throw new Error(data?.message || `Request failed with status ${response.status}`);
  }

  return data as T;
}
