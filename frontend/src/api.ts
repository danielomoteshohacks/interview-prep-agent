// The backend address comes from VITE_API_URL (see .env.example). The localhost
// fallback applies only to the dev server, never to a production build.
export const API_URL = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:8000' : '')).replace(/\/$/, '');

export async function api<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
  const headers = new Headers(init.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { ...init, headers });
  } catch {
    throw new Error('Could not reach the server. It may be starting up; try again shortly.');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    // FastAPI sends a string for its own errors and a list for validation errors.
    const detail = data?.detail;
    const message = Array.isArray(detail) ? detail[0]?.msg : detail;
    throw new Error(message || `Request failed (${res.status}).`);
  }
  return data as T;
}

export const jsonBody = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

export const fileBody = (file: File): RequestInit => {
  const form = new FormData();
  form.append('file', file);
  return { method: 'POST', body: form };
};
