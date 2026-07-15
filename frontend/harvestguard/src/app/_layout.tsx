import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { WarehouseProvider } from '../context/WarehouseContext';
import { BookingProvider } from '../context/BookingContext';
import { ManagerProvider } from '../context/ManagerContext';
import { AppColors } from '../constants/Colors';

function RootLayoutNavigation() {
  const { isAuthenticated, user, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const [isMounted, setIsMounted] = React.useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted || isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inFarmerGroup = segments[0] === '(farmer)';
    const inManagerGroup = segments[0] === '(manager)';

    if (!isAuthenticated) {
      // Redirect to login if not authenticated
      if (!inAuthGroup) {
        router.replace('/(auth)/login');
      }
    } else {
      // Redirect based on role
      if (user?.role === 'farmer') {
        if (!inFarmerGroup) {
          router.replace('/(farmer)' as any);
        }
      } else if (user?.role === 'manager') {
        if (!inManagerGroup) {
          router.replace('/(manager)' as any);
        }
      }
    }
  }, [isMounted, isAuthenticated, user, segments, isLoading]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={AppColors.primary} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="(farmer)" options={{ headerShown: false }} />
      <Stack.Screen name="(manager)" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <WarehouseProvider>
        <BookingProvider>
          <ManagerProvider>
            <RootLayoutNavigation />
          </ManagerProvider>
        </BookingProvider>
      </WarehouseProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F1F8E9',
  },
});
