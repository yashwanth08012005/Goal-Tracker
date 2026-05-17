const express = require('express');
const router = express.Router();
const db = require('../db');

// Get team's pending goal sheets for a manager
router.get('/manager/:managerId/team-goals', (req, res) => {
    const { managerId } = req.params;
    const query = `
        SELECT gs.id as sheet_id, gs.status, u.id as user_id, u.name, u.email 
        FROM goal_sheets gs
        JOIN users u ON gs.user_id = u.id
        WHERE u.manager_id = ?
    `;
    db.all(query, [managerId], (err, sheets) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(sheets);
    });
});

// Get all check-ins for a goal sheet
router.get('/checkins/:sheetId', (req, res) => {
    const { sheetId } = req.params;
    const query = `
        SELECT c.* FROM check_ins c
        JOIN goals g ON c.goal_id = g.id
        WHERE g.sheet_id = ?
    `;
    db.all(query, [sheetId], (err, checkins) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(checkins);
    });
});

// Employee saves progress for a specific quarter
router.post('/checkins', (req, res) => {
    const { goal_id, quarter, actual_achievement, status } = req.body;
    
    if (!goal_id || !quarter) return res.status(400).json({ error: "Goal ID and Quarter are required." });

    db.get("SELECT id FROM check_ins WHERE goal_id = ? AND quarter = ?", [goal_id, quarter], (err, existing) => {
        if (err) return res.status(500).json({ error: err.message });
        
        if (existing) {
            db.run("UPDATE check_ins SET actual_achievement = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", 
                [actual_achievement, status, existing.id], function(err) {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ success: true, message: "Progress updated successfully." });
            });
        } else {
            db.run("INSERT INTO check_ins (goal_id, quarter, actual_achievement, status) VALUES (?, ?, ?, ?)", 
                [goal_id, quarter, actual_achievement, status], function(err) {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ success: true, message: "Progress saved successfully." });
            });
        }
    });
});

// Manager saves feedback for a specific quarter
router.post('/checkins/manager', (req, res) => {
    const { goal_id, quarter, manager_comment } = req.body;
    
    if (!goal_id || !quarter) return res.status(400).json({ error: "Goal ID and Quarter are required." });

    db.get("SELECT id FROM check_ins WHERE goal_id = ? AND quarter = ?", [goal_id, quarter], (err, existing) => {
        if (err) return res.status(500).json({ error: err.message });
        
        if (existing) {
            db.run("UPDATE check_ins SET manager_comment = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", 
                [manager_comment, existing.id], function(err) {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ success: true, message: "Feedback updated successfully." });
            });
        } else {
            db.run("INSERT INTO check_ins (goal_id, quarter, manager_comment) VALUES (?, ?, ?)", 
                [goal_id, quarter, manager_comment], function(err) {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ success: true, message: "Feedback saved successfully." });
            });
        }
    });
});

// --- ADMIN API & ANALYTICS ---

// Get all users and their goal sheet statuses for the Completion Dashboard
router.get('/admin/completion-stats', (req, res) => {
    const query = `
        SELECT u.id as user_id, u.name, u.email, u.role, gs.id as sheet_id, gs.status as sheet_status
        FROM users u
        LEFT JOIN goal_sheets gs ON u.id = gs.user_id
        ORDER BY u.role, u.name
    `;
    db.all(query, [], (err, stats) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(stats);
    });
});

// Analytics: Goal Distribution by Thrust Area
router.get('/admin/analytics/distribution', (req, res) => {
    const query = `
        SELECT thrust_area, COUNT(*) as count 
        FROM goals 
        GROUP BY thrust_area
    `;
    db.all(query, [], (err, stats) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(stats);
    });
});

// Analytics: Quarter-on-Quarter Trends (Completion count per quarter)
router.get('/admin/analytics/trends', (req, res) => {
    const query = `
        SELECT quarter, COUNT(*) as completed_count
        FROM check_ins
        WHERE status = 'Completed'
        GROUP BY quarter
        ORDER BY quarter
    `;
    db.all(query, [], (err, stats) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(stats);
    });
});

module.exports = router;
