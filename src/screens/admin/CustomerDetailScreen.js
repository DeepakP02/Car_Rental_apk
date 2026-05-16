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
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/Button';
import Icon from '@expo/vector-icons/MaterialIcons';
import { useDocuments } from '../../context/DocumentsContext';
import { useCustomers } from '../../context/CustomerContext';
import { useRentals } from '../../context/RentalsContext';
import { useVehicles } from '../../context/VehicleContext';
import { getImageUrl } from '../../services/api';

const DOC_TYPES = [
  { value: 'driver_license', label: "Driver's License" },
  { value: 'insurance', label: 'Insurance' },
  { value: 'rental_agreement', label: 'Agreement' },
];

const CustomerDetailScreen = ({ route, navigation }) => {
  const { customerId } = route.params;
  const { getCustomerById, deleteCustomer } = useCustomers();
  const { rentals } = useRentals();
  const { getVehicleById } = useVehicles();
  const customer = getCustomerById(customerId);
  const customerRentals = rentals.filter(r => String(r.customerId) === String(customerId));
  const {
    getLatestDocumentByCustomerAndType,
    addDocument,
    updateDocument,
  } = useDocuments();
  const [activeDocTab, setActiveDocTab] = useState('driver_license');

  const licenseDoc = getLatestDocumentByCustomerAndType(customerId, 'driver_license');
  const insuranceDoc = getLatestDocumentByCustomerAndType(customerId, 'insurance');
  const agreementDoc = getLatestDocumentByCustomerAndType(customerId, 'rental_agreement');

  const requestCameraPermission = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    return status === 'granted';
  };

  const requestStoragePermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    return status === 'granted';
  };

  const pickDocument = async (docType, source) => {
    try {
      let result;
      if (source === 'camera') {
        const hasPermission = await requestCameraPermission();
        if (!hasPermission) {
          Alert.alert('Permission Denied', 'Camera permission is required');
          return;
        }
        result = await ImagePicker.launchCameraAsync({
          mediaType: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          quality: 0.8,
        });
      } else {
        const hasPermission = await requestStoragePermission();
        if (!hasPermission) {
          Alert.alert('Permission Denied', 'Storage permission is required');
          return;
        }
        result = await ImagePicker.launchImageLibraryAsync({
          mediaType: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          quality: 0.8,
        });
      }

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const uri = result.assets[0].uri;
        const existing = docType === 'driver_license' ? licenseDoc : insuranceDoc;

        if (existing) {
          await updateDocument(existing.id, { fileUri: uri, status: 'uploaded' });
        } else {
          await addDocument({
            customerId,
            documentType: docType,
            fileUri: uri,
            status: 'uploaded',
            rentalId: null,
            vehicleId: null,
          });
        }
      }
    } catch (e) {
      console.error('Image picking error:', e);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const getDocStatusVariant = status => {
    if (status === 'approved') return 'success';
    if (status === 'rejected') return 'danger';
    return 'warning';
  };

  React.useLayoutEffect(() => {
    navigation.setOptions({
      title: 'Customer Details',
      headerRight: () => (
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => {
            navigation.navigate('AddEditCustomer', { customerId: customer.id });
          }}>
          <Icon name="edit" size={20} color={Colors.text} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, customer]);

  if (!customer) {
    return (
      <View style={CommonStyles.container}>
        <Text style={styles.errorText}>Customer not found</Text>
      </View>
    );
  }

  // Calculate financial summary
  // Financial calculations from REAL rentals
  const outstandingBalance = customerRentals.reduce((sum, r) => sum + (parseFloat(r.remainingAmount) || 0), 0);
  const totalPaid = customerRentals.reduce((sum, r) => sum + (parseFloat(r.paidAmount) || 0), 0);
  const securityDeposit = customerRentals.reduce((sum, r) => sum + (parseFloat(r.depositAmount) || 0), 0);
  const paymentMethod = customer.paymentMethod || 'Cash';

  // Format phone number
  const formatPhone = phone => {
    if (phone.includes('+') || phone.includes('(')) {
      return phone;
    }
    const cleaned = phone.replace(/-/g, '');
    if (cleaned.length >= 7) {
      return `+1 (${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    }
    return phone;
  };

  // Get customer since date (mock - using first rental date or default)
  const customerSince =
    customerRentals.length > 0
      ? new Date(customerRentals[customerRentals.length - 1].startDate).toLocaleDateString(
        'en-US',
        { month: 'short', year: 'numeric' },
      )
      : 'Dec 2024';

  return (
    <ScrollView style={CommonStyles.container} contentContainerStyle={styles.content}>
      {/* Customer Profile Card */}
      <DarkCard style={styles.profileCard}>
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Icon name="person" size={32} color={Colors.primary} />
            </View>
          </View>
          <View style={styles.profileInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.customerName}>{customer.name}</Text>
              <StatusBadge status="Active" variant="success" />
            </View>
            <Text style={styles.customerSince}>Customer since {customerSince}</Text>
          </View>
        </View>
        <View style={styles.contactSection}>
          <View style={styles.contactRow}>
            <Icon name="phone" size={18} color={Colors.textSecondary} />
            <Text style={styles.contactText}>{formatPhone(customer.phone)}</Text>
          </View>
          <View style={styles.contactRow}>
            <Icon name="email" size={18} color={Colors.textSecondary} />
            <Text style={styles.contactText}>{customer.email || 'john.smith@email.com'}</Text>
          </View>
          <View style={styles.contactRow}>
            <Icon name="location-on" size={18} color={Colors.textSecondary} />
            <Text style={styles.contactText}>
              {customer.address || '123 Main Street, New York, NY 10001'}
            </Text>
          </View>
        </View>
      </DarkCard>

      {/* Financial Summary Card */}
      <DarkCard style={styles.financialCard}>
        <View style={styles.cardHeader}>
          <View style={styles.moneyIconContainer}>
            <Icon name="attach-money" size={20} color={Colors.success} />
          </View>
          <Text style={styles.cardTitle}>Financial Summary</Text>
        </View>
        <View style={styles.financialSection}>
          <View style={styles.financialRow}>
            <Text style={styles.financialLabel}>Outstanding Balance</Text>
            <Text style={[styles.financialValue, { color: Colors.danger }]}>
              ${outstandingBalance}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.financialRow}>
            <Text style={styles.financialLabel}>Security Deposit</Text>
            <Text style={[styles.financialValue, { color: Colors.success }]}>
              ${securityDeposit} {customer.depositPaid ? '(Held)' : ''}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.financialRow}>
            <Text style={styles.financialLabel}>Total Paid</Text>
            <Text style={[styles.financialValue, { color: Colors.text }]}>
              ${totalPaid.toLocaleString()}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.financialRow}>
            <Text style={styles.financialLabel}>Payment Method</Text>
            <View style={styles.paymentMethodRow}>
              <Icon name="credit-card" size={16} color={Colors.textSecondary} />
              <Text style={[styles.financialValue, { color: Colors.text }]}>{paymentMethod}</Text>
            </View>
          </View>
        </View>
      </DarkCard>

      {/* Documents Card: Driver's License & Insurance */}
      <DarkCard style={styles.documentsCard}>
        <View style={styles.cardHeader}>
          <Icon name="description" size={20} color={Colors.primary} />
          <Text style={styles.cardTitle}>Documents</Text>
        </View>
        <View style={styles.docTabs}>
          {DOC_TYPES.map(t => (
            <TouchableOpacity
              key={t.value}
              style={[
                styles.docTab,
                activeDocTab === t.value && styles.docTabActive,
              ]}
              onPress={() => setActiveDocTab(t.value)}>
              <Text
                style={[
                  styles.docTabText,
                  activeDocTab === t.value && styles.docTabTextActive,
                ]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.docContent}>
          {activeDocTab === 'driver_license' && (
            <>
              {licenseDoc ? (
                <View style={styles.docSection}>
                  <View style={styles.docStatusRow}>
                    <Text style={styles.docLabel}>Status</Text>
                    <StatusBadge
                      status={
                        licenseDoc.status.charAt(0).toUpperCase() +
                        licenseDoc.status.slice(1)
                      }
                      variant={getDocStatusVariant(licenseDoc.status)}
                    />
                  </View>
                  {licenseDoc.fileUri ? (
                    <View style={styles.docPreviewWrap}>
                      <Image
                        source={{ uri: getImageUrl(licenseDoc.fileUri) }}
                        style={styles.docPreviewImg}
                        resizeMode="contain"
                      />
                    </View>
                  ) : (
                    <View style={styles.docNoPreview}>
                      <Icon name="description" size={40} color={Colors.textTertiary} />
                      <Text style={styles.docNoPreviewText}>No file attached</Text>
                    </View>
                  )}
                  <Button
                    title="Re-upload"
                    variant="outline"
                    onPress={() =>
                      Alert.alert(
                        'Re-upload',
                        'Choose source',
                        [
                          { text: 'Camera', onPress: () => pickDocument('driver_license', 'camera') },
                          { text: 'Gallery', onPress: () => pickDocument('driver_license', 'gallery') },
                          { text: 'Cancel', style: 'cancel' },
                        ],
                      )
                    }
                    style={styles.reuploadBtn}
                    icon={<Icon name="cloud-upload" size={18} color={Colors.primary} />}
                  />
                </View>
              ) : (
                <View style={styles.docSection}>
                  <Text style={styles.docUploadLabel}>Upload Driver&apos;s License</Text>
                  <View style={styles.docUploadRow}>
                    <TouchableOpacity
                      style={styles.docUploadBtn}
                      onPress={() => pickDocument('driver_license', 'camera')}>
                      <Icon name="camera-alt" size={28} color={Colors.primary} />
                      <Text style={styles.docUploadBtnText}>Camera</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.docUploadBtn}
                      onPress={() => pickDocument('driver_license', 'gallery')}>
                      <Icon name="photo-library" size={28} color={Colors.primary} />
                      <Text style={styles.docUploadBtnText}>Gallery</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </>
          )}
          {activeDocTab === 'insurance' && (
            <>
              {insuranceDoc ? (
                <View style={styles.docSection}>
                  <View style={styles.docStatusRow}>
                    <Text style={styles.docLabel}>Status</Text>
                    <StatusBadge
                      status={
                        insuranceDoc.status.charAt(0).toUpperCase() +
                        insuranceDoc.status.slice(1)
                      }
                      variant={getDocStatusVariant(insuranceDoc.status)}
                    />
                  </View>
                  {insuranceDoc.fileUri ? (
                    <View style={styles.docPreviewWrap}>
                      <Image
                        source={{ uri: getImageUrl(insuranceDoc.fileUri) }}
                        style={styles.docPreviewImg}
                        resizeMode="contain"
                      />
                    </View>
                  ) : (
                    <View style={styles.docNoPreview}>
                      <Icon name="description" size={40} color={Colors.textTertiary} />
                      <Text style={styles.docNoPreviewText}>No file attached</Text>
                    </View>
                  )}
                  <Button
                    title="Re-upload"
                    variant="outline"
                    onPress={() =>
                      Alert.alert(
                        'Re-upload',
                        'Choose source',
                        [
                          { text: 'Camera', onPress: () => pickDocument('insurance', 'camera') },
                          { text: 'Gallery', onPress: () => pickDocument('insurance', 'gallery') },
                          { text: 'Cancel', style: 'cancel' },
                        ],
                      )
                    }
                    style={styles.reuploadBtn}
                    icon={<Icon name="cloud-upload" size={18} color={Colors.primary} />}
                  />
                </View>
              ) : (
                <View style={styles.docSection}>
                  <Text style={styles.docUploadLabel}>Upload Insurance Document</Text>
                  <View style={styles.docUploadRow}>
                    <TouchableOpacity
                      style={styles.docUploadBtn}
                      onPress={() => pickDocument('insurance', 'camera')}>
                      <Icon name="camera-alt" size={28} color={Colors.primary} />
                      <Text style={styles.docUploadBtnText}>Camera</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.docUploadBtn}
                      onPress={() => pickDocument('insurance', 'gallery')}>
                      <Icon name="photo-library" size={28} color={Colors.primary} />
                      <Text style={styles.docUploadBtnText}>Gallery</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </>
          )}
          {activeDocTab === 'rental_agreement' && (
            <>
              {agreementDoc ? (
                <View style={styles.docSection}>
                  <View style={styles.docStatusRow}>
                    <Text style={styles.docLabel}>Status</Text>
                    <StatusBadge
                      status={
                        (agreementDoc.status.charAt(0).toUpperCase() +
                          agreementDoc.status.slice(1)) || 'Uploaded'
                      }
                      variant="success"
                    />
                  </View>
                  <View style={styles.docNoPreview}>
                    <Icon name="picture-as-pdf" size={40} color={Colors.primary} />
                    <Text style={styles.docNoPreviewText}>Signed Agreement PDF</Text>
                    <Text style={{ fontSize: 12, color: Colors.textSecondary, marginTop: 4 }}>
                      Date: {agreementDoc.uploadedDate ? new Date(agreementDoc.uploadedDate).toLocaleDateString() : 'N/A'}
                    </Text>
                  </View>

                  <Button
                    title="View Agreement"
                    onPress={() => {
                      const latestRental = customerRentals[0];
                      if (latestRental) {
                        navigation.navigate('Agreement', { rentalId: latestRental.id });
                      } else {
                        Alert.alert('Info', 'No active rental found.');
                      }
                    }}
                    style={styles.reuploadBtn}
                    icon={<Icon name="visibility" size={18} color={Colors.textInverse} />}
                  />
                </View>
              ) : (
                <View style={styles.docSection}>
                  <View style={styles.docNoPreview}>
                    <Icon name="description" size={40} color={Colors.textSecondary} />
                    <Text style={styles.docNoPreviewText}>No agreement signed yet</Text>
                  </View>
                  <Button
                    title="Create Agreement"
                    onPress={() => {
                      const latestRental = customerRentals[0];
                      if (latestRental) {
                        navigation.navigate('Agreement', { rentalId: latestRental.id });
                      } else {
                        Alert.alert('Info', 'Please create a rental first to generate an agreement.');
                      }
                    }}
                    style={styles.reuploadBtn}
                  />
                </View>
              )}
            </>
          )}
        </View>
      </DarkCard>

      {/* Rental History Card */}
      <DarkCard style={styles.rentalHistoryCard}>
        <View style={styles.cardHeader}>
          <Icon name="calendar-today" size={20} color={Colors.primary} />
          <Text style={styles.cardTitle}>Rental History</Text>
        </View>
        <View style={styles.rentalHistorySection}>
          {customerRentals.length === 0 ? (
            <Text style={styles.emptyText}>No rental history</Text>
          ) : (
            customerRentals.map(rental => {
              const vehicle = getVehicleById(rental.vehicleId);
              const startDate = new Date(rental.startDate).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              });
              const endDate = new Date(rental.endDate).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              });
              return (
                <View key={rental.id} style={styles.rentalEntry}>
                  <View style={styles.rentalEntryContent}>
                    <Text style={styles.rentalVehicle}>
                      {vehicle?.name} {vehicle?.model}
                    </Text>
                    <Text style={styles.rentalDates}>
                      {startDate} - {endDate}
                    </Text>
                    <Text style={styles.rentalAmountLabel}>Amount</Text>
                  </View>
                  <View style={styles.rentalEntryRight}>
                    <StatusBadge status="Completed" variant="success" />
                    <Text style={styles.rentalAmount}>${rental.totalAmount || 0}</Text>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </DarkCard>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <Button
          title="Record Payment"
          onPress={() => {
            navigation.navigate('RecordPayment', {
              customerId: customer.id,
              rentalId: customerRentals[0]?.id // Pass the latest rental ID
            });
          }}
          style={styles.paymentButton}
          icon={<Icon name="payment" size={18} color={Colors.textInverse} />}
        />
        <Button
          title="Send Message"
          onPress={() => {
            navigation.navigate('SendMessage', { customerId: customer.id });
          }}
          variant="outline"
          style={styles.messageButton}
          icon={<Icon name="message" size={18} color={Colors.primary} />}
        />
        <Button
          title="Delete Customer"
          onPress={() => {
            Alert.alert(
              'Delete Customer',
              'Are you sure you want to delete this customer?',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete',
                  style: 'destructive',
                  onPress: async () => {
                    try {
                      await deleteCustomer(customer.id);
                      navigation.goBack();
                    } catch (e) {
                      Alert.alert('Error', 'Failed to delete customer');
                    }
                  }
                }
              ]
            );
          }}
          variant="outline"
          style={[styles.messageButton, { borderColor: Colors.danger }]}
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
  profileCard: {
    marginBottom: 16,
  },
  profileHeader: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  avatarContainer: {
    marginRight: 16,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 6,
    flexWrap: 'wrap',
  },
  customerName: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.text,
    letterSpacing: -0.5,
  },
  customerSince: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  contactSection: {
    gap: 12,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  contactText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
    flex: 1,
  },
  financialCard: {
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 10,
  },
  moneyIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.success + '15',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    letterSpacing: -0.3,
  },
  financialSection: {
    marginTop: 4,
  },
  financialRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
  },
  financialLabel: {
    fontSize: 15,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  financialValue: {
    fontSize: 15,
    fontWeight: '600',
  },
  paymentMethodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
  },
  documentsCard: {
    marginBottom: 16,
  },
  docTabs: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  docTab: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  docTabActive: {
    backgroundColor: Colors.primary + '15',
    borderColor: Colors.primary,
  },
  docTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  docTabTextActive: {
    color: Colors.primary,
  },
  docContent: {
    marginTop: 4,
  },
  docSection: {
    gap: 12,
  },
  docStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  docLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  docPreviewWrap: {
    height: 180,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: Colors.surfaceElevated,
    marginBottom: 8,
  },
  docPreviewImg: {
    width: '100%',
    height: '100%',
  },
  docNoPreview: {
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 12,
    marginBottom: 8,
  },
  docNoPreviewText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 8,
  },
  docUploadLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  docUploadRow: {
    flexDirection: 'row',
    gap: 12,
  },
  docUploadBtn: {
    flex: 1,
    paddingVertical: 20,
    borderRadius: 12,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    gap: 8,
  },
  docUploadBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },
  reuploadBtn: {
    marginTop: 8,
  },
  rentalHistoryCard: {
    marginBottom: 24,
  },
  rentalHistorySection: {
    marginTop: 4,
  },
  rentalEntry: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 16,
    paddingHorizontal: 12,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 12,
    marginBottom: 12,
  },
  rentalEntryContent: {
    flex: 1,
    marginRight: 12,
  },
  rentalVehicle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  rentalDates: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 6,
    fontWeight: '500',
  },
  rentalAmountLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  rentalEntryRight: {
    alignItems: 'flex-end',
  },
  rentalAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primary,
    marginTop: 8,
  },
  actionButtons: {
    gap: 12,
  },
  paymentButton: {
    marginBottom: 0,
  },
  messageButton: {
    marginBottom: 0,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    paddingVertical: 20,
  },
  errorText: {
    fontSize: 16,
    color: Colors.text,
    textAlign: 'center',
    marginTop: 40,
  },
  headerButton: {
    marginRight: 16,
    padding: 8,
  },
});

export default CustomerDetailScreen;
