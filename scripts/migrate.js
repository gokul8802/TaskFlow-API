require('dotenv').config();

const db = require('../config/database');
const { initializeDatabase } = require('../models/init');

initializeDatabase()
    .then(async () => {
        await db.close();
        console.log('Database migrations completed');
    })
    .catch(async error => {
        console.error('Database migration failed:', error.message);
        await db.close();
        process.exit(1);
    });
