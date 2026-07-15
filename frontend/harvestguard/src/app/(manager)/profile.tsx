import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useManager } from '../../context/ManagerContext';
import { AppColors } from '../../constants/Colors';
import { CustomButton } from '../../components/CustomButton';

export default function ManagerProfileScreen() {
  const { user, logout } = useAuth();
  const { myWarehouse } = useManager();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to log out of Manager Dashboard?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            setLoggingOut(true);
            await logout();
            // Root _layout routing logic automatically redirects to login
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {/* Header Banner */}
        <View style={styles.headerBanner}>
          <View style={styles.avatarContainer}>
            <Ionicons name="briefcase" size={44} color="#FFFFFF" />
          </View>
          <Text style={styles.userName}>{user?.name || 'Warehouse Manager'}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>Warehouse Manager</Text>
          </View>
        </View>

        {/* Assigned Warehouse Info Card */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionHeader}>Assigned Facility</Text>
          <View style={styles.warehouseCard}>
            <View style={styles.warehouseTop}>
              <View style={styles.wIconBox}>
                <Ionicons name="business" size={24} color={AppColors.primary} />
              </View>
              <View style={styles.wTextBox}>
                <Text style={styles.wName}>{myWarehouse?.name || 'Assigned Warehouse'}</Text>
                <Text style={styles.wDistrict}>
                  {myWarehouse?.district || user?.district || 'Agricultural District'}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.wDetailsRow}>
              <Ionicons name="location-outline" size={16} color={AppColors.textSecondary} />
              <Text style={styles.wDetailsText}>{myWarehouse?.address || 'No specific address assigned'}</Text>
            </View>

            <View style={styles.wDetailsRow}>
              <Ionicons name="call-outline" size={16} color={AppColors.textSecondary} />
              <Text style={styles.wDetailsText}>Helpline: {myWarehouse?.contactNumber || user?.mobile || 'N/A'}</Text>
            </View>

            <View style={styles.wDetailsRow}>
              <Ionicons name="cube-outline" size={16} color={AppColors.textSecondary} />
              <Text style={styles.wDetailsText}>Total Capacity: {myWarehouse?.totalCapacity || 1000} Qtl</Text>
            </View>
          </View>
        </View>

        {/* Manager Personal Info Card */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionHeader}>Personal Information</Text>
          <View style={styles.card}>
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons name="mail-outline" size={20} color={AppColors.primary} />
              </View>
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>Email Address</Text>
                <Text style={styles.infoValue}>{user?.email || 'N/A'}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons name="call-outline" size={20} color={AppColors.primary} />
              </View>
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>Mobile Number</Text>
                <Text style={styles.infoValue}>{user?.mobile || 'N/A'}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons name="key-outline" size={20} color={AppColors.primary} />
              </View>
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>Account Role</Text>
                <Text style={styles.infoValue}>Authorized Manager</Text>
              </View>
            </View>
          </View>
        </View>

        {/* System & Support Section */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionHeader}>System & Diagnostics</Text>
          <View style={styles.card}>
            <TouchableOpacity
              style={styles.actionRow}
              onPress={() => Alert.alert('Support', 'Contact central administration at admin@harvestguard.agri')}
            >
              <Ionicons name="shield-checkmark-outline" size={22} color={AppColors.textPrimary} />
              <Text style={styles.actionText}>Manager Security Guidelines</Text>
              <Ionicons name="chevron-forward" size={20} color={AppColors.textSecondary} />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.actionRow}
              onPress={() => Alert.alert('App Version', 'HarvestGuard Manager Portal v1.0.0 (Expo)')}
            >
              <Ionicons name="information-circle-outline" size={22} color={AppColors.textPrimary} />
              <Text style={styles.actionText}>About System</Text>
              <Ionicons name="chevron-forward" size={20} color={AppColors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Logout Button */}
        <View style={styles.logoutContainer}>
          <CustomButton
            title="Log Out of Manager Portal"
            onPress={handleLogout}
            loading={loggingOut}
            variant="outline"
            style={styles.logoutButton}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: 40,
  },
  headerBanner: {
    backgroundColor: AppColors.primary,
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginBottom: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  avatarContainer: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  userName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  roleBadge: {
    backgroundColor: AppColors.secondary,
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 12,
  },
  roleText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  sectionContainer: {
    marginHorizontal: 16,
    marginBottom: 20,
  },
  sectionHeader: {
    fontSize: 15,
    fontWeight: '700',
    color: AppColors.textPrimary,
    marginBottom: 10,
    marginLeft: 4,
  },
  warehouseCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    borderWidth: 1,
    borderColor: AppColors.cardBorder,
  },
  warehouseTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  wIconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  wTextBox: {
    flex: 1,
  },
  wName: {
    fontSize: 16,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  wDistrict: {
    fontSize: 13,
    color: AppColors.textSecondary,
    marginTop: 2,
  },
  wDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  wDetailsText: {
    fontSize: 13,
    color: AppColors.textPrimary,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    borderWidth: 1,
    borderColor: AppColors.cardBorder,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  infoTextContainer: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: AppColors.textSecondary,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '500',
    color: AppColors.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: '#EEEEEE',
    marginVertical: 4,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  actionText: {
    flex: 1,
    fontSize: 15,
    color: AppColors.textPrimary,
    marginLeft: 14,
    fontWeight: '500',
  },
  logoutContainer: {
    marginHorizontal: 16,
    marginTop: 10,
  },
  logoutButton: {
    borderColor: AppColors.error,
  },
});
