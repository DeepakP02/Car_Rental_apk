import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '../constants/colors';
import StatusBadge from './StatusBadge';
import Icon from '@expo/vector-icons/MaterialIcons';

const RentalCard = ({ rental, customer, vehicle, onPress }) => {
  const getStatusVariant = status => {
    switch (status) {
      case 'paid':
        return 'success';
      case 'due':
        return 'warning';
      case 'overdue':
        return 'danger';
      default:
        return 'info';
    }
  };

  const getStatusLabel = status => {
    switch (status) {
      case 'paid':
        return 'Paid';
      case 'due':
        return 'Due';
      case 'overdue':
        return 'Overdue';
      default:
        return status;
    }
  };

  const isOverdue = rental.paymentStatus === 'overdue';
  const rentalTypeCapitalized =
    rental.rentalType.charAt(0).toUpperCase() + rental.rentalType.slice(1);

  const nextPaymentDate = rental.nextPaymentDate
    ? new Date(rental.nextPaymentDate).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
    : 'N/A';

  return (
    <TouchableOpacity
      style={[
        styles.card,
        isOverdue && {
          backgroundColor: Colors.danger + '08',
          borderColor: Colors.danger,
          borderWidth: 1.5,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}>
      <View style={styles.cardHeader}>
        <View style={styles.customerInfo}>
          {customer && <Text style={styles.customerName}>{customer.name}</Text>}
          {vehicle && (
            <Text style={styles.vehicleName}>
              {vehicle.name} {vehicle.model || ''}
            </Text>
          )}
        </View>
        <StatusBadge
          status={rental.remainingAmount <= 0 ? 'Paid' : getStatusLabel(rental.paymentStatus)}
          variant={rental.remainingAmount <= 0 ? 'success' : getStatusVariant(rental.paymentStatus)}
        />
      </View>
      <View style={styles.cardDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Rental Type:</Text>
          <Text style={styles.detailValue}>{rentalTypeCapitalized}</Text>
        </View>
        <View style={styles.detailRow}>
          <View style={styles.detailLabelRow}>
            <Icon name="calendar-today" size={14} color={Colors.textSecondary} />
            <Text style={styles.detailLabel}>Next Payment:</Text>
          </View>
          <Text style={styles.detailValue}>{nextPaymentDate}</Text>
        </View>
        <View style={styles.detailRow}>
          <View style={styles.detailLabelRow}>
            <Icon name="attach-money" size={14} color={Colors.textSecondary} />
            <Text style={styles.detailLabel}>Amount Due:</Text>
          </View>
          <Text style={[styles.amountValue, { color: Colors.primary }]}>
            ${rental.remainingAmount || 0}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  customerInfo: {
    flex: 1,
    marginRight: 12,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  vehicleName: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  cardDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '600',
  },
  amountValue: {
    fontSize: 16,
    fontWeight: '700',
  },
});

export default RentalCard;
