'use strict';

const admin = require('firebase-admin');
require('dotenv').config();

// ─────────────────────────────────────────────────────────────────────────────
// Firebase Admin SDK Initialization
// ─────────────────────────────────────────────────────────────────────────────
if (!process.env.FIREBASE_PRIVATE_KEY || !process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL) {
    console.error('[Auth] ERROR: Missing Firebase Admin credentials in .env');
    process.exit(1);
}

if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert({
            projectId: process.env.FIREBASE_PROJECT_ID,
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
            privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        }),
    });
    console.log('[Auth] Firebase Admin SDK initialized');
}

// verifyAuth — Resilient middleware that checks Token AND Session Cookie
const verifyAuth = async (req, res, next) => {
    let authenticatedUser = null;

    // 1. Try Token (Bearer JWT)
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split('Bearer ')[1].trim();
        if (token && token !== 'null' && token !== 'undefined') {
            try {
                authenticatedUser = await admin.auth().verifyIdToken(token, true);
            } catch (err) {
                // We don't return 401 yet, because we might have a valid session cookie
                console.warn(`[Auth] Bearer token invalid or expired: ${err.code || 'unknown'}`);
            }
        }
    }

    // 2. Try Session Cookie (if no token user or token failed)
    if (!authenticatedUser) {
        const sessionCookie = (req.cookies && req.cookies.session) || '';
        if (sessionCookie) {
            try {
                authenticatedUser = await admin.auth().verifySessionCookie(sessionCookie, true);
            } catch (err) {
                console.warn('[Auth] Session cookie invalid or expired');
            }
        }
    }

    req.user = authenticatedUser;
    next();
};

// verifyToken is now just verifyAuth
const verifyToken = verifyAuth;

// requireAuth — ensures req.user is populated
const requireAuth = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ message: 'Authentication required. Please sign in.' });
    }
    next();
};

// requireAdmin — verifies the Firebase custom claim admin === true
const requireAdmin = (req, res, next) => {
    if (!req.user || req.user.admin !== true) {
        return res.status(403).json({ message: 'Forbidden: Admin access required.' });
    }
    next();
};

module.exports = {
    admin,
    verifyAuth,
    verifyToken,
    verifySession: verifyAuth,
    requireAuth,
    requireAdmin
};
