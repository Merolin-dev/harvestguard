import 'package:dio/dio.dart';
import '../../../core/constants/api_constants.dart';
import '../../../core/network/api_client.dart';
import '../../../core/network/api_response.dart';

class BookingService {
  final ApiClient _apiClient;

  BookingService(this._apiClient);

  Future<ApiResponse<Map<String, dynamic>>> createBooking({
    required String warehouseId,
    required String cropName,
    required double quantity,
    required DateTime harvestDate,
    required DateTime storageDate,
  }) async {
    try {
      final response = await _apiClient.dio.post(
        ApiConstants.bookings,
        data: {
          'warehouseId': warehouseId,
          'cropName': cropName,
          'quantity': quantity,
          'harvestDate': harvestDate.toIso8601String(),
          'storageDate': storageDate.toIso8601String(),
        },
      );
      
      return ApiResponse<Map<String, dynamic>>.fromJson(
        response.data,
        fromJsonT: (data) => data as Map<String, dynamic>,
      );
    } on DioException catch (e) {
      return ApiResponse<Map<String, dynamic>>(
        success: false,
        message: _apiClient.getErrorMessage(e),
      );
    } catch (e) {
      return ApiResponse<Map<String, dynamic>>(
        success: false,
        message: e.toString(),
      );
    }
  }

  Future<ApiResponse<Map<String, dynamic>>> getFarmerBookings({String? status, int page = 1, int limit = 20}) async {
    try {
      final queryParams = <String, dynamic>{'page': page, 'limit': limit};
      if (status != null && status.isNotEmpty) queryParams['status'] = status;

      final response = await _apiClient.dio.get(
        ApiConstants.farmerBookings,
        queryParameters: queryParams,
      );
      
      return ApiResponse<Map<String, dynamic>>.fromJson(
        response.data,
        fromJsonT: (data) => data as Map<String, dynamic>,
      );
    } on DioException catch (e) {
      return ApiResponse<Map<String, dynamic>>(
        success: false,
        message: _apiClient.getErrorMessage(e),
      );
    } catch (e) {
      return ApiResponse<Map<String, dynamic>>(
        success: false,
        message: e.toString(),
      );
    }
  }
}
