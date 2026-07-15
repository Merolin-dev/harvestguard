import 'package:flutter/material.dart';
import '../features/farmer/screens/farmer_home_screen.dart';
import '../features/booking/screens/booking_history_screen.dart';

class FarmerNav extends StatefulWidget {
  const FarmerNav({Key? key}) : super(key: key);

  @override
  State<FarmerNav> createState() => _FarmerNavState();
}

class _FarmerNavState extends State<FarmerNav> {
  int _currentIndex = 0;

  final List<Widget> _screens = [
    const FarmerHomeScreen(),
    const BookingHistoryScreen(),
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
        items: const [
          BottomNavigationBarItem(
            icon: Icon(Icons.home_outlined),
            activeIcon: Icon(Icons.home),
            label: 'Home',
          ),
          BottomNavigationBarItem(
            icon: Icon(Icons.history_outlined),
            activeIcon: Icon(Icons.history),
            label: 'Bookings',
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
