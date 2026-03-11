'use strict';

const router = require('express').Router();
const { requireAuth, requireAdmin } = require('../middleware/auth');
const Product = require('../models/Product');
const upload = require('../middleware/upload');
const fs = require('fs');
const path = require('path');

const deleteFiles = (files) => {
    if (!files || !Array.isArray(files)) return;
    files.forEach(file => {
        if (file.startsWith('/uploads/')) {
            const filePath = path.join(__dirname, '..', file);
            fs.unlink(filePath, (err) => {
                if (err) console.error(`Failed to delete image: ${filePath}`, err);
            });
        }
    });
};

// ── GET all products (public, with pagination) ───────────────────────────────
router.get('/', async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
        const skip = (page - 1) * limit;
        const category = req.query.category || null;

        const filter = category ? { category } : {};

        const [products, total] = await Promise.all([
            Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
            Product.countDocuments(filter),
        ]);

        res.json({
            products,
            pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        });
    } catch (err) {
        res.status(500).json({ message: 'Internal server error.' });
    }
});

// ── GET single product (public) ───────────────────────────────────────────────
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found.' });
        res.json(product);
    } catch (err) {
        res.status(500).json({ message: 'Internal server error.' });
    }
});

// ── POST create product (admin) ───────────────────────────────────────────────
router.post('/', requireAuth, requireAdmin, upload.array('images', 5), async (req, res) => {
    try {
        const productData = { ...req.body };

        // Support dynamic attributes parsing
        if (productData.attributes && typeof productData.attributes === 'string') {
            try {
                productData.attributes = JSON.parse(productData.attributes);
            } catch (err) {
                console.error('Failed to parse attributes:', err);
                delete productData.attributes;
            }
        }

        // Ensure boolean/date conversion for FormData strings
        if (productData.isNewArrival !== undefined) {
            productData.isNewArrival = String(productData.isNewArrival) === 'true';
        }
        if (productData.newUntil === '' || productData.newUntil === 'null') {
            productData.newUntil = null;
        }
        if (req.files && req.files.length > 0) {
            productData.images = req.files.map(file => `/uploads/${file.filename}`);
        }
        const product = new Product(productData);
        const saved = await product.save();
        res.status(201).json(saved);
    } catch (err) {
        if (req.files) deleteFiles(req.files.map(f => `/uploads/${f.filename}`));
        res.status(400).json({ message: err.message });
    }
});

// ── PATCH update product (admin) ──────────────────────────────────────────────
router.patch('/:id', requireAuth, requireAdmin, upload.array('images', 5), async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            if (req.files) deleteFiles(req.files.map(f => `/uploads/${f.filename}`));
            return res.status(404).json({ message: 'Product not found.' });
        }

        const updates = { ...req.body };

        // Support dynamic attributes parsing
        if (updates.attributes && typeof updates.attributes === 'string') {
            try {
                updates.attributes = JSON.parse(updates.attributes);
            } catch (err) {
                console.error('Failed to parse attributes:', err);
                delete updates.attributes;
            }
        }

        // Ensure boolean/date conversion for FormData strings
        if (updates.isNewArrival !== undefined) {
            updates.isNewArrival = String(updates.isNewArrival) === 'true';
        }
        if (updates.newUntil === '' || updates.newUntil === 'null') {
            updates.newUntil = null;
        }

        // Handle new image uploads
        if (req.files && req.files.length > 0) {
            const newImages = req.files.map(file => `/uploads/${file.filename}`);

            // If the user is providing a completely new set of images via files
            // or if we want to APPEND (depends on frontend logic, assuming REPLACE for now if files sent)
            // Cleanup old images if they were local
            deleteFiles(product.images);
            updates.images = newImages;
        }

        const updated = await Product.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
        res.json(updated);
    } catch (err) {
        if (req.files) deleteFiles(req.files.map(f => `/uploads/${f.filename}`));
        res.status(400).json({ message: err.message });
    }
});

// ── DELETE product (admin) ────────────────────────────────────────────────────
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found.' });

        // Delete physical image files
        deleteFiles(product.images);

        await product.deleteOne();
        res.json({ message: 'Product deleted.' });
    } catch (err) {
        res.status(500).json({ message: 'Internal server error.' });
    }
});

module.exports = router;
