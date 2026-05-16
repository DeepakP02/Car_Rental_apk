import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { CommonStyles } from '../../constants/styles';
import { Colors } from '../../constants/colors';
import DarkCard from '../../components/DarkCard';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Icon from '@expo/vector-icons/MaterialIcons';
import { useVehicles } from '../../context/VehicleContext';
import { useCustomers } from '../../context/CustomerContext';
import { useDocuments } from '../../context/DocumentsContext';
import { useRentals } from '../../context/RentalsContext';

const STEPS = [
  { key: 1, title: 'Vehicle' },
  { key: 2, title: 'Your Details' },
  { key: 3, title: 'Documents' },
  { key: 4, title: 'Review' },
];

const QRBookingScreen = ({ route, navigation }) => {
  const { vehicleId: paramVehicleId } = route.params || {};
  const { vehicles, getVehicleById } = useVehicles();
  const { addCustomer } = useCustomers();
  const { addDocument } = useDocuments();
  const { createQRBooking } = useRentals();

  const [step, setStep] = useState(1);
  const [vehicleId, setVehicleId] = useState(paramVehicleId || null);
  const [customerForm, setCustomerForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
  });
  const [newRentalId, setNewRentalId] = useState(null);
  const [customerId, setCustomerId] = useState(null);
  const [licenseUri, setLicenseUri] = useState(null);
  const [insuranceUri, setInsuranceUri] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const vehicle = vehicleId ? getVehicleById(vehicleId) : null;
  const insuranceRequired = Boolean(vehicle?.insuranceRequired);
  const canConfirm =
    licenseUri && (insuranceRequired ? insuranceUri : true);

  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission',
            message: 'App needs camera to capture document',
            buttonNeutral: 'Ask Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (e) {
        return false;
      }
    }
    return true;
  };

  const requestStoragePermission = async () => {
    if (Platform.OS === 'android') {
      try {
        if (Platform.Version >= 33) {
          const granted = await PermissionsAndroid.request(
            'android.permission.READ_MEDIA_IMAGES',
            {
              title: 'Storage Permission',
              message: 'App needs access to select document image',
              buttonNeutral: 'Ask Later',
              buttonNegative: 'Cancel',
              buttonPositive: 'OK',
            },
          );
          return granted === PermissionsAndroid.RESULTS.GRANTED;
        }
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
          {
            title: 'Storage Permission',
            message: 'App needs access to select document image',
            buttonNeutral: 'Ask Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (e) {
        return true;
      }
    }
    return true;
  };

  const pickImage = async (source, setUri) => {
    if (source === 'camera') {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Camera permission is required');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });
      if (!result.canceled && result.assets && result.assets[0]) {
        setUri(result.assets[0].uri);
      }
    } else {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Storage permission is required');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });
      if (!result.canceled && result.assets && result.assets[0]) {
        setUri(result.assets[0].uri);
      }
    }
  };

  const validateStep2 = () => {
    const err = {};
    if (!customerForm.name.trim()) err.name = 'Name is required';
    if (!customerForm.phone.trim()) err.phone = 'Phone is required';
    if (!customerForm.email.trim()) err.email = 'Email is required';
    setFormErrors(err);
    return Object.keys(err).length === 0;
  };

  const onNextStep2 = async () => {
    if (!validateStep2()) return;
    try {
      setLoading(true);
      const newCustomer = await addCustomer({
        name: customerForm.name.trim(),
        phone: customerForm.phone.trim(),
        email: customerForm.email.trim(),
        address: customerForm.address.trim() || undefined,
      });
      console.log('Customer created:', newCustomer);
      setCustomerId(newCustomer.id);
      setStep(3);
    } catch (error) {
      Alert.alert('Error', 'Failed to create customer record');
    } finally {
      setLoading(false);
    }
  };

  const onConfirm = async () => {
    if (!canConfirm || !customerId) return;
    try {
      setLoading(true);
      // 1. Upload Documents
      await addDocument({
        customerId,
        documentType: 'driver_license',
        fileUri: licenseUri,
        status: 'uploaded',
        rentalId: null,
        vehicleId: vehicleId || null,
      });

      if (insuranceUri) {
        await addDocument({
          customerId,
          documentType: 'insurance',
          fileUri: insuranceUri,
          status: 'uploaded',
          rentalId: null,
          vehicleId: vehicleId || null,
        });
      }

      // 2. Create the Rental record via QR Booking API
      const response = await createQRBooking({
        vehicleId,
        customerId
      });

      console.log('QR Booking Response:', response);
      if (response && response.rentalId) {
        setNewRentalId(response.rentalId);
      }

      setSubmitted(true);
      // Removed Alert to show the success view with buttons instead
    } catch (error) {
      console.error('Booking Error:', error);
      Alert.alert('Booking Error', error.message || 'Failed to complete booking');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <View style={[CommonStyles.container, styles.centered]}>
        <Icon name="check-circle" size={64} color={Colors.success} />
        <Text style={styles.successTitle}>Booking Request Submitted</Text>
        <Text style={styles.successText}>
          Rental has been created successfully.
        </Text>
        <View style={{ width: '100%', marginTop: 32, gap: 12 }}>
          <Button
            title="View & Sign Agreement"
            onPress={() => navigation.replace('Agreement', { rentalId: newRentalId })}
            icon={<Icon name="description" size={20} color={Colors.textInverse} />}
          />
          <Button
            title="Back to Rentals"
            variant="outline"
            onPress={() => navigation.navigate('RentalList')}
          />
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={CommonStyles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}>
      <View style={styles.stepIndicator}>
        {STEPS.map(s => (
          <View key={s.key} style={styles.stepItem}>
            <View
              style={[
                styles.stepDot,
                step >= s.key && styles.stepDotActive,
              ]}>
              <Text
                style={[
                  styles.stepDotText,
                  step >= s.key && styles.stepDotTextActive,
                ]}>
                {s.key}
              </Text>
            </View>
            <Text
              style={[
                styles.stepLabel,
                step >= s.key && styles.stepLabelActive,
              ]}>
              {s.title}
            </Text>
            {s.key < STEPS.length && <View style={styles.stepLine} />}
          </View>
        ))}
      </View>

      {step === 1 && (
        <DarkCard>
          <Text style={styles.stepTitle}>Select Vehicle</Text>
          <Text style={styles.stepSubtitle}>
            Choose the vehicle you want to book (or scan QR on vehicle).
          </Text>
          <Button
            title="Scan QR on Vehicle"
            variant="outline"
            onPress={() => navigation.navigate('QRScanner')}
            icon={<Icon name="qr-code-scanner" size={20} color={Colors.primary} />}
            style={{ marginBottom: 16 }}
          />
          <View style={styles.vehicleList}>
            {vehicles
              .filter(v => v.status === 'available')
              .map(v => (
                <TouchableOpacity
                  key={v.id}
                  style={[
                    styles.vehicleOption,
                    vehicleId === v.id && styles.vehicleOptionActive,
                  ]}
                  onPress={() => setVehicleId(v.id)}>
                  <View style={styles.vehicleOptionContent}>
                    <Text style={styles.vehicleName}>{v.name}</Text>
                    <Text style={styles.vehicleMeta}>
                      {v.model} • ${v.dailyPrice}/day
                      {v.insuranceRequired ? ' • Insurance required' : ''}
                    </Text>
                  </View>
                  {vehicleId === v.id && (
                    <Icon name="check-circle" size={24} color={Colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
          </View>
          {!vehicleId && (
            <Text style={styles.hint}>Please select a vehicle to continue.</Text>
          )}
          <Button
            title="Next"
            onPress={() => vehicleId && setStep(2)}
            disabled={!vehicleId}
            loading={loading}
            style={styles.nextBtn}
          />
        </DarkCard>
      )}

      {step === 2 && (
        <DarkCard>
          <Text style={styles.stepTitle}>Your Details</Text>
          <Text style={styles.stepSubtitle}>
            Enter your contact information.
          </Text>
          <Input
            label="Full Name *"
            value={customerForm.name}
            onChangeText={t => setCustomerForm({ ...customerForm, name: t })}
            placeholder="John Doe"
          />
          {formErrors.name ? (
            <Text style={styles.errorText}>{formErrors.name}</Text>
          ) : null}
          <Input
            label="Phone *"
            value={customerForm.phone}
            onChangeText={t => setCustomerForm({ ...customerForm, phone: t })}
            placeholder="555-0100"
            keyboardType="phone-pad"
          />
          {formErrors.phone ? (
            <Text style={styles.errorText}>{formErrors.phone}</Text>
          ) : null}
          <Input
            label="Email *"
            value={customerForm.email}
            onChangeText={t => setCustomerForm({ ...customerForm, email: t })}
            placeholder="john@email.com"
            keyboardType="email-address"
          />
          {formErrors.email ? (
            <Text style={styles.errorText}>{formErrors.email}</Text>
          ) : null}
          <Input
            label="Address (optional)"
            value={customerForm.address}
            onChangeText={t => setCustomerForm({ ...customerForm, address: t })}
            placeholder="123 Main St"
          />
          <Button title="Next" onPress={onNextStep2} loading={loading} style={styles.nextBtn} />
        </DarkCard>
      )}

      {step === 3 && (
        <DarkCard>
          <Text style={styles.stepTitle}>Upload Documents</Text>
          <Text style={styles.stepSubtitle}>
            Driver&apos;s License is required. Insurance is required for this
            vehicle.
          </Text>

          <Text style={styles.docLabel}>Driver&apos;s License *</Text>
          <View style={styles.uploadRow}>
            <TouchableOpacity
              style={styles.uploadBtn}
              onPress={() => pickImage('camera', setLicenseUri)}>
              <Icon name="camera-alt" size={24} color={Colors.primary} />
              <Text style={styles.uploadBtnText}>Camera</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.uploadBtn}
              onPress={() => pickImage('gallery', setLicenseUri)}>
              <Icon name="photo-library" size={24} color={Colors.primary} />
              <Text style={styles.uploadBtnText}>Gallery</Text>
            </TouchableOpacity>
          </View>
          {licenseUri ? (
            <View style={styles.previewWrap}>
              <Image
                source={{ uri: licenseUri }}
                style={styles.previewImg}
                resizeMode="contain"
              />
              <View style={styles.docStatus}>
                <Icon name="check-circle" size={18} color={Colors.success} />
                <Text style={styles.docStatusText}>Uploaded</Text>
              </View>
            </View>
          ) : (
            <Text style={styles.docHint}>Upload Driver&apos;s License to continue.</Text>
          )}

          {insuranceRequired && (
            <>
              <Text style={[styles.docLabel, { marginTop: 16 }]}>
                Insurance Document *
              </Text>
              <View style={styles.uploadRow}>
                <TouchableOpacity
                  style={styles.uploadBtn}
                  onPress={() => pickImage('camera', setInsuranceUri)}>
                  <Icon name="camera-alt" size={24} color={Colors.primary} />
                  <Text style={styles.uploadBtnText}>Camera</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.uploadBtn}
                  onPress={() => pickImage('gallery', setInsuranceUri)}>
                  <Icon name="photo-library" size={24} color={Colors.primary} />
                  <Text style={styles.uploadBtnText}>Gallery</Text>
                </TouchableOpacity>
              </View>
              {insuranceUri ? (
                <View style={styles.previewWrap}>
                  <Image
                    source={{ uri: insuranceUri }}
                    style={styles.previewImg}
                    resizeMode="contain"
                  />
                  <View style={styles.docStatus}>
                    <Icon name="check-circle" size={18} color={Colors.success} />
                    <Text style={styles.docStatusText}>Uploaded</Text>
                  </View>
                </View>
              ) : (
                <Text style={styles.docHint}>
                  Insurance is required for this vehicle. Upload to continue.
                </Text>
              )}
            </>
          )}

          <Button
            title="Next"
            onPress={() => setStep(4)}
            disabled={!licenseUri || (insuranceRequired && !insuranceUri)}
            loading={loading}
            style={styles.nextBtn}
          />
        </DarkCard>
      )}

      {step === 4 && (
        <DarkCard>
          <Text style={styles.stepTitle}>Review & Confirm</Text>
          <View style={styles.reviewRow}>
            <Text style={styles.reviewLabel}>Vehicle</Text>
            <Text style={styles.reviewValue}>
              {vehicle?.name} {vehicle?.model}
            </Text>
          </View>
          <View style={styles.reviewRow}>
            <Text style={styles.reviewLabel}>Driver&apos;s License</Text>
            <Text style={styles.reviewValue}>
              {licenseUri ? 'Uploaded' : 'Missing'}
            </Text>
          </View>
          {insuranceRequired && (
            <View style={styles.reviewRow}>
              <Text style={styles.reviewLabel}>Insurance</Text>
              <Text style={styles.reviewValue}>
                {insuranceUri ? 'Uploaded' : 'Missing'}
              </Text>
            </View>
          )}
          {!canConfirm && (
            <View style={styles.documentsRequiredBanner}>
              <Icon name="warning" size={20} color={Colors.warning} />
              <Text style={styles.documentsRequiredText}>
                Complete document upload to enable Confirm Booking.
              </Text>
            </View>
          )}
          <Button
            title="Confirm Booking"
            onPress={onConfirm}
            disabled={!canConfirm}
            loading={loading}
            style={styles.nextBtn}
            icon={<Icon name="check-circle" size={20} color={Colors.textInverse} />}
          />
        </DarkCard>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 40 },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  successTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 16,
    textAlign: 'center',
  },
  successText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
  stepIndicator: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingHorizontal: 4,
  },
  stepItem: {
    flex: 1,
    alignItems: 'center',
  },
  stepDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  stepDotText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  stepDotTextActive: {
    color: Colors.textInverse,
  },
  stepLabel: {
    fontSize: 10,
    color: Colors.textTertiary,
    marginTop: 4,
    fontWeight: '500',
  },
  stepLabelActive: {
    color: Colors.primary,
  },
  stepLine: {
    position: 'absolute',
    top: 13,
    left: '50%',
    right: '-50%',
    height: 2,
    backgroundColor: Colors.border,
    zIndex: -1,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 20,
  },
  vehicleList: { gap: 12, marginBottom: 20 },
  vehicleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  vehicleOptionActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '08',
  },
  vehicleOptionContent: { flex: 1, marginRight: 12 },
  vehicleName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  vehicleMeta: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
  hint: {
    fontSize: 13,
    color: Colors.warning,
    marginBottom: 16,
  },
  nextBtn: { marginTop: 8 },
  errorText: { fontSize: 12, color: Colors.danger, marginBottom: 8 },
  docLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  uploadRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  uploadBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    gap: 8,
  },
  uploadBtnText: { fontSize: 14, fontWeight: '600', color: Colors.primary },
  previewWrap: {
    marginTop: 8,
    height: 160,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: Colors.surfaceElevated,
    marginBottom: 8,
  },
  previewImg: { width: '100%', height: '100%' },
  docStatus: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  docStatusText: { fontSize: 12, color: Colors.textInverse, fontWeight: '600' },
  docHint: { fontSize: 13, color: Colors.textSecondary, marginBottom: 8 },
  reviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  reviewLabel: { fontSize: 14, color: Colors.textSecondary, fontWeight: '500' },
  reviewValue: { fontSize: 14, color: Colors.text, fontWeight: '600' },
  documentsRequiredBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    backgroundColor: Colors.warning + '15',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.warning + '40',
    marginTop: 16,
    marginBottom: 8,
  },
  documentsRequiredText: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
    fontWeight: '500',
  },
});

export default QRBookingScreen;
