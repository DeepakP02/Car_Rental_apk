import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {Colors} from '../constants/colors';

const StatusBadge = ({status, type = 'vehicle', variant}) => {
  const getStatusConfig = () => {
    // If variant is provided, use it directly
    if (variant) {
      const variantColors = {
        success: Colors.success,
        warning: Colors.warning,
        danger: Colors.danger,
        info: Colors.primary,
      };
      return {
        color: variantColors[variant] || Colors.textSecondary,
        label: status,
      };
    }

    if (type === 'vehicle') {
      switch (status) {
        case 'available':
        case 'Available':
          return {color: Colors.available, label: 'Available'};
        case 'rented':
        case 'Rented':
          return {color: Colors.rented, label: 'Rented'};
        case 'maintenance':
        case 'Maintenance':
          return {color: Colors.maintenance, label: 'Maintenance'};
        case 'outOfService':
        case 'Out of Service':
          return {color: Colors.outOfService, label: 'Out of Service'};
        default:
          return {color: Colors.textSecondary, label: status};
      }
    } else if (type === 'payment') {
      switch (status) {
        case 'paid':
        case 'Paid':
          return {color: Colors.paid, label: 'Paid'};
        case 'due':
        case 'Due':
          return {color: Colors.due, label: 'Due'};
        case 'overdue':
        case 'Overdue':
          return {color: Colors.overdue, label: 'Overdue'};
        default:
          return {color: Colors.textSecondary, label: status};
      }
    }
    return {color: Colors.textSecondary, label: status};
  };

  const config = getStatusConfig();

  return (
    <View style={[styles.badge, {backgroundColor: config.color + '15'}]}>
      <Text style={[styles.text, {color: config.color}]}>{config.label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
});

export default StatusBadge;
