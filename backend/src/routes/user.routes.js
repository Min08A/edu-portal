const express = require('express');
const userController = require('../controllers/user.controller');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

// Все маршруты требуют аутентификации
router.use(authMiddleware);

// GET /api/users - получить всех пользователей (только админ)
router.get('/', roleMiddleware(['admin']), userController.getAll);

// GET /api/users/:id - получить пользователя по ID
router.get('/:id', userController.getById);

// PUT /api/users/:id - обновить пользователя
router.put('/:id', userController.update);

// DELETE /api/users/:id - удалить пользователя (только админ)
router.delete('/:id', roleMiddleware(['admin']), userController.delete);

// PUT /api/users/:id/avatar - обновить аватар
router.put('/:id/avatar', userController.updateAvatar);

module.exports = router;