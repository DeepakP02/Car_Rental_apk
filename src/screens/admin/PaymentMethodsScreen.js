import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, Alert } from 'react-native';
import { CommonStyles } from '../../constants/styles';
import { Colors } from '../../constants/colors';
import DarkCard from '../../components/DarkCard';
import Button from '../../components/Button';
import Icon from '@expo/vector-icons/MaterialIcons';
import { settingsAPI } from '../../services/api';

const PaymentMethodsScreen = ({ navigation }) => {
  const [paymentMethods, setPaymentMethods] = useState({
    cash: true,
    creditCard: true,
    bankTransfer: true,
    upi: false,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const data = await settingsAPI.getPaymentMethods();
      if (data) {
        setPaymentMethods(prev => ({ ...prev, ...data }));
      }
    } catch (error) {
      console.error('Error fetching payment methods:', error);
      Alert.alert('Error', 'Failed to load payment methods');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      await settingsAPI.updatePaymentMethods(paymentMethods);
      Alert.alert('Success', 'Payment methods updated successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      console.error('Error saving payment methods:', error);
      Alert.alert('Error', 'Failed to update payment methods');
    } finally {
      setLoading(false);
    }
  };

  const PaymentMethodRow = ({ icon, label, value, onValueChange, iconColor }) => (
    <>
      <View style={styles.paymentRow}>
        <View style={styles.paymentLeft}>
          <View style={[styles.paymentIconContainer, { backgroundColor: iconColor + '15' }]}>
            <Icon name={icon} size={24} color={iconColor} />
          </View>
          <Text style={styles.paymentLabel}>{label}</Text>
        </View>
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{ false: Colors.border, true: Colors.success }}
          thumbColor={Colors.surface}
        />
      </View>
      <View style={styles.divider} />
    </>
  );

  return (
    <ScrollView style={CommonStyles.container} contentContainerStyle={styles.content}>
      <DarkCard>
        <View style={styles.cardHeader}>
          <View style={[styles.iconContainer, { backgroundColor: Colors.success + '15' }]}>
            <Icon name="credit-card" size={24} color={Colors.success} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Payment Methods</Text>
            <Text style={styles.cardSubtitle}>Enable or disable payment options</Text>
          </View>
        </View>

        <View style={styles.paymentMethodsSection}>
          <PaymentMethodRow
            icon="money"
            label="Cash"
            value={paymentMethods.cash}
            onValueChange={value => setPaymentMethods({ ...paymentMethods, cash: value })}
            iconColor={Colors.success}
          />
          <PaymentMethodRow
            icon="credit-card"
            label="Credit Card"
            value={paymentMethods.creditCard}
            onValueChange={value => setPaymentMethods({ ...paymentMethods, creditCard: value })}
            iconColor={Colors.primary}
          />
          <PaymentMethodRow
            icon="account-balance"
            label="Bank Transfer"
            value={paymentMethods.bankTransfer}
            onValueChange={value => setPaymentMethods({ ...paymentMethods, bankTransfer: value })}
            iconColor={Colors.secondary}
          />
          <PaymentMethodRow
            icon="account-balance-wallet"
            label="UPI"
            value={paymentMethods.upi}
            onValueChange={value => setPaymentMethods({ ...paymentMethods, upi: value })}
            iconColor={Colors.warning}
          />
        </View>

        <Button
          title={loading ? 'Saving...' : 'Save Payment Methods'}
          onPress={handleSave}
          style={styles.saveButton}
          disabled={loading}
          icon={!loading && <Icon name="save" size={18} color={Colors.textInverse} />}
        />
      </DarkCard>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    gap: 16,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  cardSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  paymentMethodsSection: {
    marginBottom: 24,
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  paymentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 16,
  },
  paymentIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paymentLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
  },
  saveButton: {
    marginTop: 8,
  },
});

export default PaymentMethodsScreen;
