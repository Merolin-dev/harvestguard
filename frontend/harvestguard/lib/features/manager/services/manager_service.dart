import 'package:dio/dio.dart';
import '../../../core/constants/api_constants.dart';
import '../../../core/network/api_client.dart';
import '../../../core/network/api_response.dart';

class ManagerService {
  final ApiClient _apiClient;

  ManagerService(this._apiClient);

  Future<ApiResponse<Map<String, dynamic>>> getManagerWarehouse(String warehouseId) async {
    try {
      final response = await _apiClient.dio.get(ApiConstants.warehouseDetails(warehouseId));
      return ApiResponse<Map<String, dynamic>>.fromJson(response.data);
    } on DioException catch (e) {
      return ApiResponse<Map<String, dynamic>>(success: false, message: _apiClient.getErrorMessage(e));
    } catch (e) {
      return ApiResponse<Map<String, dynamic>>(success: false, message: e.toString());
    }
  }

  Future<ApiResponse<Map<String, dynamic>>> updateCapacity(String warehouseId, int availableCapacity) async {
    try {
      final response = await _apiClient.dio.put(
        ApiConstants.updateCapacity(warehouseId),
        data: {'availableCapacity': availableCapacity},
      );
      return ApiResponse<Map<String, dynamic>>.fromJson(response.data);
    } on DioException catch (e) {
      return ApiResponse<Map<String, dynamic>>(success: false, message: _apiClient.getErrorMessage(e));
    } catch (e) {
      return ApiResponse<Map<String, dynamic>>(success: false, message: e.toString());
    }
  }

  Future<ApiResponse<Map<String, dynamic>>> getWarehouseBookings(String warehouseId, {String? status}) async {
    try {
      final queryParams = <String, dynamic>{};
      if (status != null && status.isNotEmpty) queryParams['status'] = status;
      
      final response = await _apiClient.dio.get(
        ApiConstants.warehouseBookings(warehouseId),
        queryParameters: queryParams,
      );
      return ApiResponse<Map<String, dynamic>>.fromJson(response.data);
    } on DioException catch (e) {
      return ApiResponse<Map<String, dynamic>>(success: false, message: _apiClient.getErrorMessage(e));
    } catch (e) {
      return ApiResponse<Map<String, dynamic>>(success: false, message: e.toString());
    }
  }

  Future<ApiResponse<Map<String, dynamic>>> updateBookingStatus(String bookingId, String status) async {
    try {
      final response = await _apiClient.dio.patch(
        ApiConstants.updateBookingStatus(bookingId),
        data: {'status': status},
      );
      return ApiResponse<Map<String, dynamic>>.fromJson(response.data);
    } on DioException catch (e) {
      return ApiResponse<Map<String, dynamic>>(success: false, message: _apiClient.getErrorMessage(e));
    } catch (e) {
      return ApiResponse<Map<String, dynamic>>(success: false, message: e.toString());
    }
  }

  Future<ApiResponse<Map<String, dynamic>>> getReports(String warehouseId, String period) async {
    try {
      final response = await _apiClient.dio.get(
        ApiConstants.warehouseReports(warehouseId),
        queryParameters: {'period': period},
      );
      return ApiResponse<Map<String, dynamic>>.fromJson(response.data);
    } on DioException catch (e) {
      return ApiResponse<Map<String, dynamic>>(success: false, message: _apiClient.getErrorMessage(e));
    } catch (e) {
      return ApiResponse<Map<String, dynamic>>(success: false, message: e.toString());
    }
  }
}
