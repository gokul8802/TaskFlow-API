const db = require('../config/database');

// Get all tasks belonging to logged-in user
exports.getTasks = (req, res) => {
    db.all(
        'SELECT * FROM tasks WHERE user_id = ? ORDER BY id DESC',
        [req.user.id],
        (err, tasks) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Failed to fetch tasks'
                });
            }

            res.status(200).json({
                success: true,
                count: tasks.length,
                tasks
            });
        }
    );
};

// Create a new task
exports.createTask = (req, res) => {
    const { title, description, status } = req.body;

    db.run(
        `INSERT INTO tasks (user_id, title, description, status)
         VALUES (?, ?, ?, ?)`,
        [req.user.id, title.trim(), description || '', status || 'pending'],
        function (err) {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Failed to create task'
                });
            }

            res.status(201).json({
                success: true,
                message: 'Task created successfully',
                task: {
                    id: this.lastID,
                    title: title.trim(),
                    description: description || '',
                    status: status || 'pending'
                }
            });
        }
    );
};

// Get a single task
exports.getTaskById = (req, res) => {
    db.get(
        'SELECT * FROM tasks WHERE id = ? AND user_id = ?',
        [req.params.id, req.user.id],
        (err, task) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Failed to fetch task'
                });
            }

            if (!task) {
                return res.status(404).json({
                    success: false,
                    message: 'Task not found'
                });
            }

            res.status(200).json({
                success: true,
                task
            });
        }
    );
};

// Update a task
exports.updateTask = (req, res) => {
    const { title, description, status } = req.body;

    db.run(
        `UPDATE tasks
         SET title = ?, description = ?, status = ?,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ? AND user_id = ?`,
        [
            title.trim(),
            description || '',
            status || 'pending',
            req.params.id,
            req.user.id
        ],
        function (err) {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Failed to update task'
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Task not found'
                });
            }

            res.status(200).json({
                success: true,
                message: 'Task updated successfully'
            });
        }
    );
};

// Delete a task
exports.deleteTask = (req, res) => {
    db.run(
        'DELETE FROM tasks WHERE id = ? AND user_id = ?',
        [req.params.id, req.user.id],
        function (err) {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Failed to delete task'
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Task not found'
                });
            }

            res.status(200).json({
                success: true,
                message: 'Task deleted successfully'
            });
        }
    );
};