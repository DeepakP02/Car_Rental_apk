import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity, Image } from 'react-native';
import { CommonStyles } from '../../constants/styles';
import { Colors } from '../../constants/colors';
import DarkCard from '../../components/DarkCard';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Icon from '@expo/vector-icons/MaterialIcons';
import * as ImagePicker from 'expo-image-picker';
import { settingsAPI, getImageUrl, documentsAPI } from '../../services/api';

const BusinessInformationScreen = ({ navigation }) => {
  const [businessInfo, setBusinessInfo] = useState({
    name: '',
    address: '',
    phone: '',
    email: '',
    taxId: '',
    logo: null,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const data = await settingsAPI.getBusinessInfo();
      if (data) {
        setBusinessInfo(prev => ({ ...prev, ...data }));
      }
    } catch (error) {
      console.error('Error fetching business info:', error);
      Alert.alert('Error', 'Failed to load business information');
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Storage permission is required to upload logo');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setBusinessInfo({ ...businessInfo, logo: result.assets[0].uri });
      }
    } catch (error) {
      console.error('ImagePicker Error:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      let updatedBusinessInfo = { ...businessInfo };

      // If logo is a local URI (starts with 'file://' or 'content://'), upload it first
      if (businessInfo.logo && (businessInfo.logo.startsWith('file://') || businessInfo.logo.startsWith('content://'))) {
        const formData = new FormData();
        const filename = businessInfo.logo.split('/').pop();
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image`;

        formData.append('file', {
          uri: businessInfo.logo,
          name: filename,
          type: type,
        });

        try {
          const uploadResponse = await documentsAPI.uploadGeneral(formData);
          if (uploadResponse && uploadResponse.fileUrl) {
            updatedBusinessInfo.logo = uploadResponse.fileUrl;
          }
        } catch (uploadErr) {
          console.error('Logo upload failed:', uploadErr);
          Alert.alert('Warning', 'Failed to upload logo to server, but saving other details.');
        }
      }

      await settingsAPI.updateBusinessInfo(updatedBusinessInfo);
      setBusinessInfo(updatedBusinessInfo); // Update local state with the new URL if any
      
      Alert.alert('Success', 'Business information updated successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      console.error('Error saving business info:', error);
      Alert.alert('Error', 'Failed to update business information');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={CommonStyles.container} contentContainerStyle={styles.content}>
      <DarkCard>
        <View style={styles.cardHeader}>
          <View style={[styles.iconContainer, { backgroundColor: Colors.primary + '15' }]}>
            <Icon name="business" size={24} color={Colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Business Information</Text>
            <Text style={styles.cardSubtitle}>Update your business details</Text>
          </View>
        </View>

        <View style={styles.logoSection}>
          <Text style={styles.label}>Business Logo</Text>
          <TouchableOpacity style={styles.logoPicker} onPress={pickImage}>
            {businessInfo.logo ? (
              <Image source={{ uri: getImageUrl(businessInfo.logo) }} style={styles.logoImage} />
            ) : (
              <View style={styles.logoPlaceholder}>
                <Icon name="add-a-photo" size={32} color={Colors.textTertiary} />
                <Text style={styles.logoPlaceholderText}>Upload Logo</Text>
              </View>
            )}
            <View style={styles.editBadge}>
              <Icon name="edit" size={14} color={Colors.textInverse} />
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.formSection}>
          <Input
            label="Business Name"
            value={businessInfo.name}
            onChangeText={text => setBusinessInfo({ ...businessInfo, name: text })}
            placeholder="Enter business name"
          />
          <Input
            label="Address"
            value={businessInfo.address}
            onChangeText={text => setBusinessInfo({ ...businessInfo, address: text })}
            placeholder="Enter business address"
            multiline
          />
          <Input
            label="Phone Number"
            value={businessInfo.phone}
            onChangeText={text => setBusinessInfo({ ...businessInfo, phone: text })}
            placeholder="Enter phone number"
            keyboardType="phone-pad"
          />
          <Input
            label="Email"
            value={businessInfo.email}
            onChangeText={text => setBusinessInfo({ ...businessInfo, email: text })}
            placeholder="Enter email address"
            keyboardType="email-address"
          />
          <Input
            label="Tax ID"
            value={businessInfo.taxId}
            onChangeText={text => setBusinessInfo({ ...businessInfo, taxId: text })}
            placeholder="Enter tax ID"
          />
        </View>

        <Button
          title={loading ? 'Saving...' : 'Save Changes'}
          onPress={handleSave}
          style={styles.saveButton}
          disabled={loading}
          icon={!loading && <Icon name="save" size={18} color={Colors.textInverse} />}
        />
      </DarkCard>
    </ScrollView>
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
    gap: 16,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  cardSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 12,
    alignSelf: 'flex-start',
  },
  logoPicker: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
    backgroundColor: Colors.surface,
  },
  logoImage: {
    width: '100%',
    height: '100%',
    borderRadius: 60,
  },
  logoPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoPlaceholderText: {
    fontSize: 12,
    color: Colors.textTertiary,
    marginTop: 8,
    fontWeight: '500',
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: Colors.primary,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: Colors.surface,
  },
  formSection: {
    gap: 16,
    marginBottom: 24,
  },
  saveButton: {
    marginTop: 8,
  },
});

export default BusinessInformationScreen;
