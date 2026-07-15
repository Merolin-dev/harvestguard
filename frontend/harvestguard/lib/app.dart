import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'core/network/api_client.dart';
import 'core/theme/app_theme.dart';
import 'features/auth/providers/auth_provider.dart';
import 'features/auth/screens/login_screen.dart';
import 'features/auth/services/auth_service.dart';
import 'features/warehouse/providers/warehouse_provider.dart';
import 'features/warehouse/services/warehouse_service.dart';
import 'features/booking/providers/booking_provider.dart';
import 'features/booking/services/booking_service.dart';
import 'features/manager/providers/manager_provider.dart';
import 'features/manager/services/manager_service.dart';
import 'navigation/farmer_nav.dart';
import 'navigation/manager_nav.dart';

class HarvestGuardApp extends StatelessWidget {
  const HarvestGuardApp({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        Provider<ApiClient>(create: (_) => ApiClient()),
        ProxyProvider<ApiClient, AuthService>(
          update: (_, apiClient, __) => AuthService(apiClient),
        ),
        ChangeNotifierProxyProvider<AuthService, AuthProvider>(
          create: (context) => AuthProvider(context.read<AuthService>()),
          update: (_, authService, previous) => previous ?? AuthProvider(authService),
        ),
        ProxyProvider<ApiClient, WarehouseService>(
          update: (_, apiClient, __) => WarehouseService(apiClient),
        ),
        ChangeNotifierProxyProvider<WarehouseService, WarehouseProvider>(
          create: (context) => WarehouseProvider(context.read<WarehouseService>()),
          update: (_, warehouseService, previous) => previous ?? WarehouseProvider(warehouseService),
        ),
        ProxyProvider<ApiClient, BookingService>(
          update: (_, apiClient, __) => BookingService(apiClient),
        ),
        ChangeNotifierProxyProvider<BookingService, BookingProvider>(
          create: (context) => BookingProvider(context.read<BookingService>()),
          update: (_, bookingService, previous) => previous ?? BookingProvider(bookingService),
        ),
        ProxyProvider<ApiClient, ManagerService>(
          update: (_, apiClient, __) => ManagerService(apiClient),
        ),
        ChangeNotifierProxyProvider<ManagerService, ManagerProvider>(
          create: (context) => ManagerProvider(context.read<ManagerService>()),
          update: (_, managerService, previous) => previous ?? ManagerProvider(managerService),
        ),
        // Add more providers here in later phases
      ],
      child: MaterialApp(
        title: 'HarvestGuard',
        debugShowCheckedModeBanner: false,
        theme: AppTheme.lightTheme,
        home: const AuthWrapper(),
      ),
    );
  }
}

class AuthWrapper extends StatelessWidget {
  const AuthWrapper({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Consumer<AuthProvider>(
      builder: (context, authProvider, _) {
        if (authProvider.isAuthenticated) {
          if (authProvider.isFarmer) {
            return const FarmerNav();
          } else {
            return const ManagerNav();
          }
        }
        return const LoginScreen();
      },
    );
  }
}
