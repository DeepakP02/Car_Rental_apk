import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity, Alert } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { CommonStyles } from '../../constants/styles';
import { Colors } from '../../constants/colors';
import DarkCard from '../../components/DarkCard';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Icon from '@expo/vector-icons/MaterialIcons';
import { settingsAPI, authAPI } from '../../services/api';

const PrivacySecurityScreen = ({ navigation }) => {
  const [security, setSecurity] = useState({
    twoFactorAuth: false,
    biometricLogin: false,
    autoLock: true,
    lockTimeout: '5',
    dataEncryption: true,
  });

  const [password, setPassword] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [loading, setLoading] = useState(false);
  const [passLoading, setPassLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const data = await settingsAPI.getSecurity();
      if (data) {
        setSecurity(prev => ({ ...prev, ...data }));
      }
    } catch (error) {
      console.error('Error fetching security settings:', error);
      Alert.alert('Error', 'Failed to load security settings');
    } finally {
      setLoading(false);
    }
  };

  const handleBiometricToggle = async (value) => {
    if (value) {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (!hasHardware || !isEnrolled) {
        Alert.alert(
          'Biometrics Not Available',
          'Please ensure your device has a fingerprint or face ID sensor and you have at least one biometric enrolled.'
        );
        return;
      }

      setSecurity({ ...security, biometricLogin: true });
      Alert.alert(
        'Biometrics Enabled',
        'You will be prompted to use biometrics on your next login after a successful manual login.'
      );
    } else {
      setSecurity({ ...security, biometricLogin: false });
      // Clear saved credentials
      await SecureStore.deleteItemAsync('user_username');
      await SecureStore.deleteItemAsync('user_password');
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      await settingsAPI.updateSecurity(security);
      Alert.alert('Success', 'Security settings updated successfully');
    } catch (error) {
      console.error('Error saving security settings:', error);
      Alert.alert('Error', 'Failed to update security settings');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!password.currentPassword || !password.newPassword || !password.confirmPassword) {
      Alert.alert('Error', 'Please fill all password fields');
      return;
    }

    if (password.newPassword !== password.confirmPassword) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }

    try {
      setPassLoading(true);
      await authAPI.changePassword(password.currentPassword, password.newPassword);
      Alert.alert('Success', 'Password changed successfully');
      setPassword({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      console.error('Error changing password:', error);
      Alert.alert('Error', error.response?.data?.message || 'Failed to change password');
    } finally {
      setPassLoading(false);
    }
  };

  const SecurityRow = ({ icon, label, description, value, onValueChange, iconColor }) => (
    <>
      <View style={styles.securityRow}>
        <View style={styles.securityLeft}>
          <View style={[styles.securityIconContainer, { backgroundColor: iconColor + '15' }]}>
            <Icon name={icon} size={20} color={iconColor} />
          </View>
          <View style={styles.securityText}>
            <Text style={styles.securityLabel}>{label}</Text>
            {description && <Text style={styles.securityDescription}>{description}</Text>}
          </View>
        </View>
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{ false: Colors.border, true: Colors.danger }}
          thumbColor={Colors.surface}
          disabled={loading}
        />
      </View>
      <View style={styles.divider} />
    </>
  );

  return (
    <ScrollView style={CommonStyles.container} contentContainerStyle={styles.content}>
      {/* Security Settings */}
      <DarkCard style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={[styles.iconContainer, { backgroundColor: Colors.danger + '15' }]}>
            <Icon name="lock" size={24} color={Colors.danger} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Security Settings</Text>
            <Text style={styles.cardSubtitle}>Manage your account security</Text>
          </View>
        </View>

        <View style={styles.securitySection}>
          <SecurityRow
            icon="security"
            label="Two-Factor Authentication"
            description="Add an extra layer of security"
            value={security.twoFactorAuth}
            onValueChange={value => setSecurity({ ...security, twoFactorAuth: value })}
            iconColor={Colors.danger}
          />
          <SecurityRow
            icon="fingerprint"
            label="Biometric Login"
            description="Use fingerprint or face ID"
            value={security.biometricLogin}
            onValueChange={handleBiometricToggle}
            iconColor={Colors.danger}
          />
          <SecurityRow
            icon="lock-clock"
            label="Auto Lock"
            description="Automatically lock app after inactivity"
            value={security.autoLock}
            onValueChange={value => setSecurity({ ...security, autoLock: value })}
            iconColor={Colors.danger}
          />
          {security.autoLock && (
            <View style={styles.inputRow}>
              <Input
                label="Lock Timeout (minutes)"
                value={security.lockTimeout}
                onChangeText={text => setSecurity({ ...security, lockTimeout: text })}
                placeholder="5"
                keyboardType="numeric"
                editable={!loading}
              />
            </View>
          )}
          <SecurityRow
            icon="enhanced-encryption"
            label="Data Encryption"
            description="Encrypt sensitive data"
            value={security.dataEncryption}
            onValueChange={value => setSecurity({ ...security, dataEncryption: value })}
            iconColor={Colors.danger}
          />
        </View>
        <Button
          title={loading ? 'Saving...' : 'Save Settings'}
          onPress={handleSave}
          disabled={loading}
          style={styles.saveButton}
          icon={!loading && <Icon name="save" size={18} color={Colors.textInverse} />}
        />
      </DarkCard>

      {/* Change Password */}
      <DarkCard style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={[styles.iconContainer, { backgroundColor: Colors.primary + '15' }]}>
            <Icon name="vpn-key" size={24} color={Colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Change Password</Text>
            <Text style={styles.cardSubtitle}>Update your account password</Text>
          </View>
        </View>

        <View style={styles.passwordSection}>
          <Input
            label="Current Password"
            value={password.currentPassword}
            onChangeText={text => setPassword({ ...password, currentPassword: text })}
            placeholder="Enter current password"
            secureTextEntry={!showCurrentPassword}
            editable={!passLoading}
            rightIcon={
              <TouchableOpacity onPress={() => setShowCurrentPassword(!showCurrentPassword)}>
                <Icon
                  name={showCurrentPassword ? 'visibility' : 'visibility-off'}
                  size={24}
                  color={Colors.textSecondary}
                />
              </TouchableOpacity>
            }
          />
          <Input
            label="New Password"
            value={password.newPassword}
            onChangeText={text => setPassword({ ...password, newPassword: text })}
            placeholder="Enter new password"
            secureTextEntry={!showNewPassword}
            editable={!passLoading}
            rightIcon={
              <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)}>
                <Icon
                  name={showNewPassword ? 'visibility' : 'visibility-off'}
                  size={24}
                  color={Colors.textSecondary}
                />
              </TouchableOpacity>
            }
          />
          <Input
            label="Confirm New Password"
            value={password.confirmPassword}
            onChangeText={text => setPassword({ ...password, confirmPassword: text })}
            placeholder="Confirm new password"
            secureTextEntry={!showConfirmPassword}
            editable={!passLoading}
            rightIcon={
              <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                <Icon
                  name={showConfirmPassword ? 'visibility' : 'visibility-off'}
                  size={24}
                  color={Colors.textSecondary}
                />
              </TouchableOpacity>
            }
          />
        </View>

        <Button
          title={passLoading ? 'Changing...' : 'Change Password'}
          onPress={handleChangePassword}
          disabled={passLoading}
          style={styles.saveButton}
          icon={!passLoading && <Icon name="lock-reset" size={18} color={Colors.textInverse} />}
        />
      </DarkCard>

      {/* Privacy Settings */}
      <DarkCard style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={[styles.iconContainer, { backgroundColor: Colors.secondary + '15' }]}>
            <Icon name="privacy-tip" size={24} color={Colors.secondary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Privacy Settings</Text>
            <Text style={styles.cardSubtitle}>Control your data privacy</Text>
          </View>
        </View>

        <View style={styles.privacySection}>
          <TouchableOpacity style={styles.privacyItem} onPress={() => Alert.alert('Cache Cleared')}>
            <View style={styles.privacyLeft}>
              <Icon name="delete-outline" size={20} color={Colors.textSecondary} />
              <Text style={styles.privacyLabel}>Clear Cache</Text>
            </View>
            <Icon name="chevron-right" size={20} color={Colors.textTertiary} />
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.privacyItem} onPress={() => Alert.alert('Backup Started')}>
            <View style={styles.privacyLeft}>
              <Icon name="storage" size={20} color={Colors.textSecondary} />
              <Text style={styles.privacyLabel}>Data Backup</Text>
            </View>
            <Icon name="chevron-right" size={20} color={Colors.textTertiary} />
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.privacyItem} onPress={() => Alert.alert('Delete Account', 'Are you sure?')}>
            <View style={styles.privacyLeft}>
              <Icon name="delete-forever" size={20} color={Colors.danger} />
              <Text style={[styles.privacyLabel, { color: Colors.danger }]}>Delete Account</Text>
            </View>
            <Icon name="chevron-right" size={20} color={Colors.textTertiary} />
          </TouchableOpacity>
        </View>
      </DarkCard>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  card: {
    marginBottom: 16,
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
  securitySection: {
    marginBottom: 8,
  },
  securityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  securityLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  securityIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  securityText: {
    flex: 1,
  },
  securityLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  securityDescription: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
  },
  inputRow: {
    marginTop: 8,
    marginBottom: 8,
  },
  passwordSection: {
    gap: 16,
    marginBottom: 24,
  },
  privacySection: {
    marginBottom: 8,
  },
  privacyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  privacyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  privacyLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  saveButton: {
    marginTop: 8,
  },
});

export default PrivacySecurityScreen;
