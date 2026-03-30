import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import './NewsDetail.css';

const NewsDetail = () => {
    const { id } = useParams();
    const [news, setNews] = useState(null);
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        const fetchNews = async () => {
            try {
                const response = await api.get(`/news/${id}`);
                setNews(response.data);
            } catch (error) {
                console.error('Error fetching news:', error);
            } finally {
                setLoading(false);
            }
        };
        
        fetchNews();
    }, [id]);
    
    if (loading) {
        return (
            <div className="container" style={{ textAlign: 'center', padding: '50px' }}>
                <div className="loader"></div>
            </div>
        );
    }
    
    if (!news) {
        return (
            <div className="container" style={{ textAlign: 'center', padding: '50px' }}>
                <h2>Новость не найдена</h2>
                <Link to="/news" className="btn btn-primary">Вернуться к новостям</Link>
            </div>
        );
    }
    
    return (
        <div className="news-detail-container">
            <div className="container">
                <Link to="/news" className="back-link">← Назад к новостям</Link>
                
                <article className="news-detail">
                    <h1>{news.title}</h1>
                    <div className="news-meta">
                        <span>📅 {new Date(news.created_at).toLocaleDateString('ru-RU')}</span>
                        <span>👤 {news.author_name}</span>
                    </div>
                    
                    {news.image_url && (
                        <div className="news-detail-image">
                            <img src={news.image_url} alt={news.title} />
                        </div>
                    )}
                    
                    <div className="news-content">
                        <p>{news.content}</p>
                    </div>
                </article>
            </div>
        </div>
    );
};

export default NewsDetail;