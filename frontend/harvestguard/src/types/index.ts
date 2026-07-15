export interface UserModel {
  id: string;
  name: string;
  email: string;
  mobile: string;
  address?: string;
  district?: string;
  role: 'farmer' | 'manager';
  warehouseId?: string;
}

export interface WarehouseModel {
  id: string;
  name: string;
  district: string;
  address: string;
  latitude: number;
  longitude: number;
  totalCapacity: number;
  availableCapacity: number;
  contactNumber: string;
  managerName?: string;
  facilities: string[];
  distance?: number; // Calculated on server or client
}

export interface BookingModel {
  id: string;
  bookingId: string;
  farmerId: string | UserModel;
  warehouseId: string | WarehouseModel;
  cropName: string;
  quantity: number;
  harvestDate: string;
  storageDate: string;
  status: 'Pending' | 'Accepted' | 'Rejected' | 'CheckedIn' | 'CheckedOut' | 'Cancelled';
  assignedSpace?: string;
  remarks?: string;
  bookingDate: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}
