'use strict';

const router = require('express').Router();
const { admin, requireAuth, requireAdmin, verifySession } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimit');
const User = require('../models/User');

// ── Sync Firebase user with MongoDB ─────────────────────────────────────────
router.post('/sync', authLimiter, requireAuth, async (req, res) => {
    try {
        const { uid, email } = req.user;
        const { fullName } = req.body;

        // Use findOneAndUpdate with upsert — atomic, no race conditions, no duplicate key errors
        const user = await User.findOneAndUpdate(
            { firebaseUid: uid },
            {
                $setOnInsert: { email, role: 'customer', createdAt: new Date() },
                $set: { ...(fullName ? { fullName } : {}) },
            },
            { upsert: true, new: true }
        );

        res.json(user);
    } catch (err) {
        console.error('[Auth] Sync error:', err);
        res.status(500).json({ message: 'Internal server error.' });
    }
});

// ── Get current user profile ─────────────────────────────────────────────────
router.get('/me', requireAuth, async (req, res) => {
    try {
        const { uid, email } = req.user;
        let user = await User.findOne({ firebaseUid: uid });

        if (!user && email) {
            user = await User.findOneAndUpdate({ email }, { $set: { firebaseUid: uid } }, { new: true });
        }

        if (!user) return res.status(404).json({ message: 'User not found.' });
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: 'Internal server error.' });
    }
});

// ── Update user profile ───────────────────────────────────────────────────────
router.patch('/me', requireAuth, async (req, res) => {
    try {
        const allowedFields = ['fullName', 'phone', 'address'];
        const updates = {};
        for (const field of allowedFields) {
            if (req.body[field] !== undefined) updates[field] = req.body[field];
        }

        const user = await User.findOneAndUpdate(
            { firebaseUid: req.user.uid },
            { $set: updates },
            { new: true }
        );
        if (!user) return res.status(404).json({ message: 'User not found.' });
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: 'Internal server error.' });
    }
});

// ── Set admin claim ───────────────────────────────────────────────────────────
router.post('/set-admin', authLimiter, requireAuth, requireAdmin, async (req, res) => {
    const { uid } = req.body;
    if (!uid || typeof uid !== 'string') return res.status(400).json({ message: 'A valid UID is required.' });
    if (uid === req.user.uid) return res.status(400).json({ message: 'Cannot modify your own admin claim.' });

    try {
        await admin.auth().setCustomUserClaims(uid, { admin: true });
        await User.findOneAndUpdate({ firebaseUid: uid }, { role: 'admin' });
        res.json({ message: `Admin claim set for uid: ${uid}` });
    } catch (err) {
        res.status(500).json({ message: 'Internal server error.' });
    }
});

// ── Remove admin claim ────────────────────────────────────────────────────────
router.post('/remove-admin', authLimiter, requireAuth, requireAdmin, async (req, res) => {
    const { uid } = req.body;
    if (!uid || typeof uid !== 'string') return res.status(400).json({ message: 'A valid UID is required.' });
    if (uid === req.user.uid) return res.status(400).json({ message: 'Cannot remove your own admin access.' });

    try {
        await admin.auth().setCustomUserClaims(uid, { admin: false });
        await User.findOneAndUpdate({ firebaseUid: uid }, { role: 'customer' });
        res.json({ message: `Admin claim removed for uid: ${uid}` });
    } catch (err) {
        res.status(500).json({ message: 'Internal server error.' });
    }
});

// ── Dashboard Session Login (exchange ID token for HttpOnly cookie) ───────────
router.post('/session-login', authLimiter, requireAuth, requireAdmin, async (req, res) => {
    const idToken = (req.headers.authorization || '').split('Bearer ')[1];
    const expiresIn = 60 * 60 * 1000; // 1 hour

    try {
        const sessionCookie = await admin.auth().createSessionCookie(idToken, { expiresIn });
        res.cookie('session', sessionCookie, {
            maxAge: expiresIn,
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'Strict',
            path: '/',
        });
        res.status(200).json({ status: 'success', message: 'Session established.' });
    } catch (err) {
        console.error('[Auth] Session creation failed:', err);
        res.status(500).json({ message: 'Internal server error.' });
    }
});

// ── Session Status ────────────────────────────────────────────────────────────
router.get('/session-status', verifySession, (req, res) => {
    if (!req.user || req.user.admin !== true) {
        return res.status(401).json({ authenticated: false });
    }
    res.status(200).json({
        authenticated: true,
        user: { uid: req.user.uid, email: req.user.email, admin: req.user.admin },
    });
});

// ── Session Logout ────────────────────────────────────────────────────────────
router.post('/session-logout', (req, res) => {
    res.clearCookie('session');
    res.status(200).json({ status: 'success' });
});

module.exports = router;
