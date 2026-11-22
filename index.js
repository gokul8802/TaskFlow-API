require('dotenv').config();

const express = require('express');
const helmet = require('helmet');

const app = express();

// Middleware
app.use(helmet());
app.use(express.json());

// Database initialization
require('./models/init');

// API routes
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Home route
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'TaskFlow API is running successfully'
    });
});

// Health check
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Server and database are running'
    });
});

// Invalid route handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'API endpoint not found'
    });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`TaskFlow API running at http://localhost:${PORT}`);
});