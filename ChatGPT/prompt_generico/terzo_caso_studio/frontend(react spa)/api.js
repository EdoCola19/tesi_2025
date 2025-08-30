import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000/api'
});

export const login = (email, password) =>
  API.post('/login', { email, password });

export const getProducts = (token) =>
  API.get('/products', { headers: { Authorization: `Bearer ${token}` } });
