import api from './axios.js';

export const fetchReceipts = async (params = {}) => {
  const { data } = await api.get('/receipts', { params });
  return data.data;
};

export const fetchReceipt = async (id) => {
  const { data } = await api.get(`/receipts/${id}`);
  return data.data;
};

export const createReceipt = async (payload) => {
  const { data } = await api.post('/receipts', payload);
  return data.data;
};

export const clearDue = async (id, amount) => {
  const { data } = await api.put(`/receipts/${id}/clear-due`, { amount });
  return data.data;
};

export const processReturn = async (id, returns) => {
  const { data } = await api.put(`/receipts/${id}/return`, { returns });
  return data.data;
};

export const exportSalesData = async (range) => {
  const { data } = await api.get('/receipts/export', { params: { range } });
  return data;
};
