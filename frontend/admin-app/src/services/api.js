// src/services/api.js
import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api', // Đường dẫn tới Backend của bạn
  withCredentials: true, // BẮT BUỘC: Cho phép tự động gửi và nhận HttpOnly Cookie
  headers: {
    'Content-Type': 'application/json',
  },
});

export default API;