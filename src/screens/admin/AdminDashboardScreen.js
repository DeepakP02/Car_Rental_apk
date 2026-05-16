import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CommonStyles } from '../../constants/styles';
import { Colors } from '../../constants/colors';
import PremiumStatCard from '../../components/PremiumStatCard';
import DarkCard from '../../components/DarkCard';
import StatusBadge from '../../components/StatusBadge';
import Icon from '@expo/vector-icons/MaterialIcons';
import { useRentals } from '../../context/RentalsContext';
import { useVehicles } from '../../context/VehicleContext';
import { useCustomers } from '../../context/CustomerContext';
import { dashboardAPI } from '../../services/api';

const AdminDashboardScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { rentals, loading: rentalsLoading, fetchRentals } = useRentals();
  const { vehicles, loading: vehiclesLoading, fetchVehicles } = useVehicles();
  const { getCustomerById } = useCustomers();
  const { getVehicleById } = useVehicles();

  const [stats, setStats] = React.useState({
    vehicles: 0,
    rentals: 0,
    totalRentalsCount: 0,
    customers: 0,
    revenue: 0,
    todayRevenue: 0,
    weeklyRevenue: 0,
    monthlyRevenue: 0,
    pendingDues: 0
  });
  const [loading, setLoading] = React.useState(true);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await dashboardAPI.getStats();
      if (data && data.stats) {
        setStats(data.stats);
      }
      // Also refresh core data to keep everything in sync
      fetchRentals();
      fetchVehicles();
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchStats();
  }, []);

  const activeRentalsCount = stats.rentals;
  const availableVehiclesCount = stats.vehicles - activeRentalsCount; // Estimation or from stats
  // Filter for UI display components
  const maintenanceVehicles = vehicles.filter(
    v => v.status === 'maintenance' || v.status === 'outOfService',
  );
  const availableVehiclesList = vehicles.filter(v => v.status === 'available');

  const upcomingPayments = rentals
    .filter(r => (r.paymentStatus === 'due' || r.paymentStatus === 'overdue') && r.remainingAmount > 0)
    .sort((a, b) => new Date(a.nextPaymentDate) - new Date(b.nextPaymentDate))
    .slice(0, 3);

  const { todayRevenue, weeklyRevenue, monthlyRevenue } = stats;

  return (
    <View style={[CommonStyles.container, { paddingTop: Math.max(insets.top, 20) }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={fetchStats} />
        }
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Dashboard</Text>
            <Text style={styles.greeting}>Welcome back, Admin</Text>
          </View>
          <View style={styles.dateContainer}>
            <Icon name="calendar-today" size={18} color={Colors.textSecondary} />
            <Text style={styles.date}>
              {new Date().toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })}
            </Text>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statsRow}>
            <PremiumStatCard
              title="Active Rentals"
              value={activeRentalsCount.toString()}
              icon={<Icon name="receipt" size={24} color={Colors.primary} />}
              color={Colors.primary}
              trend={12}
              trendValue={12}
            />
            <PremiumStatCard
              title="Available Vehicles"
              value={availableVehiclesList.length.toString()}
              icon={<Icon name="check-circle" size={24} color={Colors.success} />}
              color={Colors.success}
            />
          </View>
          <View style={styles.statsRow}>
            <PremiumStatCard
              title="In Maintenance"
              value={maintenanceVehicles.length.toString()}
              icon={<Icon name="build" size={24} color={Colors.warning} />}
              color={Colors.warning}
            />
            <PremiumStatCard
              title="Today's Revenue"
              value={`$${todayRevenue.toLocaleString()}`}
              icon={<Icon name="attach-money" size={24} color={Colors.secondary} />}
              color={Colors.secondary}
              trend={8}
              trendValue={8}
            />
          </View>
        </View>

        <View style={styles.quickActionsRow}>
          <TouchableOpacity
            style={styles.quickActionCard}
            onPress={() => navigation.navigate('Maintenance')}>
            <View style={[styles.quickActionIconContainer, { backgroundColor: Colors.warning + '20' }]}>
              <Icon name="build" size={28} color={Colors.warning} />
            </View>
            <Text style={styles.quickActionTitle}>Maintenance</Text>
            <Text style={styles.quickActionSubtitle}>View logs</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickActionCard}
            onPress={() => {
              // Use first rental if available, otherwise use a default
              const firstRental = rentals.length > 0 ? rentals[0] : null;
              navigation.navigate('Agreement', { rentalId: firstRental?.id || '1' });
            }}>
            <View style={[styles.quickActionIconContainer, { backgroundColor: Colors.primary + '15' }]}>
              <Icon name="description" size={28} color={Colors.primary} />
            </View>
            <Text style={styles.quickActionTitle}>Agreement</Text>
            <Text style={styles.quickActionSubtitle}>Create new</Text>
          </TouchableOpacity>
        </View>

        <DarkCard style={styles.revenueCard}>
          <View style={styles.revenueHeader}>
            <View style={styles.revenueIconContainer}>
              <Icon name="trending-up" size={24} color={Colors.secondary} />
            </View>
            <View>
              <Text style={styles.revenueTitle}>Revenue Overview</Text>
              <Text style={styles.revenueSubtitle}>This month's performance</Text>
            </View>
          </View>
          <View style={styles.revenueRow}>
            <View style={styles.revenueItem}>
              <View style={styles.revenueItemHeader}>
                <Icon name="calendar-view-week" size={16} color={Colors.textSecondary} />
                <Text style={styles.revenueLabel}>Weekly</Text>
              </View>
              <View style={styles.revenueValueContainer}>
                <Text 
                  style={[styles.revenueValue, { color: Colors.primary }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit>
                  ${weeklyRevenue.toLocaleString()}
                </Text>
                <View style={styles.revenueTrend}>
                  <Icon name="trending-up" size={14} color={Colors.success} />
                  <Text style={[styles.revenueTrendText, { color: Colors.success }]}>15%</Text>
                </View>
              </View>
            </View>
            <View style={styles.revenueDivider} />
            <View style={styles.revenueItem}>
              <View style={styles.revenueItemHeader}>
                <Icon name="calendar-view-month" size={16} color={Colors.textSecondary} />
                <Text style={styles.revenueLabel}>Monthly</Text>
              </View>
              <View style={styles.revenueValueContainer}>
                <Text 
                  style={[styles.revenueValue, { color: Colors.secondary }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit>
                  ${monthlyRevenue.toLocaleString()}
                </Text>
                <View style={styles.revenueTrend}>
                  <Icon name="trending-up" size={14} color={Colors.success} />
                  <Text style={[styles.revenueTrendText, { color: Colors.success }]}>22%</Text>
                </View>
              </View>
            </View>
          </View>
        </DarkCard>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderLeft}>
              <View style={styles.sectionIconContainer}>
                <Icon name="schedule" size={20} color={Colors.primary} />
              </View>
              <Text style={styles.sectionTitle}>Upcoming Payments</Text>
            </View>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('Rentals', {
                  screen: 'RentalList',
                })
              }
              style={styles.seeAllButton}>
              <Text style={styles.seeAllText}>See All</Text>
              <Icon name="chevron-right" size={20} color={Colors.primary} />
            </TouchableOpacity>
          </View>

          {upcomingPayments.length === 0 ? (
            <DarkCard>
              <View style={styles.emptyState}>
                <Icon name="payment" size={48} color={Colors.textTertiary} />
                <Text style={styles.emptyStateText}>No upcoming payments</Text>
              </View>
            </DarkCard>
          ) : (
            upcomingPayments.map(rental => {
              const customer = getCustomerById(rental.customerId);
              const vehicle = getVehicleById(rental.vehicleId);
              return (
                <TouchableOpacity
                  key={rental.id}
                  onPress={() =>
                    navigation.navigate('Rentals', {
                      screen: 'RentalDetail',
                      params: { rentalId: rental.id },
                    })
                  }>
                  <DarkCard style={styles.paymentCard}>
                    <View style={styles.paymentCardContent}>
                      <View style={styles.paymentLeft}>
                        <View style={styles.paymentIconContainer}>
                          <Icon name="person" size={20} color={Colors.primary} />
                        </View>
                        <View style={styles.paymentInfo}>
                          <Text style={styles.paymentCustomer}>{customer?.name}</Text>
                          <View style={styles.paymentMeta}>
                            <Icon name="directions-car" size={14} color={Colors.textSecondary} />
                            <Text style={styles.paymentMetaText}>
                              {vehicle?.name} • {rental.rentalType}
                            </Text>
                          </View>
                          <View style={styles.paymentDateRow}>
                            <Icon name="calendar-today" size={14} color={Colors.textSecondary} />
                            <Text style={styles.paymentDate}>
                              Due: {new Date(rental.nextPaymentDate).toLocaleDateString()}
                            </Text>
                          </View>
                        </View>
                      </View>
                      <View style={styles.paymentRight}>
                        <Text style={styles.paymentAmount}>${rental.remainingAmount}</Text>
                        <StatusBadge status={rental.paymentStatus} type="payment" />
                      </View>
                    </View>
                  </DarkCard>
                </TouchableOpacity>
              );
            })
          )}
        </View>
      </ScrollView>
    </View >
  );
};

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: 120,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.text,
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  greeting: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
    textTransform: 'none',
    letterSpacing: 0.5,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  date: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  statsContainer: {
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    marginBottom: 12,
    marginHorizontal: -6,
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  quickActionCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  quickActionIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  quickActionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  quickActionSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  revenueCard: {
    marginBottom: 24,
  },
  revenueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  revenueIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: Colors.secondary + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  revenueTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  revenueSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  revenueRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  revenueItem: {
    flex: 1,
    alignItems: 'center',
  },
  revenueItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  revenueLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  revenueValueContainer: {
    alignItems: 'center',
  },
  revenueValue: {
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -1,
    marginBottom: 4,
  },
  revenueTrend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  revenueTrendText: {
    fontSize: 12,
    fontWeight: '600',
  },
  revenueDivider: {
    width: 1,
    backgroundColor: Colors.border,
    marginHorizontal: 16,
  },
  section: {
    marginTop: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.primary + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    letterSpacing: -0.3,
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  seeAllText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
    marginRight: 4,
  },
  paymentCard: {
    marginTop: 12,
  },
  paymentCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  paymentLeft: {
    flexDirection: 'row',
    flex: 1,
  },
  paymentIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.primary + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentCustomer: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 6,
  },
  paymentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  paymentMetaText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  paymentDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  paymentDate: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  paymentRight: {
    alignItems: 'flex-end',
    marginLeft: 12,
  },
  paymentAmount: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 10,
    letterSpacing: -0.5,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyStateText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 12,
  },
});

export default AdminDashboardScreen;
