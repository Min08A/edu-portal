const express = require('express');
const groupController = require('../controllers/group.controller');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

// Публичные маршруты
router.get('/', groupController.getAll);
router.get('/:id', groupController.getById);

// Защищенные маршруты (только админ)
router.post('/', authMiddleware, roleMiddleware(['admin']), groupController.create);
router.put('/:id', authMiddleware, roleMiddleware(['admin']), groupController.update);
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), groupController.delete);

module.exports = router;