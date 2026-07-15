import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WarehouseModel } from '../types';
import { AppColors } from '../constants/Colors';

interface WarehouseCardProps {
  warehouse: WarehouseModel;
  onTap: () => void;
}

export const WarehouseCard: React.FC<WarehouseCardProps> = ({ warehouse, onTap }) => {
  // Capacity calculation
  const total = warehouse.totalCapacity;
  const available = warehouse.availableCapacity;
  const used = total - available;
  const percentage = total > 0 ? used / total : 0;
  
  const isAvailable = available > 0;
  const statusColor = isAvailable ? AppColors.success : AppColors.error;

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={onTap} style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleWrapper}>
          <Ionicons name="business" size={24} color={AppColors.primary} style={styles.headerIcon} />
          <View style={styles.textContainer}>
            <Text style={styles.name} numberOfLines={1}>{warehouse.name}</Text>
            <Text style={styles.district} numberOfLines={1}>
              <Ionicons name="location-sharp" size={12} color={AppColors.primary} /> {warehouse.district}
            </Text>
          </View>
        </View>
        
        {warehouse.distance !== undefined && warehouse.distance !== null && (
          <View style={styles.distanceBadge}>
            <Text style={styles.distanceText}>{warehouse.distance.toFixed(1)} km</Text>
          </View>
        )}
      </View>
      
      <Text style={styles.address} numberOfLines={2}>{warehouse.address}</Text>
      
      <View style={styles.divider} />
      
      <View style={styles.capacitySection}>
        <View style={styles.capacityRow}>
          <Text style={styles.capacityLabel}>Storage Used</Text>
          <Text style={styles.capacityValue}>{used}T / {total}T ({Math.round(percentage * 100)}%)</Text>
        </View>
        
        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={[styles.progressBar, { width: `${percentage * 100}%`, backgroundColor: statusColor }]} />
        </View>
        
        <View style={styles.footerRow}>
          <Text style={[styles.statusText, { color: statusColor }]}>
            <Ionicons name={isAvailable ? "checkmark-circle" : "close-circle"} size={14} color={statusColor} />
            {' '}{isAvailable ? `${available}T Available` : 'Storage Full'}
          </Text>
          <Text style={styles.detailsBtnText}>
            View Details <Ionicons name="arrow-forward" size={12} color={AppColors.primary} />
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#E8F5E9',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  titleWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerIcon: {
    marginRight: 12,
    backgroundColor: '#E8F5E9',
    padding: 10,
    borderRadius: 12,
  },
  textContainer: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  district: {
    fontSize: 13,
    color: AppColors.textSecondary,
    fontWeight: '500',
    marginTop: 2,
  },
  distanceBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    marginLeft: 10,
  },
  distanceText: {
    color: AppColors.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  address: {
    fontSize: 13,
    color: AppColors.textSecondary,
    marginBottom: 14,
    lineHeight: 18,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F8E9',
    marginBottom: 14,
  },
  capacitySection: {
    width: '100%',
  },
  capacityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  capacityLabel: {
    fontSize: 12,
    color: AppColors.textSecondary,
    fontWeight: '500',
  },
  capacityValue: {
    fontSize: 12,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  progressContainer: {
    height: 8,
    backgroundColor: '#F5F5F5',
    borderRadius: 4,
    width: '100%',
    marginBottom: 12,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 13,
    fontWeight: '700',
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailsBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: AppColors.primary,
  },
});
