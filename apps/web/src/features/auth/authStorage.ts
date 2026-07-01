import type { AuthUser } from '@archive/shared';

const authStorageKey = 'personal-archive-auth';

type StoredAuthSession = {
  token: string;
  user: AuthUser;
};

export function readStoredAuthSession() {
  const rawSession = window.localStorage.getItem(authStorageKey);

  if (!rawSession) {
    return null;
  }

  try {
    return JSON.parse(rawSession) as StoredAuthSession;
  } catch {
    window.localStorage.removeItem(authStorageKey);
    return null;
  }
}

export function writeStoredAuthSession(session: StoredAuthSession) {
  window.localStorage.setItem(authStorageKey, JSON.stringify(session));
}

export function clearStoredAuthSession() {
  window.localStorage.removeItem(authStorageKey);
}
