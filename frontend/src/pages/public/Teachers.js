import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import './Teachers.css';

const Teachers = () => {
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        const fetchTeachers = async () => {
            try {
                const response = await api.get('/users?role=teacher');
                setTeachers(response.data);
            } catch (error) {
                console.error('Error fetching teachers:', error);
            } finally {
                setLoading(false);
            }
        };
        
        fetchTeachers();
    }, []);
    
    return (
        <div className="teachers-container">
            <div className="container">
                <h1>Наши преподаватели</h1>
                
                {loading ? (
                    <div className="loader-container">
                        <div className="loader"></div>
                    </div>
                ) : (
                    <div className="teachers-grid">
                        {teachers.map(teacher => (
                            <div key={teacher.id} className="teacher-card">
                                {teacher.avatar_url ? (
                                    <img src={teacher.avatar_url} alt={teacher.full_name} />
                                ) : (
                                    <div className="teacher-avatar-placeholder">
                                        📚
                                    </div>
                                )}
                                <h3>{teacher.full_name}</h3>
                                <p className="teacher-email">{teacher.email}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Teachers;