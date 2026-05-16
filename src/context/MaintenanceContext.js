import React, { createContext, useState, useContext, useEffect } from 'react';
import { maintenanceAPI } from '../services/api';
import { useAuth } from './AuthContext';

const MaintenanceContext = createContext();

export const useMaintenance = () => useContext(MaintenanceContext);

export const MaintenanceProvider = ({ children }) => {
    const [maintenanceRecords, setMaintenanceRecords] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const { isAuthenticated } = useAuth(); // Import useAuth from AuthContext

    const fetchMaintenanceRecords = async () => {
        if (!isAuthenticated) return; // Don't fetch if not authenticated
        try {
            setLoading(true);
            setError(null);
            const data = await maintenanceAPI.getAll();
            setMaintenanceRecords(data);
        } catch (err) {
            console.error('Error fetching maintenance records:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isAuthenticated) {
            fetchMaintenanceRecords();
        }
    }, [isAuthenticated]);

    const getMaintenanceById = id => {
        return maintenanceRecords.find(record => record.id === id || record.id.toString() === id.toString());
    };

    const addMaintenance = async (maintenanceData) => {
        try {
            setLoading(true);
            const result = await maintenanceAPI.create(maintenanceData);
            await fetchMaintenanceRecords();
            return result;
        } catch (err) {
            console.error('Error adding maintenance record:', err);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const updateMaintenance = async (id, maintenanceData) => {
        try {
            setLoading(true);
            const result = await maintenanceAPI.update(id, maintenanceData);
            await fetchMaintenanceRecords();
            return result;
        } catch (err) {
            console.error('Error updating maintenance record:', err);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return (
        <MaintenanceContext.Provider
            value={{
                maintenanceRecords,
                loading,
                error,
                fetchMaintenanceRecords,
                getMaintenanceById,
                addMaintenance,
                updateMaintenance,
            }}>
            {children}
        </MaintenanceContext.Provider>
    );
};
