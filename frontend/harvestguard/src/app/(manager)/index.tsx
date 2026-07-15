import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useManager } from '../../context/ManagerContext';
import { AppColors } from '../../constants/Colors';
import { CustomButton } from '../../components/CustomButton';

export default function ManagerHomeScreen() {
  const { user } = useAuth();
  const {
    myWarehouse,
    warehouseBookings,
    isLoading,
    fetchMyWarehouse,
    fetchWarehouseBookings,
    updateCapacity,
  } = useManager();
  const router = useRouter();

  const [refreshing, setRefreshing] = useState(false);
  const [capacityModalVisible, setCapacityModalVisible] = useState(false);
  const [newCapacityInput, setNewCapacityInput] = useState('');
  const [updatingCapacity, setUpdatingCapacity] = useState(false);

  const loadDashboardData = useCallback(async () => {
    const wId = user?.warehouseId;
    if (wId) {
      await Promise.all([
        fetchMyWarehouse(wId),
        fetchWarehouseBookings(wId),
      ]);
    }
  }, [user?.warehouseId]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  const handleOpenCapacityModal = () => {
    if (myWarehouse) {
      setNewCapacityInput(myWarehouse.availableCapacity.toString());
      setCapacityModalVisible(true);
    }
  };

  const handleSaveCapacity = async () => {
    const val = parseFloat(newCapacityInput);
    if (isNaN(val) || val < 0) {
      Alert.alert('Invalid Input', 'Please enter a valid positive number for capacity in Quintals.');
      return;
    }
    if (myWarehouse && val > myWarehouse.totalCapacity) {
      Alert.alert('Capacity Exceeded', `Available capacity cannot exceed total capacity (${myWarehouse.totalCapacity} Qtl).`);
      return;
    }

    if (user?.warehouseId) {
      setUpdatingCapacity(true);
      await updateCapacity(user.warehouseId, val);
      setUpdatingCapacity(false);
      setCapacityModalVisible(false);
      Alert.alert('Success', 'Warehouse available capacity updated.');
    }
  };

  // Calculate stats from bookings
  const pendingCount = warehouseBookings.filter((b) => b.status === 'Pending').length;
  const checkedInCount = warehouseBookings.filter((b) => b.status === 'CheckedIn').length;
  const acceptedCount = warehouseBookings.filter((b) => b.status === 'Accepted').length;

  const totalCap = myWarehouse?.totalCapacity || 1000;
  const availCap = myWarehouse?.availableCapacity ?? totalCap;
  const usedCap = Math.max(0, totalCap - availCap);
  const occupancyRate = Math.round((usedCap / totalCap) * 100) || 0;

  if (isLoading && !myWarehouse && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={AppColors.primary} />
        <Text style={styles.loadingText}>Loading Manager Dashboard...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[AppColors.primary]} />}
      >
        {/* Header Greeting Card */}
        <View style={styles.headerCard}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greetingText}>Welcome, {user?.name || 'Manager'}</Text>
              <Text style={styles.warehouseTitle}>{myWarehouse?.name || 'Assigned Warehouse'}</Text>
            </View>
            <View style={styles.warehouseIconBadge}>
              <Ionicons name="business" size={26} color="#FFFFFF" />
            </View>
          </View>

          <View style={styles.warehouseLocation}>
            <Ionicons name="location" size={16} color="rgba(255,255,255,0.8)" />
            <Text style={styles.locationText}>
              {myWarehouse ? `${myWarehouse.district} District • ${myWarehouse.address}` : 'No warehouse location assigned'}
            </Text>
          </View>
        </View>

        {/* Capacity Overview Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Capacity Overview</Text>
            <TouchableOpacity style={styles.updateCapBtn} onPress={handleOpenCapacityModal}>
              <Ionicons name="create-outline" size={16} color={AppColors.primary} />
              <Text style={styles.updateCapText}>Update</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.capacityCard}>
            <View style={styles.capacityHeaderRow}>
              <Text style={styles.occupancyTitle}>Occupancy Rate</Text>
              <Text style={styles.occupancyPercentage}>{occupancyRate}%</Text>
            </View>

            {/* Progress Bar */}
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${Math.min(100, occupancyRate)}%` },
                  occupancyRate > 85 ? { backgroundColor: AppColors.error } : null,
                ]}
              />
            </View>

            <View style={styles.capacityGrid}>
              <View style={styles.capacityBox}>
                <Text style={styles.capacityLabel}>Total Space</Text>
                <Text style={styles.capacityValue}>{totalCap} <Text style={styles.capacityUnit}>Qtl</Text></Text>
              </View>
              <View style={styles.verticalDivider} />
              <View style={styles.capacityBox}>
                <Text style={styles.capacityLabel}>Used Space</Text>
                <Text style={[styles.capacityValue, { color: AppColors.secondary }]}>
                  {usedCap} <Text style={styles.capacityUnit}>Qtl</Text>
                </Text>
              </View>
              <View style={styles.verticalDivider} />
              <View style={styles.capacityBox}>
                <Text style={styles.capacityLabel}>Available Space</Text>
                <Text style={[styles.capacityValue, { color: AppColors.primary }]}>
                  {availCap} <Text style={styles.capacityUnit}>Qtl</Text>
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Quick Stats Grid */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Live Activity Summary</Text>
          <View style={styles.statsGrid}>
            <TouchableOpacity
              style={styles.statCard}
              activeOpacity={0.8}
              onPress={() => router.push('/(manager)/bookings')}
            >
              <View style={[styles.statIconContainer, { backgroundColor: '#FFF8E1' }]}>
                <Ionicons name="time" size={24} color="#FFA000" />
              </View>
              <Text style={styles.statNumber}>{pendingCount}</Text>
              <Text style={styles.statLabel}>Pending Action</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.statCard}
              activeOpacity={0.8}
              onPress={() => router.push('/(manager)/bookings')}
            >
              <View style={[styles.statIconContainer, { backgroundColor: '#E8F5E9' }]}>
                <Ionicons name="checkmark-circle" size={24} color={AppColors.primary} />
              </View>
              <Text style={styles.statNumber}>{acceptedCount}</Text>
              <Text style={styles.statLabel}>Ready for Check-in</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.statCard}
              activeOpacity={0.8}
              onPress={() => router.push('/(manager)/bookings')}
            >
              <View style={[styles.statIconContainer, { backgroundColor: '#E3F2FD' }]}>
                <Ionicons name="cube" size={24} color="#1976D2" />
              </View>
              <Text style={styles.statNumber}>{checkedInCount}</Text>
              <Text style={styles.statLabel}>Stored & Active</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Quick Action Navigation Buttons */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Management Actions</Text>
          <View style={styles.actionButtonsContainer}>
            <TouchableOpacity
              style={styles.quickActionCard}
              activeOpacity={0.8}
              onPress={() => router.push('/(manager)/bookings')}
            >
              <View style={styles.quickActionLeft}>
                <View style={styles.quickActionIcon}>
                  <Ionicons name="list-circle" size={32} color={AppColors.primary} />
                </View>
                <View style={styles.quickActionTextContainer}>
                  <Text style={styles.quickActionTitle}>Review Storage Bookings</Text>
                  <Text style={styles.quickActionSubtitle}>Approve requests, process check-ins & check-outs</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color={AppColors.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionCard}
              activeOpacity={0.8}
              onPress={() => router.push('/(manager)/reports')}
            >
              <View style={styles.quickActionLeft}>
                <View style={styles.quickActionIcon}>
                  <Ionicons name="stats-chart" size={32} color={AppColors.secondary} />
                </View>
                <View style={styles.quickActionTextContainer}>
                  <Text style={styles.quickActionTitle}>Warehouse Analytics & Reports</Text>
                  <Text style={styles.quickActionSubtitle}>View storage trends and capacity utilization charts</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color={AppColors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Capacity Modal */}
      <Modal
        visible={capacityModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setCapacityModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Update Available Space</Text>
            <Text style={styles.modalSubtitle}>
              Enter the currently available storage capacity in Quintals (Qtl). Total capacity is {totalCap} Qtl.
            </Text>

            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                value={newCapacityInput}
                onChangeText={setNewCapacityInput}
                keyboardType="numeric"
                placeholder="Enter available space (Qtl)"
              />
              <Text style={styles.inputUnit}>Qtl</Text>
            </View>

            <View style={styles.modalButtons}>
              <CustomButton
                title="Cancel"
                variant="outline"
                onPress={() => setCapacityModalVisible(false)}
                style={styles.modalCancelBtn}
              />
              <CustomButton
                title="Save Capacity"
                onPress={handleSaveCapacity}
                loading={updatingCapacity}
                style={styles.modalSaveBtn}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: AppColors.background,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: AppColors.textSecondary,
  },
  headerCard: {
    backgroundColor: AppColors.primary,
    paddingVertical: 24,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginBottom: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  greetingText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.85)',
    fontWeight: '500',
    marginBottom: 4,
  },
  warehouseTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  warehouseIconBadge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  warehouseLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  locationText: {
    fontSize: 13,
    color: '#FFFFFF',
    marginLeft: 6,
    fontWeight: '500',
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: AppColors.textPrimary,
    marginBottom: 10,
  },
  updateCapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  updateCapText: {
    fontSize: 13,
    fontWeight: '600',
    color: AppColors.primary,
    marginLeft: 4,
  },
  capacityCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    borderWidth: 1,
    borderColor: AppColors.cardBorder,
  },
  capacityHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  occupancyTitle: {
    fontSize: 14,
    color: AppColors.textSecondary,
    fontWeight: '600',
  },
  occupancyPercentage: {
    fontSize: 18,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  progressBarBg: {
    height: 10,
    backgroundColor: '#F0F0F0',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 18,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: AppColors.primary,
    borderRadius: 5,
  },
  capacityGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F5F5F5',
  },
  capacityBox: {
    flex: 1,
    alignItems: 'center',
  },
  verticalDivider: {
    width: 1,
    height: 32,
    backgroundColor: '#E0E0E0',
  },
  capacityLabel: {
    fontSize: 12,
    color: AppColors.textSecondary,
    marginBottom: 4,
  },
  capacityValue: {
    fontSize: 15,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  capacityUnit: {
    fontSize: 11,
    fontWeight: '500',
    color: AppColors.textSecondary,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 8,
    alignItems: 'center',
    marginHorizontal: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    borderWidth: 1,
    borderColor: AppColors.cardBorder,
  },
  statIconContainer: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: AppColors.textPrimary,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    color: AppColors.textSecondary,
    textAlign: 'center',
    fontWeight: '500',
  },
  actionButtonsContainer: {
    gap: 12,
  },
  quickActionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    borderWidth: 1,
    borderColor: AppColors.cardBorder,
  },
  quickActionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  quickActionIcon: {
    marginRight: 14,
  },
  quickActionTextContainer: {
    flex: 1,
  },
  quickActionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: AppColors.textPrimary,
    marginBottom: 2,
  },
  quickActionSubtitle: {
    fontSize: 12,
    color: AppColors.textSecondary,
    lineHeight: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 22,
    width: '100%',
    maxWidth: 400,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: AppColors.textPrimary,
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 13,
    color: AppColors.textSecondary,
    marginBottom: 18,
    lineHeight: 18,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingHorizontal: 14,
    marginBottom: 22,
  },
  textInput: {
    flex: 1,
    height: 48,
    fontSize: 16,
    color: AppColors.textPrimary,
  },
  inputUnit: {
    fontSize: 15,
    fontWeight: '600',
    color: AppColors.textSecondary,
    marginLeft: 8,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalCancelBtn: {
    flex: 1,
  },
  modalSaveBtn: {
    flex: 1,
  },
});
