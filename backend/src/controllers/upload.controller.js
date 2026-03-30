const db = require('../config/database');
const fs = require('fs');
const path = require('path');

class UploadController {
    // Загрузка файла
    async uploadFile(req, res) {
        try {
            if (!req.file) {
                return res.status(400).json({ error: 'Файл не загружен' });
            }
            
            const { related_entity, related_id } = req.body;
            const file = req.file;
            
            // Сохраняем информацию о файле в БД
            const result = await db.query(
                `INSERT INTO media (file_name, file_path, mime_type, file_size, related_entity, related_id, uploaded_by)
                 VALUES ($1, $2, $3, $4, $5, $6, $7)
                 RETURNING id, file_path`,
                [
                    file.originalname,
                    file.path,
                    file.mimetype,
                    file.size,
                    related_entity || null,
                    related_id || null,
                    req.user.id
                ]
            );
            
            res.json({
                message: 'Файл успешно загружен',
                file_id: result.rows[0].id,
                file_path: result.rows[0].file_path,
                file_url: `/${result.rows[0].file_path}`
            });
        } catch (error) {
            console.error('Upload file error:', error);
            res.status(500).json({ error: 'Ошибка загрузки файла' });
        }
    }
    
    // Удаление файла
    async deleteFile(req, res) {
        try {
            const { id } = req.params;
            
            // Получаем информацию о файле
            const fileInfo = await db.query(
                'SELECT * FROM media WHERE id = $1',
                [id]
            );
            
            if (fileInfo.rows.length === 0) {
                return res.status(404).json({ error: 'Файл не найден' });
            }
            
            const filePath = fileInfo.rows[0].file_path;
            
            // Удаляем файл с диска
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
            
            // Удаляем запись из БД
            await db.query('DELETE FROM media WHERE id = $1', [id]);
            
            res.json({ message: 'Файл успешно удален' });
        } catch (error) {
            console.error('Delete file error:', error);
            res.status(500).json({ error: 'Ошибка удаления файла' });
        }
    }
    
    // Получение списка файлов
    async getFiles(req, res) {
        try {
            const { related_entity, related_id } = req.query;
            
            let query = 'SELECT * FROM media WHERE 1=1';
            const params = [];
            let paramIndex = 1;
            
            if (related_entity) {
                query += ` AND related_entity = $${paramIndex}`;
                params.push(related_entity);
                paramIndex++;
            }
            
            if (related_id) {
                query += ` AND related_id = $${paramIndex}`;
                params.push(related_id);
                paramIndex++;
            }
            
            query += ` ORDER BY uploaded_at DESC`;
            
            const result = await db.query(query, params);
            res.json(result.rows);
        } catch (error) {
            console.error('Get files error:', error);
            res.status(500).json({ error: 'Ошибка получения файлов' });
        }
    }
}

module.exports = new UploadController();