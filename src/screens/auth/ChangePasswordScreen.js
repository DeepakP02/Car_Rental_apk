import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialIcons';
import { Colors } from '../../constants/colors';
import { CommonStyles } from '../../constants/styles';
import Input from '../../components/Input';
import Button from '../../components/Button';
import DarkCard from '../../components/DarkCard';
import { authAPI } from '../../services/api';

const ChangePasswordScreen = ({ navigation }) => {
  const [username, setUsername] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleChangePassword = async () => {
    setErrorMessage('');
    setSuccessMessage('');

    if (!username.trim() || !currentPassword.trim() || !newPassword.trim() || !confirmPassword.trim()) {
      setErrorMessage('Please fill in all fields.');
      return;
    }

    if (newPassword.length < 6) {
      setErrorMessage('New password must be at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('New passwords do not match.');
      return;
    }

    try {
      setIsLoading(true);
      
      // 1. Silent Login to get a valid token (requires valid current credentials)
      console.log(`[PASS_RESET] Performing silent login for user: ${username}`);
      await authAPI.login(username, currentPassword);
      
      // 2. Call existing change password API (now we have a token from login)
      console.log('[PASS_RESET] Silent login success. Updating password...');
      await authAPI.changePassword(currentPassword, newPassword);
      
      // 3. Clear auth token immediately (logout)
      authAPI.logout();
      
      setSuccessMessage('Password updated successfully!');
      
      setTimeout(() => {
        Alert.alert(
          'Success',
          'Your password has been updated. Please login with your new password.',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      }, 500);
    } catch (error) {
      console.error('Password Update Flow Error:', error);
      const msg =
        error.response?.data?.message ||
        'Failed to update password. Please check your username and current password.';
      setErrorMessage(msg);
      
      // Safety: always ensure logged out if some error happened after login
      authAPI.logout();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={24} color={Colors.text} />
          </TouchableOpacity>
          <View style={styles.headerIconWrap}>
            <Icon name="lock" size={32} color={Colors.primary} />
          </View>
          <Text style={styles.title}>Update Password</Text>
          <Text style={styles.subtitle}>Enter your details to choose a new password</Text>
        </View>

        <DarkCard style={styles.card}>
          {/* Username */}
          <Input
            label="Username"
            value={username}
            onChangeText={(t) => { setUsername(t); setErrorMessage(''); }}
            placeholder="Enter your username"
            autoCapitalize="none"
          />

          {/* Current Password */}
          <Input
            label="Current Password"
            value={currentPassword}
            onChangeText={(t) => { setCurrentPassword(t); setErrorMessage(''); }}
            placeholder="Enter current password"
            secureTextEntry={!showCurrent}
            rightIcon={
              <TouchableOpacity onPress={() => setShowCurrent(!showCurrent)}>
                <Icon
                  name={showCurrent ? 'visibility' : 'visibility-off'}
                  size={22}
                  color={Colors.textSecondary}
                />
              </TouchableOpacity>
            }
          />

          {/* New Password */}
          <Input
            label="New Password"
            value={newPassword}
            onChangeText={(t) => { setNewPassword(t); setErrorMessage(''); }}
            placeholder="Enter new password"
            secureTextEntry={!showNew}
            rightIcon={
              <TouchableOpacity onPress={() => setShowNew(!showNew)}>
                <Icon
                  name={showNew ? 'visibility' : 'visibility-off'}
                  size={22}
                  color={Colors.textSecondary}
                />
              </TouchableOpacity>
            }
          />

          {/* Confirm New Password */}
          <Input
            label="Confirm New Password"
            value={confirmPassword}
            onChangeText={(t) => { setConfirmPassword(t); setErrorMessage(''); }}
            placeholder="Re-enter new password"
            secureTextEntry={!showConfirm}
            rightIcon={
              <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)}>
                <Icon
                  name={showConfirm ? 'visibility' : 'visibility-off'}
                  size={22}
                  color={Colors.textSecondary}
                />
              </TouchableOpacity>
            }
          />

          {/* Error Message */}
          {errorMessage ? (
            <View style={styles.errorContainer}>
              <Icon name="error" size={18} color={Colors.danger} style={styles.msgIcon} />
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          {/* Success Message */}
          {successMessage ? (
            <View style={styles.successContainer}>
              <Icon name="check-circle" size={18} color={'#4CAF50'} style={styles.msgIcon} />
              <Text style={styles.successText}>{successMessage}</Text>
            </View>
          ) : null}

          {/* Update Button */}
          <Button
            title={isLoading ? 'Updating...' : 'Update Password'}
            onPress={handleChangePassword}
            disabled={isLoading}
            style={styles.updateButton}
            icon={
              isLoading
                ? <ActivityIndicator size="small" color={Colors.textInverse} />
                : <Icon name="lock-reset" size={18} color={Colors.textInverse} />
            }
          />

          {/* Password hints */}
          <View style={styles.hintsWrap}>
            <View style={styles.hintRow}>
              <Icon name="info-outline" size={14} color={Colors.textTertiary} />
              <Text style={styles.hintText}>Requires your current password</Text>
            </View>
            <View style={styles.hintRow}>
              <Icon name="info-outline" size={14} color={Colors.textTertiary} />
              <Text style={styles.hintText}>Min. 6 characters for new password</Text>
            </View>
          </View>
        </DarkCard>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 60,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  backButton: {
    position: 'absolute',
    left: 0,
    top: 0,
    padding: 4,
  },
  headerIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.primary + '18',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: Colors.primary + '40',
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  card: {
    marginHorizontal: 0,
  },
  updateButton: {
    marginTop: 8,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.danger + '15',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
    borderWidth: 1,
    borderColor: Colors.danger + '40',
  },
  successContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CAF5015',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#4CAF5040',
  },
  msgIcon: {
    marginRight: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 14,
    color: Colors.danger,
    fontWeight: '500',
  },
  successText: {
    flex: 1,
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '500',
  },
  hintsWrap: {
    marginTop: 16,
    gap: 6,
  },
  hintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  hintText: {
    fontSize: 12,
    color: Colors.textTertiary,
  },
});

export default ChangePasswordScreen;
