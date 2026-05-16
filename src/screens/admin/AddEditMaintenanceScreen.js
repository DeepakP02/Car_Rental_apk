import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, ActivityIndicator, Modal, TouchableOpacity, FlatList } from 'react-native';
import { CommonStyles } from '../../constants/styles';
import { Colors } from '../../constants/colors';
import DarkCard from '../../components/DarkCard';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Icon from '@expo/vector-icons/MaterialIcons';
import { useMaintenance } from '../../context/MaintenanceContext';
import { useVehicles } from '../../context/VehicleContext';

const AddEditMaintenanceScreen = ({ route, navigation }) => {
  const { maintenanceId } = route.params || {};
  const isEdit = !!maintenanceId;
  const { getMaintenanceById, addMaintenance, updateMaintenance } = useMaintenance();
  const { vehicles } = useVehicles();
  const existingMaintenance = maintenanceId ? getMaintenanceById(maintenanceId) : null;

  const [formData, setFormData] = useState({
    vehicleId: existingMaintenance?.vehicleId?.toString() || '',
    reason: existingMaintenance?.reason || 'repair',
    description: existingMaintenance?.description || '',
    cost: existingMaintenance?.cost?.toString() || '',
    status: existingMaintenance?.status || 'scheduled',
    serviceDate: existingMaintenance?.serviceDate || new Date().toISOString().split('T')[0],
  });

  const [saving, setSaving] = useState(false);
  const [showVehiclePicker, setShowVehiclePicker] = useState(false);
  const [showReasonPicker, setShowReasonPicker] = useState(false);
  const [showStatusPicker, setShowStatusPicker] = useState(false);
  const [selectedVehicleName, setSelectedVehicleName] = useState('Select vehicle');

  React.useEffect(() => {
    if (isEdit && vehicles.length > 0 && formData.vehicleId) {
      const vehicle = vehicles.find(v => v.id.toString() === formData.vehicleId.toString());
      if (vehicle) {
        setSelectedVehicleName(`${vehicle.name} (${vehicle.plateNumber})`);
      }
    }
  }, [isEdit, vehicles, formData.vehicleId]);

  const handleSave = async () => {
    if (!formData.vehicleId || !formData.description) {
      Alert.alert('Error', 'Please enter Vehicle ID and Description');
      return;
    }

    try {
      setSaving(true);
      const maintenanceData = {
        ...formData,
        vehicleId: parseInt(formData.vehicleId),
        cost: parseFloat(formData.cost) || 0,
      };

      if (isEdit) {
        await updateMaintenance(maintenanceId, maintenanceData);
        Alert.alert('Success', 'Maintenance record updated');
      } else {
        await addMaintenance(maintenanceData);
        Alert.alert('Success', 'Maintenance record added');
      }
      navigation.goBack();
    } catch (error) {
      console.error('Error saving maintenance:', error);
      Alert.alert('Error', 'Failed to save maintenance record');
    } finally {
      setSaving(false);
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
            <Icon name="build" size={24} color={Colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>
              {isEdit ? 'Edit Maintenance' : 'Add Maintenance Record'}
            </Text>
            <Text style={styles.cardSubtitle}>
              {isEdit ? 'Update maintenance information' : 'Enter maintenance details'}
            </Text>
          </View>
        </View>

        <View style={styles.formSection}>
          <TouchableOpacity onPress={() => setShowVehiclePicker(true)}>
            <Input
              label="Vehicle"
              value={selectedVehicleName}
              editable={false}
              placeholder="Select vehicle"
              rightIcon={<Icon name="arrow-drop-down" size={24} color={Colors.textSecondary} />}
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setShowReasonPicker(true)}>
            <Input
              label="Reason"
              value={formData.reason.charAt(0).toUpperCase() + formData.reason.slice(1)}
              editable={false}
              placeholder="Select reason"
              rightIcon={<Icon name="arrow-drop-down" size={24} color={Colors.textSecondary} />}
            />
          </TouchableOpacity>

          <Input
            label="Description"
            value={formData.description}
            onChangeText={text => setFormData({ ...formData, description: text })}
            placeholder="Enter maintenance description"
            multiline
          />
          <Input
            label="Cost ($)"
            value={formData.cost}
            onChangeText={text => setFormData({ ...formData, cost: text })}
            placeholder="e.g., 500"
            keyboardType="numeric"
          />

          <TouchableOpacity onPress={() => setShowStatusPicker(true)}>
            <Input
              label="Status"
              value={formData.status.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
              editable={false}
              placeholder="Select status"
              rightIcon={<Icon name="arrow-drop-down" size={24} color={Colors.textSecondary} />}
            />
          </TouchableOpacity>
        </View>

        <Button
          title={saving ? 'Saving...' : (isEdit ? 'Update Maintenance' : 'Add Maintenance')}
          onPress={handleSave}
          disabled={saving}
          icon={saving ? <ActivityIndicator size="small" color={Colors.textInverse} /> : null}
        />
      </DarkCard>

      {/* Vehicle Picker Modal */}
      <Modal visible={showVehiclePicker} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Vehicle</Text>
              <TouchableOpacity onPress={() => setShowVehiclePicker(false)}>
                <Icon name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={vehicles}
              keyExtractor={item => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.pickerItem}
                  onPress={() => {
                    setFormData({ ...formData, vehicleId: item.id.toString() });
                    setSelectedVehicleName(`${item.name} (${item.plateNumber})`);
                    setShowVehiclePicker(false);
                  }}>
                  <Icon name="directions-car" size={24} color={Colors.primary} />
                  <View>
                    <Text style={styles.pickerItemTitle}>{item.name}</Text>
                    <Text style={styles.pickerItemSubtitle}>{item.plateNumber}</Text>
                  </View>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      {/* Reason Picker Modal */}
      <Modal visible={showReasonPicker} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Reason</Text>
              <TouchableOpacity onPress={() => setShowReasonPicker(false)}>
                <Icon name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>
            {['repair', 'accident', 'inspection', 'oil_change', 'tire_rotation', 'other'].map(reason => (
              <TouchableOpacity
                key={reason}
                style={styles.pickerItem}
                onPress={() => {
                  setFormData({ ...formData, reason });
                  setShowReasonPicker(false);
                }}>
                <Text style={styles.pickerItemTitle}>
                  {reason.charAt(0).toUpperCase() + reason.slice(1).replace('_', ' ')}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      {/* Status Picker Modal */}
      <Modal visible={showStatusPicker} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Status</Text>
              <TouchableOpacity onPress={() => setShowStatusPicker(false)}>
                <Icon name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>
            {['scheduled', 'in_progress', 'completed', 'cancelled'].map(status => (
              <TouchableOpacity
                key={status}
                style={styles.pickerItem}
                onPress={() => {
                  setFormData({ ...formData, status });
                  setShowStatusPicker(false);
                }}>
                <Text style={styles.pickerItemTitle}>
                  {status.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 40,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    gap: 16,
  },
  pickerItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  pickerItemSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
});

export default AddEditMaintenanceScreen;
