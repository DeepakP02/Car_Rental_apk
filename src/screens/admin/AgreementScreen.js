import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
  Platform,
  Dimensions,
  Image,
} from 'react-native';
import { CommonStyles } from '../../constants/styles';
import { Colors } from '../../constants/colors';
import Card from '../../components/Card';
import DarkCard from '../../components/DarkCard';
import Button from '../../components/Button';
import SignatureCanvas from 'react-native-signature-canvas';
import QRCode from 'react-native-qrcode-svg';
import Icon from '@expo/vector-icons/MaterialIcons';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useRentals } from '../../context/RentalsContext';
import { useCustomers } from '../../context/CustomerContext';
import { useVehicles } from '../../context/VehicleContext';
import { useDocuments } from '../../context/DocumentsContext';
import { settingsAPI, getImageUrl } from '../../services/api';
import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system';

const SCREEN_HEIGHT = Dimensions.get('window').height;

const AgreementScreen = ({ route, navigation }) => {
  const { rentalId, showQR } = route.params || {};
  const { getRentalById, rentals } = useRentals();
  const { getCustomerById } = useCustomers();
  const { getVehicleById } = useVehicles();
  const { addDocument } = useDocuments();

  const rental = rentalId ? getRentalById(rentalId) : null;
  const customerId = rental?.customerId || rental?.customer_id;
  const vehicleId = rental?.vehicleId || rental?.vehicle_id;
  
  // Try to find the full objects
  let customer = customerId ? getCustomerById(customerId) : null;
  let vehicle = vehicleId ? getVehicleById(vehicleId) : null;

  // FALLBACK: Use names directly from the rental object if the join query provided them
  if (!customer && rental) {
    customer = {
      name: rental.customerName || rental.customer_name || 'Customer',
      phone: rental.customerPhone || rental.customer_phone || '—',
      idNumber: rental.customerIdNumber || '—',
      address: rental.customerAddress || '—',
    };
  }

  if (!vehicle && rental) {
    vehicle = {
      name: rental.vehicleName || rental.vehicle_name || 'Vehicle',
      model: rental.vehicleModel || rental.vehicle_model || '',
      plateNumber: rental.plateNumber || rental.plate_number || '—',
      insuranceRequired: rental.insuranceRequired || false,
    };
  }

  console.log('[AGREEMENT DEBUG]', {
    rentalId,
    hasRental: !!rental,
    hasCustomer: !!customer,
    hasVehicle: !!vehicle,
    rentalsCount: rentals?.length,
    rentalData: rental
  });

  const [signature, setSignature] = useState(null);
  const [showSignaturePad, setShowSignaturePad] = useState(false);
  const [showQRModal, setShowQRModal] = useState(showQR || false);
  const [loading, setLoading] = useState(false);
  const [businessInfo, setBusinessInfo] = useState(null);
  const signatureRef = useRef(null);

  useEffect(() => {
    fetchBusinessInfo();
    console.log('Agreement Screen Data Check:', {
      rental: rental ? 'FOUND' : 'NULL',
      customer: customer ? 'FOUND' : 'NULL',
      vehicle: vehicle ? 'FOUND' : 'NULL',
      rentalId,
      customerId: rental?.customerId,
      vehicleId: rental?.vehicleId
    });
  }, [rental, customer, vehicle]);

  const fetchBusinessInfo = async () => {
    try {
      const info = await settingsAPI.getBusinessInfo();
      setBusinessInfo(info);
    } catch (error) {
      console.error('Error fetching business info:', error);
    }
  };

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => {
            if (rental && customer && vehicle) {
              setShowQRModal(true);
            } else {
              Alert.alert('Error', 'Rental information is required to generate QR code');
            }
          }}>
          <Icon name="qr-code" size={24} color={Colors.primary} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, rental, customer, vehicle]);

  const handleOK = signature => {
    setSignature(signature);
    setShowSignaturePad(false);
  };

  const handleClear = () => {
    signatureRef.current?.clearSignature();
    setSignature(null);
  };

  const generatePDF = async () => {
    const loadLogoBase64 = async () => {
      try {
        if (businessInfo?.logo) {
          const imageUrl = getImageUrl(businessInfo.logo);
          const response = await fetch(imageUrl);
          const blob = await response.blob();
          return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
        }
        
        // Fallback to local logo
        const asset = Asset.fromModule(require('../../assets/logo.png'));
        await asset.downloadAsync();
        const uri = asset.localUri || asset.uri;
        if (uri) {
          return await FileSystem.readAsStringAsync(uri, {
            encoding: FileSystem.EncodingType.Base64,
          }).then(b64 => `data:image/png;base64,${b64}`);
        }
      } catch (e) {
        console.warn('Logo processing error:', e);
        return '';
      }
      return '';
    };

    const logoBase64 = await loadLogoBase64();

    const html = `
        <html>
          <head>
            <style>
              body { font-family: 'Helvetica', sans-serif; padding: 10px; color: #1a1a1a; margin: 0; line-height: 1.2; }
              .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #DC2626; padding-bottom: 10px; margin-bottom: 10px; }
              .business-info { flex: 1; }
              .business-name { font-size: 18px; font-weight: bold; color: #000; margin: 0; }
              .business-details { font-size: 10px; color: #444; margin-top: 2px; }
              .logo-container { width: 80px; height: 80px; }
              .business-logo { max-width: 100%; max-height: 100%; object-fit: contain; }
              
              h1 { text-align: center; color: #000; margin: 5px 0; font-size: 20px; text-transform: uppercase; }
              p.date { text-align: center; color: #666; font-size: 11px; margin-top: 0; margin-bottom: 10px; }
              
              .section { margin-bottom: 10px; }
              .section-title { font-size: 14px; font-weight: bold; color: #DC2626; border-left: 3px solid #DC2626; padding-left: 8px; margin-bottom: 6px; background-color: #FEF2F2; padding-top: 3px; padding-bottom: 3px; }
              
              .row { display: flex; justify-content: space-between; margin-bottom: 4px; font-size: 11px; border-bottom: 1px solid #f0f0f0; padding-bottom: 2px; }
              .label { color: #666; }
              .value { font-weight: bold; color: #000; }
              
              .terms { font-size: 9px; line-height: 1.3; color: #444; }
              .terms p { margin: 2px 0; }
              
              .signature-section { margin-top: 15px; text-align: center; border-top: 1px dashed #ccc; padding-top: 10px; }
              .sig-img { display: block; margin: 5px auto; max-width: 200px; max-height: 60px; object-fit: contain; }
              .signed-by { font-size: 14px; font-weight: bold; margin: 5px 0 2px 0; }
              .signed-date { font-size: 10px; color: #666; }
              
              .footer { margin-top: 10px; text-align: center; font-size: 9px; color: #999; border-top: 1px solid #eee; padding-top: 5px; }
            </style>
          </head>
          <body>
            <div class="header">
              <div class="business-info">
                <p class="business-name">${businessInfo?.name || 'MAFTHY DRIVE LLC'}</p>
                <div class="business-details">
                  ${businessInfo?.address ? `<p>${businessInfo.address}</p>` : ''}
                  ${businessInfo?.phone ? `<p>Phone: ${businessInfo.phone}</p>` : ''}
                  ${businessInfo?.email ? `<p>Email: ${businessInfo.email}</p>` : ''}
                  ${businessInfo?.taxId ? `<p>Tax ID: ${businessInfo.taxId}</p>` : ''}
                </div>
              </div>
              <div class="logo-container">
                ${logoBase64 ? `<img src="${logoBase64}" class="business-logo" alt="Logo" />` : ''}
              </div>
            </div>

            <h1>Rental Agreement</h1>
            <p class="date">Date: ${new Date().toLocaleDateString()}</p>

            <div class="section">
              <div class="section-title">Customer Information</div>
              <div class="row"><span class="label">Name:</span> <span class="value">${customer.name || '—'}</span></div>
              <div class="row"><span class="label">Phone:</span> <span class="value">${customer.phone || '—'}</span></div>
              <div class="row"><span class="label">Email:</span> <span class="value">${customer.email || 'N/A'}</span></div>
              <div class="row"><span class="label">Address:</span> <span class="value">${customer.address || '—'}</span></div>
            </div>

            <div class="section">
              <div class="section-title">Vehicle Information</div>
              <div class="row"><span class="label">Vehicle:</span> <span class="value">${vehicle.name || '—'} ${vehicle.model || '—'}</span></div>
              <div class="row"><span class="label">Plate Number:</span> <span class="value">${vehicle.plateNumber || '—'}</span></div>
              <div class="row"><span class="label">Color:</span> <span class="value">${vehicle.color || '—'}</span></div>
            </div>

            <div class="section">
              <div class="section-title">Rental Details</div>
              <div class="row"><span class="label">Period:</span> <span class="value">${rental.startDate ? new Date(rental.startDate).toLocaleDateString() : '—'} - ${rental.endDate ? new Date(rental.endDate).toLocaleDateString() : '—'}</span></div>
              <div class="row"><span class="label">Rental Type:</span> <span class="value">${(rental.rentalType || rental.rental_type || '—').toUpperCase()}</span></div>
              <div class="row"><span class="label">Deposit:</span> <span class="value">$${rental.depositAmount ?? rental.deposit_amount ?? '0.00'}</span></div>
              <div class="row"><span class="label">Weekly/Monthly Amount:</span> <span class="value">$${rental.weeklyAmount ?? rental.weekly_amount ?? rental.monthlyAmount ?? rental.monthly_amount ?? '0.00'}</span></div>
              <div class="row"><span class="label">Total Amount:</span> <span class="value" style="color: #DC2626; font-size: 14px;">$${rental.totalAmount ?? rental.total_amount ?? '0.00'}</span></div>
              <div class="row"><span class="label">Paid Amount:</span> <span class="value" style="color: #059669;">$${rental.paidAmount ?? rental.paid_amount ?? '0.00'}</span></div>
              <div class="row"><span class="label">Remaining Balance:</span> <span class="value" style="color: #DC2626;">$${rental.remainingAmount ?? rental.remaining_amount ?? '0.00'}</span></div>
            </div>

            <div class="section">
              <div class="section-title">Terms & Conditions</div>
              <div class="terms">
                <p>1. The vehicle must be returned in the same condition as received.</p>
                <p>2. The Renter is fully responsible for any traffic violations or fines.</p>
                <p>3. Insurance coverage is REQUIRED. Damages not covered are Renter's liability.</p>
                <p>4. Late returns will incur additional charges as per the daily rate.</p>
              </div>
            </div>

            <div class="signature-section">
              <p>Agreed and Signed by:</p>
              ${signature ? `<img src="${signature}" class="sig-img" />` : '<div style="height: 60px; border-bottom: 1px solid #ccc; width: 200px; margin: 0 auto;"></div>'}
              <div class="signed-by">${customer.name || '—'}</div>
              <div class="signed-date">Date: ${new Date().toLocaleDateString()}</div>
            </div>

            <div class="footer">
              Generated by Car Rental Management System
            </div>
          </body>
        </html>`;
    const { uri } = await Print.printToFileAsync({
      html,
      base64: false
    });
    return uri;
  };

  const handleSave = async () => {
    if (!signature) {
      Alert.alert('Error', 'Please sign the agreement first');
      return;
    }

    try {
      setLoading(true);
      
      // 1. Generate PDF
      const pdfUri = await generatePDF();

      // 2. Upload PDF to backend (Non-blocking)
      try {
        await addDocument({
          customerId: customer.id,
          documentType: 'rental_agreement',
          fileUri: pdfUri,
          status: 'approved',
          rentalId: rental.id,
          vehicleId: vehicle.id
        });
      } catch (uploadErr) {
        console.warn('Backend upload failed, but PDF was generated:', uploadErr);
      }

      // 3. Share/Download
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(pdfUri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Download Rental Agreement',
          UTI: 'com.adobe.pdf'
        });
      } else {
        Alert.alert('Error', 'Sharing is not available on this device');
      }

      navigation.goBack();
    } catch (error) {
      console.error('Error in handleSave:', error);
      Alert.alert('Error', 'Failed to generate agreement: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const qrData = rental
    ? JSON.stringify({
      type: 'rental_agreement',
      rentalId: rental.id,
      customerId: rental.customerId,
      vehicleId: rental.vehicleId,
    })
    : 'No rental data available';

  const { loading: rentalsLoading } = useRentals();

  if (!rental || !customer || !vehicle) {
    if (rentalsLoading || loading) {
      return (
        <View style={[CommonStyles.container, styles.centered]}>
          <Text style={{ color: Colors.textSecondary }}>Loading rental data...</Text>
        </View>
      );
    }

    return (
      <ScrollView style={CommonStyles.container} contentContainerStyle={styles.content}>
        <DarkCard style={styles.errorCard}>
          <Icon name="error-outline" size={48} color={Colors.textSecondary} />
          <Text style={styles.errorTitle}>Rental Information Not Found</Text>
          <Text style={styles.errorText}>
            Rental ID: {rentalId || 'Missing'}{"\n"}
            Please select a rental from the Rentals page to view or create an agreement.
          </Text>
          <Button
            title="Go to Rentals"
            onPress={() => {
              navigation.navigate('Rentals', { screen: 'RentalList' });
            }}
            style={styles.errorButton}
          />
        </DarkCard>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={CommonStyles.container} contentContainerStyle={styles.content}>

      <Card style={styles.businessHeaderCard}>
        <View style={styles.businessHeader}>
          {businessInfo?.logo ? (
            <Image source={{ uri: getImageUrl(businessInfo.logo) }} style={styles.businessLogo} />
          ) : (
            <View style={styles.businessLogoPlaceholder}>
              <Icon name="business" size={32} color={Colors.textTertiary} />
            </View>
          )}
          <View style={styles.businessInfo}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={styles.businessName}>{businessInfo?.name || 'MAFTHY DRIVE LLC'}</Text>
              <Text style={{ fontSize: 10, color: Colors.primary }}>v2.0 Branded</Text>
            </View>
            <Text style={styles.businessDetails}>{businessInfo?.address || 'Business address not set'}</Text>
          </View>
        </View>
      </Card>

      <Card>
        <Text style={styles.agreementTitle}>CAR RENTAL AGREEMENT</Text>
        <Text style={styles.agreementDate}>
          Date: {new Date().toLocaleDateString()}
        </Text>
      </Card>

      <Card>
        <Text style={CommonStyles.subtitle}>Customer Information</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Name:</Text>
          <Text style={styles.value}>{customer.name || '—'}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Phone:</Text>
          <Text style={styles.value}>{customer.phone || '—'}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>ID Number:</Text>
          <Text style={styles.value}>{customer.idNumber || '—'}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Address:</Text>
          <Text style={styles.value}>{customer.address || '—'}</Text>
        </View>
      </Card>

      <Card>
        <Text style={CommonStyles.subtitle}>Vehicle Information</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Vehicle:</Text>
          <Text style={styles.value}>{vehicle.name || '—'} ({vehicle.model || '—'})</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Plate Number:</Text>
          <Text style={styles.value}>{vehicle.plateNumber || '—'}</Text>
        </View>
      </Card>

      <Card>
        <Text style={CommonStyles.subtitle}>Rental Terms</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Rental Period:</Text>
          <Text style={styles.value}>
            {rental.startDate ? new Date(rental.startDate).toLocaleDateString() : '—'} -{' '}
            {rental.endDate ? new Date(rental.endDate).toLocaleDateString() : '—'}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Rental Type:</Text>
          <Text style={styles.value}>{rental.rentalType || rental.rental_type || '—'}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Total Amount:</Text>
          <Text style={styles.value}>${rental.totalAmount || rental.total_amount || '0.00'}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Deposit:</Text>
          <Text style={styles.value}>${rental.depositAmount || rental.deposit_amount || '0.00'}</Text>
        </View>
      </Card>

      <Card>
        <Text style={CommonStyles.subtitle}>Terms & Conditions</Text>
        <Text style={styles.termsText}>
          1. The vehicle must be returned in the same condition as received.{'\n'}
          2. Customer is responsible for any damages during the rental period.{'\n'}
          3. Late returns will incur additional charges.{'\n'}
          4. Insurance coverage is {vehicle.insuranceRequired ? 'required' : 'optional'}.{'\n'}
          5. All payments must be made on time as per the agreed schedule.
        </Text>
      </Card>

      <Card>
        <Text style={CommonStyles.subtitle}>Signature</Text>
        {signature ? (
          <View style={styles.signatureContainer}>
            <Image
              source={{ uri: signature }}
              style={{ width: 200, height: 100, resizeMode: 'contain', marginBottom: 10 }}
            />
            <Text style={styles.signedText}>✓ Signed by {customer.name}</Text>
            <Button
              title="Re-sign"
              onPress={() => {
                setSignature(null);
                setShowSignaturePad(true);
              }}
              variant="outline"
              icon={<Icon name="edit" size={18} color={Colors.primary} />}
            />
          </View>
        ) : (
          <Button
            title="Sign Agreement"
            onPress={() => setShowSignaturePad(true)}
            style={styles.signButton}
            icon={<Icon name="gesture" size={18} color="#fff" />}
          />
        )}
      </Card>

      <View style={styles.actions}>
        <Button
          title={loading ? "Generating PDF..." : "Save & Download PDF"}
          onPress={handleSave}
          loading={loading}
          disabled={!signature || loading}
          style={[styles.actionButton, !signature && { opacity: 0.6 }]}
          icon={<Icon name="picture-as-pdf" size={18} color="#fff" />}
        />
        <Button
          title="Generate QR Code"
          onPress={() => {
            if (rental && customer && vehicle) {
              setShowQRModal(true);
            } else {
              Alert.alert('Error', 'Rental information is required to generate QR code');
            }
          }}
          variant="secondary"
          style={styles.actionButton}
          icon={<Icon name="qr-code" size={18} color="#fff" />}
        />
      </View>

      {/* Signature Modal */}
      <Modal
        visible={showSignaturePad}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setShowSignaturePad(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Sign Agreement</Text>
            <TouchableOpacity onPress={() => setShowSignaturePad(false)}>
              <Icon name="close" size={24} color={Colors.text} />
            </TouchableOpacity>
          </View>
          <View style={styles.signaturePad}>
            <SignatureCanvas
              ref={signatureRef}
              onOK={handleOK}
              onClear={handleClear}
              descriptionText="Please sign above"
              clearText="Clear"
              confirmText="Confirm Signature"
              webStyle={signatureStyle}
            />
          </View>
        </View>
      </Modal>

      {/* QR Code Modal */}
      <Modal
        visible={showQRModal && !!(rental && customer && vehicle)}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowQRModal(false)}>
        <View style={styles.qrModalContainer}>
          <View style={styles.qrModalContent}>
            <View style={styles.qrModalHeader}>
              <Text style={styles.qrModalTitle}>Rental Agreement QR Code</Text>
              <TouchableOpacity onPress={() => setShowQRModal(false)}>
                <Icon name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>
            <View style={styles.qrCodeContainer}>
              {qrData && qrData !== 'No rental data available' && rental ? (
                <QRCode
                  value={qrData}
                  size={250}
                  backgroundColor="#FFFFFF"
                  color="#000000"
                />
              ) : (
                <View style={styles.qrErrorContainer}>
                  <Icon name="error-outline" size={48} color={Colors.textSecondary} />
                  <Text style={styles.qrErrorText}>Unable to generate QR code</Text>
                </View>
              )}
            </View>
            <Text style={styles.qrInstructions}>
              Scan this QR code to access the rental agreement
            </Text>
            <Button
              title="Close"
              onPress={() => setShowQRModal(false)}
              style={styles.qrCloseButton}
            />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const signatureStyle = `
  body,html {
    width: 100%; height: 100%;
    margin: 0; padding: 0;
  }
  .m-signature-pad {
    position: fixed;
    top: 0; left: 0;
    width: 100%; height: 100%;
    margin: 0;
    padding: 0;
    box-shadow: none;
    border: none;
  } 
  .m-signature-pad--body {
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 70px; /* Leave space for footer */
    border: none;
  }
  .m-signature-pad--body canvas {
    width: 100%; height: 100%;
    border-radius: 0;
  }
  .m-signature-pad--footer {
    position: absolute;
    bottom: 0px;
    left: 0px;
    right: 0px;
    height: 70px;
    padding: 0 15px;
    margin: 0;
    background-color: #f8f9fa;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-top: 1px solid #ccc;
  }
  .m-signature-pad--footer .description {
    color: #333;
    font-size: 12px;
    margin: 0;
    padding: 0;
  }
  .m-signature-pad--footer .button {
    background-color: #DC2626;
    color: white;
    border-radius: 20px;
    height: 40px;
    line-height: 40px;
    padding: 0 20px;
    font-size: 14px;
    font-weight: bold;
    border: none;
    outline: none;
    margin: 0;
    -webkit-appearance: none;
  }
  .m-signature-pad--footer .button.clear {
    background-color: #6B7280;
  }
  .m-signature-pad--footer .button.save {
    background-color: #DC2626;
  }
`;

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: 120,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  businessHeaderCard: {
    padding: 12,
    marginBottom: 16,
    borderBottomWidth: 3,
    borderBottomColor: Colors.primary,
  },
  businessHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  businessLogo: {
    width: 60,
    height: 60,
    borderRadius: 8,
    resizeMode: 'contain',
  },
  businessLogoPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  businessInfo: {
    flex: 1,
  },
  businessName: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
  businessDetails: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  headerButton: {
    marginRight: 16,
    padding: 8,
  },
  agreementTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  agreementDate: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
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
    flex: 1,
    textAlign: 'right',
  },
  termsText: {
    fontSize: 14,
    color: Colors.text,
    lineHeight: 24,
    marginTop: 8,
  },
  signatureContainer: {
    alignItems: 'center',
    padding: 16,
  },
  signedText: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.success,
    marginBottom: 16,
  },
  signButton: {
    marginTop: 8,
  },
  actions: {
    marginTop: 16,
    gap: 12,
  },
  actionButton: {
    marginBottom: 0,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  signaturePad: {
    flex: 1,
  },
  qrModalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  qrModalContent: {
    backgroundColor: Colors.background,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    width: '90%',
    maxWidth: 400,
  },
  qrModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 24,
  },
  qrModalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  qrCodeContainer: {
    padding: 20,
    backgroundColor: Colors.background,
    borderRadius: 12,
    marginBottom: 16,
    minHeight: 250,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qrErrorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  qrErrorText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 12,
    textAlign: 'center',
  },
  qrInstructions: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 16,
  },
  qrCloseButton: {
    width: '100%',
  },
  errorCard: {
    alignItems: 'center',
    padding: 32,
    marginTop: 40,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  errorButton: {
    marginTop: 8,
  },
});

export default AgreementScreen;
