import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, Alert } from 'react-native';
import { CommonStyles } from '../../constants/styles';
import { Colors } from '../../constants/colors';
import DarkCard from '../../components/DarkCard';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Icon from '@expo/vector-icons/MaterialIcons';
import { settingsAPI } from '../../services/api';

const RentalRulesScreen = ({ navigation }) => {
  const [rules, setRules] = useState({
    insuranceRequired: false,
    minimumAge: '',
    maxRentalDays: '',
    depositRequired: false,
    defaultDeposit: '',
    lateFeePerDay: '',
    cancellationPolicy: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const data = await settingsAPI.getRentalRules();
      if (data) {
        setRules({
          insuranceRequired: !!data.insuranceRequired,
          minimumAge: data.minimumAge ? String(data.minimumAge) : '',
          maxRentalDays: data.maxRentalDays ? String(data.maxRentalDays) : '',
          depositRequired: !!data.depositRequired,
          defaultDeposit: data.defaultDeposit ? String(data.defaultDeposit) : '',
          lateFeePerDay: data.lateFeePerDay ? String(data.lateFeePerDay) : '',
          cancellationPolicy: data.cancellationPolicy || '',
        });
      }
    } catch (error) {
      console.error('Error fetching rental rules:', error);
      Alert.alert('Error', 'Failed to load rental rules');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      const numericRules = {
        ...rules,
        minimumAge: parseInt(rules.minimumAge) || 25,
        maxRentalDays: parseInt(rules.maxRentalDays) || 30,
        defaultDeposit: parseFloat(rules.defaultDeposit) || 0,
        lateFeePerDay: parseFloat(rules.lateFeePerDay) || 0,
      };

      await settingsAPI.updateRentalRules(numericRules);
      Alert.alert('Success', 'Rental rules updated successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      console.error('Error saving rules:', error);
      Alert.alert('Error', 'Failed to update rental rules');
    } finally {
      setLoading(false);
    }
  };

  const SwitchRow = ({ label, description, value, onValueChange, icon }) => (
    <View style={styles.switchRow}>
      <View style={styles.switchLeft}>
        {icon && (
          <View style={[styles.switchIconContainer, { backgroundColor: Colors.primary + '15' }]}>
            <Icon name={icon} size={20} color={Colors.primary} />
          </View>
        )}
        <View style={styles.switchText}>
          <Text style={styles.switchLabel}>{label}</Text>
          {description && <Text style={styles.switchDescription}>{description}</Text>}
        </View>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: Colors.border, true: Colors.primary }}
        thumbColor={Colors.surface}
      />
    </View>
  );

  return (
    <ScrollView style={CommonStyles.container} contentContainerStyle={styles.content}>
      <DarkCard>
        <View style={styles.cardHeader}>
          <View style={[styles.iconContainer, { backgroundColor: '#9333ea15' }]}>
            <Icon name="gavel" size={24} color="#9333ea" />
          </View>
          <View>
            <Text style={styles.cardTitle}>Rental Rules</Text>
            <Text style={styles.cardSubtitle}>Configure rental policies and rules</Text>
          </View>
        </View>

        <View style={styles.rulesSection}>
          <SwitchRow
            label="Insurance Required"
            description="All rentals must have insurance"
            value={rules.insuranceRequired}
            onValueChange={value => setRules({ ...rules, insuranceRequired: value })}
            icon="security"
          />
          <View style={styles.divider} />

          <SwitchRow
            label="Deposit Required"
            description="Security deposit must be paid"
            value={rules.depositRequired}
            onValueChange={value => setRules({ ...rules, depositRequired: value })}
            icon="account-balance-wallet"
          />
          <View style={styles.divider} />

          <View style={styles.inputRow}>
            <Input
              label="Minimum Age"
              value={rules.minimumAge}
              onChangeText={text => setRules({ ...rules, minimumAge: text })}
              placeholder="25"
              keyboardType="numeric"
              style={styles.halfInput}
            />
            <Input
              label="Max Rental Days"
              value={rules.maxRentalDays}
              onChangeText={text => setRules({ ...rules, maxRentalDays: text })}
              placeholder="30"
              keyboardType="numeric"
              style={styles.halfInput}
            />
          </View>

          <Input
            label="Default Deposit Amount ($)"
            value={rules.defaultDeposit}
            onChangeText={text => setRules({ ...rules, defaultDeposit: text })}
            placeholder="500"
            keyboardType="numeric"
          />

          <Input
            label="Late Fee Per Day ($)"
            value={rules.lateFeePerDay}
            onChangeText={text => setRules({ ...rules, lateFeePerDay: text })}
            placeholder="50"
            keyboardType="numeric"
          />

          <Input
            label="Cancellation Policy"
            value={rules.cancellationPolicy}
            onChangeText={text => setRules({ ...rules, cancellationPolicy: text })}
            placeholder="24 hours"
          />
        </View>

        <Button
          title={loading ? 'Saving...' : 'Save Rules'}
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
  rulesSection: {
    marginBottom: 24,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  switchLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  switchIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchText: {
    flex: 1,
  },
  switchLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  switchDescription: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: 8,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  halfInput: {
    flex: 1,
  },
  saveButton: {
    marginTop: 8,
  },
});

export default RentalRulesScreen;
