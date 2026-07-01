import type { AuthUser, LoginRequest, RegisterRequest } from '@archive/shared';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import { loginRequest, meRequest, registerRequest } from './authApi';
import {
  clearStoredAuthSession,
  readStoredAuthSession,
  writeStoredAuthSession,
} from './authStorage';

type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  login(input: LoginRequest): Promise<void>;
  register(input: RegisterRequest): Promise<void>;
  logout(): void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const storedSession = readStoredAuthSession();

    if (!storedSession) {
      setIsInitializing(false);
      return;
    }

    setUser(storedSession.user);
    setToken(storedSession.token);

    void meRequest(storedSession.token)
      .then((response) => {
        setUser(response.data.user);
        writeStoredAuthSession({
          token: storedSession.token,
          user: response.data.user,
        });
      })
      .catch(() => {
        clearStoredAuthSession();
        setUser(null);
        setToken(null);
      })
      .finally(() => {
        setIsInitializing(false);
      });
  }, []);

  const persistSession = useCallback((nextUser: AuthUser, nextToken: string) => {
    setUser(nextUser);
    setToken(nextToken);
    writeStoredAuthSession({
      token: nextToken,
      user: nextUser,
    });
  }, []);

  const login = useCallback(
    async (input: LoginRequest) => {
      const response = await loginRequest(input);
      persistSession(response.data.user, response.data.token);
    },
    [persistSession],
  );

  const register = useCallback(
    async (input: RegisterRequest) => {
      const response = await registerRequest(input);
      persistSession(response.data.user, response.data.token);
    },
    [persistSession],
  );

  const logout = useCallback(() => {
    clearStoredAuthSession();
    setUser(null);
    setToken(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      isInitializing,
      login,
      register,
      logout,
    }),
    [isInitializing, login, logout, register, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider.');
  }

  return context;
}
