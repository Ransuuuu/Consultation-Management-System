import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authApi, tokenHelper } from '../../api/client';
import type { AuthUser } from '../types';

interface AuthContextType {
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const storedUser = localStorage.getItem('dcms_user');
    if (storedUser) {
      try {
        return JSON.parse(storedUser);
      } catch {
        localStorage.removeItem('dcms_user');
        return null;
      }
    }
    return null;
  });

  const login = async (email: string, password: string) => {
    const res = await authApi.login(email, password);
    tokenHelper.save(res.token);
    localStorage.setItem('dcms_user', JSON.stringify(res.user));
    setUser(res.user);
  };

  const logout = () => {
    tokenHelper.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}