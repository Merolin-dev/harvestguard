import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useManager } from '../../context/ManagerContext';
import { BookingModel, UserModel } from '../../types';
import { AppColors } from '../../constants/Colors';
import { CustomButton } from '../../components/CustomButton';

type FilterStatus = 'All' | 'Pending' | 'Accepted' | 'CheckedIn' | 'CheckedOut';

export default function ManagerBookingsScreen() {
  const { user } = useAuth();
  const {
    warehouseBookings,
    isLoading,
    fetchWarehouseBookings,
    updateBookingStatus,
  } = useManager();

  const [activeTab, setActiveTab] = useState<FilterStatus>('Pending');
  const [refreshing, setRefreshing] = useState(false);
  const [actionInProgressId, setActionInProgressId] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    if (user?.warehouseId) {
      await fetchWarehouseBookings(user.warehouseId, activeTab === 'All' ? null : activeTab);
    }
  }, [user?.warehouseId, activeTab]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBookings();
    setRefreshing(false);
  };

  const handleStatusChange = (
    bookingId: string,
    newStatus: 'Accepted' | 'Rejected' | 'CheckedIn' | 'CheckedOut',
    actionName: string
  ) => {
    Alert.alert(
      `Confirm ${actionName}`,
      `Are you sure you want to mark this booking as ${newStatus}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: actionName,
          style: newStatus === 'Rejected' ? 'destructive' : 'default',
          onPress: async () => {
            setActionInProgressId(bookingId);
            const success = await updateBookingStatus(bookingId, newStatus);
            setActionInProgressId(null);
            if (success) {
              Alert.alert('Success', `Booking successfully updated to ${newStatus}`);
              await loadBookings();
            } else {
              Alert.alert('Error', 'Failed to update booking status. Please try again.');
            }
          },
        },
      ]
    );
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'Accepted':
        return { bg: '#E8F5E9', text: AppColors.primary };
      case 'Pending':
        return { bg: '#FFF8E1', text: '#FFA000' };
      case 'CheckedIn':
        return { bg: '#E3F2FD', text: '#1976D2' };
      case 'CheckedOut':
        return { bg: '#F5F5F5', text: '#616161' };
      case 'Rejected':
      case 'Cancelled':
        return { bg: '#FFEBEE', text: AppColors.error };
      default:
        return { bg: '#F5F5F5', text: AppColors.textSecondary };
    }
  };

  const renderBookingCard = (booking: BookingModel) => {
    const statusColor = getStatusBadgeColor(booking.status);
    const farmer = typeof booking.farmerId === 'object' ? (booking.farmerId as UserModel) : null;
    const isWorking = actionInProgressId === booking.id;

    return (
      <View key={booking.id} style={styles.card}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.cropName}>{booking.cropName}</Text>
            <Text style={styles.bookingId}>ID: #{booking.bookingId || booking.id.substring(0, 8).toUpperCase()}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor.bg }]}>
            <Text style={[styles.statusText, { color: statusColor.text }]}>{booking.status}</Text>
          </View>
        </View>

        <View style={styles.cardBody}>
          <View style={styles.infoRow}>
            <Ionicons name="person-outline" size={16} color={AppColors.textSecondary} style={styles.infoIcon} />
            <Text style={styles.infoLabel}>Farmer:</Text>
            <Text style={styles.infoValue}>{farmer?.name || 'Farmer Account'}</Text>
          </View>

          {farmer?.mobile ? (
            <View style={styles.infoRow}>
              <Ionicons name="call-outline" size={16} color={AppColors.textSecondary} style={styles.infoIcon} />
              <Text style={styles.infoLabel}>Contact:</Text>
              <Text style={styles.infoValue}>{farmer.mobile}</Text>
            </View>
          ) : null}

          <View style={styles.infoRow}>
            <Ionicons name="scale-outline" size={16} color={AppColors.textSecondary} style={styles.infoIcon} />
            <Text style={styles.infoLabel}>Quantity:</Text>
            <Text style={styles.infoValue}>{booking.quantity} Quintals (Qtl)</Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={16} color={AppColors.textSecondary} style={styles.infoIcon} />
            <Text style={styles.infoLabel}>Storage Date:</Text>
            <Text style={styles.infoValue}>
              {booking.storageDate ? new Date(booking.storageDate).toLocaleDateString() : 'Not set'}
            </Text>
          </View>

          {booking.remarks ? (
            <View style={styles.remarksBox}>
              <Text style={styles.remarksLabel}>Remarks: </Text>
              <Text style={styles.remarksText}>{booking.remarks}</Text>
            </View>
          ) : null}
        </View>

        {/* Status specific actions */}
        {booking.status === 'Pending' && (
          <View style={styles.cardActions}>
            <CustomButton
              title="Reject"
              variant="outline"
              onPress={() => handleStatusChange(booking.id, 'Rejected', 'Reject')}
              loading={isWorking}
              style={[styles.actionBtn, { borderColor: AppColors.error }]}
              textStyle={{ color: AppColors.error }}
            />
            <CustomButton
              title="Accept Booking"
              onPress={() => handleStatusChange(booking.id, 'Accepted', 'Accept')}
              loading={isWorking}
              style={styles.actionBtn}
            />
          </View>
        )}

        {booking.status === 'Accepted' && (
          <View style={styles.cardActionsSingle}>
            <CustomButton
              title="Process Check-In (Receive Crops)"
              onPress={() => handleStatusChange(booking.id, 'CheckedIn', 'Check In')}
              loading={isWorking}
              style={styles.fullWidthBtn}
            />
          </View>
        )}

        {booking.status === 'CheckedIn' && (
          <View style={styles.cardActionsSingle}>
            <CustomButton
              title="Process Check-Out (Release Crops)"
              variant="secondary"
              onPress={() => handleStatusChange(booking.id, 'CheckedOut', 'Check Out')}
              loading={isWorking}
              style={styles.fullWidthBtn}
            />
          </View>
        )}
      </View>
    );
  };

  const tabs: FilterStatus[] = ['Pending', 'Accepted', 'CheckedIn', 'CheckedOut', 'All'];

  return (
    <View style={styles.container}>
      {/* Filter Tabs Bar */}
      <View style={styles.tabBarWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabContainer}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tabButton, activeTab === tab && styles.activeTabButton]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Bookings List */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[AppColors.primary]} />}
      >
        {isLoading && !refreshing && warehouseBookings.length === 0 ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={AppColors.primary} />
            <Text style={styles.loadingText}>Loading bookings...</Text>
          </View>
        ) : warehouseBookings.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="folder-open-outline" size={48} color={AppColors.textSecondary} />
            </View>
            <Text style={styles.emptyTitle}>No {activeTab !== 'All' ? activeTab : ''} Bookings Found</Text>
            <Text style={styles.emptySubtitle}>
              There are currently no bookings with status &apos;{activeTab}&apos;. Pull down to refresh or switch tabs.
            </Text>
          </View>
        ) : (
          warehouseBookings.map(renderBookingCard)
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  tabBarWrapper: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    paddingVertical: 10,
  },
  tabContainer: {
    paddingHorizontal: 16,
    gap: 8,
  },
  tabButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  activeTabButton: {
    backgroundColor: AppColors.primary,
    borderColor: AppColors.primary,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: AppColors.textSecondary,
  },
  activeTabText: {
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  centerContainer: {
    paddingVertical: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: AppColors.textSecondary,
  },
  emptyContainer: {
    paddingVertical: 80,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  emptyIconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: AppColors.textPrimary,
    marginBottom: 6,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: AppColors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    borderWidth: 1,
    borderColor: AppColors.cardBorder,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    paddingBottom: 12,
    marginBottom: 12,
  },
  cropName: {
    fontSize: 18,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  bookingId: {
    fontSize: 12,
    color: AppColors.textSecondary,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  cardBody: {
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoIcon: {
    width: 20,
    marginRight: 4,
  },
  infoLabel: {
    fontSize: 14,
    color: AppColors.textSecondary,
    width: 95,
  },
  infoValue: {
    fontSize: 14,
    color: AppColors.textPrimary,
    fontWeight: '600',
    flex: 1,
  },
  remarksBox: {
    marginTop: 6,
    padding: 10,
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: AppColors.secondary,
  },
  remarksLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: AppColors.textSecondary,
    marginBottom: 2,
  },
  remarksText: {
    fontSize: 13,
    color: AppColors.textPrimary,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  actionBtn: {
    flex: 1,
  },
  cardActionsSingle: {
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  fullWidthBtn: {
    width: '100%',
  },
});
