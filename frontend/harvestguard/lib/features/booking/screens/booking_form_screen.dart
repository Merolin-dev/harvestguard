import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/utils/validators.dart';
import '../../../core/widgets/custom_button.dart';
import '../../../core/widgets/custom_text_field.dart';
import '../../../core/widgets/popup_message.dart';
import '../../warehouse/models/warehouse_model.dart';
import '../providers/booking_provider.dart';

class BookingFormScreen extends StatefulWidget {
  final WarehouseModel warehouse;

  const BookingFormScreen({Key? key, required this.warehouse}) : super(key: key);

  @override
  State<BookingFormScreen> createState() => _BookingFormScreenState();
}

class _BookingFormScreenState extends State<BookingFormScreen> {
  final _formKey = GlobalKey<FormState>();
  final _cropNameController = TextEditingController();
  final _quantityController = TextEditingController();
  
  DateTime _harvestDate = DateTime.now();
  DateTime _storageDate = DateTime.now().add(const Duration(days: 1));

  @override
  void dispose() {
    _cropNameController.dispose();
    _quantityController.dispose();
    super.dispose();
  }

  Future<void> _selectDate(BuildContext context, bool isHarvest) async {
    final initialDate = isHarvest ? _harvestDate : _storageDate;
    final firstDate = isHarvest ? DateTime(2020) : DateTime.now();
    final lastDate = isHarvest ? DateTime.now() : DateTime.now().add(const Duration(days: 90));

    final picked = await showDatePicker(
      context: context,
      initialDate: initialDate,
      firstDate: firstDate,
      lastDate: lastDate,
      builder: (context, child) {
        return Theme(
          data: Theme.of(context).copyWith(
            colorScheme: const ColorScheme.light(
              primary: AppColors.primary,
            ),
          ),
          child: child!,
        );
      },
    );

    if (picked != null) {
      setState(() {
        if (isHarvest) {
          _harvestDate = picked;
          // Ensure storage date is after harvest date
          if (_storageDate.isBefore(_harvestDate)) {
            _storageDate = _harvestDate.add(const Duration(days: 1));
          }
        } else {
          _storageDate = picked;
        }
      });
    }
  }

  void _submitBooking() async {
    if (_formKey.currentState!.validate()) {
      final quantity = double.tryParse(_quantityController.text) ?? 0.0;
      
      if (quantity > widget.warehouse.availableCapacity) {
        PopupMessage.showError(context, 'Requested quantity exceeds available capacity (${widget.warehouse.availableCapacity}T)');
        return;
      }

      FocusScope.of(context).unfocus();
      
      final success = await context.read<BookingProvider>().createBooking(
        warehouseId: widget.warehouse.id,
        cropName: _cropNameController.text.trim(),
        quantity: quantity,
        harvestDate: _harvestDate,
        storageDate: _storageDate,
      );

      if (mounted) {
        if (success) {
          // Success message handled by provider/API usually, but we can show it here
          PopupMessage.showSuccess(context, 'Booking request submitted successfully!');
          Navigator.pop(context); // Go back to detail
          Navigator.pop(context); // Go back to list
        } else {
          final error = context.read<BookingProvider>().error;
          PopupMessage.showError(context, error ?? 'Failed to submit booking');
        }
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final isLoading = context.watch<BookingProvider>().isLoading;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Book Storage'),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24.0),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Warehouse Summary Card
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: AppColors.primaryLight.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: AppColors.primary.withOpacity(0.3)),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.warehouse, color: AppColors.primary, size: 32),
                    const SizedBox(width: 16),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            widget.warehouse.name,
                            style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                          ),
                          const SizedBox(height: 4),
                          Text('Available Space: ${widget.warehouse.availableCapacity} Tonnes'),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 32),
              
              Text('Crop Details', style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.bold)),
              const SizedBox(height: 16),
              
              CustomTextField(
                hintText: 'Crop Name (e.g., Paddy, Wheat, Maize)',
                controller: _cropNameController,
                prefixIcon: Icons.grass,
                validator: Validators.required,
              ),
              const SizedBox(height: 16),
              
              CustomTextField(
                hintText: 'Quantity (in Tonnes)',
                controller: _quantityController,
                keyboardType: const TextInputType.numberWithOptions(decimal: true),
                prefixIcon: Icons.scale,
                validator: (val) {
                  if (val == null || val.isEmpty) return 'Quantity is required';
                  final num = double.tryParse(val);
                  if (num == null || num <= 0) return 'Enter a valid quantity';
                  if (num > widget.warehouse.availableCapacity) return 'Exceeds available capacity';
                  return null;
                },
              ),
              
              const SizedBox(height: 32),
              Text('Timeline', style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.bold)),
              const SizedBox(height: 16),
              
              _buildDateSelector(
                context,
                title: 'Date of Harvest',
                date: _harvestDate,
                icon: Icons.calendar_today,
                onTap: () => _selectDate(context, true),
              ),
              const SizedBox(height: 16),
              
              _buildDateSelector(
                context,
                title: 'Preferred Storage Date',
                date: _storageDate,
                icon: Icons.local_shipping,
                onTap: () => _selectDate(context, false),
              ),
              
              const SizedBox(height: 48),
              
              CustomButton(
                text: 'Submit Request',
                isLoading: isLoading,
                onPressed: _submitBooking,
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildDateSelector(BuildContext context, {required String title, required DateTime date, required IconData icon, required VoidCallback onTap}) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(12),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: Colors.grey.shade300),
        ),
        child: Row(
          children: [
            Icon(icon, color: AppColors.primary),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: TextStyle(color: Colors.grey.shade600, fontSize: 12)),
                  const SizedBox(height: 4),
                  Text(
                    DateFormat('MMM dd, yyyy').format(date),
                    style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                  ),
                ],
              ),
            ),
            const Icon(Icons.edit, color: Colors.grey, size: 20),
          ],
        ),
      ),
    );
  }
}
