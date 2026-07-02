import api from './axios.js';

export const fetchShopProfile = async () => {
  const { data } = await api.get('/shop-profile');
  return data.data;
};

export const saveShopProfile = async (payload) => {
  const { data } = await api.put('/shop-profile', payload);
  return data.data;
};
