'use strict';

const router = require('express').Router();
const { requireAuth, requireAdmin } = require('../middleware/auth');
const Order = require('../models/Order');
const { ORDER_STATUSES } = require('../models/Order');

// ── GET all orders (admin, with pagination) ───────────────────────────────────
router.get('/', requireAuth, requireAdmin, async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
        const skip = (page - 1) * limit;
        const status = req.query.status || null;

        const filter = status ? { status } : {};

        const [orders, total] = await Promise.all([
            Order.find(filter).populate('items.product').sort({ createdAt: -1 }).skip(skip).limit(limit),
            Order.countDocuments(filter),
        ]);

        res.json({
            orders,
            pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        });
    } catch (err) {
        res.status(500).json({ message: 'Internal server error.' });
    }
});

// ── GET current user's own orders ─────────────────────────────────────────────
router.get('/mine', requireAuth, async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.user.uid })
            .populate('items.product')
            .sort({ createdAt: -1 });
        res.json(orders);
    } catch (err) {
        res.status(500).json({ message: 'Internal server error.' });
    }
});

// ── POST create order (authenticated or guest users) ──────────────────────────
router.post('/', async (req, res) => {
    try {
        // Create the order
        const orderData = { ...req.body };

        // If user is authenticated (via optional verifyToken middleware), attach userId
        if (req.user) {
            orderData.userId = req.user.uid;
        }

        const order = new Order(orderData);
        const saved = await order.save();

        // Emit socket event if io is available (attached in server.js)
        if (req.app.get('io')) {
            req.app.get('io').emit('new_order', {
                orderId: saved._id,
                orderID: saved.orderID,
                totalAmount: saved.totalAmount,
                createdAt: saved.createdAt,
            });
        }

        res.status(201).json(saved);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// ── PATCH update order status (admin) ─────────────────────────────────────────
router.patch('/:id/status', requireAuth, requireAdmin, async (req, res) => {
    const { status } = req.body;
    if (!ORDER_STATUSES.includes(status)) {
        return res.status(400).json({ message: `Invalid status. Must be one of: ${ORDER_STATUSES.join(', ')}` });
    }

    try {
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ message: 'Order not found.' });

        const previousStatus = order.status;

        // Handle stock restoration if order is being cancelled
        if (status === 'cancelled' && previousStatus !== 'cancelled') {
            for (const item of order.items) {
                await Product.findByIdAndUpdate(item.product, {
                    $inc: { stock: item.quantity }
                });
            }
        }

        order.status = status;
        const updated = await order.save();
        await updated.populate('items.product');

        // Notify dashboard in real-time
        if (req.app.get('io')) {
            req.app.get('io').emit('order_updated', { orderId: updated._id, status: updated.status });
        }

        res.json(updated);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// ── DELETE order (admin) ──────────────────────────────────────────────────────
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
    try {
        const order = await Order.findByIdAndDelete(req.params.id);
        if (!order) return res.status(404).json({ message: 'Order not found.' });
        res.json({ message: 'Order deleted successfully.' });
    } catch (err) {
        res.status(500).json({ message: 'Internal server error.' });
    }
});

module.exports = router;
