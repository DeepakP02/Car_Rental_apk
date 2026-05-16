import React, { createContext, useState, useContext, useEffect } from 'react';
import { rentalsAPI } from '../services/api';
import { rentals as initialRentals } from '../data/dummyData';

// Normalize backend snake_case → frontend camelCase
const normalizeRental = (r) => {
    if (!r) return r;
    // Map IDs to strings for consistent lookup
    const customerId = (r.customerId ?? r.customer_id ?? r.customer?.id ?? r.customerId);
    const vehicleId = (r.vehicleId ?? r.vehicle_id ?? r.vehicle?.id ?? r.vehicleId);

    return {
        ...r,
        id:                String(r.id),
        customerId:        customerId ? String(customerId) : null,
        vehicleId:         vehicleId ? String(vehicleId) : null,
        rentalType:        r.rentalType        ?? r.rental_type        ?? r.rentalType,
        paymentStatus:     r.paymentStatus     ?? r.payment_status     ?? r.paymentStatus,
        remainingAmount:   Number(r.remainingAmount   ?? r.remaining_amount   ?? r.remainingAmount   ?? 0),
        totalAmount:       Number(r.totalAmount       ?? r.total_amount       ?? r.totalAmount       ?? 0),
        paidAmount:        Number(r.paidAmount        ?? r.paid_amount        ?? r.paidAmount        ?? 0),
        weeklyAmount:      Number(r.weeklyAmount      ?? r.weekly_amount      ?? r.weeklyAmount      ?? 0),
        monthlyAmount:     Number(r.monthlyAmount     ?? r.monthly_amount     ?? r.monthlyAmount     ?? 0),
        depositAmount:     Number(r.depositAmount     ?? r.deposit_amount     ?? r.depositAmount     ?? 0),
        nextPaymentDate:   r.nextPaymentDate   ?? r.next_payment_date  ?? r.nextPaymentDate,
        startDate:         r.startDate         ?? r.start_date         ?? r.startDate,
        endDate:           r.endDate           ?? r.end_date           ?? r.endDate,
        agreementSigned:   Boolean(r.agreementSigned   ?? r.agreement_signed   ?? r.agreementSigned   ?? false),
        status:            r.status,
        qrCode:            r.qrCode            ?? r.qr_code           ?? r.qrCode,
    };
};

const RentalsContext = createContext();

export const RentalsProvider = ({ children }) => {
    const [rentals, setRentals] = useState(initialRentals);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Fetch rentals from API
    const fetchRentals = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await rentalsAPI.getAll();
            console.log('RAW RENTALS DATA FROM BACKEND:', JSON.stringify(data[0], null, 2));
            // Normalize backend snake_case → camelCase for all rentals
            setRentals(Array.isArray(data) ? data.map(normalizeRental) : data);
        } catch (err) {
            console.error('Error fetching rentals:', err);
            setError(err.message);
            // Keep using dummy data on error
        } finally {
            setLoading(false);
        }
    };

    // Load rentals on mount
    useEffect(() => {
        fetchRentals();
    }, []);

    const getRentalById = (id) => rentals.find(r => String(r.id) === String(id));

    const addRental = async (rental) => {
        try {
            setLoading(true);
            setError(null);
            const newRental = await rentalsAPI.create(rental);
            setRentals(prev => [...prev, normalizeRental(newRental)]);
            await fetchRentals(); // Refresh list
            return normalizeRental(newRental);
        } catch (err) {
            console.error('Error adding rental:', err);
            setError(err.message);
            // Fallback to local state
            const id = `rental${Date.now()}`;
            const localRental = {
                ...rental,
                id,
                status: rental.status || 'booking_request',
                createdAt: new Date().toISOString(),
            };
            setRentals(prev => [...prev, localRental]);
            return localRental;
        } finally {
            setLoading(false);
        }
    };

    const updateRental = async (id, updatedData) => {
        try {
            setLoading(true);
            setError(null);
            await rentalsAPI.update(id, updatedData);
            setRentals(prev => prev.map(r => (String(r.id) === String(id) ? { ...r, ...updatedData } : r)));
            await fetchRentals(); // Refresh list
        } catch (err) {
            console.error('Error updating rental:', err);
            setError(err.message);
            // Fallback to local state
            setRentals(prev => prev.map(r => (String(r.id) === String(id) ? { ...r, ...updatedData } : r)));
        } finally {
            setLoading(false);
        }
    };

    const updateRentalStatus = async (id, status) => {
        try {
            setLoading(true);
            setError(null);
            await rentalsAPI.updateStatus(id, status);
            setRentals(prev => prev.map(r => (String(r.id) === String(id) ? { ...r, status } : r)));
            await fetchRentals(); // Refresh list
        } catch (err) {
            console.error('Error updating rental status:', err);
            setError(err.message);
            // Fallback to local state
            setRentals(prev => prev.map(r => (String(r.id) === String(id) ? { ...r, status } : r)));
        } finally {
            setLoading(false);
        }
    };

    const recordPayment = async (paymentData) => {
        try {
            setLoading(true);
            setError(null);
            const { paymentsAPI } = require('../services/api');
            await paymentsAPI.create(paymentData);
            await fetchRentals(); // Refresh list to get updated amounts
        } catch (err) {
            console.error('Error recording payment:', err);
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const createQRBooking = async (bookingData) => {
        try {
            setLoading(true);
            setError(null);
            const result = await rentalsAPI.createQRBooking(bookingData);
            await fetchRentals(); // Refresh list
            return result;
        } catch (err) {
            console.error('Error creating QR booking:', err);
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return (
        <RentalsContext.Provider
            value={{
                rentals,
                getRentalById,
                recordPayment,
                addRental,
                updateRental,
                updateRentalStatus,
                deleteRental: async (id) => {
                    try {
                        setLoading(true);
                        setError(null);
                        await rentalsAPI.delete(id);
                        setRentals(prev => prev.filter(r => String(r.id) !== String(id)));
                    } catch (err) {
                        console.error('Error deleting rental:', err);
                        setError(err.message);
                        // Fallback: update local state anyway for better UX if API fails
                        setRentals(prev => prev.filter(r => String(r.id) !== String(id)));
                    } finally {
                        setLoading(false);
                    }
                },
                createQRBooking,
                fetchRentals,
                loading,
                error,
            }}>
            {children}
        </RentalsContext.Provider>
    );
};

export const useRentals = () => {
    const context = useContext(RentalsContext);
    if (!context) {
        throw new Error('useRentals must be used within RentalsProvider');
    }
    return context;
};
