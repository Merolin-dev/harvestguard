import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator, Platform } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useWarehouses } from '../../context/WarehouseContext';
import { WarehouseCard } from '../../components/WarehouseCard';
import { AppColors } from '../../constants/Colors';
import { Ionicons } from '@expo/vector-icons';

export default function WarehouseListScreen() {
  const { district } = useLocalSearchParams<{ district?: string }>();
  
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(district || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);
  
  const { warehouses, isLoading, error, fetchWarehouses } = useWarehouses();
  const router = useRouter();

  useEffect(() => {
    // Sync parameter changes
    if (district) {
      setSelectedDistrict(district);
    }
  }, [district]);

  useEffect(() => {
    fetchData();
  }, [selectedDistrict, availableOnly]);

  const fetchData = () => {
    fetchWarehouses({
      district: selectedDistrict,
      search: searchQuery,
      availableOnly,
    });
  };

  const handleSearchSubmit = () => {
    fetchData();
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    fetchWarehouses({
      district: selectedDistrict,
      search: '',
      availableOnly,
    });
  };

  const handleClearDistrict = () => {
    setSelectedDistrict(null);
    router.setParams({ district: undefined } as any);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.replace('/(farmer)')} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Warehouses</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Filters Area */}
        <View style={styles.filtersContainer}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={20} color="#757575" style={styles.searchIcon} />
            <TextInput
              placeholder="Search warehouses..."
              placeholderTextColor="#9E9E9E"
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearchSubmit}
              style={styles.searchInput}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={handleClearSearch} style={styles.clearSearchBtn}>
                <Ionicons name="close-circle" size={18} color="#757575" />
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.filterBadgesRow}>
            {/* District Badge */}
            <TouchableOpacity
              onPress={() => router.push('/(farmer)/district-select')}
              style={styles.filterBadge}
              activeOpacity={0.8}
            >
              <Ionicons name="location" size={14} color="#FFFFFF" style={styles.badgeIcon} />
              <Text style={styles.badgeText} numberOfLines={1}>
                {selectedDistrict || 'All Districts'}
              </Text>
              {selectedDistrict && (
                <TouchableOpacity onPress={handleClearDistrict} style={styles.badgeCloseBtn}>
                  <Ionicons name="close" size={14} color="#FFFFFF" />
                </TouchableOpacity>
              )}
            </TouchableOpacity>

            {/* Availability Toggle Badge */}
            <TouchableOpacity
              onPress={() => setAvailableOnly(!availableOnly)}
              style={[styles.filterBadge, availableOnly ? styles.activeBadge : null]}
              activeOpacity={0.8}
            >
              <Ionicons
                name={availableOnly ? "checkbox" : "square-outline"}
                size={14}
                color={availableOnly ? AppColors.primary : "#FFFFFF"}
                style={styles.badgeIcon}
              />
              <Text style={[styles.badgeText, availableOnly ? styles.activeBadgeText : null]}>
                Available Only
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* List */}
      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={AppColors.primary} />
          <Text style={styles.infoText}>Loading warehouses...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={48} color={AppColors.error} />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={fetchData} style={styles.retryBtn}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={warehouses}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <WarehouseCard
              warehouse={item}
              onTap={() => router.push(`/(farmer)/warehouse/${item.id}`)}
            />
          )}
          refreshControl={
            <RefreshControl refreshing={false} onRefresh={fetchData} colors={[AppColors.primary]} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="search-outline" size={60} color={AppColors.textSecondary} />
              <Text style={styles.emptyTitle}>No Warehouses Found</Text>
              <Text style={styles.emptySubtitle}>Try adjusting your search query or filters</Text>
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
  header: {
    backgroundColor: AppColors.primary,
    paddingTop: Platform.OS === 'ios' ? 50 : 16,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  filtersContainer: {
    width: '100%',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 48,
    marginBottom: 12,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: AppColors.textPrimary,
  },
  clearSearchBtn: {
    padding: 4,
  },
  filterBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginRight: 10,
    maxWidth: '55%',
  },
  activeBadge: {
    backgroundColor: '#FFFFFF',
  },
  badgeIcon: {
    marginRight: 6,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  activeBadgeText: {
    color: AppColors.primary,
  },
  badgeCloseBtn: {
    marginLeft: 6,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 8,
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 20,
    paddingBottom: 40,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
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
    borderRadius: 8,
    marginTop: 16,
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
