import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

const API_URL = 'http://localhost:5000/api/auth';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const checkUserLoggedIn = async () => {
      const storedUser = localStorage.getItem('freshguard_user');
      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser);
          // Verify token or get profile
          const config = {
            headers: {
              Authorization: `Bearer ${parsed.token}`,
            },
          };
          const response = await axios.get(`${API_URL}/profile`, config);
          setUser({ ...response.data, token: parsed.token });
        } catch (err) {
          console.error('Session expired or invalid token');
          localStorage.removeItem('freshguard_user');
          setUser(null);
        }
      }
      setLoading(false);
    };
    checkUserLoggedIn();
  }, []);

  const login = async (email, password) => {
    setError(null);
    try {
      const response = await axios.post(`${API_URL}/login`, { email, password });
      setUser(response.data);
      localStorage.setItem('freshguard_user', JSON.stringify(response.data));
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
      throw err;
    }
  };

  const register = async (name, email, password, phone) => {
    setError(null);
    try {
      const response = await axios.post(`${API_URL}/register`, { name, email, password, phone });
      setUser(response.data);
      localStorage.setItem('freshguard_user', JSON.stringify(response.data));
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('freshguard_user');
    setUser(null);
  };

  const updateProfile = async (profileData) => {
    setError(null);
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };
      const response = await axios.put(`${API_URL}/profile`, profileData, config);
      const updatedUser = { ...response.data, token: user.token };
      setUser(updatedUser);
      localStorage.setItem('freshguard_user', JSON.stringify(updatedUser));
      return updatedUser;
    } catch (err) {
      setError(err.response?.data?.message || 'Profile update failed');
      throw err;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        register,
        logout,
        updateProfile,
        setError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
