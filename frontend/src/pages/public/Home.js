import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import './Home.css';

const Home = () => {
    const [latestNews, setLatestNews] = useState([]);
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        const fetchLatestNews = async () => {
            try {
                const response = await api.get('/news?limit=3');
                setLatestNews(response.data.news);
            } catch (error) {
                console.error('Error fetching news:', error);
            } finally {
                setLoading(false);
            }
        };
        
        fetchLatestNews();
    }, []);
    
    return (
        <div className="home-container">
            <section className="hero-section">
                <div className="container">
                    <h1>Добро пожаловать в EduPortal</h1>
                    <p>Информационный портал школы/колледжа</p>
                    <Link to="/news" className="btn btn-primary">Читать новости</Link>
                </div>
            </section>
            
            <section className="features-section">
                <div className="container">
                    <h2>Наши возможности</h2>
                    <div className="features-grid">
                        <div className="feature-card">
                            <h3>📚 Расписание</h3>
                            <p>Актуальное расписание занятий для всех групп</p>
                            <Link to="/timetable">Подробнее →</Link>
                        </div>
                        <div className="feature-card">
                            <h3>👨‍🏫 Преподаватели</h3>
                            <p>Информация о преподавателях и их предметах</p>
                            <Link to="/teachers">Подробнее →</Link>
                        </div>
                        <div className="feature-card">
                            <h3>📰 Новости</h3>
                            <p>Все актуальные новости и объявления</p>
                            <Link to="/news">Подробнее →</Link>
                        </div>
                    </div>
                </div>
            </section>
            
            <section className="news-section">
                <div className="container">
                    <h2>Последние новости</h2>
                    {loading ? (
                        <div className="loader"></div>
                    ) : (
                        <div className="news-grid">
                            {latestNews.map(news => (
                                <article key={news.id} className="news-card">
                                    {news.image_url && (
                                        <img src={news.image_url} alt={news.title} />
                                    )}
                                    <div className="news-content">
                                        <h3>{news.title}</h3>
                                        <p>{news.content.substring(0, 150)}...</p>
                                        <Link to={`/news/${news.id}`}>Читать далее →</Link>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default Home;