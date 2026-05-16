import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { CommonStyles } from '../../constants/styles';
import { Colors } from '../../constants/colors';
import Card from '../../components/Card';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/Button';
import Icon from '@expo/vector-icons/MaterialIcons';
import { useRentals } from '../../context/RentalsContext';
import { useCustomers } from '../../context/CustomerContext';
import { useVehicles } from '../../context/VehicleContext';

const RentalDetailScreen = ({ route, navigation }) => {
  const { rentalId } = route.params;
  const { getRentalById, deleteRental } = useRentals();
  const { getCustomerById } = useCustomers();
  const { getVehicleById } = useVehicles();

  const rental = getRentalById(rentalId);
  const customerId = rental?.customerId || rental?.customer_id;
  const vehicleId = rental?.vehicleId || rental?.vehicle_id;
  
  // Try to find the full objects
  let customer = customerId ? getCustomerById(customerId) : null;
  let vehicle = vehicleId ? getVehicleById(vehicleId) : null;

  // FALLBACK: Use names directly from the rental object if the join query provided them
  if (!customer && rental) {
    customer = {
      name: rental.customerName || rental.customer_name || 'Customer',
    };
  }

  if (!vehicle && rental) {
    vehicle = {
      name: rental.vehicleName || rental.vehicle_name || 'Vehicle',
      plateNumber: rental.plateNumber || rental.plate_number || '—',
    };
  }

  // In a real app, payments would be fetched from a PaymentsContext or calculated from rental data
  // For now, let's assume we might have them in the rental object or could fetch them
  const paymentHistory = []; // We can add PaymentsContext late if needed

  if (!rental) {
    return (
      <View style={CommonStyles.container}>
        <Text>Rental not found</Text>
      </View>
    );
  }

  React.useLayoutEffect(() => {
    navigation.setOptions({
      title: `${customer?.name} - ${vehicle?.name}`,
    });
  }, [navigation, customer?.name, vehicle?.name]);

  return (
    <ScrollView style={CommonStyles.container} contentContainerStyle={styles.content}>

      <Card>
        <View style={styles.statusRow}>
          <Text style={CommonStyles.subtitle}>Payment Status</Text>
          <StatusBadge status={rental.paymentStatus} type="payment" />
        </View>
      </Card>

      <Card>
        <Text style={CommonStyles.subtitle}>Customer & Vehicle</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Customer:</Text>
          <Text style={styles.value}>{customer?.name}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Vehicle:</Text>
          <Text style={styles.value}>{vehicle?.name}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Plate Number:</Text>
          <Text style={styles.value}>{vehicle?.plateNumber}</Text>
        </View>
      </Card>

      <Card>
        <Text style={CommonStyles.subtitle}>Rental Period</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Start Date:</Text>
          <Text style={styles.value}>
            {new Date(rental.startDate).toLocaleDateString()}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>End Date:</Text>
          <Text style={styles.value}>
            {new Date(rental.endDate).toLocaleDateString()}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Rental Type:</Text>
          <Text style={styles.value}>{rental.rentalType}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Next Payment:</Text>
          <Text style={styles.value}>
            {new Date(rental.nextPaymentDate).toLocaleDateString()}
          </Text>
        </View>
      </Card>

      <Card>
        <Text style={CommonStyles.subtitle}>Financial Summary</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Total Amount:</Text>
          <Text style={styles.value}>${rental.totalAmount}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Deposit:</Text>
          <Text style={styles.value}>${rental.depositAmount}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Paid Amount:</Text>
          <Text style={[styles.value, styles.positive]}>${rental.paidAmount}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Remaining:</Text>
          <Text
            style={[
              styles.value,
              rental.remainingAmount > 0 ? styles.warning : styles.positive,
            ]}>
            ${rental.remainingAmount}
          </Text>
        </View>
        {rental.rentalType === 'weekly' && (
          <View style={styles.infoRow}>
            <Text style={styles.label}>Weekly Amount:</Text>
            <Text style={styles.value}>${rental.weeklyAmount}</Text>
          </View>
        )}
        {rental.rentalType === 'monthly' && (
          <View style={styles.infoRow}>
            <Text style={styles.label}>Monthly Amount:</Text>
            <Text style={styles.value}>${rental.monthlyAmount}</Text>
          </View>
        )}
      </Card>

      <Card>
        <View style={CommonStyles.spaceBetween}>
          <Text style={CommonStyles.subtitle}>Payment History</Text>
          <Text style={styles.count}>{paymentHistory.length} payments</Text>
        </View>

        {paymentHistory.length === 0 ? (
          <Text style={CommonStyles.textSecondary}>No payments recorded</Text>
        ) : (
          paymentHistory.map(payment => (
            <View key={payment.id} style={styles.paymentItem}>
              <View style={styles.paymentInfo}>
                <Text style={styles.paymentDate}>
                  {new Date(payment.date).toLocaleDateString()}
                </Text>
                <Text style={styles.paymentMethod}>
                  {payment.method.replace('_', ' ').toUpperCase()}
                </Text>
              </View>
              <Text style={styles.paymentAmount}>${payment.amount}</Text>
            </View>
          ))
        )}
      </Card>

      <View style={styles.actions}>
        <Button
          title="View Agreement"
          onPress={() => navigation.navigate('Agreement', { rentalId: rental.id })}
          style={styles.actionButton}
          icon={<Icon name="description" size={18} color="#fff" />}
        />
        <Button
          title="Record Payment"
          onPress={() => {
            navigation.navigate('RecordPayment', {
              customerId: rental.customerId,
              rentalId: rental.id,
            });
          }}
          variant="secondary"
          style={styles.actionButton}
          icon={<Icon name="payment" size={18} color="#fff" />}
        />
        <Button
          title="Generate QR Code"
          onPress={() => navigation.navigate('Agreement', { rentalId: rental.id, showQR: true })}
          variant="outline"
          style={styles.actionButton}
          icon={<Icon name="qr-code" size={18} color={Colors.primary} />}
        />
        <Button
          title="Delete Rental"
          onPress={() => {
            Alert.alert(
              'Delete Rental',
              'Are you sure you want to delete this rental record?',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete',
                  style: 'destructive',
                  onPress: () => {
                    deleteRental(rental.id);
                    navigation.goBack();
                  },
                },
              ]
            );
          }}
          variant="outline"
          style={[styles.actionButton, { borderColor: Colors.danger }]}
          textStyle={{ color: Colors.danger }}
          icon={<Icon name="delete" size={18} color={Colors.danger} />}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: 16,
    paddingBottom: 120,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  placeholder: {
    width: 24,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  label: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  value: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '600',
  },
  positive: {
    color: Colors.success,
  },
  warning: {
    color: Colors.warning,
  },
  count: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  paymentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentDate: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  paymentMethod: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  paymentAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.success,
  },
  actions: {
    marginTop: 16,
    gap: 12,
  },
  actionButton: {
    marginBottom: 0,
  },
});

export default RentalDetailScreen;
