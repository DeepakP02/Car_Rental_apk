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
import CustomerCard from '../../components/CustomerCard';
import Icon from '@expo/vector-icons/MaterialIcons';
import { rentals } from '../../data/dummyData';
import { useCustomers } from '../../context/CustomerContext';

const CustomerListScreen = ({ navigation }) => {
  const { customers, fetchCustomers } = useCustomers();
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [rentalTypeFilter, setRentalTypeFilter] = useState('all'); // all, weekly, monthly
  const [insuranceFilter, setInsuranceFilter] = useState('all'); // all, yes, no

  React.useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      if (fetchCustomers) {
        fetchCustomers();
      }
    });
    return unsubscribe;
  }, [navigation, fetchCustomers]);

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => null,
    });
  }, [navigation]);

  const filteredCustomers = customers.filter(customer => {
    // Search filter
    const matchesSearch =
      (customer.name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
      (customer.phone?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
      (customer.email?.toLowerCase() || '').includes(searchQuery.toLowerCase());

    // Rental type filter (check customer's active rentals)
    const customerRentals = rentals.filter(r => r.customerId === customer.id);
    let matchesRentalType = true;
    if (rentalTypeFilter !== 'all') {
      matchesRentalType = customerRentals.some(r => r.rentalType === rentalTypeFilter);
    }

    // Insurance filter
    let matchesInsurance = true;
    if (insuranceFilter !== 'all') {
      matchesInsurance =
        insuranceFilter === 'yes' ? customer.insurance === true : customer.insurance === false;
    }

    return matchesSearch && matchesRentalType && matchesInsurance;
  });

  const activeRentals = rentals.filter(r => r.status === 'active').length;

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
            placeholder="Search customers..."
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

        {/* Stats Bar */}
        <View style={styles.statsBar}>
          <Text style={styles.statText}>Total Customers: {customers.length}</Text>
          <View style={styles.statDivider} />
          <Text style={styles.statText}>Active Rentals: {activeRentals}</Text>
        </View>

        {/* Customer List */}
        <View style={styles.customerList}>
          {filteredCustomers.map(customer => (
            <CustomerCard
              key={customer.id}
              customer={customer}
              onPress={() => navigation.navigate('CustomerDetail', { customerId: customer.id })}
            />
          ))}
        </View>
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          navigation.navigate('AddEditCustomer', {});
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
              <Text style={styles.modalTitle}>Filter Customers</Text>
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

              {/* Insurance Filter */}
              <View style={styles.filterSection}>
                <Text style={styles.filterSectionTitle}>Insurance</Text>
                <View style={styles.filterOptions}>
                  {['all', 'yes', 'no'].map(insurance => (
                    <TouchableOpacity
                      key={insurance}
                      style={[
                        styles.filterOption,
                        insuranceFilter === insurance && styles.filterOptionActive,
                      ]}
                      onPress={() => setInsuranceFilter(insurance)}>
                      <Text
                        style={[
                          styles.filterOptionText,
                          insuranceFilter === insurance && styles.filterOptionTextActive,
                        ]}>
                        {insurance.charAt(0).toUpperCase() + insurance.slice(1)}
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
                  setInsuranceFilter('all');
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
  headerButtons: {
    flexDirection: 'row',
    gap: 12,
    marginRight: 16,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  filterButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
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
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingVertical: 16,
    marginBottom: 8,
  },
  statText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: 16,
    backgroundColor: Colors.border,
  },
  customerList: {
    gap: 0,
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

export default CustomerListScreen;
