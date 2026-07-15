import 'package:flutter/material.dart';
import '../../../core/constants/app_colors.dart';

// Since we're not fetching from DB in this demo without a specific endpoint for it
// we'll just hardcode some major ones or you could fetch from an API if needed.
final List<Map<String, dynamic>> _districtsData = [
  {'name': 'Chennai', 'icon': Icons.location_city},
  {'name': 'Coimbatore', 'icon': Icons.factory},
  {'name': 'Madurai', 'icon': Icons.temple_hindu},
  {'name': 'Salem', 'icon': Icons.landscape},
  {'name': 'Tiruchirappalli', 'icon': Icons.water},
  {'name': 'Tirunelveli', 'icon': Icons.wb_sunny},
  {'name': 'Erode', 'icon': Icons.agriculture},
  {'name': 'Vellore', 'icon': Icons.account_balance},
  {'name': 'Thoothukudi', 'icon': Icons.sailing},
  {'name': 'Dharmapuri', 'icon': Icons.park},
];

class DistrictSelectionScreen extends StatefulWidget {
  const DistrictSelectionScreen({Key? key}) : super(key: key);

  @override
  State<DistrictSelectionScreen> createState() => _DistrictSelectionScreenState();
}

class _DistrictSelectionScreenState extends State<DistrictSelectionScreen> {
  String _searchQuery = '';

  @override
  Widget build(BuildContext context) {
    final filteredDistricts = _districtsData
        .where((d) => d['name'].toLowerCase().contains(_searchQuery.toLowerCase()))
        .toList();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Select District'),
        elevation: 0,
      ),
      body: Column(
        children: [
          Container(
            color: AppColors.primary,
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
            child: TextField(
              decoration: InputDecoration(
                hintText: 'Search districts...',
                prefixIcon: const Icon(Icons.search, color: Colors.grey),
                filled: true,
                fillColor: Colors.white,
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(12),
                  borderSide: BorderSide.none,
                ),
                contentPadding: const EdgeInsets.symmetric(vertical: 12),
              ),
              onChanged: (value) {
                setState(() {
                  _searchQuery = value;
                });
              },
            ),
          ),
          Expanded(
            child: GridView.builder(
              padding: const EdgeInsets.all(16),
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                childAspectRatio: 1.5,
                crossAxisSpacing: 16,
                mainAxisSpacing: 16,
              ),
              itemCount: filteredDistricts.length,
              itemBuilder: (context, index) {
                final district = filteredDistricts[index];
                return InkWell(
                  onTap: () {
                    Navigator.pop(context, district['name']);
                  },
                  borderRadius: BorderRadius.circular(16),
                  child: Container(
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(16),
                      boxShadow: [
                        BoxShadow(
                          color: Colors.black.withOpacity(0.05),
                          blurRadius: 10,
                          offset: const Offset(0, 4),
                        ),
                      ],
                    ),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(
                          district['icon'] as IconData,
                          size: 32,
                          color: AppColors.primary,
                        ),
                        const SizedBox(height: 8),
                        Text(
                          district['name'] as String,
                          style: const TextStyle(
                            fontWeight: FontWeight.bold,
                            fontSize: 16,
                          ),
                          textAlign: TextAlign.center,
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
