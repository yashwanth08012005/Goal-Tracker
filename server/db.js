const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.resolve(__dirname, 'portal.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        db.run('PRAGMA foreign_keys = ON');
    }
});

// Initialize Tables
const initDB = () => {
    db.serialize(() => {
        // Users Table
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL CHECK(role IN ('Employee', 'Manager', 'Admin')),
            manager_id INTEGER,
            FOREIGN KEY(manager_id) REFERENCES users(id)
        )`);

        // Goal Sheets
        db.run(`CREATE TABLE IF NOT EXISTS goal_sheets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            status TEXT NOT NULL DEFAULT 'Draft' CHECK(status IN ('Draft', 'Pending Approval', 'Approved', 'Locked')),
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )`);

        // Goals
        db.run(`CREATE TABLE IF NOT EXISTS goals (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            sheet_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            description TEXT,
            thrust_area TEXT NOT NULL,
            uom TEXT NOT NULL CHECK(uom IN ('Numeric', '%', 'Timeline', 'Zero-based')),
            target TEXT NOT NULL,
            weightage INTEGER NOT NULL CHECK(weightage >= 10 AND weightage <= 100),
            FOREIGN KEY(sheet_id) REFERENCES goal_sheets(id) ON DELETE CASCADE
        )`);

        // Achievements (Check-ins)
        db.run(`CREATE TABLE IF NOT EXISTS check_ins (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            goal_id INTEGER NOT NULL,
            quarter TEXT NOT NULL CHECK(quarter IN ('Q1', 'Q2', 'Q3', 'Q4')),
            actual_achievement TEXT,
            status TEXT CHECK(status IN ('Not Started', 'On Track', 'Completed')),
            manager_comment TEXT,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(goal_id) REFERENCES goals(id) ON DELETE CASCADE,
            UNIQUE(goal_id, quarter)
        )`);

        // Seed mock data
        db.get("SELECT COUNT(*) AS count FROM users", (err, row) => {
            if (row && row.count === 0) {
                console.log("Seeding mock data with bcrypt passwords...");
                // Use a default password of 'password123' for all seeded users
                const salt = bcrypt.genSaltSync(10);
                const hash = bcrypt.hashSync('password123', salt);

                db.run(`INSERT INTO users (name, email, password, role) VALUES ('Admin User', 'admin@example.com', ?, 'Admin')`, [hash]);
                db.run(`INSERT INTO users (name, email, password, role, manager_id) VALUES ('Manager One', 'manager@example.com', ?, 'Manager', 1)`, [hash]);
                db.run(`INSERT INTO users (name, email, password, role, manager_id) VALUES ('Employee A', 'emp1@example.com', ?, 'Employee', 2)`, [hash]);
                db.run(`INSERT INTO users (name, email, password, role, manager_id) VALUES ('Employee B', 'emp2@example.com', ?, 'Employee', 2)`, [hash]);
            }
        });
    });
};

initDB();

module.exports = db;
