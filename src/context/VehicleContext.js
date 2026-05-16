import React, { createContext, useState, useContext, useEffect } from 'react';
import { vehiclesAPI, documentsAPI } from '../services/api';
import { vehicles as initialVehicles } from '../data/dummyData';

// Normalize backend snake_case → frontend camelCase
const normalizeVehicle = (v) => {
  if (!v) return v;
  return {
    ...v,
    id:                  String(v.id),
    name:                v.name                ?? '',
    model:               v.model               ?? v.year              ?? '',
    plateNumber:         v.plateNumber         ?? v.plate_number      ?? '',
    dailyPrice:          Number(v.dailyPrice          ?? v.daily_price       ?? 0),
    weeklyPrice:         Number(v.weeklyPrice         ?? v.weekly_price      ?? 0),
    monthlyPrice:        Number(v.monthlyPrice        ?? v.monthly_price     ?? 0),
    deposit:             Number(v.deposit             ?? v.deposit_amount    ?? 0),
    insuranceRequired:   Boolean(v.insuranceRequired   ?? v.insurance_required ?? false),
    status:              v.status              ?? 'available',
    image:               v.image               ?? v.imageUrl          ?? v.image_url ?? null,
    type:                v.type                ?? v.vehicle_type      ?? '',
  };
};

const VehicleContext = createContext();

export const VehicleProvider = ({ children }) => {
  const [vehicles, setVehicles] = useState(initialVehicles);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch vehicles from API
  const fetchVehicles = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await vehiclesAPI.getAll();
      // Normalize backend snake_case → camelCase for all vehicles
      setVehicles(Array.isArray(data) ? data.map(normalizeVehicle) : data);
    } catch (err) {
      console.error('Error fetching vehicles:', err);
      setError(err.message);
      // Keep using dummy data on error
    } finally {
      setLoading(false);
    }
  };

  // Load vehicles on mount
  useEffect(() => {
    fetchVehicles();
  }, []);

  const addVehicle = async (vehicle) => {
    try {
      setLoading(true);
      setError(null);
      let vehicleData = { ...vehicle };

      // Upload image if it's a local URI
      if (vehicle.image && !vehicle.image.startsWith('http')) {
        const formData = new FormData();
        const filename = vehicle.image.split('/').pop();
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : 'image/jpeg';

        formData.append('file', {
          uri: vehicle.image,
          name: filename || 'vehicle.jpg',
          type,
        });

        // Use documentsAPI directly
        const uploadRes = await documentsAPI.uploadGeneral(formData);
        console.log("Add Vehicle Upload Response:", uploadRes); // DEBUG LOG

        if (uploadRes && uploadRes.fileUri) {
          vehicleData.image = uploadRes.fileUri;
        }
      }

      const newVehicle = await vehiclesAPI.create(vehicleData);
      setVehicles([...vehicles, normalizeVehicle(newVehicle)]);
      await fetchVehicles(); // Refresh list
      return normalizeVehicle(newVehicle);
    } catch (err) {
      console.error('Error adding vehicle:', err);
      setError(err.message);
      // Fallback to local state
      const localVehicle = {
        ...vehicle,
        id: String(vehicles.length + 1),
      };
      setVehicles([...vehicles, localVehicle]);
      return localVehicle;
    } finally {
      setLoading(false);
    }
  };

  const updateVehicle = async (id, updatedData) => {
    try {
      setLoading(true);
      setError(null);
      let vehicleData = { ...updatedData };

      // Upload image if it's a local URI (changed)
      if (updatedData.image && !updatedData.image.startsWith('http')) {
        const formData = new FormData();
        const filename = updatedData.image.split('/').pop();
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : 'image/jpeg';

        formData.append('file', {
          uri: updatedData.image,
          name: filename || 'vehicle.jpg',
          type,
        });

        // Use documentsAPI directly
        const uploadRes = await documentsAPI.uploadGeneral(formData);
        console.log("Update Vehicle Upload Response:", uploadRes); // DEBUG LOG

        if (uploadRes && uploadRes.fileUri) {
          vehicleData.image = uploadRes.fileUri;
        }
      }

      await vehiclesAPI.update(id, vehicleData);
      setVehicles(vehicles.map(v => (String(v.id) === String(id) ? { ...v, ...vehicleData } : v)));
      await fetchVehicles(); // Refresh list
    } catch (err) {
      console.error('Error updating vehicle:', err);
      setError(err.message);
      // Fallback to local state
      setVehicles(vehicles.map(v => (String(v.id) === String(id) ? { ...v, ...updatedData } : v)));
    } finally {
      setLoading(false);
    }
  };

  const deleteVehicle = async (id) => {
    try {
      setLoading(true);
      setError(null);
      await vehiclesAPI.delete(id);
      setVehicles(vehicles.filter(v => String(v.id) !== String(id)));
      await fetchVehicles(); // Refresh list
    } catch (err) {
      console.error('Error deleting vehicle:', err);
      setError(err.message);
      // Fallback to local state
      setVehicles(vehicles.filter(v => String(v.id) !== String(id)));
    } finally {
      setLoading(false);
    }
  };

  const getVehicleById = (id) => vehicles.find(v => String(v.id) === String(id));

  return (
    <VehicleContext.Provider
      value={{
        vehicles,
        addVehicle,
        updateVehicle,
        deleteVehicle,
        getVehicleById,
        fetchVehicles,
        loading,
        error,
      }}>
      {children}
    </VehicleContext.Provider>
  );
};

export const useVehicles = () => {
  const context = useContext(VehicleContext);
  if (!context) {
    throw new Error('useVehicles must be used within VehicleProvider');
  }
  return context;
};
