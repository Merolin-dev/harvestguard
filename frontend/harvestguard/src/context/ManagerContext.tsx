import React, { createContext, useState, useContext } from 'react';
import { WarehouseModel, BookingModel } from '../types';
import { apiFetch } from '../utils/api';
import { ApiConfig } from '../constants/Config';

interface ManagerContextType {
  myWarehouse: WarehouseModel | null;
  warehouseBookings: BookingModel[];
  reports: any;
  isLoading: boolean;
  error: string | null;
  fetchMyWarehouse: (warehouseId: string) => Promise<void>;
  updateCapacity: (warehouseId: string, capacity: number) => Promise<void>;
  fetchWarehouseBookings: (warehouseId: string, status?: string | null) => Promise<void>;
  updateBookingStatus: (bookingId: string, status: 'Accepted' | 'Rejected' | 'CheckedIn' | 'CheckedOut') => Promise<boolean>;
  fetchReports: (warehouseId: string, period: string) => Promise<void>;
}

const ManagerContext = createContext<ManagerContextType | undefined>(undefined);

export const ManagerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [myWarehouse, setMyWarehouse] = useState<WarehouseModel | null>(null);
  const [warehouseBookings, setWarehouseBookings] = useState<BookingModel[]>([]);
  const [reports, setReports] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMyWarehouse = async (warehouseId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiFetch<{ warehouse: WarehouseModel }>(ApiConfig.warehouseDetails(warehouseId));
      if (response.success && response.data) {
        const item = response.data.warehouse || (response.data as any).warehouse || response.data;
        setMyWarehouse(item);
      } else {
        setError(response.message || 'Failed to load warehouse data');
      }
    } catch (e: any) {
      setError(e.message || 'An error occurred fetching warehouse details');
    } finally {
      setIsLoading(false);
    }
  };

  const updateCapacity = async (warehouseId: string, capacity: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiFetch<{ warehouse: WarehouseModel }>(ApiConfig.updateCapacity(warehouseId), {
        method: 'PUT',
        data: { availableCapacity: capacity },
      });

      if (response.success && response.data) {
        const item = response.data.warehouse || (response.data as any).warehouse || response.data;
        setMyWarehouse(item);
      } else {
        setError(response.message || 'Failed to update capacity');
      }
    } catch (e: any) {
      setError(e.message || 'An error occurred updating capacity');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchWarehouseBookings = async (warehouseId: string, status?: string | null) => {
    setIsLoading(true);
    setError(null);
    try {
      let endpoint = ApiConfig.warehouseBookings(warehouseId);
      if (status) {
        endpoint += `?status=${encodeURIComponent(status)}`;
      }
      
      const response = await apiFetch<{ bookings: BookingModel[] }>(endpoint);

      if (response.success && response.data) {
        const list = response.data.bookings || (response.data as any).bookings || [];
        setWarehouseBookings(list);
      } else {
        setError(response.message || 'Failed to load bookings');
      }
    } catch (e: any) {
      setError(e.message || 'An error occurred fetching bookings');
    } finally {
      setIsLoading(false);
    }
  };

  const updateBookingStatus = async (
    bookingId: string,
    status: 'Accepted' | 'Rejected' | 'CheckedIn' | 'CheckedOut'
  ): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      let endpoint = ApiConfig.updateBookingStatus(bookingId);
      
      // Override endpoint if it's checkin/checkout to match backend route
      if (status === 'CheckedIn') {
        endpoint = ApiConfig.checkinBooking(bookingId);
      } else if (status === 'CheckedOut') {
        endpoint = ApiConfig.checkoutBooking(bookingId);
      }

      const response = await apiFetch<any>(endpoint, {
        method: 'PUT',
        data: status === 'Accepted' || status === 'Rejected' ? { status } : undefined,
      });

      if (response.success) {
        return true;
      } else {
        setError(response.message || 'Failed to update booking status');
        return false;
      }
    } catch (e: any) {
      setError(e.message || 'An error occurred updating booking status');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const fetchReports = async (warehouseId: string, period: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiFetch<any>(`${ApiConfig.warehouseReports(warehouseId)}?period=${period}`);
      if (response.success && response.data) {
        setReports(response.data);
      } else {
        setError(response.message || 'Failed to fetch warehouse reports');
      }
    } catch (e: any) {
      setError(e.message || 'An error occurred fetching report data');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ManagerContext.Provider
      value={{
        myWarehouse,
        warehouseBookings,
        reports,
        isLoading,
        error,
        fetchMyWarehouse,
        updateCapacity,
        fetchWarehouseBookings,
        updateBookingStatus,
        fetchReports,
      }}
    >
      {children}
    </ManagerContext.Provider>
  );
};

export const useManager = () => {
  const context = useContext(ManagerContext);
  if (!context) {
    throw new Error('useManager must be used within a ManagerProvider');
  }
  return context;
};
