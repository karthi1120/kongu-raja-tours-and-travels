import {
  apiRequest,
  clearSavedAdminEmail,
  clearStoredSession,
  getSavedAdminEmail,
  getStoredSession,
  saveAdminEmail,
  saveStoredSession,
  type StoredAdminSession,
} from './apiClient';

export { getSavedAdminEmail };

export type AdminSession = StoredAdminSession;

export interface AuthResult {
  success: boolean;
  session?: AdminSession;
  error?: string;
  fieldErrors?: {
    email?: string;
    password?: string;
  };
}

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export function validateAdminEmail(email: string): string | undefined {
  const trimmed = email.trim();
  if (!trimmed) {
    return 'Email ID is required.';
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address (e.g., staff@domain.com).';
  }
  return undefined;
}

export function getPasswordChecks(password: string) {
  return {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[^A-Za-z0-9\s]/.test(password),
    noSpaces: !/\s/.test(password),
  };
}

export function validateAdminPassword(password: string): string | undefined {
  if (!password) {
    return 'Password is required.';
  }
  const checks = getPasswordChecks(password);
  if (!checks.noSpaces) {
    return 'Password cannot contain spaces.';
  }
  if (!checks.minLength) {
    return 'Password must be at least 8 characters long.';
  }
  if (!checks.hasUpper || !checks.hasLower || !checks.hasNumber || !checks.hasSpecial) {
    return 'Password must include uppercase, lowercase, number, and special character.';
  }
  return undefined;
}

export interface AdminAuthConfig {
  googleLoginEnabled: boolean;
  googleClientId: string | null;
}

function buildAdminSession(
  admin: {
    id: string;
    name: string;
    email: string;
    role: string;
    avatarUrl?: string;
    authProvider?: string;
  },
  token: string
): AdminSession {
  return {
    id: admin.id,
    name: admin.name,
    email: admin.email,
    role: admin.role,
    avatarUrl: admin.avatarUrl || '',
    authProvider: admin.authProvider || 'local',
    token,
    authenticatedAt: new Date().toISOString(),
  };
}

export async function getAdminAuthConfig(): Promise<AdminAuthConfig> {
  const envClientId = ((import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined) || '').trim();
  try {
    const res = await apiRequest<{
      success: boolean;
      googleLoginEnabled: boolean;
      googleClientId: string | null;
    }>('/api/auth/config');
    const resolvedId = res.googleClientId || envClientId || null;
    return {
      googleLoginEnabled: Boolean(resolvedId),
      googleClientId: resolvedId,
    };
  } catch {
    return {
      googleLoginEnabled: Boolean(envClientId),
      googleClientId: envClientId || null,
    };
  }
}

export async function saveBrowserPasswordCredential(params: {
  email: string;
  password: string;
  name?: string;
  form?: HTMLFormElement | null;
}): Promise<void> {
  try {
    const win = window as Window & {
      PasswordCredential?: new (
        data: HTMLFormElement | { id: string; password: string; name?: string }
      ) => Credential;
    };

    if (!win.PasswordCredential || !navigator.credentials?.store) return;

    const cred = params.form
      ? new win.PasswordCredential(params.form)
      : new win.PasswordCredential({
          id: params.email.trim().toLowerCase(),
          password: params.password,
          name: params.name || params.email,
        });

    await navigator.credentials.store(cred);
  } catch {
    // Browser may decline Credential Management API on non-secure or restricted contexts
  }
}

export async function loginAdmin(
  email: string,
  password: string,
  rememberMe = true
): Promise<AuthResult> {
  const trimmedEmail = email.trim().toLowerCase();
  const emailError = validateAdminEmail(trimmedEmail);
  const passwordError = validateAdminPassword(password);

  if (emailError || passwordError) {
    return {
      success: false,
      error: emailError || passwordError,
      fieldErrors: {
        email: emailError,
        password: passwordError,
      },
    };
  }

  try {
    const res = await apiRequest<{
      success: boolean;
      token: string;
      admin: {
        id: string;
        name: string;
        email: string;
        role: string;
        avatarUrl?: string;
        authProvider?: string;
      };
    }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: trimmedEmail, password }),
    });

    const session = buildAdminSession(res.admin, res.token);
    saveStoredSession(session, rememberMe);
    if (rememberMe) {
      saveAdminEmail(trimmedEmail);
    } else {
      clearSavedAdminEmail();
    }
    return { success: true, session };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Invalid admin email ID or password.',
    };
  }
}

export async function loginAdminWithGoogle(
  credential: string,
  rememberMe = true
): Promise<AuthResult> {
  if (!credential) {
    return {
      success: false,
      error: 'Missing Google sign-in credential.',
    };
  }

  try {
    const res = await apiRequest<{
      success: boolean;
      token: string;
      admin: {
        id: string;
        name: string;
        email: string;
        role: string;
        avatarUrl?: string;
        authProvider?: string;
      };
    }>('/api/auth/google', {
      method: 'POST',
      body: JSON.stringify({ credential }),
    });

    const session = buildAdminSession(res.admin, res.token);
    saveStoredSession(session, rememberMe);
    if (rememberMe) {
      saveAdminEmail(session.email);
    }
    return { success: true, session };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Google Sign-In verification failed.',
    };
  }
}

export async function verifyAdminSession(): Promise<AdminSession | null> {
  const current = getStoredSession();
  if (!current?.token) return null;

  try {
    const res = await apiRequest<{
      success: boolean;
      admin: {
        id: string;
        name: string;
        email: string;
        role: string;
        avatarUrl?: string;
        authProvider?: string;
      };
    }>('/api/auth/me', { auth: true });

    const verified: AdminSession = {
      ...current,
      id: res.admin.id,
      name: res.admin.name,
      email: res.admin.email,
      role: res.admin.role,
      avatarUrl: res.admin.avatarUrl || current.avatarUrl || '',
      authProvider: res.admin.authProvider || current.authProvider || 'local',
    };
    const wasRemembered = Boolean(localStorage.getItem('kr_admin_session_v2'));
    saveStoredSession(verified, wasRemembered);
    return verified;
  } catch {
    clearStoredSession();
    return null;
  }
}

export function getAdminSession(): AdminSession | null {
  return getStoredSession();
}

export function logoutAdmin(): void {
  clearStoredSession();
  const googleId = (window as Window & {
    google?: { accounts?: { id?: { disableAutoSelect?: () => void } } };
  }).google?.accounts?.id;
  googleId?.disableAutoSelect?.();
  fetch('/api/auth/logout', { method: 'POST' }).catch(() => undefined);
}
