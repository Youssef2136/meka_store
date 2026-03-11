const admin = require('firebase-admin');
require('dotenv').config();

if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert({
            projectId: process.env.FIREBASE_PROJECT_ID,
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
            privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        }),
    });
}

const email = 'admin@meka.com';
const password = 'd3bb867de4702640';

async function checkLogin() {
    try {
        const user = await admin.auth().getUserByEmail(email);
        console.log('User found:', user.email);
        console.log('UID:', user.uid);
        // Admin SDK can't verify password directly, but we can check if the user exists.
        // We can also check custom claims.
        const userRecord = await admin.auth().getUser(user.uid);
        console.log('Custom claims:', userRecord.customClaims);
    } catch (err) {
        console.error('Error:', err.message);
    }
}

checkLogin();
