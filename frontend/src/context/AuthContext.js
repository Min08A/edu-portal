import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import authService from '../services/auth.service';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        const initAuth = async () => {
            const token = authService.getToken();
            if (token) {
                try {
                    const userData = await authService.getCurrentUser();
                    setUser(userData);
                } catch (error) {
                    console.error('Auth initialization error:', error);
                    authService.logout();
                }
            }
            setLoading(false);
        };
        
        initAuth();
    }, []);
    
    const login = useCallback(async (email, password) => {
        const data = await authService.login(email, password);
        setUser(data.user);
        return data;
    }, []);
    
    const register = useCallback(async (userData) => {
        const data = await authService.register(userData);
        return data;
    }, []);
    
    const logout = useCallback(() => {
        authService.logout();
        setUser(null);
    }, []);
    
    const updateUser = useCallback((updatedUser) => {
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
    }, []);
    
    // isAuthenticated - это boolean значение, а не функция
    const isAuthenticated = !!user;
    
    const value = {
        user,
        loading,
        login,
        register,
        logout,
        updateUser,
        isAuthenticated, // boolean
        isAdmin: user?.role === 'admin',
        isTeacher: user?.role === 'teacher',
        isStudent: user?.role === 'student'
    };
    
    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};