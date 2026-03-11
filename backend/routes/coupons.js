'use strict';

const router = require('express').Router();
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { couponLimiter } = require('../middleware/rateLimit');
const Coupon = require('../models/Coupon');

// ── GET all coupons (admin only) ──────────────────────────────────────────────
router.get('/', requireAuth, requireAdmin, async (req, res) => {
    try {
        const coupons = await Coupon.find().sort({ createdAt: -1 });
        res.json(coupons);
    } catch (err) {
        res.status(500).json({ message: 'Internal server error.' });
    }
});

// ── POST create coupon (admin) ────────────────────────────────────────────────
router.post('/', requireAuth, requireAdmin, async (req, res) => {
    try {
        const coupon = new Coupon(req.body);
        const saved = await coupon.save();
        res.status(201).json(saved);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// ── DELETE coupon (admin) ─────────────────────────────────────────────────────
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
    try {
        await Coupon.findByIdAndDelete(req.params.id);
        res.json({ message: 'Coupon deleted.' });
    } catch (err) {
        res.status(500).json({ message: 'Internal server error.' });
    }
});

// ── POST verify coupon (public, rate-limited) ─────────────────────────────────
router.post('/verify', couponLimiter, async (req, res) => {
    try {
        const { code } = req.body;
        if (!code || typeof code !== 'string') {
            return res.status(400).json({ message: 'Coupon code is required.' });
        }

        const coupon = await Coupon.findOne({
            code: code.toUpperCase().trim(),
            isActive: true,
        });

        if (!coupon) return res.status(404).json({ message: 'Invalid coupon code.' });
        if (new Date(coupon.expiryDate) < new Date()) {
            return res.status(400).json({ message: 'Coupon has expired.' });
        }

        res.json({ valid: true, discountPercentage: coupon.discountPercentage, code: coupon.code });
    } catch (err) {
        res.status(500).json({ message: 'Internal server error.' });
    }
});

module.exports = router;
