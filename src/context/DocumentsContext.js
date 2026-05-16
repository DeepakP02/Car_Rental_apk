import React, { createContext, useState, useContext, useEffect } from 'react';
import { documentsAPI } from '../services/api';
import { useCustomers } from './CustomerContext';
import { documents as initialDocuments } from '../data/dummyData';

// Normalize backend snake_case → frontend camelCase
const normalizeDocument = (d) => {
  if (!d) return d;
  return {
    ...d,
    id:           d.id,
    customerId:   d.customerId   ?? d.customer_id   ?? d.customerId,
    documentType: d.documentType ?? d.document_type ?? d.documentType,
    rentalId:     d.rentalId     ?? d.rental_id     ?? d.rentalId,
    vehicleId:    d.vehicleId    ?? d.vehicle_id    ?? d.vehicleId,
    status:       d.status       ?? 'uploaded',
    fileUri:      d.fileUri      ?? d.file_uri      ?? d.fileUri,
    uploadedDate: d.uploadedDate ?? d.uploaded_date ?? d.created_at ?? d.uploadedDate,
  };
};

const DocumentsContext = createContext();

export const DocumentsProvider = ({ children }) => {
  const [documents, setDocuments] = useState(initialDocuments);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const { fetchCustomers } = useCustomers();

  // Fetch documents from API
  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await documentsAPI.getAll();
      // Normalize backend snake_case → camelCase for all documents
      setDocuments(Array.isArray(data) ? data.map(normalizeDocument) : data);
    } catch (err) {
      console.error('Error fetching documents:', err);
      setError(err.message);
      // Keep using dummy data on error
    } finally {
      setLoading(false);
    }
  };

  // Load documents on mount
  useEffect(() => {
    fetchDocuments();
  }, []);

  const getDocumentById = (id) => documents.find(d => String(d.id) === String(id));

  const getDocumentsByCustomerId = (customerId) =>
    documents.filter(d => String(d.customerId) === String(customerId));

  const getDocumentsByCustomerIdAndType = (customerId, documentType) =>
    documents.filter(
      d => String(d.customerId) === String(customerId) && d.documentType === documentType,
    );

  const getLatestDocumentByCustomerAndType = (customerId, documentType) => {
    const list = getDocumentsByCustomerIdAndType(customerId, documentType);
    if (list.length === 0) return null;
    return list.sort(
      (a, b) => new Date(b.uploadedDate || b.created_at) - new Date(a.uploadedDate || a.created_at),
    )[0];
  };

  const addDocument = async (doc) => {
    try {
      setLoading(true);
      setError(null);

      // If we have a file URI, we need to upload it
      if (doc.fileUri) {
        const formData = new FormData();
        formData.append('customerId', String(doc.customerId));
        formData.append('documentType', String(doc.documentType));
        if (doc.rentalId) formData.append('rentalId', String(doc.rentalId));
        if (doc.vehicleId) formData.append('vehicleId', String(doc.vehicleId));
        if (doc.status) formData.append('status', String(doc.status));

        // Create file object from URI
        const filename = doc.fileUri.split('/').pop();
        const match = /\.(\w+)$/.exec(filename);
        let type = 'image/jpeg';
        if (match) {
          const ext = match[1].toLowerCase();
          if (ext === 'pdf') {
            type = 'application/pdf';
          } else {
            type = `image/${ext}`;
          }
        }

        formData.append('document', {
          uri: doc.fileUri,
          name: filename,
          type: type,
        });

        const newDoc = await documentsAPI.upload(formData);
        setDocuments(prev => [...prev, normalizeDocument(newDoc)]);
        await fetchDocuments(); // Refresh list
        await fetchCustomers(); // Refresh customers too
        return normalizeDocument(newDoc);
      } else {
        // Fallback to local state if no file
        const id = `doc${Date.now()}`;
        const newDoc = {
          ...doc,
          id,
          uploadedDate: doc.uploadedDate || new Date().toISOString().split('T')[0],
          status: doc.status || 'uploaded',
        };
        setDocuments(prev => [...prev, newDoc]);
        return newDoc;
      }
    } catch (err) {
      console.error('Error adding document:', err);
      setError(err.message);
      // Fallback to local state
      const id = `doc${Date.now()}`;
      const newDoc = {
        ...doc,
        id,
        uploadedDate: doc.uploadedDate || new Date().toISOString().split('T')[0],
        status: doc.status || 'uploaded',
      };
      setDocuments(prev => [...prev, newDoc]);
      return newDoc;
    } finally {
      setLoading(false);
    }
  };

  const updateDocument = async (id, updates) => {
    try {
      setLoading(true);
      setError(null);

      // If we have a file URI, we need to upload/update it
      if (updates.fileUri) {
        const formData = new FormData();
        if (updates.status) formData.append('status', updates.status);
        if (updates.feedback) formData.append('feedback', updates.feedback);

        const filename = updates.fileUri.split('/').pop();
        const match = /\.(\w+)$/.exec(filename);
        let type = 'image/jpeg';
        if (match) {
          const ext = match[1].toLowerCase();
          if (ext === 'pdf') {
            type = 'application/pdf';
          } else {
            type = `image/${ext}`;
          }
        }

        formData.append('document', {
          uri: updates.fileUri,
          name: filename,
          type: type,
        });

        await documentsAPI.update(id, formData);
      } else if (updates.status) {
        // If only updating status, use verify endpoint
        await documentsAPI.verify(id, updates.status, updates.feedback);
      }

      setDocuments(prev =>
        prev.map(d => (String(d.id) === String(id) ? { ...d, ...updates } : d)),
      );
      await fetchDocuments(); // Refresh list
      await fetchCustomers(); // Refresh customers too
    } catch (err) {
      console.error('Error updating document:', err);
      setError(err.message);
      // Fallback to local state
      setDocuments(prev =>
        prev.map(d => (String(d.id) === String(id) ? { ...d, ...updates } : d)),
      );
    } finally {
      setLoading(false);
    }
  };

  const deleteDocument = async (id) => {
    try {
      setLoading(true);
      setError(null);
      await documentsAPI.delete(id);
      setDocuments(prev => prev.filter(d => String(d.id) !== String(id)));
      await fetchCustomers(); // Refresh customers too
    } catch (err) {
      console.error('Error deleting document:', err);
      setError(err.message);
      // Fallback or just remove from local regardless?
      // Let's assume user wants it gone, so update local state anyway for better UX
      setDocuments(prev => prev.filter(d => String(d.id) !== String(id)));
    } finally {
      setLoading(false);
    }
  };

  const setDocumentsState = (newDocs) => {
    setDocuments(newDocs);
  };

  return (
    <DocumentsContext.Provider
      value={{
        documents,
        getDocumentById,
        getDocumentsByCustomerId,
        getDocumentsByCustomerIdAndType,
        getLatestDocumentByCustomerAndType,
        addDocument,
        updateDocument,
        deleteDocument,
        setDocumentsState,
        fetchDocuments,
        loading,
        error,
      }}>
      {children}
    </DocumentsContext.Provider>
  );
};

export const useDocuments = () => {
  const context = useContext(DocumentsContext);
  if (!context) {
    throw new Error('useDocuments must be used within DocumentsProvider');
  }
  return context;
};
