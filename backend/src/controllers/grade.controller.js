const db = require('../config/database');

class GradeController {
    // Получить оценки ученика
    async getByStudent(req, res) {
        try {
            const { studentId, subjectId } = req.query;
            
            if (!studentId) {
                return res.status(400).json({ error: 'ID ученика обязателен' });
            }
            
            let query = `
                SELECT g.*, s.name as subject_name
                FROM grades g
                JOIN subjects s ON g.subject_id = s.id
                WHERE g.student_id = $1
            `;
            const params = [studentId];
            
            if (subjectId) {
                query += ` AND g.subject_id = $2`;
                params.push(subjectId);
            }
            
            query += ` ORDER BY g.date DESC, g.subject_id`;
            
            const result = await db.query(query, params);
            res.json(result.rows);
        } catch (error) {
            console.error('Get grades by student error:', error);
            res.status(500).json({ error: 'Ошибка получения оценок' });
        }
    }
    
    // Выставить оценку
    async create(req, res) {
        try {
            const { student_id, subject_id, value, comment } = req.body;
            
            if (!student_id || !subject_id || !value) {
                return res.status(400).json({ error: 'Все поля обязательны' });
            }
            
            if (value < 1 || value > 5) {
                return res.status(400).json({ error: 'Оценка должна быть от 1 до 5' });
            }
            
            const result = await db.query(
                `INSERT INTO grades (student_id, subject_id, value, comment, date)
                 VALUES ($1, $2, $3, $4, CURRENT_DATE)
                 ON CONFLICT (student_id, subject_id, date) 
                 DO UPDATE SET value = EXCLUDED.value, comment = EXCLUDED.comment
                 RETURNING *`,
                [student_id, subject_id, value, comment || null]
            );
            
            res.status(201).json(result.rows[0]);
        } catch (error) {
            console.error('Create grade error:', error);
            res.status(500).json({ error: 'Ошибка выставления оценки' });
        }
    }
    
    // Обновить оценку
    async update(req, res) {
        try {
            const { id } = req.params;
            const { value, comment } = req.body;
            
            const result = await db.query(
                'UPDATE grades SET value = COALESCE($1, value), comment = COALESCE($2, comment) WHERE id = $3 RETURNING *',
                [value, comment, id]
            );
            
            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Оценка не найдена' });
            }
            
            res.json(result.rows[0]);
        } catch (error) {
            console.error('Update grade error:', error);
            res.status(500).json({ error: 'Ошибка обновления оценки' });
        }
    }
    
    // Удалить оценку
    async delete(req, res) {
        try {
            const { id } = req.params;
            
            const result = await db.query(
                'DELETE FROM grades WHERE id = $1 RETURNING id',
                [id]
            );
            
            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Оценка не найдена' });
            }
            
            res.json({ message: 'Оценка удалена' });
        } catch (error) {
            console.error('Delete grade error:', error);
            res.status(500).json({ error: 'Ошибка удаления оценки' });
        }
    }
}

module.exports = new GradeController();