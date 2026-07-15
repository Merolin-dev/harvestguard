import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator, Platform } from 'react-native';
import { useBookings } from '../../context/BookingContext';
import { BookingModel } from '../../types';
import { AppColors } from '../../constants/Colors';
import { Ionicons } from '@expo/vector-icons';

const TABS = [
  { label: 'All', value: null },
  { label: 'Pending', value: 'Pending' },
  { label: 'Accepted', value: 'Accepted' },
  { label: 'Rejected', value: 'Rejected' },
  { label: 'In Storage', value: 'CheckedIn' },
  { label: 'Completed', value: 'CheckedOut' },
];

export default function BookingHistoryScreen() {
  const [activeTab, setActiveTab] = useState<string | null>(null);
  const { bookings, isLoading, error, fetchFarmerBookings } = useBookings();

  useEffect(() => {
    fetchFarmerBookings(activeTab);
  }, [activeTab]);

  const handleRefresh = () => {
    fetchFarmerBookings(activeTab);
  };

  const getStatusChipColors = (status: BookingModel['status']) => {
    switch (status) {
      case 'Accepted':
        return { bg: '#E8F5E9', text: AppColors.accepted, border: '#A5D6A7' };
      case 'Rejected':
        return { bg: '#FFEBEE', text: AppColors.rejected, border: '#EF9A9A' };
      case 'CheckedIn':
        return { bg: '#E3F2FD', text: AppColors.checkedIn, border: '#90CAF9' };
      case 'CheckedOut':
        return { bg: '#F5F5F5', text: AppColors.checkedOut, border: '#BDBDBD' };
      case 'Cancelled':
        return { bg: '#ECEFF1', text: '#607D8B', border: '#CFD8DC' };
      default:
        return { bg: '#FFF8E1', text: AppColors.pending, border: '#FFE082' };
    }
  };

  const getStatusLabel = (status: BookingModel['status']) => {
    if (status === 'CheckedIn') return 'In Storage';
    if (status === 'CheckedOut') return 'Completed';
    return status;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
  };

  return (
    <View style={styles.container}>
      {/* Horizontal Tabs selector */}
      <View style={styles.tabsWrapper}>
        <FlatList
          data={TABS}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.label}
          contentContainerStyle={styles.tabsScrollContent}
          renderItem={({ item }) => {
            const isActive = activeTab === item.value;
            return (
              <TouchableOpacity
                onPress={() => setActiveTab(item.value)}
                style={[styles.tabButton, isActive ? styles.activeTabButton : null]}
                activeOpacity={0.8}
              >
                <Text style={[styles.tabLabel, isActive ? styles.activeTabLabel : null]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* Bookings List */}
      {isLoading && bookings.length === 0 ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={AppColors.primary} />
        </View>
      ) : error ? (
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={48} color={AppColors.error} />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={handleRefresh} style={styles.retryBtn}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={handleRefresh} colors={[AppColors.primary]} />
          }
          renderItem={({ item }) => {
            const chip = getStatusChipColors(item.status);
            const warehouseName = typeof item.warehouseId === 'object' 
              ? (item.warehouseId as any).name 
              : 'Warehouse Info';

            return (
              <View style={styles.bookingCard}>
                <View style={styles.cardHeader}>
                  <Text style={styles.bookingIdText} numberOfLines={1}>
                    ID: {item.bookingId}
                  </Text>
                  <View style={[styles.statusChip, { backgroundColor: chip.bg, borderColor: chip.border }]}>
                    <Text style={[styles.statusText, { color: chip.text }]}>
                      {getStatusLabel(item.status)}
                    </Text>
                  </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.cardBody}>
                  <View style={styles.cropIconBg}>
                    <Ionicons name="leaf" size={20} color={AppColors.primary} />
                  </View>
                  <View style={styles.cropDetails}>
                    <Text style={styles.cropTitle}>
                      {item.cropName} ({item.quantity} Tonnes)
                    </Text>
                    <Text style={styles.warehouseNameText} numberOfLines={1}>
                      {warehouseName}
                    </Text>
                  </View>
                </View>

                <View style={styles.cardFooter}>
                  <View style={styles.footerCol}>
                    <Text style={styles.footerLabel}>Storage Date</Text>
                    <Text style={styles.footerValue}>{formatDate(item.storageDate)}</Text>
                  </View>
                  <Ionicons name="arrow-forward" size={16} color={AppColors.textSecondary} style={styles.footerArrow} />
                  <View style={[styles.footerCol, { alignItems: 'flex-end' }]}>
                    <Text style={styles.footerLabel}>Booked On</Text>
                    <Text style={styles.footerValue}>{formatDate(item.bookingDate)}</Text>
                  </View>
                </View>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="document-text-outline" size={64} color={AppColors.textSecondary} />
              <Text style={styles.emptyTitle}>No Bookings Found</Text>
              <Text style={styles.emptySubtitle}>Your crop storage records will appear here</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FBF7',
  },
  tabsWrapper: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E8F5E9',
    paddingVertical: 12,
  },
  tabsScrollContent: {
    paddingHorizontal: 16,
  },
  tabButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  activeTabButton: {
    backgroundColor: AppColors.primary,
    borderColor: AppColors.primary,
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: AppColors.textSecondary,
  },
  activeTabLabel: {
    color: '#FFFFFF',
  },
  listContent: {
    padding: 20,
    paddingBottom: 40,
  },
  bookingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F1F8E9',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  bookingIdText: {
    fontSize: 13,
    fontWeight: '700',
    color: AppColors.textSecondary,
    flex: 1,
  },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
  },
  divider: {
    height: 1,
    backgroundColor: '#F5F5F5',
    marginBottom: 12,
  },
  cardBody: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cropIconBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cropDetails: {
    flex: 1,
  },
  cropTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  warehouseNameText: {
    fontSize: 12,
    color: AppColors.textSecondary,
    marginTop: 2,
    fontWeight: '500',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F9FBF7',
    padding: 10,
    borderRadius: 12,
  },
  footerCol: {
    flex: 1,
  },
  footerLabel: {
    fontSize: 10,
    color: AppColors.textSecondary,
    fontWeight: '500',
    marginBottom: 2,
  },
  footerValue: {
    fontSize: 13,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  footerArrow: {
    marginHorizontal: 10,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  errorText: {
    color: AppColors.error,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryBtn: {
    backgroundColor: AppColors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: AppColors.textPrimary,
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: AppColors.textSecondary,
    marginTop: 6,
    textAlign: 'center',
  },
});
