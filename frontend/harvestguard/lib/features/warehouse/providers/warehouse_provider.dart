import 'package:flutter/material.dart';
import 'package:geolocator/geolocator.dart';
import '../models/warehouse_model.dart';
import '../services/warehouse_service.dart';

class WarehouseProvider with ChangeNotifier {
  final WarehouseService _warehouseService;

  List<WarehouseModel> _warehouses = [];
  List<WarehouseModel> _nearbyWarehouses = [];
  bool _isLoading = false;
  String? _error;
  Position? _currentPosition;

  WarehouseProvider(this._warehouseService);

  List<WarehouseModel> get warehouses => _warehouses;
  List<WarehouseModel> get nearbyWarehouses => _nearbyWarehouses;
  bool get isLoading => _isLoading;
  String? get error => _error;
  Position? get currentPosition => _currentPosition;

  void _setLoading(bool value) {
    _isLoading = value;
    notifyListeners();
  }

  void _setError(String? message) {
    _error = message;
    notifyListeners();
  }

  Future<void> fetchWarehouses({String? district, String? search, bool availableOnly = false}) async {
    _setLoading(true);
    _setError(null);

    final response = await _warehouseService.getWarehouses(
      district: district,
      search: search,
      availableOnly: availableOnly,
      limit: 50, // Get a good chunk for the demo
    );

    _setLoading(false);

    if (response.success && response.data != null) {
      final List<dynamic> list = response.data!['warehouses'];
      _warehouses = list.map((json) => WarehouseModel.fromJson(json)).toList();
      notifyListeners();
    } else {
      _setError(response.message ?? 'Failed to load warehouses');
    }
  }

  Future<void> fetchNearbyWarehouses() async {
    _setLoading(true);
    _setError(null);

    try {
      // 1. Check permissions
      LocationPermission permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        permission = await Geolocator.requestPermission();
        if (permission == LocationPermission.denied) {
          throw Exception('Location permissions are denied');
        }
      }

      if (permission == LocationPermission.deniedForever) {
        throw Exception('Location permissions are permanently denied');
      }

      // 2. Get current location
      _currentPosition = await Geolocator.getCurrentPosition(
        locationSettings: const LocationSettings(accuracy: LocationAccuracy.high),
      );

      // 3. Fetch from API
      final response = await _warehouseService.getNearbyWarehouses(
        _currentPosition!.latitude,
        _currentPosition!.longitude,
      );

      if (response.success && response.data != null) {
        final List<dynamic> list = response.data!['warehouses'];
        _nearbyWarehouses = list.map((json) => WarehouseModel.fromJson(json)).toList();
      } else {
        throw Exception(response.message ?? 'Failed to load nearby warehouses');
      }
    } catch (e) {
      _setError(e.toString());
    } finally {
      _setLoading(false);
    }
  }
}
