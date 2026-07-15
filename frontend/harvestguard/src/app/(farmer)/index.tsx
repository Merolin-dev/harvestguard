import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator, FlatList, Platform, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { useWarehouses } from '../../context/WarehouseContext';
import { WarehouseCard } from '../../components/WarehouseCard';
import { AppColors } from '../../constants/Colors';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function FarmerHomeScreen() {
  const { user, logout } = useAuth();
  const { nearbyWarehouses, isLoading, error, fetchNearbyWarehouses } = useWarehouses();
  const router = useRouter();

  useEffect(() => {
    fetchNearbyWarehouses();
  }, []);

  const handleRefresh = async () => {
    await fetchNearbyWarehouses();
  };

  const handleDistrictPress = () => {
    router.push('/(farmer)/district-select');
  };

  const firstName = user?.name ? user.name.split(' ')[0] : 'Farmer';

  return (
    <View style={styles.container}>
      {/* Custom Header for Tab Screen */}
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <Ionicons name="leaf" size={24} color="#FFFFFF" />
          <Text style={styles.headerTitle}>HarvestGuard</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerIconBtn} activeOpacity={0.7}>
            <Ionicons name="notifications-outline" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity onPress={logout} style={styles.headerIconBtn} activeOpacity={0.7}>
            <Ionicons name="log-out-outline" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={false} onRefresh={handleRefresh} colors={[AppColors.primary]} />
        }
      >
        {/* Welcome Section */}
        <View style={styles.welcomeBanner}>
          <Text style={styles.greetingText}>Hello, {firstName}!</Text>
          <Text style={styles.subGreetingText}>Ready to store your harvest securely?</Text>

          {/* Search Trigger */}
          <TouchableOpacity onPress={handleDistrictPress} activeOpacity={0.9} style={styles.searchBar}>
            <Ionicons name="search" size={20} color="#757575" />
            <Text style={styles.searchText}>Search by district...</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActionsContainer}>
          <TouchableOpacity
            onPress={() => router.push('/(farmer)/warehouses')}
            style={styles.actionCard}
            activeOpacity={0.8}
          >
            <View style={[styles.actionIconBg, { backgroundColor: '#E3F2FD' }]}>
              <Ionicons name="storefront" size={24} color="#1E88E5" />
            </View>
            <Text style={styles.actionLabel}>All Warehouses</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard} activeOpacity={0.8}>
            <View style={[styles.actionIconBg, { backgroundColor: '#FFF8E1' }]}>
              <Ionicons name="map" size={24} color="#FFB300" />
            </View>
            <Text style={styles.actionLabel}>Map View</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push('/(farmer)/bookings')}
            style={styles.actionCard}
            activeOpacity={0.8}
          >
            <View style={[styles.actionIconBg, { backgroundColor: '#E8F5E9' }]}>
              <Ionicons name="time" size={24} color={AppColors.primary} />
            </View>
            <Text style={styles.actionLabel}>Recent Bookings</Text>
          </TouchableOpacity>
        </View>

        {/* Nearby Warehouses List */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Nearby Warehouses</Text>
          <TouchableOpacity onPress={() => router.push('/(farmer)/warehouses')} activeOpacity={0.7}>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={AppColors.primary} />
            <Text style={styles.infoText}>Finding warehouses near you...</Text>
          </View>
        ) : error ? (
          <View style={styles.centerContainer}>
            <Ionicons name="warning-outline" size={40} color={AppColors.textSecondary} />
            <Text style={styles.errorText}>Failed to load nearby warehouses</Text>
            <TouchableOpacity onPress={fetchNearbyWarehouses} style={styles.retryBtn} activeOpacity={0.8}>
              <Text style={styles.retryBtnText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        ) : nearbyWarehouses.length === 0 ? (
          <View style={styles.centerContainer}>
            <Ionicons name="location-outline" size={48} color={AppColors.textSecondary} />
            <Text style={styles.infoText}>No nearby warehouses found.</Text>
          </View>
        ) : (
          <View style={styles.listContainer}>
            {nearbyWarehouses.slice(0, 5).map((item) => (
              <WarehouseCard
                key={item.id}
                warehouse={item}
                onTap={() => router.push(`/(farmer)/warehouse/${item.id}`)}
              />
            ))}
          </View>
        )}
      </ScrollView>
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
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    marginLeft: 8,
    letterSpacing: 0.5,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIconBtn: {
    padding: 6,
    marginLeft: 8,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  welcomeBanner: {
    backgroundColor: AppColors.primary,
    paddingHorizontal: 20,
    paddingBottom: 30,
    paddingTop: 10,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  greetingText: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  subGreetingText: {
    fontSize: 14,
    color: '#E8F5E9',
    marginTop: 6,
    fontWeight: '500',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 52,
    marginTop: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  searchText: {
    color: '#757575',
    marginLeft: 12,
    fontSize: 15,
    fontWeight: '500',
  },
  quickActionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginVertical: 24,
  },
  actionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    width: (width - 60) / 3,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F1F8E9',
  },
  actionIconBg: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: AppColors.textPrimary,
    textAlign: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: AppColors.textPrimary,
  },
  seeAllText: {
    fontSize: 14,
    color: AppColors.primary,
    fontWeight: '700',
  },
  listContainer: {
    paddingHorizontal: 20,
  },
  centerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  infoText: {
    marginTop: 12,
    color: AppColors.textSecondary,
    fontSize: 14,
    fontWeight: '500',
  },
  errorText: {
    marginTop: 12,
    color: AppColors.error,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  retryBtn: {
    backgroundColor: AppColors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 16,
  },
  retryBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
