import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {Colors} from '../constants/colors';
import Icon from '@expo/vector-icons/MaterialIcons';

const CustomerCard = ({customer, onPress}) => {
  const formatPhone = phone => {
    // If already formatted, return as is
    if (phone.includes('+') || phone.includes('(')) {
      return phone;
    }
    // Format: 555-0101 -> +1 (555) 010-1XXX (mock format)
    const cleaned = phone.replace(/-/g, '');
    if (cleaned.length >= 7) {
      return `+1 (${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    }
    return phone;
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.avatarContainer}>
        <View style={styles.avatar}>
          <Icon name="person" size={24} color={Colors.primary} />
        </View>
      </View>
      <View style={styles.content}>
        <Text style={styles.name}>{customer.name}</Text>
        <View style={styles.contactRow}>
          <Icon name="phone" size={14} color={Colors.textSecondary} />
          <Text style={styles.phone}>{formatPhone(customer.phone)}</Text>
        </View>
        <View style={styles.metaRow}>
          <Text style={styles.rentalType}>
            Rental: {customer.rentalType.charAt(0).toUpperCase() + customer.rentalType.slice(1)}
          </Text>
          <View style={styles.separator} />
          <Text style={styles.insuranceLabel}>Insurance:</Text>
          <View
            style={[
              styles.insuranceBadge,
              {
                backgroundColor: customer.insurance
                  ? Colors.success + '15'
                  : Colors.textTertiary + '20',
              },
            ]}>
            <Text
              style={[
                styles.insuranceText,
                {
                  color: customer.insurance ? Colors.success : Colors.textSecondary,
                },
              ]}>
              {customer.insurance ? 'Yes' : 'No'}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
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
  avatarContainer: {
    marginRight: 16,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  phone: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  rentalType: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  separator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.textTertiary,
  },
  insuranceLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  insuranceBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  insuranceText: {
    fontSize: 12,
    fontWeight: '600',
  },
});

export default CustomerCard;
