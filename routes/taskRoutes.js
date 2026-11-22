const express = require('express');
const { body, param } = require('express-validator');

const authenticateToken = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validate');

const {
    getTasks,
    createTask,
    getTaskById,
    updateTask,
    deleteTask
} = require('../controllers/taskController');

const router = express.Router();

// Apply authentication to all task routes
router.use(authenticateToken);

// Task ID validation
const taskIdValidation = [
    param('id').isInt({ min: 1 }).withMessage('Valid task ID is required')
];

// Task input validation
const taskValidation = [
    body('title')
        .trim()
        .notEmpty().withMessage('Task title is required')
        .isLength({ max: 100 }).withMessage('Title must not exceed 100 characters'),

    body('description')
        .optional()
        .isString().withMessage('Description must be text'),

    body('status')
        .optional()
        .isIn(['pending', 'in-progress', 'completed'])
        .withMessage('Status must be pending, in-progress, or completed')
];

// CRUD endpoints
router.get('/', getTasks);

router.post('/', taskValidation, validateRequest, createTask);

router.get('/:id', taskIdValidation, validateRequest, getTaskById);

router.put('/:id', [...taskIdValidation, ...taskValidation], validateRequest, updateTask);

router.delete('/:id', taskIdValidation, validateRequest, deleteTask);

module.exports = router;