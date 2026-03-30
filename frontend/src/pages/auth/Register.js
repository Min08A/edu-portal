import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import './Auth.css';

const Register = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        full_name: '',
        role: 'student',
        group_id: ''
    });
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();
    
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.email || !formData.password || !formData.full_name) {
            toast.error('Заполните все обязательные поля');
            return;
        }
        
        if (formData.password.length < 6) {
            toast.error('Пароль должен быть не менее 6 символов');
            return;
        }
        
        setLoading(true);
        
        try {
            await register(formData);
            toast.success('Регистрация успешна! Теперь войдите в систему');
            navigate('/login');
        } catch (error) {
            toast.error(error.response?.data?.error || 'Ошибка регистрации');
        } finally {
            setLoading(false);
        }
    };
    
    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Регистрация</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>ФИО *</label>
                        <input
                            type="text"
                            name="full_name"
                            value={formData.full_name}
                            onChange={handleChange}
                            placeholder="Иванов Иван Иванович"
                            disabled={loading}
                            required
                        />
                    </div>
                    
                    <div className="form-group">
                        <label>Email *</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="example@eduportal.kz"
                            disabled={loading}
                            required
                        />
                    </div>
                    
                    <div className="form-group">
                        <label>Пароль *</label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Минимум 6 символов"
                            disabled={loading}
                            required
                        />
                    </div>
                    
                    <div className="form-group">
                        <label>Роль</label>
                        <select name="role" value={formData.role} onChange={handleChange} disabled={loading}>
                            <option value="student">Ученик</option>
                            <option value="parent">Родитель</option>
                            <option value="teacher">Учитель</option>
                        </select>
                    </div>
                    
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? 'Регистрация...' : 'Зарегистрироваться'}
                    </button>
                </form>
                
                <p className="auth-link">
                    Уже есть аккаунт? <Link to="/login">Войти</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;