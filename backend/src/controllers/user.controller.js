const db = require('../config/database');
const bcrypt = require('bcrypt');

class UserController {
    // Получить всех пользователей
    async getAll(req, res) {
        try {
            const { role, group_id } = req.query;
            let query = `
                SELECT u.id, u.email, u.full_name, u.role, u.group_id, u.avatar_url, u.created_at,
                       g.name as group_name
                FROM users u
                LEFT JOIN groups g ON u.group_id = g.id
                WHERE 1=1
            `;
            const params = [];
            let paramIndex = 1;
            
            if (role) {
                query += ` AND u.role = $${paramIndex}`;
                params.push(role);
                paramIndex++;
            }
            
            if (group_id) {
                query += ` AND u.group_id = $${paramIndex}`;
                params.push(group_id);
                paramIndex++;
            }
            
            query += ` ORDER BY u.created_at DESC`;
            
            const result = await db.query(query, params);
            res.json(result.rows);
        } catch (error) {
            console.error('Get all users error:', error);
            res.status(500).json({ error: 'Ошибка получения пользователей' });
        }
    }
    
    // Получить пользователя по ID
    async getById(req, res) {
        try {
            const { id } = req.params;
            
            const result = await db.query(
                `SELECT u.id, u.email, u.full_name, u.role, u.group_id, u.avatar_url, u.created_at,
                        g.name as group_name
                 FROM users u
                 LEFT JOIN groups g ON u.group_id = g.id
                 WHERE u.id = $1`,
                [id]
            );
            
            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Пользователь не найден' });
            }
            
            res.json(result.rows[0]);
        } catch (error) {
            console.error('Get user by id error:', error);
            res.status(500).json({ error: 'Ошибка получения пользователя' });
        }
    }
    
    // Обновить пользователя
    async update(req, res) {
        try {
            const { id } = req.params;
            const { email, full_name, role, group_id } = req.body;
            
            // Проверка прав (только админ или сам пользователь)
            if (req.user.id !== parseInt(id) && req.user.role !== 'admin') {
                return res.status(403).json({ error: 'Нет прав для редактирования' });
            }
            
            // Проверка существования пользователя
            const userCheck = await db.query(
                'SELECT id FROM users WHERE id = $1',
                [id]
            );
            
            if (userCheck.rows.length === 0) {
                return res.status(404).json({ error: 'Пользователь не найден' });
            }
            
            // Проверка email на уникальность
            if (email) {
                const emailCheck = await db.query(
                    'SELECT id FROM users WHERE email = $1 AND id != $2',
                    [email, id]
                );
                
                if (emailCheck.rows.length > 0) {
                    return res.status(400).json({ error: 'Email уже используется' });
                }
            }
            
            const result = await db.query(
                `UPDATE users 
                 SET email = COALESCE($1, email),
                     full_name = COALESCE($2, full_name),
                     role = COALESCE($3, role),
                     group_id = COALESCE($4, group_id)
                 WHERE id = $5
                 RETURNING id, email, full_name, role, group_id, avatar_url`,
                [email, full_name, role, group_id, id]
            );
            
            res.json(result.rows[0]);
        } catch (error) {
            console.error('Update user error:', error);
            res.status(500).json({ error: 'Ошибка обновления пользователя' });
        }
    }
    
    // Удалить пользователя (только админ)
    async delete(req, res) {
        try {
            const { id } = req.params;
            
            if (req.user.role !== 'admin') {
                return res.status(403).json({ error: 'Нет прав для удаления' });
            }
            
            const result = await db.query(
                'DELETE FROM users WHERE id = $1 RETURNING id',
                [id]
            );
            
            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Пользователь не найден' });
            }
            
            res.json({ message: 'Пользователь успешно удален' });
        } catch (error) {
            console.error('Delete user error:', error);
            res.status(500).json({ error: 'Ошибка удаления пользователя' });
        }
    }
    
    // Обновить аватар
    async updateAvatar(req, res) {
        try {
            const { id } = req.params;
            const { avatar_url } = req.body;
            
            if (req.user.id !== parseInt(id) && req.user.role !== 'admin') {
                return res.status(403).json({ error: 'Нет прав для редактирования' });
            }
            
            const result = await db.query(
                'UPDATE users SET avatar_url = $1 WHERE id = $2 RETURNING id, avatar_url',
                [avatar_url, id]
            );
            
            res.json({ message: 'Аватар обновлен', avatar_url: result.rows[0].avatar_url });
        } catch (error) {
            console.error('Update avatar error:', error);
            res.status(500).json({ error: 'Ошибка обновления аватара' });
        }
    }
}

module.exports = new UserController();