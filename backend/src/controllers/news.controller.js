const db = require('../config/database');

class NewsController {
    // Получить все новости (с пагинацией)
    async getAll(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const offset = (page - 1) * limit;
            
            const result = await db.query(
                `SELECT n.*, u.full_name as author_name
                 FROM news n
                 LEFT JOIN users u ON n.author_id = u.id
                 WHERE n.is_published = true
                 ORDER BY n.created_at DESC
                 LIMIT $1 OFFSET $2`,
                [limit, offset]
            );
            
            const totalResult = await db.query(
                'SELECT COUNT(*) FROM news WHERE is_published = true'
            );
            
            res.json({
                news: result.rows,
                pagination: {
                    page,
                    limit,
                    total: parseInt(totalResult.rows[0].count),
                    pages: Math.ceil(parseInt(totalResult.rows[0].count) / limit)
                }
            });
        } catch (error) {
            console.error('Get all news error:', error);
            res.status(500).json({ error: 'Ошибка получения новостей' });
        }
    }
    
    // Получить новость по ID
    async getById(req, res) {
        try {
            const { id } = req.params;
            
            const result = await db.query(
                `SELECT n.*, u.full_name as author_name
                 FROM news n
                 LEFT JOIN users u ON n.author_id = u.id
                 WHERE n.id = $1 AND n.is_published = true`,
                [id]
            );
            
            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Новость не найдена' });
            }
            
            res.json(result.rows[0]);
        } catch (error) {
            console.error('Get news by id error:', error);
            res.status(500).json({ error: 'Ошибка получения новости' });
        }
    }
    
    // Создать новость (только для учителей и админов)
    async create(req, res) {
        try {
            const { title, content, image_url, is_published } = req.body;
            const author_id = req.user.id;
            
            if (!title || !content) {
                return res.status(400).json({ error: 'Заголовок и содержание обязательны' });
            }
            
            const result = await db.query(
                `INSERT INTO news (title, content, image_url, author_id, is_published)
                 VALUES ($1, $2, $3, $4, $5)
                 RETURNING *`,
                [title, content, image_url || null, author_id, is_published !== false]
            );
            
            res.status(201).json(result.rows[0]);
        } catch (error) {
            console.error('Create news error:', error);
            res.status(500).json({ error: 'Ошибка создания новости' });
        }
    }
    
    // Обновить новость
    async update(req, res) {
        try {
            const { id } = req.params;
            const { title, content, image_url, is_published } = req.body;
            
            // Проверка существования новости и прав доступа
            const newsCheck = await db.query(
                'SELECT author_id FROM news WHERE id = $1',
                [id]
            );
            
            if (newsCheck.rows.length === 0) {
                return res.status(404).json({ error: 'Новость не найдена' });
            }
            
            if (newsCheck.rows[0].author_id !== req.user.id && req.user.role !== 'admin') {
                return res.status(403).json({ error: 'Нет прав для редактирования' });
            }
            
            const result = await db.query(
                `UPDATE news 
                 SET title = COALESCE($1, title),
                     content = COALESCE($2, content),
                     image_url = COALESCE($3, image_url),
                     is_published = COALESCE($4, is_published)
                 WHERE id = $5
                 RETURNING *`,
                [title, content, image_url, is_published, id]
            );
            
            res.json(result.rows[0]);
        } catch (error) {
            console.error('Update news error:', error);
            res.status(500).json({ error: 'Ошибка обновления новости' });
        }
    }
    
    // Удалить новость
    async delete(req, res) {
        try {
            const { id } = req.params;
            
            // Проверка прав
            const newsCheck = await db.query(
                'SELECT author_id FROM news WHERE id = $1',
                [id]
            );
            
            if (newsCheck.rows.length === 0) {
                return res.status(404).json({ error: 'Новость не найдена' });
            }
            
            if (newsCheck.rows[0].author_id !== req.user.id && req.user.role !== 'admin') {
                return res.status(403).json({ error: 'Нет прав для удаления' });
            }
            
            await db.query('DELETE FROM news WHERE id = $1', [id]);
            
            res.json({ message: 'Новость успешно удалена' });
        } catch (error) {
            console.error('Delete news error:', error);
            res.status(500).json({ error: 'Ошибка удаления новости' });
        }
    }
}

module.exports = new NewsController();