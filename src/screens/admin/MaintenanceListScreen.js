import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { CommonStyles } from '../../constants/styles';
import { Colors } from '../../constants/colors';
import ListItem from '../../components/ListItem';
import Icon from '@expo/vector-icons/MaterialIcons';
import { useMaintenance } from '../../context/MaintenanceContext';
import { useVehicles } from '../../context/VehicleContext';

const MaintenanceListScreen = ({ navigation }) => {
  const { maintenanceRecords, loading, fetchMaintenanceRecords } = useMaintenance();
  const { getVehicleById } = useVehicles();

  const getReasonLabel = reason => {
    switch (reason?.toLowerCase()) {
      case 'repair':
        return 'Repair';
      case 'accident':
        return 'Accident';
      case 'inspection':
        return 'Inspection';
      default:
        return reason || 'Repair';
    }
  };

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          style={styles.addButton}
          onPress={fetchMaintenanceRecords}
        >
          <Icon name="refresh" size={24} color={Colors.primary} />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  if (loading && maintenanceRecords.length === 0) {
    return (
      <View style={[CommonStyles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={CommonStyles.container}>
      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={fetchMaintenanceRecords} />
        }
      >
        {maintenanceRecords.length === 0 ? (
          <View style={styles.emptyState}>
            <Icon name="build" size={64} color={Colors.textTertiary} />
            <Text style={styles.emptyStateText}>No maintenance records found</Text>
          </View>
        ) : (
          maintenanceRecords.map(record => {
            const vehicle = getVehicleById(record.vehicleId);
            const status = record.status === 'completed' ? 'available' : 'maintenance';

            return (
              <ListItem
                key={record.id}
                title={vehicle?.name || record.vehicleName || 'Unknown Vehicle'}
                subtitle={`${vehicle?.plateNumber || record.plateNumber || ''} • ${getReasonLabel(record.reason)} • $${record.cost}`}
                icon="build"
                iconColor={Colors.warning}
                status={status}
                statusType="vehicle"
                onPress={() =>
                  navigation.navigate('MaintenanceDetail', { maintenanceId: record.id })
                }
                rightComponent={
                  <View style={styles.maintenanceMeta}>
                    <View style={styles.dateContainer}>
                      <Icon name="calendar-today" size={14} color={Colors.textSecondary} />
                      <Text style={styles.dateText}>
                        {new Date(record.serviceDate).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </Text>
                    </View>
                  </View>
                }
              />
            );
          })
        )}
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          navigation.navigate('AddEditMaintenance', {});
        }}
        activeOpacity={0.8}>
        <Icon name="add" size={28} color={Colors.textInverse} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  listContent: {
    padding: 20,
    paddingBottom: 120,
  },
  addButton: {
    marginRight: 16,
    padding: 8,
  },
  maintenanceMeta: {
    alignItems: 'flex-end',
    marginRight: 8,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  dateText: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '500',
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
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});

export default MaintenanceListScreen;
