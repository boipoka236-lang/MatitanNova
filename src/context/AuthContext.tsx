import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  loginAdmin,
  logoutAdmin,
  refreshAdminSession,
  setInMemoryAccessToken,
  type AdminUser,
} from '../lib/api';

interface AuthContextValue {
  admin: AdminUser | null;
  loading: boolean;
  login: (payload: {
    email: string;
    password: string;
    rememberMe?: boolean;
    mfaCode?: string;
  }) => Promise<{ mfaRequired: boolean; message?: string }>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshSession = async () => {
    const res = await refreshAdminSession();
    if (res) {
      setAdmin(res.admin);
    } else {
      setInMemoryAccessToken(null);
      setAdmin(null);
    }
  };

  useEffect(() => {
    const onAdminRoute =
      typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');
    const hasSessionHint =
      typeof document !== 'undefined' && document.cookie.includes('mn_csrf=');

    if (!onAdminRoute && !hasSessionHint) {
      setLoading(false);
      return;
    }

    refreshSession().finally(() => setLoading(false));
  }, []);

  const login = async (payload: {
    email: string;
    password: string;
    rememberMe?: boolean;
    mfaCode?: string;
  }) => {
    const res = await loginAdmin(payload);
    if (res.mfaRequired) {
      return { mfaRequired: true, message: res.message };
    }
    setAdmin(res.admin);
    return { mfaRequired: false };
  };

  const logout = async () => {
    await logoutAdmin();
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout, refreshSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
