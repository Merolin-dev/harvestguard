class DistrictModel {
  final String id;
  final String name;
  final String tamilName;
  final double latitude;
  final double longitude;
  final String code;

  DistrictModel({
    required this.id,
    required this.name,
    required this.tamilName,
    required this.latitude,
    required this.longitude,
    required this.code,
  });

  factory DistrictModel.fromJson(Map<String, dynamic> json) {
    return DistrictModel(
      id: json['_id'] ?? '',
      name: json['name'] ?? '',
      tamilName: json['tamilName'] ?? '',
      latitude: (json['latitude'] ?? 0.0).toDouble(),
      longitude: (json['longitude'] ?? 0.0).toDouble(),
      code: json['code'] ?? '',
    );
  }
}
