import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Colors } from '../constants/colors';
import StatusBadge from './StatusBadge';
import { getImageUrl } from '../services/api';

const VehicleCard = ({ vehicle, onPress }) => {
  const getStatusColor = status => {
    switch (status) {
      case 'available':
        return Colors.success;
      case 'rented':
        return Colors.primary;
      case 'maintenance':
        return Colors.warning;
      case 'outOfService':
        return Colors.danger;
      default:
        return Colors.textSecondary;
    }
  };

  const getStatusLabel = status => {
    switch (status) {
      case 'available':
        return 'Available';
      case 'rented':
        return 'Rented';
      case 'maintenance':
        return 'Maintenance';
      case 'outOfService':
        return 'Out of Service';
      default:
        return status;
    }
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.imageContainer}>
        {vehicle.image ? (
          <Image source={{ uri: getImageUrl(vehicle.image) }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={[styles.imagePlaceholder, { backgroundColor: Colors.borderLight }]}>
            <Text style={styles.imagePlaceholderText}>No Image</Text>
          </View>
        )}
      </View>
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text style={styles.name}>{vehicle.name}</Text>
            <Text style={styles.model}>
              {vehicle.model} {vehicle.type || 'Sedan'}
            </Text>
          </View>
          <StatusBadge
            status={getStatusLabel(vehicle.status)}
            variant={
              vehicle.status === 'available'
                ? 'success'
                : vehicle.status === 'rented'
                  ? 'info'
                  : vehicle.status === 'maintenance'
                    ? 'warning'
                    : 'danger'
            }
          />
        </View>
        <View style={styles.pricing}>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Daily:</Text>
            <Text style={styles.priceValue}>${vehicle.dailyPrice}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Weekly:</Text>
            <Text style={styles.priceValue}>${vehicle.weeklyPrice}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  imageContainer: {
    width: '100%',
    height: 200,
    backgroundColor: Colors.borderLight,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholderText: {
    fontSize: 14,
    color: Colors.textTertiary,
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleContainer: {
    flex: 1,
    marginRight: 12,
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  model: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  pricing: {
    flexDirection: 'row',
    gap: 24,
    marginTop: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  priceLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  priceValue: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: '700',
  },
});

export default VehicleCard;
