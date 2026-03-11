'use strict';
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true },
    images: [{ type: String }],
    attributes: [{
        name: { type: String, required: true },
        values: [{ type: String }],
        isEnabled: { type: Boolean, default: true }
    }],
    sizes: [{ type: String }], // Legacy support
    colors: [{ type: String }], // Legacy support
    isNewArrival: { type: Boolean, default: false },
    newUntil: { type: Date },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
}, { timestamps: true });

// Index for faster category filtering
productSchema.index({ category: 1 });
productSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Product', productSchema);
