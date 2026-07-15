import 'package:flutter/material.dart';
import '../features/manager/screens/manager_home_screen.dart';
import '../features/manager/screens/manager_bookings_screen.dart';
import '../features/manager/screens/manager_reports_screen.dart';

class ManagerNav extends StatefulWidget {
  const ManagerNav({Key? key}) : super(key: key);

  @override
  State<ManagerNav> createState() => _ManagerNavState();
}

class _ManagerNavState extends State<ManagerNav> {
  int _currentIndex = 0;

  final List<Widget> _screens = [
    const ManagerHomeScreen(),
    const ManagerBookingsScreen(),
    const ManagerReportsScreen(),
    const Scaffold(body: Center(child: Text('Profile (Coming soon)'))),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: IndexedStack(
        index: _currentIndex,
        children: _screens,
      ),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        onTap: (index) {
          setState(() {
            _currentIndex = index;
          });
        },
        type: BottomNavigationBarType.fixed,
        items: const [
          BottomNavigationBarItem(
            icon: Icon(Icons.dashboard_outlined),
            activeIcon: Icon(Icons.dashboard),
            label: 'Dashboard',
          ),
          BottomNavigationBarItem(
            icon: Icon(Icons.list_alt),
            activeIcon: Icon(Icons.list_alt_outlined),
            label: 'Bookings',
          ),
          BottomNavigationBarItem(
            icon: Icon(Icons.bar_chart_outlined),
            activeIcon: Icon(Icons.bar_chart),
            label: 'Reports',
          ),
          BottomNavigationBarItem(
            icon: Icon(Icons.person_outline),
            activeIcon: Icon(Icons.person),
            label: 'Profile',
          ),
        ],
      ),
    );
  }
}
