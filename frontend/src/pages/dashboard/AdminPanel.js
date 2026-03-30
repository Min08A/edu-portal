import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import './AdminPanel.css';

const AdminPanel = () => {
    const [activeTab, setActiveTab] = useState('users');
    const [users, setUsers] = useState([]);
    const [groups, setGroups] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(false);
    
    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            if (activeTab === 'users') {
                const response = await api.get('/users');
                setUsers(response.data);
            } else if (activeTab === 'groups') {
                const response = await api.get('/groups');
                setGroups(response.data);
            } else if (activeTab === 'subjects') {
                const response = await api.get('/subjects');
                setSubjects(response.data);
            }
        } catch (error) {
            console.error('Error fetching data:', error);
            toast.error('Ошибка загрузки данных');
        } finally {
            setLoading(false);
        }
    }, [activeTab]);
    
    useEffect(() => {
        fetchData();
    }, [fetchData]);
    
    const handleDeleteUser = async (id) => {
        if (window.confirm('Вы уверены, что хотите удалить этого пользователя?')) {
            try {
                await api.delete(`/users/${id}`);
                toast.success('Пользователь удален');
                fetchData();
            } catch (error) {
                toast.error('Ошибка удаления');
            }
        }
    };
    
    return (
        <div className="admin-panel">
            <div className="container">
                <h1>Панель администратора</h1>
                
                <div className="admin-tabs">
                    <button 
                        className={activeTab === 'users' ? 'active' : ''} 
                        onClick={() => setActiveTab('users')}
                    >
                        Пользователи
                    </button>
                    <button 
                        className={activeTab === 'groups' ? 'active' : ''} 
                        onClick={() => setActiveTab('groups')}
                    >
                        Группы
                    </button>
                    <button 
                        className={activeTab === 'subjects' ? 'active' : ''} 
                        onClick={() => setActiveTab('subjects')}
                    >
                        Предметы
                    </button>
                </div>
                
                {loading ? (
                    <div className="loader-container">
                        <div className="loader"></div>
                    </div>
                ) : (
                    <div className="admin-content">
                        {activeTab === 'users' && (
                            <div className="users-table">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>ФИО</th>
                                            <th>Email</th>
                                            <th>Роль</th>
                                            <th>Группа</th>
                                            <th>Действия</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map(user => (
                                            <tr key={user.id}>
                                                <td>{user.id}</td>
                                                <td>{user.full_name}</td>
                                                <td>{user.email}</td>
                                                <td>{user.role}</td>
                                                <td>{user.group_name || '-'}</td>
                                                <td>
                                                    <button 
                                                        className="btn-danger-small"
                                                        onClick={() => handleDeleteUser(user.id)}
                                                    >
                                                        Удалить
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                        
                        {activeTab === 'groups' && (
                            <div className="groups-list">
                                <h3>Список групп</h3>
                                <ul>
                                    {groups.map(group => (
                                        <li key={group.id}>
                                            {group.name} ({group.year} год)
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        
                        {activeTab === 'subjects' && (
                            <div className="subjects-list">
                                <h3>Список предметов</h3>
                                <ul>
                                    {subjects.map(subject => (
                                        <li key={subject.id}>
                                            {subject.name}
                                            {subject.teacher_name && ` (${subject.teacher_name})`}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminPanel;