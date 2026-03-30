const express = require('express');
const newsController = require('../controllers/news.controller');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

// Публичные маршруты
router.get('/', newsController.getAll);
router.get('/:id', newsController.getById);

// Защищенные маршруты (только для учителей и админов)
router.post('/', authMiddleware, roleMiddleware(['admin', 'teacher']), newsController.create);
router.put('/:id', authMiddleware, roleMiddleware(['admin', 'teacher']), newsController.update);
router.delete('/:id', authMiddleware, roleMiddleware(['admin', 'teacher']), newsController.delete);

module.exports = router;