import React, { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { View, Text, StyleSheet, ScrollView, Alert, Modal, TouchableOpacity, FlatList, TextInput as RNTextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { CommonStyles } from '../../constants/styles';
import { Colors } from '../../constants/colors';
import DarkCard from '../../components/DarkCard';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Icon from '@expo/vector-icons/MaterialIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useDocuments } from '../../context/DocumentsContext';
import { useVehicles } from '../../context/VehicleContext';
import { useRentals } from '../../context/RentalsContext';
import { useCustomers } from '../../context/CustomerContext';

const AddEditRentalScreen = ({ route, navigation }) => {
  const insets = useSafeAreaInsets();
  const { rentalId } = route.params || {};
  const isEdit = !!rentalId;
  const { getRentalById, addRental, updateRental } = useRentals();
  const { customers } = useCustomers();
  const { vehicles } = useVehicles();
  const existingRental = rentalId ? getRentalById(rentalId) : null;
  const { getLatestDocumentByCustomerAndType } = useDocuments();
  const { getVehicleById, getVehicleById: findVehicle } = useVehicles();
  const { getCustomerById: findCustomer } = useCustomers();

  const [loading, setLoading] = useState(false);
  const [customerModalVisible, setCustomerModalVisible] = useState(false);
  const [vehicleModalVisible, setVehicleModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  const [formData, setFormData] = useState({
    customerId: existingRental?.customerId || '',
    vehicleId: existingRental?.vehicleId || '',
    startDate: existingRental?.startDate || new Date().toISOString().split('T')[0],
    endDate: existingRental?.endDate || '',
    rentalType: existingRental?.rentalType || 'weekly',
    totalAmount: existingRental?.totalAmount?.toString() || '',
    depositAmount: existingRental?.depositAmount?.toString() || '',
  });

  const selectedCustomer = formData.customerId ? findCustomer(formData.customerId) : null;
  const selectedVehicle = formData.vehicleId ? findVehicle(formData.vehicleId) : null;

  const handleSave = async () => {
    const customerId = String(formData.customerId).trim();
    const vehicleId = String(formData.vehicleId).trim();

    if (!customerId || !vehicleId || !formData.startDate || !formData.endDate || !formData.totalAmount) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const vehicle = getVehicleById(vehicleId);
    const licenseDoc = getLatestDocumentByCustomerAndType(customerId, 'driver_license');
    const insuranceDoc = getLatestDocumentByCustomerAndType(customerId, 'insurance');

    if (!licenseDoc) {
      Alert.alert('Documents Required', "Customer must have a Driver's License document uploaded.");
      return;
    }
    if (vehicle?.insuranceRequired && !insuranceDoc) {
      Alert.alert('Documents Required', 'This vehicle requires insurance.');
      return;
    }

    try {
      setLoading(true);
      const rentalData = {
        ...formData,
        customerId: parseInt(customerId),
        vehicleId: parseInt(vehicleId),
        totalAmount: parseFloat(formData.totalAmount),
        depositAmount: parseFloat(formData.depositAmount || 0),
        remainingAmount: parseFloat(formData.totalAmount),
        status: 'active',
        paymentStatus: 'due'
      };

      if (isEdit) {
        await updateRental(rentalId, rentalData);
        Alert.alert('Success', 'Rental updated successfully');
      } else {
        await addRental(rentalData);
        Alert.alert('Success', 'Rental created successfully');
      }
      navigation.goBack();
    } catch (error) {
      console.error('Save rental error:', error);
      Alert.alert('Error', 'Failed to save rental: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const renderSelectionModal = (type, visible, setVisible, data, onSelect) => {
    const filtered = data.filter(item => {
      const name = (item.name || '').toLowerCase();
      const model = (item.model || '').toLowerCase();
      const plate = (item.plateNumber || '').toLowerCase();
      const query = searchQuery.toLowerCase();
      return name.includes(query) || model.includes(query) || plate.includes(query);
    });

    return (
      <Modal visible={visible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { paddingBottom: Math.max(insets.bottom, 20) }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select {type}</Text>
              <TouchableOpacity onPress={() => { setVisible(false); setSearchQuery(''); }}>
                <Icon name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>
            <View style={styles.searchBar}>
              <Icon name="search" size={20} color={Colors.textSecondary} />
              <RNTextInput
                style={styles.searchInput}
                placeholder={`Search ${type}...`}
                placeholderTextColor={Colors.textTertiary}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
            <FlatList
              data={filtered}
              keyExtractor={item => String(item.id)}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.selectItem}
                  onPress={() => {
                    onSelect(item);
                    setVisible(false);
                    setSearchQuery('');
                  }}>
                  <View>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <Text style={styles.itemSub}>{item.model || item.phone || item.plateNumber}</Text>
                  </View>
                  <Icon name="chevron-right" size={20} color={Colors.border} />
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={{ flex: 1 }}>
      <ScrollView
        style={CommonStyles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
      <DarkCard>
        <View style={styles.cardHeader}>
          <View style={[styles.iconContainer, { backgroundColor: Colors.primary + '15' }]}>
            <Icon name="receipt" size={24} color={Colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>{isEdit ? 'Edit Rental' : 'Create New Rental'}</Text>
            <Text style={styles.cardSubtitle}>
              {isEdit ? 'Update rental information' : 'Enter rental details'}
            </Text>
          </View>
        </View>

        <View style={styles.formSection}>
          <TouchableOpacity onPress={() => setCustomerModalVisible(true)}>
            <Input
              label="Customer ID"
              value={selectedCustomer ? `${selectedCustomer.name} (${selectedCustomer.id})` : ''}
              placeholder="Select customer"
              editable={false}
              pointerEvents="none"
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setVehicleModalVisible(true)}>
            <Input
              label="Vehicle ID"
              value={selectedVehicle ? `${selectedVehicle.name} (${selectedVehicle.plateNumber})` : ''}
              placeholder="Select vehicle"
              editable={false}
              pointerEvents="none"
            />
          </TouchableOpacity>

          {formData.customerId && formData.vehicleId && (() => {
            const vehicle = getVehicleById(formData.vehicleId);
            const licenseDoc = getLatestDocumentByCustomerAndType(formData.customerId, 'driver_license');
            const insuranceDoc = getLatestDocumentByCustomerAndType(formData.customerId, 'insurance');
            const needsLicense = !licenseDoc;
            const needsInsurance = vehicle?.insuranceRequired && !insuranceDoc;
            if (needsLicense || needsInsurance) {
              return (
                <View style={styles.documentsRequiredBanner}>
                  <Icon name="warning" size={20} color={Colors.warning} />
                  <Text style={styles.documentsRequiredText}>
                    Documents Required: {needsLicense && 'Driver\'s License. '}
                    {needsInsurance && 'Insurance (vehicle requires it).'}
                  </Text>
                </View>
              );
            }
            return null;
          })()}
          <TouchableOpacity onPress={() => setShowStartPicker(true)}>
            <Input
              label="Start Date"
              value={formData.startDate}
              placeholder="YYYY-MM-DD"
              editable={false}
              pointerEvents="none"
            />
          </TouchableOpacity>
          {showStartPicker && (
            <DateTimePicker
              value={formData.startDate ? new Date(formData.startDate) : new Date()}
              mode="date"
              display={Platform.OS === 'ios' ? 'inline' : 'default'}
              onChange={(event, selectedDate) => {
                setShowStartPicker(false);
                if (selectedDate) {
                  setFormData({ ...formData, startDate: selectedDate.toISOString().split('T')[0] });
                }
              }}
            />
          )}

          <TouchableOpacity onPress={() => setShowEndPicker(true)}>
            <Input
              label="End Date"
              value={formData.endDate}
              placeholder="YYYY-MM-DD"
              editable={false}
              pointerEvents="none"
            />
          </TouchableOpacity>
          {showEndPicker && (
            <DateTimePicker
              value={formData.endDate ? new Date(formData.endDate) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)}
              mode="date"
              display={Platform.OS === 'ios' ? 'inline' : 'default'}
              onChange={(event, selectedDate) => {
                setShowEndPicker(false);
                if (selectedDate) {
                  setFormData({ ...formData, endDate: selectedDate.toISOString().split('T')[0] });
                }
              }}
            />
          )}
          <Input
            label="Rental Type"
            value={formData.rentalType}
            onChangeText={text => setFormData({ ...formData, rentalType: text })}
            placeholder="weekly or monthly"
          />
          <Input
            label="Total Amount ($)"
            value={formData.totalAmount}
            onChangeText={text => setFormData({ ...formData, totalAmount: text })}
            placeholder="e.g., 1200"
            keyboardType="numeric"
          />
          <Input
            label="Deposit Amount ($)"
            value={formData.depositAmount}
            onChangeText={text => setFormData({ ...formData, depositAmount: text })}
            placeholder="e.g., 500"
            keyboardType="numeric"
          />
        </View>

        <Button title={isEdit ? 'Update Rental' : 'Create Rental'} onPress={handleSave} loading={loading} />
      </DarkCard>

      {renderSelectionModal('Customer', customerModalVisible, setCustomerModalVisible, customers, (c) => setFormData({ ...formData, customerId: c.id }))}
      {renderSelectionModal('Vehicle', vehicleModalVisible, setVehicleModalVisible, vehicles.filter(v => v.status === 'available' || (isEdit && v.id === formData.vehicleId)), (v) => setFormData({ ...formData, vehicleId: v.id }))}
      </ScrollView>
    </KeyboardAvoidingView>

  );
};

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: 120,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    gap: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  formSection: {
    gap: 16,
    marginBottom: 24,
  },
  documentsRequiredBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    backgroundColor: Colors.warning + '15',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.warning + '40',
    marginBottom: 8,
  },
  documentsRequiredText: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '70%',
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 16,
    height: 44,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    color: Colors.text,
    fontSize: 15,
  },
  selectItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 2,
  },
  itemSub: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
});

export default AddEditRentalScreen;
