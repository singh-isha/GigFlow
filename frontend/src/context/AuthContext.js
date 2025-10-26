'use client'; // This is a client component, as it uses hooks like useState and useEffect

    import React, { createContext, useState, useContext, useEffect } from 'react';
    import api from '@/lib/axios'; // Our configured axios instance
    import { useRouter } from 'next/navigation';

    // 1. Create the Context
    const AuthContext = createContext(null);

    // 2. Create the Provider Component
    export const AuthProvider = ({ children }) => {
      const [user, setUser] = useState(null);
      const [isAuthenticated, setIsAuthenticated] = useState(false);
      const [loading, setLoading] = useState(true); // To handle initial auth check
      const router = useRouter();

      useEffect(() => {
        // This effect runs once when the component mounts to check for an existing token
        const checkAuthStatus = async () => {
          const token = localStorage.getItem('token');
          if (token) {
            try {
              // Verify the token by fetching user profile
              const response = await api.get('/users/profile');
              setUser(response.data);
              setIsAuthenticated(true);
            } catch (error) {
              // Token is invalid or expired
              console.error('Auth check failed:', error);
              localStorage.removeItem('token'); // Clean up invalid token
              setUser(null);
              setIsAuthenticated(false);
            }
          }
          setLoading(false); // Finished checking, update loading state
        };
        checkAuthStatus();
      }, []);

      const login = async (identifier, password) => {
        try {
          const response = await api.post('/users/login', { identifier, password });
          const { token, ...userData } = response.data;

          localStorage.setItem('token', token);
          setUser(userData);
          setIsAuthenticated(true);

          router.push('/'); // Redirect to home after login
          return { success: true };
        } catch (error) {
          console.error('Login failed:', error.response?.data?.message || error.message);
          return { success: false, message: error.response?.data?.message || 'Login failed' };
        }
      };

      const register = async (username, email, password) => {
        try {
          const response = await api.post('/users/register', { username, email, password });
          const { token, ...userData } = response.data;

          localStorage.setItem('token', token);
          setUser(userData);
          setIsAuthenticated(true);

          router.push('/'); // Redirect to home after registration
          return { success: true };
        } catch (error) {
          console.error('Registration failed:', error.response?.data?.message || error.message);
          return { success: false, message: error.response?.data?.message || 'Registration failed' };
        }
      };

      const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
        setIsAuthenticated(false);
        router.push('/login'); // Redirect to login page after logout
      };
      
      const updateUserInContext = (updatedUserData) => {
          setUser(prevUser => ({...prevUser, ...updatedUserData}));
      };

      // The value provided to consuming components
      const value = {
        user,
        isAuthenticated,
        loading,
        login,
        register,
        logout,
        updateUserInContext
      };

      return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
    };

    // 3. Create a Custom Hook for easy consumption
    export const useAuth = () => {
      const context = useContext(AuthContext);
      if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
      }
      return context;
    };