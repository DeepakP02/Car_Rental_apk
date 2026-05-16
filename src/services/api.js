import axios from 'axios';

// Backend API Base URL - CONFIGURED FOR YOUR NETWORK
// You are on IP: 192.168.1.9 (Physical Device)
// Backend must be accessible on your local network IP

// CHANGE THIS TO YOUR COMPUTER'S IP ADDRESS
// To find your IP: Open CMD and type: ipconfig
// Look for "IPv4 Address" under your WiFi/Ethernet adapter
import Constants from 'expo-constants';

// Automatically detect the IP address of the Expo server
const debuggerHost = Constants.expoConfig?.hostUri;
const localhost = debuggerHost?.split(':')[0] || 'localhost';

// const API_BASE_URL = `http://${localhost}:5055/api`; // Dynamic Local IP for Development
// const API_BASE_URL = 'http://192.168.1.4:5055/api'; // Manual Logic (Backup)
// const API_BASE_URL = 'https://car-rental-backend-production-d0f2.up.railway.app/api'; // Production Railway
const API_BASE_URL = 'https://car-rental-production-57fb.up.railway.app/api'; // Alternate Production

export const getImageUrl = (path) => {
    if (!path) return null;

    // If it's already a full URI or base64 data
    if (
        path.startsWith('http') ||
        path.startsWith('file') ||
        path.startsWith('content') ||
        path.startsWith('data:')
    ) {
        return path;
    }

    // Ensure path starts with /
    const cleanPath = path.startsWith('/') ? path : `/${path}`;

    // Construct full URL from API_BASE_URL
    const baseUrl = API_BASE_URL.replace('/api', '');
    const fullUrl = `${baseUrl}${cleanPath}`;

    // console.log('getImageUrl input:', path, 'output:', fullUrl); // Highly useful for debugging

    return fullUrl;
};

// Create axios instance with default config
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000,
});

export const setAuthToken = (token) => {
    global.authToken = token;
};

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = global.authToken;
        console.log(`[API REQUEST] ${config.method.toUpperCase()} ${config.baseURL}${config.url} - Token: ${token ? 'Found' : 'MISSING'}`);
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        console.log('[API REQUEST ERROR]', error);
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => {
        console.log(`[API RESPONSE] ${response.status} ${response.config.url}`);
        return response;
    },
    (error) => {
        console.log(`[API RESPONSE ERROR] ${error.response?.status} ${error.config?.url} - ${error.message}`);
        if (error.response?.status === 401) {
            // Handle unauthorized - clear token
            global.authToken = null;
        }
        return Promise.reject(error);
    }
);

// ==================== AUTH APIs ====================
export const authAPI = {
    login: async (username, password) => {
        const response = await api.post('/auth/login', { username, password });
        if (response.data.token) {
            global.authToken = response.data.token;
        }
        return response.data;
    },

    logout: () => {
        global.authToken = null;
    },

    getProfile: async () => {
        const response = await api.get('/auth/profile');
        return response.data;
    },

    updateProfile: async (profileData) => {
        const response = await api.put('/auth/profile', profileData);
        return response.data;
    },

    changePassword: async (currentPassword, newPassword) => {
        const response = await api.post('/auth/change-password', { currentPassword, newPassword });
        return response.data;
    },
};

// ==================== VEHICLES APIs ====================
export const vehiclesAPI = {
    getAll: async () => {
        const response = await api.get('/vehicles');
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get(`/vehicles/${id}`);
        return response.data;
    },

    create: async (vehicleData) => {
        const response = await api.post('/vehicles', vehicleData);
        return response.data;
    },

    update: async (id, vehicleData) => {
        const response = await api.put(`/vehicles/${id}`, vehicleData);
        return response.data;
    },

    delete: async (id) => {
        const response = await api.delete(`/vehicles/${id}`);
        return response.data;
    },
};

// ==================== CUSTOMERS APIs ====================
export const customersAPI = {
    getAll: async () => {
        const response = await api.get('/customers');
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get(`/customers/${id}`);
        return response.data;
    },

    create: async (customerData) => {
        const response = await api.post('/customers', customerData);
        return response.data;
    },

    update: async (id, customerData) => {
        const response = await api.put(`/customers/${id}`, customerData);
        return response.data;
    },

    delete: async (id) => {
        const response = await api.delete(`/customers/${id}`);
        return response.data;
    },
};

// ==================== RENTALS APIs ====================
export const rentalsAPI = {
    getAll: async () => {
        const response = await api.get('/rentals');
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get(`/rentals/${id}`);
        return response.data;
    },

    create: async (rentalData) => {
        const response = await api.post('/rentals', rentalData);
        return response.data;
    },

    update: async (id, rentalData) => {
        const response = await api.put(`/rentals/${id}`, rentalData);
        return response.data;
    },

    updateStatus: async (id, status) => {
        const response = await api.put(`/rentals/${id}/status`, { status });
        return response.data;
    },

    createQRBooking: async (bookingData) => {
        const response = await api.post('/qr/booking', bookingData);
        return response.data;
    },
    delete: async (id) => {
        const response = await api.delete(`/rentals/${id}`);
        return response.data;
    },
};

// ==================== DOCUMENTS APIs ====================
export const documentsAPI = {
    getAll: async () => {
        const response = await api.get('/documents');
        return response.data;
    },

    getByCustomerId: async (customerId) => {
        const response = await api.get(`/documents/customer/${customerId}`);
        return response.data;
    },

    upload: async (formData) => {
        const response = await api.post('/documents/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    update: async (id, formData) => {
        const response = await api.put(`/documents/${id}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    verify: async (id, status, feedback = null) => {
        const response = await api.put(`/documents/${id}/verify`, { status, feedback });
        return response.data;
    },

    delete: async (id) => {
        const response = await api.delete(`/documents/${id}`);
        return response.data;
    },

    uploadGeneral: async (formData) => {
        const response = await api.post('/documents/upload-general', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },
};

// ==================== PAYMENTS APIs ====================
export const paymentsAPI = {
    getAll: async () => {
        const response = await api.get('/payments');
        return response.data;
    },

    getByRentalId: async (rentalId) => {
        const response = await api.get(`/payments/rental/${rentalId}`);
        return response.data;
    },

    create: async (paymentData) => {
        const response = await api.post('/payments', paymentData);
        return response.data;
    },
};

// ==================== MAINTENANCE APIs ====================
export const maintenanceAPI = {
    getAll: async () => {
        const response = await api.get('/maintenance');
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get(`/maintenance/${id}`);
        return response.data;
    },

    create: async (maintenanceData) => {
        const response = await api.post('/maintenance', maintenanceData);
        return response.data;
    },

    update: async (id, maintenanceData) => {
        const response = await api.put(`/maintenance/${id}`, maintenanceData);
        return response.data;
    },
};

// ==================== SETTINGS APIs ====================
export const settingsAPI = {
    getBusinessInfo: async () => {
        const response = await api.get('/settings/business_info');
        return response.data;
    },

    updateBusinessInfo: async (data) => {
        const response = await api.put('/settings/business_info', data);
        return response.data;
    },

    getRentalRules: async () => {
        const response = await api.get('/settings/rental_rules');
        return response.data;
    },

    updateRentalRules: async (data) => {
        const response = await api.put('/settings/rental_rules', data);
        return response.data;
    },

    getPaymentMethods: async () => {
        const response = await api.get('/settings/payment_methods');
        return response.data;
    },

    updatePaymentMethods: async (data) => {
        const response = await api.put('/settings/payment_methods', data);
        return response.data;
    },

    getNotifications: async () => {
        const response = await api.get('/settings/notifications');
        return response.data;
    },

    updateNotifications: async (data) => {
        const response = await api.put('/settings/notifications', data);
        return response.data;
    },

    getSecurity: async () => {
        const response = await api.get('/settings/security');
        return response.data;
    },

    updateSecurity: async (data) => {
        const response = await api.put('/settings/security', data);
        return response.data;
    },
};

// ==================== QR CODE APIs ====================
export const qrAPI = {
    generateVehicleQR: async (vehicleId) => {
        const response = await api.get(`/qr/vehicle/${vehicleId}`);
        return response.data;
    },

    getQRImage: async (vehicleId) => {
        // Returns the QR image URL
        return `${API_BASE_URL}/qr/vehicle/${vehicleId}/image`;
    },

    validateQR: async (qrData) => {
        const response = await api.post('/qr/validate', { qrData });
        return response.data;
    },

    createBooking: async (bookingData) => {
        const response = await api.post('/qr/booking', bookingData);
        return response.data;
    },
};

// ==================== DASHBOARD APIs ====================
export const dashboardAPI = {
    getStats: async () => {
        const response = await api.get('/dashboard/stats');
        return response.data;
    },

    getRevenue: async (period = 'monthly') => {
        const response = await api.get(`/dashboard/revenue?period=${period}`);
        return response.data;
    },
};

// ==================== REPORTS APIs (Alias for Dashboard) ====================
export const reportsAPI = {
    getDashboardStats: async () => {
        const response = await api.get('/dashboard/stats');
        return response.data;
    },

    getRevenue: async (period = 'monthly') => {
        const response = await api.get(`/dashboard/revenue?period=${period}`);
        return response.data;
    },
};

export default api;
