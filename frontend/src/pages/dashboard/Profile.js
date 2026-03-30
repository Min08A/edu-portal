import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import './Profile.css';

const Profile = () => {
    const { user, updateUser } = useAuth();
    const [formData, setFormData] = useState({
        full_name: '',
        email: ''
    });
    const [loading, setLoading] = useState(false);
    
    useEffect(() => {
        if (user) {
            setFormData({
                full_name: user.full_name || '',
                email: user.email || ''
            });
        }
    }, [user]);
    
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        try {
            const response = await api.put(`/users/${user.id}`, formData);
            toast.success('Профиль обновлен');
            if (updateUser) {
                updateUser(response.data);
            }
        } catch (error) {
            toast.error(error.response?.data?.error || 'Ошибка обновления');
        } finally {
            setLoading(false);
        }
    };
    
    return (
        <div className="profile-container">
            <div className="container">
                <h1>Личный кабинет</h1>
                
                <div className="profile-card">
                    <div className="profile-header">
                        {user?.avatar_url ? (
                            <img src={user.avatar_url} alt={user.full_name} className="profile-avatar" />
                        ) : (
                            <div className="profile-avatar-placeholder">
                                {user?.full_name?.charAt(0) || 'U'}
                            </div>
                        )}
                        <div className="profile-info">
                            <h2>{user?.full_name}</h2>
                            <p>Роль: {user?.role === 'admin' ? 'Администратор' : 
                                       user?.role === 'teacher' ? 'Преподаватель' : 
                                       user?.role === 'student' ? 'Ученик' : 'Родитель'}</p>
                            {user?.group_name && <p>Группа: {user.group_name}</p>}
                        </div>
                    </div>
                    
                    <form onSubmit={handleSubmit} className="profile-form">
                        <div className="form-group">
                            <label>ФИО</label>
                            <input
                                type="text"
                                name="full_name"
                                value={formData.full_name}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        
                        <div className="form-group">
                            <label>Email</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Сохранение...' : 'Сохранить изменения'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Profile;