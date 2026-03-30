const db = require('../config/database');

class SubjectController {
    // Получить все предметы
    async getAll(req, res) {
        try {
            const result = await db.query(
                `SELECT s.*, u.full_name as teacher_name
                 FROM subjects s
                 LEFT JOIN users u ON s.teacher_id = u.id
                 ORDER BY s.name`
            );
            res.json(result.rows);
        } catch (error) {
            console.error('Get all subjects error:', error);
            res.status(500).json({ error: 'Ошибка получения предметов' });
        }
    }
    
    // Получить предмет по ID
    async getById(req, res) {
        try {
            const { id } = req.params;
            const result = await db.query(
                `SELECT s.*, u.full_name as teacher_name
                 FROM subjects s
                 LEFT JOIN users u ON s.teacher_id = u.id
                 WHERE s.id = $1`,
                [id]
            );
            
            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Предмет не найден' });
            }
            
            res.json(result.rows[0]);
        } catch (error) {
            console.error('Get subject by id error:', error);
            res.status(500).json({ error: 'Ошибка получения предмета' });
        }
    }
    
    // Создать предмет
    async create(req, res) {
        try {
            const { name, teacher_id } = req.body;
            
            if (!name) {
                return res.status(400).json({ error: 'Название предмета обязательно' });
            }
            
            const result = await db.query(
                'INSERT INTO subjects (name, teacher_id) VALUES ($1, $2) RETURNING *',
                [name, teacher_id || null]
            );
            
            res.status(201).json(result.rows[0]);
        } catch (error) {
            console.error('Create subject error:', error);
            res.status(500).json({ error: 'Ошибка создания предмета' });
        }
    }
    
    // Обновить предмет
    async update(req, res) {
        try {
            const { id } = req.params;
            const { name, teacher_id } = req.body;
            
            const result = await db.query(
                'UPDATE subjects SET name = COALESCE($1, name), teacher_id = COALESCE($2, teacher_id) WHERE id = $3 RETURNING *',
                [name, teacher_id, id]
            );
            
            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Предмет не найден' });
            }
            
            res.json(result.rows[0]);
        } catch (error) {
            console.error('Update subject error:', error);
            res.status(500).json({ error: 'Ошибка обновления предмета' });
        }
    }
    
    // Удалить предмет
    async delete(req, res) {
        try {
            const { id } = req.params;
            
            const result = await db.query(
                'DELETE FROM subjects WHERE id = $1 RETURNING id',
                [id]
            );
            
            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Предмет не найден' });
            }
            
            res.json({ message: 'Предмет успешно удален' });
        } catch (error) {
            console.error('Delete subject error:', error);
            res.status(500).json({ error: 'Ошибка удаления предмета' });
        }
    }
}

module.exports = new SubjectController();