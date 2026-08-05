'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from './api';
import type { User } from '@/types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  setCurrentUser: (user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const stored = typeof window !== 'undefined' ? localStorage.getItem('moneymind_user') : null;
    const token = typeof window !== 'undefined' ? localStorage.getItem('moneymind_token') : null;
    if (stored && token) {
      setUser(JSON.parse(stored));
    }
    setLoading(false);
  }, []);

  function persist(token: string, user: User) {
    localStorage.setItem('moneymind_token', token);
    localStorage.setItem('moneymind_user', JSON.stringify(user));
    setUser(user);
  }

  function setCurrentUser(user: User) {
    localStorage.setItem('moneymind_user', JSON.stringify(user));
    setUser(user);
  }

  async function login(email: string, password: string) {
    const { data } = await authApi.login({ email, password });
    persist(data.accessToken, data.user);
    router.push('/dashboard');
  }

  async function register(name: string, email: string, password: string) {
    const { data } = await authApi.register({ name, email, password });
    persist(data.accessToken, data.user);
    router.push('/periods');
  }

  function logout() {
    localStorage.removeItem('moneymind_token');
    localStorage.removeItem('moneymind_user');
    setUser(null);
    router.push('/login');
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, setCurrentUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
