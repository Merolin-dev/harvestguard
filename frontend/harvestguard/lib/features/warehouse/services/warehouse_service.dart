import 'package:dio/dio.dart';
import '../../../core/constants/api_constants.dart';
import '../../../core/network/api_client.dart';
import '../../../core/network/api_response.dart';

class WarehouseService {
  final ApiClient _apiClient;

  WarehouseService(this._apiClient);

  Future<ApiResponse<Map<String, dynamic>>> getWarehouses({
    String? district,
    String? search,
    bool availableOnly = false,
    int page = 1,
    int limit = 20,
  }) async {
    try {
      final queryParams = <String, dynamic>{
        'page': page,
        'limit': limit,
      };
      
      if (district != null && district.isNotEmpty) queryParams['district'] = district;
      if (search != null && search.isNotEmpty) queryParams['search'] = search;
      if (availableOnly) queryParams['available'] = 'true';

      final response = await _apiClient.dio.get(
        ApiConstants.warehouses,
        queryParameters: queryParams,
      );
      
      return ApiResponse<Map<String, dynamic>>.fromJson(response.data);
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

  Future<ApiResponse<Map<String, dynamic>>> getNearbyWarehouses(double lat, double lng, {int maxDistance = 100}) async {
    try {
      final response = await _apiClient.dio.get(
        ApiConstants.nearbyWarehouses,
        queryParameters: {
          'latitude': lat,
          'longitude': lng,
          'maxDistance': maxDistance,
        },
      );
      
      return ApiResponse<Map<String, dynamic>>.fromJson(response.data);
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
