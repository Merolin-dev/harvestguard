import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, ActivityIndicator, Dimensions, Platform } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useWarehouses } from '../../../context/WarehouseContext';
import { WarehouseModel } from '../../../types';
import { CustomButton } from '../../../components/CustomButton';
import { AppColors } from '../../../constants/Colors';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { apiFetch } from '../../../utils/api';
import { ApiConfig } from '../../../constants/Config';

const { width } = Dimensions.get('window');

export default function WarehouseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { warehouses, nearbyWarehouses } = useWarehouses();
  const [warehouse, setWarehouse] = useState<WarehouseModel | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!id) return;
    
    // 1. Try finding in context first
    const found = warehouses.find((w) => w.id === id) || nearbyWarehouses.find((w) => w.id === id);
    if (found) {
      setWarehouse(found);
      setIsLoading(false);
    } else {
      // 2. Fetch from API if not found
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

  const handleCall = () => {
    if (warehouse?.contactNumber) {
      Linking.openURL(`tel:${warehouse.contactNumber}`);
    }
  };

  const handleOpenMap = () => {
    if (warehouse?.latitude && warehouse?.longitude) {
      const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' });
      const latLng = `${warehouse.latitude},${warehouse.longitude}`;
      const label = warehouse.name;
      const url = Platform.select({
        ios: `${scheme}${label}@${latLng}`,
        android: `${scheme}${latLng}(${label})`,
        default: `https://www.google.com/maps/search/?api=1&query=${latLng}`,
      });
      Linking.openURL(url);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={AppColors.primary} />
        <Text style={styles.infoText}>Loading details...</Text>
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

  const total = warehouse.totalCapacity;
  const available = warehouse.availableCapacity;
  const used = total - available;
  const percentage = total > 0 ? used / total : 0;
  
  const isAvailable = available > 0;
  const statusColor = isAvailable ? AppColors.success : AppColors.error;

  return (
    <View style={styles.container}>
      {/* Sliver-like Top Bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerBackBtn}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {warehouse.name}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Banner Representation */}
        <View style={styles.bannerContainer}>
          <MaterialCommunityIcons name="warehouse" size={60} color="#FFFFFF" />
        </View>

        <View style={styles.contentCard}>
          {/* Location Info */}
          <View style={styles.locationSection}>
            <Ionicons name="location-sharp" size={24} color={AppColors.primary} style={styles.sectionIcon} />
            <View style={styles.locationTextContainer}>
              <Text style={styles.districtTitle}>{warehouse.district}</Text>
              <Text style={styles.addressText}>{warehouse.address}</Text>
              {warehouse.distance !== undefined && (
                <View style={styles.distanceBadge}>
                  <Text style={styles.distanceText}>{warehouse.distance.toFixed(1)} km away</Text>
                </View>
              )}
            </View>
            <TouchableOpacity onPress={handleOpenMap} style={styles.mapBtn} activeOpacity={0.7}>
              <Ionicons name="map" size={22} color="#1E88E5" />
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          {/* Capacity Section */}
          <Text style={styles.sectionTitle}>Storage Capacity</Text>
          <View style={styles.capacityCardRow}>
            <View style={[styles.capacityBox, { backgroundColor: '#F5F5F5', borderColor: '#E0E0E0' }]}>
              <View style={styles.boxHeader}>
                <Ionicons name="cube-outline" size={18} color={AppColors.textSecondary} />
                <Text style={styles.boxTitle}>Total</Text>
              </View>
              <Text style={styles.boxValue}>{total} Tonnes</Text>
            </View>

            <View style={[styles.capacityBox, { backgroundColor: isAvailable ? '#E8F5E9' : '#FFEBEE', borderColor: isAvailable ? '#A5D6A7' : '#EF9A9A' }]}>
              <View style={styles.boxHeader}>
                <Ionicons
                  name={isAvailable ? "checkmark-circle-outline" : "close-circle-outline"}
                  size={18}
                  color={statusColor}
                />
                <Text style={[styles.boxTitle, { color: statusColor }]}>Available</Text>
              </View>
              <Text style={[styles.boxValue, { color: statusColor }]}>{available} Tonnes</Text>
            </View>
          </View>

          {/* Progress Bar */}
          <View style={styles.progressContainer}>
            <View style={[styles.progressBar, { width: `${percentage * 100}%`, backgroundColor: statusColor }]} />
          </View>
          <Text style={styles.capacityPercentText}>
            Warehouse is {Math.round(percentage * 100)}% occupied
          </Text>

          <View style={styles.divider} />

          {/* Facilities */}
          <Text style={styles.sectionTitle}>Facilities & Amenities</Text>
          <View style={styles.facilitiesWrap}>
            {warehouse.facilities.length > 0 ? (
              warehouse.facilities.map((facility, index) => (
                <View key={index} style={styles.facilityChip}>
                  <Ionicons name="checkmark" size={14} color={AppColors.primary} style={styles.chipIcon} />
                  <Text style={styles.chipText}>{facility}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.smallInfoText}>No facilities listed.</Text>
            )}
          </View>

          <View style={styles.divider} />

          {/* Contact */}
          <Text style={styles.sectionTitle}>Contact Information</Text>
          <View style={styles.contactRow}>
            <View style={styles.contactIconBg}>
              <Ionicons name="call" size={20} color={AppColors.primary} />
            </View>
            <View style={styles.contactTextContainer}>
              <Text style={styles.contactValue}>{warehouse.contactNumber}</Text>
              <Text style={styles.contactLabel}>Manager: {warehouse.managerName || 'Not specified'}</Text>
            </View>
            <TouchableOpacity onPress={handleCall} style={styles.callBtn} activeOpacity={0.7}>
              <Ionicons name="call-sharp" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Booking Float Button */}
      <View style={styles.bottomBar}>
        <CustomButton
          text={isAvailable ? "Book Storage Space" : "Storage Space Full"}
          onPressed={isAvailable ? () => router.push(`/(farmer)/book/${warehouse.id}`) : null}
          style={styles.bookBtn}
        />
      </View>
    </View>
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
  headerBackBtn: {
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
    marginHorizontal: 16,
  },
  scrollContent: {
    paddingBottom: 100, // Padding for floating button
  },
  bannerContainer: {
    height: 160,
    backgroundColor: AppColors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginTop: -20,
    padding: 24,
    minHeight: 400,
  },
  locationSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  sectionIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  locationTextContainer: {
    flex: 1,
  },
  districtTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  addressText: {
    fontSize: 14,
    color: AppColors.textSecondary,
    marginTop: 4,
    lineHeight: 20,
  },
  distanceBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  distanceText: {
    color: AppColors.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  mapBtn: {
    backgroundColor: '#E3F2FD',
    padding: 10,
    borderRadius: 12,
    marginLeft: 12,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F8E9',
    marginVertical: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: AppColors.textPrimary,
    marginBottom: 16,
  },
  capacityCardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  capacityBox: {
    width: '48%',
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
  },
  boxHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  boxTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: AppColors.textSecondary,
    marginLeft: 6,
  },
  boxValue: {
    fontSize: 16,
    fontWeight: '800',
    color: AppColors.textPrimary,
  },
  progressContainer: {
    height: 10,
    backgroundColor: '#F5F5F5',
    borderRadius: 5,
    width: '100%',
    marginBottom: 10,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 5,
  },
  capacityPercentText: {
    fontSize: 12,
    color: AppColors.textSecondary,
    fontWeight: '500',
    textAlign: 'right',
  },
  facilitiesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  facilityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F8E9',
    borderWidth: 1,
    borderColor: '#C5E1A5',
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: 8,
    marginBottom: 8,
  },
  chipIcon: {
    marginRight: 6,
  },
  chipText: {
    fontSize: 13,
    color: AppColors.primaryDark,
    fontWeight: '600',
  },
  smallInfoText: {
    color: AppColors.textSecondary,
    fontSize: 14,
    fontStyle: 'italic',
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    padding: 14,
    borderRadius: 16,
  },
  contactIconBg: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  contactTextContainer: {
    flex: 1,
  },
  contactValue: {
    fontSize: 15,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  contactLabel: {
    fontSize: 12,
    color: AppColors.textSecondary,
    marginTop: 2,
    fontWeight: '500',
  },
  callBtn: {
    backgroundColor: AppColors.primary,
    padding: 10,
    borderRadius: 12,
    marginLeft: 12,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderTopWidth: 1,
    borderTopColor: '#E8F5E9',
  },
  bookBtn: {
    width: '100%',
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#F9FBF7',
  },
  infoText: {
    marginTop: 12,
    color: AppColors.textSecondary,
    fontSize: 14,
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
