const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

let cachedCsrfToken: string | null = null;

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const isStateChanging = !['GET', 'HEAD', 'OPTIONS'].includes(options.method || 'GET');
  const headers = new Headers(options.headers || {});

  if (isStateChanging) {
    const csrfToken = await getCsrfToken();
    headers.set('x-csrf-token', csrfToken);
  }

  // Ensure credentials are included so the HttpOnly cookie is sent
  return fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: 'include',
  });
}

export async function getCsrfToken(): Promise<string> {
  if (cachedCsrfToken) return cachedCsrfToken;

  const res = await apiFetch('/api/auth/csrf-token');

  if (!res.ok) throw new Error('Failed to fetch CSRF token');

  const data = await res.json();
  cachedCsrfToken = data?.data?.csrfToken || data?.csrfToken;
  return cachedCsrfToken as string;
}

export const handleGoogleLogin = () => {
  window.location.href = `${API_URL}/api/auth/google`;
};
