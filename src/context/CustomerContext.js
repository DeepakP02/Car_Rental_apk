import React, { createContext, useState, useContext, useEffect } from 'react';
import { customersAPI } from '../services/api';
import { customers as initialCustomers } from '../data/dummyData';

// Normalize backend snake_case → frontend camelCase
const normalizeCustomer = (c) => {
  if (!c) return c;
  return {
    ...c,
    id:                 String(c.id),
    name:               c.name               ?? c.full_name          ?? '',
    phone:              c.phone              ?? c.phone_number       ?? '',
    email:              c.email              ?? '',
    idNumber:           c.idNumber           ?? c.id_number          ?? c.idNumber          ?? '',
    address:            c.address            ?? '',
    insurance:          Boolean(c.insurance          ?? c.has_insurance      ?? false),
    depositPaid:        Boolean(c.depositPaid        ?? c.deposit_paid       ?? false),
    paymentMethod:      c.paymentMethod      ?? c.payment_method     ?? 'cash',
    outstandingBalance: Number(c.outstandingBalance ?? c.outstanding_balance ?? 0),
    rentalType:         c.rentalType         ?? c.rental_type        ?? 'weekly',
  };
};

const CustomerContext = createContext();

export const CustomerProvider = ({ children }) => {
  const [customers, setCustomers] = useState(initialCustomers);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch customers from API
  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await customersAPI.getAll();
      // Normalize backend snake_case → camelCase for all customers
      setCustomers(Array.isArray(data) ? data.map(normalizeCustomer) : data);
    } catch (err) {
      console.error('Error fetching customers:', err);
      setError(err.message);
      // Keep using dummy data on error
    } finally {
      setLoading(false);
    }
  };

  // Load customers on mount
  useEffect(() => {
    fetchCustomers();
  }, []);

  const getCustomerById = (id) => customers.find(c => String(c.id) === String(id));

  const addCustomer = async (customer) => {
    try {
      setLoading(true);
      setError(null);
      const newCustomer = await customersAPI.create(customer);
      setCustomers(prev => [...prev, normalizeCustomer(newCustomer)]);
      await fetchCustomers(); // Refresh list
      return normalizeCustomer(newCustomer);
    } catch (err) {
      console.error('Error adding customer:', err);
      setError(err.message);
      // Fallback to local state
      const id = String(Date.now());
      const localCustomer = {
        id,
        name: customer.name || '',
        phone: customer.phone || '',
        email: customer.email || '',
        idNumber: customer.idNumber || `ID-${id.slice(-6)}`,
        address: customer.address || '',
        insurance: customer.insurance ?? false,
        depositPaid: customer.depositPaid ?? false,
        paymentMethod: customer.paymentMethod || 'cash',
        outstandingBalance: customer.outstandingBalance ?? 0,
        rentalType: customer.rentalType || 'weekly',
      };
      setCustomers(prev => [...prev, localCustomer]);
      return localCustomer;
    } finally {
      setLoading(false);
    }
  };

  const updateCustomer = async (id, updatedData) => {
    try {
      setLoading(true);
      setError(null);
      await customersAPI.update(id, updatedData);
      setCustomers(prev => prev.map(c => (String(c.id) === String(id) ? { ...c, ...updatedData } : c)));
      await fetchCustomers(); // Refresh list
    } catch (err) {
      console.error('Error updating customer:', err);
      setError(err.message);
      // Fallback to local state
      setCustomers(prev => prev.map(c => (String(c.id) === String(id) ? { ...c, ...updatedData } : c)));
    } finally {
      setLoading(false);
    }
  };

  const deleteCustomer = async (id) => {
    try {
      setLoading(true);
      setError(null);
      await customersAPI.delete(id);
      setCustomers(prev => prev.filter(c => String(c.id) !== String(id)));
    } catch (err) {
      console.error('Error deleting customer:', err);
      setError(err.message);
      // Fallback update local state anyway for immediate feedback if API fails (or if using dummy data)
      setCustomers(prev => prev.filter(c => String(c.id) !== String(id)));
    } finally {
      setLoading(false);
    }
  };

  return (
    <CustomerContext.Provider
      value={{
        customers,
        getCustomerById,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        fetchCustomers,
        loading,
        error,
      }}>
      {children}
    </CustomerContext.Provider>
  );
};

export const useCustomers = () => {
  const context = useContext(CustomerContext);
  if (!context) {
    throw new Error('useCustomers must be used within CustomerProvider');
  }
  return context;
};
