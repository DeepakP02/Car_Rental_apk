import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { CommonStyles } from '../../constants/styles';
import { Colors } from '../../constants/colors';
import DarkCard from '../../components/DarkCard';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Icon from '@expo/vector-icons/MaterialIcons';
import { useCustomers } from '../../context/CustomerContext';
import { useRentals } from '../../context/RentalsContext';

const RecordPaymentScreen = ({ route, navigation }) => {
  const { customerId, rentalId } = route.params || {};
  const { getCustomerById } = useCustomers();
  const { getRentalById, recordPayment } = useRentals();
  const [loading, setLoading] = useState(false);

  const customer = customerId ? getCustomerById(customerId) : null;
  const rental = rentalId ? getRentalById(rentalId) : null;

  const [formData, setFormData] = useState({
    amount: '',
    method: 'cash',
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  useEffect(() => {
    if (rental) {
      setFormData(prev => ({
        ...prev,
        amount: String(rental.remainingAmount || '')
      }));
    }
  }, [rental]);

  const handleSave = async () => {
    if (!formData.amount || isNaN(formData.amount)) {
      alert('Please enter a valid amount');
      return;
    }

    try {
      setLoading(true);
      await recordPayment({
        rentalId: rentalId,
        customerId: customerId,
        amount: parseFloat(formData.amount),
        method: formData.method,
        notes: formData.notes
      });
      alert('Payment recorded successfully');
      navigation.goBack();
    } catch (error) {
      console.error('Payment error:', error);
      alert('Failed to record payment: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={CommonStyles.container} contentContainerStyle={styles.content}>
      <DarkCard>
        <View style={styles.cardHeader}>
          <View style={[styles.iconContainer, { backgroundColor: Colors.success + '15' }]}>
            <Icon name="payment" size={24} color={Colors.success} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Record Payment</Text>
            <Text style={styles.cardSubtitle}>
              {customer ? `For ${customer.name}` : 'Enter payment details'}
            </Text>
          </View>
        </View>

        <View style={styles.formSection}>
          <Input
            label="Amount ($)"
            value={formData.amount}
            onChangeText={text => setFormData({ ...formData, amount: text })}
            placeholder="e.g., 500"
            keyboardType="numeric"
          />
          <Input
            label="Payment Method"
            value={formData.method}
            onChangeText={text => setFormData({ ...formData, method: text })}
            placeholder="credit_card, bank_transfer, or cash"
          />
          <Input
            label="Date"
            value={formData.date}
            onChangeText={text => setFormData({ ...formData, date: text })}
            placeholder="YYYY-MM-DD"
          />
          <Input
            label="Notes"
            value={formData.notes}
            onChangeText={text => setFormData({ ...formData, notes: text })}
            placeholder="Additional notes (optional)"
            multiline
          />
        </View>

        <Button title="Record Payment" onPress={handleSave} loading={loading} />
      </DarkCard>
    </ScrollView>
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

export default RecordPaymentScreen;
