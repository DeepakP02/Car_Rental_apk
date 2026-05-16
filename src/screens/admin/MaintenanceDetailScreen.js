import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { CommonStyles } from '../../constants/styles';
import { Colors } from '../../constants/colors';
import Card from '../../components/Card';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/Button';
import Icon from '@expo/vector-icons/MaterialIcons';
import { useMaintenance } from '../../context/MaintenanceContext';
import { useVehicles } from '../../context/VehicleContext';

const MaintenanceDetailScreen = ({ route, navigation }) => {
  const { maintenanceId } = route.params;
  const { getMaintenanceById, updateMaintenance } = useMaintenance();
  const { getVehicleById } = useVehicles();
  const maintenance = getMaintenanceById(maintenanceId);
  const vehicle = maintenance ? getVehicleById(maintenance.vehicleId) : null;

  if (!maintenance) {
    return (
      <View style={CommonStyles.container}>
        <Text style={{ color: Colors.text, textAlign: 'center', marginTop: 20 }}>
          Maintenance record not found
        </Text>
      </View>
    );
  }

  const getReasonLabel = reason => {
    switch (reason) {
      case 'repair':
        return 'Repair';
      case 'accident':
        return 'Accident';
      case 'inspection':
        return 'Inspection';
      default:
        return reason;
    }
  };

  React.useLayoutEffect(() => {
    navigation.setOptions({
      title: vehicle?.name || 'Maintenance Details',
    });
  }, [navigation, vehicle?.name]);

  return (
    <ScrollView style={CommonStyles.container} contentContainerStyle={styles.content}>

      <Card>
        <View style={styles.statusRow}>
          <Text style={CommonStyles.subtitle}>Status</Text>
          <StatusBadge
            status={maintenance.status === 'completed' ? 'available' : 'maintenance'}
          />
        </View>
      </Card>

      <Card>
        <Text style={CommonStyles.subtitle}>Vehicle Information</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Vehicle:</Text>
          <Text style={styles.value}>{vehicle?.name}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Plate Number:</Text>
          <Text style={styles.value}>{vehicle?.plateNumber}</Text>
        </View>
      </Card>

      <Card>
        <Text style={CommonStyles.subtitle}>Service Details</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Reason:</Text>
          <Text style={styles.value}>{getReasonLabel(maintenance.reason)}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Service Date:</Text>
          <Text style={styles.value}>
            {new Date(maintenance.serviceDate).toLocaleDateString()}
          </Text>
        </View>
        {maintenance.expectedReturnDate && (
          <View style={styles.infoRow}>
            <Text style={styles.label}>Expected Return:</Text>
            <Text style={styles.value}>
              {new Date(maintenance.expectedReturnDate).toLocaleDateString()}
            </Text>
          </View>
        )}
        <View style={styles.infoRow}>
          <Text style={styles.label}>Cost:</Text>
          <Text style={styles.value}>${maintenance.cost}</Text>
        </View>
      </Card>

      <Card>
        <Text style={CommonStyles.subtitle}>Description</Text>
        <Text style={styles.description}>{maintenance.description}</Text>
      </Card>

      <Button
        title={maintenance.status === 'completed' ? 'Mark as In Progress' : 'Mark as Completed'}
        onPress={async () => {
          const newStatus = maintenance.status === 'completed' ? 'in_progress' : 'completed';
          try {
            await updateMaintenance(maintenance.id, { ...maintenance, status: newStatus });
            Alert.alert('Success', `Maintenance marked as ${newStatus}`);
          } catch (error) {
            Alert.alert('Error', 'Failed to update maintenance status');
          }
        }}
        style={styles.actionButton}
      />
      <Button
        title="Edit Record"
        onPress={() => {
          navigation.navigate('AddEditMaintenance', { maintenanceId: maintenance.id });
        }}
        type="outline"
        style={styles.actionButton}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: 16,
    paddingBottom: 120,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  placeholder: {
    width: 24,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  label: {
    fontSize: 16,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  value: {
    fontSize: 16,
    color: Colors.text,
    fontWeight: '600',
  },
  description: {
    fontSize: 16,
    color: Colors.text,
    lineHeight: 24,
    marginTop: 8,
  },
  actionButton: {
    marginTop: 16,
  },
});

export default MaintenanceDetailScreen;
