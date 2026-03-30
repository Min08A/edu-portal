const db = require('../config/database');

class TimetableController {
    // Получить расписание для группы
    async getByGroup(req, res) {
        try {
            const { groupId } = req.query;
            
            if (!groupId) {
                return res.status(400).json({ error: 'ID группы обязателен' });
            }
            
            const result = await db.query(
                `SELECT t.*, 
                        s.name as subject_name,
                        u.full_name as teacher_name,
                        g.name as group_name
                 FROM timetable t
                 JOIN subjects s ON t.subject_id = s.id
                 LEFT JOIN users u ON t.teacher_id = u.id
                 JOIN groups g ON t.group_id = g.id
                 WHERE t.group_id = $1
                 ORDER BY t.day_of_week, t.lesson_number`,
                [groupId]
            );
            
            res.json(result.rows);
        } catch (error) {
            console.error('Get timetable by group error:', error);
            res.status(500).json({ error: 'Ошибка получения расписания' });
        }
    }
    
    // Получить расписание для учителя
    async getByTeacher(req, res) {
        try {
            const { teacherId } = req.query;
            
            if (!teacherId) {
                return res.status(400).json({ error: 'ID учителя обязателен' });
            }
            
            const result = await db.query(
                `SELECT t.*, 
                        s.name as subject_name,
                        g.name as group_name
                 FROM timetable t
                 JOIN subjects s ON t.subject_id = s.id
                 JOIN groups g ON t.group_id = g.id
                 WHERE t.teacher_id = $1
                 ORDER BY t.day_of_week, t.lesson_number`,
                [teacherId]
            );
            
            res.json(result.rows);
        } catch (error) {
            console.error('Get timetable by teacher error:', error);
            res.status(500).json({ error: 'Ошибка получения расписания' });
        }
    }
    
    // Создать запись расписания
    async create(req, res) {
        try {
            const { group_id, subject_id, teacher_id, day_of_week, lesson_number, room } = req.body;
            
            if (!group_id || !subject_id || !day_of_week || !lesson_number) {
                return res.status(400).json({ error: 'Не все обязательные поля заполнены' });
            }
            
            const result = await db.query(
                `INSERT INTO timetable (group_id, subject_id, teacher_id, day_of_week, lesson_number, room)
                 VALUES ($1, $2, $3, $4, $5, $6)
                 ON CONFLICT (group_id, day_of_week, lesson_number) 
                 DO UPDATE SET 
                    subject_id = EXCLUDED.subject_id,
                    teacher_id = EXCLUDED.teacher_id,
                    room = EXCLUDED.room
                 RETURNING *`,
                [group_id, subject_id, teacher_id || null, day_of_week, lesson_number, room || null]
            );
            
            res.status(201).json(result.rows[0]);
        } catch (error) {
            console.error('Create timetable error:', error);
            res.status(500).json({ error: 'Ошибка создания расписания' });
        }
    }
    
    // Обновить запись расписания
    async update(req, res) {
        try {
            const { id } = req.params;
            const { subject_id, teacher_id, room } = req.body;
            
            const result = await db.query(
                `UPDATE timetable 
                 SET subject_id = COALESCE($1, subject_id),
                     teacher_id = COALESCE($2, teacher_id),
                     room = COALESCE($3, room)
                 WHERE id = $4
                 RETURNING *`,
                [subject_id, teacher_id, room, id]
            );
            
            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Запись расписания не найдена' });
            }
            
            res.json(result.rows[0]);
        } catch (error) {
            console.error('Update timetable error:', error);
            res.status(500).json({ error: 'Ошибка обновления расписания' });
        }
    }
    
    // Удалить запись расписания
    async delete(req, res) {
        try {
            const { id } = req.params;
            
            const result = await db.query(
                'DELETE FROM timetable WHERE id = $1 RETURNING id',
                [id]
            );
            
            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Запись расписания не найдена' });
            }
            
            res.json({ message: 'Запись расписания удалена' });
        } catch (error) {
            console.error('Delete timetable error:', error);
            res.status(500).json({ error: 'Ошибка удаления расписания' });
        }
    }
}

module.exports = new TimetableController();