import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CommonStyles } from '../../constants/styles';
import { Colors } from '../../constants/colors';
import DarkCard from '../../components/DarkCard';
import Icon from '@expo/vector-icons/MaterialIcons';
import { useAuth } from '../../context/AuthContext';
import { authAPI, settingsAPI } from '../../services/api';

const SettingsScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { setIsAuthenticated } = useAuth();
  const [profile, setProfile] = useState({
    name: 'Admin User',
    email: 'admin@carrental.com',
  });
  const [businessName, setBusinessName] = useState('Car Rental Management');

  useEffect(() => {
    const fetchInfo = async () => {
      try {
        const user = await authAPI.getProfile();
        if (user) {
          setProfile({
            name: user.full_name || user.username || 'Admin',
            email: user.email || '—',
          });
        }

        const biz = await settingsAPI.getBusinessInfo();
        if (biz && biz.name) {
          setBusinessName(biz.name);
        }
      } catch (e) {
        console.log('Error loading settings info', e);
      }
    };

    fetchInfo();

    // Add listener to refresh when screen comes into focus
    const unsubscribe = navigation.addListener('focus', fetchInfo);
    return unsubscribe;
  }, [navigation]);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: () => {
          authAPI.logout();
          setIsAuthenticated(false);
        },
      },
    ]);
  };

  const SettingsItem = ({ icon, iconColor, iconBg, title, onPress, showDivider = true }) => (
    <>
      <TouchableOpacity style={styles.settingsItem} onPress={onPress} activeOpacity={0.7}>
        <View style={[styles.settingsIconContainer, { backgroundColor: iconBg }]}>
          <Icon name={icon} size={20} color={iconColor} />
        </View>
        <Text style={styles.settingsItemTitle}>{title}</Text>
        <Icon name="chevron-right" size={20} color={Colors.textTertiary} />
      </TouchableOpacity>
      {showDivider && <View style={styles.settingsDivider} />}
    </>
  );

  return (
    <View style={[CommonStyles.container, { paddingTop: Math.max(insets.top, 20) }]}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>Manage your account and preferences</Text>
        </View>

        {/* User Profile Section */}
        <View style={styles.profileSection}>
          <View style={styles.profileContent}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {profile.name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{profile.name}</Text>
              <Text style={styles.profileEmail}>{profile.email}</Text>
            </View>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => navigation.navigate('EditProfile')}>
              <Text style={styles.editButtonText}>Edit</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Business Section */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Business</Text>
          <DarkCard style={styles.settingsCard}>
            <SettingsItem
              icon="business"
              iconColor={Colors.primary}
              iconBg={Colors.primary + '15'}
              title="Business Information"
              onPress={() => navigation.navigate('BusinessInformation')}
            />
            <SettingsItem
              icon="gavel"
              iconColor="#9333ea"
              iconBg="#9333ea15"
              title="Rental Rules"
              onPress={() => navigation.navigate('RentalRules')}
            />
            <SettingsItem
              icon="credit-card"
              iconColor={Colors.success}
              iconBg={Colors.success + '15'}
              title="Payment Methods"
              onPress={() => navigation.navigate('PaymentMethods')}
              showDivider={false}
            />
          </DarkCard>
        </View>

        {/* Preferences Section */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Preferences</Text>
          <DarkCard style={styles.settingsCard}>
            <SettingsItem
              icon="notifications"
              iconColor={Colors.warning}
              iconBg={Colors.warning + '15'}
              title="Notifications"
              onPress={() => navigation.navigate('Notifications')}
            />
            <SettingsItem
              icon="lock"
              iconColor={Colors.danger}
              iconBg={Colors.danger + '15'}
              title="Privacy & Security"
              onPress={() => navigation.navigate('PrivacySecurity')}
              showDivider={false}
            />
          </DarkCard>
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Support</Text>
          <DarkCard style={styles.settingsCard}>
            <SettingsItem
              icon="help-outline"
              iconColor={Colors.secondary}
              iconBg={Colors.secondary + '15'}
              title="Help & Support"
              onPress={() => navigation.navigate('HelpSupport')}
              showDivider={false}
            />
          </DarkCard>
        </View>

        {/* App Information */}
        <DarkCard style={styles.appInfoCard}>
          <Text style={styles.appInfoText}>Car Rental Management System</Text>
          <Text style={styles.appVersionText}>Version 1.0.0</Text>
        </DarkCard>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} activeOpacity={0.7}>
          <Icon name="logout" size={18} color={Colors.danger} />
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: 120,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  profileSection: {
    marginBottom: 24,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  profileContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textInverse,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  profileEmail: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  editButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  editButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.primary,
  },
  section: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '600',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingsCard: {
    padding: 0,
    overflow: 'hidden',
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  settingsIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  settingsItemTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  settingsDivider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginLeft: 72,
  },
  appInfoCard: {
    marginBottom: 24,
    alignItems: 'center',
    paddingVertical: 20,
  },
  appInfoText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
    marginBottom: 4,
  },
  appVersionText: {
    fontSize: 13,
    color: Colors.textTertiary,
    fontWeight: '500',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.danger,
    backgroundColor: Colors.surface,
    gap: 8,
  },
  logoutButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.danger,
  },
});

export default SettingsScreen;
