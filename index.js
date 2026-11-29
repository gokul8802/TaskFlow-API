require('dotenv').config();

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const db = require('./config/database');
const { initializeDatabase } = require('./models/init');

const app = express();

// Middleware
app.use(helmet());

const allowedOrigins = [
    ...(process.env.NODE_ENV !== 'production' ? ['http://localhost:5173'] : []),
    ...(process.env.FRONTEND_URL
        ? process.env.FRONTEND_URL.split(',').map(origin => origin.trim()).filter(Boolean)
        : [])
];

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS'));
    }
}));

app.use(express.json());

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
app.get('/api/health', async (req, res) => {
    try {
        await db.query('SELECT 1');
        return res.status(200).json({
            success: true,
            message: 'Server and database are running'
        });
    } catch (error) {
        return res.status(503).json({
            success: false,
            message: 'Database unavailable'
        });
    }
});

// Invalid route handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'API endpoint not found'
    });
});

// Global error handler
app.use((error, req, res, next) => {
    if (error.message === 'Origin not allowed by CORS') {
        return res.status(403).json({
            success: false,
            message: 'Origin not allowed'
        });
    }

    if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
        return res.status(400).json({
            success: false,
            message: 'Invalid JSON body'
        });
    }

    console.error('Unhandled server error:', error.message);
    return res.status(500).json({
        success: false,
        message: 'Internal server error'
    });
});

const PORT = process.env.PORT || 5000;
let server;

function validateEnvironment() {
    const missing = [];
    if (!process.env.DATABASE_URL) missing.push('DATABASE_URL');
    if (!process.env.JWT_SECRET) missing.push('JWT_SECRET');

    if (missing.length > 0) {
        throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }
}

async function startServer() {
    validateEnvironment();
    await initializeDatabase();
    await db.query('SELECT 1');

    server = app.listen(PORT, () => {
        console.log(`TaskFlow API running on port ${PORT}`);
    });
}

async function shutdown(signal) {
    console.log(`${signal} received. Closing server and database pool.`);

    if (server) {
        await new Promise(resolve => server.close(resolve));
    }

    await db.close();
    process.exit(0);
}

process.once('SIGTERM', () => shutdown('SIGTERM'));
process.once('SIGINT', () => shutdown('SIGINT'));

if (require.main === module) {
    startServer().catch(error => {
        console.error('Server startup failed:', error.message);
        process.exit(1);
    });
}

module.exports = app;