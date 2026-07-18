import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Platform, KeyboardAvoidingView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useWarehouses } from '../../../context/WarehouseContext';
import { useBookings } from '../../../context/BookingContext';
import { WarehouseModel } from '../../../types';
import { CustomButton } from '../../../components/CustomButton';
import { CustomTextField } from '../../../components/CustomTextField';
import { PopupMessage } from '../../../components/PopupMessage';
import { AppColors } from '../../../constants/Colors';
import { AppStrings, ApiConfig } from '../../../constants/Config';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { apiFetch } from '../../../utils/api';

export default function BookingFormScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { warehouses, nearbyWarehouses } = useWarehouses();
  const { createBooking, isLoading: isSubmitting } = useBookings();
  
  const [warehouse, setWarehouse] = useState<WarehouseModel | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [cropName, setCropName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [harvestDate, setHarvestDate] = useState<Date>(new Date());
  const [storageDate, setStorageDate] = useState<Date>(new Date(Date.now() + 24 * 60 * 60 * 1000));
  
  const [showHarvestPicker, setShowHarvestPicker] = useState(false);
  const [showStoragePicker, setShowStoragePicker] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  
  const router = useRouter();

  useEffect(() => {
    if (!id) return;
    const found = warehouses.find((w) => w.id === id) || nearbyWarehouses.find((w) => w.id === id);
    if (found) {
      setWarehouse(found);
      setIsLoading(false);
    } else {
      fetchWarehouseDetails(id);
    }
  }, [id, warehouses, nearbyWarehouses]);

  const fetchWarehouseDetails = async (warehouseId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiFetch<{ warehouse: WarehouseModel }>(ApiConfig.warehouseDetails(warehouseId));
      if (response.success && response.data) {
        const item = response.data.warehouse || (response.data as any).warehouse || response.data;
        setWarehouse(item);
      } else {
        setError(response.message || 'Warehouse details not found');
      }
    } catch (e: any) {
      setError(e.message || 'Failed to load details');
    } finally {
      setIsLoading(false);
    }
  };

  const handleHarvestDateChange = useCallback((event: DateTimePickerEvent, selectedDate?: Date) => {
    setShowHarvestPicker(Platform.OS === 'ios');
    if (selectedDate) {
      setHarvestDate(selectedDate);
      // Ensure storage date is at least after harvest date
      if (storageDate < selectedDate) {
        setStorageDate(new Date(selectedDate.getTime() + 24 * 60 * 60 * 1000));
      }
    }
  }, [storageDate]);

  const handleStorageDateChange = useCallback((event: DateTimePickerEvent, selectedDate?: Date) => {
    setShowStoragePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setStorageDate(selectedDate);
    }
  }, []);

  const validate = () => {
    const errors: Record<string, string> = {};
    if (!cropName.trim()) {
      errors.cropName = AppStrings.requiredField;
    }
    
    const qtyNum = parseFloat(quantity);
    if (!quantity.trim()) {
      errors.quantity = AppStrings.requiredField;
    } else if (isNaN(qtyNum) || qtyNum <= 0) {
      errors.quantity = 'Enter a valid positive quantity';
    } else if (warehouse && qtyNum > warehouse.availableCapacity) {
      errors.quantity = `Exceeds available capacity (${warehouse.availableCapacity}T)`;
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!warehouse) return;
    if (validate()) {
      const qtyNum = parseFloat(quantity);
      const success = await createBooking({
        warehouseId: warehouse.id,
        cropName: cropName.trim(),
        quantity: qtyNum,
        harvestDate,
        storageDate,
      });

      if (success) {
        PopupMessage.showSuccess('Booking request submitted successfully!', 'Success');
        router.replace('/(farmer)/bookings');
      }
    }
  };

  const formatDateString = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = { month: 'short', day: '2-digit', year: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={AppColors.primary} />
      </View>
    );
  }

  if (error || !warehouse) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="alert-circle-outline" size={48} color={AppColors.error} />
        <Text style={styles.errorText}>{error || 'Warehouse not found'}</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtnHeader}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Book Storage</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Warehouse Summary Card */}
        <View style={styles.summaryCard}>
          <MaterialCommunityIcons name="warehouse" size={32} color={AppColors.primary} style={styles.summaryIcon} />
          <View style={styles.summaryTextContainer}>
            <Text style={styles.summaryName} numberOfLines={1}>{warehouse.name}</Text>
            <Text style={styles.summaryCapacity}>Available Space: {warehouse.availableCapacity} Tonnes</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Crop Details</Text>

        <CustomTextField
          placeholder="Crop Name (e.g. Paddy, Wheat, Maize)"
          value={cropName}
          onChangeText={(text) => {
            setCropName(text);
            if (fieldErrors.cropName) setFieldErrors({ ...fieldErrors, cropName: '' });
          }}
          prefixIcon="leaf-outline"
          error={fieldErrors.cropName}
        />

        <CustomTextField
          placeholder="Quantity (in Tonnes)"
          value={quantity}
          onChangeText={(text) => {
            setQuantity(text);
            if (fieldErrors.quantity) setFieldErrors({ ...fieldErrors, quantity: '' });
          }}
          keyboardType="numeric"
          prefixIcon="scale-outline"
          error={fieldErrors.quantity}
        />

        <Text style={styles.sectionTitle}>Timeline</Text>

        {/* Date Selector Harvest */}
        <TouchableOpacity
          onPress={() => setShowHarvestPicker(true)}
          style={styles.dateSelector}
          activeOpacity={0.8}
        >
          <Ionicons name="calendar-outline" size={22} color={AppColors.primary} style={styles.dateIcon} />
          <View style={styles.dateTextContainer}>
            <Text style={styles.dateLabel}>Date of Harvest</Text>
            <Text style={styles.dateValue}>{formatDateString(harvestDate)}</Text>
          </View>
          <Ionicons name="create-outline" size={18} color={AppColors.textSecondary} />
        </TouchableOpacity>

        {showHarvestPicker && (
          <DateTimePicker
            value={harvestDate}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            maximumDate={new Date()}
            onChange={handleHarvestDateChange}
          />
        )}

        {/* Date Selector Storage */}
        <TouchableOpacity
          onPress={() => setShowStoragePicker(true)}
          style={styles.dateSelector}
          activeOpacity={0.8}
        >
          <Ionicons name="bus-outline" size={22} color={AppColors.primary} style={styles.dateIcon} />
          <View style={styles.dateTextContainer}>
            <Text style={styles.dateLabel}>Preferred Storage Date</Text>
            <Text style={styles.dateValue}>{formatDateString(storageDate)}</Text>
          </View>
          <Ionicons name="create-outline" size={18} color={AppColors.textSecondary} />
        </TouchableOpacity>

        {showStoragePicker && (
          <DateTimePicker
            value={storageDate}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            minimumDate={harvestDate}
            onChange={handleStorageDateChange}
          />
        )}

        <CustomButton
          text="Submit Request"
          isLoading={isSubmitting}
          onPressed={handleSubmit}
          style={styles.submitBtn}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FBF7',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 50 : 16,
    paddingBottom: 16,
    paddingHorizontal: 20,
    backgroundColor: AppColors.primary,
  },
  backBtnHeader: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    flex: 1,
    textAlign: 'center',
  },
  scrollContent: {
    padding: 24,
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: '#C5E1A5',
    borderRadius: 16,
    padding: 16,
    marginBottom: 32,
  },
  summaryIcon: {
    marginRight: 16,
  },
  summaryTextContainer: {
    flex: 1,
  },
  summaryName: {
    fontSize: 16,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  summaryCapacity: {
    fontSize: 13,
    color: AppColors.textSecondary,
    marginTop: 4,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: AppColors.textPrimary,
    marginBottom: 16,
    marginTop: 8,
  },
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 16,
  },
  dateIcon: {
    marginRight: 16,
  },
  dateTextContainer: {
    flex: 1,
  },
  dateLabel: {
    fontSize: 11,
    color: AppColors.textSecondary,
    fontWeight: '500',
  },
  dateValue: {
    fontSize: 15,
    fontWeight: '700',
    color: AppColors.textPrimary,
    marginTop: 2,
  },
  submitBtn: {
    marginTop: 32,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#F9FBF7',
  },
  errorText: {
    marginTop: 12,
    color: AppColors.error,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 20,
  },
  backBtn: {
    backgroundColor: AppColors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  backBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
