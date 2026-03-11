'use strict';

const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const User = require('../models/User');

// ── GET user wishlist ──────────────────────────────────────────────────────────
router.get('/', requireAuth, async (req, res) => {
    try {
        const user = await User.findOne({ firebaseUid: req.user.uid }).populate('favorites');
        if (!user) return res.status(404).json({ message: 'User not found.' });
        res.json(user.favorites);
    } catch (err) {
        res.status(500).json({ message: 'Internal server error.' });
    }
});

// ── POST add product to wishlist ──────────────────────────────────────────────
router.post('/add', requireAuth, async (req, res) => {
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ message: 'productId is required.' });

    try {
        const user = await User.findOneAndUpdate(
            { firebaseUid: req.user.uid },
            { $addToSet: { favorites: productId } }, // $addToSet prevents duplicates
            { new: true }
        ).populate('favorites');

        if (!user) return res.status(404).json({ message: 'User not found.' });
        res.json(user.favorites);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// ── DELETE remove product from wishlist ───────────────────────────────────────
router.delete('/remove/:productId', requireAuth, async (req, res) => {
    try {
        const user = await User.findOneAndUpdate(
            { firebaseUid: req.user.uid },
            { $pull: { favorites: req.params.productId } },
            { new: true }
        ).populate('favorites');

        if (!user) return res.status(404).json({ message: 'User not found.' });
        res.json(user.favorites);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;
