const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

let cachedCsrfToken: string | null = null;

export async function apiFetch<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const isStateChanging = !['GET', 'HEAD', 'OPTIONS'].includes(options.method || 'GET');
  const headers = new Headers(options.headers || {});

  if (isStateChanging) {
    const csrfToken = await getCsrfToken();
    headers.set('x-csrf-token', csrfToken);
  }

  // Ensure credentials are included so the HttpOnly cookie is sent
  let res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (res.status === 403 && isStateChanging) {
    cachedCsrfToken = null;
    const freshToken = await getCsrfToken();
    headers.set('x-csrf-token', freshToken);
    res = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
      credentials: 'include',
    });
  }

  if (endpoint === '/api/auth/logout') {
    cachedCsrfToken = null;
  }

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data?.message || data?.error || `Request failed with status ${res.status}`);
  }

  return data?.data as T;
}

export async function getCsrfToken(): Promise<string> {
  if (cachedCsrfToken) return cachedCsrfToken;

  const data = await apiFetch('/api/auth/csrf-token');
  cachedCsrfToken = data?.csrfToken;
  if (!cachedCsrfToken) throw new Error('Failed to fetch CSRF token');
  return cachedCsrfToken;
}

export const handleGoogleLogin = () => {
  window.location.href = `${API_URL}/api/auth/google`;
};
