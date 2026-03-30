import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Header.css';

const Header = () => {
    const { user, logout, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    
    const handleLogout = () => {
        logout();
        navigate('/');
    };
    
    return (
        <header className="header">
            <div className="container">
                <Link to="/" className="logo">
                    EduPortal
                </Link>
                
                <nav className="nav">
                    <Link to="/" className="nav-link">Главная</Link>
                    <Link to="/news" className="nav-link">Новости</Link>
                    <Link to="/timetable" className="nav-link">Расписание</Link>
                    <Link to="/teachers" className="nav-link">Преподаватели</Link>
                    
                    {isAuthenticated ? (  // Убираем скобки, так как isAuthenticated - это boolean, а не функция
                        <>
                            <Link to="/profile" className="nav-link">Профиль</Link>
                            {user?.role === 'admin' && (
                                <Link to="/admin" className="nav-link">Админ панель</Link>
                            )}
                            <button onClick={handleLogout} className="logout-btn">
                                Выйти
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="nav-link">Вход</Link>
                            <Link to="/register" className="nav-link register">
                                Регистрация
                            </Link>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
};

export default Header;