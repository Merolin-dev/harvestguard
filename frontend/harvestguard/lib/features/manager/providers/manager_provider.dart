import 'package:flutter/material.dart';
import '../../warehouse/models/warehouse_model.dart';
import '../../booking/models/booking_model.dart';
import '../services/manager_service.dart';

class ManagerProvider with ChangeNotifier {
  final ManagerService _managerService;

  WarehouseModel? _myWarehouse;
  List<BookingModel> _warehouseBookings = [];
  Map<String, dynamic>? _reports;
  
  bool _isLoading = false;
  String? _error;

  ManagerProvider(this._managerService);

  WarehouseModel? get myWarehouse => _myWarehouse;
  List<BookingModel> get warehouseBookings => _warehouseBookings;
  Map<String, dynamic>? get reports => _reports;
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

  Future<void> fetchMyWarehouse(String warehouseId) async {
    _setLoading(true);
    _setError(null);

    final response = await _managerService.getManagerWarehouse(warehouseId);
    
    _setLoading(false);
    
    if (response.success && response.data != null) {
      _myWarehouse = WarehouseModel.fromJson(response.data!['warehouse']);
      notifyListeners();
    } else {
      _setError(response.message ?? 'Failed to load warehouse data');
    }
  }

  Future<void> updateCapacity(String warehouseId, int newCapacity) async {
    _setLoading(true);
    _setError(null);

    final response = await _managerService.updateCapacity(warehouseId, newCapacity);
    
    _setLoading(false);
    
    if (response.success && response.data != null) {
      _myWarehouse = WarehouseModel.fromJson(response.data!['warehouse']);
      notifyListeners();
    } else {
      _setError(response.message ?? 'Failed to update capacity');
    }
  }

  Future<void> fetchWarehouseBookings(String warehouseId, {String? status}) async {
    _setLoading(true);
    _setError(null);

    final response = await _managerService.getWarehouseBookings(warehouseId, status: status);
    
    _setLoading(false);
    
    if (response.success && response.data != null) {
      final List<dynamic> list = response.data!['bookings'];
      _warehouseBookings = list.map((json) => BookingModel.fromJson(json)).toList();
      notifyListeners();
    } else {
      _setError(response.message ?? 'Failed to load bookings');
    }
  }

  Future<bool> updateBookingStatus(String bookingId, String status) async {
    _setLoading(true);
    _setError(null);

    final response = await _managerService.updateBookingStatus(bookingId, status);
    
    _setLoading(false);
    
    if (response.success) {
      return true;
    } else {
      _setError(response.message ?? 'Failed to update booking status');
      return false;
    }
  }

  Future<void> fetchReports(String warehouseId, String period) async {
    _setLoading(true);
    _setError(null);

    final response = await _managerService.getReports(warehouseId, period);
    
    _setLoading(false);
    
    if (response.success && response.data != null) {
      _reports = response.data;
      notifyListeners();
    } else {
      _setError(response.message ?? 'Failed to load reports');
    }
  }
}
