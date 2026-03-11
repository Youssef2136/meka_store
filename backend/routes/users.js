'use strict';

const router = require('express').Router();
const { requireAuth, requireAdmin } = require('../middleware/auth');
const User = require('../models/User');

// ── GET all users (admin, with pagination) ────────────────────────────────────
router.get('/', requireAuth, requireAdmin, async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
        const skip = (page - 1) * limit;

        const [users, total] = await Promise.all([
            User.find().sort({ createdAt: -1 }).skip(skip).limit(limit).select('-__v'),
            User.countDocuments(),
        ]);

        res.json({ users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
    } catch (err) {
        res.status(500).json({ message: 'Internal server error.' });
    }
});

// ── PATCH update user role (admin) ────────────────────────────────────────────
router.patch('/:id/role', requireAuth, requireAdmin, async (req, res) => {
    const allowedRoles = ['customer', 'admin'];
    if (!allowedRoles.includes(req.body.role)) {
        return res.status(400).json({ message: 'Invalid role value.' });
    }
    try {
        const updated = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true });
        if (!updated) return res.status(404).json({ message: 'User not found.' });
        res.json(updated);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;
