const express = require('express');
const { body } = require('express-validator');
const { register, login } = require('../controllers/authController');
const validateRequest = require('../middleware/validate');

const router = express.Router();

// Registration validation
const registerValidation = [
    body('name')
        .trim()
        .notEmpty().withMessage('Name is required')
        .isLength({ max: 50 }).withMessage('Name must not exceed 50 characters'),

    body('email')
        .trim()
        .isEmail().withMessage('Enter a valid email address'),

    body('password')
        .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
];

// Login validation
const loginValidation = [
    body('email')
        .trim()
        .isEmail().withMessage('Enter a valid email address'),

    body('password')
        .notEmpty().withMessage('Password is required')
];

// Authentication routes
router.post('/register', registerValidation, validateRequest, register);
router.post('/login', loginValidation, validateRequest, login);

module.exports = router;