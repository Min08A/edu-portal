import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Компоненты
import Layout from './components/layout/Layout';
import PrivateRoute from './components/common/PrivateRoute';

// Страницы
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Home from './pages/public/Home';
import News from './pages/public/News';
import NewsDetail from './pages/public/NewsDetail';
import Timetable from './pages/public/Timetable';
import Teachers from './pages/public/Teachers';
import Profile from './pages/dashboard/Profile';
import AdminPanel from './pages/dashboard/AdminPanel';

// Стили
import './styles/global.css';

function AppRoutes() {
    const { user } = useAuth();
    
    return (
        <Router>
            <Layout>
                <Routes>
                    {/* Публичные маршруты */}
                    <Route path="/" element={<Home />} />
                    <Route path="/news" element={<News />} />
                    <Route path="/news/:id" element={<NewsDetail />} />
                    <Route path="/timetable" element={<Timetable />} />
                    <Route path="/teachers" element={<Teachers />} />
                    
                    {/* Маршруты аутентификации */}
                    <Route path="/login" element={
                        user ? <Navigate to="/" /> : <Login />
                    } />
                    <Route path="/register" element={
                        user ? <Navigate to="/" /> : <Register />
                    } />
                    
                    {/* Защищенные маршруты */}
                    <Route path="/profile" element={
                        <PrivateRoute>
                            <Profile />
                        </PrivateRoute>
                    } />
                    
                    <Route path="/admin" element={
                        <PrivateRoute requiredRole="admin">
                            <AdminPanel />
                        </PrivateRoute>
                    } />
                </Routes>
            </Layout>
            <Toaster position="top-right" />
        </Router>
    );
}

function App() {
    return (
        <AuthProvider>
            <AppRoutes />
        </AuthProvider>
    );
}

export default App;