import React, { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';

export default function IndexScreen() {
  const router = useRouter();
  const { isAuthenticated, user, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace('/(auth)/login');
    } else if (user?.role === 'farmer') {
      router.replace('/(farmer)/index');
    } else if (user?.role === 'manager') {
      router.replace('/(manager)/index');
    }
  }, [isAuthenticated, user, isLoading]);

  return null;
}

