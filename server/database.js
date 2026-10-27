const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Ensure data directory exists
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Database file path
const dbPath = path.join(dataDir, 'studyflow.db');

// Initialize database connection
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Error connecting to SQLite database:', err.message);
  } else {
    console.log('✅ Connected to SQLite database at:', dbPath);
  }
});

// Enable foreign key constraints
db.run('PRAGMA foreign_keys = ON;');

// Initialize database tables and seed sample data if empty
function initDatabase() {
  db.serialize(() => {
    // 1. Create subjects table
    db.run(
      `CREATE TABLE IF NOT EXISTS subjects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        exam_date TEXT NOT NULL,
        difficulty TEXT NOT NULL CHECK(difficulty IN ('Easy', 'Medium', 'Hard')),
        syllabus_completion INTEGER NOT NULL DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,
      (err) => {
        if (err) {
          console.error('Error creating subjects table:', err.message);
        } else {
          // Check if subjects table is empty, if so seed sample records for presentation
          seedSampleData();
        }
      }
    );

    // 2. Create tasks table
    db.run(
      `CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        subject_id INTEGER,
        title TEXT NOT NULL,
        due_date TEXT,
        completed INTEGER NOT NULL DEFAULT 0 CHECK(completed IN (0, 1)),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE SET NULL
      )`,
      (err) => {
        if (err) {
          console.error('Error creating tasks table:', err.message);
        }
      }
    );
  });
}

// Helper function to format date as YYYY-MM-DD
function getFutureDate(daysAhead) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().split('T')[0];
}

// Seed sample data for beginner-friendly demonstration
function seedSampleData() {
  db.get('SELECT COUNT(*) as count FROM subjects', (err, row) => {
    if (err) return;
    if (row && row.count === 0) {
      console.log('🌱 Seeding initial sample subjects and tasks for quick start...');

      const insertSubject = db.prepare(
        'INSERT INTO subjects (name, exam_date, difficulty, syllabus_completion) VALUES (?, ?, ?, ?)'
      );

      // Add 3 sample subjects
      insertSubject.run('Data Structures & Algorithms', getFutureDate(4), 'Hard', 45, function (err) {
        if (!err) {
          const dsaId = this.lastID;
          db.run('INSERT INTO tasks (subject_id, title, due_date, completed) VALUES (?, ?, ?, ?)', [
            dsaId,
            'Practice Binary Search Tree traversals',
            getFutureDate(2),
            0
          ]);
          db.run('INSERT INTO tasks (subject_id, title, due_date, completed) VALUES (?, ?, ?, ?)', [
            dsaId,
            'Solve Dynamic Programming knapsack problem',
            getFutureDate(3),
            0
          ]);
          db.run('INSERT INTO tasks (subject_id, title, due_date, completed) VALUES (?, ?, ?, ?)', [
            dsaId,
            'Review Array and Linked List basics',
            getFutureDate(1),
            1
          ]);
        }
      });

      insertSubject.run('Operating Systems', getFutureDate(10), 'Medium', 70, function (err) {
        if (!err) {
          const osId = this.lastID;
          db.run('INSERT INTO tasks (subject_id, title, due_date, completed) VALUES (?, ?, ?, ?)', [
            osId,
            'Read CPU Scheduling algorithms chapter',
            getFutureDate(5),
            1
          ]);
          db.run('INSERT INTO tasks (subject_id, title, due_date, completed) VALUES (?, ?, ?, ?)', [
            osId,
            'Prepare notes on Virtual Memory & Paging',
            getFutureDate(7),
            0
          ]);
        }
      });

      insertSubject.run('Computer Networks', getFutureDate(18), 'Easy', 85, function (err) {
        if (!err) {
          const cnId = this.lastID;
          db.run('INSERT INTO tasks (subject_id, title, due_date, completed) VALUES (?, ?, ?, ?)', [
            cnId,
            'Revise OSI 7-layer model and TCP/IP',
            getFutureDate(12),
            1
          ]);
        }
      });

      insertSubject.finalize();
    }
  });
}

// Initialize tables immediately on require
initDatabase();

module.exports = db;
