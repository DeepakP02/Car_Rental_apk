import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Image,
  Alert,
  Platform,
  PermissionsAndroid,
  Linking,
  Dimensions,
} from 'react-native';
const { width } = Dimensions.get('window');
const isSmallDevice = width < 375;
const isLargeDevice = width > 450;
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CommonStyles } from '../../constants/styles';
import { Colors } from '../../constants/colors';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/Button';
import Icon from '@expo/vector-icons/MaterialIcons';
import { useDocuments } from '../../context/DocumentsContext';
import { useCustomers } from '../../context/CustomerContext';
import { useVehicles } from '../../context/VehicleContext';
import { getImageUrl } from '../../services/api';

const DOCUMENT_TYPES = [
  { value: 'driver_license', label: "Driver's License" },
  { value: 'insurance', label: 'Insurance' },
];
const STATUS_OPTIONS = [
  { value: 'uploaded', label: 'Uploaded' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

const DocumentListScreen = () => {
  const {
    documents,
    getDocumentById,
    addDocument,
    updateDocument,
    deleteDocument,
  } = useDocuments();
  const insets = useSafeAreaInsets();
  const { customers, getCustomerById, updateCustomer, fetchCustomers } = useCustomers();
  const { getVehicleById } = useVehicles();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showCustomerPicker, setShowCustomerPicker] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState(null);

  const [addForm, setAddForm] = useState({
    customerId: '',
    documentType: 'driver_license',
    fileUri: null,
  });
  const [editForm, setEditForm] = useState({
    fileUri: null,
    status: 'uploaded',
  });
  const [addErrors, setAddErrors] = useState({});

  const filteredDocuments = documents.filter(doc => {
    const customer = getCustomerById(doc.customerId);
    const matchesSearch = !searchQuery.trim() ||
      (customer?.name || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || doc.documentType === filterType;
    const matchesStatus = filterStatus === 'all' || doc.status === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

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
    if (Platform.OS === 'android' && Platform.Version >= 33) {
      try {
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
      } catch (e) {
        return true;
      }
    }
    if (Platform.OS === 'android') {
      try {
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
    try {
      if (source === 'camera') {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Denied', 'Camera permission is required');
          return;
        }

        const result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.8,
          allowsEditing: true,
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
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
          quality: 0.8,
          allowsEditing: true,
          selectionLimit: 1,
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
          setUri(result.assets[0].uri);
        }
      }
    } catch (error) {
      console.error('ImagePicker Error:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const openAddModal = () => {
    setAddForm({ customerId: '', documentType: 'driver_license', fileUri: null });
    setAddErrors({});
    setShowAddModal(true);
  };

  const validateAdd = () => {
    const err = {};
    if (!addForm.customerId) err.customerId = 'Select a customer';
    if (!addForm.fileUri) err.fileUri = 'Upload a document';
    setAddErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleAddSubmit = () => {
    if (!validateAdd()) return;
    addDocument({
      customerId: addForm.customerId,
      documentType: addForm.documentType,
      fileUri: addForm.fileUri,
      status: 'uploaded',
      rentalId: null,
      vehicleId: null,
    });
    setShowAddModal(false);
  };

  const openEditModal = docId => {
    const doc = getDocumentById(docId);
    if (!doc) return;
    setSelectedDocId(docId);
    setEditForm({ fileUri: doc.fileUri || null, status: doc.status });
    setShowEditModal(true);
  };

  const handleEditSubmit = () => {
    if (!selectedDocId) return;

    const doc = getDocumentById(selectedDocId);
    // Check if new file is selected (differs from original and is not a remote URL)
    const hasNewFile = editForm.fileUri &&
      editForm.fileUri !== doc?.fileUri &&
      !editForm.fileUri.startsWith('http') &&
      !editForm.fileUri.startsWith('/');

    updateDocument(selectedDocId, {
      fileUri: hasNewFile ? editForm.fileUri : undefined,
      status: editForm.status,
    });

    setShowEditModal(false);
    setSelectedDocId(null);
  };

  const openViewModal = docId => {
    setSelectedDocId(docId);
    setShowViewModal(true);
  };

  const handleApprove = async docId => {
    try {
      const doc = getDocumentById(docId);
      if (!doc) {
        Alert.alert('Error', 'Document data unavailable.');
        return;
      }

      // 1. Approve the document
      await updateDocument(docId, { status: 'approved' });

      // 2. Update customer record if applicable
      const type = (doc.documentType || '').toLowerCase();

      if (type === 'insurance') {
        const customer = getCustomerById(doc.customerId);
        if (customer) {
          try {
            await updateCustomer(customer.id, { insurance: true });
            await fetchCustomers(); // Sync local state
            Alert.alert('Success', 'Document approved & Customer Insurance marked as Active.');
          } catch (updateErr) {
            console.error('Customer update failed:', updateErr);
            Alert.alert('Warning', 'Document approved, but failed to update Customer Insurance status.');
          }
        } else {
          Alert.alert('Success', 'Document approved (Customer link missing).');
        }
      } else {
        // Generic approval
        Alert.alert('Success', 'Document approved.');
      }
    } catch (error) {
      console.error('Approval error:', error);
      Alert.alert('Error', 'Failed to approve document.');
    }
  };

  const handleReject = docId => {
    updateDocument(docId, { status: 'rejected' });
  };

  const handleDelete = docId => {
    Alert.alert(
      'Delete Document',
      'Are you sure you want to delete this document?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteDocument(docId);
          }
        }
      ]
    );
  };


  const handleDownload = doc => {
    if (doc?.fileUri) {
      Linking.openURL(doc.fileUri).catch(() =>
        Alert.alert('Error', 'Could not open document'),
      );
    } else {
      Alert.alert('Info', 'No file attached to download');
    }
  };

  const getDocTypeLabel = type =>
    DOCUMENT_TYPES.find(t => t.value === type)?.label || type;
  const getStatusVariant = status => {
    if (status === 'approved') return 'success';
    if (status === 'rejected') return 'danger';
    return 'warning';
  };

  return (
    <View style={[CommonStyles.container, { paddingTop: Math.max(insets.top, 20) }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.searchBar}>
          <Icon name="search" size={20} color={Colors.textSecondary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by customer name..."
            placeholderTextColor={Colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <TouchableOpacity
            style={styles.searchFilterButton}
            onPress={() => setShowFilterModal(true)}>
            <Icon name="tune" size={20} color={Colors.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.filterTabs}>
          <TouchableOpacity
            style={[styles.filterTab, filterType === 'all' && styles.filterTabActive]}
            onPress={() => setFilterType('all')}>
            <Text style={[styles.filterTabText, filterType === 'all' && styles.filterTabTextActive]}>
              All
            </Text>
          </TouchableOpacity>
          {DOCUMENT_TYPES.map(t => (
            <TouchableOpacity
              key={t.value}
              style={[styles.filterTab, filterType === t.value && styles.filterTabActive]}
              onPress={() => setFilterType(t.value)}>
              <Text
                style={[
                  styles.filterTabText,
                  filterType === t.value && styles.filterTabTextActive,
                ]}>
                {t.label}
                {filterType === t.value ? '' : ` (${documents.filter(d => d.documentType === t.value).length})`}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.list}>
          {filteredDocuments.length === 0 ? (
            <View style={styles.emptyState}>
              <Icon name="description" size={48} color={Colors.textTertiary} />
              <Text style={styles.emptyText}>No documents match your filters</Text>
            </View>
          ) : (
            filteredDocuments.map(doc => {
              const customer = getCustomerById(doc.customerId);
              const vehicle = doc.vehicleId ? getVehicleById(doc.vehicleId) : null;
              const uploadedDate = doc.uploadedDate
                ? new Date(doc.uploadedDate).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })
                : '—';
              return (
                <View key={doc.id} style={styles.card}>
                  <View style={styles.cardHeader}>
                    <View style={styles.cardHeaderLeft}>
                      <Text style={styles.customerName} numberOfLines={1}>
                        {customer?.name || 'Unknown'}
                      </Text>
                      <Text style={styles.meta}>
                        {getDocTypeLabel(doc.documentType)}
                        {vehicle ? ` • ${vehicle.name}` : ''}
                      </Text>
                    </View>
                    <StatusBadge
                      status={(doc.status || 'unknown').charAt(0).toUpperCase() + (doc.status || 'unknown').slice(1)}
                      variant={getStatusVariant(doc.status)}
                    />
                  </View>
                  <View style={styles.cardRow}>
                    <Text style={styles.label}>Uploaded:</Text>
                    <Text style={styles.value}>{uploadedDate}</Text>
                  </View>
                  <View style={styles.actions}>
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => openViewModal(doc.id)}>
                      <Icon name="visibility" size={isLargeDevice ? 22 : 18} color={Colors.primary} />
                      <Text style={styles.actionText} numberOfLines={1} adjustsFontSizeToFit>View</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => openEditModal(doc.id)}>
                      <Icon name="edit" size={isLargeDevice ? 22 : 18} color={Colors.text} />
                      <Text style={styles.actionText} numberOfLines={1} adjustsFontSizeToFit>Edit</Text>
                    </TouchableOpacity>
                    {/* If uploaded (pending), show both. If approved, show reject. If rejected, show approve. */}
                    {(doc.status === 'uploaded' || doc.status === 'rejected') && (
                      <TouchableOpacity
                        style={styles.actionBtn}
                        onPress={() => handleApprove(doc.id)}>
                        <Icon name="check-circle" size={isLargeDevice ? 22 : 18} color={Colors.success} />
                        <Text style={[styles.actionText, { color: Colors.success }]} numberOfLines={1} adjustsFontSizeToFit>Approve</Text>
                      </TouchableOpacity>
                    )}
                    {(doc.status === 'uploaded' || doc.status === 'approved') && (
                      <TouchableOpacity
                        style={styles.actionBtn}
                        onPress={() => handleReject(doc.id)}>
                        <Icon name="cancel" size={isLargeDevice ? 22 : 18} color={Colors.danger} />
                        <Text style={[styles.actionText, { color: Colors.danger }]} numberOfLines={1} adjustsFontSizeToFit>Reject</Text>
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => handleDelete(doc.id)}>
                      <Icon name="delete" size={isLargeDevice ? 22 : 18} color={Colors.danger} />
                      <Text style={[styles.actionText, { color: Colors.danger }]} numberOfLines={1} adjustsFontSizeToFit>Delete</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      <TouchableOpacity style={[styles.fab, { bottom: 110 }]} onPress={openAddModal} activeOpacity={0.8}>
        <Icon name="add" size={28} color={Colors.textInverse} />
      </TouchableOpacity>

      {/* Filter Modal */}
      <Modal
        visible={showFilterModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowFilterModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter Documents</Text>
              <TouchableOpacity onPress={() => setShowFilterModal(false)} style={styles.modalClose}>
                <Icon name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              <Text style={styles.filterSectionTitle}>Document Type</Text>
              <View style={styles.filterOptions}>
                {['all', ...DOCUMENT_TYPES.map(t => t.value)].map(type => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.filterOption,
                      filterType === type && styles.filterOptionActive,
                    ]}
                    onPress={() => setFilterType(type)}>
                    <Text
                      style={[
                        styles.filterOptionText,
                        filterType === type && styles.filterOptionTextActive,
                      ]}>
                      {type === 'all' ? 'All' : getDocTypeLabel(type)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={[styles.filterSectionTitle, { marginTop: 16 }]}>Status</Text>
              <View style={styles.filterOptions}>
                {['all', ...STATUS_OPTIONS.map(s => s.value)].map(st => (
                  <TouchableOpacity
                    key={st}
                    style={[
                      styles.filterOption,
                      filterStatus === st && styles.filterOptionActive,
                    ]}
                    onPress={() => setFilterStatus(st)}>
                    <Text
                      style={[
                        styles.filterOptionText,
                        filterStatus === st && styles.filterOptionTextActive,
                      ]}>
                      {st === 'all' ? 'All' : st.charAt(0).toUpperCase() + st.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.resetButton}
                onPress={() => {
                  setFilterType('all');
                  setFilterStatus('all');
                }}>
                <Text style={styles.resetButtonText}>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.applyButton}
                onPress={() => setShowFilterModal(false)}>
                <Text style={styles.applyButtonText}>Apply</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Document Modal */}
      <Modal
        visible={showAddModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAddModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Document</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)} style={styles.modalClose}>
                <Icon name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              <Text style={styles.pickerLabel}>Customer</Text>
              <TouchableOpacity
                style={styles.selectTouch}
                onPress={() => setShowCustomerPicker(true)}>
                <Text
                  style={[
                    styles.selectTouchText,
                    !addForm.customerId && styles.selectTouchPlaceholder,
                  ]}
                  numberOfLines={1}>
                  {addForm.customerId
                    ? getCustomerById(addForm.customerId)?.name || addForm.customerId
                    : 'Select customer'}
                </Text>
                <Icon name="arrow-drop-down" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
              {showCustomerPicker && (
                <View style={styles.pickerContainer}>
                  <ScrollView
                    style={styles.pickerList}
                    nestedScrollEnabled={true}
                    keyboardShouldPersistTaps="handled"
                  >
                    {customers.map(c => (
                      <TouchableOpacity
                        key={c.id}
                        style={styles.pickerItem}
                        onPress={() => {
                          setAddForm(prev => ({ ...prev, customerId: c.id }));
                          setShowCustomerPicker(false);
                        }}>
                        <Text style={styles.pickerItemText} numberOfLines={1}>{c.name}</Text>
                      </TouchableOpacity>
                    ))}
                    <TouchableOpacity
                      style={styles.pickerItem}
                      onPress={() => setShowCustomerPicker(false)}>
                      <Text style={[styles.pickerItemText, { color: Colors.textSecondary }]}>
                        Cancel
                      </Text>
                    </TouchableOpacity>
                  </ScrollView>
                </View>
              )}
              {addErrors.customerId ? (
                <Text style={styles.errorText}>{addErrors.customerId}</Text>
              ) : null}
              <Text style={styles.pickerLabel}>Document Type</Text>
              <View style={styles.typeRow}>
                {DOCUMENT_TYPES.map(t => (
                  <TouchableOpacity
                    key={t.value}
                    style={[
                      styles.typeOption,
                      addForm.documentType === t.value && styles.typeOptionActive,
                    ]}
                    onPress={() => setAddForm(prev => ({ ...prev, documentType: t.value }))}>
                    <Text
                      style={[
                        styles.typeOptionText,
                        addForm.documentType === t.value && styles.typeOptionTextActive,
                      ]}>
                      {t.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.pickerLabel}>Upload File</Text>
              <View style={styles.uploadRow}>
                <TouchableOpacity
                  style={styles.uploadBtn}
                  onPress={() => pickImage('camera', uri => setAddForm(prev => ({ ...prev, fileUri: uri })))}>
                  <Icon name="camera-alt" size={24} color={Colors.primary} />
                  <Text style={styles.uploadBtnText}>Camera</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.uploadBtn}
                  onPress={() => pickImage('gallery', uri => setAddForm(prev => ({ ...prev, fileUri: uri })))}>
                  <Icon name="photo-library" size={24} color={Colors.primary} />
                  <Text style={styles.uploadBtnText}>Gallery</Text>
                </TouchableOpacity>
              </View>
              {addForm.fileUri ? (
                <View style={styles.previewWrap}>
                  <Image source={{ uri: getImageUrl(addForm.fileUri) }} style={styles.previewImg} resizeMode="contain" />
                  <TouchableOpacity
                    style={styles.removePreview}
                    onPress={() => setAddForm(prev => ({ ...prev, fileUri: null }))}>
                    <Icon name="close" size={18} color={Colors.textInverse} />
                  </TouchableOpacity>
                </View>
              ) : null}
              {addErrors.fileUri ? (
                <Text style={styles.errorText}>{addErrors.fileUri}</Text>
              ) : null}
            </ScrollView>
            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setShowAddModal(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.submitButton} onPress={handleAddSubmit}>
                <Text style={styles.applyButtonText}>Submit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Edit Document Modal */}
      <Modal
        visible={showEditModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowEditModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Document</Text>
              <TouchableOpacity
                onPress={() => {
                  setShowEditModal(false);
                  setSelectedDocId(null);
                }}
                style={styles.modalClose}>
                <Icon name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              <Text style={styles.pickerLabel}>Replace file (optional)</Text>
              <View style={styles.uploadRow}>
                <TouchableOpacity
                  style={styles.uploadBtn}
                  onPress={() =>
                    pickImage('camera', uri => setEditForm(prev => ({ ...prev, fileUri: uri })))
                  }>
                  <Icon name="camera-alt" size={24} color={Colors.primary} />
                  <Text style={styles.uploadBtnText}>Camera</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.uploadBtn}
                  onPress={() =>
                    pickImage('gallery', uri => setEditForm(prev => ({ ...prev, fileUri: uri })))
                  }>
                  <Icon name="photo-library" size={24} color={Colors.primary} />
                  <Text style={styles.uploadBtnText}>Gallery</Text>
                </TouchableOpacity>
              </View>
              {editForm.fileUri ? (
                <View style={styles.previewWrap}>
                  <Image source={{ uri: getImageUrl(editForm.fileUri) }} style={styles.previewImg} resizeMode="contain" />
                </View>
              ) : null}
              <Text style={styles.pickerLabel}>Status</Text>
              <View style={styles.typeRow}>
                {STATUS_OPTIONS.map(s => (
                  <TouchableOpacity
                    key={s.value}
                    style={[
                      styles.typeOption,
                      editForm.status === s.value && styles.typeOptionActive,
                    ]}
                    onPress={() => setEditForm(prev => ({ ...prev, status: s.value }))}>
                    <Text
                      style={[
                        styles.typeOptionText,
                        editForm.status === s.value && styles.typeOptionTextActive,
                      ]}>
                      {s.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setShowEditModal(false);
                  setSelectedDocId(null);
                }}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.submitButton} onPress={handleEditSubmit}>
                <Text style={styles.applyButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* View Document Modal */}
      <Modal
        visible={showViewModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowViewModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>View Document</Text>
              <TouchableOpacity
                onPress={() => {
                  setShowViewModal(false);
                  setSelectedDocId(null);
                }}
                style={styles.modalClose}>
                <Icon name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              {selectedDocId && (() => {
                const doc = getDocumentById(selectedDocId);
                const customer = doc ? getCustomerById(doc.customerId) : null;
                if (!doc) return <Text style={styles.emptyText}>Document not found</Text>;
                return (
                  <>
                    <View style={styles.viewMeta}>
                      <Text style={styles.viewLabel}>Customer</Text>
                      <Text style={styles.viewValue}>{customer?.name || '—'}</Text>
                    </View>
                    <View style={styles.viewMeta}>
                      <Text style={styles.viewLabel}>Type</Text>
                      <Text style={styles.viewValue}>{getDocTypeLabel(doc.documentType)}</Text>
                    </View>
                    <View style={styles.viewMeta}>
                      <Text style={styles.viewLabel}>Status</Text>
                      <StatusBadge
                        status={(doc.status || 'unknown').charAt(0).toUpperCase() + (doc.status || 'unknown').slice(1)}
                        variant={getStatusVariant(doc.status)}
                      />
                    </View>
                    <View style={styles.viewMeta}>
                      <Text style={styles.viewLabel}>Uploaded</Text>
                      <Text style={styles.viewValue}>
                        {doc.uploadedDate
                          ? new Date(doc.uploadedDate).toLocaleDateString('en-US')
                          : '—'}
                      </Text>
                    </View>
                    {doc.fileUri ? (
                      <View style={styles.previewWrap}>
                        <Image source={{ uri: getImageUrl(doc.fileUri) }} style={styles.viewImg} resizeMode="contain" />
                      </View>
                    ) : (
                      <View style={styles.noPreview}>
                        <Icon name="description" size={48} color={Colors.textTertiary} />
                        <Text style={styles.noPreviewText}>No file attached</Text>
                      </View>
                    )}
                    <Button
                      title="Download"
                      variant="outline"
                      onPress={() => handleDownload(doc)}
                      icon={<Icon name="file-download" size={18} color={Colors.primary} />}
                      style={{ marginTop: 16 }}
                    />
                  </>
                );
              })()}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  scrollView: { flex: 1 },
  content: { padding: 20, paddingBottom: 120 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 16,
    height: 48,
    marginBottom: 16,
  },
  searchIcon: { marginRight: 12 },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: Colors.text,
    fontWeight: '500',
  },
  searchFilterButton: { padding: 4, marginLeft: 8 },
  filterTabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  filterTab: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterTabActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  filterTabTextActive: { color: Colors.textInverse },
  list: { marginBottom: 24 },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  cardHeaderLeft: { flex: 1, marginRight: 12 },
  customerName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  meta: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: { fontSize: 14, color: Colors.textSecondary, fontWeight: '500' },
  value: { fontSize: 14, color: Colors.text, fontWeight: '600' },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: isSmallDevice ? 10 : isLargeDevice ? 20 : 16,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    flexWrap: 'wrap',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: isSmallDevice ? 4 : 6,
    paddingVertical: 4,
  },
  actionText: { 
    fontSize: isSmallDevice ? 11 : isLargeDevice ? 15 : 13, 
    fontWeight: '600', 
    color: Colors.text 
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 12,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 110,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  modalTitle: { fontSize: 20, fontWeight: '700', color: Colors.text },
  modalClose: { padding: 4 },
  modalBody: { padding: 20 },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  filterSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  filterOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filterOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterOptionActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterOptionText: { fontSize: 14, fontWeight: '600', color: Colors.text },
  filterOptionTextActive: { color: Colors.textInverse },
  resetButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  resetButtonText: { fontSize: 16, fontWeight: '600', color: Colors.text },
  applyButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  applyButtonText: { fontSize: 16, fontWeight: '600', color: Colors.textInverse },
  pickerLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
    marginTop: 8,
  },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typeOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  typeOptionActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  typeOptionText: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary },
  typeOptionTextActive: { color: Colors.textInverse },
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
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: Colors.surfaceElevated,
    position: 'relative',
  },
  previewImg: { width: '100%', height: '100%' },
  removePreview: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewImg: { width: '100%', height: 240 },
  noPreview: {
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 12,
  },
  noPreviewText: { fontSize: 14, color: Colors.textSecondary, marginTop: 8 },
  viewMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  viewLabel: { fontSize: 14, color: Colors.textSecondary, fontWeight: '500' },
  viewValue: { fontSize: 14, color: Colors.text, fontWeight: '600' },
  errorText: { fontSize: 12, color: Colors.danger, marginBottom: 8 },
  selectTouch: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    minHeight: 40,
    marginBottom: 8,
  },
  selectTouchText: { fontSize: 14, color: Colors.text, fontWeight: '500', flex: 1 },
  selectTouchPlaceholder: { color: Colors.textTertiary },
  pickerList: {
    maxHeight: 200,
    backgroundColor: Colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 12,
  },
  pickerItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  pickerItemText: { fontSize: 14, color: Colors.text, fontWeight: '500' },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  cancelButtonText: { fontSize: 16, fontWeight: '600', color: Colors.text },
  submitButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  pickerContainer: {
    position: 'absolute',
    top: 90, // Position it below the customer select touchable
    left: 20,
    right: 20,
    zIndex: 1000,
  },
  pickerList: {
    backgroundColor: Colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    maxHeight: 200,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  pickerItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  pickerItemText: { fontSize: 14, color: Colors.text, fontWeight: '500' },
  uploadRow: { 
    flexDirection: 'row', 
    gap: 12, 
    marginBottom: 12,
    minHeight: 80,
  },
  uploadBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  uploadBtnText: { fontSize: 12, fontWeight: '600', color: Colors.primary, marginTop: 4 },
  pickerLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 8,
    marginTop: 16,
  },
  modalBody: { padding: 20, paddingBottom: 40 },
  viewLabel: { fontSize: 14, color: Colors.textSecondary, fontWeight: '500' },
  viewValue: { fontSize: 15, color: Colors.text, fontWeight: '600' },
  viewImg: { width: '100%', height: 260, borderRadius: 12 },
  noPreview: {
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 12,
  },
  noPreviewText: { fontSize: 14, color: Colors.textSecondary, marginTop: 8 },
});

export default DocumentListScreen;
