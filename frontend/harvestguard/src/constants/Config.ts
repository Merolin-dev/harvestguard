import { Platform } from 'react-native';

// Edit this to your machine's local IP address if testing on a physical device
export const LOCAL_DEV_IP = '10.40.209.98';

export const ApiConfig = {
  get baseUrl() {
    if (Platform.OS === 'android') {
      return `http://10.40.209.98:5500/api`;
    } else if (Platform.OS === 'ios') {
      return `http://localhost:5500/api`;
    } else {
      // Fallback for Web/others
      return `http://localhost:5500/api`;
    }
  },

  // Auth endpoints
  login: '/auth/login',
  register: '/auth/register',
  forgotPassword: '/auth/forgot-password',

  // Farmer endpoints
  farmerProfile: '/farmers/profile',
  updateFcmToken: '/farmers/fcm-token',

  // District endpoints
  districts: '/districts',

  // Warehouse endpoints
  warehouses: '/warehouses',
  nearbyWarehouses: '/warehouses/nearby',
  warehouseDetails: (id: string) => `/warehouses/${id}`,
  updateCapacity: (id: string) => `/warehouses/${id}/capacity`,
  warehouseReports: (id: string) => `/warehouses/${id}/reports`,

  // Booking endpoints
  bookings: '/bookings',
  farmerBookings: '/bookings/farmer',
  warehouseBookings: (id: string) => `/bookings/warehouse/${id}`,
  bookingDetails: (id: string) => `/bookings/${id}`,
  updateBookingStatus: (id: string) => `/bookings/${id}/status`,
  checkinBooking: (id: string) => `/bookings/${id}/checkin`,
  checkoutBooking: (id: string) => `/bookings/${id}/checkout`,
  cancelBooking: (id: string) => `/bookings/${id}/cancel`,

  // Notification endpoints
  notifications: '/notifications',
  markAllRead: '/notifications/read-all',
  markRead: (id: string) => `/notifications/${id}/read`,
};

export const AppStrings = {
  appName: 'HarvestGuard',
  tagline: 'Smart Post-Harvest Storage',
  welcome: 'Welcome to HarvestGuard',
  loginTitle: 'Login to your account',
  farmerLogin: 'Farmer Login',
  managerLogin: 'Manager Login',
  register: 'Register',
  forgotPassword: 'Forgot Password?',
  noAccount: "Don't have an account? ",
  haveAccount: 'Already have an account? ',
  roleFarmer: 'farmer',
  roleManager: 'manager',
  emailHint: 'Email Address',
  passwordHint: 'Password',
  nameHint: 'Full Name',
  mobileHint: 'Mobile Number',
  requiredField: 'This field is required',
  invalidEmail: 'Please enter a valid email',
  invalidMobile: 'Please enter a valid 10-digit mobile number',
  shortPassword: 'Password must be at least 6 characters',
  genericError: 'Something went wrong. Please try again.',
  networkError: 'Please check your internet connection.',
};
