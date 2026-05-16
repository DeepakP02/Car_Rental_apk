import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert } from 'react-native';
import { CommonStyles } from '../../constants/styles';
import { Colors } from '../../constants/colors';
import DarkCard from '../../components/DarkCard';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/Button';
import Icon from '@expo/vector-icons/MaterialIcons';
import { useVehicles } from '../../context/VehicleContext';
import { getImageUrl } from '../../services/api';

const VehicleDetailScreen = ({ route, navigation }) => {
  const { vehicleId } = route.params;
  const { getVehicleById, deleteVehicle } = useVehicles();
  const vehicle = getVehicleById(vehicleId);

  // Refresh when screen comes into focus to get updated data
  React.useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      // Screen is focused, context will provide latest data
    });
    return unsubscribe;
  }, [navigation]);

  React.useLayoutEffect(() => {
    navigation.setOptions({
      title: 'Vehicle Details',
      headerRight: () => (
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => {
            navigation.navigate('AddEditVehicle', { vehicleId: vehicle.id });
          }}>
          <Icon name="edit" size={20} color={Colors.text} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, vehicle]);

  if (!vehicle) {
    return (
      <View style={CommonStyles.container}>
        <Text style={styles.errorText}>Vehicle not found</Text>
      </View>
    );
  }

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

  const getStatusVariant = status => {
    switch (status) {
      case 'available':
        return 'success';
      case 'rented':
        return 'info';
      case 'maintenance':
        return 'warning';
      case 'outOfService':
        return 'danger';
      default:
        return 'info';
    }
  };

  return (
    <ScrollView style={CommonStyles.container} contentContainerStyle={styles.content}>
      {/* Vehicle Overview Card */}
      <DarkCard style={styles.overviewCard}>
        <View style={styles.imageContainer}>
          {vehicle.image ? (
            <Image source={{ uri: getImageUrl(vehicle.image) }} style={styles.vehicleImage} resizeMode="cover" />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Icon name="directions-car" size={64} color={Colors.textTertiary} />
            </View>
          )}
        </View>
        <View style={styles.overviewContent}>
          <View style={styles.nameRow}>
            <Text style={styles.vehicleName}>{vehicle.name}</Text>
            <StatusBadge
              status={getStatusLabel(vehicle.status)}
              variant={getStatusVariant(vehicle.status)}
            />
          </View>
          <Text style={styles.vehicleModel}>
            {vehicle.model} {vehicle.type || 'Sedan'}
          </Text>
        </View>
      </DarkCard>

      {/* Vehicle Information Card */}
      <DarkCard style={styles.infoCard}>
        <View style={styles.cardHeader}>
          <Icon name="directions-car" size={20} color={Colors.text} />
          <Text style={styles.cardTitle}>Vehicle Information</Text>
        </View>
        <View style={styles.infoSection}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Plate Number</Text>
            <Text style={styles.infoValue}>{vehicle.plateNumber}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Year</Text>
            <Text style={styles.infoValue}>{vehicle.model}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Color</Text>
            <Text style={styles.infoValue}>{vehicle.color || 'Silver'}</Text>
          </View>
          {vehicle.type && (
            <>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Type</Text>
                <Text style={styles.infoValue}>{vehicle.type}</Text>
              </View>
            </>
          )}
          {vehicle.dailyPrice && (
            <>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Daily Rate</Text>
                <Text style={styles.infoValue}>${vehicle.dailyPrice}</Text>
              </View>
            </>
          )}
        </View>
      </DarkCard>

      {/* Vehicle Rates Card */}
      <DarkCard style={styles.ratesCard}>
        <View style={styles.ratesSection}>
          <View style={styles.rateRow}>
            <Text style={styles.rateLabel}>Weekly Rate</Text>
            <Text style={styles.rateValue}>${vehicle.weeklyPrice}</Text>
          </View>
          <View style={styles.rateRow}>
            <Text style={styles.rateLabel}>Monthly Rate</Text>
            <Text style={styles.rateValue}>${vehicle.monthlyPrice}</Text>
          </View>
          <View style={styles.rateRow}>
            <Text style={styles.rateLabel}>Security Deposit</Text>
            <Text style={styles.rateValue}>${vehicle.deposit}</Text>
          </View>
        </View>
      </DarkCard>

      {/* Requirements Card */}
      <DarkCard style={styles.requirementsCard}>
        <View style={styles.cardHeader}>
          <View style={styles.shieldIconContainer}>
            <Icon name="shield" size={20} color={Colors.warning} />
          </View>
          <Text style={styles.cardTitle}>Requirements</Text>
        </View>
        <View style={styles.requirementsSection}>
          <View style={styles.requirementRow}>
            <Text style={styles.requirementLabel}>Insurance Required</Text>
            <View style={[styles.yesBadge, { backgroundColor: Colors.success + '15' }]}>
              <Text style={[styles.yesBadgeText, { color: Colors.success }]}>
                {vehicle.insuranceRequired ? 'Yes' : 'No'}
              </Text>
            </View>
          </View>
          <View style={styles.requirementRow}>
            <Text style={styles.requirementLabel}>Valid License</Text>
            <View style={[styles.yesBadge, { backgroundColor: Colors.success + '15' }]}>
              <Text style={[styles.yesBadgeText, { color: Colors.success }]}>Yes</Text>
            </View>
          </View>
          <View style={styles.requirementRow}>
            <Text style={styles.requirementLabel}>Minimum Age</Text>
            <Text style={styles.ageValue}>25 years</Text>
          </View>
        </View>
      </DarkCard>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <Button
          title="View Rental History"
          onPress={() => {
            // View rental history action
          }}
          style={styles.historyButton}
          icon={<Icon name="history" size={18} color={Colors.textInverse} />}
        />
        <Button
          title="Edit Vehicle Details"
          onPress={() => {
            navigation.navigate('AddEditVehicle', { vehicleId: vehicle.id });
          }}
          variant="outline"
          style={styles.editButton}
          icon={<Icon name="edit" size={18} color={Colors.primary} />}
        />
        <Button
          title="Delete Vehicle"
          onPress={() => {
            Alert.alert(
              'Delete Vehicle',
              'Are you sure you want to delete this vehicle?',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete',
                  style: 'destructive',
                  onPress: async () => {
                    try {
                      await deleteVehicle(vehicle.id);
                      navigation.goBack();
                    } catch (e) {
                      Alert.alert('Error', 'Failed to delete vehicle');
                    }
                  }
                }
              ]
            );
          }}
          variant="outline"
          style={[styles.editButton, { borderColor: Colors.danger }]}
          textStyle={{ color: Colors.danger }}
          icon={<Icon name="delete" size={18} color={Colors.danger} />}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: 120,
  },
  headerButton: {
    marginRight: 16,
    padding: 8,
  },
  overviewCard: {
    marginBottom: 16,
    padding: 0,
    overflow: 'hidden',
  },
  imageContainer: {
    width: '100%',
    height: 250,
    backgroundColor: Colors.borderLight,
  },
  vehicleImage: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.borderLight,
  },
  overviewContent: {
    padding: 20,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  vehicleName: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
    flex: 1,
    marginRight: 12,
    letterSpacing: -0.5,
  },
  vehicleModel: {
    fontSize: 16,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  infoCard: {
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 10,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    letterSpacing: -0.3,
  },
  shieldIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.warning + '15',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoSection: {
    marginTop: 4,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
  },
  infoLabel: {
    fontSize: 15,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 15,
    color: Colors.text,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
  },
  ratesCard: {
    marginBottom: 16,
  },
  ratesSection: {
    marginTop: 4,
  },
  rateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
  },
  rateLabel: {
    fontSize: 15,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  rateValue: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: '700',
  },
  requirementsCard: {
    marginBottom: 24,
  },
  requirementsSection: {
    marginTop: 4,
  },
  requirementRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
  },
  requirementLabel: {
    fontSize: 15,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  yesBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  yesBadgeText: {
    fontSize: 13,
    fontWeight: '600',
  },
  ageValue: {
    fontSize: 15,
    color: Colors.text,
    fontWeight: '600',
  },
  actionButtons: {
    gap: 12,
  },
  historyButton: {
    marginBottom: 0,
  },
  editButton: {
    marginBottom: 0,
  },
  errorText: {
    fontSize: 16,
    color: Colors.text,
    textAlign: 'center',
    marginTop: 40,
  },
});

export default VehicleDetailScreen;
