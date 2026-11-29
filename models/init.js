const fs = require('fs');
const path = require('path');
const db = require('../config/database');

async function initializeDatabase() {
    await db.query(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
            name TEXT PRIMARY KEY,
            applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
    `);

    const migrationsDirectory = path.join(__dirname, '..', 'migrations');
    const migrationFiles = fs.readdirSync(migrationsDirectory)
        .filter(file => file.endsWith('.sql'))
        .sort();

    for (const migrationFile of migrationFiles) {
        const result = await db.query(
            'SELECT 1 FROM schema_migrations WHERE name = $1',
            [migrationFile]
        );

        if (result.rowCount > 0) {
            continue;
        }

        const sql = fs.readFileSync(path.join(migrationsDirectory, migrationFile), 'utf8');
        const client = await db.connect();

        try {
            await client.query('BEGIN');
            await client.query(sql);
            await client.query(
                'INSERT INTO schema_migrations (name) VALUES ($1)',
                [migrationFile]
            );
            await client.query('COMMIT');
            console.log(`Applied migration: ${migrationFile}`);
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }
}

module.exports = { initializeDatabase };