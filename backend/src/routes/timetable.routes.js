const express = require('express');
const timetableController = require('../controllers/timetable.controller');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

// Публичные маршруты
router.get('/group', timetableController.getByGroup);
router.get('/teacher', timetableController.getByTeacher);

// Защищенные маршруты (только админ и учителя)
router.post('/', authMiddleware, roleMiddleware(['admin', 'teacher']), timetableController.create);
router.put('/:id', authMiddleware, roleMiddleware(['admin', 'teacher']), timetableController.update);
router.delete('/:id', authMiddleware, roleMiddleware(['admin', 'teacher']), timetableController.delete);

module.exports = router;