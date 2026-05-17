const express = require('express');
const router = express.Router();
const db = require('../db');

// Get users list (for mock login dropdown - could be moved to auth but keeping here for simplicity)
router.get('/users', (req, res) => {
    db.all("SELECT id, name, email, role, manager_id FROM users", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Get user's goal sheet and goals
router.get('/user/:userId', (req, res) => {
    const { userId } = req.params;
    db.get("SELECT * FROM goal_sheets WHERE user_id = ?", [userId], (err, sheet) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!sheet) return res.json({ sheet: null, goals: [] });
        
        db.all("SELECT * FROM goals WHERE sheet_id = ?", [sheet.id], (err, goals) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ sheet, goals });
        });
    });
});

// Create or update a goal sheet and its goals
router.post('/', (req, res) => {
    const { user_id, goals } = req.body; 
    
    // Validation
    if (!goals || goals.length > 8) return res.status(400).json({ error: "Maximum 8 goals allowed." });
    let totalWeightage = 0;
    for (let g of goals) {
        if (g.weightage < 10) return res.status(400).json({ error: "Minimum 10% weightage per goal required." });
        totalWeightage += parseInt(g.weightage);
    }
    if (totalWeightage !== 100) return res.status(400).json({ error: "Total weightage must be exactly 100%." });

    db.serialize(() => {
        db.get("SELECT id FROM goal_sheets WHERE user_id = ?", [user_id], (err, sheet) => {
            if (err) return res.status(500).json({ error: err.message });
            
            let sheetId;
            if (sheet) {
                sheetId = sheet.id;
                db.run("DELETE FROM goals WHERE sheet_id = ?", [sheetId]);
            } else {
                const stmt = db.prepare("INSERT INTO goal_sheets (user_id, status) VALUES (?, 'Draft')");
                stmt.run(user_id, function(err) {
                    if (err) return res.status(500).json({ error: err.message });
                    sheetId = this.lastID;
                    insertGoals(sheetId);
                });
                return;
            }
            insertGoals(sheetId);

            function insertGoals(sId) {
                const stmt = db.prepare("INSERT INTO goals (sheet_id, title, description, thrust_area, uom, target, weightage) VALUES (?, ?, ?, ?, ?, ?, ?)");
                goals.forEach(g => {
                    stmt.run(sId, g.title, g.description, g.thrust_area, g.uom, g.target, g.weightage);
                });
                stmt.finalize();
                res.json({ success: true, message: "Goals saved successfully.", sheet_id: sId });
            }
        });
    });
});

// Submit goal sheet for approval
router.put('/sheet/:id/submit', (req, res) => {
    const { id } = req.params;
    db.run("UPDATE goal_sheets SET status = 'Pending Approval' WHERE id = ?", [id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true, message: "Submitted for approval." });
    });
});

// Manager approve or reject goal sheet
router.put('/sheet/:id/review', (req, res) => {
    const { id } = req.params;
    const { action } = req.body; // 'Approve', 'Return'
    const newStatus = action === 'Approve' ? 'Locked' : 'Draft';
    
    db.run("UPDATE goal_sheets SET status = ? WHERE id = ?", [newStatus, id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true, message: `Sheet ${action.toLowerCase()}d successfully.` });
    });
});

module.exports = router;
