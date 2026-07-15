import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/widgets/popup_message.dart';
import '../../auth/providers/auth_provider.dart';
import '../providers/manager_provider.dart';

class ManagerBookingsScreen extends StatefulWidget {
  const ManagerBookingsScreen({Key? key}) : super(key: key);

  @override
  State<ManagerBookingsScreen> createState() => _ManagerBookingsScreenState();
}

class _ManagerBookingsScreenState extends State<ManagerBookingsScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;
  final List<String> _statuses = ['Pending', 'Accepted', 'CheckedIn'];

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    _tabController.addListener(_handleTabSelection);
    
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _fetchBookings();
    });
  }

  void _handleTabSelection() {
    if (_tabController.indexIsChanging) {
      _fetchBookings();
    }
  }

  void _fetchBookings() {
    final user = context.read<AuthProvider>().user;
    if (user?.warehouseId != null) {
      final status = _statuses[_tabController.index];
      context.read<ManagerProvider>().fetchWarehouseBookings(user!.warehouseId!, status: status);
    }
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  void _updateStatus(String bookingId, String newStatus) async {
    final success = await context.read<ManagerProvider>().updateBookingStatus(bookingId, newStatus);
    if (success && mounted) {
      PopupMessage.showSuccess(context, 'Booking updated to $newStatus');
      _fetchBookings();
      
      // Update warehouse capacity locally if accepting
      if (newStatus == 'Accepted') {
         final user = context.read<AuthProvider>().user;
         if (user?.warehouseId != null) {
            context.read<ManagerProvider>().fetchMyWarehouse(user!.warehouseId!);
         }
      }
    } else if (mounted) {
      final error = context.read<ManagerProvider>().error;
      PopupMessage.showError(context, error ?? 'Update failed');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Manage Bookings'),
        bottom: TabBar(
          controller: _tabController,
          indicatorColor: AppColors.accent,
          tabs: const [
            Tab(text: 'Requests'),
            Tab(text: 'To Check-In'),
            Tab(text: 'In Storage'),
          ],
        ),
      ),
      body: Consumer<ManagerProvider>(
        builder: (context, provider, child) {
          if (provider.isLoading) {
            return const Center(child: CircularProgressIndicator());
          }
          
          if (provider.error != null) {
            return Center(child: Text(provider.error!));
          }
          
          final bookings = provider.warehouseBookings;
          
          if (bookings.isEmpty) {
            return Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(Icons.inbox, size: 64, color: Colors.grey.shade300),
                  const SizedBox(height: 16),
                  Text('No bookings found for this category', style: TextStyle(color: Colors.grey.shade600)),
                ],
              ),
            );
          }
          
          return RefreshIndicator(
            onRefresh: () async => _fetchBookings(),
            child: ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: bookings.length,
              itemBuilder: (context, index) {
                final booking = bookings[index];
                final farmerName = booking.farmer?.name ?? 'Unknown Farmer';
                final mobile = booking.farmer?.mobile ?? '';
                
                return Card(
                  margin: const EdgeInsets.only(bottom: 16),
                  child: Padding(
                    padding: const EdgeInsets.all(16.0),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(
                              booking.bookingId,
                              style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.grey),
                            ),
                            Text(
                              DateFormat('MMM dd, yyyy').format(booking.bookingDate),
                              style: const TextStyle(fontSize: 12),
                            ),
                          ],
                        ),
                        const Divider(),
                        Row(
                          children: [
                            const CircleAvatar(
                              backgroundColor: AppColors.primary,
                              child: Icon(Icons.person, color: Colors.white),
                            ),
                            const SizedBox(width: 16),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(farmerName, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                                  Text(mobile, style: const TextStyle(color: Colors.grey)),
                                ],
                              ),
                            ),
                            IconButton(
                              icon: const Icon(Icons.phone, color: Colors.blue),
                              onPressed: () {}, // TODO: Call farmer
                            ),
                          ],
                        ),
                        const SizedBox(height: 16),
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: Colors.grey.shade100,
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Text('Crop', style: TextStyle(color: Colors.grey, fontSize: 12)),
                                  Text(booking.cropName, style: const TextStyle(fontWeight: FontWeight.bold)),
                                ],
                              ),
                              Column(
                                crossAxisAlignment: CrossAxisAlignment.end,
                                children: [
                                  const Text('Quantity', style: TextStyle(color: Colors.grey, fontSize: 12)),
                                  Text('${booking.quantity} Tonnes', style: const TextStyle(fontWeight: FontWeight.bold)),
                                ],
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 16),
                        Text(
                          'Storage Date: ${DateFormat('MMM dd, yyyy').format(booking.storageDate)}',
                          style: const TextStyle(fontWeight: FontWeight.w500),
                        ),
                        const SizedBox(height: 16),
                        
                        // Action Buttons based on status
                        if (booking.status == 'Pending')
                          Row(
                            children: [
                              Expanded(
                                child: OutlinedButton(
                                  onPressed: () => _updateStatus(booking.id, 'Rejected'),
                                  style: OutlinedButton.styleFrom(foregroundColor: AppColors.error, side: const BorderSide(color: AppColors.error)),
                                  child: const Text('Reject'),
                                ),
                              ),
                              const SizedBox(width: 16),
                              Expanded(
                                child: ElevatedButton(
                                  onPressed: () => _updateStatus(booking.id, 'Accepted'),
                                  style: ElevatedButton.styleFrom(backgroundColor: AppColors.success),
                                  child: const Text('Accept'),
                                ),
                              ),
                            ],
                          )
                        else if (booking.status == 'Accepted')
                          SizedBox(
                            width: double.infinity,
                            child: ElevatedButton(
                              onPressed: () => _updateStatus(booking.id, 'CheckedIn'),
                              style: ElevatedButton.styleFrom(backgroundColor: AppColors.checkedIn),
                              child: const Text('Mark as Checked-In'),
                            ),
                          )
                        else if (booking.status == 'CheckedIn')
                          SizedBox(
                            width: double.infinity,
                            child: ElevatedButton(
                              onPressed: () => _updateStatus(booking.id, 'CheckedOut'),
                              style: ElevatedButton.styleFrom(backgroundColor: AppColors.checkedOut),
                              child: const Text('Process Check-Out'),
                            ),
                          ),
                      ],
                    ),
                  ),
                );
              },
            ),
          );
        },
      ),
    );
  }
}
