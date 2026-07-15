import 'package:dio/dio.dart';
import '../constants/api_constants.dart';
import 'api_interceptors.dart';

class ApiClient {
  late final Dio _dio;

  ApiClient() {
    _dio = Dio(
      BaseOptions(
        baseUrl: ApiConstants.baseUrl,
        connectTimeout: const Duration(seconds: 30),
        receiveTimeout: const Duration(seconds: 30),
      ),
    );
    _dio.interceptors.add(AuthInterceptor());
    _dio.interceptors.add(LogInterceptor(
      requestBody: true,
      responseBody: true,
      logPrint: (obj) => print(obj.toString()),
    ));
  }

  Dio get dio => _dio;
  
  // Generic error handler
  String getErrorMessage(DioException e) {
    if (e.type == DioExceptionType.connectionTimeout || 
        e.type == DioExceptionType.receiveTimeout || 
        e.type == DioExceptionType.sendTimeout) {
      return 'Connection timed out. Please try again.';
    }
    
    if (e.type == DioExceptionType.badResponse) {
      if (e.response?.data != null && e.response?.data is Map) {
        final data = e.response?.data as Map<String, dynamic>;
        return data['message'] ?? 'An error occurred';
      }
      return 'Server error: ${e.response?.statusCode}';
    }
    
    if (e.type == DioExceptionType.connectionError) {
      return 'No internet connection. Please check your network.';
    }
    
    return 'An unexpected error occurred. Please try again later.';
  }
}
