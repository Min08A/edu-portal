const express = require('express');
const gradeController = require('../controllers/grade.controller');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

// Все маршруты требуют аутентификации
router.use(authMiddleware);

// GET /api/grades - получить оценки
router.get('/', gradeController.getByStudent);

// POST /api/grades - выставить оценку (только учителя)
router.post('/', roleMiddleware(['admin', 'teacher']), gradeController.create);

// PUT /api/grades/:id - обновить оценку (только учителя)
router.put('/:id', roleMiddleware(['admin', 'teacher']), gradeController.update);

// DELETE /api/grades/:id - удалить оценку (только учителя)
router.delete('/:id', roleMiddleware(['admin', 'teacher']), gradeController.delete);

module.exports = router;