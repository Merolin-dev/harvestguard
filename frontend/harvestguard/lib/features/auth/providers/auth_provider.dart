import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/user_model.dart';
import '../services/auth_service.dart';

class AuthProvider with ChangeNotifier {
  final AuthService _authService;
  
  UserModel? _user;
  String? _token;
  bool _isLoading = false;
  String? _error;

  AuthProvider(this._authService) {
    _loadUserFromPrefs();
  }

  UserModel? get user => _user;
  String? get token => _token;
  bool get isLoading => _isLoading;
  String? get error => _error;
  bool get isAuthenticated => _user != null && _token != null;
  bool get isFarmer => _user?.role == 'farmer';
  bool get isManager => _user?.role == 'manager';

  void _setLoading(bool value) {
    _isLoading = value;
    notifyListeners();
  }

  void _setError(String? message) {
    _error = message;
    notifyListeners();
  }

  Future<void> _loadUserFromPrefs() async {
    final prefs = await SharedPreferences.getInstance();
    final tokenData = prefs.getString('auth_token');
    final userData = prefs.getString('user_data');
    
    if (tokenData != null && userData != null) {
      _token = tokenData;
      _user = UserModel.fromJson(json.decode(userData));
      notifyListeners();
    }
  }

  Future<bool> login(String email, String password, String role) async {
    _setLoading(true);
    _setError(null);
    
    final response = await _authService.login(email, password, role);
    
    _setLoading(false);
    
    if (response.success && response.data != null) {
      final data = response.data!;
      _token = data['token'];
      _user = UserModel.fromJson(data['user']);
      
      // Save to SharedPreferences
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('auth_token', _token!);
      await prefs.setString('user_data', json.encode(_user!.toJson()));
      await prefs.setString('user_role', role);
      
      notifyListeners();
      return true;
    } else {
      _setError(response.message ?? 'Login failed');
      return false;
    }
  }

  Future<bool> register({
    required String name,
    required String email,
    required String mobile,
    required String password,
    String? address,
    String? district,
  }) async {
    _setLoading(true);
    _setError(null);
    
    final response = await _authService.register(
      name: name,
      email: email,
      mobile: mobile,
      password: password,
      address: address,
      district: district,
    );
    
    _setLoading(false);
    
    if (response.success && response.data != null) {
      final data = response.data!;
      _token = data['token'];
      _user = UserModel.fromJson(data['user']);
      
      // Save to SharedPreferences
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('auth_token', _token!);
      await prefs.setString('user_data', json.encode(_user!.toJson()));
      await prefs.setString('user_role', 'farmer');
      
      notifyListeners();
      return true;
    } else {
      _setError(response.message ?? 'Registration failed');
      return false;
    }
  }

  Future<void> logout() async {
    _user = null;
    _token = null;
    
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('auth_token');
    await prefs.remove('user_data');
    await prefs.remove('user_role');
    
    notifyListeners();
  }
}
