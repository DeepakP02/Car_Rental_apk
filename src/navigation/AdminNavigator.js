import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createStackNavigator} from '@react-navigation/stack';
import Icon from '@expo/vector-icons/MaterialIcons';
import {Colors} from '../constants/colors';
import {Platform, Dimensions} from 'react-native';

const { width } = Dimensions.get('window');
const isSmallDevice = width < 375;

// Admin Screens
import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen';
import VehicleListScreen from '../screens/admin/VehicleListScreen';
import VehicleDetailScreen from '../screens/admin/VehicleDetailScreen';
import CustomerListScreen from '../screens/admin/CustomerListScreen';
import CustomerDetailScreen from '../screens/admin/CustomerDetailScreen';
import RentalListScreen from '../screens/admin/RentalListScreen';
import RentalDetailScreen from '../screens/admin/RentalDetailScreen';
import MaintenanceListScreen from '../screens/admin/MaintenanceListScreen';
import MaintenanceDetailScreen from '../screens/admin/MaintenanceDetailScreen';
import AgreementScreen from '../screens/admin/AgreementScreen';
import ReportsScreen from '../screens/admin/ReportsScreen';
import SettingsScreen from '../screens/admin/SettingsScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const defaultScreenOptions = {
  headerStyle: {
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    elevation: 0,
    shadowOpacity: 0,
  },
  headerTintColor: Colors.text,
  headerTitleStyle: {
    fontWeight: '600',
    fontSize: 17,
    color: Colors.text,
  },
};

// Vehicle Stack
const VehicleStack = () => (
  <Stack.Navigator screenOptions={defaultScreenOptions}>
    <Stack.Screen
      name="VehicleList"
      component={VehicleListScreen}
      options={{title: 'Vehicles', headerLeft: null}}
    />
    <Stack.Screen
      name="VehicleDetail"
      component={VehicleDetailScreen}
      options={{title: 'Vehicle Details'}}
    />
  </Stack.Navigator>
);

// Customer Stack
const CustomerStack = () => (
  <Stack.Navigator screenOptions={defaultScreenOptions}>
    <Stack.Screen
      name="CustomerList"
      component={CustomerListScreen}
      options={{title: 'Customers', headerLeft: null}}
    />
    <Stack.Screen
      name="CustomerDetail"
      component={CustomerDetailScreen}
      options={{title: 'Customer Details'}}
    />
  </Stack.Navigator>
);

// Rental Stack
const RentalStack = () => (
  <Stack.Navigator screenOptions={defaultScreenOptions}>
    <Stack.Screen
      name="RentalList"
      component={RentalListScreen}
      options={{title: 'Rentals', headerLeft: null}}
    />
    <Stack.Screen
      name="RentalDetail"
      component={RentalDetailScreen}
      options={{title: 'Rental Details'}}
    />
    <Stack.Screen
      name="Agreement"
      component={AgreementScreen}
      options={{title: 'Rental Agreement'}}
    />
  </Stack.Navigator>
);

// Maintenance Stack
const MaintenanceStack = () => (
  <Stack.Navigator screenOptions={defaultScreenOptions}>
    <Stack.Screen
      name="MaintenanceList"
      component={MaintenanceListScreen}
      options={{title: 'Maintenance', headerLeft: null}}
    />
    <Stack.Screen
      name="MaintenanceDetail"
      component={MaintenanceDetailScreen}
      options={{title: 'Maintenance Details'}}
    />
  </Stack.Navigator>
);

const AdminNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textTertiary,
        headerShown: false,
        tabBarHideOnKeyboard: false,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopWidth: 1,
          borderTopColor: Colors.borderLight,
          paddingBottom: Platform.OS === 'ios' ? 20 : 8,
          paddingTop: 8,
          height: Platform.OS === 'ios' ? 88 : 65,
          elevation: 8,
          shadowOpacity: 0.1,
          shadowRadius: 10,
        },
        tabBarLabelStyle: {
          fontSize: isSmallDevice ? 8 : 10,
          fontWeight: '600',
          marginTop: 0,
          paddingBottom: 4,
        },
        tabBarIconStyle: {
          marginTop: 4,
        },
      }}>
      <Tab.Screen
        name="Dashboard"
        component={AdminDashboardScreen}
        options={{
          tabBarIcon: ({color}) => (
            <Icon name="dashboard" size={isSmallDevice ? 20 : 24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Vehicles"
        component={VehicleStack}
        options={{
          tabBarIcon: ({color}) => (
            <Icon name="directions-car" size={isSmallDevice ? 20 : 24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Customers"
        component={CustomerStack}
        options={{
          tabBarIcon: ({color}) => (
            <Icon name="people" size={isSmallDevice ? 20 : 24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Rentals"
        component={RentalStack}
        options={{
          tabBarIcon: ({color}) => (
            <Icon name="receipt" size={isSmallDevice ? 20 : 24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Maintenance"
        component={MaintenanceStack}
        options={{
          tabBarIcon: ({color}) => (
            <Icon name="build" size={isSmallDevice ? 20 : 24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Reports"
        component={ReportsScreen}
        options={{
          tabBarIcon: ({color}) => (
            <Icon name="bar-chart" size={isSmallDevice ? 20 : 24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarIcon: ({color}) => (
            <Icon name="settings" size={isSmallDevice ? 20 : 24} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default AdminNavigator;
