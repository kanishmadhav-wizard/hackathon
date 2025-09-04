
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { authService } from '@/lib/auth';
import type { User } from '@/types';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string) => Promise<any>;
  logout: () => Promise<void>;
  signUp: (name: string, email: string) => Promise<any>;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    setUser(currentUser);
    setIsLoading(false);
  }, []);

  const login = async (email: string) => {
    setIsLoading(true);
    const result = await authService.login(email);
    if (result.success) {
      setUser(result.user!);
      router.push('/');
    }
    setIsLoading(false);
    return result;
  };

  const logout = async () => {
    setIsLoading(true);
    await authService.logout();
    setUser(null);
    router.push('/login');
    setIsLoading(false);
  };

  const signUp = async (name: string, email: string) => {
    setIsLoading(true);
    const result = await authService.signUp(name, email);
    if (result.success) {
      setUser(result.user!);
      router.push('/');
    }
    setIsLoading(false);
    return result;
  };
  
  const updateUser = useCallback((updatedUser: User) => {
    setUser(updatedUser);
    authService.updateCurrentUser(updatedUser);
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, logout, signUp, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
