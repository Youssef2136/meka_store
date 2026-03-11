'use strict';

const admin = require('firebase-admin');
const mongoose = require('mongoose');
const crypto = require('crypto');
require('dotenv').config();

const User = require('../models/User');

// Initialize Firebase Admin
if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert({
            projectId: process.env.FIREBASE_PROJECT_ID,
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
            privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        }),
    });
}

console.log('[Script] Starting admin creation...');

const createAdmin = async () => {
    console.log('[Script] createAdmin function started');
    const email = 'admin@meka.com';
    const password = 'd3bb867de4702640';

    try {
        // 1. Connect to MongoDB
        console.log('[DB] Connecting to MongoDB...');
        let uri = process.env.MONGODB_URI;
        if (!uri) {
            throw new Error('MONGODB_URI is not defined in environment variables');
        }
        // If running from host, 'mongodb' host won't resolve. Use 127.0.0.1
        uri = uri.replace('://mongodb:', '://127.0.0.1:');

        await mongoose.connect(uri);
        console.log('[DB] Connected to MongoDB');

        // 2. Create Firebase User
        let firebaseUser;
        try {
            firebaseUser = await admin.auth().getUserByEmail(email);
            console.log(`[Firebase] User ${email} already exists. Updating password...`);
            await admin.auth().updateUser(firebaseUser.uid, { password });
        } catch (err) {
            if (err.code === 'auth/user-not-found') {
                firebaseUser = await admin.auth().createUser({
                    email,
                    password,
                    emailVerified: true,
                });
                console.log(`[Firebase] Created new user: ${email}`);
            } else {
                throw err;
            }
        }

        // 3. Set Custom Claims
        await admin.auth().setCustomUserClaims(firebaseUser.uid, { admin: true });
        console.log('[Firebase] Admin claim set.');

        // 4. Sync with MongoDB
        const user = await User.findOneAndUpdate(
            { email },
            {
                $set: {
                    firebaseUid: firebaseUser.uid,
                    role: 'admin',
                    fullName: 'System Admin'
                }
            },
            { upsert: true, new: true }
        );
        console.log(`[DB] Admin user synced in MongoDB: ${user.email}`);

        console.log('\n' + '='.repeat(40));
        console.log('ADMIN CREATED SUCCESSFULLY');
        console.log('='.repeat(40));
        console.log(`Email:    ${email}`);
        console.log(`Password: ${password}`);
        console.log('='.repeat(40) + '\n');

    } catch (err) {
        console.error('Error creating admin:', err);
    } finally {
        await mongoose.disconnect();
        process.exit();
    }
};

createAdmin();
