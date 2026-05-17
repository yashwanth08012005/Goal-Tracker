const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../db');

// Login
router.post('/login', (req, res) => {
    const { email, password } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required." });
    }

    db.get("SELECT * FROM users WHERE email = ?", [email], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(404).json({ error: "User not found." });

        const isMatch = bcrypt.compareSync(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: "Invalid credentials." });
        }

        // Don't send password hash back to client
        const { password: _, ...userWithoutPassword } = user;
        res.json(userWithoutPassword);
    });
});

// Signup
router.post('/signup', (req, res) => {
    const { name, email, password, role } = req.body;
    
    if (!name || !email || !password || !role) {
        return res.status(400).json({ error: "Name, email, password, and role are required." });
    }
    
    db.get("SELECT * FROM users WHERE email = ?", [email], (err, existing) => {
        if (err) return res.status(500).json({ error: err.message });
        if (existing) return res.status(400).json({ error: "Email already exists. Please login." });
        
        // Hash password
        const salt = bcrypt.genSaltSync(10);
        const hash = bcrypt.hashSync(password, salt);

        // For new employees, default manager_id to Manager One (ID: 2)
        const managerId = role === 'Employee' ? 2 : null;
        
        db.run("INSERT INTO users (name, email, password, role, manager_id) VALUES (?, ?, ?, ?, ?)", 
        [name, email, hash, role, managerId], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            
            db.get("SELECT id, name, email, role, manager_id FROM users WHERE id = ?", [this.lastID], (err, user) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json(user);
            });
        });
    });
});

module.exports = router;
