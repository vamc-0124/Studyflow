const express = require('express');
const cors = require('cors');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Request logging middleware for debugging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// ==========================================
// 1. HEALTH CHECK ENDPOINT
// ==========================================
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'StudyFlow API is running smoothly',
    timestamp: new Date().toISOString()
  });
});

// ==========================================
// 2. SUBJECT ENDPOINTS
// ==========================================

// GET /api/subjects - Retrieve all subjects
app.get('/api/subjects', (req, res) => {
  const sql = 'SELECT * FROM subjects ORDER BY exam_date ASC, id ASC';
  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error('Error fetching subjects:', err.message);
      return res.status(500).json({ error: 'Failed to fetch subjects from database.' });
    }
    res.status(200).json(rows);
  });
});

// POST /api/subjects - Create a new subject
app.post('/api/subjects', (req, res) => {
  const { name, exam_date, difficulty, syllabus_completion } = req.body;

  // Validation
  if (!name || typeof name !== 'string' || name.trim() === '') {
    return res.status(400).json({ error: 'Subject name is required.' });
  }

  if (!exam_date || isNaN(Date.parse(exam_date))) {
    return res.status(400).json({ error: 'A valid exam date (YYYY-MM-DD) is required.' });
  }

  const validDifficulties = ['Easy', 'Medium', 'Hard'];
  if (!difficulty || !validDifficulties.includes(difficulty)) {
    return res.status(400).json({ error: 'Difficulty must be Easy, Medium, or Hard.' });
  }

  const completion = parseInt(syllabus_completion, 10);
  if (isNaN(completion) || completion < 0 || completion > 100) {
    return res.status(400).json({ error: 'Syllabus completion must be a number between 0 and 100.' });
  }

  const sql = `
    INSERT INTO subjects (name, exam_date, difficulty, syllabus_completion)
    VALUES (?, ?, ?, ?)
  `;
  const params = [name.trim(), exam_date, difficulty, completion];

  db.run(sql, params, function (err) {
    if (err) {
      console.error('Error inserting subject:', err.message);
      return res.status(500).json({ error: 'Failed to create subject in database.' });
    }

    // Fetch and return the newly created subject
    db.get('SELECT * FROM subjects WHERE id = ?', [this.lastID], (getErr, row) => {
      if (getErr) {
        return res.status(201).json({ id: this.lastID, name: name.trim(), exam_date, difficulty, syllabus_completion: completion });
      }
      res.status(201).json(row);
    });
  });
});

// PUT /api/subjects/:id - Update an existing subject
app.put('/api/subjects/:id', (req, res) => {
  const { id } = req.params;
  const { name, exam_date, difficulty, syllabus_completion } = req.body;

  // Validation
  if (!name || typeof name !== 'string' || name.trim() === '') {
    return res.status(400).json({ error: 'Subject name cannot be empty.' });
  }

  if (!exam_date || isNaN(Date.parse(exam_date))) {
    return res.status(400).json({ error: 'A valid exam date is required.' });
  }

  const validDifficulties = ['Easy', 'Medium', 'Hard'];
  if (!difficulty || !validDifficulties.includes(difficulty)) {
    return res.status(400).json({ error: 'Difficulty must be Easy, Medium, or Hard.' });
  }

  const completion = parseInt(syllabus_completion, 10);
  if (isNaN(completion) || completion < 0 || completion > 100) {
    return res.status(400).json({ error: 'Syllabus completion must be a number between 0 and 100.' });
  }

  // Check if subject exists
  db.get('SELECT * FROM subjects WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Database error checking subject.' });
    }
    if (!row) {
      return res.status(404).json({ error: `Subject with ID ${id} not found.` });
    }

    const sql = `
      UPDATE subjects
      SET name = ?, exam_date = ?, difficulty = ?, syllabus_completion = ?
      WHERE id = ?
    `;
    const params = [name.trim(), exam_date, difficulty, completion, id];

    db.run(sql, params, function (updateErr) {
      if (updateErr) {
        console.error('Error updating subject:', updateErr.message);
        return res.status(500).json({ error: 'Failed to update subject.' });
      }

      db.get('SELECT * FROM subjects WHERE id = ?', [id], (fetchErr, updatedRow) => {
        if (fetchErr) {
          return res.status(200).json({ id: Number(id), name: name.trim(), exam_date, difficulty, syllabus_completion: completion });
        }
        res.status(200).json(updatedRow);
      });
    });
  });
});

// DELETE /api/subjects/:id - Delete a subject
app.delete('/api/subjects/:id', (req, res) => {
  const { id } = req.params;

  db.get('SELECT * FROM subjects WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Database error checking subject.' });
    }
    if (!row) {
      return res.status(404).json({ error: `Subject with ID ${id} not found.` });
    }

    db.run('DELETE FROM subjects WHERE id = ?', [id], function (deleteErr) {
      if (deleteErr) {
        console.error('Error deleting subject:', deleteErr.message);
        return res.status(500).json({ error: 'Failed to delete subject.' });
      }
      res.status(200).json({ message: 'Subject deleted successfully.', id: Number(id) });
    });
  });
});

// ==========================================
// 3. TASK ENDPOINTS
// ==========================================

// GET /api/tasks - Retrieve all tasks with subject information
app.get('/api/tasks', (req, res) => {
  const sql = `
    SELECT 
      tasks.id,
      tasks.subject_id,
      tasks.title,
      tasks.due_date,
      tasks.completed,
      tasks.created_at,
      subjects.name AS subject_name,
      subjects.difficulty AS subject_difficulty
    FROM tasks
    LEFT JOIN subjects ON tasks.subject_id = subjects.id
    ORDER BY tasks.completed ASC, tasks.due_date ASC, tasks.id DESC
  `;

  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error('Error fetching tasks:', err.message);
      return res.status(500).json({ error: 'Failed to fetch tasks from database.' });
    }
    res.status(200).json(rows);
  });
});

// POST /api/tasks - Create a new task
app.post('/api/tasks', (req, res) => {
  const { subject_id, title, due_date, completed } = req.body;

  if (!title || typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({ error: 'Task title is required.' });
  }

  const parsedSubjectId = subject_id ? parseInt(subject_id, 10) : null;
  const isCompleted = completed === 1 || completed === true ? 1 : 0;
  const formattedDueDate = due_date && due_date.trim() !== '' ? due_date : null;

  const sql = `
    INSERT INTO tasks (subject_id, title, due_date, completed)
    VALUES (?, ?, ?, ?)
  `;
  const params = [parsedSubjectId, title.trim(), formattedDueDate, isCompleted];

  db.run(sql, params, function (err) {
    if (err) {
      console.error('Error inserting task:', err.message);
      return res.status(500).json({ error: 'Failed to create task in database.' });
    }

    const fetchSql = `
      SELECT 
        tasks.id,
        tasks.subject_id,
        tasks.title,
        tasks.due_date,
        tasks.completed,
        tasks.created_at,
        subjects.name AS subject_name,
        subjects.difficulty AS subject_difficulty
      FROM tasks
      LEFT JOIN subjects ON tasks.subject_id = subjects.id
      WHERE tasks.id = ?
    `;

    db.get(fetchSql, [this.lastID], (getErr, row) => {
      if (getErr) {
        return res.status(201).json({ id: this.lastID, subject_id: parsedSubjectId, title: title.trim(), due_date: formattedDueDate, completed: isCompleted });
      }
      res.status(201).json(row);
    });
  });
});

// PUT /api/tasks/:id - Update an existing task (toggle status, edit title, due date, or subject)
app.put('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const { subject_id, title, due_date, completed } = req.body;

  db.get('SELECT * FROM tasks WHERE id = ?', [id], (err, existingTask) => {
    if (err) {
      return res.status(500).json({ error: 'Database error checking task.' });
    }
    if (!existingTask) {
      return res.status(404).json({ error: `Task with ID ${id} not found.` });
    }

    // Use updated fields or preserve existing
    const updatedTitle = title !== undefined ? String(title).trim() : existingTask.title;
    if (updatedTitle === '') {
      return res.status(400).json({ error: 'Task title cannot be empty.' });
    }

    const updatedSubjectId = subject_id !== undefined ? (subject_id ? parseInt(subject_id, 10) : null) : existingTask.subject_id;
    const updatedDueDate = due_date !== undefined ? (due_date ? due_date : null) : existingTask.due_date;
    const updatedCompleted = completed !== undefined ? (completed === 1 || completed === true ? 1 : 0) : existingTask.completed;

    const sql = `
      UPDATE tasks
      SET subject_id = ?, title = ?, due_date = ?, completed = ?
      WHERE id = ?
    `;
    const params = [updatedSubjectId, updatedTitle, updatedDueDate, updatedCompleted, id];

    db.run(sql, params, function (updateErr) {
      if (updateErr) {
        console.error('Error updating task:', updateErr.message);
        return res.status(500).json({ error: 'Failed to update task.' });
      }

      const fetchSql = `
        SELECT 
          tasks.id,
          tasks.subject_id,
          tasks.title,
          tasks.due_date,
          tasks.completed,
          tasks.created_at,
          subjects.name AS subject_name,
          subjects.difficulty AS subject_difficulty
        FROM tasks
        LEFT JOIN subjects ON tasks.subject_id = subjects.id
        WHERE tasks.id = ?
      `;

      db.get(fetchSql, [id], (fetchErr, updatedRow) => {
        if (fetchErr) {
          return res.status(200).json({ id: Number(id), subject_id: updatedSubjectId, title: updatedTitle, due_date: updatedDueDate, completed: updatedCompleted });
        }
        res.status(200).json(updatedRow);
      });
    });
  });
});

// DELETE /api/tasks/:id - Delete a task
app.delete('/api/tasks/:id', (req, res) => {
  const { id } = req.params;

  db.get('SELECT * FROM tasks WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Database error checking task.' });
    }
    if (!row) {
      return res.status(404).json({ error: `Task with ID ${id} not found.` });
    }

    db.run('DELETE FROM tasks WHERE id = ?', [id], function (deleteErr) {
      if (deleteErr) {
        console.error('Error deleting task:', deleteErr.message);
        return res.status(500).json({ error: 'Failed to delete task.' });
      }
      res.status(200).json({ message: 'Task deleted successfully.', id: Number(id) });
    });
  });
});

// Fallback 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.url} not found.` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err.stack);
  res.status(500).json({ error: 'An unexpected internal server error occurred.' });
});

// Start listening
app.listen(PORT, () => {
  console.log(`🚀 StudyFlow Server running on http://localhost:${PORT}`);
});
