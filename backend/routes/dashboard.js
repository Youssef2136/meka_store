'use strict';

const router = require('express').Router();
const { requireAuth, requireAdmin } = require('../middleware/auth');
const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');

// ── GET dashboard stats ───────────────────────────────────────────────────────
router.get('/stats', requireAuth, requireAdmin, async (req, res) => {
    try {
        const [totalOrders, totalUsers, totalProducts, orders] = await Promise.all([
            Order.countDocuments(),
            User.countDocuments({ role: 'customer' }),
            Product.countDocuments(),
            Order.find({ status: 'delivered' }, 'totalAmount'),
        ]);

        const totalRevenue = orders.reduce((acc, o) => acc + (o.totalAmount || 0), 0);
        const recentOrders = await Order.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('items.product', 'name images price');

        res.json({ totalOrders, totalUsers, totalProducts, totalRevenue, recentOrders });
    } catch (err) {
        res.status(500).json({ message: 'Internal server error.' });
    }
});

// ── GET all users for dashboard ───────────────────────────────────────────────
router.get('/users', requireAuth, requireAdmin, async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
        const skip = (page - 1) * limit;

        const [users, total] = await Promise.all([
            User.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
            User.countDocuments(),
        ]);

        res.json({ users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
    } catch (err) {
        res.status(500).json({ message: 'Internal server error.' });
    }
});

// ── POST reset stats (delete all orders) ──────────────────────────────────────
router.post('/reset-stats', requireAuth, requireAdmin, async (req, res) => {
    try {
        await Order.deleteMany({});
        res.json({ message: 'All orders deleted and statistics reset.' });
    } catch (err) {
        res.status(500).json({ message: 'Internal server error.' });
    }
});

module.exports = router;
