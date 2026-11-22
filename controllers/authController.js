const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');

// User Registration
exports.register = (req, res) => {
    const { name, email, password } = req.body;

    const normalizedEmail = email.toLowerCase().trim();

    bcrypt.hash(password, 10, (err, hashedPassword) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Password processing failed'
            });
        }

        const sql = `
            INSERT INTO users (name, email, password)
            VALUES (?, ?, ?)
        `;

        db.run(sql, [name.trim(), normalizedEmail, hashedPassword], function (err) {
            if (err) {
                if (err.message.includes('UNIQUE constraint failed')) {
                    return res.status(409).json({
                        success: false,
                        message: 'Email already registered'
                    });
                }

                return res.status(500).json({
                    success: false,
                    message: 'Registration failed'
                });
            }

            res.status(201).json({
                success: true,
                message: 'User registered successfully',
                user: {
                    id: this.lastID,
                    name: name.trim(),
                    email: normalizedEmail
                }
            });
        });
    });
};

// User Login
exports.login = (req, res) => {
    const { email, password } = req.body;

    const normalizedEmail = email.toLowerCase().trim();

    db.get(
        'SELECT * FROM users WHERE email = ?',
        [normalizedEmail],
        (err, user) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Login failed'
                });
            }

            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid email or password'
                });
            }

            bcrypt.compare(password, user.password, (err, isMatch) => {
                if (err || !isMatch) {
                    return res.status(401).json({
                        success: false,
                        message: 'Invalid email or password'
                    });
                }

                const token = jwt.sign(
                    { id: user.id, email: user.email },
                    process.env.JWT_SECRET,
                    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
                );

                res.status(200).json({
                    success: true,
                    message: 'Login successful',
                    token,
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email
                    }
                });
            });
        }
    );
};