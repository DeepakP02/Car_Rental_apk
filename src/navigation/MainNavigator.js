import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Platform, Dimensions, Image, View } from 'react-native';
import Icon from '@expo/vector-icons/MaterialIcons';
import { Colors } from '../constants/colors';

const LogoHeader = () => (
  <View style={{ alignItems: 'center', justifyContent: 'center' }}>
    <Image
      source={require('../assets/logo.png')}
      style={{ width: 120, height: 36 }}
      resizeMode="contain"
    />
  </View>
);

// Screens
import DashboardScreen from '../screens/admin/AdminDashboardScreen';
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
import BusinessInformationScreen from '../screens/admin/BusinessInformationScreen';
import RentalRulesScreen from '../screens/admin/RentalRulesScreen';
import PaymentMethodsScreen from '../screens/admin/PaymentMethodsScreen';
import NotificationsScreen from '../screens/admin/NotificationsScreen';
import PrivacySecurityScreen from '../screens/admin/PrivacySecurityScreen';
import HelpSupportScreen from '../screens/admin/HelpSupportScreen';
import AddEditVehicleScreen from '../screens/admin/AddEditVehicleScreen';
import AddEditCustomerScreen from '../screens/admin/AddEditCustomerScreen';
import AddEditRentalScreen from '../screens/admin/AddEditRentalScreen';
import AddEditMaintenanceScreen from '../screens/admin/AddEditMaintenanceScreen';
import RecordPaymentScreen from '../screens/admin/RecordPaymentScreen';
import SendMessageScreen from '../screens/admin/SendMessageScreen';
import EditProfileScreen from '../screens/admin/EditProfileScreen';
import DocumentListScreen from '../screens/admin/DocumentListScreen';
import QRBookingScreen from '../screens/admin/QRBookingScreen';
import QRScannerScreen from '../screens/admin/QRScannerScreen';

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
    fontWeight: '700',
    fontSize: 18,
    color: Colors.text,
    letterSpacing: -0.5,
  },
  headerTitleAlign: 'center',
  headerBackTitleVisible: false,
};

// Dashboard Stack (includes Maintenance and Agreement as modal screens)
const DashboardStack = () => (
  <Stack.Navigator screenOptions={defaultScreenOptions}>
    <Stack.Screen
      name="DashboardMain"
      component={DashboardScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="Maintenance"
      component={MaintenanceListScreen}
      options={{ title: 'Maintenance Logs' }}
    />
    <Stack.Screen
      name="MaintenanceDetail"
      component={MaintenanceDetailScreen}
      options={{ title: 'Maintenance Details' }}
    />
    <Stack.Screen
      name="Agreement"
      component={AgreementScreen}
      options={{ title: 'Rental Agreement' }}
    />
    <Stack.Screen
      name="AddEditMaintenance"
      component={AddEditMaintenanceScreen}
      options={{ title: 'Maintenance' }}
    />
  </Stack.Navigator>
);

// Vehicle Stack
const VehicleStack = () => (
  <Stack.Navigator screenOptions={defaultScreenOptions}>
    <Stack.Screen
      name="VehicleList"
      component={VehicleListScreen}
      options={{
        title: 'Vehicle Inventory',
        headerLeft: null,
        headerRight: () => null, // We handle this in the component
      }}
    />
    <Stack.Screen
      name="VehicleDetail"
      component={VehicleDetailScreen}
      options={{ title: 'Vehicle Details' }}
    />
    <Stack.Screen
      name="AddEditVehicle"
      component={AddEditVehicleScreen}
      options={{ title: 'Vehicle' }}
    />
  </Stack.Navigator>
);

// Customer Stack
const CustomerStack = () => (
  <Stack.Navigator screenOptions={defaultScreenOptions}>
    <Stack.Screen
      name="CustomerList"
      component={CustomerListScreen}
      options={{ title: 'Customers', headerLeft: null, headerRight: () => null }}
    />
    <Stack.Screen
      name="CustomerDetail"
      component={CustomerDetailScreen}
      options={{ title: 'Customer Details' }}
    />
    <Stack.Screen
      name="AddEditCustomer"
      component={AddEditCustomerScreen}
      options={{ title: 'Customer' }}
    />
    <Stack.Screen
      name="RecordPayment"
      component={RecordPaymentScreen}
      options={{ title: 'Record Payment' }}
    />
    <Stack.Screen
      name="SendMessage"
      component={SendMessageScreen}
      options={{ title: 'Send Message' }}
    />
  </Stack.Navigator>
);

// Rental Stack
const RentalStack = () => (
  <Stack.Navigator screenOptions={defaultScreenOptions}>
    <Stack.Screen
      name="RentalList"
      component={RentalListScreen}
      options={{ title: 'Rentals & Payments', headerLeft: null, headerRight: () => null }}
    />
    <Stack.Screen
      name="RentalDetail"
      component={RentalDetailScreen}
      options={{ title: 'Rental Details' }}
    />
    <Stack.Screen
      name="Agreement"
      component={AgreementScreen}
      options={{ title: 'Rental Agreement' }}
    />
    <Stack.Screen
      name="AddEditRental"
      component={AddEditRentalScreen}
      options={{ title: 'Rental' }}
    />
    <Stack.Screen
      name="QRBooking"
      component={QRBookingScreen}
      options={{ title: 'QR Booking' }}
    />
    <Stack.Screen
      name="QRScanner"
      // Lazy load requires require() or just importing at top if already imported
      // We need to import it first
      component={QRScannerScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="RecordPayment"
      component={RecordPaymentScreen}
      options={{ title: 'Record Payment' }}
    />
  </Stack.Navigator>
);

// Documents Stack
const DocumentsStack = () => (
  <Stack.Navigator screenOptions={defaultScreenOptions}>
    <Stack.Screen
      name="DocumentList"
      component={DocumentListScreen}
      options={{
        headerTitle: () => <LogoHeader />,
        headerTitleAlign: 'center',
        headerLeft: null,
        headerRight: () => null,
      }}
    />
  </Stack.Navigator>
);

// Settings Stack
const SettingsStack = () => (
  <Stack.Navigator screenOptions={defaultScreenOptions}>
    <Stack.Screen
      name="SettingsMain"
      component={SettingsScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="BusinessInformation"
      component={BusinessInformationScreen}
      options={{ title: 'Business Information' }}
    />
    <Stack.Screen
      name="RentalRules"
      component={RentalRulesScreen}
      options={{ title: 'Rental Rules' }}
    />
    <Stack.Screen
      name="PaymentMethods"
      component={PaymentMethodsScreen}
      options={{ title: 'Payment Methods' }}
    />
    <Stack.Screen
      name="Notifications"
      component={NotificationsScreen}
      options={{ title: 'Notifications' }}
    />
    <Stack.Screen
      name="PrivacySecurity"
      component={PrivacySecurityScreen}
      options={{ title: 'Privacy & Security' }}
    />
    <Stack.Screen
      name="HelpSupport"
      component={HelpSupportScreen}
      options={{ title: 'Help & Support' }}
    />
    <Stack.Screen
      name="EditProfile"
      component={EditProfileScreen}
      options={{ title: 'Edit Profile' }}
    />
  </Stack.Navigator>
);

import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const isSmallDevice = width < 375;

const MainNavigator = () => {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textTertiary,
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopWidth: 0,
          paddingBottom: Platform.OS === 'ios' ? insets.bottom : 12,
          paddingTop: 12,
          height: Platform.OS === 'ios' ? 64 + insets.bottom : 72,
          elevation: 20,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.05,
          shadowRadius: 10,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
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
        component={DashboardStack}
        options={{
          tabBarIcon: ({ color }) => (
            <Icon name="dashboard" size={isSmallDevice ? 20 : 24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Vehicles"
        component={VehicleStack}
        options={{
          tabBarIcon: ({ color }) => (
            <Icon name="directions-car" size={isSmallDevice ? 20 : 24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Customers"
        component={CustomerStack}
        options={{
          tabBarIcon: ({ color }) => (
            <Icon name="people" size={isSmallDevice ? 20 : 24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Rentals"
        component={RentalStack}
        options={{
          tabBarIcon: ({ color }) => (
            <Icon name="receipt" size={isSmallDevice ? 20 : 24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Documents"
        component={DocumentsStack}
        options={{
          tabBarIcon: ({ color }) => (
            <Icon name="description" size={isSmallDevice ? 20 : 24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Reports"
        component={ReportsScreen}
        options={{
          tabBarIcon: ({ color }) => (
            <Icon name="bar-chart" size={isSmallDevice ? 20 : 24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsStack}
        options={{
          tabBarIcon: ({ color }) => (
            <Icon name="settings" size={isSmallDevice ? 20 : 24} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default MainNavigator;
