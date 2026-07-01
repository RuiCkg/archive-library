import type { ApiErrorResponse } from '@archive/shared';

const apiBaseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api';

type RequestOptions = {
  token?: string | null;
} & RequestInit;

export async function apiRequest<TResponse>(path: string, options: RequestOptions = {}) {
  const headers = new Headers(options.headers);

  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }

  if (options.token) {
    headers.set('Authorization', `Bearer ${options.token}`);
  }

  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorBody = (await response.json().catch(() => null)) as ApiErrorResponse | null;
    throw new Error(errorBody?.message ?? 'Request failed.');
  }

  return (await response.json()) as TResponse;
}
