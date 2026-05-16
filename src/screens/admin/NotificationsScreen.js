import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, Alert } from 'react-native';
import { CommonStyles } from '../../constants/styles';
import { Colors } from '../../constants/colors';
import DarkCard from '../../components/DarkCard';
import Button from '../../components/Button';
import Icon from '@expo/vector-icons/MaterialIcons';
import { settingsAPI } from '../../services/api';

const NotificationsScreen = ({ navigation }) => {
  const [notifications, setNotifications] = useState({
    rentalReminders: true,
    paymentDue: true,
    paymentReceived: true,
    maintenanceAlerts: true,
    newRentals: true,
    overdueRentals: true,
    emailNotifications: true,
    smsNotifications: false,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const data = await settingsAPI.getNotifications();
      if (data) {
        setNotifications(prev => ({ ...prev, ...data }));
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
      Alert.alert('Error', 'Failed to load notification settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      await settingsAPI.updateNotifications(notifications);
      Alert.alert('Success', 'Notification settings updated successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      console.error('Error saving notifications:', error);
      Alert.alert('Error', 'Failed to update notification settings');
    } finally {
      setLoading(false);
    }
  };

  const NotificationRow = ({ icon, label, description, value, onValueChange, iconColor }) => (
    <>
      <View style={styles.notificationRow}>
        <View style={styles.notificationLeft}>
          <View style={[styles.notificationIconContainer, { backgroundColor: iconColor + '15' }]}>
            <Icon name={icon} size={20} color={iconColor} />
          </View>
          <View style={styles.notificationText}>
            <Text style={styles.notificationLabel}>{label}</Text>
            {description && <Text style={styles.notificationDescription}>{description}</Text>}
          </View>
        </View>
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{ false: Colors.border, true: Colors.warning }}
          thumbColor={Colors.surface}
        />
      </View>
      <View style={styles.divider} />
    </>
  );

  return (
    <ScrollView style={CommonStyles.container} contentContainerStyle={styles.content}>
      <DarkCard>
        <View style={styles.cardHeader}>
          <View style={[styles.iconContainer, { backgroundColor: Colors.warning + '15' }]}>
            <Icon name="notifications" size={24} color={Colors.warning} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Notifications</Text>
            <Text style={styles.cardSubtitle}>Manage your notification preferences</Text>
          </View>
        </View>

        <View style={styles.notificationsSection}>
          <Text style={styles.sectionLabel}>Rental Notifications</Text>
          <NotificationRow
            icon="schedule"
            label="Rental Reminders"
            description="Get reminders for upcoming rentals"
            value={notifications.rentalReminders}
            onValueChange={value => setNotifications({ ...notifications, rentalReminders: value })}
            iconColor={Colors.primary}
          />
          <NotificationRow
            icon="receipt"
            label="New Rentals"
            description="Notify when new rental is created"
            value={notifications.newRentals}
            onValueChange={value => setNotifications({ ...notifications, newRentals: value })}
            iconColor={Colors.primary}
          />
          <NotificationRow
            icon="warning"
            label="Overdue Rentals"
            description="Alert for overdue rentals"
            value={notifications.overdueRentals}
            onValueChange={value => setNotifications({ ...notifications, overdueRentals: value })}
            iconColor={Colors.danger}
          />

          <Text style={[styles.sectionLabel, { marginTop: 16 }]}>Payment Notifications</Text>
          <NotificationRow
            icon="payment"
            label="Payment Due"
            description="Reminders for due payments"
            value={notifications.paymentDue}
            onValueChange={value => setNotifications({ ...notifications, paymentDue: value })}
            iconColor={Colors.warning}
          />
          <NotificationRow
            icon="check-circle"
            label="Payment Received"
            description="Confirm when payment is received"
            value={notifications.paymentReceived}
            onValueChange={value => setNotifications({ ...notifications, paymentReceived: value })}
            iconColor={Colors.success}
          />

          <Text style={[styles.sectionLabel, { marginTop: 16 }]}>Other Notifications</Text>
          <NotificationRow
            icon="build"
            label="Maintenance Alerts"
            description="Vehicle maintenance reminders"
            value={notifications.maintenanceAlerts}
            onValueChange={value => setNotifications({ ...notifications, maintenanceAlerts: value })}
            iconColor={Colors.warning}
          />

          <Text style={[styles.sectionLabel, { marginTop: 16 }]}>Notification Channels</Text>
          <NotificationRow
            icon="email"
            label="Email Notifications"
            description="Receive notifications via email"
            value={notifications.emailNotifications}
            onValueChange={value => setNotifications({ ...notifications, emailNotifications: value })}
            iconColor={Colors.primary}
          />
          <NotificationRow
            icon="sms"
            label="SMS Notifications"
            description="Receive notifications via SMS"
            value={notifications.smsNotifications}
            onValueChange={value => setNotifications({ ...notifications, smsNotifications: value })}
            iconColor={Colors.secondary}
          />
        </View>

        <Button
          title={loading ? 'Saving...' : 'Save Preferences'}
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
    paddingBottom: 40,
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
  notificationsSection: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
    marginTop: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  notificationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  notificationLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  notificationIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationText: {
    flex: 1,
  },
  notificationLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  notificationDescription: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
  },
  saveButton: {
    marginTop: 8,
  },
});

export default NotificationsScreen;
