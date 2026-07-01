import type { AuthResponse, LoginRequest, RegisterRequest } from '@archive/shared';

import { apiRequest } from '../../lib/api';

export function registerRequest(input: RegisterRequest) {
  return apiRequest<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function loginRequest(input: LoginRequest) {
  return apiRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function meRequest(token: string) {
  return apiRequest<{ data: { user: AuthResponse['data']['user'] } }>('/auth/me', {
    token,
  });
}
