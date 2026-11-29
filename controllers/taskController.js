const db = require('../config/database');

// Get all tasks belonging to logged-in user
exports.getTasks = async (req, res) => {
    try {
        const result = await db.query(
            'SELECT * FROM tasks WHERE user_id = $1 ORDER BY id DESC',
            [req.user.id]
        );

        return res.status(200).json({
            success: true,
            count: result.rows.length,
            tasks: result.rows
        });
    } catch (error) {
        console.error('Failed to fetch tasks:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch tasks'
        });
    }
};

// Create a new task
exports.createTask = async (req, res) => {
    const { title, description, status } = req.body;

    try {
        const result = await db.query(
            `INSERT INTO tasks (user_id, title, description, status)
             VALUES ($1, $2, $3, $4)
             RETURNING id, title, description, status`,
            [req.user.id, title.trim(), description || '', status || 'pending']
        );

        return res.status(201).json({
            success: true,
            message: 'Task created successfully',
            task: result.rows[0]
        });
    } catch (error) {
        console.error('Failed to create task:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Failed to create task'
        });
    }
};

// Get a single task
exports.getTaskById = async (req, res) => {
    try {
        const result = await db.query(
            'SELECT * FROM tasks WHERE id = $1 AND user_id = $2',
            [req.params.id, req.user.id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }

        return res.status(200).json({
            success: true,
            task: result.rows[0]
        });
    } catch (error) {
        console.error('Failed to fetch task:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch task'
        });
    }
};

// Update a task
exports.updateTask = async (req, res) => {
    const { title, description, status } = req.body;

    try {
        const result = await db.query(
            `UPDATE tasks
             SET title = $1, description = $2, status = $3,
                 updated_at = NOW()
             WHERE id = $4 AND user_id = $5`,
            [
                title.trim(),
                description || '',
                status || 'pending',
                req.params.id,
                req.user.id
            ]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Task updated successfully'
        });
    } catch (error) {
        console.error('Failed to update task:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Failed to update task'
        });
    }
};

// Delete a task
exports.deleteTask = async (req, res) => {
    try {
        const result = await db.query(
            'DELETE FROM tasks WHERE id = $1 AND user_id = $2',
            [req.params.id, req.user.id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Task deleted successfully'
        });
    } catch (error) {
        console.error('Failed to delete task:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Failed to delete task'
        });
    }
};