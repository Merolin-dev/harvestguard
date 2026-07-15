import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/widgets/custom_button.dart';
import '../../../core/widgets/popup_message.dart';
import '../../auth/providers/auth_provider.dart';
import '../providers/manager_provider.dart';

class ManagerHomeScreen extends StatefulWidget {
  const ManagerHomeScreen({Key? key}) : super(key: key);

  @override
  State<ManagerHomeScreen> createState() => _ManagerHomeScreenState();
}

class _ManagerHomeScreenState extends State<ManagerHomeScreen> {
  final _capacityController = TextEditingController();

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final user = context.read<AuthProvider>().user;
      if (user?.warehouseId != null) {
        context.read<ManagerProvider>().fetchMyWarehouse(user!.warehouseId!);
      }
    });
  }

  @override
  void dispose() {
    _capacityController.dispose();
    super.dispose();
  }

  void _showUpdateCapacityDialog(BuildContext context, int currentCapacity) {
    _capacityController.text = currentCapacity.toString();
    
    showDialog(
      context: context,
      builder: (context) {
        return AlertDialog(
          title: const Text('Update Available Capacity'),
          content: TextField(
            controller: _capacityController,
            keyboardType: TextInputType.number,
            decoration: const InputDecoration(
              labelText: 'Available Capacity (Tonnes)',
              border: OutlineInputBorder(),
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('Cancel'),
            ),
            ElevatedButton(
              onPressed: () async {
                final newCapacity = int.tryParse(_capacityController.text);
                if (newCapacity == null || newCapacity < 0) {
                  PopupMessage.showError(context, 'Please enter a valid capacity');
                  return;
                }
                
                final user = context.read<AuthProvider>().user;
                if (user?.warehouseId != null) {
                  await context.read<ManagerProvider>().updateCapacity(user!.warehouseId!, newCapacity);
                  if (context.mounted) {
                    Navigator.pop(context);
                    PopupMessage.showSuccess(context, 'Capacity updated successfully');
                  }
                }
              },
              child: const Text('Update'),
            ),
          ],
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final user = context.watch<AuthProvider>().user;
    
    return Scaffold(
      appBar: AppBar(
        title: const Text('Manager Dashboard'),
        actions: [
          IconButton(
            icon: const Icon(Icons.logout),
            onPressed: () => context.read<AuthProvider>().logout(),
          ),
        ],
      ),
      body: Consumer<ManagerProvider>(
        builder: (context, provider, child) {
          if (provider.isLoading && provider.myWarehouse == null) {
            return const Center(child: CircularProgressIndicator());
          }
          
          if (provider.error != null && provider.myWarehouse == null) {
            return Center(child: Text(provider.error!));
          }
          
          final warehouse = provider.myWarehouse;
          if (warehouse == null) {
            return const Center(child: Text('No warehouse assigned to this account.'));
          }

          return RefreshIndicator(
            onRefresh: () => provider.fetchMyWarehouse(user!.warehouseId!),
            child: SingleChildScrollView(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.all(24.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Welcome, ${user?.name.split(' ').first ?? 'Manager'}',
                    style: Theme.of(context).textTheme.displayMedium,
                  ),
                  const SizedBox(height: 8),
                  Text(
                    warehouse.name,
                    style: Theme.of(context).textTheme.titleMedium?.copyWith(
                      color: AppColors.primary,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 32),
                  
                  // Capacity Overview Card
                  Container(
                    padding: const EdgeInsets.all(24),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(24),
                      boxShadow: [
                        BoxShadow(
                          color: Colors.black.withOpacity(0.05),
                          blurRadius: 20,
                          offset: const Offset(0, 10),
                        ),
                      ],
                    ),
                    child: Column(
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(
                              'Storage Capacity',
                              style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.bold),
                            ),
                            IconButton(
                              icon: const Icon(Icons.edit, color: AppColors.primary),
                              onPressed: () => _showUpdateCapacityDialog(context, warehouse.availableCapacity),
                            ),
                          ],
                        ),
                        const SizedBox(height: 24),
                        
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceAround,
                          children: [
                            _buildStatCircle(
                              context,
                              title: 'Total',
                              value: '${warehouse.totalCapacity}T',
                              color: Colors.blue,
                            ),
                            _buildStatCircle(
                              context,
                              title: 'Used',
                              value: '${warehouse.totalCapacity - warehouse.availableCapacity}T',
                              color: AppColors.accent,
                            ),
                            _buildStatCircle(
                              context,
                              title: 'Available',
                              value: '${warehouse.availableCapacity}T',
                              color: warehouse.availableCapacity > 0 ? AppColors.success : AppColors.error,
                            ),
                          ],
                        ),
                        
                        const SizedBox(height: 24),
                        LinearProgressIndicator(
                          value: warehouse.capacityPercentage,
                          minHeight: 12,
                          backgroundColor: Colors.grey.shade200,
                          color: warehouse.availableCapacity > 0 ? AppColors.primary : AppColors.error,
                          borderRadius: BorderRadius.circular(6),
                        ),
                      ],
                    ),
                  ),
                  
                  const SizedBox(height: 32),
                  Text(
                    'Quick Actions',
                    style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 16),
                  
                  Row(
                    children: [
                      Expanded(
                        child: _buildActionCard(
                          context,
                          title: 'Pending Requests',
                          icon: Icons.assignment,
                          color: AppColors.pending,
                          onTap: () {}, // Handled by bottom nav usually, or direct nav
                        ),
                      ),
                      const SizedBox(width: 16),
                      Expanded(
                        child: _buildActionCard(
                          context,
                          title: 'Check-In Today',
                          icon: Icons.login,
                          color: AppColors.checkedIn,
                          onTap: () {},
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  Widget _buildStatCircle(BuildContext context, {required String title, required String value, required Color color}) {
    return Column(
      children: [
        Container(
          width: 80,
          height: 80,
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            border: Border.all(color: color, width: 3),
          ),
          alignment: Alignment.center,
          child: Text(
            value,
            style: TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.bold,
              color: color,
            ),
          ),
        ),
        const SizedBox(height: 8),
        Text(title, style: Theme.of(context).textTheme.bodySmall),
      ],
    );
  }

  Widget _buildActionCard(BuildContext context, {required String title, required IconData icon, required Color color, required VoidCallback onTap}) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: color.withOpacity(0.1),
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: color.withOpacity(0.3)),
        ),
        child: Column(
          children: [
            Icon(icon, size: 32, color: color),
            const SizedBox(height: 12),
            Text(
              title,
              textAlign: TextAlign.center,
              style: TextStyle(fontWeight: FontWeight.bold, color: color),
            ),
          ],
        ),
      ),
    );
  }
}
