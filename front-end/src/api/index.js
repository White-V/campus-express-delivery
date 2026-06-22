import request from '../utils/request';

export const login = (data) => request.post('/auth/login', data);
export const register = (data) => request.post('/auth/register', data);
export const logout = () => request.post('/auth/logout');

export const getProfile = () => request.get('/user/profile');
export const updateProfile = (data) => request.put('/user/update', data);

export const getStations = () => request.get('/stations');
export const getBuildings = () => request.get('/buildings');
export const getAddresses = (buildingId) => request.get(`/addresses/${buildingId}`);

export const getOrders = (params) => request.get('/orders', { params });
export const getMyOrders = (params) => request.get('/orders/my', { params });
export const getMyDelivery = (params) => request.get('/orders/delivery', { params });
export const getOrderDetail = (id) => request.get(`/orders/${id}`);
export const createOrder = (data) => request.post('/orders', data);
export const calcPrice = (data) => request.post('/orders/calc-price', data);
export const cancelOrder = (id) => request.put(`/orders/${id}/cancel`);
export const acceptOrder = (id) => request.put(`/orders/${id}/accept`);
export const startDelivery = (id) => request.put(`/orders/${id}/start`);
export const completeOrder = (id) => request.put(`/orders/${id}/complete`);
