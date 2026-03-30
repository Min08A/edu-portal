import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import './News.css';

const News = () => {
    const [news, setNews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    
    useEffect(() => {
        const fetchNews = async () => {
            setLoading(true);
            try {
                const response = await api.get(`/news?page=${page}&limit=6`);
                setNews(response.data.news);
                setTotalPages(response.data.pagination.pages);
            } catch (error) {
                console.error('Error fetching news:', error);
            } finally {
                setLoading(false);
            }
        };
        
        fetchNews();
    }, [page]);
    
    return (
        <div className="news-container">
            <div className="container">
                <h1>Новости и объявления</h1>
                
                {loading ? (
                    <div className="loader-container">
                        <div className="loader"></div>
                    </div>
                ) : (
                    <>
                        <div className="news-list">
                            {news.map(item => (
                                <article key={item.id} className="news-item">
                                    {item.image_url && (
                                        <div className="news-image">
                                            <img src={item.image_url} alt={item.title} />
                                        </div>
                                    )}
                                    <div className="news-details">
                                        <h2>
                                            <Link to={`/news/${item.id}`}>{item.title}</Link>
                                        </h2>
                                        <div className="news-meta">
                                            <span>📅 {new Date(item.created_at).toLocaleDateString('ru-RU')}</span>
                                            <span>👤 {item.author_name}</span>
                                        </div>
                                        <p>{item.content.substring(0, 200)}...</p>
                                        <Link to={`/news/${item.id}`} className="read-more">
                                            Читать далее →
                                        </Link>
                                    </div>
                                </article>
                            ))}
                        </div>
                        
                        {totalPages > 1 && (
                            <div className="pagination">
                                <button 
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                >
                                    Назад
                                </button>
                                <span>Страница {page} из {totalPages}</span>
                                <button 
                                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                    disabled={page === totalPages}
                                >
                                    Вперед
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default News;