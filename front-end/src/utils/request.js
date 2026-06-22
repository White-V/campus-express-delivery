import axios from 'axios';
import { ElMessage } from 'element-plus';

const request = axios.create({
  baseURL: '/api',
  timeout: 15000
});

request.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

request.interceptors.response.use((response) => {
  const data = response.data;
  if (data && data.code === 200) {
    return data;
  }
  if (data && data.code === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    ElMessage.error(data.message || '登录已过期');
    window.location.hash = '#/login';
    return Promise.reject(data);
  }
  ElMessage.error(data?.message || '请求失败');
  return Promise.reject(data);
}, (error) => {
  if (error.response?.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    ElMessage.error('登录已过期');
    window.location.hash = '#/login';
  } else {
    ElMessage.error(error.response?.data?.message || error.message || '网络错误');
  }
  return Promise.reject(error);
});

export default request;
