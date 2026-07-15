import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserModel } from '../types';
import { apiFetch } from '../utils/api';
import { ApiConfig } from '../constants/Config';

interface AuthContextType {
  user: UserModel | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  isFarmer: boolean;
  isManager: boolean;
  login: (email: string, password: string, role: string) => Promise<boolean>;
  register: (data: {
    name: string;
    email: string;
    mobile: string;
    password?: string;
    address?: string;
    district?: string;
  }) => Promise<boolean>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserModel | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStoredSession();
  }, []);

  const loadStoredSession = async () => {
    setIsLoading(true);
    try {
      const storedToken = await AsyncStorage.getItem('auth_token');
      const storedUser = await AsyncStorage.getItem('user_data');
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (e) {
      console.error('Failed to load session:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string, role: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiFetch<{ token: string; user: UserModel }>(ApiConfig.login, {
        method: 'POST',
        data: { email, password, role },
      });

      if (response.success && response.data) {
        const { token: receivedToken, user: receivedUser } = response.data;
        
        setToken(receivedToken);
        setUser(receivedUser);

        await AsyncStorage.setItem('auth_token', receivedToken);
        await AsyncStorage.setItem('user_data', JSON.stringify(receivedUser));
        await AsyncStorage.setItem('user_role', role);
        return true;
      } else {
        setError(response.message || 'Login failed');
        return false;
      }
    } catch (e: any) {
      setError(e.message || 'An error occurred during login');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (signUpData: {
    name: string;
    email: string;
    mobile: string;
    password?: string;
    address?: string;
    district?: string;
  }): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiFetch<{ token: string; user: UserModel }>(ApiConfig.register, {
        method: 'POST',
        data: {
          ...signUpData,
          address: signUpData.address || '',
          district: signUpData.district || '',
        },
      });

      if (response.success && response.data) {
        const { token: receivedToken, user: receivedUser } = response.data;
        
        setToken(receivedToken);
        setUser(receivedUser);

        await AsyncStorage.setItem('auth_token', receivedToken);
        await AsyncStorage.setItem('user_data', JSON.stringify(receivedUser));
        await AsyncStorage.setItem('user_role', 'farmer');
        return true;
      } else {
        setError(response.message || 'Registration failed');
        return false;
      }
    } catch (e: any) {
      setError(e.message || 'An error occurred during registration');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      setUser(null);
      setToken(null);
      await AsyncStorage.removeItem('auth_token');
      await AsyncStorage.removeItem('user_data');
      await AsyncStorage.removeItem('user_role');
    } catch (e) {
      console.error('Logout error:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const clearError = () => setError(null);

  const isAuthenticated = !!user && !!token;
  const isFarmer = user?.role === 'farmer';
  const isManager = user?.role === 'manager';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        error,
        isAuthenticated,
        isFarmer,
        isManager,
        login,
        register,
        logout,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
