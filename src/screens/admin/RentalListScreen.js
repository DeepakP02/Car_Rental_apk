import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
} from 'react-native';
import { CommonStyles } from '../../constants/styles';
import { Colors } from '../../constants/colors';
import RentalCard from '../../components/RentalCard';
import Icon from '@expo/vector-icons/MaterialIcons';
import { useRentals } from '../../context/RentalsContext';
import { useCustomers } from '../../context/CustomerContext';
import { useVehicles } from '../../context/VehicleContext';

const RentalListScreen = ({ navigation }) => {
  const { rentals } = useRentals();
  const { getCustomerById } = useCustomers();
  const { getVehicleById } = useVehicles();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all'); // all, due, overdue
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [rentalTypeFilter, setRentalTypeFilter] = useState('all'); // all, weekly, monthly

  // Note: For recent payments, we'd ideally use a PaymentsContext. 
  // For now, let's derive it or keep it empty if not available.
  const recentPayments = []; // Placeholder or derived from rentals if payments are included

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => navigation.navigate('QRBooking')}>
          <Icon name="qr-code-scanner" size={24} color={Colors.primary} />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  // Filter rentals based on active filter
  const filteredRentals = rentals.filter(rental => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'due') return rental.paymentStatus === 'due' && rental.remainingAmount > 0;
    if (activeFilter === 'paid') return rental.paymentStatus === 'paid' || rental.remainingAmount <= 0;
    if (activeFilter === 'overdue') return rental.paymentStatus === 'overdue';
    return true;
  });

  // Filter by search query and rental type
  const searchFilteredRentals = filteredRentals.filter(rental => {
    // Search filter
    if (searchQuery) {
      const customer = getCustomerById(rental.customerId);
      const vehicle = getVehicleById(rental.vehicleId);
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch =
        customer?.name.toLowerCase().includes(searchLower) ||
        vehicle?.name.toLowerCase().includes(searchLower);
      if (!matchesSearch) return false;
    }

    // Rental type filter
    if (rentalTypeFilter !== 'all' && rental.rentalType !== rentalTypeFilter) {
      return false;
    }

    return true;
  });

  // Calculate statistics
  const paidCount = rentals.filter(r => r.paymentStatus === 'paid' || r.remainingAmount <= 0).length;
  const dueCount = rentals.filter(r => r.paymentStatus === 'due' && r.remainingAmount > 0).length;
  const overdueCount = rentals.filter(r => r.paymentStatus === 'overdue' && r.remainingAmount > 0).length;

  // Get recent payments (last 3) - Handled above with placeholder for now

  const formatPaymentMethod = method => {
    switch (method) {
      case 'credit_card':
        return 'Credit Card';
      case 'bank_transfer':
        return 'Bank Transfer';
      case 'cash':
        return 'Cash';
      default:
        return method;
    }
  };

  return (
    <View style={CommonStyles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Icon name="search" size={20} color={Colors.textSecondary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search rentals..."
            placeholderTextColor={Colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <TouchableOpacity
            style={styles.searchFilterButton}
            onPress={() => setShowFilterModal(true)}>
            <Icon name="tune" size={20} color={Colors.text} />
          </TouchableOpacity>
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterTabs}>
          <TouchableOpacity
            style={[styles.filterTab, activeFilter === 'all' && styles.filterTabActive]}
            onPress={() => setActiveFilter('all')}>
            <Text
              style={[
                styles.filterTabText,
                activeFilter === 'all' && styles.filterTabTextActive,
              ]}>
              All ({rentals.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterTab, activeFilter === 'due' && styles.filterTabActive]}
            onPress={() => setActiveFilter('due')}>
            <Text
              style={[
                styles.filterTabText,
                activeFilter === 'due' && styles.filterTabTextActive,
              ]}>
              Due ({dueCount})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterTab, activeFilter === 'overdue' && styles.filterTabActive]}
            onPress={() => setActiveFilter('overdue')}>
            <Text
              style={[
                styles.filterTabText,
                activeFilter === 'overdue' && styles.filterTabTextActive,
              ]}>
              Overdue ({overdueCount})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Summary Statistics */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: Colors.success }]}>{paidCount}</Text>
            <Text style={styles.statLabel}>Paid</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: Colors.danger }]}>{dueCount}</Text>
            <Text style={styles.statLabel}>Due</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: Colors.danger }]}>{overdueCount}</Text>
            <Text style={styles.statLabel}>Overdue</Text>
          </View>
        </View>

        {/* All Rentals Section */}
        <Text style={styles.sectionTitle}>All Rentals</Text>

        {/* Rental Cards */}
        <View style={styles.rentalList}>
          {searchFilteredRentals.map(rental => {
            let customer = getCustomerById(rental.customerId);
            let vehicle = getVehicleById(rental.vehicleId);

            // FALLBACK: If context doesn't have the object yet, try to create a stub from rental join data
            if (!customer && rental) {
              customer = {
                id: rental.customerId,
                name: rental.customerName || rental.customer_name || rental.customer?.name || 'Loading...',
              };
            }
            if (!vehicle && rental) {
              vehicle = {
                id: rental.vehicleId,
                name: rental.vehicleName || rental.vehicle_name || rental.vehicle?.name || 'Loading...',
                model: rental.vehicleModel || rental.vehicle_model || '',
              };
            }

            return (
              <RentalCard
                key={rental.id}
                rental={rental}
                customer={customer}
                vehicle={vehicle}
                onPress={() => navigation.navigate('RentalDetail', { rentalId: rental.id })}
              />
            );
          })}
        </View>

        {/* Recent Payments Section */}
        {recentPayments.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Recent Payments</Text>
            <View style={styles.paymentsList}>
              {recentPayments.map(payment => {
                const paymentDate = new Date(payment.date).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                });
                return (
                  <View key={payment.id} style={styles.paymentItem}>
                    <View style={styles.paymentInfo}>
                      <Text style={styles.paymentCustomer}>
                        {payment.customer?.name || 'Unknown'}
                      </Text>
                      <Text style={styles.paymentMeta}>
                        {paymentDate} • {formatPaymentMethod(payment.method)}
                      </Text>
                    </View>
                    <Text style={[styles.paymentAmount, { color: Colors.success }]}>
                      ${payment.amount}
                    </Text>
                  </View>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          navigation.navigate('AddEditRental', {});
        }}
        activeOpacity={0.8}>
        <Icon name="add" size={28} color={Colors.textInverse} />
      </TouchableOpacity>

      {/* Filter Modal */}
      <Modal
        visible={showFilterModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowFilterModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter Rentals</Text>
              <TouchableOpacity
                onPress={() => setShowFilterModal(false)}
                style={styles.modalCloseButton}>
                <Icon name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {/* Rental Type Filter */}
              <View style={styles.filterSection}>
                <Text style={styles.filterSectionTitle}>Rental Type</Text>
                <View style={styles.filterOptions}>
                  {['all', 'weekly', 'monthly'].map(type => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.filterOption,
                        rentalTypeFilter === type && styles.filterOptionActive,
                      ]}
                      onPress={() => setRentalTypeFilter(type)}>
                      <Text
                        style={[
                          styles.filterOptionText,
                          rentalTypeFilter === type && styles.filterOptionTextActive,
                        ]}>
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.resetButton}
                onPress={() => {
                  setRentalTypeFilter('all');
                }}>
                <Text style={styles.resetButtonText}>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.applyButton}
                onPress={() => setShowFilterModal(false)}>
                <Text style={styles.applyButtonText}>Apply</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 120,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 16,
    height: 48,
    marginBottom: 20,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: Colors.text,
    fontWeight: '500',
  },
  searchFilterButton: {
    padding: 4,
    marginLeft: 8,
  },
  headerButton: {
    marginRight: 16,
    padding: 8,
  },
  filterButton: {
    marginRight: 16,
    padding: 8,
  },
  filterTabs: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  filterTabActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  filterTabTextActive: {
    color: Colors.textInverse,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 24,
    paddingVertical: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 4,
    letterSpacing: -1,
  },
  statLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  rentalList: {
    marginBottom: 24,
  },
  paymentsList: {
    gap: 0,
  },
  paymentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentCustomer: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  paymentMeta: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  paymentAmount: {
    fontSize: 16,
    fontWeight: '700',
  },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 110,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  modalCloseButton: {
    padding: 4,
  },
  modalBody: {
    padding: 20,
  },
  filterSection: {
    marginBottom: 24,
  },
  filterSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterOptionActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  filterOptionTextActive: {
    color: Colors.textInverse,
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  resetButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  applyButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textInverse,
  },
});

export default RentalListScreen;
