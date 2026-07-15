import 'package:flutter/material.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/widgets/custom_button.dart';
import '../models/warehouse_model.dart';
import '../../booking/screens/booking_form_screen.dart';

class WarehouseDetailScreen extends StatelessWidget {
  final WarehouseModel warehouse;

  const WarehouseDetailScreen({Key? key, required this.warehouse}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: CustomScrollView(
        slivers: [
          SliverAppBar(
            expandedHeight: 200.0,
            pinned: true,
            flexibleSpace: FlexibleSpaceBar(
              title: Text(
                warehouse.name,
                style: const TextStyle(
                  color: Colors.white,
                  fontWeight: FontWeight.bold,
                  shadows: [Shadow(color: Colors.black45, blurRadius: 10)],
                ),
              ),
              background: Stack(
                fit: StackFit.expand,
                children: [
                  Container(color: AppColors.primaryLight),
                  // In a real app, this would be an image of the warehouse
                  const Center(
                    child: Icon(Icons.warehouse, size: 80, color: Colors.white54),
                  ),
                  DecoratedBox(
                    decoration: BoxDecoration(
                      gradient: LinearGradient(
                        begin: Alignment.topCenter,
                        end: Alignment.bottomCenter,
                        colors: [Colors.transparent, Colors.black.withOpacity(0.7)],
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.all(24.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Location Info
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Icon(Icons.location_on, color: AppColors.primary),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              warehouse.district,
                              style: Theme.of(context).textTheme.titleMedium?.copyWith(
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              warehouse.address,
                              style: Theme.of(context).textTheme.bodyMedium,
                            ),
                            if (warehouse.distance != null) ...[
                              const SizedBox(height: 8),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                                decoration: BoxDecoration(
                                  color: AppColors.primaryLight.withOpacity(0.1),
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                child: Text(
                                  '${warehouse.distance} km away',
                                  style: const TextStyle(color: AppColors.primary, fontWeight: FontWeight.bold, fontSize: 12),
                                ),
                              ),
                            ]
                          ],
                        ),
                      ),
                      IconButton(
                        icon: const Icon(Icons.map, color: Colors.blue),
                        onPressed: () {
                          // TODO: Open in Google Maps
                        },
                      ),
                    ],
                  ),
                  const Divider(height: 48),

                  // Capacity Info
                  Text(
                    'Storage Capacity',
                    style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      Expanded(
                        child: _buildCapacityCard(
                          context,
                          title: 'Total',
                          value: '${warehouse.totalCapacity}T',
                          icon: Icons.inventory_2_outlined,
                          color: Colors.grey,
                        ),
                      ),
                      const SizedBox(width: 16),
                      Expanded(
                        child: _buildCapacityCard(
                          context,
                          title: 'Available',
                          value: '${warehouse.availableCapacity}T',
                          icon: Icons.check_circle_outline,
                          color: warehouse.availableCapacity > 0 ? AppColors.success : AppColors.error,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  LinearProgressIndicator(
                    value: warehouse.capacityPercentage,
                    backgroundColor: Colors.grey.shade200,
                    color: warehouse.availableCapacity > 0 ? AppColors.success : AppColors.error,
                    minHeight: 12,
                    borderRadius: BorderRadius.circular(6),
                  ),
                  
                  const Divider(height: 48),

                  // Facilities
                  Text(
                    'Facilities & Amenities',
                    style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 16),
                  Wrap(
                    spacing: 8,
                    runSpacing: 12,
                    children: warehouse.facilities.map((facility) {
                      return Chip(
                        label: Text(facility),
                        backgroundColor: AppColors.background,
                        side: BorderSide(color: AppColors.primaryLight.withOpacity(0.5)),
                        avatar: const Icon(Icons.check, size: 16, color: AppColors.primary),
                      );
                    }).toList(),
                  ),

                  const Divider(height: 48),
                  
                  // Contact Info
                  Text(
                    'Contact Information',
                    style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 16),
                  ListTile(
                    contentPadding: EdgeInsets.zero,
                    leading: Container(
                      padding: const EdgeInsets.all(8),
                      decoration: BoxDecoration(color: Colors.blue.shade50, shape: BoxShape.circle),
                      child: const Icon(Icons.phone, color: Colors.blue),
                    ),
                    title: Text(warehouse.contactNumber),
                    subtitle: Text('Manager: ${warehouse.managerName ?? 'Not specified'}'),
                    trailing: IconButton(
                      icon: const Icon(Icons.call),
                      onPressed: () {
                        // TODO: launchUrl for phone call
                      },
                    ),
                  ),
                  
                  const SizedBox(height: 100), // Space for bottom button
                ],
              ),
            ),
          ),
        ],
      ),
      floatingActionButtonLocation: FloatingActionButtonLocation.centerFloat,
      floatingActionButton: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 24),
        child: CustomButton(
          text: 'Book Storage Space',
          onPressed: warehouse.availableCapacity > 0
              ? () {
                  Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (_) => BookingFormScreen(warehouse: warehouse),
                    ),
                  );
                }
              : null,
        ),
      ),
    );
  }

  Widget _buildCapacityCard(BuildContext context, {required String title, required String value, required IconData icon, required Color color}) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: color.withOpacity(0.3)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(icon, size: 20, color: color),
              const SizedBox(width: 8),
              Text(title, style: TextStyle(color: color, fontWeight: FontWeight.w600)),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            value,
            style: Theme.of(context).textTheme.headlineSmall?.copyWith(
              fontWeight: FontWeight.bold,
              color: color,
            ),
          ),
        ],
      ),
    );
  }
}
