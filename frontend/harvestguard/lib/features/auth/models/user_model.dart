class UserModel {
  final String id;
  final String name;
  final String email;
  final String mobile;
  final String? address;
  final String? district;
  final String role;
  
  // Manager specific fields
  final String? warehouseId;

  UserModel({
    required this.id,
    required this.name,
    required this.email,
    required this.mobile,
    this.address,
    this.district,
    required this.role,
    this.warehouseId,
  });

  factory UserModel.fromJson(Map<String, dynamic> json) {
    return UserModel(
      id: json['_id'] ?? '',
      name: json['name'] ?? '',
      email: json['email'] ?? '',
      mobile: json['mobile'] ?? '',
      address: json['address'],
      district: json['district'],
      role: json['role'] ?? 'farmer',
      warehouseId: json['warehouseId'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      '_id': id,
      'name': name,
      'email': email,
      'mobile': mobile,
      'address': address,
      'district': district,
      'role': role,
      'warehouseId': warehouseId,
    };
  }
}
