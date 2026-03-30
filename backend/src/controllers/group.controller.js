const db = require('../config/database');

class GroupController {
    // Получить все группы
    async getAll(req, res) {
        try {
            const result = await db.query(
                'SELECT * FROM groups ORDER BY year DESC, name'
            );
            res.json(result.rows);
        } catch (error) {
            console.error('Get all groups error:', error);
            res.status(500).json({ error: 'Ошибка получения групп' });
        }
    }
    
    // Получить группу по ID
    async getById(req, res) {
        try {
            const { id } = req.params;
            const result = await db.query(
                'SELECT * FROM groups WHERE id = $1',
                [id]
            );
            
            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Группа не найдена' });
            }
            
            res.json(result.rows[0]);
        } catch (error) {
            console.error('Get group by id error:', error);
            res.status(500).json({ error: 'Ошибка получения группы' });
        }
    }
    
    // Создать группу (только админ)
    async create(req, res) {
        try {
            const { name, year } = req.body;
            
            if (!name || !year) {
                return res.status(400).json({ error: 'Название и год обязательны' });
            }
            
            const result = await db.query(
                'INSERT INTO groups (name, year) VALUES ($1, $2) RETURNING *',
                [name, year]
            );
            
            res.status(201).json(result.rows[0]);
        } catch (error) {
            console.error('Create group error:', error);
            res.status(500).json({ error: 'Ошибка создания группы' });
        }
    }
    
    // Обновить группу
    async update(req, res) {
        try {
            const { id } = req.params;
            const { name, year } = req.body;
            
            const result = await db.query(
                'UPDATE groups SET name = COALESCE($1, name), year = COALESCE($2, year) WHERE id = $3 RETURNING *',
                [name, year, id]
            );
            
            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Группа не найдена' });
            }
            
            res.json(result.rows[0]);
        } catch (error) {
            console.error('Update group error:', error);
            res.status(500).json({ error: 'Ошибка обновления группы' });
        }
    }
    
    // Удалить группу
    async delete(req, res) {
        try {
            const { id } = req.params;
            
            const result = await db.query(
                'DELETE FROM groups WHERE id = $1 RETURNING id',
                [id]
            );
            
            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Группа не найдена' });
            }
            
            res.json({ message: 'Группа успешно удалена' });
        } catch (error) {
            console.error('Delete group error:', error);
            res.status(500).json({ error: 'Ошибка удаления группы' });
        }
    }
}

module.exports = new GroupController();