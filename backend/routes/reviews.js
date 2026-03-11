'use strict';

const router = require('express').Router();
const { requireAuth, requireAdmin } = require('../middleware/auth');
const Review = require('../models/Review');
const Product = require('../models/Product');

// ── GET all reviews (admin, with pagination) ──────────────────────────────────
router.get('/', requireAuth, requireAdmin, async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
        const skip = (page - 1) * limit;
        const status = req.query.status || null;

        const filter = status ? { status } : {};

        const [reviews, total] = await Promise.all([
            Review.find(filter).populate('product', 'name images').sort({ createdAt: -1 }).skip(skip).limit(limit),
            Review.countDocuments(filter),
        ]);

        res.json({ reviews, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
    } catch (err) {
        res.status(500).json({ message: 'Internal server error.' });
    }
});

// ── GET approved reviews for a product (public) ───────────────────────────────
router.get('/product/:productId', async (req, res) => {
    try {
        const reviews = await Review.find({
            product: req.params.productId,
            status: 'approved',
        }).sort({ createdAt: -1 });
        res.json(reviews);
    } catch (err) {
        res.status(500).json({ message: 'Internal server error.' });
    }
});

// ── POST submit a review (Guest or Auth) ──────────────────────────────────────
router.post('/', async (req, res) => {
    try {
        const { product, rating, comment, userName } = req.body;

        if (!product || !rating || !comment || !userName) {
            return res.status(400).json({ message: 'All fields are required (Name, Rating, Comment).' });
        }

        const review = new Review({
            product,
            rating,
            comment,
            userName,
            user: null, // No user ID for guests
            status: 'pending',
        });

        const saved = await review.save();
        res.status(201).json(saved);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// ── HELPER: Recalculate Product Rating ───────────────────────────────────────
const updateProductStats = async (productId) => {
    try {
        const approvedReviews = await Review.find({ product: productId, status: 'approved' });
        const count = approvedReviews.length;
        const avg = count > 0
            ? approvedReviews.reduce((sum, r) => sum + r.rating, 0) / count
            : 0;

        await Product.findByIdAndUpdate(productId, {
            rating: Math.round(avg * 10) / 10,
            reviewCount: count,
        });
    } catch (err) {
        console.error('[Review Helper] Error updating product stats:', err);
    }
};

// ── PATCH update review status (admin) ────────────────────────────────────────
router.patch('/:id/status', requireAuth, requireAdmin, async (req, res) => {
    const allowedStatuses = ['pending', 'approved', 'rejected'];
    if (!allowedStatuses.includes(req.body.status)) {
        return res.status(400).json({ message: 'Invalid status value.' });
    }

    try {
        const review = await Review.findById(req.params.id);
        if (!review) return res.status(404).json({ message: 'Review not found.' });

        const wasApproved = review.status === 'approved';
        const nowApproved = req.body.status === 'approved';

        review.status = req.body.status;
        await review.save();

        // Recalculate product rating from approved reviews if approval status changed
        if (wasApproved !== nowApproved) {
            await updateProductStats(review.product);
        }

        res.json(review);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// ── DELETE a review (admin) ──────────────────────────────────────────────────
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);
        if (!review) return res.status(404).json({ message: 'Review not found.' });

        const productId = review.product;
        const wasApproved = review.status === 'approved';

        await Review.findByIdAndDelete(req.params.id);

        // If it was an approved review, we must update the product rating
        if (wasApproved) {
            await updateProductStats(productId);
        }

        res.json({ message: 'Review deleted successfully.' });
    } catch (err) {
        res.status(500).json({ message: 'Internal server error.' });
    }
});

module.exports = router;
