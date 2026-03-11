'use strict';

const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('[DB] Connected to MongoDB');
    } catch (err) {
        console.error('[DB] Connection error:', err);
        process.exit(1);
    }
};

module.exports = connectDB;
