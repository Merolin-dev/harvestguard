import React, { createContext, useState, useContext } from 'react';
import { BookingModel } from '../types';
import { apiFetch } from '../utils/api';
import { ApiConfig } from '../constants/Config';

interface BookingContextType {
  bookings: BookingModel[];
  isLoading: boolean;
  error: string | null;
  createBooking: (data: {
    warehouseId: string;
    cropName: string;
    quantity: number;
    harvestDate: Date;
    storageDate: Date;
  }) => Promise<boolean>;
  fetchFarmerBookings: (status?: string | null) => Promise<void>;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export const BookingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [bookings, setBookings] = useState<BookingModel[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const createBooking = async (bookingData: {
    warehouseId: string;
    cropName: string;
    quantity: number;
    harvestDate: Date;
    storageDate: Date;
  }): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiFetch<any>(ApiConfig.bookings, {
        method: 'POST',
        data: {
          warehouseId: bookingData.warehouseId,
          cropName: bookingData.cropName,
          quantity: bookingData.quantity,
          harvestDate: bookingData.harvestDate.toISOString(),
          storageDate: bookingData.storageDate.toISOString(),
        },
      });

      if (response.success) {
        // Refresh bookings
        fetchFarmerBookings();
        return true;
      } else {
        setError(response.message || 'Failed to submit booking');
        return false;
      }
    } catch (e: any) {
      setError(e.message || 'An error occurred creating booking');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const fetchFarmerBookings = async (status?: string | null) => {
    setIsLoading(true);
    setError(null);
    try {
      let endpoint = ApiConfig.farmerBookings;
      if (status) {
        endpoint += `?status=${encodeURIComponent(status)}`;
      }
      
      const response = await apiFetch<{ bookings: BookingModel[] }>(endpoint);

      if (response.success && response.data) {
        const list = response.data.bookings || (response.data as any).bookings || [];
        setBookings(list);
      } else {
        setError(response.message || 'Failed to fetch bookings');
      }
    } catch (e: any) {
      setError(e.message || 'An error occurred fetching booking history');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <BookingContext.Provider
      value={{
        bookings,
        isLoading,
        error,
        createBooking,
        fetchFarmerBookings,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
};

export const useBookings = () => {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBookings must be used within a BookingProvider');
  }
  return context;
};
