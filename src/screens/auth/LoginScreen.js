import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
const { width, height } = Dimensions.get('window');
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { CommonStyles } from '../../constants/styles';
import { Colors } from '../../constants/colors';
import Input from '../../components/Input';
import Button from '../../components/Button';
import DarkCard from '../../components/DarkCard';
import Icon from '@expo/vector-icons/MaterialIcons';
import { authAPI, settingsAPI } from '../../services/api';

const LoginScreen = ({ navigation, setIsAuthenticated }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);

  useEffect(() => {
    checkBiometrics();
  }, []);

  const checkBiometrics = async () => {
    try {
      // 1. Check if hardware supports biometrics
      const compatible = await LocalAuthentication.hasHardwareAsync();
      setIsBiometricSupported(compatible);

      if (compatible) {
        // 2. Check if we have saved credentials (implies biometrics were enabled)
        // We DO NOT call the API here to avoid 401 error
        const savedUsername = await SecureStore.getItemAsync('user_username');
        const savedPassword = await SecureStore.getItemAsync('user_password');

        if (savedUsername && savedPassword) {
          // 3. Automatically trigger biometric prompt if credentials exist
          handleBiometricAuth(savedUsername, savedPassword);
        }
      }
    } catch (error) {
      console.error('Biometric check error:', error);
    }
  };

  const handleBiometricAuth = async (savedUsername, savedPassword) => {
    try {
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      if (!enrolled) return;

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Login with Biometrics',
        fallbackLabel: 'Use Password',
      });

      if (result.success) {
        setIsLoading(true);
        try {
          const response = await authAPI.login(savedUsername, savedPassword);
          console.log('Biometric login successful:', response);
          setIsAuthenticated(true);
        } catch (error) {
          const errMsg = 'Biometric login failed. Please use password.';
          setErrorMessage(errMsg);
        }
      }
    } catch (error) {
      console.error('Biometric auth error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUsernameChange = (text) => {
    setUsername(text);
    if (errorMessage) setErrorMessage('');
  };

  const handlePasswordChange = (text) => {
    setPassword(text);
    if (errorMessage) setErrorMessage('');
  };

  const handleLogin = async () => {
    setErrorMessage('');

    if (username.trim() === '' || password.trim() === '') {
      setErrorMessage('Please enter username and password');
      return;
    }

    try {
      setIsLoading(true);
      const response = await authAPI.login(username, password);
      console.log('Login successful:', response);

      // Now that we ARE logged in (token is set), check if biometric is enabled on server
      try {
        const securitySettings = await settingsAPI.getSecurity();
        if (securitySettings?.biometricLogin) {
          // Save credentials for next time
          await SecureStore.setItemAsync('user_username', username);
          await SecureStore.setItemAsync('user_password', password);
        } else {
          // Clear if disabled
          await SecureStore.deleteItemAsync('user_username');
          await SecureStore.deleteItemAsync('user_password');
        }
      } catch (sErr) {
        console.warn('Failed to fetch/save biometric settings after login:', sErr);
      }

      setIsAuthenticated(true);
    } catch (error) {
      let errMsg = 'An unexpected error occurred. Please try again.';
      
      if (error.response) {
        // The request was made and the server responded with a status code outside 2xx
        if (error.response.status === 401) {
          errMsg = error.response.data?.message || 'Incorrect username or password.';
        } else if (error.response.data && error.response.data.message) {
          errMsg = error.response.data.message;
        } else {
          errMsg = `Server error: ${error.response.status}`;
        }
      } else if (error.request) {
        // The request was made but no response was received
        errMsg = 'Network error. Please check your connection to the server.';
      } else {
        // Something happened in setting up the request
        errMsg = error.message || 'Error processing request.';
      }

      setErrorMessage(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.logoContainer}>
          <View style={styles.logoIconContainer}>
            <Image
              source={require('../../assets/logo.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.appName}>Car Rental Management</Text>
          <Text style={styles.tagline}>Manage your fleet with ease</Text>
        </View>

        <DarkCard style={styles.formCard}>
          <Input
            label="Username"
            value={username}
            onChangeText={handleUsernameChange}
            placeholder="Enter username"
            autoCapitalize="none"
          />

          <Input
            label="Password"
            value={password}
            onChangeText={handlePasswordChange}
            placeholder="Enter password"
            secureTextEntry={!showPassword}
            rightIcon={
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Icon
                  name={showPassword ? 'visibility' : 'visibility-off'}
                  size={24}
                  color={Colors.textSecondary}
                />
              </TouchableOpacity>
            }
          />

          {errorMessage ? (
            <View style={styles.errorContainer}>
              <Icon name="error" size={18} color={Colors.danger} style={styles.errorIcon} />
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          <Button
            title={isLoading ? "Logging in..." : "Login"}
            onPress={handleLogin}
            disabled={isLoading}
            style={styles.loginButton}
            icon={isLoading ? <ActivityIndicator size="small" color={Colors.textInverse} /> : <Icon name="lock-open" size={18} color={Colors.textInverse} />}
          />

          {/* Change Password Link */}
          <TouchableOpacity
            style={styles.changePwdLink}
            onPress={() => navigation.navigate('ChangePassword')}
          >
            <Icon name="lock-reset" size={16} color={Colors.primary} />
            <Text style={styles.changePwdText}>Change Password</Text>
          </TouchableOpacity>

          {isBiometricSupported && (
            <TouchableOpacity
              style={styles.biometricButton}
              onPress={async () => {
                const savedUsername = await SecureStore.getItemAsync('user_username');
                const savedPassword = await SecureStore.getItemAsync('user_password');
                if (savedUsername && savedPassword) {
                  handleBiometricAuth(savedUsername, savedPassword);
                } else {
                  Alert.alert('Biometrics', 'Please login manually once to enable biometric login for this device.');
                }
              }}
            >
              <Icon name="fingerprint" size={32} color={Colors.primary} />
              <Text style={styles.biometricText}>Use Biometric Login</Text>
            </TouchableOpacity>
          )}

          <Text style={styles.demoText}>
            Username: admin{'\n'}Password: admin123
          </Text>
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
    justifyContent: 'center',
    padding: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoIconContainer: {
    width: width * 0.35,
    height: width * 0.35,
    borderRadius: (width * 0.35) / 4,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: height * 0.03,
    borderWidth: 2,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  appName: {
    fontSize: width > 400 ? 32 : 28,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 8,
    letterSpacing: -1,
  },
  tagline: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  formCard: {
    marginHorizontal: 0,
  },
  loginButton: {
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
  errorIcon: {
    marginRight: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 14,
    color: Colors.danger,
    fontWeight: '500',
  },
  changePwdLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
    gap: 6,
    paddingVertical: 4,
  },
  changePwdText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
  },
  biometricButton: {
    alignItems: 'center',
    marginTop: 20,
    gap: 8,
  },
  biometricText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
  },
  demoText: {
    fontSize: 12,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: 20,
    fontStyle: 'italic',
  },
});

export default LoginScreen;
