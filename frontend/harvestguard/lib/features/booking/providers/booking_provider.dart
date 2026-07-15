import 'package:flutter/material.dart';
import '../models/booking_model.dart';
import '../services/booking_service.dart';

class BookingProvider with ChangeNotifier {
  final BookingService _bookingService;

  List<BookingModel> _bookings = [];
  bool _isLoading = false;
  String? _error;

  BookingProvider(this._bookingService);

  List<BookingModel> get bookings => _bookings;
  bool get isLoading => _isLoading;
  String? get error => _error;

  void _setLoading(bool value) {
    _isLoading = value;
    notifyListeners();
  }

  void _setError(String? message) {
    _error = message;
    notifyListeners();
  }

  Future<bool> createBooking({
    required String warehouseId,
    required String cropName,
    required double quantity,
    required DateTime harvestDate,
    required DateTime storageDate,
  }) async {
    _setLoading(true);
    _setError(null);

    final response = await _bookingService.createBooking(
      warehouseId: warehouseId,
      cropName: cropName,
      quantity: quantity,
      harvestDate: harvestDate,
      storageDate: storageDate,
    );

    _setLoading(false);

    if (response.success) {
      // Refresh list
      fetchFarmerBookings();
      return true;
    } else {
      _setError(response.message ?? 'Failed to submit booking request');
      return false;
    }
  }

  Future<void> fetchFarmerBookings({String? status}) async {
    _setLoading(true);
    _setError(null);

    final response = await _bookingService.getFarmerBookings(status: status, limit: 50);

    _setLoading(false);

    if (response.success && response.data != null) {
      final List<dynamic> list = response.data!['bookings'];
      _bookings = list.map((json) => BookingModel.fromJson(json)).toList();
      notifyListeners();
    } else {
      _setError(response.message ?? 'Failed to load bookings');
    }
  }
}
