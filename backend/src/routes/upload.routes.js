const express = require('express');
const uploadController = require('../controllers/upload.controller');
const upload = require('../middleware/upload');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Все маршруты требуют аутентификации
router.use(authMiddleware);

// POST /api/upload - загрузка файла
router.post('/', upload.single('file'), uploadController.uploadFile);

// DELETE /api/upload/:id - удаление файла
router.delete('/:id', uploadController.deleteFile);

// GET /api/upload - список файлов
router.get('/', uploadController.getFiles);

module.exports = router;