import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';
import { VehicleProvider } from './src/context/VehicleContext';
import { DocumentsProvider } from './src/context/DocumentsContext';
import { CustomerProvider } from './src/context/CustomerContext';
import { AuthProvider } from './src/context/AuthContext';
import { RentalsProvider } from './src/context/RentalsContext';
import { MaintenanceProvider } from './src/context/MaintenanceContext';

const App = () => {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <VehicleProvider>
          <CustomerProvider>
            <RentalsProvider>
              <MaintenanceProvider>
                <DocumentsProvider>
                  <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
                  <NavigationContainer>
                    <AppNavigator />
                  </NavigationContainer>
                </DocumentsProvider>
              </MaintenanceProvider>
            </RentalsProvider>
          </CustomerProvider>
        </VehicleProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
};

export default App;

