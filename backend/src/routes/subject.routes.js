const express = require('express');
const subjectController = require('../controllers/subject.controller');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

// Публичные маршруты
router.get('/', subjectController.getAll);
router.get('/:id', subjectController.getById);

// Защищенные маршруты (только админ и учителя)
router.post('/', authMiddleware, roleMiddleware(['admin', 'teacher']), subjectController.create);
router.put('/:id', authMiddleware, roleMiddleware(['admin', 'teacher']), subjectController.update);
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), subjectController.delete);

module.exports = router;