'use strict';
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    firebaseUid: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    fullName: { type: String, default: '' },
    phone: { type: String, default: '' },
    address: {
        street: String,
        city: String,
        postalCode: String,
        country: String,
    },
    role: { type: String, default: 'customer', enum: ['customer', 'admin'] },
    favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
