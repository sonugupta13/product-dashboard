import React, { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('token');
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
      setToken(savedToken);
    }
    setLoading(false);
  }, []);

  // Send OTP
  const login = async (email) => {
    try {
      const response = await api.post('/auth/login', { email });
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Login failed';
    }
  };

  // Verify OTP
  const verifyOtp = async (email, otp) => {
    try {
      const response = await api.post('/auth/verify-otp', { email, otp });
      const { token: tokenReceived, user: userReceived } = response.data;
      
      localStorage.setItem('token', tokenReceived);
      localStorage.setItem('user', JSON.stringify(userReceived));
      
      setToken(tokenReceived);
      setUser(userReceived);
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Invalid OTP';
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, verifyOtp, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
