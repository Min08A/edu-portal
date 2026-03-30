const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/database');
const { validationResult } = require('express-validator');

class AuthController {
    // Регистрация пользователя
    async register(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }
            
            const { email, password, full_name, role, group_id } = req.body;
            
            // Проверка существования пользователя
            const existingUser = await db.query(
                'SELECT id FROM users WHERE email = $1',
                [email]
            );
            
            if (existingUser.rows.length > 0) {
                return res.status(400).json({ error: 'Пользователь с таким email уже существует' });
            }
            
            // Хеширование пароля
            const saltRounds = 10;
            const passwordHash = await bcrypt.hash(password, saltRounds);
            
            // Создание пользователя
            const result = await db.query(
                `INSERT INTO users (email, password_hash, full_name, role, group_id) 
                 VALUES ($1, $2, $3, $4, $5) 
                 RETURNING id, email, full_name, role, group_id`,
                [email, passwordHash, full_name, role || 'student', group_id || null]
            );
            
            res.status(201).json({
                message: 'Пользователь успешно зарегистрирован',
                user: result.rows[0]
            });
        } catch (error) {
            console.error('Registration error:', error);
            res.status(500).json({ error: 'Ошибка при регистрации' });
        }
    }
    
    // Вход в систему
    async login(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }
            
            const { email, password } = req.body;
            
            // Поиск пользователя
            const result = await db.query(
                `SELECT u.*, g.name as group_name 
                 FROM users u 
                 LEFT JOIN groups g ON u.group_id = g.id 
                 WHERE u.email = $1`,
                [email]
            );
            
            if (result.rows.length === 0) {
                return res.status(401).json({ error: 'Неверный email или пароль' });
            }
            
            const user = result.rows[0];
            
            // Проверка пароля
            const isValidPassword = await bcrypt.compare(password, user.password_hash);
            if (!isValidPassword) {
                return res.status(401).json({ error: 'Неверный email или пароль' });
            }
            
            // Генерация JWT
            const token = jwt.sign(
                { id: user.id, email: user.email, role: user.role },
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRES_IN }
            );
            
            // Удаляем пароль из ответа
            delete user.password_hash;
            
            res.json({
                message: 'Вход выполнен успешно',
                token,
                user
            });
        } catch (error) {
            console.error('Login error:', error);
            res.status(500).json({ error: 'Ошибка при входе' });
        }
    }
    
    // Получение информации о текущем пользователе
    async getMe(req, res) {
        try {
            const result = await db.query(
                `SELECT u.id, u.email, u.full_name, u.role, u.group_id, u.avatar_url, u.created_at,
                        g.name as group_name
                 FROM users u
                 LEFT JOIN groups g ON u.group_id = g.id
                 WHERE u.id = $1`,
                [req.user.id]
            );
            
            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Пользователь не найден' });
            }
            
            res.json(result.rows[0]);
        } catch (error) {
            console.error('Get me error:', error);
            res.status(500).json({ error: 'Ошибка получения данных' });
        }
    }
}

module.exports = new AuthController();