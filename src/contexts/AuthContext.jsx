import React, { createContext, useContext, useState, useEffect } from 'react';
import { login, signup, getCurrentUser } from '../lib/api';

const AuthContext = createContext();

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem("token");
      if (token) {
        const response = await getCurrentUser();
        if (response.success) {
          setUser(response.data);
          setIsAuthenticated(true);
        } else {
          throw new Error(response.message);
        }
      }
    } catch (error) {
      console.error("Auth check failed:", error);
      localStorage.removeItem("token");
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const loginUser = async (credentials) => {
    try {
      setError(null);
      const response = await login(credentials);
      if (response.success) {
        localStorage.setItem("token", response.data.token);
        const userDataResponse = await getCurrentUser();
        if (userDataResponse.success) {
          setUser(userDataResponse.data);
          setIsAuthenticated(true);
        } else {
          throw new Error(userDataResponse.message);
        }
      }
      return response;
    } catch (error) {
      setError(error.message);
      setIsAuthenticated(false);
      return { success: false, message: error.message };
    }
  };

  const signupUser = async (userData) => {
    try {
      setError(null);
      const response = await signup(userData);
      if (response.success) {
        localStorage.setItem("token", response.data.token);
        const userInfoResponse = await getCurrentUser();
        if (userInfoResponse.success) {
          setUser(userInfoResponse.data);
          setIsAuthenticated(true);
        } else {
          throw new Error(userInfoResponse.message);
        }
      }
      return response;
    } catch (error) {
      setError(error.message);
      setIsAuthenticated(false);
      return { success: false, message: error.message };
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setError(null);
    setIsAuthenticated(false);
  };

  const updateUser = (updatedUserData) => {
    setUser((prev) => ({ ...prev, ...updatedUserData }));
  };

  const value = {
    user,
    loading,
    error,
    login: loginUser,
    signup: signupUser,
    logout,
    updateUser,
    isAuthenticated,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export { AuthProvider, useAuth };


