import React, { createContext, useContext, useState } from 'react';
import { AuthUser, UserRole } from '../types';
import { portalService } from '../services/portalService';
import { TOKEN_STORAGE_KEY } from '../services/apiClient';

const USER_STORAGE_KEY = 'civicpulse_auth_user';

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  authMode: 'backend' | 'demo';
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  hasRole: (roles: UserRole[]) => boolean;
  updateUserProfile: (updates: Partial<AuthUser>) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const demoFallbackEnabled =
    import.meta.env.MODE === 'test' ||
    import.meta.env.VITE_ENABLE_DEMO_FALLBACK !== 'false';

  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (!demoFallbackEnabled && (!token || token.startsWith('demo-jwt-'))) {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        localStorage.removeItem(USER_STORAGE_KEY);
        return null;
      }
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as AuthUser;
    } catch {
      return null;
    }
    return null;
  });

  const [authMode, setAuthMode] = useState<'backend' | 'demo'>(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    return token && !token.startsWith('demo-jwt-') ? 'backend' : 'demo';
  });

  const login = async (email: string, password: string) => {
    const result = await portalService.login(email, password, 'officer');
    setUser(result.data.user);
    setAuthMode(result.fromBackend ? 'backend' : 'demo');
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(result.data.user));
  };

  const logout = () => {
    portalService.logout();
    localStorage.removeItem(USER_STORAGE_KEY);
    setUser(null);
  };

  const hasRole = (roles: UserRole[]) => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  const updateUserProfile = (updates: Partial<AuthUser>) => {
    if (!user) return;
    const next = { ...user, ...updates };
    setUser(next);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(next));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        authMode,
        login,
        logout,
        hasRole,
        updateUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
