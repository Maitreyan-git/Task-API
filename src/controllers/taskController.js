const db = require('../config/db');
const { v4: uuidv4 } = require('uuid');

// CREATE TASK
const createTask = async (req, res) => {
  try {
    const { title, description } = req.body;
    const id = uuidv4();
    const user_id = req.user.id; // comes from auth middleware

    await db.query(
      'INSERT INTO tasks (id, title, description, user_id) VALUES (?, ?, ?, ?)',
      [id, title, description, user_id]
    );

    res.status(201).json({
      message: 'Task created',
      task: { id, title, description, status: 'pending', user_id }
    });

  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// GET ALL TASKS (with pagination)
const getTasks = async (req, res) => {
  try {
    const user_id = req.user.id;

    // Pagination: ?page=1&limit=10
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    // Get tasks for this user only
    const [tasks] = await db.query(
      'SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [user_id, limit, offset]
    );

    // Get total count for pagination info
    const [[{ total }]] = await db.query(
      'SELECT COUNT(*) as total FROM tasks WHERE user_id = ?',
      [user_id]
    );

    res.json({
      tasks,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// UPDATE TASK STATUS
const updateTaskStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const user_id = req.user.id;

    // Check task exists and belongs to this user
    const [tasks] = await db.query(
      'SELECT * FROM tasks WHERE id = ? AND user_id = ?',
      [id, user_id]
    );

    if (tasks.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    await db.query(
      'UPDATE tasks SET status = ? WHERE id = ?',
      [status, id]
    );

    res.json({ message: 'Task updated', task: { ...tasks[0], status } });

  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// DELETE TASK
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    const [tasks] = await db.query(
      'SELECT * FROM tasks WHERE id = ? AND user_id = ?',
      [id, user_id]
    );

    if (tasks.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    await db.query('DELETE FROM tasks WHERE id = ?', [id]);

    res.json({ message: 'Task deleted successfully' });

  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { createTask, getTasks, updateTaskStatus, deleteTask };