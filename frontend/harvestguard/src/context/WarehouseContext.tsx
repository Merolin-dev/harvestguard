import React, { createContext, useState, useContext } from 'react';
import * as Location from 'expo-location';
import { WarehouseModel } from '../types';
import { apiFetch } from '../utils/api';
import { ApiConfig } from '../constants/Config';

interface WarehouseContextType {
  warehouses: WarehouseModel[];
  nearbyWarehouses: WarehouseModel[];
  isLoading: boolean;
  error: string | null;
  fetchWarehouses: (filters?: {
    district?: string | null;
    search?: string;
    availableOnly?: boolean;
  }) => Promise<void>;
  fetchNearbyWarehouses: () => Promise<void>;
}

const WarehouseContext = createContext<WarehouseContextType | undefined>(undefined);

export const WarehouseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [warehouses, setWarehouses] = useState<WarehouseModel[]>([]);
  const [nearbyWarehouses, setNearbyWarehouses] = useState<WarehouseModel[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchWarehouses = async (filters?: {
    district?: string | null;
    search?: string;
    availableOnly?: boolean;
  }) => {
    setIsLoading(true);
    setError(null);
    try {
      // Build query string
      const params: string[] = [];
      if (filters?.district) params.push(`district=${encodeURIComponent(filters.district)}`);
      if (filters?.search) params.push(`search=${encodeURIComponent(filters.search)}`);
      if (filters?.availableOnly) params.push(`availableOnly=true`);
      params.push('limit=50'); // limit to 50 for demo
      
      const query = params.length > 0 ? `?${params.join('&')}` : '';
      const endpoint = `${ApiConfig.warehouses}${query}`;
      
      const response = await apiFetch<{ warehouses: WarehouseModel[] }>(endpoint);

      if (response.success && response.data) {
        // The API returns structure: { success: true, count: 6, warehouses: [...] }
        // Sometimes it returns at root, or nested. In our apiFetch it falls back to root if no .data.
        // Let's inspect the returned data structure
        const list = response.data.warehouses || (response.data as any).warehouses || [];
        setWarehouses(list);
      } else {
        setError(response.message || 'Failed to load warehouses');
      }
    } catch (e: any) {
      setError(e.message || 'An error occurred fetching warehouses');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchNearbyWarehouses = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // 1. Request location permissions
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Location permissions are denied. Cannot search nearby warehouses.');
        setIsLoading(false);
        return;
      }

      // 2. Get current location coordinates
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      
      const { latitude, longitude } = location.coords;

      // 3. Query API with coordinates
      const endpoint = `${ApiConfig.nearbyWarehouses}?latitude=${latitude}&longitude=${longitude}`;
      const response = await apiFetch<{ warehouses: WarehouseModel[] }>(endpoint);

      if (response.success && response.data) {
        const list = response.data.warehouses || (response.data as any).warehouses || [];
        setNearbyWarehouses(list);
      } else {
        setError(response.message || 'Failed to load nearby warehouses');
      }
    } catch (e: any) {
      setError(e.message || 'An error occurred fetching nearby locations');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <WarehouseContext.Provider
      value={{
        warehouses,
        nearbyWarehouses,
        isLoading,
        error,
        fetchWarehouses,
        fetchNearbyWarehouses,
      }}
    >
      {children}
    </WarehouseContext.Provider>
  );
};

export const useWarehouses = () => {
  const context = useContext(WarehouseContext);
  if (!context) {
    throw new Error('useWarehouses must be used within a WarehouseProvider');
  }
  return context;
};
