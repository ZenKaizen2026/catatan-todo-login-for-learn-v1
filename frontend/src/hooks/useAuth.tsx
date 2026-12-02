import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import * as authApi from '../api/auth';
import {
  clearAccessToken,
  getAccessToken,
  registerUnauthorizedHandler,
  setAccessToken,
} from '../api/client';
import type { LoginRequest, RegisterRequest, User } from '../types/api';

export interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  sessionMessage: string | null;
  clearSessionMessage: () => void;
  login: (payload: LoginRequest) => Promise<void>;
  register: (payload: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [sessionMessage, setSessionMessage] = useState<string | null>(null);

  const handleUnauthorized = useCallback(
    (message: string) => {
      clearAccessToken();
      setUser(null);
      setSessionMessage(message);
      navigate('/login', { replace: true });
    },
    [navigate]
  );

  useEffect(() => {
    registerUnauthorizedHandler(handleUnauthorized);
    return () => {
      registerUnauthorizedHandler(null);
    };
  }, [handleUnauthorized]);

  useEffect(() => {
    let active = true;

    async function verifySession(): Promise<void> {
      const token = getAccessToken();
      if (!token) {
        if (active) {
          setUser(null);
          setIsLoading(false);
        }
        return;
      }

      try {
        const response = await authApi.getMe();
        if (active) {
          setUser(response.user);
        }
      } catch {
        // Jika 401 UNAUTHORIZED, unauthorizedHandler sudah menangani redirect + pesan
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void verifySession();

    return () => {
      active = false;
    };
  }, []);

  const clearSessionMessage = useCallback(() => {
    setSessionMessage(null);
  }, []);

  const login = useCallback(async (payload: LoginRequest) => {
    const response = await authApi.login(payload);
    setAccessToken(response.accessToken);
    setUser(response.user);
    setSessionMessage(null);
  }, []);

  const register = useCallback(async (payload: RegisterRequest) => {
    const response = await authApi.register(payload);
    setAccessToken(response.accessToken);
    setUser(response.user);
    setSessionMessage(null);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Tetap bersihkan sesi lokal walau request logout gagal
    } finally {
      clearAccessToken();
      setUser(null);
      setSessionMessage(null);
      navigate('/login', { replace: true });
    }
  }, [navigate]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      sessionMessage,
      clearSessionMessage,
      login,
      register,
      logout,
    }),
    [
      user,
      isLoading,
      sessionMessage,
      clearSessionMessage,
      login,
      register,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider.');
  }
  return context;
}
