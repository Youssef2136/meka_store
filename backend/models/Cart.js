'use strict';
const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema({
    user: { type: String, required: true, unique: true }, // Firebase UID
    items: [{
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        quantity: { type: Number, required: true, min: 1 },
        selectedAttributes: {
            type: Map,
            of: String
        },
        size: String, // Legacy support
        color: String, // Legacy support
    }],
}, { timestamps: true });

module.exports = mongoose.model('Cart', cartSchema);
