import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { CommonStyles } from '../../constants/styles';
import { Colors } from '../../constants/colors';
import DarkCard from '../../components/DarkCard';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Icon from '@expo/vector-icons/MaterialIcons';
import { useCustomers } from '../../context/CustomerContext';

const AddEditCustomerScreen = ({ route, navigation }) => {
  const { customerId } = route.params || {};
  const isEdit = !!customerId;
  const { addCustomer, updateCustomer, getCustomerById } = useCustomers();
  const existingCustomer = isEdit ? getCustomerById(customerId) : null;
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    idNumber: '',
    paymentMethod: 'cash',
  });

  React.useEffect(() => {
    if (existingCustomer) {
      setFormData({
        name: existingCustomer.name || '',
        phone: existingCustomer.phone || '',
        email: existingCustomer.email || '',
        address: existingCustomer.address || '',
        idNumber: existingCustomer.idNumber || '',
        paymentMethod: existingCustomer.paymentMethod || 'cash',
      });
    }
  }, [existingCustomer]);

  const handleSave = async () => {
    if (!formData.name || !formData.phone) {
      alert('Please fill in name and phone number');
      return;
    }

    try {
      setLoading(true);
      if (isEdit) {
        await updateCustomer(customerId, formData);
      } else {
        await addCustomer(formData);
      }
      navigation.goBack();
    } catch (error) {
      console.error('Save error:', error);
      alert('Error saving customer: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        style={CommonStyles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
      <DarkCard>
        <View style={styles.cardHeader}>
          <View style={[styles.iconContainer, { backgroundColor: Colors.primary + '15' }]}>
            <Icon name="person" size={24} color={Colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>{isEdit ? 'Edit Customer' : 'Add New Customer'}</Text>
            <Text style={styles.cardSubtitle}>
              {isEdit ? 'Update customer information' : 'Enter customer details'}
            </Text>
          </View>
        </View>

        <View style={styles.formSection}>
          <Input
            label="Full Name"
            value={formData.name}
            onChangeText={text => setFormData({ ...formData, name: text })}
            placeholder="e.g., John Smith"
          />
          <Input
            label="Phone Number"
            value={formData.phone}
            onChangeText={text => setFormData({ ...formData, phone: text })}
            placeholder="e.g., +1 (555) 123-4567"
            keyboardType="phone-pad"
          />
          <Input
            label="Email"
            value={formData.email}
            onChangeText={text => setFormData({ ...formData, email: text })}
            placeholder="e.g., john.smith@email.com"
            keyboardType="email-address"
          />
          <Input
            label="Address"
            value={formData.address}
            onChangeText={text => setFormData({ ...formData, address: text })}
            placeholder="e.g., 123 Main Street, New York, NY 10001"
            multiline
          />
          <Input
            label="ID Number"
            value={formData.idNumber}
            onChangeText={text => setFormData({ ...formData, idNumber: text })}
            placeholder="e.g., DL-123456"
          />
        </View>

        <Button
          title={isEdit ? 'Update Customer' : 'Add Customer'}
          onPress={handleSave}
          loading={loading}
        />
      </DarkCard>
      </ScrollView>
    </View>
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
});

export default AddEditCustomerScreen;
