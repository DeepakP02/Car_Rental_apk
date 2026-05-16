import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Switch,
  Alert,
  Platform,
  PermissionsAndroid,
  KeyboardAvoidingView,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { CommonStyles } from '../../constants/styles';
import { Colors } from '../../constants/colors';
import DarkCard from '../../components/DarkCard';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Icon from '@expo/vector-icons/MaterialIcons';
import { useVehicles } from '../../context/VehicleContext';
import { getImageUrl } from '../../services/api';

const AddEditVehicleScreen = ({ route, navigation }) => {
  const { vehicleId } = route.params || {};
  const isEdit = !!vehicleId;
  const { getVehicleById, addVehicle, updateVehicle } = useVehicles();
  const existingVehicle = vehicleId ? getVehicleById(vehicleId) : null;

  const [formData, setFormData] = useState({
    name: existingVehicle?.name || '',
    model: existingVehicle?.model || '',
    year: existingVehicle?.year || existingVehicle?.model || '',
    plateNumber: existingVehicle?.plateNumber || '',
    type: existingVehicle?.type || 'Sedan',
    color: existingVehicle?.color || 'Silver',
    dailyPrice: existingVehicle?.dailyPrice?.toString() || '',
    weeklyPrice: existingVehicle?.weeklyPrice?.toString() || '',
    monthlyPrice: existingVehicle?.monthlyPrice?.toString() || '',
    deposit: existingVehicle?.deposit?.toString() || '',
    status: existingVehicle?.status || 'available',
    insuranceRequired: existingVehicle?.insuranceRequired || false,
    image: existingVehicle?.image || null,
  });

  // Update form when existingVehicle changes
  useEffect(() => {
    if (existingVehicle) {
      setFormData({
        name: existingVehicle.name || '',
        model: existingVehicle.model || '',
        year: existingVehicle.year || existingVehicle.model || '',
        plateNumber: existingVehicle.plateNumber || '',
        type: existingVehicle.type || 'Sedan',
        color: existingVehicle.color || 'Silver',
        dailyPrice: existingVehicle.dailyPrice?.toString() || '',
        weeklyPrice: existingVehicle.weeklyPrice?.toString() || '',
        monthlyPrice: existingVehicle.monthlyPrice?.toString() || '',
        deposit: existingVehicle.deposit?.toString() || '',
        status: existingVehicle.status || 'available',
        insuranceRequired: existingVehicle.insuranceRequired || false,
        image: existingVehicle.image || null,
      });
    }
  }, [existingVehicle]);

  const [saving, setSaving] = useState(false);

  const requestCameraPermission = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    return status === 'granted';
  };

  const requestStoragePermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    return status === 'granted';
  };

  const handleImagePicker = () => {
    Alert.alert(
      'Select Image',
      'Choose an option',
      [
        {
          text: 'Camera',
          onPress: async () => {
            const hasPermission = await requestCameraPermission();
            if (!hasPermission) {
              Alert.alert('Permission Denied', 'Camera permission is required');
              return;
            }
            const result = await ImagePicker.launchCameraAsync({
              mediaTypes: ImagePicker.MediaTypeOptions.Images,
              allowsEditing: true,
              aspect: [16, 9],
              quality: 0.8,
            });

            if (!result.canceled && result.assets && result.assets[0]) {
              setFormData(prev => ({ ...prev, image: result.assets[0].uri }));
            }
          },
        },
        {
          text: 'Gallery',
          onPress: async () => {
            const hasPermission = await requestStoragePermission();
            if (!hasPermission) {
              Alert.alert('Permission Denied', 'Storage permission is required to select images');
              return;
            }
            const result = await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ImagePicker.MediaTypeOptions.Images,
              allowsEditing: true,
              aspect: [16, 9],
              quality: 0.8,
            });

            if (!result.canceled && result.assets && result.assets[0]) {
              setFormData(prev => ({ ...prev, image: result.assets[0].uri }));
            }
          },
        },
        ...(formData.image
          ? [
            {
              text: 'Remove Image',
              onPress: () => {
                setFormData(prev => ({ ...prev, image: null }));
              },
              style: 'destructive',
            },
          ]
          : []),
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ],
      { cancelable: true },
    );
  };

  const handleSave = async () => {
    // Validate required fields
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Please enter vehicle name');
      return;
    }
    if (!formData.plateNumber.trim()) {
      Alert.alert('Error', 'Please enter plate number');
      return;
    }

    setSaving(true);
    try {
      // Prepare vehicle data
      const vehicleData = {
        name: formData.name.trim(),
        model: formData.model.trim(),
        year: formData.year || formData.model,
        plateNumber: formData.plateNumber.trim(),
        type: formData.type || 'Sedan',
        color: formData.color || 'Silver',
        dailyPrice: parseFloat(formData.dailyPrice) || 0,
        weeklyPrice: parseFloat(formData.weeklyPrice) || 0,
        monthlyPrice: parseFloat(formData.monthlyPrice) || 0,
        deposit: parseFloat(formData.deposit) || 0,
        status: formData.status,
        insuranceRequired: formData.insuranceRequired,
        image: formData.image,
      };

      if (isEdit && vehicleId) {
        await updateVehicle(vehicleId, vehicleData);
        Alert.alert('Success', 'Vehicle updated successfully', [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]);
      } else {
        await addVehicle(vehicleData);
        Alert.alert('Success', 'Vehicle added successfully', [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]);
      }
    } catch (error) {
      console.error('Save vehicle error:', error);
      Alert.alert('Error', 'Failed to save vehicle. Please try again.');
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
            <Icon name="directions-car" size={24} color={Colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>{isEdit ? 'Edit Vehicle' : 'Add New Vehicle'}</Text>
            <Text style={styles.cardSubtitle}>
              {isEdit ? 'Update vehicle information' : 'Enter vehicle details'}
            </Text>
          </View>
        </View>

        {/* Image Upload Section */}
        <View style={styles.imageSection}>
          <Text style={styles.sectionLabel}>Vehicle Image</Text>
          <TouchableOpacity style={styles.imageContainer} onPress={handleImagePicker}>
            {formData.image ? (
              <View style={styles.imageWrapper}>
                <Image source={{ uri: getImageUrl(formData.image) }} style={styles.vehicleImage} />
                <View style={styles.imageOverlay}>
                  <Icon name="edit" size={20} color={Colors.textInverse} />
                  <Text style={styles.imageOverlayText}>
                    {isEdit ? 'Tap to change image' : 'Tap to add image'}
                  </Text>
                </View>
              </View>
            ) : (
              <View style={styles.imagePlaceholder}>
                <Icon name="add-photo-alternate" size={48} color={Colors.textSecondary} />
                <Text style={styles.imagePlaceholderText}>
                  {isEdit ? 'Tap to add image' : 'Tap to add image'}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.formSection}>
          <Input
            label="Vehicle Name"
            value={formData.name}
            onChangeText={text => setFormData({ ...formData, name: text })}
            placeholder="e.g., Toyota Camry"
          />
          <Input
            label="Model/Year"
            value={formData.model}
            onChangeText={text => setFormData({ ...formData, model: text })}
            placeholder="e.g., 2023"
          />
          <Input
            label="Plate Number"
            value={formData.plateNumber}
            onChangeText={text => setFormData({ ...formData, plateNumber: text })}
            placeholder="e.g., ABC-1234"
          />
          <Input
            label="Type"
            value={formData.type}
            onChangeText={text => setFormData({ ...formData, type: text })}
            placeholder="e.g., Sedan, SUV, Hatchback"
          />
          <Input
            label="Color"
            value={formData.color}
            onChangeText={text => setFormData({ ...formData, color: text })}
            placeholder="e.g., Silver, Black, White"
          />
        </View>

        {/* Pricing Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Pricing</Text>
        </View>
        <View style={styles.formSection}>
          <Input
            label="Daily Rate ($)"
            value={formData.dailyPrice}
            onChangeText={text => setFormData({ ...formData, dailyPrice: text })}
            placeholder="e.g., 50"
            keyboardType="numeric"
          />
          <Input
            label="Weekly Rate ($)"
            value={formData.weeklyPrice}
            onChangeText={text => setFormData({ ...formData, weeklyPrice: text })}
            placeholder="e.g., 300"
            keyboardType="numeric"
          />
          <Input
            label="Monthly Rate ($)"
            value={formData.monthlyPrice}
            onChangeText={text => setFormData({ ...formData, monthlyPrice: text })}
            placeholder="e.g., 1000"
            keyboardType="numeric"
          />
          <Input
            label="Security Deposit ($)"
            value={formData.deposit}
            onChangeText={text => setFormData({ ...formData, deposit: text })}
            placeholder="e.g., 500"
            keyboardType="numeric"
          />
        </View>

        {/* Status and Requirements Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Status & Requirements</Text>
        </View>
        <View style={styles.formSection}>
          <View style={styles.statusSection}>
            <Text style={styles.subSectionLabel}>Vehicle Status</Text>
            <View style={styles.statusSelector}>
              <TouchableOpacity
                style={[
                  styles.statusOption,
                  formData.status === 'available' && styles.statusOptionActive,
                  { width: '48%' }
                ]}
                onPress={() => setFormData({ ...formData, status: 'available' })}>
                <Text
                  style={[
                    styles.statusOptionText,
                    formData.status === 'available' && styles.statusOptionTextActive,
                  ]}>
                  Available
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.statusOption,
                  formData.status === 'rented' && styles.statusOptionActive,
                  { width: '48%' }
                ]}
                onPress={() => setFormData({ ...formData, status: 'rented' })}>
                <Text
                  style={[
                    styles.statusOptionText,
                    formData.status === 'rented' && styles.statusOptionTextActive,
                  ]}>
                  Rented
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.statusOption,
                  formData.status === 'maintenance' && styles.statusOptionActive,
                  { width: '48%' }
                ]}
                onPress={() => setFormData({ ...formData, status: 'maintenance' })}>
                <Text
                  style={[
                    styles.statusOptionText,
                    formData.status === 'maintenance' && styles.statusOptionTextActive,
                  ]}>
                  Maintenance
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.statusOption,
                  formData.status === 'outOfService' && styles.statusOptionActive,
                  { width: '48%' }
                ]}
                onPress={() => setFormData({ ...formData, status: 'outOfService' })}>
                <Text
                  style={[
                    styles.statusOptionText,
                    formData.status === 'outOfService' && styles.statusOptionTextActive,
                  ]}>
                  Out of Service
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.switchRow}>
            <View style={styles.switchLabelContainer}>
              <Text style={styles.switchLabel}>Insurance Required</Text>
              <Text style={styles.switchSubLabel}>Require insurance for this vehicle</Text>
            </View>
            <Switch
              value={formData.insuranceRequired}
              onValueChange={value => setFormData({ ...formData, insuranceRequired: value })}
              trackColor={{ false: Colors.border, true: Colors.primary + '40' }}
              thumbColor={formData.insuranceRequired ? Colors.primary : Colors.textTertiary}
            />
          </View>
        </View>

        <Button title={isEdit ? 'Update Vehicle' : 'Add Vehicle'} onPress={handleSave} />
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
  imageSection: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  imageContainer: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  imageWrapper: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  vehicleImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  imageOverlayText: {
    color: Colors.textInverse,
    fontSize: 14,
    fontWeight: '500',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.surface,
  },
  imagePlaceholderText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 8,
    fontWeight: '500',
  },
  formSection: {
    gap: 16,
    marginBottom: 24,
  },
  sectionHeader: {
    marginBottom: 16,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    letterSpacing: -0.3,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  switchLabelContainer: {
    flex: 1,
    marginRight: 16,
  },
  switchLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  switchSubLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  statusSelector: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  statusOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statusOptionActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  statusOptionText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  statusOptionTextActive: {
    color: Colors.textInverse,
  },
  statusSection: {
    marginBottom: 8,
  },
  subSectionLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
});

export default AddEditVehicleScreen;
