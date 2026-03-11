'use strict';

const router = require('express').Router();
const { requireAuth, requireAdmin } = require('../middleware/auth');
const Category = require('../models/Category');
const upload = require('../middleware/upload');
const fs = require('fs');
const path = require('path');

const deleteFile = (file) => {
    if (!file || !file.startsWith('/uploads/')) return;
    const filePath = path.join(__dirname, '..', file);
    fs.unlink(filePath, (err) => {
        if (err) console.error(`Failed to delete image: ${filePath}`, err);
    });
};

// ── GET all categories (public) ───────────────────────────────────────────────
router.get('/', async (req, res) => {
    try {
        const categories = await Category.find().sort({ createdAt: 1 });
        res.json(categories);
    } catch (err) {
        res.status(500).json({ message: 'Internal server error.' });
    }
});

// ── GET single category (public) ──────────────────────────────────────────────
router.get('/:id', async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) return res.status(404).json({ message: 'Category not found.' });
        res.json(category);
    } catch (err) {
        res.status(500).json({ message: 'Internal server error.' });
    }
});

// ── POST create category (admin) ──────────────────────────────────────────────
router.post('/', requireAuth, requireAdmin, upload.single('image'), async (req, res) => {
    try {
        const categoryData = { ...req.body };
        if (req.file) {
            categoryData.image = `/uploads/${req.file.filename}`;
        }
        const category = new Category(categoryData);
        const saved = await category.save();
        res.status(201).json(saved);
    } catch (err) {
        if (req.file) deleteFile(`/uploads/${req.file.filename}`);
        res.status(400).json({ message: err.message });
    }
});

// ── PATCH update category (admin) ─────────────────────────────────────────────
router.patch('/:id', requireAuth, requireAdmin, upload.single('image'), async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) {
            if (req.file) deleteFile(`/uploads/${req.file.filename}`);
            return res.status(404).json({ message: 'Category not found.' });
        }

        const updates = { ...req.body };
        if (req.file) {
            deleteFile(category.image);
            updates.image = `/uploads/${req.file.filename}`;
        }

        const updated = await Category.findByIdAndUpdate(req.params.id, updates, { new: true });
        res.json(updated);
    } catch (err) {
        if (req.file) deleteFile(`/uploads/${req.file.filename}`);
        res.status(400).json({ message: err.message });
    }
});

// ── DELETE category (admin) ───────────────────────────────────────────────────
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) return res.status(404).json({ message: 'Category not found.' });

        deleteFile(category.image);
        await category.deleteOne();
        res.json({ message: 'Category deleted.' });
    } catch (err) {
        res.status(500).json({ message: 'Internal server error.' });
    }
});

module.exports = router;
