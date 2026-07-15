import 'dart:io';
import 'package:flutter/foundation.dart';

class ApiConstants {
  // Use 10.0.2.2 for Android emulator to connect to localhost
  // Use localhost or 127.0.0.1 for iOS simulator
  // Use actual IP for physical device
  static String get baseUrl {
    if (kIsWeb) {
      return 'http://localhost:5000/api';
    } else if (Platform.isAndroid) {
      return 'http://10.0.2.2:5000/api';
    } else {
      return 'http://localhost:5000/api';
    }
  }

  // Auth endpoints
  static const String login = '/auth/login';
  static const String register = '/auth/register';
  static const String forgotPassword = '/auth/forgot-password';
  
  // Farmer endpoints
  static const String farmerProfile = '/farmers/profile';
  static const String updateFcmToken = '/farmers/fcm-token';
  
  // District endpoints
  static const String districts = '/districts';
  
  // Warehouse endpoints
  static const String warehouses = '/warehouses';
  static const String nearbyWarehouses = '/warehouses/nearby';
  static String warehouseDetails(String id) => '/warehouses/$id';
  static String updateCapacity(String id) => '/warehouses/$id/capacity';
  static String warehouseReports(String id) => '/warehouses/$id/reports';
  
  // Booking endpoints
  static const String bookings = '/bookings';
  static const String farmerBookings = '/bookings/farmer';
  static String warehouseBookings(String id) => '/bookings/warehouse/$id';
  static String bookingDetails(String id) => '/bookings/$id';
  static String updateBookingStatus(String id) => '/bookings/$id/status';
  static String checkinBooking(String id) => '/bookings/$id/checkin';
  static String checkoutBooking(String id) => '/bookings/$id/checkout';
  static String cancelBooking(String id) => '/bookings/$id/cancel';
  
  // Notification endpoints
  static const String notifications = '/notifications';
  static const String markAllRead = '/notifications/read-all';
  static String markRead(String id) => '/notifications/$id/read';
}
