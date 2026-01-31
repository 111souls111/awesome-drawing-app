const express = require('express');
const router = express.Router();
const Drawing = require('../models/drawing');
const User = require('../models/user');
const bcrypt = require('bcryptjs');

// Homepage
router.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Drawing page
const path = require('path');

router.get('/draw', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/draw.html'));
});

// Save drawing
router.post('/save', async (req, res) => {
    try {
        const { username, drawingData } = req.body;
        const newDrawing = new Drawing({ username, data: drawingData });
        await newDrawing.save();
        res.json({ success: true, id: newDrawing._id });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Load drawing
router.get('/load/:id', async (req, res) => {
    try {
        const drawing = await Drawing.findById(req.params.id);
        res.json(drawing);
    } catch (err) {
        res.status(404).json({ error: 'Drawing not found' });
    }
});

// Get all drawings
router.get('/api/drawings', async (req, res) => {
    const drawings = await Drawing.find();
    res.json(drawings);
});

// Get single drawing
router.get('/api/drawings/:id', async (req, res) => {
    const drawing = await Drawing.findById(req.params.id);
    res.json(drawing);
});

// User registration
router.post('/register', async (req, res) => {
    const { username, password } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    try {
        const user = new User({ username, password: hashed });
        await user.save();
        res.json({ success: true });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
});

// Login
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ success: false, error: 'User not found' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ success: false, error: 'Wrong password' });

    req.session.user = user.username;
    res.json({ success: true });
});

// Logout
router.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

// List users
router.get('/users', async (req, res) => {
    const users = await User.find({}, 'username');
    res.json(users);
});

module.exports = router;
