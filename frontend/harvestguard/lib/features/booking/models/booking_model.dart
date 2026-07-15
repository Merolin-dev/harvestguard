import '../../auth/models/user_model.dart';
import '../../warehouse/models/warehouse_model.dart';

class BookingModel {
  final String id;
  final String bookingId;
  final dynamic farmerId; // Can be string ID or populated UserModel
  final dynamic warehouseId; // Can be string ID or populated WarehouseModel
  final String cropName;
  final double quantity;
  final DateTime harvestDate;
  final DateTime storageDate;
  final String status;
  final String assignedSpace;
  final String remarks;
  final DateTime bookingDate;

  BookingModel({
    required this.id,
    required this.bookingId,
    required this.farmerId,
    required this.warehouseId,
    required this.cropName,
    required this.quantity,
    required this.harvestDate,
    required this.storageDate,
    required this.status,
    required this.assignedSpace,
    required this.remarks,
    required this.bookingDate,
  });

  factory BookingModel.fromJson(Map<String, dynamic> json) {
    return BookingModel(
      id: json['_id'] ?? '',
      bookingId: json['bookingId'] ?? '',
      farmerId: _parseFarmerId(json['farmerId']),
      warehouseId: _parseWarehouseId(json['warehouseId']),
      cropName: json['cropName'] ?? '',
      quantity: (json['quantity'] ?? 0.0).toDouble(),
      harvestDate: json['harvestDate'] != null ? DateTime.parse(json['harvestDate']) : DateTime.now(),
      storageDate: json['storageDate'] != null ? DateTime.parse(json['storageDate']) : DateTime.now(),
      status: json['status'] ?? 'Pending',
      assignedSpace: json['assignedSpace'] ?? '',
      remarks: json['remarks'] ?? '',
      bookingDate: json['bookingDate'] != null ? DateTime.parse(json['bookingDate']) : DateTime.now(),
    );
  }

  static dynamic _parseFarmerId(dynamic data) {
    if (data == null) return null;
    if (data is String) return data;
    if (data is Map<String, dynamic>) return UserModel.fromJson(data);
    return data.toString();
  }

  static dynamic _parseWarehouseId(dynamic data) {
    if (data == null) return null;
    if (data is String) return data;
    if (data is Map<String, dynamic>) return WarehouseModel.fromJson(data);
    return data.toString();
  }

  // Getters for populated fields
  UserModel? get farmer {
    if (farmerId is UserModel) return farmerId as UserModel;
    return null;
  }

  WarehouseModel? get warehouse {
    if (warehouseId is WarehouseModel) return warehouseId as WarehouseModel;
    return null;
  }
}
