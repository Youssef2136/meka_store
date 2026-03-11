'use strict';

const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const Cart = require('../models/Cart');

const areAttributesEqual = (attrs1, attrs2) => {
    const a = attrs1 instanceof Map ? Object.fromEntries(attrs1) : (attrs1 || {});
    const b = attrs2 instanceof Map ? Object.fromEntries(attrs2) : (attrs2 || {});
    return JSON.stringify(a) === JSON.stringify(b);
};

const flattenCart = (cart) =>
    cart.items.map(item => ({
        ...item.product.toObject(),
        quantity: item.quantity,
        size: item.size,
        color: item.color,
        selectedAttributes: item.selectedAttributes,
        _id: item.product._id,
    }));

// ── GET user cart ─────────────────────────────────────────────────────────────
router.get('/', requireAuth, async (req, res) => {
    try {
        let cart = await Cart.findOne({ user: req.user.uid }).populate('items.product');
        if (!cart) {
            cart = await Cart.create({ user: req.user.uid, items: [] });
        }
        res.json({ items: flattenCart(cart), raw: cart });
    } catch (err) {
        res.status(500).json({ message: 'Error fetching cart.' });
    }
});

// ── POST bulk sync (merge guest cart on login) ────────────────────────────────
router.post('/sync', requireAuth, async (req, res) => {
    try {
        const { items } = req.body; // array of { productId, quantity, size, color }
        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ message: 'No items to sync.' });
        }

        let cart = await Cart.findOne({ user: req.user.uid });
        if (!cart) {
            cart = new Cart({ user: req.user.uid, items: [] });
        }

        for (const guestItem of items) {
            const idx = cart.items.findIndex(
                i => i.product.toString() === guestItem.productId &&
                    i.size === guestItem.size &&
                    i.color === guestItem.color &&
                    areAttributesEqual(i.selectedAttributes, guestItem.selectedAttributes)
            );
            if (idx > -1) {
                cart.items[idx].quantity += guestItem.quantity || 1;
            } else {
                cart.items.push({
                    product: guestItem.productId,
                    quantity: guestItem.quantity || 1,
                    size: guestItem.size || null,
                    color: guestItem.color || null,
                    selectedAttributes: guestItem.selectedAttributes || {},
                });
            }
        }

        await cart.save();
        const populated = await cart.populate('items.product');
        res.json({ items: flattenCart(populated), raw: populated });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// ── POST add item ──────────────────────────────────────────────────────────────
router.post('/add', requireAuth, async (req, res) => {
    const { productId, quantity, size, color } = req.body;
    try {
        let cart = await Cart.findOne({ user: req.user.uid });
        if (!cart) cart = new Cart({ user: req.user.uid, items: [] });

        const idx = cart.items.findIndex(
            i => i.product.toString() === productId &&
                i.size === size &&
                i.color === color &&
                areAttributesEqual(i.selectedAttributes, req.body.selectedAttributes)
        );

        if (idx > -1) {
            cart.items[idx].quantity += quantity || 1;
        } else {
            cart.items.push({
                product: productId,
                quantity: quantity || 1,
                size,
                color,
                selectedAttributes: req.body.selectedAttributes || {}
            });
        }

        await cart.save();
        const populated = await cart.populate('items.product');
        res.json({ items: flattenCart(populated) });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// ── PATCH update item quantity ─────────────────────────────────────────────────
router.patch('/update', requireAuth, async (req, res) => {
    const { productId, size, color, quantity } = req.body;
    try {
        const cart = await Cart.findOne({ user: req.user.uid });
        if (!cart) return res.status(404).json({ message: 'Cart not found.' });

        const idx = cart.items.findIndex(
            i => i.product.toString() === productId &&
                i.size === size &&
                i.color === color &&
                areAttributesEqual(i.selectedAttributes, req.body.selectedAttributes)
        );
        if (idx === -1) return res.status(404).json({ message: 'Item not in cart.' });

        cart.items[idx].quantity = Math.max(1, quantity);
        await cart.save();
        const populated = await cart.populate('items.product');
        res.json({ items: flattenCart(populated) });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// ── DELETE remove item ─────────────────────────────────────────────────────────
router.delete('/remove', requireAuth, async (req, res) => {
    const { productId, size, color } = req.body;
    try {
        const cart = await Cart.findOne({ user: req.user.uid });
        if (!cart) return res.status(404).json({ message: 'Cart not found.' });

        cart.items = cart.items.filter(
            i => !(i.product.toString() === productId &&
                i.size === size &&
                i.color === color &&
                areAttributesEqual(i.selectedAttributes, req.body.selectedAttributes))
        );

        await cart.save();
        const populated = await cart.populate('items.product');
        res.json({ items: flattenCart(populated) });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// ── DELETE clear cart ─────────────────────────────────────────────────────────
router.delete('/clear', requireAuth, async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user.uid });
        if (cart) { cart.items = []; await cart.save(); }
        res.json({ items: [] });
    } catch (err) {
        res.status(500).json({ message: 'Error clearing cart.' });
    }
});

module.exports = router;
