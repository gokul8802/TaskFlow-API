const { Pool } = require('pg');

function validateDatabaseEnv() {
    if (!process.env.DATABASE_URL) {
        throw new Error('DATABASE_URL is required');
    }
}

validateDatabaseEnv();

const sslEnabled = process.env.DATABASE_SSL
    ? process.env.DATABASE_SSL === 'true'
    : process.env.NODE_ENV === 'production';

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: sslEnabled
        ? { rejectUnauthorized: process.env.DATABASE_SSL_REJECT_UNAUTHORIZED === 'true' }
        : false,
    max: Number.parseInt(process.env.DATABASE_POOL_MAX || '10', 10)
});

module.exports = {
    query: (text, params) => pool.query(text, params),
    connect: () => pool.connect(),
    close: () => pool.end()
};