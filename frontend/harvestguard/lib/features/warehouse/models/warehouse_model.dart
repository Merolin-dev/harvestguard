class WarehouseModel {
  final String id;
  final String name;
  final String district;
  final String address;
  final double latitude;
  final double longitude;
  final int totalCapacity;
  final int availableCapacity;
  final String contactNumber;
  final String? managerName;
  final List<String> facilities;
  final double? distance; // Distance in km (calculated when searching nearby)

  WarehouseModel({
    required this.id,
    required this.name,
    required this.district,
    required this.address,
    required this.latitude,
    required this.longitude,
    required this.totalCapacity,
    required this.availableCapacity,
    required this.contactNumber,
    this.managerName,
    required this.facilities,
    this.distance,
  });

  factory WarehouseModel.fromJson(Map<String, dynamic> json) {
    double lat = 0.0;
    double lng = 0.0;
    
    if (json['location'] != null && json['location']['coordinates'] != null) {
      final coords = json['location']['coordinates'] as List;
      if (coords.length >= 2) {
        lng = (coords[0] as num).toDouble();
        lat = (coords[1] as num).toDouble();
      }
    }

    return WarehouseModel(
      id: json['_id'] ?? '',
      name: json['name'] ?? '',
      district: json['district'] ?? '',
      address: json['address'] ?? '',
      latitude: lat,
      longitude: lng,
      totalCapacity: json['totalCapacity'] ?? 0,
      availableCapacity: json['availableCapacity'] ?? 0,
      contactNumber: json['contactNumber'] ?? '',
      managerName: json['managerName'],
      facilities: json['facilities'] != null ? List<String>.from(json['facilities']) : [],
      distance: json['distance'] != null ? (json['distance'] as num).toDouble() : null,
    );
  }
  
  // Calculate percentage full
  double get capacityPercentage {
    if (totalCapacity == 0) return 0;
    return (totalCapacity - availableCapacity) / totalCapacity;
  }
}
