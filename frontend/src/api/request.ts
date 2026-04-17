import axios from 'axios';
import { message } from 'antd';

const request = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

request.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 防止多次 401 弹窗
let isRedirecting = false;

request.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      if (!isRedirecting) {
        isRedirecting = true;
        localStorage.removeItem('token');
        message.error('认证已过期，请重新登录');
        // 用 setTimeout 让当前调用链先完成，避免打断 async/await 流程
        setTimeout(() => {
          isRedirecting = false;
          window.location.href = '/login';
        }, 100);
      }
    } else if (error.response?.status >= 500) {
      message.error('服务器内部错误');
    } else if (error.code === 'ECONNABORTED') {
      message.error('网络请求超时');
    }
    return Promise.reject(error);
  }
);

export default request;
