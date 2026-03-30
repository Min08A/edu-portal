import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import './Timetable.css';

const Timetable = () => {
    const [groups, setGroups] = useState([]);
    const [selectedGroup, setSelectedGroup] = useState('');
    const [timetable, setTimetable] = useState([]);
    const [loading, setLoading] = useState(false);
    
    const daysOfWeek = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
    
    useEffect(() => {
        const fetchGroups = async () => {
            try {
                const response = await api.get('/groups');
                setGroups(response.data);
                if (response.data.length > 0) {
                    setSelectedGroup(response.data[0].id);
                }
            } catch (error) {
                console.error('Error fetching groups:', error);
            }
        };
        
        fetchGroups();
    }, []);
    
    const fetchTimetable = useCallback(async () => {
        if (!selectedGroup) return;
        
        setLoading(true);
        try {
            const response = await api.get(`/timetable/group?groupId=${selectedGroup}`);
            setTimetable(response.data);
        } catch (error) {
            console.error('Error fetching timetable:', error);
        } finally {
            setLoading(false);
        }
    }, [selectedGroup]);
    
    useEffect(() => {
        fetchTimetable();
    }, [fetchTimetable]);
    
    const getTimetableForDay = (day) => {
        return timetable.filter(item => item.day_of_week === day);
    };
    
    return (
        <div className="timetable-container">
            <div className="container">
                <h1>Расписание занятий</h1>
                
                <div className="group-selector">
                    <label>Выберите группу:</label>
                    <select 
                        value={selectedGroup} 
                        onChange={(e) => setSelectedGroup(e.target.value)}
                    >
                        {groups.map(group => (
                            <option key={group.id} value={group.id}>
                                {group.name}
                            </option>
                        ))}
                    </select>
                </div>
                
                {loading ? (
                    <div className="loader-container">
                        <div className="loader"></div>
                    </div>
                ) : (
                    <div className="timetable-grid">
                        {daysOfWeek.map((day, index) => {
                            const dayNumber = index + 1;
                            const lessons = getTimetableForDay(dayNumber);
                            
                            return (
                                <div key={dayNumber} className="timetable-day">
                                    <h3>{day}</h3>
                                    {lessons.length === 0 ? (
                                        <p className="no-lessons">Нет занятий</p>
                                    ) : (
                                        <div className="lessons-list">
                                            {lessons.map(lesson => (
                                                <div key={lesson.id} className="lesson-card">
                                                    <div className="lesson-number">Урок {lesson.lesson_number}</div>
                                                    <div className="lesson-name">{lesson.subject_name}</div>
                                                    <div className="lesson-teacher">{lesson.teacher_name}</div>
                                                    {lesson.room && <div className="lesson-room">Каб. {lesson.room}</div>}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Timetable;